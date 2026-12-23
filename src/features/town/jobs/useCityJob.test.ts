// The job engine run for real over a stage that only says where people stand: a tiny stand-in for React's hooks (no DOM
// here, as ../activities/panelVoice.test.ts) and a voice that, like the real one (core/tts.ts), also settles the promise
// of a playback that is cut short.
import { isValidElement, type ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { JobDoc, Step } from '../../../core/town/jobDoc';
import { waiting } from '../../../core/town/phone';
import { PHONE_LINES } from '../../../data/city/phoneLines';
import { JOB_FERRY } from '../../../data/city/jobs/ferry';
import { JOB_JONAH_1 } from '../../../data/city/jobs/sideJonah';
import { JOB_WAREHOUSE } from '../../../data/city/jobs/act2Warehouse';
import { W15_DOORS } from '../../../data/city/warehouses';
import { CITY_PLACES } from '../../../data/cityWorld';
import { leaveVoicemail, missCall, phoneState, resetPhone } from '../phone/phoneStore';
import { sayScan } from '../streets/scannerVoice';
import JobNotebook from './JobNotebook';
import JobPassword from './JobPassword';
import { useCityJob, type CityJob, type CityJobOptions } from './useCityJob';

interface Slot {
  v?: unknown;
  deps?: unknown[];
  effect?: boolean;
}
const H = vi.hoisted(() => ({
  slots: [] as Slot[],
  i: 0,
  effects: [] as (() => void)[],
  dirty: false,
  /** Everything said, in order; `cut`: something else spoke before its end. */
  said: [] as { text: string; cut: boolean }[],
  end: null as null | ((cut: boolean) => void),
  level: 3,
  rain: 0,
  enrolled: null as null | readonly string[],
  results: null as null | readonly boolean[],
}));
/** How long the stand-in voice takes over a line (ms). */
const LINE_MS = vi.hoisted(() => 1000);

vi.mock('react', async (orig) => {
  const slot = (): Slot => (H.slots[H.i++] ??= {});
  const same = (a?: unknown[], b?: unknown[]) => !!a && !!b && a.length === b.length && a.every((x, k) => Object.is(x, b[k]));
  const memo = (fn: () => unknown, deps?: unknown[]) => {
    const s = slot();
    if (!same(s.deps, deps)) Object.assign(s, { v: fn(), deps });
    return s.v;
  };
  return {
    ...(await orig<object>()),
    useMemo: memo,
    useCallback: (fn: unknown, deps?: unknown[]) => memo(() => fn, deps),
    useRef: (v: unknown) => memo(() => ({ current: v }), []),
    useContext: () => null,
    useSyncExternalStore: (_sub: unknown, get: () => unknown) => get(),
    useState: (init: unknown) => {
      const s = slot();
      if (!('v' in s)) s.v = typeof init === 'function' ? (init as () => unknown)() : init;
      const set = (n: unknown) => {
        const next = typeof n === 'function' ? (n as (x: unknown) => unknown)(s.v) : n;
        if (Object.is(next, s.v)) return;
        s.v = next;
        H.dirty = true;
      };
      return [s.v, set];
    },
    useEffect: (fn: () => void | (() => void), deps?: unknown[]) => {
      const s = slot();
      if (s.effect && same(s.deps, deps)) return;
      Object.assign(s, { deps, effect: true });
      H.effects.push(() => {
        (s.v as (() => void) | undefined)?.();
        s.v = fn() || undefined;
      });
    },
  };
});
vi.mock('../../../core/tts', async (orig) => {
  const stopSpeaking = () => {
    const end = H.end;
    H.end = null;
    end?.(true);
  };
  return {
    ...(await orig<object>()),
    stopSpeaking,
    speak: (text: string) => {
      stopSpeaking();
      const line = { text, cut: false };
      H.said.push(line);
      return new Promise<void>((r) => {
        const end = (cut: boolean) => {
          line.cut = cut;
          if (H.end === end) H.end = null;
          r();
        };
        H.end = end;
        setTimeout(() => H.end === end && end(false), LINE_MS);
      });
    },
  };
});
vi.mock('../../../components/useShortcuts', () => ({ useShortcuts: () => undefined }));
vi.mock('../../../core/town/skyNow', async (orig) => ({ ...(await orig<object>()), skyNow: () => ({ hour: 12, mix: { rain: H.rain, storm: 0 } }) }));
vi.mock('../../../core/town/jobsStore', async (orig) => ({ ...(await orig<object>()), speechLevelNow: () => H.level, recordSpeechRun: (r: readonly boolean[]) => (H.results = r) }));
vi.mock('../../../core/town/jobStore', async (orig) => ({ ...(await orig<object>()), enrolJobMisses: (refs: readonly string[]) => ((H.enrolled = refs), refs.length) }));

type El = ReactElement<Record<string, unknown>>;
const elements = (n: unknown): El[] => (Array.isArray(n) ? n.flatMap(elements) : isValidElement(n) ? [n as El, ...elements((n as El).props.children)] : []);
const text = (n: unknown): string => (Array.isArray(n) ? n.map(text).join('') : typeof n === 'string' || typeof n === 'number' ? String(n) : isValidElement(n) ? text((n as El).props.children) : '');

/** Something of React's kept on the screen: drawn again until nothing changes. */
function mount<T>(draw: () => T) {
  const slots: Slot[] = [];
  const now = (): T => {
    let out: T;
    do {
      H.dirty = false;
      H.slots = slots;
      H.i = 0;
      out = draw();
      for (const e of H.effects.splice(0)) e();
    } while (H.dirty);
    return out;
  };
  now();
  return { now, close: () => slots.forEach((s) => s.effect && (s.v as (() => void) | undefined)?.()) };
}

/** Westbay's people, all at Amira's door, and where the learner stands (there too, or some tiles off). */
const door = CITY_PLACES.find((q) => (q.id as string) === 'amira')!.door;
const at = { x: door.x, y: door.y };
const people = ['amira', 'hal', 'jonah', 'gus', 'odile'].map((id) => ({ id, x: door.x, y: door.y }));
const stage = { current: new Proxy({ mapSnapshot: () => ({ away: false, player: { ...at }, residents: people }) }, { get: (o, k) => (k in o ? o[k as never] : () => undefined) }) };

function play(doc: JobDoc, more: Partial<CityJobOptions> = {}) {
  const opts = { jobs: [{ ...doc, after: undefined, side: false }], stage, isOpen: () => true, free: true, nearId: null, sound: false, playerGender: 'male', onReward: () => undefined, ...more } as unknown as CityJobOptions;
  const m = mount(() => useCityJob(opts));
  const all = () => elements(m.now().node);
  return {
    opts,
    job: (): CityJob => m.now(),
    shown: () => text(m.now().node),
    /** The panel on the screen that takes this. */
    panel: (prop: string) => all().find((e) => prop in e.props)?.props as Record<string, never> | undefined,
    dev: () => (window as unknown as { __job: { returnCall: (id: string) => Promise<void>; playVoicemail: (id: string) => void } }).__job,
    wait: async (ms: number) => {
      for (let t = 0; t < ms; t += 50) {
        await vi.advanceTimersByTimeAsync(50);
        m.now();
      }
    },
    close: m.close,
  };
}
const step = (doc: JobDoc, kind: Step['kind']): Step => doc.steps.find((s) => s.kind === kind)!;
const lineText = (doc: JobDoc, id: string): string => doc.lines.find((l) => l.id === id)!.text;

beforeEach(() => {
  vi.useFakeTimers();
  Object.assign(H, { slots: [], i: 0, effects: [], dirty: false, said: [], end: null, level: 3, rain: 0, enrolled: null, results: null });
  Object.assign(at, { x: door.x, y: door.y });
  vi.stubGlobal('window', {
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    localStorage: { getItem: () => null, setItem: () => undefined, removeItem: () => undefined },
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  });
  vi.stubGlobal('document', { hidden: false, addEventListener: () => undefined, removeEventListener: () => undefined });
  vi.stubGlobal('requestAnimationFrame', () => 0);
  vi.stubGlobal('cancelAnimationFrame', () => undefined);
  resetPhone();
});
afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('a talk overheard', () => {
  const doc = { ...JOB_JONAH_1, steps: [step(JOB_JONAH_1, 'overhear'), step(JOB_JONAH_1, 'intent')] };
  /** Stand there through the whole talk, then answer Jonah wrong. */
  const answeredWrong = async (tiles: number, rain: number) => {
    H.rain = rain;
    at.x = door.x + tiles;
    const p = play(doc);
    p.job().prompt!.run();
    await p.wait(60_000);
    (p.panel('onPick')!.onPick as (i: number) => void)(1);
    await p.wait(20_000);
    expect(p.panel('onAgain'), 'the debrief').toBeDefined();
  };

  it('too far off to sound was never said: no review card and no wrong answer come of it', async () => {
    await answeredWrong(3.6, 1);
    expect(H.enrolled).toEqual([]);
    expect(H.results).toEqual([]);
  });

  it('heard, and answered wrong, is a missed line', async () => {
    await answeredWrong(2.5, 0);
    expect(H.enrolled).toEqual(['job-jonah1-o03']);
    expect(H.results).toEqual([false]);
  });

  it.each([
    [5, 6, 'Chưa nghe thấy gì', false],
    [3, 6, 'Nghe loáng thoáng', true],
    [1, 8, 'Nghe loáng thoáng', true],
  ])('says how clear it is as it sounds: speech level %i, %i tiles off', async (level, tiles, name, sounds) => {
    H.level = level;
    at.x = door.x + tiles;
    const p = play(doc);
    p.job().prompt!.run();
    await p.wait(2000);
    expect(p.shown()).toContain(name);
    expect(H.said.length > 0).toBe(sounds);
  });
});

describe('the password', () => {
  const pw = step(JOB_FERRY, 'password');
  const open = (p: ReturnType<typeof play>) => {
    // (the job is drawn first, by itself: drawn inside the sheet's own turn, its hooks would hold the sheet's state)
    let props = p.panel('judge');
    const m = mount(() => JobPassword(props as never));
    const now = () => {
      props = p.panel('judge') ?? props;
      return m.now();
    };
    const form = () => elements(now()).find((e) => e.type === 'form')!;
    return {
      text: () => text(now()),
      close: () => ((p.panel('judge')!.onClose as () => void)(), m.close()),
      say: async (words: string) => {
        (elements(now()).find((e) => e.type === 'input')!.props.onChange as (e: unknown) => void)({ target: { value: words } });
        (form().props.onSubmit as (e: unknown) => void)({ preventDefault: () => undefined });
        await p.wait(3000);
      },
    };
  };

  it('typed right after a hint is never "right at once", the sheet closed and opened again in between', async () => {
    const p = play({ ...JOB_FERRY, steps: [pw] });
    p.job().prompt!.run();
    await p.wait(100);
    p.job().talk('gus');
    await p.wait(100);
    const first = open(p);
    await first.say('out of');
    expect(first.text()).toContain('Gợi ý');
    first.close();
    await p.wait(100);
    p.job().talk('gus');
    await p.wait(100);
    const again = open(p);
    expect(again.text()).toContain('Gợi ý');
    await again.say('out of order');
    await p.wait(20_000);
    expect((p.panel('onAgain')!.run as { password: string }).password).toBe('helped');
  });
});

describe('the phone', () => {
  const doc = { ...JOB_FERRY, steps: [step(JOB_FERRY, 'phone')] };
  const there = PHONE_LINES.there.text;
  const isThere = (s: string) => s.replace(/[^a-z]/gi, '').slice(0, 4) === there.replace(/[^a-z]/gi, '').slice(0, 4);

  it('a missed call returned does not ring again while the caller answers, and then the job starts', async () => {
    const p = play(doc);
    const id = missCall(doc.id, doc.from).id;
    void p.dev().returnCall(id);
    await p.wait(200);
    expect(isThere(H.said[0].text)).toBe(true);
    expect(p.job().prompt).toBeNull();
    expect(p.job().active).toBe(false);
    await p.wait(1000);
    expect(p.job().active).toBe(true);
    expect(H.said[0].cut).toBe(false);
  });

  it('a missed call returned starts nothing once the page is left', async () => {
    const p = play(doc);
    const id = missCall(doc.id, doc.from).id;
    void p.dev().returnCall(id);
    await p.wait(200);
    p.close();
    await vi.advanceTimersByTimeAsync(5000);
    expect(H.said).toHaveLength(1);
  });

  it('a missed call returned starts nothing under a sheet opened meanwhile: it rings again once that is closed', async () => {
    const p = play(doc);
    const id = missCall(doc.id, doc.from).id;
    void p.dev().returnCall(id);
    await p.wait(200);
    p.opts.free = false;
    await p.wait(5000);
    expect(p.job().active).toBe(false);
    expect(H.said).toHaveLength(1);
    p.opts.free = true;
    await p.wait(100);
    expect(p.job().prompt?.text).toContain('Nghe máy');
  });

  it('a job picked from its card rings only while its call can be seen: under Cinema or a sheet it is not missed, it rings after', async () => {
    const p = play(doc);
    p.job().start(doc.id);
    expect(p.job().prompt?.text).toContain('Nghe máy');
    p.opts.free = false;
    await p.wait(60_000);
    expect(p.job().prompt).toBeNull();
    expect(phoneState().log).toEqual([]);
    p.opts.free = true;
    expect(p.job().prompt?.text).toContain('Nghe máy');
    await p.wait(31_000);
    expect(phoneState().log.some((e) => e.kind === 'missed')).toBe(true);
  });

  it('a voice message played is no longer waiting', async () => {
    const p = play(doc);
    const id = leaveVoicemail(doc.id, 'rico', ['job-ferry-r01'], Date.now()).id;
    expect(waiting(phoneState().log, Date.now())).toBe(1);
    p.dev().playVoicemail(id);
    expect(waiting(phoneState().log, Date.now())).toBe(0);
  });
});

describe('one voice at a time', () => {
  const doc = { ...JOB_FERRY, steps: [step(JOB_FERRY, 'phone')] };
  const lines = (doc.steps[0] as Extract<Step, { kind: 'phone' }>).lines;

  it("the vehicle's radio is off before the job says its first line", async () => {
    // (as the page does it: the panel is gone a moment after it is asked to close, and leaving it stops the voice)
    let on = true;
    const p = play(doc, {
      radio: () => {
        setTimeout(() => {
          on = false;
          H.end?.(true);
          p.opts.radio = null;
        }, 20);
      },
    });
    const talk = async () => {
      while (on) await (await import('../../../core/tts')).speak('radio');
    };
    void talk();
    await p.wait(100);
    p.job().prompt!.run();
    await p.wait(20_000);
    const said = H.said.filter((s) => s.text !== 'radio');
    expect(H.said.slice(H.said.indexOf(said[0])).some((s) => s.text === 'radio')).toBe(false);
    expect(said.length).toBeGreaterThanOrEqual(lines.length);
    expect(said.every((s) => !s.cut)).toBe(true);
  });

  it('a bulletin of the police being said ends when the job speaks', async () => {
    const p = play(doc);
    const scan = (n: number) => ({ who: 'dispatch' as const, text: `Unit ${n}, all quiet.`, vi: '' });
    void sayScan([scan(1), scan(2), scan(3)]);
    p.job().prompt!.run();
    await p.wait(20_000);
    expect(H.said.filter((s) => /quiet/i.test(s.text))).toHaveLength(1);
    expect(H.said.slice(1).every((s) => !s.cut)).toBe(true);
  });

  it('the job has the voice from its first line to its last, the gaps included; not while the learner walks', async () => {
    const p = play({ ...JOB_FERRY, steps: [step(JOB_FERRY, 'phone'), { kind: 'goto', place: 'gus', label: 'x' }] });
    expect(p.job().voice).toBe(false);
    p.job().prompt!.run();
    for (let k = 0; k < 6; k++) {
      expect(p.job().voice).toBe(true);
      await p.wait(1000);
    }
    await p.wait(10_000);
    expect(p.job().voice).toBe(false);
  });
});

describe('a click on somebody who is not part of the job', () => {
  it('is answered on the strip for a moment, then the step says again what to do', async () => {
    const p = play({ ...JOB_FERRY, steps: [step(JOB_FERRY, 'password')] });
    p.job().prompt!.run();
    await p.wait(100);
    p.job().talk('kit');
    expect(p.shown()).toContain('Đang dở phi vụ');
    await p.wait(10_000);
    expect(p.shown()).not.toContain('Đang dở phi vụ');
    expect(p.shown()).toContain('Tới gần rồi bấm nút.');
  });

  it('is forgotten when the next step comes', async () => {
    const p = play({ ...JOB_FERRY, steps: [step(JOB_FERRY, 'phone'), step(JOB_FERRY, 'password')] });
    p.job().prompt!.run();
    await p.wait(6500);
    p.job().talk('kit');
    await p.wait(2000);
    expect(p.shown()).toContain('Tới gần rồi bấm nút.');
  });
});

describe('the 3D stage failed under a job', () => {
  const fail = (p: ReturnType<typeof play>) => {
    p.opts.gone = true;
    return p.job();
  };

  it('the run ends as "Bỏ phi vụ" ends it: nothing more is said, nothing is recorded, no debrief comes', async () => {
    const reward = vi.fn();
    const p = play({ ...JOB_FERRY, steps: [step(JOB_FERRY, 'phone')] }, { onReward: reward });
    p.job().prompt!.run();
    await p.wait(1500);
    expect(p.job().active).toBe(true);
    expect(fail(p).active).toBe(false);
    const said = H.said.length;
    await p.wait(60_000);
    expect(H.said).toHaveLength(said);
    expect(reward).not.toHaveBeenCalled();
    expect(p.panel('onAgain')).toBeUndefined();
  });

  it('the phone, no longer drawn, does not stay open', async () => {
    const p = play(JOB_FERRY);
    (p.panel('onOpen')!.onOpen as () => void)();
    expect(p.job().sheet).toBe(true);
    expect(fail(p).sheet).toBe(false);
  });

  it('a call being returned starts no job', async () => {
    missCall(JOB_FERRY.id, JOB_FERRY.from);
    const p = play({ ...JOB_FERRY, steps: [step(JOB_FERRY, 'phone')] });
    void p.dev().returnCall(phoneState().log[0].id);
    await p.wait(100);
    fail(p);
    await p.wait(20_000);
    expect(p.job().active).toBe(false);
  });
});

describe('into warehouse fifteen', () => {
  const doc = { ...JOB_WAREHOUSE, crew: undefined, needs: undefined, afterAll: undefined, steps: (['front', 'water'] as const).map((d) => ({ ...step(JOB_WAREHOUSE, 'enter'), door: d, if: undefined }) as Step) };
  /** At its black door, the stage going dark: it takes the learner in (`takes`), and they are inside from `dark()` on. */
  const atTheDoor = async (takes = true) => {
    Object.assign(at, W15_DOORS.front);
    const on = { dark: () => {}, out: 0 };
    Object.assign(stage.current, { enterOwnRoom: (_room: string, _door: unknown, _out: number, ready: () => void) => ((on.dark = ready), takes), endTalk: () => void on.out++ });
    const p = play(doc);
    p.job().prompt!.run();
    await p.wait(500);
    const press = (name: string) => (elements(p.job().node).find((e) => e.type === 'button' && (e.props['aria-label'] === name || text(e) === name))!.props.onClick as () => void)();
    return { p, on, press };
  };
  afterEach(() => {
    const o = stage.current as unknown as Record<string, unknown>;
    delete o.enterOwnRoom;
    delete o.endTalk;
  });

  it('given up while the stage goes dark, the stage hears of it: nobody is left in there without a job', async () => {
    const { p, on, press } = await atTheDoor();
    press('Bỏ phi vụ');
    expect(on.out).toBe(1);
    // (nor is anything held after it: the next call put off does not end a talk that is not the job's)
    await p.wait(7000);
    p.job().start(doc.id);
    press('Để sau');
    expect(on.out).toBe(1);
  });

  it('given up once inside, the learner is brought out', async () => {
    const { p, on, press } = await atTheDoor();
    on.dark();
    await p.wait(100);
    press('Bỏ phi vụ');
    expect(on.out).toBe(1);
  });

  it('a stage that takes nobody in has nothing to end', async () => {
    const { p, on, press } = await atTheDoor(false);
    await p.wait(100);
    press('Bỏ phi vụ');
    expect(on.out).toBe(0);
  });
});

it('the notebook does not name Rico while somebody else speaks', async () => {
  const p = play({ ...JOB_JONAH_1, steps: [step(JOB_JONAH_1, 'notebook')] });
  p.job().prompt!.run();
  await p.wait(20_000);
  (p.panel('onFact')!.onReplay as () => void)();
  const props = p.panel('onFact');
  const shown = text(mount(() => JobNotebook(props as never)).now());
  expect(shown).toContain('Đang nói…');
  expect(shown).not.toContain('Rico');
});

it('the lines of these jobs are the ones the tests think', () => {
  expect(lineText(JOB_JONAH_1, 'job-jonah1-o03')).toMatch(/green/i);
});

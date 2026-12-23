// Westbay's page itself, by a tiny stand-in for React's hooks (no DOM here, as ../jobs/useCityJob.test.ts) over a stage
// that only remembers where the learner was sent: what opens on arrival while a job is under way.
import { isValidElement, type ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../../../core/storage';
import { CITY_EVENTS, CITY_SCENES } from '../../../data/city';
import { CITY_SHIFTS } from '../../../data/city/shifts';
import { ASSETS } from '../../../core/town/assets';
import { ASSETS_QUEST_PREFIX } from '../assets/assetsQuest';
import CityPage from './CityPage';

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
  /** What the job engine says of itself (../jobs/useCityJob.tsx CityJob). */
  job: {} as Record<string, unknown>,
  /** A visit to the hospital owed after a tumble. */
  owed: null as string | null,
}));

vi.mock('react', async (orig) => {
  const slot = (): Slot => (H.slots[H.i++] ??= {});
  const same = (a?: unknown[], b?: unknown[]) => !!a && !!b && a.length === b.length && a.every((x, k) => Object.is(x, b[k]));
  const memo = (fn: () => unknown, deps?: unknown[]) => {
    const s = slot();
    if (!same(s.deps, deps)) Object.assign(s, { v: fn(), deps });
    return s.v;
  };
  const effect = (fn: () => void | (() => void), deps?: unknown[]) => {
    const s = slot();
    if (s.effect && same(s.deps, deps)) return;
    Object.assign(s, { deps, effect: true });
    H.effects.push(() => {
      (s.v as (() => void) | undefined)?.();
      s.v = fn() || undefined;
    });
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
    useEffect: effect,
    useLayoutEffect: effect,
  };
});
vi.mock('../jobs/useCityJob', () => ({ useCityJob: () => H.job }));
// (what the "Chơi" menu shows)
vi.mock('../townUi', async (orig) => {
  const real = await orig<typeof import('../townUi')>();
  return { ...real, useTownUi: () => ({ ...real.getTownUi(), menu: { ...real.getTownUi().menu, known: ['love', 'wardrobe'] } }) };
});
vi.mock('../softMode', async (orig) => ({ ...(await orig<object>()), useStageMode: () => 'stage' }));
vi.mock('../three/TownStage3D', () => ({ default: () => null }));
vi.mock('../../../core/town/skyNow', async (orig) => ({ ...(await orig<object>()), skyNow: () => ({ hour: 12, mix: { rain: 0, storm: 0 } }) }));
vi.mock('../../../core/town/accidentStore', async (orig) => ({ ...(await orig<object>()), visitOwed: () => H.owed }));

type El = ReactElement<Record<string, unknown>>;
const elements = (n: unknown): El[] => (Array.isArray(n) ? n.flatMap(elements) : isValidElement(n) ? [n as El, ...elements((n as El).props.children)] : []);
const text = (n: unknown): string => (Array.isArray(n) ? n.map(text).join('') : typeof n === 'string' ? n : isValidElement(n) ? text((n as El).props.children) : '');

const NO_JOB = { active: false, quests: [], deadline: null, prompt: null, talk: () => false, start: () => undefined, speaking: null, voice: false, sheet: false, carried: false, node: null };
/** A job under way; `at`: the place its step sends the learner to, or a job spot's tile (none: a step that sends nowhere). */
const jobAt = (at: string | { x: number; y: number } | null) => ({ ...NO_JOB, active: true, talk: () => true, quests: [{ id: 'job:x', tag: 'Phi vụ', title: 'x', step: 'x', target: typeof at === 'string' ? { kind: 'place', id: at } : at && { kind: 'tile', ...at } }] });

/** The page, drawn again until nothing changes; the walks wait until `arrive`. */
function open() {
  const slots: Slot[] = [];
  let then: (() => void) | undefined;
  const walk = (to: unknown, done?: () => void) => {
    walked.push(typeof to === 'string' ? to : (to as { id: string }).id);
    then = done;
    return true;
  };
  const walked: string[] = [];
  const stage = new Proxy(
    { walkTo: walk, travelTo: (to: unknown, mode: string, done?: () => void) => mode === 'walk' && walk(to, done), talkAt: (_id: string, _spot: unknown, _o: unknown, inPlace: () => void) => (inPlace(), true) },
    { get: (o, k) => (k in o ? o[k as never] : () => undefined) },
  );
  const draw = (): El[] => {
    let out: unknown;
    do {
      H.dirty = false;
      H.slots = slots;
      H.i = 0;
      out = (CityPage as () => unknown)();
      const on = elements(out).find((e) => 'onTalkCancel' in e.props);
      if (on) (on.props.ref as { current: unknown }).current = stage;
      for (const e of H.effects.splice(0)) e();
    } while (H.dirty);
    return elements(out);
  };
  /** What is drawn with all of these props: the stage, a sheet's panel. */
  const drawn = (...props: string[]) => draw().find((e) => props.every((p) => p in e.props))?.props as Record<string, (...a: unknown[]) => void> | undefined;
  drawn('onReady')!.onReady();
  return {
    walked,
    /** Presses the button with this name. */
    press: (name: string) => {
      const b = draw().find((e) => e.type === 'button' && (e.props['aria-label'] === name || text(e) === name));
      (b!.props.onClick as () => void)();
    },
    drawn: (...props: string[]) => drawn(...props)!,
    arrive: () => {
      draw();
      then?.();
      then = undefined;
    },
    /** The scene or the get-together that is open (its id), and what the toast says. */
    scene: () => (draw().find((e) => 'scene' in e.props && 'again' in e.props)?.props.scene as { id: string } | undefined)?.id ?? null,
    event: () => (drawn('event', 'onSpeaking')?.event as { id?: string } | undefined)?.id ?? null,
    /** Picks something in the "Chơi" menu. */
    play: (id: string) => ((drawn('children', 'hotkey') as unknown as { children: (close: () => void) => El }).children(() => undefined).props.onPick as (id: string) => void)(id),
    /** The title of the side sheet that is open. */
    sheet: () => (draw().find((e) => typeof e.type === 'function' && 'title' in e.props && 'onClose' in e.props)?.props.title as string | undefined) ?? null,
    toast: () => (draw().find((e) => 'text' in e.props && 'onDone' in e.props)?.props.text as string | undefined) ?? null,
  };
}

beforeEach(() => {
  // a Wednesday: Jun's class is today's get-together
  vi.useFakeTimers({ now: new Date(2026, 5, 10, 12) });
  const heard = { at: 1, best: 3, times: 9, last: new Date(2026, 5, 9).getTime() };
  // Gus's first talk is open
  const met = CITY_SCENES.find((s) => s.id === 'ct-gus-1')!.needs ?? [];
  const stored: Record<string, string> = { [STORAGE_PREFIX + KEYS.townCity]: JSON.stringify({ version: 1, first: 1, heard: Object.fromEntries(met.map((id) => [id, heard])) }) };
  const quiet = { addEventListener: () => undefined, removeEventListener: () => undefined };
  const media = () => ({ matches: false, ...quiet });
  const localStorage = { getItem: (k: string) => stored[k] ?? null, setItem: (k: string, v: string) => void (stored[k] = v), removeItem: (k: string) => void delete stored[k] };
  vi.stubGlobal('localStorage', localStorage);
  vi.stubGlobal('window', { setTimeout, clearTimeout, setInterval, clearInterval, localStorage, location: { hash: '#/town?at=city' }, matchMedia: media, innerWidth: 1280, innerHeight: 800, ...quiet, dispatchEvent: () => true });
  vi.stubGlobal('document', { hidden: false, documentElement: { dataset: {} }, body: { dataset: {} }, fullscreenElement: null, querySelector: () => null, ...quiet });
  vi.stubGlobal('requestAnimationFrame', () => 0);
  vi.stubGlobal('cancelAnimationFrame', () => undefined);
  Object.assign(H, { slots: [], i: 0, effects: [], dirty: false, job: NO_JOB, owed: null });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const BUSY = 'Đang dở phi vụ';
const WEDNESDAY = CITY_EVENTS.find((e) => e.weekday === 3)!;
/** The ways that lead to Gus and open what he has to say on arrival. */
const WAYS: Readonly<Record<string, (p: ReturnType<typeof open>) => void>> = {
  'the arrow in Bạn bè': (p) => {
    p.press('Bạn bè');
    p.drawn('onGo').onGo('gus');
  },
  'a pin on the map': (p) => {
    p.drawn('onOpen', 'world').onOpen();
    p.drawn('onTravel', 'places').onTravel({ kind: 'resident', id: 'gus' }, 'walk');
  },
  'a card of the quest list': (p) => p.drawn('onPick', 'quests').onPick({ id: 'meet:gus', target: { kind: 'resident', id: 'gus' } }),
  'the list for the keyboard': (p) => p.press('Tới gặp Gus'),
};

describe('Westbay: a scene does not open over a job under way', () => {
  for (const [name, go] of Object.entries(WAYS)) {
    it(`${name}: the walk, and the scene only without a job`, () => {
      const free = open();
      go(free);
      free.arrive();
      expect(free.walked).toEqual(['gus']);
      expect(free.scene()).toBe('ct-gus-1');

      H.job = jobAt('odile');
      const p = open();
      go(p);
      p.arrive();
      expect(p.walked).toEqual(['gus']);
      expect(p.scene()).toBeNull();
      expect(p.toast()).toContain(BUSY);
    });
  }

  it('a job taken on the way counts, one done by then does not', () => {
    const p = open();
    p.press('Tới gặp Gus');
    H.job = jobAt('odile');
    p.arrive();
    expect(p.scene()).toBeNull();
    p.press('Tới gặp Gus');
    H.job = NO_JOB;
    p.arrive();
    expect(p.scene()).toBe('ct-gus-1');
  });

  it('nobody is told off for going where the job sent them, its next step begun or not', () => {
    H.job = jobAt('gus');
    const p = open();
    WAYS['a pin on the map'](p);
    // near his hut the step is over before the walk is
    H.job = jobAt(null);
    p.arrive();
    expect([p.scene(), p.toast()]).toEqual([null, null]);
    // nor for going to somebody it has them ask
    H.job = { ...jobAt('odile'), prompt: { icon: () => null, text: 'Hỏi Gus', run: () => undefined } };
    p.press('Tới gặp Gus');
    p.arrive();
    expect([p.scene(), p.toast()]).toEqual([null, null]);
  });

  // job-water: Gus's hut, the jetty, then the pier talk heard at Gus's (a step that sends nowhere)
  it('sent on to a spot of its own, the job says why the last place stays shut; back to listening there, nothing', () => {
    const jetty = { x: 9, y: 9 };
    H.job = jobAt('gus');
    const p = open();
    H.job = jobAt(jetty);
    p.press('Tới gặp Gus');
    p.arrive();
    expect(p.scene()).toBeNull();
    expect(p.toast()).toContain(BUSY);

    H.job = jobAt('gus');
    const back = open();
    H.job = jobAt(jetty);
    expect(back.toast()).toBeNull();
    H.job = jobAt(null);
    back.press('Tới gặp Gus');
    back.arrive();
    expect([back.scene(), back.toast()]).toEqual([null, null]);
  });

  it("today's get-together waits for the job too", () => {
    const free = open();
    free.press('Hôm nay');
    free.drawn('onEvent').onEvent(WEDNESDAY);
    expect(free.event()).toBe(WEDNESDAY.id);

    H.job = jobAt(WEDNESDAY.host);
    const p = open();
    p.press('Hôm nay');
    p.drawn('onEvent').onEvent(WEDNESDAY);
    expect(p.event()).toBeNull();
    expect(p.toast()).toContain(BUSY);
  });

  /** What else has people who speak, or work of its own, and how it is opened. */
  const BOARDS: Readonly<Record<string, (p: ReturnType<typeof open>) => void>> = {
    'Ngồi nghe': (p) => {
      p.drawn('onOpen', 'world').onOpen();
      p.drawn('onTravel', 'places').onTravel({ kind: 'activity', id: 'thing:bench-0' }, 'walk');
      p.arrive();
    },
    'Radio Bay FM': (p) => {
      p.drawn('onOpen', 'world').onOpen();
      p.drawn('onTravel', 'places').onTravel({ kind: 'activity', id: 'thing:radio' }, 'walk');
      p.arrive();
    },
    'Hẹn hò & gia đình': (p) => p.play('love'),
    'Chạy taxi cho Rico': (p) => p.drawn('onPick', 'quests').onPick({ id: 'taxi:fare' }),
    [CITY_SHIFTS[2].name]: (p) => {
      p.drawn('onPick', 'quests').onPick({ id: `shift:${CITY_SHIFTS[2].id}` });
      p.arrive();
    },
    'Tài sản': (p) => {
      p.drawn('onPick', 'quests').onPick({ id: `${ASSETS_QUEST_PREFIX}${ASSETS[0].id}` });
      p.arrive();
    },
  };
  for (const [title, go] of Object.entries(BOARDS)) {
    it(`"${title}" waits for the job too`, () => {
      const free = open();
      go(free);
      expect(free.sheet()).toBe(title);

      // (even at the very place the job sent them to: it was asked for)
      H.job = jobAt('odile');
      const p = open();
      go(p);
      expect(p.sheet()).toBeNull();
      expect(p.toast()).toContain(BUSY);
    });
  }

  it('what is only read or bought still opens', () => {
    H.job = jobAt('odile');
    const p = open();
    p.press('Bạn bè');
    expect(p.sheet()).toBe('Người quen ở Westbay');
    p.press('Bạn bè');
    p.play('wardrobe');
    expect((p.drawn('sheet', 'onOpen') as unknown as { sheet: { id: string } }).sheet.id).toBe('wardrobe');
    expect(p.toast()).toBeNull();
  });

  it('a job the stage failed under holds nothing: the list has no strip to give it up from', () => {
    H.job = jobAt('odile');
    const p = open();
    p.drawn('onReady', 'onFail').onFail();
    p.press('Nói chuyện với Gus');
    expect(p.scene()).toBe('ct-gus-1');
  });

  it('the hospital sees the hurt in the middle of a job', () => {
    H.job = jobAt('gus');
    H.owed = 'wrist';
    const p = open();
    p.press('Tới gặp Dr Osei');
    p.arrive();
    expect(p.drawn('visit')).toBeDefined();
    expect(p.toast()).toBeNull();
  });
});

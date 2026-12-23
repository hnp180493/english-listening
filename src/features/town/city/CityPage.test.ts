// Westbay's page itself, by a tiny stand-in for React's hooks (no DOM here, as ../jobs/useCityJob.test.ts) over a stage
// that only remembers where the learner was sent: what opens on arrival while a job is under way.
import { isValidElement, type ReactElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SKIP_AFTER_ANSWER } from '../../../core/shortcuts';
import { KEYS, STORAGE_PREFIX } from '../../../core/storage';
import { CITY_EVENTS, CITY_SCENES } from '../../../data/city';
import { CITY_SHIFTS } from '../../../data/city/shifts';
import { ASSETS } from '../../../core/town/assets';
import { chooseTaxi, dropTaxi, getTaxiRide, takeFare } from '../../../core/town/taxiStore';
import { CITY_PLACES } from '../../../data/cityWorld';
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
  /** What the page tells it (CityJobOptions). */
  opts: {} as Record<string, unknown>,
  /** Whether a step of the city's growth may rise now. */
  grow: false,
  /** A visit to the hospital owed after a tumble. */
  owed: null as string | null,
  /** 'list': the page without the 3D stage. */
  mode: 'stage',
  /** Where the learner stands (a tile), when it matters. */
  at: null as { x: number; y: number } | null,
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
// (the engine ends its run once the page says the stage is gone: ../jobs/useCityJob.test.ts)
vi.mock('../jobs/useCityJob', () => ({ useCityJob: (o: Record<string, unknown>) => ((H.opts = o), o.gone ? NO_JOB : H.job) }));
vi.mock('../growUi', async (orig) => ({ ...(await orig<object>()), useTownGrow: (_world: unknown, _earned: unknown, free: boolean) => ((H.grow = free), { grown: 0, risen: 0 }) }));
// (what the "Chơi" menu shows)
vi.mock('../townUi', async (orig) => {
  const real = await orig<typeof import('../townUi')>();
  return { ...real, useTownUi: () => ({ ...real.getTownUi(), menu: { ...real.getTownUi().menu, known: ['love', 'wardrobe'] } }) };
});
vi.mock('../softMode', async (orig) => ({ ...(await orig<object>()), useStageMode: () => H.mode }));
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
    { mapSnapshot: () => H.at && { player: H.at, away: false }, walkTo: walk, travelTo: (to: unknown, mode: string, done?: () => void) => mode === 'walk' && walk(to, done), talkAt: (_id: string, _spot: unknown, _o: unknown, inPlace: () => void) => (inPlace(), true) },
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
    /** Whether the button with this name takes no press now. */
    shut: (name: string) => !!draw().find((e) => e.type === 'button' && text(e) === name)!.props.disabled,
    drawn: (...props: string[]) => drawn(...props)!,
    all: draw,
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
  Object.assign(H, { slots: [], i: 0, effects: [], dirty: false, job: NO_JOB, owed: null, at: null, mode: 'stage' });
  dropTaxi();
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

  it('a fare set down on a job is paid and told in a line: its panel and its voice stay shut', () => {
    const arrived = () => {
      const { fare } = takeFare();
      chooseTaxi(fare.to, 5);
      const p = open();
      const { door } = CITY_PLACES.find((x) => x.id === fare.to)!;
      H.at = { x: door.x + 0.5, y: door.y + 0.5 };
      vi.advanceTimersByTime(400);
      return p;
    };
    const free = arrived();
    expect(free.sheet()).toBe('Chạy taxi cho Rico');
    expect(getTaxiRide()?.state).toBe('done');
    dropTaxi();
    H.at = null;

    H.job = { ...jobAt('odile'), voice: true, speaking: 'gus' };
    const p = arrived();
    expect(p.sheet()).toBeNull();
    expect(p.toast()).toBe('Tới nơi đúng giờ!');
    expect(getTaxiRide()).toBeNull();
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

describe('Westbay: the keys and what is on the screen', () => {
  const stageProps = (p: ReturnType<typeof open>) => p.drawn('onReady', 'onFail') as unknown as { onActFirst: () => boolean };
  const menu = (p: ReturnType<typeof open>) => p.drawn('children', 'hotkey') as unknown as { hotkey?: string; children: (close: () => void) => El };

  it('the list does not say a line can be skipped: an answer must be picked first', () => {
    expect((open().drawn('help') as unknown as { help: El }).help.props.labels).toEqual(SKIP_AFTER_ANSWER);
  });

  it('E answers the ringing phone, as the one button says; without a call it is for who is near', () => {
    const run = vi.fn();
    H.job = { ...NO_JOB, prompt: { icon: () => null, text: 'Nghe máy: Rico đang gọi', run, call: true } };
    const p = open();
    expect(stageProps(p).onActFirst()).toBe(true);
    expect(run).toHaveBeenCalledOnce();
    // under a sheet the button is not there
    p.press('Bạn bè');
    expect(stageProps(p).onActFirst()).toBe(false);
    p.press('Bạn bè');
    H.job = { ...jobAt('gus'), prompt: { icon: () => null, text: 'Hỏi Gus', run } };
    expect(stageProps(p).onActFirst()).toBe(false);
    expect(run).toHaveBeenCalledOnce();
  });

  it('the Chơi menu (its key, its tiles) and the other two wait under a panel of the job, not while it only runs', () => {
    H.job = jobAt('odile');
    const p = open();
    expect(menu(p).hotkey).toBe('f');
    // (the car takes the passenger's way: a sheet opened then only makes it wait)
    H.job = { ...jobAt(null), sheet: true, carried: true };
    expect(menu(p).hotkey).toBe('f');
    H.job = { ...NO_JOB, sheet: true };
    expect(menu(p).hotkey).toBeUndefined();
    expect(menu(p).children(() => undefined).props.disabled).toBe(true);
    expect([p.shut('Hôm nay'), p.shut('Bạn bè')]).toEqual([true, true]);
    H.job = jobAt('odile');
    expect([p.shut('Hôm nay'), p.shut('Bạn bè')]).toEqual([false, false]);
  });

  it('under Cinema no map opens, no phone rings, nothing new rises untold and G reaches no vehicle', () => {
    const p = open();
    const ride = () => p.drawn('stage', 'city', 'hurt');
    expect(ride()).toBeDefined();
    expect(H.grow).toBe(true);
    p.press('Cinema: xem toàn cảnh');
    expect(ride()).toBeUndefined();
    p.drawn('onOpen', 'world').onOpen();
    expect(p.drawn('onTravel', 'places')).toBeUndefined();
    expect([H.opts.free, H.grow]).toEqual([false, false]);
    p.press('Thoát cinema');
    p.drawn('onOpen', 'world').onOpen();
    expect(p.drawn('onTravel', 'places')).toBeDefined();
  });

  it("a job's panel ends Cinema: it is seen, and Esc is its own", () => {
    H.job = jobAt('odile');
    const p = open();
    p.press('Cinema: xem toàn cảnh');
    p.drawn('onOpen', 'world').onOpen();
    expect(p.drawn('onTravel', 'places')).toBeUndefined();
    H.job = { ...jobAt('odile'), sheet: true };
    p.drawn('stage');
    H.job = jobAt('odile');
    p.drawn('onOpen', 'world').onOpen();
    expect(p.drawn('onTravel', 'places')).toBeDefined();
  });

  it('while the phone rings the button shows the phone, not the face of who stands near', () => {
    const p = open();
    p.drawn('onNear').onNear({ kind: 'resident', placeId: 'odile' });
    const row = () => p.all().find((e) => e.props.className === 'town-prompt')!;
    const face = () => elements(row()).some((e) => e.props.placeId === 'odile' && e.props.shape === 'card');
    expect(face()).toBe(true);
    H.job = { ...jobAt(null), active: false, prompt: { icon: () => null, text: 'Nghe máy: Rico đang gọi', run: () => undefined, call: true } };
    expect(face()).toBe(false);
  });

  it('without the 3D stage nothing says E or an arrow does something, and F still opens Chơi', () => {
    const keys = (p: ReturnType<typeof open>) => ((p.drawn('help') as unknown as { help: El }).help.props.items as { keys: string[] }[]).map((i) => i.keys[0]);
    const main = (p: ReturnType<typeof open>) => p.all().find((e) => e.props.className === 'btn btn-primary btn-lg' && 'aria-keyshortcuts' in e.props)!;
    const says = (p: ReturnType<typeof open>) => {
      H.job = { ...jobAt(null), prompt: { icon: () => null, text: 'Tới gặp Rico', run: () => undefined } };
      return [main(p).props['aria-keyshortcuts'], elements(main(p)).some((e) => e.type === 'kbd')];
    };
    const staged = open();
    expect(keys(staged)).toEqual(expect.arrayContaining(['← ↑ ↓ →', 'Shift', 'E', 'F']));
    expect(says(staged)).toEqual(['E', true]);
    H.job = NO_JOB;
    H.mode = 'list';
    const flat = open();
    expect(menu(flat).hotkey).toBe('f');
    expect(keys(flat)).toContain('F');
    for (const k of ['← ↑ ↓ →', 'Shift', 'E']) expect(keys(flat)).not.toContain(k);
    expect(says(flat)).toEqual([undefined, false]);
  });

  it('the list of keys names the one of the Chơi menu', () => {
    const items = () => ((open().drawn('help') as unknown as { help: El }).help.props.items as { keys: string[]; text: string }[]).filter((i) => i.text === 'Mở menu Chơi');
    expect(items()).toEqual([{ keys: ['F'], text: 'Mở menu Chơi' }]);
  });
});

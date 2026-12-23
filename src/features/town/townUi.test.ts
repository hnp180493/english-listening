import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEVICE_LOCAL_KEYS, isDeviceLocalKey, KEYS, STORAGE_PREFIX } from '../../core/storage';
import { SFX, sfxSeconds, type SfxName } from './sfx';
import { DEFAULT_TOWN_UI, freshGameTownUi, parseTownUi } from './townUi';

const KEY = STORAGE_PREFIX + KEYS.townUi;
let map: Map<string, string>;

beforeEach(() => {
  map = new Map();
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
      removeItem: (k: string) => void map.delete(k),
    },
    addEventListener: () => {},
  });
});
afterEach(() => vi.unstubAllGlobals());

async function fresh() {
  vi.resetModules();
  return import('./townUi');
}

describe('town-ui (this browser only)', () => {
  it('is a device-local key: never synced, never in a backup', () => {
    expect(KEYS.townUi).toBe('town-ui');
    expect(DEVICE_LOCAL_KEYS.has(KEYS.townUi)).toBe(true);
    expect(isDeviceLocalKey(KEY)).toBe(true);
  });

  it('sound and greetings are on and the welcome not yet seen by default', async () => {
    const ui = await fresh();
    expect(ui.getTownUi()).toEqual({ sound: true, welcomed: false, greet: true, hi: {}, said: {}, people: 'anime', motion: 'code', ride: '', homeHint: false, cityVoice: 'gemini', menu: { known: null, fresh: [], tours: [] }, taught: [], visitTold: '', practiceOpen: false, chatWide: false, grow: { town: -1, city: -1, told: -1, v: 2 } });
    expect(DEFAULT_TOWN_UI).toEqual({ sound: true, welcomed: false, greet: true, hi: {}, said: {}, people: 'anime', motion: 'code', ride: '', homeHint: false, cityVoice: 'gemini', menu: { known: null, fresh: [], tours: [] }, taught: [], visitTold: '', practiceOpen: false, chatWide: false, grow: { town: -1, city: -1, told: -1, v: 2 } });
  });

  it('a change is stored and survives a reload; the other field is kept', async () => {
    const ui = await fresh();
    ui.setTownUi({ sound: false });
    expect(JSON.parse(map.get(KEY)!)).toEqual({ sound: false, welcomed: false, greet: true, hi: {}, said: {}, people: 'anime', motion: 'code', ride: '', homeHint: false, cityVoice: 'gemini', menu: { known: null, fresh: [], tours: [] }, taught: [], visitTold: '', practiceOpen: false, chatWide: false, grow: { town: -1, city: -1, told: -1, v: 2 } });
    ui.setTownUi({ welcomed: true });
    const again = await fresh();
    expect(again.getTownUi()).toEqual({ sound: false, welcomed: true, greet: true, hi: {}, said: {}, people: 'anime', motion: 'code', ride: '', homeHint: false, cityVoice: 'gemini', menu: { known: null, fresh: [], tours: [] }, taught: [], visitTold: '', practiceOpen: false, chatWide: false, grow: { town: -1, city: -1, told: -1, v: 2 } });
  });

  it('reads junk as the defaults', () => {
    for (const junk of [null, 7, 'x', [], { sound: 'yes', welcomed: 1 }, { extra: true }]) expect(parseTownUi(junk)).toEqual(DEFAULT_TOWN_UI);
    // the residents' avatars: 'anime' unless 'classic' was chosen
    expect(parseTownUi({ people: 'classic' }).people).toBe('classic');
    // what this browser watched of the town growing (core/town/grow.ts)
    expect(parseTownUi({ grow: { town: 3, city: 5, told: 5, v: 2 } }).grow).toEqual({ town: 3, city: 5, told: 5, v: 2 });
    // (one stored before the village grew in corners: moved over by the xu it stood for)
    expect(parseTownUi({ grow: { town: 3, city: 5, told: 5 } }).grow).toEqual({ town: 5, city: 9, told: 9, v: 2 });
    expect(parseTownUi({ grow: 'all' }).grow).toEqual({ town: -1, city: -1, told: -1, v: 2 });
    expect(parseTownUi({ motion: 'code' }).motion).toBe('code');
    // a stored 'clips' (the hunched retarget) reads as the walk made in code
    expect(parseTownUi({ motion: 'clips' }).motion).toBe('code');
    expect(parseTownUi({ motion: 'fast' }).motion).toBe('code');
    expect(parseTownUi({ people: 'robots' }).people).toBe('anime');
    expect(parseTownUi({ ride: 'garage-vespa' }).ride).toBe('garage-vespa');
    expect(parseTownUi({ ride: 'Bad Id!' }).ride).toBe('');
    expect(parseTownUi({ cityVoice: 'browser' }).cityVoice).toBe('browser');
    expect(parseTownUi({ cityVoice: 'robot' }).cityVoice).toBe('gemini');
    // "Đủ xu mua nhà" said once (docs/town.md §36): a value stored before the field reads as not said; only true counts
    expect(parseTownUi({ sound: false }).homeHint).toBe(false);
    expect(parseTownUi({ homeHint: true }).homeHint).toBe(true);
    expect(parseTownUi({ homeHint: 'yes' }).homeHint).toBe(false);
    expect(parseTownUi({ taught: ['egg', 'nope', 3, 'egg', 'achievement'] }).taught).toEqual(['achievement', 'egg']);
    expect(parseTownUi({ sound: false, welcomed: true, more: 1 })).toEqual({ sound: false, welcomed: true, greet: true, hi: {}, said: {}, people: 'anime', motion: 'code', ride: '', homeHint: false, cityVoice: 'gemini', menu: { known: null, fresh: [], tours: [] }, taught: [], visitTold: '', practiceOpen: false, chatWide: false, grow: { town: -1, city: -1, told: -1, v: 2 } });
    expect(parseTownUi({ greet: false, hi: { cafe: { id: 'cafe-hi-02', at: 5 }, 'Bad Id': { id: 'x', at: 1 }, home: { id: 'home-hi-01', at: -1 } } })).toEqual({ sound: true, welcomed: false, greet: false, hi: { cafe: { id: 'cafe-hi-02', at: 5 } }, said: {}, people: 'anime', motion: 'code', ride: '', homeHint: false, cityVoice: 'gemini', menu: { known: null, fresh: [], tours: [] }, taught: [], visitTold: '', practiceOpen: false, chatWide: false, grow: { town: -1, city: -1, told: -1, v: 2 } });
  });

  it('keeps the choice for the session when storage refuses the write', async () => {
    const ui = await fresh();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: () => null,
        setItem: () => {
          throw new Error('QuotaExceededError');
        },
        removeItem: () => {},
      },
      addEventListener: () => {},
    });
    ui.setTownUi({ sound: false });
    expect(ui.getTownUi().sound).toBe(false);
  });
});

describe('sound effects', () => {
  const names = Object.keys(SFX) as SfxName[];

  it('are short and soft: nothing rings longer than a breath, nothing is loud', () => {
    for (const name of names) {
      expect(SFX[name].length, name).toBeGreaterThan(0);
      expect(sfxSeconds(name), name).toBeLessThanOrEqual(name === 'level' ? 1.2 : 0.65);
      for (const tone of SFX[name]) {
        expect(tone.vol, name).toBeLessThanOrEqual(0.7);
        expect(tone.hz, name).toBeGreaterThan(80);
        expect(tone.hz, name).toBeLessThan(2000);
        expect(tone.dur, name).toBeGreaterThan(0);
      }
    }
  });

  it('does nothing (and never throws) when off, or where there is no Web Audio', async () => {
    vi.resetModules();
    const sfx = await import('./sfx');
    expect(() => sfx.playSfx('coin', false)).not.toThrow();
    expect(() => sfx.playSfx('coin', true)).not.toThrow();
    expect(() => sfx.stopSfx()).not.toThrow();
  });

  it('a talk holds the rain silent (and thunder) for the whole panel, not only while a line sounds', async () => {
    vi.resetModules();
    const sfx = await import('./sfx');
    expect(() => sfx.holdWeatherSound(true)).not.toThrow();
    expect(() => sfx.setRainSound(1, true)).not.toThrow();
    expect(() => sfx.playThunder(true)).not.toThrow();
    expect(() => sfx.holdWeatherSound(false)).not.toThrow();
  });

  it('police siren: only a real search (not a job guard); a spoken line ducks it, sound-off and a talk cut it', async () => {
    vi.resetModules();
    const { patrolWantsSiren, sirenLevel, sirenShouldPlay, setSirenSound } = await import('./sfx');
    expect(patrolWantsSiren(true, false)).toBe(true);
    expect(patrolWantsSiren(true, true)).toBe(false);
    expect(patrolWantsSiren(false, false)).toBe(false);
    expect(sirenShouldPlay(true, true, false, false)).toBe(true);
    expect(sirenShouldPlay(true, false, false, false)).toBe(false);
    expect(sirenShouldPlay(true, true, true, false)).toBe(false);
    // the scanner talks through a chase: the siren stays on, quieter
    expect(sirenShouldPlay(true, true, false, true)).toBe(true);
    expect(sirenLevel(true)).toBeLessThan(sirenLevel(false));
    expect(sirenShouldPlay(false, true, false, false)).toBe(false);
    expect(() => setSirenSound(true, true, 'police')).not.toThrow();
    expect(() => setSirenSound(true, true, 'ambulance')).not.toThrow();
    expect(() => setSirenSound(false, false)).not.toThrow();
  });

  it('police siren: silent while the tab is hidden (no frame comes to end its note), back with the tab', async () => {
    vi.resetModules();
    const { setSirenSound } = await import('./sfx');
    const levels: number[] = [];
    const param = (log?: number[]) => ({ value: 0, setTargetAtTime: (v: number) => void log?.push(v), setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {}, cancelScheduledValues: () => {} });
    const node = { connect: () => {}, start: () => {} };
    class FakeAudio {
      state = 'running';
      currentTime = 0;
      destination = {};
      createOscillator = () => ({ ...node, frequency: param() });
      createBiquadFilter = () => ({ ...node, frequency: param(), Q: param() });
      createGain = () => ({ ...node, gain: param(levels) });
    }
    const page = { hidden: false, heard: [] as (() => void)[], addEventListener: (_: string, f: () => void) => void page.heard.push(f) };
    const turn = (hidden: boolean) => {
      page.hidden = hidden;
      for (const f of page.heard) f();
    };
    vi.stubGlobal('window', { AudioContext: FakeAudio });
    vi.stubGlobal('document', page);
    try {
      for (let i = 0; i < 3; i++) setSirenSound(true, true, 'police');
      expect(levels.at(-1)).toBeGreaterThan(0);
      turn(true);
      expect(levels.at(-1)).toBe(0);
      turn(false);
      expect(levels.at(-1)).toBeGreaterThan(0);
      // (heard once, however many frames asked for it)
      expect(page.heard).toHaveLength(1);
      setSirenSound(false, true);
      turn(true);
      turn(false);
      expect(levels.at(-1)).toBe(0);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('freshGameTownUi ("Chơi lại thị trấn từ đầu")', () => {
  it('keeps the learner choices and drops the game memory', () => {
    const played = { sound: false, welcomed: true, greet: false, hi: { cafe: { id: 'g1', at: 5 } }, said: { g1: 2 }, people: 'classic', motion: 'code', ride: 'bike', homeHint: true, cityVoice: 'browser', menu: { known: ['town'], fresh: ['farm'], tours: ['farm'] } };
    expect(freshGameTownUi(played)).toEqual({ ...parseTownUi(null), sound: false, greet: false, people: 'classic', cityVoice: 'browser' });
    expect(freshGameTownUi(null)).toEqual(parseTownUi(null));
  });
});

describe('the quest list\'s re-listens row', () => {
  it('its open state is kept (and survives a fresh game: it is a choice, not progress)', () => {
    expect(parseTownUi({ practiceOpen: true }).practiceOpen).toBe(true);
    expect(parseTownUi({ practiceOpen: 'yes' }).practiceOpen).toBe(false);
    expect(freshGameTownUi({ practiceOpen: true }).practiceOpen).toBe(true);
    expect(parseTownUi({ chatWide: true }).chatWide).toBe(true);
    expect(parseTownUi({ chatWide: 1 }).chatWide).toBe(false);
    expect(freshGameTownUi({ chatWide: true }).chatWide).toBe(true);
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_PREFIX } from './storage';

const KEY = STORAGE_PREFIX + 'settings';
const VOICE_AI_KEY = STORAGE_PREFIX + 'voice-ai';

function stubWindow(opts: { blocked?: boolean } = {}) {
  const map = new Map<string, string>();
  const handlers: ((e: { key: string | null }) => void)[] = [];
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => {
        if (opts.blocked) throw new Error('SecurityError');
        return map.get(k) ?? null;
      },
      setItem: (k: string, v: string) => {
        if (opts.blocked) throw new Error('SecurityError');
        map.set(k, v);
      },
      removeItem: (k: string) => void map.delete(k),
    },
    addEventListener: (type: string, fn: (e: { key: string | null }) => void) => {
      if (type === 'storage') handlers.push(fn);
    },
  });
  return { map, fire: (key: string | null) => handlers.forEach((fn) => fn({ key })) };
}

async function freshSettings() {
  vi.resetModules();
  return import('./settings');
}

describe('settings across tabs', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('does not revert a value another tab saved', async () => {
    const { map } = stubWindow();
    const { updateSettings, getSettings } = await freshSettings();
    map.set(KEY, JSON.stringify({ theme: 'dark' })); // tab A, after this tab loaded
    updateSettings({ rate: 0.8 });
    expect(getSettings()).toMatchObject({ theme: 'dark', rate: 0.8 });
    expect(JSON.parse(map.get(KEY)!)).toMatchObject({ theme: 'dark', rate: 0.8 });
  });

  it('the paid AI voice turned off or on in another tab is followed here, although the settings key did not change', async () => {
    const { map, fire } = stubWindow();
    const { getSettings, updateSettings } = await freshSettings();
    updateSettings({ voiceEngine: 'ai' });
    map.delete(VOICE_AI_KEY); // the other tab picked the shipped clips: the synced copy already said 'clips'
    fire(VOICE_AI_KEY);
    expect(getSettings().voiceEngine).toBe('clips');
    map.set(VOICE_AI_KEY, 'true');
    fire(VOICE_AI_KEY);
    expect(getSettings().voiceEngine).toBe('ai');
  });

  it('reloads and notifies on a storage event for the settings key only', async () => {
    const { map, fire } = stubWindow();
    const { getSettings, updateSettings } = await freshSettings();
    let notified = 0;
    // useSettings subscribes through the same listener set that updateSettings notifies.
    updateSettings({}); // baseline write
    map.set(KEY, JSON.stringify({ theme: 'dark' }));
    const before = getSettings();
    fire(STORAGE_PREFIX + 'stats');
    expect(getSettings()).toBe(before);
    fire(KEY);
    notified += getSettings() !== before ? 1 : 0;
    expect(getSettings().theme).toBe('dark');
    expect(notified).toBe(1);
  });

  it('reviewMinutes: default 10, only 5/10/15/20 accepted', async () => {
    const { map } = stubWindow();
    map.set(KEY, JSON.stringify({ reviewMinutes: 15 }));
    let s = await freshSettings();
    expect(s.getSettings().reviewMinutes).toBe(15);
    s.updateSettings({ reviewMinutes: 20 });
    expect(JSON.parse(map.get(KEY)!).reviewMinutes).toBe(20);
    s.updateSettings({ reviewMinutes: 7 });
    expect(s.getSettings().reviewMinutes).toBe(10);
    for (const bad of [7, '10', null, -5, 1e9]) {
      map.set(KEY, JSON.stringify({ reviewMinutes: bad }));
      s = await freshSettings();
      expect(s.getSettings().reviewMinutes).toBe(10);
    }
    map.delete(KEY);
    s = await freshSettings();
    expect(s.getSettings().reviewMinutes).toBe(10);
    expect(s.sanitizeReviewMinutes(5)).toBe(5);
    expect(s.sanitizeReviewMinutes(undefined)).toBe(10);
  });

  it('listenGoal: default 30, only 0/15/30/45/60/90 accepted (0 = off)', async () => {
    const { map } = stubWindow();
    map.set(KEY, JSON.stringify({ listenGoal: 0 }));
    let s = await freshSettings();
    expect(s.getSettings().listenGoal).toBe(0);
    s.updateSettings({ listenGoal: 60 });
    expect(JSON.parse(map.get(KEY)!).listenGoal).toBe(60);
    s.updateSettings({ listenGoal: 31 });
    expect(s.getSettings().listenGoal).toBe(30);
    for (const bad of [31, '30', null, -15, 1e9, NaN]) {
      map.set(KEY, JSON.stringify({ listenGoal: bad }));
      s = await freshSettings();
      expect(s.getSettings().listenGoal).toBe(30);
    }
    map.delete(KEY);
    s = await freshSettings();
    expect(s.getSettings().listenGoal).toBe(30);
    expect(s.LISTEN_GOAL_OPTIONS).toEqual([0, 15, 30, 45, 60, 90]);
    expect(s.sanitizeListenGoal(90)).toBe(90);
    expect(s.sanitizeListenGoal(undefined)).toBe(30);
  });

  it("voiceEngine: default 'clips' (Giọng Gemini có sẵn, never paid), a picked 'browser' or 'ai' sticks", async () => {
    const { map } = stubWindow();
    let s = await freshSettings();
    expect(s.getSettings()).toMatchObject({ voiceEngine: 'clips', voiceChosen: false });
    s.updateSettings({ voiceEngine: 'browser' });
    expect(JSON.parse(map.get(KEY)!)).toMatchObject({ voiceEngine: 'browser', voiceChosen: true });
    s = await freshSettings();
    expect(s.getSettings().voiceEngine).toBe('browser');
    // other settings changes keep the choice
    s.updateSettings({ rate: 0.9 });
    expect(s.getSettings()).toMatchObject({ voiceEngine: 'browser', voiceChosen: true, rate: 0.9 });
    s.updateSettings({ voiceEngine: 'ai' });
    expect(s.getSettings()).toMatchObject({ voiceEngine: 'ai', voiceChosen: true });
    s.updateSettings({ voiceEngine: 'clips' });
    expect(s.getSettings()).toMatchObject({ voiceEngine: 'clips', voiceChosen: true });
    for (const bad of ['gemini', 1, null, true]) {
      map.set(KEY, JSON.stringify({ voiceEngine: bad, voiceChosen: true }));
      s = await freshSettings();
      expect(s.getSettings().voiceEngine).toBe('clips');
    }
    expect(s.sanitizeVoiceEngine('browser')).toBe('browser');
    expect(s.sanitizeVoiceEngine('ai')).toBe('ai');
    expect(s.sanitizeVoiceEngine(undefined)).toBe('clips');
  });

  it("migration: a stored 'browser' from before the shipped clips (no voiceChosen) becomes 'clips', never the paid 'ai'", async () => {
    const { map } = stubWindow();
    map.set(KEY, JSON.stringify({ voiceURI: null, rate: 1.1, voiceEngine: 'browser' }));
    let s = await freshSettings();
    expect(s.getSettings()).toMatchObject({ voiceEngine: 'clips', voiceChosen: false, rate: 1.1 });
    // an unrelated change saves the migrated value without marking it as a choice
    s.updateSettings({ theme: 'dark' });
    expect(JSON.parse(map.get(KEY)!)).toMatchObject({ voiceEngine: 'clips', voiceChosen: false });
    // what the first shipped-clips build stored ('ai' forced, flag false) was not a choice either
    map.set(KEY, JSON.stringify({ voiceEngine: 'ai', voiceChosen: false }));
    s = await freshSettings();
    expect(s.getSettings()).toMatchObject({ voiceEngine: 'clips', voiceChosen: false });
  });

  it("migration: a stored 'ai' from before the flag was the learner's choice of the AI voice, and stays (device-local now)", async () => {
    const { map } = stubWindow();
    map.set(KEY, JSON.stringify({ voiceEngine: 'ai', rate: 1 }));
    let s = await freshSettings();
    expect(s.getSettings()).toMatchObject({ voiceEngine: 'ai', voiceChosen: true });
    // the choice moved to this browser's own key; the synced copy never holds 'ai'
    expect(map.get(VOICE_AI_KEY)).toBe('true');
    expect(JSON.parse(map.get(KEY)!)).toMatchObject({ voiceEngine: 'clips', voiceChosen: true });
    s.updateSettings({ theme: 'light' });
    expect(JSON.parse(map.get(KEY)!)).toMatchObject({ voiceEngine: 'clips', voiceChosen: true, theme: 'light' });
    s = await freshSettings();
    expect(s.getSettings()).toMatchObject({ voiceEngine: 'ai', theme: 'light' });
  });

  it("the paid AI voice is chosen per browser: never stored in the synced settings, never arriving from them", async () => {
    const { map } = stubWindow();
    let s = await freshSettings();
    s.updateSettings({ voiceEngine: 'browser' });
    s.updateSettings({ voiceEngine: 'ai' });
    expect(s.getSettings().voiceEngine).toBe('ai');
    expect(map.get(VOICE_AI_KEY)).toBe('true');
    // other machines keep following the last free engine
    expect(JSON.parse(map.get(KEY)!)).toMatchObject({ voiceEngine: 'browser', voiceChosen: true });
    s.updateSettings({ voiceEngine: 'clips' });
    expect(map.has(VOICE_AI_KEY)).toBe(false);
    expect(s.getSettings().voiceEngine).toBe('clips');
    // account sync / a backup replaced the synced settings: an 'ai' there (old build) is cleaned on import; a browser
    // that never chose the AI voice stays on a free one even if the stored value says 'ai' with the flag false
    map.set(KEY, JSON.stringify({ voiceEngine: 'clips', voiceChosen: true }));
    s = await freshSettings();
    expect(s.getSettings().voiceEngine).toBe('clips');
    const { sanitizeSettingsJSON } = await import('./backup');
    map.set(KEY, sanitizeSettingsJSON(JSON.stringify({ voiceEngine: 'ai', voiceChosen: true }))!);
    s = await freshSettings();
    expect(s.getSettings().voiceEngine).toBe('clips');
    expect(map.has(VOICE_AI_KEY)).toBe(false);
  });

  it('changedAt: moves with every real change, past any value seen, and not on a no-op', async () => {
    const { map } = stubWindow();
    const s = await freshSettings();
    s.updateSettings({ theme: 'dark' }, 1000);
    expect(JSON.parse(map.get(KEY)!).changedAt).toBe(1000);
    s.updateSettings({ theme: 'dark' }, 2000);
    expect(JSON.parse(map.get(KEY)!).changedAt).toBe(1000);
    // a value merged in from a machine whose clock is ahead
    map.set(KEY, JSON.stringify({ ...JSON.parse(map.get(KEY)!), changedAt: 9000 }));
    s.updateSettings({ rate: 0.9 }, 3000);
    expect(JSON.parse(map.get(KEY)!).changedAt).toBe(9001);
    // the AI voice choice is device-local: it does not touch the synced copy's changedAt
    s.updateSettings({ voiceEngine: 'clips' }, 4000);
    const at = JSON.parse(map.get(KEY)!).changedAt;
    s.updateSettings({ voiceEngine: 'ai' }, 5000);
    expect(JSON.parse(map.get(KEY)!).changedAt).toBe(at);
  });

  it('backup keeps the voice choice flag', async () => {
    const { sanitizeSettingsJSON } = await import('./backup');
    expect(JSON.parse(sanitizeSettingsJSON(JSON.stringify({ voiceEngine: 'browser', voiceChosen: true })) ?? '{}')).toEqual({
      voiceEngine: 'browser',
      voiceChosen: true,
    });
    expect(JSON.parse(sanitizeSettingsJSON(JSON.stringify({ voiceChosen: 'yes' })) ?? '{}')).toEqual({});
  });

  it('the interface language is Vietnamese by default, is saved with a change time and survives a backup', async () => {
    const { map } = stubWindow();
    const s = await freshSettings();
    expect(s.getSettings().lang).toBe('vi');
    s.updateSettings({ lang: 'en' }, 7000);
    expect(s.getSettings().lang).toBe('en');
    expect(JSON.parse(map.get(KEY)!)).toMatchObject({ lang: 'en', changedAt: 7000 });
    // the same value again is not a change
    s.updateSettings({ lang: 'en' }, 9000);
    expect(JSON.parse(map.get(KEY)!).changedAt).toBe(7000);

    const { sanitizeSettingsJSON } = await import('./backup');
    expect(JSON.parse(sanitizeSettingsJSON(JSON.stringify({ lang: 'en' })) ?? '{}')).toEqual({ lang: 'en' });
    expect(JSON.parse(sanitizeSettingsJSON(JSON.stringify({ lang: 'fr' })) ?? '{}')).toEqual({});
  });

  it('an unknown stored language falls back to Vietnamese', async () => {
    const { map } = stubWindow();
    map.set(KEY, JSON.stringify({ lang: 'fr', rate: 0.9 }));
    const s = await freshSettings();
    expect(s.getSettings()).toMatchObject({ lang: 'vi', rate: 0.9 });
  });

  it('keeps in-memory changes when storage is blocked', async () => {
    stubWindow({ blocked: true });
    const { updateSettings, getSettings } = await freshSettings();
    updateSettings({ theme: 'dark' });
    updateSettings({ rate: 0.8 });
    expect(getSettings()).toMatchObject({ theme: 'dark', rate: 0.8 });
  });
});

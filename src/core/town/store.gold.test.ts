// A golden episode against a fake localStorage (docs/town.md §45): the run, the resume, the preview that writes nothing.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEYS, STORAGE_PREFIX } from '../storage';

const NOW = new Date(2026, 11, 20, 22, 0).getTime();
const P = STORAGE_PREFIX;
const TOWN = P + 'town-progress';
let map: Map<string, string>;

beforeEach(() => {
  map = new Map();
  const storage = {
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
  map.set(P + KEYS.deviceId, JSON.stringify('d-test0001'));
  vi.stubGlobal('window', { localStorage: storage, addEventListener: () => {} });
});
afterEach(() => vi.unstubAllGlobals());

async function fresh() {
  vi.resetModules();
  return import('./store');
}

describe('a golden episode', () => {
  it('starts as a preview that writes nothing, in any version, with the version\'s lines', async () => {
    const town = await fresh();
    const lines = async (rel: 'friend' | 'dating' | 'ex') => {
      const s = town.startGoldEpisode('station', rel, true);
      if (!s.ok) throw new Error('not started');
      expect(s.gold).toMatchObject({ rel, preview: true, resume: null });
      return s.turns.map((t) => t.base);
    };
    const friend = await lines('friend');
    const dating = await lines('dating');
    const ex = await lines('ex');
    expect(dating).not.toEqual(friend);
    expect(ex).not.toEqual(friend);
    expect(map.has(TOWN)).toBe(false);
  });

  it('runs through: gist, the choices and lines, the finish pays 40 and it is told once', async () => {
    const town = await fresh();
    const s = town.startGoldEpisode('station', 'friend');
    if (!s.ok) throw new Error('not started');
    expect(s.gold).toMatchObject({ rel: 'friend', preview: false, resume: null });
    expect(town.recordEpisodeGist(true, 1, NOW)).toMatchObject({ right: true });
    let turns = s.turns;
    for (let i = 0; i < turns.length; i++) {
      const t = turns[i];
      if (t.pick) {
        const c = town.recordEpisodeChoice(t.base, t.pick.options[0].id, NOW + i);
        expect(c).not.toBeNull();
        turns = c!.turns; // the lines after a pick are the ones of that pick
      } else if (!t.narration) town.recordEpisodeLine(t.line, 'first', NOW + i);
    }
    const r = town.finishTownEpisode(NOW + 10_000)!;
    expect(r.finishXu).toBe(40);
    expect(town.startGoldEpisode('station', 'friend')).toEqual({ ok: false, reason: 'none' });
    // heard once, it can still be played as a preview
    expect(town.startGoldEpisode('station', 'friend', true).ok).toBe(true);
  });

  it('goes on where it stopped', async () => {
    const town = await fresh();
    const s = town.startGoldEpisode('station', 'friend');
    if (!s.ok) throw new Error('not started');
    town.recordEpisodeGist(true, 1, NOW);
    const first = s.turns.filter((t) => !t.pick && !t.narration).slice(0, 3);
    for (const [i, t] of first.entries()) town.recordEpisodeLine(t.line, 'first', NOW + i);
    const again = (await fresh()).startGoldEpisode('station', 'friend');
    if (!again.ok || !again.gold) throw new Error('not started');
    expect(again.gold.resume).not.toBeNull();
    expect(again.gold.resume!.at).toBeGreaterThan(0);
    const next = again.turns[again.gold.resume!.at];
    expect(first.map((t) => t.line.id)).not.toContain(next.line.id);
  });

  it('has narration that is only read, and questions that are answered and paid like a line', async () => {
    const town = await fresh();
    const s = town.startGoldEpisode('station', 'friend');
    if (!s.ok) throw new Error('not started');
    const story = s.turns.filter((t) => t.narration);
    expect(story.length).toBeGreaterThan(5);
    for (const t of story) expect(t.line.text).toBe('');
    const asks = s.turns.filter((t) => t.ask);
    expect(asks).toHaveLength(2);
    for (const a of asks) {
      // a question is about the spoken lines right after it
      const at = s.turns.indexOf(a);
      const after = s.turns.slice(at + 1).filter((t) => !t.narration && !t.ask);
      expect(a.ask!.covers).toEqual(after.slice(0, a.ask!.covers.length).map((t) => t.base));
      expect(a.ask!.options).toHaveLength(3);
    }
    town.recordEpisodeGist(true, 1, NOW);
    let turns = s.turns;
    let paid = 0;
    for (let i = 0; i < turns.length; i++) {
      const t = turns[i];
      if (t.pick) turns = town.recordEpisodeChoice(t.base, t.pick.options[0].id, NOW + i)!.turns;
      else if (!t.narration) {
        // the run cannot finish while a question stands unanswered
        if (t.ask && i === turns.findIndex((x) => x.ask)) {
          expect(town.finishTownEpisode(NOW + 5_000)).toBeNull();
        }
        const r = town.recordEpisodeLine(t.line, 'first', NOW + i);
        if (t.ask) paid += r.reward;
      }
    }
    expect(paid).toBeGreaterThan(0);
    expect(town.finishTownEpisode(NOW + 10_000)).not.toBeNull();
  });

  it('goes on after an answered question, not at it', async () => {
    const town = await fresh();
    const s = town.startGoldEpisode('station', 'friend');
    if (!s.ok) throw new Error('not started');
    town.recordEpisodeGist(true, 1, NOW);
    let turns = s.turns;
    const q = turns.findIndex((t) => t.ask);
    for (let i = 0; i <= q; i++) {
      const t = turns[i];
      if (t.pick) turns = town.recordEpisodeChoice(t.base, t.pick.options[0].id, NOW + i)!.turns;
      else if (!t.narration) town.recordEpisodeLine(t.line, 'first', NOW + i);
    }
    const again = (await fresh()).startGoldEpisode('station', 'friend');
    if (!again.ok || !again.gold?.resume) throw new Error('no resume');
    const next = again.turns[again.gold.resume.at];
    expect(next.ask).toBeUndefined();
    expect(again.gold.resume.at).toBeGreaterThan(q);
  });

  it('refuses a place with none', async () => {
    const town = await fresh();
    expect(town.startGoldEpisode('nowhere', 'friend')).toEqual({ ok: false, reason: 'unknown' });
  });
});

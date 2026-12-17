// The golden episodes (docs/town.md §45): the rules (when, which version, which lines) and the content they run on.

import { describe, expect, it } from 'vitest';
import { readAllDictionaries } from '../../../scripts/i18n-scan.mjs';
import { GOLD_EPISODES, goldEpisodeById, goldEpisodeOf } from '../../data/gold';
import { dictationAudio } from '../../features/dictation/decodeCache';
import { LONE_APOSTROPHE, SAPI_MISREAD } from '../decoder/sapiMisread';
import { isFaceMood } from './faceMood';
import { goldStatus, inGoldWindow } from './gold';
import { GOLD_RELATIONS, GOLD_WORLD_PLAYS, goldKnown, goldLines, goldWorldLines, goldWorldPick, lineThere } from './goldLines';
import { isEpisodeId, isFactId } from './progress';
import { storyLineById } from './storyLines';

const station = goldEpisodeOf('station')!;
const base = { points: 2000, finished: false, upset: false, minute: 22 * 60 };

describe('the evening window', () => {
  it('runs inside the day and past midnight', () => {
    expect(inGoldWindow(21 * 60 + 30, [21 * 60 + 30, 22 * 60 + 30])).toBe(true);
    expect(inGoldWindow(22 * 60 + 30, [21 * 60 + 30, 22 * 60 + 30])).toBe(false);
    expect(inGoldWindow(30, [10, 50])).toBe(true);
    expect(inGoldWindow(23 * 60, [22 * 60, 60])).toBe(true);
    expect(inGoldWindow(30, [22 * 60, 60])).toBe(true);
    expect(inGoldWindow(2 * 60, [22 * 60, 60])).toBe(false);
  });
});

describe('who is asked, and when', () => {
  it('needs ten golden hearts', () => {
    expect(goldStatus(station, { ...base, points: 1999 }).status).toBe('locked');
    expect(goldStatus(station, base).status).toBe('open');
  });
  it('waits for its evening, and says when', () => {
    expect(goldStatus(station, { ...base, minute: 12 * 60 })).toEqual({ status: 'shut', when: station.gold!.when });
  });
  it('is not told by someone who is angry, except Max', () => {
    expect(goldStatus(station, { ...base, upset: true }).status).toBe('upset');
    expect(goldStatus({ placeId: 'phone', gold: station.gold }, { ...base, upset: true }).status).toBe('open');
  });
  it('is told once, and a story begun goes on whatever the hour', () => {
    expect(goldStatus(station, { ...base, finished: true }).status).toBe('done');
    expect(goldStatus(station, { ...base, minute: 12 * 60, started: true }).status).toBe('open');
  });
  it('is open to the admin always, unless heard', () => {
    expect(goldStatus(station, { points: 0, finished: false, upset: true, minute: 0 }, true).status).toBe('open');
  });
});

describe('the lines of a version', () => {
  it('`when` takes a term, a negation, an "and", or a list (any of)', () => {
    const k = (...f: string[]) => (x: string) => f.includes(x);
    expect(lineThere({}, k())).toBe(true);
    expect(lineThere({ when: 'a' }, k('a'))).toBe(true);
    expect(lineThere({ when: '!a' }, k('a'))).toBe(false);
    expect(lineThere({ when: 'a&!b' }, k('a', 'b'))).toBe(false);
    expect(lineThere({ when: ['a', 'b'] }, k('b'))).toBe(true);
  });
  it('an unpicked choice counts as its first option; a picked one only itself', () => {
    const c = station.lines.find((l) => l.choices)!;
    const first = c.choices![0].learn![0];
    const second = c.choices![1].learn![0];
    expect(goldKnown(station, 'friend', new Map(), () => false)(first)).toBe(true);
    const k = goldKnown(station, 'friend', new Map([[c.id, c.choices![1].id]]), () => false);
    expect(k(second)).toBe(true);
    expect(k(first)).toBe(false);
  });
  it('old facts from the rest of the game count, but a gold or rel fact only from this run', () => {
    const k = goldKnown(station, 'ex', new Map(), (f) => f === 'you:garden-helper' || f === 'rel:friend');
    expect(k('you:garden-helper')).toBe(true);
    expect(k('rel:friend')).toBe(false);
    expect(k('rel:ex')).toBe(true);
  });
});

describe('what stays in the world', () => {
  const eps = GOLD_EPISODES;
  it('a finished episode leaves lines, each said a few times', () => {
    const done = new Set(eps.map((e) => e.id));
    const first = goldWorldPick(eps, done, 'station', () => 0);
    expect(first).not.toBeNull();
    expect(goldWorldPick(eps, new Set(), 'station', () => 0)).toBeNull();
    const said = new Map<string, number>();
    for (let i = 0; i < 20; i++) {
      const l = goldWorldPick(eps, done, 'station', (id) => said.get(id) ?? 0);
      if (!l) break;
      said.set(l.id, (said.get(l.id) ?? 0) + 1);
    }
    const said3 = (id: string) => said.get(id) ?? 0;
    expect(Math.max(...said.values())).toBe(GOLD_WORLD_PLAYS);
    // what stays does not stop: after the first three it comes back, rarely, for good
    expect(goldWorldPick(eps, done, 'station', said3, 1)).toBeNull();
    const rare = [...Array(40).keys()].map((n) => goldWorldPick(eps, done, 'station', said3, n + 1)).filter((l) => l !== null);
    expect(rare.length).toBe(10);
    expect(new Set(rare.map((l) => l!.id)).size).toBeGreaterThan(1);
  });
});

describe('the golden episodes themselves', () => {
  it('are findable by place and id', () => {
    for (const e of GOLD_EPISODES) {
      expect(goldEpisodeById(e.id)).toBe(e);
      expect(goldEpisodeOf(e.placeId)).toBe(e);
      expect(e.id).toBe(`${e.placeId}-gold`);
      expect(isEpisodeId(e.id)).toBe(true);
    }
    expect(new Set(GOLD_EPISODES.map((e) => e.placeId)).size).toBe(GOLD_EPISODES.length);
  });
  it('has an English entry (the same English as the line) for every meaning a lover or an ex reads', () => {
    const dicts = readAllDictionaries();
    const has = (vi: string): string | undefined => [...dicts.values()].map((d) => d.get(vi)).find((x) => x !== undefined);
    for (const e of GOLD_EPISODES) {
      for (const l of e.lines) {
        for (const v of l.vis ?? []) expect(has(v.vi), v.vi).toBe(l.text);
        for (const c of l.choices ?? []) for (const v of c.vis ?? []) expect(has(v.vi), v.vi).toBe(c.text);
      }
    }
  });
  it('gives a lover and an ex the same pronouns, and a friend never anh / em for a line of a friend', () => {
    const e = GOLD_EPISODES.find((x) => x.id === 'station-gold')!;
    const line = e.lines.find((l) => l.text === 'You\'d do that? ...Thanks. But if I don\'t do this one, I never will.')!;
    expect(line.vi).toContain('Bạn');
    expect(line.vis?.map((v) => v.if)).toEqual(['rel:lover', 'rel:ex']);
    expect(line.vis![0].vi).toBe(line.vis![1].vi);
    expect(line.vis![0].vi).toMatch(/^Em .* anh /);
    // a line said to a nurse stays as it is
    expect(e.lines.find((l) => l.text.startsWith('Hello. Um. Hi.'))!.vis).toBeUndefined();
  });
  for (const e of GOLD_EPISODES) {
    describe(e.id, () => {
      it('has a window, a gist and a story long enough to listen to', () => {
        const [from, to] = e.gold!.window;
        expect(from).toBeGreaterThanOrEqual(0);
        expect(to).toBeLessThanOrEqual(1440);
        expect(e.gold!.when.length).toBeGreaterThan(3);
        expect(e.gist.options.length).toBe(3);
        expect(e.gist.answer).toBeGreaterThanOrEqual(0);
        expect(e.gist.answer).toBeLessThan(3);
        expect(e.lines.length).toBeGreaterThanOrEqual(36);
      });
      it('has unique line ids, option ids and facts that are valid', () => {
        const ids = new Set<string>();
        for (const l of e.lines) {
          expect(l.id.startsWith(`${e.id}-`), l.id).toBe(true);
          expect(ids.has(l.id), l.id).toBe(false);
          ids.add(l.id);
          for (const c of l.choices ?? []) {
            expect(ids.has(c.id), c.id).toBe(false);
            ids.add(c.id);
            for (const f of c.learn ?? []) expect(isFactId(f), f).toBe(true);
          }
          // (narration and questions say nothing, so they are no line of the town's)
          if (!l.narration && !l.ask) expect(storyLineById(l.id)?.line.id).toBe(l.id);
        }
      });
      it('says only what can be spoken: faces are real, words are SAPI-safe, guests exist', () => {
        const texts: string[] = [];
        // what is sent to the voice (dictationAudio: the connected spelling, the written text)
        const spoken = (x: { text: string; say?: string }) => [dictationAudio(x).connected.replace(/n't\b/g, 'nt')];
        for (const l of e.lines) {
          texts.push(...spoken(l), ...(l.choices ?? []).flatMap(spoken));
          if (l.mood) expect(isFaceMood(l.mood), `${l.id} ${l.mood}`).toBe(true);
          if (l.hidden !== undefined) expect(l.hidden.length, l.id).toBeGreaterThan(2);
          if (l.who.startsWith('g:')) expect(e.guests?.[l.who.slice(2)], l.id).toBeDefined();
          if (!l.narration && !l.ask) expect(l.text.trim().length, l.id).toBeGreaterThan(0);
          else expect(l.text, l.id).toBe('');
          expect(l.vi.trim().length, l.id).toBeGreaterThan(0);
        }
        for (const w of e.gold!.world ?? []) texts.push(...spoken(w));
        for (const t of texts) {
          expect(t, t).not.toMatch(SAPI_MISREAD);
          expect(t, t).not.toMatch(LONE_APOSTROPHE);
        }
      });
      it('reaches an end in every version, and every option has an answer that follows it', () => {
        for (const rel of GOLD_RELATIONS) {
          const lines = goldLines(e, goldKnown(e, rel, new Map(), () => false));
          expect(lines.length, rel).toBeGreaterThanOrEqual(30);
          expect(lines[0].who, rel).not.toBe('you');
          for (const l of lines) for (const f of (l.when ? [l.when].flat() : []).flatMap((w) => w.split('&'))) expect(f.replace('!', '')).toMatch(/^(rel:|gold:|you:|[a-z]+:)/);
        }
        for (const l of e.lines.filter((x) => x.choices)) {
          const n = e.lines.findIndex((x) => x.id === l.id);
          for (const c of l.choices!) {
            const fact = c.learn![0];
            const answers = e.lines.slice(n + 1).filter((x) => [x.when ?? []].flat().some((w) => w.split('&').includes(fact)));
            expect(answers.length, c.id).toBeGreaterThan(0);
          }
        }
      });
      it('leaves something in the world: words by their own people', () => {
        const w = goldWorldLines([e]);
        expect(w.length).toBeGreaterThan(0);
        expect(e.gold!.kept?.length).toBeGreaterThan(10);
      });
    });
  }
});

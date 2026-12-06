// Lily's chat persona follows her route: each fact appears once its scene was played and goes once the route changed it.
import { describe, expect, it } from 'vitest';
import { emptyTownLife, withEvent, withStep, type TownLife } from '../../core/town/life';
import { emptyTownProgress } from '../../core/town/progress';
import { buildChatContext, scenePlayed, stageFacts } from './context';
import { PERSONAS } from './personas';

const T0 = new Date(2026, 11, 1, 10).getTime();
const DAY = 86_400_000;
const persona = (life: TownLife) => buildChatContext('park', emptyTownProgress(), life, T0 + 400 * DAY)?.persona ?? '';
const heard = (life: TownLife, scene: string, n: number) => withEvent(life, { kind: 'scene', who: 'park', at: T0 + n * DAY, o: scene });

/** The book after the route up to a point: the confession, dates 1–3, then the later scenes by id. */
function playedTo(scenes: readonly string[]): TownLife {
  let life = withStep(emptyTownLife(), 'park', 'dating', T0);
  let n = 1;
  for (const s of scenes) {
    const step = s === 'park-date-1' ? 'date1' : s === 'park-date-2' ? 'date2' : s === 'park-date-3' ? 'date3' : null;
    life = step ? withStep(life, 'park', step, T0 + n * DAY) : heard(life, s, n);
    n++;
  }
  return life;
}

describe("Lily's persona by route stage", () => {
  it('before date 1: owes the lunch, cannot swim, says nothing of her parents', () => {
    const p = persona(playedTo([]));
    expect(p).toContain('still owes the learner lunch');
    expect(p).toContain("can't swim");
    expect(p).not.toContain('mom left');
  });

  it('date 1 played: the lunch is paid and a running joke', () => {
    const p = persona(playedTo(['park-date-1']));
    expect(p).not.toContain('still owes');
    expect(p).toContain('owe each other forever');
  });

  it('date 5 played: she has told about her mom; swimming lessons begin', () => {
    const before = persona(playedTo(['park-date-1', 'park-date-2', 'park-date-3', 'park-date-4']));
    expect(before).not.toContain('mom left');
    const after = persona(playedTo(['park-date-1', 'park-date-2', 'park-date-3', 'park-date-4', 'park-date-5']));
    expect(after).toContain('her mom left the summer Lily was seven');
    expect(after).toContain('teaching her to swim');
    expect(after).not.toContain("can't swim");
  });

  it('date 7 played: the letter in her desk; chapter 12: thrown away; chapter 11: team lead', () => {
    const dates = ['park-date-1', 'park-date-2', 'park-date-3', 'park-date-4', 'park-date-5', 'park-date-6', 'park-date-7'];
    expect(persona(playedTo(dates.slice(0, 6)))).not.toContain('letter quitting Loom');
    expect(persona(playedTo(dates))).toContain('letter quitting Loom');
    const lead = persona(playedTo([...dates, 'park-story-11']));
    expect(lead).toContain('leads a small team');
    expect(lead).toContain('letter quitting Loom');
    const thrown = persona(playedTo([...dates, 'park-story-11', 'park-story-12']));
    expect(thrown).not.toContain('letter quitting Loom');
    expect(thrown).toContain('threw the old resignation letter away');
  });

  it("chapter 15: her mother's letter; chapter 18: she swims across the lake", () => {
    const dates = ['park-date-1', 'park-date-2', 'park-date-3', 'park-date-4', 'park-date-5'];
    expect(persona(playedTo([...dates, 'park-story-14']))).not.toContain('Her mother wrote');
    expect(persona(playedTo([...dates, 'park-story-15']))).toContain('Her mother wrote');
    expect(persona(playedTo([...dates, 'park-story-17']))).toContain('teaching her to swim');
    const swum = persona(playedTo([...dates, 'park-story-18']));
    expect(swum).toContain('swam all the way across the lake');
    expect(swum).not.toContain('teaching her to swim');
  });

  it('a court step counts as played (from the book), another person\'s scene does not', () => {
    const life = withStep(withStep(emptyTownLife(), 'park', 'dating', T0), 'park', 'date1', T0 + DAY);
    expect(scenePlayed(life, 'park', 'park-date-1')).toBe(true);
    expect(scenePlayed(life, 'park', 'park-date-5')).toBe(false);
    const other = withEvent(emptyTownLife(), { kind: 'scene', who: 'cafe', at: T0, o: 'park-date-5' });
    expect(scenePlayed(other, 'park', 'park-date-5')).toBe(false);
    expect(stageFacts(PERSONAS.park.stages, emptyTownLife(), 'park').every((t) => !t.includes('mom left'))).toBe(true);
  });
});

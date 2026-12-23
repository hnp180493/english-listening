// The men's routes of Westbay (Rico, Marcus, Kit, Jonah): each can be walked from the first date to every ending, and a
// save made before the route was rebuilt (dating, engaged, married) still loads and goes on (docs/romance-branching.md).
import { describe, expect, it } from 'vitest';
import { CITY_SUITORS } from '.';
import { endingEvent, romanceStatus, romanceSteps, sceneMemory, ACT_GATES } from '../../../core/town/romance';
import { emptyTownLife, withChoice, withEvent, withProfile, withStep, type TownLife } from '../../../core/town/life';
import { heardRight, isBranching, proposalEnding, routeBond } from '../../../core/town/romanceBranch';
import { suitorScenes, type RomanceScene, type Suitor } from '../../../core/town/romanceTypes';

const MEN = ['rico', 'marcus', 'kit', 'jonah'];
const T = new Date(2026, 11, 1, 10).getTime();
const DAY = 86400000;
const acts = new Set<string>(ACT_GATES);
const facts = { hearts: 10, bouquets: 1, rings: 1, acts, where: 'city' as const };
const learner = () => withProfile(emptyTownLife(), { gender: 'female', name: 'An', skin: '#f6d3b8', hair: 'long', hairColor: '#3b2a22' }, T);
const suitorOf = (id: string): Suitor => {
  const s = CITY_SUITORS.find((x) => x.placeId === id);
  if (!s) throw new Error(id);
  return s;
};
const has = (id: string) => CITY_SUITORS.some((x) => x.placeId === id && !!x.endings);

/** The option of a scene that sets `flag`, wherever it stands. */
function slipOption(x: unknown, flag: string): string {
  if (!x || typeof x !== 'object') return '';
  const o = x as { id?: string; sets?: string[] };
  if (o.sets?.includes(flag)) return o.id!;
  for (const v of Object.values(x)) {
    const found = slipOption(v, flag);
    if (found) return found;
  }
  return '';
}

/** The route courted up to the proposal, each choice the `rank`-th best at its first branch point. */
function courted(id: string, rank: number): { life: TownLife; at: number } {
  const s = suitorOf(id);
  let life = withStep(learner(), id, 'dating', T);
  const choose = (scene: RomanceScene, at: number) => {
    for (const c of [scene.choice, ...(scene.choices ?? [])]) {
      if (!c) continue;
      const sorted = [...c.options].sort((a, b) => b.points - a.points);
      const key = c === scene.choice ? scene.id : `${scene.id}:${(c as { id?: string }).id}`;
      void key;
      life = withChoice(life, scene.id, sorted[Math.min(rank, sorted.length - 1)].id, at).life;
      break;
    }
  };
  choose(s.confess, T);
  let at = T;
  s.dates.forEach((d, i) => {
    at += DAY;
    life = withStep(life, id, (['date1', 'date2', 'date3'] as const)[i], at);
    choose(d, at);
  });
  for (const d of s.moreDates ?? []) {
    at += DAY;
    life = withEvent(life, { kind: 'scene', who: id, at, o: d.id });
    choose(d, at);
  }
  return { life, at: at + DAY };
}

describe.each(MEN.filter(has))('the route of %s', (id) => {
  const s = suitorOf(id);

  it('has two make-up dates, a good ending and a "later", and a key line in every branching scene', () => {
    expect(s.endings?.good?.id).toBe(`${id}-proposal-good`);
    expect(s.endings?.later.id).toBe(`${id}-proposal-later`);
    expect((s.mends ?? []).map((m) => m.id)).toEqual([`${id}-mend-1`, `${id}-mend-2`]);
    for (const m of s.mends ?? []) expect(isBranching(m), m.id).toBe(true);
  });

  it('warm to the end: the good ending, engaged', () => {
    const { life, at } = courted(id, 0);
    expect(routeBond(life.choices, s).share).toBeGreaterThanOrEqual(0.7);
    expect(proposalEnding(routeBond(life.choices, s).share)).toBe('good');
    const step = romanceSteps(life, id, facts, at)[0];
    expect(step).toMatchObject({ kind: 'proposal', ready: true, records: 'engaged', heard: endingEvent(id, 'good'), scene: { id: `${id}-proposal-good` } });
  });

  it('cold to the end: "later"; a make-up date a day; one heard right and the proposal comes back', () => {
    const { life: l0, at: d0 } = courted(id, 9);
    expect(routeBond(l0.choices, s).share).toBeLessThan(0.4);
    let life = withEvent(l0, { kind: 'scene', who: id, at: d0, o: `${id}-proposal-later` });
    expect(romanceSteps(life, id, facts, d0 + 1000)[0]).toMatchObject({ kind: 'date', ready: false });
    const mend = romanceSteps(life, id, facts, d0 + DAY)[0];
    expect(mend).toMatchObject({ kind: 'date', ready: true, scene: { id: `${id}-mend-1` } });
    life = withEvent(life, { kind: 'scene', who: id, at: d0 + DAY, o: `${id}-mend-1` });
    const key = s.mends![0].choice!;
    const right = key.options.find((o) => o.heard === true)!;
    life = withChoice(life, `${id}-mend-1`, right.id, d0 + DAY).life;
    expect(heardRight(life.choices, s.mends![0])).toBe(true);
    const again = romanceSteps(life, id, facts, d0 + 3 * DAY)[0];
    expect(again).toMatchObject({ kind: 'proposal', ready: true, records: 'engaged' });
  });

  it('an act gate: what needs the taxi office is not said before the act that opens it', () => {
    const gated = suitorScenes(s).filter((x) => !!x.if && ACT_GATES.includes(x.if));
    for (const sc of gated) {
      const without = sceneMemory(learner(), id, T, new Set());
      expect(without.flags.has(sc.if!), sc.id).toBe(false);
      expect(sceneMemory(learner(), id, T, acts).flags.has(sc.if!), sc.id).toBe(true);
    }
  });

  it('a save made before the rebuild goes on: dating, engaged, married', () => {
    const old = ['date1', 'date2', 'date3'] as const;
    let dating = withStep(learner(), id, 'dating', T);
    dating = withStep(dating, id, old[2], T + DAY);
    expect(() => romanceSteps(dating, id, facts, T + 3 * DAY)).not.toThrow();
    const stepD = romanceSteps(dating, id, facts, T + 3 * DAY)[0];
    expect(stepD).toBeTruthy();
    for (const stage of ['engaged', 'married'] as const) {
      const life = withStep(withStep(learner(), id, 'dating', T), id, stage, T + 2 * DAY);
      expect(() => romanceSteps(life, id, facts, T + 5 * DAY), stage).not.toThrow();
      expect(romanceSteps(life, id, facts, T + 5 * DAY).length, stage).toBeGreaterThan(0);
    }
  });
});

describe('a return date set the day after the slip (Suitor.again)', () => {
  it.each(MEN)('%s: only while the courtship ended there; one that went on to the next dates starts from the first date', (id) => {
    const s = suitorOf(id);
    const back = s.again![0];
    // where its flag is set: the option's date, or the date whose option sets the flag
    const at = s.moreDates!.findIndex((d) => JSON.stringify(d).includes(`"${back.if}"`));
    expect(at, back.if).toBeGreaterThanOrEqual(0);
    const slip = JSON.stringify(s.moreDates![at]).includes(`"id":"${back.if}"`) ? back.if! : slipOption(s.moreDates![at], back.if!);
    const dateBack = (heard: number) => {
      let life = withStep(learner(), id, 'dating', T);
      let t = T;
      for (const d of ['date1', 'date2', 'date3'] as const) life = withStep(life, id, d, (t += DAY));
      for (const d of s.moreDates!.slice(0, heard)) life = withEvent(life, { kind: 'scene', who: id, at: (t += DAY), o: d.id });
      life = withChoice(life, `${s.moreDates![at].id}:x`, slip, t).life;
      life = withEvent(life, { kind: 'broke-up', who: id, at: (t += DAY), o: 'you' });
      life = withStep(life, id, 'dating', (t += 30 * DAY));
      return romanceSteps(life, id, facts, t + DAY)[0];
    };
    expect(dateBack(at + 1)).toMatchObject({ kind: 'date', ready: true, scene: { id: back.id } });
    // the very next date heard, and all of them
    for (const heard of [at + 2, s.moreDates!.length]) expect(dateBack(heard), `${heard}`).toMatchObject({ kind: 'date', ready: true, scene: { id: s.dates[0].id } });
  });
});

describe("a date that waits on the story's job (ACT_GATES)", () => {
  const s = suitorOf('rico');
  const none = { ...facts, acts: new Set<string>() };
  /** Three dates and the later ones up to and with `last` heard; the job not done, so the gated ones never came. */
  const without = (last: string) => {
    let life = withStep(learner(), 'rico', 'dating', T);
    let t = T;
    for (const d of ['date1', 'date2', 'date3'] as const) life = withStep(life, 'rico', d, (t += DAY));
    for (const d of s.moreDates!) {
      if (!d.if) life = withEvent(life, { kind: 'scene', who: 'rico', at: (t += DAY), o: d.id });
      if (d.id === last) break;
    }
    return { life, t: t + DAY };
  };

  it('is passed over once a date after it was heard: the proposal stays, and the count is whole', () => {
    const { life, t } = without('rico-date-13');
    expect(romanceSteps(life, 'rico', none, t)[0].kind).toBe('proposal');
    expect(romanceSteps(life, 'rico', facts, t)[0].kind).toBe('proposal');
    expect(romanceStatus(life, 'rico', t, acts)).toBe('Đang hẹn hò · 11/11 buổi hẹn');
    expect(romanceStatus(life, 'rico', t, acts)).toBe(romanceStatus(life, 'rico', t, none.acts));
  });

  it('comes in its place when the job is done in time', () => {
    const nine = without('rico-date-9');
    expect(romanceSteps(nine.life, 'rico', facts, nine.t)[0]).toMatchObject({ kind: 'date', label: 'Hẹn hò lần 10', scene: { id: 'rico-date-10' } });
    // date 11 heard without date 10: date 12, the evening after it, and numbered after the ones heard
    const eleven = without('rico-date-11');
    expect(romanceSteps(eleven.life, 'rico', facts, eleven.t)[0]).toMatchObject({ kind: 'date', label: 'Hẹn hò lần 11', scene: { id: 'rico-date-12' } });
    expect(romanceStatus(eleven.life, 'rico', eleven.t, acts)).toBe('Đang hẹn hò · 10/12 buổi hẹn');
  });
});

describe('the men with an ending', () => {
  it('Rico is built', () => {
    expect(has('rico')).toBe(true);
  });
});

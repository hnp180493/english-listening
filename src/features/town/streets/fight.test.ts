import { describe, expect, it } from 'vitest';
import { doorOf, FIGHT_HP, fightStep, fleeTo, FOE_EVERY, FOE_HP, JACK_FOE_HP, MY_COOL, startFight, type Fight, type FightEvent } from './fight';
import { BRAWL_LINES, YOU_SAY } from '../../../data/city/brawlLines';

const open = () => true;
const DT = 1 / 30;

/** Run the fight for `secs`, the learner standing at `me` (punching every `every` s, or never). */
function run(f0: Fight, secs: number, me: { x: number; y: number }, every: number | null = null) {
  let f = f0;
  const events: FightEvent[] = [];
  let next = 0;
  for (let t = 0; t < secs; t += DT) {
    const punch = every !== null && t >= next;
    if (punch) next = t + every!;
    const s = fightStep(f, DT, me, punch, open);
    f = s.fight;
    events.push(...s.events);
    if (f.phase === 'done') break;
  }
  return { f, events };
}

describe('a street fight', () => {
  const car = { x: 10, y: 10 };
  const heading = 0;

  it('starts at the driver door with both sides full', () => {
    const f = startFight(3, car, heading, false);
    expect(f.phase).toBe('walk');
    expect(f.meHp).toBe(FIGHT_HP);
    expect(f.foeHp).toBe(FOE_HP);
    expect({ x: f.x, y: f.y }).toEqual(doorOf(car, heading));
  });

  it('the driver walks up and keeps punching: a learner who never hits back goes down', () => {
    const me = { x: 10, y: 7 };
    const { f, events } = run(startFight(1, car, heading, false), 12, me);
    expect(events.filter((e) => e === 'meHit')).toHaveLength(FIGHT_HP);
    expect(events).toContain('lost');
    expect(f.end === 'lost' || f.phase === 'done' || f.phase === 'back').toBe(true);
    expect(f.meHp).toBe(0);
  });

  it('more than one punch: the swings come about every FOE_EVERY seconds', () => {
    const me = { x: 10, y: 7 };
    let f = startFight(1, car, heading, false);
    const hits: number[] = [];
    for (let t = 0; t < 8; t += DT) {
      const s = fightStep(f, DT, me, false, open);
      f = s.fight;
      if (s.events.includes('meHit')) hits.push(t);
      if (f.phase !== 'walk' && f.phase !== 'brawl') break;
    }
    expect(hits.length).toBe(FIGHT_HP);
    for (let i = 1; i < hits.length; i++) expect(hits[i] - hits[i - 1]).toBeCloseTo(FOE_EVERY, 0);
  });

  it('the learner punching back fast enough wins, and the driver goes back to the car', () => {
    const me = { x: 10, y: 7 };
    const { f, events } = run(startFight(2, car, heading, false), 20, me, 0.45);
    expect(events.filter((e) => e === 'foeHit')).toHaveLength(FOE_HP);
    expect(events).toContain('won');
    expect(events).not.toContain('lost');
    expect(f.phase).toBe('done');
    const door = doorOf(car, heading);
    expect(Math.hypot(f.x - door.x, f.y - door.y)).toBeLessThan(0.05);
  });

  it('tapping as fast as the button allows still takes punches: the driver is never stun-locked', () => {
    const me = { x: 10, y: 7 };
    const { events } = run(startFight(2, car, heading, false), 20, me, MY_COOL);
    expect(events).toContain('won');
    expect(events.filter((e) => e === 'meHit').length).toBeGreaterThanOrEqual(1);
  });

  it('a punch thrown from too far is a miss', () => {
    const f = { ...startFight(2, car, heading, false), phase: 'brawl' as const };
    const s = fightStep(f, DT, { x: f.x + 3, y: f.y }, true, open);
    expect(s.events).toContain('miss');
    expect(s.fight.foeHp).toBe(FOE_HP);
  });

  it('walking far from the car ends it (not a carjack)', () => {
    const s = fightStep(startFight(2, car, heading, false), DT, { x: 30, y: 30 }, false, open);
    expect(s.events).toContain('left');
    expect(['back', 'done']).toContain(s.fight.phase);
    expect(s.fight.end).toBe('left');
  });

  it('a carjack won: the beaten driver walks off away from the car, not back in', () => {
    const me = { x: 10, y: 7 };
    const { f, events } = run(startFight(4, car, heading, true), 25, me, 0.45);
    expect(events).toContain('won');
    expect(f.phase).toBe('done');
    const away = fleeTo(car, heading);
    expect(Math.hypot(f.x - away.x, f.y - away.y)).toBeLessThan(0.05);
  });

  it('a carjack is winnable by steady punching: the pulled-out driver is weaker and slower', () => {
    const me = { x: 10, y: 7 };
    const { f, events } = run(startFight(5, car, heading, true), 25, me, MY_COOL);
    expect(events).toContain('won');
    expect(events).not.toContain('lost');
    expect(events.filter((e) => e === 'foeHit')).toHaveLength(JACK_FOE_HP);
    expect(f.meHp).toBeGreaterThan(0);
  });

  it('a landed punch knocks the learner back where they fit, never into a wall', () => {
    const me = { x: 10, y: 7 };
    let f: Fight = { ...startFight(1, car, heading, false), phase: 'brawl', x: 10, y: 7.6, swing: 0.29 };
    let s = fightStep(f, DT, me, false, open);
    expect(s.events).toContain('meHit');
    expect(s.shove).not.toBeNull();
    f = { ...startFight(1, car, heading, false), phase: 'brawl', x: 10, y: 7.6, swing: 0.29 };
    s = fightStep(f, DT, me, false, () => false);
    expect(s.events).toContain('meHit');
    expect(s.shove).toBeNull();
  });
});

describe('what is shouted in a fight', () => {
  it('every line has its words and its meaning, and the ids are unique', () => {
    const ids = BRAWL_LINES.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of BRAWL_LINES) {
      expect(l.text.trim().length).toBeGreaterThan(3);
      expect(l.vi.trim().length).toBeGreaterThan(3);
    }
  });

  it("the learner's answers back are marked as the learner's", () => {
    for (const l of YOU_SAY) expect(l.who).toBe('you');
    for (const l of BRAWL_LINES.filter((x) => !YOU_SAY.includes(x))) expect(l.who).not.toBe('you');
  });
});

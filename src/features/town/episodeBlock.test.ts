// A resident the learner cannot talk to must never be what the game points at (owner 2026-12-18: "bắt nói với Max mà ko nói
// đc"): Max's shop shut after S8, and the guide, the main button and the quests that skip him.
import { describe, expect, it } from 'vitest';
import { blockOverview, episodeBlock } from '../../core/town/episodeBlock';
import { GAME_DAY_MS, GAME_HOUR_MS } from '../../core/town/clockMath';
import { emptyTownLife, withChoice, withEvent, withProfile, withStep, type LifeEvent, type TownLife } from '../../core/town/life';
import { MAX, realClock, SCENE, SHOP_CLOSED_AFTER_S8 } from '../../core/town/maxDrama';
import { townOverview } from '../../core/town/overview';
import { emptyTownProgress } from '../../core/town/progress';
import { blockText } from './blockText';
import { townQuests, waitingQuest } from './quests';
import { suggestedPlace } from './shellModel';

const T = Math.ceil(1_800_000_000_000 / GAME_DAY_MS) * GAME_DAY_MS + 9 * GAME_HOUR_MS;
const ME = { gender: 'male' as const, name: 'Phước', skin: '#f6d3b8', hair: 'short' as const, hairColor: '#3b2a22' };
const ev = (l: TownLife, e: Omit<LifeEvent, 'who'> & { who?: string }) => withEvent(l, { who: 'cinema', ...e } as LifeEvent);

/** Zoe dating, the street scene and the first serving heard, S8 played with `top` (the stage S8 says Max's closed days by). */
function afterS8(top: string, sub?: string): TownLife {
  let l = withProfile(emptyTownLife(), ME, T);
  l = withStep(l, 'cinema', 'dating', T);
  (['date1', 'date2', 'date3'] as const).forEach((s, i) => (l = withStep(l, 'cinema', s, T + (i + 1) * 1000)));
  l = withChoice(l, SCENE.s1, 'cinema-max-1-a', T).life;
  l = ev(l, { kind: 'scene', at: T + 500, o: SCENE.s1 });
  l = withStep(l, 'cafe', 'dating', T + 3000);
  l = ev(l, { kind: 'scene', at: T + 3100, o: SCENE.s5 });
  l = withChoice(l, SCENE.s8, top, T + 4000).life;
  if (sub) l = withChoice(l, `${SCENE.s8}:a`, sub, T + 4000).life;
  return ev(l, { kind: 'scene', at: T + 4000, o: SCENE.s8, other: 'cafe' });
}
const hit = () => afterS8('cinema-max-8-b');
const soft = () => afterS8('cinema-max-8-a', 'cinema-max-8-a1');
const at = (days: number) => T + 4000 + days * GAME_DAY_MS;
const block = (l: TownLife, who: string, now: number, ...rest: [never?]) => episodeBlock(l, who, now, realClock(now), ...rest);

describe('Max shut after S8', () => {
  it('is a block with the days left (hit: 14, soft: 7), counted down', () => {
    expect(block(hit(), MAX, at(1))).toEqual({ why: 'shop', days: SHOP_CLOSED_AFTER_S8.hit - 1 });
    expect(block(hit(), MAX, at(13.5))?.days).toBe(1);
    expect(block(soft(), MAX, at(2))).toEqual({ why: 'shop', days: SHOP_CLOSED_AFTER_S8.soft - 2 });
  });
  it('lifts on its own when the days pass', () => {
    expect(block(soft(), MAX, at(8))).toBeNull();
    expect(block(hit(), MAX, at(15))).toBeNull();
  });
  it('touches nobody else', () => {
    for (const who of ['cafe', 'cinema', 'square', 'friend']) expect(block(hit(), who, at(1))).toBeNull();
  });
  it('is no block for a learner who never had S8', () => {
    expect(block(withProfile(emptyTownLife(), ME, T), MAX, T)).toBeNull();
  });
});

describe('days apart', () => {
  it('blocks the one who asked for it, with the days; any other mood is a talk that can be made up', () => {
    const life = withProfile(emptyTownLife(), ME, T);
    expect(episodeBlock(life, 'cafe', T, realClock(T), 'distance', 3)).toEqual({ why: 'distance', days: 3 });
    // a date that went badly today: nothing mends it before tomorrow; any other cold day is made up by talking
    const dating = withStep(life, 'cafe', 'dating', T - 9 * 86400000);
    const badly = withEvent(dating, { kind: 'scene', who: 'cafe', at: T - 1000, o: 'cafe-date-7', ok: false });
    expect(episodeBlock(badly, 'cafe', T, realClock(T), 'cold')).toEqual({ why: 'distance', days: 0 });
    expect(episodeBlock(badly, 'cafe', T + 86400000, realClock(T + 86400000), null)).toBeNull();
    expect(episodeBlock(dating, 'cafe', T, realClock(T), 'cold')).toBeNull();
    expect(episodeBlock(life, 'cafe', T, realClock(T), 'cold', null)).toBeNull();
    expect(episodeBlock(life, 'cafe', T, realClock(T), 'quarrel', null)).toBeNull();
  });
});

describe('the guide skips a shut Max', () => {
  const overview = () => townOverview(emptyTownProgress(), T, 'd-test0001');
  it('Max has an episode in the raw overview and none once blocked', () => {
    const o = overview();
    expect(o.places.find((p) => p.place.id === MAX)?.episode).not.toBeNull();
    const b = blockOverview(o, (id) => (id === MAX ? { why: 'shop', days: 5 } : null));
    const max = b.places.find((p) => p.place.id === MAX)!;
    expect(max.episode).toBeNull();
    expect(max.homeEpisode).toBeNull();
    expect(max.friendEpisode).toBeNull();
    expect(max.blocked).toEqual({ why: 'shop', days: 5 });
    // everybody else untouched
    expect(b.places.filter((p) => p.place.id !== MAX).map((p) => p.episode?.id)).toEqual(o.places.filter((p) => p.place.id !== MAX).map((p) => p.episode?.id));
  });
  it('with nobody blocked the overview is the same object', () => {
    const o = overview();
    expect(blockOverview(o, () => null)).toBe(o);
  });
  it('never suggests Max, never makes a quest for him, picks the next resident', () => {
    const o = blockOverview(overview(), (id) => (id === MAX ? { why: 'shop', days: 5 } : null));
    const pick = suggestedPlace(o.places);
    expect(pick?.place.id).not.toBe(MAX);
    const quests = townQuests(o.places, pick?.place.id ?? null);
    expect(quests.some((q) => q.id.startsWith(`town:${MAX}:`))).toBe(false);
    expect(quests.length).toBeGreaterThan(0);
  });
  it('when Max is all there is, the guide says why he waits and walks nowhere', () => {
    const o = blockOverview(overview(), (id) => (id === MAX ? { why: 'shop', days: 5 } : null));
    const only = { ...o, places: o.places.map((p) => (p.place.id === MAX ? p : { ...p, episode: null })) };
    const hint = waitingQuest(emptyTownProgress(), only.places);
    expect(hint?.target ?? null).toBeNull();
    expect(hint?.id).not.toBe(`hint:friend:${MAX}`);
  });
  it('says plainly why and for how long', () => {
    expect(blockText({ why: 'shop', days: 5 }, 'Max')).toContain('5');
    expect(blockText({ why: 'shop', days: null }, 'Max')).toContain('Max');
  });
});

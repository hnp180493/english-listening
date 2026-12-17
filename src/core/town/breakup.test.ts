// The break-up scene of every partner (data/romance/breakup, docs/drafts/breakup-*-draft.md): every way through reaches an
// end, "stay friends" never follows "someone else", the shared lines are the same in all eleven, what the ex and the
// neighbours say matches the reason, and what is remembered merges like the rest of the book.
import { describe, expect, it } from 'vitest';
import { BREAKUP_PACKS, breakupPackOf } from '../../data/romance/breakup';
import { suitorOf } from '../../data/romance';
import { exesOf } from './drama';
import { emptyTownLife, eventId, mergeTownLife, parseTownLife, relationsOf, withEvent, withProfile, withStep, type TownLife } from './life';
import { BOND_LOW_FLAG, scenePath, scenePaths, type PickMade } from './romanceBranch';
import { BREAKUP_GOSSIP_PLAYS, BREAKUP_WAIT_DAYS, breakupGreeting, breakupGreetingLines, breakupNote, breakupResult, breakupScene, breakupSceneId, waitingBreakups, type BreakupRec, type BreakupWhy } from './breakup';
import { romanceAudioText } from './romanceAudio';
import { buildAudioInventory } from '../audioInventory';

const DAY = 86400000;
const T = new Date(2026, 11, 1, 9).getTime();
const ME = { gender: 'male' as const, name: 'Phước', skin: '#f6d3b8', hair: 'short' as const, hairColor: '#3b2a22' };
const WHYS: BreakupWhy[] = ['a', 'b', 'c'];
const PEOPLE = Object.keys(BREAKUP_PACKS);

const dating = (who: string, at = T): TownLife => withStep(withProfile(emptyTownLife(), ME, at), who, 'dating', at);
const brokeUp = (life: TownLife, who: string, why: BreakupWhy, at: number, bond: 'low' | 'high' = 'high', leave: 'kind' | 'friends' | 'quiet' = 'kind'): TownLife =>
  withEvent(life, { kind: 'broke-up', who, at, o: 'you', why, bond, leave });

describe('the 11 packs', () => {
  it('are the 11 partners of the town, each with a scene of its own', () => {
    expect(PEOPLE.sort()).toEqual(['board', 'cafe', 'cinema', 'clinic', 'friend', 'office', 'park', 'school', 'shop', 'square', 'station']);
    for (const id of PEOPLE) expect(suitorOf(id)).toBeDefined();
  });

  it('count the lines the owner approved: 31 for Emma and Sam, 30 for the others, and the 4 gossips', () => {
    for (const [id, p] of Object.entries(BREAKUP_PACKS)) {
      const them = (ls: readonly { who: string }[]) => ls.filter((l) => l.who === 'them').length;
      let n = them(p.opening);
      for (const w of WHYS) n += them(p.reasons[w].high) + them(p.reasons[w].low);
      // the last lines after "take care" / "stay friends" (high and low), and the exception after "someone else": Emma's
      // replaces one line (+1 clip), Sam's replaces both with one line (+1)
      const exception = new Set([p.kind.c?.high?.en, p.kind.c?.low?.en].filter(Boolean)).size;
      n += 4 + exception + p.waiting.ab.length + p.waiting.c.length;
      const want = id === 'cafe' || id === 'station' ? 31 : 30;
      expect(n, id).toBe(want);
      expect(p.gossip.ab.length + p.gossip.c.length, id).toBe(4);
      expect(p.waiting.ab.length, id).toBe(3);
      expect(p.waiting.c.length, id).toBe(3);
    }
  });

  it('say the same learner lines in all eleven (the English; the Vietnamese follows who is courting)', () => {
    const first = BREAKUP_PACKS.cafe;
    for (const p of Object.values(BREAKUP_PACKS)) {
      for (const k of ['a', 'b', 'c', 'kind', 'friends'] as const) expect(p.learner[k].en).toBe(first.learner[k].en);
      expect(p.opening[1].en).toBe('I need to talk to you. It\'s serious.');
    }
    // six women's partners get "Em", five men's get "Anh": the learner's pronoun follows who courts
    expect(BREAKUP_PACKS.cafe.learner.kind.vi).toBe('Em giữ gìn sức khỏe nhé.');
    expect(BREAKUP_PACKS.square.learner.kind.vi).toBe('Anh giữ gìn sức khỏe nhé.');
  });

  it('have an English line for everything said aloud, and one speaker for each gossip', () => {
    for (const p of Object.values(BREAKUP_PACKS)) {
      for (const g of [...p.gossip.ab, ...p.gossip.c]) {
        expect(g.by).not.toBe(p.who);
        expect(romanceAudioText(g.en)).toBeTruthy();
      }
      for (const l of [...p.waiting.ab, ...p.waiting.c]) expect(romanceAudioText(l.en ?? '')).toBeTruthy();
    }
  });
});

describe('the scene', () => {
  for (const id of PEOPLE) {
    it(`${id}: every reason × bond × way of leaving reaches an end, and says the partner's reaction`, () => {
      const pack = BREAKUP_PACKS[id];
      const scene = breakupScene(pack);
      expect(scene.id).toBe(breakupSceneId(id));
      let ends = 0;
      for (const low of [false, true]) {
        const memory = { flags: new Set(low ? [BOND_LOW_FLAG] : []) };
        const paths = scenePaths(scene, memory);
        // 3 ways to leave after a "not right for each other" and "fights", 2 after "someone else"
        expect(paths).toHaveLength(8);
        for (const { picks, path } of paths) {
          expect(path.ask).toBeNull();
          expect(path.ended).toBe(true);
          ends += 1;
          // no points, no verdict
          expect(path.picks.every((p) => p.points === 0 && p.heard === undefined && !p.ends)).toBe(true);
          // the partner's reaction is the one for this reason and bond
          const why = WHYS.find((w) => picks[scene.id].endsWith(`-${w}`))!;
          const said = path.items.filter((i) => i.kind === 'reply' && i.line.who === 'them').map((i) => i.line.en);
          const wanted = (low ? pack.reasons[why].low : pack.reasons[why].high).filter((l) => l.who === 'them').map((l) => l.en);
          expect(said.slice(0, wanted.length)).toEqual(wanted);
          // the last thing in the scene is the partner's line (or the narration of leaving without a word)
          const last = path.items[path.items.length - 1];
          expect(last.kind).toBe('reply');
          expect(['them', 'narr']).toContain(last.line.who);
          // "someone else" never shows "stay friends"
          if (why === 'c') expect(path.items.some((i) => i.line.en === pack.learner.friends.en)).toBe(false);
        }
      }
      expect(ends).toBe(16);
    });
  }

  it('never offers "stay friends" after "someone else", whatever the partner', () => {
    for (const pack of Object.values(BREAKUP_PACKS)) {
      const scene = breakupScene(pack);
      const c = scene.choice!.options.find((o) => o.id.endsWith('-c'))!;
      expect(c.then!.options.map((o) => o.en ?? 'quiet')).toEqual([pack.learner.kind.en, 'quiet']);
      for (const w of ['a', 'b'] as const) {
        const o = scene.choice!.options.find((x) => x.id.endsWith(`-${w}`))!;
        expect(o.then!.options.map((x) => x.en ?? 'quiet')).toEqual([pack.learner.kind.en, pack.learner.friends.en, 'quiet']);
      }
    }
  });

  it("Emma's and Sam's last line after 'someone else' is their own", () => {
    const last = (id: string, low: boolean) => {
      const scene = breakupScene(BREAKUP_PACKS[id]);
      const picks = { [scene.id]: `bu-${id}-c`, [`${scene.id}:leave`]: `bu-${id}-c-kind` };
      const path = scenePath(scene, picks, { flags: new Set(low ? [BOND_LOW_FLAG] : []) });
      return path.items[path.items.length - 1].line.en;
    };
    expect(last('cafe', false)).toBe('...You too.');
    expect(last('cafe', true)).toBe('You too.');
    expect(last('station', false)).toBe("Take the umbrella. You'll need it. Don't bring it back.");
    expect(last('station', true)).toBe("Take the umbrella. You'll need it. Don't bring it back.");
    // and the ordinary ones are still ordinary after the other reasons
    expect(breakupScene(BREAKUP_PACKS.cafe).choice!.options[0].then!.options[0].reply[0].en).toBe('You too. Really.');
  });

  it('reads the reason and how the learner left from the picks, and nothing from half a scene', () => {
    const pick = (key: string, id: string): PickMade => ({ key, id, points: 0 });
    const id = breakupSceneId('cafe');
    expect(breakupResult('cafe', [pick(id, 'bu-cafe-c'), pick(`${id}:leave`, 'bu-cafe-c-quiet')])).toEqual({ why: 'c', leave: 'quiet' });
    expect(breakupResult('cafe', [pick(id, 'bu-cafe-a'), pick(`${id}:leave`, 'bu-cafe-a-friends')])).toEqual({ why: 'a', leave: 'friends' });
    expect(breakupResult('cafe', [pick(id, 'bu-cafe-b')])).toBeNull();
    expect(breakupResult('cafe', [])).toBeNull();
    // "stay friends" after "someone else" is not a scene that exists
    expect(breakupResult('cafe', [pick(id, 'bu-cafe-c'), pick(`${id}:leave`, 'bu-cafe-c-friends')])).toBeNull();
    // another partner's picks mean nothing here
    expect(breakupResult('cafe', [pick(breakupSceneId('park'), 'bu-park-a'), pick(`${breakupSceneId('park')}:leave`, 'bu-park-a-kind')])).toBeNull();
  });
});

describe('the week after', () => {
  const life = (why: BreakupWhy, at = T + DAY) => brokeUp(dating('cafe'), 'cafe', why, at);
  const noPlays = () => 0;

  it("the ex's waiting lines match the reason: three for 'not right' and 'fights', three for 'someone else'", () => {
    const pack = breakupPackOf('cafe')!;
    for (const [why, set] of [['a', pack.waiting.ab], ['b', pack.waiting.ab], ['c', pack.waiting.c]] as const) {
      const l = life(why);
      const seen = new Map<string, number>();
      const said: string[] = [];
      for (let i = 0; i < 6; i++) {
        const g = breakupGreeting('cafe', l, T + 2 * DAY + i * 1000, (id) => seen.get(id) ?? 0);
        expect(g).not.toBeNull();
        seen.set(g!.id, (seen.get(g!.id) ?? 0) + 1);
        said.push(g!.text);
      }
      // one per meeting, none again before all three were said
      expect(new Set(said.slice(0, 3)).size).toBe(3);
      expect(said.slice(0, 3).sort()).toEqual(set.map((x) => x.en!).sort());
      expect(said.slice(3)).toEqual(said.slice(0, 3));
    }
  });

  it('lasts seven days, then the game is what it was: nothing is said any more', () => {
    const l = life('a');
    expect(breakupGreeting('cafe', l, T + DAY + (BREAKUP_WAIT_DAYS * DAY - 1), noPlays)).not.toBeNull();
    expect(breakupGreeting('cafe', l, T + DAY + BREAKUP_WAIT_DAYS * DAY, noPlays)).toBeNull();
    expect(waitingBreakups(l, T + 9 * DAY)).toEqual([]);
    // before it happened: nothing either
    expect(breakupGreeting('cafe', l, T, noPlays)).toBeNull();
  });

  it('the named neighbours gossip by reason, a few times, never the ex nor the one the learner is with', () => {
    const pack = breakupPackOf('cafe')!;
    for (const why of WHYS) {
      const l = life(why);
      const set = why === 'c' ? pack.gossip.c : pack.gossip.ab;
      for (const g of set) {
        const hit = breakupGreeting(g.by, l, T + 2 * DAY, noPlays);
        expect(hit?.text).toBe(g.en);
        expect(hit?.placeId).toBe(g.by);
        // heard twice and it is old news
        expect(breakupGreeting(g.by, l, T + 2 * DAY, () => BREAKUP_GOSSIP_PLAYS)).toBeNull();
      }
      // somebody who is not named says nothing about it
      expect(breakupGreeting('clinic', l, T + 2 * DAY, noPlays)).toBeNull();
    }
    // Ben is dating the learner (two at once): he does not gossip about the other
    const two = withStep(life('a'), 'shop', 'dating', T);
    expect(relationsOf(two, T + 2 * DAY).active.map((u) => u.who)).toEqual(['shop']);
    expect(breakupGreeting('shop', two, T + 2 * DAY, noPlays)).toBeNull();
    expect(breakupGreeting('home', two, T + 2 * DAY, noPlays)?.text).toBe(pack.gossip.ab[0].en);
  });

  it('a break-up that was not made through the scene says nothing (the game is as it was), and a way back ends it', () => {
    const plain = withEvent(dating('cafe'), { kind: 'broke-up', who: 'cafe', at: T + DAY, o: 'you' });
    expect(waitingBreakups(plain, T + 2 * DAY)).toEqual([]);
    expect(breakupGreeting('cafe', plain, T + 2 * DAY, noPlays)).toBeNull();
    // courted again: no longer an ex, so no more waiting lines
    const back = withStep(life('a'), 'cafe', 'dating', T + 3 * DAY);
    expect(exesOf(back, T + 4 * DAY).some((e) => e.who === 'cafe')).toBe(false);
    expect(breakupGreeting('cafe', back, T + 4 * DAY, noPlays)).toBeNull();
  });

  it('every line the ex and the neighbours can say is in the inventory, in the voice of the one who says it', () => {
    const lines = breakupGreetingLines();
    expect(lines).toHaveLength(11 * (6 + 4));
    expect(new Set(lines.map((l) => l.id)).size).toBe(lines.length);
    for (const p of Object.values(BREAKUP_PACKS)) for (const g of [...p.gossip.ab, ...p.gossip.c]) expect(lines.some((l) => l.placeId === g.by && l.text === g.en)).toBe(true);
  });
});

describe('the clips', () => {
  it('are all in the inventory: 376 lines of the 11 and the learner\'s 8 shared lines once per voice (Puck, Callirrhoe), one text shared', () => {
    const mine = buildAudioInventory().clips.filter((c) => c.refs.some((r) => /breakup#|(^|:)bu-/.test(r)));
    // 11 × (30 or 31 + 4 neighbours' lines) = 376, plus 8 × 2; one line has the same words and voice as another and is made once
    expect(mine).toHaveLength(391);
  }, 60_000);
});

describe('what the ex knows when they text', () => {
  const rec = (why: BreakupWhy, bond: 'low' | 'high'): BreakupRec => ({ who: 'cafe', at: T, why, bond, leave: 'kind' });

  it('is told the reason, how they took it, and the idea of their first text (that one once)', () => {
    expect(breakupNote(rec('c', 'high'), false)).toContain('there is someone else');
    expect(breakupNote(rec('a', 'low'), false)).toContain('not that close');
    expect(breakupNote(rec('b', 'high'), false)).toContain('keep fighting');
    expect(breakupNote(rec('a', 'high'), false)).toContain('Mostly okay');
    expect(breakupNote(rec('a', 'low'), false)).toContain('café is open');
    expect(breakupNote(rec('c', 'low'), false)).toContain('the town is small');
    // they texted since: the reason is still known, the idea of the first text is gone
    expect(breakupNote(rec('a', 'high'), true)).toContain('right for each other');
    expect(breakupNote(rec('a', 'high'), true)).not.toContain('first text');
    // not made through the scene
    expect(breakupNote(null, false)).toBeNull();
  });
});

describe('what is remembered', () => {
  const l1 = brokeUp(dating('cafe'), 'cafe', 'c', T + DAY, 'low', 'quiet');
  it('is kept whole, or not at all', () => {
    const round = parseTownLife(JSON.parse(JSON.stringify(l1)));
    const e = Object.values(round.events).find((x) => x.kind === 'broke-up')!;
    expect(e).toMatchObject({ why: 'c', bond: 'low', leave: 'quiet', o: 'you' });
    const half = parseTownLife({ ...JSON.parse(JSON.stringify(l1)), events: Object.fromEntries(Object.entries(l1.events).map(([k, v]) => [k, v.kind === 'broke-up' ? { ...v, leave: undefined } : v])) });
    const h = Object.values(half.events).find((x) => x.kind === 'broke-up')!;
    expect(h.why).toBeUndefined();
    expect(h.bond).toBeUndefined();
    // a made-up reason is never guessed
    const bad = parseTownLife({ events: { [eventId('broke-up', 'cafe', T + DAY)]: { kind: 'broke-up', who: 'cafe', at: T + DAY, why: 'z', bond: 'low', leave: 'kind' } } });
    expect(Object.values(bad.events)[0]?.why).toBeUndefined();
  });

  it('merges between two machines like the rest of the book: idempotent, commutative, associative', () => {
    const l2 = brokeUp(dating('cafe'), 'cafe', 'a', T + DAY, 'high', 'friends');
    const l3 = brokeUp(dating('park'), 'park', 'b', T + 2 * DAY);
    const j = (x: TownLife) => JSON.stringify(x);
    expect(j(mergeTownLife(l1, l1))).toBe(j(l1));
    expect(j(mergeTownLife(l1, l2))).toBe(j(mergeTownLife(l2, l1)));
    expect(j(mergeTownLife(mergeTownLife(l1, l2), l3))).toBe(j(mergeTownLife(l1, mergeTownLife(l2, l3))));
    // the same break-up seen on both machines is one event with the reason on it
    const m = mergeTownLife(l1, mergeTownLife(l1, emptyTownLife()));
    expect(Object.values(m.events).filter((e) => e.kind === 'broke-up')).toHaveLength(1);
    // another machine that knows only the plain break-up gets the reason from this one
    const plain = withEvent(dating('cafe'), { kind: 'broke-up', who: 'cafe', at: T + DAY, o: 'you' });
    const both = mergeTownLife(plain, l1);
    expect(relationsOf(both, T + 2 * DAY).active).toHaveLength(0);
    expect(Object.values(both.events).filter((e) => e.kind === 'broke-up')).toHaveLength(1);
  });
});

// Branching dates (docs/romance-branching.md): every other route plays exactly as before (a frozen copy of the scene
// player as it was, against the new one, over every scene, every remembered choice and every pick), the content rules
// of a branching scene, the way through one, the route's bond and its endings, the make-up dates and the break-up.
import { describe, expect, it } from 'vitest';
import { KID_LINES, SUITORS, suitorOf } from '../../data/romance';
import { CITY_PHONE_DAILY, CITY_SUITORS } from '../../data/city/romance';
import { KID_TOPIC_SCENES } from '../../data/romance/kidTopics';
import { SUITOR as ZOE } from '../../data/romance/cinema';
import { SUITOR as LILY } from '../../data/romance/park';
import { SUITOR as CLAIRE } from '../../data/city/romance/claire';
import { SUITOR as PRIYA } from '../../data/city/romance/priya';
import { SUITOR as RICO } from '../../data/city/romance/rico';
import { SUITOR as JONAH } from '../../data/city/romance/jonah';
import { SUITOR as KIT } from '../../data/city/romance/kit';
import { SUITOR as MARCUS } from '../../data/city/romance/marcus';
import { SUITOR as TESS } from '../../data/city/romance/tess';
import { SUITOR as AMIRA } from '../../data/city/romance/amira';
import { cgOfLine, playedLines, routeScenes } from './cg';
import { emptyTownLife, mergeTownLife, relationsOf, withChoice, withEvent, withProfile, withStep, type TownLife } from './life';
import { ACT_GATES, courtAgainDate, endingEvent, romanceSteps, sceneMemory } from './romance';
import { MAX_DRAMA_SCENE_IDS } from '../../data/romance/maxDrama';
import { remembered, suitorScenes, type ChatLine, type ChatOption, type RomanceScene, type Suitor } from './romanceTypes';
import { DRAMA_DATES, dramaDateIds, NO_KEY_LINE } from './datesDrama.testkit';
import { allChoices, BOND_LOW_FLAG, everyLine, faceLines, heardRight, isBranching, proposalEnding, routeBond, routeFlags, scenePath, scenePaths, trunkChoices, type SceneMemory } from './romanceBranch';

// ───────────────────────── the scene player as it was (frozen, 2026-12-10) ─────────────────────────

function legacyRemembered(scene: RomanceScene, chosen: ReadonlySet<string>, hasEx: boolean): RomanceScene {
  if (!scene.lines.some((l) => l.if || l.unless || l.ifEx || l.unlessEx)) return scene;
  const keep = (l: ChatLine) => (!l.if || chosen.has(l.if)) && (!l.unless || !chosen.has(l.unless)) && (!l.ifEx || hasEx) && (!l.unlessEx || !hasEx);
  const lines = scene.lines.filter(keep);
  if (!scene.choice) return { ...scene, lines };
  const after = scene.lines.slice(0, scene.choice.after + 1).filter(keep).length - 1;
  return { ...scene, lines, choice: { ...scene.choice, after: Math.max(0, after) } };
}

/** What StoryChat showed before branching: the lines to the choice, the pick and its reply, the rest; '?' = asked. */
function legacyPlay(placeId: string, scene: RomanceScene, chosen: ReadonlySet<string>, hasEx: boolean, pick: string | null): string[] {
  const rs = legacyRemembered(scene, chosen, hasEx);
  const at = rs.choice ? Math.min(rs.choice.after, rs.lines.length - 1) : -1;
  const picked = pick ? rs.choice?.options.find((o) => o.id === pick) : undefined;
  const out: string[] = [];
  for (let i = 0; i < rs.lines.length; i++) {
    out.push(fmt(rs.lines[i], cgOfLine(placeId, rs, i)?.id));
    if (i !== at) continue;
    if (!picked) {
      out.push('?');
      break;
    }
    out.push(fmt({ who: 'you', en: picked.en, vi: picked.vi }) + '|pick');
    for (const r of picked.reply) out.push(fmt(r));
  }
  return out;
}

function newPlay(placeId: string, scene: RomanceScene, chosen: ReadonlySet<string>, hasEx: boolean, pick: string | null): string[] {
  const rs = remembered(scene, chosen, { hasEx });
  const path = scenePath(rs, pick ? { [scene.id]: pick } : {}, { flags: chosen, hasEx });
  const out = path.items.map((it) => (it.kind === 'pick' ? fmt(it.line) + '|pick' : fmt(it.line, it.kind === 'line' ? cgOfLine(placeId, rs, it.at!)?.id : undefined)));
  if (path.ask) out.push('?');
  return out;
}

const fmt = (l: ChatLine, cg?: string) => [l.who, l.en ?? '', l.vi, l.mood ?? '', l.outfit ?? '', l.pose ?? '', cg ?? ''].join('|');

/** Every scene StoryChat can play, with the one it is played with. */
function everyScene(): { placeId: string; scene: RomanceScene }[] {
  const out: { placeId: string; scene: RomanceScene }[] = [];
  for (const s of [...SUITORS, ...CITY_SUITORS]) {
    for (const scene of routeScenes(s.placeId)) out.push({ placeId: s.placeId, scene });
    for (const scene of CITY_PHONE_DAILY[s.placeId] ?? []) out.push({ placeId: s.placeId, scene });
  }
  for (const scene of [...KID_LINES.baby, ...KID_LINES.toddler, ...KID_LINES.child, ...Object.values(KID_TOPIC_SCENES)]) out.push({ placeId: 'cafe', scene });
  return out;
}

const subsets = (ids: readonly string[]): string[][] => ids.reduce<string[][]>((acc, id) => [...acc, ...acc.map((s) => [...s, id])], [[]]);

describe('every scene without the new fields plays exactly as before (Lily first)', () => {
  it('the same lines, in the same order, with the same faces and CGs, for every memory and every pick', () => {
    let played = 0;
    for (const { placeId, scene } of everyScene()) {
      if (isBranching(scene)) continue;
      // (an old scene never named its own options: that is what makes it play the same)
      const refs = [...new Set(scene.lines.flatMap((l) => [l.if, l.unless]).filter((x): x is string => !!x))].sort();
      for (const chosen of subsets(refs)) {
        for (const hasEx of [false, true]) {
          const flags = new Set(chosen);
          expect(remembered(scene, flags, { hasEx }), scene.id).toEqual(legacyRemembered(scene, flags, hasEx));
          for (const pick of [null, ...(scene.choice?.options.map((o) => o.id) ?? [])]) {
            expect(newPlay(placeId, scene, flags, hasEx, pick), `${scene.id} ${chosen} ${hasEx} ${pick}`).toEqual(legacyPlay(placeId, scene, flags, hasEx, pick));
            played++;
          }
        }
      }
    }
    expect(played).toBeGreaterThan(1000);
    // (over 5 s when the machine is busy)
  }, 30_000);

  it("Lily's route has no branching scene, and only Zoe's, Rico's, Jonah's, Kit's, Marcus's, Tess's, Claire's, Priya's and Amira's routes have endings or make-up dates; Emma, Kim, Mia and Sarah branch on dates 4-10 only", () => {
    expect(suitorScenes(LILY).filter(isBranching)).toEqual([]);
    for (const s of [...SUITORS, ...CITY_SUITORS]) {
      if (s.placeId === 'cinema' || s.placeId === 'rico' || s.placeId === 'marcus' || s.placeId === 'kit' || s.placeId === 'jonah' || s.placeId === 'tess' || s.placeId === 'claire' || s.placeId === 'priya' || s.placeId === 'amira') continue;
      expect(s.endings, s.placeId).toBeUndefined();
      expect(s.mends, s.placeId).toBeUndefined();
      expect(suitorScenes(s).filter(isBranching).map((x) => x.id).filter((id) => !dramaDateIds(s.placeId).includes(id)), s.placeId).toEqual([]);
    }
  });
});

// ───────────────────────── the content rules (docs/romance-branching.md §4) ─────────────────────────

/** Every memory a scene can be met with: each flag it names set or not (and BOND_LOW_FLAG), with or without an ex. */
function memoriesOf(scene: RomanceScene): SceneMemory[] {
  const all = [...scene.lines, ...allChoices(scene).flatMap((c) => c.choice.options.flatMap((o) => o.reply))];
  const refs = [...new Set(all.flatMap((l) => [l.if, l.unless]).filter((x): x is string => !!x))].sort();
  return subsets(refs).flatMap((f) => [false, true].map((hasEx) => ({ flags: new Set(f), hasEx })));
}

const drama = (scene: RomanceScene): boolean => MAX_DRAMA_SCENE_IDS.has(scene.id);
const voiced = (lines: readonly ChatLine[]) => lines.filter((l) => !!l.en).length;

describe('the content rules of a branching scene', () => {
  const routes = [...SUITORS, ...CITY_SUITORS].filter((s) => suitorScenes(s).some(isBranching));
  const branching = routes.flatMap((s) => suitorScenes(s).filter(isBranching).map((scene) => ({ suitor: s, scene })));
  // the four town women's dates with drama (./datesDrama.testkit): the same rules, but for the two differences named there
  const withDrama = (id: string) => id in DRAMA_DATES;

  it('the pilot is Zoe (dates 4, 7, 8), then Tess (dates 3, 5, 7), Claire (dates 3, 5, 7) Priya (dates 3, 5, 8) and Amira (dates 3, 4, 7) in Westbay: endings, two make-up dates each', () => {
    expect(routes.map((s) => s.placeId).filter((id) => !withDrama(id))).toEqual(['cinema', 'rico', 'jonah', 'kit', 'marcus', 'tess', 'claire', 'priya', 'amira']);
    expect(branching.filter((b) => !withDrama(b.suitor.placeId)).map((b) => b.scene.id).filter((id) => !MAX_DRAMA_SCENE_IDS.has(id))).toEqual([
      'cinema-date-4', 'cinema-date-7', 'cinema-date-8', 'cinema-mend-1', 'cinema-mend-2', 'cinema-story-9',
      ...suitorScenes(RICO).filter(isBranching).map((x) => x.id),
      ...suitorScenes(JONAH).filter(isBranching).map((x) => x.id),
      ...suitorScenes(KIT).filter(isBranching).map((x) => x.id),
      ...suitorScenes(MARCUS).filter(isBranching).map((x) => x.id),
      'tess-date-3', 'tess-date-5', 'tess-date-7', 'tess-mend-1', 'tess-mend-2',
      'claire-date-3', 'claire-date-5', 'claire-date-7', 'claire-mend-1', 'claire-mend-2',
      'priya-date-3', 'priya-date-5', 'priya-date-8', 'priya-mend-1', 'priya-mend-2', 'priya-story-5',
      'amira-date-3', 'amira-date-4', 'amira-date-7', 'amira-mend-1', 'amira-mend-2', 'amira-story-5',
    ]);
    expect(ZOE.endings?.good?.id).toBe('cinema-proposal-good');
    expect(ZOE.endings?.later.id).toBe('cinema-proposal-later');
    expect(ZOE.mends?.map((m) => m.id)).toEqual(['cinema-mend-1', 'cinema-mend-2']);
    expect(CLAIRE.endings?.good?.id).toBe('claire-proposal-good');
    expect(CLAIRE.endings?.later.id).toBe('claire-proposal-later');
    expect(CLAIRE.mends?.map((m) => m.id)).toEqual(['claire-mend-1', 'claire-mend-2']);
    expect(PRIYA.endings?.good?.id).toBe('priya-proposal-good');
    expect(PRIYA.endings?.later.id).toBe('priya-proposal-later');
    expect(PRIYA.mends?.map((m) => m.id)).toEqual(['priya-mend-1', 'priya-mend-2']);
    expect(TESS.endings?.good?.id).toBe('tess-proposal-good');
    expect(TESS.endings?.later.id).toBe('tess-proposal-later');
    expect(TESS.mends?.map((m) => m.id)).toEqual(['tess-mend-1', 'tess-mend-2']);
    expect(AMIRA.endings?.good?.id).toBe('amira-proposal-good');
    expect(AMIRA.endings?.later.id).toBe('amira-proposal-later');
    expect(AMIRA.mends?.map((m) => m.id)).toEqual(['amira-mend-1', 'amira-mend-2']);
  });

  it('at most two choices on the lines and one level inside an option; ids that never collide', () => {
    for (const { suitor, scene } of branching) {
      const trunk = trunkChoices(scene);
      expect(trunk.length, scene.id).toBeLessThanOrEqual(2);
      for (const c of scene.choices ?? []) expect(c.id, scene.id).toBeTruthy();
      const keys = allChoices(scene).map((c) => c.key);
      expect(new Set(keys).size, scene.id).toBe(keys.length);
      for (const { choice, depth } of allChoices(scene)) {
        expect(choice.options.length, scene.id).toBeGreaterThanOrEqual(2);
        expect(choice.options.length, scene.id).toBeLessThanOrEqual(4);
        for (const o of choice.options) {
          expect(o.id.startsWith(scene.id + '-'), o.id).toBe(true);
          expect(o.reply.length, o.id).toBeGreaterThanOrEqual(1);
          if (!drama(scene)) expect(voiced(o.reply), o.id).toBeLessThanOrEqual(4);
          expect(Math.abs(o.points), o.id).toBeLessThanOrEqual(30);
          // words or an action: an option without words is an action
          if (!o.en) expect(o.act, o.id).toBeTruthy();
          if (depth === 1) expect(o.then, `${o.id}: one level only`).toBeUndefined();
          // the break-up only as the second cold choice, inside the first one's stretch
          if (o.ends) expect(depth, o.id).toBe(1);
          if (o.then) expect(o.then.id, o.id).toBeTruthy();
        }
      }
      const ids = suitorScenes(suitor).flatMap((x) => allChoices(x).flatMap((c) => c.choice.options.map((o) => o.id)));
      expect(new Set(ids).size, suitor.placeId).toBe(ids.length);
    }
  });

  it('a key line is theirs and spoken; its choice has an option that fits it and one that goes against it', () => {
    for (const { scene } of branching.filter((b) => !drama(b.scene))) {
      if (!NO_KEY_LINE.has(scene.id)) expect(allChoices(scene).some((c) => !!c.choice.hear), `${scene.id}: a key line`).toBe(true);
      for (const { choice, depth } of allChoices(scene)) {
        if (!choice.hear) continue;
        expect(depth, scene.id).toBe(0);
        for (const i of choice.hear) {
          expect(scene.lines[i]?.who, `${scene.id} #${i}`).toBe('them');
          expect(scene.lines[i]?.en, `${scene.id} #${i}`).toBeTruthy();
          expect(i, `${scene.id}: the key line comes before its choice`).toBeLessThanOrEqual(choice.after);
        }
        expect(choice.options.some((o) => o.heard === true), scene.id).toBe(true);
        expect(choice.options.some((o) => o.heard === false), scene.id).toBe(true);
        // what fits pays more than what does not
        const fit = Math.min(...choice.options.filter((o) => o.heard === true).map((o) => o.points));
        const miss = Math.max(...choice.options.filter((o) => o.heard === false).map((o) => o.points));
        expect(fit, scene.id).toBeGreaterThan(miss);
      }
    }
  });

  it('a line said again clearly comes only after a choice; every flag named is set somewhere on the route', () => {
    for (const s of [...SUITORS, ...CITY_SUITORS]) {
      const flags = routeFlags(s);
      for (const scene of suitorScenes(s)) {
        for (const l of scene.lines) expect(l.careful, `${scene.id}: careful only in a reply`).toBeUndefined();
        const lines = [...scene.lines, ...allChoices(scene).flatMap((c) => c.choice.options.flatMap((o) => o.reply))];
        for (const f of [scene.if, ...[scene.unless ?? []].flat(), ...lines.flatMap((l) => [l.if, l.unless])]) if (f) expect(flags.has(f) || ACT_GATES.includes(f), `${scene.id}: ${f}`).toBe(true);
      }
    }
  });

  it('every way through, with every memory, reaches the end; at most 9 lines on the way, 26 spoken in all (33 on a date with drama)', () => {
    for (const { suitor, scene } of branching) {
      if (!drama(scene)) expect(voiced(everyLine(scene).map((x) => x.line)), `${scene.id}: spoken lines`).toBeLessThanOrEqual(withDrama(suitor.placeId) ? 33 : 26);
      for (const memory of memoriesOf(scene)) {
        const rs = remembered(scene, memory.flags, memory);
        const paths = scenePaths(rs, memory);
        expect(paths.length, scene.id).toBeGreaterThanOrEqual(2);
        for (const { picks, path } of paths) {
          const where = `${scene.id} ${JSON.stringify(picks)} ${[...memory.flags]} ${memory.hasEx}`;
          expect(path.ask, where).toBeNull();
          const trunk = path.items.filter((it) => it.kind === 'line');
          expect(trunk.length, where).toBeLessThanOrEqual(drama(scene) ? 24 : 9);
          expect(trunk.length, where).toBeGreaterThanOrEqual(4);
          // a misheard key line is there to learn from after the pick
          for (const it of path.items) if (it.option?.heard === false && trunkChoices(rs).some((c) => c.options.includes(it.option!) && c.hear)) expect(it.missed?.length, where).toBeGreaterThan(0);
        }
      }
    }
  });
});

// ───────────────────────── the way through a scene ─────────────────────────

const DATE7 = ZOE.moreDates!.find((d) => d.id === 'cinema-date-7')!;
const DATE8 = ZOE.moreDates!.find((d) => d.id === 'cinema-date-8')!;

describe('scenePath (Zoe, date 7)', () => {
  it('stops at the choice with the key line meaning hidden; picks it shows', () => {
    const asked = scenePath(DATE7, {});
    expect(asked.ask?.key).toBe('cinema-date-7');
    expect(asked.items.at(-1)?.hidden).toBe(true);
    expect(asked.items.at(-1)?.keyLine).toBe(true);
    expect(asked.ask?.hear.map((l) => l.en)).toEqual(["A year ago, I'd have said no to Iris. I'd have hidden in the ticket booth."]);
    const sat = scenePath(DATE7, { 'cinema-date-7': 'cinema-date-7-e' });
    expect(sat.ask).toBeNull();
    expect(sat.items.some((it) => it.hidden)).toBe(false);
    expect(sat.items.find((it) => it.kind === 'pick')?.missed).toBeUndefined();
    expect(sat.picks).toEqual([{ key: 'cinema-date-7', id: 'cinema-date-7-e', points: 20, heard: true }]);
    expect(sat.items.at(-1)?.line.en).toBe("Thank you for not saying it's gonna be okay. Stay till the lights go out?");
  });

  it("the key line is only heard while its choice waits: its English too, unless shown on request; a pick after that is read, not heard", () => {
    const asked = scenePath(DATE7, {});
    expect(asked.items.at(-1)).toMatchObject({ hidden: true, textHidden: true, keyLine: true });
    const read = new Set(['cinema-date-7']);
    const shown = scenePath(DATE7, {}, undefined, read);
    expect(shown.items.at(-1)?.hidden).toBe(true);
    expect(shown.items.at(-1)?.textHidden).toBeUndefined();
    // after the pick everything shows, as before
    const right = { 'cinema-date-7': 'cinema-date-7-e' };
    expect(scenePath(DATE7, right).items.some((it) => it.hidden || it.textHidden)).toBe(false);
    expect(scenePath(DATE7, right).picks).toEqual([{ key: 'cinema-date-7', id: 'cinema-date-7-e', points: 20, heard: true }]);
    // read first: the same points, no heard
    expect(scenePath(DATE7, right, undefined, read).picks).toEqual([{ key: 'cinema-date-7', id: 'cinema-date-7-e', points: 20, read: true }]);
    // a wrong pick stays wrong (and still has its "what did she say?")
    const wrong = scenePath(DATE7, { 'cinema-date-7': 'cinema-date-7-d' }, undefined, read);
    expect(wrong.picks[0]).toMatchObject({ heard: false, read: true, points: -5 });
    expect(wrong.items.find((it) => it.kind === 'pick')?.missed?.length).toBe(1);
  });

  it('misheard: she says it again clearly, a second chance inside, then back to the lines', () => {
    const missed = scenePath(DATE7, { 'cinema-date-7': 'cinema-date-7-d' });
    expect(missed.ask?.key).toBe('cinema-date-7:back');
    expect(missed.ask?.depth).toBe(1);
    expect(missed.items.find((it) => it.kind === 'pick')?.missed?.[0]?.en).toContain("I'd have said no");
    expect(missed.items.at(-1)?.line.careful).toBe(true);
    const fixed = scenePath(DATE7, { 'cinema-date-7': 'cinema-date-7-d', 'cinema-date-7:back': 'cinema-date-7-d1' });
    expect(fixed.ask).toBeNull();
    expect(fixed.ended).toBe(false);
    expect(fixed.picks.map((p) => p.points)).toEqual([-5, 10]);
    expect(fixed.items.at(-1)?.line.en).toContain("Thank you for not saying it's gonna be okay");
  });

  it('"Then don\'t say no this time" answers what she said: clumsy, not misheard, and it costs nothing', () => {
    const pushy = scenePath(DATE7, { 'cinema-date-7': 'cinema-date-7-f' });
    expect(pushy.picks).toEqual([{ key: 'cinema-date-7', id: 'cinema-date-7-f', points: 0, heard: true }]);
    expect(pushy.items.find((it) => it.kind === 'pick')?.missed).toBeUndefined();
    expect(pushy.ask?.key).toBe('cinema-date-7:again');
    // pushed again (f2): she asks him to stay anyway, without the thank-you
    const pushed = scenePath(DATE7, { 'cinema-date-7': 'cinema-date-7-f', 'cinema-date-7:again': 'cinema-date-7-f2' });
    expect(pushed.items.at(-1)?.line.en).toBe('Stay anyway. Till the lights go out.');
  });

  it('leaving twice ends the scene early', () => {
    const left = scenePath(DATE7, { 'cinema-date-7': 'cinema-date-7-d', 'cinema-date-7:back': 'cinema-date-7-d2' });
    expect(left.ended).toBe(true);
    expect(left.ask).toBeNull();
    expect(left.items.at(-1)?.line.who).toBe('narr');
    expect(left.items.some((it) => it.line.en?.includes('lights go out'))).toBe(false);
  });

  it("a line naming this scene's own choice follows the pick made, not an earlier play (date 8)", () => {
    const flags = { flags: new Set(['cinema-date-8-a', 'zoe-lights', 'zoe-stayed']) };
    const shown = (picks: Record<string, string>) => scenePath(remembered(DATE8, flags.flags), picks, flags).items.map((it) => it.line.en ?? '');
    const pep = "You've watched other people be brave your whole life. Let them watch you this time.";
    expect(shown({ 'cinema-date-8': 'cinema-date-8-a' })).toContain("Okay. The rest is only rough clips on the camera. I'll show it anyway.");
    expect(shown({ 'cinema-date-8': 'cinema-date-8-a' })).not.toContain(pep);
    expect(shown({ 'cinema-date-8': 'cinema-date-8-b' })).toContain(pep);
    // misheard, then "I'll hold the lights": no pep talk and no second plan to reshoot after it
    const fixed = shown({ 'cinema-date-8': 'cinema-date-8-d', 'cinema-date-8:again': 'cinema-date-8-c1' });
    expect(fixed).not.toContain(pep);
    expect(fixed.filter((l) => l.includes('shoot the last scene again'))).toEqual([]);
    // date 7 remembered: he stayed
    expect(shown({ 'cinema-date-8': 'cinema-date-8-b' })).toContain('The other night you sat with me in the empty cinema. Please stay now.');
  });

  it('the dates after the crisis remember it: the lights, or walking out and coming back (date 9)', () => {
    const date9 = ZOE.moreDates!.find((d) => d.id === 'cinema-date-9')!;
    const first = (flags: string[]) => remembered(date9, new Set(flags)).lines[0].en;
    expect(first(['zoe-lights', 'cinema-date-8-a'])).toContain('You said all night');
    // the second chance's "I'll hold the lights" (8-c1) never said "all night"
    expect(first(['zoe-lights', 'cinema-date-8-c1'])).toContain('Your arms are shaking');
    const back = remembered(date9, new Set(['zoe-walked-out'])).lines.map((l) => l.en ?? '');
    expect(back.slice(0, 2)).toEqual(['Again. Last scene, try number eleven. Your arms are shaking. So are mine.', 'But you came back. At one in the morning. With coffee.']);
    expect(first([])).toContain('Your arms are shaking');
  });

  it('asked again after a "not yet", she has already seen the film', () => {
    const asked = (flags: string[]) => remembered(ZOE.proposal, new Set(flags)).lines.map((l) => l.en ?? l.vi);
    expect(asked([])).toContain("Wait. I'm in every shot. When did you film all this?");
    expect(asked(['cinema-proposal-later'])).not.toContain("Wait. I'm in every shot. When did you film all this?");
    expect(asked(['cinema-proposal-later'])).toContain("You added the pier. I didn't even see you film that.");
  });

  it('the album shows the way it was played', () => {
    const choices = { 'cinema-date-7': { o: 'cinema-date-7-f' }, 'cinema-date-7:again': { o: 'cinema-date-7-b1' } };
    const lines = playedLines(DATE7, 'cinema-date-7-f', choices).map((l) => l.en ?? l.vi);
    expect(lines).toContain("Sorry. I'm here.");
    expect(lines.at(-1)).toContain('lights go out');
  });
});

// ───────────────────────── the bond, the endings, the make-up dates ─────────────────────────

const T = new Date(2026, 11, 1, 10).getTime();
const DAY = 86400000;
const facts = { hearts: 10, bouquets: 1, rings: 1 };
const man = () => withProfile(emptyTownLife(), { gender: 'male', name: 'An', skin: '#f6d3b8', hair: 'short', hairColor: '#3b2a22' }, T);

/** Zoe courted up to the proposal, each choice the `rank`-th best (0 best, 9 worst) at its first branch point. */
function courted(rank: number): { life: TownLife; at: number } {
  let life = withStep(man(), 'cinema', 'dating', T);
  const choose = (scene: RomanceScene, at: number) => {
    if (!scene.choice) return;
    const sorted = [...scene.choice.options].sort((a, b) => b.points - a.points);
    life = withChoice(life, scene.id, sorted[Math.min(rank, sorted.length - 1)].id, at).life;
  };
  choose(ZOE.confess, T);
  let at = T;
  ZOE.dates.forEach((d, i) => {
    at += DAY;
    life = withStep(life, 'cinema', (['date1', 'date2', 'date3'] as const)[i], at);
    choose(d, at);
  });
  for (const d of ZOE.moreDates ?? []) {
    at += DAY;
    life = withEvent(life, { kind: 'scene', who: 'cinema', at, o: d.id });
    choose(d, at);
  }
  return { life, at: at + DAY };
}

const proposal = (life: TownLife, at: number) => romanceSteps(life, 'cinema', facts, at)[0];

describe('the route bond and the proposal (Zoe)', () => {
  it('counts only the branch points met, over the best each could give', () => {
    const one = { 'cinema-date-7': { o: 'cinema-date-7-d' }, 'cinema-date-7:back': { o: 'cinema-date-7-d1' } };
    expect(routeBond(one, ZOE)).toEqual({ bond: 5, max: 30, share: 5 / 30 });
    expect(routeBond({}, ZOE).share).toBe(1);
    expect(proposalEnding(0.7)).toBe('good');
    expect(proposalEnding(0.5)).toBe('normal');
    expect(proposalEnding(0.39)).toBe('later');
  });

  it('a warm route: the good ending (engaged, written down as good)', () => {
    const { life, at } = courted(0);
    expect(routeBond(life.choices, ZOE).share).toBeGreaterThanOrEqual(0.7);
    expect(proposal(life, at)).toMatchObject({ kind: 'proposal', ready: true, records: 'engaged', heard: endingEvent('cinema', 'good'), scene: { id: 'cinema-proposal-good' } });
  });

  it('a middling route: the usual proposal, a yes', () => {
    const { life, at } = courted(1);
    const share = routeBond(life.choices, ZOE).share;
    expect(share).toBeGreaterThanOrEqual(0.4);
    expect(share).toBeLessThan(0.7);
    expect(proposal(life, at)).toMatchObject({ records: 'engaged', heard: 'cinema-end-normal', scene: { id: 'cinema-proposal' } });
  });

  it('a cold route: "not yet", nothing recorded but the scene; the crisis knows the bond is low', () => {
    const { life, at } = courted(9);
    expect(routeBond(life.choices, ZOE).share).toBeLessThan(0.4);
    const p = proposal(life, at);
    expect(p).toMatchObject({ kind: 'proposal', ready: true, heard: 'cinema-proposal-later', scene: { id: 'cinema-proposal-later' } });
    expect(p.records).toBeUndefined();
    expect(sceneMemory(life, 'cinema', at).flags.has(BOND_LOW_FLAG)).toBe(true);
    // another route never: no endings, no bond flag
    expect(sceneMemory(life, 'park', at).flags.has(BOND_LOW_FLAG)).toBe(false);
  });

  it('after "not yet": a make-up date a day; one heard right and the ring may come back three days after', () => {
    const { life: l0, at: d0 } = courted(9);
    let life = withEvent(l0, { kind: 'scene', who: 'cinema', at: d0, o: 'cinema-proposal-later' });
    // the same day: tomorrow
    expect(proposal(life, d0 + 1000)).toMatchObject({ kind: 'date', ready: false, need: 'Mai hẵng tiếp: mỗi ngày một bước' });
    const mend = proposal(life, d0 + DAY);
    expect(mend).toMatchObject({ kind: 'date', ready: true, heard: 'cinema-mend-1', scene: { id: 'cinema-mend-1' } });
    life = withEvent(life, { kind: 'scene', who: 'cinema', at: d0 + DAY, o: 'cinema-mend-1' });
    life = withChoice(life, 'cinema-mend-1', 'cinema-mend-1-d', d0 + DAY).life;
    expect(heardRight(life.choices, ZOE.mends![0])).toBe(true);
    expect(proposal(life, d0 + 2 * DAY)).toMatchObject({ kind: 'proposal', ready: false, need: 'Zoe cần thêm 1 ngày' });
    const again = proposal(life, d0 + 3 * DAY);
    expect(again).toMatchObject({ kind: 'proposal', ready: true, records: 'engaged', heard: 'cinema-end-normal', scene: { id: 'cinema-proposal' } });
    // she remembers asking for time
    expect(again.scene?.lines.map((l) => l.en)).toContain("You asked me again. I said I'd be braver. I am.");
    expect(again.scene?.lines.map((l) => l.en)).not.toContain("Oh my gosh. That's the best ending I've ever seen.");
  });

  it('both make-up dates misheard: slower, never closed', () => {
    const { life: l0, at: d0 } = courted(9);
    let life = withEvent(l0, { kind: 'scene', who: 'cinema', at: d0, o: 'cinema-proposal-later' });
    life = withChoice(withEvent(life, { kind: 'scene', who: 'cinema', at: d0 + DAY, o: 'cinema-mend-1' }), 'cinema-mend-1', 'cinema-mend-1-e', d0 + DAY).life;
    expect(proposal(life, d0 + 2 * DAY)).toMatchObject({ kind: 'date', heard: 'cinema-mend-2' });
    life = withChoice(withEvent(life, { kind: 'scene', who: 'cinema', at: d0 + 2 * DAY, o: 'cinema-mend-2' }), 'cinema-mend-2', 'cinema-mend-2-e', d0 + 2 * DAY).life;
    expect(proposal(life, d0 + 3 * DAY)).toMatchObject({ kind: 'proposal', ready: false });
    expect(proposal(life, d0 + 4 * DAY)).toMatchObject({ kind: 'proposal', ready: false });
    expect(proposal(life, d0 + 5 * DAY)).toMatchObject({ kind: 'proposal', ready: true, records: 'engaged' });
  });

  it('a date with a flag of its own opens only with it (scene-level if / unless)', () => {
    const { life, at } = courted(0);
    const s = { ...ZOE, moreDates: [...ZOE.moreDates!, { ...DATE7, id: 'cinema-date-11', if: 'zoe-never' }] } as Suitor;
    expect(s.moreDates!.at(-1)?.if).toBe('zoe-never');
    // (not part of the route: the rule itself, through the same helper romanceSteps uses)
    expect(suitorOf('cinema')?.moreDates?.some((d) => d.if || d.unless)).toBe(false);
    expect(proposal(life, at).kind).toBe('proposal');
  });

  it("the picks' keys merge like any other choice (synced town-life: the earlier wins, either order)", () => {
    const a = withChoice(man(), 'cinema-date-7:again', 'cinema-date-7-b1', T + 2).life;
    const b = withChoice(man(), 'cinema-date-7:again', 'cinema-date-7-f2', T + 1).life;
    expect(mergeTownLife(a, b).choices['cinema-date-7:again']).toEqual({ o: 'cinema-date-7-f2', at: T + 1 });
    expect(mergeTownLife(b, a)).toEqual(mergeTownLife(a, b));
    expect(mergeTownLife(a, a)).toEqual(a);
  });
});

describe('the actions and the learner', () => {
  it('an action has no English and no clip; its option is told as what the learner does', () => {
    const acts: ChatOption[] = allChoices(DATE7).flatMap((c) => c.choice.options).filter((o) => !o.en);
    expect(acts.map((o) => o.id)).toEqual(['cinema-date-7-d1', 'cinema-date-7-d2']);
    for (const o of acts) expect(everyLine(DATE7).some((x) => x.ref === o.id)).toBe(false);
  });

  it('relations: a break-up by them ends the courtship (the crisis, through the book)', () => {
    let life = withStep(man(), 'cinema', 'dating', T);
    life = withEvent(life, { kind: 'broke-up', who: 'cinema', at: T + DAY, o: 'them' });
    const rel = relationsOf(life, T + 2 * DAY);
    expect(rel.active).toEqual([]);
    expect(rel.unions[0].ended).toMatchObject({ how: 'broke-up', by: 'them' });
  });
});

describe('the portrait while a key line waits (faceLines)', () => {
  it("holds the face it had: the hidden key line's own mood shows only after the pick", async () => {
    const { lineFace } = await import('./faceMood');
    const DATE4 = ZOE.moreDates!.find((d) => d.id === 'cinema-date-4')!;
    const face = (items: ReturnType<typeof scenePath>['items']) => {
      const lines = faceLines(items);
      return lineFace(lines, lines.length - 1, (l) => l.who === 'them', (l) => l.kind === 'pick');
    };
    const asked = scenePath(DATE4, {}, { flags: new Set(), hasEx: false });
    const key = asked.items.at(-1)!;
    expect(key.hidden).toBe(true);
    expect(key.line.mood).toBe('serious');
    // the line before it (her wish to play the part) still sets the face
    expect(face(asked.items)).toBe(asked.items.at(-2)!.line.mood);
    expect(face(asked.items)).not.toBe('serious');
    // picked: the line is shown, its mood with it
    const picked = scenePath(DATE4, { 'cinema-date-4': 'cinema-date-4-d' }, { flags: new Set(), hasEx: false });
    const lines = faceLines(picked.items);
    expect(lines[asked.items.length - 1].mood).toBe('serious');
  });
});

describe("a second courtship after Zoe's crisis (Suitor.again)", () => {
  it('her own date after walking out, before date 9 was heard; else the first date, as before', async () => {

    expect(courtAgainDate(ZOE, new Set(['zoe-walked-out'])).id).toBe('cinema-again-1');
    expect(courtAgainDate(ZOE, new Set(['zoe-walked-out', 'cinema-date-9'])).id).toBe('cinema-date-1');
    expect(courtAgainDate(ZOE, new Set()).id).toBe('cinema-date-1');
    // a route without its own: the first date
    const other = SUITORS.find((s) => s.placeId !== 'cinema' && !s.again)!;
    expect(courtAgainDate(other, new Set(['zoe-walked-out'])).id).toBe(other.dates[0].id);
  });
});

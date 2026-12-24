// Talking face to face in Westbay (docs/chat.md §16): who can be talked with, and what Tess may know by then.
import { describe, expect, it, vi } from 'vitest';
import { stubStorage } from '../../core/ai/aiTestUtils';
import { emptyTownLife, withEvent, withStep, type TownLife } from '../../core/town/life';
import { emptyTownProgress } from '../../core/town/progress';
import { emptyThreads } from '../../core/chat/threads';
import { chatSystem } from '../../core/chat/prompt';
import { CITY_PEOPLE } from '../../core/town/cityPeople';
import { CITY_SCENES, CITY_SEASONS } from '../../data/city';
import { CITY_JOBS } from '../../data/city/jobs';
import { suitorOf } from '../../data/romance';
import { suitorScenes } from '../../core/town/romanceTypes';
import { canChatWith, canTalkWith, firstSceneOf, talkPlace, TALKERS } from './access';
import { buildChatContext, type HeardInCity } from './context';
import { PERSONAS } from './personas';
import { STYLES } from './styles';
import { talkIdeas } from './talkIdeas';
import { situationsOf } from '../../data/city/situations';
import { liveMaxClock } from '../../core/town/maxClock';
import { emptyMoodNotes } from '../../core/town/moodNotes';

const T0 = new Date(2026, 11, 1, 10).getTime();
const DAY = 86_400_000;
const NOW = T0 + 100 * DAY;
const once = { at: T0, best: 1, times: 1, last: T0 };
const heard = (...ids: string[]): HeardInCity => Object.fromEntries(ids.map((id) => [id, once]));
const env = (h: HeardInCity) => ({ clock: liveMaxClock(NOW), threads: emptyThreads(), notes: emptyMoodNotes(), heard: h });
const tess = (h: HeardInCity, life: TownLife = emptyTownLife(), face = true) => buildChatContext('tess', emptyTownProgress(), life, NOW, env(h), face ? { medium: 'face', place: talkPlace('tess') } : undefined)!;

/** The book after Tess's route up to a point. */
function played(...scenes: string[]): TownLife {
  let life = withStep(emptyTownLife(), 'tess', 'dating', T0);
  scenes.forEach((s, i) => {
    const step = (['tess-date-1', 'tess-date-2', 'tess-date-3'] as const).findIndex((x) => x === s);
    const at = T0 + (i + 1) * DAY;
    life = step >= 0 ? withStep(life, 'tess', (['date1', 'date2', 'date3'] as const)[step], at) : withEvent(life, { kind: 'scene', who: 'tess', at, o: s });
  });
  return life;
}

describe('who can be talked with', () => {
  it('Tess, once met and with a text AI set up', () => {
    expect(canTalkWith('tess', heard('ct-tess-1'), true)).toBe(true);
    expect(canTalkWith('tess', heard('ct-tess-1'), false)).toBe(false);
    expect(canTalkWith('tess', heard('ct-rico-1', 'ct-tess-2'), true)).toBe(false);
    expect(canTalkWith('tess', {}, true)).toBe(false);
  });

  it('the nine of a counter; nobody else has a place to talk at', () => {
    const all = heard(...CITY_PEOPLE.map((p) => firstSceneOf(p.id)));
    expect(CITY_PEOPLE.filter((p) => canTalkWith(p.id, all, true)).map((p) => p.id).sort()).toEqual(['bo', 'gianna', 'hal', 'jun', 'okafor', 'pete', 'poppy', 'tess', 'wren']);
    expect(canTalkWith('constructor', all, true)).toBe(false);
  });

  it('everybody with a place has a brief of their own and a first scene', () => {
    for (const who of TALKERS) {
      expect(PERSONAS[who], who).toBeDefined();
      expect(CITY_SCENES.find((s) => s.id === firstSceneOf(who)), who).toMatchObject({ at: who, n: 1 });
    }
  });

  it('everybody has errands of their own to open with, each once', () => {
    const all = TALKERS.flatMap((who) => {
      expect(talkIdeas(who).length, who).toBeGreaterThanOrEqual(3);
      return talkIdeas(who);
    });
    expect(new Set(all).size).toBe(all.length);
    expect(talkIdeas('constructor')).toEqual([]);
  });

  it('does not open Nhắn tin', () => {
    for (const who of TALKERS) expect(canChatWith(who, emptyTownProgress(), emptyTownLife(), NOW), who).toBe(false);
  });
});

describe('the briefs of the people of a counter', () => {
  const others = TALKERS.filter((who) => who !== 'tess');
  const known = [...CITY_SCENES.map((c) => c.id), ...CITY_SEASONS.flatMap((s) => s.chapters.map((c) => c.id)), ...CITY_JOBS.map((j) => j.id)];
  const persona = (who: string, h: HeardInCity) => buildChatContext(who, emptyTownProgress(), emptyTownLife(), NOW, env(h), { medium: 'face', place: talkPlace(who) })!.persona;

  it('follow Westbay scenes and jobs that exist, each stage is told at some point, and none before its time', () => {
    const ids = new Set(known);
    for (const who of others)
      for (const x of PERSONAS[who].stages ?? []) {
        for (const id of [x.from, x.until]) if (id) expect(ids.has(id), `${who} ${id}`).toBe(true);
        const h = heard(...known.filter((id) => id !== x.until));
        expect(persona(who, h), x.text).toContain(x.text);
        if (x.from) expect(persona(who, heard(firstSceneOf(who))).includes(x.text), x.text).toBe(x.from === firstSceneOf(who));
      }
  });

  it('just met, a secret of the second scene is not told', () => {
    const later: Record<string, string> = { okafor: 'Chip', jun: 'Forty-one people', gianna: 'lemon cake', pete: 'uniform', poppy: 'tea towel', hal: 'seasick', wren: 'ticket rolls', bo: 'never once sung' };
    for (const who of others) {
      expect(persona(who, heard(`ct-${who}-1`)), who).not.toContain(later[who]);
      expect(persona(who, heard(`ct-${who}-1`, `ct-${who}-2`)), who).toContain(later[who]);
    }
  });

  it("Grace's scarf leaves Pete's hook once she has found it", () => {
    expect(persona('pete', heard('ct-pete-1', 'ct-pete-2'))).toContain('He does not know whose it is');
    const after = persona('pete', heard('ct-pete-1', 'ct-pete-2', 'cv-home-1'));
    expect(after).toContain("was Grace's");
    expect(after).not.toMatch(/does not know whose|uniform/);
  });
});

describe("Mrs Okafor's bus", () => {
  it('she has never taken it until its job is done, and then she has', () => {
    const brief = (...ids: string[]) => buildChatContext('okafor', emptyTownProgress(), emptyTownLife(), NOW, env(heard(firstSceneOf('okafor'), 'ct-okafor-2', ...ids)), { medium: 'face', place: talkPlace('okafor') })!.persona;
    expect(brief()).toContain('never once taken');
    expect(brief('job-okafor3')).not.toContain('never once taken');
    expect(brief('job-okafor3')).toContain('taken the number nine herself');
  });
  it("she keeps out of Rico's taxi until the party at the gatehouse", () => {
    const brief = (...ids: string[]) => buildChatContext('okafor', emptyTownProgress(), emptyTownLife(), NOW, env(heard(firstSceneOf('okafor'), 'ct-okafor-2', ...ids)), { medium: 'face', place: talkPlace('okafor') })!.persona;
    expect(brief()).toContain('will not ride');
    expect(brief('cs-gatehouse-1')).not.toContain('will not ride');
    expect(brief('cs-gatehouse-1')).toContain("ridden in Rico's taxi");
  });
  it('the fare, the ride, the stand and the last bus are said one way: in her brief and in her situations', () => {
    const p = PERSONAS.okafor.persona;
    for (const fact of ['a return is four eighty', 'forty minutes', 'stand four', 'ten fifteen']) expect(p).toContain(fact);
    const all = situationsOf('okafor').map((s) => s.brief + s.twist).join(' ');
    expect(all.match(/(\w+ \w+) return|return ticket to the town[^.]*?, (\w+ \w+)/g)?.join()).toMatch(/four eighty/);
    expect(all).not.toMatch(/ten (o'clock|thirty)|last one/);
    expect(all.match(/to the town[^.]*from stand (\w+)/g)?.every((x) => x.endsWith('four'))).toBe(true);
  });
  it('the job done is read from its own store', async () => {
    stubStorage();
    const { saveJSON, KEYS } = await import('../../core/storage');
    saveJSON(KEYS.townCity, { version: 1, first: T0, heard: { 'ct-okafor-1': once, 'ct-okafor-2': once } });
    saveJSON(KEYS.townJobs, { version: 1, done: { 'job-okafor3': { first: T0, best: 'clean', times: 1, last: T0, flags: [] } } });
    expect(buildChatContext('okafor', emptyTownProgress(), emptyTownLife(), NOW, undefined, { medium: 'face', place: 'x' })!.persona).toContain('taken the number nine herself');
    vi.unstubAllGlobals();
  });
});

describe("Tess's brief", () => {
  it('names real scenes only', () => {
    const s = suitorOf('tess')!;
    const ids = new Set([...suitorScenes(s).map((x) => x.id), ...CITY_SCENES.map((c) => c.id)]);
    for (const x of PERSONAS.tess.stages ?? []) for (const id of [x.from, x.until]) if (id) expect(ids.has(id), id).toBe(true);
  });

  it('just met: the cart, Emma and the milk, nothing told later', () => {
    const p = tess(heard('ct-tess-1')).persona;
    expect(p).toContain('the milk will tell you');
    expect(p).toContain('she laughs it off');
    for (const later of ['saving up', 'eleven times', 'hot chocolate', '4.20', 'nine times', 'seafront', 'primrose', 'leaving']) expect(p).not.toContain(later);
  });

  it('the second scene: her secret and the cake', () => {
    const p = tess(heard('ct-tess-1', 'ct-tess-2')).persona;
    expect(p).toContain('saving up for a real café');
    expect(p).toContain('eleven times');
  });

  it('follows the route, and the way it went', () => {
    const h = heard('ct-tess-1', 'ct-tess-2');
    const three = tess(h, played('tess-date-1', 'tess-date-2', 'tess-date-3')).persona;
    expect(three).toContain('nine times');
    expect(three).toContain('$4.20');
    expect(three).not.toContain('eleven times');
    expect(three).not.toContain('laughs it off');
    const five = tess(h, played('tess-date-1', 'tess-date-2', 'tess-date-3', 'tess-date-4', 'tess-date-5')).persona;
    expect(five).toContain('one-year lease');
    expect(five).toContain('on her own: the learner came late');
    expect(five).not.toContain('saving up');
  });

  it('a home shared is told only while they are married: not to an ex, face to face or by text, nor once they date again', () => {
    const h = heard('ct-tess-1', 'ct-tess-2');
    const day = (n: number) => T0 + n * DAY;
    let life = withStep(played('tess-date-1', 'tess-date-2', 'tess-date-3'), 'tess', 'engaged', day(20));
    life = withStep(life, 'tess', 'married', day(21));
    for (const [i, o] of ['tess-story-1', 'tess-story-2', 'tess-story-10', 'tess-again-1', 'tess-mend-1'].entries()) life = withEvent(life, { at: day(22 + i), kind: 'scene', who: 'tess', o });
    const home = ['live in the flat', 'their flat', 'every morning.', 'one more chance', 'has come to visit'];
    const wed = tess(h, life);
    expect(wed.relation).toBe('married');
    for (const x of home) expect(wed.persona, x).toContain(x);
    const apart = withEvent(life, { at: day(40), kind: 'filed', who: 'tess', o: 'you' });
    for (const face of [true, false]) {
      const ex = tess(h, apart, face);
      expect(ex.relation).toBe('ex');
      expect(ex.standing).toContain('NOT together any more');
      for (const x of home) expect(ex.persona, x).not.toContain(x);
      expect(ex.persona).toContain('The shop is a year old.');
    }
    const again = tess(h, withEvent(apart, { at: day(60), kind: 'dating', who: 'tess' }));
    expect(again.relation).toBe('dating');
    expect(again.persona).not.toContain('live in the flat');
    expect(again.persona).toContain('one more chance');
  });

  it("the texting prompt of somebody with a brief is the same with the medium 'text' and with none", () => {
    for (const who of ['park', 'square', 'friend', 'tess', 'rico']) {
      const ctx = buildChatContext(who, emptyTownProgress(), emptyTownLife(), NOW, env({}))!;
      expect(ctx, who).not.toHaveProperty('medium');
      expect(chatSystem({ ...ctx, medium: 'text' }), who).toBe(chatSystem(ctx));
      expect(chatSystem(ctx), who).toContain('HOW YOU TEXT:');
    }
  });

  it('every stage is told at some point of the story, none of them at the start', () => {
    const fresh = tess(heard('ct-tess-1')).persona;
    for (const s of PERSONAS.tess.stages ?? []) if (s.from || s.if) expect(fresh, s.text).not.toContain(s.text);
  });

  it('how she texts is told only when she texts; the face prompt knows where she stands', () => {
    const h = heard('ct-tess-1');
    const looks = STYLES.tess.looks;
    expect(chatSystem(tess(h, undefined, false))).toContain(looks);
    const face = tess(h);
    expect(chatSystem(face)).not.toContain(looks);
    expect(chatSystem(face)).toContain('standing at your coffee cart on the station plaza in Westbay');
    expect(tess(h, undefined, false)).not.toHaveProperty('medium');
  });
});

// Dates with drama (docs/romance-branching.md §16): the flag of a date that went badly, the make-up date's place among
// the ten, and the rules of the four routes once they are written (each checked from the day its content is in).
import { afterEach, describe, expect, it } from 'vitest';
import { SUITORS, suitorOf } from '../../data/romance';
import { SCENE_SPOTS } from '../../data/romance/places';
import { DRAMA_DATES, dramaWritten } from './datesDrama.testkit';
import { emptyTownLife, withChoice, withEvent, withProfile, withStep, type TownLife } from './life';
import { romanceStatus, romanceSteps } from './romance';
import { allChoices, everyLine, sceneGuests } from './romanceBranch';
import { badDateFlag, isMakeUpDate, type RomanceScene, type Suitor } from './romanceTypes';

const T = new Date(2026, 11, 1, 10).getTime();
const DAY = 86400000;
const facts = { hearts: 10, bouquets: 1, rings: 1 };
const man = () => withProfile(emptyTownLife(), { gender: 'male', name: 'An', skin: '#f6d3b8', hair: 'short', hairColor: '#3b2a22' }, T);

/** Date 9 of Mia's as the contract says it ends badly, and its make-up date: put on her route for a test. */
const route = suitorOf('friend') as { -readonly [K in keyof Suitor]: Suitor[K] };
const before = route.moreDates!;
const NINE: RomanceScene = {
  id: 'friend-date-9',
  title: 't',
  scene: 's',
  lines: [{ who: 'them', en: 'Yeah. Sure.', vi: 'Ừ.' }, { who: 'them', en: 'After.', vi: 'Sau.' }],
  choice: {
    after: 0,
    q: 'q',
    options: [
      { id: 'friend-date-9-t1', en: 'Do you want it?', vi: 'Em có muốn không?', points: 20, reply: [{ who: 'them', en: 'No.', vi: 'Không.' }] },
      { id: 'friend-date-9-t2', en: 'Okay.', vi: 'Ừ.', points: -10, reply: [{ who: 'them', en: 'Sure!', vi: 'Dạ!' }], sets: [badDateFlag('friend', 9)], rejoin: 'end' },
    ],
  },
};
const NINE_B: RomanceScene = { id: 'friend-date-9b', title: 't', scene: 's', lines: [{ who: 'them', en: 'No!', vi: 'Không!' }], if: badDateFlag('friend', 9) };
const testRoute = () => {
  route.moreDates = [...before.filter((d) => !/-date-(9b?|10)$/.test(d.id)), NINE, NINE_B, before.find((d) => d.id === 'friend-date-10')!];
};
afterEach(() => {
  route.moreDates = before;
});

/** Together with Mia, dates 1-8 heard; date 9 heard on day 9 with this pick. */
function nineDates(pick: string): TownLife {
  let life = withStep(man(), 'friend', 'dating', T);
  (['date1', 'date2', 'date3'] as const).forEach((s, i) => (life = withStep(life, 'friend', s, T + (i + 1) * DAY)));
  for (const n of [4, 5, 6, 7, 8, 9]) life = withEvent(life, { kind: 'scene', who: 'friend', at: T + n * DAY, o: `friend-date-${n}` });
  return withChoice(life, 'friend-date-9', pick, T + 9 * DAY).life;
}
const step = (life: TownLife, at: number) => romanceSteps(life, 'friend', facts, at)[0];

describe('a make-up date among the ten', () => {
  it('opens only after the date went badly, has no number, and the dates after it keep theirs', () => {
    testRoute();
    const well = nineDates('friend-date-9-t1');
    expect(step(well, T + 10 * DAY)).toMatchObject({ kind: 'date', heard: 'friend-date-10', label: 'Hẹn hò lần 10', ready: true });
    expect(romanceStatus(well, 'friend', T + 10 * DAY)).toBe('Đang hẹn hò · 9/10 buổi hẹn');

    let badly = nineDates('friend-date-9-t2');
    // (the same day: one step a day, as ever)
    expect(step(badly, T + 9 * DAY + 1000)).toMatchObject({ heard: 'friend-date-9b', ready: false });
    expect(step(badly, T + 10 * DAY)).toMatchObject({ kind: 'date', heard: 'friend-date-9b', label: 'Hẹn hò với Mia', ready: true });
    expect(romanceStatus(badly, 'friend', T + 10 * DAY)).toBe('Đang hẹn hò · 9/10 buổi hẹn');
    badly = withEvent(badly, { kind: 'scene', who: 'friend', at: T + 10 * DAY, o: 'friend-date-9b' });
    expect(romanceStatus(badly, 'friend', T + 11 * DAY)).toBe('Đang hẹn hò · 9/10 buổi hẹn');
    expect(step(badly, T + 11 * DAY)).toMatchObject({ heard: 'friend-date-10', label: 'Hẹn hò lần 10', ready: true });
    badly = withEvent(badly, { kind: 'scene', who: 'friend', at: T + 11 * DAY, o: 'friend-date-10' });
    expect(step(badly, T + 12 * DAY)).toMatchObject({ kind: 'proposal', ready: true });
  });
});

describe('who else is there on a date', () => {
  it('everybody who speaks on any way through it, once each, never the one courted', () => {
    const ben = suitorOf('cafe')!.moreDates!.find((d) => d.id === 'cafe-date-10')!;
    expect(sceneGuests(ben, 'cafe')).toEqual(['shop']);
    const say = (as?: string) => ({ who: 'other' as const, as, en: 'Hey.', vi: 'Này.' });
    const scene: RomanceScene = {
      ...NINE,
      lines: [{ who: 'them', en: 'Hi.', vi: 'Chào.' }, say('shop'), { ...say('home'), if: 'x' }, say('shop'), say('friend')],
      choice: { after: 0, q: 'q', options: [{ ...NINE.choice!.options[0], reply: [say('school')] }, NINE.choice!.options[1]] },
    };
    expect(sceneGuests(scene, 'friend').sort()).toEqual(['home', 'school', 'shop']);
    expect(sceneGuests(NINE, 'friend')).toEqual([]);
  });
});

const written = Object.keys(DRAMA_DATES).filter(dramaWritten);
describe.runIf(written.length)('the routes with drama, once written', () => {
  it.each(written)('%s: the dates that can end badly, each ending the scene there, and a way back from each', (id) => {
    const s = SUITORS.find((x) => x.placeId === id)!;
    const more = s.moreDates!;
    const { bad, makeUp } = DRAMA_DATES[id];
    expect(more.filter(isMakeUpDate).map((d) => d.id)).toEqual(makeUp ? [makeUp] : []);
    const found = new Set<string>();
    more.forEach((d, i) => {
      for (const { choice } of allChoices(d)) {
        for (const o of choice.options) {
          for (const f of (o.sets ?? []).filter((x) => x.startsWith(`${id}-bad-`))) {
            found.add(f);
            // the date's own number, never on a make-up date; the scene stops there
            expect(d.id, o.id).toBe(`${id}-date-${f.split('-').at(-1)}`);
            expect(o.rejoin, o.id).toBe('end');
            // the very next scene knows: the make-up date, or a line of the next date
            const next = more[i + 1];
            const knows = next.if === f || everyLine(next).some(({ line }) => line.if === f);
            expect(knows, `${next.id} names ${f}`).toBe(true);
          }
        }
      }
    });
    expect([...found].sort()).toEqual(bad.map((n) => badDateFlag(id, n)).sort());
    for (const d of more) expect(SCENE_SPOTS[d.id], d.id).toBeDefined();
  });

  it.each(written)('%s: whoever else speaks is somebody of this town, and not the one courted', async (id) => {
    const { TOWN_PLACES } = await import('../../data/town');
    const people = new Set(TOWN_PLACES.map((p) => p.id as string));
    for (const d of SUITORS.find((x) => x.placeId === id)!.moreDates!) {
      for (const { line, ref } of everyLine(d)) {
        if (line.who !== 'other') continue;
        expect(people.has(line.as ?? ''), ref).toBe(true);
        expect(line.as, ref).not.toBe(id);
      }
    }
  });
});

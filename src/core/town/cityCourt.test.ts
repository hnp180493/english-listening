import { describe, expect, it } from 'vitest';
import { CITY_COURT_POINTS, courtedIn, courtShare } from './cityCourt';
import { addFriendPoints, friendHearts, giveGift, tasteOf } from './friendship';
import { addGiftCount, emptyTownProgress } from './progress';
import { romanceSteps } from './romance';
import { otherName, romanceVoice } from './romanceAudio';
import { cityVoice } from './cityVoices';
import { westbayClipLines } from './westbayLines';
import { CAST_VOICES } from './voices';
import { cityLinePlayback } from './cityAudio';
import { dramaClipLines } from './dramaAudio';
import { emptyTownLife, withProfile, withStep } from './life';
import { CITY_SCENES } from '../../data/city';
import { CITY_PHONE_DAILY, CITY_SUITORS } from '../../data/city/romance';
import { CITY_TASTES } from '../../data/city/romance/tastes';
import { defaultInventoryContent } from '../audioInventory';

const T = new Date(2026, 10, 22, 10).getTime();
const DAY = 86400000;
const DEVICE = 'd-test0001';
const man = () => withProfile(emptyTownLife(), { gender: 'male', name: 'Phước', skin: '#f6d3b8', hair: 'short', hairColor: '#3b2a22' }, T);
const WESTBAY = CITY_SUITORS.map((s) => s.placeId);

describe('hearts with Westbay people come from listening to them (docs/marriage-plan.md §7)', () => {
  it('a scene of theirs, or one they speak in, counts for them; town residents and others do not', () => {
    const rico = CITY_SCENES.filter((s) => courtedIn(s).includes('rico'));
    expect(rico.length).toBeGreaterThan(0);
    for (const s of CITY_SCENES) for (const id of courtedIn(s)) expect(WESTBAY).toContain(id);
    // every one of the eight has at least one scene that pays
    for (const id of WESTBAY) expect(CITY_SCENES.some((s) => courtedIn(s).includes(id)), id).toBe(true);
  });

  it('first time +60 (+30 all right), a due re-listen +10, the day’s share +20 once', () => {
    const scene = { at: 'tess', lines: [{ who: 'tess', text: 'Hi.', vi: 'Chào.' }] };
    const none = () => false;
    expect(courtShare(scene, { right: 3, asked: 3 }, { first: true, due: false }, none).points.tess).toBe(CITY_COURT_POINTS.first + CITY_COURT_POINTS.allRight + CITY_COURT_POINTS.daily);
    expect(courtShare(scene, { right: 1, asked: 3 }, { first: true, due: false }, none).points.tess).toBe(CITY_COURT_POINTS.first);
    expect(courtShare(scene, { right: 2, asked: 3 }, { first: false, due: true }, none).points.tess).toBe(CITY_COURT_POINTS.again + CITY_COURT_POINTS.daily);
    // paid today already: a practice re-listen gives nothing
    expect(courtShare(scene, { right: 3, asked: 3 }, { first: false, due: false }, () => true).points.tess).toBeUndefined();
    expect(courtShare(scene, { right: 3, asked: 3 }, { first: false, due: false }, none)).toEqual({ points: { tess: CITY_COURT_POINTS.daily }, daily: ['tess'] });
  });

  it('friendship is kept for the eight like for a resident; gifts follow their own taste', () => {
    let p = addFriendPoints(emptyTownProgress(), 'tess', 300, DEVICE).progress;
    expect(friendHearts(p, 'tess')).toBe(3);
    // somebody of Westbay who cannot be courted gains nothing
    expect(addFriendPoints(emptyTownProgress(), 'pete', 300, DEVICE).points).toBe(0);
    expect(tasteOf('tess', 'lemon-cake')).toBe('loves');
    expect(tasteOf('tess', 'bubble-tea')).toBe('dislikes');
    p = addGiftCount(p, 'bought', 'lemon-cake', DEVICE);
    const r = giveGift(p, 'tess', 'lemon-cake', T, DEVICE);
    expect(r.ok && r.points).toBe(80);
  });

  it('their tastes name real gifts, never the bouquet or the ring, for exactly the eight', async () => {
    const { TOWN_GIFTS } = await import('../../data/townGifts');
    const ordinary = new Set(TOWN_GIFTS.filter((g) => !g.romance).map((g) => g.id));
    expect(Object.keys(CITY_TASTES).sort()).toEqual([...WESTBAY].sort());
    for (const [id, t] of Object.entries(CITY_TASTES)) for (const g of [...t.loves, ...t.likes, ...t.dislikes]) expect(ordinary.has(g), `${id}: ${g}`).toBe(true);
  });
});

describe('where a step with a Westbay person is played', () => {
  const facts = { hearts: 10, bouquets: 1, rings: 1 };
  it('courting in Westbay at their spot; from the town it waits, with the way there', () => {
    const inTown = romanceSteps(man(), 'tess', facts, T)[0];
    expect(inTown).toMatchObject({ kind: 'confess', ready: false, away: 'city', need: 'Gặp Tess ở Westbay' });
    const inCity = romanceSteps(man(), 'tess', { ...facts, where: 'city' }, T)[0];
    expect(inCity).toMatchObject({ kind: 'confess', ready: true, where: 'city', spot: { kind: 'place', id: 'tess' } });
    // a town resident's step waits for the town when asked in Westbay
    expect(romanceSteps(man(), 'cafe', { ...facts, where: 'city' }, T)[0]).toMatchObject({ ready: false, away: 'town' });
    // hearts missing: that is what it says, wherever
    expect(romanceSteps(man(), 'tess', { ...facts, hearts: 3 }, T)[0].need).toBe('Cần 8 tim (đang 3)');
  });

  it('the wedding is on the seafront; married, the day’s talk in the town is a phone call', () => {
    let life = man();
    for (const [i, s] of (['dating', 'date1', 'date2', 'date3', 'engaged'] as const).entries()) life = withStep(life, 'tess', s, T + i * DAY);
    expect(romanceSteps(life, 'tess', { ...facts, where: 'city' }, T + 5 * DAY)[0]).toMatchObject({ kind: 'wedding', ready: true, spot: { kind: 'district', id: 'w-bay' } });
    life = withStep(life, 'tess', 'married', T + 5 * DAY);
    const call = romanceSteps(life, 'tess', facts, T + 6 * DAY).find((s) => s.kind === 'daily');
    expect(call).toMatchObject({ phone: true, ready: true, label: 'Gọi điện cho Tess' });
    expect(CITY_PHONE_DAILY.tess).toContain(call!.scene);
    const here = romanceSteps(life, 'tess', { ...facts, where: 'city' }, T + 6 * DAY).find((s) => s.kind === 'daily');
    expect(here?.phone).toBeUndefined();
    // her route has a story now (docs/romance-branching.md §13): in Westbay the first chapter comes before the days
    expect(here).toMatchObject({ heard: 'tess-story-1', scene: { id: 'tess-story-1' } });
    expect(CITY_SUITORS.find((s) => s.placeId === 'tess')!.story).toContain(here!.scene);
  });

  it('married to one with a story (Priya): in Westbay the chapter is told and written down; the call from the town never marks it heard', () => {
    let life = withProfile(emptyTownLife(), { gender: 'male', name: 'Phước', skin: '#f6d3b8', hair: 'short', hairColor: '#3b2a22' }, T);
    for (const [i, s] of (['dating', 'date1', 'date2', 'date3', 'engaged', 'married'] as const).entries()) life = withStep(life, 'priya', s, T + i * DAY);
    const here = romanceSteps(life, 'priya', { ...facts, where: 'city' }, T + 7 * DAY).find((s) => s.kind === 'daily');
    expect(here).toMatchObject({ heard: 'priya-story-1', scene: { id: 'priya-story-1' } });
    const call = romanceSteps(life, 'priya', facts, T + 7 * DAY).find((s) => s.kind === 'daily');
    expect(call).toMatchObject({ phone: true, label: 'Gọi điện cho Priya' });
    expect(call!.heard).toBeUndefined();
    expect(CITY_PHONE_DAILY.priya).toContain(call!.scene);
  });
});

describe('Westbay people speak in the browser voice: nothing of theirs is a clip', () => {
  it('in a courtship scene: their own sex, never the player’s Puck', () => {
    expect(romanceVoice('them', { placeId: 'tess' })).toEqual({ voice: 'scene-them', gender: 'female' });
    expect(romanceVoice('them', { placeId: 'rico' })).toEqual({ voice: 'scene-them', gender: 'male' });
  });

  it('somebody else in a courtship scene (other): their own name and voice, a town resident in theirs', () => {
    expect(otherName('office')).toBe('Sarah');
    expect(otherName('hana')).toBe('Hana');
    expect(romanceVoice('other', { placeId: 'priya' }, 'hana')).toEqual({ voice: 'scene-hana', gender: 'female' });
    expect(romanceVoice('other', { placeId: 'priya' }, 'office')).toEqual(CAST_VOICES.office);
    expect(romanceVoice('other', { placeId: 'priya' })).toBeNull();
    // a Westbay person's line there is one of Westbay's optional clips, in their voice; so is a town resident's, in theirs
    // (owner, 2026-12-17: the existing cast always speaks from clips in its own voice; only a new character is a browser voice)
    const lines = westbayClipLines().filter((l) => l.group === 'city-romance' && l.ref.startsWith('priya-date-8#'));
    expect(lines.some((l) => l.voice === cityVoice('hana'))).toBe(true);
    expect(lines.some((l) => l.voice === CAST_VOICES.office)).toBe(true);
  }, 30_000);

  it('an outing with a Westbay partner: browser only, their sex', () => {
    const p = cityLinePlayback({ who: 'partner', text: 'Shall we sit by the window?' }, 2, false, { partner: 'claire', partnerSex: 'female' });
    expect(p.options).toMatchObject({ browserOnly: true, voice: { gender: 'female' } });
  });

  it('none of their lines is in the clip inventory', () => {
    const ids = new Set(WESTBAY);
    const content = defaultInventoryContent();
    expect(content.romance?.suitors.some((s) => ids.has(s.placeId))).toBe(false);
    expect(content.cityOutings?.partners.some((p) => ids.has(p))).toBe(false);
    expect(dramaClipLines().filter((l) => WESTBAY.some((w) => l.id.startsWith(`drc-${w}-`)))).toEqual([]);
  });
});

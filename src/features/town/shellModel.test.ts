import { describe, expect, it } from 'vitest';
import { townOverview, type PlaceView } from '../../core/town/overview';
import { emptyTownProgress, type TownProgress } from '../../core/town/progress';
import type { TownAnswerResult } from '../../core/town/store';
import type { LineOutcome } from '../../core/town/types';
import { placeLines, TOWN_DECORATIONS, TOWN_PLACES } from '../../data/town';
import { episodeSetting, storyEpisode } from '../../data/townStories';
import { PLACE_IDS, TOWN_WORLD } from '../../data/townWorld';
import { residentStand } from './engine/staging';
import {
  decorationRows,
  levelLabel,
  lotLabel,
  lotLabelsOf,
  lotsOnOffer,
  lotRows,
  homePerk,
  markerOf,
  primaryBuy,
  stageStateOf,
  suggestedPlace,
  talkLabel,
  talkPrompt,
  talkSummary,
  taskCount,
  soundAlikeNote,
  typedMeasureText,
  typedVerdictOf,
  verdictOf,
} from './shellModel';

const NOW = new Date(2026, 10, 14, 12).getTime();
const DEVICE = 'd-test0001';

function progress(patch: Partial<TownProgress> = {}): TownProgress {
  return { ...emptyTownProgress(), ...patch };
}
const withXu = (n: number, bought: string[] = []) => progress({ earned: { [DEVICE]: n }, bought });
const view = (p: TownProgress) => townOverview(p, NOW, DEVICE);

function understood(placeId: string, count: number, best: 1 | 2 = 2): TownProgress['lines'] {
  const out: TownProgress['lines'] = {};
  for (const l of placeLines(placeId).slice(0, count)) out[l.id] = { best, tries: 1, at: NOW };
  return out;
}

describe('what the stage is told', () => {
  it('a lodger the learner carries an order to is marked to come out to the plaza; a built house is not', () => {
    const o = view(progress());
    const lodger = o.places.find((p) => !p.built)!.place.id;
    expect(stageStateOf(o, 'night', lodger).marker[lodger]).toBe('delivery');
    expect(stageStateOf(o, 'night', null).marker[lodger]).not.toBe('delivery');
    const built = o.places.find((p) => p.built)!.place.id;
    expect(stageStateOf(o, 'night', built).marker[built]).not.toBe('delivery');
  });

  it('a new town: three places stand, nothing is lit, only the next three lots show their price', () => {
    const o = view(progress());
    const s = stageStateOf(o, 'night');
    expect([...s.built].sort()).toEqual(['cafe', 'friend', 'square']);
    expect(s.decorations).toEqual([]);
    expect(s.theme).toBe('night');
    expect(s.lit).toEqual({ square: 0, cafe: 0, friend: 0 });
    // every resident has a marker, lodgers too (they talk from the first day); an episode waiting shows its own
    expect(s.marker).toEqual(Object.fromEntries(o.places.map((p) => [p.place.id, p.episode ? 'story' : 'new'])));
    expect(Object.keys(s.marker)).toHaveLength(TOWN_PLACES.length);
    expect(s.sites).toEqual(['home', 'shop', 'office']);
    const labels = lotLabelsOf(o);
    expect(labels).toEqual({ home: '20 xu', shop: '30 xu', office: '40 xu' });
    expect(labels.board).toBeUndefined();
    expect(labels.cafe).toBeUndefined();
    const inn = TOWN_WORLD.life!.inn.door;
    const built = (id: string) => o.places.some((p) => p.place.id === id && p.built);
    for (const p of o.places) {
      if (!p.episode) continue;
      const ep = storyEpisode(p.episode.id);
      expect(ep, p.place.id).toBeTruthy();
      const setting = episodeSetting(ep!, built);
      const want = residentStand(TOWN_WORLD, setting, p.place.id);
      const got = s.meet?.[p.place.id];
      expect(got, p.place.id).toBeTruthy();
      expect(Math.max(Math.abs(got!.x - want!.x), Math.abs(got!.y - want!.y)), p.place.id).toBeLessThanOrEqual(2);
      const atInn = setting.kind === 'inside' && setting.room === 'inn';
      if (!atInn) expect(Math.hypot(got!.x - inn.x, got!.y - inn.y), p.place.id).toBeGreaterThan(4);
    }
  });

  it('bought things appear and understood lines light the windows', () => {
    const o = view({ ...withXu(200, ['home', 'lamps1', 'cat']), lines: understood('cafe', 6) });
    const s = stageStateOf(o, 'day');
    expect(s.built).toContain('home');
    expect(s.decorations).toEqual(['lamps1', 'cat']);
    expect(s.lit.cafe).toBeGreaterThan(0);
    expect(s.lit.cafe).toBeLessThan(1);
    expect(lotLabelsOf(o).home).toBeUndefined();
  });
});

describe('markers of "Chuyện ở thị trấn"', () => {
  it('a due re-listen or an episode to hear before what waits among the lines', () => {
    const base = { marker: 'heart' as const };
    expect(markerOf({ ...base, episode: null })).toBe('heart');
    expect(markerOf({ ...base, episode: { id: 'cafe-1', order: 1, title: 'T', mode: 'new' } })).toBe('story');
    expect(markerOf({ ...base, episode: { id: 'cafe-1', order: 1, title: 'T', mode: 'relisten' } })).toBe('relisten');
  });
});

/** The places as if no story waited anywhere: the lines alone decide. */
const plain = (o: ReturnType<typeof view>): PlaceView[] => o.places.map((p) => ({ ...p, episode: null }));

describe('whom to talk to next', () => {
  it('a new learner is sent to Leo on the square', () => {
    expect(suggestedPlace(plain(view(progress())))?.place.id).toBe('square');
  });

  it('a due re-listen first, then an episode to hear (episode 1 before 2), then lines', () => {
    const o = view({ ...progress(), lines: { ...understood('square', 5) } });
    const places = plain(o);
    const at = (id: string) => places.findIndex((p) => p.place.id === id);
    const story = (id: string, order: number, mode: 'new' | 'relisten') => ({ id: `${id}-${order}`, order, title: 'T', mode });
    places[at('friend')] = { ...places[at('friend')], episode: story('friend', 2, 'new') };
    expect(suggestedPlace(places)?.place.id).toBe('friend');
    places[at('cafe')] = { ...places[at('cafe')], episode: story('cafe', 1, 'new') };
    expect(suggestedPlace(places)?.place.id).toBe('cafe');
    places[at('square')] = { ...places[at('square')], episode: story('square', 1, 'relisten') };
    expect(suggestedPlace(places)?.place.id).toBe('square');
    // a lodger's re-listen ties with one at home: the resident at home first
    places[at('shop')] = { ...places[at('shop')], episode: story('shop', 1, 'relisten') };
    expect(suggestedPlace(places)?.place.id).toBe('square');
    // alone at its rank, a lodger is suggested like anybody
    places[at('square')] = { ...places[at('square')], episode: null };
    expect(suggestedPlace(places)?.place.id).toBe('shop');
  });

  it("a new town: everybody's episode 1 (the free places first, then the lodgers) before anybody's episode 2", () => {
    const o = view(progress());
    const withEpisode = o.places.filter((p) => p.episode);
    expect(withEpisode).toHaveLength(TOWN_PLACES.length); // every place has its episode 1 (docs/town.md §9)
    const s = suggestedPlace(o.places)!;
    expect(s.built).toBe(true);
    expect(s.episode?.order).toBe(1);
    // the free places' episode 1 heard: a lodger's episode 1 comes before a free place's episode 2
    const places = o.places.map((p) =>
      p.built ? { ...p, episode: p.episode ? { ...p.episode, order: 2, id: p.place.id + '-2' } : null } : p,
    );
    const next = suggestedPlace(places)!;
    expect(next.built).toBe(false);
    expect(next.episode?.order).toBe(1);
    expect(talkPrompt(next, false)).toBe(`Tới gặp ${next.place.resident} · Tập 1`);
    expect(talkPrompt(next, true)).toBe(`Bắt chuyện với ${next.place.resident} · Tập 1`);
  });

  it('the main button names the episode or the re-listen', () => {
    const cafe = plain(view(progress())).find((p) => p.place.id === 'cafe')!;
    expect(talkPrompt(cafe, true)).toBe('Bắt chuyện với Emma');
    expect(talkPrompt(cafe, false)).toBe('Tới gặp Emma');
    const ep = { ...cafe, episode: { id: 'cafe-1', order: 1, title: 'Ly cà phê đầu tiên', mode: 'new' as const } };
    expect(talkPrompt(ep, true)).toBe('Bắt chuyện với Emma · Tập 1');
    expect(talkPrompt(ep, false)).toBe('Tới gặp Emma · Tập 1');
    expect(talkLabel(ep)).toBe('Tới chỗ Emma ở Quán cà phê và nghe Tập 1: Ly cà phê đầu tiên');
    const again = { ...ep, episode: { ...ep.episode, mode: 'relisten' as const } };
    expect(talkPrompt(again, false)).toBe('Nghe lại chuyện với Emma');
    expect(talkLabel(again)).toBe('Tới chỗ Emma ở Quán cà phê và nghe lại Tập 1: Ly cà phê đầu tiên');
  });

  it('a resident at home before a lodger, and the least known place first', () => {
    const o = view({ ...progress(), lines: { ...understood('square', 5), ...understood('cafe', 2) } });
    const s = suggestedPlace(plain(o));
    expect(s?.place.id).toBe('friend');
    expect(s?.built).toBe(true);
  });

  it('a place with lines still to understand comes before one that is only worth hearing again', () => {
    const all = (id: string) => understood(id, placeLines(id).length, 1);
    const o = view({ ...progress(), lines: { ...all('square'), ...all('cafe'), ...understood('friend', 3) } });
    expect(suggestedPlace(plain(o))?.place.id).toBe('friend');
  });
});

describe('what the game says to an answer', () => {
  it('praises the first listen only for a line never answered before', () => {
    expect(verdictOf('first', false)).toMatchObject({ tone: 'ok', title: 'Chuẩn luôn, nghe một lần đã hiểu!', emote: 'heart', sfx: 'first' });
    expect(verdictOf('first', true)).toMatchObject({ tone: 'ok', title: 'Đúng rồi!', emote: 'sparkle' });
    expect(verdictOf('first', true).title).not.toMatch(/một lần/);
  });

  it('right with replays, and wrong', () => {
    expect(verdictOf('replayed', false)).toMatchObject({ tone: 'ok', title: 'Đúng rồi!', sfx: 'right' });
    expect(verdictOf('wrong', false)).toMatchObject({ tone: 'bad', title: 'Chưa phải…', emote: 'question', sfx: 'wrong' });
  });
});

describe('the typed check and the sound-alikes (docs/town.md §13)', () => {
  it('a typed check: praised for the first listen only on a line never answered before', () => {
    expect(typedVerdictOf('first', false)).toMatchObject({ tone: 'ok', title: 'Gõ đúng ngay lần nghe đầu!', sfx: 'first' });
    expect(typedVerdictOf('first', true)).toMatchObject({ tone: 'ok', title: 'Gõ đúng rồi!' });
    expect(typedVerdictOf('replayed', false).title).toBe('Gõ đúng rồi!');
    expect(typedVerdictOf('wrong', false)).toMatchObject({ tone: 'bad', sfx: 'wrong' });
  });

  it('a wrong sound-alike says where the two differ by ear', () => {
    expect(soundAlikeNote('âm h bị nuốt')).toBe('Nghĩa bạn chọn là của một câu nghe gần giống. Chỗ khác: âm h bị nuốt.');
  });

  it('the measure: nothing before the first check, hedged while small, never xu or hearts', () => {
    expect(typedMeasureText({ n: 0, ok: 0 })).toBeNull();
    const few = typedMeasureText({ n: 3, ok: 2 })!;
    expect(few).toContain('gõ đúng ngay 2 trên 3 lần');
    expect(few).toContain('chưa nói lên nhiều');
    expect(few).toContain('không phải thước đo');
    expect(typedMeasureText({ n: 40, ok: 30 })).not.toContain('chưa nói lên nhiều');
  });

  it('a conversation says whether its typed line was typed right', () => {
    expect(talkSummary([answer('first')], [false], 'Emma').typedRight).toBeNull();
    expect(talkSummary([answer('first'), answer('wrong', { typed: 'miss' })], [false, false], 'Emma').typedRight).toBe(false);
    expect(talkSummary([answer('replayed', { typed: 'helped' })], [false], 'Emma').typedRight).toBe(true);
  });
});

function answer(outcome: LineOutcome, extra: Partial<TownAnswerResult> = {}): TownAnswerResult {
  const level = { index: 0, title: 'Khách lạ', xp: 0, nextAt: 15, nextTitle: 'Người quen', progress: 0 };
  return {
    outcome,
    prevBest: 0,
    reward: outcome === 'first' ? 3 : outcome === 'replayed' ? 2 : 0,
    bonus: 0,
    tasksPaid: [],
    earned: 0,
    balance: 0,
    levelBefore: level,
    levelAfter: level,
    leveledUp: false,
    placeId: 'cafe',
    heartsBefore: 0,
    heartsAfter: 0,
    review: null,
    conversation: null,
    typed: null,
    typedXu: 0,
    progress: emptyTownProgress(),
    saved: true,
    ...extra,
  };
}

describe('what a conversation came to', () => {
  it('adds up lines, the bonus and the tasks paid on the way', () => {
    const results = [
      answer('first'),
      answer('first'),
      answer('replayed'),
      answer('first', { tasksPaid: [{ id: 'first', label: 'Hiểu 4 câu ngay lần nghe đầu', reward: 10 }] }),
      answer('first', { bonus: 5, heartsAfter: 1, leveledUp: true, levelAfter: { index: 1, title: 'Người quen', xp: 15, nextAt: 40, nextTitle: 'Hàng xóm', progress: 0 } }),
    ];
    const s = talkSummary(results, [false, true, false, false, false], 'Emma');
    expect(s).toMatchObject({ lines: 5, understood: 5, firstNew: 3, lineXu: 14, bonus: 5, total: 29, heartsBefore: 0, heartsAfter: 1, levelTitle: 'Người quen' });
    expect(s.tasks).toHaveLength(1);
    expect(s.title).toBe('Bạn hiểu hết 5 câu Emma nói!');
  });

  it('says it plainly when some or all lines were missed, and promises nothing', () => {
    const some = talkSummary([answer('first'), answer('wrong'), answer('replayed'), answer('wrong'), answer('wrong')], [false, false, false, false, false], 'Leo');
    expect(some).toMatchObject({ understood: 2, total: 5, bonus: 0, levelTitle: null });
    expect(some.title).toBe('Bạn hiểu 2/5 câu Leo nói');
    const none = talkSummary([answer('wrong'), answer('wrong')], [false, false], 'Leo');
    expect(none.total).toBe(0);
    expect(none.title).toBe('Chưa hiểu câu nào Leo nói');
  });

  it('an empty list is harmless', () => {
    expect(talkSummary([], [], 'Mia')).toMatchObject({ lines: 0, understood: 0, total: 0, heartsBefore: 0, heartsAfter: 0 });
  });
});

describe('the build panel', () => {
  it('lists the ten lots, the ones that can be paid first, then by price', () => {
    const o = view(withXu(45));
    const rows = lotRows(o.places);
    expect(rows).toHaveLength(10);
    expect(rows.map((r) => r.place.id).slice(0, 4)).toEqual(['home', 'shop', 'office', 'school']);
    expect(rows.filter((r) => r.affordable).map((r) => r.place.id)).toEqual(['home', 'shop', 'office']);
    expect(rows[3].missing).toBe(5);
  });

  it('a built place leaves the list; bought decorations sink to the end', () => {
    const o = view(withXu(200, ['home', 'lamps1']));
    expect(lotRows(o.places).map((r) => r.place.id)).not.toContain('home');
    const rows = decorationRows(o.decorations);
    expect(rows).toHaveLength(TOWN_DECORATIONS.length);
    expect(rows[rows.length - 1].decoration.id).toBe('lamps1');
    expect(rows[0].decoration.id).toBe('flowers');
  });

  it('exactly one main action: the lot that was asked for when it can be paid, else the first thing that can', () => {
    const rich = view(withXu(100));
    const lots = lotRows(rich.places);
    const decs = decorationRows(rich.decorations).filter((d) => !d.bought);
    expect(primaryBuy(lots, decs, 'school')).toBe('school');
    expect(primaryBuy(lots, decs, 'board')).toBe('home');
    expect(primaryBuy(lots, decs)).toBe('home');
    const poor = view(withXu(9));
    expect(primaryBuy(lotRows(poor.places), decorationRows(poor.decorations))).toBe('flowers');
    const broke = view(progress());
    expect(primaryBuy(lotRows(broke.places), decorationRows(broke.decorations))).toBeNull();
  });
});

describe('words', () => {
  it('names every action for the hidden list of buttons', () => {
    const o = view(progress());
    const cafe = o.places.find((p) => p.place.id === 'cafe')!;
    const shop = o.places.find((p) => p.place.id === 'shop')!;
    expect(talkLabel({ ...cafe, episode: null })).toBe('Tới chỗ Emma ở Quán cà phê và bắt chuyện');
    expect(lotLabel(shop)).toBe('Xây Cửa hàng, 30 xu');
    expect(talkLabel({ ...shop, episode: null })).toBe('Tới chỗ Ben ở nhà trọ và bắt chuyện');
    expect(new Set(o.places.map((p) => (p.built ? talkLabel(p) : lotLabel(p)))).size).toBe(TOWN_PLACES.length);
    // a lodger is talked to too: every resident has a talk label of their own
    expect(new Set(o.places.map((p) => talkLabel(p))).size).toBe(TOWN_PLACES.length);
  });

  it('what building a lot adds: the resident moves in, and the episode told at home opens', () => {
    const o = view(progress());
    const cafe = o.places.find((p) => p.place.id === 'cafe')!;
    const shop = o.places.find((p) => p.place.id === 'shop')!;
    expect(homePerk(cafe)).toBeNull();
    expect(homePerk(shop)).toBe('Ben dọn về ở, có thêm Tập 2 ở nhà mới');
    const ready = { ...shop, homeEpisode: { id: 'shop-2', order: 2, title: 'Quên mua sữa', mode: 'new' as const } };
    expect(homePerk(ready)).toBe('Ben dọn về ở, mở ngay Tập 2: Quên mua sữa');
  });

  it('counts a task only while it is open, and reads the level out', () => {
    expect(taskCount({ done: 1, goal: 2, reached: false })).toBe('1/2');
    expect(taskCount({ done: 2, goal: 2, reached: true })).toBe('');
    expect(levelLabel({ index: 0, title: 'Khách lạ', xp: 6, nextAt: 15, nextTitle: 'Người quen', progress: 0.4 })).toBe('Danh hiệu: Khách lạ. Còn 9 điểm nữa thành Người quen');
    expect(levelLabel({ index: 5, title: 'Thị trưởng', xp: 400, nextAt: null, nextTitle: null, progress: 1 })).toBe('Danh hiệu: Thị trưởng');
  });
});

describe('the lots on offer', () => {
  it('the cheapest lots not built yet, three at most, in price order', () => {
    expect(lotsOnOffer(view(progress()).places)).toEqual(['home', 'shop', 'office']);
    // building one brings the next one up, whatever was built
    expect(lotsOnOffer(view(withXu(200, ['shop'])).places)).toEqual(['home', 'office', 'school']);
    expect(lotsOnOffer(view(withXu(400, ['cinema', 'home'])).places)).toEqual(['shop', 'office', 'school']);
  });

  it('fewer when fewer are left, none in a finished town, and the limit can change', () => {
    const almost = PLACE_IDS.filter((id) => id !== 'park' && id !== 'board');
    expect(lotsOnOffer(view(withXu(2000, almost)).places)).toEqual(['park', 'board']);
    expect(lotsOnOffer(view(withXu(2000, [...PLACE_IDS])).places)).toEqual([]);
    expect(lotsOnOffer(view(progress()).places, 2)).toEqual(['home', 'shop']);
    expect(lotsOnOffer(view(progress()).places, 0)).toEqual([]);
  });

  it('a lot of the same price as another keeps the listed order', () => {
    const places = view(progress()).places.map((p) => ({ ...p, cost: 50 }));
    expect(lotsOnOffer(places)).toEqual(['home', 'shop', 'office']);
  });
});

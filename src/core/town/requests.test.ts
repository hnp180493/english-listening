import { describe, expect, it } from 'vitest';
import { TOWN_PLACES } from '../../data/town';
import { dayHas, emptyTownProgress, earnedTotal, townDay } from './progress';
import { friendPoints } from './friendship';
import { openRequests, payRequest, REQUEST_XU, REQUESTS_PER_DAY, requestSentence, requestsOf } from './requests';

const dev = 'd-abcd1234';
const now = Date.UTC(2026, 11, 20, 5);

describe('residents ask for a line', () => {
  it('picks up to three built residents a day, the same every time', () => {
    const p = emptyTownProgress();
    const a = requestsOf(p, '2026-12-20');
    expect(a.length).toBeLessThanOrEqual(REQUESTS_PER_DAY);
    expect(a.length).toBeGreaterThan(0);
    expect(requestsOf(p, '2026-12-20')).toEqual(a);
    for (const r of a) {
      expect(['square', 'cafe', 'friend']).toContain(r.placeId);
      expect(r.line.text.split(/\s+/).length).toBeGreaterThanOrEqual(4);
      expect(requestSentence(r).text).toBe(r.line.text);
    }
  });

  it('pays a right answer once, and nothing for a revealed or wrong one', () => {
    let p = emptyTownProgress();
    const [r] = openRequests(p, now);
    expect(payRequest(p, r.placeId, { score: 0.8 }, dev, now).xu).toBe(0);
    expect(payRequest(p, r.placeId, { score: 1, revealed: true }, dev, now).xu).toBe(0);
    const pay = payRequest(p, r.placeId, { score: 1 }, dev, now);
    expect(pay.xu).toBe(REQUEST_XU);
    p = pay.progress;
    expect(earnedTotal(p)).toBe(REQUEST_XU);
    expect(friendPoints(p, r.placeId, now)).toBeGreaterThan(0);
    expect(payRequest(p, r.placeId, { score: 1 }, dev, now).xu).toBe(0);
    expect(openRequests(p, now).some((x) => x.placeId === r.placeId)).toBe(false);
  });

  it('pays the request of the evening answered after midnight, once, and leaves the new day its own', () => {
    const all = { ...emptyTownProgress(), bought: TOWN_PLACES.map((x) => x.id) };
    let both = 0;
    for (let d = 1; d <= 20; d++) {
      const open = new Date(2026, 10, d, 23, 58).getTime();
      const answer = new Date(2026, 10, d + 1, 0, 3).getTime();
      for (const r of openRequests(all, open)) {
        const pay = payRequest(all, r.placeId, { score: 1 }, dev, answer, townDay(open));
        expect(pay.xu).toBe(REQUEST_XU);
        expect(payRequest(pay.progress, r.placeId, { score: 1 }, dev, answer, townDay(open)).xu).toBe(0);
        expect(dayHas(pay.progress, townDay(answer), 'helped', r.placeId)).toBe(false);
        expect(openRequests(pay.progress, answer)).toEqual(openRequests(all, answer));
        expect(pay.progress.days).toEqual([townDay(answer)]);
        if (openRequests(all, answer).some((x) => x.placeId === r.placeId)) both++;
      }
    }
    expect(both).toBeGreaterThan(0);
  });

  it('pays no request of an older day or of a day to come', () => {
    const p = emptyTownProgress();
    for (const n of [-2, 1]) {
      const day = townDay(now + n * 86_400_000);
      for (const r of requestsOf(p, day)) expect(payRequest(p, r.placeId, { score: 1 }, dev, now, day).xu).toBe(0);
    }
  });

  it('pays nobody who did not ask today', () => {
    const p = emptyTownProgress();
    expect(payRequest(p, 'clinic', { score: 1 }, dev, now).xu).toBe(0);
  });
});

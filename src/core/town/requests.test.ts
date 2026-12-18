import { describe, expect, it } from 'vitest';
import { emptyTownProgress, earnedTotal } from './progress';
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

  it('pays nobody who did not ask today', () => {
    const p = emptyTownProgress();
    expect(payRequest(p, 'clinic', { score: 1 }, dev, now).xu).toBe(0);
  });
});

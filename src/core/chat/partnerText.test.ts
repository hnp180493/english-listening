import { describe, expect, it, vi } from 'vitest';
import { GEMINI_KEY, json, mockFetch, stubStorage } from '../ai/aiTestUtils';
import { isDeviceLocalKey, KEYS } from '../storage';
import { GAME_DAY_MS as DAY } from '../town/clockMath';
import { FIRST_CUE, nextPartnerTextAt, partnerTextDue, PARTNER_GAP_MAX_DAYS, PARTNER_GAP_MIN_DAYS, withPartnerNext } from './partnerText';
import { chatSystem, openingTexts, REVIEW_MARK, type ChatContext } from './prompt';
import type { ChatMsg } from './types';

const NOW = Date.UTC(2026, 11, 14, 12);
const msg = (at: number, from: 'me' | 'them', text: string): ChatMsg => ({ id: `m${at}`, at, from, text });
const CTX: ChatContext = { who: 'lily', name: 'Lily', persona: 'A florist.', player: { name: 'Nam', gender: 'male' }, hearts: 9, relation: 'dating', kids: [], known: [], remembers: [], recent: [], when: 'Saturday evening' };

describe('nextPartnerTextAt', () => {
  it('is 0.5 to 1.5 days from now, any time between', () => {
    expect(PARTNER_GAP_MIN_DAYS).toBe(0.5);
    expect(PARTNER_GAP_MAX_DAYS).toBe(1.5);
    expect(nextPartnerTextAt(NOW, () => 0)).toBe(NOW + Math.round(0.5 * DAY));
    expect(nextPartnerTextAt(NOW, () => 1)).toBe(NOW + Math.round(1.5 * DAY));
    expect(nextPartnerTextAt(NOW, () => 0.5)).toBe(NOW + DAY);
  });
});

describe('the schedule', () => {
  it('is due only once the time has come, and never when unset; 0 clears a time', () => {
    const s = withPartnerNext({}, 'lily', NOW + DAY);
    expect(partnerTextDue(s, 'lily', NOW)).toBe(false);
    expect(partnerTextDue(s, 'lily', NOW + DAY)).toBe(true);
    expect(partnerTextDue({}, 'lily', NOW + 9 * DAY)).toBe(false);
    expect(withPartnerNext(s, 'lily', 0)).toEqual({});
  });

  it('stays on this browser: a time of its own game clock means nothing on another machine', () => {
    expect(isDeviceLocalKey(KEYS.chatPartnerNext)).toBe(true);
  });
});

describe('the prompt when they write first', () => {
  const recent = [msg(NOW - 3, 'me', 'I have an exam on Friday'), msg(NOW - 2, 'them', 'Good luck!')];
  const p = chatSystem(CTX, { since: 'yesterday', recent });

  it('says the user turn is only a cue, gives the last messages and asks for a mood only', () => {
    expect(p).toContain('YOU TEXT FIRST NOW');
    expect(p).toContain('only a cue');
    expect(p).toContain('since yesterday');
    expect(p).toContain('Nam: I have an exam on Friday');
    expect(p).toContain('You: Good luck!');
    expect(p).toContain(REVIEW_MARK);
    expect(p).toContain('"mood"');
    // no memory to update
    expect(p).not.toContain('THE MEMORY');
    expect(FIRST_CUE).not.toMatch(/learner/i);
  });

  it('an answer still updates the memory', () => {
    const t = chatSystem(CTX);
    expect(t).toContain('THE MEMORY');
    expect(t).not.toContain('YOU TEXT FIRST NOW');
  });
});

describe('texts sent before the learner wrote', () => {
  it('are kept for the prompt (the conversation sent starts with the learner)', () => {
    const w = [msg(1, 'them', 'Miss you'), msg(2, 'them', 'Busy day?'), msg(3, 'me', 'Yes!'), msg(4, 'them', 'Aw')];
    expect(openingTexts(w)).toEqual(['Miss you', 'Busy day?']);
    expect(chatSystem({ ...CTX, opened: openingTexts(w) })).toContain('you had texted them: "Miss you" "Busy day?"');
    expect(openingTexts([msg(1, 'me', 'Hi')])).toEqual([]);
  });
});

describe('the first text is not a reply', () => {
  it('the reply-only lines are gone from the prompt, and the reply lines stay when the learner wrote', () => {
    const first = chatSystem(CTX, { since: 'yesterday', recent: [] });
    expect(first).not.toContain('Answer what');
    expect(first).not.toContain('If their message is unclear');
    expect(first).not.toContain('If they say you got something wrong');
    expect(first).not.toContain('first message below');
    const reply = chatSystem(CTX);
    expect(reply).toContain('Answer what');
    expect(reply).toContain('If they say you got something wrong');
  });
});

describe('an ex texts too, far less often', () => {
  it('3 to 5 game days', async () => {
    const { nextPartnerTextAt, EX_GAP_MIN_DAYS, EX_GAP_MAX_DAYS } = await import('./partnerText');
    expect([EX_GAP_MIN_DAYS, EX_GAP_MAX_DAYS]).toEqual([3, 5]);
    expect(nextPartnerTextAt(NOW, () => 0, true)).toBe(NOW + 3 * DAY);
    expect(nextPartnerTextAt(NOW, () => 1, true)).toBe(NOW + 5 * DAY);
  });
});

describe('the first text comes a few minutes in', () => {
  it('a partner who never wrote here: 2 to 5 minutes, and a far time of an earlier build is pulled in; later ones 0.5 to 1.5 days; an ex as before', async () => {
    const { partnerScheduleFix, FIRST_TEXT_MIN_MS, FIRST_TEXT_MAX_MS } = await import('./partnerText');
    expect(partnerScheduleFix({}, 'park', false, NOW, () => 0)).toBe(NOW + FIRST_TEXT_MIN_MS);
    expect(partnerScheduleFix({ park: NOW + 3 * DAY }, 'park', false, NOW, () => 0)).toBe(NOW + FIRST_TEXT_MIN_MS);
    expect(partnerScheduleFix({ park: NOW + FIRST_TEXT_MAX_MS }, 'park', false, NOW)).toBeNull();
    // once written here: the usual days, a set time left alone
    expect(partnerScheduleFix({ 'park#wrote': 5 }, 'park', false, NOW, () => 0)).toBe(NOW + Math.round(0.5 * DAY));
    expect(partnerScheduleFix({ park: NOW + 3 * DAY, 'park#wrote': 5 }, 'park', false, NOW)).toBeNull();
    expect(partnerScheduleFix({}, 'cafe', true, NOW, () => 0)).toBe(NOW + 3 * DAY);
    expect(partnerScheduleFix({ cafe: NOW + 6 * DAY, 'cafe#ex': 1 }, 'cafe', true, NOW)).toBeNull();
  });

  it('a break-up or a reunion draws a new time: a time set by the other rule is not kept', async () => {
    const { partnerScheduleFix } = await import('./partnerText');
    expect(partnerScheduleFix({ park: NOW + 0.2 * DAY, 'park#wrote': 5 }, 'park', true, NOW, () => 0)).toBe(NOW + 3 * DAY);
    expect(partnerScheduleFix({ park: NOW + 4 * DAY, 'park#wrote': 5, 'park#ex': 1 }, 'park', false, NOW, () => 0)).toBe(NOW + Math.round(0.5 * DAY));
  });

  it('the schedule keeps which rule set the time, through a save', async () => {
    stubStorage();
    try {
      const { loadPartnerSchedule, partnerScheduleFix, setPartnerNext } = await import('./partnerText');
      setPartnerNext('park', NOW + 4 * DAY, true);
      expect(partnerScheduleFix(loadPartnerSchedule(), 'park', true, NOW)).toBeNull();
      setPartnerNext('park', NOW + DAY);
      expect(loadPartnerSchedule()).toEqual({ park: NOW + DAY });
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('a due text is one request', () => {
  it.each([500, 503, 429])('a provider that answers %i is not asked again by the same model', async (status) => {
    stubStorage();
    vi.useFakeTimers();
    try {
      vi.resetModules();
      const config = await import('../ai/config');
      const { writePartnerText } = await import('./partnerText');
      config.saveAiConfig({ v: 1, providers: [config.createProviderConfig('gemini', { id: 'gemini', apiKey: GEMINI_KEY })], defaultTextProvider: 'gemini', defaultTtsProvider: 'gemini' });
      const calls = mockFetch(() => json(status, { error: { code: status, message: 'busy' } }));
      const done = writePartnerText(CTX, { now: NOW }).then(
        () => 'sent',
        () => 'failed',
      );
      await vi.advanceTimersByTimeAsync(120_000);
      expect(await done).toBe('failed');
      // (after a 5xx the AI layer asks its lighter model once, as for a "Gửi": core/ai busyFallback)
      const models = calls.map((c) => c.url.split('/models/')[1]);
      expect(models).toEqual([...new Set(models)]);
      expect(calls.length).toBeLessThanOrEqual(status === 429 ? 1 : 2);
    } finally {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    }
  });
});

describe('a second machine and a fresh fight', () => {
  it('a thread that already has their texts gets the normal gap, not the quick first text', async () => {
    const { partnerScheduleFix, FIRST_TEXT_MAX_MS } = await import('./partnerText');
    const quick = partnerScheduleFix({}, 'lily', false, NOW, () => 0);
    expect(quick).toBeLessThanOrEqual(NOW + FIRST_TEXT_MAX_MS);
    expect(partnerScheduleFix({}, 'lily', false, NOW, () => 0, true)).toBe(NOW + Math.round(0.5 * DAY));
  });

  it('busy only while the learner just wrote or their own text is newer than the shortest gap; their own text never blocks the next one', async () => {
    const { threadBusy, LEARNER_BUSY_MS, PARTNER_MIN_GAP_MS, nextPartnerTextAt } = await import('./partnerText');
    expect(threadBusy({}, NOW)).toBe(false);
    expect(threadBusy({ me: NOW - 60_000 }, NOW)).toBe(true);
    expect(threadBusy({ me: NOW - LEARNER_BUSY_MS }, NOW)).toBe(false);
    expect(threadBusy({ them: NOW - 60_000 }, NOW)).toBe(true);
    // their own text, then the next due time on the same machine (the game clock at the real pace): never busy
    const sent = NOW;
    for (const r of [0, 0.5, 1]) expect(threadBusy({ them: sent }, nextPartnerTextAt(sent, () => r))).toBe(false);
    expect(PARTNER_MIN_GAP_MS).toBe(Math.round(0.5 * DAY));
  });

  it('the text first of all carries over where the two left things', () => {
    const s = chatSystem(CTX, { since: 'earlier today', recent: [] });
    expect(s).toMatch(/where you two left things/);
    expect(s).toMatch(/do not write as if nothing happened/);
    expect(s).not.toMatch(/stay quiet/);
    expect(s).toMatch(/Never send again, in other words, a text you already sent/);
  });

  it('they always text: an empty message is an error, never a quiet choice', async () => {
    const { readPartnerText } = await import('./partnerText');
    expect(() => readPartnerText(`${REVIEW_MARK}\n{"mood": "sad"}`, NOW)).toThrow();
    expect(readPartnerText(`Still thinking about it.\n${REVIEW_MARK}\n{"mood": "sad"}`, NOW)).toMatchObject({ text: 'Still thinking about it.', mood: 'sad', from: 'them' });
    expect(() => readPartnerText('', NOW)).toThrow();
  });
});

describe('waitsForReply', () => {
  const me = (at: number) => ({ from: 'me', at });
  const them = (at: number) => ({ from: 'them', at });
  it('their own text unanswered: wait; an answer to the learner, or the learner wrote last: no', async () => {
    const { waitsForReply, REPLY_WITHIN_MS } = await import('./partnerText');
    expect(waitsForReply([])).toBe(false);
    expect(waitsForReply([them(0)])).toBe(true);
    expect(waitsForReply([me(0), them(5_000)])).toBe(false);
    expect(waitsForReply([me(0), them(5_000), them(REPLY_WITHIN_MS + 60_000)])).toBe(true);
    expect(waitsForReply([them(0), me(60_000)])).toBe(false);
  });
});

describe('a first text cut off', () => {
  it('goes back to its last whole sentence; a whole one or one with nothing to go back to stays', async () => {
    const { wholeText, readPartnerText } = await import('./partnerText');
    expect(wholeText("I'm opening the café now. Don't", 'maybe')).toBe("I'm opening the café now.");
    expect(wholeText("I'm opening the café now. Don't", 'whole')).toBe("I'm opening the café now. Don't");
    expect(wholeText('Miss you', 'maybe')).toBe('Miss you');
    expect(wholeText('See you soon 😊', 'cut')).toBe('See you soon 😊');
    expect(wholeText('I was just thinking about', 'cut')).toBe('');
    expect(readPartnerText("I'm opening the café now. Don't", 1).text).toBe("I'm opening the café now.");
    expect(() => readPartnerText('I was just thinking about', 1, true)).toThrow();
  });
});

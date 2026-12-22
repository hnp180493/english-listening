// Moods in the chat (docs/mood.md §4): the faces a model may answer with, one answer in several texts, where the large face
// stands, the pace of each mood, what the model is told, and an apology judged with one request.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GEMINI_KEY, mockFetch, stubStorage } from '../ai/aiTestUtils';
import { MAKE_UP } from '../../data/townMakeUp';
import { CALM_MOOD, MOODS, type PersonMood } from '../town/mood';
import { feelingLines, feelingOf } from './moodPrompt';
import { chatSystem, sanitizeChatTurn, type ChatContext } from './prompt';
import { dotsAt, faceChanges, MAX_PARTS, rhythmOf, splitReply, waitEnd } from './rhythm';
import { plainFace } from '../town/faceMood';
import { CHAT_MOODS, readMood, type ChatMood, type ChatMsg } from './types';

describe('the faces', () => {
  it('takes the 27, near words, and anything else as a plain face', () => {
    for (const m of CHAT_MOODS) expect(readMood(m)).toBe(m);
    expect(readMood('  Angry ')).toBe('angry');
    for (const raw of ['furious', 'mad', 'heartbroken', 'joyful', undefined, 7, 'xyzzy']) expect(CHAT_MOODS).toContain(readMood(raw));
    expect(readMood('xyzzy')).toBe('neutral');
  });

  const them = (id: string, mood?: ChatMood): ChatMsg => ({ id, at: Number(id), from: 'them', text: 'x', ...(mood ? { mood } : {}) });
  it('the large face only where the mood changes, never for a warm beginning or a plain face', () => {
    const msgs = [them('1', 'happy'), them('2', 'laugh'), them('3', 'pout'), them('4', 'angry'), them('5', 'neutral'), them('6', 'angry'), them('7'), them('8', 'happy')];
    expect([...faceChanges(msgs)]).toEqual(['3', '8']);
    // worried after sad is the same drawn face
    expect([...faceChanges([them('1', 'sad'), them('2', 'worried'), them('3', 'sorry')])]).toEqual(['1']);
  });

  it('a serious mood is never shown with a face that grins', () => {
    for (const m of ['worried', 'nervous', 'sorry', 'scared', 'hurt'] as const) expect(plainFace(m)).toBe('sad');
    for (const m of ['pout', 'angry', 'sad', 'cry', 'happy'] as const) expect(plainFace(m)).toBe(m);
  });
});

describe('the rhythm', () => {
  it('lines are texts, at most four', () => {
    expect(splitReply('Hey!\n\n  you  there?\nmiss you')).toEqual(['Hey!', 'you there?', 'miss you']);
    expect(splitReply('a\nb\nc\nd\ne')).toEqual(['a', 'b', 'c', 'd e']);
    expect(splitReply('one line')).toHaveLength(1);
    expect(MAX_PARTS).toBe(4);
  });
  it('angry: seen and a silence first; every wait is short and ends with the dots', () => {
    const r = rhythmOf('angry', 3);
    expect(r.seen).toBe(true);
    expect(dotsAt(r, 500)).toBe(false);
    for (const m of MOODS) {
      expect(waitEnd(rhythmOf(m, 3))).toBeLessThanOrEqual(3000);
      expect(dotsAt(rhythmOf(m, 3), 60_000)).toBe(true);
    }
    expect(rhythmOf('angry', 1).seen).toBe(false);
  });
});

const angry: PersonMood = { ...CALM_MOOD, mood: 'angry', strength: 3, why: 'missed', since: 1, decline: 'cold', face: 'angry', fix: 'scene' };
const ctx: ChatContext = {
  who: 'cafe',
  name: 'Emma',
  persona: 'Emma runs the café.',
  player: { name: 'Nam', gender: 'male' },
  hearts: 9,
  relation: 'none',
  kids: [],
  known: [],
  remembers: [],
  recent: [],
  when: 'Saturday evening',
};

describe('what the model is told', () => {
  it('calm: nothing; angry: why, how it looks, what making up takes, and what is never done', () => {
    expect(feelingOf(CALM_MOOD, 'cafe', 'Nam', () => '')).toBeNull();
    const f = feelingOf(angry, 'cafe', 'Nam', () => '')!;
    expect(f).toMatchObject({ mend: true, temper: 'fiery', because: 'Nam promised to meet you and did not come' });
    const text = feelingLines(f, 'Nam', true).join('\n');
    expect(text).toContain('very angry with them');
    expect(text).toContain('a bare "sorry"');
    expect(text).toContain('never hint at hurting yourself');
    expect(chatSystem({ ...ctx, feeling: f })).toContain('HOW YOU FEEL ABOUT NAM RIGHT NOW');
    expect(chatSystem(ctx)).not.toContain('HOW YOU FEEL ABOUT');
    // said again after the general rules, so "stay warm" does not win over it
    const all = chatSystem({ ...ctx, feeling: f });
    expect(all.indexOf('REMEMBER HOW YOU FEEL')).toBeGreaterThan(all.indexOf('Romance stays warm'));
    expect(all).toContain('no hugs');
    expect(chatSystem({ ...ctx, feeling: { ...f, mood: 'happy' } })).not.toContain('REMEMBER HOW YOU FEEL');
  });
  it('the days after a bad date: a little cool, and nothing the town does not do (hugs and the next date are open)', () => {
    const base = { ...angry, mood: 'sulking' as const, why: 'bad-date' as const, decline: null, fix: 'scene' as const };
    const after = feelingOf({ ...base, strength: 1 }, 'cafe', 'Nam', () => '')!;
    const said = chatSystem({ ...ctx, feeling: after });
    expect(said).toContain('a little cool with Nam');
    expect(said).toContain('You do want to see Nam');
    for (const no of ['no hugs', 'do not make plans', 'you keep your distance in town', 'petty']) expect(said).not.toContain(no);
    // the day itself she steps back in town too, and says so
    const day = chatSystem({ ...ctx, feeling: feelingOf({ ...base, strength: 2, decline: 'cold' }, 'cafe', 'Nam', () => '')! });
    expect(day).toContain('no hugs');
    expect(day).not.toContain('You do want to see Nam');
  });
  it('any other light upset: the town turns nobody away for it, so the chat does not either; from 2 it does', () => {
    const causes = [['jealous', 'jealous-two'], ['sulking', 'texts'], ['sulking', 'friend-side'], ['sulking', 'gift-bad'], ['hurt', 'admin']] as const;
    for (const [mood, why] of causes) {
      const at = (strength: 1 | 2) => chatSystem({ ...ctx, feeling: feelingOf({ ...angry, mood, why, strength, decline: null }, 'cafe', 'Nam', () => 'Mia')! });
      expect(at(1), why).toContain('It is small. You do not push Nam away');
      for (const no of ['no hugs', 'do not make plans']) expect(at(1), why).not.toContain(no);
      expect(at(2), why).toContain('no hugs');
    }
  });
  it('a partner texts like one, and nobody starts a text with the name', () => {
    expect(chatSystem({ ...ctx, relation: 'dating' })).toContain('text like one, not like an acquaintance');
    expect(chatSystem(ctx)).not.toContain('text like one, not like an acquaintance');
    expect(chatSystem(ctx)).toContain("leave Nam's name out");
  });
  it('a bad "forgive" is a no', () => {
    expect(sanitizeChatTurn({ reply: 'Hm.', mood: 'pout', forgive: 'yes' }, 'sorry')?.forgive).toBe('yes');
    for (const raw of [undefined, true, 'sure', 3]) expect(sanitizeChatTurn({ reply: 'Hm.', mood: 'pout', forgive: raw }, 'sorry')?.forgive).toBe('no');
  });
});

describe('an apology by text', () => {
  beforeEach(() => stubStorage());
  afterEach(() => vi.unstubAllGlobals());

  const answer = (forgive: string, reply = 'Okay. Thank you for saying that.') => {
    const text = `${reply}\n@@REVIEW@@\n${JSON.stringify({ mood: 'relieved', forgive, review: { fixed: '', mistakes: [] } })}`;
    return new Response(`data: ${JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text }] }, finishReason: 'STOP' }] })}\r\n\r\n`, { status: 200, headers: { 'content-type': 'text/event-stream' } });
  };
  async function load() {
    vi.resetModules();
    const config = await import('../ai/config');
    const send = await import('./send');
    const store = await import('./store');
    config.saveAiConfig({ v: 1, providers: [config.createProviderConfig('gemini', { id: 'gemini', apiKey: GEMINI_KEY })], defaultTextProvider: 'gemini', defaultTtsProvider: 'gemini' });
    return { send, store };
  }

  it('one request each: a lazy sorry is not enough even if the model says yes, a real one is', async () => {
    const { send, store } = await load();
    const calls = mockFetch(() => answer('yes'));
    const upset = { strength: 3, since: Date.now() - 1000 };
    const lazy = await send.sendChatMessage(ctx, 'sorry', { upset });
    expect(lazy.mend).toBe('soft');
    const real = await send.sendChatMessage(ctx, "I'm sorry I left you waiting in the rain, that was not okay", { upset });
    expect(real.mend).toBe('ok');
    expect((await send.sendChatMessage(ctx, 'thanks')).mend).toBeNull();
    expect(calls).toHaveLength(3);
    expect(store.loadChatThreads().threads.cafe.msgs).toHaveLength(6);
  });

  it('an answer of several lines is several texts, the face on the last', async () => {
    const { send, store } = await load();
    mockFetch(() => answer('no', 'Hey!\nWhere have you been?'));
    const r = await send.sendChatMessage(ctx, 'hi');
    expect(r.parts.map((p) => p.text)).toEqual(['Hey!', 'Where have you been?']);
    expect(store.loadChatThreads().threads.cafe.msgs.map((m) => m.mood)).toEqual([undefined, undefined, 'relieved']);
  });
});

describe('what the learner can say in person (data/townMakeUp)', () => {
  it('every set has one of each kind, short enough to read, with its meaning', () => {
    for (const sets of Object.values(MAKE_UP)) {
      expect(sets.length).toBeGreaterThan(0);
      for (const s of sets) {
        expect(s.map((o) => o.kind).sort()).toEqual(['blame', 'lazy', 'right']);
        for (const o of s) {
          expect(o.text.split(' ').length).toBeLessThanOrEqual(20);
          expect(o.vi).toBeTruthy();
        }
      }
    }
  });
});

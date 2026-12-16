import { describe, expect, it } from 'vitest';
import { upsetOf } from '../town/affection';
import { emptyTownLife, withStep } from '../town/life';
import { TEXT_UPSET_MS, textUpset } from './upset';
import type { ChatMood, ChatMsg, ChatThreads } from './types';
import { emptyThreads, withMessages } from './threads';

const NOW = new Date(2026, 11, 16, 21).getTime();
/** Their replies, oldest first, a minute apart, the last `ago` before now. */
const texts = (moods: readonly ChatMood[], ago = 60_000): ChatThreads =>
  withMessages(emptyThreads(), 'park', moods.map((mood, i): ChatMsg => ({ id: `m${i}`, at: NOW - ago - (moods.length - 1 - i) * 60_000, from: 'them', text: 'x', mood })));

describe('angry over the texts (owner: "đang cãi nhau mà vẫn nói chuyện bình thường thì có ổn không")', () => {
  it('a sulking reply, or two hurt ones, and they will not chat; one sad reply may be for the learner', () => {
    expect(textUpset(texts(['happy', 'pout']), 'park', NOW)).toBe(true);
    expect(textUpset(texts(['sad', 'neutral', 'sad']), 'park', NOW)).toBe(true);
    expect(textUpset(texts(['happy', 'sad']), 'park', NOW)).toBe(false);
    expect(textUpset(texts(['pout']), 'cafe', NOW)).toBe(false);
    expect(textUpset(emptyThreads(), 'park', NOW)).toBe(false);
  });

  it('over once they text warmly again, after a few plain replies, or with time', () => {
    expect(textUpset(texts(['pout', 'pout', 'moved']), 'park', NOW)).toBe(false);
    expect(textUpset(texts(['pout', 'neutral', 'neutral', 'thinking']), 'park', NOW)).toBe(false);
    expect(textUpset(texts(['pout', 'neutral']), 'park', NOW)).toBe(true);
    expect(textUpset(texts(['pout'], TEXT_UPSET_MS + 1), 'park', NOW)).toBe(false);
  });

  it('counts for anybody; a partner with nothing wrong chats as ever', () => {
    const life = withStep(emptyTownLife(), 'park', 'dating', NOW - 86_400_000);
    expect(upsetOf(life, 'park', NOW, null, false)).toBeNull();
    expect(upsetOf(life, 'park', NOW, null, true)).toBe('texts');
    expect(upsetOf(emptyTownLife(), 'phone', NOW, null, true)).toBe('texts');
  });
});

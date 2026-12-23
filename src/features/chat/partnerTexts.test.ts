// A due text of the partner's own waits while the thread is busy (the learner just wrote, or her last message is
// fresh) and comes once it is not; it is never dropped for that (owner 2026-12-15: "lily lúc nào chẳng nhắn cuối cùng").
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ChatMsg } from '../../core/chat/types';

const state = vi.hoisted(() => ({ schedule: {} as Record<string, number>, msgs: [] as ChatMsg[], written: 0, now: 0 }));

vi.mock('../../core/town/gameClock', () => ({ gameNow: () => state.now }));
vi.mock('./access', () => ({ chatPartners: () => ['lily'], chatExes: () => [] }));
vi.mock('../../core/town/moodStore', () => ({ moodNow: () => ({ mood: 'calm', strength: 0, why: null, since: 0, face: 'neutral', decline: null }) }));
vi.mock('./context', () => ({ buildChatContext: () => ({ who: 'lily' }) }));
vi.mock('../../core/chat/store', () => ({
  loadChatThreads: () => ({ threads: { lily: { msgs: state.msgs, cleared: 0 } } }),
  appendMessages: (_who: string, m: ChatMsg[]) => state.msgs.push(...m),
}));
vi.mock('../../core/chat/threads', async (orig) => ({ ...(await orig<typeof import('../../core/chat/threads')>()), threadOf: (t: { threads: Record<string, unknown> }, who: string) => t.threads[who] }));
vi.mock('../../core/chat/partnerText', async (orig) => {
  const real = await orig<typeof import('../../core/chat/partnerText')>();
  return {
    ...real,
    loadPartnerSchedule: () => state.schedule,
    setPartnerNext: (who: string, at: number) => (state.schedule = { ...state.schedule, [who]: at }),
    markPartnerWrote: (who: string, at: number) => (state.schedule = { ...state.schedule, [`${who}#wrote`]: at }),
    writePartnerText: async () => {
      state.written++;
      return { id: 'x', at: state.now, from: 'them', text: 'hey' } as ChatMsg;
    },
  };
});

const MIN = 60_000;

beforeEach(() => {
  state.now = 1_800_000_000_000;
  state.schedule = { lily: state.now - 1, 'lily#wrote': 1 };
  state.msgs = [];
  state.written = 0;
  vi.spyOn(Date, 'now').mockImplementation(() => state.now);
});

describe('a due text and a busy thread', () => {
  it('waits while her reply is fresh, keeps its due time, and comes a few minutes later', async () => {
    const { sendDuePartnerTexts } = await import('./partnerTexts');
    state.msgs = [
      { id: 'a', at: state.now - 2 * MIN, from: 'me', text: 'bye' },
      { id: 'b', at: state.now - 2 * MIN + 1, from: 'them', text: 'bye!' },
    ];
    const due = state.schedule.lily;
    expect(await sendDuePartnerTexts({} as never, {} as never, state.now)).toHaveLength(0);
    expect(state.written).toBe(0);
    expect(state.schedule.lily).toBe(due);
    state.now += 10 * MIN;
    expect(await sendDuePartnerTexts({} as never, {} as never, state.now)).toHaveLength(1);
    expect(state.written).toBe(1);
    expect(state.schedule.lily).toBeGreaterThan(state.now);
  });
});

describe('a thread whose newest messages are placed after those of a machine whose clock is ahead', () => {
  it('the text comes when it is due by when they were said, as the dot says', async () => {
    const { sendDuePartnerTexts } = await import('./partnerTexts');
    const { lastWrote, threadBusy } = await import('../../core/chat/partnerText');
    const ahead = state.now + 60 * MIN;
    state.msgs = [
      { id: 'a', at: ahead, from: 'them', text: 'Hi' },
      { id: 'b', at: ahead + 1, said: state.now, from: 'me', text: 'bye' },
      { id: 'c', at: ahead + 2, said: state.now + 1, from: 'them', text: 'bye!' },
    ];
    for (const [m, n] of [[2, 0], [12, 1]] as const) {
      state.now = ahead - 60 * MIN + m * MIN;
      expect(threadBusy(lastWrote(state.msgs, state.now), state.now), String(m)).toBe(!n);
      expect(await sendDuePartnerTexts({} as never, {} as never, state.now), String(m)).toHaveLength(n);
    }
  });
});

describe('while the learner talks with somebody face to face (docs/chat.md §16)', () => {
  it('nobody texts, whoever the talk is with; the due time stays, and the text comes once it is over', async () => {
    const { faceTalk, partnerTextsDue, sendDuePartnerTexts } = await import('./partnerTexts');
    const over = faceTalk('tess');
    const due = state.schedule.lily;
    expect(partnerTextsDue({} as never, state.now)).toBe(false);
    expect(await sendDuePartnerTexts({} as never, {} as never, state.now)).toHaveLength(0);
    expect(state.written).toBe(0);
    expect(state.schedule.lily).toBe(due);
    over();
    over();
    expect(await sendDuePartnerTexts({} as never, {} as never, state.now)).toHaveLength(1);
  });

  it('the one just talked with waits as after a chat', async () => {
    const { faceTalk, sendDuePartnerTexts } = await import('./partnerTexts');
    faceTalk('lily')();
    state.now += 1000;
    expect(await sendDuePartnerTexts({} as never, {} as never, state.now)).toHaveLength(0);
    state.now += 10 * MIN;
    expect(await sendDuePartnerTexts({} as never, {} as never, state.now)).toHaveLength(1);
  });
});

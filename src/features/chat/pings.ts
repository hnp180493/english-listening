// The signs of "Nhắn tin" (docs/chat.md §12): whose turn it is to text first (a partner whose time has come on this
// browser: core/chat/partnerText, no AI call until Nhắn tin opens) and whose messages are not opened yet
// (core/chat/pings). Read again every few seconds (the game clock moves) and on every new message.

import { useEffect, useMemo, useRef, useState } from 'react';
import { loadPartnerSchedule, threadBusy, waitsForReply } from '../../core/chat/partnerText';
import { unreadCount } from '../../core/chat/pings';
import { useChatThreads } from '../../core/chat/store';
import { saidAt, threadOf } from '../../core/chat/threads';
import type { ChatThreads } from '../../core/chat/types';
import { gameNow } from '../../core/town/gameClock';
import type { TownLife } from '../../core/town/life';
import type { TownProgress } from '../../core/town/progress';
import { chatExes, chatPartners, chatPeople } from './access';
import { dueByMood, partnerTextsDue, sendDuePartnerTexts } from './partnerTexts';

export interface ChatPings {
  /** Partners whose turn it is to text first (written when Nhắn tin opens). */
  due: readonly string[];
  /** People with messages not opened yet on this browser. */
  unread: readonly string[];
}

export const NO_PINGS: ChatPings = { due: [], unread: [] };

export function anyPing(p: ChatPings): boolean {
  return p.due.length + p.unread.length > 0;
}

/**
 * When each side last wrote in the thread with `who`. A due text WAITS while the thread is busy (features/chat/partnerTexts):
 * it is no sign then, or the dot stayed on through a whole conversation with nothing new (owner 2026-12-16: "không còn
 * gì mới mà sao nó hiện dot miết vậy").
 */
function lastWrote(threads: ChatThreads, who: string): { me?: number; them?: number } {
  const msgs = threadOf(threads, who).msgs;
  const lastOf = (from: 'me' | 'them') => msgs.filter((m) => m.from === from).map(saidAt).pop();
  return { me: lastOf('me'), them: lastOf('them') };
}

/** The signs now; `on` false (no AI key: Nhắn tin is hidden) gives none. */
export function useChatPings(progress: TownProgress, life: TownLife, on: boolean): ChatPings {
  const threads = useChatThreads();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!on) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 5000);
    return () => window.clearInterval(id);
  }, [on]);
  return useMemo(() => {
    if (!on) return NO_PINGS;
    const now = Date.now();
    const game = gameNow(now);
    const schedule = loadPartnerSchedule();
    // the same gate the writer has (partnerTexts dueByMood): an upset partner stays silent, so their turn is no sign
    // (owner 2026-12-18: "không còn tin nhắn gì mà nó cứ hiện dot vậy?" — Lily jealous, Emma angry, the dot never left)
    const due = [...chatPartners(life, now), ...chatExes(life, now)].filter((who) => dueByMood(schedule, who, game, now) && !threadBusy(lastWrote(threads, who), now) && !waitsForReply(threadOf(threads, who).msgs));
    const unread = chatPeople(progress, life, now).filter((who) => unreadCount(threads, who, now) > 0);
    return { due, unread };
    // (tick: the game clock moves on)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, progress, life, threads, tick]);
}

/**
 * While the learner is in the town with the page in front of them: every few seconds, when a partner's own text has
 * come due, it is written (one request: features/chat/partnerTexts) and `onText` tells the page (a toast). Never with
 * the page hidden, never without a key; nothing else ever calls the AI by itself.
 */
export function usePartnerTextRunner(progress: TownProgress, life: TownLife, on: boolean, onText: (who: string, text: string) => void): void {
  const latest = useRef({ progress, life, onText });
  useEffect(() => {
    latest.current = { progress, life, onText };
  });
  useEffect(() => {
    if (!on) return;
    const tick = () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      const { progress: p, life: l } = latest.current;
      const now = Date.now();
      if (!partnerTextsDue(l, now)) return;
      void sendDuePartnerTexts(p, l, now).then((written) => {
        for (const w of written) latest.current.onText(w.who, w.msg.text);
      });
    };
    const first = window.setTimeout(tick, 3000);
    const id = window.setInterval(tick, 10_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [on]);
}

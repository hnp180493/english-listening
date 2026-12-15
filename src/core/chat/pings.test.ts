// Nhắn tin's unread signs (docs/chat.md §12): kept on this browser; what was said before they began is not "new".
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isDeviceLocalKey, KEYS } from '../storage';
import { markThreadSeen, unreadCount } from './pings';
import { emptyThreads, withMessages } from './threads';
import type { ChatMsg } from './types';

const msg = (id: string, at: number, from: 'me' | 'them'): ChatMsg => ({ id, at, from, text: 'Hi' });

beforeEach(() => {
  const map = new Map<string, string>();
  vi.stubGlobal('window', {
    localStorage: { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v), removeItem: (k: string) => void map.delete(k) },
    addEventListener: () => {},
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('unread', () => {
  it('their messages after the thread was last open here; old ones never count; mine never count', () => {
    let t = withMessages(emptyThreads(), 'park', [msg('a-1', 100, 'them')]);
    // the signs begin at 1000: the message of 100 is old
    expect(unreadCount(t, 'park', 1000)).toBe(0);
    t = withMessages(t, 'park', [msg('a-2', 2000, 'them'), msg('a-3', 2100, 'me'), msg('a-4', 2200, 'them')]);
    expect(unreadCount(t, 'park', 3000)).toBe(2);
    markThreadSeen('park', 2200);
    expect(unreadCount(t, 'park', 3000)).toBe(0);
    t = withMessages(t, 'park', [msg('a-5', 4000, 'them')]);
    expect(unreadCount(t, 'park', 5000)).toBe(1);
    expect(isDeviceLocalKey(KEYS.chatSeen)).toBe(true);
  });
});

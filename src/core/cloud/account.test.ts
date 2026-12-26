import { describe, expect, it } from 'vitest';
import { accountView, initialOf, syncedLine, type AccountInput } from './account';
import type { CloudStatus } from './cloudController';

const NOW = new Date(2026, 10, 29, 15, 30).getTime();
const USER = { id: '00000000-0000-4000-8000-000000000001', email: 'ban@example.com', name: 'Bạn Thử' };

function view(status: CloudStatus, over: Partial<AccountInput> = {}, state: Partial<AccountInput['state']> = {}) {
  return accountView({
    configured: true,
    admin: false,
    now: NOW,
    ...over,
    state: { status, user: status === 'signed-out' || status === 'off' ? null : USER, lastSyncAt: NOW - 5 * 60_000, awaitingCode: false, ...state },
  });
}

describe('initialOf', () => {
  it('takes the first letter of the name, else of the email', () => {
    expect(initialOf('Bạn Thử', 'ban@example.com')).toBe('B');
    expect(initialOf(null, 'ban@example.com')).toBe('B');
    expect(initialOf('  ơn', null)).toBe('Ơ');
    expect(initialOf('', '')).toBe('?');
    expect(initialOf('@@', null)).toBe('?');
  });
});

describe('syncedLine', () => {
  it('says the time today and the date another day', () => {
    expect(syncedLine(new Date(2026, 10, 29, 9, 5).getTime(), NOW)).toBe('Đã đồng bộ lúc 09:05');
    expect(syncedLine(new Date(2026, 10, 28, 23, 59).getTime(), NOW)).toBe('Đã đồng bộ 28/11');
    expect(syncedLine(null, NOW)).toBe('Chưa đồng bộ lần nào');
  });
});

describe('accountView', () => {
  it('is hidden in a build without a project, and when the sync is off', () => {
    expect(view('signed-out', { configured: false }).kind).toBe('hidden');
    expect(view('off').kind).toBe('hidden');
  });

  it('in the admin sandbox says it is not synced and offers no sign-in', () => {
    const v = view('off', { admin: true });
    expect(v.kind).toBe('admin');
    expect(v.canSignIn).toBe(false);
    expect(v.line).toMatch(/không đồng bộ/);
    // a build without a project shows nothing, admin or not
    expect(view('off', { admin: true, configured: false }).kind).toBe('hidden');
  });

  it('signed out: an invitation, no dot, the state in the accessible name', () => {
    const v = view('signed-out');
    expect(v).toMatchObject({ kind: 'signed-out', title: 'Đăng nhập', canSignIn: true, dot: null, initial: null });
    expect(v.aria).toBe('Tài khoản: chưa đăng nhập');
  });

  it('a sign-in under way cannot be started again', () => {
    expect(view('signing-in')).toMatchObject({ kind: 'signing-in', canSignIn: false, dot: 'busy' });
    expect(view('signed-out', { starting: true })).toMatchObject({ kind: 'signing-in', canSignIn: false });
  });

  it('portable file waiting for the code points to Cài đặt', () => {
    expect(view('signed-out', {}, { awaitingCode: true })).toMatchObject({ kind: 'awaiting-code', canSignIn: false });
  });

  it('expired: asks to sign in again, with a warning, in words other than the banner\'s', () => {
    const v = view('expired');
    expect(v).toMatchObject({ kind: 'expired', canSignIn: true, dot: 'warn' });
    expect(v.line).not.toMatch(/hết hạn/);
  });

  it('signed in: the name, the email, an initial and the sync\'s state', () => {
    const v = view('synced');
    expect(v).toMatchObject({ kind: 'signed-in', title: 'Bạn Thử', email: 'ban@example.com', initial: 'B', line: 'Đã đồng bộ lúc 15:25' });
    expect(v.aria).toBe('Tài khoản: đã đăng nhập');
    expect(view('synced', {}, { user: { ...USER, name: null } }).title).toBe('ban@example.com');
    expect(view('synced', {}, { user: { ...USER, name: null, email: null } }).title).toBe('Tài khoản Google');
  });

  it('every signed-in state has its own line for the panel; the box on every page speaks up only when the sync failed', () => {
    const states: CloudStatus[] = ['checking', 'synced', 'pending', 'syncing', 'remote-newer', 'offline', 'error'];
    for (const s of states) {
      const v = view(s);
      expect(v.kind, s).toBe('signed-in');
      expect(v.line.length, s).toBeGreaterThan(0);
      const quiet = s !== 'error';
      expect([v.rowLine, v.dot], s).toEqual(quiet ? [null, null] : ['Lỗi đồng bộ', 'warn']);
      expect(v.aria === view('synced').aria, s).toBe(quiet);
    }
    expect(view('signed-out').rowLine).toBe('Để đồng bộ giữa các máy');
    expect(view('expired').rowLine).toBe('Đồng bộ đang dừng');
    expect(view('syncing').line).toBe('Đang đồng bộ…');
    expect(view('offline').line).toBe('Mất mạng, sẽ tự thử lại');
  });

  it('never puts the email in the accessible name or the line', () => {
    for (const s of ['synced', 'syncing', 'error', 'offline'] as CloudStatus[]) {
      const v = view(s);
      expect(v.aria).not.toContain('@');
      expect(v.line).not.toContain('@');
    }
  });
});

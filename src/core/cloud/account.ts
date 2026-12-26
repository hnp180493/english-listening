// What the shell's account box shows (components/AccountBox.tsx): who is signed in and how the sync stands, in one
// short line, from the account sync's state (cloudController.ts). Pure: the state and the clock come in, labels go out.
// Owner, 2026-11-29: "hiện tại không thể nào biết được đã login chưa, ai đời lại giấu ở cài đặt".

import type { CloudState } from './cloudController';
import { asIs, getLang, tl, tr } from '../../i18n';

export type AccountKind =
  | 'hidden' // this build has no project: the box does not exist
  | 'admin' // the admin sandbox: never synced, no sign-in offered
  | 'signed-out'
  | 'signing-in' // the redirect is under way, or the code exchange after it
  | 'awaiting-code' // portable file: the code from the web app is still to be pasted (Cài đặt → Tài khoản)
  | 'expired'
  | 'signed-in';

/** The small dot on the avatar: a sign-in under way, or a warning when the learner has to act. Never a sync that works. */
export type AccountDot = 'busy' | 'warn' | null;

export interface AccountView {
  kind: AccountKind;
  /** What the box's first line says: the name, else the email, else a plain label. */
  title: string;
  /** The account's email, shown in the panel (the learner's own text). */
  email: string | null;
  /** One letter for the round avatar (signed in only). */
  initial: string | null;
  /** The sync's state now, in words: for the panel, which the learner opens. */
  line: string;
  /**
   * What the box always on screen says under the title. Null while the sync looks after itself (owner, 2026-12-26: "bỏ cái
   * sync đi giùm cái, gây mất tập trung quá": the line changed with every answer); a failed sync still says so.
   */
  rowLine: string | null;
  dot: AccountDot;
  /** The trigger's accessible name: "Tài khoản: …". */
  aria: string;
  /** The panel may offer "Đăng nhập bằng Google" (in the portable file it leads to Cài đặt → Tài khoản instead). */
  canSignIn: boolean;
}

export interface AccountInput {
  /** The build has a project configured (true in the admin sandbox too: the sandbox only turns it off). */
  configured: boolean;
  admin: boolean;
  state: Pick<CloudState, 'status' | 'user' | 'lastSyncAt' | 'awaitingCode'>;
  /** A sign-in was clicked on this page and the browser is on its way to Google. */
  starting?: boolean;
  now: number;
}

/** The first letter of the name or the email, upper case ("?" when there is neither). */
export function initialOf(name: string | null | undefined, email: string | null | undefined): string {
  for (const s of [name, email]) {
    const ch = Array.from((s ?? '').trim())[0];
    if (ch && /\p{L}|\p{N}/u.test(ch)) return ch.toLocaleUpperCase();
  }
  return '?';
}

function two(n: number): string {
  return String(n).padStart(2, '0');
}

/** "Đã đồng bộ lúc 14:05" today, "Đã đồng bộ 28/11" another day; "Chưa đồng bộ lần nào" before the first. */
export function syncedLine(at: number | null, now: number): string {
  if (!at) return 'Chưa đồng bộ lần nào';
  const d = new Date(at);
  const n = new Date(now);
  const time = `${two(d.getHours())}:${two(d.getMinutes())}`;
  if (d.toDateString() === n.toDateString()) return tl`Đã đồng bộ lúc ${time}`;
  const day = getLang() === 'en' ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : `${d.getDate()}/${d.getMonth() + 1}`;
  return tl`Đã đồng bộ ${day}`;
}

/** The sync's state in a few words (signed in). */
function signedInLine(state: AccountInput['state'], now: number): string {
  switch (state.status) {
    case 'checking':
    case 'syncing':
      return 'Đang đồng bộ…';
    case 'pending':
      return 'Có thay đổi, sắp ghi…';
    case 'remote-newer':
      return 'Có dữ liệu mới, cần tải lại';
    case 'offline':
      return 'Mất mạng, sẽ tự thử lại';
    case 'error':
      return 'Lỗi đồng bộ';
    default:
      return syncedLine(state.lastSyncAt, now);
  }
}

export function accountView(input: AccountInput): AccountView {
  const view = viewOf(input);
  // signed in, only a failed sync is worth a word on every page; the other kinds say what to do next
  return { ...view, rowLine: view.kind === 'signed-in' && view.dot !== 'warn' ? null : view.line };
}

function viewOf({ configured, admin, state, starting = false, now }: AccountInput): Omit<AccountView, 'rowLine'> {
  const base = { email: null, initial: null, canSignIn: false } as const;
  if (!configured) return { ...base, kind: 'hidden', title: '', line: '', dot: null, aria: '' };
  if (admin) {
    return { ...base, kind: 'admin', title: 'Chế độ admin', line: 'Dữ liệu thử, không đồng bộ', dot: null, aria: 'Tài khoản: chế độ admin, dữ liệu thử, không đồng bộ' };
  }
  if (state.status === 'off') return { ...base, kind: 'hidden', title: '', line: '', dot: null, aria: '' };
  if (starting || state.status === 'signing-in') {
    return { ...base, kind: 'signing-in', title: 'Đang đăng nhập…', line: 'Đang mở trang đăng nhập Google', dot: 'busy', aria: 'Tài khoản: đang đăng nhập' };
  }
  if (state.status === 'expired') {
    return { ...base, kind: 'expired', title: 'Cần đăng nhập lại', line: 'Đồng bộ đang dừng', dot: 'warn', aria: 'Tài khoản: phiên đã hết hạn, cần đăng nhập lại', canSignIn: true };
  }
  if (!state.user || state.status === 'signed-out') {
    if (state.awaitingCode) {
      return { ...base, kind: 'awaiting-code', title: 'Đang chờ mã đăng nhập', line: 'Dán mã trong Cài đặt', dot: 'busy', aria: 'Tài khoản: đang chờ mã đăng nhập' };
    }
    return { ...base, kind: 'signed-out', title: 'Đăng nhập', line: 'Để đồng bộ giữa các máy', dot: null, aria: 'Tài khoản: chưa đăng nhập', canSignIn: true };
  }
  const { user } = state;
  const title = user.name ?? user.email ?? 'Tài khoản Google';
  const line = signedInLine(state, now);
  const failed = state.status === 'error';
  return {
    kind: 'signed-in',
    title,
    email: user.email,
    initial: initialOf(user.name, user.email),
    line,
    dot: failed ? 'warn' : null,
    aria: failed ? tl`Tài khoản: đã đăng nhập, ${asIs(tr(line))}` : 'Tài khoản: đã đăng nhập',
    canSignIn: false,
  };
}

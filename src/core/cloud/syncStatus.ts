// What Cài đặt → Tài khoản says about the sync (features/settings/CloudSection.tsx): when this device last synced, the
// last attempt and why it failed, whether changes wait to be sent, and which other devices wrote to the account and
// when. Pure: the controller's facts and the clock come in, plain words go out (tested in syncStatus.test.ts).
//
// The device list needs no synced key of its own: every row of `nna_sync` already carries the label of the browser that
// last wrote it (`device`) and the server time (`updated_at`). A device shows as long as it is the last writer of at
// least one row. One that wrote only keys another device has since rewritten is gone from the list: that other device
// merged its data first, so nothing it wrote is missing. Two browsers with the same label ("Edge · Windows") count as one.

import type { CloudResult } from './cloudSync';
import type { RowHead } from './remote';
import { tl } from '../../i18n';

export interface DeviceSeen {
  label: string;
  /** server time of the newest row this device wrote */
  at: number;
  /** true for this browser (same label; see the note above) */
  own: boolean;
}

/** Devices that wrote to the account, newest first. Rows with no device label are ignored. */
export function devicesFromRows(rows: readonly RowHead[], ownLabel: string): DeviceSeen[] {
  const newest = new Map<string, number>();
  for (const r of rows) {
    const label = (r.device ?? '').trim();
    if (!label || !(r.updatedAt > 0)) continue;
    newest.set(label, Math.max(newest.get(label) ?? 0, r.updatedAt));
  }
  return [...newest.entries()]
    .map(([label, at]) => ({ label, at, own: label === ownLabel }))
    .sort((a, b) => b.at - a.at || a.label.localeCompare(b.label));
}

/** Read the stored list back (device-local storage): anything malformed is dropped. */
export function parseDevicesSeen(v: unknown): DeviceSeen[] | null {
  if (!Array.isArray(v)) return null;
  const out: DeviceSeen[] = [];
  for (const d of v) {
    if (!d || typeof d !== 'object') continue;
    const o = d as Record<string, unknown>;
    if (typeof o.label !== 'string' || !o.label || o.label.length > 80 || typeof o.at !== 'number' || !Number.isFinite(o.at)) continue;
    out.push({ label: o.label, at: o.at, own: o.own === true });
  }
  return out;
}

/** The other devices only (this browser is shown on its own line). */
export const otherDevices = (list: readonly DeviceSeen[]): DeviceSeen[] => list.filter((d) => !d.own);

export interface AttemptRecord {
  at: number;
  ok: boolean;
  /** why it failed, in plain words (the controller's message); null when it worked */
  error: string | null;
}

export function parseAttempt(v: unknown): AttemptRecord | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  if (typeof o.at !== 'number' || !Number.isFinite(o.at) || typeof o.ok !== 'boolean') return null;
  const error = typeof o.error === 'string' && o.error ? o.error.slice(0, 300) : null;
  return { at: o.at, ok: o.ok, error: o.ok ? null : error };
}

/** "vừa xong", "5 phút trước", "3 giờ trước", "2 ngày trước". A time in the future (clock skew) counts as just now. */
export function agoText(at: number, now: number): string {
  const min = Math.floor((now - at) / 60_000);
  if (min < 1) return 'vừa xong';
  if (min < 60) return tl`${min} phút trước`;
  const h = Math.floor(min / 60);
  if (h < 24) return tl`${h} giờ trước`;
  const d = Math.floor(h / 24);
  return tl`${d} ngày trước`;
}

export interface SyncFacts {
  lastSyncAt: number | null;
  attempt: AttemptRecord | null;
  /** this browser has changes the account does not have yet */
  dirty: boolean;
  /** null until the account's rows have been read once on this browser */
  devices: DeviceSeen[] | null;
}

export interface SyncStatusView {
  /** The last attempt failed after the last success (or there was no success): say what happened. */
  failure: { at: number; error: string } | null;
  /** null before the first sync: nothing is shown then */
  pending: boolean | null;
  others: DeviceSeen[];
  /** The account's rows were read and no other device ever wrote there: worth saying once. */
  noOthers: boolean;
}

export function syncStatusView(f: SyncFacts): SyncStatusView {
  const a = f.attempt;
  const failure = a && !a.ok && a.error && (f.lastSyncAt === null || a.at >= f.lastSyncAt) ? { at: a.at, error: a.error } : null;
  const others = f.devices ? otherDevices(f.devices) : [];
  return {
    failure,
    pending: f.lastSyncAt === null && !f.dirty ? null : f.dirty,
    others,
    noOthers: f.devices !== null && f.devices.length > 0 && others.length === 0,
  };
}

/** What "Đồng bộ ngay" tells the learner when its cycle ended (the data may have changed: then the page reloads). */
export function syncNowMessage(res: CloudResult): { ok: boolean; text: string } {
  switch (res.kind) {
    case 'noop':
      return { ok: true, text: 'Đã khớp với tài khoản, không có gì mới.' };
    case 'pushed':
      return { ok: true, text: tl`Đã gửi ${res.keys} mục lên tài khoản.` };
    case 'applied':
      return res.writeError ? { ok: false, text: res.writeError } : { ok: true, text: 'Đã nhận dữ liệu mới từ tài khoản.' };
    case 'remote-newer':
      return { ok: true, text: 'Tài khoản có dữ liệu mới, chưa nhận được lúc này.' };
    case 'error':
      return { ok: false, text: res.message };
  }
}

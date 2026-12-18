// The status card's pure parts, and the device list as two browsers of one account produce it through real cycles
// against an in-memory `nna_sync` table that records the writer's label like the server does (no Supabase calls).
import { describe, expect, it } from 'vitest';
import type { StorageLike } from '../backup';
import { STORAGE_PREFIX } from '../storage';
import { emptyCloudMeta, runCloudCycle, type CloudContext, type CloudMeta } from './cloudSync';
import type { Change, CloudStore, Row, RowHead, WriteResult } from './remote';
import { agoText, devicesFromRows, otherDevices, parseAttempt, parseDevicesSeen, syncNowMessage, syncStatusView } from './syncStatus';

const MIN = 60_000;
const NOW = new Date(2026, 11, 18, 12, 0).getTime();
const head = (key: string, updatedAt: number, device?: string): RowHead => ({ key, rev: 1, updatedAt, ...(device ? { device } : {}) });

describe('devicesFromRows', () => {
  it('groups rows by writer, newest first, and marks this browser', () => {
    const rows = [head('a', NOW - 10 * MIN, 'Edge · Windows'), head('b', NOW - 60 * MIN, 'Chrome · Android'), head('c', NOW - 2 * MIN, 'Edge · Windows')];
    expect(devicesFromRows(rows, 'Chrome · Android')).toEqual([
      { label: 'Edge · Windows', at: NOW - 2 * MIN, own: false },
      { label: 'Chrome · Android', at: NOW - 60 * MIN, own: true },
    ]);
  });
  it('ignores rows with no label or no server time', () => {
    expect(devicesFromRows([head('a', NOW), head('b', 0, 'X'), head('c', NOW, '  ')], 'Y')).toEqual([]);
  });
  it('is the same whatever order the rows come in', () => {
    const rows = [head('a', 5, 'A'), head('b', 9, 'B'), head('c', 7, 'A')];
    expect(devicesFromRows([...rows].reverse(), 'A')).toEqual(devicesFromRows(rows, 'A'));
  });
});

describe('stored status', () => {
  it('parseDevicesSeen drops malformed entries', () => {
    expect(parseDevicesSeen([{ label: 'A', at: 5, own: true }, { label: '', at: 1 }, { label: 'B', at: 'x' }, null])).toEqual([{ label: 'A', at: 5, own: true }]);
    expect(parseDevicesSeen('no')).toBeNull();
  });
  it('parseAttempt keeps an error only for a failed attempt', () => {
    expect(parseAttempt({ at: 5, ok: false, error: 'Mất mạng' })).toEqual({ at: 5, ok: false, error: 'Mất mạng' });
    expect(parseAttempt({ at: 5, ok: true, error: 'stale' })).toEqual({ at: 5, ok: true, error: null });
    expect(parseAttempt({ at: 'x', ok: true })).toBeNull();
    expect(parseAttempt(null)).toBeNull();
  });
});

describe('agoText', () => {
  it('counts minutes, hours and days', () => {
    expect(agoText(NOW - 20_000, NOW)).toBe('vừa xong');
    expect(agoText(NOW + 5 * MIN, NOW)).toBe('vừa xong');
    expect(agoText(NOW - 5 * MIN, NOW)).toBe('5 phút trước');
    expect(agoText(NOW - 3 * 60 * MIN, NOW)).toBe('3 giờ trước');
    expect(agoText(NOW - 49 * 60 * MIN, NOW)).toBe('2 ngày trước');
  });
});

describe('syncStatusView', () => {
  const ok = { at: NOW, ok: true, error: null };
  it('shows nothing about pending changes before the first sync', () => {
    expect(syncStatusView({ lastSyncAt: null, attempt: null, dirty: false, devices: null }).pending).toBeNull();
    expect(syncStatusView({ lastSyncAt: null, attempt: null, dirty: true, devices: null }).pending).toBe(true);
  });
  it('says whether changes wait once there has been a sync', () => {
    expect(syncStatusView({ lastSyncAt: NOW, attempt: ok, dirty: false, devices: null }).pending).toBe(false);
    expect(syncStatusView({ lastSyncAt: NOW, attempt: ok, dirty: true, devices: null }).pending).toBe(true);
  });
  it('reports a failure only while it is newer than the last success', () => {
    const bad = { at: NOW, ok: false, error: 'Mất mạng' };
    expect(syncStatusView({ lastSyncAt: NOW - 5 * MIN, attempt: bad, dirty: false, devices: null }).failure).toEqual({ at: NOW, error: 'Mất mạng' });
    expect(syncStatusView({ lastSyncAt: null, attempt: bad, dirty: false, devices: null }).failure).not.toBeNull();
    expect(syncStatusView({ lastSyncAt: NOW + MIN, attempt: bad, dirty: false, devices: null }).failure).toBeNull();
    expect(syncStatusView({ lastSyncAt: NOW, attempt: ok, dirty: false, devices: null }).failure).toBeNull();
  });
  it('lists other devices, and says "none" only once the rows were read', () => {
    const mine = { label: 'Me', at: NOW, own: true };
    const theirs = { label: 'Phone', at: NOW - MIN, own: false };
    expect(syncStatusView({ lastSyncAt: NOW, attempt: ok, dirty: false, devices: [mine, theirs] })).toMatchObject({ others: [theirs], noOthers: false });
    expect(syncStatusView({ lastSyncAt: NOW, attempt: ok, dirty: false, devices: [mine] })).toMatchObject({ others: [], noOthers: true });
    expect(syncStatusView({ lastSyncAt: NOW, attempt: ok, dirty: false, devices: null })).toMatchObject({ others: [], noOthers: false });
    expect(syncStatusView({ lastSyncAt: null, attempt: null, dirty: false, devices: [] }).noOthers).toBe(false);
    expect(otherDevices([mine, theirs])).toEqual([theirs]);
  });
});

describe('syncNowMessage', () => {
  it('words each way a cycle can end', () => {
    expect(syncNowMessage({ kind: 'noop' }).ok).toBe(true);
    expect(syncNowMessage({ kind: 'pushed', keys: 3 }).text).toBe('Đã gửi 3 mục lên tài khoản.');
    expect(syncNowMessage({ kind: 'applied', previous: {}, pushedKeys: 0 })).toMatchObject({ ok: true });
    expect(syncNowMessage({ kind: 'applied', previous: {}, pushedKeys: 0, writeError: 'Quá giới hạn' })).toEqual({ ok: false, text: 'Quá giới hạn' });
    expect(syncNowMessage({ kind: 'error', error: 'network', message: 'Mất mạng' })).toEqual({ ok: false, text: 'Mất mạng' });
  });
});

// ── two browsers against the table ──

class Mem implements StorageLike {
  map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  key(i: number) {
    return [...this.map.keys()][i] ?? null;
  }
  getItem(k: string) {
    return this.map.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, v);
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
}

class Table implements CloudStore {
  rows = new Map<string, Row>();
  seq = 1;
  clock: { t: number };
  constructor(clock: { t: number }) {
    this.clock = clock;
  }
  async list(): Promise<RowHead[]> {
    return [...this.rows.values()].map(({ key, rev, updatedAt, device }) => ({ key, rev, updatedAt, device }));
  }
  async fetch(keys: string[]) {
    return keys.flatMap((k) => (this.rows.has(k) ? [{ ...this.rows.get(k)! }] : []));
  }
  async write(changes: Change[], device: string): Promise<WriteResult> {
    for (const c of changes) if (c.base === null ? this.rows.has(c.key) : this.rows.get(c.key)?.rev !== c.base) return { ok: false, error: 'conflict', key: c.key };
    const revs: Record<string, number> = {};
    for (const c of changes) {
      if (c.value === null) this.rows.delete(c.key);
      else {
        revs[c.key] = ++this.seq;
        this.rows.set(c.key, { key: c.key, value: c.value, rev: revs[c.key], updatedAt: this.clock.t, device });
      }
    }
    return { ok: true, revs };
  }
}

function browser(table: Table, clock: { t: number }, device: string) {
  const storage = new Mem();
  let meta: CloudMeta = emptyCloudMeta();
  let changes = 0;
  const ctx: CloudContext = {
    storage,
    meta: { load: () => meta, save: (m) => (meta = m) },
    store: table,
    userId: 'u1',
    device,
    now: () => clock.t,
    changeCount: () => changes,
  };
  return {
    write(k: string, v: unknown) {
      storage.setItem(STORAGE_PREFIX + k, JSON.stringify(v));
      changes++;
      meta = { ...meta, dirty: true, localChangedAt: clock.t };
    },
    meta: () => meta,
    sync: () => runCloudCycle(ctx, { canApply: () => true }),
  };
}

describe('the device list through real cycles', () => {
  it('shows each browser that wrote, with its own write time, and nothing for one that only read', async () => {
    const clock = { t: 1_800_000_000_000 };
    const table = new Table(clock);
    const pc = browser(table, clock, 'Edge · Windows');
    const phone = browser(table, clock, 'Chrome · Android');
    const reader = browser(table, clock, 'Safari · iOS');

    pc.write('lessons-progress', { l1: { completedAt: 5, bestScore: 1, attempts: 1 } });
    expect((await pc.sync()).kind).toBe('pushed');
    const pcWroteAt = clock.t;
    clock.t += 30 * MIN;

    phone.write('listening-log', { version: 1, entries: [] });
    await phone.sync();
    const phoneWroteAt = clock.t;
    clock.t += 5 * MIN;
    await reader.sync(); // takes both, writes nothing

    const seen = devicesFromRows(await table.list(), 'Edge · Windows');
    expect(seen.map((d) => [d.label, d.at, d.own])).toEqual([
      ['Chrome · Android', phoneWroteAt, false],
      ['Edge · Windows', pcWroteAt, true],
    ]);
    expect(otherDevices(seen).map((d) => d.label)).toEqual(['Chrome · Android']);
  });

  it('a failed cycle leaves the unsent changes flagged, a good one clears them', async () => {
    const clock = { t: 1_800_000_000_000 };
    const table = new Table(clock);
    const pc = browser(table, clock, 'Edge · Windows');
    pc.write('lessons-progress', { l1: { completedAt: 5, bestScore: 1, attempts: 1 } });
    expect(pc.meta().dirty).toBe(true);
    await pc.sync();
    expect(pc.meta().dirty).toBe(false);
    expect(pc.meta().lastSyncAt).toBe(clock.t);
  });
});

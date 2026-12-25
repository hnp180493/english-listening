// Account sync (Supabase) between two or three browsers of the same learner, against an in-memory table that keeps
// the server's rules: one global revision sequence, compare-and-swap writes, all or nothing.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearAll, clearAllData, exportBackup, restoreBackup, validateBackup, type StorageLike } from '../backup';
import { updateCustom, type CustomSentence } from '../dictation/custom';
import { parseMemory, withMemoryCleared, withNoteForgotten, withTurnMemory } from '../chat/memory';
import { STORAGE_PREFIX } from '../storage';
import { recordKeyReset, recordTombstone } from '../syncMarkers';
import { emptyTownCafe, parseTownCafe, recordShift, startShift, tierFor, type TownCafe } from '../town/cafe';
import { emptySpeech, pinSpeech, speechAfter } from '../town/difficulty';
import { applyGameResetHere, resetGame } from '../town/gameReset';
import { recordJob, emptyTownJobs, type TownJobs } from '../town/jobProgress';
import { emptyTownLife, withEvent, withProfile, type TownLife } from '../town/life';
import { addEarned, emptyTownProgress, setLook, TOWN_VERSION, updateDaily, type TownProgress } from '../town/progress';
import { emptyCloudMeta, parseCloudMeta, planCycle, runCloudCycle, valueHash, type CloudContext, type CloudMeta } from './cloudSync';
import { CloudError, type Change, type CloudStore, type Row, type WriteResult } from './remote';

const P = STORAGE_PREFIX;
const USER = '11111111-2222-3333-4444-555555555555';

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

/** The `nna_sync` table of one user, with nna_sync_write's rules. */
class Table implements CloudStore {
  rows = new Map<string, Row>();
  seq = 100;
  clock: { t: number };
  /** test hooks */
  beforeWrite: (() => void) | null = null;
  offline = false;
  writes = 0;
  constructor(clock: { t: number }) {
    this.clock = clock;
  }
  async list() {
    if (this.offline) throw new CloudError('network', 'offline');
    return [...this.rows.values()].map(({ key, rev, updatedAt }) => ({ key, rev, updatedAt }));
  }
  async fetch(keys: string[]) {
    if (this.offline) throw new CloudError('network', 'offline');
    return keys.flatMap((k) => (this.rows.has(k) ? [{ ...this.rows.get(k)! }] : []));
  }
  async write(changes: Change[]): Promise<WriteResult> {
    if (this.offline) throw new CloudError('network', 'offline');
    const hook = this.beforeWrite;
    this.beforeWrite = null;
    hook?.();
    for (const c of changes) {
      const cur = this.rows.get(c.key);
      if (c.base === null ? cur !== undefined : cur?.rev !== c.base) return { ok: false, error: 'conflict', key: c.key };
    }
    const revs: Record<string, number> = {};
    for (const c of changes) {
      if (c.value === null) this.rows.delete(c.key);
      else {
        const rev = ++this.seq;
        this.rows.set(c.key, { key: c.key, value: c.value, rev, updatedAt: this.clock.t });
        revs[c.key] = rev;
      }
    }
    this.writes++;
    return { ok: true, revs };
  }
  /** Another app/device writes a row directly (through the same rules). */
  put(key: string, value: unknown) {
    const rev = ++this.seq;
    this.rows.set(key, { key, value: JSON.stringify(value), rev, updatedAt: this.clock.t });
  }
  get(key: string): unknown {
    const r = this.rows.get(key);
    return r ? JSON.parse(r.value) : undefined;
  }
  keys() {
    return [...this.rows.keys()].sort();
  }
}

function browser(table: Table, clock: { t: number }, userId = USER) {
  const storage = new Mem();
  let meta: CloudMeta = emptyCloudMeta();
  let changes = 0;
  const touched = () => {
    changes++;
    meta = { ...meta, dirty: true, localChangedAt: clock.t };
  };
  const ctx: CloudContext = {
    storage,
    meta: { load: () => meta, save: (m) => (meta = m) },
    store: table,
    userId,
    device: 'Test',
    now: () => clock.t,
    changeCount: () => changes,
  };
  return {
    storage,
    ctx,
    meta: () => meta,
    get: (k: string) => {
      const v = storage.getItem(P + k);
      return v == null ? null : (JSON.parse(v) as unknown);
    },
    write(k: string, v: unknown) {
      storage.setItem(P + k, JSON.stringify(v));
      touched();
    },
    remove(k: string) {
      storage.removeItem(P + k);
      touched();
    },
    act<T>(fn: (s: Mem) => T): T {
      vi.stubGlobal('window', { localStorage: storage });
      try {
        return fn(storage);
      } finally {
        vi.unstubAllGlobals();
        touched();
      }
    },
    sync: (canApply = true) => runCloudCycle(ctx, { canApply: () => canApply }),
    /** a cycle that ends after the page was drawn */
    lateSync: () => runCloudCycle(ctx, { canApply: () => true, rendered: () => true }),
  };
}

const lessons = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, { completedAt: 5, bestScore: 1, attempts: 1 }]));
const cs = (list: [string, string][]): CustomSentence[] => list.map(([id, text], i) => ({ id, text, vi: '', level: 1, createdAt: 100 + i }));
const log = (ids: string[], at = 10) => ({ version: 1, entries: ids.map((id) => ({ id, minutes: 5, kind: 'podcast', day: '2026-11-20', createdAt: at, updatedAt: at })) });

function setup() {
  const clock = { t: 1_800_000_000_000 };
  const table = new Table(clock);
  const A = browser(table, clock);
  const B = browser(table, clock);
  return { clock, table, A, B, tick: () => (clock.t += 1000) };
}

afterEach(() => vi.unstubAllGlobals());

describe('first connection', () => {
  it('pushes everything when the account is empty, leaving device-local keys at home', async () => {
    const { table, A } = setup();
    A.write('lessons-progress', lessons(['l1']));
    A.write('settings', { theme: 'dark', changedAt: 5 });
    A.write('listening-timer', { startedAt: 1 }); // device-local
    const r = await A.sync();
    expect(r.kind).toBe('pushed');
    expect(table.keys()).toEqual(['lessons-progress', 'settings']);
    expect(Object.keys(A.meta().base).sort()).toEqual(['lessons-progress', 'settings']);
    expect(A.meta().userId).toBe(USER);
  });

  it('a second browser with its own practice merges both instead of replacing', async () => {
    const { A, B, tick } = setup();
    A.write('lessons-progress', lessons(['l1', 'l2']));
    A.write('listening-log', log(['a1']));
    await A.sync();
    tick();
    B.write('lessons-progress', lessons(['l3']));
    B.write('listening-log', log(['b1']));
    const r = await B.sync();
    expect(r.kind).toBe('applied');
    tick();
    await A.sync();
    for (const m of [A, B]) {
      expect(Object.keys(m.get('lessons-progress') as object).sort()).toEqual(['l1', 'l2', 'l3']);
      expect((m.get('listening-log') as { entries: { id: string }[] }).entries.map((e) => e.id)).toEqual(['a1', 'b1']);
    }
  });

  it('signing in with another account is a first connection again', async () => {
    const { table, A, clock } = setup();
    A.write('lessons-progress', lessons(['l1']));
    await A.sync();
    const other = new Table(clock);
    other.put('lessons-progress', lessons(['x9']));
    A.ctx.store = other;
    A.ctx.userId = '99999999-2222-3333-4444-555555555555';
    await A.sync();
    expect(Object.keys(A.get('lessons-progress') as object).sort()).toEqual(['l1', 'x9']);
    expect(table.get('lessons-progress')).toEqual(lessons(['l1']));
  });
});

describe('steady state', () => {
  it('nothing changed: one list request, no fetch, no write', async () => {
    const { table, A } = setup();
    A.write('lessons-progress', lessons(['l1']));
    await A.sync();
    const fetch = vi.spyOn(table, 'fetch');
    const writes = table.writes;
    expect((await A.sync()).kind).toBe('noop');
    expect(fetch).not.toHaveBeenCalled();
    expect(table.writes).toBe(writes);
  });

  it('a local change goes out; the other browser takes it without merging', async () => {
    const { A, B, tick } = setup();
    A.write('lessons-progress', lessons(['l1']));
    await A.sync();
    await B.sync();
    tick();
    A.write('lessons-progress', lessons(['l1', 'l2']));
    expect((await A.sync()).kind).toBe('pushed');
    tick();
    expect((await B.sync()).kind).toBe('applied');
    expect(B.get('lessons-progress')).toEqual(lessons(['l1', 'l2']));
    expect((await B.sync()).kind).toBe('noop');
  });

  it('both changed the same key: merged with its merger, then in step everywhere', async () => {
    const { A, B, table, tick } = setup();
    A.write('listening-log', log(['a1']));
    await A.sync();
    await B.sync();
    tick();
    A.write('listening-log', log(['a1', 'a2']));
    B.write('listening-log', log(['a1', 'b2']));
    await A.sync();
    tick();
    await B.sync();
    tick();
    await A.sync();
    const ids = (v: unknown) => (v as { entries: { id: string }[] }).entries.map((e) => e.id);
    expect(ids(table.get('listening-log'))).toEqual(['a1', 'a2', 'b2']);
    expect(ids(A.get('listening-log'))).toEqual(['a1', 'a2', 'b2']);
    expect(ids(B.get('listening-log'))).toEqual(['a1', 'a2', 'b2']);
    expect((await A.sync()).kind).toBe('noop');
    expect((await B.sync()).kind).toBe('noop');
  });

  it('settings are decided by their own change time, not by who synced last', async () => {
    const { A, B, tick } = setup();
    A.write('settings', { theme: 'light', changedAt: 1 });
    await A.sync();
    await B.sync();
    tick();
    A.write('settings', { theme: 'dark', changedAt: 2 });
    await A.sync();
    tick();
    B.write('lessons-progress', lessons(['l9']));
    B.write('settings', { theme: 'light', changedAt: 1 }); // B re-saves its stale copy
    await B.sync();
    for (const m of [A, B]) {
      await m.sync();
      expect(m.get('settings')).toMatchObject({ theme: 'dark' });
    }
  });

  it('a write between read and write is never lost: the cycle reads again and merges', async () => {
    const { A, B, table, tick } = setup();
    A.write('listening-log', log(['a1']));
    await A.sync();
    await B.sync();
    tick();
    A.write('listening-log', log(['a1', 'a2']));
    // B writes after A listed the rows but before A's write lands
    table.beforeWrite = () => table.put('listening-log', log(['a1', 'b9']));
    const r = await A.sync();
    expect(r.kind).toBe('applied'); // second attempt took b9 in
    const ids = (table.get('listening-log') as { entries: { id: string }[] }).entries.map((e) => e.id);
    expect(ids).toEqual(['a1', 'a2', 'b9']);
  });

  it('keeps writing nothing while it may not change this page, and says so', async () => {
    const { A, B, table, tick } = setup();
    A.write('lessons-progress', lessons(['l1']));
    await A.sync();
    await B.sync();
    tick();
    A.write('lessons-progress', lessons(['l1', 'l2']));
    await A.sync();
    B.write('pairs-progress', { x: 1 });
    const writes = table.writes;
    expect((await B.sync(false)).kind).toBe('remote-newer');
    expect(table.writes).toBe(writes);
    expect(B.get('lessons-progress')).toEqual(lessons(['l1']));
    // the learner reloads: now it applies and writes B's change too
    expect((await B.sync(true)).kind).toBe('applied');
    expect(table.keys()).toContain('pairs-progress');
  });

  it('offline: an error, no change here, and the change goes out once back online', async () => {
    const { A, table } = setup();
    A.write('lessons-progress', lessons(['l1']));
    await A.sync();
    A.write('lessons-progress', lessons(['l1', 'l2']));
    table.offline = true;
    const r = await A.sync();
    expect(r).toMatchObject({ kind: 'error', error: 'network' });
    expect(A.get('lessons-progress')).toEqual(lessons(['l1', 'l2']));
    table.offline = false;
    expect((await A.sync()).kind).toBe('pushed');
    expect(table.get('lessons-progress')).toEqual(lessons(['l1', 'l2']));
  });

  it('ignores a remote value that is not valid JSON or not a synced key, and never deletes it', async () => {
    const { A, table } = setup();
    A.write('lessons-progress', lessons(['l1']));
    await A.sync();
    table.rows.set('drill-cards', { key: 'drill-cards', value: '{broken', rev: 999, updatedAt: 1 });
    table.rows.set('voice-ai', { key: 'voice-ai', value: 'true', rev: 1000, updatedAt: 1 });
    await A.sync();
    expect(A.get('drill-cards')).toBeNull();
    expect(A.get('voice-ai')).toBeNull();
    expect(table.keys()).toEqual(['drill-cards', 'lessons-progress', 'voice-ai']);
  });

  it('a synced settings value is sanitised like a backup import', async () => {
    const { A, table } = setup();
    table.put('settings', { theme: 'dark', voiceEngine: 'ai', changedAt: 3 });
    await A.sync();
    const s = A.get('settings') as Record<string, unknown>;
    expect(s.theme).toBe('dark');
    expect(s.voiceEngine).not.toBe('ai'); // the paid voice never travels
  });
});

describe('deletes and resets stick', () => {
  it('a key removed here is removed from the account and from the other browser', async () => {
    const { A, B, table, tick } = setup();
    A.write('onboarding', { done: true });
    A.write('lessons-progress', lessons(['l1']));
    await A.sync();
    await B.sync();
    tick();
    A.remove('onboarding');
    await A.sync();
    expect(table.keys()).toEqual(['lessons-progress']);
    tick();
    await B.sync();
    expect(B.get('onboarding')).toBeNull();
  });

  it('a deleted custom sentence does not come back from a browser that still has it', async () => {
    const { A, B, tick, clock } = setup();
    A.write('custom-sentences', cs([['u-1', 'Keep me'], ['u-2', 'Delete me']]));
    await A.sync();
    await B.sync();
    tick();
    A.act(() => recordTombstone('custom', 'u-2', clock.t));
    A.write('custom-sentences', cs([['u-1', 'Keep me']]));
    const edited = updateCustom(B.get('custom-sentences') as CustomSentence[], 'u-1', { text: 'Edited' }, undefined, clock.t - 500).list;
    B.write('custom-sentences', edited);
    await A.sync();
    tick();
    await B.sync();
    tick();
    await A.sync();
    for (const m of [A, B]) expect((m.get('custom-sentences') as CustomSentence[]).map((c) => [c.id, c.text])).toEqual([['u-1', 'Edited']]);
  });

  it('"Xóa dữ liệu" on A empties the account and B, even B\'s unsynced practice', async () => {
    const { A, B, table, tick } = setup();
    A.write('lessons-progress', lessons(['l1', 'l2']));
    A.write('settings', { theme: 'dark', changedAt: 1 });
    await A.sync();
    await B.sync();
    tick();
    B.write('lessons-progress', lessons(['l1', 'l2', 'l3'])); // offline practice on B
    tick();
    A.act((s) => clearAllData(s, 1_800_000_005_000));
    await A.sync();
    expect(table.keys()).toEqual(['reset']);
    tick();
    await B.sync();
    tick();
    await A.sync();
    for (const m of [A, B]) expect([...m.storage.map.keys()]).toEqual([P + 'reset']);
    expect(table.keys()).toEqual(['reset']);
    // practice after the reset syncs normally again
    tick();
    B.write('lessons-progress', lessons(['l7']));
    await B.sync();
    tick();
    await A.sync();
    expect(A.get('lessons-progress')).toEqual(lessons(['l7']));
  });

  it('a restored backup on A replaces B\'s copy instead of merging it back', async () => {
    const { A, B, tick, clock } = setup();
    A.write('lessons-progress', lessons(['l1']));
    await A.sync();
    await B.sync();
    tick();
    B.write('lessons-progress', lessons(['l1', 'l2']));
    await B.sync();
    tick();
    const backup = validateBackup({ app: 'nghe-noi-am', version: 1, exportedAt: '', data: { [P + 'lessons-progress']: JSON.stringify(lessons(['old'])) } });
    if (!backup.ok) throw new Error(backup.error);
    A.act((s) => restoreBackup(s, backup.backup, clock.t));
    await A.sync();
    tick();
    await B.sync();
    for (const m of [A, B]) expect(Object.keys(m.get('lessons-progress') as object)).toEqual(['old']);
  });

  it('"Xóa lịch sử" (per-key reset) drops only those keys elsewhere', async () => {
    const { A, B, tick, clock } = setup();
    A.write('stats', { attempts: [{ at: 1, phenomena: ['linking'], correct: true }], activeDays: ['2026-11-20'] });
    A.write('lessons-progress', lessons(['l1']));
    await A.sync();
    await B.sync();
    tick();
    A.act(() => recordKeyReset(['stats'], clock.t));
    A.remove('stats');
    await A.sync();
    tick();
    await B.sync();
    expect(B.get('stats')).toBeNull();
    expect(B.get('lessons-progress')).toEqual(lessons(['l1']));
  });

  it('"Chơi lại thị trấn từ đầu" clears the game on every machine and the account, never the learning', async () => {
    const { A, B, tick, clock, table } = setup();
    const ui = (raw: unknown) => ({ sound: (raw as { sound?: boolean } | null)?.sound ?? true });
    A.write('town-progress', { version: 6, earned: { a: 500 } });
    A.write('town-life', { partner: 'lily' });
    A.write('chat-memory', { people: { lily: 'likes tea' } });
    A.write('writing-notes', { notes: ['n1'] });
    A.write('review-cards', { 'talk:x': { due: 1 } });
    A.write('town-ear', { version: 1, met: { 'dc-1': 5 }, devices: {} });
    await A.sync();
    tick();
    await B.sync();
    B.write('town-cg', { seen: ['cg1'] }); // B played a little more, not synced yet
    B.write('town-spot', { x: 1 }); // device-local
    B.write('town-ui', { sound: false, menu: { known: ['town'] } });
    tick();
    A.act((s) => resetGame(s, ui, clock.t));
    await A.sync();
    tick();
    await B.sync();
    tick();
    await A.sync();
    for (const m of [A, B]) {
      for (const k of ['town-progress', 'town-life', 'chat-memory', 'town-cg']) expect(m.get(k)).toBeNull();
      expect(m.get('writing-notes')).toEqual({ notes: ['n1'] });
      expect(m.get('review-cards')).toEqual({ 'talk:x': { due: 1 } });
      expect(m.get('town-ear')).toEqual({ version: 1, met: { 'dc-1': 5 }, devices: {} });
    }
    expect(table.keys()).not.toContain('town-progress');
    expect(table.keys()).not.toContain('town-cg');
    // B's own device-local game keys go at its next start
    expect(B.act((s) => applyGameResetHere(s, ui))).toBe(true);
    expect(B.get('town-spot')).toBeNull();
    expect(B.get('town-ui')).toEqual({ sound: false });
  });
});

describe('a reset and the data around it', () => {
  const ids = (v: unknown) => Object.keys((v as object) ?? {}).sort();
  type B = ReturnType<typeof browser>;
  const backupOf = (m: B) => {
    const v = validateBackup(exportBackup(m.storage, 0));
    if (!v.ok) throw new Error(v.error);
    return v.backup;
  };
  const stats = (at: number[]) => ({ attempts: at.map((t) => ({ at: t, phenomena: ['linking'], correct: true })), activeDays: ['2026-11-20'] });
  const attempts = (v: unknown) => (v as { attempts: { at: number }[] }).attempts.map((a) => a.at).sort();
  async function inTurn(tick: () => void, ...ms: B[]) {
    for (const m of ms) {
      tick();
      expect((await m.sync()).kind).not.toBe('error');
    }
  }

  it('a reset or a restore made here also clears a key only the other machine had written, before this one ever saw it', async () => {
    for (const how of ['game', 'all', 'restore'] as const) {
      const { A, B, table, clock, tick } = setup();
      A.write('lessons-progress', lessons(['l1']));
      await inTurn(tick, A, B);
      const file = backupOf(A);
      B.write('town-life', { partner: 'lily' });
      B.write('custom-sentences', cs([['c1', 'one']]));
      await inTurn(tick, B);
      tick();
      A.act((s) => {
        if (how === 'game') resetGame(s, (raw) => raw, clock.t);
        else if (how === 'all') clearAllData(s, clock.t);
        else restoreBackup(s, file, clock.t);
      });
      await inTurn(tick, A, B, A);
      const kept = how === 'game' ? ['custom-sentences', 'lessons-progress', 'reset'] : how === 'all' ? ['reset'] : ['lessons-progress', 'reset'];
      expect(table.keys(), how).toEqual(kept);
      for (const m of [A, B]) {
        expect(m.get('town-life'), how).toBeNull();
        expect(m.get('custom-sentences'), how).toEqual(how === 'game' ? cs([['c1', 'one']]) : null);
        expect((await m.sync()).kind).toBe('noop');
      }
    }
  });

  it('a restore keeps the keys it did not change, on every machine and in the account', async () => {
    const { A, B, table, clock, tick } = setup();
    const C = browser(table, clock);
    A.write('lessons-progress', lessons(['l1']));
    A.write('onboarding', { done: true });
    await inTurn(tick, A, B, C);
    const file = backupOf(A);
    A.write('onboarding', { done: false });
    await inTurn(tick, A, B, C);
    A.act((s) => restoreBackup(s, file, clock.t));
    await inTurn(tick, A, B, A, C, A);
    for (const m of [A, B, C]) {
      expect(m.get('lessons-progress')).toEqual(lessons(['l1']));
      expect(m.get('onboarding')).toEqual({ done: true });
      expect((await m.sync()).kind).toBe('noop');
    }
    expect(table.keys()).toEqual(['lessons-progress', 'onboarding', 'reset']);
  });

  it('a restore replaces what the other machine changed or deleted before it, sent or not, in a key the restore left as it was', async () => {
    for (const sent of [false, true]) {
      const { A, B, table, clock, tick } = setup();
      A.write('lessons-progress', lessons(['l1']));
      A.write('onboarding', { done: true });
      await inTurn(tick, A, B);
      B.write('lessons-progress', lessons(['l1', 'b2']));
      B.remove('onboarding');
      if (sent) await inTurn(tick, B);
      A.act((s) => restoreBackup(s, backupOf(A), clock.t));
      await inTurn(tick, A, B, A, B);
      for (const m of [A, B]) {
        expect(ids(m.get('lessons-progress'))).toEqual(['l1']);
        expect(m.get('onboarding')).toEqual({ done: true });
      }
      expect(table.get('lessons-progress')).toEqual(lessons(['l1']));
    }
  });

  it('a write that lands in the middle of taking a restore in is merged, and nothing restored is lost', async () => {
    const { A, B, table, clock, tick } = setup();
    A.write('lessons-progress', lessons(['l1']));
    A.write('onboarding', { done: true });
    await inTurn(tick, A, B);
    A.act((s) => restoreBackup(s, backupOf(A), clock.t));
    await inTurn(tick, A);
    B.write('listening-log', log(['b1'])); // practice from before the reset: goes, as documented
    B.act(() => recordKeyReset(['stats'], clock.t + 1)); // B has a reset of its own to send
    table.beforeWrite = () => {
      table.put('lessons-progress', lessons(['l1', 'c3']));
      table.put('reset', { ...(table.get('reset') as object), keys: { 'pairs-progress': clock.t } });
    };
    await inTurn(tick, B, A, B);
    for (const m of [A, B]) {
      expect(ids(m.get('lessons-progress'))).toEqual(['c3', 'l1']);
      expect(m.get('onboarding')).toEqual({ done: true });
      expect(ids((m.get('reset') as { keys: object }).keys)).toEqual(['pairs-progress', 'stats']);
    }
  });

  it('long after a reset both machines have seen, work done on both is merged', async () => {
    const { A, B, clock, tick } = setup();
    A.write('lessons-progress', lessons(['l1']));
    A.act((s) => restoreBackup(s, backupOf(A), clock.t));
    A.act(() => recordKeyReset(['stats'], clock.t + 1));
    A.write('stats', stats([]));
    await inTurn(tick, A, B, A);
    A.write('lessons-progress', lessons(['l1', 'a2']));
    A.write('stats', stats([1001]));
    B.write('lessons-progress', lessons(['l1', 'b2']));
    B.write('stats', stats([2002]));
    await inTurn(tick, A, B, A);
    for (const m of [A, B]) {
      expect(ids(m.get('lessons-progress'))).toEqual(['a2', 'b2', 'l1']);
      expect(attempts(m.get('stats'))).toEqual([1001, 2002]);
    }
  });

  it('a new "Xóa lịch sử" over an old reset leaves the other machine\'s new work in other keys alone', async () => {
    const { A, B, clock, tick } = setup();
    A.write('lessons-progress', lessons(['l1']));
    A.write('stats', stats([1]));
    A.act((s) => restoreBackup(s, backupOf(A), clock.t));
    await inTurn(tick, A, B);
    B.write('lessons-progress', lessons(['l1', 'b2']));
    B.write('stats', stats([1, 2]));
    await inTurn(tick, B);
    A.write('lessons-progress', lessons(['l1', 'a2']));
    A.act(() => recordKeyReset(['stats'], clock.t));
    A.remove('stats');
    await inTurn(tick, A, B);
    for (const m of [A, B]) {
      expect(ids(m.get('lessons-progress'))).toEqual(['a2', 'b2', 'l1']);
      expect(m.get('stats')).toBeNull();
    }
  });

  it('"Xóa lịch sử" elsewhere never undoes a delete or an edit still waiting here in a key it does not clear', async () => {
    const { A, B, table, clock, tick } = setup();
    A.write('stats', stats([1]));
    A.write('lessons-progress', lessons(['l1', 'l2']));
    A.write('onboarding', { done: true });
    await inTurn(tick, A, B);
    B.remove('onboarding');
    B.write('lessons-progress', lessons(['l1'])); // one record taken out: its own old copy must not bring it back
    A.act(() => recordKeyReset(['stats'], clock.t));
    A.remove('stats');
    await inTurn(tick, A, B, A);
    for (const m of [A, B]) {
      expect(m.get('stats')).toBeNull();
      expect(m.get('onboarding')).toBeNull();
      expect(ids(m.get('lessons-progress'))).toEqual(['l1']);
    }
    expect(table.keys()).toEqual(['lessons-progress', 'reset']);
  });

  it('a browser that lost its reset marker takes it back from the account and deletes nothing', async () => {
    const { A, B, table, clock, tick } = setup();
    A.write('lessons-progress', lessons(['l1']));
    A.act((s) => restoreBackup(s, backupOf(A), clock.t));
    await inTurn(tick, A, B);
    A.remove('reset');
    await inTurn(tick, A, B);
    for (const m of [A, B]) expect(ids(m.get('lessons-progress'))).toEqual(['l1']);
    expect(table.keys()).toEqual(['lessons-progress', 'reset']);
  });
});

describe('account data taken in after the page was drawn', () => {
  async function waiting() {
    const { A, B, table, tick } = setup();
    A.write('lessons-progress', lessons(['l1']));
    await A.sync();
    await B.sync();
    tick();
    A.write('lessons-progress', lessons(['l1', 'l2']));
    await A.sync();
    B.write('pairs-progress', { x: 1 });
    return { A, B, table, tick };
  }

  it('comes back at once for the reload, with this browser\'s own changes still to send', async () => {
    const { B, table } = await waiting();
    const write = vi.spyOn(table, 'write');
    expect(await B.lateSync()).toMatchObject({ kind: 'applied', pushedKeys: 0 });
    expect(write).not.toHaveBeenCalled(); // nothing awaited while the old page is alive
    expect(B.get('lessons-progress')).toEqual(lessons(['l1', 'l2']));
    expect(B.meta().dirty).toBe(true);
    // the page loads again
    expect(await B.sync()).toEqual({ kind: 'pushed', keys: 1 });
    expect(table.get('pairs-progress')).toEqual({ x: 1 });
    expect((await B.sync()).kind).toBe('noop');
  });

  it('is written the second time even if the page never reloads and the account changed again', async () => {
    const { A, B, table, tick } = await waiting();
    await B.lateSync();
    tick();
    A.write('lessons-progress', lessons(['l1', 'l2', 'l3']));
    await A.sync();
    expect(await B.lateSync()).toMatchObject({ kind: 'applied', pushedKeys: 1 });
    expect(table.get('pairs-progress')).toEqual({ x: 1 });
    expect(parseCloudMeta(JSON.stringify(B.meta())).held).toBe(false);
  });

  it('a first connection stays one until it has written', async () => {
    const { A, B, table } = setup();
    A.write('lessons-progress', lessons(['l1']));
    await A.sync();
    B.write('lessons-progress', lessons(['b2']));
    expect((await B.lateSync()).kind).toBe('applied');
    expect(B.meta().userId).toBeNull();
    expect((await B.sync()).kind).toBe('pushed');
    expect(Object.keys(table.get('lessons-progress') as object).sort()).toEqual(['b2', 'l1']);
  });
});

describe('the rescue card clears this browser while a cycle waits for the server', () => {
  /** What RootBoundary does: the data and the sync base go, no reset marker is left. */
  const rescue = (b: ReturnType<typeof browser>) => {
    clearAll(b.storage, { keepDeviceLocal: true });
    b.ctx.meta.save(emptyCloudMeta());
  };

  for (const when of ['the list', 'the write', 'a write that fails', 'the write of a first connection'] as const) {
    it(`during ${when}: the account keeps its data and gives it back`, async () => {
      const { A, B, table } = setup();
      A.write('lessons-progress', lessons(['l1']));
      await A.sync();
      if (when !== 'the write of a first connection') await B.sync();
      B.write('pairs-progress', { x: 1 });
      if (when === 'the list') {
        const rows = await table.list();
        vi.spyOn(table, 'list').mockImplementationOnce(async () => {
          rescue(B);
          return rows;
        });
      } else {
        table.beforeWrite = () => {
          rescue(B);
          if (when === 'a write that fails') throw new CloudError('network', 'x');
        };
      }
      await B.sync();
      await B.sync(); // the page loads again
      await A.sync();
      expect(table.get('lessons-progress')).toEqual(lessons(['l1']));
      for (const m of [A, B]) expect(m.get('lessons-progress')).toEqual(lessons(['l1']));
    });
  }

  it('"Xóa dữ liệu" during the write of a first connection still clears the account', async () => {
    const { A, B, table, tick } = setup();
    A.write('lessons-progress', lessons(['l1']));
    await A.sync();
    B.write('pairs-progress', { x: 1 });
    tick();
    table.beforeWrite = () => void B.act((s) => clearAllData(s, B.ctx.now()));
    await B.sync();
    await B.sync();
    await A.sync();
    expect(table.keys()).toEqual(['reset']);
    expect(A.get('lessons-progress')).toBeNull();
  });
});

describe('a machine on an older build writes a value back without the fields it does not know', () => {
  const T = 1_800_000_000_000;
  const DEV = 'dev-newer-1';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  type Any = Record<string, any>;
  const life = () => withEvent(withEvent(emptyTownLife(), { kind: 'quarrel', who: 'cafe', at: T - 5000 }), { kind: 'broke-up', who: 'cafe', at: T - 1000, why: 'b', bond: 'low', leave: 'kind' });
  const town = () => ({ ...updateDaily(addEarned(emptyTownProgress(), DEV, 50), '2026-12-22', DEV, (c) => ({ ...c, talks: 1, studyXu: 15, helped: ['ty-1'] })), fines: { [DEV]: 80 } });
  const note = (id: string, up = 5) => ({ id, kind: 'fact', text: `about ${id}`, weight: 1, at: 5, up });
  const memory = (ids = ['n1-aa'], up = 5) => ({ version: 1, people: { park: { notes: ids.map((id) => note(id, up)), summary: { text: 'short', at: up }, story: { text: 'the long story', at: up }, cleared: 0 } } });
  const chat = () => ({
    version: 1,
    threads: { park: { cleared: 0, msgs: [{ id: 'm1-aa', at: 10, from: 'them', text: 'Look!', mood: 'happy', photo: { desc: 'a cat', dev: DEV }, voice: { open: 12 }, react: { r: 'heart', at: 11 } }] } },
  });
  const notes = () => ({ version: 1, notes: [{ id: 'w1-aa', at: 10, who: 'park', text: 'I go', fixed: 'I went', mistakes: [], said: true, back: [{ at: 20, ok: true }] }] });
  /** The save of builds from before each field (their parsers copy only the fields they know), with play of its own. */
  const oldSaves = (m: ReturnType<typeof browser>) => {
    const l = m.get('town-life') as Any;
    m.write('town-life', { version: 1, profile: l.profile, court: l.court, kids: l.kids, choices: l.choices, talked: { '2026-12-22': ['x-1'] } });
    const { fines: _, ...t } = m.get('town-progress') as Any;
    for (const row of Object.values<Any>(t.daily['2026-12-22'])) {
      delete row.studyXu;
      delete row.helped;
    }
    m.write('town-progress', { ...t, earned: { ...t.earned, 'dev-older-1': 7 } });
    const c = m.get('chat-memory') as Any;
    delete c.people.park.story;
    m.write('chat-memory', c);
    const h = m.get('chat-threads') as Any;
    for (const k of ['mood', 'photo', 'voice', 'react']) delete h.threads.park.msgs[0][k];
    m.write('chat-threads', h);
    const w = m.get('writing-notes') as Any;
    delete w.notes[0].said;
    delete w.notes[0].back;
    m.write('writing-notes', w);
  };
  const KEYS_ = ['town-life', 'town-progress', 'chat-memory', 'chat-threads', 'writing-notes'];

  /** N on this build with everything, O on an older one, both in step with the account; C a third machine on this build. */
  async function start() {
    const s = setup();
    const C = browser(s.table, s.clock);
    s.A.write('town-life', life());
    s.A.write('town-progress', town());
    s.A.write('chat-memory', memory());
    s.A.write('chat-threads', chat());
    s.A.write('writing-notes', notes());
    for (const m of [s.A, s.B, C]) await m.sync();
    s.tick();
    return { ...s, N: s.A, O: s.B, C };
  }

  it('a machine that was idle meanwhile brings them back from its own copy, for every machine, and then all is quiet', async () => {
    const { N, O, C, table, tick } = await start();
    oldSaves(O);
    await O.sync();
    expect((table.get('town-life') as Any).events).toBeUndefined();
    tick();
    expect((await N.sync()).kind).toBe('applied');
    const writes = table.writes;
    for (const m of [C, O, N, C, O, N]) await m.sync();
    expect(table.writes).toBe(writes);
    for (const m of [N, O, C]) {
      for (const k of KEYS_) expect(m.get(k), k).toEqual(table.get(k));
      const l = m.get('town-life') as Any;
      expect(Object.values<Any>(l.events).map((e) => [e.kind, e.why])).toEqual([['broke-up', 'b'], ['quarrel', undefined]]);
      expect(l.talked).toEqual({ '2026-12-22': ['x-1'] }); // what was played on the older build stays too
      const t = m.get('town-progress') as Any;
      expect([t.fines, t.earned]).toEqual([{ [DEV]: 80 }, { [DEV]: 50, 'dev-older-1': 7 }]);
      expect(t.daily['2026-12-22'][DEV]).toMatchObject({ studyXu: 15, helped: ['ty-1'] });
      expect((m.get('chat-memory') as Any).people.park.story.text).toBe('the long story');
      expect((m.get('chat-threads') as Any).threads.park.msgs[0]).toMatchObject({ mood: 'happy', photo: { desc: 'a cat' }, voice: { open: 12 }, react: { r: 'heart' } });
      expect((m.get('writing-notes') as Any).notes[0]).toMatchObject({ said: true, back: [{ at: 20, ok: true }] });
    }
  });

  it('on a page already drawn they are put back here first, and the reloaded page writes them', async () => {
    const { N, O, table, tick } = await start();
    oldSaves(O);
    await O.sync();
    tick();
    expect(await N.lateSync()).toMatchObject({ kind: 'applied', pushedKeys: 0 });
    expect((await N.sync()).kind).toBe('pushed');
    await O.sync();
    for (const m of [N, O]) for (const k of KEYS_) expect(m.get(k), k).toEqual(table.get(k));
    expect(Object.keys((O.get('town-life') as Any).events)).toHaveLength(2);
    expect((await N.sync()).kind).toBe('noop');
  });

  it('two idle machines that both have them settle after one round, whoever is first', async () => {
    const { N, O, C, table, tick } = await start();
    oldSaves(O);
    await O.sync();
    tick();
    await Promise.all([N.sync(), C.sync()]); // the one that writes second reads again
    const writes = table.writes;
    for (const m of [N, C, O, N, C]) await m.sync();
    expect(table.writes).toBe(writes);
    for (const m of [N, O, C]) for (const k of KEYS_) expect(m.get(k), k).toEqual(table.get(k));
    expect(Object.keys((table.get('town-life') as Any).events)).toHaveLength(2);
  });

  it("a value that says the same in another order or with fields this build does not know is taken as it is, nothing is written", async () => {
    const { N, O, table, tick } = await start();
    const c = O.get('chat-memory') as Any;
    O.write('chat-memory', { people: { park: Object.fromEntries(Object.entries<unknown>(c.people.park).reverse()) }, version: 1, later: { x: 1 } });
    const t = O.get('town-progress') as Any;
    O.write('town-progress', { ...Object.fromEntries(Object.entries<unknown>(t).reverse()), days: undefined, ofNewer: [1] });
    await O.sync();
    const writes = table.writes;
    tick();
    expect(await N.sync()).toMatchObject({ kind: 'applied', pushedKeys: 1 }); // `days` was stripped: only that key goes back
    expect(table.writes).toBe(writes + 1);
    expect(N.storage.getItem(P + 'chat-memory')).toBe(O.storage.getItem(P + 'chat-memory'));
    expect((await N.sync()).kind).toBe('noop');
  });

  it('what the other machine cleared, deleted or let go for good does not come back from the idle one', async () => {
    const { N, O, table, tick, clock } = await start();
    // "Quên hết" and a note deleted
    let m = parseMemory(memory(['n1-aa', 'n2-aa']));
    m = { ...m, people: { ...m.people, cafe: m.people.park } };
    O.write('chat-memory', withMemoryCleared(withNoteForgotten(m, 'cafe', 'n1-aa', clock.t), 'park', clock.t));
    // "Xóa đoạn chat"
    O.write('chat-threads', { version: 1, threads: { park: { cleared: 50, msgs: [] } } });
    await O.sync();
    const writes = table.writes;
    tick();
    await N.sync();
    expect(table.writes).toBe(writes);
    const p = (N.get('chat-memory') as Any).people;
    expect([p.park.notes, p.park.story, p.cafe.notes.map((n: Any) => !!n.gone)]).toEqual([[], null, [true, false]]);
    expect((N.get('chat-threads') as Any).threads.park.msgs).toEqual([]);
  });

  it('a note or a day another machine dropped at its cap stays dropped: no machine writes it back after every turn', async () => {
    const { N, O, table, tick, clock } = await start();
    const full = memory(Array.from({ length: 30 }, (_, i) => `f${String(i).padStart(2, '0')}-aa`));
    O.write('chat-memory', full);
    const t = O.get('town-progress') as ReturnType<typeof town>;
    const row = { talks: 1, lines: 0, first: 0, met: [], paid: [] };
    for (let i = 9; i < 22; i++) t.daily[`2026-12-${String(i).padStart(2, '0')}`] = { [DEV]: row };
    O.write('town-progress', t);
    await O.sync();
    await N.sync();
    for (let turn = 1; turn <= 3; turn++) {
      tick();
      O.write('chat-memory', withTurnMemory(parseMemory(O.get('chat-memory')), 'park', [{ kind: 'fact', text: `brand new thing number ${turn} ${'xyz'[turn - 1]}`, weight: 3 }], '', clock.t, () => `t${turn}-aa`));
      O.write('town-progress', updateDaily(O.get('town-progress') as typeof t, `2026-12-${22 + turn}`, DEV, (c) => ({ ...c, talks: 2 })));
      await O.sync();
      const writes = table.writes;
      await N.sync();
      expect(table.writes).toBe(writes);
    }
    expect((N.get('chat-memory') as Any).people.park.notes).toHaveLength(30);
    expect(Object.keys((N.get('town-progress') as Any).daily).sort()[0]).toBe('2026-12-12');
  });

  it('"Chơi lại thị trấn từ đầu", "Xóa dữ liệu" and a restore made there still win over the idle copy here', async () => {
    for (const how of ['game', 'all', 'restore'] as const) {
      const { N, O, table, tick, clock } = await start();
      tick();
      const fresh = JSON.stringify({ ...emptyTownLife(), talked: { '2026-12-23': ['new-1'] } });
      O.act((s) => {
        if (how === 'game') resetGame(s, (raw) => raw, clock.t);
        else if (how === 'all') clearAllData(s, clock.t);
        else {
          const b = validateBackup({ app: 'nghe-noi-am', version: 1, exportedAt: '', data: { [P + 'town-life']: fresh } });
          if (b.ok) restoreBackup(s, b.backup, clock.t);
        }
        s.setItem(P + 'town-life', fresh);
      });
      await O.sync();
      tick();
      await N.sync();
      const writes = table.writes;
      for (const m of [O, N]) await m.sync();
      expect(table.writes, how).toBe(writes);
      for (const m of [N, O]) {
        expect(m.get('town-life'), how).toEqual(JSON.parse(fresh));
        expect(m.get('town-progress'), how).toBeNull();
        expect(m.get('chat-memory'), how).toBeNull();
      }
    }
  });
});

describe('the other machine has a slow clock: an idle machine still takes what it wrote', () => {
  const T = 1_800_000_000_000;
  const SLOW = 5 * 60_000; // the laptop's clock is five minutes behind the PC's
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  type Any = Record<string, any>;
  const say = (m: unknown, story: string, summary: string, note: string, now: number) =>
    withTurnMemory(parseMemory(m), 'park', [{ ...(parseMemory(m).people.park ? { id: 'n1-aa' } : {}), kind: 'fact', text: note, weight: 2 }], summary, now, () => 'n1-aa', story);
  const cafe = (over: object) => parseTownCafe({ ...emptyTownCafe(), ...over });
  const jobs = (speech: TownJobs['speech']) => ({ ...recordJob(emptyTownJobs(), 'job-m2', 'clean', [], T - 9000), speech });
  const me = { gender: 'female', name: 'Na', skin: '#f6d3b8', hair: 'bun', hairColor: '#3b2a22' } as const;
  const looks = (p: TownProgress, hat: string, now: number) => setLook(p, { hat, outfit: null, pet: null, title: null }, now);

  /** The PC writes, the laptop reads, writes a minute later by its own slow clock, and the PC, idle since, syncs. */
  async function turns(key: string, first: unknown, then: (seen: unknown) => unknown) {
    const { A: pc, B: laptop, table, tick } = setup();
    pc.write(key, first);
    await pc.sync();
    await laptop.sync();
    tick();
    laptop.write(key, then(laptop.get(key)));
    await laptop.sync();
    const newest = table.get(key);
    const writes = table.writes;
    tick();
    await pc.sync();
    for (const m of [laptop, pc, laptop]) await m.sync();
    expect(table.writes).toBe(writes); // nobody wrote anything back
    expect(table.get(key)).toEqual(newest);
    for (const m of [pc, laptop]) expect(m.get(key)).toEqual(newest);
    return newest as Any;
  }
  const LATER = T + 60_000 - SLOW;

  it('chat: the story, the summary and a note from the talk on the laptop stay', async () => {
    const m = await turns('chat-memory', say({}, 'You met Lily at the park. You talked about rain.', 'You talked about rain.', 'Likes rain', T), (seen) =>
      say(seen, 'You met Lily at the park. You talked about rain. Then she told you about her sister.', 'She told you about her sister.', 'Likes rain and snow', LATER),
    );
    expect(m.people.park).toMatchObject({ story: { text: expect.stringContaining('her sister'), at: LATER }, summary: { text: 'She told you about her sister.' }, notes: [{ text: 'Likes rain and snow' }] });
  });

  it("the café's skill, the jobs' speech level and its pin, the look, the character: the laptop's stay", async () => {
    expect((await turns('town-cafe', cafe({ skill: { v: 2, at: T } }), () => cafe({ skill: { v: 4, at: LATER } }))).skill.v).toBe(4);
    const heard = speechAfter(emptySpeech(), [true, true], T);
    expect((await turns('town-jobs', jobs(heard), () => jobs(speechAfter(heard, [false], LATER)))).speech.auto.at).toBe(LATER);
    expect((await turns('town-jobs', jobs(pinSpeech(heard, 2, T)), () => jobs(pinSpeech(heard, null, LATER)))).speech.pin).toEqual({ level: null, changedAt: LATER });
    expect((await turns('town-progress', looks(emptyTownProgress(), 'hat-a', T), (p) => ({ ...looks(p as TownProgress, 'hat-b', LATER), look: { hat: 'hat-b', outfit: null, pet: null, title: null, at: LATER } }))).look.hat).toBe('hat-b');
    expect((await turns('town-life', withProfile(emptyTownLife(), me, T), (l) => withProfile(l as TownLife, { ...me, name: 'Mai' }, LATER))).profile.name).toBe('Mai');
  });

  it('what has no time of its own is theirs too: a review made again, a field of a newer build', async () => {
    const msg = (fixed: string) => ({ version: 1, threads: { park: { cleared: 0, msgs: [{ id: 'm1-aa', at: 10, from: 'me', text: 'I go', review: { fixed, mistakes: [] } }] } } });
    expect((await turns('chat-threads', msg('I went.'), () => msg('I am going.'))).threads.park.msgs[0].review.fixed).toBe('I am going.');
    const note = (fixed: string) => ({ version: 1, notes: [{ id: 'w1-aa', at: 10, who: 'park', text: 'I go', fixed, mistakes: [] }] });
    expect((await turns('writing-notes', note('I went.'), () => note('I am going.'))).notes[0].fixed).toBe('I am going.');
    const newer = (n: number) => ({ ...emptyTownProgress(), version: TOWN_VERSION + 1, ofNewer: { n } });
    expect((await turns('town-progress', newer(9), () => newer(10))).ofNewer).toEqual({ n: 10 });
  });

  it('and what an older build on it dropped in the same write still comes back', async () => {
    const { A: pc, B: laptop, table, tick } = setup();
    pc.write('town-cafe', cafe({ skill: { v: 2, at: T }, visits: { shop: 3 } }));
    pc.write('chat-memory', say({}, 'You met Lily at the park.', 'You talked about rain.', 'Likes rain', T));
    await pc.sync();
    await laptop.sync();
    tick();
    const { visits: _, ...c } = cafe({ skill: { v: 4, at: LATER } });
    laptop.write('town-cafe', c);
    const m = say(laptop.get('chat-memory'), '', 'She told you about her sister.', 'Likes snow', LATER) as Any;
    delete m.people.park.story;
    laptop.write('chat-memory', m);
    await laptop.sync();
    tick();
    await pc.sync();
    await laptop.sync();
    const writes = table.writes;
    for (const x of [pc, laptop]) await x.sync();
    expect(table.writes).toBe(writes);
    for (const x of [pc, laptop]) {
      expect(x.get('town-cafe')).toMatchObject({ skill: { v: 4 }, visits: { shop: 3 } });
      expect((x.get('chat-memory') as Any).people.park).toMatchObject({ story: { text: 'You met Lily at the park.' }, summary: { text: 'She told you about her sister.' }, notes: [{ text: 'Likes snow' }] });
    }
  });
});

describe('an older build merges, then writes back less than this machine wrote', () => {
  const T = 1_800_000_000_000;

  it('the café skill it capped comes back (its own write, under the same time); a bad shift there does not', async () => {
    const cafe = (v: number, at: number) => parseTownCafe({ ...emptyTownCafe(), skill: { v, at } });
    const { A: pc, B: laptop, table, tick } = setup();
    pc.write('town-cafe', cafe(29.2, T));
    await pc.sync();
    await laptop.sync();
    tick();
    laptop.write('town-cafe', cafe(10, T)); // builds before 2026-12-15 read no skill over 10
    await laptop.sync();
    await pc.sync();
    expect(pc.get('town-cafe')).toMatchObject({ skill: { v: 29.2, at: T } });
    expect(table.get('town-cafe')).toMatchObject({ skill: { v: 29.2, at: T } });
    await laptop.sync();
    for (const at of [T + 60_000, T - 60_000]) {
      tick();
      const v = at > T ? 22.5 : 16.5;
      laptop.write('town-cafe', cafe(v, at)); // by this clock or a slow one
      await laptop.sync();
      const writes = table.writes;
      await pc.sync();
      expect(pc.get('town-cafe')).toMatchObject({ skill: { v, at } });
      expect(table.writes).toBe(writes);
    }
  });

  it('a story written without knowing a "Quên hết" made elsewhere does not come back, whenever it was written', async () => {
    for (const [cleared, summary] of [[T - 60_000, true], [T, false], [T + 60_000, false]] as const) {
      const { A: pc, B: laptop, table, tick } = setup();
      const wrote = withTurnMemory(parseMemory({}), 'park', [], 'You talked about rain.', T, () => 'n1-aa', 'You met Lily at the park.');
      pc.write('chat-memory', wrote);
      await pc.sync();
      await laptop.sync();
      tick();
      // the laptop, on a build that knows no story, joined its own earlier "Quên hết" to what the PC wrote
      const { story: _, ...p } = parseMemory({ version: 1, people: { park: { ...wrote.people.park, cleared } } }).people.park;
      laptop.write('chat-memory', { version: 1, people: { park: p } });
      await laptop.sync();
      await pc.sync();
      await laptop.sync();
      for (const m of [table.get('chat-memory'), pc.get('chat-memory')]) {
        const { park } = parseMemory(m).people;
        // (the summary: that build itself joined the PC's to its "Quên hết", by its time alone; nothing says so any more)
        expect([!!park.story, !!park.summary, park.cleared]).toEqual([false, summary, cleared]);
      }
    }
  });
});

describe("a cycle that took the account's data and then could not finish", () => {
  /** B holds l3 of its own, the account l2; another machine writes l4 between B's read and its write. */
  async function halfDone(then: (table: Table) => void) {
    const { A, B, table, tick } = setup();
    A.write('lessons-progress', lessons(['l1']));
    await A.sync();
    await B.sync();
    tick();
    A.write('lessons-progress', lessons(['l1', 'l2']));
    await A.sync();
    B.write('lessons-progress', lessons(['l1', 'l3']));
    table.beforeWrite = () => {
      table.put('lessons-progress', lessons(['l1', 'l2', 'l4']));
      then(table);
    };
    return { A, B, table };
  }
  const ids = (v: unknown) => Object.keys(v as object).sort();

  it('says so, for the page to be loaded again: the account out of reach at the second try', async () => {
    const { B, table } = await halfDone((t) => (t.offline = true));
    expect(await B.sync()).toMatchObject({ kind: 'applied', pushedKeys: 0, writeError: 'offline' });
    expect(ids(B.get('lessons-progress'))).toEqual(['l1', 'l2', 'l3']);
    table.offline = false;
    await B.sync();
    for (const v of [table.get('lessons-progress'), B.get('lessons-progress')]) expect(ids(v)).toEqual(['l1', 'l2', 'l3', 'l4']);
  });

  it('and when the learner is at work again by then: the rest waits', async () => {
    const { B, table } = await halfDone(() => {});
    let asked = 0;
    const r = await runCloudCycle(B.ctx, { canApply: () => ++asked === 1 });
    expect(asked).toBe(2);
    expect(r).toMatchObject({ kind: 'applied', pushedKeys: 0, newer: true });
    expect(r).not.toHaveProperty('writeError');
    expect(B.meta().dirty).toBe(true);
    await B.sync();
    for (const v of [table.get('lessons-progress'), B.get('lessons-progress')]) expect(ids(v)).toEqual(['l1', 'l2', 'l3', 'l4']);
  });
});

describe("the account's reset marker is listed but cannot be read", () => {
  const broken = {
    'its value is not JSON': (table: Table) => void table.rows.set('reset', { ...table.rows.get('reset')!, value: '{"version":1,"al' }),
    'it is missing from the answer': (table: Table) => {
      const fetch = table.fetch.bind(table);
      table.fetch = async (keys) => (await fetch(keys)).filter((r) => r.key !== 'reset');
    },
  };
  it.each(Object.entries(broken))('%s: nothing is decided without it, here or there', async (_, spoil) => {
    const { A, B, table, tick, clock } = setup();
    A.write('lessons-progress', lessons(['l1']));
    // a reset both have long seen, then one row written on B and a reset of another key: the marker is new to A
    A.act(() => recordKeyReset(['lessons-progress'], clock.t));
    await A.sync();
    await B.sync();
    tick();
    B.write('lessons-progress', lessons(['l1', 'l2']));
    B.act(() => recordKeyReset(['stats'], clock.t));
    await B.sync();
    const good = { row: { ...table.rows.get('reset')! }, fetch: table.fetch };
    spoil(table);
    tick();
    A.write('pairs-progress', { items: {}, sets: {} });
    const [writes, here] = [table.writes, new Map(A.storage.map)];
    expect(await A.sync()).toMatchObject({ kind: 'error', error: 'server' });
    expect(table.writes).toBe(writes);
    expect(A.storage.map).toEqual(here);
    // readable again: the usual cycle
    table.rows.set('reset', good.row);
    table.fetch = good.fetch;
    expect((await A.sync()).kind).toBe('applied');
    expect(Object.keys(A.get('lessons-progress') as object)).toEqual(['l1', 'l2']);
    expect(table.keys()).toContain('pairs-progress');
  });

  it('a first connection waits for it too, so what is practised meanwhile is not taken for older than the reset', async () => {
    const { A, B, table, clock } = setup();
    A.write('lessons-progress', lessons(['l1']));
    A.act(() => recordKeyReset(['lessons-progress'], clock.t));
    await A.sync();
    const good = { ...table.rows.get('reset')! };
    broken['its value is not JSON'](table);
    expect(await B.sync()).toMatchObject({ kind: 'error', error: 'server' });
    expect(B.meta().userId).toBeNull();
    B.write('lessons-progress', lessons(['l2']));
    expect((await B.sync()).kind).toBe('error');
    table.rows.set('reset', good);
    expect((await B.sync()).kind).toBe('applied');
    await A.sync();
    for (const m of [A, B]) expect(Object.keys(m.get('lessons-progress') as object).sort()).toEqual(['l1', 'l2']);
  });
});

describe('bookkeeping', () => {
  it('parseCloudMeta survives garbage and keeps only valid entries', () => {
    expect(parseCloudMeta(null)).toEqual(emptyCloudMeta());
    expect(parseCloudMeta('{bad')).toEqual(emptyCloudMeta());
    const m = parseCloudMeta(JSON.stringify({ userId: USER, base: { ok: { rev: 3, hash: 'h' }, 'Bad Key': { rev: 1, hash: 'x' }, n: { rev: 'x' } }, dirty: true }));
    expect(m.base).toEqual({ ok: { rev: 3, hash: 'h' } });
    expect(m.userId).toBe(USER);
    expect(m.dirty).toBe(true);
  });

  it('planCycle: unchanged remote + unchanged local = no changes', () => {
    const v = JSON.stringify(lessons(['l1']));
    const meta: CloudMeta = { ...emptyCloudMeta(), userId: USER, base: { 'lessons-progress': { rev: 7, hash: valueHash(v) } } };
    const plan = planCycle({ 'lessons-progress': v }, [{ key: 'lessons-progress', rev: 7, updatedAt: 0 }], new Map(), meta, USER);
    expect(plan.changes).toEqual([]);
    expect(plan.merged).toEqual({ [P + 'lessons-progress']: v });
  });

  // Hashes and "readable" are remembered per key by the text itself: a cycle after nothing changed parses and hashes nothing again,
  // and everything another way in wrote is still seen.
  describe('what is remembered between cycles', () => {
    it('a second cycle with nothing new does not parse the values again, a changed one is', async () => {
      const { A } = setup();
      const value = lessons(['l1']);
      A.write('lessons-progress', value);
      A.write('town-cafe', emptyTownCafe());
      await A.sync();
      const parse = vi.spyOn(JSON, 'parse');
      const parsed = (v: unknown) => parse.mock.calls.filter(([s]) => s === JSON.stringify(v)).length;
      expect((await A.sync()).kind).toBe('noop');
      expect(parsed(value)).toBe(0);
      const next = lessons(['l1', 'l2']);
      A.write('lessons-progress', next);
      expect((await A.sync()).kind).toBe('pushed');
      expect(parsed(next)).toBeGreaterThan(0);
      expect(A.meta().base['lessons-progress'].hash).toBe(valueHash(JSON.stringify(next)));
      parse.mockRestore();
    });

    it('a value written past the app (another tab) and one put back to what it was are both seen', async () => {
      const { A, table } = setup();
      A.write('lessons-progress', lessons(['l1']));
      await A.sync();
      A.storage.setItem(P + 'lessons-progress', JSON.stringify(lessons(['l1', 'l2'])));
      expect((await A.sync()).kind).toBe('pushed');
      expect(table.get('lessons-progress')).toEqual(lessons(['l1', 'l2']));
      A.storage.setItem(P + 'lessons-progress', JSON.stringify(lessons(['l1'])));
      expect((await A.sync()).kind).toBe('pushed');
      expect(table.get('lessons-progress')).toEqual(lessons(['l1']));
    });

    it('a broken value refuses the whole in every cycle, not only the first', () => {
      const junk = JSON.stringify({ theme: 'dark', made: 'up' });
      const meta: CloudMeta = { ...emptyCloudMeta(), userId: USER };
      const plan = (extra: Record<string, string>) => planCycle({ settings: junk, ...extra }, [], new Map(), meta, USER).merged[P + 'settings'];
      expect(plan({ 'some-later-key': '{bad' })).toBe(junk);
      expect(plan({ 'some-later-key': '{bad' })).toBe(junk);
      // (and settings are cleaned every time, known or not)
      expect(plan({})).toBe('{"theme":"dark"}');
      expect(plan({})).toBe('{"theme":"dark"}');
      expect(plan({ 'some-later-key': '{bad' })).toBe(junk);
    });
  });

  it('a failed write keeps the old base, so the change is retried', async () => {
    const { A, table } = setup();
    A.write('lessons-progress', lessons(['l1']));
    await A.sync();
    const before = A.meta().base['lessons-progress'];
    A.write('lessons-progress', lessons(['l1', 'l2']));
    vi.spyOn(table, 'write').mockRejectedValueOnce(new CloudError('network', 'x'));
    expect((await A.sync()).kind).toBe('error');
    expect(A.meta().base['lessons-progress']).toEqual(before);
    expect(A.meta().dirty).toBe(true);
    expect((await A.sync()).kind).toBe('pushed');
    expect(table.get('lessons-progress')).toEqual(lessons(['l1', 'l2']));
  });
});

// Owner, 2026-12-23: tier 3/6 at the counter on the computer, 1/6 on the phone. The skill used to go to whoever played
// LAST, so a shift started on a phone that had not taken the computer's skill in yet wiped it out.
describe("the café counter's tier over two browsers", () => {
  const tier = (c: unknown) => tierFor((c as TownCafe).skill?.v ?? 0, 0.5);
  /** A finished shift that started at the skill this browser holds and ended `gain` away from it. */
  const shift = (cafe: TownCafe, gain: number, device: string, at: number): TownCafe => {
    const s = startShift(cafe.skill?.v ?? 0, 1);
    const lines = Array.from({ length: 12 }, (_, i) => ({ orderId: `cf-shop-${i + 1}`, outcome: 'right' as const, firstListen: true, points: 20 }));
    return recordShift(cafe, { ...s, lines, score: 240, skill: Math.max(0, s.skill + gain) }, '2026-12-23', device, at).cafe;
  };

  it('a shift played on a phone that is behind does not take the computer down', async () => {
    const clock = { t: 1_000_000 };
    const table = new Table(clock);
    const computer = browser(table, clock);
    const phone = browser(table, clock);
    computer.write('town-cafe', emptyTownCafe());
    await runCloudCycle(computer.ctx, { canApply: () => true });
    await runCloudCycle(phone.ctx, { canApply: () => true });
    // the computer climbs to tier 3 and syncs; the phone, its page still open, plays a shift from where it was
    clock.t += 1000;
    computer.write('town-cafe', shift(computer.get('town-cafe') as TownCafe, 9, 'd-laptop01', clock.t));
    await runCloudCycle(computer.ctx, { canApply: () => true });
    expect(tier(computer.get('town-cafe'))).toBe(3);
    clock.t += 1000;
    phone.write('town-cafe', shift(phone.get('town-cafe') as TownCafe, 2, 'd-phone001', clock.t));
    expect(tier(phone.get('town-cafe'))).toBe(1);
    await runCloudCycle(phone.ctx, { canApply: () => true });
    await runCloudCycle(computer.ctx, { canApply: () => true });
    expect(tier(phone.get('town-cafe'))).toBe(3);
    expect(tier(computer.get('town-cafe'))).toBe(3);
    expect(phone.get('town-cafe')).toEqual(computer.get('town-cafe'));
  });

  it('a rough shift on a browser that is up to date still eases the tier off, everywhere', async () => {
    const clock = { t: 1_000_000 };
    const table = new Table(clock);
    const computer = browser(table, clock);
    const phone = browser(table, clock);
    computer.write('town-cafe', shift(emptyTownCafe(), 9, 'd-laptop01', clock.t));
    await runCloudCycle(computer.ctx, { canApply: () => true });
    await runCloudCycle(phone.ctx, { canApply: () => true });
    expect(tier(phone.get('town-cafe'))).toBe(3);
    clock.t += 1000;
    phone.write('town-cafe', shift(phone.get('town-cafe') as TownCafe, -6, 'd-phone001', clock.t));
    await runCloudCycle(phone.ctx, { canApply: () => true });
    await runCloudCycle(computer.ctx, { canApply: () => true });
    // one tier at most a shift (cafe.ts skillKept)
    expect(tier(phone.get('town-cafe'))).toBe(2);
    expect(tier(computer.get('town-cafe'))).toBe(2);
  });

  // The computer sat idle, so its copy still holds the higher tier and the later stamp. What comes back from an idle copy
  // (syncMerge restoreLost) is only what theirs lacks: the tier is not one of those, here with `visits` dropped as well.
  it('also when the phone\'s clock is behind, and when an older build there dropped a field in the same write', async () => {
    for (const drops of [false, true]) {
      const clock = { t: 1_800_000_000_000 };
      const table = new Table(clock);
      const computer = browser(table, clock);
      const phone = browser(table, clock);
      computer.write('town-cafe', { ...shift(emptyTownCafe(), 9, 'd-laptop01', clock.t), visits: { shop: 3 } });
      await runCloudCycle(computer.ctx, { canApply: () => true });
      await runCloudCycle(phone.ctx, { canApply: () => true });
      clock.t += 60_000;
      const { visits, ...rest } = shift(phone.get('town-cafe') as TownCafe, -6, 'd-phone001', clock.t - 5 * 60_000);
      phone.write('town-cafe', drops ? rest : { ...rest, visits });
      await runCloudCycle(phone.ctx, { canApply: () => true });
      for (const b of [computer, phone, computer, phone]) await runCloudCycle(b.ctx, { canApply: () => true });
      for (const b of [computer, phone]) {
        expect(tier(b.get('town-cafe'))).toBe(2);
        expect((b.get('town-cafe') as TownCafe).visits).toEqual({ shop: drops ? 3 : 15 }); // (12 customers on the phone)
        expect(b.get('town-cafe')).toEqual(table.get('town-cafe'));
      }
    }
  });
});

// The browser side of account sync on a small fake page: the real controller, REST calls answered from memory.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import RootBoundary from '../../components/RootBoundary';
import type { StorageLike } from '../backup';
import type { Change, Row } from './remote';

const P = 'nghe-noi-am:';
const SESSION = 'sb-p-auth-token';
const user = { id: '11111111-2222-3333-4444-555555555555', email: 'a@b.c' };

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
    this.map.set(k, String(v));
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
}

class Input {
  type = 'text';
  value = '';
}

const lessons = (ids: string[]) => JSON.stringify(Object.fromEntries(ids.map((id) => [id, { completedAt: 5, bestScore: 1, attempts: 1 }])));
/** A stored session the local clock gives nine more minutes. */
const session = (at: string, rt: string) => ({ access_token: at, refresh_token: rt, expires_at: Math.floor(Date.now() / 1000) + 540, user });

const speaking = vi.hoisted(() => ({ id: null as number | null }));
vi.mock('../tts', () => ({ currentUtteranceId: () => speaking.id }));

function fakePage() {
  const storage = new Mem();
  const on = new Map<string, ((e: unknown) => void)[]>();
  const add = (n: string, f: (e: unknown) => void) => void on.set(n, [...(on.get(n) ?? []), f]);
  const location = { protocol: 'https:', origin: 'https://x', pathname: '/', hash: '#/', href: 'https://x/', reload: vi.fn(), assign: vi.fn() };
  const document = { visibilityState: 'visible', activeElement: null as unknown, querySelector: () => null, querySelectorAll: () => [], addEventListener: add };
  const window = {
    localStorage: storage,
    sessionStorage: new Mem(),
    location,
    addEventListener: add,
    removeEventListener() {},
    history: { replaceState() {} },
    setTimeout: (f: () => void, ms: number) => setTimeout(f, ms),
    setInterval: () => 0,
    confirm: () => true,
  };
  const globals = { window, document, localStorage: storage, sessionStorage: window.sessionStorage, HTMLInputElement: Input, HTMLTextAreaElement: class {}, navigator: { userAgent: 'Edg/1 Windows' } };
  for (const [k, v] of Object.entries(globals)) vi.stubGlobal(k, v);
  return { storage, location, document, fire: (n: string) => (on.get(n) ?? []).slice().forEach((f) => f({})) };
}

/** The account: its rows, the one access token it takes, and gates that can hold the next answer. */
function account() {
  const a = { rows: new Map<string, Row>(), seq: 100, token: 'AT', refreshes: [] as string[], refreshStatus: 200, writes: 0, revoked: [] as string[], gate: null as Promise<void> | null, tokenGate: null as Promise<void> | null, writeGate: null as Promise<void> | null, write };
  function write(changes: Change[]) {
    for (const c of changes) if ((a.rows.get(c.key)?.rev ?? null) !== c.base) return { ok: false, error: 'conflict', key: c.key };
    const revs: Record<string, number> = {};
    for (const c of changes) {
      if (c.value === null) a.rows.delete(c.key);
      else a.rows.set(c.key, { key: c.key, value: c.value, rev: (revs[c.key] = ++a.seq), updatedAt: 1 });
    }
    return { ok: true, revs };
  }
  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    const answer = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
    if (url.includes('/auth/v1/logout')) {
      a.revoked.push((init.headers as Record<string, string>).Authorization);
      return answer(200, {});
    }
    if (url.includes('/auth/v1/token')) {
      a.refreshes.push((JSON.parse(String(init.body)) as { refresh_token: string }).refresh_token);
      if (a.tokenGate) await a.tokenGate;
      return a.refreshStatus === 200 ? answer(200, session('AT2', 'RT2')) : answer(a.refreshStatus, {});
    }
    if ((init.headers as Record<string, string>).Authorization !== `Bearer ${a.token}`) return answer(401, { code: 'PGRST303' });
    if (url.includes('nna_sync_write')) {
      a.writes++;
      if (a.writeGate) await a.writeGate;
      return answer(200, write((JSON.parse(String(init.body)) as { changes: Change[] }).changes));
    }
    if (a.gate) await a.gate;
    const rows = [...a.rows.values()].map((r) => ({ ...r, updated_at: '2026-12-01T00:00:00Z' }));
    return answer(200, url.includes('key=in.') ? rows.filter((r) => url.includes(`"${r.key}"`)) : rows);
  });
  return a;
}

const settle = () => new Promise((r) => setTimeout(r, 25));

/** Loads the page: a fresh copy of the modules, the boot sync done. */
async function boot() {
  vi.resetModules();
  (await import('./config'))._setCloudConfig({ url: 'https://p.supabase.co', key: 'k', webAppUrl: 'https://x/' });
  const c = await import('./cloudController');
  await c.initCloudSync(1500);
  await settle();
  return { c, quiet: await import('./quietApply') };
}

let page: ReturnType<typeof fakePage>;
let acc: ReturnType<typeof account>;
beforeEach(() => {
  speaking.id = null;
  page = fakePage();
  acc = account();
  page.storage.setItem(SESSION, JSON.stringify(session('AT', 'RT')));
  page.storage.setItem(P + 'lessons-progress', lessons(['l1']));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** Another machine practised, and this page is in use: it knows of the newer data and waits. */
async function remoteNewer() {
  const b = await boot();
  acc.write([{ key: 'lessons-progress', value: lessons(['l1', 'l2']), base: acc.rows.get('lessons-progress')!.rev }]);
  page.fire('pointerdown');
  page.fire('online');
  await settle();
  expect(b.c.getCloudState().status).toBe('remote-newer');
  return b;
}

describe('the rescue card', () => {
  it("clears this browser only: the account's data comes back at the next load", async () => {
    await boot();
    expect([...acc.rows.keys()]).toEqual(['lessons-progress']);
    (new RootBoundary({ children: null }) as unknown as { reset: () => void }).reset();
    expect(page.location.reload).toHaveBeenCalled();
    expect(page.storage.getItem(P + 'lessons-progress')).toBeNull();
    await boot();
    expect(acc.rows.get('lessons-progress')?.value).toBe(lessons(['l1']));
    expect(page.storage.getItem(P + 'lessons-progress')).toBe(lessons(['l1']));
  });

  it("in admin mode clears the sandbox and leaves the real account's sync base alone", async () => {
    await boot();
    const base = page.storage.getItem('nghe-noi-am-device:cloud-sync');
    expect(base).toContain(user.id);
    page.storage.setItem('nghe-noi-am-device:admin', '1');
    page.storage.setItem('nghe-noi-am-admin:stats', '{}');
    vi.resetModules();
    const Admin = (await import('../../components/RootBoundary')).default;
    (new Admin({ children: null }) as unknown as { reset: () => void }).reset();
    expect(page.storage.getItem('nghe-noi-am-admin:stats')).toBeNull();
    expect(page.storage.getItem('nghe-noi-am-device:cloud-sync')).toBe(base);
  });
});

describe('newer account data and the page in use', () => {
  it('a page change takes it in and reloads before anything is written', async () => {
    await remoteNewer();
    page.storage.setItem(P + 'pairs-progress', '{"x":1}');
    page.location.hash = '#/media';
    page.fire('pointerdown'); // the click on the menu
    page.fire('hashchange');
    await settle();
    expect(page.location.reload).toHaveBeenCalledTimes(1);
    expect(page.storage.getItem(P + 'lessons-progress')).toBe(lessons(['l1', 'l2']));
    expect(acc.writes).toBe(1); // the first sync's: this one is left to the next load
    await boot();
    expect(acc.rows.get('pairs-progress')?.value).toBe('{"x":1}');
    expect(page.location.reload).toHaveBeenCalledTimes(1);
  });

  it('a page hidden with practice still to send sends it before it reloads', async () => {
    await remoteNewer();
    page.storage.setItem(P + 'pairs-progress', '{"x":1}');
    page.document.visibilityState = 'hidden';
    page.fire('visibilitychange');
    await settle();
    expect(acc.rows.get('pairs-progress')?.value).toBe('{"x":1}');
    expect(page.storage.getItem(P + 'lessons-progress')).toBe(lessons(['l1', 'l2']));
    expect(page.location.reload).toHaveBeenCalledTimes(1);
  });

  it('a page shown again while that is being sent reloads at once: its stores hold the old copies', async () => {
    await remoteNewer();
    page.storage.setItem(P + 'pairs-progress', '{"x":1}');
    page.document.visibilityState = 'hidden';
    acc.writeGate = new Promise<void>(() => {});
    page.fire('visibilitychange');
    await settle();
    expect(page.location.reload).not.toHaveBeenCalled();
    page.document.visibilityState = 'visible';
    page.fire('visibilitychange');
    expect(page.location.reload).toHaveBeenCalledTimes(1);
    acc.writeGate = null;
    await boot();
    expect(acc.rows.get('pairs-progress')?.value).toBe('{"x":1}');
    expect(acc.rows.get('lessons-progress')?.value).toBe(lessons(['l1', 'l2']));
  });

  it('never reloads under what was typed on the new page while the request ran', async () => {
    const { c } = await remoteNewer();
    let open = () => {};
    acc.gate = new Promise<void>((r) => (open = r));
    page.location.hash = '#/dictation';
    page.fire('hashchange');
    await settle();
    page.document.activeElement = Object.assign(new Input(), { value: 'i want to go' });
    page.fire('keydown');
    open();
    await settle();
    expect(page.location.reload).not.toHaveBeenCalled();
    expect(c.getCloudState().status).toBe('remote-newer');
  });

  it('data taken in, then a second try that cannot take the rest: the page still reloads, its stores hold the old copies', async () => {
    const b = await boot();
    acc.write([{ key: 'lessons-progress', value: lessons(['l1', 'l2']), base: acc.rows.get('lessons-progress')!.rev }]);
    // the last page took data in and could not send: this one goes on to its write
    const meta = JSON.parse(page.storage.getItem('nghe-noi-am-device:cloud-sync')!) as object;
    page.storage.setItem('nghe-noi-am-device:cloud-sync', JSON.stringify({ ...meta, held: true, dirty: true }));
    page.storage.setItem(P + 'lessons-progress', lessons(['l1', 'l3']));
    let open = () => {};
    acc.writeGate = new Promise<void>((r) => (open = r));
    page.fire('online');
    await settle();
    expect(page.storage.getItem(P + 'lessons-progress')).toBe(lessons(['l1', 'l3', 'l2']));
    acc.write([{ key: 'lessons-progress', value: lessons(['l1', 'l2', 'l4']), base: acc.rows.get('lessons-progress')!.rev }]);
    page.fire('pointerdown'); // the learner is back
    open();
    await settle();
    expect(page.location.reload).toHaveBeenCalledTimes(1);
    expect(b.c.getCloudState().status).toBe('remote-newer');
  });

  it('the same when the page has just started: taken in after the first render, it reloads', async () => {
    await boot();
    acc.write([{ key: 'lessons-progress', value: lessons(['l1', 'l2']), base: acc.rows.get('lessons-progress')!.rev }]);
    const meta = JSON.parse(page.storage.getItem('nghe-noi-am-device:cloud-sync')!) as object;
    page.storage.setItem('nghe-noi-am-device:cloud-sync', JSON.stringify({ ...meta, held: true, dirty: true }));
    page.storage.setItem(P + 'lessons-progress', lessons(['l1', 'l3']));
    let come = () => {};
    let open = () => {};
    acc.gate = new Promise<void>((r) => (come = r));
    acc.writeGate = new Promise<void>((r) => (open = r));
    vi.resetModules();
    (await import('./config'))._setCloudConfig({ url: 'https://p.supabase.co', key: 'k', webAppUrl: 'https://x/' });
    const c = await import('./cloudController');
    await c.initCloudSync(20); // the rows take longer than the start may wait
    come();
    await settle();
    expect(page.storage.getItem(P + 'lessons-progress')).toBe(lessons(['l1', 'l3', 'l2']));
    acc.write([{ key: 'lessons-progress', value: lessons(['l1', 'l2', 'l4']), base: acc.rows.get('lessons-progress')!.rev }]);
    page.document.activeElement = Object.assign(new Input(), { value: 'i want to go' });
    page.fire('pointerdown');
    open();
    await settle();
    expect(page.location.reload).toHaveBeenCalledTimes(1);
  });

  it('the same before the first render: nothing to reload, the banner says there is more', async () => {
    await boot();
    acc.write([{ key: 'lessons-progress', value: lessons(['l1', 'l2']), base: acc.rows.get('lessons-progress')!.rev }]);
    page.storage.setItem(P + 'lessons-progress', lessons(['l1', 'l3']));
    page.storage.removeItem('nghe-noi-am-sync-applied');
    let open = () => {};
    acc.writeGate = new Promise<void>((r) => (open = r));
    vi.resetModules();
    (await import('./config'))._setCloudConfig({ url: 'https://p.supabase.co', key: 'k', webAppUrl: 'https://x/' });
    const c = await import('./cloudController');
    await c.initCloudSync(20); // the write takes longer than the start may wait
    acc.write([{ key: 'lessons-progress', value: lessons(['l1', 'l2', 'l4']), base: acc.rows.get('lessons-progress')!.rev }]);
    page.document.activeElement = Object.assign(new Input(), { value: 'i want to go' });
    open();
    await settle();
    expect(page.location.reload).not.toHaveBeenCalled();
    expect(c.getCloudState().status).toBe('remote-newer');
    expect(page.storage.getItem('nghe-noi-am-sync-applied')).not.toBeNull(); // the other tabs hold old copies
    expect(page.storage.getItem(P + 'lessons-progress')).toBe(lessons(['l1', 'l3', 'l2']));
  });

  it('a hidden tab waits while a line is spoken or a recording plays, though the document holds no <audio>', async () => {
    const { quiet } = await remoteNewer();
    page.document.visibilityState = 'hidden';
    speaking.id = 3;
    page.fire('visibilitychange');
    await settle();
    speaking.id = null;
    const done = quiet.markPlaying();
    page.fire('visibilitychange');
    await settle();
    expect(page.location.reload).not.toHaveBeenCalled();
    done();
    page.fire('visibilitychange');
    await settle();
    expect(page.location.reload).toHaveBeenCalledTimes(1);
  });
});

describe('an AI answer on its way', () => {
  it('keeps the page from reloading, hidden or changed, until it has come', async () => {
    await remoteNewer();
    const { whileAiRuns } = await import('../ai/running');
    let answer: (text: string) => void = () => {};
    const asked = whileAiRuns(() => new Promise<string>((r) => (answer = r)));
    page.document.visibilityState = 'hidden';
    page.fire('visibilitychange');
    page.location.hash = '#/dictation';
    page.fire('hashchange');
    await settle();
    expect(page.location.reload).not.toHaveBeenCalled();
    answer('hi');
    expect(await asked).toBe('hi');
    page.fire('visibilitychange');
    await settle();
    expect(page.location.reload).toHaveBeenCalledTimes(1);
  });
});

describe("the code for the portable file's sign-in", () => {
  /** The web app opened by the file's sign-in: the code is shown, and another machine's data is known a moment later. */
  async function codeShown() {
    await boot();
    acc.write([{ key: 'lessons-progress', value: lessons(['l1', 'l2']), base: acc.rows.get('lessons-progress')!.rev }]);
    const kept = page.storage.map;
    page = fakePage(); // a new page of the same browser
    page.storage.map = kept;
    page.location.href = 'https://x/?nna_login=portable&code=abcdefgh-1234';
    let open = () => {};
    acc.gate = new Promise<void>((r) => (open = r));
    const { c } = await boot(); // the first render comes before the answer
    expect(c.getCloudState().portableCode).toBe('abcdefgh-1234');
    open();
    await settle();
    return c;
  }

  it('is not reloaded away by newer account data while it is on the screen', async () => {
    const c = await codeShown();
    page.location.hash = '#/dictation';
    page.fire('hashchange');
    await settle();
    expect(page.location.reload).not.toHaveBeenCalled();
    c.clearPortableCode();
    page.document.visibilityState = 'hidden';
    page.fire('visibilitychange');
    await settle();
    expect(page.location.reload).toHaveBeenCalledTimes(1);
    expect(page.storage.getItem(P + 'lessons-progress')).toBe(lessons(['l1', 'l2']));
  });

  it('holds the page for ten minutes only: "Xong" never pressed, the tab syncs again', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const shown = Date.now();
    const c = await codeShown();
    acc.token = 'AT2'; // the access token runs out meanwhile and is refreshed
    vi.setSystemTime(shown + 10 * 60_000 - 1);
    page.location.hash = '#/dictation';
    page.fire('hashchange');
    await settle();
    expect(page.location.reload).not.toHaveBeenCalled();
    expect(c.getCloudState().status).toBe('remote-newer');
    vi.setSystemTime(shown + 10 * 60_000);
    page.location.hash = '#/drill';
    page.fire('hashchange');
    await settle();
    expect(page.location.reload).toHaveBeenCalledTimes(1);
    expect(page.storage.getItem(P + 'lessons-progress')).toBe(lessons(['l1', 'l2']));
  });

  it('is not typed text: copied by hand and still selected in its field, a hidden tab syncs after the ten minutes', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const shown = Date.now();
    await codeShown();
    acc.token = 'AT2';
    const hideWith = async (value: string) => {
      page.document.activeElement = Object.assign(new Input(), { value });
      page.document.visibilityState = 'hidden';
      page.fire('visibilitychange');
      await settle();
    };
    vi.setSystemTime(shown + 10 * 60_000 - 1);
    await hideWith('abcdefgh-1234');
    vi.setSystemTime(shown + 10 * 60_000);
    await hideWith('i want to go'); // what the learner typed still holds the page
    expect(page.location.reload).not.toHaveBeenCalled();
    await hideWith('abcdefgh-1234');
    expect(page.location.reload).toHaveBeenCalledTimes(1);
    expect(page.storage.getItem(P + 'lessons-progress')).toBe(lessons(['l1', 'l2']));
  });
});

describe('a change made while a cycle is writing', () => {
  /** A write held on its way, a second change made meanwhile, and the tab hidden after it. */
  async function changedDuringWrite() {
    const { c } = await boot();
    const { saveJSON } = await import('../storage');
    let open = () => {};
    let fail = () => {};
    acc.writeGate = new Promise<void>((yes, no) => {
      open = yes;
      fail = () => no(new TypeError('Failed to fetch'));
    });
    saveJSON('pairs-progress', { a: 1 });
    page.document.visibilityState = 'hidden';
    page.fire('visibilitychange');
    await settle();
    saveJSON('pairs-progress', { a: 1, b: 2 });
    page.fire('visibilitychange');
    return { c, open, fail };
  }

  it('goes out in one more cycle once that one is done, though the tab is hidden', async () => {
    const { c, open } = await changedDuringWrite();
    const before = acc.writes;
    open();
    await settle();
    expect([c.getCloudState().status, acc.rows.get('pairs-progress')?.value]).toEqual(['synced', '{"a":1,"b":2}']);
    await settle();
    expect(acc.writes).toBe(before + 1);
  });

  it('waits for the next occasion when the write failed: an error never starts a cycle by itself', async () => {
    const { c, fail } = await changedDuringWrite();
    const before = acc.writes;
    fail();
    await settle();
    await settle();
    expect(c.getCloudState().status).toBe('offline');
    expect(acc.writes).toBe(before);
  });
});

describe('a token refresh still on its way when the learner signs out', () => {
  async function refreshing() {
    const { c } = await boot();
    acc.token = 'AT2';
    let open = () => {};
    acc.tokenGate = new Promise<void>((r) => (open = r));
    page.fire('online');
    await settle();
    expect(acc.refreshes).toEqual(['RT']);
    return { c, open };
  }

  it('is not stored: the browser stays signed out and the new session is ended', async () => {
    const { c, open } = await refreshing();
    await c.signOutCloud();
    open();
    await settle();
    expect(c.getCloudState().status).toBe('signed-out');
    expect(page.storage.getItem(SESSION)).toBeNull();
    expect(acc.revoked).toContain('Bearer AT2');
    page.fire('online');
    await settle();
    expect(acc.refreshes).toEqual(['RT']);
  });

  it('is not stored either when another tab signed out, or signed another account in', async () => {
    const other = JSON.stringify({ ...session('AT9', 'RT9'), user: { id: '99999999-2222-3333-4444-555555555555' } });
    for (const now of [null, other]) {
      page.storage.setItem(SESSION, JSON.stringify(session('AT', 'RT')));
      acc.token = 'AT';
      acc.refreshes = [];
      acc.tokenGate = null;
      const { open } = await refreshing();
      if (now === null) page.storage.removeItem(SESSION);
      else page.storage.setItem(SESSION, now);
      open();
      await settle();
      expect(page.storage.getItem(SESSION)).toBe(now);
    }
  });
});

describe('a token the server refuses before its time by this clock', () => {
  it('is refreshed once and the session goes on', async () => {
    const { c } = await boot();
    acc.token = 'AT2';
    page.fire('online');
    await settle();
    expect(c.getCloudState().status).toBe('synced');
    expect(acc.refreshes).toEqual(['RT']);
    expect(page.storage.getItem(SESSION)).toContain('RT2');
  });

  it('is taken from another tab that refreshed it, without spending the refresh token again', async () => {
    const { c } = await boot();
    acc.token = 'AT2';
    let open = () => {};
    acc.gate = new Promise<void>((r) => (open = r));
    page.storage.setItem(SESSION, JSON.stringify(session('AT2', 'RT2')));
    page.fire('online');
    open();
    await settle();
    expect(c.getCloudState().status).toBe('synced');
    expect(acc.refreshes).toEqual([]);
  });

  it('ends the session as well when data was taken in just before', async () => {
    await boot();
    acc.write([{ key: 'lessons-progress', value: lessons(['l1', 'l2']), base: acc.rows.get('lessons-progress')!.rev }]);
    page.storage.setItem(P + 'lessons-progress', lessons(['l1', 'l3']));
    acc.refreshStatus = 400;
    // (the write after it is refused)
    const put = page.storage.setItem.bind(page.storage);
    page.storage.setItem = (k: string, v: string) => {
      put(k, v);
      if (k === P + 'lessons-progress') acc.token = 'none';
    };
    const { c } = await boot();
    expect(page.storage.getItem(P + 'lessons-progress')).toBe(lessons(['l1', 'l3', 'l2']));
    expect(c.getCloudState().status).toBe('expired');
    expect(page.storage.getItem(SESSION)).toBeNull();
  });

  it('ends the session when the refresh is refused or the new token is too, and only then', async () => {
    for (const how of ['refresh refused', 'new token refused', 'server busy'] as const) {
      page.storage.setItem(SESSION, JSON.stringify(session('AT', 'RT')));
      acc.token = 'AT';
      acc.refreshStatus = 200;
      acc.refreshes = [];
      const { c } = await boot();
      acc.token = 'none';
      if (how !== 'new token refused') acc.refreshStatus = how === 'server busy' ? 503 : 400;
      page.fire('online');
      await settle();
      expect(c.getCloudState().status, how).toBe(how === 'server busy' ? 'error' : 'expired');
      expect(page.storage.getItem(SESSION) === null, how).toBe(how !== 'server busy');
      expect(acc.refreshes, how).toEqual(['RT']);
    }
  });
});

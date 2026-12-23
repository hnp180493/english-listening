// Browser side of account sync (Google sign-in, Supabase): the session in device-local storage, token refresh, the
// sign-in redirect and the portable file's code hand-over, timers and page lifecycle, and a small store the UI
// subscribes to. Decisions are in cloudSync.ts (pure, unit-tested); requests in auth.ts and remote.ts.
// Without a configured project (config.ts) every export is a no-op and the status stays 'off'.

import { useSyncExternalStore } from 'react';
import type { StorageLike } from '../backup';
import { CLOUD_META_KEY, deviceLabelFrom, SYNC_APPLIED_KEY } from '../syncShared';
import { isDeviceLocalKey, onAppWrite } from '../storage';
import { withSyncLock } from '../syncLock';
import { aiRunning } from '../ai/running';
import { currentUtteranceId } from '../tts';
import {
  authorizeUrl,
  challengeFor,
  cleanCallbackUrl,
  exchangeCode,
  needsRefresh,
  newVerifier,
  parseSession,
  readCallback,
  sessionFromShared,
  sharedSessionKey,
  redirectTarget,
  refreshSession,
  signOutRemote,
  type CloudSession,
  type CloudUser,
} from './auth';
import { emptyCloudMeta, parseCloudMeta, runCloudCycle, type CloudMeta, type CloudMetaStore, type CloudResult } from './cloudSync';
import { cloudConfig, type CloudConfig } from './config';
import { CloudError, restStore, type CloudStore } from './remote';
import { devicesFromRows, parseAttempt, parseDevicesSeen, syncNowMessage, type AttemptRecord, type DeviceSeen } from './syncStatus';
import { fetchSharedDays, type SharedDay } from './shared';
import { playingUnseen, quietToApply, RELOAD_GAP_MS, type QuietMoment } from './quietApply';
import { parseHash } from '../nav';
import { tl } from '../../i18n';

// Device-local (the AI layer's prefix): never exported, imported, synced, or removed by "Xóa dữ liệu".
const SESSION_KEY = 'nghe-noi-am-device:cloud-session';
const META_KEY = CLOUD_META_KEY;
const PKCE_KEY = 'nghe-noi-am-device:cloud-pkce';
/** What the status card shows: the last attempt and the devices seen in the account (per account). */
const STATUS_KEY = 'nghe-noi-am-device:cloud-status';
/** A sign-in started more than this long ago is forgotten (Supabase keeps the code for a few minutes only). */
const PKCE_MAX_AGE_MS = 30 * 60_000;
/** The portable file's code keeps the page from reloading this long: after that it is spent, "Xong" pressed or not. */
const PORTABLE_CODE_HOLD_MS = 10 * 60_000;

const DEBOUNCE_MS = 4000;
const CHECK_INTERVAL_MS = 30_000;
const TICK_MS = 5 * 60_000;

// ───────────────────────── state ─────────────────────────

export type CloudStatus =
  | 'off' // no project configured in this build: the feature is hidden
  | 'signed-out'
  | 'signing-in'
  | 'checking'
  | 'synced'
  | 'pending'
  | 'syncing'
  | 'remote-newer' // the account holds newer data; taken in (with a reload) at the next quiet moment (quietApply.ts)
  | 'offline' // network unreachable: retried quietly
  | 'expired' // the session ended: sign in again
  | 'error';

export interface CloudState {
  status: CloudStatus;
  user: CloudUser | null;
  lastSyncAt: number | null;
  error: string | null;
  /** Web page opened by the portable file's sign-in: the code to paste into the file. */
  portableCode: string | null;
  /** Portable file: sign-in started in the web app, waiting for the pasted code. */
  awaitingCode: boolean;
  /** One-off message for Cài đặt after the redirect ("Đã đăng nhập…", "Đã hủy…"). */
  notice: { kind: 'ok' | 'error'; text: string } | null;
  bannerDismissed: boolean;
  /**
   * This browser used the folder sync (retired 2026-11-22) and is not signed in: say once that syncing now goes
   * through the Google account.
   */
  folderRetired: boolean;
  /** The label this browser writes next to its rows ("Edge · Windows"). */
  deviceLabel: string;
  /** The last cycle that ended on this browser, worked or not (null before the first). */
  lastAttempt: AttemptRecord | null;
  /** This browser has changes the account does not have yet. */
  dirty: boolean;
  /** Devices that last wrote rows of the account, from the last time its rows were read; null before that. */
  devices: DeviceSeen[] | null;
}

let state: CloudState = {
  status: 'off',
  user: null,
  lastSyncAt: null,
  error: null,
  portableCode: null,
  awaitingCode: false,
  notice: null,
  bannerDismissed: false,
  folderRetired: false,
  deviceLabel: '',
  lastAttempt: null,
  dirty: false,
  devices: null,
};
const listeners = new Set<() => void>();

function setState(patch: Partial<CloudState>): void {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn());
}

export function getCloudState(): CloudState {
  return state;
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useCloudSync(): CloudState {
  return useSyncExternalStore(subscribe, getCloudState, getCloudState);
}

/** True when this build has a project to sign in to. */
export function cloudAvailable(): boolean {
  return cloudConfig() !== null;
}

/** The portable file opened from disk: the sign-in has to go through the web app. */
export function isPortableFile(): boolean {
  try {
    return window.location.protocol === 'file:';
  } catch {
    return false;
  }
}

// ───────────────────────── device-local storage ─────────────────────────

function ls(): Storage | null {
  try {
    const s = window.localStorage;
    void s.length;
    return s;
  } catch {
    return null;
  }
}

function readJSON(key: string): unknown {
  try {
    const raw = ls()?.getItem(key);
    return raw == null ? null : (JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

function writeJSON(key: string, v: unknown): void {
  try {
    ls()?.setItem(key, JSON.stringify(v));
  } catch {
    // storage blocked: works for this page only
  }
}

function remove(key: string): void {
  try {
    ls()?.removeItem(key);
  } catch {
    // ignore
  }
}

const metaStore: CloudMetaStore = {
  load(): CloudMeta {
    let raw: string | null = null;
    try {
      raw = ls()?.getItem(META_KEY) ?? null;
    } catch {
      raw = null;
    }
    return parseCloudMeta(raw);
  },
  save(m: CloudMeta) {
    writeJSON(META_KEY, m);
  },
};

function saveStatusRecord(): void {
  if (!session) return;
  writeJSON(STATUS_KEY, { userId: session.user.id, attempt: state.lastAttempt, devices: state.devices });
}

/** The stored status of the account this browser is signed in with (another account's is not shown). */
function loadStatusRecord(userId: string): Pick<CloudState, 'lastAttempt' | 'devices'> {
  const v = readJSON(STATUS_KEY);
  const o = v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  if (o.userId !== userId) return { lastAttempt: null, devices: null };
  return { lastAttempt: parseAttempt(o.attempt), devices: parseDevicesSeen(o.devices) };
}

let session: CloudSession | null = null;

let sharedKeyMemo: string | null | undefined;

/** Where supabase-js (daily-english, same origin on dailyenglish.qzz.io) keeps its session: one sign-in for both (auth.ts). */
function sharedKey(): string | null {
  if (sharedKeyMemo === undefined) {
    const cfg = cloudConfig();
    sharedKeyMemo = cfg ? sharedSessionKey(cfg.url) : null;
  }
  return sharedKeyMemo;
}

/** The shared session first; this app's own older copy only where there is none (a sign-in before 2026-12-19). */
function loadSession(): CloudSession | null {
  const k = sharedKey();
  const shared = k ? sessionFromShared(readJSON(k)) : null;
  return shared ?? parseSession(readJSON(SESSION_KEY));
}

function saveSession(s: CloudSession, stored?: Record<string, unknown>): void {
  session = s;
  const k = sharedKey();
  if (k && stored) {
    writeJSON(k, stored);
    remove(SESSION_KEY);
  } else {
    writeJSON(SESSION_KEY, s);
  }
}

/**
 * Also ends the shared session, signing daily-english out on the same origin: always on "Đăng xuất" (`everywhere`),
 * otherwise (a refused token) only while it still holds the token this page used. daily-english may have refreshed it
 * meanwhile, and its newer session must survive.
 */
function dropSession(everywhere = false): void {
  const was = session;
  session = null;
  remove(SESSION_KEY);
  const k = sharedKey();
  if (!k) return;
  const cur = sessionFromShared(readJSON(k));
  if (cur && (everywhere || (was && cur.refreshToken === was.refreshToken))) remove(k);
}

interface PendingSignIn {
  verifier: string;
  at: number;
}

function readPkce(): PendingSignIn | null {
  const v = readJSON(PKCE_KEY);
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  if (typeof o.verifier !== 'string' || typeof o.at !== 'number' || Date.now() - o.at > PKCE_MAX_AGE_MS) return null;
  return { verifier: o.verifier, at: o.at };
}

// ───────────────────────── token ─────────────────────────

const doFetch = (input: string, init?: RequestInit) => fetch(input, init);

/** Runs `fn` while holding a cross-tab lock where the browser has one (two tabs must not spend one refresh token). */
async function withRefreshLock<T>(fn: () => Promise<T>): Promise<T> {
  const locks = (navigator as Navigator & { locks?: { request: (n: string, f: () => Promise<T>) => Promise<T> } }).locks;
  // supabase-js's own lock name for the shared session: daily-english's tabs never refresh at the same moment
  const k = sharedKey();
  if (locks && typeof locks.request === 'function') return locks.request(k ? `lock:${k}` : 'nghe-noi-am-cloud-refresh', fn);
  return fn();
}

let refreshing: Promise<string> | null = null;

/**
 * A valid access token, refreshed when it is about to run out, or when it is still the one the server `refused` (this
 * machine's clock may run slow). Throws CloudError('auth' | 'network').
 */
async function accessToken(cfg: CloudConfig, refused?: string): Promise<string> {
  const good = (s: CloudSession) => s.accessToken !== refused && !needsRefresh(s, Date.now());
  // another tab may have refreshed (or signed out) meanwhile
  const stored = loadSession();
  if (!stored) {
    session = null;
    throw new CloudError('auth', 'Bạn đã đăng xuất.');
  }
  if (!session || stored.expiresAt > session.expiresAt || stored.user.id !== session.user.id) session = stored;
  if (good(session)) return session.accessToken;
  if (!refreshing) {
    refreshing = withRefreshLock(async () => {
      const again = loadSession();
      if (!again) throw new CloudError('auth', 'Bạn đã đăng xuất.'); // while this waited for the lock
      session = again; // the token spent below: what dropSession compares with
      if (good(again)) return again.accessToken;
      const e = epoch;
      const r = await refreshSession(cfg, again.refreshToken, doFetch);
      if (r.ok) {
        // signed out meanwhile, here or in another tab (or another account signed in): storing it would undo that
        if (epoch !== e || loadSession()?.user.id !== again.user.id) {
          void signOutRemote(cfg, r.session.accessToken, doFetch);
          throw new CloudError('auth', 'Bạn đã đăng xuất.');
        }
        saveSession(r.session, r.stored);
        return r.session.accessToken;
      }
      if (r.kind === 'invalid') {
        dropSession();
        throw new CloudError('auth', r.message);
      }
      throw new CloudError(r.kind === 'network' ? 'network' : 'server', r.message);
    }).finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

// ───────────────────────── cycles ─────────────────────────

let changeCounter = 0;
let debounceId: ReturnType<typeof setTimeout> | null = null;
let lastCheck = 0;
/** Bumped on sign-in / sign-out: a cycle started for another session leaves the state alone. */
let epoch = 0;

function appStorage(): StorageLike | null {
  return ls();
}

function deviceLabel(): string {
  try {
    return deviceLabelFrom(navigator.userAgent);
  } catch {
    return '';
  }
}

function signedIn(): boolean {
  return session !== null && state.status !== 'expired';
}

/** Account data was taken in on a hidden page that is still sending its own changes; it reloads after that. */
let appliedHidden = false;

/**
 * A drawn page in view reloads right after data was applied. A hidden one sends its own changes first (a phone may
 * suspend it before the reloaded page could); shown again before that is done, it reloads at once.
 */
function inView(): boolean {
  if (visible()) return true;
  appliedHidden = true;
  return false;
}

function run(canApply: () => boolean, rendered: () => boolean = inView): Promise<CloudResult> {
  const cfg = cloudConfig();
  return withSyncLock(async (): Promise<CloudResult> => {
    const storage = appStorage();
    const s = session;
    if (!cfg || !s) return { kind: 'noop' };
    if (!storage) return { kind: 'error', error: 'apply', message: 'Trình duyệt đang chặn bộ nhớ của trang.' };
    const rest = restStore(cfg, (refused) => accessToken(cfg, refused), doFetch);
    const label = deviceLabel();
    const store: CloudStore = {
      ...rest,
      async list() {
        const rows = await rest.list();
        noteDevices(devicesFromRows(rows, label));
        return rows;
      },
    };
    return runCloudCycle(
      {
        storage,
        meta: metaStore,
        store,
        userId: s.user.id,
        device: label,
        now: () => Date.now(),
        changeCount: () => changeCounter,
      },
      { canApply, rendered },
    );
  });
}

/** The account's rows were read: remember which devices wrote them (shown in Cài đặt → Tài khoản). */
function noteDevices(devices: DeviceSeen[]): void {
  if (JSON.stringify(devices) === JSON.stringify(state.devices)) return;
  setState({ devices });
  saveStatusRecord();
}

/** A cycle ended on this browser: keep when and how, for the status card. */
function noteAttempt(res: CloudResult): void {
  const failed = res.kind === 'error' ? res.message : res.kind === 'applied' && res.writeError ? res.writeError : null;
  const lastAttempt: AttemptRecord = { at: Date.now(), ok: failed === null, error: failed };
  setState({ lastAttempt });
  saveStatusRecord();
}

function announceApplied(): void {
  try {
    window.localStorage.setItem(SYNC_APPLIED_KEY, String(Date.now()));
  } catch {
    // ignore
  }
}

/** Apply a result to the UI state. Returns true when this browser's data changed (the caller reloads). */
function settle(res: CloudResult, startedIn: number): boolean {
  const changed = res.kind === 'applied';
  if (changed) announceApplied();
  if (startedIn !== epoch) return changed;
  const meta = metaStore.load();
  noteAttempt(res);
  setState({ dirty: meta.dirty });
  switch (res.kind) {
    case 'noop':
    case 'pushed':
    case 'applied':
      if (res.kind === 'applied' && res.ended) {
        dropSession();
        setState({ status: 'expired', error: res.writeError ?? null, bannerDismissed: false });
        return changed;
      }
      setState({
        status: res.kind === 'applied' && res.newer ? 'remote-newer' : res.kind === 'applied' && res.writeError ? 'error' : meta.dirty ? 'pending' : 'synced',
        error: res.kind === 'applied' && res.writeError ? res.writeError : null,
        lastSyncAt: meta.lastSyncAt,
        ...(res.kind === 'applied' && res.newer ? { bannerDismissed: false } : {}),
      });
      return changed;
    case 'remote-newer':
      setState({ status: 'remote-newer', bannerDismissed: false });
      return false;
    case 'error':
      if (res.error === 'auth') {
        dropSession();
        setState({ status: 'expired', error: res.message, bannerDismissed: false });
      } else if (res.error === 'network') {
        setState({ status: 'offline', error: null });
      } else {
        const same = state.status === 'error' && state.error === res.message;
        setState({ status: 'error', error: res.message, bannerDismissed: same ? state.bannerDismissed : false });
      }
      return false;
  }
}

/**
 * Write local changes now. The account's newer data replaces this page's (and the page reloads) only at a quiet
 * moment (quietApply.ts: a hidden tab, a page not touched since it came into view, a page change); otherwise the cycle
 * writes nothing and the status stays 'remote-newer' until the next quiet moment.
 */
function flush(moment: QuietMoment = 'now'): Promise<CloudResult> | null {
  if (debounceId !== null) {
    clearTimeout(debounceId);
    debounceId = null;
  }
  if (!signedIn()) return null;
  if (state.status === 'syncing') {
    askedMeanwhile = true;
    return null;
  }
  setState({ status: 'syncing' });
  const e = epoch;
  const p = run(() => quietToApply(moment === 'page' ? 'landed' : moment, pageNow()));
  void p.then((r) => {
    if (settle(r, e)) autoReload();
    else sendRest(r);
  });
  return p;
}

/** A flush asked for while a cycle was running, whose snapshot may not hold that change. */
let askedMeanwhile = false;

/** After a cycle: the flush asked for meanwhile, once. An error or newer account data waits for the next occasion. */
function sendRest(done: CloudResult): void {
  const asked = askedMeanwhile;
  askedMeanwhile = false;
  if (asked && (done.kind === 'noop' || done.kind === 'pushed') && metaStore.load().dirty) flush();
}

const AUTO_RELOAD_KEY = 'nghe-noi-am-device:cloud-auto-reload';

/** Reload after taking account data by itself, noting when (this tab only), so it never reloads again right away. */
function autoReload(): void {
  try {
    window.sessionStorage.setItem(AUTO_RELOAD_KEY, String(Date.now()));
  } catch {
    // ignore
  }
  reload();
}

function justReloaded(): boolean {
  try {
    const at = Number(window.sessionStorage.getItem(AUTO_RELOAD_KEY));
    return at > 0 && Date.now() - at < RELOAD_GAP_MS;
  } catch {
    return false;
  }
}

/** The account holds something new: take it now if this is a quiet moment. */
function takeIfQuiet(moment: QuietMoment): void {
  if (state.status !== 'remote-newer' || !quietToApply(moment, pageNow())) return;
  flush(moment);
}

/** Since the page was opened or last came back into view, the learner pressed, clicked, touched or scrolled. */
let touched = false;

/** When the portable file's code came to this page. */
let portableCodeAt = 0;

function pageNow() {
  let hidden = false;
  let route = '';
  let typing = false;
  let dialog = false;
  let playing = false;
  try {
    hidden = document.visibilityState === 'hidden';
    route = parseHash(window.location.hash).id;
    const a = document.activeElement as HTMLElement | null;
    if (a) {
      // the portable file's code, copied by hand, stays selected in its field: nobody typed it
      if (a instanceof HTMLTextAreaElement) typing = a.value.trim() !== '';
      else if (a instanceof HTMLInputElement) typing = !['checkbox', 'radio', 'range', 'button', 'submit', 'color', 'file'].includes(a.type) && a.value.trim() !== '' && a.value !== state.portableCode;
      else if (a.isContentEditable) typing = (a.textContent ?? '').trim() !== '';
    }
    // the portable file's code is only in memory: a reload would take it away before it is copied
    const codeShown = state.portableCode !== null && Date.now() - portableCodeAt < PORTABLE_CODE_HOLD_MS;
    dialog = codeShown || !!document.querySelector('dialog[open], [role="dialog"], [aria-modal="true"]');
    playing = [...document.querySelectorAll('audio, video')].some((m) => {
      const el = m as HTMLMediaElement;
      return !el.paused && !el.ended;
    });
    // the app's clips play on elements the document does not hold, the browser voice on none
    playing ||= currentUtteranceId() !== null || playingUnseen();
  } catch {
    // no DOM: nothing known, nothing in the way
  }
  return { hidden, touched, route, typing, dialog, playing, asking: aiRunning(), justReloaded: justReloaded() };
}

function onLocalWrite(key?: string): void {
  if (typeof key === 'string' && isDeviceLocalKey(key)) return;
  changeCounter++;
  const m = metaStore.load();
  metaStore.save({ ...m, dirty: true, localChangedAt: Date.now() });
  if (!signedIn()) return;
  if (!state.dirty) setState({ dirty: true });
  if (state.status !== 'syncing' && state.status !== 'remote-newer') setState({ status: 'pending' });
  if (debounceId !== null) clearTimeout(debounceId);
  debounceId = setTimeout(() => {
    debounceId = null;
    flush();
  }, DEBOUNCE_MS);
}

/** Another device may have written: look again (throttled). */
function checkRemote(force = false): void {
  if (!signedIn() || state.status === 'syncing') return;
  if (state.status === 'remote-newer') {
    takeIfQuiet('now');
    return;
  }
  const now = Date.now();
  if (!force && now - lastCheck < CHECK_INTERVAL_MS) return;
  lastCheck = now;
  flush();
}

function visible(): boolean {
  try {
    return document.visibilityState !== 'hidden';
  } catch {
    return true;
  }
}

function attachListeners(): void {
  onAppWrite(onLocalWrite);
  try {
    const touch = () => {
      touched = true;
    };
    for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart']) window.addEventListener(ev, touch, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        if (state.status === 'remote-newer') takeIfQuiet('now');
        else if (metaStore.load().dirty) flush();
      } else if (appliedHidden) {
        autoReload();
      } else {
        // back in view: look at once, and take what another machine wrote before the learner does anything
        touched = false;
        checkRemote(true);
      }
    });
    // a page change is a quiet moment: the page left holds nothing any more (a new route, not new params: the town
    // changes its own, ?activity= / ?at=city, while the learner plays)
    let route = parseHash(window.location.hash).id;
    window.addEventListener('hashchange', () => {
      const next = parseHash(window.location.hash).id;
      if (next === route) return;
      route = next;
      touched = false; // nothing done on the new page yet
      if (state.status === 'remote-newer') takeIfQuiet('page');
      else checkRemote();
    });
    window.addEventListener('focus', () => checkRemote());
    window.addEventListener('online', () => checkRemote(true));
    window.addEventListener('pagehide', () => {
      if (metaStore.load().dirty) flush(); // best effort
    });
    window.setInterval(() => {
      if (visible()) checkRemote(true);
    }, TICK_MS);
    // signed in or out in another tab of the app
    window.addEventListener('storage', (e) => {
      // Another tab replaced the stored data with the account's. This tab's pages still hold the old values in
      // memory and would write them back over it: reload.
      if (e.key === SYNC_APPLIED_KEY && e.newValue !== null) {
        reload();
        return;
      }
      if (e.key !== SESSION_KEY && e.key !== sharedKey()) return;
      const s = loadSession();
      if (!s && session) {
        epoch++;
        session = null;
        setState({ status: 'signed-out', user: null, error: null });
      } else if (s && (!session || s.user.id !== session.user.id)) {
        epoch++;
        session = s;
        setState({ status: 'checking', user: s.user, error: null });
        checkRemote(true);
      } else if (s) {
        session = s;
      }
    });
  } catch {
    // no DOM
  }
}

function reload(): void {
  try {
    window.location.reload();
  } catch {
    // ignore
  }
}

function replaceUrl(url: string): void {
  try {
    window.history.replaceState(null, '', url);
  } catch {
    // ignore
  }
}

// ───────────────────────── boot ─────────────────────────

let initialized = false;

/**
 * Called once from main.tsx before the first render. Handles the return from Google, then, when signed in, starts
 * bringing this browser's data in step with the account. The first paint waits at most `budgetMs`; the cycle may
 * apply only within it. One that ends later writes nothing here and, only when the account holds something new, shows
 * the 'remote-newer' banner (never a reload under the learner). Mid-session flushes use `canApply: false` the same way.
 */
export async function initCloudSync(budgetMs = 1500): Promise<void> {
  if (initialized) return;
  initialized = true;
  if (typeof window === 'undefined') return;
  const hadFolder = retireFolderSync();
  const cfg = cloudConfig();
  if (!cfg) return; // feature off: status stays 'off'
  attachListeners();
  session = loadSession();
  setState({
    status: session ? 'checking' : 'signed-out',
    user: session?.user ?? null,
    lastSyncAt: metaStore.load().lastSyncAt,
    deviceLabel: deviceLabel(),
    dirty: metaStore.load().dirty,
    ...(session ? loadStatusRecord(session.user.id) : {}),
    folderRetired: !session && (hadFolder || readJSON(FOLDER_RETIRED_KEY) === 'pending'),
  });
  if (hadFolder && !session) writeJSON(FOLDER_RETIRED_KEY, 'pending');

  const cb = readCallback(window.location.href);
  if (cb.kind === 'error') {
    replaceUrl(cleanCallbackUrl(window.location.href));
    remove(PKCE_KEY);
    setState({ notice: { kind: 'error', text: cb.message } });
  } else if (cb.kind === 'code' && cb.portable && !isPortableFile()) {
    // started by the portable file: show the code to paste there, never use it here
    replaceUrl(cleanCallbackUrl(window.location.href));
    portableCodeAt = Date.now();
    setState({ portableCode: cb.code });
  } else if (cb.kind === 'code') {
    replaceUrl(cleanCallbackUrl(window.location.href));
    const pending = readPkce();
    remove(PKCE_KEY);
    if (!pending) {
      setState({ notice: { kind: 'error', text: 'Không tìm thấy lượt đăng nhập đang chờ trên trình duyệt này. Hãy bấm đăng nhập lại.' } });
    } else {
      // after the first render: a first sync may merge the account's data in, then the page reloads
      void finishSignIn(cfg, cb.code, pending.verifier);
      return;
    }
  }

  if (!session) return;
  const e = epoch;
  // Apply only while still before React (within the budget): main.tsx reads settings / stats / review again after this
  // returns, so nothing in memory is stale. A pull that ends later never replaces data under a learner who may be
  // typing (it used to reload the page then, 2026-12-01 → 2026-12-04): runCloudCycle writes nothing and returns
  // 'remote-newer', the usual "Có dữ liệu mới… Tải lại" banner. That happens only when the account really holds data
  // this browser does not (runCloudCycle asks `canApply` only when the merge would change something), so a slow pull
  // with nothing new still ends quietly as 'synced'.
  let leftBoot = false;
  let appliedLate = false;
  const work = run(() => {
    if (leftBoot) {
      // after the first render: only at a quiet moment, then the page reloads (React holds the old values)
      // (kept from an earlier try of this cycle, whose data is in already)
      const quiet = quietToApply('now', pageNow());
      appliedLate ||= quiet;
      return quiet;
    }
    return true;
  }, () => leftBoot && inView()).then((r) => {
    const changed = settle(r, e);
    if (changed && appliedLate) autoReload();
    return changed;
  });
  await Promise.race([
    work.catch(() => undefined),
    new Promise<void>((resolve) => {
      window.setTimeout(resolve, budgetMs);
    }),
  ]);
  leftBoot = true;
}

async function finishSignIn(cfg: CloudConfig, code: string, verifier: string): Promise<{ ok: boolean; message?: string }> {
  setState({ status: 'signing-in', error: null, notice: null });
  const r = await exchangeCode(cfg, code, verifier, doFetch);
  if (!r.ok) {
    setState({ status: session ? state.status : 'signed-out', notice: { kind: 'error', text: r.message } });
    return { ok: false, message: r.message };
  }
  epoch++;
  saveSession(r.session, r.stored);
  remove(PKCE_KEY);
  if (state.folderRetired) dismissFolderRetired();
  setState({ status: 'syncing', user: r.session.user, awaitingCode: false, bannerDismissed: false, ...loadStatusRecord(r.session.user.id) });
  const e = epoch;
  const res = await run(() => true);
  const changed = settle(res, e);
  const who = r.session.user.email ?? r.session.user.name ?? 'tài khoản Google';
  if (changed) {
    setState({ notice: { kind: 'ok', text: tl`Đã đăng nhập ${who} và gộp dữ liệu từ tài khoản. Đang tải lại…` } });
    window.setTimeout(reload, 700);
  } else {
    setState({ notice: { kind: 'ok', text: tl`Đã đăng nhập ${who}.` } });
    sendRest(res);
  }
  return { ok: true };
}

// ───────────────────────── actions for the UI ─────────────────────────

/**
 * "Đăng nhập bằng Google". Web: the page goes to Google and comes back. Portable file: the web app opens in a new tab
 * (Google cannot send the learner back to a file), and the learner pastes the code it shows.
 */
export async function signInWithGoogle(): Promise<{ ok: boolean; message?: string }> {
  const cfg = cloudConfig();
  if (!cfg) return { ok: false, message: 'Bản này chưa được cấu hình đăng nhập.' };
  let verifier: string;
  let challenge: string;
  try {
    verifier = newVerifier();
    challenge = await challengeFor(verifier);
  } catch {
    return { ok: false, message: 'Trình duyệt này không hỗ trợ đăng nhập an toàn (thiếu Web Crypto).' };
  }
  writeJSON(PKCE_KEY, { verifier, at: Date.now() });
  const url = authorizeUrl(cfg, redirectTarget(cfg, window.location), challenge);
  if (isPortableFile()) {
    // (no 'noopener': with it window.open always returns null and a blocked pop-up could not be told apart)
    const w = window.open(url, '_blank');
    setState({ awaitingCode: true, notice: null });
    return w === null ? { ok: true, message: 'Trình duyệt chặn cửa sổ mới. Hãy cho phép cửa sổ bật lên rồi bấm lại.' } : { ok: true };
  }
  window.location.assign(url);
  return { ok: true };
}

/** Portable file: the code the web app showed. */
export async function submitPortableCode(raw: string): Promise<{ ok: boolean; message?: string }> {
  const cfg = cloudConfig();
  if (!cfg) return { ok: false, message: 'Bản này chưa được cấu hình đăng nhập.' };
  const code = raw.trim();
  if (!/^[A-Za-z0-9._~-]{8,512}$/.test(code)) return { ok: false, message: 'Mã không đúng. Hãy chép lại nguyên mã.' };
  const pending = readPkce();
  if (!pending) return { ok: false, message: 'Lượt đăng nhập này đã quá hạn. Hãy bấm “Đăng nhập bằng Google” lại.' };
  return finishSignIn(cfg, code, pending.verifier);
}

export function cancelPortableSignIn(): void {
  remove(PKCE_KEY);
  setState({ awaitingCode: false });
}

export function clearPortableCode(): void {
  setState({ portableCode: null });
}

export function clearCloudNotice(): void {
  setState({ notice: null });
}

/** "Đồng bộ ngay" / banner "Tải lại": newer account data may replace local data, then the page reloads. */
export async function cloudSyncNow(): Promise<{ ok: boolean; text: string } | null> {
  if (!session) return null;
  if (debounceId !== null) {
    clearTimeout(debounceId);
    debounceId = null;
  }
  setState({ status: 'syncing', error: null });
  const e = epoch;
  const res = await run(() => true);
  if (settle(res, e)) reload();
  else sendRest(res);
  return syncNowMessage(res);
}

/** Write pending changes now, waiting at most `ms` (before a reload after import / clear). */
export async function flushCloudSync(ms = 2000): Promise<void> {
  const p = flush();
  if (p) await Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
}

/** "Đăng xuất": write what is pending, end the session here. Data on this browser and in the account stay. */
export async function signOutCloud(): Promise<void> {
  const cfg = cloudConfig();
  await flushCloudSync(3000);
  const s = session;
  epoch++;
  if (debounceId !== null) {
    clearTimeout(debounceId);
    debounceId = null;
  }
  dropSession(true);
  // the next sign-in (maybe another account) starts as a first connection: merge, never replace
  const m = metaStore.load();
  metaStore.save({ ...emptyCloudMeta(), localChangedAt: m.localChangedAt });
  remove(STATUS_KEY);
  setState({ status: 'signed-out', user: null, error: null, lastSyncAt: null, bannerDismissed: false, notice: null, lastAttempt: null, devices: null, dirty: false });
  if (cfg && s) await signOutRemote(cfg, s.accessToken, doFetch);
}

export function dismissCloudBanner(): void {
  if (state.folderRetired) dismissFolderRetired();
  setState({ bannerDismissed: true });
}

// ───────────────────────── the retired folder sync ─────────────────────────

/** Device-local: 'pending' until the one notice about the retired folder sync was dismissed or the learner signed in. */
const FOLDER_RETIRED_KEY = 'nghe-noi-am-device:folder-retired';
/** What the folder sync (retired 2026-11-22) kept in this browser: its bookkeeping, the folder handle and undo copy. */
const OLD_FOLDER_META_KEY = 'nghe-noi-am-sync';
const OLD_FOLDER_DB = 'nghe-noi-am-sync';
const OLD_FOLDER_UNDO_SESSION_KEY = 'nghe-noi-am-sync:undo';

/**
 * Forget the folder sync quietly: its bookkeeping and stored folder handle go, the learner's data stays exactly as it
 * is in this browser (it always lived in localStorage), and the file in the folder is left untouched. Returns true when
 * a folder had been connected here.
 */
function retireFolderSync(): boolean {
  let hadFolder = false;
  try {
    const raw = ls()?.getItem(OLD_FOLDER_META_KEY);
    if (raw != null) {
      try {
        const m = JSON.parse(raw) as { folderName?: unknown };
        hadFolder = typeof m?.folderName === 'string' && m.folderName.length > 0;
      } catch {
        hadFolder = false;
      }
      ls()?.removeItem(OLD_FOLDER_META_KEY);
      try {
        indexedDB.deleteDatabase(OLD_FOLDER_DB);
      } catch {
        // nothing to delete, or no IndexedDB
      }
    }
    sessionStorage.removeItem(OLD_FOLDER_UNDO_SESSION_KEY);
  } catch {
    // storage blocked: nothing was kept either
  }
  return hadFolder;
}

function dismissFolderRetired(): void {
  writeJSON(FOLDER_RETIRED_KEY, 'done');
  setState({ folderRetired: false });
}

// ───────────────────────── days shared with daily-english (read only) ─────────────────────────

let sharedDays: SharedDay[] | null = null;
let sharedAt = 0;
let sharedLoading = false;
const sharedListeners = new Set<() => void>();
const SHARED_TTL_MS = 10 * 60_000;

function loadSharedDays(): void {
  const cfg = cloudConfig();
  if (!cfg || !session || sharedLoading || Date.now() - sharedAt < SHARED_TTL_MS) return;
  sharedLoading = true;
  let tz = 'Asia/Ho_Chi_Minh';
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz;
  } catch {
    // keep the default
  }
  void accessToken(cfg)
    .then((t) => fetchSharedDays(cfg, t, tz, doFetch))
    .then((days) => {
      sharedDays = days;
      sharedAt = Date.now();
      sharedListeners.forEach((fn) => fn());
    })
    .catch(() => {
      sharedAt = Date.now(); // offline or migration 19 not run: try again later, show nothing
    })
    .finally(() => {
      sharedLoading = false;
    });
}

function subscribeShared(fn: () => void): () => void {
  sharedListeners.add(fn);
  loadSharedDays();
  return () => sharedListeners.delete(fn);
}

const getShared = (): SharedDay[] | null => (session ? sharedDays : null);

/** Days studied in either app (signed in only; null until loaded or when unavailable). Fetched at most every 10 min. */
export function useSharedDays(): SharedDay[] | null {
  return useSyncExternalStore(subscribeShared, getShared, getShared);
}

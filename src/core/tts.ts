// Text-to-speech for every playback in the app.
//
// Routes behind one speak(), tried in this order:
//  - shipped clip (Settings.voiceEngine 'clips', the default "Giọng Gemini có sẵn", or 'ai'): a Gemini (Kore)
//    clip generated once and shipped with the app in public/audio (or <portable folder>/audio), looked up by
//    audioKey(mode, exact text) in the manifest (./audioManifest); a playback without a mode looks up
//    audioKey('plain', text). No key, no request, no cost. It plays through the shared HTMLAudioElement at the
//    requested rate, pitch preserved. A text WITH a clip is never sent to the paid AI voice: when its file does
//    not load (skipped for a while, see audioManifest), or the manifest is unknown (slow / failed load: any text
//    may have a clip), it plays the browser voice, and CLIPS_NOTICE tells the learner once.
//  - AI voice (ONLY Settings.voiceEngine === 'ai', an explicit choice, AND a usable AI speech provider in Cài đặt
//    → AI): for texts known to have no clip, on the learner's click (auto playback only reuses a clip already made;
//    prefetchSpeech waits for a click). The clip comes from aiSpeak() (cached in IndexedDB, so replays are free)
//    and plays through one shared HTMLAudioElement (./audioPlayer). The rate maps to playbackRate (0.5–1.5,
//    pitch preserved). Any AI failure falls back to the browser voice for that playback and is reported once
//    through useVoiceStatus() ("Giọng AI lỗi, đang dùng giọng trình duyệt: …"). A circuit breaker keeps a failure
//    from being paid twice: for the whole AI voice (settings, quota until the next day, network, rate limit) or for
//    one text (unusable clip, safety block, 400). The default 'clips' never pays:
//    a text without a clip goes straight to the browser voice.
//  - browser voice: speechSynthesis ('browser' always). Natural/neural voices (Edge "Microsoft … Online
//    (Natural)", Chrome "Google US English") already produce fairly natural connected speech; we prefer them.
//
// A playback may name its speaker (SpeakOptions.voice: "Thị trấn" residents, core/town/voices.ts): the shipped clip is
// looked up by audioKey(mode, text, voice), the AI voice gets that Gemini voice and the accent in its style (both part
// of the AI cache key), and the browser voice picks an installed voice of the speaker's gender (pickSpeakerVoice), so
// two speakers stay apart even without clips. Without a voice everything is as before (Kore, the learner's voice).
//
// No feature in the app uses speechSynthesis boundary events (word-by-word highlighting); dictation's
// chunk highlighting is per speak() call, so it works the same with AI audio. onStart fires when the
// clip actually starts playing (after generation), like the utterance's 'start' event.

import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  AiError,
  aiSpeak,
  aiStatus,
  aiVersion,
  DEFAULT_TTS_STYLE,
  defaultsFor,
  isAiError,
  useAiVersion,
  type AiErrorCode,
  type ProviderKind,
  type ProviderSummary,
} from './ai';
import { clampClipRate, getClipPlayer } from './audioPlayer';
import { audioKey, isDefaultClipVoice, styleWithAccent, type AudioClipMode, type ClipVoice } from './audioKey';
import {
  clipEngine,
  clipFileFor,
  clipsDisabled,
  clipUrl,
  hasShippedClip,
  loadAudioManifest,
  manifestUnavailable,
  peekAudioManifest,
  reportClipFailure,
  reportClipSlow,
  reportClipSuccess,
  type AudioManifest,
  type ClipEngine,
} from './audioManifest';
import { CAREFUL_STYLE, CONNECTED_STYLE, slowRate, type SpeechMode } from './playback';
import { getSettings, useSettings } from './settings';
import { ambientSpeechAllowed, listeningSceneOpen, onListeningSceneOpen } from './ambientSpeech';
import { tl, tr } from '../i18n';

// ───────────────────────────────────────────── browser voices

/** speechSynthesis is available (the browser voice). */
export function speechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/** Something can speak: the browser voice, or the AI voice when it is selected and usable. */
export function ttsSupported(): boolean {
  return speechSynthesisSupported() || !!aiVoiceProvider();
}

export function getEnglishVoices(): SpeechSynthesisVoice[] {
  if (!speechSynthesisSupported()) return [];
  return window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('en'));
}

function score(v: VoiceLike): number {
  let s = 0;
  const name = v.name.toLowerCase();
  if (/natural|neural|online/.test(name)) s += 10;
  if (/google/.test(name)) s += 6;
  if (v.lang === 'en-US') s += 4;
  else if (v.lang === 'en-GB') s += 3;
  if (v.localService === false) s += 1;
  return s;
}

export function pickVoice(voiceURI: string | null): SpeechSynthesisVoice | null {
  const voices = getEnglishVoices();
  if (voices.length === 0) return null;
  if (voiceURI) {
    const v = voices.find((x) => x.voiceURI === voiceURI);
    if (v) return v;
  }
  return [...voices].sort((a, b) => score(b) - score(a))[0];
}

// ───────────────────────────────────────────── a speaker's browser voice

/** A speaker of its own (CastVoice of core/town/voices.ts fits): Gemini voice, accent note, and gender for the browser voice. */
export interface SpeakVoice extends ClipVoice {
  gender?: 'female' | 'male';
}

/** The fields of a SpeechSynthesisVoice the choice reads (tests pass plain objects). */
export type VoiceLike = Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'voiceURI'> & { localService?: boolean };

const FEMALE_VOICE =
  /\b(female|woman|zira|aria|jenny|ava|emma|michelle|ana|sonia|libby|maisie|hazel|susan|natasha|clara|catherine|heather|linda|eva|samantha|karen|moira|tessa|fiona|victoria|allison|serena|kate|nicky|veena|joanna|salli|kimberly|kendra|ivy|amy|olivia|emily|jane|nancy|sara|elizabeth|leah|neerja|isla|imogen|hollie|ashley|cora|monica)\b/i;
const MALE_VOICE =
  /\b(male|man|david|mark|guy|andrew|brian|christopher|eric|roger|steffan|ryan|thomas|william|george|daniel|alex|fred|arthur|oliver|tom|aaron|rishi|james|liam|matthew|justin|joey|prabhat|davis|jason|tony|brandon|kai|luke|mitchell|ethan|gordon|lee|ralph|albert|bruce|reed|eddy|rocko|grandpa|richard|sam)\b/i;

/** Gender of an installed voice, guessed from its name (Microsoft / Google / Apple naming); null when unknown. */
export function browserVoiceGender(name: string): 'female' | 'male' | null {
  if (FEMALE_VOICE.test(name)) return 'female';
  if (MALE_VOICE.test(name)) return 'male';
  if (/^google us english$/i.test(name.trim())) return 'female';
  return null;
}

/** Language bonus for a speaker's accent note: a British speaker prefers en-GB, an Australian one en-AU … */
function accentBonus(v: VoiceLike, accent: string | undefined): number {
  const a = (accent ?? '').toLowerCase();
  const lang = v.lang.toLowerCase().replace('_', '-');
  if (/british|london/.test(a)) return lang === 'en-gb' ? 5 : 0;
  if (/australian/.test(a)) return lang === 'en-au' ? 5 : lang === 'en-gb' ? 2 : 0;
  if (/irish/.test(a)) return lang === 'en-ie' ? 5 : 0;
  if (/scottish/.test(a)) return lang === 'en-gb' ? 4 : 0;
  if (/canadian/.test(a)) return lang === 'en-ca' ? 5 : 0;
  return 0;
}

/** Small stable hash of a speaker's voice name: spreads speakers of one gender over the good voices installed. */
function speakerSlot(name: string, n: number): number {
  let h = 0;
  for (const ch of name.toLowerCase()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return n > 0 ? h % n : 0;
}

/**
 * The browser voice for a playback (pure: `voices` = the installed ones). Without a speaker (or one without a gender):
 * the learner's chosen voice (`preferredURI`), else the best English voice (as pickVoice). With a speaker: an English
 * voice of the speaker's gender, the best-sounding first (natural / online, then the accent's language), spread over
 * the good ones by the speaker's Gemini voice name so two residents of one gender tend to differ; the learner's own
 * voice when no installed voice is known to be of that gender (names are guessed: browserVoiceGender).
 */
export function pickSpeakerVoice<V extends VoiceLike>(voices: readonly V[], speaker: SpeakVoice | null | undefined, preferredURI: string | null): V | null {
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  if (english.length === 0) return null;
  const fallback = () => (preferredURI ? english.find((v) => v.voiceURI === preferredURI) : undefined) ?? [...english].sort((a, b) => score(b) - score(a))[0];
  if (!speaker?.gender) return fallback();
  const ranked = english
    .filter((v) => browserVoiceGender(v.name) === speaker.gender)
    .map((v) => ({ v, s: score(v) + accentBonus(v, speaker.accent) }))
    .sort((a, b) => b.s - a.s || a.v.name.localeCompare(b.v.name));
  if (ranked.length === 0) return fallback();
  // the good tier: within 3 points of the best (a natural voice is never traded for a robotic one)
  const tier = ranked.filter((r) => r.s >= ranked[0].s - 3);
  return tier[speakerSlot(speaker.voice || '', tier.length)].v;
}

/** React hook: English voices, updates when the browser finishes loading them. */
export function useEnglishVoices(): SpeechSynthesisVoice[] {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => getEnglishVoices());
  useEffect(() => {
    if (!speechSynthesisSupported()) return;
    const update = () => setVoices(getEnglishVoices());
    update();
    window.speechSynthesis.addEventListener('voiceschanged', update);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', update);
  }, []);
  return voices;
}

// ───────────────────────────────────────────── AI voice selection

/**
 * One playback waits at most this long for the AI clip in total (including a request it joined, e.g. a
 * prefetch with a longer timeout), then plays the browser voice. The request itself keeps running into
 * the cache, so a later click is instant.
 */
export const AI_PLAY_TIMEOUT_MS = 15_000;
/** Timeout of one background (prefetch) generation. */
export const AI_PREFETCH_TIMEOUT_MS = 30_000;
/** After a network/timeout/server failure the AI voice is skipped this long (no 15 s wait on every click while offline). */
export const AI_COOLDOWN_MS = 30_000;
/** A rate limit (429) pauses the AI voice for the server's retry delay, within these bounds. */
export const RATE_LIMIT_MIN_MS = 5_000;
export const RATE_LIMIT_MAX_MS = 5 * 60_000;
/** Failures that will not go away until the AI settings change (key, model …). */
const HARD_CODES: ReadonlySet<AiErrorCode> = new Set<AiErrorCode>(['no-provider', 'bad-key', 'cors', 'model']);
/** Transient failures: the AI voice pauses for a while instead of making every click wait and retry. */
const COOLDOWN_CODES: ReadonlySet<AiErrorCode> = new Set<AiErrorCode>(['network', 'timeout', 'server', 'rate-limit']);
/**
 * Failures of ONE text (a clip too short for its words, a safety block, a 400 on an odd text): that text goes to the
 * browser voice instead of being paid for again on every click; other texts still use the AI voice.
 */
const PER_TEXT_CODES: ReadonlySet<AiErrorCode> = new Set<AiErrorCode>(['bad-response', 'safety', 'bad-request']);
/** A text whose clip came back unusable ('bad-response': may work later) is not asked for again this long. */
export const AI_TEXT_RETRY_MS = 30 * 60_000;
/** This many per-text failures in a row (different texts, no success between) pause the whole AI voice … */
export const AI_TEXT_FAILS_PAUSE_AFTER = 3;
/** … for this long: something is wrong with every request, not with one text. */
export const AI_TEXT_FAILS_PAUSE_MS = 10 * 60_000;
/**
 * A provider quota ('quota', not the learner's own cap) pauses the AI voice until the next local day, but at most this
 * long and at least QUOTA_PAUSE_MIN_MS: providers reset daily quotas at their own midnight, not ours.
 */
export const QUOTA_PAUSE_MAX_MS = 6 * 3600_000;
export const QUOTA_PAUSE_MIN_MS = 3600_000;

/** When a provider quota pause that started at `now` ends. */
export function quotaPauseUntil(now: number): number {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return Math.min(now + QUOTA_PAUSE_MAX_MS, Math.max(now + QUOTA_PAUSE_MIN_MS, midnight.getTime()));
}

const SHORT_PROVIDER: Partial<Record<ProviderKind, string>> = {
  gemini: 'Gemini',
  openai: 'OpenAI',
  anthropic: 'Claude',
  openrouter: 'OpenRouter',
};

let statusMemo: { v: number; tts: ProviderSummary | null; sig: string } | null = null;
/** AI voice switched off after a failure, for the provider settings it failed with (sig). */
let breaker: { sig: string; until: number } | null = null;
/** Texts kept off the AI voice after a per-text failure: textKey → until. */
const textBlocks = new Map<string, number>();
const TEXT_BLOCKS_MAX = 500;
/** Per-text failures since the last AI success. */
let textFailStreak = 0;

const textKey = (sig: string, j: TextJob) => `${sig}\u0000${j.voice ?? ''}\u0000${j.style ?? ''}\u0000${j.text.trim()}`;

/** True when this text (in this style and voice) is kept off the AI voice after a per-text failure. */
function aiTextBlocked(j: TextJob): boolean {
  const k = textKey(ttsSnapshot().sig, j);
  const until = textBlocks.get(k);
  if (until === undefined) return false;
  if (Date.now() < until) return true;
  textBlocks.delete(k);
  return false;
}

function ttsSnapshot(): { tts: ProviderSummary | null; sig: string } {
  const v = aiVersion();
  if (statusMemo && statusMemo.v === v) return statusMemo;
  let tts: ProviderSummary | null = null;
  let cap: number | undefined;
  try {
    const s = aiStatus();
    tts = s.tts;
    cap = s.dailyRequestCap;
  } catch {
    tts = null;
  }
  const sig = tts ? JSON.stringify([tts.id, tts.kind, tts.ttsModel, tts.ttsVoice, tts.keyMasked, tts.enabled, cap]) : '';
  statusMemo = { v, tts, sig };
  return statusMemo;
}

/**
 * The AI speech provider playback will use right now (for texts without a shipped clip), or null for the browser
 * voice: voiceEngine is not 'ai' (the paid AI voice is an explicit choice), no provider can speak, or the AI voice
 * just failed in a way that needs the settings fixed (or a network problem, for AI_COOLDOWN_MS).
 */
export function aiVoiceProvider(): ProviderSummary | null {
  if (getSettings().voiceEngine !== 'ai') return null;
  const { tts, sig } = ttsSnapshot();
  if (!tts) return null;
  if (breaker) {
    if (breaker.sig === sig && Date.now() < breaker.until) return null;
    breaker = null;
  }
  return tts;
}

/** "Gemini · Kore" for a provider summary. */
export function aiVoiceLabel(p: Pick<ProviderSummary, 'kind' | 'label' | 'ttsVoice'>): string {
  const name = SHORT_PROVIDER[p.kind] ?? (p.label.trim() || 'AI');
  const voice = p.ttsVoice || defaultsFor(p.kind).ttsVoice || '';
  return voice ? `${name} · ${voice}` : name;
}

/** Voice name of the shipped clips (public/audio, generated once with Gemini Kore). */
export const SHIPPED_VOICE_LABEL = 'Gemini · Kore (có sẵn)';
/** Kept in Vietnamese in every mode: the label is saved (checkup `voiceName`) and compared; translate it where shown. */
const SHIPPED_SUFFIX = ' (có sẵn)';

/**
 * Label of a shipped clip spoken by `voice` ("Gemini · Puck (có sẵn)"); the default voice → SHIPPED_VOICE_LABEL. A clip
 * the manifest marks as made with Kokoro (some Westbay people) → "Kokoro (có sẵn)": its Gemini voice name only keys it.
 */
export function shippedVoiceLabel(voice?: ClipVoice | null, engine: ClipEngine = 'gemini'): string {
  if (engine === 'kokoro') return 'Kokoro' + SHIPPED_SUFFIX;
  return isDefaultClipVoice(voice) ? SHIPPED_VOICE_LABEL : `Gemini · ${voice?.voice.trim()}` + SHIPPED_SUFFIX;
}

/**
 * Name of the voice the next playback uses: the shipped clips' voice when they are on, else "Gemini · Kore" (AI
 * voice) or the browser voice name; null when none. A text without a shipped clip may still use another voice:
 * SpeakOptions.onVoice reports what actually spoke.
 */
export function currentVoiceLabel(): string | null {
  if (staticEligible() && !clipsDisabled()) return SHIPPED_VOICE_LABEL;
  const p = aiVoiceProvider();
  if (p) return aiVoiceLabel(p);
  if (!speechSynthesisSupported()) return null;
  return pickVoice(getSettings().voiceURI)?.name ?? null;
}

/** 'ai' when the next playback goes through the AI voice, else 'browser'. */
export function currentVoiceEngine(): 'browser' | 'ai' {
  return aiVoiceProvider() ? 'ai' : 'browser';
}

// ───────────────────────────────────────────── voice status store (pending + last error)

export interface VoiceStatus {
  /**
   * The playback in flight has not started sounding yet: a shipped clip (or the manifest) still loading, or an AI clip
   * being generated (1–5 s). Show a spinner / aria-busy, worded by pendingKind.
   */
  pending: boolean;
  /** `owner` of that pending playback (SpeakOptions.owner), or null. */
  pendingOwner: object | null;
  /** What the pending playback waits for: 'load' = a shipped clip (nothing is made), 'make' = the AI voice generating. */
  pendingKind: PendingKind | null;
  /** Message of the last AI voice failure (cleared after the next AI playback works). */
  error: string | null;
  /** One-time notice to show, until dismissVoiceNotice(): "Giọng AI lỗi, đang dùng giọng trình duyệt: …". */
  notice: string | null;
  /** Increases with every new notice. */
  noticeId: number;
}

/** What a pending playback waits for (VoiceStatus.pendingKind). */
export type PendingKind = 'load' | 'make';

let vstate: VoiceStatus = { pending: false, pendingOwner: null, pendingKind: null, error: null, notice: null, noticeId: 0 };
let pendingId: number | null = null;
const vlisteners = new Set<() => void>();
/** Failures already shown as a notice this session (by error code, or message for non-AI errors): each kind shows once. */
const noticed = new Set<string>();

function setVoiceState(patch: Partial<VoiceStatus>): void {
  const next = { ...vstate, ...patch };
  if (
    next.pending === vstate.pending &&
    next.pendingOwner === vstate.pendingOwner &&
    next.pendingKind === vstate.pendingKind &&
    next.error === vstate.error &&
    next.notice === vstate.notice &&
    next.noticeId === vstate.noticeId
  )
    return;
  vstate = next;
  for (const fn of vlisteners) {
    try {
      fn();
    } catch {
      // ignore
    }
  }
}

export function getVoiceStatus(): VoiceStatus {
  return vstate;
}

export function subscribeVoiceStatus(fn: () => void): () => void {
  vlisteners.add(fn);
  return () => {
    vlisteners.delete(fn);
  };
}

/** Hide the current AI-voice notice (the same message will not show again this session). */
export function dismissVoiceNotice(): void {
  setVoiceState({ notice: null });
}

export const VOICE_NOTICE_PREFIX = 'Giọng AI lỗi, đang dùng giọng trình duyệt: ';
/** Shown once per session when the shipped clips cannot be loaded right now (manifest or files) and the browser voice plays. */
export const CLIPS_NOTICE = 'Chưa tải được giọng Gemini có sẵn, tạm dùng giọng trình duyệt.';

/** The shipped clips are unavailable for now: tell the learner once why another voice speaks. */
function noticeClipsUnavailable(): void {
  if (noticed.has('clips')) return;
  noticed.add('clips');
  setVoiceState({ notice: CLIPS_NOTICE, noticeId: vstate.noticeId + 1 });
}

/** A shipped clip played again: the clips notice is out of date. */
function clearClipsNotice(): void {
  if (vstate.notice === CLIPS_NOTICE) setVoiceState({ notice: null });
}

function setPending(id: number, owner: object | null, kind: PendingKind): void {
  pendingId = id;
  setVoiceState({ pending: true, pendingOwner: owner, pendingKind: kind });
}

function clearPending(id: number): void {
  if (pendingId !== id) return;
  pendingId = null;
  setVoiceState({ pending: false, pendingOwner: null, pendingKind: null });
}

function errorMessage(e: unknown): string {
  if (isAiError(e)) return e.message;
  if (e instanceof Error && e.message && /[À-ỹ]/.test(e.message)) return e.message; // our own Vietnamese messages
  return 'Không phát được giọng AI.';
}

function overSelfCap(): boolean {
  try {
    return aiStatus().overDailyCap;
  } catch {
    return false;
  }
}

/**
 * The learner's own daily cap (Cài đặt → AI) was reached. Not a broken setup: cached clips still play for
 * free and the cap resets at midnight, so this never switches the AI voice off for the session.
 */
function isSelfCap(e: unknown): boolean {
  return isAiError(e) && e.code === 'quota' && overSelfCap();
}

/** The text, AI style and voice a request was made for: per-text failures keep that text off the AI voice. */
interface TextJob {
  text: string;
  style: string | undefined;
  /** The speaker's voice name sent to the provider (Gemini only); undefined = the provider's own voice. */
  voice?: string;
}

/**
 * The AI request a playback makes: the mode's style with the speaker's accent, and the speaker's Gemini voice when
 * the provider is Gemini (another provider keeps its own voice: a Gemini name means nothing to it).
 */
function aiJobFor(ai: Pick<ProviderSummary, 'kind'> | null, text: string, mode: SpeechMode | undefined, voice: SpeakVoice | null | undefined): TextJob {
  const style = styleWithAccent(styleFor(mode), voice?.accent, DEFAULT_TTS_STYLE);
  const name = voice?.voice?.trim();
  return { text: text.trim(), style, voice: ai?.kind === 'gemini' && name ? name : undefined };
}

/**
 * Opens the breaker for failures that would repeat on the next click: for the whole AI voice (settings, quota,
 * network, rate limit), or for one text (PER_TEXT_CODES), so no click pays twice for the same failure.
 */
function tripBreaker(e: unknown, job?: TextJob): void {
  if (!isAiError(e) || isSelfCap(e)) return;
  const { sig } = ttsSnapshot();
  const now = Date.now();
  if (PER_TEXT_CODES.has(e.code)) {
    if (job) {
      // a too-short clip may come out right later; a safety block or a 400 on this text will not
      textBlocks.set(textKey(sig, job), e.code === 'bad-response' ? now + AI_TEXT_RETRY_MS : Infinity);
      while (textBlocks.size > TEXT_BLOCKS_MAX) {
        const oldest = textBlocks.keys().next().value;
        if (oldest === undefined) break;
        textBlocks.delete(oldest);
      }
    }
    textFailStreak++;
    if (textFailStreak >= AI_TEXT_FAILS_PAUSE_AFTER || !job) breaker = { sig, until: now + AI_TEXT_FAILS_PAUSE_MS };
    return;
  }
  if (e.code === 'quota') breaker = { sig, until: quotaPauseUntil(now) };
  else if (HARD_CODES.has(e.code)) breaker = { sig, until: Infinity };
  else if (e.code === 'rate-limit') {
    const wait = Math.min(RATE_LIMIT_MAX_MS, Math.max(RATE_LIMIT_MIN_MS, e.retryAfterMs ?? AI_COOLDOWN_MS));
    breaker = { sig, until: now + wait };
  } else if (COOLDOWN_CODES.has(e.code)) breaker = { sig, until: now + AI_COOLDOWN_MS };
}

/** Records an AI voice failure: notice (once per kind of failure), and the breaker for failures that repeat. */
function reportAiFailure(e: unknown, job?: TextJob): void {
  if (isAiError(e) && e.code === 'aborted') return;
  tripBreaker(e, job);
  const msg = errorMessage(e);
  // by code: a 429 says "đợi khoảng 18 giây" once and "7 giây" the next time; that is still one notice
  const kind = isAiError(e) ? `code:${e.code}` : `msg:${msg}`;
  if (noticed.has(kind)) {
    setVoiceState({ error: msg });
    return;
  }
  noticed.add(kind);
  // the notice is only shown, never saved: built in the current language (an Error of ours is still Vietnamese)
  setVoiceState({ error: msg, notice: tr(VOICE_NOTICE_PREFIX) + tr(msg), noticeId: vstate.noticeId + 1 });
}

/**
 * The AI voice is selected and configured but paused after a failure (playback uses the browser voice
 * for now): the failure's message. null when the AI voice is in use, or not selected at all.
 */
export function aiVoicePausedReason(): string | null {
  if (getSettings().voiceEngine !== 'ai') return null;
  const { tts, sig } = ttsSnapshot();
  if (!tts || !breaker || breaker.sig !== sig || Date.now() >= breaker.until) return null;
  return tr(vstate.error ?? 'Giọng AI đang tạm tắt.');
}

function reportAiSuccess(): void {
  textFailStreak = 0;
  const aiNotice = (vstate.notice?.startsWith(VOICE_NOTICE_PREFIX) || vstate.notice?.startsWith(tr(VOICE_NOTICE_PREFIX))) ?? false;
  if (vstate.error || aiNotice) setVoiceState({ error: null, notice: aiNotice ? null : vstate.notice });
}

// ───────────────────────────────────────────── speak / stop

/** AI voice delivery style for a playback mode (undefined = the AI layer's default style). Part of the cache key. */
export function styleFor(mode: SpeechMode | undefined): string | undefined {
  if (mode === 'connected') return CONNECTED_STYLE;
  if (mode === 'careful') return CAREFUL_STYLE;
  return undefined;
}

export interface SpeakOptions {
  rate?: number; // overrides settings.rate
  /**
   * Playback mode (src/core/playback.ts). The caller already chose the TEXT (connected spelling vs standard);
   * this picks the AI voice's delivery style: 'connected' → CONNECTED_STYLE, 'careful' → CAREFUL_STYLE, omitted
   * → the AI layer's default style (single words, minimal pairs, samples). The browser voice ignores it.
   */
  mode?: SpeechMode;
  /**
   * A slowed playback (dictation "Chậm", the quiz turtle): never faster than 0.8 × the learner's rate (slowRate in
   * playback.ts). Careful mode is always slow. Default false.
   */
  slow?: boolean;
  /**
   * Never the paid AI voice for this playback (when the browser has a voice): many short clips in a row (dictation
   * "Từng cụm") would spend a free key's few requests per minute in one press. A shipped clip still plays (free).
   */
  browserOnly?: boolean;
  /**
   * Not started by the learner (auto-play of the next sentence): never makes a NEW paid request. A shipped clip, or an
   * AI clip already made or being made this session (prefetched after the learner played the previous item), still
   * plays; anything else uses the browser voice. It also does not release prefetchSpeech's armed clips.
   */
  auto?: boolean;
  /**
   * The world speaking by itself (a passer-by's shout, a keeper's call, a greeting): never while a listening scene is
   * open (core/ambientSpeech.ts, set by the town and Westbay pages), and cut off when one opens. The scene's own lines
   * never set it.
   */
  ambient?: boolean;
  /** What the browser voice says instead of `text` when no clip plays (playback.snippetBrowserText: "just to" → "just tuh"). */
  browserText?: string;
  /** Called when sound actually starts (for the AI voice: after the clip was generated). */
  onStart?: () => void;
  /**
   * Who started this speech: any stable object (e.g. a per-component ref value). Lets a component
   * stop speech on unmount only when it is still its own (see stopSpeakingIfOwner), instead of
   * cutting off what another component or the next page started.
   */
  owner?: object;
  /**
   * Called with the name of the voice that actually speaks ("Gemini · Kore", or the browser voice name;
   * null when the browser picks its default): after an AI failure this is the browser fallback voice.
   */
  onVoice?: (label: string | null) => void;
  /**
   * Who speaks ("Thị trấn": voiceOf(line.who, placeId), core/town/voices.ts). The shipped clip is looked up for this
   * voice (audioKey(mode, text, voice)); the AI voice speaks with it (Gemini) and its accent; the browser voice picks
   * one of its gender (pickSpeakerVoice). Omitted = the app's voice (Kore clips, the learner's browser voice).
   */
  voice?: SpeakVoice | null;
  /**
   * 0 … 1 (default 1): a talk overheard from a distance in Westbay's jobs (features/town/jobs, core/town/job
   * overhearVolume) or in hard rain. The browser voice and the shipped clips; not the paid AI voice: pair it with browserOnly.
   */
  volume?: number;
}

/**
 * The playback in flight. For the browser voice, holding `u` keeps the utterance from being
 * garbage-collected mid-speech (Chrome then drops 'end'); `settle` lets stop/next speak resolve it
 * even when the browser never fires 'end'/'error'.
 */
interface Current {
  engine: 'browser' | 'ai' | 'static';
  u: SpeechSynthesisUtterance | null;
  settle: () => void;
  id: number;
  owner: object | null;
}
let current: Current | null = null;
let lastId = 0;

/** Id of the playback in flight (increases with every speak() call), or null when nothing is speaking. */
export function currentUtteranceId(): number | null {
  return current?.id ?? null;
}

/** True while the playback in flight (generating or sounding) was started with `{ owner }`. */
export function isSpeakingOwner(owner: object): boolean {
  return !!current && current.owner === owner;
}

/** Safety net when neither 'end' nor 'error' fires: generous upper bound on speaking time. */
export function speakWatchdogMs(text: string, rate: number): number {
  return 4000 + (text.length * 120) / rate;
}

/**
 * Speak text. Cancels anything currently speaking (or being generated). Resolves when finished,
 * cancelled or on error (never rejects). A watchdog resolves it anyway if the browser never
 * reports the end of speech.
 */
export function speak(text: string, opts: SpeakOptions = {}): Promise<void> {
  return new Promise((resolve) => {
    if (!text.trim()) return resolve();
    if (opts.ambient) {
      if (!ambientSpeechAllowed(listeningSceneOpen(), true)) return resolve();
      // counted while it is in flight, so a scene opening can cut it; one that only starts sounding after a scene opened is cut then
      ambientInFlight++;
      const done = resolve;
      let over = false;
      resolve = () => {
        if (!over) ambientInFlight--;
        over = true;
        done();
      };
      const started = opts.onStart;
      opts = {
        ...opts,
        onStart: () => {
          if (!ambientSpeechAllowed(listeningSceneOpen(), true)) return stopSpeaking();
          started?.();
        },
      };
    }
    route(text, opts, resolve);
    // the learner started this playback: clips prefetchSpeech armed for it may be made now (after its own request)
    if (!opts.auto) releaseArmed(text);
  });
}

function route(text: string, opts: SpeakOptions, resolve: () => void): void {
  if (staticEligible()) {
    const m = peekAudioManifest();
    if (m) return speakKnown(m, text, opts, resolve);
    // Unknown (a passing failure, or still loading after one playback already waited): any text may have a clip,
    // so it is never paid for. The browser voice plays at once instead of waiting again.
    if (manifestUnavailable() || manifestWaitedOut) {
      noticeClipsUnavailable();
      return speakFree(text, opts, resolve);
    }
    return speakAfterManifest(text, opts, resolve);
  }
  speakDynamic(text, opts, resolve);
}

/**
 * Routing once the manifest is known: a text with a clip plays the file, or (clip unavailable for now) the browser
 * voice, never the paid AI voice; a text without one takes the routes after the clips.
 */
function speakKnown(m: AudioManifest, text: string, opts: SpeakOptions, resolve: () => void, pendingNow = false): void {
  const key = m.size ? audioKey(clipMode(opts.mode), text, opts.voice) : '';
  if (key && hasShippedClip(m, key)) {
    const file = clipFileFor(m, key);
    if (file) return speakStatic(file, text, opts, resolve, pendingNow, clipEngine(m, key));
    noticeClipsUnavailable();
    return speakFree(text, opts, resolve);
  }
  speakDynamic(text, opts, resolve);
}

/** The free route for a text that has (or may have) a shipped clip: the browser voice, never the paid AI voice. */
function speakFree(text: string, opts: SpeakOptions, resolve: () => void): void {
  if (!speechSynthesisSupported()) return resolve();
  speakBrowser(text, opts, resolve, ++lastId);
}

/**
 * The routes after the shipped clips: AI voice (when chosen and usable; never for browserOnly, a text kept off it
 * after a per-text failure, or a NEW request for auto playback), else the browser voice.
 */
function speakDynamic(text: string, opts: SpeakOptions, resolve: () => void): void {
  const browser = speechSynthesisSupported();
  let ai = opts.browserOnly && browser ? null : aiVoiceProvider();
  if (ai) {
    const job = aiJobFor(ai, text, opts.mode, opts.voice);
    if (aiTextBlocked(job) || (opts.auto && !aiClipMadeOrMaking(job))) ai = null;
  }
  if (ai) return speakAi(ai, text, opts, resolve);
  if (!browser) return resolve();
  speakBrowser(text, opts, resolve, ++lastId);
}

/**
 * iOS Safari speaks only an utterance started inside a user gesture; once one did, later ones (after an await) work.
 * The routes that may fall back to the browser voice asynchronously (manifest still loading, a clip that fails, the AI
 * voice) call this inside the click: one silent empty utterance, once per session, on iOS only.
 */
let speechPrimed = false;
function looksLikeIos(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && (navigator.maxTouchPoints ?? 0) > 1);
}
function primeSpeech(): void {
  if (speechPrimed || !speechSynthesisSupported() || !looksLikeIos()) return;
  speechPrimed = true;
  try {
    const u = new SpeechSynthesisUtterance('');
    u.volume = 0;
    window.speechSynthesis.speak(u);
  } catch {
    // best effort
  }
}

// ───────────────────────────────────────────── shipped clips (public/audio)

/**
 * A shipped clip that has not started sounding after this long is given up for this playback (the browser voice says
 * it). GitHub Pages answers a clip its edge has not cached in 0.5–15 s (measured 2026-12-10), so this is generous: the
 * learner chose the Gemini voice and waits for it under "Đang tải giọng…" rather than hear the browser voice.
 */
export const STATIC_LOAD_TIMEOUT_MS = 12_000;
/** The spinner shows only when a shipped clip takes longer than this to start (local files are instant). */
const STATIC_PENDING_DELAY_MS = 250;

/**
 * Shipped clips are used unless the learner chose "Giọng trình duyệt": with the default "Giọng Gemini có sẵn"
 * ('clips') and with 'ai'. Every playback may have one: per mode (connected / careful), and 'plain' for a playback
 * without a mode (words, minimal pairs, as-written sentences). browserOnly playback (dictation "Từng cụm") plays
 * them too: browserOnly only keeps the paid AI voice out.
 */
function staticEligible(): boolean {
  return getSettings().voiceEngine !== 'browser';
}

/** Which clip a playback looks for: its mode, or 'plain' without one. */
function clipMode(mode: SpeechMode | undefined): AudioClipMode {
  return mode ?? 'plain';
}

/** The manifest lists a clip for this (mode, text): it is never worth a paid request. */
function shippedIn(m: AudioManifest, text: string, mode: AudioClipMode, voice?: ClipVoice | null): boolean {
  return m.size > 0 && hasShippedClip(m, audioKey(mode, text, voice));
}

/** The first playback waits at most this long for the manifest (still loading), then plays the browser voice. */
export const MANIFEST_WAIT_MS = 4000;
/**
 * A playback already waited MANIFEST_WAIT_MS for the manifest that is still loading (slow network): the next ones play
 * the browser voice at once instead of waiting again, until the load ends.
 */
let manifestWaitedOut = false;

/**
 * The manifest is still loading (first playback of the session). Holds the playback (stoppable, with the spinner
 * after STATIC_PENDING_DELAY_MS) until it is known, at most MANIFEST_WAIT_MS. Unknown or too slow → the browser voice:
 * the text may have a shipped clip, so it is never sent to the paid AI voice.
 */
function speakAfterManifest(text: string, opts: SpeakOptions, resolve: () => void): void {
  const id = ++lastId;
  const owner = opts.owner ?? null;
  current?.settle();
  if (speechSynthesisSupported()) window.speechSynthesis.cancel();
  getClipPlayer().prime(); // still inside the click
  primeSpeech(); // iOS: the browser voice may have to speak after the await
  let done = false;
  let spinner: ReturnType<typeof setTimeout> | undefined;
  let wait: ReturnType<typeof setTimeout> | undefined;
  /** Ends this hold; returns whether the spinner was showing. */
  const end = (): boolean => {
    done = true;
    clearTimeout(spinner);
    clearTimeout(wait);
    if (current === entry) current = null;
    const wasPending = pendingId === id;
    clearPending(id);
    return wasPending;
  };
  const entry: Current = {
    engine: 'static',
    u: null,
    id,
    owner,
    settle: () => {
      if (done) return;
      end();
      resolve();
    },
  };
  current = entry;
  spinner = setTimeout(() => {
    if (!done) setPending(id, owner, 'load');
  }, STATIC_PENDING_DELAY_MS);
  const go = (m: AudioManifest | null) => {
    if (done || current !== entry) return; // stopped or replaced meanwhile
    const wasPending = end();
    if (m) return speakKnown(m, text, opts, resolve, wasPending);
    noticeClipsUnavailable();
    speakFree(text, opts, resolve);
  };
  wait = setTimeout(() => {
    manifestWaitedOut = true;
    go(null);
  }, MANIFEST_WAIT_MS);
  void loadAudioManifest().then((m) => {
    manifestWaitedOut = false;
    go(m);
  });
}

function speakStatic(
  file: string,
  text: string,
  opts: SpeakOptions,
  resolve: () => void,
  pendingNow = false,
  engine: ClipEngine = 'gemini',
): void {
  const id = ++lastId;
  const owner = opts.owner ?? null;
  const player = getClipPlayer();
  current?.settle();
  if (speechSynthesisSupported()) window.speechSynthesis.cancel();
  player.prime();
  primeSpeech(); // iOS: a clip that fails falls back to the browser voice after the await

  let done = false;
  let sounding = false;
  let watchdog: ReturnType<typeof setTimeout> | undefined;
  let deadline: ReturnType<typeof setTimeout> | undefined;
  let spinner: ReturnType<typeof setTimeout> | undefined;
  const finish = () => {
    if (done) return false;
    done = true;
    clearTimeout(watchdog);
    clearTimeout(deadline);
    clearTimeout(spinner);
    if (current === entry) current = null;
    clearPending(id);
    return true;
  };
  const entry: Current = {
    engine: 'static',
    u: null,
    id,
    owner,
    settle: () => {
      if (!finish()) return;
      player.stop();
      resolve();
    },
  };
  current = entry;
  // after a wait for the manifest that already showed the spinner, it stays on (no flicker)
  if (pendingNow) setPending(id, owner, 'load');
  else
    spinner = setTimeout(() => {
      if (!done && !sounding) setPending(id, owner, 'load');
    }, STATIC_PENDING_DELAY_MS);

  // Generated with the same styles as the AI voice, so the same rates apply (a careful clip is slow already).
  const rate = clampClipRate(slowRate(opts.rate, getSettings().rate, { mode: opts.mode, slow: opts.slow, engine: 'ai' }));
  const fallBack = (e: unknown, slow = false) => {
    if (!finish()) return;
    // A clip that is still loading (timeout) must not start later on top of the fallback voice.
    player.stop();
    const blocked = e instanceof Error && e.name === 'NotAllowedError'; // autoplay policy: not the file's fault
    // A shipped text is never sent to the paid AI voice because its file did not load: the browser voice plays.
    // Slow is not broken: the file keeps loading into the cache (warmed), so its next playback starts at once.
    if (slow) {
      warmFile(file);
      if (reportClipSlow()) noticeClipsUnavailable();
    } else if (!blocked && reportClipFailure(file)) noticeClipsUnavailable();
    if (!speechSynthesisSupported()) return resolve();
    speakBrowser(text, opts, resolve, id);
  };
  deadline = setTimeout(() => {
    if (!sounding) fallBack(new Error('timeout'), true);
  }, STATIC_LOAD_TIMEOUT_MS);

  player
    .playUrl(clipUrl(file), rate, () => {
      if (done) return;
      sounding = true;
      clearTimeout(deadline);
      clearTimeout(spinner);
      clearPending(id);
      reportClipSuccess();
      clearClipsNotice();
      watchdog = setTimeout(() => entry.settle(), speakWatchdogMs(text, rate) * 1.5);
      opts.onVoice?.(shippedVoiceLabel(opts.voice, engine));
      opts.onStart?.();
    }, ...(opts.volume !== undefined ? [opts.volume] : []))
    .then(
      () => {
        if (finish()) resolve();
      },
      (e: unknown) => {
        sounding = false;
        fallBack(e);
      },
    );
}

function speakBrowser(text: string, opts: SpeakOptions, resolve: () => void, id: number): void {
  const synth = window.speechSynthesis;
  current?.settle();
  synth.cancel();
  const settings = getSettings();
  const u = new SpeechSynthesisUtterance(opts.browserText ?? text);
  const voice = opts.voice ? pickSpeakerVoice(getEnglishVoices(), opts.voice, settings.voiceURI) : pickVoice(settings.voiceURI);
  if (voice) {
    u.voice = voice;
    u.lang = voice.lang;
  } else {
    u.lang = 'en-US';
  }
  const rate = Math.min(2, Math.max(0.3, slowRate(opts.rate, settings.rate, { mode: opts.mode, slow: opts.slow, engine: 'browser' })));
  u.rate = rate;
  if (opts.volume !== undefined) u.volume = Math.max(0, Math.min(1, opts.volume));
  let done = false;
  let watchdog: ReturnType<typeof setTimeout> | undefined;
  const settle = () => {
    if (done) return;
    done = true;
    clearTimeout(watchdog);
    if (current?.u === u) current = null;
    resolve();
  };
  u.onstart = () => opts.onStart?.();
  opts.onVoice?.(voice?.name ?? null);
  u.onend = settle;
  u.onerror = settle;
  current = { engine: 'browser', u, settle, id, owner: opts.owner ?? null };
  watchdog = setTimeout(() => {
    const hung = current?.u === u;
    settle();
    // Reset a hung queue so the next utterance can play.
    if (hung && synth.speaking) synth.cancel();
  }, speakWatchdogMs(text, rate));
  synth.speak(u);
}

function speakAi(ai: ProviderSummary, text: string, opts: SpeakOptions, resolve: () => void): void {
  const id = ++lastId;
  const owner = opts.owner ?? null;
  const player = getClipPlayer();
  const job = aiJobFor(ai, text, opts.mode, opts.voice);
  current?.settle();
  if (speechSynthesisSupported()) window.speechSynthesis.cancel();
  // Still inside the click (if any): unlock audio output before the asynchronous generation.
  player.prime();
  primeSpeech();

  let done = false;
  let sounding = false;
  let watchdog: ReturnType<typeof setTimeout> | undefined;
  let deadline: ReturnType<typeof setTimeout> | undefined;
  const finish = () => {
    if (done) return false;
    done = true;
    clearTimeout(watchdog);
    clearTimeout(deadline);
    if (current === entry) current = null;
    clearPending(id);
    return true;
  };
  const entry: Current = {
    engine: 'ai',
    u: null,
    id,
    owner,
    settle: () => {
      const wasSounding = sounding;
      if (!finish()) return;
      if (wasSounding) player.stop();
      resolve();
    },
  };
  current = entry;
  setPending(id, owner, 'make');

  const rate = clampClipRate(slowRate(opts.rate, getSettings().rate, { mode: opts.mode, slow: opts.slow, engine: 'ai' }));
  const fallBack = (e: unknown) => {
    if (!finish()) return;
    const blocked = e instanceof Error && e.name === 'NotAllowedError'; // autoplay policy, not an AI problem
    if (!blocked) reportAiFailure(e, job);
    if (!speechSynthesisSupported()) return resolve();
    speakBrowser(text, opts, resolve, id);
  };

  // The playback's own deadline: a request it joined (a prefetch started earlier with a longer
  // timeout) never keeps the learner waiting longer than AI_PLAY_TIMEOUT_MS.
  deadline = setTimeout(() => {
    if (sounding) return;
    // Same provider name as the AI layer's own messages ("Google Gemini …"), at the start of a sentence.
    const name = ai.label?.trim() || SHORT_PROVIDER[ai.kind] || 'AI';
    fallBack(new AiError('timeout', tl`${name} phản hồi quá lâu (hơn ${Math.round(AI_PLAY_TIMEOUT_MS / 1000)} giây).`, { provider: ai.kind, retryable: false }));
  }, AI_PLAY_TIMEOUT_MS);

  const madeKey = jobKey(job);
  // No signal on purpose: a clip whose playback was stopped or replaced while generating still
  // finishes into the cache (the request is paid for anyway), so the next click is instant;
  // identical requests in flight are shared by aiSpeak (double click, StrictMode, prefetch).
  // The request is still bounded by AI_PLAY_TIMEOUT_MS and is not retried: a 429/5xx falls back at
  // once and pauses the AI voice, instead of sleeping through the server's retry delay inside a click.
  const flight = aiSpeak(text, { timeoutMs: AI_PLAY_TIMEOUT_MS, retries: 0, style: job.style, voice: job.voice });
  flight.then(
    (res) => {
      noteAiClipMade(madeKey);
      if (done) return;
      clearTimeout(deadline);
      clearPending(id);
      reportAiSuccess();
      sounding = true;
      watchdog = setTimeout(() => entry.settle(), speakWatchdogMs(text, rate) * 1.5);
      opts.onVoice?.(aiVoiceLabel(job.voice ? { ...ai, ttsVoice: job.voice } : ai));
      opts.onStart?.();
      player.play(res.audio, rate).then(
        () => {
          if (finish()) resolve();
        },
        (e: unknown) => {
          sounding = false;
          fallBack(e);
        },
      );
    },
    (e: unknown) => {
      // a stopped playback's request still failed: remember a per-text failure (no notice), so it is not paid again
      if (!done) fallBack(e);
      else if (isAiError(e) && PER_TEXT_CODES.has(e.code)) tripBreaker(e, job);
    },
  );
}

/** Ambient playbacks asked and not over yet (speak with `ambient`). A newer playback cancels the older, which resolves it. */
let ambientInFlight = 0;
// a listening scene opens: whatever the world was saying stops (the scene's own lines start after, or are not ambient)
onListeningSceneOpen(() => {
  if (ambientInFlight > 0) stopSpeaking();
});

export function stopSpeaking(): void {
  const cur = current;
  cur?.settle();
  if (cur && cur.engine !== 'browser') getClipPlayer().stop();
  if (speechSynthesisSupported()) window.speechSynthesis.cancel();
}

/**
 * Stop speech only if the playback in flight belongs to `owner` (started with `{ owner }`).
 * Returns true when it stopped something. Use in unmount cleanups of shared components.
 */
export function stopSpeakingIfOwner(owner: object): boolean {
  if (!isSpeakingOwner(owner)) return false;
  stopSpeaking();
  return true;
}

// ───────────────────────────────────────────── the next lines' shipped clips

/** Shipped clip files fetched (or being fetched, or queued) ahead this session. */
const warmedClips = new Set<string>();
const WARMED_MAX = 300;
/** Clip files waiting for a free fetch slot: the latest request first, each in the order it will be heard. */
const warmQueue: string[] = [];
let warmRunning = 0;
/** At most this many clip files are fetched ahead at once (the 3D town's own files load meanwhile). */
export const WARM_CONCURRENCY = 4;

/**
 * Fetches shipped clip files into the cache (the service worker's, else the HTTP cache), skipping those on their way.
 * They go ahead of what is still queued (what the learner opened last is heard first).
 */
function warmFiles(files: readonly string[]): void {
  if (typeof fetch === 'undefined') return;
  if (typeof location !== 'undefined' && location.protocol === 'file:') return;
  const fresh: string[] = [];
  for (const file of files) {
    if (warmedClips.has(file) || fresh.includes(file)) continue;
    if (warmedClips.size >= WARMED_MAX) warmedClips.clear();
    warmedClips.add(file);
    fresh.push(file);
  }
  if (!fresh.length) return;
  warmQueue.unshift(...fresh);
  pumpWarm();
}

function warmFile(file: string): void {
  warmFiles([file]);
}

function pumpWarm(): void {
  while (warmRunning < WARM_CONCURRENCY && warmQueue.length) {
    const file = warmQueue.shift() as string;
    warmRunning++;
    let fetched: Promise<Response>;
    try {
      fetched = fetch(clipUrl(file));
    } catch (e) {
      fetched = Promise.reject(e);
    }
    void fetched
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .catch(() => warmedClips.delete(file))
      .finally(() => {
        warmRunning--;
        pumpWarm();
      });
  }
}

/** One line to warm: the same text, mode and voice as the speak() that will play it. */
export type WarmLine = { text: string } & Pick<SpeakOptions, 'mode' | 'voice'>;

/**
 * Fetches the shipped clips of what the learner hears next, so each starts at once instead of loading when its turn
 * comes (owner, 2026-12-07: "switch qua lại khá chậm khoảng từ 0.7-1.5s"; 2026-12-10: a whole episode sat on the
 * loading label and fell back to the browser voice, GitHub Pages taking up to 15 s for a clip its edge had not cached).
 * A talk warms every line when it opens; WARM_CONCURRENCY at a time, in order, ahead of older requests still queued. Free and quiet: only files the manifest
 * lists, never an AI request; nothing with the browser voice or from file:// (a file on disk loads at once). A manifest
 * still loading is waited for.
 */
export function warmSpeechAll(lines: readonly WarmLine[]): void {
  try {
    if (!lines.length || !staticEligible() || clipsDisabled() || typeof fetch === 'undefined') return;
    if (typeof location !== 'undefined' && location.protocol === 'file:') return;
    const run = (m: AudioManifest | null) => {
      if (!m || !m.size) return;
      const files: string[] = [];
      for (const l of lines) {
        const t = l.text.trim();
        if (!t) continue;
        const key = audioKey(clipMode(l.mode), t, l.voice);
        if (!hasShippedClip(m, key)) continue;
        const file = clipFileFor(m, key);
        if (file) files.push(file);
      }
      warmFiles(files);
    };
    const m = peekAudioManifest();
    if (m) return run(m);
    if (manifestUnavailable()) return;
    void loadAudioManifest().then(run, () => undefined);
  } catch {
    // optional: the lines still play, only a little later
  }
}

/** warmSpeechAll for one line (the next line of a talk, while this one plays). */
export function warmSpeech(text: string, opts: Pick<SpeakOptions, 'mode' | 'voice'> = {}): void {
  warmSpeechAll([{ text, mode: opts.mode, voice: opts.voice }]);
}

// ───────────────────────────────────────────── prefetch

/** At most this many AI clips are generated in the background at once. */
export const PREFETCH_CONCURRENCY = 2;
/** Older queued texts are dropped beyond this (the learner moved on). */
export const PREFETCH_QUEUE_MAX = 12;
/**
 * Default number of texts prefetched AFTER the first one. 0 = the first only: a free Gemini key allows a few speech
 * requests per minute and ~30 a day, so speculative clips would eat the quota the learner needs.
 */
export const PREFETCH_AHEAD_DEFAULT = 0;

export interface PrefetchOptions {
  /** Playback mode the clips will be played with (its AI style is part of the cache key). 'careful' is never prefetched. */
  mode?: SpeechMode;
  /** How many texts after the first to prefetch (default PREFETCH_AHEAD_DEFAULT = none). */
  ahead?: number;
  /** The speaker of the clips (as SpeakOptions.voice): part of the shipped clip key and of the AI request. */
  voice?: SpeakVoice | null;
  /**
   * Generate only once the learner plays THIS text (dictation: the next sentence, once the current one is played).
   * Without it, the next playback the learner starts releases the clips (checkup: the item's other lines).
   */
  after?: string;
}

/** Same shape as TextJob: the text and the AI style (part of the cache key). */
type PrefetchJob = TextJob;

/** With the key the job is known by: the voice settings may change while it waits. */
const prefetchQueue: { job: PrefetchJob; key: string }[] = [];
const prefetchKnown = new Set<string>(); // queued or running, by jobKey
let prefetchRunning = 0;
/** Clips asked for by prefetchSpeech, waiting for the learner's next playback (only the latest call is kept). */
let armed: { jobs: PrefetchJob[]; mode: AudioClipMode; voice: ClipVoice | null; after: string | null } | null = null;
/** AI clips made this session (cache hits now): auto playback may use them for free. */
const madeThisSession = new Set<string>();
const MADE_MAX = 500;

/**
 * The clip a request for this job makes NOW: everything the AI cache keys a clip by, the provider, its speech model and
 * its own voice included (another voice picked in Settings = a clip that was never made). Taken before a request starts.
 */
function jobKey(j: PrefetchJob): string {
  const { tts } = ttsSnapshot();
  return [tts?.kind, tts?.ttsModel, j.voice ?? tts?.ttsVoice, j.style, j.text].map((x) => x ?? '').join('\u0000');
}

function noteAiClipMade(key: string): void {
  madeThisSession.delete(key);
  madeThisSession.add(key);
  if (madeThisSession.size > MADE_MAX) {
    const oldest = madeThisSession.values().next().value;
    if (oldest !== undefined) madeThisSession.delete(oldest);
  }
}

/** An AI clip for this text (style, voice) was made this session or is being made: playing it costs nothing more. */
function aiClipMadeOrMaking(j: TextJob): boolean {
  const k = jobKey(j);
  return madeThisSession.has(k) || prefetchKnown.has(k);
}

/**
 * Warms the AI speech cache for what the learner will hear next. Nothing is generated by this call itself: AI calls
 * happen only after a click. The clips wait ("armed") for the learner's next playback, of `after` when given (so a
 * sentence that is only shown, or skipped without playing, never costs a request); a newer call replaces them. By
 * default only the first text; `ahead` allows more. Pass the same `mode` the playback will use, so the clip lands under
 * the same cache key (text + style). No-op with the browser voice and for 'careful' playback. Texts with a shipped clip
 * (or that may have one: manifest unknown) are never generated. Failures are quiet, except ones that need the settings
 * fixed, quotas and rate limits (they pause the AI voice and show the notice); a per-text failure keeps that text off
 * the AI voice. Nothing is prefetched while the AI voice is paused or once the learner's own daily cap is reached.
 */
export function prefetchSpeech(texts: readonly string[], opts: PrefetchOptions = {}): void {
  if (opts.mode === 'careful') return;
  const ai = aiVoiceProvider();
  if (!ai || overSelfCap()) return;
  const ahead = Math.max(0, Math.floor(opts.ahead ?? PREFETCH_AHEAD_DEFAULT));
  const jobs: PrefetchJob[] = texts
    .slice(0, 1 + ahead)
    .map((t) => (typeof t === 'string' ? t.trim() : ''))
    .filter((t) => !!t)
    .map((text) => aiJobFor(ai, text, opts.mode, opts.voice));
  armed = jobs.length ? { jobs, mode: clipMode(opts.mode), voice: opts.voice ?? null, after: opts.after?.trim() || null } : null;
}

/** The learner started a playback of `text`: queue the armed clips waiting for it. */
function releaseArmed(text: string): void {
  if (!armed) return;
  if (armed.after !== null && armed.after !== text.trim()) return;
  const { jobs, mode, voice } = armed;
  armed = null;
  queueUnshipped(jobs, mode, voice);
}

/** Queues the jobs whose text has no shipped clip; nothing while the manifest is unknown (any text may have one). */
function queueUnshipped(jobs: readonly PrefetchJob[], mode: AudioClipMode, voice: ClipVoice | null): void {
  if (!aiVoiceProvider() || overSelfCap()) return;
  if (!staticEligible()) return enqueuePrefetch(jobs);
  const run = (m: AudioManifest | null) => {
    if (m) enqueuePrefetch(jobs.filter((j) => !shippedIn(m, j.text, mode, voice)));
  };
  const m = peekAudioManifest();
  if (m) return run(m);
  if (manifestUnavailable()) return;
  void loadAudioManifest().then(run);
}

function enqueuePrefetch(jobs: readonly PrefetchJob[]): void {
  if (!aiVoiceProvider() || overSelfCap()) return;
  for (const j of jobs) {
    const k = jobKey(j);
    if (prefetchKnown.has(k) || aiTextBlocked(j)) continue;
    prefetchKnown.add(k);
    prefetchQueue.push({ job: j, key: k });
  }
  while (prefetchQueue.length > PREFETCH_QUEUE_MAX) {
    const dropped = prefetchQueue.shift();
    if (dropped !== undefined) prefetchKnown.delete(dropped.key);
  }
  pumpPrefetch();
}

function pumpPrefetch(): void {
  while (prefetchRunning < PREFETCH_CONCURRENCY && prefetchQueue.length) {
    const { job, key } = prefetchQueue.shift() as (typeof prefetchQueue)[number];
    if (!aiVoiceProvider() || overSelfCap()) {
      prefetchQueue.length = 0;
      prefetchKnown.clear();
      return;
    }
    // the voice was changed while the job waited: the clip it stands for is no longer wanted
    if (aiTextBlocked(job) || key !== jobKey(job)) {
      prefetchKnown.delete(key);
      continue;
    }
    prefetchRunning++;
    aiSpeak(job.text, { retries: 1, timeoutMs: AI_PREFETCH_TIMEOUT_MS, style: job.style, voice: job.voice })
      .then(() => noteAiClipMade(key))
      .catch((e: unknown) => {
        if (!isAiError(e) || isSelfCap(e)) return;
        // one text's failure: kept off the AI voice (no retry, no notice); settings / quota / rate limit: the notice
        if (PER_TEXT_CODES.has(e.code)) tripBreaker(e, job);
        else if (HARD_CODES.has(e.code) || e.code === 'quota' || e.code === 'rate-limit') reportAiFailure(e, job);
      })
      .finally(() => {
        prefetchRunning--;
        prefetchKnown.delete(key);
        pumpPrefetch();
      });
  }
}

// ───────────────────────────────────────────── React bindings

/** Pending AI generation + last AI voice error / one-time notice. */
export function useVoiceStatus(): VoiceStatus {
  return useSyncExternalStore(subscribeVoiceStatus, getVoiceStatus, getVoiceStatus);
}

/** True while a playback started with `{ owner }` (any owner when omitted) waits for its clip (loading or generating). */
export function useSpeechPending(owner?: object): boolean {
  const s = useVoiceStatus();
  return s.pending && (owner === undefined || s.pendingOwner === owner);
}

/** What the pending playback waits for ('load' when nothing is pending: the wording rests on the shipped clips). */
export function useSpeechPendingKind(): PendingKind {
  return useVoiceStatus().pendingKind ?? 'load';
}

/** currentVoiceLabel(), re-rendered when settings, the AI config or the browser's voices change. */
export function useVoiceLabel(): string | null {
  useSettings();
  useAiVersion();
  useEnglishVoices();
  useVoiceStatus(); // the breaker trips together with a status change
  return currentVoiceLabel();
}

/** 'ai' when playback goes through the AI voice, else 'browser' (reactive). */
export function useVoiceEngine(): 'browser' | 'ai' {
  useSettings();
  useAiVersion();
  useVoiceStatus();
  return currentVoiceEngine();
}

/** Test hook: reset module state between tests. */
export function _resetTtsForTests(): void {
  current = null;
  statusMemo = null;
  breaker = null;
  pendingId = null;
  textBlocks.clear();
  warmedClips.clear();
  warmQueue.length = 0;
  warmRunning = 0;
  textFailStreak = 0;
  manifestWaitedOut = false;
  speechPrimed = false;
  armed = null;
  madeThisSession.clear();
  noticed.clear();
  prefetchQueue.length = 0;
  prefetchKnown.clear();
  prefetchRunning = 0;
  vstate = { pending: false, pendingOwner: null, pendingKind: null, error: null, notice: null, noticeId: 0 };
}

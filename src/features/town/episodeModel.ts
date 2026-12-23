// The game shell's small decisions for "Chuyện ở thị trấn" (core/town/episodes), kept pure so they can be tested:
// what each line sends to the voice, the pause between two turns, the words after the gist, the result card.

import { speakerOnStage } from '../../core/town/episodes';
import { lineFace, type FaceMood } from '../../core/town/faceMood';
import { lineOutfit, linePose, type Outfit, type Pose } from '../../core/town/outfit';
import type { TownEpisodeResult, TownEpisodeTurn } from '../../core/town/store';
import type { StoryEpisode, StorySetting } from '../../core/town/story';
import type { EpisodeMode } from '../../core/town/episodes';
import type { TalkSetting } from './engine/staging';
import { storyLinePlayback } from '../../core/town/storyAudio';
import type { CastVoice } from '../../core/town/voices';
import type { DictationAudio } from '../dictation/decodeCache';
import type { Verdict } from './shellModel';
import { tl } from '../../i18n';

/** One line of the exchange as the players need it: the texts to speak, who says it, whose head gets the bubble. */
export interface StoryItem {
  id: string;
  /** Connected text (the main playback) and written text ("Rõ từng từ"), at the episode's level. */
  audio: DictationAudio;
  voice: CastVoice;
  /** Name shown ('Bạn' for the learner's character). */
  speaker: string;
  /** A hidden line (golden episodes): the hint shown instead of the speaker until the line is answered, else null. */
  hidden: string | null;
  /**
   * Who gets the bubble: the resident's place id, 'player', or a neighbour's place id (the stage shows the bubble only
   * over somebody who is there: a neighbour only heard on the phone gets none).
   */
  stage: string | null;
  /** 'say' (a spoken line), 'narration' (silent, its text `note` shown for `readMs`), 'ask' (a listening question: not in a pass). */
  kind: 'say' | 'narration' | 'ask';
  note?: string;
  readMs?: number;
}

/** How long a line of narration stays on screen in a pass: a read, not a hurry. */
export const narrationMs = (text: string): number => Math.min(6000, 1400 + text.length * 45);

/**
 * What every line sends: exactly the text and voice of core/town/storyAudio (the clip the generator makes is the
 * clip that plays), the level for the learner's rate (level 1 a little slower, as in dictation). A turn is the line
 * as said now (a choice line as the option chosen, a line with variants as the variant the learner's facts call for).
 */
export function storyItems(episode: StoryEpisode, turns: readonly TownEpisodeTurn[], player: 'male' | 'female' = 'male'): StoryItem[] {
  const voiceOfSay = turns.find((t) => !t.narration && !t.ask);
  const fallback = voiceOfSay ? storyLinePlayback({ text: voiceOfSay.line.text, say: voiceOfSay.line.say, who: voiceOfSay.who }, episode, 'connected', player).voice : undefined;
  return turns.map((t): StoryItem => {
    if ((t.narration || t.ask) && fallback) {
      return { id: t.line.id, audio: { connected: '', careful: '', level: episode.level }, voice: fallback, speaker: '', hidden: null, stage: null, kind: t.narration ? 'narration' : 'ask', ...(t.narration ? { note: t.line.vi, readMs: narrationMs(t.line.vi) } : {}) };
    }
    const line = { text: t.line.text, say: t.line.say, who: t.who };
    const connected = storyLinePlayback(line, episode, 'connected', player);
    const careful = storyLinePlayback(line, episode, 'careful', player);
    return {
      id: t.line.id,
      audio: { connected: connected.text, careful: careful.text, level: episode.level },
      voice: connected.voice,
      speaker: t.speaker,
      hidden: t.hidden,
      // a hidden line gives nobody away: no bubble over anybody's head
      stage: t.hidden ? null : (speakerOnStage(t.who, episode.placeId) ?? (t.who.startsWith('g:') ? null : t.who)),
      kind: 'say',
    };
  });
}

/**
 * The resident's face at turn `at` (docs/portrait-prompts.md "Vẻ mặt theo câu thoại"): the `mood` of the episode's
 * line that turn stands for, kept over the learner's and a neighbour's lines until the resident's next line; null
 * when none says one (or nothing has sounded yet: `at` < 0).
 */
export function episodeFace(episode: StoryEpisode, turns: readonly TownEpisodeTurn[], at: number): FaceMood | null {
  if (at < 0) return null;
  const moods = new Map(episode.lines.map((l) => [l.id, l.mood]));
  // (a neighbour's mood is on their own face, not on the resident's)
  const lines = turns.map((t) => ({ who: t.who, mood: t.who === 'them' ? moods.get(t.base) : undefined }));
  return lineFace(lines, at, (l) => l.who === 'them');
}

/** What the resident wears at turn `at`: the `outfit` their latest line up to it names (core/town/outfit.ts), else everyday. */
export function episodeOutfit(episode: StoryEpisode, turns: readonly TownEpisodeTurn[], at: number): Outfit {
  const worn = new Map(episode.lines.map((l) => [l.id, l.outfit]));
  return lineOutfit(turns.map((t) => ({ outfit: t.who === 'them' ? worn.get(t.base) : undefined })), at) ?? 'everyday';
}

/** Which way the resident faces at turn `at`: the `pose` their latest line up to it names, else the three-quarter view. */
export function episodePose(episode: StoryEpisode, turns: readonly TownEpisodeTurn[], at: number): Pose {
  const faced = new Map(episode.lines.map((l) => [l.id, l.pose]));
  return linePose(turns.map((t) => ({ pose: t.who === 'them' ? faced.get(t.base) : undefined })), at) ?? 'side';
}

/** The first line a neighbour says (an episode's visitor: data/townStories.ts episodeVisitor), or -1. */
export function firstLineOf(items: readonly Pick<StoryItem, 'stage'>[], who: string | null): number {
  return who ? items.findIndex((it) => it.stage === who) : -1;
}

/**
 * Is the neighbour who drops in (first line `first`, -1: none) in the room? Each pass of the exchange (the whole listen,
 * line by line, the whole again) starts without them, and they come in at their first line of it: `reached` = the
 * furthest line of this pass that has sounded (the whole listen) or is on the screen (line by line), -1 before any.
 * The result card: in.
 */
export function visitorPresent(first: number, step: 'listen' | 'lines' | 'again' | 'result', reached: number): boolean {
  if (first < 0 || step === 'result') return true;
  return reached >= first;
}

/**
 * The pause before a line in the whole exchange: a turn to the other speaker takes a breath, the same one less. Each
 * clip already keeps ~120 ms of quiet at both ends (scripts/audio-lib.mjs), so a turn sounds ~0.45 s apart, about what
 * two people leave in a real talk (owner, 2026-12-07: 0.45 s here plus the clips' edges and loading made 0.7–1.5 s).
 */
export const TURN_GAP_MS = 200;
export const SAME_SPEAKER_GAP_MS = 100;

export function passGap(prev: Pick<StoryItem, 'speaker'> | undefined, next: Pick<StoryItem, 'speaker'>): number {
  if (!prev) return 0;
  return prev.speaker === next.speaker ? SAME_SPEAKER_GAP_MS : TURN_GAP_MS;
}

/** "Tập 1 · Ly cà phê đầu tiên", or "Nghe lại · Tập 1 · …". */
export function episodeHeading(episode: Pick<StoryEpisode, 'order' | 'title' | 'gold'>, relisten: boolean): string {
  if (episode.gold) return tl`${relisten ? 'Nghe lại · ' : ''}Chuyện riêng · ${episode.title}`;
  return tl`${relisten ? 'Nghe lại · ' : ''}Tập ${episode.order} · ${episode.title}`;
}

/**
 * What the game says to the gist. The honest win is a right gist on the episode's very first listen after one
 * whole listen (`firstWin`); a right gist after more listens, or on a later run, is only "right".
 */
export function gistVerdict(mode: 'new' | 'relisten', right: boolean, firstWin: boolean): Verdict {
  if (!right) {
    return {
      tone: 'bad',
      title: mode === 'relisten' ? 'Lần này chưa đúng ý chính.' : 'Chưa đúng ý chính.',
      emote: 'question',
      sfx: 'wrong',
    };
  }
  if (firstWin) return { tone: 'ok', title: 'Hiểu ý chính ngay lần đầu!', emote: 'heart', sfx: 'first' };
  return { tone: 'ok', title: mode === 'relisten' ? 'Vẫn nắm được ý chính!' : 'Đúng ý chính rồi.', emote: 'sparkle', sfx: 'right' };
}

/** What comes after a wrong gist, before the next step. */
export function gistFollowUp(mode: 'new' | 'relisten', right: boolean): string | null {
  if (right) return null;
  return mode === 'relisten' ? 'Đọc lại cả đoạn bên dưới. Ngày mai nghe lại lần nữa nhé.' : 'Nghe từng câu sẽ rõ hơn.';
}

/** When the episode comes back: "ngày mai", "sau 3 ngày", or never again (`gold`: a golden one comes back twice only). */
export function nextListenText(resident: string, daysToNext: number | null, gold = false): string {
  if (daysToNext === null && gold) return tl`Bạn đã nghe lại chuyện này đủ hai lần. ${resident} sẽ không kể lại nữa.`;
  if (daysToNext === null) return tl`Bạn đã nghe lại chuyện này đủ bốn lần. ${resident} sẽ không kể lại nữa.`;
  if (daysToNext <= 0) return tl`${resident} sẽ kể lại chuyện này hôm nay.`;
  if (daysToNext === 1) return tl`${resident} sẽ kể lại chuyện này ngày mai để bạn nghe lại.`;
  return tl`${resident} sẽ kể lại chuyện này sau ${daysToNext} ngày để bạn nghe lại.`;
}

export interface EpisodeSummaryRow {
  label: string;
  xu: number;
}

export interface EpisodeSummary {
  title: string;
  /** What this run measured: ✓ all right, ✗ not right, 'part' some lines (no cross for 6 of 7). */
  checks: { label: string; tone: 'ok' | 'bad' | 'part' }[];
  total: number;
  /** Where the xu came from, only when more than one thing paid. */
  rows: EpisodeSummaryRow[];
}

/** The result card of an episode run (`firstListen`: the run began with the episode's very first listen). */
export function episodeSummary(r: TownEpisodeResult, episode: Pick<StoryEpisode, 'order' | 'title' | 'gold'>, firstListen: boolean): EpisodeSummary {
  const checks: EpisodeSummary['checks'] = [];
  if (r.gistRight !== null) checks.push({ label: firstListen ? 'Ý chính, ngay lần nghe đầu' : 'Ý chính', tone: (firstListen ? r.gistFirstWin : r.gistRight) ? 'ok' : 'bad' });
  if (r.mode === 'new') {
    const tone = r.lines > 0 && r.linesRight === r.lines ? 'ok' : r.linesRight === 0 ? 'bad' : 'part';
    checks.push({ label: tl`Hiểu ${r.linesRight}/${r.lines} câu`, tone });
  }
  const rows: EpisodeSummaryRow[] = [];
  if (r.lineXu > 0) rows.push({ label: 'Các câu hiểu được', xu: r.lineXu });
  if (r.gistXu > 0) rows.push({ label: r.mode === 'relisten' ? 'Nghe lại, vẫn hiểu ý chính' : 'Hiểu ý chính ngay lần đầu', xu: r.gistXu });
  if (r.finishXu > 0) rows.push({ label: 'Nghe xong tập lần đầu', xu: r.finishXu });
  for (const t of r.tasksPaid) rows.push({ label: tl`Việc hôm nay: ${t.label}`, xu: t.reward });
  const title = episode.gold ? (r.mode === 'relisten' ? tl`Đã nghe lại: ${episode.title}` : tl`Xong chuyện riêng: ${episode.title}`) : r.mode === 'relisten' ? tl`Đã nghe lại Tập ${episode.order}` : tl`Xong Tập ${episode.order}: ${episode.title}`;
  return { title, checks, total: r.earned, rows: rows.length > 1 ? rows : [] };
}

/**
 * Where an episode's talk happens: a new episode in its own scene (the café, the park…), but a re-listen right where the
 * two meet, street or not (owner 2026-12-15: the resident must not run off to a scene spot and home to talk again).
 */
export function episodeTalkSetting(mode: EpisodeMode, setting: StorySetting): TalkSetting {
  return mode === 'relisten' ? { kind: 'here' } : setting;
}

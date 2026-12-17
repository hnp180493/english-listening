// "Chuyện ở thị trấn": the rules of the episodes (contract in ./story, content in data/townStories). Pure.
//
// An episode is heard three times over: once in one go with no text, then the gist question (the honest win: the
// main point understood on the very first listen); then line by line (play, pick the meaning, see how it was
// said); then once more in one go. Afterwards it comes back for a short re-listen (the whole exchange and the gist
// only) after 1, 3, 7 and 21 days: spaced re-listening. Episode 1 of every place is open from the first day (a
// resident whose place is not built yet lodges at the boarding house and talks all the same); episode 2 opens once
// episode 1 is finished AND the resident has a home of their own (their place built: what building adds, besides
// the house, its lit windows and the hearts over it). Episode 3 on (each resident's arc, data/stories) also waits for
// what its `requires` asks: friendship hearts and facts (./friendship episodeNeeds, docs/town.md §12).
//
//   a line                                   as any line of the town (3 / 2 / 1 xu, ./economy lineReward)
//   the gist right on the very first listen  +5 xu (EPISODE_GIST_FIRST_XU), once per episode
//   the first finish of an episode           +10 xu (EPISODE_FINISH_XU)
//   a re-listen with the gist right          +3 xu (EPISODE_RELISTEN_XU)
//   a finish or a re-listen                  counts as a conversation ("Trò chuyện với 2 người dân") and for the
//                                            daily task "Nghe trọn 1 tập chuyện" (./daily noteEpisode)
//
// Stored per episode in the town progress (./progress episodes): the next re-listen is derived from it, never stored.

import { goldEpisodeOf } from '../../data/gold';
import { storiesOfPlace } from '../../data/townStories';
import { townPlace } from '../../data/town';
import { noteEpisode, type TaskPayout } from './daily';
import { isBuilt } from './economy';
import { episodeNeeds, needsMet, type EpisodeNeeds } from './friendship';
import { addEarned, daysBefore, EPISODE_MAX_STAGE, episodeProgress, townDay, updateEpisode, type EpisodeProgress, type GistMark, type TownProgress } from './progress';
import type { StoryEpisode, StorySpeaker } from './story';
import { guestKey } from './voices';
import { episodeTownLines, placeStoryLines, storyLineById } from './storyLines';
import { choicesFor, seededRandom, type LineChoices } from './visit';

/** Days from one whole listen that counted to the next re-listen, by stage (1 = just finished). */
export const RELISTEN_DAYS: readonly number[] = [1, 3, 7, 21];
/** After a re-listen whose gist was not right: again the next day, at the same stage. */
export const RETRY_DAYS = 1;

export const EPISODE_GIST_FIRST_XU = 5;
export const EPISODE_FINISH_XU = 10;
export const EPISODE_RELISTEN_XU = 3;
/** A golden episode (docs/town.md §45): +40 xu on its first finish, and only two re-listens (day 7, day 21). */
export const GOLD_FINISH_XU = 40;
export const GOLD_RELISTEN_DAYS: readonly number[] = [7, 21];

export type EpisodeMode = 'new' | 'relisten';

// ───────────────────────── schedule ─────────────────────────

/** Finished at least once (the three steps done). */
export function isEpisodeFinished(e: EpisodeProgress | undefined): boolean {
  return (e?.stage ?? 0) >= 1;
}

/**
 * The local day ('YYYY-MM-DD') the next re-listen is due, or null: not finished yet, or every re-listen done. Counted
 * in local days from the day of the last whole listen (a re-listen is due from the start of its day). A last
 * re-listen whose gist was not right (`at` after `okAt`) brings it back the next day, at the same stage.
 */
export function episodeDueDay(e: EpisodeProgress | undefined, gold = false): string | null {
  const days_ = gold ? GOLD_RELISTEN_DAYS : RELISTEN_DAYS;
  if (!e || e.stage < 1 || e.stage >= (gold ? days_.length + 1 : EPISODE_MAX_STAGE) || e.at <= 0) return null;
  const days = e.at > e.okAt ? RETRY_DAYS : (days_[e.stage - 1] ?? days_[days_.length - 1]);
  return daysBefore(townDay(e.at), -days);
}

export function isEpisodeDue(e: EpisodeProgress | undefined, now: number, gold = false): boolean {
  const due = episodeDueDay(e, gold);
  return due !== null && townDay(now) >= due;
}

/** Whole days from `now` to the next re-listen (0 = today or overdue), null when none is scheduled. */
export function daysUntilRelisten(e: EpisodeProgress | undefined, now: number, gold = false): number | null {
  const due = episodeDueDay(e, gold);
  if (due === null) return null;
  const today = townDay(now);
  if (today >= due) return 0;
  let n = 0;
  for (let d = today; d < due && n < 400; n++) d = daysBefore(d, -1);
  return n;
}

/** Episodes of a place from this one on (1-based order) are told only at the resident's own home: the place built. */
export const HOME_EPISODE_FROM = 2;

/** The episode is told only once its resident has a home of their own (HOME_EPISODE_FROM on). Unknown: false. */
export function needsHome(episode: Pick<StoryEpisode, 'id' | 'placeId'>): boolean {
  return storiesOfPlace(episode.placeId).findIndex((e) => e.id === episode.id) + 1 >= HOME_EPISODE_FROM;
}

/**
 * Episode 1 of a place is open from the start (built or not: a lodger talks too); every later one once the one
 * before it is finished and the place is built (needsHome), and what its `requires` asks is met (hearts, facts).
 */
export function isEpisodeUnlocked(progress: TownProgress, episode: Pick<StoryEpisode, 'id' | 'placeId'>): boolean {
  const list = storiesOfPlace(episode.placeId);
  const i = list.findIndex((e) => e.id === episode.id);
  if (i < 0) return false;
  if (i === 0) return true;
  return isEpisodeFinished(episodeProgress(progress, list[i - 1].id)) && (!needsHome(episode) || isBuilt(progress, episode.placeId)) && needsMet(episodeNeeds(progress, list[i]));
}

/**
 * The next episode of `placeId` that waits only for friendship (hearts or facts: its `requires`): the one before it
 * finished, the house built when it needs one. null when nothing waits for that.
 */
export function episodeWaitingForFriend(progress: TownProgress, placeId: string): { episode: StoryEpisode; needs: EpisodeNeeds } | null {
  const list = storiesOfPlace(placeId);
  const i = list.findIndex((episode) => !isEpisodeFinished(episodeProgress(progress, episode.id)));
  if (i < 1 || !isEpisodeFinished(episodeProgress(progress, list[i - 1].id))) return null;
  if (needsHome(list[i]) && !isBuilt(progress, placeId)) return null;
  const needs = episodeNeeds(progress, list[i]);
  return needsMet(needs) ? null : { episode: list[i], needs };
}

/**
 * The episode that would be open now at `placeId` but for the house: the one before it finished, the place not
 * built. null when the place is built, or nothing waits for the house (no episode left, or the one before it is not
 * finished yet).
 */
export function episodeWaitingForHome(progress: TownProgress, placeId: string): StoryEpisode | null {
  if (isBuilt(progress, placeId)) return null;
  const list = storiesOfPlace(placeId);
  const i = list.findIndex((episode) => !isEpisodeFinished(episodeProgress(progress, episode.id)));
  if (i < 1 || !needsHome(list[i])) return null;
  return isEpisodeFinished(episodeProgress(progress, list[i - 1].id)) ? list[i] : null;
}

/** The first episode of `placeId` (its number, from 1) that opens by `hearts` hearts and was not heard to the end; null: all were. */
export function untoldEpisode(progress: TownProgress, placeId: string, hearts: number): number | null {
  const i = storiesOfPlace(placeId).findIndex((e) => (e.requires?.hearts ?? 0) <= hearts && !isEpisodeFinished(episodeProgress(progress, e.id)));
  return i < 0 ? null : i + 1;
}

export interface NextEpisode {
  episode: StoryEpisode;
  mode: EpisodeMode;
}

/**
 * What a conversation at `placeId` should be now: the next episode not finished yet (if it is open:
 * isEpisodeUnlocked), else null (the quick five-line chat). A due re-listen is never the story's next step (owner,
 * 2026-12-10: "bỏ nghe lại thành mạch truyện chính đi … để vào mạch truyện chính làm mất hứng thú"): it waits in the
 * resident's page of Sổ tay (dueRelisten), started only when the learner asks for it. A place not built yet has its
 * episode 1 like any other: its resident lodges at the boarding house.
 */
export function nextEpisode(progress: TownProgress, placeId: string, _now: number): NextEpisode | null {
  const open = storiesOfPlace(placeId).find((episode) => !isEpisodeFinished(episodeProgress(progress, episode.id)));
  return open && isEpisodeUnlocked(progress, open) ? { episode: open, mode: 'new' } : null;
}

/** The re-listen of `placeId` that is due now (the one due longest first), or null: practice the learner opens. */
export function dueRelisten(progress: TownProgress, placeId: string, now: number): NextEpisode | null {
  let due: { episode: StoryEpisode; day: string } | null = null;
  const gold = goldEpisodeOf(placeId);
  for (const episode of gold ? [...storiesOfPlace(placeId), gold] : storiesOfPlace(placeId)) {
    const e = episodeProgress(progress, episode.id);
    if (!isEpisodeDue(e, now, !!episode.gold)) continue;
    const day = episodeDueDay(e, !!episode.gold)!;
    if (!due || day < due.day) due = { episode, day };
  }
  return due ? { episode: due.episode, mode: 'relisten' } : null;
}

// ───────────────────────── who says it ─────────────────────────

/** The learner's own character. */
export const PLAYER_NAME = 'Bạn';

/** The name of whoever says a line: 'Bạn' for the learner's character, else the resident. */
export function speakerName(who: StorySpeaker, placeId: string, guests?: StoryEpisode['guests']): string {
  if (who === 'you') return PLAYER_NAME;
  const g = guestKey(who);
  if (g !== null) return guests?.[g]?.name ?? '';
  const id = who === 'them' ? placeId : who;
  return townPlace(id)?.resident ?? townPlace(placeId)?.resident ?? PLAYER_NAME;
}

/** Whose head the speech bubble goes over: a place id (its resident), 'player', or null for nobody in the scene. */
export function speakerOnStage(who: StorySpeaker, placeId: string): string | 'player' | null {
  if (who === 'you') return 'player';
  if (who === 'them') return placeId;
  if (guestKey(who) !== null) return null; // a guest of a golden episode is heard, never drawn
  return null; // another resident who joins the talk is only heard
}

// ───────────────────────── the choices ─────────────────────────

/**
 * The three meanings for one line of an episode: its own and two others from the lines of the same place's stories
 * (the same episode included: ./visit choicesFor ranks them by how easily they are confused with the right one).
 * Deterministic for (line, seed); pass the line's tries so far (./visit choiceSeed).
 */
export function storyChoices(lineId: string, episode: StoryEpisode, seed: number): LineChoices {
  const line = episodeTownLines(episode).find((l) => l.id === lineId);
  if (!line) return { options: [], answer: 0 };
  // never another form of the same moment (an option, a variant): it means nearly the same
  const base = storyLineById(lineId)?.line.base ?? lineId;
  const pool = (episode.gold ? [...placeStoryLines(episode.placeId), ...episodeTownLines(episode)] : placeStoryLines(episode.placeId)).filter((l) => l.id === lineId || (storyLineById(l.id)?.line.base ?? l.id) !== base);
  // a look-alike pair is never made of another line of this episode (just heard in the whole exchange)
  const own = new Set(episodeTownLines(episode).map((l) => l.id));
  return choicesFor(line, pool, seed, own);
}

/**
 * The gist question's three options in a seeded order (authors tend to write the right one first): the right one
 * is at a different place for seed n and n + 1.
 */
export function gistChoices(episode: StoryEpisode, seed: number): LineChoices {
  const opts = episode.gist.options;
  const s = Number.isFinite(seed) ? Math.floor(Math.abs(seed)) : 0;
  const rand = seededRandom(hash(episode.id));
  const base = Math.floor(rand() * opts.length);
  const answerAt = (base + s) % opts.length;
  const wrong = opts.filter((_, i) => i !== episode.gist.answer);
  if (rand() < 0.5) wrong.reverse();
  const options = [...wrong];
  options.splice(answerAt, 0, opts[episode.gist.answer]);
  return { options, answer: answerAt };
}

function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

// ───────────────────────── what a gist, a finish, a re-listen do ─────────────────────────

export interface GistEffect {
  progress: TownProgress;
  /** The gist was right after exactly one whole listen, on the episode's very first listen ever (the honest win). */
  firstWin: boolean;
  /** Xu for the gist (EPISODE_GIST_FIRST_XU for a first win; EPISODE_RELISTEN_XU for a right re-listen). */
  reward: number;
  /** Re-listen only: daily tasks the finished re-listen reached (a re-listen counts as a conversation). */
  tasksPaid: TaskPayout[];
}

/**
 * The gist of an episode answered after `passes` whole listens. A new episode: the first answer ever marks
 * `firstGist` (2 = right after one listen, 1 otherwise) and a right one after one listen pays EPISODE_GIST_FIRST_XU;
 * a later run of the same unfinished episode pays nothing for its gist (it was heard before). A re-listen of a
 * finished episode: it is a whole listen that counts (`at`), a right gist moves it a stage on (`okAt`) and pays
 * EPISODE_RELISTEN_XU, and it counts as a conversation for the daily task. The input is not changed.
 */
export function applyEpisodeGist(
  progress: TownProgress,
  episode: Pick<StoryEpisode, 'id' | 'placeId'>,
  mode: EpisodeMode,
  right: boolean,
  passes: number,
  now: number,
  device: string,
): GistEffect {
  const prev = episodeProgress(progress, episode.id);
  if (mode === 'new') {
    if ((prev?.firstGist ?? 0) !== 0) return { progress, firstWin: false, reward: 0, tasksPaid: [] };
    const firstWin = right && passes === 1;
    const mark: GistMark = firstWin ? 2 : 1;
    const marked = updateEpisode(progress, episode.id, (e) => ({ ...e, firstGist: mark }));
    if (marked === progress) return { progress, firstWin: false, reward: 0, tasksPaid: [] };
    const reward = firstWin ? EPISODE_GIST_FIRST_XU : 0;
    return { progress: addEarned(marked, device, reward), firstWin, reward, tasksPaid: [] };
  }
  if (!isEpisodeFinished(prev)) return { progress, firstWin: false, reward: 0, tasksPaid: [] };
  const t = Number.isFinite(now) && now > 0 ? now : 0;
  const listened = updateEpisode(progress, episode.id, (e) =>
    right ? { ...e, at: t, okAt: t, stage: Math.min(EPISODE_MAX_STAGE, e.stage + 1) } : { ...e, at: t },
  );
  if (listened === progress) return { progress, firstWin: false, reward: 0, tasksPaid: [] };
  const reward = right ? EPISODE_RELISTEN_XU : 0;
  const noted = noteEpisode(addEarned(listened, device, reward), episode.placeId, now, device);
  return { progress: noted.progress, firstWin: false, reward, tasksPaid: noted.tasksPaid };
}

export interface FinishEffect {
  progress: TownProgress;
  /** This run finished the episode for the first time. */
  firstFinish: boolean;
  /** EPISODE_FINISH_XU on the first finish, 0 otherwise. */
  reward: number;
  /** Daily tasks the finished episode reached (it counts as a conversation). */
  tasksPaid: TaskPayout[];
}

/**
 * A new episode heard through its three steps, with `linesRight` of its lines understood: finished (stage 1 at
 * least), the finish is a whole listen that counts (`at`, `okAt`: the first re-listen is due RELISTEN_DAYS[0] days
 * later), the best run kept, EPISODE_FINISH_XU on the first finish, and a conversation for the daily task. An episode
 * told only at home (needsHome) while its place is not built: nothing.
 */
export function applyEpisodeFinish(progress: TownProgress, episode: Pick<StoryEpisode, 'id' | 'placeId' | 'gold'>, linesRight: number, now: number, device: string): FinishEffect {
  if (needsHome(episode) && !isBuilt(progress, episode.placeId)) return { progress, firstFinish: false, reward: 0, tasksPaid: [] };
  const firstFinish = !isEpisodeFinished(episodeProgress(progress, episode.id));
  const t = Number.isFinite(now) && now > 0 ? now : 0;
  const lines = Number.isFinite(linesRight) ? Math.max(0, Math.floor(linesRight)) : 0;
  const finished = updateEpisode(progress, episode.id, (e) => ({ ...e, stage: Math.max(1, e.stage), at: t, okAt: t, bestLines: lines }));
  // a bad id never sticks: nothing is paid then, so nothing can be paid twice
  if (firstFinish && !isEpisodeFinished(episodeProgress(finished, episode.id))) return { progress, firstFinish: false, reward: 0, tasksPaid: [] };
  const reward = firstFinish ? (episode.gold ? GOLD_FINISH_XU : EPISODE_FINISH_XU) : 0;
  const noted = noteEpisode(addEarned(finished, device, reward), episode.placeId, now, device);
  return { progress: noted.progress, firstFinish, reward, tasksPaid: noted.tasksPaid };
}

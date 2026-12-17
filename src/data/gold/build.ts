// How a golden episode is written (docs/town.md §45): a list of lines in plain helpers, turned into a StoryEpisode with
// stable ids (`<place>-gold-NN` by position, a choice's options `-a|b|c`). The words are the owner's approved drafts
// (docs/drafts/gold10-*.md) word for word; this file only gives them a shape.
//
//   t(en, vi, face?)      the resident says it            y(en, vi)         the learner says it
//   x(key, en, vi, face?) a guest (g:<key>) says it        n(vi)             a line of narration (silent, read)
//   pick(a, b, c)         the learner chooses what to say (each `o(intent, en, vi)`); the options teach `gold:<place>-c<k><a|b|c>`
//   w(cond, ...lines)     the lines are there only when `cond` holds: 'rel:friend' | 'rel:lover' | 'rel:dating' | 'rel:engaged' |
//   ask(q, [options], answer, covers)  a listening question about the next `covers` spoken lines (words hidden until answered)
//                         'rel:married' | 'rel:ex', or 'c1a' (the learner picked option a of the first choice), or a list (any of)
//   hid(hint, line)       the line is heard but hidden (speaker, words, meaning) until answered in step 2
// A face is a FaceMood, then `+` (the camera eases in on the face) or `>` (they look aside): 'hurt+', 'sad>'.

import { isFaceMood, type FaceMood } from '../../core/town/faceMood';
import type { FactId, GoldAsk, GoldMeta, StoryChoice, StoryEpisode, StoryGuest, StoryLine, StorySetting } from '../../core/town/story';
import type { Level } from '../../core/types';

interface Spec {
  who: string;
  en: string;
  vi: string;
  face?: string;
  say?: string;
  when?: string[];
  hidden?: string;
  opts?: OptSpec[];
  narration?: true;
  ask?: GoldAsk;
}
interface OptSpec {
  intent: string;
  en: string;
  vi: string;
  say?: string;
}
type Face = string;

export const t = (en: string, vi: string, face?: Face, say?: string): Spec => ({ who: 'them', en, vi, face, say });
export const y = (en: string, vi: string, say?: string): Spec => ({ who: 'you', en, vi, say });
export const x = (key: string, en: string, vi: string, face?: Face, say?: string): Spec => ({ who: `g:${key}`, en, vi, face, say });
/** A named resident of the 13 who joins the scene: `place` is their place id (they have their own clip voice). */
export const r = (place: string, en: string, vi: string, face?: Face, say?: string): Spec => ({ who: place, en, vi, face, say });
export const o = (intent: string, en: string, vi: string, say?: string): OptSpec => ({ intent, en, vi, say });
export const pick = (...opts: OptSpec[]): Spec => ({ who: 'you', en: opts[0].en, vi: opts[0].vi, opts });
export const w = (cond: string | string[], ...lines: Spec[]): Spec[] => lines.map((l) => ({ ...l, when: [...(l.when ?? []), ...(Array.isArray(cond) ? cond : [cond])] }));
/** Narration ("(kể)"): Vietnamese only, read in its place, never spoken, answered, counted or paid. */
export const n = (vi: string): Spec => ({ who: 'them', en: '', vi, narration: true });
/** A listening question about the next `covers` spoken lines (their words stay hidden until it is answered). */
export const ask = (q: string, options: string[], answer: number, covers: number): Spec => ({ who: 'them', en: '', vi: q, ask: { options, answer, covers } });
export const hid = (hint: string, line: Spec): Spec => ({ ...line, hidden: hint });

export interface GoldDef {
  placeId: string;
  title: string;
  scene: string;
  level: Level;
  setting: StorySetting;
  window: [number, number];
  when: string;
  guests?: Record<string, StoryGuest>;
  gist: StoryEpisode['gist'];
  /** English texts of lines said to others, not to the learner: they keep tôi / bạn for lovers (exact; "…" at the end: a prefix). */
  plain?: string[];
  /** What stays in the world: [who (a place id), en, vi]. */
  world?: readonly (readonly [string, string, string])[];
  /** The Sổ tay's note of what changed. */
  kept?: string;
  lines: (Spec | Spec[])[];
  /** The learner's character is a woman in every version (Ben's). */
  player?: 'female';
  learn?: FactId[];
}

const pad = (n: number): string => String(n).padStart(2, '0');

/** 'c1a' = the fact a choice taught; 'a&b' = both hold; '!a' = not; (a list of them is any of). */
function cond(placeId: string, c: string): string {
  return c
    .split('&')
    .map((p) => (/^!?c\d[a-c]$/.test(p) ? p.replace(/c(\d[a-c])$/, `gold:${placeId}-c$1`) : p))
    .join('&');
}

function parseFace(f: string | undefined): { mood?: FaceMood; beat?: 'close' | 'away' } {
  if (!f) return {};
  const last = f[f.length - 1];
  const beat = last === '+' ? 'close' : last === '>' ? 'away' : undefined;
  const m = beat ? f.slice(0, -1) : f;
  if (!isFaceMood(m)) throw new Error(`not a face: ${f}`);
  return { mood: m, ...(beat ? { beat } : {}) };
}

/** The residents who are women (their lover is a man: he says anh, she says em); the others are men. Grace and Max have no lover. */
const WOMEN = new Set(['cafe', 'friend', 'office', 'clinic', 'park', 'cinema']);
const MEN = new Set(['square', 'shop', 'station', 'board', 'school']);
const KEEP = /bạn bè|bạn học|bạn thân|bạn cùng|người bạn|bạn gái|bạn trai|bạn đời|chúng tôi/giu;

/**
 * The Vietnamese of a line said between the two when they are lovers or were (anh / em), from the friends' (tôi / bạn).
 * `speaker`: the resident ('them') or the learner ('you'); null for anybody else (a guest keeps what they say).
 */
export function loversVi(vi: string, speaker: 'them' | 'you' | null, placeId: string): string {
  if (!speaker || (!WOMEN.has(placeId) && !MEN.has(placeId))) return vi;
  const res = WOMEN.has(placeId) ? 'em' : 'anh';
  const you = WOMEN.has(placeId) ? 'anh' : 'em';
  const mine = speaker === 'them' ? res : you;
  const yours = speaker === 'them' ? you : res;
  const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
  const keep: string[] = [];
  let s = vi.replace(KEEP, (m) => {
    keep.push(m);
    return `\uE000${keep.length - 1}\uE000`;
  });
  s = s.replace(/(?<!\p{L})(tôi|Tôi|bạn|Bạn)(?!\p{L})/gu, (m) => {
    const me = /^t/i.test(m);
    const w = me ? mine : yours;
    return m[0] === m[0].toUpperCase() ? cap(w) : w;
  });
  return s.replace(/\uE000(\d+)\uE000/g, (_, i) => keep[Number(i)]);
}

export function gold(def: GoldDef): StoryEpisode {
  const id = `${def.placeId}-gold`;
  let choiceNo = 0;
  // narration and questions have ids of their own (`-n<k>`, `-q<k>`), so the spoken lines keep the numbers they always had
  let spoken = 0;
  let nn = 0;
  let qq = 0;
  const lines: StoryLine[] = def.lines.flat().map((s) => {
    if (s.narration || s.ask) {
      const lid = s.ask ? `${id}-q${++qq}` : `${id}-n${++nn}`;
      const b: StoryLine = { id: lid, who: 'them', text: '', vi: s.vi };
      if (s.narration) b.narration = true;
      if (s.ask) b.ask = s.ask;
      if (s.when?.length) b.when = s.when.length === 1 ? cond(def.placeId, s.when[0]) : s.when.map((c) => cond(def.placeId, c));
      return b;
    }
    const lineId = `${id}-${pad(++spoken)}`;
    const base: StoryLine = { id: lineId, who: s.who, text: s.en, vi: s.vi };
    if (s.say) base.say = s.say;
    const f = parseFace(s.face);
    if (f.mood) base.mood = f.mood;
    if (f.beat) base.beat = f.beat;
    if (s.when?.length) base.when = s.when.length === 1 ? cond(def.placeId, s.when[0]) : s.when.map((c) => cond(def.placeId, c));
    if (s.hidden) base.hidden = s.hidden;
    const toOthers = (en: string) => (def.plain ?? []).some((p) => (p.endsWith('…') ? en.startsWith(p.slice(0, -1)) : en === p));
    const shared = !(s.when ?? []).some((c) => c.includes('rel:'));
    const speaker = s.who === 'them' || s.who === 'you' ? s.who : null;
    const vis = (vi: string, en: string) => {
      if (toOthers(en)) return null;
      const l = loversVi(vi, speaker, def.placeId);
      return shared && l !== vi ? ([{ if: 'rel:lover', vi: l }, { if: 'rel:ex', vi: l }] as { if: FactId; vi: string }[]) : null;
    };
    const mine = s.opts ? null : vis(s.vi, s.en);
    if (mine) base.vis = mine;
    if (s.opts) {
      choiceNo++;
      base.choices = s.opts.map((p, k): StoryChoice => {
        const letter = 'abc'[k];
        const c: StoryChoice = { id: `${lineId}-${letter}`, intent: p.intent, text: p.en, vi: p.vi, learn: [`gold:${def.placeId}-c${choiceNo}${letter}`] };
        if (p.say) c.say = p.say;
        const pv = vis(p.vi, p.en);
        if (pv) c.vis = pv;
        return c;
      });
    }
    return base;
  });
  const meta: GoldMeta = {
    window: def.window,
    when: def.when,
    ...(def.world ? { world: def.world.map(([who, text, vi], k) => ({ id: `${def.placeId}-gold-w${k + 1}`, who, text, vi })) } : {}),
    ...(def.kept ? { kept: def.kept } : {}),
    ...(def.player ? { player: def.player } : {}),
  };
  return {
    id,
    placeId: def.placeId,
    order: 99,
    title: def.title,
    scene: def.scene,
    level: def.level,
    lines,
    gist: def.gist,
    setting: def.setting,
    gold: meta,
    ...(def.guests ? { guests: def.guests } : {}),
    ...(def.learn ? { learn: def.learn } : {}),
  };
}

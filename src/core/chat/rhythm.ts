// How a reply comes in (docs/mood.md §4): its pauses and its pace by how the person feels, the texts one answer is split
// into, and where a large face stands beside a reply. All from the ONE answer of one request; pure display. Every wait is
// short, counted from the moment of "Gửi" (the wait for the AI is most of it), skipped by a tap and by reduced motion.

import type { FaceMood } from '../town/faceMood';
import type { MoodKind } from '../town/mood';
import { SAME_TURN_MS } from './upset';
import type { ChatMsg } from './types';

/** The kinds of face that read as one mood: a large face comes only when this changes. Null: keeps the one before. */
export type FaceGroup = 'warm' | 'love' | 'angry' | 'hurt' | 'surprised';
const GROUPS: Readonly<Record<FaceGroup, readonly FaceMood[]>> = {
  warm: ['happy', 'laugh', 'tease', 'excited', 'moved', 'gentle', 'relieved', 'proud', 'determined'],
  love: ['love', 'flustered'],
  angry: ['angry', 'pout', 'serious'],
  // (these share one drawn face: core/town/faceMood plainFace)
  hurt: ['hurt', 'sad', 'cry', 'wistful', 'worried', 'nervous', 'scared', 'sorry'],
  surprised: ['surprised', 'confused'],
};
const GROUP_OF: ReadonlyMap<FaceMood, FaceGroup> = new Map(Object.entries(GROUPS).flatMap(([g, faces]) => faces.map((f) => [f, g as FaceGroup] as const)));
export const faceGroup = (m: FaceMood | undefined): FaceGroup | null => (m ? (GROUP_OF.get(m) ?? null) : null);

/** The replies that get the large face: where the mood is another than the one before (a chat begins warm: no face for that). */
export function faceChanges(msgs: readonly ChatMsg[]): ReadonlySet<string> {
  const out = new Set<string>();
  let last: FaceGroup = 'warm';
  for (const m of msgs) {
    const g = m.from === 'them' ? faceGroup(m.mood) : null;
    if (!g || g === last) continue;
    last = g;
    out.add(m.id);
  }
  return out;
}

/** At most this many texts from one answer. */
export const MAX_PARTS = 4; // owner 2026-12-19: "người thật họ hay chat nhiều dòng … tối đa 4 dòng"

/** One answer as the texts it was written as: its lines (at most MAX_PARTS, the rest joined to the last). */
export function splitReply(reply: string): string[] {
  const lines = reply.split(/\n+/).map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  return lines.length <= MAX_PARTS ? lines : [...lines.slice(0, MAX_PARTS - 1), lines.slice(MAX_PARTS - 1).join(' ')];
}

/** The last text of an answer (a photo's and the mood's carrier), of the message list from `i` on. */
export function sameTurn(a: ChatMsg, b: ChatMsg | undefined): boolean {
  return !!b && a.from === 'them' && b.from === 'them' && !a.mood && b.at - a.at <= SAME_TURN_MS;
}

export interface Rhythm {
  /** "Đã xem" under the learner's message while they let it wait. */
  seen: boolean;
  /** What shows from "Gửi" on until the text may come: [until ms, typing dots or nothing]. */
  wait: readonly (readonly [number, boolean])[];
  /** Between two texts of one answer (ms, dots). */
  gap: number;
  /** Characters typed a second. */
  cps: number;
}

const PLAIN: Rhythm = { seen: false, wait: [], gap: 500, cps: 45 };
/** Everything at once (reduced motion, or the learner tapped). */
export const AT_ONCE: Rhythm = { seen: false, wait: [], gap: 0, cps: Infinity };

/** How somebody who feels like this answers. */
export function rhythmOf(mood: MoodKind, strength: number): Rhythm {
  switch (mood) {
    case 'angry':
    case 'sulking':
    case 'jealous':
      // a silence, then the dots: never dots that stop and start again (owner 2026-12-19: "loading xong rồi tắt xong rồi hiện lại gây khó chịu")
      return strength >= 2 ? { seen: true, wait: [[2000, false], [3000, true]], gap: 700, cps: 60 } : PLAIN;
    case 'hurt':
      return strength >= 2 ? { seen: true, wait: [[1500, false], [2800, true]], gap: 900, cps: 30 } : PLAIN;
    case 'heartbroken':
      return { seen: false, wait: [[1500, false], [2400, true]], gap: 1000, cps: 22 };
    case 'sad':
    case 'sorry':
      return { ...PLAIN, gap: 800, cps: 30 };
    case 'missing':
      return { ...PLAIN, gap: 600, cps: 60 };
    case 'happy':
    case 'excited':
      return { ...PLAIN, gap: 350, cps: 65 };
    default:
      return PLAIN;
  }
}

/** The longest wait a mood adds when the answer is there at once (ms). */
export const waitEnd = (r: Rhythm): number => r.wait[r.wait.length - 1]?.[0] ?? 0;

/** Whether the dots show `ms` after "Gửi" (after the waits: always, the answer is still on its way). */
export const dotsAt = (r: Rhythm, ms: number): boolean => r.wait.find(([until]) => ms < until)?.[1] ?? true;

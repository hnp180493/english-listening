// Who says a line of married life's drama, in which voice (docs/marriage-plan.md §9), and the line found again by its id
// (a review card `talk:<id>`, features/review/resolve). The one place the scene player (features/town/romance/DramaFlow),
// Ôn tập and the clip inventory (core/audioInventory addDrama) agree on, so a generated clip is the clip that plays:
// - a town resident ('them' when the partner is one, a 'third' who is one): their own Gemini voice, connected (the
//   browser's voice of their sex until the owner generates the clip: never a paid request);
// - a Westbay person, Mrs Penrose ('clerk'): their Westbay Gemini voice when its clip is made (./cityVoices,
//   ./westbayLines group city-romance), else a browser voice as before;
// - the learner ('you'): a browser voice of their character's sex (no clip, never in the inventory).

import { DRAMA_PACKS, packScenes, REGISTRY_FILE } from '../../data/romance/drama';
import { CONFRONT_ANSWERS, CONFRONT_PARTS, CONFRONT_STEP_IN, confrontLines } from '../../data/romance/confront';
import { ANNIVERSARY_ANSWERS, ANNIVERSARY_PARTS } from '../../data/romance/anniversary';
import { cityCastVoice, cityLineText } from './cityAudio';
import type { DramaLine, DramaPack, DramaScene, DramaWho } from './dramaTypes';

/** The speech level drama lines are decoded at (the jobs' middle level). */
export const DRAMA_LEVEL = 2;

/** The speaker id of a line: the partner's id, the scene's third, 'player', 'penrose', or 'kid'. */
export function dramaSpeaker(who: DramaWho, scene: Pick<DramaScene, 'third'>, partner: string): string {
  switch (who) {
    case 'them':
      return partner;
    case 'third':
      return scene.third ?? partner;
    case 'you':
      return 'player';
    case 'clerk':
      return 'penrose';
    default:
      return 'kid';
  }
}

/** A drama line as the jobs' line player takes it (features/town/jobs/jobAudio sayJobLine). */
export function dramaJobLine(line: DramaLine, scene: Pick<DramaScene, 'third'>, partner: string): { id: string; who: string; text: string; vi: string } {
  return { id: line.id, who: line.speaker ?? dramaSpeaker(line.who, scene, partner), text: line.en, vi: line.vi };
}

export interface FoundDramaLine {
  line: { id: string; who: string; text: string; vi: string };
  scene: DramaScene;
  partner: string;
}

let index: Map<string, FoundDramaLine> | null = null;

function scenesOf(p: DramaPack): DramaScene[] {
  // an ex's greetings are said as a little scene of their own
  const greet: DramaScene = { id: `${p.who}-ex-greet`, title: 'Lời chào của người cũ', scene: '', lines: Object.values(p.ex.greet).flat(), blocks: [] };
  return [...packScenes(p), greet];
}

function build(): Map<string, FoundDramaLine> {
  const m = new Map<string, FoundDramaLine>();
  for (const p of DRAMA_PACKS) for (const scene of scenesOf(p)) for (const l of scene.lines) m.set(l.id, { line: dramaJobLine(l, scene, p.who), scene, partner: p.who });
  for (const l of REGISTRY_FILE.lines) m.set(l.id, { line: dramaJobLine(l, REGISTRY_FILE, 'penrose'), scene: REGISTRY_FILE, partner: 'penrose' });
  // the group scene's lines (M5, data/romance/confront): each person's eight, in their own voice
  for (const p of CONFRONT_PARTS) {
    const scene: DramaScene = { id: `group-${p.who}`, title: 'Mọi người đã biết chuyện', scene: '', lines: [...confrontLines(p), ...CONFRONT_STEP_IN.map((a) => a.line), ...CONFRONT_ANSWERS.map((a) => a.line)], blocks: [] };
    for (const l of scene.lines) if (!m.has(l.id)) m.set(l.id, { line: dramaJobLine(l, scene, p.who), scene, partner: p.who });
  }
  // the wedding anniversary's lines (data/romance/anniversary): each partner's four, in their own voice
  for (const p of ANNIVERSARY_PARTS) {
    const scene: DramaScene = { id: `${p.who}-anniv`, title: 'Ngày kỷ niệm', scene: '', lines: [p.tomorrow, p.dayAfter, p.day, p.forgot, ...ANNIVERSARY_ANSWERS.map((a) => a.line)], blocks: [] };
    for (const l of scene.lines) if (!m.has(l.id)) m.set(l.id, { line: dramaJobLine(l, scene, p.who), scene, partner: p.who });
  }
  return m;
}

/** A drama line by its id (a review card's ref), or undefined. */
export function dramaLineByRef(ref: string): FoundDramaLine | undefined {
  index ??= build();
  return index.get(ref);
}

/** Every drama line the learner can miss (never their own lines): the refs review cards may hold. */
export function allDramaRefs(): string[] {
  index ??= build();
  return [...index.values()].filter((f) => f.line.who !== 'player').map((f) => f.line.id);
}

/** Every drama line (the learner's too), as the line player takes it: Westbay's are clipped by ./westbayLines. */
export function allDramaLines(): FoundDramaLine['line'][] {
  index ??= build();
  return [...index.values()].map((f) => f.line);
}

/** Every line said by a town resident, with its clip text and voice (core/audioInventory addDrama). */
export function dramaClipLines(): { id: string; text: string; voice: NonNullable<ReturnType<typeof cityCastVoice>> }[] {
  index ??= build();
  const out: { id: string; text: string; voice: NonNullable<ReturnType<typeof cityCastVoice>> }[] = [];
  for (const f of index.values()) {
    const voice = cityCastVoice(f.line.who);
    if (voice) out.push({ id: f.line.id, text: cityLineText(f.line, DRAMA_LEVEL), voice });
  }
  return out;
}

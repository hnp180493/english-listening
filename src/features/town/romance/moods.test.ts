// The partner's face in the hard scenes: the learner says sorry, so the partner never looks like the sheepish one
// (owner, 2026-12-17: "đang xin lỗi mà để hình avatar kỳ vậy?": the 'worried' picture is a grin, hand behind the head).

import { describe, expect, it } from 'vitest';
import { allDramaScenes } from '../../../data/romance/drama';
import type { DramaScene } from '../../../core/town/dramaTypes';
import { STEP_POINTS } from '../../../core/town/romance';
import { MOOD_FALLBACK } from '../portraitSheet';
import { answeredMood, apologyMood, HARD_KINDS, openingMood, OPENING_MOOD } from './moods';

const GRINS = new Set(['worried', 'sorry', 'nervous', 'happy', 'laugh', 'tease', 'excited', 'love']);
const apologies = allDramaScenes().filter((s) => s.id.includes('-apology-'));

describe('the face in a sad scene', () => {
  it('no hard scene opens on a grin, and every kind has an opening face', () => {
    // (OPENING_MOOD is a Record over every RomanceKind: a new kind does not compile until it has one)
    expect(Object.keys(OPENING_MOOD).sort()).toEqual(Object.keys(STEP_POINTS).sort());
    for (const k of HARD_KINDS) expect(GRINS.has(openingMood(k)), k).toBe(false);
    // and a kind the learner answers in a hard scene never turns to a smile on the first answer
    for (const k of HARD_KINDS) for (const p of [0, 5, 10]) expect(GRINS.has(answeredMood(k, p)), `${k} ${p}`).toBe(false);
    expect(GRINS.has(openingMood('meet', { meetOk: false }))).toBe(false);
  });

  it('a hard scene never falls back to, or shows, a grin on the partner', () => {
    const hard = (s: DramaScene) => /-(quarrel|cold|separation|mediation|consider|parting|home)(-|$)/.test(s.id);
    const scenes = allDramaScenes().filter((s) => hard(s) || s.id.includes('-apology-'));
    expect(scenes.length).toBeGreaterThan(100);
    // (nervous and sorry no longer fall back to the worried grin; only Zoe's own nervous cell is a smile with a sweat drop)
    const grinOn = (s: DramaScene, m: string | undefined) => (m === 'nervous' ? s.id.startsWith('cinema-') || s.lines[0]?.id.startsWith('dr-cinema-') : m === 'sorry' ? false : GRINS.has(m ?? ''));
    const grins = scenes.flatMap((s) => s.lines.filter((l) => l.who === 'them' && grinOn(s, l.mood)).map((l) => `${l.id} ${l.mood}: ${l.en}`));
    expect(grins).toEqual([]);
  });

  it('no face falls back through the sheepish grin', () => {
    for (const m of ['scared', 'sorry', 'nervous', 'hurt', 'cry', 'angry', 'serious', 'confused'] as const) expect(MOOD_FALLBACK[m].includes('worried'), m).toBe(false);
  });

  it('an apology: sad on what hurt them, softer when the learner got it', () => {
    expect(apologies.length).toBeGreaterThan(50);
    for (const s of apologies) {
      const typed = s.blocks.find((b) => b.kind === 'typed');
      if (typed?.kind !== 'typed') continue;
      expect(apologyMood(s, typed.line), s.id).toBe('sad');
      const good = s.blocks.flatMap((b) => (b.kind === 'say' && b.when && 'not' in b.when ? b.lines : []));
      const bad = s.blocks.flatMap((b) => (b.kind === 'say' && b.when && 'hit' in b.when ? b.lines : []));
      for (const l of good) expect(apologyMood(s, l), l).toBe('gentle');
      for (const l of bad) expect(apologyMood(s, l), l).toBeUndefined();
      // and no line of it carries a grin of its own before they forgive
      for (const l of s.lines) if (l.who === 'them' && !good.includes(l.id) && !bad.includes(l.id)) expect(GRINS.has(l.mood ?? ''), l.id).toBe(false);
    }
  });
});

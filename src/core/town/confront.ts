// The scene when the ones dated at the same time have it out (docs/marriage-plan.md M5), put together for whoever they
// are from their own lines (data/romance/confront.ts): their talks at once (the first one's hurt is the key line), "who
// was hurt by what" (the others' hurts are the wrong options, what a careless ear would take), then they turn on EACH
// OTHER (owner, 2026-12-16: "đánh ghen"): each throws something at the next, who answers back, and the learner must hear
// what it was about, then step in or make it worse (the rivals agree on one thing: the learner). Last, what they want now
// and the learner's answer by intent, a hand held out between the rivals when no answer was poor, and what each says as
// they go. Played by DramaFlow; the outcome goes into the book as 'confronted' for each of them (./lifeStore
// finishDrama). It decides as before: mishearing what the rivals throw at each other is only a review card.

import { CONFRONT_ANSWERS, CONFRONT_OTHER_ABOUT, CONFRONT_STEP_IN, confrontLines, confrontPartOf, type ConfrontPart } from '../../data/romance/confront';
import { townPlace } from '../../data/town';
import { cityPerson } from './cityPeople';
import type { DramaScene } from './dramaTypes';
import { tl } from '../../i18n';

const nameOf = (who: string) => townPlace(who)?.resident ?? cityPerson(who)?.name ?? who;

/** The group scene for these people (oldest courtship first), or null when fewer than two have lines. */
export function confrontScene(group: readonly string[]): DramaScene | null {
  const parts = group.map(confrontPartOf).filter((p): p is ConfrontPart => !!p);
  if (parts.length < 2) return null;
  const first = parts[0];
  const options = [...parts.map((p) => ({ id: p.who, vi: p.about })), ...(parts.length < 3 ? [{ id: 'other', vi: CONFRONT_OTHER_ABOUT }] : [])].sort((a, b) =>
    a.id < b.id ? -1 : 1,
  );
  // round the circle: each throws one at the next, who answers (two: there and back)
  const rounds = parts.map((p, i) => [p.jab.id, parts[(i + 1) % parts.length].back.id]);
  // the right one is not always first: moved on by the name's length, the same every time for the same person
  const blames = first.blames.map((vi, i) => ({ id: ['is', 'no-1', 'no-2'][i], vi }));
  const shift = first.who.length % 3;
  const others = parts.slice(1).map((p) => p.turn.id);
  return {
    id: `group-${parts.map((p) => p.who).join('-')}`,
    title: 'Mọi người đã biết chuyện',
    scene: 'Những người bạn đang hẹn hò cùng lúc đã nghe chuyện, và cùng nhau chặn bạn lại.',
    lines: [...parts.flatMap(confrontLines), ...CONFRONT_STEP_IN.map((a) => a.line), ...CONFRONT_ANSWERS.map((a) => a.line)],
    blocks: [
      {
        kind: 'threads',
        tracks: parts.map((p, i) => ({ label: nameOf(p.who), lines: [p.open.id, p.hurt.id], key: i === 0 ? p.hurt.id : undefined })),
        hit: 'missed',
      },
      { kind: 'question', about: first.hurt.id, q: tl`${nameOf(first.who)} buồn vì chuyện gì?`, options, answer: first.who, hit: 'who' },
      { kind: 'say', lines: rounds[0] },
      { kind: 'question', about: first.jab.id, q: tl`${nameOf(first.who)} trách ${nameOf(parts[1].who)} chuyện gì?`, options: [...blames.slice(shift), ...blames.slice(0, shift)], answer: 'is', hit: 'fight' },
      {
        kind: 'intent',
        ask: rounds.slice(1).flat(),
        options: CONFRONT_STEP_IN.map((a) => ({ label: a.label, say: a.line.id, reply: a.right ? [] : [first.turn.id], right: a.right })),
        hit: 'excuse',
      },
      {
        kind: 'intent',
        ask: parts.map((p) => p.want.id),
        options: CONFRONT_ANSWERS.map((a) => ({ label: a.label, say: a.line.id, reply: a.right ? [] : others, right: a.right })),
        hit: 'excuse',
      },
      { kind: 'say', lines: [first.truce.id, ...parts.slice(1).map((p) => p.truce.id)], when: { not: 'excuse' } },
      { kind: 'say', lines: parts.map((p) => p.part.id) },
    ],
    lost: ['missed', 'who', 'excuse'],
  };
}

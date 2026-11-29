// The scene when the ones dated at the same time have it out with the learner together (docs/marriage-plan.md M5), put
// together for whoever they are from their own lines (data/romance/confront.ts): their talks at once (the first one's
// hurt is the key line), "who was hurt by what" (the others' hurts are the wrong options, what a careless ear would
// take), what they want now and the learner's answer by intent, then what each says as they go. Played by DramaFlow;
// the outcome goes into the book as 'confronted' for each of them (./lifeStore finishDrama).

import { CONFRONT_ANSWERS, CONFRONT_OTHER_ABOUT, confrontPartOf, type ConfrontPart } from '../../data/romance/confront';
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
  return {
    id: `group-${parts.map((p) => p.who).join('-')}`,
    title: 'Mọi người đã biết chuyện',
    scene: 'Những người bạn đang hẹn hò cùng lúc đã nghe chuyện, và cùng đến gặp bạn ở quảng trường.',
    lines: [...parts.flatMap((p) => [p.open, p.hurt, p.want, p.part]), ...CONFRONT_ANSWERS.map((a) => a.line)],
    blocks: [
      {
        kind: 'threads',
        tracks: parts.map((p, i) => ({ label: nameOf(p.who), lines: [p.open.id, p.hurt.id], key: i === 0 ? p.hurt.id : undefined })),
        hit: 'missed',
      },
      { kind: 'question', about: first.hurt.id, q: tl`${nameOf(first.who)} buồn vì chuyện gì?`, options, answer: first.who, hit: 'who' },
      {
        kind: 'intent',
        ask: parts.map((p) => p.want.id),
        options: CONFRONT_ANSWERS.map((a) => ({ label: a.label, say: a.line.id, reply: [], right: a.right })),
        hit: 'excuse',
      },
      { kind: 'say', lines: parts.map((p) => p.part.id) },
    ],
  };
}

// The one example shown big under the learner's weakest sound change (Hôm nay, Tiến độ). Not decoded: the decoder leaves short
// fragments like "going to" (no verb after it) unchanged, so each sound change carries its own example (core/phenomena.ts).

import { PHENOMENON_INFO } from '../core/phenomena';
import type { DecodeResult, Phenomenon, SpokenSegment } from '../core/types';

const same = (a: string | undefined, b: string | undefined) => !!a && !!b && a.toLowerCase() === b.toLowerCase();

/** The example as a decode result: the words that change are one group, the words around them stay plain ("next | day"). */
export function exampleResult(p: Phenomenon): DecodeResult {
  const { written, spoken, say } = PHENOMENON_INFO[p].example;
  const words = written.split(' ');
  const said = spoken.split(' ');
  let head = 0;
  while (head < words.length - 1 && head < said.length - 1 && same(words[head], said[head])) head++;
  let tail = 0;
  while (tail < words.length - head - 1 && tail < said.length - head - 1 && same(words[words.length - 1 - tail], said[said.length - 1 - tail])) tail++;

  let at = 0;
  const tokens = words.map((raw, index) => {
    const start = at;
    at += raw.length + 1;
    return { index, raw, word: raw.toLowerCase(), start, end: start + raw.length };
  });
  const plain = (i: number): SpokenSegment => ({ from: i, to: i, written: words[i], spoken: words[i], annotationIds: [] });
  const from = head;
  const to = words.length - 1 - tail;
  const original = words.slice(from, to + 1).join(' ');
  const changed = said.slice(head, said.length - tail).join(' ');
  return {
    input: written,
    tokens,
    annotations: [{ id: p, type: p, from, to, original, spoken: changed, rule: '' }],
    segments: [
      ...words.slice(0, from).map((_, i) => plain(i)),
      { from, to, written: original, spoken: changed, annotationIds: [p] },
      ...words.slice(to + 1).map((_, i) => plain(to + 1 + i)),
    ],
    spokenText: spoken,
    speakText: say,
  };
}

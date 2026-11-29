// The wedding anniversary's three scenes, put together at run time from a partner's four lines (data/romance/
// anniversary.ts): the day's talk that says it is coming (a notebook: when), the day itself (a question after
// listening), the day after one forgotten (an answer by intent). Played by DramaFlow; the rules are core/town/drama.ts
// anniversaryNow, the book's events are written by ./lifeStore finishDrama.

import { ANNIVERSARY_ANSWERS, anniversaryPartOf } from '../../data/romance/anniversary';
import { ANNIVERSARY_DAYS } from './drama';
import type { DramaScene } from './dramaTypes';
import { tl } from '../../i18n';

/** Which anniversary, in Vietnamese ("100 ngày cưới", "2 năm ngày cưới"). */
export function anniversaryLabel(n: number): string {
  if (n === 30) return 'Một tháng ngày cưới';
  if ((ANNIVERSARY_DAYS as readonly number[]).includes(n)) return tl`${n} ngày cưới`;
  return tl`${Math.round(n / 365)} năm ngày cưới`;
}

/** The notebook's three answers: what was heard, as days from today. */
export const ANNIVERSARY_WHEN = [
  { value: 'tomorrow', label: 'Ngày mai', days: 1 },
  { value: 'day-after', label: 'Ngày kia', days: 2 },
  { value: 'next-week', label: 'Tuần sau', days: 7 },
] as const;

/** The day's talk saying it is coming in `offset` days (1 or 2). */
export function anniversaryTellScene(who: string, n: number, offset: number): DramaScene | null {
  const p = anniversaryPartOf(who);
  if (!p) return null;
  const line = offset === 1 ? p.tomorrow : p.dayAfter;
  return {
    id: `${who}-anniv-tell-${offset}`,
    title: tl`Sắp tới ${anniversaryLabel(n).toLowerCase()}`,
    scene: 'Trong lúc trò chuyện hằng ngày, người ấy nhắc tới một ngày đặc biệt của hai người.',
    lines: [line],
    blocks: [
      { kind: 'say', lines: [line.id] },
      {
        kind: 'notebook',
        entries: [
          {
            key: 'anniv',
            label: 'Ngày kỷ niệm là hôm nào',
            line: line.id,
            answer: offset === 1 ? 'tomorrow' : 'day-after',
            options: ANNIVERSARY_WHEN.map((w) => ({ value: w.value, label: w.label })),
          },
        ],
      },
    ],
  };
}

/** The day itself (noted right). */
export function anniversaryDayScene(who: string, n: number): DramaScene | null {
  const p = anniversaryPartOf(who);
  if (!p) return null;
  const order = [0, 1, 2].sort((a, b) => ((a + n) % 3) - ((b + n) % 3));
  return {
    id: `${who}-anniv-day`,
    title: anniversaryLabel(n),
    scene: 'Hôm nay là ngày kỷ niệm của hai người, đúng như bạn đã ghi.',
    lines: [p.day],
    blocks: [
      { kind: 'say', lines: [p.day.id] },
      { kind: 'question', about: p.day.id, q: p.q, options: order.map((i) => ({ id: `o${i}`, vi: p.options[i] })), answer: 'o0', hit: 'anniv-q' },
    ],
  };
}

/** In the days after one forgotten (core/town/drama ANNIVERSARY_FORGOT_DAYS). */
export function anniversaryForgotScene(who: string): DramaScene | null {
  const p = anniversaryPartOf(who);
  if (!p) return null;
  return {
    id: `${who}-anniv-forgot`,
    title: 'Ngày kỷ niệm bị quên',
    scene: 'Sau ngày kỷ niệm. Người ấy vẫn nói chuyện với bạn, nhưng giọng khác hẳn.',
    lines: [p.forgot, ...ANNIVERSARY_ANSWERS.map((a) => a.line)],
    blocks: [
      {
        kind: 'intent',
        ask: [p.forgot.id],
        options: ANNIVERSARY_ANSWERS.map((a) => ({ label: a.label, say: a.line.id, reply: [], right: a.right })),
        hit: 'anniv-answer',
      },
    ],
  };
}

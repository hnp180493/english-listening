import { describe, expect, it } from 'vitest';
import { align } from './align';
import { buildDiff } from './diff';
import { countUnits, marksOf, typoNote, verdictSub, verdictTitle } from './verdict';

const S = 'Did you get my message last night?'.split(' ');
const units = (typed: string) => {
  const a = typed.split(' ').filter(Boolean);
  return buildDiff(S, a, align(S, a).ops);
};
const title = (typed: string, first = false) => verdictTitle(countUnits(units(typed)), first);

describe('how an answer went, in words', () => {
  it('names what was wrong, missing and too many', () => {
    expect(title('Do you get my message that night')).toBe('Sai 2 từ');
    expect(title('Do you get my message night')).toBe('Sai 1 từ, thiếu 1');
    expect(title('Did you get my message night')).toBe('Thiếu 1 từ');
    expect(title('Did you get my new message last night')).toBe('Thừa 1 từ');
  });

  it('all right, on the first listen or not', () => {
    expect(title('did you get my message last night')).toBe('Đúng hết!');
    expect(title('did you get my message last night', true)).toBe('Nghe 1 lần là đúng!');
  });

  it('the answer asked for: no score, no word marked', () => {
    expect(title('')).toBe('Đáp án');
    expect(verdictSub(countUnits(units('')))).toBe('');
    expect(marksOf(units('')).marks.size).toBe(0);
  });

  it('the muted half', () => {
    const c = countUnits(units('Do you get my message that night'));
    expect(verdictSub(c, { listens: { normal: 2, slow: 0, chunks: 0 } })).toBe('đúng 5/7, nghe 2 lần');
    expect(verdictSub(c, { hinted: true })).toBe('đúng 5/7, có dùng gợi ý');
    const all = countUnits(units('did you get my message last night'));
    expect(verdictSub(all, { firstListen: true, listens: { normal: 1, slow: 0, chunks: 0 } })).toBe('7/7 từ');
  });
});

describe('the marks over the big sentence', () => {
  it('sit on the words they belong to', () => {
    const { marks, extras } = marksOf(units('Do you get my new message night'));
    expect(marks.get(0)).toEqual({ kind: 'wrong', answer: 'Do' });
    expect(marks.has(4)).toBe(false);
    expect(marks.get(5)).toEqual({ kind: 'missing' });
    expect(extras.get(3)).toEqual(['new']);
    expect(marks.has(1)).toBe(false);
  });

  it('a small spelling slip is said to count as right', () => {
    expect(typoNote(units('Did you get my mesage last night'))).toBe('“mesage” là lỗi chính tả nhỏ, vẫn tính đúng.');
    expect(typoNote(units('Did you get my message last night'))).toBe('');
  });
});

import { describe, expect, it } from 'vitest';
import { READ_MAX_MS, READ_MIN_MS, readingMs } from './readingTime';

describe('readingMs: how long a passing message stays up', () => {
  it('at least 7 s for a few words, longer for a sentence, capped', () => {
    expect(readingMs('+5 xu')).toBe(READ_MIN_MS);
    const line = 'Câu cá chưa mở. Mở từ ngày thứ hai bạn ghé thị trấn, hoặc khi nghe hết 3 tập chuyện.';
    expect(readingMs(line)).toBeGreaterThan(READ_MIN_MS);
    expect(readingMs(line.repeat(10))).toBe(READ_MAX_MS);
  });
  it('the longer English of the same message gets more time', () => {
    expect(readingMs('Fishing is not open yet. It opens on your second day in town, or once you have heard 3 episodes through.')).toBeGreaterThan(readingMs('Câu cá chưa mở.'));
  });
});

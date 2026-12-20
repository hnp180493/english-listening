import { describe, expect, it } from 'vitest';
import { withSpoken } from './speakIn';

describe('withSpoken', () => {
  it('starts an empty box with a capital', () => {
    expect(withSpoken('', 'how are you', 500)).toBe('How are you');
  });
  it('adds to what was typed with one space', () => {
    expect(withSpoken('Hey Lily, ', 'how are you', 500)).toBe('Hey Lily, how are you');
  });
  it('leaves the box as it was when nothing was heard', () => {
    expect(withSpoken('Hi', '  ', 500)).toBe('Hi');
  });
  it('never goes over the message limit', () => {
    expect(withSpoken('abc', 'defgh', 6)).toBe('abc de');
  });
});

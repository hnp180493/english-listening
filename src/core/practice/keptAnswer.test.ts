import { afterEach, expect, it } from 'vitest';
import { dropAnswer, keepAnswer, keptAnswer, leavesPage } from './keptAnswer';

afterEach(dropAnswer);

it('gives the answer back to its own line only, until it is dropped', () => {
  keepAnswer('video:a:1', { score: 0.5 });
  expect(keptAnswer('video:a:2')).toBeNull();
  expect(keptAnswer('video:a:1')).toEqual({ score: 0.5 });
  expect(keptAnswer('video:a:1')).toEqual({ score: 0.5 }); // (React may run an initialiser twice)
  dropAnswer();
  expect(keptAnswer('video:a:1')).toBeNull();
});

it('keeps one answer, the last one', () => {
  keepAnswer('video:a:1', 1);
  keepAnswer('dict:s001', 2);
  expect(keptAnswer('video:a:1')).toBeNull();
  expect(keptAnswer('dict:s001')).toBe(2);
});

it('a press that opens another tab leaves nothing', () => {
  const plain = { button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false };
  expect(leavesPage(plain)).toBe(true);
  expect(leavesPage({ ...plain, ctrlKey: true })).toBe(false);
  expect(leavesPage({ ...plain, button: 1 })).toBe(false);
});

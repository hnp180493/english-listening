// The shared practice keys a lesson's questions answer, listed in the lesson's own "Phím tắt" and Ôn tập's.

import type { ShortcutAction } from '../../core/shortcuts';

/** "Rõ từng từ" only in the connected-speech course: the questions of the others have no such button. */
export function quizShared(course: string): readonly ShortcutAction[] {
  return course === 'connected' ? ['replay', 'slow', 'careful', 'skip'] : ['replay', 'slow', 'skip'];
}

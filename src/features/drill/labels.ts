// Vietnamese labels shared by the drill components (kept out of .tsx files for fast refresh).

import type { Shortcut } from '../../components/ShortcutsHelp';
import type { CardStatus, Grade } from '../../core/srs';
import type { ShortcutAction } from '../../core/shortcuts';

export const GRADE_LABEL: Record<Grade, string> = {
  again: 'Lại',
  hard: 'Khó',
  good: 'Được',
  easy: 'Dễ',
};

export const STATUS_LABEL: Record<CardStatus, string> = {
  new: 'Mới',
  learning: 'Đang học',
  mature: 'Thuộc',
};

/** The shared practice keys a drill card answers (core/shortcuts.ts). */
export const DRILL_SHARED: readonly ShortcutAction[] = ['replay', 'slow', 'careful', 'skip'];

/** The drill's keyboard shortcuts, listed only in the round's ShortcutsHelp. */
export const DRILL_SHORTCUTS: readonly Shortcut[] = [
  { keys: ['Enter'], text: 'Kiểm tra, rồi chấm theo gợi ý' },
  { keys: ['Shift', 'Enter'], text: 'Không biết, xem đáp án' },
  { keys: ['R'], text: 'Nghe lại cụm / câu' },
  { keys: ['C'], text: 'Nghe câu ví dụ' },
  { keys: ['1–4'], text: 'Chọn đáp án, hoặc tự chấm: Lại · Khó · Được · Dễ' },
];

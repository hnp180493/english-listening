// Keyboard shortcuts of the practice panel, listed only in the header's ShortcutsHelp (kept out of .tsx files).

import type { Shortcut } from '../../components/ShortcutsHelp';
import type { ShortcutAction } from '../../core/shortcuts';

/** The shared practice keys the practice panel answers (core/shortcuts.ts). */
export const SHADOW_SHARED: readonly ShortcutAction[] = ['replay', 'slow', 'careful', 'skip'];

export const SHADOW_SHORTCUTS: readonly Shortcut[] = [
  { keys: ['R'], text: 'Nói lại: ghi âm / dừng' },
  { keys: ['Enter'], text: 'Câu tiếp' },
];

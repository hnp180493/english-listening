// Keyboard shortcuts of the practice panel, listed only in the header's ShortcutsHelp (kept out of .tsx files).

import type { Shortcut } from '../../components/ShortcutsHelp';
import type { ShortcutAction } from '../../core/shortcuts';

/**
 * The keys that do something on this sentence. `speak`: there is a voice for the model. `record`: a take is possible.
 * `next`: a sentence comes after this one (none after one the learner typed). `back`: "Quay lại video", instead of a next one.
 */
export function shadowKeys({ speak, record, next, back }: { speak: boolean; record: boolean; next: boolean; back?: string }): { shared: ShortcutAction[]; items: Shortcut[] } {
  return {
    shared: [...(speak ? (['replay', 'slow', 'careful'] as const) : []), ...(next && !back ? (['skip'] as const) : [])],
    items: [...(record ? [{ keys: ['R'], text: 'Nói lại: ghi âm / dừng' }] : []), ...(next || back ? [{ keys: ['Enter'], text: back ?? 'Câu tiếp' }] : [])],
  };
}

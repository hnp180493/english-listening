// The keys of the item on screen, listed in the session's "Phím tắt".

import type { Shortcut } from '../../components/ShortcutsHelp';
import type { ReviewKind } from '../../core/review';
import type { ShortcutAction } from '../../core/shortcuts';
import { DRILL_SHARED, DRILL_SHORTCUTS } from '../drill/labels';
import { PAIRS_SHARED, PAIRS_SHORTCUTS } from '../pairs/shortcuts';

export interface ItemKeys {
  shared: readonly ShortcutAction[];
  items: readonly Shortcut[];
  note?: string;
}

/** Of a card with an answer box. */
const LETTERS = 'Phím chữ không dùng được khi đang gõ.';

const TYPED: ItemKeys = {
  shared: ['replay', 'slow', 'chunks', 'careful', 'hint', 'skip'],
  items: [{ keys: ['Enter'], text: 'Kiểm tra, rồi sang mục tiếp' }],
};

export const ITEM_KEYS: Readonly<Record<ReviewKind, ItemKeys>> = {
  dict: TYPED,
  media: TYPED,
  talk: TYPED,
  write: {
    shared: ['hint', 'skip'],
    items: [
      { keys: ['Enter'], text: 'Kiểm tra, rồi chấm theo gợi ý' },
      { keys: ['1–4'], text: 'Tự chấm' },
    ],
    note: 'Phím số không dùng được khi đang gõ.',
  },
  pair: { shared: PAIRS_SHARED, items: PAIRS_SHORTCUTS },
  lesson: {
    shared: ['replay', 'slow', 'careful', 'skip'],
    items: [
      { keys: ['1–4'], text: 'Chọn đáp án' },
      { keys: ['R'], text: 'Nghe lại' },
      { keys: ['Enter'], text: 'Câu tiếp' },
    ],
    note: LETTERS,
  },
  chunk: { shared: DRILL_SHARED, items: DRILL_SHORTCUTS, note: LETTERS },
  word: {
    shared: ['replay', 'slow', 'skip'],
    items: [
      { keys: ['1–4'], text: 'Chọn từ bạn nghe thấy, hoặc tự chấm: Lại · Khó · Được · Dễ' },
      { keys: ['R'], text: 'Nghe lại' },
      { keys: ['Enter'], text: 'Lật thẻ, rồi sang mục tiếp' },
    ],
  },
};

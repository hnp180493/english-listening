// The name, colour and one-line summary of a focus group (./focus.ts FocusKey): a phenomenon's own (core/phenomena.ts),
// or the question starters' (did you → didja, what did you → whaddidja…).

import { PHENOMENON_INFO } from '../../core/phenomena';
import { QUESTION_FOCUS, type FocusKey } from './focus';

export interface FocusInfo {
  label: string;
  en: string;
  color: string;
  summary: string;
}

export function focusInfo(k: FocusKey): FocusInfo {
  if (k === QUESTION_FOCUS) {
    return {
      label: 'Đầu câu hỏi',
      en: 'Question starters',
      color: 'var(--accent)',
      summary: 'Did you, What are you, Where did you…: từ để hỏi được nhấn, phần sau bị nén thành một khối âm (didja, whatcha, wheredja).',
    };
  }
  return PHENOMENON_INFO[k];
}

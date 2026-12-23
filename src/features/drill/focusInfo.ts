// The name, one-line summary and example of a focus group (./focus.ts FocusKey): a phenomenon's own (core/phenomena.ts),
// or the question starters' (did you → didja, what did you → whaddidja…).

import { PHENOMENON_INFO, type PhenomenonInfo } from '../../core/phenomena';
import { QUESTION_FOCUS, type FocusKey } from './focus';

export type FocusInfo = Pick<PhenomenonInfo, 'label' | 'summary' | 'example'>;

export function focusInfo(k: FocusKey): FocusInfo {
  if (k === QUESTION_FOCUS) {
    return {
      label: 'Đầu câu hỏi',
      summary: 'Did you, What are you, Where did you…: từ để hỏi được nhấn, phần sau bị nén thành một khối âm (didja, whatcha, wheredja).',
      example: { written: 'did you', spoken: 'didja', say: 'didja' },
    };
  }
  return PHENOMENON_INFO[k];
}

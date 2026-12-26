import { getLang, tr } from '../i18n';
import type { Phenomenon } from './types';

export interface PhenomenonInfo {
  label: string; // Vietnamese short label
  en: string; // English term
  color: string; // CSS variable name holding the color, e.g. "var(--ph-linking)"
  summary: string; // one-line Vietnamese explanation
  /**
   * `say`: what TTS is given to SAY the example the way `spoken` shows it (eye dialect, docs/courses.md): the decoder
   * leaves short fragments like "going to" (no verb after) unchanged, so each example carries its own.
   */
  example: { written: string; spoken: string; say: string };
}

/** Lower-case the first letter unless it starts a one-letter word ("T bật", "Âm yếu" → "âm yếu"). */
function lower(label: string): string {
  if (/^\p{Lu}(\s|$)/u.test(label)) return label;
  return label.charAt(0).toLocaleLowerCase('vi') + label.slice(1);
}

/**
 * A sound change's name (`label`) inside a sentence. Vietnamese: `lower`. English: translated first (the lower-cased
 * Vietnamese is no dictionary key), then lower-cased unless it starts with a lone capital ("H-dropping", "T …").
 */
export function inSentence(label: string): string {
  if (getLang() !== 'en') return lower(label);
  const en = tr(label);
  return /^\p{Lu}(?!\p{Ll})/u.test(en) ? en : en.charAt(0).toLowerCase() + en.slice(1);
}

export const PHENOMENON_INFO: Record<Phenomenon, PhenomenonInfo> = {
  linking: {
    label: 'Nối âm',
    en: 'Linking',
    color: 'var(--ph-linking)',
    summary: 'Phụ âm cuối của từ trước dính sang nguyên âm đầu của từ sau, nghe như một từ.',
    example: { written: 'come on', spoken: 'cu-mon', say: 'come on' }, // linking: engines do it
  },
  elision: {
    label: 'Nuốt âm',
    en: 'Elision',
    color: 'var(--ph-elision)',
    summary: 'Âm (thường là /t/, /d/) bị bỏ hẳn khi kẹp giữa hai phụ âm.',
    example: { written: 'next day', spoken: 'nex day', say: 'nex day' },
  },
  assimilation: {
    label: 'Đồng hóa âm',
    en: 'Assimilation',
    color: 'var(--ph-assimilation)',
    summary: 'Hai âm cạnh nhau biến thành âm khác, ví dụ /t/ + /j/ thành /tʃ/.',
    example: { written: 'meet you', spoken: 'mee-chu', say: 'meetcha' },
  },
  'weak-form': {
    label: 'Âm yếu',
    en: 'Weak form',
    color: 'var(--ph-weak)',
    summary: 'Từ chức năng không nhấn (to, and, of, can…) bị đọc lướt thành /ə/.',
    example: { written: 'cup of tea', spoken: 'cup-ə tea', say: 'cuppa tea' },
  },
  'flap-t': {
    label: 'T bật (giọng Mỹ)',
    en: 'Flap T',
    color: 'var(--ph-flap)',
    summary: '/t/ hoặc /d/ giữa hai nguyên âm đọc nhanh thành âm gần giống /d/ nhẹ.',
    example: { written: 'get it', spoken: 'ge-dit', say: 'geddit' },
  },
  reduction: {
    label: 'Rút gọn',
    en: 'Reduction',
    color: 'var(--ph-reduction)',
    summary: 'Cả cụm từ quen thuộc bị nén lại thành dạng ngắn.',
    example: { written: 'going to', spoken: 'gonna', say: 'gonna' },
  },
  'h-dropping': {
    label: 'Mất âm H',
    en: 'H-dropping',
    color: 'var(--ph-h)',
    summary: 'Âm /h/ trong he, him, her, his, have không nhấn bị bỏ và nối với từ trước.',
    example: { written: 'tell him', spoken: 'tel-lim', say: 'tellim' },
  },
  contraction: {
    label: 'Viết tắt',
    en: 'Contraction',
    color: 'var(--ph-contraction)',
    summary: 'Hai từ gộp lại thành một (I am → I’m), dễ nghe nhầm hoặc bỏ sót.',
    example: { written: 'I would', spoken: 'I’d', say: "I'd" },
  },
};

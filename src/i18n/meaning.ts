// The meaning line under an English learning line (owner, 2026-12-19: in English mode the meaning of an English
// sentence is usually that sentence again — hide it when it adds nothing). Vietnamese mode never hides anything.
import { getLang } from './lang';

const squash = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^["']+/, '')
    .replace(/["'.!?…,]+$/, '');

/**
 * What to show as the meaning under the English line `en`: `meaning` itself (already looked up and filled by the
 * caller), or null when the interface is English and the meaning is the same sentence again.
 */
export function meaningUnder(en: string, meaning: string): string | null {
  if (getLang() !== 'en') return meaning;
  return squash(meaning) === squash(en) ? null : meaning;
}

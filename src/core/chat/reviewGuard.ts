// Checks on the quiet review of a chat message (docs/chat.md §2) that do not trust the model's judgement. Pure.
//
// Owner 2026-12-19 ("AI nó cứ suggest mấy cái đần độn này"): Lily wrote "Pip's asleep on my feet", the learner answered
// "let him sleep on my feet", and the review "fixed" it to "your feet" ("The feet belong to you"). The sentence was right;
// the AI guessed whose feet were meant. A change of person (my → your, I → you, him → her…) changes WHO the learner
// talks about, never their English, so it is undone here whatever the model says:
//  - `undoPersonSwaps` puts the learner's own pronouns back into a fix (the whole message, or one mistake's "right");
//  - a mistake left with nothing to change is then dropped by the sanitizer (./prompt sanitizeChatTurn).
// A wrong FORM of the same person stays a mistake ("I like she" → "her", "me and him went" → "he"). He ↔ she stays one
// only when the message itself names who it is about ("my sister, he is…" → "she"), and it ↔ they always (one or more things).
// And `rejectedFixes`: what the learner dismissed ("Bỏ lỗi này", already synced in `writing-notes`) is told to the model
// and, for a phrase of two words or more, never shown again.

import { plain } from './notes';
import type { WritingNotes } from './types';

/** Who a pronoun points at: 1st singular / plural, 2nd, and the 3rd by gender and number. */
const WHO: Readonly<Record<string, string>> = (() => {
  const groups: Record<string, string[]> = {
    i: ['i', 'me', 'my', 'mine', 'myself', "i'm", "i'll", "i'd", "i've"],
    we: ['we', 'us', 'our', 'ours', 'ourselves', "we're", "we'll", "we'd", "we've"],
    you: ['you', 'your', 'yours', 'yourself', 'yourselves', "you're", "you'll", "you'd", "you've", 'u', 'ur'],
    he: ['he', 'him', 'his', 'himself', "he's", "he'll", "he'd"],
    she: ['she', 'her', 'hers', 'herself', "she's", "she'll", "she'd"],
    it: ['it', 'its', 'itself', "it's", "it'll", "it'd"],
    they: ['they', 'them', 'their', 'theirs', 'themselves', 'themself', "they're", "they'll", "they'd", "they've"],
  };
  const out: Record<string, string> = {};
  for (const [g, words] of Object.entries(groups)) for (const w of words) out[w] = g;
  return out;
})();

/** Words that say the message is about a woman / a man: then he ↔ she can be a real slip. */
const FEMALE = new Set(['sister', 'mom', 'mum', 'mother', 'wife', 'girlfriend', 'gf', 'daughter', 'aunt', 'grandma', 'grandmother', 'girl', 'woman', 'lady', 'niece', 'queen', 'princess', 'actress', 'waitress']);
const MALE = new Set(['brother', 'dad', 'father', 'husband', 'boyfriend', 'bf', 'son', 'uncle', 'grandpa', 'grandfather', 'boy', 'man', 'guy', 'gentleman', 'nephew', 'king', 'prince', 'actor', 'waiter']);

const word = (w: string) => plain(w).replace(/^'+|'+$/g, '');

/**
 * Whether writing `to` where the learner wrote `from` changes who they mean (not how they said it). `text` is their whole
 * message: a he ↔ she change counts as a slip (kept) only when the message names a woman or a man of the new gender
 * besides the pronoun itself.
 */
export function changesWho(from: string, to: string, text: string): boolean {
  const a = WHO[word(from)];
  const b = WHO[word(to)];
  if (!a || !b || a === b) return false;
  if ((a === 'he' && b === 'she') || (a === 'she' && b === 'he')) {
    const said = plain(text).split(' ').map(word);
    const cue = b === 'she' ? FEMALE : MALE;
    return !said.some((w) => cue.has(w));
  }
  // "new shoes, it is nice" → "they are": one thing or more of them, a slip of number, not somebody else
  if ((a === 'it' && b === 'they') || (a === 'they' && b === 'it')) return false;
  return true;
}

/** Pronouns that can be the subject of a verb. */
const SUBJECT = new Set(['i', 'you', 'u', 'he', 'she', 'it', 'we', 'they']);
/** Forms of one verb: with I, with he / she / it, with the others. */
const FORMS: readonly (readonly [string, string, string])[] = [
  ['am', 'is', 'are'],
  ['was', 'was', 'were'],
  ['have', 'has', 'have'],
  ['do', 'does', 'do'],
  ["aren't", "isn't", "aren't"],
  ["wasn't", "wasn't", "weren't"],
  ["haven't", "hasn't", "haven't"],
  ["don't", "doesn't", "don't"],
];
/** Before a subject these make a question ("does he like"): the verb after it has no ending of its own. */
const INVERTED = new Set([...FORMS.flat(), 'did', "didn't", 'can', "can't", 'could', "couldn't", 'will', "won't", 'would', "wouldn't", 'should', "shouldn't", 'shall', 'may', 'might', 'must']);
/** What may stand between a subject and its verb. */
const BETWEEN = /^(?:always|never|just|also|still|often|sometimes|even|already|[a-z]+ly)$/;

/** The place in FORMS of what is said of `subject`. */
const personOf = (subject: string) => (subject === 'i' ? 0 : subject === 'he' || subject === 'she' || subject === 'it' ? 1 : 2);
/** Whether `verb` is the form of be, have or do that goes with `subject`; `isBe`: of be only. */
const goesWith = (subject: string, verb: string) => FORMS.some((f) => f[personOf(subject)] === verb);
const isBe = (subject: string, verb: string) => /^(?:am|is|are|was|were)/.test(verb) && goesWith(subject, verb);

/**
 * The fix's verb `b`, said of `was` there, in the form that goes with `subject`; null when it stays as it is. Be, have and do
 * are known by the fix's own form, whatever the learner's verb `a` was: a fix may change the tense too ("I am" → "you were" is
 * "I was"). Any other verb only when `a` is the same one ("likes" / "like").
 */
function agreeing(subject: string, was: string, a: string, b: string): string | null {
  const person = personOf(subject);
  const forms = FORMS.find((f) => f[personOf(was)] === b);
  if (forms) return forms[person];
  const [base, long] = a.length < b.length ? [a, b] : [b, a];
  if (long !== `${base}s` && long !== `${base}es` && long !== `${base.replace(/y$/, '')}ies`) return null;
  return person === 1 ? long : base;
}

/** Index pairs of the longest common run of equal words (an LCS: messages are short). */
function lcs(a: readonly string[], b: readonly string[]): [number, number][] {
  const n = a.length;
  const m = b.length;
  const t: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] && a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const out: [number, number][] = [];
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (a[i] && a[i] === b[j]) {
      out.push([i, j]);
      i++;
      j++;
    } else if (t[i + 1][j] >= t[i][j + 1]) i++;
    else j++;
  }
  return out;
}

/** `orig`'s word in place of the word inside `tok` (its punctuation kept; a capital first letter kept). */
function restore(tok: string, orig: string): string {
  const core = /[\p{L}\p{N}'’]+/u.exec(tok);
  const src = /[\p{L}\p{N}'’]+(?: not$)?/u.exec(orig)?.[0] ?? orig;
  if (!core) return tok;
  const cap = /^\p{Lu}/u.test(core[0]) && !/^\p{Lu}/u.test(src) ? src.charAt(0).toUpperCase() + src.slice(1) : src;
  return tok.slice(0, core.index) + cap + tok.slice(core.index + core[0].length);
}

/**
 * `fixed` with the learner's own pronouns put back wherever the fix only swapped who is meant ("my feet" → "your feet"
 * becomes "my feet" again), and the verb said of them put back with them ("I am" → "you are" is "I am" again, never "I
 * are"). Words are paired where the two texts differ by the same number of words in the same gap; the
 * rest of the fix is left as it is. `from` is what the learner wrote (the whole message, or a mistake's "wrong"); `text` is
 * the whole message (for the he ↔ she cue). Pronouns that only moved, the same people on both sides ("me and him" → "he and
 * I"), stay as the fix has them.
 */
export function undoPersonSwaps(fixed: string, from: string, text: string = from): string {
  const fTok = fixed.split(/(\s+)/);
  const fIdx = fTok.map((t, i) => (i % 2 === 0 && t !== '' ? i : -1)).filter((i) => i >= 0);
  const fWords = fIdx.map((i) => word(fTok[i]));
  const oTok = from.split(/\s+/).filter(Boolean);
  const oWords = oTok.map(word);
  const pairs = lcs(oWords, fWords);
  // the same people on both sides, only moved ("me and him" → "he and I"): a fix of the form, not of who is meant
  const count = (ws: readonly string[]) => ws.reduce((m, w) => (WHO[w] ? m.set(WHO[w], (m.get(WHO[w]) ?? 0) + 1) : m), new Map<string, number>());
  const oCount = count(oWords);
  const fCount = count(fWords);
  const moved = (a: string, b: string) => (fCount.get(WHO[b]) ?? 0) <= (oCount.get(WHO[b]) ?? 0) && (fCount.get(WHO[a]) ?? 0) >= (oCount.get(WHO[a]) ?? 0);
  /** For each word of the fix, the word of theirs it stands for. */
  const theirs = new Map<number, number>(pairs.map(([i, j]) => [j, i]));
  const undone: number[] = [];
  let pi = 0;
  let pj = 0;
  for (const [i, j] of [...pairs, [oWords.length, fWords.length] as [number, number]]) {
    // a gap of the same length on both sides: word for word
    if (i - pi === j - pj) {
      for (let k = 0; k < i - pi; k++) {
        theirs.set(pj + k, pi + k);
        if (changesWho(oTok[pi + k], fTok[fIdx[pj + k]], text) && !moved(oWords[pi + k], fWords[pj + k])) {
          fTok[fIdx[pj + k]] = restore(fTok[fIdx[pj + k]], oTok[pi + k]);
          undone.push(pj + k);
        }
      }
    }
    pi = i + 1;
    pj = j + 1;
  }
  for (const j of undone) {
    const who = oWords[theirs.get(j)!];
    if (!SUBJECT.has(who) || !SUBJECT.has(fWords[j])) continue;
    const their = (v: number) => oWords[theirs.get(v) ?? -1] ?? '';
    const same = (v: number) => theirs.has(v) && their(v) === fWords[v];
    const pause = (v: number) => /[.,!?;:]$/.test(fTok[fIdx[v]]);
    const after = same(j + 1) && BETWEEN.test(fWords[j + 1]) ? j + 2 : j + 1;
    // with a be of its own after it, the pronoun is asked nothing by the word before ("the problem is I am busy"), unless two
    // questions run together ("where am I am I late": both verbs are said of it)
    const own = !pause(j) && isBe(fWords[j], fWords[after]);
    const asked = INVERTED.has(fWords[j - 1]) && !pause(j - 1) && (!own || isBe(who, their(j - 1)));
    for (const v of !asked ? [after] : own ? [j - 1, after] : [j - 1]) {
      if (v >= fWords.length || same(v)) continue;
      const form = agreeing(who, fWords[j], their(v), fWords[v]);
      if (!form) continue;
      // "you and he are": said of the two, not of the one pronoun, so it stays. But "and" at the start or after a pause begins a
      // clause of its own, and so it does before a verb for one ("…and he is"). After a comma their own verb for more than one,
      // wrong with the pronoun alone, says it ends a list ("my mom, my dad, and I are")
      const list = () => /,$/.test(fTok[fIdx[j - 2]]) && goesWith('they', their(v)) && !goesWith(who, their(v));
      if (fWords[j - 1] === 'and' && j > 1 && (!pause(j - 2) || list()) && agreeing('they', fWords[j], their(v), fWords[v]) === fWords[v]) {
        // a pronoun before it is the other of the two ("it" and the same person again are not: "I love it and I am happy");
        // after any other word it is a new clause when their own verb went with their pronoun ("I go home and I am tired")
        const other = fWords[j - 2];
        if (SUBJECT.has(other) && other !== 'it' && other !== fWords[j]) continue;
        if (form !== their(v) && !goesWith(who, their(v))) continue;
      }
      // "aren't I late?", but never "I aren't"
      fTok[fIdx[v]] = restore(fTok[fIdx[v]], who === 'i' && form === "aren't" && v === after ? 'am not' : form);
    }
  }
  return undone.length ? fTok.join('') : fixed;
}

/** One correction the learner dismissed. */
export interface RejectedFix {
  wrong: string;
  right: string;
}

/** How many dismissed corrections the prompt names (the newest), and how long each side may be. */
export const REJECTED_MAX = 8;
const REJECTED_CHARS = 60;

/**
 * The corrections the learner dismissed ("Bỏ lỗi này" in the chat, "AI sai, bỏ lỗi này" in Ôn tập), the newest first,
 * each once: told to the model so it stops making them (./prompt), and checked again on the answer (`isRejected`).
 */
export function rejectedFixes(n: WritingNotes, max: number = REJECTED_MAX): RejectedFix[] {
  const out: RejectedFix[] = [];
  const seen = new Set<string>();
  for (const note of [...n.notes].filter((x) => x.gone).sort((a, b) => (b.gone ?? 0) - (a.gone ?? 0))) {
    for (const m of note.mistakes) {
      const key = plain(m.wrong) + '→' + plain(m.right);
      if (seen.has(key) || plain(m.wrong) === plain(m.right) || m.wrong.length > REJECTED_CHARS || m.right.length > REJECTED_CHARS) continue;
      seen.add(key);
      out.push({ wrong: m.wrong, right: m.right });
      if (out.length >= max) return out;
    }
  }
  return out;
}

/**
 * Whether a mistake is one the learner already dismissed. Only a phrase of two words or more is matched: a single word
 * ("go" → "went") can be wrong in one message and right in the next, so that is left to the model.
 */
export function isRejected(m: RejectedFix, rejected: readonly RejectedFix[]): boolean {
  const w = plain(m.wrong);
  if (w.split(' ').length < 2) return false;
  const r = plain(m.right);
  return rejected.some((x) => plain(x.wrong) === w && plain(x.right) === r);
}

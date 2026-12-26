// Spellings that can only be read with the other side in view. "Mom's" is "Mom is" or a possessive, "cause" is
// "because" or the noun, "$50" is typed "50 dollars": normalize.ts takes each word alone and keeps them as written,
// here the target and the answer are canonicalised together and the ones that say the same are made equal.

import { canonicalize, wordsEqual, type Canon } from './normalize';

export interface CanonPair {
  target: Canon;
  answer: Canon;
}

const DETERMINERS = new Set(['a', 'an', 'the', 'my', 'your', 'his', 'her', 'our', 'their', 'this', 'that']);
/** "I went to Tom's on Friday": Tom's place, a possessive with nothing after it. (No "until", "up": a clause follows.) */
const BEFORE_OWNER = new Set([
  ...['at', 'to', 'from', 'by', 'of', 'in', 'into', 'near', 'with', 'than', 'like', 'not'],
  ...['outside', 'inside', 'behind', 'beside', 'opposite', 'past', 'around', 'about', 'for'],
]);
/** Words that begin a clause: "because the dog's barking". */
const CLAUSE_OPENERS = new Set(['and', 'but', 'so', 'because', 'if', 'when', 'while', 'then', 'now']);

/** Words that follow "is" / "has" and never a possessive: "Mom's here", "my throat's been sore". */
const AFTER_VERB = new Set([
  ...['here', 'there', 'a', 'an', 'the', 'my', 'your', 'his', 'her', 'our', 'their', 'this', 'that', 'not', 'no'],
  ...['been', 'got', 'gone', 'gonna', 'going', 'coming', 'had', 'told', 'done', 'being', 'doing', 'mine', 'yours', 'hers'],
  ...['in', 'on', 'at', 'for', 'with', 'off', 'out', 'up', 'away', 'behind', 'about', 'like'],
]);
/** Adverbs between the verb and what tells it apart: "the food's really good", but "Mom's really good soup". */
const ADVERBS = new Set([
  ...['just', 'still', 'always', 'never', 'really', 'very', 'so', 'too', 'pretty', 'quite', 'almost'],
  ...['actually', 'already', 'also', 'probably', 'all'],
]);
/** Words that end a clause after "is" and are no thing one can own: "The food's great." */
const PREDICATES = new Set([
  ...['great', 'good', 'fine', 'nice', 'bad', 'better', 'ready', 'late', 'early', 'busy', 'closed', 'open', 'broken', 'finished'],
  ...['over', 'hot', 'full', 'empty', 'sick', 'tired', 'asleep', 'wrong', 'loose', 'delicious', 'amazing', 'terrible'],
  ...['awful', 'hungry', 'angry', 'happy', 'sad', 'expensive', 'cheap', 'beautiful', 'stuck', 'dead'],
]);
/** What may still follow such a word in the same clause: "the ankle's fine now", "the phone's killing me". */
const AFTER_PREDICATE = new Set(['it', 'me', 'him', 'us', 'them', 'you', 'now', 'today', 'tonight', 'again']);
/** "-ing" words that are things: "Tom's wedding". */
const ING_NOUNS = new Set(['wedding', 'meeting', 'building', 'morning', 'evening', 'thing', 'king', 'ring', 'string', 'ceiling', 'painting', 'clothing', 'feeling']);

/** The noun of a kept "noun's" ("mom's" → "mom"), null for any other word. */
const nounOf = (w: string): string | null => (w.length > 2 && w.endsWith("'s") ? w.slice(0, -2) : null);

/** Is the "'s" of words[k] the verb is / has? Said only when a possessive cannot stand there. */
function isVerbS(c: Canon, raw: readonly string[], k: number): boolean {
  const ends = (i: number) => i >= c.words.length - 1 || (c.origin[i] !== c.origin[i + 1] && /[.,;:!?…—]["'”’)]*$/.test(raw[c.origin[i]] ?? ''));
  if (ends(k)) return false;
  if (c.words[k] === "name's") return true; // "My name's Tom"
  const before = DETERMINERS.has(c.words[k - 1]) ? k - 2 : k - 1;
  if (before >= 0 && !ends(before) && BEFORE_OWNER.has(c.words[before])) return false;
  let x = k + 1;
  while (ADVERBS.has(c.words[x]) && !ends(x)) x++;
  const next = c.words[x];
  if (AFTER_VERB.has(next)) return true;
  if (x > k + 1) return ends(x);
  const closes = ends(x) || AFTER_PREDICATE.has(c.words[x + 1]);
  if (PREDICATES.has(next)) return closes;
  if (!/..ing$/.test(next) || ING_NOUNS.has(next)) return false;
  // "The dog's barking" is a sentence of its own; "I love Mom's cooking" and "Mom's cooking is great" are not
  const opens = before < 0 || ends(before) || CLAUSE_OPENERS.has(c.words[before]);
  return opens && (closes || AFTER_VERB.has(c.words[x + 1]) || ADVERBS.has(c.words[x + 1]));
}

/** Subjects that are never an object: "cause he …" is no "cause him …". */
const SUBJECTS = new Set(['i', 'he', 'she', 'we', 'they']);
/** Subjects too, but "it'll cause you trouble", "to cause it": said only at the head of a clause or in a contraction. */
const LOOSE_SUBJECTS = new Set(['you', 'it', 'that', 'there']);
/** Words that make a "cause" after them the noun. */
const BEFORE_NOUN = new Set([
  ...DETERMINERS,
  ...['no', 'what', 'which', 'whose', 'whatever', 'whichever', 'its', 'every', 'each', 'some', 'any', 'one', 'another', 'either', 'neither'],
]);

/** Is the "cause" of words[k] "because" with its first letters dropped? Only when neither the noun nor the verb can stand there. */
function isBecause(c: Canon, raw: readonly string[], k: number): boolean {
  if (c.words[k] !== 'cause') return false;
  const last = k === 0 ? '' : (raw[c.origin[k - 1]] ?? '');
  // "the cause he died for", "a really good cause I believed in", "Tom's cause he fought for"; no noun after a comma: "the day off, cause I …"
  const noun = c.words.slice(Math.max(0, k - 3), k).some((w) => BEFORE_NOUN.has(w)) || nounOf(c.words[k - 1] ?? '') !== null;
  if (noun && !/,["'”’)]*$/.test(last)) return false;
  const next = c.words[k + 1];
  if (SUBJECTS.has(next)) return true;
  const opens = k === 0 || /[.,;:!?…—]["'”’)]*$/.test(last);
  return LOOSE_SUBJECTS.has(next) && (opens || c.origin[k + 1] === c.origin[k + 2]);
}

/** The canon with words[k] replaced by `words`, all of the same written token. */
function replaced(c: Canon, k: number, words: readonly string[]): Canon {
  return {
    words: [...c.words.slice(0, k), ...words, ...c.words.slice(k + 1)],
    origin: [...c.origin.slice(0, k), ...words.map(() => c.origin[k]), ...c.origin.slice(k + 1)],
  };
}

const hasRun = (words: readonly string[], run: readonly string[]) =>
  words.some((_, i) => i + run.length <= words.length && run.every((r, j) => wordsEqual(words[i + j], r)));

/** "$50" (or "50$") with "dollars" after it where the other side has the same number of dollars in words. */
function withDollars(c: Canon, raw: readonly string[], other: Canon): Canon {
  let out = c;
  for (let k = c.words.length - 1; k >= 0; k--) {
    const at = c.origin[k];
    if (c.origin[k + 1] === at || !/^[^\p{L}\p{N}$]*(\$\d[\d,]*|\d[\d,]*\$)[^\p{L}\p{N}$]*$/u.test(raw[at] ?? '')) continue;
    const run = [...c.words.slice(c.origin.indexOf(at), k + 1), 'dollar|dollars'];
    if (hasRun(other.words, run)) out = replaced(out, k, [c.words[k], 'dollar|dollars']);
  }
  return out;
}

/**
 * "$2.50" is said "two fifty", "two dollars fifty", "two dollars and fifty cents", and "10.30" on a clock "ten thirty":
 * read without its "point" where the other side says it so ("10.30pm" too). "2.5" has two digits only and no $: its
 * "point" is said.
 */
function withoutPoint(c: Canon, raw: readonly string[], other: Canon): Canon {
  let out = c;
  for (let at = 0; at < raw.length; at++) {
    const m = /^[^\p{L}\p{N}$]*(\$?)\d[\d,]*\.(\d+)(\$?)(?:[ap]\.?m)?[^\p{L}\p{N}$]*$/iu.exec(raw[at]);
    if (!m) continue;
    const money = !!m[1] || !!m[3];
    if (!money && m[2].length !== 2) continue;
    const from = out.origin.indexOf(at);
    const to = out.origin.lastIndexOf(at) + 1;
    const dot = out.words.indexOf('point', from);
    const [a, b, dollars] = [out.words.slice(from, dot), out.words.slice(dot + 1, to), 'dollar|dollars'];
    const said = [
      ...(money ? [[...a, dollars, 'and', ...b, 'cents'], [...a, dollars, ...b, 'cents'], [...a, dollars, ...b], [...a, 'point', ...b, dollars]] : []),
      [...a, ...b],
    ].find((run) => hasRun(other.words, run));
    if (!said) continue;
    out = {
      words: [...out.words.slice(0, from), ...said, ...out.words.slice(to)],
      origin: [...out.origin.slice(0, from), ...said.map(() => at), ...out.origin.slice(to)],
    };
  }
  return out;
}

/** "a m" typed for a written "a.m.", "am" or "7am" (one word, "am"): the letters in a row are read as that word. */
function withInitials(c: Canon, targetRaw: readonly string[]): Canon {
  let out = c;
  for (const raw of targetRaw) {
    const w = /^[^\p{L}\p{N}]*(?:\d[\d.,:]*)?(\p{L}(?:\.\p{L})+|[ap]m)[^\p{L}\p{N}]*$/iu.exec(raw)?.[1].replace(/\./g, '').toLowerCase();
    if (!w) continue;
    for (let k = out.words.length - w.length; k >= 0; k--) {
      if (![...w].every((ch, j) => out.words[k + j] === ch)) continue;
      const cut = <T>(xs: readonly T[], x: T) => [...xs.slice(0, k), x, ...xs.slice(k + w.length)];
      out = { words: cut(out.words, w), origin: cut(out.origin, out.origin[k]) };
    }
  }
  return out;
}

/** Both sides as canonical tokens (normalize.ts canonicalize), the spellings above settled. */
export function canonicalPair(targetRaw: readonly string[], answerRaw: readonly string[]): CanonPair {
  let target = canonicalize(targetRaw);
  let answer = withInitials(canonicalize(answerRaw), targetRaw);

  if (target.words.includes('because') && !target.words.includes('cause')) {
    answer = { ...answer, words: answer.words.map((w) => (w === 'cause' ? 'because' : w)) };
  }
  // the other way round, a caption's "cause I love you"
  if (answer.words.includes('because') && !answer.words.includes('cause')) {
    target = { ...target, words: target.words.map((w, k) => (isBecause(target, targetRaw, k) ? 'because' : w)) };
  }

  // "you're" typed for "your": one sound, and its "you" alone would be read as another word
  if (target.words.includes('your') && !hasRun(target.words, ['you', 'are'])) {
    for (let k = answer.words.length - 2; k >= 0; k--) {
      if (answer.words[k] !== 'you' || answer.words[k + 1] !== 'are' || answer.origin[k] !== answer.origin[k + 1]) continue;
      const keep = <T>(xs: readonly T[], x: T) => [...xs.slice(0, k), x, ...xs.slice(k + 2)];
      answer = { words: keep(answer.words, 'your'), origin: keep(answer.origin, answer.origin[k]) };
    }
  }

  target = withDollars(target, targetRaw, answer);
  answer = withDollars(answer, answerRaw, target);
  target = withoutPoint(target, targetRaw, answer);
  answer = withoutPoint(answer, answerRaw, target);

  const typed = answer.words;
  for (let k = target.words.length - 1; k >= 0; k--) {
    const noun = nounOf(target.words[k]);
    if (noun && typed.some((w, j) => w === noun && (typed[j + 1] === 'is' || typed[j + 1] === 'has')) && isVerbS(target, targetRaw, k)) {
      target = replaced(target, k, [noun, 'is|has']);
    }
  }
  // the other way round, "name's" typed for a written "name is"; a possessive the target still has stays one word
  for (let k = answer.words.length - 1; k >= 0; k--) {
    const noun = nounOf(answer.words[k]);
    if (noun && hasRun(target.words, [noun, 'is|has']) && (!target.words.includes(answer.words[k]) || isVerbS(answer, answerRaw, k))) {
      answer = replaced(answer, k, [noun, 'is|has']);
    }
  }
  return { target, answer };
}

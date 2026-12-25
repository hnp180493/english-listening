/**
 * The second voice's study packs (study-pairs, study-phrases): how they are packed and one more way to cut them.
 * Measured on the trial packs of 2026-12-25 (docs/audio.md "study-pairs and study-phrases packs"). Pure, tested in
 * study-cut.test.mjs.
 */
import { alignLetters, alignWordsToLines, spokenLetters, WHISPER_LINE_SIM, WHISPER_LINE_SIM_PER_LINE } from './whisper-align.mjs'

const from = (clip, source) => (clip?.sources ?? [clip?.source]).includes(source)
export const isPairClip = (clip) => from(clip, 'study-pairs')
export const isPhraseClip = (clip) => from(clip, 'study-phrases')
/** The groups cut by placeByQuiet. Not the pairs: "I can…" is 0.95 like "I can't…", so likeness proves nothing there. */
export const isStudyTalk = (clip) => isPhraseClip(clip) || from(clip, 'study-sentences')
/**
 * The fastest pace (ms a character, pad included) of a line placeByQuiet trusts: 40, the same as every other cut
 * (BUNDLE_MIN_MS_PER_CHAR, which keeps RUSHED lines out; it never was the check for a cut-off one). The second voice is
 * quicker: over 275 lines of 2026-12-25 its median is 50, the first voice's on the same sentences 58; 7.6 % of its lines
 * are under 40 against 0.3 %. 38 was tried for it and the owner kept 40 (2026-12-25): a faster line is asked for again,
 * not shipped. Its own name, so the second voice's floor can be set apart from the others'.
 */
export const STUDY_MIN_MS_PER_CHAR = 40

/** The pairs a clip belongs to ("study-pairs:can-1#0" → "can-1"). */
const itemsOf = (clip) => (clip.refs?.length ? clip.refs : [clip.ref]).filter(Boolean).map((r) => String(r).replace(/^[^:]*:/, '').split('#')[0])

/**
 * Phrases and their example sentences: never a phrase with its own example ("dunno" / "I dunno where he went.": the
 * phrase was left out), and a phrase next to a sentence rather than to another phrase, as in the packs said whole.
 */
export function partPhrases(clips, size) {
  const left = clips.map((c) => ({ c, items: itemsOf(c), short: isShort(c.text) }))
  const out = []
  let pack = []
  while (left.length) {
    if (pack.length >= Math.max(2, size)) pack = []
    const free = (x) => !pack.some((p) => p.items.some((id) => x.items.includes(id)))
    const prev = pack.at(-1)
    let i = left.findIndex((x) => free(x) && (!prev || x.short !== prev.short))
    if (i < 0) i = left.findIndex(free)
    const [x] = left.splice(Math.max(0, i), 1)
    pack.push(x)
    out.push(x.c)
  }
  return out
}

/**
 * The lines in an order whose packs of `size` never hold two sentences of one pair ("I can come…" / "I can't come…").
 * Gemini left out the second of such twins (and the last line) in one of the two trial packs. Greedy, first come first
 * served; when only twins are left the next line goes in anyway.
 */
export function partPairs(clips, size) {
  const left = clips.map((c) => ({ c, items: itemsOf(c) }))
  const out = []
  let pack = []
  while (left.length) {
    if (pack.length >= Math.max(2, size)) pack = []
    // the pair with most sentences left goes first, so the tail of the list is not all twins
    const more = (x) => left.filter((y) => y.items.some((id) => x.items.includes(id))).length
    let i = -1
    left.forEach((x, n) => {
      if (!pack.some((p) => p.items.some((id) => x.items.includes(id))) && (i < 0 || more(x) > more(left[i]))) i = n
    })
    const [x] = left.splice(Math.max(0, i), 1)
    pack.push(x)
    out.push(x.c)
  }
  return out
}

/** A phrase this short (letters) is judged as a word, not by its pace: "gonna" alone takes 0.34 s, in a sentence 0.16 s. */
export const SHORT_LETTERS = 12
/** Short phrases are respelt ("yuh know" → "You know", "leddim" → "let him"): half the letters are enough … */
export const SHORT_SIM = 0.5
/** … but not many more letters than the line has: "I'm gonna" is not "gonna". */
export const SHORT_MORE = 1.35
/** The longest speech of a short phrase, per word (as SPOT_MAX_MS_PER_WORD). */
export const SHORT_MAX_MS_PER_WORD = 650
/** The k−1 chosen quiets are clear when the next one is at most this share of the shortest of them (as SPOT_RANK_SHARE). */
export const CLEAR_SHARE = 0.67

const letters = (text) => String(text ?? '').toLowerCase().replace(/[^a-z]/g, '')
const likeness = (a, b) => alignLetters(a, b).refEqual.reduce((n, x) => n + x, 0) / Math.max(1, a.length, b.length)
/**
 * How like the line ALL the words heard in a stretch are (alignWordsToLines alone would score "I don't" 1 against "I
 * don't like spicy food"). By the letters as spoken or as written, the better: spokenLetters writes "gonna" out as
 * "going to", which "Genna" (what Whisper hears in a lone "gonna") is nothing like.
 */
const like = (text, words) => {
  const heard = words.map((x) => x.w)
  return Math.max(likeness(spokenLetters(text), heard.map(spokenLetters).join('')), likeness(letters(text), letters(heard.join(''))))
}

const isShort = (text) => letters(text).length <= SHORT_LETTERS
const wordCount = (text) => String(text ?? '').split(/\s+/).filter(Boolean).length

/** A short phrase whose speech (`ms`, no padding) is as long as its words can take. */
export const shortPaceOk = (ms, text) => isShort(text) && ms <= SHORT_MAX_MS_PER_WORD * wordCount(text)

/**
 * A pack cut at its longest quiets, when those stand clear of every other quiet, and each stretch then checked by what
 * Whisper heard IN it: it must be more like its own line than like any other line of the pack, and match it. `an`:
 * audio-lib bundleAnalysis; `words`: [{ w, s, e }]. Whisper starts a word early, over the quiet before it, so a word
 * belongs to the stretch its END is in or nearest to.
 * Fewer stretches than lines: Gemini left a line out ("dunno" before "I dunno where he went.", 2026-12-25). Every quiet
 * is then a break, every stretch must be a line, in the pack's order, and a sentence must match as closely as one cut on
 * its own (0.9), so half a sentence is never taken for the whole.
 * Returns { cuts, runOf: per line its stretch or -1, trusted: boolean[], heard: string[] per line } or { why }.
 */
export function placeByQuiet(texts, an, words) {
  const k = texts.length
  if (!an || k < 2) return { why: 'không đủ câu' }
  const byLength = [...an.gaps].sort((x, y) => y[1] - y[0] - (x[1] - x[0]))
  const len = (g) => g[1] - g[0]
  const n = Math.min(k, byLength.length + 1)
  if (n < 2) return { why: `chỉ nghe ra ${n} đoạn nói, cần ${k}` }
  if (byLength.length >= k && len(byLength[k - 1]) > CLEAR_SHARE * len(byLength[k - 2])) return { why: 'các chỗ lặng dài gần bằng nhau' }
  const cuts = byLength.slice(0, n - 1).sort((x, y) => x[0] - y[0])
  const runs = Array.from({ length: n }, (_, r) => [r ? cuts[r - 1][1] : an.f0, r < n - 1 ? cuts[r][0] : an.f1])
  const inRun = runs.map(() => [])
  for (const x of words ?? []) {
    const f = (x.e * 1000) / an.frameMs
    const away = runs.map(([a, b]) => Math.max(a - f, f - b, 0))
    inRun[away.indexOf(Math.min(...away))].push(x)
  }
  const said = inRun.map((ws) => ws.map((x) => x.w).join(' '))
  // the line each stretch is most like, alone at the top
  const best = inRun.map((ws) => {
    const sims = texts.map((t) => (ws.length ? like(t, ws) : 0))
    const top = Math.max(...sims)
    return top > 0 && sims.filter((x) => x === top).length === 1 ? sims.indexOf(top) : -1
  })
  const short = n < k
  if (short && best.some((l, r) => l < 0 || (r && l <= best[r - 1]))) return { why: `chỉ nghe ra ${n} đoạn nói, cần ${k}, và không rõ đoạn nào là câu nào` }
  const lineOf = short ? best : runs.map((_, r) => r)
  const ok = runs.map((run, r) => {
    const t = texts[lineOf[r]]
    if (best[r] !== lineOf[r]) return false
    const sim = like(t, inRun[r])
    if (!isShort(t)) return sim >= (short ? WHISPER_LINE_SIM_PER_LINE : WHISPER_LINE_SIM) && !alignWordsToLines([t], inRun[r]).lines[0].missed.length
    return sim >= SHORT_SIM && letters(said[r]).length <= SHORT_MORE * letters(t).length && shortPaceOk((run[1] - run[0]) * an.frameMs, t)
  })
  const runOf = texts.map((_, i) => lineOf.indexOf(i))
  // a neighbour that is not its own line (or, in a pack with a line missing, does not match it) may have given or taken
  // a word: this line is left with it
  const fine = (r) => r < 0 || r >= n || (short ? ok[r] : best[r] === lineOf[r])
  const trusted = runOf.map((r) => r >= 0 && ok[r] && fine(r - 1) && fine(r + 1))
  const heard = runOf.map((r) => (r < 0 ? '' : said[r]))
  return trusted.some(Boolean) ? { cuts, runOf, trusted, heard } : { why: 'Whisper không nghe ra câu nào đúng chỗ', heard }
}

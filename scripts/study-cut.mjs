/**
 * The second voice's study packs (study-pairs, study-phrases): how they are packed and one more way to cut them.
 * Measured on the trial packs of 2026-12-25 (docs/audio.md "study-pairs and study-phrases packs"). Pure, tested in
 * study-cut.test.mjs.
 */
import { alignLetters, alignWordsToLines, spokenLetters, WHISPER_LINE_SIM } from './whisper-align.mjs'

const from = (clip, source) => (clip?.sources ?? [clip?.source]).includes(source)
export const isPairClip = (clip) => from(clip, 'study-pairs')
export const isPhraseClip = (clip) => from(clip, 'study-phrases')

/** The pairs a clip belongs to ("study-pairs:can-1#0" → "can-1"). */
const itemsOf = (clip) => (clip.refs?.length ? clip.refs : [clip.ref]).filter(Boolean).map((r) => String(r).replace(/^[^:]*:/, '').split('#')[0])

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
 * A pack of phrases cut at its k−1 longest quiets, when those stand clear of every other quiet, and each stretch is
 * then checked by what Whisper heard IN it: it must be more like its own line than like any other line of the pack, and
 * match it. `an`: audio-lib bundleAnalysis; `words`: [{ w, s, e }]. Whisper starts a word early, over the quiet before
 * it, so a word belongs to the stretch its END is in or nearest to.
 * Returns { cuts, trusted: boolean[], heard: string[] } or { why }.
 */
export function placeByQuiet(texts, an, words) {
  const k = texts.length
  if (!an || k < 2) return { why: 'không đủ câu' }
  const byLength = [...an.gaps].sort((x, y) => y[1] - y[0] - (x[1] - x[0]))
  const len = (g) => g[1] - g[0]
  if (byLength.length < k - 1) return { why: `chỉ nghe ra ${byLength.length + 1} đoạn nói, cần ${k}` }
  if (byLength.length >= k && len(byLength[k - 1]) > CLEAR_SHARE * len(byLength[k - 2])) return { why: 'các chỗ lặng dài gần bằng nhau' }
  const cuts = byLength.slice(0, k - 1).sort((x, y) => x[0] - y[0])
  const runs = texts.map((_, i) => [i ? cuts[i - 1][1] : an.f0, i < k - 1 ? cuts[i][0] : an.f1])
  const inRun = texts.map(() => [])
  for (const x of words ?? []) {
    const f = (x.e * 1000) / an.frameMs
    const away = runs.map(([a, b]) => Math.max(a - f, f - b, 0))
    inRun[away.indexOf(Math.min(...away))].push(x)
  }
  const match = (text, i) => (inRun[i].length ? like(text, inRun[i]) : 0)
  const own = texts.map((t, i) => {
    const sim = match(t, i)
    return sim > 0 && texts.every((o, j) => j === i || match(o, i) < sim)
  })
  const heard = inRun.map((ws) => ws.map((x) => x.w).join(' '))
  const ok = texts.map((t, i) => {
    if (!own[i]) return false
    const sim = match(t, i)
    if (!isShort(t)) return sim >= WHISPER_LINE_SIM && !alignWordsToLines([t], inRun[i]).lines[0].missed.length
    const ms = (runs[i][1] - runs[i][0]) * an.frameMs
    return sim >= SHORT_SIM && letters(heard[i]).length <= SHORT_MORE * letters(t).length && shortPaceOk(ms, t)
  })
  // a neighbour that is not its own line may have given or taken a word: this line is left with it
  const trusted = ok.map((x, i) => x && own[i - 1] !== false && own[i + 1] !== false)
  return trusted.some(Boolean) ? { cuts, trusted, heard } : { why: 'Whisper không nghe ra câu nào đúng chỗ', heard }
}

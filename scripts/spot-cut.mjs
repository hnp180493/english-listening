/**
 * The `study-spots` clips in packs: how such a pack is asked for and how it is cut (docs/audio.md "study-spots packs").
 * A line is ONE place of a sentence with its words said one by one ("Turn, it", "Did, you"), so the rules of an
 * ordinary pack do not hold: the pause at a comma can be as long as the pause between lines, and lines cut from one
 * sentence invite the voice to read the sentence instead ("Turn, it" + "it, off" came back as "Turn it off").
 *
 * Measured on the nine packs of 2026-12-23 (scripts/spot-cut.fixture.json): 33 of 45 lines are on the tape as a line
 * of their own. A silence cut cannot tell: pack 9 says "found his Salt … and", five neat groups, two of them wrong.
 * So a line is cut only where Whisper heard exactly its words between two long quiets, and is kept only when the cut
 * piece, heard again alone, says exactly its words.
 *
 * Pure (no model, no files): generate-audio.mjs runs Whisper and writes.
 */
import { spokenLetters } from './whisper-align.mjs'

export const SPOT_SOURCE = 'study-spots'
export const isSpotClip = (clip) => (clip?.sources ?? [clip?.source]).includes(SPOT_SOURCE)

// ───────────────────────────────────────────── asking

/**
 * Style after CAREFUL_STYLE for a pack of these lines, in place of BUNDLE_STYLE_EXTRA (which asks for acted sentences).
 * Not part of any clip key. NOT TRIED on Gemini yet (2026-12-23): see "The smallest trial" in docs/audio.md.
 */
export const SPOT_STYLE_EXTRA =
  'This is a word list for learners, not a text: every line is a few separate words with commas between them. Read ' +
  'every word of every line, in order, with a short pause of about half a second at each comma. After each line stop ' +
  'for two full seconds of silence, with no words and no filler sounds. The lines have nothing to do with each other: ' +
  'never join a line to the next one to make a sentence, and never leave out a word because another line has the same ' +
  'word. Read every line exactly once, the last line too. Do not add numbers, labels, or commentary.'

/** The lines as they are spoken in a pack: each closed with a full stop, so it does not read on into the next. */
export const spotLine = (text) => (/[.!?]$/.test(text) ? text : `${text}.`)

const wordsOf = (text) => String(text ?? '').split(/[\s,]+/).filter(Boolean)
const bare = (w) => w.toLowerCase().replace(/[^a-z']/g, '')

/** The sentences a clip's places come from ("study-spots:s039#a1" → "s039"). */
function sentencesOf(clip) {
  const refs = clip.refs?.length ? clip.refs : [clip.ref]
  return refs.filter(Boolean).map((r) => String(r).replace(/^[^:]*:/, '').split('#')[0])
}

/**
 * The lines in an order whose packs of `size` do not read as sentences: no two lines of one pack come from the same
 * sentence, and a line shares no word with the one before it. Greedy, first come first served; when nothing left fits,
 * the next line goes in anyway (only the tail of a list). Of the nine packs of 2026-12-23, the three whose lines
 * did not run on into each other (4, 6, 7) were said whole, 15 of 15; the other six 18 of 30.
 */
export function unchainSpots(clips, size) {
  const left = clips.map((c) => ({ c, s: new Set(sentencesOf(c)), w: new Set(wordsOf(c.text).map(bare)) }))
  const out = []
  let pack = []
  while (left.length) {
    if (pack.length >= Math.max(2, size)) pack = []
    const prev = pack.at(-1)
    const free = (x) => !pack.some((p) => [...x.s].some((s) => p.s.has(s)))
    const apart = (x) => !prev || ![...x.w].some((w) => prev.w.has(w))
    let i = left.findIndex((x) => free(x) && apart(x))
    if (i < 0) i = left.findIndex(apart)
    const [x] = left.splice(Math.max(0, i), 1)
    pack.push(x)
    out.push(x.c)
  }
  return out
}

// ───────────────────────────────────────────── hearing

/**
 * Said the same, written differently: Whisper has nothing round a lone "him" to know it is not "hymn". Only for these
 * lines (whisper-align's SAME_SAID serves whole sentences and stays as it is). Same sound only: no near misses. A lone
 * "a" is written "uh" or "ah" (pack 8: "Him, ah." for "him, a"); no line of the group has either as a word.
 */
const SAME_ALONE = {
  hymn: 'him', uh: 'a', ah: 'a', ugh: 'a', ann: 'an', anne: 'an', u: 'you', r: 'are', b: 'be', ate: 'eight', four: 'for', two: 'to', eye: 'i', aye: 'i', inn: 'in', hour: 'our',
  meat: 'meet', weak: 'week', bee: 'be', sea: 'see', scene: 'seen', weight: 'wait', weigh: 'way', sum: 'some',
  knight: 'night', write: 'right', knot: 'not', won: 'one', soar: 'sore', herd: 'heard', due: 'do', whose: 'whos',
  youre: 'your', awl: 'all', oar: 'or', ore: 'or', blew: 'blue', wood: 'would', butt: 'but',
  // "I'll" (spokenLetters: ill). NOT here, heard on the tapes of 2026-12-25: "Ben" for "been" (the voice does say Ben) and
  // "and" for "an" (another word: only the ear can tell whether a d is there)
  aisle: 'ill', isle: 'ill',
}
const sound = (w) => {
  const l = spokenLetters(w)
  return SAME_ALONE[l] ?? l
}
/** The words of a text as sounds; what is only punctuation is dropped. */
export const spotSounds = (text) => wordsOf(String(text ?? '').replace(/\s+(['’]\w)/g, '$1')).map(sound).filter(Boolean)

/** The same words; or the same letters when Whisper only parts a word ("E -mail I" for "email, I"). */
const same = (a, b) => (a.length === b.length && a.every((x, i) => x === b[i])) || (a.length > 0 && a.join('') === b.join(''))

/** Whether what Whisper heard in a cut piece is exactly the line: its words, in order, and nothing else. */
export const heardExactly = (text, words) => same(spotSounds(text), spotSounds((words ?? []).map((x) => x.w).join(' ')))

/** Whether a piece holds MORE than its line (a word of the neighbour cut in): no second opinion saves it. */
export const heardMore = (text, words) => spotSounds((words ?? []).map((x) => x.w).join(' ')).length > spotSounds(text).length

/**
 * Whether a cut piece may be kept, from what two models heard in it alone: the first writes exactly the line, or the
 * second does and the first did not hear MORE words (a lone weak word is easily misheard).
 */
export const heardAlone = (text, first, second) => heardExactly(text, first) || (!heardMore(text, first) && heardExactly(text, second))

/** A line of at most this many words and letters, alone in its pack, is judged by what is heard, not by ms per letter. */
export const LONE_MAX_WORDS = 2
export const LONE_MAX_LETTERS = 12
/** The longest a word of such a line may sound: "Yay!" was drawn out over 1.3 s, "Oh." and "No!" take 0.4–0.9 s. */
export const LONE_MAX_MS_PER_WORD = 1400
export const isLoneShort = (text) => wordsOf(text).length <= LONE_MAX_WORDS && bare(String(text ?? '')).length <= LONE_MAX_LETTERS
/**
 * Whether a one-line pack that is too SLOW for its letters holds just the line: no more stretches of sound (`runs`:
 * loudRuns, clicks under 50 ms not counted) than words, none longer than its words can be. The words are the caller's
 * check (heardAlone). More stretches than words = something else is on the tape (a laugh or a false start before "Yay!").
 */
export function loneShortOk(text, runs, frameMs = 10) {
  const long = runs.map(([a, b]) => (b - a) * frameMs).filter((ms) => ms >= 50)
  const n = wordsOf(text).length
  return isLoneShort(text) && long.length > 0 && long.length <= n && long.reduce((s, x) => s + x, 0) <= LONE_MAX_MS_PER_WORD * n
}

// ───────────────────────────────────────────── cutting

/** A quiet shorter than this is never the end of a line (asked for: 2 s; measured between lines: 0.98–3.17 s). */
export const SPOT_MIN_BREAK_MS = 700
/** The longest quiets are the line ends, without Whisper's times, only when the next one is at most this much of them. */
export const SPOT_RANK_SHARE = 0.67
/** Speech (quiets out) per letter of a line; measured 75–230 ms. Less: a word is missing. More: something else is in it … */
export const SPOT_MS_PER_LETTER = [50, 300]
/** … unless it is no more than this for each word: a lone short word is held as long as a long one ("as, I" 1030 ms). */
export const SPOT_MAX_MS_PER_WORD = 650
/** Two ways to place a line score alike when the quiets they end lines on differ by less than this (Σ ln ms). */
export const SPOT_TIE = 0.2

/**
 * Which stretch of the tape is which line. `runs`: the loud stretches, [first, end) in 10 ms frames, in order (quiets
 * of 60 ms and more between them); `words`: Whisper's words of the whole pack, [{ w, s, e }] in seconds.
 *
 * Only quiets of SPOT_MIN_BREAK_MS can end a line. Each heard word is on the side of a quiet where its time covers
 * speech; one that covers speech on both sides, or none (Whisper stretches words over a quiet), may be on either. A
 * line is placed when a stretch between two quiets holds exactly its words, in order, and no more groups of speech than
 * words (no word has a quiet of 700 ms inside). Of all ways to place lines the best has the most lines, then the least
 * speech left over, then the longest quiets at the line ends; a line that could as well go elsewhere is not placed. So
 * "Turn it off" gives neither "Turn, it" nor "it, off", and the quiet inside "Get, … in" (1.8 s, longer than some
 * line ends) does not matter.
 * Before that, a pack with exactly one group of speech for every word is placed by counting (`by: 'count'`): most packs
 * since 2026-12-24 are read so, 0.7–1.8 s between the words of a line, and Whisper's times, stretched over those quiets,
 * leave several ways open. A line still without a place gets the group of its number when the k − 1 longest quiets
 * stand clear of the rest (`by: 'rank'`), or what lies between its two placed neighbours (`by: 'between'`): Whisper may
 * have missed a word. All are proposals: the caller hears each piece again alone.
 * Returns per line { from, to, by } (run indexes, `to` exclusive) or { why }.
 */
export function placeSpots(texts, runs, words, { frameMs = 10 } = {}) {
  const k = texts.length
  const none = texts.map(() => ({ why: 'không nghe ra câu này đứng riêng giữa hai chỗ lặng' }))
  if (!runs.length) return none
  const want = texts.map(spotSounds)
  const heard = (words ?? [])
    .map((x) => ({ l: sound(x.w), s: (x.s * 1000) / frameMs, e: (x.e * 1000) / frameMs }))
    // what Whisper invents in the quiet after the last line ("Thanks for watching.") is no word of the pack
    .filter((x) => x.l && x.s < runs.at(-1)[1] + 300 / frameMs)
  const m = heard.length
  // the places a line can start or end: before the first run, after the last, and at every long quiet
  const minBreak = SPOT_MIN_BREAK_MS / frameMs
  const at = [0]
  for (let r = 1; r < runs.length; r++) if (runs[r][0] - runs[r - 1][1] >= minBreak) at.push(r)
  at.push(runs.length)
  /** at each place, how many of the heard words may lie before it: [least, most] (none when Whisper's order breaks) */
  const splits = at.map((r) => {
    if (r === 0) return [0, 0]
    if (r === runs.length) return [m, m]
    let lo = 0
    let hi = m
    heard.forEach((x, i) => {
      let before = 0
      let after = 0
      runs.forEach(([a, b], j) => {
        const o = Math.max(0, Math.min(b, x.e) - Math.max(a, x.s))
        if (j < r) before += o
        else after += o
      })
      if (before > 0 && after === 0) lo = Math.max(lo, i + 1)
      if (after > 0 && before === 0) hi = Math.min(hi, i)
    })
    return [lo, hi]
  })
  const groups = at.length - 1
  /** the quiet at a line's edge, half to each side; the ends of the tape count as the longest one */
  const longest = Math.max(1, ...at.slice(1, -1).map((r) => runs[r][0] - runs[r - 1][1]))
  const edge = (r) => Math.log(r > 0 && r < runs.length ? runs[r][0] - runs[r - 1][1] : longest) / 2
  const better = (a, b) => a.n - b.n || b.junk - a.junk || a.quiet - b.quiet
  // the best way to place lines i… from place q on, with x heard words behind, without the placement `not`
  const solve = (not) => {
    const memo = new Map()
    const best = (q, x, i) => {
      if (q === groups) return { n: 0, junk: 0, quiet: 0, places: [] }
      const id = `${q},${x},${i}`
      if (memo.has(id)) return memo.get(id)
      let out = null
      const offer = (rest, own) => {
        if (!rest) return
        const v = own
          ? { n: rest.n + 1, junk: rest.junk, quiet: rest.quiet + own.quiet, places: [own, ...rest.places] }
          : { ...rest, junk: rest.junk + 1 } // this group of speech is in no line
        if (!out || better(v, out) > 0) out = v
      }
      for (let q2 = q + 1; q2 <= groups; q2++) {
        const [lo, hi] = splits[q2]
        for (let y = Math.max(x, lo); y <= hi; y++) {
          if (q2 === q + 1) offer(best(q2, y, i), null)
          for (let j = i; j < k; j++) {
            if (q2 - q > want[j].length || y - x !== want[j].length || !want[j].every((l, t) => heard[x + t].l === l)) continue
            if (not && not.j === j && not.from === at[q] && not.to === at[q2]) continue
            offer(best(q2, y, j + 1), { j, from: at[q], to: at[q2], quiet: edge(at[q]) + edge(at[q2]) })
          }
        }
      }
      memo.set(id, out)
      return out
    }
    return best(0, 0, 0)
  }
  const out = [...none]
  const allWords = want.reduce((s, w) => s + w.length, 0)
  if (k > 1 && groups === allWords && m <= allWords + 1) {
    // one group of speech for every word: counted off (not when Whisper heard more: the list may be said twice, a line a group)
    let g = 0
    want.forEach((w, j) => {
      out[j] = { from: at[g], to: at[g + w.length], by: 'count' }
      g += w.length
    })
  } else {
    const win = solve(null)
    for (const p of win?.places ?? []) {
      const alt = solve(p)
      const tie = alt && alt.n === win.n && alt.junk === win.junk && win.quiet - alt.quiet < SPOT_TIE
      out[p.j] = tie ? { why: 'có hai chỗ trên băng đều có thể là câu này, không đoán' } : { from: p.from, to: p.to, by: 'words' }
    }
  }
  // the k − 1 longest quiets stand clear: the groups in their order, for the lines Whisper's words did not place
  const quiets = runs.slice(1).map(([a], r) => ({ r: r + 1, len: a - runs[r][1] })).sort((a, b) => b.len - a.len)
  if (k > 1 && quiets.length >= k - 1 && quiets[k - 2].len >= minBreak && (quiets[k - 1]?.len ?? 0) <= SPOT_RANK_SHARE * quiets[k - 2].len) {
    const cuts = [0, ...quiets.slice(0, k - 1).map((x) => x.r).sort((a, b) => a - b), runs.length]
    const taken = out.filter((x) => x.by)
    out.forEach((x, j) => {
      if (!x.by && !taken.some((t) => t.from < cuts[j + 1] && cuts[j] < t.to)) out[j] = { from: cuts[j], to: cuts[j + 1], by: 'rank' }
    })
  }
  // a line between two placed ones (or the ends): what is left there, when it is not too many groups for its words
  out.forEach((x, j) => {
    if (x.by || k === 1 || (j > 0 && !out[j - 1].by) || (j < k - 1 && !out[j + 1].by)) return
    const from = j > 0 ? out[j - 1].to : 0
    const to = j < k - 1 ? out[j + 1].from : runs.length
    const n = at.filter((r) => r >= from && r < to).length
    if (to > from && n <= want[j].length) out[j] = { from, to, by: 'between' }
  })
  if (k === 1 && !out[0].by) out[0] = { from: 0, to: runs.length, by: 'rank' }
  // too little speech for its letters is a dropped word whatever Whisper wrote
  return out.map((x, j) => {
    if (!x.by) return x
    const ms = runs.slice(x.from, x.to).reduce((s, [a, b]) => s + b - a, 0) * frameMs
    const per = ms / Math.max(1, wordsOf(texts[j]).join('').replace(/[^a-z]/gi, '').length)
    if (per < SPOT_MS_PER_LETTER[0]) return { why: `tiếng nói quá ngắn cho câu này (${ms} ms): thiếu chữ` }
    if (per > SPOT_MS_PER_LETTER[1] && ms > SPOT_MAX_MS_PER_WORD * want[j].length) return { why: `tiếng nói quá dài cho câu này (${ms} ms): lẫn thứ khác` }
    return x
  })
}

/** The loud stretches of a pack (bundleAnalysis's envelope), split at every quiet of 60 ms or more: what placeSpots takes. */
export function loudRuns(an, minQuietMs = 60) {
  const min = Math.max(1, Math.round(minQuietMs / an.frameMs))
  const runs = []
  for (let f = an.f0; f < an.f1; f++) {
    if (!an.loud(f)) continue
    const last = runs.at(-1)
    if (last && f - last[1] < min) last[1] = f + 1
    else runs.push([f, f + 1])
  }
  return runs
}

/**
 * A pause inside a line is at most this long in the clip: a longer one is shortened in the middle of its quiet. Pack 6
 * holds "Get, … in" with 1.8 s between the words, the others 0.4–0.7 s.
 */
export const SPOT_PAUSE_MS = 600

/**
 * The samples of one placed line: from its first loud stretch to its last, widened like trimSilence (to the first and
 * last sample ≥ 300 at most 300 ms away: a soft final /t/), `padMs` of quiet kept round it, never past the middle of the
 * quiet to the neighbour, and long pauses inside shortened to SPOT_PAUSE_MS.
 */
export function spotPiece(samples, sampleRate, an, runs, { from, to }, { padMs = 120, edge = 300, reachMs = 300, pauseMs = SPOT_PAUSE_MS } = {}) {
  const { hop, frameMs } = an
  const n = (ms) => Math.round((ms / 1000) * sampleRate)
  const lo = from > 0 ? Math.ceil(((runs[from - 1][1] + runs[from][0]) / 2) * hop) : 0
  const hi = to < runs.length ? Math.floor(((runs[to - 1][1] + runs[to][0]) / 2) * hop) : samples.length
  let a = runs[from][0] * hop
  let b = runs[to - 1][1] * hop
  for (let j = Math.max(lo, a - n(reachMs)); j < a; j++) if (Math.abs(samples[j]) >= edge) { a = j; break }
  for (let j = Math.min(hi, b + n(reachMs)) - 1; j >= b; j--) if (Math.abs(samples[j]) >= edge) { b = j + 1; break }
  a = Math.max(lo, a - n(padMs))
  b = Math.min(hi, b + n(padMs))
  const parts = []
  let start = a
  for (let r = from + 1; r < to; r++) {
    const [q0, q1] = [runs[r - 1][1], runs[r][0]]
    if ((q1 - q0) * frameMs <= pauseMs) continue
    parts.push([start, q0 * hop + n(pauseMs / 2)])
    start = q1 * hop - n(pauseMs / 2)
  }
  parts.push([start, b])
  // 10 ms of overlap at each join, so the room tone does not click
  const fade = parts.length > 1 ? n(10) : 0
  const out = new Int16Array(parts.reduce((s, [x, y]) => s + y - x, 0) - fade * (parts.length - 1))
  let o = 0
  parts.forEach(([x, y], i) => {
    if (i) o -= fade
    for (let j = x; j < y; j++, o++) {
      const t = i && j - x < fade ? (j - x + 1) / (fade + 1) : 1
      out[o] = t < 1 ? Math.round(out[o] * (1 - t) + samples[j] * t) : samples[j]
    }
  })
  return out
}

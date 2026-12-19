/**
 * Align the words a local Whisper heard in a bundled TTS reply (scripts/whisper_words_worker.py) to the pack's known
 * lines, in order (docs/audio.md "Whisper rescue"). Pure: no model, no audio; scripts/whisper-align.test.mjs feeds it
 * fake word lists.
 *
 * Both sides are reduced to letters (numbers spelt out, apostrophes and punctuation dropped) and aligned character by
 * character (edit distance; words Whisper heard before the first line or after the last are free, as it invents a few
 * in a trailing quiet: "Thanks for watching."). Characters, not words, because the lines are SPEAKABLE spellings
 * ("I dohn use them", "nodda rescue", "Jusst not forty-two") that Whisper writes as plain English ("don't", "not a",
 * "just not 42"): a respelt word costs one or two letters, a wrong word a whole word.
 */

/** A line's letters must match what Whisper heard at least this well (equal letters / the longer side) … */
export const WHISPER_LINE_SIM = 0.75
/** A line cut on its own (partial: the pack as a whole is not vouched for) must match at least this much. */
export const WHISPER_LINE_SIM_PER_LINE = 0.9
/** … and the last letters of a line and the first of the next (WHISPER_EDGE_CHARS each) at least this well. */
export const WHISPER_EDGE_SIM = 0.6
export const WHISPER_EDGE_CHARS = 8

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
const ORD = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' }

/** A whole number as words, the way it is said: 42 "forty two", 1984 "nineteen eighty four", 2005 "two thousand five". */
export function numberWords(n) {
  if (!Number.isFinite(n) || n < 0) return ''
  if (n < 20) return ONES[n]
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '')
  // years: 1100–1999 and 2010–2099 are said in two halves
  if (n >= 1100 && n < 10000 && n % 100 !== 0 && !(n >= 2000 && n < 2010)) {
    return `${numberWords(Math.floor(n / 100))} ${n % 100 < 10 ? 'oh ' + ONES[n % 100] : numberWords(n % 100)}`
  }
  if (n < 1000) return `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ' ' + numberWords(n % 100) : ''}`
  if (n < 1e6) return `${numberWords(Math.floor(n / 1000))} thousand${n % 1000 ? ' ' + numberWords(n % 1000) : ''}`
  return String(n)
}

/** A text as the letters that are said: numbers spelt out ("6:30" six thirty, "3rd" third, "50%" fifty percent), lower case, only a–z. */
export function spokenLetters(text) {
  return String(text ?? '')
    // titles, in either case (small.en sometimes writes "mrs vane")
    .replace(/\b(dr|mr|mrs|ms|st)\b\.?/gi, (m, a) => ({ dr: 'doctor', mr: 'mister', mrs: 'missus', ms: 'miz', st: 'saint' })[a.toLowerCase()])
    .replace(/&/g, ' and ')
    .replace(/(\d+)\s*%/g, '$1 percent')
    .replace(/\$\s*(\d+)/g, '$1 dollars')
    // decimals: "3.4" (Whisper also writes "3 .4") three point four
    .replace(/(\d*)\s*\.(\d+)/g, (_, a, b) => ` ${a ? numberWords(Number(a)) : ''} point ${[...b].map((d) => ONES[Number(d)]).join(' ')} `)
    .replace(/(\d+)(st|nd|rd|th)\b/gi, (_, d) => {
      const w = numberWords(Number(d)).split(' ')
      const last = w.pop()
      return [...w, ORD[last] ?? (last.endsWith('y') ? last.slice(0, -1) + 'ieth' : last + 'th')].join(' ')
    })
    .replace(/\d+/g, (d) => ` ${numberWords(Number(d))} `)
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/\bcan't\b/g, 'cannot')
    .replace(/\bwon't\b/g, 'will not')
    .replace(/(\w)n't\b/g, '$1 not')
    .replace(/[a-z]+(?:'[a-z]+)?/g, (w) => SAME_SAID[w.replace(/'/g, '')] ?? w)
    .replace(/[^a-z]/g, '')
}

/**
 * Said the same, written differently (owner 2026-12-19: Whisper heard "scent" for "Sent.", "I don't know" for "I dunno.", and the
 * whole pack was refused). A line and its transcript both go through this, so they meet; a THRESHOLD is not loosened, only these known
 * pairs are equal. Kept small. "Noted?" heard as "No did?" is not here: a flap T is not a spelling, the owner listens to such lines.
 */
const SAME_SAID = {
  dunno: 'do not no',
  gonna: 'going to',
  wanna: 'want to',
  gotta: 'got to',
  gimme: 'give me',
  lemme: 'let me',
  kinda: 'kind of',
  sorta: 'sort of',
  cuz: 'because',
  ok: 'okay',
  scent: 'sent',
  cent: 'sent',
  whole: 'hole',
  buy: 'by',
  bye: 'by',
  hear: 'here',
  know: 'no',
  their: 'there',
  theyre: 'there',
  too: 'to',
}

/**
 * Semi-global character alignment of `hyp` to `ref` (both strings): every ref letter is matched, substituted or
 * deleted; hyp letters before the first and after the last aligned one are free. Returns, per hyp letter, the ref
 * index it lines up with (or −1) and whether the letters are equal.
 */
export function alignLetters(ref, hyp) {
  const n = ref.length
  const m = hyp.length
  const W = m + 1
  const dir = new Uint8Array((n + 1) * W) // 0 diag, 1 up (ref letter dropped), 2 left (hyp letter extra)
  let prev = new Int32Array(W) // row 0: free hyp prefix
  let cur = new Int32Array(W)
  for (let i = 1; i <= n; i++) {
    cur[0] = i
    dir[i * W] = 1
    const rc = ref.charCodeAt(i - 1)
    for (let j = 1; j <= m; j++) {
      const diag = prev[j - 1] + (rc === hyp.charCodeAt(j - 1) ? 0 : 1)
      const up = prev[j] + 1
      const left = cur[j - 1] + 1
      let v = diag
      let d = 0
      if (up < v) {
        v = up
        d = 1
      }
      if (left < v) {
        v = left
        d = 2
      }
      cur[j] = v
      dir[i * W + j] = d
    }
    ;[prev, cur] = [cur, prev]
  }
  // free hyp suffix: end on the cheapest column of the last row (the earliest on a tie)
  let jEnd = 0
  for (let j = 1; j <= m; j++) if (prev[j] < prev[jEnd]) jEnd = j
  const refOf = new Int32Array(m).fill(-1)
  const equal = new Uint8Array(m)
  const refEqual = new Uint8Array(n)
  let i = n
  let j = jEnd
  while (i > 0 && j > 0) {
    const d = dir[i * W + j]
    if (d === 0) {
      refOf[j - 1] = i - 1
      if (ref.charCodeAt(i - 1) === hyp.charCodeAt(j - 1)) {
        equal[j - 1] = 1
        refEqual[i - 1] = 1
      }
      i--
      j--
    } else if (d === 1) i--
    else j--
  }
  return { refOf, equal, refEqual, cost: prev[jEnd] }
}

/**
 * Which of Whisper's words belong to which line of the pack, and how well each line and each break between lines
 * match. `words`: [{ w, s, e, p? }] (seconds). Returns
 *   { ok, why?, lines: [{ first, last, sim, heard, missed }], breaks: [{ end, start, edge: [before, after] }], extra: [word indexes] }
 * `ok` only when every line matches (WHISPER_LINE_SIM) with no word of 4+ letters unheard (`missed`), every break's
 * edges match (WHISPER_EDGE_SIM) and no word spans two lines. A line below WHISPER_LINE_SIM or with a missed word is
 * where Whisper heard other words: Gemini may have read the line wrong (or Whisper misheard): never cut, listed.
 */
export function alignWordsToLines(texts, words, { lineSim = WHISPER_LINE_SIM, edgeSim = WHISPER_EDGE_SIM, edgeChars = WHISPER_EDGE_CHARS } = {}) {
  const k = texts.length
  // each line's written words and their letters (a line's letters are its words' letters, in order)
  const refWords = texts.map((t) => String(t ?? '').split(/\s+/).filter(Boolean).map((w) => ({ w, l: spokenLetters(w) })))
  const refParts = refWords.map((ws) => ws.map((x) => x.l).join(''))
  const ref = refParts.join('')
  const lineOfRef = new Int32Array(ref.length)
  const lineStart = []
  {
    let at = 0
    refParts.forEach((p, i) => {
      lineStart.push(at)
      lineOfRef.fill(i, at, at + p.length)
      at += p.length
    })
    lineStart.push(at)
  }
  const hypParts = (words ?? []).map((x) => spokenLetters(x.w))
  const hyp = hypParts.join('')
  const { refOf, refEqual } = alignLetters(ref, hyp)

  const lineOfWord = []
  const straddles = []
  // 4 letters and up: a short respelt word ("yuh", "kin", "Nah") often shares one letter with what Whisper writes
  const MISSED_MIN_LETTERS = 4
  const MISSED_SHARE = 0.34
  let at = 0
  hypParts.forEach((p, wi) => {
    const count = new Map()
    for (let c = at; c < at + p.length; c++) if (refOf[c] >= 0) count.set(lineOfRef[refOf[c]], (count.get(lineOfRef[refOf[c]]) ?? 0) + 1)
    at += p.length
    if (!count.size) return lineOfWord.push(-1)
    const ranked = [...count.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])
    if (ranked.length > 1 && ranked[1][1] >= 2 && ranked[1][1] >= 0.3 * p.length) straddles.push(wi)
    lineOfWord.push(ranked[0][0])
  })

  const lines = texts.map((_, i) => {
    let first = -1
    let last = -1
    let hypLen = 0
    lineOfWord.forEach((l, wi) => {
      if (l !== i) return
      if (first < 0) first = wi
      last = wi
      hypLen += hypParts[wi].length
    })
    let eq = 0
    for (let r = lineStart[i]; r < lineStart[i + 1]; r++) eq += refEqual[r]
    const sim = eq / Math.max(1, refParts[i].length, hypLen)
    const heard = first < 0 ? '' : words.slice(first, last + 1).map((x) => x.w).join(' ')
    // a word of the line Whisper did not hear at all (most of its letters unmatched): skipped by the voice, or misheard
    const missed = []
    let r = lineStart[i]
    for (const { w, l } of refWords[i]) {
      let e = 0
      for (let c = r; c < r + l.length; c++) e += refEqual[c]
      if (l.length >= MISSED_MIN_LETTERS && e < MISSED_SHARE * l.length) missed.push(w)
      r += l.length
    }
    return { first, last, sim: Math.round(sim * 1000) / 1000, heard, missed }
  })
  const share = (a, b) => {
    if (b <= a) return 0
    let eq = 0
    for (let r = a; r < b; r++) eq += refEqual[r]
    return Math.round((eq / (b - a)) * 1000) / 1000
  }
  const breaks = []
  for (let i = 0; i < k - 1; i++) {
    const a = lines[i]
    const b = lines[i + 1]
    breaks.push({
      end: a.last >= 0 ? words[a.last].e : null,
      start: b.first >= 0 ? words[b.first].s : null,
      edge: [share(Math.max(lineStart[i], lineStart[i + 1] - edgeChars), lineStart[i + 1]), share(lineStart[i + 1], Math.min(lineStart[i + 2], lineStart[i + 1] + edgeChars))],
    })
  }
  const extra = lineOfWord.flatMap((l, wi) => (l < 0 ? [wi] : []))
  const out = { ok: false, lines, breaks, extra, straddles }
  const missing = lines.findIndex((l) => l.first < 0)
  if (missing >= 0) return { ...out, why: `Whisper không nghe ra câu ${missing + 1}` }
  const low = lines.findIndex((l) => l.sim < lineSim)
  if (low >= 0) return { ...out, why: `câu ${low + 1} Whisper nghe khác chữ (khớp ${lines[low].sim.toFixed(2)} < ${lineSim}): "${lines[low].heard}"` }
  const skip = lines.findIndex((l) => l.missed.length)
  if (skip >= 0) return { ...out, why: `câu ${skip + 1} Whisper không nghe thấy "${lines[skip].missed.join(' ')}": "${lines[skip].heard}"` }
  if (straddles.length) return { ...out, why: `từ "${words[straddles[0]].w}" nằm vắt qua hai câu` }
  const weak = breaks.findIndex((b) => Math.min(...b.edge) < edgeSim)
  if (weak >= 0) return { ...out, why: `chỗ ngắt sau câu ${weak + 1} khớp yếu (${breaks[weak].edge.map((x) => x.toFixed(2)).join(' / ')} < ${edgeSim})` }
  const overlap = breaks.findIndex((b, i) => lines[i].last >= lines[i + 1].first || b.end > b.start + 0.05)
  if (overlap >= 0) return { ...out, why: `Whisper đặt câu ${overlap + 1} và câu ${overlap + 2} chồng nhau` }
  return { ...out, ok: true }
}

/**
 * Which lines of a pack Whisper heard surely, for cutting only those (docs/audio.md "Whisper rescue", per line): the
 * line matches (WHISPER_LINE_SIM_PER_LINE, 0.9: stricter than a line of a whole pack) with no word of 4+ letters unheard, and the two breaks round it have their edges
 * matching (WHISPER_EDGE_SIM) on both sides and Whisper's words for the neighbours do not overlap it. A line Whisper
 * heard as other words is never in; neither is a line next to a break whose edge words were misheard. Returns
 * boolean[], or null when no line can be trusted on its own (a line with no words at all, a word spanning two lines:
 * the pack is read wrong as a whole).
 */
export function trustedLines(al, { lineSim = WHISPER_LINE_SIM_PER_LINE, edgeSim = WHISPER_EDGE_SIM } = {}) {
  if (!al?.lines?.length) return null
  if (al.lines.some((l) => l.first < 0) || al.straddles?.length) return null
  const { lines, breaks } = al
  const breakOk = (i) => Math.min(...breaks[i].edge) >= edgeSim && lines[i].last < lines[i + 1].first && breaks[i].end <= breaks[i].start + 0.05
  return lines.map((l, i) => l.sim >= lineSim && !l.missed.length && (i === 0 || breakOk(i - 1)) && (i === lines.length - 1 || breakOk(i)))
}

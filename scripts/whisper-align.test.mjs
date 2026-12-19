/**
 * The Whisper tie-break of the bundle cutter, without a model: fake word lists (docs/audio.md "Whisper rescue").
 * Run: npm run audio:test (node --test).
 */
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { planBundleSplit, planBundleSplitFromWords } from './audio-lib.mjs'
import { alignLetters, alignWordsToLines, numberWords, spokenLetters, trustedLines } from './whisper-align.mjs'

/** Words spread evenly over [s, e) seconds, as a fake Whisper would give them. */
const say = (text, s, e) => {
  const ws = text.split(/\s+/).filter(Boolean)
  const step = (e - s) / ws.length
  return ws.map((w, i) => ({ w, s: +(s + i * step).toFixed(3), e: +(s + (i + 1) * step - 0.02).toFixed(3), p: 0.9 }))
}

describe('spoken letters', () => {
  test('numbers are spelt the way they are said, so "42" meets "forty-two"', () => {
    assert.equal(numberWords(42), 'forty two')
    assert.equal(numberWords(12), 'twelve')
    assert.equal(numberWords(1984), 'nineteen eighty four')
    assert.equal(numberWords(2005), 'two thousand five')
    assert.equal(numberWords(305), 'three hundred five')
    assert.equal(spokenLetters('Just not 42.'), spokenLetters('Jusst not forty-two.').replace('jusst', 'just'))
    assert.equal(spokenLetters('6:30'), 'sixthirty')
    assert.equal(spokenLetters('the 3rd floor, 50%'), 'thethirdfloorfiftypercent')
    assert.equal(spokenLetters("I'm, ok."), 'imokay')
    // said the same, written differently: a line and its transcript meet
    assert.equal(spokenLetters('Sent.'), spokenLetters('Scent,'))
    assert.equal(spokenLetters('I dunno.'), spokenLetters("I don't know."))
    assert.equal(spokenLetters("I'm gonna go."), spokenLetters('I am going to go.').replace('iam', 'im'))
    assert.equal(spokenLetters("It can't wait, wanna?"), spokenLetters('It cannot wait, want to?'))
    assert.notEqual(spokenLetters('Noted?'), spokenLetters('No did?'))
    assert.equal(spokenLetters('$5, 3 .4 kilos'), spokenLetters('Five dollars, three point four kilos'))
  })

  test('letters align with free extra letters before and after', () => {
    const { refOf, cost } = alignLetters('abc', 'xxabcyy')
    assert.equal(cost, 0)
    assert.deepEqual([...refOf], [-1, -1, 0, 1, 2, -1, -1])
  })
})

describe('alignWordsToLines', () => {
  const texts = ['Twelve years. I fix the microphones. I dohn use them.', 'Buddai want a live night. A real guitar, a real voice.', 'Funny you ask.']

  test('respelt lines meet the plain English Whisper writes, and trailing invented words are left out', () => {
    const words = [
      ...say("12 years, I fix the microphones, I don't use them.", 0, 3.2),
      ...say('But I want a live night, a real guitar, a real voice.', 4.5, 7.9),
      ...say('Funny you ask.', 9.4, 10.3),
      ...say('Thanks for watching.', 11.5, 12.5),
    ]
    const al = alignWordsToLines(texts, words)
    assert.ok(al.ok, al.why)
    assert.deepEqual(
      al.lines.map((l) => [l.first, l.last]),
      [[0, 9], [10, 21], [22, 24]],
    )
    assert.ok(al.lines.every((l) => l.sim >= 0.75))
    assert.deepEqual(al.extra, [25, 26, 27])
    assert.equal(al.breaks[0].end, words[9].e)
    assert.equal(al.breaks[0].start, words[10].s)
  })

  test('a line Whisper heard as other words is flagged, not cut', () => {
    const words = [
      ...say("12 years, I fix the microphones, I don't use them.", 0, 3.2),
      ...say('The weather is lovely in the harbour this evening.', 4.5, 7.9),
      ...say('Funny you ask.', 9.4, 10.3),
    ]
    const al = alignWordsToLines(texts, words)
    assert.equal(al.ok, false)
    assert.match(al.why, /câu 2 Whisper nghe khác chữ/)
    assert.ok(al.lines[1].sim < 0.75)
    assert.ok(al.lines[0].sim >= 0.75 && al.lines[2].sim >= 0.75)
  })

  test('a word the voice skipped is named, and the pack is not cut', () => {
    const t = ['Who is Dev? Does he live in town?', 'Never? How long have you been friends?', 'Then go and meet him!']
    const words = [...say('Who is Dev? Does he live in town?', 0, 2), ...say('How long have you been friends?', 3, 5), ...say('Then go and meet him.', 6, 7)]
    const al = alignWordsToLines(t, words)
    assert.equal(al.ok, false)
    assert.deepEqual(al.lines[1].missed, ['Never?'])
    assert.match(al.why, /không nghe thấy "Never\?"/)
  })

  test('titles are said in full: "Dr. Kim" meets "Doctor Kim"', () => {
    const al = alignWordsToLines(['Doctor Kim said rest.', 'Mrs Lam agreed.'], [...say('Dr. Kim said rest.', 0, 1), ...say('Mrs. Lam agreed.', 2, 3)])
    assert.ok(al.ok, al.why)
    assert.deepEqual(al.lines.map((l) => l.sim), [1, 1])
    assert.equal(spokenLetters('all right mrs vane'), spokenLetters('All right, Mrs Vane.'))
  })

  test('a line Gemini skipped has no words: refused', () => {
    const words = [...say("12 years, I fix the microphones, I don't use them.", 0, 3.2), ...say('Funny you ask.', 4.5, 5.4)]
    const al = alignWordsToLines(texts, words)
    assert.equal(al.ok, false)
  })

  test('a break whose edge words were misheard is not trusted', () => {
    const t = ['Go on then, take the left one.', 'Morning, all. The board is here.']
    const words = [...say('Go on then, take the bread run.', 0, 2), ...say('Warning all. The board is here.', 3, 5)]
    const al = alignWordsToLines(t, words)
    assert.equal(al.ok, false)
  })
})

describe('planBundleSplitFromWords', () => {
  const SR = 24000
  const tone = (sec, amp = 8000) => new Int16Array(Math.round(sec * SR)).fill(amp)
  const quiet = (sec) => new Int16Array(Math.round(sec * SR))
  const cat = (...xs) => {
    const all = new Int16Array(xs.reduce((n, x) => n + x.length, 0))
    let at = 0
    for (const x of xs) {
      all.set(x, at)
      at += x.length
    }
    return all
  }
  const s = (sec) => Math.round(sec * SR)

  // two lines with a long dramatic pause INSIDE line 1 ("Read it? Again? Not tonight.") as long as the break between
  // the lines: the silence splitter cannot tell which quiet is the break
  const texts = ['Read it? Again? Not tonight.', 'Fine. Then go home.']
  const pcm = cat(tone(0.6), quiet(1.0), tone(0.6), quiet(1.0), tone(0.8), quiet(1.0), tone(1.2))

  test('the silence splitter refuses or splits it on length alone', () => {
    const plan = planBundleSplit(pcm, SR, texts)
    // whatever it decides, the Whisper path must find the true break (after "Not tonight.", 3.0–4.0 s)
    assert.ok(plan)
  })

  test('Whisper words pick the quiet after the last word of line 1', () => {
    const words = [...say('Read it?', 0.05, 0.55), ...say('Again?', 1.65, 2.15), ...say('Not tonight.', 3.25, 3.95), ...say('Fine. Then go home.', 5.05, 6.15)]
    const plan = planBundleSplitFromWords(pcm, SR, texts, words)
    assert.ok(plan.bounds, plan.why)
    assert.deepEqual(plan.bounds.map((b) => [...b]), [[0, s(4.0)], [s(5.0), pcm.length]])
  })

  test('no quiet near the break Whisper heard: refused', () => {
    // Whisper (wrongly) puts the break in the middle of the last tone of line 1
    const words = [...say('Read it? Again? Not', 0.05, 3.5), ...say('tonight. Fine. Then go home.', 3.6, 6.1)]
    const plan = planBundleSplitFromWords(pcm, SR, ['Read it? Again? Not', 'tonight. Fine. Then go home.'], words)
    assert.equal(plan.bounds, null)
    assert.match(plan.why, /không có chỗ lặng/)
  })

  test('two quiets of the same length in the reach of the break: refused, never guessed', () => {
    // a click Whisper heard no word in sits between two equal quiets, both inside the break Whisper heard
    const p2 = cat(tone(0.6), quiet(0.4), tone(0.1), quiet(0.4), tone(1.2))
    const words = [...say('Read it? Again? Not', 0.0, 0.55), { w: 'tonight.', s: 0.56, e: 0.62 }, { w: 'Fine.', s: 1.55, e: 1.7 }, ...say('Then go home.', 1.75, 2.7)]
    const plan = planBundleSplitFromWords(p2, SR, texts, words)
    assert.equal(plan.bounds, null)
  })

  test('a misread line is never cut', () => {
    const words = [...say('Read it? Again? Not tonight.', 0.05, 3.95), ...say('Sorry, the shop is closed.', 5.05, 6.15)]
    const plan = planBundleSplitFromWords(pcm, SR, texts, words)
    assert.equal(plan.bounds, null)
    assert.match(plan.why, /khác chữ/)
  })
})

describe('per line: only the lines Whisper heard surely (partial)', () => {
  const SR = 24000
  const tone = (sec, amp = 8000) => new Int16Array(Math.round(sec * SR)).fill(amp)
  const quiet = (sec) => new Int16Array(Math.round(sec * SR))
  const cat = (...xs) => {
    const all = new Int16Array(xs.reduce((n, x) => n + x.length, 0))
    let at = 0
    for (const x of xs) {
      all.set(x, at)
      at += x.length
    }
    return all
  }
  const s = (sec) => Math.round(sec * SR)
  const texts = ['Go home now, Pip.', 'Take the green bus.', 'Fine, we are done.', 'Hug the old tree.']
  // four lines of 1 s, 1 s of quiet between them
  const pcm = cat(tone(1), quiet(1), tone(1), quiet(1), tone(1), quiet(1), tone(1))

  test('a line heard as other words: the lines clear of it are cut, the line and its neighbour are not', () => {
    const words = [...say('Go home now, Pip.', 0.05, 0.95), ...say('Take the green bus.', 2.05, 2.95), ...say('Fine, we are done.', 4.05, 4.95), ...say('Whole new sentence here, wow.', 6.05, 6.95)]
    const al = alignWordsToLines(texts, words)
    assert.equal(al.ok, false)
    assert.deepEqual(trustedLines(al), [true, true, false, false])
    assert.equal(planBundleSplitFromWords(pcm, SR, texts, words).bounds, null, 'all or nothing by default')
    const plan = planBundleSplitFromWords(pcm, SR, texts, words, { partial: true })
    assert.ok(plan.bounds, plan.why)
    assert.deepEqual(plan.trusted, [true, true, false, false])
    assert.deepEqual(plan.bounds.slice(0, 2).map((b) => [...b]), [[0, s(1)], [s(2), s(3)]])
  })

  test('every line heard alone: the same cut as all or nothing', () => {
    const words = [...say(texts[0], 0.05, 0.95), ...say(texts[1], 2.05, 2.95), ...say(texts[2], 4.05, 4.95), ...say(texts[3], 6.05, 6.95)]
    const whole = planBundleSplitFromWords(pcm, SR, texts, words)
    const part = planBundleSplitFromWords(pcm, SR, texts, words, { partial: true })
    assert.deepEqual(part.bounds.map((b) => [...b]), whole.bounds.map((b) => [...b]))
    assert.deepEqual(part.trusted, [true, true, true, true])
  })

  test('a break with two quiets alike leaves the lines round it, not the others', () => {
    // a click Whisper heard no word in sits between two equal quiets, inside the break after line 2
    const p = cat(tone(1), quiet(1), tone(1), quiet(0.4), tone(0.05), quiet(0.4), tone(1), quiet(1), tone(1))
    const words = [...say(texts[0], 0.05, 0.95), ...say(texts[1], 2.05, 2.95), ...say(texts[2], 3.9, 4.8), ...say(texts[3], 5.9, 6.8)]
    const plan = planBundleSplitFromWords(p, SR, texts, words, { partial: true })
    assert.ok(plan.bounds, plan.why)
    assert.deepEqual(plan.trusted, [true, false, false, true])
    assert.equal(planBundleSplitFromWords(p, SR, texts, words).bounds, null)
    assert.deepEqual([...plan.bounds[0]], [0, s(1)])
  })

  test('a line that matches a pack at 0.75 is not enough on its own: 0.9', () => {
    // "Hug the old tree" heard as "Hog the old tree": fine for a pack the rest of which is surely heard, not for one line
    const words = [...say(texts[0], 0.05, 0.95), ...say(texts[1], 2.05, 2.95), ...say(texts[2], 4.05, 4.95), ...say('Hog the cold tree.', 6.05, 6.95)]
    const al = alignWordsToLines(texts, words)
    assert.ok(al.ok, al.why)
    assert.ok(al.lines[3].sim >= 0.75 && al.lines[3].sim < 0.9, String(al.lines[3].sim))
    assert.deepEqual(trustedLines(al), [true, true, true, false])
  })

  test('no line heard surely, or a word spanning two lines: nothing is cut', () => {
    const words = [...say('Nothing like the first line, wow.', 0.05, 0.95), ...say('Nor this one, what a day.', 2.05, 2.95), ...say('Or this, not at all.', 4.05, 4.95), ...say('Not this either, no.', 6.05, 6.95)]
    assert.equal(planBundleSplitFromWords(pcm, SR, texts, words, { partial: true }).bounds, null)
    assert.equal(trustedLines({ lines: [{ first: -1, last: -1, sim: 0, missed: [] }], breaks: [] }), null)
  })
})

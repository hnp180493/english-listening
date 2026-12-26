import { describe, expect, it } from 'vitest';
import {
  cleanCueText,
  decodeEntities,
  detectFormat,
  formatClock,
  parseClock,
  parseTranscript,
  parseTranscriptDetailed,
} from './transcript';

describe('parseClock / formatClock', () => {
  it('parses clock strings', () => {
    expect(parseClock('0:05')).toBe(5);
    expect(parseClock('12:34')).toBe(754);
    expect(parseClock('1:02:03')).toBe(3723);
    expect(parseClock('00:00:01,000')).toBe(1);
    expect(parseClock('00:00:03,500')).toBe(3.5);
    expect(parseClock('01:02.25')).toBe(62.25);
  });
  it('rejects non-clocks', () => {
    expect(parseClock('hello')).toBeNull();
    expect(parseClock('1:75')).toBeNull();
    expect(parseClock('')).toBeNull();
  });
  it('formats seconds', () => {
    expect(formatClock(5)).toBe('0:05');
    expect(formatClock(65.9)).toBe('1:05');
    expect(formatClock(3723)).toBe('1:02:03');
    expect(formatClock(-3)).toBe('0:00');
    expect(formatClock(Number.NaN)).toBe('0:00');
  });
});

describe('cleanCueText', () => {
  it('strips tags and decodes entities', () => {
    expect(cleanCueText('<i>Hello</i> &amp; <b>welcome</b>')).toBe('Hello & welcome');
    expect(decodeEntities('it&#39;s &quot;fine&quot; &#x2019;')).toBe('it\'s "fine" ’');
  });
  it('removes sound descriptions and music', () => {
    expect(cleanCueText('[Music]')).toBe('');
    expect(cleanCueText('(laughs) That was great.')).toBe('That was great.');
    expect(cleanCueText('♪ never gonna give you up ♪')).toBe('');
    expect(cleanCueText('[Applause] Thank you.')).toBe('Thank you.');
  });
  it('removes speaker dashes, >> marks and labels', () => {
    expect(cleanCueText('- Where are you going?\n- Home.')).toBe('Where are you going? Home.');
    expect(cleanCueText('>> So what do you think?')).toBe('So what do you think?');
    expect(cleanCueText('JOHN: I gotta go.')).toBe('I gotta go.');
  });
  it('collapses whitespace', () => {
    expect(cleanCueText('  so   I\n was\tlike  ')).toBe('so I was like');
  });
});

describe('YouTube transcript copy', () => {
  it('parses time-then-text lines; end = next start; last = start + 5', () => {
    const text = '0:00\nhey guys welcome back\n0:03\ntoday we are gonna talk about\n0:06\ncoffee';
    const r = parseTranscriptDetailed(text);
    expect(r.format).toBe('youtube');
    expect(r.cues).toEqual([
      { start: 0, end: 3, text: 'hey guys welcome back' },
      { start: 3, end: 6, text: 'today we are gonna talk about' },
      { start: 6, end: 11, text: 'coffee' },
    ]);
  });
  it('parses "0:05 text" on one line', () => {
    const cues = parseTranscript("0:05 I want to go\n0:08 but I can't");
    expect(cues).toHaveLength(2);
    expect(cues[0]).toEqual({ start: 5, end: 8, text: 'I want to go' });
    expect(cues[1].text).toBe("but I can't");
  });
  it('handles hours and drops [Music] entries', () => {
    const cues = parseTranscript('59:58\n[Music]\n1:00:01\nand that is it\n1:02:03\nbye');
    expect(cues.map((c) => c.start)).toEqual([3601, 3723]);
    expect(cues[0].text).toBe('and that is it');
  });
  it('ignores chapter titles and screen-reader duration lines', () => {
    const text = [
      'Intro',
      '0:00',
      '2 seconds',
      'so let me tell you a story.',
      'The Story Begins',
      '0:04',
      '4 seconds',
      'it was a cold night.',
    ].join('\n');
    const cues = parseTranscript(text);
    expect(cues.map((c) => c.text)).toEqual(['so let me tell you a story.', 'it was a cold night.']);
  });
});

describe("a copy from YouTube's panel of 2026: stamp, time in words and caption in one piece", () => {
  const texts = (t: string) => parseTranscript(t).map((c) => [c.start, c.text]);
  const COPY = [
    'ranscript', '', '', '',
    'Chapter 1: A slow morning',
    "0:00Hi, it's me again.",
    '0:011 secondso I got up late today.',
    '0:055 secondsThe kettle [music] was already on and',
    '0:4343 seconds[music]',
    "Chapter 2: Why do we always end up in the kitchen when there's a party?",
    '1:001 minuteAnd we had tea.',
    "1:061 minute, 6 seconds6 cups of it, to be honest.",
    '12:0112 minutes, 1 secondThen I left.',
    '1:02:031 hour, 2 minutes, 3 seconds(Applause) Bye.',
    '', '',
  ].join('\n');
  it('is read line by line, without the headings and the times in words', () => {
    expect(parseTranscriptDetailed(COPY).format).toBe('youtube');
    expect(texts(COPY)).toEqual([
      [0, "Hi, it's me again."],
      [1, 'so I got up late today.'],
      [5, 'The kettle was already on and'],
      [60, 'And we had tea.'],
      [66, '6 cups of it, to be honest.'],
      [721, 'Then I left.'],
      [3723, 'Bye.'],
    ]);
  });
  it('in Vietnamese, with Windows line ends, and with 0 written out', () => {
    expect(texts('0:000 giâyHello.\r\n0:077 giâyIt is raining.\r\n1:061 phút, 6 giâyStill raining.\r\n')).toEqual([
      [0, 'Hello.'],
      [7, 'It is raining.'],
      [66, 'Still raining.'],
    ]);
    expect(texts('0:000 secondsHello.\n1:001 minute, 0 secondsBye.')).toEqual([[0, 'Hello.'], [60, 'Bye.']]);
  });
  it('with a space or a tab between the pieces', () => {
    expect(texts('0:07 7 seconds It is raining.\n1:06\t1 minute, 6 seconds\tStill raining.')).toEqual([
      [7, 'It is raining.'],
      [66, 'Still raining.'],
    ]);
  });
  it('a caption that only happens to say its own time keeps its words', () => {
    expect(texts('0:01 Get ready.\n0:05 5 seconds left.\n0:09 Go!')).toEqual([[1, 'Get ready.'], [5, '5 seconds left.'], [9, 'Go!']]);
  });
  it('a heading alone under its stamp is still a caption', () => {
    expect(texts('0:00\nChapter 1: It was a dark night.\n0:04\nNobody spoke.')[0][1]).toBe('Chapter 1: It was a dark night.');
  });
});

describe('SRT', () => {
  const srt = `1
00:00:01,000 --> 00:00:03,500
Hello there.

2
00:00:04,000 --> 00:00:06,000
<i>How are you</i>
doing today?

3
00:00:07,000 --> 00:00:08,000
[MUSIC]
`;
  it('detects and parses', () => {
    expect(detectFormat(srt)).toBe('srt');
    expect(parseTranscript(srt)).toEqual([
      { start: 1, end: 3.5, text: 'Hello there.' },
      { start: 4, end: 6, text: 'How are you doing today?' },
    ]);
  });
  it('handles CRLF, BOM and out-of-order cues', () => {
    const t = '﻿2\r\n00:00:05,000 --> 00:00:06,000\r\nsecond\r\n\r\n1\r\n00:00:01,000 --> 00:00:02,000\r\nfirst\r\n';
    expect(parseTranscript(t).map((c) => c.text)).toEqual(['first', 'second']);
  });
});

describe('WebVTT', () => {
  it('parses header, cue settings, NOTE blocks and inline tags', () => {
    const vtt = `WEBVTT
Kind: captions
Language: en

NOTE this is a comment
spanning two lines

intro
00:01.000 --> 00:03.000 align:start position:0%
<v Roger>Turn it off,</v> please.

00:00:04.000 --> 00:00:05.500
I<00:00:04.300><c> wanna</c><00:00:04.700><c> go</c>
`;
    const r = parseTranscriptDetailed(vtt);
    expect(r.format).toBe('vtt');
    expect(r.cues).toEqual([
      { start: 1, end: 3, text: 'Turn it off, please.' },
      { start: 4, end: 5.5, text: 'I wanna go' },
    ]);
  });
  it('removes rolling-caption repeats from auto-generated YouTube VTT', () => {
    const vtt = [
      'WEBVTT',
      '',
      '00:00:00.000 --> 00:00:02.350 align:start position:0%',
      ' ',
      'in<00:00:00.539><c> this</c><00:00:00.989><c> video</c>',
      '',
      '00:00:02.350 --> 00:00:02.360 align:start position:0%',
      'in this video',
      ' ',
      '',
      '00:00:02.360 --> 00:00:05.000 align:start position:0%',
      'in this video',
      'we<00:00:02.800><c> look</c><00:00:03.100><c> at</c><00:00:03.300><c> linking</c>',
      '',
    ].join('\n');
    const cues = parseTranscript(vtt);
    expect(cues.map((c) => c.text)).toEqual(['in this video', 'we look at linking']);
    expect(cues[0].end).toBe(2.36);
  });
});

describe('unknown input', () => {
  it('returns no cues for plain text or garbage', () => {
    expect(parseTranscriptDetailed('Just some words without times.').format).toBe('unknown');
    expect(parseTranscript('')).toEqual([]);
    expect(parseTranscript('-->')).toEqual([]);
  });
});

describe('messy real-world pastes', () => {
  it('SRT with missing blank lines does not glue the next cue number to the text', () => {
    const t = '1\n00:00:01,000 --> 00:00:02,000\nHello there\n2\n00:00:02,500 --> 00:00:03,000\nGeneral Kenobi\n';
    expect(parseTranscript(t)).toEqual([
      { start: 1, end: 2, text: 'Hello there' },
      { start: 2.5, end: 3, text: 'General Kenobi' },
    ]);
  });
  it('SRT with extra blank lines, stray numbering and dotted milliseconds', () => {
    const t = '1\n\n00:00:01.000 --> 00:00:02.000\nHello\n\n\n\n2\n00:00:03,000 --> 00:00:04,000\nBye\n\n3\n';
    expect(parseTranscript(t).map((c) => c.text)).toEqual(['Hello', 'Bye']);
  });
  it('keeps a sentence a speaker really repeats later (not a rolling caption)', () => {
    const t = '1\n00:00:01,000 --> 00:00:02,000\nNo.\n\n2\n00:00:05,000 --> 00:00:06,000\nNo.\n';
    expect(parseTranscript(t)).toHaveLength(2);
  });
  it('WebVTT header followed directly by a cue (no blank line)', () => {
    const t = 'WEBVTT\n00:00.000 --> 00:02.000\nhello world\n\n00:02.000 --> 00:04.000\nbye now\n';
    expect(parseTranscript(t).map((c) => c.text)).toEqual(['hello world', 'bye now']);
  });
  it('WebVTT STYLE and REGION blocks are skipped', () => {
    const t = 'WEBVTT\n\nSTYLE\n::cue { color: yellow }\n\nREGION\nid:fred width:40%\n\n00:00.000 --> 00:02.000 region:fred\nhi there\n';
    expect(parseTranscript(t)).toEqual([{ start: 0, end: 2, text: 'hi there' }]);
  });
  it('overlapping cues stay sorted by start', () => {
    const t = '1\n00:00:01,000 --> 00:00:04,000\nHello there.\n\n2\n00:00:02,000 --> 00:00:03,000\nHi!\n';
    expect(parseTranscript(t).map((c) => c.start)).toEqual([1, 2]);
  });
  it('YouTube copy with CRLF, BOM, chapter heading, 12:05 and 1:02:03 stamps', () => {
    const t = '﻿Intro\r\n0:00\r\nhello there\r\n12:05\r\nlater on\r\n1:02:03\r\nthe end\r\n';
    const cues = parseTranscript(t);
    expect(cues.map((c) => [c.start, c.text])).toEqual([
      [0, 'hello there'],
      [725, 'later on'],
      [3723, 'the end'],
    ]);
    // a cue followed by a long gap does not run on for minutes
    expect(cues[0].end).toBeLessThanOrEqual(5);
  });
  it('YouTube copy keeps text lines that start with numbers', () => {
    const cues = parseTranscript('0:00\nhello\n0:02\n10 people came\n0:04\nbye');
    expect(cues.map((c) => c.text)).toEqual(['hello', '10 people came', 'bye']);
  });
  it('YouTube copy with "1 minute, 5 seconds" accessibility lines', () => {
    const cues = parseTranscript('0:00\n0 seconds\nhello there\n1:05\n1 minute, 5 seconds\nokay');
    expect(cues.map((c) => c.text)).toEqual(['hello there', 'okay']);
  });
});

describe('sound descriptions broken over two lines of a caption', () => {
  const said = (caption: string) =>
    parseTranscript(`1\n00:00:01,000 --> 00:00:03,000\n${caption}\n\n2\n00:00:04,000 --> 00:00:06,000\nI got it.\n`)
      .slice(0, -1)
      .map((c) => c.text);

  it('are dropped like the ones on one line', () => {
    for (const c of [
      '[dramatic music playing]',
      '[dramatic music\nplaying]',
      '(both laughing\nloudly)',
      "♪ I'm walking\non sunshine ♪",
      "♪ I'm walking\non sunshine\n♪",
      '<i>[dramatic music</i>\n<i>playing]</i>',
      '[dramatic (soft)\nmusic]',
      '(laughs (very\nloudly) again)',
    ])
      expect(said(c), c).toEqual([]);
  });
  it('leave the words said round them', () => {
    expect(said('[dramatic music\nplaying] Hi there.')).toEqual(['Hi there.']);
    expect(said('(both laughing\nloudly)\nHi there.')).toEqual(['Hi there.']);
    expect(said('- Hi. [door\ncloses]\n- Bye.')).toEqual(['Hi. Bye.']);
  });
  it('take nothing with them when a mark has no other half', () => {
    expect(said('(laughs\nHello there.')).toEqual(['(laughs Hello there.']);
    expect(said('[laughs\nHello there. [sighs]')).toEqual(['[laughs Hello there.']);
    expect(said('(laughs\nHello (door\ncloses) there.')).toEqual(['(laughs Hello there.']);
    expect(said("♪ I'm walking\n♪ on sunshine")).toEqual(["I'm walking on sunshine"]);
  });
  it('are not joined across two captions', () => {
    const t = '1\n00:00:01,000 --> 00:00:02,000\n[laughs\n\n2\n00:00:02,000 --> 00:00:03,000\nHello there.]\n';
    expect(parseTranscript(t).map((c) => c.text)).toEqual(['[laughs', 'Hello there.]']);
  });
});

describe('YouTube copy: a caption that begins with a clock time', () => {
  const cues = (t: string) => parseTranscript(t).map((c) => [c.start, c.text]);

  it('stays the caption of the stamp above it when stamps have their own lines', () => {
    expect(cues('0:05\n5:30 is when I get up.\n0:09\nThen I eat.\n0:12\nThen I go.')).toEqual([
      [5, '5:30 is when I get up.'],
      [9, 'Then I eat.'],
      [12, 'Then I go.'],
    ]);
    // the last one, one after another, and under a screen-reader line
    expect(cues('0:05\n5 seconds\n5:30 is when I get up.\n0:09\n9 seconds\n6:00 I eat.')).toEqual([
      [5, '5:30 is when I get up.'],
      [9, '6:00 I eat.'],
    ]);
  });
  it('is a stamp when stamp and text share a line, after an empty stamp too', () => {
    expect(cues('0:05\n0:09 Then I eat.\n0:12 Then I go.')).toEqual([
      [9, 'Then I eat.'],
      [12, 'Then I go.'],
    ]);
    expect(cues('0:05 I get up.\n0:09\n0:12 Then I go.\n0:15\n0:20 Bye.')).toEqual([
      [5, 'I get up.'],
      [12, 'Then I go.'],
      [20, 'Bye.'],
    ]);
  });
  it('makes no line of its own when it is nothing but a clock', () => {
    expect(cues('0:05\n5:30\n0:09\nThen I eat.')).toEqual([[9, 'Then I eat.']]);
  });
});

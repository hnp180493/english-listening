import { describe, expect, it } from 'vitest';
import {
  addSentenceForDictation,
  addToHistory,
  chipLabel,
  cleanInput,
  decodeLines,
  findBuiltin,
  HISTORY_MAX,
  removeFromHistory,
  sanitizeHistory,
  sentencesOf,
  sentenceSize,
  shareUrl,
} from './pageModel';
import { partsOf } from '../../components/bigSentenceParts';
import { decode } from '../../core/decoder';
import { parseHash } from '../../core/nav';
import { SENTENCES } from '../../data/sentences';

describe('decoder history', () => {
  it('sanitizes corrupt storage', () => {
    expect(sanitizeHistory(null)).toEqual([]);
    expect(sanitizeHistory('nope')).toEqual([]);
    expect(sanitizeHistory([1, null, {}, '  ', '!!!', ' Get  it. ', 'get it.', 'Turn it off'])).toEqual(['Get it.', 'Turn it off']);
    const many = Array.from({ length: 30 }, (_, i) => `Sentence ${i}`);
    expect(sanitizeHistory(many)).toHaveLength(HISTORY_MAX);
  });
  it('adds newest first, moves duplicates up, caps at 10', () => {
    let h: string[] = [];
    h = addToHistory(h, 'One');
    h = addToHistory(h, 'Two');
    h = addToHistory(h, 'one');
    expect(h).toEqual(['one', 'Two']);
    for (let i = 0; i < 20; i++) h = addToHistory(h, `S${i}`);
    expect(h).toHaveLength(HISTORY_MAX);
    expect(h[0]).toBe('S19');
  });
  it('returns the same array when nothing changes', () => {
    const h = ['Hello there'];
    expect(addToHistory(h, 'Hello there')).toBe(h);
    expect(addToHistory(h, '   ')).toBe(h);
    expect(addToHistory(h, '?!')).toBe(h);
  });
  it('removes one entry', () => {
    expect(removeFromHistory(['a b', 'c d'], 'a b')).toEqual(['c d']);
  });
  it('chip labels are short', () => {
    expect(chipLabel('short')).toBe('short');
    const long = chipLabel('x'.repeat(100));
    expect(long.length).toBeLessThanOrEqual(42);
    expect(long.endsWith('…')).toBe(true);
  });
  it('cleanInput drops control characters and caps length', () => {
    expect(cleanInput('a\u0000b\n\tc')).toBe('a b c');
    expect(cleanInput('y'.repeat(700))).toHaveLength(600);
    expect(cleanInput(42)).toBe('');
  });
});

describe('share link', () => {
  it('round-trips the text through the hash route', () => {
    const url = shareUrl({ origin: 'https://example.app', pathname: '/' }, "What's up? I'm going to go & see.");
    expect(url.startsWith('https://example.app/#/decoder?text=')).toBe(true);
    const route = parseHash(url.slice(url.indexOf('#')));
    expect(route.id).toBe('decoder');
    expect(route.params.text).toBe("What's up? I'm going to go & see.");
  });
  it('caps very long text and survives "+", "%" and "#" in the sentence', () => {
    const tricky = 'Is 50% + 50% = 100%? #yes ' + 'very '.repeat(200);
    const url = shareUrl({ origin: 'https://example.app', pathname: '/' }, tricky);
    const text = parseHash(url.slice(url.indexOf('#'))).params.text;
    expect(text).toBe(cleanInput(tricky));
    expect(text.length).toBeLessThanOrEqual(600);
    expect(parseHash('#/decoder?text=%E0%A4%A').params.text).toBeTypeOf('string'); // malformed escape: no throw
  });
  it('keeps a sub-path and handles empty text', () => {
    expect(shareUrl({ origin: 'http://localhost:5173', pathname: '/app/' }, '  ')).toBe('http://localhost:5173/app/#/decoder');
  });
});

describe('send to dictation', () => {
  it('adds a new sentence', () => {
    const r = addSentenceForDictation([], 'Turn it off, please.', 1_700_000_000_000, () => 3);
    expect(r.status).toBe('added');
    expect(r.list).toHaveLength(1);
    expect(r.list[0].text).toBe('Turn it off, please.');
  });
  it('an existing sentence is not an error', () => {
    const first = addSentenceForDictation([], 'Turn it off.', 1, () => 1);
    const again = addSentenceForDictation(first.list, 'turn it off', 2);
    expect(again.status).toBe('exists');
    expect(again.list).toHaveLength(1);
  });
  it('reports a Vietnamese message for invalid text and survives corrupt storage', () => {
    const r = addSentenceForDictation('garbage', 'a'.repeat(400), 1);
    expect(r.status).toBe('error');
    if (r.status === 'error') expect(r.message).toMatch(/tối đa/);
    expect(addSentenceForDictation({ x: 1 }, 'Xin chào các bạn', 1).status).toBe('error');
  });
  it('returns the id to open first, for a new and an already-saved sentence', () => {
    const r = addSentenceForDictation([], 'Turn it off, please.', 1_700_000_000_000, () => 3);
    expect(r.status).toBe('added');
    if (r.status !== 'added') return;
    expect(r.id).toBe(r.list[0].id);
    const again = addSentenceForDictation(r.list, '  turn it OFF please ', 1_700_000_000_500);
    expect(again.status).toBe('exists');
    if (again.status === 'exists') expect(again.id).toBe(r.id);
  });
});

describe('built-in sentences', () => {
  it('resolves a shipped sentence to its own id and does not need a custom copy', () => {
    const s = SENTENCES[0];
    expect(findBuiltin(s.text, SENTENCES)).toBe(s.id);
    expect(findBuiltin(`  ${s.text.toUpperCase()}  `, SENTENCES)).toBe(s.id);
  });
  it('returns undefined for typed text and empty input', () => {
    const list = [{ id: 's1', text: 'Get it.' }];
    expect(findBuiltin('Something nobody ships, surely.', list)).toBeUndefined();
    expect(findBuiltin('   ', list)).toBeUndefined();
    expect(findBuiltin('?!', list)).toBeUndefined();
  });
});

describe('a text of several sentences', () => {
  const cut = (text: string) => sentencesOf(decodeLines(text, decode)).map((r) => r.input);

  it('leaves one sentence alone', () => {
    const r = decode('What did you just say?');
    expect(sentencesOf(r)).toEqual([r]);
    expect(sentenceSize(sentencesOf(r))).toBe('say');
    expect(sentencesOf(decode('  !! '))).toEqual([]);
  });

  it('cuts after the end of a sentence and at a line break', () => {
    expect(cut('Did you get it? I told him to put it on the table. "Great!" she said.')).toEqual([
      'Did you get it?',
      'I told him to put it on the table.',
      '"Great!" she said.',
    ]);
    expect(cut('what do you want\nI want it all')).toEqual(['what do you want', 'I want it all']);
  });

  it('decodes pasted lines one by one: nothing links over a line break, ids stay apart', () => {
    const text = 'what do you want\r\n\nI want it all';
    const r = decodeLines(text, decode);
    expect(r.tokens.map((t) => text.slice(t.start, t.end))).toEqual(r.tokens.map((t) => t.raw));
    expect(r.tokens.map((t) => t.index)).toEqual(r.tokens.map((_, i) => i));
    expect(r.segments.some((s) => s.from <= 3 && s.to > 3)).toBe(false);
    expect(new Set(r.annotations.map((a) => a.id)).size).toBe(r.annotations.length);
    expect(r.segments.flatMap((s) => s.annotationIds).every((id) => r.annotations.some((a) => a.id === id))).toBe(true);
    expect(r.speakText).toMatch(/want\. I wan/);
    expect(decodeLines('Did you get it?\n', decode)).toEqual(decode('Did you get it?\n'));
  });

  it('a free "&" or "%" at the edge of a part stays in it, printed and said', () => {
    expect(cut('Sales rose 50 %\nProfit fell 10 %')).toEqual(['Sales rose 50 %', 'Profit fell 10 %']);
    expect(cut('You & me\n& the moon')).toEqual(['You & me', '& the moon']);
    expect(cut('I came. & Tom left.')).toEqual(['I came.', '& Tom left.']);
    expect(cut('& Tom came.\r\nIt rose 50 %.')).toEqual(['& Tom came.', 'It rose 50 %.']);
    // a sign stays on the line it was pasted on; one that is not read is in no part, as before
    expect(cut('you &\nme')).toEqual(['you &', 'me']);
    expect(cut('- Tom left —\n- & I came')).toEqual(['Tom left', '& I came']);
    for (const text of ['Sales rose 50 %\nProfit fell 10 %', 'You & me\n& the moon', 'I came. & Tom left.']) {
      for (const p of sentencesOf(decodeLines(text, decode))) {
        for (const t of p.tokens) expect(p.input.slice(t.start, t.end)).toBe(t.raw);
        expect(decode(p.input).tokens.map((t) => [t.raw, t.start, t.end])).toEqual(p.tokens.map((t) => [t.raw, t.start, t.end]));
        expect(partsOf(p).flatMap((x) => x.words).join(' ')).toBe(p.input);
      }
    }
  });

  it('a part without a free sign is its first word to its last, nothing more (its text is what "Nghe câu" says)', () => {
    SENTENCES.forEach((s, i) => {
      const next = SENTENCES[(i + 1) % SENTENCES.length].text;
      for (const text of [`${s.text}\n${next}`, `— ${s.text} — ${next} —`]) {
        const parts = sentencesOf(decodeLines(text, decode));
        if (parts.length > 1) for (const p of parts) expect([p.tokens[0].start, p.tokens.at(-1)!.end], text).toEqual([0, p.input.length]);
      }
    });
  });

  it('does not cut after an abbreviation, an initial or a.m.', () => {
    expect(cut('Mr. Smith met J. Lee at 8 a.m. Friday.')).toHaveLength(1);
    expect(cut('It costs 3.5 dollars... or so.')).toHaveLength(1);
  });

  it('gives each sentence its own words, segments and annotations, nothing lost', () => {
    const r = decode("What do you want to do tonight? I'm going to check it out.");
    const parts = sentencesOf(r);
    expect(parts).toHaveLength(2);
    expect(parts.flatMap((p) => p.annotations.map((a) => a.id)).sort()).toEqual(r.annotations.map((a) => a.id).sort());
    expect(parts.reduce((n, p) => n + p.segments.length, 0)).toBe(r.segments.length);
    for (const p of parts) {
      expect(p.segments[0].from).toBe(0);
      expect(p.segments.at(-1)!.to).toBe(p.tokens.length - 1);
      for (const a of p.annotations) expect(a.to).toBeLessThan(p.tokens.length);
      for (const s of p.segments) expect(p.tokens.slice(s.from, s.to + 1).map((t) => t.raw).join(' ')).toBe(s.written);
      p.tokens.forEach((t) => expect(p.input.slice(t.start, t.end)).toBe(t.raw));
    }
    expect(sentenceSize(parts)).toBe('sm');
  });

  it('prints a long sentence smaller', () => {
    expect(sentenceSize(sentencesOf(decode('I was going to tell you about it last night but you had already gone to bed when I got home.')))).toBe('sm');
  });
});

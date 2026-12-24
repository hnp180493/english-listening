// The HTML of the static lesson pages: the same blocks as the lesson in the app (features/lessons/Blocks.tsx), written
// out as plain HTML that reads without JavaScript. Strings only, no DOM: runs in Node at build time (vite.config.ts
// sitePages) and in site.test.ts.

import { partsOf } from '../components/bigSentenceParts';
import { audioKey } from '../core/audioKey';
import { decode } from '../core/decoder';
import { PHENOMENON_INFO } from '../core/phenomena';
import type { DecodeResult, Phenomenon } from '../core/types';
import type { Lesson, LessonBlock, LessonExample, LessonSection, WordItem } from '../data/lessonTypes';
import { contextSentence, keyOf, parseMark, parseMd, spokenHint, type MdSpan } from '../features/lessons/logic';
import { splitFocus, watchUrl } from '../features/lessons/realClipUrls';
import { RESPELL_TABLE } from '../features/lessons/respellTable';
import { compareTarget, exampleTarget, extraNote, wordTarget, type Plan } from '../features/lessons/sectionModel';
import { JOIN_PHENOMENON, tiedLines, type JoinKind, type TiedPiece } from '../features/lessons/ties';

/** Address of the shipped clip of a (mode, text) relative to public/audio, or null when there is none. */
export type ClipLookup = (key: string) => string | null;

export const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Escaped text with every hyphenated respelling ("tur-ni-doff") kept on one line. */
export const prose = (s: string): string => esc(s).replace(/[A-Za-zəɜ]+(?:-[A-Za-zəɜ]+)+/g, '<span class="nb">$&</span>');

const spans = (list: readonly MdSpan[]): string => list.map((s) => (s.bold ? `<strong>${prose(s.text)}</strong>` : prose(s.text))).join('');

export function md(text: string, className = 'md'): string {
  const body = parseMd(text)
    .map((b) => (b.kind === 'p' ? `<p>${spans(b.spans)}</p>` : `<ul>${b.items.map((i) => `<li>${spans(i)}</li>`).join('')}</ul>`))
    .join('');
  return `<div class="${className}">${body}</div>`;
}

/** The colour class of a sound change; page rules `.c-<type>{--c:…}` come from PHENOMENON_INFO (colorRules). */
const colorClass = (p: Phenomenon | undefined): string => (p ? ` c-${p}` : '');
export const colorRules = (): string =>
  Object.entries(PHENOMENON_INFO)
    .map(([p, info]) => `.c-${p}{--c:${info.color}}`)
    .join('');

const PLAY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/></svg>';

export class Renderer {
  /** Lines that have a play button, and lines whose clip was never made. */
  clips = 0;
  missing = 0;
  private readonly clip: ClipLookup;
  private readonly connected: boolean;

  constructor(clip: ClipLookup, connected: boolean) {
    this.clip = clip;
    this.connected = connected;
  }

  /** ▶ of a line, or an empty cell (so the lines stay in one column) when its clip was never made. */
  private play(plan: Plan | undefined, label: string, word = false): string {
    const src = plan ? this.clip(audioKey(plan.mode ?? 'plain', plan.text)) : null;
    if (!src) {
      this.missing++;
      return word ? '' : '<span class="play-none"></span>';
    }
    this.clips++;
    const icon = word ? `${PLAY_ICON}<span lang="en">${esc(label)}</span>` : PLAY_ICON;
    return `<button type="button" class="${word ? 'play-word' : 'play'}" data-clip="${esc(src)}" aria-label="Nghe: ${esc(label)}">${icon}</button>`;
  }

  private tied(pieces: readonly TiedPiece[], said: boolean): string {
    return pieces
      .map((p) => {
        if (!p.join) return esc(p.text);
        const color = colorClass(JOIN_PHENOMENON[p.join]);
        return said ? `<i class="said-c${color}">${esc(p.text)}</i>` : `<span class="tie${color}">${esc(p.text)}<svg viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><path d="M3 2Q50 38 97 2" vector-effect="non-scaling-stroke"/></svg></span>`;
      })
      .join('');
  }

  /** The written sentence, a line in the colour of the sound change under each group that changes. */
  private written(result: DecodeResult): string {
    const type = new Map(result.annotations.map((a) => [a.id, a.type]));
    return partsOf(result)
      .map((p) => (p.spoken === null ? esc(p.words.join(' ')) : `<span class="group${colorClass(type.get(p.annotationIds[0]))}">${esc(p.words.join(' '))}</span>`))
      .join(' ');
  }

  /** How the sentence is said, the changed groups in their colour. */
  private said(result: DecodeResult): string {
    const type = new Map(result.annotations.map((a) => [a.id, a.type]));
    const quiet = (w: string): string => (/^I(?![a-z])/.test(w) ? w : w.toLowerCase()).replace(/[.!?,;:]+$/, '');
    const line = partsOf(result)
      .map((p) => (p.spoken === null ? esc(p.words.map(quiet).join(' ')) : `<span class="said-c${colorClass(type.get(p.annotationIds[0]))}">${esc(p.spoken)}</span>`))
      .join(' ');
    return `<span class="sr">đọc là </span>${line}`;
  }

  /** What each colour stands for. */
  private legend(rows: readonly (readonly [Phenomenon, string])[]): string {
    if (rows.length === 0) return '';
    return `<ul class="legend">${rows.map(([p, label]) => `<li class="${colorClass(p).trim()}">${esc(label)}</li>`).join('')}</ul>`;
  }

  /** The sound changes that have a line under them in these results. */
  private shownTypes(results: readonly DecodeResult[]): Phenomenon[] {
    const out = new Set<Phenomenon>();
    for (const r of results) {
      const type = new Map(r.annotations.map((a) => [a.id, a.type]));
      for (const p of partsOf(r)) {
        const t = p.spoken === null ? undefined : type.get(p.annotationIds[0]);
        if (t) out.add(t);
      }
    }
    return [...out];
  }

  private exampleLines(ex: LessonExample): { text: string; said: string | null; note: string | null; joins: JoinKind[]; result: DecodeResult | null } {
    if (!this.connected) return { text: esc(ex.text), said: null, note: ex.note ?? null, joins: [], result: null };
    const result = decode(ex.text);
    const tied = tiedLines(ex);
    const changed = keyOf(result.spokenText) !== keyOf(ex.text);
    return {
      text: tied ? this.tied(tied.text, false) : this.written(result),
      said: !changed ? null : tied ? `<span class="sr">đọc là </span>${this.tied(tied.spoken, true)}` : this.said(result),
      note: extraNote(ex.note, result.spokenText),
      joins: tied?.text.flatMap((p) => (p.join ? [p.join] : [])) ?? [],
      result: tied ? null : result,
    };
  }

  private hero(ex: LessonExample): string {
    const l = this.exampleLines(ex);
    const JOIN_LABEL: Record<JoinKind, string> = { link: 'phụ âm nối sang từ sau', glide: 'chèn /w/ hoặc /y/ ở giữa', flap: 'T đọc gần như D' };
    const legend = l.joins.length
      ? this.legend([...new Set(l.joins)].map((k) => [JOIN_PHENOMENON[k], JOIN_LABEL[k]] as const))
      : this.legend(this.shownTypes(l.result ? [l.result] : []).map((p) => [p, PHENOMENON_INFO[p].label] as const));
    return `<div class="hero">${this.play(exampleTarget('', ex, this.connected).fast, ex.text)}<div><p class="hero-en" lang="en">${l.text}</p>${l.said ? `<p class="hero-said" lang="en">${l.said}</p>` : ''}${legend}${l.note ? `<p class="note">${prose(l.note)}</p>` : ''}</div></div>`;
  }

  private example(ex: LessonExample): string {
    const l = this.exampleLines(ex);
    return `<li class="line">${this.play(exampleTarget('', ex, this.connected).fast, ex.text)}<div><p class="en" lang="en">${l.text}</p>${l.said ? `<p class="said" lang="en">${l.said}</p>` : ''}${l.note ? `<p class="note">${prose(l.note)}</p>` : ''}</div></li>`;
  }

  private examples(block: Extract<LessonBlock, { type: 'examples' }>): string {
    const items = block.items.filter((i) => !i.hero);
    if (items.length === 0) return '';
    const types = this.connected ? this.shownTypes(items.filter((i) => !tiedLines(i)).map((i) => decode(i.text))) : [];
    // one colour is the lesson's own subject: only a mix needs a key
    const legend = types.length > 1 ? this.legend(types.map((p) => [p, PHENOMENON_INFO[p].label] as const)) : '';
    return `<div class="block">${block.title ? `<h3>${prose(block.title)}</h3>` : ''}<ul class="lines">${items.map((i) => this.example(i)).join('')}</ul>${legend}</div>`;
  }

  private compare(block: Extract<LessonBlock, { type: 'compare' }>): string {
    const target = compareTarget('', block, this.connected);
    const result = decode(block.say ?? block.natural);
    const same = keyOf(block.clear) === keyOf(block.natural);
    const hint = this.connected && spokenHint(block.natural, result.spokenText) ? this.said(result) : null;
    const line = (label: string, plan: Plan | undefined, name: string, text: string, said: string | null) =>
      `<li class="line">${this.play(plan, `${name}, ${label.toLowerCase()}`)}<div><p class="lab">${label}</p><p class="en" lang="en">${text}</p>${said ? `<p class="said" lang="en">${said}</p>` : ''}</div></li>`;
    return `<div class="block"><ul class="lines">${line('Từng từ', target.careful, block.clear, esc(block.clear), null)}${line('Tự nhiên', target.fast, block.natural, same && hint ? hint : esc(block.natural), same ? null : hint)}</ul><p class="note">${prose(block.note)}</p></div>`;
  }

  private word(item: WordItem): string {
    const marked = (parseMark(item.word, item.mark) ?? [{ text: item.word, kind: 'plain' as const }])
      .map((p) => (p.kind === 'mark' ? `<mark>${esc(p.text)}</mark>` : p.kind === 'silent' ? `<s>${esc(p.text)}</s>` : esc(p.text)))
      .join('');
    const sentence = contextSentence(item.word, item.say);
    const note = [sentence ? `<span lang="en">“${esc(sentence)}”</span>` : '', item.note ? prose(item.note) : ''].filter(Boolean).join(' ');
    return (
      `<li class="line word">${this.play(wordTarget('', item).fast, sentence ?? item.word)}<div>` +
      `<p class="en" lang="en">${marked}</p>` +
      `<p class="said"><span class="lab">đọc</span> <span class="nb" lang="en">${esc(item.sound)}</span>${item.ipa ? ` <span class="ipa">${esc(item.ipa)}</span>` : ''}</p>` +
      (note ? `<p class="note">${note}</p>` : '') +
      (item.why ? `<details class="why"><summary>Vì sao?</summary>${md(item.why)}</details>` : '') +
      '</div></li>'
    );
  }

  private real(block: Extract<LessonBlock, { type: 'real' }>): string {
    const rows = block.clips.map((c) => {
      const f = splitFocus(c.text, c.focus);
      return `<li class="real"><p class="en" lang="en">“${esc(f.before)}<b>${esc(f.match)}</b>${esc(f.after)}”</p><p class="note"><span lang="en">${esc(c.focus)}</span>: ${prose(c.note)}</p><p class="note"><a href="${esc(watchUrl(c))}" rel="noopener">Nghe đoạn này trên YouTube</a> · ${esc(c.source)}</p></li>`;
    });
    return `<div class="block"><ul class="lines">${rows.join('')}</ul></div>`;
  }

  private block(b: LessonBlock): string {
    switch (b.type) {
      case 'text':
        return md(b.md);
      case 'tip':
        return md(b.md, 'md tip');
      case 'rule':
        return `<div class="block"><h3>${prose(b.title)}</h3>${md(b.body)}</div>`;
      case 'story': {
        const words = (b.words ?? []).map((w) => this.play({ text: w }, w, true)).join('');
        return `<div class="block"><h3>${prose(b.title)}</h3>${md(b.md)}${words ? `<div class="story-words">${words}</div>` : ''}</div>`;
      }
      case 'examples':
        return this.examples(b);
      case 'compare':
        return this.compare(b);
      case 'words':
        return `<div class="block">${b.title ? `<h3>${prose(b.title)}</h3>` : ''}<ul class="lines">${b.items.map((i) => this.word(i)).join('')}</ul></div>`;
      case 'real':
        return this.real(b);
    }
  }

  /**
   * A section: its big phrase, then what is read beside what is heard. The order of the lesson never changes: a text
   * and the lists right after it share a row on a wide window and follow each other on a phone.
   */
  section(s: LessonSection): string {
    const isList = (b: LessonBlock) => b.type === 'examples' || b.type === 'words' || b.type === 'compare' || b.type === 'real';
    const hero = s.blocks.flatMap((b) => (b.type === 'examples' ? b.items : [])).find((i) => i.hero);
    const rows: { read: string[]; heard: string[] }[] = [];
    // the big phrase opens the first row, on the side of what is read (as in the app)
    if (hero) rows.push({ read: [this.hero(hero)], heard: [] });
    for (const b of s.blocks) {
      const html = this.block(b);
      if (!html) continue;
      let row = rows[rows.length - 1];
      if (!row || (!isList(b) && row.heard.length > 0)) rows.push((row = { read: [], heard: [] }));
      (isList(b) ? row.heard : row.read).push(html);
    }
    const body = rows.map(({ read, heard }) =>
      read.length && heard.length ? `<div class="row two"><div>${read.join('')}</div><div>${heard.join('')}</div></div>` : `<div class="row ${read.length ? 'read' : 'heard'}">${[...read, ...heard].join('')}</div>`,
    );
    return `<section><h2>${prose(s.title)}</h2>${body.join('')}</section>`;
  }
}

/** The key to the "đọc …" words of a word table. */
export function respellKey(): string {
  const rows = RESPELL_TABLE.map(([spell, ipa, ex]) => `<div><dt lang="en">${esc(spell)}</dt><dd><span class="ipa">${esc(ipa)}</span> <span lang="en">${esc(ex)}</span></dd></div>`).join('');
  return `<details class="how"><summary>Đọc phần sau chữ “đọc” thế nào?</summary><p>Đó là cách đọc viết lại bằng chữ cái, mỗi âm luôn viết một kiểu. <b>CHỮ IN HOA</b> là âm tiết được nhấn: <span class="nb">HOH-ping</span> = <span class="ipa">/ˈhoʊpɪŋ/</span>. Chữ mờ có gạch ngang là chữ câm.</p><dl>${rows}</dl></details>`;
}

/** The lesson without what only makes sense inside the app, and with its words about the app's buttons replaced. */
export function adaptLesson(lesson: Lesson, drop: readonly string[] = [], rewrites: readonly (readonly [string, string])[] = []): Lesson {
  const titles = new Set(lesson.sections.map((s) => s.title));
  for (const t of drop) if (!titles.has(t)) throw new Error(`src/site: bài ${lesson.id} không còn phần "${t}"`);
  let json = JSON.stringify(lesson.sections.filter((s) => !drop.includes(s.title)));
  for (const [from, to] of rewrites) {
    const a = JSON.stringify(from).slice(1, -1);
    if (!json.includes(a)) throw new Error(`src/site: bài ${lesson.id} không còn câu "${from}"`);
    json = json.replace(a, () => JSON.stringify(to).slice(1, -1));
  }
  return { ...lesson, sections: JSON.parse(json) as LessonSection[] };
}

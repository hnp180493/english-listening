// The big sentence and the rows under it, called as React does (rendered on the server: no DOM here): what is printed,
// what a tap does first, how fast it speaks.
import { createElement, isValidElement, type ReactElement } from 'react';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { decode } from '../core/decoder';
import BigSentence, { type BigSentenceProps } from './BigSentence';
import SoundNotes from './SoundNotes';
import SpokenSentence from './SpokenSentence';

const H = vi.hoisted(() => ({ rate: 1, log: [] as string[], spoken: [] as (number | undefined)[], rows: [] as (number | undefined)[] }));
vi.mock('../core/settings', async (orig) => {
  const real = await orig<typeof import('../core/settings')>();
  const get = () => ({ ...real.getSettings(), rate: H.rate });
  return { ...real, getSettings: get, useSettings: get };
});
vi.mock('../core/tts', async (orig) => ({
  ...(await orig<object>()),
  speak: (_: string, o: { rate?: number }) => {
    H.log.push('speak');
    H.spoken.push(o.rate);
    return Promise.resolve();
  },
}));
vi.mock('./PlayButton', () => ({
  default: (p: { mode?: string; rate?: number }) => {
    if (p.mode === 'connected') H.rows.push(p.rate);
    return null;
  },
}));

type El = ReactElement<Record<string, unknown>>;
const elements = (n: unknown): El[] => (Array.isArray(n) ? n.flatMap(elements) : isValidElement(n) ? [n as El, ...elements((n as El).props.children)] : []);

/** The buttons of a component that calls no other component of its own. */
function buttonsOf<P>(component: (p: P) => unknown, props: P): El[] {
  let found: El[] = [];
  const Probe = () => {
    found = elements(component(props)).filter((e) => e.type === 'button');
    return null;
  };
  renderToString(createElement(Probe));
  return found;
}
const text = (html: string) => html.replace(/<span class="say-s".*?<\/span>/g, '').replace(/<span class="sr-only">.*?<\/span>/g, '').replace(/<!-- -->|<[^>]+>/g, '');
const tap = (b: El) => (b.props.onClick as () => void)();

beforeEach(() => {
  H.rate = 1;
  H.log = [];
  H.spoken = [];
  H.rows = [];
});

describe('BigSentence', () => {
  it('prints hyphens, times and prices as they are written', () => {
    for (const s of ['We left at 7:30 because of it.', 'A well-known actor wore a T-shirt.', 'It was $1,000 at 9 a.m. on Monday.']) {
      expect(text(renderToString(createElement(BigSentence, { result: decode(s) })))).toBe(s);
    }
  });

  it('a tap stops the page first, then speaks: on a word that changes and on one that does not', () => {
    const props: BigSentenceProps = { result: decode('My brother picked it up.'), onPlay: () => H.log.push('stop'), onPick: () => H.log.push('pick') };
    const buttons = buttonsOf(BigSentence, props);
    expect(buttons.length).toBeGreaterThan(2);
    for (const b of buttons) {
      H.log = [];
      tap(b);
      expect(H.log.filter((x) => x !== 'pick')).toEqual(['stop', 'speak']);
    }
  });
});

describe('a piece of the sentence follows "Tốc độ đọc"', () => {
  const result = decode('Turn it off last night.');
  const heard = (rate: number) => {
    H.rate = rate;
    H.spoken = [];
    H.rows = [];
    tap(buttonsOf(BigSentence, { result })[0]);
    tap(buttonsOf(SpokenSentence, { result })[0]);
    renderToString(createElement(SoundNotes, { notes: result.annotations, segments: result.segments, openId: null, onOpen: () => {} }));
    return { spoken: H.spoken, rows: [...new Set(H.rows)] };
  };
  it('at the normal speed it is said as before', () => {
    expect(heard(1)).toEqual({ spoken: [0.9, 0.9], rows: [0.85] });
  });
  it('a learner who slowed the voice down never gets a piece faster than the sentence', () => {
    const slow = heard(0.6);
    for (const r of [...slow.spoken, ...slow.rows]) expect(r).toBeLessThanOrEqual(0.6);
    expect(slow.rows.length).toBe(1);
  });
});

describe('the sentence of the decoder page', () => {
  it.each([
    ['Rock & roll is not dead.', 'Rock & roll is not dead.'],
    ['Only 50 % of them came.', 'Only 50 % of them came.'],
  ])('%s: every sign that is said is printed', (text, printed) => {
    const html = renderToString(createElement(SpokenSentence, { result: decode(text) }));
    const rows = [...html.matchAll(/class="ss-written"[^>]*>([^<]*)</g)].map((m) => m[1].replace(/&amp;/g, '&'));
    expect(rows.join(' ')).toBe(printed);
  });
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const nodeModule = (name: string): Promise<any> => import(/* @vite-ignore */ name);
const { readFileSync } = await nodeModule('node:fs');
import { describe, expect, it } from 'vitest';
import { THEME_COLOR } from './core/theme';

// The app's colours (index.css :root): what is read on each ground can be read (WCAG 4.5:1), light and dark. The game
// has its own (features/town/skin/skin.test.ts).

const css = (readFileSync(new URL('./index.css', import.meta.url), 'utf8') as string).replace(/\r\n/g, '\n').replace(/\/\*[\s\S]*?\*\//g, '');
const root = css.slice(css.indexOf(':root {'), css.indexOf('\n}', css.indexOf(':root {')));
const raw = Object.fromEntries([...root.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));

type Rgb = [number, number, number];
function rgb(name: string, dark: boolean): Rgb {
  const v = raw[name];
  const pair = /^light-dark\((#[0-9a-f]{6}),\s*(#[0-9a-f]{6})\)$/i.exec(v ?? '');
  const h = pair ? pair[dark ? 2 : 1] : /^#[0-9a-f]{6}$/i.test(v ?? '') ? v : null;
  if (!h) throw new Error(`${name}: not a plain colour (${v})`);
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
}
const light = (c: Rgb) => {
  const [r, g, b] = c.map((n) => n / 255).map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: Rgb, b: Rgb) => {
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const below = (min: number, pairs: readonly (readonly [string, string])[]) =>
  [false, true].flatMap((dark) => pairs.map(([ink, ground]) => ({ ink, ground, dark, r: ratio(rgb(ink, dark), rgb(ground, dark)) })))
    .filter((p) => p.r < min)
    .map((p) => `${p.ink} on ${p.ground} (${p.dark ? 'dark' : 'light'}) ${p.r.toFixed(2)}`);

const GROUNDS = ['--bg', '--surface', '--surface-raised', '--surface-2', '--key'] as const;
const PH = Object.keys(raw).filter((k) => k.startsWith('--ph-'));

describe('the colours of the app', () => {
  it('words can be read on every ground', () => {
    const inks = ['--text', '--text-muted', '--text-subtle', '--accent', '--accent-hover', '--ok', '--bad', '--warn'];
    expect(below(4.5, GROUNDS.flatMap((g) => inks.map((i) => [i, g] as const)))).toEqual([]);
  });

  it('so can the eight sound changes, on the page, in a card and on a key', () => {
    expect(PH).toHaveLength(8);
    expect(below(4.5, GROUNDS.flatMap((g) => PH.map((i) => [i, g] as const)))).toEqual([]);
  });

  it('and what is written on the next-step button, a chosen item, a status fill', () => {
    expect(below(4.5, [['--go-ink', '--go'], ['--go-ink', '--go-2'], ['--go-ink', '--go-hover'], ['--go-ink', '--go-hover-2'], ['--accent-contrast', '--accent'], ['--accent', '--accent-soft'], ['--ok', '--ok-bg'], ['--bad', '--bad-bg'], ['--warn', '--warn-bg'], ['--text', '--surface-3'], ['--text', '--key-hover'], ['--text', '--seg-on']])).toEqual([]);
  });

  it('the outline of a field or a choice, the focus ring and the next-step button can be seen (3:1)', () => {
    expect(below(3, [['--border-strong', '--bg'], ['--border-strong', '--surface'], ['--focus-ring-color', '--bg'], ['--focus-ring-color', '--surface']])).toEqual([]);
    expect(ratio(rgb('--go-edge', false), rgb('--bg', false))).toBeGreaterThanOrEqual(3); // honey on paper: its edge
    for (const g of ['--bg', '--surface']) for (const f of ['--go', '--go-2']) expect(ratio(rgb(f, true), rgb(g, true))).toBeGreaterThanOrEqual(3);
  });

  it('the browser’s own bar has the colour of the page', () => {
    const hex = (dark: boolean) => '#' + rgb('--bg', dark).map((n) => n.toString(16).padStart(2, '0')).join('');
    expect(THEME_COLOR).toEqual({ light: hex(false), dark: hex(true) });
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8') as string;
    expect(html).toContain(`content="${THEME_COLOR.light}"`);
    expect(html).toContain(`'${THEME_COLOR.dark}' : '${THEME_COLOR.light}'`);
  });
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const nodeModule = (name: string): Promise<any> => import(/* @vite-ignore */ name);
const { readFileSync } = await nodeModule('node:fs');
import { describe, expect, it } from 'vitest';
import { PORTRAIT_SHEETS } from '../portraitFiles';
import { personColor } from './person';

// The game's colours (skin.css): what is read on each ground can be read (WCAG 4.5:1), in the town and in Westbay.

const css = (readFileSync(new URL('./skin.css', import.meta.url), 'utf8') as string).replace(/\r\n/g, '\n').replace(/\/\*[\s\S]*?\*\//g, '');

/** The tokens of the first rule whose selector starts so. */
function tokens(selector: string): Record<string, string> {
  const at = css.indexOf(selector);
  expect(at, selector).toBeGreaterThanOrEqual(0);
  const body = css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at));
  return Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}
const town = tokens('.town-page .town-stage {');
const bay = { ...town, ...tokens('.town-page.is-bay .town-stage {') };
const paperOver = tokens('.town-page .town-stage\n  :is(');

type Rgb = [number, number, number];
function rgb(value: string, all: Record<string, string>): Rgb {
  const v = /^var\((--[\w-]+)\)$/.exec(value);
  if (v) return rgb(all[v[1]], all);
  const h = /^#([0-9a-f]{6})$/i.exec(value);
  if (!h) throw new Error('not a colour: ' + value);
  return [0, 2, 4].map((i) => parseInt(h[1].slice(i, i + 2), 16)) as Rgb;
}
const light = (c: Rgb) => {
  const [r, g, b] = c.map((n) => n / 255).map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: Rgb, b: Rgb) => {
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
/** The pairs that cannot be read, as "ink on ground ratio". */
function unreadable(all: Record<string, string>, pairs: readonly (readonly [string, string])[]): string[] {
  return pairs.map(([ink, ground]) => ({ ink, ground, r: ratio(rgb(all[ink], all), rgb(all[ground], all)) })).filter((p) => p.r < 4.5).map((p) => `${p.ink} on ${p.ground} ${p.r.toFixed(2)}`);
}

const GROUNDS = ['--surface', '--surface-2'] as const;
const INKS = ['--text', '--text-muted', '--text-subtle', '--accent', '--ok', '--bad', '--warn'] as const;
const PLAIN = [...GROUNDS.flatMap((g) => INKS.map((i) => [i, g] as const)), ['--text', '--surface-3'], ['--ok', '--ok-bg'], ['--bad', '--bad-bg'], ['--warn', '--warn-bg'], ['--accent', '--accent-soft']] as const;

describe('the colours of the game', () => {
  for (const [name, all] of [['the town', town], ['Westbay', bay]] as const) {
    it(`${name}: what is written on its boxes can be read`, () => {
      expect(unreadable(all, PLAIN)).toEqual([]);
    });
    it(`${name}: and on the paper cards`, () => {
      expect(unreadable({ ...all, ...paperOver }, PLAIN)).toEqual([]);
    });
    it(`${name}: and on the coloured buttons, answers and tiles`, () => {
      const white = ['--game-right', '--game-wrong', '--game-badge', '--game-clay', '--game-plum', '--game-sea', '--game-leaf', '--game-cafe'].map((g) => ['--game-white', g] as const);
      expect(unreadable(all, [...white, ['--game-honey-ink', '--game-honey'], ['--game-honey-ink', '--game-honey-2'], ['--game-ink', '--game-cream']])).toEqual([]);
    });
  }

  it('nobody has a colour their own name cannot be read on (the plate: color-mix 16% of it into #2a1712)', () => {
    const mix = (c: Rgb): Rgb => c.map((n, i) => n * 0.16 + [0x2a, 0x17, 0x12][i] * 0.84) as Rgb;
    const bad = Object.keys(PORTRAIT_SHEETS).filter((id) => {
      const c = personColor(id);
      return c && ratio(mix(rgb(c, {})), rgb(c, {})) < 4.5;
    });
    expect(bad).toEqual([]);
  });
});

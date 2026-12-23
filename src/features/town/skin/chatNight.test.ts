// eslint-disable-next-line @typescript-eslint/no-explicit-any
const nodeModule = (name: string): Promise<any> => import(/* @vite-ignore */ name);
const { readFileSync } = await nodeModule('node:fs');
import { describe, expect, it } from 'vitest';

// The chat's colours in the dark theme (chatNight.css): the app's own (src/index.css), none left of the game's, and what is
// written on them can be read.

const read = (file: string) => (readFileSync(new URL(file, import.meta.url), 'utf8') as string).replace(/\r\n/g, '\n').replace(/\/\*[\s\S]*?\*\//g, '');
const tokens = (body: string): Record<string, string> => Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
/** The tokens of the first rule that starts so. */
const rule = (css: string, start: string) => {
  const at = css.indexOf(start);
  expect(at, start).toBeGreaterThanOrEqual(0);
  return tokens(css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at)));
};
const css = read('./chatNight.css');
const app = rule(read('../../../index.css'), ':root {');
const sheets = [...css.matchAll(/\.is-chat \{([^}]*)\}/g)].map((m) => tokens(m[1]));

/** Every colour of a token of the app in the dark theme (a gradient has more than one). */
function dark(name: string): string[] {
  const VALUE = '(?:[^(),]|[\\w-]+\\([^()]*\\))+';
  const value = (app[name] ?? '').replace(new RegExp(`light-dark\\(${VALUE},\\s*(${VALUE})\\)`, 'g'), '$1');
  return [...(value.match(/#[0-9a-f]{6}\b/gi) ?? []), ...[...value.matchAll(/var\((--[\w-]+)\)/g)].flatMap((m) => dark(m[1]))];
}
const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe('the chat in the dark theme', () => {
  it('is the same whether dark was chosen or is the machine\'s', () => {
    expect(sheets).toHaveLength(2);
    expect(sheets[0]).toEqual(sheets[1]);
  });

  it('has no colour of its own, and takes back every one the game sets on its stage', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
    const aliases = rule(css, ':root {');
    const set = Object.entries(rule(read('./skin.css'), '.town-page .town-stage {'))
      .filter(([name, value]) => !/^--(game-|who$|radius|shadow)/.test(name) && value !== 'none')
      .map(([name]) => name);
    expect(set.length).toBeGreaterThan(20);
    for (const name of set) {
      const alias = name.replace('--', '--app-');
      expect(aliases[alias], alias).toBe(`var(${name})`);
      expect(sheets[0][name], name).toBe(`var(${alias})`);
    }
  });

  it('can be read', () => {
    const primary = app['--go'] ? [['--go-ink', '--go'], ['--go-ink', '--go-hover']] : [['--on-gradient', '--accent-gradient'], ['--on-gradient', '--accent-gradient-hover']];
    const pairs = [
      ...['--text', '--text-muted', '--text-subtle', '--accent', '--ok', '--bad', '--warn', '--suggest'].flatMap((ink) => ['--surface', '--surface-2'].map((ground) => [ink, ground])),
      ['--text', '--accent-soft'],
      ['--text', '--surface-3'],
      ['--accent', '--accent-soft'],
      ['--ok', '--ok-bg'],
      ['--bad', '--bad-bg'],
      ['--warn', '--warn-bg'],
      ...primary,
    ];
    const low = pairs.flatMap(([ink, ground]) => {
      expect(dark(ink).length, ink).toBeGreaterThan(0);
      expect(dark(ground).length, ground).toBeGreaterThan(0);
      return dark(ink).flatMap((a) => dark(ground).filter((b) => ratio(a, b) < 4.5).map((b) => `${ink} on ${ground} ${ratio(a, b).toFixed(2)}`));
    });
    expect(low).toEqual([]);
  });
});

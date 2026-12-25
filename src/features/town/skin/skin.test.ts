// eslint-disable-next-line @typescript-eslint/no-explicit-any
const nodeModule = (name: string): Promise<any> => import(/* @vite-ignore */ name);
const { readdirSync, readFileSync } = await nodeModule('node:fs');
import { describe, expect, it } from 'vitest';
import { PORTRAIT_SHEETS } from '../portraitFiles';
import { personColor } from './person';

// The game's colours (skin.css): what is read on each ground can be read (WCAG 4.5:1), in the town and in Westbay.

const read = (file: string) => (readFileSync(new URL(file, import.meta.url), 'utf8') as string).replace(/\r\n/g, '\n').replace(/\/\*[\s\S]*?\*\//g, '');
const css = read('./skin.css');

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
const SOUNDS = ['linking', 'elision', 'assimilation', 'weak', 'flap', 'reduction', 'h', 'contraction'].map((k) => `--ph-${k}`);
const INKS = ['--text', '--text-muted', '--text-subtle', '--accent', '--ok', '--bad', '--warn', '--suggest', ...SOUNDS];
const PLAIN = [...GROUNDS.flatMap((g) => INKS.map((i) => [i, g] as const)), ['--text', '--surface-3'], ['--ok', '--ok-bg'], ['--bad', '--bad-bg'], ['--warn', '--warn-bg'], ['--accent', '--accent-soft']] as const;

// a drawn portrait is one square cell of a sheet: a frame that is not square (Sổ tay's cards) must cut it, never pull the
// face wide (owner, 2026-12-24: "sao avatar nhân vật nó bị bè dữ vầy?")
describe('a portrait in a frame that is not square', () => {
  it('keeps its picture square, as wide as the frame', () => {
    const base = read('../town.css');
    for (const part of ['.town-portrait-sheet {', '.town-portrait-canvas {']) {
      const rule = base.slice(base.indexOf('\n' + part), base.indexOf('}', base.indexOf('\n' + part)));
      expect(rule, part).toMatch(/width: 100%;/);
      expect(rule, part).toMatch(/aspect-ratio: 1;/);
      expect(rule, part).not.toMatch(/inset: 0|height: 100%/);
    }
  });
});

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

  // light-dark() follows an inner colour scheme on the dev server only: the build settles it once, on <html>
  it('sets every colour again that the app has one of for each theme, on the boxes and on the paper', () => {
    const app = read('../../../index.css');
    const two = [...app.slice(app.indexOf(':root {'), app.indexOf('\n}', app.indexOf(':root {'))).matchAll(/(--[\w-]+):[^;]*light-dark\(/g)].map((m) => m[1]);
    const used = ['../', '../../chat/', '../../../components/'].flatMap((dir) =>
      (readdirSync(new URL(dir, import.meta.url), { recursive: true }) as string[]).filter((f) => /\.(css|tsx?)$/.test(f) && !/\.test\.|^session/.test(f)).map((f) => read(dir + f.replace(/\\/g, '/'))),
    ).join('\n') + read('../../../core/phenomena.ts');
    const need = two.filter((t) => used.includes(`var(${t})`));
    expect(need).toEqual(expect.arrayContaining(SOUNDS));
    expect(need.filter((t) => !(t in town))).toEqual([]);
    // the same on both: the shade behind a window, and what is honey everywhere in the game
    const same = ['--overlay', '--focus-ring', '--focus-ring-color', '--accent-contrast', '--on-gradient', '--go', '--go-hover', '--go-ink', '--go-edge'];
    expect(need.filter((t) => !(t in paperOver) && !same.includes(t))).toEqual([]);
  });

  it('nobody has a colour their own name cannot be read on (the plate: color-mix 16% of it into #2a1712)', () => {
    const mix = (c: Rgb): Rgb => c.map((n, i) => n * 0.16 + [0x2a, 0x17, 0x12][i] * 0.84) as Rgb;
    const bad = Object.keys(PORTRAIT_SHEETS).filter((id) => {
      const c = personColor(id);
      return c && ratio(mix(rgb(c, {})), rgb(c, {})) < 4.5;
    });
    expect(bad).toEqual([]);
  });
});

/** What the rule of exactly this selector (or a list with it in) says of `prop`, the last such rule of `sheet`; '' = nothing. */
function said(sheet: string, selector: string, prop: string): string {
  let out = '';
  for (const m of sheet.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!m[1].split(/,\s*(?![^()]*\))/).some((s) => s.trim() === selector)) continue;
    for (const d of m[2].split(';')) if (d.slice(0, d.indexOf(':')).trim() === prop) out = d.slice(d.indexOf(':') + 1).trim();
  }
  return out;
}

describe('the fields and the answers of the game', () => {
  it('a hint in a field and the arrow of a list can be read on the cream, and the arrow is not painted away', () => {
    expect(ratio(rgb('var(--game-ink-2)', town), rgb('var(--game-paper)', town))).toBeGreaterThanOrEqual(4.5);
    for (const field of ['.town-stage .input', '.town-stage .select']) {
      expect(said(css, field, '--text-subtle')).toBe('var(--game-ink-2)');
      expect(said(css, field, '--text-muted')).toBe('var(--game-ink-2)');
      expect(said(css, field, 'background-color')).toBe('var(--game-paper)');
      expect(said(css, field, 'background')).toBe('');
    }
  });
  it('a typed answer once checked is written in the ink of its new ground', () => {
    const page = read('../town.css');
    for (const [mark, ground] of [['is-ok', '--ok-bg'], ['is-bad', '--bad-bg']]) {
      expect(said(page, `.input.town-type-input.${mark}`, 'background')).toBe(`var(${ground})`);
      expect(said(page, `.input.town-type-input.${mark}`, 'color')).toBe('var(--text)');
      for (const all of [town, bay, { ...town, ...paperOver }]) expect(unreadable(all, [['--text', ground]])).toEqual([]);
    }
  });
  it('the hover look never takes the mark off the answer picked (a tap leaves the hover on)', () => {
    for (const sheet of [css, read('../town.css')]) {
      const hovers = [...sheet.matchAll(/[^{}]*\.town-reply[^{}]*:hover[^{}]*(?=\{)/g)].map((m) => m[0].trim());
      expect(hovers.length).toBeGreaterThan(0);
      expect(hovers.filter((h) => !h.includes(":not([aria-pressed='true'])"))).toEqual([]);
    }
  });
});

describe('the foot of the stage: nothing to press lies under something else', () => {
  const phone = css.slice(css.indexOf('@media (max-width: 720px)', css.indexOf('.town-ride-shout')), css.indexOf('@media (max-width: 599px)', css.indexOf('.town-ride-shout')));
  // (the phone's own rules come last in the sheet: only what stands before them)
  const wide = css.slice(0, css.indexOf(phone));
  const [big, small] = [wide, phone].map((sheet) => Object.fromEntries(['--game-foot', '--town-hud-pad', '--town-hud-row'].map((t) => [t, said(sheet, '.town-page .town-stage', t)])));
  /** `bottom` in px from the foot of the stage, or `prop` from its own edge (a sum of lengths). */
  const at = (sheet: string, selector: string, all: Record<string, string>, prop = 'bottom') => {
    const v = said(sheet, selector, prop).replace(/var\((--[\w-]+)\)/g, (_, n: string) => all[n] ?? n);
    expect(v, selector).toMatch(/^(calc\()?\d+px( \+ \d+px)*\)?$/);
    return [...v.matchAll(/(\d+)px/g)].reduce((sum, m) => sum + Number(m[1]), 0);
  };
  const PILL = 46;

  it('a wide screen: the vehicle\'s radio stands over the ride button, both over the dock, the shout over them', () => {
    const ride = at(wide, '.town-page .town-ride', big);
    // the dock: 18px from the foot, 86px high at most
    expect(ride).toBeGreaterThanOrEqual(104);
    const radio = at(wide, '.town-page .town-carradio', big);
    expect(radio).toBeGreaterThanOrEqual(ride + PILL);
    expect(at(wide, '.town-page .town-ride-shout', big)).toBeGreaterThanOrEqual(radio + PILL);
  });

  it('a phone: the main button, the ride, the radio and the shout each have their own row', () => {
    const rows = ['prompt', 'ride', 'carradio', 'ride-shout'].map((c) => at(phone, `.town-page .town-${c}`, small));
    expect(rows[1]).toBeGreaterThanOrEqual(rows[0] + 56);
    expect(rows[2]).toBeGreaterThanOrEqual(rows[1] + 44);
    expect(rows[3]).toBeGreaterThanOrEqual(rows[2] + 44);
  });

  it('a phone: the card at the foot (welcome, job strip) stands over the main button, else over the ride and the radio', () => {
    const card = (when: string, not = '') => at(phone, `.town-page .town-stage${when} .town-welcome${not}`, small);
    expect(card(':has(.town-prompt)')).toBeGreaterThanOrEqual(at(phone, '.town-page .town-prompt', small) + 56);
    const free = ':not(:has(.town-prompt)):has(.town-ride)';
    const ride = at(phone, '.town-page .town-stage:has(.town-welcome) .town-ride', small);
    const radio = at(phone, '.town-page .town-stage:has(.town-welcome) .town-carradio', small);
    // over the dock (14px from the foot, 81px high)
    expect(ride).toBeGreaterThanOrEqual(95);
    expect(radio).toBeGreaterThanOrEqual(ride + 44);
    expect(card(free, ':not(.job-junction)')).toBeGreaterThanOrEqual(ride + 44);
    expect(card(`${free}:has(.town-ride-pair, .town-carradio)`, ':not(.job-junction)')).toBeGreaterThanOrEqual(radio + 44);
    // a job's strip keeps that row with no vehicle in reach: walking past one does not move it (a stage of 448px or more)
    const rest = said(phone, '.town-page .town-stage:not(:has(.town-prompt)) .job-strip:not(.job-junction)', 'bottom');
    expect(rest).toBe('clamp(calc(var(--game-foot) + 26px), calc(100% - 290px), calc(var(--game-foot) + 66px))');
    expect(card(free, ':not(.job-junction)')).toBe(at(phone, '.town-page .town-stage:has(.town-welcome) .town-carradio', small));
    // with a main button, or an answer to pick in the card, the ride's row waits
    expect(said(phone, '.town-page .town-stage:has(.town-welcome):has(.town-prompt) :is(.town-ride, .town-carradio)', 'display')).toBe('none');
    expect(said(phone, '.town-page .town-stage:has(.job-junction) :is(.town-ride, .town-carradio)', 'display')).toBe('none');
  });

  it('a phone: what the learner\'s character says in a job stands over the strip', () => {
    // a listening strip (108px) on its resting row, level with the radio's
    expect(at(phone, '.town-page .job-mine', small)).toBeGreaterThanOrEqual(at(phone, '.town-page .town-stage:has(.town-welcome) .town-carradio', small) + 108);
    expect(Number(said(phone, '.town-page .job-mine', 'z-index'))).toBeGreaterThanOrEqual(Number(said(css, '.town-page .town-welcome', 'z-index')));
  });

  it('a phone: the phone button, the heat under it and the scanner beside the heat are clear of each other', () => {
    const top = (sel: string) => at(phone, sel, small, 'top');
    const button = top('.town-page .phone-button');
    // (pills of 44px)
    expect(top('.town-page .job-heat')).toBeGreaterThanOrEqual(button + 44);
    expect(at(phone, '.town-page .town-stage:has(.job-heat) .str-scanner', small, 'right')).toBeGreaterThanOrEqual(at(phone, '.town-page .job-heat', small, 'right') + 60);
    // (opened, it is no wider than anywhere else)
    expect(said(phone, '.town-page .town-stage:has(.job-heat) .str-scanner', 'max-width')).toContain('min(360px,');
  });

  it('a wide screen: the phone button under the row at the top, the heat under it, the scanner beside them', () => {
    const from = (sel: string, prop: string) => at(wide, sel, big, prop);
    const row = said(wide, '.town-page .town-stage', '--town-hud-row');
    const button = from('.town-page .phone-button', 'top');
    // (46px pills with an edge of 4px)
    expect(button).toBeGreaterThanOrEqual(parseInt(big['--town-hud-pad'], 10) + parseInt(row, 10));
    expect(from('.town-page .job-heat', 'top')).toBeGreaterThanOrEqual(button + 50);
    expect(from('.town-page .str-scanner', 'right')).toBeGreaterThanOrEqual(from('.town-page .phone-button', 'right') + 46);
    expect(from('.town-page .town-stage:has(.job-heat) .str-scanner', 'right')).toBeGreaterThanOrEqual(from('.town-page .job-heat', 'right') + 76);
  });

  it('full screen under a notch: whatever hangs from the top moves down with the HUD', () => {
    const page = read('../town.css');
    const rule = page.slice(0, page.indexOf('margin: var(--town-safe-t) var(--town-safe-r) 0 var(--town-safe-l);'));
    const moved = rule.slice(rule.lastIndexOf('}') + 1);
    for (const c of ['town-hud', 'town-quest', 'phone-button', 'job-heat', 'str-scanner']) expect(moved, c).toContain(`.town-stage.is-full .${c},`);
    expect(said(page, '.town-stage.is-full .str-fight', 'margin-top')).toBe('var(--town-safe-t)');
  });

  it('full screen under a notch: a chat goes under it whole, and no other sheet is pushed past the edge by it', () => {
    const chat = read('../../chat/chat.css');
    // (kept off the notch once, by its padding: not by the margin of every other sheet as well, owner 2026-12-24)
    for (const sheet of ['is-chat', 'is-wide']) {
      const at = chat.indexOf('inset: 0;', chat.indexOf(`.town-stage .town-build.town-activity-sheet.${sheet}`));
      const rule = chat.slice(at, chat.indexOf('}', at));
      expect(rule, sheet).toContain('margin: 0;');
      expect(rule, sheet).toContain('padding: var(--town-safe-t, 0px) var(--town-safe-r, 0px) var(--town-safe-b, 0px) var(--town-safe-l, 0px);');
    }
    const tall = [...read('./skin.css').matchAll(/\.town-build[^{}]*\{[^}]*?max-height: (calc\(100% - [^;]+);/g)].map((m) => m[1]);
    expect(tall.length).toBeGreaterThanOrEqual(3);
    for (const h of tall) expect(h).toMatch(/--town-safe-t.*--town-safe-b/);
  });
});

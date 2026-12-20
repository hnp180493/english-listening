// eslint-disable-next-line @typescript-eslint/no-explicit-any
const nodeModule = (name: string): Promise<any> => import(/* @vite-ignore */ name);
const { readFileSync, readdirSync, statSync } = await nodeModule('node:fs');
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import OptionKey from './OptionKey';

const html = (n: number): string => renderToStaticMarkup(createElement(OptionKey, { n }));

describe('OptionKey', () => {
  it('shows the number key of a choice, hidden from screen readers', () => {
    expect(html(1)).toBe('<span class="opt-key" aria-hidden="true">1</span>');
    expect(html(4)).toContain('>4<');
    expect(html(9)).toContain('>9<');
  });

  it('shows nothing where no number key picks the choice', () => {
    for (const n of [0, -1, 10, 1.5, Number.NaN]) expect(html(n)).toBe('');
  });
});

describe('the number keys of choices are visible (owner, 2026-12-20: "sao không có số để chọn vậy")', () => {
  /** Every .tsx file under a folder. */
  const files = (dir: string): string[] =>
    (readdirSync(dir) as string[]).flatMap((f) => {
      const p = `${dir}/${f}`;
      return statSync(p).isDirectory() ? files(p) : p.endsWith('.tsx') ? [p] : [];
    });
  // The town and Westbay answer in their own speech bubbles (their own design, docs/town.md); the admin sheets are tools.
  const practice = files('src/features').filter((p) => !p.startsWith('src/features/town/') && !p.startsWith('src/features/admin/'));
  /** A button that a number key presses: `aria-keyshortcuts={String(i + 1)}` and the like. */
  const NUMBER_KEY = /aria-keyshortcuts=\{[^}]*String\(\w+ \+ 1\)/;
  /** The number badge: the shared one, or the lessons' and checkup's own (they had one before). */
  const BADGE = /<OptionKey |className="(lessons-opt-key|ck-opt-key)"/;

  it('every practice choice picked by a number key shows its number', () => {
    const keyed = practice.filter((p) => NUMBER_KEY.test(readFileSync(p, 'utf8')));
    // the places the owner met without numbers: Ôn tập's chunk / pair / word / write cards, Cụm từ, Phân biệt âm
    for (const p of [
      'src/features/drill/DrillCard.tsx',
      'src/features/pairs/RoundView.tsx',
      'src/features/review/items/WordItem.tsx',
      'src/features/review/items/WriteItem.tsx',
    ])
      expect(keyed).toContain(p);
    const missing = keyed.filter((p) => !BADGE.test(readFileSync(p, 'utf8')));
    expect(missing).toEqual([]);
  });

  it('each choice list renders one badge per option (the answer choices and the self-grade buttons)', () => {
    const count = (p: string): number => (readFileSync(p, 'utf8').match(/<OptionKey n=\{i \+ 1\} \/>/g) ?? []).length;
    expect(count('src/features/drill/DrillCard.tsx')).toBe(2); // the choose card's phrases + Lại · Khó · Được · Dễ
    expect(count('src/features/review/items/WordItem.tsx')).toBe(2); // the heard word + Lại · Khó · Được · Dễ
    expect(count('src/features/review/items/WriteItem.tsx')).toBe(1); // Lại · Khó · Được · Dễ
    expect(count('src/features/pairs/RoundView.tsx')).toBe(1); // "Bạn nghe thấy câu nào?"
  });

  it('the badge is hidden on touch screens, which have no number keys', () => {
    const css: string = readFileSync('src/index.css', 'utf8');
    expect(css).toMatch(/@media \(hover: none\), \(pointer: coarse\) \{\s*\.opt-key \{\s*display: none;/);
  });
});

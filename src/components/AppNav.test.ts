// eslint-disable-next-line @typescript-eslint/no-explicit-any
const nodeModule = (name: string): Promise<any> => import(/* @vite-ignore */ name);
const { readFileSync } = await nodeModule('node:fs');
import { describe, expect, it } from 'vitest';
import { NAV_ROUTES } from '../core/nav';

// The menu's lists are written by hand (AppNav.tsx): a new page that is in none of them could only be reached by typing
// its address.
const src = (readFileSync(new URL('./AppNav.tsx', import.meta.url), 'utf8') as string).replace(/\r\n/g, '\n');
const list = (name: string) => {
  const m = new RegExp(`const ${name}: readonly RouteId\\[\\] = \\[([^\\]]*)\\]`).exec(src);
  if (!m) throw new Error(`${name} not found`);
  return [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
};

describe('the menu', () => {
  it('holds every page of the navigation, once', () => {
    const shown = [...list('MAIN_ROUTES'), ...list('MORE_ROUTES'), ...list('FOOT_ROUTES')];
    expect([...shown].sort()).toEqual(NAV_ROUTES.map((r) => r.id).sort());
    expect(new Set(shown).size).toBe(shown.length);
  });
});

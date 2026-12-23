// The frame of an activity takes the keyboard as it opens, but not out of the answer box the panel in it has just put the
// cursor in ("Nhờ việc" opened a second time: what was typed went nowhere).
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';
import { townDay } from '../../core/town/progress';
import { requestsOf } from '../../core/town/requests';
import { loadTownProgress } from '../../core/town/store';
import RequestPanel from './activities/RequestPanel';

const H = vi.hoisted(() => ({ effects: null as (() => unknown)[] | null, box: null as unknown }));
vi.mock('react', async (orig) => {
  const react = await orig<typeof import('react')>();
  return {
    ...react,
    useRef: (v: unknown) => (H.effects && v === null ? { current: H.box } : react.useRef(v)),
    useEffect: (fn: () => unknown, deps?: unknown[]) => void (H.effects ? H.effects.push(fn) : react.useEffect(fn as () => void, deps)),
  };
});
vi.mock('./panelKeys', async (orig) => ({ ...(await orig<object>()), usePanelKeys: () => undefined }));
const { default: ActivityHost } = await import('./ActivityHost');

afterEach(() => {
  H.effects = null;
  vi.unstubAllGlobals();
});

it('leaves the cursor in the answer box the panel put it in; a field of another kind, a button or the page gives way', () => {
  const field = { hasAttribute: (a: string) => a === 'data-esc-leaves' };
  const other = { hasAttribute: () => false };
  const taken = (at: unknown, inside: unknown[]) => {
    const box = { focus: vi.fn(), contains: (x: unknown) => inside.includes(x) };
    H.box = box;
    H.effects = [];
    vi.stubGlobal('document', { activeElement: at });
    renderToStaticMarkup(createElement(ActivityHost, { id: 'request', onClose: () => undefined, onReward: () => undefined } as unknown as Parameters<typeof ActivityHost>[0]));
    for (const fn of H.effects) fn();
    return box.focus.mock.calls.length === 1;
  };
  expect(taken(field, [field])).toBe(false);
  expect(taken(field, [])).toBe(true);
  expect(taken(other, [other])).toBe(true);
  expect(taken(null, [])).toBe(true);
});

it('Esc in the answer box of "Nhờ việc" is the panel\'s: its ✕ says "(Esc)"', () => {
  const { placeId } = requestsOf(loadTownProgress(), townDay(Date.now()))[0];
  const html = renderToStaticMarkup(createElement(RequestPanel, { focus: placeId, onClose: () => undefined, onReward: () => undefined } as unknown as Parameters<typeof RequestPanel>[0]));
  expect(html).toMatch(/<textarea[^>]*data-esc-leaves=""/);
});

import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { townOverview } from '../../core/town/overview';
import { emptyTownProgress } from '../../core/town/progress';
import TownHud from './TownHud';

// (drawn once, to a string: the stores are only read)
vi.mock('react', async (orig) => ({ ...(await orig<object>()), useSyncExternalStore: (_sub: unknown, get: () => unknown) => get() }));
// (every menu drawn open)
vi.mock('../../components/Popover', () => ({ default: (p: { children: ReactNode | ((close: () => void) => ReactNode) }) => createElement('section', null, typeof p.children === 'function' ? p.children(() => undefined) : p.children) }));

const props = { overview: townOverview(emptyTownProgress(), Date.now(), 'd'), sound: false, onBuild: () => undefined, buildOpen: false, onPlay: () => undefined, playOpen: null, full: false, onFull: () => undefined };

describe('"Việc hôm nay" on the page without 3D', () => {
  it("lists the day's requests, each with its way in; none where a quest card has them", () => {
    const onGo = vi.fn();
    const hud = createElement(TownHud, { ...props, requests: [{ id: 'request:park', text: 'Lily nhờ bạn chép một câu', onGo }] });
    expect(renderToStaticMarkup(hud)).toContain('Lily nhờ bạn chép một câu</p><button type="button" class="btn btn-soft btn-sm">Tới nghe');
    expect(renderToStaticMarkup(createElement(TownHud, props))).not.toContain('nhờ bạn');
  });
});

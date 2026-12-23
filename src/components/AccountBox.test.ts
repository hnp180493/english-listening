// The account box's links to Cài đặt → Tài khoản, pressed on the real panel (rendered on the server: no DOM here).
import { createElement, isValidElement, type ReactElement } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hrefFor } from '../core/nav';
import { ACCOUNT_SECTION_ID } from '../features/settings/CloudSection';
import AccountBox from './AccountBox';

const H = vi.hoisted(() => ({ panel: null as null | ((close: () => void) => unknown), closeMenu: vi.fn(), scrolled: vi.fn() }));
vi.mock('../core/cloud/account', () => ({ accountView: () => ({ kind: 'signed-out', title: 'Đăng nhập', line: '', aria: '', dot: null }) }));
vi.mock('../core/cloud/cloudController', async (orig) => ({ ...(await orig<object>()), isPortableFile: () => true, useCloudSync: () => ({ status: 'off' }) }));
vi.mock('./useCloudActions', () => ({ useCloudActions: () => ({ busy: false, msg: null }) }));
vi.mock('./shellMenu', () => ({ closeMenu: H.closeMenu }));
vi.mock('./Popover', () => ({
  default: (p: { children: (close: () => void) => unknown }) => {
    H.panel = p.children;
    return null;
  },
}));

type El = ReactElement<Record<string, unknown>>;
const elements = (n: unknown): El[] => (Array.isArray(n) ? n.flatMap(elements) : isValidElement(n) ? [n as El, ...elements((n as El).props.children)] : []);

/** The links in the open panel (the portable file has two: its sign-in lives in Cài đặt). */
function links(close: () => void): El[] {
  renderToString(createElement(AccountBox, { variant: 'row' }));
  const panel = H.panel!(close) as El;
  let found: El[] = [];
  const Probe = () => {
    found = elements((panel.type as (p: unknown) => unknown)(panel.props)).filter((e) => e.type === 'a');
    return null;
  };
  renderToString(createElement(Probe));
  return found;
}

const page = { location: { hash: '' } };
beforeEach(() => {
  H.closeMenu.mockClear();
  H.scrolled.mockClear();
  vi.stubGlobal('window', Object.assign(page, { requestAnimationFrame: (f: () => void) => f() }));
  vi.stubGlobal('document', { getElementById: (id: string) => (id === ACCOUNT_SECTION_ID ? { scrollIntoView: H.scrolled } : null) });
});
afterEach(() => vi.unstubAllGlobals());

describe('the links to Cài đặt → Tài khoản', () => {
  it("close the phone's menu and show the section when the address is already theirs (no hashchange then)", () => {
    page.location.hash = hrefFor('settings', { section: 'account' });
    const close = vi.fn();
    const found = links(close);
    expect(found).toHaveLength(2);
    for (const [i, a] of found.entries()) {
      (a.props.onClick as () => void)();
      expect([close, H.closeMenu, H.scrolled].map((f) => f.mock.calls.length)).toEqual([i + 1, i + 1, i + 1]);
    }
  });

  it('leave the scrolling to the page they open', () => {
    page.location.hash = '#/home';
    for (const a of links(() => undefined)) (a.props.onClick as () => void)();
    expect(H.scrolled).not.toHaveBeenCalled();
  });
});

// The page rendered on the server (no effects): which screens carry "Phím tắt".
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import DictationPage from './DictationPage';

const route = vi.hoisted(() => ({ params: {} as Record<string, string> }));
vi.mock('../../core/nav', async (orig) => ({ ...(await orig<typeof import('../../core/nav')>()), useRoute: () => ({ id: 'dictation', params: route.params }) }));

const page = (params: Record<string, string>) => {
  route.params = params;
  return renderToString(createElement(DictationPage));
};

it('"Phím tắt" is there only while there is a sentence to answer its keys', () => {
  const open = page({ mode: 'normal' });
  expect(open).toContain('id="dict-input"');
  expect(open).toContain('shortcuts-help');
  const empty = page({ mode: 'review' }); // nothing due yet
  expect(empty).not.toContain('id="dict-input"');
  expect(empty).not.toContain('shortcuts-help');
});

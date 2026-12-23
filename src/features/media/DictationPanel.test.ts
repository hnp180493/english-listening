// Video thật → Chép: the line is graded word by word on the decoder's own tokens, the ones its sound changes and the
// big sentence point at (a hyphen makes two of them).
import { createElement, isValidElement, type ReactElement } from 'react';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { decode } from '../../core/decoder';
import DictationPanel, { type CheckOutcome } from './DictationPanel';

type El = ReactElement<Record<string, unknown>>;
const elements = (n: unknown): El[] => (Array.isArray(n) ? n.flatMap(elements) : isValidElement(n) ? [n as El, ...elements((n as El).props.children)] : []);

it.each(['A well-known actor told him to wait outside.', 'My T-shirt cost $1,000.'])('%s', (text) => {
  const decoded = decode(text);
  const onChecked = vi.fn<(o: CheckOutcome) => void>();
  const player = { ready: true, heard: true, playing: false, slow: false, listenInfo: () => ({ listens: { normal: 1, slow: 0 }, fresh: false }) };
  let reveal: El | undefined;
  const Probe = () => {
    const props = { text, decoded, player, onChecked, onRetry: () => {}, onNext: () => {}, options: null };
    const tree = DictationPanel(props as unknown as Parameters<typeof DictationPanel>[0]);
    reveal = elements(tree).find((e) => e.type === 'button' && elements(e).length > 0 && [e.props.children].flat().some((c) => typeof c === 'string' && c.includes('xem đáp án')));
    return null;
  };
  renderToString(createElement(Probe));
  (reveal!.props.onClick as () => void)();
  expect(onChecked).toHaveBeenCalledTimes(1);
  expect(onChecked.mock.calls[0][0].total).toBe(decoded.tokens.length);
});

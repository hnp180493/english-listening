// What the end of a shift says of a call Bayline took (core/town/dispatch.ts callResult).
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { answer, DECIDE_LIMIT, heard, ringingNow, startShift, summarize, tick, type DispatchCall } from '../../../core/town/dispatch';
import DispatchDebrief from './DispatchDebrief';

const doors = { a: { x: 0, y: 0 }, b: { x: 60, y: 0 } };
const call: DispatchCall = { id: 'x', level: 1, gender: 'female', manner: 'clear', text: 'x', vi: 'x', again: { text: 'x', vi: 'x' }, from: 'a', to: 'b', fromNear: 'b', toNear: 'a' };

/** The debrief of a shift of one call that Bayline takes, picked up and heard out first or not. */
const debrief = (pickUp: boolean): string => {
  let s = startShift([call], { doors, start: { rico: { x: 0, y: 0 } } } as never);
  const step = () => (s = tick(s, 1, doors, (_from, to) => [to]).shift);
  for (let i = 0; i < 100 && ringingNow(s).length === 0; i++) step();
  if (pickUp) s = heard(answer(s, 0), 0);
  for (let i = 0; i < DECIDE_LIMIT + 5; i++) step();
  expect(s.calls[0].state).toBe('stolen');
  const run = { phase: 'debrief', shift: s, pick: { from: null, to: null, car: null }, slot: 'from', talking: false, feed: null, log: [], summary: summarize(s), end: { xu: 0, enrolled: 0, capped: false } };
  return renderToStaticMarkup(createElement(DispatchDebrief, { run: run as never, onAgain: () => undefined, onClose: () => undefined }));
};

describe('a call that went to Bayline', () => {
  it('never picked up: it says so', () => {
    expect(debrief(false)).toContain('Chưa kịp nghe máy');
  });

  it('picked up and heard out, no car sent: the caller was kept waiting', () => {
    expect(debrief(true)).toContain('Để khách chờ lâu quá');
    expect(debrief(true)).not.toContain('Chưa kịp nghe máy');
  });
});

// "Từng cụm" while it runs: the line under the steps says which phrase to repeat. In English mode the phrase stays as
// the learner wrote it (a last step of one word, "Tim", is an interface key too), the Vietnamese around it does not.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { decode } from '../../core/decoder';
import ui from '../../i18n/en/ui';
import { addDictionary, resetDictionary, setActiveLang, tr } from '../../i18n/lang';
import StepGuide from './StepGuide';
import { buildSteps } from './steps';

const H = vi.hoisted(() => ({ run: null as unknown }));
// the running state is the guide's only one that starts at null
vi.mock('react', async (orig) => {
  const react = await orig<typeof import('react')>();
  return { ...react, useState: (init: unknown) => react.useState(init === null ? H.run : init) };
});

beforeAll(() => {
  addDictionary(ui);
  setActiveLang('en');
});
afterAll(() => {
  setActiveLang('vi');
  resetDictionary();
});

const result = decode('Are you going with Tim');
const last = buildSteps(result).length - 1;
/** The line under the steps, in bold: the phrase (or its number, or the whole sentence) now being said. */
const now = (run: object, blind = false) => {
  H.run = run;
  return /role="status".*?<b[^>]*>(.*?)<\/b>/.exec(renderToStaticMarkup(createElement(StepGuide, { result, interruptKey: 0, blind })))?.[1];
};

it('the phrase now said keeps its words in English mode, its number and "cả câu" are translated', () => {
  expect(buildSteps(result)[last].text).toBe('Tim');
  expect(tr('Tim')).not.toBe('Tim');
  expect(now({ index: last, phase: 'listen' })).toBe('Tim');
  expect(now({ index: last, phase: 'repeat', ms: 1800 })).toBe('Tim');
  expect(now({ index: last, phase: 'listen' }, true)).not.toMatch(/Tim|Hearts|Cụm/);
  expect(now({ index: -1, phase: 'listen' })).toBe(tr('cả câu'));
  expect(tr('cả câu')).not.toBe('cả câu');
});

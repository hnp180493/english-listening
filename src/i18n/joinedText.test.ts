// A text put together from pieces is no dictionary key: each Vietnamese piece is translated before it is joined
// (docs/i18n.md §1), so in English mode, with the real dictionaries, nothing Vietnamese is left in it.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { anniversaryLabel } from '../core/town/anniversary';
import { emptySpeech } from '../core/town/difficulty';
import { CITY_SCENES } from '../data/city';
import { DISPATCH_CALLS } from '../data/city/dispatch/calls';
import { CITY_JOBS } from '../data/city/jobs';
import CityPeople from '../features/town/city/CityPeople';
import DispatchDebrief from '../features/town/dispatch/DispatchDebrief';
import { contactsOf } from '../features/town/jobs/crewWorld';
import PhonePanel from '../features/town/phone/PhonePanel';
import PlayMenu from '../features/town/skin/PlayMenu';
import city from './en/city';
import content from './en/content';
import town from './en/town';
import ui from './en/ui';
import { addDictionary, resetDictionary, setActiveLang, tl, tr, VI_LETTER } from './lang';

beforeAll(() => {
  for (const d of [ui, content, town, city]) addDictionary(d);
  setActiveLang('en');
});
afterAll(() => {
  setActiveLang('vi');
  resetDictionary();
});

const noop = () => undefined;
const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const texts = (s: string, cls: string) => [...s.matchAll(new RegExp(`class="${cls}">([^<]*)`, 'g'))].map((m) => m[1]);

describe('joined texts in English mode', () => {
  it('the people met in Westbay: their job and their story', () => {
    const heard = Object.fromEntries(CITY_SCENES.map((s) => [s.id, { at: 1, n: 1 }]));
    const rows = texts(html(createElement(CityPeople, { city: { heard } as never, guests: [], now: Date.now(), onGo: noop })), 'city-who-role');
    expect(rows.length).toBeGreaterThan(20);
    expect(rows.map((r) => r.replace(/café/g, 'cafe')).filter((r) => VI_LETTER.test(r))).toEqual([]);
  });

  it('a call answered right with a far car', () => {
    const call = DISPATCH_CALLS[0];
    const res = { id: call.id, answered: true, stolen: false, heard: true, once: true, asks: 0, near: false, fromWrong: false, toWrong: false, xu: 2 };
    const run = {
      summary: { results: [res], once: 1, repeated: 0, wrong: 0, stolen: 0, right: 1, xu: 2 },
      end: { xu: 2, enrolled: 0, news: [], tasksPaid: [], level: null, capped: false },
      shift: { calls: [{ call, firstFrom: null, firstTo: null }] },
      log: [],
    };
    const notes = texts(html(createElement(DispatchDebrief, { run: run as never, onAgain: noop, onClose: noop })), 'dsp-call-res-note');
    expect(notes.length).toBe(1);
    expect(notes[0]).not.toMatch(VI_LETTER);
  });

  it('the phone contacts with several jobs in the crew', () => {
    const contacts = contactsOf(CITY_JOBS, { hearts: () => 9, heard: () => true } as never).map((c) => ({ ...c, open: true }));
    expect(contacts.some((c) => c.roles.length > 1)).toBe(true);
    const panel = createElement(PhonePanel, { log: [], now: 0, nameOf: (i: string) => i, contacts, clues: {}, busy: false, talking: false, onCallBack: noop, onPlay: noop, onClose: noop, speech: emptySpeech(), onPin: noop });
    const rows = texts(html(panel), 'phone-what');
    expect(rows.length).toBe(contacts.length);
    expect(rows.filter((r) => VI_LETTER.test(r))).toEqual([]);
  });

  it('what a screen reader says of Nhắn tin while a message waits', () => {
    for (const ping of [tl`${'Lily'} nhắn cho bạn`, 'Có tin nhắn mới']) {
      const menu = html(createElement(PlayMenu, { shown: ['chat', 'journal'], pinged: { chat: ping }, onPick: noop }));
      const said = /id="game-menu-d-chat"[^>]*>([^<]*)/.exec(menu)?.[1];
      expect(said).toBeTruthy();
      expect(said).not.toMatch(VI_LETTER);
    }
  });

  it('Vietnamese without a single accent has its English too', () => {
    expect(['Hai Marcus', 'Hai (2)', 'Cho Mia', 'Ba.', 'Hai.'].map((t) => tr(t))).toEqual(['Two Marcuses', 'Two (2)', 'For Mia', 'Three.', 'Two.']);
  });

  it('a count of one takes the singular', () => {
    const say = (n: number) => [
      tl`Đúng, sau ${n} lần nhắc lại.`,
      tl`đã nhắc lại ${n} lần`,
      tl`Ca trực · còn ${n} cuộc`,
      tl`Emma còn ${n} đơn cần giao`,
      tl`Bộ đàm (${n} câu)`,
      tl`Còn thiếu ${n} xu`,
      tl`${n} ngày chưa gặp`,
      tl`${n} câu đã lưu`,
      tl`Luyện ${n} câu`,
    ];
    expect(say(1).filter((t) => /repeats|times|calls|orders|lines|coins|days/.test(t))).toEqual([]);
    expect(say(2).filter((t) => !/repeats|times|calls|orders|lines|coins|days/.test(t))).toEqual([]);
    expect([anniversaryLabel(365), anniversaryLabel(730)]).toEqual(['1 year married', '2 years married']);
  });
});

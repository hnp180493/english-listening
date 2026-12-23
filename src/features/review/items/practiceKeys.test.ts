// The practice keys of a card of Ôn tập / Câu trong game and of a lesson's questions, pressed for real: the component runs
// on the server renderer (no DOM here), what it gives the shared keys and the window is kept.
import { createElement, isValidElement, type ReactElement } from 'react';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ShortcutsHelp from '../../../components/ShortcutsHelp';
import type { ShortcutHandlers } from '../../../components/useShortcuts';
import { LESSONS } from '../../../data/lessons';
import { SENTENCES } from '../../../data/sentences';
import { slowRate } from '../../../core/playback';
import type { SpeakOptions } from '../../../core/tts';
import ClozeExercise from '../../dictation/ClozeExercise';
import Exercise from '../../dictation/Exercise';
import { isConnectedSpeechItem } from '../../lessons/logic';
import Quiz from '../../lessons/Quiz';
import { quizShared } from '../../lessons/shortcuts';
import { ITEM_KEYS } from '../shortcuts';
import ItemResult from './ItemResult';
import { useEnter } from './useEnter';
import WordItem, { type WordItemProps } from './WordItem';
import WriteItem, { type WriteItemProps } from './WriteItem';

const H = vi.hoisted(() => ({
  keys: {} as Record<string, () => unknown>,
  said: [] as { text: string; opts: unknown }[],
  /** Run the effects at once (a hook's window listener). */
  effects: false,
  refocused: 0,
}));
vi.mock('../../../components/session/refocusAnswer', () => ({ refocusAnswer: () => void H.refocused++ }));
vi.mock('react', async (orig) => {
  const react = await orig<typeof import('react')>();
  return { ...react, useEffect: (fn: () => unknown, deps?: unknown[]) => void (H.effects ? fn() : react.useEffect(fn as () => void, deps)) };
});
vi.mock('../../../components/useShortcuts', async (orig) => ({ ...(await orig<object>()), useShortcuts: (h: ShortcutHandlers) => void (H.keys = h) }));
vi.mock('../../../core/tts', async (orig) => ({
  ...(await orig<object>()),
  ttsSupported: () => true,
  speak: (text: string, opts: unknown) => {
    H.said.push({ text, opts });
    return Promise.resolve();
  },
}));
vi.mock('../wordModel', async (orig) => ({
  ...(await orig<object>()),
  wordPlan: () => ({ mode: 'listen', task: 'word', options: ['knight', 'kite'], sounds: ['nait', 'kait'], answer: 0, audio: { text: 'knight', context: false }, ambiguity: {} }),
}));

beforeEach(() => {
  H.said = [];
  H.keys = {};
  H.refocused = 0;
});
const noop = () => undefined;

type El = ReactElement<Record<string, unknown>>;
const elements = (n: unknown): El[] => (Array.isArray(n) ? n.flatMap(elements) : isValidElement<Record<string, unknown>>(n) ? [n, ...elements(n.props.children)] : []);
/** Every element a component returns, seen from inside a render. */
const drawn = (component: () => unknown): El[] => {
  let out: El[] = [];
  const Probe = () => {
    out = elements(component());
    return null;
  };
  renderToString(createElement(Probe));
  return out;
};

const NOTE = { id: 'n1', at: 1, who: 'x', text: 'I go home yesterday.', fixed: 'I went home yesterday.', mistakes: [{ kind: 'error', cat: 'tense', wrong: 'go', right: 'went' }] };
const writeProps = (more: Partial<WriteItemProps>) =>
  ({ item: { kind: 'write', id: 'write:n1', ref: 'n1', note: NOTE, to: '' }, graded: false, state: undefined, onGraded: noop, onNext: noop, onSkip: noop, ...more }) as unknown as WriteItemProps;

describe('"Chậm" is never faster than 0.8 of the learner\'s own speed', () => {
  const slowNow = (base: number) => {
    H.said = [];
    H.keys.slow();
    const o = H.said[0].opts as SpeakOptions;
    return slowRate(o.rate, base, { mode: o.mode, slow: o.slow });
  };
  const atMost = (base: number) => expect(slowNow(base), `learner at ${base}`).toBeLessThanOrEqual(0.8 * base + 0.005);

  it('on a word card', () => {
    const item = { kind: 'word', id: 'word:knight', ref: 'knight', source: { id: 'word:knight', course: 'spelling', lessons: [], item: { word: 'knight', sound: 'nait' } } };
    renderToString(createElement(WordItem, { item, seed: 1, graded: false, state: undefined, onGraded: noop, onNext: noop } as unknown as WordItemProps));
    for (const base of [0.5, 0.6, 0.7]) atMost(base);
    expect(slowNow(1)).toBe(0.7);
  });

  it('on a question of a word course and of the connected one', () => {
    for (const course of ['spelling', 'connected']) {
      const lesson = LESSONS.find((l) => l.course === course && l.quiz.some((q) => q.type === 'listen-choose'))!;
      const quiz = lesson.quiz.filter((q) => q.type === 'listen-choose');
      renderToString(createElement(Quiz, { lesson: { ...lesson, quiz }, onFinish: noop, onExit: noop }));
      for (const base of [0.5, 0.6, 0.7]) atMost(base);
    }
  });
});

describe('the "Bỏ qua" key', () => {
  it('leaves a sentence to rewrite for the next one, recording nothing', () => {
    const onSkip = vi.fn();
    const onGraded = vi.fn();
    renderToString(createElement(WriteItem, writeProps({ onSkip, onGraded })));
    expect(H.keys.skip()).not.toBe(false);
    expect(onSkip).toHaveBeenCalledTimes(1);
    expect(onGraded).not.toHaveBeenCalled();
  });

  it('is listed for what it does where one must pick: the next question, after the answer', () => {
    const rows = (props: Parameters<typeof ShortcutsHelp>[0]) =>
      drawn(() => ShortcutsHelp(props))
        .filter((e) => e.type === 'dd')
        .map((e) => e.props.children);
    expect(rows(ITEM_KEYS.pair)).toContain('Câu tiếp (sau khi trả lời)');
    expect(rows(ITEM_KEYS.pair)).not.toContain('Bỏ qua, sang câu tiếp');
    expect(rows(ITEM_KEYS.lesson)).not.toContain('Bỏ qua, sang câu tiếp');
    expect(rows(ITEM_KEYS.write)).toContain('Bỏ qua, sang câu tiếp');
  });
});

it('"Câu tiếp" goes on from the result of a sound group or a lesson too, not in the first moment', () => {
  const now = vi.spyOn(Date, 'now').mockReturnValue(1_000_000);
  const onNext = vi.fn();
  renderToString(createElement(ItemResult, { correct: 4, total: 4, detail: '', onNext }));
  expect(H.keys.skip()).not.toBe(false);
  expect(onNext).not.toHaveBeenCalled();
  now.mockReturnValue(1_002_000);
  H.keys.skip();
  expect(onNext).toHaveBeenCalledTimes(1);
  now.mockRestore();
});

it('a lesson lists "Rõ từng từ" exactly when its questions have the button', () => {
  for (const l of LESSONS) expect(quizShared(l.course).includes('careful'), l.id).toBe(l.quiz.some((q) => isConnectedSpeechItem(q, l.course)));
});

describe('"Gợi ý" goes away once pressed: pressed by key too, the cursor is in the answer box again; a phone stays as it is', () => {
  const sentence = SENTENCES[0];
  const CARDS: Record<string, () => unknown> = {
    'a sentence to rewrite': () => WriteItem(writeProps({})),
    'a sentence to type': () => Exercise({ sentence, autoPlay: false, focusOnMount: true, onChecked: noop, onNext: noop, onRetry: noop, onSkip: noop }),
    '"Điền từ"': () => ClozeExercise({ sentence, focus: null, autoPlay: false, focusOnMount: true, onChecked: noop, onNext: noop, onRetry: noop, onSkip: noop }),
  };
  for (const [name, card] of Object.entries(CARDS)) {
    it(name, () => {
      const press = (fine: boolean) => {
        vi.stubGlobal('window', { matchMedia: (q: string) => ({ matches: (q === '(pointer: fine)') === fine }) });
        const all = drawn(card);
        const box = { focus: vi.fn() };
        for (const e of all) {
          if ('inputRef' in e.props) (e.props.inputRef as { current: unknown }).current = box;
          else if (e.type === 'input') (e.props.ref as (el: unknown) => void)(box);
        }
        const hint = all.find((e) => e.type === 'button' && [e.props.children].flat().some((c) => typeof c === 'string' && c.includes('Gợi ý')))!;
        (hint.props.onClick as (e: unknown) => void)({ detail: 0 });
        vi.unstubAllGlobals();
        return box.focus.mock.calls.length;
      };
      expect(press(true)).toBe(1);
      expect(press(false)).toBe(0);
    });
  }
});

it('a click on "Nghe" or "Chậm" gives the cursor back to the answer box', () => {
  const lesson = LESSONS.find((l) => l.quiz.some((q) => q.type === 'listen-type'))!;
  const quiz = lesson.quiz.filter((q) => q.type === 'listen-type');
  const listen = drawn(() => Quiz({ lesson: { ...lesson, quiz }, onFinish: noop, onExit: noop })).filter((e) => typeof e.props.onToggle === 'function');
  expect(listen).toHaveLength(2);
  for (const b of listen) (b.props.onToggle as () => void)();
  expect(H.refocused).toBe(2);
});

describe('an Enter still held from the last press', () => {
  class El {
    inPopover = false;
    closest(sel: string) {
      return sel.includes('[data-popover]') ? (this.inPopover ? this : null) : sel.includes('.lessons-quiz') ? this : null;
    }
  }
  /** What the window hears once `mount` ran its effects; true = the browser may still press the focused button. */
  const heldOn = (mount: () => void, target: El) => {
    const on: ((e: unknown) => void)[] = [];
    vi.stubGlobal('window', { addEventListener: (t: string, fn: (e: unknown) => void) => t === 'keydown' && on.push(fn), removeEventListener: noop, setTimeout: () => 0, clearTimeout: noop });
    for (const c of ['Element', 'HTMLElement', 'HTMLButtonElement']) vi.stubGlobal(c, El);
    for (const c of ['HTMLTextAreaElement', 'HTMLInputElement']) vi.stubGlobal(c, class {});
    H.effects = true;
    try {
      mount();
      let free = true;
      for (const fn of on) fn({ key: 'Enter', repeat: true, target, preventDefault: () => (free = false), stopPropagation: noop });
      return free;
    } finally {
      H.effects = false;
      vi.unstubAllGlobals();
    }
  };
  const render = (C: () => null) => () => void renderToString(createElement(C));

  it('does not press the button the next card put the focus on', () => {
    const go = vi.fn();
    const Card = () => {
      useEnter(true, 0, go);
      return null;
    };
    expect(heldOn(render(Card), new El())).toBe(false);
    expect(heldOn(render(Card), Object.assign(new El(), { inPopover: true })), 'a menu keeps its own').toBe(true);
    expect(go).not.toHaveBeenCalled();
  });

  it('does not press "Tiếp" of a lesson question before the explanation was read', () => {
    const lesson = LESSONS.find((l) => l.course === 'connected')!;
    expect(heldOn(render(() => (Quiz({ lesson, onFinish: noop, onExit: noop }), null)), new El())).toBe(false);
  });
});

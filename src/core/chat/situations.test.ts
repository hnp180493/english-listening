// "Tình huống" (docs/chat.md §18): what the prompt says, what an answer may tick, and the record that pays once.
import { describe, expect, it } from 'vitest';
import { chatSchema, chatSystem, type ChatContext } from './prompt';
import { doneAfter, type TalkTask } from './task';
import { emptySituations, mergeSituations, parseSituations, RUNS_MAX, situationsBetween, withFinished } from './situations';

const task: TalkTask = { brief: 'They are a customer at your cart.', twist: 'You are out of small cups.', steps: [{ id: 'order', en: 'they have ordered' }, { id: 'price', en: 'they have asked the price' }], done: ['order'] };
const face: ChatContext = { who: 'tess', name: 'Tess', persona: 'P', player: { name: 'Nam', gender: 'male' }, hearts: 0, relation: 'none', kids: [], known: [], remembers: [], recent: [], when: 'morning', medium: 'face', place: 'at your cart' };

describe('the task in a turn', () => {
  it('the prompt has their side, the twist, the steps and what is done; the shape asks for ids after the reply', () => {
    const p = chatSystem({ ...face, task });
    for (const s of ['WHY NAM IS HERE NOW', task.brief, task.twist, '- "price": they have asked the price', 'Done before this message: "order"', '"done": [ids of what is done]']) expect(p).toContain(s);
    const keys = Object.keys(chatSchema(false, task).properties);
    expect(keys.indexOf('done')).toBeGreaterThan(keys.indexOf('reply'));
    expect(chatSchema(false, task).required).toEqual(keys);
    expect(chatSchema(false, task).properties.done).toEqual({ type: 'array', items: { type: 'string', enum: ['order', 'price'] } });
  });
  it('without a task, and when they text, nothing changes', () => {
    expect(chatSystem(face)).not.toMatch(/"done"|HERE NOW/);
    expect(chatSystem({ ...face, medium: 'text', task })).toBe(chatSystem({ ...face, medium: 'text' }));
    expect(chatSchema(false)).not.toHaveProperty('properties.done');
  });
  it('what was done stays done; an unknown id or a broken list ticks nothing', () => {
    expect(doneAfter(task, ['price', 'fly'])).toEqual(['order', 'price']);
    for (const raw of [undefined, null, 'price', {}, [3]]) expect(doneAfter(task, raw)).toEqual(['order']);
  });
});

describe('the record', () => {
  it('pays the first time only, and once more after the town was started over', () => {
    const a = withFinished(emptySituations(), 'st-tess-1', true, 1000, 0);
    expect(a.pays).toBe(true);
    const b = withFinished(a.store, 'st-tess-1', false, 2000, 0);
    expect(b.pays).toBe(false);
    expect(b.store.done['st-tess-1']).toEqual({ first: 1000, paid: 1000, runs: [{ at: 1000, hint: true }, { at: 2000 }] });
    expect(withFinished(b.store, 'st-tess-1', false, 4000, 3000).pays).toBe(true);
    expect(withFinished(b.store, 'nonsense', false, 4000, 0)).toEqual({ store: b.store, pays: false });
  });
  it('two machines: the runs join, the first time is the earlier; the cap keeps the newest', () => {
    const a = withFinished(emptySituations(), 'st-tess-1', true, 1000, 0).store;
    const b = withFinished(emptySituations(), 'st-tess-1', false, 900, 0).store;
    expect(mergeSituations(a, b).done['st-tess-1']).toEqual({ first: 900, paid: 1000, runs: [{ at: 900 }, { at: 1000, hint: true }] });
    let s = emptySituations();
    for (let i = 1; i <= RUNS_MAX + 5; i++) s = withFinished(s, 'st-tess-1', false, i, 0).store;
    expect(s.done['st-tess-1'].runs).toHaveLength(RUNS_MAX);
    expect(s.done['st-tess-1'].first).toBe(1);
    expect(parseSituations(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it('counts each situation once in a span, and whether it was ever done without a hint', () => {
    let s = withFinished(emptySituations(), 'st-tess-1', true, 1000, 0).store;
    s = withFinished(s, 'st-tess-1', true, 1500, 0).store;
    s = withFinished(s, 'st-jun-1', true, 1200, 0).store;
    s = withFinished(s, 'st-jun-1', false, 1300, 0).store;
    expect(situationsBetween(s, 0, 2000)).toEqual({ done: 2, unaided: 1 });
    expect(situationsBetween(s, 1400, 2000)).toEqual({ done: 1, unaided: 0 });
  });
});

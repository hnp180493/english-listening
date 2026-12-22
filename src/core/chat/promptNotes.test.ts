// What of the notes reaches the model, and in whose words (owner 2026-12-22: "check xem prompt ổn không", Lily's prompt: 22 notes,
// half of them the same hurt, two clocks, and the learner under two names).
import { afterEach, describe, expect, it } from 'vitest';
import { GAME_DAY_MS } from '../town/clockMath';
import { ledgerClock, setStoryClock, steadyLedger } from '../town/storyClock';
import { noteAgo } from './ago';
import { emptyMemory, FEELINGS_SHOWN, liveMemory, memoryOf, notesToShow, sameNote, tidyNote, withTurnMemory, type MemoryNote, type PersonMemory } from './memory';
import { chatSystem, type ChatContext } from './prompt';
import { memoryForPrompt } from './send';

const NOW = 1_800_000_000_000;
const DAY = 86_400_000;
const note = (id: string, text: string, kind: MemoryNote['kind'], ago: number): MemoryNote => ({ id, text, kind, weight: 2, at: NOW - ago, up: NOW - ago });
const mem = (notes: MemoryNote[]): PersonMemory => ({ notes, summary: null, story: null, cleared: 0 });
const op = (text: string, more = {}) => ({ kind: 'fact' as const, text, weight: 2 as const, ...more });
const ids = (p: string) => (n: number) => `${p}-${n}aa`;

afterEach(() => setStoryClock(null));

describe('the same thing twice', () => {
  it('is known by its words, whatever day the note says', () => {
    expect(sameNote('Bought a house today', 'Bought a house')).toBe(true);
    expect(sameNote('Nam is back at work and will see Lily and Pip later', 'Nam is back to work now; will see Lily and Pip later')).toBe(true);
    expect(sameNote('sister Mai visits on weekends', 'sister Lan visits on weekends')).toBe(false);
    expect(sameNote('IELTS exam on Monday', 'IELTS exam on Friday')).toBe(false);
    expect(sameNote('', '')).toBe(false);
  });

  it('is not written again: the note there is gets the new words and time', () => {
    let m = withTurnMemory(emptyMemory(), 'park', [op('Bought a house today')], '', NOW - DAY, ids('a'));
    m = withTurnMemory(m, 'park', [op('Bought a house (today)')], '', NOW, ids('b'));
    expect(liveMemory(memoryOf(m, 'park'))).toEqual([{ id: 'a-0aa', kind: 'fact', text: 'Bought a house', weight: 2, at: NOW - DAY, up: NOW }]);
  });

  it('a note the learner deleted is not brought back by it', () => {
    const gone = { ...note('n-aaa', 'Bought a house', 'fact', DAY), gone: NOW - 1000 };
    const m = withTurnMemory({ version: 1, people: { park: mem([gone]) } }, 'park', [op('Bought a house')], '', NOW, ids('b'));
    expect(memoryOf(m, 'park').notes.find((n) => n.id === 'n-aaa')?.gone).toBe(NOW - 1000);
  });
});

it('an age the model copied into a note is taken out, other brackets stay', () => {
  expect(tidyNote('needs time (today)')).toBe('needs time');
  expect(tidyNote('asked to slow down (tonight) (4 days ago)')).toBe('asked to slow down');
  expect(tidyNote('she suggested lilies instead (to')).toBe('she suggested lilies instead');
  expect(tidyNote('has a cat (Miu)')).toBe('has a cat (Miu)');
});

describe('what is sent', () => {
  const hurt = Array.from({ length: 11 }, (_, i) => note(`f-${i}aa`, `hurt about matter${i} and reason${i}`, 'feeling', (i + 1) * 1000));
  const all = [...hurt, note('h-1aa', 'Bought a house today', 'fact', 9000), note('h-2aa', 'Bought a house', 'fact', 8000), note('t-1aa', 'exam Friday', 'thread', 7000)];

  it('one of each, the newest feelings only, facts and open threads all', () => {
    const texts = notesToShow(all).map((n) => n.text);
    expect(texts.filter((t) => t.startsWith('hurt'))).toEqual(hurt.slice(0, FEELINGS_SHOWN).map((n) => n.text));
    expect(texts.filter((t) => t.includes('house'))).toEqual(['Bought a house']);
    expect(texts).toContain('exam Friday');
  });

  it('refs stay those of the whole list, and nothing stored is lost', () => {
    const m = mem(all);
    const live = liveMemory(m);
    for (const n of memoryForPrompt(m, undefined, NOW).notes) expect(live[Number(n.ref.slice(1)) - 1].text).toContain(n.text);
    expect(m.notes).toHaveLength(all.length);
  });
});

it('ages are game days, with the real days beside them once there is one', () => {
  setStoryClock(ledgerClock(steadyLedger(NOW - 3 * DAY, NOW)));
  expect(noteAgo(NOW - 1000, NOW)).toBe('today');
  expect(noteAgo(NOW - 5 * GAME_DAY_MS, NOW)).toBe('5 game days ago');
  expect(noteAgo(NOW - 2 * DAY, NOW)).toMatch(/^20\d game days ago, 2 real days$/);
});

it('the learner has one name in the whole prompt', () => {
  const ctx: ChatContext = { who: 'park', name: 'Lily', persona: 'The learner is teaching her to swim. She likes the learner\'s jokes.', player: { name: '$& Nam', gender: 'male' }, hearts: 9, relation: 'dating', kids: [], known: [], remembers: [], recent: ['the learner gave Mia a gift'], when: 'evening' };
  const p = chatSystem(ctx);
  expect(p).not.toMatch(/the learner/i);
  expect(p).toContain("$& Nam is teaching her to swim. She likes $& Nam's jokes.");
  expect(chatSystem({ ...ctx, player: { name: '', gender: null } as unknown as ChatContext['player'] })).toContain('the learner gave Mia a gift');
});

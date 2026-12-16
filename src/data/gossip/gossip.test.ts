// Content contract of "the town knows" (core/town/gossip.ts, docs/marriage-plan.md §5, M2): the bench's gossip scenes,
// Bay FM's items, the street lines, the residents' life greetings and the hosts' lines. Every placeholder is filled
// with every name it can take, and the filled line must pass the rules every spoken line of the town passes.
import { describe, expect, it } from 'vitest';
import { decode, speakableFor } from '../../core/decoder';
import { LONE_APOSTROPHE, SAPI_MISREAD } from '../../core/decoder/sapiMisread';
import { fillIn, type StoryKind } from '../../core/town/gossip';
import { CAST_VOICES } from '../../core/town/voices';
import { TOWN_EVENTS } from '../../core/town/world';
import { CITY_PEOPLE } from '../../core/town/cityPeople';
import { TOWN_PLACES } from '../town';
import { TOWN_STORIES } from '../townStories';
import { RESIDENT_ARCS } from '../stories';
import { GOSSIP_SCENES, HOST_LINES, LIFE_GREETINGS, RADIO_LIFE, STREET_LIFE } from './index';

const RESIDENTS = Object.keys(CAST_VOICES).filter((id) => id !== 'player');
const NAMES = [...new Set([...TOWN_PLACES.filter((p) => p.resident).map((p) => p.resident), ...CITY_PEOPLE.map((p) => p.name)])];
const MATES = ['boyfriend', 'girlfriend', 'husband', 'wife', 'ex-husband', 'ex-wife'];
const KINDS: readonly StoryKind[] = ['together', 'again', 'wedding', 'remarried', 'gift', 'outing', 'separated', 'divorced', 'two'];
const words = (t: string) => t.split(/\s+/).filter(Boolean).length;

/** Every way a line can be filled (a few names enough: all of them for {name}). */
function filled(text: string): string[] {
  const out: string[] = [];
  for (const name of NAMES) for (const mate of MATES) out.push(fillIn(text, { name, other: name === 'Leo' ? 'Kim' : 'Leo', mate }));
  return [...new Set(out)];
}

function spoken(text: string, where: string, max = 16) {
  expect(text, where).toBe(text.trim());
  expect(text.replace(/\{(name|other|mate)\}/g, 'X'), `${where}: only {name} {other} {mate}`).not.toMatch(/[{}]/);
  for (const t of filled(text)) {
    expect(t, where).toMatch(/^[A-Za-z0-9 ,.?!'-]+$/);
    expect(t, where).toMatch(/[.?!]$/);
    expect(words(t), `${where}: ${t}`).toBeGreaterThanOrEqual(2);
    expect(words(t), `${where}: ${t}`).toBeLessThanOrEqual(max);
    expect(decode(t).tokens.length, where).toBeGreaterThan(0);
    const s = speakableFor(t, undefined);
    expect(s, `${where}: ${s}`).not.toMatch(SAPI_MISREAD);
    expect(s, `${where}: ${s}`).not.toMatch(LONE_APOSTROPHE);
  }
}

function meaning(vi: string, where: string) {
  expect(vi.trim().length, where).toBeGreaterThan(0);
  expect(vi.includes('/'), `${where}: one form of address`).toBe(false);
  expect(vi.replace(/\{(name|other|mate|who)\}/g, 'X'), `${where}: placeholders`).not.toMatch(/[{}]/);
}

describe('bench gossip', { timeout: 60_000 }, () => {
  it('has at least two scenes for every story kind', () => {
    for (const k of KINDS) expect(GOSSIP_SCENES.filter((g) => g.kind === k).length, k).toBeGreaterThanOrEqual(2);
  });
  it('every scene: two speakers, lines spoken, questions with three different answers', () => {
    GOSSIP_SCENES.forEach((g, i) => {
      const where = `${g.kind}#${i}`;
      expect(g.lines.length, where).toBeGreaterThanOrEqual(4);
      expect(g.lines.length, where).toBeLessThanOrEqual(8);
      expect(new Set(g.lines.map((l) => l.by)).size, where).toBe(2);
      meaning(g.title, where);
      for (const l of g.lines) {
        spoken(l.text, `${where}: ${l.text}`);
        meaning(l.vi, `${where}: ${l.vi}`);
        // {other} only where there is a third person
        if (l.text.includes('{other}') || l.vi.includes('{other}')) expect(['gift', 'outing', 'two']).toContain(g.kind);
      }
      for (const q of [g.gist, ...(g.detail ? [g.detail] : [])]) {
        meaning(q.q, where);
        q.options.forEach((o) => meaning(o, where));
        expect(new Set(q.options).size, where).toBe(3);
        expect(q.answer >= 0 && q.answer <= 2, where).toBe(true);
      }
    });
  });
});

describe('Bay FM', { timeout: 60_000 }, () => {
  it('public stories only, two items each, Marcus reads 2–4 lines', () => {
    for (const k of ['wedding', 'remarried', 'divorced'] as const) expect(RADIO_LIFE.filter((r) => r.kind === k).length, k).toBeGreaterThanOrEqual(2);
    for (const r of RADIO_LIFE) {
      expect(['wedding', 'remarried', 'divorced']).toContain(r.kind);
      expect(r.lines.length).toBeGreaterThanOrEqual(2);
      expect(r.lines.length).toBeLessThanOrEqual(4);
      for (const l of r.lines) {
        expect(l.text.includes('{other}')).toBe(false);
        spoken(l.text, l.text);
        meaning(l.vi, l.vi);
      }
    }
  });
});

describe('street lines', { timeout: 60_000 }, () => {
  it('three for each mood, Vietnamese, {who} and {name} only', () => {
    for (const m of ['glad', 'relieved', 'worried', 'sided'] as const) expect(STREET_LIFE.filter((s) => s.mood === m).length, m).toBeGreaterThanOrEqual(3);
    for (const s of STREET_LIFE) {
      meaning(s.text, s.text);
      expect(s.text.includes('{who}'), s.text).toBe(true);
      expect(s.text.includes('{name}'), s.text).toBe(true);
      expect(s.text.replace(/\{(who|name)\}/g, 'X')).not.toMatch(/[{}]/);
    }
  });
});

describe('life greetings', { timeout: 60_000 }, () => {
  const existing = new Set([...TOWN_STORIES.flatMap((e) => e.lines.map((l) => l.id)), ...RESIDENT_ARCS.flatMap((a) => a.greetings.map((g) => g.id))]);
  it('at most two a resident (26 in all), fixed text: no placeholder, no name of the partner', () => {
    expect(LIFE_GREETINGS.length).toBeLessThanOrEqual(26);
    for (const id of RESIDENTS) expect(LIFE_GREETINGS.filter((g) => g.placeId === id).length, id).toBeLessThanOrEqual(2);
    const ids = LIFE_GREETINGS.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const g of LIFE_GREETINGS) {
      expect(RESIDENTS).toContain(g.placeId);
      expect(g.id).toBe(`${g.placeId}-hi-${g.slot === 'glad' ? 'l1' : 'l2'}`);
      expect(existing.has(g.id), g.id).toBe(false);
      expect(g.text, g.id).not.toMatch(/[{}]/);
      expect(g.vi, g.id).not.toMatch(/[{}]/);
      spoken(g.text, g.id, 12);
      meaning(g.vi, g.id);
      if (g.sided) expect(g.slot, g.id).toBe('after');
    }
  });
});

describe('hosts at the week\'s get-together', { timeout: 60_000 }, () => {
  it('a line for every host and kind', () => {
    for (const e of TOWN_EVENTS) for (const k of ['together', 'wedding', 'separated', 'divorced'] as const) {
      const line = HOST_LINES.find((l) => l.host === e.host && l.kind === k);
      expect(line, `${e.host} ${k}`).toBeTruthy();
    }
    for (const l of HOST_LINES) {
      // fixed text: the host says it in their own clip, so nothing is filled in at run time
      expect(l.text + l.vi, l.text).not.toMatch(/[{}]/);
      spoken(l.text, l.text);
      meaning(l.vi, l.vi);
    }
  });
});

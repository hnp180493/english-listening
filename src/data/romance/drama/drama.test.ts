// The content contract of married life's drama (docs/marriage-plan.md, "Hợp đồng cho người viết nội dung"): every pack
// and the registry office must pass this. A new pack is added to ./index DRAMA_PACKS and is then checked here.

import { describe, expect, it } from 'vitest';
import { decode, speakableFor } from '../../../core/decoder';
import { LONE_APOSTROPHE, SAPI_MISREAD } from '../../../core/decoder/sapiMisread';
import { judgeTyped } from '../../../core/town/typing';
import { CAST_VOICES } from '../../../core/town/voices';
import { cityPerson } from '../../../core/town/cityPeople';
import { suitorOf, suitorsFor } from '../index';
import { confrontScene } from '../../../core/town/confront';
import { anniversaryDayScene, anniversaryForgotScene, anniversaryTellScene } from '../../../core/town/anniversary';
import type { DramaBlock, DramaPack, DramaScene } from '../../../core/town/dramaTypes';
import { DRAMA_PACKS, packScenes, REGISTRY_FILE } from './index';

const words = (t: string) => t.split(/\s+/).filter(Boolean).length;
const secs = (t: string) => 0.6 + words(t) * 0.36 + 0.6;
const isPerson = (who: string) => !!CAST_VOICES[who] || !!cityPerson(who);

/** The lines a block makes heard (said or replied), in order. */
function saidBy(b: DramaBlock): string[] {
  switch (b.kind) {
    case 'say':
      return [...b.lines];
    case 'threads':
      return b.tracks.flatMap((t) => t.lines);
    case 'spot':
      return [...b.lines];
    case 'intent':
      return [...b.ask, ...b.options.flatMap((o) => [o.say, ...o.reply])];
    default:
      return [];
  }
}

function checkScene(s: DramaScene, prefix: string, owner: string) {
  const ids = new Set(s.lines.map((l) => l.id));
  expect(ids.size, `${s.id}: duplicate line ids`).toBe(s.lines.length);
  expect(s.id, s.id).toMatch(/^[a-z0-9][a-z0-9-]{0,63}$/);
  expect(s.title.trim().length, s.id).toBeGreaterThan(0);
  expect(s.scene.trim().length, s.id).toBeGreaterThan(0);
  if (s.third) expect(isPerson(s.third), `${s.id}: third ${s.third}`).toBe(true);
  for (const l of s.lines) {
    expect(l.id.startsWith(prefix), `${l.id} starts with ${prefix}`).toBe(true);
    expect(l.id, l.id).toMatch(/^[a-z0-9][a-z0-9-]{0,63}$/);
    if (l.who === 'third') expect(s.third, `${l.id}: a 'third' line needs the scene's third`).toBeTruthy();
    if (l.who === 'clerk') expect(owner, `${l.id}: only the registry office has a clerk`).toBe('registry');
    expect(l.en, l.id).toBe(l.en.trim());
    expect(l.en, l.id).toMatch(/^[A-Za-z0-9 ,.?!'-]+$/);
    expect(l.en, l.id).toMatch(/[.?!]$/);
    expect(words(l.en), `${l.id}: ${l.en}`).toBeLessThanOrEqual(16);
    expect(decode(l.en).tokens.length, l.id).toBeGreaterThan(0);
    const sent = speakableFor(l.en, undefined);
    expect(sent, `${l.id}: ${sent}`).not.toMatch(SAPI_MISREAD);
    expect(sent, `${l.id}: ${sent}`).not.toMatch(LONE_APOSTROPHE);
    expect(l.vi.trim().length, l.id).toBeGreaterThan(0);
    expect(l.vi.includes('/'), `${l.id}: one form of address, not "anh/em"`).toBe(false);
  }
  const used = new Set<string>();
  const hits = new Set<string>();
  for (const b of s.blocks) {
    const when = 'when' in b ? b.when : undefined;
    if (when) expect(hits.has('hit' in when ? when.hit : when.not), `${s.id}: when on an earlier check`).toBe(true);
    for (const x of saidBy(b)) {
      expect(ids.has(x), `${s.id}: ${x}`).toBe(true);
      used.add(x);
    }
    switch (b.kind) {
      case 'question':
        expect(used.has(b.about), `${s.id}: asked about a line heard before`).toBe(true);
        expect(b.options.length).toBeGreaterThanOrEqual(3);
        expect(b.options.map((o) => o.id)).toContain(b.answer);
        expect(new Set(b.options.map((o) => o.vi)).size).toBe(b.options.length);
        break;
      case 'threads': {
        expect(b.tracks.length).toBeGreaterThanOrEqual(2);
        const starts: number[] = [];
        for (const t of b.tracks) {
          let at = 0;
          for (const x of t.lines) {
            if (x === t.key) starts.push(at);
            at += secs(s.lines.find((l) => l.id === x)!.en);
          }
          if (t.key) expect(t.lines, `${s.id}: key on its track`).toContain(t.key);
        }
        expect(starts.length, `${s.id}: at least one key line`).toBeGreaterThanOrEqual(1);
        starts.sort((p, q) => p - q);
        for (let i = 1; i < starts.length; i++) expect(starts[i] - starts[i - 1], `${s.id}: key lines 3 s apart`).toBeGreaterThanOrEqual(3);
        break;
      }
      case 'spot':
        expect(b.lines).toContain(b.at);
        expect(b.lines.indexOf(b.at), `${s.id}: something before the line to spot`).toBeGreaterThan(0);
        break;
      case 'intent': {
        expect(b.options.length).toBeGreaterThanOrEqual(2);
        expect(b.options.some((o) => o.right), `${s.id}: a right answer`).toBe(true);
        expect(b.options.some((o) => !o.right), `${s.id}: a wrong answer`).toBe(true);
        for (const o of b.options) {
          expect(s.lines.find((l) => l.id === o.say)?.who, `${s.id}: the learner says ${o.say}`).toBe('you');
          for (const r of o.reply) expect(s.lines.find((l) => l.id === r)?.who, `${s.id}: a reply is not the learner's`).not.toBe('you');
          expect(o.label.trim().length).toBeGreaterThan(0);
        }
        break;
      }
      case 'typed': {
        expect(used.has(b.line), `${s.id}: typed from a line heard before`).toBe(true);
        const text = s.lines.find((l) => l.id === b.line)!.en.toLowerCase();
        expect(text, `${s.id}: ${b.chunk}`).toContain(b.chunk.toLowerCase());
        expect(words(b.chunk)).toBeGreaterThanOrEqual(1);
        expect(words(b.chunk)).toBeLessThanOrEqual(4);
        expect(judgeTyped(b.chunk, b.chunk).correct).toBe(true);
        break;
      }
      case 'notebook':
        for (const e of b.entries) {
          expect(used.has(e.line), `${s.id}: noted from a line heard before`).toBe(true);
          expect(e.options).toHaveLength(3);
          expect(e.options.map((o) => o.value)).toContain(e.answer);
        }
        break;
      default:
    }
    if ('hit' in b) hits.add(b.hit);
    if (b.kind === 'intent') for (const o of b.options) if (o.hit) hits.add(o.hit);
  }
  for (const h of s.lost ?? []) expect(hits.has(h), `${s.id}: lost by a check of the scene`).toBe(true);
  for (const l of s.lines) expect(used.has(l.id), `${s.id}: ${l.id} is never said`).toBe(true);
}

describe.each(DRAMA_PACKS.map((p) => [p.who, p] as [string, DramaPack]))('drama pack %s', (who, pack) => {
  const prefix = `${cityPerson(who) ? 'drc' : 'dr'}-${who}-`;
  it('belongs to somebody who can be married, with a mediator who exists', () => {
    expect(!!suitorOf(who) || !!cityPerson(who)).toBe(true);
    expect(isPerson(pack.mediator)).toBe(true);
    expect(pack.mediation.third).toBe(pack.mediator);
    expect(pack.birthdayDate).toMatch(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/);
  });
  it('every scene keeps the contract', () => {
    const seen = new Set<string>();
    for (const s of packScenes(pack)) {
      expect(seen.has(s.id), s.id).toBe(false);
      seen.add(s.id);
      expect(s.id.startsWith(`${who}-`), s.id).toBe(true);
      checkScene(s, prefix, who);
    }
  });
  it('meetings note a place; the birthday is told with its date; the three days can be withdrawn', () => {
    for (const s of pack.promises) {
      const nb = s.blocks.find((b) => b.kind === 'notebook');
      expect(nb && nb.kind === 'notebook' && nb.entries.some((e) => e.key === 'place'), s.id).toBe(true);
    }
    expect(pack.kept.length).toBeGreaterThanOrEqual(1);
    const tell = pack.birthday.tell.blocks.find((b) => b.kind === 'notebook');
    expect(tell && tell.kind === 'notebook' && tell.entries.find((e) => e.key === 'birthday')?.answer).toBe(pack.birthdayDate);
    for (const s of pack.consider) expect(s.blocks.some((b) => b.kind === 'intent'), s.id).toBe(true);
    for (const arc of [...Object.values(pack.arcs), ...(pack.home ? [pack.home] : [])]) {
      expect(arc.quarrel.blocks.some((b) => b.kind === 'intent'), arc.quarrel.id).toBe(true);
      expect(arc.cold.blocks.some((b) => b.kind === 'spot'), arc.cold.id).toBe(true);
      expect(arc.apology.blocks.some((b) => b.kind === 'typed'), arc.apology.id).toBe(true);
    }
  });
  it('an ex greets by how it ended', () => {
    for (const how of ['you', 'them', 'kind'] as const) {
      expect(pack.ex.greet[how].length).toBeGreaterThanOrEqual(1);
      for (const l of pack.ex.greet[how]) {
        expect(l.who).toBe('them');
        expect(l.id.startsWith(prefix)).toBe(true);
        expect(l.en).toMatch(/^[A-Za-z0-9 ,.?!'-]+[.?!]$/);
      }
    }
  });
});

describe('the registry office', () => {
  it('keeps the contract', () => checkScene(REGISTRY_FILE, 'drc-penrose-', 'registry'));
});

describe('line ids are unique across every pack', () => {
  it('no id twice', () => {
    const all = [...DRAMA_PACKS.flatMap((p) => [...packScenes(p).flatMap((s) => s.lines), ...Object.values(p.ex.greet).flat()]), ...REGISTRY_FILE.lines].map((l) => l.id);
    expect(new Set(all).size).toBe(all.length);
  });
});

describe('the group scene of the ones dated at once (M5, core/town/confront)', () => {
  it('keeps the contract for every two of a learner, and three', () => {
    for (const gender of ['male', 'female'] as const) {
      const ids = suitorsFor(gender).map((s) => s.placeId);
      for (let i = 0; i < ids.length; i++)
        for (let j = 0; j < ids.length; j++) {
          if (i === j) continue;
          checkScene(confrontScene([ids[i], ids[j]])!, 'dr', 'group');
          const k = (j + 1) % ids.length;
          if (k !== i && k !== j) checkScene(confrontScene([ids[i], ids[j], ids[k]])!, 'dr', 'group');
        }
    }
  }, 30_000);
});

describe('the wedding anniversary (core/town/anniversary)', () => {
  it('keeps the contract for every partner', () => {
    for (const gender of ['male', 'female'] as const)
      for (const { placeId } of suitorsFor(gender)) {
        for (const s of [anniversaryTellScene(placeId, 7, 1), anniversaryTellScene(placeId, 365, 2), anniversaryDayScene(placeId, 30), anniversaryForgotScene(placeId)]) checkScene(s!, 'dr', 'anniversary');
      }
  });
});


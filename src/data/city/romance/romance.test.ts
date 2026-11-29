// The content contract of courting and marrying Westbay's people (docs/marriage-plan.md §7, M4; the contract at the head
// of that file). Every person file here (`<id>.ts`, exporting SUITOR, PACK, PHONE) is found by itself, so a file can be
// checked while the others are still being written; ./index must list every one of them.

import { describe, expect, it } from 'vitest';
import { decode, speakableFor } from '../../../core/decoder';
import { LONE_APOSTROPHE, SAPI_MISREAD } from '../../../core/decoder/sapiMisread';
import { judgeTyped } from '../../../core/town/typing';
import { CAST_VOICES } from '../../../core/town/voices';
import { cityPerson } from '../../../core/town/cityPeople';
import { CITY_PLACES, CITY_WORLD } from '../../cityWorld';
import type { DramaBlock, DramaPack, DramaScene } from '../../../core/town/dramaTypes';
import type { RomanceScene, Suitor } from '../../../core/town/romanceTypes';
import { CITY_DRAMA_PACKS, CITY_PHONE_DAILY, CITY_SCENE_SPOTS, CITY_SUITORS, CITY_WEDDING_SPOT } from './index';

interface PersonFile {
  SUITOR: Suitor;
  PACK: DramaPack;
  PHONE: readonly RomanceScene[];
}

const files = Object.entries(import.meta.glob<PersonFile>(['./*.ts', '!./index.ts', '!./tastes.ts', '!./*.test.ts'], { eager: true })).map(
  ([path, mod]) => [path.replace(/^\.\/|\.ts$/g, ''), mod] as [string, PersonFile],
);

const words = (t: string) => t.split(/\s+/).filter(Boolean).length;
const secs = (t: string) => 0.6 + words(t) * 0.36 + 0.6;
const ENGLISH = /^[A-Za-z0-9 ,.?!'-]+$/;

/** A line said in a browser voice: plain English the decoder and Windows SAPI read right. */
function checkEnglish(en: string, where: string) {
  expect(en, where).toBe(en.trim());
  expect(en.replace(/\{name\}/g, 'Lan'), where).toMatch(ENGLISH);
  expect(en, where).toMatch(/[.?!]$/);
  expect(words(en), `${where}: ${en}`).toBeLessThanOrEqual(16);
  const filled = en.replace(/\{name\}/g, 'Lan');
  expect(decode(filled).tokens.length, where).toBeGreaterThan(0);
  const said = speakableFor(filled, undefined);
  expect(said, `${where}: ${said}`).not.toMatch(SAPI_MISREAD);
  expect(said, `${where}: ${said}`).not.toMatch(LONE_APOSTROPHE);
}

const isPerson = (who: string) => !!CAST_VOICES[who] || !!cityPerson(who);

function saidBy(b: DramaBlock): string[] {
  switch (b.kind) {
    case 'say':
    case 'spot':
      return [...b.lines];
    case 'threads':
      return b.tracks.flatMap((t) => t.lines);
    case 'intent':
      return [...b.ask, ...b.options.flatMap((o) => [o.say, ...o.reply])];
    default:
      return [];
  }
}

/** The same rules as data/romance/drama/drama.test.ts, and no town resident speaks (0 clips). */
function checkDrama(s: DramaScene, prefix: string) {
  const ids = new Set(s.lines.map((l) => l.id));
  expect(ids.size, `${s.id}: duplicate line ids`).toBe(s.lines.length);
  expect(s.id, s.id).toMatch(/^[a-z0-9][a-z0-9-]{0,63}$/);
  expect(s.title.trim().length, s.id).toBeGreaterThan(0);
  expect(s.scene.trim().length, s.id).toBeGreaterThan(0);
  if (s.third) expect(cityPerson(s.third), `${s.id}: third ${s.third} is a Westbay person (no clip)`).toBeTruthy();
  for (const l of s.lines) {
    expect(l.id.startsWith(prefix), `${l.id} starts with ${prefix}`).toBe(true);
    expect(l.id, l.id).toMatch(/^[a-z0-9][a-z0-9-]{0,63}$/);
    expect(['them', 'you', 'third'], `${l.id}: who`).toContain(l.who);
    if (l.who === 'third') expect(s.third, `${l.id}: a 'third' line needs the scene's third`).toBeTruthy();
    expect(l.en, l.id).not.toContain('{');
    checkEnglish(l.en, l.id);
    expect(l.vi.trim().length, l.id).toBeGreaterThan(0);
    expect(l.vi.includes('/'), `${l.id}: one form of address`).toBe(false);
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
        expect(s.lines.find((l) => l.id === b.about)?.who, `${s.id}: never asked about the learner's own line`).not.toBe('you');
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
      case 'intent':
        expect(b.options.length).toBeGreaterThanOrEqual(2);
        expect(b.options.some((o) => o.right), `${s.id}: a right answer`).toBe(true);
        expect(b.options.some((o) => !o.right), `${s.id}: a wrong answer`).toBe(true);
        for (const o of b.options) {
          expect(s.lines.find((l) => l.id === o.say)?.who, `${s.id}: the learner says ${o.say}`).toBe('you');
          for (const r of o.reply) expect(s.lines.find((l) => l.id === r)?.who, `${s.id}: a reply is not the learner's`).not.toBe('you');
          expect(o.label.trim().length).toBeGreaterThan(0);
        }
        break;
      case 'typed': {
        expect(used.has(b.line), `${s.id}: typed from a line heard before`).toBe(true);
        const line = s.lines.find((l) => l.id === b.line)!;
        expect(line.who, `${s.id}: typed from their line`).not.toBe('you');
        expect(line.en.toLowerCase(), `${s.id}: ${b.chunk}`).toContain(b.chunk.toLowerCase());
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
          expect(new Set(e.options.map((o) => o.label)).size).toBe(3);
        }
        break;
      default:
    }
    if ('hit' in b) hits.add(b.hit);
  }
  for (const l of s.lines) expect(used.has(l.id), `${s.id}: ${l.id} is never said`).toBe(true);
}

function checkText(scene: RomanceScene, min: number, max: number) {
  expect(scene.lines.length, scene.id).toBeGreaterThanOrEqual(min);
  expect(scene.lines.length, scene.id).toBeLessThanOrEqual(max);
  expect(scene.title.trim(), scene.id).not.toBe('');
  expect(scene.scene.trim(), scene.id).not.toBe('');
  const lines = [...scene.lines, ...(scene.choice?.options.flatMap((o) => [{ who: 'you' as const, en: o.en, vi: o.vi }, ...o.reply]) ?? [])];
  for (const l of lines) {
    expect(l.vi.trim(), scene.id).not.toBe('');
    expect(l.vi.includes('/'), `${scene.id}: one form of address`).toBe(false);
    if (l.who === 'narr') expect(l.en, scene.id).toBeUndefined();
    else checkEnglish(l.en ?? '', `${scene.id}: ${l.en}`);
    expect(JSON.stringify(l), scene.id).not.toContain('{kid}');
  }
  if (scene.choice) {
    expect(scene.choice.after, scene.id).toBeLessThan(scene.lines.length);
    expect(scene.choice.options.length, scene.id).toBeGreaterThanOrEqual(2);
    for (const o of scene.choice.options) {
      expect(o.id.startsWith(scene.id + '-'), o.id).toBe(true);
      expect(o.reply.length, o.id).toBeGreaterThanOrEqual(1);
      expect(Math.abs(o.points), o.id).toBeLessThanOrEqual(30);
    }
  }
}

describe.each(files)('Westbay suitor %s', (who, { SUITOR: s, PACK: pack, PHONE: phone }) => {
  const person = cityPerson(who);

  it('is a Westbay grown-up courted by the other sex, listed in ./index with a spot for every step', () => {
    expect(person, who).toBeTruthy();
    expect(s.placeId).toBe(who);
    expect(s.courtedBy).toBe(person!.gender === 'male' ? 'female' : 'male');
    expect(CITY_SUITORS).toContain(s);
    expect(CITY_DRAMA_PACKS).toContain(pack);
    expect(CITY_PHONE_DAILY[who]).toBe(phone);
    const places = new Set<string>(CITY_PLACES.map((p) => p.id));
    const districts = new Set<string>((CITY_WORLD.districts ?? []).map((d) => d.id));
    for (const scene of [s.confess, ...s.dates, s.proposal]) {
      const spot = CITY_SCENE_SPOTS[scene.id];
      expect(spot, scene.id).toBeDefined();
      expect(spot.kind === 'place' ? places.has(spot.id) : districts.has(spot.id), scene.id).toBe(true);
    }
    expect(districts.has(CITY_WEDDING_SPOT.id)).toBe(true);
  });

  it('the whole way, the right lengths, ids that never change', () => {
    expect(s.confess.id).toBe(`${who}-confess`);
    expect(s.dates.map((d) => d.id)).toEqual([1, 2, 3].map((n) => `${who}-date-${n}`));
    expect(s.proposal.id).toBe(`${who}-proposal`);
    expect(s.vows.id).toBe(`${who}-vows`);
    expect(s.daily.map((d) => d.id)).toEqual(s.daily.map((_, i) => `${who}-daily-${i + 1}`));
    expect(phone.map((d) => d.id)).toEqual(phone.map((_, i) => `${who}-phone-${i + 1}`));
    expect(s.daily.length).toBeGreaterThanOrEqual(8);
    expect(phone.length).toBeGreaterThanOrEqual(4);
    expect(s.dates.some((d) => !!d.choice), `${who}: a date with a choice`).toBe(true);
    for (const scene of [s.confess, ...s.dates, s.proposal, s.vows]) checkText(scene, 5, 9);
    for (const scene of [...s.daily, ...phone]) checkText(scene, 3, 5);
  });

  it('the drama pack keeps the contract, in browser voices only', () => {
    const prefix = `drc-${who}-`;
    expect(pack.who).toBe(who);
    expect(isPerson(pack.mediator) && !!cityPerson(pack.mediator), `${who}: mediator ${pack.mediator} is a Westbay person`).toBe(true);
    expect(pack.mediation.third).toBe(pack.mediator);
    expect(pack.birthdayDate).toMatch(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/);
    const scenes = [...pack.promises, ...pack.kept, ...Object.values(pack.arcs).flatMap((a) => [a.quarrel, a.cold, a.apology]), pack.birthday.tell, pack.birthday.day, ...pack.cool, pack.separation, pack.mediation, ...pack.consider, pack.parting, pack.ex.reconcile];
    const seen = new Set<string>();
    for (const sc of scenes) {
      expect(seen.has(sc.id), sc.id).toBe(false);
      seen.add(sc.id);
      expect(sc.id.startsWith(`${who}-`), sc.id).toBe(true);
      checkDrama(sc, prefix);
    }
    expect(pack.promises.length).toBeGreaterThanOrEqual(2);
    expect(pack.kept.length).toBeGreaterThanOrEqual(2);
    expect(pack.cool.length).toBeGreaterThanOrEqual(2);
    for (const sc of pack.promises) {
      const nb = sc.blocks.find((b) => b.kind === 'notebook');
      expect(nb && nb.kind === 'notebook' && nb.entries.some((e) => e.key === 'place'), sc.id).toBe(true);
    }
    const tell = pack.birthday.tell.blocks.find((b) => b.kind === 'notebook');
    expect(tell && tell.kind === 'notebook' && tell.entries.find((e) => e.key === 'birthday')?.answer).toBe(pack.birthdayDate);
    for (const sc of pack.consider) expect(sc.blocks.some((b) => b.kind === 'intent'), sc.id).toBe(true);
    for (const cause of ['missed', 'gift', 'outing', 'neglect'] as const) {
      const arc = pack.arcs[cause];
      expect(arc.quarrel.blocks.some((b) => b.kind === 'intent'), arc.quarrel.id).toBe(true);
      expect(arc.cold.blocks.some((b) => b.kind === 'spot'), arc.cold.id).toBe(true);
      expect(arc.apology.blocks.some((b) => b.kind === 'typed'), arc.apology.id).toBe(true);
    }
    for (const how of ['you', 'them', 'kind'] as const) {
      expect(pack.ex.greet[how].length).toBeGreaterThanOrEqual(1);
      for (const l of pack.ex.greet[how]) {
        expect(l.who).toBe('them');
        expect(l.id.startsWith(prefix)).toBe(true);
        checkEnglish(l.en, l.id);
      }
    }
  });
});

describe('Westbay suitors together', () => {
  it('every person file is listed, no scene or line id twice, birthdays apart', () => {
    expect(CITY_SUITORS.map((s) => s.placeId).sort()).toEqual(files.map(([w]) => w).sort());
    const scenes = CITY_SUITORS.flatMap((s) => [s.confess, ...s.dates, s.proposal, s.vows, ...s.daily, ...(CITY_PHONE_DAILY[s.placeId] ?? [])].map((x) => x.id));
    expect(new Set(scenes).size).toBe(scenes.length);
    const lines = CITY_DRAMA_PACKS.flatMap((p) => [
      ...[...p.promises, ...p.kept, ...Object.values(p.arcs).flatMap((a) => [a.quarrel, a.cold, a.apology]), p.birthday.tell, p.birthday.day, ...p.cool, p.separation, p.mediation, ...p.consider, p.parting, p.ex.reconcile].flatMap((s) => s.lines),
      ...Object.values(p.ex.greet).flat(),
    ]).map((l) => l.id);
    expect(new Set(lines).size).toBe(lines.length);
    const days = CITY_DRAMA_PACKS.map((p) => p.birthdayDate);
    expect(new Set(days).size).toBe(days.length);
  });
});

import { describe, expect, it } from 'vitest';
import { cgIdOf, registryIds, webpSize } from '../../../scripts/cg.mjs';
import { CGS, type CgInfo } from '../../data/cg';
import { CITY_SUITORS } from '../../data/city/romance';
import { KID_LINES, SUITORS, suitorOf } from '../../data/romance';
import { CG_FILES } from '../../features/town/cg/cgFiles';
import { cgSrc } from '../../features/town/cg/cgPicture';
import { cgLineIndex, cgOfLine, cgOfScene, cgOpen, cgRouteName, cgSeenInBook, routeScenes, cgRoutes, emptyTownCg, mergeTownCg, parseTownCg, playedLines, sceneOfCg, withCgSeen } from './cg';
import { emptyTownLife, withKid, withStep, type LifeEvent } from './life';
import type { RomanceScene } from './romanceTypes';

/** The pictures in public/cg, by file name (only listed, never loaded). */
const PICTURES = new Set(Object.keys(import.meta.glob('../../../public/cg/*.webp')).map((p) => p.split('/').pop()));

describe('the CG registry (data/cg.ts)', () => {
  it('every CG has a stable file name, a route of its own resident, and a line of its scene', () => {
    expect(new Set(CGS.map((c) => c.id)).size).toBe(CGS.length);
    for (const c of CGS) {
      expect(c.id).toMatch(/^[a-z0-9][a-z0-9-]{0,47}$/);
      expect(suitorOf(c.placeId), c.id).toBeTruthy();
      const scene = sceneOfCg(c);
      expect(scene, c.id).not.toBeNull();
      expect(cgLineIndex(c, scene!), c.id).toBeGreaterThanOrEqual(0);
      expect(c.title.trim().length).toBeGreaterThan(0);
    }
  });

  it('a line of the content marked with a CG names one of the registry', () => {
    const ids = new Set(CGS.map((c) => c.id));
    const scenes = [...[...SUITORS, ...CITY_SUITORS].flatMap((s) => routeScenes(s.placeId)), ...KID_LINES.baby, ...KID_LINES.toddler, ...KID_LINES.child];
    for (const sc of scenes) for (const l of sc.lines) if (l.cg) expect(ids.has(l.cg), `${sc.id}: ${l.cg}`).toBe(true);
  });

  it("Westbay's routes: each CG is marked on one line of its scene (or listed in a wedding cinema reel)", () => {
    const city = CGS.filter((c) => CITY_SUITORS.some((s) => s.placeId === c.placeId));
    expect(new Set(city.map((c) => c.placeId))).toEqual(new Set(['amira', 'claire', 'priya', 'tess']));
    for (const c of city) {
      expect(c.id.startsWith(`${c.placeId}-cg-`), c.id).toBe(true);
      expect(suitorOf(c.placeId)?.courtedBy, c.id).toBe('male');
      const scene = sceneOfCg(c)!;
      const at = scene.lines.findIndex((l) => l.cg === c.id);
      if (at < 0) {
        // wedding-day cinema slides (like Lily/Zoe/Emma): after the vows, not on a dialogue line
        expect(scene.cinema?.includes(c.id), c.id).toBe(true);
        expect((scene.cinema?.length ?? 0), c.id).toBeGreaterThan(1);
        continue;
      }
      expect(scene.lines.filter((l) => l.cg === c.id), c.id).toHaveLength(1);
      expect(cgOfLine(c.placeId, scene, at)?.id, c.id).toBe(c.id);
      expect(cgOfLine('park', scene, at), c.id).toBeNull();
    }
  });

  it('names the one a route is with, in the town or in Westbay', () => {
    expect(cgRouteName('park')).toBe('Lily');
    expect(cgRouteName('amira')).toBe('Amira');
    expect(cgRouteName('tess')).toBe('Tess');
    expect(cgRouteName('nobody')).toBe('');
  });

  it('a scene has at most one CG per resident, unless it is a wedding cinema reel', () => {
    const byKey = new Map<string, typeof CGS>();
    for (const c of CGS) {
      const k = `${c.placeId}/${c.scene}`;
      byKey.set(k, [...(byKey.get(k) ?? []), c] as unknown as typeof CGS);
    }
    for (const [k, list] of byKey) {
      if (list.length <= 1) continue;
      const scene = sceneOfCg(list[0]);
      expect(scene?.cinema?.length, k).toBeGreaterThan(1);
      for (const c of list) expect(scene!.cinema, c.id).toContain(c.id);
    }
  });

  it('finds the CG of a scene played with somebody, and only with them', () => {
    expect(cgOfScene('park', 'park-confess')?.id).toBe('lily-cg-bench-confession');
    expect(cgOfScene('park', 'park-vows')?.id).toBe('lily-cg-wedding');
    expect(cgOfScene('cafe', 'park-vows')).toBeNull();
    expect(cgOfScene('park', 'park-daily-1')).toBeNull();
    const baby: CgInfo = { id: 'lily-baby', placeId: 'park', title: 't', scene: 'kid-baby-1', line: 2 };
    expect(cgOfScene('park', 'kid-baby-1', [baby])?.id).toBe('lily-baby');
    expect(cgOfScene('cafe', 'kid-baby-1', [baby])).toBeNull();
  });

  it('a line marked with a CG wins over the registry, for that resident only', () => {
    const c: CgInfo = { id: 'lily-x', placeId: 'park', title: 't', scene: 'p-s', line: 0 };
    const marked: RomanceScene = { id: 'p-s', title: 't', scene: 's', lines: [{ who: 'narr', vi: 'a' }, { who: 'narr', vi: 'b', cg: 'lily-x' }] };
    expect(cgLineIndex(c, marked)).toBe(1);
    expect(cgOfLine('park', marked, 1, [c])?.id).toBe('lily-x');
    expect(cgOfLine('park', marked, 0, [c])).toBeNull();
    expect(cgOfLine('cafe', marked, 1, [c])).toBeNull();
    const plain: RomanceScene = { ...marked, lines: [{ who: 'narr', vi: 'a' }, { who: 'narr', vi: 'b' }] };
    expect(cgOfLine('park', plain, 0, [c])?.id).toBe('lily-x');
    expect(cgLineIndex({ ...c, line: undefined }, plain)).toBe(-1);
  });

  it('groups the CGs route by route, in their order', () => {
    const park = cgRoutes().get('park') ?? [];
    expect(park.map((c) => c.id)).toEqual(CGS.filter((c) => c.placeId === 'park').map((c) => c.id));
  });

  it('the list the app reads names only CGs of the registry, each with its picture', () => {
    const ids = new Set(CGS.map((c) => c.id));
    for (const [id, f] of Object.entries(CG_FILES)) {
      expect(ids.has(id), id).toBe(true);
      expect(PICTURES.has(`${id}.webp`), id).toBe(true);
      expect(f.w).toBeGreaterThan(0);
      expect(f.h).toBeGreaterThan(0);
    }
  });

  it('a CG with no picture has no URL; one with a picture has its versioned URL', () => {
    expect(cgSrc('lily-confess', {})).toBeNull();
    expect(cgSrc('lily-confess', { 'lily-confess': { v: 'abc', w: 1600, h: 900 } })).toBe('cg/lily-confess.webp?v=abc');
    expect(cgSrc('__proto__', {})).toBeNull();
  });
});

describe('the script (scripts/cg.mjs)', () => {
  it('reads the same ids as the registry', () => {
    expect(registryIds()).toEqual(CGS.map((c) => c.id));
  });

  it('takes a picture by its CG id, however it is written', () => {
    const ids = ['lily-confess', 'lily-pier'];
    expect(cgIdOf('lily-confess.png', ids)).toBe('lily-confess');
    expect(cgIdOf('Lily Confess.PNG', ids)).toBe('lily-confess');
    expect(cgIdOf('lily_pier.jpeg', ids)).toBe('lily-pier');
    expect(cgIdOf('lily-confess.gif', ids)).toBeNull();
    expect(cgIdOf('emma-confess.png', ids)).toBeNull();
  });

  it('reads the size of each kind of WebP', () => {
    const bytes = (t: string) => [...t].map((c) => c.charCodeAt(0));
    const riff = (kind: string, body: number[]) => new Uint8Array([...bytes('RIFF'), 0, 0, 0, 0, ...bytes('WEBP'), ...bytes(kind), ...body]);
    // VP8X: 24-bit width - 1 and height - 1 at 24 and 27
    const x = riff('VP8X', [0, 0, 0, 0, 0, 0, 0, 0, 0x3f, 0x06, 0x00, 0x83, 0x03, 0x00, 0, 0]);
    expect(webpSize(x)).toEqual({ w: 1600, h: 900 });
    // VP8 (lossy): 14-bit width and height at 26 and 28
    const lossy = riff('VP8 ', [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0x40, 0x06, 0x84, 0x03, 0, 0]);
    expect(webpSize(lossy)).toEqual({ w: 1600, h: 900 });
    expect(webpSize(new Uint8Array(bytes('not a picture at all, not at all')))).toBeNull();
  });
});

describe('what is stored (town-cg)', () => {
  it('keeps the first time each CG was seen, and drops what is not one', () => {
    const t = parseTownCg(JSON.parse('{"version":1,"seen":{"lily-confess":5,"Bad Id":3,"__proto__":4,"lily-pier":"x","lily-baby":-1}}'));
    expect(t.seen).toEqual({ 'lily-confess': 5 });
    expect(parseTownCg(null)).toEqual(emptyTownCg());
    const once = withCgSeen(t, 'lily-confess', 99);
    expect(once).toBe(t);
    expect(withCgSeen(t, 'lily-pier', 9).seen).toEqual({ 'lily-confess': 5, 'lily-pier': 9 });
  });

  it('merges by the earlier time, both ways the same', () => {
    const a = parseTownCg({ seen: { 'lily-confess': 5, 'lily-pier': 9 } });
    const b = parseTownCg({ seen: { 'lily-confess': 3, 'lily-baby': 7 } });
    expect(mergeTownCg(a, b)).toEqual(mergeTownCg(b, a));
    expect(mergeTownCg(a, b).seen).toEqual({ 'lily-baby': 7, 'lily-confess': 3, 'lily-pier': 9 });
    expect(mergeTownCg(a, a)).toEqual(a);
  });
});

describe('which CGs are open', () => {
  const cg = (id: string): CgInfo => CGS.find((c) => c.id === id)!;
  const T = Date.UTC(2026, 11, 6);

  it('nothing before it is seen; a CG seen in its scene is open', () => {
    const life = emptyTownLife();
    expect(cgOpen(cg('lily-cg-bench-confession'), emptyTownCg(), life)).toBe(false);
    expect(cgOpen(cg('lily-cg-bench-confession'), withCgSeen(emptyTownCg(), 'lily-cg-bench-confession', T), life)).toBe(true);
  });

  it('a scene the book says was played (before the album existed) is open', () => {
    let life = withStep(emptyTownLife(), 'park', 'dating', T);
    life = withStep(life, 'park', 'date2', T + 1);
    const none = emptyTownCg();
    expect(cgOpen(cg('lily-cg-bench-confession'), none, life)).toBe(true);
    expect(cgOpen(cg('lily-cg-pier-proposal'), none, life)).toBe(false);
    expect(cgOpen(cg('lily-cg-wedding'), none, life)).toBe(false);
    const wed = withStep(withStep(life, 'park', 'engaged', T + 2), 'park', 'married', T + 3);
    expect(cgOpen(cg('lily-cg-pier-proposal'), none, wed)).toBe(true);
    expect(cgOpen(cg('lily-cg-wedding'), none, wed)).toBe(true);
    // a scene the book does not mark (a married day, a later date before its 'scene' event): only seeing it opens it
    expect(cgOpen(cg('lily-cg-across-the-lake'), none, wed)).toBe(false);
  });

  it('a Westbay courtship the book has played is open too', () => {
    const none = emptyTownCg();
    const life = withStep(withStep(emptyTownLife(), 'amira', 'dating', T), 'amira', 'date3', T + 1);
    expect(cgOpen(cg('amira-cg-nine-flowers'), none, life)).toBe(true);
    expect(cgOpen(cg('amira-cg-counting-boats'), none, life)).toBe(true);
    expect(cgOpen(cg('amira-cg-meeting-nora'), none, life)).toBe(false);
    expect(cgOpen(cg('amira-cg-two-rings'), none, life)).toBe(false);
    expect(cgOpen(cg('tess-cg-flowers'), none, life)).toBe(false);
    const wed = withStep(withStep(life, 'amira', 'engaged', T + 2), 'amira', 'married', T + 3);
    expect(cgOpen(cg('amira-cg-wedding'), none, wed)).toBe(true);
    // a married day is in no step: only seeing it opens it
    expect(cgOpen(cg('amira-cg-home'), none, wed)).toBe(false);
    expect(cgOpen(cg('amira-cg-home'), withCgSeen(none, 'amira-cg-home', T + 4), wed)).toBe(true);
  });

  it("the first baby's scene is open once a child of that union is born", () => {
    const baby: CgInfo = { id: 'lily-baby', placeId: 'park', title: 't', scene: 'kid-baby-1', line: 2 };
    const life = withKid(emptyTownLife(), 'Bin', 'girl', T, `u-park-${T - 5}`)!.life;
    expect(cgOpen(baby, emptyTownCg(), life)).toBe(true);
    const other = withKid(emptyTownLife(), 'Bin', 'girl', T, `u-cafe-${T - 5}`)!.life;
    expect(cgOpen(baby, emptyTownCg(), other)).toBe(false);
  });

  it("a scene the book keeps by its id (a later date, a chapter) is open", () => {
    const heard = { kind: 'scene', who: 'park', at: T, o: 'park-date-8' } as unknown as LifeEvent;
    const life = { ...emptyTownLife(), events: { [`scene-park-${T}`]: heard } };
    expect(cgSeenInBook(cg('lily-cg-suitcase'), life)).toBe(true);
    expect(cgSeenInBook(cg('lily-cg-hives'), life)).toBe(false);
  });

  it('the admin sandbox sees everything', () => {
    for (const c of CGS) expect(cgOpen(c, emptyTownCg(), emptyTownLife(), true)).toBe(true);
  });
});

describe('the lines of a scene as they were played', () => {
  const scene: RomanceScene = {
    id: 'x-date-1',
    title: 't',
    scene: 's',
    lines: [
      { who: 'them', en: 'One.', vi: 'Một.' },
      { who: 'them', en: 'Two.', vi: 'Hai.' },
    ],
    choice: { after: 0, q: 'q', options: [{ id: 'x-a', en: 'Yes.', vi: 'Có.', points: 10, reply: [{ who: 'narr', vi: 'Cười.' }] }] },
  };

  it('puts the answer picked and its reply after the choice', () => {
    expect(playedLines(scene, 'x-a').map((l) => l.vi)).toEqual(['Một.', 'Có.', 'Cười.', 'Hai.']);
    expect(playedLines(scene, null).map((l) => l.vi)).toEqual(['Một.', 'Hai.']);
    expect(playedLines(scene, 'gone').map((l) => l.vi)).toEqual(['Một.', 'Hai.']);
  });
});

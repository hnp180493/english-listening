// The wardrobe's colour on an avatar that arrives after it was chosen (owner, 2026-12-23: a new outfit, the page
// reloaded, and the character stood there in the old clothes until a few steps later): the stage dresses the learner
// the moment they are made, their avatar's file is read a moment later, and nothing dresses them again until the page
// has something new to tell the stage (a room never does). The learner's real file, worn as the town wears it.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const nodeModule = (name: string): Promise<any> => import(/* @vite-ignore */ name);
const { readFileSync } = await nodeModule('node:fs');
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { Color, type Material, type Mesh, type Texture } from 'three';
import { castLook } from './looks';
import { letGoSharedMaterials, nightTint, setNightTint } from './materials';
import { createPerson, type Character3DPlus } from './person';
import { dressAvatar } from './portrait';
import { wearVrm } from './vrmBody';
import { vrmFor } from '../../../../data/townVrm';

const RED = '#c8473d';
const BLUE = '#3d6fc8';

vi.mock('./vrmLoader', async (real) => {
  const { vrmLoader: make } = await real<typeof import('./vrmLoader')>();
  return {
    vrmLoader: () => {
      const loader = make();
      loader.loadAsync = (url: string) => {
        const b = readFileSync('public' + url.replace(/\?.*$/, ''));
        return loader.parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, '');
      };
      return loader;
    },
  };
});

beforeAll(() => {
  // (three reads an avatar's pictures as bitmaps in a browser; what is in them does not matter here)
  vi.stubGlobal('self', globalThis);
  vi.stubGlobal('createImageBitmap', async () => ({ width: 1, height: 1, close() {} }));
});
afterAll(() => vi.unstubAllGlobals());

/** The colour of the avatar's top. */
function topOf(ch: Character3DPlus): Color | null {
  let c: Color | null = null;
  ch.root.getObjectByName('vrm')?.traverse((o) => {
    for (const m of [(o as Mesh).material ?? []].flat() as (Material & { color?: Color })[]) if (/Tops|Onepiece/i.test(m.name) && m.color) c = m.color;
  });
  return c;
}

/** The learner, `before` worn as the avatar's file is asked for, `during` picked while it is read, `after` once it is on. */
async function dressed(c: { before?: string | null; during?: string | null; after?: string | null }): Promise<string> {
  const ch = createPerson('player');
  if (c.before !== undefined) ch.setOutfit(c.before);
  const who = vrmFor('player', castLook('player'), '/');
  const on = wearVrm(ch, who.url, who);
  if (c.during !== undefined) ch.setOutfit(c.during);
  expect(await on).not.toBeNull();
  if (c.after !== undefined) ch.setOutfit(c.after);
  const top = topOf(ch);
  expect(top).not.toBeNull();
  const hex = top!.getHexString();
  ch.dispose();
  return hex;
}

describe("the wardrobe's colour on the learner's avatar", () => {
  it('chosen before the avatar is there, it is on the avatar as it arrives', async () => {
    const plain = await dressed({});
    const red = await dressed({ after: RED });
    expect(red).not.toBe(plain);
    expect(await dressed({ before: RED })).toBe(red);
  }, 30_000);

  it('the last one chosen while the file is read is the one worn; none leaves the own shirt', async () => {
    const plain = await dressed({});
    const blue = await dressed({ after: BLUE });
    expect(blue).not.toBe(plain);
    expect(await dressed({ before: RED, during: BLUE })).toBe(blue);
    expect(await dressed({ before: RED, during: null })).toBe(plain);
  }, 30_000);

  it('at night the night stays as it was', async () => {
    const ch = createPerson('player');
    ch.setNight(0.8);
    ch.setOutfit(RED);
    const who = vrmFor('player', castLook('player'), '/');
    await wearVrm(ch, who.url, who);
    expect(nightTint()).toBeCloseTo(0.8);
    ch.setNight(0);
    ch.dispose();
  }, 30_000);
});

describe('a picture made off the stage while it is night in the town (the wardrobe, the portraits)', () => {
  const colours = (ch: Character3DPlus): string => {
    const out: string[] = [];
    ch.root.getObjectByName('vrm')?.traverse((o) => {
      for (const m of [(o as Mesh).material ?? []].flat() as (Material & { color?: Color })[]) if (m.color) out.push(m.name + m.color.getHexString());
    });
    return out.join();
  };

  it('has the colours of the day, and the town keeps its night', async () => {
    const make = async () => (await dressAvatar('player', { outfit: BLUE }, () => false, 'happy'))!;
    setNightTint(0);
    const day = await make();
    setNightTint(1);
    const night = await make();
    expect(colours(day).length).toBeGreaterThan(0);
    expect(colours(night)).toBe(colours(day));
    expect(nightTint()).toBe(1);
    // the next tile's outfit put on it, then a portrait's own "no night here" (./portrait.ts drawAvatar)
    for (const ch of [day, night]) ch.setOutfit(RED);
    night.setNight(0);
    expect(colours(night)).toBe(colours(day));
    expect(nightTint()).toBe(1);
    setNightTint(0);
    day.dispose();
    night.dispose();
  }, 60_000);
});

describe('the date, home and wedding clothes of an avatar', () => {
  /** Lily as the town draws her, in her own avatar. */
  const lily = async (): Promise<Character3DPlus> => {
    const ch = createPerson('park');
    const who = vrmFor('park', castLook('park'), '/');
    expect(await wearVrm(ch, who.url, who)).not.toBeNull();
    return ch;
  };
  const meshes = (ch: Character3DPlus): Mesh[] => {
    const out: Mesh[] = [];
    ch.root.traverse((o) => void ((o as Mesh).isMesh && out.push(o as Mesh)));
    return out;
  };

  // (first: a pattern asked for where there is no canvas is not painted later)
  it('their painted cloth, kept for the next stage, is let go of when a stage ends', async () => {
    const ch = await lily();
    // (a canvas that takes every stroke and shows nothing)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const any: any = new Proxy(() => 0, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'getImageData' ? (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }) : any), set: () => true, apply: () => any });
    vi.stubGlobal('document', { createElement: () => ({ width: 1, height: 1, getContext: () => any }) });
    const maps = (): Set<Texture> => new Set(meshes(ch).flatMap((m) => [m.material].flat().flatMap((x) => (x as Material & { map?: Texture | null }).map ?? [])));
    const own = maps();
    for (const put of [() => ch.setSceneOutfit('home'), () => ch.setSceneOutfit('date'), () => ch.setWedding('bride')]) {
      put();
      const painted = [...maps()].filter((t) => !own.has(t));
      const gone = vi.fn();
      for (const t of painted) t.addEventListener('dispose', gone);
      letGoSharedMaterials();
      expect(painted.length).toBeGreaterThan(0);
      expect(gone).toHaveBeenCalledTimes(painted.length);
    }
    vi.stubGlobal('document', undefined);
    ch.dispose();
  }, 60_000);

  it('the outfit worn already is not sewn again', async () => {
    const ch = await lily();
    const own = meshes(ch).length;
    ch.setSceneOutfit('home');
    const worn = meshes(ch);
    expect(worn.length).toBeGreaterThan(own);
    ch.setSceneOutfit('home');
    expect(meshes(ch).every((m, i) => m === worn[i])).toBe(true);
    ch.dispose();
  }, 60_000);
});

// The wardrobe's colour on an avatar that arrives after it was chosen (owner, 2026-12-23: a new outfit, the page
// reloaded, and the character stood there in the old clothes until a few steps later): the stage dresses the learner
// the moment they are made, their avatar's file is read a moment later, and nothing dresses them again until the page
// has something new to tell the stage (a room never does). The learner's real file, worn as the town wears it.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const nodeModule = (name: string): Promise<any> => import(/* @vite-ignore */ name);
const { readFileSync } = await nodeModule('node:fs');
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { Color, type Material, type Mesh } from 'three';
import { castLook } from './looks';
import { nightTint } from './materials';
import { createPerson, type Character3DPlus } from './person';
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

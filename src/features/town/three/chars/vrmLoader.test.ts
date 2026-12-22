import { afterEach, describe, expect, it, vi } from 'vitest';
import { BufferGeometry, Float32BufferAttribute, type SkinnedMesh, type Texture } from 'three';
import type { GLTFParser } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { imagesFromBytes, onceAList } from './vrmLoader';

describe('the skin weights of an avatar', () => {
  it('are gone through once for all the meshes that share the list', () => {
    const run = vi.fn();
    const normalize = onceAList(run);
    const shared = new Float32BufferAttribute([1, 0, 0, 0], 4);
    const mesh = (w: Float32BufferAttribute) => ({ geometry: new BufferGeometry().setAttribute('skinWeight', w) }) as unknown as SkinnedMesh;
    normalize.call(mesh(shared));
    normalize.call(mesh(shared));
    normalize.call(mesh(new Float32BufferAttribute([1, 0, 0, 0], 4)));
    expect(run).toHaveBeenCalledTimes(2);
  });
});

describe('the pictures inside an avatar file', () => {
  afterEach(() => vi.unstubAllGlobals());
  const parserOf = (bitmaps: boolean) => {
    const usual = vi.fn(async () => 'usual');
    const p = {
      json: { images: [{ bufferView: 4, mimeType: 'image/png' }, { uri: 'beside.png' }] },
      textureLoader: { isImageBitmapLoader: bitmaps },
      sourceCache: {} as Record<number, unknown>,
      getDependency: vi.fn(async () => new ArrayBuffer(8)),
      loadImageSource: usual as unknown as (i: number, l: unknown) => Promise<Texture>,
    };
    imagesFromBytes(p as unknown as GLTFParser);
    return { p, usual };
  };

  it('are decoded from their bytes, once each', async () => {
    const image = { width: 2 };
    const decode = vi.fn(async (_b: Blob, _o: ImageBitmapOptions) => image);
    vi.stubGlobal('createImageBitmap', decode);
    const { p, usual } = parserOf(true);
    const made = p.loadImageSource(0, null);
    expect(p.sourceCache[0]).toBe(made);
    const tex = await made;
    expect(tex.image).toBe(image);
    expect(tex.userData.mimeType).toBe('image/png');
    expect(decode.mock.calls[0][0].type).toBe('image/png');
    expect(decode.mock.calls[0][1]).toEqual({ premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    expect(usual).not.toHaveBeenCalled();
  });

  it('go the usual way beside the file, or where three has no bitmap loader', async () => {
    const a = parserOf(true);
    await a.p.loadImageSource(1, null);
    expect(a.usual).toHaveBeenCalledOnce();
    const b = parserOf(false);
    await b.p.loadImageSource(0, null);
    expect(b.usual).toHaveBeenCalledOnce();
  });
});

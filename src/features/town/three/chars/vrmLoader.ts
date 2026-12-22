// Reading an avatar's file without stopping the page (docs/town.md §52). Two things three's GLTFLoader does for any
// file are slow for these, on the main thread, at the moment somebody walks into view:
//  - every picture inside the file goes through a blob: URL. `URL.createObjectURL` is a synchronous call to the
//    browser's own process, some fifteen an avatar, and it waits while that process is busy (measured: over a second
//    behind a graphics queue). The same bytes are decoded straight from the Blob here;
//  - the skin weights are normalized once for every material's piece of a mesh, and a VRoid's pieces share one list of
//    vertices: the whole list ten times over. Once is enough.

import { SkinnedMesh, Texture, type BufferAttribute, type InterleavedBufferAttribute } from 'three';
import { GLTFLoader, type GLTFLoaderPlugin, type GLTFParser } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VRMLoaderPlugin } from '@pixiv/three-vrm';

interface ImageDef {
  uri?: string;
  bufferView?: number;
  mimeType?: string;
}
interface ImageParser {
  json: { images?: ImageDef[] };
  textureLoader: { isImageBitmapLoader?: boolean };
  sourceCache: Record<number, Promise<Texture> | undefined>;
  getDependency(type: 'bufferView', index: number): Promise<ArrayBuffer>;
  loadImageSource(index: number, loader: unknown): Promise<Texture>;
}

/** The file's own pictures decoded from their bytes (as the ImageBitmapLoader would: no colour conversion). */
export function imagesFromBytes(parser: GLTFParser): GLTFLoaderPlugin {
  const p = parser as unknown as ImageParser;
  const usual = p.loadImageSource.bind(p);
  p.loadImageSource = (index, loader) => {
    const def = p.json.images?.[index];
    // (a browser three gives an <img> loader to, or a picture beside the file: the usual way)
    if (!def || def.bufferView === undefined || !p.textureLoader.isImageBitmapLoader || p.sourceCache[index]) return usual(index, loader);
    const made = p
      .getDependency('bufferView', def.bufferView)
      .then((bytes) => createImageBitmap(new Blob([bytes], { type: def.mimeType }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))
      .then((image) => {
        const texture = new Texture(image);
        texture.needsUpdate = true;
        texture.userData.mimeType = def.mimeType;
        return texture;
      });
    p.sourceCache[index] = made;
    return made;
  };
  return { name: 'NNA_images_from_bytes' };
}

type Weights = BufferAttribute | InterleavedBufferAttribute;

/** `normalize`, but a list of weights shared by several meshes is gone through once. */
export function onceAList(normalize: (this: SkinnedMesh) => void): (this: SkinnedMesh) => void {
  const done = new WeakSet<Weights>();
  return function (this: SkinnedMesh) {
    const w = this.geometry.getAttribute('skinWeight') as Weights | undefined;
    if (w && done.has(w)) return;
    normalize.call(this);
    if (w) done.add(w);
  };
}
// (three's loader is the only caller, right after it made the mesh; the weights are never written again)
SkinnedMesh.prototype.normalizeSkinWeights = onceAList(SkinnedMesh.prototype.normalizeSkinWeights);

/** A loader for the town's avatars. */
export function vrmLoader(): GLTFLoader {
  const loader = new GLTFLoader();
  loader.register(imagesFromBytes);
  loader.register((parser) => new VRMLoaderPlugin(parser));
  return loader;
}

#!/usr/bin/env node
/**
 * Packs the buildings of Kenney's "City Kit (Commercial)" 2.1 (kenney.nl, CC0: free for any use, no credit needed) into
 * one small module, src/features/town/three/scene/cityKitData.ts (base64, so it also travels inside the portable file).
 *
 *   node scripts/city-kit-pack.mjs "<the unzipped kit>/Models/GLB format"
 *
 * Kept per corner: the position (1/4096 of a kit unit), the normal, and where on the kit's palette it is painted (which
 * of the 16 × 4 swatches, how far down its gradient). Tangents and the texture are dropped: cityKit.ts paints the
 * corners itself, so a wall can take a colour of the city's own.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, gzipSync } from 'node:zlib';
import { unflush } from '../src/features/town/three/scene/flushFaces.ts';

const dir = process.argv[2];
if (!dir) throw new Error('usage: city-kit-pack.mjs "<kit>/Models/GLB format"');
const NAMES = [
  ...'abcdefghijklmn'.split('').map((c) => `building-${c}`),
  ...'abcde'.split('').map((c) => `building-skyscraper-${c}`),
  ...'abcdefghijklm'.split('').map((c) => `low-detail-building-${c}`),
  'low-detail-building-wide-a',
  'low-detail-building-wide-b',
];

/** The palette picture: 8 bits a channel, not interlaced. */
function png(file) {
  const b = readFileSync(file);
  let at = 8;
  let w = 0, h = 0, type = 0, plte = null;
  const idat = [];
  while (at < b.length) {
    const len = b.readUInt32BE(at);
    const kind = b.toString('latin1', at + 4, at + 8);
    const d = b.subarray(at + 8, at + 8 + len);
    if (kind === 'IHDR') {
      w = d.readUInt32BE(0);
      h = d.readUInt32BE(4);
      type = d[9];
      if (d[8] !== 8 || d[12] !== 0) throw new Error('png: only 8 bits, not interlaced');
    } else if (kind === 'PLTE') plte = d;
    else if (kind === 'IDAT') idat.push(d);
    at += 12 + len;
  }
  const n = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type];
  const raw = inflateSync(Buffer.concat(idat));
  const out = Buffer.alloc(w * h * n);
  const row = w * n;
  for (let y = 0; y < h; y++) {
    const f = raw[y * (row + 1)];
    for (let x = 0; x < row; x++) {
      const a = x >= n ? out[y * row + x - n] : 0;
      const u = y ? out[(y - 1) * row + x] : 0;
      const c = x >= n && y ? out[(y - 1) * row + x - n] : 0;
      const p = a + u - c;
      const pa = Math.abs(p - a), pb = Math.abs(p - u), pc = Math.abs(p - c);
      const add = f === 0 ? 0 : f === 1 ? a : f === 2 ? u : f === 3 ? (a + u) >> 1 : pa <= pb && pa <= pc ? a : pb <= pc ? u : c;
      out[y * row + x] = (raw[y * (row + 1) + 1 + x] + add) & 255;
    }
  }
  return (u, v) => {
    const i = (Math.min(h - 1, Math.floor(v * h)) * w + Math.min(w - 1, Math.floor(u * w))) * n;
    const rgb = type === 3 ? [...plte.subarray(out[i] * 3, out[i] * 3 + 3)] : [out[i], out[i + 1], out[i + 2]];
    return '#' + rgb.map((x) => x.toString(16).padStart(2, '0')).join('');
  };
}
const pick = png(`${dir}/Textures/colormap.png`);
const palette = [];
for (let r = 0; r < 4; r++) for (let c = 0; c < 16; c++) palette.push([pick((c + 0.5) / 16, r / 4 + 0.004), pick((c + 0.5) / 16, r / 4 + 0.246)]);

const models = [];
const pos = [], nrm = [], ink = [], idx = [];
const area = new Map();
let lifted = 0;
let dropped = 0;
for (const name of NAMES) {
  const b = readFileSync(`${dir}/${name}.glb`);
  const L = b.readUInt32LE(12);
  const j = JSON.parse(b.toString('utf8', 20, 20 + L));
  const bin = 20 + L + 8;
  if (j.nodes.length !== 1 || j.nodes[0].translation || j.nodes[0].rotation || j.nodes[0].scale) throw new Error(name + ': a node that moves');
  const read = (i, k) => {
    const a = j.accessors[i];
    const v = j.bufferViews[a.bufferView];
    const size = { 5126: 4, 5125: 4, 5123: 2, 5121: 1 }[a.componentType];
    const at = bin + (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const step = v.byteStride ?? size * k;
    return (n, c) => {
      const o = at + n * step + c * size;
      return a.componentType === 5126 ? b.readFloatLE(o) : a.componentType === 5125 ? b.readUInt32LE(o) : a.componentType === 5123 ? b.readUInt16LE(o) : b[o];
    };
  };
  const seen = new Map();
  // faces the kit lays flush over one another flicker as the camera moves: lifted a hair apart, as the city's own are
  const soup = [];
  for (const m of j.meshes) for (const p of m.primitives) { const P = read(p.attributes.POSITION, 3), I = read(p.indices, 1); for (let k = 0; k < j.accessors[p.indices].count; k++) soup.push(P(I(k, 0), 0), P(I(k, 0), 1), P(I(k, 0), 2)); }
  lifted += unflush(soup, 0.003);
  let at0 = 0;
  const i0 = idx.length, v0 = pos.length / 3;
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const m of j.meshes)
    for (const p of m.primitives) {
      const N = read(p.attributes.NORMAL, 3), T = read(p.attributes.TEXCOORD_0, 2), I = read(p.indices, 1);
      const tri = [];
      for (let k = 0; k < j.accessors[p.indices].count; k++) {
        const n = I(k, 0);
        const xyz = [0, 1, 2].map(() => Math.round(soup[at0++] * 4096));
        const nn = [0, 1, 2].map((c) => Math.round(N(n, c) * 127));
        const u = Math.min(0.9999, Math.max(0, T(n, 0))), v = Math.min(0.9999, Math.max(0, T(n, 1)));
        const cell = Math.floor(v * 4) * 16 + Math.floor(u * 16);
        // its sign with a green cross left out, the plate and all: Westbay has a pharmacy and a hospital of its own
        if (name === 'building-n') {
          const c0 = (at0 / 3 - 1) - ((at0 / 3 - 1) % 3);
          const inSign = (q) => soup[q * 3] > -0.62 && soup[q * 3] < -0.4 && Math.abs(soup[q * 3 + 1] - 1.6) < 0.2 && Math.abs(soup[q * 3 + 2] + 0.31) < 0.2;
          if (inSign(c0) && inSign(c0 + 1) && inSign(c0 + 2)) {
            dropped++;
            continue;
          }
        }
        const t = Math.round(((v * 4) % 1) * 255);
        const key = [...xyz, ...nn, cell, t].join();
        let at = seen.get(key);
        if (at === undefined) {
          at = pos.length / 3 - v0;
          seen.set(key, at);
          pos.push(...xyz);
          nrm.push(...nn);
          ink.push(cell, t);
          for (let c = 0; c < 3; c++) {
            lo[c] = Math.min(lo[c], xyz[c] / 4096);
            hi[c] = Math.max(hi[c], xyz[c] / 4096);
          }
        }
        idx.push(at);
        tri.push([xyz.map((x) => x / 4096), cell]);
        if (tri.length === 3) {
          const [A, B, C] = tri.map((q) => q[0]);
          const e = B.map((x, c) => x - A[c]), f = C.map((x, c) => x - A[c]);
          const s = Math.hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]) / 2;
          area.set(tri[0][1], (area.get(tri[0][1]) ?? 0) + s);
          tri.length = 0;
        }
      }
    }
  if (pos.length / 3 - v0 > 65535) throw new Error(name + ': too many corners');
  models.push({ name, v0, v: pos.length / 3 - v0, i0, i: idx.length - i0, lo: lo.map((x) => +x.toFixed(3)), hi: hi.map((x) => +x.toFixed(3)) });
}
const bytes = Buffer.concat([Buffer.from(Int16Array.from(pos).buffer), Buffer.from(Uint16Array.from(idx).buffer), Buffer.from(Int8Array.from(nrm).buffer), Buffer.from(Uint8Array.from(ink).buffer)]);
const used = [...area].sort((a, b) => b[1] - a[1]);
const text = `// Made by scripts/city-kit-pack.mjs, not by hand: the buildings of Kenney's "City Kit (Commercial)" 2.1 (kenney.nl, CC0).
// Read by cityKit.ts only.
export const KIT_CORNERS = ${pos.length / 3};
export const KIT_INDICES = ${idx.length};
export const KIT_PALETTE: readonly (readonly [string, string])[] = ${JSON.stringify(palette)};
export const KIT_MODELS: readonly { name: string; v0: number; v: number; i0: number; i: number; lo: readonly number[]; hi: readonly number[] }[] = [
${models.map((m) => '  ' + JSON.stringify(m).replace(/"(\w+)":/g, '$1: ').replace(/"/g, "'").replace(/,(?=\w+: )/g, ', ') + ',').join('\n')}
];
`;
writeFileSync('src/features/town/three/scene/cityKitData.ts', text);
// the geometry (int16 positions, uint16 indices, int8 normals, uint8 ink) in three files: a chunk stays under 500 kB
const b64 = bytes.toString('base64');
const third = Math.ceil(b64.length / 3);
for (let i = 0; i < 3; i++) writeFileSync(`src/features/town/three/scene/cityKitBytes${i + 1}.ts`, `// Made by scripts/city-kit-pack.mjs, not by hand: part ${i + 1} of 3 of the City Kit's geometry (cityKitStore.ts fetchKit).\nexport default '${b64.slice(i * third, (i + 1) * third)}';\n`);
console.log(`${models.length} buildings, ${lifted} faces lifted off others, ${dropped / 3} triangles of a sign left out, ${pos.length / 3} corners, ${idx.length / 3} triangles, ${((text.length + b64.length) / 1024).toFixed(0)} kB (${(gzipSync(text + b64).length / 1024).toFixed(0)} kB gzipped)`);
for (const [c, a] of used) console.log('  swatch', c, palette[c].join(' → '), 'area', a.toFixed(1));

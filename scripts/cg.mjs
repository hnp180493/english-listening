#!/usr/bin/env node
/**
 * The romance routes' event CGs (docs/portraits/cg.md): ONE landscape picture per big moment, listed in src/data/cg.ts
 * (the town's) and src/data/city/cg.ts (Westbay's).
 *
 * Takes what the owner made in a free AI chat from portraits-src/cg/ (png / jpg / jpeg / webp), named by the CG's id
 * ("lily-cg-sunrise.png"; capitals, spaces and Vietnamese marks are fine: "Lily CG Sunrise.PNG"), and makes
 * public/cg/<id>.webp: at most MAX_W × MAX_H px, the shape kept, compressed to WebP. Then it writes
 * src/features/town/cg/cgFiles.ts, the list the app reads (each picture's hash and size), from every picture in
 * public/cg whose id is still in the registry.
 *
 * The pictures are drawn on a canvas in headless Microsoft Edge (or Chrome), like scripts/portraits.mjs: no image
 * library to install.
 *
 *   npm run cg                      (from portraits-src/cg/)
 *   npm run cg -- --from "D:\x"     (from another folder)
 *   npm run cg -- --list-only       (only write the list again from public/cg)
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser } from './portraits.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
/** The registry's files, in the order data/cg.ts CGS lists them: the town's, then Westbay's. */
const REGISTRY = [join(ROOT, 'src', 'data', 'cg.ts'), join(ROOT, 'src', 'data', 'city', 'cg.ts')];
const OUT_DIR = join(ROOT, 'public', 'cg');
const LIST_FILE = join(ROOT, 'src', 'features', 'town', 'cg', 'cgFiles.ts');
/** The picture's largest size: sharp on a laptop's big view, about 150–300 kB. */
export const MAX_W = 1600;
export const MAX_H = 1000;
const QUALITY = 0.86;
const EXT = new Set(['.png', '.jpg', '.jpeg', '.webp']);

/** The CG ids of the registry (src/data/cg.ts, then src/data/city/cg.ts), in its order. */
export function registryIds(source = REGISTRY.map((f) => readFileSync(f, 'utf8')).join('\n')) {
  return [...source.matchAll(/\bid:\s*'([a-z0-9][a-z0-9-]*)'/g)].map((m) => m[1]);
}

/** "Lily CG Sunrise.PNG" → 'lily-cg-sunrise' when that is a CG of the registry; null otherwise (or not a picture). */
export function cgIdOf(file, ids) {
  const ext = extname(file).toLowerCase();
  if (!EXT.has(ext)) return null;
  const id = file
    .slice(0, -ext.length)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-');
  return ids.includes(id) ? id : null;
}

/** The width and height of a WebP file (VP8, VP8L or VP8X; any Uint8Array, a Buffer too); null when it is not one. */
export function webpSize(buf) {
  const ascii = (a, b) => String.fromCharCode(...buf.subarray(a, b));
  if (buf.length < 30 || ascii(0, 4) !== 'RIFF' || ascii(8, 12) !== 'WEBP') return null;
  const v = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const u24 = (o) => v.getUint8(o) | (v.getUint8(o + 1) << 8) | (v.getUint8(o + 2) << 16);
  const kind = ascii(12, 16);
  if (kind === 'VP8X') return { w: 1 + u24(24), h: 1 + u24(27) };
  if (kind === 'VP8 ') return { w: v.getUint16(26, true) & 0x3fff, h: v.getUint16(28, true) & 0x3fff };
  if (kind === 'VP8L') {
    const b = v.getUint32(21, true);
    return { w: 1 + (b & 0x3fff), h: 1 + ((b >>> 14) & 0x3fff) };
  }
  return null;
}

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
}

/** The page-side drawing: the picture made at most maxW × maxH, its shape kept → { url (WebP data URL), w, h }. */
const DRAW = `async (src, maxW, maxH, quality) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  const k = Math.min(1, maxW / img.naturalWidth, maxH / img.naturalHeight);
  const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, 0, 0, w, h);
  return { url: c.toDataURL('image/webp', quality), w, h, from: [img.naturalWidth, img.naturalHeight] };
}`;

const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const dataUrl = (file) => `data:${MIME[extname(file).toLowerCase()]};base64,${readFileSync(file).toString('base64')}`;

/** public/cg → the list file the app imports (the registry's CGs only, in its order). */
function writeList(ids) {
  const rows = [];
  for (const id of ids) {
    const file = join(OUT_DIR, `${id}.webp`);
    if (!existsSync(file)) continue;
    const buf = readFileSync(file);
    const size = webpSize(buf);
    if (!size) continue;
    rows.push(`  ${JSON.stringify(id)}: { v: ${JSON.stringify(createHash('sha1').update(buf).digest('hex').slice(0, 10))}, w: ${size.w}, h: ${size.h} }`);
  }
  writeFileSync(
    LIST_FILE,
    `// Written by scripts/cg.mjs (npm run cg): the event CGs drawn so far (public/cg/<id>.webp, docs/portraits/cg.md), each
// with a hash of the file (a new picture is fetched again) and its size in px. Not edited by hand.

import type { CgFile } from './cgPicture';

export const CG_FILES: Readonly<Record<string, CgFile>> = {${rows.length ? `\n${rows.join(',\n')},\n` : ''}};
`,
  );
  return rows.length;
}

async function main() {
  const ids = registryIds();
  if (process.argv.includes('--list-only')) {
    console.log(`Xong. Có tranh: ${writeList(ids)}/${ids.length} CG.`);
    return;
  }
  const from = arg('from', join(ROOT, 'portraits-src', 'cg'));
  if (!existsSync(from)) {
    console.error(`Chưa có thư mục ${from}. Bỏ tranh vào đó (docs/portraits/cg.md) rồi chạy lại.`);
    process.exit(1);
  }
  const jobs = [];
  const skipped = [];
  for (const f of readdirSync(from).sort()) {
    const id = cgIdOf(f, ids);
    if (id) jobs.push({ id, file: join(from, f), name: f });
    else if (EXT.has(extname(f).toLowerCase())) skipped.push(f);
  }
  if (!jobs.length) {
    console.error(`Không thấy tranh nào đặt tên đúng trong ${from} (ví dụ lily-cg-sunrise.png). Các tên: ${ids.join(', ')}`);
    process.exit(1);
  }
  mkdirSync(OUT_DIR, { recursive: true });
  const page = await openBrowser();
  try {
    await page.run(`window.__draw = ${DRAW}; true`);
    for (const j of jobs) {
      const out = await page.run(`window.__draw(${JSON.stringify(dataUrl(j.file))}, ${MAX_W}, ${MAX_H}, ${QUALITY})`);
      if (typeof out?.url !== 'string' || !out.url.startsWith('data:image/webp')) throw new Error(`Không đổi được tranh ${j.name}`);
      const bytes = Buffer.from(out.url.split(',')[1], 'base64');
      writeFileSync(join(OUT_DIR, `${j.id}.webp`), bytes);
      const wide = out.w / out.h;
      console.log(`  ${j.id}.webp  ${out.w}×${out.h}  ${(bytes.length / 1024).toFixed(0)} kB${wide < 1.3 ? '  (tranh không nằm ngang: trong cảnh sẽ bị cắt bớt trên dưới)' : ''}`);
    }
  } finally {
    await page.close();
  }
  const n = writeList(ids);
  console.log(`Xong. Có tranh: ${n}/${ids.length} CG.`);
  if (skipped.length) console.log(`Bỏ qua (tên không khớp CG nào): ${skipped.join(', ')}. Các tên: ${ids.join(', ')}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
}

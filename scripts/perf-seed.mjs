// Writes a SYNTHETIC heavy learner's localStorage dump ({ fullKey: rawString }) for performance tests.
//   node scripts/perf-seed.mjs [--now 2026-12-25T12:00:00Z] [--out .perf/heavy.json]
// Deterministic for one --now (on one machine's time zone). The data itself: ./perf-seed.entry.ts.

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const now = Date.parse(arg('now', '2026-12-25T12:00:00Z'));
if (!Number.isFinite(now)) throw new Error('--now: not a date');
const out = resolve(root, arg('out', '.perf/heavy.json'));

const fakeStorage = () => {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
    clear: () => m.clear(),
    key: (i) => [...m.keys()][i] ?? null,
    get length() {
      return m.size;
    },
  };
};
globalThis.window = { localStorage: fakeStorage(), sessionStorage: fakeStorage(), addEventListener() {}, removeEventListener() {} };
globalThis.localStorage = globalThis.window.localStorage;

const { module } = await runnerImport('/scripts/perf-seed.entry.ts', { root, configFile: false, logLevel: 'error', server: { hmr: false, ws: false } });
const { dump, rows, problems } = module.build(now);

await mkdir(dirname(out), { recursive: true });
await writeFile(out, JSON.stringify(dump));

console.table(rows.map((r) => ({ key: r.key, kB: Number(r.kB.toFixed(1)), made: r.made, kept: r.kept, entries: r.what })));
const chars = Object.entries(dump).reduce((n, [k, v]) => n + k.length + v.length, 0);
console.log(`${Object.keys(dump).length} keys, ${(chars / 1e6).toFixed(2)} M characters -> ${out}`);
if (problems.length) console.log(`PROBLEMS:\n  ${problems.join('\n  ')}`);
if (chars >= 5_000_000) console.log('TOO BIG for localStorage');
process.exit(problems.length || chars >= 5_000_000 ? 1 : 0);

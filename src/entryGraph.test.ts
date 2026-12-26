// What the first screen downloads: a page that needs one number of the town must not import the town's rules, which
// bring every story, date and job with them (~800 kB gzipped sat in front of Home until 2026-12-25). This walks the static
// imports from the source, so it says which import did it before anything is built.
// @ts-expect-error node is only there while the tests run
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
// @ts-expect-error node is only there while the tests run
import { basename, dirname, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

interface Specifier {
  importKind?: string;
  exportKind?: string;
}
interface Statement {
  type: string;
  importKind?: string;
  exportKind?: string;
  source?: { value: string } | null;
  specifiers?: Specifier[];
}
// (as a string: vite's own types bring node's into the whole program, where the app's code must not see them)
const { parseSync } = (await import('vite' as string)) as { parseSync(file: string, src: string): { program: { body: Statement[] } } };

const ROOT = resolve('.') as string;
const rel = (file: string) => relative(ROOT, file).replaceAll('\\', '/');

/** The town's store and the content that comes with it. */
const TOWN = /^src\/(core\/town\/store\.ts$|data\/(romance|stories|gold|quickChats|streetTalks|cases|gossip|city\/(romance|jobs|dispatch))\/|data\/(town|townStories|townGifts|townStreet|townCafe|townDeliveries)\.ts$)/;

function resolveImport(from: string, spec: string): string | null {
  if (!spec.startsWith('.')) return null;
  const base = resolve(dirname(from), spec);
  return ['', '.ts', '.tsx', '/index.ts', '/index.tsx'].map((end) => base + end).find((p) => existsSync(p) && statSync(p).isFile()) ?? null;
}

/** The files of an eager import.meta.glob; a pattern this does not understand fails the test instead of passing unseen. */
function globbed(file: string, src: string): string[] {
  const out: string[] = [];
  // (comments speak of import.meta.glob too: only a call counts)
  for (const call of src.matchAll(/import\.meta\.glob(?:<[^(]*>)?\(\s*(\[[^\]]*\]|'[^']*')([^)]*)\)/g)) {
    if (!/eager:\s*true/.test(call[2]) || /\?(raw|url)/.test(call[2])) continue;
    const patterns = [...call[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
    const not = patterns.filter((p) => p.startsWith('!')).map((p) => basename(p));
    for (const p of patterns.filter((q) => !q.startsWith('!'))) {
      if (!/^\.{1,2}\/[^*]*\*\.tsx?$/.test(p)) throw new Error(`${rel(file)}: glob ${p} is not understood here`);
      const dir = resolve(dirname(file), dirname(p));
      const end = basename(p).slice(1);
      for (const name of readdirSync(dir)) {
        if (name.endsWith(end) && !/\.test\.tsx?$/.test(name) && !not.includes(name)) out.push(resolve(dir, name));
      }
    }
  }
  return out;
}

const known = new Map<string, string[]>();
/** What a file loads with it: its imports of values (never types, never a lazy import()) and its eager globs. */
function imports(file: string): string[] {
  const had = known.get(file);
  if (had) return had;
  const out: string[] = [];
  known.set(file, out);
  if (!/\.tsx?$/.test(file)) return out;
  const src = readFileSync(file, 'utf8');
  for (const node of parseSync(file, src).program.body) {
    // (an import, or an export … from)
    if (!node.source || node.importKind === 'type' || node.exportKind === 'type') continue;
    const names = node.specifiers ?? [];
    if (names.length > 0 && names.every((n) => n.importKind === 'type' || n.exportKind === 'type')) continue;
    const to = resolveImport(file, node.source.value);
    if (to) out.push(to);
  }
  out.push(...globbed(file, src));
  return out;
}

/** Every file loaded with `start`, each with the file that brought it. */
function loadedWith(start: string): Map<string, string | null> {
  const from = new Map<string, string | null>([[resolve(ROOT, start), null]]);
  // (a Map walks what is added while it is walked)
  for (const file of from.keys()) {
    for (const next of imports(file)) if (!from.has(next)) from.set(next, file);
  }
  return from;
}

/** The import paths from `start` to the town, nearest first (a few of them say enough). */
function pathsToTown(start: string): string[] {
  const from = loadedWith(start);
  const path = (file: string) => {
    const steps: string[] = [];
    for (let at: string | null | undefined = file; at; at = from.get(at)) steps.unshift(rel(at));
    return steps.join('\n  > ');
  };
  return [...from.keys()].filter((f) => TOWN.test(rel(f))).slice(0, 3).map(path);
}

describe('what loads without the town', () => {
  it('the walk sees the town where it is, its globbed files too', () => {
    const store = [...loadedWith('src/core/town/store.ts').keys()].map(rel);
    expect(store).toEqual(expect.arrayContaining(['src/data/town.ts', 'src/data/gold/index.ts', 'src/data/city/romance/index.ts', 'src/data/city/romance/tess.ts']));
  });
  it('the app itself, with Home', () => {
    expect(loadedWith('src/main.tsx').size).toBeGreaterThan(100);
    expect(pathsToTown('src/main.tsx')).toEqual([]);
  });
  it('the list of English words comes with the pages that check typing', () => {
    const words = 'src/core/dictation/realWords.ts';
    const has = (start: string) => [...loadedWith(start).keys()].map(rel).includes(words);
    expect(has('src/features/dictation/DictationPage.tsx')).toBe(true);
    expect(has('src/main.tsx')).toBe(false);
  });
  it('Tiến độ', () => {
    expect(pathsToTown('src/features/stats/StatsPage.tsx')).toEqual([]);
  });
  it('Chép chính tả', () => {
    expect(pathsToTown('src/features/dictation/DictationPage.tsx')).toEqual([]);
  });
});

/// <reference types="vitest/config" />
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { constants, setPriority } from 'node:os'
import { dirname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, runnerImport, type HtmlTagDescriptor, type Plugin, type Rollup, type UserConfig } from 'vite'
import { compactAudioManifest } from './scripts/compactManifest.mjs'

type OutputBundle = Rollup.OutputBundle

/**
 * Pages whose files are cached on first use, not at install: the town and Westbay (three.js, the avatars, the stories'
 * panels, the jobs' panels…: several MB only a learner who opens the town needs) and the hidden admin sandbox (its
 * preview sheets load the town's 3D). Matched on the chunk's facade module (a page's lazy import in App.tsx).
 */
const LAZY_PAGE = /[/\\]src[/\\]features[/\\](town[/\\]TownRoute\.tsx|admin[/\\]AdminPage\.tsx|admin[/\\]seed\.ts)$/

/**
 * Splits the build's /assets/ files into `assets` (precached at install) and `lazy` (cached on first use), from the
 * chunk graph itself: precached is everything the entry reaches by static or dynamic import without entering a
 * LAZY_PAGE chunk or an English dictionary (`en-*`, loaded only in English mode), with the CSS and assets those
 * chunks import. So the other pages work offline after install, with whatever town data they import themselves
 * (Ôn tập's session plan reads Westbay's jobs and the stories: static imports, so
 * they must be there). A non-chunk asset no chunk claims (a font of index.css) is precached. Only files `exists`
 * accepts are listed (Vite drops the empty JS of a CSS-only chunk after generateBundle).
 */
function splitPrecache(bundle: OutputBundle, exists: (file: string) => boolean): { assets: string[]; lazy: string[] } {
  const all = Object.keys(bundle)
    .filter((f) => f.startsWith('assets/') && !f.endsWith('.map') && exists(f))
    .sort()
  const chunk = (f: string) => {
    const out = bundle[f]
    return out?.type === 'chunk' ? out : undefined
  }
  const boundary = (f: string) => {
    const c = chunk(f)
    return !!c && (c.name.startsWith('en-') || LAZY_PAGE.test(c.facadeModuleId ?? ''))
  }
  const kept = new Set<string>()
  const walk = (f: string) => {
    const c = chunk(f)
    if (!c || kept.has(f)) return
    kept.add(f)
    for (const i of c.imports) walk(i)
    for (const d of c.dynamicImports) if (!boundary(d)) walk(d)
  }
  for (const f of Object.keys(bundle)) if (chunk(f)?.isEntry) walk(f)
  // CSS and assets: precached when a kept chunk imports them, lazy when only lazy chunks do
  const needed = new Set<string>()
  const claimed = new Set<string>()
  for (const f of Object.keys(bundle)) {
    const meta = chunk(f)?.viteMetadata
    if (!meta) continue
    for (const a of [...meta.importedCss, ...meta.importedAssets]) {
      claimed.add(a)
      if (kept.has(f)) needed.add(a)
    }
  }
  const precached = (f: string) => (chunk(f) ? kept.has(f) : needed.has(f) || !claimed.has(f))
  return { assets: all.filter(precached), lazy: all.filter((f) => !precached(f)) }
}

/**
 * Stamps public/sw.js (copied to the build output) with every emitted /assets/ file and a build id.
 * The app is code-split, so index.html only names the entry chunk; the service worker needs the full
 * list to precache the lazy page chunks for offline use. What only the town / Westbay, the admin sandbox or English
 * mode load is listed apart as `lazy` (splitPrecache): cached on first use, not downloaded at install for every
 * visitor. See the header of public/sw.js.
 */
function swBuildManifest(): Plugin {
  let outDir = 'dist'
  return {
    name: 'nna-sw-build-manifest',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    async writeBundle(_options, bundle) {
      // the final bundle: Vite drops the empty JS of a CSS-only chunk (cafe, friends, shift…) after generateBundle,
      // so the list is made here, and only of files really written
      const { assets, lazy } = splitPrecache(bundle, (f) => existsSync(resolve(outDir, f)))
      const file = resolve(outDir, 'sw.js')
      const src = await readFile(file, 'utf8')
      const re = /\/\/ @build-manifest-start[^\n]*\n[\s\S]*?\/\/ @build-manifest-end/
      if (!re.test(src)) this.error('public/sw.js: build-manifest markers not found')
      const id = createHash('sha256').update([...assets, ...lazy].join('\n')).digest('hex').slice(0, 10)
      const stamped = `// @build-manifest-start (stamped by vite.config.ts)\nconst BUILD = ${JSON.stringify({ id, assets, lazy })};\n// @build-manifest-end`
      await writeFile(file, src.replace(re, stamped))
    },
  }
}

/** What src/site/index.ts exports (that file is type-checked with the app, not with this config). */
interface SiteModule {
  buildSite(input: { tokensCss: string; pageCss: string; clips: Record<string, unknown>; fonts: string[] }): { files: { path: string; content: string }[]; clips: number; missing: number }
  homeHead(description: string): { title: string; tags: HtmlTagDescriptor[] }
}

/**
 * What search engines and chat apps read (src/site, docs/seo.md), web build only: a static page per lesson in
 * `bai-hoc/`, the sitemap, and the title, canonical, og: and JSON-LD tags of index.html. Written as files after the
 * bundle, so nothing of it is in the app's chunks, in the service worker's list or in the portable file.
 */
function sitePages(): Plugin {
  const root = fileURLToPath(new URL('.', import.meta.url))
  let outDir = 'dist'
  let site: Promise<SiteModule> | undefined
  const load = () => (site ??= runnerImport<SiteModule>('/src/site/index.ts', { root, configFile: false, logLevel: 'error', server: { hmr: false, ws: false } }).then((r) => r.module))
  return {
    name: 'nna-site-pages',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        const description = /<meta\s+name="description"\s+content="([^"]+)"/.exec(html)?.[1]
        if (!description || !/<title>[^<]*<\/title>/.test(html)) throw new Error('index.html: thiếu <title> hoặc description (src/site cần cả hai)')
        const { title, tags } = (await load()).homeHead(description)
        return { html: html.replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`), tags }
      },
    },
    async writeBundle(_options, bundle) {
      const [tokensCss, pageCss, manifest] = await Promise.all(['src/index.css', 'src/site/page.css', 'public/audio/manifest.json'].map((f) => readFile(resolve(root, f), 'utf8')))
      const { files, clips, missing } = (await load()).buildSite({
        tokensCss,
        pageCss,
        clips: (JSON.parse(manifest) as { clips: Record<string, unknown> }).clips,
        fonts: Object.keys(bundle).filter((f) => f.endsWith('.woff2')),
      })
      for (const f of files) {
        const to = resolve(outDir, f.path)
        await mkdir(dirname(to), { recursive: true })
        await writeFile(to, f.content)
      }
      this.info(`${files.length} file cho máy tìm kiếm, ${clips} dòng nghe được, ${missing} dòng chưa có clip`)
    },
  }
}

/**
 * Web build only: audio/clips.json, the clip manifest in a quarter of the bytes (scripts/compactManifest.mjs), which is what
 * the app asks for (src/core/audioManifest.ts). manifest.json still ships next to it: tabs of an earlier deploy read it.
 */
function compactClips(): Plugin {
  return {
    name: 'nna-compact-clips',
    apply: 'build',
    async generateBundle() {
      const manifest = await readFile(fileURLToPath(new URL('./public/audio/manifest.json', import.meta.url)), 'utf8')
      this.emitFile({ type: 'asset', fileName: 'audio/clips.json', source: JSON.stringify(compactAudioManifest(JSON.parse(manifest))) })
    },
  }
}

/** Vite's usual warning for a chunk over this size (kB, minified). */
const CHUNK_WARN_KB = 500

/**
 * The size warning for every chunk except three.js: three (the 3D town) is one file of about 580 kB, loaded only
 * by the town page and unchanged between deploys, so the web build raises Vite's own limit just above it
 * (chunkSizeWarningLimit) and this check keeps the usual 500 kB for every other chunk.
 */
function chunkSizeGuard(): Plugin {
  return {
    name: 'nna-chunk-size-guard',
    apply: 'build',
    generateBundle(_options, bundle) {
      for (const [file, out] of Object.entries(bundle)) {
        if (out.type !== 'chunk' || out.name === 'three') continue
        const kb = Buffer.byteLength(out.code) / 1000
        if (kb > CHUNK_WARN_KB) this.warn(`${file} is ${kb.toFixed(0)} kB (over ${CHUNK_WARN_KB} kB): split it, or group it in vite.config.ts`)
      }
    },
  }
}

/** Intermediate output of `vite build --mode portable`; scripts/build-portable.mjs (same path there) inlines it into one HTML file. */
const PORTABLE_BUILD_DIR = 'node_modules/.portable-build'

/**
 * Portable mode (`npm run portable`): one JS bundle + one CSS file, no public/ copy, no service worker.
 * Chrome/Edge refuse module scripts and dynamic import() of sibling files on file:// (null origin),
 * so every lazy page must land in the entry chunk and scripts/build-portable.mjs then inlines it all
 * (every asset as a data: URI). three.js (the 3D town) is part of that one bundle.
 */
const portableBuild: UserConfig['build'] = {
  outDir: PORTABLE_BUILD_DIR,
  emptyOutDir: true,
  copyPublicDir: false,
  cssCodeSplit: false,
  modulePreload: false,
  assetsInlineLimit: () => true,
  chunkSizeWarningLimit: 4096, // one ~3 MB bundle (three.js included) is the point of this build
  rolldownOptions: {
    output: { codeSplitting: false },
  },
}

/**
 * Web build: React and the built-in course content get their own chunks. A deploy usually changes app code only,
 * so a returning learner re-downloads just that chunk (the hashed react / content files stay the same). Only
 * content the entry chunk already needs is grouped, so nothing extra is downloaded up front.
 * three.js (the 3D town) gets its own chunk too, loaded only with the town page (nothing else imports it): it does
 * not change between deploys, and the rest of the app never downloads it (the service worker caches it on first
 * use, not at install: swBuildManifest lists it as `lazy`).
 */
const webBuild: UserConfig['build'] = {
  // only three.js is over the usual 500 kB; chunkSizeGuard keeps that limit for every other chunk
  chunkSizeWarningLimit: 660,
  rolldownOptions: {
    output: {
      codeSplitting: {
        // A group takes only the modules its test matches, not what they import: with the default (true) the `vrm` group
        // had taken core/storage.ts, core/admin.ts and the town's people code, and `romance` took i18n/lang.ts, so the
        // entry imported those chunks and every page downloaded three.js, the avatars' code and the town's stories
        includeDependenciesRecursively: false,
        groups: [
          { name: 'react', test: /node_modules[/\\](react|react-dom|scheduler)[/\\]/ },
          // the town's episodes and the residents' arcs (data/stories, "Thân thiết"): over 200 kB of their own
          { name: 'stories', test: /src[/\\]data[/\\](townStories|townGifts|stories[/\\])/ },
          // married life's drama packs (data/romance/drama, docs/marriage-plan.md): one per partner, too big to share
          { name: 'romance-drama', test: /src[/\\]data[/\\]romance[/\\]drama[/\\]/, priority: 1 },
          // the text scenes of courtship, marriage and children (data/romance, docs/town.md §15) and the street meetings
          { name: 'romance', test: /src[/\\]data[/\\](romance[/\\]|streetTalks[/\\]|cases[/\\]|townStreet|townCafe|townDeliveries)/ },
          // the six women's own routes (and Zoe's Max scenes, which her file imports): data only, they import types alone.
          // With the dates 4–10 the shared chunk had reached 750 kB (2026-12-22)
          { name: 'romance-women', test: /src[/\\]data[/\\]romance[/\\](park|cinema|maxDrama|cafe|clinic|friend|office)\.ts$/, priority: 1 },
          { name: 'content', test: /src[/\\]data[/\\](courses[/\\]|lessons|sentences|chunks|realClips)/ },
          // the rooms indoors (three/interiors: 14 rooms, the hideout, warehouse fifteen) with the two helpers they build from
          // (three/scene/palette3d.ts, merge.ts), out of the TownRoute chunk, which had reached 500 kB (2026-11-29). Closed:
          // they import only three.js and each other, so they can never make two chunks import each other. Married life's
          // rules were tried first and did (TownRoute -> romance-core -> TownRoute); with core/town/life.ts in such a group
          // the home page preloaded the courtship's scenes (the entry reads life.ts through core/syncMerge)
          // Westbay's looks (city/cityLooks.ts), imported by the town too (a Westbay spouse on Saturdays): a chunk of its own,
          // so it is never put with a module town-people imports (it calls into town-people when it loads: in one chunk with
          // portraitSheet the two imported each other and the town showed the error card, 2026-11-29)
          { name: 'city-looks', test: /src[/\\]features[/\\]town[/\\]city[/\\]cityLooks\.ts$/, priority: 1 },
          // + where the learner's things stand (home/homeArrange.ts: the room myhome builds from it; it imports only the
          // room's layout), else town-rooms imported TownRoute and the two made a circle (2026-11-30)
          { name: 'town-rooms', test:/src[/\\]features[/\\]town[/\\](three[/\\](interiors[/\\](?!.*\.test\.)|scene[/\\](palette3d|merge)\.ts$)|home[/\\]homeArrange\.ts$)/, priority: 1 },
          // the town's simulation (engine/sim.ts, 210 kB of source, with the four small modules it reads and the study
          // sites' data): out of the TownRoute chunk, which had reached 560 kB (2026-12-22). They import only core/town
          // rules and data, nothing of the page
          { name: 'town-sim', test: /src[/\\](features[/\\]town[/\\]engine[/\\](sim|extraDecor|gait|life|palette|rideMove)\.ts$|data[/\\]motivationSites\.ts$)/, priority: 1 },
          // the game's own icons and where the drawn people are cut out (skin/GameIcon, portraitCuts.ts): data and pictures that
          // import nothing of the page, out of the TownRoute chunk, which the new look had taken to 518 kB (2026-12-22)
          { name: 'town-skin', test: /src[/\\]features[/\\]town[/\\](skin[/\\](GameIcon|iconOf|bustCell|talkStand)\.tsx?$|portraitCuts\.ts$)/, priority: 1 },
          // the land round the walked map (the sea's floor, the mountains, the far city, clouds, birds) and what grows on
          // the map itself: out of the TownRoute chunk, which had reached 500 kB again (2026-12-23). Only the 3D stage
          // imports them; what they import (three.js, town-rooms, the props' chunk) imports none of them
          { name: 'town-land', test: /src[/\\]features[/\\]town[/\\]three[/\\]scene[/\\](backdrop|birds|clouds|farCity|farCity3d|fields|growth|landmarks|rail|seaLife|villageLight)\.ts$/, priority: 1 },
          // what the town says about the learner's own life (data/gossip, docs/marriage-plan.md §17): data only, types imported
          { name: 'gossip', test: /src[/\\]data[/\\]gossip[/\\]/ },
          // Westbay's jobs and the dispatch office's calls (data/city/jobs, data/city/dispatch): read by Ôn tập's catalog
          // too (core/review/catalog.ts), so they were a 559 kB chunk shared with the review code: chunks of their own, by
          // act (all of them together are over 500 kB)
          { name: 'city-jobs-2', test: /src[/\\]data[/\\]city[/\\]jobs[/\\]act2/, priority: 1 },
          { name: 'city-jobs-3', test: /src[/\\]data[/\\]city[/\\]jobs[/\\](act3|side)/, priority: 1 },
          // names.ts stays out: it reads the city's map (data/cityWorld.ts), which only the town needs, and in here it made
          // Ôn tập load the map and fill Westbay's streets, 160 ms of a phone's first open (2026-12-25)
          { name: 'city-jobs', test: /src[/\\]data[/\\]city[/\\](jobs[/\\]|dispatch[/\\](?!(places|names)\.ts$))/ },
          // the places the jobs and the map both read: two data files that import types alone, in a chunk of their own.
          // With the scanner's clip list they tied city-jobs to the map; in city-jobs the clip list would import the jobs
          // (the two importing each other failed smoke, 2026-12-12)
          { name: 'city-spots', test: /src[/\\]data[/\\]city[/\\](dispatch[/\\]places|warehouses)\.ts$/, priority: 1 },
          // Westbay's eight routes (2026-12-10: Tess, Claire and Amira rewritten took the shared chunk they sat in over 500 kB)
          { name: 'city-romance', test: /src[/\\]data[/\\]city[/\\]romance[/\\]/, priority: 1 },
          { name: 'city-romance-2', test: /src[/\\]data[/\\]city[/\\]romance[/\\](tess|claire|priya|amira)\.ts$/, priority: 2 },
          // three.js, all but its glTF loader (that is the VRoid people's alone): its core stays here, not with the loader
          { name: 'three', test: /node_modules[/\\]three[/\\](?!examples[/\\]jsm[/\\]loaders[/\\]GLTFLoader)/, priority: 3 },
          // the VRoid people (features/town/three/chars/vrmBody.ts: three-vrm and the glTF loader), loaded only when a
          // resident with an avatar is on the stage and the learner wants avatars; the old and the children's Quaternius
          // bodies (chars/quatBody.ts: it uses the same glTF loader) with them. Every module that imports three-vrm or the
          // loader is in here (vrmLoader, vrmClips, vrmGarments, vrmOutfits, and vrmBody's own helpers): one left in town-people made the two
          // chunks import each other, and the browser ran vrmBody before chars/anim.ts ("reading 'hips'" of undefined,
          // 2026-11-28; `npm run smoke` and scripts/chunk-cycles.mjs catch it now)
          { name: 'vrm', test: /node_modules[/\\](@pixiv[/\\]three-vrm|three[/\\]examples[/\\]jsm[/\\]loaders[/\\]GLTFLoader)|src[/\\]features[/\\]town[/\\]three[/\\]chars[/\\](vrmBody|vrmLoader|quatBody|vrmClips|vrmGarments|vrmOutfits|clothClear|vrmWedding|vrmAge|vrmHair|vrmGait|handGrip)\.ts/, priority: 2 },
          // the town's people (bodies, faces, hair, portraits; three/chars) and the offscreen studio their portraits are
          // drawn in (three/offscreen.ts: left out, it went to the thumbnails' chunk, which imports this one)
          { name: 'town-people', test: /src[/\\]features[/\\]town[/\\]three[/\\](chars[/\\]|offscreen\.ts)/, priority: 1 },        // the English dictionaries (src/i18n/en, docs/i18n.md): one chunk per bundle, loaded only in English mode
          { name: 'en-ui', test: /src[/\\]i18n[/\\]en[/\\]ui/ },
          { name: 'en-content', test: /src[/\\]i18n[/\\]en[/\\]content/ },
          // the lessons' and courses' own texts: with the town's places in it the content chunk had grown to 620 kB
          { name: 'en-courses', test: /src[/\\]i18n[/\\]en[/\\]content[/\\](course-[a-z]+|lessons|chunks|sentences|pairs|benchmark|benchmarkPool|realClips)\.ts/, priority: 1 },
          { name: 'en-town', test: /src[/\\]i18n[/\\]en[/\\]town/ },
          // the meanings of the English lines (docs/i18n.md §4): too big for one chunk, split by kind; the city's load with Westbay
          { name: 'en-town-arcs', test: /src[/\\]i18n[/\\]en[/\\]town[/\\]arc-[a-z]+-meaning/, priority: 1 },
          { name: 'en-town-romance', test: /src[/\\]i18n[/\\]en[/\\]town[/\\]romance-[a-z]+-meaning/, priority: 1 },
          // Westbay's eight routes (Priya's rewrite took the town's and the city's routes together over 500 kB)
          { name: 'en-city-romance', test: /src[/\\]i18n[/\\]en[/\\]town[/\\]romance-(amira|claire|jonah|kit|marcus|priya|rico|tess)-meaning/, priority: 2 },
          // … and four of them apart: the eight together were 630 kB (2026-12-22)
          { name: 'en-city-romance-2', test: /src[/\\]i18n[/\\]en[/\\]town[/\\]romance-(priya|rico|tess|claire)-meaning/, priority: 3 },
          // the courtship and married life's titles, settings and labels (town/romance-<who>.ts, docs/marriage-plan.md)
          { name: 'en-town-drama', test: /src[/\\]i18n[/\\]en[/\\]town[/\\]romance-[a-z]+\.ts/, priority: 1 },
          // Zoe's and Lily's are the two long ones: apart, the rest stays under 500 kB (2026-12-22)
          { name: 'en-town-drama-2', test: /src[/\\]i18n[/\\]en[/\\]town[/\\]romance-(cinema|park)\.ts/, priority: 2 },
          { name: 'en-town-talk', test: /src[/\\]i18n[/\\]en[/\\]town[/\\](?!arc-|romance-)[a-z-]+-meaning/, priority: 1 },
          // Westbay's own interface and scenes (town/city.ts): the town bundle went over 500 kB with the shared city events
          { name: 'en-town-city', test: /src[/\\]i18n[/\\]en[/\\]town[/\\]city\.ts/, priority: 1 },
          { name: 'en-city-jobs', test: /src[/\\]i18n[/\\]en[/\\]city[/\\]jobs/, priority: 1 },
          { name: 'en-city-seasons', test: /src[/\\]i18n[/\\]en[/\\]city[/\\]seasons/, priority: 1 },
          { name: 'en-city-talks', test: /src[/\\]i18n[/\\]en[/\\]city[/\\]talks/, priority: 1 },
          { name: 'en-city', test: /src[/\\]i18n[/\\]en[/\\]city/ },
        ],
      },
    },
  },
}

/**
 * The app's JSX runs through src/i18n/jsx-runtime.ts (React's runtime plus the English-mode translation of an
 * element's text, docs/i18n.md): every import of React's JSX runtime from the app's own files resolves to the
 * wrapper, which itself imports the real one. Packages in node_modules keep React's. Done by a resolver, not by
 * jsxImportSource: Vite pre-bundles a jsxImportSource as a dependency, which would give the wrapper a second copy
 * of the language state.
 */
function i18nJsx(): Plugin {
  const slashes = (p: string) => p.split(sep).join('/')
  const dir = slashes(fileURLToPath(new URL('./src/i18n/', import.meta.url)))
  const wrappers: Record<string, string> = {
    'react/jsx-runtime': `${dir}jsx-runtime.ts`,
    'react/jsx-dev-runtime': `${dir}jsx-dev-runtime.ts`,
  }
  return {
    name: 'nna-i18n-jsx',
    enforce: 'pre',
    resolveId(source, importer) {
      const wrapper = wrappers[source]
      if (!wrapper || !importer) return null
      const from = slashes(importer)
      if (from.includes('/node_modules/') || from.startsWith(`${dir}jsx-`)) return null
      return wrapper
    },
  }
}

// Tests give way to the owner's own programs (the workers inherit it).
if (process.env.VITEST) {
  try {
    setPriority(0, constants.priority.PRIORITY_BELOW_NORMAL)
  } catch {
    // not allowed here: the usual priority
  }
}

export default defineConfig(({ mode }) => {
  const portable = mode === 'portable'
  return {
    base: portable ? './' : '/',
    plugins: portable ? [i18nJsx(), react()] : [i18nJsx(), react(), swBuildManifest(), compactClips(), sitePages(), chunkSizeGuard()],
    build: portable ? portableBuild : webBuild,
    // dev: only this app. By default Vite scans every .html under the folder and watches every file, the agents' worktrees
    // (.claude/worktrees, dozens of copies of the app) and scratch folders too: it took 4.6 GB and stopped answering
    // (2026-12-17). The builds and public/audio too: a watcher a file, 36,000 clips in each, and the server did not answer for
    // minutes (a clip made while it runs is served after a restart). Anchored at this root: a worktree's own path has .claude in it.
    optimizeDeps: { entries: ['index.html'] },
    server: { watch: { ignored: ['.claude', '.tmp', '.audio-gen', '.assets-try', '.perf', 'art-src', 'dist', 'dist-probe', 'portable', 'public/audio'].map((d) => `${fileURLToPath(new URL(`./${d}`, import.meta.url)).split(sep).join('/')}/**`) } },
    test: {
      include: ['src/**/*.test.ts'],
      environment: 'node',
      // two at a time, not one per core: several agents test at once on the owner's machine, and it stopped answering
      // (2026-12-17). Alone on a machine: NNA_TEST_WORKERS=6 npx vitest run
      maxWorkers: Number(process.env.NNA_TEST_WORKERS) || 2,
    },
  }
})

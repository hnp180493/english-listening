import { describe, expect, it } from 'vitest';
import { LESSONS } from '../data/lessons';
import { HOME_TITLE, PAGES_DIR, SHARE_IMAGE, SITE_NAME, SITE_URL } from './config';
import { appLessonHref, buildSite, homeHead, pageUrl, tokenRules } from './index';
import { APP_ONLY_SECTIONS, INDEX_PAGE, LESSON_PAGES, REWRITES } from './lessonPages';
import { adaptLesson } from './render';
import { audioKey } from '../core/audioKey';
import { parseHash } from '../core/nav';

/* eslint-disable @typescript-eslint/no-explicit-any */
const nodeModule = (name: string): Promise<any> => import(/* @vite-ignore */ name);
const { readFile } = await nodeModule('node:fs/promises');
const read = (path: string): Promise<string> => readFile(new URL(`../../${path}`, import.meta.url), 'utf8');

const [tokensCss, pageCss, manifest, indexHtml, sw, webManifest] = await Promise.all(
  ['src/index.css', 'src/site/page.css', 'public/audio/manifest.json', 'index.html', 'public/sw.js', 'public/manifest.webmanifest'].map(read),
);
const FONTS = ['assets/be-vietnam-pro-latin-400-normal-AbC-1_x.woff2', 'assets/be-vietnam-pro-vietnamese-600-normal-Z.woff2', 'assets/be-vietnam-pro-latin-800-normal-Z.woff2'];
const input = { tokensCss, pageCss, clips: JSON.parse(manifest).clips, fonts: FONTS };
const site = buildSite(input);
const file = (path: string): string => {
  const f = site.files.find((x) => x.path === path);
  if (!f) throw new Error(`no ${path}`);
  return f.content;
};
const lessonHtml = (id: string) => file(`${PAGES_DIR}/${LESSON_PAGES[id].slug}/index.html`);
const pages = site.files.filter((f) => f.path.endsWith('.html'));
const textOf = (html: string) =>
  html
    .replace(/^[\s\S]*<main>|<\/main>[\s\S]*$/g, '')
    .replace(/<svg[\s\S]*?<\/svg>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
const ld = (html: string) => JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)![1]);

describe('the words of each page', () => {
  it('every lesson has a page, and no page is left of a lesson that is gone', () => {
    expect(Object.keys(LESSON_PAGES).sort()).toEqual(LESSONS.map((l) => l.id).sort());
  });
  it('slugs, titles and descriptions are all different', () => {
    for (const k of ['slug', 'title', 'description'] as const) {
      const all = Object.values(LESSON_PAGES).map((p) => p[k]);
      expect(new Set(all).size).toBe(all.length);
    }
    for (const p of Object.values(LESSON_PAGES)) expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
  it('titles and descriptions fit in a search result', () => {
    for (const p of [...Object.values(LESSON_PAGES), INDEX_PAGE]) {
      expect(p.title.length, p.title).toBeLessThanOrEqual(70);
      expect(p.description.length, p.description).toBeGreaterThanOrEqual(100);
      expect(p.description.length, p.description).toBeLessThanOrEqual(170);
    }
  });
  it('the numbers in the descriptions are the ones on the page', () => {
    const words = (id: string) => LESSONS.find((l) => l.id === id)!.sections.flatMap((s) => s.blocks.flatMap((b) => (b.type === 'words' ? b.items : []))).length;
    expect(words('sp-endings')).toBe(20);
    expect(words('ir-lost-syllables')).toBe(20);
    expect(words('ir-homophones')).toBe(16);
    expect(LESSONS.find((l) => l.id === 'review')!.sections[0].blocks.flatMap((b) => (b.type === 'examples' ? b.items : []))).toHaveLength(8);
  });
});

describe('the static pages', () => {
  it('one file per lesson, the list and the sitemap', () => {
    expect(site.files).toHaveLength(LESSONS.length + 2);
    expect(new Set(site.files.map((f) => f.path)).size).toBe(site.files.length);
  });

  it('carry their own address, title, description and share picture', () => {
    for (const l of LESSONS) {
      const html = lessonHtml(l.id);
      const p = LESSON_PAGES[l.id];
      expect(html.match(/<h1>/g)).toHaveLength(1);
      expect(html).toContain(`<link rel="canonical" href="${pageUrl(p.slug)}">`);
      expect(html).toContain(`<meta property="og:url" content="${pageUrl(p.slug)}">`);
      expect(html).toContain(`content="${SITE_URL}${SHARE_IMAGE.file}"`);
      expect(html.match(/<title>([^<]*)<\/title>/)![1]).toContain(SITE_NAME);
      expect(html).not.toMatch(/Nghe Nối Âm|undefined|\[object|NaN/);
    }
  });

  it('hold the lesson itself: real text, every example and every word', () => {
    for (const l of LESSONS) {
      const text = textOf(lessonHtml(l.id));
      expect(text.length, l.id).toBeGreaterThan(1200);
      const html = lessonHtml(l.id);
      for (const s of adaptLesson(l, APP_ONLY_SECTIONS[l.id], REWRITES[l.id]).sections) {
        for (const b of s.blocks) {
          const lines = b.type === 'examples' ? b.items.map((i) => i.text) : b.type === 'words' ? b.items.map((i) => i.word) : [];
          for (const line of lines) {
            const plain = html.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"');
            expect(plain, `${l.id}: ${line}`).toContain(line);
          }
        }
      }
    }
  });

  it('open their own lesson in the app', () => {
    for (const l of LESSONS) {
      const html = lessonHtml(l.id);
      expect(html).toContain(`href="${appLessonHref(l.id)}"`);
      expect(new URL(appLessonHref(l.id), pageUrl(LESSON_PAGES[l.id].slug)).href).toBe(`${SITE_URL}#/lessons?id=${l.id}`);
      expect(parseHash(`#/lessons?id=${l.id}`)).toMatchObject({ id: 'lessons', params: { id: l.id } });
    }
  });

  it('link only to pages and sections that exist', () => {
    const known = new Set([SITE_URL, ...pages.map((f) => SITE_URL + f.path.replace(/index\.html$/, ''))]);
    for (const f of pages) {
      const at = SITE_URL + f.path.replace(/index\.html$/, '');
      const ids = new Set([...file(`${PAGES_DIR}/index.html`).matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
      for (const [, href] of f.content.matchAll(/<a [^>]*href="([^"]+)"/g)) {
        const u = new URL(href.replace(/&amp;/g, '&'), at);
        if (!u.href.startsWith(SITE_URL)) {
          expect(u.protocol).toBe('https:');
          continue;
        }
        expect(known, `${f.path} → ${href}`).toContain(u.origin + u.pathname);
        if (u.hash && !u.hash.startsWith('#/')) expect(ids).toContain(u.hash.slice(1));
      }
    }
  });

  it('say nothing about buttons that are only in the app', () => {
    for (const f of pages) expect(textOf(f.content)).not.toMatch(/Cài đặt|(?<!t)ô màu|trang Tiến độ/i);
  });

  it('a rewrite or a dropped section that no longer matches its lesson stops the build', () => {
    expect(() => adaptLesson(LESSONS[0], ['Phần không có'])).toThrow(/không còn phần/);
    expect(() => adaptLesson(LESSONS[0], [], [['câu không có', '']])).toThrow(/không còn câu/);
  });

  it('play shipped clips, and show no button where there is none', () => {
    expect(site.clips).toBeGreaterThan(600);
    expect(lessonHtml('ir-silent')).toContain(`data-clip="${audioKey('plain', 'know')}.mp3`);
    for (const f of pages) for (const [, clip] of f.content.matchAll(/data-clip="([^"]*)"/g)) expect(clip).toMatch(/^[\w-]+\.mp3(\?v=\d+)?$/);
    const none = buildSite({ ...input, clips: {} });
    expect(none.clips).toBe(0);
    expect(none.files.some((f) => /data-clip="/.test(f.content))).toBe(false);
  });

  it('structured data is true: no rating, no review, valid JSON', () => {
    for (const f of pages) {
      expect(ld(f.content)['@graph'].length).toBeGreaterThan(1);
      expect(f.content).not.toMatch(/aggregateRating|ratingValue|"Review"/);
    }
    expect(ld(lessonHtml('linking'))['@graph'][1].itemListElement.map((i: any) => i.item)).toEqual([SITE_URL, pageUrl(), pageUrl('noi-am')]);
  });

  it('wear the app’s own colours and fonts', () => {
    const html = lessonHtml('linking');
    expect(html).toContain('--bg:light-dark(#f6f2ec,#0b0d17)');
    expect(html).toContain('url(../../assets/be-vietnam-pro-latin-400-normal-AbC-1_x.woff2)');
    expect(html).not.toContain('latin-800');
    const css = /<style>([\s\S]*?)<\/style>/.exec(html)![1];
    const set = new Set([...css.matchAll(/(--[\w-]+):/g)].map((m) => m[1]));
    for (const [, name] of css.matchAll(/var\((--[\w-]+)/g)) expect(set, name).toContain(name);
    expect(pageCss).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(/i);
  });

  it('tokenRules keeps the wide-window values', () => {
    expect(tokenRules(tokensCss, 'a{zoom:var(--wide)}')).toMatch(/@media \(min-width: 2300px\)\{:root\{--wide:1\.3\}\}/);
  });
});

describe('sitemap', () => {
  it('lists the app, the list of lessons and every lesson once', () => {
    const urls = [...file('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(urls).toEqual([SITE_URL, pageUrl(), ...LESSONS.map((l) => pageUrl(LESSON_PAGES[l.id].slug))]);
    expect(file('sitemap.xml')).not.toContain('lastmod');
  });
});

describe('the app’s own page', () => {
  const description = /<meta\s+name="description"\s+content="([^"]+)"/.exec(indexHtml)![1];
  const head = homeHead(description);
  const get = (key: string) => head.tags.find((t) => t.attrs?.property === key || t.attrs?.name === key)?.attrs?.content;

  it('has a title, a description and a share picture', async () => {
    expect(head.title).toBe(HOME_TITLE);
    expect(description.length).toBeLessThanOrEqual(175);
    expect(get('og:title')).toBe(HOME_TITLE);
    expect(get('og:description')).toBe(description);
    const png: any = await readFile(new URL(`../../public/${SHARE_IMAGE.file}`, import.meta.url));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([SHARE_IMAGE.width, SHARE_IMAGE.height]);
  });
  it('claims no rating', () => {
    expect(JSON.stringify(head)).not.toMatch(/aggregateRating|ratingValue/);
  });
  it('keeps one rel="icon" in index.html (scripts/build-portable.mjs replaces exactly one)', () => {
    expect(indexHtml.match(/rel="icon"/g)).toHaveLength(1);
  });
  it('the icons of the web manifest exist, in their size', async () => {
    for (const i of JSON.parse(webManifest).icons.filter((x: any) => x.type === 'image/png')) {
      const png: any = await readFile(new URL(`../../public/${i.src}`, import.meta.url));
      expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`).toBe(i.sizes);
    }
  });
  it('the service worker knows the folder of the pages', () => {
    expect(sw).toContain(`new URL('./${PAGES_DIR}/', SCOPE_URL)`);
  });
});

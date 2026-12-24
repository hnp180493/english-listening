// Everything a search engine or a chat app reads, made at build time (vite.config.ts sitePages, docs/seo.md): one static
// page per lesson, the list of them, the sitemap, and the tags in the head of the app's own page. Pure: text in, text out.

import { COURSES } from '../data/courses';
import { LESSONS, lessonsOf } from '../data/lessons';
import type { Lesson } from '../data/lessonTypes';
import { HOME_TITLE, PAGES_DIR, SHARE_IMAGE, SISTER, SITE_NAME, SITE_URL } from './config';
import { APP_ONLY_SECTIONS, INDEX_PAGE, LESSON_PAGES, REWRITES, type LessonPage } from './lessonPages';
import { adaptLesson, colorRules, esc, prose, Renderer, respellKey } from './render';

export interface SiteInput {
  /** src/index.css: the colours, sizes and radii are read from it, never copied. */
  tokensCss: string;
  /** src/site/page.css */
  pageCss: string;
  /** public/audio/manifest.json `clips`: key → { f: file, d: duration }. */
  clips: Record<string, { f?: string; d?: number }>;
  /** The font files of the build: their address from the site's root ("assets/…-latin-400-….woff2"). */
  fonts: readonly string[];
}
export interface SiteFile {
  /** Relative to the build folder, forward slashes. */
  path: string;
  content: string;
}
export interface HeadTag {
  tag: string;
  attrs?: Record<string, string>;
  children?: string;
  injectTo: 'head' | 'body';
}

// ───────────────────────────────────────────── the look

const stripComments = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '');
const declarations = (body: string): [string, string][] => [...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim().replace(/\s+/g, ' ')]);

/** The tokens of src/index.css that `css` uses (and the tokens those use), with their values for wide windows. */
export function tokenRules(indexCss: string, css: string): string {
  const src = stripComments(indexCss);
  const root = /^:root\s*\{([^}]*)\}/m.exec(src);
  if (!root) throw new Error('src/site: không thấy khối :root trong src/index.css');
  const base = new Map(declarations(root[1]));
  // the shell's own media rules may hold more than :root (--wide), so the inner block is looked for
  const media = [...src.matchAll(/^@media ([^{]+)\{\s*:root\s*\{([^}]*)\}/gm)].map((m) => ({ query: m[1].trim(), vars: declarations(m[2]) }));
  const values = new Map<string, string[]>();
  for (const [k, v] of [...base, ...media.flatMap((m) => m.vars)]) values.set(k, [...(values.get(k) ?? []), v]);
  const used = new Set<string>();
  const visit = (text: string) => {
    for (const [, name] of text.matchAll(/var\((--[\w-]+)/g)) {
      if (used.has(name)) continue;
      used.add(name);
      for (const v of values.get(name) ?? []) visit(v);
    }
  };
  visit(css);
  const print = (vars: Iterable<[string, string]>) => [...vars].filter(([k]) => used.has(k)).map(([k, v]) => `${k}:${v}`).join(';');
  const wide = media.map((m) => ({ query: m.query, body: print(m.vars) })).filter((m) => m.body);
  return `:root{color-scheme:light dark;${print(base)}}:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}${wide.map((m) => `@media ${m.query}{:root{${m.body}}}`).join('')}`;
}

const UNICODE_RANGE = {
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  vietnamese: 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB',
} as const;

/** The app's own font files (same address, so a visitor who opens the app has them already). */
function fontRules(fonts: readonly string[], root: string): string {
  return fonts
    .flatMap((file) => {
      const m = /be-vietnam-pro-(latin|vietnamese)-(400|500|600)-normal[^/]*\.woff2$/.exec(file);
      if (!m) return [];
      return `@font-face{font-family:'Be Vietnam Pro';font-display:swap;font-weight:${m[2]};src:url(${root}${file}) format('woff2');unicode-range:${UNICODE_RANGE[m[1] as keyof typeof UNICODE_RANGE]}}`;
    })
    .join('');
}

const minify = (css: string): string =>
  stripComments(css)
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();

// ───────────────────────────────────────────── the frame of a page

/** The theme picked in the app (same key as index.html), before the first paint; `js` shows the play buttons. */
const HEAD_SCRIPT = `(function(){var e=document.documentElement;e.classList.add('js');try{var t=(JSON.parse(localStorage.getItem('nghe-noi-am:settings')||'{}')||{}).theme;if(t==='light'||t==='dark')e.setAttribute('data-theme',t)}catch(x){}})()`;

/** One clip at a time; a second press stops it. The clips are the app's own files. */
const playScript = (root: string): string =>
  `(function(){var a=new Audio(),on=null;function off(){if(on)on.classList.remove('is-on');on=null}a.onended=a.onerror=off;document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-clip]');if(!b)return;var same=b===on;a.pause();off();if(same)return;on=b;b.classList.add('is-on');a.src='${root}audio/'+b.getAttribute('data-clip');var p=a.play();if(p)p.catch(function(x){if(x.name!=='AbortError'&&on===b)off()})})})()`;

/** JSON inside a <script>: no "</script>" and no "<!--" can appear in it. */
const jsonLd = (data: unknown): string => JSON.stringify(data).replace(/</g, '\\u003c');

const ORG_SITE = { '@type': 'WebSite', '@id': `${SITE_URL}#website`, name: SITE_NAME, url: SITE_URL, inLanguage: 'vi' };
const IMAGE_URL = SITE_URL + SHARE_IMAGE.file;

/** og: tags, read by Facebook, Zalo, Messenger, Telegram… (X falls back to them, it only needs the card's size). */
function shareTags(type: 'website' | 'article', url: string, title: string, description: string): [attr: 'property' | 'name', key: string, content: string][] {
  return [
    ['property', 'og:type', type],
    ['property', 'og:site_name', SITE_NAME],
    ['property', 'og:locale', 'vi_VN'],
    ['property', 'og:url', url],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:image', IMAGE_URL],
    ['property', 'og:image:width', String(SHARE_IMAGE.width)],
    ['property', 'og:image:height', String(SHARE_IMAGE.height)],
    ['property', 'og:image:alt', SHARE_IMAGE.alt],
    ['name', 'twitter:card', 'summary_large_image'],
  ];
}

interface PageInput {
  /** Way back to the site's root: "../" or "../../". */
  root: string;
  url: string;
  title: string;
  description: string;
  type: 'website' | 'article';
  ld: unknown;
  main: string;
  css: string;
  fonts: readonly string[];
}

function page({ root, url, title, description, type, ld, main, css, fonts }: PageInput): string {
  const full = `${title} | ${SITE_NAME}`;
  const share = shareTags(type, url, title, description)
    .map(([attr, key, content]) => `<meta ${attr}="${key}" content="${esc(content)}">`)
    .join('\n');
  return `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="max-image-preview:large">
${share}
<meta name="theme-color" content="#f6f2ec" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0b0d17" media="(prefers-color-scheme: dark)">
<link rel="icon" type="image/svg+xml" href="${root}icon.svg">
<link rel="icon" type="image/png" sizes="192x192" href="${root}icon-192.png">
<link rel="apple-touch-icon" href="${root}apple-touch-icon.png">
<script>${HEAD_SCRIPT}</script>
<style>${fontRules(fonts, root)}${css}</style>
<script type="application/ld+json">${jsonLd(ld)}</script>
</head>
<body>
<header class="top"><a class="brand" href="${root}"><img src="${root}icon.svg" alt="" width="32" height="32">${SITE_NAME}</a>${root === '../' ? '' : '<a href="../">Tất cả bài học</a>'}</header>
<main>
${main}
</main>
<footer><p>${SITE_NAME} là app luyện nghe tiếng Anh miễn phí, chạy ngay trên trình duyệt. Giọng đọc mẫu là giọng máy.</p><p>Cùng nhà: <a href="${SISTER.url}">${SISTER.name}</a>, ${SISTER.what}.</p></footer>
<script>${playScript(root)}</script>
</body>
</html>
`;
}

// ───────────────────────────────────────────── the pages

export const pageUrl = (slug = ''): string => `${SITE_URL}${PAGES_DIR}/${slug ? `${slug}/` : ''}`;
/** The lesson inside the app, from a lesson page. */
export const appLessonHref = (id: string): string => `../../#/lessons?id=${id}`;

export function pageOf(lesson: Pick<Lesson, 'id'>): LessonPage {
  const p = LESSON_PAGES[lesson.id];
  if (!p) throw new Error(`src/site/lessonPages.ts: bài "${lesson.id}" chưa có slug, title, description cho trang tĩnh`);
  return p;
}

const courseOf = (lesson: Lesson) => COURSES.find((c) => c.id === lesson.course)!;

const crumbs = (list: readonly (readonly [name: string, url: string])[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: list.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
});

function lessonMain(lesson: Lesson, r: Renderer): string {
  const p = pageOf(lesson);
  const course = courseOf(lesson);
  const shown = adaptLesson(lesson, APP_ONLY_SECTIONS[lesson.id], REWRITES[lesson.id]);
  const hasWords = shown.sections.some((s) => s.blocks.some((b) => b.type === 'words'));
  const at = LESSONS.indexOf(lesson);
  const go = appLessonHref(lesson.id);
  const step = (l: Lesson | undefined, label: string, rel: string) =>
    l ? `<a rel="${rel}" href="../${pageOf(l).slug}/"><span>${label}</span>${prose(l.title)}</a>` : '';
  return `<p class="crumb"><a href="../#${course.id}">${esc(course.title)}</a> · Bài ${lesson.order}</p>
<h1>${prose(lesson.title)}</h1>
<p class="lead">${prose(p.description)}</p>
<p class="go"><a class="btn btn-primary" href="${go}">Học bài này trong app</a><span>Có ${lesson.quiz.length} câu để tự kiểm tra. Không cần tài khoản.</span></p>
${hasWords ? respellKey() : ''}
${shown.sections.map((s) => r.section(s)).join('\n')}
<div class="end"><h2>Thử tai với ${lesson.quiz.length} câu của bài này</h2><p>Làm trong app, sai câu nào app giải thích câu đó và nhắc bạn ôn lại.</p><a class="btn" href="${go}">Làm bài kiểm tra</a></div>
<nav class="near" aria-label="Bài khác">${step(LESSONS[at - 1], 'Bài trước', 'prev')}${step(LESSONS[at + 1], 'Bài sau', 'next')}</nav>`;
}

function indexMain(): string {
  const courses = COURSES.map((c) => ({ c, lessons: lessonsOf(c.id) })).filter((x) => x.lessons.length > 0);
  return `<h1>${esc(INDEX_PAGE.heading)}</h1>
<p class="lead">${esc(INDEX_PAGE.description)}</p>
<p class="go"><a class="btn btn-primary" href="../">Mở app</a><span>Miễn phí, không cần tài khoản.</span></p>
${courses
  .map(
    ({ c, lessons }) =>
      `<section id="${c.id}"><h2>${esc(c.title)}</h2><p class="sum">${esc(c.summary)}</p><ol class="list">${lessons.map((l) => `<li><a href="${pageOf(l).slug}/"><b>${prose(l.title)}</b><span class="about">${prose(l.summary)}</span></a></li>`).join('')}</ol></section>`,
  )
  .join('\n')}`;
}

export function sitemap(urls: readonly string[]): string {
  // no lastmod: nothing here knows the day a page really changed, and a made-up one teaches Google to ignore it
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${esc(u)}</loc></url>`).join('\n')}\n</urlset>\n`;
}

/** Every file to add to the web build, and how many lines can be heard (`missing`: no shipped clip, so no button). */
export function buildSite({ tokensCss, pageCss, clips, fonts }: SiteInput): { files: SiteFile[]; clips: number; missing: number } {
  const css = minify(`${tokenRules(tokensCss, pageCss + colorRules())}${pageCss}${colorRules()}`);
  // the same address as in the app (core/audioManifest.ts clipUrl): ?v= is the clip's length, so a clip made again is a new one
  const lookup = (key: string) => {
    const e = clips[key];
    return e?.f && /^[\w-]+\.mp3$/.test(e.f) ? e.f + (e.d ? `?v=${Math.round(e.d)}` : '') : null;
  };
  const files: SiteFile[] = [];
  let heard = 0;
  let missing = 0;
  for (const lesson of LESSONS) {
    const p = pageOf(lesson);
    const url = pageUrl(p.slug);
    const r = new Renderer(lookup, lesson.course === 'connected');
    const main = lessonMain(lesson, r);
    heard += r.clips;
    missing += r.missing;
    const ld = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'LearningResource',
          name: p.title,
          description: p.description,
          url,
          image: IMAGE_URL,
          inLanguage: 'vi',
          learningResourceType: 'Lesson',
          teaches: lesson.goal,
          timeRequired: `PT${lesson.minutes}M`,
          isAccessibleForFree: true,
          isPartOf: ORG_SITE,
        },
        crumbs([
          [SITE_NAME, SITE_URL],
          ['Bài học', pageUrl()],
          [lesson.title, url],
        ]),
      ],
    };
    files.push({ path: `${PAGES_DIR}/${p.slug}/index.html`, content: page({ root: '../../', url, title: p.title, description: p.description, type: 'article', ld, main, css, fonts }) });
  }
  const indexLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'CollectionPage', name: INDEX_PAGE.heading, description: INDEX_PAGE.description, url: pageUrl(), inLanguage: 'vi', isPartOf: ORG_SITE },
      crumbs([
        [SITE_NAME, SITE_URL],
        ['Bài học', pageUrl()],
      ]),
    ],
  };
  files.push({
    path: `${PAGES_DIR}/index.html`,
    content: page({ root: '../', url: pageUrl(), title: INDEX_PAGE.title, description: INDEX_PAGE.description, type: 'website', ld: indexLd, main: indexMain(), css, fonts }),
  });
  files.push({ path: 'sitemap.xml', content: sitemap([SITE_URL, pageUrl(), ...LESSONS.map((l) => pageUrl(pageOf(l).slug))]) });
  return { files, clips: heard, missing };
}

/** What the web build adds to index.html (the portable file has none of it). `description`: the one index.html has. */
export function homeHead(description: string): { title: string; tags: HeadTag[] } {
  const meta = (attr: string, key: string, content: string): HeadTag => ({ tag: 'meta', attrs: { [attr]: key, content }, injectTo: 'head' });
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { ...ORG_SITE, description },
      {
        '@type': 'WebApplication',
        name: SITE_NAME,
        url: SITE_URL,
        description,
        image: IMAGE_URL,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Cần JavaScript',
        inLanguage: ['vi', 'en'],
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'VND' },
        isPartOf: { '@id': ORG_SITE['@id'] },
      },
    ],
  };
  // for a reader without JavaScript, and for a crawler that does not run it: the way to the lessons
  const links = LESSONS.map((l) => `<li><a href="${pageUrl(pageOf(l).slug)}">${esc(pageOf(l).title)}</a></li>`).join('');
  return {
    title: HOME_TITLE,
    tags: [
      { tag: 'link', attrs: { rel: 'canonical', href: SITE_URL }, injectTo: 'head' },
      meta('name', 'robots', 'max-image-preview:large'),
      ...shareTags('website', SITE_URL, HOME_TITLE, description).map(([attr, key, content]) => meta(attr, key, content)),
      { tag: 'script', attrs: { type: 'application/ld+json' }, children: jsonLd(ld), injectTo: 'head' },
      { tag: 'noscript', children: `<h1>${esc(HOME_TITLE)}</h1><p>${esc(description)}</p><h2><a href="${pageUrl()}">${esc(INDEX_PAGE.heading)}</a></h2><ul>${links}</ul>`, injectTo: 'body' },
    ],
  };
}

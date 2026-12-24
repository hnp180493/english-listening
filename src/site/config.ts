// Where the site lives and what it is called, for everything a search engine or a chat app reads (docs/seo.md).
// Vietnamese only: these pages are found by Vietnamese searches, and they are not part of the app's own interface
// (scripts/i18n-scan.mjs skips src/site).

/** The public address, with its slash. The copy on github.io points here too (rel=canonical). */
export const SITE_URL = 'https://dailyenglish.qzz.io/english-listening/';
export const SITE_NAME = 'Daily Listening';
/** Folder of the static lesson pages under SITE_URL. public/sw.js knows it too (PAGES_PATH). */
export const PAGES_DIR = 'bai-hoc';

/** Title of the app's own page in search results. The app keeps it as the tab's title on Hôm nay (App.tsx). */
export const HOME_TITLE = `${SITE_NAME}: luyện nghe tiếng Anh, nối âm, nuốt âm`;

export const SHARE_IMAGE = {
  file: 'og-image.png',
  width: 1200,
  height: 630,
  alt: 'Pick it up nghe như pi-ki-dup. Daily Listening, luyện nghe tiếng Anh cho người Việt.',
} as const;

/** The sister app, on the same domain. */
export const SISTER = { name: 'Daily English', url: 'https://dailyenglish.qzz.io/', what: 'dịch câu tiếng Việt sang tiếng Anh' } as const;

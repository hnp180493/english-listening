# Being found: search results and shared links

Owner, 2026-12-24: Vietnamese people who search "luyện nghe tiếng Anh", "nối âm", "nuốt âm", "gonna wanna"… should
find Daily Listening, and a link pasted in Zalo or Facebook should show the right name, line and picture.

The app is one page behind `#/…` addresses, and a search engine sees one address for all of them. So the web build also
writes real pages, one per lesson, that can be read and listened to without opening the app.

## What the web build adds

`sitePages()` in `vite.config.ts` (web build only, never the portable one) loads `src/site/index.ts` and writes:

| File in `dist/` | From |
|---|---|
| `index.html` head: title, canonical, og / twitter, JSON-LD, links for a browser without scripts | `homeHead()` |
| `bai-hoc/index.html`: the list of all lessons | `buildSite()` |
| `bai-hoc/<slug>/index.html`: one page per lesson (29) | `buildSite()` |
| `sitemap.xml`: the app, the list, every lesson | `buildSite()` |

- **Content comes from `src/data/`**, through the app's own logic (decoder, marks, respelling, clip keys). Correct a
  lesson and its page follows at the next deploy. The quiz stays in the app: the page says so and links to it.
- **What is written by hand** is in `src/site/lessonPages.ts`: address, title and description of each page, the sections
  that only make sense inside the app, and a few lines reworded for the page. A new lesson without an entry stops the
  build, and so does a rewrite whose lesson text has changed.
- **Looks:** `src/site/page.css` uses the tokens of `src/index.css`, read at build time, and the app's font files. A
  theme chosen in the app is followed; otherwise the system's.
- **Sound:** the shipped clips, played by a few lines of script in the page. A line without a clip has no button.
- **Service worker:** `/bai-hoc/` pages come from the network, then from the copy kept when last read. The app is never
  shown in their place (`lessonPage` in `public/sw.js`).
- Tests: `src/site/site.test.ts`, `src/core/sw.test.ts`.

The app's first page loads nothing new: only its head grew by a few lines.

## Changing things

- **An address (slug) is for good.** GitHub Pages cannot redirect, so a changed slug is a lost page.
- Title: what people type, in normal words, up to about 60 characters. Description: what the page really has, up to
  about 160. No promise the app does not keep, no lists of keywords, no invented ratings or user counts.
- The share picture and the PNG icons are drawn by `node scripts/site-images.mjs` (headless Edge) and committed. Run it
  again only when the name, the mark or the colours change.
- The site moves: change `SITE_URL` in `src/site/config.ts`.

## What the owner does, once, after the deploy

1. **Google Search Console**: open the property of `https://dailyenglish.qzz.io/` (it covers this folder too) →
   Sitemaps → add `https://dailyenglish.qzz.io/english-listening/sitemap.xml`. Then URL inspection → "Request indexing"
   for the app, `bai-hoc/` and two or three lessons.
2. **Bing Webmaster Tools**: same site, Sitemaps → submit the same address.
3. **Daily English's root `robots.txt`**: add the line below. A robots.txt inside `/english-listening/` is not read.

   ```
   Sitemap: https://dailyenglish.qzz.io/english-listening/sitemap.xml
   ```

4. **A normal link** from Daily English's pages to `https://dailyenglish.qzz.io/english-listening/bai-hoc/`. Google
   finds and values pages through links; a sitemap alone is weak.
5. **Links shared before**: Facebook and Zalo keep the old preview. Facebook: Sharing Debugger → "Scrape Again". Zalo:
   its developer site has a similar tool; otherwise wait for its cache to expire.

## Limits

- Google shows one site name and one icon per domain. Results under `/english-listening/` may carry Daily English's name
  and icon above the title; the title itself says Daily Listening. Only a domain or subdomain of its own changes that.
- Being indexed takes days to weeks, and nothing here promises a rank.
- The same files are served at `hnp180493.github.io/english-listening/`. Their canonical points to the custom domain.
- The sitemap has no dates: the build does not know when a lesson last changed, and a made-up date is worse than none.

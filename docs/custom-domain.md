# Serving the app at dailyenglish.qzz.io/english-listening

Owner, 2026-12-19: "english-listening cũng sẽ xài tên miền đó, nhưng route của nó là
https://dailyenglish.qzz.io/english-listening", linked from daily-english's 🎧 Listening menu.

## Why a Cloudflare Worker, not a CNAME

GitHub Pages gives a custom domain to ONE repository. `dailyenglish.qzz.io` belongs to `daily-english`
(its `CNAME`), and another project's site only appears under a domain when that domain is set on the user
site (`hnp180493.github.io`, a repository of its own here). So this app keeps deploying to
`https://hnp180493.github.io/english-listening/` exactly as before, and the domain, which already runs
through Cloudflare (`server: cloudflare` on dailyenglish.qzz.io), forwards `/english-listening/*` there.
Nothing in the build changes: the web build's base is already `/english-listening/` (the repository name,
`deploy.yml`), so every asset, the service worker (`/english-listening/sw.js`, its scope) and the clips
keep their paths.

## The Worker (Cloudflare dashboard → Workers & Pages → Create → paste)

```js
const ORIGIN = 'https://hnp180493.github.io';
const PREFIX = '/english-listening';

export default {
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === PREFIX) return Response.redirect(`${url.origin}${PREFIX}/${url.search}`, 301);
    const headers = new Headers(req.headers);
    headers.delete('host');
    // A clip asked with its version (?v=, its duration: core/audioManifest.ts clipUrl) never changes under that URL,
    // so Cloudflare keeps it a month and the browser a year. A clip made again gets a new version, so a new URL.
    // Only these: manifest.json and the app change with every deploy.
    const clip = req.method === 'GET' && url.pathname.startsWith(PREFIX + '/audio/') && url.pathname.endsWith('.mp3') && url.searchParams.has('v');
    const res = await fetch(ORIGIN + url.pathname + url.search, {
      method: req.method,
      headers,
      redirect: 'manual',
      ...(clip ? { cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 2592000, '404': 60, '500-599': 0 } } } : {}),
    });
    if (clip && res.ok) {
      const out = new Response(res.body, res);
      out.headers.set('cache-control', 'public, max-age=31536000, immutable');
      return out;
    }
    // GitHub's own redirects (a folder without its slash) point at github.io: keep the learner on this domain
    const loc = res.headers.get('location');
    if (loc && loc.startsWith(ORIGIN + PREFIX)) {
      const out = new Response(res.body, res);
      out.headers.set('location', url.origin + loc.slice(ORIGIN.length));
      return out;
    }
    return res;
  },
};
```

Then the Worker → Settings → Domains & Routes → Add route: `dailyenglish.qzz.io/english-listening*`,
zone `dailyenglish.qzz.io` (or the qzz.io zone it lives in). Only that path goes through the Worker;
daily-english itself is untouched. Free plan: 100,000 requests a day (one learner plays a few thousand
at most: every clip is a request).

## Checklist after the route is on

1. Open https://dailyenglish.qzz.io/english-listening/ → the app loads (not daily-english's page).
2. Supabase dashboard (the project shared with daily-english) → Authentication → URL Configuration →
   Redirect URLs: add `https://dailyenglish.qzz.io/english-listening/**` if `https://dailyenglish.qzz.io/**`
   is not there already. Without it Google sign-in from the new address falls back to the Site URL.
3. Sign in with Google on the new address: the account sync brings the data back.

## What does NOT carry over by itself

A new address is a new browser origin: localStorage there starts empty. Progress comes back through the
Google sign-in (account sync). What never syncs has to be set again on the new address: the AI key
(Cài đặt → Trợ lý AI), the graphics level, the practice keys, the paid-voice choice. The old address keeps
working; the portable file still signs in through it (`core/cloud/config.ts DEFAULT_WEB_APP_URL`), to be
moved only once the new address is proven.

Same origin as daily-english from then on: the two apps share one localStorage (their keys do not overlap:
`nghe-noi-am*` here) and can read each other's storage, the AI key included. Both are the owner's.

daily-english's Angular service worker would otherwise answer a navigation to `/english-listening/` with its
own index.html: its `ngsw-config.json` `navigationUrls` excludes `/english-listening/**` (2026-12-19).

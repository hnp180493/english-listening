# How fast the app is, and how that is measured

The town's frames have their own notes (docs/town.md §38, §52). This file is the rest: opening the app, the study pages,
checking an answer, the first clip, opening the town.

## Measuring

Always a production build, never the dev server, and always two builds **in turn** (old, new, new, old …): the same build
differs by up to twice from one quarter of an hour to the next when other sessions work on the machine.

```
node scripts/perf-seed.mjs                                                       the made-up long-time learner → .perf/heavy.json
node scripts/town-perf.mjs --build --build-only --dist "<abs>/dist-probe/new"    a build (about 5 s)
node scripts/app-perf.mjs --dist dist-probe/new --label new --parts load,type    measure it (its header lists the parts)
node scripts/app-perf.mjs … --parts town --town-net 10 --town-visits 1           a first opening of the town at 10 Mbit/s
node scripts/app-perf.mjs … --parts nav --profile                                a CPU profile …
node scripts/cpuprofile-top.mjs .perf/new-nav.cpuprofile                         … as text (build with --names to read it)
```

- Headless Edge, one throwaway profile, a private context per run. CPU slowed 4 times: roughly a mid-range phone, not a phone.
- "Slow line" = 1.6 Mbit/s and 150 ms a request, files gzipped as the live site sends them.
- The learner is synthetic: 14 months, 2.2 M characters of localStorage, 2,500 review cards. Never the owner's data.
- **The service worker is not under the page's network limit.** With a limit it must be bypassed (the script does), else
  what it answers comes at full speed. The first town numbers were wrong for that reason and thrown away.

## 2026-12-25: before and after

Before = 834c4703. Median (lowest–highest) of runs in turn; CPU ÷4 except the town.

| | before | after | runs each |
|---|---|---|---|
| Home on a slow line: shown, new learner | 7.5 s (7.4–7.8) | 3.0 s (2.7–3.3) | 4 |
| Home on a slow line: shown, long-time learner | 7.3 s (7.2–8.0) | 3.0 s (2.8–3.1) | 4 |
| kB sent before Home shows | 1,222 | 389 | |
| kB sent in all by the first load | 1,830 | 770 | |
| Home's own files, raw / gzip | 45 files, 3,783 / 1,208 kB | 26 files, 1,141 / 380 kB | |
| First ▶, clicked as soon as Home shows, slow line | 2.6 s (1.5–3.3) | 0.8 s (0.5–0.9) | 4 |
| Checking an answer, 2nd to 5th: longest freeze | 432 ms (251–498) | 179 ms (97–336) | 5 |
| Checking the first answer after a page load | 832 ms (598–2,751) | 591 ms (509–725) | 5 |
| Ôn tập, first open: shown | 2.6 s (1.8–3.4) | 1.5 s (0.9–1.8) | 4 |
| Ôn tập, first open: longest freeze | 1.1 s (0.6–2.0) | 0.45 s (0.34–0.48) | 4 |
| First open of the town, 10 Mbit/s, CPU not slowed | 15.4 s (8.3–15.9) | 13.8 s (8.3–14.9): within the noise | 6 |

In node, not slowed, the same steps on the long-time learner's data, every stored byte compared and equal: a video's next
line 46–51 → 9 ms; a video line's check 98 → 30 ms; an account-sync cycle with nothing to do 86 → 12 ms (nobody signed in in
a browser).

Not changed, or not more than the noise: the other page changes (0.3–0.5 s on a first visit, most under 0.25 s after), Báo cáo
(0.9 s on a return visit), a key while typing (about 20–35 ms), the frames of the town and Westbay. Pages left alone cost next to
nothing, and the town does not grow: 40, 41, 42 MB of heap after leaving it once, twice, three times.

## What it was

- **One import brought all the town's stories to Home** (`studyStore` → `town/store`): 830 kB gzipped before the first
  picture. The town's stored progress is read through `core/town/progressRead.ts` now; `src/entryGraph.test.ts` fails, and
  prints the path, when it happens again.
- **The list of clips** (`audio/manifest.json`) was 608 kB gzipped, half of it said by the key already. The web build writes
  `audio/clips.json` (376 kB, docs/audio.md); the old file still ships, for tabs of an older version and as the fallback.
- **One checked answer** read and parsed the whole review store four times and built the session's picture twice. The last
  parse is kept and compared with the stored text, so another tab, a sync or a restore is still seen.
- **Opening Ôn tập** ran the decoder over every card to pick a session of nine. A card's sentence is decoded when somebody
  asks for it (`features/dictation/lazySentence.ts`).
- **A sync cycle** hashed and parsed all the stored data each time, changed or not.
- **The town** loaded Westbay's long stories for somebody who had never been there: 74 kB gzipped less, no time that shows.

## Tried and dropped

- The town's avatar files asked for while the stage is still being built, and read nearest first: 13.8 s (five runs, one more
  failed to load) against 13.75 s without them (six), a first opening at 10 Mbit/s. Taken out.
- Westbay's code fetched when the bus panel opens: a fetch that fails (a dropped network) leaves its stylesheet link behind,
  and the ride then opens Westbay without its styles. The gain had only been calculated.
- Skipping the review store's recompute at the first subscriber: some 40 ms once a page load, for a rule that is easy to get wrong.

## Left, each with a price (the owner's choice)

- **Account sync sends whole values:** a long-time learner uploads about 1 MB some 4 s after each answered sentence. At most one
  upload every 30–60 s during practice would save most of it; another machine would then see the practice that much later.
- **The service worker starts its download (1.8 MB gzipped) together with the clip list.** Later, the first ▶ on a slow line
  would come sooner, and a first visit cut short in its first seconds would have no offline copy.
- **Westbay loads all its jobs and stories before it shows** (some 290 kB gzipped, once a browser). Later, the marks over
  people would appear after the picture.
- **Ôn tập still loads the stories, the dates and the jobs** (some 1.1 MB gzipped beyond Home) for its cards. It matters
  only before the service worker has them: a first visit that goes straight to Ôn tập on a slow line.

## Checked besides

An update over an old visit, in Edge: the old build with its worker and a saved clip, then the new build, then no network. The
worker changes over, the saved clip is kept and plays offline, and Hôm nay, Ôn tập, Chép chính tả, Báo cáo and Bài học open offline.

## Not known

A real phone, a real slow network, iOS and Safari, sound. The walks here ran on this machine's RTX 3060 in a small window
(480 × 270, 52–58 frames a second): they say nothing of a full window or of a weak graphics chip.

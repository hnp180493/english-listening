# AGENTS.md: context for coding agents

Read this first. It is the handoff for any agent (Claude Code, Codex, Cursor…) continuing work on this repo.

## 1. What this is

**Nghe Nối Âm** is a browser-only app (no backend) that helps a Vietnamese adult **hear connected English speech**: linking, elision, weak forms, flap T, reductions (gonna/wanna), h-dropping, contractions. It also teaches spelling→sound rules, irregular words and loanwords, and tracks real listening hours and progress.

- **Two interface languages, Tiếng Việt (default) and English** (owner, 2026-11-24: "toàn bộ giao diện phải là tiếng Anh, kể cả giải thích, vì tao đang think in English … toggle giữa tiếng Việt / tiếng Anh"). The code is written in Vietnamese, as before: natural, concise, no English UI words except the English being taught. English comes from dictionaries keyed by the Vietnamese strings (docs/i18n.md). The switch is in the menu (EN / VI) and in Cài đặt → Hiển thị; `Settings.lang` is synced. Vietnamese mode must stay exactly as it was.
- It runs two ways:
  - **dev**: `npm run dev` → http://localhost:5173;
  - **portable**: `npm run portable` builds ONE self-contained HTML file. The user keeps it in OneDrive and opens it from disk (`file://`, origin `null`).
- Learner data lives in `localStorage`. It syncs between machines only through a Google sign-in on the Supabase project shared with daily-english (`docs/supabase-sync.md`). The folder sync (OneDrive via the File System Access API) was removed on 2026-11-22 at the owner's request ("xài superbase thôi"); a JSON backup file can still be exported and restored.

## 2. The user (owner)

- Vietnamese, weak at hearing native connected speech. Writes casually in Vietnamese ("tao/mày"); **reply in Vietnamese, same casual tone**, short and direct.
- Wants honest answers. No overclaiming: the app is a decoding tool, and real progress needs many hours of real listening. The report and AI coach must never promise "native-like" listening.
- **Hates clutter** ("nhìn rối như bùi nhùi") and dated-looking UI. Wants modern, calm, one job per screen. Real decluttering, not reskins.
- Wants spaced repetition everywhere learning happens ("học xong không ôn lại cũng như không").
- **Do not commit or push without asking.** Commit trailer if asked: `Co-Authored-By: <model> <noreply@anthropic.com>`.
- Never write API keys into code, tests, docs, fixtures, screenshots or the portable build. The user's Gemini key goes only into Settings → Trợ lý AI on each machine.

## 3. Stack and commands

- React 19 + TypeScript 7 + Vite 8, Vitest 5 (node env, `src/**/*.test.ts`), oxlint. Font Be Vietnam Pro (bundled), icons `lucide-react`, `three` (the 3D town only, in its own chunk), `@pixiv/three-vrm` (the residents' VRoid avatars, a lazy chunk of its own: docs/town.md §23). No other runtime deps.
- `npm ci`, then:
  - `npm run dev`: dev server;
  - `npx tsc -b`: type-check;
  - `npx oxlint`: lint;
  - `npx vitest run`: tests (~4,350 tests, should be all green). Two workers below normal priority (`vite.config.ts`; `NNA_TEST_WORKERS=6` on an idle machine). **Several sessions share the owner's 8 cores** (2026-12-17: five full runs and two forgotten headless browsers, the PC stopped answering): a session on a branch runs ONLY the test files of what it changed, one heavy command at a time, no full run and no `smoke`; whoever merges runs the full set once. A script that opens a headless browser calls `guardBrowser` (`scripts/gentle.mjs`), so a script cut off by a time limit does not leave it drawing the 3D town for hours;
  - `npm run build`: build. The web build splits React (`react-*.js`, ~219 kB) and the built-in content of the lessons (`content-*.js`, ~289 kB: courses, lessons, sentences, chunks, real clips) from the app code (`index-*.js`, ~241 kB) via `codeSplitting.groups` in `vite.config.ts`, so a deploy that only changes app code leaves the other hashed files unchanged. The home page loads only those three and a few small chunks: about 0.9 MB, 300 kB gzipped (2026-11-28, measured from `dist/index.html` and the entry's static imports; it had been 3.0 MB with three.js, the avatars' code, the town's stories and Westbay's jobs). The rest load with their page: the town's stories (`stories-*.js`, ~266 kB) and its talks, cases and courtship (`romance-*.js`, ~282 kB), three.js (`three-*.js`, ~628 kB, 154 kB gzipped), the people's code (`town-people-*.js`, ~100 kB) and the avatars' (`vrm-*.js`, ~221 kB), the town page (`TownRoute-*.js`, ~414 kB since 2026-11-29: the rooms indoors are `town-rooms-*.js`, ~93 kB, and Westbay's looks `city-looks-*.js`, 5 kB, both groups of their own), Westbay (`CityPage-*.js`, ~234 kB) and its jobs and calls (`city-jobs-*.js`, ~173 / 129 / 219 kB, also read by Ôn tập when a session has a job or dispatch card). Groups take only the modules their test matches (`includeDependenciesRecursively: false`: with the default a group took shared modules like `core/storage.ts` and the entry imported it); Ôn tập's catalog learns the talk lines' ids from the review page (`core/review/catalog.ts provideTalkIds`), and the admin sandbox's seed loads only in the sandbox (`main.tsx`). The web build's size limit sits just above three.js and `chunkSizeGuard` keeps the usual 500 kB warning for every other chunk. No size warning. The portable build is still one bundle;
  - `npm run portable -- --out "<folder>"`: single-file build (default output `portable/Nghe-Noi-Am.html`, about 3.0 MB with three.js inlined). One folder goes next to it and must travel with it: `audio/` (shipped clips). The town needs no folder any more; an `art/` folder an earlier build left there is cleared (only the pictures that build copied, by its ledger).
- Before handing work back: tsc, oxlint and vitest all green, and build OK. After `npm run build`, `npm run smoke` (`scripts/smoke-build.mjs`, about 3 minutes): it fails when the chunks of `dist/assets` import each other in a circle, and opens the BUILT app (`vite preview`, headless Edge, admin on) at Hôm nay, Ôn tập, the town, Westbay and the admin sheets `?clips` / `?quat`, failing on an uncaught error, a console TypeError / ReferenceError / SyntaxError, a failed script fetch or the error card, and unless a VRoid avatar was loaded (Quaternius bodies are only counted: nobody wears one since 2026-12-18). The dev server never shows chunk-order bugs (2026-11-28: the town broke on the deployed site with "reading 'hips'" of undefined: `vrmClips.ts` / `vrmGarments.ts` sat in the `town-people` chunk but imported the `vrm` chunk, which imports `town-people`).

## 4. Repo map

```
src/
  App.tsx, main.tsx, index.css (tokens + shared classes), App.layout.css, fonts.css
  components/   shell + shared UI: AppNav, PageHeader, Popover, Segmented, FilterButton, PhTag, PlayButton,
                ListenPair (+ RealVoiceLink), SpokenSentence, Icon, ShortcutsHelp (+ useShortcuts: the shared practice keys' dispatcher), OptionKey (the number shown on a choice a number key picks), SyncBanner, VoiceNotice, ListeningTimerPill, lazyPage
  core/         pure logic + stores (tested)
    types.ts        shared contracts (Phenomenon, Sentence, DecodeResult…)
    storage.ts      localStorage wrapper, KEYS, DEVICE_LOCAL_KEYS (never synced/backed up)
    settings.ts     Settings (voice, rate, theme, dailyGoal, reviewMinutes, listenGoal, voiceEngine, lang)
    shortcuts.ts    the shared practice keys (Ctrl+Space nghe lại …): defaults, what may be recorded, device-local prefs
    nav.ts          hash router (#/route?params), ROUTES (nav:false = hidden route)
    decoder/        connected-speech decoder: decode(text) → tokens/annotations/segments/spokenText
    dictation/      normalize/align/diff/classify for typed answers
    review/         spaced repetition (tuned SM-2) for Ôn tập, docs/review-system.md
    practice/       "Practice outcome": recordTypedCheck(place, check), the one place that decides and writes what a checked TYPED answer records (correct, light, archive, first listen, dictation progress, review grade + note) for Chép chính tả, Video thật and the dictation cards; the other practice pages still call recordAttempt themselves (docs/progress-report.md §4)
    stats.ts        practice attempts (capped at 1000) + per-phenomenon counters
    history.ts      daily aggregate archive (per-device buckets, merge by max), so the report survives the cap
    listening.ts    real-listening log, stopwatch (device-local), media auto-log
    benchmark.ts    periodic checkup scoring, results, the draw of a test from the pool
    progressReport.ts  pure report model + rule-based Vietnamese "Nhận xét"
    goals.ts        Home daily plan
    realListen.ts   Hôm nay's one piece of REAL speech a day, by the sound change missed lately (docs/progress-report.md §7)
    lessons.ts      course/lesson progress
    town/           "Thị trấn" rules: xu, daily tasks, level, synced progress `town-progress`, store, walking map (content `data/town.ts`, layout `data/townWorld.ts`, game `features/town/`, docs/town.md)
    syncMerge.ts    per-key mergers for account sync and backups (every synced key needs one + tests)
    backup.ts       JSON backup/restore, clearAll ("Xóa dữ liệu")
    syncShared.ts, syncLock.ts   sync helpers (data fingerprint, device label, startup window, cross-tab reload signal) and the one-cycle-at-a-time queue
    cloud/          account sync, Google sign-in on Supabase (docs/supabase-sync.md): config (build env), auth (PKCE, no supabase-js), remote (REST + CAS write), cloudSync (pure cycle, tested), cloudController (browser glue)
    tts.ts, audioPlayer.ts      all playback: shipped Gemini clip → AI voice (only voiceEngine 'ai') → browser voice
    audioKey.ts, audioManifest.ts, audioInventory.ts   shipped clips: key per (mode, text), manifest loader, list of every built-in playback (docs/audio.md)
    playback.ts     playback modes: connected (say ?? speakText ?? text) vs careful (written text, slower), AI styles, YouGlish
    ai/             provider-agnostic AI layer (see §7)
    aiTasks.ts      AI prompts/schemas/validators: explain mistakes, generate sentences, coach
    chat/           "Nhắn tin": texting the town's people through the learner's AI key, two requests per message (the answer, then the quiet review: `reviewPrompt.ts`, `review.ts`), synced `chat-threads` / `writing-notes` / `chat-memory` (what each person remembers about the learner), `write:` review cards (docs/chat.md; UI `features/chat/`).
                How a person feels about the learner is one model for the chat and the town: `town/mood*.ts`, synced `town-mood` (docs/mood.md)
  i18n/         interface language (docs/i18n.md): lang.ts (tr, tl, getLang), translateProps + jsx-runtime (every element
                translates its own text in English mode), load.ts (dictionary chunks), en/<bundle>/<area>.ts (Vietnamese → English)
  data/         content: sentences.ts, chunks.ts, pairs.ts, lessons.ts (connected-speech course),
                courses/{spelling,irregular,loanwords}.ts, lessonTypes.ts, benchmark.ts (+ benchmarkTypes.ts)
  features/     one folder per page: home, review, lessons, decoder, dictation, pairs, drill, shadowing,
                media, stats (Tiến độ + Báo cáo), listening, checkup, settings, ai (shared AI UI), town,
                gameLines (Câu trong game, `#/review?view=game`: the game's missed lines and chat sentences, a section of Ôn
                tập kept out of its count)
    town/         "Thị trấn": TownPage + panels; engine/ (sim, life, page↔stage contract, 2D overlay), three/ (the
                  3D stage: scene/, chars/, offscreen pictures), activities/ (the game loops); TownStage3D with flat=true is the no-3D list
docs/           design-system.md, declutter-plan.md, review-system.md, courses.md, progress-report.md, ai-providers.md, i18n.md
scripts/i18n-scan.mjs   finds the Vietnamese strings, says which have no English, writes dictionary entries (docs/i18n.md §2)
scripts/build-portable.mjs   inlines the Vite "portable" build into one HTML (+ copies public/audio to <out>/audio)
scripts/generate-audio.mjs, audio-inventory.mjs   one-off Gemini clip generation (docs/audio.md; key only from GEMINI_API_KEY)
public/         icons, manifest, sw.js (service worker, never caches cross-origin)
```

## 5. Features (routes)

| Route | Nav label | What |
|---|---|---|
| `#/` home | Hôm nay | daily plan, one primary action, listening row, checkup suggestion (under "Xem thêm") |
| `#/review` | Ôn tập | SRS session: dictation/pairs/chunks/lessons/media/**word cards** (per-word cards for irregular + loanwords, 6 new words/day). `?view=game`: section "Câu trong game", the town/Westbay lines missed and the Nhắn tin sentences (`talk:`/`write:`), kept out of today's count and badge, practised in rounds of 10 in practice context (`features/gameLines/`, docs/review-system.md §14) |
| `#/lessons` | Bài học | course list → `?course=connected|spelling|irregular|loanwords` → `?id=<lessonId>`. Blocks: text, words (marks `[..]` highlighted letters, `(..)` silent letters, `why` stories), story, quiz types incl. choose / silent-letter |
| `#/decoder` | Giải mã câu | shows how a sentence is actually spoken; "Nghe" plays it that way (connected), "Rõ từng từ" the written text slowly, "Nghe người thật nói" opens YouGlish |
| `#/dictation` | Chép chính tả | listen and type; rule-based "Vì sao bạn nghe sai?" + "Hỏi AI"; "Câu của tôi" with "Tạo bằng AI"; counts the plays before each check: "Nghe 1 lần là đúng" in the result, the round summary and Báo cáo (`core/dictation/listens.ts`, docs/progress-report.md §4) |
| `#/pairs`, `#/drill`, `#/shadowing`, `#/media` | Phân biệt âm, Cụm từ, Nói nhại, Video thật | minimal pairs, chunk flashcards, shadowing, YouTube/local media with transcripts (auto-logs listening time; its dictation measures "nghe 1 lần là đúng" on real speech for lines met for the first time: `features/media/lineListens.ts`, kept apart from the app-voice number) |
| `#/town` | Thị trấn | a real-time 3D town (three.js, built in code) and Westbay, the city (`?at=city`): residents SAY connected-speech lines, the learner picks meanings, and understanding pays xu that build the town; also episodes, activities, courtship, jobs. Details: docs/town.md; dated state and caveats: docs/state.md. Links: `?talk=`, `?build=`, `?activity=`, `?at=city`. "Nhắn tin" (Chơi menu, `?activity=chat`, a resident's Sổ tay page): text the residents in English through the AI key, mistakes collected quietly into Câu trong game (docs/chat.md); the same engine face to face with Tess in Westbay (§16). |
| `#/stats` | Tiến độ | overview; `?view=report` = Báo cáo tiến bộ (4 tuần / 3 tháng / Tất cả, charts, checkup trend, "Nhận xét", AI coach) |
| `#/listening` | Nhật ký nghe | log real listening (quick add / stopwatch), milestones (10…1000 h), listenGoal |
| `#/checkup` | (hidden) | Kiểm tra định kỳ: 20 dictation sentences + 8 passages drawn from a pool (the old forms A–F + `data/benchmarkPool.ts`), several voices, every 14 days (results `version: 2`; the old short forms = 1, compared with a caveat: docs/progress-report.md §3); score = 0.6 × dictation% + 0.4 × comprehension%; audio = connected version, results record `audioMode: 'connected'` (older results = 'standard', compared with a caveat) |
| `#/duyet-k7q2m9x4` | (hidden, hard to guess) | Chế độ admin: turns on a sandbox with everything open (`core/admin.ts`, storage prefix `nghe-noi-am-admin:`, account sync off, the city's waits lifted), the real data untouched; below it, folded, every scene's lines to read (docs/town.md §22), and `?who=<name>` (e.g. `?who=lily`): every line one speaker says in the town and Westbay, off the clip inventory, with its clip state and ▶ (`features/admin/VoicePreview.tsx`); `?nghi`: the 42 shipped clips that may be cut short, to judge by ear (`SuspectClips.tsx`, verdicts on this browser only); `?state=<id>` (e.g. `?state=cinema`, a link on `?who=`): READ-ONLY state of one person off the real data (toggle: sandbox): relationship and its history, hearts, refusal windows (Max's shop, Zoe's three days, distance), what the guide points at, mood and causes, chat memory, the chat prompt's "what you share" section, game clock and last sync (`features/admin/StateInspector.tsx`, pure `stateInspect.ts explainPerson`) |
| `#/settings` | Cài đặt | voice/theme/goals, Đồ họa (the 3D town and Westbay: Tự động / Thấp / Vừa / Cao / Rất cao, device-local `graphics`, `core/town/graphics.ts`; also the town's own settings pill; the people's share of it docs/town.md §38), Phím tắt (`?section=keys`), Trợ lý AI, Tài khoản (`?section=account`; Google sign-in and sync, only in builds with `VITE_SUPABASE_*`; since 2026-11-29 also always in the shell: `AccountBox`, sidebar foot / phone top bar, docs/supabase-sync.md §4), Dữ liệu (backup file, restore, Xóa lịch sử, Chơi lại thị trấn từ đầu, Xóa dữ liệu) |

## 6. Rules you must follow

- **Design** (`docs/design-system.md` — read it fully before any UI work; reasoning in `docs/declutter-plan.md`):
  - exactly one `.btn-primary` per screen;
  - 13px minimum text;
  - no hex colours in feature CSS (use tokens);
  - prefix feature classes (`dict-`, `rep-`, `lst-`…);
  - explainers go in a closed `<details className="how">`;
  - no zeros/metrics before there is data;
  - check 375px width with no horizontal scroll, in light + dark.
- **Playback** (`src/core/playback.ts`, docs/design-system.md → Playback pattern): anything shown decoded must SOUND decoded. The main "Nghe" sends the CONNECTED text (content `say` ?? `DecodeResult.speakText` ?? text) with `mode: 'connected'`; the careful button (label `CAREFUL_LABEL` "Rõ từng từ" everywhere) sends the standard written text at `CAREFUL_RATE` with `mode: 'careful'`. Use `ListenPair` for decoded sentences. Where careful playback would give the answer away (dictation, lesson listen quizzes, drill choose cards) the slow button stays connected (`slow: true`, titled "Nghe chậm (vẫn nối âm)") and the careful version appears only after checking. Slow rates are relative (`slowRate`: never above 0.8 × the learner's rate). Never send the plain written text as the "natural" playback of an annotated sentence. Courses spelling / irregular / loanwords play sentences as written (`ListenPair asWritten`). Speakable spellings must be SAPI-safe: the measured misreads are listed in `src/core/decoder/sapiMisread.ts` and tested (no ta / ya / 'n / 'er / 'em / jus …).
- **Respelling convention:** hyphen + CAPS for stress (`KER-nəl`, `in-KREES`), matching the decoder tables in `src/core/decoder/tables.ts`. No monospace respellings.
- **Data:**
  - every new synced storage key needs a merger in `syncMerge.ts` with tests (idempotent, commutative; `syncMerge.props.test.ts` checks the laws);
  - a value replaced as a whole carries its own change time (`settings.changedAt`, custom sentence `updatedAt`, media `prefs.changedAt`): the merge never decides by "which machine wrote anything last";
  - deleting a synced record leaves a tombstone (`recordTombstone`, `core/syncMarkers.ts`; listening log has its own); "Xóa dữ liệu" (`clearAllData`), restore (`restoreBackup`) and "Xóa lịch sử" (`recordKeyReset`) leave a reset marker so other machines drop their older data instead of merging it back;
  - device-only state goes in `DEVICE_LOCAL_KEYS` (e.g. `voice-ai`: the paid AI voice is chosen per browser, never synced or imported);
  - AI config/usage uses its own prefix `nghe-noi-am-device:`, so it is never synced or backed up. The account session, the account-sync base and the pending sign-in use it too (`nghe-noi-am-device:cloud-*`).
  - Account sync (`src/core/cloud/`, docs/supabase-sync.md) carries exactly what a backup carries (`exportBackup`) and merges through `mergeData`; a new synced key works once it has its merger. Its short key must match `^[a-z0-9][a-z0-9-]{0,63}$` (the table's CHECK).
  - Supabase URL + publishable key come only from the build env (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`: `.env.local`, repository secrets `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY` in the deploy workflow), never from the repo. Never a secret / service_role key (refused by `parseCloudConfig`).
  - `loadJSON(key, fallback)` returns the fallback when the stored JSON shape differs from a non-null fallback (a stored `null` for an object key once white-screened every load). Boot steps in `main.tsx` run one by one inside try/catch, and `RootBoundary` wraps the whole app with a rescue card (reload / save a copy / clear).
- **AI keys:** `baseUrlAllowed` (`src/core/ai/defaults.ts`) is the only gate for base URLs. Cloud kinds accept their official https origin or loopback only; `openai-compatible` accepts https, or http on loopback/LAN. It runs in sanitize (stored configs are repaired) and in `effectiveBaseUrl` at request time. `AiConfig.keyStore: 'session'` keeps keys in sessionStorage only. Reason: every `file://` page shares one origin in Chromium, and so does every project on `hnp180493.github.io`.
- **Practice keys** (docs/design-system.md → ShortcutsHelp): the actions every practice page repeats (nghe lại, nghe chậm, từng cụm, rõ từng từ, gợi ý, bỏ qua / câu tiếp) use ONE set of keys from `src/core/shortcuts.ts`, wired with `useShortcuts` (calls what the button calls; `false` = not now) and listed with `ShortcutsHelp shared`. Never a page's own Esc-to-replay or a new key for one of these actions. They carry Ctrl / Alt / Cmd so they work while typing; the prefs are device-local (`shortcuts`).
- **Play buttons:** never let a ▶ speak a lone weak-form function word as written while a reduced form is shown (`contradictsShown` / `segmentPlayback` / `annotationPlayback` in `src/core/playback.ts`); such buttons are hidden.
- **Content:** course authoring contract is in `docs/courses.md`. Content tests validate shape, the decoder agreeing with `focus` labels, and that checkup items don't overlap practice content.
- **Honesty** (`docs/progress-report.md` §6): hedge small samples, never claim native-level, label self-ratings as "tự đánh giá" ("self-rated" in English). The same in both languages.
- **Interface language** (docs/i18n.md): write every new string in Vietnamese as before, then give it an English entry (`node scripts/i18n-scan.mjs --todo <area> …`, `--apply`); `src/i18n/coverage.test.ts` fails on a string without one, the meaning of an English line (`vi`, options, questions) included since 2026-11-27 (Westbay's go to bundle `city`, docs/i18n.md §4); a meaning with a value in it keeps its placeholder and is looked up with `tr()` before it is filled. A Vietnamese sentence with values is a `` tl`…${x}…` `` template; text that never reaches an element whole (canvas, `document.title`, `confirm`, parsed markup, a label inside another string) goes through `tr()`; never `tl` / `tr` / `getLang` in a module-level constant (the language is not known yet). The learner's own text and Vietnamese examples carry `data-vi`. Check new buttons at 375px in English too (English labels are longer). The English being taught and what is spoken never change.
- **AI is an add-on:** with no provider configured, everything must behave exactly as without AI. AI calls only on user action; nothing loops, runs in the background or auto-bills. The one exception is Nhắn tin (docs/chat.md §10, owner 2026-12-14): the partner texts first every 0.5–1.5 GAME days and an ex every 3–5 (random, the schedule kept per browser in its own game clock); the AI writes that message ONCE when it comes due while the learner is in the town with the page in front of them (or when Nhắn tin opens), one request per due message, never with the page hidden; a toast and dots tell the learner (no AI call for a sign).

## 7. AI layer (`src/core/ai/`, docs/ai-providers.md)

- **Providers:** `gemini` (first-class), `openai`, `anthropic`, `openrouter`, `openai-compatible` (custom base URL, e.g. Ollama/LM Studio). To add a provider, write one adapter in `providers/`, add one line in `registry.ts`, and add its defaults in `defaults.ts`.
- **All providers in the UI again (owner, 2026-12-06, reversing the Gemini-only decision of 2026-11-07):** "mở rộng thêm provider nữa, hiện tại tao thấy mới cho mỗi gemini". Settings → Trợ lý AI has one "Thêm nhà cung cấp" menu (2026-12-19, "gộp chung đi"): Gemini first (free tier), then OpenAI, Claude, OpenRouter, a local OpenAI-compatible server (`KINDS` in `src/features/settings/AiSection.tsx`). "Dùng để soi lỗi câu bạn viết" (`reviewProvider`, shown with two or more providers) sends only the chat's review to another provider (docs/chat.md §2). "Dùng cho giải thích và tạo câu" has "Không dùng" (`NO_TEXT_PROVIDER`): no text AI (explanations, sentences, coach, Nhắn tin), the AI voice kept. Gemini stays the preferred voice: a newly added Gemini provider becomes the TTS default; TTS is unchanged.
- **Streaming:** `aiStream(req, onDelta, opts)` streams text from every provider (Gemini `streamGenerateContent?alt=sse`, OpenAI / OpenRouter / openai-compatible chat completions `stream: true`, Anthropic messages `stream: true`; `http.ts sendStream` reads the SSE), same provider choice, errors, redaction, base URL gate and abort as `aiText`; no retry by default, never once text arrived; first piece within the text timeout, then 30 s idle, 120 s at most. A server that ignores `stream` answers whole (one piece). Nhắn tin uses it (docs/chat.md).
- **Public API** (`src/core/ai/index.ts`): `aiText`, `aiJson` (schema-validated, one repair round), `aiSpeak` (TTS, IndexedDB LRU cache 50 MB, in-memory fallback), `aiImage` (one picture, no retry: Gemini, OpenAI, OpenRouter; Nhắn tin's photos, docs/chat.md §11), `testProvider`, `listProviderModels`, `aiStatus`, plus hooks.
- **Errors:** every failure is an `AiError` with a Vietnamese message, and keys are redacted.
- **Default models (checked 2026-11-06):** Gemini text `gemini-3.6-flash`, Gemini TTS `gemini-3.8-flash-tts` voice Kore. Defaults age; they live only in `defaults.ts`. OpenAI TTS models retire on 2027-01-06.
- **Verified live with a real Gemini key:** connection, model list, text, JSON, TTS (WAV 24 kHz), and the explain/generate/coach prompts.
- **Shipped Gemini clips (owner's request, 2026-11-07):** every built-in playback is generated once with Gemini Kore (`npm run audio:generate`, docs/audio.md) into `public/audio/` and played from there by default: no key, no cost. Key = `audioKey(mode, text)` (`connected` / `careful`, `plain` for a playback without a mode).
  - **Generated 2026-11-07:** all 5,526 clips (41.9 MB MP3, 40 kbps) via the Gemini Batch API, 0 failures, `AUDIO_STYLE_VERSION` 3. Pace: a native speaker's normal conversational speed. The owner rejected both "fast" and "unhurried"; learners slow it down with Settings → Tốc độ đọc. Changing `CONNECTED_STYLE`/`CAREFUL_STYLE` or any built-in text means re-running `node scripts/generate-audio.mjs` (only missing clips are made) and bumping `AUDIO_STYLE_VERSION` if a style changes.
  - The portable build copies them to `<out>/audio/`. The owner's folder is `OneDrive - utop.vn/Pictures/NgheNoiAm`. Keep `audio/` next to the HTML.
- **Voice engine:** `Settings.voiceEngine` = `'clips' | 'ai' | 'browser'`. `'clips'` ("Giọng Gemini có sẵn", the default and the migration target of the old stored default) plays shipped clips and, for any text without one, the browser voice: it never makes a paid request, even with a key set for AI tasks. `'ai'` (explicit choice only, per browser: stored in the device-local `voice-ai` key, never in the synced settings; an imported or synced 'ai' becomes 'clips'; "+ Gemini qua key (tốn phí)") plays shipped clips too and routes texts without a clip through `aiSpeak` with the style of the playback mode (`speak(text, { mode })`: `CONNECTED_STYLE` / `CAREFUL_STYLE` / default; the TTS cache key includes text + style), falling back to the browser voice on errors. `'browser'` is always the browser voice. A circuit breaker plus `VoiceNotice` handle repeated AI failures: settings errors until the settings change, a provider quota until the next local day (1–6 h), network/5xx/429 for a cooldown, and 'bad-response' / 'safety' / 'bad-request' per text (3 in a row pause the whole AI voice 10 min). `browserOnly` playback (dictation "Từng cụm") still plays shipped clips; it only keeps the paid AI voice out.
- **A shipped text is never paid for:** when its clip file does not load (skipped for 2 min; 2 failures in a row skip all clips for 2 min), or the manifest is unknown (a slow load: the first playback waits `MANIFEST_WAIT_MS` 4 s; a failed load: retried after 30 s), playback uses the browser voice, not the AI voice, and `CLIPS_NOTICE` says so once. A clip that is only SLOW (not sounding after `STATIC_LOAD_TIMEOUT_MS` 12 s) is not a failure: that playback uses the browser voice, the file keeps loading and is not skipped; only 3 slow ones in a row with none playing skip all clips for 2 min (2026-12-10: GitHub Pages took 0.5–15 s for clips its edge had not cached, and the old 8 s / 2-in-a-row rule turned a whole episode into the browser voice). Talks and episodes fetch every line's clip when they open (`warmSpeechAll`, 4 at a time); a waiting play button says "Đang tải giọng…" for a clip and "Đang tạo giọng…" only for the paid AI voice (`VoiceStatus.pendingKind`, `components/pendingLabel.ts pendingWords`). The manifest is preloaded at app start (`main.tsx`). The service worker answers the manifest from its cache when the network stalls for 3 s (marked `X-NNA-Manifest: cached`: the app asks again after 20 s), keeps clips LRU (400), names the clip cache after the manifest's `generatedAt` but carries over the clips whose manifest entry did not change (file, duration, voice, engine), and lets two requests for one clip share one network fetch.
- **AI calls only after a click:** `prefetchSpeech` arms clips that are made only when the learner next plays something (`after: text` = only when that text is played: dictation arms the NEXT sentence after the current one); `speak(…, { auto: true })` (dictation auto-play) never makes a new paid request, it reuses a clip made this session or uses the browser voice.

- **Free tier is the norm:** a free Gemini key allows a few TTS requests per minute and 10 a day for `gemini-3.8-flash-tts` (measured by the owner's run of `npm run audio:generate` on 2026-11-27: "limit: 10"; the note said ~30 before), and no Batch API (400 "Precondition check failed", the script then goes one by one). A run that hits the limit keeps what it made; the next run makes only what is missing. **Burning free RPD: always `--bundle` (start 5, `--concurrency 1`).** Quota counts **requests**, not clips. **If a pack cuts/checks lệch: STOP, report to the owner at once** (exit 5, `<work>/bundle-halt.wav` + `.json`) — they double-check before any more gen. Do not silent-fallback, do not panic to solo `--limit 10`, do not burn the other keys (2026-12-03: agent did; ~62 clips from 7 keys). Continue only after they OK (`--no-halt-on-pack-fail` or a fixed `--bundle`). Solo `--limit 10` only when they ask. `prefetchSpeech(texts, { mode, ahead, after })` arms only the first text by default (`PREFETCH_AHEAD_DEFAULT = 0`), never careful clips, and nothing is made before a click; a 429 pauses the AI voice quietly (breaker) and the browser voice plays.

## 8. Testing approach

- Unit tests sit next to the code. They cover DST, sync merges and simulations (60-day SRS load).
- **Seeing the 3D town (2026-11-25):** an agent's commands run on a machine without a graphics card, so the town does not draw in its headless browser or its browser pane. `node scripts/town-shot.mjs "http://localhost:5173/#/town?r=soft" out.png --wait 22000` takes a picture of it on the software renderer (`?r=soft`, dev builds only; `--js2` runs code in the page first, the engine is `window.__town3d`; `--w 390 --h 844` a phone). LOOK at what you changed in the world before you say it works; motion and sound still need the owner. `npm run look` (scripts/town-look.mjs, docs/town.md §50) is the fuller check: both worlds at dawn, noon, dusk and night, the square, the pond from four sides, a frame-to-frame flicker map at night and a step of the town rising, into `.look/`.
- **Measuring the town's hitches (2026-12-10):** `node scripts/town-perf.mjs --build --label <name>` builds with `VITE_TOWN_PROBE=1` (opens `__town3d` and `?r=soft` in a built app) and walks 60 s through the town and Westbay in headless Edge: CPU frame parts, long tasks, GC, programs compiled mid-walk (with their material), draw calls, React commits, files fetched; `.perf/<label>-<walk>.json`. CPU and allocation numbers only: the GPU here is software (docs/town.md §38).
- **E2E/screenshots:** earlier sessions used headless Edge over CDP with a throwaway profile, plus a local mock Gemini server for AI flows (fake key, base URL override allowed only for localhost/127.0.0.1). Those scripts lived in a temp folder and are **not** in the repo. Recreate them if needed, and take views at 1600×900 dark and 375×812 dark plus one light.

## 9. State and known open issues

The long dated log (Thị trấn, Westbay, jobs, sync, i18n, practice keys, audio passes…) is in **docs/state.md**; read the part for the area you touch. What matters for any new work:

- Nothing in the 3D town / Westbay has been watched or played by a person (only pictures on a software renderer and scripts in headless Edge); no real phone, weak laptop, sound or touch test.
- Westbay's lines, the town's stories and the English interface (~13k meaning strings too) were written by models and read by nobody.
- Every game number (xu, pay, prices, patience, friendship points, difficulty, timings) is an untuned guess; xu / level / hearts are a game score, never a measurement.
- Voices: old content has shipped clips; Westbay's are optional inventory groups, mostly NOT generated (docs/audio.md "Westbay's voices"): a line without a clip plays the browser voice. The town's bench / radio scenes and Bay FM are browser voice only (not in the clip inventory; do not add).
- The 210 clips of commit 82e1d234 (old splitter, may hold the wrong words) were taken out on 2026-12-09 and wait to be made again: one session `--raw`, another `--cut-packs` (docs/audio.md "To redo"); until then those lines (3 in the town) play the browser voice.
- Speakable text was verified only against Windows SAPI (Microsoft David); neural voices were not re-measured.
- Account sync: not tried live on a second machine, after a token refresh, or via the portable paste-code flow.
- Not tested on real devices: AI audio unlock on iOS/Safari, IndexedDB on file://, YouTube auto-logging.
- Checkup: small per-phenomenon samples; a draft started before the connected-audio change is recorded as 'connected' (mixed audio).
- Red-team items still open: checkup page calls prefetchSpeech without `after` (harmless); the rescue card's clear leaves no reset marker; a reset also drops another machine's unsynced practice; tombstones expire after 180 days.
- AI quality: generated Vietnamese translations are occasionally clunky; the coach filter misses some unsupported trend phrases.
- Practice keys were not tried by hand on Ôn tập, Cụm từ, Nói nhại, Bài học, Video thật, Kiểm tra; no IME, Firefox or Mac test.
- Home: the baseline-checkup suggestion is folded under "Xem thêm" on purpose.
- An agent cannot see the 3D town: prove changes with a test over what is drawn or a scripts/town-shot.mjs picture, and say what was not seen or heard.

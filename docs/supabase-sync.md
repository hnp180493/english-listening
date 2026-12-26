# Account sync: Google sign-in on Supabase

Daily Listening can sign in with Google and keep the learner's data in the **same Supabase project as daily-english**
(`D:\Test\daily-english`, the "main" project that holds daily-english's users and auth). Since 2026-11-22 it is the
only sync channel (the owner: "xài superbase thôi"; the folder sync was removed, see §8); the JSON backup file stays.
Without a network, without signing in, or in a build without the project configured, the app works on this browser's
localStorage alone.

Code: `src/core/cloud/` (`config.ts`, `auth.ts`, `remote.ts`, `cloudSync.ts` pure + tested, `cloudController.ts`
browser glue), UI `src/features/settings/CloudSection.tsx` ("Tài khoản" card in Cài đặt) and the shared
`src/components/SyncBanner.tsx`. SQL: `daily-english/supabase-migrations/18-create-nghe-noi-am-sync.sql`.

## 1. How daily-english uses Supabase (read 2026-11-22)

- Two projects. **Main** (`pxxbalgsvnpvxhnnkeyg.supabase.co`): Supabase Auth with **Google only** (`email` is also on in
  the project settings), tables `users`, `user_progress`, `user_favorites`, `user_achievements`, `user_rewards`,
  `user_reviews`, `learning_path_progress`, `user_skill_data` (generic per-user JSON blobs), all with RLS
  "own rows only". **Tracking** (a second project): `user_exercise_history`, `daily_challenges`, `weekly_goals`,
  authenticated by forwarding the main project's JWT in an `x-auth-token` header.
- Client: `@supabase/supabase-js` with `flowType: 'pkce'`, `detectSessionInUrl`, redirect `${origin}/home` (site
  `dailyenglish.qzz.io`, `CNAME`). URL + publishable key come from `src/environments/environment*.ts` (git-ignored)
  and, for the deploy, from repository secrets written into `environment.prod.ts` by the workflow.
- New accounts are refused when the database reaches 410 MB, for both apps: trigger `refuse_signup_when_full` on
  `auth.users` (2026-12-24, daily-english `supabase-migrations/21-refuse-signup-when-full.sql`; before that only the old
  Daily English site checked, in its own code). Existing accounts sign in and sync as before. Supabase sends the learner
  back with "Database error saving new user", which `auth.ts` turns into a plain sentence. Daily Listening
  does not create a `users` row; its table references `auth.users` directly.

Daily Listening uses only the **main** project. It does not use supabase-js: four GoTrue calls (authorize, PKCE token,
refresh, logout) and three PostgREST calls are a few hundred lines (`auth.ts`, `remote.ts`) and keep the portable file
small.

## 2. Storage design

Table `public.nna_sync`, one row per (user, storage key):

| column | |
|---|---|
| `user_id` | `auth.users(id)`, default `auth.uid()`, cascade delete |
| `key` | the app's short storage key (`review-cards`, `listening-log`, `settings`…), `^[a-z0-9][a-z0-9-]{0,63}$` |
| `value` | the raw JSON text of that localStorage key (text, so a client compares it byte for byte), ≤ 5 MB |
| `rev` | from one global sequence, new on every insert/update (set by a trigger, never by the client): a different rev means "someone else wrote it", even after delete + re-insert |
| `device`, `updated_at` | for the learner's eyes / the merge of keys without their own change time |

- RLS: select / insert / update / delete only where `auth.uid() = user_id`, role `authenticated`; nothing for `anon`.
- Writes go through `nna_sync_write(changes jsonb, device text)` (SECURITY INVOKER, so RLS applies): every change names
  the rev it was built on (`base`, or null for "no row yet"); the batch is applied **only if none of those rows
  changed** (compare-and-swap, all or nothing), else it returns `{ ok: false, error: 'conflict' }` and writes nothing.
  A learner's rows are capped at 25 MB in total (`quota`), because the project's free 500 MB is shared with
  daily-english.
- What travels: exactly what the backup carries (`exportBackup`): every `nghe-noi-am:` key except
  `DEVICE_LOCAL_KEYS`. Never: the AI config and key (`nghe-noi-am-device:` prefix), the paid-voice choice
  (`voice-ai`), the running stopwatch, the checkup draft, the account session itself.

## 3. One sync cycle (`cloudSync.ts`)

This browser keeps, per key, the `rev` and a hash of the value it last synced (its **base**, device-local key
`nghe-noi-am-device:cloud-sync`). A cycle:

1. lists the rows' `key, rev` (one small request); fetches values only for rows whose rev differs from the base
   (every row once when the reset marker was changed elsewhere, see 3). An answer that cannot be read is an error,
   never an empty account, and so is a reset marker that is listed but cannot be read, on a first connection too: nothing
   is decided without it. (The app never writes such a row; one that stayed broken would hold sync back until it is fixed
   in the table.);
2. per key: remote rev = base rev → nobody else wrote it, this browser's value (or its delete) stands; remote changed
   and local unchanged → take theirs; both changed → both sides go to the merge; row gone and local unchanged →
   deleted here too. Taking theirs has one addition (2026-12-23): a machine still on an older build writes a value back
   without the fields it does not know, so in the keys whose merger is a union or a maximum (`RESTORES` in
   `core/syncMerge.ts`: town-life, town-progress, town-jobs, town-cafe, town-ear, chat-memory, chat-threads, writing-notes) this
   browser's own copy is merged in as well and the result is written back, but only when it adds something as a merged
   value (else the account's text is taken as it is and nothing is written). Only what their value has NO version of comes
   back: that machine had read this copy, so a story, a look, a level it holds is newer even when its clock is behind and
   its stamp says otherwise. What a machine drops on purpose at a cap (a memory note, an old daily row) is not brought back;
3. merges with **`mergeData` from `core/syncMerge.ts`**: the same mergers, reset markers and tombstones as the
   backup and the old folder sync. The reset marker always keeps this browser's own value in the local side, so "Xóa dữ liệu", a restore or
   "Xóa lịch sử" or "Chơi lại thị trấn từ đầu" made elsewhere drops this browser's older data instead of merging it back (tested). A row still in the account after such a reset is what it kept (a restore writes only the values that differ), so it is taken as the account's even when its rev is unchanged; a value kept by a reset made here stands the same way, and a key it cleared goes from the account even when only the other machine had written it. The marker both sides already share counts for both, so work done after it on two machines is merged as usual (2026-12-23). Remote values are sanitised like a backup import (settings through `sanitizeSettingsJSON`, broken
   JSON or device-local keys ignored and never deleted);
4. applies the result here (before the first render, or at a quiet moment followed by a reload; otherwise it writes
   nothing and waits, status 'remote-newer'), then writes the differences with compare-and-swap. After the first render
   it applies and reloads at once, and the reloaded page writes them (its stores would otherwise write their old copies
   over the merge while the request runs); never twice in a row (`held` in the base), so a write is not put off for long. A hidden page writes first, then reloads
   (or reloads at once when it is shown again before that). If the base is dropped while a cycle runs (the rescue card), the
   cycle starts over as a first connection and never writes the old base back. On a
   conflict it starts over (3 tries); once a try has applied something, the cycle ends as 'applied' whatever stops the
   next one, so the page is loaded again. On a network error nothing is lost: unwritten keys still differ from their base
   and go out next time.

A first connection (first sign-in on this browser, or another account) merges both sides without honouring resets,
like the old folder sync's "Gộp": nothing is replaced. Sign-out keeps the data here and in the account and forgets the base.

When: at start (≤ 1.5 s before the first render; cycles run one at a time: `core/syncLock.ts`), 4 s after
a local change (one made while a cycle runs goes out in one more cycle right after it), when the page is hidden or comes back, on `online`, every 5 minutes while visible, and on
"Đồng bộ ngay". Network errors are quiet (status "Đang ngoại tuyến" in Cài đặt); an ended session shows the banner.

**Taken in by itself (owner, 2026-12-07: "sao cứ bắt đồng bộ tay vậy").** Until then newer account data that arrived
after the first render showed the banner "Có dữ liệu mới trong tài khoản → Tải lại" every time another machine wrote.
Now there is no banner: the page takes the data in and reloads at the first quiet moment (`core/cloud/quietApply.ts`,
tested): the tab is hidden; or it came back into view (it looks at once then) and the learner has not pressed,
clicked, touched or scrolled yet; or the learner moves to another page (a new route, not the town's own params) and has
not touched the new one when the data arrives.
Never while the focused field holds typed text, a dialog is open, the portable file's code came less than 10 minutes ago and "Xong" was not pressed (after that the code is spent and the tab syncs again by itself, the card still open or not), an AI request is on its way (`core/ai/running.ts`), an audio / video element, a spoken line or a recording plays, on Video thật
(a YouTube video may play there unseen: only on a page change), or within 30 s of the last such reload in this tab
(no reload loop). While it waits, this machine's changes are kept and merged in then. "Đồng bộ ngay" in Cài đặt still
does it at once. Not tried live: two real machines, a phone.

## 4. Sign-in

PKCE with the code verifier in device-local storage (`nghe-noi-am-device:cloud-pkce`, forgotten after 30 minutes).
The session (access + refresh token, user id, email, name) is in `nghe-noi-am-device:cloud-session`: never synced or
backed up, kept by "Xóa dữ liệu" (which then empties the account's copy too). Tokens refresh a minute before expiry,
or once when the server refuses the access token earlier (a slow clock on this machine), under a cross-tab lock where the
browser has `navigator.locks`; a refused refresh, or a second refusal right after one, ends the session ("Cần đăng nhập
lại"), the data stays. A refresh answered after a sign-out (here or in another tab) is not stored; its session is ended.

- **Web (GitHub Pages, dev server):** "Đăng nhập bằng Google" → Google → back to the same page with `?code=…` → the
  code is exchanged, the first sync runs (merge), the page reloads if data changed.
- **Portable file (`file://`, origin `null`):** Google cannot send a browser back to a file. The file opens the WEB app
  in a new tab with `redirect_to=<web app>?nna_login=portable`; after Google the web app does not use the code but
  shows it ("Mã đăng nhập cho bản mở từ ổ đĩa", "Chép mã"); the learner pastes it into the file, which exchanges it
  with the verifier only it holds (a code without its verifier is useless, so showing it is safe). Supabase's API
  answers `Origin: null` (checked 2026-11-22: REST preflight `Access-Control-Allow-Origin: *`, Auth `null`), so after
  that the file syncs directly. Limits: it needs the network once per sign-in and a pop-up allowed; Chromium gives
  every `file://` page one storage origin, so any local HTML file opened in the same browser could read the session
  (same caveat as the AI key, docs/ai-providers.md).

**Where the learner signs in (2026-11-29, owner: "ai đời lại giấu ở cài đặt").** The shell shows the account at all times: a row at the foot of the sidebar and of the phone menu, a round button in the phone top bar (`components/AccountBox.tsx`, labels in `core/cloud/account.ts`, tested). It opens a Popover to sign in with Google or sign out (no "Đồng bộ ngay" there, owner 2026-11-29: the sync runs by itself; a button shows only to try a failed sync again or to load newer data), with the same calls and confirmation as Cài đặt → Tài khoản (`components/useCloudActions.ts`, `SignOutConfirm.tsx`), which stays the full place (`#/settings?section=account`; the portable file's code). **The box says nothing about a sync that works** (owner, 2026-12-26: "bỏ cái sync đi giùm cái, gây mất tập trung quá": its line and dot changed with every answer): signed in, only the avatar and the name (`rowLine` null); a failed sync still shows "Lỗi đồng bộ" and the warning dot, and the state is in the panel and Cài đặt → Tài khoản. Hidden in a build without `VITE_SUPABASE_*`; in the admin sandbox it says the data is not synced. Seen only against a local mock with a fake session; no real Google sign-in from it.

**What the status card shows (2026-12-18; owner saw a break-up from the day before missing on his phone and could not tell whether the phone had synced).** Cài đặt → Tài khoản, signed in: the account's email, this device's label ("Edge · Windows", what it writes in `nna_sync.device`), the last SUCCESSFUL sync (date, time and "x phút trước"), the latest attempt and its error in plain words when it failed after that success, whether this device holds changes the account does not have yet ("Thay đổi chưa gửi": the `dirty` flag of the sync base), and the other devices that wrote to the account with the time each last did. Nothing is shown before there is data (no "pending" line before the first sync, no "no other device" line before the rows were read). "Đồng bộ ngay" runs one cycle and says how it ended ("Đã khớp với tài khoản, không có gì mới", "Đã gửi N mục…", the error). Code: `core/cloud/syncStatus.ts` (pure, `syncStatus.test.ts`), facts kept by `cloudController.ts` (`lastAttempt`, `dirty`, `devices`, `deviceLabel` in `CloudState`; the last attempt and the device list are device-local in `nghe-noi-am-device:cloud-status`, per account, dropped on sign-out).
- **No new synced key and no migration.** Every `nna_sync` row already has `device` (the writer's label) and `updated_at` (server time); `list()` now also selects `device`, and the list is "the last writer of each row, newest write per label". A device whose rows were all rewritten by another one since drops off the list (that other device merged its data first, so nothing is lost), and two browsers with the same label ("Edge · Windows" twice) show as one. If a true per-device heartbeat is ever wanted it needs its own row and merger; it was not built because every cycle would then write (and other devices would reload for it).
- A failed cycle is recorded by `settle()` (offline included, with its message); `remote-newer` counts as reaching the server.
- Not tried: a second real machine or a phone against the real project, only the in-memory table of the tests (two and three browsers: who shows as a writer, a reader that never writes does not show, `dirty` set by a change and cleared by a good cycle).

## 5. Setup the owner has to do (not done by any agent)

1. **Run the migration** `daily-english/supabase-migrations/18-create-nghe-noi-am-sync.sql` in the main project's SQL
   editor (safe to run twice). It only adds `nna_sync`, its sequence, trigger, policies and `nna_sync_write`; no
   daily-english table changes. **Done 2026-11-22**; checked afterwards through the Supabase MCP: RLS on, 4 policies,
   the trigger, execute for `authenticated` only, nothing for `anon`, advisors without new warnings.
2. **Supabase → Authentication → URL Configuration → Redirect URLs**: add
   `https://hnp180493.github.io/english-listening/**` and, for local work, `http://localhost:5173/**`. Without it
   Supabase sends the learner to the Site URL (daily-english) instead of back to Daily Listening. The Google provider and
   its Google Cloud client need no change (the callback stays `https://<project>.supabase.co/auth/v1/callback`).
3. **Build values** (never in the repository): GitHub → english-listening → Settings → Secrets → Actions:
   `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (the workflow passes them as `VITE_SUPABASE_URL` /
   `VITE_SUPABASE_PUBLISHABLE_KEY`). For local and portable builds: `.env.local` from `.env.example`. A
   `sb_secret_…` key is refused by `parseCloudConfig`. A publishable key is meant to be public (it ships in the page
   bundle, and so in the portable file); RLS is what protects the data.

## 6. Sharing data with daily-english

Built 2026-11-22 (the owner asked for the first two rows below; words were not asked for and are not built). SQL:
`daily-english/supabase-migrations/19-shared-listening-and-days.sql`, two SECURITY INVOKER functions:

- **Listening minutes, daily-english → Daily Listening (one direction).** daily-english's listening player measures the
  time its speech engine actually speaks (`ListenClock` in `daily-english/src/app/services/nna-bridge.service.ts`, one
  utterance counts at most 2 min) and, on leaving the track (or closing the tab), calls
  `nna_add_listening(p_id, p_day, p_seconds, p_title)` when at least 30 s were heard. The function adds an entry to
  this app's `listening-log` row in `nna_sync`: id `de-<track>-<yyyymmdd>` (one per track per day; a later visit adds
  its seconds), source `khac`, title "Daily English: …". It does nothing for an account that has never synced Nghe Nối
  Âm (no `nna_sync` rows), or when that entry was deleted here (tombstone). The row's new rev makes this app merge it
  with `mergeListeningLog` like any other change. Note: these are minutes of a synthesized voice, not native media;
  the title says where they come from.
- **A streak counting both apps (read only, each app).** `shared_learning_days(p_since, p_tz)` returns the days
  studied in either app: this app's synced `stats.activeDays`, and for daily-english the running streak range
  (`lastStreakDate`, `currentStreak`) plus the days of the latest translation attempt per exercise and of pronunciation
  attempts in `user_progress` (its compressed format; daily-english keeps only the latest attempt per exercise, so older
  days outside the running streak can be missing). Daily Listening shows it in Tiến độ as the "Chuỗi ngày" hint
  "Tính cả Daily English: N ngày" when that is longer than its own streak (`useSharedDays`, fetched at most every
  10 minutes, signed in only); daily-english shows "Tính cả Daily Listening: chuỗi N ngày học" under the streak on its
  Today page when the learner has Daily Listening days.
  **Since the new Daily English (2026-12-24)** nothing writes `user_progress` any more, so the function only knows the days up
  to then. The days since come from the browser itself (2026-12-26, `core/dailyEnglish.ts`): both apps are on one address, and
  Tiến độ reads the days in `dich-cau:progress` (skipped when its `dich-cau:synced` owner is another account). A machine where
  Daily English was never opened therefore does not count them. The same module gives Hôm nay's "Daily English còn N câu cần
  ôn" once the plan is done, and leaves `review-left` (device-local: the day, the number on the menu's Ôn tập, whether there is anything to review at all, whose it is) for
  Daily English to say the same the other way round.

The original proposal:

Today the two apps share **the account** (same Google sign-in, same `auth.users` id) and nothing else: Daily Listening only
reads and writes `nna_sync`; daily-english's tables are untouched. Real sharing needs a decision from the owner and,
for anything daily-english should show or write, changes in daily-english:

| What | Direction | Cost |
|---|---|---|
| Real listening time (Nhật ký nghe) | daily-english's listening practice adds minutes to Daily Listening's `listening-log` row (same entry format, its own ids) | daily-english code; merge already handles it |
| "Học hôm nay" streak across both apps | each app reads the other's active days (Daily Listening: `stats.activeDays` in `nna_sync`; daily-english: `user_progress.lastStreakDate/currentStreak`, compressed format) | read-only display in each app; daily-english's progress format is compressed (`20251126_compress_*`), so a small view or function is safer than parsing it in the browser |
| Words learned (Daily Listening irregular / loanword cards ↔ daily-english flashcards in `user_skill_data`) | copy or show | different card models and SRS; most work, least clear value |

Recommended first step: the listening minutes (one direction, no schema change), then a read-only "cả hai app" streak.

## 7. Checked / not checked (2026-11-22)

Checked:
- 34 unit tests (`src/core/cloud/*.test.ts`): two and three browsers against an in-memory table with the server's
  rules (first connection merge, steady state with one request, both sides changed, settings by their own change time,
  a write landing between read and write, offline, broken remote values, sanitised settings, key delete, tombstoned
  custom sentence, "Xóa dữ liệu", restore, "Xóa lịch sử", failed write keeps the base); auth URL / PKCE (RFC 7636
  vector) / callback parsing / token errors; REST request shapes and error mapping. Two deliberate breakages
  (reset marker rule, CAS check) each made a test fail.
- The migration on PGlite (Postgres in Node) with a stand-in `auth.uid()` and the `anon` / `authenticated` roles:
  runs twice; RLS hides user A's rows from user B and blocks B's insert as A; `anon` can neither read nor call the
  function; stale `base` → conflict, and a batch with one stale change writes nothing; deletes with and without base;
  client-chosen `rev` ignored; the 25 MB cap rolls the batch back.
- In the dev server against a local mock of the two REST endpoints, with a fake session: the startup pull, a settings
  change written 4 s later, newer remote data while the page is open → banner → "Tải lại" merges and keeps the local
  change, sign-out keeps the data, the authorize redirect URL, the portable code card; 375 px dark (no sideways
  scroll) and desktop dark; in light only the banner was looked at.
- Against the real project, read-only: `/auth/v1/settings` (Google on), CORS for `Origin: null`, `/authorize` redirects
  to Google.

Not checked:
- **Nothing against the real project with a real account**: the migration is in place (above), but no real Google
  sign-in, token exchange, refresh, or row written yet.
- The portable flow end to end (`npm run portable` was not run with the values; the paste-code step only seen from
  the web side), `navigator.locks` refresh across two real tabs, iOS Safari.
- Real latency on a slow network (the first paint still waits at most 1.5 s). A first pull that ends after that
  applies nothing and never reloads (2026-12-04: the 2026-12-01 late apply-and-reload could reload under a learner who
  had started typing); it shows the remote-newer banner, and only when the account really holds something new for
  this browser (`runCloudCycle` asks `canApply` only then), so a slow pull with nothing new ends quietly.

## 8. The folder sync is gone (2026-11-22)

The owner chose Supabase as the only sync ("xài superbase thôi"). Removed: `core/folderSync.ts`,
`core/folderSyncController.ts` (File System Access API, its IndexedDB `nghe-noi-am-sync` with the folder handle and
the undo copy), `features/settings/SyncSection.tsx` and their tests. What it shared with account sync moved to
`core/syncShared.ts` (data fingerprint, device label, startup window, the cross-tab `nghe-noi-am-sync-applied` reload
signal, now listened to by `cloudController.ts`). Kept: `syncMerge.ts`, tombstones and the reset marker, `syncLock.ts`,
the JSON backup and restore, "Xóa lịch sử" and "Xóa dữ liệu" (Cài đặt → "Dữ liệu").

A browser that had a folder connected stops quietly at its next start (`retireFolderSync` in `cloudController.ts`):
its bookkeeping key `nghe-noi-am-sync`, the IndexedDB database and the session undo marker are removed; its learner
data stays exactly as it was in localStorage, and the `nghe-noi-am-data.json` file in the folder is left untouched (it
is also a valid backup for "Nhập bản sao lưu"). If it is not signed in, the banner says once "Đồng bộ qua thư mục đã
thôi dùng … Đăng nhập Google để đồng bộ giữa các máy" (device-local `nghe-noi-am-device:folder-retired`: gone after
the X, the link, or a sign-in). Its data reaches the account on the first sign-in (a first connection merges).

The portable file now syncs only through the paste-code sign-in (§4).

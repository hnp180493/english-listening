# Nhật ký nghe, Kiểm tra định kỳ, Báo cáo tiến bộ

Why these exist: the learner asked whether finishing every lesson makes them hear like a native speaker. Honest
answer: the app fixes **decoding** (hearing the words inside connected speech); native-like listening also needs
hundreds to thousands of hours of real listening. So the app now (1) logs real listening hours, (2) measures
listening with a short periodic test, and (3) shows both, plus practice, in one honest report.

All copy is Vietnamese. Read `docs/design-system.md` before UI work. Code: `src/core/listening.ts`,
`src/core/benchmark.ts`, `src/core/history.ts`, `src/core/progressReport.ts`; content `src/data/benchmark.ts`;
pages `src/features/listening`, `src/features/checkup`, `src/features/stats/ReportView.tsx`.

## 1. Storage keys

| Key (`nghe-noi-am:` prefix) | Synced / backed up | What |
|---|---|---|
| `listening-log` | yes | `{ version: 1, entries }`: listening entries and delete tombstones |
| `checkup-results` | yes | `{ version: 1, results }`: finished checkups only |
| `progress-history` | yes | daily-aggregate archive of practice and review (section 4) |
| `listening-timer` | **device-local** | the running "Bắt đầu nghe" stopwatch of this browser |
| `listening-pending` | **device-local** | in-app video seconds below one minute (per day and video) |
| `checkup-draft` | **device-local** | an unfinished checkup, so a reload resumes it (24 h) |
| `real-listen` | **device-local** | Hôm nay's piece of real speech of the day, the ones before it, when YouGlish was opened, the app left and come back to (section 7) |
| `device-id` | **device-local** | random id of this browser (its own bucket in the archive) |

Device-local keys (`DEVICE_LOCAL_KEYS` in `core/storage.ts`) are never exported to a backup, never imported, never
written or cleared by account sync, and writing them does not mark account sync dirty. "Xóa dữ liệu" still removes them.

Setting `listenGoal` (minutes per day): 0 (tắt) / 15 / 30 / 45 / 60 / 90, default 30, sanitized like `reviewMinutes`.

## 2. Nhật ký nghe (`#/listening`)

Entry: `{ id, startedAt, day (local YYYY-MM-DD), minutes (1–600), source, title?, url? (http/https only, cleanUrl), understood? (1–5, tự đánh giá),
subtitles?, updatedAt }`; source `app` entries also have `mediaId`, `seconds` and `dev` (the browser that owns it).

**Merge** (`syncMerge.mergeListeningLog`): union by id, the newer `updatedAt` wins, a tombstone wins a tie. Deletes
leave `{ id, updatedAt, deleted: true }` so they reach the other machines; tombstones older than 180 days are pruned
(a machine offline for longer could bring a deleted entry back).

**Stopwatch.** Stored with `startedAt`, `accumulatedMs`, `runningSince`, `lastStartAt`, `stoppedAt`: survives a
reload or a closed tab. "Dừng và lưu" freezes it and opens the save form (minutes rounded, editable; a warning above
4 hours). The minutes count for the day the **latest running span** started (`timerDay`): paused at 22:05 and resumed
at 08:00 next day → the next day; 23:30–00:20 without a pause → the first day. The save and edit forms have a day
picker (today, yesterday, or the entry's own day).

**Auto-log of in-app "Video thật"** (`features/media/listenAutoLog.ts`):

- counts wall-clock time while the player plays, **only in free listening**: watch mode without the sentence loop.
  Dictation mode and the auto-loop replay one sentence; that is practice (already counted as attempts), not real
  listening;
- nothing is counted while this browser's stopwatch runs (the same minutes would be logged twice);
- a silence of more than 3 minutes between events while "playing" (laptop asleep, page frozen or in the
  back/forward cache) counts only one 10-second tick, so waking a machine never logs hours. Background-tab
  throttling (one tick a minute) is still counted in full;
- written after a pause of 60 s, every 5 minutes of continuous play, on page hide/unload and when leaving the video.
  Every flush resets the counter (no second is written twice); under one minute a day stays device-local;
- each browser increments **only its own** entry per day and video (`dev`): two machines adding seconds to one
  shared entry between syncs would lose one machine's minutes under last-writer-wins.

Milestones: 10, 25, 50, 100, 200, 300, 500, 750, 1.000 giờ.

## 3. Kiểm tra định kỳ (`#/checkup`, not in the nav)

Six parallel forms A–F (`src/data/benchmark.ts`), each 10 dictation sentences (3 × level 1, 4 × level 2,
3 × level 3) and 4 passages with one question. `src/data/benchmark.test.ts` enforces: no overlap (≥ 80% shared
words) with any other app text; word totals within ±8% and decoder annotations within ±10% of the mean; every form
covers the 8 phenomena; at most 2 sentences per form hinge on an unreleased `'d`; focus tags are what `decode()`
marks; every sentence typed without apostrophes still scores 100%; the right option is never much the longest;
options never assume the speaker's gender (the voice is the learner's choice); app tone-mark style (hủy, hóa).

Content rules: everyday American speech, standard spelling ("going to"), no digits, no names to guess, no rare
words (a vocabulary gap is not a listening gap), no sentence whose typed form depends on a sound the audio does not
carry (were/we're, iced/ice, we'd/we'll before a consonant). "Why" texts still say "khi nói nhanh thường thành
'gonna'" rather than claiming the voice did it: a machine voice only approximates real connected speech.

Rules of the test: natural speed (rate 1, the voice from Settings), at most 2 plays per item, no slow play, no
hints. **Audio = the connected version** (`src/core/playback.ts`): each line is spoken as the item's authored `say`,
else the decoder's `speakText` (eye-dialect such as "Whaddaya wanna do?"), with the connected AI style; the test
measures understanding of natural speech, not of a newsreader reading the written text. Results record
`audioMode: 'connected'`; results saved before this change have no field and count as `'standard'`
(`benchmark.audioModeOf`). Only the current item is prefetched for the AI voice (free keys are rate-limited). Passage options are shuffled per attempt (`optionOrder`, seeded by the test start and question id; the stored
`chosen` is the original index), so the position of an answer cannot be learnt.

**Score** = round(0.6 × dictation word accuracy % + 0.4 × comprehension %). Dictation uses the dictation
normaliser and aligner (`core/dictation`); in the checkup, contractions typed without apostrophes ("ill", "were")
are accepted where the sentence has that contraction. Per-phenomenon misses come from the decoder + `classify` on
the dictation part only. Nothing is recorded as practice (`recordAttempt` is never called).

**Measured noise.** One comprehension answer is worth 10 points. A Monte Carlo run with `buildCheckupResult` on
the real forms (a learner of constant ability, word p = 0.6, question q = 0.6, two different forms) gives a score
difference with a standard deviation of about **15 points**; the dictation part alone about 7. That is why every
comparison below is hedged.

**Drawn tests (since 2026-12-20; owner: "mấy bài kiểm tra này có phản ánh đúng không, có ít bài và không đa dạng
quá không?" → "làm hết đi").** A new test is no longer a fixed form: `drawCheckup` (core/benchmark.ts) draws form
`'R'` from `CHECKUP_POOL` (src/data/benchmarkPool.ts: every A–F item plus the 2026-12-20 additions `bP-s…` /
`bP-q…`): 6 / 8 / 6 sentences of level 1 / 2 / 3 (asked easy to hard) and 8 passages, the items heard least recently
first (never heard before anything; items of a test left after listening count as heard: `itemsLastHeard`), ties at
random. The draft keeps the items (`CheckupDraft.items`), the result holds them already (its `items` lists) and
records `version: 2` (`checkupVersionOf`: absent = 1). Readers: the A–F items keep the app's voice (Kore); the
additions are read by Puck (American), Charon (light British accent) and Aoede (light Australian accent)
(src/data/checkupVoices.ts, clips keyed by voice), and half the new passages are two-person talks (`voices` per
line). British / Australian readers never get a line the decoder flaps (the respelling would sound American; tested).
New questions have a `kind`: detail, gist, inference, attitude, purpose. A drawn test records its voice as
"Gemini (nhiều giọng)" (several by design), so two drawn tests compare equal; a browser voice that stood in is still
named. Against a fixed-form result the comparison says the way of measuring changed (`versionChanged`,
`firstVersionDiffers`, notes on the result screen and in Báo cáo, like the audio-mode change); a drawn test with a
quarter or more items heard in an earlier test is a repeat (`isRepeatForm`, `REPEAT_SHARE`). One comprehension
answer is now 5 points; by the same binomial reasoning as above the difference between two drawn tests has a standard
deviation of about 11 points (not measured by Monte Carlo); `SCORE_NOISE` stays 15 (conservative). Not done: real
human recordings (the score still measures a machine voice reading written sentences, likely higher than real-life
listening, and the intro says so); calibrating item difficulty on real learners.

**Cadence and rotation (fixed forms, before 2026-12-20).** Next form = never used first (A → F), else the least recently used. Recommended every 14
days; Hôm nay offers it (optional row, never the primary) when no baseline exists after onboarding or 14+ days after
the last. A test within 7 days of the previous one asks for confirmation and is left out of trends.

## 4. Long-term archive (`progress-history`, `core/history.ts`)

Stats keep only the last 1,000 answers, so the report needs its own record. Since 2026-12-26 a full list drops the town's first, down to
its last 200, then the oldest of the study pages (`core/attemptsKept.ts`; before, by time alone, and a week of the town pushed the study
answers out). The total stays 1,000 on purpose: a full list is how two machines, also one still on an older build, know not to count again
what the other dropped. "Theo từng phần luyện" in Tiến độ counts the town from this archive instead. The record: per local day, per module
`{ n, ok }`; Ôn tập grades `{ again, hard, good, easy }`; grades on graduated cards (retention); word cards
graduated for the first time. Lessons passed come from `lessons-progress.completedAt`.

**No double counting across account sync.** Each browser increments only its own bucket
`devices[deviceId][day]`; a device's counters only grow, so the merge takes the max per device, day and field, and
totals are the sum over devices (idempotent, commutative, associative). The one-off backfill from the attempts still
stored goes to `base`, only when no base exists after the boot sync, from attempts before `until`; live counting
starts at the same moment.

Limits: two offline backfills can under-count (never over-count); review grades and graduations have no history
before the archive existed; a word graduated on two machines before they synced counts twice; restoring an old
backup lowers this browser's bucket until the synced copy brings it back.

**What is archived.** First practice only: attempts made inside Ôn tập (`recordAttempt(…, { inReview: true })`:
sentence, pair, lesson, chunk and word cards) count for stats and phenomena but not in the archive. Re-testing a
sentence the learner already got right would make "practice accuracy" rise from memory; Ôn tập is measured by its
retention instead.

**Who decides (`core/practice/outcome.ts`, 2026-12-22).** For the typed answers (Chép chính tả, Video thật's dictation,
the dictation cards of Ôn tập / Câu trong game) one module turns "what happened" into the records:
`recordTypedCheck(place, check)`. A page never calls `recordAttempt` / `recordReview` for these itself.
- *Correct* = no wrong or extra word, no hint, and "Chịu, xem đáp án" not used. The same everywhere.
- *Archived* = a FIRST full try only: a sentence never dictated before (not "Điền từ", not "Đến hạn"), a video line with
  no stored score, never a card. A video line played or shown before but not dictated IS archived; the stricter "fresh"
  is the rule of `onceReal` alone. "Luyện lại từ đầu" clears a video's scores, so its lines count as first tries again.
- *Light* (not a full try, `Attempt.light`) = "Điền từ", or "Chịu, xem đáp án" anywhere. So a `dict` / `talk` / `media` card given up
  in Ôn tập / Câu trong game does not count in "Chép chính tả N câu" on Hôm nay. In "Nghe 1 lần là đúng" a given-up sentence is
  never right either (a measured one still counts in `n`, not in `ok`).
- Order: read the progress → save it → schedule the review → stats; a step that fails never blocks the next.

Numbers recorded before 2026-12-22 are not rewritten. Until then (1) a right answer checked with "Chịu, xem đáp án"
counted as correct in Chép chính tả and Video thật, and (2) dictating a video line again on a later visit entered the
archive. So Video thật's accuracy, and the headline with it, can move around that date from the rules, not the ear.
Since 2026-12-23 one ending for another ("likes" for "liked", "send" for "sent"; a t for a d that makes no word, "frient", is still a slip) is a wrong word, no longer a spelling slip, and two words
typed as one ("everyday" for "every day") are a slip, no longer wrong; the checkup keeps the old rule for both
(`AlignOptions.plainTies`).
Since 2026-12-26 a letter or two that make **another word** ("went" for "want", "then" for "them", "could" for "would", "your" for "you") are a
wrong word too, in everything the learner types (Chép chính tả, Video thật, "Điền từ", lessons, the town's typed lines). A slip that makes no
word ("tomorow") is still forgiven, and so are words that sound the same ("week" for "weak", "you're" for "your"), an apostrophe left out ("phones" for "phone's"), a doubled letter ("diner" for "dinner") and a
dropped g ("waitin'"). The words are a list of about 2,700 common ones (`core/dictation/realWords.ts`); a rarer word still passes as a slip.
The checkup keeps the old rule (its results are compared over months), and so does everything judged from speech recognition, whose
mistakes are not the learner's. Accuracy can fall in the weeks around that day from the rule: the report says so (`progressReport.stricterSince`).
More spellings of the same words are right everywhere, the checkup included ("Mom is here" for
"Mom's here", "shoulda", "wheres": `core/dictation/normalize.ts`, `reconcile.ts`).

**"Nghe 1 lần là đúng" (`DayAgg.once { n, ok }`, `core/dictation/listens.ts`).** Real speech is said once, so the
archive also keeps how new dictation sentences went on the first listen. Measured (`n`) only for a whole-sentence
check of a sentence never dictated before, played at least once; not for "Điền từ", a retry of the sentence on
screen, an answer typed without playing, or a sentence the learner already knew when the exercise started
(`known`): one of their own ("Câu của tôi"), or one whose words were on screen earlier in the session (a checked
answer, "Điền từ", the "Gợi ý" letters, "Chép chính tả câu này" from Giải mã câu), or one already answered in
Thị trấn (its words and meaning were shown there; read from the synced `town-progress`, so it holds across days and
machines). `ok` = fully right, no hint, after exactly one play at the normal speed
(no replay, no "Chậm", no "Từng cụm"; auto-play of the next sentence counts as the one play). Not backfilled.

- **Normal speed** means Settings → Tốc độ đọc at 0.95× or faster (`NORMAL_RATE_MIN`, the same constant as the
  slider's "tốc độ thường" hint). Below it a press of "Nghe" is tallied as a slowed play (`tallyKindFor`), so the
  check is measured (`n`) but is not `ok`, and the result line says "nghe 1 lần (chậm)". The rule reads the
  Settings rate when the play starts, not the rate the clip ran at: level-1 ("Dễ") sentences play at 0.9 of the
  learner's rate by design and still count as normal speed at 0.95× and above, so the number is a little kinder
  on easy sentences. Video thật is stricter (below 1× = slowed). Counts archived before this rule (2026-11-13)
  may include single plays at a slower setting and are not corrected: a learner who practises below 0.95× sees
  the percentage fall after the change, from the rule and not from the ear.
- **The plays are remembered per sentence for the practice session** (`ListenMemory` in the page's module-level
  session, `features/dictation/session.ts`; not stored, not synced), not per mount of the exercise: leaving the
  page and coming back, or a skipped sentence returning, continues the count ("nghe 4 lần", not a first listen).
  A check spends the plays and marks the sentence as shown, so "Làm lại câu này", or the same sentence met again
  after its answer was shown, counts its own plays from zero and is never praised or archived as a first listen.
  Limit: a reload, or a sentence heard / shown on another day or machine without a check, starts as new.

The report states it from 20 sentences (`MIN_FIRST_LISTEN_SAMPLE`; fewer: hedged fact, no insight), compares it
with the previous window only when both have the sample and differ by 10 points, and always adds that the app's
voice is clearer than real speakers. The dictation result line and the round summary show the same thing for the
sentences of the round: those include sentences dictated on earlier days (the summary counts what happened, the
archive measures), but not the ones the learner already knew when the exercise started, which are left out of
"Nghe 1 lần là đúng: x/y" and never get the praise.

**The same on real speech (`DayAgg.onceReal`, `features/media/lineListens.ts`).** "Video thật → Chép chính tả"
counts the plays of each transcript line during a visit of the player: "Phát câu" / "Lặp lại" / the sentence loop /
moving to the next line (each one play), and lines that free playback through the video's own controls passes (one
per pass; a jump back counts again). A play below 1× is a slowed play. A check is measured only on a first meeting
of the line: not in `MediaProgress.heard` when the visit began (lines played in any mode are remembered there,
synced as a union, kept by "Luyện lại từ đầu"), no score, not ticked, and its text never on screen in this visit
(the line was shown in "Nghe & xem", or subtitles were on there, which shows the whole list). `ok` = fully right
(score 1, no hint) after exactly one play at 1×. Limits: it cannot know a video watched elsewhere or lines played
before `heard` existed, and a caption that differs from the audio makes a perfect answer impossible. The two
counters are never added: the app's voice and a real speaker are different tests. In the report the real-speech
number has its own fact line and, from 20 lines, replaces the app-voice insight, with the caveat that the learner
chose the videos.

**In the game (`town-ear`, `core/town/gameEar.ts`; 2026-11-27, milestone M7 of docs/gta-plan.md §8).** Westbay's jobs
and Rico's dispatch office have their own first-listen number, never added to the two above. A FACT is one thing the
learner had to hear and then act on: a notebook entry of a job, a junction of a ride, a password, a dispatch call (its
pickup and destination together). It is measured (`n`) when heard at least once in a job or a call met for the FIRST
time: the job's or call's id goes into `met` (synced, the earlier time wins) and a job already finished before the
store existed (`town-jobs`) is skipped, so playing a job again or meeting a call again never counts. `ok` = acted on
rightly after exactly one hearing (the debriefs' own counts: no "Xin nhắc lại", no replay, no slower play), with
Settings → Tốc độ đọc at the normal speed (`NORMAL_RATE_MIN`, as in dictation). Two rows by who says the fact: Westbay's
people in the browser's voice, a town resident in their Gemini clip (the browser's voice until the owner has generated
the clips; the card says so). The game's level is kept with each day's count when the game gives one (`lv`, from the
jobs' and the office's speech level), not shown yet. Stored per browser and local day, max per field on a merge (like
`progress-history`); in a backup; dropped by "Xóa dữ liệu" with everything else (not by "Xóa lịch sử", which only resets
`stats`); the admin sandbox writes under its own prefix. Recorded by `recordJobEar` / `recordDispatchEar`
(`features/town/ear/gameEarFacts.ts`), one line each where a job and a shift end. The report shows the folded row "Nghe trong
game" only once there is a count; under `MIN_EAR_SAMPLE` (20) a row says it is too few to tell; the card says these are
lines written for a game and read by a machine, not real people. "Nhận xét" does not use it yet.

**In the town (`town-ear`, `day.town` / `day.ph`, `core/town/gameEar.ts noteTownAnswer`, `townEarReport.ts`; 2026-12-18).**
The same synced key also counts what is heard in the town itself, as a number of its own (never added to the
dictation's, the real videos' or the jobs'). One MEASURED answer = the FIRST time a line, order or scene is answered:
- **A resident's line** (quick chat, street talk: area `talk`) and **an episode line** (`episode`): the first answer
  of a line id (`town-progress` `lines` has no record of it yet: synced, so it holds across days and machines),
  recorded in `recordTownAnswer` / `recordEpisodeLine` with the plays `Conversation.tsx Turn` tallied before the
  answer. A line never played is not answered (a guess records nothing).
- **A café order** (`cafe`): the first time an order id reaches `town-cafe.orders`; a tray served right or wrong counts,
  a customer whose patience ran out does not (that is the clock, not the ear). The counter has no slow button, so its
  plays are the times the order was said (`ShiftLine.plays`).
- **A Westbay scene** (`scene`, an episode or talk of `CityScenePanel`): the first time the scene is finished; each
  question is one answer; the plays are those of the whole scene up to the last answer.
- `ok` = right after exactly ONE normal-speed play, nothing slowed, Settings → Tốc độ đọc at the normal speed
  (`townOk`, the dictation's rule). Also kept per area and day: `wrong`, `many` (3 or more plays) and `slow` (a slowed
  play was used), and per connected-speech phenomenon the decoder finds in the line (`ph`; a line counts in each).
- Stored like the jobs' counts (per browser and local day, max per field on a merge, `MAX_DAYS` days kept: the cap
  of this store); the merger and its law tests are `mergeEar` and `syncMerge.props.test.ts`.
- NOT counted: Rico's dispatch and Westbay's jobs (their own rows, "Nghe trong game"); the gist question of an episode
  (`AskTurn`: plays are not tallied there); the listening scenes of the town itself (bench, radio, get-togethers, bus:
  `finishScene` keeps no record of a first meeting); lines the learner already answered once; a scene replayed.
- **Ôn tập:** a miss, and now also a line got right only after 3 or more plays (`needsReview`, `MANY_PLAYS`), enrols its
  card through the existing path (`enrolMissed`: a dictation card for a line with a sentence, else `talk:<line id>`;
  an existing card is never touched; the daily new-card budget applies when the session is built). Café orders and
  Westbay scene questions have no review card (no id the talk cards can serve).
- **Chance level (`ch`, `CHOICE_CHANCE`).** Most answers are 1 of 3 meanings (a blind guess is right 1/3 of the time),
  so each record adds its guess chance in thousandths (a choice of 3: 333; a typed check: 0; a served café tray, several
  items, closer to a recall test: 0). The report shows the guess level next to every rate ("đoán mò cũng trúng khoảng 33%")
  and says in one muted line not to read it like Chép chính tả. Not pooled with dictation, real speech or the jobs.
- **Báo cáo → "Nghe trong game" → "Trong thị trấn"** (`TownEarCard`, a block of the existing `GameEarCard`, only once the window has a measured answer):
  the share overall and by area, wrong / 3+ plays, the window before (compared only when both have 20 answers and
  differ by 10 points: otherwise "gần bằng"), the last six weeks (a week under 20 answers is a count, not a
  percentage), and the sounds with at least 8 answers, lowest first. Under `MIN_TOWN_SAMPLE` (20) a number says it is too
  few to tell. The card says these are scripted lines in a machine voice with three answers to choose from (a guess can
  hit) and nothing about listening in real life. The AI coach does not read it yet.

## 5. Báo cáo tiến bộ (`#/stats?view=report`)

Periods: 4 tuần (3 full weeks + this week), 3 tháng (13 weeks), Tất cả. Labels name the start day ("Từ 12/10"), so
the window is never overstated. "Tất cả" longer than 26 weeks is charted by month. Durations use one format
everywhere (`formatDurationVi`): under 10 hours "3 giờ 20 phút", from 10 hours "46,1 giờ" / "2.413 giờ".

Sections, each shown only with data (otherwise one muted line with a link): one headline figure with its sentences; the checkup reminder when it is due;
"Nhận xét" and the AI coach; listening by week/month
with the goal line, a marker for the goal pro-rated to today on the current bar, and the source split; checkup
scores (chart, table with form, notes); self-rating (always "tự đánh giá"); practice in the app (weekly accuracy,
per module, retention, lessons, words), "Nghe trong game", "Nói và viết". Since 2026-12-23 everything after the checkup
is a folded row; on a desktop the sentences are on the left, hours and checkup on the right.

## 6. Honesty rules ("Quy tắc trung thực")

The constants live in `core/progressReport.ts`; weakening one needs a reason written here.

- Never a claim about native-like listening ("bản ngữ"); tested on every combination of data.
- Sentences talk about the period the learner picked, with numbers that are on the page.
- **Listening comparison** needs a previous-window base of `MIN_LISTEN_BASE` (2 h for 4 weeks, 5 h for 3 months);
  a change of +100% or more is said as "gấp khoảng N lần", never "+1900%". Goal days of the last 7 skip the days
  before the first entry and count today only once its goal is met.
- **Checkup score** (changed 2026-12-18 after the audit): the noise of a difference is `SCORE_NOISE` (15) points;
  a rise or fall is said only beyond `scoreClearGap(n)`: `SCORE_CLEAR_FEW` (25) with fewer than 4 tests ("mới có N lần
  đo, chưa đủ để nói tăng hay giảm" below it), `SCORE_CLEAR_MEAN` (20) from 4 tests, where means of two are
  compared. The latest test against the first or the previous one (the report's tile, the result screen) is one test
  against one test at any count, so always 25 (2026-12-23). The AI coach's prompt is written from the same constants
  (`aiTasks.ts coachScoreRule`). A test (`progressReport.test.ts`)
  runs 1,500 flat learners per n = 2, 3, 4, 6 and asserts ≤ 10% get "tăng"/"giảm" (it was ~45% for 2–3 tests). A
  steady fall is "giảm đều qua N lần đo", "một lần thấp" only when the last step is most of the fall; with practice
  ≥ 85% the Nhận xét adds that practice is easier than the checkup. The Nhận xét says "đến lúc làm bài mới" whenever
  the checkup is due and reuses `baselineNext` for the first one. Until
  `MIN_TREND_CHECKUPS` (4) tests every change says "mới có N lần đo"; from 4 tests the trend compares the mean of
  the first 2 with the mean of the last 2; a series that goes up and down is "dao động từ … đến …"; quick retakes
  (< 7 days) are left out; a repeated form, a TTS voice change, an **audio-mode change** and a last test older
  than 28 days are mentioned. Audio mode: comparing older standard-text results with connected-speech ones is a
  different condition (the connected audio is harder). `compare()` sets `audioModeChanged` only when the test
  compared just before (the previous one, or the first when there is no other) used the other mode: the report's
  `voiceNote` (the test-condition caveat) and the insight add `AUDIO_MODE_NOTE` and the result screen shows the
  caveat. Once the previous test was connected too, the caveat goes away; if only the FIRST test was standard,
  `firstAudioModeDiffers` adds the quiet one-liner `FIRST_AUDIO_MODE_NOTE` ("lần đầu dùng giọng đọc chuẩn …") to the
  vs-first sentence instead. A voice change works the same way (`voiceChanged`, `firstVoiceDiffers`). A drawn test is
  never named as a form: no "đề R", no "A–F", and a repeat is "nhiều câu bạn đã nghe trước đây" (`DRAWN_REPEAT_NOTE`).
  Older results are never rescored or dropped.
  The dictation % is given next to the score, since it is the steadier part.
- **Phenomena**: pooled first half vs second half of the tests, at least `MIN_PHENOMENON_SENTENCES` (5) sentences
  on each side and a change of at least 30 points, said with "có vẻ" and with counts ("sót 4/6 câu → 1/6 câu"),
  never "rõ". The report's rows show counts; rows with fewer than 5 sentences are greyed; "0 → 0" rows are dropped.
- **Practice trend**: per module only (a move from a hard module to an easy one is not progress), at least
  `MIN_PRACTICE_SAMPLE` (20) attempts on each side, worded "trên các bài bạn chọn luyện"; never the town,
  and a pick between options or a self-graded module says so (`moduleCaveat`). Weeks with fewer than 10
  attempts and self-rating weeks with one rating are drawn as grey "ít dữ liệu" points.
- **Retention** is "nhớ được ở N% lượt ôn thẻ đã thuộc" (it counts grades, not cards), stated from 20 grades.
- **Self-rating** is always called "tự đánh giá" and "mức hiểu còn tùy độ khó nội dung bạn chọn"; levels are prose
  ("dưới 30%", "trên 90%"), never symbols inside a sentence. An average on a tie between two levels takes the lower
  one (4,5/5 → "khoảng 70–90%"), so a self-rating is never rounded up into a better band.

## 4b. What feeds the practice card (2026-12-18)

- The headline "lượt · % đúng" and the weekly line pool **typed modules only** (`TYPED_MODULES`: Chép chính tả, Video
  thật). Phân biệt âm (2 options), Bài học (3–4), Cụm từ and Nói nhại (self-graded) and the town are rows of the table
  with their chance level / "tự chấm" (`moduleCaveat`), not part of the headline.
- The archive takes a Chép chính tả check only when it is a FIRST full try of the sentence (not "Điền từ", not "Ôn đến
  hạn", no earlier attempt), and since 2026-12-22 a Video thật line only when it has no stored score (§4): the others still count for the day and the phenomena (stats) but not the trend. A retake of
  a passed lesson and a Cụm từ card that already has a schedule are `inReview` too.
- Town answers keep `town` in the attempts and the history (the card's own row) but never make an active day, a
  practice day or a goal attempt (streak, "x/goal lượt" and "ngày hoạt động" are learning only). Streak days written
  before 2026-12-18 may still hold town-only days: they are not rewritten.
- "Chép chính tả N câu" on Hôm nay counts full tries: a "Chịu, xem đáp án" and a "Điền từ" carry `Attempt.light`. Since
  2026-12-26 a line of a video written down (Video thật → Chép, a `media` card of Ôn tập) counts too: "Đã chép 4/10 câu (3
  câu từ video), còn 6 câu". Before, a learner who wrote down ten lines of a real video was told they had written none.
  Any line counts, however short; "Luyện điểm yếu" / "Luyện chữ hay nghe sót" still count Chép chính tả (and Phân biệt âm) only.
- "Nghe 1 lần là đúng" also treats as known a sentence decoded in Giải mã câu (`decoder-history`) or shown in a lesson
  the learner started (`core/dictation/metElsewhere.ts`, from the existing synced stores).

## 7. One piece of real speech a day (Hôm nay, 2026-12-22)

Owner's idea: Hôm nay suggests one short piece of REAL speech a day, chosen by what the learner mishears lately. Pure
rules and texts: `core/realListen.ts` (tested); the browser's copy: `features/home/realListenStore.ts`; the row:
`features/home/RealListenRow.tsx`. No AI.

**Sources (nothing is invented), best first.** (1) A line of the learner's own Video thật that has the sound change
(the decoder says so), has at least 4 words and was never dictated or ticked, searched from where they left off; YouTube
items before files (a file must be picked again), at most 200 lines decoded per choice over all videos; no YouTube item on `file://`, where it cannot play. (2) The two real
clips at the end of that sound change's lesson (`#/lessons?id=<p>&at=real` opens on them). (3) A YouGlish search for a
typical phrase (`data/realPhrases.ts`, a test checks the decoder marks the sound change in each); it leaves the app and
the row says so. Clips and phrases return only after all of them had their day.

**Which sound change.** Typed full tries only (`TYPED_MODULES`, no `light`) of the last 28 local days; each sentence
counts once, as it went the last time. A sound change is "hay hụt" from `MIN_SENTENCES` (10) different sentences and
`MIN_MISS_RATE` (30%, the report's own threshold). The most missed wins; those within 10 points of it (`NEAR_TIE`, no
real difference on such samples) take turns. The row says "hay hụt", never "nhất", and no percentage. Nothing over the
bar: the sound changes of the last 3 lessons passed take turns ("Bài bạn đã học: …"), with no claim about misses. No
lesson either: no suggestion. "Yếu nhất" beside it on a desktop is the most missed sound of the last 28 days too (§9), or, while those are few, all-time counts of every exercise (from 3), so the
two can name different sounds.

**The day.** The choice is stored, so it stays the same all local day whatever is practised; it is chosen again only
if its video is gone, its line was dictated or the history was erased. Per browser: two machines may suggest different
pieces.

**The row** replaces the usual "Nghe tiếng Anh" row (never a second row, never the primary) and keeps a link to Nhật ký
nghe (minutes today, or "Ghi giờ"). The usual row shows when there is no suggestion, the goal is off or reached, the
stopwatch exists, or today's piece was used.

**Logging.** Video thật logs itself in free listening (section 2). The clips are about 8 s each: no minutes are
offered. YouGlish cannot be observed: the app knows only how long it was out of sight, so on the return it offers that
time, rounded down, as one tap ("Ghi 4 phút" / "Không ghi") and says it does not know how long was listened. Nothing is
written without the tap. No offer under 1 minute (the suggestion stays), over 30 minutes, 3 hours after the return, or
when the learner logged by hand or used the stopwatch meanwhile.

The time runs from LEAVING the app (`leftAt`: the page hidden, or another window in front), not from the click: with
Ctrl+click YouGlish opens behind the app and the practice goes on. A click into an embedded player blurs the window but
is not leaving. Only the first absence after opening counts, and only if it starts within 30 minutes. `leftAt` and
`backAt` are stored as they happen, and a return through a page load (a phone drops hidden tabs) is recorded when the app
starts, before anything renders. `realListenStore.ts` is the only writer (`updateRealListen`, a function of the newest
stored state), so a render never overwrites a return.

## 8. "Nói và viết" (2026-12-22)

What the learner says and texts in English, a folded row of Báo cáo of its own, never added to a listening number. Pure model:
`core/chat/producedReport.ts` (tested); card: `features/stats/ProducedCard.tsx`. It replaces "Viết khi nhắn tin". Read from the day
counts `chat-days` (docs/chat.md §17), the marks on `writing-notes` (`back`, §19) and `talk-situations` (§18). Nothing was
counted before that record began and nothing is filled in; the card says from which day it counts when the period reaches back past it, and
"Nhận xét" starts there (never "từ đầu"). Until 20 turns are judged, the kinds of errors come from the notes of the last 30 days, and
say so (under 10 notes: "xem như gợi ý"; only suggestions: "chưa thấy lỗi sai").

**Shown** only once the period has a turn, an old mistake met again or a situation done (or there is a note of the last 30 days).
- Turns: said / texted. A turn is one "Gửi".
- The share of JUDGED turns with no real error (suggestions are not errors). Under `MIN_JUDGED` (20) a count and "chưa nói được gì". 100% only when
  every one was clean, 0% only when none was; the counts stand beside the percentage, in "Nhận xét" too.
- Against the period before: only with 20 judged turns on both sides, and "cao hơn" / "thấp hơn" only from 10 points AND two standard
  errors of the difference (`shareChange`; a test plays 1,000 pairs of an unchanging learner per size: at most 10% are called a
  change).
- **No fair comparison** (`unfairness`, one function for the share and for every kind): turns 25% longer or shorter than before (a short line has
  less to go wrong), or the part said face to face moved by 25 points (what is said is not typed). The sentence says the two are hard to
  compare, and then no kind has a direction.
- "Tất cả" reaches back to the first counted turn (`ReportInput.firstDay`), also for a learner who did nothing else.
- By week (day / month as the rest of the report): the chart from two weeks of 10 judged turns; thinner weeks are grey points, and in
  the folded list have counts without a percentage. A line under the chart says what a dot and a grey dot are; the label for a screen reader
  marks thin weeks too.
- Kinds of errors: turns with one, five at most, a kind that changed before the others. "có vẻ giảm / tăng", per 100 judged turns, only with 20
  judged turns on both sides, 8 turns with that kind in one of them, and an exact binomial test (`chanceOf`: given both counts, how often chance
  alone splits them so unevenly) under 0.005, for eleven kinds are looked at at once. Exact, because a count of zero has no standard
  error: 8 in 200 and then 0 in 20 happens 4 times in 10 with nothing changed. A test plays unchanging learners at unequal sizes. Spelling is
  held against the typed turns alone. Lesson links as before (`helpFor`).
- Old mistakes: used rightly / right only as the AI sees it / wrong again. Situations: done, and how many without "Gợi ý".

**"Nhận xét"** gets one more item, after the listening ones and apart from their limit of four (`producedInsight`): turns and share, the
comparison, the clearest change of a kind (only in a fair comparison), old mistakes from 5 meetings. Nothing
under 20 judged turns. It always ends with "AI nhận định, có thể sai". The AI coach does not read any of this.

**Said nowhere:** a level, fluency, natives, a promise, xu or hearts (tested). The folded explainer says what a turn is, that easy short
lines score better, that the AI misses and invents errors, that another AI provider or model flags other things, and that this is not talking to real people.

**The way here:** where a talk face to face ends, "Xem Nói và viết", only when the report's own "4 tuần" (from a Monday, `fourWeekStart`)
holds 20 judged turns.

## 9. "Chữ hay nghe sót" (2026-12-26)

Which small words the learner does not hear, not only which sentences. `core/dictation/heardWords.ts`.

- **What is followed:** a fixed list of small weak words ("him", "of", "to") and the endings of contractions ("'ll", "n't"), each in at
  least five sentences of Chép chính tả (tested), so every word named can be practised. A long word is met once or twice: missing it says the
  word was not known, not that the ear failed.
- **Where it is kept:** in the attempt itself (`Attempt.words`, `lost`, `told`), written by `recordTypedCheck`. No key of its own: the
  merge, the cap (§4), "Xóa lịch sử" and backups are those of the attempts. Attempts from before say nothing.
- **What proves nothing:** a hint, "Chịu, xem đáp án", less than half the sentence right; and, for the word a round was opened for, that
  round (the learner knew it was there). None of these wipes out an earlier answer.
- **Spelling is not hearing:** "too" for "to", "were" for "we're", a slip like "jast" are heard right. "you" for "your" or "gave" for
  "have" are wrong in the score too since 2026-12-26 (§4).
- **When a word is named:** missed in 3 different sentences or more, and in 30% of those it was in, over 28 days; a sentence counts as it went the
  last time. A guess, not tuned.
- **Where it shows:** Tiến độ, up to five words; Hôm nay's "điểm yếu" row, the first one ("Luyện chữ hay nghe sót: “him”"), which opens
  `#/dictation?word=him`: only sentences with it, the ones not met yet first, five for the day. No word sure enough: the sound change missed most in
  the last 28 days, then since the start, but never one that is mostly heard lately (`core/weakSpot.ts`).
- **"N ngày qua"** is 28, or fewer when the answers it is told from do not go back that far (`weakSpot.ts daysTold`; the small words are
  written down since 2026-12-26 only).
- What Hôm nay names comes from the days before today, so the row and its count do not change while it is being done.

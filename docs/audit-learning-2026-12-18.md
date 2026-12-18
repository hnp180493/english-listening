# Audit: learning pages outside the town game + progress report (2026-12-18)

Read-only audit (no product code changed). Question from the owner: "các phần học ngoài chơi game có ổn không? report có phản ánh đúng mức độ không".

**Method.** Read AGENTS.md, progress-report.md, review-system.md (scoring parts), design-system (playback/keys/clutter rules); read the code of every page's scoring, playback and shortcut wiring; ran the report builder on 7 fake learners plus a 1,500-trial simulation of a learner who does not improve (script: `docs/audit-learning-2026-12-18-scenarios.test.ts.txt`, rename to `src/core/*.test.ts` to re-run; set `AUDIT_OUT` / `AUDIT_OUT2` to a file path for the dumps).
**Not done:** no dev server, so no key was physically pressed and 375px / light-dark was not looked at; `core/listening.ts` auto-log, `media` transcript import, AI coach and Westbay/town were not read in depth. "Checked in code" below means read, not run.

## Verdict in two lines

- **The report is mostly honest about what it says** (hedges, never "native", checkup is the only level number, game kept apart). Its problems are at the edges: the checkup trend text is too eager for 2–3 tests, one sentence is plainly wrong for the owner right now, and several **practice numbers that feed "% đúng", the streak and the daily goal are inflated or mixed with the game / with guessing**.
- **Playback honesty and shared keys are in good shape** on every page I read; the issues there are wording (a machine voice called "người bản xứ") and one design-rule slip.

## Findings, ranked by how much they mislead the learner

### A. Mislead the learner about their level or effort

1. **Checkup trend says "tăng / giảm" for a learner who did not change (2–3 tests).** `progressReport.ts:109` `SCORE_NOISE = 10` is below the documented noise of a difference (SD ≈ 15, doc §3), so a 10-point gap is not noise-proof. Simulation, score = N(55, 10.6) per test (no real change), the "Nhận xét" checkup sentence (`progressReport.ts:833-841`):

   | tests | "tăng" | "giảm" | "dao động" | "chưa thay đổi rõ" |
   |---|---|---|---|---|
   | 2 | 25% | 24% | 0% | 51% |
   | 3 | 22% | 20% | 23% | 34% |
   | 4 | 7% | 7% | 62% | 25% |
   | 6 | 5% | 4% | 83% | 9% |

   With 2–3 tests, ~45% of flat learners are told their score rose or fell (hedged only by a trailing "Mới có N lần đo nên chưa chắc"). From 4 tests the "dao động" branch swallows most noise, which is honest but it then tells a stable learner "chưa thấy xu hướng rõ" 60–80% of the time. Fix: with fewer than 4 tests, never say tăng/giảm in the headline (say "mới có N lần đo, chưa so sánh được"), and raise `SCORE_NOISE` to ~15 (or ~20 for n<4).

2. **"Điểm kiểm tra giảm … một lần thấp có thể do đề hay do mệt" (`progressReport.ts:840`) when the fall is steady.** Scenario (f): 72 → 66 → 58 → 50 over four tests, text blames one low test. The explanation is false for a monotone fall. Fix: only say "một lần thấp" if the last step alone drives the delta; otherwise "giảm đều qua N lần đo, nên xem lại mức độ nghe thật".

3. **Practice "% đúng" next to a falling checkup is never reconciled.** Scenario (f) (95% on easy modules, checkup 72→50): the Nhận xét never mentions practice (correct: it is not used as level), but `PracticeCard` (`ReportView.tsx:588`) shows a headline "3115 lượt · 94% đúng" and a flat-high chart right under it. A learner reads 94% as "I'm good". Fix: add one muted line under the headline "Độ đúng khi luyện còn tùy độ khó bài bạn chọn; mức nghe đo bằng Kiểm tra định kỳ", and when practice ≥85% and checkup is falling, say so in Nhận xét ("luyện dễ lên nhưng bài kiểm tra giảm: thử bài khó hơn / nghe 1 lần").

4. **The headline "% đúng" pools modules with different guess chance and difficulty, with no chance level** (the town card has one, the practice card does not). Phân biệt âm has 2 options (50% by guessing; `PairsPage.tsx:169`, `pairs/RoundView.tsx`), Bài học quizzes have 3–4 option items, checkup comprehension has 4 (25%, 40% of the score = a 10-point floor never stated). Fix: show "đoán mò ~50%" next to Phân biệt âm's row in `rep-mod-table`, and take pairs / lesson-choice out of the pooled line like `GAME_MODULES` (or show the pooled line only for typed modules: Chép chính tả, Video thật).

5. **Cụm từ (Drill) "đúng" is the learner's own grade, not a check** (`DrillPage.tsx:199`, `drill/focus.ts:130`: `correct = good|easy`). A wrong pick followed by "Dễ" counts right; the report row says "% đúng" without "tự chấm". Also Drill reviews of due cards are counted as first practice (not `inReview`), so the "first practice only" rule in progress-report §4 is broken for Drill. Fix: record drill as `inReview` when the card is not new, or label the row "tự chấm" (honesty rule: self-ratings are named).

6. **"Nghe 1 lần là đúng" can be inflated by sentences met outside Chép chính tả on earlier days.** `knownAtStart` / `noteShown` are in-memory per session (`core/dictation/listens.ts:127-152`, doc says so). A sentence studied yesterday in Giải mã câu / a lesson / Ôn tập and dictated today counts as a "new first listen" if it has no dictation attempt (`prevAttempts === 0`, `DictationPage.tsx:487-492`). The number is described as "sát thực tế nhất trong app". Fix: also treat a sentence as known when the decoder, lesson sentence list or review card of the same text exists (persist a small `shown` set, or check `lessons-progress` / review cards by sentence id).

7. **The streak flame, "x/goal lượt" and "ngày hoạt động" count game answers.** `town/store.ts:544,959,1042` call `recordAttempt({module:'town'})`, which adds `activeDays` (`stats.ts:111`) and the day's attempts; `goals.ts:90-103 todayProgress` and `HomePage.tsx:366-367` use them; `history.ts:300 practiceDays` includes `town` in `HISTORY_MODULES`. A day of only chatting in the town keeps the learning streak and fills the daily goal; the report's overview `activeDays` too (`progressReport.ts:501-504`). The report's practice total *does* exclude town (`totalWithoutGames`), so Home and the report disagree. Fix: ignore `module === 'town'` in `todayProgress`, `activeDays` and `practiceDays` (or keep a separate game streak).

### B. Wrong or stale sentences (small, certain)

8. **For the owner today the Nhận xét says "làm lại sau 14 ngày để thấy thay đổi"** (`progressReport.ts:811-815`), but the one checkup was 2026-12-06 and it is due from 2026-12-20; the same report's `baselineNote` says "từ ngày 20/12". Scenario (e) shows both lines. Fix: reuse `baselineNext(due)` in `checkupInsight`.
9. **The Nhận xét never says "đến lúc kiểm tra" once there are ≥2 checkups** unless the last is >28 days old (`progressReport.ts:806-809`); scenarios (c)/(d)/(f) were due (16 days) with no mention in Nhận xét (only the "Đến lúc kiểm tra định kỳ" strip). Fix: append the due sentence whenever `due.kind === 'due'`.
10. **Month-long gap: "ít hơn kỳ trước 100%"** (scenario g overview). Fix: "không nghe gì trong kỳ này, kỳ trước nghe X".
11. **Chép chính tả "Chịu, xem đáp án" counts as an attempt and as one of "Chép 10 câu"** (`Exercise.tsx:121-150`, `goals.ts:355 dictationPlan` counts distinct dictation ids, including cloze, retries of known sentences and give-ups). Fix: exclude `revealed` from `dictationPlan` progress.

### C. Pooling that lets memory look like progress

12. **Chép chính tả accuracy pools full-sentence, "Điền từ" (cloze) and repeated sentences.** `DictationPage.tsx:484` records every non-retry check, including `mode === 'cloze'` (much easier) and sentences with `prevAttempts > 0` (and the page's own "Ôn đến hạn" mode, which is not `inReview`). `practiceInsight` ("độ đúng tăng …") can therefore rise from moving to cloze or from re-dictating known lines. Same for Bài học (retaking a quiz records all 8 items again, `LessonView.tsx:108`) and Phân biệt âm (same sets repeat). The wording hedge ("trên các bài bạn chọn luyện") is there; the cause is not named. Fix: archive only `prevAttempts === 0` non-cloze checks for the trend (like `once`), or label the line "gồm cả câu đã làm".
13. **Word-card listening review: 4-choice pick graded `good`** (`core/review/grading.ts:60 gradeWordChoice`), a 25% guess stretches the interval; `gradePairSet` (`:37-46`) passes 3/4 on a 2-choice set as `hard` (31% by chance). Fix: after a right pick on a new/lapsed card use `hard` unless the learner also passed a typed/self check; require 4/4 for `good` on 2-choice.

### D. Honesty of labels and rules

14. **A machine voice is called "Người bản xứ nói"**: `lessons/Blocks.tsx:192`, `decoder/DecoderPage.tsx:358` (subtitle "xem người bản xứ thực sự nói thế nào"), `:476`, `shadowing/ShadowingPage.tsx:166` ("Nghe người bản xứ rồi nói theo"). The app elsewhere says the voice is only close (`LessonView.tsx:259`). Fix: "Nói nối âm (giọng máy)".
15. **`.btn-primary` count:** `lessons/CourseList.tsx:110` gives every started/unstarted course its own `btn-primary` (up to 4 on screen). Fix: primary only on the next course to continue, `btn-soft` for the rest. Other pages' counts looked conditional (`softFirst`, `quiet`, listenFirst) and were not run.
16. **Not a bug, but note:** `Phân biệt âm` plays options with plain `speak(text, {rate})` (no `mode`, `pairs/RoundView.tsx:82`), so the contrast depends on what the voice does with each written sentence (can / can't). Whether each shipped clip really differs was not listened to.

## What was checked and is fine

- **Playback honesty:** Decoder "Nghe" = `connectedPlan` / "Rõ từng từ" = `carefulPlan` (`DecoderPage.tsx:335-346`); per-annotation ▶ goes through `annotationPlayback` / `contradictsShown` (`DecoderPage.tsx:325`, `WhyWrong.tsx:45-47`, `SpokenSentence.tsx`); lesson compare block plays natural = connected, clear = careful (`Blocks.tsx:160-215`); lesson quiz slow stays connected and careful only on connected items (`Quiz.tsx:145-159`); Drill slow = connected, careful only after reveal (`DrillCard.tsx:127-132`); Dictation careful only after check (`useDictationKeys.ts:50`); Home sentence of the day connected (`HomePage.tsx:306`). Word cards / spelling courses play as written by design.
- **Shared keys, wiring vs list (read, not pressed):** Dictation (all 6 incl. hint/skip, `useDictationKeys.ts`), Decoder (replay, careful), Checkup (replay; guards `left <= 0` so it cannot give a 3rd play), Lessons quiz (replay, slow, careful, skip), Drill (replay, slow, careful, skip), Pairs (replay, slow, skip), Shadowing (replay, slow, careful, skip), Video thật (watch: replay, skip; dictation: replay, hint, skip), Ôn tập lists per kind match the embedded exercises' registrations (`ReviewPage.tsx:121-130`). No listed key without a handler found. Home / Nhật ký nghe / Tiến độ have no practice, so no shared keys is right. (Not pressed: see "Not done".)
- **Scoring rules** that work as documented: a perfect answer with the hint is not `correct` (`pageModel.ts:71`); retry of the same sentence records nothing; `once` needs exactly one normal-speed play, no hint, never cloze/retry/known/unplayed (`listens.ts`); Ôn tập attempts do not enter the archive; Video thật `once` is its own counter.
- **Report wording rules:** no run produced "bản ngữ/bản xứ/native" or mention of xu; game numbers are in their own card; self-rating is "tự đánh giá"; a single checkup is called a "mốc" not a level; stale/due notes exist (but see 8–9).

## The 7 fake histories → "Nhận xét" (today = 2026-12-18)

Period shown is the one used for the run. All texts are the real output of `buildReport(...).insights`.

| # | Learner | Period | Nhận xét produced | Judgment |
|---|---|---|---|---|
| a | Brand new, nothing | 4 tuần | "Chưa có giờ nghe nào được ghi. Nghe tiếng Anh thật 15–30 phút mỗi ngày là phần quan trọng nhất để quen tai." / "Chưa có bài kiểm tra định kỳ: làm bài đầu tiên (khoảng 10 phút) để có mốc so sánh." Overview shows the empty line, no zeros. | OK. No claim, says what to do. |
| b | 2 weeks light (10 min every 2nd day, 30 dictation answers at 50%) | 4 tuần | "Từ 23/11 đến nay bạn nghe 1 giờ 10 phút. 7 ngày qua đạt mục tiêu 30 phút 0/6 ngày." / "Chưa có bài kiểm tra định kỳ: làm bài đầu tiên …" | OK and hedged; practice insight correctly absent (<20 per half). "0/6 ngày" is blunt for a learner who logged 10 min but it is accurate. |
| c | 3 months steady (30–39 min/day, checkups 45→52→60→68, linking 6/8 → 2/8 missed) | 3 tháng | "Từ 21/09 đến nay bạn nghe 50,5 giờ. 7 ngày qua đạt mục tiêu 30 phút 7/7 ngày." / "Điểm kiểm tra tăng (trung bình 2 lần đầu 49, 2 lần gần nhất 69); phần chép chính tả từ 49% lên 64%." / "Trong bài kiểm tra, nối âm có vẻ tiến bộ: sót 6/8 câu ở các lần đầu, 2/8 câu gần đây." / "Câu mới trong Chép chính tả: bạn nghe 1 lần là viết đúng ở 35% số câu (356 câu). Ngoài đời người ta chỉ nói một lần … giọng trong app rõ hơn người thật …" | Supported by the data (4 tests, +20). Good caveat on the machine voice. Misses: checkup was 16 days old = due, not said in Nhận xét (finding 9). Under the 4w window the same learner's listening says "gần bằng kỳ trước": fine. |
| d | 3 months flat (45 h, checkups 55/58/54/57, practice 70% flat) | 3 tháng | "… 44,5 giờ. 7 ngày qua đạt mục tiêu 30 phút 7/7 ngày." / "Điểm kiểm tra chưa thay đổi rõ (trung bình 2 lần đầu 54, 2 lần gần nhất 53): chênh từ 10 điểm trở xuống có thể chỉ do đề hoặc may rủi." / "Câu mới trong Chép chính tả: … 25% số câu (356 câu) …" | Honest and the most useful outcome ("45 hours, no measurable change"). Does not say due (finding 9) and doesn't point at the gap between 70% practice and 25% first-listen. |
| e | The owner: ONE checkup 06/12 form A, 58/103 words, 3/4 → score 64; ~2 h listening, 72 practice answers at 63% | 4 tuần | "Từ 23/11 đến nay bạn nghe 2 giờ. 7 ngày qua đạt mục tiêu 30 phút 0/6 ngày." / "Bài kiểm tra đầu tiên được 64 điểm, đây là mốc để so sánh; **làm lại sau 14 ngày** để thấy thay đổi." / "Chép chính tả: độ đúng trên các bài bạn chọn luyện ổn định quanh 63%." (card: "mốc đầu tiên (64 điểm). Làm lại từ ngày 20/12", next: từ 20/12) | Not over-claiming (a "mốc", no level word). **Wrong** "14 ngày" (it is 12 days since; due 20/12; finding 8). Does not state that one test is ±15 and that 3/4 comprehension has a 25% guess floor. "ổn định" for 3 weeks of data is a stretch (hedged by "bài bạn chọn luyện"). |
| f | 3 months of easy practice at 94–95% (pairs + drill), first-listen 0/178, checkup 72→66→58→50 | 3 tháng | "Từ 21/09 đến nay bạn nghe 18,3 giờ. 7 ngày qua đạt mục tiêu 30 phút 0/6 ngày." / "Điểm kiểm tra giảm (trung bình 2 lần đầu 72, 2 lần gần nhất 53); **một lần thấp có thể do đề hay do mệt.**" / "Câu mới trong Chép chính tả: bạn nghe 1 lần là viết đúng ở 0% số câu (178 câu) …" | The report does **not** treat practice as level (good) and surfaces the 0% and the fall. But "một lần thấp" is wrong for a steady fall (finding 2), practice 94% is still the card headline (finding 3), and Pairs 50%-chance is in that 94% (finding 4). |
| g | Gap: active until 12/11, 2 checkups (50 on 01/10, 65 on 05/11), nothing since | 4 tuần | "Từ 23/11 đến nay bạn chưa ghi giờ nghe nào; tổng cộng bạn đã nghe 27 giờ." / "Điểm kiểm tra tăng (50 → 65); phần chép chính tả từ 50% lên 58%. **Mới có 2 lần đo nên chưa chắc.** Lần gần nhất cách đây 43 ngày; làm bài mới để biết hiện tại." Overview chip "ít hơn kỳ trước 100%". | Reasonable: stale note present, hedged. "tăng" on 2 tests is the finding-1 pattern; "100%" wording (finding 10). |

**Does the report ever treat practice accuracy or game xu as a level?** No. Insights use practice only as "trên các bài bạn chọn luyện" and never mention xu/level; the game's numbers live in their own card with chance levels. The leak is indirect: the practice headline % (finding 3–5), and Home's streak / daily goal include game answers (finding 7).

**Does it say the checkup is due?** The strip above Nhận xét does (`ReportView.tsx:99-117`); Nhận xét itself does not, except for a >28-day-old test (finding 9). **Never "native-like":** held in all 8 runs (asserted by the throwaway test).

## Suggested order of fixes

1. Findings 8, 9 (one-line sentence fixes, certain), then 2 and 1 (trend wording / `SCORE_NOISE`; add a test that a flat learner with 2–3 tests never gets "tăng/giảm" in the headline).
2. Finding 7 (town out of streak/goal/activeDays) and 11: they change what the learner believes about their own effort every day.
3. Findings 3–5, 12 (practice card caveats; pooled line only for typed modules; Drill/Dictation first-practice rules).
4. 6, 13, then wording 14–15.

## Fix status (2026-12-18, branch `claude/learning-fixes-01bce1`)

| # | Status | What was done |
|---|---|---|
| 1 | fixed | `SCORE_NOISE` 15; `scoreClearGap`: 25 for < 4 tests, 20 from 4. Below it: "mới có N lần đo, chưa đủ để nói tăng hay giảm". Test: 1,500 flat learners per n (2, 3, 4, 6) ≤ 10% told "tăng/giảm". The checkup page's own summary uses the same gap. |
| 2 | fixed | steady fall → "giảm đều qua N lần đo"; "một lần thấp" only when the last step is > 60% of the fall |
| 3 | fixed | muted line on the practice card; Nhận xét adds "độ đúng khi luyện vẫn cao…" when the checkup falls and practice ≥ 85% (≥ 20 answers) |
| 4 | fixed, option chosen: **headline and weekly line pool typed modules only** (Chép chính tả, Video thật); the other rows stay in the table with "đoán mò được ~50%" (Phân biệt âm), "25–50%" (Bài học), "tự chấm" (Cụm từ), "máy chấm hoặc tự chấm" (Nói nhại), "trò chơi chọn nghĩa" (Thị trấn) |
| 5 | fixed | Drill: `inReview` for any card that already has a schedule (and extra practice); the row says "tự chấm" |
| 6 | fixed | sentences decoded in Giải mã câu (`decoder-history`) or shown in a started lesson (`lessons-progress`) are known at start (`core/dictation/metElsewhere.ts`); no new synced key. Not covered: a sentence met only in Ôn tập cards of other kinds, or in a decoder input older than the last 10 |
| 7 | fixed | town answers are kept but make no `activeDays`, no practice day, no daily-goal attempt. Older `activeDays` may still hold town-only days |
| 8 | fixed | `checkupInsight` reuses `baselineNext(due)` |
| 9 | fixed | "Đã N ngày từ lần kiểm tra gần nhất: đến lúc làm bài mới." whenever due (the > 28 days wording stays) |
| 10 | fixed | "không nghe gì trong kỳ này, kỳ trước nghe X" |
| 11 | fixed | `Attempt.light` on give-ups and cloze; `dictationPlan` skips them |
| 12 | fixed, option chosen: **archive only the first full try** (non-cloze, not "Ôn đến hạn", no earlier attempt); a retake of a passed lesson is `inReview` too. The rest still counts for the day and the phenomena. Pairs repeats are out of the headline by finding 4 |
| 13 | fixed (gently) | `gradeWordChoice(correct, card)`: a right pick is `good` while the card interval is under 7 days, then only `hard` (+20%, still a pass: nothing gets stuck). Test: 60 days of picks only, always right → ≤ 15 reviews and interval > 7; 3 right 1 wrong → ≤ 40. `gradePairSet` already needs 4/4 for `good`; 3/4 on a 2-choice set stays `hard` (a small step, not changed) |
| 14 | fixed | "Nói nối âm (giọng máy)", decoder subtitle and result heading, shadowing intro, Edge voice tip ("tự nhiên nhất"); English entries added |
| 15 | **already fine in the code**: `CourseList` gives `btn-primary` only to the active course's "Học tiếp" (one per screen). Nothing changed |
| 16 | **not a bug, not changed** (noted only) |

Not checked: 375px / light-dark of the practice card and the table captions, English-mode layout of the longer notes, real keys on any page.

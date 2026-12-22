# Mood: how each person feels about the learner now

Owner, 2026-12-17: "chat giờ thể hiện tâm trạng và nó ảnh hưởng đến cả gameplay hiện có". One pure model says how a person
feels, how strongly, why, since when and what would change it. The chat SHOWS it, the town LIVES by it.

- Model: `src/core/town/mood.ts` (pure). What it must remember and nothing else does: `src/core/town/moodNotes.ts`
  (`KEYS.townMood`, synced). Reading and writing: `src/core/town/moodStore.ts`. What each place does with it:
  `src/core/town/moodEffects.ts`. The words the learner reads: `src/features/town/moodText.ts`.
- `personMood(input)` → `{ mood, strength 0–3, why, other?, since, until, fix, decline, face }`; `moodCauses(input)` gives
  every cause found, strongest first (the admin sandbox shows it).

## 1. Where a mood comes from (never a second truth)

| Cause (`why`) | Read from | Mood (by temper) | Ends |
| --- | --- | --- | --- |
| a filing, living apart | the book (`relationsOf`) | heartbroken 3 / sad 3 | its own scenes |
| a quarrel not had yet (missed meeting, neglect) | `marriedNow().pending` | angry 2 | the scene, or a real apology by text |
| the cold day, the apology to come; walked out of the learner's house | `pending`, `homeAngerOf` | angry / hurt 3, then 2 | the scene, or a real apology by text |
| a date that went badly (2026-12-22) | the route's last `scene` event with `ok: false` (`drama.badDateOf`) | hurt / angry / sulking 2 and turned away (`cold`) for the rest of that story day, then sulking 1 (soft: sad) | the next scene of the route (make-up date or next date), or 3 story days |
| a present for, a trip with somebody else | `jealous` event | jealous 2, turned away | married: the scene or an apology; dating: an apology in words, or 3 days |
| several dated at once | `relationsOf().active` | jealous 1 | the group scene |
| after the group scene | `coldShoulderUntil` | hurt 2 | 3 or 7 days |
| their own texts | `chat-threads` (faces of their replies) + notes | angry / hurt / sulking 2–3 | apology, warm texts, 2 hours |
| a break-up, a divorce | the book | heartbroken 3 → 2 → sad 1; a low bond: hurt, then sad | 14 days |
| married and neglected ("lạnh nhạt") | warmth | sulking / missing 2 | talking for a few days |
| not seen for a while | last contact (daily rows, book, texts) against `life.seen` | missing 1–3 | any contact |
| a friend of theirs separated / divorced from the learner | `gossip.moodOf` | worried 1 / sulking 1 | that story's own days |
| just together, engaged, wed | the book | excited 2–3 / in love 3 | 3 / 3 / 7 days |
| made up | the book, notes | happy 2 | 12 hours |
| they filed and took it back | the book | sorry 2 | 1 day |
| a date, a birthday kept, a meeting kept today | the book | in love / happy 2–3 | the local day |
| a present | note | loved: happy 2 (partner: in love), liked: 1; disliked: sulking 1 | 6 h / 2 h / 1 h |
| warm, sad, worried, sorry texts | `chat-threads` | happy / in love 1–2, sad, worried, sorry 1 | 4 h / 2 h |
| a hug today | the book | in love 1 | the local day |
| nothing | | calm: nothing is shown anywhere | |

An upset that turns people away wins over everything; else the strongest, then the newest.

**Existing rules moved behind it.** `affection.upsetOf` still says whether somebody turns the learner away and which
voiced line they say (`DeclineWhy`); the model calls it, so `mood.decline` and the wheel can never disagree.
`chat/upset.textAnger` is the one reader of angry texts (`textUpset` = its strength is 2 or more).

**Stored** (`town-mood`): notes `{kind, who, at, o}`: `sorry` (`ok` = made up, `soft` = heard, not enough), `gift` (the
taste), `set` (admin sandbox only). Union by id, newest 200; an old save simply has none.

## 2. Clocks

- Since 2026-12-19 (docs/town.md §48) every "day" in the table above is a STORY day: a game day (14 min 20 s in the
  town), from the story's clock, the same on every machine. That covers just together / engaged / wed, made up, took
  back, jealous, the days after a break-up, missing, "yesterday" and today's own. A day away from the town is no day.
- REAL clock (hours): the anger of texts (2 h, strength 3 only the first hour) and how a present was taken.
- Days the learner was IN the town (`life.seen`, story days): missing somebody. A day away is never neglect.
- The GAME clock of this machine: only who texts first (as before).

## 3. Different people

`TEMPER`: fiery (Emma, Zoe, Leo, Kim: say it, angry), quiet (Lily, Sam, Daniel, Sarah: hurt and silent, angry only at 3),
joker (Ben, Mia, Max: the jokes stop, a sulk), soft (Grace, Tom: sad more than angry). Somebody else: by their id, fixed.
By relation: under 3 hearts nothing is stronger than 1; only a partner or an ex is heartbroken or in love; missing the
learner takes a partner (2 days) or a close friend (8 hearts, 4 days).

## 4. In the chat

An apology by text the model calls "a little" (`soft`) twice since the quarrel began makes it up, as a "yes" does (`sorryResult`, `SOFT_SORRIES_MEND` 2; owner 2026-12-19: Lily answered every good apology with "That means a lot" and stayed angry). In admin mode a line under the answer says which it came to.

The feeling is said twice in the chat prompt: in HOW YOU FEEL, and again at the end (`feelingReminder`, cross moods only), after the general "warm / friendly" style rules the model otherwise followed over it (owner 2026-12-19: Lily, angry about the visit home, chatted about her sandwich, then refused a hug in town). A partner is told to text like one, and nobody starts a text with the learner's name ("thảo mai").

- A quiet line under the name with the reason; in the people list the mood's word in place of nothing. Calm: nothing.
- A large face beside a reply only where the GROUP of the face changes (`core/chat/rhythm.ts faceChanges`).
- The AI may return any of the 27 faces (`readMood` takes near words; anything else is `neutral`). Old messages load.
- Rhythm (`rhythmOf`), all from the ONE answer: lines of the reply are separate texts (at most 3). Angry: "Đã xem", a
  silence, typing that stops and starts again. Missing / excited: several short texts. Heartbroken: slow. Happy: quick.
  At most about 3 s in all, a tap skips it, an error shows at once, reduced motion has none of it.
- The prompt has HOW YOU FEEL NOW: mood, strength, reason, how this person shows it, and what making up takes. The answer
  has `forgive`: `no` / `a little` / `yes`, only judged while there is something to forgive. The app checks a `yes`
  (`mendOf`): at strength 2 the learner must have written a real sentence, at 3 also more than one message; else it counts
  as "a little". `yes` writes the same events the town's own scene writes, so the quarrel is over everywhere.
- Never: threats, self-harm, guilt to keep the learner writing, insults.
- Texting first: a quiet or soft person who is upset stays silent until it is over; one who misses the learner writes in
  half the time. Still one request per due text, only partners and exes.

**The group scene is no secret (2026-12-22).** Right after the ones dated at once had it out with the learner in the street, Lily
texted "I found out something that hurt me. I'll tell you when I'm ready": the prompt only said she "found out". The book's
`confronted` events now give the chat a line of their own (`features/chat/context.ts confrontNote`): who was there, what this
person said, whether the learner listened, and that the learner was standing right there and knows why. Told for 30 story days
of that courtship, longer than the distance itself. Not tried with a real key.

## 5. In the town

| Place | Upset (2+) | Mild (1) | Good (2+) |
| --- | --- | --- | --- |
| A talk in the street, from the list, as a guest | turned away with their voiced line, then why and the way to make up | a narrated line before the talk, their face | a narrated line, their face |
| Making up without AI | the existing scenes; for texts and a jealousy while dating a sheet (`MakeUpSheet`): what do you say? Three English sentences (`data/townMakeUp.ts`, read, not voiced): one names what was wrong, one is lazy, one blames. Strength 3 asks a second time ("what about next time?"). A wrong one: left alone about 17 hours of the game, or until a new story day (a sleep across midnight ends it), the card counting the hours down (`features/town/makeUpWait.ts`, kept while the page is open; owner 2026-12-21: it had been ten real minutes, so a sleep did nothing) | | |
| Greeting | none | as before | sooner (3 min), with a heart |
| Café customer | face, a narrated line, patience ×0.8 / 0.7 | face, ×0.9 | face and line, patience ×1.25, 2 xu tip (3 a shift, once a person a day), +2 friendship |
| Present | loved: an anger over texts drops a level, never gone; others: half the points, put away without a word (no cheerful clip) | | lifts the mood for hours |
| Date, confession, proposal, wedding, a baby | waits: "Làm lành với … trước" (`gateSteps`) | | a date gives +10 friendship |
| Hug wheel | as before (steps back) | | the day's first hug gives 4, not 2 |
| Episode | not begun while turned away (it waits); never blocked once open | | opens with the face and a line (also sad, missing) |
| Over the head, resting face | a badge (brows and a flat mouth), the angry / pouting face; sad, heartbroken: a tear, the sad face | – | a heart; missing the learner: an hourglass (only where no story or new line waits) |
| Neighbours | met in the street, a close friend lets it be known (narration, when nothing of their own is stronger) | | |
| Sổ tay, Hẹn hò & gia đình | the mood's line with its reason, what would help, "Xin lỗi" where words do | the line | the line |

Never stuck: 2 h end any anger of texts; strength 1 never turns anybody away; "Nghe lại" and an episode already open ignore
moods; every block names the way out.

**A date that went badly** (docs/romance-branching.md §16). An option that sets `<placeId>-bad-<n>` makes
`finishRomanceStep` keep the date's `scene` event with `ok: false`: no new key, synced as every event. Why `bad-date`: no
"in love: the date today", no +10 for a glad date; that day they step back from a hug, will not chat and are not asked
round, and dates and a proposal wait ("… cần thời gian, mai gặp lại"). From the next story day it is strength 1, which gates
nothing: the make-up date or the next date opens, and playing it ends the mood. An apology in words does not end it
(`mendable`), and never needs to. Only while dating. In the chat the first day reads like any hurt (no hugs); from the
next one the model is told she is a little cool, wants to see the learner and wants to talk it through (`moodPrompt` `cool`),
as the town does. Every other cross mood at strength 1 (dating two, texts gone a little sour, a disliked present, a friend's
side) says it lightly too: no "no hugs, no plans", since strength 1 turns nobody away.

## 6. Left out on purpose

- Shop prices by mood (xu are a listening reward), friends texting first (a new paid request by itself), Westbay's jobs and
  counters (its people only keep the chat side and the courtship side), moods between residents, weather or bad days that
  are not about the learner, new voiced lines (none: 0 new clips).

Cold texts in the middle of a quarrel are part of it: what it is about stays the reason, and making up (in its scene or in words)
ends both.

## 7. Numbers that are guesses

`BAD_DATE_DAYS` (3 story days, hurt only on the first: at most one game day, about 14 minutes of play). Every duration, strength, patience factor and bonus above, the wait after a wrong word, the rhythm of the texts.

## 8. Missing faces

Only Lily and Zoe have all 27 (docs/portrait-prompts.md). Everybody else has the 9 first ones and falls back
(`MOOD_FALLBACK`) for: laugh, tease, flustered, cry, angry, scared, excited, determined, relieved, gentle, wistful, sleepy,
proud, serious, confused, sorry, nervous, hurt. The ones the moods use most: angry, hurt, wistful, gentle, excited, sorry.

Every `worried` cell is a sheepish grin, and Lily's `hurt` and `sorry` smile: a serious mood shows `sad` instead
(`core/town/faceMood.ts plainFace`, 2026-12-17). The stored mood stays what the AI said. New cells wanted for everybody:
a `worried`, a `sorry` and a `hurt` that do not smile.

Since 2026-12-17 the "hard sheet" fills them: one extra 3 × 3 picture per person (`<name>-nang.png`, cells angry, cry, scared,
serious, sorry, hurt, worried, nervous, gentle; docs/portraits/VE-THEM.md, docs/portrait-prompts.md). A person who has it shows
those faces before the older cells and `plainFace(mood, who)` keeps their mood instead of `sad`; nobody has it drawn yet.

## 9. Trying it

- Admin sandbox → the town's settings pill → "Tâm trạng (admin)": put anybody in any mood, "Bỏ đặt" to take it off; under it
  every cause found for the person, what they feel first on top.
- `node scripts/mood-stories.mjs <folder>` plays the main stories with a fake AI on this machine and takes the pictures
  (`--only rude,warm`, `--3d` for the signs over the heads on the software renderer).
- Tests: `core/town/mood.test.ts` (model, effects), `core/town/moodStore.test.ts` (through the stores), `core/chat/mood.test.ts`
  (faces, rhythm, prompt, an apology with one request).

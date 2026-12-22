# The town played by a simulator (2026-12-22)

What `scripts/town-sim.mjs` found when it played "Thị trấn" and Westbay for 30 to 60 days with made-up learners, and what
was changed for it. How it works and the targets: docs/town.md §53. **A simulation is not a person playing.** It drives
the game's real functions, but what the learner understands, how long a thing takes and what they do next are guesses.
Xu, titles, hearts and the speech level are a game score, never a measurement of anybody's listening.

```
node scripts/town-sim.mjs                     27 learners, 30 days each (two or three minutes on a busy machine)
node scripts/town-sim.mjs --full              every mix of minutes and understanding
node scripts/town-sim.mjs --only tess         the runs whose name contains "tess"
node scripts/town-sim.mjs --trace all-30-75   one run, day by day
```

A name is style-minutes-percent understood: `court` (courts one woman, Emma unless named, the rest only to pay for her),
`all` (a bit of everything), `jobs` (Westbay's story and work, nobody courted).

## 1. The numbers before anything was changed

One seed a profile, 30 days. Days are real days; a dash = not within the run.

| run | xu/day, week 1 | after | xu/min | town's lots done | first date | tenth date | wedding | main job 1 → last | last title | daily tasks paid |
|---|---|---|---|---|---|---|---|---|---|---|
| court-15-75 | 77 | 47 | 3.6 | 11 | 7 | 16 | 19 | – | 20 | 38/90 |
| court-30-60 | 100 | 63 | 2.4 | 8 | 5 | 10 | 12 | – | 15 | 51/90 |
| court-30-75 | 117 | 85 | 3.1 | 7 | 5 | 10 | 12 | – | 12 | 67/90 |
| court-30-90 | 134 | 110 | 3.9 | 6 | 4 | 9 | 10 | – | 7 | 69/90 |
| court-45-75 | 159 | 127 | 3.0 | 5 | 3 | 7 | 8 | – | 6 | 70/90 |
| all-15-75 | 65 | 40 | 3.0 | 15 | 8 | 17 | 22 | 20 → – | – | 19/90 |
| all-30-60 | 91 | 56 | 2.1 | 12 | 5 | 10 | 11 | 17 → – | – | 28/90 |
| all-30-75 | 111 | 75 | 2.8 | 7 | 5 | 9 | 13 | 22 → – | 20 | 40/90 |
| all-30-90 | 108 | 88 | 3.1 | 7 | 4 | 8 | 11 | 13 → – | 24 | 42/90 |
| all-45-75 | 134 | 112 | 2.6 | 6 | 3 | 7 | 8 | 10 → – | 15 | 55/90 |
| jobs-15-75 | 54 | 98 | 5.8 | 11 | – | – | – | 7 → 29 | – | 10/90 |
| jobs-30-60 | 83 | 106 | 3.4 | 9 | – | – | – | 3 → 20 | – | 11/90 |
| jobs-30-75 | 107 | 135 | 4.3 | 7 | – | – | – | 5 → 24 | – | 16/90 |
| jobs-30-90 | 129 | 176 | 5.5 | 6 | – | – | – | 3 → 20 | – | 14/90 |
| jobs-45-75 | 155 | 173 | 3.8 | 5 | – | – | – | 3 → 15 | – | 17/90 |

The ten women at 30 minutes and 75 %:

| | Emma | Mia | Sarah | Kim | Lily | Zoe | Tess | Claire | Priya | Amira |
|---|---|---|---|---|---|---|---|---|---|---|
| first date (day) | 5 | 4 | 4 | 6 | 5 | 5 | 7 | 7 | 6 | 8 |
| last date | 10 | 9 | 9 | 11 | 10 | 10 | 12 | 13 | 13 | 13 |
| wedding | 12 | 12 | 11 | 12 | 11 | 12 | 14 | 16 | 16 | 15 |
| xu/day, week 1 | 117 | 115 | 124 | 116 | 128 | 110 | 65 | 72 | 78 | 71 |
| xu/day after | 85 | 81 | 80 | 90 | 85 | 85 | 73 | 71 | 72 | 74 |
| town's lots done | 7 | 6 | 6 | 7 | 5 | 6 | 12 | 11 | 10 | 11 |
| minutes waiting for the ring's xu | 44 | 49 | 20 | 25 | 13 | 22 | 37 | 61 | 58 | 34 |

What a minute pays (all runs together, the walk included): the manager's word 6.1 and an asset's report 5.6 (both capped),
farm 4.7, job 4.5, episode 4.4, chat 3.3, fishing 3.2, dispatch 2.9, work shift 2.2, radio, ride and delivery 2, café 1.8,
request 1.5, taxi and **a chapter of a long story 1.4**, case and overheard 1.3, **a Westbay talk 1.2**, episode re-listen
0.9, **an outing in Westbay 0.5**, romance 0.

## 2. Findings, worst first

| # | Finding | The number behind it |
|---|---|---|
| 1 | In Westbay somebody can be asked out without ever having been talked to: presents go to anyone, eight hearts come from presents alone, and the town's rule "hear their episodes first" was not applied there | a learner who only gave presents was dating Claire on day 10 and Priya on day 7 with their first talk still unheard on day 16 (a run of 16 days before the learner was taught to follow the guide to a first talk) |
| 2 | Listening to a story in Westbay pays a third of the same minutes in the town | 1.2–1.4 xu a minute (talks, chapters) against 3.3 (chat) and 4.4 (episode). Courting a woman of Westbay: 65–78 xu a day in week 1 against 110–128, the town's lots done on day 10–12 against 5–7 |
| 3 | The three daily tasks are the town's only: nothing done in Westbay counts | 10–17 of 90 paid to the learners who work there, 22–28 to those who court there, 60–67 to those who court in the town (all at 30 minutes, 75 %, but the first: every learner who works there) |
| 4 | The titles run out early, and lines heard in Westbay do not move them | the last title on day 6–15 at 30–45 minutes of courting in the town; never in 30 days for those who work in Westbay |
| 5 | A bed bought means a courtship in a few evenings: sleeping is unlimited and starts a new game day | with the house from the start, 45 minutes a day: first date day 2, tenth date day 3, wedding day 4 (without the bed 3, 6, 7) |
| 6 | The café's patience hardly ever bites | 3 of 3,317 customers left (a learner who needs 2 s to think and 1.3 s a tile) |
| 7 | At 75 % the speech level of the jobs goes down to 1 and stays there | level 1 on day 8–29 for those who work in Westbay, pay × 0.85. This is what it is built to do (it aims at 85 % right) |
| 8 | The deposit of 300 for the warehouse job is the one wait in the main story | up to three days of saving at 30 minutes |

**What runs out** (45 minutes a day, 90 % understood, 60 days): the last town episode open is heard on day 43 (by the
learner who courts), the last case on day 36, the main jobs on day 14; after that jobs are played again. Xu never ran out of
things to buy: the whole shop is about 14,500 xu, 70 to 100 days at 150–210 a day, and nobody bought the last thing in 60.

**What was looked for and not found:** anything that can never be reached, a day with nothing to do (0 idle minutes in
every run), xu piling up with nothing to buy, a mood or a refusal that blocks a learner who stays faithful (0 minutes), an
"episode" task of the day with no episode to hear.

**A mistake of the simulator, kept here as a warning.** Its first run said that courting in Westbay starved the learner
(29–40 xu a day). More than half of that was its own learner, who went on hearing old scenes for friendship after the ten
hearts were full. The numbers above are after that was put right: look at what the made-up person did before believing a
number.

## 3. Rules that could not be driven from node

They live in React components; the simulator copies them, each marked `COMPONENT:` in `src/core/town/sim/player.ts`:

- the end of a job (`features/town/jobs/useCityJob.tsx`): which facts count, the grade, pay, deposit, speech level;
- who is up in Westbay and whose scene is offered (`features/town/city/CityPage.tsx`);
- why somebody's episode is blocked (`features/town/blockFor.ts`);
- a present's half pay in a bad mood, the mood's note and the partner's jealousy (`features/town/friends/GiftGive.tsx`);
- Max's scenes asked for every second in free play (`features/town/romance/useMaxDrama.ts`);
- the clock standing still while the app is shut (`src/App.tsx`), and half speed in talks (`TownPage`; Westbay's page never
  asks for half speed, so a game day goes by twice as fast there during a talk).

Not played at all: Nhắn tin (needs an AI key), fines, the hospital and the car (3D only), walking (0.4 minute a thing),
break-ups and divorce, a second person courted at the same time, a learner who pins the speech level, the farm's real
review cards (taken as done).

## 4. What was changed

Three changes, each measured with the same learners and the same seed. The targets are a judgement: docs/town.md §53.

**A right answer in a Westbay scene pays 4 xu the first time and 2 when a re-listen is due** (`city.ts` `CITY_XU` 2 → 4,
`CITY_AGAIN_XU` 1 → 2), for finding 2 (kept by the owner, 2026-12-22: "Giữ 4/2"):

| 30 minutes, 75 % | before | after |
|---|---|---|
| a Westbay talk / chapter / outing, xu a minute | 1.2 / 1.4 / 0.5 | 2.3 / 2.7 / 1.2 |
| courting Tess: xu/day in week 1, after; lots done | 65, 73; day 12 | 91, 82; day 9 |
| Claire | 72, 71; day 11 | 80, 75; day 10 |
| Priya | 78, 72; day 10 | 84, 79; day 10 |
| Amira | 71, 74; day 11 | 95, 80; day 10 |
| courting Emma: xu/day in week 1, after | 117, 85 | 119, 88 |
| working in Westbay: xu/day in week 1, after | 107, 135 | 119, 140 |

The scenes are heard for the first time once, so it cannot be farmed: over 30 days those scenes paid 28 to 254 xu more. Runs differ by
their dice too: one woman's first date or wedding moved by a day or more either way (Amira's wedding from day 15 to 19).

**A confession in Westbay waits for their first talk** (`lifeStore.ts` `untoldOf`; the town's rule since 2026-12-16, now
there too), for finding 1. Before: eight hearts and a bouquet were enough. After: "Nghe Claire nói chuyện lần đầu ở Westbay trước đã" until
`ct-claire-1` was heard. Somebody already together, or an ex, is not asked. Pinned in `lifeStore.westbay.test.ts`, with a
test that everybody of Westbay who can be courted has that talk and it can be reached.

**Listening in Westbay counts for the daily tasks and the titles**, for findings 3 and 4 (the owner's yes, 2026-12-22; the
rule: docs/town.md §53). Before = after the two changes above:

| 30 minutes, 75 %, three seeds each | daily tasks paid of 90 | day of the 5th title | day of the last title | xu/day in week 1, after |
|---|---|---|---|---|
| working in Westbay | 12 → 53 | 21, 27, never → 5, 6, 7 | never → 14, 15, 15 | 119, 139 → 127, 148 |
| courting Tess | 27 → 53 | 16, 20, 21 → 10, 11, 12 | 28, never, never → 20, 20, 24 | 79, 82 → 84, 86 |
| Claire | 22 → 48 | 16, 17, 22 → 9, 9, 10 | never → 17, 20, 24 | 76, 79 → 87, 85 |
| Priya | 28 → 50 | 13, 18, 19 → 9, 10, 13 | 19, 30, never → 15, 23, 23 | 81, 77 → 90, 85 |
| Amira | 29 → 54 | 12, 18, 22 → 9, 10, 13 | 22, never, never → 21, 22, 24 | 78, 80 → 87, 84 |
| a bit of everything | 41 → 52 | 3, 4, 5 → 3, 4, 5 | 17, 22, 30 → 12, 15, 16 | 112, 74 → 112, 76 |
| courting Emma | 63 → 68 | 4, 4, 4 → 3, 4, 4 | 8, 12, 12 → 8, 10, 11 | 118, 89 → 118, 89 |

One seed, the other learners, tasks paid: court-15-75 38 → 42, court-30-60 49 → 55, court-30-90 69 → 75, court-45-75 70 → 75;
all-15-75 19 → 35, all-30-60 26 → 46, all-30-90 41 → 58, all-45-75 56 → 64; jobs-15-75 10 → 37, jobs-30-60 14 → 48,
jobs-30-90 10 → 50, jobs-45-75 20 → 65.

**A mistake that was here before:** the simulator counted a task as done as soon as it was started (1 of 8 lines), so this
table said 28 → 59 for the learner who works in Westbay, and finding 3 said 14–33. The numbers above count the tasks that
were paid. They are of the rule as it stands now: a replay before it is due, a job done again the same day and an empty
dispatch shift count for nothing, and a person met in both places is one person.

Westbay still pays fewer tasks than the town does (48–54 against 68–71): the fishing and farm tasks cannot
be done up there. The learner who works in Westbay 45 minutes a day earns the most: 168, 177 → 206, 203 xu a day (one seed),
against 161, 133 for one who courts in the town.

## 5. What was not changed, and why

- **The titles' thresholds (4).** They run out sooner now for those who play in both places; raising them would take a title
  away from somebody who has it. New titles above the last one would be the way, and need new names.
- **Sleeping (5)**, two dates a day, hearts that rise fast: the owner chose game days for love on 2026-12-19 and accepted
  faster hearts. A wedding in four evenings is only for somebody who already has the house.
- **The café's patience (6)**: the reaction time is a pure guess; it needs a person.
- **The speech level (7)** does what it was built for, and the learner can pin it.
- **The deposit (8)**: three days of saving before the biggest job reads as a story, not as a wall.
- **Prices, job pay, presents, the ring**: every one lands inside the targets.

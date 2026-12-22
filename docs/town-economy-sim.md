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

| run | xu/day, week 1 | after | xu/min | town's lots done | first date | tenth date | wedding | main job 1 → last | last title | daily tasks |
|---|---|---|---|---|---|---|---|---|---|---|
| court-15-75 | 77 | 45 | 3.5 | 11 | 7 | 16 | 19 | – | 20 | 60/90 |
| court-30-60 | 100 | 68 | 2.5 | 8 | 5 | 10 | 12 | – | 11 | 65/90 |
| court-30-75 | 117 | 77 | 2.9 | 7 | 5 | 10 | 12 | – | 12 | 70/90 |
| court-30-90 | 131 | 98 | 3.5 | 6 | 4 | 9 | 10 | – | 9 | 71/90 |
| court-45-75 | 159 | 131 | 3.1 | 5 | 3 | 7 | 8 | – | 6 | 73/90 |
| all-30-75 | 111 | 65 | 2.5 | 7 | 5 | 9 | 12 | 28 → – | 25 | 65/90 |
| all-45-75 | 130 | 104 | 2.5 | 6 | 3 | 6 | 8 | 19 → – | 14 | 60/90 |
| jobs-15-75 | 54 | 98 | 5.8 | 11 | – | – | – | 7 → 29 | – | 14/90 |
| jobs-30-60 | 83 | 106 | 3.4 | 9 | – | – | – | 3 → 20 | – | 24/90 |
| jobs-30-75 | 107 | 135 | 4.3 | 7 | – | – | – | 5 → 24 | – | 31/90 |
| jobs-30-90 | 129 | 176 | 5.5 | 6 | – | – | – | 3 → 20 | – | 26/90 |
| jobs-45-75 | 155 | 173 | 3.8 | 5 | – | – | – | 3 → 15 | – | 33/90 |

The ten women at 30 minutes and 75 %:

| | Emma | Mia | Sarah | Kim | Lily | Zoe | Tess | Claire | Priya | Amira |
|---|---|---|---|---|---|---|---|---|---|---|
| first date (day) | 5 | 4 | 4 | 6 | 5 | 5 | 7 | 7 | 6 | 8 |
| last date | 10 | 9 | 9 | 11 | 10 | 10 | 11 | 11 | 13 | 11 |
| wedding | 12 | 12 | 11 | 12 | 11 | 13 | 14 | 15 | 17 | 13 |
| xu/day after week 1 | 77 | 87 | 78 | 85 | 84 | 86 | **34** | **36** | **40** | **29** |
| town's lots done | 7 | 6 | 6 | 6 | 5 | 6 | **22** | **20** | **20** | **23** |
| minutes waiting for the ring's xu | 42 | 41 | 15 | 25 | 0 | 56 | 54 | 111 | 91 | 61 |

What a minute pays (all runs together, the walk included): report 5.6 and the manager's word 6.2 (both capped), farm 4.7,
job 4.5, episode 4.4, chat 3.3, fishing 3.3, dispatch 2.9, work shift 2.2, café, ride and delivery 1.9, taxi 1.5, case,
chapter, request and overheard 1.4, episode re-listen 0.7, **a Westbay scene 0.7, an outing there 0.3**, romance 0.

## 2. Findings, worst first

| # | Finding | The number behind it |
|---|---|---|
| 1 | In Westbay somebody can be asked out without ever having been talked to: presents go to anyone, eight hearts come from presents alone, and the town's rule "hear their episodes first" was not applied there | a learner who only gave presents was dating Claire on day 10 and Priya on day 7 with their first talk still unheard on day 16 |
| 2 | Listening in Westbay pays almost nothing next to the same minutes in the town, so courting a woman of Westbay starves the learner | 0.7 xu a minute against 3.3 (chat) and 4.4 (episode); 29–40 xu a day after week 1 against 77–87; the town's lots done on day 20–23 against 5–7; the ring waited for up to 111 minutes |
| 3 | The three daily tasks are the town's only: nothing done in Westbay counts | 14–33 of 90 done by the learners who work there, 60–74 by those who live in the town |
| 4 | The titles run out early, and lines heard in Westbay do not move them | the last title on day 6–13 at 30–45 minutes of courting in the town; never in 30 days for those who work in Westbay |
| 5 | A bed bought means a courtship in a few evenings: sleeping is unlimited and starts a new game day | with the house from the start, 45 minutes a day: first date day 2, tenth date day 3, wedding day 4 (without the bed 3, 6, 7) |
| 6 | The café's patience hardly ever bites | 7 of 2,625 customers left (a learner who needs 2 s to think and 1.3 s a tile) |
| 7 | At 75 % the speech level of the jobs goes down to 1 and stays there | level 2 on day 4–10, level 1 on day 8–29, pay × 0.85. This is what it is built to do (it aims at 85 % right) |
| 8 | The deposit of 300 for the warehouse job is the one wait in the main story | up to three days of saving at 30 minutes |

**What runs out** (45 minutes a day, 90 % understood, 60 days): the last town episode open is heard on day 43 (by the
learner who courts), the last case on day 36, the main jobs on day 14; after that jobs are played again. Xu never ran out of
things to buy: the whole shop is about 14,500 xu, 70 to 100 days at 150–210 a day, and nobody bought the last thing in 60.

**What was looked for and not found:** anything that can never be reached, a day with nothing to do (0 idle minutes in
every run), xu piling up with nothing to buy, a mood or a refusal that blocks a learner who stays faithful (0 minutes), an
"episode" task of the day with no episode to hear.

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

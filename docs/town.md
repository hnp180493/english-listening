# Thị trấn: a small town you build by understanding spoken English

Route `#/town`, nav label "Thị trấn". The first version (a 9×9 grid of icons and a quiz form) was rejected by the
owner: "game lỏ vậy… chán chưa từng thấy, chả có hứng học". This is the rebuild: a cozy little town at dusk that the
learner builds himself, with coins, empty lots, decorations, residents, daily tasks and a level.

**The one rule that keeps it a learning tool: every reward comes from understanding spoken English.** A resident SAYS
a built-in sentence in connected speech (audio only). The learner picks what it means, 1 of 3 Vietnamese meanings.
Nothing pays for time spent, for opening the page or for a wrong answer, and nothing is bought with anything but the
xu earned that way.

Two halves, with a hard line between them:

| | Owns | Files |
| --- | --- | --- |
| **Engine** (pure, tested, no drawing) | rules, numbers, stored progress, sync merge, what a line pays, what can be bought, which lines are said, the three meanings, the episodes and their schedule (§9), the game loops: fishing, the farm, eggs, the wardrobe, achievements, town projects (§10) | `src/core/town/{types,progress,economy,daily,visit,overview,store,story,storyLines,episodes,fishing,farm,eggs,wardrobe,unlocks,gameStore}.ts`, `src/data/{town,townStories,townGame}.ts` |
| **Shell** (the game on screen, §7) | the world layout (tiles, where each place and decoration stands), walking, drawing (real-time 3D with three.js, everything built in code, §7; 2D canvas layers for tags and the sky; DOM for the panels), the conversation panel, the build panel, celebrations, sound effects, all UI text | `src/data/townWorld.ts`, `src/core/town/map.ts`, `src/features/town/` |

The shell never decides a number and never writes the town's progress: it calls the store (§6) and draws what the
overview (§5) says. The only thing it stores itself is this browser's own `town-ui` (sound on/off, welcome seen:
device-local, never synced). The engine never knows where anything stands or how it looks. Read
`docs/design-system.md` (the "Thị trấn: game art" section too) before touching the shell.

## 1. Places and residents

One place per sentence topic (13 topics, 300 built-in dictation sentences). A resident is a person you meet there,
not a job (Kim is at Phòng khám, Kim is not called a doctor: the sentences were not written for a role). Ids are
stable: they are stored in the purchases and used by the world layout.

| Place (id) | Topic of its lines | Resident | Xu to build |
| --- | --- | --- | --- |
| Quảng trường (`square`) | Giao tiếp | Leo | stands from the start |
| Quán cà phê (`cafe`) | Ăn uống | Emma | stands from the start |
| Nhà bạn (`friend`) | Bạn bè | Mia | stands from the start |
| Nhà (`home`) | Gia đình | Grace | 20 |
| Cửa hàng (`shop`) | Mua sắm | Ben | 30 |
| Văn phòng (`office`) | Công việc | Sarah | 40 |
| Trường học (`school`) | Học tập | Daniel | 50 |
| Bến xe (`station`) | Du lịch | Sam | 60 |
| Phòng khám (`clinic`) | Sức khỏe | Kim | 70 |
| Rạp phim (`cinema`) | Phim ảnh & giải trí | Zoe | 80 |
| Tiệm điện thoại (`phone`) | Công nghệ | Max | 90 |
| Công viên (`park`) | Cảm xúc | Lily | 100 |
| Bảng tin (`board`) | Kế hoạch | Tom | 110 |

The ten paid places are **empty lots** until the learner builds them, in any order he likes. Their residents are in
town from the first day all the same: they lodge at the boarding house ("nhà trọ", §7 "Life") and **can be talked to
like anybody** (`canTalk`: any place with lines; quick chats and episode 1, since 2026-11-20). The three free places
hold 70 lines; all 300 can be heard from the first day. What building adds is in §3 "What building adds".

Decorations (`TOWN_DECORATIONS`), each with fixed spots in the world so the town visibly gets prettier:

| id | Name | Xu | | id | Name | Xu |
| --- | --- | --- | --- | --- | --- | --- |
| `lamps1` | Đèn đường | 10 | | `lilies` | Hoa súng trên hồ | 20 |
| `flowers` | Bồn hoa | 8 | | `stall` | Quầy hàng rong | 30 |
| `benches` | Ghế đá | 12 | | `fountain` | Đài phun nước lớn | 40 |
| `blossom` | Cây hoa anh đào | 15 | | `balloons` | Bóng bay | 12 |
| `lamps2` | Thêm đèn đường | 15 | | `flags` | Cờ hội | 18 |
| `lights` | Dây đèn | 25 | | `cat` | Chú mèo | 35 |

Everything together costs 890 xu (650 for the lots, 240 for the decorations). 300 lines understood on the first
listen pay 900 on their own, so the whole town is reachable from its own content; bonuses and daily tasks make it
come sooner.

## 2. A conversation

**A quick chat is the resident's own short scene** (2026-12-05; the content review found the old five random
dictation sentences meaningless, e.g. Grace saying "Mom and Dad are home"). `data/quickChats/<placeId>.ts` has five
per resident (contract `core/town/quickChatTypes.ts`), each 9 lines: the resident speaks first and last and the two
take turns, so 5 resident lines (`VISIT_SIZE`) with the learner's own line before each of the last four, exactly as a
street talk (§14: `TownTurn.before`, said in the character's voice). Each is about their life, work and people, true
to their canon (data/stories, data/streetTalks, docs/city.md) without retelling an episode, and true at their place or
at the boarding house (no "welcome to my shop"). `core/town/visit.ts pickQuickChat` brings up the least heard one (the
earlier on a tie), so a new learner hears them in order and "Nói chuyện tiếp" brings the next. Line ids
`qc-<placeId>-<n>-<k>` (k over every line; `placeOfLineId` reads the place). `placeLines(placeId)` is the resident's 25
lines (lit windows, hearts, totals); the wrong meanings of a line come from the place's OTHER chats (never from this
one: they would give its next lines away). A missed line becomes its own review card `talk:<line id>`
(`core/town/chatLines.ts`, resolved by `features/review/resolve.ts` in the resident's voice, labelled "Trò chuyện
nhanh"); a street talk's missed line likewise ("Gặp trên đường"). Authored sound-alikes sit on the line (`alike`);
`data/quickChats/quickChats.test.ts` checks the shape, the decoder's typed chunk on every resident line, SAPI safety,
distinct meanings per place and the sound-alikes. The 325 lines were written by agents (Opus) and read by nobody yet.

Old records: the dictation sentences that were the quick chats until then stay in `town-progress` under their sentence
ids. They light no window any more, but still count for the level and the achievements (`economy.ts legacyTotals`,
`data/town.ts legacyQuickLines`), so nobody's title goes down.

### Audio

A line sends `dictationAudio(line)` + `playbackFor('normal' | 'slow' | 'careful', audio, settings.rate)` + `speak()`
(`features/town/useLinePlayer.ts`) in the resident's voice (`CAST_VOICES[placeId]`). Its clips (connected + careful in
their voice, the learner's lines in Puck and Callirrhoe) are in the inventory (`audioInventory addQuickChats`); until
the owner generates them (1,170 clips, ~49,000 characters on 2026-12-05) the browser voice plays, nothing is paid for.
"Rõ từng từ" (the written text) exists only after the choice. The English sentence is shown only after the choice.

### The three meanings (`choicesFor`)

The right meaning and two wrong ones from other lines of the same place (= the same topic). The wrong ones are meant
to be **hard**:

1. lines of the same level first, then the nearest level;
2. among those, ranked by how easily they are confused with the right meaning (`confusability`, 0..1): shared
   Vietnamese words weigh most (0.55), then the same kind of sentence, a question for a question (0.25), then a
   similar length (0.2);
3. two are drawn with the seed from the `DISTRACTOR_WINDOW` (4) most confusable ones, so a repeat does not always
   show the same pair;
4. never a meaning that reads the same or nearly the same as the right one or as the other wrong one: same words
   apart from case / punctuation / a closing particle (nhé, ạ, nhỉ…), or one extra word that is not a negation ("Bạn
   khỏe không?" / "Bạn có khỏe không?"). A negation is NOT a duplicate: "Mình đi được" against "Mình không đi được" is
   exactly what the ear must tell apart.

Example at Quán cà phê: "Bạn ăn gì chưa?" is offered next to "Bạn muốn ăn gì?"; "Cho tôi một ly cà phê." next to
"Cho tôi một tách trà.".

Since 2026-11-22 this is the fallback: a line with a sound-alike gets the meaning of what a careless ear hears
instead, and one line of each conversation is typed rather than picked (§13).

Deterministic for (line, pool, seed). The seed is the line's tries so far (`choiceSeed`), and the right meaning is at
a different position for seed n and n + 1: a line asked again never shows the answer where it was.
`startTownConversation` draws the meanings once, so they do not move while the learner answers.

### How a line counts

- `first`: the right meaning after exactly ONE play at the normal speed. `replayed`: right, after more plays or a
  slower one. `wrong`: another meaning.
- Plays are counted with the dictation helpers (`core/dictation/listens.ts`, `notePlay`): a "Nghe" while Settings →
  Tốc độ đọc is below `NORMAL_RATE_MIN` (0.95) counts as a slowed play. Plays after the choice count for nothing.
- Nothing played yet: the meanings cannot be chosen (`canAnswer`), and `lineOutcome` returns null. A guess is not
  listening and is recorded nowhere.
- A line met again can be `first` too (its words were shown after the earlier answer). When it was already at its
  best it pays 1 xu, not 3 (§3). The shell never praises the first listen for a line answered before: it looks at the
  line's `tries` when the conversation starts (`verdictOf(outcome, met)`, §7), not only at `prevBest`, because a
  line missed once has shown its words too.
- **A line of an episode is never a first listen** (§9, since 2026-11-21): in step 2 ("Từng câu") every line was
  already heard once in the whole exchange. Its `first` outcome (one play of it on its own) is kept as `replayed`
  (`keptOutcome`, `./economy`): the line's record reaches `best` 1 at most, the day's `first` counter does not move,
  and it never counts for "Hiểu 4 câu ngay lần nghe đầu", the first-listen achievements and project, the xp or the
  town's stats (`storyTotals` has `first` 0). It still pays the game's xu (§9 "Rewards"). Only the lines of the quick
  chats (and fishing's own `fishFirst`, §10) can be first listens.

## 3. Xu: what understanding pays

Per answered line (`lineReward(prevBest, outcome)`):

| What happened | Xu |
| --- | --- |
| right after ONE normal-speed play, on a line not yet "understood on the first listen" | 3 |
| right, with replays or a slower play, on a line never understood before | 2 |
| right, but the line was already at that level (nothing new) | 1 |
| wrong | 0 |

A line therefore pays at most 2 + 3 for getting better; after that every right answer is 1. Replaying one known line
for xu is not worth it; hearing a new line is.

- **Conversation bonus:** 5 right out of 5 adds 5 xu (`conversationBonus`). First listen or not, no wrong line, all
  five answered. Leaving early: no bonus, the answered lines keep their xu.
- **Daily tasks** (`core/town/daily.ts`), three a day drawn from a pool (§10 "Daily tasks"), paid once each per local
  day and browser, by themselves at the moment they are reached (no "claim" step). The conversation tasks of the pool:

  | id | Label shown | Goal | Xu |
  | --- | --- | --- | --- |
  | `talk` | Trò chuyện với 2 người dân | a conversation finished with 2 different residents | 5 |
  | `lines` | Hiểu 8 câu | 8 right answers (replayed ones count) | 8 |
  | `first` | Hiểu 4 câu ngay lần nghe đầu | 4 `first` outcomes of quick-chat lines (never an episode's line, §2) | 10 |

- **Streak** (`townStreak`): consecutive local days with at least one line answered in town (any outcome, any
  machine), ending today, or yesterday when nothing was answered yet today. Same rule as `currentStreak`. It pays
  nothing: it is only shown.

A first evening, for scale: one perfect conversation is 5 × 3 + 5 = 20 xu, and with it "Hiểu 4 câu ngay lần nghe đầu"
(10) or "Hiểu 8 câu" (8) is reached on a day that draws it: the first lot (Nhà, 20) or two decorations are affordable
after one or two conversations.

### Buying

`balance = xu earned on all machines − the cost of everything bought`, never shown below 0. `canBuy(progress, id)`
refuses with a reason: `unknown` (no such place or decoration), `owned` (already built or bought; the three free
places always are), `poor` (with `missing` = xu still to earn). `buy` is immutable and only adds the id to the
purchases; nothing is ever un-bought or refunded.

### Level, hearts, lit windows (derived, never stored)

- **xp** = 3 per line understood on the first listen + 2 per line understood only with replays; a line of an episode
  is 2 (never a first listen, §2). Playing never lowers it. (Once, on 2026-11-21, it went down for lines of episodes
  that older builds had recorded as first listens: they count 2 now, so a title can come a little later than it did.)
  Since 2026-12-22 what was heard in Westbay adds to it (§53).
- **Titles** (`TOWN_LEVELS`): 0 Khách lạ · 15 Người quen · 40 Hàng xóm · 80 Cư dân · 150 Người của thị trấn ·
  300 Thị trưởng. `TownLevel` = `{ index, title, xp, nextAt | null, nextTitle | null, progress 0..1 }`.
- **lit** (0..1) of a place = the share of its lines understood: its windows light up with it.
- **hearts** (0..5) = friendship with its resident, from the same share: a heart at 10 / 30 / 50 / 70 % and the fifth
  only when every line is understood. With 21 to 26 lines per place the first heart comes with the third line.
- **marker** of a resident, their place built or not: `new` = it still has lines not understood, `repeat` = all
  understood, some only with replays (worth hearing again for the first listen), `heart` = every line understood on
  the first listen.
- Lines answered with a lodger count for all of these like any other. Hearts grow and show in the conversation panel
  for a lodger too; the lit windows show once the house stands (`stageStateOf` lights only built places), already
  as bright as the lines understood while lodging.

### What building adds (2026-11-20)

Since every resident talks from the first day, a lot is no longer the way to new lines. Building one is the
resident's **home**:
- they move out of the boarding house into it (`moveIn`, §7 "Life"), its windows light up with the share of their
  lines understood (the town at night shows who has a home and how well the learner knows them);
- **episode 2 of a place is told at home** (`HOME_EPISODE_FROM` = 2, `needsHome`, `isEpisodeUnlocked`): it opens
  once episode 1 is finished AND the place is built. A lodger who finished episode 1 has `homeEpisode` in the
  overview (§5): the build panel can say "Grace dọn về ở, mở ngay Tập 2: …" (`homePerk`).

Why this and not a bonus: a purchase never pays xu back (every xu comes from listening: the one rule at the top),
and capping hearts or xu for lodgers would take away what was earned. Episode 2 is real content (10 places × (≈6 lines + 5 gist + 10
finish) ≈ 10 × 33 xu on a perfect first run), so it is a reason to build without changing a single number of §3:
xu per conversation are the same as before, only the pool of new lines is larger from the start (the whole town
still costs 890; its 300 lines alone pay 900 on the first listen). The conversation bonus, the daily tasks
(`talk` counts a lodger as a resident; `episode` enters the draw while any episode 1 or an episode at a built place
is left: `eligibleTasks`) and xp count a lodger's lines like any other.

## 4. Stored data and its merge

Synced key `town-progress` (`KEYS.town`), parsed defensively (`parseTownProgress`: junk reads as an empty town,
never as a crash; `__proto__`-like keys are refused):

```ts
{
  version: 5,
  lines:  { [lineId]: { best: 0 | 1 | 2, tries: number, at: number } },
  earned: { [deviceId]: number },                 // xu, one bucket per browser
  bought: string[],                               // place ids + decoration ids, sorted
  daily:  { [day]: { [deviceId]: { talks, lines, first, met: string[], paid: string[] } } },
  days:   string[],                               // local days with a line answered (the streak)
  episodes: { [episodeId]: { stage, at, okAt, firstGist: 0 | 1 | 2, bestLines } },   // §9
  // version 4, the game loops (§10 "Stored"): fish, farmDays, eggs, owned, look, unlocks; daily rows get optional
  // counters fish, fishFirst, fishXu, harvest, eps, perfect
  // version 5, friendship (§12 "Stored"): friends, facts, choices, gifts; daily rows get optional sets bond, gifted
  // version 6, typed checks (§13): typed: { [deviceId]: { n, ok } }
}
```

`lines` holds the lines of the episodes too (`cafe-1-03`), recorded like any line except that one is never kept as a
first listen (`best` 1 at most since 2026-11-21; a 2 written by an older build is read as 1, §2).

- `lines.best`: 0 = answered, not understood yet; 1 = understood with replays or a slower play; 2 = understood on
  the first listen. It only grows. `tries`: answers given (also the seed of the meanings). `at`: when the line was
  last understood (for a line not understood yet: its last try); a miss on an understood line leaves it alone, so
  that line stays among the oldest and is asked again sooner.
- `earned`: a browser only ever adds to its OWN bucket (`deviceId()` of `core/history.ts`, a device-local key), so
  the total is the sum of the buckets. Same idea as the daily archive in `core/history.ts`.
- `bought`: nothing is removed, ever.
- `daily[day][device]`: `talks` conversations finished, `lines` right answers, `first` of those on the first listen,
  `met` the places a conversation was finished at, `paid` the task ids already paid. A write keeps the 14 days up to
  today (`DAILY_KEEP_DAYS`) and drops anything later than tomorrow; a read or a merge keeps at most the newest 60
  (`DAILY_MAX_DAYS`).
- `days`: newest 400 kept (`DAYS_KEEP`).

**Merger `mergeTown`** (`core/syncMerge.ts` → `mergeTownProgress`): every field only grows, so there is no "which
machine wrote last" anywhere.

| Field | Merge |
| --- | --- |
| `lines` | union; per line max of `best`, `tries`, `at` |
| `earned` | max per device (a stale copy of a bucket never lowers or doubles it); total = sum |
| `bought` | union |
| `daily` | per day and device: max of the counters, union of `met` and `paid` (a task is never paid twice) |
| `days` | union |
| `episodes` | union; per episode max of `stage`, `at`, `okAt`, `firstGist`, `bestLines` (the next re-listen is derived from them, §9) |
| `friends` (v5) | per resident, side (`up` won / `down` lost) and device: max (§12) |
| `facts` (v5) | union, min of the first time |
| `choices` (v5) | per choice line: the earlier choice; the same time: the smaller option id |
| `gifts` (v5) | `bought` / `given` per gift and device: max |
| `typed` (v6) | `n` / `ok` per device: max (each browser only adds to its own bucket, §13) |

Idempotent, commutative, associative, caps included ("the newest N keys of a union" does not depend on the order of
merging): `syncMerge.props.test.ts` checks the laws on random towns, junk, version 1 and version 2 values and junk
episodes.

Consequences worth knowing:

- **Version 1** (`{ version: 1, lines }`, the first evening of the feature) loads and merges as it is: the lines and
  the level stay, xu start at 0. No xu are granted for lines understood before; those lines now pay 1 xu per right
  answer.
- **Version 2** (before the episodes) loads and merges as it is, with no episode begun; the next write saves version 3.
  A machine still on a version 2 build reads a version 3 value without its episodes and writes it back without them;
  the sync merge brings them back from the other copy (a union), so nothing is lost once both machines run the
  new build.
- **Two machines spending the same xu before a sync:** both purchases stay (union), the raw balance goes below 0, the
  balance shows 0, and the learner earns the difference back before the next purchase (`canBuy` → `poor` with the
  full `missing`). Nothing is taken away.
- **Daily tasks are per browser.** Playing on the laptop and on the phone on one day gives each its own three tasks.
- "Xóa dữ liệu", restore and the reset marker treat the key like any other synced key: the town of before the reset
  (lines, xu, purchases) does not come back from another machine. "Xóa lịch sử luyện tập" leaves the town alone.

## 5. What the shell reads: `townOverview(progress, now, device)`

One selector with everything the game screen shows (`useTownOverview()` in the store gives it live):

```ts
{
  balance, earned,                 // xu to spend now (≥ 0), xu earned so far
  level,                           // TownLevel
  streak, playedToday,
  tasks: [{ id, label, goal, reward, done, reached, paid }],   // the three, today, this browser
  totals: { total, understood, first },
  places: [{ place, built, cost, affordable, missing, stats, hearts, lit, marker, episode, homeEpisode }],   // in listed order
  // marker: 'new' | 'repeat' | 'heart', for every resident (a lodger too)
  // episode: { id, order, title, mode: 'new' | 'relisten' } | null: what a talk with the resident is now (§9), lodgers too
  // homeEpisode: the same shape | null: not built, and the next episode waits for the house (§3 "What building adds")
  decorations: [{ decoration, bought, cost, affordable, missing }],
  built, decorated, canBuySomething,
}
```

`affordable` is only true for something not owned yet. `missing` = xu still to earn (0 when owned or affordable).

## 6. What the shell calls: `core/town/store.ts`

- `useTownProgress()` / `useTownOverview()`: live, stable while nothing changed (another tab, account sync and a
  restore are picked up: every read compares the raw stored string).
- `startTownConversation(placeId)` → `{ ok: true, place, turns: [{ line, choices }] }` or `{ ok: false, reason:
  'unknown' | 'silent' }` ('silent': a place with no lines). A lodger (place not built) talks like anybody. Five lines with their meanings already drawn. Starting again drops a conversation left
  in the middle (its answered lines are already saved).
- `recordTownAnswer(line, outcome)` → everything needed to celebrate:
  `{ outcome, prevBest, reward, bonus, tasksPaid: [{ id, label, reward }], earned, balance, levelBefore, levelAfter,
  leveledUp, placeId, heartsBefore, heartsAfter, review, conversation, progress, saved }`. In one write it: records
  the line, pays its xu, updates the day's counters, pays any daily task just reached, and, on the last line of the
  conversation, counts the conversation (bonus, `talk` task) and sets `conversation`. It also records one practice
  attempt (`module: 'town'`, no phenomenon counters: a wrong meaning does not say which sound was missed, and no
  first-listen `once` counter in the daily archive) and, for a WRONG line that has no review card yet, enrols its
  card in Ôn tập (a quick chat's or street talk's line `talk:<line id>`, a dictation sentence `dict:<id>`; a card
  that exists is never touched). `review` is that
  enrolment for `reviewNoteVi`. Never throws.
- `finishTownConversation()` → the result of the conversation once all its lines are answered (`{ placeId, outcomes,
  summary, bonus, tasksPaid, earned, balance, heartsBefore, heartsAfter }`), null before. It only reads: the last
  `recordTownAnswer` already paid, so a summary screen can call it as often as it renders.
- `buyTownItem(id)` → `{ ok: true, item, balance, progress, saved }` or `{ ok: false, reason, item, missing, balance }`.
  A refused purchase writes nothing.
- `startTownEpisode`, `recordEpisodeGist`, `recordEpisodeLine`, `finishTownEpisode`: an episode (§9).

Guards the shell gets for free: a line answered twice within one started conversation (a double click, a React
effect run twice) is recorded once and returns the first result; answers made without `startTownConversation` still
form a conversation after five different lines of one place; a refused save (blocked or full storage) keeps
everything for the session (`saved: false`) and is written with the next save that works.

## 7. The game on screen (`src/features/town/`)

One route, `#/town`. Optional params: `talk=<placeId>` opens straight into a conversation with that resident when
the place is built (the player starts beside them; the param is dropped from the address when the conversation
closes), `build=<placeId | 1>` opens the build panel (on that lot), `activity=<id>` an activity's panel. Dev builds
only: `r=flat` shows the page as a browser without 3D sees it (below, "Without 3D").

Since 2026-11-21 the world is drawn in real time with three.js (the owner found the sprite town "cheap" and its
animation poor, and asked for a bigger town: 44 × 44 tiles; since 2026-11-22 that town is the middle of a 72 × 72 island
of countryside, "The countryside" below). Everything in it is built in code at run time: no model,
no picture file, nothing rendered offline.

| File | What it is |
| --- | --- |
| `TownPage.tsx` | the page: wires the store to the stage, owns "a conversation is open / the build panel is open", plays the celebrations; tells the stage when there is no 3D (`flat`); draws the conversation portraits and makes the sound effects' audio context ahead in idle time; frees the offscreen renderer and the shared character materials, hats and props when it leaves |
| `engine/` | what is not drawing: `sim.ts` (walking, everyday life, conversations, who stands near whom; tested), `life.ts`, `gait.ts`, `stage.ts` (the page ↔ stage contract: `TownStageProps`, `TownStageHandle`, `Near`, `SafeInsets`…), `draw/overlay.ts` (name tags, bubbles, emotes, the sky: Canvas 2D layers over and under the 3D canvas), `particles.ts`, `palette.ts` (the colours of those layers and `HUD_ART`), `spring.ts` (the camera's easing), `extraDecor.ts` (where the town projects stand). No game rule in it |
| `three/TownStage3D.tsx` | the stage: the sky canvas (kept empty since the sky dome, 2026-12-18), the WebGL canvas, the overlay canvas, input (click / tap to walk, arrows / W A S D, E / Enter / Space, pinch zoom, wheel zoom in full screen, with Ctrl / ⌘ or once the canvas has the keyboard, right-button drag to turn), the handle; a lost graphics context gets 3 s to come back (the town is built again), else the page goes on without the world; with `flat` the same box without the canvases (no 3D): one component either way, so an open panel stays mounted when the world goes |
| `three/scene/` | `engine3d.ts` (the loop: sim, people, camera, overlay, adaptive quality), `cameraRig.ts` (the camera as pure numbers, tested), `world3d.ts` (the scene: ground, nature, places, lots, props, decorations, projects, lights), `terrain.ts`, `places3d.ts` + `kit.ts` (the thirteen places, the boarding house, construction sites), `props3d.ts` (the fixed things, the decorations, the projects), `nature.ts` (where trees stand, near and far), `foliage.ts` (the shapes of everything with leaves), `growth.ts` (grass and flowers), `groundMap.ts` (the ground's painting), `surfaces.ts` (shingles and boards), `villageLight.ts` (the village's light), `layout.ts`, `materials.ts`, `palette3d.ts` (colours and the day / night light rigs), `pick3d.ts` (what is under the pointer), `merge.ts`, `coords.ts` |
| `three/chars/`, `three/characters.ts` | the people and pets (contract `three/contracts.ts`): one skinned toon-shaded body each, faces from one shared atlas, hair styles, the nine hats, the eight pets and the cat, props (cup, can, rod, book), the animation brain (`anim.ts`, tested), portraits |
| `three/offscreen.ts`, `three/thumbs.ts`, `three/loot3d.ts` | the 3D pictures shown outside the stage, all drawn by ONE shared offscreen renderer and copied onto 2D canvases (a browser keeps only a few WebGL contexts): portraits (`chars/portrait.ts`), the build panel's thumbnails, what an egg hatched and the wardrobe's live preview |
| `three/webgl.ts` | can this browser draw the town (WebGL 2 on a real graphics card)? |
| `TownHud.tsx` | what floats over the town: the title with its xp bar (top-left); streak (from 2 days), xu, "Chơi" (the activities, shared `Popover`), "Việc hôm nay" (shared `Popover`), "Xây", sound on/off, "Toàn màn hình" (top-right; on a phone the five buttons go down the right edge) |
| `ActivityHost.tsx`, `activities/` | an activity's panel over the stage (§7 "Activities"): the frame (title, ✕, Esc, focus, the camera's inset) around `PANELS[id]` of `activities/registry.ts`, each panel lazy and owned by its activity |
| `Conversation.tsx` | the quick chat panel ("Trò chuyện nhanh", docked right on a stage ≥ 900 px wide, over the bottom below that): five lines, then the result card; its `Turn` (one line heard and answered) is shared with the episodes |
| `Episode.tsx`, `episodeModel.ts` (tested), `useStoryPass.ts` | an episode of "Chuyện ở thị trấn" (§9) in the same panel: the three steps or a re-listen, the transcript; what each line sends, the pauses, the words; the whole exchange in one go |
| `talkKeys.ts` | what both panels share: the delay before a resident speaks, which key presses are not theirs |
| `BuildSheet.tsx` | "Công trình" (empty lots) and "Trang trí": a side sheet on a wide stage, a bottom sheet under 720px |
| `shellModel.ts` (tested) | the shell's own small decisions: what the stage is told, whom to suggest, the verdict words, the result sums, the labels |
| `sfx.ts` | sound effects as short Web Audio tones (no files) |
| `townUi.ts` | `KEYS.townUi` (`town-ui`, device-local): `{ sound, welcomed }` |
| `art.tsx` | game pictures as DOM: coin, hearts, a person's portrait (the 3D character rendered head and shoulders, neutral / happy, cached per size and mood; without WebGL the first letter of the name) |
| `useLinePlayer.ts` | playback of one line: exactly what Chép chính tả sends (§2 Audio) |

**The town.** The stage is as tall as the window allows. Clicking a resident (or their house) walks there and starts
the conversation; clicking a lot on offer (a construction site, see "Lots on offer" below; any other lot is ground)
walks to its gate and opens the build panel on it; E / Enter / Space acts on
whoever the player stands beside, and with nobody near walks to the suggested resident. One primary button sits at
the bottom of the stage and always offers the next thing: "Bắt chuyện với Emma" beside a resident, "Xây Cửa hàng ·
30 xu" at the gate of a lot on offer, otherwise "Tới gặp Leo" (`suggestedPlace`: a due re-listen first, then an
episode to hear, then lines not understood yet, the least known place first; an episode names itself: "Tới gặp Emma ·
Tập 1", "Nghe lại chuyện với Emma", §9). The first visit shows one welcome bubble from Leo (closed for good by its ✕, by a conversation or by
opening the build panel).

**Names over heads.** Not everybody, all the time: a name tag shows over the resident the main button suggests
(`hint`), whoever is under the pointer or near the player (`NAME_NEAR`), the player ("Bạn") and the lots on offer;
in a conversation nobody has a tag (the panel says who it is), only the speaking bubble. The marker over a tag
("!", "…", a heart) comes with it. Tags are painted on the overlay canvas in screen pixels (13 px text whatever the
zoom), most important first and never over one another (`placeTags` in `draw/overlay.ts`, tested); they stay out of
the stage's edges and of what the HUD and the panels cover (`safe`, measured on the page by `useStageInsets`); a
person too near the top gets the tag under the feet, without its marker. Somebody off the stage has no tag. An episode
waiting at a place puts its own marker there instead (`markerOf`): a violet bubble with three dots (an episode to
hear), a green one with a round arrow (a re-listen due).

**The camera** (`scene/cameraRig.ts`, tested; `engine3d.ts aim / goal`; rebuilt 2026-11-21 after the owner played the
3D town and found the camera "pans all over the place" and the player not in the middle). A perspective camera with a
low field of view (28°, so the town reads like a model on a table) looks down at 33° from the town's south-east (yaw
π/4: doors face it; 37° until 2026-11-21, lowered so the houses and trees round the player show, not only the plaza's
paving). Its resting distance keeps a grown-up (`PERSON_HEIGHT` 0.75 tile; since the legs grew on 2026-11-21 a
grown-up stands about 0.79, so 5% taller than these figures) about a ninth of the stage high: 75 CSS px on a laptop's
stage (1224 × 672), 60 px on a 390 px phone (`personPx`: the stage height / 9, the width / 6.5, 48…100 px; an
eighth until 2026-11-21, when a critique found people too small to read; a fifth until 2026-11-22, when the owner
found every first look "sát rạc": the learner zooms in with the wheel or a pinch). The zoom and the turn are the learner's
alone: a pinch zooms within 0.55…1.9 of that, and so does the wheel in full screen, with Ctrl / ⌘ held, or once the
canvas has the keyboard (a click or Tab put it there): else the wheel scrolls the page past the town. A right-button
drag (the middle button too, or two fingers) turns the view all the way round (until 2026-11-22 only 60° either way:
the owner asked for 360°; `yawAfter`); the keys turn with it: up is always away from the camera. Seen from the back
the houses show their plain walls (doors, signs and most windows are on the two faces the default view sees), and a
talk outside stands its two side by side on the screen only from the default view.
- **In free play it follows the player and nothing else.** What it looks at is the player (`followPoint`: a point
  `FOLLOW_LEAD` 0.073 s ahead of them along the way they go), eased by a critically damped spring of `FOLLOW_W` 11
  (`springStep`, no overshoot: the lead, on the pace smoothed at 40/s, stays at 0.8/ω), so the player stays in the
  middle of what the HUD and a panel leave free (`insetShift`; on a phone the column of buttons counts too) with a
  short lag: about 0.1 s behind a walker, a few hundredths of the stage off the middle at a run. There is no framing
  of the suggested resident, no pull toward a lot on offer or the build panel's lot (the `peek` prop is gone), no "keep in
  view" ramp, no carrying of steps: a still
  player under a still camera means nothing on the screen moves (the spring comes to rest exactly, within a fifth of a
  pixel). The town opens with the player in the middle at the resting zoom. Over the island's edge it holds back
  (`clampToIsland`), but never more than `EDGE_HOLD` 1.2 tiles off the player. In full screen on a big screen it backs
  off to the whole built town (`builtFit`, at most 1/0.62 of the resting distance), still on the player.
- **Shots only when the learner asks**: a conversation frames the two (below, "A conversation"), a new building gets a
  short glide there and back (`celebrate`), the overview button shows the whole town. The way there and back is a
  glide (`GLIDE_W` 7, softer over more than 3 tiles, down to `FAR_W` 3.5: a long way is a glide of about a second,
  never a whoosh or a cut), and back on the player the spring firms up to the follow over `FIRM_SECONDS` 0.6. A glide
  step is never more in one drawn frame than 1.5 of the display's usual frames (`cameraDt`: a late frame is a short
  pause, not a jump); following the player the camera keeps the sim's own time, so a late frame moves the two
  together. When a conversation begins or ends the camera holds still for 3 frames and 0.12 s; a new conversation's
  panel comes up 150 ms after the camera starts gliding (`PANEL_DELAY_MS`, rendered as a React transition, in slices
  between frames), the next one in the same panel at once.
- Until 2026-11-21 the camera framed the player with the suggested resident (backing off up to 1.45×), carried the
  player's steps frame by frame with a separate spring for the framing, pulled the player back inside 72% of the view
  (`keepInView`) and showed the build panel's lot: several goals fighting, the "pans all over the place" the owner
  saw. The suggested resident is still put by their own door when the page opens and they are more than 7 tiles away
  (`setHint` in `sim.ts`, within the sim's first second; tested): easy to find, though the camera no longer goes to
  them.

**Quests to follow** (2026-11-26, owner: "có hướng dẫn làm nhiệm vụ như GTA 6 không?", then "minimap cũng cần highlight
đoạn đường đi"): `quests.ts` turns what there is to do into quests (the town: every resident's next episode, the suggested one on
top, then the day's games, then every re-listen that has come due as a quest of its own, "Nghe lại": since 2026-12-10
a re-listen is never the story's next step, and on 2026-12-14 the owner asked why it never showed here; picked, the
player walks to the resident and THAT re-listen opens; practice the learner may ignore, so the list folds them into one
row at its end, "Luyện nghe lại · n bài", opened only on a tap, and the card has no dot for them (owner, same day); Westbay: today's chapters of the long stories, the suggested scene, the
week's get-togethers, everybody with a scene open, the shifts open; a city scene is never named by its title).
`QuestTracker` shows the one followed under the level (what, where, how far: `metres`, a tile ≈ 2 m) and opens the
list; a quest picked there is followed and walked to, and the main button goes to it. The stage (`StageProps.guide`,
`engine3d.setGuide`) finds the way there twice a second (`findPath`); `MapSnapshot.guide` gives it to the minimap (a
gold line, the end on its rim when it is further) and the full map (an SVG line). Nothing is drawn over the town itself
(the gold dots on the ground and the arrows over the target and at the stage's edge went the same day, owner: "bỏ cái
hướng dẫn đường đi này ở map chính đi, chỉ hiển thị ở minimap"); so the minimap shows on a phone too (96 px, above the
main button). Checked in headless Edge only (city and town, 1280×800 and 412×892).

**More to look at** (2026-11-26, owner: "đồ hoạ cũng cần nâng cấp toàn diện hơn giờ hơi đơn điệu"; the people and the
street furniture are another session's work, so left alone here): Westbay's streets are asphalt (`TownWorld.roads`,
`three/scene/terrain.ts`: a dark top a little different tile by tile, no cobbles, a dashed yellow line down the middle
of every two-lane street, zebra crossings by every junction; the full map and the minimap draw them grey), the town
keeps its cobbled lanes (painted by the ground's material since 2026-12-23: §57); two small flocks of birds circle high over the view by day (`three/scene/birds.ts`, one
instanced mesh, home before dark, still under reduced motion). Checked in headless Edge only.

**The main story** (2026-11-26, owner: "thêm nhiệm vụ phong phú hấp dẫn hơn", "cốt truyện phải hay như GTA 6"):
"Kèo lớn ở Westbay" (`data/city/seasonsMain.ts`, a season of its own with `free`: the next chapter opens as soon as
the one before is heard). A briefcase left in Rico's taxi holds Mr Crane's phone; Jun opens it (a fake Heritage Fund
taking five hundred pounds a stall (the one season still in pounds: docs/city.md §24), a bought inspector due on Friday); Crane leans on Gianna; in the town Ben learns
Frank has paid; Marcus puts it on air; on Friday Rico brings the real council and Frank tells Ben himself. Six
chapters, five in the city and one in the town (at Ben's), new voices only heard (Crane, Inspector Hale, Ms Ward of
the council: the browser's voice). Chapters 2 and 5 have a `rush` (40 and 45 seconds): the clock starts when the quest
is taken on (the card's list or the main button), the card counts down, and being late only starts it again from
where the player is (a vehicle helps). It is the quest card's first in both places. **Part 2, "Người đứng sau Crane"** (`seasonsMain2.ts`, `bigdeal`, opens
when part 1 is heard to its end): Gus's mended radio picks up Mrs Vane giving orders (Crane was her front man; she
wants the harbour); Mrs Okafor's slow ticket machine holds Crane until he talks (the careful-ear clue: warehouse
fifteen, which Rico hears as fifty); Marcus writes the plan to Tom in a letter; Vane offers Rico his dispatch office
for one quiet drive and he seems to say yes; Mei, eighty-one, gets Vane to say it all on a coin-sized recorder; Rico's
"shortcut" ends at Marcus's stage, live, with Gus shutting the harbour gate. Six chapters (one in the town, at Tom's),
two with a rush (45 and 50 seconds), written by a sub-agent and read through once here. Not heard by anybody yet; no
clips (the city speaks in the browser's voice; Ben and Sam's lines fall back to it until clips are made).

**Riding** (2026-11-26, owner: "có xe ngựa cho chạy nhanh hơn chẳng hạn", "xe/ngựa hoặc nhiều thứ khác"): bikes,
scooters, cars and a horse stand where the world parks them (`TownWorld.vehicles`; the town: a bike by the plaza and
one by the school, a scooter at the station, a horse at the farm; Westbay: cars at the taxi rank and on the harbour,
scooters on Market Street and Arts Street, a bike by the station; `data/vehicles.test.ts` keeps them on open ground,
clear of doors, spots, seats and chats). Each has a keeper (owner, 2026-11-29: "mấy cái xe này vẫn cho trộm thoải mái
hả?"; `WorldVehicle.keeper`): the plaza's bike is Leo's, the school's Daniel's, the station's scooter Sam's; in
Westbay the two cars are Rico's taxi firm's and the station's bike Pete's (left on the no. 9 years ago, he lends it
out); the farm's horse and Westbay's two hire scooters have nobody. Three ways on (`core/town/rideTerms.ts`, pure,
tested; `rideStore.ts` the writes; every number a guess): **borrow** for nothing, a friend's (2 hearts in the town,
met in Westbay = one of their scenes heard); **rent** for `RIDE_RENT_XU` 5 xu a ride, never below zero (the button
greyed with the reason; paid like a fine: town-progress `fines`, so no new key and nothing in the capped `bought`);
**take it** ("Lấy luôn", a small button beside a rent, only on a vehicle somebody keeps): nothing paid; a keeper out within `KEEPER_SEES` 8 tiles shouts
ONE line (`data/rideShouts.ts`; heard first, then a bubble with its words, decoded, and its meaning; never scored),
and in the town that costs 10 friendship once a day per keeper and they lend it no more that day (`ride-took-<keeper>`
in the daily set `heard`); unseen in the town nobody knows; in Westbay +3 heat seen, +1 unseen (the scanner is not
told: its offences are red / car / thing). The town's three shouts are clips in the keeper's Gemini voice (inventory
`rideShouts`, connected only, NOT generated yet: the browser's voice until `npm run audio:generate`); Rico's and Pete's
the browser's. A vehicle nobody keeps (Westbay's hire scooters, the farm's horse, hired out by the farm) is locked to
its dock: a rent only, no "Lấy luôn" (owner, 2026-12-10, "sửa lỗ hổng xe máy cho thuê đi": unseen and unkept, taking
it cost nothing ever, so renting was pointless; `RideTerms.take`). The corner button shows ONE main action ("Mượn xe của Sam" / "Thuê · 5 xu"), E does it, a tap walks
there and does it (never "take"); the stage asks a gate before every way onto a parked vehicle (`engine3d.setRideGate`,
set by `RideButton`; `toggleRide(true)` passes it for a take). The garage's own vehicles and the admin sandbox are
free as before; got off, any vehicle stays where it stands ("Trả xe"). A tap on one walks there and gets on (`rideAt`, a finger's reach round its middle); within `RIDE_REACH` 2 tiles,
E or the button (`RideButton`) puts the player on its seat (the seated
pose at the seat's height); the keys, a held finger and a click walk drive it at its pace (`RIDES` in
`three/scene/vehicles3d.ts`: bike 5.6, horse 7.2, scooter 7.8, car 9.8 tiles/s against 1.6 walking and 2.8 running;
`sim.setRideSpeed`; raised 2026-12-10 from 3.6 / 4.4 / 4.6 / 5.6, owner: "xe chạy chậm quá, không khác chạy bộ là mấy").
The move is sub-stepped every 0.1 tile and a frame is at most 0.05 s, so nothing goes through a wall at any pace. While
riding, the camera's follow stiffens with the pace (`cameraRig.rideStiffness`, up to `RIDE_W_MAX` 30): the rider stays
within about 0.4 tile of the middle, and a hard stop settles back by less than 0.02 tile. The way to the quest drawn on
the maps drops the points the rider has already passed (`engine/guideWay.ts`; it is found again only twice a second).
E or "Trả xe" leaves it where it stands, the player beside it; a talk, a meeting or fishing gets off first. The
models are built in code (a convertible, so whoever drives is seen); nothing blocks a walk round a parked one. Checked
in headless Edge only (on, a drive, off; bike, horse, car); nobody has ridden one by hand.

**Gara: vehicles of your own** (2026-11-26, owner: "phải có mua đứt luôn chứ, tiền càng nhiều thì đồ càng xịn"):
activity `garage` ("Gara", group life, `activities/GaragePanel.tsx`) sells six vehicles for xu (`data/townGarage.ts`):
a racing bike 60 xu (6.4 tiles/s), a vintage Vespa 150 (8.4), a white horse 250 (8.8), a big motorbike 400 (9.6), a
red convertible 600 (10.4), a supercar 1000 (12; all raised 2026-12-10 from 4.4 … 8.2): every dearer one faster, the cheapest faster than the borrowed one
of its kind (`data/townGarage.test.ts`). A purchase goes into `town-progress` `bought` like a decoration
(`economy.ts townItem` kind 'vehicle'; synced as a union, never un-bought). One is picked per browser (`townUi.ride`,
'' = the dearest owned; `features/town/garagePick.ts`); with nothing to borrow in reach the corner button says "Gọi
xe" ("Gọi ngựa") and `engine3d.summonRide` puts that vehicle under the player where they stand (one of your own at a
time: calling another puts the first away), in the town and in Westbay; got off, it stays parked there ("Lên xe").
Two new models (`vehicles3d.ts`: a motorbike, a low open supercar) and a fourth finish per kind for the garage's
own. With the VRoid avatars on, every vehicle was drawn 1.55 × its model and the seat with it (`rideScale`: the
avatars stood 1.85 × the code-built body the models were made for); since 2026-11-27 the avatars stand 0.8 × that
body and every vehicle is drawn as modelled, as for the classic people. On a stage under
640 px the button sits above the main button's row. Checked in headless Edge only (buying, calling, riding the
supercar and the motorbike, off and on, 1400 × 900 and 412 × 892); the speeds were not felt (the software renderer
runs at 2 frames a second); the prices are guesses; nobody has bought or driven one by hand.

**Chạy taxi cho Rico** (2026-11-26, the side job of a GTA-like city): in Westbay, once Rico's first episode is heard,
the quests end with "Chạy taxi cho Rico" (`quests.ts taxiQuest`). Rico radios a passenger through wherever the player
stands (`city/TaxiPanel.tsx`): they SAY where to go in the browser's voice (never a clip; `data/city/taxiFares.ts`,
24 fares, levels 1–3: a plain name, a name of their own with words round it, a change of mind / "not the …, the …" / no
name at all), the learner picks the place among three (the wrong two a careless ear would take: pharmacy / ferry,
Lumen / Loom, station / stage, the place next door). Right: a clock of `rideSeconds` (15 s + 0.5 s a tile from where
they stand, 20–70 s: a borrowed car or one's own vehicle makes it, a run only just) and the ride becomes THE quest
(its card counts down, "Còn … giây" before the distance; the way on the minimap; the main button "Chở khách tới …").
Within `TAXI_ARRIVE` 2.2 tiles of the place's door (polled 3 × a second, `CityPage`) the passenger gets out: 5 xu, +1
heard once, 2 late, nothing for the wrong place (the line, its meaning and connected speech shown, then the next
passenger). Eight fares pay a day (`TAXI_PAID_A_DAY`); what paid is the daily set `heard` of `town-progress` (ids
`tx-…`), so no new stored key. The ride lives in the tab only (`core/town/taxiStore.ts`; leaving Westbay gives it
up). The lines were written here and read by nobody else; checked in headless Edge only (a fare taken, the right
place, the countdown, set down at the door, +6), not by hand; the pay and the clock are guesses.

**Emma's orders against the clock** (2026-11-26): an order in hand starts a clock when Emma's panel closes
(`deliverySeconds`: 20 s + 0.7 s a tile from there to the one it is for, 25–80 s, `startDeliveryClock`); while it runs
"Giao đơn của Emma" is the quest followed and its card counts down (who it is for stays the puzzle: no way is drawn).
Handed over in time: `DELIVERY_RUSH_XU` 2 more xu ("· giao kịp giờ" on the card). Late: nothing lost.

**Big faces, Stardew style** (2026-11-26, owner: "stardew valley lúc nào cũng nhìn rõ được avatar", then "đảm bảo là
không che nhân vật, vẫn thấy các nhân vật trò chuyện"): in every "cảnh nghe" (`scenes/SceneFlow.tsx Speakers`: the town's
benches, radio, get-togethers, bus; Westbay's scenes and events) whoever speaks now, else whoever spoke last, is a big
rounded card (148 px, 96 on a phone) with their name on a plate under it, their face following the answer (right:
a smile, wrong: a little sad); the others small (48 px) beside it. The town's talks and episodes show the resident as a
card too (140 px, 84 on a phone, was a 108 / 60 circle), a courtship scene its partner at 132 / 88 px. All of it is
inside the panel; the camera frames the people in what the panel leaves: a scene overheard now frames the player and
those talking (`engine3d goal`, within `ASIDE_FRAME` 4.5 tiles: `sim.asideNow`), as a talk does, where before it only
followed the player and one of them could stand behind the panel. Seen in pictures from headless Edge (a bench at
1400 × 900: the three left of the panel; 412 × 892; a café episode); not by hand, not on a real phone in full screen.

**A talk you begin is a talk WITH you** (2026-11-27, owner: "tao chủ động nói chuyện, sao thành ra lại là nghe lén
rồi?"): a city scene used to be overheard even when the learner had walked up to somebody: they talked to each other
and a third person cut in. Now a line may be the learner's (`who: 'you'`, `sceneTypes YOU`): the first time through,
the talk stops on it, `SceneFlow` shows it with its meaning ("Bạn", the character's name when made), and "Nói câu
này" (or Enter) says it in the browser's voice of the character's sex (`cityAudio` `cast.you`, never a clip) and
lets the other answer; a replay plays straight through. A third person is introduced before they speak. The
questions stay on what the others said. First a sample of three (Rico's first episode, Jun's first with Gus, Leo's
first visit with Theo); the owner then said "làm hết luôn", and every talk the learner begins was rewritten the same
way: the 36 episodes, the 50 short talks, the 26 visits and the 48 chapters of the long stories and the main story
(2–5 lines of the learner each, by agents on Opus from one brief). Overheard scenes, the radio, the bus,
get-togethers, festivals and outings stay listening. Town residents' lines were kept word for word (only moved), so
their clips stand; the facts a question asks about are always said by somebody else, never in the learner's shown
line. Content tests count the cast's lines without the learner's (`city.test.ts cast`); a learner's line is 3–12
words, only in a talk or a chapter, never the last, never two in a row, and every talk has some. Leo's changed lines
in the sample have no Gemini clip until the owner runs `npm run audio:generate` (the browser's voice of his sex
meanwhile). Checked in headless Edge (Jun: the turn, "Nói câu này", the next turn) and by the content tests; the ~1,000
new lines were written by models and read by nobody; not played by hand.

**Moving about** (the player's control, `TownSim.steer / move` in `engine/sim.ts`, tested; rebuilt 2026-11-21 after the
owner found the keys "delayed or not going where I want" and the character moving unnaturally). Direct control, like a
cosy game:
- **The keys** (arrows / W A S D) give a way relative to the camera (`keyDirection`: up = away from it on the screen,
  right = screen right; two keys a diagonal, of length 1), recomputed every frame (a turn of the view turns it). The
  player goes that way continuously (no tile to tile, no tile asked for ahead): full pace in `PLAYER_ACCEL` 0.09 s,
  and letting go stops them where they are in `PLAYER_STOP` 0.07 s (no finishing the tile). Shift runs. Any key
  cancels a click walk at once.
- **The walking stick** (2026-12-23, owner: "nhấn im thì nó hiện ra cho di chuyển hướng kéo max thì nhân vật chạy"; until
  then a held finger walked the player towards the ground under it, 2026-11-25): one finger held still `HOLD_MS` 220 ms,
  or dragged more than `DRAG_PX` 12 px, brings up a ring under it with a knob, anywhere on the stage. The way it is pulled
  is the way on the screen, turned by the camera every frame as the keys are (`engine3d.stick / stickEnd`,
  `stickDirection` in `cameraRig.ts`). Within `STICK_DEAD` 10 px of the middle they stand; pulled to the ring
  (`STICK_RUN` 0.92 of `STICK_R` 52 px) they run, back to a walk under `STICK_WALK` 0.75. Lifting the finger stops them; a
  quick tap still walks to what was tapped. The same for riding and driving. The logic is `three/stageTouch.ts` (plain,
  tested), the ring `three/StageStick.tsx` (seen only, moved by hand).
  - *Other fingers*: two together pinch. With the stick pulled, another finger changes nothing (a palm on the edge of the
    glass used to end the walk); one that has only rested for `REST_MS` 400 ms gives way to the next.
  - *The low buttons* (`.town-prompt`): a finger that comes down on one and is dragged is the stick, and presses nothing;
    lifted where it came down, it presses the button.
  - *Full screen* (and cinema): the stage takes the touch whole (`touchstart` prevented: no long press of the phone's, no
    click, so the tap is told by the lift). *In the page* a quick drag up or down scrolls, if the page can; any other drag,
    or a held finger, is the stick.
  - The walk is asked for again every `HOLD_MS` while the finger is down (a panel just closing, a dip to dark), a lost
    focus does not end it, and fingers whose lift never came are forgotten when the browser counts fewer. Where the town
    refuses it (a dip, a room, cinema) the pull is let go of: the lift is not told then, and the player walked off by itself after.
  - *A talk asked for with a key or the stick still held* is walked to all the same: what was held steers no more
    (`engine3d.dropSteering`); a key pressed anew, or the stick lifted and pulled again, gives the talk up.
  - **Not checked on a real phone.** The owner's held finger worked "lúc được lúc không"; that was never seen on an
    emulated one, so the palm and the low buttons are the likely causes found in the code, not proven ones.
- **The body** turns toward where it will really go at `PLAYER_TURN` 16 rad/s (90° in about 0.1 s), and the walk goes
  the way the body faces (no crab walk): within 60° of the way, full pace; a sharper turn is an arc at a lower pace; a
  half turn turns on the spot first (about 0.1 s). The drawn body follows the sim's turn closely (its spring is 38 for
  the player, `Animator.turnWalk / turnStand`, 18 / 11 for everybody else). Stopped, the player keeps facing the way
  they went (`holdYaw`) and turns three-quarters to the viewer only after standing `SETTLE_AFTER` 1.5 s.
- **Walls**: the player is a circle (`PLAYER_RADIUS` 0.12 tile since 2026-12-05, sized for the avatars; 0.22 for the round code body before) among the town's colliders (`moveCircle`, below):
  along a wall it slides, round a corner or a post it rounds it, and the body turns along the slide (`wayAlong`).
  Nearly head-on into a wall it stands (it does not shoot off along the wall); with a way past just beside it (a
  house's corner, a gate: up to 0.4 tile to the side) it sidesteps into it, the body half turned. Never into anything
  solid.
- **Only what you can see blocks, and only as much as it is big** (`core/town/colliders.ts`, 2026-11-21, after the
  owner found the keys stopping on the open plaza: "mày xây tường à?"). The colliders depend on the town's state
  (`walkWorld(world, state)`: built places, lots on offer, decorations bought, projects; cached per state, so the
  same state is the same world object): a built house is its walls plus its doorstep and what stands by the door
  (`PORCH` 0.3), the pavilion a circle, the bus stop its shelter and sign pole (the back of its lot is grass), the
  notice board a thin board; a lot on offer its fenced site; a lot left to nature only its trees and stone; a fixed
  prop, a decoration once bought (never before), the scenery and the town projects each its own shape (a lamp post
  or a flag pole a circle of about 0.1, a bench 0.74 × 0.26, a flower bed 0.42 round, the fountain 0.66 round); a tree
  stops a body past its trunk, under its lowest branches (`TREE_R`: 0.27 × its size, a pine 0.33); the water's tiles
  and the map's edge as whole tiles. Nothing else: an empty decoration spot and the plaza's middle before the fountain
  is bought are open ground. The scenery the data always had (the farm's barn, its well and hay bales, the front
  gardens' fences and hedges, stones, bushes, ducks) was never drawn in 3D and blocked anyway; it is drawn now
  (`buildScenery` in `scene/props3d.ts`). Tree positions and a nature lot's corner come from one function for both
  the scene and the colliders (`treesOf`, `lotNature`).
- **The path finder's grid** (residents, passers-by, the cat, click walks: `map.ts`) is made from the same
  colliders: a tile is closed when one comes within `GRID_CLEAR` 0.2 of its centre (a post on it closes it, a tree
  leaning in from the next tile does not). The player's body may stand on a closed tile beside a post; a click walk
  then starts from the open tile next to it (`TownSim.from`). A diagonal step goes where both tiles it passes between
  are open, or where a body (`BODY_RADIUS` 0.12, 0.22 before 2026-12-05; 0.04 to spare) fits all the way along the straight line between the
  two tiles' middles among the real colliders (`canStep` / `lineFits`, cached per tile): two trees standing corner to
  corner leave a way the keys could always take, and now the residents and a click walk take it too (until
  2026-11-21 they did not, which left pockets the body reached and a click never did: 10,19 in the park's lot left to
  nature, 0,27–0,28 behind the garden project). A walker's straight lines (`lineClear`) allow such a squeeze within
  one tile or one such diagonal step (`squeezeClear`); a click walk whose last tile has somebody standing on it ends
  beside them (it never pushed into them, and stood oscillating half a tile off).
- **Something built or bought where somebody stands** (`TownSim.makeRoom`): the player's body steps out to the
  nearest point it fits (`nearestFit`) and a click walk through it is planned again; a resident, the cat or a
  passer-by on a tile now closed steps to the nearest open tile and starts afresh. Seated people stay.
- **Checked** (`three/scene/colliders.test.ts`): for four states (the first day with every lot a site, with three
  sites, half built, everything built and bought) every solid model the scene builds has colliders whose box matches
  its footprint at body height (0.04 to 0.8 tile) within 0.26 tile, every collider has a model, and the loose things
  (lilies, balloons, the string lights, the pier and the projects over the water, ducks) have none; in those states
  and with every town project built, the path finder reaches from the start exactly the open tiles the body reaches
  (both ways: no pocket a click cannot get to, no tile a click is sent to that the body cannot reach), and what the body
  cannot reach is shut in by trees, a lot's nature or a project, never a street or the plaza; and keys held in 8 directions from every other plaza and path tile only ever stop with something touching
  the body. In headless Edge with the GPU (2026-11-21) the same key walk with real key events found no stop with
  nothing there (numbers in the handoff of that day). A dev-only overlay draws the colliders and the closed tiles
  over the 3D view (`window.__town3d.debugColliders(true)`).
- **People**: nobody slows the player by prediction or a waiting rule. They keep `MIN_GAP` 0.28 tile from everybody (0.4 before 2026-12-05)
  (never nearer than that, or than they already were); somebody met head on is walked round on the side the player
  already leans to (when there is room for the body there); somebody standing right in a narrow way, pushed into for
  `PUSH_ASIDE` 0.4 s, steps aside (`stepAside`). Residents and passers-by give way as before (Motion below).
- **Bodies sized for the avatars** (2026-12-05, owner: "hitbox vẫn lớn quá"): the walking bodies were sized for the
  round code body (its head 0.17 half wide), and an avatar 0.8 as tall (§23 "Size") is about 0.07 half wide at the
  shoulders and hanging arms (measured on the VRoid bases' bones at the stage's height). Now `BODY_RADIUS` 0.12 (was
  0.22), `MIN_GAP` / `PASS` 0.28 (0.4), the path finder's `PERSONAL` 0.35 (0.6), `TOO_CLOSE` 0.4 (0.55), `SPACE` 0.5
  (0.7), `LOOK` / `SIDE` / `END_ROOM` 0.6 / 0.25 / 0.33 (0.75 / 0.35 / 0.45), `TALK_GAP` 0.5 (1.05: about 1.3 m between
  two middles, a little over an arm's length), the staged pair outside 0.51 apart (`staging.ts SIDE_STEP`, the plaza
  pair), two overheard 0.55 (`listenSpots.ts APART`), a job's gathered two 0.56 and a crowd's ring 0.8
  (`engine3d.gather`), more people at a talk about half as far (`joinTalk`), and a walker's gap from a car
  `CAR_BODY_GAP` 0.45 (0.55). Not changed: the lots' room between their trees (`LOT_ROOM`, so the drawn lots are as
  they were), the path finder's `GRID_CLEAR` and `CLEARANCE` (more careful than the body), the cars' own stopping
  distances, the rooms' anchors. In the rain two umbrellas held side by side at talking distance touch. Seen only in
  pictures on the software renderer (`.assets-try/previews/hitbox-*.png`); the classic code body (Cài đặt → Thị trấn)
  is wider than the new body, so in that look two people pressed together or a body against a wall can overlap a little.
- **A click walk** keeps its A* path (`smoothPath`) and moves by the same rules (same start, same turning), steering for
  a point `CARROT` 0.45 tile on along the path, never faster than the body can turn onto a point close by (no circling
  it), and braking on the distance left so it stands exactly at the end (`PLAYER_ARRIVE` 0.14 s). A long one is run
  (`RUN_FAR`). Making no way for `STALL_REPATH` 0.3 s (somebody in a narrow way) it looks for another way or asks them
  to step aside, and after `SQUEEZE_AFTER` 1.5 s squeezes past.
- **"Đến ngay"** (owner, 2026-11-23): while a click walk has more than `HURRY_FROM` 6 tiles to go (kept until
  `HURRY_UNTIL` 1.5), the stage says so (`onFarWalk`) and the page puts "Đến ngay" at the foot of the stage in place of
  the main button. A click on it (`hurry`): a short dip to dark and the walk is over (`TownSim.finishWalk`: the
  player at its end facing the way they were going, what it was for done: an activity's panel, a lot's sheet). A talk
  walked to (staging): outside, the one talked to is put at their spot too; inside, the room comes at that same dark
  (no second dip). Checked in headless Edge only (a ground walk, a talk walked to the café; 1600×900 and 390×844).
- **E / Enter / Space** act on what is within reach of where the player stands now (`nearNow`): an activity's spot or a
  lot's gate within 0.8 tile, else the nearest resident within `TALK_REACH` 1.6 tiles. The main button shows the same
  once the player has stopped (no flicker while walking past people).
- Measured 2026-11-21 in headless Edge on the owner's laptop GPU (ANGLE / D3D11), real key presses and mouse moves over
  CDP, every frame recorded (rounds of 13 scenarios: a tap, a held key, from facing away, a diagonal, quick 90° changes,
  Shift, a house's corner, along its face, through people, a click walk taken over by a key, the mouse over the ground,
  a conversation by E and back), stage 1225 × 672 at 60 fps: a key down to over half the pace in 35–48 ms (105–114 ms
  from facing the other way: the half turn first), a key up to under a tenth of it in 48–63 ms walking (about 90 ms
  running); a 90° change moving the new way (within 30°) in 48–64 ms; the player at most 2.7% of the stage's width or
  height off the middle of what is free walking, 4.6% running; 0 camera moves while the player stood still with no
  input; the hovered square changed tile only where the pointer crossed a tile (0 flips back), never shown with a key
  held; a conversation's camera back on the player 0.5–0.6 s after Esc, at most 13 px of camera travel in one frame.
  On a 390 × 844 phone (stage 343 wide) walking keeps within 5.3%, but a run across the screen lags 9–14% of the
  narrow stage's width (about 32–47 px). Some rounds had single frames of 0.1–0.5 s (other work on the laptop; a quiet
  30 s walk had none), which delay a stop by that frame. Not watched by a person; the body leans briefly up to 55° off
  its way when it sidesteps a corner or squeezes past somebody.

**Where the player stood, after a reload** (2026-11-27; owner: "không lưu lại trạng thái nhân vật hả? sao cứ refresh
trang nó lại về trung tâm"). `features/town/townSpot.ts` keeps, per browser (`KEYS.townSpot`, device-local: never synced,
never in a backup; "Xóa dữ liệu" clears it; the admin sandbox has its own under its prefix), the map (town or Westbay),
the point, the way the player faced, and the camera's turn and zoom. It is written when the player has moved half a tile
or the camera turned or zoomed, at most every 2 s (a check every 0.5 s, no write a frame), at once on a new map and on
`pagehide` / a hidden page. Only a street spot is written: the stage's `streetSpot` (`engine3d.ts`) is null in a room
(the hideout and warehouse fifteen too), a staged talk, a scene's seat, a dip to dark or on the water, so the last spot
before it stays (a room's door, the pier before the boat); riding counts and the player comes back on foot (a firm's car
goes back to its place, one's own is called again with its button). A bare `#/town` (the menu, a reload) puts it back;
`?at=city` only says which map, so a reload in Westbay comes back to its spot there, and a bare `#/town` whose last spot
was in Westbay opens Westbay again (`TownRoute.tsx opensCity`, no bus ride; a bus ride up still arrives at the terminal,
since the town wrote its spot last); any other parameter (`?talk`, `?build`, `?activity`, `?listen`, `?from`, `?with`)
wins as before. Put back once the town is laid out (`TownStage3D`, after `setState`, before a staged talk, never again
for a remade engine), only when it is still good in the world as it is then: `engine/sim.ts spotFits` (on the map, on
the drawn land, the middle not inside anything solid, so never inside a house or a construction site put there since,
and room for a body within a tile, by the same `nearestFit` that steps people off something just built); else the usual
start. The suggested resident is still put by their door when the page opens. The flat list keeps nothing. Tests:
`townSpot.test.ts` (parse, the address, when to write), `engine/spot.test.ts` (in and off the map, the water, a house
and a site built since, the other map, `TownSim.restorePlayer` then walking on); `noStuck` green. Seen in pictures on the
software renderer (`.assets-try/previews/spot-*.png`): the town after a reload at a far spot, Westbay opened by a bare
`#/town` at its spot, a spot in the water back at the start. Not tried by hand: a reload inside a room, during a talk,
riding, or on the boat (only the rules above say what happens), a phone.

**No wedges in the woods** (2026-11-21, after a playtest got the player stuck for ten seconds between the trunks by the
hill and at the island's south edge). `engine/noWedge.test.ts` walks a body to every point of a quarter-tile lattice it
can reach from the start and holds the keys each way from every point near a tree: none may leave it stuck in four
directions or more (before the fix: one such point, 4.9, 40.9). That day's fix made a tree with another right beside
it block its WHOLE TILE (`forestColliders`); it is gone, see the next paragraph.

**Nothing unseen stops a walk** (2026-11-25; the owner, with two screenshots: "có nhiều chỗ nhìn thoáng mà đi vào lại
bị kẹt, rất nhiều chỗ như vậy"). Measured before: a key held straight at a tree with open ground behind it stood still
1,788 times in 8,086 (22%), at a boulder every time, and 140 spots in the woods let a body in and not out. Four causes,
each fixed (`engine/noStuck.test.ts` holds a key at every small thing from 8 sides, through `wayAlong` and through
`TownSim` itself, in a town of nature lots and in one with everything built; no spot shuts a body in; a body passes
between any two map trees):
- the forest blocks: a tree beside another shut its tile (0.8 × 0.8) with nothing to see, the stop half a tile from
  any trunk. Removed;
- a tree stopped a body 0.27–0.33 from its foot ("under the lowest branches"), which shut the gap between two trees
  on neighbouring tiles; from above the crowns hide where that is. `TREE_R` is the trunk now (0.13; a bush 0.3): a
  body walks under a crown and through a pine's low branches (the see-through dither shows it), never through wood;
  a bush's drawn lobes reached 0.4 to one side of its foot, so a body stood half inside the leaves: since 2026-12-05
  the shape is centred on its foot and brought inside the 0.3 (`nature.ts BUSH_FIT`, `nature.test.ts`; the scenery's
  bushes of `props3d.ts` drop their own offset). A grown-up avatar (0.62 of a tile) standing by a trunk still has its
  head in a round tree's crown (its lowest leaves about half a tile up × the tree's size, 0.44 round): by design, shown
  by the dither;
- a walk straight into a round thing stood still (a slide off a circle met head on only creeps; the sidestep reached
  0.4, a trunk needs 0.5). `wayRound` (sim.ts): what is in the way is rounded when it is small (`isWall`: not the
  water, the map's edge, a house, a site's fence, the pavilion, the bus shelter: there the walker stands), the way
  tried out step by step up to `ROUND_REACH` 1.6 to the side and 0.8 back, the side the thing does not lean to first.
  The walk keeps its side (`TownSim.roundSide`, `wayAlong`'s `prefer`) until it runs free: without that it changed its
  mind at every other step, and backing out of a hollow it went back in at the first open step. The feet go exactly
  along the tried way, the body looks half way (`halfWay`): a body that first turned onto it overshot and circled;
- gaps a finger narrower than a body (a bush and a stone 0.43 apart, a bench and a palm) looked open and were hollows.
  `lotNature` now leaves a body's room (0.52) between the things of a lot, or stands two right against each other
  (one clump); the palm by the promenade bench at (59, 75) is gone;
- **the banks** (found only after the owner played the fix above and came back angrier, with three screenshots by the
  lake: "tao có thấy cái gì cản đường đâu sao phải đi vòng qua mới được"). The water stopped a body at its TILES,
  and the bank is drawn along a rounded curve that runs up to `WATER_SLACK` 0.6 of a tile over them: of the drawn
  land within a tile of any water, 51% (119 tiles², round every lake and pond and along the whole coast) could be
  seen and not stepped on, some of it a full tile from the waterline. Now a body is stopped by the curve the terrain
  draws (`core/town/shore.ts`, moved from the scene; `map.ts` `shoreDistance`: the curve's signed distance on a 0.1
  lattice over the tiles near it, made tile by tile when first asked, because a walk asks thousands of times a
  frame and the exact curve made one test 13 times slower): `onLand` / `shoreStop` keep its middle `SHORE_STAND`
  0.1 from the waterline, feet at the water's edge. `solidsNear` still gives a water tile's box (`what` = `WATER`)
  for the path finder; `sim.ts` leaves those out. Residents keep to the tiles (they do not walk the bank), and a
  click on the bank walks to the nearest tile's middle, not onto the bank itself.
The first fix was pushed with the banks still shut: its tests only walked at THINGS, and the old "nothing invisible"
test walked only the plaza and the streets and counted a water tile within reach as "something there". Both now
walk the whole island, every third tile, 8 ways, in a first-day town and a full one: a stop must touch a collider,
the map's edge or the DRAWN waterline (`colliders.test.ts`), and every point of the bank must hold a body
(`noStuck.test.ts`). A sweep with the model-to-collider tolerance cut from 0.26 to 0.1 found no collider much
bigger than what is drawn (0.22 at most, a sign pole beside the bus shelter). Still not watched by a person and not
tried with real keys by the agent: the app's browser pane has no WebGL, so the 3D town does not run in it. Things
standing 0.2–0.45 from a house's wall (a planter, flowers by a door) still make a nook where a walker stands: it is
at a wall, and backs out.

**The hovered square** (`pick3d.ts` `stickyTile`, tested; `engine3d.ts setHover / refreshHover`). A white square on the
tile under the mouse, snapped to it (no easing between tiles), only over a walkable tile: over a person, a house or an
activity there is no square (they have their own highlight and name). It is picked again only when the pointer moves,
when the camera has moved the ground under a resting pointer, or every 0.25 s for somebody walking under it; a resting
pointer over a resting camera never changes it. It keeps its tile until the point under the pointer is `HOVER_STICK`
0.12 tile past the tile's edge (no flicker on a line between two tiles). It is hidden while the pointer is off the
canvas (or over the HUD, or turning the view), while a direction key is held and until the mouse moves again, and while
a conversation or a panel is open, and on the player's own tile. It floats `MARK_Y` 0.055 over the ground with a polygon offset (at 0.025 it
z-fought the plaza's slabs of then, and hid under the cobbles: the flicker the owner saw; both are painted on the ground
since §57), and so does the goal ring.

**Lots on offer** (`lotsOnOffer` in `shellModel.ts`, tested): only the next `LOTS_ON_OFFER` (3) lots the learner can
work toward stand in the world as construction sites (fence, cones, wooden frame, planks: `buildSite`) with their
price over them (the gate in the fence is shut: two striped bars and a small white sign across it, since 2026-11-21;
the whole site is solid, as its colliders always said: nobody walks in, the build happens from the gate outside): the cheapest ones not built yet, ties in the listed order. Building one brings the next one up.
Every other lot is a corner of nature (a tree or two and a stone: `lotNature` in `core/town/colliders.ts`, the same
every time): no fence, no price, nothing to click or hover (`pickAt` skips it, and the "Xây" prompt at its gate does not
come up). Only its trees and stone block the way (Moving about). The build panel still lists every lot, so any lot can be built in
any order; the hidden keyboard list keeps one button per lot too.

**The countryside** (2026-11-22; `data/townWorld.ts`). Once the camera moved out (a grown-up a ninth of the stage
high) the owner found the 44 × 44 town "nhỏ nhỏ", the town itself too small, not the map's frame. The island grew to
72 × 72 tiles: the town keeps its 44 × 44 tiles in the middle, every coordinate of it moved by (16, 12) (x + 16,
y + 12: the fountain 21,21 → 37,33, the start 22,23 → 38,35), and a ring of open land goes round it. No new
buildings, nobody new lives there; the ring is for walking and looking:
- **Rừng thông** (the far corner, x 0..32 × y 0..26): a dense pine wood with a forest trail from the woods' path up
  to a bigger hill (9,11: radius 6.5, 1.9 high) with a lookout of two benches, like the old hill's; trees thin out on
  its slopes.
- **Cánh đồng** (y 0..11 to the right, and down the right edge to y 23): the farm lane goes on north off the island;
  a field track runs west from it through the fields to the forest and the big hill, and east to the country road;
  six fields of the town's own (always in leaf, the farm prop without the activity), a second barn with its well,
  hay bales, a fence between a field and the road.
- **Hồ lớn** (x 0..15 below the forest): a big lake; the old lake path goes on down its east shore (the lake road,
  x 15) to the residential lane, and a shore walk leaves the island west along its north side; benches over the
  water, two anglers' spots, ducks.
- **Đồi cỏ** (y 56..71): grassy meadows with two low hills (one with a bench on top) and a lotus pond with ducks; the
  hills' lane runs from the residential lane past the pond to the main road, and a footpath leaves the island south.
- **Đường quê** (x 60..71): the country road from the fields down to the main road (which goes on east off the
  island), the orchard track from the east lane, two rows of fruit trees with a fruit stall under them, and a rest
  stop (bench, lantern, signpost) where the country road meets the main road.

The lanes make one loop round the town (forest trail → field track → country road → main road → hills' lane → lake
road), each tied into the old streets where those left the 44-tile island. Everyday life uses it (WORLD_LIFE): the
ways out (`ends`) are now at the new edge (the main road east, the farm lane north, the shore walk west, the footpath
south), and passers-by walk past ten more spots in the countryside, so they spend part of their walk out there; seats
on the new benches, five more chat spots, people tending the fields, two anglers at the big lake, a customer at the
fruit stall. The map's district labels (`WORLD_DISTRICTS`, 15 now) and the travel menu name the new parts; the map
draws every hill (`drawMap.ts`, it drew only one). The lots, places, rooms, staging, activities, links (`?talk=`,
`?build=`, `?activity=`) and what is stored are unchanged: nothing stored holds a coordinate (`town-progress` keeps
ids; the player's last tile lives only in the page's memory), the town projects' spots (`extraDecor.ts`) moved with the
town, and the plaza pair of `staging.ts` is measured from the plaza's centre.

What it costs: the trees and grass tufts are instanced per 12 × 12 tiles of the map (`nature.ts CELL`; one mesh per
kind for the whole map until then), so the camera and the shadow pass skip the cells they do not see: walking, the
triangles went down (0.26–0.41 M, from 0.43–0.57 M on the 44-tile island, where every tree was drawn every frame),
draw calls 59–101. The ground keeps each vertex's height and grass colour once (`terrain.ts`; the hills' fine cells
asked for each height up to five times, and the four hills took 170 ms of the first long task without it); the
ground of the bigger island still takes about 2.5 times as long to make (84–97 ms against 33–42 ms in Node), but a
reload's longest task in the production build is 125–130 ms. The overview shows the whole island: 544–548 draw calls,
1.56–1.59 M triangles, still 60 fps on the owner's laptop GPU.

Checked only in headless Edge on the owner's laptop GPU (ANGLE / D3D11, RTX 3060 Laptop) with a fresh town: the
player put at seven spots (the plaza, the big hill, the fields, the big lake, the pond, the country road, the old
woods) and the overview, 1600 × 900 and 390 × 844 (2× pixel ratio), day and night: 60 fps everywhere, the engine's
own work 1.4–2.8 ms, no console errors; a few screenshots of the new parts and of the map. Tests check the ground
(three bodies of water, every hill walkable and never steeper than about 32°, no pocket a walk from the start cannot
reach, everything on its own tile), the colliders against the models, and the path finder against the body. Not
checked: by a person, walking the lanes by hand, on a real phone or a weak laptop, a rich town in the countryside,
whether the open meadows and fields read as calm or as empty, and whether passers-by spending part of their walk
in the countryside leaves the town feeling emptier.

**The coast and the mountains** (2026-11-24; `data/townWorld.ts`, `three/scene/backdrop.ts`, `three/scene/range.ts`).
The owner: "được thì mở rộng bản đồ đi, có biển/núi non này nọ cũng được". The island grew again, from 72 × 72 to 84 × 84
tiles, but only on its two near sides (x and y 72..83): nothing moved, so every coordinate, test and stored thing of
before stays as it was. The new band is a coast: grass, then dunes with palms ('p', a palm on sand), a sandy beach (':'
sand, walkable like grass), then the sea ('~' tiles at the map's edge). Its parts:
- **Bãi biển** (y 72..83): the footpath goes on down from the hills' lane to a beach promenade (y 74) that runs from the
  island's west edge (a coast road out into the mountains' foot) east to the cape; beach huts in the dunes, umbrellas
  with loungers on the sand, benches looking out to sea, a lantern and a signpost where the footpath comes down.
- **Bến cảng** (x 72..83): the main road goes on east past the old bus stop to a little quay (x 78..80, y 50..54) with a
  fish stall and two lanterns, and a wooden jetty out over the sea (walkable planks + Câu cá, 2026-12-12) with boats bobbing round it; a coast lane
  (x 74) joins it to the promenade, a lane from the east lane's bend (y 30) to the east beach.
- **Mũi hải đăng** (the near corner): a rocky cape on a low knoll with the lighthouse (its lamp lit at night), a bench,
  a few rocks.
- **Round the island, seen only** (`backdrop.ts`): the sea out to the horizon (a floor that gets deeper and darker under
  the town's own water material, in fine cells near the island and four wide planes beyond), and a range of mountains
  behind the two far sides (x < 0 and y < 0): foothills, pine forest, grey rock, snow above about 10, peaks up to about 17,
  down to the coast at both near ends; two passes where the farm lane (north) and the shore walk (west) leave the map,
  and the falls that come over a cliff at row 41 into a ravine and on by a short stream (x 0..2, y 40..41) into the big
  lake. `mountainHeight` (`range.ts`, pure) is shared by the 3D range and the map.

Everyday life uses the coast: the ways in and out (`ends`) are the harbour (by boat), the two passes and the coast road;
passers-by walk past six more spots there; benches, three chat spots, an angler where the jetty starts, a customer at the
fish stall. Three more districts (18): Bãi biển, Bến cảng, Mũi hải đăng (English in `i18n/en/town/data-world.ts`).

How it was made safe: the shore curve is made from the map's water plus the sea out past the near edges
(`shore.ts seaShore`, `TownWorld.coast`), so the coast's curve never pinches against the map's edge; spits, one-tile
strips and the cape's tip were trimmed until a body standing against the water always stands on the drawn land (the
shore test); no grassy rim along the sea (the island's earth rim is drawn only along land); open sea far from any shore
is one cell a tile. The sand, the palms, the new scenery (lighthouse, hut, umbrella, boulder, boat, jetty), the sea and
the mountains (cells of colour by height and little snow-capped peaks on the full map) are on the map too
(`drawMap.ts`); the earth cliff under the map's island is gone on a world with a coast.

What it costs: walking, 59–111 draw calls and 0.31–0.51 M triangles (the same as before; the range is one mesh of about
20,000 triangles, the sea a few hundred); the overview of everything 738–756 calls and 1.9–2.1 M triangles; 60 fps in
every view at 1600 × 900 and 412 × 892 (2× pixel ratio), day and night, on the owner's laptop GPU in headless Edge. The
ground takes longer to make (about 150 ms warm in Node against 84–97 ms before); the backdrop (50–75 ms) is made in an
idle moment after the town's first frame and its shaders compiled in the background before it is shown, so it is not in
the long task that brings the town up. A reload's longest task in the production build measured 305–369 ms, against
264–377 ms for the build of `main` before the coast on the same machine the same hour (the machine was slower that day
than when 125–130 ms was measured; the numbers are noisy). Not checked: by a person, on a real phone (the owner's
OnePlus), the falls and the lighthouse's lamp moving, whether the mountains read well from the town (from the usual
camera they show only near the far edges and in the overview), the palms and models close up by a person's eye.

**Toàn màn hình.** On a phone (`(max-width: 720px) and (pointer: coarse)`) the town opens in full screen: the owner,
2026-11-24, on a OnePlus: "giao diện điện thoại của game thị trấn lỏ vậy, có cách nào bật full màn hình không?" (the
app bar, the page title and the tab bar took a third of the screen). The browser allows its real full screen only from a
tap, so the overlay comes first and the first tap on the town asks for it (`useFullStage`); "Thu nhỏ" leaves both, and
the choice holds for the session. Checked in headless Edge at 412 × 892 (the overlay at once; headless refuses the
Fullscreen API itself, so the real full screen was not seen). An installed app (Chrome ⋮ → "Thêm vào màn hình chính",
`display: standalone`) has no address bar either. The last HUD button (Maximize2 / Minimize2, "Toàn màn hình" /
"Thu nhỏ") puts the stage over the whole window: the Fullscreen API on the stage's own box when the browser has it (it hides the browser's bars), and
always a fixed overlay through CSS (`.town-stage.is-full`; the page under it does not scroll), which is all an
iPhone gets. The HUD, the conversation, the build panel and the popover of "Việc hôm nay" are all inside the stage,
so they work there. Esc never leaves (owner, 2026-11-26: "esc là để tắt các action, còn muốn tắt full màn hình thì
nhấn f11"): it closes a talk or a panel only; F11 or the button leaves. In the browser's real full screen Esc is held
for the page with the Keyboard Lock API (`navigator.keyboard.lock(['Escape'])`, Chrome and Edge; holding Esc still
leaves, as the browser says). If the lock is missing or refused, real full screen is dropped at once and the overlay stays, so Esc cannot shrink the town (owner, 2026-12-12: "sao bấm esc lại bị thu nhỏ"). The browser leaving real full screen no longer clears the overlay; F11 and the button do. The next tap asks for real full screen again. Checked in headless Edge
with the overlay only (it refuses the real full screen): Esc closed the people sheet and stayed, F11 left. The real
full screen with the lock was not tried. Clicking the button used to leave the keyboard on it, so Space pressed it again and left full screen (owner, 2026-12-12); the keyboard now goes to the canvas, unless a field or an open panel has it. While full screen is on,
everything outside the stage (nav, page header, "Thị trấn này để làm gì?", the skip link) is `inert`
(`inertOutside.ts`, tested), so Tab and a screen reader's cursor stay in the town; focus moves to the canvas when it
was outside. The overlay keeps its HUD, prompt, panels and toast clear of a phone's notch, status bar and home
indicator (`env(safe-area-inset-*)`). The choice is kept for the session only.

**Loading.** The town is made behind the loading card in short slices, one per frame (2026-11-21, after a playtest
measured a 1.9 s long task on the first visit and 0.9 s on a reload): the island and its nature in the frame after the
stage mounts, what is built in the next (`TownStage3D`), then the people a few a frame, then every shader compiled
in the background (`compileAsync`: the driver's parallel compile, nothing waits on a program's link), then each
material drawn once into one pixel a few at a time (`firstDraws`: ANGLE still finishes a program on its first draw,
and the shadow pass has programs of its own), and only then the first frame (`engine3d.ts boot`). The rooms' shaders
(the café's room, `warmRooms`) and the conversation portraits (`portraitWarm.ts`, after `warmPortraitShaders`)
follow in idle time once the town shows. Measured on the production build in headless Edge (owner's laptop GPU): the
longest task after the loading card was 898 ms on a first visit and 350 ms after it (before), 142 ms and 146 ms on a
reload (after). Until its first frame is on the screen the stage shows one calm pill, "Đang dựng thị trấn…", and the town is on hold: no keys
or clicks, the hidden action list disabled, the HUD's "Xây" and "Chơi" waiting, and a conversation, build panel or
activity asked for by a link (`?talk=`, `?build=`, `?activity=`) opens only once the town is drawn
(`TownStageProps.onReady`). There is nothing to download: three.js is one script of the town page (below,
"Performance and size").

**Without 3D** (`TownStage3D` with `flat`, `three/webgl.ts`). The 3D town needs WebGL 2. With a real graphics card it is
drawn as always. With WebGL 2 only through a software renderer (SwiftShader, llvmpipe, Microsoft Basic Render: the CPU
draws) the page starts as the list and offers "Vẫn thử vẽ 3D" (§40); some browsers or locked-down machines have no WebGL
at all, and there the list is all there is. There the page keeps everything that does not need the world instead of a
second, flat renderer: a calm note in the stage ("Máy này chưa vẽ được thị trấn 3D" and why, and that talking,
episodes, building and the games all work) and the residents as a list (portrait, name, where they live, the episode
waiting; the suggested one first). The day's "Nhờ việc", elsewhere a quest card, is a row of "Việc hôm nay". A row opens the conversation or episode at once (nothing walks: `walkTo` says there
is no way, so the page goes straight on); the HUD's "Chơi" opens every activity, "Xây" the build panel; the main
button still offers "Tới gặp Leo · Tập 1". Leo's welcome bubble (about walking up to people) is not shown. Portraits,
thumbnails and loot pictures still draw where WebGL exists at all (they are small, one offscreen renderer); with no
WebGL a portrait shows the first letter of the name and a thumbnail stays empty (the name is written beside it). The
same page shows when the 3D town fails after all (no context, or a lost one that does not come back in 3 s:
`onFail`). Checked with Edge's GPU turned off (`--disable-gpu`) and with `?r=flat`.

**Life** (2026-11-20, after the owner found the town "điều hiu": too few people, stiff, nothing going on). Everyday life
runs by the learner's own clock (`engine/life.ts`, tested in `life.test.ts`; the sim's `life` option, on in the
engine and off in the older sim tests):
- **Everybody lives in town from the first day.** The thirteen residents are all there; whoever's place is not built yet
  lodges at the boarding house ("nhà trọ": `inn` in `WORLD_PROPS`), and their home is a spot in its
  yard. Their tag says "Grace · ở nhà trọ" and shows only under the pointer, beside the player or when the main
  button suggests them. **They talk like anybody** (since 2026-11-20): walked up to (a click, E), the main button
  offers "Bắt chuyện với Grace · Tập 1"; their quick chats and episode 1 happen in the boarding house's common room (`INN_SETTING`) or, for a few episode 1s, on the plaza (`lodgerSetting`, §9), and the two walk there first ("Staging" below); `suggestedPlace`
  may send the learner to them. Building stays in the build panel and the HUD's "Xây" (and the hidden action list has
  both buttons for a lodger). What building adds: §3. Building their place = they move in: as the house pops up they
  step out of its new door with a heart (`moveIn`) and walk to their spot, their home from then on.
- **The day** (`dayPart` of the local time): night (0–6 h), morning (6–9), work (9–12), noon (12–14), afternoon
  (14–17:30), evening (17:30–21:30), late (21:30–24). Each part weighs what residents feel like doing
  (`DAY_WEIGHTS`; somebody sits on a bench in the morning and the working hours too since 2026-11-21), each resident
  has a liking that counts three times (`likingOf`): standing about by their door
  ('home'), going indoors ('inside': hidden behind a lit window, not in anybody's way, not clickable; most of them at
  night and late), sitting on a bench or the café's stool ('sit'), chatting in pairs ('chat'), watering the planters,
  the flowers or the farm ('tend'), fishing at the pond ('fish'), reading the notice board ('read'), the market
  stalls ('shop'), a jog round the plaza (mornings only), a short stroll. An activity lasts 6–90 s
  (`activitySeconds`), then they choose again. The resident the main button suggests never goes indoors (they must
  be found), and one indoors steps out of their door when walked up to.
- **Where** (`WORLD_LIFE` in `townWorld.ts`): seats (two per bench, the café's stool, the benches the learner buys
  once bought), chat spots (two tiles side by side on the screen, facing each other and the viewer), places to stand
  for each activity with the way to face, the jog loop, the streets' ends and points the passers-by walk past, the
  boarding house's door and yard. Each seat or spot is held by one resident at a time; nobody plans a spot within
  1.6 tiles of the player (2.6 when the page opens).
- **How it shows:** the town is already alive when the page opens (everybody placed at their first activity at once:
  `seedLife`); seated people sit (the `sit` action of the animation brain, at the seat's height), a chat shows small
  "…" bubbles over whoever speaks and the `talk` action, anglers hold a rod, gardeners a watering can, readers a book
  (`chars/props.ts`); a resident standing about waves once when the player comes close (at most every 30–60 s each).
  Everything else (collisions, giving way, turning) is the motion below.
- **Passers-by** (`Folk`): up to five townsfolk without a name and two children, each with a seeded look of their own
  (`passerLook`: skin, hair style and colour, clothes; children 0.75 the size). They come in at a street's end, walk
  past a point or two (children round the plaza) and leave by another end; how many by the part of the day
  (`folkCount`: none at night, five at noon; children in the day and early evening). They cannot be clicked and have
  no tag.
- **More things in town** (always there, from `WORLD_PROPS` and `WORLD_SCENERY`): the boarding house, the egg kiosk on
  the plaza, a market row, the pier, the farm field with a barn, the notice board, benches, lanterns, a planter, a
  signpost, fences, hedges, rocks, a hill with a viewpoint, ducks on the lake. The lanterns, the market and the kiosk
  light their corner at night.
- **The hill** (the woods, `groundHeight` in `data/townWorld.ts`, tested; raised in 3D since 2026-11-21, flat
  before): a smooth bump 1.6 high with a level top 1.25 tiles round its middle (the viewpoint's two benches stand
  level) falling to 0 at 5.5 tiles, never steeper than about 32°. Its grass and path tiles lie on the height field in
  finer cells with the field's own normals and a little lighter grass up top (`terrain.ts`, `Merge.quadField`); the
  path's stones lie on it (painted, §57); trees, grass, the benches, the signpost, a lot's stone and the fireflies stand on it
  (`TownScene.lift`); people, the cat and the pet walk on it (their feet at the ground's height), the goal ring and the
  hovered square lie along the slope (`onGround`), the camera follows the player's height, a talk framed there
  includes it, and the point under the pointer is found on the raised ground (`pick3d.ts rayGround`: marched along
  the ray, then halved; tested). Walking, the colliders and the path finder ignore it (a slope blocks nothing).
- **Town projects** (decorations built together over days, their rules with the game data): `StageState.extraDecor`
  lists their ids (the page passes `useTownGame().decorations`); the stage builds each id `engine/extraDecor.ts`
  (`EXTRA_DECOR`, tested) places and skips the others (§10 "The extras in 3D").
- **The player's look** (`StageState.look`: `PlayerLook` of `engine/sim.ts`, `{ hat?, outfit?, pet? }`, loot ids
  from `useTownGame().look`): the hat sits on the head bone (it nods and walks with him), the outfit colours his top,
  and the pet follows `PET_BEHIND` (0.85) tiles back along the player's own trail at its own pace.

**Activities in the world** (2026-11-21). The HUD's menu and the map send the player to an activity's spot through
the dark when it is further than `WARP_FAR` (the far talks' rule; the farm and the egg kiosk were 11 s walks), and
the panel opens on arrival. Fishing is seen in the world (`scene/fishShow.ts`, driven by the panel's phases through
`activities/stageLink.ts` → `TownStageHandle.fishing`): from the quay the player walks out to the end of the pier and faces the
water with the rod; already out on the planks they fish where they stand (owner 2026-12-12: the panel used to yank them back to the quay and walk the pier again). A cast puts a float on the water with the line running to it, a bite makes it jerk under with
rings of ripples, a catch pulls a fish in its tier's colours out of the water up to the player (who cheers), an escape
leaves a splash; closing the panel walks them back. The farm field draws the learner's review cards
(`core/town/farm.ts fieldLook`, the same field the panel reads, `StageState.farm`): seedlings, leafy growing plants,
ripe ones with fruit, wilting yellow-brown ones, bare soil; the player stands at an open gate in its fence. No
decoration stands at an activity's spot, before a door or where it would close a way (`townWorld.test.ts`: the lamp
by the egg kiosk moved to the east lane, a flower bed off the school's path).

**Activities.** Five spots (`WORLD_ACTIVITIES`, ids = `ActivityId` of `activities/types.ts`): `fish` the pier (stand
on its shore end, look over the water), `farm` the farm field, `eggs` the egg kiosk, `wardrobe` the boarding house's
door, `album` the notice board. Clicking the thing (`pick3d.ts` Hit 'activity'), the HUD's "Chơi" menu (walk there,
then open) or E at the spot (Near 'activity'; the main button then names it) opens `PANELS[id]` in `ActivityHost`:
the build panel's frame (side sheet ≥ 720 px, bottom sheet below), its name as title, ✕ and Esc to close (Esc heard
on the window while a sheet is open, `panelKeys.ts`: a button that re-renders or goes away under the click no longer
leaves the keyboard on the page's body, where Esc did nothing; the keyboard is put back into the sheet; a field the screen itself puts the
cursor in, marked `data-esc-leaves`, closes too: at once when empty, else the first Esc only leaves the field), focus into
it and back to the canvas (or to "Chơi" when opened from there), the camera centred in what it leaves, the stage's
input paused, the town living on. A panel gets `onClose`, `sound` and `onReward({ label, xu })`: a toast, and with xu
"+N" over the player, coins flying to the xu counter and the coin sound (the store pays; this is only the show).

**People** (`three/chars/`). Every person is one skinned, toon-shaded body built in code (body, clothes, hair, extras
such as glasses, an apron, a cap; 2 draw calls, 3–4 with a hat and a held prop), with a face from one shared atlas
that blinks and changes expression (happy after a right answer). The cast (`castLook`): the player and the thirteen
residents, each recognisable at a glance (the player: fair hair, a T-shirt and jeans; a woman's character wears dungarees: never a man, owner 2026-11-25). The animation brain
(`chars/anim.ts`, tested in node) builds every pose from layers that ease in and out, so nothing pops: idle life
(breathing, weight shift, looking about), the walk or run, one activity at a time (sit, talk, drink, water, fish,
read), one-shots on top (wave, nod, head shake, cheer: the nod bows and the shake turns the whole upper body, so they
read at the town's zoom), the head's look-at, an eased turn with a lean into it, hair on springs. The fishing rod is
long and dark enough to read against the water (0.9 design units, a thicker line and bobber), and an angler stands
turned up to half a radian toward side-on to the viewer.

**Drawn portraits** (2026-11-24). The owner found the 3D people "lỏ" next to anime portraits and asked for avatars
worth dating; an attempt to make the 3D people anime in code (anime eyes, locks of hair, line art) came out worse than
the cute original and was put back the same day (the owner: "nhân vật lúc đầu còn dễ thương hơn"). What stayed:
- the residents' avatars can be drawn pictures, ONE per resident since 2026-11-25 (owner: separate files per face
  were getting "rối"): nine faces in a 3 × 3 grid. The owner makes it in a free AI chat (Gemini or ChatGPT) from
  `docs/portraits/<name>.md` (one ready text per resident, the grid's order and "the whole head inside every panel":
  the owner's first grid had Zoe's bun cut off; `docs/portrait-prompts.md` is the shared version), drops it in
  `portraits-src/` (not in git) as `<name>.png` and runs `npm run portraits` (`scripts/portraits.mjs`: headless Edge
  finds the white gutters, with or without a white margin round the outside: white-ish lines first, the corner's
  colour only when the corner is a pale margin, three spans of 25–40% each, else no grid; Zoe's first cut, with a
  pink corner taken for the gutter, was tight round the people), cuts the nine panels a little inside, keeps each
  cell's top, and writes
  `public/portraits/<placeId>.webp`, the nine cells side by side with no gutters, 384 px each, plus
  `src/features/town/portraitFiles.ts`: a hash and the moods drawn; a cell of one flat colour counts as not drawn).
  `<name>-luoi.png` = a grid for sure (equal thirds when no gutters are found); `<name>-cuoi.png` etc. = one face put
  in its cell over the picture as it is. `Portrait` (`art.tsx`, `portraitSheet.ts` picks the cell) loads the one
  picture three times the frame's size and moves it so the mood's cell fills the frame: a new face only moves it,
  nothing loads. A round frame (most of them) would cut a square picture's corners, and the AI draws a ponytail or a
  bun close to the panel's top (the owner saw Emma's cut, then rejected a smaller face with a band of space above
  it): it shows the cell at full size, moved down by the resident's own `lift` (the script measures how far the head
  of their first face needs to be inside the circle, counting only what is 40+ away from the background and not the
  outer 6% each side: a background darkening toward the panel's border once read as hair and gave Tom 15%; now
  0–4.7%) with the gap above in the cell's measured background colour (`bg`). A square card shows the whole cell; a
  small one scales in 1.2 on the face, its top kept. With no picture, or one that does not load, the 3D portrait as
  before. The player's own character always uses the 3D portrait. Drawn by the owner in Gemini on 2026-11-25: all 13
  residents as full grids of nine with the new prompt (13 sheets, 1.48 MB in all; the source PNGs stay in
  `portraits-src/`, not in git). Checked as cut sheets and as round portraits in the dev server; nobody has played
  through every mood in the game yet;
- moods of a drawn portrait (`PortraitMood`, `portraitSheet.ts`, the grid's cells in this order): neutral while
  listening, happy after a right answer, sad after a wrong one, 'love' (shy, blushing: a talk or an episode that won
  friendship, a gift they love, a warm answer on a date, a confession), 'surprised' (a proposal), 'moved' (happy tears:
  a yes, the wedding), 'pout' (a gift they dislike, a clumsy answer, a wrong tray at the café), 'thinking' (a witness
  in a case while they tell it) and 'worried' (a café customer in the last third of their patience; the witness whose
  words a wrong answer missed, until heard again). A café customer who waited too long looks sad. A mood without its
  cell falls back (`MOOD_FALLBACK`: moved → love → happy → neutral, pout → sad → neutral, worried → sad → neutral,
  thinking → neutral…). A courtship scene shows the one courted at its top, kept
  in view while the lines grow, their face set by the scene and then by the answer picked (`LovePanel` openingMood /
  pickedMood);
- **faces by the line** (2026-12-06, owner: Lily "chỉ có 9 vẻ mặt", galgame style): 27 faces
  (`core/town/faceMood.ts`; sheet 1 = the nine above, sheets 2–3 = laugh, tease, flustered, cry, angry, scared,
  excited, determined, relieved / gentle, wistful, sleepy, proud, serious, confused, sorry, nervous, hurt). A heroine
  may have more sheets of nine (`lily-2.png`, `lily-3.png`: docs/portraits/lily-2.md, lily-3.md); the script stacks them
  in one taller picture (`rows` in portraitFiles.ts) and brings every face to the first sheet's place, size and
  background (`alignCells`, `matchScale`, `shiftBackground`; one sheet is left exactly as cut). Every new face falls
  back to one of sheet 1 (`MOOD_FALLBACK`). A spoken line may carry `mood` (story episodes, quick chats, street
  talks, romance scenes, drama, listen and city scenes): the portrait shows it while the line is on screen, kept over
  narration and other people's lines until the speaker's next line (`lineFace`); an answer's reaction still wins
  after the answer. The same face goes on the resident in the 3D world while the conversation's portrait is shown
  (`Portrait world`, `engine/talkFace.ts`, read each frame in `chars/person.ts`), and the 3D portraits draw every face
  (`chars/feelFace.ts`: a VRoid expression-preset mix, the code body's eyes and mouth). The mood names and when to use
  each: docs/portrait-prompts.md "Vẻ mặt theo câu thoại". Nobody has seen these faces in play yet; Lily's sheets 2–3
  are not drawn (tried on synthetic sheets made from her sheet 1);
- **outfits** (2026-12-06, galgame sprites): `core/town/outfit.ts` everyday / work / run / date / home / wedding. Each
  outfit but everyday is one sheet of the nine base faces (`lily-work.png` … → `public/portraits/park-<outfit>.webp`,
  `outfits` in portraitFiles.ts), aligned with all her other faces. A line may name `outfit` (held to the end of the
  scene); else the step decides (`stepOutfit`: wedding → wedding, a date / the proposal / an anniversary → date, married
  life's daily talk, a child's play, a baby → home); an outfit not drawn shows the everyday picture; in an outfit, a
  face of sheets 2–3 falls back to its nearest base face in that outfit (`sheetCell`). The 3D people keep their clothes.
  Each sheet may also be drawn facing the viewer (`pose: 'front'`, `<name>-1.1.png` → `park-front.webp`,
  `park-<outfit>-front.webp`); romance steps face the learner (`stepPose`), the rest stays three-quarter; a pose not
  drawn shows the other. Lily's 14 sheets (owner, 2026-12-06) are in: everyday 27 faces both ways, work (front only),
  run (side only), date (the lilac sweater), home (the sunflower dress), wedding; an outfit's size is matched face
  against the same face of the first sheet of its pose (`matchScale`, up to ±25%);
- "Hẹn hò & gia đình" lists the five one can court as picture cards (two a row), a resident's page there opens with a
  132 px picture, the creator's preview is up to 240 px, a conversation's picture 108 px on a wide screen (60 on a
  phone);
- a model put in the studio only to compile the portrait shaders is never in a picture (`userData.warmOnly`,
  `offscreen.ts paint`): on a phone it stood in front of the first portraits drawn;
- `three/chars` is its own chunk (`town-people`, about 80 kB, loaded with the town page), so TownPage stays under the
  500 kB warning (491 kB with the other sessions' work in the tree).

**Planted feet** (rebuilt 2026-11-21 after a frame-by-frame critique measured the feet skating at 0.55–0.61 of the
body's speed; since "The cosy gait" below, planted only while the leg reaches: a stroll, not a brisk walk): the person is told where the body stands each frame (`Animator.placeAt`); a foot on the ground stays
where it landed in the world, the other swings on an arc (heel up early, then reaching forward) to where it will land
(under its hip, half the stance ahead of where the body will be then), and a two-bone IK (thigh, knee; the soles kept
level, a soft limit near straight so the knee never snaps, a fold limit so it never flips) bends the legs to reach
them, the hips coming down just as far as the legs need. The cycle runs on the ground actually covered and the cadence
follows from the step (`stepLength`, below). The pelvis turns with the forward leg, the arms swing against it (less at
a quick cadence), the body rises over the standing leg.
Setting off, the foot further back lifts first (a shorter first step); stopping, a foot in the air finishes its swing
under the hip; standing, a foot out of place (a turn on the spot) steps back under its hip, one foot at a time
(`SETTLE_STEP` 0.17 s); hopping onto a seat or off it, the feet go with the body. Feet lift about 6% of the height
(3.4% before). Measured in headless Edge with the critique's scripts (2026-11-21): stance-foot speed ÷ body speed 0
(median and p90) for every walker in 20 s of town life, against 0.57 / 1.87 before; the run's p90 reads 1.0 only
because in its moment in the air neither ankle is on the ground.

**A calm gait** (2026-11-21, replaced the same evening by "The cosy gait" below; after the owner twice called the motion jerky: with planted feet on legs a fifth of the
height, a stroll came out at 6.5 quick steps a second, the player's walk at 9, the run at 10, a scurry). Three levers
together:
- longer legs: `LEG_GROW` 0.06 design units (thigh 0.12, shin 0.105; 0.095 / 0.07 before), the thigh pivot at 26% of
  the height (21.7% before). Everything above the legs is modelled as before and raised by `LEG_GROW` as it is built
  (`GeoBuilder.lift`); the head kept its size, so an adult is about 0.79 tiles tall (0.75), the head about 42% of the
  height (45%). Portraits keep their framing (their camera rises with the head);
- longer steps (`stepLength`: 0.21 design units at a stroll, 0.29 at the player's walk, 0.44 running; walk duty 0.52)
  with the pelvis turning into them (0.3 rad, 0.2 before), the hips dipping at the double support (the IK's drop, at
  most 0.1, rising again at up to 0.9 a second) and swaying a little more: a light bounce, about 2.5% of the height
  strolling and 5% at the player's walk. The leg's soft limit near straight is 99.6% of its reach (at 97.5% the knee
  stayed bent 28° even at mid-stance, a crouched walk; now about 12°);
- calmer paces (Motion below): residents 0.7 tiles/s, children 0.75, the cat 0.65; the player 1.05 walking and 2.1
  running until the same day's control pass ("Moving about"), which made it 1.6 and 2.8 (responsiveness first: their
  cadence went up again).

Measured in headless Edge with the critique's scripts (2026-11-21; cadence from the animator's phase over the steady
part of each walk): residents 4.1–4.6 steps a second (6.1–7.3 before), children 5.0 (8.8), the player's walk 4.9 (9.1,
clicks and keys alike), the run 6.4 (10.3); stance-foot speed ÷ body speed still 0 at the median for every walker, the
run's p90 1.0 only in its moment in the air; feet lift about 7% of the height walking, 6% running. The cost is time:
the plaza to the farthest tile (36 tiles of path) takes 18 s by a click (mostly a run; 14 s before) and 34 s with the
keys (24 s; Shift runs). At the player's paces of the control pass (1.6 / 2.8, "Moving about") it is about 23 s with
the keys and 14 s by a click, and the player's cadence went up to about 6.7 steps a second walking and 7.8 running
(median, measured the same way). Seen only as filmstrips, never watched by a person; the knee of the swinging leg still
folds fast in the first step of a run (up to about 60 rad/s for a frame or two).

**The cosy gait** (2026-11-21, evening; `chars/anim.ts`, tested): the owner found the planted "realistic" walk stiff
("cứng quá, nhất là di chuyển") and pointed at Cozyverse Town. That town is behind a sign-in (its login page is all a
visitor sees, and its client code is not public), so nothing of it was watched or read: the style below follows the
brief (bouncy, waddling, leaning, eased) and was judged on our own filmstrips, before against after. What changed:
- **cadence**: steps are longer than these short legs reach, about 3.6 steps a second strolling (4.4 before), 5.2 at the
  player's walk of 1.6 tiles/s (6.4), 6.0 running at 2.8 (8.0), children 4.4 (4.8); `stepLength` walk 0.0915 + 0.1575 ×
  pace (design units/s), run 0.118 + 0.135 × pace; duty 0.5 walking, 0.34 running; the run blend from 1.9 to 2.5
  tiles/s (a jog runs anyway), so the player's walk is a walk;
- **feet**: a foot lands at most `REACH_FWD` 0.12 ahead of the hip and stays planted while the leg reaches; a longer
  step makes the standing foot glide on at an even share of the body's pace (`slip`, at most 0.6: 0 strolling, about
  0.2 at 1.05 tiles/s, 0.42 at the player's walk and run), never backward (no moonwalk), and a foot left more than
  `REACH_BACK` 0.13 behind is pulled along. The cycle still runs on the ground covered;
- **bounce** (`bounce(u, low)`): once a step, lowest just after the landing (the knees take the weight: a soft landing)
  with a broad top over the standing foot; a run is lowest at mid-stance and high in the air. The head goes up and down
  about 5.5% of the height strolling, 8% at the player's walk, 10% running (IK dip included; about 2–7% before), with a
  squash of 3% (run 5%) at the low and a little stretch at the top;
- **waddle**: the hips shift onto the standing foot and the body tilts over it, the head keeping level: 10–13° of roll
  walking (about 1° before), 4° running;
- **lean**: into the pace (8° at the player's walk, 15° running), into a speed-up (the top dragged back a moment, then
  forward) and over a stop (it pitches on, rocks back a little and settles), on an under-damped spring;
- **arms**: 50–70° of swing walking (about 40° before), 78° running, a beat behind the legs (follow-through);
- **turns**: a spring a touch under critical (`turnZeta` 0.72): it eases in, swings 2–3° past a 90° turn and settles;
  the body rolls into the turn the faster it goes (at most about 11°); the player's `PLAYER_TURN_W` 26 (38 before);
- **springs on top** (`lively`): squash kicks as a walk sets off and stops, the big head nodding after each landing and
  swaying after the waddle, the hair (driven harder by the bounce and the roll);
- **idle**: breathing 3.2 s with a hint of stretch, the weight shifting every 6.5 s, the head wandering and tilting as
  it glances aside, glances that swing a hair past; blinks as before;
- **dust**: a runner kicks up a small puff of dust at each footfall (`Particles.puff`, anchored to the ground point, so
  it stays there when the camera moves), not when running at the camera (the overlay would draw it over the legs) and
  not under reduced motion;
- **pets**: a bouncier trot and waddle (a higher hop, the body rocking, the head nodding a beat after), and the same
  slightly overshooting turn.
Cost: about 1.6 µs an animator a frame in node (1.3 before), nothing allocated a frame (the springs step in place; the
tuple springs of the heading and the look are gone). Checked only as filmstrips in headless Edge (a scripted strip of
the player and screencasts of the player walking, running, turning, setting off and stopping in the town, before and
after), never watched moving by a person, never compared with Cozyverse itself. The glide of a brisk walk (about 40%)
shows in close-up; at the town's zoom the feet are a few pixels.

**The smooth gait** (2026-11-22, replaces the cosy gait's bounce, waddle, nod and squash; `chars/anim.ts`, tested): the
owner watched the cosy gait move and called it a shudder ("nó đi giật giật như động đất", "nhân vật di chuyển cứ rung
rung", "không mô phỏng được di chuyển mượt mà như một game bình thường hay con người bình thường đi"). Measured in node
(the player's head while walking at 1.6 tiles/s, 60 fps): the head went up and down 8.2% of the height and sideways
11.6%, five times a second; the legs, unable to reach a foot at the landing, pulled the hips down 2.5 cm in two frames
and let them up slowly (a sawtooth: the IK's drop), and the head nodded up to ±10° a step from the bob's acceleration.
The sim itself was smooth (the player's speed exactly 1.6 every frame). What changed:
- **cadence**: about 3.3 steps a second strolling, 4.2 at the player's walk, 4.8 running, children 3.8 (`stepLength`
  walk 0.1 + 0.19 × pace, run 0.16 + 0.165 × pace); the standing foot glides more to cover it (about 20% of the pace
  strolling, 58% at the player's walk; `slip` at most 0.7; reach `REACH_FWD` 0.1, `REACH_BACK` 0.11);
- **rise and fall**: one smooth wave a step (`bounce` is a plain cosine now), lowest at the landing and exactly as deep
  as the legs need to reach both feet (`reachDip(REACH_BACK)` + 0.004, `WALK_DIP`), so the IK no longer has to pull the
  body down (its drop, when it still happens, eases in over a few frames). About 3.3–3.5% of the height walking, 4.8%
  running (the run's low moved to just before the landing: a low at mid-stance made a second dip, a judder). The bounce
  fades in and out with walking (`bobW`), so a walk set off again mid-stop never jumps the hips;
- **steady sideways**: the sway onto the standing foot is about 1.5° (10–13° before), the head about 1.4% of the
  height sideways walking (11.6%), 3% running; no squash a step; the head steadies itself against the lean and the roll
  and no longer nods with each landing;
- **arms** about ±25° walking (±35° before), the pelvis turning about half as much;
- **turns**: `turnZeta` 0.95, no swing past (it read as a wobble); the roll into a turn is half as much;
- **start and stop**: squash kicks about a quarter of before; the lean over a stop on a calmer spring;
- a foot whose swing is taken over mid-air (a walk turned into a sit or a stop) carries its pitch on (`fromPitch`):
  the ankle no longer snaps.
New tests: the head's frame-to-frame acceleration stays near a smooth wave's at a stroll, the walk and the run (no
jolt at a landing), the sway and the roll stay small, and the turn does not overshoot. Checked in the dev build in the
app's browser pane at 60 fps (2026-11-22): walking with the keys, the player's ground point moves on the screen with
no jerk from the camera (second difference at most 0.15 px a frame) and the head rises and falls on a clean wave of
about 8 px on a 228 px body (3.5%). Not watched by the owner yet; the pets' trot is unchanged.

The owner then found it smoother but still shivery, and every change of direction "như bị gãy chân" (2026-11-22).
Measured in node (the player's body turns with `PLAYER_TURN_W` 26, a 90° turn in about 0.15 s): the thighs splayed out
23–36° in a turn (4° walking straight), the feet up to three times their usual distance to the side. Two causes, both
fixed in `chars/anim.ts`:
- a planted foot stayed where it was while the body swung round it: now the feet (planted, drawn, a swing's start)
  pivot with the body's turn round its ground point (`pivotFeet`), fully while walking and 60% standing, so a big turn on
  the spot still ends with a settling step;
- a swinging foot aimed its landing along the smoothed (lagging) velocity, out to the side in a turn: it aims along the
  heading now.
Thighs in a turn: about 6° walking (90° and 180°), 9–14° turning on the spot. A frame clock that paid time out in even
steps was tried the same day and taken out: the owner found it shakier ("còn rung hơn lúc nãy"). In a real browser the
frame times are true, and spreading a dropped frame over the next ones moved people wrongly for the frames shown.

**The swinging walk** (2026-11-22, replaces the planted feet; `chars/anim.ts`, tested). The owner asked why we did not
look at Cozyverse Town and do what it does. Its client code, read in the owner's own browser (`chibi.js`, `walk.js`):
- its chibis' legs swing from the hip on a sine of time, about 3.5 steps a second, nothing planted, no IK;
- the body bobs a little;
- every joint is eased toward its goal (k = 1 − e^(−14·dt));
- the walker's velocity and its facing are eased exponentially toward the keys (k = 1 − e^(−12·dt)), never on a spring;
- the camera glides after it the same way.
Ours had planted each foot and bent the legs to reach it. Every artefact the owner saw came from that: feet gliding to
keep up, the hips pulled down at a landing, a splayed leg in a turn. Now, walking:
- each leg's hip-to-ankle line swings on `sin(phase)`; the phase runs at `swingRate`: about 3.4 steps a second at the
  player's walk, 2.6 strolling, 4.6 running;
- the leg coming forward bends its knee (most at mid-swing, none at the ends) and the standing leg keeps a soft 9° bend;
- the thigh leans ahead of that line as far as the bent knee needs, the sole stays level;
- the hips are exactly as much lower as the standing leg leans out (`swingDip`), so its foot stays on the ground.
  Measured: within 1 mm walking, the head about 2% of the height up and down, its frame-to-frame acceleration about
  1.2‰ of the height (8‰ with planted feet);
- a run adds a small hop: the feet leave the ground for up to about 1.2 cm, never going into it;
- the upper body (arms against the legs, a little pelvis turn, the head steady) runs on the same sine;
- it all fades in and out with `move` over the standing pose. Standing, the feet are on the ground (IK) and step round in
  a turn on the spot as before, and the feet are kept under the hips while walking, so a stop stands at once.
The stride no longer matches the ground covered exactly (as in Cozyverse); at the town's zoom the feet are a few pixels.
The cheer's squash also popped at take-off (a switch, now eased).

**Shadows crawled** (2026-11-22). The sun's shadow box followed the view snapped to whole shadow texels along the
ground's x and z. The sun is slanted, so a step along x is a fraction of a texel in the light's own view, and every
shadow edge shifted a little each frame while the camera followed a walker (a test measured up to 0.17 texel a frame).
That is the "rung rung" of the whole picture, not only of the walker. It is snapped in the light's view now
(`shadowCenter`, `three/scene/shadowSnap.test.ts`), and the box's size goes in steps of 2 tiles.
Checked by tests and in node; a still of the walk in the app's browser pane looks right. Not watched moving by anyone
yet: the pane draws about once a second while the app's window is not in front.

Short animations played once (`act`): the player waves when a conversation starts, the resident nods after a right
answer and shakes their head after a wrong one, the player cheers when a place is built. A one-shot waits for the body
to turn the right way first (at most 0.7 s): the wave goes at the partner.

**Motion** (the sim's rules, `engine/sim.ts`, tested; rebuilt 2026-11-14 after the owner said the people moved
"giật giật như ma cà rồng"):
- speeds are ground speeds, tiles per second: the player walks at `PLAYER_SPEED` 1.6 and runs at `PLAYER_RUN` 2.8
  (2026-11-21, "Moving about" above; 1.05 / 2.1 for part of that day, 1.5 / 2.6 before, 2.2 at first) on a click walk
  longer than `RUN_FAR` 7 tiles of path (back to a walk for the last 2.2) or with Shift held; residents
  `RESIDENT_SPEED` 0.7 (0.8) each ±10%, passers-by up to 0.875, the cat 0.65 (0.75), children 0.75 (1.05); the legs
  set the cadence ("A calm gait" above). The player moves by their own rules ("Moving about"); everybody else's walk
  eases in (`START_TIME` 0.14 s) and out (`STOP_TIME` 0.28 s, braking on the distance left);
- a click walk follows the A* path pulled straight wherever the way is clear with room to spare (`smoothPath`,
  `lineClear`): one line across the plaza instead of a staircase of 45° steps;
- the body has its own direction (`yaw`): walking, it steers toward a point `CARROT` 0.45 tile on along the path (a
  corner becomes an arc), at a rate
  proportional to the error but never quicker than a turn of `TURN_RADIUS` 0.28 tile at this pace (on the spot
  7 rad/s), and the walk goes the way the body faces: well off its way it slows, past about 75° it turns on the spot
  first. The 3D body shows this yaw (a spring of ω 18 walking, 11 standing, on top): no walking sideways or backwards.
  Grazing a wall's corner, a walker takes the clear line to the point it aims at; with no way on for 0.25 s it finds
  the rest of the walk again. Measured: the player's heading at most 41–58° off the way of the walk for clicks and
  keys, no frame over 60° (129–140° before); in 20 s of town life 20 frames of all walkers over 60° (one-frame snaps
  onto a path point, ≤ 0.02 tile), against 87 before;
- nobody walks through anybody. Paths go round people (`DETOUR`; every straight line keeps `PASS` 0.4 tile from
  them); every walker looks 0.9 tile ahead along its path and 0.4 s ahead for somebody walking across; behind
  somebody going the same way it follows at their pace, otherwise it slows to a stand and waits. A resident or the cat
  gives the walk up after 0.4–1.2 s and leaves that heading alone for 4 s (`giveWay`); the player's click walk looks
  for a way round every 0.35 s; on a narrow way the one standing in it steps aside (`stepAside`; never somebody held
  for a conversation); one hard rule over all of that: no step brings anybody nearer than `MIN_GAP` 0.28 tile (0.4 before 2026-12-05) to
  somebody; a click walk that has stood `SQUEEZE_AFTER` 1.5 s behind somebody with no way round squeezes past. A
  resident or passer-by waiting behind somebody standing first looks for a curve round them clear of everybody
  (`giveWay`), and gives up only without one. Stopped by the gap rule, a walker stands `BUMP_WAIT` 0.35 s (no creeping
  into them again frame after frame: the "bump shuffle" at 0.03–0.15 tiles/s); stopped so for `BUMP_GIVE_UP` 0.9 s in
  one walk, it takes a way round or stands (`unbump`). The player never waits for anybody: they slide round people at
  the gap ("Moving about");
- a resident's walk cut short (called to talk) stops at the next tile centre AHEAD on the line (`stopAhead`: no
  about-face); the player's stops where it is;
- personal space: a stroll's end and the cat's seat keep `SPACE` 1 tile round them; a resident standing nearer than
  0.8 tile to somebody for 0.6 s goes home; the cat gets up and goes when somebody stands right by it;
- standing, the octant a person faces turns 45° at a time (`TURN_STEP` 0.07 s walking, 0.12 s standing,
  `HYSTERESIS_TIME` against flicker) and the body's yaw eases round to it; after a walk a person turns three-quarters
  to the viewer only once they have stood still `SETTLE_AFTER` 1.5 s (0.12 s before: a robot's snap). Somebody close
  is followed with the head; the body turns only when they are further round than `HEAD_REACH` 70° (`faceIfFar`), and
  a body turn to look round is rare (every 6–14 s): no turning to and fro as the player walks past;
- the legs are driven from where the body really is (above), never a smoothed speed, so the feet do not skate after
  the body stops; the engine calls it walking only above 0.15 tiles/s and stops only below 0.05 held for 0.2 s (no
  walk ↔ idle flicker);
- a seat: the walk ends on the spot right in front of it (`seatFront`, on the tile it is reached from, never through
  the bench), the person turns round there (about half a second), then sits down backing onto it, the hop timed with
  the hips going up (past half way up before the body is over the seat), on the seat's top (`SEAT_TOP` 0.18 tile in
  props3d.ts, the same as chars/person.ts `SEAT_HEIGHT`, tested: the benches and the café stool, its table a hand
  above; 0.295 until the legs grew on 2026-11-21, a bar stool for these people with the soles a third of the height
  up), the thighs sloping down a little (`kneeRaiseForSeat`, at most about 15°), the shins hanging, the soles about a
  tenth of the height over the ground. The benches built into the places (the bus stop, the café's door) are scenery
  nobody sits on and were not lowered.
  Getting up, they rise and step forward onto that spot and stand a moment (`RISE_TIME` 0.6 s at least) before the
  next walk. Measured on the plaza bench: no frame of the body inside the bench before it is seated (43 before), 9° of
  turning while sitting down (69° before), the hips at 0.336 tiles seated (0.169 before: inside the seat); on the
  lowered bench (2026-11-21) the hips at 0.221 tiles and the lowest ankle at 0.108 (0.273 on the old one);
- the cat sits down and gets up in `CAT_SIT_TIME` (0.5 s) and turns only standing.

**Staging** (2026-11-21, after the owner saw Emma's café episode played on the grass: "quán cà phê gì ở ngoài đường?
mày có biết xây dựng context không vậy"). Every talk happens where it fits: the page works out the talk first (the
episode that waits, or the quick chat), then its setting (§9 "Where it happens": `episodeSetting` / `quickChatSetting`;
a lodger's in the boarding house or on the plaza), and asks the stage to stage it (`talkAt(placeId, setting,
{ visitor }, ready)`; the spots are in `engine/staging.ts`, tested in `staging.test.ts`). However the talk begins (a
click on the resident or their house, E beside them, the main button, the hidden action list, a `?talk=` link) it goes
the same way:
- **'inside' room R**: the player walks to R's door in the town (`doorwayOf`: the place's door tile; the pavilion's for
  'square', the boarding house's for 'inn'). A resident in sight walks there too at a brisk pace (`HURRY_SPEED` 1.25
  tiles/s, `TownSim.gather`) and waits beside the door; one out of sight is inside already (`goInside`). At the door a
  dip to dark (`FADE_OUT` 0.35 s, held `FADE_HOLD` 0.14 s, `FADE_IN` 0.35 s; a deep blue, not black; under reduced
  motion a plain cut) swaps the town for R's room (`three/scene/roomStage.ts` on a room of `three/interiors`, made at
  the dark; the rooms are cached until the page is left): the resident at the room's host anchor in its pose (behind
  the counter, standing, seated), the player at the guest anchor with their hat and outfit (the pet by their side), the
  neighbour who drops in at the visitor anchor when an episode has one there in person (`episodeVisitor`: Ben at the
  café in cafe-2, Mia in class in school-2, Leo at the hall in board-2; never Max, who only phones the office in
  office-2): not in the room before their first line (since 2026-11-21; they were there from the first line before).
  Each pass of the exchange starts without them (the whole listen, line by line, the whole again: `visitorPresent` in
  `episodeModel.ts`, tested; the page tells the stage `visitorIn`): at their first line they walk in at a brisk 1.5
  tiles/s from just outside the room's open side at the right of the picture, along the back of the room round the
  counter and the people (`interiors/rooms.ts entryPath`: the shortest way on a 0.1 grid, pulled straight; tested for
  every room and either side: from outside, past no furniture and nobody, a short way; from the left it would cross the
  front of the room under the lens), talking on the way; the part of the way behind a panel docked at the right or off
  the stage is skipped (`hiddenPart`), so they step out from behind its edge a moment after their line starts and are
  at their spot within about a second, and the shot widens to them as they come (they are left out of it until then); when a pass starts over they are gone at once (a cut, never a
  walk out over the first lines; under reduced motion they come in at once too), and two or three nameless people at the extras anchors (pupils are children) who now and then take a sip,
  turn a page, look at the two or at each other. The shot is the room's wide one (its tall one when what the panels
  leave free is taller than wide), turned the same way, centred in what the panel leaves free (a view offset, as in the
  town), never closer than the room's own shot and as far back as it takes to keep the ones who talk whole (a body's
  half width round their spots) with room for the bubble; in a strip shorter than 360 px over a panel (a phone) it
  may come in to half the shot's distance, so the two are not a thumb high (with a little less room over the heads);
  it eases when a panel opens or the stage changes size. On a phone (≤ 720 px) a conversation makes the stage as
  tall as the screen between the top bar and the tab bar (`.town-stage.is-talking`, at most 760 px) and the page
  scrolls it up under the top bar as the panel opens, and an episode's panel keeps to the question during the first
  whole listen (the three answers come once it has been heard: they cannot be picked before; `.town-ep.is-hearing`):
  at 390 × 844 the room above the panel went from about 170 px to about 340 px during the listen (the two about 200 px
  high instead of 70), at 375 × 667 from about 160 px to 230 px. While a talk opened by a link is already in the café,
  the shader warm-up of the café's room (`warmRooms`) gives the room back to it (it once took the café's room out of
  the scene: black figures on an empty stage).
  Heads look at whoever speaks (the host and the player at each other otherwise, faces kept towards the camera:
  `gazePoint`); the bubble (a neighbour's too), the speaking loop (a seated speaker stays seated), nods, shakes, waves,
  emotes, "+N" and coins work as in the town, projected from the room's camera. The room has its own lights, its night
  (dark windows, lamps lit) and an exposure of 1 + 0.08 × night; the people get the town's night tint. The panel opens
  at the dark (rendered as a React transition), so it comes in as the room fades in. When the talk ends (the result card's "Về thị trấn", Esc, ✕) a dip
  back: the player stands in front of that door facing the street, the camera on them at once, and the resident stays
  inside 3–8 s before everyday life brings them out. The rooms share one light rig: while the loading card shows, the
  café's room is drawn once with a person and a pet into one pixel of the canvas (`warmRooms`; a render target would
  compile other shaders), so the shaders under that rig, the shadow pass's and the room's buffers are ready. Measured
  in headless Edge: the frame at the dark of the first dip took 160–200 ms before, 28 ms after; in the production build
  no long task during a dip (frame gaps of 33–102 ms on a laptop, at most 50 ms at phone size). On a phone a cheer
  (Celebrations) waits for the talk to end: over the strip above the panel it hid the two.
- **'outside' at P**: both walk to P's front (`outsideSpots`: the resident at their own spot by the door, the player
  at the door, side by side along the wall; Mia close to her wall, at her window; a lodger on the plaza south of the
  fountain). A resident out of sight is put further along their way at once, never on the screen (`jumpResident`);
  the resident sets off when the talk is asked for, and once the player is at the spot they never stand watching them
  walk up (2026-11-28, owner: "tao bấm vào nhà rồi phải đợi một đống thời gian cho bà già đi về nhà?"): a walk of at
  most `TALK_WALK_WATCH` 2 s left is waited for, a longer one (or a wait past `TALK_WAIT_MOST` 2.5 s) ends in a short
  dip with the resident at their spot (`staging.ts outsideTalkStep`, `sim.walkSecondsLeft`; `talkWait.test.ts`; until
  then the player waited up to 9 s for one in sight); one who gave a walk up sets off again (`RETRY_SECONDS` 1.2). An
  'inside' talk never waited: at the door, the dip into the room, the resident already at the host's place. Then the two face each other, the
  conversation shot below frames them with a little of the building behind (`backdrop`), and afterwards the camera
  follows the player again.
- Until both are in place the town still takes input: a click elsewhere, the keys or Esc give the talk up
  (`onTalkCancel`); a click on another resident stages that talk instead. From one staged talk to another in a
  different setting ("Trò chuyện nhanh" after an episode told elsewhere) it goes through the dark (`cut`). A link starts
  the player at the setting's stand (`playerStand`) and the two are there before the first frame.
- Never on random grass: the old `bringOver` (the resident put beside the player wherever they stood) is left only for
  a world with no spots (the small test worlds).

**A conversation outside** is framed in the town: the camera frames the two: both whole, head to feet with room
for the bubble, in the part of the stage the panel and the counters along the top leave free, at 0.5–1.6 of the
resting distance (as far as it takes to keep both whole: on a phone the strip over the panel is short; it was capped at
0.85 until 2026-11-21, which cut a head under the counters there), seen from lower down (26° instead of 33°, `TALK_PITCH`: faces show under a hat's brim). The two
turn fully to each other first (the greeting: the player's wave waits for the turn and goes at the partner), then after
`TALK_GREET` 2.2 s turn three-quarters to the viewer (at most `TALK_TOWARD_VIEWER` 0.85 rad), and look at each other
with their faces kept a little towards the camera (`TALK_LOOK_CAMERA`: from up here a full turn to the partner reads as
the back of a head). They stand about `TALK_GAP` 0.5 tiles apart (the last point of the walk is moved in from the talk
spot; 1.4, then 1.05 before 2026-12-05). The town dims a
little around them (less at night). Whatever stands between the camera and either of them (a wall, a tree) is drawn
dithered round them (`Shared.holes`), and a small thing bought for the town (balloons, a stall, a lamp) standing in
front of the pair goes see-through, like the strings of lights over the plaza. While it lasts nobody else strolls;
the people already beside the pair stay where they are (owner, 2026-12-12: a talk used to send them off, and they
came back into view when the answer landed). A walk that would take somebody away from the pair stops where they
stand. Passers-by do not set off and nobody new walks in while the talk is open. The panel waits, up to 4 s, until
the people in that view have the body they are seen in: an avatar still loading is not drawn, and used to pop in
once the question was up. Somebody already on the stage keeps their avatar when the budget is full. The player never walks up to
stand where somebody else stands, and stands where the two do not hide each other on the screen: side by side first,
then two tiles off a little up or down the screen (`TALK_SPOTS`, `talkSpotCost`: a plain walk up to somebody, `walkTo`). The panel comes in. On a stage at least 900 px wide (a
container query on the stage, so full screen counts) it docks to the right like the build panel, as tall as what it
holds, and the two stand in the town on the left; below that it covers the bottom but always leaves a strip of about
170 px above it (more on a phone, whose stage grows for the talk: Staging above) where the camera frames them, so the nod, the shake and the coins are seen on a phone too. What does
not fit scrolls inside the panel with "Câu tiếp" kept in view at its foot, and after an answer the panel scrolls the
right meaning into view above it; on a phone the review-time line is left out, and after a miss "Chưa phải…", the
"Nghe lại" icon and "Rõ từng từ" share one row. The five progress steps sit on their own line under the name. The
hearts row shows only once the first heart is won. Before the answer nothing is written: a bubble with moving bars (in
the panel and over the resident's head) while the line sounds, "Nghe lại" and "Chậm" (still connected), three reply
cards under "<name> vừa nói gì?" (keys 1 2 3). The line plays by itself about 0.7 s after the panel opens (`auto`:
never a paid request, and counted as a listen only when it really sounds); until something has sounded the cards are
disabled and "Nghe" is the primary button. After the pick: the cards lock (right / wrong; on a phone only the right
one and the picked one stay), the resident reacts (heart for a first listen on a new line, sparkle for right, a
question mark for wrong), "+N" rises over their head and coins fly to the xu counter, which counts up; the bubble
shows the sentence the way dictation shows a checked one (`SpokenSentence` compact + "Nghe lại" + a quiet "Rõ từng
từ"), the muted Ôn tập line for an enrolled miss, a line for a daily task just paid or a new title (both with
confetti). One primary button: "Câu tiếp" / "Xem kết quả" (Enter). The result card: how many lines were understood,
the xu, first listens on new lines (quick chats only: an episode's lines never, §2), the hearts won, a new title; "Về thị trấn" (primary) and "Nói chuyện tiếp". Esc or
✕ leaves at any time: the audio stops, answered lines are already saved. The panel shows the resident's 3D portrait at
88 px (56 px on a phone), smiling after a right answer.

**Building.** A row per lot (thumbnail, name, "<resident> · <topic>" or "còn thiếu N xu", price) and per decoration
still to buy; the decorations already bought are folded under one closed "Đã có trong thị trấn · N". With nothing
left to buy the panel says "Thị trấn đã xây đủ hết rồi." (never "Chưa đủ xu…"). Each thumbnail is the thing's own 3D
model alone in the town's noon light (`three/thumbs.ts`: `buildPlace`, `buildDecorations` with a few pieces close
together, the cat; drawn once per size by the shared offscreen renderer and cached): the string lights are two poles
with a string of bulbs between them, the lilies float on a little water. Exactly one row button is `.btn-primary`
(`primaryBuy`: the lot that was clicked when it can be paid, else the first affordable thing). Buying calls
`buyTownItem`, then the stage `celebrate(id)`: the camera travels to the spot, dust rises, the thing grows out of the
ground with sparkles (a place also gets confetti and its resident), the camera comes back. The camera frames the
new thing itself: a place's whole lot, or every piece of a decoration (the six flower beds lie all over town: it
zooms out until all six show), centred in what the HUD and the panel leave free, and the pop waits for a long glide; the xu counter ticks down
and, when the thing appears, a toast says what was built. On a narrow stage the sheet is half the stage high (the lot
stays in sight above it, the HUD keeps only "Xây") and closes on a buy so the new thing can be seen.

**Sound.** `coin`, `right`, `first`, `wrong`, `build`, `pop`, `level`, `task`: sine / triangle tones under a
second (the level-up a little longer), master gain 0.16. Never over English: `playSfx` is refused while any speech
is in flight (`currentUtteranceId()`), and a line that starts cuts what still rings (`stopSfx`). On/off is the
speaker button of the HUD, stored per browser (default on). No music.

**Keyboard and screen readers.** The canvas is `role="img"` with a label; right after it a list of real buttons
gives every action the pointer has ("Tới chỗ Emma ở Quán cà phê và bắt chuyện", "Xây Cửa hàng, 30 xu"): invisible
until one has the focus, then a pill in the stage's corner (without 3D the list is the visible list of residents).
Focus moves into the conversation panel when it opens, onto "Câu tiếp" after an answer, and back to the canvas when it
closes; the verdict and the result are said through one polite live region; the build panel is a `role="dialog"` that
returns focus to "Xây". Shortcuts are listed in `ShortcutsHelp`.

**Day, night and light.** (2026-11-21: the day sky is a clear blue down to a warm, hazy horizon instead of a pale
near-white, and the day rig has less flat light from all round and a warmer sun, so colours no longer wash out.) Day
in the light theme, night in the dark one (`Settings.theme`, the system scheme when it
is "system"); a change of theme turns the town over about 1.6 s. The light rig (`palette3d.ts` `DAY_RIG` /
`NIGHT_RIG`, blended by `lightRig`; Westbay's own `CITY_DAY_RIG` / `CITY_NIGHT_RIG` and the village's new ones since §57): a sky-and-ground hemisphere light and a soft sun from the viewer's left whose
shadow map (PCF, 2048², following the camera, snapped to its texels so shadows do not crawl) covers what is in view;
ACES tone mapping; no fog (the island ends in the sky canvas behind it). At night the windows glow by each place's
share of lines understood (`windowGlow(lit)`: a faint glow from the first day), the bulbs, the marquee and the string
lights glow, six real point lights move to the lamps nearest the camera, one wide soft warm light hangs over what the
camera looks at (so the town round the player reads warm, not murky), soft additive halos ring every lamp and
fireflies drift over the grass; the people get a faint cool self-light so faces read away from the lamps. The night
rig (2026-11-21, after a critique found the night "murky": dark saturated green, black trees) is a soft lavender sky
light with a mauve bounce from the ground, so trees stay readable. **Every light, halo and firefly is in the scene day
and night; only their strength changes**: switching a light or an object on or off rebuilds every shader (a freeze of
1.7 s at each theme change until 2026-11-21). The shaders are compiled before the first frame with the lights as they
will be, together with those of things shown only later (the goal ring, the hovered square, a house under the pointer
or faded in front of the player, glass, bulbs, water: `precompile`), so neither the theme change nor the first click,
hover or purchase waits for the graphics driver. The sky behind the island (gradient, clouds by day, stars by night) is
a 2D canvas redrawn 15 times a second; while the theme changes, night's sky is laid over day's by the night amount
(and the darker corners fade in the same way): no snap halfway. A wall or tree in front of the player (or the one they
talk to) is drawn with a soft noise-like dither (interleaved gradient noise; a 2 × 2 checkerboard until 2026-11-21).
Only what rises above the ground the person stands on can hide them (`Shared.holeFloor`, the hole sized from their
feet there): before 2026-11-25 the ground counted as 0, so on the hill (1.6 up) the slope and the stones in front of
the player were dithered in a hole far too big (owner: "nó đứng trên đồi mà?"). A room is lit to keep people's colours
(2026-11-25, owner: "sao mỗi chỗ model mỗi kiểu vậy?"): a near-neutral fill (`ROOM_SKY` / `ROOM_GROUND` in
`interiors/build.ts`), a key no stronger than the town's sun, the town's day exposure (`roomExposure` 0.92 by day),
and soft warm-white lamps at night (`LAMP_NIGHT` 1.8, not 4.5 of amber), so black hair stays black, jeans blue and
brown hair brown indoors as out. **A crowd stays cheap** (2026-11-26, owner: "sao thành phố lag dữ vậy?"; Westbay has
about 49 people against the town's 19): `lineClear` only looks at the people within PASS of its line, `walkPath`
marks the tiles crowded once (not every person for every tile the path finder tries), and anybody further from the
camera's target than what shows plus a margin (`reach`) is neither drawn nor posed (the sim walks them on). Measured
in headless Edge (software GL, 412×892): one walk's path in the city from up to 145 ms to under 40, the engine's own
work per frame from 22.8 ms to 13.9 (the town's that hour: 13.6); 0 of 1,920 checks found anybody on the screen
hidden. Not checked on a real phone. Trees, tufts, flowers and flags sway in a vertex shader, the lake and the
fountain ripple. Under reduced motion: no camera travel, no particles, no pop, no sway or ripples, the xu count changes
at once; people stand still in their pose (no breathing, no walk cycle, no nod / shake / wave; walking, they glide);
emotes and the "+N" stand still for a moment instead of rising.

**The lake** reads as water from every view: the island's floor lies below the pond's sandy bed inside a rounded
grassy rim (`buildTerrain`: one whole slab once covered the water with grass), the surface is a light-to-deep blue by
the distance from the shore with moving lines of light, earthen banks drop from the grass to it, lilies, ducks and the
pier sit on it. Its shore is a smooth curve, not the tiles' stair steps (2026-11-21, `scene/shore.ts`, tested): the
tile edges between water and land are relaxed into a curve that stays within `LAND_SLACK` (0.12 tile) of the water
tiles on the land side and `WATER_SLACK` (0.6) on the water side; the tiles beside the water are drawn along it
(marching squares on its signed distance, four cells a tile) with a sandy beach and a bank down to the bed. Walking
keeps the tiles: the drawn water never reaches under a body standing against a water tile (the test checks it), and
the bank that rounds a corner over the water is only seen, not walked on.

**Performance and size.** Measured in headless Edge on the owner's laptop GPU (ANGLE / Direct3D 11, RTX 3060 Laptop),
2026-11-21: 60 fps everywhere checked (1600 × 900 and 390 × 844 at 2× pixel ratio, day and night, a fresh town and a
rich one with every place, decoration and project, walking, a conversation, every panel): 64–130 draw calls,
430,000–570,000 triangles, the engine's own work 3.3–5.7 ms a frame (sim, people, camera, overlay; not the GPU). Merged
geometry (`merge.ts`: one mesh per place, chunked ground, instanced trees and tufts per 12 × 12 tiles since 2026-11-22), shared materials and one face
atlas keep the calls low. A device that cannot keep up gets lighter by itself, one step each time frames stay over
24 ms for two seconds (`setQuality`): a sharp screen drawn at a lower pixel ratio (never below 1), then a 1024² shadow
map, then no shadows (their shaders compiled in the background first, `compileAsync`), then 0.75 pixel ratio; eight
easy seconds in a row take one step back (never back to shadows: that would rebuild every shader). Frames that are
the page's own work do not count: the first 3 s, 1.5 s after a panel opens or something is bought, any single frame
over 100 ms, and every frame while a panel is over the town. With a panel open (a conversation, an activity) and
nothing gliding, the stage draws about 30 frames a second (`PAUSED_FRAME_MS`). The stage stops drawing while it is off
the screen. Per frame the engine makes no lists: name tags are measured once per text, the activity spots listed
once. The models of the dynamic layer are kept from one layout to the next by what they are (`world3d.ts reuse`):
buying one thing builds only that thing, and the lots on offer have their house made ahead in idle time
(`prebuildLots`), so a purchase builds nothing on the click. The conversation portraits (neutral and smiling, at the
panel's size) are drawn ahead in idle time after the town shows, the suggested resident's first, and the one walked up
to when the walk begins (`prewarmPortraits`, `warmPortrait` in `art.tsx`); the offscreen renderer's drawing buffer
only grows (a smaller picture is drawn in its corner), and an animated loot picture is drawn at most 24 times a
second. Measured 2026-11-21 (headless Edge, 1600 × 900, frames over 36 ms): the theme change 1,735 → under 34 ms
(an occasional single 67–83 ms frame as the whole page restyles), a conversation starting 150 + 83 → one frame of
67–83 ms (the panel's first paint), a purchase 117 → 24–35 ms, the camera's return from a new house 11.5 tiles in one
frame → at most 0.3 tile a frame, a right answer and leaving a conversation under 34 ms. three.js is its own chunk of
the web build (`three-*.js`, 580 kB, 146 kB gzipped; `vite.config.ts` groups it, `chunkSizeGuard` keeps the usual
500 kB warning for every other chunk), loaded only with the town page. The service worker does NOT precache it
(`BUILD.lazy`, stamped by `swBuildManifest`): it is cached on first use and copied into the next deploy's cache when
unchanged, so a learner who never opens the town never downloads it, and the town needs one online visit before it
works offline. The portable HTML has it inlined (about 3.0 MB in all) and needs no folder for the town. Leaving the
page frees the stage's context, the offscreen renderer, the shared character materials, hats and props (what else is drawn by one stage after
another goes through `keepForStages` in `chars/materials.ts`, or it holds the dead renderer in memory; three's own lookup
texture is found by `keepLookupOf` for the same reason); the town and
Westbay count as one page here (`townGraphics.ts`), so the bus between them frees only the stage.

What the stage offers the shell (`engine/stage.ts`, `TownStageHandle` / props): `talkAt`, `endTalk`, `emote`, `act(target, 'yes'
| 'no' | 'wave')`, `burst`, `walkTo`, `pointOf` (the top of a head), `float(target, text)`, `celebrate(id)` (a place:
its resident moves in), `walkToActivity(id, then)`, `focus()`, `box()`, `rect()`; state `sites` (the lots on offer),
`look` (`PlayerLook`), `extraDecor` (project ids); callbacks `onTalk` (a click / E on a resident: the page stages the talk), `onTalkCancel`, `onLot`, `onNear`, `onIdleAct`, `onActivity`,
`onReady` (the first frame is drawn), `onFail` (no 3D after all); props `speaking` (the bubble with bars over a
resident, or over the player with `'player'`), `inset` (pixels a panel covers at the right / bottom), `safe` (what
the HUD covers along each edge), `hint` (the suggested resident), `full`,
`overview`.

Not there (know it before you promise it): no walking sound, no music; the bus does not drive in, it pops up with the
bus stop; the player wears no hard hat when building; the build animation is skipped entirely under reduced motion;
on a phone shorter than about 640 px the strip above the conversation is still not big (230 px at 375 × 667 while
listening, less line by line; the panel scrolls). **Nobody has
watched the 3D town move or played it on a real device**: everything above was checked as screenshots and numbers in
headless Edge (AGENTS.md §9).

## 8. Honest limits

- **It is the app's voice.** Clear, studio-clean, one speaker. Understanding Emma here is easier than understanding
  a real person in a real café. Nothing in the town may suggest otherwise, and no text may promise native-like
  listening (`docs/progress-report.md` §6).
- **1 of 3 has a 33% chance floor.** A learner who understands nothing still gets about one line in three, and with
  it some xu (2 or 3 per lucky line; a lucky perfect conversation is 1 in 243). The harder wrong meanings (§2) raise
  the bar but do not remove the floor. So "% đúng" of Thị trấn in Tiến độ / Báo cáo is not comparable with Chép
  chính tả, and xu, level and hearts are a game score, not a measurement. The measurements stay "Nghe 1 lần là đúng"
  in Chép chính tả and Video thật, and Kiểm tra định kỳ.
- **It checks the meaning of a whole line, not every word.** A learner can pick the right meaning from two words they
  caught. Chép chính tả is where every word is checked; a line missed here goes there through Ôn tập.
- **The wrong meanings are confusable on paper** (shared words, length, kind of sentence), not by sound: the pool is
  the 21 to 26 lines of one topic, so on some lines the best wrong meaning is still easy to rule out.
- **A line met again is easier:** its meaning was shown after the earlier answer. That is why a repeat pays 1 xu.
  For the same reason a sentence answered here is never counted as "Nghe 1 lần là đúng" in Chép chính tả
  (`metInTown` in `features/dictation/DictationPage.tsx`, docs/progress-report.md §4).
- **It complements, it does not replace.** Thị trấn is the pull to come back and listen every day; decoding is
  learned in Bài học / Giải mã câu / Chép chính tả, and real listening is real video and real hours (Video thật,
  Nhật ký nghe). Time in town is not logged as real listening.
- The episodes have their own limits (§9 "Honest limits of episodes"): app voices, a 1-of-3 gist, a line of step 2
  was heard once already in the whole exchange (so it is never counted as a first listen, §2).
- Daily tasks are per browser (§4); a day written by a machine with a wrong clock can stay in `days` and bend the
  streak; a town reset on one machine also drops another machine's town it had not synced yet (the price of making
  resets stick, as for every synced key).

## 9. "Chuyện ở thị trấn": episodes

A single sentence heard on its own, with replays, is not how speech arrives. An **episode** is a short everyday
exchange at a place (5 to 8 lines) between its resident and the learner's own character ("Bạn"), sometimes with a
neighbour dropping by; each one speaks in their own voice (`core/town/voices.ts`). Contract `core/town/story.ts`,
content `data/townStories.ts` (two episodes per place, stable ids), rules `core/town/episodes.ts`, the panel
`features/town/Episode.tsx`.

### When a conversation is an episode

Talking to a resident (`startTownEpisode` → `nextEpisode`): a **re-listen that is due** comes first (the one due longest
first), else the **next episode** of the place not finished yet (episode 1 of every place is open from the start,
a lodger's too; episode n + 1 once episode n is finished AND the place is built: it is told at the resident's home,
`needsHome`, §3 "What building adds"), else a quick chat, **"Trò chuyện nhanh"** (§2: the resident's own short scene since 2026-12-05). The result card of an
episode offers "Trò chuyện nhanh" with the same resident.

### Where it happens (`setting`, 2026-11-21)

The owner saw Emma's "Ly cà phê đầu tiên" played on the grass by a planter: "quán cà phê gì ở ngoài đường?". Every
episode now says where it happens (`StoryEpisode.setting`, `core/town/story.ts`): `{ kind: 'inside', room }` (a
place's room in `three/interiors`, or `'inn'`, the boarding house's common room) or `{ kind: 'outside', at }` (in front
of that place). It fits the scene line and the lines; a setting names only the episode's own place, one of the three
that stand from the start, or the inn (the stage can never enter or stand at an unbuilt place).

- **Lodgers.** Episode 1 is heard before the house is built (§3), so an episode 1 whose setting needs its own place
  has a `lodgerSetting` that needs no unbuilt place (the inn, or the plaza), and its scene line is true in both.
  Episode 2 on needs the house anyway. Resolve with `episodeSetting(episode, isBuilt)` (`data/townStories.ts`).
- **Quick chats** have one setting per place (`QUICK_CHAT_SETTINGS`, `quickChatSetting(placeId, isBuilt)`): outside
  at the door for the homes, the plaza, the bus stop, the park and the notice board, inside where the resident works;
  at the inn while the place is not built.
- Changing a setting never touches the audio: line `text` / `say` are unchanged (a test checks every line still has
  its shipped clips in `public/audio/manifest.json`).

| Place | Episode 1 | while lodging | Episode 2 | Quick chat |
| --- | --- | --- | --- | --- |
| square (Leo) | outside, plaza | (stands) | outside, plaza (fountain) | outside |
| cafe (Emma) | inside café | (stands) | inside café | inside |
| friend (Mia) | outside, by her window | (stands) | inside, living room | outside |
| home (Grace) | outside her door | inn | inside, living room | outside |
| shop (Ben) | inside shop | plaza (a stall) | inside shop | inside |
| office (Sarah) | inside office | plaza (on her way) | inside, meeting | inside |
| school (Daniel) | inside classroom | inn | inside classroom | inside |
| station (Sam) | outside, bus stop | inn | inside, waiting area (lost and found) | outside |
| clinic (Kim) | inside clinic | inn | inside clinic | inside |
| cinema (Zoe) | inside, ticket desk | plaza (selling tickets) | inside lobby | inside |
| phone (Max) | inside shop | inn | inside shop | inside |
| park (Lily) | outside, bench | plaza bench | outside | outside |
| board (Tom) | outside, notice board | plaza | inside, community hall | outside |

### The three steps of a new episode

1. **Nghe cả đoạn.** The title "Tập n · <title>", the scene in one Vietnamese line, then the whole exchange in one go:
   every line connected (`storyLinePlayback(line, episode, 'connected')`, `core/town/storyAudio.ts`: the same text and
   voice the clip generator uses), at the learner's rate (level 1 a little slower, as in dictation), a pause of 450 ms
   when the speaker changes and 220 ms when the same one goes on (`passGap`). No text. The speaker gets the bubble in
   the town: the resident, or the player for the learner's own lines (`TownStage` `speaking: 'player'`); a neighbour
   who drops by in person gets it in the room (`episodeVisitor`, §7 "Staging"), one only on the phone (Max) is only heard. It starts by itself 0.7 s after the panel opens (`auto`: never a paid request); where
   the browser does not let a page speak by itself (a link opened the talk, the first audio on an iPhone) nothing is
   counted and "Nghe cả đoạn" is the primary button. Then the **gist** question with 3 cards (keys 1–3), answerable
   once one whole listen has sounded (heard through, or stopped by the learner after something sounded). The right
   gist after exactly ONE whole listen, on the episode's very first listen ever, is the honest win: "Hiểu ý chính ngay
   lần đầu!", +5 xu, confetti. A replay ("Nghe lại cả đoạn") before answering takes the win away (the gist then only
   counts as "Đúng ý chính rồi."). The gist's options are shown in a seeded order (`gistChoices`).
2. **Từng câu.** Every line as in a quick chat (`Turn` of `Conversation.tsx`): played by itself, "Nghe lại" and "Chậm"
   (still connected), counted with `notePlay` / `lineOutcome`, 1 of 3 Vietnamese meanings (`storyChoices`: the wrong
   ones from the other lines of the same place's stories, the same episode included, ranked by `choicesFor`), then
   the decoded line (`SpokenSentence`) with "Nghe lại" and "Rõ từng từ" (careful, in the speaker's voice). The ask
   names the speaker ("Emma vừa nói gì?", "Bạn vừa nói gì?" for the learner's own line). A miss enrols its own review
   card `talk:<line id>` (docs/review-system.md §14) when it has none.
3. **Nghe lại liền mạch.** The whole exchange once more without stopping (it starts on the click of the last line's
   button), then the result card and the transcript: the gist on the first listen ✓ / ✗, "Hiểu x/n câu" (✓ all, ✗
   none, a neutral mark in between), the xu with where they came from, when the episode comes back ("Emma sẽ kể lại
   chuyện này ngày mai để bạn nghe lại."), then every line with its speaker, decoded, its meaning and a ▶, "Nghe lại cả
   đoạn", and one muted honest line: "Đây là giọng đọc của app: rõ hơn người thật nói ngoài đời…". Leaving during the
   last listen leaves the episode unfinished (its answered lines are saved); the next talk starts it again from step 1.

### Re-listens (spaced re-listening)

A finished episode comes back for a short **re-listen**: the whole exchange once and the gist, nothing else, then the
transcript. Due after 1, 3, 7 and 21 days (`RELISTEN_DAYS`), counted in local days from the day of the last whole
listen that counted (due from the start of its day). A right gist moves it a stage on; a wrong one brings it back the
next day at the same stage (`RETRY_DAYS`). After the fourth right re-listen nothing more is scheduled. A due re-listen
has its own marker over the resident (a green bubble with a round arrow; an episode to hear has a violet bubble with
three dots) and the main button says "Nghe lại chuyện với Emma"; an episode to hear says "Tới gặp Emma · Tập 1" /
"Bắt chuyện với Emma · Tập 1" (`talkPrompt`). The suggested resident (`suggestedPlace`): a due re-listen first, then an
episode to hear (episode 1 before 2), then lines not understood, then repeats. Lodgers are suggested too; among equals
the lower episode number first (everybody's episode 1 before anybody's episode 2), then a resident at home before a
lodger, then the place known least.

### Rewards

| What | Xu |
| --- | --- |
| a line of an episode | 3 right after one play of it on its own, 2 with replays, the first time it is understood; then 1; wrong 0 (`storyLineReward`) |
| the gist right after one whole listen, on the episode's very first listen | +5, once per episode |
| the first finish of an episode | +10 |
| a re-listen with the gist right | +3 |

A finish and a re-listen count as a conversation for "Trò chuyện với 2 người dân"; every line understood counts for
"Hiểu 8 câu". **No line of an episode counts as a first listen** (§2, `keptOutcome`): not for "Hiểu 4 câu ngay lần
nghe đầu", not for the first-listen achievements ("Nghe một lần", "Tai nhanh", "Tai vàng") or the project "Tháp đồng
hồ", not for xp; its 3 xu are a game reward for one play on its own, not a measurement. The line is recorded at
`best` 1 (understood). Lines of the episodes count for xp as lines understood (2 each, `storyTotals`); hearts and lit
windows stay on the place's own sentences, so a new episode never takes a heart away.

Builds before 2026-11-21 counted a step-2 line answered after one play as a first listen (stored `best` 2 and the
day's `first`). Those records stay as they are (a sync merges by max) but are read as understood only; achievements
and projects already recorded in `unlocks` are kept (nothing earned is taken away), past days' counters and tasks are
not rewritten, and no new first-listen credit comes from an episode. A perfect first run of a 6-line episode pays 6 × 3 + 5 + 10 = 33 xu without the daily tasks.

### Stored

`episodes[episodeId] = { stage, at, okAt, firstGist, bestLines }` in the town progress (§4): `stage` 0 = begun (the gist
answered), 1 = finished, +1 per re-listen whose gist was right (at most 5); `at` = the last whole listen that counted
(the finish or a re-listen); `okAt` = the last of those whose gist was right (the finish counts); `firstGist` 0 = not
asked, 1 = not right on the very first listen, 2 = right on it; `bestLines` = most lines understood in one run. The
next re-listen is derived (`episodeDueDay`: `at > okAt` → the next day, else `RELISTEN_DAYS[stage − 1]` days after
`at`), never stored, so the merge stays a max per field.

### Store calls (`core/town/store.ts`)

- `startTownEpisode(placeId)` → `{ ok: true, place, episode, mode: 'new' | 'relisten', turns: [{ line, choices, who,
  speaker }], gist: { options, answer }, met, firstListen }` or `{ ok: false, reason: 'unknown' | 'none' }`
  ('none': nothing waits, or the next episode waits for the house: the quick chat). A lodger is never refused. Writes nothing.
- `recordEpisodeGist(right, passes)` → `{ right, firstWin, reward, tasksPaid, earned, balance, result, progress, saved }`;
  a re-listen ends with it (`result` set). Answered twice: the first answer is returned.
- `recordEpisodeLine(line, outcome)` → a `TownAnswerResult` (as `recordTownAnswer`; `review` = the `talk` card
  enrolled, `conversation` null). A line answered twice in one run is recorded once.
- `finishTownEpisode()` → `{ episodeId, placeId, mode, gistRight, gistFirstWin, lines, linesRight, lineXu, gistXu,
  finishXu, tasksPaid, earned, balance, firstFinish, stage, nextDue, daysToNext, levelTitle }` once every line is
  answered (null before); the second call returns the same result.

### Audio

Each line sends `storyLinePlayback` (the connected text: authored `say`, else the decoder's speakText, else the
written text; "Rõ từng từ": the written text at `CAREFUL_RATE`) with the speaker's voice (`SpeakOptions.voice`), so
the shipped clip for that text AND voice plays (`audioKey(mode, text, voice)`, docs/audio.md). Until the owner runs
`npm run audio:generate` for the episodes, their lines play the browser voice of the speaker's gender: never a paid
request unless Settings chose the AI voice.

### Honest limits of episodes

- **App voices, not people.** Several voices are better than one, but they are still studio-clean TTS. The result card
  says so; nothing promises native-like listening.
- **The gist is 1 of 3.** The first-listen win has a 33% chance floor like every pick here; it is a game moment, not a
  measurement.
- **A line in step 2 was heard once already** in the whole exchange (without text): its "first" outcome means one play
  of that line on its own after that. The verdict never says "nghe một lần đã hiểu" (`Episode.tsx` passes `met`), and
  nothing counts it as a first listen (§2).
- **Re-listening knows the story.** By the first re-listen the learner has read the transcript; a right gist then says
  the exchange is still followed at speed, not that it was decoded from scratch.
- **Two machines** that each finish an episode before a sync are each paid its first finish (+10), as each would be
  for a new line. The merge keeps the higher of everything, including `firstGist`.
- Not checked by ear: the pauses between turns, the voices and the clips themselves (none are generated yet).

## 10. Vòng chơi: the game loops

The owner found the town boring next to a social town game with many loops. These loops are added, under the same
rule as everything else here: **every reward comes from listening.** A fish is caught by hearing what it said; the
farm is Ôn tập; eggs come from listening milestones or from xu (which come from listening); achievements and town
projects count listening. No real money anywhere, nothing is bought with anything but xu, and xu stay a game score
(§8). Catalogs in `src/data/townGame.ts`, rules (pure) in `src/core/town/{fishing,farm,eggs,wardrobe,unlocks}.ts`,
IO and hooks for the panels in `src/core/town/gameStore.ts`. The panels themselves are `src/features/town/activities/`
(contract `activities/types.ts`).

### Câu cá (`fishing.ts`)

A cast hooks a fish; the fish SAYS one short built-in item, always with a shipped clip, and the learner picks what was
said before the line snaps:

| Item | Plays | Options |
| --- | --- | --- |
| a chunk of Cụm từ (`data/chunks`), first phenomenon = the species' | `speak(ttsText, { mode: 'connected' })` | 4 written chunks: the right one and the 3 most confusable of 8 (same phenomenon, length; never one that sounds the same) |
| one sentence of a minimal pair (`data/pairs`) | `speak(option)` mode-less, as Phân biệt âm | the item's 2–3 sentences |
| a dictation sentence (`data/sentences`) of the species' levels with its phenomenon in `focus` | `dictationAudio(line).connected`, mode 'connected', as a town conversation | 3 Vietnamese meanings (`visit choicesFor`, the sentence's topic as the pool) |

`FishItem.play` says which (`{ kind: 'clip', text, mode }` or `{ kind: 'line', line }`).

**The tip after a cast comes from the item itself** (`FishItem.tip`, `fishTip(species, entry)`; QA 2026-11-21: "tell
them" was explained with gonna / wanna, the species' examples): `{ phenomenon, label, text }`, the phenomenon always
one the item has. A chunk: the decoder's annotation of its words for the species' phenomenon, else for one of the
chunk's own labels (its rule), else the plain summary of its first label (`core/phenomena`); a minimal pair: its set's
phenomenon and the item's own `cue`; a sentence: the decoder's annotation for the species' phenomenon, else one in its
`focus`, else the first one. A test runs it over every pool item. The species' one-line `fact` stays on its album card.

**24 species** (`FISH_SPECIES`), each tied to one phenomenon, with a Vietnamese name and a one-line fact (its album card):

| Tier | Count | Items | Time (chunk / pair / sentence) | Plays | Xu (first listen / replays) |
| --- | --- | --- | --- | --- | --- |
| thường | 8, one per phenomenon | chunks | 7 / 9 / 12 s | 3 | 1 / 1 |
| hiếm | 8 | level 1–2 sentences, minimal pairs (weak-form, h-dropping, contraction) | × 0.9 | 3 | 2 / 1 |
| quý | 6 | level 3 sentences (h-dropping 2–3) | × 0.8 | 2 | 3 / 2 |
| huyền thoại | 2 (Cá Rồng Nối Âm, Cá Koi Vàng) | level 3 sentences with 3+ phenomena | × 0.75 | 2 | 5 / 3 |

- `rollCast(progress, seed, { streak })`: a tier by weight (62 / 26 / 10 / 2), a species of it (one not caught yet
  weighs twice), one of its items. A streak of catches in this tab (at most 5 counted) moves weight from thường to the
  rarer tiers (+2 / +1.5 / +0.5 per catch). Quý bites only after 3 catches, huyền thoại after 15. Deterministic
  (seeded).
- `catchOutcome(cast, { correct, plays, ms })`: caught when right, within `timeLimitMs` (from the end of the first
  play, the panel's clock) and within `maxPlays`; else `wrong` / `slow` / `replays`. `plays` 0 = `unplayed`: a guess,
  recorded nowhere.
- `applyCatch`: the species' record (`seen`, `caught`, `firstAt`, `bestMs`, `at`), the xu, the day's counters
  (`fish`, `fishFirst`, `fishXu`) and any daily task reached. **A first catch of a species pays +2. Fishing pays at
  most 30 xu a day over every browser (`FISH_DAILY_XU`); casts stay unlimited** (practice). Fishing does not keep the
  town streak (only a town line does) and does not write Ôn tập or the practice stats.
- Closing the panel with a fish on the line (`castMachine` 'abandon', `abandonAnswer`): once the fish has spoken (a
  play started) and nothing was picked, the cast is recorded as the line snapping (an escape: `seen` +1, the catch
  streak back to 0), so closing is never a free way out of a hard fish. Before the fish spoke nothing counts.
- `fishAlbum(progress)`: every species in tier order with caught / seen / record, counts per tier.

### Nông trại (`farm.ts`): the crops are the review cards

Nothing grows by itself and nothing is harvested by a click: a crop is ripe when its card of Ôn tập is due, and it is
harvested by reviewing it in Ôn tập.

- `farmPlots({ entries, store }, now)`: one plot per (kind of card, state): `wilting` (due for more than 3 days),
  `ripe` (due now), `growing` (due later today or tomorrow; `growth` 0..1 from the card's last change to its due time),
  `seedling` (created today, not due yet). Cards due after tomorrow are `resting` (counted, not on the field).
- `farmHarvest(progress, summary, now)` / `applyHarvest`: **1 xu per card reviewed in Ôn tập today
  (`summary.reviewedToday`), at most 20 cards a day over every browser (`FARM_DAILY_CARDS`), and the golden crop
  (+10, once a day) when today's review is done** (`summary.dueToday` 0 with at least one card reviewed). The golden
  day goes into `farmDays`. Stored: `daily[day][device].harvest` (the cap is over the sum of the browsers: a review
  synced from the phone is never paid twice) and `farmDays`.
- **The panel's numbers are Ôn tập's** (QA 2026-11-21: the farm said "Thu hoạch (9 cây), khoảng 6 phút", Ôn tập then
  "Phiên này: 8 mục · khoảng 5 phút"): the headline says today's count (`summary.dueToday`, Ôn tập's title), and the
  button and its minutes name the session "Thu hoạch" opens, from the same function as Ôn tập's start card
  (`features/review/sessionPlan` `nextSessionPlan` / `sessionSize`: the queue within the review budget, its own minutes
  when today is split into sessions). Split: "Thu hoạch (8 cây)", "Phiên này: 8 cây, khoảng 5 phút."
- **The field in the world** (`farmFieldLook(input, now, slots = FARM_LOOK_SLOTS)` → `{ slots: CropStage[], counts,
  ripe }`, or `fieldLook(field, slots)` from a field already computed; `CropStage` = `'empty' | 'seedling' |
  'growing' | 'ripe' | 'wilting'`): one stage per planting spot, from the same `farmPlots` the panel reads, wilting
  and ripe first, then growing, seedlings, bare soil. Fewer cards than spots: one crop per card; more: shared in
  proportion, every stage with a card keeps a spot. So a ripe crop in the world is a card due in Ôn tập, and with
  nothing in the panel's "Đã chín" the world shows no ripe crop.

### Tiệm trứng (`eggs.ts`)

- **Eggs earned by listening** (`eggGrantsDue`, granted with every write): `gist:<episode>` the gist right on the very
  first listen; `fish:<species>` the first catch of a hiếm / quý / huyền thoại species; `farm:<day>` the golden crop;
  `perfect:<day>` a quick chat with all 5 lines right (one a day); `streak:<day>` a town streak reaching 7, 14, 21 …
  days. About two a day at most. Only 400 active days are kept (`DAYS_KEEP`), so once the list is full the oldest run
  may have begun before its first kept day: that run counts on from its last streak egg already given (in steps of 7),
  every other run from its own first day (`streakMilestones(days, 7, anchors)`). A milestone day never moves once
  given, so it is given once (tested over 500 days in a row).
- **Eggs bought**: 40 xu (`EGG_COST`), from the balance like a decoration (`economy spentTotal` counts them).
- **Hatching** (`hatch` / `applyHatch`): a tier by weight 60 / 28 / 9 / 3, an item of it (one not owned yet weighs
  three times more); **at least one quý-or-better every 10 eggs of a browser** (the pity rule, `EGG_PITY`); an item
  owned already gives its tier's xu instead (4 / 8 / 15 / 30: always less than an egg, so buying eggs never makes xu).
  The result of an egg is fixed by (browser, number of its egg): a reload never re-rolls.
- **Loot** (`LOOT`, 35 items): 8 pets (chó con, vịt, mèo mướp, gà con, thỏ, rùa, cáo, gấu trúc), 9 hats (mũ len, mũ
  rơm, nón lá, mũ lưỡi trai, vòng hoa, mũ đầu bếp, mũ cao bồi, mũ phù thủy, vương miện), 10 outfit colours (`color` is
  a canvas colour for the engine), 8 titles. Every kind has every tier. The town's cat stays a decoration.

### Tủ đồ (`wardrobe.ts`)

`equip(progress, slot, id | null, now)` wears something owned in `hat` / `outfit` / `pet` / `title`. The look is a
value replaced as a whole, so it carries its own change time (`look.at`, moved on by at least 1 ms per change); the
merge keeps the look changed last, whole (never the hat of one machine and the pet of the other). Titles that can be
worn (`availableTitles`): every town level reached (`level-<n>`), the achievements and projects recorded, the egg
titles owned. `lookView(progress)` resolves it for the engine; something worn that is not owned on this machine yet
(a look synced before its item) is drawn as nothing.

### Album, thành tích, danh hiệu, dự án (`unlocks.ts`)

- **34 achievements** (`ACHIEVEMENTS`), each with a title: lines understood (10 / 50 / 150 / 300), on the first listen
  (25 / 100 / 250; quick-chat lines only, an episode's line never is, §2), gists right on the first listen (1, "Tai thính" 10), episodes (1 / 10 / all: "Người kể chuyện"),
  10 re-listens, fish (1 / 50 / 200), species (half: "Nhà sưu tầm", all), a huyền thoại fish, every species of one
  phenomenon (eight "Bậc thầy …": nối âm, âm yếu, chữ T, gonna, nuốt âm, hòa âm, mất H, rút gọn), farm days (1 / "Không
  bỏ cây nào" 7 / 30), 25 mature review cards ("Vườn lâu năm", needs Ôn tập facts), best streak (7 / 30), 10 days with
  a perfect chat.
- **5 town projects** (`TOWN_PROJECTS`), long goals with a progress bar, each adding a permanent world decoration
  (`decoration`, drawn by the engine) and a title: Thắp đèn quanh hồ (100 lines, `proj-lake-lights`), Lễ hội mùa thu
  (10 episodes, `proj-festival`), Bến cá mới (60 fish, `proj-pier`), Vườn cộng đồng (10 farm days, `proj-garden`),
  Tháp đồng hồ (150 lines on the first listen, `proj-clock-tower`).
- `townMetrics` → `achievementsUnlocked` / `projectsDone` (pure, what the totals reach now) → `settleTown` (with every
  write: grants the eggs due, records the new achievements and projects in `unlocks` with the time) →
  `achievementsView` / `projectsView` (value, target, 0..1, `unlockedAt`), `projectDecorations`.
- Celebrations: what a write newly unlocks is queued in the store (`useTownCelebrations()`, `townCelebrations()`,
  `clearTownCelebrations(keys?)`; page state of the tab), whichever call made the write (an answer, an episode, a
  cast, a harvest), with a Vietnamese `label` and `detail`.

### Daily tasks (`daily.ts`)

Three a day from a pool, drawn by the local day (`dailyTaskIds`): one is always `lines` or `first`, two others from
the rest. **The first write of the day on a browser fixes them** (`fixDayTasks`, stored as `daily[day][device].tasks`;
the store fixes them from the progress before that write, so a place built by it does not count yet), so nothing
later that day redraws them: not a place built, not a sync. Until that first write the list shown is the draw as it
would be fixed now. Only the fixed tasks pay, and never more than three a day (a row of an older build that paid three
already pays no fourth).

| id | Label | Goal | Xu |
| --- | --- | --- | --- |
| `talk` | Trò chuyện với 2 người dân | 2 residents | 5 |
| `lines` | Hiểu 8 câu | 8 | 8 |
| `first` | Hiểu 4 câu ngay lần nghe đầu | 4 (quick-chat lines only, §2) | 10 |
| `fish` | Câu được 5 con cá | 5 | 6 |
| `fish-first` | Câu 3 con cá ngay lần nghe đầu | 3 | 8 |
| `harvest` | Thu hoạch 5 cây ở nông trại | 5 cards paid as a harvest | 6 |
| `episode` | Nghe trọn 1 tập chuyện | a finish or a re-listen | 8 |

A day pays 17 to 26 xu (`DAILY_TASKS_XU` = 26, before: 23). A task enters the draw only when it can be done
(`eligibleTasks`): `harvest` once the learner has harvested on an earlier day, `episode` while an episode that can be heard
(episode 1 of any place, a later one at a built place) is not heard through (or one heard through today). A task paid
today always stays in the list. Each browser fixes its own three: two browsers whose first writes saw different
eligible tasks (say the farm on one only) can show different lists that day.

### Economy at a glance (a day, every browser together)

| Source | Xu |
| --- | --- |
| conversations and episodes | as before (§3, §9), uncapped |
| daily tasks | 17–26 |
| fishing | ≤ 30 (`FISH_DAILY_XU`) |
| the farm | ≤ 20 cards + 10 golden |
| duplicate items from eggs | 4–30 per duplicate (only from eggs, which cost 40 or were earned) |

Spending: places 20–110, decorations 8–40, an egg 40.

### Stored (`progress.ts`, version 4)

```ts
fish:     { [speciesId]: { seen, caught, firstAt, bestMs, at } },   // max of the counts and of `at`, min of firstAt / bestMs (> 0)
farmDays: string[],                                                  // union, newest 400
eggs:     { grants: string[], bought: { [device]: n }, hatched: { [device]: n }, rare: { [device]: n } },   // union; max per device
owned:    { [itemId]: firstAt },                                     // union, min of the time
look:     { hat, outfit, pet, title, at },                           // the later `at` wins; a tie: the larger canonical string
unlocks:  { [achievementOrProjectId]: firstAt },                     // union, min of the time
daily[day][device]: { …, fish?, fishFirst?, fishXu?, harvest?, eps?, perfect? }   // optional counters, max
daily[day][device].tasks?: string[]                                  // the day's fixed tasks; none takes the other's, two lists: the one whose ids come first
```

Idempotent, commutative, associative (`syncMerge.props.test.ts` generates version 2–4 towns with junk in every new
field). A version 3 value reads with none of it; its first version 4 write grants the eggs and records the
achievements the stored listening already earned (they are celebrated then). A machine still on a version 3 build
writes the value back without the new fields; the account sync brings them back (unions), but until it runs the new
build its balance does not subtract the eggs bought. Known limits: a species caught on two machines before a sync
counts the larger of the two catch counts, not the sum; two browsers hatching the same egg before a sync each keep
their item (eggs in hand never go below 0); `rare` / `hatched` are per browser, so the pity rule is per browser.
**Honest limit of the per-browser counters (by design):** two machines used offline before a sync can each hatch the
same earned egg, each spend the same xu (the balance can then read below 0 and shows 0 until more is earned) and each
take the day's harvest pay up to the cap; the sync keeps both sides' results rather than undoing one. It costs a few
game xu, never listening data.

**Older and newer builds.** A build reads any version. A value written by a NEWER build (`version` above this
build's 4) keeps its unknown top-level fields and its version through parse, merge and every write (`townExtras`;
two copies that both carry one keep one of them whole, the larger JSON text, so the laws hold), so this build relays a
newer build's fields instead of stripping them. Fields a newer build adds INSIDE known ones (a new counter in a daily
row) are still dropped, and the guard only exists from this build on: **a build from before 2026-11-21 (the version 3
web deploy and every old portable copy) strips all version 4 fields when it writes through account sync.** The newer
machine brings them back at its next sync (unions; the look by its time), but a machine set up fresh from the account in
between starts without them. So: replace every portable copy (OneDrive `NgheNoiAm` folder and any other) with a new
build, and reload any open tab of the web app once the deploy is live, before playing on more than one machine.

### What the panels call (`gameStore.ts`)

- `useTownGame()` → `{ balance, eggs: { inHand, cost, canBuy, missing, toPity, odds, grants }, album, fishXuLeft,
  owned, look, titles, achievements, projects, decorations }` (live; `townGameView(progress, now, device)` is the pure
  version).
- `startCast(now?)` → `FishCast` (writes nothing) / `finishCast(cast, { correct, plays, ms }, now?)` → `{ outcome, xu,
  capped, newSpecies, record, tasksPaid, earned, balance, streak, celebrations, saved }` (a cast answered twice is
  recorded once). `fishingStreak()`.
- `useTownFarm()` → `{ field, harvest }` (live from Ôn tập) / `claimHarvest(now?)` → `{ cards, xu, golden, tasksPaid,
  earned, balance, celebrations, saved }`.
- `buyTownEgg(now?)` → `{ ok, balance, inHand, … }` or `{ ok: false, reason: 'poor' | 'device', missing }`;
  `hatchTownEgg(now?)` → `{ ok, hatch: { item, tier, duplicate, xu, pity, n }, balance, inHand, … }` or `{ ok: false,
  reason: 'no-egg' }`.
- `equipTownItem(slot, id | null, now?)` → `{ ok: true, look }` or `{ ok: false, reason: 'not-owned' }`;
  `townLookView()` for the engine.
- `checkTownUnlocks(now?)`: records the goals that need Ôn tập facts ("Vườn lâu năm"); writes nothing when nothing is
  new.

### The extras in 3D

Built in code like the rest of the town (§7), shown in the world and, through the shared offscreen renderer, in the
panels (`three/loot3d.ts`: the egg shop's reveal, the wardrobe's tiles and its live preview).

- **Pets** (8, `three/chars/pets.ts`): a puppy, a duck, a tabby, a chick, a rabbit, a turtle, a fox, a panda
  cub, plus the town's cat. One skinned mesh each, bead eyes that blink, a gait driven by the distance walked (trot,
  waddle, hop, crawl) and idle life (tail, ears, looking about, sitting down after a while).
- **Hats** (9, `three/chars/hats.ts`): fitted over each hair style and carried by the head bone, so they nod, shake
  and walk with the player.
- **Outfit colours**: `setOutfit(color)` paints the player's top in the loot item's colour (`LootItem.color`).
  An avatar's file arrives after the player is dressed, so `wearVrm` puts on what is worn by then (`outfitColor`, like
  `hatId`; `vrmOutfit.test.ts`).
- **Project decorations** (`scene/props3d.ts buildProject`; where they stand: `engine/extraDecor.ts`, tested to be
  in the world; nothing there blocks a tile): Thắp đèn quanh hồ = five lotus lanterns floating on the lake, lit at
  night; Lễ hội mùa thu = a stage on the open meadow south of the plaza (23.3, 30.6); Bến cá mới = the pier goes on
  over the water from its old end (12.15, 15.5); Vườn cộng đồng = raised beds behind the boarding house (2, 29); Tháp
  đồng hồ = a clock tower where the lake path comes in, beside Leo's pavilion (16.4, 17.6).

### The panels (`src/features/town/activities/`)

- **Tiệm trứng** (`EggPanel.tsx`, `eggs/`): the egg (game art, `eggs/eggArt.ts`), how many are in hand, ONE primary
  button ("Ấp trứng (còn n quả)" with an egg, else "Mua trứng · 40 xu", disabled when short, with what is missing),
  "Mua thêm" as a ghost button, the pity line ("Còn n quả nữa là chắc chắn có một món Quý trở lên"), the five ways eggs
  are given for listening with how many came of each, and a closed "Tỉ lệ ra đồ, nói thật" (60 / 28 / 9 / 3 %, what a
  duplicate gives, that buying never makes xu, that it is all cosmetic). Hatching is a show (`eggModel.hatchPhase`):
  the egg wobbles (0–1.1 s), cracks (to 1.75 s), bursts in its tier's light, and the item appears with "Mới!" or "Đã
  có" (its xu fly to the counter through `onReward`), its kind, tier and name, and "Đội ngay / Mặc ngay / Dắt theo /
  Đeo danh hiệu". Under reduced motion it appears after 0.35 s. Sounds through `playSfx` when sound is on.
- **Tủ đồ** (`WardrobePanel.tsx`, `wardrobe/`): the player drawn live in 3D (`three/loot3d.ts`: his hat, the outfit
  colour, the pet beside him, breathing and blinking), the title worn; tabs Mũ / Áo / Thú cưng / Danh hiệu. Owned items are tiles that wear
  at a click (`equipTownItem`), the first tile wears nothing; items not owned are silhouettes ("Chưa có" and the tier).
  Titles: every title available, the egg titles not owned as locked rows, and how many more come from achievements,
  projects and levels. Pictures: `eggs/LootPicture.tsx` (a pet whole, a hat on the player's head, the player in an
  outfit, a title as a ribbon icon; still pictures cached, the reveal alive; also used by the egg shop's reveal).
  With the people look 'anime' (owner, 2026-12-10: "sao đang là anime3d mà hiện model cũ?") the learner in these
  pictures is their VRoid avatar, as in the town: ONE avatar (`three/chars/lootAvatar.ts`, read through
  `portrait.ts dressAvatar`, smiling) held while a picture of them is on screen and freed 45 s after the last (or on
  leaving the town); each picture puts its own hat (`putHat`) and outfit on it just before it draws. An outfit reads
  as the colour of the avatar's top (the learner's avatar is a tintable base: `vrmBody setOutfit`), exactly as it is
  worn in the town. Until the avatar is there a picture is a quiet block (`is-waiting`), never the code body; a file
  that does not load gives the code body back for the visit. The pets beside it are sized as in the town (`petScale`).
  The classic look is as before.
- **Sưu tầm** (`AlbumPanel.tsx`, `album/`): calls `checkTownUnlocks()` when it opens. Thành tích (folded on
  2026-11-23, the owner found 34 rows "scroll dài quá"): one row per chain (`albumChains`: the achievements of one
  metric, 10 → 50 → 150 → 300 câu, the eight "Bậc thầy" side by side; 13 rows), showing the step to work on (the
  locked one closest to done: name, blurb, a bar with "37 / 100 câu" beside it) and a dot per step (filled = reached);
  chains closest to done first, finished chains last ("Xong cả chuỗi" and the last title). The reached ones, newest
  first with title and date, are folded in a closed "Đã đạt (n)". Dự án: each
  project with its bar, what it adds to the town and where, its title. Cá: species caught per tier and in all, and a
  pointer to Chơi → Câu cá (the fish panel owns the album itself).
- **Celebrations** (`album/Celebrations.tsx`, shown by TownPage and CityPage): the oldest entry of
  `useTownCelebrations()` as a card under the HUD counters, confetti over the player and a sound. An achievement names
  its title, a project what it adds to the town and where, an egg why it came and that it opens in Tiệm trứng. Since
  2026-12-10 (owner: "sao mấy cái tour guide ẩn đi nhanh vậy? tao còn chưa đọc nó là cái gì"): the FIRST card of each
  kind on a browser (egg, achievement, project, friend: `townUi.taught`) teaches where to go, so it stays until it is
  closed or acted on, with a soft button to go there in the town ("Tới Tiệm trứng", "Mở Tủ đồ", "Mở Sổ tay"); later
  ones leave after a reading time from their length (`features/town/readingTime.ts`: 7–16 s), held while hovered or
  focused. The queue waits (nothing is lost) while an activity panel is open, and on a phone during a talk; cards come
  one at a time, and the "Mới mở" card of §10b waits while a celebration is up. The page's passing toast
  (`TownToast.tsx`, town and Westbay) uses the same reading time and hold, and counts only while it is on screen.

Checked in headless Edge only (1600×900, 390×844, 375×812, light and dark; seeded towns: rich, poor, a celebration
queue): no horizontal scroll in the panels. Nobody has watched a hatching, heard its sounds or judged the pets and hats
in motion.

### Honest limits of the loops

- **Fishing is a game.** 4 written chunks have a 25% floor, a minimal pair 33–50% (most pair items have 2 sentences),
  3 meanings 33%. A catch, a species, a title are game scores, never a measurement; the measurements stay "Nghe 1 lần
  là đúng" in Chép chính tả and Video thật, and Kiểm tra định kỳ. The written chunk options can be matched from a
  single sound; the time limit is what makes it about hearing, and it was never tuned with a person.
- **The farm pays for reviewing, not for remembering.** A card reviewed and missed pays like one remembered; the
  golden crop means today's sessions are done, not that the cards are known.
- **Eggs, pets and hats are cosmetics.** They change nothing in what is said or how it counts.
- Not seen by a person yet: the egg shop, the wardrobe and the album exist (above) but were only looked at as
  screenshots, so none of the numbers above (times, odds, caps, prices) was tried in play.

### 10b. "Chơi" opens bit by bit (2026-12-10)

Owner: "mới vào có một đống thứ này mày không thấy hơi ngột à? không mở khoá theo thời gian dạng đến một thời điểm nào
đó thì tour cho người chơi biết". A new player saw all fourteen tiles at once, Kỷ niệm with no picture and Gara with no
xu among them. Now the menu starts with three and each other tile opens at its natural moment, read from what is
already stored and synced (no new synced key). Rules pure in `core/town/playMenu.ts` (tested); the page's hook
`features/town/playMenuUi.ts usePlayMenu`; the card `features/town/PlayTour.tsx`.

| Tile | Opens when | |
|---|---|---|
| Phụ quầy cà phê, Sổ tay, Nhân vật | from the start | |
| Giao hàng cho Emma | Emma's episode 1 heard through (`cafe-1`) | her orders come after it |
| Tiệm trứng | the first egg (earned or bought) | |
| Câu cá, Tiệm quà | the second day in town, or 3 episodes heard through | a heavy first day is not held back |
| Tủ đồ | a hat, outfit or pet owned, or a title from an achievement or project | an achievement's card says "wear the title in Tủ đồ" |
| Nông trại | the third day, with cards in Ôn tập | |
| Sưu tầm | the first achievement | |
| Vụ án ở thị trấn | the fourth day | |
| Gara | a ride owned, or the third day with xu for the cheapest (60) | the brief's "owns a car" would be circular: cars are bought in it |
| Hẹn hò & gia đình | 3 hearts with somebody (`LOVE_MENU_HEARTS`) | a confession still needs 8 |
| Kỷ niệm | a CG seen, or a romance begun (its pictures count, `cg.ts cgSeenInBook`) | |
| Nhà của bạn | the house owned, or 600 xu for it | the for-sale sign in the world opens it always |
| Nhắn tin | unchanged: an AI key and somebody close enough (`features/chat/access`) | |

"Days" are the days a line was heard (`progress.days`, synced) with today counted. An activity with data of the
player's own (a fish caught, a gift bought, a case chapter, a café shift, a farm day, a delivery, a courtship) is open
whatever the schedule says.

- **Nothing closes again, and nobody loses access.** This browser remembers what it has seen open (`townUi.menu.known`,
  device-local); the menu shows what is open now OR known. The FIRST look of a browser (`known` null: an existing
  player on this build, a second machine) takes in silently everything the data opens: no dots, no cards. The owner's
  town (many days, episodes, eggs, hearts, 600+ xu) opens everything but Kỷ niệm (no romance yet), tested.
- **The admin sandbox** shows every tile (`menuShown(…, ADMIN)`), with no card.
- **The card.** When a tile opens, one calm card where Leo's welcome sits: the tile's icon, "Mới mở: <tên>", one
  line on what it is and where, "Thử ngay" (the one primary: walks there and opens it) and "Để sau" (no card again;
  the dot stays). At most ONE card a visit (a page load), 1.5 s after free play settles; never in a talk, a panel, the
  build sheet, the map, the gift sheet, the affection wheel or Leo's welcome, nor while the player stands beside
  somebody or something, beside a vehicle or on one (1.5 s of calm, read from `rideState()`); the main button (on a phone the one to the suggested person, up nearly all the time) waits
  while the card is up: one primary on screen. The others wait for the next visit,
  in the table's order. The minimap steps aside while it is up (on a phone it sat on the card).
- **Nothing covers a card (2026-12-11).** On the owner's phone (390 px, English) "Just take it" / "Rent · 5 xu" sat on
  the lower half of "New: Deliveries for Emma" and hid its buttons. The rules now: a card at the bottom (Leo's welcome,
  a tour card, how a delivery ended: TownPage `bottomCard`) makes the ride's buttons, the vehicle's radio and a keeper's
  shout wait; on a stage ≤ 720 px the ride row stands level with the minimap above the main button (two lines of a
  phone's main button fit under it; a job's strip in Westbay stands above the main button and the ride row waits, or,
  with no main button, above the ride row, a vehicle in reach or not: `skin.css`, 2026-12-23, not seen), never wider than the room beside the minimap: a long label ends in "…" and the
  pair "Lấy luôn" / "Thuê" wraps upward. At the top, the quest followed and the order carried share one column
  (`.town-topleft`: the chip under the quest; it sat on the quest card before), the passing toast sits above both (on
  a phone it was drawn under the quest card) and waits while a celebration's card is up. Seen at 375 × 812 (EN light,
  VI dark) on the software renderer: tour card beside a hire bike with no ride buttons, then "Later" and the pair
  wrapped clear of the minimap; the chip under the quest card. The toast's layering was not caught on a picture.
- **The dot.** A tile opened lately carries a dot until it is first opened, and "Chơi" itself carries one while any
  does. Opening it any way (the menu, the card, another panel's button, a link, its spot in the world) clears it.
- **No dead ends.** Every way in that is the natural one still opens a tile not yet in the menu, and then it stays
  there: its spot in the world (pier, field, kiosk, inn, board), the for-sale sign, the gift picker's "Tới Tiệm quà",
  the café's and the case's buttons, the delivery card, Sổ tay's "Nhắn tin". A link `?activity=<id>` to a tile still
  to open does not open it: one line says when it opens (`lockedLine`: "Câu cá chưa mở. Mở từ ngày thứ hai…").
  The quests of Emma's orders and of the cases wait until those tiles are open; the "Hẹn hò" button beside a resident
  waits for Hẹn hò & gia đình. The menu's foot says "Còn vài thứ nữa sẽ mở dần khi bạn chơi." while any are to come;
  a group with nothing open yet is left out.
- **Not checked:** nobody has played a new town from day one through this schedule; the days and thresholds are
  guesses like every number of the game. The card and the menu were seen at 375 px in the built app (pictures in the
  session's scratchpad), not on a phone.

## 11. Bản đồ: the map of the whole town (2026-11-21)

The owner asked to see the whole town at once ("thêm bản đồ vào đi tao muốn xem toàn diện map"). Code in
`src/features/town/map/`; nothing in it is stored.

### The full map (`TownMap.tsx`)

- **Opening:** the HUD's "Bản đồ" (lucide Map; only its icon on a stage narrower than 740 px), the M key (not while
  typing or with a dialog open), or a click on the minimap. M, Esc and ✕ close it (Esc first drops what was picked).
  It covers the stage (in full screen too), the stage takes no input meanwhile (`paused`), and the main button at the
  bottom, Leo's welcome and the minimap step away so the card's button is the one primary on screen. Opening it gives
  up a talk still being walked to; in a conversation it waits. Focus goes to the map, and back to the HUD button or
  the town when it closes.
- **The picture** (`drawMap.ts`, a canvas, redrawn only when the view, the town or the theme changes; about 1.5 ms):
  the island from the world data, seen from high up at a slant (`MAP_TILT` 0.6) and never turned with the camera:
  it always lies the default way, like the minimap (owner, 2026-11-23) (`mapView.ts`: at the default turn the tile (0, 0) is the
  top corner, as in town). Grass with an earth cliff under its near edges, the lake, the paths and the plaza, the farm's
  fields, trees as soft round crowns (blossom trees once bought), the fountain once bought, and the houses as small
  blocks with walls and roofs in each place's colours (`PLACE_ART`, the 3D recipes' colours). Honest about building:
  a built place stands in colour; the lots on offer are building sites (a plot of sand with a dashed rim, like the
  site in town); every other lot is only a faint dotted outline on the grass. Game art like the rest of the canvas
  (palette3d colours, sunk into dusk by `ink` at night, the sky of `engine/palette.ts` round the island).
- **Over it, as DOM** (tokens, `map.css`, prefix `town-map-`): the parts of town (`WORLD_DISTRICTS`, quiet capitals;
  a district named like a place, Quảng trường and Bến xe, is left to the place), the places' names as small chips
  (built solid, lots dashed and muted; a button each), "Nhà trọ", the five activities as round icons, the residents
  as small portraits where they stand now (faint while indoors), a badge only on the one the main button suggests
  (whatever waits there: "!", an episode, a re-listen) and on every re-listen that is due (`mapBadges` in
  `mapCard.ts`, tested; since 2026-11-21: early on nearly every face had an episode badge, which said nothing), those
  drawn over the names, with one legend line under the title ("Nên gặp tiếp", "Nên gặp tiếp: đến hạn nghe lại",
  "Đến hạn nghe lại": `badgeLegend`); what waits elsewhere is in the card of whoever is picked, the walk's goal, and the player as a round arrow the way they face. Names are placed by priority
  (`mapLabels.ts`: built places, then districts, building sites, the boarding house, other lots; each tries a few
  sides, a district a few spots in its box) and a name that would cover another name, an activity's icon or the map's
  own buttons is left out until zooming in makes room. Names lie over the residents; the player over everything.
- **Live:** every animation frame the map reads `mapSnapshot()` from the stage and moves the player, the residents and
  the goal (direct style writes, no React render per frame).
- **Looking round:** drag (mouse, a finger), the wheel and a pinch zoom round the pointer, the arrow keys pan, + and −
  zoom, and the buttons on the right zoom and come back to the player. The zoom stays between a little less than the
  whole town and houses a thumb wide, the middle of the view over the town (`scaleLimits`, `clampView`). It opens on
  the whole town where that is readable (11 px a tile and up, `MAP_READABLE`: a laptop), else at that zoom centred
  on the player (a phone; the "Bản đồ" button is the way in there).

### Picking and going (`mapCard.ts`, `mapHit.ts`, `mapGeo.ts`)

- A click on a name, a house (roof and walls, `hitMap` over the drawn outline, the nearer one first), an activity's
  icon or prop (the pier, the fields, the kiosk, the boarding house, the board), a resident, or bare ground (a pin)
  opens a small card: the place and who lives there and where they are now ("Emma đang ở Phố chợ", from the district
  under her), what waits ("Tập 1 · …", "Nghe lại tập 2 · …", "Có câu chưa nghe hiểu"), for an empty lot "Đất trống"
  and its price ("Xây · 30 xu · còn thiếu 10 xu"); an activity its blurb; bare ground the district's name and "Đi tới đây".
  Nothing on the lake or off the island.
- Two buttons, exactly one primary: **Đi tới** (the normal click walk: a place's door, beside a resident who waits,
  an activity's spot, a tile; the map closes and the camera follows) and **Đến ngay** (the map dissolves while the
  town dips to dark, the player is put there and the camera is on them at once; residents stay where they are; a
  plain cut under reduced motion). "Đến ngay" is the primary for somewhere more than 12 tiles from the player
  (`WARP_FAR`), "Đi tới" nearer. Neither opens anything on arrival: the main button at the bottom then offers the
  talk, the build or the activity as usual.
- Where "Đến ngay" puts the player (`warpSpot`): a place's door tile looking out to the street; a free tile beside
  the resident (across the screen from them first) looking at them; an activity's spot looking at it; the tile (or
  the walkable one nearest to it) keeping the heading. Never on somebody.

### The minimap (`MiniMap.tsx`)

A round map, 132 px, in the stage's bottom-left corner on a wide stage: the streets round the player (11 tiles to the
rim), straight down, always turned the default way (the farm towards the top right), whatever the camera's turn (until
2026-11-22 it turned with the camera; the owner wanted it fixed once the camera could turn all the way round), the residents as dots in their house's roof colour with a ring in their marker's colour for the suggested one
and a re-listen that is due (as on the map),
and the player as an arrow in the middle. Drawn only when something moved (about 0.2 ms). A click opens the full map.
Hidden on a phone (≤ 720 px: the HUD button is enough), during a conversation, a panel or Leo's welcome, and while the
map is open.

### The stage handle (`engine/stage.ts`)

- `mapSnapshot(): MapSnapshot | null`: the player (`x`, `y`, `heading`), the residents (`id`, `x`, `y`, `marker`,
  `inside`), the walk's `goal`, `cameraYaw`, `away` (a room or a dip on the stage). Null without a world.
- `travelTo(target, 'walk' | 'warp', then?)`: `target` = `{ kind: 'place' | 'resident', id }`,
  `{ kind: 'activity', id }` or `{ kind: 'tile', x, y }`. Walk goes through the sim's own walks (`walkToDoor`,
  `walkToResident`, `walkToActivity`, `walkToTile`); warp works out `warpSpot` and calls the engine's
  `warpPlayer(at, heading, then?)` (a dip, `sim.placePlayer`, the camera snapped; refused while a talk is staged, a
  room or a dip is on). The engine also gives `mapView()` (its yaw, whether the town is off the stage).

### Without the 3D town

The map is not offered on the page without the world (`flat`): there is nowhere to walk or warp to and nobody
standing anywhere, and the list of residents already shows everyone with what waits; a still picture would be a
second, slower way to the same conversations.

### Checked, and not

Checked in headless Edge with the GPU (1600×900 and 390×844, light and dark, a fresh and a seeded town, full screen):
opening by M, the button and the minimap, drag, wheel, pinch, arrow keys (the player stays put), picking a place, a
resident, an activity, a building site and bare ground, "Đi tới" and "Đến ngay", Esc and M closing, the minimap while
walking and after turning the camera; no console errors, no horizontal scroll. Not checked: by a person, on a real
phone or a touch laptop, with a screen reader; whether the names left out at the whole-town zoom are the right ones;
whether 12 tiles is the right distance for "Đến ngay" to become the main button (a guess). The badges only on the
suggested resident and the re-listens, and the legend, were checked the same way on 2026-11-21 (1600×900 day and
night, 390×844 night).

### Far talks (2026-11-21)

A talk whose setting is further than `WARP_FAR` (12 tiles, as the crow flies) from where the player stands goes there
through the dark, like the map's "Đến ngay", never by a walk of ten seconds and more (`talkIsFar` in `engine3d.ts
talkAt`: the staged talk is `cut`, both are put in place at the dark: at the room's door and into the room, or at
their spots outside); nearer, both walk there as before. It holds however the talk begins (the main button "Tới gặp
Emma · Tập 1", a click, E, the hidden list); the button's words do not change. Checked in headless Edge: from the far
south-east corner "Tới gặp Leo · Tập 1" dipped and had the two on the plaza 0.8 s later.

## 12. Thân thiết: residents who remember (2026-11-21)

Owner: "gamification dạng context tăng thiện cảm với npc chứ không chỉ là giao tiếp đơn thuần rồi sau đó quên luôn".
Each resident now has a relationship that grows with what the learner HEARS from them, and remembers what was said:
episodes 3+ (each resident's arc, `src/data/stories/<placeId>.ts`, contract `ResidentArc` in `core/town/story.ts`),
choices in those episodes, facts, gifts, greetings, a Sổ tay. Rules in `core/town/friendship.ts` (pure), store calls in
`core/town/store.ts`, UI in `src/features/town/friends/` and the activities `gifts` / `journal`.

### Points and hearts

Friendship points per resident, 0..2000; a heart per 100 (0..10 hearts), then a golden one per 100 (§36c). Every point comes from listening to them (or
from a gift chosen from what they said they like). Nothing decays.

| What | Points | Kept as |
| --- | --- | --- |
| an episode heard through, the first time | +60 | derived from `episodes` (stage ≥ 1) |
| … its gist right on the very first listen | +30 | derived (`firstGist` 2) |
| a re-listen with the gist right | +10 | derived (one per stage after the finish) |
| a choice in an episode | the option's `points` (−20…+30) | derived from `choices` (the first pick) |
| a quick chat with at least 3 of 5 lines understood | +15, once per resident a day | `friends[placeId].up[device]`, `daily…bond` |
| the first finished conversation of the day with them (quick chat, episode, re-listen) | +5 | `friends…up` (reads `daily…met`) |
| a gift: loved / liked / neutral / disliked | +80 / +40 / +10 / −20, one per resident a day | `friends…up` / `down`, `daily…gifted` |

`friendPoints = clamp(0, 2000, derived + Σ up − Σ down)`. A write never takes the score below 0 (a loss takes only what
is there) nor above 2000. Hearts are a game score: the Sổ tay and the hearts' popover say so ("điểm trò chơi, không đo
khả năng nghe"). The old 0..5 "hearts" from the share of a place's sentences understood (`economy.placeHearts`,
`PlaceView.hearts`) stay for the stats only; the screen shows friendship hearts (`PlaceView.friend`), and
`TownAnswerResult.heartsBefore / heartsAfter` are friendship hearts now.

Heart titles (`friendTitle`): 0 người lạ, 1–2 người quen, 3–4 bạn, 5–6 bạn tốt, 7–9 bạn thân, 10 tri kỷ. A write that
raises a resident's hearts queues a celebration (`kind: 'friend'`: "Emma giờ coi bạn là bạn thân!" when the title
changes, else "Thân với Emma hơn"; detail "Thân thiết: 4/10 tim"), shown by the same banner as achievements.

### Episodes 3+ and what they wait for

`TOWN_STORIES` = `BASE_STORIES` (episodes 1–2, `data/townStories.ts`) + every arc's episodes. Ids, review cards
(`talk:<lineId>`), the order, re-listens and xu work as for 1–2. An episode is open when the one before it is finished,
the place is built (from episode 2 on: `needsHome`) and its `requires` is met: `hearts` (friendship hearts at least)
and `facts` (all known): `episodes.isEpisodeUnlocked`, `friendship.episodeNeeds`. When only friendship holds the next one
back, `PlaceView.friendEpisode = { order, title, hearts, facts }`, and the map card, the flat list and the Sổ tay say
"Tập 3 · Cần 2 tim" (the conversation is the quick chat meanwhile). Every arc's episode 3 needs 2 hearts and the two
first episodes give at most 190 points, so a quick chat, a re-listen or a gift comes first.

### Choices and variants

- A `you` line with `choices`: in the whole listens (steps 1 and 3) the option chosen before plays, else option 0.
  Line by line, the learner first understands the resident's line before it (as always), then picks what to answer by
  its Vietnamese `intent` (2–3 cards, keys 1–3), then hears that option in the player's voice and sees how it is said
  and what it means (`friends/ChoiceTurn.tsx`). No meaning to pick on that line (it is the learner's own); it is not
  counted in "Hiểu n/m câu".
- Only the first pick of a line ever counts (`choices[lineId] = { o, at }`: its points and its `learn` facts). A replay
  shows "Lần trước bạn đã chọn:" with that option and plays it; the whole listens play it too.
- A line with `variants`: the first variant whose `if` fact is known is said instead (order = priority), in every step,
  re-resolved after a pick in the same run (`storyLines.resolveEpisode`, `store.episodeTurns`, the pick returns the new
  turns).
- Every option and variant is a line of its own: id `<lineId>-a|b|c` / `<lineId>-v1…`, its own clip in its speaker's
  voice, its own review card `talk:<id>` on a miss, its own record in `lines`; the wrong meanings of a line are never
  another form of the same moment (`episodes.storyChoices`).

### Facts

`facts[factId] = firstAt` (`<placeId>:<slug>` about a resident, `you:<slug>` about the learner). Learned by a choice (its
`learn`) at the pick, and by finishing an episode (its `learn`) with the write (`friendship.settleFacts` runs on every
write, so a finish on another machine, or before this build, teaches them too). Never forgotten. A fact with a `gift`
shows that taste in the Sổ tay only once it is known: the shop never says who likes what, so a gift is a listening
test, not a guess.

### Gifts

- **Tiệm quà** (activity `gifts`, no spot in the world: the HUD's "Chơi"): the 20 gifts of `data/townGifts.ts` for 5–18
  xu each, as small tiles two or more to a row (name; English and price on one line; a tap buys one; 2026-11-23, the
  owner found the one-per-row list too long), the rules folded in a closed "Tặng quà thế nào?", what was bought said
  under the balance. A panel and not a tab of the build sheet: building is about the town, gifts are about people, and the other
  shop (Tiệm trứng) is an activity panel too. `gifts.bought[giftId][device]`; the balance subtracts them
  (`economy.spentTotal`).
- **Tặng quà**: standing next to a resident (a second button beside the main one at the bottom, only with a gift in
  hand and none given to them today; on a phone the icon alone), or from a conversation's result card. Pick a gift →
  the resident's voiced reaction (`reactions.loves|likes|neutral|dislikes`, their voice, played on the click) with an
  emote over their head (heart / smile / meh / frown, `engine/draw/overlay`), the points rising, a toast. The
  reaction's words come on "Xem chữ": listening first. One gift per resident per local day on all browsers
  (`daily…gifted`); gifts in hand = bought − given.

### Greetings

Stopping next to a resident in free play (the stage's `near`: within 1.6 tiles, the player still), after 350 ms the
resident waves and says one short voiced line (`friends/useGreeting.ts`, `friendship.pickGreeting`): a memory callback
(`if` a known fact) while it is news, else the highest `tier` (0 / 3 / 7) at most their hearts; never the same line
twice in a row. A memory greeting is news for `MEMORY_GREETING_DAYS` (7) after its fact was learned and at most
`MEMORY_GREETING_PLAYS` (2) times on a browser; then it rotates out ("I fixed the soup!" is news once). At most once
per resident in 10 minutes, never during a conversation or a panel (starting a talk also marks them greeted), only with
the town's sound on and "Lời chào của cư dân" on (device-local `town-ui`: `greet`; `hi` = the last greeting and its
time per resident; `said` = memory greetings said). `auto`: never a paid request. The bubble over their head shows
sound bars, no words; a tap shows the line, its meaning and "Nghe lại".

A speech bubble only over somebody drawn and in view, only while there is a voice (2026-11-28; owner: "bug phần âm
thanh đi theo nhân vật chính nè": the greeting's bubble had stayed pinned 150 px from the stage's edge over the grass
when its speaker was off screen, moving with the camera, and lingered 4 s after the line). `engine/speechBubble.ts`
(pure, tested): the stage's `speakerPointOf` (`engine3d.ts speakerPoint`) is null when the speaker is gone inside, waiting
for their avatar (`chars/vrmPeople.ts bodyDrawn`), culled far off or has their head outside the stage; the greeting's
bubble (`friends/GreetBubble.tsx greetBubblePlace`) then hides, never pinned to an edge (only nudged by its half width,
30 px closed, up to 150 px open, when the head is near a side); it shows while the line sounds or while it is open, and
goes the moment the line has sounded or was cut short (`greetingStays`: no linger). The canvas bubble of a talk and of
an overheard scene uses the same `speakerPoint`. A closed greeting bubble goes under the head only above 110 px from the
stage's top (190 px opened): at 190 an avatar's head put it over the speaker's chest. The radio and the phone have no
body and no floating bubble. Pictures: `.assets-try/previews/bubble-*.png` (before: pinned to the right edge; after: over
Leo's head while greeting, nothing once walked away, a talk's canvas bubble).

### Sổ tay

Activity `journal` (the HUD's "Chơi"; at a resident from their hearts pill: a conversation's header, which ends the
talk, or the map card). The list: every resident with hearts and a lock, closest first, and the greetings setting at
its foot. A resident's page: portrait, 10 hearts, title and points to the next heart, the next episode and what it
waits for ("Tới gặp" when it is ready), what you know about them, the gifts they said they love / like / dislike (only
once heard), what they remember about you, the choices you made.

### Stored (`progress.ts`, version 5)

```ts
friends:  { [placeId]: { up: { [device]: n }, down: { [device]: n } } },   // max per resident, side, device
facts:    { [factId]: firstAt },                                          // union, min of the time
choices:  { [lineId]: { o: optionId, at } },                              // the earlier wins; a tie: the smaller id
gifts:    { bought: { [giftId]: { [device]: n } }, given: { [giftId]: { [device]: n } } },   // max per device
daily[day][device].bond?: placeId[], .gifted?: placeId[]                  // union
```

Idempotent, commutative, associative (`syncMerge.props.test.ts` adds junk friendship to its random towns). A version 4
value reads with no friendship; the derived part (finished episodes, and the facts their finishes teach) counts at
once, so an existing learner starts with the hearts their finished episodes earned. A version 4 build relays the new
top-level fields (`townExtras`) but drops `bond` / `gifted` inside daily rows. Limits by design: two machines that each
paid the same day's +15 / +5, or each gave the same resident a gift, before a sync both keep it (game points, as with
xu); the derived part cannot be counted twice.

### Audio

Every new voiced thing goes through `storyLinePlayback` and the inventory (`audioInventory.addStories`): each option of
a choice (the player's voice), each variant (its line's speaker), each gift reaction and greeting (the resident),
connected + careful. `npm run audio:inventory` on 2026-11-21 with the 60 arc episodes: 7,968 clips and 196,531
characters in all; "Thị trấn" 2,438 clips / 106,225 characters, of which 2,068 clips / 91,717 characters are not
generated yet (the arcs, options, variants, reactions, greetings). Until the owner runs `npm run audio:generate` they
play the browser voice of the speaker's gender. `townStories.test.ts` checks shipped clips for episodes 1–2 only.

### Honest limits

- Hearts measure how much the learner listened to someone, plus gifts: a game score, never a hearing score. A gift is a
  listening test only if the learner heard what the resident said; over many days the shop can also be tried blindly.
- Choices change words, points and later lines, never where the story goes in the end; a "wrong" choice costs a few
  points and is remembered.
- Arc lines, options, variants, reactions and greetings have no shipped clips yet (above).

### Checked, and not

Checked only in headless Edge (ANGLE / D3D11) with seeded data, 1600×900 and 390×844, light and dark: Emma's episode 3
(the whole listen, the lines, the choice "Để Emma chọn" → +15, a third heart and its banner, the fact learned, the
next line said as its variant "Ooh, my favorite kind of customer…"), the phone choice and result card, a greeting with
a memory callback (Leo: "Board game night, Tuesday", the bubble and its popover), gifts loved (Leo, sunflowers, +80) and
disliked (Mia, a house plant, −20), the Sổ tay list and Emma's page, Mia's map card "Tập 3 · Cần 2 tim", no
horizontal scroll at 390 px. The voices of the arcs were the browser's (no clips yet). Nobody has played it for days,
heard the reactions and greetings in their Gemini voices, or judged the point values. Found and fixed on the way: a pick
gave the episode new lines, and the automatic first whole listen (an effect on `listenAll`) started again under the
line-by-line step; it now runs once, on mount (`Episode.tsx`).

## 13. Listening, not guessing: sound-alikes and typed checks (2026-11-22)

Picking 1 of 3 Vietnamese meanings can be guessed (33 %), and the wrong meanings of §2 are confusable on paper, not by
sound. Two changes make a right answer need the ear, without new audio (the learner only ever hears the real line;
options are Vietnamese text; nothing is generated or paid for).

### Sound-alike meanings (`core/town/soundAlike.ts`, `data/townSoundAlikes.ts`)

A wrong option is, where possible, the meaning of what a careless ear would hear instead:

- **authored** (`TOWN_SOUND_ALIKES`, by line id): can ↔ can't, want to ↔ won't, a dropped -ed, a light 'd / 'll / have
  / n't, him ↔ her, a linked boundary ("eat yet" ↔ "eat it"), one -teen ↔ -ty. Each entry keeps the English it stands
  for (`heard`, never shown or spoken) so it can be checked: it must differ from the line by 1–3 words
  (`closeVariant`), or the entry stops applying (a rewritten line never gets a stale meaning). Left out where the two
  mean the same in Vietnamese or the sound-alike makes no sense.
- **derived by rule**: him ↔ them (the line's one "anh ấy / ông ấy / thằng bé …" ↔ its one "họ", only when no other
  he / they disagrees) and -teen ↔ -ty (the number said once in English and once in the Vietnamese, in words or digits).
  `NO_DERIVED` lists the lines where the derived one would be absurd ("mẹ tôi tròn mười sáu").

Coverage today: 40 of the 300 quick-chat lines and 24 of the 1,067 story lines (options included) have one; every place
has at least one quick-chat line with one, most have 2–7. Every other line keeps §2's meanings.

How they are offered (`choicesFor`; `LineChoices.alike` marks which option is the line's own sound-alike):

| The line has | Options |
| --- | --- |
| two or more sound-alikes | the right meaning and two of them (three look-alikes) |
| one | the right meaning, its sound-alike, and another line of the place with ITS sound-alike: four options in two look-alike pairs (`decoyPair`); with no such line, the sound-alike and one §2 meaning (three) |
| none | §2, unchanged (three) |

**Why four.** Three options where two look alike leave 50 % to a learner who simply bets on the pair. Two pairs take
that away (25 % for a guess). The pair never comes from another line of the same conversation or episode (its meaning
was just heard and would be easy to rule out). A line with one sound-alike at a place with no other one (today one line
each at Cửa hàng, Trường học and Phòng khám) still shows three options, so a learner who spots the pair has 50 % there.
After a wrong pick of a sound-alike, the panel says where the two differ by ear ("Chỗ khác: âm h bị nuốt …",
`SOUND_ALIKE_LABEL`), on a phone too.

Examples (Quán cà phê, seed 0):

- "I want to go home." → Mình muốn về nhà. / Mình sẽ không về nhà. / Mình tìm thấy chìa khóa của cô ấy rồi. / Mình tìm
  thấy chìa khóa của anh ấy rồi.
- "Tell him I said hi." → Nhắn với anh ấy là mình gửi lời chào nhé. / Nhắn với họ là mình gửi lời chào nhé. (derived),
  and a look-alike pair of another line of the place.
- "She said she'd call us back, but we haven't heard from her yet." → Cô ấy bảo sẽ gọi lại … / Cô ấy bảo đã gọi lại
  rồi … / Về tới nhà mình nhắn cho. / Về tới nhà là mình hay nhắn cho bạn.

### Typed checks (`core/town/typing.ts`, the `Turn` panel in `Conversation.tsx`)

One line of every quick chat and one plain line of every new episode's step 2 ("Từng câu") is TYPED instead of picked:
the sentence is shown with one gap, the words of one connected-speech event of the line (`typingTask`: the decoder's
annotation that changes the sound most, reduction first … linking last, 1–4 words, never the whole sentence; about 99 %
of the lines have one). A line never answered before is chosen first (`typedIndex`), so typing is listening, not
remembering a text seen earlier. Never a choice line of an episode; the same line stays typed when a choice changes what
later lines say.

- Judged like Chép chính tả's "Điền từ" (`judgeTyped`: `checkBlank` + `align`): "wanna" = "want to", "I would" = "I'd",
  a one-letter slip in a long word is right unless it makes another word (docs/progress-report.md §4), a dropped -ed is not. A **close miss** (half the words right, a dropped
  ending, or a short gap off by a letter or two) gets one more try with the first letters as a hint ("w___ t_"), like
  "Gợi ý" there. "Chịu, xem đáp án" gives up (a miss).
- It counts as the line's answer (`typedOutcome`): right at the first check after one normal play = `first`, with
  replays or after the hint = `replayed`, a miss = `wrong` (the review card is enrolled exactly as for a wrong pick).
  Nothing played: nothing recorded.
- **Xu:** the line's own xu (§3) plus `TYPED_BONUS` 2 when typed right (with or without the hint); a miss pays 0.
- **Recorded on its own** (`typed`, version 6, per browser: `n` checks answered, `ok` typed right at the first check;
  merged by max per device and field, like `earned`; `syncMerge.props.test.ts` checks the laws). It is the town's one
  number close to a measure, shown modestly in "Thị trấn này để làm gì?" (`typedMeasureText`: "gõ đúng ngay x trên n
  lần", hedged under 20 checks, saying that xu, titles and hearts are game points, not a measure). Nothing shows before
  the first check. The result card of a quick chat says whether its typed line was right.

### Honest limits

- The gap is shown with the rest of the sentence around it, so a typed check measures hearing ONE chunk with context,
  not a whole sentence; `ok` can also count a line answered (and shown) before, when every line of the conversation had
  been (`typedIndex` prefers new lines).
- Sound-alikes cover a small part of the town (above); most lines still have only §2's meanings. The authored Vietnamese
  was written by hand and checked by the tests for shape and fit, not by a native speaker or the owner.
- Typing on a phone is slower than a tap. Nobody has played it for days, so one typed line per conversation and a bonus
  of 2 xu are guesses.

### Checked, and not

Unit tests: `soundAlike.test.ts` (every authored entry applies and is offered, the rules, the two-pair layout and the
fallback), `typing.test.ts` (gaps on every line, the choice of the typed line, the judge, the outcome, the stored field,
the pay), the store (`recordTownAnswer` with a typed check, one typed line per conversation, the typed line of an episode
kept through a choice) and the merge laws. In the dev server at 375×812, dark and light: a four-option line of Quán cà
phê, a wrong sound-alike pick with its note, a typed check with a close miss → hint → right (+4 xu), a typed miss with
the right words shown, the result card, the explainer's measure; no horizontal scroll, no text under 13 px. Not
checked: a typed line inside an episode on screen (only through the store), the wide-stage layout, a real phone
keyboard over the panel, and how any of it feels after a week.

## 14. Gặp trên đường: a resident met out in the town (2026-11-22)

The owner clicked Daniel on a path and the talk jumped into the boarding house ("tao gặp thằng này ngoài đường, bấm
vào thì nó bắt về phòng trọ nói chuyện… mày làm game cũng phải logic tí chứ"). Now **where you meet someone is where you
talk**:

- A click on the resident themself, or E / the main button beside them, passes `inPerson` (engine `onTalk(id, true)`).
  The page reads where they stand (`mapSnapshot`) and compares it with where their talk would happen at home
  (`streetModel.homeSetting`: their waiting episode's setting, else the quick chat's). If they are more than
  `STREET_FAR` (5 tiles) from it (`engine/staging.ts metInStreet`), they are **out in the town**.
- In that case the talk happens **right there** (`TalkSetting` `{ kind: 'here' }`): the player walks up to them
  (`sim.walkToResident`) and the camera frames the two. There is no dip and no room. The panel says
  "Daniel · Gặp trên đường".
- **The talk is one of their street talks** (2026-11-23; the owner on the first version, five unrelated dictation
  sentences: "gặp trên đường sao toàn câu tào lao không liên quan gì nhau vậy?… người ta làm gì có hứng thú học").
  `data/streetTalks/<placeId>.ts` has four per resident (contract `core/town/streetTalkTypes.ts`): two for anybody,
  one from 3 hearts, one that builds on a fact learned in their episodes. Each is a short, coherent exchange of 5–7
  lines: they speak first and last, the two take turns. Their lines are the listening checks of the conversation:
  hear → pick the meaning, one typed, the connected-speech reveal after each answer. The learner's own line is shown
  above the check it answers (`TownTurn.before`, "Phước: … / meaning") and said first in the character's voice, then
  the resident answers. `core/town/streetTalk.ts pickStreetTalk` brings up the least-heard open talk, a fact one or a
  closer one first; "Nói chuyện tiếp" brings the next. The conversation's size is its own number of checks
  (`applyConversation(…, size)`), so 3 of 4 understood pays as usual. Line ids are `st-<placeId>-<n>-<k>`
  (`placeOfLineId` reads the place from them). Clips: the resident's lines connected + careful in their voice, the
  learner's lines in Puck and Callirrhoe (`audioInventory addStreetTalks`); until generated they play the browser voice.
- An episode is told where it belongs, so it waits. The bottom button beside someone out in the town offers "Bắt chuyện
  với Daniel" without "· Tập 1".
- A click on their house, the list, the map or "Tới gặp …" still goes to where the talk happens, as before.

**Context** (`data/townStreet.ts`) is one Vietnamese sentence at the top of the chat. It is narration only, with no
audio. It is true anywhere in the town and depends on the friendship:

- 0–1 hearts: polite ("Thầy Daniel kẹp mấy quyển sách, đi chậm rãi.");
- 2–4: they stop for you;
- 5+: they light up;
- in half of the meetings, once you know one of their facts (data/stories), a scene built on it ("Thầy Daniel cầm hũ
  mật ong vừa mua: trà tối nay có rồi.").

It reads the same all day (seeded by the day and the meeting).

**Parting words** (`streetModel.streetTalkView`):

- If their next episode waits at home, the result card says so ("Daniel dặn lúc nào rảnh thì ghé nhà trọ: có chuyện
  muốn kể với bạn."). Its second button becomes "Đi cùng Daniel tới nhà trọ": the street talk ends and the episode's
  staging begins, so the two walk there together (or dip if it is more than 12 tiles away).
- If the next episode waits for friendship, the card says how close you must get first ("Thân hơn nữa (cần 2 tim) thì
  Emma sẽ kể thêm chuyện riêng.").

**Friendship** (owner: "phải liên quan với nhau để chiếm tình cảm npc"): a street chat with 3 of 5 understood pays +10
more, once per resident a day (`FRIEND_POINTS.street`, town-progress daily set `street`, union merge). This is on top
of the chat's +15 and the day's +5.

Checked:

- unit tests (`townStreet`, `streetModel`, staging `metInStreet`, friendship);
- in headless Edge, a street talk with Daniel 23 tiles away: the walk, the panel "Gặp trên đường" and the scene line.

Not checked: the result card's invite on screen, or "Đi cùng" walking together.

## 15. Hẹn hò, cưới, con; Nhân vật (2026-11-22)

The owner asked: "nên có tán gái, kết hôn và sinh con nữa, có thể chọn nhân vật". Their choices:

- who you court follows from your character: a man courts Emma, Mia, Sarah, Kim, Lily, Zoe; a woman courts Leo, Ben, Sam,
  Tom, Daniel. Zoe is with Max in her own story and leaves him for the learner, with some drama (owner, 2026-11-24:
  "zoe có thể phản bội bạn trai để đến với nhân vật chính, stardew valley cũng có thể tán tỉnh nhiều người mà", "tán
  zoe sẽ drama một tí nha"; `data/romance/cinema.ts`): Max walks in on the confession with two milk teas and leaves
  without a word (telling her to let him go loses points), on the first date the town is whispering and Zoe feels like
  the villain, on the second Max brings the tripod she left at his shop to the pier (snapping at him loses points), on
  the third he brings popcorn, no hard feelings, and he films the wedding. Max has no lines (he is narrated: the scenes
  speak only for the two and a child). Her 115 clips (4,727 characters) were generated by
  the owner on 2026-11-25; nobody has listened to them yet. Max is nobody's; Grace is the town's grandmother;
- you make your own character;
- children grow and talk;
- the way in is hearts plus dates.

Then: "không nhất thiết là cứ phải dùng hội thoại gemini, nhiều cái cứ trò chuyện bình thường là được". So all of
this is **text scenes**: an English line, its Vietnamese meaning, and a ▶ that reads it in the browser voice
(`speak(…, { browserOnly: true })`). There are no shipped clips and never a paid request.

**Stored**: `town-life` (synced; `core/town/life.ts`, merger `mergeLife`, laws in syncMerge.props.test):

- the character: gender, name, skin, hair style and colour; the newer `at` wins;
- per resident, the time of each step (dating, date1–3, engaged, married); the earliest wins, and the partner is the
  earliest `dating`;
- children (name, boy / girl, born; at most 3);
- the first choice per scene;
- per day, who was talked with (the last 40 days).

Friendship points and the bouquet / ring stay in town-progress.

**The way** (`core/town/romance.ts romanceSteps`, IO `lifeStore.ts`): one step a day.

| Step | Needs | Friendship |
|---|---|---|
| Tỏ tình | 8 hearts and a bouquet (Tiệm quà, 30 xu; sold once you have a character); their episodes open by then heard, in Westbay their first talk (§53) | +50 |
| Hẹn hò lần 1–3 | one a day | +40 each |
| Hẹn hò lần 4–10 | `moreDates` (everybody in the town since 2026-12-22): one a day, in order | its choice's points |
| Cầu hôn | every date (10 in the town, 3 for a Westbay route without `moreDates`), 10 hearts, a ring (150 xu) | +60 |
| Đám cưới | the next day | +60 |
| Each day after | one exchange with the spouse; one play with each child | +10 / +5 |
| Có em bé | 3 days after the wedding; another only once the youngest is 14 days old | +20 |

A scene's choice adds its own points once.

Children are babies for days 0–6, toddlers for 7–20, and at school from day 21. Their scenes are in
`data/romance/kids.ts`.

**Content**: `data/romance/<placeId>.ts`, one `Suitor` each, holds the confession, three dates in places of the town,
the proposal, the vows and 8 daily exchanges. They were written against each resident's arc and facts (Leo's sister's
baby, Ben's dad's counter, Daniel's novel…). `data/romance/kids.ts` holds 6 baby, 10 toddler and 12 child scenes. The
contract is in `core/town/romanceTypes.ts`; tests are in `core/town/romance.test.ts`.

**Branching dates (2026-12-10, Zoe only).** A scene may branch: actions beside spoken options, a key line whose meaning
stays hidden until the learner picks, a second chance after a misheard pick, a route bond that picks the proposal's ending
("not yet" with make-up dates, a break-up only in the crisis). Engine `core/town/romanceBranch.ts` (`scenePath`), pilot
`data/romance/cinema.ts`, admin replay in Sổ tay. Every scene without the new fields plays exactly as before (tested,
Lily first). Design, decisions and what was built: docs/romance-branching.md.

**No spoilers, no notes (owner, 2026-12-10, every route).** While a courtship or married-life scene plays, its header is
the Sổ tay step's neutral name ("Hẹn hò lần 8", "Cầu hôn"), never the scene's title (titles like "xóa phim" told the story
ahead); titles stay for Kỷ niệm and the admin's replay list. A scene ends with no note, score, verdict or toast: the
player reads how it went from the scene and the faces ("cứ để người chơi tự cảm nhận").

**Lily's route (2026-12-06).** The owner will mostly court and marry Lily ("395 ít thế, thêm cốt truyện đi, ngọt ngào
vào"; then "cốt truyện phải có ý nghĩa như mấy game otome/dating sim", "gal game"), so hers is written as a dating-sim
heroine's route (`data/romance/park.ts`, its header has the outline): a wound revealed slowly (her mom left the summer
she was seven, the summer she had promised to teach her to swim; Grandma raised her by the sea; she leaves first so
nobody can leave her), a crisis near the end of the route, a confession that lands, and married life as the
after-story. Three optional `Suitor` fields carry it, every other suitor unchanged:

- `moreDates`: dates 4–10 after the three, one a day in order, all before the proposal (a second courtship of the same
  person still needs one date: the suitor's own `again` date when one opens, Zoe's after walking out at her crisis,
  else the first date again). Each is written down as a `scene` event in the book (`town-life`, `o` = the scene id,
  per union), so no new court step is stored; "Đang hẹn hò · n/10 buổi hẹn" counts them.
- `story`: 26 chapters of married life. The day's talk tells the next chapter not heard yet (also a `scene` event),
  before the rotating `daily` (12 for her); married life's own steps (a meeting set, the birthday told, a cool day)
  still come first on their days. A chapter marked `kid: 'none'` is told only before a child, one marked `'some'` waits
  for one and names the youngest (`{kid}`). A child of an earlier marriage of the same two counts.
- `baby`: her own scene for the first child of the two, in place of the children's first scene.

A line may remember an earlier choice: `ChatLine.if` / `unless` (an option id), resolved when the step is worked out
(`romanceTypes.remembered`, from `town-life` choices); the crisis's "Maybe you're right" (date 8) is spoken of on dates
9–10, the bus ticket at the proposal, the letter's answer at the meeting with her mother. Chapters away from home are
staged in a part of town (lake, station, plaza, park, woods), never at a place that could still be a lot. Westbay is in it: date 6 is Loom's summer party up there, told on the late no. 9 home (she hid in the kitchen, sure
she does not belong), date 7 has a letter quitting Loom in her desk "just in case", and a chapter has her throw it
away; married life's drama (`data/romance/drama/park.ts`) is the same fear coming back (a separation is "leaving first
again"). The ten moments for a full illustration: `docs/portraits/lily-cg-moments.md`. Before the
route: two more arc episodes (`park-8` Grandma's parcel, `park-9` Pip lost) and five more quick chats (Lily has ten),
hints only.

**The others' longer routes (2026-12-22).** The owner: "sao hẹn hò trừ lily mấy nhân vật khác ít vậy?", then "ok implement
hết đi". The town's short routes get dates 4–10 one person at a time through the same `moreDates`: plain dates, one
choice each, no branching, no new engine; each with an arc of their own (a low point at date 8, a turn before the
proposal), outlined at the top of their file. A courtship already past its third date simply gets the fourth next; one
already engaged or married is unchanged (its old dates are not asked for). No pictures (CG) for them.

- **Emma, Kim, Mia, Sarah: rewritten the same day with drama** (docs/romance-branching.md §16: key lines, picks that are
  remembered, dates that can end badly, somebody else there). What each is about now:
- **Emma** (`data/romance/cafe.ts`): why she never leaves the counter, and Ben. He brings her milk himself at six; on date 6
  he as good as tells the learner why and asks them to keep it; date 7: he stops the milk, it comes out that he loves her and
  that the learner knew (`cafe-bad-7`: she throws both out); date 8: five in the morning at the farm for the milk, she tells of
  her grandma's last call; date 9: "I can't listen to it on my own", on the pier (`cafe-bad-9`: left alone with it, and they
  play it at the café on date 10); date 10: the café closes on Sunday afternoons.
- **Kim** (`data/romance/clinic.ts`): a secret she may not tell. "I'd tell you if I could" (4), roses at nine at night (5);
  date 6: Grace goes down with her heart at the market and Kim knows which pocket the pills are in (`clinic-bad-6`: shouting at
  her; made up on the bench in 6b); date 7: the night watch; date 8: the patient she lost, no name; date 9: his widow, Mrs.
  Walsh, whom Kim wants to see alone (`clinic-bad-9`: she goes by herself later); date 10: Grace, well, holds the phone.
- **Mia** (`data/romance/friend.ts`): the word she cannot say: no. "Yeah. Sure. If you want." (4, 5); date 7: she froze at
  page four at her sister's wedding, and "I'm good, you go" at the last bus (`friend-bad-7`); date 8: boxes, she has said yes to
  moving abroad and Leo knew first; date 9: the hill, "Do you want a break?" (`friend-bad-9`: she comes to the learner's door
  at eleven, 9b); date 10: she has told her sister she stays, and tells Leo no.
  The wedding is over by date 7, so `past: friend:sister-wedding` stops the street and Emma speaking of it as still to
  come, from the day the two are together (the same rule as Zoe and Max).
- **Sarah** (`data/romance/office.ts`): the yellow notebook, "Mr. Duck Is Busy", with no ending. Date 4: she lends it, "I'd
  rather you didn't" show Daniel; it reaches him anyway (lent, or left on a bench) and on date 5 he has read it to his class
  (`office-bad-5`); date 6: his apology, Tuesdays; date 7: the duck with glasses; date 8: dinner moved nine times (`office-bad-8`:
  "me or the phone"); date 9: her first day off in two years, at her dad's farm; date 10: the ending, read aloud.
- **Leo** (`data/romance/square.ts`): why he waves to everybody. Five years ago he left his best friend Nick, and the
  comic they made, at five in the morning without a goodbye. Date 8: Nick has found him, and Leo sits in his car with
  the engine on; date 9: he waits at the station and waves; date 10: one lantern, issue eight. "So go. That's what you
  do" (date 8, option c) is remembered on date 9. 87 new spoken lines.
- **Ben** (`data/romance/shop.ts`): the box of 412 jokes. He wanted to be a comedian and "watched the shop for a
  week", eight years ago. Date 8: he has hidden the bank's letter for two months and may lose the shop; date 9: he
  tells the whole town from a soda crate, and Grace's bread list pays the debt; date 10: a receipt whose total is "I
  love you". (Not FreshWay's offer: that is Westbay's.) "It's only a shop" (date 8, option c) is remembered on date 9.
  88 new spoken lines.
- **Sam** (`data/romance/station.ts`): what three words cannot say. Chip was somebody's dog, and Sam hid the only
  notice. Date 8: old Mr. Bell comes for him and Sam hands over the leash without a word of what he feels; date 9: at
  Mr. Bell's gate he says all of it, and Chip stays with him (Sundays at Mr. Bell's); date 10: he asks for what he
  wants. "Why didn't you fight for him?" (date 8, option c) is remembered on date 9. 84 new spoken lines.
- **Tom** (`data/romance/board.ts`): tin number ten. In every town of his childhood he buried a tin with his name in
  it; this town's is empty and ready. Date 8: his house is being sold and he is pinning up a notice for his own
  replacement; date 9: thirty-one notes ask him to stay; date 10: they bury the tin because he is staying. "It's just
  a house" (date 8, option c) is remembered on date 9. 84 new spoken lines.
- **Daniel** (`data/romance/school.ts`): the red pen. His father, a headmaster, sent his letters home back with the
  spelling marked. Date 8: he marks the learner's first honest letter 8/10 without thinking; date 9: he gives them one
  of his own with five mistakes left in; date 10: "I love you more better than tea", wrong on purpose. "I'm never
  writing to you again" (date 8, option c) is remembered on date 9. 85 new spoken lines.

**On screen**:

- The character's name shows over the player's head (`StageState.playerName`, "Bạn" without a character).
- "Nhân vật" (activity `character`) is the creator, with a live portrait. "Lưu" rebuilds the player in the town:
  `three/chars/looks setPlayerLook`, `StageState.body`, `engine3d.setState` drops the old model. The gender cannot
  change while you have a partner. The portrait wears the wardrobe's hat and outfit colour. A man's anime body stays
  the shirt for every hairstyle: the hair used to pick a hoodie or a jacket, so changing the hair changed the clothes
  (`data/townVrm.ts`). A woman's bases are one cardigan, so her hair still picks the base.
- "Hẹn hò & gia đình" (activity `love`) shows:
  - the candidates with their hearts;
  - a candidate's page with the next step or why it waits;
  - married life: the steps, the children with their ages;
  - the baby's naming.
- Standing next to a candidate or the spouse, a "Hẹn hò" (or "Gia đình") button sits beside the main button.
- `romance/StoryChat.tsx` plays a scene line by line, with its choice.

**In the town** (2026-11-22, "còn gì chưa làm thì làm tiếp"):

- Every confession, date and proposal happens where its scene says (`data/romance/places.ts` SCENE_SPOTS: a
  place's door, the pier, the farm field, a part of town such as the park, the orchard, the woods' hill or the
  fields). "Bắt đầu" dips there (the map's warp, `travelTo(…, 'warp')`), puts the one courted beside the player
  (`stage.meet`, a talk outside) and the camera frames the two. Closing the scene, or the panel, lets them go.
- A scene at a place still an empty lot waits for it ("Cần xây Rạp phim trước"): courting asks you to build the town.
- The wedding is on the plaza: the whole town walks in round the two (`stage.crowd`). Confetti and hearts come at
  the "yes", the proposal, the wedding and a new baby.
- Children old enough to walk (toddlers smaller) follow the player behind the pet (`StageState.kids`,
  `engine3d.updateKids`): a seeded child look with the player's skin and, alternately, the spouse's or the player's
  hair colour. Babies stay at home (only in the panel). Daily life and the children's scenes happen where you stand,
  with the spouse brought beside you.
- Daniel's second date moved from a library the town does not have to the classroom's bookshelf.

A home of your own since 2026-11-29 (§36 "Nhà riêng": the spouse is home in the game's evening, the children in the room); the children have no name tags.

Not checked:

- any of it on screen beyond type-check and unit tests;
- the English of the 300-odd lines, by a person;
- the step costs and points, which are guesses;
- the 'you' lines of the voiced episodes keep their one voice whatever the character's gender;
- the dates' places were checked against the 72 × 72 town (orchard, woods' hill, fields, pier, farm); a "Saturday
  market" on the plaza is only words.

### Voices (2026-11-22)

The owner first said text was enough, then: "mỗi người nên một giọng vì đây là game mà, vẫn xài gemini đi". So:

- **Courtship and children's scenes** (`core/town/romanceAudio.ts`): each line is said as it appears (▶ says it again),
  when the town's sound is on, in its speaker's voice:
  - the one courted / the spouse: their own CAST_VOICES voice;
  - the learner's character: Puck for a man, Callirrhoe (`PLAYER_FEMALE`) for a woman, depending on who they court;
  - a boy: Achird; a girl: Autonoe; both with a "small child's high, playful voice" style.

  A name the learner chose cannot be in a shipped clip. A name called out at the start or the end of a line is left
  out of the audio while the text shows it; a line that needs a name in the middle is read by the browser voice. In
  the children's scenes the spouse's lines exist once per spouse, the child's once per boy / girl. Missing clips play
  the browser voice of the right sex, never a paid request (`browserOnly`).
- **Quick chats, on the street too** (`storyAudio.quickChatVoice`): every resident says their quick-chat lines in their
  own voice once those clips ship. Until then it is the app's Kore clip, the same as Chép chính tả, so nothing
  degrades to the browser voice before `npm run audio:generate`.
- **To generate**: 2,036 new clips, about 74,600 characters:
  - 600 quick-chat clips (25,206 characters): 300 lines × connected + careful;
  - 1,436 scene clips (49,425 characters).

  The owner runs it.

### "Thân mật": hugs, kisses, hands held (2026-12-05)

Owner: "thêm các wheel thân mật vào đi … ôm hun hít". Beside the one the learner is with (dating, engaged, married;
within 1.3 tiles, read from the stage a few times a second: `affection/affectionModel.ts usePartnerNear`) or with a child
walking along, a "Thân mật" button beside the main one (and the key Q: F until 2026-12-19, when F became the "Chơi" menu's key, changeable in Cài đặt → Phím tắt) opens a wheel of acts round them
(`affection/AffectionWheel.tsx`; 1–7 pick, Esc / Q close; with several, the name in the middle switches who).

- **Rules** (`core/town/affection.ts`, tested): partner: Ôm, Hôn má, Hôn (engaged / married), Nắm tay, Tựa vai, Bế bổng
  (married), Đập tay; child: Ôm, Bế lên (baby / toddler), Xoa đầu, Đập tay, Tung lên (toddler). An ex or anybody else has
  no wheel. The partner steps back (hands up, then turned away with arms crossed, a line said) while living apart or a filing
  waits (everything), and on a day with a quarrel not made up, a cold day, warmth gone cool, or the days a group scene
  asked for (all but a high five). The first act taken with the partner on a local day is noted in `talked` as
  `affection:<who>` (`drama.ts affectionTalkId`): that day is never one the partner was ignored, it adds
  `WARMTH.affection` (2) and `AFFECTION_POINTS` (2) friendship (`lifeStore.recordAffection`). A child's act adds nothing
  (the day's play is its own scene). Guesses, all.
- **Staging** (`affection/pairStage.ts`, shared with the admin sheet): each act closes in to its gap (a hug 0.13 tiles,
  a kiss 0.12, a high five 0.33; the code body face to face never nearer than its heads allow), plays 1.4–3 s, and steps
  back. The sim lets only that pair stand nearer than MIN_GAP, only while it lasts (`sim.ts closeTo` / `closeEnd`; after
  it neither is in the other's way until MIN_GAP apart); a key ends it. Hand in hand the partner walks glued at the
  player's right (`holdHand`, right hand in left) until let go, or a talk, a ride, a room, a seat, a dip begins; a child
  is carried on the left hip (engine only, the kids follow the player there). A lift turns the two round their middle.
- **Poses** (`three/chars/pairPose.ts`, `Animator.pair`): laid over the body's own by the stage each frame, so they show
  with motion reduced too; arms held by a pose keep out of the walk's swing (`C.holdL` / `C.holdR`, `vrmBody.ts`), a
  Quaternius body maps them with the right sign (`quatBody.ts`, only for an act of two); eyes shut for a kiss, a hug.
- **Not done**: the learner's own house room (RoomStage) and Westbay (CityPage) have no wheel yet; a baby (not in the
  street) cannot be carried there; Tựa vai is standing only (a bench pair needs a second seat). Admin sheet
  `#/duyet-k7q2m9x4?hug` (`?hug=0…4` one pair, larger). Seen only in pictures on the software renderer; nobody has
  watched an act move.

**Fixed 2026-12-14** (owner: "vầy mà cũng là nắm tay à?", "nó có thật sự hun không vậy?"; measured on the bones and on side-on
pictures, `…?hug=0&face` frames the heads): hands held aim both near arms at one point between the two, as far
forward, nearer the taller one (`pairPose handHold`, avatars; she no longer trails behind at a walk: `glueHand`
holds her at hand's reach exactly), and in a kiss the taller one bends the head down and the shorter lifts the chin
(gap 0.11): the lips meet. Not seen moving, nor on a real screen.

**Stepping back, made clear 2026-12-16** (owner: "không có clips nào vậy? animation tao còn không hiểu chuyện gì xảy ra?"):
the refusal was a Vietnamese toast and two seconds of a pose that was never crossed arms (an elbow's y turns the forearm
about itself: the arms stuck out in front). Now 3.8 s (`pairStage DECLINE_*`): the learner comes with arms open, both
hands go up and the head is shaken, a step back of 0.24 tile (less by a wall), the body turns away to the camera's side
with arms crossed. They SAY why in English (`data/townAffection.ts AFFECTION_DECLINE_LINES`, 10 lines × 11 partners = 110
clips in the inventory, NOT generated; replaced on 2026-12-17 by each partner's own six, see below), and after the line a short toast says why and for how
long (`affection.ts declineUntil`: tomorrow / a talk away / N days). The bubble and the town's toasts are smaller (13px).

**Each partner's own lines, 2026-12-17** (owner: "bổ sung đi, mỗi nhân vật là khác nhau, câu nào generate rồi thì cứ để xài
lại"): the 24 + 10 shared lines said by all 11 are no longer the only words. `data/townAffectionOwn.ts` gives each of the 19
partners (the 11 of the town and Westbay's Rico, Jonah, Kit, Marcus, Tess, Claire, Priya, Amira) 14 lines of their own: one
per act (a hug has two; kiss `bound`, lift `married`, as before) and one per reason for stepping back (quarrel, cold, cool,
distance, apart, filing), drawn from their route, episodes and `docs/drafts/breakup-*.md`; Vietnamese with that pair's own
"anh / em". Review copy: `docs/drafts/affection-lines.md`. `affectionLines.ts affectionLine`: own lines `OWN_SHARE` (70 %)
of the time, else a shared line, never the one said last; stepping back is always the partner's own (`declineSay(…, placeId)`).
A shared line stays in a TOWN partner's rotation only if that partner already has its clip: written out in
`AFFECTION_SHARED_DROPPED` (all 10 stepping-back lines for everybody, since none was ever made; Sarah's `aff-kiss-3/4`) and
checked against `public/audio/manifest.json` by `affectionLines.test.ts`. **Until a new line has its clip**: the wheel takes
a line with a clip while another has none (`playable`), and a line without one shows its bubble silently (`AffectionSay`; no
▶): the partner never turns into the browser's voice. **Westbay**: the wheel reaches them in the town (a Saturday guest, a
spouse down for the day: `TownPage visitor`; Westbay's own page has no wheel), so they have own lines only (no shared line
ever had a clip in their voice), in the voice Westbay uses for them (`partnerSpeech`: their clip once made, else their
browser voice as always) and in Westbay's `city-romance` clip group. Not heard, not seen on a screen.

**The refusal, redone in 3D 2026-12-17** (owner: crossed arms stuck out on slim avatars, the face did not read as angry, the
camera followed only the learner, the learner's hand went into the partner, everybody refused alike, and afterwards they
stood as if nothing had happened). Poses and the avatars' own expression presets only; no mesh, texture or proportion touched.
- **Arms fitted to each body** (`chars/foldArms.ts`, pure): the near arm is measured on the avatar's bones (`armSize`: shoulder
  height, half span, upper arm, whole arm) and each sulk pose is SOLVED (a small pattern search over the 6 joint angles, same
  Euler convention as the bones: forearm = E(shoulder)·E(elbow)·rest) so the middle of each hand lands where the pose wants
  it (on the opposite upper arm, on the hip, a palm in front) and the elbow stays clear of the chest. The chest's front is
  not measurable from bones: `chestOf` = 0.062 × shoulder height (a guess, looked at on every avatar). `foldArms.test.ts`
  checks the hands against the chest on slim / broad / short / long-armed bodies.
- **Four ways to sulk** (`pairStage.ts sulkStyleOf`): `fold` (arms crossed, cold: Kim, Sarah, Tom), `hips` (fists on hips, chin
  up, huffing: Mia, Zoe), `hug` (hugging themselves, head down, hurt: Emma, Lily, Daniel), `stop` (one palm up, the other arm
  folded, firm: Leo, Ben, Sam). Westbay's people get one by a fixed pick from their id. The reason (`DeclineWhy`) changes the
  face (quarrel / texts: `angry`; cold / distance: `pout`; cool: `sad`; apart / filing: `hurt`), how firmly the head is shaken
  and how far round they turn. The face is the avatar's own VRM presets through `Animator.feelNow` (a pair act's face wins over
  a line's); the code body keeps eyes half shut. Every VRoid avatar has `angry`, `sad` and `relaxed` (VRM 1.0 presets).
- **The learner stops short**: `declineGap` works the gap out from the two bodies (the learner's open hands + the partner's
  chest + 0.07 tile), so a long-armed learner stands further from a slim partner. The offered arms are bent, not stretched.
- **Camera**: while a refusal plays (`camMode 'pair'`, `engine3d goal()`) the view glides closer to the hips-up of both with
  the usual headroom, then glides back. Not with motion reduced; the learner moving ends the act and so gives the view back.
- **Still cross afterwards**: the page feeds the stage who is cross now (`TownPage` → `setUpset`, `upsetNow`, every 4 s and on
  a change of the book); such a partner standing about within 2.2 tiles of the learner (not walking, seated, in a talk or
  another act) keeps their sulk's stance, eased in and out (`updateSulks`), until they make up. A talk, the walk, the
  break-up scene and the other acts take over as before.
- Not seen: motion, sound, frame rate (software renderer, stills only). The classic code body keeps the old fixed pose.

**Again 2026-12-15** (owner: "nhìn như lôi con nhà người ta đi?", "vẫn chưa hôn má được?"): the meeting point moved to the
taller one left his arm hanging and hers stretched right across, as if he dragged her. Now each near arm is measured
on its own bones (`chars/armSize.ts`: Lily's arm is a fifth longer than the learner's, though she is shorter), both
arms reach out alike to one point a little in front, and the one who reaches lower bends the elbow; measured
standing and walking, the shoulders level, the wrists within 0.02 tile. Cheek kiss: gap 0.17 → 0.12, she turns her
face aside (yaw 0.85) and he bends to her cheek. Pictures only, software renderer.

### Nobody stands inside anybody; the cat at its size (2026-12-05)

After the bodies were sized for the avatars (MIN_GAP 0.28) the owner sent two pictures: two residents overlapping on the
plaza ("sao nhân vật chồng chéo nhau vầy? đứng sát nhau quá") and two lodgers merged at the inn ("Sarah · ở nhà trọ"),
and found the cat's motion unnatural.

- **Causes**: MIN_GAP is only the floor a walk may not cross, and nothing moved anybody apart once they STOOD: a walk
  given up behind somebody, a step aside, a stroll's end, a passer-by's pause all stopped at 0.28 (the chat spots
  themselves are a diagonal tile apart, 1.41, and were never the problem). At the inn, a resident waiting for an
  episode was put on their talk's tile at once (`keepAtStoryDoor`, no look at who stood there), other lodgers chose
  inn stands that could be that tile, and a lodger with nothing pinned got a stand that depended on where people were
  that frame. The cat: its pace (0.65) was set beside the round code body; drawn at half its size since 2026-11-27 its
  legs ran twice as fast as made; the engine turned it by the way it moved each frame and by its octant when it stopped
  (a jerk at every start and stop); it kept people's MIN_GAP; and it rested 2–7 s, about as long as the pet takes to
  sit, so it was always getting up.
- **Fixes** (`engine/sim.ts`): `spreadOut` eases anybody standing nearer than `STAND_APART` (0.46) to somebody standing
  away at 0.5 tiles a second (round a wall when needed); who holds a spot stays (the player, the seated, held for a talk
  or a scene, waiting by a door, fishing, a walker with its walk ahead); the pair of an act of two is left alone.
  `waitStands`: everybody waiting for an episode on a tile of their own (the pinned talk tile, else a free one round it,
  else their door, else the inn's yard and ring by their order), the same every frame; other lodgers keep off those
  tiles. Cat: `CAT_SPEED` 0.38, `CAT_GAP` 0.2 between it and anybody, rests 6–14 s; the engine turns the cat, the pet
  and the children by the sim's eased body direction (`yaw`). Tests: `engine/standApart.test.ts`.
- Two walkers meeting head-on (fixed later the same day, `TownSim.passOncoming`): within 3.5 tiles and less than
  TALK_GAP to the side, both keep to their left (Westbay drives on the left), each half of what passing at TALK_GAP
  takes, by two points put into the walk (over early, back once passed); with the player only the resident gives way;
  one who cannot (a wall, a turn, a walk ending first) leaves it to the other; already a little to each other's left
  (0.2) they keep that side. Tested in `engine/passOncoming.test.ts` (six lanes: closest 0.43–0.45, never within 0.35);
  not watched moving. Seen in pictures only (`.assets-try/previews/affection-plaza-inn.png`, `affection-plaza-chat.png`).

### What the two wear (2026-11-29)

Owner: "cưới thì cô dâu phải mặc đầm cô dâu, chú rể mặc vét....", then "mấy cái chưa có làm luôn đi". From the vows to
the scene's end the learner and the one they marry wear wedding clothes, then their everyday clothes again; a second
or third wedding the same. Who is which: `chars/wedding.ts weddingRoles` (a woman learner is the bride and marries a
groom, a man the groom; the courtship rules always pair the two that way). Nothing of the rules or the scenes changed.

- **When**: `engine3d.crowd(except)` is called only by a wedding (TownPage on the plaza, CityPage on Westbay's seafront)
  and dresses the player and `except[0]` (`dressForWedding`); `endTalk` and `dropStaging` (any new staged talk) take
  the clothes off (`undressWedding`). No change in TownPage or CityPage.
- **On an avatar** (`chars/vrmWedding.ts dressWedding`; rebuilt 2026-12-10 after the owner's "xấu dã man vậy?" at
  the admin sheet: a stiff white cone, a white sack for a veil, a flat black suit, all flat-lit). Everything is
  **skinned to the avatar's own bones**, never hung rigid on one bone:
  - *Fit.* The body is read once at rest (`scanBody`: every vertex of its skinned meshes in the holder's frame, its
    four bones as humanoid names, normals welded across uv seams). When the skin under the avatar's own clothes is
    whole wherever the wedding's will be (torso, arms, and a groom's legs: checked by bins along each bone), its own
    clothes (materials named `…CLOTH`) are **hidden while the wedding's are on** and everything is built on the skin,
    so a suit over a hoodie is no longer a suit the shape of a hoodie; otherwise they stay and the clothes are built
    over them. Shown again when the clothes come off. The torso is measured ring by ring (`radialTable`: the convex
    hull of each slice's angular bins, so cloth bridges a hollow) and a bodice or a jacket is that table pushed out,
    weighted along the spine (`spineSkin`). Sleeves, trousers and shoes are copies of the avatar's own arm, leg and
    foot triangles pushed out along their normals with the body's own weights (`copySurface`): they bend at the
    elbow and the knee exactly as the body does.
  - *The bride*: a ball gown. A satin bodice to a sweetheart neckline (seams, lacing at the back and a pearl trim,
    painted), over a lace yoke to the neck and long lace sleeves; a champagne sash with a bow and two tails at the
    back; a full skirt to the floor (`skirtPoint`: out fast over the hips then nearly straight, soft vertical folds
    deepening to the hem, a lace hem, a short train) under a sheer glittering tulle. The veil: sheer tulle with a lace
    border and a scalloped hem, from a comb at the back of the head, draped down over the hair and the back and the
    skirt (`drapeVeil`: behind whatever is there, long hair and twin tails included, never drifting forward), to
    fingertip length, with a small pearl tiara over the crown. That is the learner's gown; each bride has her own.
  - *Each bride her own* (owner, 2026-12-10: "nó phải map với hình avatar của nhân vật"; `brideFor(id)`, `BRIDE_OF`):
    the neckline (lace to the neck, scooped for a necklace, or off the shoulders with a lace band low round the arms),
    the sleeves (long or short), the skirt (a ball gown with tulle, an A-line from the hips, or short over the knee),
    a veil or not, a pearl tiara or not, the sash's colour or none, ivory or white, and what she wears in her hair (a
    sunflower or a small flower over an ear, small flowers over the crown, a ribbon's bow at the back) or round her
    neck (a necklace, a thin scarf, sheer or not). Only Zoe and Lily have a drawn wedding portrait
    (`public/portraits/cinema-wedding*`, `park-wedding*`), and theirs copy it: Zoe off the shoulders in lace, a ball
    gown, a long veil and a pearl band; Lily a simple A-line with a lace neckline and short lace sleeves, a necklace, no
    veil, small white flowers and a sunflower in her band. Where the portrait and her wedding CG differ (Zoe's CG is
    sleeveless, Lily's has a veil), the portrait wins: it is what shows beside her. The rest follow their CG's written
    brief (`docs/portraits/*-cg.md`) and their everyday look: Emma a pink sash and a pink bow in her ponytail, Kim a
    sunflower and a long veil, Mia off the shoulders with a sheer scarf and her twin tails free, Sarah a long veil and
    a tiara, Tess a short dress (on her avatar an A-line: the skin under her trousers is cut away), Amira an orange
    scarf, Claire ivory under a long veil, Priya a plum flower. Pictures side by side with the portraits:
    `?wedding=cinema,park&big`.
  - *What the avatar's own clothes leave*: they are put away while the gown is on (the skin under the torso and the
    arms is whole on every bride and groom of 2026-12-10), but VRoid cuts the skin away under trousers and shoes and
    paints an undershirt or straps on the skin of the chest and shoulders. So a bride wears white satin shoes copied
    from her own (no hollow feet under the hem); a slimmer skirt keeps clear of the seat and the thighs down to the
    middle of the thigh and of the hands at the sides, and falls from there without narrowing (`SkirtSpec.hipTo`);
    lace gloves cover what her sleeves' cuffs covered; and where a neckline leaves the chest or the shoulders bare, a
    copy of that skin in a copy of her skin's own material, every point of it at one point of her forearm's skin,
    covers what is painted there.
  - *The groom*: a tailored suit, chosen for who he is (`suitFor(id)`, `SUIT_OF`; none has a drawn wedding portrait):
    the learner black tie, Leo navy with a grey waistcoat and a champagne tie, Ben charcoal with a burgundy bow, Daniel
    a lighter grey three-piece and a navy tie, Sam navy and a light blue tie, Tom a midnight-blue dinner jacket with
    black lapels, Jonah burgundy, Kit charcoal with a slate waistcoat, Marcus midnight green, Rico a tan suit and a
    brown tie (anyone else one of six by his id): a
    jacket to below the seat, open in a V to its one button and cut away below it, lapels notched near the top, a
    white shirt with a standing collar, a waistcoat or not, a bow tie or a long tie, a white rose with two leaves on the
    left lapel and a pocket square; sleeves over white cuffs, trousers with a crease pressed down the front of each
    leg, black shoes. The jacket's skirt follows the thighs a little.
  - *Motion*: the skirt has nine bones of its own under the hips (one at the waist, an upper and a lower for front,
    left, back and right). Each frame the waist's spring (`Spring`, pushed by the hips' own acceleration: the sway of
    a walk, a stop, a start) turns the whole skirt, the front and the back are swung by the thighs (`skirtKick`: the
    hem stays ahead of the toes, so the hem can be a ball gown's and not a tent), and the lower skirt comes round late
    in a turn. The veil has one bone under the chest with its own spring and a breath of air. No geometry is touched
    after it is built; only those ten bones turn.
  - *Shading*: MToon like the avatar's, with a warm rosy shade for the white (so the folds read) and a deep cool one
    for the suits, a little rim light; lace, seams, glitter and the veil's border are painted once on small canvases
    shared by everyone (`getTextures`; none in a test). About 16 k triangles in 21 meshes for a bride, 10 k in
    30 for a groom (Emma and the learner, counted in the town), one skeleton per person, nothing rebuilt per frame.
  - Everything is measured by the rest pose read when the avatar was put on (`restRig`, now with the shoulders and
    toes), never the pose of the moment, so the clothes go on mid-stride. An avatar that arrives during the wedding
    puts them on at once (`putWedding` at wear).
- **Classic look and a code body** (`person.ts setWedding`, `wedding.ts classicWeddingPieces`): the top and trousers in
  the role's colours (bride white, groom dark), and what a look wears over the top (a coat and its sleeves, an apron,
  dungarees, a tie, a scarf: slot `over` in `body.ts`) painted the same; the bride a ball-gown skirt to the ground in
  soft folds (2026-12-10; the same `folds` as the avatar's) and a veil
  round the back of the head (never so far forward that it hides the face side on) with a band over the crown; the
  groom a shirt front, lapels, a bow tie and a flower. A character whose avatar is still loading carries the role on its code
  body, so nothing breaks while it loads.
- **Quaternius bodies** have no wedding clothes (`quatBody.ts` was not touched): the learner never wears one and every
  person who can be married is young (VRoid), so none is at a wedding.
- **Admin sheet** `#/duyet-k7q2m9x4?wedding`: everybody who can marry, the brides then the grooms (the learner of each
  sex, every suitor of the town and of Westbay, read from `data/romance` and `data/city/romance`), then the two code
  bodies, then four couples side by side; each from the front, three-quarters, the back and mid-stride side on (the
  springs have run, so the sway shows in the still). `?wedding=cafe,square` shows only those; `&big` draws each picture
  2.2 times larger.

Looked at in pictures only (software renderer, `scripts/town-shot.mjs`): the admin sheet before and after, and a wedding
on the plaza. Known: Zoe's hair is the sample's with its back tucked up and a bun drawn on top, close to her portrait's but with the sample's straight fringe, not her portrait's swept parting (her skin, baked tan-brown, was re-baked to the portrait's light beige on 2026-12-10: `scripts/vrm-recipes.json` cinema, VRM_VERSION 8); the skin cover is one flat colour of the skin, a shade off where the avatar's skin is
painted with gradients; a trailing foot can show a dark gap at the ankle above the shoe in a stride; the skin check is per avatar, so an avatar whose skin is cut away under its clothes keeps them
and the clothes are built over them (none of today's suitors); the lace is painted at one scale, so it reads as a fine
texture from the town's camera and as small flowers up close; the veil is draped once at rest, so a head turned far
lets it cut the hair a little; the springs were tuned on stills. Nobody has watched it move on a real screen, or a whole
wedding scene played from the love panel.

### Đồ hẹn hò và đồ ở nhà (2026-12-17, bước 1: Lily và Zoe)

`chars/outfits.ts` (ai mặc gì, theo bức vẽ `public/portraits/<place>-date*`, `-home*`) và `chars/vrmOutfits.ts` (dựng,
cùng cách với đồ cưới: đo thân lúc nghỉ, mọi mảnh skin vào xương của avatar; chỉ giấu áo của avatar, và quần nếu là váy).
Lily date: váy yếm vàng in hướng dương, cardigan trắng ngắn, một bông hướng dương cài băng đô; home: áo len tím rộng tụt
một vai trên áo thun trắng (2026-12-19, chủ app: "đồ hẹn hò của lily xấu quá", đổi hai bộ, ảnh `park-date*` / `park-home*` đổi
theo). Zoe date: áo satin hồng cổ V sâu, tay bèo, chuỗi ngọc; home: hoodie kem rộng có mũ, dây rút
và miếng patch cuộn phim. `Character3DPlus.setSceneOutfit('date' | 'home' | null)`; đồ cưới thắng khi đang mặc. Chưa nối vào
cảnh nào. Xem: `#/duyet-k7q2m9x4?outfits=park,cinema` (`&big`; `?outfits=park.date` một bộ).

Bước 2 (cùng ngày): Emma (`cafe`), Mia (`friend`), Sarah (`office`), Kim (`clinic`). Thêm các kiểu `pullover` (cổ tròn gân,
có khăn tùy chọn), `layers` (áo trong + cardigan mở: camisole cổ vuông hoặc sơ mi cổ bẻ, mặt dây chuyền / ghim vịt),
`wrap` (áo quấn cổ V, tay dài). Emma date: cardigan hồng, camisole kem, mặt dây vàng; home: áo len hồng. Mia date: áo len
tím + khăn len kem to; home: hoodie tím + khăn hồng. Sarah date: cardigan xanh cổ vịt, sơ mi kem, ghim vịt vàng; home: áo
len xám. Kim date: váy yếm vàng hoa hướng dương + cardigan kem (kiểu `sundress` của Lily, không có hoa cài tóc); home: áo
quấn xanh nhạt. Khi mặc đồ thì tạp dề / áo blouse / ống nghe của `vrmGarments` cũng được giấu (như đồ cưới). Quần của avatar:
phần nằm dưới áo được thu vào một chút (trả lại khi cởi), và cái quần ngắn (Bottoms) mặc ngoài quần dài (Slacks) được tô cùng
màu quần dài, không giấu: quần dài của mẫu khuyết ở hông, giấu đi thì lúc ngồi hở một lỗ. Hông phình nhẹ hai bên (`hipSide`) vì da và quần ở đó rộng hơn bảng đo thân.

Sửa sau khi xem lại (2026-12-18, chỉ xem trên ảnh tĩnh dựng bằng phần mềm: đứng, đi, chạy, ngồi):
- `vrmBody` chưa từng gọi `update` của bộ đồ, nên váy dài đứng cứng và chân xuyên ra. Giờ có gọi; vạt váy xoay vừa đủ để
  che đùi lẫn ống chân (`clothClear.ts panelTurn`, đo theo hình), ngồi thì phủ lên đùi rồi rủ xuống từ gối.
- Tóc xõa trên vai được đẩy ra nằm trên áo mới (`liftOver`), mép tay áo chui xuống dưới thân áo (cổ áo hết răng cưa), cổ
  thuyền của Lily ôm qua vai, đuôi khăn của Mia nằm sát áo.
- Cảnh không có bộ nào để mặc thì tạp dề / áo blouse hiện lại (trước đó bị giấu luôn).


**Nối vào cảnh thật (2026-12-18, chủ app OK).** Một đường duy nhất: `TownStageHandle.dressFor(who)` (`engine/stage.ts`;
`engine3d.wearScene`): `{ placeId: 'date' | 'home' }`, gọi SAU lời gọi dựng cảnh (`talkAt` / `meet` / `enterOwnRoom`, vì dựng
cảnh mới thì cởi đồ cảnh cũ), tới `endTalk` / `endListen` / cảnh khác thì về đồ thường. Người nào không có bộ đó (Westbay,
Leo, Max…) thì giữ đồ thường (`hasOutfit`). Trong phòng thì `RoomStage` mặc cho host và visitor lúc dựng phòng (`cast.wear`);
phòng đang mở sẵn thì họ thay ngay (`RoomStage.wear`), còn lúc đi ra thì giữ nguyên tới khi tối màn.
Cô nào mặc gì, lúc nào:
- **Cảnh hẹn của sổ tình yêu (`LovePanel` → `onScene({ wear })`, theo `stepWear(kind)` trong `core/town/outfit.ts`, đúng cái
  bức vẽ chân dung đang hiện):** `date`, `proposal`, `anniversary` → đồ date; `daily`, `kid`, `baby` → đồ home; cưới, tỏ tình,
  chia tay, ghen… → đồ thường (đám cưới vẫn là váy cưới). Mặc xong khi hai người đã ở chỗ hẹn (sau cú dip). Cả thị trấn và
  Westbay (`CityPage.onLoveScene`).
- **Tập vàng "Chuyện riêng" (`goldWear`):** đang hẹn hò, đính hôn hoặc cưới → đồ date; bạn bè và người cũ → đồ thường. Trong
  phòng thì mặc từ lúc dựng phòng, ngoài trời thì thay khi hai người gặp nhau. Chưa theo từng dòng (`outfit:` của dòng
  thoại chỉ đổi tranh chân dung, đồ 3D theo cả cảnh).
- **Nhà riêng (`homeHooks.enter`):** vợ/chồng ở nhà và người được dắt về nhà (khách ở lại) mặc đồ home. Cảnh kỷ niệm ngày
  cưới giữ ở nhà thì đồ date thắng (bữa tối kỷ niệm), mở từ bảng nhà cũng vậy (`homeHooks.wear`), xong cảnh thì về đồ home.
- Không đổi: ngoài đời, trong quán / chỗ làm, cảnh nghe, tập thường (tập vàng của bạn bè), cô nào chưa có bộ. Lily vẫn y như
  cũ (bộ của cô được mặc đúng lúc đúng chỗ như năm cô kia).
Chưa nhìn: cảnh thật chạy bằng tay (chỉ ảnh tĩnh dựng bằng phần mềm), đổi đồ giữa chừng khi avatar chưa tải xong (có nhớ
lời gọi, tải xong thì mặc), ban đêm.


## 16. Phụ quầy cà phê: the short game to come back for (2026-11-24)

The owner asked: "thị trấn có bao nhiêu game này thôi hả? không có game gì gây nghiện giữ chân người học à", and when
told nobody could promise that: "sao mày không thử đi tham khảo ở trên mạng". What the reading came to, and how the
game uses it:

| What keeps a short game played | Source | Here |
|---|---|---|
| One action, understood at a glance, no tutorial | Unity / MAG Interactive, Supersonic on hyper-casual design | hear the order → tap the tiles → "Giao" |
| A patience meter, a combo a miss resets, rising pace | Smith et al., "Order-fulfillment games" (FDG 2019); Tapper, Diner Dash | the bar under the customer, ×1.25 … ×3, less patience as the skill rises |
| Learning is fastest near 85% right | Wilson et al., Nature Communications 2019 | the skill goes up 0.5 for a right tray and down 2.8 for a miss (0.85 / 0.15), and picks the order's level and the patience |
| One simple day streak | Duolingo's retention team (Lenny's Newsletter) | "N ngày liền đứng quầy": a day with one shift, nothing else to it |
| A personal best to beat; the end of a run decides if you play again | devlogs on combo / score design; Kwalee on end-of-level pacing | "Còn 40 điểm nữa là phá kỷ lục 310", "Chơi lại" is the one button |
| A daily reward that cannot be farmed | Game Developer on daily rewards | 24 xu a day over all browsers; score and record still count after |

Nobody can know it holds people until somebody plays it for days: these are the known ingredients, not a promise.

**The game** (`core/town/cafe.ts`, `cafeStore.ts`, `features/town/activities/CafePanel.tsx`, activity `cafe`, first in
"Chơi"):

- A shift is up to 12 customers; 3 misses end it. A customer is one of the twelve residents (never Emma: it is her
  counter). They SAY an order (`data/townCafe.ts`, 10 each: 4 plain, 4 with two kinds or a number, 2 that must really
  be heard: a change of mind, a "no …", near sound-alikes such as "a nice iced tea").
- The learner taps what was asked for on twelve tiles (Vietnamese names: hearing "an iced latte" and tapping
  "Latte đá" is understanding, not matching letters), up to 3 of a kind, "−" takes one back, and serves. The tray must
  be exactly the order.
- The patience starts once the order has been said (BUG-09; if the voice never reports its end, after longer than the
  line can take at the learner's rate: `cafe.ts patienceStartMaxMs`, QA 2026-11-29 NEW-M6): 8 s + 2.2 s a thing (+2.5 s for a level 3), times
  1 − 0.04 × skill, never under 6 s. "Nghe lại" (R) keeps the clock running (owner 2026-12-03: pausing removed the
  challenge); it costs time and the first-listen bonus. The clock only stands while the page is hidden.
- Points for a right tray: 10 a level + up to 10 for speed + 5 for hearing it once, times the combo.
- After a miss the order shows as it was said, with its meaning, the right tray, "Nghe lại" and "Rõ từng từ", and
  waits for "Khách tiếp theo" (Enter): the owner found 3.2 s "qua nhanh quá chưa đọc đc gì". A right tray goes on by
  itself after 0.9 s. The result lists every
  missed order with its connected-speech reveal, "Nghe" and "Rõ từng từ": the learning moment of the game.
- Orders got right least often come first, so a missed one comes back in a later shift.
- Starting a shift takes the player to the café's door with Emma beside them (`onScene`). The customers show as
  portraits in the panel, not in the 3D town.

**Stored**: `town-cafe` (synced; merger `mergeCafe`, laws in syncMerge.props.test): the best score, the skill the next
shift starts from (one under where the last ended), per order how often served / right, per day and browser the
shifts, xu paid, best and whether Emma's friendship was paid. When two browsers both played since their last sync the
**higher** skill stays (owner, 2026-12-23: tier 3/6 on the computer, 1/6 on the phone; the newer one used to win, so one
shift on a browser that was behind undid the other's climb). A drop on a browser that is in step still counts: the
sync merges a key only when both sides changed it. Xu (score / 30, to the day's cap) and +10 friendship
with Emma (8 right trays in a shift, once a day) go to town-progress.

**Voices**: each customer's own Gemini voice (`audioInventory addCafe`: the 120 orders, connected + careful, 240
clips; since 2026-12-15 also the optional groups `cafe-reactions` 180 clips and `cafe-menu` 408, docs/audio.md). The owner's rule, 2026-11-24: "nhân vật mới thì mới xài trình duyệt, nhân vật cũ luôn xài gemini": the old
cast always gets clips, only a NEW character speaks with the browser voice. Until the clips are generated the
browser voice of the customer's sex plays; never a paid request (`browserOnly`).

**Deepened 2026-12-15** (owner: "độ khó quá đơn giản… làm hướng 1 và 2 đi, làm đúng nhiều lần thì độ khó phải tăng lên"):

- **Customers answer the tray** (`data/townCafe.ts CAFE_REACTIONS`, 180 lines: per resident 5 thanks, 5 "that's not what I
  asked", 1 "too late", 2 for a regular and 2 praising a combo of 5+ (`cafe.ts reactionKind`), each in that resident's way of talking, English + Vietnamese meaning). `cafe.ts pickReaction`
  picks one from the shift's seed and the customer's place in it (same inputs, same line). The line shows under the
  verdict and is spoken in the resident's voice (`browserOnly`: the clip if it exists, else the browser voice, never
  paid). After a right tray the next customer waits for the thanks at most 0.9 s past the usual 0.9 s; after a miss it
  plays while the order's reveal (unchanged: text, meaning, right tray, "Nghe lại", "Rõ từng từ") waits for the learner.
- **Quiet from tier 5** (owner 2026-12-18: "đến độ khó từ 5 trở đi thì khi đặt thành công đừng để nhân vật nói mà qua luôn món mới"): a RIGHT tray of a tier-5 or tier-6 order (`cafe.ts QUIET_RIGHT_FROM_TIER`, `customerReacts`) gets no reaction line, shown or spoken; the "Đúng rồi! +N" flashes 0.25 s (`NEXT_QUIET_MS`) and the next customer says their order. Tiers 1–4, and every miss or late tray at any tier, are unchanged. The patience of the next order starts when it has been said, as before.
- **A menu that opens**: 12 tiles at the start, +4 at 12 right trays over all shifts (cappuccino, lemonade, croissant,
  brownie), +4 at 36 (hot chocolate, smoothie, bagel, salad), +4 at 80 (large latte, large iced tea, extra shot, oat milk):
  `cafe.ts MENU_UNLOCK_RIGHT`, `menuStage` (sum of the stored per-order `ok`, so it only grows on merge). `availableOrders`
  keeps only orders whose every item is on the counter. The grid stays 3 columns (names wrap); the start screen says how
  many right trays open the next stage, the result lists the new tiles.
- **Regulars**: `town-cafe.visits` (per resident, the customers of finished shifts, right or not; merged by max). From
  `REGULAR_VISITS` (4) a resident is a regular: a "Khách quen" tag, and their `regular` orders (two each: chatty, with a
  "no …" or a second line) join their pool. No "the usual" / "same as last time": every order is spelled out (the test
  reads each one again with a small interpreter and must come to `items`).
- **120 + 96 orders**: `CAFE_ORDERS_MORE`, ids `cf-<place>-11…18` (tiers 2, 3, 4, 4, 5, 6, regular 3, regular 5), the
  first 120 untouched (`CAFE_ORDERS`; `CAFE_ALL_ORDERS` is what the game uses).
- **Difficulty with no ceiling**: six tiers (`CafeTier`; old levels 1–3 are tiers 1–3): 4 = three things or a long line
  with a new item, 5 = a second line ("Actually, make that …", `CafeOrder.then`, said 1.3 s after the first while the
  patience runs; Giao waits for it, +2.5 s patience), 6 = fast speech, reductions, up to four things. `tierFor(skill,
  roll)`: tier 2 mixes in from skill 2, then 5, 9, 14, 20; from 28 it is 6 (one in five a 5). The step of the skill
  halves at 10, 20 and 40 (a tier takes many shifts), a miss costs 0.85/0.15 of a step so it still rests near 85 %
  right; there is only a sanity cap (`SKILL_CEIL` 100). Patience shortens to half of the order's time (never under 6 s),
  tiers 5–6 are spoken up to 1.2× the learner's own rate (`orderPace`), harder tiers pay +6 per tier over the third.
  It also goes DOWN: misses lower the skill, and a rough shift (3 right or fewer) lowers the next start more
  (`nextShiftSkill`), but a shift takes the shown tier down by one at most (`skillKept`; owner, 2026-12-23: three misses
  took 3/6 straight to 1/6). The result says "Khó nhất bạn giao đúng: bậc N/6" and, in the start screen's closed "Độ khó của
  quầy", that the tier is a game score to tune the difficulty, not a measure of real listening (docs/progress-report.md §6).

Not done: customers walking up to the counter in 3D; a card in Ôn tập for a missed order (it only comes back inside
the game); the daily tasks do not know the café. Not tried by a person: the reactions' sound and timing, the second line
of a correction, the 375px grid with 24 tiles, the felt pace of tiers 4–6 (every number is a guess).

## 17. Vụ án ở thị trấn: one chapter a day (2026-11-24)

The owner, after the café game: "sao mới có 1 game à… tìm được game gì giúp hứng thú gây nghiện cho người học nữa
chưa". The café is the fast game to replay; this is the slow one to come back to, built on two other things the
reading found:

| What brings people back daily | Source | Here |
|---|---|---|
| One puzzle a day: scarcity leaves people wanting the next | Josh Wardle on Wordle (New York Times); Northeastern game-design faculty | a chapter opens the local day after the one before was solved; nothing else to grind |
| An unfinished story | a 2023 two-experiment study (Communication Research Reports): cliffhangers raise suspense and the wish for the next part | every chapter ends on a cliffhanger; a case takes five days |

Honest limits: the popular "Zeigarnik effect" behind cliffhangers has failed replications, and the study above
measured the wish for a sequel, not learning or retention. These are reasons to try it, not a promise.

**The game** (`core/town/cases.ts`, `casesStore.ts`, `features/town/activities/CasePanel.tsx`, activity `case`,
content `data/cases/`, contract `core/town/caseTypes.ts`):

- A case is a cosy mystery of five chapters (nobody is a criminal: a surprise, a mix-up, a kindness). Three cases:
  the fountain's coins (level 1), Emma's recipe notebook (level 2), the unsigned notes on the notice board (level 3,
  where the detail is easy to mishear: thirteen / thirty, can / can't, a correction mid-sentence).
- A chapter: three residents each say 2–3 lines in their own voices, with nothing to read. Once all three were heard,
  a Vietnamese question appears whose answer is a detail said by exactly one of them (a click or its number key); a wrong pick names whom to
  hear again. The fifth chapter asks who did it.
- Solved: 3 stars for the first pick with every witness heard once, 2 with a replay, 1 after a wrong pick; 4 xu + 2 a
  star, once. Then the lines show with their connected-speech reveal, "Nghe" and "Rõ từng từ", the clue goes into
  "Sổ điều tra", and the cliffhanger says why to come back. Closing a case gives its `friend` +20 friendship.
- **Stored**: `town-cases` (synced; merger `mergeCases`, laws in syncMerge.props.test): per case and chapter, when it
  was first solved and its stars (the earlier time, the higher stars).
- **Voices**: every line is in the clip inventory in its witness's Gemini voice, connected + careful
  (`audioInventory addCases`).

Not done: the witnesses are portraits in the panel, not met in the 3D town; a solved chapter cannot be replayed; a
missed detail does not enter Ôn tập; only three cases (fifteen days).

## 18. The games belong together; Giao hàng cho Emma (2026-11-24)

The owner, with the café and the mystery live: "that's it? có 2 game thôi à? các game này nọ cần có context và liên
quan với nhau". Two menu entries with no reason in the story and no way from one to the other were not a game. The
rule since then: **a game is a job at a resident's place, given for a reason, and one job leads to the next.**

- **Phụ quầy cà phê → the customers.** Every resident served right at the counter grows a little closer
  (`CUSTOMER_BOND` +3, once a day each: town-progress daily set `served`), besides Emma's +10. The result names them
  ("Khách quý bạn hơn: Sam, Kim"). So the fast game feeds the hearts that open episodes and courtship.
- **Phụ quầy cà phê → Giao hàng.** A finished shift makes two orders to carry (four a day at most); the result offers
  "Emma nhờ giao N đơn".
- **Giao hàng → the one it was for.** Emma SAYS who the order is for (`data/townDeliveries.ts`, 4 per resident, her
  voice). The better the learner knows that resident, the less she spells out (`delivery.ts deliveryLevel`): a stranger
  is named with their place, from 1 heart they are described by their job, from 3 hearts by something the learner
  knows from their stories (the dog's name, what they love, what happened to them). Knowing the town is what finds
  them. The panel closes, a chip sits over the stage ("Nghe lại", ✕ to give up), and the learner walks up to whoever
  they think she meant: a click on a resident or their house offers the order instead of starting a talk
  (`TownPage startTalk`, `deliveryStore.handDelivery`). The right one thanks the learner in their own voice (their
  shipped gift reaction, no new clip), +8 friendship once a day each (daily set `sent`), 4 xu (+2 when Emma was heard
  once and nobody else was tried). A wrong one says it is not theirs; two wrong and the order has gone cold.
- **Giao hàng → Vụ án.** The card that ends a delivery shows Emma's words with their connected-speech reveal, and
  when today's chapter of the mystery is open, "Vụ án: kỳ N đang mở". A solved chapter offers "Ra phụ quầy Emma".

The order in hand lives in this tab only (`deliveryStore`: a reload drops it; nothing was paid yet).

Clips: Emma's 48 delivery lines, connected only (`audioInventory addDeliveries`).

Not done: Ben's shop and Sam's station have no job yet (a checkout with prices and numbers, a departure board with
times); the delivery has no clock; the recipient does not react in 3D beyond the camera's usual framing; the daily
tasks ("Việc hôm nay") do not know these games.

## 19. Thế giới sống: things to use, a week, a radio (2026-11-25)

The owner, after the walking fixes: the town has "quá ít tiện nghi / event", and "cảnh vật cũng đang chỉ cho có quá,
không tương tác được gì". Measured then: in the whole 3D world only residents, houses and five activity spots could
be clicked; benches, the radio, the well, boats, the lighthouse were scenery; nothing in the code knew a weekday or
the weather, and the Tuesday board games, the Thursday club, the Friday dinner, the Saturday market and the Sunday
roast existed only as words in the residents' lines. This is step 1 of `docs/city-proposal.md` (the city itself is
steps 2–4, not built).

**Cảnh nghe** (`core/town/sceneTypes.ts`, content `data/scenes/`, panel `features/town/scenes/ListenPanel.tsx`,
activity `listen`, not in the HUD's menu). Something HEARD in the world, not a talk the learner is part of. The
whole scene plays as sound only (nothing to read), then one question (overheard) or two (a gist and a detail: radio,
get-togethers), one try each, then the words line by line: decoded, the meaning, "Nghe" (connected) and "Rõ từng từ".
Three kinds:
- **overheard** (24, `oh-…`): the learner sits down on a bench (every bench of the first day, 24 of them) and two
  residents who know each other talk nearby, 4–6 lines. One scene per bench and day (`world.ts overheardAt`), never
  one heard in the days the daily record keeps while others are left. The line before listening is made from who is
  talking ("Sam và Lily đang nói chuyện ngay gần đó."), not from the scene's own `scene` (written for one place);
- **radio** (30, `fm-…`): the little set on the café's terrace table plays Bay FM, the city's station. Marcus, its
  presenter, alone, 3–5 sentences: 9 forecasts (read only in that weather), 9 notices of the weekday, 12 timeless.
  `radioNow`: today's own first, a new segment each time;
- **get-togethers** (15, `ev-<event>-n`, three tellings each, taking turns week by week): 3–4 residents, 8–12 lines.
  `TOWN_EVENTS`: Sunday roast at Grace's, Tuesday board games with Leo, Thursday conversation club with Daniel,
  Friday dinner at Emma's, Saturday market (Tom); Monday and Wednesday are quiet. By the learner's own clock. Today's
  one is at the head of "Việc hôm nay" (`TownHud` `today`), with the weather; "Tới dự" opens it and the stage takes
  the player to the host's place (`onScene`, as a shift at the café does). It waits for the host's place to be built.

**Things to use** (`data/townWorld.ts` `WORLD_THINGS`, `ThingId` = `thing:bench-<n>` | `thing:radio`). They ARE
activity spots (`WORLD_ACTIVITIES`), with a `box` of their own instead of a `prop`: so the click, the walk there, E
beside them, the name over them ("Ghế: ngồi nghe", "Radio Bay FM": `scenes/things.ts`), the hover and "Đến ngay"
are the activity spots' own code. What had to learn about them: `world3d.ts` (the box), `engine3d.ts` (the name: one
line), `TownMap.tsx` (they are not on the map), `TownPage.tsx` (`openSpot`, the button "Ngồi xuống nghe" / "Nghe
radio", `?listen=thing:radio | thing:bench-3 | event:games` opens a panel by a link). A radio was added to the
terrace's model (`props3d.ts`).

**Rules** (`core/town/world.ts`, `worldStore.ts`, tested in `world.test.ts`). As everywhere: only LISTENING pays.
A question right at the first try: 2 xu (overheard, radio), 4 xu (a get-together, plus 2 for staying to the end and
+15 friendship with the host). Paid: 4 overheard, 3 radio segments, 1 get-together a day (`SCENE_PAID_A_DAY`); the
rest can be heard for nothing, and the panel says so. No new stored key: the scenes that paid today are the daily
set `heard` of `town-progress` (one more entry of `DAILY_SETS`, merged as the others are). The weather
(`weatherOf(day)`: about half the days clear, a third cloudy, a sixth rain, the same on every machine) only chooses
the forecast so far: it is not drawn.

**Voices: the browser's, always.** The first version put the residents' 300 lines in the clip inventory (600 clips,
31,211 characters to generate). The owner the same day: "mấy phần này nghe cho vui nên không cần xài giọng gemini, bỏ
ra đi khỏi tốn token tạo giọng". So no scene line is in the inventory, none is ever generated, none makes a paid
request (`sceneAudio.ts`: `browserOnly` always; a test checks the inventory holds nothing of a scene). Each speaker
has a voice name of the scene's own (`scene-<who>`: no Gemini voice's name, so no clip is looked up under it) and
their sex (a resident's from `voices.ts`, Marcus's from `SCENE_VOICES`): the browser gives each a voice of their own
among those of that sex. A browser voice reads word by word and reduces little: these scenes are for following a
talk, for fun; connected speech is trained by Chép chính tả and the residents' own episodes, in Gemini voices.

**Staged in the world** (the owner, on the first version: "nhìn lởm vậy, nhân vật chính thì không ngồi, nhân vật phụ
bị nghe lén thì không thấy đâu"). Opening a bench's or the radio's scene, the player SITS DOWN on that thing's seat
(`sim.sitPlayer`: a seat of `WORLD_LIFE.seats` on the thing's tile, the stool by the radio; drawn seated as a
resident is, `engine3d.ts` reads `sim.playerSeat`); whoever sat on that bench gets up and nobody sits down beside
them meanwhile. The two who are overheard come in from a few tiles off and stand side by side a couple of steps in
front of the bench, turned to each other (`engine3d.listenFrom` → `sim.talkAside`: held there until the panel
closes, then back to their day); both are named, and whoever speaks has the talk bubble over their head and the talk
animation (`ActivityPanelProps.onListen` / `onSpeaking` → `TownStageHandle.listenFrom` / `endListen`, the stage's
`speaking`). A key or a click walk gets the player up. Looked at in pictures (the bench on the plaza, with one of
the two speaking; the stool by the radio); the walk in, the sitting down and the getting up were not watched moving.
The seat and the speakers' spots are `engine/listenSpots.ts` (`thingSeat`, `asideSpots`, tested over every bench of
the town and Westbay: the seat within half a tile of its bench, the two in front of it on open ground, or at its sides
where it faces the water). 2026-11-28 (owner: "ngồi ở ghế này bị teleport tới ghế khác?"): the town page read the
bench from a ref an effect of its own filled, but ListenPanel calls `onListen` from its first effect, which runs
before the page's: the bench of the scene BEFORE was passed and the player was sat down on that one; `onListen` now
reads the bench from the render that opened the panel (Westbay's page set its ref while rendering: not affected).
**Get-togethers staged** (2026-11-27, `features/town/scenes/eventStaging.ts`): everybody who speaks in a get-together
is there. Grace's Sunday lunch, Daniel's Thursday club and Emma's Friday dinner are inside the host's room (through the
dark, the host at their place, the others at the room's extras: `enterOwnRoom` with `more`; the room's shot now frames
those extras too, `roomStage.ts framePoints`); Leo's board games and Tom's Saturday market are on the plaza (an outside
talk with the host, the others coming to stand round: `joinTalk`, the bubble over whoever speaks); one at a place not
built yet is on the plaza too; whoever is not in town is left out. ListenPanel passes the event and its speakers in
`onScene`, TownPage stages it and ends it with the scene. Found on the way: in dev, React's StrictMode ended the staged
scene at once and the panel's guard kept it from being staged again (the player stood at the café's door alone); the
guard is reset now. Westbay's get-togethers and festivals were staged already (CityPage: an outside talk at the host's,
`joinTalk`). Seen in pictures: Friday dinner from "Việc hôm nay → Tới dự" (Emma behind the counter, Mia, Ben and Max at
the café's tables), the Saturday market's four on the plaza with the bubble over the speaker
(`.assets-try/previews/sweep2-event-*.png`); the others not looked at, nothing heard.

**Seeing the town** (`scripts/town-shot.mjs`, `three/webgl.ts wantsSoft`). The machine an agent's commands run on
has no graphics card (WebGL reports "Microsoft Basic Render Driver"), so the 3D town did not draw in its headless
browser or its browser pane, and the walking bugs of that morning were fixed blind. `#/town?r=soft` (dev builds
only) draws the town on the software renderer, a frame or two a second; the script takes a picture of it, with
`--js2` to put the player somewhere (`window.__town3d.sim.placePlayer`) and click things first. Everything of this
section was looked at that way: the bench's and the radio's name and button at 1400 × 900, a bench scene, a radio
segment and a get-together through to the words (the last at 390 × 844).

Not done, not checked:
- nobody has HEARD a scene: the headless browser is mute and plays a scene in a second. The pace between lines, the
  browser voices, Marcus alone for half a minute: for the owner's ear;
- the ~330 English lines and their Vietnamese were written by three agents and read by nobody; their reports list
  invented details (the first city bus at seven twenty, Grace's roast at one, a half-price Wednesday at the cinema,
  flu shots on Mondays, prices in dollars) and lines a native speaker should check (Max's "I've got heaps", Grace's
  "Forty years a nurse…");
- a missed scene is not a review card (the scenes come round again by themselves; the review system knows nothing
  of them);
- nobody but the host is at a get-together's place (the bench and the radio are staged, see above);
- the weather is not drawn; the well, the ducks, the cat, the lighthouse, the boats are still only scenery; nothing
  can be picked up;
- the pay and the daily allowances are guesses.

## 20. Westbay: the city next door (2026-11-25)

The owner: "hiện tại đang ở quy mô thị trấn quá ít tiện nghi/event, dân cư, mở rộng thêm khu bên cạnh dạng như thị xã
thành phố có nhiều event và nhân vật khác, nhân vật cũ vẫn xài giọng gemini, nhân vật mới có thể xài giọng trình duyệt,
nội dung giao tiếp có thể dài hơn và chuyên sâu hơn… nhớ đảm bảo context các nhân vật có thể quen nhau từ trước, đừng
xây dựng mọi thứ một cách hời hợt". The design he approved is `docs/city-proposal.md`; this is its step 2, built. Who
everybody is and who knows whom is `docs/city.md` (the canon: every line agrees with it).

**What it is.** A second map for the same 3D stage, reached by bus no. 9 from Sam's bus station. Eighteen people live
there, each tied to somebody of the town by a detail the town's own lines already said (Sam's cousin who drives a
taxi, Leo's sister, Ben's dad who opened the shop thirty years ago, the Italian place of Emma's birthday, the sister
who never read Daniel's pages…). The learner walks up to somebody and LISTENS: a scene is played as sound only, then
its questions, then the words (the steps of §19's "cảnh nghe", `scenes/SceneFlow.tsx`), but longer and between two or
three people:

| What | How many | Shape |
|---|---|---|
| Episodes of the six main people (Rico, Nora, Frank, Gianna, Iris, Claire) | 18 (3 each) | 12–18 lines, 2–3 speakers, 3 questions (gist, a detail, why / what next) |
| Short talks of the twelve people known | 24 (2 each) | 6–9 lines, 1–2 questions |
| A town resident met in Westbay | 13 (1 each) | 6–10 lines with somebody of the city, 1–2 questions |
| Overheard from a bench in the city | 14 | two people of the city, 4–6 lines, a gist |
| On bus no. 9 | 10 (5 each way) | the bus's loudspeaker and two passengers, a gist and a detail |

**The city is met one person at a time** (`CityScene.needs`, `docs/city.md` §4b): off the bus only Rico has something
to say; he sends the learner to the florist's, she to her neighbours, and so on. The second episode of each main
person brings up the town resident of their story (Sam on the phone to his mum, Leo holding his niece, Ben finding
the supermarket's letter, Emma shown her grandmother's handwriting, Zoe getting Iris's notes, Daniel leaving the
envelope). A scene heard comes back after 2, 7 and 21 days (`CITY_RELISTEN_DAYS`).

**Town residents in the city** (`core/town/city.ts` `CITY_VISITS`, `visitorsNow`): they come up on their own
weekdays (Sarah's Monday meeting, Ben at his dad's on Tuesday, Mia's Thursday karaoke, Zoe and Max at the Lumen on
Friday, Leo at his sister's on Saturday…), whoever a story needs is there on any day (an open, unheard episode in
which they speak: the story never waits for a weekday), and the one the learner is going out with or married to comes
along. They are `TownWorld.guests`: residents of the sim without a place of their own (a `WorldPlace` of no size:
nothing drawn, nothing blocking), standing about near whoever they came to see (`CITY_VISIT_SPOTS`), in their own
look, with their own scene. The learner's children old enough to walk follow them here as in the town.

**Voices** (`core/town/cityAudio.ts`). The people of the city and the voices only heard: the BROWSER's voice, always
(`sceneAudio.ts`: never a clip, never a paid request). (Changed by the owner on 2026-11-30: everybody of Westbay has a
Gemini voice now and plays its clip once made, else the browser's voice: `core/town/cityVoices.ts`, docs/audio.md
"Westbay's voices"; the HUD has a button to choose.) A town resident in a city scene: their own Gemini voice for the
connected line, as in their own episodes (the inventory's `cityScenes`: 103 clips, 5,484 characters to generate,
`npm run audio:generate`; until then the browser's voice of their sex). Their careful version is read by the browser
(no clip for it: half the clips). Honest about it on the page ("Westbay để làm gì?"): a browser voice reads word by
word and reduces little, so the city trains following a long talk; connected speech is trained by Chép chính tả and
the town's own episodes.

**The map** (`data/cityWorld.ts`): 48 × 48 tiles, three districts (Ga & bến xe, Chợ cũ, Phố nghệ thuật), three
streets running east–west and three north–south, the terminal plaza, the market square with its fountain, Station
Park, the seafront promenade; the bay along the near edges (`coast`: the town's sea and mountains draw round it), a
skyline of blocks along the far ones (scenery kind `block`: `h` storeys, four looks; `taxi`: a parked car). Every door
is on a +y face and nothing tall stands on the south side of a street (it would hide the street). The town's
"decorations" (street lamps, flower beds, the fountain, strings of lights, flags) are simply there
(`CITY_DECOR_ON`). Benches (12), Gianna's radio (Bay FM, the same segments) and the bus are things to use
(`CITY_THINGS`). Looks: `city/cityLooks.ts`; the 18 places' models: `city/cityPlaces3d.ts`; both register with the
town's (`registerLooks`, `registerRecipes`) when the city's page loads, so they stay out of the town's chunk.

**The roads out** (owner, the same day, on the first picture: "bị bao quanh bởi núi và biển, đường đâu mà xe bus
chạy"). The city first wore the town's range unchanged: mountains all along the far sides, the sea along the near ones,
and a waterfall pouring into Station Park. Now a world says how its range is cut (`TownWorld.range`, `three/scene/range.ts`
`RangeShape`; left out = the town's `TOWN_RANGE`): the city has no falls and three passes that carry ROADS: a level
cutting right through the range, climbing gently from the map's edge (`ROAD_CLIMB`), with the road drawn on it
(`backdrop.ts`). Station Avenue runs on west through it (the no. 9's road to the town), Station Road and Bay Road north.
`range.test.ts`: each pass is where a street reaches the edge, its floor is level across the road's width, the range
stands beside it. Seen in a picture of the whole city.

**The page** (`features/town/city/CityPage.tsx`; route `#/town?at=city`, `TownRoute.tsx`: two pages on the town's
route, the city in its own chunk). The stage with `world={…}` (`TownStage3D` takes its map as a prop), one button for
what is beside the player ("Nghe chuyện của Rico", "Nói chuyện với Tess", "Gặp Nora trước đã", "Ngồi xuống nghe",
"Lên xe số 9 về thị trấn"; with nobody near: "Tới gặp …" the next person with something new), a sheet for what is
heard, and "Người quen" (who has been met, their tie, how much of their story is heard; somebody not met shows only
their place). A scene with somebody of the city is staged in front of their own place (`talkAt` 'outside'), with a
town resident where they stand ('here'); whoever else speaks and is in the world comes and stands with them
(`engine3d.joinTalk`, `sim.talkAside`). No build panel, no shop, no map: the city adds no menu. Without 3D: the same
scenes from a list.

**The bus** (`thing:bus`, `BUS_THING`): at the town's bus station once it is built (stand T(56, 52)), and on the
city's terminal plaza. Its panel is a ride (`data/scenes/rides.ts`, a "cảnh nghe" of kind `ride`, 2 paid a day) with
"Đi luôn, không nghe"; getting off navigates (`?at=city`, back with `?from=city`: the player stands at the bus
station). `?listen=thing:bus` opens it.

**Rules and data** (`core/town/city.ts`, `cityStore.ts`; synced key `town-city`, merger `mergeCity`): per scene when
it was first heard, the most questions right, how often, when last; the first arrival. Pay: 4 xu a question right the
first time (an episode up to 12), 2 on a re-listen that is due (2 and 1 until 2026-12-22, §53), nothing before it is due (and that listen does not move
the next one); +10 friendship in the TOWN with each town resident who speaks in a scene heard for the first time (the
two places feed each other). Xu and friendship go to `town-progress`. Xu are a game score, never a measure.

**Checked.** Unit tests: the rules (`city.test.ts`), the merge laws, the content (`data/city/city.test.ts`: shape,
canon ties, needs without circles, every line decodes and is SAPI-safe, no copied sentence, Vietnamese without
English words, answers spread), the map (`three/scene/colliders.test.ts` "the city": every door and spot is open
ground, nothing shares a tile, a way from the bus to everybody, and keys walking ANYWHERE stop only at something
drawn: the lesson of the town's unseen walls applied from the first day). Looked at in pictures from
`scripts/town-shot.mjs` on the software renderer: the terminal plaza on arrival, the whole city from above, Rico's
first episode staged with its panel, the bus's panel in the town.

**Not done, not checked** (said plainly):
- nobody has HEARD a scene (the headless browser is mute) or watched people walk in; nobody has played it by hand;
- the ~900 English lines and their Vietnamese were written by models and read by nobody; the owner should read at
  least the six second episodes (they carry the old residents' voices);
- the 103 clips of the town residents' lines are not generated;
- of the proposal's step 2, NOT built: the two work shifts (Rico's taxi dispatch, Nora's flower orders), asking a
  friend along, dates and family outings written for the city (the partner comes along and has their one scene, no
  more), drawn portraits for the city's people (they have 3D portraits);
- the city has no weather drawn, no night-only life, no map or minimap; passers-by are the town's;
- a missed scene is not a review card; pay and friendship numbers are guesses;
- the mountains round the bay are the town's range, cut for the city's roads (see "The roads out" above); the town's own
  range has its two passes but no road drawn through them.

## 21. Westbay grows: six districts, work, outings, long stories, a week (2026-11-25)

The owner, after §20 was pushed and he was told what was still missing of the proposal: "không làm cho xong hết đi".
This is the rest of docs/city-proposal.md (its steps 2 to 4). The canon of everybody and every story is
`docs/city.md` (§7 the later districts, §8 the six long stories, §9 the week and the festivals).

**The map** (`data/cityWorld.ts`): laid out at 72 × 72 (every coordinate in the file), then **stretched to 96 × 96**
(2026-11-26, owner: "thành phố quái gì mà bé như lỗ mũi vậy? mật độ dân số quá đông không hợp lí"): `CITY_CUTS_X` /
`_Y` put land in between the blocks (`data/stretchWorld.ts`: a house, its door and spot never split, a street runs on,
a block of flats across a cut grows), 1.78 × the ground for the same people; the new ground gets low blocks of flats
(`fillers`: bare grass only, one tile clear of every street, square, house, door, seat and spot, two or three storeys),
merged by 12 × 12 chunks in 3D (`buildScenery`) and drawn on the full map (`drawMap` 'block'). The first three
districts were laid out first. New: **Khu văn
phòng** (north-east: Meridian's head office, the Loom design studio, FreshWay's office), **Đại học & bệnh viện**
(east: Westbay Hospital on the avenue, the phonetics lab, the library and the pharmacy on Arts Street's east end, a
campus quad), **Bến cảng** (the peninsula in the south-east: the electronics market, the Bay FM stage, the big wheel,
the ferry terminal, the night market on the harbour square). The bay is an inlet in the south-west now. Two more
streets north–south (College Road, East Road, a third pass in the range for College Road) and two on the peninsula
(Quay Street, Pier Road). 37 places, 18 benches. The map tests of §20 cover it (every door and spot open, nothing
shares a tile, a way from the bus to everybody, keys walking anywhere stop only at something drawn).

**People** (`core/town/cityPeople.ts`): 37. Twelve main people with three episodes each (the six of §20 and Priya =
Sarah's old desk-mate, Vivian = Lily's boss, Dr Osei = Kim's mentor, Professor Adeyemi = Daniel's tutor, Jun = Max's
first boss, Marcus = the voice of Bay FM and Tom's pen-friend), twenty-five people known with two short talks each.
Professor Adeyemi is the one person who talks about what the learner is doing here (how English is really said), and
he promises nothing: the ear is trained by hours. Yuki is a learner like the listener.

**Ca làm việc** (work shifts; `core/town/shift.ts`, `shiftStore.ts`, `shiftTypes.ts`, `data/city/shifts/`,
`city/ShiftPanel.tsx`; synced key `town-shifts`, merger `mergeShifts`): the café game's cousin, ONE engine and panel,
a shift is data. The learner hears a request in the browser's voice and sets two or three things right before the
patience runs out; ten requests a shift (levels 1,1,1,2,2,2,2,3,3,3), three misses end it; points (10 × level, speed,
+5 heard once, a combo), a best score, xu = score / 20 capped at 16 a day for each shift; missed requests come back
and are shown decoded at the end. The patience and its bar run from the caller's first word, however long the clip loads. Five shifts, 40 requests each: `taxi` at Rico's (pick-up, drop-off, when),
`flowers` at Nora's (flower, colour, how many), `desk` at Hana's (who the message is for, what, when), `kitchen` at
Gianna's (dish, change, table), `pharmacy` at Nell's (how much, how often, when: a pharmacist's instructions). The
content test checks that every request SAYS its answer and that an easy one never names a wrong option. Offered
beside the person ("Vào ca") once their first scene has been heard.

**Outings** (`data/city/outings.ts`, kinds 'date' / 'family', ids `cx-<host>-<n>`): with the one the learner is going
out with or married to (they come up on the bus with the learner, always), beside a host who has one: dinner at
Gianna's, two tickets from Wren at the Lumen, the seafront with Jonah at dusk; with a child along, the bakery, the
coffee cart, the comics stall, the fish stall. The partner is `who: 'partner'`, the child `'kid'`: their lines suit
anybody (a test forbids he / she / wife / son…), their name and face come at run time. Their voice is their own
Gemini voice, as in the courtship's scenes (§15): each partner line has a clip in the voice of every resident who can
be courted (11), each child's line in both children's voices (441 clips; `core/town/cityAudio.ts outingVoice`, the
inventory's `cityOutings`). Until the owner had asked "vẫn đảm bảo rule người cũ giọng gemini, người mới thì giọng
trình duyệt đúng không?", they were read by the browser: that broke the rule and was fixed the same day. Once a day each: +15 friendship with the partner, 4 xu a question right the first
time (`cityStore.finishOuting`, the day's `heard` list of town-progress). A second button beside the host: "Hẹn hò ở
đây" / "Cả nhà ghé đây".

**Asking a friend along** (`CITY_INVITE_HEARTS` 3): the town's bus panel has "Rủ đi cùng" (a plain select of the
friends with three hearts or more); they are in Westbay for that visit (`?with=<place id>`) and have a SECOND scene
there (`cv-<id>-2`, `city.ts scenesWith`: theirs only when they came up with the learner): their favourite place.

**The long stories** ("mùa truyện"; `CitySeason`, `data/city/seasons.ts`, `city.ts seasonNow` / `chaptersToday`):
six stories of six chapters, ONE CHAPTER A REAL DAY (the next opens the local day after the one before was heard),
played where it happens: in the city at somebody's place (the person's button reads "Chương hôm nay: …", a 'story'
marker over them) or in the TOWN at a resident's place (`where: 'town'`: the town's "Việc hôm nay" has "Tới nghe",
activity `season`, `city/SeasonPanel.tsx`, staged like a get-together; `?listen=season:<chapter id>`). A season
opens when the episodes it grows out of are heard. Chapters are stored and paid like episodes (`town-city`).

**The week and the festivals** (`CityEvent`, `data/city/events.ts`, `city.ts cityEventsOn`): a get-together every
weekday (Monday at Meridian, the professor's open talk, Jun's scam class, karaoke at Bo's, short films at the Lumen,
the night market with Marcus on stage, the ferry round the bay) and a festival every season of the year by the real
month. Heard as the town's get-togethers (kind 'event', `ce-<event>-<n>`, the browser's voice for everybody, one paid
a day). The stage takes the player to the host's place and gathers whoever speaks (`joinTalk`).

**"Hôm nay"** (HUD, `city/CityToday.tsx`): what is on, today's chapter of each story under way, who of the town is up.

**Voices** (checked by `core/town/cityAudio.test.ts` for every line the city plays): a town resident is heard in their
own Gemini voice wherever they speak in the city (episodes, talks, visits, the long stories' chapters, an outing as
the partner) and the learner's child in a child's Gemini voice; somebody of the city, a passenger, a loudspeaker, a
shift's caller: the browser's voice, always (until 2026-11-30: since then their Gemini clip once the owner makes it,
groups `city-*`, else the browser's voice; docs/audio.md "Westbay's voices"). Two exceptions, both the browser's voice on purpose: the city's
get-togethers and festivals ("cảnh nghe", as the town's own: owner, "nghe cho vui … bỏ ra đi khỏi tốn token"), and
the careful version ("Rõ từng từ") of a town resident's line in the city (half the clips). Clips to generate: the
owner runs `npm run audio:generate`.

**Not done, not checked**: see AGENTS.md §9 (kept there, one list).


## 22. The water, and a page to review everything (2026-11-26)

**The water** (owner, with pictures of a cosier game's ponds: "sao biển/nước xấu vậy", then "tham khảo cozyverse luôn
đi"; its qualities taken, nothing of it copied). The terrain paints the water from WATER_SHALLOW at the shoreline to
WATER_DEEP two to three tiles out (`terrain.ts waterAt`); the shader reads the depth back off that colour
(`materials.ts addWater`): clear turquoise at the shore (the sandy bed shows), deeper and more opaque in the middle, a
soft bright rim where water meets land with small waves lapping in, a slow web of light instead of the round dots it
had. Banks are sand under the water (the brown band is gone); pebbles lie along grass shores. On the lakes (water that
does not reach the near edges: not the sea, not the city's bay): lily pads, some in flower, and up to 60 fish swimming
circles under the surface (the fish material's own shader: nothing updated a frame). Seen only in pictures from the
software renderer (the park lake, the big lake, the beach at night); the motion of the waves and the fish was not
watched. Not done: drifting petals; the small ponds' shape (the rounded shore is tied to walking, §7).

**The sea, again** (2026-12-07, owner on a night overview of Westbay: "biển nhìn chán vậy": one even blue, a faint
repeated ripple, a thin sand strip, no life). The sea and the lakes now have a material of their own (`scene/sea.ts`,
`Materials.sea`; props' small water, the fountain, the well and the creek, keep `water`), used by the terrain's water
and the backdrop's sea, so the two read as one. Its numbers are pure and tested (`seaLook.ts`, `seaLook.test.ts`):
- **depth**: how far a point of water is from land (`seaDepth.ts`, built once per world and shared: the rounded shore's
  exact distance under two tiles, a chamfer distance field over the map and 44 tiles round it beyond, measured to the
  map's land and to the mountains that rise out of the sea) rides in the vertex colour (red = `depthCode`, green = a
  lake); the shader colours by it: a clear turquoise at the shore, teal a tile or two out, blue, deep blue some 30
  tiles out. A lake stops at teal and stays clearer. The backdrop's surface is in cells of two tiles within 28 of the
  island (its colour changes fast there), six beyond;
- **waves**: six directional sines of different lengths (0.7 to 11 tiles) and ways summed in the fragment shader tilt
  the normal (no texture; the ground under them warped by a slow noise and their height varied in broad patches, so
  they never line up into stripes; the finest fade where a pixel is larger than they are), a crest a little lighter;
  smaller in the shallows and on a lake;
- **shore**: a wobbling foam line where water meets land and lines of surf rolling in over the first tile, broken up
  by noise (none on a lake); the sand along the waterline is darker (wet: `terrain.ts landAt`);
- **light**: glitter where the sun (by night the moon) is reflected off the wavelets towards the eye, in the hour's
  colour (`Shared.glint` / `glintColour`, set by `world3d.ts paintGlint` from `glintLook`: warm white at noon, gold at
  dawn and dusk, silver from the moon, none at the hand-over, little under cloud), and the sky's colour on the far
  water at a grazing look (fresnel; since 2026-12-18 the dome's own colours, see "The sea mirrors the dome" below). The material itself is rough (0.72): with a smooth one
  the sun's own specular off the waved normal glared white over the whole sea and the lakes at dusk. The glitter is
  physical, so it shows only on the side of the light: with the default camera the noon sun and much of the moon's
  arc are behind the viewer and the water shows its colours and waves without a glitter path;
- **life** (`seaLife.ts`, sparse on purpose): six buoys 2.5 to 8 tiles out (red, green, yellow; their lamps flash at
  night) and two small sailing boats going slowly round circles far out (a mast light at night), all one merged mesh
  whose bobbing, rocking and sailing are its shader's own; where the world has a lighthouse (the town's cape), its beam
  sweeps the sea at night and fades where it points inland. Spots are picked from the depth, clear of the harbour's
  own boats and jetty. Westbay has no lighthouse: it gets the buoys and boats only.

Cost: the same water draw calls as before (terrain 1, backdrop 2), plus one for what floats and one for the beam (the
town); no texture, no pass; the depth field about 10–30 ms once per world (most in the terrain's first build). Seen
only in still pictures from the software renderer; the waves' motion, the surf, the flashing lamps, the sailing and
the beam's sweep were not watched, and nothing was tried on a phone or a real GPU.

**Duyệt nội dung** (`#/duyet-k7q2m9x4`, `features/admin/AdminPage.tsx`; owner: "cho tao một tài khoản quyền admin đi để tao đi
review toàn bộ"). The app has no accounts or server, so there is no admin to log in as: this page, reached by its
address only, lists every listening scene of the town and of Westbay by kind (episodes, the long stories' chapters,
talks, visits, outings with a choice of partner and child, get-togethers, festivals, overheard scenes, rides, the
radio) and every work-shift request: each line with who says it, the English, the meaning, a play button in the voice
the game uses, the questions with the right answer marked, "Nghe cả đoạn". It reads only: no coins, nothing written,
nothing waits for a day. Not in it yet: the town residents' own episodes and arcs, quick chats, street talks, the café's
orders, the cases (they have their own panels in the town).

**Giọng từng nhân vật** (2026-12-06, owner: "có router nào review giọng của nhân vật không? dạng như ?character=lily
thì liệt kê hết tất cả giọng"): `#/duyet-k7q2m9x4?who=lily` opens a sheet (`features/admin/VoicePreview.tsx`) with
every line one speaker says anywhere, read off the clip inventory (so the episodes, arcs, quick chats, street talks,
café, cases, Westbay's groups are all in it), grouped by source, each with its clip state (Gemini / Kokoro / none) and
a ▶ in that speaker's voice; "Nghe hết" plays them in order. A speaker is a voice + accent note; `?who=` matches the
name squeezed (`mrsokafor`) or the place / person id (`park`, `okafor`). The inventory is built in the page when the
sheet opens: about 1.5 min on the dev server (every module loaded one by one); lines spoken in the browser's voice
only (Mrs Penrose's drama lines, the bench / radio scenes) are not in it.

**Chế độ admin** (the same day, on the page above: "cái quái gì đây, tao muốn chơi game mà"). The page at its hidden
address now turns an admin mode on and off (`core/admin.ts`): the app reloads onto a SANDBOX of its own (every stored
key under `nghe-noi-am-admin:` instead of the learner's; a device-local flag), seeded the first time
(`features/admin/seed.ts`: every place built, every decoration bought, 99,999 coins, every resident at full hearts,
the city met). Account sync is off in it (`cloud/config.ts` returns no config), so nothing of the sandbox reaches the
account and the real progress is neither read nor written. While it is on, the city lifts its waits (`city.ts`:
every scene open, a story's next chapter at once, every town resident up, every shift open). A banner says so on
every page. "Làm lại từ đầu" throws the sandbox away; "Tắt chế độ admin" returns to the real data. The reading view
of every line is folded under it. Tried in the dev server: turned on (25 things bought, 99,109 coins after the
purchases, 10 hearts each, all 55 city entries open with no "meet … first", 5 shifts), the real town-progress byte for
byte unchanged, turned off. Not tried: the deployed site, a signed-in account in admin mode (sync is off by design).

## 23. The residents as VRoid avatars, with a way back (2026-11-26)

The owner: "thấy mặt nhân vật nào nhân vật nấy y chang nhau, mày không làm đẹp được như stardew valley à?" The
people are built in code from one round body (chars/body.ts), so only colour, hair and the face texture differ. What
was tried that day, all looked at by the owner as pictures: more faces and head shapes on the same body
(`FACE_PRESETS`, `CharacterLook.face` / `head`: still one mould); free CC0 packs (Kenney Mini Characters: "vuông vầy
đâu ra con người"; Quaternius' packs of 2019 and 2022: "vẫn xấu dã man"); and **VRoid avatars** (anime, VRM files),
which he chose: "làm tiếp VRoid nhưng có setting cho chọn model trở lại như cũ", meaning EVERYBODY, not a trial
("rõ ràng tao bảo mày sửa hết").

**What is built.** All 13 residents of the town are shown as a VRoid avatar; the learner can pick the bodies built
in code again.

- **The files**: `public/vrm/<placeId>.vrm` and seven `base-*.vrm`, about 2 MB each, 41 MB together, baked by `scripts/vrm-bake.py`
  (Python 3 + Pillow, run by hand) from pixiv's free VRoid sample avatars after `scripts/vrm-recipes.json` (which
  sample, the resident's hair, skin and clothes colours, taken from the code-built cast). The bake recolours the
  textures by material class (skin: a per-channel multiply; hair, brows, clothes: a luminance-preserving recolour),
  shrinks them (256 px, the face 512, WebP: an avatar's textures weigh on the graphics card, and fourteen are on at
  once), drops the morph targets no kept expression uses and the morphed
  normals, and repacks the file: 221 MB of samples became 30 MB. The samples themselves are NOT in git
  (`.assets-try/vroid`, fetched from github.com/madjin/vrm-samples, a mirror): nine declare CC0 in their own meta
  (HairSample_Female / _Male, Sakurada_Fumiriya, Sendagaya_Shibu / _Shino, Darkness_Shibu, Victoria_Rubin, Vita,
  Vivi); AvatarSample_A, B, C are "not CC0" but their VRoid Hub pages, read on 2026-11-26, allow corporate and
  individual commercial use, redistribution and alterations, attribution not required. `fem_vroid` / `masc_vroid`
  of that mirror have no clear licence and are not used.
- **Who is who**, picked from each resident's DRAWN PORTRAIT (public/portraits; owner, the same day, on the first
  bake, which took its colours from the code-built cast: "diện mạo gì mà không map avatar vậy?"): the hair style
  and the clothes of the portrait pick the sample, the recipe gives its hair, skin, eye and clothes colours. Leo
  (orange hoodie) and Tom (red hoodie) = HairSample_Male; Daniel (mustard sweater, maroon tie) and Sam (navy uniform,
  gold tie) = Sakurada_Fumiriya, a shirt, vest and tie; Ben and Max = AvatarSample_C, a jacket; Emma =
  Vivi (a green apron dress); Mia = HairSample_Female (black twin tails; its cat ears are part of the hair and stay);
  Grace = AvatarSample_A (a bob and a cardigan) in grey; Sarah = Sendagaya_Shibu (a bob, a vest over a shirt); Kim =
  Victoria_Rubin (a long side ponytail) in white; Zoe = AvatarSample_B; Lily = Sendagaya_Shino (long hair). Ten
  samples, three of them men: the six men share three faces. Every face is a young anime face: Grace is not an old
  lady, Ben has no beard, Emma no ponytail, Zoe no bun.
- **On the head, in code** (`vrmBody.ts wear`, `VrmExtra`), what the portrait has and no sample does: round glasses
  (Grace, Daniel), a bun (Grace), a uniform's peaked cap with a gold band and badge (Sam), sunglasses pushed up into
  the hair (Tom), a crown of flowers (Lily). Placed by the eye bones and by the face mesh's own front (glasses sit
  on the nose); `tall` per resident.
- **The bake's lessons** (`scripts/vrm-bake.py`): dark cloth recoloured by luminance alone stays black (Sam's navy
  uniform did), so clothes get a floor (`lift`, picked from how dark the image is) and hair one that grows with the
  target's lightness (grey and blond on a sample's black hair); and a sample may tint a pale texture through the
  material's colour (the older samples' black hair), so a recoloured material's `_Color` and `baseColorFactor` go
  to white. `VRM_VERSION` is 3.
- **Everybody else** (owner, the same day: "sửa hết toàn bộ nhân vật luôn đi chứ"): the learner, passers-by,
  children, the people of a room and Westbay's 37 have no file of their own. Seven TINTABLE bases
  (`public/vrm/base-<name>.vrm`: three men, a jacket, a hoodie, a shirt and tie; four women, a bob, long hair, a
  ponytail, a bob with buns) are baked with white hair and clothes and one light skin (`BASE_SKIN`); `vrmFor(id,
  look)` picks the base from the code-built look (who it reads as, the hair style, a tie or a collar; the same
  person always the same base) and `vrmBody.ts paint` multiplies each material by the look's skin, hair, top and
  bottom colours. Glasses, sunglasses and a cap carry over; a bald look hides the hair; a child stands lower (its
  head keeps its size: a larger one throws the hair's spring bones about). The wardrobe's outfit colour repaints
  the top (`setOutfit`); hats do not show.
- **The engine**: `chars/vrmPeople.ts`: `dressWhenNear` is asked each frame for everybody (residents, passers-by,
  children): an avatar is fetched only for somebody within 18 tiles of the middle of the view,
  and at most `MAX` 22 are worn at once (three files read at a time): when a nearer one wants theirs the farthest takes theirs off
  (`Worn.undress`, the code body shows again). `dressInVrm` (kept on whatever the count) for the learner and for the
  people of a room (`roomStage.ts`). `chars/vrmBody.ts` (`wearVrm`) is lazy, with `@pixiv/three-vrm` and three's
  glTF loader in the chunk `vrm`, about 220 kB. A file that fails to load leaves the code body (so does the portable
  build opened from disk, which cannot fetch); since 2026-11-29 (QA NEW-M5) it is tried again after 30 s, then 60 s,
  three tries in all (`vrmPeople.ts TRIES`, `RETRY_MS`), the code body shown meanwhile and during a retry.
- **Nobody is seen changing bodies** (owner: "mới vào sao vẫn còn model cũ vầy đợi 1 lúc nó mới thành model kia, mày
  làm UX tệ quá"): somebody whose avatar is on its way is not drawn until it is there (`vrmPeople.ts start` hides the
  code body; a failed file brings it back), and the engine keeps the town's loading card up after the first frame
  until `avatarsSettled()` or `AVATAR_WAIT_MS` 9 s.
- **No animation files.** The hidden code body keeps its Animator; its pose is copied onto the VRM's humanoid bones
  each frame, so sit, talk, wave, yes / no, cheer and the head's look carry over, with the face as expressions
  (blink, happy, the mouth while talking). Bridged: the arms (the code body rests arms down, a VRM in a T), sitting
  (posed for the avatar's own long legs), VRM 0.x looking down −z.
- **The walk and the run are the avatar's own** (owner, on the copied gait: "đi chẳng tự nhiên gì cả, mày đánh tay
  để làm gì vậy?", "chạy càng xấu hung": the code body's gait is quick little steps with the arms held out).
  `vrmBody.ts` blends in, by `Animator.move`, a cycle of its own: thighs swing ±0.4 rad (0.7 running), the knee
  folds as the leg comes through, the arms hang by the body and swing against the legs (elbows bent running), a
  small lean and twist of the trunk, the hips dipping as the legs spread; the step is as long as these legs make
  it, so its pace follows the ground covered (no sliding by construction).
- **The stride, second go** (owner, on the first cycle, two straight legs swinging like a pair of compasses: "chạy bộ
  nhìn vẫn gớm vậy"): `legCycle` takes a leg through a stride: it leaves the ground bent, folds further as it
  comes through, opens out to land and gives a little under the weight; the knee is lifted further forward than
  the leg is left behind; the toes point down at toe-off. Running, the body is up when the legs are furthest
  apart (walking it dips there).
- **On a vehicle** ("đạp xe đạp thì nhìn như dị tật chân còn không có animation đạp xe?"): the engine tells the
  character what it rides (`Character3DPlus.ride`), and `ridePose` poses for each: a bike is PEDALLED (`legTo`, a
  two-bone reach to a pedal going round with the ground covered, the axle put under the hips by guess, not read
  from the bike's model), hands to the bars; a scooter and a motorbike knees forward; a horse astride; a car legs
  out in front, hands on the wheel. No see-through hole is cut round the player in their own vehicle
  (`fadeInFront`; "ngồi trong xe mà sao mờ mờ").
- **Hats and held things** (2026-11-26): a hat of the wardrobe goes on the avatar's own head (`putHat`: the
  code body's hat geometry brought down to this head by the eye gap; `Character3DPlus.hatId`), and what the pose
  says is held (cup, watering can, rod, book: the same weights as the code body, `PROP_PLACES`) is put in the
  avatar's right hand, kept upright in the body's frame, the book in front of the chest; the fishing line runs to
  its float (`castLine`). Seen on the admin sheet (`?worn`): the cup at the mouth, the can, the rod, six hats; the
  book was edge-on to that camera and not made out.
- **Size**: an avatar stands `TALLER` 0.8 × the code body since 2026-11-27: 0.62 of a tile, just under a door (0.64),
  well under the bus (0.84). History: 1.4, then 1.85 ("người quái có chút xíu vầy": a slim figure reads small on the
  screen), then 1.45 ("bự gần bằng ngôi nhà"), and at 1.45 still "to hơn cả cái nhà cái xe bus". The mistake was
  answering "small on the screen" by growing the body in a world built for the round code body; the answer is the
  camera: with avatars on the view starts at 0.55 of the classic distance (`engine3d.ts zoomUser`; `ZOOM_MIN` 0.3 so
  the learner can still go closer), so a figure is about a sixth of the stage high. Vehicles are drawn as modelled
  (`RIDE_SCALE_AVATAR` 1), the small street things too (§26). In a room an avatar is 1.25 × that (`roomStage.ts
  ROOM_GROW`: the counters and chairs are built for the code body). On ANY vehicle a seated avatar is 1.25 × too
  (`vrmBody.ts RIDE_GROW`, cars only until the sweep below). Seen in pictures on the software renderer (beside
  the bus and the bins, at the café's door, on a scooter and a bike, driving a car and beside traffic in Westbay, in
  the café's room, a talk on the plaza); a driver sits low in the open car; nobody watched it move.
- **The sweep after the resize** (2026-11-27, pictures `.assets-try/previews/sweep-*.png`, the admin sandbox on the
  software renderer). One bug: on the bike, the scooter and the motorbike the rider leaned to its limit and the arms
  still ended short of the grips, stuck out straight; on the horse a small rider sat on a giant (`sweep-ride-*.png`,
  front). Cause: the vehicles are drawn as modelled for the code body and only the cars grew their rider. Fix:
  `RIDE_GROW` (was `CAR_GROW`) for every ride; after it, seen from the side (`sweep-ride-*-side.png`), the hands are at
  the bars on the bike, scooter and motorbike, the rider's leg hangs down the horse's side, the drivers sit at the
  wheel. Looked at and fine: getting off (beside the car); the four district benches and the classic one, the café's
  stool ("Ngồi xuống nghe": seated on the seat, feet down; at the stool a bought blossom tree stands in front of the
  camera, the see-through hole shows the player); the 14 rooms, the hideout and warehouse fifteen (host behind the
  counter, extras on chairs and sofas, everybody under the door); a street talk and a talk outside the pavilion (that
  one frames the building, so the two are about a seventh of the stage high: by design, not changed); the crew
  gathered at fifteen's door; the emote over the name tag, the "!" over Hal; fishing at the pier end with the rod;
  Dr Osei and Hal up close; a phone at 390×844 (the default view, a street talk: the HUD's column clear of the
  people); "kiểu cũ" (zoom 1, the round body in the middle of the car, on the bike and the bench, as before). A name
  tag under somebody's feet is the overlay's rule when there is no room above (the HUD's top row, the stage's edge).
  Not looked at: children (the sandbox has none), Grace's stoop up close (she was in the woods), held cup / can / book
  in the street, the wedding, a passenger getting in or out, the boat, the police car, night; motion, sound, a real GPU.
- **The second sweep** (2026-11-27, `.assets-try/previews/sweep2-*.png`). Fixed: in a car or the sports car the driver
  sat forward of the seat's back (`car-seat-2.png`): an avatar's hips now go `seatBack` 0.04 of a tile further back
  (`vehicles3d.ts RideSpec`, `engine3d.ts seatOffset`, the wheel's reach in `vrmBody.ts` from there), back against the
  seat, hands still on the wheel (`sweep2-car-seat.png`). Looked at and fine: a child following the player (a toddler
  set in `kids`, about knee to hip of the grown-up); the straw hat from the wardrobe on the avatar's head; Grace, Ben,
  Dr Osei on the admin page's `?elders` sheet (lines and beards drawn, Grace's glasses and bun); the wedding (the one
  courted beside the player, the town walking in round them); a passenger set down beside the car; the patrol car beside
  the player (their head just over its roof); night in the town and in Westbay (lamps, string lights, windows lit). Not
  made out: held things in the street (at the game's noon nobody near was holding one), Grace's stoop walking (she was
  indoors at the hours tried), anybody standing IN the boat (in the headless browser the ride goes straight to its
  landing). Noted, not a bug: a setState in a dev check that changes `look` or `kids` rebuilds the player, and for a few
  seconds the residents are hidden while their avatars come back.
- **The everyday pace is a walk** (2026-11-27, after the owner played the build with the avatars' own rhythm: "sao đi
  mà vung tay nhiều dữ vậy, chạy mới vung tay nhiều chứ, đi tự nhiên như nhân vật nữ này đc nè", a resident strolling
  with her arms hanging nearly straight). The player's everyday 1.6 tiles a second had been an easy jog (elbows bent,
  arms pumping, a lean and a moment in the air). Now every pace up to it is a walk (`vrmGait.ts WALK_UP_TO` 2.6 of the
  body's heights a second, a full run from 4.4: Shift / `PLAYER_RUN` 2.8, or anybody the sim sets running), with a step
  up to 1.22 × longer the quicker the walk (`avatarWalkReach`) and the arms hanging nearly straight, swinging a little
  more (`vrmBody.ts armSwing` 0.18 → 0.24). The rhythm is NOT raised to make up for it (at most 3.3 steps a second):
  the feet slide a little more at the everyday pace; the owner has minded legs going too fast, never a sliding foot.
  A child is shorter, so the same ground speed is more of its heights: a child keeping up with the player at 1.6 runs
  (about 0.8 of a run), as a child beside a walking grown-up does. Pictures `stride-walk-fix.png` (the `?stride` sheet: "Thường 1,6" beside "Dạo 0,7" and "Chạy 2,8")
  and `stride-walk-town.png` (the town's pictures are taken with motion reduced, so it shows the player standing).
  Seen only as posed phases: nobody has watched it walk.
- **Legs, paving and hair, after the owner played** (2026-11-27). Three things he found:
  - "chân nó chuyển động nhiều quá" (the speed to stay): the legs turned as fast as the ground went by under a
    walking stride, about six steps a second at the everyday pace and seven running. Now a person's rhythm
    (`chars/vrmGait.ts` `avatarCadence`: about 2 strolling, 2.7 at the everyday pace, at most 3.3; `avatarRunShare`:
    the everyday pace was first an easy jog, a jog has a moment in the air; see the next bullet), the thigh's swing ±0.36 rad walking to ±0.56
    running (was 0.46–0.74), the back foot kicked up less, the arms' swing about two thirds of what it was
    (`vrmBody.ts legCycle`, `armSwing`). Tested: nobody over 3.3 steps a second at any speed and height
    (`vrmGait.test.ts`). A sheet on the admin page shows a cycle in eight phases side on at the three paces, Grace and
    a child (`ModelPreview ?stride`, pictures `.assets-try/previews/stride-before.png` / `stride-after.png`). A body
    "sat on the ground" in pictures while walking: with motion reduced (the headless browser, and anybody with
    animation effects off) the engine moves people but passes no time to their legs, and the feet stayed planted while
    the body slid on, the legs dragged out along the ground; now the feet go with the body when no time passes
    (`anim.ts`, for the code body too; `gait-world-check.png`).
  - "cái nền gạch nó ăn mất chân": the path stones stood 0.04 of a tile up, the plaza's slabs 0.025, its curb 0.075,
    and an avatar's shoe is about 0.025 high. Everything laid on the ground is now flatter instead of lifting people
    (`scene/terrain.ts PAVING_TOP` 0.012, `CURB_H`; `paving.test.ts`; since §57 the stones and the plaza are painted, with no height at all): people, pets, vehicles, seats and
    shadows already stand at the ground. Pictures `paving-*-after.png` (the stones by Grace's at night, the plaza).
  - "tóc … cứ chỉa chỉa": three-vrm keeps a spring bone's hit radius, its colliders' radii, its stiffness and gravity
    in the file's metres while only positions follow the scale; drawn at about 0.4 of its file's size, the sphere the
    hair keeps out of was 2.5 × the head, and the hair stood out from it (Sarah's bob as two horns, Grace's bun with two
    wings). `vrmBody.ts springScaler` brings them to the scale drawn (again when a seat on a vehicle changes it).
    Pictures `hair-elders-after.png` (against `sweep2-elders.png`), `hair-sarah-room.png`, `hair-residents.png`. The
    learner's spiky hair is its sample's style. Nobody has watched the hair sway, the new rhythm or a jog move.
  - "con pet nó bự quá vậy": every pet stood about 0.36 of a tile, 58 % of an avatar, a dog up to the chest. With
    avatars on, `characters.ts createPet` draws them at `petScale` (a dog, a fox, a panda 0.58: just over the knee; a
    cat and the small ones 0.5), the speed handed to their legs divided by it so the feet keep their step; in a room
    with the room's people (`ROOM_GROW`). The classic people keep them as built; the wardrobe's and the egg's pictures
    follow the look (beside the avatar since 2026-12-10, §10 Tủ đồ). Where the pet walks behind the player and the town cat's body in the sim are as before.
    Pictures `pet-after*.png` against `gait-jog-1400.png`.
  - The body "sat on the ground" in those pictures was not the new rhythm: it came from motion reduced (above), and
    every picture from `scripts/town-shot.mjs` is taken that way (the headless browser asks for reduced motion), so
    judge a gait on the `?stride` sheet, never on a town picture.
  - "thằng tí hon nào đây?": a child's avatar height was taken twice by its look's scale (`data/townVrm.ts vrmFor` gives
    a child `tall` = scale × 0.84, and `vrmBody.ts` multiplied by `anim.tiles`, which holds the scale again): a
    schoolchild stood 0.47 of a grown-up, a toddler a third, dolls with grown-up bodies. Now `vrmBody.ts` takes a child's
    height from `tall` alone: a schoolchild 0.63, a toddler about 0.49 (the player's children, passers-by in the town and
    Westbay, in rooms with `ROOM_GROW`); a child's head is drawn 1.15 × (`KID_HEAD`, the raw head bone, what is worn on
    it too), and `springScaler` now takes each hair collider and joint at its own bone's scale, so the larger head does
    not throw the hair out. The legs are not shortened (the gait reads the legs' lengths). Pictures
    `kids-after-family.png`, `kids-after-passer.png` against `sweep2-iso-3-kids.png`. The classic people are as before.
  - The grafted hair of `VRM_VERSION` 5 spread out again: its strands rest INSIDE the head's colliders of the body it
    was baked onto, so the springs pushed them out at once. `vrmBody.ts restOutsideColliders` (after `springScaler`):
    a joint whose rest tip is inside a collider loses its colliders, one close to one gets a smaller hit radius; the
    tips now move 0.01–0.026 from rest, as without collisions (pictures `hair-v5-cast.png` / `-after.png`,
    `hair-v5-{sarah,kim,emma,player}.png`).
  - **Clothes built in code** (`chars/vrmGarments.ts`, called from `vrmBody.ts`; for the portraits the samples could not
    match): Kim's doctor's coat down to just above the knee (tails from the hips, open at the front) and a stethoscope
    draped round her neck (one tube over the collarbones and round the back of the neck, the chest piece on the right);
    Emma's mint apron and Ben's green one (a bib from under the collarbones with a strap round the neck, a skirt to
    above the knee, ties round the waist). Each is measured on the avatar's own body at rest (the torso's front, back and
    width at each height, hair and face left out; what lies on the chest follows the body's front point by point, and the
    see-through parts of the samples' tops do not count: measured as cloth, they left the apron and the stethoscope in the
    air, 2026-12-18), hangs from a bone (bib and stethoscope the upper chest, the rest the
    hips) and is shaded MToon like the avatar's clothes (tinted at night with them). What hangs from the hips swings
    with the thighs each frame (`update`, after the pose): the apron's skirt by just enough for its hem to stay in front
    of the thigh furthest forward, the coat in two halves, each with its own thigh, parted at the back like a vent; a
    thigh raised to a seat lays them on the lap. Without the swing the front thigh went through the apron and the back
    leg through the coat (picture `garments-stride-zoom.png` before the last fix). Admin sheet `?garments`: the portrait,
    a close look at the chest, without the clothes, then with them from the front, half turned, the side and the back;
    `?stride` has rows for Kim, Emma and Ben. Pictures `garments-sheet.png`, `garments-kim-zoom.png`,
    `garments-stride.png` / `-zoom.png`, and in their rooms at the usual camera `garments-{kim,emma,ben}.png` (Emma's
    apron shows only as a mint strip there, side on behind the counter). Seen only in pictures on the software
    renderer, with motion reduced or a stride posed: nobody has watched the swing move, seen it sitting, or judged it at
    night.
- **Cost**: `slim()` drops the outline pass and merges skinned meshes that share a material (a sample's 90–130
  draw calls become about 23). On the software renderer: the plaza with 10 avatars worn of 21 people, 249 draw calls
  and 0.77 M triangles; Westbay's terminal with 7 worn of 50, 254 and 1.31 M (the town alone: about 100 and 0.5 M).
- Night: a VRM's colours are multiplied towards `NIGHT` with the scene's night amount (a light blue-grey: the first
  value turned dark clothes into a silhouette on the owner's screen). The name tag sits over its
  head (`headTop`).
- **The way back**: `townUi.people` `'anime' | 'classic'` (device-local, default anime), Cài đặt → Thị trấn → "Nhân
  vật trong thị trấn". It applies when the town is opened.
- The service worker keeps avatars cache-first in their own cache (`nghe-noi-am-vrm`); `VRM_VERSION` in the address
  goes up when the files are baked again.
- The admin page has the sheets used to look at all this, dev server only (`features/admin/ModelPreview.tsx`:
  `?cast` every resident's avatar, `?acts` the actions, `?bases` the twelve samples), and `LookPreview.tsx` (the 16
  faces; the 13 pieces of street furniture of `scene/furniture.ts`, in the world since 2026-11-26: §26).

- **Older faces and beards** (2026-11-27; owner, on Dr Osei's young anime face beside his portrait of an old doctor
  with a white beard: "không làm model già đi được hả? không khớp avatar"). Who is older or bearded was read off the
  drawn portraits one by one (`data/townVrm.ts`: `VrmFace` { age 'older' | 'old', beard 'stubble' | 'moustache' |
  'goatee' | 'short' | 'full', its colour, stubble }): Grace old; Ben a short dark beard; in Westbay Dr Osei,
  Professor Adeyemi (white goatees), Frank (a short grey beard), Hal (a full grey beard), Mei and Mrs Okafor old;
  Mr Finch, Mr Whitlock and Captain Odile older; Gus a moustache over stubble; Marcus, Jonah, Theo and Rico short
  beards; Priya and Vivian listed with nothing (white hair, young faces). Anybody else by their look (`faceOf`): a
  'beard' extra is a short beard of the hair's colour, grey hair an older face, a child never. A look's 'coat' (Osei,
  Nell) turns a tintable base's top white.
  - `chars/vrmAge.ts ageFace`: lines drawn on a canvas copy of the face's skin texture, blurred a little and
    MULTIPLIED (darker skin, so they survive the tint and show on dark skin): forehead lines and nose-to-mouth lines;
    'old' also crow's feet, bags under the eyes, hollow cheeks, lines down from the mouth; stubble as dots. The copy
    replaces both the map and MToon's shade texture (else the shaded side keeps the young face). A bald head's
    painted hairline becomes bare skin on the same copy (Frank and Adeyemi had a black skullcap). Where things are on
    the texture (`FACE_UV`) was measured on the seven bases and two residents' faces: VRoid faces share one layout
    within about 2 %.
  - `beardMesh`: ONE mesh grown from the face itself: the face's own triangles under the nose, picked by their place
    on the texture (`beardAt`, the lips always left open), pushed out along their normals, thin at the edge, a full
    beard hanging below the chin; on the head bone (it does not follow the mouth's morph targets).
  - 'old' bodies stoop (spine forward 0.28, the head held up only a quarter against it so it reads a little bowed,
    the upper arms 0.12 forward; not when seated or riding) and take shorter steps (`legCycle` stride 0.7) with the
    foot carried low (`lift` 0.6), less arm swing (0.55) and, at a stroll, a slower rhythm (0.88 × at 0.7 tiles/s, back
    to the usual one at 1.6; the sim's ground speed unchanged). Numbers from the bake's session, applied as proposed
    after `?stride` (rows Grace 0,7 / 1,6, Hal 0,7) and the usual camera: `elder-gait.png` (Grace and Hal at a stroll,
    eight phases side on), `elder-gait-sheet.png`, `elder-grace-player.png`. 'older' bodies (FACES age 'older') do not
    stoop. Seen only in pictures with a stride posed: nobody has watched it move. Old brows are as pale as the hair (tintable bases only).
  - A bald avatar's crown is closed by a dome of its skin colour (`scalpMesh`; the face mesh is open where the hair
    was, and the inside of the head showed as a dark skullcap): one more mesh for a bald person.
  - Seen on the admin sheet `?elders` (each person: portrait, the avatar without age, with it, with it face on, the
    body; `.assets-try/previews/elder-sheet.png`, `elder-faces.png`) and in the world at the usual camera, the person
    put beside the player (`elder-world-home|shop|osei.png`, `elder-world-close.png`): there Ben's dark beard reads,
    Dr Osei's white goatee is a small pale patch, Grace's lines do not show at all (a head is some 25 px).

- **Older people dressed and built their age** (2026-11-27, later; owner, playing: "mấy ông bà già không làm già thêm
  được hả, nhìn mặc đồ xì tin quá", on Grace in a pink top, a short skirt and black tights). Every woman's sample
  (`?bases`) wears a short skirt over bare legs, socks or tights; the men's all wear long trousers. So:
  - **Slacks, baked** (`scripts/vrm-bake.py apply_slacks`, recipe `"slacks": true`): a VRoid body's legs are part of
    its skin, on the same place of every sample's skin texture (the lower halves of its two side columns: Victoria
    Rubin's stockings and Vivi's painted boots lie there). Those triangles become a mesh of their own in a cloth
    material named as the bottoms (`…_Slacks_Bottoms_01_CLOTH`: tinted with the bottoms' colour in the bake and, on a
    tintable base, at run time by `vrmBody paint`), pushed out along their normals from nothing at the top of the
    thigh to about 2 cm at the hem, so they read as a pair of slacks, not tights; the sample's short skirt, in the same
    colour, reads as the top of them. One draw call more on such an avatar.
  - **Eyes a little lidded, baked** (`apply_eyes`, recipe `"eyes_settle": {"Close": 0.22, "Sorrow": 0.25}`): two of the
    face's own morph targets added into its rest shape; blinks and expressions play on top as before.
  - **A blouse** (`paint_blouse`, recipe `"blouse"`): Grace's black lace camisole (painted on the sample's skin, both its
    colour and its MToon shade image) is a cream blouse, as in her portrait.
  - **Three new bases** (`data/townVrm.ts ELDERS`): `base-f-elder` (AvatarSample_A, the bob and cardigan, with slacks),
    `base-m-elder-jacket` (AvatarSample_C), `base-m-elder-shirt` (Sakurada_Fumiriya, shirt and tie), all with the
    lidded eyes. Anybody whose face is older or old (`FACES`, or grey hair: `faceOf`) wears one: a woman the cardigan
    and slacks (her grey bun built on, `bun:#…`: Mei, Mrs Okafor), a man the shirt with a tie, collar or coat, else the
    jacket, never the hoodie. Mrs Delaney and Kemp (the jobs' people, no portrait: "greying", "dark hair going grey")
    are listed as older. An older person stands 0.98 of their height, an old one 0.94; Grace 0.91 (was 0.94).
    Grace's own file is baked again with slacks (plum), the blouse and the eyes. `VRM_VERSION` 4. `public/vrm` 41.8 MB
    → 48.4 MB (23 files).
  - Lines on an old face a little deeper and wider (`vrmAge.ts`: 0.7 / 0.013, older 0.52 / 0.011; the line from the
    nose ends at the mouth's corner, no lower); the first try (0.82) read as paint up close and was taken back.
  - Seen (software renderer): the `?elders` sheet (`elder-sheet-3.png`), Mrs Okafor, Captain Odile, Mei, Dr Osei, Prof
    Adeyemi and Frank beside the player in Westbay at the usual camera (`elder-women-street.png`,
    `elder-men-street.png`), Mrs Okafor and Captain Odile close (`elder-women-close.png`), Grace in the town at the
    usual camera and close (`elder-grace-street.png`, `elder-grace-close.png`). Not seen: Hal, Mr Finch, Mr Whitlock,
    Mrs Delaney and Kemp in the world (Hal and Mrs Delaney were called to the group and did not show; not looked
    into), anybody at night, walking.
  - The posture proposed here (a stronger stoop 0.17 → 0.28, the head −0.6 × stoop → −0.25 ×, upper arms 0.12
    forward, `stride` 0.78 → 0.7, swing 0.7 → 0.55) is in `vrmBody.ts` since, with a low foot and a slower stroll
    (above, "'old' bodies stoop"). Shorter legs and a heavier body
    cannot be baked safely (scaling the leg bones in the file moves the feet off the ground the engine measures):
    only the height is lower. Faces are still young anime faces with lines (the eyes lidded now). The hair standing
    out in tufts on every avatar is the spring bones' collision sphere kept at the file's size (another session's fix in
    `vrmBody.ts springScaler`), not the bake.

- **Every resident's clothes and hair matched to the portrait** (2026-11-27, later still; owner: "nhiều nhân vật ko map
  quá, bác sĩ mặc váy à?", on Kim, a doctor, in a white frilly doll's dress; the second time after "diện mạo gì mà
  không map avatar vậy?"). The portraits are drawn to the chest, so below it the person's work decides: nobody in a
  frilly dress or a school uniform. Of the ten samples (`?bases`) only AvatarSample_A dresses a woman for every day (a
  cardigan); the others are school uniforms (Sendagaya_Shibu / _Shino), frilly dresses (Victoria_Rubin,
  HairSample_Female, Darkness_Shibu), a dirndl (Vivi), a gyaru outfit (B), a bodysuit (Vita). So:
  - **Another sample's hair, baked** (`vrm-bake.py apply_hair`, recipe `"hair_from"`): the female samples share one
    head and skeleton (sized differently) and VRoid exports every bone with no rotation or scale, so a hair moves over as
    data: its mesh and the hair cap VRoid puts on the body mesh, its bones under this head, its springs (colliders
    matched by bone, hit radius scaled), its materials and images, taken from the source's head to this one and scaled
    by the faces' sizes per axis. This body's own hair is replaced (its images left as one pixel).
  - **Two colours on one image** (`recolour_duo`, a clothes value `[dark, light]`): Sakurada_Fumiriya's dark vest over a
    white shirt becomes Ben's green over cream (his apron as a vest) and Daniel's mustard over white.
  - The slacks' colour is its own clothes key (`"Slacks"`), so a white coat (the cardigan and the skirt in white) goes
    over blue scrubs.

  | Resident | Portrait | Before | Now |
  |---|---|---|---|
  | Kim (doctor) | black ponytail, white coat, blue scrubs, stethoscope | Victoria_Rubin: white frilly dress, bare legs, pink shoes | A + Victoria's ponytail (black), white cardigan and skirt as the coat, blue top and trousers |
  | Emma (café) | brown ponytail with a bow, pink blouse, mint apron | Vivi: green dirndl, bob | A + Victoria's ponytail (brown), pink cardigan, mint skirt as the apron, grey trousers |
  | Sarah (office) | red bob, navy blazer, white shirt | Shibu: school vest, bow, skirt, socks | A + Darkness_Shibu's red bob, navy cardigan, white blouse, navy trousers |
  | Mia | black twin tails, lavender tee | HairSample_Female: frilly dress | A + its twin tails (the cat ears are part of that hair and stay), lavender cardigan, jeans |
  | Zoe (cinema) | pink hair up, denim vest, yellow top | B: gyaru outfit, long tails | A + Shino's hair worn up (pink; since 2026-12-10, owner: "model của mày cũng không xinh nữa": the locks in front of the ears kept to the jaw to frame the face, the back tucked up against the nape by the bake, recipe `up`, `hair_up`; a coiled bun on top drawn in the hair's own material, `'updo'`, chars/vrmHair.ts), her portrait's light-beige skin (`#f2c4a0`; it was baked tan-brown, `#b9805a`), deeper amber eyes (`#a0581c`: the lighter amber melted into the skin and from the town's distance the eyes read as slits), a small smile at rest (`VrmFace.bright`: "nhìn như chán đời sắp chết"; a line's own face goes over it), denim cardigan, yellow blouse, jeans |
  | Lily | long peach hair, flower crown, mint top | Shino: school uniform, socks | A + Shino's long hair, mint cardigan, cream blouse and trousers (crown in code as before) |
  | Grace | grey bun, glasses, pink cardigan, white blouse | A: short skirt, black tights | A, plum trousers, cream blouse, lidded eyes (above) |
  | Ben (shop) | cream shirt, green apron, beard | C: green jacket | Sakurada: green vest over a cream shirt, green tie; beard in code |
  | Daniel (school) | glasses, mustard sweater, white shirt, tie | Sakurada all mustard | the same, the shirt white |
  | Leo, Sam, Max, Tom | (hoodie / navy uniform / black tee / red hoodie) | as now | unchanged: already the portrait's clothes. Leo's curls: no sample has curly hair |

  - Westbay's women and the town's passers-by wear the four female bases, which are now all A with slacks and the
    hair of Shino (`f-long`), Victoria (`f-tail`), Vivi (`f-buns`) or A's own bob (`f-bob`): a cardigan and trousers
    in their own colours, never a uniform or a frilly dress; a look's skirt is no longer a skirt (the same colour over
    trousers). The men's bases are as before (all in trousers). `VRM_VERSION` 5; `public/vrm` 51.1 MB (48.4 before).
  - Seen (software renderer): `?cast` before and after (`match-before-cast.png`, `match-after-cast.png`,
    `-2.png`), one picture a resident with the portrait, before, after and the usual camera (`match-<name>.png`, 13),
    the residents in groups of four at the usual camera (`match-town-1|2|3.png`), Westbay's women in four groups
    (`match-westbay-1..4.png`).
  - **Not done, and why:** a long lab coat past the hip, a stethoscope and the aprons (built in code since, below:
    `chars/vrmGarments.ts`); Leo's curls, Zoe's single top bun, Emma's bow and Kim's ponytail at the BACK (Victoria's is at the side): no
    sample has them; Mia's cat ears; every woman is one body shape (A); Wren's shorts and every look's skirt are
    trousers. More free samples would fix most: VRoid Hub's own sample models allowing redistribution, to be picked
    and read by the owner (not fetched).

- **A second pass the same day** (the main session after looking at `match-*.png`):
  - Wrinkles redrawn (`vrmAge.ts drawAge`): fine creases that taper at both ends, a pale warm tone multiplied (only a
    little darker than the skin), the fold from the nose round the cheek to the mouth's corner, crow's feet, a soft line
    under each eye, faint forehead lines; the first ones, thick dark diagonals, read as a cat's whiskers of face paint.
    Seen on `?elders` (`elder-sheet-4.png`): Grace, Dr Osei, Mei, Mrs Okafor, Mr Finch.
  - An older body baked into the rest pose (`vrm-bake.py edit_rest`, recipe `"rest": "elder-f" | "elder-m"`): the hips
    8 cm lower with the thigh and shin each 4 cm shorter (the feet stay on the ground), shoulders a little narrower and
    lower, hips wider, a flatter bust (the bust bones back); every skinned vertex follows by its weights and the inverse
    bind matrices are made again. Grace and the three elder bases. Grace's eyes a little more lidded (0.28 / 0.3),
    her clothes a muted rose and plum.
  - Kim: her own fringe kept (A's parted one, `keep_fringe`) with Victoria's tail, the tail's root moved up and to the
    back of the head and its bones 1.35 × apart (`move_tail`, recipe `"tail"`).
  - Westbay: the canon's sex picks the body (`cityPerson().gender`, the jobs' people listed): Sol, a man with long hair
    under a headband, wore a woman's body; a logo hoodie (Kit, Dev), a jacket for a scarf, a stocky build or an apron
    (Marcus, Gus, Rico); a woman's curls or bun take the fluffy hair (Nora, Nell, Gianna), short spiky hair the bob
    (Wren). Seen at the usual camera: `match-westbay-men-1|2.png`, `match-westbay-5.png`.
  - `VRM_VERSION` 6; `public/vrm` 51.3 MB.
  - Not done: a longer cardigan over the hips (the cloth is the sample's), smaller eyes (no such morph), Gus not seen (he did not show in the group). Free models that
    would fill the gaps could not be verified: VRoid Hub and the VRoid guidelines refused automated reading; the one
    lead, "Helen (Older, Lab Coat)" by Megabite on VRoid Hub (an older woman in a lab coat, its conditions said by a
    search summary to allow redistribution and alterations), needs a person to read its page.

- **Ready-made motion, a trial (2026-11-28)** (owner: "tao vẫn không thấy tự nhiên chút nào? nó còn thua game này", of
  his own game Giang Hồ, whose people move with ready-made clips). Source and licence: Quaternius' **Universal Animation
  Library (CC0)**, as shipped in the owner's Giang Hồ (`.assets-try/quaternius-gh/anims.glb`, outside git, read as data
  only). `scripts/anim-pack.mjs` keeps eight clips (idle, walk, jog, sprint, sit, fold, crouch, consume), only the
  rotations of the 22 bones a VRM humanoid matches and the pelvis' translation, the skeleton's rest pose: 
  `public/anim/people.glb`, 208 kB. `chars/vrmClips.ts` carries a clip over to a worn avatar's RAW bones (VRoid's J_Bip_*,
  unrotated at rest): the source's turn from its rest, into the avatar's axes (from up and left), times a rest fix that
  turns the avatar's T-pose limbs to the mannequin's A-pose; the pelvis' movement scaled by the hips' heights, its drift
  removed; baked at 30 fps per avatar; its mixer runs after the character's own update. Shown LIVE (deployed too) at
  `#/duyet-k7q2m9x4?clips` (`features/admin/ClipPreview.tsx`): the learner, Grace and a child, each the code's motion
  beside the clip's, on a floor lined every tile, at the game's paces, a 0.2 s blend, a play / stop button for reduced
  motion; `?clips&frames` draws eight frames of a cycle (`.assets-try/previews/clips-walk|run|grace-walk.png`). Not in
  the game. Known: the clips' own ground speed at an avatar's size (from a foot's travel against the hips) is about
  0.46 tiles/s for the walk and 1.2 for the jog, while the game walks at 1.6 and runs at 2.8: with the playback rate
  held to 0.6–1.6 × the feet slide at the game's paces; an old body loses the code's stoop (the clip's spine wins);
  the hair's springs and the code-built clothes (`vrmGarments.ts`) follow the code's pose a frame behind or not at all.
- **The clips in the game (2026-11-28; taken back the same day: see the end of this item, `townUi.motion` is always
  `'code'`)** (owner: "rồi tao bảo mày tham khảo game kia mày không làm được gì hết à"). Every
  worn avatar stood, walks, jogs, sprints and sits by the clips (`vrmBody.ts`, the head of the file: `LOCO`), picked
  by the ground speed as in Giang Hồ: still → idle, below 1.1 tiles/s → walk (residents at 0.7, a hurry at 1.25 for an
  old body: `JOG_FROM_OLD` 1.7), the player's everyday 1.6 → jog, from 2.2 → sprint (the run, 2.8); seated → sit. Each
  clip sped to the ground speed over its own (`ClipRig.native`) within 0.8–1.5 ×, the feet sliding past that; 0.2 s
  fades between clips and between the clips and the code's motion (on a vehicle). The sim's speeds are unchanged. Per
  frame, after the code's pose: the mixer turns the RAW bones, and their turns are blended onto the NORMALIZED ones
  (VRoid's raw and normalized bones both rest unturned), part by part: legs and hips, back and neck from the clip
  (seated, the legs stay the code's, fitted to the seat, and the hips on the seat), an arm from the code while it
  holds, waves, cheers, talks, reads or fishes (`Animator.armsBusy`, new in `anim.ts`) or holds the umbrella, the head
  always the code's (turning to a speaker, an old body's bow); an old body's stoop is put back on the clip's spine; the
  clip's rise and fall of the hips while standing or walking. Then the props, the umbrella's grip (in the real palm),
  the clothes built in code (the thighs are the clip's) and `vrm.update` with the hair's springs, so nothing is a frame
  behind. The clips are carried over once per avatar file and shared by everybody wearing it (`clipCache`), each with a
  mixer of its own; `people.glb` comes with the first avatar (`loadClips`, beside the VRM's own fetch), in the lazy
  `vrm` chunk, not the town's; a file that does not load leaves the code's motion. `townUi.motion` was 'clips' | 'code'
  with a Settings switch; that path is forced to `'code'` now (no UI). Classic people unchanged; reduced motion: each
  clip's first frame. Cost (the software renderer,
  `ch.update` of every worn avatar, 120 frames timed): with clips 7 avatars 5.6 ms a frame walking, 3.1 jogging; with
  the code's motion 8 avatars 4.2 and 3.9; about 0.45–0.8 ms an avatar either way on this machine, noisy. Pictures
  `clipgame-stride.png` / `-2.png` (`?stride`: stroll, everyday pace, run, Grace, Hal, a child), `clipgame-states.png` /
  `-states-zoom.png` (standing, a cup, drinking, the umbrella standing and jogging, waving), `clipgame-garments.png`
  (Kim's coat and Emma's apron on the jog's thighs: the coat's halves lift high with the knees), `clipgame-bench.png` /
  `-bench-zoom.png` (seated on a log bench), `clipgame-umbrella.png` (standing and walking with umbrellas in the rain).
  Seen only as pictures with motion reduced or posed phases: nobody has watched a clip play, a fade, or the feet slide.
  Taken back for the walk (owner: "đi bộ ok rồi … sửa chạy thôi"): avatars walk with the motion made in code
  (`townUi.motion` stays `'code'`). A run pumps the arms close to the ribs with the elbows bent ~90° (shoulder ~0.52,
  elbow 1.2, out 0.06) — less flailing out, not a limp half-swing. On a Quaternius body a run replaces the clip's
  flailing arms with that same code pump; the back stays straightened as before.

- **The horse, jointed (2026-11-28)** (owner: "con ngựa gì gớm vầy, thậm chí nó còn ko có animation chạy", of a stiff
  block on four posts that slid along). `three/scene/horse3d.ts`: a body with a chest and a rump, a neck reaching up and
  forward with a mane, a long head with a muzzle, ears, eyes and reins, four legs of two parts with hooves, a tail, a
  blanket and a saddle; four coats by `v`; 12 draw calls a horse, the geometry made once a coat. `poseHorse` by the
  ground speed: standing (breathing, the tail swishing, a front hoof stamped every 7 s), a walk (four beats, from 0.15
  tiles/s), a trot (diagonals, from 1.4), a canter (three beats, the back rocking, from 3.2), a gallop (four beats, a 3-tile stride, from 5.6; the ridden
  paces are 7.2 and 8.8 since 2026-12-10);
  the body rises and falls, the head nods, the tail lifts; reduced motion stands square and still. The engine makes
  every vehicle through `vehicles3d.ts vehicleMesh` and poses it each frame (`poseRide`); the rider's seat rises with the
  back (`rideLift`). An avatar sits on the saddle (`RIDES.horse.seatSlim` 0.72; the round code body keeps 0.62).
  Seen: `?horse` on the admin page (`horse-sheet.png`, `horse-gaits.png`: eight frames a cycle of each gait, with and
  without a rider) and in the town (`horse-world.png`, `horse-world-close.png`). Nobody has watched it move.

**Not done, not known.** Age is drawn ON a young face: the eyes stay big and round, the face round and smooth in
shape, so an old person reads as a young face with lines and a beard, not an old face (Grace is still no old lady);
receding hair cannot be done (the hair is the sample's: Frank's fringe is gone with the hair hidden, Osei keeps a
young spiky crop), nor a white coat (Osei's and Nell's tops turn white, the shirt base's vest stays pale grey). The
lines do not show at the usual camera distance (a head is some 25 px there); a dark beard does, a white one barely. A resident's brows keep
their bake. An avatar of a RESIDENT keeps its baked clothes whatever outfit colour is set. Portraits and thumbnails are untouched, and so are pets. Past the nearest fourteen, people are still the
round code-built figures (a crowd in Westbay is mixed). A tall slim figure among round trees and low benches
is a clash of styles nobody has judged in motion. Seen only as pictures from `scripts/town-shot.mjs` (the software
renderer): the sheet of all 13, eleven of them on the plaza by day, one at night, the action sheet; a seated avatar
on a real bench and a room were not looked at. Nobody has watched it
move, measured it on a real GPU or opened it on a phone (13 avatars are 30 MB to fetch and about 0.5 M triangles
more: "Kiểu cũ" is the way out, nothing switches by itself). Residents made in VRoid Studio would replace a file
one by one (`public/vrm/<id>.vrm`, bump `VRM_VERSION`).

## 24. The clock and the weather, after GTA (2026-11-26)

The owner: "hiện tại ngày đêm đang như thế nào? có mưa không? tham khảo thời gian rồi thời tiết này nọ của gta rồi mô
phỏng theo đi". Until then day or night in the town was the app's light or dark theme, and the weather a word in
"Việc hôm nay" that the radio read (`core/town/world.ts weatherOf`): nothing was drawn.

- **The clock** (`core/town/sky.ts`, pure, tested): as in GTA V a day of the game is 48 real minutes (an hour is two).
  It is a function of the real time alone: every machine reads the same hour, a reload changes nothing, nothing is
  stored. `nightOf(hour)` eases through dawn (05:00–07:00) and dusk (17:30–20:00); `glowOf` is the gold of both.
- **The weather**: four skies, clear, cloudy, rain, storm, in stretches of six game hours (12 real minutes), the last
  hour of one easing into the next (`skyAt` gives a mix: cloud, rain, storm, wind). The day's own weather leans the
  odds (a "rain" day is wet two stretches in three, a clear one about one in eight), so the radio and the sky mostly
  agree. `lightningAt` / `strikeIn` give the flashes of a storm from the same clock.
- **Drawn** (`scene/engine3d.ts`, asked twice a second through `core/town/skyNow.ts`): the engine's `night` follows
  the hour (lamps, lit windows, fireflies as before); `world3d.setWeather` dims and greys the sun under cloud, cools
  the light from all round, and turns the sun gold at dawn and dusk; a grey day is exposed a little darker; rain is
  `scene/rain.ts` (2,600 streaks falling in the vertex shader in a box round the view: one draw call, no work a
  frame, slanted by the wind); a flash of lightning brightens the whole picture for a moment; leaves and cloth sway
  harder in the wind.
- **Heard** (`sfx.ts setRainSound`, `playThunder`, driven by `SkyChip.tsx`): the rain's hiss as loud as it rains, a
  roll of thunder after a flash. Never over a spoken line (this is a listening app), never when effects are off.
- **The HUD**: one pill, an icon of the sky and the hour in fives (`SkyChip.tsx`, in the town and in Westbay; hidden
  under 560 px). `useTownTheme` (the map's and the overlay's day or night) follows the clock too.
- Dev: `window.__town3d.debugSky(18.5, 'storm')` holds an hour and a sky for a picture; no arguments gives the clock
  back.

### The sun, the air and the ground (2026-11-26, later)

So that the hour reads in the light and the weather on the ground, as in GTA:

- **The sun moves** (`core/town/sunPath.ts sunAt`, pure, tested). It is up from 05:15 to 19:36 of the game, low in the
  east (+x) at dawn, exactly the old `SUN_DIR` at 12:25 (the offscreen studios keep that), low in the west at dusk:
  its way on the ground turns 95° either side of noon, its height eases from 51° to 14° (never lower while it lights,
  so a shadow is at most four times as long as what casts it). At night the same light is the moon on its own lower
  arc (highest at 00:30). Round each hand-over the light fades to nothing over an hour and the direction swings from
  where the sun set to where the moon rises while it is almost dark, so the direction is continuous all day and the
  swap is not seen (tests: unit length, the lowest height, no jump over the whole day and midnight).
- **No shimmer from a moving sun.** The shadow map is re-aimed only once the light has turned 0.3° (`stepSun`): a
  step every few real seconds by day, never every frame; at each step the light's own right / up axes are worked out
  again (`world3d.ts lightBasis`) and the box keeps snapping to whole texels in that basis (`shadowCenter(at, texel,
  basis)`). `shadowSnap.test.ts` checks the snapping for directions all through the day and that two real minutes of
  frames make a few dozen steps, each held for over a hundred frames. A step itself moves shadow edges by less than a
  texel once; whether that is seen in motion only the owner can say.
- **The sky's colour** (`scene/skyLook.ts`, pure, tested): the sky dome (below) lays its day and night palettes, now
  tinted by the hour and the weather: pink and gold at the horizon at dawn and dusk, grey under cloud, darker in the
  rain, thicker grey shapes, no stars through cloud. From the usual camera the sky shows only at the island's far
  edges and in a wide view.
- **Mist and haze** (`core/town/sunPath.ts hazeOf`; shader in `scene/weather3d.ts`): no fog object (switching three's
  fog would rebuild every shader): the shared materials (`materials.ts`: the standard, the swaying and the water
  materials) fade into the horizon's colour by their distance BEYOND what the camera looks at, thicker near the
  ground, so the player and what is round them are never in it. None at a clear noon, a light mist at dawn (heavier on
  wet ground), a little at night, more in the rain, most in a storm. The avatars (VRM, their own materials) and the
  backdrop's road and falls do not take it.
- **Wet ground** (`sunPath.ts wetAt`, pure, tested; `skyNow.ts wetNow`): the ground gets wet with the rain and dries
  over four hours of the game after (8 real minutes). Nothing is stored: the wetness at any moment is read off the sky
  of the four hours before it, each moment by its own day's weather. Faces looking up darken and turn glossy; on low
  flat ground, seldom on grass (told by the vertex colour), puddles open where a fixed noise is high: darker, almost a
  mirror, with the sky's colour in them and the lamps' lights at night (Westbay's asphalt under its street lamps).
- **Cloud shadows**: on a broken-cloud day (none under a clear or an all-grey sky) soft patches of shade drift over
  everything with the wind (the direct light dimmed in the same shaders, one shared uniform moved each frame). Under
  a grey sky the shadows go faint (`shadow.intensity`).
- **Reduced motion** (`still`): the cloud shadows stop drifting and the rain stops falling, the light of the hour, the
  sun's direction, the mist and the wetness still show.
- Cost: no new mesh or pass (a few noise lookups in the shaders that were drawn anyway). A low sun does cost: its
  longer shadows come from casters further off, all drawn in the shadow pass. Along the light's up axis the shadow box
  now covers only what is in view on the ground (`rv` in `world3d.update`, its own texel for the snapping), which took
  the first measure of a dawn from a third more draw calls down to this, measured in one page each on the software
  renderer, Westbay's centre at zoom 1: noon 124 calls / 1.17 M triangles, rain 14:00 123 / 1.08 M, dawn 06:12
  151 / 1.63 M, dusk 18:30 147 / 1.44 M (the town's plaza could not be compared: people walking in and out of view
  move it by 60 calls). Dev: `debugSky(hour, sky, wet?)` (wet defaults to 1 in rain and storm, else 0).

**Not done, not known.** No reflections of buildings in puddles (only the sky's colour and the lamps' highlights), no
splashes, nobody goes indoors because of the rain, the birds fly in it. The app's dark theme no longer makes the town
dark (a learner in the dark theme sees a bright town at the game's noon). Clouds, the moon, umbrellas and the
residents' day by the game's clock came later (below). Seen only in pictures from `scripts/town-shot.mjs` on the software renderer
(`.assets-try/previews/sky-*.png`, outside git); nobody has heard the rain or the thunder (the headless browser is
mute), watched a sky ease into another, a shadow step, the clouds drift or a flash. The loudness, the odds, the mist's
strength, the drying time and the puddles' look are guesses.

### Clouds and the moon, umbrellas, and life by the game's clock (2026-11-27)

The owner asked for what §24 had left: clouds and the moon in 3D, umbrellas in the rain, and the residents living
by the game's hour.

- **What the camera can see of the sky.** The camera looks down at 33° (26° in a conversation) with a lens of 28°, so
  its highest ray is still 19° (12°) below the horizon: the sky itself is never in the picture, in the follow view or
  the overview. A cloud or a moon drawn overhead would be drawn for nobody, so neither is.
- **Clouds** (`three/scene/clouds.ts`, made with the backdrop): low cloud lying on the range behind the far sides (30
  puffs a few tiles over the slopes) and banks over the open sea past the range's two ends (16 puffs that drift along
  the wind and wrap round). Seen from the edge of town towards the mountains and in the overview. How many show goes
  with the sky's cloud (a few small white ones on a clear day, most on a cloudy one, all of them, lower and bigger, in
  rain); their colour goes white → grey → dark grey with rain and storm, pink-gold at dawn and dusk, dim blue-grey at
  night, faded into the mist far off. One mesh, one draw call, no shadow (the cloud shadows on the ground were already
  there, weather3d.ts), its shader moves and hides the puffs from a few uniforms (`TownScene.setClouds`, set where the
  engine sets the air).
- **The moon** is seen where the camera can see it: on the water. The water's shader (`materials.ts addWater`,
  `Shared.moon`) reflects the moon's direction, the same one `sunPath.ts sunAt` gives the night's light and shadows,
  off small slanted wavelets towards the eye: sparse twinkling glints over a soft silver sheen, thickest on the side
  the moon is on (the shadows point the other way), dimmed by cloud (`TownScene.paintMoon`: strength × night ×
  (1 − 0.92 × cloud)). No draw call, no pass. From the usual camera (turned the default way) the moon is off to the
  left, so the path shows best in the overview and when the camera is turned towards it.
- **Umbrellas** (`three/scene/umbrellas.ts`): out in the rain (sky.ts mix.rain > 0.3: a shower or a storm, not a
  drizzle as it clears) everybody drawn in the town holds one up, the anime bodies and the code-built ones alike,
  residents, passers-by, the learner and the children walking with them; not while riding, not while fishing, not
  with a cup, a can, a rod or a book in hand (the pose's `C.umbrella` stays down), never in a room. The pose
  (`chars/anim.ts`, `umbrellaWant` / `umbrellaBlend`, eased in a second, at once under reduced motion) brings the
  right forearm up; the umbrella stands at the body's right side, upright, its canopy over the head, sized to the body
  (`umbrella()` on `Character3DPlus`: person.ts for the code body, vrmBody.ts for an avatar, which also stops the
  walk's swing of that arm). All of them are ONE instanced mesh (up to 128), a colour each by who holds it: +1 draw
  call while anybody holds one, none otherwise. A body hidden while its avatar loads shows no umbrella.
- **The umbrella in the hand** (owner, 2026-11-27, two pictures and "lại lỗi hình ảnh, quá mệt": an umbrella floating
  a body's width off the hand while the right hand waved; another whose shaft ran down in front of the face and chest,
  the crook at the belly, no hand on it, the name tag across the canopy). The grip had been a fixed spot by the right
  shoulder, made for the round code body, and a one-off gesture lowered the umbrella while the scene still drew it.
  Now: an avatar's right arm is put where a person holds one (`vrmBody.ts HOLD`: the hand a little below the shoulder,
  in front of it, the elbow bent; this body's own reach, `armTo`, not the code body's angles), and every frame, after
  the pose, the grip is set in that hand's palm (between the wrist and the middle finger's knuckle), the canopy just
  over the top of the head whatever the height, stoop or a child's head (`size` from `headTop`), leaned in so the
  canopy is over the head rather than over the hand (`CANOPY_OVER_HEAD` 0.7; the shaft still goes up past the face on
  the hand's side). The code body likewise: the grip in its right hand (`person.ts`, the hand of `buildBody`), the
  elbow out to the side (`anim.ts`: its short arm reaches no further from its big head) and a lean in of 0.2. A wave
  is waved with the LEFT hand and a cheer cheered with the left arm alone while an umbrella is up (`anim.ts wavePose`,
  `cheerPose`), so it never comes down for a gesture. Seated, the arm keeps the seat's pose and the grip follows the
  hand. The name tag and a speech bubble go over the canopy's tip (`engine3d.ts headOf`, `umbrellas.ts UMBRELLA_TIP`).
  Admin sheet `?umbrella` (the learner, Grace, a child and the code body; standing, walking, waving; turned four ways).
  Pictures `umbrella-sheet.png`, `umbrella-sheet-2.png`, `umbrella-zoom.png`, `umbrella-classic-zoom.png`, and in the
  town in rain `umbrella-{front,back,side,wave,classic}.png`, `umbrella-town-zoom.png`. Seen from the hand's side the
  shaft passes in front of part of the face, as it would; it never goes through the head. Seen only in pictures on the
  software renderer (motion reduced): nobody has watched one held while walking or a wave under one, on a real GPU or a
  phone; the in-town wave picture caught the end of the gesture, the wave itself is judged on the sheet.
- **The fist round the handle** (owner, 2026-12-05, "tay cầm ô giả trân": an open palm raised BESIDE the handle). The
  avatars and the Quaternius bodies now share `chars/handGrip.ts`: every frame the right arm is reached by two bones to
  where a person holds one (`HOLD` from the shoulder, the elbow bent down and back toward a pole), the hand is turned so
  the hole of the fist (little finger to index) runs exactly along the shaft with the knuckles as near the forearm's
  line as that allows (most of that turn about the forearm goes to the forearm, so the wrist does not wring), the
  fingers close (knuckle 1.25, middle 1.45, end 0.85 rad toward the palm), the thumb is laid over the index finger's
  middle joint, and the umbrella is put at the hole's centre (half a first finger bone out from the palm, a quarter back
  toward the wrist) along that same line; all in world space from the bones at rest, so the same for both skeletons.
  `release()` opens the hand of an avatar again (its pose never sets the hand). Seated, the arm holds it up too. The
  Quaternius bodies had a worse fault: the code pose's umbrella arm was turned on their bones with the wrong signs on top
  of the clip's arm (the hand at the hip, the shaft slanting out, the canopy beside the head); the grip replaces it (the
  code pose's right arm is no longer added there while an umbrella is up). And a man in that kit had NO hands: his
  sleeves' mesh has two parts, loaded as `arms` and `arms_1`, and the second (the skin of the hands) was dropped by name
  (`quatBody.ts piecesFor`); kept now. The umbrella (`scene/umbrellas.ts`) has a handle the fist closes round (radius
  0.01 of the body, 0.1 long, its crook a half ring below) and a thinner shaft. Tests `chars/handGrip.test.ts` (a
  synthetic arm turned three ways: the wrist reached, the hole along the shaft within 11°, every finger joint round the
  shaft's line, the fingers closed, the hand let go). Admin sheet `?brolly` (a young woman and man, Grace, Hal, a child,
  the code body: standing, the hand close, the side, walking, the hand walking, waving, the back) and `?brolly=hand` (the
  hand from four sides). Pictures `.assets-try/previews/umbrella-before-sheet.png`, `umbrella-after-sheet.png`,
  `umbrella-after-hands.png`, `umbrella-town-rain.png`, `umbrella-town-rain-zoom.png`. Seen in pictures only (software
  renderer, motion reduced): nobody watched the arm go up or a walk under it; the thumb from the front still reads a
  little like a pointing thumb on the VRoid men.
- **Life by the game's clock** (`engine/life.ts lifeMinutes`, the sim's default clock): the residents' day follows the
  game's hour through the one gate (`sky.ts gameMinutes` → `gameClock.ts gameNow`, so a sleep in the hideout moves it
  too): at the game's night most are indoors behind lit windows and the passers-by go home, in the morning they come
  out, as the light says. A game day is 48 real minutes, so their day turns 30 times faster than before; an activity
  still lasts its 10–90 real seconds, so nobody hurries or freezes (tested: a game night and morning played at its
  real pace, no resident moves more than half a tile in a frame other than sitting down or getting up, which they
  always did). The one the main button sends the player to never goes in (as before), and anybody indoors comes out
  when a talk, a walk to them or a staged scene needs them (as at a real night before). What is counted by the REAL
  day does not move: the daily tasks and allowances, the weekly get-togethers by the learner's weekday
  (`world.ts weekdayOf`), who comes up to Westbay, a chapter a day (tested with a sleep: `life.test.ts`).
- Draw calls (software renderer, 1400×900, measured by drawing the same frame with and without each): the plaza in
  rain 214 with everything, 213 without the umbrellas (4 held), 213 without the clouds; the overview in rain 1085 /
  1084 / 1084; the plaza on a clear day 209, 208 without the clouds. The moon costs none.
- **Not done, not known.** No cloud or moon in the sky itself (never in view, see above). The moon's path is faint
  from the default turn of the camera. Nobody goes indoors because of the rain; nobody sits under an umbrella on a
  bench differently from standing; the hand meets the shaft at the body's side but the arm's pose was set by eye on
  one avatar and one code body; children and the city's crowd under umbrellas were seen only in passing. Westbay's
  opening hours were already by the game's clock (§33); the residents' life there now is too. Seen only in pictures
  from `scripts/town-shot.mjs` on the software renderer (`.assets-try/previews/sky2-*.png`: clear, cloudy, dusk and
  night overviews, rain on the plaza near and far, the code-built bodies in rain, a storm, the moon on the sea from
  the beach, Westbay in rain, a phone in rain and at night). Nobody watched an umbrella open, the clouds drift, the
  glints twinkle, or a game day of the residents go by; the puff counts, heights, colours, the rain threshold and the
  glints' strength are guesses.

## 25. Bay FM, true of the game (2026-11-26)

Section 4.5 of docs/gta-plan.md, the part that does not wait for M0: the radio says things that are TRUE in the game
at the moment it is heard, so listening to it tells the player something they can act on.

**What is read.** `core/town/radio.ts` (pure, `bulletinAt`) builds a bulletin from the real time, the day's own
weather at any time (`weatherOf` of that local day), the weekday, the month, the town's get-togethers and any news
queued about the player. Marcus says, in his own manner (pieces in `data/scenes/radioLive.ts`): a greeting by the
game's hour and an ident; the time by the game's clock to five minutes ("It's just gone quarter to eight", "coming up
to", "exactly", sometimes with the weekday); the player's news, if any; the sky now (day and night lines); a forecast
read off `sky.ts skyAt` at future times, every five minutes of the clock for the next 12 hours of the game: up to two
changes, each named by the full hour after it is seen when the sky is already so all the way to that hour ("Expect
rain by six this evening", "After that, expect clear skies by midnight", "six tomorrow morning"), else the clock; or,
with no change, "it should stay that way until at least …"; what is on today (the town's get-together and Westbay's
day, or its festival when the town has none); a sign-off. Its questions are the scene format's (`gist`, `detail`), so
ListenPanel / SceneFlow play it like a written segment: the sky now and next (three look-alike summaries), then either
WHEN the sky changes (the time said, and the same hour six hours either side) or what is on today (today's event
against two of other days). A line under the result says what the forecast holds ("Bay FM báo cho 18:00: Trời mưa").

**Proved by tests** (`core/town/radio.test.ts`): for hundreds of times and each day's weather, plus a day's weather that
jumps mid-stretch, the sky said now is `skyAt` now, every change named is so at the time named and at every game
minute from when it is first seen to it, and nothing changes before that; the time check matches the game clock; the
line read names the same time as the "when" answer; every bulletin is whole (no empty slot, plain English of 3–16
words that decodes and is SAPI-safe, three different answers, the right one in every position); today's events are the
data's (Westbay's copy checked against `data/city/events.ts`, kept apart so the town's chunk does not load the city's
scenes).

**Where.** The café's radio (`thing:radio`) and, while riding any vehicle, a "Radio" pill above the ride button
(`features/town/scenes/CarRadio.tsx`, in the town and in Westbay; focus `CAR_RADIO`; it reads `rideState`, never
changes it, and the player is not sat down or got off). The learner drives on while it plays (2026-12-07,
`scenes/rideRadio.ts`): the vehicle's radio (and the pirate station) is the one panel that does not hold the stage
(`stageHeld`) and its frame carries `data-floating` (not a sheet for `stageKeys`), so the arrows / W A S D / Shift / E
and clicks on the ground still reach the town; Enter / Space / 1–3 stay the panel's. Getting off closes it
(`useRadioOffWhenParked`); in Westbay the streets and the hours go on under it, a police stop or a fare set down
replaces it, and it goes off before a job's people speak (`useCityJob` `radio`; its pill is not offered meanwhile). `core/town/radioStore.ts radioScene`: a bulletin and a
written segment (`radioNow`, as before) take turns, the bulletin first, always the bulletin while news waits (the turn
is counted in memory).

**Pay**: exactly a radio segment's (`world.ts scenePay`): 2 xu a question right at the first try, within the day's 3
paid radio scenes shared with the written ones; one id per hour of the game (`fm-live-<n>`, two real minutes), so one
edition never pays twice. Nothing new is stored or synced. Listening time is not logged (it is app-voice listening).

**The call-in show and adverts** (2026-11-27, gta-plan §4.5). The radio now takes turns three ways: a bulletin of the
moment, a call of the call-in show, a written segment (news waiting always gets the bulletin; `radioStore.radioScene`).
A call (`data/scenes/radioCalls.ts`, nine, ids `fm-call-<n>`) is a short exchange: Marcus takes it, a listener says what
they rang about, Marcus answers; then one question. The callers are nobody the learner has met: the browser's voice, in
one of the dispatch office's four manners through their speaker key (`caller-clear-f` … `caller-badline-f` in
`SCENE_VOICES`, which now carries a manner's `rate` and `volume`, applied by `sceneAudio.sceneLinePlayback`; a bad line
repeats its own words). The ladder: three clear and unhurried calls, three hurried, three mumbling or on a bad line;
`radio.ts callNow` offers the lowest rung that still has a call not heard lately. Paid as a radio segment, inside the
radio's three a day. Each generated bulletin reads one advert before its sign-off (`RADIO_ADS`, nine, for real places
of Westbay and the town, true of them); one says something a job uses (`RADIO_CLUE_ADS`: `ad-twin-ovens`, the bakery's back door
from five), exported with a stable id for the job engine's `clue:<id>`; wired the same day (below). Bo's big room and
the big wheel's last ride were clues too until 2026-12-10, when they were cut because no job read them.
Checked by `radioCalls.test.ts` (the scene rules, the ladder, the manners, the places, the clue ids, an advert in every
bulletin); nobody has heard a caller.

**The traffic, the clue adverts, the sponsor** (2026-11-27, the rest of gta-plan §4.5).

- *Traffic* (`core/town/radioTraffic.ts`, pieces `data/scenes/radioTraffic.ts`): while Westbay's page is open its streets
  layer (`features/town/streets/streetsWorld.ts`) is the radio's traffic source (`setTrafficSource`, released on
  dispose); the bulletin reads the streets AS THEY ARE when it is made, after the forecast: the busiest car street (two
  cars or more, the most of any) and which way most of it is going ("Market Street is busy just now, mostly heading
  east"; "both ways" when even; "slow just now, with cars standing still" when two of its cars stand), a street with no
  car ("Bay Road is clear, if you're heading that way"), or "the roads are quiet" when no street has two; "the roads are
  wet, so traffic is moving slower" when `skyRules.trafficPace` of the same wet the cars drive by takes 5 % or more off;
  "there's a police car on Quay Street" (a search's or a job's patrol, by `streetAt` of where it is), or "out and about"
  off the named streets. One question of what was said (the busy street, its heading, why it is slow, the patrol's
  street, or how the roads are), the `detail` of the bulletin: always in a vehicle, half the editions on a radio that
  stands still. The questions and answers are meanings (`q`, `options`, `vi`), shown in Vietnamese in English mode like
  every radio question. In the town there is no traffic source and nothing is said: the no. 9's road up has no
  timetable or traffic in the game to be true of. Proved by `core/town/radioTraffic.test.ts`: 400 moments of traffic
  driven by the real rules on Westbay's network (some crowded, some with three cars, a patrol on a random road tile or
  none, wet or dry): every line is checked against the cars it came from (the busy street has the most cars and the
  heading said is the most common; a clear street has none; quiet only when none has two; wet said exactly when the
  pace drops; the patrol's street is `streetAt` of the patrol), the question's right answer is true and the wrong ones
  are not (a wrong "busy" street has fewer cars), every piece is plain English of 3–16 words, SAPI-safe, at every street
  name; the town's bulletin is unchanged.
- *The clue adverts*: the three are clues of the same id in `data/city/clues.ts` (`from: { ad }`, Marcus's line of the
  advert, a note for the phone); a bulletin that read one gives it once heard through (`Bulletin.clues`, granted by
  `radioStore.radioHeard`), shown in the phone's clues. **Used**: `ad-twin-ovens` in "Phòng ghép băng"
  (`data/city/jobs/act3Splice.ts`): the learner who heard it goes in by Twin Ovens' back door (Poppy: "The back door,
  like Marcus says? Come in.") and hears the rehearsal three times instead of two. `CLUES_NOT_USED_YET` is empty since
  2026-12-10 (`ad-bo`, `ad-wheel` cut; one earned before stays in town-jobs and is not shown: `clueById` finds nothing);
  `clues.test.ts` fails when a clue is used and still listed, or unused and not listed.
- *The sponsor*: once the learner has bought the sponsorship (`core/town/assetsStore.ts sponsorLine`, the dispatch
  session's), its words are read after the advert's lead, a line a sentence (`BulletinInput.sponsor`).

Nobody has heard any of it; looked at in no picture (no interface changed: the lines and the question appear in the
radio's panel as every bulletin's do). The traffic is true of the moment the bulletin is made; the cars move on while
it is read (as the sky does).

**The pirate station, 91.5** (2026-11-27; docs/gta-story-3.md §7 item 6, approved by the owner). In Westbay, while a
vehicle is ridden, a second pill "91.5" stands left of "Radio" (`scenes/CarRadio.tsx` `onPirate`, passed only by
`city/CityPage.tsx`; focus `PIRATE_RADIO` = `'radio:pirate'`, `scenes/things.ts`). It shows while Act III is on: from
`job-forged` done to `job-live` done (`core/town/pirate.ts pirateState`, reading the synced `town-jobs`); after the live
broadcast the channel is silent and its one line says why by the ending flag `job-live:end-best` / `end-middle` /
`end-worst` (`PIRATE_SILENT`); the admin sandbox has it on. What it plays (`data/scenes/pirate.ts`, 15 segments,
`fm-pirate-<n>`): Kemp's forged tapes of the two kinds the bible has, cut from old tapes (a fact gone old: the last no. 9
"at ten", Bay FM "part of the Coastline Radio family", Rico's "Chip" once "Sam không gọi điện" changed the code: that one
`needs: 'job-samcall'`) and imitated by Lyle Penn from Shona's scripts (one habit of the fingerprint table broken: Rico's
"nine thirty", Marcus's "mate", Sam loving the phone, Tom happy to "talk on air all night", Tess's "darling", Gus's "ten to
two", Mei's "It's urgent", Mrs Delaney's "no need to write anything down"), with four real old tapes in between (Rico,
Marcus, Jun's radio that "went for a swim" word for word from his scene, Bayline's slogan in Kemp's voice). Every row of
the table has a segment. Each is one listen: the sound, "real, cut or imitated?", then for a fake "which words give it
away?" (three things it said) or for a real one something it said; after the answer a line says why (`why`, through
`tr`). `pirateNow`: one not heard lately, the same for a game hour. Pay: a radio scene's (2 xu a question, inside the
radio's three a day: `world.ts scenePay`), no new source or key. Voices: the browser's only (`sam-fake` / `tom-fake` for
the two town residents' fakes, a forged line in the voice of whoever it pretends to be; no town resident speaks, nothing
in the clip inventory). `core/town/pirate.ts FINGERPRINT` is the table §2 as checks over the words; `pirate.test.ts`
proves every fake breaks exactly one rule, the tell its question asks about, the two wrong options break none, every real
tape breaks none, no real line of the city's scenes breaks a habit, the gating and the pay. Looked at in pictures only
(`scripts/town-shot.mjs`, admin, a car summoned): the two pills at 1600×900 and 375×812 (on a phone they sit over a
call's notice while it shows, as the Radio pill did), the panel in English at 1600×900, its first question at 375×812.
Nobody has heard a segment or read the lines but the model that wrote them. The station's tapes and rules load only with Westbay: the city page hands them to the shared panel as a channel (`city/pirateChannel.ts`, `ListenPanel` `channel`, `CarRadio` `pirateOn`), which took the TownRoute chunk from 487.21 kB back to 476.06 kB (CityPage 236.39 → 247.75 kB).

**News about the player** (`core/town/radioNews.ts`): `queueRadioNews({ id, lines: [{ text, vi, say? }] })` queues up
to 4 of Marcus's lines for the next bulletin (at most 3 items, the same id replaces, forgotten after 6 real hours or a
reload: in memory only); read after the time check, dropped once that bulletin is heard through. Not wired to M0.

**Voice**: Marcus is a Westbay person: the browser's voice, never a clip (nothing goes into the clip inventory).

**Not known.** Nobody has heard a bulletin (the headless browser is mute): how the browser voice reads nine lines in a
row, the pace, whether "twenty-five to two" is caught. Looked at only in pictures from `scripts/town-shot.mjs`: the
café's radio at its first question (rain at 22:40, the gist "Trời mưa, lát nữa …"), the pill while on a bike at
1400×900 and 390×844 and its panel on a phone; the pill in Westbay was not looked at. The English of the pieces was
written by a model and read by nobody else; the Vietnamese meanings are shown in Vietnamese in English mode, like every
meaning (docs/i18n.md §4).

## 26. Street furniture: each district its own (2026-11-26)

Owner, 2026-11-26: "đồ đạc cũng đa dạng khác biệt lên" (the whole town had ONE bench and ONE lamp, copied everywhere).
Thirteen pieces were modelled in code (`three/scene/furniture.ts`) and shown on the admin page; the owner saw them and
said to do it. They are in the world now.

**Benches and lamps by district** (`data/townFurniture.ts DISTRICT_LOOKS`). Every bench and street lamp keeps its
spot (people sit there, the night's lights are placed there, stored data holds only ids); what changes is which model
is drawn there. The district of a spot is `districtAt`: of the district boxes holding it, the one whose middle is
nearest (boxes overlap at their edges: the orchard's bench under the market's box is the orchard's), else the nearest
box. The town: stone benches and two-globe lamps on the plaza, the old lantern on the market street and in the park, in
the fields, on the country road and the harbour, iron-armed park benches by the lakes and in the homes' lane, log
benches out in the woods, hills, orchard and meadow, the classic wood-and-iron bench and arm lamp at the bus station and
on the beach, stone on the quay and the cape. Westbay: lanterns over stone benches in Chợ cũ, two globes over stone in
the office district and over park benches on the campus, park benches on Arts Street and the seafront, lanterns at the
harbour over the classic bench, the classic at the station. A bench of any look seats people at `SEAT_TOP` (the log
bench's top was lowered to it; the park bench's slats sit 0.008 under it); its collider is its own size
(`colliders.ts BENCH_SIZE`). A lamp's light and halo stand where its bulbs are (`layout.ts lampLight`: the classic one
out over its arm, the lantern's glass box, the middle of the two globes, whose bar runs the way the old arm reached);
the bulbs use the bulb material, so they glow at night like the old ones. The small 'lantern' props (by the inn, the
pier…) are unchanged.

**The small things** (`TOWN_FURNITURE`, `CITY_FURNITURE`; `TownWorld.furniture`). Placed by hand where they make
sense. The town (34): bins 10 (the plaza, the market street, the lake, the homes' lane, the bus lay-by, four on
the beach promenade, the harbour), picnic tables 7 (the park, the lake shore, the big lake, the meadow, the grassy hill,
the pond), crates and barrels 8 (behind the market stalls and Ben's shop, by the stall across the street, by both
barns, three on the harbour quay), flower pots 3 (by Grace's, Mia's and Sarah's doors), bike
racks 2 (the bus station, where the footpath comes down to the beach), post boxes 2 (by Tom's notice board,
on the plaza's east side), a newspaper box by the bus stop's bench, a hydrant by the clinic. Westbay (47): bins 9,
crates 8 (by the market square's stalls, at the night market, by Jun's, the ferry and the pier road), hydrants 9 (along
Market Street, Arts Street, Station Road, by the hospital, on Quay Street, in the office district), bike racks 5
(Central Station, Arts Street, the offices, the campus quad, the library), post boxes 4 (the station, Market Street,
the bookshop, across from the hospital), newspaper boxes 4 (Station Road, Bay FM, Mr Whitlock's stand, the Bay FM
stage), picnic tables 5 (Station Park, the seafront, the campus lawn), pots 4 (between the shops on Market Street, by
FreshWay's and the computer room's doors). A thing's front looks to +y or +x (`face`), the sides the viewer sees.

**Rules, tested** (`data/townFurniture.test.ts`): on grass or sand (crates and bins may stand at a market square's
edge), never on a street, a path or the water, never on a tile something else stands on (a house, a prop, scenery, a
decoration spot bought or not, a town project, a tree), never on a door, the tile in front of a door, a resident's
spot, a seat's approach, a chat, a life spot, a walk's point, a district's arrival, the start; a tile clear of every
parked vehicle. Every one is solid as big as its model at body height (`colliders.ts FURNITURE_SIZE`,
`furnitureColliders`, measured from the scaled models; `three/scene/colliders.test.ts` checks each against its model
and the reverse); the walking tests (`engine/noStuck.test.ts`, `noWedge.test.ts`, `colliders.test.ts`) prove a body is
stopped only by something drawn and nobody is shut in. They caught three placements on the way in: crates behind the
stalls that made a pocket by the planter, a bin and crates diagonal to each other on the market street that made a
nook a held key stuck in, crates on a Westbay chat spot. Then `townWorld.test.ts` caught a bike rack by the school and
a bin on the plaza closing the way round a decoration's spot (the flower bed, the flags): both taken out. And
`engine/sim.test.ts` "a click walk never stays stuck behind somebody" failed at 30 Hz seed 1, walk 3: the player and
Leo stood waiting for each other on the open plaza, nothing of the furniture within 0.6 of them. It is chaotic, not a
narrowed way: taking out almost any one of several unrelated pieces (a beach bin, the station's bike rack…) passes it,
because any change moves the seeded residents differently. The pots beside the café's terrace were taken out, which
passes it; the stand-off itself is a weakness of the sim (engine/sim.ts) that another seed may still find.

**Size.** While the residents were tall avatars (§23; 1.85 × the code body, then 1.45 ×) the small things stood bigger
than modelled (post box 1.7, newspaper box 1.6, hydrant 1.45, bins 1.4, crates, pots and bike rack 1.35). Since
2026-11-27 an avatar is 0.8 × the code body and they are back at 1 (`furniture.ts FURNITURE_SCALE`; their solid
shapes in `core/town/colliders.ts FURNITURE_SIZE` shrank with them); the lantern stays 1.15 and the globes 1.1;
seats stay at 1. The admin page's preview draws each piece at that size.

**Cost.** The small things are merged by chunks of 12 × 12 tiles (`streetFurniture.ts buildStreetFurniture`, as the
city's blocks): a body, and the pots' leaves in the sway material, per chunk; the camera culls far chunks. A bench or a
lamp of a district's look is one piece, as the classic one was. Measured on the software renderer at the plaza with everything built (admin sandbox, noon): 198 draw calls and 0.62 M triangles with the furniture, 192 and 0.60 M with its chunks hidden. Westbay, the same way: the old town 196 calls with the furniture, 187 without (1.28 M and 1.26 M triangles), the offices 253 / 249, the harbour 264 / 259, the old town at night 251 / 241.

**Not known.** Seen only in pictures from `scripts/town-shot.mjs` (software renderer, day and night); nobody has walked
round them with real keys, watched a resident sit on the new benches, or seen it on a real GPU or a phone. The chunks'
bounding boxes are not used for picking or fading (both go by other boxes).

## 27. Rico's dispatch office: phone two (2026-11-26)

`docs/gta-plan.md` §4.4 ("Hãng xe của Rico ở trạm gác cổng cảng: mày là người điều phối"), built as a loop of its own:
a steady source of play and income that is answered on a map, not in a quiz.

**Where.** The old harbour gatehouse that Gus offers Rico at the end of the main story's part 2 (`cs-bigdeal-6`: "Two
phones would fit. A map, too."). The map has no gatehouse of its own, so Gus's hut on Pier Road stands for it
(`data/city/dispatch/places.ts OFFICE_AT`): beside Gus a second button "Văn phòng" opens it, and a quest card
"Văn phòng điều xe" walks the player there (`features/town/dispatch/dispatchQuest.ts`). It opens once `cs-bigdeal-6`
was heard (`core/town/dispatchStore.ts dispatchOpen`), at once in the admin sandbox; in the no-3D list it is a button.
The office is drawn over the whole window (`DispatchOffice.tsx`, the 3D stage paused behind it).

**A shift** (`core/town/dispatch.ts`, pure, tested; about five minutes):
1. Eight calls ring on phone two, slowly at first, two or three at once near the end (`CALL_TIMES`). The learner picks
   which to answer. A caller (the browser's voice, a man or a woman, by `manner`: clear, hurried, mumbling, a bad line
   whose words repeat themselves) says ONCE where they are and where they want to go, sometimes more (how many, "in ten
   minutes", "at the back", "no, sorry, not the station, the stage"). "Xin nhắc lại" (and the shared replay / slow keys)
   makes them say the two places again, slower; every repeat is counted; past two the caller is cross (no tip); three at
   most.
2. The learner taps the pickup and the destination on the map on the wall (`DispatchMap.tsx`: Westbay drawn from its own
   tiles, north up; a tap or a district's button zooms into a district, where each place carries the name on its sign,
   in English), then one of Rico's three cars (Rico, Tess, Theo: on the map or in the list, each with its time to the
   pickup). A busy car can be given a job (it goes when done); "the near one" = within 8 s of the quickest
   (`nearestCar`, `isNear`).
3. The world answers: the car drives the streets (`core/town/dispatchRoads.ts`, breadth first on the painted street and
   square tiles) and the driver radios. A wrong pickup: "nobody here", the caller rings back annoyed and says the place
   again (`CALLBACK_LINES`); on that second try they stay on the line and talk the driver in, so it always rejoins. A
   wrong destination is found out at the drop ("they wanted …") and the car takes them on. One consequence each.
4. Bayline (docs/city.md §13–14): a call left ringing over 35 s, or heard and left without a car over 70 s, goes to a
   Bayline car, at most two a shift, never a callback; the phone warns from 70 % of the wait (`goesToBayline`,
   `baylineShare`). Rico says so on the radio.
5. The end (`DispatchDebrief.tsx`): heard right the first time (no repeat, both places right: the only "nghe 1 lần là
   đúng"), repeats, places misheard, Bayline's; each call with its outcome, its words (the call, the repeats, the
   callback) with the meaning, "Nghe" and "Rõ từng từ"; the radio folded. The calls whose places were misheard become
   review cards `talk:disp-<id>` (`jobStore.enrolJobMisses`; Ôn tập resolves them in `features/review/resolve.ts`,
   the caller in the same browser voice). Bay FM's next bulletin mentions a good or a bad night (`radioNews`).

**Content** (`data/city/dispatch/`): 44 calls (14 plain, 15 everyday, 15 hard; 22 men, 22 women), 28 places, 18 pairs
of places a careless ear confuses (11 that sound alike in connected speech, 7 next door), WHY each is written beside it in
`places.ts`; every call's `fromNear` / `toNear` is the other half of a pair (tested). The drivers' radio lines, the
callbacks, Rico's lines and Bay FM's are templates filled with the places' spoken names; every one, filled with every
place, is checked short and speakable (`dispatch.test.ts`). Nobody of the town speaks here: no clips, nothing in the
clip inventory.

**Pay (guesses).** 2 xu a call right first time, +1 heard once (not with a far car or a cross caller), 1 for a call that
needed a second go, 0 for Bayline's; two paid shifts a day (`dp-shift-1`, `dp-shift-2` in the daily set `heard` of
town-progress; a shift that earned nothing does not use one up): at most 48 xu a day, as Rico's taxi fares. No new
stored or synced key: a shift lives in memory, a reload drops it unpaid.

**Not known.** Played only by script in headless Edge on the dev server (the voice is muted there); nobody has heard a
caller, judged the speeds and manners, or played a shift by hand, by touch on a phone, or in English. The pace (eight
calls, the ring and decide limits, the car speed), the pay and the difficulty mix are untuned; there is no automatic
difficulty yet (gta-plan §11.3 wants one around 85 % right). The 44 calls and the radio lines were written by a model
and read by nobody. The places are shown by English labels on the wall map (what the caller says), their Vietnamese
names in the slots and the debrief.

## 29. The hideout: a room of your own in Westbay (2026-11-27)

docs/gta-plan.md §4.4 and §6, milestone M3: the "home of your own" that was never built. The learner lives in the town
and comes up on the no. 9 (docs/gta-story.md §1); the last bus home is at 10:15 at night, so a room up here is where a
late job ends. It is where heat cools, where clothes are changed, and where the lines heard wrong are heard again.

**Where.** Behind Gus's hut on Pier Road, between the ferry and College Road (Westbay's stretched map: lot 69–71 ×
86–87, the door's tile 70, 88), beside the old gatehouse where Rico's office is. `data/city/hideout.ts` holds the lot,
the door, the price (`HIDEOUT_COST` 800 xu) and room for upgrades (`HIDEOUT_UPGRADES`, none yet); the thing to click is
`thing:hideout` in `data/cityWorld.ts` RAW_THINGS (before the stretch; `data/city/hideout.test.ts` checks they agree,
that the lot is bare ground nobody uses, and that with its walls up the door and Gus are still reached from the bus).

**Drawn** (`features/town/hideout/hideout3d.ts`, registered by the city's page, nothing in the town's chunk): a one-room
brick lock-up with a flat roof, in two looks the stage builds as Westbay's own "projects" (`engine/extraDecor.ts`
`CITY_EXTRA_DECOR`, `extraDecorSpots`; `three/scene/props3d.ts registerProjects`): **to let** (the window boarded, the
roller shutter down, a red TO LET board over it, weeds, no glass and no light) and **lived in** (a window with curtains
and a flower box, glass that glows at night like every lit window, a lamp over a teal door, the shutter half up, a
brass number, a mat, plants). The city's StageState carries `extraDecor: ['hideout-let' | 'hideout-home']`, so buying it
rebuilds only that piece. Its walls block (`engine/sim.ts PROJECT_HALF`, the size of the drawn walls); the town's own
projects and their tests are untouched.

**Bought** with xu through the town's store (`core/town/economy.ts townItem`: kind 'hideout', like a garage vehicle; the
id `hideout` goes into town-progress `bought`, its cost into what was spent). Its own record is the new synced key
**`town-hideout`** (`core/town/hideout.ts`, IO `hideoutStore.ts`, merger `core/syncMerge mergeHideout`, laws in
`syncMerge.props.test.ts`): when it was first bought (the earlier wins), the last rest (the later), upgrades (each the
earlier time). Owned = the `bought` list OR the record, so either copy alone keeps it bought on every machine. Reset
paths are the generic ones (every synced key). The admin sandbox has 99,999 xu and does not own it, so buying can be
tried there.

**The room** (`three/interiors/recipes/hideout.ts`, 4.4 × 3.6 tiles, walls 1.6): a bed under the little window, a
wardrobe with a suitcase on top, a desk with a tape deck (its counter glows), a teal radio and a lamp, a map of Westbay
pinned on the wall (the bay, the streets, red pins and a string), a rug, a crate for a table, a floor lamp, a plant, a
clock. It is one of the learner's OWN rooms (`interiors/rooms.ts OWN_ROOMS`), not one of the town's fourteen, and is
entered alone: `TownStageHandle.enterOwnRoom('hideout', door, out, ready)` → `engine3d enterOwnRoom` stages it like a
talk inside with no resident (the same dip to dark, `cut`), `RoomStage` builds no host when there is none, the player
and their pet stand in the room; `endTalk` brings them out at the door. Tests: `interiors/hideoutRoom.test.ts`.

**The panel "Chỗ ẩn"** (`features/town/hideout/HideoutPanel.tsx`), opened by clicking the building, E at its door
("Xem căn phòng cho thuê" / "Vào chỗ ẩn"), its quest card or the list mode; one primary action per state:
- **not bought**: what it is for, the price, what is missing, "Mua · 800 xu" (disabled while short). Bought → the dip
  into the room at once.
- **bought** (in the room): the heat line, and three actions, the primary one by state (resting when there is heat to
  cool, else the tape, else the wardrobe):
  - **"Nghe lại băng"**: the review cards `talk:job-…` and `talk:disp-…` that are enrolled and not suspended, the
    newest first (`hideoutTape`, at most 40), each played as Ôn tập plays it (its speaker's browser voice, connected,
    with "Rõ từng từ"; `ListenPair` now takes `voice` / `browserOnly` / `onPlay`), its words and meaning shown only
    after it was played (`hideout/tape.ts`). Nothing is scored: a link opens Ôn tập when some are due.
  - **"Đổi đồ"**: the town's own Tủ đồ panel (`activities/WardrobePanel`, lazy), shown in the sheet; what is worn shows
    on the player in Westbay at once.
  - **"Nằm nghỉ"**: once an hour of the game (two real minutes; the wait counts down on the button): the police's
    `features/town/streets/streetsStore coolDownAt('hideout')` (the search called off, the heat to 0) and the heat store
    set to 0 as well (the list mode has no streets layer). The time is written to `town-hideout`.
- "Ra ngoài" / closing the sheet: out of the room through the dark.

**Quest card** (`hideout/hideoutQuest.ts`): offered with Rico's office (the same gate, `dispatchOpen`: `cs-bigdeal-6`
heard; at once in admin). Not bought: "Căn phòng sau chòi gác cho thuê · 800 xu", walking there; bought: a card only
while there is heat ("Về chỗ ẩn nằm nghỉ"). Its target is the thing, so the minimap and the map's guide point there.

**Not done, not known.** No upgrades (the data has room for them), nothing stored in the room, no sleeping through the
night or missing the last bus on purpose, the partner and children never come here. The room was seen only in pictures
on the software renderer (`.assets-try/previews/hideout-*`); nobody has walked into it by hand, watched the dip, heard a
line of the tape, or tried it on a phone. 800 xu and "an hour of the game" are guesses to tune with real play. The
English strings were written by the same model that wrote the code.

### The sky dome and lighter far-off trees (2026-12-18)

- **The sky is a dome on the GPU** (`scene/skyDome.ts`, `domeLook` pure and tested in `skyDome.test.ts`), in place of
  the 2D sky canvas behind a see-through WebGL canvas (repainted 15 times a second, two canvases while the night came
  in). One sphere round the camera, its turn only, written at the far end of the depth range (`z = 0.99999 w`) and drawn after
  everything opaque: wherever the town covers it the GPU skips it, so the follow camera (which sees almost no sky)
  pays next to nothing. It shows, from what the town already knows: the palettes' top and horizon colours along the
  height of the VIEW (a tilted cinema shot now has its horizon where the land ends), the horizon colour kept to a thin band
  (`vaultMix`: past half the top's colour by 7° up) so a camera looking down on the town still sees blue at noon; the sun as a disc with a glow,
  lowered to the horizon as its light fades at dawn and dusk (`skySun`: the shadows' sun never goes under 14°); the
  coral band on the sun's side at dawn and dusk; the moon's disc and halo and twinkling stars at night (none through
  cloud or rain); a few drifting wisps of cloud, more and greyer under cloud; the town's warm light just over the
  horizon at night; under the horizon the mist's own colour (the shared `fogColour`), so the edge of the map fades into
  the air as far things do. Colours go in as sRGB and come out untouched (no tone mapping), as the canvas painted them.
  Rooms keep their own backdrop. The shader is checked to compile with glslang outside the repo; it has not been seen
  on a screen by an agent (no WebGL where it was made).
- **Far-off trees are lighter** (`nature.ts treeGeometry(kind, far)`, `treeLod`, `lod`): each cell of trees has a
  second instanced mesh in a far shape (fewer sides to each lobe and trunk; no branches, blossom flowers, coconuts or
  palm rings: 0.3 to 0.6 of the triangles; since §57 fewer and bigger leaves, and at Thấp and Tối thiểu every leafy tree stands in it) sharing the same matrices and colours, shown instead once the cell's nearest
  edge is further off than where a tree is about 40 px tall (`treeLod(viewH, fov)`, with a little slack so a cell does
  not flicker on the line). Grass tufts and flowers stop a little further out (`growth.ts`). From the follow camera all
  the trees in view are near (nothing changes there); a wide view of the whole map (counted in node, the scene built
  without a GPU) drew 41% fewer triangles in the town (962k → 563k) and 51% fewer in Westbay (1.28M → 633k), and 30%
  / 28% fewer draw calls (the far grass).

### Roofs from above and two new heroes (2026-12-18)

Owner, next to AFK City: "nhà/toà nhà/landmark, công trình đặc biệt". Westbay only.

- **Roofs** (`midrise.ts`): a low block (up to `HIP_MAX_STOREYS` 3) standing alone wears a tiled hip roof about half
  the time (terracotta, slate, copper green or brown; a ridge along its longer side, eaves out by `EAVE`, a darker
  fascia, now and then a chimney through it) instead of a parapet and roof clutter, and costs fewer triangles. Of the
  flat roofs about a third are a pale membrane rather than the look's dark deck, about a fifth are planted (a green bed
  and a few planters) and about a quarter carry rows of dark blue solar panels (split round the stair hut, no AC boxes
  or tank among them). Tested in `midrise.test.ts` (shares, inside the tiles, faces up).
- **Two heroes** (`landmarks.ts`, `landmarks3d.ts`), designed for this town: the Sky Garden (north-east, past the road
  out at x 74): two glass towers of unequal height joined at 24 tiles up by a glazed bridge whose underside steps like
  an arch and whose roof is a lawn with trees, lit underneath at night; the Terraces (west, between the Needle and the
  road out at z 31): a round glass tower whose planted terrace turns half a radian each floor so the green climbs it
  like a stair, a lit ring every third floor, a planted crown and a beacon. Seen only (outside the map, no colliders);
  the far city leaves their ground clear (`heroKeep`); their lights get the night halo (`heroLights`).
- Seen by nobody on a screen: an agent only rendered the geometry flat-shaded on the CPU (no facade shader).

### The sea mirrors the dome (2026-12-18)

- The sea's sky sheen was one flat colour (the weather's `uSkyRefl`, the palette's top). It now looks the sky up the way the
  dome draws it: `Shared.seaSky` holds the dome's top and horizon colours and its dawn/dusk band (`seaLook.ts
  seaSkyLook`: linear light, times `SKY_ON_SEA` 0.75) and the sun's bearing, set with the dome in `TownScene.setSky`.
- The shader reflects the view off a gentler copy of the waved normal, takes the height of that ray through the same
  curve as the dome (`vaultMix`), and adds the coral band on the sun's side. A sunset now lays pink and gold streaks on
  the water towards the sun; the far sea pales into the horizon at noon; at night it stays the dark navy it was.
- Same cost: four uniforms, a dozen arithmetic lines a pixel, no texture, no extra pass.

### Warm groves (2026-12-18)

- Some groves of round trees turn gold, amber and rust (`nature.ts crownTint`, `isWarm`): about one grove in four
  (`GROVE` 9 tiles, `WARM_GROVES`), most of its round trees, so the warm ones stand together, not one here and there.
- A crown lands on its colour because the tree's instance colour is the target over the crown's own green (linear light,
  per channel, up to 6×). The trees have their own material (`mats.tree`): the sway, and the instance colour on the
  crown only; the trunk and branches (`aBark` = 1 in `treeGeometry`, the vertices added before the crown) stay brown.
- Same cost: no new mesh or draw call (the colour rides in the instance colour the trees already had), one float a vertex.

### Night lights (2026-12-18)

From the owner's night references (a lit city over dark water). None of it adds a mesh or a draw call.

- Bulbs glow in their own colours (`mats.bulb` reads the vertex colour): gold lamps stay gold, the deco strings blue,
  green and pink. The red ones (`isRedBulb`) pulse, so tall structures carry aircraft lights.
- About three blocks in ten of three storeys or more have a lit strip round the roof's edge (`midrise.ts`,
  `Facades.accent`, `aFacade.x` = −1): a trim by day, its colour glowing at night.
- A fifth more windows are lit at night than in round 4 (`fcOff`, the punched windows' share).
- The sea mirrors the lit city as vertical streaks (`sea.ts`, `Shared.cityLight`; `seaLook.ts cityLightLook` gives
  the middle of the island's buildings, how far nine in ten of them reach and a tall-ish skyline). The reflected view
  is followed to the city; how far to one side of its middle it passes picks a column of light, lit or dark, warm or
  cool, so the light runs down the screen as a streak and the waves break it into dashes. Westbay full, the town at
  about half (`cityLightStrength`).
- **No flicker (owner, 2026-12-18: "mấy cái đèn đừng gây bug đó, từng có bug lấp loé nhức mắt xảy ra rồi").**
  - The red lights rise and fall together, once every 3.2 s (`RED_PULSE_S`), between 0.35 and 1.1 (`redPulse`): a
    raised cosine squared, never dark, never a hard on/off; still under reduced motion. They used to blink each on
    its own beat, with the beat taken from where a pixel lies, so one light could split into two halves.
  - A roof strip under about two pixels dims to a fifth (`ACCENT_STRIP`, `fwidth` of the world position), so a lit
    line too thin to draw does not crawl along the skyline as the camera moves. Its bottom sits on the parapet's top
    and is covered by its own top: no face shares a plane with another that shows.
  - The sea's streaks: every edge is a soft ramp; a column fades to nothing at its edges, so the next column's own
    colour and height take over where nothing shows; the waves move them less (0.5 sideways, 0.8 up and down); and
    once a column is under about four pixels (`seaPix`) the columns give way to their mean glow.
  - The stars twinkle by a fifth at most, under half a beat a second.
  - The hour moves the city lights and Westbay's air without a jump (`cityLightStrength`, `cityAir`: tested in
    steps of a thousandth). Nothing here draws a random number per frame.
- Clouds by night are moonlit silver-blue on top (`clouds.ts NIGHT_TOP`), and a clear night keeps a few more of them
  (`NIGHT_FULLER`).
- Westbay's sea has a container quay with two red cranes (`seaLandmarks.ts quay`), the first ship alongside under their
  booms, in the sea landmarks' one mesh.
- Not seen in the game: checked by tests and CPU sketches only (`night-water.png`, `night-westbay.png`).

### Day and dawn (2026-12-18)

From the owner's day and dawn references. None of it adds a mesh or a draw call.

- Westbay's air (`skyLook.ts cityAir`): a little more far haze by day (`CITY_HAZE` 0.2, was 0.16), so the far blocks
  fade into a pale warm air; at dawn and dusk the haze turns peach (`CITY_PEACH`).
- Fields (`fields.ts`): past the far city's fringe the flat ground is a patchwork of plots (wheat, greens, ploughed
  earth, mustard), tilted off the street grid, painted into the far ground's vertex colour.
- Mixed woods on the range (`backdrop.ts`): on the lower slopes clumps of broadleaf trees stand among the pines, now and
  then an autumn one, and every tree has a dark patch under it on the slope (`TREE_BLOB`), in the pines' one mesh.
- An old islet off Westbay's harbour (`seaLandmarks.ts oldIslet`): a white chapel with a slate spire, a brick clock
  tower with a copper cap, a stone needle, trees and a landing; our own design.
- Not seen in the game: checked by tests and a CPU sketch only (`day-westbay.png`).

### Things that move, far ridges, a plane, the beach (2026-12-18)

From the owner's references (cranes at work, a train out of the city, smoke, hills behind hills, a contrail, a beach of
palms). No new draw call: Westbay draws six fewer than before.

- **Motion in the vertex shader** (`motion.ts`): a piece of merged geometry can carry `aMove` (shuttle, loop or puff)
  and the town's shared material (`addMotion`) moves it by the clock, with no mesh or CPU work of its own. `Merge.move`
  marks the pieces added after it, turned and scaled by the piece's `base`. Every motion is smooth and slow, with
  nothing drawn at random per frame, and still under reduced motion (`uSway` 0). `movedAt` is the same sum in JS, for
  the tests and the sketches.
- **The cranes** (`seaLandmarks.ts`): each red crane rolls along the quay and back (`CRANE_ROLL`), its trolley and
  hanging box running along the boom as well (`TROLLEY_RUN`), each crane at its own slow pace (`CRANE_PERIODS`, 46 s and
  58 s).
- **The railway out of Westbay** (`rail.ts`, `CITY_RANGE.rail`): a station shed at the edge of the far city, two tracks
  on a low bank west across the fields (`BED`) through a level cutting in the hills (`range.ts`, `RAIL_PORTAL`), into a
  tunnel. A train goes out on one track and another comes in on the other, half a run apart (`TRAIN_PERIOD` 48 s); each
  starts again only while it is wholly inside the shed or the tunnel, so nothing is seen to jump. A small brick works by
  the line has two chimneys, their smoke puffs growing out of nothing and shrinking back to nothing as they rise and
  drift (`PUFFS`, `PUFF_PERIOD`). It all rides in the backdrop's pine mesh. The town has no railway.
- **Far ridges** (`skyDome.ts`): two lines of hills low on the horizon on the land's side, the far one paler, sinking
  into the sea's horizon on the other two sides (`ridgeHeight`, `ridgeLand`). Their tops are sums of sines with whole
  frequencies, soft-edged by the pixel's own size; they hide the stars, the sun and the moon behind them. In the dome's
  one draw call.
- **A plane now and then** (`skyDome.ts planeAt`): one flight every 170 s, crossing low over the horizon for about 70 s,
  with a contrail that widens and fades behind it; by day in a clear sky only. Each flight's bearing and height come
  from its own number, and it fades in and out at the ends of its crossing. At least a pixel wide and dimmed to the
  same light when smaller, so a far plane is a steady speck.
- **The beach belt** (`data/cityWorld.ts`): palms every few tiles along Westbay's east and south shores, a sparser second
  line behind them, on sand only. Palms are grouped in bigger cells (`nature.ts PALM_CELL`), so the whole beach is a
  few instanced draws.
- Not seen in the game: checked by tests and CPU sketches only (`final-west-by-hour.png`, `final-east-beach.png`).

## 28. Westbay's streets: traffic, lights, police and the scanner (2026-11-27)

Milestone M2 of `docs/gta-plan.md` (§4.1 heat and police, §4.8 traffic; "M2 as built" is §14 there). The owner's
"tự auto đi, nhớ làm hết". The point stays the app's: the police radio is the listening, and what is heard is answered
by acting (leave that road, get off, change, wait it out). Westbay only.

**Streets by name** (`core/town/streets.ts`, pure, tested). The twelve two-tile bands of paving of the city's map, with
the names of `docs/city.md` §17: nine for cars (Station Avenue, Market Street, Arts Street, Quay Street, Pier Road; Station
Road, Bay Road, College Road, East Road), three for people (Fountain Lane, the Promenade, the park path). Written in the
map's first layout and moved by its stretch; a test walks every tile of every street on the stretched map. Junctions are
where an east–west band and a north–south band share a 2 × 2 box; nine have lights (two car streets that both run on past
it). The compass reads the map north up (+x east, +y south); Westbay drives on the left (`laneOf`).

**Lights.** `lightAt(net, junction, nowMs)` is a pure function of the real clock, like the sky: a 26-second cycle
(east–west green 10 s, amber 2, all red 1, north–south green 10, amber 2, all red 1), each junction 7 s after the one
before. Nothing stored; the same on every machine. Drawn (`three/scene/traffic.ts`): a post at each corner of the box
(one merged mesh), three bulbs a head (one instanced mesh, lit or dim, written only when a phase changes). The posts stop
a walker (bodies of the sim, `TownSim.extraBodies`).

**Traffic** (`core/town/traffic.ts`, pure, tested; ten cars). Each keeps to its lane, picks a way out at a junction (never
back unless there is nothing else), turns where its new lane crosses, turns round at a dead end, stops before the box on
red (and on amber unless already close), keeps its distance from the car ahead, and stops for anybody in its lane: the
player, the residents, the patrol. A car the learner is holding in the lane shouts after a moment, then a harder line (`data/city/blockShouts.ts`, browser voice, heard first, then the words and the meaning; not scored). Held about seven seconds, the driver gets out, walks up and punches; the learner is shoved back, and the driver gets in again (`streets/roadRage.ts`). The rule that keeps moving things from trapping the player: a car never brings its
middle within `BODY_GAP` (1.1 tiles) of a body ahead, and `blockersFor` never gives the sim a car's circle or the patrol
when the player already stands inside it, so they can always walk off (a ten-minute test round a walker standing in the
road and at three junctions). Drawn as three instanced meshes (one a colour), each with a real townsperson at the wheel
(`createCharacter` + `passerLook`, `ride: 'car'` so hands reach the wheel and `RIDE_GROW` matches the player; seat from
`vehicles3d.seatPlace` / scale `rideScaleOf` — owner, 2026-11-28, empty cars, blob fakes, classic bodies in anime mode
and the old 1.2× car size all refused). Anime dresses them through `dressWhenNear` (a distance penalty so residents keep
the avatar budget; `undressNow` frees the patrol's slot after a chase and never flashes the classic body in a car). The
patrol has an officer too. About five draw calls for the cars and lights, plus ~2 a driver.

**Offences, while riding or driving** (`features/town/streets/streetsWorld.ts`): into a lit junction's box against red
(+3 heat; an amber never counts), touching a car at speed (+2), knocking into a thing of the street at speed (+1: bins,
a postbox, a news box…). On a horse those two are only a scolding (2026-12-23, "A tumble and the
hospital"). "At speed" is measured from frame to frame (`streets/pace.ts`); a jump ("Đến ngay", a room's
door, a job placing the learner: `TownSim.placed`) starts it afresh with its window shut (QA 2026-11-29, NEW-M7). The heat is the jobs' (`features/town/jobs/heatStore.ts`, its API unchanged): the same pill.
Without a search it cools by one every 40 s.

**Police** (`core/town/police.ts`, pure, tested). From heat 3 a patrol car (unit seven, twelve, fifteen or twenty) sets
off from a lit junction 16–34 tiles away and drives the streets (`dispatchRoads.ts`) to where the learner was last KNOWN.
It sees them within 8 tiles if they still look as described (`sameLook`: on foot or on what, its colour, the colour of
their top), or if it had eyes on them a moment ago. Getting off, changing vehicle or changing top only hides you after
the patrol has already lost sight: doing it while the car is looking at you does not drop the chase (owner 2026-12-12).
Seen: the last sighting is now. Within 1.7 tiles for 1.2 s: stopped. Out of sight 25 s: lost, the heat drops under 3.
`coolDownAt(placeId)` (`features/town/streets/streetsStore.ts`) calls a search off and clears the heat: for the hideout.

**The scanner** (`core/town/scanner.ts`, words in `data/city/streets/scannerLines.ts`). Bulletins made from the facts:
"All units, a red light was run on Market Street. Suspect on a pink scooter, heading east. Unit twenty, copy. On my
way."; every 16 s while searching, the last sighting ("Unit seven, last seen on Bay Road, heading north" / "…near the
ferry"); "I have them" on being seen again; "Nobody on a pink scooter round here now" when the look changed. A test
builds bulletins for every look, heading, road or none, and offence, and checks each names exactly the road, heading,
place, vehicle, colour and top it was made from. Voices: Dispatch (`scanner-desk`, Leda), the unit (`scanner-unit`,
Puck) and the officer at the stop (`scanner-officer`, Fenrir). Every line those templates can fill is in the optional
clip group `city-scanner` (`scannerClips.ts`). A line whose clip is made plays it (Gemini, or Kokoro when the manifest
says so); a line without a clip stays the browser's voice, never the paid AI voice. None of those clips are made yet.
A storm that cuts the call sign stays the browser's. The pill "Bộ đàm" (`Scanner.tsx`) sits under the heat pill while a search is on or a bulletin is
fresh; a bulletin is said once as it comes; opened, it has "Nghe lại" / "Nghe chậm" (the shared practice keys) and,
folded, the words with their meaning. Generated lines: no review cards, listening time not logged. While a job's people
speak (`CityJob.voice`) an ordinary bulletin waits for them, and one being said ends; a job's own lines are never held.

**Stopped** (`StopPanel.tsx`): the officer says what was done and asks one of three questions (why I stopped you / whose
is it / where are you off to); the learner answers by intent (keys 1–3). The answer to the question asked: three quarters
of the fine; another: the full fine. 30–120 xu by heat, never more than 40 % of what the learner has (`FINE_SHARE_MAX`, the stop says so when it applies), paid through town-progress
(`fines`, a new per-browser field that only grows and merges by max, so a sync never gives a fine back:
`core/town/progress.ts addFine`, `economy.ts spentTotal`); heat to zero; no game over.

**A job's patrol** (2026-11-27, for Act II): `jobPatrol({ street, from?, to?, seconds, lines? })` and
`sayOnScanner(lines)` (`features/town/streets/jobPolice.ts`; rules `core/town/jobPatrol.ts`, tested) let a job send a
patrol car down one named street (its ends by compass or by a crossing street) while the scanner says the job's own
lines, and learn `{ seen }`: in sight (8 tiles) longer than 0.8 s, never while indoors. It stops and fines nobody; the
heat and the ordinary search wait while it drives. Dev hook `window.__jobPolice`. Since 2026-12-10 a job's `patrol` step
may be `by: 'bayline'`: Bayline's guard car, the same car with no lamps (`traffic.ts setPatrol` `guard`), its lines said by
Bayline's people on the job strip at their seconds (never on the scanner pill, and never in the scanner's voices:
`wellFormed` checks). Act II's three patrols use it.

**A job at the wheel** (2026-12-23). In a job's `ride` step the vehicle drives itself: a red light or a bump on that way
is no offence and the police wait (`StreetsWorld.driven`), but a crash hurts all the same (owner, 2026-12-12). There is no
getting off by hand meanwhile; put off it by a crash, a wreck, the ambulance or the map, the learner is sent on from where
they stand (`jobs/carry.ts`), and the strip has "Bỏ phi vụ" (the car then stands where it is: `stopWalk`). A person's
scene, a chapter, an outing or a get-together does not open over a job under way (`CityPage.tsx jobHolds`, asked as the
walk arrives: the arrow in Bạn bè, "Tới nghe", a pin on the map, a quest card); a visit owed to the hospital does. Nor does
anything else that speaks as it opens or is work of its own (`overJob`, all through `openSheet`): Hẹn hò, the benches, the
radio of the square, the bus, a shift, the taxi (the next passenger too; a fare set down then is paid and told in a toast, no panel), the dispatch office, the assets; the toast says why.
When the 3D stage fails under a job its run ends as "Bỏ phi vụ" ends it (`gone`). A ringing phone is answered by E whoever is
near and whatever is ridden, as the main button says (`onActFirst`).
Still open over one: what is only read or bought, the garage, the hideout, and the vehicle's radio, which goes off by itself as
the job speaks. The police also
wait behind a job's own panels (notebook, password, phone). A job's appointment, its grace, the passenger's patience and
a missed call's deadline are kept in REAL minutes (`core/town/job.ts inGameMinutes`): a shorter game day did not make
them shorter.

**Engine hooks** (a few lines): `engine3d.addExtra` (something driven each frame: `three/scene/stageExtra.ts`), the
stage handle's `addExtra`, `rideLook()` (the vehicle ridden and its colour), `TownSim.extraBodies`.

**Seen / not seen.** Looked at in pictures on the software renderer (`.assets-try/previews/streets-*`: a junction with
cars and lights by day and at dusk, the patrol car coming, the scanner open at 1400 and 375 wide, a stop at 1400 and
375). Measured at the same view with the layer hidden and shown: +9 draw calls (270 → 279 by day, 303 → 312 at dusk;
the layer itself is 5 meshes, the rest their shadows) and about +89 k triangles. Scripted in a headless dev server of
its own (no hot reload), both runs from a red light on Market Street × Bay Road on a borrowed scooter: (1) heat 3, unit
twelve sent, "All units, a red light was run on Market Street. Suspect on a pink scooter, heading east." Off the road
and out of sight: "Unit twelve. I have lost them near Meridian. All units, stand down.", heat 2. (2) staying put: the
patrol pulls up, the stop, the question; the right intent: 45 xu, another: 60 xu; heat 0. On the software renderer the
engine's frames are slow and its step is capped (0.05 s), so 25 s of the game's time took over a minute of real time.
The script moves the player by `placePlayer` steps, not by keys; once it brushed a car and knocked over a news box on
the way, and both offences were counted and said truly ("a newspaper box was knocked over near the paper kiosk"). Nobody has heard a bulletin, driven through a junction with real
keys, watched the traffic move, or tried it on a phone or a real GPU. The numbers (ten cars, the cycle, the heat, the
sight, the fines) are guesses.

### A tumble and the hospital (2026-12-10)

The owner's "a light accident leads to Westbay Hospital as a listening scene". Westbay stays non-violent: no blood,
no game over, nobody else hurt; a fall off the ride, a bruise or a cut, and a doctor who tells you what to do.

**The trigger** (`core/town/accident.ts`, pure, tested; `accidentStore.ts`). Only the two offences the streets already
count while riding (`streetsWorld.ts`): touching a car, or knocking over a thing (a bin, a news box), with the ride's
smoothed speed at or above `ACCIDENT_SPEED` 7 tiles/s (so never on a bike at 5.6; a scooter, horse, car, motorbike or
sports car going flat out). The speed judged is the peak while the hit window is open (`pace.ts crashSpeed`): the hit
brakes the ride, and the speed read after the stop is already low. A hard stop against a wall is a crash too
(`wallSlam`): the sim brakes before the wall, so the body barely moves and a solid sits just ahead. Letting the keys go
also stops at once, but on open road nothing solid is ahead, so that is not a crash. A hard crash is always today's
tumble (`TUMBLE_CHANCE` 1; it was one in three until 2026-12-12). Not once a day any more (owner, 2026-12-12:
"tào lao vậy?"): after the visit the next hard crash is a tumble again (`hurt-<n>-<variant>`, its visit
`hospital-seen-<n>`). While a visit is owed the learner cannot ride at all (`RideButton hurt`, engine `setRideLock`:
"Đang bị thương"; owner: "vậy bị thương không được đi xe chứ?"). Never while a
scene, a sheet, the map, a police stop or a taxi ride is up, or a visit is already owed (`features/town/streets/tumble.ts`,
the page's `tumbleFree` gate). A visit opened before midnight and finished after it is billed and paid as the visit of
the day it was opened on.
**The town has no accidents**: it has no traffic to hit, and Kim's clinic belongs to the town's stories.

**2026-12-18, owner: "lái xe ở thành phố có khắc nghiệt quá không? … gta cũng phải móp xe … mới vậy". The CAR takes the damage,
the driver usually does not** (`core/town/carWear.ts`, `carWearStore.ts`, `three/scene/carWear3d.ts`; no explosion, no
fire, no injury in a car). The paragraph above is now only for a scooter, a motorbike and a horse (`accident.ts
hospitalCrash`: a hard crash, `ACCIDENT_SPEED` 7, as before; a bike never). A car or sports car goes to hospital only
head-on (`pace.ts headOn`: the way it was going points within ~40° at what it hit; a wall slam counts) at 95% or more of
its own top speed (`ACCIDENT_CAR_TOP`): rare. Any other crash in a car:
- **Durability 100** per car. A hit under `LIGHT_SPEED` 4 tiles/s is a scrape: a soft knock (`sfx 'bump'`), a small
  shake, no damage. Above it, damage = (speed − 4) × `DAMAGE_PER_SPEED` 7, × `HEAD_ON_FACTOR` 1.5 head-on, at most 60 a
  hit: a car at 7 tiles/s glancing loses 21, a head-on at 9.8 loses 60, so a wreck takes two hard hits. A crunch sound
  (`'crunch'`) and a bigger shake with it. Only `car` and `sportscar` wear (`isDurable`).
- **Wear shows.** Under 70: dented (a crumpled bonnet, a scuffed panel, a dented flank under 55), and slower:
  `speedScale` from 1 at 70 down to `MIN_SPEED_SCALE` 0.6 at 1 (applied to the ride's pace through `engine3d paceOf`).
  Under 40: white smoke from the bonnet and a hanging bumper; under 15: black smoke, the other flank hangs too. The
  smoke is 8 soft grey puffs (`carWear3d.ts`, children of the car's mesh, a table of bonnet positions per car look).
  A line is said when a stage worsens (`wearNotice`: "Xe bị móp.", "Xe bốc khói…").
- **Wrecked (0):** the engine dies, black smoke stays, the learner steps out (`engine3d wearRide` dismounts); the car
  will not start. No flames, nobody hurt.
- **Where it is kept.** The learner's OWN cars (garage) in the device-local key `car-wear` (id → durability; in
  `DEVICE_LOCAL_KEYS` and `GAME_DEVICE_KEYS`, so no merger and never synced; "Chơi lại thị trấn từ đầu" clears it). A
  borrowed, rented or taken car keeps its wear in memory while it stands in the street. Chose device-local for simplicity:
  a car's dents on one browser are not worth a synced merger.
- **Garage (Chơi → Gara, also in Westbay):** an owned worn car shows "Xe còn N%" and "Sửa xe · N xu": `repairCost` =
  missing points × 0.5 × price/600 (at least 30%): a full repair of the 600-xu convertible is 50 xu, of the 1000-xu
  supercar 84. A wreck: "Kéo về · 30 xu" (`TOW_FEE`, never more than the balance, so nobody is stranded): the car comes
  back running with `TOW_DURABILITY` 40, still dented. The stage's corner button turns into "Gọi xe cứu hộ · 30 xu" for a
  wrecked own car (`RideButton`); G does nothing until it is towed. Paid like the hospital fee (`addFine`).
- **HUD:** a thin bar in the "Xuống xe" button while the car is worn (`town-ride-wear`, colour by stage).
- **Scratches and the repair garage (2026-12-18, second pass).** A scrape (under `LIGHT_SPEED`) leaves a scratch on an
  own or street car: up to `SCRATCH_MAX` 3, kept like the dents (device-local key `car-scratch`, same rules as
  `car-wear`; a car not owned keeps them in memory), drawn as thin pale lines on the flanks (`carWear3d`), no durability
  lost. The garage charges `SCRATCH_XU` 3 per scratch on top of the dents (`repairCost(durability, price, scratches)`)
  and clears them with the repair ("Xe bị xước sơn." in the panel). Westbay has a repair garage (`data/city/garageShop.ts`,
  model `features/town/garageShop/garageShop3d.ts`, one of the city's own pieces in `engine/extraDecor.ts`, solid in
  `sim.ts PROJECT_HALF`): a small workshop on the one free lot beside a street (tiles 43–45 × 55–56, door tile 44, 57),
  grey walls, red sign, roller door half up, tyres and a drum. Tap it, its map pin (a CarFront, card "Gara sửa xe": the
  map's `activitySpots` takes `thing:garage-shop` in) or walk to its door ("Sửa xe ở gara") and the same Gara panel opens.
  Only Westbay has it: the town has no drivable street (cars are Westbay's), so the town keeps Chơi → Gara.
  Seen on the software renderer (a dented, white-smoking and black-smoking car in Westbay, the garage, the map card;
  HUD bar and tow button at 375 px in VI and EN); not felt: the shake, the sound, a real ride.
- Not done: scratch marks for a scrape; a damage sound heard by a person; a mechanic building (the garage panel is the
  repair place). Every number is a guess.

**2026-12-23, owner: "sửa cưỡi ngựa ở thành phố thì không bị chấn thương chỉ bị chửi". A HORSE never hurts its rider in Westbay**
(`accident.ts onlyScolded`; `hospitalCrash` false for it at any speed). Riding one into a car, a thing of the street or (hard) a wall
keeps the knock's sound and shake, the learner stays in the saddle, and somebody shouts (`streetsWorld.ts scoldRider`): the car's
driver, or a passer-by for the rest (`data/city/horseShouts.ts`, five lines each, browser voice, the lane shout's bubble, never
the same line twice running). "Chỉ" read to the letter: such a hit raises no police heat either; a red light run on a
horse still does. The horse's head and rump count as touching too
(`TownSim.rideParts`, `pace.ts touching`): its head stops at a car before the rider's circle gets near, so straight into a car
never counted before. Somebody beaten in a street fight after getting on a horse is not sent to hospital. The paragraphs above are
now for a scooter and a motorbike; those, the cars and the town are as they were. Tests over the rule and the lines; not ridden
by hand, not heard.

**The beat and the quest.** The learner is set down off the ride; a passer-by's two lines on the street
(`TumblePanel.tsx`, browser voice, connected, with their meanings after). While that beat is up, the ambulance parked
at the hospital bay drives to the crash (`streets/ambulance.ts`). One button, "Tới bệnh viện", which picks the
quest "Tới bệnh viện Westbay" (`quests.ts hospitalQuest`, target Dr Osei) and, once the ambulance is beside them,
carries them to the door. On the ride the walker is not drawn: the body was standing through the van's side. The van is solid while it waits, and if it pulls up on the learner they step to the side. The lights flash and the siren sounds on the way. The police siren is a yelp: the pitch
slides up and back down, about twice a second. The ambulance keeps a slower hi-lo, the two-tone. A spoken line ducks
the siren and does not cut it; a talk that holds the weather sound cuts it. At the door the visit opens. The quest stays
on the list until the visit is done; while it is owed, talking to Osei opens the visit at any hour instead of his
episodes. A reload drops the ride; the visit is still owed, and they walk.

**The visit** (`data/city/hospital.ts`, scenes `cy-hospital-<id>`, played by `HospitalPanel.tsx` through the usual
SceneFlow: sound first, then the questions, then the words). Osei says what is wrong and what to do; Nell explains the
medicine (how much, how often, when). Four variants, the day picks one:
- **wrist** (sprain): rest it three days; one tablet three times a day with food; come back if the fingers go numb or cold.
- **knee** (graze): clean it every morning; no running for a week; cream, a thin layer twice a day.
- **head** (a bump, no concussion): someone checks on you for 24 hours; two tablets every six hours if needed; come back
  if you feel sick or very sleepy.
- **hand** (cut): three stitches; keep them dry five days; the cream once a day before bed.
Three questions each, on those numbers and times.

**The fee.** At the desk: 10 xu (`HOSPITAL_FEE`), never more than the balance (`visitBill`: with 4 xu it costs 4, with
none it is free), paid through `addFine` like a police fine; plus 2 xu per right answer (`HOSPITAL_XU`).

**Storage.** No new key: the day's `heard` list of town-progress, `hurt-<variant>` when the tumble happens and
`hospital-seen` when the visit is done (so the visit is owed for the rest of that day only; the next day starts clean).

**Voices.** Osei and Nell keep their voices; their 34 lines (42 with the learner's 8) are in the clip inventory's
`city-scenes` group (`westbayLines.ts`), not generated: the browser voice until clips are made. The passer-by's 8 lines
(two per variant) are browser voice only.

**Seen / not seen.** Tests over the rule, the store, the quest and the content (`accident.test.ts`, `hospital.test.ts`,
`quests.test.ts`, `city.test.ts`, `ambulance.test.ts`). Not seen on a screen, not played with real keys, not heard. The numbers (7 tiles/s,
one in three, 10 xu) are guesses.

## 30. The dispatch office grows: upgrades and the manager's word (2026-11-27)

`docs/gta-plan.md` §4.4 and §6: a sink that does not run out quickly, and the firm's takings coming in through a spoken
line ("quản lý gọi báo việc bằng lời, nghe sót thì lỗ"). Rules `core/town/office.ts` (pure, `office.test.ts`), IO
`core/town/officeStore.ts`, the panel `features/town/dispatch/OfficeExtras.tsx` under "Bắt đầu ca".

**Upgrades** (bought with xu, once each, 500 / 1,200 / 2,500):
- **Bản đồ có tên phố** (500): in a district's view the wall map shows the streets' names (`DispatchMap streetNames`,
  from `core/town/streets.ts westbayNet`). Labels can still sit under a place's or a car's label here and there.
- **Xe thứ tư** (1,200): Jas drives a fourth car (`DriverId` 'jas', starting by the Lumen; her radio lines in
  `data/city/dispatch/lines.ts`, a browser voice; docs/city.md §15).
- **Đường dây thứ hai** (2,500): ten calls a shift, closer together (`TWO_LINE_TIMES`), so more pay and harder listening;
  a call ringing while the other line is busy is held and Bayline does not take it (`Shift.lines`, `tick`).
- **Where they are kept**: as store items of the town, like the hideout: the id in town-progress `bought` (its merger
  already keeps every id ever bought), the cost counted by `economy.spentTotal` (`townItem` kind 'office'). No new
  stored or synced key. (The hideout's own `upgrades` map in `town-hideout` is left for the hideout's upgrades.)

**The manager's word**: once a game day (at most two a real day, `WORDS_PAID_A_DAY`), Tess leaves one spoken line with
a sum of dollars in it, said in words (`numberWords`; 130 … 390, tens of thirty and up so it has a "-teen" look-alike:
"a hundred and forty" / "a hundred and fourteen"; `data/city/dispatch/managerWords.ts`, four lines: takings, tyres,
fuel). Two plays at most, then the learner picks the sum (three options: the sum, its "-teen" look-alike, another
hundred). Right keeps the day's takings (`officeTakings`: 5 xu, +3 / +4 / +5 with each upgrade), wrong loses half
(`WORD_LOSS`, rounded). Paid as `dp-word-<game day>` in the daily set `heard`. The browser's voice (Tess is Westbay's).

Seen in pictures (`.assets-try/previews/econ-office-1400.png`, `econ-office-375.png` after an answer and a purchase,
`econ-office-375-en.png`, `econ-map-streets-1400.png`): no horizontal scroll at 375. Nobody has heard Tess's word, played
a ten-call shift by hand, or watched Jas's car; the prices and takings are guesses.

## 31. Kinh tế: the economy on one page (2026-11-27)

`core/town/economyModel.ts` lists every source and sink of xu with its REAL constant imported from where it lives, and
simulates three learners over 60 days (10, 20 and 40 minutes a day, understanding 70 %, 80 % and 85 %, each with a
stated mix of what they like; their minutes shared out by the mix, a source at its daily cap or out of content gives
its share back). They buy in order: the town's lots, its decorations, then (once the city's story has opened it) the
hideout, the office's upgrades, vehicles; a fine every five days once they drive in Westbay. **Every number in the
model (minutes a thing takes, the share understood, when the city and the office open) is a guess until real play.**
`economyModel.test.ts` pins the properties, not the numbers.

**What was changed** (as few constants as possible; nothing in the town's own loop was touched):

| Constant | Before | After | Why |
|---|---|---|---|
| `job.ts JOB_PAY` (clean / messy / broken) | 30 / 15 / 5 | 64 / 32 / 10 | a job now pays more than the same 12 minutes of quick chats (clean > fresh lines, messy > known lines) |
| `job.ts JOB_LEVEL_FACTOR` (level 1 / 2 / 3) | none | 1 / 1.2 / 1.45 | a harder job pays more (level 2 clean 77, level 3 clean 93) |
| `job.ts JOBS_PAID_A_DAY` | none (each job once a day: up to 14) | 2 | replaying every job daily is not a living |
| `police.ts fineFor` | at most the whole balance | at most 40 % of it (`FINE_SHARE_MAX`) | a fine hurts, it never empties |
| office upgrades, Tess's takings | none | 500 / 1,200 / 2,500; 5 xu (+3 / +4 / +5), twice a day at most | a sink that does not run out quickly; a steady source that needs a number heard |

The calls of the call-in show and the adverts are paid inside the radio's existing three a day; nothing else changed.
No price of anything that can already be bought went up (a price raised would lower what a learner holds: the test
pins every price of 2026-11-27 as a ceiling).

**The model, before and after** (the day each thing is bought):

| Learner | Lots done | Decorations done | Hideout | Office upgrades (after only) |
|---|---|---|---|---|
| 10 min, 70 % | day 16 → 15 | 22 → 21 | 43 → 40 | map day 51; nothing else in 60 days |
| 20 min, 80 % | 9 → 9 | 12 → 12 | 25 → 23 | map 30, fourth car 45, second line after day 60 |
| 40 min, 85 % | 5 → 5 | 7 → 6 | 17 → 17 | map 17, fourth car 24, second line 40 |

The 20-minute learner earns about 79 → 83 xu a day in the first two weeks, 77 → 86 in the next two, 77 → 94 after a
month; the busiest source of their day is the daily tasks, 30 % → 28 %, then 25 % (Tess's takings about 15 % once the
office has its upgrades). The hideout (800) comes 11 days after the town's lots and decorations, about 9 days of their
city-time income. A clean job pays 5.3 xu a minute against 5.1 for quick chats with fresh lines and 2.4 with lines
already known.

**Pinned by the tests**: the lots take 7–11 days at 20 minutes (12–19 at 10, 4–7 at 40); the hideout is 7–16 days
after the town's needs and 7–14 days of the city's income; the office's upgrades are not all bought in 60 days at 20
minutes; no source is above 40 % of the 20-minute learner's day in any stretch; a job beats quick chats by grade and
level; every source pays more to a learner who understands more; a misheard number loses part of the takings, never
all; a fine is at most 40 % of the balance and never empties it; no price went up.

**Not known.** Nobody has played the economy over days. The minutes per activity, the share understood, the mixes and
when the story opens the city and the office are guesses; the farm is modelled as twenty due cards a day, the fine
every five days at heat 4. Change a constant, run the tests, and read the model again before believing a number here.


## 32. The harbour's warehouses, number fifteen's room, a boat that moves (2026-11-27)

For Act II (docs/gta-story-2.md §3; jobs 4a "Ca đêm", 4b "Cửa nước", 10 "Kho 15"; its §7 items 5 and 9).

**The row** (`data/city/warehouses.ts`): brick warehouses along the east shore of the bay, their backs to the water,
their fronts on a quay lane (x 51, kept open of the filler blocks: `cityWorld.ts fillers(…, quayLane())`). Twelve, 4 × 2
tiles each: **11–14** south of Quay Street (from Pier Road up), **15–22** north of it (from Quay Street up to the far end
of the quay). The harbour's sheds go up to twenty-two (`cs-bigdeal-4`); one to ten are older sheds further along, not
drawn. They are scenery of their own kind `'warehouse'` (`v` = the number): solid by `core/town/colliders.ts`
(`WAREHOUSE_INSET`), drawn by `features/town/city/warehouses3d.ts` through `three/scene/props3d.ts registerScenery` (the
maker gets every warehouse at once: one model per run of the row; measured at the quay on the software renderer, in
one page, the twelve cost 9 draw calls and 89 k triangles with the shadow pass: 123 calls / 0.85 M with them, 114 / 0.76 M
with them hidden), imported by
`cityPlaces3d.ts`, so nothing of them is in the town's chunk. Each has its number painted large in white on its roof,
turned to read from the usual camera, and on a black board over its doors; a big sliding door and a side door with a
lamp over it (the "side door / slide door" of job 4a); high windows that glow at night like every lit window. A palm,
an umbrella and four trees that stood on that shore were taken away.

**Fifteen** (Bayline's, rented from the Harbour Board): a **black side door** on the quay lane (`W15_DOORS.front`, tile
51, 77), a **back door** on Quay Street (`back`, 48, 78) and a **water gate** on the bay (`water`, the slipway's top on
the sand, 46, 77) with a stone slipway down to the water and two mooring posts. It is the first warehouse north of Quay
Street, so it is found by its number from the corner.

**"Warehouse fifty"**: there is none. The false call of job 10 sends whoever believes it to the far north end of the quay
(`ROW_FAR_END`, in front of twenty-two), where the row stops and the beach begins; Gus's "There is no fifty. There never
was." is said there. Nothing is drawn for fifty: the row's last number, 22, is the answer the eye can check.

**The room** (`three/interiors/recipes/warehouse.ts`, 6 × 4.6 tiles, walls 2.3): steel shelves of tape boxes without
labels along the back wall, a staircase up the left wall to an office door, crates marked **M** under the stairs ("the
one under the stairs") and **N** stacked in the open, the back door on the back wall, the water gate on the left wall
(the bay side) with chains and a strip of water under it, one hanging bulb. Anchors for a job's people: the host by the
shelves, the learner in the middle, a visitor by the crates, two more at the water gate and the back door (`extras`).
It is one of the rooms that are not a place of the town (`interiors/rooms.ts OWN_ROOMS`); RoomStage now takes `more`
(people by id at the extras' anchors, in place of passers-by) and `TownStageHandle.enterOwnRoom` a `cast` (host,
visitor, more). Tests: `interiors/warehouseRoom.test.ts`.

**For the job engine** (`features/town/city/warehouse.ts`, nothing in the job engine changed):
- `enterWarehouse(stage, { door?: 'front' | 'back' | 'water'; host?; visitor?; more? }, ready): boolean`: into fifteen by
  that door through the dark, with the job's people; `ready` once inside; `stage.endTalk()` brings the learner out at the
  same door. False = no 3D stage or another talk staged.
- `runBoat(stage, { from?, to?, aboard?, speed?, landing? }): { arrived: Promise<void>; stop: () => void } | null`: a small
  launch (one mesh, the shared material) runs over the bay from `from` (default the seafront jetty's end) to `to`
  (default fifteen's water gate), the learner standing in it when `aboard` (the camera follows them) and set down on the
  shore at the end (the slipway's top at fifteen); `arrived` resolves on arrival (at once under reduced motion); the boat
  stays moored until `stop()`. Drawn through the stage's `addExtra` (no engine change). Its way is `boatRoute` (pure):
  A* over OPEN water tiles (water all round), smoothed into straight legs that stay over open water; tests sample the
  whole way and check every point is on a water tile inside the drawn waterline (`shoreDistance` < 0) and keeps clear of
  the boats moored on the bay.

**Not done, not known.** The water gate cannot be seen from the usual camera (it faces the bay, away from it): only
with the camera turned or from the boat. No warehouse but fifteen opens; none has a name or a tenant; the night guard,
the patrol and the "lamp over the side door" are the jobs' to stage. The boat does not rock with the waves beyond a
small bob, has no wake, and nobody steers it. Seen only in pictures on the software renderer
(`.assets-try/previews/wh-*`); nobody has watched the boat move or walked the quay by hand.

## 33. The clock and the weather as rules (2026-11-27)

docs/gta-plan.md §4.7: the hour and the sky (§24) were only seen and heard; now each has one small consequence that
says itself in a sentence. Pure rules in `core/town/skyRules.ts` (tested in `skyRules.test.ts`); every number is a
guess until somebody plays it.

1. **Wet roads are slippery.** `rideGrip(wet)` (from `sunPath.ts wetAt`): a vehicle the learner rides turns slower (up
   to 0.45 × the turn rate) and takes longer to stop when let go (up to +0.6 s); walking is never affected. The engine
   gives it to the sim twice a second (`TownSim.setGrip`, used in `move` only while riding: `engine/grip.test.ts` rides
   a sim dry and soaked). Westbay's traffic cruises slower (`trafficPace`, down to 0.75 ×, `TrafficCtx.pace`, read
   every two seconds through `skyNow.ts wetSoon`). The cars the jobs drive for the learner are the job engine's and
   are not changed.
2. **Rain drowns voices.** One rule for everything overheard: above half rain a talk overheard is heard a step worse
   (`muffle`; the jobs' `overhearClarity` now calls it, same behaviour as M0), and a bench's overheard talk ("Ngồi xuống
   nghe", town and Westbay) is said at 0.6 of its volume (`overheardVolume`, `scenes/ListenPanel.tsx`). Nothing is ever
   mixed over a voice.
3. **A storm breaks the radio up.** In a storm (storm ≥ 0.35, the lightning's threshold) Bay FM's live bulletin loses a
   word or two of its FILLER lines only (the greeting and ident, the leads into the news, the events and the advert,
   the sign-off: `radio.ts isRadioFiller`), said in pieces with a 0.7 s silence where the signal dropped, as the jobs'
   `broken` lines are (`staticCut`, `staticPieces`). The time check, the sky, the forecast, the news, the events and the
   advert are never cut, so every question is still answered by what was heard (tested over 120 bulletins). The police
   scanner loses only the call sign at the start of a call ("All units,", "Unit twelve,"): a silence, then the rest; the
   street, the heading, the vehicle, the top and the place stay (`scannerStatic`, `streets/scannerVoice.ts`). The
   written segments and the call-in show are not broken (their questions could rest on any word).
4. **Opening hours** (`data/city/hours.ts`, by the game's clock): the night market (Mei, Sol) 17:00–02:00, the offices
   (Priya 08–19, Vivian 09–19, Colin 08–19), the library (Finch 09–21), the fish stall (Hal 05–15). Shut: the person goes
   inside, out of sight (`city/hours3d.ts`, a stage extra through `addExtra` that renews the sim's `goInside` every
   1.5 s for 5 s, so they come back out a moment after opening; paused while a job is on or a sheet is open, the job's
   staging decides then), a CLOSED board stands at the door; clicking them says "Mei đang đóng cửa. Mở lúc 17:00.";
   a quest card to them says "Đang đóng cửa · mở lúc 17:00" (`city/hoursQuest.ts`). No place is shut more than sixteen
   game hours (32 real minutes, tested); the admin sandbox has no hours; a job's own cards and staging ignore them.
5. **Waiting for an hour: "Ngủ tới tối / tới sáng" (built 2026-11-27).** The one way into the game's time is
   `core/town/gameClock.ts gameNow(real)`: the real time plus THIS machine's offset, set by a sleep in the hideout
   (`HideoutPanel.tsx`: "Ngủ tới tối" by day, to 18:00; "Ngủ tới sáng" in the evening and the night, to 06:00; a dip to
   dark, then the learner wakes; at any time, as often as the learner likes (owner 2026-12-19, it had been once a real
   hour); the heat goes too). The part of the offset that comes back is a part of a game day (whole days beyond it,
   from sleeps back to back or one from before dawn to the next morning, are skipped for good: `Shift.skip`),
   never negative, stored per browser (`KEYS.gameClock`, in DEVICE_LOCAL_KEYS: never synced, never in a backup), and
   ends by itself (`rejoinAt`) at the first moment, at least two game hours after the sleep, when the shared clock and
   the moved one show the same light (both night, or both day, the gold within a hair), so the jump back is not seen as
   a change of light: sleeping to the evening by day gives the evening and the night (about ten game hours). Two sleeps
   in a row go on from the clock as it shows. A small line under the buttons says the truth: "Giờ trong game trên máy
   này đang đi trước các máy khác, tới khoảng HH:MM thì khớp lại."
   - **The gate** sits in the clock everybody reads: `sky.ts gameMinutes / gameHour / clockLabel` and skyAt's hour call
     `gameNow` (the pure arithmetic moved to `clockMath.ts`, which `gameClock.ts` uses without importing `sky.ts`). So
     the light, the sun and the moon, the HUD, the town's day and night, Westbay's opening hours, the jobs'
     appointments (`job.ts` reads `gameMinutes`: no line there changed) and Bay FM's time follow it. The phone's
     call-back deadlines are kept as game times (`phone.ts callbackDeadline`, `canCallBack`, `goneUntil`;
     `phoneStore.ts offerHeld`), so a sleep past "Gọi lại trước 04:00" makes the call late, as the clock says (tested). Bay FM's forecast is worked out on the clock
     as shown and never looks past the moment it comes back (`radio.ts forecastAt`, `whenSaid`), so every time it names
     is what the learner will see then (tested over forty sleeps in `gameClock.test.ts`).
   - **What does not move:** the weather (its stretches keep the real time on every machine: a sleep never dodges the
     rain), the traffic lights (a function of the real clock, for smoothness), the residents' daily life (the real
     clock, as before), and everything counted per REAL day or that pays: the daily tasks and allowances, a chapter a
     day, a date a day, xu a day (`progress.ts townDay` of the real time), the office's word of the game day
     (`office.ts gameDayOf`, raw time: sleeping must not bring the next word sooner), Bay FM's paid edition id and the
     hideout's rest of the hour (real time: the jump back could otherwise lock it for hours). Tested.
   - Admin: `debugSky(hour, sky, wet)` still holds any hour for a picture, on top of all this.
   - **Talks and being away** (`gameClock.ts holdGameClock / releaseGameClock`): away from the town (or with the app
     shut, or the machine asleep: no beat for `SEEN_GAP_MS`) the game's time stands still; while a conversation or an episode is open it runs at HALF speed (`TALK_HELD`;
     owner 2026-12-14: "lúc nghe thì thời gian trôi chậm lại một nửa"; it stood still from 2026-12-13). Tested in
     `gameClockHold.test.ts`. A sleep's moved clock lasts as much longer as the clock stood still since (`Shift.held`,
     read with `liveShift`), so leaving the town does not undo it. Two tabs share one hold: each save counts up to its
     own time and the other tab goes on from it, and a tab outside the town writes nothing while one in the town beats,
     so the time played in one is never taken back by the other (`gameClockPages.test.ts`).
6. **The HUD** (`SkyChip.tsx`): after the hour, the rules in force in a word or two ("Đường trơn", "Mưa át tiếng",
   "Radio rè"; `rulesNow`), what each does in the pill's title. No new pill. The pill is hidden under 560 px, so a phone
   does not show the words.

Dev: `window.__town3d.debugSky(21, 'storm', 1)` now also holds the sky for the rules (`skyNow.ts holdSky`): the HUD's
words, the radio's static, the slippery roads and the traffic follow the held sky.

**Not known.** Nobody has driven a wet road by hand (the feel of the slide is a guess), heard a broken bulletin or a
muffled bench (the headless browser is mute), waited at a shut stall, or slept and watched the clock come back (the
two game hours before it may rejoin are a guess). Seen in pictures only
(`.assets-try/previews/rules-*`, `hours-*`).

## 34. Assets after the office, and what opens a big job: fame and deposits (2026-11-27)

docs/gta-plan.md §4.4 ("Sau đó: xưởng xe, một sạp ở Market Street, bảo trợ một chương trình trên Bay FM. Tài sản không
phải máy in tiền: quản lý gọi báo việc bằng lời, nghe sót thì lỗ.") and §5 "Mở khóa" ("Mở bằng tiếng tăm và tiền góp
vốn, ví dụ phải có 300 xu đặt cọc cho Kho 15").

**Assets** (`core/town/assets.ts`, pure, tested; IO `core/town/assetsStore.ts`; panel `features/town/assets/`). Three
store items of the town (ids in town-progress `bought`, their cost counted by `economy.spentTotal`, kind `'asset'`): no new
stored or synced key. Each has a manager of Westbay in the browser's voice, who gives a spoken report once a GAME day (as
Tess's word, §30; at most `ASSET_REPORTS_A_DAY` = 2 a real day an asset), with two things to hear, a different kind each:

| Asset | Cost | Takings / game day | Manager | What is heard |
|---|---|---|---|---|
| `asset-stall`, the spice stall on Market Street | 900 | 6 | Amira | how many jars ("seventy" / "seventeen") and the price of one ("three dollars thirty" / "thirteen") |
| `asset-workshop`, the car repair workshop | 1,500 | 8 | Theo | the plate letter by letter (B / D / P / T / V, M / N, F / S) and the bill in dollars |
| `asset-sponsor`, a Bay FM programme sponsored | 2,000 | 7 | Kit | the programme (Night Owls / Night Calls / Light Owls …) and the time ("quarter to" / "quarter past") |

A report is made from the game day (stable on every machine; `assetReport`), its words from `data/city/assetReports.ts`
(the meanings are `vi`: class meaning). Sound first ("Nghe … báo cáo", one more listen), then two questions of three
options, then the words, "Nghe lại" and "Rõ từng từ". Both right keeps the takings; each one wrong loses `ASSET_LOSS` (30%)
of them, never all. A report heard is `as-<stall|workshop|sponsor>-<game day>` in the day's `heard`, its xu in `earned`.
Tests check each report says its right answers (the jars and price in words, the plate's letters and digits, the
programme and the "quarter to / past" of the time) over 300 game days.

Where: once Rico's office is open (`cs-bigdeal-6`), a "Tài sản" button beside Amira, Theo or Kit (the panel opened on
theirs), ONE quest card (a report waiting: walk to its manager; nothing owned: "Mua tài sản ở Westbay" at Amira; owned
and nothing waits: none), and "Tài sản" in the list without 3D. One primary button: the report of the asset the panel was
opened for. On the air: `assetsStore.sponsorLine()` returns what Marcus reads once the sponsorship is bought ("This hour of
Bay FM comes to you with the help of Rico's cars …", `null` before); the radio's bulletin calls it (the radio's files are
the gta-radio session's; not wired at the time of writing).

**Fame** (`core/town/fame.ts`, pure, tested). Never stored: counted from what is kept, and nothing in it goes down, so a job
once opened never shuts again. Each job done by its best grade (clean 3, messy 2, broken 1), 1 for every 8 dispatch calls
met (town-ear `met` ids `dc-<n>`), 2 an asset owned, 1 an office upgrade. Shown in ONE place: the Westbay phone panel
("Tiếng tăm": the number, where it comes from, "Điểm trò chơi, không phải thước đo trình độ", what each waiting job needs,
how it is counted in a closed `details`).

**Deposits and needs.** `JobDoc.needs?: { fame?, deposit? }` (`core/town/jobDoc.ts`; `wellFormed` checks a fame is a
whole number above 0, a deposit is `JOB_DEPOSITS[id]`, and a job in `JOB_DEPOSITS` asks for it). As written:

| Job | Fame | Deposit | Why |
|---|---|---|---|
| "Cửa nước" (`job-water`) | | 150 | Captain Odile lends the ferry's launch against a deposit |
| "Kho 15" (`job-warehouse`) | 20 | 300 | the plan's own example |
| "Phát sóng trực tiếp" (`job-live`) | 30 | | the finale asks for a name in the city first |

The fame numbers live in `fame.ts JOB_FAME` and follow one rule (2026-11-27; they were 24 and 40): **a weak listener is
never shut out.** A learner who played only the story and whose every job ended broken has 17 at Kho 15 and 23 at the
finale, so the gates ask them for 3, then 7 in all (never more than `FAME_ASK_MAX` 8): a few jobs played again for a
better grade, a side chain, the dispatch office or an asset. A learner who ends "messy" on average passes on the story
alone. `data/city/jobs/jobs.test.ts` checks both against the real chain, and that the jobs beside the story open by then
cover the ask even when they end broken too.

A job of the chain that is next but still needs something does not ring; its quest card says what is missing ("Cần tiếng
tăm 24 · Cần đặt cọc 300 xu") and opens the phone, where the deposit is paid ("Đặt cọc 300 xu", a ghost button: the call
back stays the one primary). A deposit is a store item `deposit-<job id>` (kind `'deposit'`); the first time the job is
done it comes back as xu earned (all, or two thirds when the job ended broken: `DEPOSIT_KEPT_BROKEN`), never on a replay
(`assetsStore.returnDeposit`, called in `useCityJob` finish before the run is written as done; the debrief says "Tiền đặt cọc
trả lại"). A job done before is never shut by its needs; the admin sandbox ignores them. Known: two browsers finishing the
same job for the first time before they sync would each get the deposit back once (the earned xu are per browser).

**Economy** (`economyModel.ts`, §31): the assets are a source (`assets`: the reports, 1.5 minutes, the expected pay at `p`)
and a sink bought after the hideout, interleaved with the office's upgrades by price. The pinned properties hold (lots,
hideout, the upgrades not all bought by the 20-minute learner in 60 days, no source above 40%); new ones: an asset pays
itself back in no less than 60 real days of two reports heard right, a misheard report loses part never all, the
40-minute learner buys an asset in 60 days and the 10-minute learner none, a deposit comes back (part of it when broken)
and is smaller than the hideout. Deposits are not in the simulation (they come back).

**Every number is a guess** (costs, takings, the loss, the fame values, 20 / 30, the deposits). Seen in pictures only
(`.assets-try/previews/assets-*`: the panel at 375 px Vietnamese and English and at 1400 px, the phone panel with fame and
a deposit at 375 and 1400 px, the button beside Amira); the deposit paid and given back checked in the page by calling the
store. Nobody has heard a report (the headless browser is mute) or played it by hand or over days; the managers' lines were
written by a model and read by nobody.

## 35. The old and the children in Quaternius bodies (2026-11-28)

The owner, on the VRoid people (§23): an old person was a young woman with grey hair, a child a grown-up made small;
"tham khảo model của game này xem, thấy vẽ ông già trẻ con này nọ khá tốt này", pointing at his own game Giang Hồ, whose
people are Quaternius' base characters with an outfit and loose hair, tinted, moved by the Universal Animation Library.

**Who** (`data/townQuat.ts quatFor`, tested): with the people look 'anime', everybody OLD or OLDER (their face in
`data/townVrm.ts`: Grace's own entry, `FACES`, or grey hair in the look: Grace, Mei, Mrs Okafor, Dr Osei, Professor
Adeyemi, Frank, Hal, Mr Finch, Mr Whitlock, Captain Odile, Mrs Delaney, Kemp, and any grey-haired passer-by) and every
CHILD (a look under 0.9: the passers-by's children, the learner's own) wears a Quaternius body; young grown-ups stay
VRoid. The colours are the look's (the ones the drawn portraits were matched to): top (a white coat makes it white),
trousers, skin, hair; the table says what a look cannot (Grace's bun, Mei's and Mrs Okafor's buns, Odile's long hair
under her cap, Mrs Delaney's short hair). A man's kit or a woman's by the canon, then the look; a beard where the face
or the look has one; glasses, a bun and a cap are built in code on the head bone. Heights are the avatars' (`vrmFor`
`tall`: old 0.94, older 0.98, a schoolchild 0.63 of a grown-up), so an old person stands beside a VRoid one at the same
scale; a child's head bone is 1.2.

**The files** (`scripts/quat-pack.mjs`, run by hand): `public/models/people-quat-m.glb` 1,042 kB and
`people-quat-f.glb` 1,451 kB (one file a kit: the two skeletons share their bones' names, which one file would
rename), loaded only when the first old person or child comes near (a chunk of its own with `chars/quatBody.ts`, outside
the town's). Each kit is the Peasant outfit's skeleton with its four pieces (top, sleeves and hands, trousers, boots), the
base character's head only (the triangles on the head and the neck bones: the rest is under the clothes), a woman's
hands (the outfit's are painted in the cloth's picture), eyes, brows, and loose hair (a man: parted, a beard; a woman:
buns, long, parted moved to her head). Pictures as they are (JPEG, 5 a kit); cloth and hair greyed in the browser once
and tinted per person; the boots in the trousers' colour, darker (they read as trousers and shoes). The Ranger outfit
is left out. Source and licence: Quaternius "Universal Base Characters" and "Modular Character Outfits" (CC0, public
domain), the copies the owner's game Giang Hồ ships (`.assets-try/quaternius-gh/chars`, outside git, read as data only).

**Motion** (`chars/quatBody.ts`, the same surface as `vrmBody.ts wearVrm`; hooked in `chars/vrmPeople.ts` in a few
lines, a Quaternius body put at the front of the loading queue): the clips of `public/anim/people.glb` play on these
very bones (no retargeting): idle; walk under 1.1 tiles a second, jog, sprint from 2.4 (an old body walks up to 1.7 and
never sprints, its clips 0.82–0.92 slower); seated, the sit clip with the hips on the seat; faded over 0.2 s; each clip
sped to the ground speed within 0.8–1.5×. The back, the neck and the head lose that skeleton's own forward bend (about 25° through the spine, 24° at the head; the jog's twist is clamped; the pelvis may lean at most 0.12 rad past its rest). On top: an old body's stoop (0.06 rad over the back for 'old', 0.03 for
'older', the head a little down), the code pose's arms while waving, talking or holding (`Animator.armsBusy`), the head's
turn toward whoever speaks, the umbrella in the right hand (the canopy over the head: seen in Westbay's rain), what is
held (cup, can, rod in the right hand, a book before the chest). Three's mixer writes a bone only when its mixed value
changed, so what is added is taken off before each mix (it had piled up: a body drifting off its place).

**After the first look (2026-11-28, main session on `quat-grace.png`: still a costume, a corset band, black trousers
and boots, a wide stance).** Cloth keeps only a little of its picture's light and dark (the top 18 %, the rest 35 %:
the laced band now only a faint shape in the top's own colour); the trousers are the look's colour (Grace lavender);
the boots are coloured per vertex on a copy of their geometry, the shaft in the trousers' colour and the foot below
13 cm in the shoes', so they read as trousers and shoes; standing, the thighs are turned 0.07 rad inward (the clips'
mannequin stands wide); an old body's shoulder joints are brought in along the collarbone (0.84 old, 0.9 older).
Still the Peasant cut: the band's shape, puffed sleeves and cuffs at the shins show close up. `chars/quatBody.ts` is in
the `vrm` chunk (`vite.config.ts`), loaded with the avatars.

**Admin sheet** `#/duyet-k7q2m9x4?quat` (also in the deployed app): each of the twelve old people and two children:
the drawn portrait, the body from the front and the side, eight moments of a walking step.

**Not good yet, said plainly.** There is ONE outfit, Peasant, medieval: a woman's top has a laced corset band, a man's
a laced tunic, both over tall boots; tinted they read as a blouse or a shirt and trousers from the usual camera, but
close up (the admin sheet) they are a costume, not a cardigan, a suit or a white coat; Hal's and Mei's aprons are not
drawn. A child is the grown-up body at 0.63 with a larger head, not a child's build (Quaternius' base characters have no
child). Faces are the base character's two faces (a man's, a woman's), the age only in the hair, the beard, the stoop
and the slower step. What would help, to be fetched only with the owner's yes: Quaternius' CC0 "Modular Character
Outfits" packs beyond Peasant and Ranger as Giang Hồ ships them (to look at on quaternius.com / its itch.io page; none
fetched), or a modern casual outfit pack of the same base characters if one exists. Seen in pictures only
(`.assets-try/previews/quat-*.png`: the sheet, Grace beside the player, a child passer-by, Hal and Mr Whitlock under
umbrellas in Westbay); on the software renderer the VRoid files load so slowly that the pictures of the child and Hal
were taken after dressing them by calling `wearQuat` directly (the same function); nobody has watched one move on a
real screen, on a phone, sitting on a bench, waving or fishing.

**Children back in VRoid, in a child's build (2026-12-05; owner: "con nít của game này nhìn ghê quá, như người lớn thu
nhỏ").** This kit has no child: the grown-up body at 0.63 with a 1.2 head and a grown-up's face read as a small adult
(`.assets-try/previews/child-before-sheet.png`). `quatFor` returns null for a look under 0.9 (`KIDS_IN_QUAT` false), so a
child wears the tintable VRoid base of `vrmFor` (round, big-eyed faces) and `chars/vrmBody.ts kidBuild` gives it a
child's build before anything is measured (`KID_BUILD`, raw and normalized bones alike, uniform scales so nothing
shears): legs 0.68 / toddler 0.57, arms 0.86 / 0.78, the upper chest 0.9 / 0.86 (narrower shoulders), the neck 0.7 /
0.55, the head 1.3 / 1.55; the limbs pushed out from their bones' lines by 1.3 / 1.45 and the trunk by 1.1 / 1.16 at
rest (`fill`, on the body's own vertices: a uniform scale had left a grown-up's slim limbs), a woman's sample's bust
flattened, the hips lowered so the feet stand on the ground; then the whole is scaled to the child's height (0.63 and
0.49 of a grown-up, as before). Measured on base-f-bob: the sample's head is already half its trunk, its legs nearly
two trunks; a six-year-old's legs are about 1.1 trunks and the head a fifth of the height, a two-year-old's one trunk
and a quarter (pictures: about 1/4.7 and 1/4.3). A child walks: its gait is reckoned against a grown-up's height (at
the player's everyday pace it had run), with steps 1.3 / 1.45 × as quick (at most 4.4 a second) and 0.85 / 0.75 as
long. Portraits follow (`portrait.ts` dresses through `avatarOf`). Admin sheets `?kids` and `?kids=big` (a grown-up with
a child and a toddler, front and half turned, faces, walking); the acts of two `?hug=3` / `?hug=4` work as before.
Pictures `child-after4-big.png`, `child-after2-sheet.png`, `child-hug3.png`, `child-hug4.png`. Not good yet: a boy
wears a man's sample's face (a young man's, smaller), a girl the women's lashes; the clothes are the bases' (a
cardigan, a shirt and tie); seen in pictures only.

## 36. Nhà riêng: the learner's own house in the town (2026-11-29)

Owner: "làm nhà riêng cho người chơi luôn đi". The rules, the store and the panel (this section); the lot, the house and
its room in 3D are the subsection the 3D side adds below.

- **Where, what it costs.** A lot on the residential lane a few steps past Mia's (`data/townHomeSite.ts HOME_SITE`), a
  FOR SALE board on it until bought; clicking the lot, the board or the house (`thing:myhome`) or "Nhà của bạn" in the
  HUD menu opens the panel (activity `home`, `features/town/home/HomePanel.tsx`). The house is 600 xu; eleven things for
  it 40–200 xu each (`data/townHome.ts HOME_ITEMS`: bed, dining table, sofa, wardrobe, radio, tape player; rug, plant,
  lamp, bookshelf, picture). Every price is a guess. The wedding photo (while married) and a small bed per child come
  by themselves.
- **No key of its own.** The house and its things are store items of the town (`core/town/economy.ts townItem` kind
  `'home'`, town-progress `bought`), so they are on every machine and merged as `bought` always was. The day's guest is
  `home-guest-<place id>` in the day's set `heard`. Rules `core/town/home.ts` (pure), IO `core/town/homeStore.ts`,
  tests `core/town/home.test.ts`.
- **What the things do: all things the town already has, no clip added.** Bed: "Ngủ tới tối / tới sáng" (the hideout's,
  now `hideout/useGameSleep.ts`, shared). Wardrobe: the town's Tủ đồ. Radio: Bay FM (`scenes/ListenPanel` with the
  café radio's focus, so its turn and daily allowance are the café radio's). Tape player: "Nghe lại băng" for the
  town's `talk:` cards (episodes, married life), the hideout's tape generalised (`hideout/tape.ts` resolves story and
  drama lines too; `hideoutStore.talkTape(now, keep)`; one line `hideout/TapeItem.tsx` for both), heard first, words
  after, nothing scored. Sofa or table: "Mời khách", one resident a day from 3 hearts (never the spouse), who walks into
  the room (the episodes' visitor mechanism) and tells one of their street talks there (docs/town.md §14): paid as that
  day's street meeting (the same +10 once a day, never twice); the learner stays in the house after. Table: married
  life's daily talk and the children's play in the house (`romance/LovePanel` inside the panel: nothing staged
  elsewhere). The learner stands by the thing used (`stage.standInRoom`, marks `three/interiors/recipes/homeLayout.ts
  HOME_USE`).
- **The family at home** (`core/town/home.ts atHome`): a spouse of the town in the room in the game's evening and night
  (18:00–7:00, a guess), at work by day as before; a Westbay spouse on the evening of their Saturday down (docs/marriage-
  plan.md §19); nobody while living apart or after a divorce; the children unless it is the other parent's day. The
  wedding anniversary is kept at home when there is one (`RomanceFacts.homeOwned`: the stage takes the two into the
  house). Without a house everything is as before; the house locks nothing.
- **Found:** "Nhà bán" / "Nhà của bạn" on the big map, and on the minimap a little house (never a dot) in a rose nothing else there uses (`map/mapArtData.ts homeMarkColors`): pale with a rose outline while for sale, filled rose with a white rim once bought, then kept on the rim when further than the minimap shows; upright like the minimap (pictures `.assets-try/previews/home-minimap-*.png`: for sale and bought at night, bought by day); the first time the learner has 600 xu, "Nhà của bạn" opens in
  "Chơi" with its "Mới mở" card (§10b; until 2026-12-10 a toast said it once a browser, `townUi.homeHint`, a field now
  only kept so an old value still parses). Admin: a fresh sandbox owns the house and every thing.
- **Economy** (`core/town/economyModel.ts HOME_SINK`): modelled as the last thing bought, so every earlier property holds;
  the house is 6.6 days of the 20-minute learner's earnings, the house and everything in it 17. A learner who buys it as
  soon as the town has what it needs gets the hideout later (31 days after the town's needs instead of 7–16, measured).
- **QA of 2026-11-29 (docs/bugs-qa-2026-11-29.md), fixed:** NEW-H2, a spouse of the town not home yet when the learner
  comes in by day waits unseen at the room's visitor mark (`core/town/home.ts roomCast`); when the game's hour reaches the
  evening (the panel reads it every 15 s) or after "Ngủ tới tối", they walk in through the room's open side (the
  episodes' visitor mechanism, `roomFollow` 'walk-in'), no dip; with a guest holding that mark, the room is entered again
  with the spouse at the host's (a dip). The anniversary while already in by day brings them the same way. NEW-H3, a
  Westbay spouse's name (not their id) in the panel. NEW-M1, the near button's "Gia đình" and the children walking behind
  the player read the book (`isFamily`, `kidsOut`: after a divorce the children follow on the learner's days, their hair
  from the parent of their own union), not the version-1 `court`; NEW-M3, their ages turn with the day (the page re-reads
  its day every minute). NEW-M2 is a decision, not a bug: somebody only dated may be asked round as a guest (any of them),
  never the spouse or the one engaged to (`guestsWelcome`, tested).
- **Not done / not seen:** nobody has played it by hand; the guest walking in, the family in
  the room and the sleep's dip were seen only in pictures on the software renderer, or not at all (see the report of
  the day).

### The lot, the house and the room in 3D (2026-11-29)

- **The lot** (`data/townHomeSite.ts`, the contract with the rules): 2 × 2 tiles at (30, 46), at the foot of the
  residential lane where the path to the meadow leaves it, about five tiles from Mia's; the door on the +x face at
  (32, 46), the learner's spot on the path at (33, 46). A first choice beside the boarding house was moved: from the
  town's camera a copse in front of it hid the house. `data/townHomeSite.test.ts`: on grass nothing else uses (no
  place, prop, tree, decoration, project, street furniture, door, resident's spot, life spot, walk point, district
  arrival), the door walkable on the +x face, a walk from the plaza reaching the door with the lot for sale and with the
  house, and no body fitting inside the lot.
- **Outside: two "projects"**, the same road as Westbay's hideout (`engine/extraDecor.ts EXTRA_DECOR`, `engine/sim.ts
  PROJECT_HALF`, `three/scene/props3d.ts registerProjects`): `myhome-sale` = grass behind a low white picket fence,
  pegs and an orange string where the house will stand, wildflowers, a red FOR SALE board on two posts by the path;
  `myhome-home` = a cottage unlike the thirteen: butter walls in a dark timber frame, a brick-red gable with a dormer,
  a chimney, a shallow porch on two posts over a green glass door with a lamp, shuttered windows (lit at night like
  every window), a blue mailbox and pots by the front. Model `features/town/home/home3d.ts`, registered by an import in
  `scene/engine3d.ts`. Both solid as drawn: one box 1.72 × 1.72 inside the lot (`HOME_HALF`), the porch kept shallow
  so the door's tile stays free; `three/scene/colliders.test.ts` builds them (it imports the model) and finds the drawn
  footprint within the collider's tolerance. Clicked as `thing:myhome` (`data/townWorld.ts WORLD_THINGS`: stood at the
  door tile, its box the lot), which the page opens as activity `home`.
- **The room** `myhome` (an own room like the hideout: `interiors/rooms.ts OWN_ROOMS`; not `home`, Grace's room id):
  `buildInterior('myhome', { owned, married, kids })`, a place's standard room (5.4 × 4.2, 1.7 high) with warm
  wallpaper over a wainscot, plank floor, two windows with pink curtains, the green front door on the back wall's right,
  a ceiling lamp and a clock: an empty house still looks like a room. Each thing bought stands where
  `recipes/homeLayout.ts HOME_PLACES` says (pure numbers): the double bed in the back-left corner (a red blanket once
  married), wardrobe, bookshelf, radio on a cabinet, tape player with a rack of cassettes on another, all along the back
  wall; the sofa facing the camera with the floor lamp at its end and the rug before it; the dining table with four
  chairs on the right; a plant; a landscape on the left wall. Without buying: the wedding photo (gold frame, the two in
  white and dark under flowers) while married, and a small bed with side rails for each child, up to three, along the
  left wall. `interiors/homeRoom.test.ts`: every HOME_ITEMS id has a place, only the things owned are built, three beds
  at most, nothing overlaps, finite geometry in under 20 meshes, everybody and every use mark clear of the furniture,
  both talk shots show the learner and the spouse whole.
- **Who stands where** (the room's anchors, so `enterOwnRoom` places them as in any room): the learner on the rug
  (guest), the spouse across from them (host), a guest by the table (visitor, who can walk in later through the
  episodes' `visitorIn`), the children before their beds (the three extras, `more`). `more` must always be given
  (`[]` without children), or the room fills its extras with passers-by. Marks by each thing used: `HOME_USE` (by the
  bed, the wardrobe, the radio, the tape player standing; the sofa's middle seat and a chair at the table sitting).
- **Engine, small additions**: `enterOwnRoom(…, cast.home)` (stage.ts, engine3d.ts: the room is kept per furnishing, so
  a new thing, a child or the wedding rebuilds it), `TownStageHandle.standInRoom(who, anchor)` → `RoomStage.placeAt`
  (somebody in the room put at another anchor at once, turned, seated on a seat).
- **Admin sheet** `#/duyet-k7q2m9x4?myhome` (`features/admin/HomePreview.tsx`, dev only): the lot for sale by day, the
  house by day and at night, the room empty, fully furnished, and furnished with a wife and two children (code-built
  bodies), the whole room from its open corner.
- **Seen in pictures only** (software renderer, `.assets-try/previews/home-*.png`): the admin sheet; the lot for sale
  and the house in the town by day and at night, 1600 × 900, and the house at 390 × 844; the room entered in the town
  with Emma as the spouse, by day and at night, and the learner put by the radio (`standInRoom`). Measured there with
  the room open: 95 draw calls, 0.20 M triangles. Nobody has walked to it or into it by hand, watched the guest walk in,
  or looked on a real GPU or phone; the children inside the house were seen only on the admin sheet.


### Arranging the house: things, walls and floor (2026-11-30)

Owner: "cho TỰ TRANG TRÍ: tự xếp đồ trong phòng và đổi màu tường, sàn".

- **The kept value, a key of its own** (the one exception to "No key of its own" above): `town-home`
  (`core/town/homeLook.ts`: `{ version, changedAt, wall, floor, place }`, `place` by thing id = `{ x, z, r, away? }`,
  only the things moved). Replaced as a whole, so the newer `changedAt` wins (`core/syncMerge.ts mergeHome`, laws in
  `syncMerge.props.test.ts`); two machines' arrangements are never mixed piece by piece. No value = the room as built
  (`homeLayout.ts HOME_PLACES`), so a learner who had the house sees nothing change. IO `core/town/homeLookStore.ts`
  (`useTownHome`, follows this tab, other tabs and sync).
- **Rules, pure** (`features/town/home/homeArrange.ts`, tests `homeArrange.test.ts`): every thing is a piece with a
  box (a quarter turn swaps its sides); a wall thing (the picture, the wedding photo) slides along its wall only. A
  place is good when the piece is wholly inside the room, overlaps nothing (the rug lies under things), keeps off the
  door's zone and, on a wall, off the windows, and the room still has a way (a 0.1 grid, a body of 0.16) from the door
  to every mark of a thing used and to the learner's spot. `arrange(owned, married, kids, look)` puts the kept places
  first, then every other thing at its first place if free, else the nearest free one (rings of half steps, any turn),
  else in the store (`away`): a thing bought later, a child's bed, the wedding photo. The marks of `HOME_USE` move and
  turn with their thing (`uses`), the people's spots (learner, spouse, guest, children) go to the nearest free floor
  the door reaches (`people`). The test walks 25 random series of moves (only good ones kept, as the panel does) and
  finds every mark and spot on free, reached floor and nothing overlapping.
- **Walls and floors** (`data/townHome.ts HOME_WALLS` six, `HOME_FLOORS` four: light wood, dark wood, tiles, carpet):
  the first of each is the house's own; each other one 30 xu (`FINISH_COST`), bought once as a store item of the town
  (`bought`, through `homeItem`, so `economy.townItem` and `buyHomeItem` take them as they take the furniture), then
  chosen in the panel at no cost.
- **The panel** (`features/town/home/HomeDecor.tsx`, from the house's panel: "Sắp xếp đồ", "Tường và sàn"):
  pick a thing from the list, from a small 2D plan of the room (SVG: door, windows, every thing; tap a thing to pick
  it, tap the floor to move the picked one there) or by clicking it in the 3D room (`pickInHome`: the things' middles
  projected by the room camera, the nearest within 80 px); then four arrows (half a step, 0.25), "Xoay", "Đặt ở đây"
  (the screen's one primary button, off while the place is not good, with one line saying why), "Cất vào kho",
  "Thôi"; keys arrows / R / Enter / Esc. A thing in the store has "Lấy ra" (its first place, else the nearest free
  one); "Về mặc định" forgets every place and keeps the wall and the floor. The plan is also the way to arrange
  without the 3D town.
- **3D** (`interiors/recipes/myhome.ts`): each thing is built at its first place and moved as a whole (its blocks,
  seats with their heading, lamps, halos, steam); the room's shell takes the wall's colours (paper, wainscot,
  stripes) and the floor's kind (planks, tiles, carpet). The picked thing stands where it would go with a plate under
  it (a band on the wall for a wall thing): green, or a faint red where it cannot go. Since 2026-12-05 every thing
  is a part of the room with meshes of its own (`interiors/build.ts Room.part`, `RoomSet.parts`): a thing moved or
  turned (every arrow press) is moved in place with its footprint, seats, lamp, glow and steam, the marks are two
  unit boxes scaled to it, and the people and shots are worked out again (`recipes/myhome.ts placeHome`,
  `RoomStage.refit`); the room is built again (cached by `homeRoomKey`: wall, floor, married, children, which
  things stand in it) and swapped without a dip only when a thing is added or put away or the wall or floor changes
  (`engine3d.refreshHome`). A full room is about 26 meshes, not under 20. Admin sheet `?myhome`: "Đã xếp lại" (sage walls, tiles, bed turned along the
  left wall, sofa at the back, plant away) and "Đang dời: chỗ không hợp lệ".
  `homeArrange.ts` is built into the `town-rooms` chunk (`vite.config.ts`): the room reads it, and in the TownRoute
  chunk it made the two import each other (caught by `npm run smoke`).
- **Simplified:** the thing in a bad place is not tinted red, only the plate under it; the 3D click picks by the
  things' middles (a wall thing is easier from the list or the plan); no drag in 3D (the plan takes a tap); the
  furniture is not walked round by the people in the room (they are put on their spots).
- **Seen in pictures only** (software renderer, `.assets-try/previews/home-arrange-*.png`, `home-finish-375-en.png`):
  the admin cells; the room in the town at 1400 × 900 with the table picked over the sofa (red plate, the reason, the
  plan); the panel at 375 px in Vietnamese and the walls in English (no horizontal scroll). Not tried by hand: a real
  mouse or touch on the plan and in the room, the keys in the town, a phone.

### 36b. Led in by the hand (2026-12-16)

Owner: "nắm tay người yêu dắt vào nhà thì drama cãi nhau", the two quarrel, "vì nghi ngờ có ý đồ xấu".

- Standing at the door of the owned house shows "Vào nhà" (E); before, only a click on the house went in.
- Hand in hand with the partner, they come in too (`HomeHooks.led`, `HomeCast.together`): a wife or husband counts as
  home, even by day; somebody dated or engaged stands at the guest's mark. It does not use the day's one guest.
- The first time somebody only DATED is led in, the two have it out (`home/HomeQuarrel.tsx`, the scene
  `DramaPack.home.quarrel`, the rule `homeQuarrelStep` in core/town/romance.ts). Lily first, the ten others
  of the town since 2026-12-16, each in their own manner (the comment above `quarrelHome` in each pack says which);
  somebody from Westbay just comes in.
- `DramaScene.lost` names the answers that send them home; a question misheard does not. Pushing or laughing it off is
  always a wrong answer.
- Walked out: no date, no hug and no invitation until it is mended (`homeAngerOf`): the rest of that day they need
  time, the next day the cold scene, then the apology. The book keeps `quarrel` / `cold` / `apology` with `o: 'home'`;
  married life's own quarrels ignore it. Texting knows what happened (features/chat/context.ts).
- Lily's lines have their clips; the ten others' (about 18 each) are in the clip list and not made yet: the browser
  voice says them.

### 36c. Golden hearts: past the tenth (2026-12-16)

Owner: "10 tim là max à", then "làm tiếp sau 10 tim".

- Points go on to 2000 (`FRIEND_MAX_POINTS`): each 100 past the tenth heart turns one of the ten red hearts gold
  (`goldOf`, `FriendView.gold`), in the same row, no second one. Nothing decays by time; what took points before (a
  disliked gift, a quarrel) still does. `heartsOf` stays 0..10, so every rule that asks for hearts is as it was. Points
  already counted above 1000 (episodes, re-listens) show as gold at once, with no celebration.
- **3 golden hearts, they drop in** (`GOLD_VISIT`, `home.visitorToday`): town residents only, one a day in turns, nobody
  two days running; never the one who lives in the house nor somebody still upset or cross for any reason (`moodNow().decline`; the
  same person asked round says no, and the day's guest is not spent). A toast says so once a day on a
  browser (`townUi.visitTold`); in the house they walk in a moment after the learner, bring a present (never one that
  gives their own tastes away; its price is covered, so the xu do not move) and sit down to one of their street talks.
  Apart from the day's guest asked round: both may come. Without the house nobody comes.
- **6 golden hearts, "kiểu người nhà"** (`GOLD_CLOSE_TALK`, `TownTurn.once`): quick and street talks with them say each
  line once, at full speed even when Tốc độ đọc is slower; no replay, no "Chậm", no typed line before the answer (all
  of it back after), and `ONCE_BONUS` (+1 xu) for each line understood. Where the browser does not let a page speak by
  itself, "Nghe" is there for that one listen. Episodes are as before.
- Westbay's people turn gold too, but neither drop in nor have these talks.
- Fixed with it: a guest asked round while the learner was in the house was heard but not in the room (the stage refused
  the room a second time): `enterOwnRoom` now goes into the house again with its new people.
- 10 golden hearts bring nothing yet (an episode of their own was proposed, not written).

## 37. Chơi lại thị trấn từ đầu (2026-12-10)

Owner: "clear data game … để tao chơi lại, nhớ clear game chứ đừng clear tiến trình học đấy". Cài đặt → Dữ liệu →
"Chơi lại thị trấn từ đầu" (`core/town/gameReset.ts`, the button's confirm says what goes and what stays):

- **Cleared, with a reset marker per key** (account sync pushes the empty game; other machines drop their older copy,
  `mergeData` `dropPreReset`): town-progress, town-cases, town-cafe, town-city, town-shifts, town-jobs, town-home,
  town-hideout, town-life, town-cg, chat-threads, chat-memory. Fish, farm, eggs, wardrobe, garage, achievements,
  friendship and the episodes all live inside town-progress; courtship and marriage inside town-life.
- **Cleared on this browser** (device-local): game-clock, game-hold (the day starts at 1 again; `forgetGameClock` drops
  the copy in memory, or the reload would write it back), town-spot, town-heat, town-phone, and in town-ui only the
  game's memory (Play-menu unlocks and tour, welcome, greetings said, ride, house hint): sound, greetings on/off,
  avatars and voices stay. Another machine clears its own once at its next start after it has the marker
  (`applyGameResetHere` in `main.tsx`, device-local `game-reset-seen`).
- **Kept**: review-cards (talk / job / dispatch / `write:` cards), writing-notes, stats, history, listening log,
  lessons, checkups, dictation, settings, AI config, and **town-ear** (Báo cáo's "Nghe trong game": a measurement; its
  `met` keeps a job or call heard before from counting as a first listen again). Fame counts only the calls met since
  the last game reset (`metSince`), so it starts at 0 with the rest.
- **Lost of learning**: town-progress `lines` also told Chép chính tả that a sentence was answered in the town before
  (`metInTown`). The town stopped saying dictation sentences on 2026-12-05, so only sentences answered there before then
  and never done in dictation can now count as a first listen in dictation.
- A full "Xóa dữ liệu" or a restore after a game reset makes that game reset void (`gameResetAt` needs it newer than
  `all`).

## 38. Hitches, the perf walk and the people's share of "Đồ họa" (2026-12-10)

Owner: the town "lâu lâu lag". This was measured first, then fixed, then tied to "Đồ họa".

**The walk** (`scripts/town-perf.mjs`; `node scripts/town-perf.mjs --build --label <name>`, about 5 minutes):
- **The build.** It builds the app with `VITE_TOWN_PROBE=1` into `dist-probe/`. That flag opens `window.__town3d` and
  `?r=soft` in a built app, as they are in dev; a normal build has neither.
- **The run.** It serves the build itself and opens headless Edge over CDP, with admin on. Then it walks
  60 s through the town and 60 s through Westbay:
  - idle;
  - walking to a far resident;
  - the arrow keys, turning and running;
  - a talk panel opened and closed;
  - a room entered and left;
  - a ride mounted, ridden and left;
  - a second far walk.
- **What it records:**
  - the CPU time of each frame's parts: sim, people, town update, render submission, overlay, sky;
  - long tasks, and the long-animation-frame scripts behind each;
  - GC events (CDP tracing) and how fast the heap grows;
  - `renderer.info`: draw calls and triangles;
  - every program compiled after the town showed, with the material and object it was made for;
  - React commits per second;
  - every file fetched during the walk.
- **Options:**
  - `--alloc` replaces tracing with a heap sampling profile (the two hang if run together);
  - `--tier low|medium|high|ultra` sets "Đồ họa" before the page loads. By default the walk holds the detail so that runs compare;
    `--adaptive` lets Tự động move during the walk;
  - `--src <checkout> --dist <folder>` measures another checkout (the "before" below).
- **Output.** `.perf/<label>-<walk>.json` and a printed summary.

**Limits.** This machine has no graphics card. Everything runs on the Basic Render Driver (WARP) at 5–8 frames a
second, so nearly every frame is a long task and GPU time means nothing. Read the CPU parts, compiles, GC, allocation,
draw calls and frames over 250 ms instead. Other sessions were loading the machine during the runs. The walk picks its
targets from where people happen to be, so two runs differ, Westbay most.

**What caused the hitches.** These come from the walk on the code before this section, in the town and in Westbay.
- **Shaders compiled in the middle of a frame** (the main cause):
  - 74 programs were compiled during the town walk, 59 of them inside frames over 100 ms;
  - entering a room compiled 15 programs in one 1.86 s frame: MToon and the town's materials under the room's lights;
  - mounting a ride compiled 12 in a 2.65 s frame;
  - every avatar dressed near the learner compiled its own.
- **Avatars being dressed.** A "people" frame took 80–125 ms whenever one was dressed. One town walk fetched 22 VRM
  files.
- **Garbage.** GC ran 60–83 times a minute, 8–18 of those runs over 5 ms. In the heap sample of a 15 s walk, about 60%
  of what was allocated came from `SkinnedMesh.computeBoundingSphere` / `computeBoundingBox`. three CPU-skins every
  vertex of a skinned mesh whose bounds are unset, and it did so once for each avatar dressed. `Box3.setFromObject` then
  measured each dress again. Next came the minimap, which redrew its canvas on every frame: about 26 MB in 15 s.
- **Not causes:**
  - React made about 2 commits a second (about 54 components each) in every run;
  - the sim took about 2 ms a frame;
  - the code-built portraits and rooms (`buildBody`, `buildInterior`) are small;
  - a 500 ms `new AudioContext` for the first sound came from headless Edge.

**Fixes:**
- **Rooms.** `enterRoom` compiles the room's programs in the background (`compileAsync` with
  KHR_parallel_shader_compile, which Edge has). The fade stays dark until they are ready, for at most 1.5 s
  (`DipFade.waitFor`); the wait does not count towards the stuck reset. While the screen is fully dark and the room is
  still compiling, the room is not drawn.
- **Avatars.** `vrmPeople` compiles a newly worn avatar's programs before showing it (`setAvatarWarmUp` →
  `engine3d.warmAvatar`). The compile runs through `compileAsync` against the scene the avatar stands in, room or town,
  and waits 2 s at most. The stand-in body stays visible until then.
- **Bounds.** `vrmBody` gives each skinned mesh a rest-pose bounding sphere: a copy of its geometry's sphere, with the
  radius ×1.5 to allow for posing. The rest box is cached per file, kid build and head size (`restBox`). Neither one
  runs the CPU skinning any more.
- **Minimap.** It redraws at most every 66 ms unless something changed (`MINI_EVERY_MS`).
- **Far people move less often.**
  - The nearest people are posed every frame. The others are posed every 2nd or 3rd frame, with the time they missed.
  - Far people's spring bones are held, and reset when they come near.
  - Only the nearest people cast shadows.
  - How many count as nearest comes from the tier.
- **Avatar counts stay as they were.** The tier does not lower them (`vrmPeople` NEAR / MAX). A measured case: Westbay
  with 14 avatars instead of 22 went from 227 to 388 draw calls, because the code-built bodies that replace them cost
  more to draw.

**Before → after.** Same walk, full detail on both (`--tier high`).

| walk | CPU frame avg / p95 / max (ms) | frames over 250 ms /min | programs mid-walk (in frames >100 ms) | GC /min (>5 ms) | draw calls avg | React /s |
|---|---|---|---|---|---|---|
| town before | 38.9 / 87 / 1989 | 14.9 | 74 (59) | 83 (18) | 156 | 1.8 |
| town after | 31.5 / 78 / 630 | 6.9 | 40 (19) | 65 (21) | 187 | 1.9 |
| Westbay before | 60.0 / 130 / 867 | 11.8 | 21 (5) | 61 (8) | 369 | 2.3 |
| Westbay after | 39.2 / 86 / 785 | 6.6 | 17 (4) | 39 (8) | 238 | 1.8 |

An earlier "after" run of the same code (before the warm-up left the download queue) gave Westbay a 1880 ms frame, 5 shadow programs on the arrow keys: the walks differ. "Programs mid-walk" also counts the programs now compiled in the background, in frames of 2–5 ms.

**On the new Westbay** (AFK City towers and grade, main d66f7047). The same walk at Cao ran on origin/main itself and on
this branch after the merge; both ran alone on the machine.

| walk | CPU frame avg / p95 / max (ms) | frames over 250 ms /min | programs mid-walk (in frames >100 ms) | GC /min (>5 ms) | draw calls avg |
|---|---|---|---|---|---|
| town, main | 32.5 / 68 / 1405 | 8.7 | 39 (24) | 82 (12) | 170 |
| town, this branch | 36.2 / 73 / 636 | 11.8 | 41 (11) | 66 (15) | 196 |
| Westbay, main | 49.6 / 99 / 754 | 7.9 | 19 (6) | 75 (16) | 320 |
| Westbay, this branch | 39.7 / 68 / 664 | 5.9 | 19 (3) | 57 (7) | 314 |
| town, this branch, Thấp | 22.7 / 52 / 449 | 3.0 | 27 (8) | 77 (15) | 93 |
| Westbay, this branch, Thấp | 34.4 / 73 / 473 | 4.0 | 26 (7) | 94 (25) | 141 |

**What these show:**
- Compiles inside slow frames are halved, and the town's worst frame went from 1.4 s to 0.64 s.
- On the town walk the count of frames over 250 ms did not improve this time (8.7 → 11.8). Two runs of one build
  differ by about that much (see the first table), so read it as unchanged.

**What is left:**
- **Shadow-pass depth programs.** In Westbay, most of the compiles still landing in slow frames are the shadow map's
  depth programs. One is needed the first time a kind of body, ride or object casts a shadow, and three's `compile` /
  `compileAsync` never make them. Westbay's worst frame (1880 ms) was 5 of these, on the arrow keys.
- **Some of the town's own materials under a room's lights.** They compile when the room is first drawn, once the
  1.5 s cap has passed.

**Each tier on the same walk** (the first tier, see below; detail held; Vừa and Thấp measured before the warm-up left the download queue):

| walk, tier | CPU frame avg (ms) | frames over 250 ms /min | programs mid-walk (in frames >100 ms) | draw calls avg | triangles avg |
|---|---|---|---|---|---|
| town Cao | 31.5 | 6.9 | 40 (19) | 187 | 667k |
| town Vừa | 27.0 | 10.9 | 41 (20) | 196 | 699k |
| town Thấp | 26.7 | 5.0 | 26 (1) | 98 | 423k |
| Westbay Cao | 39.2 | 6.6 | 17 (4) | 238 | 1572k |
| Westbay Vừa | 59.0 | 10.7 | 11 (10) | 391 | 1833k |
| Westbay Thấp | 37.9 | 6.8 | 14 (1) | 167 | 898k |

Thấp halves the draw calls and nearly ends the compiles in slow frames: without shadows there are no depth programs to
make. Vừa measured no better than Cao here. Its pixel-ratio cap does nothing on this 1× headless screen, and its
smaller shadow map costs the GPU, which this machine does not have. Its slow-frame compiles are again shadow depth
programs, for people who start casting as they come near. The walks also went different ways: Westbay Vừa passed
more of the city (1.8 M triangles). Pictures at each tier (town-shot on the software renderer, 960×600, the square
at night): Cao shows sharp shadows, Vừa softer ones, Thấp none. The people and buildings are otherwise the same.

**The people's share of "Đồ họa".** The tier built first (commit 5c737a03, "Chi tiết đồ hoạ") was dropped when main
gained "Đồ họa" (`core/town/graphics.ts`, 076261c0), which is the one graphics setting. Its levels already set the
pixel ratio, the shadows and their size, edge smoothing, the grade, the trees and the sea. What this section adds hangs
on the same levels (`three/detail.ts motionFor`):

| | people casting a shadow | posed every frame | others posed every | spring bones |
|---|---|---|---|---|
| Thấp | — (no shadows) | 3 nearest | 3rd frame | off |
| Vừa | 8 nearest | 6 nearest | 2nd frame | on |
| Cao | all | 12 nearest | 2nd frame | on |
| Rất cao | all | all | every frame | on |

- **Always posed every frame, at every level:** the learner, whoever they talk to, whoever is speaking, and anyone shown
  in a panel.
- **Slow frames:** when the engine's step down (`setQuality`) reaches "no shadows", the people take Thấp's share too.
- **Not tied to the level:** the fog and the draw distance. The town's fog already hides its edge, and in a town this
  small a shorter draw distance would make buildings pop in.
- **Not tied to the level either:** how many people wear an avatar, as measured above.

The per-tier numbers above come from that first tier (Thấp had no shadows, Vừa 1024, Cao 2048). They were measured on
Westbay before its AFK City towers.

**Not measured:** what a level does on a real GPU, and so how smooth the town is on a real laptop or phone. Everything
here ran on the software renderer; only the CPU side and the draw calls are measured numbers.

**Heat on a phone (2026-12-17).** Owner: "mobile chơi một lúc là bị nóng máy, chơi này nhẹ chứ có phải game aaa đâu".
What heats a phone is drawing every screen frame (120 a second on many phones), not one slow frame, and the step down
above fires only on slow frames: a phone that holds 60 heats quietly forever. So every level now carries a frame cap
(`graphics.ts flagsFor(level, device)`): on a phone Thấp / Vừa draw 30 frames a second, Cao / Rất cao 60; on a desktop
every level draws 60 and Rất cao as many as the screen shows. The slow/fast marks of the step down follow the cap
(`engine3d measure`), so a capped device is never read as slow and stepped down. While a panel is over the town on a
view 720 px or narrower (the panel covers the stage there) it draws about 10 frames a second instead of 30
(`PAUSED_NARROW_MS`). The renderer asks a phone for the browser's default GPU profile, not 'high-performance'
(`powerPreference`). The sim runs on the time passed, so the game's pace is the same under any cap. Not measured on a
real phone (none here): the caps are arithmetic, the heat itself was not. The same pass turned the phone's log depth
buffer off (`engine3d`: log depth writes gl_FragDepth, which costs a phone GPU its early-Z; the stage's 0.5–300 range
fits a plain 24-bit buffer, checked shot-for-shot) and gave a phone the cheap tower facade at Thấp / Vừa
(`facadeLite`). Entering a room, the textures are now sent to the GPU while the stage is dark (`uploadTextures`, two a
frame; also run for every avatar put on), and drawing the room into one pixel a group at a time was tried and measured
WORSE (every one-pixel render drew the shadow pass again). Round 3 (2026-12-19): after the textures, the room is
drawn ONCE into one pixel while the stage is still dark (`hiddenDraw`, inside the promise `fade.waitFor` holds for),
which compiles the shadow pass's depth programs that `compileAsync` never makes — the whole first-entry stall now
sits behind the fade (the dark may last up to its 1.5 s cap longer on a cold GPU cache), and a warm driver cache
makes it free (measured 0 ms on the RTX 3060's second cold boot: ANGLE's disk cache is system-wide). One single
render = one shadow pass, which is why this works where the per-group version failed. Westbay's steady cost is draw
calls (230–340 a frame at Cao). Measured 2026-12-19: the towers are already merged (~80 triangles each), so they are
not it; and a face LOD (hiding a far avatar's brows, lashes and eye pieces, ~6 calls each) was built, measured to save
nothing, and taken out again — the engine draws people only within its reach (about 7 tiles in Westbay's view), and
the few drawn are the fullMotion nearest, so the band such a LOD trims is empty. What actually holds the 230–340 is
not attributed yet: a scene census that respects ancestor visibility still counts ~1100 draw units against ~265 real
calls (frustum culling), so per-category attribution needs the renderer's own counts per pass, not a traverse. Open.

## 39. No old body beside the avatars (2026-12-11)

Owner: "lâu lâu còn model cũ, anime3d lẫn lộn nữa?" With Anime 3D chosen, some people were still drawn in the body
built in code among the VRoid avatars. Every path that drew it:

| case | before | now |
|---|---|---|
| Far from the view's middle (past 18 tiles) but still inside what is drawn: a wide or zoomed-out view, Westbay's cinema camera | drawn in the code body | `setAvatarReach`: avatars are put on as far out as people are drawn, plus 3 tiles. People just outside the view are dressed too, so they walk in already dressed (engine3d `place`, the off-screen branch). |
| Over the avatar budget (22 at once) | code body | not drawn; the budget follows "Đồ họa": Thấp 16, Vừa 22, Cao 28, Rất cao 36 (`three/detail.ts`) |
| Taken off for somebody nearer | code body | not drawn (`bare`) |
| A car's driver past about 10 tiles (driver distances counted ×1.7 against the walkers' budget) | code body at the wheel | the drivers have a budget of their own (Thấp 4, Vừa 8, Cao 12, Rất cao 16), and count as nearer than they are (×0.6: a car comes into view fast), so a driver is dressed out to about 30 tiles, before their car is seen. A parked driver keeps their avatar for the next drive and is the first to give it up (`parkAvatar`; taking it off at every park dressed the same drivers again and again). Past the budget a driver still sits in the code body: never an empty car (QA BUG-01). |
| A resident's own VRoid file failing | code body for good after 3 tries | the retries load the tintable base in their colours (`data/townVrm.ts vrmBaseFor`); the code body shows only while it waits for a retry, and for good only when no file loads at all (offline) |
| A portrait on screen while its avatar's picture is made | the code-built face, then the avatar's | an empty picture, then the avatar's (`portrait.ts renderPortrait`); the code face only where no avatar can be drawn |

Cases that were already right, checked again:
- **Loading.** Somebody whose avatar is on its way is not drawn (§23), and the town's card waits for the first avatars.
  Since §38 the avatar's shaders are also compiled before it shows.
- **Rooms.** `roomStage` dresses its people with `dressInVrm` (kept), and they are not drawn until dressed.
- **Kids.** They are VRoid again (`KIDS_IN_QUAT = false`, 2026-12-05).
- **No mapped avatar.** Nobody is without one: `vrmFor` gives everyone a file, their own or a tinted base. That covers
  Westbay's extras, passers-by, drivers and room extras.
- **The wedding's code-built clothes.** `classicWeddingPieces` dresses only code bodies, which the anime look no longer
  draws.

**A style call left to the owner: the old on Quaternius bodies (§35).** They are a different kit next to the VRoids: a
low-poly 3D look with simple faces and no anime eyes. They are not the old code body, but in a crowd they can read as
"a different model". Two ways forward:
- **(a)** Put them on the VRoid elder bases (`f-elder`, `m-elder-jacket`, `m-elder-shirt`: the grey-haired bases `vrmBaseFor` already picks)
  with `ELDER_TALL`. That is one switch in `data/townQuat.ts`, like `KIDS_IN_QUAT`.
- **(b)** Keep them as they are.

Not changed here.

**Seen.** town-shot pictures on the software renderer, at Cao, game time 13:20, of the busiest spot. Each count is
every character the scene draws:
- **The town square:** 6 avatars (1 Quaternius), no old body.
- **Westbay, near:** 15 avatars (2 Quaternius), no walker in the old body.
- **Westbay, zoomed out** (people drawn out to 19 tiles): 18 avatars (3 Quaternius), no walker in the old body.
- **Drivers:** 5–6 drivers still sat in the old body, all 35–79 tiles from the middle of the view, out of sight.

Not seen: motion (a person walking into view while their file is still loading on a slow line shows up late, not in
the old body), a real GPU, a phone.

## 40. The 3D town on a machine without a graphics card (2026-12-11)

Owner: his work machine has only "Microsoft Basic Render Driver" (WARP, the CPU draws; edge://gpu: WebGL "Software only"),
and afkcity.com plays there: "làm đi". Until now `webglAvailable()` refused such a machine on purpose.

**Opt in, not refuse** (`core/town/soft3d.ts`, `features/town/softMode.ts` / `softStage.tsx`, `three/webgl.ts`).
- `webglSupport()` is `'gpu'` (a context that is not software, even with `failIfMajorPerformanceCaveat`), `'software'`
  (WebGL 2 only through WARP / SwiftShader / llvmpipe, by the renderer's name, `isSoftwareGpu`) or `'none'`.
- `stageModeFor(support, optedIn)`: gpu → the stage as always; none → the list as always; software → the list with one
  offer, "Vẫn thử vẽ 3D", until it is chosen, then the stage. Tested (`soft3d.test.ts`).
- The choice is device-local (`KEYS.soft3d`, never synced nor in a backup; "Xóa dữ liệu" clears it). Ways back to the list:
  Cài đặt → Thị trấn ("Vẽ 3D bằng CPU", under "Đồ họa", only on such a machine), the stage's settings popover
  ("Quay lại dạng danh sách"), and the notice below.
- Dev / probe builds: `?r=soft` still draws on a software renderer as if chosen; `?r=flat` forces the list (dev).

**A software level: `min` ("Tối thiểu")** in `core/town/graphics.ts`. Not a sixth choice (no second setting): "Tự động" on a
software renderer resolves to it whatever the cores and memory say (`levelForDevice`); a level chosen by hand is kept.
It sits below Thấp rather than making Thấp lighter: Thấp is right for a weak integrated GPU, and the CPU draws ~4× less
per pixel at half the resolution, so the two need different numbers.
- render scale 0.5 (the browser scales it up), no shadows, no AA, no grade, 30% of the trees, no sea landmarks;
- `frameCap` 30: `engine3d.ts frame` skips a screen frame when the last one was under 1/30 s ago;
- people (`three/detail.ts`): 8 avatars and 2 drivers, the 2 nearest posed every frame, the rest every 4th (their
  expressions and gaze are in the same update, so they are throttled with it), no spring bones, no shadows;
- Westbay's towers: `facadeLite` (a `Shared.facadeLite` uniform in `materials.ts addFacade`: each face its windows'
  average shade and share lit, as the far form already does; a uniform, so switching it compiles nothing);
- the slow-frame steps do nothing below it (`steps()` is empty at pixel ratio 0.5).

**Honest feedback** (`softStage.tsx SoftFpsCheck`, mounted by `TownStage3D softCheck` only when a software renderer draws).
2 s after the stage shows, the engine's frames are counted for 10 s (not while the tab is hidden). The result is kept per
place (`soft3d.fps.town / city`, the last run, with the level), logged (`console.info "[town] software renderer: …"`),
and under 12 fps one quiet notice appears with "Xem dạng danh sách" and a close. Nothing switches by itself.

**Measured** (`node scripts/town-fps.mjs --label <x>`: headless Edge, ANGLE on Direct3D 11, which here reports "Microsoft
Basic Render Driver (0x0000008C)": the owner's adapter, not SwiftShader; 1280×720; 8 s settle, 12 s counted; the engine
left as it plays). Frames a second at the spot, before → after: town square 15.2 → 25.0, busy market street 14.4 → 26.6,
Westbay's office downtown 10.4 → 14.3. The town showed after 15 s / Westbay after 54 s before; 10 s / 19 s after
(fewer people and trees to make). Numbers of a CPU renderer in a headless window: a real office laptop with other work
running will differ; motion and sound were not felt by anyone.

## 41. Westbay dense: no lawns, painted streets, a far city (2026-12-11)

Owner, next to AFK City: Westbay looked sparse and small (big bare lawns, a wall of mountains round it like a valley town, flat dark streets, plain box blocks). Four changes, Westbay only (the town's map is unchanged):

- **Density** (`data/cityWorld.ts fillers`): every free tile gets a block, packed edge to edge, footprints 1×1 … 5×4, no grass ring; ~630 blocks (130 before). Heights by zone (a low heart, a mid-rise ring, a skyline at the north / west edges) and capped near a street on the north / west so a block never hides the street behind it (`storeyCap`). Parks (`isPark`) keep their trees. The footprints never touch a place, a door, a spot, a furniture tile, the quay lane or the hideout lot, and a flood fill (`safe`) keeps every stand point reachable. Tests: `data/cityDensity.test.ts`, colliders "the city".
- **Block model** (`three/scene/midrise.ts`, `towers.ts Facades.tri/prism`): a shop floor, punched or curtain floors, a band and cornice, a parapet, and roof clutter (stair hut, AC boxes, water tank on legs, aerial), merged by 12×12 chunks like the towers (`props3d.ts buildBlockChunk`). The ground under a block is pavement.
- **Streets** (`three/scene/streetPaint.ts`, drawn by `terrain.ts`): a sidewalk and a dark gutter along every street edge that has land beside it (corners turned), a double yellow line and white lane edges down every two-lane street, a zebra on the approach to every junction. Flat quads at most 0.016 over the ground (a walker's shoe).
- **Avenues** (`TownWorld.avenues`, `CITY_AVENUES`: Station Avenue, Market Street, Arts Street, College Road; `core/town/avenueSpots.ts`, `three/scene/avenues3d.ts`): a small street tree every 3 tiles (the two sides staggered; through the same `buildTrees`, so the "Đồ họa" tree share thins them) and a lamp every 6, alternating sides, arm over the street. None near a junction, a door or anything on the map. The lamps burn at night (`layout.ts lamps`). They block like a map tree (`core/town/colliders.ts avenueColliders`: `avenue-tree:i` round, `avenue-lamp:i` a 0.06 post; none on a way people walk, tested: no street closes, a way from the bus to everybody remains, keys stop only at something drawn). Their canopies are small (scale 0.4–0.6) so a follow camera at street level is not filled by one.
- **The far city** (`RangeShape.city`, `range.ts cityGround`, `three/scene/farCity.ts`, `farCity3d.ts`): the mountain range of the city's north and west sides is now flat ground out to `CITY_REACH` 112 tiles with only low hills at the horizon, and a carpet of lit-window blocks (the towers' facade shader, merged by 32-tile chunks, ~700 blocks, ~7,000 triangles) on it, tall near the island and lower with the distance. The roads through the passes run on level (the bus road: `backdrop.ts`), no block stands across them. `GfxFlags.farCityReach` (Thấp-tối thiểu 16 … Rất cao 120 tiles) says how many chunks are shown.

Not seen by a person; pictures only (software renderer, `scripts/town-shot.mjs`). Draw calls and triangles with `graphics: high` forced, cinema, hour 21 / 16.5: see the session notes.

### 41b. Heroes, night glow, cinema opening (2026-12-11)

- **Cinema opening** (`three/scene/cinemaView.ts`, `engine3d.ts setCinema`): Westbay's cinema opens from the south-east over the island's north-west part, higher and at the widest zoom (`dist` 1.5 × the map, tilt 0.42, aimed 26 tiles up), so the skyline, the heroes and the far city fill the picture; its idle turn is a slow sway about that view (not a full circle, which would turn the camera into the far city's back). The town's cinema is unchanged.
- **Hero buildings** (`three/scene/landmarks.ts` the numbers, `landmarks3d.ts` the shapes, in the backdrop): the Needle (a stepped supertall, 66 tiles, at the north-west corner outside the map), the Arena (an oval stadium under a ribbed glass dome, floodlight masts, north side), the Pillar (a TV / observation tower, pod at 41, antenna 62, west side) and the Bay Bridge (a cable-stayed bridge from the promenade out over the bay to the south, two pylons, lamps; its deck is over water only). All seen only: outside the playable map or over water, no colliders; the far city leaves their ground clear (`heroKeep`). Three meshes (windowed / plain / lit), ~11k triangles. Tests: `landmarks.test.ts`.
- **Night glow** (`GfxFlags.nightGlow`, Vừa and up): a soft halo round every lit window (`materials.ts addFacade`, `uGlowWin`: the same cell with a wider mask, a few ALU ops), a pool of light under each avenue lamp (`avenues3d.ts buildLampPools`, one additive mesh of quads), halos on the heroes' lights (`heroLights`), more lit windows on the low and mid-rise blocks and a warmer night grade (`gradeLook.ts NIGHT`).
- **Perf** (software renderer, 1400×900, pixel ratio pinned to 1, shadows off): the heroes + glow cost about +3 draw calls and +11k triangles (inside the run-to-run noise of ±1%); what the new opening view costs is the wider scene it shows. In the cinema view about 25 people are drawn (~20 meshes and ~30k triangles each ≈ half the draw calls): the next saving is to draw fewer / simpler people when the camera is far.

### 41c. Cutaway and a darker night (2026-12-11)

- **Cutaway** (`materials.ts addHoles`, `Shared.tunnel`, `engine3d.ts fadeInFront`, `CITY_CUTAWAY_R` 3.2): with denser blocks a building between the street camera and the player filled half the view. In Westbay's follow / talk camera (not the cinema, a room or the small town) every fragment of the merged chunks and instances that lies inside a 3.2-tile tunnel from the camera to the player (and to the resident in a talk) and nearer than they are is dithered out: clear in the middle, a dithered rim. It reads world positions (`vHoleW`), so it needs no per-building material and no extra draw call, and it moves smoothly as the player walks. Low things (under about 1–2 tiles above the person's ground: lamp posts, vans, benches) give way less. The old screen-space hole stays (it is what the town uses). Pictures: `before-*` / `after-*` in the session notes.
- **Night windows** (`materials.ts addFacade`): walls and unlit glass take the night's dark (`fcDark`), lit windows are about 35–55 % (flats fill in through the evening to about half, offices light up early and empty late to about a third, crowns and shop fronts more), warm saturated amber / yellow with one in eight a cooler white; the far city and the heroes use the same shader. The `nightGlow` halo comes only from lit windows.

### 41d. Planned, not packed; mountains behind (2026-12-11)

Owner: "nhà cao tầng nhiều nhìn rối quá … thưa ra, đừng sát nhau, biết quy hoạch không", "xe cộ cảnh vật thì lại không sửa", and of the far city nobody can reach: "thà làm núi/biển nhìn còn đẹp hơn".

- **Fillers (data/cityWorld.ts)**: a lot stays open with a chance of 30 / 40 / 50 % by zone (downtown ring, inner ring, heart); a lane of open ground round every block (`gapOk`); heights 5–9 / 3–7 / 2–4 storeys. Towers (18+) are landmarks: the hand-placed four plus a rare filler one, never within 12 (inner ring 14) tiles of another; the other hand-placed blocks are mid-rise. Open ground gets small trees (half of it), and about 25 lots by the streets get a parked car (scenery kind `parked`, two tiles, one merged mesh per 24-tile square: features/town/city/parkedCars3d.ts; its collider is the taxi's).
- **Street life**: trees and lamps on eight avenues (the four main ones and Station Road, Bay Road, East Road, Quay Street); traffic 10 → 16 cars (`TRAFFIC_CARS`; each has a driver, so each costs about a person).
- **Far sides (range.ts, farCity.ts, backdrop.ts)**: the far city is a fringe only, `FAR_FRINGE` 28 tiles, low (≤ 12 tiles high), a third of its cells left as lawn; behind it meadow, then pine-clad mountains (peaks to ~17, `CITY_HILLS_FROM` 22) and the sea again from `CITY_SEA_FROM` 92. The bus road runs through them to `CITY_ROAD_END` 88. More pines for the city's mountains (1500).
- Not seen by a person; software renderer only.

### 41e. Round 4: next to AFK City's pictures (2026-12-11)

Judged against `westbay-ref/afk-*.jpg` (compare-*.png beside them).

- **Facades** (materials.ts addFacade): windows 2.4 per bay and 2.5 rows per storey (a sixth of the old area), glass nearer the wall's colour by day, a thin spandrel line under each storey, the grid fading to a smooth tint with distance (fcFar), far off the night lights are patches (4 × 2 windows) rather than an average.
- **Palette**: six warm walls (sand, tan, brick, warm grey, cream, dark glass) in towers.ts, midrise.ts, farCity3d.ts and the supertalls' colours in towerShapes.ts; dark warm roofs.
- **Night**: a quarter of the windows lit, in rooms of three by two and floors, more low down; pale warm cream (crown bands cream / amber, a rare cool one); walls much darker (0.32); the sky and the air blue-grey (CITY_NIGHT_PAL, NIGHT_BLUE in world3d.ts), not lilac.
- **Day air**: gradeLook DAY lower contrast and saturation, warm highlights; sandy haze, denser (CITY_HAZE 0.42, fog ends at 0.42 r); a paler sky (CITY_DAY_PAL).
- **Heights**: mostly 2–6 storeys, one business district north-east (9–15), the landmarks as before; far fringe 8 tiles at most.
- **Camera**: the cinema is a 21° lens (CITY_CINEMA_FOV) from further back, over the city's middle.
- **Streets**: sidewalks 0.3 wide (was 0.2), paler.

## 42. Chia tay: a break-up is a scene (2026-12-17)

Owner, 2026-12-17: approved the full dialogue of a real break-up scene for each of the 11 town partners (Emma, Mia, Sarah, Kim, Lily, Zoe, Leo, Ben, Sam, Tom, Daniel). The approved texts are `docs/drafts/breakup-<name>-draft.md` and `breakup-overview.md`; the code uses them word for word (English and Vietnamese). Before, "Chia tay" was one `window.confirm` and a `broke-up` event.

- **Where.** Data: `src/data/romance/breakup/bu-<place>.ts` (generated once from the drafts; the drafts stay the source for the words), shape in `types.ts`, `BREAKUP_PACKS` / `breakupPackOf` in `index.ts`. Rules: `src/core/town/breakup.ts` (pure). The scene is an ordinary branching `RomanceScene` (`breakupScene(pack)`), played by `StoryChat` in `LovePanel`; nothing new in the player.
- **Flow.** "Chia tay" asks once, with the real cost ("Một tuần sau mới tỏ tình được với người khác" only when nobody else is dated; with several at once the text says there is no wait). A resident dated (`dating`) then gets the scene at their own place (`placed()`: the partner's door; their place not built yet: where the player stands, like the married-life scenes). Opening → the learner picks one of three reasons (a "không hợp", b "cãi nhau", c "có người khác"; the learner's English is the same 8 lines for all 11, only the pronouns follow who courts) → the partner reacts by reason × bond → the learner picks how to leave (kind / "I hope we can still be friends" / silently; the friends line is **not offered after c**, `breakupResult` refuses it too) → the partner's last line → end. Exceptions as drafted: after c, Emma's "Take care" answer is "...You too." (close bond) and Sam's is "Take the umbrella…" for both bonds.
- **Bond** = `BOND_LOW_FLAG` (the route's `routeBond` share under `BOND_PART` 0.4). Until now only Zoe's route set it (`suitor.endings`); the break-up reads `routeBond` for every route (`breakupBond`, `breakupMemory`; `sceneMemory` is untouched, so no other scene changes). A route with no choices made reads as close.
- **No score, no verdict.** Every option is worth 0, nothing goes to `choices` (the route's bond is not touched), no friendship points, no review note, no heart beat or blush, no CG. The title while playing is "Trò chuyện với <tên>"; the scene's own title ("Chia tay") appears only in the admin replay (the Kỷ niệm album holds CGs and the break-up has none).
- **Applied once, at the end.** `lifeStore.finishBreakUp(step, picks)` writes the `broke-up` event (`o: 'you'`, `why: 'a'|'b'|'c'`, `bond: 'low'|'high'`, `leave: 'kind'|'friends'|'quiet'`) after re-reading the step (`ready`) and the picks (a whole scene). Closing the panel or reloading midway writes nothing: the learner is still together and the step is still there. A second call (a second tab, a double click) finds no union and is refused. `LifeEvent` carries the three fields (`parseEvent`: all three or none; the event merger is unchanged: the same id is one event, two copies that differ in a detail are decided by their text, which is deterministic, so the laws hold; `syncMerge.props.test.ts` now generates them).
- **Who gets the scene.** Dating a town resident: the scene. **Engaged** partners, **Westbay** partners (no pack) and married partners (divorce) are as before: the plain confirmation and the old `broke-up` event (no reason). Dating several at once: each has its own scene; breaking up with one leaves the others; the week before somebody new counts only when nobody is left (as before).
- **The week after** (`BREAKUP_WAIT_DAYS` 7, counted from the event, only while the learner is not with them again): through the existing life greeting (`useGreeting` → `gossipStore.breakupGreetingNow`, before `lifeGreetingNow`, same sound / "Lời chào" settings and the 10-minute rate limit): the **ex** says one of 3 waiting lines for the reason (a and b share a set, c has its own), the one said the fewest times, so each meeting gives the next; the **named neighbours** (`BreakupPack.gossip.by`: a place id, their own voice) say their one line when the learner is near them, at most twice per browser, never somebody the learner is dating now. After 7 days nothing is said and the game is what it was (the way back is the old "Tỏ tình lại" / "Nói chuyện lại").
- **Nhắn tin.** No new request and no new text. The ex's first text still comes by the old rule (3–5 game days, one request, only with the page in front, nothing without an AI key). Its prompt now carries `ChatContext.breakup` (`breakupNote`): the reason, how they took it by bond, how the learner left and the English gist from the draft ("Ý") for that reason and bond; the gist only until the ex has texted since, the reason for good. A break-up made without the scene has no note.
- **Voices.** Every line is an inventory clip in its speaker's own voice: the partner's lines (`romance` group of `addRomance`, ids `<place>-breakup#i` and `bu-<place>-<reason>[-leave]#i`), the learner's 8 shared lines once per voice (Puck for the six women's partners, Callirrhoe for the five men's), and the waiting and gossip lines as `lifeGreetings` (`bu-w-…`, `bu-g-…`). 391 clips (376 + 16, one text shared); none generated yet: until then they play the browser voice like any new scene.
- **Admin.** Beside a partner the admin's "chơi lại một cảnh" list has "Chia tay (độ thân cao / thấp)", played without recording anything.
- **Tests.** `core/town/breakup.test.ts` (every partner × reason × bond × leaving reaches an end; no "friends" after c; waiting lines match the reason; gossip rules; merger), `core/town/lifeStore.breakup.test.ts` (once, midway, bond, several at once, engaged), `syncMerge.props.test.ts`.
- **Directed (owner, 2026-12-17: "làm đậm hơn đi, đổi nét mặt với kéo máy quay gần").** `data/romance/breakup/directions.ts`: for every partner line of every segment (opening, reasons a/b/c × high/low, the last lines) one word, a `FaceMood` plus `+` (the line lands: the camera eases in on the partner's face and back) or `>` (they look away); one arc per person (Kim holds it in, Ben's joke dies, Leo asks straight, Tom stammers…). `breakupScene` puts them on the lines as `mood` / `close` / `away`; `core/town/breakup.directions.test.ts`: every partner line has a face, none glad (`smiles()` and a list), the table matches the lines. The panel shows `plainFace(mood)` (no sheepish grin), the 3D face the real mood (`Portrait worldMood`); a feeling now glides in ~0.5 s (`vrmBody` FEELINGS, rate 7; blink and mouth stay quick). **Camera and bodies** (`engine3d.sceneBeat`, via `StoryChat onBeat` → `LovePanel` → `ActivityHost` → `TownPage` → stage): while the scene plays the two stand 0.62 apart and are framed from the waist up in what the panel leaves free; a `+` line eases in on the face (never while the learner chooses, never with reduced motion); they face each other with a 3/4 turn to the viewer, a `>` line turns the partner aside; no umbrellas in the scene. On a phone the sheet is shorter for a break-up (`.town-love.is-breakup`, scrolls) so the pair shows above it.
- **Not seen or heard** (only pictures on a software renderer and tests): see AGENTS.md §9. Motion, the glide and the close-up's pace were not watched.

## 43. Max's drama on Zoe's route (2026-12-17)

Owner, 2026-12-17: approved the whole of `docs/drafts/max-drama-draft.md` (kept in the repo; the English lines are word for word from its tables) and rejected an earlier gentle version ("sao thấy nhẹ nhàng quá vậy"): do not soften a line or a consequence. Max (the phone shop) is Zoe's friend; he warns the learner off her, goes cold, and, when the learner dates somebody else behind her, comes for them in the street.

- **Decisions over the draft.** S1 (street, after date 1) is a warning: his fist goes into the shutter, never a hit on the face (the real punch is S8). Max says "tôi / cậu" to the learner. Date 3 is NOT locked behind S1: with no S1 it plays at the middle thaw, and someone past date 3 with no S1 gets the catch-up S6 at the counter. S8 runs BEFORE the group scene, from one game day after the second courtship begins, does NOT write `confronted`; one the group has already had it out with gets S8-V2 (deviation: V2-A says "Three days." where the draft said "Friday.", because every day here is a game day). The date-9 change and the new canon (the shadow on the tripod, "I never had to be afraid of you") are in.
- **Where.** Rules, pure: `core/town/maxDrama.ts` (thaw, what is due when, shop, deadlines, what each scene's end writes, greetings, chat note). Scenes and every line: `data/romance/maxDrama.ts` (`MAX_*`, in `Suitor.extra` of Zoe so picks, flags, bond, clips work as for any date; `MAX_DRAMA_SCENE_IDS` lists them for the content tests, which keep the usual limits for every other scene), the rewritten dates 2, 3, 9 and `again` in `data/romance/cinema.ts`. Nothing new is stored but device-local stamps: a scene's end is a 'scene' event with its own `o` code (`max-exposed-told`, `max-a2`, `max-a2n`, `max-a2-met`, `max-a2-missed`, `max-d3-kept`, `max-d3-broke`, `zoe-left-exposed`; `other` = who {other} was) plus the `broke-up` event (`o: 'them'`) when she leaves. Every old save loads; the merger of events already exists. The thaw, who is shut to whom, deadlines and the bruise are counted from the book, never stored.
- **Thaw** (`maxThaw`): S1's way (A 3, B1 2, B2 1, C 0) + date 2's bridge (+2 / +1 / -1); 4 or more warm, 2-3 mid, 1 or less cold; no S1: mid; after S8 never warm. Cold plays `cinema-date-3-cold` (Max says nothing to the learner).
- **Time: all in GAME days** (`core/town/gameClock.gameNow`: it already STANDS STILL while the app is shut, the player is away from the town, and runs at half speed in talks). A wait runs from the moment THIS browser first saw the event (`core/town/maxClock.ts`, device-local `max-stamps`, also in `GAME_DEVICE_KEYS`; a book shared between machines is never early on a machine that had not seen it). So closing the app never costs a deadline; it is tested. "Ten o'clock" is 22:00 on the game clock (`clockMinutes`): the door scene opens at the cinema in the hour around it, and one begun in that hour counts however long it is read (`finishMaxScene` `begunGame`, 2026-12-23: the hour is about 36 real seconds, and a slow reader was told "not saved", then lost Zoe); after it, the lobby scene (the learner is not there: they hear later); the promise is made "tonight" only when at least two game hours remain (S8 then offers A2 "Tonight"), else `max-a2n` "Tomorrow night" with Max's line still true. Zoe told: three game days (`msg3` after them, quietly settled when the other one is no longer dated), no date with her meanwhile.
- **Ambush.** `features/town/romance/useMaxDrama.ts` (like `useAmbush`: free play, on foot, town only, 4 s calm, again after 5 min if run away from) asks `maxTick` every second; the page opens Zoe's page with `maxFocus(key, late, other)`; `LovePanel` begins `maxStep` (a RomanceStep of kind `max`, `host` = whose face is shown, `other`), `lifeStore.finishMaxScene` writes it all at the end (nothing before; refused when no longer due). The shop (`maxShopNow`): shut after S1 until the first serving S5 (A after date 2, B after date 3, C after date 3 and 7 game days), his cold line over his head instead of a talk, no gifts while shut (a talk or gift already in progress is never cut), S5 / S5b / S6 / S7 are played from "talk to Max".
- **{other}** is the oldest of the others dated at once (never an errand boy: in branch B they are already in the crowd and say their own group-scene lines; a Westbay person cannot be there, so they ring: narration + their lines down the phone). A name is no shipped clip's word: one clip per name (`maxOthers()`; inventory ids `<ref>~<id>`), `SceneCast.other`, `fillLine(…, other)`.
- **After S8.** Max's shop is shut 14 game days after a punch (7 when nobody was hit; the draft said "or until back with Zoe", which could shut it for good), then S5 / S5b serve once. Zoe leaving = `broke-up o:'them'` + `zoe-left-exposed`; the way back (`cinema-again-2`, heard once) opens 7 game days later with nobody else dated (the usual week of any break-up is not counted for her). A bruise on the learner's portrait for 3.5 game days after a punch, fading with the days (`bruiseStrength`; `features/town/romance/bruisePaint.ts` paints one small mark under the picture's left eye and a smaller one at the corner of the mouth onto the portrait's 2D canvas with `source-atop`, so it stays on the figure; placed from the irises of THIS picture: `three/chars/portrait.ts probeEyes` draws the avatar once more with the iris flat magenta and the hair black and finds the magenta, so it follows the head in any framing, male or female; a small round picture gets a light mark and no mouth mark, under 44 px none; the code-built body, the initial and the drawn sheets get none; no face model or texture touched), and one line from Emma / Ben / Zoe each when they meet the bruised face.
- **Stage.** `ChatLine.shot` ('punch' = the host punches and the learner is hit, 'wall' = the fist into the shutter): `ActKind` now has 'punch' / 'hit' (the engine's own one-shots), `StoryChat` → `onShot` → `TownPage.onShot`. No new pose, no blood. The scene is staged where the learner stands (`onScene({…, here: true})`; the other one in the crowd with `st.joinTalk`).
- **Chat.** Max and Zoe know what happened (`maxChatNote` → `ChatContext.drama`, docs/chat.md); a cold Max answers short and guarded.
- **Admin.** "Chơi lại một cảnh" beside Zoe has every scene and the variants of S8 (tonight, tomorrow night, Westbay other, V2); `?love=max:s8@cafe` with `?activity=love` opens a scene in the admin sandbox; the sandbox's game clock can be sped up in its time controls.
- **Voices.** Every line is an inventory clip in its own speaker's voice (Max, Zoe, Emma, Ben, Tom, Kim, Grace, the learner's); none generated, none removed. Lines of the cold days, the bruise and Zoe's deadline are life greetings (`maxGreetingLines()` → `lifeGreetings`).
- **Not seen or heard:** only pictures on a software renderer and tests; the punch's motion, sound, the staging with the crowd, the door scene standing at the real cinema door (`near` = Zoe's resident spot), and the Westbay phone variant were not watched by a person.
- **Clips this adds (none generated; counted off the inventory against `public/audio/manifest.json`, 2026-12-17):** 248 new texts: Max (Orus) 132, Zoe (Zephyr) 71, the learner's male voice (Puck) 28, Ben (Charon) 8, Emma (Aoede) 6, Tom (Umbriel) 1, Kim (Despina) 1, Grace (Gacrux) 1. 45 of the 248 are the `{other}` lines said once per possible name (9 names × 5 lines: 3 Max, 1 Zoe, 1 learner). A cheaper wording ("the other one" / "her" / "him" in those five lines) would cost 5 clips instead of 45 and make the scene fit every name; not done, the owner's lines are word for word. The sum counts only texts with no clip yet, whatever else the inventory is missing.
- **The others' reused lines (`data/romance/confront.ts` open / hurt / part) in the street scene.** They fit the crowd well for Emma, Mia, Sarah, Kim, Lily ("So this is why you stopped coming in for breakfast", "I'll be at home. Text me. Or don't."). Misfits on the phone for Westbay's people: Priya's "I left my coffee to come here" (she is not there: she is on the phone), and Tess's "The milk tells you when it's ready. So did this." reads oddly down a line; all four of them are written as if they stood in the group scene. Left as they are: new lines for them would be a decision of the owner's.

- **A shut shop is never the thing the game points at** (owner 2026-12-18: "bắt nói với Max mà ko nói đc, vậy hiện nhiệm vụ làm gì???": the guide said "Go to Max · Episode 2" while his shop was shut after S8 and he only said "Out."). One pure rule, `core/town/episodeBlock.ts episodeBlock(life, who, now, clock, decline?, distanceDays?)`: Max while `maxShopNow` is `closed` (days left from `maxDrama.maxClosedDaysLeft`: 14 / 7 after S8; null for S1's waits that end with the learner's dates), and anybody whose mood decline is 'distance' (days apart). A cold / quarrel / texts upset is NOT a block (the talk opens the making up). `blockOverview` takes the blocked resident's `episode`, `homeEpisode` and `friendEpisode` out of the overview and sets `PlaceView.blocked`, so everything built from it (`suggestedPlace`, the main button, `townQuests`, map badge, flat list, stage markers) skips them; TownPage applies it (`blockFor`, re-read every 30 s as game days pass, so it comes back on its own). The reason shows in the map card, the Sổ tay ("Tập tiếp theo": status 'blocked') and the flat list (`blockText`: "Max đang giận, chưa tiếp bạn (còn khoảng N ngày)"); when nothing else is open the guide shows a hint with that text and no target (`waitingQuest`). Tapping Max still gets only the refusal line (`maxTalkRef`). Re-listens are practice and stay open. Tests: `features/town/episodeBlock.test.ts`. Not seen in the real game.

## 44. Tâm trạng: the town lives by how people feel (2026-12-17)

One model answers how somebody feels about the learner, how strongly, why and what would change it (`core/town/mood.ts`,
`useMood` / `moodNow` in `moodStore.ts`); every effect is a rule of `core/town/moodEffects.ts`. docs/mood.md has the table. In
short:

- **Over the head** (`engine/draw/overlay.ts tagSign`, `StageState.moods`): a badge for cross and for sad, before any other marker; a
  heart or an hourglass (misses you) where nothing waits. Their resting face too when it is a bad mood (`engine/talkFace.ts
  setRestFaces`).
- **Turned away** (§42 and chat.md "Angry is angry everywhere") reads the mood; for an anger over texts or a jealousy while dating the
  sheet "Làm lành với …" (`MakeUpSheet`) opens: three English sentences, no AI, no voice. `noteSorry` ends it in the book and in the chat.
- **The counter**: less or more patience, the face, one narrated line; a glad customer tips 2 xu and is closer (once a day each).
- **Presents**, **dates**, **the day's hug**, **greetings**, **street talks**, **episodes' openings**: docs/mood.md §5.
- **Sổ tay** and **Hẹn hò & gia đình** show the mood's line with "Xin lỗi" where words mend it (`MakeUp.tsx MoodNote`).
- **Stored**: `town-mood` (synced, a union of notes): apologies in words, how presents were taken, the admin's "set". "Chơi lại thị trấn từ
  đầu" clears it.
- No new voiced line: 0 clips.

## 35b. Admin: the model viewer and the old people's body trial (2026-12-17)

- **Model viewer** `#/duyet-k7q2m9x4?model=grace` (`features/admin/ModelViewer.tsx`, also in the deployed app, a lazy chunk):
  one person of the town, Westbay or the jobs on a live stage, made by `createPerson` and dressed by `avatarOf` +
  `wearVrm` / `wearQuat` as the game does; drag to turn, wheel / pinch to zoom; clothes, hat, held thing, action, one of
  the 27 faces (the drawn portrait follows). A new outfit of the game joins by ONE entry in `viewerOutfits.ts VIEWER_CLOTHES`
  (`put` / `clear` call the character's own setters).
- **Old people's body trial** `?oldtrial=home|frank` (dev server only, `features/admin/ElderTrial.tsx`; needs `.assets-try`
  linked into the checkout): A today (Quaternius Peasant), B the VRoid elder base of before §35, C B pushed further (heavier
  face texture, belly and hips by bone scale, in that file only), D Quaternius 2019 OldClassy, E Quaternius 2022 Modular in
  modern clothes. Each from the front, ¾, the face, three moments of a walk and beside Emma at the town's camera. The game is
  unchanged. Findings: see the session's report (sheets `elder-sheet-grace.png`, `elder-sheet-frank.png`).

## 45. Chuyện riêng: the golden episodes (2026-12-17)

Ten golden hearts (2000 points, §36c) now open **one private episode per resident**, "Chuyện riêng của <tên>" (drafts: `docs/drafts/gold10-*.md`, approved 2026-12-17). It extends the episode player of §9; there is no second player.

- **Content:** `src/data/gold/<place>.ts`, written with the helpers of `build.ts` (`t` resident, `y` learner, `x` guest, `r` another resident, `pick`/`o` choice, `w` condition, `hid` hidden line, a face like `'hurt+'` = close-up / `'sad>'` = looks away). Id `<place>-gold`, lines `<place>-gold-NN`, a choice's facts `gold:<place>-c<k><a|b|c>` (these fit the synced progress shapes: **no new synced key and no new merger**; old saves load as before). `index.ts` lists them (`GOLD_EPISODES`, `goldEpisodeOf`). Not part of `TOWN_STORIES` (a place's order of episodes does not touch them).
- **Rules (`core/town/gold.ts`, `goldLines.ts`, `goldNow.ts`):** open at 2000 points, in the evening window of that person (`GoldMeta.window`, game minutes, past midnight allowed), not while they are angry at the learner (Max is asked even then), once. A story begun goes on whatever the hour. The golden key over their head is the marker `'gold'` (`sim.ts`, `overlay.ts`; mood signs win over it). The button is in the person's Sổ tay page.
- **Versions:** `goldRelation()` = friend / dating / engaged / married / ex (`rel:*` virtual facts; `rel:lover` = the three). A line's `when` (`'a'`, `'!a'`, `'a&b'`, a list = any of) decides if it is there; a learner's pick is a fact for the lines after it (an unpicked choice counts as its first option, so the whole listen plays a full story).
- **Player:** `startGoldEpisode(placeId, rel, preview)` in `store.ts` over the same run as `startTownEpisode`. Hidden lines (`hid`) show only a hint ("♪ …") until answered. Resume is derived (gist answered, first turn with no saved line): nothing new is stored. Pays +40 xu at the finish (`GOLD_FINISH_XU`), +5 first-listen gist, per line as usual; re-listens on day 7 and 21.
- **Staging:** a `beat` per line (`close` / `away`) goes to `stage.sceneBeat` as the break-up scenes do (§42); each line's `mood` is the speaker's face.
- **Admin:** `#/town?gold=<place>&rel=<friend|dating|engaged|married|ex>` (admin only) plays any of them as a preview that writes nothing (list in the admin page while the mode is on, "Chuyện riêng").
- **Voices:** the cast in its own voices from clips (`audioInventory addGold`, both modes), the learner in Puck and, on a woman's route (as a lover or ex), in Callirrhoe; guests (new people) in the browser voice (or a Westbay person's own: `StoryGuest.city`). Lines without a clip fall back to the browser voice until the clips are generated.
- **What stays in the world:** `GoldMeta.world` = words the town says afterwards (each said 3 times at most per browser, in the greeting slot: `goldGreetingNow`), and `kept` = a line in the Sổ tay page. Visible props on the 3D stage (cards, bushes) are **not** drawn yet: only the audible and written parts.

### 45b. The thirteen, what each leaves, what is not built

| Person (place, voice) | Episode, window (game minutes of the day only: the weekdays in the drafts and in `when` texts are NOT enforced) | Leaves in the world |
|---|---|---|
| Sam (station, Algenib) | "Chuyến cuối", 21:30–22:30 | greetings + gossip, `kept` note |
| Grace (home, Gacrux) | "Ấm nước đang sôi", 15:00–17:00 | greetings + gossip, `kept` note |
| Mia (friend, Leda) | "La la la", 00:10–00:50 | two greetings, cafe and shop gossip; the tape lines (3rd sentence, hissy) are hidden hints |
| Leo (square, Fenrir) | "Anh không ổn", fog, 05:50–08:00 | two greetings, board and cafe gossip |
| Kim (clinic, Despina) | "Từng chữ số", 02:55–04:00 | two greetings, home and cafe gossip |
| Sarah (office, Sulafat) | "Biên bản", 15:25–16:20 | two greetings, shop and cafe gossip |
| Tom (board, Umbriel) | "Mười phút trực tiếp", 19:45–20:15 | three greetings, cafe and shop gossip |
| Lily (park, Achernar) | "Đàn ong", 07:20–08:05 | two greetings, cafe and shop gossip |
| Daniel (school, Iapetus) | "Trang chín mươi", 21:15–22:00 | four greetings (the two umbrella sentences and two more), Mia and Ben gossip |
| Zoe (cinema, Zephyr) | "Bản dựng thô", 23:00–23:40 | two greetings, cafe gossip |
| Max (phone, Orus) | "Nhận ra bằng tai", 10:30–12:00 | two greetings, shop and board gossip |
| Emma (cafe, Aoede) | "Bàn bốn không hạt", 18:30–20:30 | two greetings, board and shop gossip |
| Ben (shop, Charon) | "Sổ nợ", 16:40–17:50 | two greetings, board and cafe gossip |

- **Visible vs audible:** nothing that stays behind is **drawn** (no hive box, no BULB jar, no card on a wall, no empty shelf): only what is said (greetings, gossip) and written (`kept` in the Sổ tay page). The props of the drafts' §6 are a later job for the stage.
- **Data that reads the learner (`core/town/goldData.ts`, given to the store by `TownPage` through `provideGoldData`):** virtual facts `zoe:max-n|w|c|h|l` (the drama's state: none / warm-or-mid / cold / hit / Zoe left), `days:some|many`, `notes:some`. Zoe's reel four and Max's opening and closing lines choose by them; with nothing known the default is `zoe:max-n`, a few days, an empty notebook. Not built: reel three's live listen (the learner's most-tried line played from its own clip, then a question) and reel five's hours card; Zoe says those lines as plain lines.
- **Ben:** a man who comes as a friend speaks in Puck; a lover or ex follows Ben's route (a woman: Callirrhoe), like every other route (the old `GoldMeta.player` is gone, 2026-12-18). Frank sells "Captain Biscuit" no. 1 (owner kept it, 2026-12-17). Changed to follow: `docs/city.md` §10 note, Hal's line in `data/city/seasonsA.ts` ("knock the whole stall over") and Frank's partner line in `data/city/outings.ts` ("Same as everybody, Ben."), with their English entries (two new clips: Hal's, Frank's). Left as a memory of before: Westbay visit `cv-shop-2` "Cái hộp không bán" (Frank: "the only thing on this stall that isn't for sale") and its two questions; it is played before the golden episode.
- **Hidden lines:** Mia's tape (16, 24), Leo's bell, Daniel's "bản của bà Pruitt", Max's three voices (two fishmongers in the browser voice, Dev in his own: the browser voice may give the answer away by its sound, a known risk of the draft), Emma's two kitchen calls (clear, only the hint is hidden).
- **Guests:** invented people speak in the browser voice and are not in the inventory; Westbay people (Bo, Jonah, Odile, Nora, Nell, Whitlock, Priya, Kit, Marcus, Dev, Colin, Frank) in their own `cityVoices` voices.
- **Clips to generate (inventory, both modes, every version of every person; nothing generated):** about 1,660 in all. By voice: Puck about 338 (the learner; Ben's ten learner lines in both modes are Puck now too), Callirrhoe 130 (the learner on a woman's route), Zephyr 148 (Zoe), Orus 122 (Max), Algenib 102 (Sam), Achernar 108 (Lily), Despina 98 (Kim), Aoede 98 (Emma), Umbriel 92 (Tom), Iapetus 84 (Daniel), Gacrux 83 (Grace), Leda 81 (Mia), Fenrir 68 (Leo), Sulafat 64 (Sarah), Charon 62 (Ben). Plus two replacement city lines (above).

### 45c. After the first review (2026-12-18): narration, listening questions, pronouns, lasting greetings, private framing

- **Narration "(kể)"** is a StoryLine with `narration: true` (`build.ts n(vi)`): Vietnamese only (English from the dictionary like every string), `text: ''`, so it is never spoken, never in the clip inventory, never counted, paid or answered. The whole listen shows it in place (`useStoryPass` waits `narrationMs`), line by line it is a card with "Tiếp" (`.town-narration`). Ids are `<place>-gold-n<k>`, so the spoken lines keep their numbers (and their clips).
- **Listening questions** are StoryLines with `ask: {options, answer, covers}` (`build.ts ask(q, options, answer, covers)`), ids `-q<k>`. The next `covers` spoken lines are played with their words hidden (`AskTurn.tsx`, `pass.playAll({only})`), then the options. The first answer is recorded and paid like an ordinary line; a wrong one replays those lines and asks again; a right one opens "Xem từng câu". They count in `needOf` (an episode cannot finish with one unanswered) and survive resume (`beginRun`). Every episode has them now: Sam and Grace as drafted; the others as in their drafts. Left out on purpose: Zoe's question 3 (dynamic: it takes the line the learner once found hard, live data, so it has no fixed options; the reels still play, the choices in them stay); Mia's question 3 is her choice 3 (the draft folds the two).
- **Pronouns.** A line shared by every relation but said by `them` / `you` gets a `vis` list (`rel:lover`, `rel:ex`) with the same line in anh / em (`build.ts loversVi`: women residents say "em" and call the learner "anh", men the other way; "bạn bè", "bạn gái" and the like are kept; lines said to somebody else (a nurse, a crowd) are listed in `GoldDef.plain` and stay tôi / bạn). `resolveLine` picks the meaning by `meaningFor`: no second clip, the English is the same. `gold.test.ts` checks every vis against the dictionary.
- **`goldRelation`**: separated counts as `ex`, not married.
- **What stays is lasting**: `goldWorldPick` first plays each new greeting up to 3 times, then keeps one of them in rotation for good, one pick in four (`GOLD_WORLD_RARE`, seeded by the second, `goldNow.ts`). The `kept` text of each episode says only what is built (changed greetings, what others say); the 3D props the drafts promised (the blue box's empty shelf, the second stool…) are NOT drawn, so no `kept` claims them.
- **Private scenes are framed alone.** `talkAt(..., {alone: true})` (TownPage when `start.gold`) takes everybody else out of the room (`Staged.more = []`) and `RoomStage` brings the learner to a conversation's distance from the host on a free spot (`bringTogether`), with a tighter shot (`TIGHT_SHOT` 0.62 of the wide shot's distance). Outdoors the beat framing of the break-up scenes is on from the first moment (`sceneBeat` before `talkAt`, also for a linked start in `TownStage3D`), and the pair is fitted to 0.8 (not 0.95) of what the panel leaves free on a narrow stage. Seen in pictures on the software renderer only (Sam at the station, Grace at home, Ben's shop, Emma's café); nobody watched the walk in.

**Second round (2026-12-18, owner: none of A–E is good, "làm 5").** `?oldtrial=home|frank|hal|okafor` (add `&only=A,F,G,H`), dev only. New options, all in `ElderTrial.tsx`, nothing in the game:
- **F** the VRoid elder base aged by moving its own vertices (`ageMesh`): every eye part (white, iris, highlight, lid line, lashes, and the blink's morph offsets) shrunk about the eye toward the upper lid (smaller, half-lidded), the face skin pushed along its normals by where it is on the face texture (longer nose, hollow cheeks, jowls), the belly and waist grown about the spine on the body AND its clothes. It is the first thing that makes the face itself read older: the eyes.
- **G** F plus a cane in the right hand (a mesh that follows the hand bone; it swings with the arm in a walk) and, for Frank only, the game's bald crown made a little larger and lighter with a ring of white hair (his portrait). 
- **H** F pushed 1.6×, a deeper stoop (extra 0.16 rad on the spine after each update). A lengthened lower face was tried and dropped (crooked glasses, the scalp no longer met the face).
- `?oldtrial=samples` draws the 14 raw VRoid samples in `.assets-try/vroid`: every one has a young anime face, none is a grown-up to start from.
Seen on the software renderer only. From the game's camera (a person ~78 px tall) the eyes cannot be read: the age there is the hair, the glasses, the cane, the stoop. Weak: Hal's beard is the game's flat grey beard mesh and his face reads young; the bald ring is rough; the dark crescent at the back of Frank's head is the face mesh's open rim.
Ready-made models found (NOTHING downloaded; owner to approve): "The Art Collector VIVERSE Avatars" (itch.io, lowtekgames, pay what you want, includes an `oldman` VRM of 1.3 MB, licence not stated); "Older Person Skin Textures for VRoid" (itch.io, ghooost: textures only, personal use, not CC0); VRoid Hub models tagged CC0 + old (to search by hand, licence per model); Quaternius "Modular Character Outfits – Fantasy" (CC0, medieval only).

**§35c. The old are VRoid elders aged in the browser, with a cane (2026-12-18; owner on the trial sheet: "Lấy G").** The Quaternius kit of §35 is no longer worn by anybody (`data/townQuat.ts OLD_IN_QUAT` false; `quatFor` is null for everyone, the files and `quatBody.ts` stay). The old and the older (`VrmFace.age`) wear the VRoid elder bases (`vrmFor`): `chars/vrmAge.ts ageBody(scene, k)` moves the avatar's own vertices once, when the file is worn (k 1 for 'old', 0.6 for 'older', times `VrmFace.weight`, Hal 1.5): every eye part shrunk toward the upper lid (and the blink's morph offsets), the face skin pushed along its normals by its place on the face texture (longer nose, hollow cheeks, jowls), a belly and a wider waist on body and clothes alike. A cane (`VrmPerson.cane`: Grace's entry, `CANE` in `data/townVrm.ts`: Frank, Hal, Finch, Whitlock, Kemp) is a mesh on the root, planted on the ground under the right hand, upright whatever the arm does; while it is carried the right arm does not swing (no clip, no code swing) so the cane is not waved, and it is put away (and the arm freed) while the hand does something else (`armsBusy[1]`: a cup, a can, a rod, a book, an umbrella, a wave, a talk) and while seated or riding. A bald old man (Frank) has a larger skin crown (`scalpMesh`, ×1.14 across) and a band of his hair's colour round the sides and the back (`fringeMesh`), the hair pieces of a one-mesh-a-material head switched off one by one. `?oldtrial=frank,hal,home` (dev only) draws the people as the game dresses them: front, ¾, back, face, a walk, beside Emma at the game's camera. Seen on the software renderer only (the sheets and Grace in the town, admin sandbox, `.tmp/shots/town-grace*.png`); not seen: a person watched walking, sitting down with a cane away, a rain scene with the cane and the umbrella, a phone, night, Westbay's live streets (the engine's Westbay was not reachable to place somebody in it from a script). Hal still reads young (his face is mostly the beard mesh); the cane's top is a half ring, drawn from the side only as a stick at the camera's distance.

## 46. The talk card fills the phone; the world does not speak over a scene (2026-12-18)

Owner: "encounter cũng hiện full, đừng để tiếng người dân đi đường lọt vào".

- **Phone (≤ 720 px):** `.town-talk` (a quick chat, an episode) is no longer capped at `100% − 168px` with a strip of the world above it: `top` and `bottom` are `--space-2`, `max-height: none`, so it fills the stage like Nhắn tin (`chat.css`); it keeps its own scroll and the sticky foot. Westbay's scene / job sheet (`.town-build.town-activity-sheet.city-scene-sheet`) does the same. Desktop unchanged.
- **Ambient speech:** `core/ambientSpeech.ts` holds one flag, "a listening scene is open", set by `TownPage` (`listening || talk`) and `CityPage` (`listening`, the same value that holds the weather sound). `speak(…, { ambient: true })` (core/tts.ts) plays nothing while it is set, and opening a scene cuts an ambient line already in flight (also one that only starts sounding after the scene opened). Marked ambient: a greeting (`useGreeting`), a keeper's call (`RideButton`), the lane driver's shout (`LaneShout`). The scene's own lines never set it. A new ambient speaker must pass `ambient: true`. Sound effects and music are not speech and ignore the flag. The police scanner (a stop the learner is in) is a scene of its own, not ambient.
- Tests: `core/ambientSpeech.test.ts` (the rule, the flag, the two phone CSS rules).
- Seen: the Episode card at 375 px (software renderer, Vietnamese). Not seen: English, light, a real phone, hearing that a shout stays silent.

On a phone the sheets also keep their last row above the browser's toolbar and the tab bar (2026-12-18, second pass). Cause: the tab bar is `position: fixed` and grows by `env(safe-area-inset-bottom)`, but the stage's height (`100svh − 146px`) left a 15 px margin only, so on a phone with a bottom safe area the sheet's foot ("Tiếp", the answers) went under it; activity / build sheets and Westbay's sheets were never scrolled up under the top bar at all. Now: `.town-stage` heights are `100svh − … − env(safe-area-inset-bottom)` with a `vh` line before it; `.is-building` is as tall as `.is-talking`; TownPage (activities, builds) and CityPage (any sheet) scroll the stage up on a phone as the talk already did. Not seen: a real phone with a bottom toolbar / gesture bar (headless Edge has no safe area).

## 47. State-consistency sim: every reader of the town's one life agrees (2026-12-18)

Two bugs the owner hit had one shape: two parts of the game disagreeing about one fact (Zoe broken up in the book but the chat said dating; Max's shop shut but the guide pointed at him). `src/core/town/stateConsistency.sim.test.ts` plays the town with seeded random but LEGAL choices through the real store (`lifeStore`: `finishRomanceStep`, `finishDrama`, `finishBreakUp`, `finishMaxScene`, `writeMaxSilent`, `mendByWords`, `markSeenToday`; fake `localStorage` and `Date`), and after EVERY step asks every reader the same question.

- Moves: confessions to the six town people (several at once, every house built), dates, the group scene, proposal / wedding / babies / kids / daily talks, drama steps (right or wrong), break-ups through their scene, reconciling, Max's S1, S5–S7, S8 (and V2) with random branches (`scenePaths`), the door / lobby / three days, a sorry in words, a quiet day, a day with the page closed (days pass with no stamp), real days later.
- Readers checked: the chat prompt's `relation` / `standing` / `since` / `ties` vs `relationsOf`; Zoe's `drama` note and standing (a deadline only while it runs; the exposure only as the cause of THAT break-up); `memoryForPrompt` against `since` (threads / feelings / summary before a break-up or a reunion dropped, facts dated); Sổ tay `romanceStatus`; the talk card (no partner step ready for somebody the learner is not with); mood vs the book (a couple's mood only for a couple); `blockOverview` + `suggestedPlace` + `townQuests` never pointing at who `blockFor` refuses; `maxTick` / Max's shop only offering a scene `maxSceneDue` accepts; the shop shut ⇔ the episode block; `zoeDating` ⇔ the book. A ready step whose finisher refuses is a failure too.
- A failure prints the seed and the steps up to it (already the shortest prefix). Fast run: 3 seeds × 80 steps. `SIM_SEEDS=40 SIM_STEPS=250` for a long one, `SIM_SEED=n` to replay one seed, `SIM_STATS=1` for what a run did.
- Found and fixed: (1) `d3Pending` (Zoe's three days) stayed open after the break-up, so her chat said "three days" to an ex and, when they got together again, the standing was the old deadline with no `since` (old notes revived the break-up); a Zoe break-up now settles it. (2) `leftOverExposure` was "ever": a later break-up of the learner's own, after Zoe came back, was blamed on Max in her chat, skipped the week's wait and kept the way-back wait; `exposureLeft` is now the exposure code of the LAST Zoe break-up only (`maxDrama.ts`, tests in `features/chat/standingStale.test.ts`).
- Cannot reach: Westbay's people (met in the city, not walked here), the 3D stage, the real clock's sleeps (`gameClock` shifts), AI texts (the quiet review, texts that make somebody cold), the learner's real chat memory (a synthetic memory is checked), anything drawn.

## 40. A dressing read the whole face back (2026-12-18)

The town's CPU per frame rose after the old went to VRoid (viewer-elders). Measured with `scripts/town-perf.mjs --cpu
--names --only city --secs 40` (V8 profile; new `--cpu` option) on 9bb01979, on main, and on main with the fix:
- `ageFace` → `bareScalp` / `scalpMesh` → `skinLike` (`three/chars/vrmAge.ts`) ran at every dressing of an older or
  bald face: draw the whole face texture to a canvas, `getImageData` it, a pixel loop (the bald scalp), a second read
  for the forehead colour. People are dressed again each time they come into view, so it repeated.
- Total `wearVrm` time over the 40 s walk: 1.57 s (9bb01979) → 3.97 s (main), of which `getImageData` alone was
  3.3 s. With the fix: 0.95 s, `ageFace` and `getImageData` gone from the profile.
- Fix: the drawn canvas is kept per face (`drawnOnce`, the last 8), as is Hal's plain shirt, and the forehead colour
  per canvas. Each dressing makes a new texture from the same canvas (an upload only).
- The other cause named, `sim`: not seen. Two runs of one build differ by 2×, from the other sessions' load on this
  machine (4–8 frames a second), so a 0.6 ms change in `sim` cannot be told from noise here.

## 48. Love and moods count game days: the story's clock (2026-12-19)

The ledger's first counted day is the day AFTER its real date (`stepsOf` n0 + 1): the game days that went by before the ledger was kept were never written, so everything from before it is at least a day older (owner 2026-12-19: Emma, angry about a visit home on game day 4, still said "come back tomorrow" on day 5, which began before the new build loaded). Once, every once-a-day act comes back a day early.

Owner, 2026-12-19: after a sleep in the hideout to Day 2, Lily still said "still angry, talk it over tomorrow": the
quarrel at the house waited for the real date. Told the cost (hearts rise much faster once a talk, a hug, a gift and a
meeting come back every game day), the owner chose to move ALL the relationship and mood days to game days ("đổi hết
nhóm 2"). Rewards stay on real days on purpose (./gameClock.ts header): sleeping never pays faster.

**The clock** (`core/town/storyClock.ts`, pure; `core/town/storyLedger.ts`, the app's glue). A *story day* is labelled
like a calendar day ('YYYY-MM-DD'), so the stored day keys (`life.seen`, `life.talked`) and the rules' calendar
arithmetic (dayAfter, weekdays, birthdays 'MM-DD', anniversaries) are unchanged. Before game days were counted the
label IS the real date (old keys keep their meaning); from the first time a machine counted, the label moves on by one
each time a game day begins on any of the learner's machines. The story's calendar runs ahead of the real one.

**Where the days come from: a synced ledger** (`KEYS.storyDays`, short key `story-days`, merger `mergeStoryDays`). Each
browser writes when each of its game days began (its game clock, `gameNow`: sleeps, the half-speed talks, standing
still away from the town): `dev[deviceId] = { from, base, at: { idx: realMs } }`, idx = floor(gameNow / GAME_DAY_MS).
The days are written one after the other from `base + 1`; a clock that goes back (a sleep's shift ending) writes
nothing until it passes the last one again, so a day is never counted twice on one machine. A story day of a real time
= the real date before the first `from` of any machine, then that date plus every day written by any machine up to
that time. Reads never write (a timer writes every 5 s; a day not written yet counts in memory), so no store wakes
mid-render. When a day begins, the town marks it seen (`onStoryDay` → `markSeenToday`).

Why a ledger and not the other two ideas:
- *A fixed linear clock* (story time = real time × 100 after an epoch) is the same everywhere without storing anything,
  but a sleep would not end "tomorrow" (the owner's complaint), and the days would run while the app is shut: a
  night away would be a hundred days of neglect, separations and filings run out.
- *A ledger kept per browser only* follows the sleeps, but two machines would disagree on what day anything in the
  synced book happened (a quarrel cold on one, still "today" on the other).
- The ledger follows the game clock (sleeps, holds) and, synced, is the same on both machines. Its price: a day begun
  on either machine counts on both, so two machines in the town AT THE SAME TIME make the days run twice as fast.

**Merge laws** (syncMerge.props.test.ts): per machine the earlier `from` and `base`, per day the earlier time (two tabs
of one browser write the same day), then the days within STORY_KEEP_DAYS (1000) of that machine's newest one (pruned
by number, so any order of merging keeps the same ones). Pruned days still count (they are added at the machine's
`from`). A merge or a prune only ever moves a time's story day LATER, never earlier, so a stored day key is never in
the future: the worst a late sync does is let a once-a-day act come back a day early. Size: about 14 bytes a game day,
at most ~15 kB a machine.

**Mixing with real times.** The book's events, the mood notes and the chat keep real timestamps; every rule turns them
into story days through the clock, so one clock decides both sides. Durations in days (a honeymoon, a mood that lasts
three days) are fractions of story days (`storyDays`): the part of a day is the game day's share of real time, capped
below a whole day, so nobody stays angry because the clock is held and nobody forgives early because the app was shut.
An end time on story days (`coldShoulderUntil`, a mood's `until`) is exact once passed and a guess at the game's pace
while ahead (`storyAfter`); a rule is ON by the story day, never by that guess. A town-progress day row (real date, no
time) stands for the latest story day of that real day (mood's last contact: never counts a day missed that was not).

**What runs on story days now** (tests: `storyDays.rules.test.ts`, `storyClock.test.ts`):
- drama.ts: quarrel → the cold day after → the apology; a meeting for "tomorrow" / a weekday (`meetDue`); warmth's
  window and `ignoredRun` (a day not SEEN in the town is still never neglect); the honeymoon (7); trust's half-life;
  the learner's own filing's 3 days (the partner's: the days it was shown, as before); `courtAgainIn` / `heartCap`
  (the machine's own `gd` stamp is no longer read; it is still written for older builds); custody by weekday; who has
  heard (a day on); the group scene after 2 days and the distance after it (`coldShoulderDaysLeft`); `homeAngerOf`
  (this subsumes the narrow fix of the same day: no `home-q:` stamps needed); anniversaries (7/30/100, yearly); kid
  topics, `KID_TOGETHER_DAYS`, `PROMISE_EVERY`, `daysOld` (children's ages too).
- romance.ts: one step a day, the proposal's wait, the spouse's daily talk and its lines' rotation, the house quarrel
  once a day. affection.ts: a hug once a day. life.ts: `seen` / `talked`, separations and filings, ages. mood.ts /
  moodText.ts: together, engaged, the wedding, made up, took back, jealous, an ending's fading, missing, today's own,
  "yesterday". breakup.ts (the week), gossip.ts (news windows, a day later), westbayVisit.ts (the Saturday visit).
- friendship.ts: the first chat's +5, a chat's +15, a street meeting's +10, a gift, Westbay's courting share: once a
  story day, marked in the book's `talked` ('met:park', 'bond:park', 'street:…', 'gift:…'; written by the stores after
  they saved). The real day's rows in town-progress are still written (the daily tasks count `met`; older builds).

**Left on the real date, and why**: the daily tasks, xu caps and pay of every job and activity; the weather; the small
"told once a day" flags; an episode's re-listen (it pays xu and it is spaced repetition: memory needs real days, not
14 minutes; the brief listed it, the owner may decide otherwise); a guest asked round and a friend who drops in at the
house (`home.ts`: the visit brings a gift, a reward); the chat's partner texting first (already game days, its own
device-local schedule) and Max's drama (`maxClock.ts`, device-local game time as before).

**What a player will notice** (every number is still a guess): a day of the story is 14 min 20 s in the town, so the
spouse's talk, a hug, a gift and a chat's friendship come back four times a real hour: hearts rise several times
faster. Anniversaries: the week one ~1 h 40 min of play after the wedding, the month ~7 h, the hundred days ~24 h, a
year ~87 h. A quarrel's cold day is the next game day (or after a sleep across midnight). A child is a toddler after
~1 h 40 min in the town and a schoolchild after ~5 h. Neglect needs three game days in the town without a word
(~43 min); a partner misses the learner after two game days in the town without them (~29 min). Time away from the town (the clock is held) passes no story days at all: nobody misses the learner while
the app is shut.

**The clock froze after the app reopened, and the countdowns** (owner 2026-12-19: Lily, angry on Day 7, still said
"needs 7 more days to think" on Day 11). The ledger installs and ticks when `main.tsx` imports it, before App's
`resumeAwayHold` adds the time the app was shut to the held time. That first tick read a game clock that had not yet
held the shut hours, wrote their game days, and once the hold landed the clock was behind the last day written, so no
day was written again until it caught up (hours of play). Two fixes: `heldAt` already counts a shut not resumed yet
(`pendingShut`, so a tick before the resume sees the right clock), and a machine whose clock is more than a day behind
its own last written day counts on from there (`storyAhead`, device-local `KEYS.storyAhead`, cleared by a game reset),
so a clock set back by any other cause (an admin speed lost at a reload) cannot freeze the story either.
Waits shown to the learner count down in the HUD's days (`coldShoulderDaysToGo`, `maxDaysToGo`): angry on day 7 for
seven days is "7 more days" on day 7, "3" on day 11, "1 more day" on day 13 and "the rest of today" on day 14; the rule
itself still ends at the exact time. A wait already recorded while the clock was frozen counts from when it thaws.
The ledger is read again after the boot sync (`reloadStoryDays` in `main.tsx`), and a new day is merged into what is
stored: the copy read at import had written the other machine's new days away.

Not seen or played by a person; the two-machine case is tested only by unit tests (no live sync).

## 49. The town grows with the xu earned (2026-12-19)

Owner, 2026-12-19: "Làm mở khóa dần đi", "mở thì phải có animation để user biết". The village and Westbay start
small and grow as the learner earns xu; each new step comes up out of the ground where the learner can see it.

- **The measure** is the xu earned in all (`earnedTotal`, never lowered by buying), so buying a house never takes a
  step away and an old player with many xu sees the whole town at once. The steps are `GROW_STEPS` in
  `core/town/grow.ts`: 10 in the village since "the village grows too" below (boats and ducks at 5, the park at 10,
  beach umbrellas at 15, the market at 20, beach huts at 30, the orchard and meadow at 45, the farm at 80, the lake's
  woods at 125, the beach's palms at 180, the fishing quay and the cape at 250) and 10 in Westbay, one district or landmark group each (Station 60, Bayside 100, Old Market 150, Arts and the Terraces 210,
  harbour and the container port 280, offices and the Sky Garden 360, campus, hospital and stadium 450, the TV tower and
  the islands 550, the bay bridge and the wind turbines 650, the Needle 800).
- **What is gated**: the town's scenery by kind (village) or by district (Westbay: blocks, warehouses, umbrellas,
  boats, ducks, hedges; a piece outside every district rect goes with the nearest one), the hero buildings
  (`HERO_STEP`) and the sea landmarks (`SEA_STEP`). Not gated: the houses the learner buys (they already come one at a
  time), the jetties, the lighthouse, Westbay's taxis and the far city on the horizon. A scenery collider of a step not
  reached blocks nobody (`WalkState.grown`).
- **Drawing**: the heroes and the sea landmarks left the static backdrop for the town's layout (`grow3d.ts`,
  `world3d.ts`), so the town rebuilds them with the rest when `StageState.grown` changes. What this browser had seen
  when the page opened (`risen`) is merged as before (3 hero meshes, 1 sea mesh), so the draw calls at full growth are
  those of before and fewer while the town is small. A step reached during the visit is drawn apart (its own few
  meshes) until the next visit.
- **The showing** (`TownEngine3D.grow`, `features/town/growUi.ts`): once the learner is free (no talk, panel, map,
  card, job, fare or cinema) for 1.5 s, the camera goes over to the new step, the step rises out of the ground (y scale only,
  ease-out-back, a little dust), the build sound plays and a toast names it with the next milestone. The new pieces are
  held under the ground before the new state reaches the stage (the same order as a house bought), so nothing flashes
  in first. In the village, a new Westbay step reached while away is told once ("Đi xe buýt số 9 lên xem nhé!") when
  the station is built.
- **Memory**: `townUi.grow` (device-local, like the rest of `town-ui`): the step last shown in each world and the last
  Westbay step told in the village. The first look of a browser takes in silently all that is there, so nobody with
  progress gets thirteen showings on the first visit after this change.
- **Not seen** (no WebGL here): the rise and the camera move were not watched; tests cover the steps, the colliders,
  the layout key and the memory.

### The village grows too (2026-12-19)

Owner, 2026-12-19, picking "Làng cũng mọc dần": the village had only its three beach steps, so a new learner saw a
full village from the first minute. It grows in ten corners now, interleaved with Westbay's steps and done by 250 xu
(a little before Westbay's harbour). Each step has an `id`; code names steps by id (`growStepNo`), never by number.

- **What comes with a corner** (by the district a thing stands in, `TOWN_DISTRICT`): the trees of the map (`treeStep`),
  the lanterns, planters, signposts and market stalls (`propStep`; the benches, the pier, the farm field, the kiosk, the
  board and the inn stay: people sit and work there), the small things of the streets (`furnitureStep`), and the
  hedges, bushes and farm pieces among the scenery. The farm's barn, well, hay and fences, and a stall on farm land, go
  with the farm. Not gated: the forest, the hills, the fields and the country round the town (it starts green, never
  bare), the plaza, homes, civic and station districts (the houses the learner buys are there), the rocks, the jetty
  and the lighthouse. Nobody stands at a stall or planter that has not come yet (`standStep`, engine/sim.ts).
- **Drawing** (`world3d.ts`): the map's trees are built for the steps seen when the page opened, and built again only
  when that cut changes (at full growth: the same cells as before, the same draw calls). A corner rising now has its
  trees in up to six clusters of their own, each rising as one piece, with its stalls, lanterns and street things;
  `engine3d grow` points the camera at all of them and waits for the dozen pieces, not for a hundred trees.
- **Memory v2**: the step numbers moved, so `townUi.grow` carries `v: 2`. A count stored before is carried over by the
  xu it stood for (old step 3 = 30 xu = the new huts step), so nothing already watched rises again. The corners
  between the xu last watched and the xu earned now rise once on the next visit (a memory at 30 xu with 100 xu earned
  now: the orchard and the farm). One that stood at 250 xu or more has nothing new to see. A learner under 250 xu loses
  the corners not reached yet (their trees, lanterns, stalls), and each comes back, rising, when it is reached.

## 50. Looking at the real 3D picture: `npm run look`, and what it found (2026-12-19)

Owner, 2026-12-19: check the 3D scene yourself (day, night, the unlock) before it reaches the site. A headless Chromium
draws WebGL2 on the CPU (SwiftShader); `scripts/town-look.mjs` drives the town through `window.__town3d` and writes
pictures and `report.json` into `.look/<time>/` (`--only day,night,square,flicker,grow,young`, `--worlds town,city`,
`--gfx`, `--frames`; on Windows it finds Edge or Chrome and uses the graphics card). It seeds a full save first
(everything bought, 12 study days, a gold week). After a view change it waits for the camera to stop gliding before a
picture: a flicker test on a moving camera counts every edge.

- **Flicker map**: at night, a still camera, N frames; a pixel that rises and falls again by more than a few levels in
  most frames is red. Motion that is meant (trees in the wind, the fountain, the lighthouse beam, people) shows red
  too; a lamp, a window or a string light that turns red is a real flicker. First run: no light flickered.
- **Found and fixed**:
  - The birds flew at the height of the follow camera and close to it: black slabs across the lens in the village,
    six dark boomerangs over Westbay's plaza. They fly under the camera now (`flightHeight`), lighter, and fade out
    within a few tiles of it (`nearFade`).
  - The sky lanterns (§ motivation, PR #2) read as barrels hanging in the air on the live site (owner: "cái quái gì
    lơ lửng đây?"): an opaque shade, the light hidden inside, nothing holding it. They glow now (the paper is a bulb,
    never a red that pulses), are shaped as sky lanterns with the flame in the mouth, and are tethered like the
    balloons: a cord down to a stone weight.
  - The night sea's city streaks (sea.ts, 2026-12-18) spilled onto the lakes: the village pond, seen looking towards
    the middle of the town, had wide tan and white bars over it. Only the open sea out beyond the city's ring mirrors
    the city now; never a lake.
- **Fixed (owner 2026-12-19 "Sửa cáp cầu luôn")**: the stays of Westbay's bay bridge were boxes 0.07 wide, thinner than
  a pixel from far off, and drew as a scatter of dots. They are lines now (landmarks3d.ts `bridgeStays`, a `lines`
  geometry on the piece, world3d.ts draws it with `mats.cable`): a line is a pixel wide however far off it is, so the
  fan stays whole. See-through (0.45 by day, 0.85 by night) and pale steel by day, dark by night; drawn after the sea
  (`CABLE_ORDER` 3), which is see-through and keeps out of the depth buffer, so the sea never covers them.
- **Westbay checked (2026-12-19)**: no light flickers at night either. Westbay's cinema view sways on its own once
  left a few seconds (engine3d `aim`, `CITY_SWAY`), which made the whole wide map red; the flicker test now keeps the
  view touched while it shoots. `--still` also holds the wind, the waves and idle motion (`e.still`), so what is left
  red is a real flicker (wide view: 5 pixels; the street view keeps its passing cars). The unlock of Khu Ga & bến xe
  (60 xu) rises as it should: bare lots with dust, the buildings up with the camera over the district, then back to
  the player, and the message names the step and the next one. The message (TownToast) is up for a reading time,
  shorter than a frame or two of the software renderer, so the grow run holds it as the pointer would and saves
  `grow-<world>-message`; the grow run takes only the worlds in `--worlds`.
- **Not seen**: motion on a real screen (the software renderer draws about a frame a second), the sound, a phone.

## 51. Riding the horse: reins in the hands, a saddle on a cloth, a body that does not go through things (2026-12-19)

Owner, 2026-12-19, of the white horse ridden: "đang lỗi cầm dây cương cưỡi ngựa, dây xuyên qua cổ con ngựa", then
"dây cương cũng khá lỗi, nói chung bug tè le". Looked at with `npm run look -- --only ride` (§50; a group of its own,
only when asked: the horse summoned, four sides close up, a canter, getting off and on).

- **Found and fixed**:
  - The reins were two short sticks built into the neck, near the head, and reached nobody's hands. They are drawn every
    frame now (horse3d.ts `updateTack`, one mesh a horse, a few vertices rewritten in place): each rein from its bit
    ring at the corner of the mouth up along the side of the neck (`REIN_VIA`, clear of it) to the rider's hand on that
    side, a soft curve (`reinPath`). The hands come from the body riding (`Character3DPlus.rideHolds`: an avatar's
    palm, between the wrist and the knuckles; the code body's forearm ends). A horse nobody rides has its reins lying on
    its withers. A bridle (browband, noseband, cheek straps) and the bit's rings were added.
  - The rider's hands were up in the air in front of the chest. An avatar now reaches for the reins over the withers
    (vrmBody.ts `BARS.horse`, the same arm reach as a bike's bars) with both hands closed on them.
  - The feet stuck out wide in the air. The shins turn back in down the flanks, into stirrups that hang from the saddle
    on leathers (drawn with the reins; a parked horse's hang empty).
  - The red blanket was a flat board sticking out past the flanks like a tray, with strap ends poking out under it. It is
    a cloth draped over the back and down both sides with a pale edge, a girth round the belly, a saddle with a pommel
    and a cantle, and a flap down each side under the thigh.
  - Ridden into a hedge, the horse went in head and chest first: only the rider's circle met walls. The body ridden is
    circles along it now (vehicles3d.ts `RIDES.horse.body`; sim.ts `RidePart`, `setRideBody`): the rump, the chest, the
    head and the muzzle keep out of walls and people too; where a move would put one into something it slides along
    it or stops, and a turn pivots a little along its new way to fit, or waits (unless the body did not fit the old way
    either: never held in a wall it was put into).
  - 2026-12-23 (owner, on a phone: "nhấn giữ màn hình nhân vật không di chuyển nữa"): with its nose at a hedge that wait
    never ended. The turn did not fit, so it did not turn, so it did not move, whatever way the finger or the keys said
    (measured in Westbay from where a ride had stopped: 208 of the 434 ways open on foot). Now, after `RIDE_STUCK` (0.2 s then)
    it takes the heading nearest to the one asked for (60° at most to a side) along which the whole horse fits a
    little further on, and until it is there only the rider's circle is held to the walls (`TownSim.rideOut`). Ridden
    straight at a wall it still stops with its muzzle at it.
  - Residents kept only a person's gap from the rider's middle, so they stood against the flanks and walked through the
    head and the rump (the legs seen under the belly). The parts are bodies the others keep clear of (`othersOf`, with
    a gap of their own: `Actor.gap`).
  - Getting off, the rider was put to the side on any walkable tile, into a hedge or a wall. Now wherever a body fits:
    either side, a little further out, behind, in front.
- **Not fixed**: a parked vehicle (any kind, not only the horse) is still not in anybody's way; the code body (the round
  figure, when no avatar is worn) keeps its old seat and was not looked at in pictures; the reins go to its forearms' ends.
- **Later the same day, the reins crossed** (owner, of the live site: "sao cầm dây cương chéo vậy? ngộp thở con ngựa
  chết"). `REIN_VIA` lay up by the crest, so from the rider's shoulder the far rein showed over the mane and seemed to
  loop across the neck to the other hand, and from the side the two reins made an X. It lies low on the neck's side
  now, half way up (`{ x: 0.06, y: 0.088, z: 0.082 }`, a strap's width off the neck), and `reinPath` is a smooth curve
  through bit, side of the neck and hand (piecewise Hermite, no kink at `REIN_VIA`). A test keeps each rein on its own
  side and close by the neck (horseTack.test.ts). `npm run look -- --only ride` adds two shots from just behind the
  rider's shoulder (`ride-stand-rider-right`, `ride-stand-rider-left`), the view the owner saw it from.
- **It jerked against things** (owner, 2026-12-24: "chạy ngựa trong thành phố tông vào cảnh vật này nọ nó cứ giật giật
  khó chịu quá"). The way on was found for the rider's circle alone; then the head or the rump did not fit there, so the
  step was refused, or the whole horse was put aside at once (up to 0.36 tile in a frame), its pace cut to nothing, and
  0.2 s later let out again: over and over. Now the horse goes as ONE body (`engine/rideMove.ts`, `TownSim.moveLong`;
  feet keep `move`):
  - it looks ahead by its own length and a bit more the faster it goes (`rideAhead`), and bears off, eased, before it
    touches: past a tree, a corner, somebody standing, along a wall met aslant. Not round a car (ridden into, it is hit
    as before) and not when ridden straight at a wall: there it goes up to it and stands;
  - what it touches all the same it slides along with its whole body (`rideGo`, `rideTurn`), never further than its
    pace and never back the way it came; held, its pace eases down instead of dropping;
  - `rideOut` (above) is left for a real nook: after 0.3 s, once for a place and a way, and only where somebody on
    foot would get by.
  - Measured by script, 150 rides of 2.5 s straight at Westbay's things at 7.2 tiles/s, old and new: stood and set off
    again 642 times, now 33; longest move aside in one frame 0.36 tile, now 0.15; still standing at the end 74 rides,
    now 33 (a bike: 36). The town: 389, now 5. `rideMove.test.ts` keeps it so. Nobody has watched it move.
  - **2026-12-25: everything ridden goes this way** (bikes, scooters, cars: the rider's circle as the whole body; only
    feet keep `move`). They do not look ahead for people, only for things. By script, 100 rides at Westbay's things:
    quick turns left and right 412 to 310 on a bike, 777 to 519 at 12 tiles/s; standing at the end 25 to 8 and 50 to 17.
    The city still has a good third more of them than the town. Nobody has watched it.
  - The same day: since 2026-12-24 a horse could be ridden off the END of a jetty into the bay (deep water has no shore
    near to be pushed back to, and that read as "nothing there"). Closed (`RideView.sinks`), with a test.

## 52. Fewer hitches in the town and Westbay (2026-12-22)

Owner: the town hitches now and then, Westbay more. Measured with `scripts/town-perf.mjs` on the CPU only (no graphics
card on the agent's machine), the old and the new code in turn within the same minutes: who is out depends on the hour,
so two walks an hour apart do not compare.

**What it was, largest first, and what was done.** Nothing drawn was meant to change.
- **An old face drawn when it came into view: 0.6 s, sometimes twice in a row.** The creases (vrmAge.ts `drawAge`) are
  some two hundred short blurred strokes, and a blurred stroke goes through a layer as big as the whole canvas. Each is
  clipped to its own little box now: 676 ms to 5 ms for a face, not one pixel different (measured in Edge). This is
  plain CPU work, so it was there on a real machine too.
- **The minimap drawn whole 15 times a second** (a tenth of a town walk). The streets and houses are drawn once on a
  patch round the player and cut from it (map/mapView.ts `patchCut`), a new patch when they near its edge.
- **An avatar dressed in one go: 50-300 ms.** The work is cut into steps, one a frame for everybody together
  (chars/dressPace.ts); behind the loading card nothing waits. The box at rest is measured without three's bone matrix
  for every vertex (chars/restBounds.ts), shared skin weights are normalized once and the pictures in the file are decoded
  without a blob: URL (chars/vrmLoader.ts), the dressing's canvases are used again (chars/scratch.ts).
- **Avatars off the picture were still drawn** (`frustumCulled = false`): culled by a sphere round the whole body with
  room for any pose. **Hidden people's bones** were still worked out every frame: left alone until they show.
- **Every driver in Westbay posed every frame**, hair and all, streets away too (`putDriver`, about 4.5 ms a frame):
  every frame only near the middle of the view, less often further out (three/detail.ts `poseEvery`). The seat itself
  moves every frame.
- **Portraits of the code-built faces drawn ahead** though the avatars' look never shows them: 1 s a walk. Skipped.
- **Waiting for a shader's log** in the frame that first draws with it (`checkShaderErrors`): asked for in dev only.
- **A click on somebody far off**: every person was measured for every step tried; the tiles they stand on are marked once.
- **Where the waiting stand** (sim.ts `waitStands`) worked out once a step, not once for each of them.

**Before and after** (three walks of 45 s each, old and new in turn; the average of the three; ms of main-thread CPU):

| | town before | after | Westbay before | after |
|---|---|---|---|---|
| a frame, average | 16.5 | 11.9 | 35.8 | 24.8 |
| a frame, 95th percentile | 46.5 | 36.5 | 58.2 | 48.5 |
| long tasks (> 50 ms) | 109 | 33 | 165 | 83 |
| of them > 100 ms | 18 | 5 | 20 | 7 |
| longest task of the three | 635 | 431 | 679 | 246 |
| time in long tasks | 8.6 s | 2.5 s | 11.7 s | 5.6 s |
| handing over the draw calls | 11.2 | 6.8 | 21.7 | 13.5 |
| Westbay's traffic and drivers | | | 5.5 | 2.2 |

The people's own share did not go down (town 3.1 to 3.1, Westbay 4.8 to 5.6: other crowds, rain). The 431 ms left in the
town is one frame of drawing, most likely a shader's first use.

**Left** (most of it done in the second round below)**:** umbrellas in rain (the arm reaching, about 1.5 s of a 45 s walk), room building while the page is idle
(`warmRooms`, 100-200 ms once a room), the first use of a material whose shader was not made ahead (some 20 a walk), the
bone matrices of the avatars in view. **Not known without a real graphics card:** GPU time, the frame rate the owner sees,
how long a shader's first use takes there. Nobody has watched the motion: drivers far out, people coming into view.

The walk's script: `--cpu` lists the worst hitches with what ran in them; a build made again keeps the copied `public/`
(`--fresh` copies it again); `extras` is Westbay's traffic. A new file in `three/chars` that imports three-vrm or the glTF
loader must be named in vite.config.ts's `vrm` group, or the built town does not open ("reading 'hips'": it happened again
here, and only a built app shows it).

### The second round (2026-12-22, evening)

Owner: still a hitch now and then in the town, Westbay worse. Found with `--cpu` profiles of both walks (a phone's core
does about a third of this work a second, so 4 ms here is what it feels), and fixed one cause a commit:

- **People off the picture were still whole people**: every node's matrix worked out, every mesh asked about, their hands,
  hair and eyes posed. `scene/inPicture.ts` asks once a frame whose sphere the camera (or their shadow the picture) can
  see; the others are left out of the frame and posed once in `OFF_EVERY` frames, the time kept. Drivers too.
- **Three passes over an avatar's bones that nothing is drawn from** (chars/lean.ts): some two hundred nodes a body, only a
  handful with a mesh under them. The bare ones are hidden from the renderer (what is hung there later shows), and the
  second, "normalized" rig is passed over while a picture is drawn (`whileDrawing`); who asks for a bone still gets it.
- **A hand on an umbrella or on reins** (chars/handGrip.ts): the closed fingers are worked out once, then only the arm's own
  matrices, not the whole body's, eight times a frame. The same hold to 3e-15 over 4,000 random ones, a third of the time.
- **The avatars' toon materials** copied every value and asked for every upload each frame; now when one changes
  (chars/toonUpkeep.ts).
- **Far walks** (core/town/map.ts `findPath`): plain numbers a tile instead of maps and sets, the same way tile for tile.
- **The map's parts laid out again** (60-140 ms) each time the page handed over new lists that said the same
  (map/drawMap.ts `mapSceneFor`), the minimap's patch drawn again with them.
- **Opening a talk** (140 ms): every line's choices were drawn twice, the first time only to know which line is typed.
- **Programs compiled at the wheel** (200 ms): the traffic's cars and lamps, a worn car's dents and smoke, the birds and the
  umbrellas are in `precompile` now. One material on single meshes and on instances made three look its program up again
  at every change: `mats.stdMany` / `stdTinted` are the twins for instances. **A new InstancedMesh takes `stdMany`.**
- **The sea, the mountains and the clouds** (170 ms just after the town shows) and **the café**, the first room made ahead
  (140 ms at the same moment), are made in slices in `boot()`, before the first picture (`madeBackdrop`).
- **Westbay's cars** asked of everybody in the city, for every car, whether they held it: now only of who is in front.

None of it depends on "Đồ họa": every level gains, and what "Tự động" picks on a phone did not change.

**Before and after** (walks of 45 s, old and new in turn, the median of all the pairs walked, the bad ones too; ms of
main-thread CPU). "Lowest" is what "Tự động" gives this machine without a graphics card, no shadows; "Cao" has them
(`--tier high --w 480 --h 270`: a small picture leaves the software renderer less to take from the page):

| | town, lowest | town, Cao | Westbay, lowest | Westbay, Cao |
|---|---|---|---|---|
| walks, before / after | 5 / 5 | 3 / 3 | 7 / 7 | 5 / 5 |
| a frame, average | 8.8 → 6.6 | 20.2 → 16.0 | 18.2 → 15.2 | 22.1 → 16.2 |
| a frame, 95th percentile | 32 → 25 | 51 → 37 | 38 → 37 | 56 → 45 |
| frames over 33 ms | 71 → 34 | 76 → 45 | 138 → 110 | 80 → 44 |
| long tasks (> 50 ms) | 20 → 11 | 47 → 38 | 25 → 20 | 57 → 41 |
| of them > 100 ms | 2 → 2 | 13 → 8 | 3 → 2 | 6 → 5 |
| longest task | 185 → 136 | 766 → 687 | 169 → 131 | 277 → 214 |
| time in long tasks, s | 1.5 → 0.9 | 5.2 → 4.2 | 1.8 → 1.4 | 4.3 → 3.5 |
| garbage collected | 262 → 201 | 264 → 230 | 316 → 290 | 293 → 301 |
| the people | 2.2 → 1.0 | 3.9 → 2.0 | 3.6 → 1.9 | 2.4 → 1.4 |
| handing over the draw calls | 5.2 → 4.4 | 11.4 → 9.6 | 10.5 → 9.1 | 14.4 → 10.6 |
| Westbay's traffic and drivers |  |  | 2.3 → 1.9 | 3.4 → 2.8 |
| the average, from walk to walk | 7.8-10.5 → 6.4-10.5 | 19.0-21.3 → 15.8-16.7 | 14.6-20.8 → 12.7-21.1 | 17.2-23.1 → 13.6-21.9 |

Read it so: a frame costs about a fifth to a quarter less in the town and in Westbay at "Cao", a sixth less in Westbay at
the lowest level ("Vừa", a phone's, was not walked); the spread between two walks is nearly as big
as that, and one walk alone proves nothing. Most of Westbay's gain is the first commit, the people off the picture (22 to
16 ms at "Cao" by itself); what the later ones add to its average is lost in the noise (the people's own share still fell,
2.2 to 1.4). They were made for the single stops, and were checked one by one: the same walk's path 830 to 330 ms for 250
long walks in the town, a hold 361 to 110 ms for 4,000, an episode's choices 106 to 30 ms. The numbers of this table and of
the one above were taken under other loads: they do not compare.

**The same picture, proved.** Both builds with the clock held until all was loaded, then run frame by frame from one seed:
the town and Westbay by day, at night and in rain with umbrellas, and Westbay at 390 px, came out with the same number of
draw calls or fewer and the same picture (differences of a few single pixels, as between two runs of the old build). Next
to moving cars the learner stands a hair elsewhere from run to run, so there the pictures were compared by eye: the same.
Not seen: motion, a phone, a real graphics card.

**Put right after a review (the same evening; the table above was measured before it):**

- Somebody off the picture was posed with 12 frames of time in one update, and `Animator.update` cut that to 0.1 s: they
  lived at half speed at 60 frames a second, a quarter at 30, and were seen half seated or under a half-open umbrella when
  the view turned to them. It now goes by in steps of 0.05 s, the ground covered shared out over them (13-27 µs an update
  for the steps, once in 12 frames), and is caught up before their action or umbrella changes (`catchUp`).
- The mountains and the sea popped in after the town showed. **The loading card hides nothing**: it is a pill over the
  canvas, so whatever is made after `boot()` is seen arriving. The start is that much longer (170 ms here, more on a phone).
- The birds stood in a heap at the corner of the map until they flew: none is drawn before their first `update`, which runs
  from the first picture on; so do the umbrellas.
- After a camera cut those newly in view are posed in that very frame (`leaveOut`). Hair held still swings on from the shape
  it was held in (`hairFromHere`), where three-vrm's `reset` snapped it back to rest first.
- `warmRooms` took the café out of a talk that opened in it while its shaders compiled. It also drew into the town's canvas
  in screen frames the town skips (30 pictures a second on a phone at Thấp / Vừa), which shows it empty for a frame: 7 of 11
  such draws with the cap forced to 2, none now. **Draw anything else into that canvas only after `afterFrame()`.**

**Left:** the dark on the way into a room: at "Cao" two frames of 440 and 680 ms there, before and after alike (the shadow
programs of the people in it, waited for on purpose while the stage is dark, `hiddenDraw`); a first use of a program that
waits for the graphics card to finish what it was given (100-300 ms here, where the card is software; on a phone unknown);
a click on somebody across Westbay (the way tried to several spots beside them, some 100 ms in a profile); the draw calls
themselves (Westbay some 120-130 a frame), most of what a frame costs now. **To try next:** fewer draw calls an avatar,
and a Performance recording on the owner's phone, which would say what no walk here can.

## 53. The town played by a simulator (2026-12-22)

Every number of the game was a guess and nobody has played it through, so a made-up learner plays it: `node
scripts/town-sim.mjs` (27 learners, 30 days each; `--only`, `--full`, `--trace <run>`, `--days`, `--seeds`, `--json`).
What it found, with the numbers before and after each change: **docs/town-economy-sim.md**. A simulation is not a person
playing, and xu, titles and hearts stay a game score, never a measurement.

- **`src/core/town/sim/world.ts`**: a browser that is not there (its own `localStorage`, a clock that is moved by hand),
  opened before the game's modules load. Nothing of a real learner is read or written.
- **`src/core/town/sim/player.ts`** (`simulate(profile, seed, days, …)`): one session a day, thing after thing, through the
  real stores and the real content (talks, episodes, presents, courtship, shop, café, cases, bus, Westbay's scenes,
  chapters, shifts, jobs, dispatch, assets). The game clock runs as the app runs it: held while the app is shut, half speed
  in the town's talks, a game day about every quarter of an hour. The same seed plays the same game.
- **What is a guess**, all of it about the person: a line is understood with the profile's chance (a little less a speech
  level up), the minutes a thing takes (those of `economyModel.ts` where it has them), what they do and buy next.
- **Rules that live only in React** are copied there and marked `COMPONENT:` (the end of a job, who is up in Westbay …).
  Change one of those components and the copy must follow.
- `economyModel.ts` (§31) stays: it works out expected values in a millisecond; this one plays, so it also sees waits, story
  order and what opens what.
- **`economy.sim.test.ts`** plays 13 days (six of courting, five of jobs, two of them again) and pins a few wide bounds.

**Targets tuned toward** (a judgement, not something the owner set; 30 minutes a day, 75 % understood):

| Target | Now |
|---|---|
| The first date within the first week, never on the first evening | day 4 to 8 (day 7 at 15 minutes with Emma) |
| Not married within the first week | day 11 at the earliest |
| The ten lots of the town in 5 to 12 days | 5 to 9 |
| Something to buy for two months | nobody bought the last thing in 60 days |
| New listening in Westbay pays at least half of a chat in the town | 2.3–2.7 xu a minute, a chat 3.3 (it was 1.2–1.4) |
| Nobody is courted without having been heard | true in Westbay too now |
| A day in Westbay pays most of the daily tasks a day in the town does | 48–54 of 90 in a month against 68–71 (it was 12–29 against 62–65) |

**Westbay counts for the daily tasks and the titles** (owner, 2026-12-22: "Tính luôn"):

- **Tasks** (`daily.ts noteWestbay`): a scene, chapter or outing heard to its end is a conversation with whoever it is with
  (once a person and day), its right answers are lines understood ("ngay lần nghe đầu" when it was played once), an episode
  or a chapter is a whole episode. A job's facts (`jobEarFacts`) and a dispatch shift's calls are lines, with nobody met. The
  day becomes an active day of the streak, as outings, jobs and taxis made it already. As in the town, a replay before it is
  due counts for nothing (tasks, streak, title points: `hearScene` `counts`), nor does a job done again the same day or a
  shift closed before any call was answered (`asked: 0`). Café shifts, taxis, street events and
  overheard talk do not count (the town's do not either).
- The person is kept in `met` as `west-<id>`: a bare id would say "talked to today" (`friendship metToday`), and a town
  resident met in Westbay would lose the points of their first talk at home. The task counts people: `cafe` and `west-cafe` are
  one.
- **Titles** (`westbayXp.ts`): 2 a question answered right (its best), 10 a clean job, 5 a messy one. Worked out from
  `town-city` and `town-jobs`, nothing new is stored: what was heard before counts too, and no title is ever taken away.
  `townLevel(progress, westbay)`: whoever shows a title passes `westbayXp()`. The achievements still count the town only.
- A task done or a title reached is said at the end of the scene, the job or the shift (`city/gainNotes.ts`).

## 54. Somebody else on a date; the day after a bad one (2026-12-22)

- **On the stage.** `LovePanel.begin` names a date's other speakers (`onScene` `guests`), and `romance/useAmbush.ts comeRound`
  puts them there with the same `joinTalk` as the group scene and Max's, without its "rivals" look. `endListen` gives them their
  day back. They leave earlier when they have no line left (`StoryChat` `onGuests` → `stage.leaveTalk` → `sim.leaveAside`): out to
  the side, clear of the two, then home and in at their door. They are there from the start even when their first line comes
  late: putting somebody down in the middle of the picture would show them popping up. The host's place, camera and clothes are as before; the flat list draws nobody, as before.
- **The town's map only.** In Westbay some speakers of a date are a voice on the radio or the phone (Rico on Tess's, Dina on
  Rico's), and the lines do not say which. Nobody is placed there until they do.
- **Older dates that gained somebody:** Emma's 10 (Ben), Zoe's 2, 3 and 9 (Max).
- **Closed on the way to the dark:** the people of a scene are put down at the dark of the dip, which ran even when the panel had
  been closed by then: the one courted and the guests stayed held beside the player until some other scene ended. The work at
  the dark now asks whether its scene is still on (`romance/sceneRun.ts`, the town and Westbay).
- **A bad date** (docs/mood.md §5): that game day she steps back, will not chat, is not asked round, and the next step waits
  ("… cần thời gian, mai gặp lại"); from the next one the make-up date or the next date opens.
  That day the guide, the map and the main button point at none of her episodes (`episodeBlock`, "hết hôm nay"); the same now
  holds on the day of a fight at the learner's house, which cannot be made up before tomorrow either.
- **Seen:** two still pictures of Emma's date 10 on the software renderer (before: two people; after: Ben there too). Not seen by
  anybody: the motion, how the camera frames them on a phone, Max on Zoe's dates, a bad date in the 3D town. No sound heard.

## 55. Room floors: seams drawn by the floor's material (2026-12-21)

Owner, 2026-12-21: "thỉnh thoảng sàn nhà nó giật giật khi di chuyển" (screenshot: the learner's house, oak planks).
A room's plank and tile seams were gaps of 6–16 mm between the floor's quads over a dark plane at y 0. From a room's
shot such a gap is under a pixel tall, so it was drawn as broken dashes that crawled whenever the camera eased (a panel
opening, a guest walking in); the dark plane also sat exactly at the slab's top and the two fought for each pixel.
Now (`interiors/floorSeams.ts`) the planks and tiles lie edge to edge in a mesh of their own (`floor`, one more draw
call a room), each with its shade as before, and its material darkens a band round each seam line in the fragment
shader: as wide as the seam or one pixel (`fwidth`), whichever is wider, and fainter by the same share, so a seam thinner
than a pixel is one even faint line; seams closer than about two to a pixel fade into their average. The slab's top is
4 mm under the floor. Carpet and grass floors have no seams and stay in the shell. The pattern (rows of 0.24, planks of
1.3 staggered 0.53 a row; boards 0.36; tiles `tile`) is the one the quads had; `floorSeams.test.ts` checks the pieces
cover the floor and that the shader's seams sit on their edges.

## 56. The game's own look (2026-12-22)

Owner: "dựng thật hết tất cả đi", after picking the mixed proposal of docs/drafts/game-ui-research (`d-ghep`). The rules to follow are in docs/design-system.md "Giao diện game"; what changed on screen:

- **Main screen (both worlds):** the learner's face in the badge, the errand as a paper card with the person's face, one honey button for what is near, a round map, a dock of three drawn buttons; name tags in the world are paper too (`engine/draw/overlay.ts`).
- **Chơi:** one big suggestion, the games as coloured tiles, the rest as small drawn cells (`skin/PlayMenu.tsx`).
- **Talks:** the one who speaks stands on the panel over the world, in the mood of the line. While a talk is on, the HUD's corners give way to its title and its X. The camera keeps the pair above the panel, or in the top third when the panel is full of words (`stageShell.ts`).
- **Westbay's scenes and "Bắt chuyện"** use the same frame; the others in a scene are small faces at the panel's edge.
- **Tiệm quà:** a picture for each gift. **Sổ tay:** a card per person, and a page of their own with their latest memory picture.
- **Every other panel** (café, fishing, cases, farm, shifts, dispatch, house, wardrobe…) keeps its layout and wears the new colours and buttons.

Seen only in headless Edge's pictures at 1600×900 and 390×844. Not seen by a person, nor on a phone; motion, sound and the feel of a press were not tried. Nhắn tin only changed colours. The free portraits were cut by a script: a few keep a thin rim of the old ground (hair of `cafe-date`, `odile`, `amira-hard`).

### Those who join a talk stand with the two (2026-12-22)

Owner, on the group scene of the ones dated at once: "cãi nhau mà sao lily nó toàn đứng xa vậy". Those who join (`joinTalk`)
stand 0.55 from the host, and the sim's rule against standing inside a talk's speakers (`unstack`, `OVERLAP` 0.55) sent the
nearest one off to a free tile a moment after they arrived; a walk could also be given up on the way. Those aside are now left
out of that rule and of "no walking away from a talk", do not wait for each other, take up a walk that stopped, and are stood
at their spot after `ASIDE_BY` 6 s at the latest. The spots are `engine/joinSpots.ts`; the test walks the scene at 60 places
of the town (before: 98 of 240 checks off by up to ~1.5 tiles; now none by more than 0.35). Not watched in 3D.
- **Nhắn tin at night** (2026-12-23): with the app in its dark theme the chat's sheet wears the app's own blue-black and violet, in the town and in Westbay (`skin/chatNight.css`, no colour written there). Owner: "sao cái màu này nhìn không hợp vậy cho chat vậy, tao vẫn thích màu cũ cho dark theme". The light theme, and talking face to face, stay in the game's look.

## 57. The scenery made anew: ground, plants, light, houses (2026-12-23)

Owner, 2026-12-22: "nghiên cứu cảnh vật xung quanh nữa, hiện tại quá phèn". The research (sixteen findings, four trial packs,
blind judges, prices) is docs/drafts/scenery-research/README.md; the answer to it was "Làm cả bốn", so the four packs are
the game now, with no switch and the old code gone.

- **The ground is painted** (`groundMap.ts`, `terrain.ts`). One texture over the walked map says where the lanes run and how
  dark the ground is under what stands on it; the ground's material draws the rest from it: river stones with worn earth
  at the lane's ragged edge, the round square as rings of slabs, a lawn with blades and patches. A small tiled detail (made once
  a page, 66 ms in slices) carries the grain. No stone is a mesh any more: the lanes have no height, so nothing covers a foot.
  Westbay's streets stay asphalt meshes; its lawns take the same grain.
- **Shade at the foot of things**: `layout.ts standingOf(world, state, projects)` says what stands NOW (houses built or on
  offer, grown corners, trees, street things, projects); the texture is darker round it. `TownScene.setLayout` tells the
  ground and the grass, and they redo only what changed: a purchase costs 5 to 21 ms in all, the shade under 1 ms of it.
- **Grass and flowers grow by rule** (`growth.ts`, pure `growth()`, tested): thick at the foot of walls and round trunks, in
  drifts on open lawn, never on a lane as it is painted, a doorstep, the square, a thing, the pavement round Westbay's blocks or
  past the rounded shore. Kept in cells of 12 tiles; a cell grows again only
  when what stands in it changed. Colour: the lawn's own at that spot (`terrain.ts lawnAt`).
- **Leaves** (`foliage.ts`): round trees, blossoms, firs, bushes, hedges, clipped balls and flower beds are clusters of leaf
  shapes over a dark core, lit as one crown. Every bed, pot, planter and hedge of both worlds uses them. Colliders did not change.
- **Houses** (`surfaces.ts`, `merge.ts surf()`): rounded shingles and boards drawn by the shader on the shapes there were: no
  texture and no more triangles. The pattern is worked out per corner, so a street or a bench pays next to nothing for it.
- **The village's light** (`villageLight.ts`, `palette3d.ts`): a warmer, lower-contrast day, a thin haze far off, a bluer night with
  pools of light on the ground under the lamps. **Westbay keeps the light it had** (`CITY_DAY_RIG`, `CITY_NIGHT_RIG`): its grade was
  tried twice before and the owner disliked both.
- **Levels** (`core/town/graphics.ts`): `leafyNear` (Thấp and Tối thiểu draw every tree in its far shape) and `grassShare` (0.12 / 0.2 /
  0.7 / 1 / 1 of the clumps).
- **At opening** the ground, the shade and the grass are made in slices behind the loading card (`groundSteps`, before the sea and
  the mountains).
- **Glitter as the camera moves.** The first version of the grass and the firs glittered: many thin stripes of strong contrast,
  thinner than a pixel. Counted with a camera slid 0.1 tile in 18 steps, pixels that turn from light to dark and back four times or
  more: see the table. Fixed by wider and fewer blades, a soft step from root to tip, fewer and softer folds on a fir, leaf next to
  leaf closer in tone. What is left is mostly the edges of crowns. **A new plant: no stripe thinner than about two pixels at the
  usual zoom, no strong step between neighbours.**

Measured on 2026-12-23 against the commit before (7cfdd1b0), same six spots at 1280 × 720, noon and night. Triangles of the scenery only
(everybody hidden: who happens to walk by changes the whole count by a third):

| Spot | Thấp, before → now | Cao, before → now |
|---|---|---|
| The square | 460k → 338k (−27%) | 675k → 811k (+20%) |
| Homes | 487k → 361k (−26%) | 723k → 891k (+23%) |
| A wood | 400k → 293k (−27%) | 638k → 899k (+41%) |
| The square at night | 456k → 336k (−26%) | 494k → 592k (+20%) |
| Westbay, a street | 609k → 539k (−11%) | 1,126k → 1,461k (+30%) |
| Westbay, the park | 660k → 574k (−13%) | 1,327k → 1,783k (+34%) |

Draw calls are about the same. Graphics card time at Cao on the PC of the owner's (RTX 3060 Laptop, another session's 3D page running
beside it, two runs each in turn, median ms): homes 7.6 / 5.6 → 6.2 / 5.4, Westbay's street 7.5 / 8.4 → 7.0 / 6.0, **Westbay's park 6.4 / 6.9 →
7.6 / 9.9: heavier there**. Drawn by the CPU alone at Thấp (a very weak machine's worst case, 640 × 360): the square 124 → 94 ms, homes 134 →
108 ms, Westbay's street 135 → 138 ms. Opening: the same within the noise (town 3.1–3.4 s → 3.2–4.1 s, Westbay 2.7–3.7 s → 2.6–3.2 s).
None of this says how a weak laptop or a phone runs it.

Glitter (share of the picture's points that turn back and forth four times or more): homes 2.6% → 2.7%, a wood 0.6% → 2.0%, Westbay's street
1.0% → 2.9%, its park 0.8% → 2.6%. So more than the smooth balls before, less than the first version (3.1–4.2%).

Traps found on the way, each with a test or a comment where it bites:
- A mesh's culling sphere is made BEFORE `count` is cut to the level's share, else beds of flowers blink out when the level is raised.
- `mats.tree` throws its shadow from its far sides only: an open cone (a fir's skirt) throws none until it has an underside, and one that
  follows the ragged hem glitters.
- The tree shapes are shared by every group of trees: a group's `dispose` leaves them, `freeTreeShapes` lets them go with the stage.
- `landmarks.ts` sits in the `town-land` chunk (vite.config.ts) because the far city reads it: outside it the chunks import each other
  in a circle (`node scripts/smoke-build.mjs --circles`).
- A lamp's milky glass is told from every other yellow bulb by `C.glow` itself: do not give another light that colour.

Seen by an agent in still pictures only (day, night, dawn, dusk, rain, phone width, a new town and a full one, both worlds).
**Nobody has watched it move, played it on a weak laptop or a phone.** Known and left: the pond, Westbay's box buildings, its lawn's
strong green, the rain's flat grey, the park stage indoors (`interiors/recipes/d.ts`, still the old plants), and a hitch when day turns
to night (the sun's shadow goes off and every lit shader is made again: it was so before).

## 58. What the town downloads for somebody who was never in Westbay (2026-12-25)

- The town no longer fetches Westbay's long stories for a learner who has never been there. The rest it loads, its pictures and its
  people are as before. The study pages read the town's progress through `core/town/progressRead.ts`, not `store.ts`.
- Fetching the bus's road to Westbay or the residents' avatars earlier was tried and taken out: no gain past the noise, and a failed
  early fetch left Westbay without its styles. Numbers and method: docs/performance.md.

## 59. Westbay's blocks from a model kit; its clouds, sky and sea from low down (2026-12-25)

Owner, next to afkcity.com: "model nhà/landmark, cảnh vật,... đều đẹp hơn"; after a trial district: "Làm cả thành phố".

- **The kit**: Kenney's "City Kit (Commercial)" 2.1 (kenney.nl, CC0), 34 buildings. `node scripts/city-kit-pack.mjs "<kit>/Models/GLB format"`
  packs them into `cityKitData.ts` (names, sizes, palette) and `cityKitBytes1–3.ts` (geometry, base64; three files so that
  each chunk stays under 500 kB). About 330 kB gzipped in all. Faces the kit lays flush over one another are lifted a hair
  apart there (they flickered). The kit itself is not in the repo.
- **Loading** (`cityKitStore.ts`): fetched with Westbay's page (`TownRoute.tsx`), before the city is built. Not on the graphics
  levels Thấp and lower. Without it (those levels, a failed load, over 12 s) every block is built the old way (`midrise.ts`,
  `towers.ts`). The level is looked at again each time Westbay opens.
- **Building** (`cityKit.ts addKitBuilding`): the model that best fits the block's ground and height, scaled, turned, painted in one of
  the city's skins; a wide lot takes two, and
  where ground is still left open the lot gets a low yard wall, since the collider covers the whole lot. The block's ground, colliders and height rules did not change. The corners go into the chunk's own
  `Facades` buffers (no draw call more), shared between triangles: from then on the chunk has an index. Each pane carries a
  number, so windows light one by one (`materials.ts`, `aFacade.x` -2 a pane, -3 the rest). The far city uses the kit's
  low-detail blocks. Towers with a silhouette of their own stay code-built; the braced tower and the Needle are new.
- **Clouds, sky, sea**: a city's clouds keep past its hills or out at sea (`clouds.ts` `away`), cumulus stands low on its sky (`skyDome.ts` `banks`)
  in place of the drawn ridges, its day air is paler, the far sea calmer.
- **Weight** (software-free headless Edge, one view each): Vừa +20 to 30% triangles over the whole city, about +12% in a street; Thấp none of the
  kit. No weak laptop or phone was tried.

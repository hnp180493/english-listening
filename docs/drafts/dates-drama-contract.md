# Contract for the four content sessions: dates 4–10 with drama (2026-12-22)

For whoever writes `src/data/romance/{cafe,clinic,friend,office}.ts`. The engine session owns the rest. Checked by
`src/core/town/datesDrama.test.ts`, `romanceBranch.test.ts`, `romance.test.ts` (run these three, `--maxWorkers=2`).

**A date that goes badly.** The option that ends it has `rejoin: 'end'` and `sets: ['<placeId>-bad-<n>']`, n = the date's
number. These names replace the drafts' own; nothing else may start with `<placeId>-bad-`:

| Draft | Flag | Draft | Flag |
|---|---|---|---|
| `cafe-out` | `cafe-bad-7` | `left-mia` | `friend-bad-7` |
| `not-played` | `cafe-bad-9` | `mia-break` | `friend-bad-9` |
| `kim-shout` | `clinic-bad-6` | `duck-hard` | `office-bad-5` |
| `walsh-late` | `clinic-bad-9` | `me-or-phone` | `office-bad-8` |

The very next scene must name the flag (`if`): a line of the next date, or the make-up date. The engine reads the same flag
for her mood (hurt that day, no "love" from the date); content writes nothing for that. Other flags keep the drafts' names
(`ben-cover`, `stay-yes`, `duck-lent`…).

**A make-up scene** is one more entry of `moreDates`, right after the date it mends, id `<placeId>-date-<n>b`, with
scene-level `if: '<placeId>-bad-<n>'`: only `clinic-date-6b` and `friend-date-9b`. Not in `mends` (that is for after a refused
proposal). It cannot go badly, has no number in the Sổ tay ("Hẹn hò với Kim") and does not count in "9/10". The seven
others stay `<placeId>-date-4` … `-10`, in order, without a scene-level `if`.

**Option ids.** An option that no longer means what it meant takes a NEW letter: saved games remember the old ids, so reusing
one would set a flag nobody chose. `<sceneId>-<letter…>`, unique on the route. Scene ids never change.

**Limits.** At most 9 trunk lines on any way through (narration counts; `if` / `unless` twins count once), at least 4; at
most **33** spoken lines in the whole date, every branch and the learner's options counted (was 26); 4 spoken lines in a
reply; two choices on the trunk and one level inside an option; points within ±30. A key line (`hear`) is `who: 'them'` and has
a `heard: true` option that pays more than every `heard: false` one. Dates without a key line: only the ones the drafts leave
without (`NO_KEY_LINE` in `datesDrama.testkit.ts`). `careful` only in a reply.

**A third person** is only `who: 'other', as: '<place id>'` on their lines: Ben `shop`, Leo `square`, Grace `home`, Sam
`station`, Tom `board`, Daniel `school`. The stage will read them from the lines: everybody who can speak in the scene stands
there from its first line, and walks off once no line of theirs can come any more on the way being played (so their last line
belongs before the exit you tell). No new field: tell a late arrival or an exit in narration. People
who are only told about get no line. A line of theirs that sets a face, or is a key line, does nothing: don't.

**Where.** In `src/data/romance/places.ts` change only your own woman's lines (a spot for every date, `6b` / `9b` too). For
`friend-date-9b` use `district('homes')`, the lane the learner's house stands on: the house may not be bought yet, and a
scene placed at `myhome` would wait for it.

**Do not** touch the shared tests or the testkit, engine code, `personas.ts` / Nhắn tin, dates 1–3, `endings` / `mends` /
`ends: 'part'`, Lily or Zoe, `docs/town.md`; do not make clips or remove old ones. The tests of the old date 8 → 9 line switch
themselves off once your route sets a `-bad-` flag. If a limit does not fit, report it instead of editing the test.

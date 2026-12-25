# Shipped Gemini audio (pre-generated clips)

The owner chose Gemini's voice (Kore) after comparing Windows, OpenAI and Gemini by ear, and asked for the
built-in content's audio to be generated **once** and shipped with the app, so playback costs nothing, needs no key
and starts at once. This page covers the offline tooling: the inventory, the generator, compression and the
manifest. Playback routing (which playback uses a shipped clip) lives in `src/core/tts.ts`,
`src/core/audioManifest.ts` and `src/core/audioKey.ts`.

## What gets shipped

```
public/audio/<key>.mp3      one clip per (mode, text): MP3, MPEG-2 Layer III, 24 kHz mono, CBR 40 kbps
public/audio/manifest.json  { version, voice, styleVersion, model, voiceName, format, generatedAt,
                              clips: { [key]: { f: "<key>.mp3", d: <duration ms>, src: <first source>,
                                                v?: <speaker's Gemini voice>, eng?: "kokoro" } } }
```

- **`audio/clips.json`** (2026-12-25): the web build writes the manifest a second time in a short form
  (`scripts/compactManifest.mjs`: the keys as one string, the durations, how many clips each source has, the Kokoro
  keys), and the app asks for that one: 690 kB / 380 kB gzipped instead of 2.9 MB / 610 kB. The build stops when a clip's
  file is not `<key>.mp3`. The dev server and a missing `clips.json` use `manifest.json`, which still ships (tabs of an
  earlier deploy read it); the portable file keeps its inline copy. The service worker treats both the same and reads
  both, so a clip kept under one is carried over to the other. A new field the app needs at run time goes in both.
- **Key**: `audioKey(mode, text)` in `src/core/audioKey.ts`. It is a hash of the voice id (`gemini-kore`),
  `AUDIO_STYLE_VERSION`, the mode (`connected` / `careful`, or `plain` for a playback without a mode) and the exact
  text, trimmed. The router computes the
  same key from what it is about to speak, so a clip is found with nothing but the text. Rate is **not** part of
  the key, because the player applies `playbackRate` (pitch preserved) to the same file.
- **When keys change**: any edit to a played text (content, decoder rules, `say`) gives a new key, so that clip
  is missing until the generator runs again. Old files are left out of the manifest; `--prune` deletes them.
  **Orphans (2026-12-19):** 2,934 such files (46 MB, mostly Westbay's Kokoro clips of the people moved to Gemini and
  the town's first clips before every person had a voice of their own) were deleted at the owner's word ("ok xoá đi"),
  the Kokoro ones too: GitHub Pages publishes at most 1 GB. Delete new orphans the same way once in a while; they are
  only in git history from then on.
  Editing `CONNECTED_STYLE` / `CAREFUL_STYLE` does **not** change keys. Bump `AUDIO_STYLE_VERSION` and the pin in
  `src/core/audioInventory.test.ts` together, then regenerate everything.
- Vite serves `public/audio/` as `/audio/` and copies it to `dist/`. `npm run portable` inlines the manifest and
  copies the files next to the HTML (`scripts/build-portable.mjs`, `scripts/portableAudio.mjs`).
- The manifest is rebuilt from the files on disk on every generator run: a valid `<key>.mp3` whose key is in the
  current inventory is listed, anything else is not.
- **`generatedAt`** changes only when the clips do (a file written in that run, or another set of keys / files:
  `manifestStamp`). `public/sw.js` names every learner's clip cache after it, so a new value drops their cached clips;
  a run that makes nothing, or only marks entries, keeps the old one.

## Voices: "Thị trấn" speakers (since 2026-11-14)

Everything above is spoken by Kore. In the town game every resident and the learner's character speak with their
own Gemini voice, so the learner hears many speakers instead of one.

- **Cast**: `src/core/town/voices.ts`. `CAST_VOICES` maps a place id (the resident who lives there) and `'player'` to
  a `CastVoice { voice, gender, accent? }`: `voice` is a Gemini prebuilt voice (`GEMINI_VOICES` in
  `src/core/ai/defaults.ts`), `accent` an optional short English note ("light British accent"; omitted = General
  American), `gender` picks a browser voice when no clip exists. `voiceOf(line.who, episode.placeId)` gives the voice
  of a story line ('them' = the place's resident, 'you' = the player, a place id = that resident).
- **Key**: `audioKey(mode, text, voice?)`. The hashed string is `<voice id>|<style version>|<mode>|<text>`. The voice
  id is `gemini-kore` for no voice, or for Kore with no accent, so **every key made before voices existed is
  unchanged** (pinned in `audioKey.test.ts` against real keys from `public/audio/manifest.json`). Any other voice is
  `gemini-<voice lowercased>`, plus `~<accent>` when there is one (`clipVoiceId`). The same words by two speakers
  are two clips. (Sarah of the office has Sulafat since the voices were spread out; before that she shared Kore's clips.)
- **Style**: `clipStyle(mode, accent)` (`audioInventory.ts`) = the mode's style; with an accent, "American English"
  becomes "English" and ", spoken with a <accent>" is appended (`styleWithAccent` in `audioKey.ts`). The generator
  and the app's live AI voice send the same string, so an AI clip made in the app and a shipped clip sound alike.
- **What a story line plays**: `storyLinePlayback(line, episode, mode)` in `src/core/town/storyAudio.ts` returns
  `{ text, mode, rate?, voice }`. `connected` = the same text dictation plays for a sentence (`dictationAudio`: `say`,
  else the decoder's `speakText`, else the text); `careful` = the written text at `CAREFUL_RATE`. The town UI calls
  `speak(p.text, { mode: p.mode, rate: p.rate, voice: p.voice })`; the inventory lists exactly these (source `town`,
  part `main` / `careful`, entries carry `voice` / `accent` when not the default), so the two cannot disagree.
- **Routing with a voice** (`SpeakOptions.voice`, `src/core/tts.ts`): the shipped clip for `(mode, text, voice)`;
  else, only with voiceEngine `'ai'` and on a click, `aiSpeak` with the speaker's Gemini voice (a non-Gemini provider
  keeps its own voice; the accent still goes into the style) — the voice and style are part of the AI cache key and
  of the per-text breaker key; else the browser voice, chosen by `pickSpeakerVoice` (an English voice of the
  speaker's gender guessed from its name, natural voices first, the accent's language preferred, speakers of one
  gender spread over the good voices; the learner's own voice when none is known to match). Every rule above holds
  per voice: a shipped text is never paid for, auto playback never makes a new request (a clip made for another
  speaker does not count), `prefetchSpeech(texts, { mode, voice, after })` arms clips for that voice only.
- **Manifest**: entries of a voiced clip also carry `v: "<voice>"` (for people reading the file; the app ignores
  it). The header's `voiceName` stays Kore, the default voice.

**Adding a character**: add a `CAST_VOICES` entry (a voice from `GEMINI_VOICES`, the gender, an accent note if any)
and its lines in `src/data/townStories.ts`; run `npm run audio:inventory` (counts per voice) and
`npm run audio:generate -- --dry-run`, then the owner runs the generator with his key. Changing a voice or accent
changes the keys of every line that character says: the old files drop out of the manifest (`--prune` deletes them)
and new clips are made. The generator stops before any request when an inventory voice is not a Gemini prebuilt
voice.

## The study part's optional clips (2026-12-23)

Four groups for the redrawn practice pages (`src/core/studyVoice.ts` `STUDY_CLIP_GROUPS`; owner, 2026-12-23: "cần
generate clips thì mày cứ bổ sung vào tao sẽ generate clips sau"). Optional like Westbay's: an ordinary run neither
makes nor counts them. In the order worth making them (dry run of 2026-12-23: 1,517 clips, about 49 minutes of sound):

| `--source` | clips | voice | what it is for | without the clip |
|---|---|---|---|---|
| `study-spots` | 590 | Kore, careful | "Rõ từng từ" of ONE place, in the explanation of a checked sentence (`SoundNotes`): `Did you` said clearly, then `didja` as in the sentence. Text = `citationText` ("Did, you"), several words only: a lone weak word said alone would be its strong form | the browser's voice says it |
| `study-pairs` | 249 | Fenrir, plain | Phân biệt âm: every other question in a man's voice | Kore, as before |
| `study-sentences` | 300 | Fenrir, connected | the 300 sentences, every other time one comes back in Ôn tập | Kore |
| `study-phrases` | 378 | Fenrir, connected | Cụm từ, phrase and example, the same way | Kore |

- **When the second voice speaks**: `secondVoiceFor(mode, text, turn)`. Only when that very clip is in the manifest,
  and never when the learner chose the browser voice, so nothing changes until the clips are made. The turn is every
  other meeting (`isSecondVoiceTurn`), never the first.
- **Why Fenrir** and not Puck: the checkup is read by Puck and Charon. Practising with the test's own reader would
  lift the score without better listening (`studyVoice.test.ts` holds this).
- Whether several voices teach better than one is **not settled** in the studies read for this
  (docs/drafts/study-ui-research/README.md): it is here because nobody outside the app speaks in Kore's voice, not
  as a proven gain. Make `study-spots` first, then `study-pairs`, and judge by ear before the other two.

`study-spots` is made only with `--raw`, then cut with `--cut-packs --per-line` (next section; a `--bundle` run without
`--raw` skips it). The other groups, on a free key (10 requests a day), once a day until nothing is left:

```
node scripts/generate-audio.mjs --source study-pairs --mode sequential --bundle 4 --limit 10 --concurrency 1
```

### study-spots packs (2026-12-23)

A line here is a few words said one by one ("Turn, it"), and an ordinary pack of them could not be cut. Nine packs
(45 lines, asked for the ordinary way) were made and measured; the numbers are `scripts/spot-cut.fixture.json`.

- **What was on the tape**: 33 of 45 lines said whole, as lines of their own. Gemini read lines cut from one sentence
  as that sentence: "Turn, it" + "it, off" came back as "Turn it off" (pack 1: three sentences for five lines), and the last
  line was left out ("eat, yet", "her, about"). Pack 9 says "found his Salt … and": every word is there and there are
  five neat groups, two of them wrong. So Whisper was not deaf in pack 1: the words are missing. The three packs whose
  lines do not run on into each other (4, 6, 7) are whole, 15 of 15; the other six 18 of 30.
- **The cut** (`scripts/spot-cut.mjs`, only packs whose lines are all `study-spots`; the silence splitter never cuts
  them): Whisper hears the whole pack; a line is placed where a stretch between two quiets of 700 ms or more holds
  exactly its words (`placeSpots`; a pause inside a line may be longer than one between lines, as in pack 6); each
  piece is cut out and **heard again alone** (`small.en`, then `base.en` when the first does not write the line),
  and kept only when it says the line's words and nothing else. A line Whisper did not place, in a pack whose k − 1
  longest quiets stand clear, is proposed by its number and judged the same way. The 35–150 ms a character check does
  not fit such short lines; speech per letter (50–300 ms) takes its place.
- **Long pauses inside a line** are shortened to 600 ms, in the middle of the quiet ("Get, … in" had 1.8 s).
- A pack with a doubtful line is refused whole (`packs/left`, with each line's reason); `--per-line` keeps its sure
  lines. Without Whisper the packs stay where they wait.
- **How a pack is asked for now** (`unchainSpots`, `SPOT_STYLE_EXTRA`, `spotLine`; no clip key changes): no two lines
  of one sentence in a pack while others are left, no word shared with the line before, a full stop after each line, and a style that
  says it is a word list, with no line joined and no word left out. The packs hold `study-spots` lines only.
- **The first full run (2026-12-24, 108 packs of 5)**: no list was said twice and few words are missing, but Gemini now leaves 0.7–1.8 s
  between the words of a line, not the half second asked for. In 42 of the 53 packs left (20 of the 22 refused whole) every word
  is a group of speech of its own; Whisper stretches its words over those quiets, and the first cutter, seeing several
  ways to share them out, refused ("có hai chỗ…"). Now such a pack is placed by counting (`by: 'count'`); in the others the
  best way wins (most lines, least speech left over, longest quiets at the line ends) unless another is as good; and
  a line Whisper wrote wrong is what lies between its placed neighbours. Every piece is still heard again alone.
  Of the 157 lines the first cut of that day left, it takes 144; 13 stay out (7 heard as other words, 2 run together, 3 of one pack that cannot be told apart, 1 with too much sound).
- **To go on**: `--raw --bundle 5`, then cut; lines of `packs/left` are cut again with `--from-left`, and a line that has a clip is neither heard nor written again:

```
node scripts/generate-audio.mjs --only study-spots --mode sequential --raw --bundle 5 --limit 10 --concurrency 1
node scripts/generate-audio.mjs --cut-packs --per-line --packs Kore-
node scripts/generate-audio.mjs --cut-packs --per-line --from-left --packs 2026-12-24T08-
```

### study-pairs and study-phrases packs (2026-12-25)

Two trial packs of each group (Fenrir, `--raw --bundle 5`); one of two failed in each, for different reasons
(`scripts/study-cut.mjs`, `study-cut.test.mjs`, measured numbers in `study-cut.fixture.json`):

- **Pairs: Gemini left lines out.** Three of five sentences are on the tape ("I can come to the party.", "She can
  drive.", "She can't drive."), with about 4 s of room noise between them; "I can't come to the party." and the last line
  were never said. The cutter is right to refuse, and nothing in it can help. `packBundles` now keeps the two sentences
  of a pair in different packs (`partPairs`), at no extra request. That the twin is the cause is a GUESS from one pack
  (the other pack held twins too and was said whole): **not tried on Gemini yet**. The proof is 4 requests
  (`--only study-pairs --raw --bundle 5 --limit 4`): the group goes on when all 4 packs hold five lines.
- **Phrases: all five lines are on the tape**, apart by 0.8–1.5 s. The cutter refused them: a lone "gonna" takes 0.34 s,
  1.83 × the pace of a pack with whole sentences in it, and Whisper writes it "Genna". A pack of phrases the silence
  splitter refuses is now cut at its k−1 longest quiets when they stand clear of the rest, and each stretch must hold
  words more like its own line than like any other line of the pack (`placeByQuiet`; a phrase of up to 12 letters needs
  half its letters and at most 650 ms a word, a longer line 0.75 as before). A very short phrase is not refused for ms
  per letter ("cuz"). Counter-check on 11 packs with wrong scripts (neighbours swapped, a line moved on): 0 of 99 taken.
  From the refused pack 4 of 5 lines are cut; "Do yuh wanna grab some lunch?" is 44 ms under the fastest pace allowed and
  waits to be made again. The way these packs are asked for is unchanged.

**Second look, same day (104 Fenrir packs).** With the twins apart, none of 38 `study-pairs` packs lost a line. Three
changes for the rest (`placeByQuiet`, now used for `study-sentences` too; not for the pairs, where "I can…" is nearly "I
can't…"):

- **A line Gemini left out no longer costs the pack.** "dunno" (before "I dunno where he went.") is not on its tape: 1.6 s
  of silence between its neighbours. The stretches that are there are matched to their lines, in order, a sentence at 0.9
  or more; only the missing line is asked for again. One sentence pack of 60 lost a line the same way.
- **A phrase and its own example go in different packs**, phrases and sentences in turn (`partPhrases`). Not tried on
  Gemini; no request more than before.
- **The pace floor stays 40 ms a letter for these lines too** (`STUDY_MIN_MS_PER_CHAR`, its own name, the value of
  every other cut; 38 was tried, 11 more lines of 38 on that day's packs, and the owner kept 40 on 2026-12-25: a line
  under 40 is whole, but it is asked for again, not shipped). The floor keeps
  RUSHED lines out; a cut-off line is caught by the words heard and the abrupt-end check. Fenrir is quicker than Kore on
  the same sentences (median 50 against 58), 7.6 % of his lines are under 40.

### One-line packs of a word or two (2026-12-25)

"Oh.", "No!", "Yes.", "Yay!", "One. Two." asked for alone take 0.7–1.3 s a word and were refused every day for more than
150 ms a letter. On the Whisper path a one-line pack of at most two words and 12 letters that is too SLOW is now kept
when a model hears exactly the line (`heardAlone`) and the tape has no more stretches of sound than words, at most 1.4 s a
word (`loneShortOk`). The too-fast side and the abrupt-end check are unchanged. Of the 7 packs refused that day it takes
6; Achird's "Yay!" stays out: 0.2 s of another loud sound comes before the word, which Whisper does not write.

The four study-spots lines refused on two takes, measured against the clips already kept (Kore):

- "her, I'll" heard "her aisle" / "isle": the same sound, accepted now.
- "been, up" heard "Ben": NOT accepted. The vowel is the one of "rest" (F1 625 and 708 Hz on the two takes; "rest" 728),
  not of the kept "hasn't, been" (419) or "it" (481).
- "an, online", "an, old" heard "and": NOT accepted by rule. The kept "an" clips (only four) and "and" clips overlap in the
  strength of the last release, so the numbers cannot say whether there is a d. A person has to listen.

## The café counter's optional groups (2026-12-15)

The café deepening (docs/town.md §16) adds two optional groups, made only with `--source` like Westbay's (an ordinary
run neither makes nor counts them; a line without its clip plays the resident's browser voice, never the paid one):

| group | what | clips |
|---|---|---|
| `cafe-reactions` | what a customer says after a tray (`CAFE_REACTIONS`: per resident 5 thanks, 5 "not what I asked", 1 "too late", 2 for a regular, 2 praising a long combo), connected only | 180 |
| `cafe-menu` | the 168 later orders `cf-<place>-11…24` (connected + careful = 336) and the second line of the 36 with a correction (`cf-…#then`, connected + careful = 72) | 408 |

All in the twelve residents' own voices. The first 120 orders (`cf-<place>-1…10`, 240 clips) stay required, as before.
To make them (cmd; the key is the owner's, `KEY_CUA_MAY` is a placeholder; one request makes 4 clips, so about 147
requests in all, spread over days on a free key; reactions first because the owner hears them every customer):

```
set GEMINI_API_KEY=KEY_CUA_MAY
node scripts/generate-audio.mjs --dry-run --source cafe-reactions,cafe-menu
node scripts/generate-audio.mjs --mode sequential --bundle 4 --raw --concurrency 1 --source cafe-reactions
node scripts/generate-audio.mjs --mode sequential --bundle 4 --raw --concurrency 1 --source cafe-menu
```

then the cutting session (no key): `node scripts/generate-audio.mjs --cut-packs --source cafe-reactions,cafe-menu`.

## Westbay's voices: optional groups (since 2026-11-30)

The owner, 2026-11-30: "làm bộ khung đi, sau này tao bổ sung clips sau, không có clips thì dùng giọng trình duyệt, có
thì dùng giọng gemini, ở thành phố có icon setting cho dùng giọng trình duyệt hoặc giọng gemini luôn". Until then the
city's people always spoke in the browser's voice (owner, 2026-11-25); that rule is gone.

- **Voices**: `src/core/town/cityVoices.ts`. `CITY_VOICES` gives every person of Westbay and every voice only heard
  there (Bay FM, the tannoy, Kemp, Lyle, Mrs Penrose, the callers…) a Gemini voice and a short note on how they
  sound (`accent`, e.g. "quick, chatty, cheerful voice of a taxi driver in his thirties"; Gianna "with a light Italian
  accent"). The town has 14 of the 30 voices, so the city reuses them where nobody meets: `cityVoices.test.ts` checks
  on the real content that two people who speak in the same scene, job or drama scene never share a voice, nor a
  Westbay person with a town resident they speak with, nor any two the learner can date at once (the group scene).
  People nobody knows (a dispatch caller, a shift's customer, a taxi fare) get one of a pool by their id
  (`anonVoice`), their manner in the note (hurried, mumbling, a bad line). A forged line (Act III `JobLine.as`, the
  pirate station's fakes, `sam-fake` / `tom-fake`) is clipped in the voice of the one it pretends to be: the giveaway
  is in the words.
- **Lines**: `src/core/town/westbayLines.ts` lists every FIXED line they say, with the exact connected text the player
  sends, in six groups (inventory sources): `city-scenes` (talks, episodes, visits, long stories, outings, festivals,
  overheard talks, rides), `city-jobs` (job lines, the job caller's fixed phone lines), `city-dispatch` (callers of
  phone two, the drivers' fixed radio lines), `city-shifts` (shift requests, taxi fares), `city-romance` (courtship
  and married life with a Westbay partner, Westbay people in any drama, the registry, the group scene, the
  anniversary), `city-radio` (Bay FM's written segments, the call-in show, the pirate station 91.5). Never: what the
  game makes from its state (Bay FM bulletins, traffic, asset reports, a `{time}` / `{place}` / number filled in).
  The scanner is the exception since 2026-12-12: group `city-scanner` lists every filled line the templates can say
  (`scannerClips.ts`), so those clips can be made. Until they are, the scanner stays the browser's voice.
  the learner's own lines, the careful "Rõ từng từ" version.
- **Optional**: `OPTIONAL_CLIP_SOURCES` / `isOptionalClip` (`audioInventory.ts`). An ordinary
  `npm run audio:generate` neither makes them nor counts them as missing; `--source <group>[,<group>]` (or `--with`)
  adds those groups, `--source all` every one. `--dry-run` prints, for each group, the clips still to make,
  characters, minutes of sound, the time at 10 a minute, and the voices. A clip already made stays in the manifest
  whether or not its group is asked for.
- **Playing**: one decision, `westbaySpeakVoice(clip, text, fallback)`: the Gemini voice when the manifest has that
  clip and the learner wants the clips; else the browser voice the line always had (`scene-<who>`, so each person
  keeps their browser voice). Always `browserOnly`: a Westbay line without its clip is never sent to the paid AI
  voice. A clip can be neither quieter nor cut in pieces, so these stay the browser's: a talk overheard from a distance
  in a job (`volume` below 1), a broken radio line said in pieces, an overheard talk muffled by rain, a Bay FM filler
  broken by a storm. A clip carries rate (the speech level's speed) and plays one line at a time (a job's threads are
  heard one at a time anyway). A dispatch caller's or radio caller's manner is in the clip's note instead of a loudness.
- **Setting**: the HUD's one "Cài đặt" button (gear; `features/town/TownSettingsButton.tsx`, owner 2026-11-30: "nhét
  chung mấy cái nào là setting cho gọn cũng đc, ví dụ âm thanh"; it replaced the sound button in the town and in
  Westbay and also holds the game's sound and, in the town, the residents' greetings). In Westbay: "Giọng
  Gemini (câu nào có clip)" (default) / "Giọng trình duyệt", per browser (`townUi.cityVoice`, device-local), with how
  many of the city's lines have a clip ("0 / 6.500 câu có clip"; made = the manifest's `src`, total =
  `westbayLineCount`). Cài đặt's voiceEngine 'browser' wins over both.
- **The town's "cảnh nghe"** (benches, the evening get-togethers; owner, 2026-12-15: "làm giọng gemini đi", reversing
  the browser-voice-only rule of 2026-11-25): the town residents' lines of `OVERHEARD_SCENES` and `EVENT_SCENES` are the
  optional group `town-scenes` (`src/core/town/townSceneLines.ts`, 300 clips, 375 since 2026-12-16 with the residents' lines in
  Westbay's festivals and courtships, ~15.5k characters, ~21 min of sound,
  13 voices). Each resident speaks in their own `CAST_VOICES` voice and accent note, as in their episodes (the same
  clip key, so a line shared with an episode is one clip). `sceneLinePlayback` plays that clip when the manifest has it
  (`townSpeakVoice`), else the browser voice, always `browserOnly`; Cài đặt's voiceEngine 'browser' wins. The careful
  "Rõ từng từ" version, a heard-only speaker, the learner and Bay FM (Westbay's: `city-radio`) are unchanged. To make
  them: `node scripts/generate-audio.mjs --source town-scenes --bundle 4 --raw` (sequential, one session; another cuts
  with `--cut-packs`); `--dry-run --source town-scenes` first. Only the Westbay voices of Bay FM there follow the rule above.
- **"Trong game: nghe 1 lần là đúng"** counts each fact in the row of the voice that really spoke it
  (`noteHeardVoice` from `SpeakOptions.onVoice`).

To make one group, in cmd (the key is the owner's; `KEY_CUA_MAY` is a placeholder):

```
set GEMINI_API_KEY=KEY_CUA_MAY
npm run audio:generate -- --dry-run --source city-dispatch
npm run audio:generate -- --source city-dispatch
```

On a free key (10 TTS **requests** a day): prefer bundle so one request yields several clips (see "Bundles" below),
`npm run audio:generate -- --mode sequential --bundle 4 --limit 10 --concurrency 1 --source city-jobs`, once a day.
Packs of 4 since 2026-12-06 (owner): with packs of 5 the town's rewritten lines (short, several full stops inside)
left about 29% of packs for the next run (two ways to cut); fewer lines a pack leave fewer quiets to choose from.
Counts on 2026-11-30 (dry run): city-scenes 2,210 clips / 125,498 characters (~162 min); city-jobs
1,729 / 97,399 (~125 min); city-dispatch 159 / 6,845 (~9 min); city-shifts 224 / 17,608 (~22 min); city-romance
1,955 / 89,095 (~117 min); city-radio 226 / 12,664 (~17 min); 6,503 clips in all.

### Bundles (`--bundle N`)

One request speaks up to N lines of one voice and style, asked to leave a long quiet between them; the reply is cut
into one clip per line. Westbay over-splits at `--bundle 20`; start at 5.

- **The splitter** (`scripts/audio-lib.mjs planBundleSplit`, rewritten 2026-12-04): every quiet of 250 ms or more is a
  candidate boundary, and the boundaries are chosen together, each line kept near the pack's pace (a line's pace may
  be 0.55–1.8 × the pack's) and the breaks on the longest quiets. The same search is run again with each chosen
  boundary forbidden; when the runner-up scores within 1.2 × the winner (`BUNDLE_SPLIT_MARGIN`) the reply could be cut
  two ways and the split is **refused**, never guessed. A cut faster than 40 ms a character
  (`BUNDLE_MIN_MS_PER_CHAR`, faster than any shipped clip) or outside 35–150 ms a character refuses the whole pack.
- **Breaths and sighs** (owner 2026-12-10, "mắc gì xoá, đang sinh động"): the pack prompt (`BUNDLE_STYLE_EXTRA`) asks for
  two seconds with no words between lines but no longer forbids breath noise; a line is acted as it would be alone,
  with a breath or a sigh where its feeling calls for one. From 2026-12-03 it asked for "no breath noise", and Lily's
  "Yeah, I'm fine. Just a long day, I guess." lost the sigh its solo clip had. The prompt is not part of any clip key:
  only clips made from now on change. The splitter (`findBreaths` / `attachBreaths`) takes a short soft sound alone
  in a quiet (at most 900 ms, peaking 18 dB or more under the pack's loud end) as a breath: it is never a line and
  never splits the quiet round it into two candidate breaks, and it goes to the nearer line (a breath before a line
  is that line's, a sigh after it too; halfway, the next line's). It is not counted in the line's pace
  (`plan.lines[i].breathMs`). A whole line said as softly as a breath is taken for one: the pack then has a line too
  few and is refused, never cut wrong.
- **A refused or unsure pack writes nothing**: a pack of 4 or more lines is asked for once more as two halves (shorter
  packs, usually clearer quiets); a half that is refused, or a smaller pack, is left for the next run, where its lines
  are packed with others. No stop, no clip of a doubtful cut. `--no-halt-on-pack-fail` makes them one by one at once.
- **All or nothing**: a pack is kept whole or not at all. When a cut fails as it is written (too long for its words, a
  bad MP3), the clips of that pack already written in that attempt are deleted again, files and manifest entries, so a
  later run (which lists the clips from the files) asks for the whole pack again. The same in `--cut-packs`.
- **A halt** (exit 5, `<work>/bundle-halt.wav` + `halt-N.wav` for each cut and `bundle-halt.json`, for the owner to
  hear before more requests are spent) remains only for a failure that is not about the split: an API error (not a
  429), a reply that cannot be decoded, a cut count that does not match without a reason, a cut refused when it is
  written (too short / too long for its words, a bad MP3). Continue only after the owner's OK
  (e.g. `--no-halt-on-pack-fail`).
- **`--limit` with `--bundle`** caps TTS **requests**, not clips: each pack, each half of a refused pack, a single
  line and (with `--no-halt-on-pack-fail`) each one-by-one line counts one; what does not fit waits for the next run.
- **`--raw`** (with `--bundle`): only speak. Each reply is saved whole as `<work>/packs/<time>-<voice>-<n>.wav` + `.json`
  (its keys and texts) and nothing is cut; a later `--raw` run does not ask again for lines waiting there. It writes no manifest and
  reads what is waiting before it reads the clips (and once more after), so a `--cut-packs` run may work meanwhile. **Several `--raw` runs at the same time** (one per key): each reads what is
  waiting only at its start, so give each its own lines, else the same pack is asked for twice: `--who` with different
  Westbay people (add `--source all` for their optional lines), or `--only` with groups that have no line in common
  (`study-spots` and `study-pairs`; not `town-scenes` and `city-romance`, which share some). `--source` and `--limit`
  do not separate runs: `--source` only adds a group to all the required missing clips, so both start with the same packs.
- **`--cut-packs`**: no key, no request. Cuts every pack waiting in `<work>/packs` with the splitter and the checks
  above: a pack kept moves to `packs/done`, a pack refused (with its reason in the `.json`) to `packs/left`, and its
  lines are missing again for the next `--raw` run. So one session can speak (with the key) and another cut.
- **`--solo-after N`** (default 2, 0 = off): a line whose pack was refused N times (counted in `packs/left`) is asked
  for alone, one request, with the style of a clip made alone (no pause rule); a `--raw` run saves it as a pack of one
  and `--cut-packs` trims it with the same checks. Why (2026-12-09): lines with full stops inside ("Right. Of course.
  That's what I thought.") were refused in every pack, their own pauses looking like the gaps between lines; of 98
  lines left, 20 had been refused 3–5 times, each new pack a request lost. On that day 38 lines went alone.
- **"Checked" means pace and length, never the words**, for a pack the silence splitter cuts: a line Gemini skipped,
  reworded or ran into the next one passes when its length and pace look right, and can ship. Clips from the old
  splitter (before 2026-12-04, e.g. the 210 added by commit 82e1d234) are the most likely to hold such a cut. Only a
  pack cut by the Whisper rescue (below) has had its words checked.

### Whisper rescue (`--cut-packs`, 2026-12-10)

A pack the silence splitter refuses (two cuts nearly as good, a line off the pack's pace, a cut too fast or slow for
its words) was a request lost: 140 of 1,024 packs (~14 %) from 2026-12-04 to 12-10, mostly lines with dramatic pauses
inside ("Read it? Again? Not tonight.") as long as the gaps between lines. Now `--cut-packs` hands such a pack to a
local speech recognizer, which tells where each line's words end. The owner approved it: "Làm đi".

- **What runs**: [faster-whisper](https://github.com/SYSTRAN/faster-whisper), English model `small.en`
  (`WHISPER_MODEL`; ~3.9 s a pack of ~16 s on this laptop's CPU, `base.en` ~1.3 s), CPU, int8, through
  `scripts/whisper_words_worker.py` (WAV in, words with times out; the model
  loads once per run for all packs). No key, no network after the model's one download from Hugging Face into
  `.assets-try/whisper-models` (outside git; `WHISPER_MODELS_DIR` to move it, `WHISPER_PYTHON` for another Python).
- **Install once** (the Python Kokoro uses): `python -m pip install faster-whisper`. Its own audio decoder breaks on
  PyAV 19, so the worker reads the WAV with `soundfile` (already there for Kokoro). Without faster-whisper a cut run
  says so and leaves those packs in `packs/left` as before.
- **The silence splitter stays first.** A pack it cuts is cut exactly as before (the refactor keeps every cut
  identical); Whisper only ever sees what it refused.
- **Alignment** (`scripts/whisper-align.mjs alignWordsToLines`): Whisper's words and the pack's lines are reduced to
  letters (numbers spelt out, "$5" five dollars, "3.4" three point four, "Dr." doctor, apostrophes and punctuation gone) and aligned letter by letter, so a
  speakable spelling ("I dohn use them", "nodda rescue", "Jusst not forty-two") meets the plain English Whisper
  writes ("don't", "not a", "just not 42"). Words Whisper invents in the trailing quiet ("Thanks for watching.")
  are left out. Accepted only when every line's letters match at least 0.75 (`WHISPER_LINE_SIM`), no word of four
  letters or more of a line went unheard (a short respelling, "yuh", "kin", "Nah", often shares one letter with
  what Whisper writes), the last 8 letters before each break and the first 8 after it match at
  least 0.6 (`WHISPER_EDGE_SIM`), and no heard word spans two lines.
- **The cut** (`audio-lib.mjs planBundleSplitFromWords`): each break goes on the longest quiet (≥ 60 ms) between the
  end of the line's next-to-last word and the start of the next line's second word (± 200 ms), that ends after the
  line's last word starts and begins before the next line's first word ends. Not from the edge words alone: Whisper
  can stretch a word over the quiet (base.en: "and" at 11.68–13.38 s) or place it 0.3 s early, and then only a short
  dip inside a word is left. A second quiet there at least 0.6 as long is a guess: refused. The cut then goes through the same edge and breath handling as a silence cut (`bundleAnalysis`),
  and the same per-line checks (`bundleLineProblems`: 35–150 ms a character, not faster than the shipped clips).
- **Words that do not match are listed, never cut**: a line under 0.75, or a word Whisper did not hear, may be a line
  Gemini read wrong (or Whisper misheard it). The run logs it (`[Whisper nghe khác chữ]`) and the pack's `.json` in
  `packs/left` keeps it as `heardOff`, for the owner to listen to.
- **Records**: a pack Whisper cut has `cutBy: "Whisper, khớp ≥ …"` in its `.json` in `packs/done`, and `leftWhy`, the
  reason the silence splitter gave.
- **Run it** (no key needed, ~12 minutes for the 140 left packs; `--source all` so the Westbay lines in the packs are in the inventory): new packs, as
  before, `node scripts/generate-audio.mjs --cut-packs --source all` (Whisper on by default; `--no-whisper` = the
  silence splitter alone, `--whisper-model base.en` = the faster, less exact model). The packs already left:
  `node scripts/generate-audio.mjs --cut-packs --from-left --source all` (rescued packs move to `packs/done`, the
  rest stay in `packs/left` with the new reason). `--dry-run` with either says what would be cut and writes and
  moves nothing.
- **Measured** (2026-12-10, read-only copies of the real packs, `small.en`):
  - **Packs the silence splitter cut** (52 of `packs/done`, every 17th): Whisper cuts 49 at exactly the same quiets
    (0 ms apart), refuses 3 (Whisper misheard a respelt line, or a word: "Up yuh come" heard "I've become"), and cuts
    none differently. Its own word times put every one of 128 breaks inside or within 150 ms of the accepted quiet.
    The refactor of `planBundleSplit` cuts all 52 exactly as before.
  - **The 140 packs left**: 99 rescued, 41 still left: 18 by the pace checks after a sure Whisper cut (a line faster
    than the shipped clips, or outside 35–150 ms a character), 14 with two quiets alike at a break, 9 by the words
    (a weak break, a word unheard, a line heard otherwise). Of the 99, 85 are the silence splitter's own best guess,
    14 a different cut. `base.en` cuts the 89 packs both rescue identically.
  - **Each rescued clip heard alone** (408 clips written out, transcribed by `base.en`, a second ear): 382 hold
    exactly their line. None of the other 26 holds a word of the line before or after it: Whisper invented words
    in the quiet ("Okay. I want to approve this."), repeated the last word, or misheard one ("drawer" as "door");
    two were checked by their times, the word is inside the clip.
  - **Words that did not match in left packs** (4 packs with `small.en`, 12 with `base.en`): e.g. "Could we see a
    menu" heard "Can we see a menu", "I said the pier" heard "the pure", "Out of sight." heard "I'll just",
    "the whole town" heard "the hotel". Some are Gemini's, some Whisper's: listen before remaking.
  - Nobody has listened to a rescued clip yet.

### Per line (`--cut-packs --per-line`, 2026-12-17)

A pack is no longer lost for one doubtful line. With `--per-line` (Whisper path only; `--packs a,b` limits it to packs
whose name has a piece), `planBundleSplitFromWords` gets `partial: true`: the lines Whisper heard surely are cut, the
others are left. A line is surely heard (`whisper-align.mjs trustedLines`) when it matches at least 0.9
(`WHISPER_LINE_SIM_PER_LINE`, stricter than the 0.75 of a whole pack, because nothing vouches for the rest), no word of
4+ letters is unheard, and the breaks on both sides have their edge words matching (≥ 0.6) with no overlap; a break with
no quiet or two alike leaves the two lines round it (a stand-in cut keeps the others' edges put). Each kept line must
also pass the same pace checks as before; the rest stays missing. A pack that still has lines without a clip stays in
`packs/left` with `partial: { cutBy, keys, left }`; once every line has a clip it goes to `packs/done`. Lines that
already have a clip are never written again. Thresholds are unchanged. Checked 2026-12-17 on the 13 packs of `left`
that still had missing lines: 17 clips, each transcribed alone by small.en and base.en. Two of the 19 first cut were
taken out again (a take saying "It's still…" for "Still…", a "Higher" heard as "Hire" / "Hi").

### Remaking chosen clips (`--keys k1,k2`)

`--keys` asks again for exactly these clips (keys of the inventory: the admin `?who=` page and `<key>.mp3` show them),
each alone in its own request with the style of a clip made alone (no pack rule), always sequential. Before any
request, each key's `public/audio/<key>.mp3` and kept `.audio-gen/wav/<key>.wav` are **moved** (renamed, never deleted)
to `.audio-gen/replaced/<key>.<time>.mp3|.wav`; when a key gets no new clip (a failed request, a quota stop, Ctrl+C)
its old files move back and it counts as failed (exit 3). Without a key, with an unknown key or a refused base URL,
nothing moves. Not with `--bundle` / `--raw` / `--cut-packs` / `--only` / `--part` / `--who` / `--source`. One
request per key: on a free key that is one of the day's ~10. To go back to an old take, copy it from
`.audio-gen/replaced/` over `public/audio/<key>.mp3` and run `npm run audio:generate` with no key (it rebuilds the
manifest from the files; it may still end with "Thiếu GEMINI_API_KEY" when other clips are missing). A file put over
an old one that is longer or shorter by more than 100 ms gets its own duration there, hence a new URL.

```
set GEMINI_API_KEY=<your key>
npm run audio:generate -- --keys 19o0yrmtrkuhu
```

### To redo: the 210 clips of commit 82e1d234 (noted 2026-12-04; steps 1–2 done 2026-12-09)

Commit 82e1d234 (2026-12-03) shipped 210 mp3s cut by the old bundle splitter, which put a clause in the wrong line in
about a third of packs: 122 city-dispatch callers, city-scenes (Rico 51, Kit 11, Jun 10 + 2, Hal 5, Gus 4, Dot 1),
Kemp 1 (city-jobs + radio), 3 town. Any of them may say the words of the line next to it. The owner's plan
(2026-12-04): one session generates them again with `--raw`, another cuts them with `--cut-packs`. Steps, when the
owner asks:

1. List the keys (the list is also in `.audio-gen/suspect-82e1d234.txt`, gitignored, may be gone):
   `git show --name-only --format= 82e1d234 -- public/audio | findstr /e .mp3`
2. Delete those mp3 files only then (until a new clip ships, the line plays the browser voice) and skip any key whose
   file was replaced since (`git log --oneline 82e1d234..HEAD -- public/audio/<key>.mp3` shows a later commit).
3. Generating session (key in its own env, never in a file):
   `node scripts/generate-audio.mjs --mode sequential --bundle 4 --raw --concurrency 1 --source city-dispatch,city-scenes,city-radio,city-jobs`
   (add `--limit 10` on a free key; the 3 town clips are ordinary missing clips and come with it).
4. Cutting session (no key): `node scripts/generate-audio.mjs --cut-packs --source all`; packs left in
   `.audio-gen/packs/left` come back in the next `--raw` run. Check every key of step 1 is back in the manifest.

Done 2026-12-09 (owner: "làm hết đi"): none of the 210 had been replaced since, so all 210 mp3s left `public/audio`
and the manifest. They were moved, not deleted, to `.audio-gen/suspect-82e1d234/` (gitignored), with the 190 WAVs the
old run had kept for them in `.audio-gen/wav` (now in `suspect-82e1d234/wav`): a kept WAV is re-encoded without any
request, so leaving them would have shipped the same wrong cuts again. Until steps 3–4 run, those lines play the
browser voice (3 town lines among them, the only required clips missing).

### Kokoro clips for 44 Westbay people (2026-12)

2,470 clips of 25 Westbay people whose Gemini voice another person of the cast also has were made with **Kokoro**
(a free TTS run locally, `kokoro-v1.0` int8 ONNX, one English Kokoro voice per person) by
`scripts/generate-kokoro-westbay.mjs` (`scripts/kokoro_tts_worker.py`; the person → Kokoro voice map is
`.assets-try/tts-trial/westbayUniqueVoices.json`, the models in `.assets-try/tts-trial/kokoro-models`, outside git).
They are stored under the **same keys** as the Gemini clips would be (`audioKey(mode, text, { voice, accent })` of the
person's `CITY_VOICES` entry), so the app finds them with nothing changed, and `npm run audio:generate` never makes
them again (it only makes missing clips). Their manifest entries carry `eng: 'kokoro'` (written by the script;
`--mark` adds it to entries of clips it made earlier, by the WAVs in its work folder, without speaking), which
`generate-audio.mjs` keeps when it rebuilds the manifest (`keepEngine`) and the app reads (`audioManifest.clipEngine`)
to name the voice "Kokoro (có sẵn)" instead of "Gemini · X (có sẵn)". Nobody has listened to them all.

**Priya moved to Gemini (2026-12-10).** Her route was rewritten (docs/romance-branching.md §12), so her voice note in
`CITY_VOICES` became a delivery and an accent of her own ("brisk, clear mid-low … with a light British accent"; Gemini
Achernar, like Lily, who is set apart by that). The new note changes every key of hers, so `npm run audio:generate`
makes all her lines in Gemini; her Kokoro mp3s stayed on disk unused until the orphans were deleted (2026-12-19). People whose story is heavily
rewritten move from Kokoro to Gemini the same way.

**Tess moved to Gemini (2026-12-10).** Her route was rewritten (docs/romance-branching.md §13) and she is sunny now, so
her note became "bright, quick mid-high voice … with a soft Northern English accent" (Gemini Pulcherrima, kept). All
her keys change; `npm run audio:generate` makes her lines in Gemini, about 190 of hers and 29 of the people in her
scenes. Her Kokoro mp3s stayed on disk unused until the orphans were deleted (2026-12-19).

**Claire's note changed too (2026-12-10).** Her route was rewritten (docs/romance-branching.md §14). She stays on
Gemini Erinome, which the station tannoy and the taxi desk also use, and her note now gives her a delivery and an
accent of her own ("low, unhurried, dry … with a light British accent … a small pause before the one word she presses
on"). The new note changes every key of hers (her jobs and scenes too), so her old clips went unused (deleted with the
orphans, 2026-12-19) and `npm run audio:generate` makes her lines again.

**Amira moved to Gemini (2026-12-10).** Her route was rewritten (docs/romance-branching.md §15), so her note became
"warm, mid-pitched voice of a spice seller in her early thirties, lilting and quick through a long story, slowing and
dropping lower on the point at the end, crisp on every number, with a light Levantine lilt under an easy London accent"
(Gemini Callirrhoe, like Dana and the bus rider, set apart by that). Her keys all changed, so `npm run audio:generate`
makes her lines in Gemini; her Kokoro mp3s went unused (deleted with the orphans, 2026-12-19). The Kokoro map file is unchanged.

**20 more moved to Kokoro (2026-12-10).** The owner: "chuyển sang kokoro hết đi, mấy thằng này không quan trọng mà tốn
tài nguyên quá": every Westbay person on Gemini whose story was not heavily rewritten. They are Marcus, Rico, Kit, Jun,
Gus, Bridget, Delaney, Odile, Whitlock, Hal, Bo, Vane, Crane, Dot, Ashby, Lyle, the council officer, Penrose, Hale and
Jas. Rico is the main story's partner, but only 101 of his 599 Gemini clips existed, so he moved too. 2,635 clips were
made (`--who <ids>`). Their 799 Gemini mp3s were moved, not deleted, to `.assets-try/gemini-archive/2026-12-10/<person>/`
in the main checkout, with their old manifest entries in `manifest-entries.json`, so nobody is half Gemini and half
Kokoro. Their `CITY_VOICES` notes did not change, so the keys are the same.
- There are only 28 English Kokoro voices (`am_santa` skipped), so most of the 20 share a voice with somebody they
  never speak with in a scene, job, event, drama, ride, the radio or the dispatch radio. The map's `sharesWith` row
  says so, and the script refuses any other reuse. Only `am_fenrir` (Rico), `am_adam` (Kit) and `af_alloy` (Odile)
  are theirs alone.
- Still on Gemini: Priya, Kemp, Shona, Tess, Claire (their stories are being rewritten, or central), and the generic
  voices (callers, the tannoy, bus no. 9, the scanner, riders, drivers, the dispatcher).
- Amira and Priya moved the other way, to Gemini (above); the map marks them `engine: 'gemini'` (Tess was already Gemini there).
- About 60 newer lines of earlier Kokoro people (Hana, Mei, Gianna, Vivian, Amira, Jonah, Okafor, Nora…) have no clip
  yet; the run skipped them.
- Nobody has listened to the new voices.

From a worktree, pass `--assets <main checkout>/.assets-try` (a worktree has no `.assets-try`).

## Inventory (`src/core/audioInventory.ts`)

`buildAudioInventory()` lists every clip the built-in content can request: `{ key, text, mode, style, source, ref,
part, refs, sources, browserOnly }`, deduplicated by key. It derives every text through **the same functions the
play buttons call** (`connectedPlan` / `carefulPlan` / `compareCarefulPlan`, `dictationAudio` + `chunksOf`,
`annotationSpeech`, `segmentSpeech`, `quizPlayback` + `itemSentence`, `connectedLines`, `sanitizeChunks` +
`citationText`, `speakableFor`, `sentenceSource` / `chunkSource` + `buildSteps`, `authoredSay`). Where a
component builds its text inline (ExampleCard, CompareCard, DrillCard, PracticePanel, FeedbackView, StepGuide,
SpokenSentence, HomePage, PhenomenaGuide), the expression is copied with a comment naming the component.
`src/core/audioInventory.test.ts` checks every button's text against the helpers.

| source | what is covered |
|---|---|
| dictation | "Nghe" / "Chậm" (connected), "Rõ từng từ" (careful), every annotation "Nghe", "Từng cụm" chunks |
| checkup | every sentence and passage line (connected, authored `say` / `say[]` applied); since 2026-12-20 the pool additions `bP-…` in their reader's voice (`data/checkupVoices.ts`: Puck, Charon light British, Aoede light Australian; the A–F items stay Kore) |
| lesson | course `connected` example cards (connected + careful + segment ▶ when shown), compare cards, quiz items before and after answering. Other courses: careful buttons only (their "Nghe" is mode-less) |
| chunk | chunk `ttsText`, the example sentence (connected), the citation form (careful) |
| shadowing | the model (connected), "Rõ từng từ", every "Từng cụm" step, the whole-sentence step, annotation ▶ |
| decoder | the sample chips shown (`EXAMPLES_SHOWN`, the hidden examples are reachable only by typing), built-in sentences and chunk examples as "Câu ngẫu nhiên" or an opened link (both use the sentence's `say`: `authoredSay(…, SENTENCES)`), Shadowing suggestion chips: "Nghe", "Rõ từng từ", segment ▶, annotation ▶ |
| shadowing (suggestions) | the three "Gợi ý" chips of the custom tab (`CUSTOM_EXAMPLES` in `shadowing/sources.ts`), practised as custom sources |
| home | sentence of the day |
| guide | phenomenon cheat-sheet examples |
| pairs, words, lesson (`plain`) | mode-less playbacks: minimal pairs, word rows and Ôn tập word cards, story words, "Nghe" in courses spelling / irregular / loanwords. Default AI style; the router looks them up as `audioKey('plain', text)` |
| settings | "Thử giọng": with the Gemini clips it plays the connected sample, the same clip as decoder example 0 |
| town | every line of `TOWN_STORIES`: connected + careful, in the speaker's voice (`storyLinePlayback`, section Voices) |

- **browserOnly**: dictation "Từng cụm" chunks (`SpeakOptions.browserOnly`) play shipped clips too; browserOnly only
  keeps the paid AI voice out when there is no clip. The 391 chunk texts used nowhere else are marked
  `browserOnly` (informational) and generated by default (`--skip-browser-only` leaves them out).
- **User content** is never listed: custom dictation sentences, AI-generated sentences, media transcripts and typed
  decoder input.
- **Near-duplicates are kept on purpose**: about 460 short clips differ from another only in case or edge
  punctuation ("about it." / "about it?"). Edge punctuation changes the TTS prosody, so the key stays exact.

**Adding a play button** to built-in content means adding its text to `audioInventory.ts` (through the same
helper the button uses) and a check to the test. Otherwise that button falls back to the live voice.

Counts on 2026-11-07 (after the review fixes): **5,526 clips** (3,898 connected, 873 careful, 755 plain) with
90,270 characters and 18,989 words, all generated by default. By first source: dictation 2,081, shadowing 1,157,
lesson 577, chunk 516, words 417, decoder 417, pairs 249, checkup 111, guide 1. By part: chunk 996, main 917,
careful 873, step 804, plain 755, annotation 648, segment 533.

Counts on 2026-11-14 (town stories added, still being written): **5,900 clips**, 104,860 characters. The 5,530
shipped clips are all still current; the 370 `town` clips (14,554 characters: 356 in 13 voices of their own, 14 by
Sarah in Kore) are missing. `--dry-run`: ~23 min of audio, ~6.1 MB MP3, 8 batch jobs of 50.

## Commands

```
npm run audio:inventory                    # counts + .audio-gen/inventory.json
npm run audio:generate -- --dry-run        # what is missing, estimated time and size (no key needed)
GEMINI_API_KEY=… npm run audio:generate    # generate everything missing (batch API)
GEMINI_API_KEY=… npm run audio:generate -- --mode sequential --limit 20   # a first small run to listen to
npm run audio:test                         # generator end-to-end against a local mock server
```

The scripts load the app's TypeScript modules with Vite's module runner (`runnerImport`). That starts no dev
server and opens no port. The model and voice come from `src/core/ai/defaults.ts` (`gemini-3.8-flash-tts`, Kore),
the request body from the app's own `buildGeminiTtsBody`, and the style per mode from `src/core/playback.ts`. The
shipped clips are therefore requested exactly like the app's live AI voice.

| option | default | meaning |
|---|---|---|
| `--mode batch\|sequential` | batch | Batch API (half price, no per-minute limit), or one request at a time |
| `--limit N` | all | only the first N missing clips (main, careful and plain first, then annotations, steps, segments, chunks); with `--bundle`, at most N TTS requests (halves included) |
| `--only a,b` | all | clip sources: dictation, checkup, lesson, chunk, shadowing, decoder, home, guide, pairs, words, settings, town |
| `--source a,b` / `--with a,b` | none | also Westbay's optional groups: city-scenes, city-jobs, city-dispatch, city-shifts, city-romance, city-radio, or `all` |
| `--part a,b` | all | main, careful, plain, annotation, step, segment, chunk |
| `--rpm N` | 10 | sequential request starts per minute (the paid key allows about 10 TTS requests per minute) |
| `--concurrency N` | 2 | sequential requests in flight |
| `--batch-size N` | 50 | clips per batch job (inline requests; the results of 50 clips are about 6–8 MB of JSON, read with a 10 min timeout) |
| `--poll S` | 30 | seconds between batch status checks |
| `--kbps N` | 40 | MP3 bitrate (MPEG-2 values: 32, 40, 48 …) |
| `--no-trim` | | keep the edge silence (default: trimmed, 120 ms kept on each side) |
| `--no-keep-wav` | | do not keep the raw clips in `.audio-gen/wav/` |
| `--no-fallback` | | after a batch run, do not retry per-request failures one by one |
| `--skip-browser-only` | | leave out the "Từng cụm"-only clips (they play the browser voice then) |
| `--prune` | | delete `.mp3` files that are no longer in the inventory |
| `--model ID` | defaults.ts | another TTS model (voices stay as listed: Kore, or a clip's own speaker; they are part of the key) |
| `--out DIR` / `--work DIR` | `public/audio` / `.audio-gen` | clips + manifest / log and state |
| `--inventory FILE` | built fresh | read the clip list from a JSON file (tests); every key is re-checked |
| `--bundle N` | off | N lines (≥ 2) of one voice and style in one request, cut into clips (sequential only; "Bundles" above) |
| `--no-halt-on-pack-fail` | | with `--bundle`: a pack that fails makes its lines one by one instead of stopping / waiting |
| `--raw` | | with `--bundle`: only speak, keep each reply whole in `<work>/packs` |
| `--cut-packs` | | no key: cut the packs a `--raw` run saved (`packs/done`, `packs/left`); a pack the silence splitter refuses goes to Whisper ("Whisper rescue") |
| `--from-left` | | with `--cut-packs`: cut the packs in `packs/left` again |
| `--no-whisper` / `--whisper-model M` | on / `small.en` | with `--cut-packs`: no Whisper rescue / another faster-whisper model |
| `--dry-run` with `--cut-packs` | | say what would be cut; write and move nothing |
| `--solo-after N` | 2 | with `--bundle`: a line refused N times in `packs/left` is asked for alone (0 = never) |
| `--keys k1,k2` | | remake exactly these clips, each alone; the old files move to `<work>/replaced/` ("Remaking chosen clips" above) |

Exit codes: 0 done, 1 error (no key, key refused, model missing), 2 daily quota reached (run again tomorrow, the
clips made so far are kept), 3 some clips failed (or, with `--bundle`, lines still missing), 4 batch jobs still
pending or unreadable (run again later; they are collected, never paid for twice), 5 a bundle halted for the owner
to listen to (`<work>/bundle-halt.json`).

### Resuming

- Every run starts from what is on disk. A valid `<key>.mp3` is kept; a broken one, or one that is missing,
  is made again.
- The raw clip (WAV, 24 kHz) of every accepted clip is kept in `.audio-gen/wav/<key>.wav`. That is about
  48 kB/s, ~380 MB for everything, and it is never shipped. A missing or broken `.mp3` whose WAV is there is
  re-encoded without any request (a key is not even needed). Keep this folder until the clips are final.
- Each batch job is written to `.audio-gen/batches.json` (with a unique display name) **before** its create call.
  A later run collects jobs that were not collected yet and never submits those clips again (a job runs up to
  48 h). A create call cut short or answered with a timeout / 5xx is not retried: the job is looked up by its
  display name in `GET batches`; only when the listing shows it was never created are its clips submitted again.
- A finished job whose results cannot be read (unknown response shape, a results file that does not download) is
  **not** marked collected and its clips are **not** regenerated: the run ends with exit 4, the log names the
  response's field names, and the next run reads the job again. Clips of jobs still pending at `--max-wait-hours`
  wait the same way.
- `manifest.json` is written every 10 clips and at the end (temp file with a unique name + rename; writes are
  serialized). Ctrl+C saves it too. Temp files left by a run cut short are removed at the start of the next run,
  once they are 5 minutes old (a newer one may belong to a run at work in the same folder).
- `.audio-gen/generate.log` has one line per clip, plus waits and errors. `.audio-gen/failed.json` lists clips that
  failed twice, with the reason. **`.audio-gen/` is not in `.gitignore` yet. Add it.**

### Rate limits and errors

- Sequential mode spaces request starts by 60/rpm seconds. A 429 pauses every request for the time Google gives
  (`Retry-After` header, else `RetryInfo.retryDelay`, else 5 s, 10 s … up to 60 s), up to 12 times per clip.
- A per-day quota error (`QuotaFailure` quotaId `…PerDay…`, the same rule as `geminiQuotaIsDaily` in the app)
  stops the run with exit 2.
- 5xx and network errors back off 2 to 16 s, up to 4 times. 401/403 or `API_KEY_INVALID` stop the run. A 404 on the
  model stops the run. Any other 400 fails just that clip.
- **The key**: it is read from `GEMINI_API_KEY` only and sent only in the `x-goog-api-key` header. It is never
  logged, because every log line goes through `redact()`. `GEMINI_BASE_URL` may point only at
  `https://generativelanguage.googleapis.com` or at this machine (127.0.0.1 / localhost: the mock server). Any other
  host is refused, so the key cannot leak to a mistyped URL.

## Batch API

Checked on 2026-11-07 at aistudio.google.com/docs/batch-mode and /docs/models/gemini-3.8-flash-tts:

- The `gemini-3.8-flash-tts` model page lists the **Batch API as supported** (along with Flex and Priority).
- It costs 50% of the interactive price, and the per-minute request limit does not apply. Google's target is 24 h
  ("many jobs finish much faster"), and a job still pending or running after 48 h expires.
- The endpoint is `POST models/{model}:batchGenerateContent` with `batch.input_config.requests.requests[] =
  { request, metadata: { key } }` (inline, under 20 MB). Status comes from `GET batches/{id}`, and the states end
  in `SUCCEEDED` / `FAILED` / `CANCELLED` / `EXPIRED`.
- The documentation is inconsistent about where the state and results sit (`metadata.state` or `state`;
  `response.inlinedResponses`, `dest.inlinedResponses`, `response.responsesFile` or `dest.fileName`). The
  generator accepts all of these, including a JSONL results file downloaded from `/download/v1beta/{file}:download`.
  Entries are matched by `metadata.key`, else by position.
- If creating a job is clearly refused (a 4xx: for example, the model is refused for batch), nothing was created and
  the generator switches to sequential for the rest. After collecting results, only clips that a readable job
  returned with an error, or that fail validation, are retried one by one (full price), unless `--no-fallback`.
  Jobs that ended FAILED / CANCELLED / EXPIRED are resubmitted as batch by the next run.

The batch path has been tested only against the mock server. Watch the first real job (log lines
`batches/…: <state>`). If the live response shape differs, the job stays in `batches.json` (exit 4), and the next
run collects it again once the parser knows the shape.

## Validation

Each clip goes through these checks before it is written:

1. Not empty, and not too short for its words. This reuses the app's `clipProblem`: at least 0.2 s and 0.08 s per
   word.
2. Not unusually long: at most 4 s + 1.2 s per word. This catches a runaway generation.
3. PCM 16-bit at 8 to 24 kHz. Stereo is downmixed to mono.
4. After encoding, the MP3 must pass a frame-by-frame scan. That means it starts with a frame sync, every header
   chains to the next, and the walk ends at the end of the file. Its duration must also be within 250 ms of the PCM.

A clip that fails is requested once more, then recorded in `failed.json`. Nothing that fails is shipped. The
manifest's `d` is the trimmed PCM duration in ms.

## Compression (no ffmpeg)

Gemini returns raw PCM, 24 kHz 16-bit mono, about 48 kB/s. That is too big to ship (about 380 MB for this
inventory). The generator encodes MP3 in pure JavaScript with **`@breezystack/lamejs`** (devDependency, ESM,
works on Node 24): MPEG-2 Layer III at 24 kHz mono, constant bitrate.

- **40 kbps ≈ 5 kB per second of audio.** That is clean for a single voice: no music, nothing above about 11 kHz
  worth keeping. Not compared by ear yet: listen to the first `--limit 20` clips, and use `--kbps 48` (or 32) if
  needed. Changing the bitrate later does not change keys: delete the `.mp3` files and run again. They are
  re-encoded from the kept WAVs (below) with no request and no key.
- MP3 plays everywhere the app runs (Edge/Chrome on Windows, Safari on iOS, `file://` through `<audio>`). Ogg
  Opus would be about 40% smaller, but there is no maintained pure-JS/WASM Opus encoder we can trust offline, and
  older iOS Safari versions do not play Ogg. MP3 is the safe default.
- Edge silence is trimmed to 120 ms on each side (threshold |sample| < 300). This makes clips start at once and
  saves some size (Gemini's edge silence on real clips has not been measured yet).

### Expected size and time

The inventory is 5,526 clips and ~90k characters, estimated at 0.38 s per word connected / plain, 0.5 s per word
careful, plus edges:

| | estimate |
|---|---|
| audio to generate | ~2.6 h |
| MP3 at 40 kbps | **~45 MB** (48 kbps ~54 MB, 32 kbps ~36 MB) |
| sequential at 10 req/min | ~9.2 h (plus 429 waits) |
| batch | 111 jobs of 50, usually well under 24 h, half price |

CBR makes the size exactly duration × bitrate, so only the duration is an estimate. As soon as at least 10 real
clips exist, `--dry-run` re-estimates from them ("theo các clip đã có"). Start with `--mode sequential --limit 20`
to listen to a few clips and calibrate before the full batch.

## Tests

- `src/core/audioInventory.test.ts` (vitest) checks the following:
  - the shape of the inventory;
  - that every key equals `audioKey(mode, text)`;
  - that every play button's text is covered: dictation, checkup, chunks, lessons and quiz, home, shadowing, decoder
    examples;
  - dedupe;
  - plain (mode-less) clips, the settings sample, the decoder chips shown, Shadowing suggestions, `say` on links;
  - the style-version pin.
- `scripts/generate-audio.test.mjs` (`npm run audio:test`, node:test) runs the generator in-process against a mock
  Gemini on 127.0.0.1 that returns synthetic PCM. It covers:
  - refusing to run without a key or with a foreign base URL;
  - a dry run with no requests;
  - 20 sequential clips through two 429s with `RetryInfo`, with the request body checked (style per mode, voice
    Kore);
  - MP3 frame scan and duration;
  - the manifest;
  - that the key never reaches the log;
  - resume with nothing to do, then with a deleted file and a corrupted file;
  - `--limit` and a too-short clip that is retried once and then recorded as failed (exit 3);
  - a batch job polled to success with one per-request error falling back to a direct request;
  - resuming a submitted batch;
  - a finished job with unreadable results kept for the next run (exit 4, no full-price regeneration);
  - a create call whose answer is lost (503) found again by display name, not resubmitted;
  - a create recorded but never made, dropped and submitted again;
  - temp files from a run cut short removed, one written just now kept;
  - a daily quota stopping the run with exit 2;
  - speakers of their own: the request body per clip (voice, accent in the style), an unknown voice refused before
    any request, a key made for another voice refused as a stale inventory, a batch job and a sequential run whose
    requests each carry their clip's voice, `v` in the manifest, the voice kept in `batches.json`.
- `src/core/audioKey.test.ts`: real shipped keys unchanged with no voice / the default voice; a voice or accent
  changes the key; `styleWithAccent`.
- `src/core/tts.voice.test.ts`: `pickSpeakerVoice` (gender from names, natural first, accent language, speakers
  spread, fallback to the learner's voice) and `speak` with a voice (its own shipped clip, never another speaker's,
  the AI request's voice + accent, a non-Gemini provider, a shipped text never paid, auto and prefetch per voice).
- `scripts/spot-cut.test.mjs` (`npm run audio:test`): the nine `study-spots` packs as numbers (33 lines placed, the
  other 12 refused), the order and wording of a new pack, no cut by silence alone.


  It never calls the real API.

## Lines left out without a word (2026-12-16)

Owner: "mày đùa à cảnh này sao vẫn còn giọng trình duyệt? … rà lại hết coi". "Missing" counts only what the inventory lists,
so a line the inventory skips is never counted. Every data file was crawled against the inventory; what was found:

- A name called out in the MIDDLE of a courtship line ("We're closed, {name}. And Max …"): `romanceAudioText` gave null,
  the line was skipped. Now a name called out at the start or the end of any sentence is left out of the clip. A name
  that is no call was cut into half a sentence ("Look at!", "'s first year"): those 8 lines now say "the baby", and
  `romanceAudio.test.ts` fails on any courtship, family or Westbay romance line that cannot have a clip.
- The town's residents in Westbay's festivals and in a Westbay partner's courtship: now in `town-scenes`.
- Still the browser's voice, by design: the learner's own lines in married life's drama, the jobs and Westbay (their
  lines in the courtship scenes have clips); gossip on a bench (see below); a line with the game's time in it; "Rõ từng từ" in Westbay, drama and the "cảnh nghe"; texting.
- **A resident is heard in one voice** (owner, 2026-12-17: "nhân vật cũ phải nói giọng cũ chứ làm ơn đừng xài giọng mới";
  `castVoice.test.ts`). Hard rain used to swap a talk overheard to the browser's voice to make it quieter: the clip is
  now turned down (`playUrl` volume; iOS ignores it), in Westbay's jobs too. A storm cuts only radio lines without a clip.
  Gossip on a bench holds names picked at run time: two neighbours nobody has met say it. A host's word about the
  learner's story is fixed text now (20 lines, `host-…` in `town-scenes`) and is left out until its clip is made. What
  is left: a line whose clip is not made yet, "Rõ từng từ" in those scenes, and texting.
- To make (2026-12-16): 288 clips (65 courtship and family, 110 refusals of a hug, 87 `town-scenes`, 24 `city-romance`, 2 others).

## Each partner's own "Thân mật" lines (2026-12-17)

Owner: "mỗi nhân vật là khác nhau, câu nào generate rồi thì cứ để xài lại". `data/townAffectionOwn.ts`: 14 own lines for each of
19 partners (8 for the acts, 6 for stepping back; review copy `docs/drafts/affection-lines.md`). **Nothing generated.**

- **To make: 266 clips** = 154 for the 11 town partners (14 each, source `town`, ids `own-<place>-<act>-<n>@<place>`, one
  voice each) + 112 for Westbay's 8 (14 each, group `city-romance`, refs `own-<id>-…@<id>`, `--source city-romance`;
  voices Rico Sadachbia, Jonah Puck, Kit Zubenelgenubi, Marcus Rasalgethi, Tess Pulcherrima, Claire Erinome, Priya Achernar,
  Amira Callirrhoe, each with its note).
- **Reused**: the 24 shared accept lines already have a clip in every town partner's voice (262 clips: Sarah's kiss 3 and 4
  were never made), and stay in the rotation behind the own lines. The 10 shared stepping-back lines have no clip for
  anybody (110 + Sarah's 2 kisses = 112 lines that no longer need one: they are out of the inventory for the 11, kept in
  the data as the fallback for somebody with no own lines). The list is `AFFECTION_SHARED_DROPPED`, checked against
  `public/audio/manifest.json` in `affectionLines.test.ts`: when a dropped line is made after all, the test says to take
  it off the list. No mp3 was deleted or pruned; the inventory entries of the old stepping-back lines are gone, their
  ids and texts are unchanged in the data.
- **Until a clip exists**: a town partner's bubble shows silently (never the browser voice); the wheel picks a line that has
  a clip while another has none. A Westbay partner's line plays their browser voice as every Westbay line does.

### A pack that stops mid-sound (2026-12-18)

`--cut-packs` (and a `--bundle` run without `--raw`) refuses the LAST line of a pack whose final 10 ms is still loud (`packEndsAbruptly`: louder than −34 dB under the pack's peak): Gemini ended the reply in the middle of a sound, so the last word has no tail. With `--per-line` the other lines of the pack are still kept. Measured on the 2,156 packs in `.audio-gen/packs`: only 3 stop like that (Despina-9 of 12-09, Zephyr-1 of 12-09, Achernar-7 of 12-11), none among the 592 clips of 008695f8. The 42 "suspects" of that run (chars/second above 20 or below 8) are fast or slow lines, not cuts: Whisper hears every word of all 42 (a few respellings aside: "gonna", "getting").

## The 42 clips that may be cut short (2026-12-22)

The 592 clips of commit `008695f8` were cut out of packs; 42 are too short or too long for their words, and the owner heard one stop short.
`#/duyet-k7q2m9x4?nghi` plays each one's own file with "Đúng" / "Clip hỏng" and copies the keys of the bad ones, for
`npm run audio:generate -- --mode sequential --keys <keys>` (one request each). Nobody has judged them yet. A clip of the right length with wrong words is not in the list.

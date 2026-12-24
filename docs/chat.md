# Nhắn tin: texting the town's people to practise writing (2026-12-06)

Owner, 2026-12-06: "làm luôn tính năng chatbox nhập key ở setting có thể tương tác như thật với nhân vật, đây là một
tính năng hay để luyện writing trong quá trình chat thì mày collect âm thầm lỗi của người học để đề xuất học bổ sung
cũng như rèn luyện".

The learner texts the town's residents (and a Westbay partner) in English through their own AI key (Cài đặt → Trợ lý
AI, any provider since 2026-12-06). The person answers in character, the words appearing as they are written
(streamed); then a second request reviews the learner's message quietly. The mistakes become learner data, Ôn tập
cards and suggestions. AI is an add-on: without a key the chat is not shown at all, and nothing else changes anywhere.

## 1. Where it is

**Only when it can be used** (owner, 2026-12-06: "chat chỉ được mở khi thân thiết ở một mức độ nhất định, ví dụ 8
tim"; "chưa đủ tim thì ẩn tính năng chứ sao thông báo làm gì"): a resident can be texted from
`CHAT_UNLOCK_HEARTS` (8) friendship hearts (`features/chat/access.ts`); the partner (dating, engaged, married, apart
for a while) always. Below that the person is not listed and their Sổ tay page has no button: no locked state, no
"hearts still needed" line. Without an AI key the "Nhắn tin" tile, the Sổ tay button and the list are hidden too
(the owner dislikes features that cannot be used); Cài đặt → Trợ lý AI names "nhắn tin với người trong thị trấn"
among what a key gives, so the feature can still be found. With nobody close enough the tile is hidden as well. The
admin sandbox (every resident at full hearts) has every chat open. `#/town?activity=chat` opened by hand without a key
shows the one line pointing to Cài đặt AI.

- **Thị trấn → Chơi → "Nhắn tin"** (`ActivityId 'chat'`, `features/chat/ChatPanel.tsx`, a lazy panel of the activity
  sheet). `#/town?activity=chat` opens it.
- **Sổ tay → a resident's page → "Nhắn tin"**: opens that resident's chat (`onOpen('chat', placeId)`).
- The list: the 13 residents, plus the Westbay person the learner is dating or married to (`chatPeople`), the partner
  first, then the latest chats. One chat: bubbles, ▶ on their replies, a box to write in, "Gửi" (the screen's one
  primary button). Leaving a chat where something was sent shows a short summary on top of the list.
- Not in the street prompt beside a resident (the row there already has "Hẹn hò" and "Tặng quà"; the owner hates
  clutter). Possible later.

## 2. Two requests per message: the answer, then the review (`core/chat/send.ts`, `core/chat/review.ts`)

**The answer** is one call: `aiStream` (core/ai, every provider), `retries: 0`, no repair round. It is one JSON
object in the provider's JSON mode (`CHAT_SCHEMA`, since 2026-12-15; before that free text, a line `@@REVIEW@@` and a JSON,
still read when a server ignores the JSON mode): `reaction`, `reply`, `mood`, `forgive`, `memory`, `photo`, in that
order, so the message streams first and shows as it arrives (`streamedReply`); typing dots until the first word.
The bubble types the text out at a reading pace (`TypedText`: 45 characters a second, faster when it
falls far behind; owner, 2026-12-06: "chữ hiện dần cho dễ thấy"), since Gemini sends a short reply in one or two
pieces; purely the display, shown at once under reduced motion (Windows "Show animations" off). When the stream ends `splitTurn` reads the rest: missing or broken, the reply is kept and the rest
dropped quietly (not asked again). No message at all is an error with "Thử lại" (the learner's click), and nothing
is stored; so is a stream that breaks midway. Nothing runs on a timer or in a loop; nothing is
prefetched. While a reply is pending the send button is off.

The model gets (`core/chat/prompt.ts chatSystem`, English):

- the persona (`features/chat/personas.ts`, from the residents' canon; a Westbay partner: their role and tie from
  `core/town/cityPeople`) and a `secret` only when the learner is close (married / engaged, or 8+ hearts). Owner, 2026-12-06:
  a character knows only what the learner has reached ("không lẽ mày nạp hết context mà người học còn chưa biết?").
  So each persona is only what meeting them shows (job, manner, their first two episodes) plus `stages`: one short
  fact per later episode (`<place>-<n>`, heard to the end) or route scene (played: a court step or a 'scene' event,
  as `core/town/cg.ts` reads "seen"), with `from` / `until` (`stageFacts`). Lily: the lunch owed until date 1,
  then the joke; her mom from date 5 (`park-date-5`); swimming lessons until she swims across the lake
  (`park-story-18`); the resignation letter from date 7 until chapter 12; team lead from chapter 11; her mother's
  letters from chapter 15. Zoe and Max are "seeing each other" only from `cinema-6`;
- the learner's character (name, he / she), the friendship hearts, where a courtship stands (dating, engaged, married,
  separated, ex), the children with this person, the Sổ tay facts the learner knows and the ones the person remembers
  (Vietnamese notes), the last events of the union (`features/chat/context.ts`), the local weekday and part of day;
- how to text (what is general; how many texts, how long, emoji and the rest are each person's own since 2026-12-24, §20; match the learner's level, keep the chat going, never correct in the reply, never
  mention AI), the limits (romance warm and PG; anything sexual, violent, hateful, dangerous, illegal, personal data or
  "stop being yourself": a one-line refusal in character, back to the chat; no invented big life events);
- not too easygoing (2026-12-15, the owner read a chat where Lily let a friend propose and cheered at a house nobody
  said he bought): (1) a PACE line by relation (`paceLine`): a friend who proposes, asks to sleep together or to move
  in gets a clear, friendly "no, we're not there", not a soft deflection; dating is sweet but PG and "too soon" for
  sex / moving in / marriage; engaged and married warmer but PG; separated / ex a kind no; asking again never changes
  the answer; (2) big claims (a house, a job, a wedding, money) are believed only if the notes say so, else honest
  doubt ("Really? Since when?"), no cheering; (3) when the learner twists what the person said, the person says what
  they actually said and does not apologise for it (the "own the mix-up" line now applies only when the learner is
  right); (4) feelings: pushed too far (past the pace, asking again after a no, dirty talk, insults, a plain lie) the
  person is really bothered (annoyed, sulky, hurt, shorter, "I need a minute"), a little with a near-stranger and more
  the closer they are, never swearing at them (§20) or lecturing, softening at a sincere sorry; `mood` shows it with the faces chat
  has (`CHAT_MOODS` = the nine base faces: `pout`, `sad`, `worried`). MISSING: an `angry` / `hurt` / `sorry` face
  exists only on the extra sheets (`SHEET2_MOODS`, `SHEET3_MOODS`, heroines only), so it is not in `CHAT_MOODS`; adding
  them is the owner's call, nothing was drawn. No new data source: the Sổ tay facts and recent events already in the prompt are the only evidence. Not
  tried against a live model;
**The review is a request of its own (owner, 2026-12-22: "tách phần soi lỗi thành request riêng đi").** On Azure's
gpt-4o-mini the one answer that also played the person came back with `mistakes: []` for a message with a plain mistake
("between boy and girl"): a small model kept the character and skipped the checking. Now, once the answer has come and both messages are
kept, `reviewMessage` asks with a prompt that has only that job (`core/chat/reviewPrompt.ts reviewSystem`), temperature 0, and the last
`REVIEW_BEFORE` (6) messages only to understand by; no persona, no memory. `fixed` comes before `mistakes` in the shape,
so the model writes the message out put right before it says what was wrong. The answer's prompt lost the review's rules, so
the tokens grow little; the REQUESTS double, which is what a free key counts. By default the same provider and model as the answer; with two or more
providers, Cài đặt → Trợ lý AI → "Dùng để soi lỗi câu bạn viết" sends only the review to another (`AiConfig.reviewProvider`, `reviewProviderId`: gone, off or
without a key = the text provider again). Two deployments of one Azure are two entries. What follows from it:

- nothing waits for it: the box is open again as soon as the answer is there, and the dot appears on the message when the
  review lands (`threads.ts withReview`; the merge keeps the review from whichever copy has it, so a machine that got the
  message first does not take it off again);
- an answer that failed is never reviewed; a message of one word ("ok", "haha", an emoji) is not either (`worthReviewing`);
- one that fails (quota, a broken JSON) is not asked again and shows no error in the chat; the summary on leaving says how many messages were not
  looked at instead of counting them as clean (`features/chat/visit.ts`), and counts late ones as they land;
- leaving the chat does not stop it: it belongs to the "Gửi" already pressed.

The same request also judges the two other things there are to judge about a message: what it got done in a situation (§18) and an old
mistake (§19); each adds a section and a key only when there is one.

Not tried against a live model: whether gpt-4o-mini now finds that mistake is not known.

Its rules:

- only the NEWEST message, up to 5 mistakes, `wrong` copied from the message, `kind` error / style,
  ignore capitals, a missing full stop or question mark, emoji, names and texting shortcuts, keep their pronouns and
  never fix correct English on a guess at what they meant (below), `why` one short line in the interface
  language (Vietnamese, English in English mode), `fixed` = the whole message as a person would text it.

The conversation sent is the last `WINDOW_MSGS` (24) messages, each clipped to 400 characters, roles alternating and
starting with the learner; the new message is capped at `MESSAGE_MAX` (300) characters.

After the reply: `{ mood, forgive, memory, photo }`; the review: `{ fixed, mistakes: [{ wrong, right, cat, kind, why }] }`. `mood` is
one of the portraits' own faces (`features/town/portraitSheet PortraitMood`): the chat adds no mood type. `cat` is one
of `MISTAKE_CATS`: tense, agreement, article, plural, preposition, word-choice, word-order, missing-word, spelling,
naturalness, grammar.

`sanitizeReview` keeps a mistake only when its `wrong` really occurs in the learner's message (case and punctuation
aside), drops mistakes that change nothing (a contraction, "I am" → "I'm", is no change) and duplicates, shows an extra word with the word beside it ("must to" → "must"), makes an unknown mood 'neutral', and uses the message itself
when there is no fix.

**No guessing who they mean (owner 2026-12-19: "AI nó cứ suggest mấy cái đần độn này").** Lily wrote "Pip's asleep on my
feet", the learner answered "let him sleep on my feet", and the review "fixed" it to "your feet" ("The feet belong to
you"). The prompt now says: keep their pronouns and possessives, never "fix" correct English because of a guess at what
they meant, "why" is the English rule said to them ("bạn" / "you"), and "fixed" keeps their capitals and end punctuation.
`core/chat/reviewGuard.ts` checks it in code, whatever the model says: `undoPersonSwaps` puts the learner's own pronoun
back where a fix only changed the person (my → your, I → you, him → her, it → him), in "fixed" and in each mistake's
"right", with the verb said of it ("I am" → "you are" is "I am" again, and "I am" → "you were" is "I was": the tense is kept; after "and" only where a clause
of its own starts, so "you and I are" and "my mom, my dad, and I are" stay, and "my friend and I was" stays as they wrote it: nothing tells the two apart); a mistake left with nothing to change is dropped. Kept: a wrong form of the same person ("I like she" → "her"),
pronouns that only moved ("me and him" → "he and I"), it ↔ they ("new shoes, it is nice" → "they are": a slip of number), and he ↔ she when the message names a woman or a man ("my sister …
he" → "she"). Not caught: a whole sentence with its people swapped ("I come with you" → "you come with me").
A correction dismissed with "Bỏ lỗi này" / "AI sai, bỏ lỗi này" (`gone` in `writing-notes`, already synced: no new key)
is remembered: the newest `REJECTED_MAX` (8) are named in the prompt ("never suggest them again"), and one of two words
or more is dropped from an answer even if the model makes it again (a single word like "go → went" is left to the model:
it can be right next time). Tested with fixtures in `reviewGuard.test.ts`, not with a live model.

**The whole message, explained (owner 2026-12-20).** "process what, what wrong" came back as "what wrong", with no
mistake listed: the model's "fixed" was half the message, and `isFixOf` only asked for 40 % of the words in common. Now a fix
must also be at least 60 % as long as the message, the prompt asks for every sentence and no change it does not list,
and a fix with no mistake left to explain it is not shown at all (the message keeps no note): every card says what
changed and why.

**Who else is in the learner's life (2026-12-16).** The prompt names the other people of the town and Westbay, and what the
learner is to them: partners and exes (`tiesBesides`), friends by hearts in words (`friendsBesides`: 3+ friends, 5+ good,
7+ close, 10 as close as friends can be; fewer is left out). A past jealousy says whom it was about. The "dating" line no
longer prescribes a mood ("sweet, a little shy"): whether they trust, worry or get jealous is the person's own (one general
line, no list of cases).

**A tense is judged by the time meant (2026-12-22).** "where are you? I come to see you a bit" came back as "I came to see you".
The review is now told to decide first whether the learner means the past, now or a plan, from the message and the talk, not
from the verb form (Vietnamese verbs do not change). Not tried with a real key.

## 3. Quiet (`features/chat/ChatThread.tsx`)

No red marks. A message the AI found something in gets a small dot on its corner (the accent once open); tapping it
opens a card under the bubble: the fixed message with the changed words in bold (`core/chat/diff.ts changedWords`),
each `wrong → right` with its line, "AI phát hiện, có thể sai." and a button to drop it.

**Errors and suggestions apart (owner 2026-12-21: "góp ý cũng được nhưng phân loại, chỉ góp ý thì chấm hồng").** Each
mistake has a `kind`: "error" only when a teacher would mark it wrong, "style" for correct English a native speaker
would say another way (a comma splice in a casual text is one; a different correct wording like "I know nothing about"
is at most one). A message with an error keeps the amber dot (`--warn`) and the card "Lỗi cần sửa" / "Bỏ lỗi này"; a
message with only suggestions (`notes.ts hasError` false) gets the pink dot (`--suggest`) and the card "Gợi ý, câu này
không sai" / "Bỏ gợi ý này", nothing struck through. In a card with both, each suggestion is tagged "Gợi ý". A
suggestion never counts as a mistake: not in Câu trong game (`cardWorthy`), the report's kinds (`writingInsight`) or
the summary below.

A clean message has no dot. Leaving the chat shows a summary: messages sent, how many had an error, the
kinds of errors, how many sentences go to Câu trong game, and the hedge ("Vài tin nhắn chưa đủ để nói về trình độ").

On a phone (2026-12-21, owner: "nhấn im là copy text ở chat"), a long press (~0.45 s, touch or pen) on a message, theirs
or the learner's, or on the fixed sentence in the dot's card, copies its text: the bubble is outlined for a moment, the phone
gives a short buzz where it can, and "Đã chép tin nhắn" shows above the box (`features/chat/longPress.ts`, pure tracker
tested in `longPress.test.ts`; clipboard via `core/clipboard.ts`). A press that moves (a scroll) or that the browser
cancels copies nothing; a press on the dot stays the dot's; the press's own click is swallowed. On touch screens the
bubbles' text is not selectable and the browser's long-press bubble is kept off them; with a mouse, text is selected and
copied as before.

## 4. Stored (synced, with mergers in `core/syncMerge.ts` and law tests in `syncMerge.props.test.ts`)

- **`chat-threads`** (`core/chat/threads.ts`): `{ version: 1, threads: { <who>: { msgs, cleared } } }`. The last
  `THREAD_MAX` (60) messages per person; the learner's message carries its review. Synced so a chat goes on from another
  machine and the person remembers it there. Merge: per person the later `cleared` ("Xóa đoạn chat": a time, so the
  delete reaches every machine without per-message tombstones; messages at or before it are dropped; what is
  said after a clear by a clock that is ahead, and a turn whose answer was still on its way, is placed after it, whole:
  `store.ts appendMessages`; `said` then keeps when it was really said, which is what a mood, an apology, a reaction or "how long
  ago" goes by: `threads.ts saidAt`), messages a union
  by id (the words never edited; a clash of two copies: the JSON that sorts last; the reaction on it by its own time, §14), the newest 60. Commutative, idempotent,
  associative.
- **`writing-notes`** (`core/chat/notes.ts`): `{ version: 1, notes: [{ id, at, who, text, fixed, mistakes, gone? }] }`,
  one per message the AI found something in (its id is the message's). "Bỏ lỗi này" / "AI sai, bỏ lỗi này" set `gone`:
  the record is its own tombstone, the later dismissal wins a merge, a dismissed note stays dismissed. The newest
  `NOTES_MAX` (400). Clearing a chat keeps the notes.
- "Xóa dữ liệu", a restore and the account's reset markers work on both keys as on every synced key (`mergeData`
  `dropPreReset`); "Xóa lịch sử luyện tập" (stats only) leaves them. "Chơi lại thị trấn từ đầu" (Cài đặt → Dữ liệu,
  `core/town/gameReset.ts`) clears `chat-threads` and `chat-memory` with a reset marker (the residents forget the
  learner) and keeps `writing-notes` and the `write:` cards.

## 5. Learning from it

- **Cards `write:<note id>`, practised on "Câu trong game" (`#/review?view=game`), not in Ôn tập since 2026-12-20 (owner: game
  practice apart from Ôn tập; docs/review-system.md §14)** (`ReviewKind 'write'`, `features/review/items/WriteItem.tsx`). A note with a real
  error (not only style) and a fix that differs from the message is enrolled at once with 'again' (practice context:
  due after the learning step), at most `WRITE_ENROL_PER_DAY` (4) a local day. The card shows the learner's own
  message ("Bạn đã nhắn cho Lily:"), a box that starts with it (fix it in place), "Gợi ý" (the kinds to fix: the shared
  practice key "gợi ý"), then "Kiểm tra": the AI's fix with the changes in bold, each fix and its line, the hedge, and
  the four self-grade buttons (as a word card), plus "AI sai, bỏ lỗi này" (drops the note; the catalog then has no
  content for the card). No AI call in Ôn tập: free and offline. The catalog knows the cards from the notes
  (`readWriteRefs`); a change to the notes recomputes Ôn tập. Not counted in the practice stats (it is writing, not
  listening). On the farm it grows eggplants.
- **Suggestions**, from `writingInsight` (the last 30 days, live notes, per kind the number of messages with an error of
  it; style remarks are not mistakes): a kind is "recurring" from `RECURRING_MIN` (3) messages.
  - Hôm nay: one row "Lỗi viết hay gặp: <kind>" inside "Xem thêm" (like the checkup row), linking to a lesson where the app has an honest one, else to Câu trong game.
  - Báo cáo: the kinds with their counts and the lesson links of recurring kinds are part of "Nói và viết"
    (docs/progress-report.md §8; until 2026-12-22 a card of their own, "Viết khi nhắn tin").
  - Lessons linked (`helpFor`), only where the link is true: articles, prepositions and missing words → Âm yếu
    (`weak-form`: a, the, of, to are said so lightly they slip out of writing too); tense → Nuốt âm (`elision`: -ed is
    swallowed in fast speech); spelling → the spelling course. Other kinds: the learner's own sentences on Câu trong game.

## 6. Voice

▶ on a reply plays it in that person's voice (`CAST_VOICES`, a Westbay person's `cityVoice`) through `speak` with
`mode: 'connected'`, only on click. A reply never has a shipped clip, so with the default engine ('clips') it is the
browser voice; only a learner who chose the paid AI voice (`voiceEngine 'ai'`) gets a Gemini clip, as everywhere.

Speaking a message (owner 2026-12-20, "ý tao là tao nói"): the mic button left of "Gửi" (`features/chat/speakIn.ts`)
listens through the browser's speech recognition (`core/speech.ts`, en-US, continuous, interim) and writes what it
hears into the box after what was typed (`withSpoken`); ■ stops it. Nothing is sent by itself: the learner reads it
over and presses Gửi (sending also stops the mic, and so does editing the box by hand, or the next word heard would undo the edit). Free, no AI request: Chrome / Edge send the audio to their own speech
service (Internet needed); no button where the browser has no recognizer (Firefox) or the page is not secure. The
recognizer writes standard spelling, so the quiet review sees grammar and word choice, not pronunciation. Characters'
voice messages (a bubble heard before it is read): §15.

## 7. Honest limits

- Not tried with a real key: the persona's quality, the review's precision and recall, how often a free key's quota
  runs out, the Vietnamese of `why`, refusals. Tested with unit tests and a local mock Gemini (fake key, loopback base
  URL) driving the real panel in headless Edge.
- Not read by a person: the personas, the English of the new strings.
- The review is an AI's opinion; the fix is one good way to say it. The sanitizer drops a point that does not quote the
  learner, nothing more.
- A chat left while a reply is on its way still stores the reply (the request was paid for), but that visit's summary
  misses it. Opened again before that, it shows the message still on its way; one that failed is there with "Thử lại"
  (`features/chat/pendingTurn.ts`, in memory only: a reload forgets it).
- The persona knows the Sổ tay facts and recent union events, not every line of every episode heard.

## 8. Sổ trí nhớ: what each person remembers (2026-12-07)

Owner, 2026-12-06: "tao muốn tâm sự với npc như một người bạn thật sự chứ không phải nhân vật ảo, và tao không mong đợi
tâm sự đã đời rồi lúc sau nó quên hết". Before, only the last messages went to the model.

- **Stored** (`core/chat/memory.ts`, synced key **`chat-memory`**, merger `mergeMemory` with law tests): per person
  - notes: `{ id, kind: fact | feeling | thread, text, weight 1–3, at, up, gone? }`, one short English line each about
    the learner ("sister Mai visits on weekends", "stressed, boss pushes hard", "IELTS exam Friday, ask how it went");
  - a rolling summary, 2–4 sentences, of what the two talked about lately (`{ text, at }`);
  - **the story so far** (`story: { text, at }`, 2026-12-18; owner: "nó không nhớ gì chuyện trước kia à"): the whole relationship in order (how they met, dates, fights, break-ups and reunions, big moments), at most `STORY_MAX` (1,800 chars, about 450 tokens added to EVERY request, system prompt only; the prompt budget grows by that and nothing else). It is written by the same answer (tail JSON `memory.story`, no extra call): `""` = nothing new, unchanged; otherwise the WHOLE extended story, which the model keeps, adds to and, near the cap, compresses at the oldest end. In code (`memory.ts`): `fitStory` drops whole sentences from the START until it fits (the newest always stays), `nextStory` refuses a "new" story under 60% of the old one unless the old was near the cap (a rewrite that lost the past) and keeps the old `at` when the text is the same. Merge like the summary (later `at`; "Quên hết" drops it, below); data without `story` loads. The prompt shows it as "THE STORY SO FAR" and says the store's relationship (WHAT YOU SHARE, `standing`) is the only authority on where the two stand now. UI: `MemoryView`, a closed `<details>` "Chuyện từ trước tới giờ" / "The story so far", only when there is a story.
  - `cleared` ("Quên hết", a time that travels). It covers everything that was there, also what a machine whose clock is ahead wrote, and
    what is said, or deleted, afterwards is stamped after it (so is "Xóa đoạn chat" in the threads). A machine that has not seen it
    yet and talks on still holds the old story, and extends it with a later time: so a person's `cleared` is also the last "Quên hết"
    that copy knows of, and a merge takes the summary and the story only from the copies that know the last one, and drops every note
    first written before it, however late it was updated. A new note of that talk stays. The price: a machine that never knew that
    person's old story, or pressed "Quên hết" itself a little earlier, loses its summary and story too (the next answer writes them
    again; its notes stay). Not covered: a build from before 2026-12-23 that merges first joins the old story to the "Quên hết" by
    its time alone, and nothing says so any more.
  Merge: notes a union by id, the later `up` wins, a deleted note keeps its tombstone (the later `gone`); the later
  summary; the later `cleared` drops everything from before it. No cap inside the merge (it would break its laws); every local
  write keeps at most `MEMORY_MAX` (30) live notes, the least important then the oldest dropped first, and the newest
  60 tombstones.
- **No extra request.** The answer's JSON gains `"memory": { "notes": [...], "summary": "..." }`: 0–2
  notes per answer (`MEMORY_OPS_MAX`), only from what the learner said, never guessed; a note with the `ref` of a note
  it was shown (`#2`) updates it in place (exam done → "passed IELTS 6.5, happy"; id and first time kept), without a
  ref it is new. A missing or broken memory part changes nothing. The ref is the note as it was numbered in the request: one
  deleted before the answer lands is not updated and does not come back; "Quên hết" pressed meanwhile drops the whole part.
- **Sent with every message**: the person's live notes (the most important, then the newest first, each with its ref,
  kind and how long ago: "3 game days ago") and the summary, in the system prompt ("WHAT YOU REMEMBER ABOUT …"). The window of
  recent messages grew from 16 to 24 (`WINDOW_MSGS`). Rough size per request: system prompt with persona ~1,200 tokens,
  30 notes ~450, summary ~100, 24 messages ~1,500 at most: about 3,000 input tokens at the most, far less in a young
  chat; the output stays ~150–250 tokens (reply, review, memory).
- **Used like a friend** (the prompt): follow up on an open thread when it fits, not every message; remember feelings;
  never recite the notes, never say when the learner told them, never mention notes or memory. A friend, not a
  therapist: warm, no lectures; something serious (self-harm, a crisis, feeling unsafe) gets a brief, gentle nudge,
  in character, to talk to someone real they trust or a local helpline.
- **Seen and deleted by the learner**: a book icon in the chat's header opens "X nhớ gì về bạn" (`MemoryView`) in place
  of the messages: the summary, the notes (kind, how long ago, ✕ = "X quên điều này"), a line saying AI wrote them and
  can remember wrongly, and "Quên hết" (with a confirm). "Xóa đoạn chat" keeps the memory and says so; the memory has its
  own clear.
- **Fewer, and on one clock (owner 2026-12-22, Lily's prompt: "check xem prompt ổn không")**: of 22 notes, 11 were "Lily is still
  hurt" in other words, two facts were there twice, and some held a copied "(today)". `notesToShow` (`core/chat/memory.ts`)
  sends one of the notes that say the same (three quarters of their words) and only the newest 4 feelings; nothing is deleted,
  the learner's list still has them all, and refs stay those of the whole list. A "new" note that repeats a live one updates it.
  Every age in the prompt is in GAME days (`core/chat/ago.ts`, the story's clock), the notes with the real days beside them once
  there is one; "Lately" and the quiet line counted real days before. The person is called by the learner's name everywhere in
  the prompt (`oneName`): briefs and events said "the learner". The three quarters and the 4 are guesses. Not tried with a real key.
- Not tried live: whether a real model writes good notes, updates them by ref instead of duplicating, follows up
  naturally, and keeps to 0–2 notes; how a real conversation of weeks reads.

## 9. The same on every provider (2026-12-07)

Owner: "cái chat phải giống ở tất cả provider chứ ko phải thằng này thế này thằng kia lại khác".

- `core/chat` and the UI know no provider: one request shape (`aiStream`: system prompt, messages, `maxTokens`,
  `reasoning: 'off'`, `temperature`, no provider JSON mode: the prompt alone defines the answer's shape). Where the
  system prompt goes, max-token field names, reasoning / thinking controls, a temperature a model rejects (resent
  without it before any output), finish reasons: the adapters' business (`core/ai/providers/*`).
- 2026-12-15 (owner: "prompt có dùng chung không mà bug tùm lum vậy, cứ đổi model là bug", then "sao không giải
  quyết trong 1 request"): the prompt was one for every provider, but the answer's shape (reply + `@@REVIEW@@` + JSON)
  was kept by the prompt alone, and Claude Haiku 5.5 answered bare (no review, no dots, no mood). An answer is now ONE
  JSON object in the provider's own JSON mode (`CHAT_SCHEMA`: reaction (§14, since 2026-12-22), reply, mood, review, memory, photo; every key required so
  OpenAI strict mode holds the order), one request (until 2026-12-22 with the review in it, §2): the reply comes first and streams as it is written
  (`streamedReply` reads the half-written string). A free-text answer (a server that ignores JSON mode, older
  answers) is still read the old way (`splitTurn`). The text a partner writes first keeps the old plain shape.
- The end of a stream is one rule in every adapter: without its end signal (Gemini `finishReason`, OpenAI-style
  `finish_reason` or `[DONE]`, Anthropic `stop_reason` / `message_stop`) a stream is cut: a 'network' error
  (`STREAM_CUT_DETAIL`), nothing stored.
- One parser for every answer (`core/chat/prompt.ts` `visibleReply`, `cleanReply`, `splitTurn`): a code fence round
  the message, a bolded or fenced mark, a label ("Reply:"), quotes round the message, a fenced JSON, words before or
  after it, a JSON begun without the mark, no review at all: all land on the same message and the same review.
- `core/chat/providers.test.ts` runs one chat turn (stream, review, writing note, memory, summary) through Gemini,
  OpenAI, Anthropic, OpenRouter and openai-compatible, each streamed in its own wire format by a mocked fetch: one
  request for the answer and one for the review, the same system prompts sent, the same stored turn; the same for a fenced
  answer, a missing mark, a broken review and a cut stream.
- Every provider was tested with mocks only, never a real key. Known ways a real one may still differ: a small local
  model (Ollama, LM Studio) may ignore the format (no mark, prose instead of JSON): the reply is kept, the
  memory is lost for that turn, and so is the review when its own answer is prose; reasoning models (some OpenAI / OpenRouter ones) may spend tokens thinking and answer
  slower; Gemini sends a short reply in one or two pieces (the typewriter hides it), OpenAI and Claude in many; a model
  may write notes or the summary in a different style or language than asked.

## 10. Người yêu tự nhắn: the partner texts first (2026-12-14)

Never two in a row: while their own last text is unanswered (`waitsForReply`: last message theirs, more than 2 minutes after the learner's last), no next one is written and no dot shows; the due time stays, so it comes after the learner writes (owner 2026-12-19: "chủ động nhắn tao mà tao không trả lời thì đừng nhắn tiếp").

2026-12-15 (owner, after a fight: "sau khi cãi nhau ỏm tỏi thì nó nhắn tin như chưa có gì xảy ra à? … tao mở máy khác thấy nó
nhắn qua ngay"): the prompt asks for no fixed kind of text any more; one general line says the text comes from where the
two left things and how long ago, feelings carrying over as for a real person (no list of cases: "đừng hard code"). A
thread that already has their texts (synced from another machine) gets the normal gap on a new browser, not the quick
first text, and a due time passes without a text when the learner wrote in the last 10 real minutes or the partner's
last text (any machine) is newer than the shortest gap, 0.5 game day (`threadBusy`). (The first version counted ANY
message for 30 minutes: longer than the gap, so the partner's own last text skipped nearly every next one; owner: "giờ
người yêu không chủ động nhắn tin nữa".) A busy thread only delays the due text, never drops it: it comes once the
conversation is a few minutes old (her replies count as conversation, so it never lands on a chat that just ended).
Then (owner: "chủ động nhắn tin mà nội dung gì kỳ vậy"): no list of topics ("a small thing from your day" is gone);
the text is what someone in their place would really send at that moment, and a text already sent is never sent again
in other words. They always text when it is due (a quiet choice was tried and refused: "vẫn phải nhắn chứ, không thì sao
tao biết bug hay không").

The partner (dating, engaged or married: `chatPartners`) writes first now and then, every 0.5 to 1.5 GAME days picked at
random (owner: "1–4 ngày game", then "1-3 ngày", then "0.75-2", then "0.5-1.5", a game day being 14 min 20 s of the town's clock, which stands still while the app is
shut or the player is away from the town, and moves on with a sleep). Still one request per message. Written at first only when
the learner opened Nhắn tin, the text then came from the learner's own move; the owner (same day): "bật chat thì lúc
đó tao chủ động chat rồi vợ chat làm gì nữa". So it is written when it comes due while the learner is in the town with
the page in front of them (`features/chat/pings.ts usePartnerTextRunner`, every 10 s, never with the page hidden), or
when Nhắn tin opens and one is still due: ONE message by the AI (`core/chat/partnerText.ts writePartnerText`,
`features/chat/partnerTexts.ts sendDuePartnerTexts`, one run at a time); the next time is set before the request, so
nothing pays twice, and a failed request waits for the next time (no retry; only the AI layer's one try on the lighter
model after a 5xx or a timeout, as for a "Gửi"). A toast gives the first words ("Lily nhắn: “…” ·
Chơi → Nhắn tin"), and the dots of §12 stay until it is read. **An ex** (a breakup or a divorce, not together again:
`chatExes`) texts too, every 3 to 5 game days (owner: "lâu lâu vợ cũ/người yêu cũ cũng nhắn … khoảng 10-30
ngày", then "4-7 ngày", then "3-5"), and can be texted back whatever the hearts. **The first text** of a partner on a browser comes 2 to 5 minutes into the town (owner, same day:
"Cho tới sớm": dating since the night before, nothing had come), the next ones 0.5 to 1.5 game days apart; a partner who
has not written yet whose time is further off (set by an earlier build) is pulled in (`partnerScheduleFix`; the mark
`<who>#wrote` sits in the same device-local schedule). A break-up or a reunion draws a new time by the new rule (the mark
`<who>#ex` says which rule drew the one there is).

- **The schedule is this browser's** (`KEYS.chatPartnerNext`, device-local): a time of the game clock, and every machine
  keeps its own game clock (`gameClock.ts`: holds and sleeps per browser). Kept in the synced threads at first, it was
  compared with another machine's clock and merged by the later time: on a second machine a partner wrote at once or
  went quiet for days. Each machine now counts its own days; the messages themselves are synced as before.
- **The prompt** is the persona's own (`chatSystem(ctx, first)`) with what they remember about the learner
  (`contextWithMemory`, so "So how did the exam go?" can come from them), the last messages written into the prompt
  (oldest first), and an end of its own: write one message of your own, a small thing from your day, a thought about
  them or a light follow-up; never guilt them for being quiet, never repeat your last message. The user turn is only
  `FIRST_CUE`, and the prompt says it is a cue, not the learner's words (sent as the learner's message, it was reviewed
  as their English and could be answered as if they had said it). No review and no memory update come back, only a
  mood after the mark, stored with the message.
- **Texts sent before the learner wrote** (a fresh thread, or a window that starts with theirs) are left out of the
  conversation sent to the model, which must start with the learner; their words go into the prompt instead
  (`openingTexts`, `ChatContext.opened`), so the next answer knows what they said first.
- **The time of day** the prompt gives (`whenLine`) is only the town's part of the day (its game clock; the real
  weekday would not match the game's days): a partner does not say "good morning" to a town at night. "Chơi lại thị trấn
  từ đầu" clears this browser's schedule too (`GAME_DEVICE_KEYS`).

Not checked with a real provider: the first-text prompt was tested for what it holds, not read back from a model.

## 11. Ảnh: a person sends a photo when asked (2026-12-14)

The owner: "ví dụ Lily nói đang ở chỗ làm việc, tao xin Lily chụp ảnh selfie thì nó chụp được và gửi cho tao không",
and "không chỉ gemini, chatgpt other provider nữa".

- **When:** only after the learner asks. The reply's JSON may carry `"photo"`: one English line of what the picture
  shows (`prompt.ts photoLines`, offered only when `ChatContext.photos`: some configured provider makes pictures and
  this browser has photos left today). Without them the person says lightly that they cannot send one now, never
  pretends to. The first-text prompt (§10) offers none.
- **One more request, from the same click:** after the reply is shown, `features/chat/takePhoto.ts` asks
  `aiImage` (core/ai) once: the person's drawn portrait (`public/portraits`, facing the viewer when drawn so) as the
  reference, so the face and the visual-novel style stay theirs (not a real photo, not the 3D people), the reply's
  line as the scene, square, PG. Failed: "Thử lại" (the learner's click) asks again. At most `PHOTOS_PER_DAY` (5) a
  day on a browser (`KEYS.chatPhotoDay`, device-local), counted before the request.
- **Which provider** (`core/ai/client.ts aiImage`, `canMakeImages`): the one the learner chats with when it makes
  pictures, else any configured one that does. Gemini (`generateContent`, `responseModalities` TEXT + IMAGE, default
  `gemini-3.1-flash-image-preview`), OpenAI (`/v1/images/edits` with the reference as a data URL, JSON; without one
  `/images/generations`; default `gpt-image-2.6-sunburst`, 1024 × 1024, quality low, webp), OpenRouter (chat
  completions with `modalities: ["image", "text"]`, default `google/gemini-3.1-flash-image-preview`). Claude and a
  local OpenAI-compatible server make none. Model names checked against the providers' docs on 2026-12-14; each can be
  changed in Cài đặt → Trợ lý AI → Nâng cao → "Model ảnh". No provider has a free tier for pictures (Gemini's pricing
  page: "Not available"): every photo is paid.
- **Where it is kept:** the message says so (`ChatMsg.photo`: the line and the device id, synced like the rest of the
  thread); the picture stays on the browser that made it (`core/chat/photos.ts`, IndexedDB `nghe-noi-am-photos`,
  the admin sandbox its own `nghe-noi-am-admin-photos`, the
  newest `PHOTOS_KEPT` (120)): a few hundred kB each would fill localStorage and the account. Another machine shows
  "Ảnh nằm ở máy đã nhận nó."; the same machine without it (site data cleared) offers "Thử lại". "Xóa dữ liệu" and
  "Chơi lại thị trấn từ đầu" delete the pictures of the browser they are pressed on (`clearPhotos`).

Not checked with a real key: no picture was made by any provider; the request shapes are tested against the docs, not
against the live APIs. Not seen on a phone.

## 12. Signs: a message waiting (2026-12-14)

Owner: "khi vợ chủ động nhắn cho tao thì có dấu hiệu gì để biết không?" (there was none). No AI call for any sign.

- **Unread** (`core/chat/pings.ts`, `KEYS.chatSeen`, device-local): their messages after the thread was last open on
  this browser (`markThreadSeen`, when `ChatThread` shows them); what was said before the signs began on a browser
  never counts.
- **Where:** a dot on "Chơi" and on the Nhắn tin tile, its title "Lily nhắn cho bạn" (`TownHud pinged`, from
  `useChatPings`: the unread and the partners or exes whose text is due); in the contact list the name in bold and a
  dot. A "… is typing" line was considered and left out (owner).

## Saying the same thing in every reply (2026-12-16)

Owner: "she needs space one billion times". The rule "never reuse your own words" was already in the prompt and did not hold: the
model reads its own "I still need space" in the chat above and says it again. Now `wornOut` (`core/chat/prompt.ts`) finds what the
person's last 6 texts say in two or more of them, whatever it is (no list of cases), and the last lines of the prompt name it: the
learner has heard it, leave it out unless asked about exactly that, let the feeling show in the tone. The same for calling the
learner by name nearly every text. No extra request. The third repetition is what it stops, not the second; not tried with a real key.

## The partner's own story (2026-12-16)

Owner: Zoe texted "I never dated Max", while in her confession Max walks in on the two. The chat heard of Max only from episode
cinema-6, and that episode and the confession both open at 8 hearts: the learner had confessed without hearing it. Now:

- Zoe's and Max's briefs have stages from her confession on (`personas.ts`; a stage may hang on a scene of somebody else's route, and since
  2026-12-22 on a flag, `if` / `unless`: how a date went, `cafe-bad-9`, or what the learner picked).
- Emma, Kim, Mia and Sarah know dates 4–10 as they were played, a bad one as it ended (2026-12-22). So do the others in them, only
  their own part and only once the learner played that date: Ben (Emma), Grace (Kim), Leo (Mia), Daniel (Sarah).
- Every partner is given the scenes the two lived through (`context.ts sharedMoments`: the confession and the 4 newest, title,
  setting and what happens, Vietnamese, 380 characters each at most; a scene that ended early only up to there), and told never to deny them.
- EVERY confession opens only once the episodes of that person open by 8 hearts were heard (`episodes.ts untoldEpisode`), not Zoe's
  alone. An episode heard once the two are together says "Chuyện hồi hai người chưa hẹn hò."; what stopped being true (`Suitor.past`:
  Zoe seeing Max) is in no greeting and no street moment any more.

## Angry is angry everywhere (2026-12-16)

Owner: "đang cãi nhau mà vẫn nói chuyện bình thường thì có ổn không" (Lily furious in the texts, cheerful on the bench). Now anybody who
is upset turns the learner away: walked up to, they say one cold line over their head (the refused hug's lines, no new clips), a toast
says why and what helps, and "Hẹn hò & gia đình" opens when making up is possible now. No quick chat, episode, greeting or visit
meanwhile. Upset = a quarrel not made up, living apart, a filing, days asked for (`affection.ts upsetOf`), or the moods of their own
texts in the last 2 hours (`core/chat/upset.ts textAnger`: a "pout" or two "sad", over once they text warmly, after three plain replies,
an apology that was enough, or with time; no AI call). Since 2026-12-17 all of it is read through one model, docs/mood.md. The hug wheel follows the texts too. Westbay's quick chats are not covered. The 2 hours are a guess.

### 10.x An ex after a break-up scene (2026-12-17)

When the break-up was played as a scene (docs/town.md §42), the ex's FIRST text carries what happened: `ChatContext.breakup` (`breakupNote`, `features/chat/context.ts`) tells the prompt the reason, how the ex took it by bond, how the learner left and the idea of the draft for that case. The idea of the first text is only in the prompt until the ex has texted since the break-up; the reason stays after that. No new request and no new schedule: the text still comes by the old rule (3–5 game days, page in front, key set).

### 10.y Max and Zoe after the street scenes (2026-12-17)

`maxChatNote` (core/town/maxDrama.ts) gives Zoe's and Max's chat prompt one `drama` line (`ChatContext.drama`, "What happened around the learner lately (true, you know it)"): Max knows he warned the learner, keeps his shop shut to them while it is, and, after S8, that he hit them (ashamed, not taking it back) or called them out; Zoe knows Max warned the learner, that he exposed the other courtship, and that she gave three days or walked away. Never softer than the scenes, no promise of what comes next, no AI call of its own.

**Where the two stand, from the one book (2026-12-18).** Owner: Max told Zoe about Lily and Zoe broke up with them, yet Nhắn tin with Zoe on the phone said "We never broke up, we just went on a date tonight". The relation was always read from the book (`relationsOf`; S8's ways where she leaves write a real `broke-up` by them, so `ChatRelation` is `'ex'`; the ways where she gives three days only write `max-exposed-told`, she stays `dating` until the three game days run out, and those days are counted on each device's own game clock), but the prompt said only "used to date; it ended" and fed back the memory written before. Now `standingOf` (features/chat/context.ts) writes `ChatContext.standing`: a break-up with its age in game days, who ended it and why (Max told her about X), a reunion, or Zoe's deadline with the days left; and `ChatContext.since` (the last change). `memoryForPrompt` (core/chat/send.ts) drops a summary, feeling or open thread written before `since` and marks an older plain fact "written BEFORE you broke up"; refs stay those of the whole list. The merge of `town-life` is a union of events by id, so a break-up from one machine cannot be undone by another's newer unrelated change (tests in features/chat/standing.test.ts). A machine that has not synced yet still shows the old state: sign in to the same account and sync on both.

## Tâm trạng: moods (2026-12-17)

Owner: "chat giờ thể hiện tâm trạng và nó ảnh hưởng đến cả gameplay hiện có". The whole design is docs/mood.md; in the chat:

- a quiet line under the name with the reason ("Đang giận: bạn lỡ hẹn hôm qua"), the mood's word in the people list; nothing when
  calm. A 64px face beside a reply only where the kind of face changes (`core/chat/rhythm.ts faceChanges`);
- the AI may answer with any of the 27 faces (`readMood` takes near words, anything else is `neutral`; old messages load);
- the reply's lines are separate texts (at most 4 since 2026-12-19, the prompt asking for one to four short texts; the last carries the face, the photo and the ▶ of the whole answer). The rhythm is
  the mood's (`rhythmOf`): cross = "Đã xem", a silence, then the dots (never dots that stop and start again: owner 2026-12-19); at most 3 s, a tap skips it, an error shows at once,
  reduced motion has none. All from the ONE answer of one request;
- `ChatContext.feeling` (`core/chat/moodPrompt.ts`): HOW YOU FEEL NOW in the system prompt, with what making up takes, and never
  threats, self-harm, guilt or insults. The tail has a new required key `forgive` (`no` / `a little` / `yes`); the app checks a `yes`
  (`core/town/moodEffects mendOf`: a bare "sorry" ends only a small thing), then writes it down for the town too (`noteSorry`);
- who texts first: somebody quiet or soft who is upset stays silent, one who misses the learner comes half the shortest gap sooner.

Tried with a local fake AI only (`scripts/mood-stories.mjs`): whether a real model plays a mood well and judges an apology fairly is
not known.

## 14. Reactions, and ending without a text (2026-12-22)

Owner, after Lily answered "okay, i have to back to work now, see you and pip later" with two more bubbles that gave his words
back: "làm giúp tao chức năng thả emotion cho tin nhắn, cả tao và AI đều có thể thả tim, like,... như messenger và tùy tình huống
AI có thể kết thúc luôn cuộc trò chuyện mà không cần trả lời lại".

**The set** (`core/chat/reactionKinds.ts`, small because the sync merge loads it with the first page; the rules in `reactions.ts`): heart ❤️, like 👍, laugh 😂, wow 😮, sad 😢, angry 😡, Messenger's six. Emoji, not icons:
they are content of the chat, as in the bubbles (the design system's "no emoji as icons" is about the app's own controls; the button
that opens the row is a lucide icon). A chip sits on the lower corner of the bubble.

**The learner reacts:** a tap on a person's bubble opens the row (`features/chat/Reactions.tsx`; on a phone a long press copies the text instead, §3); with a mouse or
the keyboard also the small button beside it (seen on hover and focus). Arrows move, Enter picks, Esc closes only the row. The one
that is on takes it off. It is only stored: NO AI request. The next message's request tells it (`reactionLines`: "Nam put ❤️ on
your text …, since their last message"), once, with the first message after it, and the person may pick it up or not.

**The person reacts** in the same one request that writes the reply. The answer's JSON begins with a new required key:

```
{"reaction": "heart|like|laugh|wow|sad|angry|none", "reply": "…" or "", "mood": …, "forgive": …, "review": …, "memory": …, "photo": …}
```

- Before `reply`, so how to answer is decided first and the chip shows before the text (`streamedReaction`); "none", not "",
  because Gemini refuses an empty name in an enum.
- Never a text: a reaction the model writes INTO the message ("[reaction: heart]", "(reacts with ❤️)", "<reaction>…", a line
  "Reaction: heart") is taken out, also half-written in the stream (`pullReactionTag`, `hideHalfTag`), and counts as the
  reaction. Words in brackets that only begin like one ("(reaction to the movie, I guess)", "(React Native)") stay. A name nobody
  knows, beside a text, is nothing. A reply that is only one of the six emoji is the reaction, except with a photo.

**No text.** `wordlessFor` (code, not the model) says before the request how far they may go:

| | when | allowed |
| --- | --- | --- |
| `no` | the message asks (also without a "?"), apologises, tells something heavy (a list of words), or is the first one ever | words; an empty reply is an error with "Thử lại", never asked again by itself; pressing it is a NEW request (the first one was paid for too) |
| `react` | everything else | a reaction can be the whole answer |
| `read` | as `react`, and they are angry / hurt / sulking / jealous / heartbroken at strength 2 or more, and did not leave the message before on read | also nothing: left on read |

An empty reply with "none" to a goodbye, or with a reaction nobody knows, from somebody who is not cross is shown as 👍
(`noTextAnswer`), not as an error and not as a bare "Đã xem"; to any other message "none" and no text is an error.

The prompt has the general rules (no last word needed, never a goodbye given back in the learner's words, one text at most when a
talk closes), and its very last lines speak about THIS message: "needs words", or, when `closingOf` finds a goodbye or a last
"ok / thanks / haha", that a reaction with an empty reply is best. `closingOf` looks only at the LAST clause ("i have to
go home because my mom is sick" is no goodbye), and an "ok" / "yes" that answers a question of theirs is no last word. Questions are
found clause by clause, commas too, with a name or a pet name first and with words left out ("you okay", "want to go out tonight").
All of these are simple English patterns: they will miss some.

What is stored: the learner's message gets `react` and `ended` (the face they had); no message of theirs. `ended` keeps all that
followed from a reply: the mood of the texts reads it as an answer (`upset.ts theirTurns`), the header and the list show that face.
The review, the writing note and its card, the memory, `forgive` and the partner's schedule run as with a text. The next request
shows the emoji as their turn (so two messages of the learner are not read as one); after a silence the prompt says it.

On the screen: as soon as the stream says no text follows, the dots go and the chip is there, before the rest has come. "Đã xem"
stands under the learner's last message only when they gave neither text nor reaction: without it a silence looks like a lost
answer. The chip has a label ("Lily đã thả tim").

**Stored and merged:** `ChatMsg.react = { r, at }`, one per message (only the other side reacts). Taken off = `r: ''` with its time, so a merge
does not bring it back; a change is always later than what it replaces, whatever the machine's clock says. Merge: the later `at`,
the same time by name; `ended` from whichever copy has it. Old threads have neither field. "Xóa đoạn chat" drops the reactions
with their messages.

**No game numbers:** a reaction gives no hearts, points or mood by itself.

**Not tried:** a real model. Whether it stops at the right moments, reacts too often, or still gives a goodbye back is unknown until
the owner chats; code guarantees only that a question, an apology or a heavy message it recognises is never left without words, not that
an echo is impossible. Tested with unit tests and a local fake AI in headless Edge (375px, Vietnamese / English, light / dark, the
keyboard on a desktop); no real phone, no other emoji font than Windows'.

## 15. Voice messages (2026-12-22)

The app exists for listening and the chat was reading and writing. Owner, 2026-12-22, agreed: sometimes a person sends a voice
message, and the words show only after it was listened to. Rules: `core/chat/voice.ts` (pure); the bubble:
`features/chat/VoiceMessage.tsx`; the switch and "can anything speak here": `features/chat/voiceOn.ts`.

**Which answers are one.** The code decides WHEN, before the request; the model may still decline, and writes the line as speech.

- `mayBeVoice`: never the first thing a person says in a thread, never right after another voice message, never a photo, and never
  where the words must be read: the learner did not catch something or asks what a word means, writes Vietnamese (any of its
  letters, "café" and the like aside, or the common stuck phrases without marks: "toi khong hieu", "la gi"), tells something
  heavy, says goodbye, or the person is cross (strength 2+: how to make up must not be misheard). "I can't really hear", "no
  sound", "my speaker is broken", "text me instead" stop them for the next 10 messages of the chat; tied to the message or the
  sound ("I can't play tennis" does not). Simple patterns: they will miss some.
- `VOICE_RATE` 1/3 of what is left: with never two in a row about one answer in four at the very most. A guess.
- Only an ANSWER: the text a partner writes first (§10) stays a text (its toast shows the words, and its shape has no flag).
- A model that alone chose would do it always or never; code alone would read out a line written to be read.

**The answer's shape.** Only on such a turn: `chatSchema(true)` puts a required boolean `voice` between `reaction` and `reply`, and
the last lines of the prompt ask for one spoken line (at most 25 words, "I'm gonna", "wanna", no emoji). Every other turn sends
exactly the schema and prompt it sent before. One request, as always.

- Stream: on such a turn nothing goes to `onReply` until the flag has said `false` (`streamedVoice`). `true`: `onVoice`, the dots get a
  small mic ("Emma đang ghi âm"), no word of it is given out. A flag that is missing, malformed, behind the reply or in a free-text
  tail: nothing shows until the end, then it is what the whole answer says (no usable flag: a text).
- `voice: true` counts for nothing with a photo (a photo line written into the reply included: `tellsPhoto`, `PHOTO_LINE`), with no words, or over `VOICE_MAX` (220) characters: a text then. The reply becomes one
  line without emoji or a "[voice message]" label (`saidWords`).

**What the learner sees.** A bubble with ▶ and still bars, no words (they are not in the page at all, the list of people says "Tin
thoại"). After a listen to its end: "Chậm" (still connected, as the playback rules ask while the words are hidden) and "Hiện chữ".
Then it is a bubble like any other (reactions, ▶), with "Rõ từng từ" under it until the chat is left. No score, no timer. A listen
that was stopped does not count; one more after a reload does.

**What plays.** `speak(connectedText(words), { mode: 'connected', voice })`, on a click only, in that person's voice. 'clips' (the
default) and 'browser': the browser voice, free (such a line never has a clip). 'ai': the FIRST listen of a message makes one paid
voice request; listening again and "Chậm" are the same clip from the cache; "Rõ từng từ" is another style, so its first press is
one more. Nothing is prefetched. The mic by Gửi and any ▶ of the chat are never on together: opening the mic stops what plays (a
voice message stopped so was not listened to), and every ▶ closes the mic; on speakers it would write the hidden words into the box.

**No voice.** No English voice in the browser within 3 s (voices of other languages may be listed first) and no AI voice: none is ever offered, and one from
another machine is its text. If a browser says it can but nothing sounds, the words show at once with a line saying why, and no more come until
the page is loaded again. (Brave with its strictest fingerprint blocking may give an empty list of voices: messages are then text.)

**Stored.** `ChatMsg.voice = { open }` in `chat-threads`: `open` is when the words were first shown, 0 = not yet. Synced: words seen
on one machine are seen on the other. It only ever goes from 0 to a time; a merge keeps the earlier time, and a copy without the
field (an older build) changes nothing. Old threads have none. A message shown as text because the learner switched
them off counts as opened; one shown because this device has no voice, or nothing sounded, does not (text here until the page is
loaded again, `open` left alone: another machine can still play it; while no voice is here the model is not told "only heard"). A
request cut by a reload stores nothing, as before. The switch "Nhận tin thoại" (under the people) is `KEYS.chatVoice`, device-local:
a phone on the bus and a computer at home differ.

**What the person knows.** While the words of their last message are not opened, one prompt line says the learner only heard it: an
answer that does not fit was probably misheard, say it again simply, never ask whether they listened (`voiceLines`). Once opened,
nothing.

**Not recorded:** nothing goes to the stats or the report. **Not tried:** a real model (how often it declines, whether it really
writes spoken English), a real phone's voices, the audio unlock on iOS, the paid voice. Checked with a local fake AI
(`scripts/mood-stories.mjs <folder> --only voice-phone,voice-desktop,voice-off,voice-guard`).

## 16. Nói chuyện trực tiếp: talking face to face (2026-12-22)

Plan approved by the owner: `docs/drafts/westbay-free-talk-plan.md`, step 1. At Tess's coffee cart in Westbay, "Bắt chuyện" beside
the usual button, then "Nói tự do" (§18), opens "Nói chuyện với Tess": type or speak anything in English, she answers through the AI, aloud. The same
engine as Nhắn tin, with two seams:

- **The medium** (`ChatContext.medium: 'face'`, `place`; `core/chat/face.ts`): the prompt says they stand at the place talking, one
  or two short spoken sentences on one line, no emoji, reaction, photo, voice message or silence. Persona, mood, memory, facts,
  the review and the JSON shape are the same; the prompt of a text is what it was. `faceWords` takes out of an answer what
  cannot be said (emoji, *stage directions*).
- **Where the turns are kept** (`core/chat/turns.ts TurnStore`): Nhắn tin gives `chat-threads`, a talk gives `heldTurns()`: memory only,
  the last 24 as context, gone when the panel closes. Written as from a text: `chat-memory`, `writing-notes`, the `write:` cards.

**Who** (`features/chat/access.ts canTalkWith`): a text AI is set up, the person has a place in `TALK_PLACES`, and their first scene
(`ct-<id>-1`) was heard to the end. Hearts do not matter, and `canChatWith` is unchanged. One more person is a line in `TALK_PLACES`,
a brief in `personas.ts` and a few errands in `talkIdeas.ts`. Nine since 2026-12-22 (owner: "ok làm hết đi"), each with an
everyday errand their brief knows how to go through, one question at a time: Tess (coffee), Mrs Okafor (tickets, the way), Jun (a phone), Gianna
(a table, a dish), Pete (something lost), Poppy (an order, a wrong delivery), Hal (fish, a bargain), Wren (a film, seats), Bo (a room). The first
four have situations too (§18); for the others "Bắt chuyện" shows "Nói tự do" alone. **"Thử xem: …"** on the opening panel of a FREE talk shows one errand in
Vietnamese (`talkIdeas.ts`, four each), and "Gợi ý khác" (button and the shared hint key, until something is said) another: only words to
start from, not told to the model, not checked, nothing scored. None of them is one of that person's situations over again. A situation shows
its own want and things to do, never an idea. Prices and films not in a brief are the model's inventions. Stages follow the Westbay scenes and jobs. Mrs Okafor's
number nine is said one way everywhere: four eighty return, forty minutes, stand four, the last one for the town at ten fifteen (tested; the
single at two ninety is ours, no scene names it). Tess's brief follows her two scenes and her route (`reached` now also knows the Westbay scenes
heard); she has it when she texts too. A stage about a shared home is told only `while: 'married'` (a scene stays played after a
break-up, so an ex would hear it for ever). Without an AI nothing of this shows anywhere.

**The panel** (`features/chat/TalkPanel.tsx`, its steps in `talk.ts`): only the last exchange. Her answer is spoken as soon as the
stream has closed it (`onSaid`), before the rest has come; its words wait behind "Hiện chữ", and each new answer is hidden
again. The mic only fills the box. One "Gửi" = one answer and the review of the line (§2); a review that failed says so in one quiet line (and "Xem lại" how many did);
nothing runs by itself; an answer that arrives while the page is
hidden is not spoken. X, Esc or leaving the page stops the voice and lets her go. "Thử lại" keeps what was typed meanwhile. Esc in the box with a
line half written only leaves the box. After a goodbye there is a "Kết thúc" button; nothing closes by itself. On a phone the sheet is as tall as what it
holds, so the two stand in sight above it; "Xem lại" may fill the stage. While a talk is open nobody texts by themselves
(`partnerTexts.ts faceTalk`): a due text waits, and the person just talked with waits as after a chat.

**The voice is the browser's, always** (`browserOnly`), even with the paid AI voice chosen: every answer is new, and a free key makes
ten clips a day. A line that makes no sound (an online voice whose server did not answer) shows its words and keeps "Nghe lại";
two in a row count as no voice until the page is loaded again. A browser with no English voice shows the words at once and never asks `core/tts`, whose `browserOnly` falls back
to the AI voice there. So this is practice in speaking and answering, not in hearing connected speech; the panel's closed
explainer says so, and that being understood by the mic does not mean good pronunciation.

**Closing** shows "Xem lại cuộc nói chuyện" when a line of this talk got a correction (each with its fix and reason, "Bỏ lỗi này" as in
the chat); otherwise it just closes. No score. A turn still on its way (`talkAsk.ts`): before the first word of the answer
has come it is given up and leaves nothing; after it (it is paid for) it finishes unseen, its review after it, and leaves the memory, the note and
the mood (a situation: the note and the ticks, §18). A review that lands late joins "Xem lại" when that is open; when the talk just closed (nothing had been found yet) its
sentence is only in Câu trong game. Closing itself asks for nothing: these belong to the "Gửi" already pressed.

**No xu, no friendship points.** The mood does change: a talk has no thread to read it from, so an answer that shows her hurt or
cross leaves a note of kind `talk` in `town-mood` (`noteTalk`; no new key), read together with the anger of the texts
(`core/chat/upset.ts`), and an apology works as in Nhắn tin. The mood says whether it was said or texted (`PersonMood.said`),
and so do the prompt, the town's reason, the words of making up (`townMakeUp.ts SAID_SET`) and the Ôn tập card (`WritingNote.said`).

**Not tried:** a real model (does she keep to one or two sentences, how long until she speaks), the mic with a Vietnamese accent,
a real phone (iOS may refuse a voice that starts after the wait), how it sounds. Checked only with a local fake AI in headless
Edge: `node scripts/talk-run.mjs <folder>` (pictures; `--who pete`, `--flags early,partner,flat,noai`).

## 17. What the learner produced, counted per day (`chat-days`, `core/chat/produced.ts`, 2026-12-22)

The threads keep their last messages and `writing-notes` its newest 400, so neither can say how last month went. `chat-days` counts,
per browser and local day and for texting and face to face apart: turns (`n`), how many of them were `judged`, `bad` (at least
one mistake of kind `error`), the English words, and per `MistakeCat` the turns with such an error (two of a kind in one message
are one). A message nobody answered (an error, given up before the first word) is not counted.

- **Counted when it is answered, judged when its review comes** (§2). A review that failed, was not asked for (one word), or says
  nothing about the message is **no verdict**, never a clean turn (`reviewPrompt.ts saysSomething`: no list, a list with an
  error in it that had to be dropped while no other error is left (broken, misquoted, or its fix refused or unchanged), or an empty list,
  or one of entries that change nothing, beside a rewrite with other words; a contraction is no other word): the AI did see something, so "clean" would be a lie, and it is told as a review that failed. Nor is a message that is not
  English (`core/chat/englishWords.ts speaksEnglish`: the words that are clearly English, by a list of everyday words or by a shape no
  Vietnamese syllable has, must outnumber the Vietnamese ones, with or without their marks; "phở" in an English line is fine. A guess
  that leans to "no": a line of two words with a name in it, "Hi Linh", may go unjudged). A
  rate is over `judged`.
- "Bỏ lỗi này" takes the note's turn off again, by note id (`drop`, a set: dismissed on two machines = once), and only when that note was
  counted: the note itself says on which day (`WritingNote.counted`); one from before the count takes nothing off.
- Merge: max per browser, day and field, a union of the dismissed; a total is the sum over browsers (as `progress-history`).
- "Xóa lịch sử" keeps it, as it keeps `progress-history` and `town-ear`; "Xóa dữ liệu" and a restore drop it. "Chơi lại thị trấn từ
  đầu" keeps it: learning, not the game.
- **Not filled back** from old threads: a message without a review there was either clean or never judged, and nothing tells which.

## 18. Tình huống: a talk with a goal (2026-12-22)

"Bắt chuyện" opens a choice (`features/chat/TalkDoor.tsx`): "Nói tự do", or one of the person's situations. One button on the
stage, not two: on a phone the prompt already holds the main one, Hẹn hò and Tặng quà. Four people have five each, on three levels
(`data/city/situations.ts`): Tess (the coffee cart), Mrs Okafor (the ticket window), Jun (the repair stall), Gianna (the
restaurant).
A brief also follows the jobs of Westbay (`context.ts HeardInCity`): after `job-okafor3` Mrs Okafor has taken the number nine.

A situation = title, what the learner came for, 2–3 things to get done (each with an English opening), and for the model only: their
side of the counter (prices) and a **twist** the learner is not told (no small cups; that bus is full). It can be opened at any hour,
and the prompt says which: so **no brief says what time or day it is now**, only "in eleven minutes" or a time on another day (tested).

- **Two halves, no third request** (`core/chat/task.ts`). The person's prompt gets their side and the twist (`taskLines`), not the list. The
  REVIEW of the message (§2) is asked what it got done (`taskReview`): per thing the learner's own words; so it is
  judged by the provider chosen for the review when there is one (§2), and when that one fails nobody else is asked. Without a task both prompts
  and shapes are byte for byte what they were (`golden.test.ts`, written by the code from before).
- **An errand is acted out.** Nothing said in it is a fact about the learner: no `chat-memory`, no mood note, and a real quarrel is not in
  the prompt. Mistakes are real ones: they are noted and counted as everywhere.
- **What counts** (`doneNow`): the words the review quotes must stand in the message of THIS turn (in pieces, joined by "…", is fine) and hold
  two words that say something: not a greeting, a yes, or the small words of any sentence. A question counts its opening as one ("is it
  spicy"). So a true answer of ONE such word ("small, please") ticks nothing and has to be said more fully. The message must be English,
  and the id one still open. Mistakes do not matter. A thing with `told` waits until the person has said that word: in Gianna's allergy
  scene "which dishes are safe" is not done before she has told of the anchovies, and what she told stays told for the whole go
  (`situationRun.heard`), however long ago. A tick is never taken back.
- **A tick lands a moment after the answer**, when the review does; "all done" and the xu only then. Meanwhile "AI đang xem câu bạn vừa
  nói…". A review that failed says so and ticks nothing; a message of one word is not reviewed, so it ticks nothing (the explainer
  says it). The next line can be sent meanwhile.
- **"Gợi ý"** (button and the shared hint key) shows the opening for the next thing not done. The go counts "có gợi ý" when a message sent
  AFTER the opening was shown did that very thing.
- **All done:** ticked, "Kết thúc" appears, the talk may go on. The note says the AI judged it and can be wrong, and that here is not a
  real counter. A review that comes after the panel was closed still counts, once (`situationRun.ts` lives with the talk).
- **Xu once per situation:** `CITY_XU` (4) a thing to get done, so 12; a repeat pays nothing. A game score, an untuned guess. No
  friendship points. After "Chơi lại thị trấn từ đầu" it can be earned again; what was done stays done. **Known gap:** two machines that
  both finish the same one before they sync are both paid (12 xu too many): `town-progress` only sums what each browser earned and
  has no reward with a key, and none was built for this.
- **Stored** in `talk-situations` (synced, `core/chat/situations.ts`): per situation the first time, the last payment, the newest 30
  goes with or without a hint. Merge: earliest, latest, union by time.

**Not tried:** a real model: does it tick too easily or too late, does the twist come out by itself, does the person keep from prompting,
does Gianna really never call the lasagne safe. `node scripts/talk-run.mjs <folder> --situation st-tess-1` plays one against the local
fake AI (`--flags missed`: the first review fails).

## 19. Old mistakes come back (2026-12-22)

An error of some time ago (`writing-notes`) is told to the person quietly, **at most one a conversation**, so the learner needs that
piece of English again in a real answer. `core/chat/returning.ts` (pure), `returningStore.ts` (IO). No request of its own.

- **Which** (`pickOldMistake`): a real error (not a suggestion), not dismissed, whose card is due or which was made in the last 28 days;
  of a kind a question can call for (not spelling, not naturalness). Never one made, met or practised today, nor one whose slip was made
  again today in another message; one used rightly in the last 7 days rests unless its card is due. Due ones first, then the kinds
  made most often; one of the first four is drawn.
- **What is sent** (`fragmentOf`): the words that changed, at most ONE word on each side of them, and the kind; not who it was said to, for
  it may be something told to somebody else. Every word must be in the list of everyday words (`englishWords.ts`, or a plain form of one:
  -s, -ed, -ing…), and not a name of the town or Westbay nor the learner's own, nor a word that is a name too when it has a capital
  (Will, May, June, Rose). A neighbour that is not is left out ("i meet linh" goes as "I meet" → "I met"); a changed word that is not, more
  than `FRAGMENT_WORDS` (5) words, or one small word with nothing beside it: nothing is sent, that mistake does not come back this way.
  **What can still cross:** an everyday word that tells something by itself ("I kiss" → "I kissed", "hospital"), and a name typed without a capital that is an everyday word ("i meet will" can go whole). Mistakes on rarer words never come back here; they still do in Câu trong game.
- **The person** (`returningLines`): if it fits what is being talked about, ask something whose natural answer needs it; never change the
  subject for it, never mention it, never write it into the memory, never say the right words first. Told for `HINTS_MAX` (2) answers;
  without a verdict on the message after those it is dropped for this conversation.
- **A conversation** face to face is one opening of the panel (a situation too). In Nhắn tin it is the LEARNER's messages with less than
  30 minutes between them (`oldChanceInThread`, in memory only: one already going when the page is loaded gets none). What the person
  texts first begins nothing. One dismissed or practised in the middle of it is dropped.
- **Never** with somebody who is cross at all, heartbroken, or sad at strength 3 (a divorce filed, living apart), nor in an answer to a goodbye, nor in a text the person sends by themselves.
- **The verdict** is asked of the review (`returningReview`, the key `old`) and checked (`oldVerdict`), in two grades of evidence:
  - **literal**: the corrected form stands in the learner's message (the words `right` has and `wrong` does not, or the whole fragment when
    those are only small words: "on Monday", not "on"), the wrong form does not, and no error lies on those words: `right`;
  - **not literal**: only the AI says the same structure was used, with other words: `seen`, shown as "AI thấy", grades nothing.

  An echo of what the person just said is nothing; a slip elsewhere in the message takes nothing away. "Wrong" needs a mistake of
  the review on this very piece of English: the old wrong words, or the same corrected ones ("goed" → "went"). Another slip of the same kind
  (see → saw) is no verdict on go → went, whatever the AI says. After a verdict the conversation has no target.
- **Right:** a mark on the note (`back`) and one `good` through `recordReview` in context `practice`, only when the note has that one real
  error (its card is the whole sentence). **Seen:** a mark (`ai: true`). **Wrong again:** a mark, and the card comes round again
  (docs/review-system.md §15). The new mistake of that same message has the first claim on the day's new cards; the card of the repeat is
  outside that cap.
- **One a day:** a note settled today is not settled again, except that a mistake after a right use counts. A right use on a day its card was
  practised, or its slip made with somebody else, is not recorded.
- Correcting the AI: "Bỏ lỗi này" on the new note also takes its "wrong again" back (`marksOf`), and the line in "Xem lại" with it; the card
  stays due.
- **Shown:** one line in "Xem lại" after a talk face to face (it promises a return only when the card really comes back); one line on the
  card, after checking; the report (docs/progress-report.md §8). Nothing while talking or texting.
- Merge: `back` is a union by time, "wrong" wins over "right" at the same time, the newest 20.

**Not tried:** a real model: whether it finds an occasion, whether it bends the talk, how often its verdict is right.
`scripts/talk-run.mjs --flags old` / `again` play it against the local fake AI.

## 20. Everybody writes in their own way (2026-12-24)

Owner: "sao tao thấy mấy nhân vật nhắn tin có vẻ giống nhau vậy, không có phong cách khác nhau hả như người sôi nổi, người trầm tính, người
thích chửi tục,...". Each brief had two or three adjectives (six ended with the same "Texts casually, with the odd emoji at most"), and then
the prompt gave everybody the same long list of mechanics: one to four short texts, hardly an emoji, "sometimes tired, busy, a bit
teasing". A model follows the list, so everybody was the same dry, short, slightly tired texter.

- **A style per person** (`features/chat/styles.ts`, type `core/chat/style.ts TextingStyle`): habits, not adjectives. How much and in how many
  texts, capitals and marks, emoji, words of their own, the way they talk (to the point or round it, asking, teasing, complaining,
  organizing), how freely they swear, how they are when angry or hurt, three samples; for whoever can be talked with, how they sound. Drawn
  from how they speak in the stories. `personas.ts` says WHO they are and no longer how they write (Lily's brief is untouched: "lily đang ổn
  đừng đụng vào"; her style only says what the brief and the old shared rules said).
- **29 people**: the 13 of the town, the nine of a counter (§16), and the seven of Westbay who can be courted and so texted but have no brief
  of their own. Of the nine only Tess can ever be texted; the others are heard face to face.
- **The prompt**: `HOW YOU TEXT` keeps what is general (real texting, their level, no assistant cheer, no corrections, no repeated phrases,
  answer what was asked, the name left out, a partner texts like a partner, the pace, the truth). Then `YOUR OWN VOICE` (`styleLines`), last of the rules,
  which wins on manner and never on the limits. A person without a style gets one plain line.
- **Moods** bend a person's own habits instead of giving everybody the same number of texts (`moodPrompt.ts`), and the reminder of a quarrel
  ends with "you are upset the way YOU are upset".
- **Face to face** the same words, way and swearing, without the habits of writing; the samples as said (`faceWords`). **A text sent first**
  is still one text, as long or short as that person writes. **A voice message** keeps their words.
- Cost: about 450 more tokens in the system prompt of every answer (a guess from the length), no more requests. The review is not touched.

| Who | How they text | Swears |
|---|---|---|
| Leo | sunny, two or three lines, "haha", always inviting | never ("shoot") |
| Emma | one breathless text that changes the subject, food emoji, "did you eat?" | never ("oh sugar") |
| Mia | the over-texter: bursts of three or four, CAPITALS, "!!!", 😭😭 | **freely**: damn, crap, hell; "shit" when it goes really wrong |
| Grace | the formal one: a little letter, "dear", no emoji | never, and notices ("Language, dear.") |
| Ben | the joker: set-up, then the punch line, straight face, no emoji | mild: a "damn" |
| Sarah | a calendar: clipped, times, "Done. ✅" | mild: "hell" on a deadline |
| Daniel | well-built sentences, a semicolon, an aside, no emoji | never ("good grief") |
| Sam | the quiet one: one to four words | never |
| Kim | the dry one: verdict, prescription | mild: a tired "damn" |
| Zoe | all lowercase, "scene:", "plot twist", strong opinions | mild: "bloody", "damn" |
| Max | loose, lowercase, Aussie, happy complaining | **strongest**: bloody hell, crap, shit, pissed off; "fuck" once in a very long while |
| Lily | as she was: short, gentle, shy "haha" | never |
| Tom | the anxious list-maker: "1) tape 2) pins", "sorry", "just checking" | never |
| Tess | tiny texts broken off by the queue, numbers, "love", ☕ | mild: "bloody" weather |
| Mrs Okafor | exact to the minute, complete sentences | never |
| Jun | calm, machines as patients, "no hurry" | never |
| Gianna | the warm bossy one: orders, EAT, easy Italian words, 🍝❤️ | mild: "damn" |
| Pete | entries of a logbook, ":-)" | never ("blimey") |
| Poppy | brisk, and "Dot says:" | never |
| Hal | the grumbler: a small rant with something kind at the end | **freely**: bloody, bugger, sod it, crap |
| Wren | shy "hi, um", then cannot stop; guesses the answer | never |
| Bo | announcements, "TONIGHT!!", then the exact hour | never |
| Rico | stories in four pieces, says a word twice | mild: "damn" traffic |
| Claire | one sharpened sentence, "Shorter:" | never |
| Priya | answers point by point, vanishes, "back." | never |
| Amira | one winding story, the point last | never |
| Jonah | lowercase, trailing off... | mild: a soft "damn" |
| Kit | a cable label: "On air till ten." | mild: "damn" |
| Marcus | presents his own evening like a radio link | never ("crikey") |

**Swearing** has four levels (`SwearLevel`: never, mild, free, strong): colour about things and luck, never at or about the learner, no slur,
nothing sexual, none when the learner is sad. To turn somebody down, change `swears` and `swearing` in `styles.ts` (a test names the
three who swear and the only one with the strongest word).

**A new person** to text or talk with needs a style in `styles.ts`, or `styles.test.ts` fails: every part filled, three samples, no part
shared, less than 30 % of its words in common with anybody's, `aloud` for whoever is in `TALKERS`, and no such word anywhere in the style of somebody who
never swears. Give a habit, not the reason for it when the reason is a secret of their story.

**Not tried:** any real model. Whether the voices are heard, or overdone (tics in every message, samples copied), is not known; nor whether
a provider's safety filter minds Max.

## 21. A day of their own, and each other (2026-12-24)

Owner: "nhân vật lâu lâu có đề cập tới nhân vật khác được không? dạng như đời sống thường ngày có thể kể hôm nay làm gì, gặp khó khăn gì,
tâm sự, nói xấu hay đề cập đến người khác... càng giống đời thật càng tốt". Before, the prompt gave every person a bare list of names and
"small everyday details are yours to invent": they had no opinion of anybody, and nothing they made up was so for anybody else.

- **Bonds** (`features/chat/bonds.ts`): each of the 29 has three to five people they are close to, tease or grumble about. A bond is one FACT the
  two share (so they cannot disagree about what is so) and one opinion for each, in their own character. Zoe and Max are left out on
  purpose: their story follows the learner's, and `personas.ts` tells it as far as it has come.
- **A day** (`features/chat/days.ts`, picked by `core/chat/daily.ts`): one small thing of their own (at least eight each, one a day down the
  list), and on about one day in three something that happened to two or three people, told by each in their own way: Hal's box was sardines
  again, and Sam says he carried it. 15 of these are weekly (Thursday: Mia's song 42 at Bo's; Wednesday: Jun's class; Tuesday: board games and saffron),
  the free ones come round every 11 days, four belong to a season and one to May.
- **Which day**: `storyIndex` (core/town/storyClock), from the synced ledger of game days. Everything of a day follows from that number, so it is
  the same on machines whose data has met, and for both people in it. **Nothing is stored**, so there is no new synced key.
- **Only what is reached** (the rule of 2026-12-06): a line that names somebody the learner has not met is not used (`knowsPerson`: their first
  episode or scene, any friendship, a courtship), `from` / `until` hold as in `personas.ts`, and secrets are in no line (a test looks for the known ones).
- **The prompt** (`dailyLines`, between the general rules and `YOUR OWN VOICE`): today, yesterday, two people on their mind today, and
  whoever the last messages name. They let one bit in now and then, the way they would, never as a report; opinions are real, light
  grumbling is fine; nothing cruel, no big news about anybody, no secret nor a hint of one, nothing about the learner's partner that
  could start trouble. Asked about somebody, they answer with what they think. A first text may start from it. Face to face: one short sentence.
- **Left out** when they are cross or badly hurt, and in an errand (§18): `contextWithMemory`.
- **What they told**: memory notes (§8) stay about the learner only. The rolling summary now also keeps, in a few words, what the person told of
  their own day; and because a day never changes and yesterday's is in the prompt too, the next day agrees by itself. Older than that, only the summary knows.
- **Cost**: about 550 more tokens in the system prompt (2,000 to 2,500 letters, counted; four letters a token, guessed), plus about 60 for each
  person the talk names. No more requests. The review is not touched.

**A new person** needs an entry in `OWN` (at least seven lines with nothing to reach, naming nobody) and three bonds; `days.test.ts` fails without.

**Not tried:** any real model. Whether they bring things up too often or too seldom, copy the lines word for word, or invent more about others than the
notes say, is not known. The lines were written by a model and read by nobody. Two machines that have not synced can be on different days.

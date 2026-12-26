# Daily Listening: design system

The goal is a calm, modern learning app: **one job per screen**, few elements, few colours, large readable type, nothing shown before it has data, details behind progressive disclosure. Every page uses the tokens and shared classes below. **Read this whole file before you restyle a page**, then follow it. The reasoning behind the rules is in `docs/declutter-plan.md`.

- Tokens and shared classes: `src/index.css` (global, already loaded).
- Font: `src/fonts.css` (Be Vietnam Pro 400/500/600/700, latin + vietnamese, bundled locally). Do not add font imports or CDNs.
- Shell and nav: `src/App.layout.css`, `src/components/AppNav.*`.
- Shared components: `src/components/` (`PageHeader`, `Popover`, `ShortcutsHelp`, `FilterButton`, `PhTag`, `Segmented`, `PlayButton`, `ListenPair`, `SpokenSentence`, `BigSentence`, `SoundNotes`, `Icon`) and `src/components/session/` (the frame of every practice round: "A session" below).

**The study part was redrawn on 2026-12-23** (the owner chose direction D of `docs/drafts/study-ui-research`, "một nhà, hai phòng": the same house as the game, a calmer room). What changed: warm surfaces instead of blue-grey, **ink** as the accent and **honey** for the one next step, no menu during a session, the English sentence printed once and biggest, rows instead of boxes.

**The dark theme kept its first colours** (owner, 2026-12-23: "tao vẫn thích màu cũ cho dark theme"): blue-black grounds, periwinkle accent, and the next step in indigo to violet with white words. Where this document says "honey" or "ink", read those two on the dark theme; honey on blue-black is not used. The layout is the same in both. The game is not part of this: it has one theme of its own.

All CSS is global. Prefix every class you add with your feature prefix (`dict-`, `pairs-`, `drill-`, `lessons-`, `dec-`, `shadow-`, `media-`, `stats-`, `set-`…). Never restyle a shared class (`.btn`, `.card`, `.chip`, `.ph-tag`…) from a feature file. If you need a variant, add a prefixed class next to it (`className="card dict-result"`).

## 0. The nine rules (each one is checkable on a screenshot)

1. **One job per screen.** Exactly one honey button (`.btn-primary`, or the `key-go` listen key while listening is the next step) is visible. Outside a session it is the first big thing after the header (at 375×812 above y=600); in a session it is in the dock at the foot, under the thumb.
2. **One colour carries meaning.** Honey = the next step, nothing else. Phenomenon colours only where §1 Phenomena allows. `--ok`/`--bad` mean right/wrong answers only; `--warn` means real warnings only.
3. **Readable type.** No visible text below 13px. Body is 16px. The English sentence being practised is the biggest thing on its screen (`--fs-say*`). No uppercase tracked labels. No monospace except the bulk-paste editor.
4. **At most 4 rows of information per item and at most 1 badge.** Other metadata is plain muted text joined with " · " or a comma. No line-clamped prose ending in "…".
5. **No zeros for new users.** A metric that is 0 because the learner has not started is not rendered; show an action instead ("Chưa chơi", "0 đã học", "✓0" never appear).
6. **One control row above the work area** (`.toolbar`), and it never wraps at 1280 or wider. More than 4 options → `.select` or `FilterButton`. In a session: at most one quiet control in the top bar.
7. **Help is opt-in.** No `<kbd>` or keyboard hints in content (they live in `ShortcutsHelp`). Explainers longer than 2 lines are a closed `details.how` at the end of the page.
8. **Lines before boxes.** Things in a list are rows split by a hairline; a box (`.card`) is for one thing that stands apart (a form, a chart). Never a page made of a stack of cards.
9. **A big window is filled.** Browse pages are 1004px (`.page-browse`), single-column pages 760px (`.page-focus`), both in the middle of what the sidebar leaves. From 1700px they are 1240px and 860px and grow with the window: `--wide` (a zoom: 1.1, 1.2 from 1880px, 1.3 from 2300px) on the pages and the columns of a session, `--wide-nav` on the sidebar (`src/index.css`). The owner's window is about 2540px wide (2026-12-23: "trống nguyên mảng bên phải"): look at 1920 and 2540, not only 1280–1600. Inside a zoomed page a `vh` / `vw` is divided by `var(--wide, 1)`, and a rect turned into a style by `currentCSSZoom`. The game is not zoomed.

---

## 1. Tokens

All colors are written once as `light-dark(light, dark)` in `src/index.css`. The theme follows `color-scheme` on `<html>`: the OS decides by default, `html[data-theme='light'|'dark']` forces one. **Never write a hex/rgb color in feature CSS** (one exception, the game: "Giao diện game" below). Never write a `[data-theme='dark']` or `prefers-color-scheme` block in feature CSS: if a token is right in light mode, it is right in dark mode.

To derive a tint, mix a token: `color-mix(in srgb, var(--accent) 12%, transparent)`.

### Surfaces and lines

| Token | Use |
| --- | --- |
| `--bg` | Page background (light: warm paper `#f6f2ec`, dark: blue-black `#0b0d17`). |
| `--surface` | The dock of a session, sheets, fields, the few cards left. |
| `--key` / `--key-hover` | A plain button, a listen key, the track of a segmented control. |
| `--seg-on` | The chosen segment. |
| `--surface-raised` | Popovers, menus. |
| `--surface-2` | Inset areas inside a card (`.panel`), hover fill, neutral chips/tags. |
| `--track` | Translucent track of `.seg` and `.progress`: reads the same on the page background and inside a card. |
| `--surface-3` | Pressed/stronger inset, ring tracks, count pills (nav count, chips hovered). |
| `--border` | Hairline divider (between two sections of one card). Use sparingly. |
| `--border-strong` | Outlines of fields and choices (≥ 3:1). |
| `--hairline` | Translucent edge ring of cards/tiles (already applied by `.card`/`.tile`/`.item-card`). |
| `--overlay` | Modal/drawer/bottom-sheet backdrop. |

### Text

| Token | Use |
| --- | --- |
| `--text` | Body, headings, respellings. |
| `--text-muted` | Secondary text, labels, metadata, captions at `--fs-xs` (≥ 5:1). |
| `--text-subtle` | Tertiary: placeholders, chevrons, separators. **Only at 14px or larger.** |

### The next step: honey, on the dark theme indigo to violet

| Token | Use |
| --- | --- |
| `--go` → `--go-2`, `--go-hover` → `--go-hover-2` | Fill (`linear-gradient(135deg, …)`, flat on paper) of `.btn-primary`, of the `key-go` listen key and of the suggested self-grade. **Nothing else**: not a link, not a chosen item, not a bar, not a badge. |
| `--go-ink` | Text on it. |
| `--go-edge` / `--go-shadow` | Its solid bottom edge (already in the shared classes). |

### Accent (ink on paper, periwinkle on the dark theme)

| Token | Use |
| --- | --- |
| `--accent` | Links, the chosen item, progress bars, chart lines. Readable on every surface. |
| `--accent-hover` | Hover colour of a link. |
| `--accent-soft` / `--accent-soft-hover` | Fill of a chosen row, a soft button. |
| `--accent-contrast` | Text on a solid `var(--accent)` fill. |
| `--level-1` / `--level-2` | The two filled steps of the practice calendar (an empty day is `--track`). |
| `--accent-gradient*`, `--on-gradient`, `--shadow-accent` | Legacy names, now a flat accent fill. Do not use in new code. |

`src/tokens.test.ts` holds every ink on every ground at 4.5:1, light and dark.

### Status

`--ok`, `--bad`, `--warn` (text/icon color) with `--ok-bg`, `--bad-bg`, `--warn-bg` (soft fills). Status text on its own `-bg` is ≥ 4.5:1.

- `--ok` / `--bad` (and `badge-ok` / `badge-bad`, `callout-ok` / `callout-bad`): **answer feedback only** (right/wrong).
- `--warn` (`badge-warn`, `callout-warn`): **real warnings only** (no TTS, missing capability, data problem).
- Never for level (Dễ/Vừa/Khó), SRS state, percentages or "hay sai" counts: those are a plain `.badge` or muted text.

### Phenomena

`--ph-linking`, `--ph-elision`, `--ph-assimilation`, `--ph-weak`, `--ph-flap`, `--ph-reduction`, `--ph-h`, `--ph-contraction`. Get them through `PHENOMENON_INFO[p].color` (already `var(--ph-…)`). Redrawn on 2026-12-23 so that no two look alike side by side, also with a red-green deficiency; ≥ 4.5:1 on `--bg`, `--surface`, `--key`.

**Allowed only in:**
1. `BigSentence` (`.big-*`) and `SpokenSentence` (`.ss-*`): the changed group's line and its spoken form;
2. the spoken form in a row of `SoundNotes` or in the annotation paired with a coloured group, as **text only**, no tinted fill;
3. `PhenomenaGuide.tsx`;
4. `.ph-dot` (via `<PhTag>` / `<PhDot>`), also before the name of a sound change in Tiến độ and Báo cáo (2026-12-23).

**Never** as chip or badge fill or text on cards, titles, number tiles, bars or fills, card top stripes, tinted panels, radial washes, or filter chips. A list to choose from names the phenomenon in plain muted text (`Âm yếu · 8 câu`), without a dot.

### Module tints

`--mod-*`: left from the coloured icon tiles of the old menu. The menu is words only since 2026-12-23. Do not use them in new code; `IconTile` in an empty state takes `var(--text-muted)`.

### Type

| Token | Size | Use |
| --- | --- | --- |
| `--fs-xs` | 13px | The floor: badges, counts, chart axes, captions (in `--text-muted`). |
| `--fs-sm` | 14px | Meta, helper text, chips, segments, `.eyebrow`, nav links. |
| `--fs-base` | 16px | Body, buttons. |
| `--fs-md` | 17px | `h3`, `h2` inside a card, `.btn-lg`. |
| `--fs-lg` | 18px | Card titles, section titles. |
| `--fs-xl` | 22px | The question of a session, the verdict, the name of the one job. |
| `--fs-2xl` | 28px | Page title (`h1`) on phones and tablets. |
| `--fs-3xl` | 34px | Page title on a desktop, big numbers. |
| `--fs-say` | 33 / 46px | **English only:** the sentence being practised (phone / ≥ 900px). |
| `--fs-say-lg` | 46 / 68px | One phrase alone: a review card, a drill card. |
| `--fs-say-sm` | 27 / 30px | The sentence of the day, a weak spot's example. |
| `--fs-say-row` | 18 / 20px | An example in a list, a choice. |

No visible text below 13px. No new sizes outside the scale; never a raw `font-size: 11px`/`12px`.

| Weight | Use |
| --- | --- |
| 400 | Body. |
| 500 | Labels, badges, chips, unselected segments, meta. |
| 600 | Headings, buttons, selected segment, respellings, the changed part in `SpokenSentence`. |
| 700 | Rare: big numbers in the game. |

Only these four weights exist (no 650, 800). Titles are 600 since 2026-12-23.

| Family token | Use |
| --- | --- |
| `--font` | Everything, including respellings (`.respell`) and inline `code` (rendered as a 600 run of the body font). Numbers in columns: `font-variant-numeric: tabular-nums` (`.tabular`). |
| `--font-ipa` | IPA only (`.ipa`, `.ss-ipa`): faces with full IPA coverage. |
| `--mono` | **Only** the bulk-paste editor (`.dict-mgr-bulk`). Nowhere else. |

### Shape, elevation, spacing, motion

| Group | Tokens |
| --- | --- |
| Radius | `--radius-xs` 6, `--radius-sm` 12 (buttons, inputs), `--radius-md` 14 (listen keys, choices, panels), `--radius-lg` 18 (cards), `--radius-xl` 20 (dialogs, bottom sheets), `--radius-full`. `--radius` = `--radius-lg` (legacy). |
| Shadow | None on cards and buttons (`--shadow-xs` / `--shadow-sm` are empty): surfaces are told apart by colour. `--shadow-md`, `--shadow-lg` for what floats (popovers, sheets, dialogs). |
| Page padding | `--pad`: the side padding of a page and of a session on a phone (22px, 16px under 380px). |
| Focus | Global `:focus-visible` outline: 2px `--focus-ring-color`, offset 2px. Fields use `box-shadow: var(--focus-ring)` + accent border. |
| Spacing | `--space-1` 4 · `--space-2` 8 · `--space-3` 12 · `--space-4` 16 · `--space-5` 20 · `--space-6` 24 · `--space-7` 32 · `--space-8` 48. Use only these for gaps/margins/padding. |
| Text width | `--measure` (68ch) for paragraphs: `max-width: var(--measure)`. |
| Motion | `--dur` 140ms, `--ease`. Transitions ≤ 150ms (a progress fill may take 400–600ms). Reduced motion is handled globally. No hover `translateY` lifts: hover is a `--surface-2` fill (+ `--shadow-md` on cards). |

---

## 2. Icons

**No emoji as icons, anywhere** (nav, headers, buttons, tiles, status; the six reactions of Nhắn tin are chat content, docs/chat.md §14). Use [lucide-react](https://lucide.dev/icons) SVG icons.

```tsx
import { Mic, Check } from 'lucide-react';
import { Icon, IconTile } from '../../components/Icon';

<Icon icon={Mic} />                       // 18px, stroke 2, class "icon", aria-hidden
<Icon icon={Check} size={14} strokeWidth={2.5} />
<Icon icon={Mic} label="Đang ghi âm" />   // meaningful icon on its own: gets role="img" + aria-label
<IconTile icon={Inbox} tint="var(--text-muted)" size="lg" />  // neutral tile (empty states)
```

- Inside a button, put the icon first, 15–16px (`btn-sm`: 14–15px): `<button className="btn"><Icon icon={RotateCcw} size={16} />Nghe lại</button>`.
- Icon-only buttons need `aria-label` and the `.btn-icon` class.
- Play/stop: use `<PlayButton>`; it already renders filled Play/Square icons.
- No icon tile in front of a row or a title: the words say it. `IconTile` is left for empty states.
- "Rõ từng từ" has its own icon (`components/WordByWord.ts`, three blocks); `Turtle` means "Chậm" only.
- Route icons (`ROUTE_ICON`, the phone's tab bar): home Sun, review History, lessons BookOpen, decoder ScanText, dictation PencilLine, pairs Ear, drill Layers, shadowing Mic, media Clapperboard, stats TrendingUp, settings Settings.
- Useful set: `Play`, `Pause`, `Square`, `RotateCcw`, `Turtle` (slow), `Volume2`, `Mic`, `Check`, `X`, `ChevronLeft`/`ChevronRight`/`ChevronDown`, `ArrowRight`, `Lightbulb` (tip), `Info`, `CircleHelp` (explainers), `TriangleAlert`, `Sparkles`, `Target`, `Flame` (streak), `Keyboard`, `SlidersHorizontal` (filters), `Link` (share), `Eye`/`EyeOff`, `Shuffle`, `Plus`, `Trash2`, `Upload`, `Download`, `Search`, `Sun`/`Moon`/`Monitor` (theme).
- Text glyphs that are content, not icons (→ in "want to → wanna", ✓ inside a sentence diff) may stay as text.

---

## 3. Page layout

### Shell

Desktop: a 236px sidebar of words (`AppNav`): what is opened every day first and bigger, the other ways to practise under it, then Daily English as a card (`.nav-sister`, the same as the card that app has for this one: change both together), the streak with today's goal, settings and the account at the foot. Phone and tablet: no bar on top; the page's title row carries the menu button (`MenuButton`, rendered by `PageHeader`; a page with its own header renders it itself), which opens the whole menu; five tabs at the foot. The game (`#/town`) keeps a top bar of its own.

**During a session there is no menu at all** (`SessionScreen` sets it, `useInSession` reads it). The navigation stays mounted, only hidden.

### Templates

A page outside a session gets **one** template class on its root (the `.stack-lg` that holds `PageHeader`):

| Class | Width | Pages |
| --- | --- | --- |
| `.page-browse` | 1004px (1240px from 1700px) | Home, Stats and the report, Pairs picker, Media library (with items), the challenge's start |
| `.page-focus` | 760px (860px from 1700px) | Course list, course page, drill list, shadowing list, decoder, listening log, settings, empty states |

Practice itself is a session: no template class, no `PageHeader`.

### A session (`src/components/session/`)

One frame for every practice round: Chép chính tả, Ôn tập, Cụm từ, Phân biệt âm, a lesson and its quiz, Nói nhại, Video thật, Kiểm tra định kỳ, Thử thách, Câu trong game.

```tsx
<SessionScreen title="Chép chính tả" exitHref={hrefFor('home')} steps={{ total: 10, done: 0, open: true }} count="1/10"
  tools={<mode button>} help={<ShortcutsHelp look="text" shared={[…]} items={[…]} />}>
  <SessionBody mid>…the work…</SessionBody>
  <SessionDock>
    <PlayButton variant="key-go" text={…} label="Nghe" />
    <PlayButton variant="key" slow icon={Turtle} label="Chậm" />
    <button className="btn btn-primary btn-lg dock-main">Kiểm tra</button>
  </SessionDock>
</SessionScreen>
```

- **The bar on top:** × (leave), one tick per item (a line when there are more than 20 or the length changes: `fill`), "1/10", at most one quiet control, "Phím tắt" on a desktop. The title is written beside × on a desktop only.
- **The dock at the foot:** the listen keys first, always in the order Nghe · Chậm · Từng cụm / Rõ từng từ, then the next step, last and biggest. `dock-key` keys carry an icon and a word. Before anything was played, "Nghe" is the honey one (`key-go`) and the next step is outlined (`dock-main is-off`); once something is typed or answered the next step is honey. `over`: one muted line above the keys (what the keys play). `under`: `SelfGrade` in place of a next step. On a phone the keys share the whole row (68px tall, 80px when there is no next step beside them): never small keys at the left of an empty bar. A long word folds inside its key.
- **A session opened out of another page's work goes back there** (`core/back.ts`: `back=<route?params>` in the address; Nói nhại and Giải mã câu from a video line, Chép chính tả, Ôn tập…): × , the last button and Enter say and do "Quay lại video", never "Câu tiếp". A checked answer left this way is shown again as it was (`core/practice/keptAnswer.ts`; Video thật and Chép chính tả).
- **A part that owns the playback** (`features/dictation/Exercise`, a review item) returns `<SessionBody/>` and `<SessionDock/>` as siblings; the page wraps them in `SessionScreen`. The game puts the same siblings in `<div className="sess-embed">`.
- **Pieces:** `AnswerField` (type on ruled lines, no box), `ChoiceList` (pick one: the same list everywhere; the right one ringed green with a check, the one picked wrongly struck with "bạn chọn"), `Verdict` (how it went, in words), `SelfGrade` (Lại · Khó · Được · Dễ; the suggested one is honey). Classes for the rest: `.sess-ask` (the question), `.sess-gloss` (the meaning), `.sess-part` (a part with a line above it), `.sess-lab` (its small label), `.sess-links` (quiet actions: `.link-btn`), `.sess-fig` (the one big number at the end of a round), `.sess-done`.
- Never stack a card inside a session; never a `.callout` above the work; a notice is one muted line under it.
- A tap on "Câu tiếp" right after "Kiểm tra" (same place in the dock) is ignored for 0.4 s; Enter keeps its own short guard.

### A page outside a session

```tsx
import PageHeader from '../../components/PageHeader';
import ShortcutsHelp from '../../components/ShortcutsHelp';

<div className="stack-lg page-focus drill-page">
  <PageHeader title="Cụm từ" subtitle="Cụm hay bị nuốt khi nói nhanh." />

  {/* ONE control row, no card around it. A page whose only other control is "Bộ lọc" puts the FilterButton in
      PageHeader `actions` with className="page-head-inline" (title and filter share the row on a phone too). */}
  <div className="toolbar">
    <Segmented … />
    <FilterButton active={n} onReset={reset}>…</FilterButton>
  </div>

  {/* the content: rows split by lines */}
  <ul className="list-rows">…</ul>

  {/* secondary sections: section-title + content */}
  <section className="stack">
    <h2 className="section-title">Câu của tôi</h2>
    …
  </section>

  {/* opt-in help: always last */}
  <details className="how">…</details>
</div>
```

### Page header

```tsx
<PageHeader
  title="Phân biệt âm"                                        // the page's only <h1>; the shell focuses it
  subtitle="Nghe một câu, chọn đúng câu bạn nghe được."       // ≤ 70 chars, fixed copy, never live stats
  actions={<button className="btn btn-primary">…</button>}    // ≤ 1 primary + 1 soft button, or 1 badge
  help={<ShortcutsHelp items={…} />}                          // rendered last in the actions
/>
<PageHeader back={{ href: hrefFor('lessons', { course: lesson.course }), label: 'Nghe nối âm' }} title={lesson.title} subtitle="Bài 1 · 8 phút" />
```

- No route icon tile (the `route` prop is accepted and ignored).
- It draws the menu button of a phone (`MenuButton`) at the end of the title's row.
- `back` renders a ghost `btn-sm` link with `ChevronLeft` above the `h1`.
- On a `.page-focus` page the subtitle is hidden below 600px.
- A hand-rolled header reuses the markup: `<header className="page-head"><div className="page-head-text"><h1 …/><p className="page-head-sub">…</p></div><div className="page-head-actions">…</div></header>`.
- Inside a `.stack*` page the header's own bottom margin is dropped automatically (the gap spaces it).

### Rhythm

- `--space-6` (24px) between page sections (`.stack-lg`), `--space-4` inside a card between groups (`.stack`), `--space-2` between tightly related items (`.stack-sm`, `.row`).
- Section heading inside a page: `<h2 className="section-title">`. Inside a card: `<h2>` at `--fs-md`, weight 600, with an optional `.badge` or text link on the right (`.row-between`).
- Small label above a group: `.eyebrow` (sentence case, 14px, muted). Delete it when it only repeats the heading next to it.
- Labels are sentence case ("Nghe so sánh", not "NGHE SO SÁNH"). Never `text-transform: uppercase`.
- Paragraph text: `max-width: var(--measure)`.
- Nesting: card → panel at most. No `.panel` inside a `.card` that only holds stats: write stats inside a card as an inline sentence.

---

## 4. Shared classes and components

### Buttons: `.btn` + variant + size

```tsx
<button className="btn btn-primary">Kiểm tra</button>        // honey: THE next step of the view (max one visible)
<button className="btn">Bỏ qua</button>                     // default: a flat key
<button className="btn btn-soft">Nghe lại</button>          // the same key (legacy name)
<button className="btn btn-ghost">Bộ lọc</button>           // no fill until hovered: toolbars, headers
<button className="link-btn"><Icon icon={Lightbulb} size={18} />Gợi ý</button>   // words with an icon, no box: the quiet actions under the work (.is-muted: quieter still)
<PlayButton variant="bare" text={…} ariaLabel="Nghe câu này" />                  // a lone ▶ at the start of a row
<button className="btn btn-danger">Xóa dữ liệu…</button>    // destructive
<button className="btn btn-ghost btn-icon" aria-label="Nghe chậm"><Icon icon={Turtle} /></button>
<a className="btn btn-sm" href={hrefFor('drill')}>Ôn cụm từ</a>
```

Sizes: `.btn-sm` (36px), default (44px), `.btn-lg` (56px, the dock and the one job of Hôm nay), `.btn-block` (full width). `.btn` works on `<a>` and `<button>`. Disabled: `disabled` attribute (or `aria-disabled="true"` on links). Shortcuts are announced with `aria-keyshortcuts="Enter"` / `title`, never a `<kbd>` pill inside the button.

### Surfaces

```tsx
<section className="card">…</section>                  // card, radius 18, hairline, 24px padding (20/16 on phones): one thing that stands apart, never a stack of them
<div className="panel">…</div>                         // inset gray area INSIDE a card (examples, sub-groups). Never tinted.
<a className="tile" href="…">…</a>                     // legacy interactive row (hover fill, no lift). New code: .list-row
<div className="callout"><Icon icon={Lightbulb} /><div>Mẹo: …</div></div>   // tip; .callout-warn (real warning) / -ok / -bad (answers)
<hr className="divider" />
```

### Grid card anatomy (`.card-grid` + `.item-card`)

For Pairs sets, Media items, Drill focus tiles. At most 3 rows: title, meta, optional progress foot.

```tsx
<ul className="card-grid" aria-label="Các bộ luyện">
  {sets.map((s) => (
    <li key={s.id}>
      <a className="item-card" href={hrefFor('pairs', { set: s.id })} aria-label={`${s.title}. ${s.description}`}>
        <span className="item-card-title" title={s.title}>{s.title}</span>     {/* --fs-lg 600, one line, ellipsis */}
        <span className="item-card-meta">{info.label} · {s.items.length} câu</span>   {/* muted, " · " joined */}
        {st && st.plays > 0 && (                                               {/* ONLY when there is progress */}
          <span className="item-card-foot">
            <span className="progress" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
            {st.mastered}/{s.items.length}
          </span>
        )}
      </a>
    </li>
  ))}
</ul>
```

- `.card-grid`: `repeat(auto-fill, minmax(min(100%, 300px), 1fr))` (3 columns at 1240), `grid-auto-rows: 1fr`, gap `--space-4`. Override the column minimum with a prefixed class if needed.
- Hover: `--surface-2` fill + `--shadow-md`, no lift. Selected: `aria-pressed="true"` / `aria-current="true"` / `.is-selected` → `--accent-soft` + accent ring.
- No phenomenon colour, no description paragraph (put it in `aria-label`), no "Chưa chơi", no trophy, no 0%.

### List row anatomy (`.list-rows` + `.list-row`)

For every list: lessons, courses, drill, shadowing, videos, settings links. Rows split by a line, no box, no icon tile; the hover fill is drawn by the class.

```tsx
<ul className="list-rows">
  <li>
    <a className="list-row" href={href}>
      <span className="list-row-lead">3</span>                 {/* neutral tile: number, icon or Check */}
      <span className="list-row-body">
        <span className="list-row-title">
          <span className="list-row-text">Âm yếu: to, for, of</span>
          {due && <span className="badge">Đến hạn</span>}      {/* max ONE badge, on the title line */}
        </span>
        <span className="list-row-meta">9 phút · 80%</span>   {/* ONE muted line */}
      </span>
      <span className="list-row-end"><Icon icon={ChevronRight} /></span>   {/* one trailing control */}
    </a>
  </li>
</ul>
{shown < total && <button className="btn btn-ghost list-more" onClick={more}>Xem thêm</button>}
```

- `.list-row-lead` is a plain muted figure or icon, or is left out.
- A row with a trailing button (e.g. a ghost "Nghe" icon button) should be a `<div className="list-row">`, not a link containing a button.
- `.list-row.is-selected` / `[aria-current='true']`: `--accent-soft` fill.
- Long lists: render 20–30, then a "Xem thêm" ghost button (`.list-more`) that adds the same amount. No inner scroll boxes, no "192 cụm" count lines.

### Meta text

```tsx
<span className="meta">9 phút · 3/10 bài</span>     // --fs-sm, muted, 500, tabular numbers
```

Durations, "x/y" counts and list-item phenomenon names are plain `.meta` text, not badges.

### Chips, badges, phenomenon tag

```tsx
<button className="chip" aria-pressed={on} onClick={…}>Gần đây</button>   // NEUTRAL filter/suggestion chip
<span className="badge">12 thẻ</span>                                     // neutral count / label
<span className="badge badge-accent">3 đến hạn</span>                     // the one emphasised count
<span className="badge badge-ok">Đúng</span>                              // answers only (also -bad); -warn: real warnings

import PhTag, { PhDot } from '../../components/PhTag';
<PhTag p="linking" />                    // neutral pill + 7px coloured dot + VN label; English name in title
<PhTag p={phs[0]} more={phs.length - 1} />  // one tag per item, "+N" for the rest
<h3><PhDot p="h" /> Mất âm H</h3>       // dot before a label in --text (focus banners, weak-spot titles, bar labels)
```

- `.chip` is neutral (`--surface-2` / `--text`). Selected (`aria-pressed="true"` / `.is-on`) = `--accent-soft` + accent ring. **Never** pass `style={{ color: info.color }}` to a chip.
- `PhTag` only where the phenomenon **identifies one item** (drill card, decoder details, round results, why-wrong). In browse lists and grids, write the label as `.meta` text with no dot.
- Budget: at most 1 badge per card/row; at most 1 `PhTag` per item (+N).
- `.ph-dot` can be used directly: `<span className="ph-dot" style={{ '--ph': info.color } as CSSProperties} aria-hidden="true" />`.

### Respelling and IPA

```tsx
<span className="respell">gonna</span>                         // --font 600 --text; never boxed, never mono
<span>going to<span className="respell-sep">→</span><span className="respell">gonna</span></span>
<span className="ipa">/ˈɡʌnə/</span>                           // --font-ipa, muted
<span className="respell" style={{ color: info.color }}>tel-lim</span>   // ONLY in an annotation paired with a coloured segment
```

`.respell` is content, not a link: never `--accent`. Inline `<code>` renders as a 600 run of the body font, but prefer `.respell`.

### Toolbar

The one control row above the work area. It never wraps at ≥ 600px; under 600px it may wrap into 2 rows.

```tsx
<div className="toolbar">
  <h2>Các bộ luyện <span className="meta">· 16/121 câu đã thuộc</span></h2>
  <select className="select pairs-focus" aria-label="Lọc theo hiện tượng" value={focus} onChange={…}>
    <option value="">Mọi hiện tượng</option>
    …
  </select>
</div>

<div className="toolbar">
  <input className="input toolbar-grow" type="search" placeholder="Tìm cụm từ…" aria-label="Tìm cụm từ" />
  <Segmented ariaLabel="Trạng thái" … />
  <select className="select" aria-label="Hiện tượng">…</select>
</div>

<div className="toolbar">
  <Segmented ariaLabel="Chế độ" … />
  <div className="toolbar-end"><FilterButton …>…</FilterButton></div>
</div>
```

- `.toolbar-grow` takes the slack (search) and goes full width on its own row under 600px.
- `.toolbar-start` / `.toolbar-end` group several controls; `.toolbar-end` is pushed right.
- A `.select` inside a toolbar is auto-width.

| Options | Control |
| --- | --- |
| 2–4 | `Segmented` (non-block on desktop). At 375px every option should be visible in both languages: shorten the English label first; if it still scrolls, it brings the chosen option into view and fades the hidden side by itself |
| 5 or more, or a second filter dimension | `.select` or `FilterButton` |

### Popover

Trigger button + non-modal dialog. ≥ 600px: anchored panel (`--surface-raised`, `--shadow-lg`). < 600px: bottom sheet over `--overlay` (body scroll locked). Focus moves into the panel; Esc / the ✕ button close it and return focus to where it was before (the answer box, a heading; the trigger when it was opened from there with a key, or by a tap; nothing when nothing had it), so the page's keys work at once; an outside click or Tab out closes it.

```tsx
import Popover from '../../components/Popover';

<Popover
  trigger={<><Icon icon={Settings2} size={15} />Tùy chọn</>}   // button content
  triggerClassName="btn btn-ghost btn-sm"                      // default
  triggerLabel="Tùy chọn hiển thị"                             // aria-label (required for icon-only triggers)
  title="Tùy chọn"                                             // visible panel heading, names the dialog
  align="end"                                                  // 'start' | 'end' edge on desktop
  footer={(close) => <button className="btn btn-sm" onClick={close}>Xong</button>}
>
  {(close) => <…fields… onPick={() => { pick(); close(); }} />}   // or plain children
</Popover>
```

Optional: `hotkey="?"` (page-wide toggle, ignored while typing), `onOpenChange`, `className`, `panelClassName`. The wrapper has `data-popover` and the panel is `role="dialog"`: page key handlers should ignore events whose target is inside an open one (`inOpenPopover(target)`, `components/popoverFocus.ts`: the button of a closed popover is on the page) or inside `[role="dialog"]`.

### ShortcutsHelp

All keyboard hints of a page, behind one ghost `Keyboard` icon button. Pass it as `PageHeader help`. `?` toggles it; it is hidden on touch devices (`(hover: none), (pointer: coarse)`). This is the **only** place `<kbd>` appears; the "?" row is added for you.

```tsx
import ShortcutsHelp from '../../components/ShortcutsHelp';

<PageHeader
  title="Cụm từ"
  help={
    <ShortcutsHelp
      items={[
        { keys: ['Enter'], text: 'Kiểm tra' },
        { keys: ['Shift', 'Enter'], text: 'Không biết, xem đáp án' },
        { keys: ['R'], text: 'Nghe lại' },
        { keys: ['1–4'], text: 'Chọn đáp án' },
      ]}
      note="Phím chữ và số không dùng được khi đang gõ."
    />
  }
/>
```

`keys` are pressed together (joined with "+"); write a range as one key (`'1–4'`). Shortcuts stay working: also expose them on the controls with `aria-keyshortcuts`.

**Number keys on choices** (owner, 2026-12-20: "sao không có số để chọn vậy"): a choice that a number key picks shows its number. Put `<OptionKey n={i + 1} />` (`components/OptionKey.tsx`, class `.opt-key`: a small muted circle, hidden on touch screens) first in the button, next to `aria-keyshortcuts`. The self-grade buttons (Lại · Khó · Được · Dễ) carry it in their corner. `components/OptionKey.test.ts` fails when a practice page answers a number key without showing it (the town's speech bubbles are left out).

**Shared practice keys** (owner, 2026-11-24: "Ctrl + space thì cho nghe lại … có chỗ cài đặt riêng"). The actions every practice page repeats have ONE set of keys, the same everywhere, set in Cài đặt → Phím tắt (`src/core/shortcuts.ts`, device-local key `shortcuts`):

| Action | Default | Where |
|---|---|---|
| `replay` Nghe lại | Ctrl+Space (Esc too, fixed) | every page with a "Nghe" |
| `slow` Nghe chậm | Ctrl+Shift+Space | where a slow button exists (still connected) |
| `chunks` Nghe từng cụm | Ctrl+. | dictation |
| `careful` Rõ từng từ | Ctrl+, | where the button is shown; dictation only after the check |
| `hint` Gợi ý | Ctrl+/ | where a "Gợi ý" exists |
| `skip` Bỏ qua / câu tiếp | Ctrl+] | before the check: skip; after: next (same guard as Enter). Where one must pick (Phân biệt âm, a lesson's pick-one questions, the talks of Thị trấn and Westbay) there is nothing to skip: only next, and the list says so (`ShortcutsHelp labels={SKIP_AFTER_ANSWER}`) |

Every combo carries Ctrl / Alt / Cmd (or is a free F key: F2, F4, F8, F9), so it works while the cursor is in the answer box and never types a letter. Keys are matched by `KeyboardEvent.code` (the Windows Vietnamese layout types ơ on "]"). The recorder refuses what a browser (Chrome, Edge, Firefox; Safari's Cmd keys), Windows, text editing or Unikey (Ctrl+Shift alone, Alt+Z) uses, Ctrl+Alt (AltGr) and Alt+Shift (input language switch). Enter (check, then next) stays the answer box's own key: a mouse click on "Nghe" or "Gợi ý" before the check puts the cursor back in the box (`refocusAnswer()`, `components/session/refocusAnswer.ts`); a tap does not (the phone's keyboard would come up). A "Gợi ý" that goes away once pressed does the same when it was pressed by key: it has no focus left to keep. Device-local because a key that suits one machine's keyboard and input method is wrong on another (a Mac's Cmd, a phone has none).

A page wires them with `useShortcuts({ replay: () => …, skip: () => … }, { root, priority })` (`src/components/useShortcuts.ts`): the handler calls what the button calls, from the start also while it plays (only the button stops), and returns `false` when the action is not available now (the key then goes on). Never add a page's own Esc-to-replay (the dispatcher already maps Esc), and give `root` the answer box or what holds it: without one the listed Esc is dead while typing. A sheet (`role="dialog"`) keeps Esc and the other plain keys; Ctrl+Space (or a recorded F key) still replays when that sheet's own `root` is the registration. List them with `ShortcutsHelp shared={[…]}`: the rows show the keys set on this browser and a "Đổi phím" link to `#/settings?section=keys`. Buttons get `aria-keyshortcuts={useShortcutAria('replay')}`. The settings card shows keys as button labels (it is where they are changed), still never a `<kbd>`. Like ShortcutsHelp, the card is hidden on touch devices.

### FilterButton

A "Bộ lọc" ghost `btn-sm` with `SlidersHorizontal` and an accent count of active filters; the fields render inside a `Popover` (bottom sheet on phones).

```tsx
import FilterButton from '../../components/FilterButton';

<FilterButton active={activeCount} onReset={resetFilters}>
  <div>
    <label className="field-label" htmlFor={levelId}>Độ khó</label>
    <select id={levelId} className="select" value={level} onChange={…}>…</select>
  </div>
  <div>
    <label className="field-label" htmlFor={topicId}>Chủ đề</label>
    <select id={topicId} className="select" value={topic} onChange={…}>…</select>
  </div>
</FilterButton>
```

`onReset` adds a "Xóa bộ lọc" button while `active > 0`. Hide the whole button when the current mode has nothing to filter.

### Explainer (`details.how`)

Opt-in help ("Cách chơi", "Nói nhại là gì?", "Cách lấy bản chép lời"). Always the **last** section of the page. `open` only when the module has no history (derive it from existing stores; no new storage).

```tsx
<details className="how" open={noHistory}>
  <summary><Icon icon={CircleHelp} size={18} />Cách chơi</summary>
  <ol className="stack-sm">…3 short steps…</ol>
</details>
```

The summary's leading icon is muted; the chevron is drawn by CSS. Each direct child after the summary gets the padding. No `<kbd>` inside.

### Form fields

```tsx
<label className="field-label" htmlFor={id}>Giọng tiếng Anh</label>
<select id={id} className="select">…</select>             // custom chevron, theme-aware
<input className="input" placeholder="Ví dụ: I'm gonna get it…" />
<textarea className="textarea" rows={3} />
<p className="field-hint">Đang dùng: Microsoft Ava (Natural)</p>
<label className="row"><input type="checkbox" className="switch" checked={on} onChange={…} /> Hiện IPA</label>
```

Range inputs, checkboxes and radios pick up `accent-color` automatically. On/off settings use the shared `.switch` (still a native checkbox). Don't write per-page switch styles.

### Segmented control

```tsx
import Segmented from '../../components/Segmented';

<Segmented
  ariaLabel="Chế độ"
  value={mode}
  onChange={setMode}
  options={[
    { value: 'normal', label: 'Chép cả câu' },
    { value: 'cloze', label: 'Điền từ' },
    { value: 'review', label: 'Ôn đến hạn', count: 3 },
  ]}
  block            // equal-width segments filling the row (optional; avoid on desktop toolbars)
/>
```

Roving focus, arrow keys, ARIA radio group. Counts of 0 are hidden; pass `showZeroCounts` only when a 0 is information. Unselected segments are 500, the selected one 600 on a raised pill. Don't recolor the selected segment per page.

### Empty state, progress

```tsx
<div className="empty-state">
  <IconTile icon={Inbox} tint="var(--text-muted)" size="lg" />
  <h2>Chưa có câu nào</h2>
  <p>Thêm câu của riêng bạn để luyện.</p>
  <div className="row"><button className="btn btn-primary">Thêm câu</button></div>
</div>
<div className={'progress' + (done ? ' is-done' : '')} aria-hidden="true"><span style={{ width: `${pct}%` }} /></div>
```

- Empty state: one line, one action. It replaces zero metrics for new users.
- Progress bars are accent (`--progress-color: var(--accent)` for a flat fill) or `--ok` when complete (`.is-done`). Never tint a bar by phenomenon. Don't override `.progress > span` directly.

Ghost buttons inside a `.panel` or `.callout` hover to `--surface` automatically.

### Utilities

`.stack` / `.stack-sm` / `.stack-lg` (column gaps 16/8/24), `.row` (wrapping row, gap 8), `.row-between`, `.toolbar`, `.muted`, `.subtle`, `.meta`, `.eyebrow`, `.section-title`, `.prose` (max text width), `.tabular` (tabular numbers), `.nowrap-seg` (one unbreakable meta segment), `.sr-only`, `.page-browse` / `.page-focus`.

### The result of a checked answer (2026-12-23)

Until 2026-12-22 one wrong sentence was a 3,000px column on a phone; then a diff, the sentence as it is said, one
explanation with arrows: still the same sentence three times. Now, in this order (dictation, Điền từ, Video thật,
Nói nhại, the dictation cards of Ôn tập):

1. **`Verdict`**: how it went, in words ("Sai 2 từ", "Sai 2 từ, thiếu 1", "Nghe 1 lần là đúng!"), a muted "đúng 5/7, nghe 2 lần";
2. **`BigSentence`**: the correct sentence, printed ONCE, bigger than anything else. Over a wrong word, small and struck, what was typed; over a missing one "thiếu"; a word too many is struck in its place. Under a group that changes, in its colour, how it is said. A group the learner heard keeps a thin line only;
3. the meaning, one muted line;
4. **`SoundNotes`**: one row per missed place (written → said · the name of the rule), the first one open: [Rõ từng từ] and [Như trong câu] side by side, the rule in one sentence. A tap on a group of the big sentence opens its row. No arrows, never every rule of the sentence, never the same mistake told twice;
5. `.sess-links`: Làm lại, Hỏi AI, Nói nhại câu này… ; one muted line on when it comes back;
6. the dock: Nghe · Chậm · Rõ từng từ · **Câu tiếp**.

A right answer: the verdict, the sentence with thin lines, the meaning, one line on what was caught. Nothing to read
before going on.

### Other shared components

- `PlayButton`: `variant="key" | "key-go"` (a session's dock), `"bare"` (a lone ▶ in a row), `"soft" | "ghost" | "primary"` elsewhere (or legacy `primary`), `size="sm" | "md"`, `mode` (`'connected' | 'careful'`, picks the AI voice style), `icon` (rest icon, default filled Play), `ariaLabel`. Use `soft` for the usual "Nghe", `primary` only when listening IS the main action of the view. For a sentence the app shows decoded, use `ListenPair` (below) instead of a PlayButton + turtle.
- `ListenPair` + `RealVoiceLink` (`src/components/ListenPair.tsx`): see **Playback pattern**. In a list of examples use `RealVoiceLink iconOnly` in the row of the listen buttons, not a text link under every example.
- `BigSentence`: the sentence of a practice screen or of an example (`size="say" | "lg" | "sm"`, `marks`, `extras`, `heard`, `activeId` + `onPick`, `onPlay` = a tap is about to speak: stop the page's own playback). One per screen, except examples in a lesson.
- `SoundNotes`: see "The result of a checked answer".
- `SpokenSentence`: the small version, for dense places (the game, cards in a list). Already styled as inline annotations. Each block is a button that says itself (`tapToHear`, on by default: the segment's speakable form, connected style, 0.9× the learner's rate) and, when coloured, opens its rule (`onAnnotationClick` + `onAnnotationClose`). There is no ▶ per block any more (2026-12-22: on a phone the dots covered the written words). Put it inside a `.panel` or directly in a card; don't wrap it in a bordered box.
- `Icon` / `IconTile`.

---

### Playback pattern (connected vs careful)

The app SHOWS how a sentence is really spoken, so the main play button must SOUND like that. A TTS engine fed the
standard spelling reads like a newsreader (measured: Windows SAPI realised 0/2 reductions on "Tell him I'll call him
back.", 2/2 on "Tellim I'll callim back."). Every sentence shown with annotations therefore has two playbacks
(`src/core/playback.ts`):

| Button | Text sent to the voice | Rate | AI style |
|---|---|---|---|
| **Nghe** (soft, title "Nói nhanh như ngoài đời") | connected: content `say` ?? `DecodeResult.speakText` ?? text (`connectedText`) | learner's rate | `CONNECTED_STYLE` (fast, casual, heavy connected speech) |
| **Rõ từng từ** (`WordByWord` icon + text, title "Đọc rõ từng từ", aria `CAREFUL_ARIA`) | the standard written text | `CAREFUL_RATE` 0.75, never above 0.8 × the learner's rate; AI voice ≈ 0.9 (its style already slows it) | `CAREFUL_STYLE` (clear, careful, slightly slow) |

```tsx
<ListenPair text={example.text} decoded={result} say={example.say} />   // Nghe + Rõ từng từ
<RealVoiceLink phrase={youglishPhrase(example.text, result)} />          // quiet "Nghe người thật nói" link
```

- The careful button carries a visible label, not only a turtle: the contrast must be understood without a tooltip
  on phones. **One label everywhere** (`CAREFUL_LABEL` "Rõ từng từ", `CAREFUL_ARIA` "Rõ từng từ: đọc chuẩn, chậm"):
  lesson cards, compare cards, dictation, drill, shadowing. A slowed CONNECTED button is titled
  `CONNECTED_SLOW_TITLE` "Nghe chậm (vẫn nối âm)" so nobody takes it for the careful one.
- Slow rates are relative (`slowRate`, applied in `speak()`): careful mode and `{ slow: true }` playbacks are never
  faster than 0.8 × the learner's rate, so a learner at 0.6 does not get "Rõ từng từ" faster than "Nghe".
- **Where the answer would be given away** (dictation, lesson listen quizzes, drill "choose" cards), the slow button
  stays connected (`CONNECTED_SLOW_RATE` 0.75, `slow`) and the careful version appears only after checking
  (a key of the dock in dictation, a quiz and a card).
- Dictation level 1 plays the connected version at 0.9× the learner's rate (still connected). "Từng cụm" plays each
  segment's speakable form, one-short-word chunks joined to a neighbour ("A cuppa"), always with the BROWSER voice
  (`speak(…, { browserOnly: true })`: one AI request per chunk would spend a free key's minute budget in one press).
  The checkup plays the connected version only (`audioMode: 'connected'`).
- Per-annotation ▶ (decoder "Chi tiết", dictation "Vì sao bạn nghe sai?", shadowing feedback) speak the annotation's
  own words in connected form (`Annotation.speak` via `annotationSpeech`: "I'll" alone, "Tell him" → "Tellim"), at
  0.85× the learner's rate.
- Drill: the chunk plays its `ttsText`, the example sentence `speakableFor(example)` (connected), "Rõ từng từ" the
  written chunk. Shadowing: the model (1.0×, 0.8×, A-B, "Nghe mẫu", phrase steps) is the connected version; a
  ghost "Rõ từng từ" is the only careful playback. Home's "Câu của ngày" plays the connected version.
- Courses spelling / irregular / loanwords show sentences AS WRITTEN: their example and compare cards use
  `ListenPair asWritten` (`writtenText`: `say ?? text`, default AI style, no YouGlish link), so "I thought you"
  never becomes "thoughtcha" in a lesson about "ough".
- An authored `say` that reads differently from the generated per-segment forms silences the tapped blocks of
  that example card, so the two never contradict each other.
- `RealVoiceLink`: YouGlish (`https://youglish.com/pronounce/<phrase>/english/us`, new tab, `rel="noopener
  noreferrer"`), real YouTube clips of native speakers; no embed, no key. Muted underlined text link with a 14px
  `ExternalLink` icon under the play buttons (compare cards, decoder); `iconOnly` in lesson examples. Texts over
  4 words search the first connected stretch (2–4 words, `youglishPhrase`), because YouGlish matches exact phrases.
- Dictation "Câu của tôi" list and the "Tạo bằng AI" preview (2026-11-22): their one ghost "Nghe" plays the
  exercise's own connected audio (`listPlayback` in `features/dictation/decodeCache.ts` = `dictationAudio().connected`,
  `mode: 'connected'`, title `CONNECTED_TITLE`), so the list sounds like the exercise and an AI clip made from the
  list is the one the exercise reuses (same text + style). No "Rõ từng từ" there: the rows show no annotations, the
  row is already full on a phone, and the careful version comes after checking in the exercise. Click-only, nothing
  prefetched.
- Unchanged: single words (word tables, spelling quizzes: normal + slow), minimal pairs, real media audio.
- AI voice (free keys allow a few speech requests a minute, ~30 a day): only the current item is prefetched
  (`PREFETCH_AHEAD_DEFAULT = 0`), careful clips are never prefetched, and the cache key is text + style. On a 429
  the browser voice takes over quietly with the same connected text.

---

### Report charts (`ReportCharts.tsx`, `report.css`)

Charts of the progress report are inline SVG drawn at the **real pixel width** of their box (a `ResizeObserver`
sets `viewBox` = measured width), so the 13px axis labels stay 13px on a 375px phone and nothing scrolls sideways.

- Every chart has `role="img"` and an `aria-label` with the full numbers (the report's `summary`); bars and dots
  carry a `<title>`.
- Colours are tokens only: bars `--level-1`, the current, still running week/month `--level-2`; lines and dots `--accent`; grid
  lines `--border`, the goal as a dashed `--text-muted` line with its legend under the chart (never a label inside
  the plot), plus a short solid marker over the current bar for the goal pro-rated to today.
- A point with little data behind it (a week with fewer than 10 attempts, one self-rating) is a small grey dashed
  dot (`.rep-dot.is-weak`) with "ít dữ liệu" in its title and one muted line under the chart. Never draw a 0% or
  100% from one attempt as a full point.
- Up to 8 bars carry their number and have no y axis; more bars keep the axis.
- X labels thin out by the width of the widest one, so they never overlap (English dates are wider); the last one ("Nay") and, for dated series, the first one are always
  shown and kept inside the drawing (`text-anchor` end/start at the edges).
- More than 26 weeks: one bar per month, never a comb of hair-thin weekly bars.
- Report cards sit in two independent columns from 1040px (`.rep-col`, cards alternate left/right), so a tall card
  never leaves a hole beside a short one. Below 1040px the columns are `display: contents` and each `.rep-cell`
  carries `order`, so phones keep the section order.

### Shell timer pill (`ListeningTimerPill`, `.ltp`)

While this browser's "Bắt đầu nghe" stopwatch exists, a quiet neutral pill (not a button style) shows the state and
the clock: the foot of the desktop sidebar ("Đang nghe 12:34", "Đang tạm dừng 12:34" — a state, never a
command), on phones beside the menu button as icon + clock only. It is hidden on Nhật ký nghe and on Hôm nay, whose
own rows already show the clock: one clock per screen.

### Unbreakable meta segments (`.nowrap-seg`)

A meta line built from " · " segments ("Hôm qua · Phim/series · Hiểu 70–90%") renders each segment in a
`.nowrap-seg` span, so a phone wraps only between segments and never inside a value ("Hiểu 70– / 90%").

### Thị trấn: game art (the one exception)

`#/town` is a game: its picture is a real-time 3D scene (three.js) on a `<canvas>` and has its own colours, the way
a photo or an illustration does. What that means, and where the exception stops:

- **Art colours live in code, never in CSS**: the 3D scene's colours and its day / night light rigs in
  `src/features/town/three/scene/palette3d.ts`, the people's in `three/chars/looks.ts`, the 2D layers over and under
  it (name tags, bubbles, the sky) in `engine/palette.ts`, and `HUD_ART` there for the coin, the hearts and the
  portraits drawn as DOM (docs/town.md §7). They never appear in `town.css`, and they are never used for buttons,
  cards or text. Light theme = day, dark theme = night (the same scene under another light rig, so nothing is
  hand-picked twice).
- **The 3D pictures outside the stage** (portraits, build-panel thumbnails, the egg shop's reveal, the wardrobe)
  are the same models drawn by one shared offscreen renderer onto small canvases, transparent around the subject,
  set on a token background; a resident with a drawn portrait (docs/portrait-prompts.md) shows that picture instead.
  Without WebGL they fall back to plain stand-ins (a portrait shows the name's first
  letter), and the town page itself keeps working without the world (a calm note and the residents as a list).
- **Everything around and over the canvas is ordinary chrome**: `town.css` uses tokens only, every class starts
  with `town-`, 13px is still the floor (name tags painted on the canvas are 13px too), one `.btn-primary` per
  screen state (the prompt at the bottom of the town; "Nghe" before a line has sounded; "Câu tiếp"; "Về thị trấn";
  the one affordable row of the build panel).
- **Floating chips** (`.town-pill`, `.town-level`): solid `--surface` + `--hairline` + `--shadow-md`, so they read
  on the day and the night picture alike. No translucent glass, no backdrop blur.
- **Allowed here and nowhere else:** the xu counter shows `0` for a new learner (coins fly to it on the first
  answer, so it has to exist); five empty hearts; the reply cards carry a small 1 / 2 / 3 tile (hidden on touch
  devices); entry animations of 220–240ms for the panels and a few seconds of camera travel and particles on the
  canvas, all off under reduced motion.
- `--ok` / `--bad` still mean right / wrong answers only (reply cards, the verdict, the step dots); phenomenon
  colours appear only inside the `SpokenSentence` shown after an answer.

### Giao diện game: the town and Westbay (2026-12-22)

The game has its own look, approved by the owner from `docs/drafts/game-ui-research/d-ghep` ("dựng thật hết tất cả đi"): cocoa boxes, cream paper cards, one honey button, solid bottom edges instead of blurred shadows, drawn faces; teal instead of cocoa in Westbay. It is one theme, the same in the app's light and dark. The rest of the app is not touched by it.

- **Where:** `src/features/town/skin/`. `skin.css` sets the app's own tokens again on `.town-page .town-stage` (and, with a light scheme, on the paper regions), so a panel written with tokens is dressed without a rule of its own. It is the ONE feature stylesheet that may hold hex colours, in its first two blocks only (`--game-*` and the tokens). `.town-page.is-bay` = Westbay.
- **Paper or cocoa:** what is read or picked up (a line said, a quest, a gift, a row to buy) is paper; add `.game-paper`, or the class to the list at the head of `skin.css`, and give it a background of its own (`background: var(--surface)`): the list only changes the inks. A region in the list without a background is brown on brown.
- **A colour with one value per theme** (`light-dark()` in `src/index.css`: the sound changes, `--mod-*`, `--suggest`…) used in the game must be set again in `skin.css`, on the stage and on the paper: the build settles `light-dark()` once, on `<html>`, and a `color-scheme` further in no longer changes it. The dev server does change it, so look at a build (2026-12-25: pale words on the cream cards at night). `skin.test.ts` lists what is missing; `chatNight.css` takes each one back.
- **A talk:** `TalkFrame` (one person: episodes, quick talks), `SceneFrame` (several people, and a talk face to face): the panel at the foot, whoever speaks standing on it (`Bust`, the cut-out portrait), their name on a plate in `--who` (`person.ts`), what is on and the way out in the corners. A child of `SceneFrame` puts somebody there with `Stander` (or its own portal into `TalkStandContext`).
- **Pictures:** `GameIcon` (drawn in code: the menu, the dock, every gift), `PlayMenu` (Chơi). Every activity and every gift needs one (`giftIcons.test.ts`).
- **Cut-out portraits:** `public/portraits/cut/`, made from `public/portraits/` by `node scripts/portraits-cut.mjs` (only sheets that changed); `portraitCuts.ts` lists them. A new or changed sheet: run it, look at the cells. A person without one shows as a card in their colour.
- **Readable:** `skin.test.ts` holds every ink on every ground, and every name on its plate, at 4.5:1 or more.
- Still true here: one primary button a screen, 13px at least, no sideways scroll at 375px, every string with its English.

### Lesson content blocks

Lesson content (word tables, "Vì sao lại thế?" stories, choose and silent-letter quiz items) is data: the shapes,
the `mark` semantics and the TTS rules are in `docs/courses.md`. Their styles live in `lessons.css`: a word table is
rows split by hairlines (no panel per row; play and slow play as ghost icon buttons), a story is one `--surface-2`
inset with a muted `BookOpen` icon, highlighted letters are a soft accent tint and silent letters are faded and
struck through.

## 5. Do / don't

**Do**

- One honey button per view: the thing the learner should do next. Everything else is a flat key, a `.link-btn` or ghost.
- Separate things with space and a hairline first; a box only for something that stands apart.
- Give lists of options/rows a hover fill (`--surface-2`) and a selected state with `--accent-soft`.
- Right/wrong feedback in words first (`Verdict`), then the mark on the word or the choice itself; no coloured boxes.
- Keep copy short: a title, one subtitle line (≤ 70 characters, fixed), labels.
- Show an action instead of a zero for a new user.
- Put help last, in a closed `details.how`; put keyboard hints in `ShortcutsHelp`.
- Check at 375px: no horizontal scroll, buttons may wrap, tap targets ≥ 40px.
- Check both themes (Settings → Hiển thị) after every change.

**Don't**

- No emoji as icons.
- No honey on anything but the next step.
- No page that is a stack of cards, no icon tile before a row.
- No phenomenon colour on fills, titles, bars, number tiles, card stripes, tinted panels, radial washes or chips. No dots or colours in lists to choose from.
- No monospace respellings or IPA; no `font-family: var(--mono)` outside the bulk editor.
- No more than 1 badge per card or row; no status colours for levels, SRS state or percentages.
- No inline `<kbd>` or "Nhấn Enter…" hints in content.
- No uppercase labels (`text-transform: uppercase`), no letter-spaced captions.
- No text below 13px; no `--text-subtle` below 14px.
- No zero metrics for new users ("0 đã học", "Chưa chơi", "✓0").
- No "…"-clamped prose in cards.
- No explainer above the first action.
- No route/module icon tile in page headers or section headings.
- No hover `translateY` lifts.
- No bordered gray boxes inside cards (`border: 1px solid var(--border)` + `background: var(--surface-2)`): use `.panel` (no border).
- No card inside a card; no `.panel` inside a card that only holds stats.
- No `border-left: 4px solid` colour stripes on boxes.
- No hard-coded colours, no `rgb()`/hex in feature CSS, no theme-specific selectors.
- No new font sizes outside the scale, no font weights other than 400/500/600/700.
- No native-looking controls: always `.btn`, `.select`, `.input`, `.textarea`, `Segmented`.
- No paragraph wider than `--measure`; no more than two lines of muted explanation in a row.
- No transitions over 150ms on hover/press; no animation without a reduced-motion fallback.
- Don't restyle shared classes or `.ss-*`/`.nav-*`/`.shell-*`/`.ph-*`/`.popover-*` from a feature file.

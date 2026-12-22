# Direction C: "Tinh gọn hiện đại, có chất game"

**Idea.** The town fills the screen. Over it sits a small smoked-plum HUD, and exactly one thing glows: a warm cream button with a body, the thing to do now. Colour is kept for meaning: gold = money, pink = affection, green = right, orange = where the quest goes, and each person brings their own colour. The existing portraits do the charm; the chrome stays quiet.

Open the `.html` files to feel the motion: buttons press down, talk.html answers to clicks and keys 1-3, a wrong choice stays tinted, the right one sends coins to the counter. `talk.html#done` opens the answered state. `_build.mjs` writes all four pages from one shared skin.

## Tokens (dark)
| Token | Value | Use |
|---|---|---|
| ink / panel / tile / tile-2 | #1D1826 / #241E2F / #322A40 / #3D344D | warm plum instead of navy |
| glass | rgba(29,24,38,.80) + 1px inner top light | HUD chips; no backdrop-filter |
| text / muted | #FFF6E9 / #CDC1D3 | warm white |
| act / act-edge / act-ink | #FFF0D6 / #CFAE7E / #2A1F2E | the single primary, 4px solid edge, drops 4px on press |
| key / key-ink | per person (Emma #A9E5CB / #16352B) | name plate, panel top line, portrait page |
| gold, love, ok, quest | #FFC23D, #FF7892, #1F6B4A fill, #FF9A62 | meaning only |

- Type: Be Vietnam Pro only, adding weight 800 (about 34 kB per weight, estimate from the code audit). Titles 25-40, spoken line 25-29, body 15-16, floor 13.
- Shape: 16-22px radii, 28px sheets, one solid edge instead of blurred shadow.
- Motif: the liaison arc (two dots joined by a curve = "nối âm"). Used for episode steps and behind the portrait on a person's page. Nowhere else.
- Icons: about 20 filled objects in 2-3 flat colours. Plain cream line icons remain only for close, back, settings and full screen.

## What each screen changes
- HUD: player badge with face, progress ring and clock; quest with one distance number; actions in the thumb corner, "Chơi" biggest; the minimap is the map button; the person's face is on the action button.
- Menu: one featured thing to do, four coloured game tiles, then people and things. Same 16 entries. Three groups instead of two: Trò chơi nghe, Người quen, Đồ đạc.
- Talk: portrait cut out and standing on the panel, name plate in her colour, the listen button is the largest thing. After a right answer the line that proves it becomes the largest text, she smiles, coins fly.
- Journal: a person's page with a face switcher at the bottom instead of the contacts table.

## Real code and cost
1. Skin (cheap, low risk): `gameSkin.css` scoped to `.town-stage`: redeclare surface, text, accent, radius, shadow and focus tokens (aliases resolve at :root, so redeclare those too), restyle `.btn-primary`, `.town-pill`, `.town-build`, `.town-option`. Canvas name tags in `engine/draw/overlay.ts` by hand. 8-15 files.
2. Icons: one new file, swap in `activities/icons.ts` and both HUDs.
3. HUD, talk, menu: markup changes in TownHud, CityPage (it copies the HUD), QuestTracker, Conversation, Episode, ActivityHost. `useStageInsets` must measure the new bottom corner and the bottom dialogue, or people stand behind them.
4. Portrait cut-outs: a one-off script. The nine-mood sheets have flat backgrounds and the flood-fill cut worked on two of Emma's nine cells, pixels of the drawing untouched. The others are untested; the script must be looked at sheet by sheet. Without it: show the portrait on a tile of its own colour, which costs nothing.
5. `docs/design-system.md` needs a written game exception (scoped shared classes, translucent chips, extra colours, 180-300 ms motion).

Colour per person already exists for round portraits (`drawn.bg` in art.tsx).

## Light scheme
Recommendation: keep this one theme for the game in both app themes; the world follows its own clock. If light is wanted: panel #FFF8EC, tile #F3E8D8, text #2A1F2E, and the primary flips to plum #3A2A4A with cream text, because cream on cream disappears. HUD glass stays dark over the canvas in both.

## Checked / not checked
Rendered at 390x844 and 1280x800 (all four), at 375x667 for the four screens plus the answered state, and with English labels (HUD, menu, talk; not the journal, not the answered state). No real phone, no moving 3D behind it, no bright noon scene, no Westbay. Contrast was chosen by eye and rough arithmetic, not measured with a tool.

## Weak
- The HUD still has eight touch targets. "Xây" could move into "Chơi" if he wants it emptier.
- Recognisably a skin of rounded cards: calm, less distinctive than an illustrated direction. The charm rests on the portraits, so sheets without a person (garage, farm) need their own key colour and one drawing.
- The talk panel covers about half a phone screen, and the portrait stands over the 3D Emma: she appears twice, and the camera would have to move.
- On a 375-wide screen the English episode title is cut with an ellipsis.
- Flat icons drawn in code are clean, not painted; beside the portraits they are simpler.
- Sample data: +6 xu, 1/3 tasks, 3 and 7 hearts, "Emma cần người giúp", and the quoted proof line shown right after the main-idea question are illustrations, not current behaviour. "Khách lạ" is a title today, not a player name.
- Backgrounds are softened crops of the software-rendered pictures (Emma's bench was moved closer in the phone HUD).

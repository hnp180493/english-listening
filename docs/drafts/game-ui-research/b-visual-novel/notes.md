# B. Visual novel hiện đại

Files: `hud.html`, `menu.html`, `talk.html` (`talk.html#right` = after a right answer), `journal.html`. Phone and desktop from the same file (breakpoint 900px). Portraits and CG are the game's own files; `assets/` holds crops of them and of the current screenshots.

## Idea
The game already owns about 260 painted CGs and nine moods per resident, shown today at 40-140px. Here the art leads and the interface is a thin, crisp frame round it. One shape (a plate leaning 9 degrees, text upright), one action colour (coral), and the colour of whoever is on screen.

## Tokens
| Token | Dark | Use |
|---|---|---|
| ink / ink-2 / ink-3 | #1c1323 / #2b1f35 / #40304c | warm aubergine, replaces #131626 navy |
| cream / muted | #fff5e8 / #d0bfca | text; cream is also the answer cards |
| coral, coral edge | #ff8f75 to #ff7a68, #c9503f | the ONE primary action; solid 4px bottom edge, no glow |
| gold | #ffcf5c | xu, hearts, distance only |
| char, char-2 | Emma #b4e8d0, #f7b3c0 | set per resident, taken from the portrait's own background |

- Shape: `.plate`, a skewed `::before`; the text is not skewed. Radius 5-8px. Hairline frame, no blur, no big shadow.
- Type: Be Vietnam Pro for everything; display voice = its own ExtraBold Italic (fontsource already ships it, two more woff2 files, latin + vietnamese). No new family.
- Icons: filled, two tones, about 20 inline SVGs. Lucide stays in the study app.
- Motion: transform / opacity only. The action prompt bobs three times and stops.

Light theme: recommend ONE dark game theme (the world follows the game clock, not the app theme). If light is wanted: ink becomes #fff8ef, ink-3 #f3e4e2, text #251a2c, hairline 14% ink; answer cards become white with a hairline; coral, gold plates and the resident colours stay (dark text on them already); the CG fade goes to cream.

## What it changes in the code
1. Scoped skin on `.town-stage` (one new css file): tokens, `.btn`, `.plate`, display weight. Redeclare `--radius`, `--shadow`, `--focus-ring-color` in the scope. Name tags painted on canvas (`engine/draw/overlay.ts`) need the same colours.
2. HUD: avatar badge, quest ribbon with the target's face, bottom dock, prompt with a face. Town and Westbay markup merged first (they are copies). `useStageInsets` must measure the dock.
3. Dialogue: one shared stage (bust, name plate, box, answers) for Conversation, Episode, SceneFlow, TalkPanel. Bust = the existing mood cell; box height must follow its content (fixed in the mockup).
4. Menu: 5 picture tiles, 4 people entries, 7 icon tiles. Every entry and its gating unchanged.
5. Journal page: CG header, hearts row, gifts as pictures, CG strip.
6. Portrait cut-outs: a build script makes transparent webp from the sheets (flood fill from the border; done here for Emma's neutral and happy cells). Roughly 90 kB a mood at 1152px; ship 768px and load only the resident talking.

Rough size: 1 is small; 2-4 are medium and hold the risk (camera insets, focus and number keys, scroll to answer, coins flying to the counter); 5 small; 6 a script plus a check by eye of every sheet.
`docs/design-system.md` needs a written game exception (scoped restyle, gold for money, transitions over 150ms).

## Checked
Looked at each screen at 390x844; HUD and talk at 1280x800, menu and journal at desktop once, reduced, before a last tweak; an English version at 375px (longer labels wrap; the menu's first tile overlapped and was then given a smaller, wider title, not rendered again in English). No real phone, no motion, not over live WebGL.

## Weak
- The bust covers most of the scene on a phone; the 3D residents become a backdrop while talking. He asked for the card to fill earlier and complained of it hiding the scene later: this picks the bust.
- The cut-out was tried on Emma only. Pale hair on a pale ground (Lily, Zoe, Vivian) may need hand fixes. The source cell is 384px, so it is soft on a large desktop screen; a thin grey rim shows.
- The menu's pictures are romance CGs used as stand-ins. Some are story spoilers and show a person who is not part of that game; real tiles want their own renders or neutral crops.
- Leaning plates get tiring if used everywhere: keep them for names, buttons, answers and tiles; long reading and forms stay straight.
- Westbay is not designed: suggest the same shapes with a second key colour.
- Placeholder data: +5 xu, the "1" on Nhắn tin, the level bar.
- `talk` uses a CSS blur on a still background picture. Do not blur the live canvas: use the dark gradient, or the camera's own framing.

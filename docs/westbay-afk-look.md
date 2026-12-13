# Westbay ↔ AFK City: look & life backlog

Owner brief (2026-12-11), after sitting in AFK City Auto and sending reference shots. Westbay only (`#/town?at=city`). The small town stays as it is. Do not copy AFK assets, textures or code; learn the *feel*, rebuild in our stack.

Measured against a live [afkcity.com](https://afkcity.com/) Auto/Megapolis session (Pop ~25k, Year ~110) plus owner screenshots the same day. Westbay baseline: `docs/town.md` §41–41c (density merge on `main`).

---

## 0. Why earlier passes looked boring

Agents kept shipping “more boxes” and calling it AFK. That fails the eye test. AFK is not denser lawns with identical mid-rises.

**Anti-patterns (do not ship again):**

| Bad habit | What the owner saw | What AFK actually does |
|---|---|---|
| Fill every free tile with the same punched mid-rise | Một màu bê tông, không điểm nhìn | Zone mix: RES / COM / IND / PARK / MEGA / PORT / POWER, empty tiles left as parks & farms |
| One tower silhouette × 600 | Skyline “sticker sheet” | A few **readable heroes** (needle, twist, lattice, stadium, chimneys) + a crowd of quieter blocks |
| Avenue trees = one bush scale | Hàng cây tem | Several canopy kinds, sizes, and placements (street / park / forest belt / palms on shore) |
| Cinema sway only, no near↔far LOD story | Zoom xa là mush, gần là noise | Far: soft massing + window average; near: roof clutter, facade depth, cars readable |
| Night = more lit windows / harder step() | Lốm đốm, đau mắt | Dark walls, ~⅓–½ amber panes, soft glow, bloom dual & controlled, no sparkle wall |
| “We have cars parked” | Xe chết | Traffic that **moves** on roads + ships + train + planes in the sky, with SFX |
| Landmark dump outside the map only | Hero không gắn đời sống | Port cranes, power plant, stadium, church, mall sit in the zoning story |

**Rule for every PR:** before saying “done”, put AFK and Westbay shots of the **same kind of view** side by side (street night, skyline day, park edge, coast). If Westbay still reads as “thị trấn trong thung lũng với nhà hộp”, it is not done.

---

## 1. What the owner wants (checklist)

From chat + screenshots (day coast, mid zoom park, fields+rail+beach, night neon mid-rise, night skyline+ships):

1. **★ Building detail near ↔ far** (owner emphasis 2026-12-11) — zoom gần phải đọc được mặt tiền/mái; xa phải gộp êm, không noise  
2. **Night near and far** — warm, lung linh, không loá mắt  
3. **Skyline near and far** — readable heroes, soft far mass  
4. **Diverse, iconic buildings** — silhouettes you can name  
5. **Parks & open green** — công viên, lawns that are intentional, not leftover bugs  
6. **Diverse trees** — street / park / forest / palms; sway  
7. **Beautiful scenery layers** — core → mid → low → farms/fields → sea/port  
8. **Smooth zoom near↔far** (and calm 360° / cinematic)  
9. **Clouds, sea, atmosphere**  
10. **Diverse moving vehicles** — cars, vans, buses feel; also rail, ships, aircraft as life  
11. **Sound** — music by time of day, city bed, jets, choppers, harbour, wind, park/birds bed  

---

## 1b. ★ Building LOD near ↔ far (the main visual contract)

This is the item that made previous Westbay passes look cheap: one shader tried to draw every window at every distance.

### What “good” looks like (owner shots + AFK live)

| Distance | Must read | Must not |
|---|---|---|
| **Near** (street / talk / zoom ≤ ~0.5× rest) | Floor bands, mullions or punched depth, shop cornice, parapet, AC / stair hut / tank on roof, material difference wall vs glass | Flat painted grid; z-fighting lids; sparkle |
| **Mid** (follow default) | Block mass, lit/dark patchiness at night as *rooms*, avenue trees, moving cars as shapes | Individual panes smaller than ~1–2 px fighting each other |
| **Far** (cinema / skyline / far city) | Silhouette + average window glow / warm mass | Procedural window noise, salt-and-pepper, hard step lit/dark |

### How AFK actually does it (measured `AFKDEBUG`)

- **Near detail on:** `detail({ buildings, megas, parts })` — landmark uniform `uNearR` grows when detail is on so near hero mesh keeps fine bits.  
- **Facade depth:** `facadeDepth` / blaze-style depth on stock towers (not a flat emissive stamp).  
- **Rooftop details:** `rooftopDetails` density — boxes/tanks appear when close enough to matter.  
- **Far / stock towers:** `facadeProxy` archetypes (`@facade-skyscraper-a`…`e`, `@facade-building-m/n`): source meshes ~1.1k–4.3k tris collapse to **~36–48 tris** proxies, one opaque instanced draw per archetype. Far = cheap massing that still looks like a tower, not a noisy shader.  
- **Anti-sparkle:** `flickerFix` — thin min px, pattern settle AA (`uAAk`), spec AA, thin detail fade. They treat sparkle as a first-class bug.  
- **Windows:** separate materials (`winInd`, `winMega`, `glassDark`) + `windowGlow` (glow from pane centre) + `winSoft`; night ramps (`kenneyWindows`) — not one `step(hash)` for the whole city at all zooms.

### What Westbay does today

- Mid-rise / towers: **one** procedural facade in `materials.ts addFacade` for all distances (`aFacade` grid).  
- **`fcFar` (2026-12-11):** `max(fcPix from fwidth, fcLod from length(vWxW − cameraPosition))` — street ~12–18 keeps punched floors/rooms; from ~18 averages; cinema/skyline ~45+ soft warm **mass** (`fcMass`, no last hash patches). Night lit edges soften more with `fcFar`; cool-white outliers fade far. Spandrel lines stronger up close. Shots: `.perf/wb-after-cinema-night.png`, `wb-after-street-night.png`.  
- `facadeLite` still only on graphics **min** (software) — full average of the face.  
- Roof clutter exists on mid-rise (`midrise.ts`) with `ROOF_EPS` so cornice/parapet do not z-fight.  
- Parks: rim canopy + open lawn (not scatter on every park tile).  
- **Life pass (2026-12-11):** denser downtown midrise (still gapOk lane + parks); Twist hero north of downtown; traffic 24 cars + night headlights.  
- **Night atmosphere pass (2026-12-11, the real AFK gap):** grade warm amber / deep blacks (was cool violet); city sky `#04070f`→`#0a1424`; night fog navy+warm tip (killed 0.14/0.19/0.33 violet); thicker night haze + earlier fog fill; sea darkens to navy; searchlights soft amber whisper; facade walls blacker far, soft warm mass emit. Shot `.perf/wb-afk-night-pass.png` vs OneDrive `afk-wide-22h.jpg`.  
- **Owner red-box pass (2026-12-11):** cinema zoom max was `S*1.5` < opening `S*1.9` → wheel-out dead — now `CITY_CINEMA_DIST_MAX=2.85`; street `ZOOM_MAX` 2.6; no 1×1/1×2 fillers; towers ≥3×3; WALL_INSET 0.2 (anti “dính chùm”); Needle/Pillar/Arena masts thickened (anti “tăm que”).  
- **Beauty / “xấu vãi” pass (2026-12-11):** city day sun×1.45 + exposure boost; day grade sat 0.98 (was 0.8 muddy olive); greener city grass; glass curtain midrise looks; haze floor 0.16; hills from 38 (coastal plain, not pine valley); fewer brown voids (filler skip ↓, more street trees). Soft `?r=soft` shots still understate GPU. `.perf/wb-beauty-noon.png`.  
- **Tower “nhìn như thật” pass (2026-12-11):** AFK glass palette (silver/blue/copper); curtain panes reflect sky harder; default shaft = staggered slabs + ledges + helipad; heroes taller with glass silhouettes; Needle denser curtain. Soft cinema still flattens glass — GPU day close-up is the check. `.perf/wb-towers-afk.png`.  
- **Ride / steal pass (2026-12-11):** owner next to beach jeep — that was scenery `parked`, not `TownWorld.vehicles`. Added cars on promenade/beach (Sol, Jun, Gus, Frank) + scooter (Mei); fewer deco parked lots; gherkins use look colour + fatter foot (no twin blue bullets). Steal = stand next to a *real* vehicle → "Lấy luôn".  
- Still missing vs AFK: true **mesh LOD / proxy archetype** swap; bloom dual; place-only near trim; city audio; ships/aircraft.

### Required work (elevate to P0.0)

1. ~~**Distance-driven facade, not only graphics tier**~~ — shipped as `fcPix` + `fcLod` in `addFacade` (verify shots: street / mid zoom / cinema night).  
2. **Far city + skyline carpet**  
   - Prefer average glow / low-frequency lit share; never hard per-window step when `fwidth` is large.  
   - Optional: few proxy hero masses in the carpet (AFK-style archetype), not 700 identical noisy boxes.  
3. **Near pass on places that matter**  
   - Station, market, cinema, harbour sheds: when the player is within N tiles, extra trim (sign band, canopy, roof props) that **does not** exist on every filler block.  
4. **Acceptance (mandatory shots)**  
   - Same block at zoom 0.25 / 1.0 / cinema: near shows roof props + clear floors; mid shows calm lit patches; far shows mass + soft glow.  
   - Side-by-side with AFK near tower vs AFK skyline. If Westbay near == Westbay far (only scale changes), reject.

---

## 2. What AFK does (source of truth for “hợp mắt”)

Observed live (debug `AFKDEBUG`, resource list, scene census), not guessed:

### Density & zoning
- Tile types include `RES`, `COM`, `IND`, `PARK`, `TREES`, `HIST_RES`, `HIGH_COM`, `MEGA_*`, `PORT`, `POWER`, `STADIUM`, `RAIL`, `AIRPORT`, farmland-looking empty bands.  
- Parks and tree belts break the grid; coast gets palms; fields sit outside the core.  
- Megapolis census: tens of thousands of instanced items, ~80 draw calls, Lambert-heavy — cheap materials, lots of instances.

### Buildings (see also §1b)
- Ordinary blocks + **mega** structs with distinct skins (`MEGA_HIST` / `MEGA_COM` / `MEGA_FAC`).  
- Near/far is a **system** (detail flag, facade proxies, flickerFix, rooftop density) — not one shader hope.  
- Night: `windowGlow` from centre, `winSoft`, `livingNight`, optional `nightGlow`, dual bloom with threshold.

### Trees & landscape
- Kenney-style flora + many instances; tree blob shadows; wind.  
- Owner shots: dense foreground canopies, sidewalk saplings, forest belt to beach, palms on shore, farm plots beyond.

### Camera
- Free orbit / cinematic auto cam; zoom that still reads cars when mid-close and skyline when far.  
- Dynamic resolution + sharpen + TAA on their tier stack.

### Moving life (`sc4/vehicles.js` + street life)
- Road vehicles (`sc4veh` pool), wakes, trails.  
- Ships / battleship identity, harbour.  
- Elevated / ground rail + train horn SFX.  
- Planes in sky, airshow, heli swarm (capped).  
- Birds flock (visual); park ambient beds carry “nature” audio.

### Audio (loaded mp3s)
- **Music:** `dawn` / `dusk` / `night` / `storm` / triumph.  
- **City beds:** day bustling, rooftop, park; night bed.  
- **Sky:** jumbojet ×4, chopper morning/evening, police chopper, airshow.  
- **Water/weather:** harbour, foghorn, sea fog, rain bed, wind gusts, lightning, heatwave.  
- Music and Sound toggles are separate.

---

## 3. Westbay today (honest)

Already on `main` (§41–41c) — real progress, still not AFK’s “sit and watch”:

| Area | Have | Gap vs AFK / owner eye |
|---|---|---|
| Density | ~630 mid-rise fillers, no grass ring, pavement under blocks | Too uniform; parks exist as noise patches of trees but do not *read* as designed parks (benches, paths, water, variety) |
| Streets | Paint, gutters, zebra, 4 avenues with small trees + lamps | Good bones; still thin street life |
| Far city | Carpet of facade boxes to ~112 tiles | Massing OK; few iconic silhouettes in the carpet; mountains gone (good) |
| Heroes | Needle, Pillar, Arena, Bay Bridge (backdrop) | Only 4; little mid-map iconography (port cranes, plant, church, stadium-in-grid) |
| Night | Dark walls, 35–55% amber, soft lit edges, nightGlow flag, cutaway | Still easy to sparkle at mid distance; no dual bloom / post; searchlights optional elsewhere |
| Trees | `round` / `pine` / `bush` / `blossom` / `palm` + sway | Avenue trees tiny same-ish; parks not composed; no forest belt / farm ring story |
| Camera | Follow + talk + cinema sway; zoom 0.2…1.9 | Cinema is not a full living 360 showcase; LOD story weak when zooming |
| Vehicles | Parked rides (bike/scooter/car/horse + garage kinds); taxi rank lore | **Almost no traffic simulation** — city feels parked, not alive |
| Audio | Rain/thunder/town sfx path; speech clips | No city music bed, no jet/harbour/park loop tied to Westbay view |
| Gameplay | Walk, talk, jobs — learning game | Must stay; AFK watch-mode is reference for *atmosphere*, not for removing play |

---

## 4. Backlog (priority)

### P0 — eye test first (owner already complained)

0. **★ Building detail near ↔ far** (see §1b) — **do this before adding more blocks**  
   - Screen-size / distance LOD on facade; near roof + floor readable; far = soft mass.  
   - Learn from AFK `facadeProxy` + `flickerFix` + `rooftopDetails` + `detail`/`uNearR` — reimplement in our merge/facade stack, do not paste their JS.  
   - Acceptance: three zooms of one Westbay block + AFK pair; reject if near and far only differ by scale.

1. **Night that does not hurt**  
   - Keep dark walls + amber share; push mid-distance to average earlier (facade `fcFar` / AA); optional soft bloom only on lit panes, capped.  
   - Tied to P0.0 — sparkle at night is mostly failed mid LOD.  
   - Acceptance: street-level night + cinema 21h next to AFK night shot; no salt-and-pepper towers; no blown-out bloom.

2. **Stop uniform box city + iconic massing**  
   - Break fillers by district: low heart, mid ring, taller NW edge (already partial) **plus** visible set-pieces on the playable map (not only backdrop heroes): station / market / cinema / harbour must dominate neighbours in 3D.  
   - Add 3–6 more **named silhouettes** (port crane row, cooling towers / plant, spiral or terraced tower).  
   - Acceptance: from cinema SE view, player can point to ≥5 different “that building” without reading labels.

3. **Parks that look designed (công viên)**  
   - `isPark` today = noise → trees. Upgrade a few park cells into compositions: open lawn, path quads, 2–3 bench props, mixed tree sizes, maybe a fountain/plaza tile already in city places.  
   - Keep walkability tests green.  
   - Acceptance: mid-zoom shot matches owner’s “cây trước, skyline sau” reference — green is a foreground subject, not leftover holes.

### P1 — life & landscape

4. **Tree diversity & placement language**  
   - Street (small, staggered), park (mixed large), belt (dense to shore), palms on promenade/beach only.  
   - Sway already exists — make it visible at avenue scale without eating the camera.  
   - Acceptance: one coast shot with palms ≠ inland pines/round mix.

5. **Scenery layers**  
   - Readability of: downtown → mid → park/low → far city / fields feel → bay + ships.  
   - Far city: vary height more; 1–2 hero masses in the carpet; haze so far windows do not sparkle.  
   - Acceptance: owner’s day coast / night coast composition achievable with cinema or follow+zoom.

6. **Zoom & camera feel**  
   - Smooth wheel/pinch already; add optional Westbay “vibe cam” (slow orbit) without breaking follow gameplay.  
   - LOD: facadeLite / window average by screen size of bay (not only graphics tier).  
   - Acceptance: zoom from face-scale to skyline in one gesture without pop or sparkle explosion.

7. **Moving vehicles (diverse)**  
   - AFK: pool of moving road cars + ships + train + aircraft.  
   - Westbay P1: **traffic on asphalt** (instanced, few meshes, loop routes on Station / Market / Arts / College + quay), mix sedan/van/bus/taxi colours; keep parked lore vehicles.  
   - P1b: one ferry or cargo along the bay; rare jumbo/heli crossing (browser voice or short SFX, not paid TTS).  
   - Acceptance: 20 s follow on Market Street shows ≥3 different moving body shapes; night shows head/tail light dots.

8. **Audio bed for Westbay**  
   - Separate Music / city SFX like AFK.  
   - Beds: day street, night street, harbour, light wind; stingers: bus, distant jet (rare).  
   - Respect existing speech priority (never over a spoken line — same as rain).  
   - Acceptance: mute music still leaves city bed; mute sound leaves music; talk line ducks or silences bed.

### P2 — polish (after P0/P1 not boring)

9. Clouds / weather already partly there — tune Westbay sky so cinema skyline has readable cloud masses.  
10. Searchlights / neon on a few Arts Street / harbour roofs (subtle).  
11. Rooftop clutter density by district (already on midrise — vary more).  
12. Perf budget: keep home/town chunk strategy; city traffic & parks must stay in graphics flags.

---

## 5. How to work (so the next agent does not waste a day)

1. Open AFK Auto, take the **same** framing you will ship (street night, park mid, coast day, skyline night).  
2. Implement the smallest change that moves that framing.  
3. `scripts/town-shot.mjs` with `?at=city&r=soft` + `debugSky` — **and** look at the PNG (agents cannot feel motion; still must judge stills).  
4. Write in the PR/notes: “AFK ref: … / Westbay after: … / still missing: …”.  
5. No HUD redesign in this backlog (immersive HUD was reverted once — out of scope unless owner reopens).  
6. No AFK file/texture copy. CC0 kits only with licence in tree if we ever bundle Kenney-like flora.

---

## 6. Suggested order of PRs

1. **Building near↔far LOD** (P0.0 / §1b) — without this, more density only adds noise.  
2. Night anti-sparkle + bloom cap (P0.1) — often falls out of P0.0.  
3. Parks composition + tree placement language (P0.3 + P1.4).  
4. Iconic mid-map massing / more heroes (P0.2).  
5. Moving street traffic mix (P1.7).  
6. Audio beds (P1.8).  
7. Vibe cam + scenery layer pass (P1.6 / P1.5).

---

## 7. Out of scope

- Changing the small town map.  
- AFK-like “watch mode replaces gameplay”.  
- Copying AFK meshes, Kenney packs without licence, or their post stack wholesale.  
- Promising native-like listening progress (app honesty rules unchanged).

// Westbay, the city next to the town (docs/town.md §20, docs/city-proposal.md; owner, 2026-11-25: "mở rộng thêm khu
// bên cạnh dạng như thị xã thành phố có nhiều event và nhân vật khác"). A second map for the same 3D stage
// (features/town/three: the engine takes its world as a parameter), reached by bus no. 9 from Sam's stop.
//
// 72 × 72 tiles, laid out like the town's map (data/townWorld.ts): x runs to the lower right of the screen, y to the
// lower left, the viewer sees the +x and +y faces. So every door is on a +y face (the north side of a street) and
// nothing tall stands on the SOUTH side of a street, where it would hide the street behind it; the tall blocks of the
// skyline stand along the far edges (north and west). The bay is an inlet in the south-west; the harbour is the
// peninsula east of it; the sea lies past the near edges.
//
// Six districts (docs/city-proposal.md §3). The first three opened first and keep their coordinates:
//   - Ga & bến xe (west): the terminal plaza where bus no. 9 stops, Central Station, the taxi rank;
//   - Chợ cũ (north, middle): Market Street's shops and the market square;
//   - Phố nghệ thuật (south, middle): Arts Street with the Lumen cinema, the bookshop, Bay FM, the karaoke bar;
//   - Khu văn phòng (north-east): the head office, the design studio, FreshWay's office;
//   - Đại học & bệnh viện (east): Westbay Hospital on the avenue, the campus on Arts Street's east end;
//   - Bến cảng (the peninsula, south-east): the electronics market, the ferry, the night market, the big wheel.
// Three streets run east–west (Market Street, Station Avenue, Arts Street) and four north–south (Station Road, Bay
// Road, College Road, East Road), with the seafront promenade along the bay and two more streets on the peninsula.
//
// The people (core/town/cityPeople.ts) live here as "places" (one person per place, as in the town): the main people
// with a building of their own and a story, the people known with a stall, a booth or just a pitch on the pavement.

import { axisMap, stretchWorld, type Cut } from './stretchWorld';
import { CITY_FURNITURE } from './townFurniture';
import { quayLane, warehouseScenery } from './city/warehouses';
import { HIDEOUT_LOT } from './city/hideout';
import { GARAGE_AT, GARAGE_DOOR, GARAGE_LOT, GARAGE_THING } from './city/garageShop';
import type { ActivitySpot, Avenue, DecorationId, DecorSpot, PlaceId, Seat, ThingId, Tile, TownWorld, WorldDistrict, WorldLife, WorldPlace, WorldProp, WorldScenery } from './townWorld';

/** The map as first laid out (every coordinate below); RAW_WORLD is it stretched (CITY_CUTS_X / _Y). */
const RAW_SIZE = 72;

/** The people of Westbay, by the id of their place: the first eighteen (three districts), then the later districts'. */
export const CITY_PLACE_IDS = [
  'rico', 'nora', 'frank', 'gianna', 'iris', 'claire', 'okafor', 'pete', 'tess', 'hal', 'amira', 'poppy', 'jonah', 'theo', 'bo', 'dana', 'wren', 'kit',
  'priya', 'vivian', 'whitlock', 'hana', 'colin', 'dev',
  'osei', 'adeyemi', 'bridget', 'nell', 'yuki', 'finch',
  'jun', 'marcus', 'odile', 'gus', 'mei', 'sol', 'fay',
] as const;
export type CityPlaceId = (typeof CITY_PLACE_IDS)[number];

export const isCityPlace = (id: string): id is CityPlaceId => (CITY_PLACE_IDS as readonly string[]).includes(id);

const T = (x: number, y: number): Tile => ({ x, y });

// ───────────────────────── the ground ─────────────────────────

/** '.' grass, '=' street, 'o' paved square, ':' sand, '~' water, 'T' / 't' a tree, 'p' a palm on the sand, 'F' the fountain. */
function buildRows(): string[] {
  const S = RAW_SIZE;
  const g: string[][] = Array.from({ length: S }, () => Array.from({ length: S }, () => '.'));
  const fill = (x0: number, y0: number, x1: number, y1: number, ch: string) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = ch;
  };
  // the water: the bay (an inlet in the south-west) and the map's two near rims; sand along every shore
  fill(0, 44, 35, S - 1, '~');
  fill(0, 70, S - 1, S - 1, '~');
  fill(70, 0, S - 1, S - 1, '~');
  fill(0, 42, 35, 43, ':'); // the seafront
  fill(36, 44, 37, 69, ':'); // the peninsula's beach on the bay
  fill(38, 68, 69, 69, ':'); // its south shore
  fill(68, 0, 69, 69, ':'); // the east shore
  // the streets: three running east–west, four north–south, a lane through the market square, the promenade, and
  // the peninsula's two
  fill(0, 24, 67, 25, '='); // Station Avenue
  fill(14, 12, 67, 13, '='); // Market Street
  fill(14, 36, 67, 37, '='); // Arts Street
  fill(14, 0, 15, 41, '='); // Station Road
  fill(42, 0, 43, 67, '='); // Bay Road
  fill(54, 0, 55, 67, '='); // College Road
  fill(66, 12, 67, 67, '='); // East Road
  fill(30, 14, 31, 41, '='); // Fountain Lane
  fill(4, 40, 67, 41, '='); // the seafront promenade
  fill(8, 31, 9, 39, '='); // the path through Station Park, down to the promenade
  fill(38, 54, 67, 55, '='); // Quay Street
  fill(38, 66, 67, 67, '='); // Pier Road
  // the squares
  fill(3, 19, 13, 23, 'o'); // the terminal plaza, in front of the station
  fill(3, 26, 13, 30, 'o'); // the bus bay
  fill(24, 14, 37, 19, 'o'); // the market square
  fill(56, 27, 63, 31, 'o'); // the campus quad
  fill(44, 56, 53, 61, 'o'); // the harbour square (the night market)
  g[17][30] = 'F';
  // trees: the avenue's south side, the two little gardens south of the market square, Station Park, the seafront,
  // then the office park, the hospital garden, the campus and the peninsula
  const trees: [number, number, string][] = [];
  for (let x = 17; x <= 41; x += 3) if (x !== 29 && x !== 32) trees.push([x, 27, 'T']);
  for (const [x, y] of [
    [25, 21], [27, 22], [28, 21], [33, 21], [35, 22], [36, 21],
    [17, 16], [19, 18], [21, 15], [22, 19], [18, 20], [39, 16], [40, 19], [39, 21],
    [4, 33], [6, 35], [11, 33], [12, 36], [5, 38], [11, 38], [2, 32], [2, 36],
    [18, 30], [21, 32], [24, 30], [34, 30], [37, 31], [40, 30],
    [17, 39], [22, 38], [27, 39], [34, 38], [39, 39],
    [3, 3], [6, 5], [9, 2], [11, 6], [4, 9], [8, 10], [12, 11], [2, 12],
    [17, 2], [22, 6], [29, 7], [38, 7], [40, 4],
    // the office park, the hospital garden
    [46, 15], [48, 17], [51, 15], [52, 18], [47, 19], [57, 15], [60, 16], [63, 15], [65, 17], [53, 8], [51, 4],
    // the campus
    [46, 27], [49, 29], [52, 27], [47, 30], [51, 31], [65, 28], [65, 33], [63, 33], [57, 33],
    // along the promenade's east end and the peninsula (none on the bay's shore, where the warehouses stand:
    // data/city/warehouses.ts)
    [46, 38], [50, 39], [58, 38], [62, 39], [65, 38], [40, 43], [47, 42], [52, 43], [59, 42], [64, 43],
    [46, 46], [50, 47], [58, 46], [62, 46], [65, 47], [57, 58], [60, 60], [63, 57], [65, 62], [58, 62], [62, 63],
  ] as [number, number][]) trees.push([x, y, 'T']);
  for (const [x, y] of [[20, 29], [26, 31], [36, 29], [5, 11], [10, 8], [64, 30], [50, 44], [61, 44]] as [number, number][]) trees.push([x, y, 't']);
  for (const [x, y, ch] of trees) if (g[y][x] === '.') g[y][x] = ch;
  // palms on sand only (AFK beach belt — never overwrite a building tile '.')
  for (const [x, y] of [
    [6, 42], [13, 43], [19, 42], [26, 43], [33, 42], [37, 56], [36, 64], [44, 69], [56, 68], [69, 20], [68, 40], [69, 58],
    [8, 44], [16, 44], [24, 44], [30, 43], [38, 44], [42, 45], [48, 44], [54, 45], [60, 44], [64, 45],
  ] as [number, number][]) if (g[y]?.[x] === ':') g[y][x] = 'p';
  // the beach belt where the city meets the open sea (owner's references, 2026-12-18: a strip of sand lined with palms):
  // a palm every few tiles along the east and the south shores, a second, sparser line behind it (still on sand only)
  for (let y = 3; y <= 66; y += 3) {
    if (g[y][69] === ':') g[y][69] = 'p';
    if (y % 6 === 3 && g[y + 1]?.[68] === ':') g[y + 1][68] = 'p';
  }
  for (let x = 40; x <= 66; x += 3) {
    if (g[69][x] === ':') g[69][x] = 'p';
    if (x % 6 === 4 && g[68][x + 2] === ':') g[68][x + 2] = 'p';
  }
  return g.map((r) => r.join(''));
}

const RAW_ROWS: readonly string[] = buildRows();

// ───────────────────────── the places ─────────────────────────

const place = (id: CityPlaceId, name: string, resident: string, at: [number, number, number, number], door: [number, number], spot: [number, number]): WorldPlace => ({
  // a city place's id is not one of the town's thirteen: the stage only needs it to be a string that names a place
  id: id as unknown as PlaceId,
  name,
  resident,
  x: at[0],
  y: at[1],
  w: at[2],
  d: at[3],
  face: 'y',
  door: T(door[0], door[1]),
  spot: T(spot[0], spot[1]),
});

/** Names repeat core/town/cityPeople.ts (the ids are the contract between the two files). */
const RAW_PLACES: readonly WorldPlace[] = [
  // Ga & bến xe
  place('okafor', 'Ga trung tâm', 'Mrs Okafor', [4, 14, 7, 5], [7, 19], [8, 19]),
  place('pete', 'Phòng đồ thất lạc', 'Pete', [11, 17, 2, 2], [11, 19], [12, 19]),
  place('tess', 'Xe cà phê', 'Tess', [10, 27, 1, 1], [10, 28], [11, 28]),
  place('rico', 'Bến taxi', 'Rico', [17, 22, 2, 2], [17, 24], [18, 24]),
  // Chợ cũ: the shops on Market Street's north side, the stalls on the square
  place('nora', 'Tiệm hoa Sunflower Corner', 'Nora', [18, 10, 3, 2], [19, 12], [20, 12]),
  place('theo', 'Xe đẩy của bé Maya', 'Theo', [22, 11, 1, 1], [22, 12], [23, 12]),
  place('frank', 'Sạp truyện tranh cũ', 'Frank', [25, 10, 2, 2], [25, 12], [26, 12]),
  place('poppy', 'Tiệm bánh Twin Ovens', 'Poppy', [28, 10, 2, 2], [28, 12], [29, 12]),
  place('gianna', "Quán Ý Gianna's", 'Gianna', [33, 9, 3, 3], [34, 12], [35, 12]),
  place('hal', 'Hàng cá', 'Hal', [26, 15, 2, 1], [26, 16], [27, 16]),
  place('amira', 'Hàng gia vị', 'Amira', [33, 15, 2, 1], [33, 16], [34, 16]),
  place('jonah', 'Góc hát rong', 'Jonah', [35, 18, 1, 1], [35, 19], [36, 19]),
  // Phố nghệ thuật: Arts Street's north side
  place('bo', "Karaoke Bo's", 'Bo', [17, 34, 3, 2], [18, 36], [19, 36]),
  place('dana', 'Bàn ngoài hiên', 'Dana', [21, 35, 1, 1], [21, 36], [22, 36]),
  place('iris', 'Rạp Lumen', 'Iris', [24, 33, 4, 3], [26, 36], [27, 36]),
  place('wren', 'Quầy vé', 'Wren', [28, 35, 1, 1], [28, 36], [29, 36]),
  place('claire', 'Nhà sách Harbour Press', 'Claire', [33, 34, 3, 2], [34, 36], [35, 36]),
  place('kit', 'Đài Bay FM', 'Kit', [38, 33, 3, 3], [39, 36], [40, 36]),
  // Khu văn phòng: Market Street's east end, and the avenue's
  place('priya', 'Trụ sở Meridian', 'Priya', [45, 7, 6, 5], [47, 12], [48, 12]),
  place('whitlock', 'Sạp báo', 'Mr Whitlock', [52, 11, 1, 1], [52, 12], [53, 12]),
  place('vivian', 'Xưởng thiết kế Loom', 'Vivian', [57, 9, 4, 3], [58, 12], [59, 12]),
  place('hana', 'Quầy thông tin', 'Hana', [62, 11, 1, 1], [62, 12], [63, 12]),
  place('colin', 'Văn phòng FreshWay', 'Colin', [45, 20, 4, 4], [46, 24], [47, 24]),
  place('dev', 'Phòng máy', 'Dev', [50, 22, 2, 2], [50, 24], [51, 24]),
  // Đại học & bệnh viện
  place('osei', 'Bệnh viện Westbay', 'Dr Osei', [57, 18, 7, 6], [60, 24], [61, 24]),
  place('bridget', 'Trạm điều dưỡng', 'Bridget', [64, 23, 1, 1], [64, 24], [65, 24]),
  place('adeyemi', 'Phòng thí nghiệm ngữ âm', 'Prof Adeyemi', [45, 32, 4, 4], [46, 36], [47, 36]),
  place('finch', 'Thư viện', 'Mr Finch', [50, 33, 3, 3], [51, 36], [52, 36]),
  place('yuki', 'Bàn học ngoài sân', 'Yuki', [56, 35, 1, 1], [56, 36], [57, 36]),
  place('nell', 'Nhà thuốc', 'Nell', [59, 34, 2, 2], [59, 36], [60, 36]),
  // Bến cảng: the peninsula
  place('jun', 'Sạp sửa đồ điện tử', 'Jun', [45, 51, 3, 3], [46, 54], [47, 54]),
  place('marcus', 'Sân khấu Bay FM', 'Marcus', [57, 51, 4, 3], [58, 54], [59, 54]),
  place('fay', 'Vòng đu quay', 'Fay', [61, 50, 3, 4], [62, 54], [63, 54]),
  place('odile', 'Bến phà', 'Captain Odile', [45, 62, 5, 4], [47, 66], [48, 66]),
  place('gus', 'Chòi gác cảng', 'Gus', [52, 65, 1, 1], [52, 66], [53, 66]),
  place('mei', 'Sạp há cảo', 'Mei', [57, 65, 2, 1], [57, 66], [58, 66]),
  place('sol', 'Sạp lồng đèn', 'Sol', [60, 65, 2, 1], [60, 66], [61, 66]),
];

// ───────────────────────── fixed things ─────────────────────────

const bench = (x: number, y: number, dir: 'e' | 's' | 'w'): WorldProp => ({ kind: 'bench', tiles: [T(x, y)], dir });

/** The benches (each two seats, each a thing to sit and listen from, as in the town). New ones go at the END: a bench's number is its place in this list. */
const BENCHES: readonly WorldProp[] = [
  bench(3, 21, 'e'), // the terminal plaza
  bench(13, 27, 'w'), // the bus bay
  bench(27, 18, 's'), // the market square
  bench(33, 18, 's'),
  bench(19, 26, 's'), // along the avenue
  bench(34, 26, 's'),
  bench(7, 34, 'e'), // Station Park
  bench(10, 37, 'w'),
  bench(12, 39, 's'), // the seafront
  bench(24, 39, 's'),
  bench(36, 39, 's'),
  bench(32, 35, 's'), // Arts Street, by the bookshop
  bench(49, 18, 's'), // the office park
  bench(59, 28, 's'), // the campus quad
  bench(48, 39, 's'), // the promenade's east end
  bench(60, 39, 's'),
  bench(46, 60, 's'), // the harbour square
  bench(51, 57, 's'),
];

const RAW_PROPS: readonly WorldProp[] = [
  // bus no. 9 waits in the bus bay (drawn when the state's `built` has 'station': the city always passes it)
  { kind: 'bus', tiles: [T(5, 29), T(6, 29)] },
  // the departures board on the plaza, in front of the station
  { kind: 'board', tiles: [T(10, 20)] },
  // Gianna's table on the pavement, beside her wall: Bay FM plays on it
  { kind: 'terrace', tiles: [T(36, 11)] },
  // the market's stalls, and the night market's on the harbour square
  { kind: 'market', tiles: [T(29, 15)], v: 0 },
  { kind: 'market', tiles: [T(36, 15)], v: 1 },
  { kind: 'market', tiles: [T(25, 18)], v: 1 },
  { kind: 'market', tiles: [T(48, 57)], v: 0 },
  { kind: 'market', tiles: [T(50, 59)], v: 1 },
  // planters by the florist's and along the square
  { kind: 'planter', tiles: [T(21, 11)] },
  { kind: 'planter', tiles: [T(17, 11)] },
  { kind: 'planter', tiles: [T(24, 20)] },
  { kind: 'planter', tiles: [T(37, 20)] },
  { kind: 'planter', tiles: [T(23, 35)] },
  { kind: 'planter', tiles: [T(36, 35)] },
  { kind: 'planter', tiles: [T(51, 11)] },
  { kind: 'planter', tiles: [T(56, 23)] },
  // lanterns along the seafront and on the squares
  { kind: 'lantern', tiles: [T(7, 39)] },
  { kind: 'lantern', tiles: [T(18, 39)] },
  { kind: 'lantern', tiles: [T(29, 39)] },
  { kind: 'lantern', tiles: [T(41, 39)] },
  { kind: 'lantern', tiles: [T(2, 26)] },
  { kind: 'lantern', tiles: [T(53, 39)] },
  { kind: 'lantern', tiles: [T(45, 56)] },
  { kind: 'lantern', tiles: [T(53, 61)] },
  // where the streets lead
  { kind: 'signpost', tiles: [T(13, 25)] },
  { kind: 'signpost', tiles: [T(32, 23)] },
  { kind: 'signpost', tiles: [T(44, 39)] },
  ...BENCHES,
];

// ───────────────────────── scenery: the skyline, the seafront ─────────────────────────

const area = (x: number, y: number, w: number, d: number): Tile[] => {
  const out: Tile[] = [];
  for (let j = y; j < y + d; j++) for (let i = x; i < x + w; i++) out.push(T(i, j));
  return out;
};
/** A block of flats or offices on these tiles, `h` storeys, in look `v` (three/scene/props3d.ts buildScenery 'block'). */
const block = (x: number, y: number, w: number, d: number, h: number, v: number): WorldScenery => ({ kind: 'block', tiles: area(x, y, w, d), h, v });

const RAW_SCENERY: readonly WorldScenery[] = [
  // the skyline along the north edge, behind Market Street
  // (owner, 2026-12-10: the far edges rise into towers, 10 storeys and up: three/scene/towers.ts)
  // (owner, 2026-12-11, "nhà cao tầng nhiều nhìn rối quá": a FEW towers as symbols, spaced out like a planned city; the
  // rest of these stay mid-rise, 8 storeys or less)
  // silhouette towers spaced; north edge under Arena stays low (owner: dính nhà tròn)
  block(17, 3, 4, 4, 9, 17),
  block(23, 1, 5, 5, 28, 5), // gherkin blue glass
  block(30, 2, 4, 4, 8, 12),
  block(35, 1, 5, 5, 8, 11), // low under Arena
  block(22, 7, 2, 3, 3, 2),
  block(31, 7, 1, 3, 2, 0),
  block(37, 8, 4, 3, 3, 1),
  // west skyline — same footprints (stretch-safe), glass looks + taller heroes
  block(0, 0, 3, 5, 24, 14), // copper twist (look 2 + sil 3)
  block(0, 6, 2, 5, 7, 1),
  block(0, 13, 3, 5, 20, 9), // blue glass deco — keep ≤3-wide raw (stretch)
  block(5, 0, 4, 2, 6, 2),
  block(10, 0, 3, 4, 22, 47), // flatiron (look 3 + sil 11) — AFK beach wedge
  // office district: tall ones east / south of Arena, not glued to it
  block(45, 1, 4, 5, 12, 8),
  block(50, 0, 3, 3, 12, 6), // mid under east gherkin (spacing ≥10 from towers)
  block(56, 1, 5, 6, 34, 51), // the braced tower: a tapering dark shaft in an X frame (look 3 + sil 12)
  block(62, 1, 4, 7, 14, 18), // sail glass mid (keep ≥10 from east gherkin)
  // the taxi waits at the rank
  { kind: 'taxi', tiles: [T(20, 23), T(21, 23)], dir: 'x' },
  // the seafront: umbrellas on the sand, a jetty and boats on the bay
  // (an umbrella and a palm stood where the harbour's warehouses now back onto the bay: data/city/warehouses.ts)
  { kind: 'umbrella', tiles: [T(10, 42)] },
  { kind: 'umbrella', tiles: [T(16, 43)] },
  { kind: 'umbrella', tiles: [T(23, 42)] },
  { kind: 'umbrella', tiles: [T(34, 43)] },
  { kind: 'jetty', tiles: [], at: T(30, 43), dir: 'y', len: 3 },
  { kind: 'boat', tiles: [], at: { x: 28.4, y: 45.6 }, dir: 'x' },
  { kind: 'boat', tiles: [], at: { x: 33.2, y: 46.2 }, dir: 'y' },
  { kind: 'boat', tiles: [], at: { x: 24.5, y: 52.5 }, dir: 'x' },
  { kind: 'boat', tiles: [], at: { x: 31.5, y: 60.5 }, dir: 'y' },
  { kind: 'duck', tiles: [], at: { x: 20.5, y: 45.2 } },
  { kind: 'duck', tiles: [], at: { x: 33.5, y: 55.5 } },
  { kind: 'hedge', tiles: [T(16, 28), T(17, 28), T(18, 28)], dir: 'x' },
  { kind: 'hedge', tiles: [T(38, 28), T(39, 28), T(40, 28)], dir: 'x' },
  { kind: 'hedge', tiles: [T(56, 26), T(57, 26), T(58, 26)], dir: 'x' },
  { kind: 'hedge', tiles: [T(61, 26), T(62, 26), T(63, 26)], dir: 'x' },
];

// ───────────────────────── things to use ─────────────────────────

/** Where the player stands in front of a bench (where a resident steps off it: the seats' `from`). */
const benchFront = (p: WorldProp): Tile => {
  const at = p.tiles[0];
  return p.dir === 'e' ? T(at.x + 1, at.y) : p.dir === 'w' ? T(at.x - 1, at.y) : T(at.x, at.y + 1);
};

/** The city's things: the bus back to the town, Gianna's radio, every bench. */
const RAW_THINGS: Readonly<Record<ThingId, ActivitySpot>> = (() => {
  const out: Record<ThingId, ActivitySpot> = {};
  BENCHES.forEach((p, n) => {
    const at = p.tiles[0];
    out[`thing:bench-${n}`] = { stand: benchFront(p), look: { x: at.x + 0.5, y: at.y + 0.5 }, box: { x: at.x + 0.5, y: at.y + 0.5, w: 0.85, d: 0.85, h: 0.6 } };
  });
  out['thing:radio'] = { stand: T(36, 12), look: { x: 36.5, y: 11.5 }, box: { x: 36.5, y: 11.5, w: 0.9, d: 0.9, h: 1.0 } };
  out['thing:bus'] = { stand: T(5, 28), look: { x: 6, y: 29.5 }, box: { x: 6, y: 29.5, w: 1.9, d: 0.8, h: 1.3 } };
  // the learner's hideout behind Gus's hut (data/city/hideout.ts, in the stretched map's coordinates: its lot 69–71 ×
  // 86–87, the door's tile 70, 88; here before the stretch, cityWorld.test checks they agree)
  out['thing:hideout'] = { stand: T(51, 64), look: { x: 51.5, y: 63.5 }, box: { x: 51.5, y: 63, w: 2.9, d: 1.9, h: 1.4 } };
  return out;
})();

// ───────────────────────── everyday life ─────────────────────────

const SE = 0;
const SW = 2;
const NW = 4;
const NE = 6;

const SEATS: readonly Seat[] = BENCHES.flatMap((p): Seat[] => {
  const at = p.tiles[0];
  const from = benchFront(p);
  if (p.dir === 'e') return [0.33, 0.67].map((k) => ({ x: at.x + 0.5, y: at.y + k, oct: SE, from }));
  if (p.dir === 'w') return [0.33, 0.67].map((k) => ({ x: at.x + 0.5, y: at.y + k, oct: NW, from }));
  return [0.33, 0.67].map((k) => ({ x: at.x + k, y: at.y + 0.5, oct: SW, from }));
});

const RAW_LIFE: WorldLife = {
  seats: SEATS,
  chats: [
    [T(7, 22), T(8, 21)],
    [T(28, 18), T(29, 17)],
    [T(36, 37), T(37, 36)],
    [T(20, 41), T(21, 40)],
    [T(39, 13), T(40, 12)],
    [T(22, 25), T(23, 24)],
    [T(58, 30), T(59, 29)],
    [T(46, 58), T(47, 57)],
    [T(50, 13), T(51, 12)],
    [T(62, 37), T(63, 36)],
  ],
  tend: [
    { at: T(21, 12), oct: NE },
    { at: T(17, 12), oct: NE },
  ],
  fish: [],
  read: [{ at: T(10, 21), oct: NE }],
  shop: [
    { at: T(29, 16), oct: NE },
    { at: T(36, 16), oct: NE },
    { at: T(25, 19), oct: NE },
    { at: T(48, 58), oct: NE },
    { at: T(50, 60), oct: NE },
  ],
  jog: [T(8, 32), T(8, 39), T(20, 40), T(31, 40), T(31, 26), T(14, 25)],
  ends: [T(0, 24), T(14, 0), T(42, 0), T(54, 0)],
  via: [T(30, 18), T(8, 22), T(27, 37), T(20, 40), T(22, 13), T(36, 24), T(55, 30), T(49, 25), T(54, 60), T(60, 40)],
  // nobody lodges in the city (every place stands); the type wants a door and a yard all the same
  inn: { door: T(7, 19), yard: [T(6, 21), T(9, 22)] },
};

// ───────────────────────── what the town's "decorations" are here ─────────────────────────

const solid = (x: number, y: number, dir?: DecorSpot['dir']): DecorSpot => (dir ? { x, y, solid: true, dir } : { x, y, solid: true });
const lamp = (x: number, y: number, side: 'right' | 'left'): DecorSpot => (side === 'left' ? { x, y, solid: true, flip: true } : { x, y, solid: true });
const loose = (x: number, y: number): DecorSpot => ({ x, y, solid: false });

/**
 * The town's decorations are bought; the city's are simply there (CITY_DECOR_ON is what the page passes as bought):
 * street lamps along every street, flower beds, the fountain of the market square, strings of lights over it, flags.
 */
const RAW_DECORATIONS: Readonly<Record<DecorationId, readonly DecorSpot[]>> = {
  lamps1: [
    lamp(16, 23, 'right'), lamp(24, 23, 'right'), lamp(33, 23, 'right'), lamp(41, 23, 'right'), lamp(2, 23, 'right'), lamp(12, 31, 'left'),
    lamp(49, 23, 'right'), lamp(56, 22, 'right'), lamp(44, 53, 'right'), lamp(56, 53, 'right'), lamp(51, 65, 'right'), lamp(63, 65, 'right'),
  ],
  lamps2: [
    lamp(16, 11, 'right'), lamp(24, 11, 'right'), lamp(32, 11, 'right'), lamp(41, 11, 'right'), lamp(16, 35, 'right'), lamp(29, 35, 'left'), lamp(37, 35, 'right'), lamp(13, 16, 'left'),
    lamp(13, 33, 'left'), lamp(41, 30, 'left'), lamp(53, 11, 'right'), lamp(61, 11, 'right'), lamp(49, 35, 'right'), lamp(58, 35, 'right'), lamp(65, 35, 'right'),
  ],
  flowers: [solid(23, 20), solid(38, 20), solid(16, 26), solid(41, 26), solid(6, 32), solid(53, 15), solid(64, 27), solid(41, 57)],
  benches: [],
  blossom: [solid(26, 20), solid(34, 20), solid(10, 35), solid(4, 36), solid(22, 30), solid(38, 30), solid(50, 28), solid(60, 33), solid(64, 59)],
  lights: [solid(26, 14), solid(37, 19), solid(44, 56), solid(53, 60)],
  lilies: [],
  stall: [solid(32, 15)],
  fountain: [solid(30, 17)],
  balloons: [loose(27.4, 36.5), loose(19.6, 12.5), loose(63.5, 54.6)],
  flags: [solid(3, 19), solid(13, 30), solid(23, 33), solid(37, 13), solid(56, 32), solid(44, 62)],
  cat: [loose(34.5, 17.5)],
};

/** What stands in the city of the decorations: all of it, always. */
export const CITY_DECOR_ON: readonly DecorationId[] = ['lamps1', 'lamps2', 'flowers', 'blossom', 'lights', 'stall', 'fountain', 'balloons', 'flags', 'cat'];

/** The six districts and the seafront: the map's labels, and "đang ở …" on a person's card. */
const RAW_DISTRICTS: readonly WorldDistrict[] = [
  { id: 'w-station', name: 'Ga & bến xe', x: 0, y: 0, w: 14, d: 31, arrive: T(6, 27) },
  { id: 'w-market', name: 'Chợ cũ', x: 14, y: 0, w: 30, d: 24, arrive: T(30, 20) },
  { id: 'w-arts', name: 'Phố nghệ thuật', x: 14, y: 26, w: 30, d: 14, arrive: T(27, 37) },
  { id: 'w-office', name: 'Khu văn phòng', x: 44, y: 0, w: 24, d: 24, arrive: T(49, 13) },
  { id: 'w-campus', name: 'Đại học & bệnh viện', x: 44, y: 24, w: 24, d: 16, arrive: T(58, 30) },
  { id: 'w-harbour', name: 'Bến cảng', x: 38, y: 44, w: 32, d: 26, arrive: T(48, 58) },
  { id: 'w-bay', name: 'Bờ vịnh', x: 0, y: 31, w: 38, d: 13, arrive: T(20, 40) },
];

/** Where the bus puts the player down. */
const RAW_ARRIVE: Tile = T(6, 27);

const RAW_WORLD: TownWorld = {
  size: RAW_SIZE,
  rows: RAW_ROWS,
  places: RAW_PLACES,
  props: RAW_PROPS,
  decorations: RAW_DECORATIONS,
  // the town's own activities (the pier, the farm…) have no spot here: only the things
  activities: RAW_THINGS as TownWorld['activities'],
  life: RAW_LIFE,
  scenery: RAW_SCENERY,
  districts: RAW_DISTRICTS,
  coast: true,
  // the roads out (owner, 2026-11-25: "bị bao quanh bởi núi và biển, đường đâu mà xe bus chạy"): Station Avenue runs on
  // west through a cutting in the range (the way to the town: the no. 9's road), Station Road, Bay Road and College
  // Road north
  range: { north: [15, 43, 55], west: [25], falls: false, roads: true, city: { north: 0, west: 0 } },
  plaza: { x: 30.5, y: 17.5, r: 3.4 },
  // a city: asphalt streets with road markings (three/scene/terrain.ts)
  roads: 'asphalt',
  start: RAW_ARRIVE,
};

/**
 * Where a town resident who is up in the city stands about (by their place id in the town), and the door they step
 * out of sight through: near whoever they came to see (docs/city.md §4).
 */
const RAW_VISIT_SPOTS: Readonly<Record<string, { spot: Tile; door: Tile }>> = {
  station: { spot: T(8, 28), door: T(7, 19) }, // Sam, by the no. 9
  office: { spot: T(6, 22), door: T(7, 19) }, // Sarah, off the train to head office
  home: { spot: T(12, 21), door: T(11, 19) }, // Grace, by the lost property office
  park: { spot: T(12, 29), door: T(7, 19) }, // Lily, a coffee from Tess's cart before work
  clinic: { spot: T(19, 25), door: T(17, 24) }, // Kim, at the taxi rank
  square: { spot: T(20, 13), door: T(19, 12) }, // Leo, at his sister's
  shop: { spot: T(26, 13), door: T(25, 12) }, // Ben, at his dad's stall
  cafe: { spot: T(35, 14), door: T(34, 12) }, // Emma, at the market
  friend: { spot: T(19, 37), door: T(18, 36) }, // Mia, outside Bo's
  cinema: { spot: T(27, 37), door: T(26, 36) }, // Zoe, at the Lumen
  phone: { spot: T(29, 37), door: T(26, 36) }, // Max, at the ticket booth
  school: { spot: T(35, 37), door: T(34, 36) }, // Daniel, at the bookshop
  board: { spot: T(40, 37), door: T(39, 36) }, // Tom, at Bay FM
};

// ───────────────────────── stretched: a city, not a village ─────────────────────────

/**
 * Where the first layout is stretched (data/stretchWorld.ts; owner, 2026-11-26: "thành phố quái gì mà bé như lỗ mũi
 * vậy? mật độ dân số quá đông không hợp lí"): land put in between the blocks, every house the same size, streets
 * running on. 72 × 72 becomes 96 × 96 (1.78 × the ground for the same people).
 */
export const CITY_CUTS_X: readonly Cut[] = [
  { at: 2, by: 4 }, // west of the station
  { at: 16, by: 6 }, // between Station Road and the market
  { at: 41, by: 5 }, // the market's east end
  { at: 44, by: 4 }, // the office park's west side
  { at: 64, by: 5 }, // East Road's side
];
export const CITY_CUTS_Y: readonly Cut[] = [
  { at: 4, by: 3 }, // the skyline behind Market Street
  { at: 14, by: 3 }, // the market square
  { at: 32, by: 7 }, // between the avenue and Arts Street
  { at: 39, by: 4 }, // between Arts Street and the promenade
  { at: 46, by: 4 }, // the bay, the peninsula
  { at: 50, by: 3 }, // the peninsula
];

const mapX = axisMap(CITY_CUTS_X);
const mapY = axisMap(CITY_CUTS_Y);
const STRETCHED = stretchWorld(RAW_WORLD, CITY_CUTS_X, CITY_CUTS_Y);

/** A deterministic 0 … 1 for a tile (no randomness at load: the same city every time). */
function tileHash(x: number, y: number, seed: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth noise over tiles (a value noise on a grid of `cell` tiles): where the city's parks lie. */
function tileNoise(x: number, y: number, cell: number, seed: number): number {
  const gx = x / cell;
  const gy = y / cell;
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const fx = gx - x0;
  const fy = gy - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = tileHash(x0, y0, seed) * (1 - sx) + tileHash(x0 + 1, y0, seed) * sx;
  const b = tileHash(x0, y0 + 1, seed) * (1 - sx) + tileHash(x0 + 1, y0 + 1, seed) * sx;
  return a * (1 - sy) + b * sy;
}

/** The open ground the city keeps as parks (owner, 2026-12-10: AFK City's parks full of trees): no flats here, trees instead. */
const isPark = (x: number, y: number): boolean => tileNoise(x, y, 9, 11) > 0.72;

/**
 * How many storeys a block may have by how close it stands to a street on its north or west side (owner, 2026-12-11:
 * "thưa, nhỏ": the city packed block to block, but the viewer looks from the south-east: a tall block right on a
 * street's south side, or east of a street running north–south, would hide that street). 1 tile off the street: 3
 * storeys, then 1.5 more for every tile of depth, no limit from 14 tiles.
 */
export function storeyCap(distToStreet: number): number {
  return distToStreet >= 14 ? 99 : 3 + Math.floor((distToStreet - 1) * 1.5);
}

/** The footprints a block may have, big ones first. Min 3×3 — 2-wide rows read as "nhà tăm que" / glued carpet from cinema (owner 2026-12-11). */
const FOOTPRINTS: readonly (readonly [number, number])[] = [
  [5, 4], [4, 4], [4, 3], [5, 3], [3, 4], [3, 3], [5, 5], [4, 5],
];

/**
 * What the density pass keeps open: `hold` the tiles of things that stand (a bin, a quay's lane), `ring` the points
 * where somebody stands (a door, a seat, a vehicle), which keep the tile round them open too.
 */
export interface FillerKeep {
  hold: readonly Tile[];
  ring: readonly Tile[];
}

/**
 * Westbay packed with city (owner, 2026-12-10, next to AFK City, then 2026-12-11: "thưa, nhỏ"): every bare tile that
 * nobody needs gets a block of flats, shops or offices, edge to edge along the streets with no grass between them (the
 * old pass kept a tile of lawn round every block and round every street: a village between the towers). Kept open: the
 * tiles things and people stand on (a place and its door and spot, a prop, a seat and its front, a walk's points), the
 * parks (trees on them instead) and a walk everywhere: a block is put down only when everybody who stands somewhere
 * can still be reached from the bus, checked on the grid as each block goes in. Deterministic.
 */
function fillers(w: TownWorld, keepOpen: FillerKeep): { blocks: WorldScenery[]; trees: [number, number, string][] } {
  const S = w.size;
  const key = (x: number, y: number) => y * S + x;
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < S && y < S;
  // keep: somebody or something stands here (no building on it); obstacle: nobody walks through it
  const keep = new Uint8Array(S * S);
  const obstacle = new Uint8Array(S * S);
  const stand: Tile[] = [];
  const hold = (x: number, y: number, solid = true) => {
    if (!inside(x, y)) return;
    keep[key(x, y)] = 1;
    if (solid) obstacle[key(x, y)] = 1;
  };
  // the points somebody stands at: kept open with the tile round them, and they must stay reachable
  const ring = (x: number, y: number) => {
    stand.push(T(x, y));
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) hold(x + i, y + j, false);
  };
  for (const p of [...w.places, ...(w.guests ?? [])]) {
    for (let y = p.y; y < p.y + Math.max(1, p.d); y++) for (let x = p.x; x < p.x + Math.max(1, p.w); x++) hold(x, y);
    ring(p.door.x, p.door.y);
    ring(p.spot.x, p.spot.y);
  }
  for (const v of Object.values(RAW_VISIT_SPOTS)) {
    ring(mapX(v.spot.x), mapY(v.spot.y));
    ring(mapX(v.door.x), mapY(v.door.y));
  }
  for (const p of w.props) for (const t of p.tiles) hold(t.x, t.y);
  for (const t of keepOpen.hold) hold(t.x, t.y, false);
  for (const t of keepOpen.ring) ring(t.x, t.y);
  for (const s of w.scenery ?? []) {
    for (const t of s.tiles) hold(t.x, t.y);
    if (s.at) hold(Math.floor(s.at.x), Math.floor(s.at.y));
  }
  for (const list of Object.values(w.decorations)) for (const d of list) hold(Math.floor(d.x), Math.floor(d.y), !!d.solid);
  for (const a of Object.values(w.activities ?? {})) ring(a.stand.x, a.stand.y);
  const L = w.life;
  if (L) {
    for (const s of L.seats) ring(s.from.x, s.from.y);
    for (const c of L.chats) for (const t of c) ring(t.x, t.y);
    for (const s of [...L.tend, ...L.fish, ...L.read, ...L.shop]) ring(s.at.x, s.at.y);
    for (const t of [...L.jog, ...L.ends, ...L.via, L.inn.door, ...L.inn.yard]) ring(t.x, t.y);
  }
  for (const d of w.districts ?? []) ring(d.arrive.x, d.arrive.y);
  ring(w.start.x, w.start.y);
  // what is there already: water and trees are walls to a walker
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if ('~Tt'.includes(w.rows[y][x])) obstacle[key(x, y)] = 1;

  const building = new Uint8Array(S * S);
  const free = (x: number, y: number) => inside(x, y) && !obstacle[key(x, y)] && !building[key(x, y)];
  // from the bus: how many of the standing points can be reached on the grid now
  const reach = (into?: Uint8Array): number => {
    const seen = into ?? new Uint8Array(S * S);
    const q: number[] = [];
    const s0 = key(w.start.x, w.start.y);
    seen[s0] = 1;
    q.push(s0);
    for (let i = 0; i < q.length; i++) {
      const c = q[i];
      const x = c % S;
      const y = (c - x) / S;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nx = x + dx;
        const ny = y + dy;
        if (!free(nx, ny) || seen[key(nx, ny)]) continue;
        seen[key(nx, ny)] = 1;
        q.push(key(nx, ny));
      }
    }
    let n = 0;
    for (const t of stand) if (seen[key(t.x, t.y)]) n++;
    return n;
  };
  // (the tiles of the walkable ground the bus is on: a stretch of ground cut off from it already is nobody's concern)
  const main = new Uint8Array(S * S);
  const reachable = reach(main);
  const stamp = new Int32Array(S * S);
  let stampNow = 0;
  const queue = new Int32Array(S * S);
  const standAt = new Uint8Array(S * S);
  for (const t of stand) standAt[key(t.x, t.y)] = 1;
  /** A flood of at most `cap` tiles from some tiles: whether it touched every tile of `want`, ran out of ground, met somebody's standing point. */
  const flood = (from: readonly number[], want: ReadonlySet<number>, cap: number): { joined: boolean; ended: boolean; meets: boolean } => {
    stampNow++;
    let qn = 0;
    let meets = false;
    let left = want.size;
    for (const c of from) {
      if (stamp[c] === stampNow) continue;
      stamp[c] = stampNow;
      queue[qn++] = c;
      if (standAt[c]) meets = true;
      if (want.has(c)) left--;
    }
    if (want.size > 0 && left <= 0) return { joined: true, ended: false, meets };
    for (let h = 0; h < qn; h++) {
      if (qn > cap) return { joined: false, ended: false, meets };
      const c = queue[h];
      const x = c % S;
      const y = (c - x) / S;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nx = x + dx;
        const ny = y + dy;
        if (!free(nx, ny)) continue;
        const k = key(nx, ny);
        if (stamp[k] === stampNow) continue;
        stamp[k] = stampNow;
        queue[qn++] = k;
        if (standAt[k]) meets = true;
        if (want.has(k) && --left <= 0) return { joined: true, ended: false, meets };
      }
    }
    return { joined: false, ended: true, meets };
  };
  /**
   * Putting a rectangle down shuts nothing off. The walkable tiles round it fall into stretches (arcs); when a short
   * flood from one joins them all without crossing the rectangle (it nearly always does) nothing is cut off. Else
   * the ground it would shut in is looked at: a small pocket with nobody's standing point in it is no loss, anything
   * else the whole grid decides.
   */
  const safe = (x0: number, y0: number, bw: number, bd: number, mark: Uint8Array): boolean => {
    const cells: number[] = [];
    for (let x = x0 - 1; x <= x0 + bw; x++) cells.push(inside(x, y0 - 1) ? key(x, y0 - 1) : -1);
    for (let y = y0; y <= y0 + bd; y++) cells.push(inside(x0 + bw, y) ? key(x0 + bw, y) : -1);
    for (let x = x0 + bw - 1; x >= x0 - 1; x--) cells.push(inside(x, y0 + bd) ? key(x, y0 + bd) : -1);
    for (let y = y0 + bd - 1; y >= y0; y--) cells.push(inside(x0 - 1, y) ? key(x0 - 1, y) : -1);
    const open = cells.map((c) => c >= 0 && main[c] === 1 && !obstacle[c] && !building[c]);
    const arcOf: number[] = new Array(cells.length).fill(-1);
    let arcs = 0;
    for (let i = 0; i < cells.length; i++) {
      if (!open[i]) continue;
      const prev = (i + cells.length - 1) % cells.length;
      arcOf[i] = open[prev] ? arcOf[prev] : arcs++;
    }
    // (a cyclic arc that starts before index 0 got a second number: it is the same stretch as the last one)
    if (open[0] && open[cells.length - 1] && arcOf[0] !== arcOf[cells.length - 1]) {
      const from = arcOf[0];
      const to = arcOf[cells.length - 1];
      for (let i = 0; i < cells.length; i++) if (arcOf[i] === from) arcOf[i] = to;
      arcs--;
    }
    if (arcs <= 1) return true;
    for (let j = 0; j < bd; j++) for (let i = 0; i < bw; i++) mark[key(x0 + i, y0 + j)] = 1;
    const ids = [...new Set(arcOf.filter((a) => a >= 0))];
    const cellsOf = (id: number) => cells.filter((_, i) => arcOf[i] === id);
    const first = flood(cellsOf(ids[0]), new Set(cells.filter((_, i) => open[i] && arcOf[i] !== ids[0])), 700);
    let ok = first.joined;
    if (!ok) {
      // each stretch's own ground: harmless when every one is a small pocket nobody stands in … but one (the rest hang off it)
      let big = 0;
      let harmless = true;
      for (const id of ids) {
        const f = flood(cellsOf(id), new Set(), 500);
        if (!f.ended) big++;
        else if (f.meets) harmless = false;
      }
      ok = (harmless && big <= 1) || reach() >= reachable;
    }
    for (let j = 0; j < bd; j++) for (let i = 0; i < bw; i++) mark[key(x0 + i, y0 + j)] = 0;
    return ok;
  };
  const park = new Uint8Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) park[key(x, y)] = isPark(x, y) ? 1 : 0;
  const bare = (x: number, y: number): boolean => inside(x, y) && w.rows[y][x] === '.' && !keep[key(x, y)] && !building[key(x, y)];
  // how far to the street on the north (y − 1, y − 2 …) and on the west (x − 1 …): a street, a square, the sea, a beach
  const isStreet = (ch: string) => ch === '=' || ch === 'o' || ch === '~' || ch === ':';
  const toStreet = (x: number, y: number, dx: number, dy: number): number => {
    for (let k = 1; k <= 14; k++) {
      const nx = x + dx * k;
      const ny = y + dy * k;
      if (!inside(nx, ny)) return 99;
      if (isStreet(w.rows[ny][nx])) return k;
    }
    return 99;
  };
  const out: WorldScenery[] = [];
  let n = 0;
  // the towers already standing (hand-placed, 18 storeys and up): a new landmark keeps its distance from every one
  const towerSites: [number, number][] = [];
  for (const sc of w.scenery ?? []) if (sc.kind === 'block' && (sc.h ?? 0) >= 18) towerSites.push([sc.tiles[0].x, sc.tiles[0].y]);
  const gapOk = (x0: number, y0: number, bw: number, bd: number): boolean => {
    // two tiles of open ground round every filler — one-tile lanes vanished at cinema ("nhà dính chùm", owner 2026-12-11)
    for (let j = -2; j <= bd + 1; j++) for (let i = -2; i <= bw + 1; i++) {
      if (i >= 0 && j >= 0 && i < bw && j < bd) continue;
      if (inside(x0 + i, y0 + j) && building[key(x0 + i, y0 + j)]) return false;
    }
    return true;
  };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      if (!bare(x, y) || park[key(x, y)]) continue;
      // skip: leave park/lawn breathing room, but not half the island empty (owner 2026-12-11 "xấu" = brown voids)
      if (tileHash(x, y, 41) < (y < 16 || x < 14 ? 0.16 : y < 33 || x < 26 ? 0.26 : 0.36)) continue;
      // one of the bigger footprints at random first (the city is not all one size), then whatever still fits
      const first = Math.floor(tileHash(x, y, 31) * 7);
      const order = [...FOOTPRINTS.slice(first), ...FOOTPRINTS.slice(0, first)];
      const size = order.find(([bw, bd]) => {
        for (let j = 0; j < bd; j++) for (let i = 0; i < bw; i++) if (!bare(x + i, y + j) || park[key(x + i, y + j)]) return false;
        return gapOk(x, y, bw, bd) && safe(x, y, bw, bd, building);
      });
      if (!size) continue;
      const [bw, bd] = size;
      // (owner, 2026-12-10: AFK City's downtown is a crowd of towers: the north and west edges rise into landmarks, the
      // ring inside them into mid-rise, only the heart of the city stays low; and by the street's distance: storeyCap)
      let near = 99;
      for (let i = 0; i < bw; i++) near = Math.min(near, toStreet(x + i, y, 0, -1));
      for (let j = 0; j < bd; j++) near = Math.min(near, toStreet(x, y + j, -1, 0));
      const r1 = tileHash(x, y, 21);
      const r2 = tileHash(x, y, 22);
      const r3 = tileHash(x, y, 23);
      let h: number;
      let v: number;
      if (y < 16 || x < 14) {
        // downtown: more mid-rise + a few silhouette towers (AFK core; still spaced, lane between blocks)
        const spaced = towerSites.every(([tx, ty]) => Math.max(Math.abs(tx - x), Math.abs(ty - y)) >= 11);
        // towers need a real footprint (≥ 3×3): skinny tall = "nhà tăm que"
        if (spaced && bw * bd >= 9 && r2 < 0.32 && towerSites.length < 8) {
          h = 18 + Math.floor(r1 * 14);
          // bias glass curtain looks (0–2) + landmark silhouette (v = look + 4×sil)
          v = Math.floor(r3 * 3) + 4 * (1 + Math.floor(r1 * 7));
          towerSites.push([x, y]);
        } else {
          h = x >= 32 && y < 18 ? 7 + Math.floor(r1 * 6) : 3 + Math.floor(r1 * 4);
          v = n % 4;
        }
      } else if (y < 33 || x < 26) {
        if (r2 < 0.18 && bw * bd >= 9 && towerSites.every(([tx, ty]) => Math.max(Math.abs(tx - x), Math.abs(ty - y)) >= 12) && towerSites.length < 8) {
          h = 16 + Math.floor(r1 * 10);
          v = Math.floor(r3 * 3) + 4 * (1 + Math.floor(r1 * 7));
          towerSites.push([x, y]);
        } else {
          h = 3 + Math.floor(r1 * 4);
          v = (n + Math.floor(r2 * 4)) % 4;
        }
      } else {
        h = 2 + (n % 3);
        v = n % 4;
      }
      h = Math.max(2, Math.min(h, storeyCap(near)));
      // mid-rise only: squat massing (towers keep their height; they already need ≥ 3×3)
      if (h < 16) h = Math.min(h, Math.max(bw, bd) * 2.2);
      out.push(block(x, y, bw, bd, h, v));
      for (let j = 0; j < bd; j++) for (let i = 0; i < bw; i++) building[key(x + i, y + j)] = 1;
      n++;
    }
  }
  // the parks: trees on the open ground left (a tree is a wall to a walker too: the same test), most of them round,
  // some pines, a few trees to the tile, the denser the deeper in the park
  const trees: [number, number, string][] = [];
  // the open lots: a car park by the street here and there (two cars in a row, 3 tiles from the next), the rest of the
  // open ground planted with small trees, thicker the nearer a building (a green lane round every block)
  const lots: WorldScenery[] = [];
  const nearStreet = (x: number, y: number): 'x' | 'y' | null => {
    if (isStreet(w.rows[y]?.[x - 1] ?? ' ') || isStreet(w.rows[y]?.[x + 1] ?? ' ')) return 'y';
    if (isStreet(w.rows[y - 1]?.[x] ?? ' ') || isStreet(w.rows[y + 1]?.[x] ?? ' ')) return 'x';
    return null;
  };
  const lotTaken = new Set<number>();
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      if (!bare(x, y) || park[key(x, y)] || lotTaken.has(key(x, y))) continue;
      const side = nearStreet(x, y);
      // fewer deco parked cars — they look stealable but aren't (owner 2026-12-11 "sao không trộm xe được?")
      if (!side || tileHash(x, y, 51) > 0.22) continue;
      // two tiles along the street
      const [x2, y2] = side === 'x' ? [x + 1, y] : [x, y + 1];
      if (!bare(x2, y2) || park[key(x2, y2)] || lotTaken.has(key(x2, y2)) || nearStreet(x2, y2) !== side) continue;
      let apart = true;
      for (let j = -3; j <= 3 && apart; j++) for (let i = -3; i <= 3; i++) if (lotTaken.has(key(Math.max(0, Math.min(S - 1, x + i)), Math.max(0, Math.min(S - 1, y + j))))) apart = false;
      if (!apart || !safe(x, y, side === 'x' ? 2 : 1, side === 'x' ? 1 : 2, obstacle)) continue;
      lotTaken.add(key(x, y));
      lotTaken.add(key(x2, y2));
      building[key(x, y)] = 1;
      building[key(x2, y2)] = 1;
      lots.push({ kind: 'parked', tiles: [T(x, y), T(x2, y2)], dir: side, v: Math.floor(tileHash(x, y, 52) * 6) });
    }
  }
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      if (!bare(x, y) || park[key(x, y)] || tileHash(x, y, 61) > 0.7) continue;
      if (!safe(x, y, 1, 1, obstacle)) continue;
      obstacle[key(x, y)] = 1;
      trees.push([x, y, tileHash(x, y, 62) < 0.65 ? 'T' : 't']);
    }
  }
  // parks: denser rim canopy (AFK lush — owner 2026-12-11), lawn still open in the middle
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      if (!bare(x, y) || !park[key(x, y)]) continue;
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= S || ny >= S || park[key(nx, ny)]) n++;
        }
      }
      const edge = n < 8;
      if (tileHash(x, y, 5) > (edge ? 0.88 : 0.1)) continue;
      if (!safe(x, y, 1, 1, obstacle)) continue;
      obstacle[key(x, y)] = 1;
      const k = tileHash(x, y, 6);
      trees.push([x, y, edge ? (k < 0.7 ? 'T' : 't') : k < 0.45 ? 'T' : 't']);
    }
  }
  return { blocks: [...out, ...lots], trees };
}

/** The harbour's warehouses on the bay (data/city/warehouses.ts, docs/town.md §32), in the stretched map's coordinates. */
const WITH_WAREHOUSES: TownWorld = { ...STRETCHED, scenery: [...(STRETCHED.scenery ?? []), ...warehouseScenery()] };

// (what is put in later, the street furniture and the vehicles, keeps its tiles clear of the parks' trees too)
const CITY_VEHICLES: NonNullable<TownWorld['vehicles']> = [
  // stretched coords (data/vehicles.test.ts). Owner 2026-12-11: "sao không trộm xe được?" — only these are rideable;
  // scenery `parked` lots are deco. Keepers → mượn/thuê + "Lấy luôn"; no keeper → hire dock (rent only).
  // distinct looks (vehicles3d CAR_STYLES): sedan / SUV / van / pickup… — owner 2026-12-11 "xe nào cũng giống"
  { kind: 'car', at: T(30, 31), heading: 0, keeper: 'rico', v: 1 },
  { kind: 'car', at: T(69, 80), heading: 0, keeper: 'rico', v: 3 },
  { kind: 'car', at: T(22, 42), heading: Math.PI / 2, keeper: 'sol', v: 2 },
  { kind: 'car', at: T(52, 42), heading: 0, keeper: 'jun', v: 5 },
  { kind: 'car', at: T(12, 38), heading: Math.PI, keeper: 'gus', v: 6 },
  { kind: 'car', at: T(40, 28), heading: 0, keeper: 'frank', v: 4 },
  { kind: 'scooter', at: T(47, 19), heading: 0 },
  { kind: 'scooter', at: T(34, 50), heading: 0 },
  { kind: 'scooter', at: T(28, 40), heading: Math.PI / 2 },
  { kind: 'bike', at: T(18, 32), heading: Math.PI / 2, keeper: 'pete' },
];
const HIDEOUT_TILES = area(HIDEOUT_LOT.x, HIDEOUT_LOT.y, HIDEOUT_LOT.w, HIDEOUT_LOT.d);
const FILL = fillers(WITH_WAREHOUSES, { hold: [...quayLane(), ...HIDEOUT_TILES, ...CITY_FURNITURE.map((f) => T(Math.floor(f.x), Math.floor(f.y)))], ring: CITY_VEHICLES.map((v) => T(Math.floor(v.at.x), Math.floor(v.at.y))) });
/** The map's rows with the parks' trees planted. */
const PLANTED_ROWS: readonly string[] = (() => {
  const g = WITH_WAREHOUSES.rows.map((r) => r.split(''));
  for (const [x, y, ch] of FILL.trees) if (g[y][x] === '.') g[y][x] = ch;
  return g.map((r) => r.join(''));
})();

/** The four main streets that get street trees and lamp rows (owner's brief, 2026-12-11): Station Avenue, Market Street, Arts Street, College Road. */
export const CITY_AVENUES: readonly Avenue[] = [
  { id: 'station-avenue', axis: 'x', at: mapY(24), from: 0, to: mapX(67) },
  { id: 'market-street', axis: 'x', at: mapY(12), from: mapX(14), to: mapX(67) },
  { id: 'arts-street', axis: 'x', at: mapY(36), from: mapX(14), to: mapX(67) },
  { id: 'college-road', axis: 'y', at: mapX(54), from: 0, to: mapY(67) },
  // (2026-12-11, "cảnh vật xe cộ thì lại không sửa": the other car streets get their trees and lamps too)
  { id: 'station-road', axis: 'y', at: mapX(14), from: 0, to: mapY(41) },
  { id: 'bay-road', axis: 'y', at: mapX(42), from: 0, to: mapY(67) },
  { id: 'east-road', axis: 'y', at: mapX(66), from: mapY(12), to: mapY(67) },
  { id: 'quay-street', axis: 'x', at: mapY(54), from: mapX(38), to: mapX(67) },
];

/** How far along each far side (x along the north edge, y down the west edge) the land runs before sand and sea: the far city and its ground stop there (three/scene/range.ts city). */
const landReach = (tiles: string[]): number => {
  let end = 0;
  tiles.forEach((c, i) => {
    if (c !== '~' && c !== ':') end = i + 1;
  });
  return end;
};
const CITY_RANGE = {
  ...RAW_WORLD.range!,
  north: WITH_WAREHOUSES.range!.north,
  west: WITH_WAREHOUSES.range!.west,
  city: { north: landReach(PLANTED_ROWS[0].split('')), west: landReach(PLANTED_ROWS.map((r) => r[0])) },
  // the railway out west, along the street between two rows of the far city's blocks (scene/rail.ts)
  rail: 48,
};

// Parked kerb lots → real rideable cars (same model was deco-only: owner 2026-12-11 stood next to one, "sao không trộm")
const LOT_KEEPERS = ['sol', 'jun', 'gus', 'frank', 'mei', 'rico', 'nora', 'hal', 'kit', 'dana', 'colin', 'dev', 'fay', 'odile'] as const;
const LOT_VEHICLES: NonNullable<TownWorld['vehicles']> = FILL.blocks
  .filter((s): s is WorldScenery & { kind: 'parked' } => s.kind === 'parked' && !!s.tiles[0])
  .map((s, i) => {
    const a = s.tiles[0];
    const b = s.tiles[1] ?? a;
    // spread silhouettes + colours across the kerb (s.v was 0…5 only → twin cars)
    const look = ((s.v ?? 0) + i * 3 + Math.floor(a.x * 1.7 + a.y * 2.3)) % 96;
    // one kerb car in six is a supercar, in one of its colours (owner, 2026-12-12: "toàn mấy xe nhìn chán òm")
    const sporty = i % 6 === 4;
    return {
      kind: sporty ? ('sportscar' as const) : ('car' as const),
      at: T(Math.min(a.x, b.x), Math.min(a.y, b.y)),
      heading: s.dir === 'y' ? Math.PI / 2 : 0,
      keeper: LOT_KEEPERS[i % LOT_KEEPERS.length],
      v: sporty ? 1 + (Math.floor(i / 6) % 6) : look,
    };
  });
const FILL_SCENERY = FILL.blocks.filter((s) => s.kind !== 'parked');

export const CITY_WORLD: TownWorld = {
  ...WITH_WAREHOUSES,
  range: CITY_RANGE,
  avenues: CITY_AVENUES,
  // the repair garage (data/city/garageShop.ts), in the stretched map's coordinates: its box is the building
  activities: { ...WITH_WAREHOUSES.activities, [GARAGE_THING]: { stand: GARAGE_DOOR, look: { x: GARAGE_AT.x, y: GARAGE_AT.y }, box: { x: GARAGE_AT.x, y: GARAGE_AT.y, w: GARAGE_LOT.w - 0.2, d: GARAGE_LOT.d - 0.2, h: 1.3 } } } as unknown as TownWorld['activities'],
  rows: PLANTED_ROWS,
  // (the quay lane in front of the warehouses stays open ground; no deco parked — those are vehicles now)
  scenery: [...(WITH_WAREHOUSES.scenery ?? []), ...FILL_SCENERY],
  vehicles: [...CITY_VEHICLES, ...LOT_VEHICLES],
  // bins, post boxes, crates, hydrants… (data/townFurniture.ts, in the stretched map's coordinates)
  furniture: CITY_FURNITURE,
};
export const CITY_SIZE = CITY_WORLD.size;
export const CITY_ROWS: readonly string[] = CITY_WORLD.rows;
export const CITY_PLACES: readonly WorldPlace[] = CITY_WORLD.places;
export const CITY_ARRIVE: Tile = CITY_WORLD.start;
const at = (t: Tile): Tile => ({ x: mapX(t.x), y: mapY(t.y) });
export const CITY_VISIT_SPOTS: Readonly<Record<string, { spot: Tile; door: Tile }>> = Object.fromEntries(
  Object.entries(RAW_VISIT_SPOTS).map(([id, v]) => [id, { spot: at(v.spot), door: at(v.door) }]),
);

const WITH = new Map<string, TownWorld>();

/**
 * The city with these town residents up for the day (TownWorld.guests: no place of their own, they stand about where
 * CITY_VISIT_SPOTS says). The same object for the same guests, so the stage is not made again for nothing.
 */
export function cityWorldWith(guests: readonly { id: string; name: string }[]): TownWorld {
  const list = guests.filter((g) => Object.hasOwn(CITY_VISIT_SPOTS, g.id));
  if (list.length === 0) return CITY_WORLD;
  const key = list.map((g) => g.id).join(',');
  let world = WITH.get(key);
  if (!world) {
    world = {
      ...CITY_WORLD,
      guests: list.map((g): WorldPlace => {
        const at = CITY_VISIT_SPOTS[g.id];
        return { id: g.id as PlaceId, name: 'Westbay', resident: g.name, x: at.spot.x, y: at.spot.y, w: 0, d: 0, face: 'y', door: at.door, spot: at.spot };
      }),
    };
    WITH.set(key, world);
  }
  return world;
}

export function cityPlace(id: string): WorldPlace | undefined {
  return CITY_PLACES.find((p) => (p.id as string) === id);
}

// "Nhà riêng" (owner, 2026-11-29: "làm nhà riêng cho người chơi luôn đi"; docs/town.md "Nhà riêng"): the learner's own
// house in the town, bought on a lot with a FOR SALE board (data/townHomeSite.ts HOME_SITE, drawn by the 3D side), and
// the things put in it. Everything here is a store item of the town (core/town/economy townItem): bought once with xu,
// kept in town-progress `bought` (no key of its own). The rules are core/town/home.ts; the 3D room reads HOME_ITEMS.
//
// Every price is a guess until somebody plays it (core/town/economyModel.ts keeps the town's other properties true).

/** The house's store id (the same as HOME_SITE.id). */
export const HOME_ID = 'myhome';
/** What the house costs (a guess). */
export const HOME_COST = 600;

/** What a thing in the house is for (core/town/home.ts): its use, or nothing (it only looks nice). */
export type HomeUse = 'sleep' | 'wardrobe' | 'radio' | 'tapes' | 'family' | 'guest';

export interface HomeItem {
  /** Store id, `home-…` (agreed with the 3D room: never rename). */
  id: string;
  /** Vietnamese name. */
  name: string;
  cost: number;
  /** What it lets the learner do at home (empty: decoration). */
  uses: readonly HomeUse[];
}

const item = (id: string, name: string, cost: number, ...uses: HomeUse[]): HomeItem => ({ id, name, cost, uses });

/** What can be put in the house, in the order the panel shows it (things that do something first). */
export const HOME_ITEMS: readonly HomeItem[] = [
  item('home-bed', 'Giường', 120, 'sleep'),
  item('home-table', 'Bàn ăn', 90, 'family', 'guest'),
  item('home-sofa', 'Ghế sofa', 140, 'guest'),
  item('home-wardrobe', 'Tủ quần áo', 100, 'wardrobe'),
  item('home-radio', 'Đài radio', 80, 'radio'),
  item('home-tapes', 'Máy nghe băng', 150, 'tapes'),
  item('home-rug', 'Tấm thảm', 40),
  item('home-plant', 'Chậu cây', 50),
  item('home-lamp', 'Đèn đứng', 60),
  item('home-shelf', 'Kệ sách', 70),
  item('home-picture', 'Bức tranh', 60),
];

/** Things the house has by itself (not bought): the wedding photo while married, a small bed for each child. */
export const HOME_AUTO = { weddingPhoto: 'home-wedding-photo', kidBed: 'home-kid-bed' } as const;

/**
 * The walls and floors the learner can choose (owner, 2026-11-29: "tự trang trí"): the first of each is the house as it
 * was built and free; each other one a store item bought once (`home-wall-…`, `home-floor-…`, 30 xu: a guess), chosen
 * in the panel ("Trang trí"). Which one is in use is the synced key `town-home` (core/town/homeLook.ts).
 */
export interface HomeWall {
  id: string;
  name: string;
  wall: string;
  left: string;
  wainscot: string;
  stripes: string;
}
export interface HomeFloor {
  id: string;
  name: string;
  kind: 'planks' | 'tiles' | 'carpet';
  a: string;
  b: string;
}
export const FINISH_COST = 30;

export const HOME_WALLS: readonly HomeWall[] = [
  { id: 'home-wall-cream', name: 'Kem ấm', wall: '#f3dfc6', left: '#f7e6d0', wainscot: '#c99a76', stripes: '#ecd3b6' },
  { id: 'home-wall-sage', name: 'Xanh lá nhạt', wall: '#d6e3cf', left: '#e0ebda', wainscot: '#8fa883', stripes: '#c8d9bf' },
  { id: 'home-wall-sky', name: 'Xanh trời', wall: '#d3e2f0', left: '#dde9f4', wainscot: '#7f9cc4', stripes: '#c3d6ea' },
  { id: 'home-wall-rose', name: 'Hồng phấn', wall: '#f3d6d6', left: '#f7e0de', wainscot: '#c98a8f', stripes: '#ebc6c6' },
  { id: 'home-wall-lilac', name: 'Tím nhạt', wall: '#e2d8ee', left: '#e9e1f3', wainscot: '#9b88bd', stripes: '#d6cae6' },
  { id: 'home-wall-ochre', name: 'Vàng đất', wall: '#efd9a6', left: '#f3e1b6', wainscot: '#b98a4a', stripes: '#e6cc93' },
];

export const HOME_FLOORS: readonly HomeFloor[] = [
  { id: 'home-floor-oak', name: 'Gỗ sáng', kind: 'planks', a: '#b8875f', b: '#a3754f' },
  { id: 'home-floor-walnut', name: 'Gỗ tối', kind: 'planks', a: '#6e4a33', b: '#5c3d2a' },
  { id: 'home-floor-tiles', name: 'Gạch', kind: 'tiles', a: '#e9e2d4', b: '#c9bfae' },
  { id: 'home-floor-carpet', name: 'Thảm', kind: 'carpet', a: '#8f9fc4', b: '#8293ba' },
];

/** The walls and floors that cost something (the first of each is the house's own), as store items. */
export const HOME_FINISHES: readonly HomeItem[] = [...HOME_WALLS.slice(1), ...HOME_FLOORS.slice(1)].map((f) => ({ id: f.id, name: f.name, cost: FINISH_COST, uses: [] }));

export function homeItem(id: string): HomeItem | undefined {
  return HOME_ITEMS.find((i) => i.id === id) ?? HOME_FINISHES.find((i) => i.id === id);
}

export const homeWall = (id: string | undefined): HomeWall => HOME_WALLS.find((w) => w.id === id) ?? HOME_WALLS[0];
export const homeFloor = (id: string | undefined): HomeFloor => HOME_FLOORS.find((f) => f.id === id) ?? HOME_FLOORS[0];

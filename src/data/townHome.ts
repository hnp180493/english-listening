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

export function homeItem(id: string): HomeItem | undefined {
  return HOME_ITEMS.find((i) => i.id === id);
}

// Event CGs of the romance routes (galgame style; docs/portraits/cg.md): one drawn landscape picture for a big moment
// of a route, shown in the scene when its line comes (features/town/cg) and kept in the "Kỷ niệm" album once seen.
//
// The pictures are the owner's, drawn in a free AI chat: portraits-src/cg/<id>.png → `npm run cg` →
// public/cg/<id>.webp, listed in features/town/cg/cgFiles.ts. A CG without its picture changes nothing in the scene;
// the album shows it as "chưa có tranh" once it is open.
//
// Lily's ten moments are the ones her rewritten route names (docs/portraits/lily-cg-moments.md, 2026-12-06): ids,
// scenes and lines as written there. Emma, Mia, Sarah, Kim and Zoe (2026-12-09): six each, one per courtship scene
// (confession, three dates, proposal, wedding); their married days are small talks with no moment for a picture. Their
// prompts: docs/portraits/<name>-cg.md. An id never changes once a picture exists for it.

import { CITY_CGS } from './city/cg';

export interface CgInfo {
  /** `<resident>-<moment>`, lowercase: the picture's file name (public/cg/<id>.webp). Never changed once drawn. */
  id: string;
  /** Whose route (place id, data/town.ts TOWN_PLACES). */
  placeId: string;
  /** Vietnamese title shown in the album once the CG is open. */
  title: string;
  /** The scene it belongs to (a RomanceScene id: data/romance/<placeId>.ts, or a child's scene of data/romance/kids.ts). */
  scene: string;
  /**
   * The index in the scene's `lines` at which the picture appears (it stays to the end of the scene), for a scene whose
   * content does not mark it. A line with `cg: <id>` (core/town/romanceTypes ChatLine) wins over this.
   */
  line?: number;
}

/** The town's CGs, route by route, in the order of the route. */
const TOWN_CGS: readonly CgInfo[] = [
  { id: 'lily-cg-bench-confession', placeId: 'park', title: 'Bên ghế đá sau cơn mưa', scene: 'park-confess', line: 6 },
  { id: 'lily-cg-first-lesson', placeId: 'park', title: 'Buổi học bơi đầu tiên', scene: 'park-date-5', line: 5 },
  { id: 'lily-cg-loom-party', placeId: 'park', title: 'Chuyến xe số 9 lúc nửa đêm', scene: 'park-date-6', line: 4 },
  { id: 'lily-cg-sunrise', placeId: 'park', title: 'Bình minh trên đồi', scene: 'park-date-7', line: 5 },
  { id: 'lily-cg-suitcase', placeId: 'park', title: 'Chiếc vali dang dở', scene: 'park-date-8', line: 5 },
  { id: 'lily-cg-hives', placeId: 'park', title: 'Những tổ ong của ông', scene: 'park-date-9', line: 4 },
  { id: 'lily-cg-rain-bench', placeId: 'park', title: 'Dưới mưa, em ở lại', scene: 'park-date-10', line: 6 },
  { id: 'lily-cg-pier-proposal', placeId: 'park', title: 'Lời cầu hôn trên cầu câu', scene: 'park-proposal', line: 5 },
  { id: 'lily-cg-wedding', placeId: 'park', title: 'Lời thề ở quảng trường', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-across-the-lake', placeId: 'park', title: 'Bơi qua hồ', scene: 'park-story-18', line: 5 },
  // Emma (cafe): docs/portraits/emma-cg.md
  { id: 'emma-cg-closing-time', placeId: 'cafe', title: 'Quán sắp đóng cửa', scene: 'cafe-confess', line: 5 },
  { id: 'emma-cg-boot', placeId: 'cafe', title: 'Con cá đầu tiên là chiếc ủng', scene: 'cafe-date-1', line: 6 },
  { id: 'emma-cg-cake-box', placeId: 'cafe', title: 'Hộp bánh che mắt', scene: 'cafe-date-2', line: 4 },
  { id: 'emma-cg-fountain-wish', placeId: 'cafe', title: 'Điều ước bên đài phun nước', scene: 'cafe-date-3', line: 6 },
  { id: 'emma-cg-lemon-cake-ring', placeId: 'cafe', title: 'Chiếc nhẫn trên bánh chanh', scene: 'cafe-proposal', line: 5 },
  { id: 'emma-cg-wedding', placeId: 'cafe', title: 'Chẳng bao giờ ngán anh', scene: 'cafe-vows', line: 1 },
  // Mia (friend): docs/portraits/mia-cg.md
  { id: 'mia-cg-doorstep', placeId: 'friend', title: 'Bó hoa trước cửa nhà', scene: 'friend-confess', line: 5 },
  { id: 'mia-cg-comedy-tears', placeId: 'friend', title: 'Khóc ở phim hài', scene: 'friend-date-1', line: 3 },
  { id: 'mia-cg-windy-hill', placeId: 'friend', title: 'Hoàng hôn trên đồi lộng gió', scene: 'friend-date-2', line: 5 },
  { id: 'mia-cg-bus-stop-speech', placeId: 'friend', title: 'Bài phát biểu ở trạm xe buýt', scene: 'friend-date-3', line: 3 },
  { id: 'mia-cg-scarf-ring', placeId: 'friend', title: 'Chiếc nhẫn trong nếp khăn', scene: 'friend-proposal', line: 5 },
  { id: 'mia-cg-wedding', placeId: 'friend', title: 'Bài phát biểu ngắn nhất', scene: 'friend-vows', line: 1 },
  // Sarah (office): docs/portraits/sarah-cg.md
  { id: 'sarah-cg-one-minute', placeId: 'office', title: 'Lần đầu không nhìn đồng hồ', scene: 'office-confess', line: 3 },
  { id: 'sarah-cg-duck-notebook', placeId: 'office', title: 'Cuốn sổ toàn vịt', scene: 'office-date-1', line: 5 },
  { id: 'sarah-cg-tiny-fish', placeId: 'office', title: 'Con cá bé tí của em', scene: 'office-date-2', line: 6 },
  { id: 'sarah-cg-strawberries', placeId: 'office', title: 'Hái dâu ngoài đồng', scene: 'office-date-3', line: 6 },
  { id: 'sarah-cg-one-slide', placeId: 'office', title: 'Cuộc họp một trang chiếu', scene: 'office-proposal', line: 6 },
  { id: 'sarah-cg-wedding', placeId: 'office', title: 'Lời thề trong cuốn sổ', scene: 'office-vows', line: 1 },
  // Kim (clinic): docs/portraits/kim-cg.md
  { id: 'kim-cg-pulse', placeId: 'clinic', title: 'Tim ai đập nhanh hơn', scene: 'clinic-confess', line: 5 },
  { id: 'kim-cg-morning-run', placeId: 'clinic', title: 'Chạy bộ lúc sáu giờ', scene: 'clinic-date-1', line: 5 },
  { id: 'kim-cg-asleep-shoulder', placeId: 'clinic', title: 'Ngủ quên trên vai anh', scene: 'clinic-date-2', line: 3 },
  { id: 'kim-cg-orchard', placeId: 'clinic', title: 'Vườn táo chiều nắng', scene: 'clinic-date-3', line: 5 },
  { id: 'kim-cg-sunflower-ring', placeId: 'clinic', title: 'Chiếc nhẫn trên bông hướng dương', scene: 'clinic-proposal', line: 5 },
  { id: 'kim-cg-wedding', placeId: 'clinic', title: 'Lúc ốm đau cũng như khi khỏe mạnh', scene: 'clinic-vows', line: 3 },
  // Zoe (cinema): docs/portraits/zoe-cg.md
  { id: 'zoe-cg-daisies', placeId: 'cinema', title: 'Hoa cúc ở sảnh rạp', scene: 'cinema-confess', line: 4 },
  { id: 'zoe-cg-cold-coffee', placeId: 'cinema', title: 'Cốc cà phê nguội', scene: 'cinema-date-1', line: 4 },
  { id: 'zoe-cg-max-on-pier', placeId: 'cinema', title: 'Max ở cầu câu', scene: 'cinema-date-2', line: 3 },
  { id: 'zoe-cg-midnight-screening', placeId: 'cinema', title: 'Suất chiếu nửa đêm', scene: 'cinema-date-3', line: 2 },
  { id: 'zoe-cg-short-film', placeId: 'cinema', title: 'Cái kết hay nhất', scene: 'cinema-proposal', line: 5 },
  { id: 'zoe-cg-wedding', placeId: 'cinema', title: 'Máy quay vẫn chạy', scene: 'cinema-vows', line: 1 },
];

/** Every CG: the town's, then Westbay's (data/city/cg.ts). */
export const CGS: readonly CgInfo[] = [...TOWN_CGS, ...CITY_CGS];

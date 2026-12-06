// Event CGs of the romance routes (galgame style; docs/portraits/cg.md): one drawn landscape picture for a big moment
// of a route, shown in the scene when its line comes (features/town/cg) and kept in the "Kỷ niệm" album once seen.
//
// The pictures are the owner's, drawn in a free AI chat: portraits-src/cg/<id>.png → `npm run cg` →
// public/cg/<id>.webp, listed in features/town/cg/cgFiles.ts. A CG without its picture changes nothing in the scene;
// the album shows it as "chưa có tranh" once it is open.
//
// Lily's ten moments are the ones her rewritten route names (docs/portraits/lily-cg-moments.md, branch lily-romance,
// 2026-12-06): ids, scenes and lines as written there. Until that branch is merged, the scenes park-date-5 … 10 and
// park-story-18 do not exist here and those CGs never come up; the three whose scenes exist (confession, proposal,
// vows) point at lines of the older text until then. An id never changes once a picture exists for it.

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

/** Every CG, route by route, in the order of the route. Only Lily's for now. */
export const CGS: readonly CgInfo[] = [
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
];

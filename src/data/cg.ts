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
  // wedding-day cinema reel (park-vows.cinema): 30 photos (ceremony + nature); lily-cg-wedding first so cgOfScene keeps it
  { id: 'lily-cg-wedding', placeId: 'park', title: 'Lời thề ở quảng trường', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-morning', placeId: 'park', title: 'Sáng ngày cưới', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-veil', placeId: 'park', title: 'Chiếc khăn voan', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-pip', placeId: 'park', title: 'Nơ trắng của Pip', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-grandma', placeId: 'park', title: 'Hũ mật ong của bà', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-plaza', placeId: 'park', title: 'Quảng trường chờ sẵn', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-aisle', placeId: 'park', title: 'Bước vào quảng trường', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-hands', placeId: 'park', title: 'Nắm tay trước lời thề', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-leo', placeId: 'park', title: 'Leo tuyên bố', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-rings', placeId: 'park', title: 'Đổi nhẫn', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-kiss', placeId: 'park', title: 'Nụ hôn đầu', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-confetti', placeId: 'park', title: 'Hoa giấy bay', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-bouquet', placeId: 'park', title: 'Bó hướng dương', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-group', placeId: 'park', title: 'Cả thị trấn trong ảnh', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-dance', placeId: 'park', title: 'Điệu nhảy đầu tiên', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-toast', placeId: 'park', title: 'Ly mật ong', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-cake', placeId: 'park', title: 'Bánh mật ong', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-lake', placeId: 'park', title: 'Bên hồ', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-pier', placeId: 'park', title: 'Cầu gỗ trên hồ', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-field', placeId: 'park', title: 'Cánh đồng hướng dương', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-forest', placeId: 'park', title: 'Lối rừng', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-meadow', placeId: 'park', title: 'Đồng cỏ hoa dại', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-hill', placeId: 'park', title: 'Đồi nhìn xuống hồ', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-hives', placeId: 'park', title: 'Tổ ong của ông', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-bridge', placeId: 'park', title: 'Cầu suối', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-orchard', placeId: 'park', title: 'Vườn cây ra hoa', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-stars', placeId: 'park', title: 'Dưới sao bên hồ', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-lanterns', placeId: 'park', title: 'Đèn lồng buổi tối', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-sunset', placeId: 'park', title: 'Hoàng hôn ra về', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-wed-home', placeId: 'park', title: 'Về nhà lần đầu', scene: 'park-vows', line: 1 },
  { id: 'lily-cg-across-the-lake', placeId: 'park', title: 'Bơi qua hồ', scene: 'park-story-18', line: 5 },
  // Emma (cafe): docs/portraits/emma-cg.md
  { id: 'emma-cg-closing-time', placeId: 'cafe', title: 'Quán sắp đóng cửa', scene: 'cafe-confess', line: 5 },
  { id: 'emma-cg-boot', placeId: 'cafe', title: 'Con cá đầu tiên là chiếc ủng', scene: 'cafe-date-1', line: 6 },
  { id: 'emma-cg-cake-box', placeId: 'cafe', title: 'Hộp bánh che mắt', scene: 'cafe-date-2', line: 4 },
  { id: 'emma-cg-fountain-wish', placeId: 'cafe', title: 'Điều ước bên đài phun nước', scene: 'cafe-date-3', line: 6 },
  { id: 'emma-cg-lemon-cake-ring', placeId: 'cafe', title: 'Chiếc nhẫn trên bánh chanh', scene: 'cafe-proposal', line: 5 },
  { id: 'emma-cg-wedding', placeId: 'cafe', title: 'Chẳng bao giờ ngán anh', scene: 'cafe-vows', line: 1 },
  // Emma wedding cinema — café / lemon / apron language (not Lily plaza, not Zoe neon)
  { id: 'emma-cg-wed-apron', placeId: 'cafe', title: 'Tạp dề lần cuối', scene: 'cafe-vows', line: 1 },
  { id: 'emma-cg-wed-ribbon', placeId: 'cafe', title: 'Nơ hồng ngày cưới', scene: 'cafe-vows', line: 1 },
  { id: 'emma-cg-wed-counter', placeId: 'cafe', title: 'Quầy trước giờ lễ', scene: 'cafe-vows', line: 1 },
  { id: 'emma-cg-wed-aisle', placeId: 'cafe', title: 'Lối đi giăng chanh', scene: 'cafe-vows', line: 1 },
  { id: 'emma-cg-wed-leo', placeId: 'cafe', title: 'Leo và bánh chanh', scene: 'cafe-vows', line: 1 },
  { id: 'emma-cg-wed-rings', placeId: 'cafe', title: 'Nhẫn trên đĩa espresso', scene: 'cafe-vows', line: 1 },
  { id: 'emma-cg-wed-kiss', placeId: 'cafe', title: 'Nụ hôn bên bàn bánh', scene: 'cafe-vows', line: 1 },
  { id: 'emma-cg-wed-confetti', placeId: 'cafe', title: 'Hạt cà phê bay', scene: 'cafe-vows', line: 1 },
  { id: 'emma-cg-wed-bouquet', placeId: 'cafe', title: 'Bó hoa thảo mộc', scene: 'cafe-vows', line: 1 },
  { id: 'emma-cg-wed-toast', placeId: 'cafe', title: 'Cạn ly latte', scene: 'cafe-vows', line: 1 },
  { id: 'emma-cg-wed-cake', placeId: 'cafe', title: 'Cắt bánh chanh cưới', scene: 'cafe-vows', line: 1 },
  { id: 'emma-cg-wed-dance', placeId: 'cafe', title: 'Nhảy giữa bàn quán', scene: 'cafe-vows', line: 1 },
  { id: 'emma-cg-wed-steam', placeId: 'cafe', title: 'Hơi nóng một cốc chung', scene: 'cafe-vows', line: 1 },
  { id: 'emma-cg-wed-market', placeId: 'cafe', title: 'Chợ phiên ngày cưới', scene: 'cafe-vows', line: 1 },
  { id: 'emma-cg-wed-fountain', placeId: 'cafe', title: 'Ước lại bên đài phun', scene: 'cafe-vows', line: 1 },
  { id: 'emma-cg-wed-pier', placeId: 'cafe', title: 'Ủng trên cầu câu', scene: 'cafe-vows', line: 1 },
  { id: 'emma-cg-wed-lanterns', placeId: 'cafe', title: 'Đèn lồng sân quán', scene: 'cafe-vows', line: 1 },
  { id: 'emma-cg-wed-sunset', placeId: 'cafe', title: 'Bình giữ nhiệt lúc chiều', scene: 'cafe-vows', line: 1 },
  { id: 'emma-cg-wed-home', placeId: 'cafe', title: 'Về nhà với hộp bánh', scene: 'cafe-vows', line: 1 },
  // Mia (friend): docs/portraits/mia-cg.md
  { id: 'mia-cg-doorstep', placeId: 'friend', title: 'Bó hoa trước cửa nhà', scene: 'friend-confess', line: 5 },
  { id: 'mia-cg-comedy-tears', placeId: 'friend', title: 'Khóc ở phim hài', scene: 'friend-date-1', line: 3 },
  { id: 'mia-cg-windy-hill', placeId: 'friend', title: 'Hoàng hôn trên đồi lộng gió', scene: 'friend-date-2', line: 5 },
  { id: 'mia-cg-bus-stop-speech', placeId: 'friend', title: 'Bài phát biểu ở trạm xe buýt', scene: 'friend-date-3', line: 3 },
  { id: 'mia-cg-scarf-ring', placeId: 'friend', title: 'Chiếc nhẫn trong nếp khăn', scene: 'friend-proposal', line: 5 },
  { id: 'mia-cg-wedding', placeId: 'friend', title: 'Bài phát biểu ngắn nhất', scene: 'friend-vows', line: 1 },
  // Mia wedding cinema — scarf / twin-tails / sister-call language
  { id: 'mia-cg-wed-scarf', placeId: 'friend', title: 'Khăn voan buổi sáng', scene: 'friend-vows', line: 1 },
  { id: 'mia-cg-wed-twins', placeId: 'friend', title: 'Hai bím ngày cưới', scene: 'friend-vows', line: 1 },
  { id: 'mia-cg-wed-doorstep', placeId: 'friend', title: 'Trước cửa nhà lần nữa', scene: 'friend-vows', line: 1 },
  { id: 'mia-cg-wed-aisle', placeId: 'friend', title: 'Lối đi quàng khăn', scene: 'friend-vows', line: 1 },
  { id: 'mia-cg-wed-sister', placeId: 'friend', title: 'Chị gọi hình', scene: 'friend-vows', line: 1 },
  { id: 'mia-cg-wed-rings', placeId: 'friend', title: 'Nhẫn trong nếp khăn', scene: 'friend-vows', line: 1 },
  { id: 'mia-cg-wed-kiss', placeId: 'friend', title: 'Nụ hôn khăn bay', scene: 'friend-vows', line: 1 },
  { id: 'mia-cg-wed-confetti', placeId: 'friend', title: 'Ruy băng bay', scene: 'friend-vows', line: 1 },
  { id: 'mia-cg-wed-toast', placeId: 'friend', title: 'Cạn ly soda', scene: 'friend-vows', line: 1 },
  { id: 'mia-cg-wed-dance', placeId: 'friend', title: 'Nhảy quay khăn', scene: 'friend-vows', line: 1 },
  { id: 'mia-cg-wed-hill', placeId: 'friend', title: 'Đồi gió váy cưới', scene: 'friend-vows', line: 1 },
  { id: 'mia-cg-wed-bus', placeId: 'friend', title: 'Trạm xe lời thề', scene: 'friend-vows', line: 1 },
  { id: 'mia-cg-wed-lanterns', placeId: 'friend', title: 'Đèn lồng và khăn', scene: 'friend-vows', line: 1 },
  { id: 'mia-cg-wed-sunset', placeId: 'friend', title: 'Hoàng hôn ra về', scene: 'friend-vows', line: 1 },
  { id: 'mia-cg-wed-home', placeId: 'friend', title: 'Về nhà với hộp khăn', scene: 'friend-vows', line: 1 },
  // Sarah (office): docs/portraits/sarah-cg.md
  { id: 'sarah-cg-one-minute', placeId: 'office', title: 'Lần đầu không nhìn đồng hồ', scene: 'office-confess', line: 3 },
  { id: 'sarah-cg-duck-notebook', placeId: 'office', title: 'Cuốn sổ toàn vịt', scene: 'office-date-1', line: 5 },
  { id: 'sarah-cg-tiny-fish', placeId: 'office', title: 'Con cá bé tí của em', scene: 'office-date-2', line: 6 },
  { id: 'sarah-cg-strawberries', placeId: 'office', title: 'Hái dâu ngoài đồng', scene: 'office-date-3', line: 6 },
  { id: 'sarah-cg-one-slide', placeId: 'office', title: 'Cuộc họp một trang chiếu', scene: 'office-proposal', line: 6 },
  { id: 'sarah-cg-wedding', placeId: 'office', title: 'Lời thề trong cuốn sổ', scene: 'office-vows', line: 1 },
  // Sarah wedding cinema — notebook / ducks / office-teal language
  { id: 'sarah-cg-wed-notebook', placeId: 'office', title: 'Sổ lời thề buổi sáng', scene: 'office-vows', line: 1 },
  { id: 'sarah-cg-wed-office', placeId: 'office', title: 'Văn phòng lần cuối', scene: 'office-vows', line: 1 },
  { id: 'sarah-cg-wed-aisle', placeId: 'office', title: 'Lối đi cầm sổ', scene: 'office-vows', line: 1 },
  { id: 'sarah-cg-wed-rings', placeId: 'office', title: 'Nhẫn trên cuốn sổ', scene: 'office-vows', line: 1 },
  { id: 'sarah-cg-wed-kiss', placeId: 'office', title: 'Nụ hôn bình tĩnh', scene: 'office-vows', line: 1 },
  { id: 'sarah-cg-wed-toast', placeId: 'office', title: 'Cạn ly với đồng nghiệp', scene: 'office-vows', line: 1 },
  { id: 'sarah-cg-wed-dance', placeId: 'office', title: 'Điệu nhảy bỏ sổ sang', scene: 'office-vows', line: 1 },
  { id: 'sarah-cg-wed-ducks', placeId: 'office', title: 'Sổ vịt ngày cưới', scene: 'office-vows', line: 1 },
  { id: 'sarah-cg-wed-fish', placeId: 'office', title: 'Cá bé tí ngày cưới', scene: 'office-vows', line: 1 },
  { id: 'sarah-cg-wed-strawberries', placeId: 'office', title: 'Dâu trong váy cưới', scene: 'office-vows', line: 1 },
  { id: 'sarah-cg-wed-slide', placeId: 'office', title: 'Phòng họp sáng trắng', scene: 'office-vows', line: 1 },
  { id: 'sarah-cg-wed-home', placeId: 'office', title: 'Về nhà tắt điện thoại', scene: 'office-vows', line: 1 },
  // Kim (clinic): docs/portraits/kim-cg.md
  { id: 'kim-cg-pulse', placeId: 'clinic', title: 'Tim ai đập nhanh hơn', scene: 'clinic-confess', line: 5 },
  { id: 'kim-cg-morning-run', placeId: 'clinic', title: 'Chạy bộ lúc sáu giờ', scene: 'clinic-date-1', line: 5 },
  { id: 'kim-cg-asleep-shoulder', placeId: 'clinic', title: 'Ngủ quên trên vai anh', scene: 'clinic-date-2', line: 3 },
  { id: 'kim-cg-orchard', placeId: 'clinic', title: 'Vườn táo chiều nắng', scene: 'clinic-date-3', line: 5 },
  { id: 'kim-cg-sunflower-ring', placeId: 'clinic', title: 'Chiếc nhẫn trên bông hướng dương', scene: 'clinic-proposal', line: 5 },
  { id: 'kim-cg-wedding', placeId: 'clinic', title: 'Lúc ốm đau cũng như khi khỏe mạnh', scene: 'clinic-vows', line: 3 },
  // Kim wedding cinema — sunflower / pulse / orchard language
  { id: 'kim-cg-wed-sunflower', placeId: 'clinic', title: 'Hướng dương trước phòng khám', scene: 'clinic-vows', line: 3 },
  { id: 'kim-cg-wed-pulse', placeId: 'clinic', title: 'Bắt mạch ngày cưới', scene: 'clinic-vows', line: 3 },
  { id: 'kim-cg-wed-run', placeId: 'clinic', title: 'Đi bộ lúc sáu giờ', scene: 'clinic-vows', line: 3 },
  { id: 'kim-cg-wed-rings', placeId: 'clinic', title: 'Nhẫn giữa hướng dương', scene: 'clinic-vows', line: 3 },
  { id: 'kim-cg-wed-kiss', placeId: 'clinic', title: 'Nụ hôn vàng', scene: 'clinic-vows', line: 3 },
  { id: 'kim-cg-wed-toast', placeId: 'clinic', title: 'Cạn ly với bệnh nhân cũ', scene: 'clinic-vows', line: 3 },
  { id: 'kim-cg-wed-dance', placeId: 'clinic', title: 'Nhảy giữa hướng dương', scene: 'clinic-vows', line: 3 },
  { id: 'kim-cg-wed-orchard', placeId: 'clinic', title: 'Vườn táo ngày cưới', scene: 'clinic-vows', line: 3 },
  { id: 'kim-cg-wed-asleep', placeId: 'clinic', title: 'Ngủ quên sau lễ', scene: 'clinic-vows', line: 3 },
  { id: 'kim-cg-wed-home', placeId: 'clinic', title: 'Về nhà với hướng dương', scene: 'clinic-vows', line: 3 },
  // Zoe (cinema): dating-sim route + wedding reel — cinematic teal/neon look, not Lily's daylight park style
  { id: 'zoe-cg-daisies', placeId: 'cinema', title: 'Hoa cúc ở sảnh rạp', scene: 'cinema-confess', line: 4 },
  { id: 'zoe-cg-cold-coffee', placeId: 'cinema', title: 'Cốc cà phê nguội', scene: 'cinema-date-1', line: 3 },
  { id: 'zoe-cg-max-on-pier', placeId: 'cinema', title: 'Max ở cầu câu', scene: 'cinema-date-2', line: 4 },
  { id: 'zoe-cg-midnight-screening', placeId: 'cinema', title: 'Suất chiếu nửa đêm', scene: 'cinema-date-3', line: 3 },
  { id: 'zoe-cg-comic-girl', placeId: 'cinema', title: 'Cô bé trong truyện tranh', scene: 'cinema-date-4', line: 2 },
  { id: 'zoe-cg-poster', placeId: 'cinema', title: 'Mặt mình trên áp phích', scene: 'cinema-date-5', line: 0 },
  { id: 'zoe-cg-unsent', placeId: 'cinema', title: 'Tin nhắn chưa gửi', scene: 'cinema-date-6', line: 1 },
  { id: 'zoe-cg-empty-seats', placeId: 'cinema', title: 'Ghế trống sau giờ đóng', scene: 'cinema-date-7', line: 0 },
  { id: 'zoe-cg-deleted', placeId: 'cinema', title: 'Xóa timeline', scene: 'cinema-date-8', line: 1 },
  { id: 'zoe-cg-backup', placeId: 'cinema', title: 'Bản sao của Max', scene: 'cinema-date-9', line: 4 },
  { id: 'zoe-cg-premiere', placeId: 'cinema', title: 'Bước vào khung hình', scene: 'cinema-date-10', line: 8 },
  { id: 'zoe-cg-short-film', placeId: 'cinema', title: 'Cái kết hay nhất', scene: 'cinema-proposal', line: 11 },
  // wedding cinema reel first so cgOfScene keeps vows CG
  { id: 'zoe-cg-wedding', placeId: 'cinema', title: 'Máy quay vẫn chạy', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-marquee', placeId: 'cinema', title: 'Bảng đèn marquee', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-aisle', placeId: 'cinema', title: 'Lối đi giữa hàng ghế', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-popcorn', placeId: 'cinema', title: 'Bỏng ngô ngày cưới', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-rings', placeId: 'cinema', title: 'Đổi nhẫn dưới đèn sân khấu', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-kiss', placeId: 'cinema', title: 'Nụ hôn trước màn hình', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-max-cam', placeId: 'cinema', title: 'Max vẫn quay', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-lobby', placeId: 'cinema', title: 'Sảnh rạp đêm cưới', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-neon', placeId: 'cinema', title: 'Neon hồng ngoài phố', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-reel', placeId: 'cinema', title: 'Cuộn phim kỷ niệm', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-balcony', placeId: 'cinema', title: 'Ban công trên lầu rạp', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-credits', placeId: 'cinema', title: 'Credit có tên hai người', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-rain', placeId: 'cinema', title: 'Mưa trước bảng đèn', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-pier-night', placeId: 'cinema', title: 'Cầu câu đêm cưới', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-projection', placeId: 'cinema', title: 'Ánh máy chiếu', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-dance', placeId: 'cinema', title: 'Nhảy giữa lối đi', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-toast', placeId: 'cinema', title: 'Ly soda ngọt', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-stars', placeId: 'cinema', title: 'Sao trên nóc rạp', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-home', placeId: 'cinema', title: 'Về nhà sau credit', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-still', placeId: 'cinema', title: 'Ảnh đứng cuối phim', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-lake', placeId: 'cinema', title: 'Hồ chiều cưới', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-field', placeId: 'cinema', title: 'Cánh đồng hoa', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-meadow', placeId: 'cinema', title: 'Đồng cỏ gió', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-forest', placeId: 'cinema', title: 'Lối rừng sáng', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-hill', placeId: 'cinema', title: 'Đồi nhìn thị trấn', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-bridge', placeId: 'cinema', title: 'Cầu gỗ trên suối', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-plaza', placeId: 'cinema', title: 'Quảng trường lên đèn', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-orchard', placeId: 'cinema', title: 'Vườn cây ăn quả', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-sunset', placeId: 'cinema', title: 'Hoàng hôn vàng', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-lanterns', placeId: 'cinema', title: 'Đèn lồng công viên', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-fountain', placeId: 'cinema', title: 'Đài phun nước', scene: 'cinema-vows', line: 1 },
  { id: 'zoe-cg-wed-path', placeId: 'cinema', title: 'Lối đi dưới cây', scene: 'cinema-vows', line: 1 },
];

/** Every CG: the town's, then Westbay's (data/city/cg.ts). */
export const CGS: readonly CgInfo[] = [...TOWN_CGS, ...CITY_CGS];

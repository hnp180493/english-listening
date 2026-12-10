// Westbay's event CGs (data/cg.ts CgInfo; prompts in docs/portraits/westbay/<name>-cg.md): the big moments of the
// routes a man can take up there, Amira, Claire, Priya and Tess, in the order of each route. data/cg.ts CGS lists them
// after the town's; each moment's line carries its CG's id as `cg` (data/city/romance/<name>.ts), so no `line` here.
// A CG's id never changes once a picture exists for it.

import type { CgInfo } from '../cg';

export const CITY_CGS: readonly CgInfo[] = [
  // Amira (the spice stall)
  { id: 'amira-cg-nine-flowers', placeId: 'amira', title: 'Chín bông hoa và một em', scene: 'amira-confess' },
  { id: 'amira-cg-meeting-nora', placeId: 'amira', title: 'Ra mắt Nora', scene: 'amira-date-1' },
  { id: 'amira-cg-saffron-lantern', placeId: 'amira', title: 'Chiếc đèn lồng màu nghệ tây', scene: 'amira-date-2' },
  { id: 'amira-cg-counting-boats', placeId: 'amira', title: 'Bảy chiếc thuyền và một anh', scene: 'amira-date-3' },
  { id: 'amira-cg-two-rings', placeId: 'amira', title: 'Hai bàn tay, hai chiếc nhẫn', scene: 'amira-proposal' },
  { id: 'amira-cg-wedding', placeId: 'amira', title: 'Đếm khách bên vịnh', scene: 'amira-vows' },
  { id: 'amira-cg-home', placeId: 'amira', title: 'Mùi của nhà', scene: 'amira-daily-8' },
  // Claire (Harbour Press, the bookshop)
  { id: 'claire-cg-upside-down', placeId: 'claire', title: 'Cuốn sách cầm ngược', scene: 'claire-confess' },
  { id: 'claire-cg-library-fine', placeId: 'claire', title: 'Món nợ hai mươi năm', scene: 'claire-date-1' },
  { id: 'claire-cg-cinema', placeId: 'claire', title: 'Nắm tay trong rạp tối', scene: 'claire-date-2' },
  { id: 'claire-cg-rain', placeId: 'claire', title: 'Trú mưa dưới mái hiên', scene: 'claire-date-3' },
  { id: 'claire-cg-clean-page', placeId: 'claire', title: 'Trang giấy để nguyên', scene: 'claire-proposal' },
  { id: 'claire-cg-wedding', placeId: 'claire', title: 'Lời thề ba dòng', scene: 'claire-vows' },
  { id: 'claire-cg-closing-hour', placeId: 'claire', title: 'Ngồi với sách trong bóng tối', scene: 'claire-daily-8' },
  // Priya (Meridian's head office)
  { id: 'priya-cg-hung-up', placeId: 'priya', title: 'Cúp máy ông Whitlock', scene: 'priya-confess' },
  { id: 'priya-cg-phone-basket', placeId: 'priya', title: 'Cái giỏ điện thoại', scene: 'priya-date-1' },
  { id: 'priya-cg-ferris-wheel', placeId: 'priya', title: 'Mười hai phút trên đu quay', scene: 'priya-date-2' },
  { id: 'priya-cg-borrowed-job', placeId: 'priya', title: 'Chuyện chưa từng nói ra', scene: 'priya-date-3' },
  { id: 'priya-cg-pavement', placeId: 'priya', title: 'Cầu hôn trên vỉa hè', scene: 'priya-proposal' },
  { id: 'priya-cg-wedding', placeId: 'priya', title: 'Người hỏi em đầu tiên', scene: 'priya-vows' },
  { id: 'priya-cg-red-phone', placeId: 'priya', title: 'Cái điện thoại màu đỏ', scene: 'priya-daily-3' },
  // Tess (the coffee cart)
  { id: 'tess-cg-flowers', placeId: 'tess', title: 'Bông hướng dương thứ ba mươi', scene: 'tess-confess' },
  { id: 'tess-cg-cabin-seven', placeId: 'tess', title: 'Cabin số bảy', scene: 'tess-date-1' },
  { id: 'tess-cg-lemon-cake', placeId: 'tess', title: 'Bánh chanh trong bếp Twin Ovens', scene: 'tess-date-2' },
  { id: 'tess-cg-four-walls', placeId: 'tess', title: 'Bốn bức tường nhìn ra vịnh', scene: 'tess-date-5' },
  { id: 'tess-cg-burnt-milk', placeId: 'tess', title: 'Chiếc nhẫn trên ly sô-cô-la', scene: 'tess-proposal' },
  { id: 'tess-cg-wedding', placeId: 'tess', title: 'Cà phê miễn phí bên vịnh', scene: 'tess-vows' },
  { id: 'tess-cg-car-two', placeId: 'tess', title: 'Chìa khóa xe số hai', scene: 'tess-daily-7' },
];

// The host's line at the week's get-together about the learner's story (core/town/gossip.ts hostLine;
// core/town/world.ts TOWN_EVENTS; docs/marriage-plan.md §5 "Ma trận"): together / wedding warmly, separated hesitantly
// and kindly, divorced by quietly arranging things. Spoken in front of everyone, in the host's own Gemini voice (group
// town-scenes: core/town/townSceneLines.ts), and only once that clip is made. FIXED text: no name, no placeholder
// (2026-12-17; a name picked at run time could have no clip, so the host was heard in the browser's voice).

import type { HostLine } from '../../core/town/gossip';

export const HOST_LINES: readonly HostLine[] = [
  // Grace's Sunday roast
  { host: 'home', kind: 'together', text: 'Before we eat, a toast to our newest couple!', vi: 'Trước khi ăn, nâng ly chúc cặp đôi mới nhất của chúng ta!' },
  { host: 'home', kind: 'wedding', text: 'Raise your glasses for the newlyweds. Long may it last!', vi: 'Nâng ly vì cặp vợ chồng mới cưới nào. Mong bền lâu mãi!' },
  { host: 'home', kind: 'separated', text: "Well, I won't say much. We love them both, dears.", vi: 'Thôi, bà không nói nhiều. Ai cũng thương cả hai đứa, các cháu ạ.' },
  { host: 'home', kind: 'divorced', text: "Whatever happened, there's room for everyone at my table, dears.", vi: 'Chuyện gì đã xảy ra thì bàn của bà vẫn đủ chỗ cho mọi người, các cháu ạ.' },
  // Leo's Tuesday board games
  { host: 'square', kind: 'together', text: 'First game tonight is for our new couple. Team play!', vi: 'Ván đầu tối nay dành cho cặp đôi mới. Chơi đồng đội!' },
  { host: 'square', kind: 'wedding', text: 'A married couple tonight! You two play as one team.', vi: 'Tối nay có một cặp vợ chồng! Hai bạn chơi chung một đội.' },
  { host: 'square', kind: 'separated', text: "So, um, teams tonight. I'll keep a seat free, just in case.", vi: 'Thế, ừm, chia đội tối nay. Tôi để trống một ghế, phòng khi cần.' },
  { host: 'square', kind: 'divorced', text: 'New tables tonight. Sit wherever you like, everyone.', vi: 'Tối nay xếp bàn mới. Mọi người thích ngồi đâu thì ngồi.' },
  // Daniel's Thursday conversation club
  { host: 'school', kind: 'together', text: "Tonight's topic is good news. We have a new couple, I hear.", vi: 'Chủ đề tối nay là tin vui. Nghe nói chúng ta có một cặp đôi mới.' },
  { host: 'school', kind: 'wedding', text: 'Our topic tonight is weddings, for rather obvious reasons. Congratulations!', vi: 'Chủ đề tối nay là đám cưới, vì lý do khá rõ ràng. Chúc mừng!' },
  { host: 'school', kind: 'separated', text: "We'll keep tonight's topic light. Nobody has to talk about home.", vi: 'Tối nay mình chọn chủ đề nhẹ nhàng thôi. Không ai phải kể chuyện nhà.' },
  { host: 'school', kind: 'divorced', text: 'Find any seat you like tonight. Everyone is welcome, as always.', vi: 'Tối nay ngồi đâu cũng được. Ai cũng được chào đón, như mọi khi.' },
  // Emma's Friday dinner
  { host: 'cafe', kind: 'together', text: "Dessert's on me tonight, for our newest couple!", vi: 'Tối nay món tráng miệng tôi mời, mừng cặp đôi mới nhất!' },
  { host: 'cafe', kind: 'wedding', text: 'A married couple at the long table! Cheers to you both!', vi: 'Có một cặp vợ chồng ở bàn dài! Chúc mừng hai bạn!' },
  { host: 'cafe', kind: 'separated', text: "Sit anywhere, everyone. I've kept an extra plate, just in case.", vi: 'Mọi người ngồi đâu cũng được. Tôi để phần thêm một đĩa, phòng khi cần.' },
  { host: 'cafe', kind: 'divorced', text: "I've set two long tables tonight. Choose either one.", vi: 'Tối nay tôi kê hai bàn dài. Muốn ngồi bàn nào cũng được.' },
  // Tom's Saturday market
  { host: 'board', kind: 'together', text: 'Um, hi, everyone. Flowers half price for our new couple!', vi: 'Ừm, chào mọi người. Hoa giảm nửa giá cho cặp đôi mới!' },
  { host: 'board', kind: 'wedding', text: "Um, the market's open! And, um, congratulations to the newlyweds.", vi: 'Ừm, chợ mở rồi! Và, ừm, chúc mừng cặp vợ chồng mới cưới.' },
  { host: 'board', kind: 'separated', text: "Um, the market's open. And, um, take your time tonight, everyone.", vi: 'Ừm, chợ mở rồi. Và, ừm, tối nay mọi người cứ từ từ nhé.' },
  { host: 'board', kind: 'divorced', text: 'Um, I moved some stalls. Plenty of room for everyone.', vi: 'Ừm, tôi dời vài sạp. Đủ chỗ cho mọi người.' },
];

// The host's line at the week's get-together about the learner's story (core/town/gossip.ts hostLine;
// core/town/world.ts TOWN_EVENTS; docs/marriage-plan.md §5 "Ma trận"): together / wedding warmly, separated hesitantly
// and kindly, divorced by quietly arranging things. Spoken in front of everyone, browser voice. {name} = the partner
// or ex (possibly another resident), {mate} = the learner's role word.

import type { HostLine } from '../../core/town/gossip';

export const HOST_LINES: readonly HostLine[] = [
  // Grace's Sunday roast
  { host: 'home', kind: 'together', text: "Before we eat, a toast to {name} and {name}'s new {mate}!", vi: 'Trước khi ăn, nâng ly chúc {name} và {mate} mới của {name}!' },
  { host: 'home', kind: 'wedding', text: "Raise your glasses for {name} and {name}'s {mate}. Long may it last!", vi: 'Nâng ly vì {name} và {mate} của {name} nào. Mong bền lâu mãi!' },
  { host: 'home', kind: 'separated', text: "Well, I won't say much. We all love {name}, and {name}'s {mate} too.", vi: 'Thôi, bà không nói nhiều. Ai cũng thương {name}, và thương cả {mate} của {name} nữa.' },
  { host: 'home', kind: 'divorced', text: "Whatever happened with {name}, there's room for everyone at my table, dears.", vi: 'Chuyện với {name} thế nào thì bàn của bà vẫn đủ chỗ cho mọi người, các cháu ạ.' },
  // Leo's Tuesday board games
  { host: 'square', kind: 'together', text: "First game tonight is for {name} and {name}'s new {mate}. Team play!", vi: 'Ván đầu tối nay dành cho {name} và {mate} mới của {name}. Chơi đồng đội!' },
  { host: 'square', kind: 'wedding', text: "A married couple tonight! {name} and {name}'s {mate} play as one team.", vi: 'Tối nay có một cặp vợ chồng! {name} và {mate} của {name} chơi chung một đội.' },
  { host: 'square', kind: 'separated', text: "So, um, teams tonight. I'll keep a seat free for {name}, just in case.", vi: 'Thế, ừm, chia đội tối nay. Tôi để trống một ghế cho {name}, phòng khi cần.' },
  { host: 'square', kind: 'divorced', text: 'New tables tonight. {name} sits on the left, everyone else wherever.', vi: 'Tối nay xếp bàn mới. {name} ngồi bên trái, còn lại ai ngồi đâu tùy.' },
  // Daniel's Thursday conversation club
  { host: 'school', kind: 'together', text: "Tonight's topic is good news. {name} has a new {mate}, I hear.", vi: 'Chủ đề tối nay là tin vui. Nghe nói {name} có {mate} mới.' },
  { host: 'school', kind: 'wedding', text: 'Our topic tonight is weddings, for rather obvious reasons. Congratulations, {name}!', vi: 'Chủ đề tối nay là đám cưới, vì lý do khá rõ ràng. Chúc mừng {name}!' },
  { host: 'school', kind: 'separated', text: "We'll keep tonight's topic light. Our thoughts are with {name}, quietly.", vi: 'Tối nay mình chọn chủ đề nhẹ nhàng thôi. Chúng ta lặng lẽ nghĩ tới {name}.' },
  { host: 'school', kind: 'divorced', text: "Find any seat you like tonight. {name}'s {mate} is welcome, as is everyone.", vi: 'Tối nay ngồi đâu cũng được. {mate} của {name} vẫn được chào đón, như mọi người.' },
  // Emma's Friday dinner
  { host: 'cafe', kind: 'together', text: "Dessert's on me tonight, for {name} and {name}'s new {mate}!", vi: 'Tối nay món tráng miệng tôi mời, mừng {name} và {mate} mới của {name}!' },
  { host: 'cafe', kind: 'wedding', text: "A married couple at the long table! Cheers to {name} and {name}'s {mate}!", vi: 'Có một cặp vợ chồng ở bàn dài! Chúc mừng {name} và {mate} của {name}!' },
  { host: 'cafe', kind: 'separated', text: "Sit anywhere, everyone. I've kept a plate for {name}, just in case.", vi: 'Mọi người ngồi đâu cũng được. Tôi để phần một đĩa cho {name}, phòng khi cần.' },
  { host: 'cafe', kind: 'divorced', text: "I've set two long tables tonight. {name} can choose either one.", vi: 'Tối nay tôi kê hai bàn dài. {name} muốn ngồi bàn nào cũng được.' },
  // Tom's Saturday market
  { host: 'board', kind: 'together', text: "Um, hi, everyone. Flowers half price for {name} and {name}'s {mate}!", vi: 'Ừm, chào mọi người. Hoa giảm nửa giá cho {name} và {mate} của {name}!' },
  { host: 'board', kind: 'wedding', text: "Um, the market's open! And, um, congratulations to {name} and {name}'s {mate}.", vi: 'Ừm, chợ mở rồi! Và, ừm, chúc mừng {name} và {mate} của {name}.' },
  { host: 'board', kind: 'separated', text: "Um, the market's open. And, um, we're all thinking of {name}.", vi: 'Ừm, chợ mở rồi. Và, ừm, ai cũng đang nghĩ tới {name}.' },
  { host: 'board', kind: 'divorced', text: 'Um, I moved some stalls. Plenty of room for {name}, and everyone.', vi: 'Ừm, tôi dời vài sạp. Đủ chỗ cho {name}, và cho mọi người.' },
];

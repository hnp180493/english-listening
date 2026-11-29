// What each resident says about the learner's life when the learner stops by (core/town/gossip.ts lifeGreeting;
// docs/marriage-plan.md §5): 'glad' in the week after a wedding or a remarriage, 'after' while the learner is separated
// or for 14 days after a divorce. Fixed text in the resident's own voice (a Gemini clip each): no placeholder, no name
// of the partner. `sided` (Emma, Mia, Leo, Tom only): said only when their own close friend is the ex, leaning
// gently to "my friend"; every other 'after' is neutral and kind, said to anybody.

import type { LifeGreeting } from '../../core/town/gossip';

export const LIFE_GREETINGS: readonly LifeGreeting[] = [
  // Leo: direct
  { placeId: 'square', slot: 'glad', id: 'square-hi-l1', text: 'Congratulations, buddy! Married life looks good on you.', vi: 'Chúc mừng nhé! Trông hợp với cuộc sống vợ chồng ghê.' },
  { placeId: 'square', slot: 'after', sided: true, id: 'square-hi-l2', text: "Hey. My friend's having a hard time. Go easy, okay?", vi: 'Chào. Bạn tôi đang khó khăn lắm. Nhẹ nhàng thôi nhé?' },
  // Emma: always busy
  { placeId: 'cafe', slot: 'glad', id: 'cafe-hi-l1', text: 'Congratulations! Your first coffee as newlyweds is on me.', vi: 'Chúc mừng! Ly cà phê đầu tiên sau cưới, tôi mời.' },
  { placeId: 'cafe', slot: 'after', sided: true, id: 'cafe-hi-l2', text: "Hi. The usual? My friend's been very quiet lately.", vi: 'Chào. Như mọi khi chứ? Dạo này bạn tôi trầm hẳn đi.' },
  // Mia: karaoke, talks around things
  { placeId: 'friend', slot: 'glad', id: 'friend-hi-l1', text: "Congratulations! I'm singing you a love song on Thursday!", vi: 'Chúc mừng! Tối thứ Năm tôi sẽ hát tặng một bài tình ca!' },
  { placeId: 'friend', slot: 'after', sided: true, id: 'friend-hi-l2', text: 'Hey. Some songs are sad. My friend keeps playing one.', vi: 'Chào. Có những bài hát buồn lắm. Bạn tôi cứ nghe đi nghe lại một bài.' },
  // Grace: the town's grandma, the mediator
  { placeId: 'home', slot: 'glad', id: 'home-hi-l1', text: 'Congratulations, dear. Be patient with each other, always.', vi: 'Chúc mừng cháu. Lúc nào cũng phải kiên nhẫn với nhau nhé.' },
  { placeId: 'home', slot: 'after', id: 'home-hi-l2', text: 'Hello, dear. Come in for tea whenever you need to talk.', vi: 'Chào cháu. Cần tâm sự thì cứ ghé uống trà nhé.' },
  // Ben: bad jokes
  { placeId: 'shop', slot: 'glad', id: 'shop-hi-l1', text: 'Congratulations! Marriage is like my jokes. Better with time.', vi: 'Chúc mừng! Hôn nhân giống mấy câu đùa của tôi. Càng lâu càng hay.' },
  { placeId: 'shop', slot: 'after', id: 'shop-hi-l2', text: 'Hey. No jokes today. Take whatever you need, okay?', vi: 'Chào. Hôm nay không đùa đâu. Cần gì cứ lấy nhé?' },
  // Sarah: organised, dates and times
  { placeId: 'office', slot: 'glad', id: 'office-hi-l1', text: "Congratulations! Your anniversary's already in my calendar.", vi: 'Chúc mừng! Ngày kỷ niệm đã có trong lịch của tôi rồi.' },
  { placeId: 'office', slot: 'after', id: 'office-hi-l2', text: 'Hey. If you need a quiet hour, my office is free.', vi: 'Chào. Nếu cần một tiếng yên tĩnh, văn phòng tôi đang trống.' },
  // Daniel: British understatement
  { placeId: 'school', slot: 'glad', id: 'school-hi-l1', text: "Congratulations. Rather good news, I'd say. Splendid, actually.", vi: 'Chúc mừng. Tin khá là tốt đấy. Thật ra là tuyệt vời.' },
  { placeId: 'school', slot: 'after', id: 'school-hi-l2', text: "Hello. A rough week, I imagine. The kettle's on.", vi: 'Chào. Chắc là một tuần khó khăn. Nước pha trà đang sôi đấy.' },
  // Sam: three words at a time
  { placeId: 'station', slot: 'glad', id: 'station-hi-l1', text: 'Hey! Married now. Congrats. Really happy.', vi: 'Này! Cưới rồi. Chúc mừng. Mừng thật.' },
  { placeId: 'station', slot: 'after', id: 'station-hi-l2', text: "Hey. Tough times. I'm here.", vi: 'Này. Khó khăn quá. Có tôi đây.' },
  // Kim: the doctor, fast
  { placeId: 'clinic', slot: 'glad', id: 'clinic-hi-l1', text: "Congratulations! Sleep well, eat well, be happy. Doctor's orders!", vi: 'Chúc mừng! Ngủ đủ, ăn đủ, sống vui nhé. Lệnh bác sĩ đấy!' },
  { placeId: 'clinic', slot: 'after', id: 'clinic-hi-l2', text: 'Hi. You look tired. Are you sleeping at all?', vi: 'Chào. Trông mệt lắm. Có ngủ được chút nào không?' },
  // Zoe: film language
  { placeId: 'cinema', slot: 'glad', id: 'cinema-hi-l1', text: 'Congratulations! Your story got its happy ending. Roll the credits!', vi: 'Chúc mừng! Câu chuyện có kết có hậu rồi. Chạy chữ thôi!' },
  { placeId: 'cinema', slot: 'after', id: 'cinema-hi-l2', text: 'Hey. Every good film has a hard middle part.', vi: 'Này. Bộ phim hay nào cũng có đoạn giữa khó khăn.' },
  // Max: Australian, kind; been through it with Zoe
  { placeId: 'phone', slot: 'glad', id: 'phone-hi-l1', text: 'Congrats, mate! Stoked for you, truly.', vi: 'Chúc mừng nhé! Mừng cho bạn, thật lòng đấy.' },
  { placeId: 'phone', slot: 'after', id: 'phone-hi-l2', text: 'Hey, mate. Been there myself. It gets easier, I promise.', vi: 'Chào bạn. Tôi cũng từng trải qua. Rồi sẽ nhẹ dần, tôi hứa.' },
  // Lily: stressed, runs
  { placeId: 'park', slot: 'glad', id: 'park-hi-l1', text: "Congratulations! Finally, some good news this week. I'm so happy!", vi: 'Chúc mừng! Cuối cùng tuần này cũng có tin vui. Tôi mừng lắm!' },
  { placeId: 'park', slot: 'after', id: 'park-hi-l2', text: 'Oh, hi. Want to come for a run? It helps.', vi: 'Ồ, chào. Đi chạy bộ với tôi không? Đỡ hơn đấy.' },
  // Tom: "um", shy
  { placeId: 'board', slot: 'glad', id: 'board-hi-l1', text: "Um, congratulations! I put it on the board. Hope that's okay.", vi: 'Ừm, chúc mừng! Tôi ghi lên bảng tin rồi. Mong là không sao.' },
  { placeId: 'board', slot: 'after', sided: true, id: 'board-hi-l2', text: "Oh, um, hi. My friend's, um, not doing great.", vi: 'Ồ, ừm, chào. Bạn tôi, ừm, không ổn lắm.' },
];

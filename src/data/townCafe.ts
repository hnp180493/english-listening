// "Phụ quầy cà phê" (docs/town.md §16): what the residents order at Emma's counter (contract: core/town/cafeTypes.ts).
// Ten orders each for the twelve residents who are not behind the counter: 1–4 level 1 (one thing, said plainly),
// 5–8 level 2 (two kinds or a number), 9–10 level 3 (a change of mind, a "no / not", an order for somebody else, or
// near sound-alikes side by side: `items` is what ends up on the tray). Only the twelve tiles are ever named as food
// or drink, and every name maps to one tile ("tea" alone = `tea`, "latte" alone = `latte`, never a bare "coffee").
// Each resident orders the way they talk in their arc (data/stories): Grace's "dear", Daniel's polite British, Max's
// "mate", Sam's iced latte, Kim's and Lily's green tea. Ids are stable; never renumber.
import type { CafeBasket, CafeOrder, CafeReaction, CafeTier } from '../core/town/cafeTypes';

export const CAFE_ORDERS: readonly CafeOrder[] = [
  // square · Leo
  { id: 'cf-square-1', placeId: 'square', level: 1, text: 'Hey! Can I get a latte, please?', vi: 'Chào! Cho tôi một ly latte nhé?', items: { latte: 1 } },
  { id: 'cf-square-2', placeId: 'square', level: 1, text: "I'll just have a sandwich today, thanks.", vi: 'Hôm nay tôi lấy một cái bánh kẹp thôi, cảm ơn.', items: { sandwich: 1 } },
  { id: 'cf-square-3', placeId: 'square', level: 1, text: 'Could I grab a bottle of water real quick?', vi: 'Cho tôi lấy nhanh một chai nước được không?', items: { water: 1 } },
  { id: 'cf-square-4', placeId: 'square', level: 1, text: "One orange juice for me, please. I'm kinda thirsty.", vi: 'Cho tôi một ly nước cam nhé. Tôi hơi khát.', items: { 'orange-juice': 1 } },
  { id: 'cf-square-5', placeId: 'square', level: 2, text: "Two lattes and a muffin, please. Tom's waiting outside.", vi: 'Hai ly latte và một cái bánh muffin nhé. Tom đang đợi ngoài kia.', items: { latte: 2, muffin: 1 } },
  { id: 'cf-square-6', placeId: 'square', level: 2, text: 'Lemme get three waters for the clean-up crew.', vi: 'Cho tôi ba chai nước cho đội dọn dẹp.', items: { water: 3 } },
  { id: 'cf-square-7', placeId: 'square', level: 2, text: "I'll have a black coffee and a cookie, thanks.", vi: 'Tôi lấy một ly cà phê đen và một cái bánh quy, cảm ơn.', items: { 'black-coffee': 1, cookie: 1 } },
  { id: 'cf-square-8', placeId: 'square', level: 2, text: 'Can I get a sandwich and a couple of orange juices?', vi: 'Cho tôi một cái bánh kẹp và hai ly nước cam được không?', items: { sandwich: 1, 'orange-juice': 2 } },
  { id: 'cf-square-9', placeId: 'square', level: 3, text: 'A latte, please. Actually, no, make that an iced latte.', vi: 'Một ly latte nhé. À mà thôi, đổi thành latte đá đi.', items: { 'iced-latte': 1 } },
  { id: 'cf-square-10', placeId: 'square', level: 3, text: 'Black coffee for me. Oh, and Sam wants an iced tea, not a tea.', vi: 'Tôi một ly cà phê đen. À, còn Sam muốn trà đá, không phải trà nóng.', items: { 'black-coffee': 1, 'iced-tea': 1 } },

  // friend · Mia
  { id: 'cf-friend-1', placeId: 'friend', level: 1, text: 'Hi! Can I have an iced tea, please?', vi: 'Chào! Cho mình một ly trà đá nhé?', items: { 'iced-tea': 1 } },
  { id: 'cf-friend-2', placeId: 'friend', level: 1, text: "Ooh, I'll take a slice of lemon cake.", vi: 'Ôi, mình lấy một miếng bánh chanh.', items: { 'lemon-cake': 1 } },
  { id: 'cf-friend-3', placeId: 'friend', level: 1, text: 'Just a cookie for me today, please.', vi: 'Hôm nay mình chỉ lấy một cái bánh quy thôi.', items: { cookie: 1 } },
  { id: 'cf-friend-4', placeId: 'friend', level: 1, text: 'Okay, I really need a latte right now.', vi: 'Thật sự là mình cần một ly latte ngay bây giờ.', items: { latte: 1 } },
  { id: 'cf-friend-5', placeId: 'friend', level: 2, text: 'An iced latte and a slice of lemon cake, please!', vi: 'Một ly latte đá và một miếng bánh chanh nhé!', items: { 'iced-latte': 1, 'lemon-cake': 1 } },
  { id: 'cf-friend-6', placeId: 'friend', level: 2, text: "Can I get two iced teas? One's for a friend.", vi: 'Cho mình hai ly trà đá nhé? Một ly cho bạn mình.', items: { 'iced-tea': 2 } },
  { id: 'cf-friend-7', placeId: 'friend', level: 2, text: "I'll have an orange juice and, um, two cookies.", vi: 'Mình lấy một ly nước cam và, ừm, hai cái bánh quy.', items: { 'orange-juice': 1, cookie: 2 } },
  { id: 'cf-friend-8', placeId: 'friend', level: 2, text: "Three slices of lemon cake, please. Don't judge me.", vi: 'Ba miếng bánh chanh nhé. Đừng có cười mình.', items: { 'lemon-cake': 3 } },
  { id: 'cf-friend-9', placeId: 'friend', level: 3, text: 'A muffin, please. No, wait, a cookie. Yeah, just the cookie.', vi: 'Một cái bánh muffin nhé. Khoan, bánh quy đi. Ừ, chỉ bánh quy thôi.', items: { cookie: 1 } },
  { id: 'cf-friend-10', placeId: 'friend', level: 3, text: 'Two lattes... no, sorry, one latte and one green tea.', vi: 'Hai ly latte... à không, xin lỗi, một latte và một trà xanh.', items: { latte: 1, 'green-tea': 1 } },

  // home · Grace
  { id: 'cf-home-1', placeId: 'home', level: 1, text: 'Morning, dear. A cup of tea, please.', vi: 'Chào cháu. Cho bà một tách trà nhé.', items: { tea: 1 } },
  { id: 'cf-home-2', placeId: 'home', level: 1, text: 'Could I have a muffin, dear? They smell lovely.', vi: 'Cho bà một cái bánh muffin nhé cháu? Thơm quá.', items: { muffin: 1 } },
  { id: 'cf-home-3', placeId: 'home', level: 1, text: 'Just a slice of lemon cake for me, please.', vi: 'Bà chỉ lấy một miếng bánh chanh thôi.', items: { 'lemon-cake': 1 } },
  { id: 'cf-home-4', placeId: 'home', level: 1, text: 'I rather fancy an orange juice today, dear.', vi: 'Hôm nay bà lại thèm một ly nước cam, cháu ạ.', items: { 'orange-juice': 1 } },
  { id: 'cf-home-5', placeId: 'home', level: 2, text: "I'll have a cup of tea and a cookie, dear.", vi: 'Cho bà một tách trà và một cái bánh quy nhé cháu.', items: { tea: 1, cookie: 1 } },
  { id: 'cf-home-6', placeId: 'home', level: 2, text: "Three muffins, please, dear. They're for the neighbors.", vi: 'Ba cái bánh muffin nhé cháu. Bà mua cho hàng xóm.', items: { muffin: 3 } },
  { id: 'cf-home-7', placeId: 'home', level: 2, text: "I'd like a sandwich and a bottle of water, please.", vi: 'Bà lấy một cái bánh kẹp và một chai nước nhé.', items: { sandwich: 1, water: 1 } },
  { id: 'cf-home-8', placeId: 'home', level: 2, text: 'Could I have two slices of lemon cake and a tea?', vi: 'Cho bà hai miếng bánh chanh và một tách trà được không?', items: { 'lemon-cake': 2, tea: 1 } },
  { id: 'cf-home-9', placeId: 'home', level: 3, text: 'Tea for two, dear, and nothing to eat today.', vi: 'Trà cho hai người nhé cháu, hôm nay bà không ăn gì.', items: { tea: 2 } },
  { id: 'cf-home-10', placeId: 'home', level: 3, text: 'A green tea... oh no, not green, dear. Just a cup of tea.', vi: 'Một tách trà xanh... ôi không, không phải trà xanh đâu cháu. Trà thường thôi.', items: { tea: 1 } },

  // shop · Ben
  { id: 'cf-shop-1', placeId: 'shop', level: 1, text: "Just a black coffee, please. It's been a long morning.", vi: 'Cho tôi một ly cà phê đen thôi. Sáng nay dài quá.', items: { 'black-coffee': 1 } },
  { id: 'cf-shop-2', placeId: 'shop', level: 1, text: "Can I get a muffin before they're all gone?", vi: 'Cho tôi một cái bánh muffin trước khi hết sạch nhé?', items: { muffin: 1 } },
  { id: 'cf-shop-3', placeId: 'shop', level: 1, text: "I'll have a sandwich, please. I skipped lunch again.", vi: 'Tôi lấy một cái bánh kẹp. Tôi lại bỏ bữa trưa rồi.', items: { sandwich: 1 } },
  { id: 'cf-shop-4', placeId: 'shop', level: 1, text: "One cookie, please. Don't tell my customers.", vi: 'Một cái bánh quy nhé. Đừng mách khách của tôi.', items: { cookie: 1 } },
  { id: 'cf-shop-5', placeId: 'shop', level: 2, text: 'A black coffee and a muffin, same as always.', vi: 'Một ly cà phê đen và một cái bánh muffin, như mọi khi.', items: { 'black-coffee': 1, muffin: 1 } },
  { id: 'cf-shop-6', placeId: 'shop', level: 2, text: "Two sandwiches, please. Yes, they're both for me.", vi: 'Hai cái bánh kẹp nhé. Ừ, cả hai đều của tôi.', items: { sandwich: 2 } },
  { id: 'cf-shop-7', placeId: 'shop', level: 2, text: "I'll take a latte and a couple of cookies.", vi: 'Tôi lấy một ly latte và hai cái bánh quy.', items: { latte: 1, cookie: 2 } },
  { id: 'cf-shop-8', placeId: 'shop', level: 2, text: 'Can I get three orange juices for game night?', vi: 'Cho tôi ba ly nước cam cho tối chơi cờ nhé?', items: { 'orange-juice': 3 } },
  { id: 'cf-shop-9', placeId: 'shop', level: 3, text: 'A cookie... no, a muffin. No! Okay, the cookie. Final answer.', vi: 'Một cái bánh quy... không, bánh muffin. Không! Thôi, bánh quy. Chốt.', items: { cookie: 1 } },
  { id: 'cf-shop-10', placeId: 'shop', level: 3, text: 'A sandwich, and no muffin today, just a bottle of water.', vi: 'Một cái bánh kẹp, hôm nay không lấy muffin, chỉ một chai nước thôi.', items: { sandwich: 1, water: 1 } },

  // office · Sarah
  { id: 'cf-office-1', placeId: 'office', level: 1, text: "Quick, a black coffee, please. I've got a meeting.", vi: 'Nhanh giúp tôi một ly cà phê đen. Tôi sắp họp.', items: { 'black-coffee': 1 } },
  { id: 'cf-office-2', placeId: 'office', level: 1, text: "Can I just grab a sandwich? I'm in a rush.", vi: 'Cho tôi lấy một cái bánh kẹp thôi nhé? Tôi đang vội.', items: { sandwich: 1 } },
  { id: 'cf-office-3', placeId: 'office', level: 1, text: 'A slice of lemon cake, please. I deserve it.', vi: 'Một miếng bánh chanh nhé. Tôi đáng được thưởng.', items: { 'lemon-cake': 1 } },
  { id: 'cf-office-4', placeId: 'office', level: 1, text: "I'll have a latte, thanks. It's been a day.", vi: 'Tôi lấy một ly latte, cảm ơn. Hôm nay mệt thật.', items: { latte: 1 } },
  { id: 'cf-office-5', placeId: 'office', level: 2, text: "Two black coffees, please. One's for my boss.", vi: 'Hai ly cà phê đen nhé. Một ly cho sếp tôi.', items: { 'black-coffee': 2 } },
  { id: 'cf-office-6', placeId: 'office', level: 2, text: "A latte and a sandwich, and I'm out of here.", vi: 'Một ly latte và một cái bánh kẹp, rồi tôi đi ngay.', items: { latte: 1, sandwich: 1 } },
  { id: 'cf-office-7', placeId: 'office', level: 2, text: 'Could I get three lattes for the team?', vi: 'Cho tôi ba ly latte cho cả nhóm được không?', items: { latte: 3 } },
  { id: 'cf-office-8', placeId: 'office', level: 2, text: 'I need a black coffee and two muffins, please.', vi: 'Tôi cần một ly cà phê đen và hai cái bánh muffin.', items: { 'black-coffee': 1, muffin: 2 } },
  { id: 'cf-office-9', placeId: 'office', level: 3, text: "A black coffee. Wait, I've had three. Make it an orange juice.", vi: 'Một ly cà phê đen. Khoan, tôi uống ba ly rồi. Đổi thành nước cam đi.', items: { 'orange-juice': 1 } },
  { id: 'cf-office-10', placeId: 'office', level: 3, text: 'Two lattes, please. One hot, and the other one an iced latte.', vi: 'Hai ly latte nhé. Một ly nóng, ly còn lại là latte đá.', items: { latte: 1, 'iced-latte': 1 } },

  // school · Daniel
  { id: 'cf-school-1', placeId: 'school', level: 1, text: 'Good afternoon. Might I have a cup of tea?', vi: 'Chào em. Cho thầy một tách trà được không?', items: { tea: 1 } },
  { id: 'cf-school-2', placeId: 'school', level: 1, text: "Could I have a sandwich, if it's no trouble?", vi: 'Cho thầy một cái bánh kẹp nhé, nếu không phiền em?', items: { sandwich: 1 } },
  { id: 'cf-school-3', placeId: 'school', level: 1, text: "I'd rather like a slice of lemon cake, please.", vi: 'Thầy muốn một miếng bánh chanh, em nhé.', items: { 'lemon-cake': 1 } },
  { id: 'cf-school-4', placeId: 'school', level: 1, text: 'Could I trouble you for a black coffee?', vi: 'Phiền em cho thầy một ly cà phê đen nhé?', items: { 'black-coffee': 1 } },
  { id: 'cf-school-5', placeId: 'school', level: 2, text: "Two teas, please. I've a student joining me.", vi: 'Cho thầy hai tách trà nhé. Có một học trò ngồi cùng thầy.', items: { tea: 2 } },
  { id: 'cf-school-6', placeId: 'school', level: 2, text: 'A tea and a muffin would be lovely, thank you.', vi: 'Một tách trà và một cái bánh muffin thì tuyệt, cảm ơn em.', items: { tea: 1, muffin: 1 } },
  { id: 'cf-school-7', placeId: 'school', level: 2, text: "I'll have a sandwich and an orange juice, please.", vi: 'Thầy lấy một cái bánh kẹp và một ly nước cam nhé.', items: { sandwich: 1, 'orange-juice': 1 } },
  { id: 'cf-school-8', placeId: 'school', level: 2, text: "Three cookies, please. They're for the conversation club.", vi: 'Ba cái bánh quy nhé. Thầy mua cho câu lạc bộ hội thoại.', items: { cookie: 3 } },
  { id: 'cf-school-9', placeId: 'school', level: 3, text: 'A nice tea, please. Not an iced tea, a nice hot one.', vi: 'Một tách trà ngon nhé. Không phải trà đá, mà trà nóng.', items: { tea: 1 } },
  { id: 'cf-school-10', placeId: 'school', level: 3, text: 'Two teas and a cookie. Sorry, make that two cookies.', vi: 'Hai tách trà và một cái bánh quy. Xin lỗi, cho thầy hai cái bánh quy.', items: { tea: 2, cookie: 2 } },

  // station · Sam
  { id: 'cf-station-1', placeId: 'station', level: 1, text: "Morning! An iced latte, please. I can't start without one.", vi: 'Chào buổi sáng! Một ly latte đá nhé. Thiếu nó tôi không bắt đầu ngày được.', items: { 'iced-latte': 1 } },
  { id: 'cf-station-2', placeId: 'station', level: 1, text: 'Can I get a muffin? I missed breakfast.', vi: 'Cho tôi một cái bánh muffin nhé? Tôi lỡ bữa sáng.', items: { muffin: 1 } },
  { id: 'cf-station-3', placeId: 'station', level: 1, text: "Just a bottle of water, please. It's hot out there.", vi: 'Cho tôi một chai nước thôi. Ngoài kia nóng quá.', items: { water: 1 } },
  { id: 'cf-station-4', placeId: 'station', level: 1, text: "I'll grab a sandwich before the next bus comes.", vi: 'Tôi lấy một cái bánh kẹp trước khi chuyến xe sau tới.', items: { sandwich: 1 } },
  { id: 'cf-station-5', placeId: 'station', level: 2, text: "An iced latte and a cookie. That's my whole break.", vi: 'Một ly latte đá và một cái bánh quy. Giờ nghỉ của tôi chỉ có thế.', items: { 'iced-latte': 1, cookie: 1 } },
  { id: 'cf-station-6', placeId: 'station', level: 2, text: 'Two black coffees for the drivers, please.', vi: 'Hai ly cà phê đen cho mấy anh tài xế nhé.', items: { 'black-coffee': 2 } },
  { id: 'cf-station-7', placeId: 'station', level: 2, text: 'Lemme get a sandwich and two waters.', vi: 'Cho tôi một cái bánh kẹp và hai chai nước.', items: { sandwich: 1, water: 2 } },
  { id: 'cf-station-8', placeId: 'station', level: 2, text: 'Can I have an iced tea and a couple of muffins?', vi: 'Cho tôi một ly trà đá và hai cái bánh muffin nhé?', items: { 'iced-tea': 1, muffin: 2 } },
  { id: 'cf-station-9', placeId: 'station', level: 3, text: 'Not a latte, an iced latte. And a water for Chip.', vi: 'Không phải latte nóng, mà latte đá. Thêm một chai nước cho Chip.', items: { 'iced-latte': 1, water: 1 } },
  { id: 'cf-station-10', placeId: 'station', level: 3, text: 'Three iced lattes... no, sorry, two. And one iced tea.', vi: 'Ba ly latte đá... à không, xin lỗi, hai thôi. Và một ly trà đá.', items: { 'iced-latte': 2, 'iced-tea': 1 } },

  // clinic · Kim
  { id: 'cf-clinic-1', placeId: 'clinic', level: 1, text: 'Hi! A green tea, please. You know me.', vi: 'Chào! Một ly trà xanh nhé. Bạn biết tôi mà.', items: { 'green-tea': 1 } },
  { id: 'cf-clinic-2', placeId: 'clinic', level: 1, text: 'Could I get a water, please? I just went running.', vi: 'Cho tôi một chai nước nhé? Tôi vừa chạy bộ xong.', items: { water: 1 } },
  { id: 'cf-clinic-3', placeId: 'clinic', level: 1, text: "One slice of lemon cake, please. I can't resist.", vi: 'Một miếng bánh chanh nhé. Tôi không cưỡng lại được.', items: { 'lemon-cake': 1 } },
  { id: 'cf-clinic-4', placeId: 'clinic', level: 1, text: 'Just an orange juice for me, thanks.', vi: 'Tôi chỉ lấy một ly nước cam thôi, cảm ơn.', items: { 'orange-juice': 1 } },
  { id: 'cf-clinic-5', placeId: 'clinic', level: 2, text: 'A green tea and a slice of lemon cake, please.', vi: 'Một ly trà xanh và một miếng bánh chanh nhé.', items: { 'green-tea': 1, 'lemon-cake': 1 } },
  { id: 'cf-clinic-6', placeId: 'clinic', level: 2, text: "Two green teas, please. I'm here for a while.", vi: 'Hai ly trà xanh nhé. Tôi ngồi đây một lúc lâu đấy.', items: { 'green-tea': 2 } },
  { id: 'cf-clinic-7', placeId: 'clinic', level: 2, text: "A muffin and a bottle of water, please. Doctor's orders.", vi: 'Một cái bánh muffin và một chai nước nhé. Lệnh của bác sĩ đấy.', items: { muffin: 1, water: 1 } },
  { id: 'cf-clinic-8', placeId: 'clinic', level: 2, text: 'Three bottles of water for the clinic, please.', vi: 'Ba chai nước cho phòng khám nhé.', items: { water: 3 } },
  { id: 'cf-clinic-9', placeId: 'clinic', level: 3, text: 'No iced latte for me, ever. Just a green tea.', vi: 'Tôi thì không bao giờ uống latte đá. Chỉ một ly trà xanh thôi.', items: { 'green-tea': 1 } },
  { id: 'cf-clinic-10', placeId: 'clinic', level: 3, text: 'A green tea for me, and an iced latte for Sam, not for me.', vi: 'Tôi một ly trà xanh, còn latte đá là cho Sam, không phải cho tôi.', items: { 'green-tea': 1, 'iced-latte': 1 } },

  // cinema · Zoe
  { id: 'cf-cinema-1', placeId: 'cinema', level: 1, text: 'Hey! One iced tea, please.', vi: 'Chào! Một ly trà đá nhé.', items: { 'iced-tea': 1 } },
  { id: 'cf-cinema-2', placeId: 'cinema', level: 1, text: 'Can I get a cookie? Like, right now?', vi: 'Cho tôi một cái bánh quy nhé? Kiểu, ngay bây giờ?', items: { cookie: 1 } },
  { id: 'cf-cinema-3', placeId: 'cinema', level: 1, text: "I'll have a latte. Long night at the cinema.", vi: 'Tôi lấy một ly latte. Tối qua ở rạp dài quá.', items: { latte: 1 } },
  { id: 'cf-cinema-4', placeId: 'cinema', level: 1, text: "Could I grab a muffin, please? I'm starving.", vi: 'Cho tôi lấy một cái bánh muffin nhé? Tôi đói lả rồi.', items: { muffin: 1 } },
  { id: 'cf-cinema-5', placeId: 'cinema', level: 2, text: 'An iced tea and a cookie, please. Movie snacks.', vi: 'Một ly trà đá và một cái bánh quy nhé. Đồ ăn xem phim.', items: { 'iced-tea': 1, cookie: 1 } },
  { id: 'cf-cinema-6', placeId: 'cinema', level: 2, text: 'Two muffins and an iced tea. Lunch of champions.', vi: 'Hai cái bánh muffin và một ly trà đá. Bữa trưa của nhà vô địch.', items: { muffin: 2, 'iced-tea': 1 } },
  { id: 'cf-cinema-7', placeId: 'cinema', level: 2, text: 'Can I get a water and two sandwiches? Max is on his way.', vi: 'Cho tôi một chai nước và hai cái bánh kẹp nhé? Max đang tới.', items: { water: 1, sandwich: 2 } },
  { id: 'cf-cinema-8', placeId: 'cinema', level: 2, text: "A latte and a slice of lemon cake. I'm editing all night.", vi: 'Một ly latte và một miếng bánh chanh. Tôi dựng phim cả đêm nay.', items: { latte: 1, 'lemon-cake': 1 } },
  { id: 'cf-cinema-9', placeId: 'cinema', level: 3, text: 'An iced tea... wait, no. An iced latte. I need to stay awake.', vi: 'Một ly trà đá... khoan, không. Latte đá đi. Tôi cần tỉnh táo.', items: { 'iced-latte': 1 } },
  { id: 'cf-cinema-10', placeId: 'cinema', level: 3, text: 'Two muffins. Actually, no, one muffin and one cookie.', vi: 'Hai cái bánh muffin. À mà thôi, một bánh muffin và một bánh quy.', items: { muffin: 1, cookie: 1 } },

  // phone · Max
  { id: 'cf-phone-1', placeId: 'phone', level: 1, text: 'Hey, mate! An iced latte, thanks.', vi: 'Chào bạn! Cho tôi một ly latte đá nhé.', items: { 'iced-latte': 1 } },
  { id: 'cf-phone-2', placeId: 'phone', level: 1, text: "Reckon I'll have a sandwich, thanks.", vi: 'Chắc tôi lấy một cái bánh kẹp, cảm ơn.', items: { sandwich: 1 } },
  { id: 'cf-phone-3', placeId: 'phone', level: 1, text: 'Can I grab a black coffee, mate? Big arvo ahead.', vi: 'Cho tôi một ly cà phê đen nhé? Chiều nay nhiều việc lắm.', items: { 'black-coffee': 1 } },
  { id: 'cf-phone-4', placeId: 'phone', level: 1, text: 'Just a water for me, thanks heaps.', vi: 'Tôi chỉ lấy một chai nước thôi, cảm ơn nhiều.', items: { water: 1 } },
  { id: 'cf-phone-5', placeId: 'phone', level: 2, text: 'Righto, an iced latte and a muffin for me.', vi: 'Được rồi, cho tôi một ly latte đá và một cái bánh muffin.', items: { 'iced-latte': 1, muffin: 1 } },
  { id: 'cf-phone-6', placeId: 'phone', level: 2, text: "Two iced lattes, mate. One's for Zoe.", vi: 'Hai ly latte đá nhé. Một ly cho Zoe.', items: { 'iced-latte': 2 } },
  { id: 'cf-phone-7', placeId: 'phone', level: 2, text: 'A black coffee and two cookies, thanks. Long day of repairs.', vi: 'Một ly cà phê đen và hai cái bánh quy, cảm ơn. Sửa máy cả ngày nay.', items: { 'black-coffee': 1, cookie: 2 } },
  { id: 'cf-phone-8', placeId: 'phone', level: 2, text: "Three muffins, thanks. They're for my video, I swear.", vi: 'Ba cái bánh muffin, cảm ơn. Để quay video đấy, thề luôn.', items: { muffin: 3 } },
  { id: 'cf-phone-9', placeId: 'phone', level: 3, text: 'A black coffee... nah, scratch that. An iced latte, thanks.', vi: 'Một ly cà phê đen... à thôi, bỏ đi. Cho tôi latte đá, cảm ơn.', items: { 'iced-latte': 1 } },
  { id: 'cf-phone-10', placeId: 'phone', level: 3, text: 'An iced latte for me, and Zoe wants an iced tea, not a latte.', vi: 'Tôi một ly latte đá, còn Zoe muốn trà đá, không phải latte.', items: { 'iced-latte': 1, 'iced-tea': 1 } },

  // park · Lily
  { id: 'cf-park-1', placeId: 'park', level: 1, text: 'Hi. Could I have a green tea, please?', vi: 'Chào bạn. Cho mình một ly trà xanh được không?', items: { 'green-tea': 1 } },
  { id: 'cf-park-2', placeId: 'park', level: 1, text: 'Just a muffin for me, please.', vi: 'Mình chỉ lấy một cái bánh muffin thôi.', items: { muffin: 1 } },
  { id: 'cf-park-3', placeId: 'park', level: 1, text: "Can I get an iced tea? It's so sunny today.", vi: 'Cho mình một ly trà đá nhé? Hôm nay nắng quá.', items: { 'iced-tea': 1 } },
  { id: 'cf-park-4', placeId: 'park', level: 1, text: "I'd love a sandwich, if that's okay.", vi: 'Mình muốn một cái bánh kẹp, nếu được.', items: { sandwich: 1 } },
  { id: 'cf-park-5', placeId: 'park', level: 2, text: 'A green tea and a cookie, please. Thank you so much.', vi: 'Một ly trà xanh và một cái bánh quy nhé. Cảm ơn bạn nhiều.', items: { 'green-tea': 1, cookie: 1 } },
  { id: 'cf-park-6', placeId: 'park', level: 2, text: "Two bottles of water, please. One's for Pip.", vi: 'Hai chai nước nhé. Một chai cho Pip.', items: { water: 2 } },
  { id: 'cf-park-7', placeId: 'park', level: 2, text: "I'll have an orange juice and a muffin, thanks.", vi: 'Mình lấy một ly nước cam và một cái bánh muffin, cảm ơn.', items: { 'orange-juice': 1, muffin: 1 } },
  { id: 'cf-park-8', placeId: 'park', level: 2, text: "Two sandwiches and a green tea, please. It's a picnic.", vi: 'Hai cái bánh kẹp và một ly trà xanh nhé. Mình đi dã ngoại.', items: { sandwich: 2, 'green-tea': 1 } },
  { id: 'cf-park-9', placeId: 'park', level: 3, text: 'A latte... oh, no, I quit. A green tea, please.', vi: 'Một ly latte... ôi không, mình bỏ rồi. Cho mình trà xanh nhé.', items: { 'green-tea': 1 } },
  { id: 'cf-park-10', placeId: 'park', level: 3, text: 'Green tea for me, and a black coffee for Tom. Not for me!', vi: 'Mình uống trà xanh, còn cà phê đen là cho Tom. Không phải cho mình đâu!', items: { 'green-tea': 1, 'black-coffee': 1 } },

  // board · Tom
  { id: 'cf-board-1', placeId: 'board', level: 1, text: 'Hi there! A slice of lemon cake, please.', vi: 'Chào bạn! Một miếng bánh chanh nhé.', items: { 'lemon-cake': 1 } },
  { id: 'cf-board-2', placeId: 'board', level: 1, text: 'Can I get a black coffee? Big meeting tonight.', vi: 'Cho tôi một ly cà phê đen nhé? Tối nay có buổi họp lớn.', items: { 'black-coffee': 1 } },
  { id: 'cf-board-3', placeId: 'board', level: 1, text: "I'll have a tea, please. Nothing fancy.", vi: 'Tôi lấy một tách trà. Không cần gì cầu kỳ.', items: { tea: 1 } },
  { id: 'cf-board-4', placeId: 'board', level: 1, text: "One sandwich, please. I've been putting up posters all day.", vi: 'Một cái bánh kẹp nhé. Tôi dán áp phích cả ngày nay.', items: { sandwich: 1 } },
  { id: 'cf-board-5', placeId: 'board', level: 2, text: 'Three teas for the volunteers, please.', vi: 'Ba tách trà cho nhóm tình nguyện nhé.', items: { tea: 3 } },
  { id: 'cf-board-6', placeId: 'board', level: 2, text: "Black coffee and some lemon cake. It's on my list.", vi: 'Cà phê đen và bánh chanh. Có ghi trong danh sách của tôi.', items: { 'black-coffee': 1, 'lemon-cake': 1 } },
  { id: 'cf-board-7', placeId: 'board', level: 2, text: "Let's see my list: two lattes and two muffins.", vi: 'Để xem danh sách nào: hai ly latte và hai cái bánh muffin.', items: { latte: 2, muffin: 2 } },
  { id: 'cf-board-8', placeId: 'board', level: 2, text: 'Could I get a couple of orange juices and a cookie?', vi: 'Cho tôi hai ly nước cam và một cái bánh quy được không?', items: { 'orange-juice': 2, cookie: 1 } },
  { id: 'cf-board-9', placeId: 'board', level: 3, text: "My list says three teas. Sorry, it's two teas and one iced tea.", vi: 'Danh sách ghi ba tách trà. Xin lỗi, là hai trà nóng và một trà đá.', items: { tea: 2, 'iced-tea': 1 } },
  { id: 'cf-board-10', placeId: 'board', level: 3, text: 'A latte for Leo, a tea for me, and no lemon cake today.', vi: 'Một ly latte cho Leo, một tách trà cho tôi, hôm nay không lấy bánh chanh.', items: { latte: 1, tea: 1 } },
];

// ───────────────────────── 2026-12-15: a menu that opens up, harder tiers, regulars ─────────────────────────
//
// Eight more orders for each of the twelve (ids cf-<place>-11 … 18; clips: the optional group `cafe-menu`):
//   11 tier 2 (a new item) · 12 tier 3 ("not a …", a near sound-alike) · 13 tier 4 (three things, a long line) ·
//   14 tier 4 (the menu's second stage) · 15 tier 5 (a second line, `then`: "Actually, make that …") ·
//   16 tier 6 (fast, reductions, up to four things, the last stage) · 17 and 18 a regular's own way (chat; 18 with a
//   second line): only from a resident who has been here a few times (cafe.ts REGULAR_VISITS).
// The tray is always what the words come to; the test in core/town/cafe.test.ts reads every one of them again with a
// small interpreter (numbers, "no / not / instead of", the correction after "make that / actually / wait"). No "the
// usual" nor "same as last time": nothing here depends on a memory the game cannot spell out. The customer never names
// the learner (they do not know who they are; Emma stands beside them).
const more = (placeId: string, n: number, tier: CafeTier, text: string, vi: string, items: CafeBasket, extra: Pick<CafeOrder, 'then' | 'regular'> = {}): CafeOrder => ({
  id: `cf-${placeId}-${n}`,
  placeId,
  level: Math.min(3, tier) as CafeOrder['level'],
  tier,
  text,
  vi,
  items,
  ...extra,
});
const R = { regular: true } as const;

const MORE_1: readonly CafeOrder[] = [
  // square · Leo
  more('square', 11, 2, 'Hey! A cappuccino and a croissant, please.', 'Chào! Cho tôi một ly cappuccino và một cái croissant nhé.', { cappuccino: 1, croissant: 1 }),
  more('square', 12, 3, 'A lemonade, please. Not a lemon cake, just the drink.', 'Cho tôi một ly nước chanh. Không phải bánh chanh, chỉ đồ uống thôi.', { lemonade: 1 }),
  more('square', 13, 4, 'Can I get two cappuccinos, a brownie and a cookie for the crew?', 'Cho tôi hai ly cappuccino, một cái bánh brownie và một cái bánh quy cho cả đội nhé?', { cappuccino: 2, brownie: 1, cookie: 1 }),
  more('square', 14, 4, "Let me get a hot chocolate, a bagel and two waters. It's freezing.", 'Cho tôi một ly sô-cô-la nóng, một cái bánh bagel và hai chai nước. Lạnh cóng luôn.', { 'hot-chocolate': 1, bagel: 1, water: 2 }),
  more('square', 15, 5, 'Two smoothies and a salad, please.', 'Hai ly sinh tố và một phần salad nhé.', { smoothie: 3, salad: 1 }, { then: { text: 'Oh, actually, make that three smoothies.', vi: 'Ôi, thật ra cho tôi ba ly sinh tố nhé.' } }),
  more('square', 16, 6, 'Lemme get a large latte with an extra shot, and a croissant. Big day.', 'Cho tôi một ly latte cỡ lớn thêm một shot, và một cái croissant. Hôm nay bận lắm.', { 'large-latte': 1, 'extra-shot': 1, croissant: 1 }),
  more('square', 17, 3, "Hi! Good to see you again. I'll have a cappuccino, not an iced latte. It's cold out.", 'Chào! Vui được gặp lại. Cho tôi một ly cappuccino, không phải latte đá. Ngoài trời lạnh.', { cappuccino: 1 }, R),
  more('square', 18, 5, 'Hey! Long time, no see. A latte and a brownie for me.', 'Chào! Lâu quá không gặp. Cho tôi một ly latte và một cái bánh brownie.', { latte: 1, brownie: 2 }, { ...R, then: { text: 'Oh wait, make that two brownies.', vi: 'Ồ khoan, cho tôi hai cái bánh brownie.' } }),

  // friend · Mia
  more('friend', 11, 2, 'Ooh, a lemonade and a brownie, please!', 'Ôi, cho mình một ly nước chanh và một cái bánh brownie nhé!', { lemonade: 1, brownie: 1 }),
  more('friend', 12, 3, 'A brownie, please. Not a cookie, they look the same. Sorry!', 'Cho mình một cái bánh brownie. Không phải bánh quy, hai thứ nhìn giống nhau. Xin lỗi nhé!', { brownie: 1 }),
  more('friend', 13, 4, 'Hi! A cappuccino, a croissant and a slice of lemon cake, please.', 'Chào! Cho mình một ly cappuccino, một cái croissant và một miếng bánh chanh nhé.', { cappuccino: 1, croissant: 1, 'lemon-cake': 1 }),
  more('friend', 14, 4, "Can I have a smoothie, a salad and two cookies? I'm being healthy. Kind of.", 'Cho mình một ly sinh tố, một phần salad và hai cái bánh quy nhé? Mình đang ăn lành mạnh. Kiểu vậy.', { smoothie: 1, salad: 1, cookie: 2 }),
  more('friend', 15, 5, 'A hot chocolate and a bagel, please!', 'Cho mình một ly sô-cô-la nóng và một cái bánh bagel nhé!', { smoothie: 1, bagel: 1 }, { then: { text: 'Oh, wait, no. Make it a smoothie instead of the hot chocolate.', vi: 'Ôi khoan, không. Đổi thành sinh tố, đừng lấy sô-cô-la nóng.' } }),
  more('friend', 16, 6, "Gonna need a latte with oat milk, a croissant and a large iced tea. Don't ask.", 'Mình cần một ly latte với sữa yến mạch, một cái croissant và một ly trà đá cỡ lớn. Đừng hỏi.', { latte: 1, 'oat-milk': 1, croissant: 1, 'large-iced-tea': 1 }),
  more('friend', 17, 3, 'Hi! I told my friends about this place. A lemonade for me, not a cappuccino.', 'Chào! Mình kể với bạn bè về chỗ này rồi đó. Cho mình một ly nước chanh, không phải cappuccino.', { lemonade: 1 }, R),
  more('friend', 18, 5, "Hi! Guess who's back? A smoothie and a brownie, please.", 'Chào! Đoán xem ai quay lại nè? Cho mình một ly sinh tố và một cái bánh brownie nhé.', { smoothie: 1, brownie: 2 }, { ...R, then: { text: 'Ooh, and make that two brownies!', vi: 'Ôi, và cho mình hai cái brownie nhé!' } }),

  // home · Grace
  more('home', 11, 2, 'Could I have a cappuccino and a croissant, dear? They smell lovely.', 'Cho bà một ly cappuccino và một cái croissant nhé cháu? Thơm quá.', { cappuccino: 1, croissant: 1 }),
  more('home', 12, 3, 'A lemonade, please, dear. Not lemon cake, I had that yesterday.', 'Cho bà một ly nước chanh nhé cháu. Không lấy bánh chanh, hôm qua bà ăn rồi.', { lemonade: 1 }),
  more('home', 13, 4, "I'll have a cup of tea, a croissant and a brownie, dear.", 'Bà lấy một tách trà, một cái croissant và một cái bánh brownie nhé cháu.', { tea: 1, croissant: 1, brownie: 1 }),
  more('home', 14, 4, 'Three cups of hot chocolate for my grandchildren, dear, and a bagel for me.', 'Ba tách sô-cô-la nóng cho các cháu của bà, và một cái bánh bagel cho bà nhé.', { 'hot-chocolate': 3, bagel: 1 }),
  more('home', 15, 5, 'A cup of tea and two salads, please, dear.', 'Cho bà một tách trà và hai phần salad nhé cháu.', { tea: 1, salad: 1 }, { then: { text: "Oh dear, I mean one salad. I'm not that hungry.", vi: 'Ôi, ý bà là một phần salad thôi. Bà không đói lắm.' } }),
  more('home', 16, 6, 'Do add an extra shot to my large latte, dear, and a smoothie as well.', 'Cho thêm một shot vào ly latte cỡ lớn của bà nhé cháu, và thêm một ly sinh tố nữa.', { 'large-latte': 1, 'extra-shot': 1, smoothie: 1 }),
  more('home', 17, 3, 'Hello again, dear. You always remember me. A tea and a croissant, no brownie today.', 'Chào cháu. Cháu lúc nào cũng nhớ bà. Một tách trà và một cái croissant, hôm nay không lấy brownie.', { tea: 1, croissant: 1 }, R),
  more('home', 18, 5, "Hello, dear. Lovely weather again, isn't it? Two teas and a croissant, please.", 'Chào cháu. Trời đẹp quá nhỉ? Cho bà hai tách trà và một cái croissant nhé.', { tea: 1, croissant: 1 }, { ...R, then: { text: "Oh, actually, make that one tea. My friend isn't coming.", vi: 'Ồ, thật ra bà chỉ lấy một tách trà thôi. Bạn bà không đến.' } }),

  // shop · Ben
  more('shop', 11, 2, 'A black coffee and a brownie, please. Quiet morning.', 'Cho tôi một ly cà phê đen và một cái bánh brownie. Sáng nay vắng.', { 'black-coffee': 1, brownie: 1 }),
  more('shop', 12, 3, 'A cappuccino, please. No, not a latte, I want the foam.', 'Cho tôi một ly cappuccino. Không, không phải latte, tôi muốn có lớp bọt.', { cappuccino: 1 }),
  more('shop', 13, 4, "Two croissants, a cappuccino and a muffin, please. Shop's busy today.", 'Hai cái croissant, một ly cappuccino và một cái bánh muffin nhé. Hôm nay cửa hàng đông.', { croissant: 2, cappuccino: 1, muffin: 1 }),
  more('shop', 14, 4, "I'll take a smoothie, two bagels and a water. Lunch rush.", 'Tôi lấy một ly sinh tố, hai cái bánh bagel và một chai nước. Giờ ăn trưa đông khách.', { smoothie: 1, bagel: 2, water: 1 }),
  more('shop', 15, 5, 'A sandwich and a lemonade, please.', 'Cho tôi một cái bánh kẹp và một ly nước chanh nhé.', { salad: 1, lemonade: 1 }, { then: { text: 'Hang on, make that a salad instead of the sandwich.', vi: 'Khoan đã, đổi thành salad, đừng lấy bánh kẹp.' } }),
  more('shop', 16, 6, 'Gimme a large iced tea and a bagel, and, uh, a large latte with an extra shot for later.', 'Cho tôi một ly trà đá cỡ lớn và một cái bánh bagel, và, ờ, một ly latte cỡ lớn thêm một shot để lát nữa uống.', { 'large-iced-tea': 1, bagel: 1, 'large-latte': 1, 'extra-shot': 1 }),
  more('shop', 17, 3, "Morning. A black coffee and a croissant, please. No muffin today, I'm trying to behave.", 'Chào buổi sáng. Cho tôi một ly cà phê đen và một cái croissant. Hôm nay không lấy muffin, tôi đang cố ăn kiêng.', { 'black-coffee': 1, croissant: 1 }, R),
  more('shop', 18, 5, 'Morning. Slow day at the shop. A cappuccino and a cookie, please.', 'Chào buổi sáng. Hôm nay cửa hàng vắng. Cho tôi một ly cappuccino và một cái bánh quy.', { cappuccino: 1, cookie: 2 }, { ...R, then: { text: "Oh, and make that two cookies. One's for the dog.", vi: 'Ồ, và cho tôi hai cái bánh quy. Một cái cho con chó.' } }),

  // office · Sarah
  more('office', 11, 2, "Quick, a brownie and a lemonade, please. I'm late.", 'Nhanh giúp tôi một cái bánh brownie và một ly nước chanh. Tôi trễ rồi.', { brownie: 1, lemonade: 1 }),
  more('office', 12, 3, 'A cappuccino, please. Not a tea, I need real coffee. Quickly.', 'Cho tôi một ly cappuccino. Không phải trà, tôi cần cà phê thật. Nhanh giúp tôi.', { cappuccino: 1 }),
  more('office', 13, 4, 'Two cappuccinos and a croissant for the team, please. Meeting in five.', 'Hai ly cappuccino và một cái croissant cho cả nhóm nhé. Năm phút nữa họp.', { cappuccino: 2, croissant: 1 }),
  more('office', 14, 4, 'I need a salad, a smoothie and two bagels. Working lunch, no time.', 'Tôi cần một phần salad, một ly sinh tố và hai cái bánh bagel. Ăn trưa lúc làm việc, không có thời gian.', { salad: 1, smoothie: 1, bagel: 2 }),
  more('office', 15, 5, 'A cappuccino and two croissants, please.', 'Cho tôi một ly cappuccino và hai cái croissant nhé.', { cappuccino: 1, croissant: 3 }, { then: { text: 'Wait, make it three croissants. The boss just walked in.', vi: 'Khoan, cho tôi ba cái croissant. Sếp vừa bước vào.' } }),
  more('office', 16, 6, "Gonna need a large latte, an extra shot, and a large iced tea. Don't judge.", 'Tôi cần một ly latte cỡ lớn, thêm một shot, và một ly trà đá cỡ lớn. Đừng phán xét tôi.', { 'large-latte': 1, 'extra-shot': 1, 'large-iced-tea': 1 }),
  more('office', 17, 3, 'Hi! Thanks for always being quick with my order. A cappuccino, no croissant today.', 'Chào! Cảm ơn vì lúc nào cũng làm nhanh cho tôi. Một ly cappuccino, hôm nay không lấy croissant.', { cappuccino: 1 }, R),
  more('office', 18, 5, 'Hi. Crazy week again. A cappuccino and a salad, please.', 'Chào. Lại một tuần điên rồ. Cho tôi một ly cappuccino và một phần salad.', { lemonade: 1, salad: 1 }, { ...R, then: { text: 'Actually, make that a lemonade, not a cappuccino.', vi: 'Thật ra, đổi thành nước chanh, không phải cappuccino.' } }),

  // school · Daniel
  more('school', 11, 2, 'Good afternoon. Might I have a cappuccino and a brownie?', 'Chào em. Cho thầy một ly cappuccino và một cái bánh brownie được không?', { cappuccino: 1, brownie: 1 }),
  more('school', 12, 3, "A lemonade, if you please. Not a lemon cake, I'm afraid I've had enough cake.", 'Cho thầy một ly nước chanh, em nhé. Không phải bánh chanh, thầy ăn bánh đủ rồi.', { lemonade: 1 }),
  more('school', 13, 4, 'Could I trouble you for two croissants, a cappuccino and a cup of tea?', 'Phiền em cho thầy hai cái croissant, một ly cappuccino và một tách trà nhé?', { croissant: 2, cappuccino: 1, tea: 1 }),
  more('school', 14, 4, "I'd like a salad, a bagel and a smoothie, please. It's for a working lunch.", 'Thầy muốn một phần salad, một cái bánh bagel và một ly sinh tố. Để ăn trưa lúc làm việc.', { salad: 1, bagel: 1, smoothie: 1 }),
  more('school', 15, 5, 'A cup of tea and a croissant, please.', 'Cho thầy một tách trà và một cái croissant nhé.', { tea: 1, croissant: 2 }, { then: { text: 'Terribly sorry, I mean two croissants. The students are hungry.', vi: 'Thành thật xin lỗi, ý thầy là hai cái croissant. Các em học trò đang đói.' } }),
  more('school', 16, 6, 'I shall have a large latte with oat milk and an extra shot, and a bagel, please.', 'Thầy lấy một ly latte cỡ lớn với sữa yến mạch và thêm một shot, và một cái bánh bagel nhé.', { 'large-latte': 1, 'oat-milk': 1, 'extra-shot': 1, bagel: 1 }),
  more('school', 17, 3, 'Good afternoon. The students speak so well of your café. A tea and a brownie, please, not a cappuccino.', 'Chào em. Học trò thầy khen quán em lắm. Cho thầy một tách trà và một cái brownie, không phải cappuccino.', { tea: 1, brownie: 1 }, R),
  more('school', 18, 5, 'Good afternoon again. Lovely to be back. A cappuccino and a croissant, please.', 'Chào em, lại gặp nhau. Vui được quay lại. Cho thầy một ly cappuccino và một cái croissant nhé.', { cappuccino: 2, croissant: 1 }, { ...R, then: { text: 'Do forgive me, make that two cappuccinos.', vi: 'Xin thứ lỗi, cho thầy hai ly cappuccino.' } }),

  // station · Sam
  more('station', 11, 2, 'Morning! An iced latte and a croissant, please.', 'Chào buổi sáng! Cho tôi một ly latte đá và một cái croissant nhé.', { 'iced-latte': 1, croissant: 1 }),
  more('station', 12, 3, "A lemonade, please. No iced latte today, it's too cold.", 'Cho tôi một ly nước chanh. Hôm nay không uống latte đá, lạnh quá.', { lemonade: 1 }),
  more('station', 13, 4, 'Two iced lattes, a brownie and a muffin before the bus comes.', 'Hai ly latte đá, một cái bánh brownie và một cái bánh muffin trước khi xe buýt tới.', { 'iced-latte': 2, brownie: 1, muffin: 1 }),
  more('station', 14, 4, 'Can I get an iced latte, a smoothie and two bagels? Long ride ahead.', 'Cho tôi một ly latte đá, một ly sinh tố và hai cái bánh bagel nhé? Đi đường dài.', { 'iced-latte': 1, smoothie: 1, bagel: 2 }),
  more('station', 15, 5, 'An iced latte and a salad, please.', 'Cho tôi một ly latte đá và một phần salad nhé.', { 'hot-chocolate': 1, salad: 1 }, { then: { text: 'Oh wait, make that a hot chocolate. Not iced.', vi: 'Ồ khoan, đổi thành sô-cô-la nóng. Không phải đồ uống đá.' } }),
  more('station', 16, 6, 'Lemme get a large iced tea, a large latte and an extra shot. Gonna be a long shift.', 'Cho tôi một ly trà đá cỡ lớn, một ly latte cỡ lớn và thêm một shot. Ca làm hôm nay dài lắm.', { 'large-iced-tea': 1, 'large-latte': 1, 'extra-shot': 1 }),
  more('station', 17, 3, 'Hey! My bus is late again. An iced latte and a cookie, no croissant today.', 'Chào! Xe buýt của tôi lại trễ. Cho tôi một ly latte đá và một cái bánh quy, hôm nay không lấy croissant.', { 'iced-latte': 1, cookie: 1 }, R),
  more('station', 18, 5, 'Hey! Got a minute before my bus. A lemonade and a croissant, please.', 'Chào! Tôi còn chút thời gian trước khi xe buýt tới. Cho tôi một ly nước chanh và một cái croissant.', { 'hot-chocolate': 1, croissant: 1 }, { ...R, then: { text: 'Actually, make that a hot chocolate.', vi: 'Thật ra, đổi thành sô-cô-la nóng.' } }),

  // clinic · Kim
  more('clinic', 11, 2, 'Hi! A green tea and a lemonade, please.', 'Chào! Cho tôi một ly trà xanh và một ly nước chanh nhé.', { 'green-tea': 1, lemonade: 1 }),
  more('clinic', 12, 3, "Just a croissant, please. No brownie, I'm being good.", 'Tôi chỉ lấy một cái croissant. Không lấy brownie, tôi đang ngoan.', { croissant: 1 }),
  more('clinic', 13, 4, 'Two lemonades, a green tea and a croissant for the waiting room, please.', 'Hai ly nước chanh, một ly trà xanh và một cái croissant cho phòng chờ nhé.', { lemonade: 2, 'green-tea': 1, croissant: 1 }),
  more('clinic', 14, 4, "I'll have a salad, a smoothie and a bottle of water, please. Doctor's orders.", 'Tôi lấy một phần salad, một ly sinh tố và một chai nước. Lệnh của bác sĩ đấy.', { salad: 1, smoothie: 1, water: 1 }),
  more('clinic', 15, 5, 'A green tea and a salad, please.', 'Cho tôi một ly trà xanh và một phần salad nhé.', { 'green-tea': 2, salad: 1 }, { then: { text: 'Oh, wait. Make that two green teas. A patient joined me.', vi: 'Ồ, khoan. Cho tôi hai ly trà xanh. Có một bệnh nhân ngồi cùng tôi.' } }),
  more('clinic', 16, 6, 'Can I get a large iced tea, an oat milk and a croissant? Gonna be a long night shift.', 'Cho tôi một ly trà đá cỡ lớn, một phần sữa yến mạch và một cái croissant nhé? Ca đêm dài lắm.', { 'large-iced-tea': 1, 'oat-milk': 1, croissant: 1 }),
  more('clinic', 17, 3, 'Hi! The nurses love your café. A green tea and a croissant, no brownie.', 'Chào! Các y tá mê quán này lắm. Cho tôi một ly trà xanh và một cái croissant, không lấy brownie.', { 'green-tea': 1, croissant: 1 }, R),
  more('clinic', 18, 5, 'Hi! Quiet in the clinic today. A smoothie and a bagel, please.', 'Chào! Hôm nay phòng khám yên ắng. Cho tôi một ly sinh tố và một cái bánh bagel.', { 'green-tea': 1, bagel: 1 }, { ...R, then: { text: 'Sorry, make that a green tea instead of the smoothie.', vi: 'Xin lỗi, đổi thành trà xanh, đừng lấy sinh tố.' } }),

  // cinema · Zoe
  more('cinema', 11, 2, 'Hey! A cappuccino and a brownie. Movie snacks.', 'Chào! Một ly cappuccino và một cái bánh brownie. Đồ ăn xem phim.', { cappuccino: 1, brownie: 1 }),
  more('cinema', 12, 3, "One lemonade, please. Not a lemon cake, I'm editing, I need a drink.", 'Cho tôi một ly nước chanh. Không phải bánh chanh, tôi đang dựng phim, tôi cần uống gì đó.', { lemonade: 1 }),
  more('cinema', 13, 4, 'Two croissants, a cappuccino and a cookie. Film night with Max.', 'Hai cái croissant, một ly cappuccino và một cái bánh quy. Tối xem phim với Max.', { croissant: 2, cappuccino: 1, cookie: 1 }),
  more('cinema', 14, 4, 'Can I get a bagel, a smoothie and two lemonades? Max is on his way.', 'Cho tôi một cái bánh bagel, một ly sinh tố và hai ly nước chanh nhé? Max đang tới.', { bagel: 1, smoothie: 1, lemonade: 2 }),
  more('cinema', 15, 5, 'A smoothie and a croissant, please.', 'Cho tôi một ly sinh tố và một cái croissant nhé.', { 'hot-chocolate': 1, croissant: 1 }, { then: { text: 'Oh, wait, make that a hot chocolate. Not a smoothie.', vi: 'Ồ khoan, đổi thành sô-cô-la nóng. Không phải sinh tố.' } }),
  more('cinema', 16, 6, 'Lemme get a large latte with an extra shot and oat milk, and a brownie. Editing all night.', 'Cho tôi một ly latte cỡ lớn thêm một shot và một phần sữa yến mạch, và một cái brownie. Dựng phim cả đêm.', { 'large-latte': 1, 'extra-shot': 1, 'oat-milk': 1, brownie: 1 }),
  more('cinema', 17, 3, 'Hey! Rough night at the cinema. A cappuccino and a brownie, no cookie.', 'Chào! Đêm qua ở rạp mệt thật. Cho tôi một ly cappuccino và một cái brownie, không lấy bánh quy.', { cappuccino: 1, brownie: 1 }, R),
  more('cinema', 18, 5, 'Hey! Guess what, I finished the film. A lemonade and a croissant!', 'Chào! Đoán xem, tôi dựng xong phim rồi. Cho tôi một ly nước chanh và một cái croissant!', { lemonade: 2, croissant: 1 }, { ...R, then: { text: 'Oh, and make that two lemonades. Max is here.', vi: 'Ồ, và cho tôi hai ly nước chanh. Max cũng tới rồi.' } }),

  // phone · Max
  more('phone', 11, 2, 'Righto, a cappuccino and a brownie for me, mate.', 'Được rồi, cho tôi một ly cappuccino và một cái bánh brownie nhé, bạn.', { cappuccino: 1, brownie: 1 }),
  more('phone', 12, 3, "A lemonade, mate. Not a lemon cake, I'm watching my weight. Sort of.", 'Cho tôi một ly nước chanh nhé. Không lấy bánh chanh, tôi đang giữ cân. Kiểu vậy.', { lemonade: 1 }),
  more('phone', 13, 4, "Three brownies and a cappuccino, thanks mate. It's for the repair crew.", 'Ba cái bánh brownie và một ly cappuccino, cảm ơn bạn. Cho đội sửa máy.', { brownie: 3, cappuccino: 1 }),
  more('phone', 14, 4, "Reckon I'll have a smoothie, a bagel and a hot chocolate, thanks. Big arvo ahead.", 'Chắc tôi lấy một ly sinh tố, một cái bánh bagel và một ly sô-cô-la nóng, cảm ơn. Chiều nay nhiều việc lắm.', { smoothie: 1, bagel: 1, 'hot-chocolate': 1 }),
  more('phone', 15, 5, 'Two lemonades and a salad, thanks, mate.', 'Hai ly nước chanh và một phần salad, cảm ơn bạn.', { lemonade: 1, salad: 1 }, { then: { text: "Actually, make it one lemonade. Zoe's not coming.", vi: 'Thật ra cho tôi một ly nước chanh thôi. Zoe không tới.' } }),
  more('phone', 16, 6, 'Gimme a large iced tea, a large latte and an extra shot, mate. Big night on the radio.', 'Cho tôi một ly trà đá cỡ lớn, một ly latte cỡ lớn và thêm một shot nhé. Tối nay phát thanh dài lắm.', { 'large-iced-tea': 1, 'large-latte': 1, 'extra-shot': 1 }),
  more('phone', 17, 3, 'Hey! Good to see you again, mate. A black coffee and a brownie, not a smoothie.', 'Chào! Vui được gặp lại bạn. Cho tôi một ly cà phê đen và một cái brownie, không phải sinh tố.', { 'black-coffee': 1, brownie: 1 }, R),
  more('phone', 18, 5, "Hey! The phone's quiet for once. A cappuccino and a bagel, thanks.", 'Chào! Lâu lắm điện thoại mới im. Cho tôi một ly cappuccino và một cái bánh bagel, cảm ơn.', { cappuccino: 1, bagel: 2 }, { ...R, then: { text: "Actually, make that two bagels. Sam's coming too.", vi: 'Thật ra cho tôi hai cái bánh bagel. Sam cũng tới.' } }),

  // park · Lily
  more('park', 11, 2, 'Hi. A lemonade and a croissant, please.', 'Chào bạn. Cho mình một ly nước chanh và một cái croissant nhé.', { lemonade: 1, croissant: 1 }),
  more('park', 12, 3, 'Just a green tea, please. No cappuccino for me, thank you.', 'Mình chỉ lấy một ly trà xanh thôi. Mình không uống cappuccino, cảm ơn bạn.', { 'green-tea': 1 }),
  more('park', 13, 4, "A green tea, a brownie and two croissants, please. It's for a picnic.", 'Một ly trà xanh, một cái bánh brownie và hai cái croissant nhé. Để đi dã ngoại.', { 'green-tea': 1, brownie: 1, croissant: 2 }),
  more('park', 14, 4, "Could I have a salad, a bagel and a smoothie? I'm on my way to the park.", 'Cho mình một phần salad, một cái bánh bagel và một ly sinh tố được không? Mình đang trên đường ra công viên.', { salad: 1, bagel: 1, smoothie: 1 }),
  more('park', 15, 5, 'A green tea and a salad for me, please.', 'Cho mình một ly trà xanh và một phần salad nhé.', { 'green-tea': 1, bagel: 1 }, { then: { text: "Oh, I'm sorry, make that a bagel instead of the salad.", vi: 'Ôi, xin lỗi, đổi thành bánh bagel, đừng lấy salad.' } }),
  more('park', 16, 6, "Can I get a large latte with oat milk, and a hot chocolate? They're both for the picnic.", 'Cho mình một ly latte cỡ lớn với sữa yến mạch, và một ly sô-cô-la nóng nhé? Cả hai là để đi dã ngoại.', { 'large-latte': 1, 'oat-milk': 1, 'hot-chocolate': 1 }),
  more('park', 17, 3, 'Hi. I always feel calm here. A green tea and a croissant, no brownie today.', 'Chào bạn. Ở đây mình lúc nào cũng thấy bình yên. Cho mình một ly trà xanh và một cái croissant, hôm nay không lấy brownie.', { 'green-tea': 1, croissant: 1 }, R),
  more('park', 18, 5, 'Hi. The park is beautiful today. A lemonade and a bagel, please.', 'Chào bạn. Hôm nay công viên đẹp lắm. Cho mình một ly nước chanh và một cái bánh bagel nhé.', { lemonade: 2, bagel: 1 }, { ...R, then: { text: 'Oh, and make that two lemonades. Pip is thirsty.', vi: 'Ồ, và cho mình hai ly nước chanh. Pip khát nước.' } }),

  // board · Tom
  more('board', 11, 2, "A cappuccino and a brownie, please. It's on my list.", 'Cho tôi một ly cappuccino và một cái bánh brownie. Có ghi trong danh sách của tôi.', { cappuccino: 1, brownie: 1 }),
  more('board', 12, 3, 'Let me check my list. A lemon cake, not a lemonade, please.', 'Để tôi xem lại danh sách. Cho tôi một miếng bánh chanh, không phải nước chanh.', { 'lemon-cake': 1 }),
  more('board', 13, 4, 'Two croissants, a cappuccino and a brownie for the volunteers, please.', 'Hai cái croissant, một ly cappuccino và một cái brownie cho nhóm tình nguyện nhé.', { croissant: 2, cappuccino: 1, brownie: 1 }),
  more('board', 14, 4, 'My list: a smoothie, a salad, and two bagels. Please tick them off.', 'Danh sách của tôi: một ly sinh tố, một phần salad và hai cái bánh bagel. Nhớ đánh dấu giúp tôi.', { smoothie: 1, salad: 1, bagel: 2 }),
  more('board', 15, 5, 'Two teas and a croissant, please.', 'Cho tôi hai tách trà và một cái croissant nhé.', { tea: 3, croissant: 1 }, { then: { text: 'Sorry, wrong line. Make that three teas.', vi: 'Xin lỗi, tôi đọc nhầm dòng. Cho tôi ba tách trà.' } }),
  more('board', 16, 6, 'Lemme see: a large latte, a large iced tea, an extra shot, and an oat milk. Gonna be a long meeting.', 'Để tôi xem: một ly latte cỡ lớn, một ly trà đá cỡ lớn, thêm một shot, và một phần sữa yến mạch. Cuộc họp sẽ dài lắm.', { 'large-latte': 1, 'large-iced-tea': 1, 'extra-shot': 1, 'oat-milk': 1 }),
  more('board', 17, 3, 'Hello! The volunteers love your café. A cappuccino and a lemon cake, no cookie.', 'Chào bạn! Nhóm tình nguyện mê quán này lắm. Cho tôi một ly cappuccino và một miếng bánh chanh, không lấy bánh quy.', { cappuccino: 1, 'lemon-cake': 1 }, R),
  more('board', 18, 5, 'Hello again! Busy week for the board. A tea and a croissant, please.', 'Chào bạn, lại gặp nhau! Tuần này bảng tin bận lắm. Cho tôi một tách trà và một cái croissant nhé.', { tea: 1, croissant: 3 }, { ...R, then: { text: 'Oh, and make that three croissants for my team.', vi: 'Ồ, và cho tôi ba cái croissant cho nhóm của tôi.' } }),
];

// ───────────────────────── what the customer says back ─────────────────────────
//
// Three thanks for a right tray, three for a wrong one, one for a customer who waited too long, per resident, in their
// own way of talking (clips: the optional group `cafe-reactions`, connected only). A few words to one sentence; the
// panel shows the line, and for a wrong tray the order's reveal as before.
const react = (placeId: string, kind: CafeReaction['kind'], n: number, text: string, vi: string): CafeReaction => ({ id: `cr-${placeId}-${kind[0]}${n}`, placeId, kind, text, vi });

const BASE_REACTIONS: readonly CafeReaction[] = [
  // square · Leo
  react('square', 'thanks', 1, "Awesome, thanks! That's perfect.", 'Tuyệt, cảm ơn! Đúng rồi đó.'),
  react('square', 'thanks', 2, "Great, that's just what I wanted.", 'Hay quá, đúng món tôi muốn.'),
  react('square', 'thanks', 3, "You're the best, thanks a lot!", 'Bạn tuyệt nhất, cảm ơn nhiều!'),
  react('square', 'nope', 1, "Hmm, that's not what I asked for.", 'Hừm, đây không phải món tôi gọi.'),
  react('square', 'nope', 2, "Wait, that's not my order, is it?", 'Khoan, đây đâu phải món của tôi, đúng không?'),
  react('square', 'nope', 3, 'Oops, I think you misheard me.', 'Ối, chắc bạn nghe nhầm rồi.'),
  react('square', 'late', 1, "Sorry, I can't wait any longer.", 'Xin lỗi, tôi không đợi thêm được nữa.'),

  // friend · Mia
  react('friend', 'thanks', 1, 'Yay, thank you so much!', 'Yeah, cảm ơn bạn nhiều!'),
  react('friend', 'thanks', 2, 'Ooh, that looks perfect!', 'Ôi, trông hoàn hảo luôn!'),
  react('friend', 'thanks', 3, 'You got it exactly right, thanks!', 'Bạn làm đúng y chang, cảm ơn nhé!'),
  react('friend', 'nope', 1, "Um, that's not what I ordered.", 'Ừm, đây không phải món mình gọi.'),
  react('friend', 'nope', 2, "Oh no, that's not mine!", 'Ôi không, cái này không phải của mình!'),
  react('friend', 'nope', 3, "Hmm, I didn't ask for that.", 'Hừm, mình đâu có gọi món này.'),
  react('friend', 'late', 1, 'Sorry, I have to run! Bye!', 'Xin lỗi, mình phải chạy rồi! Tạm biệt!'),

  // home · Grace
  react('home', 'thanks', 1, 'Lovely, thank you, dear.', 'Tuyệt quá, cảm ơn cháu.'),
  react('home', 'thanks', 2, "That's just right, dear. Bless you.", 'Đúng rồi cháu ạ. Cầu trời phù hộ cháu.'),
  react('home', 'thanks', 3, "Thank you, dear. You're very kind.", 'Cảm ơn cháu. Cháu tốt bụng quá.'),
  react('home', 'nope', 1, "Oh dear, that's not quite what I asked for.", 'Ôi, cái này không phải món bà gọi đâu cháu.'),
  react('home', 'nope', 2, "I don't think that's mine, dear.", 'Bà nghĩ đây không phải của bà đâu cháu.'),
  react('home', 'nope', 3, "Oh, no, dear. That isn't right.", 'Ôi không, cháu ơi. Cái này không đúng.'),
  react('home', 'late', 1, "Oh dear, I can't wait any longer.", 'Ôi, bà không đợi thêm được nữa.'),

  // shop · Ben
  react('shop', 'thanks', 1, "Thanks. That's exactly right.", 'Cảm ơn. Đúng y chang.'),
  react('shop', 'thanks', 2, 'Good, you got it right.', 'Tốt, bạn làm đúng rồi.'),
  react('shop', 'thanks', 3, 'Perfect. Thanks, that helps.', 'Hoàn hảo. Cảm ơn, đúng lúc quá.'),
  react('shop', 'nope', 1, "No, that's not my order.", 'Không, đây không phải món của tôi.'),
  react('shop', 'nope', 2, "That's not what I asked for, sorry.", 'Xin lỗi, đây không phải món tôi gọi.'),
  react('shop', 'nope', 3, "Hold on, that's wrong.", 'Khoan, cái này sai rồi.'),
  react('shop', 'late', 1, "I can't wait. The shop won't open itself.", 'Tôi không đợi được. Cửa hàng đâu tự mở cửa.'),

  // office · Sarah
  react('office', 'thanks', 1, 'Perfect, thanks. Just in time.', 'Hoàn hảo, cảm ơn. Vừa kịp lúc.'),
  react('office', 'thanks', 2, "Great, that's right. Thanks!", 'Tốt, đúng rồi. Cảm ơn!'),
  react('office', 'thanks', 3, "Thank you, you're a lifesaver.", 'Cảm ơn bạn, bạn cứu tôi rồi.'),
  react('office', 'nope', 1, "No, no, that's not my order.", 'Không, không, đây không phải món của tôi.'),
  react('office', 'nope', 2, "That's wrong, and I'm in a rush.", 'Cái này sai rồi, mà tôi đang vội.'),
  react('office', 'nope', 3, "Hmm, that's not what I said.", 'Hừm, tôi đâu có nói vậy.'),
  react('office', 'late', 1, "I'm sorry, I'm late. I have to go.", 'Xin lỗi, tôi trễ rồi. Tôi phải đi.'),

  // school · Daniel
  react('school', 'thanks', 1, 'Splendid, thank you very much.', 'Tuyệt vời, cảm ơn em nhiều.'),
  react('school', 'thanks', 2, 'Quite right. Thank you.', 'Hoàn toàn đúng. Cảm ơn em.'),
  react('school', 'thanks', 3, "Lovely, that's exactly it. Cheers.", 'Tuyệt, đúng y như thế. Cảm ơn em.'),
  react('school', 'nope', 1, "I'm afraid that isn't quite right.", 'Tiếc là cái này chưa đúng em ạ.'),
  react('school', 'nope', 2, "Hmm, I don't think that's mine.", 'Hừm, thầy nghĩ đây không phải của thầy.'),
  react('school', 'nope', 3, "Terribly sorry, but that's not my order.", 'Thành thật xin lỗi, nhưng đây không phải món của thầy.'),
  react('school', 'late', 1, "I'm afraid I can't wait any longer.", 'Tiếc là thầy không đợi thêm được nữa.'),

  // station · Sam
  react('station', 'thanks', 1, 'Nice one, thanks! Just in time.', 'Hay lắm, cảm ơn! Vừa kịp lúc.'),
  react('station', 'thanks', 2, 'Perfect! My bus is here.', 'Hoàn hảo! Xe buýt của tôi tới rồi.'),
  react('station', 'thanks', 3, 'Thanks, you saved my morning.', 'Cảm ơn, bạn cứu buổi sáng của tôi rồi.'),
  react('station', 'nope', 1, "Er, that's not what I ordered.", 'Ơ, đây không phải món tôi gọi.'),
  react('station', 'nope', 2, "Hold on, that's not mine.", 'Khoan, cái này không phải của tôi.'),
  react('station', 'nope', 3, "Whoa, that's not what I asked for.", 'Ớ, đây không phải món tôi gọi.'),
  react('station', 'late', 1, 'Sorry, my bus is here. I have to go!', 'Xin lỗi, xe buýt tới rồi. Tôi phải đi!'),

  // clinic · Kim
  react('clinic', 'thanks', 1, "Thank you, that's perfect.", 'Cảm ơn, hoàn hảo luôn.'),
  react('clinic', 'thanks', 2, "Great, that's just what I need.", 'Tốt quá, đúng thứ tôi cần.'),
  react('clinic', 'thanks', 3, "Thanks! That's exactly right.", 'Cảm ơn! Đúng y chang.'),
  react('clinic', 'nope', 1, "Hmm, that's not what I ordered.", 'Hừm, đây không phải món tôi đã gọi.'),
  react('clinic', 'nope', 2, "I don't think that's my order.", 'Tôi nghĩ đây không phải món của tôi.'),
  react('clinic', 'nope', 3, "Sorry, but that's not what I asked for.", 'Xin lỗi, nhưng đây không phải món tôi gọi.'),
  react('clinic', 'late', 1, 'Sorry, I have to go back to work.', 'Xin lỗi, tôi phải quay lại làm việc.'),

  // cinema · Zoe
  react('cinema', 'thanks', 1, "Yes, thanks! That's exactly it.", 'Đúng rồi, cảm ơn! Chính nó đó.'),
  react('cinema', 'thanks', 2, "Perfect, you're a legend.", 'Hoàn hảo, bạn là huyền thoại.'),
  react('cinema', 'thanks', 3, 'Great, thanks! Just what I needed.', 'Tuyệt, cảm ơn! Đúng thứ tôi cần.'),
  react('cinema', 'nope', 1, "Wait, what? That's not my order.", 'Khoan, gì vậy? Đây không phải món của tôi.'),
  react('cinema', 'nope', 2, "Um, that's not what I asked for.", 'Ừm, đây không phải món tôi gọi.'),
  react('cinema', 'nope', 3, "No, no, that's not mine.", 'Không, không, cái này không phải của tôi.'),
  react('cinema', 'late', 1, 'Sorry, I have to run. Bye!', 'Xin lỗi, tôi phải chạy rồi. Tạm biệt!'),

  // phone · Max
  react('phone', 'thanks', 1, 'Beauty, thanks mate!', 'Tuyệt cú mèo, cảm ơn bạn!'),
  react('phone', 'thanks', 2, "Ripper, that's exactly right.", 'Quá đã, đúng y chang.'),
  react('phone', 'thanks', 3, 'Cheers, mate. Spot on.', 'Cảm ơn bạn. Chuẩn luôn.'),
  react('phone', 'nope', 1, "Nah, mate, that's not what I asked for.", 'Không phải, bạn ơi, tôi đâu có gọi món này.'),
  react('phone', 'nope', 2, "Hey, that's not my order, mate.", 'Này, đây không phải món của tôi đâu bạn.'),
  react('phone', 'nope', 3, 'Hmm, I think you misheard me, mate.', 'Hừm, chắc bạn nghe nhầm tôi rồi.'),
  react('phone', 'late', 1, "Sorry, mate, I can't hang around.", 'Xin lỗi bạn, tôi không đứng đợi thêm được.'),

  // park · Lily
  react('park', 'thanks', 1, "Thank you, that's lovely.", 'Cảm ơn bạn, đẹp quá.'),
  react('park', 'thanks', 2, 'Perfect. Thank you so much.', 'Hoàn hảo. Cảm ơn bạn nhiều.'),
  react('park', 'thanks', 3, "That's exactly right. Thank you.", 'Đúng y chang rồi. Cảm ơn bạn.'),
  react('park', 'nope', 1, "Oh, I think that's not mine.", 'Ôi, hình như đây không phải của mình.'),
  react('park', 'nope', 2, "Sorry, that's not what I asked for.", 'Xin lỗi, đây không phải món mình gọi.'),
  react('park', 'nope', 3, "Hmm, that doesn't look right.", 'Hừm, trông không đúng lắm.'),
  react('park', 'late', 1, "Sorry, I can't stay any longer.", 'Xin lỗi, mình không ở lại thêm được.'),

  // board · Tom
  react('board', 'thanks', 1, 'Excellent, that matches my list.', 'Tuyệt, đúng như trong danh sách của tôi.'),
  react('board', 'thanks', 2, "Perfect, I'll tick that off.", 'Hoàn hảo, tôi sẽ đánh dấu món này.'),
  react('board', 'thanks', 3, "Thanks, that's exactly right.", 'Cảm ơn, đúng y chang.'),
  react('board', 'nope', 1, "That's not on my list, I'm afraid.", 'Tiếc là món này không có trong danh sách của tôi.'),
  react('board', 'nope', 2, "Hmm, that's not what my list says.", 'Hừm, danh sách của tôi không ghi vậy.'),
  react('board', 'nope', 3, 'Wait, I think that is wrong.', 'Khoan, tôi nghĩ cái này sai rồi.'),
  react('board', 'late', 1, "Sorry, I can't wait. It's meeting time.", 'Xin lỗi, tôi không đợi được. Đến giờ họp rồi.'),
];

// ───────────────────────── a second batch (2026-12-15, owner: "có thể viết thêm clips") ─────────────────────────
// Six more for each of the twelve, ids cf-<place>-19 … 24, so a long run does not repeat:
//   19 tier 2 · 20 tier 3 ("not a …") · 21 tier 4 (three kinds, the second stage) · 22 tier 5 (a second line) ·
//   23 tier 6 (fast, up to four things, the last stage) · 24 a regular's own way (tier 3).
const MORE_2: readonly CafeOrder[] = [
  // square · Leo
  more('square', 19, 2, 'Hey! A lemonade and a muffin, please.', 'Chào! Cho tôi một ly nước chanh và một cái bánh muffin nhé.', { lemonade: 1, muffin: 1 }),
  more('square', 20, 3, "Just a brownie today. No cookie, I'm saving money.", 'Hôm nay tôi chỉ lấy một cái brownie. Không lấy bánh quy, tôi đang tiết kiệm.', { brownie: 1 }),
  more('square', 21, 4, 'Can I get a smoothie, a croissant, and two iced teas for the football crew?', 'Cho tôi một ly sinh tố, một cái croissant và hai ly trà đá cho đội bóng nhé?', { smoothie: 1, croissant: 1, 'iced-tea': 2 }),
  more('square', 22, 5, 'A cappuccino and a bagel for me, please.', 'Cho tôi một ly cappuccino và một cái bánh bagel nhé.', { 'hot-chocolate': 1, bagel: 1 }, { then: { text: 'Hmm, actually, make that a hot chocolate.', vi: 'Hừm, thật ra đổi thành sô-cô-la nóng đi.' } }),
  more('square', 23, 6, "Lemme get two large lattes, an extra shot, and a brownie. It's a long one.", 'Cho tôi hai ly latte cỡ lớn, thêm một shot, và một cái brownie. Hôm nay dài lắm.', { 'large-latte': 2, 'extra-shot': 1, brownie: 1 }),
  more('square', 24, 3, "Hey, good to be back! A lemonade and a croissant, not a latte today.", 'Chào, vui được quay lại! Một ly nước chanh và một cái croissant, hôm nay không lấy latte.', { lemonade: 1, croissant: 1 }, R),

  // friend · Mia
  more('friend', 19, 2, 'Hi! A cappuccino and a cookie, please!', 'Chào! Cho mình một ly cappuccino và một cái bánh quy nhé!', { cappuccino: 1, cookie: 1 }),
  more('friend', 20, 3, 'A croissant, please. Not a muffin, I had one earlier. Oops!', 'Cho mình một cái croissant. Không lấy muffin, lúc nãy mình ăn rồi. Ối!', { croissant: 1 }),
  more('friend', 21, 4, "Two lemonades, a salad and a brownie, please. It's a girls' lunch!", 'Hai ly nước chanh, một phần salad và một cái brownie nhé. Bữa trưa của hội chị em!', { lemonade: 2, salad: 1, brownie: 1 }),
  more('friend', 22, 5, 'An iced tea and two cookies, please!', 'Cho mình một ly trà đá và hai cái bánh quy nhé!', { 'iced-latte': 1, cookie: 2 }, { then: { text: 'Ooh, sorry, make that an iced latte instead of the iced tea.', vi: 'Ôi xin lỗi, đổi thành latte đá, đừng lấy trà đá nhé.' } }),
  more('friend', 23, 6, 'Lemme have a large latte with an extra shot, a bagel and a smoothie. Big study day.', 'Cho mình một ly latte cỡ lớn thêm một shot, một cái bánh bagel và một ly sinh tố. Hôm nay học nhiều lắm.', { 'large-latte': 1, 'extra-shot': 1, bagel: 1, smoothie: 1 }),
  more('friend', 24, 3, 'Hi again! I love coming here. A lemonade and a brownie, no cappuccino today, thanks!', 'Chào nhé, lại là mình! Mình thích đến đây lắm. Một ly nước chanh và một cái brownie, hôm nay không lấy cappuccino, cảm ơn!', { lemonade: 1, brownie: 1 }, R),

  // home · Grace
  more('home', 19, 2, "I'd like a lemonade and a cookie, dear. It's warm today.", 'Bà muốn một ly nước chanh và một cái bánh quy nhé cháu. Hôm nay trời ấm.', { lemonade: 1, cookie: 1 }),
  more('home', 20, 3, 'A cup of tea, please, dear. Not a green tea, the plain kind.', 'Cho bà một tách trà nhé cháu. Không phải trà xanh, trà thường thôi.', { tea: 1 }),
  more('home', 21, 4, 'Two cups of tea, a croissant and a slice of lemon cake, dear.', 'Hai tách trà, một cái croissant và một miếng bánh chanh nhé cháu.', { tea: 2, croissant: 1, 'lemon-cake': 1 }),
  more('home', 22, 5, 'A cup of tea and a bagel, dear.', 'Cho bà một tách trà và một cái bánh bagel nhé cháu.', { tea: 1, salad: 1 }, { then: { text: 'Oh, I mean a salad, not a bagel.', vi: 'Ôi, ý bà là một phần salad, không phải bánh bagel.' } }),
  more('home', 23, 6, 'Let me see, dear: a large iced tea, an oat milk, and two brownies for my walk.', 'Để bà xem nào: một ly trà đá cỡ lớn, một phần sữa yến mạch, và hai cái brownie để bà mang đi dạo.', { 'large-iced-tea': 1, 'oat-milk': 1, brownie: 2 }),
  more('home', 24, 3, 'Hello again, dear. How lovely to see you. A tea and a brownie, no muffin today.', 'Chào cháu. Gặp lại cháu vui quá. Một tách trà và một cái brownie, hôm nay không lấy muffin.', { tea: 1, brownie: 1 }, R),

  // shop · Ben
  more('shop', 19, 2, 'A cappuccino and a muffin, please. Early start.', 'Cho tôi một ly cappuccino và một cái bánh muffin. Hôm nay dậy sớm.', { cappuccino: 1, muffin: 1 }),
  more('shop', 20, 3, "A black coffee, please. Not a latte, I can't stand milk this early.", 'Cho tôi một ly cà phê đen. Không phải latte, sáng sớm tôi không chịu nổi sữa.', { 'black-coffee': 1 }),
  more('shop', 21, 4, 'Two brownies, a smoothie and a water for the staff, please.', 'Hai cái brownie, một ly sinh tố và một chai nước cho nhân viên nhé.', { brownie: 2, smoothie: 1, water: 1 }),
  more('shop', 22, 5, 'A black coffee and a bagel, please.', 'Cho tôi một ly cà phê đen và một cái bánh bagel nhé.', { 'black-coffee': 1, croissant: 1 }, { then: { text: 'Hang on, make that a croissant instead of the bagel.', vi: 'Khoan đã, đổi thành croissant, đừng lấy bánh bagel.' } }),
  more('shop', 23, 6, "Gimme a large latte, an oat milk, and a large iced tea. It's inventory day.", 'Cho tôi một ly latte cỡ lớn, một phần sữa yến mạch và một ly trà đá cỡ lớn. Hôm nay kiểm kho.', { 'large-latte': 1, 'oat-milk': 1, 'large-iced-tea': 1 }),
  more('shop', 24, 3, 'Morning. Same old shop, same old me. A black coffee and a cookie, no sandwich today.', 'Chào buổi sáng. Vẫn cửa hàng ấy, vẫn tôi ấy. Cho tôi một ly cà phê đen và một cái bánh quy, hôm nay không lấy bánh kẹp.', { 'black-coffee': 1, cookie: 1 }, R),

  // office · Sarah
  more('office', 19, 2, 'Quickly, a lemonade and a cookie, please.', 'Nhanh giúp tôi một ly nước chanh và một cái bánh quy.', { lemonade: 1, cookie: 1 }),
  more('office', 20, 3, "A croissant, please. Not a bagel, I don't have time to chew.", 'Cho tôi một cái croissant. Không lấy bánh bagel, tôi không có thời gian nhai.', { croissant: 1 }),
  more('office', 21, 4, 'A smoothie, a salad and two cappuccinos for the client meeting.', 'Một ly sinh tố, một phần salad và hai ly cappuccino cho buổi họp với khách hàng.', { smoothie: 1, salad: 1, cappuccino: 2 }),
  more('office', 22, 5, 'A salad and a cappuccino, please.', 'Cho tôi một phần salad và một ly cappuccino nhé.', { bagel: 1, cappuccino: 1 }, { then: { text: 'Sorry, make that a bagel instead of the salad.', vi: 'Xin lỗi, đổi thành bánh bagel, đừng lấy salad.' } }),
  more('office', 23, 6, 'Gonna need two large lattes and an extra shot. Deadline day.', 'Tôi cần hai ly latte cỡ lớn và thêm một shot. Hôm nay là hạn chót.', { 'large-latte': 2, 'extra-shot': 1 }),
  more('office', 24, 3, "Hi! You're always so fast. A lemonade and a croissant, no cappuccino today.", 'Chào! Bạn lúc nào cũng nhanh. Một ly nước chanh và một cái croissant, hôm nay không lấy cappuccino.', { lemonade: 1, croissant: 1 }, R),

  // school · Daniel
  more('school', 19, 2, 'Good afternoon. A lemonade and a muffin, if I may.', 'Chào em. Cho thầy một ly nước chanh và một cái bánh muffin, nếu được.', { lemonade: 1, muffin: 1 }),
  more('school', 20, 3, "A cup of tea, please. Not a lemonade, it's far too cold for that.", 'Cho thầy một tách trà. Không phải nước chanh, trời lạnh quá không uống được.', { tea: 1 }),
  more('school', 21, 4, 'Might I have a smoothie, a bagel and two cups of tea, please?', 'Cho thầy một ly sinh tố, một cái bánh bagel và hai tách trà được không?', { smoothie: 1, bagel: 1, tea: 2 }),
  more('school', 22, 5, 'A cappuccino and a croissant, please.', 'Cho thầy một ly cappuccino và một cái croissant nhé.', { cappuccino: 1, salad: 1 }, { then: { text: 'Forgive me, make that a salad instead of the croissant.', vi: 'Xin thứ lỗi, đổi thành salad, đừng lấy croissant.' } }),
  more('school', 23, 6, "I'll have two large lattes, an oat milk and a brownie, please. It's marking day.", 'Thầy lấy hai ly latte cỡ lớn, một phần sữa yến mạch và một cái brownie. Hôm nay thầy chấm bài.', { 'large-latte': 2, 'oat-milk': 1, brownie: 1 }),
  more('school', 24, 3, 'Good afternoon. Your café is a calm place to think. A tea and a croissant, no cookie.', 'Chào em. Quán em là nơi yên tĩnh để suy nghĩ. Một tách trà và một cái croissant, không lấy bánh quy.', { tea: 1, croissant: 1 }, R),

  // station · Sam
  more('station', 19, 2, 'Morning! A cappuccino and a cookie, please.', 'Chào buổi sáng! Cho tôi một ly cappuccino và một cái bánh quy nhé.', { cappuccino: 1, cookie: 1 }),
  more('station', 20, 3, 'An iced latte, please. Not an iced tea, I need the caffeine.', 'Cho tôi một ly latte đá. Không phải trà đá, tôi cần caffeine.', { 'iced-latte': 1 }),
  more('station', 21, 4, 'Can I get a smoothie, a bagel and two waters? Long trip today.', 'Cho tôi một ly sinh tố, một cái bánh bagel và hai chai nước nhé? Hôm nay đi xa.', { smoothie: 1, bagel: 1, water: 2 }),
  more('station', 22, 5, 'A lemonade and a brownie, please.', 'Cho tôi một ly nước chanh và một cái brownie nhé.', { smoothie: 1, brownie: 1 }, { then: { text: 'Oh wait, make that a smoothie instead of the lemonade.', vi: 'Ồ khoan, đổi thành sinh tố, đừng lấy nước chanh.' } }),
  more('station', 23, 6, 'Lemme get a large latte, a large iced tea and an oat milk. Early shift.', 'Cho tôi một ly latte cỡ lớn, một ly trà đá cỡ lớn và một phần sữa yến mạch. Ca sáng sớm.', { 'large-latte': 1, 'large-iced-tea': 1, 'oat-milk': 1 }),
  more('station', 24, 3, 'Hey, you again! The bus is late, as always. An iced latte and a brownie, no muffin.', 'Chào, lại là bạn! Xe buýt lại trễ như mọi khi. Một ly latte đá và một cái brownie, không lấy muffin.', { 'iced-latte': 1, brownie: 1 }, R),

  // clinic · Kim
  more('clinic', 19, 2, 'Hi! A lemonade and a muffin, please.', 'Chào bạn! Cho tôi một ly nước chanh và một cái bánh muffin nhé.', { lemonade: 1, muffin: 1 }),
  more('clinic', 20, 3, 'A green tea, please. Not a cappuccino, my hands are shaky enough.', 'Cho tôi một ly trà xanh. Không phải cappuccino, tay tôi run đủ rồi.', { 'green-tea': 1 }),
  more('clinic', 21, 4, 'A salad, a smoothie and two green teas for the staff room, please.', 'Một phần salad, một ly sinh tố và hai ly trà xanh cho phòng nghỉ nhân viên nhé.', { salad: 1, smoothie: 1, 'green-tea': 2 }),
  more('clinic', 22, 5, 'A smoothie and a croissant for me, please.', 'Cho tôi một ly sinh tố và một cái croissant nhé, cảm ơn.', { 'green-tea': 1, croissant: 1 }, { then: { text: 'Sorry, I mean a green tea, not the smoothie.', vi: 'Xin lỗi, ý tôi là trà xanh, không phải sinh tố.' } }),
  more('clinic', 23, 6, 'Can I get a large iced tea, an oat milk and two croissants? Gonna be a busy clinic day.', 'Cho tôi một ly trà đá cỡ lớn, một phần sữa yến mạch và hai cái croissant nhé? Hôm nay phòng khám bận lắm.', { 'large-iced-tea': 1, 'oat-milk': 1, croissant: 2 }),
  more('clinic', 24, 3, 'Hi! The patients talk about this place. A green tea and a cookie, no brownie.', 'Chào! Bệnh nhân hay nhắc đến chỗ này. Cho tôi một ly trà xanh và một cái bánh quy, không lấy brownie.', { 'green-tea': 1, cookie: 1 }, R),

  // cinema · Zoe
  more('cinema', 19, 2, 'Hey! A lemonade and a cookie. Movie snacks.', 'Chào! Một ly nước chanh và một cái bánh quy. Đồ ăn xem phim.', { lemonade: 1, cookie: 1 }),
  more('cinema', 20, 3, 'A cappuccino, please. Not a hot chocolate, I need to stay awake.', 'Cho tôi một ly cappuccino. Không phải sô-cô-la nóng, tôi cần tỉnh táo.', { cappuccino: 1 }),
  more('cinema', 21, 4, 'Two smoothies, a bagel and a brownie for the editing team.', 'Hai ly sinh tố, một cái bánh bagel và một cái brownie cho nhóm dựng phim.', { smoothie: 2, bagel: 1, brownie: 1 }),
  more('cinema', 22, 5, 'A croissant and a lemonade, please.', 'Cho tôi một cái croissant và một ly nước chanh nhé.', { cookie: 1, lemonade: 1 }, { then: { text: 'Oh, actually, make that a cookie instead of the croissant.', vi: 'Ồ, thật ra đổi thành bánh quy, đừng lấy croissant.' } }),
  more('cinema', 23, 6, 'Lemme get a large latte, two extra shots and an oat milk. The deadline is tonight.', 'Cho tôi một ly latte cỡ lớn, thêm hai shot và một phần sữa yến mạch. Tối nay là hạn chót.', { 'large-latte': 1, 'extra-shot': 2, 'oat-milk': 1 }),
  more('cinema', 24, 3, 'Hey! Rough day at the cinema again. A cappuccino and a muffin, no brownie.', 'Chào! Lại một ngày mệt ở rạp. Cho tôi một ly cappuccino và một cái muffin, không lấy brownie.', { cappuccino: 1, muffin: 1 }, R),

  // phone · Max
  more('phone', 19, 2, 'Righto, a lemonade and a cookie, mate.', 'Được rồi, cho tôi một ly nước chanh và một cái bánh quy nhé, bạn.', { lemonade: 1, cookie: 1 }),
  more('phone', 20, 3, "A black coffee, mate. Not a cappuccino, I'm an old-fashioned bloke.", 'Cho tôi một ly cà phê đen nhé. Không phải cappuccino, tôi là người truyền thống.', { 'black-coffee': 1 }),
  more('phone', 21, 4, 'Two smoothies, a bagel and a brownie, thanks mate. Snacks for the crew.', 'Hai ly sinh tố, một cái bánh bagel và một cái brownie, cảm ơn bạn. Đồ ăn vặt cho cả đội.', { smoothie: 2, bagel: 1, brownie: 1 }),
  more('phone', 22, 5, 'A cappuccino and a croissant, thanks, mate.', 'Cho tôi một ly cappuccino và một cái croissant, cảm ơn bạn.', { 'hot-chocolate': 1, croissant: 1 }, { then: { text: 'Actually, make that a hot chocolate instead of the cappuccino.', vi: 'Thật ra đổi thành sô-cô-la nóng, đừng lấy cappuccino.' } }),
  more('phone', 23, 6, "Gimme two large iced teas and an extra shot, mate. It's a scorcher.", 'Cho tôi hai ly trà đá cỡ lớn và thêm một shot nhé. Nóng như đổ lửa.', { 'large-iced-tea': 2, 'extra-shot': 1 }),
  more('phone', 24, 3, 'Hey, mate! Good to be back. A black coffee and a croissant, no cookie.', 'Chào bạn! Vui được quay lại. Một ly cà phê đen và một cái croissant, không lấy bánh quy.', { 'black-coffee': 1, croissant: 1 }, R),

  // park · Lily
  more('park', 19, 2, 'Hi. A cappuccino and a cookie, please.', 'Chào bạn. Cho mình một ly cappuccino và một cái bánh quy nhé.', { cappuccino: 1, cookie: 1 }),
  more('park', 20, 3, 'A lemonade, please. Not a lemon cake, just something cold.', 'Cho mình một ly nước chanh. Không lấy bánh chanh, mình chỉ muốn thứ gì đó mát.', { lemonade: 1 }),
  more('park', 21, 4, "A smoothie, a salad and two brownies, please. They're for the kids.", 'Một ly sinh tố, một phần salad và hai cái brownie nhé. Cho các bạn nhỏ.', { smoothie: 1, salad: 1, brownie: 2 }),
  more('park', 22, 5, 'A green tea and a croissant, please.', 'Cho mình một ly trà xanh và một cái croissant nhé.', { lemonade: 1, croissant: 1 }, { then: { text: 'Oh, sorry, make that a lemonade instead of the green tea.', vi: 'Ôi, xin lỗi, đổi thành nước chanh, đừng lấy trà xanh.' } }),
  more('park', 23, 6, 'Could I have a large latte, an oat milk and a large iced tea? A long day outside.', 'Cho mình một ly latte cỡ lớn, một phần sữa yến mạch và một ly trà đá cỡ lớn được không? Hôm nay ở ngoài trời cả ngày.', { 'large-latte': 1, 'oat-milk': 1, 'large-iced-tea': 1 }),
  more('park', 24, 3, 'Hello again. The park is so quiet today. A green tea and a brownie, no cappuccino.', 'Chào bạn, lại gặp nhau. Hôm nay công viên yên tĩnh quá. Một ly trà xanh và một cái brownie, không lấy cappuccino.', { 'green-tea': 1, brownie: 1 }, R),

  // board · Tom
  more('board', 19, 2, "A lemonade and a cookie, please. It's on my list.", 'Cho tôi một ly nước chanh và một cái bánh quy. Có trong danh sách của tôi.', { lemonade: 1, cookie: 1 }),
  more('board', 20, 3, 'A tea, please. Not a smoothie, I checked my list twice.', 'Cho tôi một tách trà. Không phải sinh tố, tôi đã xem danh sách hai lần rồi.', { tea: 1 }),
  more('board', 21, 4, 'Two lemonades, a bagel and a brownie for the poster team, please.', 'Hai ly nước chanh, một cái bánh bagel và một cái brownie cho nhóm dán áp phích nhé.', { lemonade: 2, bagel: 1, brownie: 1 }),
  more('board', 22, 5, 'A cappuccino and two cookies, please.', 'Cho tôi một ly cappuccino và hai cái bánh quy nhé.', { cappuccino: 1, cookie: 1 }, { then: { text: 'Wait, my list says one cookie. Make that one cookie.', vi: 'Khoan, danh sách ghi một cái bánh quy. Cho tôi một cái thôi.' } }),
  more('board', 23, 6, 'Let me see: two large lattes, an oat milk and an extra shot. Long meeting ahead.', 'Để tôi xem: hai ly latte cỡ lớn, một phần sữa yến mạch và thêm một shot. Sắp có cuộc họp dài.', { 'large-latte': 2, 'oat-milk': 1, 'extra-shot': 1 }),
  more('board', 24, 3, 'Hello again! The volunteers send their thanks. A tea and a croissant, no cookie.', 'Chào bạn, lại gặp nhau! Nhóm tình nguyện gửi lời cảm ơn. Một tách trà và một cái croissant, không lấy bánh quy.', { tea: 1, croissant: 1 }, R),
];

/** Every later order (the first batch, then the second). */
export const CAFE_ORDERS_MORE: readonly CafeOrder[] = [...MORE_1, ...MORE_2];

/** Every order the game can ask for (the first hundred and twenty, then the later ones). */
export const CAFE_ALL_ORDERS: readonly CafeOrder[] = [...CAFE_ORDERS, ...CAFE_ORDERS_MORE];

// ───────────────────────── more ways to answer (2026-12-15) ─────────────────────────
// Per resident two more thanks (t4, t5), two more "not mine" (n4, n5), two for a regular (r1, r2: a right tray from
// somebody who has been here a few times) and two for a long run of right trays (c1, c2: five in a row or more).
const MORE_REACTIONS: readonly CafeReaction[] = [
  // square · Leo
  react('square', 'thanks', 4, "Nice work, that's spot on!", 'Làm tốt lắm, đúng ngay!'),
  react('square', 'thanks', 5, "Cheers! You're quick, aren't you?", 'Cảm ơn! Bạn nhanh thật đấy.'),
  react('square', 'nope', 4, "Hmm, I'm pretty sure that's not mine.", 'Hừm, tôi khá chắc đây không phải của tôi.'),
  react('square', 'nope', 5, "Not quite, that's a different order.", 'Chưa đúng, đây là món khác.'),
  react('square', 'regular', 1, 'Thanks! You always get it right.', 'Cảm ơn! Lúc nào bạn cũng làm đúng.'),
  react('square', 'regular', 2, 'Good to see you too! Thanks a lot.', 'Cũng vui được gặp bạn! Cảm ơn nhiều.'),
  react('square', 'combo', 1, "Wow, you're on fire today!", 'Ôi, hôm nay bạn đỉnh quá!'),
  react('square', 'combo', 2, "Whoa, you haven't missed one yet!", 'Ồ, bạn chưa sai lần nào luôn!'),

  // friend · Mia
  react('friend', 'thanks', 4, 'Perfect, I love it! Thank you!', 'Hoàn hảo, mình mê luôn! Cảm ơn bạn!'),
  react('friend', 'thanks', 5, "Aww, you're so sweet, thanks!", 'Ôi, bạn dễ thương quá, cảm ơn nhé!'),
  react('friend', 'nope', 4, "Hmm, that doesn't look like mine.", 'Hừm, trông không giống của mình.'),
  react('friend', 'nope', 5, 'Oh, wait, I ordered something else!', 'Ôi khoan, mình gọi món khác mà!'),
  react('friend', 'regular', 1, 'My favorite person at the counter, thanks!', 'Người mình thích nhất ở quầy, cảm ơn nhé!'),
  react('friend', 'regular', 2, 'Always the best service, thanks!', 'Lúc nào cũng phục vụ tuyệt nhất, cảm ơn!'),
  react('friend', 'combo', 1, "Wow, you're so good at this!", 'Ôi, bạn giỏi quá trời!'),
  react('friend', 'combo', 2, "Okay, that's amazing! Keep going!", 'Trời, tuyệt vời quá! Cố lên nhé!'),

  // home · Grace
  react('home', 'thanks', 4, 'How kind of you, dear. Thank you.', 'Cháu tốt bụng quá. Cảm ơn cháu.'),
  react('home', 'thanks', 5, "That's perfect, dear. Bless your heart.", 'Hoàn hảo rồi cháu ạ. Cháu thật tốt bụng.'),
  react('home', 'nope', 4, "Oh, I think there's been a mix-up, dear.", 'Ôi, hình như có sự nhầm lẫn rồi cháu.'),
  react('home', 'nope', 5, "That's not quite it, dear. Never mind.", 'Chưa đúng lắm cháu ạ. Không sao đâu.'),
  react('home', 'regular', 1, "You're such a dear, thank you again.", 'Cháu thật là ngoan, cảm ơn cháu nữa nhé.'),
  react('home', 'regular', 2, 'Lovely to see you again, dear.', 'Gặp lại cháu vui quá.'),
  react('home', 'combo', 1, "My goodness, you're so quick, dear!", 'Trời ơi, cháu nhanh quá!'),
  react('home', 'combo', 2, "Oh, you're doing marvelously, dear!", 'Ôi, cháu làm tuyệt vời lắm!'),

  // shop · Ben
  react('shop', 'thanks', 4, "Right on. Thanks, that's what I wanted.", 'Chuẩn rồi. Cảm ơn, đúng món tôi muốn.'),
  react('shop', 'thanks', 5, 'Good job. I appreciate it.', 'Làm tốt lắm. Tôi cảm kích đấy.'),
  react('shop', 'nope', 4, "No, that's not right. Check again.", 'Không, sai rồi. Kiểm tra lại đi.'),
  react('shop', 'nope', 5, "Wrong one, I'm afraid.", 'Tiếc là nhầm món rồi.'),
  react('shop', 'regular', 1, 'Thanks. You always get my order right.', 'Cảm ơn. Lúc nào bạn cũng làm đúng món của tôi.'),
  react('shop', 'regular', 2, 'Good to see a familiar face. Thanks.', 'Mừng gặp lại gương mặt quen. Cảm ơn.'),
  react('shop', 'combo', 1, "Well, that's a good streak.", 'Chà, chuỗi này đẹp đấy.'),
  react('shop', 'combo', 2, 'Not bad at all. Keep it up.', 'Không tệ chút nào. Cứ thế nhé.'),

  // office · Sarah
  react('office', 'thanks', 4, "Great, exactly right. You're fast!", 'Tốt, đúng y chang. Bạn nhanh thật!'),
  react('office', 'thanks', 5, 'Thanks, that saves my morning.', 'Cảm ơn, bạn cứu buổi sáng của tôi.'),
  react('office', 'nope', 4, "No, that's not it. I'm in a hurry.", 'Không, không phải. Tôi đang vội.'),
  react('office', 'nope', 5, "That's the wrong order, sorry.", 'Nhầm đơn rồi, xin lỗi nhé.'),
  react('office', 'regular', 1, 'You always get it right. Thank you.', 'Lúc nào bạn cũng làm đúng. Cảm ơn.'),
  react('office', 'regular', 2, 'Quick as ever, thanks.', 'Vẫn nhanh như mọi khi, cảm ơn.'),
  react('office', 'combo', 1, "Wow, you're really fast today!", 'Ôi, hôm nay bạn nhanh thật!'),
  react('office', 'combo', 2, "Impressive. You haven't missed one.", 'Ấn tượng đấy. Bạn chưa sai lần nào.'),

  // school · Daniel
  react('school', 'thanks', 4, 'Jolly good, thank you kindly.', 'Rất tốt, cảm ơn em nhiều.'),
  react('school', 'thanks', 5, "That's exactly right, well done.", 'Hoàn toàn đúng, giỏi lắm.'),
  react('school', 'nope', 4, "I'm afraid there's been a small mistake.", 'Tiếc là có một sai sót nhỏ.'),
  react('school', 'nope', 5, "Hmm, that isn't what I ordered, I'm afraid.", 'Hừm, tiếc là đây không phải món thầy gọi.'),
  react('school', 'regular', 1, 'Always a pleasure, thank you.', 'Lúc nào cũng vui, cảm ơn em.'),
  react('school', 'regular', 2, 'You never get it wrong. Marvelous.', 'Em chưa bao giờ nhầm. Tuyệt vời.'),
  react('school', 'combo', 1, "Remarkable, you're on a roll!", 'Đáng nể, em đang rất phong độ!'),
  react('school', 'combo', 2, 'Quite impressive, well done indeed.', 'Khá ấn tượng, thật sự giỏi.'),

  // station · Sam
  react('station', 'thanks', 4, 'Brilliant, thanks a lot!', 'Tuyệt vời, cảm ơn nhiều!'),
  react('station', 'thanks', 5, 'Perfect timing, thanks!', 'Đúng lúc quá, cảm ơn!'),
  react('station', 'nope', 4, "Hmm, that's not what I had in mind.", 'Hừm, đây không phải món tôi định gọi.'),
  react('station', 'nope', 5, "Oh, that's not my order.", 'Ơ, đây không phải món của tôi.'),
  react('station', 'regular', 1, 'Thanks! You always get it right.', 'Cảm ơn! Bạn lúc nào cũng làm đúng ý tôi.'),
  react('station', 'regular', 2, "You're the reason I like mornings.", 'Nhờ bạn mà tôi thích buổi sáng.'),
  react('station', 'combo', 1, "Whoa, you're on a roll!", 'Ồ, bạn đang rất phong độ!'),
  react('station', 'combo', 2, 'No mistakes yet? Impressive!', 'Chưa sai lần nào à? Ấn tượng!'),

  // clinic · Kim
  react('clinic', 'thanks', 4, "That's perfect, thank you so much.", 'Hoàn hảo, cảm ơn bạn nhiều.'),
  react('clinic', 'thanks', 5, "Great, just what the doctor ordered.", 'Tuyệt, đúng như bác sĩ dặn.'),
  react('clinic', 'nope', 4, "Hmm, that doesn't seem right.", 'Hừm, hình như không đúng.'),
  react('clinic', 'nope', 5, "Sorry, I think that's the wrong one.", 'Xin lỗi, hình như nhầm món rồi.'),
  react('clinic', 'regular', 1, 'Thanks, you always get my order right.', 'Cảm ơn, bạn lúc nào cũng làm đúng món của tôi.'),
  react('clinic', 'regular', 2, 'Good to see you again. Thanks!', 'Mừng gặp lại bạn. Cảm ơn!'),
  react('clinic', 'combo', 1, "Wow, that's a great streak!", 'Ôi, chuỗi này tuyệt quá!'),
  react('clinic', 'combo', 2, "You're really good at this!", 'Bạn làm giỏi thật đấy!'),

  // cinema · Zoe
  react('cinema', 'thanks', 4, "Yes! That's the one, thanks!", 'Đúng rồi! Chính nó, cảm ơn nhé!'),
  react('cinema', 'thanks', 5, "Ah, you're a star, thank you.", 'Ôi, bạn là ngôi sao, cảm ơn nhé.'),
  react('cinema', 'nope', 4, "Hold on, that's not what I wanted.", 'Khoan, đây không phải món tôi muốn.'),
  react('cinema', 'nope', 5, "Uh, that's somebody else's order.", 'Ơ, đây là món của người khác.'),
  react('cinema', 'regular', 1, 'My favorite counter in town, thanks!', 'Quầy tôi thích nhất thị trấn, cảm ơn!'),
  react('cinema', 'regular', 2, 'Thanks again, you never miss.', 'Cảm ơn nữa nhé, bạn không bao giờ sai.'),
  react('cinema', 'combo', 1, "Okay, that's a perfect run so far!", 'Được rồi, đến giờ vẫn hoàn hảo!'),
  react('cinema', 'combo', 2, "Wow, you're unstoppable!", 'Ôi, không ai cản nổi bạn!'),

  // phone · Max
  react('phone', 'thanks', 4, 'Good on you, mate!', 'Làm tốt lắm bạn ơi!'),
  react('phone', 'thanks', 5, 'Ripper job, thanks mate.', 'Làm tuyệt lắm, cảm ơn bạn.'),
  react('phone', 'nope', 4, "Nah, that's not the one, mate.", 'Không phải món đó đâu bạn.'),
  react('phone', 'nope', 5, 'Hmm, wrong order, I reckon.', 'Hừm, chắc nhầm đơn rồi.'),
  react('phone', 'regular', 1, 'Cheers, mate. You never let me down.', 'Cảm ơn bạn. Bạn chưa bao giờ làm tôi thất vọng.'),
  react('phone', 'regular', 2, 'Good to see you, mate. Thanks!', 'Mừng gặp bạn. Cảm ơn nhé!'),
  react('phone', 'combo', 1, "Strewth, you're on fire, mate!", 'Trời ơi, bạn đang cháy hết mình!'),
  react('phone', 'combo', 2, 'Not a single miss. Legend!', 'Không sai lần nào. Huyền thoại!'),

  // park · Lily
  react('park', 'thanks', 4, "That's wonderful, thank you.", 'Tuyệt quá, cảm ơn bạn.'),
  react('park', 'thanks', 5, "Thank you, that's just right.", 'Cảm ơn bạn, đúng ý mình luôn.'),
  react('park', 'nope', 4, "Oh, I'm not sure that's mine.", 'Ôi, mình không chắc đây là của mình.'),
  react('park', 'nope', 5, "Hmm, I think that's a different order.", 'Hừm, mình nghĩ đây là đơn khác.'),
  react('park', 'regular', 1, 'Thank you. You always get it right.', 'Cảm ơn bạn. Lúc nào bạn cũng làm đúng.'),
  react('park', 'regular', 2, "It's nice to see you again.", 'Gặp lại bạn thật vui.'),
  react('park', 'combo', 1, "Oh, you're doing so well!", 'Ôi, bạn làm tốt quá!'),
  react('park', 'combo', 2, "That's wonderful, what a streak!", 'Tuyệt quá, chuỗi dài ghê!'),

  // board · Tom
  react('board', 'thanks', 4, "That's on my list. Thank you.", 'Món này có trong danh sách của tôi. Cảm ơn.'),
  react('board', 'thanks', 5, 'Splendid, one more tick.', 'Tuyệt, thêm một dấu tick nữa.'),
  react('board', 'nope', 4, "That's not on my list, I think.", 'Tôi nghĩ món này không có trong danh sách.'),
  react('board', 'nope', 5, "Hmm, that one isn't mine.", 'Hừm, món này không phải của tôi.'),
  react('board', 'regular', 1, 'Thanks. You always match my list.', 'Cảm ơn. Bạn lúc nào cũng làm đúng danh sách của tôi.'),
  react('board', 'regular', 2, 'Good to see you again. Thanks!', 'Mừng gặp lại bạn. Cảm ơn!'),
  react('board', 'combo', 1, 'A perfect list so far. Well done!', 'Đến giờ danh sách hoàn hảo. Giỏi lắm!'),
  react('board', 'combo', 2, "That's quite a streak, well done.", 'Chuỗi này dài thật, giỏi lắm.'),
];

/** What a customer says back: three thanks, three "not mine", one "too late", two for a regular, two for a long run, and two more of each thanks and "not mine". */
export const CAFE_REACTIONS: readonly CafeReaction[] = [...BASE_REACTIONS, ...MORE_REACTIONS];

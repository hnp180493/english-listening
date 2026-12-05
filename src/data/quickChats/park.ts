// Lily's quick chats (docs/town.md §2): the duck that follows her, yellow boots and no rain, a loaf like a brick, two
// blues at work, learning to knit. Contract: core/town/quickChatTypes.ts.

import type { QuickChat } from '../../core/town/quickChatTypes';

export const CHATS: readonly QuickChat[] = [
  {
    id: 'qc-park-1',
    placeId: 'park',
    level: 1,
    lines: [
      { who: 'them', text: 'Hi! Have you met the duck that follows me around?', vi: 'Chào bạn! Bạn gặp con vịt hay lẽo đẽo theo mình chưa?' },
      { who: 'you', text: 'A duck? No, where is it?', vi: 'Vịt á? Chưa, nó đâu?' },
      {
        who: 'them',
        text: 'She lives by the lake. I shared my sandwich with her.',
        vi: 'Nó sống ở bên hồ. Mình từng chia bánh kẹp cho nó.',
        alike: [{ kind: 'ed', heard: 'She lives by the lake. I share my sandwich with her.', vi: 'Nó sống ở bên hồ. Ngày nào mình cũng chia bánh kẹp cho nó.' }],
      },
      { who: 'you', text: 'And now she follows you everywhere?', vi: 'Thế là giờ nó theo bạn khắp nơi?' },
      { who: 'them', text: "Every single morning. I've named her Duchess.", vi: 'Sáng nào cũng thế. Mình đặt tên cho nó là Duchess.' },
      { who: 'you', text: "That's a fancy name for a duck.", vi: 'Tên sang thế cho một con vịt.' },
      { who: 'them', text: "She walks like a queen. You'd understand if you saw her.", vi: 'Nó đi như nữ hoàng ấy. Thấy rồi bạn sẽ hiểu.' },
      { who: 'you', text: "I'll look out for her.", vi: 'Mình sẽ để ý tìm nó.' },
      { who: 'them', text: 'If you see a duck in a hurry, say hi from me.', vi: 'Nếu thấy con vịt nào đang vội, chào nó giùm mình nhé.' },
    ],
  },
  {
    id: 'qc-park-2',
    placeId: 'park',
    level: 1,
    lines: [
      { who: 'them', text: "Look at my new boots! Aren't they a bit too yellow?", vi: 'Nhìn đôi ủng mới của mình này! Có vàng quá không?' },
      { who: 'you', text: "They're very bright. I like them.", vi: 'Sáng chói thật. Mình thích.' },
      { who: 'them', text: "I bought them for the rain. I'm tired of wet socks.", vi: 'Mình mua để đi mưa. Mình chán cảnh tất ướt lắm rồi.' },
      { who: 'you', text: 'Smart. It rains here all the time.', vi: 'Khôn đấy. Ở đây mưa suốt.' },
      {
        who: 'them',
        text: "Now that I've got them, it hasn't rained for a week.",
        vi: 'Thế mà từ lúc có ủng, cả tuần nay trời không mưa.',
        alike: [{ kind: 'nt', heard: "Now that I've got them, it has rained for a week.", vi: 'Từ lúc có ủng, cả tuần nay mưa suốt.' }],
      },
      { who: 'you', text: 'Typical! Maybe you scared the rain away.', vi: 'Đúng là thế! Chắc bạn dọa mưa chạy mất rồi.' },
      { who: 'them', text: 'Now I jump in every puddle I can find.', vi: 'Giờ mình nhảy vào mọi vũng nước tìm được.' },
      { who: 'you', text: 'Do people look at you funny?', vi: 'Người ta có nhìn bạn lạ không?' },
      { who: 'them', text: "Only the kids. And they're jealous of my boots.", vi: 'Chỉ bọn trẻ con thôi. Mà tụi nó ghen tị với đôi ủng của mình.' },
    ],
  },
  {
    id: 'qc-park-3',
    placeId: 'park',
    level: 2,
    lines: [
      { who: 'them', text: 'Do you know anything about baking bread? I need help.', vi: 'Bạn có biết gì về nướng bánh mì không? Mình cần giúp.' },
      { who: 'you', text: 'A little. What went wrong?', vi: 'Biết chút chút. Có chuyện gì thế?' },
      { who: 'them', text: 'My loaf came out like a brick. A really heavy brick.', vi: 'Ổ bánh của mình ra lò cứng như gạch. Nặng trịch luôn.' },
      { who: 'you', text: 'Did you let the dough rise?', vi: 'Bạn có để bột nở không?' },
      { who: 'them', text: 'I waited fifteen minutes. Was I meant to wait longer?', vi: 'Mình đợi mười lăm phút. Lẽ ra phải đợi lâu hơn à?' },
      { who: 'you', text: 'Usually about an hour, I think.', vi: 'Thường là tầm một tiếng thì phải.' },
      { who: 'them', text: 'An hour? Oh. Well, that explains a lot.', vi: 'Một tiếng á? Ồ. Thảo nào.' },
      { who: 'you', text: 'What did you do with the brick?', vi: 'Thế cục gạch đó bạn làm gì?' },
      { who: 'them', text: 'I gave it to Tom. He said it was lovely.', vi: 'Mình đem cho Tom. Tom còn khen ngon, tốt bụng ghê.' },
    ],
  },
  {
    id: 'qc-park-4',
    placeId: 'park',
    level: 2,
    lines: [
      { who: 'them', text: 'I spent the whole day choosing between two blues.', vi: 'Mình mất cả ngày để chọn giữa hai màu xanh.' },
      { who: 'you', text: 'Two blues? For what?', vi: 'Hai màu xanh? Để làm gì?' },
      { who: 'them', text: 'A poster at work. I make posters, mostly by hand.', vi: 'Một tấm áp phích ở chỗ làm. Mình làm áp phích, chủ yếu vẽ tay.' },
      { who: 'you', text: 'That sounds fun. Which blue won?', vi: 'Nghe vui đấy. Cuối cùng màu nào thắng?' },
      {
        who: 'them',
        text: 'Neither of them. My boss wants it green.',
        vi: 'Chẳng màu nào. Sếp mình muốn màu xanh lá.',
        alike: [{ kind: 'want', heard: "Neither of them. My boss won't have it green.", vi: 'Chẳng màu nào. Sếp mình không chịu màu xanh lá.' }],
      },
      { who: 'you', text: 'Oh no. All that work for nothing.', vi: 'Ôi. Công cốc cả ngày.' },
      { who: 'them', text: "Not really. I'll use the blues for something else.", vi: 'Không hẳn. Mình sẽ dùng hai màu xanh đó cho việc khác.' },
      { who: 'you', text: 'Like what, for example?', vi: 'Ví dụ như gì?' },
      { who: 'them', text: "My kitchen wall. It's been white for far too long.", vi: 'Bức tường bếp nhà mình. Trắng lâu quá rồi.' },
    ],
  },
  {
    id: 'qc-park-5',
    placeId: 'park',
    level: 3,
    lines: [
      { who: 'them', text: "I'm learning to knit. Want to see what I've made so far?", vi: 'Mình đang học đan len. Muốn xem mình đan được gì chưa?' },
      { who: 'you', text: 'Sure. Is it a scarf?', vi: 'Có chứ. Khăn quàng à?' },
      { who: 'them', text: "It was meant to be a hat. Now it's more of a sock.", vi: 'Lẽ ra là cái mũ. Giờ trông giống chiếc tất hơn.' },
      { who: 'you', text: 'A very big sock.', vi: 'Một chiếc tất rất to.' },
      { who: 'them', text: 'Grace is teaching me. She says I pull too tight.', vi: 'Bà Grace đang dạy mình. Bà bảo mình kéo sợi chặt quá.' },
      { who: 'you', text: 'Maybe you are a bit stressed?', vi: 'Hay bạn đang căng thẳng?' },
      {
        who: 'them',
        text: "Maybe. It's meant to relax me, but I can't stop counting stitches.",
        vi: 'Có thể. Đan len là để thư giãn, mà mình không thôi đếm từng mũi được.',
        alike: [{ kind: 'can', heard: "Maybe. It's meant to relax me, but I can stop counting stitches.", vi: 'Có thể. Đan len là để thư giãn, và mình bỏ được thói đếm mũi rồi.' }],
      },
      { who: 'you', text: 'Try it with music on. It helps.', vi: 'Thử vừa đan vừa nghe nhạc xem. Đỡ lắm.' },
      { who: 'them', text: 'Good idea. And if it ends up a sock, so be it.', vi: 'Ý hay. Mà có thành chiếc tất thì cũng kệ.' },
    ],
  },
];

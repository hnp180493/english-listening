// cinema · Zoe: dating-sim heroine route (owner, 2026-12-09: full otome like Lily, but her own drama — NOT a
// copy of Lily's "leave first" wound). Contract: core/town/romanceTypes.ts Suitor.
//
// Canon from her arc (data/stories/cinema.ts) and chats: short films on her phone, her first film (the shy girl who
// lives inside a comic book: herself as a kid) already premiered in episode 7, the learner may have held the lights for
// it, roses allergy → daisies, Max the phone-fixer boyfriend, Tom's posters, bubble tea to edit, Iris at the Lumen in
// Westbay (data/city/chats.ts).
//
// Her wound (distinct from Lily): she grew up watching stories instead of living them; in every story she made up as a
// kid she was the best friend, never the lead. Taking what she wants (the learner, from Max) makes her feel like a bad
// person, so every new thing she wants feels like "too much". What she wants: to stay in the audience. What she needs:
// to let herself be seen, and stay in the picture.
//
// The route: confess (daisies; Max walks in) → three light dates, the lively film nerd first (1 a sad bench, then "worst
// opening scene ever" and a real first date / 2 directing him at golden hour, Max returns her tripod / 3 her private
// midnight screening, Max leaves popcorn for her only) → 4 her next film: the comic girl grown up walks out of the
// page, and Zoe wants to play her herself → 5 Tom's poster, her face huge; Emma talks to her again → 6 she asks Max to
// the premiere: "I'll think about it. Don't text." → 7 Iris from the Lumen is coming: a real chance; the school play she
// froze in as the lead (her best friend said her lines) → 8 CRISIS: she deletes the film, has not called Iris to
// cancel yet, means to go back to selling tickets ("that's my seat"). HE turns it: "Then don't call. We shoot the last
// scene again. Tonight. I'll hold the lights." → 9 reshooting at 2 a.m.;
// Max brings a backup of the rest and, for the first time, nods at him → 10 the premiere: she is on the screen herself;
// Max claps once; she says every line herself → proposal: his phone film, she is in every shot ("You once told me you've only ever watched") →
// vows ("in front of the camera", "hold the lights") → married story. Max thaws slowly: hurt, cold, a kindness to her
// only, "don't text", the backup and a nod, one clap, a thumbs-up at the wedding.
// Her word for running away is hiding (the ticket booth, the back row), never Lily's running.
// ifEx/unlessEx: the town knows the learner had someone before (any ex, whoever ended it): worded neutrally.
//
// Before her yes she says "tôi" / "bạn"; after it she says "em" and he says "anh". Visual language of her CGs:
// cinematic teal + tungsten / neon magenta-amber, marquee bokeh, film grain — not Lily's soft daylight park look.
import type { RomanceScene, Suitor } from '../../core/town/romanceTypes';
import { MAX_AGAIN_2, MAX_EXTRA_SCENES, MAX_FLAGS } from './maxDrama';

/**
 * Date 3 when Max is still cold (docs/drafts/max-drama-draft.md §7 "Lạnh"): he does not speak to the learner and there is
 * nothing to answer. The same scene as `cinema-date-3` in everything else; core/town/maxDrama plays this one on `max-cold`.
 */
export const DATE_3_COLD: RomanceScene = {
  id: 'cinema-date-3-cold',
  title: 'Hẹn hò lần ba: suất chiếu riêng',
  scene: 'Nửa đêm, rạp vắng tanh, Zoe chiếu bộ phim cũ cô thích nhất lên màn hình lớn cho riêng hai người.',
  lines: [
    { who: 'them', en: 'Welcome to my private screening. Tonight: the film I watched a hundred times as a kid.', vi: 'Chào mừng đến suất chiếu riêng của em. Tối nay: bộ phim em xem cả trăm lần hồi nhỏ.', mood: 'excited' },
    { who: 'you', en: 'A hundred times? Do you know all the lines?', vi: 'Cả trăm lần? Em thuộc hết lời thoại à?' },
    { who: 'them', en: "All of them. And I do the voices. You've been warned.", vi: 'Thuộc hết. Còn nhại cả giọng nữa. Báo trước rồi đấy.', mood: 'laugh' },
    { who: 'them', en: 'I was so shy at school. These people on the screen were my only friends.', vi: 'Hồi đi học em nhút nhát lắm. Mấy người trên màn hình này là bạn duy nhất của em.', mood: 'wistful', cg: 'zoe-cg-midnight-screening' },
    { who: 'narr', vi: 'Tiếng gõ cửa sảnh. Max đứng ở ngưỡng cửa, túi bỏng ngô trên tay. Anh đặt xuống ghế gần cửa, không bước vào.' },
    { who: 'other', as: 'phone', en: 'Popcorn. Extra butter.', vi: 'Bỏng ngô. Thêm bơ.' },
    { who: 'other', as: 'phone', en: 'Tell him something, Zoe.', vi: 'Em nhắn lại cậu ta giúp anh, Zoe.' },
    { who: 'other', as: 'phone', en: 'He makes you cry, I fix his phone. Country music.', vi: 'Cậu ta làm em khóc, anh sửa điện thoại cậu ta. Nhạc đồng quê.' },
    { who: 'narr', vi: 'Max không cười. Zoe cũng không. Một nhịp dài.' },
    { who: 'them', en: '...That was a joke, wasn\'t it?', vi: '...Đó là câu đùa, đúng không?', mood: 'confused' },
    { who: 'other', as: 'phone', en: 'Meant to be.', vi: 'Lẽ ra là vậy.' },
    { who: 'them', en: 'First joke in a long while. Bad one. But still a joke.', vi: 'Câu đùa đầu tiên sau một thời gian dài. Dở lắm. Nhưng vẫn là một câu.', mood: 'gentle' },
    { who: 'them', en: "Extra butter. He remembers everything I like. And I never told him I hate his country music. He just knew.", vi: 'Thêm bơ. Anh ấy nhớ hết cái em thích. Còn em chưa bao giờ nói là em ghét nhạc đồng quê của anh ấy. Anh ấy tự biết.', mood: 'gentle' },
    { who: 'them', en: "There's a note on the bag. 'Don't cry at the sad part.'", vi: 'Trên túi có mảnh giấy. "Đừng khóc ở đoạn buồn."', mood: 'surprised' },
    { who: 'them', en: "Okay. Now I'm crying anyway. Shh. My favorite scene.", vi: 'Rồi. Đằng nào em cũng khóc rồi. Suỵt. Cảnh em thích nhất đấy.', mood: 'moved' },
  ],
};

export const SUITOR: Suitor = {
  placeId: 'cinema',
  courtedBy: 'male',
  past: ['cinema:date-with-max'],
  // Max's drama in the street and in the shop (data/romance/maxDrama, core/town/maxDrama)
  extra: [...MAX_EXTRA_SCENES, DATE_3_COLD],
  extraFlags: [...MAX_FLAGS],
  confess: {
    id: 'cinema-confess',
    title: 'Hoa cúc ở sảnh rạp',
    scene: 'Rạp đã tắt đèn sảnh, Zoe đang quét bỏng ngô, bạn đứng ở cửa với một bó hoa cúc. Tối nay Max hẹn qua đón cô.',
    lines: [
      { who: 'them', en: "We're closed, {name}. And Max is picking me up soon.", vi: 'Rạp đóng cửa rồi, {name}. Mà Max sắp qua đón tôi đấy.', mood: 'nervous' },
      { who: 'you', en: "I know. I just need one minute. These are for you. Daisies, not roses.", vi: 'Tôi biết. Tôi chỉ cần một phút. Hoa này tặng bạn. Hoa cúc, không phải hoa hồng.' },
      { who: 'you', en: "I like you, Zoe. I tried to stop. I can't.", vi: 'Tôi thích bạn, Zoe. Tôi đã cố thôi. Nhưng không được.' },
      { who: 'them', en: "Don't. Please don't say that. Not now.", vi: 'Đừng. Làm ơn đừng nói thế. Không phải lúc này.', mood: 'scared' },
      { who: 'them', en: "Because I feel the same. And I've hated myself for it all week.", vi: 'Vì tôi cũng thế. Và cả tuần nay tôi ghét bản thân vì điều đó.', mood: 'hurt', cg: 'zoe-cg-daisies' },
      { who: 'narr', vi: 'Cửa sảnh bật mở. Max đứng đó, tay cầm hai cốc trà sữa, mắt nhìn bó hoa. Anh đặt hai cốc xuống quầy — một cái đổ nghiêng — rồi quay đi, không nói một lời.' },
      { who: 'them', en: 'Max! Max, wait!', vi: 'Max! Max, đợi đã!', mood: 'cry' },
      {
        who: 'them',
        en: "The town already talks about you and your ex. Now they'll talk about me too.",
        vi: 'Thị trấn vốn đã bàn tán chuyện bạn với người cũ. Giờ họ sẽ bàn tán cả tôi nữa.',
        mood: 'scared',
        ifEx: true,
      },
      {
        who: 'them',
        en: "I've never done this. Hurt a good man so I could be happy.",
        vi: 'Tôi chưa từng làm thế này. Làm đau một người tốt để mình được vui.',
        mood: 'scared',
        unlessEx: true,
      },
      { who: 'them', en: "My answer is yes, {name}. But I'm so sorry it happened like this. He should hear the truth from me.", vi: 'Câu trả lời của em là có, {name}. Nhưng em xin lỗi vì mọi chuyện lại thành ra thế này. Anh ấy nên nghe sự thật từ chính em.', mood: 'moved', pose: 'front' },
    ],
    choice: {
      after: 6,
      q: 'Max bỏ đi, Zoe đứng chết lặng. Bạn nói gì?',
      options: [
        {
          id: 'cinema-confess-a',
          en: "Go after him. He deserves that. I'll be here.",
          vi: 'Chạy theo anh ấy đi. Anh ấy xứng đáng được thế. Tôi sẽ ở đây.',
          points: 20,
          reply: [{ who: 'them', en: "Thank you. You're a good person, you know that?", vi: 'Cảm ơn bạn. Bạn biết bạn là người tốt không?', mood: 'moved' }],
        },
        {
          id: 'cinema-confess-b',
          en: "I'm sorry, Zoe. I never wanted him to find out like this.",
          vi: 'Tôi xin lỗi, Zoe. Tôi chưa bao giờ muốn anh ấy biết theo cách này.',
          points: 10,
          reply: [{ who: 'them', en: "Me neither. But it's done now.", vi: 'Tôi cũng vậy. Nhưng chuyện đã rồi.', mood: 'sad' }],
        },
        {
          id: 'cinema-confess-c',
          en: 'Let him go. Stay here with me.',
          vi: 'Kệ anh ấy đi. Ở lại đây với tôi.',
          points: -10,
          reply: [{ who: 'them', en: "No! He's not a door you just close. He was good to me.", vi: 'Không! Anh ấy đâu phải cánh cửa muốn đóng là đóng. Anh ấy từng tốt với tôi.', mood: 'hurt' }],
        },
      ],
    },
  },
  dates: [
    {
      id: 'cinema-date-1',
      title: 'Hẹn hò lần đầu: làm lại từ đầu',
      scene: 'Sáng hôm sau ở công viên. Tờ giấy ai đó dán lên bảng tin đã bị xé, nhưng cả thị trấn vẫn đang xì xào.',
      lines: [
        { who: 'them', en: "I didn't sleep. I talked to Max until three. He didn't shout. That was worse.", vi: 'Em không ngủ được. Em nói với Max đến ba giờ. Anh ấy không hét. Thế còn tệ hơn.', mood: 'sleepy' },
        { who: 'you', en: 'How is he?', vi: 'Anh ấy sao rồi?' },
        { who: 'them', en: "He said, 'You could have just told me.' Then he asked for his shop key back.", vi: 'Anh ấy nói: "Em cứ nói thẳng với anh là được mà." Rồi đòi lại chìa khóa tiệm.', mood: 'sad' },
        { who: 'narr', vi: 'Zoe cúi mặt, hai tay siết chặt cốc cà phê đã nguội.', cg: 'zoe-cg-cold-coffee' },
        { who: 'them', en: "And Emma called me selfish this morning. Maybe she's right.", vi: 'Sáng nay Emma còn bảo em ích kỷ. Có khi chị ấy nói đúng.', mood: 'hurt' },
        { who: 'you', en: 'You told the truth, even when it hurt. That counts.', vi: 'Em đã nói thật, kể cả khi nó làm đau. Thế là đáng quý rồi.' },
        { who: 'them', en: 'Okay. Enough. A sad girl on a bench with cold coffee? Worst opening scene ever.', vi: 'Thôi. Đủ rồi. Một cô gái buồn ngồi ghế đá với cốc cà phê nguội? Cảnh mở đầu dở nhất quả đất.', mood: 'laugh' },
        { who: 'them', en: "Let's start again. A real first date. Hot coffee, and I pick the movie.", vi: 'Mình làm lại đi. Một buổi hẹn đầu tiên thật sự. Cà phê nóng, và em chọn phim.', mood: 'excited' },
      ],
      choice: {
        after: 7,
        q: 'Zoe đứng bật dậy, mắt sáng lên. Bạn nói gì?',
        options: [
          {
            id: 'cinema-date-1-a',
            en: 'Your favorite one. I want to know what you love.',
            vi: 'Phim em thích nhất. Anh muốn biết em mê cái gì.',
            points: 20,
            reply: [{ who: 'them', en: 'Careful. I can talk about it for three hours.', vi: 'Cẩn thận đấy. Em nói về nó được ba tiếng liền.', mood: 'excited' }],
          },
          {
            id: 'cinema-date-1-b',
            en: "Anything. Just not a sad one, okay?",
            vi: 'Gì cũng được. Chỉ đừng là phim buồn, nhé?',
            points: 10,
            reply: [{ who: 'them', en: "Too late. I love sad ones. You'll cry, and I'll pretend I didn't see.", vi: 'Muộn rồi. Em mê phim buồn. Anh sẽ khóc, còn em giả vờ không thấy.', mood: 'tease' }],
          },
          {
            id: 'cinema-date-1-c',
            en: "Can we skip the movie and just talk?",
            vi: 'Mình bỏ phim, chỉ nói chuyện thôi được không?',
            points: 5,
            reply: [{ who: 'them', en: 'A date with no movie? Who are you?', vi: 'Hẹn hò mà không xem phim? Anh là ai vậy?', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'cinema-date-2',
      title: 'Hẹn hò lần hai: giờ vàng ở cầu câu',
      scene: 'Chiều tà ở cầu câu. Zoe dựng điện thoại trên một cái giá nhỏ để quay hồ lúc hoàng hôn.',
      // Max's drama (docs/drafts/max-drama-draft.md §6): the frame and the three choices stay; Max speaks. What the learner
      // said to Max in the street (S1) is a flag (max-sorry / the argued option / max-dared); with no S1 yet none of it plays
      lines: [
        { who: 'them', en: 'Golden hour! Ten minutes of perfect light. Stand there. No, there. Perfect.', vi: 'Giờ vàng! Mười phút ánh sáng đẹp nhất. Đứng đó. Không, chỗ kia. Hoàn hảo.', mood: 'excited', unless: 'max-dared' },
        { who: 'them', en: "Golden hour. Ten minutes. ...I'm still angry about the shutter. Stand there.", vi: 'Giờ vàng. Mười phút. ...Em vẫn còn giận chuyện cửa cuốn. Anh đứng đó.', mood: 'serious', if: 'max-dared' },
        { who: 'you', en: 'Am I in your film now?', vi: 'Giờ anh được vào phim của em à?' },
        { who: 'them', en: "You're an extra. Extras don't talk. Now look at the lake like you're sad.", vi: 'Anh là diễn viên quần chúng. Quần chúng không được nói. Giờ nhìn ra hồ như đang buồn đi.', mood: 'tease', unless: 'max-dared' },
        { who: 'them', en: "You're an extra on probation. Lake.", vi: 'Anh là diễn viên quần chúng đang bị theo dõi. Nhìn hồ đi.', mood: 'serious', if: 'max-dared' },
        { who: 'them', en: "Emma says Max told her you said sorry. ...Thanks. But I said my own sorry. Don't carry mine.", vi: 'Emma bảo Max kể anh đã xin lỗi. ...Cảm ơn. Nhưng em xin lỗi anh ấy rồi. Đừng gánh phần của em.', mood: 'gentle', if: 'max-sorry' },
        { who: 'them', en: "Ben says you and Max had words. ...I'm not a prize. Nothing to win here. Don't try.", vi: 'Ben bảo anh với Max có chuyện. ...Em không phải giải thưởng. Ở đây chẳng có gì để thắng. Đừng cố.', mood: 'serious', if: 'cinema-max-1-b' },
        { who: 'narr', vi: 'Tiếng bước chân trên ván cầu. Max đặt cái chân máy Zoe để quên ở tiệm xuống, rồi nhìn thẳng bạn.' },
        { who: 'narr', vi: 'Gió thổi mạnh. Không ai nói gì. Chiếc phao trên mặt hồ khẽ chìm xuống.', cg: 'zoe-cg-max-on-pier' },
        { who: 'other', as: 'phone', en: 'Your tripod. Left it at the shop.', vi: 'Chân máy của em. Em bỏ quên ở tiệm.' },
        { who: 'them', en: 'Thanks, Max.', vi: 'Cảm ơn anh, Max.', mood: 'gentle' },
        { who: 'narr', vi: 'Max quay sang bạn. Không nói gì rất lâu.' },
        { who: 'other', as: 'phone', en: 'Held that tripod two hours once. Wrong light, she said. My shadow.', vi: 'Có lần tôi cầm chân máy hai tiếng. Cô ấy bảo sai ánh sáng. Là cái bóng của tôi.' },
        { who: 'other', as: 'phone', en: "You said sorry. Fine. Not done with you.", vi: 'Cậu xin lỗi. Được. Tôi chưa xong với cậu.', if: 'max-sorry' },
        { who: 'other', as: 'phone', en: 'Keep your distance. I\'ll keep mine.', vi: 'Cậu giữ khoảng cách. Tôi cũng vậy.', if: 'cinema-max-1-b' },
        { who: 'other', as: 'phone', en: "Tell him I'm not here for him.", vi: 'Em bảo cậu ta là anh không đến vì cậu ta.', if: 'max-dared' },
        { who: 'them', en: 'Tell him yourself, Max.', vi: 'Anh tự nói với anh ấy đi, Max.', mood: 'serious', if: 'max-dared' },
        { who: 'other', as: 'phone', en: 'No.', vi: 'Thôi.', if: 'max-dared' },
        { who: 'other', as: 'phone', en: 'Well?', vi: 'Sao?', unless: 'max-dared' },
        { who: 'narr', vi: 'Max nói nhỏ với Zoe vài câu, rồi đi về phía thị trấn, không nhìn lại.' },
        { who: 'them', en: "He says my phone is fixed. And he asked me not to bring you to his shop.", vi: 'Anh ấy bảo điện thoại em sửa xong rồi. Và dặn em đừng dẫn anh tới tiệm.', mood: 'sad' },
        { who: 'them', en: 'We lost the golden hour. But I got you looking sad at the lake. No acting needed.', vi: 'Mất giờ vàng rồi. Nhưng em quay được cảnh anh buồn nhìn ra hồ. Khỏi cần diễn.', mood: 'tease' },
        { who: 'them', en: "I'm not choosing between you two every time you're in the same place. I chose. I make my own calls.", vi: 'Em sẽ không chọn lại mỗi lần hai người đứng cùng một chỗ. Em chọn rồi. Em tự quyết.', mood: 'serious', if: 'max-s1' },
        { who: 'them', en: 'I chose you. And I would choose you again.', vi: 'Em đã chọn anh. Và em sẽ lại chọn anh lần nữa.', mood: 'love', pose: 'front' },
      ],
      choice: {
        after: 18,
        q: 'Max đứng đó nhìn bạn. Bạn nói gì với anh ấy?',
        options: [
          {
            id: 'cinema-date-2-a',
            en: "Max, I'm sorry. It wasn't fair to you, and I know it.",
            vi: 'Max, tôi xin lỗi. Như thế là không công bằng với anh, tôi biết.',
            points: 20,
            reply: [
              { who: 'other', as: 'phone', en: 'Heard you.', vi: 'Nghe rồi.' },
              { who: 'other', as: 'phone', en: "Already said it. I'm not deaf.", vi: 'Nói rồi. Tôi đâu có điếc.', if: 'max-sorry' },
              { who: 'other', as: 'phone', en: 'I swung at a wall next to your head. That\'s mine. Not yours.', vi: 'Tôi đã nện vào bức tường cạnh đầu cậu. Đó là phần của tôi. Không phải của cậu.', if: 'max-dared' },
              { who: 'them', en: "He didn't nod. But he heard you. That's a lot for Max.", vi: 'Anh ấy không gật đầu. Nhưng anh ấy nghe rồi. Với Max thế là nhiều lắm.', mood: 'gentle' },
            ],
          },
          {
            id: 'cinema-date-2-b',
            en: "(You say nothing and take Zoe's hand.)",
            vi: '(Bạn im lặng, nắm lấy tay Zoe.)',
            points: 10,
            reply: [
              { who: 'narr', vi: 'Max nhìn hai bàn tay đang nắm nhau.' },
              { who: 'other', as: 'phone', en: 'Right.', vi: 'Phải rồi.' },
              { who: 'them', en: "Okay. Okay. I'm alright.", vi: 'Được rồi. Được rồi. Em ổn mà.', mood: 'gentle' },
            ],
          },
          {
            id: 'cinema-date-2-c',
            en: 'This is between me and Zoe now, mate.',
            vi: 'Giờ đây là chuyện của tôi với Zoe rồi, anh bạn.',
            points: -10,
            reply: [
              { who: 'other', as: 'phone', en: 'Yeah. It is. Always was.', vi: 'Ừ. Đúng thế. Lúc nào cũng vậy.' },
              { who: 'them', en: "Don't. Don't talk to him like that. Please.", vi: 'Đừng. Đừng nói với anh ấy kiểu đó. Em xin anh.', mood: 'hurt' },
            ],
          },
        ],
      },
    },
    {
      id: 'cinema-date-3',
      title: 'Hẹn hò lần ba: suất chiếu riêng',
      scene: 'Nửa đêm, rạp vắng tanh, Zoe chiếu bộ phim cũ cô thích nhất lên màn hình lớn cho riêng hai người.',
      lines: [
        { who: 'them', en: 'Welcome to my private screening. Tonight: the film I watched a hundred times as a kid.', vi: 'Chào mừng đến suất chiếu riêng của em. Tối nay: bộ phim em xem cả trăm lần hồi nhỏ.', mood: 'excited' },
        { who: 'you', en: 'A hundred times? Do you know all the lines?', vi: 'Cả trăm lần? Em thuộc hết lời thoại à?' },
        { who: 'them', en: "All of them. And I do the voices. You've been warned.", vi: 'Thuộc hết. Còn nhại cả giọng nữa. Báo trước rồi đấy.', mood: 'laugh' },
        { who: 'them', en: 'I was so shy at school. These people on the screen were my only friends.', vi: 'Hồi đi học em nhút nhát lắm. Mấy người trên màn hình này là bạn duy nhất của em.', mood: 'wistful', cg: 'zoe-cg-midnight-screening' },
        // Max's drama (docs/drafts/max-drama-draft.md §7): he knocks and stays in the doorway; what he says to the learner turns on
        // how far he has thawed (max-warm / max-mid / max-cold: core/town/maxDrama, mid when the street scene never was);
        // the cold one is the other scene `cinema-date-3-cold` (he speaks to Zoe only, and there is nothing to answer)
        { who: 'narr', vi: 'Tiếng gõ cửa sảnh. Max đứng ở ngưỡng cửa, túi bỏng ngô trên tay. Anh đặt xuống ghế gần cửa, không bước vào.' },
        { who: 'other', as: 'phone', en: 'Extra butter. For Zoe. Not you.', vi: 'Thêm bơ. Cho Zoe. Không phải cậu.' },
        { who: 'other', as: 'phone', en: 'She hates country music. Never told me. I knew.', vi: 'Cô ấy ghét nhạc đồng quê. Chưa bao giờ nói. Tôi biết.' },
        { who: 'other', as: 'phone', en: 'You make her cry, I fix your phone. Country music. Forever.', vi: 'Cậu làm cô ấy khóc, tôi sửa điện thoại cậu. Nhạc đồng quê. Mãi mãi.' },
        { who: 'other', as: 'phone', en: 'Found it funny again.', vi: 'Lại thấy nó buồn cười rồi.', if: 'max-warm' },
        { who: 'other', as: 'phone', en: 'Still not funny. Said it, though.', vi: 'Vẫn chưa buồn cười. Nhưng nói rồi.', if: 'max-mid' },
        { who: 'narr', vi: 'Max bật cười một tiếng ngắn rồi đi.', if: 'max-warm' },
        { who: 'narr', vi: 'Max gật nhẹ về phía Zoe, không về phía bạn. Rồi anh đi.', if: 'max-mid' },
        { who: 'them', en: "Extra butter. He remembers everything I like. And I never told him I hate his country music. He just knew.", vi: 'Thêm bơ. Anh ấy nhớ hết cái em thích. Còn em chưa bao giờ nói là em ghét nhạc đồng quê của anh ấy. Anh ấy tự biết.', mood: 'gentle' },
        { who: 'them', en: "There's a note on the bag. 'Don't cry at the sad part.'", vi: 'Trên túi có mảnh giấy. "Đừng khóc ở đoạn buồn."', mood: 'surprised' },
        { who: 'them', en: "Okay. Now I'm crying anyway. Shh. My favorite scene.", vi: 'Rồi. Đằng nào em cũng khóc rồi. Suỵt. Cảnh em thích nhất đấy.', mood: 'moved' },
      ],
    },
  ],
  moreDates: [
    {
      id: 'cinema-date-4',
      title: 'Hẹn hò lần bốn: cô bé bước ra khỏi trang giấy',
      scene: 'Khuya ở căn hộ Zoe. Trên màn hình máy tính là bản phác thảo cho phim mới: một cô gái tóc hồng trong ô truyện tranh.',
      // branching (docs/romance-branching.md): the key line (5) turns on can't / can ("I can't act in front of people");
      // heard as "can", the cheer that she has it already is the miss
      lines: [
        { who: 'them', en: "Don't laugh. It's just a sketch for my next film.", vi: 'Đừng cười. Mới là bản phác cho phim tiếp theo của em thôi.', mood: 'flustered', outfit: 'home' },
        { who: 'you', en: 'Is that the comic girl? From your first film?', vi: 'Cô bé truyện tranh đây à? Trong phim đầu tiên của em?' },
        { who: 'them', en: 'Yes. All grown up. Last time she stayed inside the comic. This time she walks out.', vi: 'Ừ. Lớn rồi. Lần trước cô ấy ở yên trong truyện. Lần này cô ấy bước ra.', mood: 'thinking', cg: 'zoe-cg-comic-girl' },
        { who: 'them', en: 'As a kid, I was never the girl who gets the guy. I was her best friend.', vi: 'Hồi nhỏ, em chưa bao giờ là cô gái có được chàng trai. Em là bạn thân của cô ấy.', mood: 'wistful' },
        { who: 'them', en: 'This time I want to play her myself. On the big screen.', vi: 'Lần này em muốn tự đóng vai cô ấy. Trên màn ảnh lớn.', mood: 'nervous' },
        { who: 'them', en: "And I can't act in front of people.", vi: 'Mà em không diễn được trước mặt người khác.', mood: 'serious' },
        { who: 'them', en: "You've loved someone before. Sometimes I'm scared I'm just the best friend in your story too.", vi: 'Anh từng yêu người khác rồi. Đôi khi em sợ mình cũng chỉ là cô bạn thân trong chuyện của anh.', mood: 'sad', ifEx: true },
        { who: 'you', en: "You're not the best friend in my story. You're the one I call first.", vi: 'Em không phải cô bạn thân trong chuyện của anh. Em là người đầu tiên anh gọi.', ifEx: true },
        { who: 'them', en: "My mom always said, 'Don't show off, Zoe.' So I never did.", vi: 'Hồi nhỏ mẹ em hay bảo: "Đừng có khoe, Zoe." Thế là em chẳng bao giờ dám.', mood: 'wistful', unlessEx: true },
        { who: 'you', en: "Being seen isn't showing off, Zoe.", vi: 'Được người ta nhìn thấy đâu phải là khoe, Zoe.', unlessEx: true },
        { who: 'them', en: "Okay. Tomorrow I write the first scene. You're buying the bubble tea.", vi: 'Được. Mai em viết cảnh đầu tiên. Anh lo trà sữa nhé.', mood: 'happy' },
      ],
      choice: {
        after: 5,
        hear: [5],
        q: 'Zoe nhìn bản phác trên màn hình. Bạn nói gì?',
        options: [
          {
            id: 'cinema-date-4-d',
            en: 'Then we start small. Just you, me and my phone.',
            vi: 'Vậy mình bắt đầu nhỏ thôi. Chỉ em, anh, và cái điện thoại của anh.',
            points: 20,
            heard: true,
            sets: ['zoe-audience-of-one'],
            reply: [{ who: 'them', en: 'Small. Okay. Small I can do.', vi: 'Nhỏ thôi. Được. Nhỏ thì em làm được.', mood: 'moved' }],
          },
          {
            id: 'cinema-date-4-e',
            act: 'joke',
            en: 'Practice on me. I fall asleep in movies anyway.',
            vi: 'Tập trước mặt anh đi. Đằng nào anh xem phim cũng ngủ gật.',
            points: 15,
            heard: true,
            sets: ['zoe-audience-of-one'],
            reply: [{ who: 'them', en: "You do. Every single time. Okay, maybe I can.", vi: 'Đúng thế. Lần nào cũng ngủ. Được, có khi em làm được.', mood: 'laugh' }],
          },
          {
            id: 'cinema-date-4-f',
            en: "Then let's invite everyone to watch you rehearse.",
            vi: 'Vậy mình mời mọi người tới xem em tập.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: 'Everyone? Did you hear what I just said?', vi: 'Mọi người á? Anh có nghe em vừa nói gì không?', mood: 'pout' },
              { who: 'them', en: "I can't. I can't act when people watch me.", vi: 'Em không làm được. Em không diễn được khi có người nhìn.', mood: 'sad', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Zoe nói lại, chậm hơn. Giờ bạn nói gì?',
              options: [
                {
                  id: 'cinema-date-4-f1',
                  en: 'Sorry. Then start with one person. Me.',
                  vi: 'Xin lỗi em. Vậy bắt đầu với một người thôi. Anh.',
                  points: 10,
                  sets: ['zoe-audience-of-one'],
                  reply: [{ who: 'them', en: 'One person. I can work with that.', vi: 'Một người. Thế thì em làm được.', mood: 'gentle' }],
                },
                {
                  id: 'cinema-date-4-f2',
                  en: "Everyone gets nervous. You'll be fine.",
                  vi: 'Ai chẳng hồi hộp. Em sẽ ổn thôi.',
                  points: -5,
                  reply: [{ who: 'them', en: 'Maybe. Ask me again after I try it once.', vi: 'Có thể. Đợi em thử một lần rồi hẵng nói.', mood: 'sad' }],
                },
              ],
            },
          },
          {
            id: 'cinema-date-4-g',
            en: "Then you're ready. I'll ask Tom to start on a poster.",
            vi: 'Vậy là em sẵn sàng rồi. Để anh nhờ Tom làm áp phích.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: 'A poster? With my face on it? For people to look at? No.', vi: 'Áp phích á? Có mặt em trên đó? Cho người ta nhìn? Không đâu.', mood: 'scared' }],
          },
        ],
      },
    },
    {
      id: 'cinema-date-5',
      title: 'Hẹn hò lần năm: mặt mình trên áp phích',
      scene: 'Tối, bảng tin trước rạp. Tom vừa dán áp phích phim mới của Zoe — khuôn mặt cô chiếm nửa tờ giấy, dưới ánh đèn neon hồng.',
      lines: [
        { who: 'them', en: 'Tom made this without asking. Look at that. My face. Huge.', vi: 'Tom làm mà không hỏi em. Nhìn kìa. Mặt em. To đùng.', mood: 'surprised', cg: 'zoe-cg-poster' },
        { who: 'you', en: "It's a good poster. You look like a star.", vi: 'Áp phích đẹp mà. Em trông như ngôi sao.' },
        { who: 'them', en: "Is my nose really that big? Don't answer that.", vi: 'Mũi em to thế thật à? Đừng trả lời.', mood: 'flustered' },
        { who: 'them', en: "Stars get watched. I've only ever watched.", vi: 'Ngôi sao thì bị người ta nhìn. Em từ trước đến giờ chỉ biết nhìn thôi.', mood: 'scared' },
        { who: 'them', en: "And Emma stopped to look. She said, 'Nice poster.' Emma! Talking to me!", vi: 'Mà Emma dừng lại xem đấy. Chị ấy bảo: "Áp phích đẹp." Emma! Nói chuyện với em!', mood: 'excited' },
        { who: 'them', en: "Tom printed two hundred of these. If the film is bad, that's two hundred copies of my face. Being bad.", vi: 'Tom in hai trăm tờ. Phim mà dở thì là hai trăm khuôn mặt em. Đang dở.', mood: 'worried' },
        { who: 'you', en: "Then I'll buy the first ticket. And keep the stub forever.", vi: 'Vậy anh mua vé đầu tiên. Rồi giữ cuống vé mãi mãi.' },
        { who: 'them', en: "You're impossible. Keep talking.", vi: 'Anh đúng là hết thuốc chữa. Nói tiếp đi.', mood: 'flustered', pose: 'front' },
      ],
    },
    {
      id: 'cinema-date-6',
      title: 'Hẹn hò lần sáu: tin nhắn cho Max',
      scene: 'Mưa ngoài cửa kính rạp. Zoe đứng bên cửa sổ, ngón tay lơ lửng trên nút Gửi — cuộc trò chuyện với Max mở sẵn.',
      lines: [
        { who: 'narr', vi: 'Trên màn hình điện thoại: "Max, will you come to the premiere? It would mean—" Xóa. Gõ lại. Xóa.' },
        { who: 'them', en: "I wasn't going to send it. I just… typed it.", vi: 'Em đâu định gửi. Em chỉ… gõ thôi.', mood: 'flustered', cg: 'zoe-cg-unsent' },
        { who: 'them', en: 'Then Max texted me first. Tom must have shown him the poster.', vi: 'Rồi Max nhắn cho em trước. Chắc Tom cho anh ấy xem áp phích rồi.', mood: 'nervous' },
        { who: 'them', en: "'I'll think about coming. Don't text.' That's all.", vi: '"Để anh nghĩ xem có đến không. Đừng nhắn." Thế thôi.', mood: 'hurt' },
        { who: 'them', en: 'Max taught me to edit. My first film, he sat with me every night. Every cut.', vi: 'Max dạy em dựng phim đấy. Phim đầu tiên, đêm nào anh ấy cũng ngồi cạnh em. Từng đoạn cắt.', mood: 'wistful' },
        { who: 'them', en: 'Is it wrong to want him there?', vi: 'Muốn anh ấy có mặt hôm đó là sai à?', mood: 'sad' },
        { who: 'them', en: 'You told me to go after him that night. I never forgot that.', vi: 'Hôm đó anh bảo em đi theo anh ấy. Em chưa bao giờ quên.', mood: 'love', if: 'cinema-confess-a' },
        { who: 'them', en: "That night in the lobby was a mess. I'd still say yes again.", vi: 'Đêm ở sảnh rạp đó rối tung. Nhưng em vẫn sẽ nói có lần nữa.', mood: 'love', unless: 'cinema-confess-a' },
        { who: 'them', en: "Okay. Phone down. Hot chocolate, then we fix the sound in scene four.", vi: 'Rồi. Cất điện thoại. Uống sô-cô-la nóng, rồi mình sửa tiếng ở cảnh bốn.', mood: 'gentle' },
      ],
      choice: {
        after: 5,
        q: 'Zoe khóa máy, mắt đỏ. Bạn nói gì?',
        options: [
          {
            id: 'cinema-date-6-a',
            en: "It's not wrong. But you don't need his okay to make your film. Not his. Not mine.",
            vi: 'Không sai. Nhưng em không cần anh ấy gật đầu mới được làm phim. Không cần anh ấy. Cũng không cần anh.',
            points: 20,
            reply: [{ who: 'them', en: "Not even yours? That's scary. And kind of great.", vi: 'Cả anh cũng không à? Nghe đáng sợ. Mà cũng hay hay.', mood: 'moved' }],
          },
          {
            id: 'cinema-date-6-b',
            en: "It's kind. Give him time. He's still hurt.",
            vi: 'Thế là tử tế. Cho anh ấy thời gian. Anh ấy vẫn còn đau.',
            points: 15,
            reply: [{ who: 'them', en: 'Time. Yeah. I can give him that.', vi: 'Thời gian. Ừ. Cái đó em cho được.', mood: 'gentle' }],
          },
          {
            id: 'cinema-date-6-c',
            en: 'Maybe make it smaller. Skip the big premiere.',
            vi: 'Hay làm nhỏ thôi. Bỏ buổi công chiếu lớn đi.',
            points: 0,
            reply: [{ who: 'them', en: "That's what my fear says. I didn't think you'd say it too.", vi: 'Nỗi sợ của em cũng nói y thế. Em không nghĩ anh cũng nói vậy.', mood: 'hurt' }],
          },
        ],
      },
    },
    {
      id: 'cinema-date-7',
      title: 'Hẹn hò lần bảy: Iris sẽ đến',
      scene: 'Suất cuối đã tan. Zoe ngồi một mình giữa rạp trống, đèn lối đi còn sáng xanh lạnh, màn hình lớn tối đen.',
      // branching (docs/romance-branching.md §8): the key line (7) turns on "I'd have" / "I'll": she would have hidden a
      // year ago, not now; heard as "I'll say no", taking her home is the miss, as warm as the right answers (with its
      // second chance: she calls the learner back). "Then don't say no this time" follows from what she said: only clumsy
      lines: [
        { who: 'them', en: 'When the house is empty, I can hear myself think. I hate it.', vi: 'Rạp trống thì em nghe thấy mình nghĩ. Em ghét cái đó.', mood: 'sad', cg: 'zoe-cg-empty-seats' },
        { who: 'you', en: 'What are you thinking about?', vi: 'Em đang nghĩ gì?' },
        { who: 'them', en: 'Iris from the Lumen is coming to the premiere. The real Lumen. In Westbay.', vi: 'Iris bên rạp Lumen sẽ đến buổi công chiếu. Rạp Lumen thật. Ở Westbay.', mood: 'nervous' },
        { who: 'them', en: "If she likes it, she'll show it there. And she wants me to make something for them.", vi: 'Chị ấy mà thích thì sẽ chiếu phim ở đó. Còn muốn em làm một phim cho rạp nữa.', mood: 'excited' },
        { who: 'you', en: "Zoe, that's amazing!", vi: 'Zoe, tuyệt quá còn gì!' },
        { who: 'them', en: 'Is it? A month ago the whole town was angry with me. Now I get a poster, a premiere and Westbay?', vi: 'Thế à? Một tháng trước cả thị trấn còn giận em. Giờ em có áp phích, buổi công chiếu, rồi cả Westbay?', mood: 'scared' },
        { who: 'them', en: 'In fifth grade I got the lead in the school play. I froze. Ruby, my best friend, said my lines.', vi: 'Năm lớp năm em được vai chính trong vở kịch của trường. Em đứng đơ ra. Ruby, bạn thân em, nói lời thoại thay em.', mood: 'sad' },
        { who: 'them', en: "A year ago, I'd have said no to Iris. I'd have hidden in the ticket booth.", vi: 'Một năm trước, chắc em đã từ chối Iris rồi. Em đã trốn trong quầy vé rồi.', mood: 'wistful' },
        { who: 'them', en: "Thank you for not saying it's gonna be okay. Stay till the lights go out?", vi: 'Cảm ơn anh đã không bảo là mọi chuyện sẽ ổn. Ở lại tới khi đèn tắt nhé?', mood: 'gentle', unless: 'cinema-date-7-f2' },
        { who: 'them', en: 'Stay anyway. Till the lights go out.', vi: 'Thôi, cứ ở lại đi. Tới khi đèn tắt.', mood: 'sad', if: 'cinema-date-7-f2' },
      ],
      choice: {
        after: 7,
        hear: [7],
        q: 'Zoe nói nhanh, mắt nhìn màn hình tối. Bạn làm gì?',
        options: [
          {
            id: 'cinema-date-7-e',
            en: "But you didn't hide. You're still here. So am I.",
            vi: 'Nhưng em đâu có trốn. Em vẫn ở đây. Anh cũng thế.',
            points: 20,
            heard: true,
            sets: ['zoe-stayed'],
            reply: [
              { who: 'narr', vi: 'Zoe bật cười khẽ, rồi tựa đầu vào vai bạn.', mood: 'gentle' },
              { who: 'them', en: 'Still here. Both of us.', vi: 'Vẫn ở đây. Cả hai mình.', mood: 'moved' },
            ],
          },
          {
            id: 'cinema-date-7-f',
            en: "Then don't say no this time. I'll be right next to you.",
            vi: 'Vậy lần này đừng từ chối. Anh sẽ ở ngay cạnh em.',
            // it follows from what she said: clumsy, not misheard
            points: 0,
            heard: true,
            reply: [
              { who: 'them', en: "Who's saying no? Not me. Not this time.", vi: 'Ai từ chối đâu? Không phải em. Lần này thì không.', mood: 'pout' },
              { who: 'them', en: "A year ago, I'd have said no. Not now.", vi: 'Một năm trước thì em đã từ chối. Giờ thì không.', mood: 'gentle', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Zoe nói lại, chậm hơn. Giờ bạn làm gì?',
              options: [
                {
                  id: 'cinema-date-7-b1',
                  act: 'stay',
                  en: "Sorry. I'm here.",
                  vi: 'Xin lỗi em. Anh ở đây.',
                  points: 10,
                  sets: ['zoe-stayed'],
                  reply: [{ who: 'them', en: 'Okay. Then sit. Right here, next to me.', vi: 'Ừ. Vậy ngồi đi. Ngay đây, cạnh em.', mood: 'gentle' }],
                },
                {
                  id: 'cinema-date-7-f2',
                  en: "Just promise me you won't call her.",
                  vi: 'Chỉ cần hứa với anh là em sẽ không gọi cho chị ấy.',
                  points: -5,
                  reply: [{ who: 'them', en: "I won't. I'm not hiding. But you're not hearing me tonight.", vi: 'Em không gọi đâu. Em có trốn đâu. Nhưng tối nay anh chẳng nghe em nói gì cả.', mood: 'sad' }],
                },
              ],
            },
          },
          {
            id: 'cinema-date-7-g',
            act: 'joke',
            en: "You'd have hidden from me too. Admit it.",
            vi: 'Chắc em cũng trốn anh luôn. Nhận đi.',
            points: 10,
            heard: true,
            sets: ['zoe-stayed'],
            reply: [
              { who: 'them', en: 'I did hide from you. A whole week. Behind the popcorn machine. Then you showed up with daisies.', vi: 'Em có trốn anh mà. Cả một tuần. Sau cái máy bỏng ngô. Rồi anh xuất hiện với bó hoa cúc.', mood: 'laugh' },
            ],
          },
          {
            id: 'cinema-date-7-d',
            act: 'leave',
            en: "Okay. Then let's get you home. No big decisions tonight.",
            vi: 'Ừ. Vậy để anh đưa em về. Tối nay không quyết gì lớn cả.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "Home? I don't want to go home. You go. I'll lock up.", vi: 'Về á? Em không muốn về. Anh về trước đi, em khóa cửa.', mood: 'hurt' },
              { who: 'narr', vi: 'Bạn ra tới cửa sảnh thì nghe Zoe gọi với theo.' },
              { who: 'them', en: "I said a year ago I'd have hidden. Not now. Could you stay?", vi: 'Em bảo là một năm trước em đã trốn. Giờ thì không. Anh ở lại được không?', mood: 'sad', careful: true },
            ],
            then: {
              id: 'back',
              after: 2,
              q: 'Zoe gọi bạn lại. Bạn làm gì?',
              options: [
                {
                  id: 'cinema-date-7-d1',
                  act: 'stay',
                  vi: 'Quay lại, ngồi xuống cạnh cô.',
                  points: 10,
                  sets: ['zoe-stayed'],
                  reply: [{ who: 'them', en: "Sorry. I'm bad at asking.", vi: 'Xin lỗi. Em dở khoản nhờ vả lắm.', mood: 'gentle' }],
                },
                {
                  id: 'cinema-date-7-d2',
                  act: 'leave',
                  vi: 'Bảo mai gặp, rồi về.',
                  points: -5,
                  sets: ['zoe-left-alone'],
                  rejoin: 'end',
                  reply: [{ who: 'narr', vi: 'Cửa sảnh khép lại sau lưng bạn. Trong rạp, Zoe vẫn ngồi một mình.' }],
                },
              ],
            },
          },
        ],
      },
    },
    {
      id: 'cinema-date-8',
      title: 'Hẹn hò lần tám: xóa phim',
      scene: 'Đêm trước buổi công chiếu, ở căn hộ Zoe. Đèn tắt hết, chỉ còn màn hình máy tính sáng.',
      // branching, the crisis (docs/romance-branching.md §3): date 7 remembered (3, 4); the key line (6) turns on
      // "haven't" / "I've": she has not called Iris to cancel yet; heard as called, fixing it with Iris tomorrow is the
      // miss (d, e: as warm as the right a, b), and walking out after d is the only way she ends it (with the route's bond
      // low). `zoe-lights`: he said he would hold the lights (8-a, 8-c1); `zoe-walked-out`: he left and she shot alone
      // (date 9 and the return date remember it)
      lines: [
        { who: 'narr', vi: 'Trên máy tính, timeline phim mới trống trơn. Thùng rác hiện "Empty". Bên cạnh, điện thoại của Zoe mở sẵn số của Iris.' },
        { who: 'them', en: "Don't come closer. I already did it. The edit is gone. The last scene too.", vi: 'Đừng lại gần. Em làm rồi. Bản dựng mất rồi. Cả cảnh cuối nữa.', mood: 'cry', outfit: 'everyday', cg: 'zoe-cg-deleted' },
        { who: 'them', en: 'I watched the last scene tonight. I froze in it. Just like the school play.', vi: 'Tối nay em xem lại cảnh cuối. Em đứng đơ ra trong đó. Y như hồi vở kịch ở trường.', mood: 'cry' },
        { who: 'them', en: 'The other night you sat with me in the empty cinema. Please stay now.', vi: 'Hôm trước anh ngồi với em trong rạp trống. Giờ ở lại nữa nhé.', mood: 'cry', if: 'zoe-stayed' },
        { who: 'them', en: 'Last time I asked you to stay, you went home. Maybe you were right.', vi: 'Lần trước em nhờ anh ở lại, anh về. Có khi anh đúng.', mood: 'hurt', if: 'zoe-left-alone', unless: 'zoe-stayed' },
        { who: 'them', en: "Tomorrow I'll sell tickets and watch from the back row. That's my seat.", vi: 'Mai em sẽ bán vé, rồi xem từ hàng ghế cuối. Đó là chỗ của em.', mood: 'sad' },
        { who: 'them', en: "Iris? I haven't called her yet.", vi: 'Còn Iris á? Em chưa gọi cho chị ấy.', mood: 'serious' },
        { who: 'you', en: "You've watched other people be brave your whole life. Let them watch you this time.", vi: 'Cả đời em đã ngồi xem người khác can đảm. Lần này để người ta xem em.', unless: 'zoe-lights' },
        { who: 'them', en: "Okay. I'll shoot the last scene again tonight. The rest is only rough clips on the camera. I'll show it anyway.", vi: 'Được. Đêm nay em quay lại cảnh cuối. Phần còn lại chỉ là mấy đoạn thô trong máy quay. Em vẫn sẽ chiếu.', mood: 'determined', unless: 'zoe-lights' },
        { who: 'them', en: "Okay. The rest is only rough clips on the camera. I'll show it anyway.", vi: 'Được. Phần còn lại chỉ là mấy đoạn thô trong máy quay. Em vẫn sẽ chiếu.', mood: 'determined', if: 'zoe-lights' },
        { who: 'narr', vi: 'Zoe gọi Tom xin chìa khóa rạp. Ở rạp, cô lấy máy quay từ dưới quầy vé ra, rồi đưa bạn cây đèn.' },
      ],
      choice: {
        after: 6,
        hear: [6],
        q: 'Zoe ôm gối, nhìn bạn chờ. Bạn nói gì?',
        options: [
          {
            id: 'cinema-date-8-a',
            en: "Then don't call. We shoot the last scene again. Tonight. I'll hold the lights.",
            vi: 'Vậy đừng gọi. Mình quay lại cảnh cuối. Ngay đêm nay. Anh cầm đèn.',
            points: 25,
            heard: true,
            sets: ['zoe-lights'],
            reply: [
              { who: 'narr', vi: 'Zoe ngẩng lên nhìn bạn, như không tin vào tai mình.' },
              { who: 'them', en: "All night? You'd really do that?", vi: 'Cả đêm á? Anh làm thật à?', mood: 'surprised' },
            ],
          },
          {
            id: 'cinema-date-8-b',
            en: "Then nothing's lost yet. You're allowed to want this, Zoe. All of it.",
            vi: 'Vậy là chưa mất gì cả. Em được phép muốn điều này, Zoe. Tất cả.',
            points: 20,
            heard: true,
            reply: [{ who: 'them', en: 'Allowed. Nobody ever told me that.', vi: 'Được phép. Chưa ai từng nói với em câu đó.', mood: 'moved' }],
          },
          {
            id: 'cinema-date-8-d',
            en: "Then call her back tomorrow. Tell her you're better. I'll come with you.",
            vi: 'Vậy mai gọi lại cho chị ấy. Bảo em khỏe rồi. Anh đi cùng em.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: 'Call her back? I never called her.', vi: 'Gọi lại á? Em đã gọi đâu.', mood: 'pout' },
              { who: 'them', en: "I haven't called her. Not yet.", vi: 'Em chưa gọi cho chị ấy. Chưa gọi.', mood: 'sad', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Zoe nói lại, chậm hơn. Bạn làm gì?',
              options: [
                {
                  id: 'cinema-date-8-c1',
                  act: 'stay',
                  en: "Sorry. Then don't call. Get the camera. I'll hold the lights.",
                  vi: 'Xin lỗi em. Vậy đừng gọi. Lấy máy quay. Anh cầm đèn.',
                  points: 12,
                  sets: ['zoe-lights'],
                  reply: [{ who: 'them', en: "Okay. Okay. The battery's in the drawer. Hurry.", vi: 'Rồi. Rồi. Pin trong ngăn kéo. Nhanh lên.', mood: 'determined' }],
                },
                {
                  id: 'cinema-date-8-c2',
                  act: 'leave',
                  vi: 'Cầm áo khoác, bảo mai gặp lại, rồi ra về.',
                  points: -10,
                  sets: ['zoe-walked-out'],
                  ends: 'part',
                  reply: [
                    { who: 'them', en: "Don't come back tomorrow. I think we should stop. Both of us.", vi: 'Mai anh đừng đến nữa. Em nghĩ mình nên dừng lại. Cả hai.', mood: 'cry', if: 'bond-low' },
                    { who: 'narr', vi: 'Cửa khép lại sau lưng bạn. Trong phòng, màn hình tắt.', if: 'bond-low' },
                    { who: 'narr', vi: 'Bạn ra tới cầu thang thì điện thoại rung. Tin nhắn của Zoe.', unless: 'bond-low' },
                    { who: 'them', en: "Fine. I'll shoot it alone. The camera's charged, if you change your mind.", vi: 'Được. Em tự quay một mình. Máy quay sạc đầy rồi, nếu anh đổi ý.', mood: 'hurt', unless: 'bond-low' },
                  ],
                },
              ],
            },
          },
          {
            id: 'cinema-date-8-e',
            en: "Then it's done. Come here. We'll fix it with her in the morning.",
            vi: 'Vậy là xong rồi. Lại đây. Sáng mai mình nói lại với chị ấy.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "Fix it? There's nothing to fix. Not yet.", vi: 'Nói lại á? Có gì đâu mà nói lại. Chưa có gì cả.', mood: 'pout' },
              { who: 'them', en: "I haven't called her. I'm still deciding.", vi: 'Em chưa gọi cho chị ấy. Em vẫn đang nghĩ.', mood: 'sad', careful: true },
            ],
          },
        ],
      },
    },
    {
      id: 'cinema-date-9',
      title: 'Hẹn hò lần chín: quay lại lúc hai giờ sáng',
      scene: 'Rạp lúc hai giờ sáng. Máy quay đứng trên chân máy giữa lối đi, dây sạc vắt qua tay ghế, hai cốc cà phê đã nguội.',
      lines: [
        { who: 'them', en: 'Again. Last scene, try number eleven. You said all night. You meant it.', vi: 'Lại nào. Cảnh cuối, lần thứ mười một. Anh bảo cả đêm. Anh nói thật.', mood: 'laugh', if: 'cinema-date-8-a' },
        { who: 'them', en: 'Again. Last scene, try number eleven. Your arms are shaking. So are mine.', vi: 'Lại nào. Cảnh cuối, lần thứ mười một. Tay anh run rồi. Tay em cũng thế.', mood: 'laugh', unless: 'cinema-date-8-a' },
        { who: 'them', en: 'But you came back. At one in the morning. With coffee.', vi: 'Nhưng anh đã quay lại. Lúc một giờ sáng. Còn mang cà phê.', mood: 'moved', if: 'zoe-walked-out' },
        { who: 'narr', vi: 'Cửa sảnh mở. Max bước vào, đặt một ổ cứng nhỏ lên tay ghế cạnh Zoe.' },
        { who: 'them', en: 'He kept a copy of my whole edit. From when he fixed my laptop last week.', vi: 'Anh ấy giữ một bản sao cả bản dựng của em. Từ hồi sửa laptop cho em tuần trước.', mood: 'surprised', cg: 'zoe-cg-backup' },
        { who: 'them', en: 'Tom saw me crying in the ticket booth. He called Max.', vi: 'Tom thấy em khóc trong quầy vé. Anh ấy gọi cho Max.', mood: 'moved' },
        // Max's drama (docs/drafts/max-drama-draft.md §7): his nod is earned, not a joke at the learner's expense
        { who: 'other', as: 'phone', en: 'Hit you. Still sorry.', vi: 'Đánh cậu. Vẫn thấy có lỗi.', if: 'max-hit' },
        { who: 'other', as: 'phone', en: "Last scene's the big one. Drop the lights, I'll know.", vi: 'Cảnh cuối là cảnh lớn nhất. Cậu làm rơi đèn, tôi biết.' },
        { who: 'you', en: "I won't.", vi: 'Tôi sẽ không làm rơi.' },
        { who: 'narr', vi: 'Max gật đầu với bạn, lần đầu tiên, rồi đi ra, khép cửa sảnh.' },
        { who: 'them', en: "We keep the new last scene. Ours is better. And Iris? I never called. She'll see it tomorrow.", vi: 'Mình giữ cảnh cuối mới. Cảnh của mình hay hơn. Còn Iris á? Em chưa hề gọi. Mai chị ấy sẽ xem.', mood: 'determined', pose: 'front' },
      ],
    },
    {
      id: 'cinema-date-10',
      title: 'Hẹn hò lần mười: công chiếu',
      scene: 'Đêm công chiếu phim mới của Zoe. Sảnh rạp đầy người; áp phích của cô sáng dưới đèn neon.',
      lines: [
        { who: 'them', en: "I feel sick. Iris is in row three. Max is in the back. He won't clap until the end. If he claps.", vi: 'Em muốn ói. Iris ngồi hàng ba. Max ngồi cuối. Chưa hết phim anh ấy chưa vỗ tay đâu. Nếu có vỗ.', mood: 'nervous', outfit: 'date' },
        { who: 'you', en: "That's normal. And brave. Here, hold my hand.", vi: 'Thế là bình thường. Và can đảm. Đây, nắm tay anh.' },
        { who: 'narr', vi: 'Đèn tắt. Trên màn hình, cô bé truyện tranh nay đã lớn bước ra khỏi trang giấy — và người đóng vai cô là Zoe.' },
        { who: 'them', en: "That's me up there. Remember when my whole audience was you?", vi: 'Em đó, trên kia. Nhớ hồi khán giả của em chỉ có mình anh không?', mood: 'moved', if: 'zoe-audience-of-one' },
        { who: 'them', en: "That's me. Up there. In my own film.", vi: 'Em đó. Trên kia. Trong phim của chính em.', mood: 'moved', unless: 'zoe-audience-of-one' },
        { who: 'narr', vi: 'Credit lăn. Cả rạp vỗ tay. Phía cuối rạp, Max vỗ tay đúng một lần, rồi lặng lẽ đi trước.' },
        { who: 'them', en: "One clap. From Max, that's a standing ovation.", vi: 'Một tiếng vỗ tay. Với Max, thế là đứng dậy vỗ tay rồi.', mood: 'laugh' },
        { who: 'narr', vi: 'Ra đến sảnh, giữa đám đông, Zoe chạy tới ôm chầm lấy bạn.' },
        { who: 'them', en: 'I said every line. Nobody had to say them for me.', vi: 'Em nói hết mọi câu thoại. Không ai phải nói thay em.', mood: 'moved', cg: 'zoe-cg-premiere' },
        { who: 'them', en: 'Iris wants it at the Lumen. I said yes before I could get scared.', vi: 'Iris muốn chiếu phim ở Lumen. Em đồng ý luôn trước khi kịp sợ.', mood: 'excited', pose: 'front' },
      ],
    },
  ],
  // a second courtship after the crisis's break-up (Suitor.again): she shot the last scene alone and premiered without
  // him (date 9 never heard), so this date stands in for the first date's replay
  again: [
    MAX_AGAIN_2,
    {
      id: 'cinema-again-1',
      title: 'Hẹn hò lại: một vé suất cuối',
      scene: 'Mấy tuần sau. Bạn đứng trước quầy vé, mua một vé suất cuối. Zoe ở sau tấm kính.',
      if: 'zoe-walked-out',
      unless: 'cinema-date-9',
      lines: [
        { who: 'them', en: "One ticket for the late show? That's six dollars.", vi: 'Một vé suất cuối à? Sáu đô.', mood: 'serious', outfit: 'work' },
        { who: 'you', en: 'And five minutes, if you have them.', vi: 'Và năm phút, nếu em rảnh.' },
        { who: 'them', en: 'You walked out that night. I shot the last scene alone.', vi: 'Đêm đó anh bỏ về. Em quay cảnh cuối một mình.', mood: 'hurt' },
        { who: 'them', en: 'It was bad. Then, around take nine, it was good.', vi: 'Dở lắm. Rồi tới khoảng lần thứ chín thì hay.', mood: 'gentle' },
        { who: 'them', en: "The premiere happened. Iris came. Max clapped once. You weren't there.", vi: 'Buổi công chiếu vẫn diễn ra. Iris đến. Max vỗ tay một lần. Anh thì không có ở đó.', mood: 'sad' },
        { who: 'narr', vi: 'Zoe đẩy tấm vé qua khe kính, nhưng chưa buông tay.' },
        { who: 'them', en: 'My shift ends at ten. You can walk me home. Slowly.', vi: 'Mười giờ em hết ca. Anh có thể đưa em về. Đi chậm thôi.', mood: 'gentle' },
        { who: 'them', en: "That's not a yes. It's a walk.", vi: 'Đó chưa phải là đồng ý. Chỉ là đi bộ thôi.', mood: 'tease' },
      ],
      choice: {
        after: 4,
        q: 'Zoe chờ bạn nói. Bạn nói gì?',
        options: [
          {
            id: 'cinema-again-1-a',
            en: "I'm sorry I left. I should have stayed till the last take.",
            vi: 'Anh xin lỗi vì đã bỏ về. Đáng ra anh phải ở lại tới lần quay cuối.',
            points: 15,
            reply: [{ who: 'them', en: 'Yes. You should have.', vi: 'Ừ. Đáng ra là thế.', mood: 'serious' }],
          },
          {
            id: 'cinema-again-1-b',
            en: 'I saw it. From the back. Twice.',
            vi: 'Anh có xem. Từ phía cuối rạp. Hai lần.',
            points: 10,
            reply: [{ who: 'them', en: "You came? And didn't say a word? That's so you.", vi: 'Anh có đến á? Mà không nói câu nào? Đúng là anh.', mood: 'pout' }],
          },
          {
            id: 'cinema-again-1-c',
            en: 'Can we start over?',
            vi: 'Mình làm lại từ đầu được không?',
            points: 5,
            reply: [{ who: 'them', en: 'Not from the start. From here.', vi: 'Không phải từ đầu. Từ đây.', mood: 'gentle' }],
          },
        ],
      },
    },
  ],
  proposal: {
    id: 'cinema-proposal',
    title: 'Phim ngắn của anh',
    scene: 'Bạn nhờ Zoe xem thử một phim ngắn bạn tự quay bằng điện thoại, chiếu trên màn hình lớn của rạp — sau đêm công chiếu của cô.',
    // asked again after a "not yet" (`cinema-proposal-later`): she has seen the film, so the lines before the ring change
    lines: [
      { who: 'them', en: 'You made a film? You? Okay, I need to see this.', vi: 'Anh làm phim á? Anh á? Rồi, em phải xem cái này.', mood: 'laugh', unless: 'cinema-proposal-later' },
      { who: 'them', en: 'The same film again? Okay. Play it.', vi: 'Lại phim đó à? Được. Chiếu đi.', mood: 'nervous', if: 'cinema-proposal-later' },
      { who: 'narr', vi: 'Trên màn hình: cầu câu, ghế đá, quầy vé, rạp trống lúc nửa đêm. Cảnh nào cũng có Zoe.', unless: 'cinema-proposal-later' },
      { who: 'narr', vi: 'Vẫn là phim cũ. Ở cuối có thêm một cảnh mới: Zoe cười ở cuối cầu câu, lúc chiều muộn.', if: 'cinema-proposal-later' },
      { who: 'them', en: "Wait. I'm in every shot. When did you film all this?", vi: 'Khoan. Cảnh nào cũng có em. Anh quay mấy cái này từ bao giờ?', mood: 'surprised', unless: 'cinema-proposal-later' },
      { who: 'them', en: "You added the pier. I didn't even see you film that.", vi: 'Anh thêm cả cầu câu. Em còn không thấy anh quay lúc nào.', mood: 'surprised', if: 'cinema-proposal-later' },
      { who: 'you', en: "You once told me you've only ever watched.", vi: 'Có lần em bảo em từ trước đến giờ chỉ biết nhìn.', unless: 'cinema-proposal-later' },
      { who: 'you', en: "I said I'd ask again. So here's a new ending.", vi: 'Anh đã bảo sẽ hỏi lại. Nên đây là một cái kết mới.', if: 'cinema-proposal-later' },
      { who: 'you', en: 'So I watched you. In my story, you were never in the audience.', vi: 'Nên anh nhìn em. Trong chuyện của anh, em chưa bao giờ là khán giả.', unless: 'cinema-proposal-later' },
      { who: 'narr', vi: 'Cảnh cuối: hàng ghế đầu của rạp, một chiếc nhẫn đặt trên ghế. Đèn nhà hát bật sáng chậm.' },
      { who: 'you', en: 'Zoe, will you marry me?', vi: 'Zoe, em lấy anh nhé?' },
      { who: 'them', en: "Oh my gosh. That's the best ending I've ever seen.", vi: 'Trời ơi. Đó là cái kết hay nhất em từng xem.', mood: 'moved', pose: 'front', cg: 'zoe-cg-short-film', unless: 'cinema-proposal-later' },
      { who: 'them', en: "You asked me again. I said I'd be braver. I am.", vi: 'Anh hỏi lại em rồi. Em đã hứa sẽ can đảm hơn. Giờ em can đảm rồi.', mood: 'moved', pose: 'front', cg: 'zoe-cg-short-film', if: 'cinema-proposal-later' },
      { who: 'them', en: 'Yes! Yes, {name}! A thousand times yes!', vi: 'Có! Em đồng ý, {name}! Đồng ý cả nghìn lần!', mood: 'love' },
    ],
  },
  // the endings by the route's bond (docs/romance-branching.md §3): `good` when it is high, `later` (a gentle "not yet")
  // when it is low; the usual proposal above in between, and after a "not yet" once a make-up date was heard
  endings: {
    good: {
      id: 'cinema-proposal-good',
      title: 'Phim ngắn của anh',
      scene: 'Bạn nhờ Zoe xem thử một phim ngắn bạn tự quay bằng điện thoại, chiếu trên màn hình lớn của rạp.',
      lines: [
        { who: 'them', en: 'You made a film? You? Okay, I need to see this.', vi: 'Anh làm phim á? Anh á? Rồi, em phải xem cái này.', mood: 'laugh' },
        { who: 'them', en: "Wait. That's the empty cinema, the night you sat with me. You filmed that?", vi: 'Khoan. Đó là rạp trống, cái đêm anh ngồi với em. Anh quay cả cảnh đó à?', mood: 'surprised', if: 'zoe-stayed' },
        { who: 'them', en: "Wait. I'm in every shot. When did you film all this?", vi: 'Khoan. Cảnh nào cũng có em. Anh quay mấy cái này từ bao giờ?', mood: 'surprised', unless: 'zoe-stayed' },
        { who: 'you', en: "You once told me you've only ever watched.", vi: 'Có lần em bảo em từ trước đến giờ chỉ biết nhìn.' },
        { who: 'you', en: 'So I watched you. In my story, you were never in the audience.', vi: 'Nên anh nhìn em. Trong chuyện của anh, em chưa bao giờ là khán giả.' },
        { who: 'narr', vi: 'Cảnh cuối: hàng ghế đầu của rạp, một chiếc nhẫn đặt trên ghế. Đèn nhà hát bật sáng chậm.' },
        { who: 'you', en: 'Zoe, will you marry me?', vi: 'Zoe, em lấy anh nhé?' },
        { who: 'them', en: "Oh my gosh. That's the best ending I've ever seen.", vi: 'Trời ơi. Đó là cái kết hay nhất em từng xem.', mood: 'moved', pose: 'front', cg: 'zoe-cg-short-film' },
        { who: 'narr', vi: 'Phía cuối rạp, Max đứng dậy vỗ tay, lần này không chỉ một tiếng. Zoe bật cười giữa hai hàng nước mắt.' },
        { who: 'them', en: 'Yes, {name}. Yes. For the rest of my life.', vi: 'Có, {name}. Có. Suốt cả đời em.', mood: 'love' },
      ],
    },
    later: {
      id: 'cinema-proposal-later',
      title: 'Phim ngắn của anh',
      scene: 'Bạn nhờ Zoe xem thử một phim ngắn bạn tự quay bằng điện thoại, chiếu trên màn hình lớn của rạp.',
      lines: [
        { who: 'them', en: 'You made a film? You? Okay, I need to see this.', vi: 'Anh làm phim á? Anh á? Rồi, em phải xem cái này.', mood: 'laugh' },
        { who: 'narr', vi: 'Phim chạy hết. Bạn lấy hộp nhẫn ra khỏi túi áo.' },
        { who: 'you', en: 'Zoe, will you marry me?', vi: 'Zoe, em lấy anh nhé?' },
        { who: 'narr', vi: 'Zoe nhìn chiếc nhẫn rất lâu. Rồi cô ngồi xuống bậc lối đi, kéo bạn ngồi cạnh.' },
        { who: 'them', en: 'I love you. I really do.', vi: 'Em yêu anh. Thật đấy.', mood: 'moved' },
        { who: 'them', en: 'But not long ago I threw my own film in the trash. Give me a little time?', vi: 'Nhưng mới đây thôi em còn vứt phim của chính mình vào thùng rác. Cho em thêm chút thời gian nhé?', mood: 'gentle' },
        { who: 'them', en: 'And that night in the empty cinema, you went home. I still think about it.', vi: 'Mà cái đêm ở rạp trống, anh đã về. Em vẫn còn nghĩ về chuyện đó.', mood: 'sad', if: 'zoe-left-alone' },
        { who: 'them', en: 'And sometimes I say one thing and you hear another. I need you to really hear me.', vi: 'Mà đôi khi em nói một đằng, anh nghe một nẻo. Em cần anh nghe em thật sự.', mood: 'sad', unless: 'zoe-left-alone' },
        { who: 'narr', vi: 'Zoe gập hộp nhẫn lại, đặt vào tay bạn, rồi nắm chặt lấy tay bạn.' },
        { who: 'them', en: "Ask me again. I'll be braver.", vi: 'Hỏi lại em nhé. Em sẽ can đảm hơn.', mood: 'love' },
      ],
    },
  },
  // after a "not yet": make-up dates, one a day, each with a key line; one heard right and the ring may come back
  // three days after the "not yet" (else three days after the second)
  mends: [
    {
      id: 'cinema-mend-1',
      title: 'Đi dạo ra cầu câu',
      scene: 'Chiều muộn, Zoe đợi bạn ở bậc thềm rạp, đồng phục bán vé mặc sẵn bên trong áo khoác.',
      // the key line (3) turns on a number: fifteen minutes, not fifty
      lines: [
        { who: 'them', en: "Hey. I've been thinking about the ring. A lot.", vi: 'Chào anh. Em nghĩ về chiếc nhẫn. Nhiều lắm.', mood: 'nervous' },
        { who: 'you', en: 'Me too. Can we talk?', vi: 'Anh cũng vậy. Mình nói chuyện được không?' },
        { who: 'them', en: 'Yes. But not in there. In there, everything feels like a movie.', vi: 'Được. Nhưng không phải trong kia. Trong đó cái gì cũng giống phim.', mood: 'wistful' },
        { who: 'them', en: "We've only got fifteen minutes before my shift. Walk me to the pier?", vi: 'Mình chỉ có mười lăm phút trước ca làm của em. Đi bộ ra cầu câu với em nhé?', mood: 'gentle' },
        { who: 'narr', vi: 'Hai người đi tới cuối cầu câu. Mặt hồ phẳng như một tấm màn bạc.' },
        { who: 'them', en: "When I said 'not yet', it wasn't a no. I was scared. That's all.", vi: 'Hôm đó em nói "chưa", không có nghĩa là "không". Em chỉ sợ thôi.', mood: 'gentle' },
        { who: 'them', en: "Ask me again in a few days. I'll be ready.", vi: 'Vài hôm nữa hỏi lại em nhé. Em sẽ sẵn sàng.', mood: 'love', if: 'cinema-mend-1-d' },
        { who: 'them', en: "Same time tomorrow? I'll bring the bubble tea.", vi: 'Mai giờ này nhé? Em mang trà sữa.', mood: 'tease', unless: 'cinema-mend-1-d' },
      ],
      choice: {
        after: 3,
        hear: [3],
        q: 'Zoe đứng dậy, kéo khóa áo khoác. Bạn nói gì?',
        options: [
          {
            id: 'cinema-mend-1-d',
            en: "Fifteen? Then every minute's yours. Let's go.",
            vi: 'Mười lăm phút à? Vậy phút nào cũng là của em. Đi thôi.',
            points: 15,
            heard: true,
            reply: [{ who: 'them', en: 'Then walk slower. Make them last.', vi: 'Vậy đi chậm thôi. Cho nó dài ra.', mood: 'happy' }],
          },
          {
            id: 'cinema-mend-1-e',
            en: "Fifty minutes? Let's walk all the way around the lake.",
            vi: 'Năm mươi phút à? Vậy mình đi hết một vòng hồ.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: "Around the lake? I'd be late for work.", vi: 'Hết vòng hồ á? Thế thì em trễ làm mất.', mood: 'pout' },
              { who: 'them', en: 'Fifteen minutes, {name}. One, five. Then my shift.', vi: 'Mười lăm phút, {name}. Một, năm. Rồi em vào ca.', mood: 'tease', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Zoe nói lại, chậm hơn. Bạn nói gì?',
              options: [
                {
                  id: 'cinema-mend-1-e1',
                  en: 'Sorry. Fifteen. Straight to the pier and back, then.',
                  vi: 'Xin lỗi em. Mười lăm. Vậy ra cầu câu rồi về luôn.',
                  points: 8,
                  reply: [{ who: 'them', en: 'Straight there and back. Deal.', vi: 'Ra đó rồi về luôn. Chốt.', mood: 'gentle' }],
                },
                {
                  id: 'cinema-mend-1-e2',
                  en: "Can't you be late, just once?",
                  vi: 'Em đi trễ một lần không được à?',
                  points: -5,
                  reply: [{ who: 'them', en: 'And leave Tom alone at the ticket booth? Very romantic.', vi: 'Rồi để Tom một mình ở quầy vé à? Lãng mạn ghê.', mood: 'pout' }],
                },
              ],
            },
          },
          {
            id: 'cinema-mend-1-f',
            en: "Let's not rush. We've got all evening.",
            vi: 'Đừng vội. Mình còn cả buổi tối mà.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: "All evening? I wish. The seven o'clock show needs me.", vi: 'Cả buổi tối á? Em cũng mong thế. Suất bảy giờ đang cần em.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'cinema-mend-2',
      title: 'Suất chiếu nhỏ cho một người',
      scene: 'Chiều muộn ở rạp, trước suất bảy giờ. Zoe chiếu thử bản dựng mới cho riêng bạn trước khi gửi cho Iris.',
      // the key line (3) turns on "wanna" / "won't": she wants to cut the last ten seconds (written "wanna", so the clip
      // and the browser voice both say it reduced)
      lines: [
        { who: 'them', en: 'A tiny show. Just you and me. I need someone honest to watch it before Iris does.', vi: 'Suất nhỏ xíu. Chỉ anh với em. Em cần một người thật thà xem trước Iris.', mood: 'nervous' },
        { who: 'narr', vi: 'Phim chạy tới hết. Bạn không rời mắt khỏi màn hình.' },
        { who: 'them', en: "Okay. The end. I've watched it forty times. I can't see it anymore.", vi: 'Rồi. Hết phim. Em xem bốn mươi lần rồi. Giờ em chẳng còn nhìn ra gì nữa.', mood: 'worried' },
        { who: 'them', en: 'I wanna cut the last ten seconds.', vi: 'Em muốn cắt mười giây cuối.', mood: 'worried' },
        { who: 'them', en: 'Okay. They stay. All ten seconds.', vi: 'Được. Giữ lại. Cả mười giây.', mood: 'love', unless: 'cinema-mend-2-e2' },
        { who: 'them', en: 'Ask me again soon. Not today. Soon.', vi: 'Sớm hỏi lại em nhé. Không phải hôm nay. Sớm thôi.', mood: 'tease' },
      ],
      choice: {
        after: 3,
        hear: [3],
        q: 'Zoe xoay xoay cốc trà sữa, chờ bạn. Bạn nói gì?',
        options: [
          {
            id: 'cinema-mend-2-d',
            en: "Don't cut them. Those ten seconds are the whole film.",
            vi: 'Đừng cắt. Mười giây đó là cả bộ phim.',
            points: 15,
            heard: true,
            reply: [{ who: 'them', en: 'Really? Those ten seconds were me. Not acting.', vi: 'Thật à? Mười giây đó là em. Không phải diễn.', mood: 'moved' }],
          },
          {
            id: 'cinema-mend-2-e',
            en: "Good. Keep them. I'm glad you're not cutting anything.",
            vi: 'Tốt. Giữ lại đi. Anh mừng là em không cắt gì.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: 'Not cutting? I was just about to.', vi: 'Không cắt á? Em đang định cắt đây.', mood: 'surprised' },
              { who: 'them', en: 'I want to cut them. The last ten seconds.', vi: 'Em muốn cắt chúng. Mười giây cuối.', mood: 'sad', careful: true },
            ],
            then: {
              id: 'again',
              after: 1,
              q: 'Zoe nói lại, chậm hơn. Bạn nói gì?',
              options: [
                {
                  id: 'cinema-mend-2-e1',
                  en: "Then please don't. Those ten seconds got me.",
                  vi: 'Vậy đừng mà. Mười giây đó làm anh rung động.',
                  points: 8,
                  reply: [{ who: 'them', en: 'They got you? Okay. That settles it.', vi: 'Làm anh rung động à? Được. Vậy là xong.', mood: 'gentle' }],
                },
                {
                  id: 'cinema-mend-2-e2',
                  en: "Cut whatever you want. It's your film.",
                  vi: 'Em muốn cắt gì thì cắt. Phim của em mà.',
                  points: -5,
                  reply: [{ who: 'them', en: "It is. I just hoped you'd fight for it a little.", vi: 'Đúng thế. Em chỉ mong anh bênh nó một chút.', mood: 'pout' }],
                },
              ],
            },
          },
          {
            id: 'cinema-mend-2-c',
            act: 'quiet',
            vi: 'Không nói gì, tua lại mười giây cuối, xem thêm một lần.',
            points: 10,
            reply: [{ who: 'them', en: 'Those ten seconds. You went straight to them.', vi: 'Mười giây đó. Anh tua thẳng tới nó.', mood: 'moved' }],
          },
        ],
      },
    },
  ],
  vows: {
    id: 'cinema-vows',
    title: 'Lời thề dưới bảng đèn rạp',
    scene: 'Đêm cưới ở rạp: bảng đèn marquee sáng vàng-hồng, rạp đầy người, bỏng ngô trên mọi tay. Leo chủ hôn trước màn hình lớn; Max cầm máy quay ở cuối lối đi.',
    cinema: [
      'zoe-cg-wed-marquee',
      'zoe-cg-wed-aisle',
      'zoe-cg-wed-popcorn',
      'zoe-cg-wedding',
      'zoe-cg-wed-rings',
      'zoe-cg-wed-kiss',
      'zoe-cg-wed-max-cam',
      'zoe-cg-wed-lobby',
      'zoe-cg-wed-neon',
      'zoe-cg-wed-reel',
      'zoe-cg-wed-balcony',
      'zoe-cg-wed-credits',
      'zoe-cg-wed-rain',
      'zoe-cg-wed-pier-night',
      'zoe-cg-wed-projection',
      'zoe-cg-wed-dance',
      'zoe-cg-wed-toast',
      'zoe-cg-wed-stars',
      'zoe-cg-wed-home',
      'zoe-cg-wed-still',
      // outdoor / landscape block (owner: ít phong cảnh quá)
      'zoe-cg-wed-lake',
      'zoe-cg-wed-field',
      'zoe-cg-wed-meadow',
      'zoe-cg-wed-forest',
      'zoe-cg-wed-hill',
      'zoe-cg-wed-bridge',
      'zoe-cg-wed-plaza',
      'zoe-cg-wed-orchard',
      'zoe-cg-wed-sunset',
      'zoe-cg-wed-lanterns',
      'zoe-cg-wed-fountain',
      'zoe-cg-wed-path',
    ],
    lines: [
      { who: 'them', en: "{name}, I used to watch love stories alone. Now I'm in one.", vi: '{name}, ngày xưa em toàn xem chuyện tình một mình. Giờ em ở trong một chuyện tình.', mood: 'gentle', pose: 'front', outfit: 'wedding' },
      { who: 'them', en: 'I promise to love you, even when you talk during the movie.', vi: 'Em hứa sẽ yêu anh, kể cả khi anh nói chuyện lúc đang chiếu phim.', mood: 'love', cg: 'zoe-cg-wedding' },
      { who: 'them', en: "You told me I'm allowed to want things. So I want this. Every day.", vi: 'Anh từng bảo em được phép muốn nhiều thứ. Nên em muốn điều này. Mỗi ngày.', mood: 'determined', if: 'cinema-date-8-b' },
      { who: 'them', en: "And I promise to stand in front of the camera, even when I'm scared.", vi: 'Và em hứa sẽ đứng trước máy quay, kể cả khi em sợ.', mood: 'determined', unless: 'cinema-date-8-b' },
      { who: 'you', en: 'Zoe, I promise to hold the lights for every film you make.', vi: 'Zoe, anh hứa sẽ cầm đèn cho mọi bộ phim em làm.' },
      { who: 'you', en: 'And to sit through every credit roll. No leaving early.', vi: 'Và xem hết mọi phần credit. Không bỏ về sớm.' },
      { who: 'narr', vi: 'Leo tuyên bố hai người là vợ chồng. Max giơ ngón cái, máy quay vẫn chạy.' },
      { who: 'them', en: "That's a wrap! Everybody, popcorn's on the house!", vi: 'Đóng máy! Cả nhà ơi, bỏng ngô rạp mời!', mood: 'happy' },
      { who: 'narr', vi: 'Đèn nhà hát hạ xuống. Trên màn hình lớn: chiếu ảnh ngày cưới — cuộn phim của hai người.' },
    ],
  },
  daily: [
    {
      id: 'cinema-daily-1',
      title: 'Dựng phim lúc nửa đêm',
      scene: 'Hai giờ sáng, màn hình máy tính vẫn sáng, Zoe ngồi ôm gối dựng phim.',
      lines: [
        { who: 'you', en: "It's two in the morning. Come to bed.", vi: 'Hai giờ sáng rồi. Đi ngủ thôi em.' },
        { who: 'them', en: 'Five more minutes. This cut is almost perfect.', vi: 'Năm phút nữa thôi. Đoạn cắt này sắp hoàn hảo rồi.', mood: 'tease' },
        { who: 'you', en: 'You said that an hour ago.', vi: 'Em nói câu đó từ một tiếng trước rồi.' },
      ],
    },
    {
      id: 'cinema-daily-2',
      title: 'Bữa sáng lên phim',
      scene: 'Bạn vừa bưng đĩa trứng ra bàn thì thấy Zoe giơ điện thoại lên quay.',
      lines: [
        { who: 'them', en: "Don't move! The light on those eggs is beautiful.", vi: 'Đứng yên! Ánh sáng trên đĩa trứng đẹp quá.', mood: 'excited' },
        { who: 'you', en: 'Can I eat my breakfast now, director?', vi: 'Giờ anh ăn sáng được chưa, đạo diễn?' },
        { who: 'them', en: 'One more angle. Okay, now you can eat.', vi: 'Thêm một góc nữa. Rồi, giờ ăn được rồi.', mood: 'laugh' },
      ],
    },
    {
      id: 'cinema-daily-3',
      title: 'Phim đen trắng ba tiếng',
      scene: 'Tối thứ Sáu, Zoe đã chọn phim: một phim đen trắng dài ba tiếng.',
      lines: [
        { who: 'them', en: "Tonight's movie is a classic. Only three hours long.", vi: 'Phim tối nay là kinh điển. Chỉ dài có ba tiếng thôi.', mood: 'happy' },
        { who: 'you', en: 'Only three hours? Can I pick the snacks at least?', vi: 'Chỉ ba tiếng thôi á? Ít ra anh được chọn đồ ăn vặt chứ?' },
        { who: 'them', en: 'Deal. But no crunchy chips during the sad part.', vi: 'Chốt. Nhưng không ăn khoai tây giòn lúc đến đoạn buồn đâu nhé.', mood: 'tease' },
      ],
    },
    {
      id: 'cinema-daily-4',
      title: 'Bài phát biểu nhận giải',
      scene: 'Zoe đứng trước gương, cầm chai dầu gội như cầm một chiếc cúp.',
      lines: [
        { who: 'them', en: "I'd like to thank my husband, who makes coffee when I edit all night.", vi: 'Em xin cảm ơn chồng em, người pha cà phê mỗi đêm em thức dựng phim.', mood: 'proud' },
        { who: 'you', en: 'Are you practicing an award speech again?', vi: 'Em lại tập bài phát biểu nhận giải đấy à?' },
        { who: 'them', en: 'A girl has to be ready. Now clap, please.', vi: 'Con gái phải luôn sẵn sàng chứ. Giờ vỗ tay đi anh.', mood: 'laugh' },
      ],
    },
    {
      id: 'cinema-daily-5',
      title: 'Áp phích của Tom',
      scene: 'Zoe chạy về nhà, tay cầm một tấm áp phích còn thơm mùi mực in.',
      lines: [
        { who: 'them', en: 'Look! Tom made a poster for my new film!', vi: 'Nhìn này! Tom làm áp phích cho phim mới của em!', mood: 'excited' },
        { who: 'you', en: "Wait, that's my face. Why is my face on it?", vi: 'Khoan, mặt anh đây mà. Sao mặt anh lại ở trên đó?' },
        { who: 'them', en: "Because you're the star. Get used to it.", vi: 'Vì anh là ngôi sao. Tập quen dần đi.', mood: 'tease' },
      ],
    },
    {
      id: 'cinema-daily-6',
      title: 'Máy chiếu hỏng',
      scene: 'Máy chiếu của rạp tắt ngúm giữa suất chiếu, Zoe gọi điện về nhà.',
      lines: [
        { who: 'them', en: 'The projector died. Forty people are waiting.', vi: 'Máy chiếu chết rồi. Bốn mươi người đang chờ.', mood: 'worried' },
        { who: 'you', en: 'Should I call Max? He fixes everything.', vi: 'Hay anh gọi Max nhé? Anh ấy sửa được mọi thứ.' },
        { who: 'them', en: 'Yes, call him. Tell him free tickets for a month.', vi: 'Ừ, gọi đi. Bảo anh ấy được vé miễn phí một tháng.', mood: 'laugh' },
      ],
    },
    {
      id: 'cinema-daily-7',
      title: 'Ngày mưa',
      scene: 'Mưa cả ngày, hai người quấn chăn trên sofa, bát bỏng ngô ở giữa.',
      lines: [
        { who: 'them', en: 'Rainy days are made for movie marathons.', vi: 'Ngày mưa sinh ra là để cày phim liền tù tì.', mood: 'happy' },
        { who: 'you', en: 'How many films are on the list?', vi: 'Trong danh sách có bao nhiêu phim?' },
        { who: 'them', en: 'Six. Maybe seven. Did you bring more popcorn?', vi: 'Sáu. Có khi bảy. Anh mang thêm bỏng ngô chưa?', mood: 'tease' },
      ],
    },
    {
      id: 'cinema-daily-8',
      title: 'Phim về gia đình mình',
      scene: 'Buổi tối, Zoe mở lại những đoạn phim quay hai người từ ngày đầu.',
      lines: [
        { who: 'them', en: "I'm making a film about us. All of it.", vi: 'Em đang làm một phim về hai đứa mình. Từ đầu đến giờ.', mood: 'gentle' },
        { who: 'you', en: 'Even the part where I stood on the pier looking sad?', vi: 'Cả đoạn anh đứng trên cầu câu nhìn ra hồ, mặt buồn thiu à?' },
        { who: 'them', en: "Especially that part. You didn't even have to act.", vi: 'Nhất là đoạn đó. Anh còn chẳng cần diễn.', mood: 'laugh' },
        { who: 'them', en: 'And the ending? I am still writing it. With you.', vi: 'Còn cái kết à? Em vẫn đang viết. Cùng anh.', mood: 'love' },
      ],
    },
  ],
  // married life: each chapter one small, concrete thing (a tap, socks, a duck, an umbrella, a list), some with a choice
  // and one with a key line (9); the route's motifs come back once each at most (8 the credit, 14 the back row, 17 the
  // audience)
  story: [
    {
      id: 'cinema-story-1',
      title: 'Chuyển vào nhà có máy chiếu',
      scene: 'Ngày đầu dọn về nhà mới. Zoe đặt máy chiếu mini hướng vào tường trắng.',
      kid: 'none',
      lines: [
        { who: 'narr', vi: 'Thùng các-tông chất cao gần tới trần. Zoe tìm ra cái máy chiếu trước cả bàn chải đánh răng.' },
        { who: 'them', en: 'First night rule: one film before bed. Your pick.', vi: 'Luật đêm đầu: một phim trước khi ngủ. Anh chọn.', mood: 'happy', outfit: 'home' },
        { who: 'you', en: 'Something short. Under two hours.', vi: 'Cái gì ngắn. Dưới hai tiếng.' },
        { who: 'them', en: "Ha. We'll negotiate.", vi: 'Ha. Mình thương lượng vậy.', mood: 'tease' },
        { who: 'narr', vi: 'Phim chưa hết, hai người đã ngủ gục trên đống thùng các-tông.' },
      ],
    },
    {
      id: 'cinema-story-2',
      title: 'Max mang ghế đạo diễn',
      scene: 'Max ghé chơi, để lại một chiếc ghế gập cũ viết chữ DIRECTOR bằng bút xóa. Anh không ở lại uống trà.',
      lines: [
        { who: 'them', en: 'He says it was taking up space in the shop. He left before I could thank him twice.', vi: 'Anh ấy bảo ghế chiếm chỗ trong tiệm. Đi trước khi em kịp cảm ơn lần hai.', mood: 'wistful' },
        { who: 'you', en: 'Are you okay seeing him?', vi: 'Em ổn chứ, gặp anh ấy?' },
        { who: 'them', en: 'Mostly. It gets easier every time.', vi: 'Cơ bản ổn. Mỗi lần lại dễ hơn một chút.', mood: 'gentle' },
        { who: 'them', en: 'He smiled. Just a little. A year ago that would have hurt. Today it felt good.', vi: 'Anh ấy cười. Chỉ một chút. Một năm trước, nụ cười đó sẽ làm em đau. Hôm nay nó làm em thấy nhẹ lòng.', mood: 'moved' },
      ],
    },
    {
      id: 'cinema-story-3',
      title: 'Buổi chiếu ở Lumen',
      scene: 'Đêm trước buổi chiếu ở rạp Lumen, Westbay. Trên sàn: chân máy, ổ cứng, hai cái bánh mì gói giấy bạc.',
      lines: [
        { who: 'them', en: 'Tomorrow, the Lumen. I packed three hard drives. In case two of them die.', vi: 'Mai là Lumen rồi. Em mang ba ổ cứng. Phòng khi hai cái chết.', mood: 'excited' },
        { who: 'you', en: 'Three? Did you pack any socks?', vi: 'Ba cái á? Em có mang đôi tất nào không?' },
        { who: 'them', en: 'Socks are not important. The film is important.', vi: 'Tất không quan trọng. Phim mới quan trọng.', mood: 'tease' },
        { who: 'narr', vi: 'Sáng hôm sau ở ga tàu, Zoe mở túi ra: ba ổ cứng, hai cái bánh mì, không đôi tất nào.' },
        { who: 'them', en: 'Okay. You were right about the socks. Do they sell socks in Westbay?', vi: 'Rồi. Anh nói đúng vụ đôi tất. Westbay có bán tất không anh?', mood: 'laugh' },
        { who: 'you', en: "We'll find some. Before the screening.", vi: 'Mình sẽ tìm được. Trước giờ chiếu.' },
      ],
    },
    {
      id: 'cinema-story-4',
      title: 'Vòi nước rỉ',
      scene: 'Sáu giờ sáng, vòi nước trong bếp nhỏ giọt. Zoe cầm cờ lê, bạn cầm điện thoại mở video hướng dẫn.',
      lines: [
        { who: 'them', en: 'Drip. Drip. Drip. It kept me up all night.', vi: 'Tách. Tách. Tách. Nó làm em thức cả đêm.', mood: 'pout', outfit: 'home' },
        { who: 'you', en: 'The video says turn the water off first.', vi: 'Video bảo khóa nước trước đã.' },
        { who: 'them', en: 'Oh. That explains the wet floor.', vi: 'Ồ. Hèn gì sàn ướt hết.', mood: 'laugh' },
        { who: 'narr', vi: 'Mười phút sau: một cái cờ lê, nửa cuộn băng keo, và hai cái khăn tắm ướt sũng.' },
        { who: 'them', en: 'It stopped! We fixed a sink. Together. I feel like a real grown-up.', vi: 'Hết rỉ rồi! Mình sửa được cái vòi. Cùng nhau. Em thấy mình người lớn thật sự.', mood: 'proud' },
      ],
    },
    {
      id: 'cinema-story-5',
      title: 'Ngày không máy quay',
      scene: 'Chủ nhật. Zoe để điện thoại trong ngăn kéo, khóa lại, nhìn bạn chờ phản ứng.',
      kid: 'none',
      lines: [
        { who: 'them', en: 'One day with no camera. Just us. Can we survive?', vi: 'Một ngày không máy quay. Chỉ có mình. Sống nổi không?', mood: 'flustered' },
        { who: 'you', en: "We'll improvise.", vi: 'Mình ứng biến vậy.' },
        { who: 'them', en: 'Okay. What do normal people do on a Sunday?', vi: 'Rồi. Người bình thường làm gì vào Chủ nhật nhỉ?', mood: 'thinking' },
        { who: 'narr', vi: 'Ba tiếng sau, chẳng ai nhắc tới máy quay. Zoe nằm ngắm mây, hai tay giơ lên làm thành một ô vuông.' },
        { who: 'them', en: "I'm not filming. I'm just looking. With my hands.", vi: 'Em không quay đâu. Em chỉ nhìn thôi. Bằng tay.', mood: 'tease' },
        { who: 'them', en: 'Same time next Sunday? I liked us without a screen.', vi: 'Chủ nhật sau lại thế nhé? Em thích mình lúc không có màn hình.', mood: 'love' },
      ],
      choice: {
        after: 2,
        q: 'Zoe chờ bạn bày trò. Bạn đề nghị gì?',
        options: [
          {
            id: 'cinema-story-5-a',
            en: "Pancakes. I'll cook, you judge.",
            vi: 'Làm bánh kếp. Anh nấu, em chấm điểm.',
            points: 10,
            reply: [{ who: 'them', en: "I judge hard. You've been warned.", vi: 'Em chấm khó lắm. Báo trước rồi đấy.', mood: 'tease' }],
          },
          {
            id: 'cinema-story-5-b',
            en: 'A walk to the lake. No phones.',
            vi: 'Đi bộ ra hồ. Không điện thoại.',
            points: 10,
            reply: [{ who: 'them', en: 'No phones. Okay. My hands feel empty already.', vi: 'Không điện thoại. Được. Tay em thấy trống trơn rồi.', mood: 'laugh' }],
          },
          {
            id: 'cinema-story-5-c',
            en: 'Honestly? A nap.',
            vi: 'Nói thật nhé? Ngủ trưa.',
            points: 5,
            reply: [{ who: 'them', en: 'A nap? On our one free day? Fine. A short one.', vi: 'Ngủ trưa á? Đúng ngày rảnh duy nhất? Thôi được. Ngủ ngắn thôi.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'cinema-story-6',
      title: 'Ghế đá và hoa cúc',
      scene: 'Hai người ngồi ghế đá công viên; Zoe cầm một bó hoa cúc nhỏ giống ngày tỏ tình.',
      lines: [
        { who: 'them', en: 'Same flowers. Different ending.', vi: 'Cùng một loại hoa. Cái kết khác.', mood: 'moved' },
        { who: 'you', en: 'No Max walking in this time.', vi: 'Lần này không có Max bước vào.' },
        { who: 'them', en: "He's invited to the sequel. As a friend. With popcorn.", vi: 'Anh ấy được mời vào phần hai. Với tư cách bạn. Mang bỏng ngô.', mood: 'laugh' },
        { who: 'narr', vi: 'Một con vịt lạch bạch tới gần, nhìn chằm chằm vào bó hoa cúc.' },
        { who: 'them', en: 'No. These are not for you. Go away, duck.', vi: 'Không. Hoa này không phải cho mày. Đi chỗ khác, vịt.', mood: 'tease' },
      ],
    },
    {
      id: 'cinema-story-7',
      title: 'Cô có phải Zoe không?',
      scene: 'Zoe về nhà, má đỏ bừng, kể chuyện ở bến xe buýt.',
      lines: [
        { who: 'them', en: "A girl at the bus stop asked, 'Are you Zoe? From the film?' I said no.", vi: 'Ở bến xe buýt có cô bé hỏi: "Chị có phải Zoe trong phim không?" Em bảo không.', mood: 'flustered' },
        { who: 'you', en: 'You said no?', vi: 'Em bảo không á?' },
        { who: 'them', en: "I panicked! I said, 'People tell me that a lot.' Then I watched her walk away.", vi: 'Em hoảng! Em nói: "Nhiều người bảo vậy lắm." Rồi đứng nhìn cô bé đi mất.', mood: 'sorry' },
        { who: 'you', en: "Next time, say yes. Practice with me: 'Yes, I'm Zoe.'", vi: 'Lần sau thì nói có. Tập với anh này: "Đúng, chị là Zoe."' },
        { who: 'them', en: "Yes, I'm Zoe. That felt so weird. Again.", vi: 'Đúng, chị là Zoe. Nghe kỳ ghê. Lại lần nữa.', mood: 'laugh' },
      ],
    },
    {
      id: 'cinema-story-8',
      title: 'Credit có tên hai người',
      scene: 'Phim mới của Zoe kết thúc; trên credit có cả tên bạn — "lights".',
      lines: [
        { who: 'them', en: 'Look. Your name. Right there. Under lights.', vi: 'Nhìn. Tên anh. Ngay đó. Dưới mục đèn.', mood: 'proud' },
        { who: 'you', en: 'Best credit I ever got.', vi: 'Credit đẹp nhất anh từng được.' },
        { who: 'narr', vi: 'Rạp đã về hết người. Chỉ còn hai người và cuộn credit chạy chậm.' },
        { who: 'them', en: 'Stay for the whole roll. House rule.', vi: 'Xem hết cuộn credit. Nội quy nhà.', mood: 'love' },
        { who: 'them', en: "Don't ever leave yourself out of our film. Now you promise me.", vi: 'Đừng bao giờ để mình đứng ngoài phim của hai đứa. Anh cũng hứa đi.', mood: 'gentle' },
      ],
    },
    {
      id: 'cinema-story-9',
      title: 'Lễ hội từ chối',
      scene: 'Thư từ lễ hội lớn: phim của Zoe không vào vòng chọn. Phong bì nằm trên bàn bếp.',
      kid: 'none',
      // a key line in married life (docs/romance-branching.md §2): can't / can; heard as "I can look at it", reading
      // it together, as warm as the right answers, is the miss
      lines: [
        { who: 'narr', vi: 'Zoe đọc lá thư hai lần, rồi gấp làm tư.' },
        { who: 'them', en: "They passed. 'Not this year.' Three words.", vi: 'Họ loại. "Không phải năm nay." Ba chữ.', mood: 'hurt' },
        { who: 'you', en: "I'm sorry. Can I read it?", vi: 'Anh tiếc quá. Anh đọc được không?' },
        { who: 'them', en: "Not tonight. I can't look at it again.", vi: 'Tối nay thì thôi. Em không nhìn nó thêm lần nào nữa được.', mood: 'sad' },
        { who: 'them', en: 'Can we just eat noodles and watch something really bad?', vi: 'Mình ăn mì rồi xem phim gì đó thật dở được không?', mood: 'gentle' },
      ],
      choice: {
        after: 3,
        hear: [3],
        q: 'Zoe đẩy lá thư sang một bên. Bạn làm gì?',
        options: [
          {
            id: 'cinema-story-9-a',
            en: "Okay. I'll put it in a drawer. Out of sight.",
            vi: 'Ừ. Anh cất nó vào ngăn kéo. Cho khuất mắt.',
            points: 10,
            heard: true,
            reply: [{ who: 'them', en: 'Top drawer. Under the takeout menus.', vi: 'Ngăn trên cùng. Dưới mấy tờ thực đơn đồ ăn.', mood: 'gentle' }],
          },
          {
            id: 'cinema-story-9-b',
            en: "Then let's read it together. Line by line.",
            vi: 'Vậy mình đọc cùng nhau. Từng dòng một.',
            points: -5,
            heard: false,
            reply: [
              { who: 'them', en: 'Together? Now? I just said no.', vi: 'Cùng nhau á? Bây giờ á? Em vừa bảo không mà.', mood: 'pout' },
              { who: 'them', en: "I can't look at it. Not tonight.", vi: 'Em không nhìn nó được. Tối nay thì không.', mood: 'sad', careful: true },
            ],
          },
          {
            id: 'cinema-story-9-c',
            act: 'quiet',
            vi: 'Không nói gì, úp lá thư xuống, đặt cốc trà của cô lên trên.',
            points: 8,
            heard: true,
            reply: [{ who: 'narr', vi: 'Zoe nhìn cốc trà đè lên lá thư, rồi bật cười khẽ.' }],
          },
          {
            id: 'cinema-story-9-d',
            en: "Then read me the worst line. We'll laugh at it.",
            vi: 'Vậy đọc anh nghe câu tệ nhất. Mình cười nó.',
            points: -5,
            heard: false,
            reply: [{ who: 'them', en: 'Read it? Again? Not tonight, {name}.', vi: 'Đọc á? Lại đọc á? Tối nay thì không, {name}.', mood: 'hurt' }],
          },
        ],
      },
    },
    {
      id: 'cinema-story-10',
      title: 'Max có người mới',
      scene: 'Emma kể nửa câu ở quán: Max đang hẹn hò ai đó từ Westbay. Zoe đứng im quá lâu.',
      kid: 'none',
      lines: [
        { who: 'them', en: 'Max is seeing someone. I should be happy. Why does my chest hurt?', vi: 'Max đang hẹn hò. Em phải vui chứ. Sao em thấy nhói lòng?', mood: 'confused' },
        { who: 'you', en: "Because you cared about him. That doesn't make you a bad person.", vi: 'Vì em từng quý anh ấy. Thế không biến em thành người xấu.' },
        { who: 'narr', vi: 'Chiều hôm đó, Zoe ghé tiệm Max, để lại một hộp bánh quy trên quầy với mảnh giấy: "Chúc mừng anh. Z."' },
        { who: 'them', en: "Cookies and a card. It's the kind of thing he'd do.", vi: 'Bánh quy với một tấm thiệp. Đúng kiểu anh ấy hay làm.', mood: 'gentle' },
      ],
    },
    {
      id: 'cinema-story-11',
      title: 'Cãi nhau đêm mưa',
      scene: 'Đêm mưa. Zoe tắt máy chiếu giữa chừng, đứng giữa phòng.',
      kid: 'none',
      lines: [
        { who: 'them', en: 'Am I just a rebound? Be honest. I can take it.', vi: 'Em có phải chỉ là người đến sau để anh quên người cũ không? Nói thật đi. Em chịu được.', mood: 'hurt', ifEx: true },
        { who: 'them', en: "Some nights I still feel like I stole a life that wasn't mine.", vi: 'Có đêm em vẫn thấy mình cướp một cuộc đời không phải của mình.', mood: 'hurt', unlessEx: true },
        { who: 'you', en: "You're the one I chose. Not a stand-in. Not a second choice.", vi: 'Em là người anh chọn. Không phải người thay thế. Không phải lựa chọn thứ hai.' },
        { who: 'them', en: 'Say it again tomorrow. I might need to hear it twice.', vi: 'Mai nói lại nhé. Có khi em cần nghe hai lần.', mood: 'cry' },
        { who: 'them', en: "I'm sorry I dragged your past into this.", vi: 'Em xin lỗi vì đã lôi chuyện cũ của anh vào.', mood: 'sorry', ifEx: true },
        { who: 'them', en: "I'm sorry I let my fear do the talking again.", vi: 'Em xin lỗi vì lại để nỗi sợ nói thay em.', mood: 'sorry', unlessEx: true },
        { who: 'narr', vi: 'Một lúc lâu sau, Zoe bật lại máy chiếu, kéo chăn trùm lên cả hai người.' },
      ],
    },
    {
      id: 'cinema-story-12',
      title: 'Chiếc ô lộn ngược',
      scene: 'Mưa đổ xuống quảng trường. Một cơn gió, và chiếc ô của Zoe lộn ngược, gãy một nan.',
      lines: [
        { who: 'them', en: 'My umbrella! It just turned inside out.', vi: 'Ô của em! Nó lộn ngược luôn rồi.', mood: 'surprised' },
        { who: 'you', en: "Get under my jacket. We'll run to the bakery.", vi: 'Chui vào áo khoác anh đi. Mình chạy tới tiệm bánh.' },
        { who: 'narr', vi: 'Hai người chạy băng qua quảng trường, một chiếc áo khoác căng trên hai cái đầu.' },
        { who: 'them', en: 'Your jacket is tiny. Half of me is still in the rain.', vi: 'Áo anh bé tí. Nửa người em vẫn ngoài mưa.', mood: 'laugh' },
        { who: 'them', en: 'Two hot buns and a broken umbrella. Best Tuesday this year.', vi: 'Hai cái bánh nóng với một cái ô gãy. Thứ Ba vui nhất năm nay.', mood: 'happy' },
      ],
    },
    {
      id: 'cinema-story-13',
      title: 'Westbay gọi',
      scene: 'Iris mời Zoe lên Westbay hai tuần làm phim. Zoe ngồi ở bậc cửa, đọc lại tin nhắn lần thứ năm.',
      kid: 'none',
      lines: [
        { who: 'them', en: 'Iris wants me at the Lumen for two weeks. A real crew. Two whole weeks.', vi: 'Iris muốn em lên Lumen hai tuần. Có cả một đoàn làm phim thật. Tận hai tuần.', mood: 'excited' },
        { who: 'you', en: "That's huge, Zoe.", vi: 'Chuyện lớn đấy, Zoe.' },
        { who: 'them', en: "It's huge. It's also two weeks of you eating cereal for dinner.", vi: 'Lớn thật. Mà cũng là hai tuần anh ăn ngũ cốc thay cơm tối.', mood: 'tease' },
        { who: 'narr', vi: 'Sáng thứ Hai ở ga tàu, Zoe ôm túi máy quay trước ngực như ôm một con mèo.' },
        { who: 'them', en: 'Two weeks. Call me every night. Even if nothing happens.', vi: 'Hai tuần. Tối nào cũng gọi em nhé. Kể cả khi chẳng có gì xảy ra.', mood: 'love' },
      ],
      choice: {
        after: 2,
        q: 'Zoe nhìn bạn, chờ. Bạn nói gì?',
        options: [
          {
            id: 'cinema-story-13-a',
            en: "Go. I'll mind the house. And eat vegetables. Some.",
            vi: 'Đi đi. Anh trông nhà. Và ăn rau. Một ít.',
            points: 10,
            reply: [{ who: 'them', en: "Some vegetables. I'll call to check.", vi: 'Một ít rau. Em sẽ gọi kiểm tra.', mood: 'laugh' }],
          },
          {
            id: 'cinema-story-13-b',
            en: "Go. I'll come up on the weekend with your blue scarf.",
            vi: 'Đi đi. Cuối tuần anh lên, mang theo khăn quàng xanh của em.',
            points: 15,
            reply: [{ who: 'them', en: 'My blue scarf! You notice everything.', vi: 'Khăn quàng xanh của em! Cái gì anh cũng để ý.', mood: 'moved' }],
          },
          {
            id: 'cinema-story-13-c',
            en: "Two weeks? That's a long time.",
            vi: 'Hai tuần á? Lâu thế.',
            points: 0,
            reply: [{ who: 'them', en: "It is. I'll miss you too. Now say it nicely.", vi: 'Lâu thật. Em cũng sẽ nhớ anh. Giờ nói cho tử tế vào.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'cinema-story-14',
      title: 'Dựng lại phim về chúng ta',
      scene: 'Sau hai tuần Westbay, Zoe về với ổ cứng đầy; trên timeline là ảnh ngày cưới — cả rạp lẫn hồ.',
      lines: [
        { who: 'them', en: 'I rebuilt our film. The hard parts too. Max at the door. The rain. The lake.', vi: 'Em dựng lại phim của mình. Cả đoạn khó. Max đứng ở cửa. Mưa. Hồ.', mood: 'gentle' },
        { who: 'you', en: 'Does it have an ending?', vi: 'Có cái kết chưa?' },
        { who: 'them', en: 'Not yet. We keep filming.', vi: 'Chưa. Mình còn quay tiếp.', mood: 'love' },
        { who: 'narr', vi: 'Ở đoạn cuối timeline, Zoe tự quay mình, nhìn thẳng vào ống kính.' },
        { who: 'them', en: "Look. I'm not hiding in the back row anymore.", vi: 'Nhìn này. Em không còn trốn ở hàng ghế cuối nữa.', mood: 'determined', pose: 'front' },
      ],
    },
    {
      id: 'cinema-story-15',
      title: 'Danh sách đi chợ',
      scene: 'Chủ nhật, tủ lạnh trống trơn. Zoe dán lên cửa tủ một tờ danh sách đi chợ dài gần nửa mét.',
      lines: [
        { who: 'them', en: 'I made a shopping list. It has forty things on it.', vi: 'Em viết danh sách đi chợ rồi. Có bốn mươi món.', mood: 'proud', outfit: 'home' },
        { who: 'you', en: 'Forty? We only need milk and eggs.', vi: 'Bốn mươi á? Mình chỉ cần sữa với trứng thôi mà.' },
        { who: 'them', en: 'And ice cream. And a plant. Every kitchen needs a plant.', vi: 'Với kem. Với một chậu cây. Bếp nào cũng cần một chậu cây.', mood: 'tease' },
        { who: 'them', en: "Okay. You carry the milk. I'm carrying the plant.", vi: 'Rồi. Anh xách sữa. Em ôm chậu cây.', mood: 'laugh' },
        { who: 'narr', vi: 'Một tiếng sau, hai người về nhà với sữa, trứng, kem, và một chậu cây nhỏ xíu.' },
        { who: 'them', en: 'His name is Gus. Say hi to Gus.', vi: 'Nó tên là Gus. Chào Gus đi anh.', mood: 'laugh' },
      ],
      choice: {
        after: 2,
        q: 'Zoe chìa tờ danh sách ra. Bạn nói gì?',
        options: [
          {
            id: 'cinema-story-15-a',
            en: "Fine. The plant. But we're not buying a tree.",
            vi: 'Được. Chậu cây. Nhưng không mua nguyên cái cây đâu.',
            points: 10,
            reply: [{ who: 'them', en: 'Not a tree. A small tree.', vi: 'Không phải cái cây. Một cái cây nhỏ.', mood: 'tease' }],
          },
          {
            id: 'cinema-story-15-b',
            en: 'Ice cream first. Before it gets serious.',
            vi: 'Mua kem trước. Trước khi mọi chuyện nghiêm túc.',
            points: 10,
            reply: [{ who: 'them', en: "Now you're thinking like a director.", vi: 'Giờ anh nghĩ như một đạo diễn rồi đấy.', mood: 'laugh' }],
          },
          {
            id: 'cinema-story-15-c',
            en: "Milk and eggs. That's the list.",
            vi: 'Sữa với trứng. Danh sách chỉ có thế.',
            points: 0,
            reply: [{ who: 'them', en: 'Boring. But okay. Milk, eggs and one plant.', vi: 'Chán ghê. Nhưng thôi được. Sữa, trứng và một chậu cây.', mood: 'pout' }],
          },
        ],
      },
    },
    {
      id: 'cinema-story-16',
      title: 'Em bé trên timeline',
      scene: 'Zoe dựng một montage ngắn: siêu âm, ghế xe, tiếng cười — rồi nhìn bạn.',
      kid: 'some',
      lines: [
        { who: 'them', en: "I'm making our baby's first film. Already.", vi: 'Em đang làm phim đầu đời của {kid}. Từ giờ.', mood: 'happy' },
        { who: 'you', en: 'Can I pick the music?', vi: 'Anh chọn nhạc được không?' },
        { who: 'them', en: 'One song. You can pick one song.', vi: 'Một bài. Anh được chọn một bài thôi.', mood: 'laugh' },
        { who: 'narr', vi: '{kid} ngáp một cái thật to, đúng giữa cảnh đẹp nhất.' },
        { who: 'them', en: 'Look at that yawn. Best supporting actor.', vi: 'Nhìn cái ngáp kìa. Diễn viên phụ xuất sắc nhất.', mood: 'proud' },
      ],
    },
    {
      id: 'cinema-story-17',
      title: 'Suất chiếu gia đình',
      scene: 'Rạp mở suất sáng chỉ cho nhà mình. Bỏng ngô ngọt, ghế nhung còn ấm.',
      kid: 'some',
      lines: [
        { who: 'them', en: 'Private screening. Just us and the little one. Best audience.', vi: 'Suất riêng. Chỉ mình với {kid}. Khán giả đẹp nhất.', mood: 'love' },
        { who: 'you', en: 'What are we watching?', vi: 'Mình xem gì?' },
        { who: 'them', en: "Our baby's first year. All of it. Even the loud nights.", vi: 'Năm đầu của {kid}. Đủ cả. Kể cả mấy đêm khóc ầm ĩ.', mood: 'moved' },
        { who: 'narr', vi: '{kid} ngủ gục trên đùi bạn trước khi phim hết.' },
        { who: 'them', en: 'Asleep before the end. Just like you.', vi: 'Ngủ trước khi hết phim. Y như anh.', mood: 'laugh' },
      ],
    },
    {
      id: 'cinema-story-18',
      title: 'Kỷ niệm năm đầu',
      scene: 'Đêm kỷ niệm cưới. Zoe ngồi trên ghế đạo diễn của Max, giấu một cái hộp nhỏ sau lưng.',
      lines: [
        { who: 'them', en: 'Close your eyes. Okay. Open.', vi: 'Nhắm mắt lại. Rồi. Mở ra.', mood: 'excited', outfit: 'date' },
        { who: 'narr', vi: 'Trong hộp là một khung ảnh nhỏ. Bên trong: một cuống vé cũ, đã ngả vàng.' },
        { who: 'them', en: 'I found it in your wallet. The first ticket. You really kept it.', vi: 'Em tìm thấy nó trong ví anh. Tấm vé đầu tiên. Anh giữ thật.', mood: 'moved' },
        { who: 'you', en: 'I said forever.', vi: 'Anh đã bảo là mãi mãi mà.' },
        { who: 'them', en: 'One year, {name}. Same time next year?', vi: 'Tròn một năm, {name}. Năm sau giờ này nhé?', mood: 'happy', pose: 'front' },
      ],
    },
  ],
  baby: {
    id: 'cinema-baby',
    title: 'Take đầu tiên',
    scene: 'Phòng ngủ đêm khuya. Zoe quay chậm một vòng quanh nôi bằng điện thoại, rồi tắt máy.',
    lines: [
      { who: 'narr', vi: 'Đèn ngủ ấm. Zoe đứng nhìn {kid} lâu hơn mọi cảnh quay từng làm.' },
      { who: 'them', en: "I filmed the baby sleeping. Then I stopped. Some scenes are just for us.", vi: 'Em quay {kid} ngủ. Rồi tắt. Có những cảnh chỉ dành cho mình thôi.', mood: 'gentle' },
      { who: 'you', en: 'Good call, director.', vi: 'Chọn đúng đấy, đạo diễn.' },
      { who: 'them', en: "I don't need to film everything now. I just want to be here. With you. With our baby.", vi: 'Giờ em không cần quay mọi thứ nữa. Em chỉ muốn ở đây. Với anh. Với {kid}.', mood: 'love', pose: 'front' },
    ],
  },
};

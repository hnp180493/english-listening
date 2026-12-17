// The break-up scene of Zoe (docs/drafts/breakup-zoe-draft.md, owner-approved 2026-12-17; docs/town.md "Chia tay"). English and Vietnamese as approved.

import type { BreakupPack } from './types';

export const ZOE_BREAKUP: BreakupPack = {
  who: 'cinema',
  scene: 'Rạp đã chiếu xong suất cuối. Zoe quét bỏng ngô trong sảnh vắng, biển đèn ngoài cửa kính vẫn sáng.',
  opening: [
    { who: 'them', en: 'Hey, you! The late show just ended. ...Why do you look like that?', vi: 'Này anh! Suất cuối vừa hết. ...Sao mặt anh thế kia?' },
    { who: 'you', en: 'I need to talk to you. It\'s serious.', vi: 'Anh cần nói chuyện với em. Chuyện nghiêm túc.' },
    { who: 'them', en: 'I know that face. That\'s the face from the third act.', vi: 'Em biết cái mặt đó. Mặt của hồi ba.' },
    { who: 'narr', vi: 'Zoe dựa cây chổi vào tường rồi tắt đèn sảnh. Chỉ còn ánh biển đèn ngoài cửa kính.' },
    { who: 'them', en: 'Okay. Say your line. I\'ll try not to direct.', vi: 'Được rồi. Anh nói thoại của anh đi. Em sẽ cố không chỉ đạo.' },
  ],
  learner: {
    a: { who: 'you', en: 'I don\'t think we\'re right for each other.', vi: 'Anh nghĩ hai đứa không hợp nhau.' },
    b: { who: 'you', en: 'We keep fighting. I\'m tired of it.', vi: 'Mình cứ cãi nhau hoài. Anh mệt rồi.' },
    c: { who: 'you', en: 'There\'s someone else. I\'m sorry.', vi: 'Có người khác rồi. Anh xin lỗi.' },
    kind: { who: 'you', en: 'Take care of yourself.', vi: 'Em giữ gìn sức khỏe nhé.' },
    friends: { who: 'you', en: 'I hope we can still be friends someday.', vi: 'Anh mong một ngày nào đó mình vẫn là bạn.' },
  },
  reasons: {
    a: {
      high: [
        { who: 'them', en: 'That\'s not in the script. We were just getting to the good part.', vi: 'Cái đó không có trong kịch bản. Mình mới tới đoạn hay mà.' },
        { who: 'them', en: 'Is this where I say something clever? I don\'t have the line.', vi: 'Đây có phải chỗ em nói gì đó thật hay không? Em không có thoại.' },
        { who: 'them', en: 'Please. Don\'t cut away from me.', vi: 'Làm ơn. Đừng cắt cảnh bỏ em lại.' },
        { who: 'you', en: 'It\'s not you. I\'m sorry.', vi: 'Không phải tại em. Anh xin lỗi.' },
      ],
      low: [
        { who: 'them', en: 'Mm. I\'ve seen this scene. I just didn\'t think it was ours.', vi: 'Ừ. Em xem cảnh này rồi. Chỉ là em không nghĩ nó là của mình.' },
        { who: 'them', en: 'We were better at the beginning. I think we both know.', vi: 'Hồi đầu mình tốt hơn. Em nghĩ cả hai đứa đều biết.' },
        { who: 'them', en: 'Thanks for keeping it short. I hate a long goodbye.', vi: 'Cảm ơn anh nói ngắn gọn. Em ghét những lời tạm biệt dài.' },
      ],
    },
    b: {
      high: [
        { who: 'them', en: 'We fight because we care too much. That\'s not an ending. That\'s a rough second act.', vi: 'Mình cãi nhau vì quan tâm quá nhiều. Đó không phải cái kết. Đó là hồi hai khó khăn.' },
        { who: 'them', en: 'Second acts are always the hardest. Please. Give us the third.', vi: 'Hồi hai lúc nào cũng khó nhất. Làm ơn. Cho mình hồi ba.' },
        { who: 'you', en: 'I\'ve thought about it a lot. I\'m sorry.', vi: 'Anh đã nghĩ rất nhiều rồi. Anh xin lỗi.' },
      ],
      low: [
        { who: 'them', en: 'I keep rewriting every fight in my head. It never gets better.', vi: 'Em cứ viết lại từng trận cãi nhau trong đầu. Chẳng khá hơn chút nào.' },
        { who: 'them', en: 'I\'m tired of rehearsing what to say to you.', vi: 'Em mệt vì cứ tập trước xem nên nói gì với anh.' },
        { who: 'them', en: 'Maybe the film ended a while ago. We just stayed in our seats.', vi: 'Có khi phim hết từ lâu rồi. Mình chỉ ngồi lì trên ghế.' },
      ],
    },
    c: {
      high: [
        { who: 'them', en: 'Someone else? ...Oh.', vi: 'Người khác sao? ...Ồ.' },
        { who: 'them', en: 'So this is what Max saw, standing in the doorway.', vi: 'Hóa ra đây là điều Max đã thấy, lúc đứng ở cửa.' },
        { who: 'them', en: 'Don\'t say sorry. I know that word. I said it to him.', vi: 'Anh đừng xin lỗi. Em biết từ đó. Em đã nói với anh ấy.' },
        { who: 'narr', vi: 'Zoe nhìn cây chổi, tay siết cán chổi đến trắng bệch.' },
      ],
      low: [
        { who: 'them', en: '...I see.', vi: '...Em hiểu.' },
        { who: 'them', en: 'Max walked out without a word. I used to think that was cold.', vi: 'Max bỏ đi không nói một lời. Em từng nghĩ thế là lạnh lùng.' },
        { who: 'them', en: 'Now I get it. Please go.', vi: 'Giờ em hiểu rồi. Anh đi đi.' },
      ],
    },
  },
  kind: {
    high: { who: 'them', en: 'You too. I\'m going to stand here for a minute.', vi: 'Anh cũng vậy. Em sẽ đứng đây một lát.' },
    low: { who: 'them', en: 'You too. Mind the door.', vi: 'Anh cũng vậy. Cẩn thận cửa.' },
  },
  friends: { high: { who: 'them', en: 'Maybe. Ask me when I can watch a love story again.', vi: 'Có thể. Hỏi em khi nào em xem lại được một phim tình cảm.' }, low: { who: 'them', en: 'Maybe. Not soon.', vi: 'Có thể. Nhưng chưa sớm đâu.' } },
  quiet: 'Bạn đẩy cửa kính bước ra. Sau lưng, tiếng chổi quét ngừng lại.',
  waiting: {
    ab: [
      { who: 'them', en: 'Hey. Row F\'s still free, if you want a film. No pressure.', vi: 'Này. Hàng F vẫn trống, nếu anh muốn xem phim. Không ép đâu.' },
      { who: 'them', en: 'I watched the credits all the way to the end today. Every name.', vi: 'Hôm nay em xem hết phần tên cuối phim. Từng cái tên một.' },
      { who: 'them', en: 'I\'m okay. I\'m... in between scenes.', vi: 'Em ổn. Em... đang ở giữa hai cảnh.' },
    ],
    c: [
      { who: 'them', en: 'Tickets are at the booth. Please.', vi: 'Vé ở quầy. Làm ơn.' },
      { who: 'them', en: 'I can\'t do this scene. Not with you in it.', vi: 'Em không diễn nổi cảnh này. Không phải khi có anh trong đó.' },
      { who: 'them', en: 'I\'d give this scene an ending. I just can\'t find one yet.', vi: 'Em muốn cho cảnh này một cái kết. Chỉ là em chưa tìm ra.' },
    ],
  },
  gossip: {
    ab: [
      { by: 'phone', en: 'Heard Zoe\'s having a rough week. I won\'t say more. I\'m the last bloke who should.', vi: 'Nghe nói Zoe tuần này khó khăn. Tôi không nói thêm. Tôi là người ít nên nói nhất.' },
      { by: 'board', en: 'Um, I think she needs a few quiet days. Let\'s not ask her about it.', vi: 'Ờ, tôi nghĩ cô ấy cần vài ngày yên tĩnh. Mình đừng hỏi cô ấy chuyện đó.' },
    ],
    c: [
      { by: 'phone', en: 'I know what that\'s like. I\'m not laughing. Nobody should have to watch that.', vi: 'Tôi biết cảm giác đó. Tôi không cười đâu. Không ai nên phải chứng kiến chuyện như vậy.' },
      { by: 'board', en: 'Um, it\'s not our story to tell. But I\'m sorry for her.', vi: 'Ờ, đó không phải chuyện của mình để kể. Nhưng tôi thương cho cô ấy.' },
    ],
  },
  idea: {
    abHigh: 'Sad, with a film image. The gist: "I rewatched an old movie last night. I cried at the happy scene. I\'m okay. I think I will be."',
    abLow: 'Light. The gist: "Thanks for being straight with me. Come to any show you like, row F is still there."',
    c: 'Short. The gist: "I understand. I don\'t blame you. I just need quiet for a while."',
  },
};

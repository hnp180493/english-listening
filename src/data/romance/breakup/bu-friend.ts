// The break-up scene of Mia (docs/drafts/breakup-mia-draft.md, owner-approved 2026-12-17; docs/town.md "Chia tay"). English and Vietnamese as approved.

import type { BreakupPack } from './types';

export const MIA_BREAKUP: BreakupPack = {
  who: 'friend',
  scene: 'Tối. Bạn gõ cửa nhà Mia. Cô ấy mở cửa, tay ôm một chồng khăn quàng đang gấp dở.',
  opening: [
    { who: 'them', en: 'Hey! You\'re early. I haven\'t even folded the scarves.', vi: 'Ơ! Anh đến sớm thế. Em còn chưa gấp xong đống khăn.' },
    { who: 'you', en: 'I need to talk to you. It\'s serious.', vi: 'Anh cần nói chuyện với em. Chuyện nghiêm túc.' },
    { who: 'them', en: 'Serious serious? Or \'the pizza\'s an hour late\' serious?', vi: 'Nghiêm túc thật? Hay nghiêm túc kiểu "pizza tới trễ cả tiếng"?' },
    { who: 'narr', vi: 'Bạn không cười. Mia đặt chồng khăn xuống ghế, nụ cười nhạt dần.' },
    { who: 'them', en: 'Oh. It\'s the other kind. Okay. Come in. Sit.', vi: 'Ồ. Là loại kia. Được rồi. Vào đi. Ngồi xuống đi.' },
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
        { who: 'them', en: 'No. No no no. We\'re good together. We have a plant!', vi: 'Không. Không không không. Mình hợp mà. Mình còn có một chậu cây nữa!' },
        { who: 'them', en: 'A plant that\'s still alive. That\'s a world record for me.', vi: 'Một chậu cây vẫn còn sống. Đó là kỷ lục thế giới của em đấy.' },
        { who: 'them', en: 'Please don\'t go. I\'ll do better. I\'ll be better.', vi: 'Đừng đi. Em sẽ cố hơn. Em sẽ tốt hơn.' },
        { who: 'you', en: 'It\'s not you. I\'m sorry.', vi: 'Không phải tại em. Anh xin lỗi.' },
      ],
      low: [
        { who: 'them', en: '...I think I knew. I just kept hoping.', vi: '...Em nghĩ là em biết rồi. Chỉ là em cứ hy vọng.' },
        { who: 'them', en: 'We laugh less now. Don\'t we?', vi: 'Giờ mình ít cười hơn. Đúng không?' },
        { who: 'them', en: 'Thank you for being honest. That\'s hard.', vi: 'Cảm ơn anh đã thật lòng. Khó lắm đấy.' },
      ],
    },
    b: {
      high: [
        { who: 'them', en: 'I know I get loud when I\'m upset. I\'m sorry.', vi: 'Em biết em hay to tiếng khi buồn. Em xin lỗi.' },
        { who: 'them', en: 'Let\'s try again. Slowly. I\'ll count to ten before I talk.', vi: 'Mình thử lại đi. Từ từ thôi. Em sẽ đếm đến mười trước khi nói.' },
        { who: 'you', en: 'I\'ve thought about it a lot. I\'m sorry.', vi: 'Anh đã nghĩ rất nhiều rồi. Anh xin lỗi.' },
      ],
      low: [
        { who: 'them', en: 'Yeah. We both said things we didn\'t mean.', vi: 'Ừ. Cả hai đứa đều nói những điều không thật lòng.' },
        { who: 'them', en: 'I\'m tired too, you know. I just didn\'t say it.', vi: 'Em cũng mệt chứ. Chỉ là em không nói.' },
        { who: 'them', en: 'Maybe quiet is better than this.', vi: 'Có khi yên lặng còn tốt hơn thế này.' },
      ],
    },
    c: {
      high: [
        { who: 'them', en: 'Someone else? Is it... no. No, don\'t tell me.', vi: 'Người khác? Là... không. Đừng, đừng nói em biết.' },
        { who: 'them', en: 'I thought we were a team.', vi: 'Em tưởng mình là một đội.' },
        { who: 'them', en: 'I cry at dog movies. I don\'t even know how to cry at this.', vi: 'Phim con chó em còn khóc. Vậy mà chuyện này em không biết phải khóc sao nữa.' },
        { who: 'narr', vi: 'Mia mở miệng định nói gì đó rồi khép lại. Mắt cô đỏ hoe.' },
      ],
      low: [
        { who: 'them', en: '...Oh. Okay.', vi: '...Ồ. Được rồi.' },
        { who: 'them', en: 'Thank you for telling me. Even if it hurts.', vi: 'Cảm ơn anh đã nói. Dù nó đau.' },
        { who: 'them', en: 'I think you should go now.', vi: 'Em nghĩ anh nên đi bây giờ.' },
      ],
    },
  },
  kind: {
    high: { who: 'them', en: 'You too. And... water the plant sometimes?', vi: 'Anh cũng vậy. Và... thỉnh thoảng nhớ tưới chậu cây nhé?' },
    low: { who: 'them', en: 'You too.', vi: 'Anh cũng vậy.' },
  },
  friends: { high: { who: 'them', en: 'Maybe. Ask me when I stop crying.', vi: 'Có thể. Hỏi em khi nào em hết khóc đã.' }, low: { who: 'them', en: 'Maybe. Not now.', vi: 'Có thể. Nhưng chưa phải bây giờ.' } },
  quiet: 'Bạn khép cửa thật nhẹ. Từ trong nhà vọng ra tiếng ai đó khịt mũi.',
  waiting: {
    ab: [
      { who: 'them', en: 'Hey. I\'m not gonna cry. ...Okay, I\'m gonna cry a little.', vi: 'Này. Em sẽ không khóc đâu. ...Thôi, em khóc một chút.' },
      { who: 'them', en: 'It\'s cold. Do you need a scarf? I have, like, thirty.', vi: 'Trời lạnh. Anh có cần khăn không? Em có tầm ba mươi cái.' },
      { who: 'them', en: 'The plant\'s still alive. Don\'t look so surprised.', vi: 'Chậu cây vẫn sống. Đừng làm mặt ngạc nhiên thế.' },
    ],
    c: [
      { who: 'them', en: 'Not today, okay? I can\'t do the smiley thing today.', vi: 'Hôm nay thì thôi nhé? Hôm nay em không cười nổi đâu.' },
      { who: 'them', en: 'Keep the scarf. I don\'t want it back.', vi: 'Anh giữ cái khăn đi. Em không muốn lấy lại.' },
      { who: 'them', en: 'I\'m getting there. Just not with you watching.', vi: 'Em đang ổn dần. Nhưng đừng đứng đó nhìn em.' },
    ],
  },
  gossip: {
    ab: [
      { by: 'cafe', en: 'Mia hasn\'t touched her bubble tea all week.', vi: 'Cả tuần nay Mia không đụng tới ly trà sữa.' },
      { by: 'cinema', en: 'Her sister calls her every night. She\'ll be okay.', vi: 'Tối nào chị gái cũng gọi cho cô ấy. Sẽ ổn thôi.' },
    ],
    c: [
      { by: 'cafe', en: 'Mia\'s been quiet. Too quiet. That\'s not her.', vi: 'Mia dạo này im lặng. Im quá. Không giống cô ấy.' },
      { by: 'cinema', en: 'It\'s her story. I\'m not going to say anything.', vi: 'Đó là chuyện của cô ấy. Tôi sẽ không nói gì.' },
    ],
  },
  idea: {
    abHigh: 'Sad but still joking. The gist: "I watered the plant today. It\'s still alive. Weird, right?"',
    abLow: 'Light, no blame. The gist: "I\'ll send your hoodie back. I\'m not angry."',
    c: 'Short, not ready. The gist: "I left your jacket with Emma. I\'m not angry. I just can\'t talk yet."',
  },
};

// What a child of school age asks about home (docs/marriage-plan.md §5 "Con cái", the matrix's "con hỏi"): only what
// the book says is so now (core/town/drama.ts kidTopic): the parents cross with each other, living apart, two homes
// after a divorce, back together. Played in the day's play with the child instead of a usual scene, at most once in a
// few days. Light, as a child sees it (docs/marriage-plan.md §12): nobody is blamed, nothing heavy.
// Same rules as ./kids.ts: no he / she for the child, no Mama / Papa / bố / mẹ, no name inside a line. The child's
// lines are clips in a boy's and a girl's voice (core/town/romanceAudio KID_VOICES, core/audioInventory); the
// learner's answers are a browser voice (left out of the clips, as in married life's drama). Ids never change.

import type { KidTopic } from '../../core/town/drama';
import type { RomanceScene } from '../../core/town/romanceTypes';

export const KID_TOPIC_SCENES: Readonly<Record<KidTopic, RomanceScene>> = {
  upset: {
    id: 'kid-topic-upset',
    title: 'Bữa sáng im lặng',
    scene: 'Bữa sáng. {kid} nhìn hai người lớn, rồi nhìn bạn.',
    lines: [
      { who: 'narr', vi: 'Cả bàn chỉ có tiếng thìa chạm vào bát.' },
      { who: 'kid', en: "Why aren't you two talking at breakfast?", vi: 'Sao hai người không nói chuyện với nhau lúc ăn sáng?' },
      { who: 'narr', vi: '{kid} lại cúi xuống bát ngũ cốc, nhưng tai vẫn nghe.' },
    ],
    choice: {
      after: 1,
      q: 'Bạn trả lời sao?',
      options: [
        {
          id: 'kid-topic-upset-a',
          en: "We had a small fight. We're sorting it out.",
          vi: 'Hai người lớn cãi nhau một chút. Đang làm lành rồi.',
          points: 10,
          reply: [{ who: 'kid', en: 'Okay. Can you sort it out before dinner?', vi: 'Dạ. Làm lành trước bữa tối được không?' }],
        },
        {
          id: 'kid-topic-upset-b',
          en: 'Breakfast? There is more toast if you want.',
          vi: 'Bữa sáng hả? Còn bánh mì nướng nếu con muốn.',
          points: 0,
          reply: [{ who: 'kid', en: "That's not what I asked.", vi: 'Con đâu có hỏi cái đó.' }],
        },
      ],
    },
  },
  apart: {
    id: 'kid-topic-apart',
    title: 'Chỉ còn một bàn chải',
    scene: 'Buổi tối, {kid} đứng ở cửa phòng tắm, tay cầm cốc đánh răng.',
    lines: [
      { who: 'narr', vi: 'Trong cốc chỉ còn hai cái bàn chải: của bạn và của {kid}.' },
      { who: 'kid', en: 'Why is there one toothbrush missing now?', vi: 'Sao giờ lại thiếu mất một cái bàn chải?' },
      { who: 'narr', vi: '{kid} đặt cái cốc xuống rất khẽ.' },
    ],
    choice: {
      after: 1,
      q: 'Bạn trả lời sao?',
      options: [
        {
          id: 'kid-topic-apart-a',
          en: "We're living apart for a little while. It's not your fault.",
          vi: 'Hai người lớn ở riêng một thời gian. Không phải lỗi của con đâu.',
          points: 10,
          reply: [{ who: 'kid', en: 'Will you both still come to my school play?', vi: 'Cả hai vẫn tới xem con diễn ở trường chứ?' }],
        },
        {
          id: 'kid-topic-apart-b',
          en: "I'll buy you a new toothbrush tomorrow.",
          vi: 'Mai mua cho con bàn chải mới nhé.',
          points: 0,
          reply: [{ who: 'kid', en: 'No, I mean the other one.', vi: 'Không, ý con là cái kia cơ.' }],
        },
      ],
    },
  },
  'two-homes': {
    id: 'kid-topic-two-homes',
    title: 'Hai phòng ngủ',
    scene: 'Hôm nay {kid} ở với bạn. Cái ba lô vẫn còn chưa dỡ.',
    lines: [
      { who: 'narr', vi: '{kid} ngồi trên giường, ôm con gấu bông.' },
      { who: 'kid', en: "I've got two bedrooms now. Which one is home?", vi: 'Giờ con có hai phòng ngủ. Phòng nào mới là nhà?' },
      { who: 'narr', vi: 'Con gấu được đặt lên gối, ngay ngắn.' },
    ],
    choice: {
      after: 1,
      q: 'Bạn trả lời sao?',
      options: [
        {
          id: 'kid-topic-two-homes-a',
          en: 'Both are home. You are loved in both.',
          vi: 'Cả hai đều là nhà. Ở đâu con cũng được thương.',
          points: 10,
          reply: [{ who: 'kid', en: "Then I'll keep my bear here this week.", vi: 'Vậy tuần này con để gấu ở đây.' }],
        },
        {
          id: 'kid-topic-two-homes-b',
          en: 'Your room is upstairs. The blue one.',
          vi: 'Phòng con ở trên lầu. Cái phòng màu xanh.',
          points: 0,
          reply: [{ who: 'kid', en: "I know where it is. That's not what I meant.", vi: 'Con biết nó ở đâu mà. Ý con không phải vậy.' }],
        },
      ],
    },
  },
  together: {
    id: 'kid-topic-together',
    title: 'Ở lại thật nhé',
    scene: 'Buổi chiều, {kid} chạy vào bếp, nhìn hai người lớn đang nấu ăn cùng nhau.',
    lines: [
      { who: 'narr', vi: '{kid} đứng nhìn một lúc lâu, như sợ chớp mắt là mất.' },
      { who: 'kid', en: 'Is everybody staying home now? For real?', vi: 'Giờ mọi người ở nhà luôn hả? Thật không?' },
      { who: 'narr', vi: 'Trong bếp thơm mùi bánh kếp.' },
    ],
    choice: {
      after: 1,
      q: 'Bạn trả lời sao?',
      options: [
        {
          id: 'kid-topic-together-a',
          en: 'Yes. We talked it through. We are staying together.',
          vi: 'Thật. Hai người lớn nói chuyện kỹ rồi. Mình ở cùng nhau.',
          points: 10,
          reply: [{ who: 'kid', en: 'Yes! Can we have pancakes to celebrate?', vi: 'Yeah! Ăn bánh kếp ăn mừng được không?' }],
        },
        {
          id: 'kid-topic-together-b',
          en: "Home? It's a school day tomorrow.",
          vi: 'Ở nhà hả? Mai là ngày đi học đấy.',
          points: 0,
          reply: [{ who: 'kid', en: 'Not school. I mean you two!', vi: 'Không phải chuyện đi học. Ý con là hai người cơ!' }],
        },
      ],
    },
  },
};

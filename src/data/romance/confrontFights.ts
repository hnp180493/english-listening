// "Đánh ghen" (owner, 2026-12-16: "có cảnh đánh ghen nếu hẹn hò nhiều người giống stardew valley chưa?"): in the group
// scene of the ones dated at once (./confront, core/town/confront.ts) they also have it out with EACH OTHER. Four lines a
// person, in their own manner, none naming anybody (the rival is whoever it is, always of the same sex): what they throw at
// the rival, how they answer one thrown at them, what they say to the learner after a poor answer (the rivals are
// suddenly of one mind), and the hand held out to the rival at the end. `about`: what the first line blames the rival
// for, the right one first, then two misreadings of it.

export interface ConfrontFight {
  about: readonly [string, string, string];
  /** jab, back, turn, truce: [English, Vietnamese]. */
  lines: readonly (readonly [string, string])[];
}

export const CONFRONT_FIGHTS: Readonly<Record<string, ConfrontFight>> = {
  cafe: {
    about: ['Uống cà phê ở quán mà vẫn cười như không có gì', 'Chê cà phê ở quán dở', 'Uống cà phê mà không trả tiền'],
    lines: [
      ['You drank my coffee, and you smiled at me. All that time.', 'Cô uống cà phê của tôi, rồi cười với tôi. Suốt từ đó tới giờ.'],
      ["Don't put this on me. Nobody told me about you, either.", 'Đừng đổ cho tôi. Có ai nói cho tôi biết về cô đâu.'],
      ["Listen to that. And I thought you were the nice one.", 'Nghe kìa. Vậy mà tôi cứ tưởng bạn là người tử tế.'],
      ["I'm sorry I was rude to you. Come in for a coffee sometime.", 'Xin lỗi vì tôi đã nặng lời với cô. Hôm nào ghé quán uống cà phê nhé.'],
    ],
  },
  friend: {
    about: ['Biết chuyện mà giả vờ không biết', 'Cười vào mặt người ta', 'Kể chuyện này cho cả thị trấn'],
    lines: [
      ['You knew. You had to know. I can see it on your face.', 'Cô biết. Chắc chắn là cô biết. Nhìn mặt cô là tôi thấy.'],
      ["Oh, so I'm the bad one? That's not how this movie goes.", 'Ồ, vậy tôi là người xấu à? Phim này đâu có diễn như thế.'],
      ["Wow. Did you hear that? I'm on her side now.", 'Trời. Nghe thấy không? Giờ mình theo phe cô ấy.'],
      ['Okay. Sorry. You seem nice. I hate that you seem nice.', 'Thôi. Xin lỗi. Cô có vẻ dễ thương. Ghét ghê, cô lại dễ thương.'],
    ],
  },
  office: {
    about: ['Chiếm mất mấy ngày thứ Năm', 'Chiếm mất mấy ngày thứ Ba', 'Đọc lén sổ tay'],
    lines: [
      ['You took my Thursdays. I have all the dates written down.', 'Cô chiếm mấy ngày thứ Năm của tôi. Ngày nào tôi cũng ghi lại hết.'],
      ['Check your facts before you point at me.', 'Kiểm tra lại cho đúng đi rồi hãy chỉ vào tôi.'],
      ['Noted. We all heard that, word for word.', 'Ghi nhận. Ai cũng nghe rồi, từng chữ một.'],
      ["You didn't deserve that. I'd like to take it back.", 'Cô không đáng bị nói vậy. Cho tôi rút lại.'],
    ],
  },
  clinic: {
    about: ['Ngày nào cũng đi ngang phòng khám mà không nói gì', 'Gọi điện tới phòng khám lúc nửa đêm', 'Giả bệnh để vào phòng khám'],
    lines: [
      ['You walked past my clinic every day, and you never said a word.', 'Ngày nào cô cũng đi ngang phòng khám của tôi, mà không nói một lời.'],
      ["I've had three hours of sleep. Be careful what you say next.", 'Tôi mới ngủ được ba tiếng. Nói gì tiếp thì cẩn thận đấy.'],
      ["That's the wrong medicine. You've just made it worse.", 'Sai thuốc rồi. Bạn vừa làm nặng thêm đấy.'],
      ["I shouted at the wrong person. I'm sorry.", 'Tôi quát nhầm người. Xin lỗi cô.'],
    ],
  },
  park: {
    about: ['Còn chào con chó của người ta mà giấu chuyện', 'Làm con chó của người ta sợ', 'Hái trộm hoa hồng trong công viên'],
    lines: [
      ['You said hello to my dog. You said hello, and you knew.', 'Cô chào con chó của tôi. Cô chào nó, mà cô biết hết.'],
      ["Please don't shout at me. I didn't know about you.", 'Làm ơn đừng quát tôi. Tôi đâu có biết về cô.'],
      ["That isn't fair. Not to any of us.", 'Như vậy không công bằng. Với ai ở đây cũng không.'],
      ["I'm sorry. You're hurt too. I can see that.", 'Tôi xin lỗi. Cô cũng đau lòng. Tôi thấy mà.'],
    ],
  },
  cinema: {
    about: ['Không báo trước cho người ta biết', 'Cười trong lúc chiếu phim', 'Đóng phim dở quá'],
    lines: [
      ["So you're the surprise ending. You could've warned me.", 'Vậy cô là cái kết bất ngờ đấy à. Đáng lẽ cô phải báo tôi một tiếng.'],
      ["Don't give me that look. I only read my own script.", 'Đừng nhìn tôi kiểu đó. Tôi chỉ đọc kịch bản của mình thôi.'],
      ['Cut. That was a terrible line, and you know it.', 'Cắt. Câu thoại đó tệ lắm, và bạn biết mà.'],
      ["You're not the bad guy in this film. I'm sorry.", 'Cô không phải vai ác trong phim này. Tôi xin lỗi.'],
    ],
  },
  square: {
    about: ['Bắt tay, nhìn thẳng mặt mà không nói', 'Không chịu bắt tay', 'Không dám nhìn thẳng mặt'],
    lines: [
      ['You shook my hand on Tuesday. You looked me in the eye.', 'Thứ Ba anh bắt tay tôi. Anh nhìn thẳng vào mắt tôi.'],
      ["Say that again, and we'll have a real problem.", 'Nói lại câu đó đi, rồi mình có chuyện thật đấy.'],
      ["No. You don't get to walk away from this one.", 'Không. Chuyện này em không phủi tay được đâu.'],
      ["We're good, you and me. I was angry with the wrong person.", 'Tôi với anh không có gì. Tôi giận nhầm người.'],
    ],
  },
  shop: {
    about: ['Mua bánh ở tiệm mà lại hẹn hò với bạn', 'Mua bánh mà không trả tiền', 'Chê bánh ở tiệm cũ'],
    lines: [
      ['You bought my bread, and then you went out with my girlfriend. Great customer.', 'Anh mua bánh của tôi, rồi đi chơi với bạn gái tôi. Khách quý ghê.'],
      ['Easy. I sell noodles, not trouble.', 'Từ từ. Tôi bán mì, không bán rắc rối.'],
      ["Even I wouldn't joke about this. And I joke about everything.", 'Chuyện này đến anh còn không đùa. Mà anh thì chuyện gì cũng đùa.'],
      ["Sorry. You get free noodles. She doesn't.", 'Xin lỗi. Anh được mì miễn phí. Cô ấy thì không.'],
    ],
  },
  station: {
    about: ['Ngồi ghế ở trạm xe cùng với bạn', 'Không cho người ta ngồi ghế', 'Làm hỏng ghế ở trạm xe'],
    lines: [
      ['You sat there. On my bench. With her.', 'Anh ngồi đó. Trên ghế của tôi. Với cô ấy.'],
      ['Not my fault. Ask her.', 'Không phải lỗi tôi. Hỏi cô ấy.'],
      ['Wow. Even Chip looks embarrassed.', 'Trời. Đến Chip còn thấy ngượng.'],
      ["Sorry, man. You didn't know.", 'Xin lỗi nhé. Anh đâu có biết.'],
    ],
  },
  board: {
    about: ['Phụ dán thông báo mà giấu chuyện', 'Xé thông báo trên bảng', 'Không chịu phụ dán thông báo'],
    lines: [
      ['You, um, helped me with my notices. And you never told me.', 'Anh, ừm, phụ tôi dán thông báo. Mà anh không hề nói gì.'],
      ["I'm not, um, good at fighting. But I'm not leaving.", 'Tôi không, ừm, giỏi cãi nhau. Nhưng tôi không đi đâu.'],
      ["Um, no. I don't think that's, um, true.", 'Ừm, không. Anh không nghĩ chuyện đó, ừm, đúng.'],
      ["I'm sorry I, um, shouted. I never do that.", 'Xin lỗi vì tôi, ừm, đã lớn tiếng. Tôi chưa bao giờ làm vậy.'],
    ],
  },
  school: {
    about: ['Tới lớp ngồi bàn đầu mà giấu chuyện', 'Tới lớp trễ', 'Ngủ gật trong lớp'],
    lines: [
      ['You came to my class. You sat in the front row.', 'Anh tới lớp của tôi. Anh ngồi ngay bàn đầu.'],
      ["I don't usually argue in the street. But you started it.", 'Bình thường tôi không cãi nhau ngoài đường. Nhưng anh gây trước.'],
      ["I'm afraid that's not a very good answer.", 'Anh e là câu trả lời đó không hay lắm.'],
      ['That was rude of me. I do apologise.', 'Tôi vừa rồi thật khiếm nhã. Tôi thành thật xin lỗi.'],
    ],
  },
  rico: {
    about: ['Đi xe của người ta, còn được giảm giá', 'Đi xe mà không trả tiền', 'Làm bẩn xe của người ta'],
    lines: [
      ['You rode in my car. I even gave you a discount.', 'Anh đi xe của tôi. Tôi còn giảm giá cho anh.'],
      ["Watch it. I've got eight drivers who like me.", 'Coi chừng. Tôi có tám tài xế quý tôi đấy.'],
      ["Every liar I've ever driven says that.", 'Kẻ nói dối nào đi xe anh cũng nói câu đó.'],
      ["Forget it. Your next ride's free.", 'Bỏ qua đi. Chuyến tới tôi không lấy tiền anh.'],
    ],
  },
  jonah: {
    about: ['Vỗ tay nghe hát trong lúc ngồi cạnh bạn', 'Chê bài hát dở', 'Lấy cắp bài hát'],
    lines: [
      ['You clapped for my songs, with her sitting right next to you.', 'Anh vỗ tay nghe tôi hát, mà cô ấy ngồi ngay cạnh anh.'],
      ["Don't shout at me. I only brought a guitar.", 'Đừng quát tôi. Tôi chỉ mang theo cây đàn thôi.'],
      ["That's a bad line. I'd never sing it.", 'Lời đó dở quá. Anh không bao giờ hát câu đó.'],
      ["Sorry. We're in the same sad song, you and me.", 'Xin lỗi nhé. Tôi với anh đang ở trong cùng một bài hát buồn.'],
    ],
  },
  kit: {
    about: ['Đứng ngay sau lưng ở phòng thu mà im lặng', 'Làm ồn trong phòng thu', 'Xóa mất cuộn băng'],
    lines: [
      ['You stood behind me in the studio, and you said nothing.', 'Anh đứng sau lưng tôi ở phòng thu, mà anh không nói gì.'],
      ['Keep your voice down. I can hear you fine.', 'Nói nhỏ thôi. Tôi nghe rõ mà.'],
      ['I wish I had that on tape. You should hear yourself.', 'Phải chi anh thu lại được câu đó. Em nên tự nghe mình nói.'],
      ["I was too loud. That's not like me. Sorry.", 'Tôi to tiếng quá. Tôi không hay vậy. Xin lỗi anh.'],
    ],
  },
  marcus: {
    about: ['Gọi vào chương trình hỏi chuyện tình cảm', 'Gọi vào chương trình để phá', 'Không bao giờ nghe chương trình'],
    lines: [
      ['You called my show for love advice. I helped you!', 'Anh gọi vào chương trình của tôi hỏi chuyện tình cảm. Tôi còn giúp anh!'],
      ["I talk for a living. You don't want to start with me.", 'Tôi nói để kiếm sống. Anh đừng có gây với tôi.'],
      ['And that, everyone, is the worst excuse of the year.', 'Và thưa quý vị, đó là lời bào chữa tệ nhất năm.'],
      ["No hard feelings. I'll play you a song tonight.", 'Đừng để bụng nhé. Tối nay tôi mở tặng anh một bài.'],
    ],
  },
  tess: {
    about: ['Ngày nào cũng được pha cà phê vẽ hình trái tim', 'Chê cà phê nguội', 'Chen hàng trước xe cà phê'],
    lines: [
      ['I made your coffee every morning. I drew a heart on it.', 'Sáng nào tôi cũng pha cà phê cho cô. Tôi còn vẽ trái tim lên đó.'],
      ["I didn't steal anybody. I sell coffee.", 'Tôi có cướp của ai đâu. Tôi bán cà phê mà.'],
      ["That's cold. And I know cold coffee.", 'Câu đó nguội ngắt. Mà cà phê nguội thì em rành lắm.'],
      ["Sorry. Your next coffee's on me.", 'Xin lỗi nhé. Ly tới tôi mời cô.'],
    ],
  },
  claire: {
    about: ['Hỏi mua sách về tình yêu ở tiệm', 'Mượn sách mà không trả', 'Làm ướt sách trong tiệm'],
    lines: [
      ['You asked me for a book about love. Now I see why.', 'Cô hỏi tôi mua sách về tình yêu. Giờ thì tôi hiểu vì sao.'],
      ["I've read this story. I'm not the one to blame.", 'Truyện này tôi đọc rồi. Người có lỗi không phải là tôi.'],
      ['What a weak answer. You can do better than that.', 'Câu trả lời yếu quá. Anh nói được hơn thế mà.'],
      ["I was unfair to you. I'm sorry.", 'Tôi đã không công bằng với cô. Tôi xin lỗi.'],
    ],
  },
  priya: {
    about: ['Xin số điện thoại của bạn từ chính người ta', 'Gọi điện cho người ta lúc nửa đêm', 'Không chịu cho số điện thoại'],
    lines: [
      ['You asked me for his number. And I gave it to you!', 'Cô hỏi xin tôi số của anh ấy. Mà tôi còn cho cô!'],
      ["I don't have time for this. And yes, I'm still angry.", 'Tôi không có thời gian cho chuyện này. Mà đúng, tôi vẫn giận.'],
      ["I've heard better excuses at work. From children.", 'Ở chỗ làm tôi còn nghe lời bào chữa hay hơn. Của trẻ con.'],
      ["Fine. Lunch, you and me. He's paying.", 'Thôi được. Tôi với cô đi ăn trưa. Anh ấy trả tiền.'],
    ],
  },
  amira: {
    about: ['Được bán giá tốt, được gọi là bạn', 'Trả giá thấp quá', 'Chê gia vị ở quầy'],
    lines: [
      ['I gave you a good price. I called you my friend.', 'Tôi bán giá tốt cho cô. Tôi gọi cô là bạn.'],
      ["Don't point at me. I came here for the truth, too.", 'Đừng chỉ vào tôi. Tôi cũng tới đây để nghe sự thật.'],
      ["You can't sell me that. I sell things all day.", 'Anh không bán câu đó cho tôi được đâu. Tôi bán hàng cả ngày mà.'],
      ['We can still be friends, you and I. Come by the stall.', 'Tôi với cô vẫn làm bạn được. Ghé quầy chơi nhé.'],
    ],
  },
};

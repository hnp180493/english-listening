// Each partner's OWN "Thân mật" lines (owner, 2026-12-17: "mỗi nhân vật là khác nhau, câu nào generate rồi thì cứ để
// xài lại"). One set per person, said in their own voice: 8 for the acts (a hug has two; the kiss is for engaged /
// married, the lift for married only: the same stage limits as the shared lines of ./townAffection) and 6 for stepping
// back (one per reason). Read each person's episodes, route and breakup draft first (docs/drafts/breakup-*.md): the
// line could only be said by that person. Vietnamese meanings use the pair's own pronouns: a woman partner says "em"
// and calls the learner "anh", a man says "anh" and calls the learner "em".
//
// Own lines come up more often than the shared ones (core/town/affectionLines.ts OWN_SHARE). A shared line stays in a
// town partner's rotation only when that partner already has its clip (AFFECTION_SHARED_DROPPED lists the others,
// checked against public/audio/manifest.json by affectionLines.test.ts); Westbay's partners never had one, so they
// have their own lines only. Review copy of every line: docs/drafts/affection-lines.md.

import type { AffectionLine, AffectionStage, PartnerAffectionAct } from './townAffection';

export type DeclineKey = 'apart' | 'filing' | 'quarrel' | 'cold' | 'cool' | 'distance';

type Row = readonly [en: string, vi: string];

/** What one person says: each act, and each reason for stepping back. */
interface OwnSpec {
  hug: readonly [Row, Row];
  cheek: Row;
  kiss: Row;
  hands: Row;
  lean: Row;
  lift: Row;
  five: Row;
  apart: Row;
  filing: Row;
  quarrel: Row;
  cold: Row;
  cool: Row;
  distance: Row;
}

export interface OwnAffection {
  act: Readonly<Record<PartnerAffectionAct, readonly AffectionLine[]>>;
  no: Readonly<Record<DeclineKey, readonly AffectionLine[]>>;
}

const STAGE: Record<PartnerAffectionAct, AffectionStage> = { hug: 'any', cheek: 'any', kiss: 'bound', hands: 'any', lean: 'any', lift: 'married', five: 'any' };

function own(place: string, s: OwnSpec): OwnAffection {
  const act = (a: PartnerAffectionAct, rows: readonly Row[]): AffectionLine[] => rows.map(([en, vi], i) => ({ id: `own-${place}-${a}-${i + 1}`, en, vi, stage: STAGE[a] }));
  const no = (why: DeclineKey): AffectionLine[] => [{ id: `own-${place}-no-${why}-1`, en: s[why][0], vi: s[why][1], stage: 'any' }];
  return {
    act: { hug: act('hug', s.hug), cheek: act('cheek', [s.cheek]), kiss: act('kiss', [s.kiss]), hands: act('hands', [s.hands]), lean: act('lean', [s.lean]), lift: act('lift', [s.lift]), five: act('five', [s.five]) },
    no: { apart: no('apart'), filing: no('filing'), quarrel: no('quarrel'), cold: no('cold'), cool: no('cool'), distance: no('distance') },
  };
}

/** By place id (the town's) or Westbay id: the partner's own lines. */
export const AFFECTION_OWN: Readonly<Record<string, OwnAffection>> = {
  // ── the town
  // Emma, the café: the CLOSED sign, the cloth, the machine, "you", a tease with a sting
  cafe: own('cafe', {
    hug: [
      ["Hold still, I'm wiping my hands first. ...Okay. Now.", 'Đứng yên, để em lau tay đã. ...Rồi. Giờ thì được.'],
      ["Don't tell the regulars. I have a reputation.", 'Đừng nói với khách quen nhé. Em còn phải giữ tiếng.'],
    ],
    cheek: ["Latte, two sugars. And that one's on the house.", 'Latte hai đường. Còn cái này em mời.'],
    kiss: ["I'm turning the sign to closed. Just for you.", 'Em lật bảng đóng cửa đây. Chỉ vì anh thôi.'],
    hands: ["My hands smell like coffee. You don't mind, do you?", 'Tay em toàn mùi cà phê. Anh không phiền chứ?'],
    lean: ["Don't move. The espresso machine can wait.", 'Đừng nhúc nhích. Máy pha cà phê chờ được.'],
    lift: ['Put me down! I have a café to run... Okay, one more second.', 'Thả em xuống! Em còn quán phải trông... Thôi, thêm một giây nữa.'],
    five: ['Good one! Free croissant for the winner.', 'Hay lắm! Người thắng được tặng một cái bánh sừng bò.'],
    apart: ['I turned the sign around. You are not coming in.', 'Em lật bảng đóng cửa rồi. Anh đừng vào.'],
    filing: ["The papers are in. Don't make me cry in my own café.", 'Giấy tờ nộp rồi. Đừng làm em khóc giữa quán của em.'],
    quarrel: ["Don't. This doesn't go away if you hold me.", 'Đừng. Chuyện này không biến mất chỉ vì anh ôm em.'],
    cold: ["Not now. I'm scrubbing this counter so I don't say something worse.", 'Không phải lúc này. Em đang chà quầy cho khỏi nói điều tệ hơn.'],
    cool: ["You walk in, you walk out. I'm not a stop on your way.", 'Anh vào rồi lại ra. Em đâu phải một trạm dừng trên đường của anh.'],
    distance: ["The table's over there. Stay over there.", 'Bàn ở đằng kia. Cứ ở đằng đó.'],
  }),
  // Mia: thirty scarves, the plant that lived, the pizza that came late, her sister, cries at dog movies
  friend: own('friend', {
    hug: [
      ["Oh my gosh, yes. Come here, I'm all scarf.", 'Trời ơi, có chứ. Lại đây, em toàn khăn quàng này.'],
      ["Careful, you'll squish the scarf. ...Okay, squish me too.", 'Cẩn thận, bẹp khăn bây giờ. ...Thôi, bẹp cả em cũng được.'],
    ],
    cheek: ['That one is for the pizza guy being late. Best night ever.', 'Cái này tặng bác giao pizza đến trễ. Đêm đó tuyệt nhất luôn.'],
    kiss: ["Don't make me cry. I cry at dog movies, remember?", 'Đừng làm em khóc. Em khóc cả khi xem phim về chó mà, nhớ không?'],
    hands: ["Our plant is still alive. Everything else I touch dies, so hold on tight.", 'Chậu cây của tụi mình vẫn sống. Cái gì em chạm vào cũng chết, nên nắm chặt vào nhé.'],
    lean: ['Okay, fine, five minutes. My sister says I never sit still.', 'Được rồi, năm phút. Chị em bảo em chẳng bao giờ ngồi yên.'],
    lift: ["Ahh! Put me down! My scarf is falling off! ...Don't you dare, though.", 'Ahh! Thả em xuống! Khăn rớt rồi! ...Mà đừng có thả thiệt nha.'],
    five: ['Yes! Totally nailed it. Scarf of honour for you.', 'Yes! Đỉnh luôn. Tặng anh một cái khăn danh dự.'],
    apart: ["I packed the scarves. All thirty. Don't make me unpack them.", 'Em xếp hết ba mươi chiếc khăn vào thùng rồi. Đừng bắt em dỡ ra.'],
    filing: ["The papers are in, and I'm crying again. Please just go.", 'Giấy tờ nộp rồi, em lại khóc đây này. Làm ơn đi đi.'],
    quarrel: ["No jokes. No touching. I'm really upset.", 'Không đùa. Không chạm vào em. Em giận thật đó.'],
    cold: ["I can't even be funny today. I'm not okay. Please don't.", 'Hôm nay em đùa không nổi. Em không ổn. Làm ơn đừng.'],
    cool: ['You used to text me dumb stuff all day. Now I get one word. One!', 'Hồi trước anh nhắn em đủ thứ chuyện ngớ ngẩn. Giờ em nhận được một chữ. Một chữ thôi!'],
    distance: ["I need space. Don't look at me like that, I'll cry.", 'Em cần khoảng trống. Đừng nhìn em như vậy, em khóc mất.'],
  }),
  // Sarah: the planner (blue pages for work, red pages for panic), the clock, five minutes, the new desk upstairs
  office: own('office', {
    hug: [
      ['I have five minutes. This was on the list. I added it.', 'Em có năm phút. Cái này có trong danh sách. Em tự thêm vào.'],
      ["I'm not looking at the clock. Notice that.", 'Em không nhìn đồng hồ đâu. Anh để ý chưa.'],
    ],
    cheek: ["That's not in my planner. ...Okay, it is now.", 'Cái này đâu có trong sổ. ...Thôi, giờ có rồi.'],
    kiss: ["I cancelled my four o'clock for this. Tell nobody.", 'Em hủy cuộc họp bốn giờ vì chuyện này. Đừng nói ai.'],
    hands: ["Walk with me. It's not on the schedule. That's the point.", 'Đi với em. Chuyện này không có trong lịch. Chính vì vậy.'],
    lean: ["Just a minute. My head's full of lists.", 'Một phút thôi. Đầu em toàn danh sách.'],
    lift: ['Put me down this second! ...Fine. Add it to the list.', 'Thả em xuống ngay! ...Thôi được. Ghi vào danh sách đi.'],
    five: ["Deadline met. Good work. Don't let it go to your head.", 'Xong đúng hạn. Làm tốt lắm. Đừng tự đắc.'],
    apart: ["I work late so I don't have to go home. Don't ask why.", 'Em làm tới khuya để khỏi phải về nhà. Đừng hỏi vì sao.'],
    filing: ['I made a plan for everything but this. I hate you for that.', 'Chuyện gì em cũng có kế hoạch, trừ chuyện này. Em ghét anh vì điều đó.'],
    quarrel: ['Don\'t. I wrote down every word you said. Every one.', 'Đừng. Em ghi lại từng lời anh nói rồi. Từng lời một.'],
    cold: ['I have seven pages of notes on why I am furious. Back off.', 'Em có bảy trang ghi chú về lý do em đang điên lên. Lùi ra.'],
    cool: ['I put you on the red page. Work out what that means.', 'Em ghi anh vào trang đỏ rồi. Anh tự hiểu nghĩa là gì đi.'],
    distance: ["Not today. Don't make me say it twice.", 'Hôm nay thì không. Đừng bắt em nói hai lần.'],
  }),
  // Kim: the doctor, five cups of green tea, "doctor's orders", "drink your water", anger kept level
  clinic: own('clinic', {
    hug: [
      ["Doctor's orders: ten seconds. Don't argue.", 'Y lệnh của bác sĩ: mười giây. Đừng cãi.'],
      ["Mm. Did you drink enough water today? Don't lie to me.", 'Ừm. Hôm nay anh uống đủ nước chưa? Đừng nói dối em.'],
    ],
    cheek: ["There. That's your prescription for today.", 'Đây. Toa thuốc hôm nay của anh.'],
    kiss: ["I turned off the lights. We're closed. Come here.", 'Em tắt đèn rồi. Phòng khám đóng cửa. Lại đây.'],
    hands: ["Your pulse is fast. I won't say why.", 'Mạch anh nhanh quá. Em sẽ không nói vì sao đâu.'],
    lean: ["Ten minute break. Doctor's orders. Don't talk.", 'Nghỉ mười phút. Y lệnh. Đừng nói gì.'],
    lift: ["Put me down! I've been on my feet since six. ...Actually, stay like this.", 'Thả em xuống! Em đứng từ sáu giờ rồi. ...Mà thôi, cứ vậy đi.'],
    five: ["Good result. I'll put that in your file.", 'Kết quả tốt. Em sẽ ghi vào hồ sơ của anh.'],
    apart: ["I'm sleeping at the clinic. Don't come looking for me.", 'Em ngủ lại phòng khám. Đừng đi tìm em.'],
    filing: ["I've made my diagnosis. It's over. Don't touch me.", 'Em chẩn đoán xong rồi. Hết rồi. Đừng chạm vào em.'],
    quarrel: ["Hands off. I'm not your patient and I'm not fine.", 'Bỏ tay ra. Em không phải bệnh nhân của anh và em không ổn đâu.'],
    cold: ["I'm angry, and I'm tired. Both. Back off.", 'Em đang giận, mà còn mệt nữa. Cả hai. Lùi ra.'],
    cool: ['When did you last ask how my day was? Think hard.', 'Lần cuối anh hỏi ngày của em ra sao là khi nào? Nghĩ kỹ đi.'],
    distance: ["Give me space. That's not a request. It's an order.", 'Cho em khoảng trống. Đó không phải lời xin. Đó là mệnh lệnh.'],
  }),
  // Lily: Pip, the bench after the rain, knitting with Grace, sorry for everything, "people don't usually stay"
  park: own('park', {
    hug: [
      ['Oh... okay. Yes. Just stay a little.', 'Ơ... được. Vâng. Chỉ là... ở lại một chút.'],
      ["Pip's jealous. See? He's staring right at you.", 'Pip ghen kìa. Thấy chưa? Nó đang nhìn anh chằm chằm.'],
    ],
    cheek: ['Sorry, that was quick. Was it okay?', 'Xin lỗi, nhanh quá. Có sao không?'],
    kiss: ["You stayed. You keep staying. I'm still getting used to it.", 'Anh vẫn ở lại. Anh cứ ở lại hoài. Em vẫn đang tập quen.'],
    hands: ["My hands are cold. Grace says it's the knitting. Sorry.", 'Tay em lạnh. Bà Grace bảo tại đan len. Xin lỗi.'],
    lean: ["The bench was wet the first time too. I didn't mind then either.", 'Hôm đó ghế cũng ướt. Lúc đó em cũng chẳng thấy phiền.'],
    lift: ["Oh! Pip, look! ...Don't drop me, okay? I'm trusting you.", 'Ôi! Pip, nhìn kìa! ...Đừng làm rơi em nhé? Em tin anh đó.'],
    five: ['Oh! I did it! ...Thank you for believing I could.', 'Ôi! Em làm được rồi! ...Cảm ơn anh vì đã tin em làm được.'],
    apart: ['Pip keeps looking at the door. So do I. ...Please stay out.', 'Pip cứ nhìn ra cửa. Em cũng thế. ...Làm ơn đừng vào.'],
    filing: ['I knew people never stay. I just wanted to be wrong.', 'Em biết người ta chẳng ở lại. Em chỉ mong mình sai thôi.'],
    quarrel: ["Please don't. If you touch me, I'll say it's okay. And it's not.", 'Làm ơn đừng. Anh chạm vào là em sẽ nói không sao mất. Mà không phải vậy.'],
    cold: ["I'm not good at being angry. I'm doing it anyway. Don't.", 'Em không giỏi giận. Nhưng em đang giận đấy. Đừng.'],
    cool: ["I told you people don't stay. I didn't think you'd just drift.", 'Em đã nói người ta chẳng ở lại. Em không nghĩ anh cũng dần xa như vậy.'],
    distance: ['I need to sit with Pip. Alone. It hurts too much.', 'Em cần ngồi với Pip một mình. Đau quá.'],
  }),
  // Zoe: everything is a scene (third act, don't cut away, take, wrap), popcorn, row F seat nine
  cinema: own('cinema', {
    hug: [
      ['Okay, this is the part where the camera pulls back.', 'Rồi, đây là đoạn máy quay lùi ra xa.'],
      ["Hold it. Don't cut away. ...Okay, now you can.", 'Giữ nguyên. Đừng cắt cảnh. ...Rồi, giờ thì cắt được.'],
    ],
    cheek: ["That's just the trailer. The full scene comes later.", 'Đó chỉ là trailer thôi. Cảnh đầy đủ để sau.'],
    kiss: ['No popcorn this time. Just you. Cue the music.', 'Lần này không có bắp rang. Chỉ có anh. Nhạc nổi lên đi.'],
    hands: ["Hold my hand like it's the last reel. Don't let it end.", 'Nắm tay em như cuộn phim cuối. Đừng để nó hết.'],
    lean: ["I'm on a break between takes. Stay in frame.", 'Em đang nghỉ giữa hai cảnh quay. Ở lại trong khung hình nhé.'],
    lift: ['Wait, this is in every movie! ...I always wanted to be in this one.', 'Khoan, cảnh này phim nào cũng có! ...Em luôn muốn được ở trong cảnh này.'],
    five: ["That's a wrap! Print it. We're keeping that take.", 'Xong cảnh! Giữ lại. Cú quay đó dùng được.'],
    apart: ['The hall is empty. Same as before you. I hate that.', 'Sảnh vắng tanh. Y như trước khi có anh. Em ghét điều đó.'],
    filing: ["This is the third act nobody wants to watch. Please leave.", 'Đây là hồi ba mà không ai muốn xem. Làm ơn đi đi.'],
    quarrel: ["Don't cut away from me. I'm still in this scene, and I'm angry.", 'Đừng cắt cảnh khỏi em. Em vẫn đang ở trong cảnh này, và em đang giận.'],
    cold: ["I don't have a line for this. Just... don't.", 'Em không có thoại cho chuyện này. Chỉ là... đừng.'],
    cool: ['You used to stay for the credits. Now you leave in the second act.', 'Anh từng ở lại xem hết phần chữ chạy. Giờ anh bỏ đi từ giữa phim.'],
    distance: ['Fade to black. I need the lights off for a few days.', 'Tối dần đi. Em cần tắt đèn vài ngày.'],
  }),
  // Leo, the square: the fountain, he knows everybody, Tuesday board games, milk tea, sunflowers, says it straight
  square: own('square', {
    hug: [
      ["Come here. I've been watching that fountain all day, waiting for you.", 'Lại đây. Anh nhìn đài phun nước cả ngày chỉ để chờ em.'],
      ['Everybody saw that. Everybody. Good.', 'Ai cũng thấy hết rồi. Ai cũng thấy. Tốt.'],
    ],
    cheek: ["I know everyone in this square. You're my favourite.", 'Anh quen hết người trong quảng trường này. Em là người anh thích nhất.'],
    kiss: ["Don't look at the fountain. Look at me.", 'Đừng nhìn đài phun nước. Nhìn anh đây.'],
    hands: ["Tuesday board games, you and me. I'm not letting go, not even for the dice.", 'Tối thứ Ba chơi cờ, em với anh. Anh không buông, kể cả để tung xúc xắc.'],
    lean: ['Sunflowers lean toward the sun. I get it now.', 'Hoa hướng dương nghiêng về phía mặt trời. Giờ thì anh hiểu rồi.'],
    lift: ["Whoa! The whole square's watching. Good. Don't drop me.", 'Ối! Cả quảng trường đang nhìn kìa. Tốt. Đừng làm rơi anh.'],
    five: ["Yes! Milk tea's on me. Nothing spicy, I know.", 'Yes! Trà sữa anh mời. Không cay, anh nhớ rồi.'],
    apart: ["I still wave across the square. I just can't come closer.", 'Anh vẫn vẫy chào em từ bên kia quảng trường. Chỉ là anh không lại gần được.'],
    filing: ["The papers are in. I'm sad and I'm angry. Both. Please don't.", 'Giấy tờ nộp rồi. Anh buồn và anh giận. Cả hai. Làm ơn đừng.'],
    quarrel: ["No. You hurt me, and I'm saying it out loud. We talk first.", 'Không. Em làm anh đau, và anh nói thẳng ra. Mình nói chuyện trước đã.'],
    cold: ["I'm angry. Not quiet angry. Loud angry. Give me an hour.", 'Anh đang giận. Không phải giận im lặng. Giận ầm ĩ. Cho anh một tiếng.'],
    cool: ["The whole square knows we haven't talked in days. Even the pigeons.", 'Cả quảng trường biết mình mấy hôm không nói chuyện. Cả bồ câu cũng biết.'],
    distance: ["I'm not leaving town. I'm just not letting you close today.", 'Anh không bỏ đi đâu. Chỉ là hôm nay anh chưa để em lại gần.'],
  }),
  // Ben, the shop: a joke for everything, prices and discount tags, his dad's shop, free chocolate; when it hurts the jokes run dry
  shop: own('shop', {
    hug: [
      ['A hug? Sure. Free sample. Limited time only.', 'Ôm à? Được. Dùng thử miễn phí. Chỉ trong thời gian có hạn.'],
      ["I'm out of jokes. But look, I'm hugging you. Best joke yet.", 'Anh hết chuyện đùa rồi. Nhưng nhìn kìa, anh đang ôm em. Chuyện đùa hay nhất.'],
    ],
    cheek: ["Chocolate, free. Kiss, also free. Don't tell Dad.", 'Sô-cô-la thì miễn phí. Nụ hôn cũng miễn phí. Đừng nói với bố anh.'],
    kiss: ["Closing time. You're my last customer. And my favourite.", 'Giờ đóng cửa rồi. Em là khách cuối ngày. Và là khách anh thích nhất.'],
    hands: ["I'm marking this down: one hand, priceless.", 'Anh ghi giá đây: một bàn tay, vô giá.'],
    lean: ["Careful, I'm a shelf. A very tired shelf.", 'Cẩn thận, anh là cái kệ đấy. Một cái kệ rất mệt.'],
    lift: ["Whoa! Careful! I'm fragile. Like the eggs. Don't drop me.", 'Ối! Cẩn thận! Anh dễ vỡ lắm. Như mấy quả trứng. Đừng làm rơi.'],
    five: ['Deal of the day! Five stars. Would high five again.', 'Thương vụ trong ngày! Năm sao. Anh sẽ đập tay lần nữa.'],
    apart: ["I hung the back soon sign. I don't know if it's true.", 'Anh treo bảng sắp mở lại. Anh không biết có đúng không.'],
    filing: ["I'm out of jokes. Completely. That's what you did.", 'Anh hết chuyện đùa rồi. Hết sạch. Em làm anh ra thế này.'],
    quarrel: ['No jokes. No discount. You hurt me and you know it.', 'Không đùa. Không giảm giá. Em làm anh đau và em biết rõ.'],
    cold: ["I'm not laughing. I really am not. Don't touch me.", 'Anh không cười nổi. Thật đấy. Đừng chạm vào anh.'],
    cool: ["You come in, you buy nothing, you leave. I'm not that kind of shop.", 'Em vào, chẳng mua gì, rồi đi. Anh đâu phải cái tiệm kiểu đó.'],
    distance: ['Closed. The sign says closed. Read the sign.', 'Đóng cửa rồi. Bảng ghi đóng cửa. Đọc bảng đi.'],
  }),
  // Sam, the station: Chip, the last bus at ten fifteen, the umbrella, milk tea at the end of the shift, few words
  station: own('station', {
    hug: [
      ['Okay. ...Chip, give us a second.', 'Được. ...Chip, cho bọn anh một chút.'],
      ["You're warm. Better than the waiting room heater.", 'Em ấm quá. Hơn cả máy sưởi phòng chờ.'],
    ],
    cheek: ['That is for the last bus. You came anyway.', 'Cái này vì chuyến xe cuối. Em vẫn đến.'],
    kiss: ["Ten fifteen's gone. I didn't even look up.", 'Mười giờ mười lăm đi rồi. Anh còn chẳng ngẩng lên.'],
    hands: ["Walk where the lights are. I'll hold on.", 'Đi chỗ nào có đèn. Anh nắm tay em.'],
    lean: ['Chip does this too. Best way to wait.', 'Chip cũng làm vậy. Cách chờ xe tốt nhất.'],
    lift: ["Whoa. Okay. Chip's judging me.", 'Ối. Được rồi. Chip đang chê anh kìa.'],
    five: ["Good. ...Milk tea? It's on me.", 'Tốt. ...Trà sữa nhé? Anh mời.'],
    apart: ["I left the umbrella by the door. Take it. Don't come in.", 'Anh để chiếc ô ở cửa. Cầm đi. Đừng vào.'],
    filing: ["The papers are in. I couldn't even say it on the phone. Don't.", 'Giấy tờ nộp rồi. Anh còn chẳng nói nổi qua điện thoại. Đừng.'],
    quarrel: ["I'm not good at talking. Right now I'm good at staying away.", 'Anh không giỏi nói chuyện. Giờ anh chỉ giỏi tránh xa.'],
    cold: ["I'm mad. I'm quiet because I'm mad. Don't.", 'Anh đang giận. Anh im vì đang giận. Đừng.'],
    cool: ["I texted. You didn't text back. I noticed.", 'Anh nhắn rồi. Em không nhắn lại. Anh có để ý.'],
    distance: ['I need some room. Chip needs it too.', 'Anh cần chút khoảng trống. Chip cũng cần.'],
  }),
  // Tom, the notice board: pins, the notebook, six o'clock bread, bad at speeches, loses lists, afraid of being left
  board: own('board', {
    hug: [
      ['Um, yes. I mean, yes. Please.', 'Ờ, được. Ý anh là được. Làm ơn.'],
      ['Hold on, let me put the pins down. ...Okay.', 'Khoan, để anh đặt mấy cái ghim xuống. ...Rồi.'],
    ],
    cheek: ["Sorry, was that on the list? ...I'm adding it.", 'Xin lỗi, cái đó có trong danh sách không? ...Anh ghi vào.'],
    kiss: ["I'm terrible at speeches. So I'll just do this.", 'Anh dở khoản diễn thuyết lắm. Nên anh làm thế này thôi.'],
    hands: ["I brought the six o'clock bread. You can have half. And my hand.", 'Anh mang bánh mì buổi sáu giờ. Em lấy nửa ổ. Và cả tay anh nữa.'],
    lean: ["I won't lose this one. I wrote it down. In my head.", 'Cái này anh sẽ không quên. Anh ghi rồi. Trong đầu.'],
    lift: ['Wait! My notebook! ...Okay. Okay. This is better than notes.', 'Khoan! Cuốn sổ của anh! ...Được. Được rồi. Cái này hay hơn ghi chú.'],
    five: ['Yes! We pinned it! ...Sorry, that was a very loud yes.', 'Yes! Mình ghim xong rồi! ...Xin lỗi, anh la to quá.'],
    apart: ["I'm staying late at the board. Don't wait for me.", 'Anh ở lại muộn bên bảng tin. Đừng đợi anh.'],
    filing: ["I lost my list. I can't lose you too. ...Too late, I guess.", 'Anh làm mất danh sách rồi. Anh không muốn mất cả em. ...Có vẻ muộn rồi.'],
    quarrel: ["No. You can't just... no. Not today.", 'Không. Em không thể cứ... không. Hôm nay thì không.'],
    cold: ["I rewrote what I wanted to say six times. It's still angry.", 'Anh viết lại điều muốn nói sáu lần rồi. Lần nào cũng giận.'],
    cool: ["You're never at the board anymore. I keep looking for you.", 'Em chẳng còn đến bảng tin nữa. Anh cứ tìm em hoài.'],
    distance: ["Please don't. Not for a few days. I'm asking you.", 'Làm ơn đừng. Vài ngày nữa thôi. Anh xin em.'],
  }),
  // Daniel, the school: very English, tea with honey, the novel in longhand, the library corner, the Thursday club
  school: own('school', {
    hug: [
      ["Well. That's rather lovely. Come here.", 'Chà. Thật dễ chịu. Lại đây.'],
      ['Mind the teacup. ...Never mind. Leave it.', 'Cẩn thận tách trà. ...Thôi kệ. Để đó.'],
    ],
    cheek: ["That is going straight into chapter one of the next book.", 'Cái này sẽ vào thẳng chương một của cuốn sau.'],
    kiss: ["Twelve years of writing, and I've never found the right word for this.", 'Mười hai năm viết, anh chưa tìm ra chữ nào đúng cho chuyện này.'],
    hands: ["In the library corner, no one will see. ...Hold on a moment longer.", 'Trong góc thư viện chẳng ai thấy đâu. ...Giữ thêm chút nữa.'],
    lean: ["Dreadfully comfortable. Don't tell the Thursday club.", 'Thoải mái đến lạ. Đừng nói với câu lạc bộ thứ Năm.'],
    lift: ['Good heavens! Put me down! ...Not yet.', 'Trời đất! Thả anh xuống! ...Khoan đã.'],
    five: ['Splendid! Tea is on me. With honey, naturally.', 'Tuyệt! Trà anh mời. Có mật ong, tất nhiên.'],
    apart: ['The detective goes quiet. So do I. Please close the door.', 'Viên thám tử im lặng. Anh cũng vậy. Làm ơn đóng cửa lại.'],
    filing: ["I'm quite all right. I'm not, of course. Please go.", 'Anh hoàn toàn ổn. Tất nhiên là không. Làm ơn đi đi.'],
    quarrel: ["I'm being perfectly polite. That's how you know I'm furious.", 'Anh đang rất lịch sự. Nhờ vậy em biết anh giận đến mức nào.'],
    cold: ['I shall be civil. I shall not be touched. Not today.', 'Anh sẽ giữ phép lịch sự. Nhưng đừng chạm vào anh. Hôm nay thì không.'],
    cool: ["I made two cups of tea. Again. You weren't there. Again.", 'Anh pha hai tách trà. Lại nữa. Em không ở đó. Lại nữa.'],
    distance: ["I'd rather you didn't. My hands are shaking. Look.", 'Anh mong em đừng. Tay anh đang run. Em xem.'],
  }),

  // ── Westbay (they come to the town as Saturday guests and as spouses down for the day: the wheel reaches them there)
  // Rico, the taxi driver: never stops talking, Auntie Rosa, the pins on the map, the phone that rings at four
  rico: own('rico', {
    hug: [
      ['Partner! ...Wait, let me turn the radio off. Okay. Now.', 'Bạn đời ơi! ...Khoan, để anh tắt đài đã. Rồi. Giờ thì được.'],
      ["I talk nonstop, I know. But this? This I do in silence.", 'Anh nói không ngừng, anh biết. Nhưng chuyện này anh làm trong im lặng.'],
    ],
    cheek: ['Gold pin. That one gets a gold pin.', 'Ghim vàng. Cái này đáng một cái ghim vàng.'],
    kiss: ['Let it ring. Let the phone ring. It can wait.', 'Để chuông reo. Điện thoại cứ để reo. Chờ được.'],
    hands: ["Walk with me. I've driven everywhere, and this is the best route.", 'Đi với anh. Anh lái khắp nơi rồi, và đây là tuyến đẹp nhất.'],
    lean: ['Five minutes, no talking. I promised. ...Five and a half.', 'Năm phút, không nói gì. Anh hứa. ...Năm phút rưỡi.'],
    lift: ['Whoa! Careful! The whole night shift is in my back.', 'Ối! Cẩn thận! Cả ca đêm nằm trên lưng anh đấy.'],
    five: ['Fare paid! Best ride of the day!', 'Trả tiền xe rồi! Chuyến hay nhất hôm nay!'],
    apart: ['Auntie Rosa asked about you. I said nothing. That is new.', 'Dì Rosa hỏi về em. Anh không nói gì. Lạ chưa.'],
    filing: ["I don't have a story for this. I always have a story.", 'Anh không có chuyện nào để kể về cái này. Anh lúc nào cũng có chuyện.'],
    quarrel: ["I never run out of words. Look at that. I've got none for this. Don't.", 'Anh chưa bao giờ hết lời. Vậy mà giờ anh chẳng còn lời nào. Đừng.'],
    cold: ["My phone's off. First time ever. That's how angry I am.", 'Điện thoại anh tắt rồi. Lần đầu trong đời. Anh giận đến vậy đó.'],
    cool: ["I drive twelve hours. You don't even ask where I've been.", 'Anh lái mười hai tiếng. Em còn chẳng hỏi anh đã đi đâu.'],
    distance: ["Don't come to the office. Don't ring. I need quiet.", 'Đừng đến văn phòng. Đừng gọi. Anh cần yên tĩnh.'],
  }),
  // Jonah, the busker: the guitar, the hat, the step outside, songs for everything, the rain song's second verse
  jonah: own('jonah', {
    hug: [
      ["Hold on, let me put the guitar down. First time my hands are free.", 'Khoan, để anh đặt đàn xuống. Lần đầu tay anh rảnh.'],
      ["This is a good chord. I don't know its name yet.", 'Đây là một hợp âm hay. Anh chưa biết tên nó.'],
    ],
    cheek: ["That one is the first line of a new song.", 'Cái đó là câu đầu của một bài hát mới.'],
    kiss: ['No song. Not this time. Just you.', 'Không hát. Lần này thì không. Chỉ có em.'],
    hands: ["I'll play with one hand. You hold the other.", 'Anh sẽ đàn bằng một tay. Em nắm tay còn lại.'],
    lean: ["Hum something. I'll find the harmony.", 'Em ngân nga gì đi. Anh sẽ tìm giọng hòa.'],
    lift: ['Careful! The hat! Everything I own is in the hat.', 'Cẩn thận! Cái mũ! Tất cả những gì anh có nằm trong cái mũ.'],
    five: ["Three happy songs in a row! That's a record.", 'Ba bài vui liền nhau! Kỷ lục luôn.'],
    apart: ["The step outside is cold. I sit there with the guitar. Don't join me.", 'Bậc thềm ngoài lạnh lắm. Anh ngồi đó với cây đàn. Em đừng ra.'],
    filing: ["I kept the second verse for next time. There's no next time. Please don't.", 'Anh để dành đoạn hai cho lần sau. Không còn lần sau nữa rồi. Làm ơn đừng.'],
    quarrel: ["I can't write a song about this. I'm too angry to find the words.", 'Anh không viết nổi bài hát nào về chuyện này. Anh giận đến mức chẳng tìm ra lời.'],
    cold: ["Don't touch me. I snapped a string today. Guess why.", 'Đừng chạm vào anh. Hôm nay anh đứt dây đàn. Đoán xem vì sao.'],
    cool: ['You used to listen to every song. Now you just wait for it to end.', 'Em từng nghe hết mọi bài. Giờ em chỉ chờ nó kết thúc.'],
    distance: ["I'm playing alone tonight. I need the quiet notes.", 'Tối nay anh chơi một mình. Anh cần mấy nốt trầm lặng.'],
  }),
  // Kit, the radio technician: "copy that", dead air, the tape archive in lettered boxes, sea stories, Mei's dumplings
  kit: own('kit', {
    hug: [
      ['Copy that. Hug received. Over.', 'Nghe rõ. Đã nhận một cái ôm. Hết.'],
      ["Ten seconds. Don't talk. Best thing on my tape all year.", 'Mười giây. Đừng nói gì. Điều hay nhất trên cuộn băng của anh cả năm.'],
    ],
    cheek: ['That goes in the archive. Box C. C for cheek.', 'Cái này vào kho lưu trữ. Hộp C. C là má.'],
    kiss: ['Clean line. Nothing between us. Not even static.', 'Đường truyền sạch. Giữa mình không có gì cả. Kể cả tiếng nhiễu.'],
    hands: ['Your hand is warmer than the studio. And the kettle.', 'Tay em ấm hơn cả phòng thu. Và cả ấm nước.'],
    lean: ['Turn me down a bit. I am tired. Just stay on.', 'Vặn nhỏ anh xuống chút. Anh mệt. Cứ ở đây là được.'],
    lift: ["Whoa! Steady! I can't hold a signal like this.", 'Ối! Vững nào! Anh không giữ được sóng thế này đâu.'],
    five: ['Signal is strong! Best broadcast of the week.', 'Sóng mạnh lắm! Buổi phát hay nhất tuần.'],
    apart: ["I taped it all. Every word. I can't play it back right now.", 'Anh thu lại hết. Từng lời. Giờ anh chưa nghe lại nổi.'],
    filing: ["Box P. For papers. I never wanted to make that box.", 'Hộp P. Giấy tờ. Anh chưa bao giờ muốn làm hộp đó.'],
    quarrel: ["Nothing. That's what you're getting. Dead air. On purpose.", 'Không gì cả. Đó là thứ em nhận được. Im lặng hoàn toàn. Cố ý.'],
    cold: ["Line's down. I'm not picking up. Not today.", 'Đường dây hỏng rồi. Anh không nghe máy. Hôm nay thì không.'],
    cool: ['We used to share a kettle. Now I make tea for one.', 'Hồi trước mình chung một ấm nước. Giờ anh pha trà cho một người.'],
    distance: ["I'm on air. Not you. Not now. Stay out of the booth.", 'Anh đang lên sóng. Không phải em. Không phải lúc này. Đừng vào phòng thu.'],
  }),
  // Marcus, the radio presenter: all words on air, a nervous kettle off it, the old jumper, the lanterns, tongue twisters
  marcus: own('marcus', {
    hug: [
      ['Off the microphone I sound like a nervous kettle. Hug first.', 'Khi không có micro, anh nghe như ấm nước lo lắng. Ôm trước đã.'],
      ["I talk for a living. Right now I've got nothing to say. A good nothing.", 'Anh nói chuyện để kiếm sống. Giờ anh chẳng có gì để nói. Cái chẳng có gì này thật tốt.'],
    ],
    cheek: ['Red lorry, yellow lorry. ...I lost the words. Your fault.', 'Xe tải đỏ, xe tải vàng. ...Anh quên mất lời. Lỗi của em.'],
    kiss: ["Kit, don't switch it on. This one's just ours.", 'Kit, đừng bật lên. Cái này chỉ của mình thôi.'],
    hands: ['Come on. I know a quiet bench by the lanterns.', 'Đi nào. Anh biết một chiếc ghế yên tĩnh cạnh mấy cái lồng đèn.'],
    lean: ["You like the quiet me. Okay. This is the quiet me.", 'Em thích anh lúc yên lặng. Được. Đây là anh lúc yên lặng.'],
    lift: ['Wait, the jumper! It is old! ...Do not let go!', 'Khoan, cái áo len! Nó cũ lắm! ...Đừng buông!'],
    five: ['Good evening, Westbay! ...Sorry. Wrong audience. Yes, high five.', 'Chào buổi tối, Westbay! ...Xin lỗi. Nhầm khán giả. Ừ, đập tay.'],
    apart: ["I sit at the mic and play songs for no one. Please don't ask.", 'Anh ngồi trước micro và phát nhạc cho chẳng ai. Đừng hỏi.'],
    filing: ["On air I say everything's fine. It isn't. That's the truth.", 'Trên sóng anh nói mọi thứ đều ổn. Không phải đâu. Thật đấy.'],
    quarrel: ["Mic's off. And I'm still too angry to say it.", 'Tắt micro rồi. Mà anh vẫn giận đến mức chẳng nói được.'],
    cold: ["Talking is my job, and I've got nothing. Don't touch me.", 'Nói chuyện là nghề của anh vậy mà anh chẳng còn lời nào. Đừng chạm vào anh.'],
    cool: ["You never come to the show now. The front row is empty.", 'Em chẳng còn đến xem chương trình. Hàng ghế đầu trống trơn.'],
    distance: ["Line three is closed. Don't call. I mean it.", 'Đường dây số ba đóng rồi. Đừng gọi. Anh nói thật.'],
  }),
  // Tess, the coffee cart: sunny, every cent, on time, Pete is the first customer, the shop, her mum's nine moves
  tess: own('tess', {
    hug: [
      ["Oh, you. Hold on, I'm counting the float. ...Fine, it can wait.", 'Ôi, anh đây. Khoan, em đang đếm tiền lẻ. ...Thôi, để sau cũng được.'],
      ["That's better than my best day's takings.", 'Cái này còn hơn cả doanh thu ngày tốt nhất của em.'],
    ],
    cheek: ["Free coffee for you. Every morning. Ask Pete, it's policy.", 'Cà phê miễn phí cho anh. Mỗi sáng. Hỏi Pete đi, đó là quy định.'],
    kiss: ["I'm on time for this one. Five past six. Every day.", 'Cái này em đúng giờ. Sáu giờ năm phút. Ngày nào cũng vậy.'],
    hands: ["I'll lock up the cart. Then I'm all yours. Hand first.", 'Để em khóa xe cà phê. Rồi em là của anh. Tay trước.'],
    lean: ['Long day. Just a minute. The cart is closed.', 'Một ngày dài. Chỉ một phút thôi. Xe cà phê đóng cửa rồi.'],
    lift: ['Careful! The till! ...Okay, the till can look after itself.', 'Cẩn thận! Két tiền! ...Thôi, két tiền tự lo được.'],
    five: ['Great numbers today! Sunny and in the black.', 'Hôm nay doanh thu đẹp! Trời nắng và có lãi.'],
    apart: ["The cart's mine. The shop's mine. You... aren't, not now.", 'Xe cà phê của em. Cửa hàng của em. Còn anh... lúc này thì không.'],
    filing: ['I pay my bills on time. I just paid this one. Don\'t.', 'Em trả mọi hóa đơn đúng hạn. Em vừa trả hóa đơn này xong. Đừng.'],
    quarrel: ["I know every cent. I know what you did. Don't touch me.", 'Em biết từng xu. Em biết anh đã làm gì. Đừng chạm vào em.'],
    cold: ["My smile's shut today. Cart's closed. Sign's up.", 'Hôm nay em không cười được. Xe đóng cửa rồi. Bảng treo lên rồi.'],
    cool: ["I used to be your first stop. Now I'm last. Count that.", 'Em từng là điểm dừng đầu tiên của anh. Giờ là cuối cùng. Anh tự đếm đi.'],
    distance: ["Not today. I mean it. Even the sun can't fix this.", 'Hôm nay thì không. Em nói thật. Cả mặt trời cũng không sửa được chuyện này.'],
  }),
  // Claire, the editor: dry, pencils and notes, Harbour Press, page ninety, the three umbrellas
  claire: own('claire', {
    hug: [
      ["Mm. I'd call it a good first draft. Come closer.", 'Ừm. Em bảo đây là bản nháp đầu khá tốt. Lại gần hơn.'],
      ['No notes. Not one. Remarkable.', 'Không góp ý gì cả. Một chữ cũng không. Lạ thật.'],
    ],
    cheek: ['Consider that a footnote. The main text comes later.', 'Coi như chú thích cuối trang. Phần chính văn để sau.'],
    kiss: ["I'd say it needs no editing. ...Maybe a second read.", 'Em bảo là không cần chỉnh sửa. ...Có lẽ đọc lại lần hai.'],
    hands: ["Hold my hand like a manuscript. Carefully. And don't lose me.", 'Nắm tay em như một bản thảo. Cẩn thận. Và đừng làm mất.'],
    lean: ["Quiet. I'm reading you. It's a very good page.", 'Im nào. Em đang đọc anh. Một trang rất hay.'],
    lift: ["Put me down this instant! ...I'll mark that as a draw.", 'Thả em xuống ngay! ...Em coi như hòa.'],
    five: ['Published! Well. Almost. Well done.', 'Xuất bản rồi! À, gần như vậy. Làm tốt lắm.'],
    apart: ["I've put your notes in a box. It's taped shut. Leave it.", 'Em xếp những ghi chú của anh vào thùng. Dán kín rồi. Để yên đó.'],
    filing: ["The final draft is in. You can't edit it now.", 'Bản cuối đã nộp. Giờ anh không sửa được nữa.'],
    quarrel: ["Don't. I keep rereading what you said. It's worse each time.", 'Đừng. Em cứ đọc lại những gì anh nói. Lần nào cũng tệ hơn.'],
    cold: ["I'm choosing my words carefully. Pencil first. All red.", 'Em đang chọn từng chữ. Bằng bút chì trước. Toàn mực đỏ.'],
    cool: ['You never ask about the book now. You used to read page ninety.', 'Giờ anh chẳng hỏi gì về cuốn sách. Anh từng đọc đến trang chín mươi.'],
    distance: ['No. I need a cooling-off chapter. Closed door.', 'Không. Em cần một chương để nguội lại. Cửa đóng.'],
  }),
  // Priya, operations: brisk, crisp, lists and calendars, never finishes a coffee, drops the office voice for the learner
  priya: own('priya', {
    hug: [
      ["Right. Two minutes. I've moved my meeting.", 'Rồi. Hai phút. Em dời cuộc họp rồi.'],
      ["This isn't on the agenda. I'm keeping it.", 'Cái này không có trong chương trình họp. Em giữ lại.'],
    ],
    cheek: ["I never finish my coffee. I'd finish this.", 'Em chưa bao giờ uống hết cà phê. Nhưng cái này em sẽ làm cho hết.'],
    kiss: ["Phone's off. For once. Don't tell Hana.", 'Điện thoại tắt rồi. Lần đầu đấy. Đừng nói Hana.'],
    hands: ['Walk slowly. I always rush. Help me not to.', 'Đi chậm thôi. Em lúc nào cũng vội. Giúp em đừng vội.'],
    lean: ["I'm dropping the office voice. Just for now. Stay.", 'Em bỏ giọng công sở. Chỉ lúc này thôi. Ở lại nhé.'],
    lift: ["Put me down! I have a six o'clock! ...Five more seconds.", 'Thả em xuống! Em có cuộc hẹn sáu giờ! ...Thêm năm giây nữa.'],
    five: ["Target hit. Excellent. I'm putting that in the report.", 'Đạt chỉ tiêu. Tuyệt. Em sẽ ghi vào báo cáo.'],
    apart: ["I'm still at my desk. I'd rather be here than there.", 'Em vẫn ở bàn làm việc. Em thà ở đây còn hơn ở đó.'],
    filing: ["Everything's on schedule. Except me. Please don't.", 'Mọi thứ đều đúng lịch. Trừ em. Làm ơn đừng.'],
    quarrel: ["I can do the calm voice. I'm not using it. Stay back.", 'Em dùng được giọng bình tĩnh. Nhưng em không dùng. Lùi ra.'],
    cold: ["Not today. I've drafted four emails to you. Deleted them all.", 'Hôm nay thì không. Em soạn bốn email gửi anh. Xóa hết rồi.'],
    cool: ["I keep a space for you every week. You never come.", 'Tuần nào em cũng để trống một khoảng cho anh. Anh chẳng bao giờ đến.'],
    distance: ['Out of office. Do not disturb. That is the whole message.', 'Em vắng mặt. Xin đừng làm phiền. Đó là toàn bộ lời nhắn.'],
  }),
  // Amira, the spice seller: saffron and cardamom, weighs everything, long stories, her mum's handful
  amira: own('amira', {
    hug: [
      ['Come here. You smell like my cardamom shelf.', 'Lại đây. Anh thơm mùi kệ bạch đậu khấu của em.'],
      ["Mum says a hug is a handful. Not a pinch.", 'Mẹ em hay nói: ôm phải đầy một nắm, đừng chỉ một nhúm.'],
    ],
    cheek: ["That's one pinch of saffron. Don't tell anyone how I priced it.", 'Đó là một nhúm nghệ tây. Đừng nói ai em định giá thế nào.'],
    kiss: ['Fourteen grams of sweetness. Maybe fifteen.', 'Mười bốn gam ngọt ngào. Có khi mười lăm.'],
    hands: ["Walk with me through the market. Don't let go. It's crowded.", 'Đi cùng em qua chợ. Đừng buông. Đông lắm.'],
    lean: ["A long story, and I'm tired of telling it. Let me just rest.", 'Một câu chuyện dài, và em mệt kể rồi. Cho em tựa một lúc.'],
    lift: ['Careful with the jars! ...Okay, a little more.', 'Cẩn thận mấy cái lọ! ...Thôi, thêm chút nữa đi.'],
    five: ['Sold! Every last jar. Good day.', 'Bán hết! Từng lọ một. Ngày tốt lành.'],
    apart: ["Mum phoned. I couldn't tell her. Please go.", 'Mẹ gọi. Em không dám kể. Làm ơn đi đi.'],
    filing: ["I weighed every spice for years. I can't weigh this. Please don't.", 'Em cân từng loại gia vị bao năm. Em không cân nổi chuyện này. Làm ơn đừng.'],
    quarrel: ["I'll say it in order, slowly: you hurt me. Don't touch me.", 'Em sẽ nói theo thứ tự, thật chậm: anh làm em đau. Đừng chạm vào em.'],
    cold: ["I tell long stories. This one I won't. Not today.", 'Em hay kể chuyện dài. Chuyện này em không kể. Hôm nay thì không.'],
    cool: ["I weigh everything exactly. You've been light lately. Very light.", 'Em cân mọi thứ rất chuẩn. Dạo này anh nhẹ tênh. Nhẹ lắm.'],
    distance: ['The stall is closed. So am I. Come back later.', 'Quầy hàng đóng rồi. Em cũng vậy. Lúc khác quay lại.'],
  }),
};

/**
 * Which of the shared lines (./townAffection) a TOWN partner no longer says: the ones that partner has no clip for. A
 * shared line not listed here has that partner's clip and stays in their rotation, behind their own lines. Written out
 * (not read from the manifest while playing); affectionLines.test.ts checks it against public/audio/manifest.json: every
 * kept line has the clip, every dropped one has none. The stepping-back lines were made late (2026-12-16) and none has a
 * clip for anybody, so every partner's own six replace them; Sarah's two last kisses were never made.
 */
const SHARED_DECLINES = ['aff-no-apart-1', 'aff-no-filing-1', 'aff-no-quarrel-1', 'aff-no-quarrel-2', 'aff-no-cold-1', 'aff-no-cold-2', 'aff-no-cool-1', 'aff-no-cool-2', 'aff-no-distance-1', 'aff-no-distance-2'] as const;

export const AFFECTION_SHARED_DROPPED: Readonly<Record<string, readonly string[]>> = {
  cafe: SHARED_DECLINES,
  friend: SHARED_DECLINES,
  office: ['aff-kiss-3', 'aff-kiss-4', ...SHARED_DECLINES],
  clinic: SHARED_DECLINES,
  park: SHARED_DECLINES,
  cinema: SHARED_DECLINES,
  square: SHARED_DECLINES,
  shop: SHARED_DECLINES,
  station: SHARED_DECLINES,
  board: SHARED_DECLINES,
  school: SHARED_DECLINES,
};

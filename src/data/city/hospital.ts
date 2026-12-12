// A tumble in Westbay and the visit to its hospital (core/town/accident.ts; docs/town.md §28 "A tumble and the
// hospital"). A scrape, a sprain, a bump, a small cut, a black eye from a street fight (owner, 2026-12-12); nothing
// worse, no blood named, and everybody kind about it. Four crash variants, so it never repeats word for word, and the fight:
//   - `street`: the beat on the street, a passer-by (nobody met; the browser's voice, like the scanner: no clip);
//   - `scene`: at the hospital's emergency desk, Dr Osei looks at it and says what to do, then Nell from the pharmacy
//     explains the medicine the way her shift does (how much, how often, when: data/city/shifts/pharmacy.ts). Their
//     voices are their own (core/town/cityVoices.ts; the lines are in the clip inventory's city-scenes group).
// The questions are on the advice: how long, how many times, when to come back. Key numbers and times are said once
// plainly; the learner has to catch them.

import type { CityScene } from '../../core/town/cityTypes';

export interface StreetLine {
  text: string;
  vi: string;
}

export interface HospitalVisit {
  /** The variant: `hurt-<id>` is the day's note (core/town/accident.ts). */
  id: 'wrist' | 'knee' | 'head' | 'hand' | 'fight';
  /** The passer-by's two lines on the street, and whether a man or a woman says them. */
  street: { gender: 'male' | 'female'; lines: readonly [StreetLine, StreetLine] };
  scene: CityScene;
}

const SCENE = 'Phòng cấp cứu của bệnh viện Westbay. Bác sĩ Osei đợi bạn; Nell ở quầy thuốc ngay bên cạnh.';

export const HOSPITAL_VISITS: readonly HospitalVisit[] = [
  {
    id: 'wrist',
    street: {
      gender: 'female',
      lines: [
        { text: "Whoa! Are you all right? Don't get up too fast.", vi: 'Ối! Bạn có sao không? Đừng đứng dậy vội.' },
        { text: "That wrist looks sore. The hospital's just up the avenue.", vi: 'Cổ tay trông đau đấy. Bệnh viện ngay trên đại lộ kia.' },
      ],
    },
    scene: {
      id: 'cy-hospital-wrist',
      kind: 'chat',
      at: 'osei',
      n: 1,
      title: 'Cổ tay bong gân',
      scene: SCENE,
      level: 2,
      lines: [
        { who: 'osei', text: 'So, a little tumble in the street? Let me see that wrist.', vi: 'Vậy là ngã một cú ngoài đường hả? Cho tôi xem cổ tay nào.' },
        { who: 'you', text: 'I put my hand out when I fell.', vi: 'Lúc ngã tôi chống tay xuống.' },
        { who: 'osei', text: 'Everybody does. Make a fist for me. Good.', vi: 'Ai cũng thế. Nắm tay lại cho tôi xem. Tốt.' },
        { who: 'osei', text: "Nothing's broken. It's a sprain, that's all.", vi: 'Không gãy gì cả. Chỉ là bong gân thôi.' },
        { who: 'osei', text: 'Keep it in this bandage for three days. No riding till then.', vi: 'Băng cổ tay thế này ba ngày. Từ giờ tới đó không lái xe.' },
        { who: 'you', text: 'Three days? Not even a short ride?', vi: 'Ba ngày á? Chạy một đoạn ngắn cũng không được?' },
        { who: 'osei', text: 'Not even a short one. Ice it twice a day for ten minutes.', vi: 'Đoạn ngắn cũng không. Chườm đá hai lần mỗi ngày, mỗi lần mười phút.' },
        { who: 'osei', text: 'If your fingers go numb or cold, come straight back.', vi: 'Nếu các ngón tay tê hay lạnh đi thì quay lại ngay.' },
        { who: 'nell', text: "Here's your bag from the pharmacy. These are for the pain.", vi: 'Túi thuốc của bạn đây. Mấy viên này để giảm đau.' },
        { who: 'nell', text: 'One tablet, three times a day, with food.', vi: 'Một viên, ba lần mỗi ngày, uống cùng bữa ăn.' },
        { who: 'nell', text: 'Never more than three in a day, and stop after five days.', vi: 'Không bao giờ quá ba viên một ngày, và uống năm ngày thì thôi.' },
        { who: 'nell', text: 'Get well soon. And go easy on those hills.', vi: 'Mau khỏe nhé. Lên xuống mấy con dốc đó thì đi chậm thôi.' },
      ],
      questions: [
        { q: 'Bác sĩ Osei dặn băng cổ tay trong bao lâu?', options: ['Ba ngày', 'Một tuần', 'Hai ngày'], answer: 0 },
        { q: 'Nell dặn uống thuốc giảm đau thế nào?', options: ['Hai viên, hai lần mỗi ngày', 'Một viên, ba lần mỗi ngày, cùng bữa ăn', 'Một viên mỗi tối trước khi ngủ'], answer: 1 },
        { q: 'Khi nào phải quay lại bệnh viện ngay?', options: ['Khi cổ tay còn hơi sưng', 'Khi các ngón tay tê hoặc lạnh', 'Khi đã hết thuốc giảm đau'], answer: 1 },
      ],
    },
  },
  {
    id: 'knee',
    street: {
      gender: 'male',
      lines: [
        { text: 'Ouch, that looked painful! Is your knee okay?', vi: 'Ui, trông đau quá! Đầu gối bạn có sao không?' },
        { text: "It's all scraped. Get it cleaned up at the hospital.", vi: 'Trầy hết cả rồi. Lên bệnh viện rửa vết thương đi.' },
      ],
    },
    scene: {
      id: 'cy-hospital-knee',
      kind: 'chat',
      at: 'osei',
      n: 2,
      title: 'Đầu gối trầy xước',
      scene: 'Phòng cấp cứu của bệnh viện Westbay. Y tá vừa lau sạch đầu gối cho bạn; bác sĩ Osei bước vào.',
      level: 2,
      lines: [
        { who: 'osei', text: "Hello again. A scraped knee, they tell me. Let's have a look.", vi: 'Lại gặp nhau rồi. Nghe nói bạn trầy đầu gối. Để tôi xem nào.' },
        { who: 'you', text: 'I slid along the road. It stings a lot.', vi: 'Tôi trượt dài trên mặt đường. Rát lắm.' },
        { who: 'osei', text: "It would. The nurse has cleaned it nicely. No stitches needed.", vi: 'Rát là phải. Y tá rửa sạch rồi đấy. Không cần khâu.' },
        { who: 'osei', text: 'Change the dressing every morning, and keep it dry.', vi: 'Thay băng mỗi buổi sáng, và giữ cho khô.' },
        { who: 'osei', text: 'You can walk on it, but no running for a week.', vi: 'Đi bộ thì được, nhưng một tuần không được chạy.' },
        { who: 'you', text: 'A whole week? What about swimming?', vi: 'Cả một tuần á? Thế còn bơi thì sao?' },
        { who: 'osei', text: "No swimming till it's healed. Come back if it turns red and hot.", vi: 'Lành hẳn rồi mới được bơi. Nếu chỗ đó đỏ và nóng lên thì quay lại.' },
        { who: 'nell', text: 'Cream for the knee. A thin layer, twice a day.', vi: 'Kem bôi đầu gối đây. Một lớp mỏng, hai lần mỗi ngày.' },
        { who: 'nell', text: 'Morning and night, after you change the dressing.', vi: 'Sáng và tối, sau khi thay băng.' },
        { who: 'nell', text: "And plasters. The big ones. You'll need them.", vi: 'Thêm băng dán nữa. Loại to. Bạn sẽ cần đấy.' },
      ],
      questions: [
        { q: 'Bác sĩ Osei dặn thay băng khi nào?', options: ['Mỗi buổi tối', 'Mỗi buổi sáng', 'Hai ngày một lần'], answer: 1 },
        { q: 'Bao lâu thì chưa được chạy?', options: ['Ba ngày', 'Hai tuần', 'Một tuần'], answer: 2 },
        { q: 'Nell dặn bôi kem thế nào?', options: ['Một lớp mỏng, hai lần mỗi ngày', 'Một lớp dày, mỗi buổi tối', 'Chỉ bôi khi thấy rát'], answer: 0 },
      ],
    },
  },
  {
    id: 'head',
    street: {
      gender: 'female',
      lines: [
        { text: 'Hey, you bumped your head! Sit down for a second.', vi: 'Này, bạn va đầu rồi! Ngồi xuống một chút đã.' },
        { text: 'Get it checked at the hospital, just to be safe.', vi: 'Lên bệnh viện kiểm tra đi, cho chắc ăn.' },
      ],
    },
    scene: {
      id: 'cy-hospital-head',
      kind: 'chat',
      at: 'osei',
      n: 3,
      title: 'Cú va nhẹ vào đầu',
      scene: 'Phòng cấp cứu của bệnh viện Westbay, đèn sáng trắng. Bác sĩ Osei cầm một cây đèn pin nhỏ.',
      level: 2,
      lines: [
        { who: 'osei', text: 'You bumped your head? Look at my finger. Follow it. Good.', vi: 'Bạn va đầu à? Nhìn ngón tay tôi. Nhìn theo nó. Tốt.' },
        { who: 'you', text: 'It was only a bump. I had my helmet on.', vi: 'Chỉ va nhẹ thôi. Tôi có đội mũ bảo hiểm.' },
        { who: 'osei', text: 'Good thing too. Do you feel sick? Any trouble seeing?', vi: 'May đấy. Bạn có buồn nôn không? Nhìn có bị mờ không?' },
        { who: 'you', text: 'No, just a bit of a headache.', vi: 'Không ạ, chỉ hơi nhức đầu.' },
        { who: 'osei', text: "Then it's mild. But somebody should stay with you tonight.", vi: 'Vậy là nhẹ thôi. Nhưng tối nay nên có người ở cùng bạn.' },
        { who: 'osei', text: 'Rest for the next twenty-four hours. No screens, no riding.', vi: 'Nghỉ ngơi trong hai mươi bốn tiếng tới. Không màn hình, không lái xe.' },
        { who: 'osei', text: "If you're sick, or you feel very sleepy, come straight back.", vi: 'Nếu bạn nôn, hoặc thấy buồn ngủ ríu mắt, thì quay lại ngay.' },
        { who: 'nell', text: 'For the headache. Two tablets every six hours, if you need them.', vi: 'Thuốc nhức đầu đây. Hai viên, cách sáu tiếng một lần, nếu cần.' },
        { who: 'nell', text: 'Not on an empty stomach. Have a slice of toast first.', vi: 'Đừng uống lúc bụng đói. Ăn một lát bánh mì nướng trước đã.' },
        { who: 'nell', text: "And plenty of water. Sip it, don't gulp it.", vi: 'Và uống nhiều nước. Nhấp từng ngụm, đừng tu ừng ực.' },
      ],
      questions: [
        { q: 'Bác sĩ Osei dặn nghỉ ngơi trong bao lâu?', options: ['Mười hai tiếng', 'Hai mươi bốn tiếng', 'Ba ngày'], answer: 1 },
        { q: 'Nell dặn uống thuốc nhức đầu thế nào?', options: ['Hai viên, cách sáu tiếng, khi cần', 'Một viên vào mỗi buổi sáng', 'Hai viên, ba lần mỗi ngày'], answer: 0 },
        { q: 'Khi nào phải quay lại bệnh viện ngay?', options: ['Khi vẫn còn hơi nhức đầu', 'Khi tối nay không có ai ở cùng', 'Khi buồn nôn hoặc rất buồn ngủ'], answer: 2 },
      ],
    },
  },
  {
    id: 'hand',
    street: {
      gender: 'male',
      lines: [
        { text: 'Oh no, your hand! Here, hold this tissue on it.', vi: 'Ôi trời, tay bạn kìa! Đây, lấy khăn giấy này đè lên.' },
        { text: "That cut wants a doctor. The hospital isn't far.", vi: 'Vết cắt đó phải để bác sĩ xem. Bệnh viện không xa đâu.' },
      ],
    },
    scene: {
      id: 'cy-hospital-hand',
      kind: 'chat',
      at: 'osei',
      n: 4,
      title: 'Vết cắt trên tay',
      scene: 'Phòng cấp cứu của bệnh viện Westbay. Bạn ngồi trên giường bệnh, tay quấn khăn giấy.',
      level: 2,
      lines: [
        { who: 'osei', text: "Let me see that hand. Ah, a cut. It isn't deep, though.", vi: 'Cho tôi xem bàn tay nào. À, một vết cắt. Nhưng không sâu.' },
        { who: 'you', text: 'I caught it on something sharp when I fell.', vi: 'Lúc ngã tôi quẹt phải cái gì sắc.' },
        { who: 'osei', text: 'Streets are full of sharp edges. Had a tetanus jab lately?', vi: 'Ngoài đường đầy cạnh sắc. Gần đây bạn có tiêm phòng uốn ván không?' },
        { who: 'you', text: 'I think so. About five years ago.', vi: 'Chắc là có. Khoảng năm năm trước.' },
        { who: 'osei', text: "Then you're fine. Three little stitches, and we're done.", vi: 'Vậy thì ổn. Ba mũi khâu nhỏ là xong.' },
        { who: 'osei', text: 'Keep it dry for five days. Then come back to have them out.', vi: 'Giữ khô trong năm ngày. Rồi quay lại để chúng tôi cắt chỉ.' },
        { who: 'osei', text: 'If it gets red, hot or swollen, come back sooner.', vi: 'Nếu chỗ đó đỏ, nóng hay sưng lên thì quay lại sớm hơn.' },
        { who: 'nell', text: 'Antibiotic cream. Just a little, once a day, before bed.', vi: 'Kem kháng sinh đây. Bôi một chút thôi, mỗi ngày một lần, trước khi ngủ.' },
        { who: 'nell', text: "And a glove for the shower. You'll thank me later.", vi: 'Thêm một chiếc găng để đi tắm. Sau này bạn sẽ cảm ơn tôi.' },
        { who: 'nell', text: 'Five days, remember. Not four. Five.', vi: 'Năm ngày, nhớ nhé. Không phải bốn. Năm.' },
      ],
      questions: [
        { q: 'Bác sĩ Osei khâu mấy mũi?', options: ['Ba mũi', 'Năm mũi', 'Hai mũi'], answer: 0 },
        { q: 'Giữ khô vết khâu bao lâu rồi quay lại cắt chỉ?', options: ['Bốn ngày', 'Năm ngày', 'Mười ngày'], answer: 1 },
        { q: 'Nell dặn bôi kem kháng sinh khi nào?', options: ['Hai lần mỗi ngày, sáng và tối', 'Sau mỗi lần đi tắm xong', 'Mỗi ngày một lần, trước khi ngủ'], answer: 2 },
      ],
    },
  },
  {
    // a street fight lost (features/town/streets/fight.ts; owner, 2026-12-12: "đấm nhau tới mức đi bệnh viện luôn")
    id: 'fight',
    street: {
      gender: 'male',
      lines: [
        { text: 'Whoa, that was some punch! Can you stand up?', vi: 'Trời, cú đấm ghê thật! Bạn đứng dậy được không?' },
        { text: "Your eye's swelling up. Get it looked at, mate.", vi: 'Mắt bạn sưng lên rồi kìa. Đi khám đi, ông bạn.' },
      ],
    },
    scene: {
      id: 'cy-hospital-fight',
      kind: 'chat',
      at: 'osei',
      n: 5,
      title: 'Một con mắt bầm',
      scene: 'Phòng cấp cứu của bệnh viện Westbay. Bạn ngồi trên giường bệnh, một bên mắt sưng húp.',
      level: 2,
      lines: [
        { who: 'osei', text: 'A fight in the street? Let me have a look at that eye.', vi: 'Đánh nhau ngoài đường à? Cho tôi xem con mắt nào.' },
        { who: 'you', text: 'A driver got out of his car. I was in the road.', vi: 'Một ông tài xế xuống xe. Tôi chỉ đứng giữa đường thôi.' },
        { who: 'osei', text: 'Well, that will do it. Can you see my hand? How many fingers?', vi: 'Thế là đủ chuyện rồi. Bạn thấy tay tôi không? Mấy ngón?' },
        { who: 'you', text: 'Three. It just hurts when I blink.', vi: 'Ba. Chỉ đau khi tôi chớp mắt.' },
        { who: 'osei', text: "Good. It's a black eye, nothing broken. Your ribs are only bruised.", vi: 'Tốt. Chỉ bầm mắt, không gãy gì. Xương sườn cũng chỉ bị bầm thôi.' },
        { who: 'osei', text: 'Hold something cold on it, twenty minutes every two hours, today.', vi: 'Hôm nay chườm lạnh lên đó, hai mươi phút, cứ hai tiếng một lần.' },
        { who: 'osei', text: 'If your sight goes blurry, or you see double, come straight back.', vi: 'Nếu nhìn bị mờ, hoặc thấy hai hình, thì quay lại ngay.' },
        { who: 'nell', text: 'For the pain. Two tablets, every four to six hours.', vi: 'Thuốc giảm đau đây. Hai viên, cứ bốn đến sáu tiếng một lần.' },
        { who: 'nell', text: 'No more than eight in a day. And take them with water.', vi: 'Không quá tám viên một ngày. Và uống với nước.' },
        { who: 'nell', text: 'And next time, maybe just step out of the road.', vi: 'Còn lần sau thì chắc cứ tránh ra khỏi lòng đường là được.' },
      ],
      questions: [
        { q: 'Bác sĩ Osei dặn chườm lạnh thế nào?', options: ['Mười phút, mỗi tiếng một lần', 'Hai mươi phút, cứ hai tiếng một lần', 'Một lần trước khi ngủ'], answer: 1 },
        { q: 'Một ngày được uống tối đa mấy viên giảm đau?', options: ['Bốn viên', 'Sáu viên', 'Tám viên'], answer: 2 },
        { q: 'Khi nào phải quay lại bệnh viện ngay?', options: ['Khi nhìn mờ hay thấy hai hình', 'Khi mắt còn hơi sưng', 'Khi xương sườn còn đau'], answer: 0 },
      ],
    },
  },
];

export const HOSPITAL_SCENES: readonly CityScene[] = HOSPITAL_VISITS.map((v) => v.scene);
/** The crash variants, one a day in turn (core/town/accident.ts variantFor); a lost fight is always FIGHT_VARIANT. */
export const FIGHT_VARIANT = 'fight';
export const HOSPITAL_VARIANTS: readonly string[] = HOSPITAL_VISITS.map((v) => v.id).filter((id) => id !== FIGHT_VARIANT);

export const hospitalVisit = (id: string): HospitalVisit | undefined => HOSPITAL_VISITS.find((v) => v.id === id);

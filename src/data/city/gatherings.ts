// Westbay's shared city events ("sự kiện chung", docs/westbay-web.md §5): nights when several people of the city are in
// one place, talk to each other and not only to the learner, and remember it afterwards. Each is a short story of two
// chapters (cityTypes CitySeason `gathering`), both in the city, heard back to back (`free`), shown only once a beat of
// the main story is behind the learner (`afterJobs`, city.ts seasonsOpen) and from then on until heard.
//
// - `storm`, after Act I (job-hearing): the night ferry stuck off the pier in a storm with Theo on board; Nora and Amira
//   wait in Gus's hut, and Rico's four cars light the pier with their headlights.
// - `onair`, after Act II (job-warehouse): Bay FM's first night as the listeners' station; Claire reads the names of
//   everyone who chipped in, Jonah plays half a song on the harbour stage, and Tom rings line three.
// - `gatehouse`, after Act III (job-live): the firm's party at the old gatehouse (Mrs Okafor's first ride in Rico's
//   taxi), then Tess's news at her cart the morning after.
//
// What is remembered: a line with `if` / `unless` (cityTypes CityLine, city.ts linesLived) reads the main story's
// flags ('job-live:end-best', 'job-live:tess-paid', 'job-tess:promised-tess') and the events heard before
// ('heard:cs-storm-2'); the jobs read these events back with Cond `{ heard }` (jobDoc.ts). Whoever the learner courts or
// married speaks to them differently (`withPartner`, `married`: city.ts outingFor). No question rests on such a line.
import type { CitySeason } from '../../core/town/cityTypes';

export const CITY_GATHERINGS: readonly CitySeason[] = [
  {
    id: 'storm',
    title: 'Đêm bão ở bến cảng',
    blurb: 'Bão lớn, chuyến phà đêm mắc kẹt ngoài cầu tàu, Theo đang ở trên phà. Cả bến cảng thức chờ.',
    needs: [],
    free: true,
    gathering: true,
    afterJobs: ['job-hearing'],
    chapters: [
      {
        id: 'cs-storm-1',
        kind: 'chapter',
        at: 'gus',
        n: 1,
        title: 'Phà chưa về',
        scene: 'Chòi gác của Gus, gần mười giờ đêm, mưa quất ngang. Radio rè rè giọng thuyền trưởng Odile. Nora vừa tới, Amira đi cùng.',
        level: 2,
        lines: [
          { who: 'gus', text: 'Come in, quick, before the wind takes the door.', vi: 'Vào nhanh đi, kẻo gió giật mất cánh cửa.' },
          { who: 'you', text: 'Gus, is the ferry back yet?', vi: 'Bác Gus, phà về chưa ạ?' },
          { who: 'gus', text: "Not yet. Odile's on the radio. Listen.", vi: 'Chưa. Odile đang gọi qua radio. Nghe này.' },
          { who: 'odile', text: "Harbour, this is the ferry. Engine two is coughing. We're holding off the pier.", vi: 'Bến cảng, phà đây. Máy số hai đang khục khặc. Chúng tôi neo ngoài cầu tàu.' },
          { who: 'nora', text: "Theo's down there with that engine. He said he'd be home by nine.", vi: 'Theo đang ở dưới đó với cái máy. Anh ấy bảo chín giờ là về tới nhà.' },
          { who: 'amira', text: 'He will be, Nora. Late, but he will be.', vi: 'Anh ấy sẽ về mà, Nora. Trễ thôi, nhưng sẽ về.' },
          { who: 'you', text: "Nora, where's Maya tonight?", vi: 'Chị Nora, tối nay bé Maya đâu ạ?' },
          { who: 'nora', text: "Asleep at Poppy's. Amira wouldn't let me walk down here alone.", vi: 'Ngủ ở nhà Poppy rồi. Amira không cho tôi đi xuống đây một mình.' },
          { who: 'amira', text: 'She sat by me at school when I had no English.', vi: 'Hồi đi học, lúc tôi chưa biết tiếng Anh, cô ấy ngồi cạnh tôi.' },
          {
            who: 'amira',
            text: 'Hold the torch for me, would you? My hands are shaking.',
            vi: 'Cầm giúp tôi cái đèn pin được không? Tay tôi run quá.',
            withPartner: [
              { partner: 'amira', text: "Hold the torch for me, love. You're the only calm one here.", vi: 'Cầm giúp em cái đèn pin, anh yêu. Ở đây chỉ có anh là bình tĩnh.' },
              { partner: 'amira', married: true, text: 'Hold the torch, husband. Nora needs both of my hands.', vi: 'Cầm đèn pin đi, ông xã. Nora cần cả hai tay của em.' },
            ],
          },
          { who: 'gus', text: 'Odile, how long till you can come in?', vi: 'Odile, bao lâu nữa chị vào được?' },
          { who: 'odile', text: "Forty minutes, Gus. Not fourteen. Tell Nora he's fine.", vi: 'Bốn mươi phút, Gus. Không phải mười bốn. Nói với Nora là anh ấy ổn.' },
          { who: 'you', text: 'Forty minutes in this wind?', vi: 'Bốn mươi phút trong cơn gió này à?' },
          { who: 'gus', text: "The pier lights are out too. She won't see where to land.", vi: 'Đèn cầu tàu cũng tắt rồi. Chị ấy sẽ không thấy chỗ cập.' },
          { who: 'nora', text: 'Then somebody has to light the pier. Gus, ring Rico.', vi: 'Vậy phải có người thắp sáng cầu tàu. Gus, gọi Rico đi.' },
          { who: 'gus', text: "Ringing him now. He's got four cars and four pairs of headlights.", vi: 'Đang gọi đây. Cậu ấy có bốn chiếc xe, bốn cặp đèn pha.' },
        ],
        questions: [
          { q: 'Vì sao phà chưa vào được cầu tàu?', options: ['Máy số hai trục trặc', 'Hết dầu giữa vịnh', 'Thuyền trưởng đi lạc'], answer: 0 },
          { q: 'Odile nói bao lâu nữa phà mới vào được?', options: ['Mười bốn phút', 'Bốn mươi phút', 'Bốn tiếng'], answer: 1 },
          { q: 'Nora muốn Gus gọi Rico để làm gì?', options: ['Chở cô ấy về nhà ngay', 'Soi đèn xe ra cầu tàu', 'Đi đón bé Maya về'], answer: 1 },
        ],
      },
      {
        id: 'cs-storm-2',
        kind: 'chapter',
        at: 'rico',
        n: 2,
        title: 'Bốn cặp đèn pha',
        scene: 'Cầu tàu tối om. Bốn chiếc xe của hãng đậu thành hàng, đèn pha chiếu ra mặt nước. Rico cầm bộ đàm; Tess lái xe hai.',
        level: 2,
        lines: [
          {
            who: 'rico',
            text: 'Partner, you made it. Stand by car one and hold this radio.',
            vi: 'Cộng sự tới rồi. Đứng cạnh xe một, cầm cái bộ đàm này.',
            withPartner: [
              { partner: 'rico', text: 'You came out in this? Stand by me. Hold the radio.', vi: 'Em ra đây giữa trời này à? Đứng cạnh anh. Cầm bộ đàm đi.' },
              { partner: 'rico', married: true, text: 'My wife, on a pier, in a storm. Hold the radio, love.', vi: 'Vợ anh, trên cầu tàu, giữa cơn bão. Cầm bộ đàm đi em.' },
            ],
          },
          { who: 'you', text: "Where's Tess? Is car two coming?", vi: 'Tess đâu? Xe hai có tới không?' },
          {
            who: 'tess',
            text: "Car two here. Lights on full. Don't make me back up again.",
            vi: 'Xe hai đây. Đèn bật hết cỡ. Đừng bắt tôi lùi xe lần nữa.',
            withPartner: [
              { partner: 'tess', text: 'Car two here. You came out in this? Stay where I can see you.', vi: 'Xe hai đây. Anh ra đây giữa trời này à? Đứng chỗ em nhìn thấy.' },
              { partner: 'tess', married: true, text: "Husband! Stay where I can see you. I've got the torch.", vi: 'Ông xã! Đứng chỗ em nhìn thấy nhé. Em cầm đèn pin đây.' },
            ],
          },
          { who: 'rico', text: "Tess, your eight hundred paid for this office. I won't forget it.", vi: 'Tess, tám trăm của cô đã trả cho cái văn phòng này. Tôi không quên đâu.' },
          { who: 'tess', text: "Your partner promised it back. I'm holding you both to it.", vi: 'Cộng sự của anh đã hứa trả lại. Tôi bắt cả hai người phải giữ lời đấy.', if: 'job-tess:promised-tess' },
          { who: 'tess', text: "Nobody's promised me anything yet. I'm still counting.", vi: 'Chưa ai hứa gì với tôi cả. Tôi vẫn đang đếm.', unless: 'job-tess:promised-tess' },
          { who: 'theo', text: 'Engine running. Coming in. Tell Nora.', vi: 'Máy chạy rồi. Đang vào. Báo Nora giúp.' },
          { who: 'you', text: "Theo says he's coming in!", vi: 'Anh Theo bảo đang vào rồi!' },
          { who: 'rico', text: 'All cars, lights on the water. Car four, move left. Left, I said!', vi: 'Mọi xe, chiếu đèn xuống nước. Xe bốn, nhích sang trái. Trái, tôi bảo!' },
          { who: 'gus', text: "I can see her lights. Green on the right. She's lined up.", vi: 'Tôi thấy đèn phà rồi. Xanh bên phải. Phà vào đúng hướng rồi.' },
          { who: 'tess', text: 'Thirty-eight minutes. Odile said forty. Show-off.', vi: 'Ba mươi tám phút. Odile bảo bốn mươi. Khoe tài.' },
          { who: 'you', text: "And Nora's running down the pier.", vi: 'Kìa chị Nora đang chạy xuống cầu tàu.' },
          { who: 'gus', text: "Theo's first off. He's waving a spanner, not his hand.", vi: 'Theo xuống đầu tiên. Cậu ấy vẫy cái cờ lê chứ không phải vẫy tay.' },
          { who: 'rico', text: 'Four cars, one pier, one storm. Best advert we never paid for.', vi: 'Bốn xe, một cầu tàu, một cơn bão. Quảng cáo hay nhất mà mình không tốn đồng nào.' },
          {
            who: 'tess',
            text: 'Next storm, you hold the torch. My hands are frozen.',
            vi: 'Bão sau, bạn cầm đèn pin nhé. Tay tôi đông cứng rồi.',
            withPartner: [
              { partner: 'tess', text: 'Next storm, you stand by car two. And you hold the torch.', vi: 'Bão sau, anh đứng cạnh xe hai. Và anh cầm đèn pin.' },
              { partner: 'tess', married: true, text: 'Next storm, husband, you hold the torch. Every time.', vi: 'Bão sau, ông xã cầm đèn pin. Lần nào cũng vậy.' },
            ],
          },
        ],
        questions: [
          { q: 'Tám trăm đô của Tess đã dùng vào việc gì?', options: ['Sửa lại xe số hai', 'Trả tiền văn phòng hãng', 'Mua đèn cho cầu tàu'], answer: 1 },
          { q: 'Phà cập bến sau bao lâu?', options: ['Bốn mươi phút', 'Ba mươi tám phút', 'Mười tám phút'], answer: 1 },
          { q: 'Theo vẫy gì khi xuống phà?', options: ['Bàn tay', 'Cái cờ lê', 'Chiếc đèn pin'], answer: 1 },
        ],
      },
    ],
  },
  {
    id: 'onair',
    title: 'Đêm Bay FM về tay thính giả',
    blurb: 'Bay FM giờ là của thính giả. Đêm đầu tiên, phòng thu và sân khấu ở bến cảng cùng lên sóng.',
    needs: [],
    free: true,
    gathering: true,
    afterJobs: ['job-warehouse'],
    chapters: [
      {
        id: 'cs-onair-1',
        kind: 'chapter',
        at: 'kit',
        n: 1,
        title: 'Danh sách thính giả',
        scene: 'Phòng thu Bay FM, nửa tiếng trước giờ lên sóng. Claire ôm tới một xấp giấy: tên những người đã góp tiền mua lại đài.',
        level: 2,
        lines: [
          { who: 'kit', text: 'Thirty minutes to air. Mind the cables, they bite.', vi: 'Ba mươi phút nữa lên sóng. Coi chừng dây cáp, nó cắn đấy.' },
          { who: 'you', text: "Kit, what's Claire carrying?", vi: 'Kit, chị Claire đang ôm cái gì vậy?' },
          { who: 'claire', text: 'Two thousand one hundred names. Every listener who put money in.', vi: 'Hai nghìn một trăm cái tên. Mọi thính giả đã góp tiền.' },
          { who: 'marcus', text: "Claire, you're reading them on air. You never get a name wrong.", vi: 'Claire, chị đọc chúng trên sóng nhé. Chị chưa đọc sai tên ai bao giờ.' },
          { who: 'claire', text: "I edit books, Marcus. I don't read them out to a city.", vi: 'Tôi biên tập sách, Marcus. Tôi không đọc cho cả thành phố nghe.' },
          { who: 'kit', text: "She read Daniel's whole book in one night. She can read a list.", vi: 'Chị ấy đọc hết cuốn sách của Daniel trong một đêm. Đọc một danh sách thì có gì.' },
          { who: 'you', text: 'How long will two thousand names take?', vi: 'Đọc hai nghìn cái tên mất bao lâu?' },
          { who: 'claire', text: "Three hours, if Marcus doesn't talk between them.", vi: 'Ba tiếng, nếu Marcus không chen lời vào giữa.' },
          {
            who: 'marcus',
            text: "Me? I'll be as quiet as the library.",
            vi: 'Tôi á? Tôi sẽ im như thư viện.',
            withPartner: [
              { partner: 'marcus', text: "Quiet? For you, I'll try. Sit where I can see you.", vi: 'Im lặng á? Vì em, anh sẽ thử. Ngồi chỗ anh nhìn thấy nhé.' },
              { partner: 'marcus', married: true, text: "My wife's watching. I'll be the quietest man on air.", vi: 'Vợ anh đang nhìn. Anh sẽ là người im nhất trên sóng.' },
            ],
          },
          {
            who: 'kit',
            text: "Your name's on page nine, you know. Between Hal and Hana.",
            vi: 'Tên bạn nằm ở trang chín đấy. Giữa Hal và Hana.',
            withPartner: [
              { partner: 'kit', text: "Your name's on page nine. I checked it twice.", vi: 'Tên em nằm ở trang chín. Anh kiểm tra hai lần rồi.' },
              { partner: 'kit', married: true, text: "Your name's on page nine. Right next to mine.", vi: 'Tên em nằm ở trang chín. Ngay cạnh tên anh.' },
            ],
          },
          { who: 'you', text: 'Page nine? I only gave ten dollars.', vi: 'Trang chín á? Tôi có góp mười đô thôi.' },
          {
            who: 'claire',
            text: 'Ten dollars is a name. Names are what we read tonight.',
            vi: 'Mười đô là một cái tên. Tối nay mình đọc tên.',
            withPartner: [
              { partner: 'claire', text: "Ten dollars is a name. And yours I'll read slowly.", vi: 'Mười đô là một cái tên. Còn tên anh, em sẽ đọc thật chậm.' },
              { partner: 'claire', married: true, text: "I'll read yours last, so the whole city remembers it.", vi: 'Em sẽ đọc tên anh sau cùng, để cả thành phố nhớ.' },
            ],
          },
          // the learner's Priya came along (her route: data/city/romance/priya.ts; Claire knows her from the walks book)
          { who: 'priya', text: 'All three phones are off. Hana gave me the evening, in pen.', vi: 'Cả ba cái điện thoại đều tắt. Hana cho em nghỉ tối nay, ghi bằng bút mực.', if: 'partner:priya', unless: 'married:priya' },
          { who: 'priya', text: "Three phones off. My husband's on page nine, and I'm staying to hear it.", vi: 'Ba điện thoại tắt hết. Tên chồng em ở trang chín, em ở lại nghe cho bằng được.', if: 'married:priya' },
          { who: 'claire', text: 'Priya, you read the Meridian names. Nobody says them faster.', vi: 'Priya, cô đọc giùm mấy cái tên bên công ty cô nhé. Không ai đọc nhanh bằng cô.', if: 'partner:priya' },
          { who: 'marcus', text: 'And a word for Rico. His four cars lit the pier in the storm.', vi: 'Và một lời cho Rico. Bốn chiếc xe của cậu ấy đã soi sáng cầu tàu hôm bão.', if: 'heard:cs-storm-2' },
          { who: 'marcus', text: 'Kit, the stage at the harbour. Is Jonah there yet?', vi: 'Kit, sân khấu ở bến cảng. Jonah tới chưa?' },
          { who: 'kit', text: "Gianna's feeding him. He'll play when he's had seconds.", vi: 'Gianna đang cho anh ấy ăn. Ăn thêm bát nữa anh ấy mới chơi.' },
          { who: 'marcus', text: 'Then we start with the names. Lines are open, Westbay.', vi: 'Vậy mình bắt đầu bằng danh sách tên. Các đường dây đã mở, Westbay.' },
        ],
        questions: [
          { q: 'Claire mang tới bao nhiêu cái tên?', options: ['Hai nghìn một trăm', 'Hai trăm mười', 'Một nghìn hai trăm'], answer: 0 },
          { q: 'Tên của bạn nằm ở trang mấy?', options: ['Trang năm', 'Trang chín', 'Trang mười'], answer: 1 },
          { q: 'Khi nào Jonah mới chơi nhạc?', options: ['Khi Marcus đọc xong tên', 'Khi ăn thêm một bát', 'Khi trời tạnh mưa'], answer: 1 },
        ],
      },
      {
        id: 'cs-onair-2',
        kind: 'chapter',
        at: 'marcus',
        n: 2,
        title: 'Nửa bài hát',
        scene: 'Sân khấu ở bến cảng, gần nửa đêm. Gianna bưng mì ra tận nơi. Jonah ôm đàn; Marcus đang lên sóng, Kit ở phòng thu.',
        level: 2,
        lines: [
          {
            who: 'marcus',
            text: "Westbay, we're live from the harbour. Two thousand names, not one wrong.",
            vi: 'Westbay ơi, chúng tôi đang phát trực tiếp từ bến cảng. Hai nghìn cái tên, không sai một tên.',
            withPartner: [
              { partner: 'marcus', married: true, text: "Westbay, my wife's in the front row. Two thousand names, not one wrong.", vi: 'Westbay ơi, vợ tôi ngồi hàng đầu. Hai nghìn cái tên, không sai một tên.' },
            ],
          },
          { who: 'gianna', text: "Marcus, eat. A man can't talk on air hungry.", vi: 'Marcus, ăn đi. Đói thì nói trên sóng sao được.' },
          { who: 'you', text: 'Jonah, are you playing tonight?', vi: 'Anh Jonah, tối nay anh có chơi không?' },
          {
            who: 'jonah',
            text: "One song. Not the unfinished one. That one's not ready.",
            vi: 'Một bài thôi. Không phải bài còn dang dở. Bài đó chưa xong.',
            withPartner: [
              { partner: 'jonah', text: 'One song, for you. Not the unfinished one, though.', vi: 'Một bài, cho em. Nhưng không phải bài còn dang dở đâu.' },
              { partner: 'jonah', married: true, text: "One song. My wife's heard all the rest at breakfast.", vi: 'Một bài thôi. Vợ tôi nghe hết mấy bài kia lúc ăn sáng rồi.' },
            ],
          },
          { who: 'gianna', text: "Eight years I've heard that song through my window. Half a song.", vi: 'Tám năm nay tôi nghe bài đó qua cửa sổ. Có nửa bài thôi.' },
          { who: 'jonah', text: 'Gianna pays me in pasta. She thinks it buys an ending.', vi: 'Gianna trả công tôi bằng mì. Bà ấy nghĩ mì mua được đoạn kết.' },
          { who: 'marcus', text: 'Play the half, then. Westbay can wait for the rest.', vi: 'Vậy chơi nửa bài đi. Westbay đợi được nửa còn lại.' },
          { who: 'you', text: 'Who is the song about?', vi: 'Bài hát đó viết về ai vậy?' },
          { who: 'jonah', text: "A band. Twelve gigs, nine in a garage. That's all I'll say.", vi: 'Một ban nhạc. Mười hai buổi diễn, chín buổi trong một cái ga ra. Tôi chỉ nói vậy thôi.' },
          { who: 'kit', text: "Marcus, line three is ringing. It's Tom, from the town.", vi: 'Marcus, đường dây số ba đang reo. Là Tom, dưới thị trấn.' },
          { who: 'marcus', text: 'Tom never rings. He writes. Put him through, Kit.', vi: 'Tom chẳng bao giờ gọi. Cậu ấy viết thư. Nối máy đi, Kit.' },
          { who: 'kit', text: "He's listening on Sam's bus. He says well done, Westbay.", vi: 'Cậu ấy đang nghe trên xe buýt của Sam. Cậu ấy bảo làm tốt lắm, Westbay.' },
          { who: 'you', text: 'Even the town is listening tonight.', vi: 'Tối nay đến cả thị trấn cũng nghe.' },
          {
            who: 'gianna',
            text: 'Then the town hears Jonah too. Play, before my pasta gets cold.',
            vi: 'Vậy thị trấn cũng được nghe Jonah. Chơi đi, kẻo mì của tôi nguội.',
            withPartner: [
              { partner: 'jonah', text: 'Play, Jonah. Your girl is waiting, and so is my pasta.', vi: 'Chơi đi, Jonah. Người yêu cậu đang chờ, mì của tôi cũng vậy.' },
              { partner: 'jonah', married: true, text: "Play, Jonah. Your wife's waiting, and my pasta's getting cold.", vi: 'Chơi đi, Jonah. Vợ cậu đang chờ, mì của tôi sắp nguội rồi.' },
            ],
          },
          { who: 'jonah', text: "Half a song, Westbay. The other half's still coming.", vi: 'Nửa bài hát, Westbay. Nửa còn lại vẫn đang tới.' },
        ],
        questions: [
          { q: 'Jonah nói bài hát dang dở viết về điều gì?', options: ['Một ban nhạc', 'Một chuyến phà', 'Một quán ăn'], answer: 0 },
          { q: 'Ai gọi vào đường dây số ba?', options: ['Anh Rico', 'Cậu Tom', 'Chị Claire'], answer: 1 },
          { q: 'Gianna nghe nửa bài hát qua cửa sổ đã bao lâu?', options: ['Tám năm', 'Mười hai năm', 'Chín năm'], answer: 0 },
        ],
      },
    ],
  },
  {
    id: 'gatehouse',
    title: 'Tiệc ở trạm gác',
    blurb: 'Hãng của Rico mở tiệc ở trạm gác cũ. Những người đã cùng bạn đi hết ba hồi truyện đều có mặt.',
    needs: [],
    free: true,
    gathering: true,
    afterJobs: ['job-live'],
    chapters: [
      {
        id: 'cs-gatehouse-1',
        kind: 'chapter',
        at: 'rico',
        n: 1,
        title: 'Chuyến taxi đầu tiên của bà Okafor',
        scene: 'Trạm gác cũ ở bến cảng, tối thứ Bảy. Đèn dây treo khắp hiên. Rico vừa chở tới một vị khách không ai ngờ.',
        level: 2,
        lines: [
          { who: 'rico', text: 'Everybody, Mrs Okafor. In my taxi. Twenty-two years, first ride.', vi: 'Mọi người ơi, bà Okafor. Ngồi taxi của tôi. Hai mươi hai năm, chuyến đầu tiên.' },
          { who: 'okafor', text: 'He parked like a pirate. But he stopped at every red light.', vi: 'Cậu ta đậu xe như cướp biển. Nhưng đèn đỏ nào cũng dừng.' },
          { who: 'you', text: 'Mrs Okafor, welcome to the gatehouse!', vi: 'Bà Okafor, chào mừng bà tới trạm gác!' },
          { who: 'gus', text: "Sit by the kettle, Mrs Okafor. It's the only warm chair.", vi: 'Bà ngồi cạnh ấm nước đi. Đó là cái ghế ấm duy nhất.' },
          { who: 'mei', text: 'I brought dumplings. Pork, not prawn. I keep every word.', vi: 'Tôi mang há cảo tới. Nhân thịt heo, không phải tôm. Lời nào tôi cũng nhớ.' },
          { who: 'okafor', text: 'Mei, my ticket machine and your recorder. We should go into business.', vi: 'Mei, máy bán vé của tôi với máy ghi âm của bà. Chúng ta nên hợp tác làm ăn.' },
          { who: 'mei', text: 'At my age? Only if the business shuts at nine.', vi: 'Ở tuổi tôi á? Chỉ khi cửa hàng đóng lúc chín giờ.' },
          { who: 'you', text: "Gus, who's coming tonight?", vi: 'Bác Gus, tối nay ai tới?' },
          { who: 'gus', text: "Everybody who ever rang phone two. That's half of Westbay.", vi: 'Ai từng gọi điện thoại số hai. Tức là nửa Westbay.' },
          { who: 'rico', text: "And Mrs Delaney's coming. Back at the Trust since Monday.", vi: 'Bà Delaney cũng tới. Đã trở lại Ban quản lý cảng từ thứ Hai.', if: 'job-live:end-best' },
          { who: 'rico', text: 'The Trust gave us till spring. So tonight, we party.', vi: 'Ban quản lý cảng cho mình tới mùa xuân. Vậy tối nay cứ vui đã.', if: 'job-live:end-middle' },
          { who: 'rico', text: 'One week left in this place. Might as well fill it.', vi: 'Còn một tuần ở chỗ này. Thì cứ làm cho nó đông vui.', if: 'job-live:end-worst' },
          { who: 'okafor', text: 'And where is Tess? I was promised a cake.', vi: 'Thế còn Tess đâu? Người ta hứa với tôi có bánh.' },
          { who: 'rico', text: "Tess rang. She's baking all night. She says she's got news.", vi: 'Tess vừa gọi. Cô ấy làm bánh cả đêm. Cô ấy bảo có tin muốn báo.' },
          { who: 'gus', text: "Remember the storm? Four cars on my pier. Best night this hut's seen.", vi: 'Nhớ hôm bão không? Bốn chiếc xe trên cầu tàu của tôi. Đêm đẹp nhất cái chòi này từng thấy.', if: 'heard:cs-storm-2' },
          { who: 'mei', text: 'Claire read my name on the radio. Eighty-one years, first time.', vi: 'Claire đọc tên tôi trên đài. Tám mươi mốt tuổi, lần đầu tiên.', if: 'heard:cs-onair-1' },
          { who: 'you', text: "To Rico's firm, and everyone in it!", vi: 'Nâng ly vì hãng của Rico, và mọi người trong đó!' },
          {
            who: 'rico',
            text: 'To the city that listens. And to my partner, who heard it first.',
            vi: 'Vì thành phố biết lắng nghe. Và vì cộng sự của tôi, người nghe ra trước tiên.',
            withPartner: [
              { partner: 'rico', text: 'To the city that listens. And to you. You heard it first.', vi: 'Vì thành phố biết lắng nghe. Và vì em. Em nghe ra trước tiên.' },
              { partner: 'rico', married: true, text: 'To the city that listens. And to my wife. She heard it first.', vi: 'Vì thành phố biết lắng nghe. Và vì vợ tôi. Cô ấy nghe ra trước tiên.' },
            ],
          },
        ],
        questions: [
          { q: 'Vì sao chuyến xe tối nay đặc biệt với bà Okafor?', options: ['Lần đầu bà đi taxi của Rico', 'Lần đầu bà ra khỏi thành phố', 'Lần đầu bà tới bến cảng'], answer: 0 },
          { q: 'Mei mang há cảo nhân gì tới?', options: ['Nhân tôm', 'Thịt heo', 'Nhân rau'], answer: 1 },
          { q: 'Theo Gus, ai sẽ tới tối nay?', options: ['Chỉ người trong hãng xe', 'Ai từng gọi máy số hai', 'Mọi người bên đài Bay FM'], answer: 1 },
        ],
      },
      {
        id: 'cs-gatehouse-2',
        kind: 'chapter',
        at: 'tess',
        n: 2,
        title: 'Cái bánh thứ mười hai',
        scene: 'Sáng Chủ nhật, xe cà phê của Tess ở quảng trường nhà ga. Hôm qua Tess không tới được bữa tiệc; sáng nay cô có tin.',
        level: 2,
        lines: [
          {
            who: 'tess',
            text: "Coffee's on me today. Don't get used to it.",
            vi: 'Hôm nay cà phê tôi mời. Đừng quen nhé.',
            withPartner: [
              { partner: 'tess', text: "Coffee's on me. For you, it always is.", vi: 'Cà phê em mời. Với anh thì lúc nào cũng vậy.' },
              { partner: 'tess', married: true, text: "Coffee's on me, husband. Same as every morning.", vi: 'Cà phê em mời, ông xã. Như mọi buổi sáng.' },
            ],
          },
          { who: 'you', text: 'Tess, you missed the party! Where were you?', vi: 'Tess, cô bỏ lỡ bữa tiệc rồi! Cô ở đâu vậy?' },
          { who: 'tess', text: 'At Twin Ovens till two. Cake number twelve.', vi: 'Ở tiệm Twin Ovens tới hai giờ sáng. Cái bánh thứ mười hai.' },
          { who: 'poppy', text: 'Eleven lemon cakes failed in my kitchen. Number twelve is perfect.', vi: 'Mười một cái bánh chanh hỏng trong bếp nhà tôi. Cái thứ mười hai thì hoàn hảo.' },
          // the learner's Tess pays for her shop from her car-two jar (her route, data/city/romance/tess.ts dates 5 and 8):
          // the eight hundred goes in the jar, and once married the shop is open
          {
            who: 'tess',
            text: 'And I signed the lease on a shop on the seafront. Four walls, one window.',
            vi: 'Và tôi đã ký thuê một cửa hàng ở bờ biển. Bốn bức tường, một ô cửa sổ.',
            if: 'job-live:tess-paid',
            withPartner: [
              { partner: 'tess', text: "And it's going in my jar, with the car two money.", vi: 'Và nó vào cái lọ của em, cùng tiền lái xe số hai.' },
              { partner: 'tess', married: true, text: "It's going in our shop's till. The first eight hundred.", vi: 'Nó vào két cửa hàng của mình. Tám trăm đầu tiên.' },
            ],
          },
          {
            who: 'rico',
            text: 'Paid for with eight hundred dollars that came back. Every cent.',
            vi: 'Trả bằng tám trăm đô đã quay về. Đủ từng xu.',
            if: 'job-live:tess-paid',
            withPartner: [{ partner: 'tess', text: 'Eight hundred dollars that came back. Every cent.', vi: 'Tám trăm đô đã quay về. Đủ từng xu.' }],
          },
          {
            who: 'tess',
            text: 'The cart stays for now. The seafront can wait.',
            vi: 'Tạm thời vẫn là xe đẩy. Bờ biển đợi được.',
            unless: 'job-live:tess-paid',
            withPartner: [{ partner: 'tess', married: true, text: "The cart stays, in the corner of the shop. It's not going anywhere.", vi: 'Xe đẩy ở lại, trong góc cửa hàng. Nó chẳng đi đâu cả.' }],
          },
          { who: 'rico', text: "I still owe her eight hundred. She's never once asked.", vi: 'Tôi vẫn nợ cô ấy tám trăm. Cô ấy chưa đòi lần nào.', unless: 'job-live:tess-paid' },
          { who: 'tess', text: 'And no more envelopes from Kemp, partner. Not ever.', vi: 'Và đừng nhận phong bì của Kemp nữa, cộng sự. Không bao giờ.', if: 'job-live:took-envelope' },
          { who: 'delaney', text: 'Milk, no sugar, please. Gus told you, I suppose.', vi: 'Sữa, không đường nhé. Chắc Gus đã nói với cô.' },
          { who: 'tess', text: 'Gus tells everybody everything. Here, on the house.', vi: 'Gus kể hết mọi chuyện cho mọi người. Đây, tôi mời.' },
          { who: 'delaney', text: 'Rico, your gatehouse had its lights on till three. I saw.', vi: 'Rico, trạm gác của anh sáng đèn tới ba giờ sáng. Tôi thấy hết.' },
          { who: 'you', text: 'Mrs Delaney! How are things at the Trust?', vi: 'Bà Delaney! Ở Ban quản lý cảng thế nào rồi ạ?' },
          { who: 'delaney', text: "I'm back at my desk. And the scanners stay off.", vi: 'Tôi đã về lại bàn làm việc. Và máy quét vẫn tắt.', if: 'job-live:end-best' },
          { who: 'delaney', text: 'Ask me in the spring. I have time for coffee now.', vi: 'Mùa xuân hãy hỏi tôi. Giờ tôi có thời gian uống cà phê.', unless: 'job-live:end-best' },
          { who: 'rico', text: 'Poppy, that room above your bakery. Any new tenants?', vi: 'Poppy, cái phòng trên lầu tiệm bánh. Có người thuê mới chưa?' },
          { who: 'poppy', text: "Dot keeps her flour in it now. No more ladies in blazers.", vi: 'Giờ Dot để bột trong đó. Không cho mấy bà mặc áo khoác xanh thuê nữa.' },
          { who: 'you', text: 'And the twelfth cake? Can we try it?', vi: 'Còn cái bánh thứ mười hai? Cho bọn tôi nếm được không?' },
          { who: 'tess', text: 'Emma gets the first slice. It goes down on the number nine.', vi: 'Lát đầu tiên là của Emma. Gửi xuống thị trấn trên chuyến xe số chín.' },
        ],
        questions: [
          { q: 'Trong lúc mọi người dự tiệc, Tess ở đâu?', options: ['Ở tiệm Twin Ovens làm bánh', 'Ở bờ biển xem cửa hàng', 'Ở nhà ga đón khách'], answer: 0 },
          { q: 'Bà Delaney uống cà phê thế nào?', options: ['Đen, không đường', 'Sữa, không đường', 'Sữa, hai thìa đường'], answer: 1 },
          { q: 'Lát bánh đầu tiên dành cho ai?', options: ['Rico', 'Emma', 'Bà Okafor'], answer: 1 },
        ],
      },
    ],
  },
];

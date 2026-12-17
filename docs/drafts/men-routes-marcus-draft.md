# Marcus: tuyến tình yêu viết lại, bản đầy đủ (chờ owner duyệt, 2026-12-17)

Chưa viết code, chưa tạo clip, không đụng key. Nháp lời thoại và cách rẽ của Marcus (`data/city/romance/marcus.ts`, `courtedBy: 'female'`). Tổng quan bốn người: [men-routes-overview.md](men-routes-overview.md). Cùng khuôn với bản Rico.

**Cách đọc.** `| # | Ai | English | Việt |`. "(kể)" là dòng dẫn, không phát. `♻` = giữ nguyên văn tiếng Anh từ tuyến hiện tại (clip dùng lại). `🔒` = câu chìa khóa (`hear`), chữ và nghĩa giấu tới khi chọn. Lựa chọn: `✔` nghe ra, `✘` cái bẫy (ấm áp y như đúng), `○` không dính tới việc nghe.

**Xưng hô.** Bạn là phụ nữ. Trước khi Marcus nhận lời (hết cảnh tỏ tình) là "tôi/bạn", sau đó "anh/em". Marcus không bao giờ nói "mate" hay "partner", chào theo buổi trong ngày ("Good evening"), và nói "um" đúng một lần trong cả tuyến khi anh sợ nhất (giữ từ cầu hôn cũ).

**Giọng** (voice map): Marcus Rasalgethi, bạn Callirrhoe, Kit Zubenelgenubi, Mei Despina, Tom Umbriel (giọng thị trấn), Shona Achernar (người mới trong cảnh này: chỉ nhắc, không nói), Mrs Okafor Vindemiatrix. Người nghe gọi vào đài (Dot, Walt) là **nhân vật mới: giọng trình duyệt**.

**Hai giọng của Marcus (cơ chế nghe của cả tuyến).** Trên sóng anh nói rõ, tròn, chậm. Ngoài micro anh nói nhỏ, nuốt chữ, ngập ngừng: "gonna", "d'you", "'em", "kinda". Các câu 🔒 đều là **giọng nhỏ**: người chơi phải nghe được lời anh nói khi không ai đang nghe. Câu sai luôn là một câu nuốt chữ hợp lý khác.

## 0. Truyện trong tám dòng

1. Marcus dẫn chương trình Bay FM hai mươi năm. Mọi người trong thành phố biết giọng anh. Không ai biết anh nói gì **khi không có micro**.
2. Anh muốn được đáp lại trong một căn phòng, không qua loa.
3. Anh giấu một việc: những lá thư của Tom (cậu bé chín tuổi hồi xưa, giờ là người trong thị trấn) là bằng chứng duy nhất rằng có người nghe. Anh chưa bao giờ đọc thư nào trên sóng. Anh sợ rời phòng thu; anh chưa từng xuống thị trấn.
4. Cái giá: cả thành phố nghe anh nói về bạn (Mei biết hết); bạn bị mời lên **đường dây số ba** nói tiếng Anh trực tiếp; một chương trình "Hộp thư" nhận thư của bạn.
5. Bạn viết cho anh vài lá thư ngắn (lời của chính bạn). Thư thứ ba là lá tốt nhất anh từng nhận.
6. **Bước ngoặt (D8): anh đọc lá thư riêng của bạn trên sóng mà không hỏi.** Bạn nghe lời của mình bằng giọng anh. Yêu hay ăn cắp?
7. Kết đẹp: lần sau anh **hỏi trước**; ở hội chợ của Tom, anh đọc lá thư đầu tiên (bốn dòng và một chiếc xe buýt) với sự cho phép của Tom, do bạn mang lời xin phép.
8. Kết xấu: anh đọc lần nữa, hoặc bạn đi. Nếu bạn hẹn cả Tom: thư của Tom nhắc tên bạn, Marcus không nói gì với bạn và trả lời Tom như một người bạn.

## 1. Cờ

| Cờ | Đặt ở | Dùng ở |
|---|---|---|
| `mar-aired-line3` | D3 chọn a/b | D4, D8 |
| `mar-letter-1`, `mar-letter-2`, `mar-letter-3` | D4–D6 (bạn gửi) | D8 |
| `mar-asked-first` | D9 chọn a | cầu hôn tốt |
| `mar-read-again` | D9 chọn c | chia tay |
| `mar-tom-yes` | D10 (bạn đưa lời xin phép) | vows, hội chợ |
| `mar-went-down` | D10 | chương cuối |

Cổng: tuyến độc lập với các Act. Phần "Tom" cần Tom đã gặp (Act I). Phần hội chợ cần hội chợ đã diễn ra, nếu chưa thì Marcus nói "when the fair comes" và để dành.

---

## 2. Tỏ tình: "Sau khi tắt micro" (giữ, 0 clip mới)

Sân khấu chợ đêm, sau chương trình. Marcus đang cuộn dây micro.

| # | Ai | English | Việt |
|---|---|---|---|
| C-01 ♻ | Marcus | "Good evening. We're off air. You can stop being quiet now." | Chào buổi tối. Tắt sóng rồi. Bạn có thể thôi im lặng đi. |
| C-02 ♻ | Bạn | "Marcus, I wanted to say something. Not into a microphone." | Marcus, tôi muốn nói một điều. Không phải qua micro. |
| C-03 ♻ | Marcus | "Oh. That's… that's the nicest way anyone's put it." | Ồ. Đó là... đó là cách nói dễ nghe nhất tôi từng nghe. |
| C-04 ♻ | Bạn | "I like you. Not the voice. You." | Tôi thích anh. Không phải giọng nói. Mà là anh. |
| — ♻ | (kể) | Marcus buông cuộn dây, nhìn xuống đôi tay mình. | |
| C-05 ♻ | Marcus | "I've said a hundred thousand words on that stage. I can't find one." | Tôi đã nói cả trăm nghìn chữ trên sân khấu này. Giờ không tìm được chữ nào. |
| C-06 ♻ | Marcus | "Yes. That's the word. Yes." | Có. Đó là chữ đó. Có. |

---

## 3. Hẹn hò 1: đèn lồng xanh ở Sol's

Quán ăn của Sol, đêm. Một cái đèn lồng xanh treo trên bàn, và một cái micro nhỏ trên quầy đang bật loa nhỏ cho thực khách.

| # | Ai | English | Việt |
|---|---|---|---|
| D1-01 ♻ | Marcus | "Good evening. I booked the table by the blue lantern. Sol says it's lucky." | Chào buổi tối. Anh đặt bàn cạnh đèn lồng xanh. Sol bảo nó may mắn. |
| D1-02 ♻ | Bạn | "It's lovely. Do you come here often?" | Đẹp quá. Anh hay tới đây không? |
| D1-03 ♻ | Marcus | "Never. I order in. Tonight is, well, my first time sitting down in public." | Không bao giờ. Anh toàn gọi mang về. Tối nay là lần đầu tiên anh ngồi ăn giữa chốn đông người. |
| — | (kể) | Từ bàn bên cạnh, một giọng quen quen: một khách thấy Marcus, quay sang bạn mình, thì thầm. Marcus cúi xuống nhìn thực đơn. | |
| D1-04 | Marcus | "Everyone knows my voice. Nobody knows my face. Which is how I like it." | Ai cũng biết giọng anh. Không ai biết mặt anh. Anh thích thế. |
| D1-05 | Bạn | "And me? I know both." | Còn em thì sao? Em biết cả hai. |
| D1-06 | Marcus | "Yes. That's the worrying part." | Ừ. Đó mới là chuyện đáng lo. |
| — | (kể) | Sol mang món tới. Marcus đưa tay chỉnh cái muỗng cho thẳng với con dao. Đến lần thứ ba bạn mới nhận ra anh làm thế mỗi khi anh lo. | |

**Lựa chọn** (♻ cũ giữ khung; câu trả lời mới):

| Chọn | Bạn nói | Việt | Điểm | Marcus đáp |
|---|---|---|---|---|
| a ♻ | "Tell me about the radio. Your first show." | Kể em nghe về đài. Buổi phát đầu tiên của anh. | 20 | ♻ "My first show. Nobody listened. I said so, twice, on air. A woman rang to agree." / Buổi đầu tiên của anh. Chẳng ai nghe. Anh nói thẳng, hai lần, trên sóng. Một bà gọi vào để đồng ý. |
| b ♻ | "You should eat before it gets cold." | Anh ăn đi kẻo nguội. | 10 | ♻ "Yes. Quite. Food. Yes." / Ừ. Đúng. Đồ ăn. Ừ. |
| c ♻ | "What's the hardest part of being so shy?" | Làm người nhút nhát khó nhất ở chỗ nào? | 15 | ♻ "Being asked that. …Being asked that by you. It's easier." / Bị hỏi câu đó. ...Bị em hỏi. Dễ hơn. |

| # | Ai | English | Việt |
|---|---|---|---|
| D1-07 | Marcus | (nhỏ giọng, không nhìn bạn) "D'you know, I think I'm gonna kinda like this." | Em biết không, anh nghĩ anh sẽ kiểu thích chuyện này. |
| D1-08 🔒 | Marcus | (nhỏ giọng) "I've been on air twenty years. I've never once asked a question I didn't know the answer to." | Anh lên sóng hai mươi năm. Anh chưa lần nào hỏi một câu mà anh chưa biết đáp án. |

(Khóa: "twenty" / "twelve"? Không. Khóa D1: **"I've never"**, nghe giống **"I've ever"**. Câu hỏi sau:)

| Chọn | Bạn nói | Việt | Điểm | Marcus đáp |
|---|---|---|---|---|
| a ✔ | "Never? Not once? Then ask me one." | Chưa bao giờ? Chưa lần nào? Vậy hỏi em một câu đi. | 15 | "…What are you thinking? Right now? I don't know it. I really don't." / ...Em đang nghĩ gì? Ngay lúc này? Anh không biết. Thật sự không. |
| b ✘ | "You've asked plenty. It's your whole job." | Anh hỏi nhiều rồi mà. Đó là cả công việc của anh. | −5 | "Never. Not once. I said never. I always know first." / Chưa bao giờ. Chưa lần nào. Anh nói chưa. Lúc nào anh cũng biết trước. (*careful*) |
| c ○ | "Then start with me." | Vậy bắt đầu với em đi. | 10 | "…Yes. Right. What colour is that lantern, to you?" / ...Ừ. Được. Cái đèn lồng đó, với em, màu gì? |

*Thế giới sau D1:* Sol bật một bài nhạc nhỏ khi Marcus bước vào (anh nhận ra, đỏ mặt). Bàn lồng xanh trở thành bàn của hai người trên bản đồ.

---

## 4. Hẹn hò 2: phim câm ở rạp Lumen

Rạp Lumen chiếu phim câm có đàn piano. Marcus chịu được ba phút im lặng. Có một phim, một ghế, và một chuyện anh chưa kể.

| # | Ai | English | Việt |
|---|---|---|---|
| D2-01 ♻ | Marcus | "Silent film. I thought it'd be restful. Occupational mistake." | Phim câm. Anh nghĩ sẽ thư giãn. Một sai lầm nghề nghiệp. |
| D2-02 ♻ | Bạn | "You can talk, if you need to." | Anh cứ nói, nếu cần. |
| D2-03 ♻ | Marcus | "Three minutes. I've lasted three minutes. A personal record." | Ba phút. Anh chịu được ba phút. Kỷ lục cá nhân. |
| — | (kể) | Trên màn hình một người đàn ông đưa lá thư qua cửa sổ. Marcus ngồi thẳng người. | |
| D2-04 | Marcus | (nhỏ) "He's slid it under, not through. People always do it wrong." | Ông ấy luồn xuống dưới, không phải qua khe. Ai cũng làm sai. |
| D2-05 | Bạn | "You've seen this one." | Anh đã xem phim này rồi. |
| D2-06 | Marcus | "No. I've… I've had a lot of letters. Slid under the door of the studio." | Không. Anh... anh nhận nhiều thư lắm. Luồn dưới cửa phòng thu. |
| D2-07 | Marcus | "Someone's been writing to me for twenty-one years. Every month. Never signed." | Có người viết thư cho anh hai mươi mốt năm. Tháng nào cũng viết. Không ký tên. |
| D2-08 | Bạn | "Not signed? How do you know who it is?" | Không ký tên? Làm sao anh biết là ai? |
| D2-09 | Marcus | "I know. I've always known. I don't say." | Anh biết. Anh luôn biết. Anh không nói ra. |

(Tom là người viết, và Marcus biết; canon: "Kit knows, Tom must not". Bạn chỉ được biết có người viết, không biết là Tom. Chương này không tiết lộ.)

**Lựa chọn**:

| Chọn | Bạn làm / nói | Việt | Điểm | Marcus đáp |
|---|---|---|---|---|
| a ○ | *(Im lặng, rồi để tay cạnh tay anh trên tay vịn.)* | (hành động) | 20 | (kể) Anh nhìn bàn tay một lúc lâu. "…Twenty-one years. That's not a letter. That's a person." / Hai mươi mốt năm. Đó không phải là lá thư. Đó là một con người. |
| b ○ | "Do you write back?" | Anh có viết lại không? | 15 | "Postcards. Four words. Thank you. I'm here. Marcus." / Bưu thiếp. Bốn chữ. Cảm ơn. Tôi đây. Marcus. |
| c ○ | "Shall we watch the film?" | Mình xem phim nhé? | 0 | "Yes. Quite right. Film." / Ừ. Em nói phải. Phim thôi. |

| # | Ai | English | Việt |
|---|---|---|---|
| D2-10 | Marcus | "The pianist stopped. Did you hear? Thirty seconds of nothing. They call it dramatic." | Người đánh piano dừng. Em nghe thấy không? Ba mươi giây không có gì. Người ta gọi đó là kịch tính. |
| D2-11 🔒 | Marcus | (nhỏ) "I'd say ten seconds is brave. Thirty, that's… I'd never." | Anh bảo mười giây là dũng cảm. Ba mươi, thế là... anh không bao giờ. |

| Chọn | Bạn nói | Việt | Điểm | Marcus đáp |
|---|---|---|---|---|
| a ✔ | "Ten's brave? Then let's try ten. Right now." | Mười giây là dũng cảm? Vậy thử mười giây đi. Ngay bây giờ. | 15 | (kể) Mười giây. Chiếc đàn piano. Anh thở ra như vừa lên bờ. "Seven. I counted. I counted… I'm sorry. I lasted seven." / Bảy. Anh đếm. Anh đếm... xin lỗi. Anh chịu được bảy. |
| b ✘ | "Thirty seconds? You're braver than I thought." | Ba mươi giây? Anh dũng cảm hơn em tưởng. | −5 | "Ten. Ten, not thirty. I'm not brave. I'm… ten." / Mười. Mười, không phải ba mươi. Anh không dũng cảm. Anh... mười. (*careful*) |

*Thế giới sau D2:* Marcus bắt đầu ngồi im trong những quãng nghỉ tới bảy giây. Kit nhận ra trên sóng (một lần, không lời).

---

## 5. Hẹn hò 3: đường dây số ba (bạn phát sóng)

Phòng thu Bay FM, bảy giờ tối. Marcus mời bạn xem anh làm việc. Giữa chương trình, trong lúc Kit chỉnh âm, Marcus bấm đèn đường dây số ba.

| # | Ai | English | Việt |
|---|---|---|---|
| D3-01 | Marcus | "Good evening, Westbay. Tonight, on Line Three, we have a visitor." | Chào buổi tối, Westbay. Tối nay trên đường dây số ba, chúng ta có một vị khách. |
| D3-02 | Marcus | (tắt mic, nhỏ) "You don't have to. You can say no. I won't say anything." | Em không phải làm. Em có thể từ chối. Anh sẽ không nói gì. |
| — | (kể) | Đèn đỏ ON AIR sáng. Kit giơ ba ngón tay rồi hai, rồi một. | |

**Lựa chọn** (người chơi chọn có nói trên sóng không):

| Chọn | Bạn làm / nói | Việt | Điểm | Kết quả |
|---|---|---|---|---|
| a ○ | "Hello, Westbay. I'm… I'm just visiting." | Chào Westbay. Tôi... tôi chỉ ghé chơi. | 20, `mar-aired-line3` | Dot gọi vào (dưới) |
| b ○ | "Hello. Marcus is very nervous." (cười) | Xin chào. Marcus đang rất hồi hộp. | 10, `mar-aired-line3` | Dot gọi vào; Marcus cười trên sóng lần đầu |
| c ○ | *(Lắc đầu. Marcus đóng đường dây.)* | (hành động) | 5 | Marcus: "Another night. Another, I mean… sorry." (không nhắc lại) |

(Nhánh a/b:)

| # | Ai | English | Việt |
|---|---|---|---|
| D3-03 | Dot | (qua radio) "Is that a new voice? I know every voice in this town!" | Có phải giọng mới không? Tôi biết mọi giọng nói trong thị trấn này! |
| D3-04 | Marcus | (trên sóng) "Dot, it's a friend. That's all I'll say." | Dot, là một người bạn. Anh chỉ nói chừng đó. |
| D3-05 | Dot | "A friend! The whole street heard it. Tell her to come to Mei's on Sunday." | Một người bạn! Cả phố nghe rồi. Bảo cô ấy tới nhà Mei vào Chủ nhật. |
| D3-06 | Marcus | (tắt mic, nhỏ) "I've never… I've never said 'a friend' on air. I've said, 'a listener'." | Anh chưa bao giờ... anh chưa từng nói "một người bạn" trên sóng. Anh chỉ nói "một thính giả". |
| D3-07 | Bạn | "You said it just now." | Anh vừa nói đấy. |
| D3-08 | Marcus | "I know. I heard." | Anh biết. Anh nghe thấy. |

*Thế giới sau D3:* cả phố biết có "một người bạn". Mei hỏi bạn về món cuối tuần. Dot (người mới, giọng trình duyệt) sẽ nhắc lại trong daily. Từ đây, chương trình có đoạn "Postbag".

---

## 6. Hẹn hò 4: lá thư đầu tiên của bạn (Hộp thư)

Chủ nhật. Marcus nói, trong chương trình: "Postbag is open. Letters in English, short and true. If you'd like one read, send it." Bạn là người gửi.

| # | Ai | English | Việt |
|---|---|---|---|
| D4-01 | Marcus | "You don't have to write. Postbag is for everybody. Not for you in particular." | Em không phải viết. Hộp thư là của mọi người. Không riêng em. |
| D4-02 | Bạn | "I've written one. It's short." | Em viết rồi. Ngắn thôi. |
| D4-03 | Marcus | "Short is best. Don't tell me what's in it." | Ngắn là hay nhất. Đừng nói em viết gì. |
| — | (kể) | Bạn đặt phong bì lên bàn mixer. Marcus không chạm vào. Kit nhìn hai người, rồi làm bộ chỉnh một nút không cần chỉnh. | |

**Lựa chọn** (lá thư thứ nhất, nội dung do bạn chọn):

| Chọn | Bạn viết | Việt | Điểm | Cờ |
|---|---|---|---|---|
| a ○ | "Dear Marcus. Your voice is how I learned the town. Thank you for slowing down." | Gửi Marcus. Giọng anh là cách em học thị trấn này. Cảm ơn anh đã nói chậm lại. | 20 | `mar-letter-1` |
| b ○ | "Dear Marcus. I got on the wrong bus today. A stranger told me the right one. That's all." | Gửi Marcus. Hôm nay em lên nhầm xe buýt. Một người lạ chỉ em đúng xe. Chỉ thế thôi. | 15 | `mar-letter-1` |
| c ○ | "Dear Marcus. Nothing. I just wanted to see my own handwriting in your hand." | Gửi Marcus. Không có gì cả. Em chỉ muốn thấy chữ của mình trong tay anh. | 25 | `mar-letter-1` |

| # | Ai | English | Việt |
|---|---|---|---|
| D4-04 | Marcus | (nhỏ) "I'll read it tonight. At home. Not here." | Anh sẽ đọc tối nay. Ở nhà. Không phải ở đây. |
| D4-05 | Bạn | "You don't read letters aloud?" | Anh không đọc thư thành tiếng sao? |
| D4-06 | Marcus | "Never. They're not mine to read. They're mine to keep." | Không bao giờ. Chúng không phải để anh đọc. Chúng là để anh giữ. |
| D4-07 | Marcus | "There's a difference. I've spent twenty years learning it." | Có sự khác biệt. Anh mất hai mươi năm mới học được. |

*Thế giới sau D4:* sáng hôm sau, một bưu thiếp (bốn chữ, chữ Marcus): "Read it. Twice. Marcus." Bạn có thể viết thêm hai thư (D5, D6).

---

## 7. Hẹn hò 5: chuyến đi bộ trên phố biển

Marcus có thể đi bộ ra khỏi phòng thu, nhưng không xa. Hôm nay họ đi bộ dọc phố biển và anh đếm các bước.

| # | Ai | English | Việt |
|---|---|---|---|
| D5-01 ♻ | Marcus | "Fourteen steps from the studio to the corner. I've counted them. For years." | Mười bốn bước từ phòng thu tới góc phố. Anh đếm bao nhiêu năm rồi. |
| D5-02 ♻ | Bạn | "And past the corner?" | Còn sau cái góc đó? |
| D5-03 ♻ | Marcus | "Uncharted. Here be dragons. And sea air." | Chưa có bản đồ. Ở đó có rồng. Và gió biển. |
| — | (kể) | Họ qua góc phố. Gió thổi tung tóc. Marcus kéo cổ áo len lên. Cái áo anh mặc từ năm mười bốn tuổi. | |
| D5-04 | Marcus | "My mother knitted this. It shrank. I didn't." | Mẹ anh đan áo này. Nó co lại. Anh thì không. |
| D5-05 | Marcus | "I'm going to say something and I'd like you not to answer." | Anh sắp nói một điều và anh muốn em đừng đáp. |
| D5-06 🔒 | Marcus | (nhỏ) "I've never walked past that corner without someone expecting me." | Anh chưa bao giờ đi qua góc phố đó mà không có ai đang đợi anh. |

(Khóa: "without someone expecting me": nuốt "someone" thành "somewun", gần với "some one"; sai kiểu: "with someone expecting me". Câu hỏi:)

| Chọn | Bạn nói | Việt | Điểm | Marcus đáp |
|---|---|---|---|---|
| a ✔ | "Without. So today nobody's expecting you?" | Không có. Vậy hôm nay không ai đang đợi anh? | 15 | "Nobody. I'm not expected. It's… it's the best feeling I've had." / Không ai. Không ai đợi anh. Đó là... cảm giác tuyệt nhất anh từng có. |
| b ✘ | "With someone. So who's waiting for you?" | Có người. Vậy ai đang đợi anh? | −5 | "Without. Without someone. Nobody. I said without." / Không có. Không có ai. Không ai cả. Anh nói là không có. (*careful*) |

| # | Ai | English | Việt |
|---|---|---|---|
| D5-07 | Marcus | "Fifteen steps past the corner. That's my record. Shall we make it sixteen?" | Mười lăm bước qua góc phố. Đó là kỷ lục của anh. Mình thử mười sáu nhé? |

**Lựa chọn 2** (lá thư thứ hai, nếu bạn muốn):

| Chọn | Bạn làm | Việt | Điểm | Cờ |
|---|---|---|---|---|
| a ○ | *(Đưa lá thư thứ hai: "I walked past your corner. Sixteen steps. Thank you for waiting.")* | (Đưa thư thứ hai: Em đi qua góc phố của anh. Mười sáu bước. Cảm ơn anh đã đợi.) | 20 | `mar-letter-2` |
| b ○ | "Seventeen. Let's make it seventeen." | Mười bảy. Mình đi mười bảy bước. | 15 | — |

*Thế giới sau D5:* mỗi lần hẹn hò sau, Marcus đi xa góc phố hơn một bước: người chơi thấy anh đi xa dần trong ba buổi cuối.

---

## 8. Hẹn hò 6: nhà Mei, Chủ nhật

Mei mời cơm. Bà biết hết. Có Kit.

| # | Ai | English | Việt |
|---|---|---|---|
| D6-01 | Mei | "Marcus! In my house! I need a chair. Somebody get a chair." | Marcus! Trong nhà tôi! Cần một cái ghế. Ai lấy cái ghế đi. |
| D6-02 | Mei | "Sit. Eat. You're so thin, they've been using you as a microphone stand." | Ngồi. Ăn. Cậu gầy tới mức người ta lấy cậu làm chân micro. |
| D6-03 | Kit | "He's been counting the steps all the way over. Twenty-two." | Cậu ấy đếm bước suốt dọc đường. Hai mươi hai. |
| D6-04 | Marcus | "Twenty-two. It's a good number." | Hai mươi hai. Là một con số đẹp. |
| D6-05 | Mei | "I heard on the radio you called someone a friend. I made extra." | Tôi nghe trên đài cậu gọi ai đó là một người bạn. Tôi nấu thêm. |
| D6-06 | Marcus | "Mei —" | Mei à — |
| D6-07 | Mei | "Don't 'Mei'. Eat the dumpling." | Đừng "Mei" tôi. Ăn bánh đi. |
| — | (kể) | Marcus ăn. Không ai nói gì trong ba mươi giây, và đó là lần đầu tiên anh không đếm. | |

**Lựa chọn** (lá thư thứ ba, quan trọng nhất):

| Chọn | Bạn làm | Việt | Điểm | Cờ |
|---|---|---|---|---|
| a ○ | *(Đưa lá thư thứ ba, kín, dặn "Đọc ở nhà. Đừng đọc cho ai.")* | (Đưa thư thứ ba, dán kín, dặn: Đọc ở nhà. Đừng đọc cho ai.) | 25 | `mar-letter-3` |
| b ○ | *(Không viết gì. Chỉ nắm tay anh dưới bàn.)* | (hành động) | 15 | — |
| c ○ | "I've got a lot to say. Not on paper." | Em có nhiều điều muốn nói. Không phải trên giấy. | 10 | — |

*Nếu `mar-letter-3`, thư thứ ba có nội dung đủ để đọc ở D8. Nội dung (chỉ hiện ở D8): "Dear Marcus. Yesterday I understood the whole sentence at the bus stop and nobody had to slow down. I think it started with your voice. I think it's still you." / Gửi Marcus. Hôm qua em hiểu cả một câu ở trạm xe buýt mà không ai phải nói chậm lại. Em nghĩ nó bắt đầu từ giọng anh. Em nghĩ bây giờ vẫn là anh.*

| # | Ai | English | Việt |
|---|---|---|---|
| D6-08 | Mei | "Kit! Go get my good tea. Marcus, you stay." | Kit! Đi lấy trà ngon của tôi. Marcus, cậu ở lại. |
| D6-09 | Mei | "He reads every letter eleven times. I counted. He told me nothing. I counted." | Nó đọc mỗi lá thư mười một lần. Tôi đếm. Nó chẳng nói gì với tôi. Tôi tự đếm. |
| D6-10 | Marcus | "Mei, that's private." | Mei, chuyện riêng mà. |
| D6-11 | Mei | "In my house, nothing's private. Eat the dumpling." | Trong nhà tôi không có gì là riêng tư. Ăn bánh đi. |

*Thế giới sau D6:* Mei kể cho cả khu phố "nó đọc mười một lần". Kit im lặng đúng một giờ: khi Marcus hỏi, anh ấy nói "I'm good at not saying."

---

## 9. Hẹn hò 7: bưu thiếp và một cuộc gọi nửa đêm

Bạn nhận được một bưu thiếp khác, không phải của Marcus. Nửa đêm, điện thoại reo.

| # | Ai | English | Việt |
|---|---|---|---|
| D7-01 | Marcus | (qua điện thoại, nhỏ) "I can't sleep. I'm sorry. I read your letters again." | Anh không ngủ được. Xin lỗi. Anh đọc lại thư của em. |
| D7-02 | Bạn | "How many times?" | Mấy lần rồi? |
| D7-03 | Marcus | "Don't ask. …Eleven." | Đừng hỏi. ...Mười một. |
| D7-04 | Bạn | "Mei told me." | Mei kể em rồi. |
| D7-05 | Marcus | "Of course she did. She's on the other station. She's the other station." | Dĩ nhiên rồi. Bà ấy ở đài kia. Bà ấy chính là đài kia. |
| D7-06 | Marcus | "Listen. I want to tell you something I haven't told Kit." | Nghe này. Anh muốn nói với em một điều anh chưa nói với Kit. |
| D7-07 | Marcus | (rất nhỏ) "I think I'm going to read one on air. One. A good one. I want to ask you first." | Anh nghĩ anh sẽ đọc một lá trên sóng. Một lá. Lá hay. Anh muốn hỏi em trước. |
| D7-08 🔒 | Marcus | (rất nhỏ) "It wouldn't be one of yours. It'd be the very first one I ever got." | Sẽ không phải thư của em. Đó sẽ là lá thư đầu tiên anh từng nhận. |

(Khóa: **"wouldn't"** nuốt chữ, gần "would". Sai: "It would be one of yours".)

| Chọn | Bạn nói | Việt | Điểm | Marcus đáp |
|---|---|---|---|---|
| a ✔ | "Not mine. The first one you got. Is that allowed?" | Không phải của em. Lá đầu tiên anh nhận. Như vậy có được không? | 20 | "It isn't mine to ask. It's someone else's. I need his say-so." / Anh không có quyền hỏi. Nó là của người khác. Anh cần cho phép của anh ấy. |
| b ✘ | "One of mine? On air? Marcus, I—" | Một lá của em? Trên sóng? Marcus, em— | −5 | "No! No. Wouldn't. Wouldn't be yours. I'd never. …Not without asking." / Không! Không. Không phải. Không phải của em. Không bao giờ. ...Không khi chưa hỏi. (*careful*; và dòng này gieo cho D8, anh nói lại "not without asking") |

| # | Ai | English | Việt |
|---|---|---|---|
| D7-09 | Marcus | "Four lines and a drawing of a bus. I was nine. He was nine." | Bốn dòng và một bức vẽ cái xe buýt. Anh chín tuổi. Cậu ấy chín tuổi. |
| D7-10 | Marcus | "I can't tell you who. I'll tell you if he says yes." | Anh không nói được là ai. Anh sẽ nói nếu cậu ấy đồng ý. |

*Thế giới sau D7:* Marcus nói dòng "if he says yes" trước hội chợ. Người chơi chưa biết Tom (tuyến Tom ở Act I vẫn đúng: Tom không được biết chuyện chiếc hộp giày).

---

## 10. Hẹn hò 8: bước ngoặt, "Postbag"

Thứ Năm, tám giờ tối. Bạn ở nhà, nghe đài. Chương trình Postbag.

| # | Ai | English | Việt |
|---|---|---|---|
| D8-01 | Marcus | (trên sóng) "Good evening, Westbay. Tonight's Postbag has one letter. Only one." | Chào buổi tối, Westbay. Hộp thư tối nay chỉ có một lá thư. Duy nhất một. |
| D8-02 | Marcus | (trên sóng) "I've never read a letter aloud on this programme. I am going to read one." | Tôi chưa bao giờ đọc thư thành tiếng trên chương trình này. Tôi sẽ đọc một lá. |
| — | (kể) | Bạn ngừng thở. Có hai khả năng, và bạn chỉ biết một lá thư tồn tại: lá thứ ba. | |

**(Nếu `mar-letter-3`, đường chính; nếu không có thư thứ ba, anh đọc thư thứ nhất hoặc thứ hai: đổi lời nhưng cùng cấu trúc.)**

| # | Ai | English | Việt |
|---|---|---|---|
| D8-03 | Marcus | (trên sóng) "'Dear Marcus. Yesterday I understood the whole sentence at the bus stop and nobody had to slow down.'" | "Gửi Marcus. Hôm qua em hiểu cả một câu ở trạm xe buýt mà không ai phải nói chậm lại." |
| D8-04 | Marcus | (trên sóng) "'I think it started with your voice. I think it's still you.'" | "Em nghĩ nó bắt đầu từ giọng anh. Em nghĩ bây giờ vẫn là anh." |
| — | (kể) | Bạn nghe lời của chính mình bằng giọng của anh. Nó hay hơn khi chính bạn viết. Và nó không còn là của riêng bạn nữa. Điện thoại reo. | |
| D8-05 | Marcus | (qua điện thoại, giọng thường) "Did you hear? Did you hear it?" | Em nghe không? Em nghe thấy chưa? |

**Lựa chọn** (phản ứng của bạn):

| Chọn | Bạn nói | Việt | Điểm | Kết quả |
|---|---|---|---|---|
| a ○ | "You read my letter. On air. I said: at home. I said: not for anyone." | Anh đọc thư của em. Trên sóng. Em đã dặn: ở nhà. Em đã dặn: đừng đọc cho ai. | 15, mở D9 "xin lỗi" | Marcus im lặng rất lâu. "Yes. I did." / Ừ. Anh đã đọc. |
| b ○ | "…It was beautiful. Don't do it again without asking." | ...Hay quá. Đừng làm thế nữa khi chưa hỏi em. | 20, mở D9 "hỏi trước" | "Never. Never again. Without asking." / Không bao giờ. Không bao giờ nữa. Khi chưa hỏi. |
| c ○ | "Don't call me tonight." (tắt máy) | Tối nay đừng gọi em. (tắt máy) | 0, `ends` nhẹ (chỉ chia tay nếu bond thấp) | (không đáp; Kit nhắn: "He's sat in the dark for an hour.") |

*Thế giới sau D8:* cả thành phố nghe được: Mei gọi bạn "my poet"; Tess nhắn "That was you." Marcus có thêm hai trăm thư mới trong hộp. Kit, thứ Sáu: "He's not sleeping. He's reading them. He doesn't know what to do with them."

---

## 11. Hẹn hò 9: hỏi trước

Hai ngày sau. Anh đứng dưới cửa nhà bạn, không gõ cửa. Bạn thấy anh qua cửa sổ.

| # | Ai | English | Việt |
|---|---|---|---|
| D9-01 | Marcus | "I'm standing outside. I didn't want to knock without asking. May I knock?" | Anh đứng ngoài. Anh không muốn gõ cửa khi chưa hỏi. Anh gõ được không? |
| D9-02 | Bạn | "You're already here." | Anh tới rồi mà. |
| D9-03 | Marcus | "Technically I'm on the path. The knock is the question." | Về kỹ thuật thì anh đang ở trên lối đi. Tiếng gõ mới là câu hỏi. |
| — | (kể) | Bạn mở cửa. Marcus cầm một phong bì trống. | |
| D9-04 | Marcus | "I've got four hundred letters. Two hundred and six people said 'thank you for reading Dr. Lee's letter'. Forty said 'read mine'." | Anh có bốn trăm lá thư. Hai trăm lẻ sáu người nói "cảm ơn vì đã đọc thư của bác sĩ Lee". Bốn mươi người nói "đọc thư của tôi đi". |
| D9-05 🔒 | Marcus | "And one wrote: 'That letter was somebody's. Was it hers?' I can't answer that. You can." | Và một người viết: "Lá thư đó là của ai đó. Của cô ấy phải không?" Anh không trả lời được. Em thì được. |

(Khóa D9-05: **"somebody's / hers"**; nuốt chữ.)

| Chọn | Bạn nói | Việt | Điểm | Marcus đáp |
|---|---|---|---|---|
| a ✔ | "It was mine. It was somebody's. It was me." | Là của em. Của ai đó. Là em. | 20, `mar-asked-first` | "Then I'll ask first. Every time. May I tell them it was yours? One word. Yes or no?" / Vậy anh sẽ hỏi trước. Lần nào cũng thế. Anh nói với họ là của em được không? Một chữ thôi. Có hay không? |
| b ✘ | "It was nobody's. It was from a listener." | Không phải của ai. Là của một thính giả. | −5 | "Hers. I said hers. Was it hers? Was it yours?" / Của em ấy. Anh nói của em ấy. Có phải của em không? (*careful*) |
| c ○ | "Read the next one. Whatever you want." | Đọc lá tiếp theo đi. Anh muốn gì cũng được. | 5, `mar-read-again` | "No. No. I'm not going to. Not that." / Không. Không. Anh sẽ không. Không phải kiểu đó. (nhưng cờ vẫn đặt) |

| # | Ai | English | Việt |
|---|---|---|---|
| D9-06 | Marcus | "May I read the first one. The bus one. On the fair day." | Anh đọc lá đầu tiên được không. Lá xe buýt. Vào ngày hội chợ. |
| D9-07 | Bạn | "That isn't mine to say." | Em đâu có quyền nói chuyện đó. |
| D9-08 | Marcus | "No. It's his. Will you carry the question? I can't go down." | Không. Nó của cậu ấy. Em mang câu hỏi giúp anh được không? Anh không xuống được. |
| D9-09 | Bạn | "I'll carry it." | Em sẽ mang. |

*Thế giới sau D9:* Marcus bắt đầu mỗi chương trình bằng "A question before we start": một thính giả. Anh hỏi người nghe trước khi nhắc họ. Kit ghi chú vào sổ: "First time. Twenty years."

---

## 12. Hẹn hò 10: Tom và lời xin phép

Bạn xuống thị trấn, tìm Tom (người đã quen ở Act I). Nhớ: Tom không được biết về chiếc hộp giày. Bạn không nhắc chuyện hộp. Bạn chỉ hỏi một chuyện.

| # | Ai | English | Việt |
|---|---|---|---|
| D10-01 | Tom | "Hello! Is it about the fair? We've got the stage and the rope and nine ducks." | Chào! Chuyện hội chợ à? Mình có sân khấu, có dây thừng, và chín con vịt. |
| D10-02 | Bạn | "A question, Tom. From the radio. Marcus wants to read something at the fair. If you say yes." | Một câu hỏi, Tom. Từ đài. Marcus muốn đọc một thứ ở hội chợ. Nếu cậu đồng ý. |
| D10-03 | Tom | "Something of mine?" | Là của mình à? |
| D10-04 | Bạn | "He didn't say what. He said: four lines, and a bus." | Anh ấy không nói cái gì. Anh ấy nói: bốn dòng, và một cái xe buýt. |
| — | (kể) | Tom đứng rất yên. Rồi cậu bật cười như một người đã nhẹ đi. | |
| D10-05 | Tom | "That's… I drew it with a purple crayon. It's a terrible bus." | Cái đó... mình vẽ bằng bút sáp tím. Một cái xe buýt tệ hại. |
| D10-06 | Tom | "Tell him yes. Tell him… tell him I always hoped. I never knew." | Nói với anh ấy là đồng ý. Nói với anh ấy... mình luôn hy vọng. Mình chưa bao giờ biết. |

**Lựa chọn**:

| Chọn | Bạn nói | Việt | Điểm | Cờ |
|---|---|---|---|---|
| a ○ | "I'll tell him. Word for word." | Mình sẽ nói với anh ấy. Từng chữ. | 20 | `mar-tom-yes` |
| b ○ | "Do you want to tell him yourself? At the fair?" | Cậu muốn tự nói với anh ấy không? Ở hội chợ? | 15 | `mar-tom-yes` (Tom: "Maybe. Maybe not yet.") |
| c ○ | (Nói tiếp, nhưng nhỡ lời:) "He has your letters. All of them." | Anh ấy giữ hết thư của cậu. Tất cả. | −15 | Tom lặng đi: "…A shoebox?" Kit ghi nhận (canon vi phạm nhẹ: Tom "must not know"). Cờ `mar-shoebox-leaked` đặt; Marcus, hôm sau, chỉ nói "It's all right. It's all right." |

*(Đường c dùng để thử người chơi, không thưởng điểm; nó cho đoạn "Kit không nói với bạn trong một tuần".)*

| # | Ai | English | Việt |
|---|---|---|---|
| D10-07 | Bạn | (qua điện thoại, tới Marcus) "He said yes. Word for word: 'I always hoped. I never knew.'" | Cậu ấy đồng ý. Từng chữ: "Mình luôn hy vọng. Mình chưa bao giờ biết." |
| — | (kể) | Ở đầu dây bên kia không có tiếng gì. Đồng hồ trong phòng thu tích tắc. Bạn đếm tới mười hai. | |
| D10-08 | Marcus | "Thank you. I'm… I'm going to put the kettle on. It's a thing I do." | Cảm ơn em. Anh... anh đi bật ấm đun. Anh làm vậy. |

*Thế giới sau D10:* trên bản đồ, một dây đỏ nối phòng thu Bay FM và sân khấu hội chợ. Marcus đi xuống thị trấn lần đầu tiên (xem phần chương 2).

---

## 13. Hẹn hò 11: chuyến xe buýt xuống thị trấn

Chuyến xe số 9, sáng sớm. Marcus ngồi cạnh cửa sổ, tay giữ chặt một phong bì.

| # | Ai | English | Việt |
|---|---|---|---|
| D11-01 | Marcus | "I've not been on a bus since I was fifteen." | Anh chưa đi xe buýt từ năm mười lăm tuổi. |
| D11-02 | Bạn | "You'll be fine." | Anh sẽ ổn thôi. |
| D11-03 | Marcus | "Everybody says that to people about to speak. It isn't a comfort." | Ai cũng nói thế với người sắp phát biểu. Đó không phải là an ủi. |
| — | (kể) | Qua cửa sổ, những nóc nhà Westbay chạy lùi. Marcus nhìn mãi không rời mắt khỏi một đường phố. | |
| D11-04 | Marcus | "That's the corner. The fourteen-step one. It looks smaller from here." | Góc phố đó. Cái mười bốn bước. Nhìn từ đây nó nhỏ hơn. |
| D11-05 | Marcus | "I'm going to be sick. It's fine. It's quite normal." | Anh sắp buồn nôn. Không sao. Bình thường thôi. |

**Lựa chọn**:

| Chọn | Bạn làm / nói | Việt | Điểm | Marcus đáp |
|---|---|---|---|---|
| a ○ | *(Đưa anh viên kẹo gừng.)* "Count the stops instead." | (Đưa viên kẹo gừng.) Đếm trạm đi. | 20 | "Seven. Seven stops. …I'll be sick at six." / Bảy. Bảy trạm. ...Anh sẽ buồn nôn ở trạm sáu. |
| b ○ | "We can go back." | Mình quay lại cũng được. | 10 | "No. No. If I go back now, I won't come out again." / Không. Không. Nếu quay lại bây giờ, anh sẽ không bao giờ ra nữa. |
| c ○ | "Tell me the first letter. All four lines." | Đọc cho em nghe lá thư đầu tiên. Cả bốn dòng. | 15 | "Not yet. It isn't mine. …Dear Marcus. Are you real? I'm Tom. I have a bus." (anh dừng) "That's… that's three." / Chưa được. Nó không phải của anh. ...Gửi Marcus. Bạn có thật không? Mình là Tom. Mình có một cái xe buýt. ...Là ba dòng. |

---

## 14. Cầu hôn: hai kết, một "chưa"

Hội chợ ở thị trấn, chiều, sau khi Tom đã đứng cạnh. Sân khấu nhỏ, một cái micro không dây. Đây là lần đầu tiên Marcus lên sân khấu mà không có phòng thu sau lưng.

### 14.1 Kết bình thường (giữ nguyên, cầu hôn cũ)

| # | Ai | English | Việt |
|---|---|---|---|
| P-01 ♻ | Marcus | "Good evening. I've unplugged the microphone. This one's off the record." | Chào buổi tối. Anh rút micro ra rồi. Chuyện này không lên sóng. |
| P-02 ♻ | Marcus | "I rehearsed a speech. It was eleven pages. I've forgotten all of it." | Anh đã tập một bài phát biểu. Mười một trang. Anh quên sạch. |
| — ♻ | (kể) | Marcus lấy trong túi ra một chiếc hộp nhỏ. | |
| P-03 ♻ | Marcus | "Will you… um. Marry me? I said 'um'. Once. In twenty years. Remember it." | Em lấy... ờ... anh nhé? Anh nói "ờ". Một lần. Trong hai mươi năm. Nhớ lấy nhé. |
| P-04 ♻ | Bạn | "Yes, Marcus. Say that on air." | Có, Marcus. Nói chuyện đó trên sóng đi. |

### 14.2 Kết đẹp (≥ 70 %, và `mar-asked-first`, `mar-tom-yes`)

| # | Ai | English | Việt |
|---|---|---|---|
| G-01 | Marcus | (không micro, nhỏ) "Before I begin, may I ask you something? May I say something about you, to them?" | Trước khi bắt đầu, anh hỏi em một câu được không? Anh nói về em với mọi người được không? |
| G-02 | Bạn | "Yes." | Được. |
| G-03 | Marcus | (cầm micro, giọng sóng) "Good afternoon, Westbay. I have never been down here. I'd like to read you a letter." | Chào buổi chiều, Westbay. Tôi chưa từng xuống đây. Tôi muốn đọc cho mọi người một lá thư. |
| G-04 | Marcus | (đọc) "'Dear Marcus. Are you real? I'm Tom. I have a bus. It's purple.'" | "Gửi Marcus. Bạn có thật không? Mình là Tom. Mình có một cái xe buýt. Nó màu tím." |
| G-05 | Marcus | "I wrote back four words. I've written back four words, every month, for twenty-one years." | Tôi viết lại bốn chữ. Tôi viết lại bốn chữ mỗi tháng, hai mươi mốt năm. |
| — | (kể) | Ở hàng ghế đầu, Tom khóc không che mặt. Kit đứng sau với cái máy ghi âm, tay run. | |
| G-06 | Marcus | "Tom. Yes. I'm real." | Tom. Đúng. Tôi có thật. |
| G-07 | Marcus | (quay sang bạn, bỏ micro, nhỏ) "And I'm going to ask you one more thing. Off the record. Marry me?" | Và anh sẽ hỏi em thêm một điều. Không lên sóng. Em lấy anh nhé? |
| G-08 | Bạn | "Marcus, yes. And ask me twice, so Kit hears." | Marcus, có. Và hỏi em hai lần, để Kit nghe. |
| G-09 | Marcus | "Marry me. Marry me." | Lấy anh nhé. Lấy anh nhé. |
| G-10 | Marcus | "Um." (chỉ một lần) | Ờ. |

### 14.3 Kết "chưa" (< 40 % hoặc `mar-read-again`)

| # | Ai | English | Việt |
|---|---|---|---|
| L-01 | Marcus | (nhỏ) "I've got a box. I've got nine words. I don't think I should say them yet." | Anh có một chiếc hộp. Anh có chín chữ. Anh nghĩ anh chưa nên nói. |
| L-02 | Bạn | "Why?" | Sao vậy? |
| L-03 | Marcus | "Because I read your letter. Without asking. And I know what that does." | Vì anh đã đọc thư của em. Khi chưa hỏi. Và anh biết nó làm gì. |
| L-04 | Marcus | "So I'm asking: may I ask you again? At the fair after this one." | Nên anh hỏi: anh hỏi lại em được không? Ở hội chợ năm sau. |
| L-05 | Bạn | "Ask." | Hỏi đi. |

---

## 15. Buổi bù (sau "chưa")

**Mend 1: "Tách trà không có micro"**: Marcus tới nhà bạn mang trà; anh không nói gì trong mười lăm giây dài, tới mười lăm.

| # | Ai | English | Việt |
|---|---|---|---|
| M1-01 | Marcus | "I've timed it. Fifteen seconds of silence. I'd like you to count." | Anh bấm giờ rồi. Mười lăm giây im lặng. Anh muốn em đếm. |
| M1-02 🔒 | Marcus | (nhỏ) "Fifty seconds would be braver. I'm working up to it." | Năm mươi giây thì dũng cảm hơn. Anh đang tập dần. |

| Chọn | Bạn nói | Việt | Điểm | Marcus đáp |
|---|---|---|---|---|
| a ✔ | "Fifty? Okay. Next time, fifty." | Năm mươi à? Được. Lần sau, năm mươi. | 15 | "Fifty. I'll write it on the calendar. In pencil." / Năm mươi. Anh ghi lên lịch. Bằng bút chì. |
| b ✘ | "Fifteen's plenty. Don't overdo it." | Mười lăm là đủ rồi. Đừng cố quá. | −5 | "Fifty. I said fifty. Slowly. Fif-ty." / Năm mươi. Anh nói năm mươi. Chậm thôi. Năm-mươi. (*careful*) |

**Mend 2: "Một câu hỏi trước chương trình"**: Marcus hỏi bạn có đồng ý để anh nhắc tên bạn trên sóng; bạn nói "Yes", và anh nói tên bạn đúng một lần, trên sóng, lần đầu.

| # | Ai | English | Việt |
|---|---|---|---|
| M2-01 | Marcus | "Before tonight's show, a question. May I say your name on air?" | Trước chương trình tối nay, anh hỏi một câu. Anh nói tên em trên sóng được không? |
| M2-02 | Bạn | "Once." | Một lần. |
| M2-03 | Marcus | "Once. I'll write it on my hand." | Một lần. Anh viết lên tay. |

---

## 16. Hẹn lại (sau chia tay): "Lá thư không gửi"

| # | Ai | English | Việt |
|---|---|---|---|
| A1-01 | Marcus | (qua điện thoại) "Good evening. This isn't being recorded. I wanted to be the one to ring." | Chào buổi tối. Cuộc gọi này không ghi âm. Anh muốn là người gọi trước. |
| A1-02 | Marcus | "I've written a letter. I'm not going to send it. I'm going to read it to you. May I?" | Anh viết một lá thư. Anh không gửi. Anh đọc cho em nghe. Được không? |
| A1-03 | Bạn | "Read it." | Đọc đi. |
| A1-04 | Marcus | "'Dear you. I'm sorry. That's the whole letter.'" | "Gửi em. Anh xin lỗi. Hết thư." |
| A1-05 | Bạn | "That's four words." | Có bốn chữ. |
| A1-06 | Marcus | "I've had practice." | Anh đã luyện nhiều rồi. |

---

## 17. Bị bắt gặp đang hẹn nhiều người: "Bốn chữ"

Marcus không bao giờ nổi giận. Anh gửi một bưu thiếp.

| # | Ai | English | Việt |
|---|---|---|---|
| F-01 | Marcus | (qua điện thoại, giọng thường) "Good evening. I've heard something. I'm not going to say what I've heard." | Chào buổi tối. Anh có nghe một chuyện. Anh sẽ không nói là chuyện gì. |
| F-02 | Marcus | "May I say what I'd like? Not into a microphone. To you." | Anh nói điều anh muốn được không? Không qua micro. Với em. |
| F-03 | Marcus | "I've received a great many letters in my life. I know what a person sounds like when she's writing to two people." | Anh nhận được rất nhiều thư trong đời. Anh biết một người nghe ra sao khi cô ấy đang viết cho hai người. |
| F-04 | Marcus | "I'll write you a postcard. Four words." | Anh sẽ viết cho em một tấm bưu thiếp. Bốn chữ. |
| — | (kể) | Sáng hôm sau, bưu thiếp tới: "Please tell me first. Marcus." Bạn đếm: bốn chữ. | |

| Chọn | Bạn nói | Việt | Điểm | Marcus đáp |
|---|---|---|---|---|
| a ○ | "I'm sorry. I'll tell you first, next time." | Em xin lỗi. Lần sau em sẽ nói với anh trước. | 10 | "Thank you. That's the whole letter." / Cảm ơn em. Hết thư. |
| b ○ | "It isn't serious." | Không nghiêm túc đâu. | −10 | (kể) Anh không đáp. Đêm đó đài phát một bài nhạc dài tới mức Kit phải hỏi: "Is he alright?" |
| c ○ | "Who told you?" | Ai nói với anh? | 0 | "Nobody told me. It's a small town. I listen for a living." / Không ai nói. Là thị trấn nhỏ. Anh nghe để kiếm sống. |

**Nếu người kia là Tom:** Thư của Tom tới tuần đó có tên bạn. Marcus không nói gì với bạn. Anh viết lại cho Tom một bưu thiếp: "Take care of her. Marcus." (Bạn thấy trên bàn Kit. Kit nhìn đi chỗ khác.)

*Thế giới sau F:* hộp thư không còn thư của bạn tuần đó. Marcus không đọc lại thư nào trên sóng thêm một tháng.

---

## 18. Lời thề trên phố biển

| # | Ai | English | Việt |
|---|---|---|---|
| — ♻ | (kể) | Tom lên xe buýt từ thị trấn. Kit mang theo một cái micro, đứng cạnh Marcus. | |
| V-01 ♻ | Marcus | "Good afternoon. Not on air. Not on tape. Just here." | Chào buổi chiều. Không lên sóng. Không ghi âm. Chỉ ở đây. |
| V-02 ♻ | Marcus | "I promise to answer you in the room. Always the room." | Anh hứa đáp lời em ở trong phòng. Luôn là trong phòng. |
| V-03 ♻ | Bạn | "I promise to write you a letter every month. Short and true." | Em hứa viết cho anh một lá thư mỗi tháng. Ngắn và thật. |
| V-04 | Marcus | "And I promise to ask before I read one. Out loud, I mean." | Và anh hứa hỏi trước khi đọc. Ý anh là đọc thành tiếng. |
| V-05 ♻ | Kit | "I've got a tape of the whole thing. Don't worry. I won't play it." | Tôi có cuốn băng ghi cả buổi. Đừng lo. Tôi sẽ không phát đâu. |
| V-06 | Tom | "I brought the bus." (giơ một bức vẽ tím) | Mình mang cái xe buýt tới. |
| V-07 | Marcus | "Thank you, Tom. Four lines, and a bus." | Cảm ơn Tom. Bốn dòng, và một cái xe buýt. |

---

## 19. Ngày thường (daily)

Giữ ♻ **sáu** cảnh hiện tại (áo len co, bài luyện lưỡi, thư của Tom có tên bạn ba lần, bài hát tặng, đường dây số ba, tối yên tĩnh ở nhà, bánh bao muộn): = 17 dòng + 4 câu đáp ♻. Bỏ **daily-4 (bài hát tặng)** nếu trùng với "Postbag" (xem unsure). Thêm bốn cảnh:

**Daily-8: "Mười bốn bước"**

| # | Ai | English | Việt |
|---|---|---|---|
| N1-01 | Marcus | "Twenty-three steps today. A personal best. I stopped at the bakery." | Hôm nay hai mươi ba bước. Kỷ lục cá nhân. Anh dừng ở tiệm bánh. |
| N1-02 | Bạn | "Did you talk to anyone?" | Anh có nói chuyện với ai không? |
| N1-03 | Marcus | "I said 'Good morning'. She said 'You're the radio man'. I said 'Not here.'" | Anh nói "Chào buổi sáng". Bà ấy nói "Cậu là người của đài". Anh nói "Ở đây thì không." |

**Daily-9: "Hộp thư thứ hai"**

| # | Ai | English | Việt |
|---|---|---|---|
| N2-01 | Marcus | "A listener wrote: 'Say something that isn't on the schedule.'" | Một thính giả viết: "Nói điều gì đó không có trong lịch đi." |
| N2-02 | Marcus | "I said: Good night, Westbay. That's all. It wasn't on the schedule." | Anh nói: Chúc ngủ ngon, Westbay. Thế thôi. Nó không có trong lịch. |

**Daily-10: "Postcard bốn chữ"**

| # | Ai | English | Việt |
|---|---|---|---|
| N3-01 | Marcus | "I sent Tom a postcard. Four words. 'Thank you. Still here.'" | Anh gửi Tom một tấm bưu thiếp. Bốn chữ. "Cảm ơn. Vẫn đây." |
| N3-02 | Marcus | "He wrote back five. 'Of course you are. Tom.' It's the longest anyone's written me." | Cậu ấy viết lại năm chữ. "Tất nhiên rồi. Tom." Là lời dài nhất ai từng viết cho anh. |

**Daily-11: "Kit nói một câu"**

| # | Ai | English | Việt |
|---|---|---|---|
| N4-01 | Kit | "Marcus took the call himself on line three. I didn't have to patch it." | Marcus tự nghe máy ở đường dây số ba. Tôi không phải nối. |
| N4-02 | Marcus | "I don't know what I'm doing. I do it anyway. That's all I've got." | Anh không biết mình đang làm gì. Anh vẫn làm. Anh chỉ có thế. |

Dòng mới ngày thường: 20 (+ ♻).

---

## 20. Điện thoại (khi đã cưới)

Giữ ♻ bốn cảnh hiện tại (`marcus-phone-1..4`: 15 dòng + 3 câu đáp). Thêm hai:

**Phone-5: "Postbag, đêm nay"**

| # | Ai | English | Việt |
|---|---|---|---|
| T5-01 | Marcus | "Postbag's tonight. I'm going to read your note. May I?" | Postbag tối nay. Anh định đọc lời nhắn của em. Được không? |
| T5-02 | Bạn | "Which one?" | Lá nào? |
| T5-03 | Marcus | "The one that says 'put the kettle on.' It's not private. I checked." | Lá viết "đun ấm nước đi". Không phải riêng tư. Anh kiểm tra rồi. |

**Phone-6: "Anh ở nhà"**

| # | Ai | English | Việt |
|---|---|---|---|
| T6-01 | Marcus | "I'm home. Not the studio. Home." | Anh ở nhà. Không phải phòng thu. Nhà. |
| T6-02 | Bạn | "How is it?" | Sao rồi? |
| T6-03 | Marcus | "Very quiet. I'm counting. Fifty-two seconds. Fifty-three." | Rất yên. Anh đang đếm. Năm mươi hai giây. Năm mươi ba. |

---

## 21. Đời sống vợ chồng, ba chương

**Chương 1: "Một lá thư mỗi tháng"**

| # | Ai | English | Việt |
|---|---|---|---|
| S1-01 | Marcus | "Your letter came. Four lines. I'm going to read it in the kitchen. Aloud. To the kettle." | Thư của em tới rồi. Bốn dòng. Anh sẽ đọc trong bếp. Thành tiếng. Cho cái ấm đun nước. |
| S1-02 | Marcus | "Is that allowed?" | Như vậy được không? |

**Chương 2: "Anh nhận cuộc gọi"** (một thính giả gọi vào đường dây số ba, bạn nhận máy thay)

| # | Ai | English | Việt |
|---|---|---|---|
| S2-01 | Walt | "Is Marcus there? I've been listening forty years. I just want to say… never mind." | Marcus có đó không? Tôi nghe đài bốn mươi năm. Tôi chỉ muốn nói... thôi bỏ đi. |
| S2-02 | Bạn | "Say it, Walt. He'd like to hear it." | Nói đi, Walt. Anh ấy muốn nghe. |
| S2-03 | Walt | "You're the best thing on the radio. Better than the shipping forecast." | Anh là điều hay nhất trên đài. Hay hơn cả bản tin hàng hải. |
| S2-04 | Marcus | (cầm máy, nhỏ) "Walt. Thank you. Say again? …Forty years. Thank you." | Walt. Cảm ơn. Nói lại được không? ...Bốn mươi năm. Cảm ơn bác. |

(Walt: nhân vật mới, giọng trình duyệt.)

**Chương 3: "Nếu Coastline gọi" (chỉ sau Act III)**

| # | Ai | English | Việt |
|---|---|---|---|
| S3-01 | Marcus | "Coastline rang. National. A morning show. Four million listeners." | Coastline gọi. Toàn quốc. Một chương trình buổi sáng. Bốn triệu thính giả. |
| S3-02 | Bạn | "What did you say?" | Anh nói sao? |
| S3-03 | Marcus | "I said I'd ask my wife." | Anh nói anh sẽ hỏi vợ. |
| S3-04 | Bạn | "That's a yes." | Vậy là đồng ý. |
| S3-05 | Marcus | "It's a question. The first one I've asked someone. About me." | Là một câu hỏi. Câu đầu tiên anh hỏi ai đó. Về anh. |

(Cảnh chương 3 chỉ có khi cờ Coastline (Act III) đã đặt; không có đáp án sẵn, cho người chơi tự chọn trong code sau: để ngỏ.)

---

## 22. Thế giới thay đổi thế nào

| Sau | Thay đổi |
|---|---|
| D1 | Bàn đèn lồng xanh của Sol thành bàn của hai người |
| D2 | Marcus ngồi im tới bảy giây trên sóng |
| D3 | Cả phố biết "một người bạn"; Mei hỏi thăm; chương trình có Postbag |
| D4 | Bưu thiếp bốn chữ mỗi sáng sau thư |
| D5 | Marcus đi xa góc phố hơn một bước mỗi lần |
| D6 | Mei kể "nó đọc mười một lần" |
| D8 | Thành phố nghe được thư của bạn; Mei gọi bạn "my poet"; hai trăm thư mới |
| D9 | Mỗi chương trình bắt đầu bằng "A question before we start" |
| D10 | Dây đỏ nối phòng thu và sân khấu hội chợ; Marcus xuống thị trấn |
| Cầu hôn đẹp | Marcus đọc lá thư đầu của Tom ở hội chợ; Kit ghi âm lần đầu một lời Marcus nói ngoài đài |
| Chia tay | Marcus không đọc thư của ai trên sóng một tháng |

---

## 23. Số liệu

Đếm bằng script từ các bảng ở trên (dòng thoại trong bảng = 162; 43 phương án, mỗi phương án có câu của bạn và câu đáp).

| | Dòng |
|---|---|
| Dòng thoại trong bảng (không kể "(kể)") | 162 (Marcus 108, bạn 35, Mei 7, Tom 5, Kit 3, Dot 2, Walt 2) |
| Dòng kể "(kể)" (không phát) | 18 |
| Phương án chọn + câu đáp | 43 + 43 |
| **Tổng câu tiếng Anh nói thành tiếng** | **≈ 248** (hôm nay: 92) |
| Giữ nguyên văn ♻ | 23 dòng bảng + 3 phương án và 3 câu đáp ≈ 29 |
| **Clip mới cần** | **≈ 219** |
| Câu chìa khóa 🔒 | 6 trong bảng + các cặp ở bảng chọn ≈ 9 |
| Giọng trình duyệt (không clip) | Dot 2, Walt 2 |

**Thấp hơn mục tiêu** (chưa tới 300): tuyến này nhiều cảnh nói nhỏ và im lặng. Nếu mày muốn đủ độ dày như Priya, thêm 2 buổi hẹn (đi tàu thủy với Kit; một đêm ở nhà Marcus) sau khi mày duyệt hướng.

---

## 24. Tao chưa chắc chỗ nào

1. **Cơ chế "giọng nhỏ"**: các câu 🔒 đều là lời thì thầm nuốt chữ. TTS ("clips" của Gemini) có thể không nuốt chữ đủ tự nhiên khi hướng dẫn style; cần thử một clip trước khi tạo cả bộ. Nếu không được, đổi sang cặp khác (ten/thirty vẫn nghe rõ).
2. **Tom nói** (D10, G, V): Tom có giọng thị trấn (Umbriel) nhưng Tom ở trong cảnh Westbay. Canon: "town residents rarely speak in Westbay scenes". Nếu mày không muốn Tom nói, đổi thành Marcus kể.
3. **D8, Marcus đọc thư**: bản thân hành động này có thể coi là "Marcus phản bội". Tao cố ý để người chơi chọn phản ứng (a/b/c) chứ không chấm điểm cứng. Nếu mày muốn nặng hơn, đường (a) có thể mở D9 "xin lỗi" thay vì "hỏi trước".
4. **Đường c ở D10** (nhỡ lời "shoebox") vi phạm canon "Tom must not know": đã để như một nhánh sai, có hậu quả ("A shoebox?"). Nếu mày muốn cứng thì bỏ nhánh này.
5. **Dot, Walt**: nhân vật mới, giọng trình duyệt. Có thể đổi thành người có sẵn (Mei, Gus), nhưng "forty years listener" hợp với một ông già mới hơn.
6. **Coastline** ở chương 3: canon nói Coastline đang bán Bay FM. Tao dùng "Coastline gọi toàn quốc" như thể họ là một đài lớn; mâu thuẫn nhẹ (họ đang bán, không phải mua). Cần mày chọn: đổi thành "National Radio", hoặc bỏ chương 3.
7. **Số bước (14 → 15 → 16 → 22 → 23)**: nhất quán trong tuyến nhưng chưa so với cảnh Act I nói số bước.
8. **Daily-4 cũ (bài hát tặng)**: tao chưa quyết giữ hay bỏ; có thể trùng cảm giác với D8.
9. **Dòng "Kit nhận ra trên sóng" (D2)** là một câu kể, không có thoại.

---

## 25. Tên và chi tiết mới bịa

- **Lá thư đầu tiên của Tom** có đúng 4 dòng và một xe buýt **màu tím**, viết bằng bút sáp ("Dear Marcus. Are you real? I'm Tom. I have a bus. It's purple." là bản chữ dựa vào "four lines and a drawing of a bus" của canon).
- **Marcus trả lời bằng bưu thiếp bốn chữ**, mỗi tháng, hai mươi mốt năm. (Canon: hai mươi năm trên sóng; hai mươi mốt năm thư vì thư đầu từ khi họ chín tuổi, Marcus bắt đầu phát sóng muộn hơn.)
- **Marcus đếm bước**: mười bốn từ phòng thu tới góc phố; đi xa dần tới hai mươi ba.
- **Postbag**: đoạn nhận thư thính giả trong chương trình Bay FM.
- **Mei đếm số lần Marcus đọc lại thư (mười một)**; Mei nhận Kit là "người giữ im lặng".
- **Dot và Walt**: thính giả gọi vào, mới, giọng trình duyệt.
- **Marcus không đi xe buýt từ năm mười lăm tuổi.**
- **Chiếc áo len mẹ đan co lại** (canon: áo len từ mười bốn tuổi; tao thêm mẹ đan).
- **Anh không bao giờ đọc thư thành tiếng trước D8**: tạo ra để làm bước ngoặt.
- **Quy tắc "hỏi trước"** của Marcus sau D8.

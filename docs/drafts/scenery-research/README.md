# Cảnh vật 3D: vì sao phèn, sửa được tới đâu

> **Cập nhật 2026-12-23:** chủ app trả lời "Làm cả bốn", nên cả bốn gói giờ là game thật, không còn công tắc `?scenery`. Bản đang chạy, số đo mới và chỗ đã sửa thêm nằm ở `docs/town.md` §57. Phần dưới là bản nghiên cứu lúc còn thử, giữ để đối chiếu; số và ảnh trong đó là của bản thử.
>
> Ảnh của bản thử (`goi-*`, `gop-ca-bon`, `hien-tai`) và đồ nghề (`nguon`) không đưa vào repo, nên các link tới chúng ở dưới không mở được.
>
> Ảnh bản thật (trái là trước, phải là nay): [quảng trường trưa](ban-that/quang-truong-trua.webp) · [xóm nhà](ban-that/xom-nha.webp) · [rừng và nông trại](ban-that/rung-va-nong-trai.webp) · [quảng trường tối](ban-that/quang-truong-toi.webp) · [một con phố Westbay](ban-that/westbay-pho.webp).

## 1. Trả lời ngắn

Sửa được, khác hẳn, và không cần tải model hay texture nào. Tao đã dựng thật bốn gói trong game, bật tắt được từng gói. **Đề xuất làm cả bốn, theo thứ tự: đất → cây → sáng → nhà.** Hai gói đầu ăn phần lớn cái đẹp.

Hai giám khảo AI chấm 9 cặp ảnh đã xáo trộn, không biết tấm nào là mới: **cả 18 lượt đều chọn bản mới**, 5,9 và 6 điểm so với 3,3 và 3,5 (thang 10, so với game cosy bán ngoài thị trường). Tức là khá hơn hẳn, chưa phải đẹp ngang hàng bán. Hai người chê lá to, sắc cạnh và đường nhấp nhô; tao đã sửa hai cái đó sau khi chấm, chưa chấm lại.

Xem nhanh ba tấm (trái là hiện tại, phải là bật cả bốn):

- [Xóm nhà, chiều](gop-ca-bon/xom-nha-chieu.webp)
- [Quảng trường, tối](gop-ca-bon/quang-truong-toi.webp)
- [Phố chợ, trưa](gop-ca-bon/pho-cho-trua.webp)

Lúc viết bản này, bản thử chỉ chạy khi địa chỉ có `?scenery=…` và chỉ trong bản dev.

## 2. Vì sao đang phèn (nặng nhất trước)

Ảnh nằm trong [`hien-tai/`](hien-tai/). Code ở `src/features/town/three/scene/`, số dòng theo bản chưa sửa. Thứ tự này do một AI chấm ảnh mà không đọc code, tao soi lại rồi giữ.

| # | Lỗi | Ảnh | Chỗ trong code |
|---|---|---|---|
| 1 | Cỏ là một mảng xanh trơn, chiếm khoảng nửa màn hình, lác đác vài nhúm cỏ lẻ | `ven-ho-trua` | `terrain.ts:141` `grassOf`, `layout.ts:85` `tufts` |
| 2 | Lối đi răng cưa theo ô vuông, lát đá bát giác to bằng cái mâm | `xom-nha-chieu` | `terrain.ts:185` |
| 3 | Cây là bong bóng trơn cắm que | `quang-truong-trua` | `nature.ts:20` `treeGeometry` |
| 4 | Sân lát ô to, nhạt, trống (bến xe Westbay nặng nhất) | `wb-ben-xe-trua` | `terrain.ts:240` |
| 5 | Màu tươi nguyên, nắng gắt, bóng đen kịt. Westbay có bộ chỉnh màu theo giờ, **thị trấn thì không** | `quang-truong-trua` | `world3d.ts:826` `NO_GRADE`, `palette3d.ts:84` |
| 6 | Nhà, ghế như đặt hờ lên cỏ, không có bóng chân tường | `xom-nha-chieu` | không có ở đâu cả |
| 7 | Ao như hồ bơi: bờ dựng đứng, sỏi đều tăm tắp, tối thành hố đen | `ven-ho-toi` | `terrain.ts:331` (bờ), `sea.ts` (ao vẽ chung vật liệu với biển) |
| 8 | Đêm chỉ là ban ngày vặn tối, đèn đường không rọi xuống đất | `quang-truong-toi` | `palette3d.ts:97`, `world3d.ts:276` (vũng sáng chỉ có ở Westbay) |
| 9 | Lỗi thấy rõ: chim là hai tấm ván xám sải bằng người, phao biển nổi giữa ao làng | `ven-ho-trua` | `birds.ts:30`, `seaLife.ts:39` |

Đang ổn, nên giữ: dáng nhà, sạp mái sọc, chậu hoa, dây đèn, bóng dài buổi sáng, toàn cảnh đảo.

## 3. Bốn gói đã dựng

Tất cả vẽ bằng code. Bản đồ đi lại, vị trí nhà, người, luật chơi giữ nguyên.

| Gói | Làm gì | Ảnh trước/sau |
|---|---|---|
| 1. **Đất** (`dat`) | Lối đi bo tròn, viền đất, đá nhỏ; quảng trường lát vòng tròn có dải gạch đỏ; cỏ có nét; chân nhà và gốc cây có bóng; sân Westbay lát gạch so le | [quảng trường](goi-1-dat/quang-truong-trua.webp), [xóm nhà](goi-1-dat/xom-nha-chieu.webp) |
| 2. **Cây** (`cay`) | Tán có lá thật, thông xoè tầng, cỏ mọc bụi ở mép lối, gốc cây, chân tường; hoa mọc theo khóm cùng màu | [quảng trường](goi-2-cay/quang-truong-trua.webp), [xóm nhà](goi-2-cay/xom-nha-chieu.webp) |
| 3. **Sáng** (`sang`) | Nắng mật ong, bóng ngả tím nhạt, xa hơi mờ; đêm xanh đọc được, đèn rọi vũng vàng | [xóm nhà](goi-3-sang/xom-nha-chieu.webp), [tối](goi-3-sang/quang-truong-toi.webp) |
| 4. **Nhà** (`nha`) | Mái ngói vảy, tường ván; chim ra chim; bỏ phao trong ao | [quảng trường](goi-4-nha/quang-truong-trua.webp), [xóm nhà](goi-4-nha/xom-nha-chieu.webp) |

Bật cả bốn ở các góc khác: [ven hồ trưa](gop-ca-bon/ven-ho-trua.webp), [ven hồ tối](gop-ca-bon/ven-ho-toi.webp), [mưa](gop-ca-bon/quang-truong-mua.webp), [bình minh](gop-ca-bon/binh-minh.webp), [toàn cảnh](gop-ca-bon/toan-canh.webp), [điện thoại](gop-ca-bon/dien-thoai.webp). Westbay: [chiều](gop-ca-bon/wb-duong-chieu.webp), [ngã tư trưa](gop-ca-bon/wb-dai-hoc-trua.webp), [tối](gop-ca-bon/wb-duong-toi.webp), [bến xe](gop-ca-bon/wb-ben-xe-trua.webp).

### Hợp với giao diện mới không

Hợp. Lối đi và quảng trường giờ là màu kem, đất nung; bóng ngả tím nâu; đèn màu mật ong: cùng họ với nâu ca cao, giấy kem và nút vàng của giao diện đang vẽ. Cỏ lùi từ xanh chanh về xanh lá để khỏi chọi với khung nâu.

## 4. Giá phải trả

Đo cùng góc, cùng giờ, cửa sổ 1280×800. Số hình thay đổi vài phần trăm mỗi lần vì người và xe đi lại.

| | Hiện tại | Bật cả bốn |
|---|---|---|
| Tam giác mỗi khung, mức Cao, thị trấn (7 góc) | 546–967 nghìn | 736–1.246 nghìn (**+24 đến +36%**) |
| Tam giác mỗi khung, mức Cao, Westbay (3 góc) | 0,98–1,66 triệu | 1,14–2,05 triệu (**+16 đến +28%**) |
| Số lệnh vẽ mỗi khung | 144–425 | 144–377, coi như bằng |
| Tam giác, **mức Thấp**, quảng trường | 526 nghìn | **425 nghìn** |
| Tam giác, **mức Thấp**, Westbay | 690–800 nghìn | **628 nghìn** |
| Vẽ bằng CPU, mức Thấp (đo hộ cho máy không card) | 503 và 546 ms | 510 và 556 ms, coi như bằng |
| Card RTX 3060, mức Cao | 4,2–9,5 ms | 5,1–10,2 ms, nhiễu lớn, có thể nặng hơn chút |
| Tải thêm | | khoảng 10 kB code, không file ảnh |
| Bộ nhớ card | | khoảng 4 MB cho hai tấm hoa văn vẽ lúc mở game |

- Phần tăng gần như toàn bộ do **Cây**. Gói **Đất** một mình thì *giảm* 3–10% tam giác, vì bỏ được các phiến đá rời.
- **Mức Thấp nhẹ hơn hiện nay mà vẫn đẹp hơn:** [xem ảnh](gop-ca-bon/muc-thap.webp).
- Lúc mở thị trấn phải vẽ hai tấm hoa văn và rải cỏ: thêm khoảng 0,3 giây trên máy này, máy yếu sẽ lâu hơn vài lần. Khi làm thật phải chia nhỏ việc này ra sau màn chờ để máy không khựng.

## 5. Lộ trình: đẹp nhiều nhất trên công ít nhất

Mỗi bước tự đứng được, xem xong rồi mới làm bước sau.

1. **Đất.** Lợi nhất: đổi nửa màn hình mà còn vẽ ít hình hơn trước.
2. **Cây và cỏ.** Đổi dáng cả cảnh. Đây là bước duy nhất vẽ thêm hình đáng kể, nên phải có bản nhẹ cho mức Thấp.
3. **Sáng.** Ít code nhất, nhưng nắng cũng chiếu lên người nên mày phải nhìn mặt nhân vật rồi mới chốt.
4. **Nhà.** Rẻ, làm lẫn với sửa chim và phao.
5. **Phần chưa dựng**, theo thứ tự đáng làm: ao (bờ thoai thoải, lau sậy, đêm soi bóng đèn); hàng rào cây xén và cây trong vườn cổng vòm còn trơn, giờ lạc quẻ cạnh cây mới; cỏ Westbay buổi trưa còn gắt; nhà Westbay vẫn là hộp với mái phẳng một màu; mưa chỉ là vài vạch trắng.

**Mức đồ họa:** Đất, Nhà, Sáng bật ở mọi mức. Mức Thấp dùng dáng cây nhẹ ở mọi khoảng cách, một nửa số cây như hiện nay, một phần năm số bụi cỏ. Cây nhiều lá và cỏ đủ dày chỉ ở Cao trở lên. Bóng đổ của tán lá có từ Vừa, như hiện nay.

**Rủi ro:**

- Lá với đá nhỏ có thể lấp lánh khi máy quay di chuyển. Tao có cho hoa văn mờ dần theo khoảng cách, nhưng mới xem ảnh tĩnh.
- Tán lá xoè rộng che lối đi nhiều hơn ở góc dày cây của Westbay. Có thể phải bớt cây ở mép dưới màn hình.
- Nhân vật mặc màu be nên khó thấy hơn chút trên đường lát đá nhỏ.
- Điện thoại phải tính thêm hoa văn cho từng điểm ảnh ở mặt đất; phần này chưa đo.
- Westbay đã từng bị chê "xấu vãi" vì chỉnh màu, nên tao không đụng bộ màu của nó. Riêng gói Sáng có đổi nhẹ đèn chung.

## 6. Bộ hình có sẵn: mày quyết

Chưa tải gì. Tao thấy **chưa cần**. Nếu sau này muốn thêm đồ đạc hay kiểu nhà thì có hai bộ miễn phí hợp phong cách, giấy phép CC0 (dùng thoải mái, không phải ghi nguồn):

- [KayKit Forest Nature Pack](https://kaylousberg.itch.io/kaykit-forest): hơn 100 model cây, đá, cỏ; gói miễn phí 6,1 MB.
- KayKit City Builder Bits: hơn 32 model nhà phố; 4,6 MB.

Chỉ lấy khoảng chục model thì game nặng thêm cỡ 0,1–0,5 MB (ước lượng).

## 7. Học được từ game khác

- **Animal Crossing:** cỏ là hoa văn lặp nhỏ, không phải màu trơn; mép đường luôn bo ([nguồn](https://nookipedia.com/wiki/Grass)).
- **Alba:** bốn lớp đất trộn nhau, cỏ mọc theo quy tắc chứ không rải đều ([nguồn](https://www.ustwogames.co.uk/news/the-environment-art-of-alba-a-wildlife-adventure/)).
- **Townscaper, Bad North:** bóng chân tường nướng sẵn vào hình, không tính lúc chơi ([nguồn](https://x.com/OskSta/status/793557992931266561)).
- **Tiny Glade:** đẹp nhờ tính ánh sáng dội rất nặng, máy yếu không theo được; chỉ học màu trời và cách nén sáng.
- **Cozyverse:** trang đã đóng cửa (báo 410), không xem lại được.

## 8. Chưa biết, chưa thử

- Chưa ai chơi thử. Tất cả là **ảnh tĩnh**: chưa xem lá rung, cỏ rung, máy quay chạy, người đi qua bụi hoa.
- Ảnh vẽ trên card thật (RTX 3060 Laptop), không phải bằng phần mềm. **Chưa đo trên laptop yếu hay điện thoại thật**; ảnh điện thoại chỉ là cửa sổ nhỏ trên máy này.
- Trong nhà mới xem quán cà phê: không đổi gì. Các phòng khác chưa xem.
- Chưa xem bão, tuyết, bến cảng, bãi biển gần và cảnh bay toàn Westbay với bản thử.
- Mới chạy kiểm tra kiểu, lint và 19 file test liên quan, đều xanh. Chưa chạy toàn bộ test, chưa build bản phát hành.

## 9. Tự xem

Đứng trong thư mục worktree này (`D:\Test\nghe-noi-am-source\.claude\worktrees\scenery-research-1fc301`). Lần đầu, nối `node_modules` của bản chính vào (tao đã gỡ khi dọn):

```powershell
cmd /c mklink /J node_modules D:\Test\nghe-noi-am-source\node_modules
```

Bật server:

```powershell
npx vite -c docs/drafts/scenery-research/nguon/vite.thu.config.ts
```

Xem xong thì chỉ gỡ chỗ nối, đừng xoá cả thư mục:

```powershell
cmd /c rmdir node_modules
```

Server chạy rồi thì mở `http://127.0.0.1:5202/#/town`.

Script chụp và ghép ảnh ở [`nguon/`](nguon/). Code: `groundMap.ts`, `growth.ts`, `foliage.ts`, `surfaces.ts`, `villageLight.ts` trong `src/features/town/three/scene/`.

| 08/12/2026 | Dev | Khách đổi ý: thẻ ở mọi khối sản phẩm trang chủ (6 khối tượng trưng, Sản phẩm thực dưỡng, Hàng Việt nổi bật) quay về **cùng kiểu thẻ trang `/san-pham`** (thay thẻ khung nâu đất ở trên; bỏ `FramedCard`). Khối Sản phẩm thực dưỡng / Hàng Việt nổi bật dùng `ProductCard` (nhóm, tên, mô tả, giá, Thêm vào giỏ). Ô tượng trưng không có giá/mô tả → ảnh vuông + tên + nút "Xem sản phẩm" (mở `/san-pham` đã lọc), không bịa giá; không ghi nhãn nhóm trên từng ô vì cả dải cùng một nhóm (nhãn lặp – AGENTS §5). Lưới 2 → 3 → 4 cột như `ProductGrid`, tối đa 8 ô/dải |
| 08/12/2026 | Dev | Khách yêu cầu: 5 khối nhóm trang chủ (Hoa tươi, Trái cây tươi, Quà tặng và mâm lễ, Cây xanh và dụng cụ trồng cây, Thực phẩm dinh dưỡng) đổi từ ô tượng trưng sang **sản phẩm thật** (`ProductCard`, có giá + Thêm vào giỏ) lấy qua `getShowcaseProducts()`: bật demo nội bộ → chỉ món từ 4 file JSON (`data/demoProducts.ts`), tắt demo → sản phẩm minh họa (dữ liệu JSON là của shop khác, cấm lên web công khai – AGENTS §5). Số thẻ: Hoa 8; Trái cây chia 2 dải Trong nước / Nhập khẩu, mỗi dải tối đa 4; Quà tặng, Cây xanh (còn 1 dải), Dinh dưỡng 4. Bỏ nút "Xem thêm" ở tiêu đề dải (xem qua "Xem tất cả"). Tiêu đề + đoạn dẫn khối vẫn lấy từ `data/showcase.ts` |
| 08/12/2026 | Dev | Khách yêu cầu: điền giá cho mọi sản phẩm trong 4 file JSON. `hoa.json`, `cay_phong_thuy.json`, `thuc_pham_dinh_duong.json` đã đủ giá; `trai_cay.json` (441 món, nguồn không có giá) gán **giá ước tính** theo giá thị trường tham khảo 12/2026 (tra Google: siêu thị, báo, app giao hàng): tên có ghi giá ("300k", "3 trieu") dùng đúng số đó; còn lại theo loại + quy cách (trái cây theo kg, hộp/thùng/số trái; giỏ/hộp/khay/mâm theo phân khúc). Mỗi món đánh dấu `price_estimated: true`. `data/demoProducts.ts`: 16 món trái cây hết "Liên hệ báo giá" (món theo trái/chùm/hộp quy đổi từ giá/kg). TODO(xac-nhan): bảng giá thật của Ngọc An |
| 08/12/2026 | Dev | Khách yêu cầu: thêm vào `public/trai_cay.json` nhóm nguồn "Ngọc An Farmers Market" – 9 món trái cây Việt lấy từ ngocanfarmers-market.vercel.app/danh-muc/trai-cay (id 464–472): tên, giá, đơn vị, xuất xứ, nhãn đúng như trang (giá thật của trang, không ước tính). Trang ghi 14 sản phẩm nhưng chỉ hiển thị 9. Ảnh tải về `public/images/trai-cay/ngocan/` (WebP) – license chưa rõ, xem IMAGE_CREDITS. Sau đó khách yêu cầu hiện trên web: thêm 9 món vào `data/demoProducts.ts` (id `d-tc-na-464…472`, nhóm con Trái cây trong nước, slug thêm hậu tố `-ngoc-an` tránh trùng) → hiện ở `/san-pham` và khối Trái cây tươi trang chủ khi bật demo |
| 08/12/2026 | Dev | Khách yêu cầu: góc ảnh trang chi tiết sản phẩm đổi chứng nhận dạng chữ sang **logo** (`public/images/brands`, như thẻ sản phẩm) và bỏ nhãn "Mẫu"; chứng nhận chưa có logo (Xuất khẩu, Phát thải thấp) không hiện ở góc ảnh. Vẫn giữ dòng ghi chú "Biểu tượng chứng nhận trên ảnh là mẫu minh họa, chưa phải chứng nhận thật." cạnh giá (nơi duy nhất còn nói rõ là minh họa) |
| 08/12/2026 | Dev | Khách yêu cầu: bỏ dòng "Giá trên web là giá tham khảo, có thể thay đổi theo mùa." dưới lưới sản phẩm `/san-pham` (trang chủ, dải gợi ý trang chi tiết đã bỏ trước đó) → dòng này không còn ở đâu. Chữ "Giá tham khảo" cạnh giá trang chi tiết vẫn giữ (Q6, AGENTS §4) |
| 08/12/2026 | Dev | Khách yêu cầu: trang chi tiết sản phẩm có chứng nhận → dưới đoạn mô tả liệt kê từng chứng nhận kèm giải thích ngắn (`CERT_NOTES` trong `components/product/CertBadges.tsx`, cả loại chưa có logo như Xuất khẩu, Phát thải thấp). Chỉ là định nghĩa chung của chứng nhận, không thêm khẳng định về sản phẩm. TODO(xac-nhan): khách duyệt câu chữ |
| 08/12/2026 | Dev | Khách yêu cầu: nhãn **"Đặc sản vùng miền"** (logo `public/images/brands/brand6.webp`) cho trái cây tươi phù hợp – hiện ở góc ảnh thẻ sản phẩm và trang chi tiết, kèm giải thích trong mục mô tả. `CertId` thêm `dac-san-vung-mien`; `showCerts()` cho phép nhóm Trái cây tươi chỉ với nhãn này. Gắn cho món gắn với vùng trồng nổi tiếng: Xoài cát Cần Giờ, Măng cụt Lái Thiêu, Bưởi da xanh xuất khẩu (Bến Tre), Quýt hồng Lai Vung, Nhãn xuồng cơm vàng (Bà Rịa – Vũng Tàu), Thanh long ruột đỏ (Bình Thuận) (demo); Xoài cát Hòa Lộc, Bưởi da xanh ruột hồng (minh họa). Là nhãn, không phải chứng nhận → không gắn "Mẫu". TODO(xac-nhan): khách duyệt danh sách món và quyền dùng logo |
| 08/12/2026 | Dev | Khách yêu cầu: khối **"Sản phẩm tiêu biểu"** trang chủ ngay dưới khối 6 nhóm, gồm 2 món trong `public/signature.json` (Gạo ST25 Neptune túi 5kg – Lotte Mart; Tỏi đen HVQY 500g – Chiaki). Sửa đường dẫn ảnh JSON sang `/images/signature/`. 2 món thêm vào `data/demoProducts.ts` (gạo → Bột, ngũ cốc, các loại hạt; tỏi đen → Dinh dưỡng đặc biệt), dùng `ProductCard`, lưới 2 cột, nền `sand`. Dữ liệu của shop khác → **chỉ demo nội bộ**: tắt demo thì khối tự ẩn. Không hiện giá gốc (`old_price`) – không làm giá gạch/khuyến mãi. TODO(xac-nhan): đoạn dẫn "hai món Ngọc An chọn giới thiệu", sản phẩm/giá thật |
| 08/12/2026 | Dev | Khách yêu cầu: mục **"Sản phẩm đặc trưng"** trong khối Nhóm sản phẩm của bộ lọc `/san-pham`, ngay dưới "Tất cả", gồm 2 món signature. Vẫn **đúng 6 nhóm** (mục 5): đây là mục lọc riêng (`?dac-trung=1`, trường `Product.signature`), loại trừ với nhóm; 2 món vẫn thuộc Thực phẩm dinh dưỡng. Khối trang chủ đổi tên "Sản phẩm tiêu biểu" → "Sản phẩm đặc trưng" cho khớp. Trang chi tiết 2 món (`/san-pham/gao-st25-neptune-tui-5kg`, `/san-pham/toi-den-hvqy-500g`) có thêm dòng "Danh mục: Sản phẩm đặc trưng" |
| 08/12/2026 | Dev | Khách yêu cầu: ảnh Tỏi đen HVQY đổi sang `images/signature/signature11.jpg` (ảnh rõ hơn, nén từ 1,4MB) ở `data/demoProducts.ts` và `public/signature.json` → cập nhật khối Sản phẩm đặc trưng trang chủ, `/san-pham`, trang chi tiết. Khối Sản phẩm đặc trưng căn giữa ngang |
#| 08/12/2026 | Dev | Khách yêu cầu (nhắc lại sau khi dev báo rủi ro): thẻ sản phẩm ở lưới `/san-pham`, "Có thể bạn cũng thích" và khối Sản phẩm thực dưỡng trang chủ hiện **logo** chứng nhận thay chữ (OCOP `brands/brand3.jpg`, VietGAP `brand4.webp`, GlobalG.A.P. `brand5.png`; "Xuất khẩu" chưa có logo, logo phát thải thấp hiện có là của gạo → vẫn hiện chữ) và **bỏ nhãn "Mẫu"** trên thẻ; trang chi tiết vẫn giữ nhãn "Mẫu" + ghi chú, aria-label thẻ vẫn ghi "chứng nhận mẫu minh họa". Bỏ nhãn "Chuẩn xuất khẩu" góc trái ảnh thẻ `/san-pham`. Thẻ sản phẩm (lưới `/san-pham`, "Có thể bạn cũng thích", khối Sản phẩm thực dưỡng trang chủ) bỏ thêm tag "Xuất khẩu" ở góc phải; thẻ khối Sản phẩm thực dưỡng và Hàng Việt nổi bật trang chủ chỉ còn ảnh + tên + "Xem ↗" (bỏ giá, chip dịp, dải đáy ảnh) như ô tượng trưng (thẻ `/san-pham` bỏ cả "Phát thải thấp" – thẻ chỉ còn chứng nhận có logo); trang chi tiết vẫn hiện đủ. ⚠️ Cả 5 sản phẩm thực dưỡng đều là chứng nhận minh họa – TODO(xac-nhan): sản phẩm nào đạt chứng nhận thật (`certSample: false`) và quyền dùng logo (GlobalG.A.P. chỉ cho đơn vị được chứng nhận) trước khi đưa lên web công khai |
 Tài liệu yêu cầu: Website Ngọc An Farmers Market

> Nguồn: **Phiếu DEV 91 – Ngọc An Farmers** (sale ghi) và **"Chính sách bán hàng – Ngoc An Farmers Market"** (PDF khách gửi, ghi ở mục 14). Đây là tài liệu gốc (single source of truth) của dự án.
> Mọi tính năng, nội dung, màu sắc thêm vào đều phải khớp với tài liệu này. Khi yêu cầu thay đổi, **sửa file này trước** (ghi vào mục 13 – Nhật ký thay đổi) rồi mới sửa code.

---

## 1. Thông tin phiếu

| Mục | Giá trị |
|---|---|
| STT phiếu | 91 |
| Ngày giao hồ sơ | 06/12/2026 |
| Sale phụ trách | Khánh Duy |
| Mã DN (file sale) | DN0088 |
| Tên doanh nghiệp | Ngọc An Farmers |
| Ưu tiên (GĐ chọn) | **Gấp** |
| **Hạn giao demo** | **09/12/2026** |
| Khách đồng ý xem demo | Có |
| Website hiện tại | Không có (làm mới hoàn toàn) |
| Ngôn ngữ | Tiếng Việt (chỉ một ngôn ngữ) |

**Việc dev phải điền vào phiếu (3 ô vàng + trạng thái):** Dev phụ trách · Trạng thái demo · Link demo · Trạng thái gửi sale. Chọn "Xong – chờ sale gửi" thì phiếu tự đóng.

---

## 2. Mục tiêu website

- **Mục tiêu chính: BÁN HÀNG.** Mọi trang đều phải dẫn khách tới: xem sản phẩm → thêm giỏ → đặt hàng, hoặc liên hệ Zalo/gọi.
- Giới thiệu thương hiệu "Ngọc An" với thông điệp: **người Việt được thưởng thức sản phẩm Việt chất lượng.**

---

## 3. Thương hiệu

| Mục | Nội dung |
|---|---|
| Tên hiển thị trên web | **Ngọc An Farmers Market** |
| Tên trên giấy chứng nhận hộ kinh doanh | Ngọc An Green Hub (chỉ dùng nếu cần ghi tên pháp lý, **không** đưa thông tin cá nhân trên giấy lên web) |
| Câu chữ trên logo | "Trao gửi yêu thương, đong đầy Bình An" |
| Logo | Drive: https://drive.google.com/drive/u/0/folders/1KcR7eIO72sRr4yx9ktw8tVrHlc4A_Ho- (hiện trong repo chỉ có `public/images/temp-logo.png`, là logo tạm) |
| Cẩm nang thương hiệu | File "Cẩm nang thương hiệu và truyền thông Ngọc An" (.docx) chị gửi qua Zalo. **Chứa giọng văn và nội dung thương hiệu**: phải xin sale file này, mọi câu chữ trên web theo giọng văn trong cẩm nang |

### 3.1. Sáu slogan (dùng nguyên văn, không sửa chữ)

| # | Slogan | Gợi ý đặt ở |
|---|---|---|
| 1 | "Vào Ngọc An – chạm Bình An" | Hero trang chủ / tổng thể thương hiệu |
| 2 | "Giữ trọn lễ nghi – tâm an thành kính" | Mâm lễ, cúng giỗ, vật dụng thờ cúng |
| 3 | "Gửi trọn yêu thương – thay lời muốn nói" | Hoa tươi, quà tặng, giỏ quà |
| 4 | "Tinh hoa nông sản Việt – đặc sản chuẩn OCOP – tuyển chọn tận tâm" | Nutrition / đặc sản OCOP |
| 5 | "Vị lành tự nhiên – tươi mới mỗi ngày" | Trái cây tươi, sản phẩm nhà Ngọc An |
| 6 | "Khơi nguồn sinh khí – đong đầy tài lộc" | Cây xanh phong thủy |

(Cột "Gợi ý đặt ở" là đề xuất của dev, không phải yêu cầu của khách.)

### 3.2. Điểm mạnh / khác biệt (USP)

1. **Ưu tiên hàng Việt chất lượng cao**: đặc sản OCOP, hàng xuất khẩu. Chị nói rõ **không chuyên đồ nhập khẩu**. Mong muốn "người Việt cũng được thưởng thức sản phẩm Việt chất lượng".
2. **Một chỗ có đủ**: hoa, trái cây, quà tặng, mâm lễ, cây xanh.
3. **Có sản phẩm nhà làm**: nước ép, bánh bò, yaourt.

> Hệ quả: trái cây nhập khẩu vẫn bán, nhưng **không được làm nổi bật** hơn hàng Việt. Hero, banner, sản phẩm nổi bật phải ưu tiên hàng Việt / OCOP / hàng xuất khẩu / nhà làm.

**Cam kết dịch vụ lấy từ Chính sách bán hàng (mục 14), được phép dùng làm nội dung bán hàng, nguyên ý, không phóng đại:**
4. **Duyệt mẫu trước khi giao**: chụp ảnh / quay video thành phẩm gửi qua Zalo/Viber cho khách xem trước khi xuất kho.
5. **Giao hỏa tốc nội thành TP.HCM trong 120–180 phút** với mẫu có sẵn.
6. **Miễn phí giao hàng** cho đơn từ 600.000 ₫ trong bán kính 5 km.
7. **Tặng kèm** thiệp thiết kế riêng, bảng chúc mừng, hỗ trợ soạn lời chúc theo dịp.
8. **Hoàn tiền 100% giá trị sản phẩm lỗi** (đủ điều kiện mục 14.7) qua chuyển khoản trong 12 giờ, hoặc đổi sản phẩm tương đương.

---

## 4. Khách hàng mục tiêu

1. Gia đình ở TP.HCM mua hoa, trái cây, mâm lễ cho dịp lễ, sinh nhật, cúng giỗ.
2. Người cần quà tặng, giỏ quà để biếu.
3. Người quan tâm sức khỏe, ăn eat clean, thực dưỡng.

→ Giao diện rõ ràng, chữ dễ đọc, thao tác đặt hàng ít bước, **ưu tiên mobile** (khách đặt hàng chủ yếu qua điện thoại, liên hệ qua Zalo).

---

## 5. Danh mục sản phẩm: 6 nhóm (bắt buộc đúng 6 nhóm, đúng thứ tự – khách chốt lại 09/12/2026)

| # | Nhóm (id) | Nhóm con (id) | Gồm |
|---|---|---|---|
| 1 | **Hoa tươi** (`hoa-tuoi`) | Hồng một bông (`hong-mot-bong`) · Sen ba bông (`sen-ba-bong`) · Bó hoa hướng dương (`bo-huong-duong`) | **Chưa có sản phẩm** (khách chốt 21/12/2026: chưa có ảnh; sau này bán hoa theo **bó chưa gói**). 18 món mẫu cũ đã xóa; hoa bó gói sẵn, lẵng hoa thuộc nhóm 4. Trang nhóm hiện ghi chú `note` |
| 2 | **Trái cây tươi** (`trai-cay-tuoi`) | Trái cây trong nước (`trong-nuoc`) · Trái cây nhập khẩu (`nhap-khau`) | Xoài cát, chuối, cà chua, măng cụt, bưởi, cam, quýt, nhãn, thanh long, chà là tươi, mận, hồng · táo Envy, quýt Úc, nho, kiwi. **Bán theo kg** (khách chốt 21/12/2026: mọi món đơn vị `kg`) |
| 3 | **Sản phẩm thực dưỡng** (`thuc-duong`) | Thứ tự khách chốt 16/12/2026: Hải sản ăn liền · Trái cây sấy dẻo · Bồi dưỡng sức khỏe (yến, sâm, tỏi đen) · Các loại ngũ cốc, bột ngũ cốc, hạt, bánh hạt · Trà, cà phê, ca cao · Sản phẩm sinh học, an lành (tinh dầu, trầm, nhang, xịt côn trùng) · Sản phẩm khác (món ngoài 6 nhóm trên, vd. khô heo, combo da heo) – sản phẩm chứng nhận không gắn nhóm con. Nhóm gắn nhãn **HOT** cạnh tên (`hot: true` trên nhóm, admin › Nhóm hàng; khách chốt 21/12/2026): khách nhận gói quà từ mọi món thực dưỡng – các món này **có gói theo giá** (`goi`) và nâng cấp quà tặng như hàng quà tặng nhưng **không** nằm trong nhóm Quà tặng | Sản phẩm kèm biểu tượng OCOP, VietGAP, GlobalGAP, nông sản xuất khẩu, phát thải thấp (xem Q4/Q11 – chỉ gắn khi có xác nhận thật; minh họa thì có nhãn "Mẫu"); thực phẩm dinh dưỡng (gộp nhóm cũ `dinh-duong` từ 09/12) |
| 4 | **Quà tặng, mâm lễ** (`qua-tang`) | Khách chốt 21/12/2026 (lần 2, thay bộ 4 nhóm con cùng ngày), đúng 3 nhóm con, thứ tự: Hoa bó (`qua-hoa-bo`) · Lẵng hoa (`qua-lang-hoa`, gồm giỏ/tháp trái cây cắm hoa) · Mâm lễ (`qua-mam-dang-le`, slug giữ để link cũ chạy). Bỏ nhóm con Gói quà thực dưỡng (nhãn HOT chuyển lên nhóm 3), Hoa & trái cây, Cây xanh; cây xanh và món thực dưỡng **không** thuộc Quà tặng. Sidebar `/san-pham`: dưới Lẵng hoa có các mục người nhận (`?loai=qua-lang-hoa&tang=…`). Hai trục lọc thêm, chỉ ở nhóm này: **Gói quà** (`Product.goi`: Tiêu chuẩn · Phổ thông · Cao cấp · VIP, CMS **tự tính theo giá** dưới 500.000 ₫ · 500.000 ₫ – dưới 1.200.000 ₫ · 1.200.000 ₫ – dưới 2.500.000 ₫ · từ 2.500.000 ₫, dùng để báo phí gói 14.13; món thực dưỡng cũng có `goi`) và **Dành tặng** (`Product.recipients`) | Hoa bó; lẵng hoa, giỏ/tháp trái cây cắm hoa; mâm lễ |
| 5 | **Sản phẩm nhà Ngọc An** (`nha-ngoc-an`) | – | Sản phẩm đặc trưng của Ngọc An (`public/signature.json`, `Product.signature`) |
| 6 | **Cây xanh – Dụng cụ – Đất trồng** (`dung-cu-trong-cay`) | Cây xanh · Đất trồng & giá thể · Chậu · Phân bón & dụng cụ trồng | Phát tài búp sen, hồng lộc, kim tiền, hạnh phúc, sống đời, sen đá, lan hồ điệp chậu; phân bón, giá thể, chậu, đất trồng, hạt giống |

Một sản phẩm có thể thuộc thêm nhóm phụ (`alsoIn`). Từ 21/12/2026 cây xanh và sản phẩm Thực dưỡng **không** thuộc Quà tặng (Thực dưỡng vẫn có gói theo giá, nhãn HOT trên nhóm); bộ lọc `/san-pham` tính cả nhóm phụ, khối trang chủ chỉ theo nhóm chính. Nhóm con có thể có 1 cấp con (`parent`); lọc nhóm con cha gồm cả nhóm con của nó.
Thứ tự này áp dụng cho slider hero, dropdown "Sản phẩm" ở header (và menu mobile), bộ lọc trái trang `/san-pham`, carousel nhóm trang chủ và footer (cùng đọc `data/categories.ts`).
Bộ nhóm 08/12 (có "Thực phẩm dinh dưỡng" riêng, "Dụng cụ trồng cây" đứng thứ 5) **bỏ** từ 09/12/2026: 7 nhóm con dinh dưỡng chuyển sang Sản phẩm thực dưỡng; mục lọc "Sản phẩm đặc trưng" (`?dac-trung=1`) thay bằng nhóm thật Sản phẩm nhà Ngọc An (link cũ tự chuyển sang `?nhom=nha-ngoc-an`).
Trang chủ có khối "sản phẩm tượng trưng" theo từng nhóm (`data/showcase.ts`), bấm ô → `/san-pham?nhom=…&loai=…`.

---

## 6. Lọc theo dịp (occasion)

Phải lọc sản phẩm được theo dịp. Danh sách dịp tối thiểu (lấy từ phiếu):

- Sinh nhật
- Chúc mừng
- Lễ / cúng lễ
- Cúng giỗ / đám giỗ
- 20/11 (Ngày Nhà giáo Việt Nam)
- 8/3 (Quốc tế Phụ nữ)
- 14/2 (Valentine)
- Tốt nghiệp
- Khai giảng

Một sản phẩm có thể thuộc nhiều dịp. Bộ lọc theo dịp dùng được **kết hợp** với bộ lọc theo nhóm.

---

## 7. Chức năng bắt buộc

| # | Chức năng | Chi tiết / tiêu chí chấp nhận |
|---|---|---|
| F1 | **Danh mục sản phẩm 7 nhóm** | Trang danh sách có lọc theo nhóm (mục 5) |
| F2 | **Lọc theo dịp** | Theo mục 6; lọc được kết hợp với nhóm |
| F3 | **Giỏ hàng** | Thêm, bớt, xóa, đổi số lượng; giỏ còn nguyên khi tải lại trang (lưu phía client); hiện số lượng trên header |
| F4 | **Đặt hàng** | Form gồm: họ tên, SĐT người đặt, **người nhận (họ tên + SĐT, mặc định = người đặt, cho nhập riêng khi tặng quà)**, địa chỉ giao, **chọn ngày giờ giao**, **lời nhắn / nội dung thiệp**, ghi chú. Ô bắt buộc *Tôi đồng ý với điều khoản và chính sách của Ngọc An* (link `/chinh-sach-ban-hang`) trước nút Đặt hàng. Không cho chọn ngày giờ trong quá khứ; khung giờ trong ngày phải bắt đầu **≥ 120 phút** sau thời điểm đặt (mục 14.2). Nhắc khách kiểm tra kỹ nội dung thiệp, người nhận, địa chỉ (14.3). Màn xác nhận ghi rõ: **đơn chỉ được xác nhận khi Ngọc An phản hồi** giá trị đơn, phí phát sinh và giờ giao dự kiến (14.3, 14.4); không ghi "đã đặt thành công/đã thanh toán" |
| F10 | **Trang Chính sách bán hàng** | **1 trang duy nhất** `/chinh-sach-ban-hang` (khách yêu cầu 16/12, thay cách "mỗi mục 1 trang" ngày 11/12): banner (tiêu đề chung + mô tả), mục lục dính bên trái (mobile thu gọn) gồm link neo `#<mã mục>` tới từng mục trên cùng trang, mục đang đọc tô nền nâu đất; nội dung mọi mục xếp liền nhau bên phải. Đủ 10 mục của mục 14. Link ở footer (neo `/chinh-sach-ban-hang#<mã mục>`), giỏ hàng, form đặt hàng. Link cũ `/chinh-sach-ban-hang/<mã mục>` chuyển (308) về `/chinh-sach-ban-hang#<mã mục>`; mã không tồn tại → 404 |
| F11 | **Thông tin chính sách tại điểm mua** | Giỏ hàng/đặt hàng: quy định phí giao (14.2), hình thức thanh toán (14.6), ghi chú đặt cọc khi tổng đơn ≥ 2.000.000 ₫ (14.6), 1 dòng bảo mật thông tin (14.10). Chi tiết sản phẩm: tóm tắt giao hàng + đổi trả theo nhóm (14.7) và hướng dẫn bảo quản theo nhóm (14.9); hoa tươi thêm câu "giống mẫu 80–90%" (14.1) |
| F12 | **Lọc theo khoảng giá** | Trang `/san-pham` có thêm nhóm lọc khoảng giá tham khảo: dưới 100.000 ₫ · 100.000 – 300.000 ₫ · 300.000 – 600.000 ₫ · từ 600.000 ₫ (khai báo ở `data/priceRanges.ts`). Chọn một mức, kết hợp được với nhóm và dịp (query `?gia=…`). Chỉ lọc giá tham khảo, không gợi ý phí giao |
| F13 | **Báo giá quà tặng doanh nghiệp (đặt số lượng lớn)** | Section form ở trang `/lien-he` (neo `#dat-hang-so-luong-lon`), theo ảnh mẫu khách gửi 09/12/2026. Tiêu đề "Báo giá quà tặng doanh nghiệp", dòng dẫn "Xuất hóa đơn VAT, chiết khấu theo số lượng, giao đa điểm theo danh sách" (mục 14.8). Trường: tên công ty / tổ chức*, người liên hệ*, SĐT / Zalo* (validate số VN), ngân sách dự kiến, sản phẩm + số lượng* (ô nhiều dòng), ngày cần hàng (dd/mm/yyyy, sớm nhất sau 1 ngày theo 14.2), 2 ô chọn *Xuất hóa đơn VAT*, *Giao đa điểm*, ô bắt buộc *Tôi đồng ý với điều khoản và chính sách của Ngọc An* (link `/chinh-sach-ban-hang`, mở tab mới; chưa tích thì không soạn được yêu cầu). Nút "Soạn yêu cầu báo giá" → hiện nội dung yêu cầu, nút gửi qua Zalo (sao chép nội dung) / gọi / sửa yêu cầu; ghi rõ đơn chỉ được xác nhận khi Ngọc An phản hồi. Không gửi về server, không tự tính giá/chiết khấu/phí giao |
| F14 | **CMS quản trị nội dung** | Thư mục `be/`: CMS **tự xây** trên Next.js (không dùng thư viện CMS – đổi từ Payload ngày 11/12/2026 vì giao diện quản trị của Payload không đạt yêu cầu), CSDL MongoDB Atlas (cloud), ảnh tải lên lưu trên Cloudinary, trang quản trị `/admin` tiếng Việt tự thiết kế bằng Tailwind theo màu thương hiệu, dùng được trên điện thoại, cổng dev 3001. Bước 1 (11/12/2026): tách repo thành `fe/` (website) và `be/` (CMS), dựng khung với collection mặc định Users, Media. Bước 2 theo bảng phạm vi hợp đồng (hạng mục 7–11) là các mục F14a–F14e bên dưới. **Đã làm (11/12):** F14a–F14e phía CMS; form đặt hàng ghi đơn vào CMS; fe đọc sản phẩm/nhóm/dịp/banner/trang Giới thiệu/Chính sách từ CMS (`fe/lib/cms.ts`, cache theo tag, CMS gọi `/api/revalidate` của fe khi dữ liệu đổi → web cập nhật ngay). Chưa đặt `CMS_URL` thì fe dùng dữ liệu tĩnh `fe/data/`, `fe/config/` (chạy demo không cần CMS). TODO(xac-nhan): nơi chạy CMS khi go-live, tài khoản/cluster MongoDB Atlas của khách hay của công ty, tài khoản Cloudinary của khách hay của công ty (gói miễn phí có giới hạn dung lượng/băng thông) |
| F14a | **Quản trị: nền tảng & tài khoản** (HM 7) | Đăng nhập `/admin` (ô "Ghi nhớ đăng nhập": tích → phiên 30 ngày; không tích → phiên hết khi đóng trình duyệt, tối đa 1 ngày), quên mật khẩu qua email. 2 vai trò: *Quản trị viên* (toàn quyền, tạo/sửa/khóa/xóa tài khoản) và *Nhân viên*: Quản trị viên tích chọn từng mục menu nhân viên được dùng (Đơn hàng, Sản phẩm, Nhóm hàng, Nhóm con, Dịp tặng, Thư viện ảnh, Banner trang chủ, Trang Giới thiệu, Trang Chính sách; Tổng quan luôn có, chỉ hiện số liệu của mục được dùng). Nhân viên cũ chưa chọn giữ mặc định Đơn hàng, Sản phẩm, Nhóm hàng, Thư viện ảnh. Nhân viên không xóa sản phẩm/đơn/ảnh, không quản lý tài khoản. Mục không được chọn thì ẩn khỏi menu và bị chặn ở cả trang lẫn thao tác lưu. Được dùng Sản phẩm, Nhóm hàng hoặc trang nội dung thì được tải ảnh lên (để gắn ảnh). Trang Tài khoản: thêm/sửa trong popup, xóa có popup xác nhận. fe tạo đơn bằng *API key* đặt trong file .env (biến `CMS_API_KEY` trùng nhau ở CMS và web), key chỉ được tạo đơn; không có trang Cài đặt trong admin. Đăng nhập sai 5 lần thì khóa 10 phút; không xóa/hạ quyền được Quản trị viên cuối cùng |
| F14b | **Quản trị: sản phẩm** (HM 8) | Thêm, sửa, ẩn sản phẩm; giá hoặc để trống = "Liên hệ báo giá"; quản lý nhóm hàng (đúng 6 nhóm: chỉ sửa, không thêm/xóa), nhóm con và dịp tặng; tải ảnh sản phẩm (Cloudinary). Validate theo AGENTS §3: chứng nhận chỉ nhóm thực dưỡng, trái cây chỉ nhãn "Đặc sản vùng miền" |
| F14c | **Quản trị: đơn hàng** (HM 9) | Form đặt hàng trên web ghi đơn vào CMS (vẫn giữ nút gửi Zalo; CMS lỗi thì vẫn gửi Zalo được). Danh sách đơn, lọc theo trạng thái và ngày giao; trạng thái: Mới · Đã xác nhận · Đang giao · Hoàn tất · Hủy, có lịch sử đổi trạng thái. Nhân viên chỉ chuyển sang bước kế tiếp hoặc Hủy (khi đơn chưa Hoàn tất/Hủy); Quản trị viên chọn trạng thái bất kỳ (bỏ qua bước, đổi ngược), chọn xong phải bấm nút "Chuyển sang …" để xác nhận, có cảnh báo các bước bị bỏ qua. CMS tự tính lại tạm tính từ giá trong DB, không tính phí ship/giảm giá (AGENTS §7). Email báo đơn mới cho cửa hàng, chọn Gmail SMTP hoặc Resend qua biến `EMAIL_PROVIDER` Trang Tổng quan có khối **Doanh thu** (chỉ Quản trị viên): hôm nay và 3 ngày trước, tuần này (từ thứ Hai), tháng này, quý này, năm nay; doanh thu = tổng tạm tính (giá hàng, chưa gồm phí giao, chưa trừ ưu đãi) của đơn *Hoàn tất*, tính theo ngày giao; kèm số đơn. Hiển thị bằng 2 biểu đồ cột (theo kỳ, theo ngày), tổng doanh thu ghi trên đầu mỗi cột. TODO(xac-nhan): khách muốn tính theo ngày giao hay ngày đặt, có tính phí giao không |
| F14d | **Quản trị: banner & trang nội dung** (HM 10) | Chỉ Quản trị viên: banner hero trang chủ (slide "Vào Ngọc An – chạm Bình An" + slide theo nhóm), nội dung trang Giới thiệu và Chính sách bán hàng. Con số chính sách (phí ship, cọc, giờ…) vẫn khai báo ở `fe/config/policy.ts` (§14, AGENTS §10). Thông tin liên hệ, slogan vẫn ở `fe/config/site.ts`. TODO(xac-nhan): khi khách tự sửa chính sách trên CMS thì ai cập nhật mục 14. 11/12/2026: nhóm menu "Nội dung web" hiện lại; nội dung đang hiển thị trên web được chép vào CMS bằng `npm run seed`. **Sửa trên giao diện**: mỗi trang có tab "Sửa trên giao diện" hiện trang web thật trong khung (fe `/xem-truoc/<trang>`, chọn cỡ điện thoại / máy tính bảng / máy tính), bấm vào chữ để gõ sửa, bấm vào ảnh để chọn ảnh từ thư viện; thay đổi lưu thành bản nháp (không đổi web) cho tới khi bấm "Lưu và cập nhật web". Thêm/bớt/sắp xếp mục, nhãn nút slide, nguồn ảnh, nhãn hàng: tab "Sửa dạng form". Trang xem trước chỉ mở được bằng vé CMS cấp (ký bằng REVALIDATE_SECRET, hạn 4 giờ), không index |
| F14e | **Nhập liệu ban đầu** (HM 11) | Script `npm run seed` (be) nhập nhóm, nhóm con, dịp, sản phẩm, banner, trang nội dung từ dữ liệu demo hiện có; chạy lại không trùng (theo slug). Chỉ tải lên Cloudinary ảnh có license; không tải ảnh tham khảo của shop khác (AGENTS §5). TODO(xac-nhan): hợp đồng ghi 81 sản phẩm, dữ liệu demo hiện có số khác |
| F5 | **Biểu tượng OCOP** | Huy hiệu OCOP **nhỏ ở góc ảnh** sản phẩm nhóm Nutrition (khách yêu cầu riêng). **Chỉ gắn cho sản phẩm đã đạt OCOP thật** (dữ liệu có cờ riêng, mặc định là không) |
| F6 | **Trang giới thiệu thương hiệu** | Câu chuyện Ngọc An, USP (mục 3.2), slogan, giọng văn theo cẩm nang |
| F7 | **Nút Zalo, nút Gọi** | Nổi cố định (floating), luôn thấy trên mobile |
| F8 | **Google Maps** | Nhúng bản đồ hoặc nút mở Google Maps (link ở mục 8) |
| F9 | **Liên kết Facebook, TikTok** | Ở footer và trang liên hệ |

### Ngoài phạm vi demo (không tự làm nếu chưa được yêu cầu)
- Thanh toán online thật (cổng thanh toán), tài khoản khách hàng, đa ngôn ngữ. (Trang quản trị: đã được yêu cầu ngày 11/12/2026, xem F14.)
- Hệ thống tích điểm, mã giảm giá thành viên, tính phí ship theo khoảng cách (mục 14.8, 14.2): chỉ **hiển thị chữ** chính sách, không làm logic.
- Demo đặt hàng **không thu thông tin thanh toán** (thẻ, tài khoản ngân hàng). Đơn hàng của demo chỉ cần hiện màn xác nhận và/hoặc mở Zalo kèm nội dung đơn.

---

## 8. Thông tin liên hệ & mạng xã hội

| Mục | Giá trị | Trạng thái |
|---|---|---|
| Facebook | https://www.facebook.com/share/1522FuuKesn/ | Dùng được |
| TikTok | @ngc.an.fruit.bnh → https://www.tiktok.com/@ngc.an.fruit.bnh | Dùng được |
| Google Maps | https://maps.app.goo.gl/pnTLPBGm2A9Aydju9 | Dùng được |
| SĐT / Zalo người liên hệ | 094 518 88 19 | ⚠️ Đây là số của người liên hệ. Phiếu ghi "**chưa có hotline**, cần hỏi chị". Demo dùng tạm số này cho nút Zalo/Gọi, **phải xác nhận** trước khi go-live |
| Địa chỉ | Ô "Tỉnh/TP" ghi: Số 70 đường An Mỹ – Phú Mỹ, khu phố Phú Mỹ 3, phường Bình Dương, TP. Hồ Chí Minh | ⚠️ Phần lưu ý lại ghi "**chưa có địa chỉ dạng chữ**". Chỉ hiển thị kèm cờ "cần xác nhận", phải hỏi lại sale |
| Người liên hệ | (thông tin nội bộ) | ❌ **Không** hiển thị tên người liên hệ trên web |

Toàn bộ thông tin trên phải nằm ở **một file cấu hình duy nhất** (xem RULES), không hard-code rải rác.

---

## 9. Thiết kế

### 9.1. Màu chủ đạo (khách đã duyệt)
- **Vàng cát, cam đất, nâu đất, đỏ cam.**
- **Nền tông sáng** để trái cây, hoa nổi bật (chị đã đồng ý).
- Bảng màu gợi ý (dev đề xuất, dùng làm design token, có thể tinh chỉnh nhưng không đổi tông):

| Token | Ý nghĩa | Gợi ý HEX |
|---|---|---|
| `--brand-sand` | Vàng cát | `#E9C988` |
| `--brand-terracotta` | Cam đất (trang trí, chữ ≥ 24px) | `#C8693A` |
| `--brand-terracotta-deep` | Cam đất đậm, dùng khi làm **chữ** thường | `#A9552C` (5.14:1 trên #FFFDF9, 4.85:1 trên #FBF6EE) |
| `--brand-earth` | Nâu đất | `#6B4A2F` |
| `--brand-vermilion` | Đỏ cam (CTA, nhấn) | `#B8462A` (chữ trắng trên nút 5.32:1). Bản cũ `#D9482B` chỉ đạt 4.28:1 nên đã thay |
| `--brand-cream` | Nền sáng | `#FFFDF9` / `#FBF6EE` |
| `--brand-line` | Viền trang trí | `#EFE8DC`, **không** dùng cho viền ô nhập (chỉ 1.2:1) |

**Quy tắc tương phản (WCAG AA, bắt buộc):**
- Chữ chính: nâu đất `#6B4A2F` / `#4A3221` (≥ 7:1 trên nền kem).
- Đỏ cam không dùng làm chữ cỡ thường trên nền kem (ví dụ giá tiền); giá dùng nâu đất đậm.
- Cam đất `#C8693A` chỉ cho chữ ≥ 24px hoặc mảng trang trí; chữ nhỏ dùng `terracotta-deep`.
- Vàng cát `#E9C988` chỉ làm nền; chữ trên nền vàng cát dùng nâu đất.
- Viền ô nhập trong form đặt hàng: nâu đất 1px (≥ 3:1).
- Khi có mã cam từ mockup áo đồng phục (9.2): đo lại theo cùng nguyên tắc (cam sáng cho trang trí, bản đậm cho chữ và nút) và ghi vào mục 13.

### 9.2. Phong cách
- Theo **ảnh mẫu shop chị gửi ngày 23/11** (dev chưa có, cần xin sale).
- Đồng phục **áo cam**, túi (mockup trên Drive: https://drive.google.com/drive/folders/1Mx31fa5BjDTYksy1M7O3xEwaamuk1n4x), nên lấy màu cam theo mockup này.
- Cảm giác: chợ nông sản Việt, ấm áp, tự nhiên, tươi, thành kính (vì có mảng mâm lễ / thờ cúng). Tránh lòe loẹt, tránh tông lạnh.
- Website tham khảo khách thích: **chưa có**.

**Ngôn ngữ hình ảnh (dev chốt 07/12):**
- Chính: *Nature Distilled* (nền kem, tông đất ấm, ảnh sản phẩm là điểm màu, chuyển động ease-out nhẹ) + *Conversion-Optimized* cho luồng mua (thẻ có nút "Thêm vào giỏ", giỏ, form, xác nhận). **Không** dùng màu khẩn cấp, đếm ngược, "sắp hết hàng".
- Bổ trợ: *Organic Biophilic* chỉ mượn bo góc mềm 16–24px và chất liệu từ ảnh thật, icon logo (rà soát 07/12: bỏ SVG lá/lúa rắc nền vì thành trang trí lặp). Không dùng xanh rừng, xanh trời. *Bento grid* cho khối "Sản phẩm nhà Ngọc An", USP: hàng Việt, OCOP, nhà làm có ô lớn nhất. *Micro-interactions* cho chip lọc, số giỏ hàng nảy nhẹ, tăng giảm số lượng, nút nổi Zalo/Gọi. *Accessible*: chữ ≥ 16px, vùng chạm 44px, form có label, focus rõ.
- Hai giọng: hoa, trái cây, hàng nhà làm tươi và ấm; mảng mâm lễ, cúng giỗ, thờ cúng tiết chế (nền kem trơn, nhiều nâu đất, ít hoạ tiết lá, không hiệu ứng nảy). Chung một bảng màu.
- Không dùng lớp grain/texture phủ ảnh. Huy hiệu OCOP nhỏ, nền đặc, viền trắng, không lấp lánh.
- Tránh: parallax, xem 3D, vintage/film grain, monochrome, claymorphism, khối màu chói.

### 9.3. Hình ảnh
- **Chưa có ảnh sản phẩm thật** (cửa hàng đang thiết kế, thi công). Demo dùng **ảnh minh họa có bản quyền rõ ràng** (Unsplash, Pexels, ảnh có license thương mại). Ghi nguồn từng ảnh vào `docs/IMAGE_CREDITS.md`.
- ⚠️ **Lệch hiện tại (Q9):** bản demo 07/12 đang dùng ảnh minh họa tạo bằng AI (Figma AI) vì không tải được ảnh stock. Cần sale hỏi khách có chấp nhận ảnh AI cho demo không; nếu không, thay bằng ảnh Unsplash/Pexels trước khi giao.
- Ảnh chị gửi Zalo ngày 6/12: xin sale.
- Ảnh khớp đúng sản phẩm Việt (ví dụ bánh bò, mâm ngũ quả, hoa cúc mâm lễ…), tránh ảnh mang đậm chất phương Tây khi minh họa hàng Việt.

---

## 10. Mâu thuẫn / điểm chưa rõ trong phiếu (phải hỏi sale)

| # | Vấn đề | Cách xử lý tạm cho demo |
|---|---|---|
| Q1 | Ô "Ngành" ghi **Spa / Thẩm mỹ / Làm đẹp**, sai với thực tế (cửa hàng hoa, trái cây, nông sản, quà, mâm lễ) | Làm theo sản phẩm thực tế; báo sale sửa ô Ngành |
| Q2 | Có địa chỉ ở ô Tỉnh/TP nhưng lưu ý ghi chưa có địa chỉ dạng chữ | Hiển thị kèm cờ cần xác nhận (mục 8) |
| Q3 | Chưa có hotline chính thức | Dùng tạm 094 518 88 19, cần xác nhận |
| Q4 | Sản phẩm nào đã đạt OCOP thật? | Demo: chưa có xác nhận thì `ocopCertified = false` cho tất cả, **chỉ** bật cho sản phẩm minh họa có ghi chú "mẫu", hoặc hỏi sale danh sách |
| Q5 | Thiếu file Cẩm nang thương hiệu (.docx), ảnh mẫu 23/11, ảnh Zalo 6/12, logo bản chuẩn | Xin sale; tạm dùng `temp-logo.png` |
| Q6 | Bảng giá chưa có | Giá minh họa, có dòng ghi "giá tham khảo" |
| Q7 | Giờ mở cửa, khu vực giao hàng, phí ship chưa có | **Đã có một phần (07/12):** phí ship, thời gian giao lấy theo mục 14.2. **Giờ mở cửa: khách cung cấp 16/12/2026 – 7:00 – 21:00 hằng ngày** (`config/site.ts` `contact.hours`). Khung giờ giao 08:00–20:00 trong form là giả định của dev, cần hỏi sale |
| Q8 | Link Google Maps khách gửi đang gắn với "Cửa Hàng Hạt Giống Chậu Hoa Minh Khôi, **84** An Mỹ – Phú Mỹ", trong khi logo ghi **số 70** | Bản đồ nhúng dùng tọa độ của link (11.0166992, 106.6801765), không hiện tên tiệm kia; hỏi sale vị trí ghim chính xác |
| Q9 | Demo đang dùng ảnh AI, trong khi 9.3 yêu cầu ảnh có bản quyền (stock) | Giữ ảnh AI cho bản demo nội bộ, ghi rõ trong IMAGE_CREDITS; hỏi sale khách có chấp nhận không |
| Q10 | Bản PDF chính sách có lỗi gõ: "OCCOP" (14.1), "p chỉ tiến hành" (14.3), dấu cách trước dấu chấm (14.4) | Trên web sửa thành "OCOP", "Ngọc An chỉ tiến hành"; giữ nguyên nội dung. Báo sale để khách sửa bản gốc |
| Q11 | Chính sách 14.1 nói trái cây đạt "VietGAP/GlobalGAP, OCOP" chung cho cả nhóm, không nói sản phẩm nào | **Không** dùng câu này để bật huy hiệu OCOP hay ghi VietGAP cho từng sản phẩm. Q4 vẫn mở |
| Q12 | Khu vực "nội thành" và tâm bán kính 5 km chưa rõ (cửa hàng ở phường Bình Dương, đã nhập vào TP.HCM) | Ghi đúng chữ của chính sách, không tự vẽ vùng giao hay tính khoảng cách; hỏi sale |
| Q13 | Đơn cần đặt trước ≥ 1 ngày (hàng thiết kế riêng, đơn lớn): dữ liệu sản phẩm chưa có cờ phân biệt "mẫu có sẵn" và "thiết kế riêng" | Demo: chỉ hiện ghi chú ở form đặt hàng, chưa chặn ngày; hỏi sale danh sách mẫu có sẵn |

---

## 11. Ghi chú kinh doanh (cho sale, không phải việc của dev)
- Chị có hỏi về **chăm sóc web và chạy quảng cáo**: sale nên gửi báo giá kèm khi gửi demo.

---

## 12. Sitemap đề xuất (dev)

| Route | Trang |
|---|---|
| `/` | Trang chủ: hero (slogan 1), 7 nhóm, lọc nhanh theo dịp, sản phẩm nổi bật (ưu tiên hàng Việt/OCOP), sản phẩm nhà Ngọc An, USP, CTA Zalo |
| `/san-pham` | Danh sách tất cả, lọc nhóm + dịp + khoảng giá (query `?nhom=…&dip=…&gia=…`); bố cục sidebar lọc bên trái, lưới sản phẩm bên phải |
| `/san-pham/nhom/<nhóm>` | Trang riêng của 1 nhóm (SEO, 14/12/2026): tiêu đề, mô tả, H1, ảnh banner của nhóm, canonical chính nó; có trong sitemap. Mọi link "chỉ lọc theo nhóm" trỏ về đây; lọc thêm (nhóm con, dịp, giá) vẫn dùng `/san-pham?…` |
| `/san-pham/[slug]` | Chi tiết sản phẩm |
| `/gio-hang` | Giỏ hàng |
| `/dat-hang` | Form đặt hàng (ngày giờ giao, lời nhắn/thiệp) và màn xác nhận |
| `/gioi-thieu` | Giới thiệu thương hiệu |
| `/lien-he` | Liên hệ: Maps, Zalo, gọi, Facebook, TikTok; phiếu đặt hàng số lượng lớn (F13, `#dat-hang-so-luong-lon`) |
| `/chinh-sach-ban-hang` | Chính sách bán hàng (mục 14, F10): 1 trang gồm mọi mục, mục lục là link neo `#<mã mục>` (link cũ `/chinh-sach-ban-hang/<mã mục>` chuyển về neo tương ứng) |

Slug tiếng Việt **không dấu**, nối bằng `-`.

---

## 13. Nhật ký thay đổi yêu cầu

| Ngày | Người | Thay đổi |
|---|---|---|
| 07/12/2026 | Dev | Tạo tài liệu từ Phiếu DEV 91 |
| 07/12/2026 | Dev | Dựng demo đa trang theo brief thiết kế (hero 1 màn hình, 8 khối trang chủ, bảng định mức khoảng cách). Địa chỉ số 70 được xác nhận trên ảnh logo `main-logo.png` (vẫn chờ sale xác nhận lần cuối). Thêm Q8 (lệch địa chỉ trên Google Maps). Ảnh minh họa tạo bằng AI (docs/IMAGE_CREDITS.md). OCOP đang bật cho 2 sản phẩm mẫu (mật ong, hạt điều) để minh họa huy hiệu – phải tắt nếu chưa có xác nhận |
| 07/12/2026 | Dev | Chốt ngôn ngữ hình ảnh (9.2) và sửa tương phản (9.1): CTA `#D9482B` → `#B8462A`; thêm `--brand-terracotta-deep #A9552C` cho chữ cam; viền ô nhập dùng nâu đất; giá tiền dùng nâu đất đậm. Thêm Q9 (ảnh AI vs 9.3). Thẻ 2 sản phẩm OCOP mẫu có nhãn "Mẫu" nhìn thấy được |
| 07/12/2026 | Dev | Rà soát "AI slop": hero chỉ còn slogan, 1 câu mô tả, 2 nút, hàng icon logo, 1 ảnh (bỏ thẻ kính, vòng chữ xoay, đốm mờ, thẻ "Đặc sản chuẩn OCOP" vì OCOP chưa xác nhận); bỏ huy hiệu lúa giữa section, eyebrow lặp, số 01–07, họa tiết lá rắc trên ô; dịp chia 2 nhóm Tặng quà / Cúng lễ; khối nhà làm không lặp ảnh (cắt theo `imageFocus`); USP thành cột chữ; "Giá tham khảo" ghi 1 lần mỗi lưới (vẫn đáp ứng Q6) |
| 07/12/2026 | Dev | Hero đổi thành slider 5 lĩnh vực: hoa tươi, trái cây tươi, thực phẩm dinh dưỡng, cây xanh phong thủy, dụng cụ trồng cây (phân bón, chậu, đất, hạt giống → nhóm "Nhóm khác"). Slogan 1 giữ ở h1 (ẩn, cho SEO/đọc màn hình); mỗi slide dùng slogan nhóm nguyên văn, riêng slide dinh dưỡng không dùng slogan OCOP (OCOP chưa xác nhận). Ảnh dùng lại ảnh nhóm 1024px, sẽ hơi mềm trên màn ≥ 1920px; cần ảnh ngang ≥ 2400px khi có ảnh thật |
| 07/12/2026 | Dev | Nhận file "Chính sách bán hàng – Ngoc An Farmers Market" (PDF 4 trang). Thêm mục 14 (nội dung chính sách + hệ quả cho web), F4 thêm người nhận / giao ≥ 120 phút / câu "đơn chỉ được xác nhận khi Ngọc An phản hồi", thêm F10 (trang chính sách), F11 (thông tin chính sách tại điểm mua), route `/chinh-sach-ban-hang`, USP 4–8 (mục 3.2). Q7 đã có một phần (phí ship, thời gian giao). Thêm Q10–Q13. Code hiện tại **chưa** cập nhật theo các mục này (xem 14.12) |

| 07/12/2026 | Dev | Khối 7 nhóm trang chủ đổi từ Bento sang carousel theo cuộn (theo ảnh mẫu khách gửi): thẻ lớn bên trái có chữ, tiêu đề + dải thẻ nhỏ chỉ ảnh bên phải; cuộn trong section → dải trượt phải sang trái, nhóm kế tiếp phóng to. Thêm ô "Xem tất cả sản phẩm" cuối dải. Giữ đúng thứ tự 7 nhóm (mục 5) |
| 07/12/2026 | Dev | Trang Giới thiệu đổi bố cục theo ảnh mẫu khách gửi: hero dải nâu đất cắt chéo (chữ + 2 nút trái, ảnh phải đè qua đường chéo; dùng nâu đất thay xanh lá theo 9.2), thêm khối "Quy trình đặt hàng" 3 bước có đánh số (thứ tự thật) lấy nội dung từ mục 14.2–14.3, 14.8. Tạo `config/policy.ts` chứa số liệu mục 14 |
| 07/12/2026 | Dev | Trang Giới thiệu: "Quy trình đặt hàng" thành đường cong 3 bước, hover bước nào thì thanh tiến trình chạy tới bước đó, không hover thì không bước nào active (mobile: trục dọc, bước giữa màn hình tự active). Khối 3 USP đổi theo ảnh mẫu khách gửi: 2 ảnh tròn chồng nhau bên trái, tiêu đề + đoạn dẫn + danh sách dấu ✓ bên phải; bỏ chữ ký người sáng lập và vòng phần trăm của mẫu (cấm tên người liên hệ, cấm bịa số liệu). **Ngoại lệ AGENTS.md §5** theo yêu cầu khách: 2 ảnh tròn nổi bồng bềnh (`.float-water`, tắt khi `prefers-reduced-motion`) |
| 07/12/2026 | Dev | Trang Liên hệ đổi bố cục theo ảnh mẫu khách gửi: banner ảnh phủ nâu đất, chữ giữa, mép dưới xé giấy; 3 thẻ Điện thoại · Zalo (nổi bật) · Cửa hàng có icon tròn đè mép (**ngoại lệ AGENTS.md §5** theo yêu cầu khách); cột trái "Giao hàng tận nơi" (số từ mục 14.2, thay khối giờ làm việc của mẫu vì giờ mở cửa chưa có – Q7) + Facebook/TikTok (F9); cột phải bản đồ cửa hàng. Bỏ form liên hệ của mẫu theo yêu cầu khách (liên hệ qua thẻ Gọi / Zalo). Chưa link sang `/chinh-sach-ban-hang` vì trang F10 chưa làm |
| 07/12/2026 | Dev | Rà ảnh AI để thay bằng ảnh thật có sẵn trong `public/images`. Ảnh nhóm Cây xanh phong thủy (hero + carousel) đổi sang ảnh thật cây kim tiền, Wikimedia CC0 (`photos/plant-kim-tien.webp`); sản phẩm kim ngân/phát lộc vẫn dùng ảnh AI vì không có ảnh đúng loài. `flowers/`, `thuc-pham-dinh-duong/` không dùng (ảnh shop khác, không có giấy phép). `fruits/`: dev hỏi, khách báo do Ngọc An cung cấp, nhưng ảnh có logo/watermark shop khác ("EUS fruit", "Trái Cây Quận 1", biển "Healthy food works for diet") → **tạm chưa dùng**, chờ xác nhận quyền sử dụng |
| 07/12/2026 | Dev | Khách chọn dùng tạm ảnh tham khảo của shop khác **chỉ cho buổi demo nội bộ 09/12**, không đưa lên web công khai. Thêm công tắc `config/demo.ts` (`NEXT_PUBLIC_DEMO_REFERENCE_IMAGES=1`, mặc định tắt): ghép ảnh theo đúng món cho 8 sản phẩm (4 hoa, giỏ/khay/nho, hạt điều), 4 ảnh nhóm (hoa, trái cây = măng cụt Việt, Nutrition, Quà tặng & mâm lễ) ô "Quà tặng" trang chủ và ảnh hero trang Giới thiệu (bơ sáp Việt). Món không có ảnh khớp hoặc ảnh có logo/watermark → giữ ảnh hiện tại (xoài, bưởi, mâm lễ, cây, nhà làm, vật tư, mật ong, gạo, trà). Trước go-live: tắt biến, chuyển 3 thư mục ảnh tham khảo ra khỏi `public/` |
| 07/12/2026 | Dev | Trang `/san-pham` đổi bố cục theo ảnh mẫu khách gửi: đầu trang gọn (breadcrumb + tiêu đề + ảnh tròn nhỏ), sidebar lọc bên trái gồm các khối thu gọn được (Nhóm · Dịp · Khoảng giá) có nút "Bỏ lọc", lưới sản phẩm bên phải; mobile gom bộ lọc vào nút "Bộ lọc". Thêm F12 lọc theo khoảng giá tham khảo (chọn một mức). Bỏ mục Màu/Size của mẫu vì không áp dụng cho hàng của Ngọc An |
| 07/12/2026 | Dev | Trang chi tiết sản phẩm đổi bố cục theo ảnh mẫu khách gửi: ảnh lớn bên trái (sản phẩm có nhiều ảnh thì thêm cột ảnh phụ; hiện mỗi sản phẩm chỉ có 1 ảnh), cột phải gồm tiêu đề, mô tả, các dòng thông số có đường kẻ (Nhóm · Nguồn gốc · Phù hợp dịp · Giao theo hẹn · Thiệp & lời nhắn), giá + đơn vị, số lượng + Thêm vào giỏ + Mua ngay + Zalo; "Có thể bạn cũng thích" thành dải cuộn ngang có nút ←/→ (tối đa 8 sản phẩm). Bỏ nút yêu thích ♡ của mẫu (không có tài khoản/danh sách yêu thích – ngoài phạm vi). Phần tóm tắt chính sách F11 trên trang chi tiết vẫn chưa làm (14.12) |
| 07/12/2026 | Dev | Đổ dữ liệu tham khảo từ 4 file `public/hoa.json`, `cay_phong_thuy.json`, `thuc_pham_dinh_duong.json`, `trai_cay.json` vào `data/demoProducts.ts` (51 món: hoa 13, trái cây 10, Nutrition 11, cây 9, quà tặng 6, nhóm khác 2), **chỉ khi bật `NEXT_PUBLIC_DEMO_REFERENCE_IMAGES=1`**; mặc định vẫn 28 sản phẩm minh họa. Dữ liệu là sản phẩm/giá/ảnh của shop khác (Flower Corner, Chiaki, giotraicaydep, thegioicaycanhsaigon) → cấm dùng trên web công khai. Chọn lọc ~10–13 món/nhóm, bỏ ảnh có logo/watermark/số điện thoại shop khác, bỏ "Hoa tang lễ" (không có dịp tương ứng); 20/10 và lan hồ điệp gán dịp Chúc mừng. Tên, mô tả biên tập lại, bỏ quảng cáo công dụng và câu "chưa gồm phí ship". Trái cây nguồn không có giá → `price: null`, hiện "Liên hệ báo giá" + nút hỏi giá qua Zalo, không cho thêm giỏ (kiểu `Product.price` thành `number \| null`; `origin`, `originNote` thành tùy chọn – không tự gán "Hàng Việt" khi nguồn không ghi). Khối "Hàng Việt nổi bật" chỉ lấy món có `origin` Việt/xuất khẩu |
| 07/12/2026 | Dev | Đầu trang `/san-pham` đổi theo ảnh mẫu khách gửi: ảnh tràn ngang phủ nâu đất, breadcrumb + tiêu đề trắng ở giữa, mép dưới là cung tròn màu nền (**ngoại lệ AGENTS.md §5** theo yêu cầu khách, như mép xé giấy trang Liên hệ), nút bo tròn "Tư vấn chọn quà" (mở Zalo) đặt trên đỉnh cung – thay nút "Shop now" của mẫu, không dùng làm nút cuộn xuống. Sửa 3 sản phẩm dùng chung ảnh `mam-ngu-qua.webp`: Thành Kính giữ ảnh nguyên khung, Bình An phóng vào mâm ngũ quả, Bộ lư hương phóng vào lư đồng (thêm trường `imageZoom`) |
| 07/12/2026 | Dev | Slide "Cây phong thủy" của hero đổi ảnh sang chậu sen đá thật (Wikimedia, Tbatb, CC BY-SA 4.0 → ghi nguồn nhỏ ngay trên slide); câu mô tả slide thêm "sen đá" cho khớp ảnh. Carousel 7 nhóm vẫn dùng ảnh kim tiền |
| 07/12/2026 | Dev | Header hòa vào hero ở 4 trang có hero (trang chủ, `/san-pham`, `/gioi-thieu`, `/lien-he`): đầu trang trong suốt, chữ và logo sáng; cuộn trong hero hiện nền nâu đất mờ; ra khỏi hero thì nền kem kéo xuống như rèm (tắt hiệu ứng khi `prefers-reduced-motion`). Hero trang chủ cao `100svh` nhưng tối đa `52rem`, màn hình lớn không còn bị hero chiếm hết |
| 08/12/2026 | Dev | Khách yêu cầu: dòng chữ nhỏ trên slide "Hoa tươi" của hero đổi từ slogan 3 sang câu logo dạng "Trao gửi yêu thương – đong đầy Bình An" (`siteConfig.taglineHero`). Slogan 3 vẫn dùng ở các chỗ khác |
| 08/12/2026 | Dev | Khách yêu cầu: header nền trắng đặc trên mọi trang, bỏ hiệu ứng trong suốt/đổi màu khi ở hero (thay mục 07/12 về header hòa vào hero). Hero 4 trang nằm ngay dưới header; hero trang chủ cao `100svh` trừ chiều cao header, tối đa `52rem` |
| 08/12/2026 | Dev | Khách đổi danh mục: 7 nhóm → **6 nhóm** có nhóm con (mục 5). Bộ lọc `/san-pham` thêm nhóm con (`?loai=`), mở dưới nhóm đang chọn. Nhóm Sản phẩm thực dưỡng có biểu tượng OCOP / VietGAP / GlobalGAP / Xuất khẩu / Phát thải thấp (`certs`), hiện chưa có danh sách đạt chuẩn → 5 món minh họa gắn nhãn "Mẫu" (TODO xác nhận). Bỏ khối "Nhà Ngọc An" ở trang chủ; thêm khối sản phẩm tượng trưng theo nhóm (26 ảnh AI tạm, docs/IMAGE_CREDITS.md). Phân loại lại từng sản phẩm trong 4 file JSON (`category` = nhóm mới, `nhom_con`, giữ `category_goc`) |
| 08/12/2026 | Dev | Footer thêm thông tin pháp lý từ Giấy chứng nhận đăng ký hộ kinh doanh: tên hộ kinh doanh, mã số hộ kinh doanh + ngày đăng ký lần đầu, mã số thuế (TODO xác nhận: dùng mã số hộ kinh doanh), địa chỉ trụ sở, điện thoại. Địa chỉ và SĐT coi là đã xác nhận theo giấy. Không đưa tên chủ hộ, email cá nhân |
| 08/12/2026 | Dev | Trang Giới thiệu: hero đổi đoạn mô tả thành danh sách "Chuyên kinh doanh" theo khách; thêm section "Nhãn hàng và chứng nhận uy tín" – dải logo (`public/images/brands/`) chạy ngang phải → trái, dừng khi hover/focus, có nút Tạm dừng (WCAG 2.2.2), tooltip chú thích khi hover/focus từng logo; tắt chạy khi `prefers-reduced-motion`. Câu chú thích khách gửi; "Gạo ngon nhất" và việc dùng logo chứng nhận cần xác nhận (TODO) |
| 08/12/2026 | Dev | Trang Giới thiệu: thêm lưới ảnh không gian cửa hàng theo mẫu khách (5 cột so le, chữ góc trên trái, danh sách điểm nhấn), giữ màu gốc ảnh; 9 ảnh phối cảnh nén WebP ≤ 140KB; ghi chú "Ảnh phối cảnh thiết kế cửa hàng". Tiêu đề "Nhãn hàng và chứng nhận uy tín" căn giữa |
| 08/12/2026 | Dev | Trang Giới thiệu: hero rút gọn chữ (tiêu đề "Hàng Việt chất lượng cho người Việt" – đổi 17/12, 4 nhãn lĩnh vực, dòng "Đặc biệt"). Lưới ảnh không gian cửa hàng: hover ảnh phóng nhẹ (`.zoom-soft`), bấm ảnh mở modal xem ảnh lớn (`<dialog>` gốc: Esc/nút đóng/bấm nền để đóng, nút và phím ← → chuyển ảnh, trả focus về ảnh đã bấm) |
| 08/12/2026 | Dev | Footer: thông tin pháp lý chuyển lên cột 1 (dưới đoạn giới thiệu); dòng © căn giữa; thêm cột "Chính sách" (8 mục, đầu tiên là "Chính sách bán hàng") link tới `/chinh-sach-ban-hang` và các neo `#doi-tra #giao-hang #thanh-toan #bao-mat #khieu-nai #gia-ban #dat-hang` (khai báo `POLICY_LINKS` trong `config/policy.ts`). Trang F10 **chưa làm** → các link hiện ra 404 |
| 08/12/2026 | Dev | Khách yêu cầu: nhóm Hoa tươi thêm 3 nhóm con trong bộ lọc `/san-pham` – Hồng một bông, Sen ba bông, Bó hoa hướng dương (mục 5). Gắn `nhom_con` "Bó hoa hướng dương" trong `public/hoa.json` cho bó hoa có hướng dương là hoa chính (liệt kê đầu tiên; không tính giỏ/lẵng/kệ); 3 file JSON còn lại không có sản phẩm hoa tươi. Trong dữ liệu hiện có **chưa có** sản phẩm hồng một bông, sen ba bông → 2 nhóm con này tạm trống (TODO xác nhận: sản phẩm, giá, ảnh) |
| 08/12/2026 | Dev | Thẻ sản phẩm ở các khối nhóm trang chủ (6 khối sản phẩm tượng trưng + Sản phẩm thực dưỡng + Hàng Việt nổi bật) đổi theo ảnh mẫu khách gửi: khung nâu đất bo tròn (thay xanh lá của mẫu – 9.2 cấm màu lạnh), ảnh bo bên trong, dải chữ đáy ảnh chỉ khi món có thông tin riêng (Nhà làm / Chuẩn xuất khẩu), phần dưới gồm tên + chip dịp (chỉ thẻ sản phẩm có giá; ô tượng trưng không có chip – khách yêu cầu) · vạch ngăn · giá + đơn vị và "Xem ↗" (ô tượng trưng không có giá chỉ có "Xem ↗"). Cả thẻ là một link tới trang chi tiết / trang lọc, không có nút Thêm vào giỏ trên thẻ trang chủ. Bỏ dải "Free delivery" của mẫu (không có trong mục 14). Component `components/product/FramedCard.tsx` |
| 08/12/2026 | Dev | "Mâm lễ hoa – trái cây Thành Kính" đổi sang ảnh riêng `photos/mam-cung-hoa-qua.webp` (mâm trái cây + bình cúc vàng); "Mâm ngũ quả Bình An" dùng `photos/mam-ngu-qua.webp` nguyên khung, bỏ phóng – hai thẻ không còn trùng ảnh |
| 08/12/2026 | Dev | Khách yêu cầu: thẻ sản phẩm trang chủ (khối Sản phẩm thực dưỡng, Hàng Việt nổi bật) đổi theo ảnh mẫu: khung nâu đất đậm ôm ảnh bo góc, dải chữ mảnh ở mép dưới ảnh (chỉ khi có nhãn Nhà làm / Chuẩn xuất khẩu), dưới ảnh: tên + chip dịp bên trái, vạch dọc, giá + nút "Chọn mua" bên phải (dưới 1280px khu giá xếp xuống dưới). `components/product/ProductCardFramed.tsx`, `ProductGrid card="framed"`. Thẻ trang `/san-pham` giữ nguyên. Bỏ dòng "Free Delivery" của mẫu (không thêm câu chính sách lặp trên mọi thẻ) |
| 08/12/2026 | Dev | Làm F10 – trang `/chinh-sach-ban-hang` theo ảnh mẫu khách: banner ảnh tối bo góc dưới, mục lục dính bên trái (tô mục đang đọc, mobile thu gọn), nội dung 10 mục nguyên văn PDF (sửa lỗi gõ theo Q10), bảng vận chuyển, khối liên hệ Zalo/Gọi cuối trang. Nội dung ở `config/policyContent.ts`, mọi con số đọc từ `POLICY` (thêm số ưu đãi 14.8). Neo các mục khớp cột "Chính sách" ở footer; "Giải quyết khiếu nại" neo vào dòng thời hạn khiếu nại (14.7); "Điều kiện cung cấp" neo mục 14.3 (TODO xác nhận) |
| 08/12/2026 | Dev | Trang Sản phẩm: sidebar lọc đổi dấu +/− thành mũi tên ▾ (xoay khi mở); "Nhóm sản phẩm" – nhóm có nhóm con bỏ số lượng, thay bằng nút ▾ mở/đóng danh sách nhóm con (nhóm con giữ số lượng; nhóm đang chọn mở sẵn), nhóm không có nhóm con giữ số lượng. Thêm phân trang 12 sản phẩm/trang: `?trang=n` (trang 1 không ghi URL, đổi lọc về trang 1), nút ‹ › + số trang rút gọn (1 … 4 5 6 … 10), chuyển trang cuộn về đầu lưới, dòng "Đang hiển thị 13–24 / N sản phẩm" |
| 08/12/2026 | Dev | Bật cờ demo trên Vercel (`ngoc-an-farmers-one.vercel.app`) cho buổi demo nội bộ 09/12: thêm biến `NEXT_PUBLIC_DEMO_REFERENCE_IMAGES=1` trong Environment Variables của Vercel rồi redeploy (`.env` bị gitignore nên Vercel không có biến → khối Sản phẩm đặc trưng và dữ liệu 4 file JSON không hiện). Link công khai này đang hiện dữ liệu/ảnh tham khảo của shop khác, chỉ chia sẻ nội bộ. TODO(xac-nhan): xóa biến + redeploy ngay sau demo, trước go-live |
| 09/12/2026 | Dev | Khách đổi nhóm & thứ tự (mục 5): Hoa tươi · Trái cây tươi · Sản phẩm thực dưỡng · Quà tặng · Sản phẩm nhà Ngọc An · Cây xanh – Dụng cụ – Đất trồng. Nhóm `dinh-duong` gộp vào `thuc-duong` (giữ nguyên 7 nhóm con); thêm nhóm `nha-ngoc-an` cho 2 món signature (bỏ nhóm con cũ của 2 món), thay mục lọc "Sản phẩm đặc trưng"; `dung-cu-trong-cay` đổi tên, giữ id và nhóm con. Hero đổi thành 6 slide theo đúng 6 nhóm (slide cây xanh dùng ảnh kim tiền CC0 thay sen đá CC BY-SA). Trang chủ: khối "Thực phẩm dinh dưỡng" giữ nguyên, lấy các món thực dưỡng có nhóm con; khối "Sản phẩm thực dưỡng" lấy các món không có nhóm con; khối "Sản phẩm đặc trưng" đổi tên "Sản phẩm nhà Ngọc An". Nhóm nhà Ngọc An chỉ có sản phẩm khi bật demo (dữ liệu shop khác). TODO(xac-nhan): danh sách sản phẩm nhà Ngọc An thật (signature.json có 7 món, web mới nhập 2) |
| 09/12/2026 | Dev | Khách yêu cầu: slide 5 hero (Sản phẩm nhà Ngọc An) dùng ảnh `images/hero/hero-banner-4` (bản mở rộng ngang của ảnh gạo ST25, cắt dấu Gemini, WebP). Ảnh tham khảo không giấy phép → chỉ demo nội bộ (`HERO_REFS` trong `config/demo.ts`) |
| 09/12/2026 | Dev | Khách yêu cầu: nhóm Sản phẩm nhà Ngọc An có đủ 8 món của `public/signature.json` – thêm 6 món vào `data/demoProducts.ts`: Bánh bò rễ tre, Bánh bò lá dứa, Rau câu dưỡng nhan (10 khay tim, 500.000 ₫), Yaourt úp ngược, Nước ép thực dưỡng, Bowl trái cây. Món không có giá trong JSON → "Liên hệ báo giá"; không gán xuất xứ; chỉ Yaourt gắn "nhà làm" (JSON ghi rõ). Khối trang chủ đổi từ lưới 2 cột sang `ProductGrid` 4 cột + "Xem tất cả", đoạn dẫn mới. Chỉ demo nội bộ. TODO(xac-nhan): giá, quy cách, nguồn ảnh; ảnh signature3 là mẹt bánh hình lá xanh/vàng/trắng, cần xác nhận đúng là "Bánh bò rễ tre" |
| 09/12/2026 | Dev | Khách yêu cầu: slide 6 hero (Cây xanh – Dụng cụ – Đất trồng) đổi ảnh kim tiền → `photos/plant-sen-da.webp` (Wikimedia, Tbatb, CC BY-SA 4.0), hiện dòng "Ảnh: Tbatb, CC BY-SA 4.0" có link nguồn ở góc trên phải slide. Carousel nhóm vẫn dùng ảnh kim tiền |
| 09/12/2026 | Dev | Cập nhật giá nhóm Sản phẩm nhà Ngọc An theo `public/signature.json` mới: Bánh bò rễ tre 89.000 ₫, Bánh bò lá dứa 49.000 ₫, Yaourt úp ngược 10.000 ₫, Nước ép thực dưỡng 31.500 ₫, Bowl trái cây 169.000 ₫ (gạo, tỏi đen, rau câu giữ nguyên). Không hiện `old_price` (không làm giá gạch). Giá tham khảo, TODO(xac-nhan) |
| 09/12/2026 | Dev | Khách chốt: bỏ tag chữ "Nhà làm" ở góc trên trái ảnh thẻ sản phẩm (`ProductCard`). Từ nay **không** đặt tag dạng chữ lên ảnh sản phẩm; nếu cần thì chỉ dùng tag dạng hình ảnh (logo). Trang chi tiết vẫn ghi "Nhà làm" ở dòng Nguồn gốc (chữ dưới ảnh) |
| 09/12/2026 | Dev | Khách yêu cầu: slide 6 hero (Cây xanh – Dụng cụ – Đất trồng) dùng `images/hero/hero-banner-5.webp` (bản mở rộng ngang của ảnh sen đá CC BY-SA 4.0, cắt dấu Gemini). Dòng ghi nguồn đổi thành "Ảnh: Tbatb, CC BY-SA 4.0 (đã chỉnh sửa)". Hiện cả khi tắt demo |
| 09/12/2026 | Dev | Khách yêu cầu: bỏ dòng ghi nguồn "Ảnh: Tbatb, CC BY-SA 4.0 (đã chỉnh sửa)" trên slide 6 hero, giữ ảnh `hero-banner-5`. Dev đã báo: CC BY-SA 4.0 bắt buộc ghi tác giả → hiện web chưa đáp ứng license. TODO(xac-nhan): trước go-live ghi nguồn ở chỗ khác (footer) hoặc đổi sang ảnh CC0 |
| 09/12/2026 | Dev | Khách yêu cầu: Quà tặng thêm 2 nhóm con **Cây xanh**, **Cây phong thủy**; 9 món cây (`public/cay_phong_thuy.json`) và 2 món cây minh họa thuộc **cả** Cây xanh – Dụng cụ – Đất trồng (nhóm chính) và Quà tặng (nhóm phụ, trường mới `Product.alsoIn`). Chia theo ý nghĩa phong thủy: phát tài búp sen ×2, kim tiền ×2, hồng lộc, hạnh phúc ×2, kim ngân, phát lộc → Cây phong thủy; sống đời, sen đá → Cây xanh. Bộ lọc `/san-pham` + số đếm tính cả nhóm phụ; trang chi tiết thêm dòng "Cũng thuộc". JSON: `category` đổi thành "Cây xanh – Dụng cụ – Đất trồng", thêm `danh_muc_phu` |
| 09/12/2026 | Dev | Đồng bộ `public/signature.json` mới lên web: đổi tên "Gạo ST25 Neptune túi 5kg" → "Gạo ST25 – Gạo ngon nhất" (slug `gao-st25-gao-ngon-nhat`), "Tỏi đen HVQY 500g – Học viện Quân y" → "Tỏi đen Mộc Đan" (slug `toi-den-moc-dan`); giá, mô tả 8 món đã khớp. TODO(xac-nhan): mô tả tỏi đen trong JSON vẫn ghi "do Học viện Quân Y sản xuất", mâu thuẫn tên Mộc Đan; ảnh gạo mới chưa có file |
| 09/12/2026 | Dev | Khách yêu cầu: ảnh sản phẩm Gạo ST25 – Gạo ngon nhất đổi sang ảnh bao bì `images/signature/signature9.jpg` (cắt dấu Gemini) ở thẻ `/san-pham`, khối trang chủ và trang chi tiết; cập nhật `image` trong `public/signature.json`. Ảnh nhóm Nhà Ngọc An (carousel) và banner hero slide 5 vẫn dùng ảnh gạo cũ `signature2.jpg` |
| 09/12/2026 | Dev | Sửa: bộ lọc `/san-pham` trên mobile tự đóng sau khi chọn một mục lọc (link nhóm, nhóm con, dịp, giá, "Bỏ lọc"); nút ▾ mở nhóm con không đóng bảng |
| 09/12/2026 | Dev | Sửa: trang Liên hệ trên mobile lộ đường kẻ mờ dưới mép xé giấy của banner (khe subpixel nền nâu giữa banner và khối thẻ liên hệ) → khối thẻ liên hệ đè lên banner 1px (`-mt-px`) |
| 09/12/2026 | Dev | Khách yêu cầu: bỏ dòng "Biểu tượng chứng nhận trên ảnh là mẫu minh họa, chưa phải chứng nhận thật." ở trang chi tiết mọi sản phẩm. Dev đã báo: đây là chỗ hiển thị duy nhất cho biết logo chứng nhận (`certSample`) là minh họa (nhãn "Mẫu" trên ảnh đã bỏ 08/12) → logo mẫu nay hiện như chứng nhận thật, trái Q4/Q11 và AGENTS §3/§4; khách chọn chỉ bỏ dòng chữ, giữ logo. aria-label vẫn ghi "minh họa". TODO(xac-nhan): trước go-live thay bằng chứng nhận đã xác nhận hoặc ẩn logo mẫu |
| 09/12/2026 | Dev | Khách yêu cầu: nhóm Sản phẩm nhà Ngọc An có câu nguyên văn "Bán tại quầy; nhận ship số lượng lớn, đặt trước" – hiện ở `/san-pham?nhom=nha-ngoc-an` (khung ghi chú trên lưới) và dưới mô tả trang chi tiết các món của nhóm. Khai báo ở `Category.note` (`data/categories.ts`). Không kèm số liệu; điều kiện giao/đặt trước cụ thể vẫn theo mục 14 |
| 09/12/2026 | Dev | Khách yêu cầu: footer dùng logo màu gốc (`logo-wordmark.png`, nâu đất) thay logo trắng; nền footer đổi từ nâu đất sang vàng cát nhạt `sand-soft` #FAF0DD để logo không bị chìm; chữ ink/nâu đất, tiêu đề cột và hover cam đất đậm `terracotta-deep`, nút MXH viền nâu đất |
| 09/12/2026 | Dev | Khách gửi mẫu "Phiếu đặt hàng hoa tươi & trái cây" (PDF 3 trang) và yêu cầu thêm section form phiếu đặt hàng cho khách đặt **số lượng lớn**. Thêm F13, đặt ở trang Liên hệ (sau khối giao hàng/bản đồ). Bỏ "Trạng thái đơn", chữ ký 3 bên của mẫu giấy (việc nội bộ). Mẫu giấy chỉ có 2 hình thức thanh toán (tiền mặt, chuyển khoản) – web dùng danh sách 5 hình thức theo 14.6. Không đặt ngưỡng "số lượng lớn" (mẫu và chính sách không có số). TODO(xac-nhan): ĐVT gợi ý (bó, giỏ, hộp, kg, lẵng, chậu…) |
| 09/12/2026 | Dev | Khách yêu cầu làm lại section F13 theo ảnh mẫu "Báo giá quà tặng doanh nghiệp": thay phiếu nhiều phần (theo PDF) bằng form gọn 6 trường + 2 ô chọn (xem F13). Bỏ bảng sản phẩm nhiều dòng, giá tham khảo, tạm tính, hình thức giao/nhận, người nhận, thanh toán dự kiến. TODO ĐVT ở dòng trên không còn áp dụng |
| 11/12/2026 | Dev | Yêu cầu làm thêm hệ thống CMS (F14, trước đây "trang quản trị" nằm ngoài phạm vi). Tách repo thành 2 dự án độc lập: `fe/` (toàn bộ website Next.js cũ, chuyển nguyên bằng `git mv`) và `be/` (Payload CMS 3.96, admin tiếng Việt, cổng 3001; CSDL ban đầu SQLite, cùng ngày đổi sang MongoDB Atlas theo yêu cầu; ảnh tải lên lưu trên Cloudinary qua adapter tự viết vì Payload không có adapter Cloudinary chính thức). `docs/`, `AGENTS.md` giữ ở gốc; đường dẫn file trong tài liệu (app/, components/, config/, data/, public/…) từ nay tính từ `fe/`. Chưa đổi chức năng website |
| 11/12/2026 | Dev | Theo bảng phạm vi hợp đồng (hạng mục 7–11): thêm F14a–F14e (tài khoản 2 vai trò, sản phẩm/nhóm/dịp, đơn hàng + email Gmail SMTP/Resend, banner & trang nội dung, nhập liệu ban đầu). fe chuyển sang đọc dữ liệu từ CMS; form đặt hàng ghi đơn vào CMS, vẫn giữ gửi Zalo |
| 11/12/2026 | Dev | Giai đoạn 5 F14: fe đọc danh mục, banner hero, trang Giới thiệu, trang Chính sách từ CMS (`fe/lib/cms.ts` + `CatalogProvider` cho client component; route `fe/app/api/revalidate`). Không đặt `CMS_URL` → dữ liệu tĩnh như trước. Không đổi giao diện. Đã chạy thử với CMS thật (MongoDB tạm): đủ 81 trang sản phẩm, sửa giá trong admin → web cập nhật ngay, đặt hàng trên web → đơn "Mới" trong CMS |
| 11/12/2026 | Dev | Viết lại CMS (`be/`) từ đầu theo yêu cầu, bỏ Payload (giao diện `/admin` không đạt). Giữ nguyên nghiệp vụ F14a–F14e; tự viết đăng nhập (phiên lưu MongoDB, mật khẩu scrypt), phân quyền, tải ảnh Cloudinary, email, API công khai cho fe (`/api/public/*`); vai trò kỹ thuật *Website* đổi thành API key quản lý trong Cài đặt. Giao diện quản trị tự thiết kế (Tailwind, màu thương hiệu). Bản Payload sao lưu ngoài repo |
| 11/12/2026 | Dev | Ẩn nhóm "Nội dung web" (Banner trang chủ, Trang Giới thiệu, Trang Chính sách) khỏi menu quản trị theo yêu cầu. Trang và dữ liệu giữ nguyên, mở được bằng đường dẫn trực tiếp (chỉ Quản trị viên) |
| 11/12/2026 | Dev | Hiện lại nhóm "Nội dung web" trong menu quản trị; chép nội dung web hiện tại (banner, Giới thiệu, Chính sách, cùng sản phẩm/danh mục) vào CMS bằng `npm run seed` để khách sửa trực tiếp |
| 11/12/2026 | Dev | Thêm trình sửa trên giao diện cho Banner trang chủ, trang Giới thiệu, trang Chính sách (F14d): trang web thật hiện trong admin, bấm chữ để sửa, bấm ảnh để đổi; bản nháp riêng, chỉ lên web khi bấm Lưu |
| 11/12/2026 | Dev | Phân quyền nhân viên theo từng mục menu (F14a): Quản trị viên chọn mục nhân viên được dùng; làm lại trang Tài khoản (thêm/sửa trong popup, xóa có popup xác nhận) |
| 11/12/2026 | Dev | Thêm khối Doanh thu ở trang Tổng quan (F14c): hôm nay, 3 ngày trước, tuần, tháng, quý, năm; chỉ Quản trị viên xem |
| 11/12/2026 | Dev | Khối Doanh thu đổi sang biểu đồ cột, ghi tổng doanh thu trên mỗi cột |
| 11/12/2026 | Dev | CMS: bỏ ô Điểm lấy nét / Phóng ảnh ở form sản phẩm và công tắc, nhãn "Trang nghiêm" ở trang Dịp tặng (giá trị đã lưu giữ nguyên, web vẫn dùng) |
| 11/12/2026 | Dev | Ảnh trang Giới thiệu hết mờ: `sizes` tính theo bề ngang ảnh hiển thị (ô cao + object-cover) thay vì bề ngang ô. Thư viện ảnh CMS nhắc dùng ảnh rộng ≥ 1400px, đánh dấu "Ảnh nhỏ" |
| 11/12/2026 | Dev | Bỏ trang Cài đặt (`/admin/cai-dat`): API key cho website gửi đơn đặt bằng biến `CMS_API_KEY` trùng nhau ở `be/.env` và `fe/.env.local`, không tạo key trong admin; bỏ nút gửi email thử |
| 11/12/2026 | Dev | CMS Đơn hàng: cột STT, sắp xếp Mới nhất / Cũ nhất / Tên khách A→Z / Z→A (thứ tự chữ cái tiếng Việt); ẩn "0 kết quả" khi danh sách trống. Bỏ dòng mô tả trang Dịp tặng |
| 11/12/2026 | Dev | Màn xác nhận đặt hàng gọn trong 1 màn hình: desktop 2 cột (xác nhận, mã đơn, nút Zalo/Gọi \| món, tổng, thông tin giao), danh sách món dài thì cuộn trong khung, tự cuộn tới thẻ xác nhận |
| 11/12/2026 | Dev | Xử lý đơn (F14c): nhân viên đi từng bước hoặc Hủy; chỉ Quản trị viên chọn trạng thái bất kỳ, chọn chip chỉ đổi nút chính để xác nhận lần nữa |
| 12/12/2026 | Dev | Vào admin bằng đường dẫn của web (`<tên miền web>/admin`, Next.js Multi-Zones): fe chuyển tiếp `/admin`, `/api/admin`, `/cms-static`, `/media` sang CMS (`CMS_URL`); CMS dùng `assetPrefix` `/cms-static`, ảnh riêng ở `public/cms-static/`, cho phép tên miền web gọi Server Action. Địa chỉ riêng của CMS vẫn dùng được |
| 11/12/2026 | Dev | Trình sửa trên giao diện (F14d): kéo một ảnh thả lên ảnh khác cùng nhóm (ảnh cửa hàng, ảnh các slide banner) để đổi chỗ 2 ảnh |
| 11/12/2026 | Dev | F10 + F14d: tách trang Chính sách thành trang tổng `/chinh-sach-ban-hang` và mỗi mục 1 trang `/chinh-sach-ban-hang/<mã mục>`; footer link thẳng tới trang mục ("Giải quyết khiếu nại" → `/doi-tra#khieu-nai`). CMS: `/admin/chinh-sach` sửa tiêu đề, đoạn dẫn và mục lục (thêm, kéo đổi thứ tự, xóa); mỗi mục có trang sửa riêng `/admin/chinh-sach/<mã mục>` (sửa trên giao diện + dạng form, đổi được mã mục = đường dẫn). Mã mục không được trùng |
| 11/12/2026 | Dev | F10: bỏ trang tổng Chính sách theo yêu cầu khách – `/chinh-sach-ban-hang` chuyển tới mục đầu tiên; mục lục bỏ link "Xem tất cả mục"; "Chính sách bán hàng" trên đường dẫn banner thành chữ thường. CMS `/admin/chinh-sach`: khung xem trước hiện mục đầu, "Đoạn dẫn" thành "Mô tả" (chỉ dùng cho Google) |
| 11/12/2026 | Dev | Khách yêu cầu phân loại lại nhóm Quà tặng (mục 5): bỏ 7 nhóm con cũ (Quà tặng hoa, Quà tặng trái cây, Hoa kết hợp trái cây, Mâm lễ, Hộp quà thực dưỡng, Cây xanh, Cây phong thủy), thay bằng 4 gói Tiêu chuẩn · Phổ thông · Cao cấp · VIP; sản phẩm tự vào gói theo giá. Trang `/san-pham?nhom=qua-tang` hiện bảng 4 gói (14.13), phí gói chỉ hiển thị, không cộng vào tạm tính. CMS tự gán gói khi lưu sản phẩm; dữ liệu cũ trong CSDL chuyển bằng `npm run migrate:goi-qua` (be) |
| 11/12/2026 | Dev | Footer bỏ ", cấp lần đầu ngày 02/12/2026" sau số Giấy CNĐK hộ kinh doanh (giữ số giấy và mã số thuế). CMS trang Chính sách: mục lục chuyển vào popup nút "Mục lục" để khung web hiện đầy đủ; bỏ câu "Mỗi mục là 1 trang riêng trên web" |
| 11/12/2026 | Dev | F14d trang Chính sách: bỏ nút/popup "Mục lục" trong CMS; sửa thẳng trong khung xem trước – thêm/xóa dòng, mục con, danh sách, bảng, hàng bảng; mục lục bên trái: nút "+ Thêm mục", kéo thả đổi thứ tự, bấm tên mục đang mở để sửa tên, bấm mục khác để mở trang sửa mục đó. Trang thật bỏ qua dòng trống |
| 11/12/2026 | Dev | F14d trang Chính sách: sửa danh sách/bảng trong khung như Word, bỏ nút trên từng dòng/hàng – Enter thêm dòng (hàng bảng), xóa hết chữ rồi Backspace xóa dòng (dòng cuối thì xóa cả khối), Tab ở dòng trống thành mục con, Shift+Tab trả lại; con trỏ tự sang dòng mới. Rê chuột vào khối chỉ hiện "+ Bảng" (bảng: "+ Dòng", "+ Bảng", "Xóa bảng"); danh sách rỗng hiện 1 dòng mờ "bấm để nhập" |
| 11/12/2026 | Dev | F14d trang Chính sách: bấm mục khác (mục lục, Mục trước/Mục sau) trong khung sửa → đổi mục ngay tại chỗ, không tải lại khung, không mất thay đổi chưa lưu; đường dẫn admin đổi theo mục đang mở |
| 12/12/2026 | Dev | F14d trang Chính sách: rê chuột vào vùng Mục lục / Nội dung trong khung sửa → hiện thanh nút ở góc trên bên trái vùng đó (Mục lục: "+ Thêm mục"; Nội dung: "+ Dòng", "+ Bảng" thêm vào cuối mục) kèm ghi chú phím tắt; bỏ dòng hướng dẫn cố định, bỏ nút "+ Thêm mục" cuối mục lục; bảng chỉ còn "Xóa bảng" khi rê chuột |
| 12/12/2026 | Dev | F14d trang Chính sách: rê chuột vào 1 dòng (hoặc hàng bảng) hiện tay nắm ⋮⋮ để kéo thả đổi vị trí trong cùng danh sách/bảng và nút thùng rác để xóa (dòng duy nhất: xóa cả danh sách; bảng giữ tối thiểu 1 hàng) |
| 12/12/2026 | Dev | F14d trang Chính sách: mục lục trong khung sửa – rê chuột vào mục hiện thùng rác xóa mục (hỏi lại trước khi xóa, còn 1 mục thì không xóa được); xóa chính mục đang mở thì chuyển sang mục ngay trên |
| 12/12/2026 | Dev | F14d (Banner, Giới thiệu, Chính sách): hoàn tác / làm lại – Ctrl+Z, Ctrl+Shift+Z (Ctrl+Y) trong khung hoặc ngoài ô nhập, kèm 2 nút ở thanh lưu (tối đa 100 bước, gõ liền nhau gộp 1 bước, mỗi lần thêm/xóa/kéo là 1 bước); nút "Hủy" bỏ mọi thay đổi chưa lưu (hỏi lại) về bản đang hiện trên web. Khung đặt lại chữ và vẽ lại tại chỗ, không tải lại |
| 12/12/2026 | Dev | F14d trang Chính sách: thanh nút vùng Mục lục thêm nút "Sửa tên mục" – chỉ sau khi bấm mới sửa được tên các mục ngay trong mục lục (vùng viền đỏ cam, tạm tắt kéo thả, bấm mục không chuyển trang); bấm "✓ Xong" để khóa lại |
| 12/12/2026 | Dev | F14d: thanh nút vùng (Mục lục / Nội dung) trong khung sửa bám theo khi cuộn – dính ngay dưới header suốt chiều cao vùng, vẫn chỉ hiện khi rê chuột (hoặc đang bật "Sửa tên mục") |
| 12/12/2026 | Dev | CMS: mọi câu hỏi xác nhận (xóa mục/bảng, Hủy thay đổi, rời trang khi chưa lưu) dùng hộp xác nhận của CMS thay cho hộp "localhost says" của trình duyệt; bấm link trong admin khi form còn thay đổi chưa lưu cũng hỏi bằng hộp này (tải lại/đóng tab vẫn là hộp của trình duyệt – không đổi được) |
| 12/12/2026 | Dev | Sửa lỗi F14d: bấm mục liên tiếp trong khung sửa Chính sách có lúc khung vẫn hiện mục cũ (tiêu đề admin đã đổi) – khung báo lại mục đang hiện sau mỗi lần chuyển, lệch thì CMS gửi lại lệnh chuyển |
| 12/12/2026 | Dev | CMS form sản phẩm: thêm ô chọn "Giá liên hệ (không ghi giá)" – chọn thì khóa ô giá, web hiện "Liên hệ báo giá"; không chọn thì bắt buộc nhập giá. Bỏ ô "Thứ tự" khỏi form (giữ giá trị đang có, sản phẩm mới mặc định 100) |
| 12/12/2026 | Dev | CMS form sản phẩm, khối Nguồn gốc & chứng nhận chỉ hiện ô hợp với nhóm: chứng nhận (Thực dưỡng) / nhãn Đặc sản vùng miền (Trái cây tươi), "Đạt OCOP thật" (Thực dưỡng, Nhà Ngọc An), "Nhà Ngọc An làm" (Nhà Ngọc An); bỏ dòng ghi chú chứng nhận ở nhóm khác. Đổi sang nhóm không hợp thì lưu tự tắt OCOP / Nhà làm |
| 12/12/2026 | Dev | F14d tăng tốc khung sửa: xem trước Chính sách vẽ sẵn mọi mục (ẩn mục khác) → đổi mục chỉ bật/tắt trong khung, không gọi máy chủ; lớp "Đang tải trang web…" tắt ngay khi khung sẵn sàng sửa, không chờ tải hết ảnh |
| 12/12/2026 | Dev | F14d: CMS `/admin/chinh-sach` mở thẳng trang sửa mục 1 (giống web không có trang tổng); "Tiêu đề chung" và "Mô tả" chuyển vào thẻ "Thông tin chung của trang" ở trang sửa mục; thêm/xóa/đổi thứ tự mục làm ngay trong mục lục của khung. Trang tổng chỉ còn hiện khi chưa có mục nào |
| 12/12/2026 | Dev | F14d trang Giới thiệu: khung sửa cho bấm từng logo ở dải "Nhãn hàng và chứng nhận uy tín" để đổi ảnh (trường `trust.<i>.logo`; không kéo đổi chỗ riêng logo vì logo gắn với tên/chú thích). Logo co vừa thẻ, giữ tỉ lệ, không phóng to quá cỡ ảnh gốc |
| 12/12/2026 | Dev | Trang chi tiết sản phẩm Quà tặng: khung "Nâng cấp quà tặng" (14.14) ở màn lớn nằm dưới cả ảnh lẫn phần thông tin, trải hết chiều ngang, các lựa chọn xếp nhiều cột tự xuống dòng (màn nhỏ vẫn nằm ngay trên nút mua, lựa chọn dùng chung); khối "Ưu đãi quà tặng" chuyển lên ngay dưới giá; màn nhỏ xếp nút mua thành 2 hàng [số lượng | Thêm vào giỏ], [Mua ngay | Zalo] |
| 12/12/2026 | Dev | CMS Đơn hàng: đổi trạng thái nhanh ngay trên danh sách (bấm nhãn trạng thái → chọn), cùng quy tắc với trang chi tiết: Quản trị viên chọn bất kỳ; nhân viên chỉ sang bước kế tiếp hoặc Hủy (hỏi xác nhận khi Hủy); mỗi lần đổi ghi lịch sử trạng thái |
| 12/12/2026 | Dev | CMS menu: mục "Đơn hàng" hiện số đơn đang ở trạng thái Mới (ẩn khi 0, quá 99 ghi 99+); cập nhật mỗi lần chuyển trang và mỗi 60 giây khi tab đang mở |
| 12/12/2026 | Dev | F14c sửa lỗi không có email báo đơn trên Vercel: gửi mail sau phản hồi bằng `after()` của Next (trước đây promise chạy ngầm bị dừng khi hàm serverless trả phản hồi) |
| 12/12/2026 | Dev | CMS tăng tốc: bản chạy thật không bắt request chờ tạo index MongoDB khi khởi động lạnh; đọc phiên đăng nhập + người dùng trong 1 lượt gọi DB |
| 14/12/2026 | Dev | Sửa lỗi QA: (1) trang mục Chính sách trên mobile bị tràn ngang khi mục có bảng – cột lưới mobile `minmax(0,1fr)`, bảng cuộn ngang trong khung riêng; (2) thêm trang 404 `app/not-found.tsx` theo giao diện web (tiếng Việt, header/footer, nút "Về trang chủ", "Xem sản phẩm"), thay trang 404 mặc định nền đen tiếng Anh |
| 14/12/2026 | Dev | Sửa lỗi QA SEO: 6 nhóm sản phẩm có trang riêng `/san-pham/nhom/<nhóm>` (title, description, H1, ảnh banner, canonical riêng); sitemap, header, footer, carousel trang chủ, đường dẫn trang chi tiết đổi sang link mới |
| 14/12/2026 | Dev | Sửa lỗi QA CMS: ô tìm Đơn hàng, Sản phẩm, Thư viện ảnh (và tìm sản phẩm khi tạo đơn) không phân biệt dấu/hoa thường, tự cắt khoảng trắng (`be/src/lib/search.ts`, không cần thêm trường DB); tìm đơn theo SĐT dạng 0xxx, +84xxx, 84xxx đều khớp; tìm đơn theo cả tên người nhận |
| 12/12/2026 | Dev | F4 màn xác nhận đặt hàng: đặt thành công thì ẩn breadcrumb + tiêu đề + đoạn dẫn của trang `/dat-hang`, chỉ còn thẻ xác nhận; thẻ thêm dòng nhỏ "Ngọc An xác nhận đơn qua điện thoại hoặc Zalo trước khi giao." và 2 nút "Tiếp tục mua sắm" (`/san-pham`), "Về trang chủ" (`/`) |
| 12/12/2026 | Dev | F14a đăng nhập: thêm "Ghi nhớ đăng nhập" (30 ngày / hết khi đóng trình duyệt). Nút "Đăng nhập nhanh" **chỉ khi chạy dev** (`next dev`, không bao giờ ở bản build): dùng tài khoản `DEV_LOGIN_EMAIL`/`DEV_LOGIN_PASSWORD` trong `be/.env`, vẫn kiểm tra mật khẩu như đăng nhập thường; để trống thì không hiện nút |
| 12/12/2026 | Dev | Khách yêu cầu: Quà tặng bỏ hẳn **Cây xanh**, **Cây phong thủy** – xóa 2 nhóm con `qua-cay-xanh`, `qua-cay-phong-thuy` trong CSDL và gỡ Quà tặng khỏi nhóm phụ (`alsoIn`) của 9 món cây + 2 món cây minh họa (fe `data/`, `be/seed/data.json`, CSDL). Các nhóm con khác của Quà tặng trong CSDL giữ nguyên |
| 12/12/2026 | Dev | Khách chọn: Quà tặng dùng **4 gói theo giá** (đã chạy `migrate:goi-qua` trên CSDL, xóa 5 nhóm con cũ). Nhập **166 sản phẩm Quà tặng** (giỏ/hộp/khay trái cây, mâm lễ, giỏ/lẵng hoa, chậu lan hồ điệp) từ ảnh + giá khách gom ở shop khác (`fe/public/images/hoa-tuoi`, `trai-cay-tuoi`) vào CMS: `be/seed/gift-products.json` + `npm run import:qua-tang`. Ảnh lọc từng tấm, bỏ ảnh có logo/watermark/thiệp ghi tên người–công ty (107 ảnh bị loại); bó hoa thường, kệ hoa, vòng hoa, trái cây theo kg không đưa vào. Giá giữ nguyên giá shop nguồn (giá tham khảo). **Khách chấp nhận hiện công khai dù ảnh chưa có giấy phép** (trái AGENTS §5) – mọi món đánh dấu "cần ảnh thật". TODO(xac-nhan): giá và ảnh thật của Ngọc An |
| 19/12/2026 | Dev | Khách gửi danh mục **Sản phẩm thực dưỡng** (Google Sheet "DANH MUC SAN PHAM-NGOC AN-CHOT CHAO HANG", 162 món, 7 tab). Theo chỉ đạo: **xóa hẳn 17 sản phẩm thực dưỡng mẫu** trên CSDL (cũng mất khỏi Quà tặng › Sản phẩm thực dưỡng) và nhập 162 món vào 7 nhóm con (tab NAK → Sản phẩm khác, NABH → Ngũ cốc/bột/hạt/bánh hạt, NAAL → Sản phẩm sinh học, an lành): `be/seed/thuc-duong-products.json` + `npm run import:thuc-duong`. Giữ nguyên tên/quy cách/giá của khách, chỉ sửa lỗi gõ (mảng cầu → mãng cầu, RABUSIA → ROBUSTA, Son La → Sơn La). Ảnh: tách 135 ảnh từ 2 file .xlsx khách tải về (ghép theo dòng/mã), lưu `be/seed/thuc-duong-images/<MÃ>.webp`; 27 món khách ghi "Hình ảnh đang cập nhật" tạm dùng ảnh minh họa nhóm, đánh dấu "cần ảnh thật". TODO(xac-nhan): ảnh 27 món còn thiếu, mô tả, nguồn gốc, chứng nhận từng món. Cùng ngày: chỉ giữ sản phẩm có trong file khách, xóa thêm 2 món mẫu cũ ở Quà tặng › Sản phẩm thực dưỡng (Hộp mứt Tết 5 loại vị saffron, Hộp quà Nông Sản Việt); nhóm con này hiện trống, chờ khách gửi |
| 19/12/2026 | Dev | Khách gửi 16 giỏ/tháp hoa trái cây (ảnh chụp danh sách + 16 ảnh gốc, chỉ có giá). Theo chỉ đạo: **xóa hẳn 141 sản phẩm mẫu** nhóm Quà tặng › Hoa & trái cây trên CSDL (giữ Mâm dâng lễ) và nhập sản phẩm khách: `be/seed/hoa-trai-cay-products.json` + ảnh `be/seed/hoa-trai-cay-images/<MÃ>.webp` + `npm run import:hoa-trai-cay`. Mã NAHTC1–16 và tên do dev đặt theo hình; số 12 trùng ảnh và giá với số 9 nên chỉ nhập 15 món (Sheet checklist vẫn ghi đủ 16 dòng). Dịp: Chúc mừng, Sinh nhật, 20/11, 8/3 (khách yêu cầu), gói quà tự tính theo giá; người nhận: cả 5 nhóm (Bạn bè, Người thân, Thầy cô, Ba mẹ, Đối tác/doanh nghiệp) theo yêu cầu khách, sửa riêng từng món qua cột thứ 4 trong JSON. TODO(xac-nhan): tên thật, thành phần, dịp từng món; món số 12 có phải sản phẩm riêng không |
| 19/12/2026 | Dev | Khách yêu cầu ghi chú chữ **đỏ** "Giá có thể tăng giảm tùy theo mùa của hoa, trái cây." dưới giá trên **thẻ sản phẩm** (mỗi thẻ – ngoại lệ quy tắc nhãn lặp ghi 1 lần ở cấp lưới, khách chọn) và **trang chi tiết**, chỉ cho sản phẩm thuộc Hoa tươi, Trái cây tươi, Quà tặng › Hoa & trái cây (gồm Mâm dâng lễ), kể cả nhóm phụ, và có giá. Màu token mới `--color-alert` #B3261E (6,4:1 trên ivory), chỉ dùng cho dòng này; không đè lên ảnh |
| 12/12/2026 | Dev | Thêm 14.14 Nâng cấp quà tặng: trang chi tiết sản phẩm Quà tặng cho chọn thêm 8 hạng mục (giỏ size lớn, nơ nghệ thuật, đèn LED, giỏ mây/cói, thú bông tốt nghiệp, trang trí Tết…); phụ thu cộng vào giá món trong tạm tính, "Phụ kiện khác" báo giá sau. Giỏ hàng, đơn (CMS tự tính lại), email và trang đơn trong admin hiện các hạng mục đã chọn |
| 12/12/2026 | Dev | Khách yêu cầu: thẻ 4 gói quà tặng (14.13, trang `/san-pham?nhom=qua-tang`) bỏ đoạn dẫn "Sản phẩm được xếp vào gói theo giá… Ngọc An báo khi xác nhận đơn"; làm lại thẻ nổi bật hơn: đầu thẻ nền đậm dần theo hạng (VIP nền nâu đất), khoảng giá đơn dạng nhãn, phí gói chữ lớn, quy cách gộp size, vật tư dạng dấu ✓, ô "Phù hợp" riêng |
| 12/12/2026 | Dev | Thêm 14.15 Ưu đãi quà tặng (miễn phí Gói 01 / giảm 90.000 ₫ cho đơn trái cây, hoa tươi từ 1.500.000 ₫; chiết khấu từ 10 giỏ, banner/thiệp logo riêng, VAT, giao theo danh sách) – hiện ở trang chi tiết sản phẩm Quà tặng, chỉ hiển thị chữ, không tự giảm vào tạm tính |
| 12/12/2026 | Dev | Khách yêu cầu: trang `/san-pham?nhom=qua-tang` khi chọn 1 gói (lọc `loai`) hiện thêm cạnh thẻ gói 2 thẻ gọn cùng kiểu: bảng giá "Nâng cấp quà tặng" (14.14, chỉ xem – chọn ở trang chi tiết) và "Ưu đãi quà tặng" (14.15) |
| 12/12/2026 | Dev | Khách yêu cầu: nút "Đăng nhập nhanh" (F14a) hiện được cả trên bản build (Vercel) khi đặt thêm `QUICK_LOGIN_IN_PRODUCTION=1` cùng `DEV_LOGIN_EMAIL`/`DEV_LOGIN_PASSWORD` (mặc định vẫn chỉ khi chạy dev). Ai mở trang đăng nhập cũng bấm được → chỉ dùng khi demo, TODO(xac-nhan): xóa biến trước khi chạy thật |
| 12/12/2026 | Dev | Khách yêu cầu: CMS Tạo đơn chọn sản phẩm theo danh mục – khung "Chọn sản phẩm" có chip 6 nhóm → nhóm con, lưới thẻ sản phẩm (ảnh, tên, giá; bấm để thêm, thẻ đã chọn hiện ×số lượng), ô tìm lọc trong nhóm đang chọn, "Xem thêm" 24 món/lần; cột phải "Sản phẩm đã chọn" + tạm tính, dính khi cuộn. Sản phẩm "Liên hệ báo giá" không thêm được |
| 12/12/2026 | Dev | SEO cơ bản: `app/sitemap.ts` (`/sitemap.xml`: trang chủ, `/san-pham` + từng nhóm `?nhom=`, mọi sản phẩm kèm ảnh, Giới thiệu, Liên hệ, từng mục Chính sách) và `app/robots.ts` (chặn `/admin`, `/api/`, `/cms-static/`, giỏ hàng, đặt hàng, xem trước). Mỗi trang có title + meta description riêng và canonical; sản phẩm: "Tên – Nhóm", mô tả từ mô tả ngắn + mô tả (≤ 160 ký tự); mục chính sách: mô tả lấy từ nội dung mục. URL gốc `NEXT_PUBLIC_SITE_URL` (chưa đặt thì dùng tên miền production Vercel) – TODO(xac-nhan): đặt tên miền thật khi go-live |
| 14/12/2026 | Dev | Sửa lỗi (QA, mức Cao): bấm "Đặt hàng" nhiều lần nhanh tạo đơn trùng. Web: nút khóa + hiện "Đang gửi…" ngay lần bấm đầu, khóa đồng bộ chỉ gửi 1 lần. CMS: mỗi lần đặt gửi kèm `idempotencyKey`; cùng mã → trả lại đơn đã tạo (index unique sparse `orders.idempotencyKey`, an toàn cả khi 2 yêu cầu đến cùng lúc). CMS báo lỗi dữ liệu thì web đổi mã mới cho lần gửi lại |
| 14/12/2026 | Dev | Sửa lỗi SEO (QA): thêm dữ liệu cấu trúc JSON-LD (`lib/jsonLd.ts`, `components/seo/JsonLd.tsx`): trang chủ `Store` (LocalBusiness) + `WebSite`; Liên hệ `Store` + `BreadcrumbList`; chi tiết sản phẩm `Product` + `Offer` (giá VND, sản phẩm "Liên hệ báo giá" không có Offer) + `BreadcrumbList`; Sản phẩm, Giới thiệu, từng mục Chính sách `BreadcrumbList`. Chỉ dùng thông tin đã có (tên, SĐT, địa chỉ hộ kinh doanh, Facebook/TikTok, link bản đồ); không thêm giờ mở cửa, đánh giá, tọa độ (chưa xác nhận) |
| 14/12/2026 | Dev | Sửa lỗi (QA): thêm tìm kiếm sản phẩm – nút kính lúp ở header (mọi cỡ màn hình, mở ô tìm dưới header), ô tìm đầu menu mobile và đầu danh sách `/san-pham`. Tìm không phân biệt dấu/hoa thường ("lan ho diep" = "lan hồ điệp"), mọi từ phải khớp, tìm trong tên, mô tả ngắn, tên nhóm/nhóm con; xếp kết quả khớp tên (đúng dấu) lên trước (`lib/search.ts`). URL `/san-pham?q=…` kết hợp được với lọc nhóm/dịp/giá, có chip bỏ từ khóa, số đếm ở bộ lọc tính cả từ khóa |
| 14/12/2026 | Dev | Sửa lỗi CMS (QA, mức Trung bình): trên màn thấp (~600px) mục cuối menu trái (Hệ thống → Tài khoản) bị khuất sau ô tài khoản. Danh sách menu cuộn riêng (`min-h-0`, thanh cuộn mảnh hiện rõ, bóng mờ phía dưới khi còn mục bên dưới, tự cuộn tới mục đang mở); ô tài khoản cố định dưới cùng và gọn lại thành 1 hàng (nút Đăng xuất dạng icon 44px cạnh tên). |
| 14/12/2026 | Dev | Sửa lỗi CMS (QA, mức Trung bình): chuyển mục trong menu quản trị đứng yên 0,6–2,3 giây, không có dấu hiệu đang tải. Thêm khung chờ `admin/(app)/loading.tsx` (hiện ngay khi bấm, được prefetch sẵn); mục vừa bấm được đánh dấu ngay kèm thanh tải mảnh màu cam đất trên cùng (tắt chuyển động khi `prefers-reduced-motion`); số đơn Mới ở menu lấy qua Route Handler `GET /api/admin/new-orders` thay Server Action (Server Action chạy lần lượt nên chặn lượt chuyển trang kế tiếp); trang Tổng quan hiện tiêu đề ngay, từng khối số liệu (thẻ số, đơn cần giao, doanh thu) tải song song trong Suspense; gộp các truy vấn đếm đơn/sản phẩm thành 1 aggregate mỗi loại. |
| 14/12/2026 | Dev | Sửa lỗi (QA, mức Nhỏ): bộ đếm ký tự ô "Lời nhắn / Nội dung thiệp" ở form đặt hàng đè lên dòng hướng dẫn trên mobile. Bỏ `showCount` của antd (đặt tuyệt đối), tự hiện "n / 250" cùng hàng flex với dòng hướng dẫn bên dưới ô (hướng dẫn bên trái, bộ đếm bên phải, không chồng nhau). |
| 14/12/2026 | Dev | Sửa lỗi SEO (QA, mức Nhỏ): (1) tiêu đề trang ≤ 60 ký tự – `pageTitle()` ở `lib/seo.ts` thử lần lượt "tên – nhóm \| Ngọc An Farmers Market", bỏ tên nhóm, dùng tên ngắn "Ngọc An", cuối cùng mới cắt tên ở ranh giới từ (áp dụng chi tiết sản phẩm, từng mục chính sách); tiêu đề trang chủ rút còn 65 ký tự. (2) Link mục chính sách sai không còn chuyển về mục đầu mà trả **HTTP 404** (trang 404 theo giao diện web): `proxy.ts` kiểm tra mã mục (đọc từ CMS, nhớ 60 giây; CMS lỗi thì cho qua) và mã nhóm `/san-pham/nhom/<sai>` trước khi trang render – với cacheComponents, `notFound()` trong trang chỉ trả 200 + noindex; trang vẫn gọi `notFound()` làm lớp dự phòng. |
| 14/12/2026 | Dev | Rà soát phân loại 247 sản phẩm trong CMS (khách duyệt 14/12: chỉ đổi nhóm chính). Lan hồ điệp chậu thuộc Cây xanh – Dụng cụ – Đất trồng / Cây xanh (mục 5): chuyển 13 chậu lan (12 từ Quà tặng, 1 từ Hoa tươi). Giỏ/hộp/lẵng chỉ có hoa (6 món) chuyển từ Quà tặng sang Hoa tươi (không nhóm con). Tỏi đen Mộc Đan, Gạo ST25 giữ ở Sản phẩm nhà Ngọc An. Nhóm phụ và dịp giữ nguyên. |
| 14/12/2026 | Dev | Sửa lỗi CMS (QA, mức Nhỏ): các trang đăng nhập/quên mật khẩu admin không có đường về web. Logo (cả ảnh bìa bên trái và logo trên mobile) bọc link về trang chủ web, thêm link "Về trang web" dưới form; địa chỉ lấy từ `FE_URL` (be), thiếu thì dùng `/` (đúng khi mở admin qua `<tên miền web>/admin`). Domain chính thức: web và admin dùng chung tên miền web (`/admin` qua Multi-Zones); chỉ bàn giao link này. Gỡ nút "Đăng nhập nhanh" trước bàn giao = xóa biến `QUICK_LOGIN_IN_PRODUCTION` trên Vercel. |
| 14/12/2026 | Dev | Sửa lỗi form (QA, mức Nhỏ): ô Số điện thoại ở form Đặt hàng và form Báo giá doanh nghiệp (Liên hệ) dùng `type="tel"` + `inputMode="tel"` (bàn phím số trên điện thoại). Form Báo giá có nhãn hiện thường trực cho mọi ô (dấu * cho ô bắt buộc, giống form Đặt hàng), placeholder chỉ còn là ví dụ; ô "Ngày cần hàng" vẫn là bộ chọn ngày chỉ chọn, không gõ tay (đã có từ trước, chặn ngày sớm hơn hạn đặt trước). |
| 14/12/2026 | Dev | Sửa lỗi (QA, mức Nhỏ): tải lại `/dat-hang` sau khi đặt thành công thì mất mã đơn, hiện "Giỏ hàng đang trống". Đơn vừa đặt (mã, thông tin, món) lưu vào `sessionStorage` của tab (24 giờ); tải lại khi giỏ trống thì hiện lại màn xác nhận kèm nút "Gửi đơn qua Zalo". Giỏ có hàng thì hiện form như thường; bấm Đặt hàng đơn mới thì xóa đơn cũ đã lưu. |
| 14/12/2026 | Dev | Sửa lỗi kiểm tra form (QA, mức Nhỏ): địa chỉ giao tối thiểu 10 ký tự (`ADDRESS_MIN` ở `be/src/lib/shared.ts` + `fe/lib/format.ts`), báo "Địa chỉ quá ngắn – ghi rõ số nhà, đường, phường/xã" ở form Đặt hàng và kiểm lại ở CMS (đơn web và đơn nhập tay). Form Báo giá: ô Ngày cần hàng thêm kiểm tra – giá trị không phải ngày hợp lệ → "Ngày không hợp lệ, vui lòng chọn lại trên lịch", sớm hơn hạn đặt trước → báo lỗi, không cho soạn. |
| 14/12/2026 | Dev | Sửa lỗi CMS (QA, mức Nhỏ): ô tìm ở thanh lọc Đơn hàng co còn ~50px ở khung hẹp (lưới cố định 4 cột: ngày 11rem + sắp xếp 12rem + nút). Thanh lọc thành hàng flex xuống dòng: ô tìm tối thiểu 14rem và chiếm phần còn lại của hàng; thiếu chỗ thì ô ngày, sắp xếp, nút Lọc xuống hàng dưới. |
| 14/12/2026 | Dev | Sửa lỗi CMS (QA, mức Nhỏ) form Thêm/Sửa sản phẩm: (1) bố cục 2 cột (nội dung + thẻ Hiển thị 18rem) chỉ từ màn ≥ 1280px, hẹp hơn thì thẻ Hiển thị xuống dưới; các ô trong thẻ Thông tin chính / Nguồn gốc chia 2 cột theo bề rộng thẻ (container query ≥ 32rem), hẹp thì mỗi ô một hàng – hết cắt chữ "Chọn nhó…", Giá/Đơn vị không chen nhau; (2) bấm Tạo/Lưu khi thiếu ô bắt buộc thì báo lỗi mọi ô cùng một lượt (tên, nhóm, giá hoặc "Giá liên hệ", đơn vị, ảnh, mô tả ngắn, mô tả chi tiết, nhóm phụ), không còn từng đợt; (3) trang Sửa sản phẩm luôn có nút "Xem trên web" khi sản phẩm đang hiện (dùng `FE_URL`, thiếu thì link tương đối qua tên miền web). |
| 14/12/2026 | Dev | Sửa lỗi CMS (QA, mức Nhỏ): danh sách Đơn hàng quá chật ở khung ~800px (mã đơn bẻ 3 dòng). Mã đơn luôn 1 dòng; giờ đặt rút gọn "13/12 09:30" + nguồn gom 1 dòng nhỏ (giờ đầy đủ ở chú thích khi rê chuột); ngày và khung giờ giao xuống 2 dòng gọn; tên khách dài cắt bằng "…" (rê chuột xem đủ); cột STT chỉ hiện từ màn ≥ 1024px; giảm khoảng đệm dòng (mỗi đơn cao ~65px thay ~115px); bảng cuộn ngang nếu vẫn thiếu chỗ. Đã kiểm 375/800/1280px trên CMS chạy thử với MongoDB tạm. |
| 14/12/2026 | Dev | Sửa lỗi CMS (QA, mức Nhỏ) màu sắc & đổi trạng thái đơn. **Bảng màu riêng cho admin** (`be/src/app/globals.css`, không ảnh hưởng web bán hàng; màu thương hiệu sand/terracotta/earth vẫn chép từ fe): nền xám ấm nhạt #F5F4F2 / trắng thay nền kem, chữ phụ #57514B (≥ 7:1), viền ô nhập #8C847C (≥ 3:1); màu **nguy hiểm** đỏ riêng `--color-danger` #B42318 cho nút Xóa/Hủy (viền đỏ), nút xác nhận xóa (đỏ đặc), lỗi, dấu *; **nút chính admin đổi sang nâu đất** (đỏ cam CTA chỉ còn ở web); nhãn trạng thái đơn bỏ đỏ (Mới vàng hổ phách, Đã xác nhận cát, Đang giao xanh lá nhạt, Hoàn tất xanh lá đặc, Hủy xám). **Đổi trạng thái đơn một cách duy nhất**: trang chi tiết dùng chung ô chọn với danh sách (`QuickStatus`) – chọn là đổi ngay, chỉ hỏi lại khi Hủy hoặc bỏ qua bước; bỏ kiểu chọn chip rồi bấm "Chuyển sang…". |
| 14/12/2026 | Dev | Sửa lỗi CMS (QA, mức Nhỏ): bộ lọc Sản phẩm và Đơn hàng tự áp dụng (`components/admin/AutoFilterForm.tsx`) – chọn nhóm/dịp/trạng thái/sắp xếp/ô tick là lọc ngay, gõ chữ lọc sau khi ngừng gõ 0,45 giây (không mất con trỏ), bỏ nút "Lọc", URL bỏ tham số rỗng, "Xóa lọc" đưa mọi ô về trống. Ô ngày (lọc đơn, tạo/sửa đơn) hiện dd/mm/yyyy (`components/ui/DateInput.tsx`): gõ số tự chèn "/", nút lịch mở bộ chọn ngày của trình duyệt, ngày sai (vd. 31/02) viền đỏ. Kèm sửa lỗi phát hiện khi thử: tìm không dấu (mục 14/12 ở trên) gửi `\u0300` trong regex – MongoDB (PCRE2) báo lỗi, trang lỗi khi gõ tìm; đổi sang ký tự dấu thật, thêm test chạy truy vấn trên MongoDB. |
| 14/12/2026 | Dev | Sửa lỗi form đặt hàng kẹt mãi ở "Đang gửi…": khi lời gọi Server Action `submitOrder` lỗi phía trình duyệt (mất mạng, server đang biên dịch lại, trang cũ gọi bản action đã đổi sau khi cập nhật web) form không bắt lỗi nên nút không bao giờ mở lại. **Nguyên nhân chính**: nút Đặt hàng được đặt `disabled` ngay trong onClick (để hiện "Đang gửi…" sớm) – React render lại trước khi trình duyệt gửi form nên trình duyệt hủy lần gửi, không request nào đi; nay bỏ `disabled`, bấm lại khi đang gửi chặn bằng `preventDefault` + khóa `sending`. Ngoài ra bắt lỗi và chờ tối đa 20 giây phía trình duyệt; lỗi/quá hạn → xử lý như CMS không phản hồi (mã tạm + nút "Gửi đơn qua Zalo"); mã chống trùng giữ nguyên nên nếu đơn thật vẫn tới CMS cũng không thành 2 đơn. |
| 14/12/2026 | Dev | Làm gọn khối tìm kiếm đầu danh sách `/san-pham`: ô tìm và số đếm sản phẩm chung một hàng (mobile xếp dọc), kẻ một đường mảnh ngăn với lưới; chip lọc đang chọn xuống hàng riêng. Ô tìm (dùng chung header, menu mobile): placeholder ngắn "Tìm hoa, trái cây, quà tặng…", bỏ nút chữ "Tìm" → nút tròn kính lúp nâu đất 44px ở cuối ô (một biểu tượng duy nhất), nút xóa chữ cạnh đó. |
| 14/12/2026 | Dev | Sửa lỗi (QA): ở màn 768px thanh điều khiển hero tràn ra ngoài – 6 tab nhóm không co được (chiều rộng tối thiểu = độ dài chữ) nên đẩy nút "Slide sau" ra khỏi mép. Tab nay co lại (chữ dài cắt "…"), cụm nút không bị ép; nút trước/sau giữ từ 768px như cũ; dưới 1280px tab dùng tên ngắn (vd. "Cây xanh" thay "Cây xanh – Dụng cụ") để không bị cắt. |
| 14/12/2026 | Dev | CMS (khung hẹp): nút thao tác đầu trang (vd. "Tạo đơn") nằm cùng hàng, bên phải tiêu đề trang thay vì xuống dưới đoạn mô tả (`PageHeader`, áp dụng mọi trang; từ 640px vẫn canh theo dòng cuối như cũ). Thanh lọc Đơn hàng: ô tìm và ô ngày giao cùng một hàng (ô tìm tối thiểu 10rem), sắp xếp xuống hàng dưới khi thiếu chỗ. |
| 14/12/2026 | Dev | Tốc độ CMS/web trên Vercel: CSDL MongoDB Atlas đặt ở Singapore (AWS ap-southeast-1) nhưng hàm Vercel mặc định chạy ở Mỹ (iad1) → mỗi truy vấn đi vòng nửa vòng Trái Đất (~200 ms/lượt, một trang quản trị cần vài lượt). Thêm `be/vercel.json` và `fe/vercel.json` đặt vùng chạy `sin1` (Singapore) cạnh CSDL. |
| 14/12/2026 | Dev | Khách yêu cầu: form Báo giá doanh nghiệp (F13) và form Đặt hàng (F4) thêm ô *Tôi đồng ý với điều khoản và chính sách của Ngọc An* ngay trên nút gửi, link tới `/chinh-sach-ban-hang` (tab mới để không mất dữ liệu đang nhập). Bắt buộc tích: chưa tích mà bấm gửi thì báo lỗi dưới ô, không soạn yêu cầu / không gửi đơn. Không lưu ô này vào đơn. |
| 14/12/2026 | Dev | Thêm `docs/ENV_SETUP.md`: hướng dẫn điền `be/.env` và `fe/.env.local` (biến bắt buộc/tùy chọn, biến phải trùng giữa 2 bên, Gmail App Password, Cloudinary, deploy Vercel, lỗi thường gặp). README bỏ nhắc `PAYLOAD_SECRET` (đã không dùng từ khi tự xây CMS). |
| 14/12/2026 | Dev | CMS tự cập nhật khi có đơn mới (trước phải F5): menu hỏi số đơn Mới + mã đơn website mới nhất mỗi 15 giây khi tab đang mở (và ngay khi quay lại tab). Có đơn website mới → thông báo "Có đơn mới …" và tự làm mới trang Tổng quan / danh sách Đơn hàng (không làm mới trang đang nhập liệu). Đơn nhân viên tự tạo (điện thoại, Zalo, cửa hàng) không báo. |
| 14/12/2026 | Dev | Khách muốn chạy web + CMS trên hosting cPanel (có "Setup Node.js App", 4 GB RAM) thay vì Vercel. Thêm bản đóng gói cho cPanel: `next.config` bật `output: 'standalone'` khi build với `NEXT_OUTPUT=standalone` (Vercel không đổi); script `deploy/pack-cpanel.mjs <be|fe>` build trên máy (biến build lấy từ `.env.production.local`), chép `public` + `.next/static`, gỡ mọi file `.env` khỏi gói, thêm thư viện ảnh sharp bản Linux, tạo file khởi động `app.cjs` cho Passenger và nén ra `deploy/out/<be|fe>.zip` (không cần `npm install` trên hosting). Hướng dẫn từng bước ở `docs/DEPLOY_CPANEL.md`: web ở tên miền chính, CMS ở tên miền con, admin vẫn mở ở `<tên miền>/admin`. |
| 14/12/2026 | Dev | Khách chốt: dữ liệu giữ trên MongoDB Atlas (hosting cPanel chỉ có MySQL), **ảnh lưu trên hosting** thay Cloudinary. CMS để trống `CLOUDINARY_*` + đặt `MEDIA_DIR` ra ngoài thư mục ứng dụng (không mất khi cập nhật gói); ảnh phục vụ qua `/media/…` (web chuyển tiếp sang CMS). Script `npm run migrate:anh-ve-hosting -- --out <thư mục> [--apply]` tải mọi ảnh đang ở Cloudinary về thư mục và (khi `--apply`) đổi bản ghi `media` sang ảnh cục bộ – sản phẩm/nội dung chỉ lưu mã ảnh nên không phải sửa gì khác; ảnh gốc trên Cloudinary giữ nguyên. fe cho `next/image` tải ảnh `/media/**` từ tên miền web (`NEXT_PUBLIC_SITE_URL`). |
| 14/12/2026 | Dev | Khách đổi ý: **dữ liệu giữ MongoDB Atlas, ảnh giữ Cloudinary** (thay dòng chốt ảnh lưu trên hosting ở trên – không chạy `migrate:anh-ve-hosting`, CMS vẫn đặt `CLOUDINARY_*`). Khách muốn **SSH vào hosting, clone repo GitHub rồi build/chạy ngay trên hosting, tự deploy lại khi có commit mới** (không tải file zip). Thêm `deploy/server-deploy.sh` (chạy trên hosting): `setup` tạo 2 app Node bằng `cloudlinux-selector` + file biến chạy thật `~/.ngocan/cms.env`, `web.env` (bí mật chỉ nằm trên hosting, `app.cjs` tự nạp); `deploy [be\|fe\|all]` kéo `origin/main` của repo `ducnm2412/ngoc-an-farmers1`, `npm ci`, build standalone (`pack-cpanel.mjs`, `PACK_SKIP_ARCHIVE=1`), đặt vào `~/apps/<cms\|web>/releases/<giờ>` rồi đổi liên kết `current` (giữ 3 bản, quay lại được), restart Passenger, kiểm tra 200; `auto` cho cron: chỉ build phần có đổi khi GitHub có commit mới. CMS build trước web. `.gitattributes`: file `.sh` giữ LF. Hướng dẫn: `docs/DEPLOY_CPANEL.md` mục 8. |
| 14/12/2026 | Dev | Khách muốn **database mới trên tài khoản MongoDB Atlas riêng của khách** khi chạy thật, mang theo dữ liệu hiện tại. Thêm `npm run copy:db` (`be/src/seed/copy-db.ts`): chép sản phẩm, nhóm, nhóm con, dịp, nội dung, thư viện ảnh (ảnh vẫn ở Cloudinary) từ `DATABASE_URL` sang `TARGET_DATABASE_URL`; **không** chép đơn hàng thử, bộ đếm mã đơn, tài khoản, phiên; chỉ chép vào database trống, mặc định chỉ xem trước (`--apply` mới ghi), tạo đủ index. Khách tạo tài khoản quản trị đầu tiên ở `/admin/khoi-tao`. |
| 14/12/2026 | Dev | Build trên hosting cPanel lỗi "Failed to fetch Be Vietnam Pro/Lora from Google Fonts" (`next/font/google` tải font lúc build, Node trên hosting không tải được dù curl tới Google Fonts vẫn 200). **Tự host font**: Be Vietnam Pro (400–800) + Lora (biến thiên 400–700, thường + nghiêng) tải từ github.com/google/fonts (giấy phép OFL, kèm file OFL), cắt còn chữ Latin + **tiếng Việt** (AGENTS §4), nén woff2 (~30–45 KB/file); `fe/app/fonts/`, `be/src/app/fonts/`, khai báo bằng `next/font/local` (cùng biến `--font-body`, `--font-heading`, giao diện không đổi). Build không còn cần mạng tới Google. |
| 14/12/2026 | Dev | Build trên hosting lỗi `Resource temporarily unavailable (os error 11)`: gói cPanel giới hạn ~100 tiến trình + luồng, Turbopack mở luồng theo số nhân của cả máy chủ. `deploy/server-deploy.sh` build với `TOKIO_WORKER_THREADS=2`, `RAYON_NUM_THREADS=2`, `UV_THREADPOOL_SIZE=2`, `NEXT_LOW_RESOURCES=1` → `next.config` (fe, be) đặt `experimental.cpus: 1` + `turbopackPluginRuntimeStrategy: 'workerThreads'` (plugin Tailwind chạy bằng luồng, không mở thêm tiến trình Node). Build trên máy dev/Vercel không đổi. |
| 14/12/2026 | Dev | Giới hạn luồng vẫn không đủ – hosting không build được Next.js. Khách chốt: **GitHub build, hosting tự kéo bản build về**. Thêm `.github/workflows/build-cpanel.yml` (chỉ chạy trên repo `ducnm2412/ngoc-an-farmers1`, build phần có đổi, web chờ CMS chạy) + `deploy/publish-release.sh` (nén bản build, đăng GitHub Releases tag `cpanel-be`/`cpanel-fe` kèm `version.txt` = commit + sha256). `deploy/server-deploy.sh` không build nữa: `deploy`/`auto` tải bản build, kiểm tra sha256, đặt vào `releases/`, đổi `current`, restart; ảnh giao diện lấy từ clone mã nguồn. Hướng dẫn `docs/DEPLOY_CPANEL.md` mục 8. |
| 16/12/2026 | Dev | Khách yêu cầu: slide hero Hoa tươi bỏ câu "mẫu thực tế giống 80–90% ảnh" (fe `data/heroSlides.ts`, `be/seed/data.json`; CSDL sửa ở CMS mục Banner). Câu "giống mẫu 80–90%" ở trang chính sách (14.1) và trang chi tiết hoa (F11) giữ nguyên |
| 16/12/2026 | Dev | Khách yêu cầu: dòng phụ slide hero Trái cây tươi đổi thành "Vị lành tự nhiên – ưu tiên trái cây Việt" (fe `data/heroSlides.ts`, `be/seed/data.json`; CSDL sửa ở CMS mục Banner). Slogan 5 ở mục 3 và các chỗ khác giữ nguyên |
| 16/12/2026 | Dev | Khách yêu cầu: dòng phụ slide hero Sản phẩm thực dưỡng đổi từ "Thực dưỡng · Eat clean · Nông sản Việt" thành "Chọn lọc kỹ càng – chìa khóa vàng cho sức khỏe" (fe `data/heroSlides.ts`, `be/seed/data.json`; CSDL sửa ở CMS mục Banner) |
| 16/12/2026 | Dev | Khách yêu cầu: mô tả slide hero Sản phẩm thực dưỡng đổi thành "Được tuyển lựa từ các sản phẩm có nguồn gốc rõ ràng, đặc trưng vùng miền, đạt chuẩn xuất khẩu, chất lượng cao." – bỏ cụm "đạt chuẩn OCOP" trong câu khách gửi vì OCOP chưa xác nhận, không gắn ở hero (AGENTS §5) (fe `data/heroSlides.ts`, `be/seed/data.json`; CSDL sửa ở CMS mục Banner) |
| 16/12/2026 | Dev | Khách yêu cầu: slide hero Quà tặng đổi dòng phụ thành "Thay lời muốn nói – tâm an thành kính" (slogan 3 ở mục 3 giữ nguyên cho chỗ khác) và mô tả thành "Quà tặng được thiết kế từ sản phẩm của Ngọc An Farmers Market dành tặng bạn bè, người thân, đặc biệt là giỏ hoa kết hợp trái cây, mâm dâng lễ." (fe `data/heroSlides.ts`, `be/seed/data.json`; CSDL sửa ở CMS mục Banner) |
| 16/12/2026 | Dev | Khách yêu cầu: dòng phụ slide hero Sản phẩm nhà Ngọc An đổi từ "Ngọc An chọn giới thiệu" thành "Sản phẩm nhà làm – nói không với chất bảo quản" (fe `data/heroSlides.ts`, `be/seed/data.json`; CSDL sửa ở CMS mục Banner) |
| 16/12/2026 | Dev | Khách yêu cầu: mô tả slide hero Sản phẩm nhà Ngọc An đổi thành "Yaourt, rau câu, nước ép rau củ quả, bánh nhà làm… phần lớn từ các nguyên liệu sạch, hữu cơ được gieo trồng từ vườn nhà Ngọc An." (fe `data/heroSlides.ts`, `be/seed/data.json`; CSDL sửa ở CMS mục Banner) |
| 16/12/2026 | Dev | Khách yêu cầu: mô tả slide hero Cây xanh – Dụng cụ – Đất trồng đổi thành "Vạn lộc phát, kim tiền, kim ngân, hạnh phúc… được lựa chọn phù hợp phong thủy, dùng để bàn làm việc, làm quà tặng…" (fe `data/heroSlides.ts`, `be/seed/data.json`; CSDL sửa ở CMS mục Banner) |
| 16/12/2026 | Dev | Khách yêu cầu: thanh thông tin trên cùng, phía trên header, nền nâu đậm `earth-deep` chữ ivory (`components/layout/TopBar.tsx`): SĐT (link gọi) · địa chỉ (link Google Maps, ẩn dưới md) · giờ mở cửa **7:00 – 21:00 hằng ngày** (khách cung cấp, khai báo `config/site.ts` `contact.hours`; đóng Q7 phần giờ mở cửa). Thanh không dính khi cuộn, cao 44px; hero trừ thêm chiều cao này; menu mobile đặt ngay dưới mép header. JSON-LD `Store` thêm `openingHoursSpecification` |
| 16/12/2026 | Dev | Khách yêu cầu: "Nho mẫu đơn Hàn Quốc" đổi đơn vị từ chùm sang **kg**, giữ 280.000 ₫. Đơn vị trái cây tính theo kg hoặc theo trái tùy loại (CSDL, `be/seed/data.json`, `fe/data/demoProducts.ts`). TODO(xac-nhan): Chuối già hữu cơ (nải) và Việt quất (hộp) chưa đổi – cần giá theo kg/trái |
| 16/12/2026 | Dev | Khách yêu cầu sắp lại nhóm con Sản phẩm thực dưỡng (mục 5): Hải sản ăn liền · Trái cây sấy dẻo · Bồi dưỡng sức khỏe · Các loại ngũ cốc, bột ngũ cốc, hạt, bánh hạt · Trà, cà phê, ca cao · Sản phẩm sinh học, an lành · Sản phẩm khác. Đổi tên giữ slug cũ (`dinh-duong-dac-biet` = Bồi dưỡng sức khỏe…); bỏ nhóm con Bò, gà, heo (`bo-ga-heo`), 2 món chuyển sang nhóm mới `san-pham-khac`. Đã cập nhật CSDL, seed, `fe/data/categories.ts`, `showcase.ts`, `types` |
| 16/12/2026 | Dev | Khách yêu cầu: bộ lọc "Dịp tặng / lễ" ở `/san-pham` gom các dịp ngày lễ trong năm (nhãn dạng ngày/tháng: 20/11, 8/3, 14/2…) vào mục con **Lễ** (bấm để mở/đóng, tự mở khi đang lọc 1 ngày lễ); dịp khác giữ nguyên. Chỉ đổi cách hiển thị (`components/product/FilterSidebar.tsx`), URL lọc `?dip=` giữ nguyên |
| 16/12/2026 | Dev | Khách yêu cầu: sidebar lọc `/san-pham` rộng hơn để tên nhóm ít xuống dòng: 16rem → 19rem (lg), 17.5rem → 21rem (xl) (`components/product/ProductListing.tsx`) |
| 16/12/2026 | Dev | Khách yêu cầu: thanh thông tin (TopBar) **dính cùng header** khi cuộn. TopBar + header bọc chung một khối sticky; thêm biến `--header-h` (6.75rem / 7.25rem từ lg) và tính lại theo biến này: carousel nhóm trang chủ, sidebar lọc, tóm tắt giỏ/đặt hàng, mục lục chính sách, scroll-margin, `scroll-padding-top`, vị trí toast |
| 16/12/2026 | Dev | Khách chốt tái cấu trúc Quà tặng theo mục 2.4 + gói: nhóm con = loại quà (Hoa & trái cây › Mâm dâng lễ, Sản phẩm thực dưỡng, Cây xanh); gói thành trường `goi` tự tính theo giá (báo phí gói 14.13), lọc `?goi=`; thêm "Dành tặng" (`recipients`: bạn bè, người thân, thầy cô, ba mẹ, đối tác / doanh nghiệp), lọc `?tang=`; cây xanh vào lại Quà tặng, mọi món Thực dưỡng thuộc Quà tặng (qua `alsoIn`). Chuyển dữ liệu bằng `npm run migrate:loai-qua` (be; xếp loại quà theo tên/dịp, gợi ý người nhận – kèm bảng CSV để khách duyệt). TODO(xac-nhan): khách duyệt bảng phân loại + người nhận gợi ý |
| 16/12/2026 | Dev | Khách yêu cầu: F10 gom trang Chính sách về **1 trang** `/chinh-sach-ban-hang` (bỏ trang riêng từng mục, bỏ nút mục trước/sau). Mục lục bên trái là link neo, tô mục đang đọc khi cuộn; banner hiện tiêu đề chung + mô tả. Footer link `/chinh-sach-ban-hang#<mã mục>` ("Giải quyết khiếu nại" → `#khieu-nai`); link cũ `/chinh-sach-ban-hang/<mã mục>` chuyển 308 về neo (mã sai → 404); sitemap chỉ còn 1 URL. CMS (F14d): `/admin/chinh-sach` là trang sửa duy nhất, khung xem trước hiện cả trang (bấm mục lục trong khung = cuộn tới mục), bỏ trang sửa riêng `/admin/chinh-sach/<mã mục>` (link cũ về `/admin/chinh-sach`); "Mã mục" giờ là mã neo `#` |
| 16/12/2026 | Dev | Khách yêu cầu: Cây xanh (Quà tặng) chia 2 nhóm con **Cây xanh để bàn** / **Cây xanh trong phòng** (`parent: qua-cay-xanh`); xếp tự động theo tên/mô tả (đặt sàn, nhiều tầng, phòng khách/sảnh, sân vườn, hồng lộc, hạnh phúc, lan từ 5 cành → trong phòng; còn lại → để bàn): 9 để bàn, 13 trong phòng (CSDL qua `migrate:loai-qua --apply`, seed, dữ liệu tĩnh). Sidebar: dưới Hoa & trái cây hiện thêm các mục người nhận. Thẻ gói quà: 4 cột chỉ từ màn 2xl, chữ khoảng giá/phí được xuống dòng (sửa tràn chữ khi sidebar rộng) |
| 16/12/2026 | Dev | Khách yêu cầu: sidebar lọc – nhóm con có nhóm con cấp dưới (Hoa & trái cây, Cây xanh…) cũng có nút ▾ mở/đóng (mở sẵn khi đang lọc nhánh đó). Thẻ gói quà, "Nâng cấp quà tặng", "Ưu đãi quà tặng" gọn hơn: tiêu đề nhỏ lại, dòng phụ (khoảng giá đơn, "Áp dụng khi xác nhận đơn") thành chữ thường bỏ khung pill, phí gói dạng "nhãn …… giá" cùng một cỡ chữ, bỏ khoảng trống đầu thẻ; số liệu giữ nguyên |
| 17/12/2026 | Dev | Khách yêu cầu: đổi tiêu đề hero trang Giới thiệu "Hàng Việt chất lượng / cho người Việt" (dễ nhầm là slogan, dễ hiểu là chỉ bán hàng Việt trong khi có trái cây nhập khẩu) thành **"Mỗi món quà / một lời Bình An"** (dữ liệu tĩnh, seed; CSDL thật ghi bằng `npm run set:tieu-de-gioi-thieu -- --apply` trong `be/`, mặc định chạy thử) |
| 21/12/2026 | Dev | Khách chỉnh danh mục (mục 5), sửa thẳng trên CSDL (`be/src/seed/migrate-danh-muc-2112.ts`, `npm run migrate:danh-muc-2112`): (1) **Hoa tươi** xóa 18 món mẫu (chưa có ảnh; sau bán theo bó chưa gói), nhóm ghi chú "Sắp có"; (2) **Trái cây tươi** bán theo kg – đổi đơn vị chuối (nải), bưởi, dưa lưới (trái), việt quất (hộp) sang `kg`, **giữ nguyên số tiền** – TODO(xac-nhan): giá theo kg của 4 món này; (3) **Thực dưỡng** giữ đủ 162 món và thứ tự 19/12, gắn thêm nhóm phụ Quà tặng › Gói quà thực dưỡng (trước đó chưa gắn nên mục này trống); (4) nhóm 4 đổi tên **Quà tặng, mâm lễ**, đúng 4 nhóm con: Gói quà thực dưỡng (**HOT**, đứng đầu) · Hoa bó · Lẵng hoa · Mâm lễ; 15 giỏ/tháp hoa trái cây → Lẵng hoa, Mâm dâng lễ → Mâm lễ (bỏ nhóm cha), xóa nhóm con Hoa & trái cây, Cây xanh, Cây xanh để bàn/trong phòng, gỡ Quà tặng khỏi 22 cây xanh; mục người nhận ở sidebar chuyển sang dưới Lẵng hoa. Nhóm con có cờ mới `hot` (admin › Nhóm con: "Gắn nhãn HOT trên web"), web hiện nhãn HOT ở sidebar/chip lọc. (5) Sản phẩm nhà Ngọc An, nhóm 6 Cây xanh: giữ nguyên |
| 21/12/2026 | Dev | Sidebar lọc `/san-pham`: đánh số 1–6 trước tên 6 nhóm sản phẩm (khách yêu cầu), theo đúng thứ tự mục 5; nhóm con và "Tất cả" không đánh số; khối lọc **Dịp tặng / lễ** và **Khoảng giá** thu gọn sẵn, bấm tiêu đề mới mở (đang lọc theo khối đó thì mở sẵn); nhãn **HOT** ở sidebar thu gọn thành nhãn nhỏ nâng lên cuối tên, tên nhóm con giữ 1 dòng (nhóm con cỡ 14px như thiết kế, cột lọc lg rộng 20rem) |
| 21/12/2026 | Dev | Trang chi tiết sản phẩm (máy tính) gọn lại theo góp ý khách: ảnh và cột thông tin chia đều (xl: 0.9/1.1), tiêu đề 36px, các dòng thông số tiêu đề + nội dung cùng 1 hàng; mobile giữ nguyên |
| 21/12/2026 | Dev | Sửa lỗi chuyển trang bị cuộn lệch (vào Giới thiệu nhảy xuống khối Quy trình; Sản phẩm, Liên hệ cũng lệch): `scroll-padding-top` = đúng `--header-h` (bỏ +1rem khiến Next.js coi đầu trang bị header che), khoảng hở 1rem khi nhảy tới #id chuyển sang `scroll-margin-top` |
| 21/12/2026 | Dev | Ảnh sản phẩm rõ nét (khách yêu cầu): 58 ảnh khách gửi hẹp hơn 800px (nhỏ nhất ~263px) được làm nét bằng AI phóng to ×4 của Cloudinary (`e_upscale`, khách chấp nhận AI có thể vẽ sai chữ nhỏ trên nhãn) – `be/src/seed/upscale-small-images.ts` (`npm run upscale:anh-nho`, có `--undo`), ảnh gốc giữ nguyên trên Cloudinary; ảnh thẻ sản phẩm và trang chi tiết nén chất lượng 90 (`images.qualities`). TODO(xac-nhan): xin khách ảnh gốc rõ hơn cho các món này để thay dần |
| 21/12/2026 | Dev | Khách chốt lại nhóm 4 + HOT (sửa thẳng CSDL: `be/src/seed/migrate-hot-thuc-duong.ts`, `npm run migrate:hot-thuc-duong`): **Quà tặng, mâm lễ** chỉ còn Hoa bó · Lẵng hoa · Mâm lễ (xóa nhóm con Gói quà thực dưỡng, gợi ý nhóm "Hoa bó, lẵng hoa, mâm lễ"); nhãn **HOT** chuyển lên nhóm **3. Sản phẩm thực dưỡng** – cờ mới `hot` trên nhóm (admin › Nhóm hàng: "Gắn nhãn HOT cạnh tên nhóm trên web"), web hiện ở sidebar `/san-pham` và menu Sản phẩm (desktop + mobile). 162 món thực dưỡng gỡ khỏi Quà tặng nhưng **giữ** gói theo giá, khung ưu đãi quà tặng và nâng cấp quà (`isGiftProduct` gồm nhóm thực dưỡng – `GIFT_FOOD_CATEGORY`) |

---

## 14. Chính sách bán hàng (nguồn: PDF khách gửi 07/12/2026)

> Đây là chính sách **của khách**, không phải dev đặt ra. Mọi con số dưới đây được phép hiển thị trên web, **đúng nguyên số, không làm tròn, không phóng đại, không thêm điều khoản**. Câu chữ trên web có thể rút gọn nhưng giữ nguyên ý. Số liệu chính sách khai báo một chỗ trong `config/` (xem AGENTS.md), không hard-code trong component.

### 14.1. Cam kết chất lượng sản phẩm
- **Hoa tươi:** 100% hoa tuyển chọn, nhập mới mỗi ngày. Mẫu thiết kế giống mẫu **80–90%**; chênh lệch nhỏ do độ nở tự nhiên và mùa vụ, Ngọc An có thể thay một số hoa / chi tiết nhỏ bằng loại có chất lượng tương đương.
- **Trái cây:** nguồn gốc rõ ràng (nhập khẩu chính ngạch; nông sản đạt chuẩn VietGAP/GlobalGAP, OCOP, sản xuất sạch, an toàn), tuyển chọn kỹ, tươi, không dập nát. (Xem Q10, Q11.)
- **Quà tặng & bao bì:** đóng gói chỉn chu, sang trọng, đúng định lượng, chủng loại, thương hiệu như đã tư vấn.

### 14.2. Xác nhận & giao hàng
- **Duyệt mẫu trước khi giao:** chụp ảnh / quay video thành phẩm thật gửi qua Zalo/Viber cho khách kiểm tra trước khi xuất kho. Đơn hỏa tốc: sau **15 phút** gửi ảnh mà khách chưa phản hồi thì shop giao để kịp giờ.
- **Giao hỏa tốc:** nội thành TP.HCM trong **120–180 phút**, áp dụng cho mẫu có sẵn.
- **Hàng thiết kế riêng, đơn lớn** (hoa, giỏ trái cây, hộp quà theo yêu cầu): đặt trước tối thiểu **1 ngày**.

| Hạng mục | Chính sách |
|---|---|
| Miễn phí giao hàng | Đơn từ **600.000 ₫** trong bán kính **5 km** |
| Ngoài bán kính | Tính theo biểu phí thực tế của đối tác vận chuyển (Grab, Ahamove…) |
| Quy định giao nhận | Vận chuyển theo quy trình chống sốc và giữ nhiệt chuyên biệt |
| Xác nhận giao quà | Nhân viên giao chụp ảnh xác nhận tại điểm nhận gửi cho người đặt. Chữ ký / xác nhận của người nhận hộ được tính là hoàn tất giao hàng về mặt ngoại quan |

### 14.3. Đặt hàng & xác nhận đơn
- Khách cung cấp: sản phẩm, số lượng, nội dung thiệp (nếu có), thời gian giao, địa chỉ và **SĐT người nhận**.
- Đơn **chỉ được xem là xác nhận khi Ngọc An đã phản hồi** xác nhận thông tin, giá trị đơn và thời gian giao dự kiến. Đơn thuộc diện đặt cọc chỉ được chuẩn bị sau khi nhận tiền cọc.
- Khách kiểm tra kỹ nội dung thiệp, thông tin người nhận, địa chỉ trước khi xác nhận; Ngọc An không chịu trách nhiệm với sai sót từ thông tin khách đã cung cấp và xác nhận.

### 14.4. Giá bán & thay thế sản phẩm
- Giá được thông báo và xác nhận với khách trước khi chốt đơn. Phí phát sinh (giao hàng, phụ phí giao gấp, yêu cầu đặc biệt) được báo rõ trước khi thực hiện.
- Hoa, trái cây phụ thuộc mùa vụ và nguồn cung nên giá có thể thay đổi; giá mới chỉ áp dụng sau khi khách đồng ý. → Khớp với quy ước "giá tham khảo" (Q6).
- Hết hàng: Ngọc An đề xuất sản phẩm thay thế tương đương về giá trị và chất lượng, **chỉ thay khi khách xác nhận**.

### 14.5. Giao hàng không thành công
- Khách đảm bảo người nhận (hoặc người nhận thay) có mặt đúng địa chỉ, khung giờ; cung cấp SĐT chính xác.
- Giao không thành công (không nghe máy, vắng mặt, từ chối nhận, sai địa chỉ/SĐT): Ngọc An liên hệ người đặt để thống nhất giao lại hoặc nhận tại cửa hàng.
- Chi phí, thời gian giao lại và cách xử lý hàng tươi được trao đổi theo thực tế; chi phí phát sinh từ phía khách thì khách thanh toán khoản phí hợp lý đã được báo.

### 14.6. Thanh toán, đặt cọc, hủy / đổi đơn
- **Hình thức thanh toán:** tiền mặt, chuyển khoản ngân hàng, ví điện tử (MoMo, ZaloPay), quẹt thẻ trực tiếp tại cửa hàng. → Web chỉ **liệt kê**, không thu thông tin thanh toán, không hiện số tài khoản (mục 7, ngoài phạm vi).
- **Đặt cọc:** **30–50%** giá trị đơn với đơn từ **2.000.000 ₫** trở lên thuộc lẵng hoa sự kiện lớn, giỏ quà thiết kế riêng hoặc đơn doanh nghiệp số lượng nhiều.
- **Hủy / thay đổi:** báo trước giờ giao từ **6 tiếng** → đổi mẫu, dời lịch miễn phí hoặc bảo lưu cọc cho đơn kế tiếp. Báo khi shop đã cắm hoa / lên giỏ xong → không hoàn cọc.

### 14.7. Bảo hành, đổi trả, hoàn tiền
- **Thời hạn khiếu nại:** hoa tươi: ngay khi nhận hàng; trái cây & thực phẩm: trong **24 giờ** kể từ khi nhận.
- **Điều kiện:** hư hỏng, dập nát do vận chuyển; trái cây lỗi chất lượng bên trong; giao sai mẫu đã chốt. Khách chụp ảnh / quay video tình trạng ngay khi phát hiện.
- **Miễn trừ:** hư hỏng do bảo quản sai hướng dẫn sau khi nhận (để dưới nắng gắt, trong cốp xe nóng, không cấp nước / làm mát đúng cách).
- **Xử lý:** đổi sản phẩm tương đương sớm nhất, hoặc hoàn **100%** giá trị sản phẩm lỗi qua chuyển khoản trong **12 giờ**.

### 14.8. Ưu đãi khách thân thiết & doanh nghiệp
- Tích điểm **1%** giá trị mỗi hóa đơn, quy đổi cho lần mua sau.
- Giảm **5%** từ đơn thứ 3 trở đi với đơn từ **3.000.000 ₫**; giảm **10%** đơn hàng trong tháng sinh nhật.
- Miễn phí: thiệp thiết kế riêng, bảng chúc mừng, hỗ trợ soạn lời chúc theo dịp.
- Doanh nghiệp (B2B), cơ quan, tổ chức: xuất hóa đơn VAT, chiết khấu theo số lượng, giao đa điểm theo danh sách.
- → Web chỉ hiển thị chữ; không làm tích điểm, tài khoản, mã giảm giá (ngoài phạm vi demo).

### 14.9. Hướng dẫn bảo quản
- **Hoa tươi:** nơi thoáng mát, tránh nắng trực tiếp, nguồn nhiệt, gió mạnh; cấp nước theo hướng dẫn; hoa cắm bình thì vệ sinh bình, thay nước định kỳ.
- **Trái cây:** theo hướng dẫn riêng từng loại; phân loại để nhiệt độ phòng / bảo quản lạnh; rửa trước khi dùng; tránh nơi nhiệt độ cao.
- **Quà tặng, sản phẩm đóng gói:** nơi khô ráo, sạch, tránh nắng, ẩm, va đập; theo nhãn / hướng dẫn đi kèm nếu có hạn dùng hoặc yêu cầu riêng.

### 14.10. Bảo mật thông tin & phản hồi
- Thông tin cá nhân, đơn hàng chỉ dùng để tư vấn, xác nhận, giao nhận, chăm sóc khách; không tự ý cung cấp cho bên thứ ba, trừ khi cần để giao hàng hoặc theo yêu cầu cơ quan có thẩm quyền.
- Góp ý / khiếu nại: liên hệ qua kênh đã dùng khi đặt, kèm mã đơn (nếu có) và ảnh/video.
- Ngọc An giải quyết trên tinh thần thiện chí, minh bạch, bảo đảm quyền lợi hợp lý của khách.

### 14.11. Quy tắc khi đưa chính sách lên web (dev)
- Không hứa vượt chính sách: không viết "giao 1 giờ", "miễn phí ship toàn thành phố", "đổi trả 7 ngày", "hoàn tiền ngay"…
- Không tự áp chính sách thành logic tính tiền (không tự trừ 5%/10%, không tự cộng/miễn phí ship): tổng tiền trên web vẫn là tạm tính, phí giao "Ngọc An báo khi xác nhận".
- Khi chính sách đổi: sửa mục 14 + config trước, rồi mới sửa giao diện.
- Câu "đặc sản chuẩn OCOP" / "VietGAP" trong chính sách là cam kết chung, **không** thay thế cờ `ocopCertified` của từng sản phẩm (Q4, Q11).

### 14.12. Chỗ trong code hiện tại chưa khớp (việc cần làm)
| # | Vị trí | Hiện tại | Cần đổi |
|---|---|---|---|
| 1 | `components/cart/CartView.tsx` (Phí giao hàng) | Chỉ ghi "xác nhận sau" | Ghi quy định 14.2: miễn phí từ 600.000 ₫ trong 5 km, ngoài bán kính theo phí đối tác |
| 2 | `components/cart/CheckoutForm.tsx` | Chưa có người nhận; khung giờ chỉ chặn giờ đã qua | Thêm người nhận (F4); khung giờ trong ngày bắt đầu ≥ 120 phút sau hiện tại; ghi chú đặt trước 1 ngày cho hàng thiết kế riêng / đơn lớn; ghi chú đặt cọc khi tổng ≥ 2.000.000 ₫; liệt kê hình thức thanh toán; 1 dòng bảo mật + link chính sách |
| 3 | Màn xác nhận đơn | "Đã ghi nhận đơn hàng!" | Thêm: đơn chỉ được xác nhận khi Ngọc An phản hồi; Ngọc An sẽ gửi ảnh thành phẩm qua Zalo trước khi giao |
| 4 | Chi tiết sản phẩm | Chưa có | Tóm tắt giao hàng, đổi trả theo nhóm, bảo quản theo nhóm; hoa: "giống mẫu 80–90%" |
| 5 | Footer, route | **Đã làm 08/12** | Trang `/chinh-sach-ban-hang` (F10), link ở footer (cột "Chính sách") |
| 6 | Trang chủ / Giới thiệu (USP) | 3 USP | Có thể thêm USP 4–8 (mục 3.2) vào `UspList`, đúng nguyên số |

### 14.13. Gói quà tặng (khách gửi 11/12/2026)
Phí đóng gói tính theo giá trị đơn. Web **chỉ hiển thị** bảng này (trang `/san-pham?nhom=qua-tang`), không cộng vào tạm tính; Ngọc An báo phí khi xác nhận đơn (như phí giao, 14.11). Số liệu khai báo ở `fe/config/giftPackages.ts`, ngưỡng giá ở `be/src/lib/shared.ts` (giữ khớp 2 bên).
Từ 16/12/2026 gói **không còn là nhóm con** của Quà tặng mà là trường `goi` của sản phẩm (CMS tự tính theo giá, kể cả sản phẩm thuộc Quà tặng qua nhóm phụ); lọc bằng `?goi=`. Bảng này dùng để **báo giá phí gói quà**.


| Gói | Quy cách (size dưới 35 cm) | Vật tư & phụ kiện | Phù hợp | Phí gói |
|---|---|---|---|---|
| Tiêu chuẩn | Túi mica, giỏ tre | Giấy rơm trang trí lót đáy · Ruy băng lụa trơn satin bản 1 cm thắt nơ · Tặng kèm thiệp chúc mừng thiết kế Ngọc An | Quà tặng nhanh, trái cây lẻ, sản phẩm thực dưỡng, cây xanh để bàn (đơn dưới 500.000 ₫) | 90.000 ₫ |
| Phổ thông | Hộp, giỏ tre | Giấy rơm trang trí + giấy bóng mờ · Nơ ngọc trai, hoa, nơ bản 1 cm – 2 cm · Màng co bảo vệ · Thiệp phong cách | Quà sinh nhật, thăm hỏi, tri ân (đơn 500.000 ₫ – dưới 1.200.000 ₫) | Đơn 500.000 ₫ – dưới 1.000.000 ₫: 130.000 ₫ · từ 1.000.000 ₫: 150.000 ₫ |
| Cao cấp | Giỏ tre/hộp có trang trí, chống thấm | Phụ kiện chuyên dụng cố định hoa, quà chống xô lệch · Màng co nhiệt trong suốt bảo vệ vệ sinh & độ tươi · Nơ vải lụa lớn kết hợp ruy băng lụa · Banner chúc mừng + thiệp gấp đôi chữ nhật | Giỏ trái cây, hoa quả kết hợp, thực phẩm thực dưỡng (đơn 1.200.000 ₫ – dưới 2.500.000 ₫) | Đơn 1.200.000 ₫ – dưới 2.000.000 ₫: 240.000 ₫ · 2.000.000 ₫ – dưới 2.500.000 ₫: 260.000 ₫ |
| VIP | Hộp mica trong suốt / giỏ tre, nhựa có trang trí, chống thấm | Giấy rơm trang trí, dụng cụ cố định sản phẩm, màng co/màng bọc hoa · Nơ thiết kế · Banner chúc mừng in riêng theo thương hiệu · Thiệp gấp đôi | Quà Tết, khai trương, sự kiện hội nghị VIP (đơn từ 2.500.000 ₫) | 280.000 ₫ |

Bảng gốc có lỗi gõ ("Tên gói dịch vụe nhsi đến trung bìnhs", dấu chấm đầu dòng trước "Thiệp phong cách") – đã sửa khi đưa lên web, không đổi ý (như Q10).

### 14.14. Nâng cấp quà tặng – khách chọn thêm (khách gửi 12/12/2026)
Ở trang chi tiết sản phẩm Quà tặng (nhóm chính hoặc nhóm phụ `qua-tang`), khách tích chọn các hạng mục dưới đây. Phụ thu **tính theo 1 sản phẩm** (1 giỏ/hộp), **cộng vào giá món đó trong tạm tính** vì khách tự chọn (khác phí gói 14.13 và phí giao – Ngọc An báo khi xác nhận). Cùng sản phẩm nhưng khác lựa chọn là 2 dòng riêng trong giỏ. CMS tự tính lại phụ thu, không tin giá trình duyệt gửi; đơn lưu tên + phụ thu từng hạng mục. Số liệu khai báo ở `fe/config/giftAddons.ts` và `be/src/lib/shared.ts` (giữ khớp 2 bên).

| STT | Hạng mục | Mô tả | Phụ thu |
|---|---|---|---|
| 01 | Giỏ/hộp size lớn | Đổi giỏ/hộp size từ 35 cm đến dưới 45 cm | +35.000 ₫ |
| 02 | Nơ nghệ thuật cỡ lớn | Nơ tạo form cao cấp thay thế nơ rút tiêu chuẩn | +55.000 ₫ |
| 03 | Phụ kiện trang trí khác | Trang trí đỉnh giỏ/hông giỏ bên ngoài màng co | +35.000 ₫ |
| 04 | Dây đèn LED trang trí | Đèn LED ánh vàng dài 1 m quấn viền, tăng hiệu ứng sang trọng buổi tối | +60.000 ₫ |
| 05 | Giỏ mây, cói | Giỏ mây/cói/xơ dừa… thay chất liệu tre/hộp giấy/nhựa | Size dưới 35 cm: +40.000 ₫ · size từ 35 cm (đã chọn 01): +60.000 ₫ |
| 06 | Gấu/thỏ/chó tốt nghiệp | Thú bông tốt nghiệp | +120.000 ₫/con (chọn 1–5 con) |
| 06 | Trang trí Tết | Tag, banner… | +20.000 ₫ |
| 06 | Phụ kiện khác | Theo yêu cầu | Theo thời giá – Ngọc An báo giá khi xác nhận, không cộng vào tạm tính |

### 14.15. Ưu đãi quà tặng (khách gửi 12/12/2026)
Hiển thị ở trang chi tiết mọi sản phẩm Quà tặng (dưới khung chọn nâng cấp). Web **chỉ hiển thị chữ**, không tự trừ 90.000 ₫ hay chiết khấu vào tạm tính (AGENTS §7) – Ngọc An áp dụng khi xác nhận đơn. Số liệu khai báo ở `fe/config/giftPackages.ts` (`GIFT_PERKS`).
- **Ưu đãi miễn phí gói quà:** Tặng miễn phí Gói 01 (trị giá 90.000 ₫) hoặc giảm trực tiếp 90.000 ₫ khi nâng cấp lên Gói 02–04 cho đơn hàng trái cây, hoa tươi có giá trị từ 1.500.000 ₫ trở lên.
- **Chiết khấu khách hàng:** Chiết khấu ưu đãi theo số lượng từ 10 giỏ trở lên; hỗ trợ thiết kế banner/thiệp in logo riêng, xuất hóa đơn VAT đầy đủ và giao hàng theo danh sách.



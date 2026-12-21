# Nguồn ảnh (bắt buộc ghi cho mọi ảnh thêm vào `fe/public/images`; đường dẫn trong bảng tính từ `fe/`)

> Ảnh trong `public/images/photos/` là **ảnh minh họa tạo bằng AI** (Figma AI – model `gpt-image-2.5-flare`, ngày 07/12/2026) vì cửa hàng chưa có ảnh sản phẩm thật (REQUIREMENTS 9.3).
> Bản PNG gốc độ phân giải đầy đủ lưu ở `design-assets/generated/` (không public). Thay bằng ảnh chụp thật của Ngọc An khi có.

| File | Nguồn | Tác giả | License / ghi chú | Dùng ở |
|---|---|---|---|---|
| brand/logo-wordmark.png | Cắt từ `main-logo.png` (khách cung cấp) | Ngọc An | Của khách | Header |
| brand/logo-wordmark-light.png | Như trên, đổi màu nâu → kem | Ngọc An | Của khách | Footer (nền nâu) |
| brand/logo-ngoc-an.png | Cắt từ `main-logo.png` | Ngọc An | Của khách | Dự phòng |
| brand/icon-fruit.png, icon-flowers.png, icon-nutrition.png, icon-gifts.png | 4 icon vẽ tay cắt từ `main-logo.png` | Ngọc An | Của khách | Icon nhóm hàng |
| brand/icon-wheat.png | Nhánh lúa cắt từ chữ N trên `main-logo.png` | Ngọc An | Của khách | Dải phân cách, trang trí |
| app/favicon.ico (16/32/48), app/icon.png (512), app/apple-icon.png (180, nền kem) | Chữ N + bông lúa + lá cắt từ `main-logo.png` | Ngọc An | Của khách | Icon tab trình duyệt, màn hình chính iOS |
| photos/hero.webp | Figma AI (tạo mới) | – | Ảnh tạo bằng AI, dùng minh họa demo | Hero, set trái cây sinh nhật |
| photos/flower-bouquet.webp | Figma AI | – | AI | Hoa tươi |
| photos/flower-table.webp | Figma AI | – | AI | Hoa để bàn, trang Liên hệ |
| photos/fruit-fresh.webp | Figma AI | – | AI | Trái cây tươi |
| photos/fruit-basket.webp | Figma AI | – | AI | Giỏ trái cây |
| photos/mango.webp | Figma AI | – | AI | Xoài cát Hòa Lộc |
| photos/mam-ngu-qua.webp | Figma AI | – | AI | Mâm lễ |
| photos/gift-box.webp | Figma AI | – | AI | Hộp quà; slide Quà tặng của hero |
| photos/nutrition.webp | Figma AI | – | AI | Nhóm Nutrition |
| photos/honey.webp | Figma AI | – | AI | Mật ong |
| photos/cashew.webp | Figma AI | – | AI | Hạt điều |
| photos/brown-rice.webp | Figma AI | – | AI | Gạo lứt |
| photos/plant-fengshui.webp | Figma AI | – | AI | Sản phẩm cây kim ngân, cây phát lộc |
| photos/plant-kim-tien.webp | Wikimedia Commons, [File:Plants_in_my_Home_garden_2026_August_15.jpg](https://commons.wikimedia.org/wiki/File:Plants_in_my_Home_garden_2026_August_15.jpg) (bản gốc `cay-xanh-phong-thuy/kim-tien-2.jpg`, chuyển webp) | Rajasekhar1961 | CC0 (không bắt buộc ghi tên, vẫn ghi để minh bạch). Ảnh thật loài cây, không phải ảnh sản phẩm của shop | Ảnh nhóm Cây xanh – Dụng cụ – Đất trồng (carousel nhóm) |
| photos/plant-sen-da.webp | Wikimedia Commons, [File:Pots_of_Echeveria_huthspinke.jpg](https://commons.wikimedia.org/wiki/File:Pots_of_Echeveria_huthspinke.jpg) (bản gốc `cay-xanh-phong-thuy/sen-da-2.jpg`, chuyển webp 1600px) | Tbatb | CC BY-SA 4.0: **bắt buộc ghi tác giả + license** → đã hiện dòng "Ảnh: Tbatb, CC BY-SA 4.0" có link nguồn ngay trên slide | Ảnh gốc của `hero/hero-banner-5.webp` (slide hero Cây xanh – Dụng cụ – Đất trồng từ 09/12). Dùng lại ở đâu thì phải hiện dòng ghi tác giả + license |
| photos/homemade-drinks.webp | Figma AI | – | AI | Nước ép, yaourt, bowl |
| photos/banh-bo.webp | Figma AI | – | AI | Bánh bò rễ tre, bánh bò bông; ảnh nhóm Sản phẩm nhà Ngọc An |
| photos/garden-supplies.webp | Figma AI | – | AI | Nhóm khác (vật tư) |
| photos/about-farmer.webp | Figma AI | – | AI | Câu chuyện / Giới thiệu |
| images/about/*.jpg (11 ảnh gốc 1920×1280) + 9 bản nén `images/about/cua-hang-*.webp` (1400px) | Khách cung cấp 08/12/2026 – ảnh phối cảnh 3D thiết kế cửa hàng Ngọc An | Ngọc An / đơn vị thiết kế | Của khách, dùng được trên web Ngọc An. Là ảnh phối cảnh, không phải ảnh chụp thực tế → chú thích ghi "Ảnh phối cảnh thiết kế cửa hàng" | Trang Giới thiệu – lưới "Không gian mộc, đủ đầy ở một chỗ" (`components/about/StoreGallery.tsx`) |
| images/brands/brand1.webp, brand2-moc-dan-logo.jpg (đổi tên từ brand2.jpg khi thay logo 08/12), brand3.jpg … brand5.png (5 ảnh) | Khách cung cấp 08/12/2026: biểu tượng "Gạo Việt xanh phát thải thấp" (VIETRISA), logo chữ Mộc Đan (thay ảnh tỏi đen 08/12), logo OCOP, VietGAP, GlobalG.A.P. | Chủ sở hữu từng nhãn / tổ chức cấp chứng nhận | ⚠️ Nhãn hiệu / dấu chứng nhận của bên thứ ba, chưa rõ giấy phép. TODO(xac-nhan): Ngọc An có bán sản phẩm mang các nhãn này và được phép dùng logo (GlobalG.A.P. chỉ cho đơn vị được chứng nhận dùng logo) | Trang Giới thiệu – dải "Nhãn hàng và chứng nhận uy tín" (`data/trustMarks.ts`) |
| photos/flower-hong-1-bong.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/flower-sen-3-bong.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/flower-vieng.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/flower-cung-le.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/fruit-chuoi.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`); sản phẩm minh họa p30 |
| photos/fruit-ca-chua.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/fruit-buoi.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/fruit-cam-sanh.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/fruit-quyt-hong.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/fruit-nhan.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`); sản phẩm minh họa p29 |
| photos/fruit-thanh-long.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`); sản phẩm minh họa p28 |
| photos/fruit-cha-la.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/fruit-man.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/fruit-hong.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/gift-hoa-trai-cay.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/mam-cung-hoa-qua.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/garden-phan-bon.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/garden-gia-the.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/garden-chau.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/garden-dat-trong.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/nutri-tra-ca-phe.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/nutri-say-deo-mut.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/nutri-hai-san.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/nutri-bo-ga-heo.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/nutri-dac-biet.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| photos/nutri-tinh-dau-tram.webp | Figma AI (gpt-image-2.5-flare), tạo 08/12/2026, 800px WebP | – | AI | Khối sản phẩm tượng trưng trang chủ (`data/showcase.ts`) |
| temp-logo.png | Template cũ (icon quả địa cầu) | – | Không dùng | – |

## Ảnh tham khảo tải về (07/12/2026) – CHƯA được phép dùng trên web go-live

> **Chế độ demo nội bộ (chốt 07/12/2026 theo yêu cầu khách):** một số ảnh dưới đây được ghép theo đúng món trong `config/demo.ts`, chỉ hiện khi đặt `NEXT_PUBLIC_DEMO_REFERENCE_IMAGES=1` lúc trình chiếu. Mặc định TẮT. Chỉ chọn ảnh không có logo, watermark, chữ tên shop hay thiệp ghi tên người. Trước go-live: tắt biến, chuyển 3 thư mục `flowers/`, `fruits/`, `thuc-pham-dinh-duong/` ra khỏi `public/`, thay bằng ảnh thật của Ngọc An.

| Thư mục | Nguồn | Tác giả | License / ghi chú | Dùng ở |
|---|---|---|---|---|
| images/flowers/ (239 ảnh) | flowercorner.vn (CDN `flowercorner.b-cdn.net`), danh sách ở `public/flowercorner_9_danh_muc.json` | Flower Corner | ⚠️ Ảnh sản phẩm của **cửa hàng khác**, có bản quyền, **không có giấy phép**. Chỉ dùng tham khảo nội bộ; không đăng trên web Ngọc An (sẽ thành giới thiệu sản phẩm của shop khác là của Ngọc An) | `data/demoProducts.ts` (13 món hoa, chỉ demo nội bộ) |
| images/cay-xanh-phong-thuy/ (11 ảnh) | Wikimedia Commons, tác giả + license từng ảnh ở `nguon_anh` trong `public/cay_phong_thuy.json` | Nhiều tác giả | CC0 / CC BY-SA 3.0 / 4.0: dùng được, ảnh CC BY-SA **phải ghi tác giả + license** ngay cạnh ảnh hoặc trang credit. Là ảnh minh họa loài cây, không phải ảnh sản phẩm của shop | `photos/plant-kim-tien.webp`; `data/demoProducts.ts` (9 món cây, giá/tên lấy từ thegioicaycanhsaigon.com, chỉ demo nội bộ) |
| images/cay-xanh-phong-thuy/imgi_276_gio_qua_cay_xanh_tu_quy_vuong_phat_3_…jpg | Không rõ (không có trong `cay_phong_thuy.json`) | Không rõ | ⚠️ Chưa rõ nguồn, không dùng | Chưa dùng |
| images/fruits/ (165 ảnh) | Không rõ; nhiều ảnh có logo/watermark "EUS fruit", "Trái Cây Quận 1", biển "Healthy food works for diet" | Shop khác | ⚠️ Không có giấy phép, chỉ dùng ở chế độ demo nội bộ | `config/demo.ts`, `data/demoProducts.ts` (16 món ảnh không logo/watermark, nguồn giotraicaydep.vn theo `public/trai_cay.json`) |
| images/thuc-pham-dinh-duong/ (73 ảnh, 7 thư mục con) | chiaki.vn (ảnh người bán), danh sách ở `public/thuc-pham-dinh-duong.json` | Người bán / thương hiệu | ⚠️ Ảnh sản phẩm của người bán khác, **không có giấy phép**. Chỉ tham khảo; cần ảnh thật của Ngọc An hoặc xin phép thương hiệu | `config/demo.ts`, `data/demoProducts.ts` (13 món, chỉ demo nội bộ; đã bỏ ảnh in số điện thoại shop khác, ảnh quảng cáo giảm cân) |
| images/hoa-tuoi/ (315 ảnh), images/trai-cay-tuoi/ (526 ảnh) | Khách thêm 12/12/2026. Hoa: flowercorner.vn (`hoa-tuoi/flowercorner_9_danh_muc.json`); trái cây: traicaytonyteo.com, giotraicaydep.vn (`trai-cay-tuoi/price_des_name.xlsx`) | Shop khác | ⚠️ Không có giấy phép. **Khách quyết định 12/12 đưa thẳng vào CMS, hiện công khai** dù trái §5 AGENTS. Chỉ lấy 166 ảnh dạng quà không có logo/watermark/thiệp ghi tên (lọc bằng mắt từng ảnh). TODO(xac-nhan): xin phép hoặc thay ảnh thật trước go-live | 166 sản phẩm Quà tặng trong CMS (`be/seed/gift-products.json`, đánh dấu "cần ảnh thật") |
| images/hero/hero-banner-1.webp, -2.webp, -3.webp | Người dùng cung cấp (`public/images/hero-banner-1/2/3.png`), ảnh tham khảo đã chỉnh bằng AI (Gemini); đã cắt bỏ dấu ✦ Gemini ở góc, resize 2400px WebP | Không rõ | ⚠️ Không có giấy phép; ảnh 3 in nhãn hiệu "BAZAN – Đặc sản Bình Phước". Chỉ dùng ở chế độ demo nội bộ. Trước go-live: chuyển cả `hero/` và 3 file PNG gốc ra khỏi `public/` | `config/demo.ts` → slide Hoa tươi, Trái cây, Dinh dưỡng của hero |
| images/hero/hero-banner-4.webp | Người dùng cung cấp 09/12 (`images/hero/hero-banner-4.png`), ảnh `signature/signature2.jpg` (nguồn Lotte Mart) mở rộng ngang bằng AI (Gemini); đã cắt bỏ dấu ✦ Gemini ở góc phải dưới, 1572×576 WebP | Không rõ | ⚠️ Không có giấy phép, chỉ dùng ở chế độ demo nội bộ. Trước go-live: chuyển ra khỏi `public/` cùng file PNG gốc | `config/demo.ts` → slide Sản phẩm nhà Ngọc An của hero |
| images/hero/hero-banner-5.webp | Người dùng cung cấp 09/12 (`images/hero/hero-banner-5.png`): ảnh `photos/plant-sen-da.webp` (Wikimedia Commons, [File:Pots_of_Echeveria_huthspinke.jpg](https://commons.wikimedia.org/wiki/File:Pots_of_Echeveria_huthspinke.jpg)) mở rộng ngang bằng AI (Gemini); đã cắt bỏ dấu ✦ Gemini ở góc phải dưới, 1572×576 WebP | Tbatb | CC BY-SA 4.0 (tác phẩm phái sinh, giữ cùng license): **bắt buộc ghi tác giả + license + ghi rõ đã chỉnh sửa** → ⚠️ khách yêu cầu 09/12 bỏ dòng ghi nguồn trên slide, **hiện web chưa ghi nguồn ảnh này ở đâu**. TODO(xac-nhan): trước go-live phải ghi nguồn ở chỗ khác (vd. footer) hoặc đổi ảnh | Slide "Cây xanh – Dụng cụ – Đất trồng" của hero |
| images/trai-cay/ngocan/fr-*.webp (9 ảnh: xoài, chuối, măng cụt, bưởi, cam, quýt, nhãn, thanh long, chà là) | Tải 08/12/2026 từ site Ngọc An Farmers Market (ngocanfarmers-market.vercel.app/images/products/), nén WebP 1000px | Chưa rõ – site ghi "Ảnh sản phẩm mang tính minh họa" (giống ảnh stock) | ⚠️ Chưa rõ license. TODO(xac-nhan): nguồn gốc ảnh và quyền dùng. Ảnh chà là là chà là khô, ảnh cam là cam ruột đỏ/quýt – không đúng món | Nhóm "Ngọc An Farmers Market" trong `public/trai_cay.json` |
| images/brands/brand6.webp | Khách cung cấp 08/12/2026: biểu tượng "Đặc sản vùng miền Việt Nam – Nâng niu giá trị Việt" | Chưa rõ chủ sở hữu | ⚠️ Chưa rõ giấy phép. TODO(xac-nhan): quyền dùng biểu tượng | Nhãn "Đặc sản vùng miền" trên thẻ/trang chi tiết trái cây tươi (`components/product/CertBadges.tsx`) |
| images/signature/signature11.jpg (tỏi đen, thay signature1.jpg 08/12, nén ≤ 250KB), signature2.jpg (gạo) | Người dùng cung cấp 08/12/2026, kèm `public/signature.json` (sản phẩm Chiaki, Lotte Mart) | Chưa rõ | ⚠️ Chưa rõ giấy phép – chỉ demo nội bộ. TODO(xac-nhan): nguồn ảnh, quyền dùng | Khối "Sản phẩm tiêu biểu" trang chủ (`SignatureSection`) |
| images/signature/signature9.jpg (gạo ST25, thay signature2.jpg 09/12) | Người dùng cung cấp 09/12/2026 (ảnh dán trong chat), ảnh bao bì đã chỉnh bằng AI (Gemini); đã cắt dải dưới có dấu ✦ Gemini, 864×1000 JPG | Chưa rõ | ⚠️ Chưa rõ giấy phép, bao bì in nhãn hiệu "Gạo ngon nhất ST25" – chỉ demo nội bộ. TODO(xac-nhan): nguồn ảnh, quyền dùng | Sản phẩm Gạo ST25 – Gạo ngon nhất (`data/demoProducts.ts`, `public/signature.json`) |
| images/signature/signature3.jpg – signature8.jpg | Người dùng cung cấp 09/12/2026, kèm `public/signature.json` (6 món, `source: null`) | Chưa rõ | ⚠️ Chưa rõ giấy phép – chỉ demo nội bộ. Đã chỉnh: signature3 cắt vuông quanh mẹt bánh (bỏ phần ly in logo nhãn hàng), signature5 xóa dấu ✦ Gemini góc phải dưới, nén 3–5 xuống ≤ 250KB (≤ 1000px). Ảnh gốc chưa nén không giữ trong repo. TODO(xac-nhan): nguồn ảnh, quyền dùng | Nhóm Sản phẩm nhà Ngọc An (`data/demoProducts.ts`), khối trang chủ |
| `be/public/brand/logo-wordmark.png`, `logo-wordmark-light.png`, `auth-cover.webp` | Chép nguyên từ `fe/public/images/brand/` và `photos/about-farmer.webp` (xem các dòng trên) | Như bản gốc | Như bản gốc | CMS: thanh bên, trang đăng nhập |
| `be/seed/thuc-duong-images/*.webp` (135 ảnh, CMS → Cloudinary) | Ảnh sản phẩm khách Ngọc An gửi trong file "DANH MUC SAN PHAM-NGOC AN-CHOT CHAO HANG" (19/12/2026) | Ngọc An Farmers Market | Khách cung cấp, dùng cho web của khách |
| `be/seed/hoa-trai-cay-images/*.webp` (15 ảnh, CMS → Cloudinary) | Ảnh gốc giỏ/tháp hoa trái cây khách Ngọc An gửi (19/12/2026) | Ngọc An Farmers Market | Khách cung cấp, dùng cho web của khách |
| `be/seed/qua-tet-images/gio-qua-tet-thuc-duong.webp` (CMS) | Ảnh giỏ quà Tết thực dưỡng khách Ngọc An gửi (21/12/2026) | Ngọc An Farmers Market | Khách cung cấp, dùng cho web của khách |

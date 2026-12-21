# Quy tắc dự án: Website Ngọc An Farmers Market (Phiếu DEV 91)

Các quy tắc dưới đây **bắt buộc** với mọi thay đổi trong repo, dù người làm là người hay AI agent. Mâu thuẫn với yêu cầu tạm thời trong chat thì hỏi lại trước khi làm.

## 0. Nguồn sự thật
- Yêu cầu gốc: [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md). **Đọc trước khi làm bất kỳ việc gì.**
- Chính sách bán hàng của khách: REQUIREMENTS **mục 14** (từ PDF "Chính sách bán hàng – Ngoc An Farmers Market"). Mọi nội dung về giao hàng, phí ship, thanh toán, đặt cọc, đổi trả, bảo quản, bảo mật, ưu đãi **phải khớp mục 14** (xem §10 bên dưới).
- Thêm hoặc sửa tính năng ngoài tài liệu: cập nhật `docs/REQUIREMENTS.md` trước (kể cả mục 13 – Nhật ký thay đổi), rồi mới code.
- Không tự thêm tính năng nằm trong mục "Ngoài phạm vi demo" khi chưa được yêu cầu.
- **Hạn demo: 09/12/2026, ưu tiên Gấp.** Làm đủ F1–F9 trước, đánh bóng sau.

## 1. Stack & kỹ thuật
Repo gồm **2 dự án độc lập**, mỗi bên có `package.json`, `node_modules` và lockfile riêng; chạy lệnh npm trong đúng thư mục:
- `fe/`: website bán hàng. Các quy tắc §1–§10 bên dưới áp dụng cho `fe/`.
- `be/`: CMS **tự xây** (không dùng thư viện CMS) trên Next.js 16.4.6 App Router, React 19.3, Tailwind 4, TypeScript; CSDL **MongoDB Atlas** qua driver `mongodb` chính thức (`DATABASE_URL` dạng `mongodb+srv://…`, `be/src/lib/db.ts`); ảnh tải lên lưu trên **Cloudinary** (`be/src/lib/storage.ts`, khóa `CLOUDINARY_*`; để trống thì lưu ở `be/media/`, phục vụ qua `/media/…`); cổng dev **3001** (fe dùng 3000). Kiến trúc:
  - `src/schemas/` (zod) → `src/services/` (mọi quy tắc nghiệp vụ + quyền + gọi revalidate fe) → Server Action trong `src/app/admin/**/actions.ts` và API `src/app/api/**`. Không viết quy tắc nghiệp vụ trong component/action; test (`be/tests/`, vitest + MongoDB trong bộ nhớ) gọi thẳng service.
  - Đăng nhập tự viết (`src/lib/auth/`): mật khẩu `crypto.scrypt`, phiên = token ngẫu nhiên (băm SHA-256) lưu collection `sessions`, cookie httpOnly. Mọi page/action trong `/admin` gọi `requireUser()`/`requireRole()`, không dựa vào layout.
  - Vai trò `admin` | `staff` (bảng quyền ở `src/lib/auth/permissions.ts`). fe tạo đơn bằng API key gửi qua header `x-api-key`; key đặt ở biến `CMS_API_KEY`, trùng nhau trong `be/.env` và `fe/.env.local` (không có trang tạo key trong admin).
  - Sửa trên giao diện (Banner/Giới thiệu/Chính sách): admin mở fe `/xem-truoc/<trang>?t=<vé>` trong iframe; fe gắn `data-cms`/`data-cms-img` (qua `fe/lib/cmsEdit.ts`, chỉ khi `edit`) cho chữ/ảnh sửa được, `fe/components/cms/EditBridge.tsx` gửi thay đổi về admin bằng postMessage; admin lưu bản nháp (`content.draft`) rồi mới lưu thật. Thêm chữ sửa được trên các trang này thì gắn `cmsText(edit, '<đường dẫn trường CMS>')`.
  - Admin mở được ở `<tên miền web>/admin` (Multi-Zones): `fe/next.config.ts` chuyển tiếp `/admin`, `/api/admin`, `/cms-static`, `/media` sang `CMS_URL`; file tĩnh riêng của CMS phải nằm dưới `/cms-static` (`be/public/cms-static/`), không đặt route/file fe trùng các đường dẫn này. Link sang admin từ fe dùng `<a>`, không dùng `<Link>`.
  - Giao diện quản trị: component dùng chung ở `src/components/ui/`, token màu **thương hiệu** chép từ `fe/app/globals.css` (sửa màu thương hiệu thì sửa cả hai); nền, chữ phụ, viền ô nhập và màu nguy hiểm (`--color-danger`) là bảng màu riêng của admin (QA 14/12). Trong admin: nút chính nâu đất (`primary`), thao tác xóa/hủy dùng `danger`/`danger-solid`, không dùng đỏ cam CTA. Không thêm thư viện UI.
  - Bí mật chỉ ở `be/.env` (gitignore), mẫu ở `be/.env.example`. Quy tắc dùng chung với fe (SĐT, khung giờ, 120 phút) ở `be/src/lib/shared.ts` – sửa một bên thì sửa cả `fe/lib/format.ts`, `fe/lib/delivery.ts`.
- Form đặt hàng fe ghi đơn vào CMS qua Server Action `fe/app/dat-hang/actions.ts` (API key = `CMS_API_KEY` trùng ở `be/.env` và `fe/.env.local`, chỉ ở server; gọi `POST /api/public/orders`). fe đọc sản phẩm/nhóm/dịp/banner/trang Giới thiệu/Chính sách qua `fe/lib/cms.ts` từ `GET /api/public/catalog`, `/api/public/content/<slug>` (`'use cache'` + `cacheTag`: `catalog`, `home-hero`, `about-page`, `policy-page` – khớp tag be gửi tới `fe/app/api/revalidate`). Server component gọi `await getCatalog()`; client component dùng `useCatalog()` (`fe/components/providers/CatalogProvider.tsx`, đặt ở layout) – không import thẳng `@/data/*` trong component. Không đặt `CMS_URL` → `fe/lib/staticContent.ts` dùng dữ liệu tĩnh `fe/data/`, `fe/config/` (cũng là nguồn seed CMS, xuất bằng `fe/scripts/export-seed.ts`).

**fe/:**
- Next.js **16.4.6** (App Router, `cacheComponents: true`), React 19.3, antd 6, Tailwind CSS 4, TypeScript.
- Trước khi dùng một API của Next: đọc guide tương ứng trong `fe/node_modules/next/dist/docs/` (xem block trong `fe/AGENTS.md`). Không viết theo trí nhớ Next 13/14/15.
- Mặc định dùng **Server Component**. Chỉ dùng `'use client'` ở component lá cần state hoặc event (giỏ hàng, bộ lọc, form). Không đặt `'use client'` cho cả page khi không cần.
- Thứ tự CSS layer: `theme, base, antd, components, utilities` (đã khai báo trong `app/globals.css`), không đổi.
- Tailwind dùng cho layout và spacing. antd dùng cho component phức tạp (Form, DatePicker, InputNumber, Drawer, Badge…). Theme antd lấy màu từ token thương hiệu, không dùng màu xanh mặc định của antd.
- Không thêm thư viện mới khi antd/Tailwind/Next đã làm được. Thêm thì phải nêu lý do.
- Dùng `next/image` cho mọi ảnh; `next/link` cho link nội bộ.
- Chạy `npm run lint` và `npm run build` không lỗi trong thư mục đã sửa (`fe/` và/hoặc `be/`) trước khi báo xong.

## 2. Cấu trúc thư mục
```
AGENTS.md, CLAUDE.md # quy tắc chung (file này)
docs/                # REQUIREMENTS.md, IMAGE_CREDITS.md (dùng chung cho fe và be)
be/                  # CMS tự xây (Next.js + MongoDB Atlas + Tailwind)
  src/schemas/       # zod – dữ liệu hợp lệ (form admin, API, seed)
  src/services/      # nghiệp vụ + quyền + revalidate fe (mỗi đối tượng 1 file)
  src/lib/           # db, auth/, storage, email/, shared.ts, revalidate
  src/app/admin/     # giao diện quản trị (slug tiếng Việt: don-hang, san-pham…)
  src/app/api/       # public/* cho fe, admin/* (tải ảnh)
  src/components/ui/ # UI kit quản trị
  src/seed/          # npm run seed (đọc seed/data.json)
  tests/             # vitest + mongodb-memory-server
fe/                  # website bán hàng (Next.js). Mọi đường dẫn bên dưới và trong §3–§10 tính từ fe/
  AGENTS.md          # block quy tắc Next.js do `next dev` tự ghi
app/                 # routes (slug tiếng Việt không dấu: san-pham, gio-hang, dat-hang, gioi-thieu, lien-he)
components/          # UI dùng lại (layout/, product/, cart/, common/)
config/site.ts       # TẤT CẢ thông tin thương hiệu, liên hệ, link MXH, slogan
data/                # categories.ts (6 nhóm + nhóm con), occasions.ts, products.ts, showcase.ts
lib/                 # helpers (formatPrice, cart store, slugify…)
types/               # kiểu dữ liệu dùng chung
public/images/       # ảnh; ghi nguồn vào docs/IMAGE_CREDITS.md
design-assets/       # bản gốc ảnh tạo sinh (không public)
```
- Thông tin liên hệ, link, slogan, tên thương hiệu **chỉ** được khai báo ở `config/site.ts`. Cấm hard-code trong component.
- Danh mục, dịp, sản phẩm: nguồn là CMS (`be/`); `data/` là bản tĩnh dự phòng + nguồn seed. UI đọc qua `lib/cms.ts` / `useCatalog()`, không import `data/` trực tiếp.

## 3. Dữ liệu (bất biến nghiệp vụ)
- **Đúng 6 nhóm sản phẩm** (chốt lại 09/12/2026, nhóm 4 đổi tên 21/12: Hoa tươi · Trái cây tươi · Sản phẩm thực dưỡng · Quà tặng, mâm lễ · Sản phẩm nhà Ngọc An · Cây xanh – Dụng cụ – Đất trồng), đúng thứ tự, tên và nhóm con như REQUIREMENTS mục 5. Không thêm, bớt, gộp nhóm. Sản phẩm có nhóm con thì đặt `sub` (phải thuộc `subs` của nhóm). Sản phẩm thuộc thêm nhóm khác (vd. món thực dưỡng vừa ở nhóm Thực dưỡng vừa ở Quà tặng › Gói quà thực dưỡng) thì khai báo `alsoIn: [{ category, sub }]`, không nhân bản sản phẩm.
- Kiểu sản phẩm tối thiểu:
  ```ts
  type Product = {
    id: string; slug: string; name: string;
    category: CategoryId;          // 1 trong 6 nhóm
    sub?: SubcategoryId;           // nhóm con (nếu nhóm có chia)
    occasions: OccasionId[];       // có thể nhiều dịp
    price: number;                 // VND, số nguyên
    images: string[];
    origin?: 'viet' | 'xuat-khau' | 'nhap-khau';
    ocopCertified: boolean;        // mặc định false
    certs?: CertId[];              // biểu tượng chứng nhận (chỉ nhóm thuc-duong)
    certSample?: boolean;          // chứng nhận minh họa → nhãn "Mẫu"
    description: string;
  }
  ```
- **Chứng nhận** (OCOP, VietGAP, GlobalGAP, Xuất khẩu, Phát thải thấp): chỉ hiện biểu tượng khi sản phẩm thuộc nhóm **Sản phẩm thực dưỡng** và có `certs` (`showCerts()`). Ngoại lệ (khách yêu cầu 08/12): nhóm **Trái cây tươi** được gắn duy nhất nhãn `dac-san-vung-mien` ("Đặc sản vùng miền", logo `brands/brand6.webp`) cho trái cây gắn với vùng trồng nổi tiếng – đây là nhãn, không phải chứng nhận, không cần `certSample`. Biểu tượng nhỏ, ở góc ảnh. Chỉ gắn chứng nhận đã xác nhận thật; minh họa thì bắt buộc `certSample: true` (nhãn "Mẫu"). `ocopCertified` chỉ true khi đạt OCOP thật.
- **Ưu tiên hàng Việt**: hero, sản phẩm nổi bật, banner không dùng hàng nhập khẩu làm điểm nhấn. Khi sắp xếp mặc định, hàng Việt, OCOP, xuất khẩu, nhà làm đứng trước.

## 4. Nội dung & ngôn ngữ
- Toàn bộ giao diện bằng **tiếng Việt có dấu**. `<html lang="vi">`.
- Font phải hỗ trợ subset `vietnamese` (kiểm tra khi khai báo `next/font`).
- Tên hiển thị: **Ngọc An Farmers Market**. Giọng văn theo "Cẩm nang thương hiệu Ngọc An" (khi có file).
- 6 slogan và câu logo dùng **nguyên văn**, lấy từ `config/site.ts`.
- **Cấm**:
  - Đưa thông tin cá nhân trong giấy chứng nhận hộ kinh doanh lên web (tên chủ hộ, CCCD, địa chỉ thường trú…). Không hiển thị tên người liên hệ.
  - Bịa đánh giá khách hàng, số liệu ("1000+ khách hàng"), chứng nhận, giải thưởng, giờ mở cửa. Phí ship, thời gian giao, đổi trả… **chỉ** được dùng đúng số trong REQUIREMENTS mục 14, không thêm số nào khác.
  - Thu thông tin thanh toán (thẻ, tài khoản) trong demo.
- Dữ liệu chưa xác nhận (hotline, địa chỉ, giá) để trong `config/site.ts`/`data/` với comment `// TODO(xac-nhan): ...`. Giá ghi rõ là giá tham khảo.

## 5. Thiết kế
- Màu: vàng cát, cam đất, nâu đất, đỏ cam trên **nền sáng**. Khai báo thành CSS variables / Tailwind `@theme` token (`--brand-*`, xem REQUIREMENTS 9.1) và antd `ConfigProvider` theme. Không dùng mã màu rời rạc trong component.
- Đỏ cam (`--brand-vermilion` = `--color-cta` **#B8462A**) dành cho nền nút CTA chính (Thêm vào giỏ, Đặt hàng). Không lạm dụng, **không** dùng làm màu chữ giá tiền.
- Tương phản (REQUIREMENTS 9.1): chữ cam cỡ thường dùng `text-terracotta-deep` (#A9552C); `text-terracotta` chỉ cho chữ ≥ 24px hoặc trang trí; vàng cát chỉ làm nền, chữ trên nền vàng cát dùng nâu đất (`Section tone="sand"` tự đổi `text-muted` → `text-earth`); viền ô nhập/stepper/chip lọc dùng nâu đất (≥ 3:1).
- Ngôn ngữ hình ảnh (REQUIREMENTS 9.2): Nature Distilled + Conversion-Optimized, họa tiết hữu cơ chỉ lấy từ ảnh thật và icon logo (không rắc SVG lá/lúa trang trí), các nhóm ở trang chủ là carousel theo cuộn (`components/home/CategoryCarousel.tsx`: khối ghim sticky, thẻ active phóng to bên trái và mới hiện chữ, thẻ chưa active chỉ ảnh; bấm/Tab thẻ nhỏ → cuộn tới bước đó; giữ đúng thứ tự 6 nhóm; sticky cần tổ tiên không có `overflow: hidden`, dùng `overflow-x: clip`). Cấm: đếm ngược, màu khẩn cấp, grain overlay, parallax, 3D, màu xanh lạnh.
- **Mobile-first**: kiểm tra ở 360px, 768px, 1280px. Nút Zalo và nút Gọi nổi cố định, không che nút CTA hay giỏ hàng.
- Tương phản chữ/nền đạt WCAG AA. Ảnh có `alt` tiếng Việt mô tả đúng. Phần tử bấm được ≥ 44×44px.
- Dùng lại hiệu ứng có sẵn trong `globals.css` (`data-reveal`, `.reveal-zoom`, `.lift-soft`, `.zoom-soft`, `.badge-pop`) thay vì viết mới. Giữ hỗ trợ `prefers-reduced-motion`.
- **Chống "AI slop" (chốt 07/12, bắt buộc):** không thêm thẻ kính nổi đè ảnh, vòng chữ xoay, đốm màu mờ (blur blob), chỉ báo "cuộn xuống", sóng SVG chia section, huy hiệu chèn giữa mọi section, vòng sáng nhấp nháy, ảnh trôi lơ lửng (ngoại lệ duy nhất, khách yêu cầu 07/12: 2 ảnh tròn khối USP trang Giới thiệu dùng `.float-water`, tắt khi `prefers-reduced-motion`; trang Liên hệ theo mẫu khách: banner mép xé giấy và 3 thẻ liên hệ có icon tròn đè mép trên, thẻ giữa nền nâu đậm); trang Sản phẩm theo mẫu khách 07/12: banner ảnh tràn ngang, mép dưới cung tròn màu nền, nút bo tròn đặt trên đỉnh cung (`components/product/ProductsBanner.tsx`), bóng màu dưới nút, viền nét đứt lệch sau ảnh. Không đánh số 01–07 khi không có thứ tự thật. Eyebrow chỉ dùng khi bổ sung ngữ cảnh, không lặp tiêu đề hay breadcrumb; không gạch 2 bên eyebrow. Cụm nghiêng màu cam trong tiêu đề chỉ dùng ở hero. Không dùng lưới thẻ "icon tròn + tiêu đề + đoạn" đều nhau: USP dùng `UspList` (cột chữ có đường kẻ); trang Giới thiệu dùng danh sách dấu ✓ cạnh 2 ảnh tròn. Nhãn lặp trên mọi thẻ ("Hàng Việt", "Giá tham khảo") ghi 1 lần ở cấp lưới (ngoại lệ duy nhất, khách yêu cầu 19/12: dòng chữ đỏ `SEASONAL_PRICE_NOTE` "giá có thể tăng giảm tùy theo mùa" dưới giá trên thẻ và trang chi tiết của hoa, trái cây, quà hoa & trái cây – `hasSeasonalPrice()` trong `lib/catalog.ts`, màu token `--color-alert`). Nhiều món dùng chung ảnh gốc thì đặt `imageFocus` để mỗi thẻ cắt đúng món, không lặp ảnh y hệt trong cùng khối. Không gắn thông tin chứng nhận (OCOP) ở hero/trang trí.
- Ảnh: chỉ dùng ảnh có license rõ ràng. Ngoại lệ duy nhất: ảnh tham khảo của shop khác ghép trong `config/demo.ts`, chỉ bật bằng `NEXT_PUBLIC_DEMO_REFERENCE_IMAGES=1` khi trình chiếu demo nội bộ; cấm bật trên web công khai, cấm thêm ảnh có logo/watermark shop khác. Mỗi ảnh thêm vào phải có 1 dòng trong `docs/IMAGE_CREDITS.md` (file, nguồn, tác giả, license).

## 6. Quy ước định dạng
- Giá: `350.000 ₫` (`Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })`).
- Ngày: `dd/mm/yyyy`; giờ 24h; múi giờ `Asia/Ho_Chi_Minh`.
- SĐT hiển thị `094 518 88 19`; link gọi `tel:0945188819`; Zalo `https://zalo.me/0945188819`.
- Route và slug: tiếng Việt không dấu, kebab-case.
- Tên file component: PascalCase; biến/hàm: camelCase; comment được phép bằng tiếng Việt.

## 7. Giỏ hàng & đặt hàng
- Giỏ hàng lưu phía client (localStorage), an toàn với SSR (không đọc `window` khi render server, tránh hydration mismatch).
- Form đặt hàng bắt buộc: họ tên, SĐT (validate số VN), địa chỉ giao, ngày giao, khung giờ giao. Tùy chọn: lời nhắn/nội dung thiệp, ghi chú.
- Không cho chọn ngày giờ giao trong quá khứ.
- Sau khi đặt: màn xác nhận kèm tóm tắt đơn và nút gửi đơn qua Zalo. Không giả vờ đã thanh toán.
- Theo chính sách (REQUIREMENTS 14.2–14.3, F4): form có **người nhận** (họ tên + SĐT, mặc định = người đặt); khung giờ giao trong ngày bắt đầu **≥ 120 phút** sau thời điểm đặt; nhắc kiểm tra kỹ thiệp/người nhận/địa chỉ; màn xác nhận nói rõ **đơn chỉ được xác nhận khi Ngọc An phản hồi** (giá trị đơn, phí, giờ giao dự kiến) và Ngọc An gửi ảnh thành phẩm qua Zalo trước khi giao.
- Tổng tiền trên web là **tạm tính**. Không tự tính phí ship, không tự giảm 5%/10%, không tự trừ điểm; chỉ hiển thị chữ quy định.

## 8. Definition of Done (mỗi thay đổi)
- [ ] Khớp `docs/REQUIREMENTS.md`, không vi phạm mục "Cấm".
- [ ] Không hard-code thông tin liên hệ, màu, slogan ngoài nơi quy định.
- [ ] `npm run lint` và `npm run build` pass ở mỗi dự án đã sửa (`fe/`, `be/`).
- [ ] Hiển thị đúng trên mobile và desktop.
- [ ] Ảnh mới đã ghi credit.
- [ ] Điểm chưa xác nhận được đánh dấu `TODO(xac-nhan)` và báo lại trong tin nhắn bàn giao.

## 9. Quy ước giao diện đã chốt (bắt buộc giữ khi thêm/sửa)
- **Chống rớt 1 chữ**: mọi tiêu đề / đoạn văn hiển thị phải bọc `nb()` từ `lib/format.ts` (nối 2 từ cuối bằng NBSP). CSS đã có `text-wrap: balance` (h1–h6) và `pretty` (p, li…) làm lớp dự phòng. Tên sản phẩm trong thẻ dùng `[text-wrap:pretty]`.
- **Không thừa khoảng trống ở màn lớn**: dùng `.container-x` (max 104rem); từ 1920px html font-size tự tăng tới 20px nên mọi kích thước rem giãn theo. Không đặt `max-w` cố định bằng px cho khối chính.
- **Nhịp section** (bảng định mức): dùng `<Section tone fadeFrom divider padding>` trong `components/common/Section.tsx`. Nền luân phiên ivory `#FFFDF9` ↔ cream `#FBF6EE`; câu chuyện/USP dùng `sand`; footer nền vàng cát nhạt `sand-soft` #FAF0DD (khách yêu cầu 09/12: logo màu gốc nâu đất, không dùng logo trắng trên nền nâu), chữ `ink`/`earth-deep`, tiêu đề cột `terracotta-deep`. `fadeFrom` = tone của section phía trên để chuyển nền mượt; `divider` = dải nhánh lúa.
  - Mặc định `.section`: 64px mobile / 104px desktop. Hero 52/88 · Dịp 56/88 · Việt & OCOP 72/112 · Câu chuyện 64/96 · Khối sản phẩm trang chủ (ShowcaseSection, Thực dưỡng, Hàng Việt nổi bật – xếp liền nhau) 48/64 (`PRODUCT_BLOCK_PADDING`) · Footer 48/64.
  - Tiêu đề → nội dung: `SectionHeading` đã có `mb-8 lg:mb-12` (32/48px). Đoạn văn tối đa ~600px (`max-w-[38rem]`).
  - Lưới sản phẩm: `ProductGrid` (2 cột gap 16 mobile → 4 cột gap 24–28 desktop), thẻ bo `--radius-card` 20px, viền 1px `#EFE8DC`.
  - Cỡ chữ: đoạn văn ≥ 16px (thẻ sản phẩm trên mobile tối thiểu 15px), nhãn/ghi chú ≥ 12px.
- **Hero** là slider 6 slide theo đúng 6 nhóm và thứ tự của `data/categories.ts` trong `components/home/Hero.tsx`, nằm ngay dưới header nền trắng, cao `100svh` trừ chiều cao header nhưng tối đa `52rem` để màn hình lớn không bị hero chiếm hết, cỡ chữ theo `vh`. h1 ẩn (sr-only) mang slogan 1. Tự chạy 6,5s/slide, dừng khi hover/focus và có nút dừng (WCAG 2.2.2); `prefers-reduced-motion` thì không tự chạy. Slide không active đặt `inert`. Lớp phủ dùng nâu đất, không dùng đen. Thanh điều khiển chừa chỗ cho nút Zalo/Gọi nổi. Không thêm khối vào hero làm vượt màn hình.
- **Header** (chốt 08/12 theo yêu cầu khách): nền trắng đặc trên **mọi trang**, chữ + logo nâu đất, không trong suốt/không đổi màu khi ở hero. Hero các trang nằm ngay dưới header (không kéo lên dưới header). Cuộn xuống chỉ thêm viền + bóng nhẹ. Phía trên header có thanh thông tin `TopBar` (khách yêu cầu 16/12: SĐT · địa chỉ · giờ mở cửa, nền `earth-deep`, cao 44px, **dính cùng header** khi cuộn – bọc chung trong `div.sticky` ở `app/layout.tsx`). Tổng chiều cao khối dính là biến CSS `--header-h` (`globals.css`: 6.75rem, 7.25rem từ lg); mọi `sticky top-…`, `scroll-mt-…`, chiều cao theo màn hình phải tính theo biến này.
- **Hiệu ứng**: dùng `data-reveal="up|left|right|…"` + `--reveal-delay`; `RevealObserver` tự gắn `.is-revealed`. Phần tử `data-reveal` nằm trong component **client** (vd. `ProductCard` trong `ProductListing`) phải có `suppressHydrationWarning`, vì observer có thể gắn class trước khi khối Suspense đó hydrate. Hero dùng `.hero-in` + `--d`.
- **Nút**: `.btn .btn-primary` (CTA `--color-cta` #B8462A, chữ trắng 5.32:1), `.btn-earth` (giọng thành kính), `.btn-outline`, `.btn-ghost`. Mọi nút/chip/link dạng nút cao ≥ 44px (`min-h-11`). Icon Zalo đổi màu chữ qua biến `--zalo-text` (dùng `var(--color-*)`, không mã hex).
- **Hai giọng**: hoa, trái cây, quà tặng dùng `.lift-soft` (nhấc nhẹ) + `.zoom-soft` (ảnh phóng nhẹ). Mảng cúng lễ / đám giỗ / mâm lễ thêm class `.solemn` (tắt nảy, tắt phóng), nền kem trơn, nâu đất, nút `.btn-earth`, không họa tiết lá. Dịp thờ cúng đánh dấu `solemn: true` trong `data/occasions.ts`; sản phẩm dùng `isSolemnProduct()`.
- **Micro-interactions**: số giỏ hàng nảy `.badge-pop` (key = count), icon nút thêm giỏ `.qty-tick`, chip lọc có dấu ✓ khi chọn, stepper co nhẹ khi nhấn. Tất cả tắt khi `prefers-reduced-motion`. Easing chung `--ease-nature`.
- **Không tag chữ trên ảnh sản phẩm** (khách chốt 09/12, bắt buộc): thẻ sản phẩm, trang chi tiết, mọi khối có ảnh sản phẩm không được đặt nhãn dạng chữ đè lên ảnh (vd. "Nhà làm", "Hàng Việt", "Mẫu", chip chữ). Cần gắn nhãn lên ảnh thì chỉ dùng **tag dạng hình ảnh** (logo trong `public/images/brands`, như `CertBadges logo`); loại chưa có logo thì không hiện trên ảnh (để ở phần chữ dưới ảnh / trang chi tiết).
- **Chứng nhận**: `CertBadges` (components/product/CertBadges.tsx) nền nâu đất đặc, viền trắng, không lấp lánh; sản phẩm minh họa đặt `certSample: true` (khách yêu cầu 09/12 bỏ dòng ghi chú "chứng nhận mẫu minh họa" ở trang chi tiết; chỉ aria-label còn ghi là minh họa – TODO(xac-nhan): thay bằng chứng nhận thật hoặc ẩn logo mẫu trước go-live). Góc ảnh thẻ sản phẩm (lưới `/san-pham`, khối trang chủ) và ảnh trang chi tiết chỉ hiện **logo** chứng nhận (`logo`, ảnh ở `public/images/brands`; loại chưa có logo thì không hiện trên ảnh, code lọc bằng `hasCertLogo`) và **không** hiện nhãn "Mẫu" (`sampleTag={false}`, khách chốt 08/12), aria-label vẫn ghi rõ là minh họa.
- **antd + cacheComponents**: KHÔNG dùng `AntdRegistry` và antd `App`/`message` ở layout (gọi `Math.random()`/`Date.now()` khi render → build lỗi prerender). antd chỉ dùng bên trong `AntdProvider` (`components/providers/AntdProvider.tsx`) cho component render sau hydrate (form đặt hàng). Thông báo dùng `toast()` từ `lib/toast.tsx`.
- **Client hook URL**: component dùng `useSearchParams`/`usePathname` phải nằm trong `<Suspense>` (đã làm cho Header, RevealObserver, ProductListing).
- **Ảnh**: ảnh sản phẩm/nền để ở `public/images/photos/*.webp` (≤ 250KB), ảnh thương hiệu ở `public/images/brand/`. Ưu tiên ảnh có sẵn; chỉ tạo ảnh mới khi thật cần và ghi vào `docs/IMAGE_CREDITS.md`. Dùng `preload` (không dùng `priority` – deprecated ở Next 16) cho ảnh trên màn hình đầu.

## 10. Chính sách bán hàng (REQUIREMENTS mục 14, bắt buộc từ 07/12/2026)
- **Nguồn duy nhất** cho mọi câu chữ về chất lượng, giao hàng, phí ship, thanh toán, đặt cọc, hủy/đổi đơn, đổi trả, hoàn tiền, bảo quản, bảo mật, ưu đãi là REQUIREMENTS mục 14. Không viết điều khoản nào không có trong đó.
- **Đúng nguyên số**: miễn phí giao từ 600.000 ₫ trong 5 km · hỏa tốc nội thành 120–180 phút (mẫu có sẵn) · hàng thiết kế riêng/đơn lớn đặt trước ≥ 1 ngày · hỏa tốc: khách không phản hồi ảnh sau 15 phút thì shop giao · cọc 30–50% cho đơn ≥ 2.000.000 ₫ (lẵng sự kiện, giỏ quà thiết kế, đơn doanh nghiệp) · đổi/dời lịch miễn phí khi báo trước giờ giao ≥ 6 tiếng · khiếu nại hoa: ngay khi nhận, trái cây & thực phẩm: 24 giờ · hoàn 100% giá trị sản phẩm lỗi trong 12 giờ · tích điểm 1% · giảm 5% từ đơn thứ 3 (≥ 3.000.000 ₫) · giảm 10% tháng sinh nhật · hoa giống mẫu 80–90%. Không làm tròn, không phóng đại ("giao 1 giờ", "miễn phí ship toàn TP", "đổi trả 7 ngày"…).
- Các số trên khai báo **một chỗ** trong `config/` (vd. `config/policy.ts`), component đọc từ đó; cấm hard-code trong component. Chính sách đổi → sửa REQUIREMENTS 14 + config trước.
- Thanh toán: chỉ **liệt kê** hình thức (tiền mặt, chuyển khoản, MoMo, ZaloPay, quẹt thẻ tại cửa hàng). Không thu thông tin thanh toán, không hiện số tài khoản, không cổng thanh toán.
- Ưu đãi thành viên, B2B: chỉ hiển thị chữ (trang chính sách), không làm tích điểm/tài khoản/mã giảm giá.
- Cam kết "VietGAP/GlobalGAP, OCOP" trong chính sách là cam kết chung; **không** dùng để bật huy hiệu OCOP hay gắn nhãn chứng nhận cho từng sản phẩm (REQUIREMENTS Q4, Q11).
- Lỗi gõ trong PDF gốc ("OCCOP", "p chỉ tiến hành") sửa khi đưa lên web, không đổi ý (Q10).
- Trang `/chinh-sach-ban-hang` (F10) là nơi đầy đủ; giỏ hàng, form đặt hàng, chi tiết sản phẩm chỉ tóm tắt phần liên quan (F11) và link sang trang này.
- Danh sách chỗ code chưa khớp chính sách: REQUIREMENTS 14.12. Làm xong mục nào thì cập nhật bảng đó.

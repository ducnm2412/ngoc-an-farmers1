import type { SloganKey } from '@/config/site'

/** 6 nhóm sản phẩm (REQUIREMENTS mục 5, chốt lại 09/12/2026) */
export type CategoryId =
  | 'hoa-tuoi'
  | 'trai-cay-tuoi'
  | 'thuc-duong'
  | 'qua-tang'
  | 'nha-ngoc-an'
  | 'dung-cu-trong-cay'

/** Nhóm con (chỉ một số nhóm có). Id duy nhất trên toàn bộ nhóm. */
export type SubcategoryId =
  // Hoa tươi
  | 'hong-mot-bong'
  | 'sen-ba-bong'
  | 'bo-huong-duong'
  // Trái cây tươi
  | 'trong-nuoc'
  | 'nhap-khau'
  // Quà tặng, mâm lễ: loại quà (khách chốt 21/12/2026). Gói theo giá là trường riêng `goi` (config/giftPackages.ts)
  | 'qua-hoa-bo'
  | 'qua-lang-hoa'
  | 'qua-mam-dang-le'
  // Cây xanh – Dụng cụ – Đất trồng
  | 'cay-xanh'
  | 'dat-trong'
  | 'chau'
  | 'dung-cu-trong'
  // Sản phẩm thực dưỡng (gộp nhóm Thực phẩm dinh dưỡng cũ, 09/12)
  | 'tra-ca-phe-ca-cao-sam'
  | 'bot-ngu-coc-hat'
  | 'say-deo-mut'
  | 'hai-san-an-lien'
  | 'san-pham-khac'
  | 'dinh-duong-dac-biet'
  | 'san-pham-sinh-hoc'

export type Subcategory = {
  id: SubcategoryId
  name: string
  /** Nhóm con cha (cùng nhóm, 1 cấp). Lọc theo cha gồm cả con. */
  parent?: SubcategoryId
  /** Gắn nhãn HOT (components/common/HotTag.tsx) – CMS: Nhóm con › "Gắn nhãn HOT trên web" */
  hot?: boolean
}

/** 4 gói quà tặng theo giá (REQUIREMENTS 14.13) – chi tiết ở config/giftPackages.ts */
export type GiftPackageId = 'goi-tieu-chuan' | 'goi-pho-thong' | 'goi-cao-cap' | 'goi-vip'

/** Biểu tượng chứng nhận (nhóm Sản phẩm thực dưỡng). Chỉ gắn khi đã xác nhận thật, hoặc certSample = true. */
export type CertId = 'ocop' | 'vietgap' | 'globalgap' | 'xuat-khau' | 'phat-thai-thap' | 'dac-san-vung-mien'

export type OccasionId =
  | 'sinh-nhat'
  | 'chuc-mung'
  | 'tet'
  | 'cung-le'
  | 'dam-gio'
  | '20-11'
  | '8-3'
  | '14-2'
  | 'tot-nghiep'
  | 'khai-giang'

export type CategoryIconKey =
  | 'flowers'
  | 'fruit'
  | 'nutrition'
  | 'gifts'
  | 'plant'
  | 'homemade'
  | 'garden'

export type Category = {
  id: CategoryId
  name: string
  /** 4 – 6 từ gợi ý */
  hint: string
  slogan: SloganKey
  image: string
  icon: CategoryIconKey
  /** Nhóm con hiển thị trong bộ lọc (bỏ trống = không chia) */
  subs?: Subcategory[]
  /** Ghi chú bán hàng của nhóm: hiện ở /san-pham khi lọc nhóm này và trong phần mô tả trang chi tiết sản phẩm */
  note?: string
  /** Nhãn HOT cạnh tên nhóm (vd. Sản phẩm thực dưỡng – nhận gói quà, khách yêu cầu 21/12/2026) */
  hot?: boolean
}

export type Occasion = {
  id: OccasionId
  label: string
  note: string
  /** Dịp thờ cúng: giao diện tiết chế (nền kem trơn, nâu đất, không nảy) – REQUIREMENTS 9.2 */
  solemn?: boolean
}

export type Origin = 'viet' | 'xuat-khau' | 'nhap-khau'

export type Product = {
  id: string
  slug: string
  name: string
  category: CategoryId
  /** Nhóm con, phải thuộc `subs` của nhóm */
  sub?: SubcategoryId
  /** Nhóm phụ: sản phẩm thuộc thêm nhóm (và nhóm con) khác, vd. cây xanh vừa ở nhóm Cây xanh vừa ở Quà tặng (khách yêu cầu 09/12).
   *  Bộ lọc /san-pham tính cả nhóm phụ; khối trang chủ và "sản phẩm liên quan" chỉ theo nhóm chính `category`. */
  alsoIn?: { category: CategoryId; sub?: SubcategoryId }[]
  occasions: OccasionId[]
  /** VND, số nguyên – GIÁ THAM KHẢO. null = chưa có giá → hiện "Liên hệ báo giá", không cho thêm giỏ */
  price: number | null
  unit: string
  images: string[]
  /** object-position khi nhiều món dùng chung 1 ảnh gốc → mỗi thẻ lấy đúng phần của món đó */
  imageFocus?: string
  /** Mức phóng khi cắt theo imageFocus (mặc định 2.4) */
  imageZoom?: number
  /** Bỏ trống khi chưa rõ xuất xứ (không tự gán "Hàng Việt") */
  origin?: Origin
  /** Chỉ true khi sản phẩm đã đạt OCOP thật (mặc định false) */
  ocopCertified: boolean
  /** Biểu tượng chứng nhận hiện trên ảnh – chỉ với nhóm 'thuc-duong' */
  certs?: CertId[]
  /** Chứng nhận bật chỉ để minh họa (chưa xác nhận thật) → huy hiệu hiện nhãn "Mẫu" */
  certSample?: boolean
  homemade?: boolean
  featured?: boolean
  /** Sản phẩm đặc trưng từ public/signature.json (thuộc nhóm nha-ngoc-an từ 09/12) */
  signature?: boolean
  /** Giỏ/hộp quà ngoài nhóm Quà tặng → có khung nâng cấp quà tặng (hasGiftAddons, CMS) */
  giftBasket?: boolean
  /** 10 – 15 từ, dùng trên thẻ sản phẩm */
  short: string
  description: string
  /** Mô tả nguồn gốc cho trang chi tiết (bỏ trống → ẩn dòng) */
  originNote?: string
  /** Gói quà theo giá – chỉ với sản phẩm thuộc Quà tặng (nhóm chính hoặc alsoIn); CMS tự tính */
  goi?: GiftPackageId
  /** Dành tặng ai (id trong config/giftRecipients.ts) – chỉ có khi CMS đã gắn */
  recipients?: string[]
}

import { formatPrice } from '@/lib/format'
import type { CategoryId, GiftPackageId, Product, SubcategoryId } from '@/types'

export type { GiftPackageId }

/**
 * 4 gói quà tặng (REQUIREMENTS mục 5 + 14.13, khách gửi 11/12/2026).
 * Từ 16/12/2026 gói là trường riêng `goi` của sản phẩm (lọc ?goi=…), không còn là nhóm con của Quà tặng
 * (nhóm con Quà tặng = loại quà). CMS tự tính `goi` theo giá; dữ liệu tĩnh dùng `withGiftPackage`.
 * Phí gói CHỈ hiển thị, không cộng vào tạm tính (14.11).
 * Ngưỡng giá giữ khớp với be/src/lib/shared.ts (GIFT_PACKAGE_TIERS).
 */
export const GIFT_CATEGORY = 'qua-tang'

/** Loại quà thờ cúng: giao diện tiết chế như dịp cúng lễ (.solemn, .btn-earth – REQUIREMENTS 9.2) */
export const GIFT_SOLEMN_SUB: SubcategoryId = 'qua-mam-dang-le'

/** Nhóm Sản phẩm thực dưỡng: nhận gói quà từ mọi món (HOT trên nhóm, 21/12/2026) – giữ khớp be/src/lib/shared.ts GIFT_FOOD_CATEGORY */
export const GIFT_FOOD_CATEGORY: CategoryId = 'thuc-duong'

/** Sản phẩm làm quà được (gói theo giá, nâng cấp quà): Quà tặng (nhóm chính hoặc nhóm phụ alsoIn) hoặc nhóm Thực dưỡng */
export const isGiftProduct = (p: Pick<Product, 'category' | 'alsoIn'>) =>
  p.category === GIFT_CATEGORY || p.category === GIFT_FOOD_CATEGORY || !!p.alsoIn?.some((m) => m.category === GIFT_CATEGORY)

/** Khoảng giá trị đơn: từ `from` (gồm) đến dưới `to` (không gồm); không có `to` = trở lên */
export type PriceBand = { from: number; to?: number }

export type GiftPackage = PriceBand & {
  id: GiftPackageId
  name: string
  /** Quy cách giỏ/hộp */
  container: string
  materials: string[]
  /** Loại quà phù hợp */
  fits: string
  /** Phí gói theo giá trị đơn (1 dòng = 1 mức) */
  fees: (PriceBand & { price: number })[]
}

/** Size chung của cả 4 gói */
export const GIFT_PACKAGE_SIZE = 'size dưới 35 cm'

export const GIFT_PACKAGES: GiftPackage[] = [
  {
    id: 'goi-tieu-chuan',
    name: 'Gói tiêu chuẩn',
    from: 0,
    to: 500_000,
    container: 'Túi mica, giỏ tre',
    materials: [
      'Giấy rơm trang trí lót đáy',
      'Ruy băng lụa trơn satin bản 1 cm thắt nơ',
      'Tặng kèm thiệp chúc mừng thiết kế Ngọc An',
    ],
    fits: 'Quà tặng nhanh, trái cây lẻ, sản phẩm thực dưỡng, cây xanh để bàn',
    fees: [{ from: 0, to: 500_000, price: 90_000 }],
  },
  {
    id: 'goi-pho-thong',
    name: 'Gói phổ thông',
    from: 500_000,
    to: 1_200_000,
    container: 'Hộp, giỏ tre',
    materials: ['Giấy rơm trang trí + giấy bóng mờ', 'Nơ ngọc trai, hoa, nơ bản 1 cm – 2 cm', 'Màng co bảo vệ', 'Thiệp phong cách'],
    fits: 'Quà sinh nhật, thăm hỏi, tri ân',
    fees: [
      { from: 500_000, to: 1_000_000, price: 130_000 },
      { from: 1_000_000, to: 1_200_000, price: 150_000 },
    ],
  },
  {
    id: 'goi-cao-cap',
    name: 'Gói cao cấp',
    from: 1_200_000,
    to: 2_500_000,
    container: 'Giỏ tre/hộp có trang trí, chống thấm',
    materials: [
      'Phụ kiện chuyên dụng cố định hoa, quà chống xô lệch',
      'Màng co nhiệt trong suốt bảo vệ vệ sinh & độ tươi',
      'Nơ vải lụa lớn kết hợp ruy băng lụa',
      'Banner chúc mừng + thiệp gấp đôi chữ nhật',
    ],
    fits: 'Giỏ trái cây, hoa quả kết hợp, thực phẩm thực dưỡng',
    fees: [
      { from: 1_200_000, to: 2_000_000, price: 240_000 },
      { from: 2_000_000, to: 2_500_000, price: 260_000 },
    ],
  },
  {
    id: 'goi-vip',
    name: 'Gói VIP',
    from: 2_500_000,
    container: 'Hộp mica trong suốt / giỏ tre, nhựa có trang trí, chống thấm',
    materials: [
      'Giấy rơm trang trí, dụng cụ cố định sản phẩm, màng co/màng bọc hoa',
      'Nơ thiết kế',
      'Banner chúc mừng in riêng theo thương hiệu',
      'Thiệp gấp đôi',
    ],
    fits: 'Quà Tết, khai trương, sự kiện hội nghị VIP',
    fees: [{ from: 2_500_000, price: 280_000 }],
  },
]

/** Gói theo giá; chưa có giá → không tự xếp */
export const giftPackageFor = (price: number | null | undefined): GiftPackageId | undefined =>
  price == null ? undefined : GIFT_PACKAGES.find((g) => price >= g.from && (g.to === undefined || price < g.to))?.id

export const giftPackageById = (id: string | null | undefined) => GIFT_PACKAGES.find((g) => g.id === id)

export const isGiftPackageId = (v: string | null | undefined): v is GiftPackageId => !!giftPackageById(v)

/** Dữ liệu tĩnh: gắn `goi` theo giá cho sản phẩm thuộc Quà tặng (nhóm chính hoặc nhóm phụ). Món chưa có giá giữ nguyên. */
export function withGiftPackage(p: Product): Product {
  const goi = isGiftProduct(p) ? giftPackageFor(p.price) : undefined
  return goi ? { ...p, goi } : p
}

/**
 * Ưu đãi quà tặng (REQUIREMENTS 14.15, khách gửi 12/12/2026) – hiện ở trang chi tiết sản phẩm Quà tặng.
 * CHỈ hiển thị chữ: web không tự trừ 90.000 ₫ hay chiết khấu vào tạm tính (AGENTS §7).
 */
export const GIFT_FREE_PACKAGE_MIN_ORDER = 1_500_000
export const GIFT_FREE_PACKAGE_VALUE = 90_000
export const GIFT_BULK_MIN_BASKETS = 10

export const GIFT_PERKS = [
  {
    title: 'Ưu đãi miễn phí gói quà',
    text: `Tặng miễn phí Gói 01 (trị giá ${formatPrice(GIFT_FREE_PACKAGE_VALUE)}) hoặc giảm trực tiếp ${formatPrice(GIFT_FREE_PACKAGE_VALUE)} khi nâng cấp lên Gói 02–04 cho đơn hàng trái cây, hoa tươi có giá trị từ ${formatPrice(GIFT_FREE_PACKAGE_MIN_ORDER)} trở lên.`,
  },
  {
    title: 'Chiết khấu khách hàng',
    text: `Chiết khấu ưu đãi theo số lượng từ ${GIFT_BULK_MIN_BASKETS} giỏ trở lên; hỗ trợ thiết kế banner/thiệp in logo riêng, xuất hóa đơn VAT đầy đủ và giao hàng theo danh sách.`,
  },
]

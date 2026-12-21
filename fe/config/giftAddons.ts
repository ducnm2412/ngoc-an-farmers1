import type { Product } from '@/types'
import { GIFT_CATEGORY } from './giftPackages'

/**
 * Nâng cấp quà tặng khách chọn thêm ở trang chi tiết (REQUIREMENTS 14.14, khách gửi 12/12/2026).
 * Giữ khớp be/src/lib/shared.ts (GIFT_ADDONS) – CMS tự tính lại phụ thu khi nhận đơn.
 * Phụ thu tính theo 1 sản phẩm (1 giỏ/hộp) và cộng vào tạm tính. price null = theo thời giá, báo giá sau.
 */
export type GiftAddonId =
  | 'gio-lon'
  | 'no-nghe-thuat'
  | 'trang-tri-them'
  | 'den-led'
  | 'gio-may'
  | 'thu-tot-nghiep'
  | 'trang-tri-tet'
  | 'phu-kien-khac'

export type GiftAddon = {
  id: GiftAddonId
  name: string
  detail: string
  price: number | null
  /** Giá khi đã chọn "Giỏ/hộp size lớn" (giỏ mây/cói size từ 35 cm) */
  priceLarge?: number
  /** Chọn số lượng (thú bông, tính theo con) */
  maxQty?: number
  perUnit?: string
}

export const GIFT_ADDONS: GiftAddon[] = [
  { id: 'gio-lon', name: 'Giỏ/hộp size lớn', detail: 'Đổi giỏ/hộp size từ 35 cm đến dưới 45 cm', price: 35_000 },
  { id: 'no-nghe-thuat', name: 'Nơ nghệ thuật cỡ lớn', detail: 'Nơ tạo form cao cấp thay thế nơ rút tiêu chuẩn', price: 55_000 },
  { id: 'trang-tri-them', name: 'Phụ kiện trang trí khác', detail: 'Trang trí đỉnh giỏ/hông giỏ bên ngoài màng co', price: 35_000 },
  { id: 'den-led', name: 'Dây đèn LED trang trí', detail: 'Đèn LED ánh vàng dài 1 m quấn viền, tăng hiệu ứng sang trọng buổi tối', price: 60_000 },
  {
    id: 'gio-may',
    name: 'Giỏ mây, cói',
    detail: 'Giỏ mây/cói/xơ dừa… thay chất liệu tre/hộp giấy/nhựa. Size dưới 35 cm: 40.000 ₫ · size từ 35 cm: 60.000 ₫',
    price: 40_000,
    priceLarge: 60_000,
  },
  { id: 'thu-tot-nghiep', name: 'Gấu/thỏ/chó tốt nghiệp', detail: 'Thú bông tốt nghiệp kèm giỏ quà', price: 120_000, maxQty: 5, perUnit: 'con' },
  { id: 'trang-tri-tet', name: 'Trang trí Tết', detail: 'Tag, banner…', price: 20_000 },
  { id: 'phu-kien-khac', name: 'Phụ kiện khác', detail: 'Theo yêu cầu – Ngọc An báo giá theo thời giá khi xác nhận đơn', price: null },
]

export type GiftAddonPick = { id: GiftAddonId; qty: number }

const byId = new Map(GIFT_ADDONS.map((a) => [a.id, a]))
export const giftAddonById = (id: GiftAddonId) => byId.get(id)

/**
 * Có khung nâng cấp: hàng Quà tặng (nhóm chính hoặc nhóm phụ) hoặc món bật cờ `giftBasket` (giỏ/hộp quà ở nhóm khác).
 * Món thực dưỡng lẻ chỉ có gói theo giá, không có nâng cấp (khách chốt 21/12/2026). Giữ khớp be/src/lib/shared.ts.
 */
export const hasGiftAddons = (p: Pick<Product, 'category' | 'alsoIn' | 'giftBasket'>) =>
  p.category === GIFT_CATEGORY || !!p.giftBasket || !!p.alsoIn?.some((m) => m.category === GIFT_CATEGORY)

/** Đơn giá 1 hạng mục theo các lựa chọn hiện tại (null = báo giá sau) */
export function giftAddonUnitPrice(a: GiftAddon, picks: readonly GiftAddonPick[]) {
  if (a.price === null) return null
  return a.priceLarge && picks.some((p) => p.id === 'gio-lon') ? a.priceLarge : a.price
}

/** Lọc lựa chọn hợp lệ, sắp theo thứ tự bảng (khóa giỏ hàng ổn định) */
export function normalizeGiftAddons(picks: readonly { id: string; qty?: number }[] | undefined): GiftAddonPick[] {
  if (!picks?.length) return []
  return GIFT_ADDONS.flatMap((a) => {
    const p = picks.find((x) => x.id === a.id)
    if (!p) return []
    return [{ id: a.id, qty: a.maxQty ? Math.min(a.maxQty, Math.max(1, Math.round(p.qty ?? 1))) : 1 }]
  })
}

/** Tổng phụ thu cho 1 sản phẩm (không gồm hạng mục báo giá sau) */
export const giftAddonsTotal = (picks: readonly GiftAddonPick[]) =>
  picks.reduce((s, p) => {
    const a = byId.get(p.id)
    return s + (a ? (giftAddonUnitPrice(a, picks) ?? 0) * p.qty : 0)
  }, 0)

/** Nhãn ngắn: "Nơ nghệ thuật cỡ lớn", "Gấu/thỏ/chó tốt nghiệp ×2" */
export const giftAddonLabel = (p: GiftAddonPick) => `${byId.get(p.id)?.name ?? p.id}${p.qty > 1 ? ` ×${p.qty}` : ''}`

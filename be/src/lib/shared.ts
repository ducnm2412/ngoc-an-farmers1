/**
 * Quy tắc dùng chung với fe – giữ khớp với:
 * - fe/lib/format.ts (VN_PHONE_RE, ADDRESS_MIN, ADDRESS_SHORT_MSG)
 * - fe/lib/delivery.ts (DELIVERY_SLOTS, slotLabel)
 * - fe/components/cart/CheckoutForm.tsx (LEAD_HOURS = 2 → khung giờ bắt đầu ≥ 120 phút sau lúc đặt, AGENTS §7)
 */
export const VN_PHONE_RE = /^(0|\+84)(3|5|7|8|9)\d{8}$/

/** Địa chỉ giao tối thiểu (QA 13/12: địa chỉ "a" vẫn đặt được) */
export const ADDRESS_MIN = 10
export const ADDRESS_SHORT_MSG = 'Địa chỉ quá ngắn – ghi rõ số nhà, đường, phường/xã'

export const DELIVERY_SLOTS = [8, 10, 12, 14, 16, 18] as const
export const LEAD_MINUTES = 120
/** fe chỉ cho chọn ngày giao trong 60 ngày tới */
export const MAX_DAYS_AHEAD = 60

export const TIME_ZONE = 'Asia/Ho_Chi_Minh'

/** 8 → "08:00 – 10:00" */
export const slotLabel = (h: number) =>
  `${String(h).padStart(2, '0')}:00 – ${String(h + 2).padStart(2, '0')}:00`

/** Việt Nam không có giờ mùa hè: UTC+7 cố định */
const VN_OFFSET_MS = 7 * 60 * 60 * 1000

/** "YYYY-MM-DD" của một thời điểm theo giờ Việt Nam */
export const vnDateKey = (d: Date) => new Date(d.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10)

/** Thời điểm (UTC) của giờ `h`:00 ngày `dateKey` theo giờ Việt Nam */
export const vnDateTime = (dateKey: string, h = 0) =>
  new Date(Date.parse(`${dateKey}T00:00:00Z`) - VN_OFFSET_MS + h * 60 * 60 * 1000)

/** dd/mm/yyyy theo giờ Việt Nam (AGENTS §6) */
export const formatDateVN = (d: Date | string) => {
  const [y, m, day] = vnDateKey(new Date(d)).split('-')
  return `${day}/${m}/${y}`
}

export const formatPrice = (value: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)

/** Kiểm tra ngày + khung giờ giao. Trả về chuỗi lỗi tiếng Việt, hoặc null nếu hợp lệ. */
export const checkDeliveryTime = (dateKey: string, slot: number, now = new Date()): string | null => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return 'Ngày giao không hợp lệ'
  if (!DELIVERY_SLOTS.includes(slot as (typeof DELIVERY_SLOTS)[number])) return 'Khung giờ giao không hợp lệ'
  const start = vnDateTime(dateKey, slot)
  if (start.getTime() - now.getTime() < LEAD_MINUTES * 60 * 1000)
    return 'Khung giờ giao phải bắt đầu sau thời điểm đặt ít nhất 120 phút'
  if (vnDateTime(dateKey).getTime() > vnDateTime(vnDateKey(now)).getTime() + MAX_DAYS_AHEAD * 86_400_000)
    return `Chỉ nhận đơn giao trong ${MAX_DAYS_AHEAD} ngày tới`
  return null
}

/** Bỏ dấu tiếng Việt, kebab-case (slug route – AGENTS §6) */
export const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** Id của giá trị relationship (có thể là id hoặc document đã populate) */
export const relId = (v: unknown): string | undefined => {
  if (!v) return undefined
  if (typeof v === 'string' || typeof v === 'number') return String(v)
  if (typeof v === 'object' && 'id' in v) return String((v as { id: string | number }).id)
  return undefined
}

/**
 * Nhóm Quà tặng (REQUIREMENTS mục 5 + 14.13). Ba trục độc lập:
 * - Loại quà = nhóm con của qua-tang (GIFT_TYPES);
 * - Gói = trường `goi` của sản phẩm, tự tính theo giá (GIFT_PACKAGE_TIERS) để web báo phí gói quà;
 * - Dành tặng = trường `recipients` (GIFT_RECIPIENTS).
 * Gói giữ khớp fe/config/giftPackages.ts. Khoảng: từ `from` (gồm) đến dưới mức kế tiếp.
 */
export const GIFT_CATEGORY = 'qua-tang'
export const GIFT_PACKAGE_TIERS = [
  { slug: 'goi-tieu-chuan', name: 'Gói tiêu chuẩn', from: 0 },
  { slug: 'goi-pho-thong', name: 'Gói phổ thông', from: 500_000 },
  { slug: 'goi-cao-cap', name: 'Gói cao cấp', from: 1_200_000 },
  { slug: 'goi-vip', name: 'Gói VIP', from: 2_500_000 },
] as const
export type GiftPackageSlug = (typeof GIFT_PACKAGE_TIERS)[number]['slug']

/** Gói theo giá; chưa có giá → undefined */
export const giftPackageFor = (price: number | null | undefined): GiftPackageSlug | undefined => {
  if (price == null) return undefined
  let slug: GiftPackageSlug | undefined
  for (const t of GIFT_PACKAGE_TIERS) if (price >= t.from) slug = t.slug
  return slug
}

export const giftPackageName = (slug: string | undefined) => GIFT_PACKAGE_TIERS.find((t) => t.slug === slug)?.name

/**
 * Nhóm Sản phẩm thực dưỡng: khách nhận gói quà từ mọi món trong nhóm (nhãn HOT trên nhóm). Từ 21/12/2026 các món này
 * KHÔNG còn nằm trong Quà tặng nhưng vẫn có gói theo giá (`goi`); nâng cấp quà tặng chỉ khi là giỏ/hộp quà (hasGiftAddons).
 */
export const GIFT_FOOD_CATEGORY = 'thuc-duong'

/** Sản phẩm làm quà được (gói theo giá, ưu đãi quà tặng): Quà tặng (nhóm chính hoặc nhóm phụ alsoIn) hoặc nhóm Thực dưỡng */
export const isGiftProduct = (p: { category: string; alsoIn?: readonly { category: string }[] | null }) =>
  p.category === GIFT_CATEGORY || p.category === GIFT_FOOD_CATEGORY || (p.alsoIn ?? []).some((m) => m.category === GIFT_CATEGORY)

/**
 * Có khung "Nâng cấp quà tặng" (14.14): chỉ hàng Quà tặng (nhóm chính hoặc nhóm phụ) hoặc món bật cờ `giftBasket`
 * (giỏ/hộp quà nằm ở nhóm khác, vd. giỏ quà Tết thực dưỡng). Món thực dưỡng lẻ chỉ có gói theo giá (khách chốt 21/12/2026).
 * Giữ khớp fe/config/giftAddons.ts.
 */
export const hasGiftAddons = (p: { category: string; alsoIn?: readonly { category: string }[] | null; giftBasket?: boolean | null }) =>
  p.category === GIFT_CATEGORY || !!p.giftBasket || (p.alsoIn ?? []).some((m) => m.category === GIFT_CATEGORY)

/**
 * Loại quà = nhóm con của "Quà tặng, mâm lễ" (khách chốt 21/12/2026, REQUIREMENTS mục 5): đúng 3 nhóm con, thứ tự này
 * (bỏ Gói quà thực dưỡng 21/12: nhãn HOT chuyển lên nhóm Sản phẩm thực dưỡng).
 * Mâm lễ giữ slug cũ qua-mam-dang-le (link cũ vẫn chạy). Dùng cho seed + migrate:loai-qua / migrate:danh-muc-2112.
 */
export const GIFT_TYPES = [
  { slug: 'qua-hoa-bo', name: 'Hoa bó', order: 1, hot: false },
  { slug: 'qua-lang-hoa', name: 'Lẵng hoa', order: 2, hot: false },
  { slug: 'qua-mam-dang-le', name: 'Mâm lễ', order: 3, hot: false },
] as const satisfies readonly { slug: string; name: string; order: number; parent?: string; hot?: boolean }[]
export type GiftTypeSlug = (typeof GIFT_TYPES)[number]['slug']

/** Dành tặng ai. Giữ khớp fe/config/giftRecipients.ts (cùng id, cùng nhãn). */
export const GIFT_RECIPIENTS = [
  { id: 'ban-be', label: 'Bạn bè' },
  { id: 'nguoi-than', label: 'Người thân' },
  { id: 'thay-co', label: 'Thầy cô' },
  { id: 'ba-me', label: 'Ba mẹ' },
  { id: 'doi-tac', label: 'Đối tác / doanh nghiệp' },
] as const
export type GiftRecipientId = (typeof GIFT_RECIPIENTS)[number]['id']
export const GIFT_RECIPIENT_IDS = GIFT_RECIPIENTS.map((r) => r.id) as [GiftRecipientId, ...GiftRecipientId[]]

/**
 * Nâng cấp quà tặng khách chọn thêm (REQUIREMENTS 14.14, khách gửi 12/12/2026). Giữ khớp fe/config/giftAddons.ts.
 * Phụ thu tính theo 1 sản phẩm (1 giỏ/hộp). price null = theo thời giá, Ngọc An báo giá sau (không cộng tạm tính).
 * priceLarge: giá khi đã chọn "Giỏ/hộp size lớn" (giỏ mây/cói size từ 35 cm). maxQty > 1: chọn số lượng (thú bông).
 */
export const GIFT_ADDONS = [
  { id: 'gio-lon', name: 'Giỏ/hộp size lớn', price: 35_000 },
  { id: 'no-nghe-thuat', name: 'Nơ nghệ thuật cỡ lớn', price: 55_000 },
  { id: 'trang-tri-them', name: 'Phụ kiện trang trí khác', price: 35_000 },
  { id: 'den-led', name: 'Dây đèn LED trang trí', price: 60_000 },
  { id: 'gio-may', name: 'Giỏ mây, cói', price: 40_000, priceLarge: 60_000 },
  { id: 'thu-tot-nghiep', name: 'Gấu/thỏ/chó tốt nghiệp', price: 120_000, maxQty: 5 },
  { id: 'trang-tri-tet', name: 'Trang trí Tết', price: 20_000 },
  { id: 'phu-kien-khac', name: 'Phụ kiện khác (theo thời giá)', price: null },
] as const satisfies readonly { id: string; name: string; price: number | null; priceLarge?: number; maxQty?: number }[]

export type GiftAddonId = (typeof GIFT_ADDONS)[number]['id']
export type GiftAddonPick = { id: GiftAddonId; qty: number }
export type PricedGiftAddon = { id: GiftAddonId; name: string; qty: number; unitPrice: number | null; total: number }

/** Phụ thu từng hạng mục cho 1 sản phẩm (giá null = báo giá sau → total 0) */
export function priceGiftAddons(picks: readonly GiftAddonPick[]): PricedGiftAddon[] {
  const large = picks.some((p) => p.id === 'gio-lon')
  return GIFT_ADDONS.flatMap((a) => {
    const pick = picks.find((p) => p.id === a.id)
    if (!pick) return []
    const qty = 'maxQty' in a ? Math.min(a.maxQty, Math.max(1, pick.qty)) : 1
    const unitPrice = a.price === null ? null : large && 'priceLarge' in a ? a.priceLarge : a.price
    return [{ id: a.id, name: a.name, qty, unitPrice, total: (unitPrice ?? 0) * qty }]
  })
}

/** "Nơ nghệ thuật cỡ lớn +55.000 ₫" · "Gấu/thỏ/chó tốt nghiệp ×2 +240.000 ₫" · "… – báo giá sau" (1 sản phẩm) */
export const giftAddonLabel = (a: PricedGiftAddon) =>
  `${a.name}${a.qty > 1 ? ` ×${a.qty}` : ''} ${a.unitPrice === null ? '– báo giá sau' : `+${formatPrice(a.total)}`}`

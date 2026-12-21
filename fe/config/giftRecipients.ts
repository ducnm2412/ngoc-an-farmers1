/**
 * "Dành tặng" – người nhận quà (lọc ?tang=… ở nhóm Quà tặng, khách yêu cầu 16/12/2026).
 * Danh sách cố định, giữ khớp be/src/lib/shared.ts (GIFT_RECIPIENTS). CMS gắn cho từng sản phẩm (`recipients`).
 */
export const GIFT_RECIPIENTS = [
  { id: 'ban-be', name: 'Bạn bè' },
  { id: 'nguoi-than', name: 'Người thân' },
  { id: 'thay-co', name: 'Thầy cô' },
  { id: 'ba-me', name: 'Ba mẹ' },
  { id: 'doi-tac', name: 'Đối tác / doanh nghiệp' },
] as const

/** Nhóm con Quà tặng hiện các mục người nhận ngay bên dưới (sidebar /san-pham) – Lẵng hoa từ 21/12/2026 (giỏ/tháp hoa trái cây) */
export const GIFT_RECIPIENT_SUB = 'qua-lang-hoa'

export type GiftRecipientId = (typeof GIFT_RECIPIENTS)[number]['id']

export const giftRecipientById = (id: string | null | undefined) => GIFT_RECIPIENTS.find((r) => r.id === id)

export const isGiftRecipientId = (v: string | null | undefined): v is GiftRecipientId => !!giftRecipientById(v)


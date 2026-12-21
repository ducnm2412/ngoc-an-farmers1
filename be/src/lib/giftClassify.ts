import { GIFT_RECIPIENTS, type GiftRecipientId, type GiftTypeSlug } from './shared'

/**
 * Gợi ý loại quà (nhóm con của Quà tặng) và người nhận cho sản phẩm Quà tặng theo tên + dịp.
 * Dùng chung cho migrate:loai-qua và lần chuyển seed/data.json. Quản trị sửa lại được trong form sản phẩm.
 */

type GiftLike = { name: string; occasions?: readonly string[] | null }

/** Chữ thường, dạng NFC (tên nhập từ nhiều nguồn có thể ở dạng dấu tách rời) */
const norm = (s: string) => s.normalize('NFC').toLowerCase()

/** Từ đứng riêng (không dính chữ cái khác): "hoa" khớp "giỏ hoa", không khớp "khoai" */
const word = (w: string) => `(?<!\\p{L})${w}(?!\\p{L})`
const re = (...parts: string[]) => new RegExp(parts.join('|'), 'u')

const SOLEMN_OCCASIONS = new Set(['cung-le', 'dam-gio'])
const NUTRITION_RE = re('nông sản', word('mứt'), word('sấy'), 'mật ong', word('trà'), word('hạt'), word('yến'), word('sâm'), 'thực dưỡng', 'đặc sản')
const FLOWER_FRUIT_RE = re('trái cây', word('hoa'))
const BOUQUET_RE = re(word('bó'))

export type GiftTypeMatch = { sub: GiftTypeSlug; rule: string }

export function classifyGiftType(p: GiftLike): GiftTypeMatch {
  const name = norm(p.name)
  const occ = p.occasions ?? []
  if (name.includes('mâm')) return { sub: 'qua-mam-dang-le', rule: 'tên có "mâm"' }
  if (occ.length && occ.every((o) => SOLEMN_OCCASIONS.has(o))) return { sub: 'qua-mam-dang-le', rule: 'chỉ dịp cúng lễ/đám giỗ' }
  if (NUTRITION_RE.test(name) && !FLOWER_FRUIT_RE.test(name)) return { sub: 'qua-thuc-duong', rule: 'tên thực dưỡng' }
  if (BOUQUET_RE.test(name)) return { sub: 'qua-hoa-bo', rule: 'tên có "bó"' }
  // Giỏ, tháp, lẵng, hộp hoa / trái cây cắm hoa (21/12/2026)
  return { sub: 'qua-lang-hoa', rule: 'mặc định' }
}

const RULES: { id: GiftRecipientId; occasions: string[]; name?: RegExp }[] = [
  { id: 'thay-co', occasions: ['20-11'], name: re('thầy', 'cô giáo', 'tri ân') },
  { id: 'ba-me', occasions: [], name: re(word('bố'), word('mẹ'), 'ba mẹ', 'ông bà', 'phụ huynh') },
  { id: 'nguoi-than', occasions: ['8-3', '14-2', 'sinh-nhat'], name: re(word('vợ'), word('chồng'), 'người yêu', 'người thân', 'gia đình') },
  { id: 'doi-tac', occasions: ['chuc-mung'], name: re('đối tác', 'khai trương', 'doanh nghiệp', word('sếp'), 'công ty', 'hội nghị') },
  { id: 'ban-be', occasions: ['sinh-nhat', 'tot-nghiep'], name: re(word('bạn')) },
]

/** Người nhận gợi ý, theo thứ tự GIFT_RECIPIENTS. Mâm lễ: không gợi ý. */
export function suggestRecipients(p: GiftLike, sub: string = classifyGiftType(p).sub): GiftRecipientId[] {
  if (sub === 'qua-mam-dang-le') return []
  const name = norm(p.name)
  const occ = new Set(p.occasions ?? [])
  const hit = new Set(RULES.filter((r) => r.occasions.some((o) => occ.has(o)) || r.name?.test(name)).map((r) => r.id))
  return GIFT_RECIPIENTS.map((r) => r.id).filter((id) => hit.has(id))
}

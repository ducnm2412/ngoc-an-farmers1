/**
 * Khách chốt 21/12/2026 (lần 2, REQUIREMENTS mục 5 + 13): "Quà tặng, mâm lễ" chỉ còn Hoa bó · Lẵng hoa · Mâm lễ;
 * nhãn HOT chuyển lên nhóm "Sản phẩm thực dưỡng" (khách nhận gói quà từ mọi món thực dưỡng).
 * Chạy thử (mặc định):  npm run migrate:hot-thuc-duong
 * Ghi thật:             npm run migrate:hot-thuc-duong -- --apply
 *  1. Nhóm thuc-duong: hot = true; nhóm khác bỏ hot. Gợi ý nhóm Quà tặng: "Hoa bó, lẵng hoa, mâm lễ".
 *  2. migrateGiftTypes: 3 nhóm con loại quà, gỡ nhóm phụ Quà tặng khỏi món thực dưỡng (vẫn giữ gói theo giá),
 *     xóa nhóm con Gói quà thực dưỡng (qua-thuc-duong).
 */
import { collections, closeDb } from '@/lib/db'
import { GIFT_CATEGORY, GIFT_FOOD_CATEGORY } from '@/lib/shared'
import { migrateGiftTypes } from './giftTypes'

const apply = process.argv.slice(2).includes('--apply')
const log = (m: string) => console.info(`[hot-thuc-duong] ${m}`)

try {
  if (!apply) log('Chạy thử: không ghi gì vào CSDL. Thêm --apply để ghi thật.')
  const { categories } = await collections()
  const now = new Date()
  const cur = await categories.find({}, { projection: { slug: 1, hot: 1 } }).toArray()
  for (const c of cur) {
    const want = c.slug === GIFT_FOOD_CATEGORY
    if (!!c.hot === want) continue
    log(`Nhóm ${c.slug}: HOT ${want ? 'bật' : 'tắt'}`)
    if (apply) await categories.updateOne({ slug: c.slug }, want ? { $set: { hot: true, updatedAt: now } } : { $unset: { hot: '' }, $set: { updatedAt: now } })
  }
  // Gợi ý ngắn nhóm Quà tặng: bỏ "Gói quà thực dưỡng"
  const HINT = 'Hoa bó, lẵng hoa, mâm lễ'
  const gift = await categories.findOne({ slug: GIFT_CATEGORY })
  if (gift && gift.hint !== HINT) {
    log(`Nhóm ${GIFT_CATEGORY}: gợi ý → "${HINT}"`)
    if (apply) await categories.updateOne({ slug: GIFT_CATEGORY }, { $set: { hint: HINT, updatedAt: now } })
  }
  const r = await migrateGiftTypes({ apply, log })
  const bySub = new Map<string, number>()
  for (const row of r.rows) bySub.set(row.newSub || '(không thuộc Quà tặng)', (bySub.get(row.newSub || '(không thuộc Quà tặng)') ?? 0) + 1)
  log(`Theo nhóm con Quà tặng: ${[...bySub].map(([k, n]) => `${k}: ${n}`).join(' · ')}`)
  log(`Thực dưỡng có gói theo giá: ${r.rows.filter((x) => x.goi && !x.newSub).length} món`)
  log(apply ? 'Xong.' : 'Chạy thử xong – chưa ghi gì.')
} catch (err) {
  console.error('[hot-thuc-duong] Lỗi:', err)
  process.exitCode = 1
} finally {
  await closeDb()
}

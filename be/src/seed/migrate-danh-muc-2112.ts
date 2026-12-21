/**
 * Chỉnh danh mục theo khách chốt 21/12/2026 (REQUIREMENTS mục 5 + mục 13), sửa thẳng trên CSDL.
 * Chạy thử (mặc định, không ghi gì):  npm run migrate:danh-muc-2112
 * Ghi thật:                           npm run migrate:danh-muc-2112 -- --apply
 * Đọc be/.env (DATABASE_URL). Chạy lại nhiều lần vẫn an toàn.
 *  1. Hoa tươi: XÓA mọi sản phẩm nhóm hoa-tuoi (món mẫu chưa có ảnh; sau này bán theo bó chưa gói), ghi chú nhóm "Sắp có".
 *  2. Trái cây tươi: bán theo kg – đơn vị khác kg đổi thành kg, giữ nguyên số tiền (TODO(xac-nhan): giá theo kg).
 *  3. Nhóm 4 đổi tên "Quà tặng, mâm lễ"; loại quà = 4 nhóm con GIFT_TYPES (Gói quà thực dưỡng HOT · Hoa bó · Lẵng hoa · Mâm lễ),
 *     thực dưỡng vào Gói quà thực dưỡng, cây xanh ra khỏi Quà tặng, xóa nhóm con cũ – giftTypes.ts (migrateGiftTypes).
 *  Sản phẩm nhà Ngọc An, nhóm 6, thứ tự sản phẩm thực dưỡng: không đổi.
 */
import { collections, closeDb } from '@/lib/db'
import { revalidateFe } from '@/lib/revalidate'
import { GIFT_CATEGORY } from '@/lib/shared'
import { migrateGiftTypes } from './giftTypes'

const apply = process.argv.slice(2).includes('--apply')
const log = (m: string) => console.info(`[danh-muc-2112] ${m}`)

const CATEGORY_SET: Record<string, { name?: string; hint?: string; note?: string }> = {
  'hoa-tuoi': { hint: 'Hoa tươi bán theo bó chưa gói – sắp có', note: 'Sắp có: Ngọc An sẽ bán hoa tươi theo bó chưa gói' },
  'trai-cay-tuoi': { note: 'Trái cây tươi bán theo kg' },
  [GIFT_CATEGORY]: { name: 'Quà tặng, mâm lễ', hint: 'Gói quà thực dưỡng, hoa bó, lẵng hoa, mâm lễ' },
}

try {
  if (!apply) log('Chạy thử: không ghi gì vào CSDL. Thêm --apply để ghi thật.')
  const { categories, products } = await collections()
  const now = new Date()

  // Nhóm: tên, gợi ý, ghi chú
  for (const [slug, set] of Object.entries(CATEGORY_SET)) {
    const cur = await categories.findOne({ slug })
    if (!cur) throw new Error(`Không thấy nhóm ${slug}`)
    const diff = Object.entries(set).filter(([k, v]) => cur[k as keyof typeof cur] !== v)
    if (!diff.length) continue
    log(`Nhóm ${slug}: ${diff.map(([k, v]) => `${k} → "${v}"`).join(', ')}`)
    if (apply) await categories.updateOne({ slug }, { $set: { ...set, updatedAt: now } })
  }

  // 1. Hoa tươi: xóa sản phẩm
  const flowers = await products.find({ category: 'hoa-tuoi' }, { projection: { slug: 1, name: 1 } }).toArray()
  log(`Hoa tươi: xóa ${flowers.length} sản phẩm${flowers.length ? ` (${flowers.map((p) => p.name).join('; ')})` : ''}`)
  if (apply && flowers.length) await products.deleteMany({ category: 'hoa-tuoi' })

  // 2. Trái cây tươi: đơn vị kg
  const notKg = await products.find({ category: 'trai-cay-tuoi', unit: { $ne: 'kg' } }, { projection: { name: 1, unit: 1, price: 1 } }).toArray()
  log(`Trái cây: đổi đơn vị sang kg ${notKg.length} món${notKg.length ? ` (${notKg.map((p) => `${p.name}: ${p.unit} → kg, giữ ${p.price}`).join('; ')})` : ''}`)
  if (apply && notKg.length) await products.updateMany({ category: 'trai-cay-tuoi', unit: { $ne: 'kg' } }, { $set: { unit: 'kg', updatedAt: now } })

  // 3. Quà tặng, mâm lễ: loại quà mới (thực dưỡng vào Gói quà thực dưỡng, cây xanh ra, nhóm con cũ bị xóa)
  const r = await migrateGiftTypes({ apply, log })
  const bySub = new Map<string, number>()
  for (const row of r.rows) bySub.set(row.newSub || '(không thuộc Quà tặng)', (bySub.get(row.newSub || '(không thuộc Quà tặng)') ?? 0) + 1)
  log(`Quà tặng theo nhóm con mới: ${[...bySub].map(([k, n]) => `${k}: ${n}`).join(' · ')}`)

  if (apply) await revalidateFe('catalog')
  log(apply ? 'Xong.' : 'Chạy thử xong – chưa ghi gì.')
} catch (err) {
  console.error('[danh-muc-2112] Lỗi:', err)
  process.exitCode = 1
} finally {
  await closeDb()
}

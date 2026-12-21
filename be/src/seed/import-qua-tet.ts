/**
 * Giỏ quà Tết thực dưỡng khách gửi 21/12/2026 (REQUIREMENTS mục 6 + 13).
 * Chạy thử (mặc định):  npm run import:qua-tet
 * Ghi thật:             npm run import:qua-tet -- --apply
 *  1. Thêm dịp "Tết" (slug tet, không thờ cúng), đứng ngay sau "Chúc mừng"; các dịp sau lùi 1 bậc.
 *  2. Gắn dịp Tết + Cúng lễ cho 3 món lẻ đã có: Hạt sen sấy giòn (NABH15), Hạt bí (NABH14), Trà cần tây (NATT13).
 *  3. Tạo (upsert theo slug) combo "Giỏ quà Tết thực dưỡng" 675.000 ₫ = 290k + 220k + 165k, ảnh khách gửi.
 * Chạy lại không tạo bản trùng.
 * TODO(xac-nhan): ảnh giỏ có hộp nước ép tỏi đen Mộc Đan nhưng danh sách khách gửi không có – hỏi khách.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { ObjectId } from 'mongodb'
import { collections, closeDb } from '@/lib/db'
import { revalidateFe } from '@/lib/revalidate'
import type { Actor } from '@/lib/auth/permissions'
import { uploadMedia } from '@/services/media'
import { upsertProductBySlug } from '@/services/products'

const apply = process.argv.slice(2).includes('--apply')
const log = (m: string) => console.info(`[qua-tet] ${m}`)
const ACTOR: Actor = { id: 'seed', name: 'Nhập liệu ban đầu', email: '', role: 'admin', access: [] }
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const COMBO_IMG = path.join(root, 'seed/qua-tet-images/gio-qua-tet-thuc-duong.webp')

const TET = { slug: 'tet', label: 'Tết', note: 'Quà biếu năm mới', solemn: false }
const AFTER = 'chuc-mung'
const OCCASIONS = ['tet', 'cung-le']
/** Mã khách → món lẻ trong giỏ (slug nhập bởi import-thuc-duong: tdkh-<tên>-<mã>) */
const ITEMS = [
  { code: 'nabh15', name: 'Hạt sen sấy giòn', price: 290_000 },
  { code: 'nabh14', name: 'Hạt bí', price: 220_000 },
  { code: 'natt13', name: 'Trà cần tây', price: 165_000 },
]
const COMBO_SLUG = 'gio-qua-tet-thuc-duong-hat-sen-tra-can-tay-hat-bi'

try {
  if (!apply) log('Chạy thử: không ghi gì vào CSDL. Thêm --apply để ghi thật.')
  const { occasions, products, categories, subcategories } = await collections()
  const now = new Date()

  // 1. Dịp Tết
  const all = await occasions.find().sort({ order: 1 }).toArray()
  if (all.some((o) => o.slug === TET.slug)) log('Dịp Tết đã có – bỏ qua.')
  else {
    const after = all.find((o) => o.slug === AFTER)
    const order = after ? after.order + 1 : Math.max(0, ...all.map((o) => o.order)) + 1
    const shifted = all.filter((o) => o.order >= order)
    log(`Thêm dịp Tết (thứ tự ${order}); lùi ${shifted.length} dịp: ${shifted.map((o) => o.slug).join(', ')}`)
    if (apply) {
      await occasions.updateMany({ order: { $gte: order } }, { $inc: { order: 1 }, $set: { updatedAt: now } })
      await occasions.insertOne({ _id: new ObjectId(), ...TET, order, updatedAt: now })
    }
  }
  if (!(await occasions.findOne({ slug: 'cung-le' }))) throw new Error('Không thấy dịp cung-le trong CSDL')

  // 2. Món lẻ
  const found = []
  for (const it of ITEMS) {
    const p = await products.findOne({ slug: new RegExp(`-${it.code}$`), category: 'thuc-duong' })
    if (!p) throw new Error(`Không thấy món ${it.name} (${it.code.toUpperCase()})`)
    if (p.price !== it.price) log(`CẢNH BÁO: ${p.name} giá CSDL ${p.price} ≠ khách gửi ${it.price} – giữ giá CSDL`)
    log(`${p.name} (${p.slug}): dịp ${JSON.stringify(p.occasions ?? [])} → thêm ${OCCASIONS.join(', ')}`)
    if (apply) await products.updateOne({ _id: p._id }, { $addToSet: { occasions: { $each: OCCASIONS } }, $set: { updatedAt: now } })
    found.push(p)
  }

  // 3. Combo
  const total = ITEMS.reduce((s, it) => s + it.price, 0)
  const cat = await categories.findOne({ slug: 'thuc-duong' })
  const sub = await subcategories.findOne({ slug: 'san-pham-khac' })
  if (!cat || !sub) throw new Error('Thiếu nhóm thuc-duong hoặc nhóm con san-pham-khac')
  const list = found.map((p) => `${p.name} (${p.unit})`)
  log(`Combo ${COMBO_SLUG}: ${total} ₫ = ${list.join(' + ')}`)
  if (apply) {
    const media = await uploadMedia(
      ACTOR,
      { data: fs.readFileSync(COMBO_IMG), name: path.basename(COMBO_IMG) },
      'Giỏ mây trắng đựng quà Tết thực dưỡng, thiệp Chúc mừng năm mới và hoa trang trí đỏ, vàng',
      'khach:qua-tet/gio-qua-tet-thuc-duong.webp',
    )
    await upsertProductBySlug({
      slug: COMBO_SLUG,
      name: 'Giỏ quà Tết thực dưỡng: hạt sen, trà cần tây, hạt bí',
      category: 'thuc-duong',
      sub: 'san-pham-khac',
      occasions: OCCASIONS,
      price: total,
      unit: 'giỏ',
      giftBasket: true,
      images: [media.id],
      short: 'Giỏ quà Tết gồm hạt sen sấy giòn, trà cần tây và hạt bí.',
      description:
        `Giỏ quà Tết thực dưỡng gồm 3 món: ${list.join(', ')}. ` +
        'Giá tham khảo là tổng giá 3 món, chưa gồm phí gói quà; Ngọc An xác nhận lại khi nhận đơn. ' +
        'Ảnh minh họa cách trình bày giỏ, món bên trong có thể khác ảnh.',
      active: true,
      sortOrder: 0,
    })
    await revalidateFe('catalog')
  }
  log(apply ? 'Xong.' : 'Chạy thử xong – chưa ghi gì.')
} catch (err) {
  console.error('[qua-tet] Lỗi:', err)
  process.exitCode = 1
} finally {
  await closeDb()
}

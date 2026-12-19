/**
 * Thay sản phẩm nhóm "Sản phẩm thực dưỡng" bằng danh mục khách gửi 19/12/2026 (seed/thuc-duong-products.json – REQUIREMENTS mục 13).
 * Chạy: npm run import:thuc-duong   (đọc be/.env)
 *  1. XÓA HẲN mọi sản phẩm có category = thuc-duong (sản phẩm mẫu; khách chọn xóa) – chỉ khi chưa có sản phẩm mã NA* nào.
 *  2. Upsert theo slug (tên + mã khách) → chạy lại không tạo bản trùng.
 * Ảnh: seed/thuc-duong-images/<MÃ>.<ext> (+ <MÃ>-2, <MÃ>-3… nếu nhiều ảnh), không có thì dùng ảnh minh họa nhóm + needsRealPhoto.
 * TODO(xac-nhan): mô tả chi tiết, nguồn gốc, chứng nhận từng món – khách chưa gửi.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { collections, closeDb } from '@/lib/db'
import { revalidateFe } from '@/lib/revalidate'
import type { Actor } from '@/lib/auth/permissions'
import { slugify } from '@/lib/shared'
import { uploadMedia } from '@/services/media'
import { upsertProductBySlug } from '@/services/products'

type Row = [code: string, name: string, spec: string, price: number]

const ACTOR: Actor = { id: 'seed', name: 'Nhập liệu ban đầu', email: '', role: 'admin', access: [] }
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const imgDir = path.join(root, 'seed/thuc-duong-images')
const FALLBACK_SLUG = 'tra-thao-moc-hong-sam' // ảnh minh họa nhóm thực dưỡng (nutrition.webp) đã có trên CMS

try {
  const data = JSON.parse(fs.readFileSync(path.join(root, 'seed/thuc-duong-products.json'), 'utf8')) as Record<string, Row[] | string>
  const { products } = await collections()

  // Ảnh dự phòng: lấy ảnh của sản phẩm mẫu trước khi xóa (media không bị xóa theo sản phẩm)
  let fallback = (await products.findOne({ slug: FALLBACK_SLUG }))?.images?.[0]
  if (!fallback) fallback = (await products.findOne({ slug: /^tdkh-/ }))?.images?.[0]
  if (!fallback) throw new Error('Không tìm thấy ảnh dự phòng')
  fallback = String(fallback)

  const already = await products.countDocuments({ slug: /^tdkh-/ })
  if (!already) {
    const r = await products.deleteMany({ category: 'thuc-duong' })
    console.info(`[thuc-duong] Đã xóa ${r.deletedCount} sản phẩm mẫu.`)
  }

  const files = fs.existsSync(imgDir) ? fs.readdirSync(imgDir) : []
  let done = 0
  let withPhoto = 0
  for (const [sub, rows] of Object.entries(data)) {
    if (sub.startsWith('_') || typeof rows === 'string') continue
    for (const [i, [code, name, spec, price]] of rows.entries()) {
      // Nhiều ảnh: <MÃ>.webp là ảnh chính, <MÃ>-2.webp, <MÃ>-3.webp… là ảnh phụ (tối đa 12)
      const own = files
        .map((f) => ({ f, m: path.parse(f).name.toUpperCase().match(/^(NA[A-Z]+\d+)(?:-(\d+))?$/) }))
        .filter((x) => x.m?.[1] === code)
        .sort((a, b) => Number(a.m?.[2] ?? 1) - Number(b.m?.[2] ?? 1))
        .slice(0, 12)
      const images: string[] = []
      for (const { f } of own) {
        const m = await uploadMedia(ACTOR, { data: fs.readFileSync(path.join(imgDir, f)), name: f }, `${name} ${spec}`, `khach:thuc-duong/${f}`)
        images.push(m.id)
      }
      if (images.length) withPhoto++
      const file = images.length > 0
      await upsertProductBySlug({
        slug: `tdkh-${slugify(name)}-${code.toLowerCase()}`,
        name,
        category: 'thuc-duong',
        sub,
        price,
        unit: spec,
        images: images.length ? images : [fallback],
        short: `${name} – quy cách ${spec}.`,
        description: `${name}, quy cách ${spec}. Mã sản phẩm ${code}. Giá tham khảo, Ngọc An xác nhận lại khi nhận đơn.`,
        active: true,
        needsRealPhoto: !file,
        sortOrder: i + 1,
      })
      done++
    }
  }
  await revalidateFe('catalog')
  console.info(`[thuc-duong] Xong: ${done} sản phẩm (${withPhoto} có ảnh khách gửi).`)
} catch (err) {
  console.error('[thuc-duong] Lỗi:', err)
  process.exitCode = 1
} finally {
  await closeDb()
}

/**
 * Thay sản phẩm mẫu nhóm Quà tặng › Hoa & trái cây bằng sản phẩm khách gửi (19/12/2026 – REQUIREMENTS mục 13).
 * Chạy: npm run import:hoa-trai-cay   (đọc be/.env)
 * - Dữ liệu: seed/hoa-trai-cay-products.json; ảnh: seed/hoa-trai-cay-images/<MÃ>.webp, ảnh phụ <MÃ>-2.webp… (tối đa 12).
 * - Thiếu ảnh món nào thì dừng, không ghi gì (ảnh là bắt buộc).
 * - Lần đầu (chưa có slug qhtc-*): sao lưu (BACKUP_DIR hoặc thư mục tạm) rồi xóa mọi sản phẩm nhóm chính Quà tặng › Hoa & trái cây (không đụng Mâm dâng lễ).
 * - Người nhận: mặc định cả 5 nhóm (GIFT_RECIPIENTS); ghi đè bằng phần tử thứ 4 của dòng, vd. ["ban-be","doi-tac"].
 * - Upsert theo slug → chạy lại không tạo bản trùng; ảnh đã tải (theo tên file) không tải lại. Gói quà tự tính theo giá.
 * TODO(xac-nhan): tên, thành phần, dịp của từng món (tên hiện do dev đặt theo hình).
 */
import fs from 'fs'
import os from 'os'
import path from 'path'
import { fileURLToPath } from 'url'
import { closeDb, collections } from '@/lib/db'
import { revalidateFe } from '@/lib/revalidate'
import type { Actor } from '@/lib/auth/permissions'
import { GIFT_RECIPIENTS, slugify } from '@/lib/shared'
import { uploadMedia } from '@/services/media'
import { upsertProductBySlug } from '@/services/products'

const ACTOR: Actor = { id: 'seed', name: 'Nhập liệu ban đầu', email: '', role: 'admin', access: [] }
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const imgDir = path.join(root, 'seed/hoa-trai-cay-images')
const SUB = 'qua-lang-hoa' // 21/12/2026: giỏ/tháp hoa trái cây thuộc Lẵng hoa
// Dịp (khách yêu cầu 19/12): Chúc mừng, Sinh nhật, 20/11, 8/3
const OCCASIONS = ['chuc-mung', 'sinh-nhat', '20-11', '8-3']
// Giỏ/tháp hoa trái cây hợp tặng mọi người nhận (khách yêu cầu 19/12); món nào khác thì ghi cột thứ 4 trong JSON
const ALL_RECIPIENTS = GIFT_RECIPIENTS.map((r) => r.id)

try {
  const { items } = JSON.parse(fs.readFileSync(path.join(root, 'seed/hoa-trai-cay-products.json'), 'utf8')) as {
    items: [string, string, number, string[]?][]
  }
  const files = fs.existsSync(imgDir) ? fs.readdirSync(imgDir).filter((f) => /\.(webp|jpe?g|png)$/i.test(f)) : []
  const imagesOf = (code: string) =>
    files
      .map((f) => ({ f, m: path.parse(f).name.toUpperCase().match(/^([A-Z]+\d+)(?:-(\d+))?$/) }))
      .filter((x) => x.m?.[1] === code)
      .sort((a, b) => Number(a.m?.[2] ?? 1) - Number(b.m?.[2] ?? 1))
      .slice(0, 12)
      .map((x) => x.f)
  const missing = items.filter(([code]) => !imagesOf(code).length).map(([code]) => code)
  if (missing.length) throw new Error(`Thiếu ảnh: ${missing.join(', ')} (đặt vào seed/hoa-trai-cay-images/<MÃ>.webp)`)

  const { products } = await collections()
  if (!(await products.countDocuments({ slug: /^qhtc-/ }))) {
    const old = await products.find({ category: 'qua-tang', sub: SUB }).toArray()
    const backup = path.join(process.env.BACKUP_DIR || os.tmpdir(), `backup-hoa-trai-cay-${Date.now()}.json`)
    fs.writeFileSync(backup, JSON.stringify(old, null, 1))
    const r = await products.deleteMany({ category: 'qua-tang', sub: SUB })
    console.info(`[hoa-trai-cay] Đã xóa ${r.deletedCount} sản phẩm mẫu (sao lưu: ${backup})`)
  }

  for (const [i, [code, name, price, recipients]] of items.entries()) {
    const images: string[] = []
    for (const f of imagesOf(code)) {
      const m = await uploadMedia(ACTOR, { data: fs.readFileSync(path.join(imgDir, f)), name: f }, name, `khach:hoa-trai-cay/${f}`)
      images.push(m.id)
    }
    await upsertProductBySlug({
      slug: `qhtc-${slugify(name)}-${code.toLowerCase()}`,
      name,
      category: 'qua-tang',
      sub: SUB,
      recipients: recipients ?? ALL_RECIPIENTS,
      occasions: OCCASIONS,
      price,
      unit: name.startsWith('Tháp') ? 'tháp' : 'giỏ',
      images,
      origin: 'viet',
      short: `${name}, hoa tươi phối trái cây.`,
      description: `${name}. Mã sản phẩm ${code}. Hoa và trái cây có thể thay đổi theo mùa; giá tham khảo, Ngọc An xác nhận lại khi nhận đơn.`,
      sortOrder: i + 1,
      active: true,
      needsRealPhoto: false,
    })
  }
  await revalidateFe('catalog')
  console.info(`[hoa-trai-cay] Xong: ${items.length} sản phẩm khách gửi.`)
} catch (err) {
  console.error('[hoa-trai-cay] Lỗi:', err)
  process.exitCode = 1
} finally {
  await closeDb()
}

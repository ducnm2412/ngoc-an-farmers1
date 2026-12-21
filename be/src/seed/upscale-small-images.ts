/**
 * Làm nét ảnh sản phẩm quá nhỏ bằng AI phóng to của Cloudinary (`e_upscale`, ×4) – khách chốt 21/12/2026
 * (REQUIREMENTS mục 13). Ảnh gốc trên Cloudinary giữ nguyên: chỉ đổi `media.url` sang URL biến đổi
 * `/image/upload/e_upscale/…` (public_id/key không đổi nên xóa ảnh trong admin vẫn chạy).
 * Chạy thử (mặc định):  npm run upscale:anh-nho
 * Ghi thật:             npm run upscale:anh-nho -- --apply
 * Khôi phục:            npm run upscale:anh-nho -- --undo --apply   (bỏ e_upscale khỏi URL, trả kích thước cũ)
 * Chỉ xử lý ảnh Cloudinary được sản phẩm dùng, bề ngang < MIN_WIDTH. Chạy lại nhiều lần vẫn an toàn.
 * Lưu ý: AI có thể vẽ sai chữ nhỏ trên nhãn (khách đã chấp nhận); có ảnh gốc rõ hơn thì tải lên thay.
 */
import { writeFile } from 'node:fs/promises'
import { collections, closeDb } from '@/lib/db'
import { revalidateFe } from '@/lib/revalidate'

const args = process.argv.slice(2)
const apply = args.includes('--apply')
const undo = args.includes('--undo')
const log = (m: string) => console.info(`[upscale] ${m}`)

/** Ảnh hẹp hơn mức này bị mờ khi hiện ở khung chi tiết (~740px, màn hình nét ×2) */
const MIN_WIDTH = 800
const MARK = '/image/upload/e_upscale/'
const FACTOR = 4

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Gọi URL biến đổi cho Cloudinary tạo sẵn ảnh (lần đầu trả 423 khi đang xử lý) – true khi đã có ảnh */
async function warm(url: string) {
  for (let i = 0; i < 12; i++) {
    const res = await fetch(url)
    if (res.ok) {
      await res.arrayBuffer()
      return true
    }
    if (res.status !== 423) {
      log(`  lỗi ${res.status} ${res.headers.get('x-cld-error') ?? ''}`)
      return false
    }
    await sleep(5000)
  }
  return false
}

try {
  if (!apply) log('Chạy thử: không ghi gì vào CSDL. Thêm --apply để ghi thật.')
  const { products, media } = await collections()
  const used = new Set((await products.find({}, { projection: { images: 1 } }).toArray()).flatMap((p) => p.images.map(String)))
  const docs = (await media.find({ storage: 'cloudinary' }).toArray()).filter((m) => used.has(String(m._id)))

  if (undo) {
    const done = docs.filter((m) => m.url.includes(MARK))
    log(`Khôi phục ${done.length} ảnh về bản gốc`)
    for (const m of done) {
      if (apply)
        await media.updateOne(
          { _id: m._id },
          { $set: { url: m.url.replace(MARK, '/image/upload/'), width: Math.round(m.width / FACTOR), height: Math.round(m.height / FACTOR) } },
        )
    }
  } else {
    const small = docs.filter((m) => !m.url.includes(MARK) && m.width > 0 && m.width < MIN_WIDTH && m.url.includes('/image/upload/'))
    log(`${small.length}/${docs.length} ảnh sản phẩm hẹp hơn ${MIN_WIDTH}px`)
    if (apply) {
      const backup = `upscale-backup-${Date.now()}.json`
      await writeFile(backup, JSON.stringify(small.map((m) => ({ _id: String(m._id), url: m.url, width: m.width, height: m.height })), null, 2))
      log(`Đã lưu bản cũ: be/${backup}`)
    }
    let ok = 0
    for (const m of small) {
      const url = m.url.replace('/image/upload/', MARK)
      log(`${m.width}×${m.height} ${m.key}`)
      if (!apply) continue
      if (!(await warm(url))) continue
      await media.updateOne({ _id: m._id }, { $set: { url, width: m.width * FACTOR, height: m.height * FACTOR } })
      ok++
    }
    if (apply) log(`Đã làm nét ${ok}/${small.length} ảnh`)
  }

  if (apply) await revalidateFe('catalog').catch((e) => log(`Không báo được web làm mới (${e}) – web tự làm mới trong ≤ 1 giờ`))
  log(apply ? 'Xong.' : 'Chạy thử xong – chưa ghi gì.')
} catch (err) {
  console.error('[upscale] Lỗi:', err)
  process.exitCode = 1
} finally {
  await closeDb()
}

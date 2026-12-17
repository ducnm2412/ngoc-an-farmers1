/**
 * Đổi tiêu đề hero trang Giới thiệu (content "about-page" → hero.titleLine1/titleLine2) trên CSDL đang trỏ tới.
 * Chạy thử (mặc định, không ghi gì):  npm run set:tieu-de-gioi-thieu
 * Ghi thật:                           npm run set:tieu-de-gioi-thieu -- --apply
 * Đổi câu khác:                       --line1 "..." --line2 "..."
 * Báo web làm mới:                    --fe-url https://ngocanmarket.com  (cần REVALIDATE_SECRET trùng với web; mặc định FE_URL trong .env)
 * Đọc be/.env (DATABASE_URL). Chỉ đổi 2 dòng tiêu đề (cả bản nháp nếu đang có), không đụng phần khác. Chạy lại vẫn an toàn.
 */
import { closeDb, collections, getDb } from '@/lib/db'
import { revalidateFe } from '@/lib/revalidate'

const args = process.argv.slice(2)
const arg = (name: string) => {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : undefined
}
const apply = args.includes('--apply')
const line1 = (arg('--line1') ?? 'Mỗi món quà').trim()
const line2 = (arg('--line2') ?? 'một lời Bình An').trim()
const feUrl = arg('--fe-url')
const log = (m: string) => console.info(`[tieu-de] ${m}`)

type Hero = { titleLine1?: string; titleLine2?: string }

try {
  if (!line1 || line1.length > 80 || line2.length > 80) throw new Error('Mỗi dòng tiêu đề 1–80 ký tự (dòng 2 được để trống).')
  const db = await getDb()
  const { content } = await collections()
  const doc = await content.findOne({ _id: 'about-page' })
  if (!doc) throw new Error('CSDL chưa có nội dung trang Giới thiệu (about-page).')

  const cur = (doc.data as { hero?: Hero } | undefined)?.hero
  const draft = (doc.draft as { hero?: Hero } | undefined)?.hero
  log(`CSDL: ${db.databaseName}`)
  log(`Hiện tại: "${cur?.titleLine1 ?? ''}" / "${cur?.titleLine2 ?? ''}"${draft ? ` · bản nháp: "${draft.titleLine1 ?? ''}" / "${draft.titleLine2 ?? ''}"` : ''}`)
  log(`Đổi thành: "${line1}" / "${line2}"`)

  if (!apply) {
    log('Chạy thử: chưa ghi gì. Thêm --apply để ghi thật.')
  } else {
    await content.updateOne(
      { _id: 'about-page' },
      {
        $set: {
          'data.hero.titleLine1': line1,
          'data.hero.titleLine2': line2,
          ...(draft ? { 'draft.hero.titleLine1': line1, 'draft.hero.titleLine2': line2 } : {}),
          updatedAt: new Date(),
        },
      },
    )
    log('Đã ghi vào CSDL.')
    if (feUrl) process.env.FE_URL = feUrl
    if (process.env.FE_URL && process.env.REVALIDATE_SECRET) {
      await revalidateFe('about-page')
      log(`Đã báo web làm mới: ${process.env.FE_URL} (lỗi nếu có sẽ hiện ở dòng [revalidate] phía trên)`)
    } else {
      log('Không có FE_URL/REVALIDATE_SECRET: web tự làm mới khi cache hết hạn, hoặc bấm Lưu trang Giới thiệu trong admin.')
    }
  }
} catch (err) {
  console.error('[tieu-de] Lỗi:', err instanceof Error ? err.message : err)
  process.exitCode = 1
} finally {
  await closeDb()
}

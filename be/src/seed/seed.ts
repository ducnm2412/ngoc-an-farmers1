import fs from 'fs'
import path from 'path'
import { ObjectId } from 'mongodb'
import { collections } from '@/lib/db'
import type { Actor } from '@/lib/auth/permissions'
import type { CategoryIcon, SloganKey } from '@/lib/types'
import { uploadMedia } from '@/services/media'
import { upsertProductBySlug } from '@/services/products'
import { saveContent } from '@/services/content'
import { GIFT_CATEGORY } from '@/lib/shared'

type Img = { src: string; alt: string }
type SeedData = {
  categories: { slug: string; name: string; hint: string; slogan: SloganKey; icon: CategoryIcon; note?: string; hot?: boolean; order: number; image: Img }[]
  subcategories: { slug: string; name: string; category: string; parent?: string; order: number; hot?: boolean }[]
  occasions: { slug: string; label: string; note: string; solemn: boolean; order: number }[]
  products: (Record<string, unknown> & { slug: string; images: Img[] })[]
  heroSlides: (Record<string, unknown> & { image?: Img; alt?: string })[]
  about: {
    hero: { titleLine1: string; titleLine2: string; businessLines: string[]; highlight?: string; image: Img }
    usp: { title: string; lead?: string; imageLarge: Img; imageSmall: Img; items: { title: string; text: string }[] }
    gallery: Img[]
    trust: { name: string; note: string; logo: Img }[]
    texts?: Record<string, unknown>
  }
  policy: unknown
}

/** Seed chạy như quản trị viên hệ thống (không có tài khoản thật) */
const SEED_ACTOR: Actor = { id: 'seed', name: 'Nhập liệu ban đầu', email: '', role: 'admin', access: [] }

export async function runSeed(opts: { dataFile: string; publicDir: string; log?: (m: string) => void }) {
  const log = opts.log ?? (() => {})
  const data = JSON.parse(fs.readFileSync(opts.dataFile, 'utf8')) as SeedData
  const now = new Date()
  const { categories, subcategories, occasions } = await collections()

  const mediaIds = new Map<string, string>()
  const media = async ({ src, alt }: Img) => {
    const cached = mediaIds.get(src)
    if (cached) return cached
    const buf = fs.readFileSync(path.join(opts.publicDir, src))
    const m = await uploadMedia(SEED_ACTOR, { data: buf, name: path.basename(src) }, alt || 'Ảnh Ngọc An', `fe:${src}`)
    mediaIds.set(src, m.id)
    return m.id
  }

  for (const c of data.categories) {
    const { slug, ...rest } = c
    await categories.updateOne(
      { slug },
      { $set: { ...rest, image: await media(c.image), updatedAt: now }, $setOnInsert: { _id: new ObjectId() }, ...(rest.hot ? {} : { $unset: { hot: '' } }) },
      { upsert: true },
    )
  }
  log(`${data.categories.length} nhóm hàng`)

  for (const s of data.subcategories) {
    const { slug, ...rest } = s
    await subcategories.updateOne(
      { slug },
      { $set: { ...rest, updatedAt: now }, $setOnInsert: { _id: new ObjectId() }, ...(rest.parent && rest.hot ? {} : { $unset: { ...(rest.parent ? {} : { parent: '' }), ...(rest.hot ? {} : { hot: '' }) } }) },
      { upsert: true },
    )
  }
  log(`${data.subcategories.length} nhóm con`)

  for (const o of data.occasions) {
    const { slug, ...rest } = o
    await occasions.updateOne({ slug }, { $set: { ...rest, updatedAt: now }, $setOnInsert: { _id: new ObjectId() } }, { upsert: true })
  }
  log(`${data.occasions.length} dịp tặng`)

  for (const p of data.products) {
    const images: string[] = []
    for (const im of p.images) images.push(await media(im))
    await upsertProductBySlug({ ...p, images, active: true })
  }
  log(`${data.products.length} sản phẩm (${data.products.filter((p) => p.needsRealPhoto).length} món cần ảnh thật)`)
  // Dọn nhóm con cũ của Quà tặng (4 gói theo giá trước 16/12) nếu không còn sản phẩm nào dùng.
  // CSDL có sản phẩm ngoài seed còn dùng gói cũ → chạy `npm run migrate:loai-qua -- --apply`.
  const { products } = await collections()
  const seedSubs = data.subcategories.map((s) => s.slug)
  for (const s of await subcategories.find({ category: GIFT_CATEGORY, slug: { $nin: seedSubs } }).toArray()) {
    const used = await products.countDocuments({ $or: [{ sub: s.slug }, { 'alsoIn.sub': s.slug }] })
    if (used) log(`Giữ nhóm con cũ "${s.slug}" (${used} sản phẩm còn dùng) – chạy npm run migrate:loai-qua`)
    else await subcategories.deleteOne({ _id: s._id })
  }

  const slides = []
  for (const s of data.heroSlides) {
    const { image, alt: _alt, ...rest } = s
    slides.push({ ...rest, image: image ? await media(image) : undefined })
  }
  await saveContent(null, 'home-hero', { slides })

  const a = data.about
  await saveContent(null, 'about-page', {
    hero: { ...a.hero, image: await media(a.hero.image) },
    usp: { ...a.usp, imageLarge: await media(a.usp.imageLarge), imageSmall: await media(a.usp.imageSmall) },
    gallery: await Promise.all(a.gallery.map(media)),
    trust: await Promise.all(a.trust.map(async (t) => ({ name: t.name, note: t.note, logo: await media(t.logo) }))),
    texts: a.texts,
  })
  await saveContent(null, 'policy-page', data.policy)
  log('banner trang chủ, trang Giới thiệu, trang Chính sách')

  return { products: data.products.length, media: mediaIds.size }
}

import { ObjectId, type Filter } from 'mongodb'
import { collections } from '@/lib/db'
import { revalidateFe } from '@/lib/revalidate'
import { classifyGiftType, suggestRecipients } from '@/lib/giftClassify'
import { GIFT_CATEGORY, GIFT_TYPES, giftPackageFor, isGiftProduct, type GiftRecipientId } from '@/lib/shared'
import type { ProductDoc } from '@/lib/types'

/**
 * Đưa nhóm Quà tặng về mô hình 3 trục: loại quà = nhóm con, gói = trường `goi` theo giá,
 * dành tặng = `recipients`. Chạy lại nhiều lần vẫn an toàn (lần sau không đổi gì). Bộ loại quà hiện hành: 21/12/2026.
 * 1. Tạo/cập nhật 4 nhóm con loại quà (GIFT_TYPES: tên, thứ tự, cờ HOT; không nhóm cha).
 * 2. Sản phẩm nhóm chính Quà tặng: nhóm con theo classifyGiftType (đã là loại quà mới thì giữ), `goi` theo giá,
 *    `recipients` theo gợi ý (không ghi đè danh sách đã có).
 * 3. Mọi sản phẩm thực dưỡng: thêm nhóm phụ Quà tặng › Gói quà thực dưỡng nếu chưa có; cây xanh và dụng cụ trồng
 *    (dung-cu-trong-cay): gỡ khỏi Quà tặng (21/12); sản phẩm khác đã có nhóm phụ Quà tặng: loại quà cũ → loại mới. Đặt `goi`.
 * 4. Xóa nhóm con cũ của Quà tặng (4 gói + mọi nhóm con không còn dùng) – chỉ khi không sản phẩm nào còn tham chiếu.
 * 5. apply: báo fe làm mới catalog.
 */

const TYPE_SLUGS = new Set<string>(GIFT_TYPES.map((t) => t.slug))

export type GiftTypeReportRow = {
  slug: string
  name: string
  price: number | null
  oldSub: string
  newSub: string
  goi: string
  recipients: string
  rule: string
}

type Plan = { doc: ProductDoc; sub?: string; alsoIn: ProductDoc['alsoIn']; goi?: string; recipients?: GiftRecipientId[]; row: GiftTypeReportRow }

const sameJson = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

function planProduct(p: ProductDoc): Plan {
  let sub = p.sub
  let alsoIn = (p.alsoIn ?? []).map((m) => ({ ...m }))
  let recipients = p.recipients
  let oldSub = p.sub ?? ''
  let newSub = p.sub ?? ''
  let rule: string

  if (p.category === GIFT_CATEGORY) {
    if (p.sub && TYPE_SLUGS.has(p.sub)) rule = 'giữ loại quà đã chọn'
    else {
      const m = classifyGiftType(p)
      sub = m.sub
      rule = m.rule
    }
    newSub = sub ?? ''
    if (!recipients?.length) {
      const s = suggestRecipients(p, sub)
      recipients = s.length ? s : undefined
    } else rule += '; giữ người nhận đã có'
  } else {
    const fallback = p.category === 'thuc-duong' ? 'qua-thuc-duong' : classifyGiftType(p).sub
    const i = alsoIn.findIndex((m) => m.category === GIFT_CATEGORY)
    oldSub = i < 0 ? '(chưa ở Quà tặng)' : `alsoIn:${alsoIn[i].sub ?? ''}`
    const mustBeGift = p.category === 'thuc-duong'
    // Cây xanh, dụng cụ trồng không còn thuộc Quà tặng (khách chốt 21/12/2026)
    const neverGift = p.category === 'dung-cu-trong-cay'
    if (i >= 0 && neverGift) {
      alsoIn = alsoIn.filter((m) => m.category !== GIFT_CATEGORY)
      rule = 'gỡ khỏi Quà tặng'
    } else if (i >= 0) {
      if (!alsoIn[i].sub || !TYPE_SLUGS.has(alsoIn[i].sub)) {
        alsoIn[i] = { category: GIFT_CATEGORY, sub: fallback }
        rule = `nhóm phụ: ${fallback}`
      } else rule = 'nhóm phụ: giữ loại quà đã chọn'
    } else if (mustBeGift) {
      alsoIn = [...alsoIn, { category: GIFT_CATEGORY, sub: fallback }]
      rule = `thêm nhóm phụ ${fallback}`
    } else rule = 'không thuộc Quà tặng'
    const j = alsoIn.findIndex((m) => m.category === GIFT_CATEGORY)
    newSub = j < 0 ? '' : `alsoIn:${alsoIn[j].sub ?? ''}`
    // Người nhận chỉ cho sản phẩm Quà tặng; sản phẩm nhóm khác giữ nguyên nếu đã có và vẫn thuộc Quà tặng
    if (j < 0) recipients = undefined
  }

  const gift = isGiftProduct({ category: p.category, alsoIn })
  const goi = gift ? giftPackageFor(p.price) : undefined
  return {
    doc: p,
    sub,
    alsoIn,
    goi,
    recipients,
    row: { slug: p.slug, name: p.name, price: p.price, oldSub, newSub, goi: goi ?? '', recipients: (recipients ?? []).join('|'), rule },
  }
}

const changed = (pl: Plan) =>
  pl.sub !== pl.doc.sub || !sameJson(pl.alsoIn, pl.doc.alsoIn ?? []) || pl.goi !== pl.doc.goi || !sameJson(pl.recipients, pl.doc.recipients)

export async function migrateGiftTypes(opts: { apply?: boolean; log?: (m: string) => void } = {}) {
  const log = opts.log ?? (() => {})
  const apply = !!opts.apply
  const { subcategories, products } = await collections()
  const now = new Date()

  // 1. Nhóm con loại quà
  let subsUpserted = 0
  for (const t of GIFT_TYPES) {
    const cur = await subcategories.findOne({ slug: t.slug })
    const hot = 'hot' in t && t.hot
    if (cur && cur.category === GIFT_CATEGORY && cur.name === t.name && cur.order === t.order && !cur.parent && !!cur.hot === hot) continue
    subsUpserted++
    if (!apply) continue
    const set = { name: t.name, category: GIFT_CATEGORY, order: t.order, updatedAt: now, ...(hot ? { hot: true } : {}) }
    await subcategories.updateOne(
      { slug: t.slug },
      { $set: set, $unset: hot ? { parent: '' } : { parent: '', hot: '' }, $setOnInsert: { _id: new ObjectId() } },
      { upsert: true },
    )
  }

  // 2 + 3. Sản phẩm
  const filter: Filter<ProductDoc> = {
    $or: [
      { category: GIFT_CATEGORY },
      { 'alsoIn.category': GIFT_CATEGORY },
      { category: 'thuc-duong' },
      { goi: { $exists: true } },
      { 'recipients.0': { $exists: true } },
    ],
  }
  const list = await products.find(filter).sort({ category: 1, sortOrder: 1, name: 1 }).toArray()
  const plans = list.map(planProduct)
  const toWrite = plans.filter(changed)

  // 4. Nhóm con cũ của Quà tặng: kiểm tra trên trạng thái sau khi chuyển
  const obsolete = (await subcategories.find({ category: GIFT_CATEGORY, slug: { $nin: [...TYPE_SLUGS] } }).sort({ order: 1 }).toArray()).map((s) => s.slug)
  if (obsolete.length) {
    const planned = new Map(plans.map((pl) => [pl.doc._id.toHexString(), pl]))
    const refs = await products.find({ $or: [{ sub: { $in: obsolete } }, { 'alsoIn.sub': { $in: obsolete } }] }).toArray()
    const stuck = refs.filter((p) => {
      const pl = planned.get(p._id.toHexString())
      const sub = pl ? pl.sub : p.sub
      const alsoIn = pl ? pl.alsoIn : (p.alsoIn ?? [])
      return (sub && obsolete.includes(sub)) || alsoIn.some((m) => m.sub && obsolete.includes(m.sub))
    })
    if (stuck.length) throw new Error(`Còn sản phẩm dùng nhóm con cũ của Quà tặng sau khi chuyển: ${stuck.map((p) => p.slug).join(', ')}`)
  }

  if (apply) {
    for (const pl of toWrite) {
      const set: Record<string, unknown> = { alsoIn: pl.alsoIn, updatedAt: now }
      const unset: Record<string, ''> = {}
      for (const [k, v] of [
        ['sub', pl.sub],
        ['goi', pl.goi],
        ['recipients', pl.recipients?.length ? pl.recipients : undefined],
      ] as const) {
        if (v === undefined) unset[k] = ''
        else set[k] = v
      }
      await products.updateOne({ _id: pl.doc._id }, { $set: set, ...(Object.keys(unset).length ? { $unset: unset } : {}) })
    }
    if (obsolete.length) {
      const left = await products.countDocuments({ $or: [{ sub: { $in: obsolete } }, { 'alsoIn.sub': { $in: obsolete } }] })
      if (left) throw new Error(`Còn ${left} sản phẩm dùng nhóm con cũ của Quà tặng – không xóa`)
      await subcategories.deleteMany({ category: GIFT_CATEGORY, slug: { $in: obsolete } })
    }
    await revalidateFe('catalog')
  }

  const result = {
    apply,
    subcategoriesUpserted: subsUpserted,
    products: list.length,
    changed: toWrite.length,
    removedSubcategories: obsolete,
    rows: plans.map((pl) => pl.row),
  }
  log(
    `${apply ? 'Đã chuyển' : '[thử – chưa ghi]'}: ${subsUpserted} nhóm con loại quà tạo/sửa, ${toWrite.length}/${list.length} sản phẩm đổi, ` +
      `xóa ${obsolete.length} nhóm con cũ${obsolete.length ? ` (${obsolete.join(', ')})` : ''}`,
  )
  return result
}

const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? '' : String(v)
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** CSV (có BOM để Excel đọc đúng tiếng Việt) */
export function giftTypesCsv(rows: GiftTypeReportRow[]) {
  const head = ['slug', 'name', 'price', 'old sub', 'new sub', 'goi', 'recipients', 'rule']
  const lines = rows.map((r) => [r.slug, r.name, r.price, r.oldSub, r.newSub, r.goi, r.recipients, r.rule].map(csvCell).join(','))
  return '﻿' + [head.join(','), ...lines].join('\n') + '\n'
}

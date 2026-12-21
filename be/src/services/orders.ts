import { ObjectId, type Filter } from 'mongodb'
import { collections } from '@/lib/db'
import { AppError, notFound } from '@/lib/errors'
import { assertCan, can, type Actor } from '@/lib/auth/permissions'
import { isFinalStatus, ORDER_NEXT } from '@/lib/options'
import { checkDeliveryTime, hasGiftAddons, priceGiftAddons, vnDateKey, type GiftAddonPick, type PricedGiftAddon } from '@/lib/shared'
import type { OrderChannel, OrderDoc, OrderItem, OrderStatus } from '@/lib/types'
import { deliverySchema, manualOrderSchema, statusSchema, webOrderSchema } from '@/schemas/order'
import { optionalText } from '@/schemas/common'
import { parse } from '@/schemas/parse'
import { notifyNewOrder } from '@/lib/email/orderNotification'
import { after } from 'next/server'
import { escapeRegex, toObjectId } from './media'
import { phoneCore, viRegex } from '@/lib/search'

/**
 * Đơn hàng (REQUIREMENTS F14c, AGENTS §7). Tổng là tạm tính từ giá trong DB:
 * không tin giá client gửi, không tính phí ship, không giảm giá.
 */

/** Lấy tên + giá hiện tại từ DB; sản phẩm ẩn/không còn/“liên hệ báo giá” → lỗi */
async function priceItems(lines: { slug: string; qty: number; addons?: { id: string; qty: number }[] }[]) {
  const { products } = await collections()
  const slugs = [...new Set(lines.map((l) => l.slug))]
  const docs = await products.find({ slug: { $in: slugs } }).toArray()
  const bySlug = new Map(docs.map((p) => [p.slug, p]))
  let subtotal = 0
  const items: OrderItem[] = lines.map((l) => {
    const p = bySlug.get(l.slug)
    if (!p || !p.active) throw new AppError('Có sản phẩm không còn bán, vui lòng tải lại giỏ hàng.', 400)
    if (p.price === null) throw new AppError(`"${p.name}" cần liên hệ báo giá, không đặt trực tiếp được.`, 400)
    // Nâng cấp quà tặng (14.14): chỉ cho sản phẩm thuộc Quà tặng; phụ thu tính lại từ bảng ở server
    let addons: PricedGiftAddon[] | undefined
    if (l.addons?.length) {
      if (!hasGiftAddons(p)) throw new AppError(`"${p.name}" không có tùy chọn nâng cấp quà tặng.`, 400)
      addons = priceGiftAddons(l.addons as GiftAddonPick[])
    }
    const perUnit = p.price + (addons ?? []).reduce((s, a) => s + a.total, 0)
    const lineTotal = perUnit * l.qty
    subtotal += lineTotal
    return {
      productId: p._id.toHexString(),
      slug: p.slug,
      name: p.name,
      unit: p.unit,
      unitPrice: p.price,
      quantity: l.qty,
      ...(addons?.length ? { addons } : {}),
      lineTotal,
    }
  })
  return { items, subtotal }
}

/** NA-yyyymmdd-001, đánh số lại mỗi ngày (giờ Việt Nam). Bộ đếm nguyên tử → không trùng khi 2 đơn đến cùng lúc. */
async function nextOrderCode(now: Date) {
  const day = vnDateKey(now).replace(/-/g, '')
  const { counters } = await collections()
  const c = await counters.findOneAndUpdate({ _id: `order-${day}` }, { $inc: { seq: 1 } }, { upsert: true, returnDocument: 'after' })
  return `NA-${day}-${String(c?.seq ?? 1).padStart(3, '0')}`
}

const recipientOf = (name?: string, phone?: string) => (name || phone ? { ...(name ? { name } : {}), ...(phone ? { phone } : {}) } : undefined)

async function insertOrder(
  base: Omit<OrderDoc, '_id' | 'code' | 'createdAt' | 'updatedAt' | 'statusHistory' | 'status'>,
  by: { id: string; name: string } | null,
  now: Date,
) {
  const { orders } = await collections()
  const doc: OrderDoc = {
    _id: new ObjectId(),
    code: await nextOrderCode(now),
    status: 'moi',
    ...base,
    statusHistory: [{ status: 'moi', at: now, by }],
    createdAt: now,
    updatedAt: now,
  }
  // Bỏ trường undefined (MongoDB lưu thành null)
  for (const k of Object.keys(doc) as (keyof OrderDoc)[]) if (doc[k] === undefined) delete doc[k]
  await orders.insertOne(doc)
  // Gửi mail không chặn phản hồi cho khách; lỗi chỉ ghi log.
  // Phải dùng after(): trên Vercel (serverless) hàm bị dừng ngay khi trả phản hồi, promise "void" chạy dở sẽ mất → không có mail.
  // after() giữ hàm sống tới khi gửi xong. Ngoài request (test gọi thẳng service) after() báo lỗi → gửi kiểu cũ.
  const send = () => notifyNewOrder(doc).catch((err) => console.error(`[email] báo đơn ${doc.code} lỗi: ${(err as Error).message}`))
  try {
    after(send)
  } catch {
    void send()
  }
  return doc
}

const isDuplicateKey = (err: unknown) => (err as { code?: number } | null)?.code === 11000

/**
 * Đơn từ website (API key). Kiểm tra giờ giao ≥ 120 phút, ngày không ở quá khứ, tối đa 60 ngày tới.
 * Chống trùng: cùng idempotencyKey → trả lại đơn đã tạo (kể cả 2 yêu cầu đến cùng lúc – index unique chặn bản thứ 2).
 */
export async function createWebOrder(input: unknown, now = new Date()) {
  const data = parse(webOrderSchema, input)
  const key = data.idempotencyKey
  if (key) {
    const { orders } = await collections()
    const existing = await orders.findOne({ idempotencyKey: key })
    if (existing) return existing
  }
  try {
    return await insertWebOrder(data, now)
  } catch (err) {
    if (key && isDuplicateKey(err)) {
      const { orders } = await collections()
      const existing = await orders.findOne({ idempotencyKey: key })
      if (existing) return existing
    }
    throw err
  }
}

async function insertWebOrder(data: ReturnType<typeof webOrderSchema.parse>, now: Date) {
  const err = checkDeliveryTime(data.date, data.slot, now)
  if (err) throw new AppError(err, 400, { date: err })
  const { items, subtotal } = await priceItems(data.items)
  return insertOrder(
    {
      channel: 'web',
      ...(data.idempotencyKey ? { idempotencyKey: data.idempotencyKey } : {}),
      customer: { name: data.name, phone: data.phone },
      recipient: recipientOf(data.recipientName ?? data.recipient?.name, data.recipientPhone ?? data.recipient?.phone),
      address: data.address,
      deliveryDate: data.date,
      slot: data.slot,
      message: data.message,
      note: data.note,
      items,
      subtotal,
    },
    null,
    now,
  )
}

/** Đơn nhân viên nhập tay: không áp quy tắc 120 phút (đã thỏa thuận với khách) */
export async function createManualOrder(actor: Actor, input: unknown, now = new Date()) {
  assertCan(actor, 'order.write')
  const data = parse(manualOrderSchema, input)
  const { items, subtotal } = await priceItems(data.items)
  const doc = await insertOrder(
    {
      channel: data.channel as OrderChannel,
      customer: { name: data.name, phone: data.phone },
      recipient: recipientOf(data.recipientName, data.recipientPhone),
      address: data.address,
      deliveryDate: data.date,
      slot: data.slot,
      message: data.message,
      note: data.note,
      internalNote: data.internalNote,
      items,
      subtotal,
    },
    { id: actor.id, name: actor.name },
    now,
  )
  return doc._id.toHexString()
}

/** Cách sắp xếp danh sách đơn: mới nhất (mặc định), cũ nhất, tên khách A→Z / Z→A (theo thứ tự chữ cái tiếng Việt) */
export const ORDER_SORTS = [
  { value: 'moi-nhat', label: 'Mới nhất' },
  { value: 'cu-nhat', label: 'Cũ nhất' },
  { value: 'ten-a-z', label: 'Tên khách A → Z' },
  { value: 'ten-z-a', label: 'Tên khách Z → A' },
] as const
export type OrderSort = (typeof ORDER_SORTS)[number]['value']

export type OrderFilters = { q?: string; status?: OrderStatus; date?: string; sort?: OrderSort; page?: number; perPage?: number }

const SORT_SPEC: Record<OrderSort, Record<string, 1 | -1>> = {
  'moi-nhat': { createdAt: -1 },
  'cu-nhat': { createdAt: 1 },
  'ten-a-z': { 'customer.name': 1, createdAt: -1 },
  'ten-z-a': { 'customer.name': -1, createdAt: -1 },
}

export async function listOrders(actor: Actor, f: OrderFilters = {}) {
  assertCan(actor, 'order.read')
  const { orders } = await collections()
  const filter: Filter<OrderDoc> = {}
  if (f.status) filter.status = f.status
  if (f.date) filter.deliveryDate = f.date
  // Không phân biệt dấu/hoa thường; SĐT 0xxx, +84xxx, 84xxx đều khớp (lib/search.ts)
  const re = viRegex(f.q)
  if (re) {
    const phone = phoneCore(f.q)
    filter.$or = [
      { code: re },
      { 'customer.name': re },
      { 'recipient.name': re },
      ...(phone ? [{ 'customer.phone': { $regex: escapeRegex(phone) } }, { 'recipient.phone': { $regex: escapeRegex(phone) } }] : []),
    ]
  }
  const page = Math.max(1, f.page ?? 1)
  const perPage = f.perPage ?? 25
  const [items, total] = await Promise.all([
    orders
      .find(filter)
      // collation 'vi': "Ánh" xếp cạnh "Anh", "Đ" sau "D", không phân biệt hoa thường
      .collation({ locale: 'vi', strength: 1 })
      .sort(SORT_SPEC[f.sort ?? 'moi-nhat'] ?? SORT_SPEC['moi-nhat'])
      .skip((page - 1) * perPage)
      .limit(perPage)
      .toArray(),
    orders.countDocuments(filter),
  ])
  return { items, total, page, perPage, pages: Math.max(1, Math.ceil(total / perPage)) }
}

export async function getOrder(actor: Actor, id: string) {
  assertCan(actor, 'order.read')
  const { orders } = await collections()
  const doc = await orders.findOne({ _id: toObjectId(id) })
  if (!doc) throw notFound('Đơn hàng')
  return doc
}

export async function setOrderStatus(actor: Actor, id: string, status: unknown) {
  assertCan(actor, 'order.write')
  const next = parse(statusSchema, status)
  const { orders } = await collections()
  // Nhân viên: chỉ sang bước kế tiếp, hoặc Hủy khi đơn chưa xong. Quản trị viên chọn trạng thái bất kỳ.
  if (!can(actor, 'order.status.any')) {
    const cur = await orders.findOne({ _id: toObjectId(id) }, { projection: { status: 1 } })
    if (!cur) throw notFound('Đơn hàng')
    const ok = cur.status === next || ORDER_NEXT[cur.status] === next || (next === 'huy' && !isFinalStatus(cur.status))
    if (!ok) throw new AppError('Nhân viên chỉ chuyển đơn sang bước kế tiếp hoặc hủy đơn. Cần đổi khác thì nhờ Quản trị viên.', 403)
  }
  const now = new Date()
  const r = await orders.updateOne(
    { _id: toObjectId(id), status: { $ne: next } },
    { $set: { status: next, updatedAt: now }, $push: { statusHistory: { status: next, at: now, by: { id: actor.id, name: actor.name } } } },
  )
  if (!r.matchedCount && !(await orders.findOne({ _id: toObjectId(id) }, { projection: { _id: 1 } }))) throw notFound('Đơn hàng')
}

export async function setInternalNote(actor: Actor, id: string, note: unknown) {
  assertCan(actor, 'order.write')
  const text = parse(optionalText(1000), note)
  const { orders } = await collections()
  const r = await orders.updateOne(
    { _id: toObjectId(id) },
    text ? { $set: { internalNote: text, updatedAt: new Date() } } : { $unset: { internalNote: '' }, $set: { updatedAt: new Date() } },
  )
  if (!r.matchedCount) throw notFound('Đơn hàng')
}

/** Sửa thông tin giao (khách đổi địa chỉ, giờ…). Không sửa món – giá đã chốt lúc đặt. */
export async function updateDelivery(actor: Actor, id: string, input: unknown) {
  assertCan(actor, 'order.write')
  const d = parse(deliverySchema, input)
  const { orders } = await collections()
  const recipient = recipientOf(d.recipientName, d.recipientPhone)
  const set: Partial<OrderDoc> = {
    customer: { name: d.name, phone: d.phone },
    address: d.address,
    deliveryDate: d.date,
    slot: d.slot,
    updatedAt: new Date(),
  }
  const unset: Record<string, ''> = {}
  if (recipient) set.recipient = recipient
  else unset.recipient = ''
  if (d.message) set.message = d.message
  else unset.message = ''
  if (d.note) set.note = d.note
  else unset.note = ''
  const r = await orders.updateOne({ _id: toObjectId(id) }, { $set: set, ...(Object.keys(unset).length ? { $unset: unset } : {}) })
  if (!r.matchedCount) throw notFound('Đơn hàng')
}

export async function deleteOrder(actor: Actor, id: string) {
  assertCan(actor, 'order.delete')
  const { orders } = await collections()
  const r = await orders.deleteOne({ _id: toObjectId(id) })
  if (!r.deletedCount) throw notFound('Đơn hàng')
}

/** Số đơn đang ở trạng thái Mới (số đếm cạnh mục Đơn hàng trên menu quản trị) */
export async function countNewOrders(actor: Actor) {
  assertCan(actor, 'order.read')
  const { orders } = await collections()
  return orders.countDocuments({ status: 'moi' })
}

/** Mã đơn website mới nhất – admin so với lần hỏi trước để biết có đơn khách vừa đặt (thông báo + làm mới danh sách) */
export async function latestWebOrderCode(actor: Actor) {
  assertCan(actor, 'order.read')
  const { orders } = await collections()
  const o = await orders.findOne({ channel: 'web' }, { sort: { createdAt: -1 }, projection: { code: 1 } })
  return o?.code ?? null
}

export async function orderStats(actor: Actor, now = new Date()) {
  assertCan(actor, 'order.read')
  const { orders } = await collections()
  const today = vnDateKey(now)
  const tomorrow = vnDateKey(new Date(now.getTime() + 86_400_000))
  const open = { $nin: ['hoan-tat', 'huy'] as OrderStatus[] }
  // 1 lượt hỏi DB cho cả 4 số liệu (trang Tổng quan cần nhanh)
  const [r] = await orders
    .aggregate<{ newCount: { n: number }[]; byDay: { _id: string; n: number }[]; upcoming: OrderDoc[] }>([
      { $match: { $or: [{ status: 'moi' }, { deliveryDate: { $in: [today, tomorrow] }, status: open }] } },
      {
        $facet: {
          newCount: [{ $match: { status: 'moi' } }, { $count: 'n' }],
          byDay: [{ $match: { deliveryDate: { $in: [today, tomorrow] }, status: open } }, { $group: { _id: '$deliveryDate', n: { $sum: 1 } } }],
          upcoming: [{ $match: { deliveryDate: { $in: [today, tomorrow] }, status: open } }, { $sort: { deliveryDate: 1, slot: 1 } }, { $limit: 12 }],
        },
      },
    ])
    .toArray()
  const day = (k: string) => r?.byDay.find((d) => d._id === k)?.n ?? 0
  return { newCount: r?.newCount[0]?.n ?? 0, todayCount: day(today), tomorrowCount: day(tomorrow), upcoming: r?.upcoming ?? [], today, tomorrow }
}

/* ───────── Doanh thu (REQUIREMENTS F14c) ───────── */

/** Cộng/trừ ngày trên khóa YYYY-MM-DD (không phụ thuộc múi giờ máy chủ) */
const addDays = (key: string, n: number) => new Date(Date.parse(`${key}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)

export type RevenueBucket = { key: string; label: string; from: string; to: string; revenue: number; orders: number }

/**
 * Doanh thu = tổng tạm tính (giá hàng, chưa gồm phí giao, chưa trừ ưu đãi) của đơn Hoàn tất, theo ngày giao.
 * Trả: 4 ngày (hôm nay + 3 ngày trước) và tuần (từ thứ Hai), tháng, quý, năm hiện tại.
 */
export async function revenueStats(actor: Actor, now = new Date()) {
  assertCan(actor, 'revenue.read')
  const today = vnDateKey(now)
  const [y, m] = today.split('-').map(Number)
  const weekday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7 // 0 = thứ Hai
  const pad = (n: number) => String(n).padStart(2, '0')
  const monthEnd = (yy: number, mm: number) => new Date(Date.UTC(yy, mm, 0)).toISOString().slice(0, 10) // mm: 1–12
  const q = Math.floor((m - 1) / 3)
  const periods = [
    { key: 'week', label: 'Tuần này', from: addDays(today, -weekday), to: addDays(today, 6 - weekday) },
    { key: 'month', label: `Tháng ${m}`, from: `${y}-${pad(m)}-01`, to: monthEnd(y, m) },
    { key: 'quarter', label: `Quý ${q + 1}`, from: `${y}-${pad(q * 3 + 1)}-01`, to: monthEnd(y, q * 3 + 3) },
    { key: 'year', label: `Năm ${y}`, from: `${y}-01-01`, to: `${y}-12-31` },
  ]
  const days = [0, 1, 2, 3].map((i) => {
    const key = addDays(today, -i)
    return { key, label: i === 0 ? 'Hôm nay' : i === 1 ? 'Hôm qua' : `${i} ngày trước`, from: key, to: key }
  })
  const from = [periods[0].from, `${y}-01-01`, days[3].from].sort()[0]
  const to = [periods[0].to, `${y}-12-31`].sort().at(-1)!

  const { orders } = await collections()
  const rows = await orders
    .aggregate<{ _id: string; revenue: number; orders: number }>([
      { $match: { status: 'hoan-tat', deliveryDate: { $gte: from, $lte: to } } },
      { $group: { _id: '$deliveryDate', revenue: { $sum: '$subtotal' }, orders: { $sum: 1 } } },
    ])
    .toArray()
  const sum = (b: { key: string; label: string; from: string; to: string }): RevenueBucket => {
    const inRange = rows.filter((r) => r._id >= b.from && r._id <= b.to)
    return { ...b, revenue: inRange.reduce((s, r) => s + r.revenue, 0), orders: inRange.reduce((s, r) => s + r.orders, 0) }
  }
  return { days: days.map(sum), periods: periods.map(sum) }
}

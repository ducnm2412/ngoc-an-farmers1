import { ObjectId } from 'mongodb'
import { collections } from '@/lib/db'
import { AppError, isDuplicateKey, notFound } from '@/lib/errors'
import { assertCan, type Actor } from '@/lib/auth/permissions'
import { revalidateFe } from '@/lib/revalidate'
import { slugify } from '@/lib/shared'
import { categorySchema, occasionSchema, subcategorySchema } from '@/schemas/catalog'
import { parse } from '@/schemas/parse'
import { assertMediaExist } from './media'

/* ───────────── Nhóm hàng: đúng 6 nhóm (AGENTS §3) – chỉ sửa, không có thao tác tạo/xóa ───────────── */

export async function listCategories() {
  const { categories } = await collections()
  return categories.find().sort({ order: 1 }).toArray()
}

export async function getCategory(slug: string) {
  const { categories } = await collections()
  const doc = await categories.findOne({ slug })
  if (!doc) throw notFound('Nhóm hàng')
  return doc
}

export async function updateCategory(actor: Actor, slug: string, input: unknown) {
  assertCan(actor, 'category.write')
  const data = parse(categorySchema, input)
  await assertMediaExist([data.image], 'image')
  const { categories } = await collections()
  // Ghi chú trống / bỏ HOT → xóa trường; không để 1 trường vừa trong $set vừa trong $unset (MongoDB báo xung đột)
  const { note, hot, ...rest } = data
  const set = { ...rest, updatedAt: new Date(), ...(note ? { note } : {}), ...(hot ? { hot: true } : {}) }
  const unset = { ...(note ? {} : { note: '' as const }), ...(hot ? {} : { hot: '' as const }) }
  const r = await categories.updateOne({ slug }, { $set: set, $unset: unset })
  if (!r.matchedCount) throw notFound('Nhóm hàng')
  await revalidateFe('catalog', 'home-hero')
}

/* ───────────── Nhóm con ───────────── */

export async function listSubcategories() {
  const { subcategories } = await collections()
  return subcategories.find().sort({ category: 1, order: 1 }).toArray()
}

async function assertCategory(slug: string, field = 'category') {
  const { categories } = await collections()
  if (!(await categories.findOne({ slug }))) throw new AppError('Nhóm không tồn tại.', 400, { [field]: 'Nhóm không tồn tại' })
}

async function uniqueSlug(coll: 'subcategories' | 'occasions' | 'products', wanted: string) {
  const c = (await collections())[coll]
  const base = wanted || 'muc'
  for (let i = 1; ; i++) {
    const slug = i === 1 ? base : `${base}-${i}`
    if (!(await c.findOne({ slug }, { projection: { _id: 1 } }))) return slug
  }
}
export { uniqueSlug }

/**
 * Nhóm con cha: cùng nhóm, chỉ 1 cấp (cha không có cha; nhóm con đang có nhóm con thì không được có cha).
 * `self` = slug nhóm con đang sửa (bỏ trống khi tạo mới).
 */
async function assertParent(category: string, parent: string | undefined, self?: string) {
  if (!parent) return
  const { subcategories } = await collections()
  const bad = (msg: string) => new AppError(msg, 400, { parent: msg })
  if (parent === self) throw bad('Nhóm con không thể là cha của chính nó')
  const p = await subcategories.findOne({ slug: parent })
  if (!p || p.category !== category) throw bad('Nhóm con cha phải thuộc cùng nhóm')
  if (p.parent) throw bad('Chỉ chia 1 cấp: nhóm con cha không được nằm dưới nhóm con khác')
  if (self && (await subcategories.countDocuments({ parent: self }))) throw bad('Nhóm con này đang có nhóm con bên dưới nên không đặt nhóm cha được')
}

export async function createSubcategory(actor: Actor, input: unknown) {
  assertCan(actor, 'subcategory.write')
  const data = parse(subcategorySchema, input)
  await assertCategory(data.category)
  await assertParent(data.category, data.parent)
  const { subcategories } = await collections()
  const slug = data.slug ?? (await uniqueSlug('subcategories', slugify(data.name)))
  try {
    await subcategories.insertOne({
      _id: new ObjectId(),
      slug,
      name: data.name,
      category: data.category,
      ...(data.parent ? { parent: data.parent } : {}),
      order: data.order,
      ...(data.hot ? { hot: true } : {}),
      updatedAt: new Date(),
    })
  } catch (err) {
    if (isDuplicateKey(err)) throw new AppError('Slug đã được dùng.', 409, { slug: 'Slug đã được dùng' })
    throw err
  }
  await revalidateFe('catalog')
  return slug
}

/** Đổi tên, thứ tự, nhóm con cha. Slug và nhóm khóa sau khi tạo (sản phẩm tham chiếu theo slug). */
export async function updateSubcategory(actor: Actor, slug: string, input: unknown) {
  assertCan(actor, 'subcategory.write')
  const data = parse(subcategorySchema.omit({ slug: true, category: true }), input)
  const { subcategories } = await collections()
  const cur = await subcategories.findOne({ slug })
  if (!cur) throw notFound('Nhóm con')
  await assertParent(cur.category, data.parent, slug)
  const set = { name: data.name, order: data.order, updatedAt: new Date(), ...(data.parent ? { parent: data.parent } : {}), ...(data.hot ? { hot: true } : {}) }
  const unset = { ...(data.parent ? {} : { parent: '' as const }), ...(data.hot ? {} : { hot: '' as const }) }
  await subcategories.updateOne({ slug }, Object.keys(unset).length ? { $set: set, $unset: unset } : { $set: set })
  await revalidateFe('catalog')
}

export async function deleteSubcategory(actor: Actor, slug: string) {
  assertCan(actor, 'subcategory.write')
  const { subcategories, products } = await collections()
  const children = await subcategories.countDocuments({ parent: slug })
  if (children) throw new AppError(`Còn ${children} nhóm con nằm dưới nhóm con này. Chuyển hoặc xóa các nhóm con đó trước.`, 409)
  const used = await products.countDocuments({ $or: [{ sub: slug }, { 'alsoIn.sub': slug }] })
  if (used) throw new AppError(`Còn ${used} sản phẩm thuộc nhóm con này. Chuyển các sản phẩm đó sang nhóm con khác trước khi xóa.`, 409)
  const r = await subcategories.deleteOne({ slug })
  if (!r.deletedCount) throw notFound('Nhóm con')
  await revalidateFe('catalog')
}

/* ───────────── Dịp tặng ───────────── */

export async function listOccasions() {
  const { occasions } = await collections()
  return occasions.find().sort({ order: 1 }).toArray()
}

export async function createOccasion(actor: Actor, input: unknown) {
  assertCan(actor, 'occasion.write')
  const data = parse(occasionSchema, input)
  const { occasions } = await collections()
  const slug = data.slug ?? (await uniqueSlug('occasions', slugify(data.label)))
  try {
    await occasions.insertOne({ _id: new ObjectId(), slug, label: data.label, note: data.note, solemn: data.solemn, order: data.order, updatedAt: new Date() })
  } catch (err) {
    if (isDuplicateKey(err)) throw new AppError('Slug đã được dùng.', 409, { slug: 'Slug đã được dùng' })
    throw err
  }
  await revalidateFe('catalog')
  return slug
}

export async function updateOccasion(actor: Actor, slug: string, input: unknown) {
  assertCan(actor, 'occasion.write')
  const data = parse(occasionSchema.omit({ slug: true }), input)
  const { occasions } = await collections()
  const r = await occasions.updateOne({ slug }, { $set: { ...data, updatedAt: new Date() } })
  if (!r.matchedCount) throw notFound('Dịp tặng')
  await revalidateFe('catalog')
}

export async function deleteOccasion(actor: Actor, slug: string) {
  assertCan(actor, 'occasion.write')
  const { occasions, products } = await collections()
  const used = await products.countDocuments({ occasions: slug })
  if (used) throw new AppError(`Còn ${used} sản phẩm gắn dịp này. Bỏ dịp khỏi các sản phẩm đó trước khi xóa.`, 409)
  const r = await occasions.deleteOne({ slug })
  if (!r.deletedCount) throw notFound('Dịp tặng')
  await revalidateFe('catalog')
}

import fs from 'fs'
import os from 'os'
import path from 'path'
import { ObjectId } from 'mongodb'
import { beforeEach, describe, expect, it } from 'vitest'
import { collections } from '@/lib/db'
import { classifyGiftType, suggestRecipients } from '@/lib/giftClassify'
import { GIFT_TYPES } from '@/lib/shared'
import { createProduct, getProduct, listProducts, updateProduct } from '@/services/products'
import { createSubcategory, deleteSubcategory, updateSubcategory } from '@/services/taxonomy'
import { publicCatalog } from '@/services/public'
import { giftTypesCsv, migrateGiftTypes } from '@/seed/giftTypes'
import { ADMIN, STAFF, productInput, seedBasics } from './helpers'

let imageId: string
beforeEach(async () => {
  ;({ imageId } = await seedBasics())
})

/** 4 nhóm con loại quà như sau khi chạy migrate:loai-qua */
async function seedGiftTypes() {
  const { subcategories } = await collections()
  await subcategories.insertMany(
    GIFT_TYPES.map((t) => ({ _id: new ObjectId(), slug: t.slug, name: t.name, category: 'qua-tang', ...('hot' in t ? { hot: t.hot } : {}), order: t.order, updatedAt: new Date() })),
  )
}

describe('Quà tặng: gói theo giá (trường goi)', () => {
  it('tính gói cho nhóm chính và nhóm phụ Quà tặng; không đụng tới nhóm con; bỏ gói khi không thuộc Quà tặng hoặc chưa có giá', async () => {
    await seedGiftTypes()
    const gift = (price: number | string, over: Record<string, unknown> = {}) =>
      createProduct(STAFF, productInput(imageId, { category: 'qua-tang', price, ...over })).then(getProduct)
    expect((await gift(499999)).goi).toBe('goi-tieu-chuan')
    expect((await gift(500000)).goi).toBe('goi-pho-thong')
    const mam = await gift(1200000, { sub: 'qua-mam-dang-le' })
    expect(mam).toMatchObject({ goi: 'goi-cao-cap', sub: 'qua-mam-dang-le' })
    expect((await gift(2500000)).goi).toBe('goi-vip')
    expect((await gift('')).goi).toBeUndefined()

    const plant = await getProduct(
      await createProduct(STAFF, productInput(imageId, { category: 'dung-cu-trong-cay', price: 180000, alsoIn: [{ category: 'qua-tang', sub: 'qua-lang-hoa' }] })),
    )
    expect(plant).toMatchObject({ goi: 'goi-tieu-chuan', alsoIn: [{ category: 'qua-tang', sub: 'qua-lang-hoa' }] })

    const flower = await getProduct(await createProduct(STAFF, productInput(imageId)))
    expect(flower.goi).toBeUndefined()

    // Bỏ nhóm phụ Quà tặng → gói bị gỡ
    await updateProduct(STAFF, plant._id.toHexString(), productInput(imageId, { category: 'dung-cu-trong-cay', price: 180000, alsoIn: [] }))
    expect((await getProduct(plant._id.toHexString())).goi).toBeUndefined()
  })
})

describe('Quà tặng: dành tặng (recipients)', () => {
  it('chỉ giữ cho sản phẩm Quà tặng, bỏ trùng; id lạ bị từ chối', async () => {
    const gift = await getProduct(
      await createProduct(ADMIN, productInput(imageId, { category: 'qua-tang', recipients: ['thay-co', 'ban-be', 'thay-co'] })),
    )
    expect(gift.recipients).toEqual(['thay-co', 'ban-be'])
    const viaAlso = await getProduct(
      await createProduct(ADMIN, productInput(imageId, { category: 'thuc-duong', alsoIn: [{ category: 'qua-tang' }], recipients: ['ba-me'] })),
    )
    expect(viaAlso.recipients).toEqual(['ba-me'])
    const flower = await getProduct(await createProduct(ADMIN, productInput(imageId, { recipients: ['ban-be'] })))
    expect(flower.recipients).toBeUndefined()
    await expect(createProduct(ADMIN, productInput(imageId, { category: 'qua-tang', recipients: ['sep'] }))).rejects.toMatchObject({ status: 400 })

    // Bỏ hết người nhận → xóa trường
    await updateProduct(ADMIN, gift._id.toHexString(), productInput(imageId, { category: 'qua-tang', recipients: [] }))
    expect((await getProduct(gift._id.toHexString())).recipients).toBeUndefined()
  })

  it('API công khai trả goi, recipients (khi có), parent và cờ HOT của nhóm con', async () => {
    await seedGiftTypes()
    await updateSubcategory(ADMIN, 'qua-mam-dang-le', { name: 'Mâm lễ', order: 4, parent: 'qua-lang-hoa' })
    await createProduct(ADMIN, productInput(imageId, { name: 'Giỏ quà', category: 'qua-tang', sub: 'qua-lang-hoa', price: 650000, recipients: ['nguoi-than'] }))
    const cat = await publicCatalog()
    const gifts = cat.categories.find((c) => c.id === 'qua-tang')
    expect(gifts?.subs).toEqual([
      { id: 'qua-thuc-duong', name: 'Gói quà thực dưỡng', hot: true },
      { id: 'qua-hoa-bo', name: 'Hoa bó' },
      { id: 'qua-lang-hoa', name: 'Lẵng hoa' },
      { id: 'qua-mam-dang-le', name: 'Mâm lễ', parent: 'qua-lang-hoa' },
    ])
    expect(cat.products.find((p) => p.slug === 'gio-qua')).toMatchObject({ goi: 'goi-pho-thong', recipients: ['nguoi-than'], sub: 'qua-lang-hoa' })
    expect(cat.products.find((p) => p.slug === 'bo-hong-do')).toBeUndefined()
    await createProduct(ADMIN, productInput(imageId))
    const flower = (await publicCatalog()).products.find((p) => p.slug === 'bo-hong-do')
    expect(flower).not.toHaveProperty('goi')
    expect(flower).not.toHaveProperty('recipients')
  })
})

describe('Nhóm con cha (1 cấp)', () => {
  it('cha phải cùng nhóm, không lồng 2 cấp, không tự làm cha; xóa cha còn con → 409', async () => {
    await createSubcategory(ADMIN, { slug: 'qua-hoa-trai-cay', name: 'Hoa & trái cây', category: 'qua-tang', order: 1 })
    await createSubcategory(ADMIN, { slug: 'qua-mam-dang-le', name: 'Mâm dâng lễ', category: 'qua-tang', parent: 'qua-hoa-trai-cay', order: 2 })
    await expect(createSubcategory(ADMIN, { name: 'Sai nhóm', category: 'hoa-tuoi', parent: 'qua-hoa-trai-cay', order: 3 })).rejects.toMatchObject({
      status: 400,
      fieldErrors: { parent: expect.any(String) },
    })
    await expect(createSubcategory(ADMIN, { name: 'Hai cấp', category: 'qua-tang', parent: 'qua-mam-dang-le', order: 3 })).rejects.toMatchObject({ status: 400 })
    await expect(updateSubcategory(ADMIN, 'qua-hoa-trai-cay', { name: 'Hoa & trái cây', order: 1, parent: 'qua-hoa-trai-cay' })).rejects.toMatchObject({ status: 400 })
    // Nhóm con đang có con thì không đặt cha được
    await createSubcategory(ADMIN, { slug: 'qua-khac', name: 'Khác', category: 'qua-tang', order: 5 })
    await expect(updateSubcategory(ADMIN, 'qua-hoa-trai-cay', { name: 'Hoa & trái cây', order: 1, parent: 'qua-khac' })).rejects.toMatchObject({ status: 400 })

    await expect(deleteSubcategory(ADMIN, 'qua-hoa-trai-cay')).rejects.toMatchObject({ status: 409 })
    // Gỡ cha → xóa được
    await updateSubcategory(ADMIN, 'qua-mam-dang-le', { name: 'Mâm dâng lễ', order: 2, parent: '' })
    const { subcategories } = await collections()
    expect((await subcategories.findOne({ slug: 'qua-mam-dang-le' }))?.parent).toBeUndefined()
    await deleteSubcategory(ADMIN, 'qua-hoa-trai-cay')
  })

  it('lọc sản phẩm theo nhóm con gồm cả sản phẩm ở nhóm con bên dưới (nhóm chính và nhóm phụ)', async () => {
    await seedGiftTypes()
    await updateSubcategory(ADMIN, 'qua-mam-dang-le', { name: 'Mâm lễ', order: 4, parent: 'qua-lang-hoa' })
    await createProduct(ADMIN, productInput(imageId, { name: 'Giỏ trái cây', category: 'qua-tang', sub: 'qua-lang-hoa' }))
    await createProduct(ADMIN, productInput(imageId, { name: 'Mâm ngũ quả', category: 'qua-tang', sub: 'qua-mam-dang-le' }))
    await createProduct(ADMIN, productInput(imageId, { name: 'Mâm hoa', category: 'hoa-tuoi', alsoIn: [{ category: 'qua-tang', sub: 'qua-mam-dang-le' }] }))
    await createProduct(ADMIN, productInput(imageId, { name: 'Trà sen', category: 'qua-tang', sub: 'qua-thuc-duong' }))
    const names = async (sub: string) => (await listProducts({ sub })).items.map((p) => p.name).sort()
    expect(await names('qua-lang-hoa')).toEqual(['Giỏ trái cây', 'Mâm hoa', 'Mâm ngũ quả'])
    expect(await names('qua-mam-dang-le')).toEqual(['Mâm hoa', 'Mâm ngũ quả'])
    expect(await names('qua-thuc-duong')).toEqual(['Trà sen'])
  })
})

describe('Gợi ý loại quà và người nhận', () => {
  it('phân loại theo tên và dịp', () => {
    expect(classifyGiftType({ name: 'Mâm ngũ quả Bình An', occasions: ['sinh-nhat'] }).sub).toBe('qua-mam-dang-le')
    expect(classifyGiftType({ name: 'Giỏ lễ Thành Kính', occasions: ['cung-le', 'dam-gio'] }).sub).toBe('qua-mam-dang-le')
    expect(classifyGiftType({ name: 'Giỏ lễ', occasions: ['cung-le', 'sinh-nhat'] }).sub).toBe('qua-lang-hoa')
    expect(classifyGiftType({ name: 'Hộp quà Nông Sản Việt', occasions: [] }).sub).toBe('qua-thuc-duong')
    expect(classifyGiftType({ name: 'Set mật ong rừng', occasions: [] }).sub).toBe('qua-thuc-duong')
    expect(classifyGiftType({ name: 'Trà sen Tây Hồ', occasions: [] }).sub).toBe('qua-thuc-duong')
    expect(classifyGiftType({ name: 'Hộp quà trái cây Nơ Đỏ', occasions: [] }).sub).toBe('qua-lang-hoa')
    expect(classifyGiftType({ name: 'Hộp quà hoa và hạt', occasions: [] }).sub).toBe('qua-lang-hoa')
    expect(classifyGiftType({ name: 'Bó hồng đỏ', occasions: [] }).sub).toBe('qua-hoa-bo')
    // "bóng" không phải "bó"
    expect(classifyGiftType({ name: 'Giỏ hoa bóng bay', occasions: [] }).sub).toBe('qua-lang-hoa')
    // "khoai" không bị coi là "hoa"
    expect(classifyGiftType({ name: 'Hộp quà khoai lang sấy', occasions: [] }).sub).toBe('qua-thuc-duong')
    expect(classifyGiftType({ name: 'HỘP QUÀ YẾN SÀO', occasions: [] }).sub).toBe('qua-thuc-duong')
    // Chữ dạng dấu tách rời (NFD) vẫn nhận ra
    expect(classifyGiftType({ name: 'Mâm lễ'.normalize('NFD'), occasions: [] }).sub).toBe('qua-mam-dang-le')
    expect(classifyGiftType({ name: 'Giỏ trái cây quà biếu', occasions: ['chuc-mung'] })).toEqual({ sub: 'qua-lang-hoa', rule: 'mặc định' })
  })

  it('gợi ý người nhận theo thứ tự GIFT_RECIPIENTS; mâm lễ không gợi ý', () => {
    expect(suggestRecipients({ name: 'Giỏ trái cây', occasions: ['sinh-nhat', 'chuc-mung'] })).toEqual(['ban-be', 'nguoi-than', 'doi-tac'])
    expect(suggestRecipients({ name: 'Hộp quà tri ân', occasions: [] })).toEqual(['thay-co'])
    expect(suggestRecipients({ name: 'Giỏ quà biếu ba mẹ', occasions: ['20-11'] })).toEqual(['thay-co', 'ba-me'])
    expect(suggestRecipients({ name: 'Lẵng hoa khai trương', occasions: [] })).toEqual(['doi-tac'])
    expect(suggestRecipients({ name: 'Hộp quà cho người yêu', occasions: ['tot-nghiep'] })).toEqual(['ban-be', 'nguoi-than'])
    expect(suggestRecipients({ name: 'Giỏ quà', occasions: ['8-3'] })).toEqual(['nguoi-than'])
    expect(suggestRecipients({ name: 'Mâm ngũ quả', occasions: ['sinh-nhat'] })).toEqual([])
    expect(suggestRecipients({ name: 'Giỏ cúng', occasions: ['cung-le'] })).toEqual([])
    expect(suggestRecipients({ name: 'Bánh ngọt', occasions: [] })).toEqual([])
  })
})

describe('migrate:loai-qua', () => {
  const base = {
    unit: 'giỏ',
    short: 'x',
    description: 'x',
    certs: [],
    ocopCertified: false,
    certSample: false,
    homemade: false,
    featured: false,
    signature: false,
    active: true,
    needsRealPhoto: false,
    sortOrder: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  async function seedOld() {
    const c = await collections()
    await c.subcategories.insertMany(
      ['goi-tieu-chuan', 'goi-pho-thong', 'goi-cao-cap', 'goi-vip'].map((slug, i) => ({ _id: new ObjectId(), slug, name: slug, category: 'qua-tang', order: i + 1, updatedAt: new Date() })),
    )
    await c.subcategories.insertOne({ _id: new ObjectId(), slug: 'cay-xanh', name: 'Cây xanh', category: 'dung-cu-trong-cay', order: 1, updatedAt: new Date() })
    const p = (slug: string, name: string, extra: Record<string, unknown>) => ({ ...base, _id: new ObjectId(), slug, name, images: [imageId], occasions: [], alsoIn: [], ...extra })
    await c.products.insertMany([
      p('mam', 'Mâm ngũ quả Bình An', { category: 'qua-tang', sub: 'goi-pho-thong', price: 750000, occasions: ['cung-le'] }),
      p('gio', 'Giỏ trái cây sinh nhật', { category: 'qua-tang', sub: 'goi-tieu-chuan', price: 420000, occasions: ['sinh-nhat'] }),
      p('hop', 'Hộp quà mật ong', { category: 'qua-tang', sub: 'goi-vip', price: null, recipients: ['doi-tac'] }),
      p('tra', 'Trà sen', { category: 'thuc-duong', price: 90000 }),
      p('cay', 'Cây kim tiền', { category: 'dung-cu-trong-cay', sub: 'cay-xanh', price: 3000000, alsoIn: [{ category: 'qua-tang', sub: 'goi-vip' }] }),
      p('chau', 'Chậu gốm', { category: 'dung-cu-trong-cay', price: 100000 }),
      p('hoa', 'Bó hồng', { category: 'hoa-tuoi', price: 300000, alsoIn: [{ category: 'qua-tang', sub: 'goi-tieu-chuan' }] }),
    ] as never)
    return c
  }

  it('mặc định chạy thử: không ghi gì, vẫn có báo cáo', async () => {
    const c = await seedOld()
    const r = await migrateGiftTypes()
    expect(r).toMatchObject({ apply: false, subcategoriesUpserted: 4, products: 6, changed: 6, removedSubcategories: ['goi-tieu-chuan', 'goi-pho-thong', 'goi-cao-cap', 'goi-vip'] })
    expect((await c.products.findOne({ slug: 'mam' }))?.sub).toBe('goi-pho-thong')
    expect(await c.subcategories.countDocuments({ category: 'qua-tang' })).toBe(4)
    expect(await c.subcategories.findOne({ slug: 'qua-mam-dang-le' })).toBeNull()
    const csv = giftTypesCsv(r.rows)
    expect(csv.split('\n')[0]).toBe('﻿slug,name,price,old sub,new sub,goi,recipients,rule')
    expect(csv).toContain('mam,Mâm ngũ quả Bình An,750000,goi-pho-thong,qua-mam-dang-le,goi-pho-thong,,')
    // Ghi file như CLI
    const file = path.join(os.tmpdir(), `loai-qua-${Date.now()}.csv`)
    fs.writeFileSync(file, csv)
    expect(fs.readFileSync(file, 'utf8').split('\n').length).toBe(r.rows.length + 2)
    fs.rmSync(file)
  })

  it('--apply: chuyển nhóm con, tính gói, gợi ý người nhận, thêm nhóm phụ, gỡ cây xanh, xóa gói cũ; chạy lại không đổi gì', async () => {
    const c = await seedOld()
    const r = await migrateGiftTypes({ apply: true })
    expect(r).toMatchObject({ changed: 6, subcategoriesUpserted: 4 })
    const get = (slug: string) => c.products.findOne({ slug })
    expect(await get('mam')).toMatchObject({ sub: 'qua-mam-dang-le', goi: 'goi-pho-thong' })
    expect((await get('mam'))?.recipients).toBeUndefined()
    expect(await get('gio')).toMatchObject({ sub: 'qua-lang-hoa', goi: 'goi-tieu-chuan', recipients: ['ban-be', 'nguoi-than'] })
    const hop = await get('hop')
    expect(hop).toMatchObject({ sub: 'qua-thuc-duong', recipients: ['doi-tac'] })
    expect(hop?.goi).toBeUndefined()
    expect(await get('tra')).toMatchObject({ alsoIn: [{ category: 'qua-tang', sub: 'qua-thuc-duong' }], goi: 'goi-tieu-chuan' })
    // Cây xanh không còn thuộc Quà tặng (21/12/2026)
    const cay = await get('cay')
    expect(cay).toMatchObject({ sub: 'cay-xanh', alsoIn: [] })
    expect(cay?.goi).toBeUndefined()
    expect(await get('hoa')).toMatchObject({ alsoIn: [{ category: 'qua-tang', sub: 'qua-hoa-bo' }], goi: 'goi-tieu-chuan' })
    expect((await get('chau'))?.alsoIn).toEqual([])
    expect((await c.subcategories.find({ category: 'qua-tang' }).sort({ order: 1 }).toArray()).map((s) => [s.slug, s.name, s.hot])).toEqual([
      ['qua-thuc-duong', 'Gói quà thực dưỡng', true],
      ['qua-hoa-bo', 'Hoa bó', undefined],
      ['qua-lang-hoa', 'Lẵng hoa', undefined],
      ['qua-mam-dang-le', 'Mâm lễ', undefined],
    ])
    expect(await migrateGiftTypes({ apply: true })).toMatchObject({ changed: 0, subcategoriesUpserted: 0, removedSubcategories: [] })
  })

  it('giữ loại quà quản trị đã chọn; dừng nếu nhóm con cũ còn bị dùng', async () => {
    const c = await seedOld()
    await migrateGiftTypes({ apply: true })
    await c.products.updateOne({ slug: 'gio' }, { $set: { sub: 'qua-thuc-duong' } })
    expect(await migrateGiftTypes({ apply: true })).toMatchObject({ changed: 0 })
    expect((await c.products.findOne({ slug: 'gio' }))?.sub).toBe('qua-thuc-duong')

    // Nhóm con lạ của Quà tặng được một sản phẩm nhóm khác dùng làm nhóm con chính → không xóa được
    await c.subcategories.insertOne({ _id: new ObjectId(), slug: 'qua-la', name: 'Lạ', category: 'qua-tang', order: 9, updatedAt: new Date() })
    await c.products.updateOne({ slug: 'chau' }, { $set: { sub: 'qua-la' } })
    await expect(migrateGiftTypes()).rejects.toThrow(/chau/)
    expect(await c.subcategories.findOne({ slug: 'qua-la' })).not.toBeNull()
  })
})

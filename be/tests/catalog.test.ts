import { beforeEach, describe, expect, it } from 'vitest'
import { collections } from '@/lib/db'
import { createProduct, deleteProduct, getProduct, listProducts, setProductActive, updateProduct } from '@/services/products'
import { createSubcategory, deleteOccasion, deleteSubcategory, updateCategory } from '@/services/taxonomy'
import { saveContent } from '@/services/content'
import { publicCatalog } from '@/services/public'
import { ADMIN, STAFF, productInput, seedBasics } from './helpers'

let imageId: string
beforeEach(async () => {
  ;({ imageId } = await seedBasics())
})

describe('Sản phẩm', () => {
  it('tạo sản phẩm, tự sinh slug không dấu và không trùng', async () => {
    const a = await createProduct(STAFF, productInput(imageId, { name: 'Bó hồng Đà Lạt' }))
    const b = await createProduct(STAFF, productInput(imageId, { name: 'Bó hồng Đà Lạt' }))
    expect((await getProduct(a)).slug).toBe('bo-hong-da-lat')
    expect((await getProduct(b)).slug).toBe('bo-hong-da-lat-2')
  })

  it('giá để trống = liên hệ báo giá (null); giá âm hoặc lẻ bị từ chối', async () => {
    const id = await createProduct(ADMIN, productInput(imageId, { price: '' }))
    expect((await getProduct(id)).price).toBeNull()
    await expect(createProduct(ADMIN, productInput(imageId, { price: -1 }))).rejects.toMatchObject({ fieldErrors: { price: expect.any(String) } })
    await expect(createProduct(ADMIN, productInput(imageId, { price: 1.5 }))).rejects.toMatchObject({ status: 400 })
  })

  it('chứng nhận chỉ cho nhóm thực dưỡng; trái cây chỉ "Đặc sản vùng miền"', async () => {
    await expect(createProduct(ADMIN, productInput(imageId, { certs: ['ocop'] }))).rejects.toMatchObject({
      fieldErrors: { certs: 'Chỉ nhóm Sản phẩm thực dưỡng được gắn chứng nhận' },
    })
    await expect(createProduct(ADMIN, productInput(imageId, { category: 'trai-cay-tuoi', certs: ['vietgap'] }))).rejects.toMatchObject({
      status: 400,
    })
    await expect(createProduct(ADMIN, productInput(imageId, { category: 'trai-cay-tuoi', certs: ['dac-san-vung-mien'] }))).resolves.toBeTruthy()
    await expect(createProduct(ADMIN, productInput(imageId, { category: 'thuc-duong', certs: ['ocop', 'vietgap'] }))).resolves.toBeTruthy()
  })

  it('nhóm con phải thuộc nhóm đã chọn; ảnh phải có trong thư viện', async () => {
    await expect(createProduct(ADMIN, productInput(imageId, { category: 'trai-cay-tuoi', sub: 'hong-mot-bong' }))).rejects.toMatchObject({
      fieldErrors: { sub: 'Nhóm con không thuộc nhóm đã chọn' },
    })
    await expect(createProduct(ADMIN, productInput('0123456789abcdef01234567'))).rejects.toMatchObject({ status: 400 })
  })

  it('nhân viên sửa và ẩn được nhưng không xóa được sản phẩm', async () => {
    const id = await createProduct(STAFF, productInput(imageId))
    await updateProduct(STAFF, id, productInput(imageId, { price: 400000, slug: 'bo-hong-do' }))
    await setProductActive(STAFF, id, false)
    expect(await getProduct(id)).toMatchObject({ price: 400000, active: false })
    await expect(deleteProduct(STAFF, id)).rejects.toMatchObject({ status: 403 })
    await deleteProduct(ADMIN, id)
    expect((await listProducts()).total).toBe(0)
  })

  it('API công khai chỉ trả sản phẩm đang hiện, đúng kiểu fe', async () => {
    const shown = await createProduct(ADMIN, productInput(imageId, { sub: 'hong-mot-bong' }))
    const hidden = await createProduct(ADMIN, productInput(imageId, { name: 'Ẩn' }))
    await setProductActive(ADMIN, hidden, false)
    const cat = await publicCatalog()
    expect(cat.categories).toHaveLength(6)
    expect(cat.categories[0]).toMatchObject({ id: 'hoa-tuoi', subs: [{ id: 'hong-mot-bong', name: 'Hồng một bông' }] })
    expect(cat.categories[1]).not.toHaveProperty('subs')
    expect(cat.products.map((p) => p.id)).toEqual([shown])
    expect(cat.products[0]).toMatchObject({
      slug: 'bo-hong-do',
      sub: 'hong-mot-bong',
      price: 350000,
      ocopCertified: false,
      images: ['http://localhost:3001/media/test.webp'],
    })
    expect(cat.occasions.find((o) => o.id === 'cung-le')).toMatchObject({ solemn: true })
  })
})

describe('Danh mục', () => {
  it('nhóm hàng: nhân viên sửa được; không có cách tạo thêm nhóm', async () => {
    await updateCategory(STAFF, 'hoa-tuoi', { name: 'Hoa tươi mới', hint: 'gợi ý', slogan: 'yeuThuong', icon: 'flowers', image: imageId })
    const { categories } = await collections()
    expect(await categories.countDocuments()).toBe(6)
    expect((await categories.findOne({ slug: 'hoa-tuoi' }))?.name).toBe('Hoa tươi mới')
  })

  it('nhóm hàng: lưu được khi ô ghi chú để trống (xóa ghi chú cũ)', async () => {
    const base = { name: 'Hoa tươi', hint: 'gợi ý', slogan: 'yeuThuong', icon: 'flowers', image: imageId }
    await updateCategory(STAFF, 'hoa-tuoi', { ...base, note: 'ghi chú' })
    await updateCategory(STAFF, 'hoa-tuoi', { ...base, note: '' })
    const { categories } = await collections()
    expect((await categories.findOne({ slug: 'hoa-tuoi' }))?.note).toBeUndefined()
  })

  it('nhóm hàng: bật/tắt nhãn HOT, API công khai chỉ trả hot khi bật', async () => {
    const base = { name: 'Hoa tươi', hint: 'gợi ý', slogan: 'yeuThuong', icon: 'flowers', image: imageId }
    await updateCategory(STAFF, 'hoa-tuoi', { ...base, hot: true })
    expect((await publicCatalog()).categories[0]).toMatchObject({ id: 'hoa-tuoi', hot: true })
    await updateCategory(STAFF, 'hoa-tuoi', { ...base, hot: false })
    const { categories } = await collections()
    expect((await categories.findOne({ slug: 'hoa-tuoi' }))?.hot).toBeUndefined()
    expect((await publicCatalog()).categories[0]).not.toHaveProperty('hot')
  })

  it('nhóm con, dịp: chỉ quản trị viên; không xóa khi còn sản phẩm dùng', async () => {
    await expect(createSubcategory(STAFF, { name: 'Hồng bó', category: 'hoa-tuoi', order: 2 })).rejects.toMatchObject({ status: 403 })
    expect(await createSubcategory(ADMIN, { name: 'Hồng bó', category: 'hoa-tuoi', order: 2 })).toBe('hong-bo')
    await createProduct(ADMIN, productInput(imageId, { sub: 'hong-mot-bong' }))
    await expect(deleteSubcategory(ADMIN, 'hong-mot-bong')).rejects.toMatchObject({ status: 409 })
    await expect(deleteOccasion(ADMIN, 'sinh-nhat')).rejects.toMatchObject({ status: 409 })
    await deleteOccasion(ADMIN, 'cung-le')
  })

  it('banner, trang nội dung: nhân viên không sửa được', async () => {
    const hero = {
      slides: [{ category: 'hoa-tuoi', tab: 'Hoa', titleLine1: 'Vào Ngọc An', subtitle: 'x', description: 'y', cta: 'Xem' }],
    }
    await expect(saveContent(STAFF, 'home-hero', hero)).rejects.toMatchObject({ status: 403 })
    await saveContent(ADMIN, 'home-hero', hero)
    await expect(saveContent(ADMIN, 'home-hero', { slides: [{ ...hero.slides[0], category: 'khong-co' }] })).rejects.toMatchObject({
      fieldErrors: { 'slides.0.category': 'Nhóm không tồn tại' },
    })
  })
})

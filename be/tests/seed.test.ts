import fs from 'fs'
import path from 'path'
import { afterAll, describe, expect, it } from 'vitest'
import { collections } from '@/lib/db'
import { runSeed } from '@/seed/seed'
import { publicCatalog, publicContent } from '@/services/public'

const root = path.resolve(__dirname, '..')

describe('Seed dữ liệu ban đầu', () => {
  it('nhập đủ 68 sản phẩm, 6 nhóm, nội dung trang; chạy lại không trùng', async () => {
    const opts = { dataFile: path.join(root, 'seed/data.json'), publicDir: path.resolve(root, '../fe/public') }
    const first = await runSeed(opts)
    expect(first.products).toBe(68)
    await runSeed(opts)
    const c = await collections()
    expect(await c.products.countDocuments()).toBe(68)
    expect(await c.categories.countDocuments()).toBe(6)
    expect(await c.media.countDocuments()).toBe(first.media)

    const catalog = await publicCatalog()
    expect(catalog.products).toHaveLength(68)
    // Quà tặng, mâm lễ: đúng 3 loại quà (21/12/2026); nhãn HOT trên nhóm Sản phẩm thực dưỡng; Hoa tươi chưa có sản phẩm
    expect(catalog.categories.find((x) => x.id === 'thuc-duong')?.hot).toBe(true)
    expect(catalog.categories.filter((x) => x.hot).map((x) => x.id)).toEqual(['thuc-duong'])
    expect(catalog.categories.find((x) => x.id === 'qua-tang')?.subs).toEqual([
      { id: 'qua-hoa-bo', name: 'Hoa bó' },
      { id: 'qua-lang-hoa', name: 'Lẵng hoa' },
      { id: 'qua-mam-dang-le', name: 'Mâm lễ' },
    ])
    expect(catalog.products.some((p) => p.category === 'hoa-tuoi')).toBe(false)
    expect(catalog.products.filter((p) => p.category === 'trai-cay-tuoi').every((p) => p.unit === 'kg')).toBe(true)
    expect(catalog.products.filter((p) => p.category === 'qua-tang').every((p) => p.goi && p.sub?.startsWith('qua-'))).toBe(true)
    expect(catalog.products.filter((p) => p.category === 'thuc-duong').every((p) => (p.price === null || p.goi) && !p.alsoIn?.some((m) => m.category === 'qua-tang'))).toBe(true)
    const hero = (await publicContent('home-hero')) as { cat: string; image: string }[]
    expect(hero.length).toBeGreaterThan(0)
    expect(hero[0].image).toMatch(/^http:\/\/localhost:3001\/media\//)
    const policy = (await publicContent('policy-page')) as { sections: { blocks: { kind: string }[] }[] }
    expect(policy.sections.flatMap((s) => s.blocks).some((b) => b.kind === 'table')).toBe(true)
    const about = (await publicContent('about-page')) as { gallery: unknown[] }
    expect(about.gallery).toHaveLength(9)
  })
})

// Dọn ảnh test
afterAll(() => fs.rmSync(path.join(root, '.test-media'), { recursive: true, force: true }))

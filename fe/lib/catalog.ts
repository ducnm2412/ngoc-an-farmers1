import type { CSSProperties } from 'react'
import { GIFT_SOLEMN_SUB } from '@/config/giftPackages'
import type { Category, CategoryId, Occasion, OccasionId, Product, SubcategoryId } from '@/types'

/**
 * Danh mục bán hàng (6 nhóm + nhóm con, dịp, sản phẩm) – lấy từ CMS (lib/cms.ts) hoặc dữ liệu tĩnh data/ khi chưa nối CMS.
 * File này thuần (không fetch, không 'use client') để dùng được cả ở server component lẫn client component
 * (client lấy qua useCatalog() trong components/providers/CatalogProvider.tsx).
 */
export type CatalogData = {
  categories: Category[]
  occasions: Occasion[]
  products: Product[]
  /** Slug sản phẩm được lấy cho các khối nhóm trang chủ (bỏ trống = mọi sản phẩm của nhóm). Chỉ dùng ở chế độ demo tĩnh. */
  showcasePool?: string[]
}

export type SubcategoryInfo = { id: SubcategoryId; name: string; parent?: SubcategoryId; category: CategoryId }

export type Catalog = CatalogData & {
  categoryById: Record<CategoryId, Category>
  subcategoryById: Record<SubcategoryId, SubcategoryInfo>
  occasionById: Record<OccasionId, Occasion>
  isCategoryId: (v: string | null | undefined) => v is CategoryId
  isSubcategoryId: (v: string | null | undefined) => v is SubcategoryId
  isOccasionId: (v: string | null | undefined) => v is OccasionId
  getProductBySlug: (slug: string) => Product | undefined
  getProductsByCategory: (id: CategoryId) => Product[]
  /** Sản phẩm cho khối nhóm ở trang chủ (đã sắp xếp) */
  getShowcaseProducts: (id: CategoryId) => Product[]
  /** Sản phẩm chỉ dành cho dịp thờ cúng → thẻ dùng giọng tiết chế (không nảy, không phóng ảnh) */
  isSolemnProduct: (p: Product) => boolean
}

export function buildCatalog(data: CatalogData): Catalog {
  const categoryById = Object.fromEntries(data.categories.map((c) => [c.id, c])) as Record<CategoryId, Category>
  const subcategoryById = Object.fromEntries(
    data.categories.flatMap((c) => (c.subs ?? []).map((s) => [s.id, { ...s, category: c.id }])),
  ) as Record<SubcategoryId, SubcategoryInfo>
  const occasionById = Object.fromEntries(data.occasions.map((o) => [o.id, o])) as Record<OccasionId, Occasion>
  const bySlug = new Map(data.products.map((p) => [p.slug, p]))
  const pool = data.showcasePool ? new Set(data.showcasePool) : null

  const getProductsByCategory = (id: CategoryId) => data.products.filter((p) => p.category === id)

  return {
    ...data,
    categoryById,
    subcategoryById,
    occasionById,
    isCategoryId: (v): v is CategoryId => !!v && v in categoryById,
    isSubcategoryId: (v): v is SubcategoryId => !!v && v in subcategoryById,
    isOccasionId: (v): v is OccasionId => !!v && v in occasionById,
    getProductBySlug: (slug) => bySlug.get(slug),
    getProductsByCategory,
    getShowcaseProducts: (id) => {
      const all = getProductsByCategory(id)
      if (!pool) return sortProducts(all)
      const picked = all.filter((p) => pool.has(p.slug))
      return sortProducts(picked.length ? picked : all)
    },
    // Dịp toàn thờ cúng, hoặc thuộc loại quà Mâm dâng lễ
    isSolemnProduct: (p) =>
      (p.occasions.length > 0 && p.occasions.every((o) => occasionById[o]?.solemn)) ||
      [p.sub, ...(p.alsoIn ?? []).map((m) => m.sub)].includes(GIFT_SOLEMN_SUB),
  }
}

/** Ưu tiên hàng Việt / OCOP / xuất khẩu / nhà làm; hàng nhập khẩu đứng sau (AGENTS.md mục 3). */
const rank = (p: Product) =>
  (p.origin === 'nhap-khau' ? 100 : 0) -
  (p.ocopCertified ? 3 : 0) -
  (p.homemade ? 1 : 0) -
  (p.origin === 'xuat-khau' ? 1 : 0)

export const sortProducts = (list: Product[]) => [...list].sort((a, b) => rank(a) - rank(b))

/** Cắt ảnh dùng chung về đúng món (phóng quanh imageFocus). `scale` riêng nên không đụng transform hover. */
export const imageCropStyle = (p: Pick<Product, 'imageFocus' | 'imageZoom'>): CSSProperties | undefined =>
  p.imageFocus ? { scale: String(p.imageZoom ?? 2.4), transformOrigin: p.imageFocus } : undefined

/** Ghi chú giá theo mùa (khách yêu cầu 19/12, REQUIREMENTS mục 13): hiện chữ đỏ dưới giá trên thẻ và trang chi tiết */
export const SEASONAL_PRICE_NOTE = 'Giá có thể tăng giảm tùy theo mùa của hoa, trái cây.'
const SEASONAL_CATEGORIES = new Set<string>(['hoa-tuoi', 'trai-cay-tuoi'])
const SEASONAL_GIFT_SUBS = new Set<string>(['qua-hoa-bo', 'qua-lang-hoa', 'qua-mam-dang-le'])
const isSeasonalPlace = (category: string, sub?: string) =>
  SEASONAL_CATEGORIES.has(category) || (category === 'qua-tang' && !!sub && SEASONAL_GIFT_SUBS.has(sub))
/** Hoa tươi, Trái cây tươi, Quà tặng › Hoa bó, Lẵng hoa, Mâm lễ – nhóm chính hoặc nhóm phụ – và có giá */
export const hasSeasonalPrice = (p: Pick<Product, 'category' | 'sub' | 'alsoIn' | 'price'>) =>
  p.price !== null && (isSeasonalPlace(p.category, p.sub) || (p.alsoIn ?? []).some((m) => isSeasonalPlace(m.category, m.sub)))

/** Nhãn xuất xứ hiện dưới ảnh (không đè lên ảnh – AGENTS §9) */
export const originLabel = (p: Product) =>
  p.homemade ? 'Nhà làm' : p.origin === 'xuat-khau' ? 'Chuẩn xuất khẩu' : p.origin === 'viet' ? 'Hàng Việt' : null

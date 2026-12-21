'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { priceRanges } from '@/data/priceRanges'
import { sortProducts } from '@/lib/catalog'
import { useCatalog } from '@/components/providers/CatalogProvider'
import {
  LISTING_ANCHOR,
  PAGE_SIZE,
  filtersHref,
  pageHref,
  searchProducts,
  parseFilters,
  parsePage,
  withCategory,
  type ProductFilters,
} from '@/lib/productFilters'
import { cx, nb } from '@/lib/format'
import { IconClose } from '@/components/common/Icons'
import SearchBox from '@/components/common/SearchBox'
import ProductGrid from './ProductGrid'
import FilterSidebar from './FilterSidebar'
import Pagination from './Pagination'
import GiftPackages from './GiftPackages'
import GiftFilterChips from './GiftFilterChips'
import { GIFT_CATEGORY, GIFT_SOLEMN_SUB, giftPackageById } from '@/config/giftPackages'
import { giftRecipientById } from '@/config/giftRecipients'
import type { CategoryId } from '@/types'

/** Bố cục sidebar lọc trái + lưới phải. Dùng cả làm fallback tĩnh (filters rỗng) trước khi đọc URL. */
export function ListingLayout({ filters: f, page: pageRaw = 1 }: { filters: ProductFilters; page?: number }) {
  const { products, categoryById, subcategoryById, occasionById } = useCatalog()
  const list = searchProducts(sortProducts(products), f, {
    categoryById,
    subcategoryById,
  })
  // Phân trang 12 sản phẩm / trang; trang vượt quá thì về trang cuối
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  const page = Math.min(pageRaw, totalPages)
  const start = (page - 1) * PAGE_SIZE
  const pageItems = list.slice(start, start + PAGE_SIZE)

  // Chip các lọc đang chọn, bấm để bỏ riêng từng lọc
  const chips = [
    f.q && {
      key: 'q',
      label: `“${f.q}”`,
      href: filtersHref({ ...f, q: null }),
    },
    f.nhom && {
      key: 'nhom',
      label: categoryById[f.nhom].name,
      href: filtersHref(withCategory(f, null)),
    },
    f.loai && {
      key: 'loai',
      label: subcategoryById[f.loai].name,
      href: filtersHref({ ...f, loai: null }),
    },
    f.goi && {
      key: 'goi',
      label: giftPackageById(f.goi)!.name,
      href: filtersHref({ ...f, goi: null }),
    },
    f.tang && {
      key: 'tang',
      label: `Tặng ${giftRecipientById(f.tang)!.name.toLowerCase()}`,
      href: filtersHref({ ...f, tang: null }),
    },
    f.dip && {
      key: 'dip',
      label: occasionById[f.dip].label,
      href: filtersHref({ ...f, dip: null }),
    },
    f.gia && {
      key: 'gia',
      label: priceRanges.find((r) => r.id === f.gia)!.label,
      href: filtersHref({ ...f, gia: null }),
    },
  ].filter((c): c is { key: string; label: string; href: string } => !!c)

  return (
    <div className="grid gap-6 lg:grid-cols-[20rem_1fr] lg:gap-10 xl:grid-cols-[21rem_1fr]">
      <FilterSidebar filters={f} count={list.length} />

      <div id={LISTING_ANCHOR} className="min-w-0 scroll-mt-[calc(var(--header-h)+1.5rem)]">
        {/* key = từ khóa trên URL → bỏ chip từ khóa thì ô tìm cũng xóa theo */}
        {/* Thanh công cụ: ô tìm + số đếm chung một hàng (mobile xếp dọc), đường kẻ mảnh ngăn với lưới */}
        <div className="mb-5 flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 lg:mb-6">
          {/* key = từ khóa trên URL → bỏ chip từ khóa thì ô tìm cũng xóa theo */}
          <SearchBox key={f.q ?? ''} filters={f} defaultValue={f.q ?? ''} className="w-full sm:max-w-[28rem]" />
          <p aria-live="polite" className="shrink-0 text-[0.9375rem] text-muted">
            {totalPages > 1 ? (
              <>
                <b className="font-semibold text-earth-deep">
                  {start + 1}–{start + pageItems.length}
                </b>{' '}
                / {list.length} sản phẩm
              </>
            ) : (
              <>
                <b className="font-semibold text-earth-deep">{list.length}</b> sản phẩm
              </>
            )}
          </p>
        </div>
        {chips.length > 0 && (
          <div className="-mt-1 mb-5 flex flex-wrap items-center gap-2 lg:mb-6">
            {chips.map((c) => (
              <Link
                key={c.key}
                href={c.href}
                scroll={false}
                aria-label={`Bỏ lọc ${c.label}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-earth/35 bg-ivory px-3.5 text-[0.875rem] font-medium text-earth-deep transition-colors hover:border-earth hover:bg-sand-soft"
              >
                {c.label}
                <IconClose className="h-4 w-4" aria-hidden />
              </Link>
            ))}
          </div>
        )}

        {/* Ghi chú bán hàng của nhóm đang lọc (vd. Sản phẩm nhà Ngọc An) */}
        {f.nhom && categoryById[f.nhom].note && (
          <p className="mb-5 max-w-[38rem] rounded-xl border border-line bg-cream px-4 py-3 text-[0.9375rem] leading-relaxed text-earth-deep lg:mb-6">
            {nb(categoryById[f.nhom].note!)}.
          </p>
        )}

        {/* Nhóm Quà tặng: bảng 4 gói (REQUIREMENTS 14.13) */}
        {/* Mobile: chọn nhanh loại quà + người nhận (sidebar đang thu gọn); lg+ dùng sidebar */}
        {f.nhom === GIFT_CATEGORY && <GiftFilterChips filters={f} />}
        {f.nhom === GIFT_CATEGORY && <GiftPackages filters={f} />}

        {list.length > 0 ? (
          <>
            {/* Mâm dâng lễ: giọng tiết chế như dịp cúng lễ (REQUIREMENTS 9.2) */}
            <ProductGrid
              products={pageItems}
              layout="sidebar"
              className={cx(f.loai === GIFT_SOLEMN_SUB && 'solemn')}
              key={`${filtersHref(f)}|${page}`}
            />
            <Pagination page={page} total={totalPages} href={(n) => pageHref(f, n)} />
          </>
        ) : (
          <div className="card px-6 py-12 text-center">
            <p className="font-display text-[1.3rem] font-semibold text-earth-deep">
              {f.q ? `Không tìm thấy sản phẩm cho “${f.q}”` : 'Chưa có sản phẩm phù hợp'}
            </p>
            <p className="mx-auto mt-2 max-w-[28rem] text-muted">
              {nb(
                f.q
                  ? 'Thử từ khóa ngắn hơn hoặc bỏ bớt lọc, hoặc nhắn Zalo để Ngọc An tư vấn.'
                  : 'Thử bỏ bớt một lọc, hoặc nhắn Zalo để Ngọc An chuẩn bị riêng cho bạn.',
              )}
            </p>
            <Link href="/san-pham" scroll={false} className={cx('btn mt-6', f.loai === GIFT_SOLEMN_SUB ? 'btn-earth' : 'btn-outline')}>
              Xem tất cả sản phẩm
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

/** nhom: trang riêng của nhóm (/san-pham/nhom/<nhóm>) – nhóm lấy từ đường dẫn, các lọc khác vẫn đọc từ URL */
export default function ProductListing({ nhom }: { nhom?: CategoryId }) {
  const sp = useSearchParams()
  const catalog = useCatalog()
  const get = (k: string) => (k === 'nhom' && nhom ? nhom : sp.get(k))
  return <ListingLayout filters={parseFilters(get, catalog)} page={parsePage(sp.get('trang'))} />
}

'use client'

import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import type { Product } from '@/types'
import { SEASONAL_PRICE_NOTE, hasSeasonalPrice, imageCropStyle } from '@/lib/catalog'
import { useCatalog } from '@/components/providers/CatalogProvider'
import { siteConfig } from '@/config/site'
import { cx, nb, priceText } from '@/lib/format'
import { IconZalo } from '@/components/common/Icons'
import AddToCartButton from './AddToCartButton'
import CertBadges, { hasCertLogo, showCerts } from './CertBadges'

export default function ProductCard({
  product: p,
  index = 0,
  className,
  reveal = true,
}: {
  product: Product
  index?: number
  className?: string
  /** Tắt hiệu ứng hiện dần khi thẻ nằm trong dải cuộn ngang (thẻ ngoài khung sẽ bị trống khi vuốt tới) */
  reveal?: boolean
}) {
  const href = `/san-pham/${p.slug}`
  const { categoryById, isSolemnProduct } = useCatalog()
  const solemn = isSolemnProduct(p)
  // Thẻ chỉ hiện chứng nhận có logo (bỏ tag chữ "Xuất khẩu", "Phát thải thấp" – khách yêu cầu 08/12); trang chi tiết vẫn hiện đủ
  const certs = showCerts(p) ? p.certs!.filter(hasCertLogo) : []
  return (
    <article
      // RevealObserver có thể gắn .is-revealed trước khi khối client (ProductListing) hydrate xong → bỏ qua lệch className
      suppressHydrationWarning
      data-reveal={reveal ? 'up' : undefined}
      style={reveal ? ({ '--reveal-delay': `${(index % 4) * 80}ms` } as CSSProperties) : undefined}
      className={cx(
        'card lift-soft group flex h-full flex-col overflow-hidden',
        solemn && 'solemn',
        className,
      )}
    >
      <Link href={href} className="relative block aspect-square overflow-hidden bg-cream" tabIndex={-1} aria-hidden>
        <Image
          src={p.images[0]}
          alt=""
          fill
          sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw"
          quality={90}
          className="zoom-soft object-cover"
          style={imageCropStyle(p)}
        />
        {/* Khách chốt 09/12: KHÔNG đặt tag dạng chữ lên ảnh sản phẩm; chỉ được đặt tag dạng hình ảnh (logo) */}
        {certs.length > 0 && (
          <CertBadges certs={certs} sample={p.certSample} logo sampleTag={false} className="absolute right-2.5 top-2.5 sm:right-3 sm:top-3" />
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <p className="mb-1 truncate text-[0.875rem] text-muted">
          {categoryById[p.category].name}
        </p>
        <h3 className="font-display text-[1rem] font-semibold leading-snug [text-wrap:pretty] sm:text-[1.15rem]">
          <Link href={href} className="transition-colors hover:text-terracotta-deep">
            {nb(p.name)}
          </Link>
        </h3>
        {/* Mobile (< 640px) ẩn mô tả để thẻ 2 cột gọn, thấp hơn (khách yêu cầu 09/12); từ sm hiện lại */}
        <p className="mt-2 hidden text-base leading-relaxed text-muted sm:line-clamp-2">
          {nb(p.short)}
        </p>
        <div className="mt-auto pt-4 [&>p]:mb-3">
          {/* Giá + đơn vị luôn cùng 1 dòng (không rớt "/ đơn vị" xuống dòng trên thẻ hẹp 2 cột mobile); đơn vị quá dài thì cắt "…" */}
          <p className="flex items-baseline gap-x-1 whitespace-nowrap sm:gap-x-2">
            <span
              className={
                p.price === null
                  ? 'text-[0.9375rem] font-medium text-earth'
                  : 'shrink-0 text-[1rem] font-bold text-earth-deep max-[399px]:text-[0.9375rem] sm:text-[1.2rem]'
              }
            >
              {priceText(p.price)}
            </span>
            {p.price !== null && (
              <span className="min-w-0 truncate text-[0.75rem] text-muted sm:text-[0.8125rem]" title={`/ ${p.unit}`}>
                / {p.unit}
              </span>
            )}
          </p>
          {hasSeasonalPrice(p) && (
            <p className="-mt-2 text-[0.75rem] leading-snug text-alert [text-wrap:pretty] sm:text-[0.8125rem]">{nb(SEASONAL_PRICE_NOTE)}</p>
          )}
          {p.price !== null ? (
            <AddToCartButton slug={p.slug} name={p.name} compact className="w-full" />
          ) : (
            // Chưa có giá → hỏi giá qua Zalo, không cho thêm giỏ (tổng tạm tính sẽ sai)
            <a
              href={siteConfig.links.zalo}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Hỏi giá ${p.name} qua Zalo`}
              className="btn btn-outline min-h-11! w-full gap-1.5! px-3! py-2! text-[0.875rem]! sm:px-4! sm:text-[0.9375rem]!"
            >
              <IconZalo className="h-5 w-5" /> Hỏi giá
            </a>
          )}
        </div>
      </div>
    </article>
  )
}

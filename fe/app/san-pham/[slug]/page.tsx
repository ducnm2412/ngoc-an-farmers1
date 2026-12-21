import type { Metadata } from 'next'
import { Suspense, type CSSProperties, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { siteConfig } from '@/config/site'
import { getCatalog } from '@/lib/cms'
import { metaDescription, pageTitle } from '@/lib/seo'
import { SEASONAL_PRICE_NOTE, hasSeasonalPrice, imageCropStyle, originLabel, sortProducts } from '@/lib/catalog'
import { nb, priceText } from '@/lib/format'
import { Section } from '@/components/common/Section'
import { IconZalo } from '@/components/common/Icons'
import ProductCarousel from '@/components/product/ProductCarousel'
import CertBadges, { CERT_LABELS, CERT_NOTES, hasCertLogo, showCerts } from '@/components/product/CertBadges'
import ProductCard from '@/components/product/ProductCard'
import BuyBox from '@/components/product/BuyBox'
import { GiftAddonSlot, GiftAddonsProvider } from '@/components/product/GiftAddonsState'
import { hasGiftAddons } from '@/config/giftAddons'
import GiftPerks from '@/components/product/GiftPerks'
import { categoryHref, EMPTY_FILTERS, filtersHref } from '@/lib/productFilters'
import { GIFT_CATEGORY, giftPackageById, isGiftProduct } from '@/config/giftPackages'
import { GIFT_RECIPIENTS } from '@/config/giftRecipients'
import JsonLd from '@/components/seo/JsonLd'
import { breadcrumbLd, productLd } from '@/lib/jsonLd'
import type { Product } from '@/types'

export async function generateStaticParams() {
  const { products } = await getCatalog()
  return products.map((p) => ({ slug: p.slug }))
}

/** Mô tả ngắn + mô tả (bỏ lặp khi mô tả đã mở đầu bằng mô tả ngắn) – dùng cho meta description và JSON-LD */
const productDescription = (p: Product) =>
  [p.short, p.description].filter((t, i, a) => t && !(i > 0 && a[0] && t.startsWith(a[0]))).join(' ').replace(/\s+/g, ' ').trim()

export async function generateMetadata({ params }: PageProps<'/san-pham/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const catalog = await getCatalog()
  const p = catalog.getProductBySlug(slug)
  if (!p) return { title: 'Không tìm thấy sản phẩm', robots: { index: false } }
  const cat = catalog.categoryById[p.category]?.name
  const description =
    metaDescription(productDescription(p)) ??
    metaDescription(`${p.name}${cat ? ` – ${cat}` : ''} tại ${siteConfig.name}. Đặt online, Ngọc An xác nhận đơn qua điện thoại hoặc Zalo trước khi giao.`)
  return {
    title: pageTitle(p.name, cat),
    description,
    alternates: { canonical: `/san-pham/${p.slug}` },
    openGraph: { title: p.name, description, images: p.images.slice(0, 1) },
  }
}

/**
 * Đọc `params` phải nằm trong <Suspense> (cacheComponents, kể cả slug đã có trong generateStaticParams):
 * điều hướng phía client hiện ngay khung chờ rồi mới đổ nội dung sản phẩm. Truy cập trực tiếp vẫn nhận HTML prerender đầy đủ.
 */
export default function ProductDetailPage({ params }: PageProps<'/san-pham/[slug]'>) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetail params={params} />
    </Suspense>
  )
}

/** Khung chờ theo đúng bố cục trang chi tiết (đường dẫn, ảnh vuông, cột thông tin) */
function ProductDetailSkeleton() {
  return (
    <section className="bg-ivory" aria-busy="true" aria-label="Đang tải sản phẩm">
      <div className="container-x pb-14 pt-6 lg:pb-20 lg:pt-8">
        <div className="mb-6 h-5 w-64 max-w-full animate-pulse motion-reduce:animate-none rounded-full bg-cream lg:mb-8" />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] xl:gap-14">
          <div className="aspect-square animate-pulse motion-reduce:animate-none rounded-[var(--radius-card)] border border-line bg-cream lg:rounded-[1.5rem]" />
          <div className="space-y-4 lg:pt-2">
            <div className="h-11 w-4/5 animate-pulse motion-reduce:animate-none rounded-xl bg-cream" />
            <div className="h-5 w-full animate-pulse motion-reduce:animate-none rounded-full bg-cream" />
            <div className="h-5 w-11/12 animate-pulse motion-reduce:animate-none rounded-full bg-cream" />
            <div className="h-5 w-2/3 animate-pulse motion-reduce:animate-none rounded-full bg-cream" />
            <div className="mt-8 h-40 animate-pulse motion-reduce:animate-none rounded-[var(--radius-card)] bg-cream" />
          </div>
        </div>
      </div>
    </section>
  )
}

async function ProductDetail({ params }: { params: PageProps<'/san-pham/[slug]'>['params'] }) {
  const { slug } = await params
  const { getProductBySlug, getProductsByCategory, products, categoryById, subcategoryById, occasionById } =
    await getCatalog()
  const p = getProductBySlug(slug)
  if (!p) notFound()

  const cat = categoryById[p.category]
  const tag = originLabel(p)
  const gift = {
    pkg: giftPackageById(p.goi),
    recipients: GIFT_RECIPIENTS.filter((r) => p.recipients?.includes(r.id)),
  }
  const [mainImage, ...extraImages] = p.images
  // "Có thể bạn cũng thích": cùng nhóm trước, thiếu thì bù sản phẩm nổi bật nhóm khác (tối đa 8 thẻ cho dải cuộn)
  const related = sortProducts(getProductsByCategory(p.category).filter((x) => x.id !== p.id)).slice(0, 8)
  const more =
    related.length < 8
      ? sortProducts(products.filter((x) => x.id !== p.id && x.category !== p.category && x.featured)).slice(
          0,
          8 - related.length,
        )
      : []
  const suggestions = [...related, ...more]

  return (
    <>
      <JsonLd
        data={[
          productLd(p, { category: cat.name, description: productDescription(p) }),
          breadcrumbLd([
            { name: 'Trang chủ', path: '/' },
            { name: 'Sản phẩm', path: '/san-pham' },
            { name: cat.name, path: categoryHref(cat.id) },
            { name: p.name, path: `/san-pham/${p.slug}` },
          ]),
        ]}
      />
      <section className="bg-ivory">
        <div className="container-x pb-14 pt-6 lg:pb-20 lg:pt-8">
          <nav aria-label="Đường dẫn" className="mb-6 text-[0.9375rem] text-muted lg:mb-8">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><Link href="/" className="hover:text-terracotta-deep">Trang chủ</Link></li>
              <li aria-hidden>/</li>
              <li><Link href="/san-pham" className="hover:text-terracotta-deep">Sản phẩm</Link></li>
              <li aria-hidden>/</li>
              <li>
                <Link href={categoryHref(cat.id)} className="hover:text-terracotta-deep">{cat.name}</Link>
              </li>
            </ol>
          </nav>

          <GiftAddonsProvider>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] xl:gap-14">
            {/* Ảnh: ảnh chính lớn; có thêm ảnh thì xếp cột ảnh phụ bên cạnh (bố cục theo mẫu khách gửi) */}
            <div className="hero-in">
              <div className={extraImages.length ? 'grid grid-cols-[3fr_1fr] gap-3 lg:gap-4' : undefined}>
                <div className="relative aspect-square overflow-hidden rounded-[var(--radius-card)] border border-line bg-cream lg:rounded-[1.5rem]">
                  <Image
                    src={mainImage}
                    alt={`${p.name} – ảnh minh họa`}
                    fill
                    preload
                    sizes="(min-width: 1024px) 46vw, 100vw"
                    quality={90}
                    className="object-cover"
                    style={imageCropStyle(p)}
                  />
                  {/* Khách yêu cầu 08/12: góc ảnh chỉ hiện logo chứng nhận (public/images/brands), không nhãn "Mẫu"; dòng ghi chú bên phải vẫn nói rõ là minh họa */}
                  {showCerts(p) && p.certs!.some(hasCertLogo) && (
                    <CertBadges
                      certs={p.certs!.filter(hasCertLogo)}
                      size="md"
                      sample={p.certSample}
                      logo
                      sampleTag={false}
                      className="absolute right-4 top-4"
                    />
                  )}
                </div>
                {extraImages.length > 0 && (
                  <div className="grid content-start gap-3 lg:gap-4">
                    {extraImages.map((src, i) => (
                      <div key={src} className="relative aspect-square overflow-hidden rounded-[var(--radius-card)] border border-line bg-cream">
                        <Image src={src} alt={`${p.name} – ảnh minh họa ${i + 2}`} fill sizes="(min-width: 1024px) 16vw, 25vw" quality={90} className="object-cover" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Thông tin: tiêu đề → mô tả → các dòng thông số có đường kẻ → giá → mua */}
            <div className="hero-in lg:pt-2" style={{ '--d': '120ms' } as CSSProperties}>
              <h1 className="text-[2rem] font-semibold leading-[1.12] sm:text-[2.5rem] lg:text-[2.25rem]">{nb(p.name)}</h1>
              <p className="mt-4 max-w-[38rem] leading-relaxed text-ink/90">{nb(p.description)}</p>
              {/* Ghi chú bán hàng của nhóm (data/categories.ts) */}
              {cat.note && <p className="mt-3 max-w-[38rem] font-medium leading-relaxed text-earth-deep">{nb(cat.note)}.</p>}
              {/* Khách yêu cầu 08/12: sản phẩm có chứng nhận → giải thích từng chứng nhận ngay trong phần mô tả */}
              {showCerts(p) && (
                <ul className="mt-3 max-w-[38rem] space-y-1.5 leading-relaxed text-ink/90">
                  {p.certs!.map((c) => (
                    <li key={c}>
                      <strong className="font-semibold text-earth-deep">{CERT_LABELS[c]}:</strong> {nb(CERT_NOTES[c])}
                    </li>
                  ))}
                </ul>
              )}

              <dl className="mt-6 divide-y divide-line border-y border-line">
                <SpecRow title="Nhóm sản phẩm">
                  <Link href={categoryHref(cat.id)} className="underline-offset-2 hover:text-terracotta-deep hover:underline">
                    {cat.name}
                  </Link>
                </SpecRow>
                {/* Nhóm phụ (Product.alsoIn), vd. cây xanh cũng thuộc Quà tặng */}
                {p.alsoIn?.map((m) => (
                  <SpecRow key={`${m.category}-${m.sub ?? ''}`} title="Cũng thuộc">
                    <Link
                      href={`/san-pham?nhom=${m.category}${m.sub ? `&loai=${m.sub}` : ''}`}
                      className="underline-offset-2 hover:text-terracotta-deep hover:underline"
                    >
                      {categoryById[m.category].name}
                      {m.sub && ` › ${subcategoryById[m.sub].name}`}
                    </Link>
                  </SpecRow>
                ))}
                {p.originNote && <SpecRow title={tag ? `Nguồn gốc · ${tag}` : 'Nguồn gốc'}>{nb(p.originNote)}</SpecRow>}
                {!p.originNote && tag && <SpecRow title="Nguồn gốc">{tag}</SpecRow>}
                {p.price === null && <SpecRow title="Đơn vị">{p.unit}</SpecRow>}
                {p.occasions.length > 0 && (
                  <SpecRow title="Phù hợp dịp">
                    {p.occasions.map((o, i) => (
                      <span key={o}>
                        {i > 0 && ', '}
                        <Link href={`/san-pham?dip=${o}`} className="underline-offset-2 hover:text-terracotta-deep hover:underline">
                          {occasionById[o].label}
                        </Link>
                      </span>
                    ))}
                  </SpecRow>
                )}
                <SpecRow title="Giao theo hẹn">Chọn ngày, khung giờ giao khi đặt hàng.</SpecRow>
                <SpecRow title="Thiệp & lời nhắn">{nb('Ghi lời chúc, Ngọc An viết thiệp kèm theo.')}</SpecRow>
              </dl>

              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span
                  className={
                    p.price === null
                      ? 'text-[1.25rem] font-semibold leading-none text-earth-deep'
                      : 'text-[1.9rem] font-bold leading-none text-earth-deep'
                  }
                >
                  {priceText(p.price)}
                </span>
                {p.price !== null && (
                  <>
                    <span className="rounded-full border border-earth/35 px-3 py-1 text-[0.875rem] font-medium text-earth-deep">{p.unit}</span>
                    <span className="text-[0.875rem] italic text-muted">Giá tham khảo</span>
                  </>
                )}
              </div>
              {hasSeasonalPrice(p) && <p className="mt-2 text-[0.9375rem] font-medium text-alert">{nb(SEASONAL_PRICE_NOTE)}</p>}
              {/* Quà tặng: gói theo giá (phí gói chỉ hiển thị ở bảng gói, không cộng vào tạm tính) + người nhận */}
              {isGiftProduct(p) && (gift.pkg || gift.recipients.length > 0) && (
                <div className="mt-4 space-y-1 text-[0.9375rem] leading-relaxed text-earth-deep">
                  {gift.pkg && (
                    <p>
                      Gói quà:{' '}
                      <Link
                        href={filtersHref({ ...EMPTY_FILTERS, nhom: GIFT_CATEGORY, goi: gift.pkg.id })}
                        className="underline-offset-2 hover:text-terracotta-deep hover:underline"
                      >
                        <b className="font-semibold">{gift.pkg.name}</b> (phí gói xem bảng)
                      </Link>
                    </p>
                  )}
                  {gift.recipients.length > 0 && (
                    <p>
                      Dành tặng:{' '}
                      {gift.recipients.map((r, i) => (
                        <span key={r.id}>
                          {i > 0 && ', '}
                          <Link
                            href={filtersHref({ ...EMPTY_FILTERS, nhom: GIFT_CATEGORY, tang: r.id })}
                            className="underline-offset-2 hover:text-terracotta-deep hover:underline"
                          >
                            {r.name}
                          </Link>
                        </span>
                      ))}
                    </p>
                  )}
                </div>
              )}
              {/* Khách yêu cầu 09/12: bỏ dòng ghi chú "chứng nhận mẫu minh họa" (aria-label CertBadges vẫn ghi là minh họa).
                  TODO(xac-nhan): logo chứng nhận certSample đang hiện như thật – thay bằng chứng nhận đã xác nhận trước go-live */}

              {p.price !== null ? (
                <>
                  {/* Ưu đãi quà tặng ngay dưới giá, trước khung nâng cấp/nút mua */}
                  {isGiftProduct(p) && <GiftPerks />}
                  <BuyBox
                    slug={p.slug}
                    name={p.name}
                    price={p.price}
                    unit={p.unit}
                    gift={hasGiftAddons(p)}
                    side={
                      <ZaloButton className="px-3! sm:px-6!">
                        <span className="sm:hidden">Zalo</span>
                        <span className="max-sm:hidden">Đặt nhanh qua Zalo</span>
                      </ZaloButton>
                    }
                  />
                </>
              ) : (
                <>
                  <p className="mt-4 max-w-[34rem] text-[0.9375rem] text-muted">
                    {nb('Giá thay đổi theo mùa và cách phối giỏ. Nhắn Zalo để Ngọc An báo giá và gửi ảnh mẫu.')}
                  </p>
                  <ZaloButton className="mt-3 w-full sm:w-auto">Hỏi giá qua Zalo</ZaloButton>
                </>
              )}
            </div>
          </div>
          {/* Quà tặng: khung chọn nâng cấp trải hết chiều ngang dưới ảnh + thông tin (màn lớn; không phụ thuộc số ảnh).
              Màn nhỏ BuyBox tự hiện khung ngay trên nút mua */}
          {p.price !== null && hasGiftAddons(p) && (
            <div className="mt-4 hidden lg:block">
              <GiftAddonSlot wide />
            </div>
          )}
          </GiftAddonsProvider>
        </div>
      </section>

      {suggestions.length > 0 && (
        <Section tone="cream" fadeFrom="ivory">
          <div className="container-x">
            <ProductCarousel title="Có thể bạn cũng thích">
              {suggestions.map((x) => (
                <ProductCard key={x.id} product={x} reveal={false} />
              ))}
            </ProductCarousel>
          </div>
        </Section>
      )}
    </>
  )
}

/** Nút Zalo viền xanh (màu nhận diện Zalo) */
function ZaloButton({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <a
      href={siteConfig.links.zalo}
      target="_blank"
      rel="noopener noreferrer"
      className={`btn border-[1.5px] border-[#0068FF] text-[#0057D6] hover:bg-[#0068FF] hover:text-white hover:[--zalo-text:#0068FF] ${className ?? ''}`}
    >
      <IconZalo className="h-6 w-6" /> {children}
    </a>
  )
}

/** Dòng thông số: nhãn đậm + nội dung, ngăn bằng đường kẻ (theo mẫu) */
function SpecRow({ title, children }: { title: string; children: ReactNode }) {
  return (
    // Máy tính: tiêu đề và nội dung cùng 1 hàng (gọn chiều cao, khách góp ý 21/12); mobile xếp chồng
    <div className="py-3.5 lg:grid lg:grid-cols-[10rem_1fr] lg:gap-4 lg:py-2.5">
      <dt className="text-[0.9375rem] font-semibold text-earth-deep">{title}</dt>
      <dd className="mt-1 text-[0.9375rem] leading-relaxed text-muted lg:mt-0">{children}</dd>
    </div>
  )
}

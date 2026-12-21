'use client'

import Link from 'next/link'
import { useCatalog } from '@/components/providers/CatalogProvider'
import { GIFT_CATEGORY } from '@/config/giftPackages'
import { GIFT_RECIPIENTS } from '@/config/giftRecipients'
import { filtersHref, type ProductFilters } from '@/lib/productFilters'
import { cx } from '@/lib/format'
import { IconCheck } from '@/components/common/Icons'
import HotTag from '@/components/common/HotTag'

type Chip = { key: string; label: string; next: ProductFilters; active: boolean; hot?: boolean }

const CHIP =
  'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[0.875rem] font-medium transition-colors duration-300 ease-[var(--ease-nature)]'

function ChipRow({ title, chips }: { title: string; chips: Chip[] }) {
  return (
    <nav aria-label={title}>
      <p className="mb-2 text-[0.8125rem] font-semibold text-earth">{title}</p>
      {/* Cuộn ngang trên màn hẹp, không xuống nhiều dòng */}
      <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
        {chips.map((c) => (
          <li key={c.key} className="flex shrink-0">
            <Link
              href={filtersHref(c.next)}
              scroll={false}
              aria-current={c.active ? 'true' : undefined}
              className={cx(
                CHIP,
                c.active
                  ? 'border-earth bg-sand-soft font-semibold text-earth-deep'
                  : 'border-earth/35 bg-ivory text-earth-deep hover:border-earth hover:bg-cream',
              )}
            >
              {c.active && <IconCheck className="h-4 w-4" aria-hidden />}
              {c.label}
              {c.hot && <HotTag />}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/**
 * Nhóm Quà tặng trên mobile/tablet (sidebar đang thu gọn): chọn nhanh loại quà và người nhận.
 * Màn lớn (lg+) đã có sidebar nên ẩn. Gói quà chọn ở bảng gói (GiftPackages) ngay bên dưới.
 */
export default function GiftFilterChips({ filters: f }: { filters: ProductFilters }) {
  const { categoryById, products } = useCatalog()
  const subs = categoryById[GIFT_CATEGORY]?.subs ?? []
  const ids = new Set(subs.map((s) => s.id))
  // Nhóm con có parent đứng ngay sau nhóm con cha
  const ordered = subs
    .filter((s) => !s.parent || !ids.has(s.parent))
    .flatMap((s) => [s, ...subs.filter((x) => x.parent === s.id)])
  const typeChips: Chip[] = [
    { key: 'all', label: 'Mọi loại quà', next: { ...f, loai: null }, active: !f.loai },
    ...ordered.map((s) => ({ key: s.id, label: s.name, hot: s.hot, next: { ...f, loai: s.id }, active: f.loai === s.id })),
  ]
  const hasRecipients = products.some((p) => p.recipients?.length)
  const recipientChips: Chip[] = [
    { key: 'all', label: 'Mọi người nhận', next: { ...f, tang: null }, active: !f.tang },
    ...GIFT_RECIPIENTS.map((r) => ({ key: r.id, label: r.name, next: { ...f, tang: r.id }, active: f.tang === r.id })),
  ]
  return (
    <div className="mb-6 grid gap-4 lg:hidden">
      {subs.length > 0 && <ChipRow title="Loại quà" chips={typeChips} />}
      {(hasRecipients || f.tang) && <ChipRow title="Dành tặng" chips={recipientChips} />}
    </div>
  )
}

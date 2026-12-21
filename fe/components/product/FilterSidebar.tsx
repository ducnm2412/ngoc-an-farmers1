'use client'

import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { priceRanges } from '@/data/priceRanges'
import { useCatalog } from '@/components/providers/CatalogProvider'
import { activeFilterCount, filtersHref, searchProducts, withCategory, type ProductFilters } from '@/lib/productFilters'
import { GIFT_CATEGORY, GIFT_PACKAGES } from '@/config/giftPackages'
import { GIFT_RECIPIENTS, GIFT_RECIPIENT_SUB } from '@/config/giftRecipients'
import { cx } from '@/lib/format'
import { IconChevronDown } from '@/components/common/Icons'
import HotTag, { HotRibbon } from '@/components/common/HotTag'

/** Dịp là ngày lễ cố định trong năm: nhãn dạng ngày/tháng ("20/11", "8/3", "14/2") */
const isHolidayOccasion = (o: { label: string }) => /^\d{1,2}\/\d{1,2}$/.test(o.label.trim())

type Option = {
  key: string
  label: string
  next: ProductFilters
  active: boolean
  nested?: boolean
  /** Nhóm con: có thì thay số lượng bằng nút mở/đóng */
  subs?: Option[]
  /** Mở sẵn danh sách con (nhóm đang chọn) */
  defaultOpen?: boolean
  /** Chỉ là tiêu đề gom nhóm (vd. "Lễ"): bấm cả dòng để mở/đóng, không phải link lọc */
  groupOnly?: boolean
  /** Nhóm con làm nổi: nhãn HOT cạnh tên */
  hot?: boolean
  /** Nhóm làm nổi (Category.hot): ruy băng HOT vắt góc */
  ribbon?: boolean
}

/** Khối lọc thu gọn được: <details> chạy cả khi chưa hydrate, không cần JS */
function FilterGroup({ title, children, defaultOpen = true }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="group border-b border-line py-3 last-of-type:border-b-0">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-display text-[1.05rem] font-semibold text-earth-deep [&::-webkit-details-marker]:hidden">
        {title}
        <IconChevronDown
          className="h-5 w-5 shrink-0 text-earth transition-transform duration-300 ease-[var(--ease-nature)] group-open:rotate-180"
          aria-hidden
        />
      </summary>
      {children}
    </details>
  )
}

/** Tên + nhãn HOT nhỏ dính vào từ cuối (không tách dòng giữa từ cuối và nhãn), tên giữ nguyên 1 dòng khi đủ chỗ */
function HotLabel({ label }: { label: string }) {
  const cut = label.lastIndexOf(' ')
  return (
    <span className="flex-1">
      {cut > 0 && `${label.slice(0, cut)} `}
      <span className="whitespace-nowrap">
        {label.slice(cut + 1)}
        <HotTag sup />
      </span>
    </span>
  )
}

function OptionLink({ o, trailing, onSelect }: { o: Option; trailing?: ReactNode; onSelect?: () => void }) {
  return (
    <Link
      href={filtersHref(o.next)}
      scroll={false}
      onClick={onSelect}
      aria-current={o.active ? 'true' : undefined}
      className={cx(
        'relative flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg transition-colors duration-300 ease-[var(--ease-nature)]',
        // Nhóm con nhỏ hơn 1 nấc (trước đây 2 lớp cỡ chữ cùng gắn → nhóm con vẫn 15px)
        o.nested ? 'text-[0.875rem]' : 'text-[0.9375rem]',
        // Nhóm HOT: thẻ nhẹ (viền cam đất) để chữ thụt vào nhường chỗ ruy băng trông có chủ ý
        o.ribbon ? 'pl-10 ring-1 ring-terracotta-deep/30' : 'pl-2',
        // Có số lượng: cột số rộng 44px sát mép phải, thẳng tâm với nút mũi tên của dòng có nhóm con
        trailing ? 'pr-0' : 'pr-2',
        o.active ? 'bg-sand-soft font-semibold text-earth-deep' : 'text-earth-deep hover:bg-cream',
      )}
    >
      {/* Mục đang chọn: nền cát nhạt + chữ đậm (không chỉ dựa vào màu) */}
      {o.ribbon && <HotRibbon />}
      {o.hot ? <HotLabel label={o.label} /> : <span className="flex-1">{o.label}{o.ribbon && <span className="sr-only"> (HOT)</span>}</span>}
      {trailing}
    </Link>
  )
}

/** Số sản phẩm nếu chọn mục này (giữ nguyên các nhóm lọc khác) */
function Count({ next }: { next: ProductFilters }) {
  const { products, categoryById, subcategoryById } = useCatalog()
  // Tính cả từ khóa tìm (nếu có)
  const count = searchProducts(products, next, { categoryById, subcategoryById }).length
  return <span className={cx('w-11 shrink-0 text-center text-[0.8125rem] tabular-nums', count ? 'text-muted' : 'text-muted/70')}>{count}</span>
}

function OptionList({ options }: { options: Option[] }) {
  // Người dùng tự mở/đóng thì ghi đè; chưa đụng tới thì nhóm đang chọn (defaultOpen) mở sẵn.
  // Dạng "ghi đè" thay vì state khởi tạo 1 lần → khi đổi nhóm qua URL, nhóm mới chọn vẫn tự mở.
  const [override, setOverride] = useState<Record<string, boolean>>({})
  const isOpenOf = (o: Option) => override[o.key] ?? !!o.defaultOpen
  const setOpen = (key: string, value: boolean) => setOverride((prev) => ({ ...prev, [key]: value }))

  return (
    <ul className="mt-1 space-y-0.5">
      {options.map((o) => {
        if (!o.subs?.length) {
          return (
            <li key={o.key}>
              <OptionLink o={o} trailing={<Count next={o.next} />} />
            </li>
          )
        }
        const isOpen = isOpenOf(o)
        const listId = `nhom-con-${o.key}`
        const chevron = (
          <IconChevronDown
            className={cx('h-5 w-5 transition-transform duration-300 ease-[var(--ease-nature)]', isOpen && 'rotate-180')}
            aria-hidden
          />
        )
        return (
          <li key={o.key}>
            <div className="flex items-center gap-1">
              {o.groupOnly ? (
                <button
                  type="button"
                  onClick={() => setOpen(o.key, !isOpen)}
                  aria-expanded={isOpen}
                  aria-controls={listId}
                  className="flex min-h-11 flex-1 items-center gap-3 rounded-lg pl-2 text-left text-[0.9375rem] text-earth-deep transition-colors hover:bg-cream"
                >
                  <span className="flex-1">{o.label}</span>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center text-earth">{chevron}</span>
                </button>
              ) : (
              <>
              <OptionLink o={o} onSelect={() => setOpen(o.key, true)} />
              <button
                type="button"
                onClick={() => setOpen(o.key, !isOpen)}
                aria-expanded={isOpen}
                aria-controls={listId}
                aria-label={`${isOpen ? 'Ẩn' : 'Hiện'} nhóm con của ${o.label}`}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-earth transition-colors hover:bg-cream"
              >
                {chevron}
              </button>
              </>
              )}
            </div>
            {/* Danh sách con dùng lại OptionList → nhóm con có con cũng có nút ▾ mở/đóng */}
            <div id={listId} hidden={!isOpen} className="ml-4 border-l border-line pl-2">
              <OptionList options={o.subs} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}

/** Sidebar lọc bên trái /san-pham (REQUIREMENTS F1, F2, F12). Mobile: gom vào nút "Bộ lọc". */
export default function FilterSidebar({ filters: f, count }: { filters: ProductFilters; count: number }) {
  const [open, setOpen] = useState(false)
  const { categories, occasions, products } = useCatalog()
  const active = activeFilterCount(f)

  // Nhóm có nhóm con: bấm nút ▾ để mở danh sách con (nhóm đang chọn mở sẵn)
  const groupOptions: Option[] = [
    { key: 'all', label: 'Tất cả', next: withCategory(f, null), active: !f.nhom },
    // 6 nhóm đúng thứ tự data/categories.ts (REQUIREMENTS mục 5, chốt lại 09/12)
    // Đánh số 1–6 trước tên nhóm (khách yêu cầu 21/12/2026): thứ tự cố định nên số có nghĩa thật
    ...categories.map((c, i) => {
      const subs = c.subs ?? []
      const ids = new Set(subs.map((sc) => sc.id))
      const subOption = (sc: (typeof subs)[number]): Option => ({
        key: sc.id,
        label: sc.name,
        hot: sc.hot,
        next: withCategory(f, c.id, sc.id),
        active: f.loai === sc.id && !(sc.id === GIFT_RECIPIENT_SUB && f.tang),
        nested: true,
        // Mở sẵn khi đang lọc nhóm con này hoặc nhóm con cấp dưới của nó
        defaultOpen: f.loai === sc.id || subs.some((x) => x.parent === sc.id && x.id === f.loai),
        // Nhóm con có parent hiện thụt vào dưới nhóm con cha (bấm cha = lọc cha, gồm cả con).
        // Lẵng hoa (Quà tặng): thêm các mục người nhận theo mục 2.4 của khách (16/12/2026, chuyển sang Lẵng hoa 21/12)
        subs: [
          ...(sc.id === GIFT_RECIPIENT_SUB
            ? GIFT_RECIPIENTS.map((r) => ({
                key: `${sc.id}-${r.id}`,
                label: r.name,
                next: { ...withCategory(f, c.id, sc.id), tang: r.id },
                active: f.loai === sc.id && f.tang === r.id,
                nested: true,
              }))
            : []),
          ...subs.filter((x) => x.parent === sc.id).map(subOption),
        ],
      })
      return {
        key: c.id,
        label: `${i + 1}. ${c.name}`,
        ribbon: c.hot,
        next: withCategory(f, c.id),
        active: f.nhom === c.id && !f.loai,
        defaultOpen: f.nhom === c.id,
        // Cấp 1: nhóm con không có parent (hoặc parent không thuộc nhóm này)
        subs: subs.filter((sc) => !sc.parent || !ids.has(sc.parent)).map(subOption),
      }
    }),
  ]
  // Nhóm Quà tặng: thêm lọc gói quà (theo giá) và người nhận
  const gift = f.nhom === GIFT_CATEGORY
  const packageOptions: Option[] = [
    { key: 'all', label: 'Mọi gói', next: { ...f, goi: null }, active: !f.goi },
    ...GIFT_PACKAGES.map((g) => ({ key: g.id, label: g.name, next: { ...f, goi: g.id }, active: f.goi === g.id })),
  ]
  // Chưa sản phẩm nào gắn người nhận (vd. dữ liệu tĩnh) → ẩn nhóm lọc này, không hiện toàn số 0
  const hasRecipients = products.some((p) => p.recipients?.length)
  const recipientOptions: Option[] = [
    { key: 'all', label: 'Mọi người nhận', next: { ...f, tang: null }, active: !f.tang },
    ...GIFT_RECIPIENTS.map((r) => ({ key: r.id, label: r.name, next: { ...f, tang: r.id }, active: f.tang === r.id })),
  ]
  // Dịp dạng ngày lễ trong năm (nhãn "dd/mm": 20/11, 8/3, 14/2…) gom vào mục "Lễ" (khách yêu cầu 16/12/2026),
  // mục này đứng ở vị trí ngày lễ đầu tiên; các dịp khác giữ thứ tự CMS
  const occasionOption = (o: (typeof occasions)[number], nested = false): Option => ({
    key: o.id,
    label: o.label,
    next: { ...f, dip: o.id },
    active: f.dip === o.id,
    nested,
  })
  const holidays = occasions.filter(isHolidayOccasion)
  const occasionOptions: Option[] = [{ key: 'all', label: 'Mọi dịp', next: { ...f, dip: null }, active: !f.dip }]
  for (const o of occasions) {
    if (!isHolidayOccasion(o)) occasionOptions.push(occasionOption(o))
    else if (o === holidays[0])
      occasionOptions.push({
        key: 'le',
        label: 'Lễ',
        next: f,
        active: false,
        groupOnly: true,
        defaultOpen: holidays.some((h) => h.id === f.dip),
        subs: holidays.map((h) => occasionOption(h, true)),
      })
  }
  const priceOptions: Option[] = [
    { key: 'all', label: 'Mọi mức giá', next: { ...f, gia: null }, active: !f.gia },
    ...priceRanges.map((r) => ({ key: r.id, label: r.label, next: { ...f, gia: r.id }, active: f.gia === r.id })),
  ]

  return (
    <aside aria-label="Bộ lọc sản phẩm" className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:max-h-[calc(100svh-var(--header-h)-2.5rem)] lg:self-start lg:overflow-y-auto lg:pr-1">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="bo-loc-san-pham"
        className="btn btn-outline w-full justify-between lg:hidden"
      >
        <span>
          Bộ lọc
          {active > 0 && <span className="ml-2 text-[0.875rem] font-normal">({active} đang chọn)</span>}
        </span>
        <IconChevronDown className={cx('h-5 w-5 transition-transform duration-300', open && 'rotate-180')} aria-hidden />
      </button>

      {/* Mobile: chọn một mục lọc (link) xong thì tự đóng bảng lọc; nút ▾ mở nhóm con là <button> nên không đóng */}
      <div
        id="bo-loc-san-pham"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a')) setOpen(false)
        }}
        className={cx('card mt-3 px-4 py-1 lg:mt-0 lg:block lg:px-5', !open && 'hidden')}
      >
        <FilterGroup title="Nhóm sản phẩm">
          <OptionList options={groupOptions} />
        </FilterGroup>
        {gift && (
          <FilterGroup title="Gói quà">
            <OptionList options={packageOptions} />
          </FilterGroup>
        )}
        {gift && (hasRecipients || f.tang) && (
          <FilterGroup title="Dành tặng">
            <OptionList options={recipientOptions} />
          </FilterGroup>
        )}
        {/* Dịp và Khoảng giá thu gọn sẵn, bấm tiêu đề mới mở (khách yêu cầu 21/12/2026); đang lọc theo nhóm đó thì mở sẵn */}
        <FilterGroup title="Dịp tặng / lễ" defaultOpen={!!f.dip}>
          <OptionList options={occasionOptions} />
        </FilterGroup>
        <FilterGroup title="Khoảng giá" defaultOpen={!!f.gia}>
          <OptionList options={priceOptions} />
        </FilterGroup>

        <div className={cx('flex flex-col gap-2 border-t border-line py-4', active === 0 && 'lg:hidden')}>
          {active > 0 && (
            <Link href="/san-pham" scroll={false} className="btn btn-earth w-full">
              Bỏ lọc
            </Link>
          )}
          <button type="button" onClick={() => setOpen(false)} className="btn btn-outline w-full lg:hidden">
            Xem {count} sản phẩm
          </button>
        </div>
      </div>
    </aside>
  )
}

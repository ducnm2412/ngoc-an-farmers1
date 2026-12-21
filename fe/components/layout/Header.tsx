'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { siteConfig } from '@/config/site'
import { useCatalog } from '@/components/providers/CatalogProvider'
import { useCart } from '@/lib/cart'
import { cx } from '@/lib/format'
import BrandIcon from '@/components/common/BrandIcon'
import { IconCart, IconChevronDown, IconClose, IconMenu, IconPhone, IconSearch, IconZalo } from '@/components/common/Icons'
import SearchBox from '@/components/common/SearchBox'
import { HotRibbon } from '@/components/common/HotTag'
import { categoryHref } from '@/lib/productFilters'

const isActive = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname.startsWith(href)

export default function Header() {
  const pathname = usePathname()
  const { count } = useCart()
  const { categories } = useCatalog()
  const [open, setOpen] = useState(false)
  // Menu mobile bắt đầu ngay dưới mép header (TopBar phía trên cuộn đi được nên đo lúc mở)
  const headerRef = useRef<HTMLElement>(null)
  const [menuTop, setMenuTop] = useState<number>()
  // Ô tìm sản phẩm thả xuống dưới header (mọi cỡ màn hình)
  const [searchOpen, setSearchOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  // Dropdown "Sản phẩm" mở bằng CSS hover/focus-within → sau khi bấm 1 mục thì ép đóng,
  // giữ đóng cho tới khi chuột rời khỏi mục menu (tránh mở lại ngay vì chuột còn nằm trên đó)
  const [dropdownShut, setDropdownShut] = useState(false)
  const shutDropdown = () => {
    ;(document.activeElement as HTMLElement | null)?.blur()
    setDropdownShut(true)
  }
  useEffect(() => {
    // Đã cuộn → hiện viền + bóng nhẹ để tách header khỏi nội dung
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Đóng menu khi chuyển trang
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    setLastPath(pathname)
    setOpen(false)
    setSearchOpen(false)
  }

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [open])

  const tone = 'text-earth-deep'

  // Menu chia 2 nửa quanh logo: 2 mục bên trái, phần còn lại bên phải
  const half = Math.ceil(siteConfig.nav.length / 2)
  const navLeft = siteConfig.nav.slice(0, half)
  const navRight = siteConfig.nav.slice(half)

  const renderNavItem = (item: (typeof siteConfig.nav)[number]) => {
    const active = isActive(pathname, item.href)
    const linkCls = cx(
      'relative inline-flex items-center gap-1 rounded-full px-4 py-2 text-[0.95rem] font-medium transition-colors',
      active ? 'text-terracotta-deep' : 'text-earth-deep hover:text-terracotta-deep',
    )
    if (!('hasMenu' in item)) {
      return (
        <li key={item.href}>
          <Link href={item.href} className={linkCls} aria-current={active ? 'page' : undefined}>
            {item.label}
            {active && <ActiveDot />}
          </Link>
        </li>
      )
    }
    return (
      <li key={item.href} className="group relative" onMouseLeave={() => setDropdownShut(false)}>
        <Link href={item.href} className={linkCls} aria-current={active ? 'page' : undefined} aria-haspopup="true">
          {item.label}
          <IconChevronDown
            className={cx(
              'h-4 w-4 transition-transform duration-300',
              !dropdownShut && 'group-hover:rotate-180 group-focus-within:rotate-180',
            )}
          />
          {active && <ActiveDot />}
        </Link>
        {/* Dropdown 6 nhóm */}
        <div
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('a')) shutDropdown()
          }}
          className={cx(
            'invisible absolute left-1/2 top-full w-[40rem] -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition-all duration-300',
            !dropdownShut &&
              'group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100',
          )}
        >
          <div className="card grid grid-cols-2 gap-1 p-3 shadow-[var(--shadow-lift)]">
            {categories.map((c, i) => (
              <Link
                key={c.id}
                href={categoryHref(c.id)}
                className="relative flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-cream"
              >
                {c.hot && <HotRibbon />}
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream p-1.5">
                  <BrandIcon icon={c.icon} className="h-full w-full" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[0.9rem] font-semibold leading-snug text-earth-deep">
                    <span className="mr-1.5 text-terracotta-deep">{String(i + 1).padStart(2, '0')}</span>
                    {c.name}
                    {c.hot && <span className="sr-only"> (HOT)</span>}
                  </span>
                  <span className="block truncate text-[0.875rem] text-muted">{c.hint}</span>
                </span>
              </Link>
            ))}
            <Link
              href="/san-pham"
              className="flex items-center justify-center gap-2 rounded-xl bg-earth p-2.5 text-[0.9rem] font-semibold text-ivory transition-colors hover:bg-earth-deep"
            >
              Xem tất cả sản phẩm
            </Link>
          </div>
        </div>
      </li>
    )
  }


  return (
    <header
      ref={headerRef}
      className={cx(
        'relative border-b bg-white transition-[border-color,box-shadow] duration-300 ease-[var(--ease-nature)]',
        scrolled ? 'border-line shadow-[var(--shadow-soft)]' : 'border-transparent',
      )}
    >
      {/* Desktop: [2 mục menu] [logo giữa] [2 mục menu … hành động]. Mobile: [nút menu] [logo giữa] [giỏ hàng] */}
      <div className="container-x grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-4 lg:h-[4.5rem] lg:gap-8">
        <div className="flex items-center justify-start lg:justify-end">
          <button
            type="button"
            className={cx('-ml-2 inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-500 hover:bg-sand/30 lg:hidden', tone)}
            aria-label={open ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => {
              setSearchOpen(false)
              setMenuTop(headerRef.current?.getBoundingClientRect().bottom)
              setOpen((v) => !v)
            }}
          >
            {open ? <IconClose className="h-6 w-6" /> : <IconMenu className="h-6 w-6" />}
          </button>
          <nav aria-label="Menu chính" className="hidden lg:block">
            <ul className="flex items-center gap-1">{navLeft.map(renderNavItem)}</ul>
          </nav>
        </div>

        {/* Logo giữa */}
        <Link href="/" className="shrink-0 justify-self-center" aria-label={`${siteConfig.name} – Trang chủ`}>
          <Image
            src="/images/brand/logo-wordmark.png"
            alt={siteConfig.name}
            width={1200}
            height={363}
            preload
            className="h-10 w-auto lg:h-12"
            sizes="180px"
          />
        </Link>

        <div className="flex items-center justify-end gap-2 lg:justify-between">
          <nav aria-label="Menu chính (tiếp)" className="hidden lg:block">
            <ul className="flex items-center gap-1">{navRight.map(renderNavItem)}</ul>
          </nav>
          {/* Hành động */}
          <div className="flex items-center gap-2">
            <a
              href={siteConfig.links.zalo}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost hidden min-h-0! px-4! py-2.5! xl:inline-flex"
            >
              <IconPhone className="h-4 w-4" />
              {siteConfig.contact.phoneDisplay}
            </a>
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                setSearchOpen((v) => !v)
              }}
              aria-label={searchOpen ? 'Đóng tìm kiếm' : 'Tìm sản phẩm'}
              aria-expanded={searchOpen}
              aria-controls="header-search"
              className={cx('inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-500 hover:bg-sand/30', tone)}
            >
              {searchOpen ? <IconClose className="h-6 w-6" /> : <IconSearch className="h-6 w-6" />}
            </button>
            <Link
              href="/gio-hang"
              className={cx('-mr-2 relative inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-500 hover:bg-sand/30 lg:mr-0', tone)}
              aria-label={`Giỏ hàng, ${count} sản phẩm`}
            >
              <IconCart className="h-6 w-6" />
              {count > 0 && (
                /* key = count → mỗi lần thêm hàng, số nảy nhẹ (badge-pop, tắt khi reduced-motion) */
                <span
                  key={count}
                  className="badge-pop absolute -right-1 -top-1 flex h-[1.375rem] min-w-[1.375rem] items-center justify-center rounded-full bg-cta px-1 text-[0.8125rem] font-bold text-white ring-2 ring-white"
                  aria-hidden
                >
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {searchOpen && (
        <div
          id="header-search"
          className="border-t border-line bg-white"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setSearchOpen(false)
          }}
        >
          <div className="container-x py-3 lg:py-4">
            <SearchBox autoFocus onDone={() => setSearchOpen(false)} className="mx-auto max-w-[42rem]" />
          </div>
        </div>
      )}

      {/* Menu mobile */}
      <div
        id="mobile-menu"
        className={cx(
          'fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-cream transition-[opacity,transform] duration-300 lg:hidden',
          open ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-3 opacity-0',
        )}
        style={menuTop === undefined ? undefined : { top: menuTop }}
        aria-hidden={!open}
        inert={!open}
      >
        <nav aria-label="Menu di động" className="container-x pb-28 pt-4">
          <SearchBox onDone={() => setOpen(false)} className="mb-4" />
          <ul className="divide-y divide-line border-y border-line">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cx(
                    'flex items-center justify-between py-4 font-display text-[1.3rem] font-semibold',
                    isActive(pathname, item.href) ? 'text-terracotta-deep' : 'text-earth-deep',
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="eyebrow mb-3 mt-7">6 nhóm sản phẩm</p>
          <ul className="grid grid-cols-2 gap-2.5">
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={categoryHref(c.id)}
                  className="card relative flex h-full items-center gap-2.5 p-2.5 text-[0.875rem] font-semibold leading-snug text-earth-deep"
                >
                  {c.hot && <HotRibbon />}
                  <BrandIcon icon={c.icon} className="h-9 w-9 shrink-0" />
                  <span>
                    {c.name}
                    {c.hot && <span className="sr-only"> (HOT)</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-7 grid grid-cols-2 gap-3">
            <a href={siteConfig.links.zalo} target="_blank" rel="noopener noreferrer" className="btn btn-primary [--zalo-text:var(--color-cta)]">
              <IconZalo className="h-5 w-5" /> Chat Zalo
            </a>
            <a href={siteConfig.links.tel} className="btn btn-outline">
              <IconPhone className="h-5 w-5" /> Gọi ngay
            </a>
          </div>
        </nav>
      </div>
    </header>
  )
}

function ActiveDot() {
  return <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-cta" aria-hidden />
}

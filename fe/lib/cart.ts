'use client'

import { useCallback, useMemo, useSyncExternalStore } from 'react'
import { useCatalog } from '@/components/providers/CatalogProvider'
import type { Product } from '@/types'
import { giftAddonsTotal, hasGiftAddons, normalizeGiftAddons, type GiftAddonPick } from '@/config/giftAddons'

/**
 * Giỏ hàng lưu localStorage, an toàn SSR: server snapshot luôn là giỏ rỗng,
 * client đọc localStorage sau hydrate (useSyncExternalStore) → không lệch hydrate.
 */

/** addons: nâng cấp quà tặng (REQUIREMENTS 14.14). Cùng sản phẩm, khác lựa chọn → 2 dòng riêng */
export type CartLine = { slug: string; qty: number; addons?: GiftAddonPick[] }

/** Khóa 1 dòng giỏ: slug + lựa chọn nâng cấp */
export const lineKey = (slug: string, addons?: readonly GiftAddonPick[]) =>
  addons?.length ? `${slug}|${addons.map((a) => `${a.id}:${a.qty}`).join(',')}` : slug

const KEY = 'ngocan-cart-v1'
const EMPTY: CartLine[] = []
const MAX_QTY = 99

let cache: CartLine[] | null = null
const listeners = new Set<() => void>()

function read(): CartLine[] {
  if (cache) return cache
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) ?? '[]') as CartLine[]
    // Sản phẩm đã ngừng bán (không còn trong danh mục) bị bỏ qua khi tính items bên dưới
    cache = Array.isArray(raw) ? raw.filter((l) => l && typeof l.slug === 'string' && l.qty > 0) : []
  } catch {
    cache = []
  }
  return cache
}

function write(next: CartLine[]) {
  cache = next
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* bộ nhớ đầy / chế độ riêng tư – vẫn giữ trong phiên */
  }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

const keyOf = (l: CartLine) => lineKey(l.slug, normalizeGiftAddons(l.addons))

const noopSubscribe = () => () => {}

/** true sau khi client đã hydrate – dùng để tránh nháy "giỏ trống" */
export function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  )
}

export type CartItem = CartLine & {
  key: string
  product: Product
  addons: GiftAddonPick[]
  /** Giá 1 sản phẩm gồm phụ thu nâng cấp */
  unitPrice: number
  lineTotal: number
}

export function useCart() {
  const lines = useSyncExternalStore(subscribe, read, () => EMPTY)
  const { getProductBySlug } = useCatalog()

  const items = useMemo<CartItem[]>(
    () =>
      lines.flatMap((l) => {
        const product = getProductBySlug(l.slug)
        if (!product) return []
        // Sản phẩm không còn có nâng cấp quà → bỏ lựa chọn nâng cấp
        const addons = hasGiftAddons(product) ? normalizeGiftAddons(l.addons) : []
        const unitPrice = (product.price ?? 0) + giftAddonsTotal(addons)
        return [{ ...l, key: lineKey(l.slug, addons), product, addons, unitPrice, lineTotal: unitPrice * l.qty }]
      }),
    [lines, getProductBySlug],
  )

  const count = items.reduce((s, i) => s + i.qty, 0)
  const total = items.reduce((s, i) => s + i.lineTotal, 0)

  const add = useCallback((slug: string, qty = 1, addons?: readonly GiftAddonPick[]) => {
    const picks = normalizeGiftAddons(addons)
    const key = lineKey(slug, picks)
    const cur = read()
    const found = cur.find((l) => keyOf(l) === key)
    write(
      found
        ? cur.map((l) => (keyOf(l) === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l))
        : [...cur, { slug, qty: Math.min(MAX_QTY, qty), ...(picks.length ? { addons: picks } : {}) }],
    )
  }, [])

  /** key: CartItem.key (slug + lựa chọn nâng cấp) */
  const setQty = useCallback((key: string, qty: number) => {
    const q = Math.max(0, Math.min(MAX_QTY, Math.round(qty)))
    const cur = read()
    write(q === 0 ? cur.filter((l) => keyOf(l) !== key) : cur.map((l) => (keyOf(l) === key ? { ...l, qty: q } : l)))
  }, [])

  const remove = useCallback((key: string) => {
    write(read().filter((l) => keyOf(l) !== key))
  }, [])

  const clear = useCallback(() => write([]), [])

  return { items, count, total, add, setQty, remove, clear }
}

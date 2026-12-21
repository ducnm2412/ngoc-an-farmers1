import type { Metadata } from 'next'
import Image from 'next/image'
import { NoAccess, PageHeader } from '@/components/ui/Layout'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { labelOf, SLOGANS } from '@/lib/options'
import { collections } from '@/lib/db'
import { getMediaMap } from '@/services/media'
import { listCategories, listSubcategories } from '@/services/taxonomy'
import { CategoryEditButton } from './CategoryEditButton'

export const metadata: Metadata = { title: 'Nhóm hàng' }

export default async function CategoriesPage() {
  const user = await requireUser()
  if (!can(user, 'category.write')) return <NoAccess />
  const [cats, subs, { products }] = await Promise.all([listCategories(), listSubcategories(), collections()])
  const [media, counts] = await Promise.all([
    getMediaMap(cats.map((c) => c.image)),
    products.aggregate<{ _id: string; n: number }>([{ $group: { _id: '$category', n: { $sum: 1 } } }]).toArray(),
  ])
  const count = new Map(counts.map((c) => [c._id, c.n]))
  return (
    <>
      <PageHeader title="Nhóm hàng" description="Website có đúng 6 nhóm theo thứ tự cố định. Ở đây chỉ sửa tên, gợi ý, slogan và ảnh của từng nhóm." />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cats.map((c) => {
          const m = media.get(c.image)
          return (
            <li key={c.slug}>
              <div className="card flex h-full flex-col overflow-hidden">
                <div className="relative aspect-[16/9] bg-cream">
                  {m && <Image src={m.url} alt={m.alt} fill sizes="(min-width:1280px) 30vw, (min-width:640px) 45vw, 100vw" className="object-cover" />}
                  <span className="absolute top-3 left-3 grid size-8 place-items-center rounded-full bg-white/95 text-sm font-semibold text-earth-deep">{c.order}</span>
                </div>
                <div className="flex flex-1 flex-col gap-1 p-4">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-display text-lg font-semibold">{c.name}</span>
                    <CategoryEditButton
                      key={c.updatedAt.toISOString()}
                      slug={c.slug}
                      name={c.name}
                      order={c.order}
                      initial={{ name: c.name, hint: c.hint, slogan: c.slogan, icon: c.icon, image: c.image, note: c.note ?? '', hot: !!c.hot }}
                    />
                  </span>
                  <span className="text-sm text-muted">{c.hint}</span>
                  <span className="mt-auto pt-3 text-[0.8125rem] text-earth">
                    {count.get(c.slug) ?? 0} sản phẩm · {subs.filter((s) => s.category === c.slug).length} nhóm con · {labelOf(SLOGANS, c.slogan)}
                  </span>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}

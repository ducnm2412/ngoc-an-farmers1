import type { Metadata } from 'next'
import { NoAccess, PageHeader } from '@/components/ui/Layout'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { collections } from '@/lib/db'
import { listCategories, listSubcategories } from '@/services/taxonomy'
import { SubTable } from './SubTable'

export const metadata: Metadata = { title: 'Nhóm con' }

export default async function SubcategoriesPage() {
  const user = await requireUser()
  if (!can(user, 'subcategory.write')) return <NoAccess />
  const [cats, subs, { products }] = await Promise.all([listCategories(), listSubcategories(), collections()])
  const used = await products
    .aggregate<{ _id: string; n: number }>([
      { $project: { s: { $setUnion: [{ $cond: [{ $ifNull: ['$sub', false] }, ['$sub'], []] }, { $ifNull: ['$alsoIn.sub', []] }] } } },
      { $unwind: '$s' },
      { $group: { _id: '$s', n: { $sum: 1 } } },
    ])
    .toArray()
  const n = new Map(used.map((u) => [u._id, u.n]))
  const groups = cats.map((c) => ({
    slug: c.slug,
    name: c.name,
    subs: subs.filter((s) => s.category === c.slug).map((s) => ({ slug: s.slug, name: s.name, category: s.category, parent: s.parent ?? '', order: s.order, hot: !!s.hot, used: n.get(s.slug) ?? 0 })),
  }))
  return (
    <>
      <PageHeader title="Nhóm con" />
      <SubTable groups={groups} />
    </>
  )
}

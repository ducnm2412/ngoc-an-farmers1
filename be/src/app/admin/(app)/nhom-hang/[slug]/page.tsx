import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { NoAccess, PageHeader } from '@/components/ui/Layout'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { AppError } from '@/lib/errors'
import { getCategory } from '@/services/taxonomy'
import { CategoryForm } from './CategoryForm'

export const metadata: Metadata = { title: 'Sửa nhóm hàng' }

export default async function EditCategoryPage({ params }: PageProps<'/admin/nhom-hang/[slug]'>) {
  const user = await requireUser()
  if (!can(user, 'category.write')) return <NoAccess />
  const { slug } = await params
  const c = await getCategory(slug).catch((e) => {
    if (e instanceof AppError) notFound()
    throw e
  })
  return (
    <>
      <PageHeader back={{ href: '/admin/nhom-hang', label: 'Nhóm hàng' }} title={c.name} description={`Nhóm thứ ${c.order} trên website (thứ tự cố định). Mã nhóm: ${c.slug}.`} />
      <CategoryForm
        key={c.updatedAt.toISOString()}
        slug={c.slug}
        initial={{ name: c.name, hint: c.hint, slogan: c.slogan, icon: c.icon, image: c.image, note: c.note ?? '', hot: !!c.hot }}
      />
    </>
  )
}

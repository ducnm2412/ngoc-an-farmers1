import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ButtonLink } from '@/components/ui/Button'
import { NoAccess, Notice, PageHeader } from '@/components/ui/Layout'
import { requireUser } from '@/lib/auth/current'
import { can } from '@/lib/auth/permissions'
import { AppError } from '@/lib/errors'
import { getProduct } from '@/services/products'
import { ProductForm, type ProductFormValue } from '../ProductForm'
import { productFormOptions } from '../_data'

export const metadata: Metadata = { title: 'Sửa sản phẩm' }

export default async function EditProductPage({ params, searchParams }: PageProps<'/admin/san-pham/[id]'>) {
  const user = await requireUser()
  if (!can(user, 'product.write')) return <NoAccess />
  const { id } = await params
  const isNew = (await searchParams).moi === '1'
  const p = await getProduct(id).catch((e) => {
    if (e instanceof AppError) notFound()
    throw e
  })
  const opts = await productFormOptions()
  const initial: ProductFormValue = {
    name: p.name,
    slug: p.slug,
    category: p.category,
    sub: p.sub ?? '',
    alsoIn: p.alsoIn.map((m) => ({ category: m.category, sub: m.sub ?? '' })),
    occasions: p.occasions,
    price: p.price === null ? '' : String(p.price),
    unit: p.unit,
    images: p.images,
    imageFocus: p.imageFocus ?? '',
    imageZoom: p.imageZoom ? String(p.imageZoom) : '',
    origin: p.origin ?? '',
    ocopCertified: p.ocopCertified,
    certs: p.certs,
    certSample: p.certSample,
    recipients: p.recipients ?? [],
    homemade: p.homemade,
    featured: p.featured,
    signature: p.signature,
    giftBasket: !!p.giftBasket,
    short: p.short,
    description: p.description,
    originNote: p.originNote ?? '',
    active: p.active,
    needsRealPhoto: p.needsRealPhoto,
    sortOrder: String(p.sortOrder),
  }
  // Web: FE_URL, thiếu thì đường dẫn tương đối (admin mở qua <tên miền web>/admin – Multi-Zones)
  const feUrl = process.env.FE_URL?.replace(/\/+$/, '') ?? ''
  return (
    <>
      <PageHeader
        back={{ href: '/admin/san-pham', label: 'Sản phẩm' }}
        title={p.name}
        actions={p.active ? <ButtonLink href={`${feUrl}/san-pham/${p.slug}`} target="_blank" icon="external">Xem trên web</ButtonLink> : undefined}
      />
      {isNew && (
        <div className="mb-6">
          <Notice title="Đã tạo sản phẩm">Sản phẩm đã lên web. Có thể sửa tiếp ở đây.</Notice>
        </div>
      )}
      <ProductForm key={p.updatedAt.toISOString()} id={id} initial={initial} {...opts} canDelete={can(user, 'product.delete')} />
    </>
  )
}

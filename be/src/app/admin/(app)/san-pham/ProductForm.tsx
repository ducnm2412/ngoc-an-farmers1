'use client'

import { useMemo, useState } from 'react'
import { Button, IconButton } from '@/components/ui/Button'
import { Card } from '@/components/ui/Layout'
import { ChipGroup, SelectField, Switch, TextAreaField, TextField } from '@/components/ui/Field'
import { useConfirm } from '@/components/ui/Confirm'
import { useSave, useUnsavedWarning } from '@/components/ui/useSave'
import { useToast } from '@/components/ui/Toast'
import { ImagePicker } from '@/components/admin/ImagePicker'
import { CERTS, ORIGINS } from '@/lib/options'
import { GIFT_CATEGORY, GIFT_RECIPIENTS, giftPackageFor, giftPackageName, isGiftProduct, type GiftRecipientId } from '@/lib/shared'
import type { CertId, Origin } from '@/lib/types'
import { createProductAction, deleteProductAction, updateProductAction } from './actions'

export type ProductFormValue = {
  name: string
  slug: string
  category: string
  sub: string
  alsoIn: { category: string; sub: string }[]
  occasions: string[]
  price: string
  unit: string
  images: string[]
  imageFocus: string
  imageZoom: string
  origin: Origin | ''
  ocopCertified: boolean
  certs: CertId[]
  certSample: boolean
  recipients: GiftRecipientId[]
  homemade: boolean
  featured: boolean
  signature: boolean
  giftBasket: boolean
  short: string
  description: string
  originNote: string
  active: boolean
  needsRealPhoto: boolean
  sortOrder: string
}

export const EMPTY_PRODUCT: ProductFormValue = {
  name: '',
  slug: '',
  category: '',
  sub: '',
  alsoIn: [],
  occasions: [],
  price: '',
  unit: '',
  images: [],
  imageFocus: '',
  imageZoom: '',
  origin: 'viet',
  ocopCertified: false,
  certs: [],
  certSample: false,
  recipients: [],
  homemade: false,
  featured: false,
  signature: false,
  giftBasket: false,
  short: '',
  description: '',
  originNote: '',
  active: true,
  needsRealPhoto: false,
  sortOrder: '100',
}

type Opt = { value: string; label: string }

export function ProductForm({
  id,
  initial,
  categories,
  subcategories,
  occasions,
  canDelete,
}: {
  id?: string
  initial: ProductFormValue
  categories: Opt[]
  subcategories: (Opt & { category: string })[]
  occasions: Opt[]
  canDelete: boolean
}) {
  const [v, setV] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const { pending, errors, setErrors, save } = useSave()
  const toast = useToast()
  // "Giá liên hệ": không ghi giá, web hiện "Liên hệ báo giá" (giá để trống). Sản phẩm mới phải nhập giá hoặc chọn ô này
  const [contactPrice, setContactPrice] = useState(!!id && !initial.price)
  const [priceErr, setPriceErr] = useState<string>()
  const del = useSave()
  const confirm = useConfirm()
  const dirty = useMemo(() => JSON.stringify(v) !== JSON.stringify(saved), [v, saved])
  useUnsavedWarning(dirty)

  const set = <K extends keyof ProductFormValue>(k: K, val: ProductFormValue[K]) => setV((s) => ({ ...s, [k]: val }))
  const subsOf = (cat: string) => subcategories.filter((s) => s.category === cat)
  // Quà tặng (nhóm chính hoặc nhóm phụ): gói tự tính theo giá ở server (REQUIREMENTS mục 5 + 14.13), chỉ hiện để xem
  const isGift = isGiftProduct(v)
  const priceDigits = contactPrice ? '' : v.price.replace(/\D/g, '')
  const pkgName = giftPackageName(priceDigits ? giftPackageFor(Number(priceDigits)) : undefined)
  const certOptions = v.category === 'thuc-duong' ? CERTS.filter((c) => c.value !== 'dac-san-vung-mien') : v.category === 'trai-cay-tuoi' ? CERTS.filter((c) => c.value === 'dac-san-vung-mien') : []

  // Chỉ hiện ô liên quan tới nhóm đang chọn: OCOP cho Thực dưỡng / Nhà Ngọc An, "Nhà Ngọc An làm" cho nhóm Nhà Ngọc An
  const showOcop = v.category === 'thuc-duong' || v.category === 'nha-ngoc-an'
  const showHomemade = v.category === 'nha-ngoc-an'
  // Hàng Quà tặng luôn có nâng cấp quà; nhóm khác (vd. giỏ quà Tết thực dưỡng) bật tay
  const showGiftBasket = !!v.category && v.category !== GIFT_CATEGORY && !v.alsoIn.some((m) => m.category === GIFT_CATEGORY)
  const payload = () => ({
    ...v,
    ocopCertified: showOcop && v.ocopCertified,
    homemade: showHomemade && v.homemade,
    price: v.price.replace(/\D/g, ''),
    certs: v.certs.filter((c) => certOptions.some((o) => o.value === c)),
    certSample: certOptions.length && v.category === 'thuc-duong' ? v.certSample : false,
    recipients: isGift ? v.recipients : [],
    giftBasket: showGiftBasket && v.giftBasket,
  })

  const submit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    // Kiểm tra mọi ô bắt buộc cùng lúc (khớp schema ở server) để lỗi hiện một lượt, không từng đợt
    const missing: Record<string, string> = {}
    if (!v.name.trim()) missing.name = 'Vui lòng nhập tên sản phẩm'
    if (!v.category) missing.category = 'Chọn nhóm'
    if (!v.unit.trim()) missing.unit = 'Vui lòng nhập đơn vị (bó, giỏ, hộp, kg…)'
    if (!v.images.length) missing.images = 'Chọn ít nhất 1 ảnh'
    if (!v.short.trim()) missing.short = 'Vui lòng nhập mô tả ngắn'
    if (!v.description.trim()) missing.description = 'Vui lòng nhập mô tả chi tiết'
    v.alsoIn.forEach((m, i) => {
      if (!m.category) missing[`alsoIn.${i}.category`] = 'Chọn nhóm'
    })
    const noPrice = !contactPrice && !v.price.replace(/\D/g, '')
    setPriceErr(noPrice ? 'Nhập giá, hoặc chọn “Giá liên hệ”.' : undefined)
    if (noPrice || Object.keys(missing).length) {
      setErrors(missing)
      toast.error('Còn ô bắt buộc chưa điền – xem các ô tô đỏ.')
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]')?.focus())
      return
    }
    if (id) save(() => updateProductAction(id, payload()), { onOk: () => setSaved(v) })
    else {
      setSaved(v) // tránh cảnh báo rời trang khi chuyển sang trang sửa
      save(() => createProductAction(payload()), { onOk: () => undefined })
    }
  }

  const remove = async () => {
    if (!id) return
    const ok = await confirm({ title: 'Xóa sản phẩm này?', message: 'Sản phẩm biến mất khỏi web và không khôi phục được. Muốn tạm ẩn thì tắt “Hiện trên web”.', confirmLabel: 'Xóa sản phẩm', danger: true })
    if (ok) {
      setSaved(v)
      del.save(() => deleteProductAction(id))
    }
  }

  // 2 cột (nội dung + Hiển thị) chỉ từ xl; ô trong thẻ chia 2 cột theo bề rộng thẻ (@container), không theo màn hình
  return (
    <form onSubmit={submit} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]" noValidate>
      <div className="flex min-w-0 flex-col gap-6">
        <Card title="Thông tin chính">
          <div className="@container"><div className="grid gap-5 @lg:grid-cols-2">
            <TextField className="@lg:col-span-2" label="Tên sản phẩm" required value={v.name} onValue={(x) => set('name', x)} error={errors.name} maxLength={120} />
            <SelectField
              label="Nhóm"
              required
              value={v.category}
              placeholder="Chọn nhóm"
              options={categories}
              onValue={(x) => setV((s) => ({ ...s, category: x, sub: '' }))}
              error={errors.category}
            />
            <SelectField
              label="Nhóm con"
              value={v.sub}
              placeholder={subsOf(v.category).length ? 'Không chọn' : 'Nhóm này không chia nhóm con'}
              options={subsOf(v.category)}
              onValue={(x) => set('sub', x)}
              disabled={!subsOf(v.category).length}
              error={errors.sub}
            />
            <div className="flex flex-col gap-2">
              <TextField
                label="Giá (VND)"
                required={!contactPrice}
                inputMode="numeric"
                value={contactPrice ? '' : v.price}
                disabled={contactPrice}
                placeholder={contactPrice ? 'Liên hệ báo giá' : 'vd. 350000'}
                onValue={(x) => {
                  setPriceErr(undefined)
                  set('price', x.replace(/[^\d.]/g, ''))
                }}
                hint={contactPrice ? 'Web hiện “Liên hệ báo giá”; khách không đặt online được, chỉ nhắn Zalo / gọi.' : 'Giá tham khảo.'}
                error={priceErr ?? errors.price}
              />
              <label className="flex min-h-11 w-fit cursor-pointer select-none items-center gap-2.5 text-[0.9375rem] text-ink">
                <input
                  type="checkbox"
                  className="size-5 accent-[var(--color-earth)]"
                  checked={contactPrice}
                  onChange={(e) => {
                    setContactPrice(e.target.checked)
                    setPriceErr(undefined)
                    if (e.target.checked) set('price', '')
                  }}
                />
                Giá liên hệ (không ghi giá)
              </label>
            </div>
            <TextField label="Đơn vị" required value={v.unit} onValue={(x) => set('unit', x)} placeholder="bó, giỏ, hộp, kg…" error={errors.unit} maxLength={30} />
            <TextAreaField className="@lg:col-span-2" label="Mô tả ngắn" required rows={2} maxLength={160} value={v.short} onValue={(x) => set('short', x)} hint="Hiện trên thẻ sản phẩm." error={errors.short} />
            <TextAreaField className="@lg:col-span-2" label="Mô tả chi tiết" required rows={6} maxLength={4000} value={v.description} onValue={(x) => set('description', x)} error={errors.description} />
          </div></div>
        </Card>

        <Card title="Ảnh" description="Ảnh đầu là ảnh đại diện.">
          <ImagePicker multiple label="Ảnh sản phẩm" value={v.images} onChange={(x) => set('images', x)} error={errors.images} focus={v.imageFocus || undefined} />
        </Card>

        <Card title="Dịp tặng & nhóm phụ">
          <ChipGroup label="Dịp tặng" options={occasions} value={v.occasions} onChange={(x) => set('occasions', x)} error={errors.occasions} />
          <div className="mt-6">
            <p className="mb-1 text-sm font-semibold text-earth-deep">Hiện thêm ở nhóm khác</p>
            <p className="mb-3 text-[0.8125rem] text-muted">Ví dụ cây vừa ở “Cây xanh” vừa ở “Quà tặng”. Không cần nhân bản sản phẩm.</p>
            <div className="flex flex-col gap-3">
              {v.alsoIn.map((m, i) => (
                <div key={i} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                  <SelectField
                    label={`Nhóm ${i + 1}`}
                    value={m.category}
                    placeholder="Chọn nhóm"
                    options={categories}
                    onValue={(x) => set('alsoIn', v.alsoIn.map((a, j) => (j === i ? { category: x, sub: '' } : a)))}
                    error={errors[`alsoIn.${i}.category`]}
                  />
                  <SelectField
                    label="Nhóm con"
                    value={m.sub}
                    placeholder="Không chọn"
                    options={subsOf(m.category)}
                    disabled={!subsOf(m.category).length}
                    onValue={(x) => set('alsoIn', v.alsoIn.map((a, j) => (j === i ? { ...a, sub: x } : a)))}
                    error={errors[`alsoIn.${i}.sub`]}
                  />
                  <IconButton icon="trash" label="Bỏ dòng này" onClick={() => set('alsoIn', v.alsoIn.filter((_, j) => j !== i))} className="mb-0.5 hover:!text-rose-deep" />
                </div>
              ))}
              {v.alsoIn.length < 6 && (
                <Button type="button" size="sm" icon="plus" className="self-start" onClick={() => set('alsoIn', [...v.alsoIn, { category: '', sub: '' }])}>
                  Thêm nhóm
                </Button>
              )}
            </div>
          </div>
        </Card>

        {isGift && (
          <Card title="Quà tặng" description="Hiện vì sản phẩm thuộc nhóm Quà tặng (nhóm chính hoặc nhóm phụ).">
            <p className="mb-5 text-[0.9375rem] text-ink">
              <span className="font-semibold text-earth-deep">Gói (tự tính theo giá): </span>
              {pkgName ?? 'Chưa có – nhập giá để tự xếp gói'}
            </p>
            <ChipGroup
              label="Dành tặng"
              options={GIFT_RECIPIENTS.map((r) => ({ value: r.id, label: r.label }))}
              value={v.recipients}
              onChange={(x) => set('recipients', x)}
              error={errors.recipients}
              hint="Khách lọc quà theo người nhận trên web."
            />
          </Card>
        )}

        <Card title={certOptions.length || showOcop || showHomemade ? 'Nguồn gốc & chứng nhận' : 'Nguồn gốc'}>
          <div className="@container"><div className="grid gap-5 @lg:grid-cols-2">
            <SelectField label="Nguồn gốc" value={v.origin} placeholder="Không ghi" options={ORIGINS} onValue={(x) => set('origin', x)} error={errors.origin} />
            <TextAreaField className="@lg:col-span-2" label="Ghi chú nguồn gốc" rows={2} maxLength={1000} value={v.originNote} onValue={(x) => set('originNote', x)} error={errors.originNote} />
          </div></div>
          {(certOptions.length > 0 || showOcop || showHomemade) && (
          <div className="mt-6 flex flex-col gap-4">
            {certOptions.length > 0 && (
              <ChipGroup
                label={v.category === 'trai-cay-tuoi' ? 'Nhãn' : 'Chứng nhận'}
                options={certOptions}
                value={v.certs}
                onChange={(x) => set('certs', x)}
                error={errors.certs}
                hint="Chỉ gắn khi đã xác nhận thật. Chứng nhận minh họa thì bật “Chứng nhận mẫu”."
              />
            )}
            {v.category === 'thuc-duong' && v.certs.length > 0 && (
              <Switch checked={v.certSample} onChange={(x) => set('certSample', x)} label="Chứng nhận mẫu (minh họa)" description="Bật khi logo chứng nhận chỉ để minh họa, chưa có giấy tờ thật." />
            )}
            {showOcop && <Switch checked={v.ocopCertified} onChange={(x) => set('ocopCertified', x)} label="Đạt OCOP thật" description="Chỉ bật khi sản phẩm đã được công nhận OCOP." />}
            {showHomemade && <Switch checked={v.homemade} onChange={(x) => set('homemade', x)} label="Nhà Ngọc An làm" />}
          </div>
          )}
        </Card>
      </div>

      <aside className="flex flex-col gap-6 xl:sticky xl:top-6 xl:self-start">
        <Card title="Hiển thị">
          <div className="flex flex-col gap-4">
            <Switch checked={v.active} onChange={(x) => set('active', x)} label="Hiện trên web" description="Tắt để tạm ẩn, không mất dữ liệu." />
            <Switch checked={v.featured} onChange={(x) => set('featured', x)} label="Nổi bật ở trang chủ" />
            <Switch checked={v.signature} onChange={(x) => set('signature', x)} label="Sản phẩm đặc trưng" />
            {showGiftBasket && (
              <Switch
                checked={v.giftBasket}
                onChange={(x) => set('giftBasket', x)}
                label="Là giỏ/hộp quà"
                description="Bật để trang sản phẩm hiện khung “Nâng cấp quà tặng”. Hàng Quà tặng luôn có sẵn."
              />
            )}
            <Switch checked={v.needsRealPhoto} onChange={(x) => set('needsRealPhoto', x)} label="Cần ảnh thật" description="Đánh dấu để nhớ thay ảnh minh họa." />
            <TextField label="Slug (đường dẫn)" value={v.slug} onValue={(x) => set('slug', x)} placeholder="tự tạo từ tên" hint="Đổi slug làm link cũ hết hiệu lực." error={errors.slug} />
          </div>
        </Card>
        <div className="hidden flex-col gap-2 xl:flex">
          <Button type="submit" variant="primary" loading={pending} icon="check" className="w-full">
            {id ? 'Lưu thay đổi' : 'Tạo sản phẩm'}
          </Button>
          {dirty && <p className="text-center text-[0.8125rem] text-amber-deep">Có thay đổi chưa lưu</p>}
          {id && canDelete && (
            <Button type="button" variant="danger" loading={del.pending} icon="trash" className="w-full" onClick={remove}>
              Xóa sản phẩm
            </Button>
          )}
        </div>
      </aside>

      {/* Điện thoại: thanh lưu dính đáy màn hình (form dài) */}
      <div className="sticky bottom-0 z-10 -mx-4 flex items-center gap-3 border-t border-line bg-ivory/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 xl:hidden">
        <Button type="submit" variant="primary" loading={pending} icon="check" className="flex-1">
          {id ? 'Lưu thay đổi' : 'Tạo sản phẩm'}
        </Button>
        {id && canDelete && <IconButton icon="trash" label="Xóa sản phẩm" onClick={remove} disabled={del.pending} className="hover:!text-rose-deep" />}
      </div>
    </form>
  )
}

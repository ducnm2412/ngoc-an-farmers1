'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Layout'
import { SelectField, TextAreaField, TextField } from '@/components/ui/Field'
import { useSave, useUnsavedWarning } from '@/components/ui/useSave'
import { ImagePicker } from '@/components/admin/ImagePicker'
import { CATEGORY_ICONS, SLOGANS } from '@/lib/options'
import type { CategoryIcon, SloganKey } from '@/lib/types'
import { updateCategoryAction } from '../actions'

export type CategoryValue = { name: string; hint: string; slogan: SloganKey | ''; icon: CategoryIcon | ''; image: string; note: string; hot: boolean }

type Value = CategoryValue

/**
 * Form sửa nhóm hàng. `inDialog`: dùng trong popup ở trang danh sách (nút Hủy + Lưu ở đáy popup,
 * lưu xong gọi onSaved để đóng); không có thì là trang riêng /admin/nhom-hang/<slug>.
 */
export function CategoryForm({
  slug,
  initial,
  inDialog,
  onDirty,
  onSaved,
  onCancel,
}: {
  slug: string
  initial: Value
  inDialog?: boolean
  onDirty?: (dirty: boolean) => void
  onSaved?: () => void
  onCancel?: () => void
}) {
  const [v, setV] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const { pending, errors, save } = useSave()
  const dirty = JSON.stringify(v) !== JSON.stringify(saved)
  useUnsavedWarning(dirty)
  useEffect(() => onDirty?.(dirty), [dirty, onDirty])
  const set = <K extends keyof Value>(k: K, x: Value[K]) => setV((s) => ({ ...s, [k]: x }))

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        save(() => updateCategoryAction(slug, v), {
          onOk: () => {
            setSaved(v)
            onDirty?.(false)
            onSaved?.()
          },
        })
      }}
      className={inDialog ? 'flex min-h-0 flex-1 flex-col' : 'flex max-w-3xl flex-col gap-6'}
    >
      <Wrap inDialog={inDialog}>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Tên nhóm" required value={v.name} onValue={(x) => set('name', x)} maxLength={80} error={errors.name} />
          <TextField label="Gợi ý ngắn" required value={v.hint} onValue={(x) => set('hint', x)} maxLength={80} error={errors.hint} />
          <SelectField label="Slogan đi kèm" required value={v.slogan} options={SLOGANS} onValue={(x) => set('slogan', x)} error={errors.slogan} hint="6 slogan nguyên văn của thương hiệu." />
          <SelectField label="Biểu tượng" required value={v.icon} options={CATEGORY_ICONS} onValue={(x) => set('icon', x)} error={errors.icon} />
          <div className="sm:col-span-2">
            <ImagePicker label="Ảnh nhóm" value={v.image ? [v.image] : []} onChange={(ids) => set('image', ids[0] ?? '')} error={errors.image} />
          </div>
          <TextAreaField className="sm:col-span-2" label="Ghi chú" rows={3} maxLength={600} value={v.note} onValue={(x) => set('note', x)} error={errors.note} />
          <label className="flex min-h-10 items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" checked={v.hot} onChange={(e) => set('hot', e.target.checked)} className="size-4 accent-earth" />
            Gắn nhãn HOT cạnh tên nhóm trên web
          </label>
        </div>
      </Wrap>
      <div className={inDialog ? 'flex flex-wrap items-center justify-end gap-3 border-t border-line px-5 py-3' : 'flex items-center gap-3'}>
        {dirty && <span className={`text-[0.8125rem] text-amber-deep ${inDialog ? 'mr-auto' : 'order-last'}`}>Có thay đổi chưa lưu</span>}
        {inDialog && <Button onClick={onCancel}>Hủy</Button>}
        <Button type="submit" variant="primary" icon="check" loading={pending} disabled={!dirty}>
          Lưu thay đổi
        </Button>
      </div>
    </form>
  )
}

function Wrap({ inDialog, children }: { inDialog?: boolean; children: React.ReactNode }) {
  return inDialog ? <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">{children}</div> : <Card>{children}</Card>
}

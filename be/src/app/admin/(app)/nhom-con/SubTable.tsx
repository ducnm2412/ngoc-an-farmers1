'use client'

import { useState } from 'react'
import { Button, IconButton } from '@/components/ui/Button'
import { useConfirm } from '@/components/ui/Confirm'
import { useSave } from '@/components/ui/useSave'
import { createSubAction, deleteSubAction, updateSubAction } from './actions'

type Sub = { slug: string; name: string; category: string; parent: string; order: number; hot: boolean; used: number }

/** Nhóm con có thể làm cha: cùng nhóm, chưa nằm dưới nhóm con khác (chỉ 1 cấp) */
const parentOptions = (subs: Sub[], self?: string) => subs.filter((x) => !x.parent && x.slug !== self)

function ParentSelect({ value, onChange, options, error, label }: { value: string; onChange: (v: string) => void; options: Sub[]; error?: string; label: string }) {
  return (
    <>
      <select className="control !min-h-10 !py-1.5 text-sm" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined}>
        <option value="">Không thuộc nhóm con nào</option>
        {options.map((o) => (
          <option key={o.slug} value={o.slug}>
            Nằm trong “{o.name}”
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-[0.8125rem] text-rose-deep">{error}</p>}
    </>
  )
}

function Row({ s, siblings }: { s: Sub; siblings: Sub[] }) {
  const [name, setName] = useState(s.name)
  const [order, setOrder] = useState(String(s.order))
  const [parent, setParent] = useState(s.parent)
  const [hot, setHot] = useState(s.hot)
  // Nhóm con đang có nhóm con bên dưới thì không đặt cha được (chỉ 1 cấp)
  const hasChildren = siblings.some((x) => x.parent === s.slug)
  const { pending, errors, save } = useSave()
  const del = useSave()
  const confirm = useConfirm()
  const dirty = name !== s.name || order !== String(s.order) || parent !== s.parent || hot !== s.hot
  return (
    <li className={`grid grid-cols-[1fr_5rem] items-start gap-2 border-t border-line py-3 first:border-t-0 sm:grid-cols-[1fr_6rem_auto] ${s.parent ? 'pl-5' : ''}`}>
      <div>
        <input className="control" aria-label="Tên nhóm con" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={errors.name ? true : undefined} maxLength={80} />
        <p className="mt-1 text-xs text-muted">
          {s.slug} · {s.used} sản phẩm
        </p>
        {errors.name && <p className="text-[0.8125rem] text-rose-deep">{errors.name}</p>}
        <label className="mt-2 flex min-h-10 items-center gap-2 text-sm">
          <input type="checkbox" checked={hot} onChange={(e) => setHot(e.target.checked)} className="size-4 accent-earth" />
          Gắn nhãn HOT trên web
        </label>
        {!hasChildren && parentOptions(siblings, s.slug).length > 0 && (
          <div className="mt-2">
            <ParentSelect label={`Nhóm con cha của ${s.name}`} value={parent} onChange={setParent} options={parentOptions(siblings, s.slug)} error={errors.parent} />
          </div>
        )}
      </div>
      <input className="control" aria-label="Thứ tự" inputMode="numeric" value={order} onChange={(e) => setOrder(e.target.value.replace(/\D/g, ''))} />
      <div className="col-span-2 flex gap-1 sm:col-span-1">
        <Button size="sm" variant="earth" disabled={!dirty} loading={pending} onClick={() => save(() => updateSubAction(s.slug, { name, order, parent, hot }))}>
          Lưu
        </Button>
        <IconButton
          icon="trash"
          label={`Xóa ${s.name}`}
          disabled={del.pending}
          className="hover:!text-rose-deep"
          onClick={async () => {
            if (await confirm({ title: `Xóa nhóm con “${s.name}”?`, message: s.used ? `Còn ${s.used} sản phẩm thuộc nhóm con này nên chưa xóa được.` : 'Không khôi phục được.', confirmLabel: 'Xóa', danger: true }))
              del.save(() => deleteSubAction(s.slug))
          }}
        />
      </div>
    </li>
  )
}

function AddRow({ category, subs }: { category: string; subs: Sub[] }) {
  const [name, setName] = useState('')
  const [parent, setParent] = useState('')
  const { pending, errors, save } = useSave()
  return (
    <form
      className="mt-3 flex flex-wrap items-start gap-2 border-t border-dashed border-line-strong pt-3"
      onSubmit={(e) => {
        e.preventDefault()
        save(() => createSubAction({ name, category, parent, order: 99 }), {
          onOk: () => {
            setName('')
            setParent('')
          },
        })
      }}
    >
      <div className="min-w-0 flex-1">
        <input className="control" placeholder="Tên nhóm con mới" aria-label="Tên nhóm con mới" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} aria-invalid={errors.name ? true : undefined} />
        {errors.name && <p className="mt-1 text-[0.8125rem] text-rose-deep">{errors.name}</p>}
        {parentOptions(subs).length > 0 && (
          <div className="mt-2">
            <ParentSelect label="Nhóm con cha của nhóm con mới" value={parent} onChange={setParent} options={parentOptions(subs)} error={errors.parent} />
          </div>
        )}
      </div>
      <Button type="submit" size="sm" icon="plus" loading={pending} disabled={!name.trim()}>
        Thêm
      </Button>
    </form>
  )
}

export function SubTable({ groups }: { groups: { slug: string; name: string; subs: Sub[] }[] }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {groups.map((g) => (
        <section key={g.slug} className="card p-5">
          <h2 className="mb-2 font-display text-lg font-semibold">{g.name}</h2>
          {g.subs.length ? (
            <ul>
              {g.subs.map((s) => (
                <Row key={`${s.slug}-${s.name}-${s.order}-${s.parent}-${s.hot}`} s={s} siblings={g.subs} />
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Nhóm này chưa chia nhóm con.</p>
          )}
          <AddRow category={g.slug} subs={g.subs} />
        </section>
      ))}
    </div>
  )
}

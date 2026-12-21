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
    <span className="inline-flex flex-col">
      <select
        className="control !min-h-9 !w-44 !py-1 !pl-2.5 !pr-7 text-[0.8125rem]"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
      >
        <option value="">Nhóm con cấp 1</option>
        {options.map((o) => (
          <option key={o.slug} value={o.slug}>
            Nằm trong “{o.name}”
          </option>
        ))}
      </select>
      {error && <span className="mt-1 text-[0.8125rem] text-rose-deep">{error}</span>}
    </span>
  )
}

/** Mỗi nhóm con là 1 ô viền riêng: dòng 1 tên · thứ tự · Lưu · Xóa; dòng 2 slug, số sản phẩm, HOT, nhóm cha */
function Row({ s, siblings }: { s: Sub; siblings: Sub[] }) {
  const [name, setName] = useState(s.name)
  const [order, setOrder] = useState(String(s.order))
  const [parent, setParent] = useState(s.parent)
  const [hot, setHot] = useState(s.hot)
  // Nhóm con đang có nhóm con bên dưới thì không đặt cha được (chỉ 1 cấp)
  const hasChildren = siblings.some((x) => x.parent === s.slug)
  const parents = hasChildren ? [] : parentOptions(siblings, s.slug)
  const { pending, errors, save } = useSave()
  const del = useSave()
  const confirm = useConfirm()
  const dirty = name !== s.name || order !== String(s.order) || parent !== s.parent || hot !== s.hot
  return (
    <li
      className={`rounded-xl border p-2.5 transition-colors sm:p-3 ${dirty ? 'border-earth/60 bg-sand-soft/50' : 'border-line bg-ivory'} ${s.parent ? 'ml-4 border-l-[3px] sm:ml-6 border-l-line-strong' : ''}`}
    >
      <div className="flex items-center gap-1.5 sm:gap-2">
        <input
          className="control !min-h-10 min-w-0 flex-1 !px-2.5 !py-1.5 font-medium"
          aria-label="Tên nhóm con"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={errors.name ? true : undefined}
          maxLength={80}
        />
        <label className="shrink-0" title="Thứ tự hiển thị">
          <span className="sr-only">Thứ tự</span>
          <input
            className="control !min-h-10 !w-11 !px-1 !py-1.5 text-center sm:!w-14"
            inputMode="numeric"
            value={order}
            onChange={(e) => setOrder(e.target.value.replace(/\D/g, ''))}
          />
        </label>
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
      {errors.name && <p className="mt-1 text-[0.8125rem] text-rose-deep">{errors.name}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] sm:flex-nowrap">
        <label className="flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5">
          <input type="checkbox" checked={hot} onChange={(e) => setHot(e.target.checked)} className="size-4 accent-earth" />
          HOT
        </label>
        {parents.length > 0 && <ParentSelect label={`Nhóm con cha của ${s.name}`} value={parent} onChange={setParent} options={parents} error={errors.parent} />}
        <span className="min-w-0 truncate text-muted max-sm:basis-full sm:ml-auto sm:text-right" title={s.slug}>
          <b className="font-semibold text-ink">{s.used}</b> sản phẩm · <span className="font-mono">{s.slug}</span>
        </span>
      </div>
    </li>
  )
}

function AddRow({ category, subs }: { category: string; subs: Sub[] }) {
  const [name, setName] = useState('')
  const [parent, setParent] = useState('')
  const { pending, errors, save } = useSave()
  const parents = parentOptions(subs)
  return (
    <form
      className="mt-3 rounded-xl border border-dashed border-line-strong p-2.5 sm:p-3"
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
      <div className="flex flex-wrap items-center gap-2">
        <input
          className="control !min-h-10 min-w-[10rem] flex-1 !py-1.5"
          placeholder="Tên nhóm con mới"
          aria-label="Tên nhóm con mới"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={80}
          aria-invalid={errors.name ? true : undefined}
        />
        {parents.length > 0 && <ParentSelect label="Nhóm con cha của nhóm con mới" value={parent} onChange={setParent} options={parents} error={errors.parent} />}
        <Button type="submit" size="sm" icon="plus" loading={pending} disabled={!name.trim()}>
          Thêm
        </Button>
      </div>
      {errors.name && <p className="mt-1 text-[0.8125rem] text-rose-deep">{errors.name}</p>}
    </form>
  )
}

export function SubTable({ groups }: { groups: { slug: string; name: string; subs: Sub[] }[] }) {
  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      {groups.map((g) => (
        <section key={g.slug} className="card overflow-hidden">
          <header className="flex items-baseline justify-between gap-3 border-b border-line bg-cream px-4 py-3 sm:px-5">
            <h2 className="font-display text-lg font-semibold">{g.name}</h2>
            <span className="shrink-0 text-[0.8125rem] text-muted">{g.subs.length} nhóm con</span>
          </header>
          <div className="p-3 sm:p-4">
            {g.subs.length ? (
              <ul className="flex flex-col gap-2">
                {g.subs.map((s) => (
                  <Row key={`${s.slug}-${s.name}-${s.order}-${s.parent}-${s.hot}`} s={s} siblings={g.subs} />
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">Nhóm này chưa chia nhóm con.</p>
            )}
            <AddRow category={g.slug} subs={g.subs} />
          </div>
        </section>
      ))}
    </div>
  )
}

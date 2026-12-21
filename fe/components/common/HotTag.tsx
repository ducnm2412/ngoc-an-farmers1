/**
 * Nhãn "HOT" cạnh tên nhóm con được làm nổi (Subcategory.hot – vd. Gói quà thực dưỡng, khách yêu cầu 21/12/2026).
 * Nền cam đất đậm, chữ trắng (≈ 5:1), không nhấp nháy (AGENTS §5).
 * `sup`: nhãn gọn nâng lên như chỉ số trên, dính vào cuối tên (sidebar hẹp – không đẩy tên xuống dòng, khách góp ý 21/12).
 */
export default function HotTag({ className = '', sup = false }: { className?: string; sup?: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full bg-terracotta-deep text-[0.75rem] leading-none font-bold text-white ${
        sup ? 'ml-1 -translate-y-1.5 px-1.5 py-[3px] align-middle tracking-normal' : 'px-2 py-0.5 tracking-wide'
      } ${className}`}
    >
      HOT
    </span>
  )
}

/**
 * Ruy băng "HOT" vắt chéo góc trên bên trái (khách gửi mẫu 21/12/2026, dùng cho nhóm có `hot`): dải cam đất đậm
 * chữ trắng, hai đầu gập ra sau mép (2 tam giác nâu đất đậm). Cha phải `relative`, chừa lề trái/trên cho chữ.
 * Chỉ trang trí – tên nhóm đã đọc kèm "HOT" qua sr-only.
 */
export function HotRibbon({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden className={`pointer-events-none absolute -left-1.5 -top-1.5 z-10 size-14 overflow-hidden ${className}`}>
      {/* Hai đầu gập: nằm dưới dải, lộ ra ở mép trên và mép trái */}
      <span className="absolute right-0 top-0 size-1.5 bg-earth-deep" />
      <span className="absolute bottom-0 left-0 size-1.5 bg-earth-deep" />
      <span className="absolute left-[-1.375rem] top-[0.875rem] flex w-[5.5rem] -rotate-45 justify-center bg-terracotta-deep py-[3px] text-[0.75rem] font-bold leading-none tracking-wider text-white shadow-[0_2px_4px_rgb(0_0_0/0.18)]">
        HOT
      </span>
    </span>
  )
}

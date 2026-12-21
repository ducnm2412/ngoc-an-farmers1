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

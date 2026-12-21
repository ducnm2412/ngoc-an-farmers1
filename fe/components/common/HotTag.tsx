/**
 * Nhãn "HOT" cạnh tên nhóm con được làm nổi (Subcategory.hot – vd. Gói quà thực dưỡng, khách yêu cầu 21/12/2026).
 * Nền cam đất đậm, chữ trắng (≈ 5:1), không nhấp nháy (AGENTS §5).
 */
export default function HotTag({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full bg-terracotta-deep px-2 py-0.5 text-[0.75rem] leading-none font-bold tracking-wide text-white ${className}`}
    >
      HOT
    </span>
  )
}

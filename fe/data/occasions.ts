import type { Occasion, OccasionId } from '@/types'

/** 10 dịp lọc nhanh (REQUIREMENTS mục 6; Tết thêm 21/12/2026) */
export const occasions: Occasion[] = [
  { id: 'sinh-nhat', label: 'Sinh nhật', note: 'Hoa, bánh, giỏ trái cây' },
  { id: 'chuc-mung', label: 'Chúc mừng', note: 'Khai trương, thăng chức' },
  { id: 'tet', label: 'Tết', note: 'Quà biếu năm mới' },
  { id: 'cung-le', label: 'Cúng lễ', note: 'Rằm, mùng một, lễ Tết', solemn: true },
  { id: 'dam-gio', label: 'Đám giỗ', note: 'Mâm lễ thành kính', solemn: true },
  { id: '20-11', label: '20/11', note: 'Tri ân thầy cô' },
  { id: '8-3', label: '8/3', note: 'Quốc tế Phụ nữ' },
  { id: '14-2', label: '14/2', note: 'Ngày lễ tình nhân' },
  { id: 'tot-nghiep', label: 'Tốt nghiệp', note: 'Mừng ngày ra trường' },
  { id: 'khai-giang', label: 'Khai giảng', note: 'Năm học mới' },
]

export const occasionById = Object.fromEntries(
  occasions.map((o) => [o.id, o]),
) as Record<OccasionId, Occasion>

export const isOccasionId = (v: string | null | undefined): v is OccasionId =>
  !!v && v in occasionById

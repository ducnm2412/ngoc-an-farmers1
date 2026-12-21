import type { Category, CategoryId, SubcategoryId } from '@/types'
import { categoryRef } from '@/config/demo'

/** Đúng 6 nhóm, đúng thứ tự theo REQUIREMENTS mục 5 (chốt lại 09/12/2026) – không thêm/bớt/gộp. */
const baseCategories: Category[] = [
  {
    id: 'hoa-tuoi',
    name: 'Hoa tươi',
    hint: 'Hoa tươi bán theo bó chưa gói – sắp có',
    // Khách chốt 21/12/2026: chưa có ảnh, sau này bán theo bó chưa gói → nhóm chưa có sản phẩm
    note: 'Sắp có: Ngọc An sẽ bán hoa tươi theo bó chưa gói',
    slogan: 'yeuThuong',
    image: '/images/photos/flower-bouquet.webp',
    icon: 'flowers',
    subs: [
      { id: 'hong-mot-bong', name: 'Hồng một bông' },
      { id: 'sen-ba-bong', name: 'Sen ba bông' },
      { id: 'bo-huong-duong', name: 'Bó hoa hướng dương' },
    ],
  },
  {
    id: 'trai-cay-tuoi',
    name: 'Trái cây tươi',
    hint: 'Trái Việt chọn lọc, hàng nhập chính ngạch',
    note: 'Trái cây tươi bán theo kg',
    slogan: 'tuoiMoi',
    image: '/images/photos/fruit-fresh.webp',
    icon: 'fruit',
    subs: [
      { id: 'trong-nuoc', name: 'Trái cây trong nước' },
      { id: 'nhap-khau', name: 'Trái cây nhập khẩu' },
    ],
  },
  {
    id: 'thuc-duong',
    name: 'Sản phẩm thực dưỡng',
    hint: 'OCOP, VietGAP, trà, hạt, đồ sấy, yến',
    slogan: 'ocop',
    image: '/images/photos/nutrition.webp',
    icon: 'nutrition',
    // HOT: khách nhận gói quà từ mọi món thực dưỡng (21/12/2026, thay nhóm con Gói quà thực dưỡng của Quà tặng)
    hot: true,
    // 7 nhóm con, thứ tự khách chốt 16/12/2026 ("Sản phẩm khác" = món ngoài 6 nhóm kia); món chứng nhận không gắn nhóm con
    subs: [
      { id: 'hai-san-an-lien', name: 'Hải sản ăn liền' },
      { id: 'say-deo-mut', name: 'Trái cây sấy dẻo' },
      { id: 'dinh-duong-dac-biet', name: 'Bồi dưỡng sức khỏe' },
      { id: 'bot-ngu-coc-hat', name: 'Các loại ngũ cốc, bột ngũ cốc, hạt, bánh hạt' },
      { id: 'tra-ca-phe-ca-cao-sam', name: 'Trà, cà phê, ca cao' },
      { id: 'san-pham-sinh-hoc', name: 'Sản phẩm sinh học, an lành' },
      { id: 'san-pham-khac', name: 'Sản phẩm khác' },
    ],
  },
  {
    id: 'qua-tang',
    name: 'Quà tặng, mâm lễ',
    hint: 'Hoa bó, lẵng hoa, mâm lễ',
    slogan: 'leNghi',
    image: '/images/photos/mam-ngu-qua.webp',
    icon: 'gifts',
    // Loại quà, đúng 4 nhóm con (khách chốt 21/12/2026). Gói theo giá là trường riêng `goi` (config/giftPackages.ts),
    // người nhận là `recipients` (config/giftRecipients.ts). Thực dưỡng vào Gói quà thực dưỡng qua alsoIn (data/products.ts).
    subs: [
      { id: 'qua-hoa-bo', name: 'Hoa bó' },
      { id: 'qua-lang-hoa', name: 'Lẵng hoa' },
      { id: 'qua-mam-dang-le', name: 'Mâm lễ' },
    ],
  },
  {
    id: 'nha-ngoc-an',
    name: 'Sản phẩm nhà Ngọc An',
    hint: 'Sản phẩm đặc trưng Ngọc An chọn giới thiệu',
    slogan: 'binhAn',
    // Ảnh AI tự tạo (docs/IMAGE_CREDITS.md); bật demo → ảnh sản phẩm signature (config/demo.ts)
    image: '/images/photos/banh-bo.webp',
    icon: 'homemade',
    // Khách cung cấp nguyên văn 09/12
    note: 'Bán tại quầy; nhận ship số lượng lớn, đặt trước',
  },
  {
    id: 'dung-cu-trong-cay',
    name: 'Cây xanh – Dụng cụ – Đất trồng',
    hint: 'Cây xanh, đất trồng, chậu, dụng cụ',
    slogan: 'sinhKhi',
    // Ảnh thật cây kim tiền, Wikimedia Commons CC0 (docs/IMAGE_CREDITS.md)
    image: '/images/photos/plant-kim-tien.webp',
    icon: 'plant',
    subs: [
      { id: 'cay-xanh', name: 'Cây xanh' },
      { id: 'dat-trong', name: 'Đất trồng & giá thể' },
      { id: 'chau', name: 'Chậu' },
      { id: 'dung-cu-trong', name: 'Phân bón & dụng cụ trồng' },
    ],
  },
]

/** Demo nội bộ: ảnh nhóm thay bằng ảnh tham khảo khi bật công tắc (config/demo.ts). Mặc định giữ nguyên. */
export const categories: Category[] = baseCategories.map((c) => {
  const ref = categoryRef(c.id)
  return ref ? { ...c, image: ref.src } : c
})

export const categoryById = Object.fromEntries(
  categories.map((c) => [c.id, c]),
) as Record<CategoryId, Category>

export const isCategoryId = (v: string | null | undefined): v is CategoryId =>
  !!v && v in categoryById

/** Nhóm con → nhóm cha + tên */
export const subcategoryById = Object.fromEntries(
  categories.flatMap((c) => (c.subs ?? []).map((s) => [s.id, { ...s, category: c.id }])),
) as Record<SubcategoryId, { id: SubcategoryId; name: string; parent?: SubcategoryId; category: CategoryId }>

export const isSubcategoryId = (v: string | null | undefined): v is SubcategoryId =>
  !!v && v in subcategoryById

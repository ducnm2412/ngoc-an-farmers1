import type { ObjectId } from 'mongodb'
import type { GiftPackageSlug, GiftRecipientId, PricedGiftAddon } from './shared'

/**
 * Kiểu document trong MongoDB. Nhóm, nhóm con, dịp tham chiếu nhau theo slug (slug khóa sau khi tạo);
 * ảnh tham chiếu theo id của collection media (chuỗi hex).
 */

export type Role = 'admin' | 'staff'

export type UserDoc = {
  _id: ObjectId
  email: string
  name: string
  role: Role
  /** Khu vực menu nhân viên được dùng (REQUIREMENTS F14a); không có → mặc định cũ */
  access?: string[]
  passwordHash: string
  disabled?: boolean
  loginAttempts: number
  lockUntil?: Date | null
  lastLoginAt?: Date | null
  createdAt: Date
  updatedAt: Date
}

export type SessionDoc = { _id: ObjectId; tokenHash: string; userId: ObjectId; expiresAt: Date; createdAt: Date }
export type PasswordResetDoc = { _id: ObjectId; tokenHash: string; userId: ObjectId; expiresAt: Date }

export type MediaDoc = {
  _id: ObjectId
  url: string
  storage: 'cloudinary' | 'local'
  /** public_id trên Cloudinary hoặc tên file trong thư mục media */
  key: string
  alt: string
  width: number
  height: number
  size: number
  /** Đường dẫn ảnh gốc trong fe/public khi nhập bằng seed (để chạy lại seed không tải trùng) */
  sourceKey?: string
  createdAt: Date
}

export type SloganKey = 'binhAn' | 'leNghi' | 'yeuThuong' | 'ocop' | 'tuoiMoi' | 'sinhKhi'
export type CategoryIcon = 'flowers' | 'fruit' | 'nutrition' | 'gifts' | 'plant' | 'homemade' | 'garden'

export type CategoryDoc = {
  _id: ObjectId
  slug: string
  name: string
  hint: string
  slogan: SloganKey
  icon: CategoryIcon
  image: string
  note?: string
  /** Nhãn HOT cạnh tên nhóm trên web (vd. Sản phẩm thực dưỡng, khách yêu cầu 21/12/2026) */
  hot?: boolean
  order: number
  updatedAt: Date
}

export type SubcategoryDoc = {
  _id: ObjectId
  slug: string
  name: string
  category: string
  /** Slug nhóm con cha (cùng nhóm, chỉ 1 cấp) */
  parent?: string
  order: number
  /** Gắn nhãn HOT trên web (vd. Gói quà thực dưỡng – khách yêu cầu 21/12/2026) */
  hot?: boolean
  updatedAt: Date
}
export type OccasionDoc = { _id: ObjectId; slug: string; label: string; note: string; solemn: boolean; order: number; updatedAt: Date }

export type Origin = 'viet' | 'xuat-khau' | 'nhap-khau'
export type CertId = 'ocop' | 'vietgap' | 'globalgap' | 'xuat-khau' | 'phat-thai-thap' | 'dac-san-vung-mien'

export type ProductDoc = {
  _id: ObjectId
  slug: string
  name: string
  category: string
  sub?: string
  alsoIn: { category: string; sub?: string }[]
  occasions: string[]
  /** null = "Liên hệ báo giá" */
  price: number | null
  unit: string
  images: string[]
  imageFocus?: string
  imageZoom?: number
  origin?: Origin
  ocopCertified: boolean
  certs: CertId[]
  certSample: boolean
  /** Gói quà tự tính theo giá – chỉ khi thuộc Quà tặng (nhóm chính hoặc alsoIn) và có giá */
  goi?: GiftPackageSlug
  /** Dành tặng – chỉ khi thuộc Quà tặng */
  recipients?: GiftRecipientId[]
  homemade: boolean
  featured: boolean
  signature: boolean
  giftBasket?: boolean
  short: string
  description: string
  originNote?: string
  active: boolean
  needsRealPhoto: boolean
  sortOrder: number
  createdAt: Date
  updatedAt: Date
}

export type OrderStatus = 'moi' | 'da-xac-nhan' | 'dang-giao' | 'hoan-tat' | 'huy'
export type OrderChannel = 'web' | 'phone' | 'zalo' | 'store'

export type OrderItem = {
  productId: string
  slug: string
  name: string
  unit: string
  /** Giá sản phẩm (chưa gồm nâng cấp) */
  unitPrice: number
  quantity: number
  /** Nâng cấp quà tặng đã chọn cho 1 sản phẩm (REQUIREMENTS 14.14); total đã nhân số lượng hạng mục */
  addons?: PricedGiftAddon[]
  /** = (unitPrice + tổng phụ thu 1 sản phẩm) × quantity */
  lineTotal: number
}

export type OrderDoc = {
  _id: ObjectId
  code: string
  /** Mã chống trùng của đơn web (index unique sparse) */
  idempotencyKey?: string
  status: OrderStatus
  channel: OrderChannel
  customer: { name: string; phone: string }
  recipient?: { name?: string; phone?: string }
  address: string
  /** YYYY-MM-DD theo giờ Việt Nam */
  deliveryDate: string
  /** Giờ bắt đầu khung giao: 8, 10, 12… */
  slot: number
  message?: string
  note?: string
  items: OrderItem[]
  subtotal: number
  internalNote?: string
  statusHistory: { status: OrderStatus; at: Date; by?: { id: string; name: string } | null }[]
  createdAt: Date
  updatedAt: Date
}

export type ContentSlug = 'home-hero' | 'about-page' | 'policy-page'
/** draft: bản nháp đang sửa trong trình sửa trên giao diện (chỉ dùng cho trang xem trước, web thật đọc data) */
export type ContentDoc = { _id: ContentSlug; data: unknown; updatedAt: Date; updatedBy?: string; draft?: unknown; draftAt?: Date }

export type CounterDoc = { _id: string; seq: number }

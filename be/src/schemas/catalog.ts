import { z } from 'zod'
import { CATEGORY_ICONS, CERTS, ORIGINS, SLOGANS, values } from '@/lib/options'
import { GIFT_RECIPIENT_IDS } from '@/lib/shared'
import { objectIdString, optionalText, requiredText, slugString } from './common'

const order = z.coerce.number({ error: 'Nhập số' }).int('Nhập số nguyên').min(0).max(9999)

export const categorySchema = z.object({
  name: requiredText(80, 'Vui lòng nhập tên nhóm'),
  hint: requiredText(80, 'Vui lòng nhập gợi ý ngắn'),
  slogan: z.enum(values(SLOGANS), { error: 'Chọn slogan' }),
  icon: z.enum(values(CATEGORY_ICONS), { error: 'Chọn biểu tượng' }),
  image: objectIdString.or(z.literal('')).refine((v) => v !== '', 'Vui lòng chọn ảnh nhóm'),
  note: optionalText(600),
  /** Nhãn HOT cạnh tên nhóm trên web */
  hot: z.boolean().default(false),
})

export const subcategorySchema = z.object({
  slug: slugString.optional().or(z.literal('')).transform((v) => v || undefined),
  name: requiredText(80, 'Vui lòng nhập tên nhóm con'),
  category: z.string().min(1, 'Chọn nhóm'),
  /** Nhóm con cha (cùng nhóm, chỉ 1 cấp) – vd. Mâm dâng lễ thuộc Hoa & trái cây */
  parent: slugString.optional().or(z.literal('')).transform((v) => v || undefined),
  order,
  /** Nhãn HOT trên web */
  hot: z.boolean().default(false),
})

export const occasionSchema = z.object({
  slug: slugString.optional().or(z.literal('')).transform((v) => v || undefined),
  label: requiredText(60, 'Vui lòng nhập tên dịp'),
  note: requiredText(120, 'Vui lòng nhập ghi chú ngắn'),
  solemn: z.boolean().default(false),
  order,
})

const price = z
  .union([z.literal(''), z.null(), z.coerce.number({ error: 'Giá phải là số' })])
  .transform((v) => (v === '' || v === null ? null : v))
  .refine((v) => v === null || (Number.isInteger(v) && v >= 0 && v <= 1_000_000_000), 'Giá phải là số nguyên không âm (VND)')

export const productSchema = z.object({
  name: requiredText(120, 'Vui lòng nhập tên sản phẩm'),
  slug: slugString.optional().or(z.literal('')).transform((v) => v || undefined),
  category: z.string().min(1, 'Chọn nhóm'),
  sub: optionalText(80),
  alsoIn: z
    .array(z.object({ category: z.string().min(1, 'Chọn nhóm'), sub: optionalText(80) }))
    .max(6)
    .default([]),
  occasions: z.array(z.string()).max(20).default([]),
  price,
  unit: requiredText(30, 'Vui lòng nhập đơn vị (bó, giỏ, hộp, kg…)'),
  images: z.array(objectIdString).min(1, 'Chọn ít nhất 1 ảnh').max(12, 'Tối đa 12 ảnh'),
  imageFocus: optionalText(30).refine((v) => !v || /^\d{1,3}% \d{1,3}%$/.test(v), 'Dạng "30% 60%"'),
  imageZoom: z
    .union([z.literal(''), z.null(), z.coerce.number()])
    .transform((v) => (v === '' || v === null ? undefined : v))
    .refine((v) => v === undefined || (v >= 1 && v <= 5), 'Từ 1 đến 5')
    .optional(),
  origin: z
    .enum(values(ORIGINS))
    .optional()
    .or(z.literal(''))
    .transform((v) => v || undefined),
  ocopCertified: z.boolean().default(false),
  certs: z.array(z.enum(values(CERTS))).default([]),
  /** Dành tặng (chỉ giữ khi sản phẩm thuộc Quà tặng – services/products.ts) */
  recipients: z
    .array(z.enum(GIFT_RECIPIENT_IDS, { error: 'Người nhận không hợp lệ' }))
    .max(GIFT_RECIPIENT_IDS.length)
    .default([])
    .transform((v) => [...new Set(v)]),
  certSample: z.boolean().default(false),
  homemade: z.boolean().default(false),
  featured: z.boolean().default(false),
  signature: z.boolean().default(false),
  /** Giỏ/hộp quà ngoài nhóm Quà tặng → có khung nâng cấp quà tặng (hasGiftAddons) */
  giftBasket: z.boolean().default(false),
  short: requiredText(160, 'Vui lòng nhập mô tả ngắn'),
  description: requiredText(4000, 'Vui lòng nhập mô tả chi tiết'),
  originNote: optionalText(1000),
  active: z.boolean().default(true),
  needsRealPhoto: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).max(100000).default(100),
})

export type ProductInput = z.input<typeof productSchema>

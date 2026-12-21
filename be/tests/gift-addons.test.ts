import { describe, expect, it } from 'vitest'
import { hasGiftAddons, isGiftProduct } from '@/lib/shared'

// Khách chốt 21/12/2026: nâng cấp quà tặng chỉ cho giỏ/hộp quà, món thực dưỡng lẻ chỉ có gói theo giá
describe('hasGiftAddons', () => {
  it('hàng Quà tặng (nhóm chính hoặc nhóm phụ) có nâng cấp', () => {
    expect(hasGiftAddons({ category: 'qua-tang' })).toBe(true)
    expect(hasGiftAddons({ category: 'trai-cay-tuoi', alsoIn: [{ category: 'qua-tang' }] })).toBe(true)
  })
  it('món thực dưỡng lẻ: có gói theo giá nhưng không có nâng cấp', () => {
    const p = { category: 'thuc-duong' }
    expect(isGiftProduct(p)).toBe(true)
    expect(hasGiftAddons(p)).toBe(false)
  })
  it('giỏ quà ở nhóm khác bật giftBasket thì có nâng cấp', () => {
    expect(hasGiftAddons({ category: 'thuc-duong', giftBasket: true })).toBe(true)
  })
})

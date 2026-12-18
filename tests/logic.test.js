import test from 'node:test'
import assert from 'node:assert/strict'
import { priceCart, suggestBundle, convertToBundle } from '../src/lib/pricing.js'
import { cleanPhone, isEgyptianMobile, matches, isoDate } from '../src/lib/utils.js'
import { recommendSize } from '../src/lib/size.js'
import { products, bySlug } from '../src/data/products.js'
import { bundles } from '../src/data/bundles.js'
import { articles } from '../src/data/articles.js'
import { prices, showSuggestedItems } from '../src/config/settings.js'

const P = { a: { price: 1000, name: 'a' }, b: { price: 1000, name: 'b' }, s: { price: 1000, name: 's', service: true } }
const B = { x: { id: 'x', name: 'x', items: ['a', 'b'], full: 2000, price: 1800, save: 200 } }
const ctx = { productOf: (i) => P[i], bundleOf: (i) => B[i], discounts: { quantity: [{ min: 3, percent: 5 }, { min: 5, percent: 10 }], coupons: { AK5: { percent: 5 } } } }
const it = (id, qty = 1, type = 'product') => ({ key: id, id, qty, type })

test('قطعتين من غير خصم', () => assert.equal(priceCart([it('a', 2)], ctx).total, 2000))
test('تلات قطع 5%', () => assert.equal(priceCart([it('a', 3)], ctx).total, 2850))
test('خمس قطع 10%', () => assert.equal(priceCart([it('a', 5)], ctx).total, 4500))
test('الخدمة لا تدخل في خصم العدد ولا الكود', () => {
  const r = priceCart([it('a', 2), it('s')], { ...ctx, coupon: 'AK5' })
  assert.equal(r.quantityDiscount, 0); assert.equal(r.couponDiscount, 100); assert.equal(r.total, 2900)
})
test('العدد ثم الكود', () => assert.equal(priceCart([it('a', 3)], { ...ctx, coupon: 'AK5' }).total, 2850 - 143))
test('باقة مع كود', () => {
  const r = priceCart([it('x', 1, 'bundle')], { ...ctx, coupon: 'AK5' })
  assert.equal(r.gross, 2000); assert.equal(r.total, 1710); assert.equal(r.saved, 290)
})
test('كود غلط مالوش تأثير', () => assert.equal(priceCart([it('a')], { ...ctx, coupon: 'NO' }).total, 1000))
test('اقتراح باقة كاملة وناقصة قطعة', () => {
  const full = suggestBundle([it('a'), it('b')], [B.x], ctx)
  assert.equal(full.save, 200); assert.equal(full.missing, null)
  const part = suggestBundle([it('a')], [B.x], ctx)
  assert.equal(part.missing, 'b'); assert.equal(part.extra, 800)
})
test('التحويل لباقة بيسيب الزيادة', () => {
  const r = convertToBundle([it('a', 2), it('b')], B.x)
  assert.equal(r.length, 2); assert.equal(r[0].qty, 1); assert.equal(r[1].type, 'bundle')
})
test('الموبايل', () => {
  assert.equal(cleanPhone('٠١٠ ٧٠٦٤ ٨٤١٥'), '01070648415'); assert.equal(cleanPhone('+201070648415'), '01070648415')
  assert.ok(isEgyptianMobile('01070648415')); assert.ok(!isEgyptianMobile('0107064841')); assert.ok(!isEgyptianMobile('01370648415'))
})
test('البحث العربي', () => { assert.ok(matches('جلابية السوستة', 'جلابيه سوسته')); assert.ok(matches('خمار فرنسي', 'الخمار')); assert.ok(!matches('خمار', 'بيجامة')) })
test('المقاس', () => { assert.equal(recommendSize({ chest: 96, waist: 78, hip: 102 }).dress, 'M'); assert.equal(recommendSize({ chest: 150, waist: 78, hip: 102 }).dress, null) })
test('التاريخ محلي', () => assert.equal(isoDate(new Date(2026, 0, 5, 23, 30)), '2026-01-05'))
test('كل الروابط بين البيانات سليمة', () => {
  for (const p of products) {
    assert.ok(p.price > 0, p.slug); assert.ok(p.slug in prices, p.slug)
    if (showSuggestedItems) p.related.forEach((r) => assert.ok(bySlug[r], `${p.slug} -> ${r}`))
  }
  bundles.forEach((b) => b.items.forEach((s) => assert.ok(bySlug[s])))
  if (!showSuggestedItems) return
  articles.forEach((a) => a.related.forEach((r) => assert.ok(bySlug[r])))
  assert.equal(bundles.length, 4)
})

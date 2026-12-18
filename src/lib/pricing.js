/* حساب السلة. الترتيب:
   1) الباقة بسعرها بعد خصمها
   2) خصم العدد على القطع المفردة (من غير الخدمات)
   3) كود الخصم على الباقي من الباقات والقطع (من غير الخدمات)            */
export function priceCart(items, { productOf, bundleOf, discounts, coupon }) {
  let singles = 0, singlesQty = 0, services = 0, bundleNet = 0, bundleSave = 0
  const lines = items.map((it) => {
    if (it.type === 'bundle') {
      const b = bundleOf(it.id)
      if (!b) return null
      bundleNet += b.price * it.qty
      bundleSave += b.save * it.qty
      return { ...it, name: b.name, unit: b.price, total: b.price * it.qty, bundle: b }
    }
    const p = productOf(it.id)
    if (!p) return null
    const total = p.price * it.qty
    if (p.service) services += total
    else { singles += total; singlesQty += it.qty }
    return { ...it, name: p.name, unit: p.price, total, product: p }
  }).filter(Boolean)

  const tier = [...discounts.quantity].sort((a, b) => b.min - a.min).find((t) => singlesQty >= t.min) || null
  const nextTier = [...discounts.quantity].sort((a, b) => a.min - b.min).find((t) => singlesQty < t.min) || null
  const quantityDiscount = tier ? Math.round((singles * tier.percent) / 100) : 0
  const c = coupon ? discounts.coupons[coupon] : null
  const couponDiscount = c ? Math.round(((singles - quantityDiscount + bundleNet) * c.percent) / 100) : 0

  const gross = singles + services + bundleNet + bundleSave
  const total = gross - bundleSave - quantityDiscount - couponDiscount
  return {
    lines, gross, bundleSave, tier, nextTier, singlesQty, quantityDiscount,
    coupon: c ? { code: coupon, ...c } : null, couponDiscount, total, saved: gross - total,
    count: lines.reduce((s, l) => s + l.qty, 0),
  }
}

/* بيدوّر على باقة توفر أكتر: إما القطع كلها في السلة، أو ناقصها قطعة واحدة */
export function suggestBundle(items, bundles, ctx) {
  const now = priceCart(items, ctx).total
  const have = {}
  items.forEach((i) => { if (i.type === 'product') have[i.id] = (have[i.id] || 0) + i.qty })
  let best = null
  for (const b of bundles) {
    const missing = b.items.filter((s) => !have[s])
    if (missing.length > 1 || missing.length === b.items.length) continue
    const next = convertToBundle(items, b)
    const after = priceCart(next, ctx).total
    if (missing.length === 0) {
      const save = now - after
      if (save > 0 && (!best || best.missing || save > best.save)) best = { bundle: b, missing: null, save, after }
    } else if (!best) {
      const separate = priceCart([...items, { key: 'x', type: 'product', id: missing[0], qty: 1 }], ctx).total
      const save = separate - after
      if (save > 0) best = { bundle: b, missing: missing[0], save, extra: after - now, after }
    }
  }
  return best
}

export function convertToBundle(items, bundle) {
  const need = [...bundle.items]
  const choices = {}
  const rest = []
  for (const it of items) {
    const at = it.type === 'product' ? need.indexOf(it.id) : -1
    if (at > -1) {
      need.splice(at, 1)
      choices[it.id] = { color: it.color, size: it.size, colorNote: it.colorNote }
      if (it.qty > 1) rest.push({ ...it, qty: it.qty - 1 })
    } else rest.push(it)
  }
  return [...rest, { key: `bundle:${bundle.id}:${Date.now()}`, type: 'bundle', id: bundle.id, qty: 1, choices }]
}

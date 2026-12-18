import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useStored } from './hooks.js'
import { priceCart } from './pricing.js'
import { bySlug, defaultSize, products } from '../data/products.js'
import { bundleById } from '../data/bundles.js'
import { discounts } from '../config/settings.js'

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)
export const priceCtx = { productOf: (i) => bySlug[i], bundleOf: (i) => bundleById[i], discounts }

export const defaultChoice = (slug) => ({ color: bySlug[slug].colors[0], size: defaultSize(bySlug[slug]) })
const keyOf = (i) => (i.type === 'bundle' ? `b:${i.id}:${JSON.stringify(i.choices ?? {})}` : `p:${i.id}:${i.color}:${i.colorNote ?? ''}:${i.size}`)

export function StoreProvider({ children }) {
  const [cart, setCart] = useStored('ak.cart', [])
  const [coupon, setCoupon] = useStored('ak.coupon', null)
  const [saved, setSaved] = useStored('ak.saved', [])
  const [compare, setCompare] = useStored('ak.compare', [])
  const [orders, setOrders] = useStored('ak.orders', [])
  const [measures, setMeasures] = useStored('ak.measures', null)
  const [customer, setCustomer] = useStored('ak.customer', null)
  const [seen, setSeen] = useStored('ak.seen', [])
  const [toast, setToast] = useState(null)
  const timer = useRef()

  const say = useCallback((text, link) => {
    clearTimeout(timer.current); setToast({ text, link, id: Date.now() })
    timer.current = setTimeout(() => setToast(null), 4200)
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])

  const value = useMemo(() => {
    const valid = cart.filter((i) => (i.type === 'bundle' ? bundleById[i.id] : bySlug[i.id]))
    const addMany = (list, text) => {
      setCart((c) => {
        const next = [...c]
        for (const raw of list) {
          const item = { qty: 1, type: 'product', ...raw }
          if (item.type === 'product') Object.assign(item, { ...defaultChoice(item.id), ...JSON.parse(JSON.stringify(item)) })
          item.key = keyOf(item)
          const at = next.findIndex((x) => x.key === item.key)
          if (at > -1) next[at] = { ...next[at], qty: Math.min(20, next[at].qty + item.qty) }
          else next.push(item)
        }
        return next
      })
      say(text ?? 'اتضافت للسلة', { to: '/cart', label: 'افتحي السلة' })
    }
    return {
      cart: valid, setCart, totals: priceCart(valid, { ...priceCtx, coupon }), coupon, setCoupon,
      add: (item, text) => addMany([item], text), addMany,
      setQty: (key, qty) => setCart((c) => (qty < 1 ? c.filter((i) => i.key !== key) : c.map((i) => (i.key === key ? { ...i, qty: Math.min(20, qty) } : i)))),
      setChoice: (key, slug, patch) => setCart((c) => c.map((i) => (i.key === key ? { ...i, choices: { ...i.choices, [slug]: { ...defaultChoice(slug), ...i.choices?.[slug], ...patch } } } : i))),
      saved: saved.filter((s) => bySlug[s]),
      toggleSave: (s) => { const on = saved.includes(s); setSaved(on ? saved.filter((x) => x !== s) : [s, ...saved]); say(on ? 'اتشالت من المحفوظات' : 'اتحفظت', on ? null : { to: '/saved', label: 'المحفوظات' }) },
      compare: compare.filter((s) => bySlug[s]),
      toggleCompare: (s) => {
        if (compare.includes(s)) return setCompare(compare.filter((x) => x !== s))
        if (compare.length >= 3) return say('المقارنة بتاخد 3 قطع. شيلي واحدة الأول.', { to: '/compare', label: 'المقارنة' })
        setCompare([...compare, s]); say('اتضافت للمقارنة', { to: '/compare', label: 'قارني' })
      },
      clearCompare: () => setCompare([]),
      orders, setOrders, measures, setMeasures, customer, setCustomer,
      seen: seen.map((s) => bySlug[s]).filter(Boolean), markSeen: (s) => setSeen((x) => (x[0] === s ? x : [s, ...x.filter((y) => y !== s)].slice(0, 8))),
      wipe: () => { setCart([]); setCoupon(null); setSaved([]); setCompare([]); setOrders([]); setMeasures(null); setCustomer(null); setSeen([]) },
      say, toast, products,
    }
  }, [cart, coupon, saved, compare, orders, measures, customer, seen, toast, say]) // eslint-disable-line
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

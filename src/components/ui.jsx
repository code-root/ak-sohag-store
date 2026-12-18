import { Link } from 'react-router-dom'
import { useId, useState } from 'react'
import Garment from './Garment.jsx'
import { colors } from '../data/colors.js'
import { catName } from '../data/categories.js'
import { pricesAreTemporary } from '../config/settings.js'
import { egp } from '../lib/utils.js'
import { useStore } from '../lib/store.jsx'

const paths = {
  bag: 'M5 8h14l-1 12H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2', heart: 'M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11Z',
  search: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13Zm5-1.500L20 20', menu: 'M4 7h16M4 12h16M4 17h16', close: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', check: 'M5 12.500 10 17l9-10', arrow: 'M19 12H5m6-6-6 6 6 6', down: 'M6 9l6 6 6-6',
  phone: 'M6 4h4l1.500 4.500L9 10a11 11 0 0 0 5 5l1.500-2.500L20 14v4a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2Z',
  chat: 'M4 20l1.500-4A8 8 0 1 1 8.500 19L4 20Z', print: 'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7v-6Z', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  scale: 'M12 4v16M7 20h10M5 7h14M5 7l-2.500 6h5L5 7Zm14 0-2.500 6h5L19 7Z', ruler: 'M3 9h18v6H3V9Zm4 0v3m4-3v3m4-3v3m4-3v3', bell: 'M6 17h12l-1.500-2.500V10a4.500 4.500 0 0 0-9 0v4.500L6 17Zm4 3h4', share: 'M12 15V4m-4 4 4-4 4 4M5 13v7h14v-7',
}
export const Icon = ({ n, size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[n]} /></svg>
)

export const TempNote = () => (pricesAreTemporary ? <span className="temp">سعر مؤقت، الأخير بيتأكد على واتساب</span> : null)

export function Qty({ value, onChange, min = 1, label = 'العدد' }) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button type="button" aria-label="زودي واحدة" onClick={() => onChange(value + 1)} disabled={value >= 20}><Icon n="plus" size={18} /></button>
      <output>{value}</output>
      <button type="button" aria-label={value <= 1 && min < 1 ? 'شيليها' : 'نقصي واحدة'} onClick={() => onChange(value - 1)} disabled={value <= min}><Icon n={value <= 1 && min < 1 ? 'trash' : 'minus'} size={18} /></button>
    </div>
  )
}

export function Field({ label, hint, error, children }) {
  const id = useId()
  return (
    <div className={`field ${error ? 'bad' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': error || hint ? `${id}-n` : undefined })}
      {(error || hint) && <p id={`${id}-n`} className="note">{error || hint}</p>}
    </div>
  )
}

export function Accordion({ items, openFirst }) {
  return <div className="acc">{items.map(([q, a], i) => <details key={q} open={openFirst && i === 0}><summary>{q}<Icon n="down" size={20} /></summary><p>{a}</p></details>)}</div>
}

export const Crumbs = ({ trail }) => (
  <nav className="crumbs" aria-label="مكانك في الموقع"><Link to="/">الرئيسية</Link>{trail.map(([t, to]) => <span key={t}>{to ? <Link to={to}>{t}</Link> : <b aria-current="page">{t}</b>}</span>)}</nav>
)

export const Empty = ({ garment = 'hanger', title, text, to = '/products', cta = 'شوفي القطع' }) => (
  <div className="empty"><Garment type={garment} color="#ffd43b" /><h2>{title}</h2><p>{text}</p><Link className="btn" to={to}>{cta}</Link></div>
)

export function Picture({ p, color, eager }) {
  if (p.photos && (!color || color === p.colors[0])) return <img src={`/photos/${p.photos[0]}.webp`} alt={p.name} loading={eager ? 'eager' : 'lazy'} />
  return <Garment type={p.garment} color={colors[color ?? p.colors[0]].hex} title={`رسمة ${p.name}`} />
}

export function ProductCard({ p }) {
  const s = useStore()
  const [color, setColor] = useState(p.colors[0])
  const on = s.saved.includes(p.slug), cmp = s.compare.includes(p.slug)
  return (
    <article className="card">
      <div className={`card-pic ${p.photos ? 'photo' : 'drawn'}`}>
        <Link to={`/product/${p.slug}`} tabIndex={-1} aria-hidden="true"><Picture p={p} color={color} /></Link>
        <span className={`origin ${p.real ? 'real' : ''}`}>{p.real ? 'من صفحة المحل' : p.service ? 'خدمة مقترحة' : 'صنف مقترح'}</span>
        <button type="button" className={`save ${on ? 'on' : ''}`} aria-pressed={on} aria-label={on ? `شيلي ${p.name} من المحفوظات` : `احفظي ${p.name}`} onClick={() => s.toggleSave(p.slug)}><Icon n="heart" /></button>
        <span className="tag">{egp(p.price)}</span>
      </div>
      <div className="card-body">
        <h3><Link to={`/product/${p.slug}`}>{p.name}</Link></h3>
        <p>{p.short}</p>
        {!p.service && <div className="dots" role="group" aria-label="الألوان">
          {p.colors.map((c) => <button type="button" key={c} style={{ '--c': colors[c].hex }} aria-pressed={c === color} aria-label={colors[c].name} title={colors[c].name} onClick={() => setColor(c)} />)}
          {p.otherColors && <small>وألوان تانية بالسؤال</small>}
        </div>}
        <div className="card-act">
          <button type="button" className="btn small" onClick={() => s.add({ id: p.slug, color }, `«${p.name}» في السلة`)}>ضيفي للسلة</button>
          {!p.service && <button type="button" className="txt" aria-pressed={cmp} onClick={() => s.toggleCompare(p.slug)}>{cmp ? 'في المقارنة' : 'قارني'}</button>}
        </div>
      </div>
    </article>
  )
}
export const Grid = ({ list }) => <div className="grid">{list.map((p) => <ProductCard key={p.slug} p={p} />)}</div>

export function BundleCard({ b }) {
  const s = useStore()
  return (
    <article className="bundle" id={b.id}>
      <div className="bundle-pics">{b.items.slice(0, 5).map((i) => <Link key={i} to={`/product/${i}`}><Picture p={s.products.find((p) => p.slug === i)} /></Link>)}</div>
      <div className="bundle-body">
        <h3>{b.name}</h3><p>{b.line}</p>
        <ul>{b.items.map((i) => { const p = s.products.find((x) => x.slug === i); return <li key={i}><Link to={`/product/${i}`}>{p.name}</Link><span>{egp(p.price)}</span></li> })}</ul>
        <p className="who">{b.who}</p>
        <div className="sum"><div><del>{egp(b.full)}</del><strong>{egp(b.price)}</strong></div><span className="off">وفّري {egp(b.save)}</span></div>
        <button type="button" className="btn" onClick={() => s.add({ type: 'bundle', id: b.id }, `${b.name} في السلة`)}>ضيفي الباقة للسلة</button>
      </div>
    </article>
  )
}

export function Totals({ t, receiveFee, mode }) {
  return (
    <dl className="totals">
      <div><dt>سعر القطع</dt><dd>{egp(t.gross)}</dd></div>
      {t.bundleSave > 0 && <div className="minus"><dt>خصم الباقات</dt><dd>-{egp(t.bundleSave)}</dd></div>}
      {t.quantityDiscount > 0 && <div className="minus"><dt>خصم العدد {t.tier?.percent ?? t.tierPercent}%</dt><dd>-{egp(t.quantityDiscount)}</dd></div>}
      {t.couponDiscount > 0 && <div className="minus"><dt>كود {t.coupon?.code ?? t.couponCode}</dt><dd>-{egp(t.couponDiscount)}</dd></div>}
      {mode === 'delivery' && <div><dt>التوصيل</dt><dd>{receiveFee == null ? 'المحل يحدده' : egp(receiveFee)}</dd></div>}
      <div className="grand"><dt>الإجمالي</dt><dd>{egp(t.total + (receiveFee || 0))}</dd></div>
    </dl>
  )
}

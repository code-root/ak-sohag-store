import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Icon } from './ui.jsx'
import { shop } from '../config/settings.js'
import { useStore } from '../lib/store.jsx'
import { waLink, periodOf } from '../lib/order.js'
import { isoDate, niceDate } from '../lib/utils.js'

const nav = [['/products', 'القطع'], ['/bundles', 'الباقات'], ['/offers', 'العروض'], ['/tools', 'الأدوات'], ['/articles', 'المقالات'], ['/about', 'عن المحل'], ['/contact', 'تواصل']]

export const Logo = () => (
  <svg viewBox="0 0 132 54" className="logo" role="img" aria-label="محل A.K">
    <path d="M4 48 22 6h13l7 18v24H31l-3-10H18l-4 10H4Zm17-18h8l-4-12-4 12Z" fill="#1c36d9" />
    <path d="M58 6h11v17L86 6h14L80 25l22 23H87L69 29v19H58V6Z" fill="#1c36d9" />
    <path d="M50 0v54" stroke="#ffd43b" strokeWidth="9" /><path d="M50 0v54" stroke="#10163f" strokeWidth="4" strokeDasharray="2.600 2.600" /><path d="M44.500 15h11v9l-2.500 11h-6l-2.500-11v-9Z" fill="#fff" stroke="#10163f" strokeWidth="2" />
  </svg>
)

function Reminder() {
  const { orders } = useStore()
  const today = isoDate(new Date()), tomorrow = isoDate(new Date(Date.now() + 864e5))
  const next = orders.find((o) => o.receive.date === today || o.receive.date === tomorrow)
  if (!next) return null
  return <div className="remind"><Icon n="bell" size={20} /><p>عندك {next.receive.mode === 'pickup' ? 'استلام' : 'توصيل'} {next.receive.date === today ? 'النهاردة' : 'بكرة'}، {periodOf(next.receive.period)?.label}. <Link to={`/order/${next.id}`}>افتحي الطلب</Link></p></div>
}

export default function Layout() {
  const { totals, saved, compare, clearCompare, toast, products } = useStore()
  const [open, setOpen] = useState(false)
  const loc = useLocation(), go = useNavigate()
  const main = useRef(null), first = useRef(true)
  useEffect(() => {
    setOpen(false)
    if (first.current) { first.current = false; return }
    window.scrollTo(0, 0); main.current?.focus({ preventScroll: true })
  }, [loc.pathname])
  useEffect(() => {
    document.body.classList.toggle('locked', open)
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc)
  }, [open])
  const buying = /^\/(checkout|compare|order\/)/.test(loc.pathname)
  return (
    <>
      <a className="skip" href="#main">روحي للمحتوى</a>
      <header className="top">
        <div className="wrap bar">
          <button type="button" className="ic burger" aria-expanded={open} aria-controls="nav" aria-label={open ? 'اقفلي القايمة' : 'افتحي القايمة'} onClick={() => setOpen(!open)}><Icon n={open ? 'close' : 'menu'} /></button>
          <Link to="/" className="brand" aria-label="محل A.K، الرئيسية"><Logo /></Link>
          <nav id="nav" className={open ? 'open' : ''} aria-label="القايمة الرئيسية">
            {nav.map(([to, t]) => <NavLink key={to} to={to}>{t}</NavLink>)}
            <span className="nav-more"><Link to="/orders">طلباتي</Link><Link to="/payment">طرق الدفع</Link><Link to="/examples">أمثلة شراء</Link><Link to="/faq">أسئلة متكررة</Link></span>
          </nav>
          <div className="icons">
            <button type="button" className="ic" aria-label="بحث" onClick={() => go('/products?focus=1')}><Icon n="search" /></button>
            <Link className="ic hide-s" to="/orders" title="طلباتي">طلباتي</Link>
            <Link className="ic" to="/saved" aria-label={`المحفوظات، ${saved.length}`}><Icon n="heart" />{saved.length > 0 && <b>{saved.length}</b>}</Link>
            <Link className="ic" to="/cart" aria-label={`السلة، ${totals.count}`}><Icon n="bag" />{totals.count > 0 && <b>{totals.count}</b>}</Link>
          </div>
        </div>
      </header>
      <Reminder />
      <main id="main" ref={main} tabIndex={-1}><Outlet /></main>
      {compare.length > 0 && !buying && (
        <div className="cmpbar"><span>{compare.map((c) => products.find((p) => p.slug === c).name).join('، ')}</span><Link className="btn small" to="/compare">قارني ({compare.length})</Link><button type="button" className="ic" aria-label="امسحي المقارنة" onClick={clearCompare}><Icon n="close" size={18} /></button></div>
      )}
      <div className="toast-zone" role="status" aria-live="polite">{toast && <div className="toast" key={toast.id}>{toast.text}{toast.link && <Link to={toast.link.to}>{toast.link.label}</Link>}</div>}</div>
      <footer className="foot">
        <div className="hzip" aria-hidden="true" />
        <div className="wrap foot-in">
          <div className="foot-a"><p className="foot-name">{shop.fullName}</p><p>{shop.city}{shop.address && `، ${shop.address}`}</p>
            <a className="big-tel" href={`tel:${shop.phone}`} dir="ltr">{shop.phone}</a>
            <p className="soc"><a href={waLink('السلام عليكم، عندي سؤال عن قطعة.')} target="_blank" rel="noreferrer">واتساب</a><a href={shop.facebook} target="_blank" rel="noreferrer">فيسبوك</a><a href={shop.tiktok} target="_blank" rel="noreferrer">تيك توك</a></p></div>
          <nav aria-label="روابط الشراء"><Link to="/products">كل القطع</Link><Link to="/bundles">الباقات</Link><Link to="/offers">العروض</Link><Link to="/examples">أمثلة شراء</Link><Link to="/payment">طرق الدفع</Link></nav>
          <nav aria-label="روابط المساعدة"><Link to="/tools">الأدوات</Link><Link to="/articles">المقالات</Link><Link to="/faq">أسئلة متكررة</Link><Link to="/orders">طلباتي</Link><Link to="/saved">المحفوظات</Link></nav>
          <nav aria-label="روابط المحل"><Link to="/about">عن المحل</Link><Link to="/contact">تواصل</Link><Link to="/privacy">الخصوصية</Link><Link to="/terms">الشروط</Link></nav>
        </div>
        <p className="credit">تمت البرمجة بواسطة <a href="https://strong-pnd.com/" target="_blank" rel="noopener">STRONG</a></p>
      </footer>
    </>
  )
}

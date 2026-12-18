import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ZipProgress } from '../components/Zipper.jsx'
import { Crumbs, Empty, Field, Icon, Picture, Qty, TempNote, Totals } from '../components/ui.jsx'
import { SIZE_LATER, bySlug } from '../data/products.js'
import { colors } from '../data/colors.js'
import { bundles } from '../data/bundles.js'
import { paymentSteps } from '../data/content.js'
import { delivery, discounts, payments, shop, visitPeriods } from '../config/settings.js'
import { usePage } from '../lib/hooks.js'
import { defaultChoice, priceCtx, useStore } from '../lib/store.jsx'
import { convertToBundle, suggestBundle } from '../lib/pricing.js'
import { calendarFile, colorLabel, googleCalendar, lineDetails, orderMessage, paymentOf, periodOf, snapshotLines, waLink, zoneOf } from '../lib/order.js'
import { cleanPhone, egp, isEgyptianMobile, isoDate, niceDate, niceDateTime, orderId } from '../lib/utils.js'

function BundlePart({ slug, line, set }) {
  const p = bySlug[slug], c = { ...defaultChoice(slug), ...line.choices?.[slug] }
  return (
    <div className="part"><small>{p.name}:</small>
      {p.colors.length > 1 ? <select aria-label={`لون ${p.name}`} value={c.color} onChange={(e) => set(line.key, slug, { color: e.target.value })}>{p.colors.map((x) => <option key={x} value={x}>{colors[x].name}</option>)}</select> : <small>{colorLabel(c)}</small>}
      {p.sizes.length > 1 && <select aria-label={`مقاس ${p.name}`} value={c.size} onChange={(e) => set(line.key, slug, { size: e.target.value })}>{[SIZE_LATER, ...p.sizes].map((z) => <option key={z}>{z}</option>)}</select>}
    </div>
  )
}

export function Cart() {
  usePage('السلة')
  const s = useStore()
  const t = s.totals
  const [code, setCode] = useState(''), [err, setErr] = useState('')
  const tip = suggestBundle(s.cart, bundles, priceCtx)
  const apply = (e) => {
    e.preventDefault()
    const c = code.trim().toUpperCase()
    if (!c) return setErr('اكتبي الكود الأول')
    if (!discounts.coupons[c]) return setErr('الكود ده مش شغال. راجعي الحروف.')
    s.setCoupon(c); setErr(''); setCode('')
  }
  if (!t.lines.length) return <div className="wrap page"><Empty garment="gift" title="السلة فاضية" text="اختاري قطعة وهتلاقيها هنا بحسابها." /></div>
  return (
    <div className="wrap page"><Crumbs trail={[['السلة']]} /><div className="head"><h1>السلة</h1></div>
      <div className="cols">
        <div>
          <ul className="lines">{t.lines.map((l) => (
            <li key={l.key}>
              <Link className="line-pic" to={l.type === 'bundle' ? `/bundles#${l.id}` : `/product/${l.id}`}><Picture p={l.product ?? bySlug[l.bundle.items[0]]} color={l.product ? l.color : undefined} /></Link>
              <div className="line-txt"><b>{l.type === 'bundle' ? `باقة ${l.name}` : l.name}</b>
                {l.type === 'bundle' ? l.bundle.items.map((i) => <BundlePart key={i} slug={i} line={l} set={s.setChoice} />) : !l.product.service && <small>{colorLabel(l)}، {l.size === SIZE_LATER ? `المقاس ${l.size}` : l.size}</small>}
                <button type="button" className="txt" onClick={() => s.setQty(l.key, 0)}>شيليها</button></div>
              <Qty min={0} value={l.qty} onChange={(n) => s.setQty(l.key, n)} label={`عدد ${l.name}`} /><strong>{egp(l.total)}</strong>
            </li>))}</ul>
          {tip && <div className="tip"><div>{tip.missing ? <><b>كمّلي {tip.bundle.name}</b><p>ضيفي {bySlug[tip.missing].name} بـ {egp(tip.extra)} بدل {egp(bySlug[tip.missing].price)}.</p></> : <><b>دي أوفر كباقة</b><p>القطع دي هي {tip.bundle.name}. حوّليها ووفّري {egp(tip.save)}.</p></>}</div><button type="button" className="btn small" onClick={() => { s.setCart(convertToBundle(s.cart, tip.bundle)); s.say(`اتحولت لـ ${tip.bundle.name}`) }}>{tip.missing ? 'كمّليها' : 'حوّليها'}</button></div>}
          {t.nextTier && t.singlesQty > 0 && <p className="note">زودي {t.nextTier.min - t.singlesQty === 1 ? 'قطعة كمان' : t.nextTier.min - t.singlesQty === 2 ? 'قطعتين كمان' : `${t.nextTier.min - t.singlesQty} قطع كمان`} وتاخدي خصم عدد {t.nextTier.percent}%.</p>}
        </div>
        <aside className="side">
          <h2>الحساب</h2>
          {t.coupon ? <p className="coupon-on">كود {t.coupon.code} شغال<button type="button" className="txt" onClick={() => s.setCoupon(null)}>شيليه</button></p> :
            <form onSubmit={apply} className="coupon" noValidate><Field label="كود خصم" error={err}>{(a) => <input {...a} value={code} dir="ltr" autoComplete="off" onChange={(e) => { setCode(e.target.value); setErr('') }} />}</Field><button className="btn line small">طبّقيه</button></form>}
          <Totals t={t} /><TempNote />
          <Link className="btn full" to="/checkout">كمّلي الطلب</Link><Link className="more" to="/products">كمّلي تسوق</Link>
        </aside>
      </div>
    </div>
  )
}

const Radio = ({ f, set, name, value, title, text }) => <label className={`opt ${f[name] === value ? 'on' : ''}`}><input type="radio" name={name} value={value} checked={f[name] === value} onChange={() => set(name, value)} /><span><b>{title}</b>{text && <small>{text}</small>}</span></label>

const STEPS = ['بياناتك', 'الاستلام', 'الدفع', 'المراجعة']
const draftKey = 'ak.draft'
export function Checkout() {
  usePage('إتمام الطلب')
  const s = useStore(), go = useNavigate()
  const t = s.totals
  const [step, setStep] = useState(0)
  const today = isoDate(new Date())
  const [f, setF] = useState(() => {
    const base = { name: s.customer?.name ?? '', phone: s.customer?.phone ?? '', remember: !!s.customer, notes: '', withMeasures: !!s.measures, mode: 'pickup', zone: delivery.zones[0]?.id ?? '', address: s.customer?.address ?? '', date: '', period: visitPeriods[0].id, payment: '', agree: false }
    try { return { ...base, ...JSON.parse(sessionStorage.getItem(draftKey) ?? '{}'), agree: false } } catch { return base }
  })
  const [err, setErr] = useState({})
  const box = useRef(null), placed = useRef(false)
  const set = (k, v) => { setF((x) => ({ ...x, [k]: v })); setErr((e) => ({ ...e, [k]: '' })) }
  useEffect(() => { try { if (!placed.current) sessionStorage.setItem(draftKey, JSON.stringify(f)) } catch { /* مقفول */ } }, [f])
  const pays = payments.filter((p) => p.enabled && p.fulfil.includes(f.mode))
  const fee = f.mode === 'delivery' ? zoneOf(f.zone)?.fee ?? null : 0

  const check = (n) => {
    const e = {}
    if (n === 0) {
      if (f.name.trim().length < 3) e.name = 'اكتبي اسمك'
      if (!isEgyptianMobile(f.phone)) e.phone = 'اكتبي رقم موبايل مصري من 11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015'
    }
    if (n === 1) {
      if (!f.date) e.date = 'اختاري اليوم'; else if (f.date < today) e.date = 'اليوم ده عدّى'
      if (f.mode === 'delivery' && f.address.trim().length < 8) e.address = 'اكتبي العنوان بالشارع وعلامة مميزة'
    }
    if (n === 2 && !pays.some((p) => p.id === f.payment)) e.payment = 'اختاري طريقة الدفع'
    if (n === 3 && !f.agree) e.agree = 'وافقي على الشروط عشان نجهز الرسالة'
    return e
  }
  const focusTop = () => setTimeout(() => { box.current?.focus({ preventScroll: true }); box.current?.scrollIntoView({ block: 'start' }) }, 0)
  const next = (ev) => {
    ev.preventDefault()
    const e = check(step); setErr(e)
    if (Object.keys(e).length) return setTimeout(() => box.current?.querySelector('[aria-invalid="true"]')?.focus(), 0)
    if (step < 3) { setStep(step + 1); return focusTop() }
    for (let i = 0; i < 3; i++) { const x = check(i); if (Object.keys(x).length) { setErr(x); setStep(i); return focusTop() } }
    const o = {
      id: orderId(), createdAt: Date.now(), sentAt: null,
      customer: { name: f.name.trim(), phone: cleanPhone(f.phone) },
      receive: { mode: f.mode, date: f.date, period: f.period, ...(f.mode === 'delivery' ? { zone: f.zone, address: f.address.trim(), fee } : {}) },
      payment: f.payment, notes: f.notes.trim(), measures: f.withMeasures ? s.measures : null, lines: snapshotLines(t.lines),
      totals: { gross: t.gross, bundleSave: t.bundleSave, quantityDiscount: t.quantityDiscount, tierPercent: t.tier?.percent, couponDiscount: t.couponDiscount, couponCode: t.coupon?.code, total: t.total },
    }
    s.setCustomer(f.remember ? { ...o.customer, address: f.address.trim() } : null)
    s.setOrders((x) => [o, ...x]); placed.current = true
    try { sessionStorage.removeItem(draftKey) } catch { /* مقفول */ }
    s.setCart([]); s.setCoupon(null); go(`/order/${o.id}`, { replace: true })
  }
  if (!t.lines.length && !placed.current) return <div className="wrap page"><Empty garment="gift" title="مفيش حاجة في السلة" text="ضيفي قطعة الأول وبعدين كمّلي الطلب." /></div>
  return (
    <div className="wrap page"><div className="head"><h1>إتمام الطلب</h1></div>
      <ZipProgress step={step} steps={STEPS} onGo={(i) => { setErr({}); setStep(i) }} />
      <div className="cols">
        <form className="form" onSubmit={next} noValidate ref={box} tabIndex={-1} aria-label={STEPS[step]}>
          <h2>{STEPS[step]}</h2>
          {step === 0 && <>
            <Field label="الاسم" error={err.name}>{(a) => <input {...a} autoComplete="name" value={f.name} onChange={(e) => set('name', e.target.value)} />}</Field>
            <Field label="رقم الموبايل (عليه واتساب)" error={err.phone}>{(a) => <input {...a} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" value={f.phone} onChange={(e) => set('phone', e.target.value)} />}</Field>
            <Field label="ملاحظات" hint="لون بديل، نص كارت الهدية، أو أي طلب">{(a) => <textarea {...a} rows={3} maxLength={400} value={f.notes} onChange={(e) => set('notes', e.target.value)} />}</Field>
            {s.measures && <label className="check"><input type="checkbox" checked={f.withMeasures} onChange={(e) => set('withMeasures', e.target.checked)} />ابعتي مقاساتي المحفوظة مع الطلب</label>}
            <label className="check"><input type="checkbox" checked={f.remember} onChange={(e) => set('remember', e.target.checked)} />افتكري بياناتي على الجهاز ده</label></>}
          {step === 1 && <>
            <div className="opts" role="radiogroup" aria-label="طريقة الاستلام"><Radio f={f} set={set} name="mode" value="pickup" title="استلام من المحل" text="في سوهاج، والعنوان بيتبعتلك مع التأكيد" />{delivery.enabled && <Radio f={f} set={set} name="mode" value="delivery" title="توصيل" text="المحل يأكد لو متاح لمنطقتك وبكام" />}</div>
            {f.mode === 'delivery' && <><Field label="المنطقة">{(a) => <select {...a} value={f.zone} onChange={(e) => set('zone', e.target.value)}>{delivery.zones.map((z) => <option key={z.id} value={z.id}>{z.label}{z.fee != null ? ` (${egp(z.fee)})` : ''}</option>)}</select>}</Field>
              <Field label="العنوان" hint="الشارع ورقم البيت وعلامة مميزة" error={err.address}>{(a) => <textarea {...a} rows={2} autoComplete="street-address" value={f.address} onChange={(e) => set('address', e.target.value)} />}</Field></>}
            <Field label="اليوم اللي يناسبك" error={err.date}>{(a) => <input {...a} type="date" min={today} value={f.date} onChange={(e) => set('date', e.target.value)} />}</Field>
            <div className="opts three" role="radiogroup" aria-label="الفترة">{visitPeriods.map((p) => <Radio f={f} set={set} key={p.id} name="period" value={p.id} title={p.label} text={p.hint} />)}</div>
            <p className="note">ده الميعاد اللي بتقترحيه. بيبقى مؤكد لما المحل يرد.</p></>}
          {step === 2 && <>
            <div className="opts" role="radiogroup" aria-label="طريقة الدفع">{pays.map((p) => <Radio f={f} set={set} key={p.id} name="payment" value={p.id} title={p.label} text={paymentSteps[p.id].when} />)}</div>
            {err.payment && <p className="note bad" role="alert">{err.payment}</p>}
            {pays.some((p) => p.id === f.payment) && <ol className="steps">{paymentSteps[f.payment].steps.map((x) => <li key={x}><span>{x}</span></li>)}</ol>}
            <p className="note">مفيش دفع جوه الموقع، ومش هنطلب منك بيانات بطاقة بنكية.</p></>}
          {step === 3 && <>
            <dl className="review">
              <div><dt>بياناتك</dt><dd>{f.name}، <span dir="ltr">{cleanPhone(f.phone)}</span></dd><button type="button" className="txt" onClick={() => setStep(0)}>عدّلي</button></div>
              <div><dt>{f.mode === 'pickup' ? 'استلام من المحل' : `توصيل، ${zoneOf(f.zone)?.label}`}</dt><dd>{f.date && niceDate(f.date)}، {periodOf(f.period)?.label}{f.mode === 'delivery' && <><br />{f.address}</>}</dd><button type="button" className="txt" onClick={() => setStep(1)}>عدّلي</button></div>
              <div><dt>الدفع</dt><dd>{paymentOf(f.payment)?.label}</dd><button type="button" className="txt" onClick={() => setStep(2)}>عدّلي</button></div>
              {f.notes && <div><dt>ملاحظات</dt><dd>{f.notes}</dd><button type="button" className="txt" onClick={() => setStep(0)}>عدّلي</button></div>}
            </dl>
            <label className="check"><input type="checkbox" checked={f.agree} aria-invalid={!!err.agree} onChange={(e) => set('agree', e.target.checked)} /><span>قريت <Link to="/terms" target="_blank">الشروط</Link> وعارفة إن السعر والتوفر بيتأكدوا من المحل</span></label>
            {err.agree && <p className="note bad" role="alert">{err.agree}</p>}</>}
          <div className="acts">{step > 0 && <button type="button" className="btn line" onClick={() => { setErr({}); setStep(step - 1) }}>رجوع</button>}<button className="btn">{step < 3 ? 'التالي' : 'جهّزي رسالة الطلب'}</button></div>
        </form>
        <aside className="side"><h2>طلبك</h2><ul className="mini-lines">{t.lines.map((l) => <li key={l.key}><span>{l.name} × {l.qty}</span><span>{egp(l.total)}</span></li>)}</ul><Totals t={t} receiveFee={fee} mode={f.mode} /><TempNote /><Link className="more" to="/cart">عدّلي السلة</Link></aside>
      </div>
    </div>
  )
}

const useReorder = () => {
  const s = useStore(), go = useNavigate()
  return (o) => {
    const ok = o.lines.filter((l) => (l.type === 'bundle' ? bundles.some((b) => b.id === l.id) : bySlug[l.id]))
    if (!ok.length) return s.say('القطع دي مبقتش موجودة في الموقع')
    s.addMany(ok.map((l) => ({ type: l.type, id: l.id, qty: l.qty, color: l.color, colorNote: l.colorNote, size: l.size, choices: l.choices })), ok.length < o.lines.length ? 'اتضاف المتاح بس، بأسعار النهاردة' : 'الطلب رجع للسلة بأسعار النهاردة')
    go('/cart')
  }
}
const Status = ({ o }) => <span className={`status ${o.sentAt ? 'sent' : ''}`}>{o.sentAt ? 'اتفتح في واتساب' : 'لسه ما اتبعتش'}</span>

export function Order() {
  const { id } = useParams()
  const s = useStore(), reorder = useReorder()
  const o = s.orders.find((x) => x.id === id)
  usePage(o ? `طلب ${o.id}` : 'الطلب')
  const [copied, setCopied] = useState(false)
  if (!o) return <div className="wrap page"><Empty title="الطلب ده مش على الجهاز ده" text="الطلبات بتتحفظ على المتصفح اللي اتعملت منه بس." to="/orders" cta="طلباتي" /></div>
  const msg = orderMessage(o)
  const copy = async () => { try { await navigator.clipboard.writeText(msg); setCopied(true) } catch { s.say('النسخ مش شغال هنا. حددي الرسالة وانسخيها بإيدك.') } }
  const ics = () => { const u = URL.createObjectURL(new Blob([calendarFile(o)], { type: 'text/calendar' })); const a = document.createElement('a'); a.href = u; a.download = `${o.id}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000) }
  return (
    <div className="wrap page order"><Crumbs trail={[['طلباتي', '/orders'], [o.id]]} />
      <div className="head"><h1>{o.sentAt ? 'طلبك' : 'الطلب جاهز، فاضل تبعتيه'}</h1><p className="noprint">{o.sentAt ? 'لو دوستي إرسال في واتساب، استني رد المحل بالتأكيد.' : 'المحل مش هيشوف الطلب غير لما تدوسي إرسال جوه واتساب.'}</p></div>
      <div className="cols">
        <div>
          <div className="send noprint"><a className="btn" href={waLink(msg)} target="_blank" rel="noreferrer" onClick={() => s.setOrders((x) => x.map((y) => (y.id === o.id ? { ...y, sentAt: Date.now() } : y)))}><Icon n="chat" />ابعتي الطلب على واتساب</a><button type="button" className="btn line" onClick={copy}>{copied ? 'اتنسخت' : 'انسخي الرسالة'}</button></div>
          <section className="receipt"><header><b>{shop.name}، {shop.city}</b><span dir="ltr">{o.id}</span><small>{niceDateTime(o.createdAt)}</small><Status o={o} /></header>
            <ul>{o.lines.map((l, i) => <li key={i}><div><b>{l.type === 'bundle' ? `باقة ${l.name}` : l.name} × {l.qty}</b>{lineDetails(l).map((d) => <small key={d}>{d}</small>)}</div><span>{egp(l.total)}</span></li>)}</ul>
            <Totals t={o.totals} receiveFee={o.receive.fee ?? (o.receive.mode === 'delivery' ? null : 0)} mode={o.receive.mode} />
            <dl className="spec"><div><dt>الاسم</dt><dd>{o.customer.name}</dd></div><div><dt>الموبايل</dt><dd dir="ltr">{o.customer.phone}</dd></div><div><dt>{o.receive.mode === 'pickup' ? 'استلام من المحل' : 'توصيل'}</dt><dd>{niceDate(o.receive.date)}، {periodOf(o.receive.period)?.label}{o.receive.address && `، ${o.receive.address}`}</dd></div><div><dt>الدفع</dt><dd>{paymentOf(o.payment)?.label}</dd></div>{o.notes && <div><dt>ملاحظات</dt><dd>{o.notes}</dd></div>}</dl>
            <p className="note">السعر مبدئي لحد تأكيد المحل على {shop.phone}.</p></section>
        </div>
        <aside className="side noprint"><h2>فكّريني بالميعاد</h2><p>{niceDate(o.receive.date)}، {periodOf(o.receive.period)?.label}</p><button type="button" className="btn line full" onClick={ics}>تنزيل ميعاد للموبايل</button><a className="btn line full" href={googleCalendar(o)} target="_blank" rel="noreferrer">ضيفيه لتقويم جوجل</a><p className="note">ولو فتحتي الموقع قبلها بيوم هيفكّرك من فوق.</p><hr /><button type="button" className="btn line full" onClick={() => print()}><Icon n="print" />اطبعي الطلب</button><button type="button" className="btn line full" onClick={() => reorder(o)}>اطلبيه تاني</button><details className="mini"><summary>نص الرسالة</summary><pre>{msg}</pre></details></aside>
      </div>
    </div>
  )
}

export function Orders() {
  usePage('طلباتي')
  const s = useStore(), reorder = useReorder()
  const [ask, setAsk] = useState(null)
  return (
    <div className="wrap page"><Crumbs trail={[['طلباتي']]} /><div className="head"><h1>طلباتي</h1><p>محفوظة على الجهاز ده. لو مسحتي بيانات المتصفح هتتمسح.</p></div>
      {!s.orders.length ? <Empty title="لسه مفيش طلبات" text="أول طلب تعمليه هيظهر هنا، وتقدري تعيديه بدوسة." /> :
        <ul className="orders">{s.orders.map((o) => <li key={o.id}><div><b dir="ltr">{o.id}</b><small>{niceDateTime(o.createdAt)}</small><Status o={o} /></div><p>{o.lines.map((l) => `${l.name} × ${l.qty}`).join('، ')}</p><strong>{egp(o.totals.total)}</strong>
          <div className="acts"><Link className="btn small" to={`/order/${o.id}`}>افتحيه</Link><button type="button" className="btn line small" onClick={() => reorder(o)}>اطلبيه تاني</button>{ask === o.id ? <span className="sure">تمسحيه من الجهاز؟ <button type="button" className="txt" onClick={() => { s.setOrders((x) => x.filter((y) => y.id !== o.id)); setAsk(null) }}>أيوه</button><button type="button" className="txt" onClick={() => setAsk(null)}>لأ</button></span> : <button type="button" className="txt" onClick={() => setAsk(o.id)}>امسحيه</button>}</div></li>)}</ul>}
    </div>
  )
}

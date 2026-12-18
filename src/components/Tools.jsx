import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Mannequin } from './Garment.jsx'
import { Field, Picture, Qty } from './ui.jsx'
import { colors } from '../data/colors.js'
import { occasions, categories } from '../data/categories.js'
import { products, bySlug } from '../data/products.js'
import { bundles } from '../data/bundles.js'
import { fabrics } from '../data/content.js'
import { recommendSize, dressLength, sizeTable } from '../lib/size.js'
import { priceCart, suggestBundle } from '../lib/pricing.js'
import { priceCtx, useStore } from '../lib/store.jsx'
import { egp, luminance, toLatinDigits } from '../lib/utils.js'

const num = (s) => Number(toLatinDigits(s).replace(/[^\d.]/g, ''))

/* ===== حاسبة المقاس ===== */
const M = [['chest', 'محيط الصدر', 70, 170], ['waist', 'محيط الوسط', 55, 160], ['hip', 'محيط الأرداف', 75, 180], ['height', 'الطول', 130, 200]]
export function SizeTool() {
  const s = useStore()
  const [v, set] = useState(() => Object.fromEntries(M.map(([k]) => [k, s.measures?.[k] ? String(s.measures[k]) : ''])))
  const [heel, setHeel] = useState('0')
  const err = Object.fromEntries(M.map(([k, , a, b]) => [k, v[k] !== '' && (num(v[k]) < a || num(v[k]) > b) ? `اكتبي رقم بين ${a} و${b} سنتي` : '']))
  const ready = M.every(([k]) => v[k] !== '' && !err[k])
  const n = Object.fromEntries(M.map(([k]) => [k, num(v[k])]))
  const r = ready ? recommendSize(n) : null
  return (
    <div className="tool two">
      <div>
        <div className="row2">{M.map(([k, label]) => <Field key={k} label={`${label} (سم)`} error={err[k]}>{(a) => <input {...a} inputMode="decimal" value={v[k]} onChange={(e) => set({ ...v, [k]: e.target.value })} />}</Field>)}</div>
        <Field label="الكعب اللي هتلبسيه">{(a) => <select {...a} value={heel} onChange={(e) => setHeel(e.target.value)}><option value="0">فلات</option><option value="4">كعب 4 سم</option><option value="7">كعب 7 سم</option></select>}</Field>
        <p className="note">مش عارفة تقيسي؟ <Link to="/articles/measure-at-home">الطريقة في خمس دقايق</Link></p>
      </div>
      <div className="answer" aria-live="polite">
        {!r ? <p>اكتبي الأربع أرقام والنتيجة هتظهر هنا.</p> : <>
          <p className="big">{r.dress ?? 'أكبر من 3XL'}</p>
          <p>للدريسات والجلاليب. وفي البنطلون والجيبة: <b>{r.pants ?? 'أكبر من 3XL'}</b>.</p>
          <p>طول الدريس المناسب ليكي حوالي <b>{dressLength(n.height, Number(heel))} سم</b> من الكتف.</p>
          {r.spread >= 2 && <p className="warn">مقاساتك موزعة على أكتر من مقاس. القصة الواسعة من تحت الصدر هتريحك أكتر من القصة الماسكة.</p>}
          {!r.dress && <p className="warn">ابعتي أرقامك للمحل واسألي عن المقاسات الخاصة.</p>}
          <button type="button" className="btn small" onClick={() => { s.setMeasures(n); s.say('مقاساتك اتحفظت وهتتكتب في رسالة الطلب') }}>احفظي مقاساتي</button>
        </>}
        <details className="mini"><summary>الجدول اللي بنحسب بيه</summary><div className="scroll-x"><table><thead><tr><th>المقاس</th><th>صدر</th><th>وسط</th><th>أرداف</th></tr></thead><tbody>{sizeTable.map((t) => <tr key={t.size}><th>{t.size}</th><td>{t.chest}</td><td>{t.waist}</td><td>{t.hip}</td></tr>)}</tbody></table></div><p>ده جدول عام للاسترشاد، وجدول المحل ممكن يختلف.</p></details>
      </div>
    </div>
  )
}

/* ===== منسّق الألوان ===== */
const choice = (slug, c) => ({ id: slug, color: bySlug[slug].colors.includes(c) ? c : bySlug[slug].colors[0], colorNote: bySlug[slug].colors.includes(c) ? undefined : colors[c].name })
export function judge(d, k, print) {
  const gap = Math.abs(Math.sqrt(luminance(colors[d].hex)) - Math.sqrt(luminance(colors[k].hex)))
  if (d === k) return ['لون واحد', 'من فوق لتحت نفس اللون. بيطوّل، بس لازم القطعتين يبقوا نفس الدرجة بالظبط.']
  if (colors[d].family === 'زاهي' && colors[k].family === 'زاهي') return ['جريء', 'لونين زاهيين مع بعض. خلي الشنطة والجزمة بلون هادي.']
  if (gap < 0.1) return ['قريبين زيادة', 'الدرجتين قريبين من بعض وممكن يبانوا غلطة. فتّحي واحد أو غمّقي التاني.']
  if (print) return ['مظبوط', `الخمار السادة بيهدّي النقشة. دوري على نقطة ${colors[k].name} جوه الوردة.`]
  if (gap > 0.42) return ['واضح', 'فرق كبير بين الفاتح والغامق، فكل قطعة هتبان لوحدها.']
  return ['مظبوط', 'فيه فرق كفاية بين الدرجتين ومفيش لون بيغطي على التاني.']
}
const Swatches = ({ value, onChange, label }) => (
  <fieldset className="sw"><legend>{label}: <b>{colors[value].name}</b></legend><div>{Object.entries(colors).map(([k, c]) => <button type="button" key={k} aria-pressed={k === value} aria-label={c.name} title={c.name} style={{ '--c': c.hex }} onClick={() => onChange(k)} />)}</div></fieldset>
)
export function ColorTool() {
  const s = useStore()
  const [d, setD] = useState('mocha'), [k, setK] = useState('wine'), [print, setPrint] = useState(false)
  const [t, text] = judge(d, k, print)
  return (
    <div className="tool color-tool">
      <div className="stage"><Mannequin dress={colors[d].hex} khimar={colors[k].hex} print={print} /></div>
      <div>
        <Swatches label="الخمار" value={k} onChange={setK} /><Swatches label="الدريس" value={d} onChange={setD} />
        <label className="check"><input type="checkbox" checked={print} onChange={(e) => setPrint(e.target.checked)} />الدريس مشجّر</label>
        <div className="verdict" aria-live="polite"><strong>{t}</strong><p>{text}</p></div>
        <button type="button" className="btn" onClick={() => s.addMany([choice('gathered-dress', d), choice('french-khimar', k)], `دريس ${colors[d].name} وخمار ${colors[k].name} في السلة`)}>ضيفي الاتنين للسلة</button>
        <p className="note">المنشور على الصفحة دريس جملي وخمار نبيتي. أي لون تاني بيتكتب في طلبك والمحل يرد بالموجود.</p>
      </div>
    </div>
  )
}

/* ===== مساعد الاختيار ===== */
const Q = [
  { k: 'occ', q: 'هتلبسيها فين؟', o: Object.entries(occasions) },
  { k: 'fit', q: 'بتحبي القصة إيه؟', o: [['wide', 'واسعة ومريحة'], ['shape', 'محددة شوية'], ['any', 'مش فارقة']] },
  { k: 'look', q: 'سادة ولا نقشة؟', o: [['plain', 'سادة'], ['print', 'نقشة أو رسمة'], ['any', 'الاتنين']] },
]
const shape = ['zip-galabeya', 'shirt-dress', 'pajama-mf2626'], printed = ['floral-dress', 'pajama-mf2626', 'zip-galabeya', 'sofra-galabeya']
export function pick(a) {
  return products.filter((p) => !p.service && p.occasions.includes(a.occ)).map((p) => {
    let sc = p.real ? 1.5 : 0; const why = []
    if (a.fit === 'wide' && !shape.includes(p.slug)) { sc += 2; why.push('قصتها واسعة') }
    if (a.fit === 'shape' && shape.includes(p.slug)) { sc += 2; why.push('محددة على الجسم') }
    if (a.look === 'plain' && !printed.includes(p.slug)) { sc += 2; why.push('سادة') }
    if (a.look === 'print' && printed.includes(p.slug)) { sc += 2; why.push('فيها نقشة أو رسمة') }
    if (p.occasions[0] === a.occ) sc += 1
    if (p.real) why.push('منشورة على صفحة المحل')
    return { p, sc, why }
  }).sort((x, y) => y.sc - x.sc).slice(0, 3)
}
export function HelperTool() {
  const [a, set] = useState({ occ: 'outing', fit: 'wide', look: 'plain' })
  const res = useMemo(() => pick(a), [a])
  return (
    <div className="tool">
      <div className="qs">{Q.map((q) => <fieldset key={q.k}><legend>{q.q}</legend><div className="chips">{q.o.map(([v, t]) => <button type="button" key={v} aria-pressed={a[q.k] === v} onClick={() => set({ ...a, [q.k]: v })}>{t}</button>)}</div></fieldset>)}</div>
      <div className="picks" aria-live="polite">{res.map(({ p, why }) => <Link key={p.slug} to={`/product/${p.slug}`} className="pick"><span className="pick-pic"><Picture p={p} /></span><span><b>{p.name}</b><small>{why.join('، ') || 'مناسبة للمكان ده'}</small><em>{egp(p.price)}</em></span></Link>)}</div>
    </div>
  )
}

/* ===== حاسبة الميزانية ===== */
export function BudgetTool() {
  const s = useStore()
  const [b, setB] = useState('3000'), [cats, setCats] = useState(['dresses', 'khimars'])
  const budget = num(b) || 0
  const plan = useMemo(() => {
    const pool = products.filter((p) => cats.includes(p.cat)).sort((x, y) => Number(y.real) - Number(x.real) || x.price - y.price)
    const byCat = cats.map((c) => pool.filter((p) => p.cat === c)), order = []
    for (let i = 0; i < 8; i++) byCat.forEach((l) => l[i] && order.push(l[i]))
    let items = []
    for (const p of order) {
      const next = [...items, { key: p.slug, type: 'product', id: p.slug, qty: 1 }]
      if (priceCart(next, priceCtx).total <= budget) items = next
    }
    return { items, t: priceCart(items, priceCtx), bundles: bundles.filter((x) => x.price <= budget) }
  }, [budget, cats])
  return (
    <div className="tool two">
      <div>
        <Field label="ميزانيتك بالجنيه">{(a) => <input {...a} inputMode="numeric" value={b} onChange={(e) => setB(e.target.value)} />}</Field>
        <fieldset><legend>عايزة إيه؟</legend><div className="chips">{categories.filter((c) => c.id !== 'services').map((c) => <button type="button" key={c.id} aria-pressed={cats.includes(c.id)} onClick={() => setCats(cats.includes(c.id) ? cats.filter((x) => x !== c.id) : [...cats, c.id])}>{c.name}</button>)}</div></fieldset>
      </div>
      <div className="answer" aria-live="polite">
        {!plan.items.length ? <p>{cats.length ? 'الميزانية أقل من سعر قطعة واحدة.' : 'اختاري قسم واحد على الأقل.'}</p> : <>
          <p>تقدري تجيبي <b>{plan.items.length} {plan.items.length > 2 && plan.items.length < 11 ? 'قطع' : 'قطعة'}</b> بـ <b>{egp(plan.t.total)}</b>، ويفضل معاكي {egp(budget - plan.t.total)}.</p>
          <ul className="plain">{plan.t.lines.map((l) => <li key={l.key}><Link to={`/product/${l.id}`}>{l.name}</Link></li>)}</ul>
          {plan.t.saved > 0 && <p>متحسب فيها خصم العدد {egp(plan.t.saved)}.</p>}
          <button type="button" className="btn small" onClick={() => s.addMany(plan.items.map((i) => ({ id: i.id })), 'القطع كلها في السلة')}>ضيفيهم للسلة</button></>}
        {plan.bundles.length > 0 && <p className="note">باقات جوه ميزانيتك: {plan.bundles.map((x, i) => <span key={x.id}>{i > 0 && '، '}<Link to={`/bundles#${x.id}`}>{x.name} ({egp(x.price)})</Link></span>)}</p>}
      </div>
    </div>
  )
}

/* ===== حاسبة التوفير ===== */
export function SavingsTool() {
  const s = useStore()
  const [q, set] = useState({ 'gathered-dress': 1, 'french-khimar': 1 })
  const items = Object.entries(q).filter(([, n]) => n > 0).map(([id, n]) => ({ key: id, type: 'product', id, qty: n }))
  const t = priceCart(items, priceCtx), tip = suggestBundle(items, bundles, priceCtx)
  return (
    <div className="tool two">
      <div className="pickers">{products.filter((p) => !p.service).map((p) => <div key={p.slug} className={q[p.slug] ? 'on' : ''}><span>{p.name}</span><Qty min={0} value={q[p.slug] ?? 0} label={p.name} onChange={(n) => set({ ...q, [p.slug]: n })} /></div>)}</div>
      <div className="answer" aria-live="polite">
        {!items.length ? <p>زودي قطعة من القايمة.</p> : <>
          <p className="big">{egp(tip && !tip.missing ? tip.after : t.total)}</p>
          <p>السعر من غير أي خصم {egp(t.gross)}.</p>
          {t.tier ? <p>خصم العدد شغال: {t.tier.percent}%.</p> : t.nextTier && <p>زودي {t.nextTier.min - t.singlesQty} وتاخدي خصم {t.nextTier.percent}%.</p>}
          {tip && !tip.missing && <p className="good">الأوفر ليكي {tip.bundle.name}: بتوفر {egp(tip.save)} زيادة.</p>}
          {tip?.missing && <p className="good">ضيفي {bySlug[tip.missing].name} بـ {egp(tip.extra)} بدل {egp(bySlug[tip.missing].price)} وتبقى {tip.bundle.name}.</p>}
          <button type="button" className="btn small" onClick={() => s.addMany(tip && !tip.missing ? [{ type: 'bundle', id: tip.bundle.id }, ...items.map((i) => ({ id: i.id, qty: i.qty - (tip.bundle.items.includes(i.id) ? 1 : 0) })).filter((i) => i.qty > 0)] : items.map((i) => ({ id: i.id, qty: i.qty })), 'اتضافوا للسلة بالسعر الأوفر')}>ضيفيهم بالسعر ده</button></>}
      </div>
    </div>
  )
}

/* ===== دليل الغسيل ===== */
export function CareTool() {
  const [id, set] = useState('crepe')
  const f = fabrics.find((x) => x.id === id)
  return (
    <div className="tool">
      <div className="chips" role="group" aria-label="الخامة">{fabrics.map((x) => <button type="button" key={x.id} aria-pressed={x.id === id} onClick={() => set(x.id)}>{x.name}</button>)}</div>
      <dl className="care" aria-live="polite"><div><dt>الغسيل</dt><dd>{f.wash}</dd></div><div><dt>النشر</dt><dd>{f.dry}</dd></div><div><dt>المكواة</dt><dd>{f.iron}</dd></div><div className="no"><dt>ابعدي عن</dt><dd>{f.avoid}</dd></div></dl>
      <p className="note">كارت الغسيل اللي جوه القطعة هو الأساس، ودي قواعد عامة.</p>
    </div>
  )
}

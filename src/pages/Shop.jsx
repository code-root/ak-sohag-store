import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import Garment from '../components/Garment.jsx'
import { Accordion, Crumbs, Empty, Grid, Icon, Picture, Qty, TempNote } from '../components/ui.jsx'
import { categories, catName, occasions } from '../data/categories.js'
import { colors, families } from '../data/colors.js'
import { SIZE_LATER, bySlug, needsFor, products, stepsFor } from '../data/products.js'
import { bundles } from '../data/bundles.js'
import { recommendSize } from '../lib/size.js'
import { showSuggestedItems } from '../config/settings.js'
import { usePage } from '../lib/hooks.js'
import { useStore } from '../lib/store.jsx'
import { waLink } from '../lib/order.js'
import { egp, matches } from '../lib/utils.js'

const pricesVary = new Set(products.map((p) => p.price)).size > 1
const sorts = { new: 'المنشور على الصفحة الأول', name: 'الاسم', ...(pricesVary ? { low: 'الأرخص الأول', high: 'الأغلى الأول' } : {}) }

const readFilters = (sp) => Object.fromEntries(['cat', 'q', 'occ', 'fam', 'real', 'sort'].map((k) => [k, sp.get(k) ?? '']))

export function Products() {
  const [sp, setSp] = useSearchParams()
  /* الفلاتر في state عشان تستجيب فورًا، والرابط بيتحدث وراها عشان يتشارك */
  const [f, setF] = useState(() => readFilters(sp))
  const written = useRef(sp.toString())
  useEffect(() => { if (sp.toString() !== written.current) { written.current = sp.toString(); setF(readFilters(sp)) } }, [sp])
  const apply = (next) => {
    setF(next)
    const q = new URLSearchParams(Object.entries(next).filter(([, v]) => v))
    written.current = q.toString(); setSp(q, { replace: true })
  }
  const set = (k, v) => apply({ ...f, [k]: v })
  const input = useRef(null)
  const focus = sp.get('focus')
  useEffect(() => { if (focus) input.current?.focus() }, [focus])
  const { cat, q, occ, fam, real } = f, sort = f.sort || 'new'
  usePage(catName(cat) || 'كل القطع', 'كل قطع محل A.K بالفئات والبحث والفلترة.')
  const list = useMemo(() => products.filter((p) =>
    (!cat || p.cat === cat) && (!occ || p.occasions.includes(occ)) && (!real || p.real) &&
    (!fam || (!p.service && p.colors.some((c) => colors[c].family === fam))) &&
    (!q || matches([p.name, p.short, catName(p.cat), ...p.colors.map((c) => colors[c].name), ...p.occasions.map((o) => occasions[o]), ...Object.values(p.specs)].join(' '), q)),
  ).sort((a, b) => ({ new: Number(b.real) - Number(a.real), name: a.name.localeCompare(b.name, 'ar'), low: a.price - b.price, high: b.price - a.price })[sort] ?? 0), [cat, q, occ, fam, real, sort])
  const active = q || occ || fam || real
  const c = categories.find((x) => x.id === cat)
  return (
    <div className="wrap page">
      <Crumbs trail={cat ? [['القطع', '/products'], [catName(cat)]] : [['القطع']]} />
      <div className="head"><h1>{c?.name ?? 'كل القطع'}</h1><p>{c?.line ?? (showSuggestedItems ? 'قطع صفحة المحل، ومعاها أصناف مقترحة مستنية تأكيد.' : 'القطع المنشورة على صفحة المحل.')}</p></div>
      <div className="tabs" role="group" aria-label="الأقسام"><button type="button" aria-pressed={!cat} onClick={() => set('cat', '')}>الكل</button>{categories.map((x) => products.some((p) => p.cat === x.id) && <button type="button" key={x.id} aria-pressed={cat === x.id} onClick={() => set('cat', x.id)}>{x.name}</button>)}</div>
      <div className="filters">
        <label className="searchbox"><Icon n="search" /><span className="vh">دوري على قطعة</span><input ref={input} type="search" placeholder="دوري: خمار، مشجّر، نبيتي..." value={q} onChange={(e) => set('q', e.target.value)} /></label>
        <label><span>المناسبة</span><select value={occ} onChange={(e) => set('occ', e.target.value)}><option value="">كله</option>{Object.entries(occasions).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label><span>اللون</span><select value={fam} onChange={(e) => set('fam', e.target.value)}><option value="">كله</option>{families.map((f) => <option key={f}>{f}</option>)}</select></label>
        <label><span>الترتيب</span><select value={sort} onChange={(e) => set('sort', e.target.value === 'new' ? '' : e.target.value)}>{Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="check"><input type="checkbox" checked={!!real} onChange={(e) => set('real', e.target.checked ? '1' : '')} />من صفحة المحل بس</label>
      </div>
      <p className="count" aria-live="polite">{list.length} من {products.length}{active && <button type="button" className="txt" onClick={() => apply({ ...readFilters(new URLSearchParams()), cat })}>امسحي الفلاتر</button>}<TempNote /></p>
      {list.length ? <Grid list={list} /> : <div className="empty"><Garment type="hanger" color="#ffd43b" /><h2>مفيش قطعة بالمواصفات دي</h2><p>جربي كلمة أقصر، أو اسألي المحل عنها على طول.</p><a className="btn" href={waLink(`السلام عليكم، بدور على: ${q || 'قطعة مش لاقياها في الموقع'}`)} target="_blank" rel="noreferrer">اسألي على واتساب</a></div>}
    </div>
  )
}

export function Product() {
  const { slug } = useParams()
  const p = bySlug[slug]
  if (!p) return <div className="wrap page"><Empty title="القطعة دي مش موجودة" text="ممكن اللينك قديم أو القطعة اتشالت." /></div>
  return <ProductView key={slug} p={p} />
}
function ProductView({ p }) {
  const s = useStore()
  const { markSeen } = s
  const [sizeErr, setSizeErr] = useState(false)
  const sizeBox = useRef(null)
  const [color, setColor] = useState(p.colors[0]), [other, setOther] = useState(false), [note, setNote] = useState('')
  const [size, setSize] = useState(() => { const r = s.measures && recommendSize(s.measures); const z = r && (p.slug === 'wide-pants' || p.slug === 'flared-skirt' ? r.pants : r.dress); return p.sizes.length === 1 ? p.sizes[0] : p.sizes.includes(z) ? z : '' }), [qty, setQty] = useState(1), [shot, setShot] = useState(0), [err, setErr] = useState('')
  usePage(p.name, p.short)
  useEffect(() => { markSeen(p.slug) }, [p.slug]) // eslint-disable-line
  const add = () => {
    if (other && note.trim().length < 2) return setErr('اكتبي اسم اللون اللي عايزاه')
    if (!size) { setSizeErr(true); sizeBox.current?.scrollIntoView({ block: 'center' }); return }
    s.add({ id: p.slug, color, colorNote: other ? note.trim() : undefined, size, qty }, `«${p.name}» في السلة`)
  }
  const inBundles = bundles.filter((b) => b.items.includes(p.slug))
  const on = s.saved.includes(p.slug)
  const photo = p.photos && !other && color === p.colors[0]
  const url = typeof location === 'undefined' ? '' : location.href
  return (
    <div className="wrap page">
      <Crumbs trail={[['القطع', '/products'], [catName(p.cat), `/products?cat=${p.cat}`], [p.name]]} />
      <div className="pd">
        <div className="pd-pics">
          <div className={`pd-main ${p.photos ? 'photo' : 'drawn'}`}>{photo ? <img src={`/photos/${p.photos[shot]}.webp`} alt={p.name} /> : <Picture p={{ ...p, photos: null }} color={color} />}</div>
          {p.photos?.length > 1 && <div className="thumbs">{p.photos.map((f, i) => <button type="button" key={f} aria-pressed={i === shot} aria-label={`صورة ${i + 1}`} onClick={() => setShot(i)}><img src={`/photos/${f}.webp`} alt="" /></button>)}</div>}
          {!p.photos && <p className="note">دي رسمة توضيحية، مش صورة القطعة. اطلبي صورتها من المحل.</p>}
          {other && p.photos && <p className="note">الرسمة بلون القطعة الأصلي. اللون اللي كتبتيه هيتأكد من المحل.</p>}
        </div>
        <div className="pd-buy">
          <span className={`origin ${p.real ? 'real' : ''}`}>{p.real ? `من صفحة المحل، ${p.source.date}` : p.service ? 'خدمة مقترحة' : 'صنف مقترح'}</span>
          <h1>{p.name}</h1><p className="lead">{p.short}</p>
          <p className="price">{egp(p.price)} <TempNote /></p>
          {!p.service && <>
            <fieldset className="sw"><legend>اللون: <b>{other ? 'لون تاني' : colors[color].name}</b></legend><div>{p.colors.map((c) => <button type="button" key={c} aria-pressed={!other && c === color} aria-label={colors[c].name} title={colors[c].name} style={{ '--c': colors[c].hex }} onClick={() => { setColor(c); setOther(false); setErr('') }} />)}{p.otherColors && <button type="button" className="other" aria-pressed={other} onClick={() => setOther(true)}>لون تاني</button>}</div></fieldset>
            {other && <div className={`field ${err ? 'bad' : ''}`}><label htmlFor="cn">اكتبي اللون</label><input id="cn" value={note} onChange={(e) => { setNote(e.target.value); setErr('') }} placeholder="مثال: زيتي غامق" />{err && <p className="note" role="alert">{err}</p>}</div>}
            <fieldset ref={sizeBox}><legend>المقاس{size && s.measures && p.sizes.length > 1 && <b> من مقاساتك المحفوظة تقدري تغيريه</b>}</legend><div className="chips">{(p.sizes.length > 1 ? [...p.sizes, SIZE_LATER] : p.sizes).map((z) => <button type="button" key={z} aria-pressed={z === size} onClick={() => { setSize(z); setSizeErr(false) }}>{z}</button>)}</div>{sizeErr && <p className="note bad" role="alert">اختاري المقاس، أو سيبيه يتحدد على واتساب</p>}</fieldset>
            <p className="note"><Link to="/tools#size">مش متأكدة؟ احسبي مقاسك</Link></p>
          </>}
          <div className="buyrow"><Qty value={qty} onChange={setQty} /><button type="button" className="btn" onClick={add}>ضيفي للسلة، {egp(p.price * qty)}</button></div>
          <div className="minor">
            <button type="button" className="txt" aria-pressed={on} onClick={() => s.toggleSave(p.slug)}><Icon n="heart" size={18} />{on ? 'محفوظة' : 'احفظيها'}</button>
            {!p.service && <button type="button" className="txt" onClick={() => s.toggleCompare(p.slug)}><Icon n="scale" size={18} />{s.compare.includes(p.slug) ? 'شيليها من المقارنة' : 'قارني'}</button>}
            <a className="txt" href={waLink(`السلام عليكم، بسأل عن: ${p.name}\n${url}`)} target="_blank" rel="noreferrer"><Icon n="chat" size={18} />اسألي عنها</a>
            <a className="txt" href={`https://wa.me/?text=${encodeURIComponent(`${p.name}\n${url}`)}`} target="_blank" rel="noreferrer"><Icon n="share" size={18} />ابعتيها لصاحبتك</a>
          </div>
          {p.source && <p className="src">{p.source.note}</p>}
          {inBundles.map((b) => <p key={b.id} className="good">موجودة في <Link to={`/bundles#${b.id}`}>{b.name}</Link>: بتوفري {egp(b.save)}.</p>)}
        </div>
      </div>
      <div className="pd-info">
        <section className="wide"><h2>عن {p.service ? 'الخدمة' : 'القطعة'}</h2>{p.desc.map((d) => <p key={d}>{d}</p>)}</section>
        <section><h2>هتفيدك في إيه</h2><ul className="ticks">{p.benefits.map((b) => <li key={b}><Icon n="check" size={20} />{b}</li>)}</ul></section>
        <section><h2>المواصفات</h2><dl className="spec">{Object.entries(p.specs).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}{!p.service && !Object.keys(p.specs).some((k) => k.startsWith('الخامة')) && <div><dt>الخامة</dt><dd>{p.real ? 'مش مكتوبة في البوست، اسألي المحل' : 'بتتأكد من المحل'}</dd></div>}</dl></section>
        <section><h2>{p.slug === 'french-khimar' ? 'بيتلبس إزاي' : 'الخطوات'}</h2><ol className="steps">{stepsFor(p).map((x) => <li key={x}><span>{x}</span></li>)}</ol></section>
        <section><h2>المطلوب منك</h2><ul className="plain">{needsFor(p).map((x) => <li key={x}>{x}</li>)}</ul></section>
        <section className="eg"><h2>مثال</h2><p>{p.example}</p></section>
        <section className="wide"><h2>أسئلة عنها</h2><Accordion items={p.faqs} /></section>
      </div>
      <section className="sec"><div className="head"><h2>يمشي معاها</h2></div><Grid list={p.related.map((r) => bySlug[r]).filter(Boolean)} /></section>
      <div className="sticky-buy"><span><b>{egp(p.price * qty)}</b></span><button type="button" className="btn" onClick={add}>ضيفي للسلة</button></div>
    </div>
  )
}

export function Compare() {
  usePage('مقارنة')
  const s = useStore()
  const list = s.compare.map((c) => bySlug[c])
  const rest = products.filter((p) => !p.service && !s.compare.includes(p.slug))
  const rows = [['السعر', (p) => egp(p.price)], ['القسم', (p) => catName(p.cat)], ['المقاسات', (p) => p.sizes.join('، ')], ['الألوان', (p) => p.colors.map((c) => colors[c].name).join('، ') + (p.otherColors ? '، وتانية بالسؤال' : '')], ['الكم', (p) => p.specs['الكم']], ['الطول', (p) => p.specs['الطول']], ['النقشة', (p) => p.specs['النقشة']], ['تنفع لـ', (p) => p.occasions.map((o) => occasions[o]).join('، ')], ['أهم ميزة', (p) => p.benefits[0]], ['المصدر', (p) => (p.real ? `صفحة المحل ${p.source.date}` : 'صنف مقترح')]]
  return (
    <div className="wrap page">
      <Crumbs trail={[['مقارنة']]} /><div className="head"><h1>قارني القطع</h1><p>لحد 3 قطع جنب بعض.</p></div>
      {list.length < 3 && <label className="addcmp"><span>ضيفي قطعة</span><select value="" onChange={(e) => e.target.value && s.toggleCompare(e.target.value)}><option value="">اختاري...</option>{rest.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}</select></label>}
      {!list.length ? <Empty title="لسه مفيش قطع للمقارنة" text="اختاري من القايمة اللي فوق، أو دوسي «قارني» على أي قطعة." /> :
        <div className="scroll-x" tabIndex={0} role="group" aria-label="جدول المقارنة"><table className="cmp"><thead><tr><td />{list.map((p) => <th key={p.slug} scope="col"><Link to={`/product/${p.slug}`}><span className="cmp-pic"><Picture p={p} /></span>{p.name}</Link></th>)}</tr></thead>
          <tbody>{rows.map(([t, f]) => { const v = list.map((p) => f(p) ?? 'مش مكتوب'); return <tr key={t} className={new Set(v).size > 1 ? 'diff' : ''}><th scope="row">{t}</th>{v.map((x, i) => <td key={i}>{x}</td>)}</tr> })}
            <tr><td />{list.map((p) => <td key={p.slug}><button type="button" className="btn small" onClick={() => s.add({ id: p.slug })}>للسلة</button><button type="button" className="txt" onClick={() => s.toggleCompare(p.slug)}>شيليها</button></td>)}</tr></tbody></table></div>}
    </div>
  )
}

export function Saved() {
  usePage('المحفوظات')
  const s = useStore()
  const list = s.saved.map((x) => bySlug[x])
  return (
    <div className="wrap page"><Crumbs trail={[['المحفوظات']]} /><div className="head"><h1>اللي حفظتيه</h1><p>محفوظ على الجهاز ده بس.</p></div>
      {!list.length ? <Empty title="مفيش محفوظات" text="دوسي على القلب في أي قطعة وهتلاقيها هنا." /> : <>
        <div className="acts"><button type="button" className="btn small" onClick={() => s.addMany(list.map((p) => ({ id: p.slug })), 'المحفوظات كلها في السلة')}>ضيفي الكل للسلة</button><a className="btn line small" href={waLink(`السلام عليكم، القطع دي متوفرة؟\n${list.map((p) => `- ${p.name}`).join('\n')}`)} target="_blank" rel="noreferrer">اسألي عن توفرهم</a></div><Grid list={list} /></>}
    </div>
  )
}

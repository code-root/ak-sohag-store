import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Garment from '../components/Garment.jsx'
import { BudgetTool, CareTool, ColorTool, HelperTool, SavingsTool, SizeTool } from '../components/Tools.jsx'
import { Accordion, BundleCard, Crumbs, Empty, Grid, Icon, TempNote, Totals } from '../components/ui.jsx'
import { articleBySlug, articles } from '../data/articles.js'
import { bundles } from '../data/bundles.js'
import { colors } from '../data/colors.js'
import { allFaqs, faqGroups, paymentSteps } from '../data/content.js'
import { bySlug } from '../data/products.js'
import { delivery, discounts, hours, offersConfirmed, payments, pricesAreTemporary, publishedPrices, showSuggestedItems, shop, usePublishedPrices } from '../config/settings.js'
import { usePage } from '../lib/hooks.js'
import { priceCart } from '../lib/pricing.js'
import { waLink } from '../lib/order.js'
import { priceCtx, useStore } from '../lib/store.jsx'
import { egp, matches } from '../lib/utils.js'

const useHash = () => {
  const { hash } = useLocation()
  useEffect(() => { if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }), 60) }, [hash])
}
const Page = ({ crumb, title, lead, children, narrow }) => <div className={`wrap page ${narrow ? 'narrow' : ''}`}><Crumbs trail={crumb ?? [[title]]} /><div className="head"><h1>{title}</h1>{lead && <p>{lead}</p>}</div>{children}</div>

/* ===== أمثلة شراء محسوبة بنفس حسابات السلة ===== */
const coupon = Object.keys(discounts.coupons)[0]
export const examples = [
  { id: 'one', title: 'قطعة واحدة واستلام من المحل', need: 'خمار نبيتي لزيارة يوم الخميس.', items: [['french-khimar', 1]],
    steps: ['من كرتونة «خمارات وطرح» تختار الخمار الفرنسي، نبيتي، فري سايز.', 'تكتب اسمها ورقمها، وتختار استلام من المحل، يوم الأربع المغرب.', 'تختار كاش في المحل، وتراجع وتبعت على واتساب.', 'المحل يأكد إن الخمار محجوز ويبعت اللوكيشن.', 'تروح وتعاين وتدفع وتستلم.'] },
  { id: 'outfit', title: 'طقم كامل وتوصيل', need: 'دريس وخمار ومعاهم علبة هدية لأختها.', items: [['going-out', 1, 'bundle'], ['gift-box', 1]],
    steps: ['تضيف باقة طقم الخروج بدل القطعتين لوحدهم، فالخصم يتحسب لوحده.', 'تضيف علبة الهدية، وتكتب نص الكارت في الملاحظات.', 'تختار توصيل وتكتب العنوان وعلامة مميزة.', 'المحل يرد بمصاريف التوصيل، فتتزود على الإجمالي.', 'تعاين عند الباب وتدفع كاش للمندوب.'] },
  { id: 'home', title: 'تجديد هدوم البيت بكود خصم', need: 'تلات قطع بيت وإسدال، ومعاها كود.', items: [['pajama-mf2626', 1], ['winter-pajama', 1], ['home-set', 1], ['prayer-isdal', 1]], coupon,
    steps: ['تحسب مقاسها في حاسبة المقاس وتحفظه.', 'تضيف الأربع قطع، فخصم العدد يشتغل لوحده.', `تكتب كود ${coupon} في السلة.`, 'تختار محفظة موبايل، وتستنى التأكيد قبل ما تحول.', 'تاخد رقم المحفظة من المحل، تحول، وتبعت صورة التحويل برقم الطلب.', 'تستلم من المحل في الميعاد وتقيس قبل ما تمشي.'] },
].filter((e) => e.items.every(([id, , type]) => (type === 'bundle' ? bundles.some((b) => b.id === id) : bySlug[id])))
const exItems = (ex) => ex.items.map(([id, qty, type = 'product']) => ({ key: id, id, qty, type }))
export function ExampleTicket({ ex }) {
  const t = priceCart(exItems(ex), { ...priceCtx, coupon: ex.coupon })
  return (
    <div className="ticket"><p className="ticket-t">{ex.title}</p><p>{ex.need}</p>
      <ul className="mini-lines">{t.lines.map((l) => <li key={l.key}><span>{l.name} × {l.qty}</span><span>{egp(l.type === 'bundle' ? l.bundle.full * l.qty : l.total)}</span></li>)}</ul>
      <Totals t={t} /><TempNote /></div>
  )
}
export function Examples() {
  usePage('أمثلة شراء', 'تلات أمثلة شراء محسوبة من الاختيار للاستلام.')
  const s = useStore()
  return <Page title="أمثلة شراء كاملة" lead="مواقف تخيلية للشرح، بس الأرقام محسوبة بنفس حسابات السلة وبأسعار الموقع دلوقتي.">
    {examples.map((ex) => <section className="example" key={ex.id}><div><h2>{ex.title}</h2><ol className="steps">{ex.steps.map((x) => <li key={x}><span>{x}</span></li>)}</ol><button type="button" className="btn line" onClick={() => { s.addMany(exItems(ex).map(({ id, qty, type }) => ({ id, qty, type })), 'قطع المثال في السلة'); if (ex.coupon) s.setCoupon(ex.coupon) }}>جرّبي المثال ده في السلة</button></div><ExampleTicket ex={ex} /></section>)}
  </Page>
}

export function Bundles() {
  usePage('الباقات', 'باقات ملابس محسوبة بخصم على مجموع القطع.'); useHash()
  return <Page title="الباقات" lead="كل باقة مكتوب جواها سعر كل قطعة، والتوفير محسوب من المجموع.">
    <div className="bundles">{bundles.map((b) => <BundleCard key={b.id} b={b} />)}</div>
    <section className="sec" id="savings"><div className="head"><h2>عندك قطع تانية في بالك؟</h2><p>زودي العدد، والحاسبة تقولك الأوفر باقة ولا قطع منفصلة.</p></div><SavingsTool /></section>
  </Page>
}

export function Offers() {
  usePage('العروض')
  const s = useStore()
  const tiers = [...discounts.quantity].sort((a, b) => a.min - b.min)
  const base = bySlug['gathered-dress']?.price ?? 1000
  return <Page title="العروض" lead={offersConfirmed ? 'السلة بتحسب الخصم لوحدها.' : 'الخصومات دي مقترحة ولسه بتتأكد من المحل. السلة بتحسبها لوحدها.'}>
    <section className="offer-main"><div><h2>كل ما تزودي، السعر ينزل</h2><p>الخصم على القطع اللي بره الباقات، من غير الخدمات.</p></div>
      <div className="scroll-x"><table><thead><tr><th>عدد القطع</th><th>الخصم</th><th>مثال بسعر {egp(base)}</th></tr></thead><tbody><tr><td>لحد {tiers[0].min - 1}</td><td>من غير</td><td>{egp(base * (tiers[0].min - 1))}</td></tr>{tiers.map((t) => <tr key={t.min}><td>من {t.min}</td><td>{t.percent}%</td><td>{egp(Math.round(base * t.min * (1 - t.percent / 100)))} بدل {egp(base * t.min)}</td></tr>)}</tbody></table></div></section>
    <div className="offers">
      {Object.entries(discounts.coupons).map(([c, v]) => <section key={c} className="code"><h2>{v.label}</h2><p className="code-t" dir="ltr">{c}</p><p>خصم {v.percent}% على القطع والباقات بعد باقي الخصومات.</p><button type="button" className="btn small" onClick={() => { s.setCoupon(c); s.say(`كود ${c} اتفعّل`, { to: '/cart', label: 'السلة' }) }}>{s.coupon === c ? 'شغال في السلة' : 'فعّليه'}</button></section>)}
      <section><h2>باقات جاهزة</h2><ul className="plain">{bundles.map((b) => <li key={b.id}><Link to={`/bundles#${b.id}`}>{b.name}</Link>، بتوفري {egp(b.save)}</li>)}</ul></section>
    </div>
    {usePublishedPrices && <section className="sec"><h2>من بوستات المحل</h2><p>يوم 4/7/2026 المحل نشر عرض أي قطعة بـ {egp(publishedPrices['zip-galabeya'])}. اسألي لو لسه شغال.</p></section>}
    <p className="note">عايزة تعرفي العروض الجديدة أول بأول؟ تابعي <a href={shop.facebook} target="_blank" rel="noreferrer">صفحة المحل على فيسبوك</a>.</p>
  </Page>
}

const toolList = [['size', 'حاسبة المقاس', 'أربع أرقام وتعرفي مقاسك وطول الدريس.', SizeTool], ['colors', 'منسّق الألوان', 'خمار ودريس على المانيكان.', ColorTool], ['helper', 'مساعد الاختيار', 'تلات أسئلة وترشيح.', HelperTool], ['budget', 'حاسبة الميزانية', 'معاكي كام؟ نقولك يجيب إيه.', BudgetTool], ['savings', 'حاسبة التوفير', 'باقة ولا قطع منفصلة.', SavingsTool], ['care', 'دليل الغسيل', 'اختاري الخامة.', CareTool]]
export function ToolsPage() {
  usePage('الأدوات', 'حاسبة مقاس، منسّق ألوان، حاسبة ميزانية وتوفير، ودليل غسيل.'); useHash()
  return <Page title="أدوات تساعدك" lead="كلها بتشتغل على جهازك من غير تسجيل.">
    <nav className="jump" aria-label="الأدوات">{toolList.map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}<Link to="/compare">مقارنة القطع</Link></nav>
    {toolList.map(([id, t, d, C]) => <section className="tool-sec" id={id} key={id}><div className="head"><h2>{t}</h2><p>{d}</p></div><C /></section>)}
  </Page>
}

export function Articles() {
  usePage('المقالات')
  return <Page title="المقالات" lead="كلام عملي عن المقاسات والألوان والغسيل والشرا.">
    <div className="artlist">{articles.map((a) => <Link key={a.slug} to={`/articles/${a.slug}`}><span className="read-pic"><Garment type={a.garment} color={colors[a.color].hex} /></span><span><b>{a.title}</b><span>{a.intro}</span><small>{a.tag}، {a.minutes} دقايق</small></span></Link>)}</div>
  </Page>
}
export function Article() {
  const a = articleBySlug[useParams().slug]
  usePage(a?.title ?? 'المقال', a?.intro)
  if (!a) return <div className="wrap page"><Empty title="المقال مش موجود" text="ممكن اللينك قديم." to="/articles" cta="كل المقالات" /></div>
  const i = articles.indexOf(a), nx = articles[(i + 1) % articles.length]
  const R = { h: (c) => <h2>{c}</h2>, p: (c) => <p>{c}</p>, ul: (c) => <ul>{c.map((x) => <li key={x}>{x}</li>)}</ul>, ol: (c) => <ol>{c.map((x) => <li key={x}>{x}</li>)}</ol>, tip: (c) => <p className="tipbox">{c}</p> }
  return (
    <div className="wrap page"><Crumbs trail={[['المقالات', '/articles'], [a.title]]} />
      <article className="art"><header><div><h1>{a.title}</h1><p className="lead">{a.intro}</p><small>{a.tag}، {a.minutes} دقايق قراية</small></div><span className="read-pic"><Garment type={a.garment} color={colors[a.color].hex} /></span></header>
        <div className="prose">{a.body.map(([k, c], n) => <div key={n}>{R[k](c)}</div>)}</div></article>
      <section className="sec"><div className="head"><h2>قطع اتكلمنا عنها</h2></div><Grid list={a.related.map((r) => bySlug[r]).filter(Boolean)} /></section>
      <Link className="more" to={`/articles/${nx.slug}`}>اللي بعده: {nx.title}<Icon n="arrow" size={18} /></Link>
    </div>
  )
}

export function Payment() {
  usePage('طرق الدفع')
  return <Page title="طرق الدفع" lead="الموقع مفيهوش دفع أونلاين. بتتفقي وتدفعي للمحل مباشرة، والطرق دي بتتأكد من المحل وقت الطلب.">
    <div className="pays">{payments.filter((p) => p.enabled).map((p) => <section key={p.id}><h2>{p.label}</h2><p>{paymentSteps[p.id].when}</p><ol className="steps">{paymentSteps[p.id].steps.map((x) => <li key={x}><span>{x}</span></li>)}</ol>{p.account && <p>التحويل على: <b dir="ltr">{p.account}</b></p>}<p className="note">{paymentSteps[p.id].note}</p></section>)}</div>
    <div className="tipbox"><b>خدي بالك:</b> المحل مش هيطلب منك رقم بطاقة بنكية ولا رقم سري ولا كود جالك في رسالة. لو حد طلبهم، اقفلي المحادثة وكلمي المحل على {shop.phone}.</div>
  </Page>
}

export function Faq() {
  usePage('أسئلة متكررة')
  const [q, set] = useState('')
  const res = q.trim() ? allFaqs.filter((f) => matches(`${f.q} ${f.a}`, q)) : null
  return <Page title="أسئلة متكررة" narrow>
    <label className="searchbox"><Icon n="search" /><span className="vh">دوري في الأسئلة</span><input type="search" placeholder="دوري: توصيل، مقاس، كود..." value={q} onChange={(e) => set(e.target.value)} /></label>
    <div aria-live="polite">{res ? (res.length ? <Accordion openFirst key={q} items={res.map((f) => [f.q, f.a])} /> : <p className="pad">مفيش إجابة هنا. <a href={waLink(`السلام عليكم، سؤالي: ${q}`)} target="_blank" rel="noreferrer">ابعتي السؤال للمحل</a>.</p>) : faqGroups.map((g) => <section key={g.id} className="faqg"><h2>{g.title}</h2><Accordion items={g.items} /></section>)}</div>
  </Page>
}

export function About() {
  usePage('عن المحل')
  return <Page title="عن محل A.K" lead="محل ملابس كاجول حريمي في سوهاج، بينشر الجديد على فيسبوك وتيك توك وبياخد الطلبات على واتساب.">
    <div className="about"><img src="/photos/ruffle-black-dress.webp" alt="جوه المحل: دريس أسود على مانيكان وكراتين مكتوب عليها بخط الإيد" /><div className="prose">
      <h2>بنبيع إيه</h2><p>اللي منشور على الصفحة دريسات واسعة، وخمار فرنسي، وبيجامات، وجلاليب بيت. كل قطعة من دول موجودة في الموقع بصورتها وتاريخ نشرها.</p>
      <h2>ليه الموقع شكله كده</h2><p>الأزرق والأصفر جايين من جلابية السوستة اللي المحل نزلها في يوليو. والسوستة نفسها هي اللي بتفتح الصورة في أول الموقع وبتقفل وإنتي بتكملي الطلب.</p><p>والكراتين اللي في الصفحة الرئيسية زي الكراتين المرصوصة ورا المانيكان في الصورة دي، مكتوب عليها بالقلم.</p>
      <h2>الموقع بيعمل إيه وما بيعملش إيه</h2><ul><li>بيساعدك تختاري وتحسبي وتكتبي الطلب مظبوط.</li><li>مش بيسحب فلوس، ومش بيبعت حاجة من غيرك.</li><li>التوفر والسعر الأخير من المحل على واتساب.</li></ul>
      <Link className="btn" to="/contact">تواصلي مع المحل</Link></div></div>
  </Page>
}

export function Contact() {
  usePage('تواصل')
  const [f, set] = useState({ topic: 'سؤال عن قطعة', text: '' }), [err, setErr] = useState('')
  const msg = `السلام عليكم، ${f.topic}:\n${f.text.trim()}`
  return <Page title="كلمي المحل" lead="أسرع طريقة واتساب.">
    <div className="cols contact"><div>
      <a className="big-tel" href={`tel:${shop.phone}`} dir="ltr">{shop.phone}</a>
      <dl className="spec"><div><dt>واتساب</dt><dd><a href={waLink('السلام عليكم')} target="_blank" rel="noreferrer">افتحي محادثة</a></dd></div><div><dt>فيسبوك</dt><dd><a href={shop.facebook} target="_blank" rel="noreferrer">صفحة المحل</a></dd></div><div><dt>تيك توك</dt><dd><a href={shop.tiktok} target="_blank" rel="noreferrer">فيديو من المحل</a></dd></div>
        <div><dt>العنوان</dt><dd>{shop.address ? `${shop.address}، ${shop.city}` : `${shop.city}، والتفصيل بيتبعت على واتساب`}{shop.mapUrl && <> <a href={shop.mapUrl} target="_blank" rel="noreferrer">الخريطة</a></>}</dd></div>
        <div><dt>المواعيد</dt><dd>{hours ? hours.map((h) => <span key={h.label} className="blk">{h.label}: {h.open} لـ {h.close}</span>) : 'اسألي قبل ما تنزلي'}</dd></div></dl></div>
      <form className="side" noValidate onSubmit={(e) => { e.preventDefault(); if (f.text.trim().length < 4) return setErr('اكتبي رسالتك الأول'); window.open(waLink(msg), '_blank', 'noopener') }}>
        <h2>اكتبي رسالتك</h2><div className="field"><label htmlFor="tp">الموضوع</label><select id="tp" value={f.topic} onChange={(e) => set({ ...f, topic: e.target.value })}>{['سؤال عن قطعة', 'سؤال عن مقاس', 'العنوان والمواعيد', 'طلب سابق', 'طلب جملة'].map((x) => <option key={x}>{x}</option>)}</select></div>
        <div className={`field ${err ? 'bad' : ''}`}><label htmlFor="tx">الرسالة</label><textarea id="tx" rows={4} value={f.text} aria-invalid={!!err} onChange={(e) => { set({ ...f, text: e.target.value }); setErr('') }} />{err && <p className="note" role="alert">{err}</p>}</div>
        <button className="btn full">افتحيها في واتساب</button><p className="note">الرسالة بتفتح في واتساب وإنتي اللي بتبعتيها.</p></form></div>
  </Page>
}

const updated = 'آخر تحديث: ديسمبر 2026'
export function Privacy() {
  usePage('الخصوصية')
  const s = useStore()
  const [ask, setAsk] = useState(false)
  return <Page title="الخصوصية" lead={updated} narrow><div className="prose">
    <h2>بنحفظ إيه وفين</h2><p>السلة والمحفوظات والمقاسات والطلبات بتتحفظ على متصفحك. الموقع مالوش قاعدة بيانات، ومحدش مننا بيشوفها. الاسم والموبايل بيتحفظوا مع الطلب اللي بتعمليه، ولو علّمتي على «افتكري بياناتي» بيتملوا لوحدهم المرة الجاية.</p>
    <h2>إمتى بياناتك بتوصل للمحل</h2><p>لما تفتحي رسالة الطلب في واتساب وتدوسي إرسال. ساعتها بيوصل للمحل اللي مكتوب في الرسالة بس، وبيمشي عليها كمان سياسة واتساب.</p>
    <h2>مش بنطلب إيه</h2><ul><li>رقم بطاقة بنكية أو رقم سري أو كود تحقق.</li><li>صورة بطاقة شخصية.</li><li>صور شخصية ليكي.</li></ul>
    <h2>التتبع</h2><p>مفيش إعلانات ولا أدوات تتبع في الموقع. روابط فيسبوك وتيك توك وواتساب وتقويم جوجل بتفتح مواقع تانية ليها سياساتها.</p>
    <h2>تمسحي بياناتك إزاي</h2><p>من الزرار ده بتتمسح السلة والطلبات والمقاسات والمحفوظات من الجهاز ده. الرسايل اللي اتبعتت على واتساب بتتمسح من هناك.</p>
    {ask ? <div className="acts"><button type="button" className="btn" onClick={() => { s.wipe(); try { sessionStorage.clear() } catch { /* مقفول */ } setAsk(false); s.say('بياناتك اتمسحت من الجهاز ده') }}>أيوه، امسحي كل حاجة</button><button type="button" className="btn line" onClick={() => setAsk(false)}>لأ، سيبيها</button></div> : <button type="button" className="btn line" onClick={() => setAsk(true)}>امسحي بياناتي من الجهاز</button>}
    <h2>أسئلة</h2><p>كلمي المحل على <a href={`tel:${shop.phone}`} dir="ltr">{shop.phone}</a>.</p></div></Page>
}
export function Terms() {
  usePage('الشروط')
  return <Page title="الشروط" lead={updated} narrow><div className="prose">
    <h2>الطلب</h2><p>الموقع بيجهز رسالة طلب. الطلب بيبقى متفق عليه لما المحل يرد بتأكيد التوفر والسعر والميعاد.</p>
    <h2>الأسعار</h2><p>الأسعار المعروضة بالجنيه المصري{pricesAreTemporary && '، وحاليًا مؤقتة'}. لو السعر اللي المحل أكده مختلف، ليكي تكملي أو تلغي من غير أي التزام.</p>
    <h2>الصور والألوان</h2><p>قطع صفحة المحل بصورها المنشورة، {showSuggestedItems && 'والأصناف المقترحة برسومات توضيحية. '}اللون بيختلف شوية بين شاشة والتانية، فاطلبي صورة من المحل لو اللون فارق معاكي.</p>
    <h2>الدفع والتوصيل</h2><p>الدفع للمحل مباشرة بالطريقة اللي تتفقوا عليها. {delivery.enabled ? 'التوصيل ومصاريفه بيتأكدوا حسب المنطقة.' : 'الاستلام من المحل.'}</p>
    <h2>التبديل والاسترجاع</h2><p>قانون حماية المستهلك المصري رقم 181 لسنة 2018 بينظم حق التبديل والاسترجاع: في العموم خلال 14 يوم لو القطعة بحالتها، و30 يوم لو فيها عيب، ومعاها استثناءات. حافظي على التيكت والوصل.</p><p>القطعة اللي اتقصرت أو اتعدلت بطلبك ليها وضع مختلف. اتفقي عليه مع المحل قبل التعديل.</p>
    <h2>الخصومات</h2><p>الكود بيتستخدم مرة واحدة في كل طلب. خصم العدد على القطع اللي بره الباقات، والخدمات مش داخلة في أي خصم.</p>
    <h2>الإلغاء</h2><p>لو عايزة تلغي، ابعتي للمحل رقم الطلب على واتساب في أقرب وقت.</p></div></Page>
}
export function NotFound() { usePage('الصفحة مش موجودة'); return <div className="wrap page"><Empty garment="needle" title="الصفحة دي مش موجودة" text="الخيط اتقطع هنا. ارجعي للقطع وكمّلي." /></div> }

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ZipStage } from '../components/Zipper.jsx'
import BoxWall from '../components/BoxWall.jsx'
import Garment from '../components/Garment.jsx'
import { ColorTool, HelperTool } from '../components/Tools.jsx'
import { Accordion, BundleCard, Grid, Icon, TempNote } from '../components/ui.jsx'
import { articles } from '../data/articles.js'
import { bundles } from '../data/bundles.js'
import { colors } from '../data/colors.js'
import { faqGroups } from '../data/content.js'
import { realProducts } from '../data/products.js'
import { shop, hours, showSuggestedItems } from '../config/settings.js'
import { usePage } from '../lib/hooks.js'
import { useStore } from '../lib/store.jsx'
import { waLink } from '../lib/order.js'
import { egp } from '../lib/utils.js'
import { ExampleTicket, examples } from './Info.jsx'

const heroNames = { 'gathered-dress': 'الدريس الجملي', 'ruffle-black-dress': 'الدريس الأسود', 'french-khimar': 'الخمار الفرنسي', 'pajama-mf2626': 'البيجامة', 'zip-galabeya': 'جلابية السوستة' }
const heroOrder = ['french-khimar', 'gathered-dress', 'zip-galabeya', 'ruffle-black-dress', 'pajama-mf2626']

export default function Home() {
  usePage('', 'محل A.K للملابس الحريمي الكاجول في سوهاج: دريسات وخمارات وبيجامات وجلاليب، والطلب على واتساب المحل.')
  const { seen } = useStore()
  const heroes = heroOrder.map((s) => realProducts.find((p) => p.slug === s)).filter(Boolean)
  const [h, setH] = useState(0)
  const cur = heroes[h]
  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-txt">
            <h1>لبس حريمي كاجول، من محل A.K في سوهاج</h1>
            <p className="lead">دريسات وخمارات وبيجامات وجلاليب. اختاري القطعة واللون والمقاس، وإحنا نكتبلك رسالة الطلب جاهزة على واتساب المحل.</p>
            <div className="acts"><Link className="btn" to="/products">شوفي كل القطع</Link><a className="btn ghost" href="#helper">ساعديني أختار</a></div>
            <div className="hero-pick" role="group" aria-label="اختاري قطعة تتعرض جوه السوستة">
              {heroes.map((p, i) => <button type="button" key={p.slug} aria-pressed={i === h} onClick={() => setH(i)}>{heroNames[p.slug]}</button>)}
            </div>
            <p className="hero-now"><Link to={`/product/${cur.slug}`}>{cur.name}<Icon n="arrow" size={18} /></Link><span>{egp(cur.price)}</span></p>
          </div>
          <ZipStage photo={`/photos/${cur.photos[0]}.webp`} alt={cur.name} />
        </div>
      </section>

      <section className="wrap sec">
        <div className="head"><h2>افتحي الكرتونة اللي تعجبك</h2><p>مرصوصة زي كراتين المحل، والنقط على كل كرتونة بعدد اللي جواها.</p></div>
        <BoxWall />
      </section>

      <section className="sec band">
        <div className="wrap">
          <div className="head"><h2>اللي نزل على صفحة المحل</h2><p>القطع دي منشورة بصورها.{showSuggestedItems && ' الباقي في الموقع أصناف مقترحة مكتوب عليها كده.'}</p></div>
          <div className="rail" tabIndex={0} role="group" aria-label="قطع من صفحة المحل">
            {heroes.map((p) => <Link key={p.slug} to={`/product/${p.slug}`} className="shot"><img src={`/photos/${p.photos[0]}.webp`} alt={p.name} loading="lazy" /><span><b>{p.name}</b><small>اتنشر {p.source.date}</small><em>{egp(p.price)}</em></span></Link>)}
          </div>
          <TempNote />
        </div>
      </section>

      <section className="wrap sec" id="helper">
        <div className="head"><h2>محتارة؟ جاوبي تلات أسئلة</h2><p>الترشيح بيتغير مع كل اختيار.</p></div>
        <HelperTool />
      </section>

      <section className="sec blue">
        <div className="wrap">
          <div className="head"><h2>جربي اللونين على المانيكان</h2><p>غيّري الخمار والدريس لحد ما يعجبوكي، وبعدها ضيفيهم مع بعض.</p></div>
          <ColorTool />
        </div>
      </section>

      <section className="wrap sec">
        <div className="head"><h2>طقم كامل أوفر من القطعة لوحدها</h2><p>الخصم محسوب على مجموع أسعار القطع اللي جوه الباقة.</p></div>
        <div className="bundles">{bundles.slice(0, 2).map((b) => <BundleCard key={b.id} b={b} />)}</div>
        <Link className="more" to="/bundles">كل الباقات وحاسبة التوفير<Icon n="arrow" size={18} /></Link>
      </section>

      <section className="sec band">
        <div className="wrap how">
          <div>
            <h2>من الاختيار للاستلام</h2>
            <ol className="steps">
              <li><b>اختاري</b><span>القطعة واللون والمقاس، وسيبي أي ملاحظة.</span></li>
              <li><b>اكتبي بياناتك</b><span>الاسم والموبايل، واستلام من المحل أو توصيل.</span></li>
              <li><b>ابعتي على واتساب</b><span>الرسالة بتفتح مكتوبة، وإنتي اللي بتدوسي إرسال.</span></li>
              <li><b>استني التأكيد</b><span>المحل يرد بالمتوفر والسعر الأخير والميعاد.</span></li>
              <li><b>عايني واستلمي</b><span>افحصي القطعة قبل الدفع.</span></li>
            </ol>
            <Link className="more" to="/examples">تلات أمثلة محسوبة بالكامل<Icon n="arrow" size={18} /></Link>
          </div>
          <ExampleTicket ex={examples[0]} />
        </div>
      </section>

      <section className="wrap sec">
        <div className="head"><h2>حاجات تقريها قبل ما تشتري</h2></div>
        <div className="reads">{articles.slice(0, 5).map((a, i) => <Link key={a.slug} to={`/articles/${a.slug}`} className={`read r${i}`}><span className="read-pic"><Garment type={a.garment} color={colors[a.color].hex} /></span><span className="read-txt"><b>{a.title}</b>{i === 0 && <span>{a.intro}</span>}<small>{a.minutes} دقايق قراية</small></span></Link>)}</div>
        <Link className="more" to="/articles">كل المقالات<Icon n="arrow" size={18} /></Link>
      </section>

      {seen.length > 1 && <section className="wrap sec"><div className="head"><h2>شوفتيهم قبل كده</h2></div><Grid list={seen.slice(0, 4)} /></section>}

      <section className="wrap sec faq-home">
        <div><h2>أسئلة بتتكرر</h2><p>ملقتيش سؤالك؟ <a href={waLink('السلام عليكم، عندي سؤال.')} target="_blank" rel="noreferrer">ابعتيه للمحل</a> أو شوفي <Link to="/faq">كل الأسئلة</Link>.</p></div>
        <Accordion openFirst items={[faqGroups[0].items[1], faqGroups[1].items[0], faqGroups[2].items[0], faqGroups[3].items[2]]} />
      </section>

      <section className="visit">
        <img src="/photos/ruffle-black-dress.webp" alt="دريس أسود على مانيكان جوه المحل ووراه كراتين مرصوصة" loading="lazy" />
        <div className="visit-txt"><h2>المحل في سوهاج</h2>
          <p>{hours ? hours.map((x) => `${x.label}: ${x.open} لـ ${x.close}`).join('، ') : 'المواعيد بتتأكد على واتساب. كلمي المحل قبل ما تنزلي.'}</p>
          <a className="big-tel" href={`tel:${shop.phone}`} dir="ltr">{shop.phone}</a>
          <div className="acts"><a className="btn" href={waLink('السلام عليكم، عايزة أعرف العنوان بالتفصيل ومواعيد الشغل.')} target="_blank" rel="noreferrer">اسألي عن العنوان</a><Link className="btn line" to="/contact">كل طرق التواصل</Link></div></div>
      </section>
    </>
  )
}

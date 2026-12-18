import { Link } from 'react-router-dom'
import Garment from './Garment.jsx'
import { categories } from '../data/categories.js'
import { colors } from '../data/colors.js'
import { products } from '../data/products.js'

/* حيطة الكراتين: زي الكراتين المرصوصة ورا المانيكان في صورة المحل، والنقط بتعد القطع */
export default function BoxWall() {
  return (
    <div className="wall">
      {categories.map((c, i) => {
        const n = products.filter((p) => p.cat === c.id).length
        if (!n) return null
        return (
          <Link key={c.id} to={`/products?cat=${c.id}`} className={`box b${i}`}>
            <span className="peek"><Garment type={c.garment} color={colors[c.color].hex} /></span>
            <span className="lid" />
            <span className="face">
              <span className="label">{c.name}</span>
              <span className="marks" aria-label={`${n} قطع`}>{Array.from({ length: n }, (_, k) => <i key={k} />)}</span>
              <span className="what">{c.line}</span>
            </span>
          </Link>
        )
      })}
    </div>
  )
}

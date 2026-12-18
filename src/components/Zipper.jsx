import { useEffect, useRef, useState } from 'react'
import { useReducedMotion, useSpring } from '../lib/hooks.js'

/* سوستة الهيرو: القماش الأزرق بيتفتح على صورة القطعة. بتتسحب بالماوس أو الصباع أو الأسهم */
const W = 520, H = 640, CX = 260
export function ZipStage({ photo, alt, openTo = 0.86 }) {
  const reduced = useReducedMotion()
  const [target, setTarget] = useState(reduced ? openTo : 0.04)
  const [shown, setShown] = useState({ photo, alt })
  const drag = useRef(false)
  const svg = useRef(null)
  const p = useSpring(target, { instant: reduced || drag.current })

  useEffect(() => {
    if (reduced) { setShown({ photo, alt }); setTarget(openTo); return }
    setTarget(0.03)
    const a = setTimeout(() => setShown({ photo, alt }), 430)
    const b = setTimeout(() => setTarget(openTo), 520)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [photo, alt, openTo, reduced])

  const y = 24 + p * (H - 70)
  const half = Math.min(228, p * 262)
  const L = `M${CX - half} -4 C${CX - half * 0.98} ${y * 0.45} ${CX - half * 0.5} ${y * 0.8} ${CX} ${y}`
  const R = `M${CX + half} -4 C${CX + half * 0.98} ${y * 0.45} ${CX + half * 0.5} ${y * 0.8} ${CX} ${y}`
  const at = (e) => {
    const r = svg.current.getBoundingClientRect()
    setTarget(Math.max(0.03, Math.min(1, (((e.clientY - r.top) / r.height) * H - 24) / (H - 70))))
  }
  return (
    <div className="zipstage">
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMin meet" className="zipsvg">
        <defs>
          <clipPath id="zipopen"><path d={`${L} C${CX + half * 0.5} ${y * 0.8} ${CX + half * 0.98} ${y * 0.45} ${CX + half} -4Z`} /></clipPath>
        </defs>
        <image href={shown.photo} x="0" y="0" width={W} height={H} preserveAspectRatio="xMidYMin slice" clipPath="url(#zipopen)"><title>{shown.alt}</title></image>
        <path d={`M${CX} ${y} V${H + 900}`} stroke="#ffd43b" strokeWidth="26" />
        <path d={`M${CX} ${y} V${H + 900}`} stroke="#10163f" strokeWidth="11" strokeDasharray="4.500 4.500" />
        {[L, R].map((d, i) => (
          <g key={i} fill="none"><path d={d} stroke="#ffd43b" strokeWidth="17" /><path d={d} stroke="#10163f" strokeWidth="7" strokeDasharray="4.500 4.500" transform={`translate(${i ? -7 : 7} 0)`} /></g>
        ))}
        <g transform={`translate(${CX} ${y})`} className="pull" tabIndex={0} role="slider" aria-label="اسحبي السوستة عشان تفتحي أو تقفلي الصورة" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(target * 100)}
          onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); at(e) }}
          onPointerMove={(e) => drag.current && at(e)}
          onPointerUp={() => { drag.current = false }} onPointerCancel={() => { drag.current = false }}
          onKeyDown={(e) => {
            const d = { ArrowDown: 0.08, ArrowUp: -0.08 }[e.key]
            if (d) { e.preventDefault(); setTarget((t) => Math.max(0.03, Math.min(1, t + d))) }
          }}>
          <rect x="-44" y="-34" width="88" height="130" fill="transparent" />
          <path d="M-20 -24 H20 L25 14 Q0 32 -25 14Z" fill="#dfe4f0" stroke="#10163f" strokeWidth="3" />
          <path d="M-7 -8 h14 v22 h-14Z" fill="#8e94a6" stroke="#10163f" strokeWidth="2.500" />
          <path d="M-13 12 h26 l5 62 q-18 14 -36 0Z" fill="#fff" stroke="#10163f" strokeWidth="3" />
          <text x="0" y="60" textAnchor="middle" fontSize="14.5" fontWeight="800" fill="#1c36d9" fontFamily="Alexandria Variable" direction="ltr">A.K</text>
        </g>
      </svg>
    </div>
  )
}

/* سوستة التقدم في خطوات الطلب: الجزء اللي خلص مقفول */
export function ZipProgress({ step, steps, onGo }) {
  const p = useSpring(step / (steps.length - 1))
  const w = 1000, x = w - 20 - p * (w - 40), m = 34
  const spread = Math.min(26, (x - 10) * 0.2)
  const up = `M${x} ${m} C${x - 60} ${m} ${x - 90} ${m - spread} ${Math.max(0, x - 170)} ${m - spread} H-4`
  const dn = `M${x} ${m} C${x - 60} ${m} ${x - 90} ${m + spread} ${Math.max(0, x - 170)} ${m + spread} H-4`
  return (
    <div className="zipprog">
      <svg viewBox={`0 0 ${w} 68`} preserveAspectRatio="none" aria-hidden="true">
        <path d={`M${w + 4} ${m} H${x}`} stroke="#ffd43b" strokeWidth="22" /><path d={`M${w + 4} ${m} H${x}`} stroke="#10163f" strokeWidth="9" strokeDasharray="5 5" />
        {x > 30 && [up, dn].map((d, i) => <g key={i} fill="none"><path d={d} stroke="#c9cfe2" strokeWidth="13" /><path d={d} stroke="#8e94a6" strokeWidth="5" strokeDasharray="5 5" /></g>)}
        <path d={`M${x + 22} ${m - 17} V${m + 17} L${x - 16} ${m + 21} Q${x - 30} ${m} ${x - 16} ${m - 21}Z`} fill="#fff" stroke="#10163f" strokeWidth="3" />
      </svg>
      <ol>
        {steps.map((s, i) => (
          <li key={s} aria-current={i === step ? 'step' : undefined} className={i < step ? 'done' : i === step ? 'now' : ''}>
            {i < step ? <button type="button" onClick={() => onGo(i)}>{s}</button> : <span>{s}</span>}
          </li>
        ))}
      </ol>
    </div>
  )
}

import { useId } from 'react'
import { shade, luminance } from '../lib/utils.js'

/* رسومات القطع: كل رسمة بتاخد لون القماش وبتطلع منه الضل والخياطة */
export default function Garment({ type, color = '#1c36d9', title, className = '' }) {
  const id = useId().replace(/:/g, '')
  const dark = luminance(color) < 0.08
  const c = {
    f: color,
    d: dark ? shade(color, -0.45) : shade(color, -0.2),
    dd: dark ? shade(color, 0.28) : shade(color, -0.42),
    l: shade(color, dark ? 0.16 : 0.22),
  }
  const Draw = draw[type] ?? draw.gathered
  return (
    <svg viewBox="0 0 300 400" className={`garment ${className}`} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <Draw c={c} id={id} />
    </svg>
  )
}

const line = (c, w = 2) => ({ fill: 'none', stroke: c.dd, strokeWidth: w, strokeLinecap: 'round', strokeLinejoin: 'round' })
const stitch = (c) => ({ fill: 'none', stroke: c.dd, strokeWidth: 1.6, strokeDasharray: '5 4', strokeLinecap: 'round' })

const Sleeves = ({ c, cuff = true }) => (
  <>
    <path d="M112 62 C86 70 66 112 58 168 C54 194 50 214 52 226 L82 232 C92 204 104 168 112 140 Z" fill={c.d} />
    <path d="M188 62 C214 70 234 112 242 168 C246 194 250 214 248 226 L218 232 C208 204 196 168 188 140 Z" fill={c.d} />
    {cuff && <><path d="M50 224 l34 8 -3 13 -34 -8Z" fill={c.f} /><path d="M250 224 l-34 8 3 13 34 -8Z" fill={c.f} /></>}
  </>
)

const draw = {
  gathered: ({ c }) => (
    <>
      <path d="M110 64 C76 74 54 128 52 178 C50 204 58 216 74 220 C92 222 104 200 112 168Z" fill={c.d} />
      <path d="M190 64 C224 74 246 128 248 178 C250 204 242 216 226 220 C208 222 196 200 188 168Z" fill={c.d} />
      <path d="M56 214 l28 6 q8 12 2 20 q-18 4 -36 -4 q-2 -14 6 -22Z" fill={c.f} /><path d="M244 214 l-28 6 q-8 12 -2 20 q18 4 36 -4 q2 -14 -6 -22Z" fill={c.f} />
      <path d="M70 238 q-4 22 2 40 M76 239 q6 18 4 34 M230 238 q4 22 -2 40" {...line(c, 2.5)} />
      <path d="M104 112 C92 190 72 300 62 372 Q150 392 238 372 C228 300 208 190 196 112Z" fill={c.f} />
      <path d="M122 46 Q150 66 178 46 L198 60 Q202 92 198 118 Q150 128 102 118 Q98 92 102 60Z" fill={c.l} />
      <path d="M122 46 Q150 66 178 46" {...line(c, 3)} />
      <path d="M102 118 Q150 130 198 118" {...line(c, 2.5)} />
      <path d="M112 122 l-4 26 M124 125 l-5 40 M137 127 l-3 24 M150 127 v48 M163 127 l3 24 M176 125 l5 40 M188 122 l4 26" {...line(c)} />
      <path d="M122 180 C112 250 98 320 92 374 M150 196 C150 260 148 330 148 381 M180 180 C190 250 202 320 208 374" {...line(c, 1.8)} opacity=".6" />
    </>
  ),
  ruffle: ({ c }) => (
    <>
      <Sleeves c={c} />
      <path d="M100 118 C92 200 82 300 76 374 Q150 388 224 374 C218 300 208 200 200 118Z" fill={c.f} />
      <path d="M120 46 Q150 70 180 46 L204 62 L200 126 L100 126 L96 62Z" fill={c.l} />
      <path d="M96 60 q-8 10 -2 20 q-8 10 0 20 q-6 10 4 20 M204 60 q8 10 2 20 q8 10 0 20 q6 10 -4 20" {...line(c, 5)} stroke={c.d} />
      <path d="M96 120 q9 -8 18 2 t18 2 t18 0 t18 0 t18 -2 t18 -4 l-2 14 q-9 10 -18 2 t-18 2 t-18 2 t-18 -2 t-18 -2 t-16 -2Z" fill={c.d} stroke={c.dd} strokeWidth="1.8" />
      <path d="M120 46 Q150 70 180 46" {...line(c, 3)} />
      <path d="M120 144 l-8 60 M150 148 v86 M180 144 l8 60 M112 270 l-8 96 M188 270 l8 96" {...line(c, 1.8)} opacity=".7" />
    </>
  ),
  shirtdress: ({ c }) => (
    <>
      <Sleeves c={c} />
      <path d="M106 58 L194 58 C200 110 194 160 190 186 C206 250 218 320 222 374 Q150 386 78 374 C82 320 94 250 110 186 C106 160 100 110 106 58Z" fill={c.f} />
      <path d="M150 74 L118 42 L104 66 L134 100Z M150 74 L182 42 L196 66 L166 100Z" fill={c.l} stroke={c.dd} strokeWidth="2" />
      <path d="M143 84 V382 M158 84 V382" {...stitch(c)} />
      {[112, 146, 224, 262, 300, 338].map((y) => <circle key={y} cx="150.500" cy={y} r="3.600" fill="#fff" stroke={c.dd} />)}
      <path d="M108 180 h84 v16 h-84Z" fill={c.d} /><rect x="140" y="177" width="22" height="22" rx="3" fill="none" stroke="#ffd43b" strokeWidth="4" />
      <path d="M170 196 l12 56 l12 -4 l-12 -52Z" fill={c.d} />
    </>
  ),
  floral: ({ c, id }) => (
    <>
      <defs><pattern id={`fl${id}`} width="38" height="42" patternUnits="userSpaceOnUse"><g fill={c.dd}><circle cx="9" cy="8" r="3" /><circle cx="14" cy="12" r="3" /><circle cx="9" cy="16" r="3" /><circle cx="4" cy="12" r="3" /></g><circle cx="9" cy="12" r="2.300" fill="#ffd43b" /><g fill="#fff"><circle cx="28" cy="29" r="2.600" /><circle cx="32" cy="33" r="2.600" /><circle cx="28" cy="37" r="2.600" /><circle cx="24" cy="33" r="2.600" /></g><path d="M14 22 q5 -3 8 2" stroke={c.dd} fill="none" strokeWidth="1.500" /></pattern></defs>
      <Sleeves c={c} />
      <path d="M100 60 L122 46 Q150 70 178 46 L200 60 L194 138 C212 220 230 310 236 372 Q150 392 64 372 C70 310 88 220 106 138Z" fill={c.f} />
      <path d="M100 60 L122 46 Q150 70 178 46 L200 60 L194 138 C212 220 230 310 236 372 Q150 392 64 372 C70 310 88 220 106 138Z" fill={`url(#fl${id})`} />
      <path d="M106 138 Q150 148 194 138" {...line(c, 3)} /><path d="M122 46 Q150 70 178 46" {...line(c, 3)} />
      <path d="M78 318 Q150 336 224 318" {...line(c, 2.5)} />
    </>
  ),
  khimar: ({ c }) => (
    <>
      <path d="M118 196 L96 384 Q150 394 204 384 L182 196Z" fill="#c9cfe2" />
      <path d="M150 26 C106 26 92 68 90 112 C86 168 58 206 44 246 L92 238 L84 292 L132 262 L146 326 L176 262 L222 290 L212 236 L258 240 C242 200 214 166 210 112 C208 68 194 26 150 26Z" fill={c.d} />
      <path d="M150 26 C110 26 98 68 98 110 C96 156 76 184 64 208 L112 204 L118 244 L152 216 L190 246 L192 204 L238 206 C224 182 204 156 202 110 C202 68 190 26 150 26Z" fill={c.f} />
      <path d="M150 58 C130 58 121 76 121 96 C121 120 134 138 150 138 C166 138 179 120 179 96 C179 76 170 58 150 58Z" fill="#f2d9c6" />
      <path d="M150 50 C126 50 114 72 114 98 C114 124 130 148 150 148 C170 148 186 124 186 98 C186 72 174 50 150 50Z" {...line(c, 3)} />
      <path d="M128 152 C120 176 116 190 112 204 M150 156 C152 180 152 200 152 216 M172 152 C182 176 188 190 192 204 M104 120 C100 150 88 176 78 194 M196 120 C200 150 214 178 224 196" {...line(c)} opacity=".75" />
      <path d="M92 238 L98 206 M212 236 L204 206 M132 262 L130 234 M176 262 L172 232" {...line(c, 1.8)} opacity=".6" />
    </>
  ),
  isdal: ({ c }) => (
    <>
      <path d="M150 24 C104 24 92 72 90 116 C64 170 48 250 40 300 L86 308 L72 378 Q150 396 228 378 L214 308 L260 300 C252 250 236 170 210 116 C208 72 196 24 150 24Z" fill={c.f} />
      <path d="M150 24 C104 24 92 72 90 116 C82 152 78 186 78 214 Q150 246 222 214 C222 186 218 152 210 116 C208 72 196 24 150 24Z" fill={c.l} />
      <ellipse cx="150" cy="94" rx="31" ry="40" fill="#f2d9c6" /><ellipse cx="150" cy="94" rx="36" ry="46" {...line(c, 3)} />
      <path d="M78 214 Q150 246 222 214" {...line(c, 2.5)} /><path d="M78 206 Q150 238 222 206" {...stitch(c)} />
      <path d="M86 308 L104 238 M214 308 L196 238 M130 250 L120 384 M170 250 L180 384" {...line(c)} opacity=".7" />
    </>
  ),
  tarha: ({ c }) => (
    <>
      <path d="M70 74 h160 v18 h-160Z" fill="#c79a63" /><path d="M64 70 h172 v10 h-172Z" fill="#a77a45" />
      <path d="M150 70 C150 44 168 46 168 34 C168 22 150 20 148 32" fill="none" stroke="#8e94a6" strokeWidth="5" strokeLinecap="round" />
      <path d="M96 78 C92 170 100 250 88 350 L104 344 L116 356 L130 344 L146 354 C150 250 150 170 152 78Z" fill={c.f} />
      <path d="M152 78 C150 150 154 220 146 290 L162 282 L174 294 L190 282 L206 290 C208 210 204 150 206 78Z" fill={c.d} />
      <path d="M112 92 C110 180 114 250 106 336 M132 92 C132 180 132 250 130 336 M170 92 C168 150 172 210 168 278 M190 92 C188 150 190 210 188 276" {...line(c)} opacity=".6" />
      <path d="M90 334 l56 4 M148 272 l58 2" {...stitch(c)} />
    </>
  ),
  pajama: ({ c, id }) => (
    <>
      <defs><pattern id={`pj${id}`} width="30" height="34" patternUnits="userSpaceOnUse"><g fill={c.f}><circle cx="8" cy="8" r="2.400" /><circle cx="12" cy="11" r="2.400" /><circle cx="8" cy="14" r="2.400" /><circle cx="4" cy="11" r="2.400" /></g><g fill="#5aa7b5"><circle cx="22" cy="25" r="2" /><circle cx="25" cy="28" r="2" /><circle cx="19" cy="28" r="2" /></g><path d="M12 16 q4 4 7 5" stroke="#10163f" fill="none" strokeWidth="1.200" /></pattern></defs>
      <path d="M102 188 L198 188 C206 250 222 320 232 378 L168 382 L150 250 L132 382 L68 378 C78 320 94 250 102 188Z" fill="#f7f3e8" />
      <path d="M102 188 L198 188 C206 250 222 320 232 378 L168 382 L150 250 L132 382 L68 378 C78 320 94 250 102 188Z" fill={`url(#pj${id})`} stroke="#b9b2a0" strokeWidth="1.500" />
      <path d="M118 34 L110 72 Q104 96 110 118 C98 150 90 180 84 214 Q150 236 216 214 C210 180 202 150 190 118 Q196 96 190 72 L182 34 L168 36 L170 66 Q150 78 130 66 L132 36Z" fill={c.f} />
      <path d="M118 34 q-20 10 -10 36 q-8 14 2 30 q10 -20 12 -44 q4 -12 4 -22Z" fill={c.l} />
      <path d="M110 118 Q150 128 190 118" {...line(c, 2.5)} /><path d="M124 126 l-12 84 M150 128 v96 M176 126 l12 84" {...line(c)} opacity=".6" />
    </>
  ),
  winterpajama: ({ c }) => (
    <>
      <path d="M102 208 L198 208 L212 380 L162 382 L150 262 L138 382 L88 380Z" fill={c.d} />
      <path d="M108 52 C82 62 68 110 60 190 L84 196 L108 130Z M192 52 C218 62 232 110 240 190 L216 196 L192 130Z" fill={c.d} />
      <path d="M106 52 L194 52 L202 222 Q150 232 98 222Z" fill={c.f} />
      <path d="M150 94 L118 40 L100 62 L128 92Z M150 94 L182 40 L200 62 L172 92Z" fill={c.l} stroke="#fff" strokeWidth="3" />
      <path d="M150 94 V226" {...line(c, 2)} />{[112, 142, 172, 202].map((y) => <circle key={y} cx="157" cy={y} r="4" fill="#fff" />)}
      <rect x="112" y="118" width="26" height="28" rx="2" fill="none" stroke="#fff" strokeWidth="2.500" />
      <path d="M60 184 l24 6 M240 184 l-24 6" stroke="#fff" strokeWidth="3" /><path d="M98 372 l42 2 M160 374 l44 -2" stroke="#fff" strokeWidth="2.500" opacity=".8" />
    </>
  ),
  homeset: ({ c }) => (
    <>
      <path d="M104 220 L196 220 L208 380 L162 382 L150 270 L138 382 L92 380Z" fill={c.dd} />
      <path d="M108 54 L60 92 L80 134 L108 112Z M192 54 L240 92 L220 134 L192 112Z" fill={c.d} />
      <path d="M106 54 L128 44 Q150 66 172 44 L194 54 L200 244 Q150 256 100 244Z" fill={c.f} />
      <path d="M128 44 Q150 66 172 44" {...line(c, 5)} /><path d="M100 234 Q150 246 200 234 M66 100 l18 34 M234 100 l-18 34" {...stitch(c)} />
      <path d="M122 140 h56 M130 152 h40" stroke="#ffd43b" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  zip: ({ c }) => (
    <>
      <path d="M108 60 C84 66 66 96 58 140 L94 152 L112 116Z M192 60 C216 66 234 96 242 140 L206 152 L188 116Z" fill={c.d} />
      <path d="M58 138 l37 12 M242 138 l-37 12" stroke="#ffd43b" strokeWidth="7" strokeLinecap="round" />
      <path d="M106 58 L126 46 L150 92 L174 46 L194 58 C198 110 190 150 188 176 C206 230 212 310 214 374 Q150 386 86 374 C88 310 94 230 112 176 C110 150 102 110 106 58Z" fill={c.f} />
      <path d="M126 46 L150 92 L174 46" fill="none" stroke="#ffd43b" strokeWidth="7" strokeLinejoin="round" />
      <path d="M150 90 V381" stroke="#ffd43b" strokeWidth="13" /><path d="M150 96 V379" stroke="#10163f" strokeWidth="4" strokeDasharray="3 3.500" />
      <path d="M145 108 h10 l3 22 h-16Z" fill="#8e94a6" stroke="#10163f" strokeWidth="1.500" />
      <path d="M108 128 q-2 -16 3 -16 q4 0 4 12 l1 -20 q4 -4 7 1 l1 18 l3 -14 q5 -1 5 4 l-3 22 q-2 14 -12 13 q-8 -2 -9 -20Z" fill="#c9cfe2" opacity=".9" />
      <path d="M116 200 C108 260 104 320 102 372 M184 200 C192 260 196 320 198 372" {...line(c)} opacity=".6" />
    </>
  ),
  abaya: ({ c }) => (
    <>
      <path d="M130 60 H170 L178 374 H122Z" fill="#e3e7f1" />
      <path d="M124 44 C96 54 60 130 34 226 L84 250 L104 190 L86 378 L136 382 L138 90Z M176 44 C204 54 240 130 266 226 L216 250 L196 190 L214 378 L164 382 L162 90Z" fill={c.f} />
      <path d="M124 44 L138 90 L136 382 M176 44 L162 90 L164 382" {...line(c, 5)} />
      <path d="M34 226 L84 250 M266 226 L216 250" {...line(c, 5)} /><path d="M108 170 h30 v12 h-32Z M192 170 h-30 v12 h32Z" fill={c.d} />
      <path d="M138 172 q12 12 24 0 M150 178 l-8 70 M150 178 l10 74" {...line(c, 5)} /><path d="M112 200 l-12 174 M188 200 l12 174" {...line(c)} opacity=".7" />
    </>
  ),
  sofra: ({ c, id }) => (
    <>
      <defs><pattern id={`sf${id}`} width="16" height="16" patternUnits="userSpaceOnUse"><path d="M0 8 L8 0 L16 8 L8 16Z" fill="none" stroke="#fff" strokeWidth="1.600" /><circle cx="8" cy="8" r="2" fill="#ffd43b" /></pattern></defs>
      <path d="M108 58 L44 160 L82 188 L112 140Z M192 58 L256 160 L218 188 L188 140Z" fill={c.d} /><path d="M44 160 L82 188 M256 160 L218 188" stroke="#fff" strokeWidth="5" />
      <path d="M104 58 L126 46 Q150 68 174 46 L196 58 C204 160 222 290 226 374 Q150 388 74 374 C78 290 96 160 104 58Z" fill={c.f} />
      <path d="M124 48 Q150 70 176 48 L184 120 L150 168 L116 120Z" fill={c.dd} /><path d="M124 48 Q150 70 176 48 L184 120 L150 168 L116 120Z" fill={`url(#sf${id})`} stroke="#fff" strokeWidth="3" />
      <path d="M78 350 Q150 366 222 350" stroke="#fff" strokeWidth="4" fill="none" /><path d="M118 200 l-14 146 M182 200 l14 146" {...line(c)} opacity=".6" />
    </>
  ),
  tunic: ({ c }) => (
    <>
      <path d="M116 270 L184 270 L190 382 L156 382 L150 300 L144 382 L110 382Z" fill="#c9cfe2" />
      <Sleeves c={c} />
      <path d="M100 60 L122 46 L150 88 L178 46 L200 60 C202 120 198 170 206 240 L212 310 L192 316 L188 268 L186 318 Q150 326 114 318 L112 268 L108 316 L88 310 L94 240 C102 170 98 120 100 60Z" fill={c.f} />
      <path d="M122 46 L150 88 L178 46" {...line(c, 4)} /><path d="M150 88 V150" {...stitch(c)} />{[104, 122, 140].map((y) => <circle key={y} cx="158" cy={y} r="3" fill={c.dd} />)}
      <path d="M112 268 V230 M188 268 V230" {...line(c, 2.5)} />
    </>
  ),
  pants: ({ c }) => (
    <>
      <path d="M100 48 H200 L206 110 C220 210 236 300 244 376 L164 382 L150 170 L136 382 L56 376 C64 300 80 210 94 110Z" fill={c.f} />
      <path d="M98 44 H202 V70 H98Z" fill={c.l} /><path d="M110 46 v22 M122 46 v22 M134 46 v22 M166 46 v22 M178 46 v22 M190 46 v22" {...line(c, 1.6)} />
      <path d="M150 70 V170" {...line(c, 2.5)} /><path d="M98 78 q16 30 -8 52 M202 78 q-16 30 8 52" {...line(c, 2.5)} /><path d="M122 120 C112 220 102 300 96 376 M178 120 C188 220 198 300 204 376" {...line(c)} opacity=".6" />
    </>
  ),
  skirt: ({ c }) => (
    <>
      <path d="M108 62 H192 C212 160 246 280 258 360 Q230 382 204 366 Q176 388 150 368 Q124 388 96 366 Q70 382 42 360 C54 280 88 160 108 62Z" fill={c.f} />
      <path d="M106 44 H194 V68 H106Z" fill={c.l} /><path d="M118 46 v20 M132 46 v20 M146 46 v20 M160 46 v20 M174 46 v20" {...line(c, 1.6)} />
      <path d="M124 76 C112 170 100 280 96 364 M150 76 V366 M176 76 C188 170 200 280 204 364" {...line(c, 2.5)} opacity=".7" />
    </>
  ),
  cardigan: ({ c }) => (
    <>
      <path d="M118 60 H182 L186 290 H114Z" fill="#e3e7f1" />
      <Sleeves c={c} />
      <path d="M102 58 L128 44 L140 130 L138 330 L88 326 C90 230 98 140 102 58Z M198 58 L172 44 L160 130 L162 330 L212 326 C210 230 202 140 198 58Z" fill={c.f} />
      <path d="M128 44 L140 130 L138 330 M172 44 L160 130 L162 330" {...line(c, 8)} stroke={c.l} />
      <path d="M96 238 h32 v44 h-34Z M204 238 h-32 v44 h34Z" fill={c.d} stroke={c.dd} strokeWidth="1.800" /><path d="M96 246 h32 M172 246 h32" {...stitch(c)} />
      <path d="M90 316 l46 4 M210 316 l-46 4" {...line(c, 2)} />
    </>
  ),
  shirt: ({ c }) => (
    <>
      <path d="M100 66 C68 78 50 140 42 240 L78 250 L104 160Z M200 66 C232 78 250 140 258 240 L222 250 L196 160Z" fill={c.d} />
      <path d="M42 238 l37 10 -3 20 -38 -10Z M258 238 l-37 10 3 20 38 -10Z" fill={c.l} stroke={c.dd} strokeWidth="1.800" />
      <path d="M98 64 L202 64 C210 150 212 240 214 290 Q196 330 150 326 Q104 330 86 290 C88 240 90 150 98 64Z" fill={c.f} />
      <path d="M150 92 L116 44 L96 70 L130 110Z M150 92 L184 44 L204 70 L170 110Z" fill={c.l} stroke={c.dd} strokeWidth="2" />
      <path d="M142 100 V326 M159 100 V326" {...stitch(c)} />{[128, 164, 200, 236, 272].map((y) => <circle key={y} cx="150.500" cy={y} r="3.800" fill="#fff" stroke={c.dd} />)}
      <path d="M172 136 h30 v30 l-15 9 l-15 -9Z" fill={c.l} stroke={c.dd} strokeWidth="1.800" />
    </>
  ),
  gift: ({ c }) => (
    <>
      <path d="M62 176 H238 V346 H62Z" fill={c.f} /><path d="M50 138 H250 V184 H50Z" fill={c.l} stroke={c.dd} strokeWidth="2" />
      <path d="M136 138 H164 V346 H136Z" fill="#7a1733" /><path d="M150 136 C104 132 84 92 108 78 C132 66 148 106 150 136 C152 106 168 66 192 78 C216 92 196 132 150 136Z" fill="#7a1733" stroke="#4d0c1f" strokeWidth="2.500" />
      <g transform="rotate(-9 206 262)"><path d="M176 226 h62 v72 h-62Z" fill="#fff" stroke="#10163f" strokeWidth="2" /><path d="M186 244 h42 M186 256 h42 M186 268 h26" stroke="#10163f" strokeWidth="2.500" strokeLinecap="round" /></g>
    </>
  ),
  hanger: ({ c }) => (
    <>
      <path d="M150 88 C150 64 172 68 172 48 C172 28 146 28 144 48" fill="none" stroke="#8e94a6" strokeWidth="7" strokeLinecap="round" />
      <path d="M150 88 L252 152 H48Z" fill="none" stroke="#a77a45" strokeWidth="12" strokeLinejoin="round" />
      <path d="M86 150 H150 V322 L136 310 L118 324 L102 312 L86 322Z" fill="#7a1733" /><path d="M150 150 H214 V270 L198 260 L182 272 L166 260 L150 270Z" fill="#1c36d9" />
      <g transform="rotate(8 212 300)"><path d="M180 274 h66 v84 h-66Z" fill={c.f} stroke="#10163f" strokeWidth="2.500" /><circle cx="213" cy="286" r="4" fill="#10163f" /><path d="M192 306 l6 6 10 -12 M192 330 l6 6 10 -12 M218 308 h18 M218 332 h18" stroke="#10163f" strokeWidth="3" fill="none" strokeLinecap="round" /></g>
    </>
  ),
  needle: ({ c }) => (
    <>
      <path d="M66 92 H150 V112 H66Z M66 236 H150 V256 H66Z" fill="#c79a63" /><path d="M76 112 H140 V236 H76Z" fill="#1c36d9" />
      <path d="M76 126 H140 M76 142 H140 M76 158 H140 M76 174 H140 M76 190 H140 M76 206 H140 M76 222 H140" stroke="#0f1f8f" strokeWidth="3" />
      <path d="M140 214 C200 214 168 300 214 292 C246 286 232 238 224 214" fill="none" stroke="#1c36d9" strokeWidth="3.500" />
      <path d="M232 70 L218 210 Q224 226 230 210 L238 72 Q236 60 232 70Z" fill={c.f} stroke="#10163f" strokeWidth="2" /><path d="M225 198 v12" stroke="#10163f" strokeWidth="3" />
      <path d="M50 318 H250 V352 H50Z" fill="#ffd43b" stroke="#10163f" strokeWidth="2.500" />{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${62 + i * 15} 318 v${i % 4 === 0 ? 18 : 10}`} stroke="#10163f" strokeWidth="2.500" />)}
    </>
  ),
}

/* مانيكان منسّق الألوان: خمار + دريس */
export function Mannequin({ dress, khimar, print }) {
  const dk = luminance(dress) < 0.08 ? shade(dress, 0.22) : shade(dress, -0.35)
  const kk = luminance(khimar) < 0.08 ? shade(khimar, 0.22) : shade(khimar, -0.35)
  return (
    <svg viewBox="0 0 300 460" className="mannequin" role="img" aria-label="مانيكان لابس اللونين المختارين">
      <defs><pattern id="mq" width="30" height="32" patternUnits="userSpaceOnUse"><g fill={dk}><circle cx="8" cy="7" r="2.600" /><circle cx="12" cy="11" r="2.600" /><circle cx="8" cy="15" r="2.600" /><circle cx="4" cy="11" r="2.600" /></g><circle cx="23" cy="25" r="2.600" fill={khimar} /></pattern></defs>
      <ellipse cx="150" cy="442" rx="92" ry="10" fill="#10163f" opacity=".14" />
      <g className="swap"><path d="M100 130 C62 160 48 250 50 284 L82 290 C92 250 104 220 112 200 C98 290 76 370 66 430 Q150 450 234 430 C224 370 202 290 188 200 C196 220 208 250 218 290 L250 284 C252 250 238 160 200 130Z" fill={dress} />
        {print && <path d="M100 130 C62 160 48 250 50 284 L82 290 C92 250 104 220 112 200 C98 290 76 370 66 430 Q150 450 234 430 C224 370 202 290 188 200 C196 220 208 250 218 290 L250 284 C252 250 238 160 200 130Z" fill="url(#mq)" />}
        <path d="M128 250 C118 320 104 390 100 436 M150 260 V442 M172 250 C182 320 196 390 200 436" fill="none" stroke={dk} strokeWidth="2" opacity=".7" /></g>
      <path d="M150 22 C106 22 94 64 94 108 C92 150 66 190 52 226 L98 218 L100 262 L146 230 L192 264 L202 218 L248 228 C234 190 208 150 206 108 C206 64 194 22 150 22Z" fill={khimar} />
      <ellipse cx="150" cy="92" rx="29" ry="38" fill="#ecd3c0" /><ellipse cx="150" cy="92" rx="35" ry="45" fill="none" stroke={kk} strokeWidth="3" />
      <path d="M128 142 C118 176 104 200 98 218 M150 146 C150 180 148 208 146 230 M172 142 C184 176 196 200 202 218" fill="none" stroke={kk} strokeWidth="2.200" opacity=".8" />
    </svg>
  )
}

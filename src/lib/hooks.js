import { useEffect, useRef, useState } from 'react'

export function useReducedMotion() {
  const q = '(prefers-reduced-motion: reduce)'
  const [r, set] = useState(() => matchMedia(q).matches)
  useEffect(() => { const m = matchMedia(q); const f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  return r
}

export function useSpring(target, { instant = false } = {}) {
  const [v, set] = useState(target)
  const cur = useRef(target)
  useEffect(() => {
    if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) { cur.current = target; set(target); return }
    let raf, last = performance.now(), vel = 0
    const tick = (t) => {
      const dt = Math.min(0.032, (t - last) / 1000); last = t
      vel += ((target - cur.current) * 90 - vel * 17) * dt
      cur.current += vel * dt
      if (Math.abs(target - cur.current) < 0.0008 && Math.abs(vel) < 0.004) { cur.current = target; set(target); return }
      set(cur.current); raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, instant])
  return v
}

export function useStored(key, initial) {
  const [v, set] = useState(() => { try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : initial } catch { return initial } })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)) } catch { /* التخزين مقفول */ } }, [key, v])
  return [v, set]
}

export function usePage(title, description) {
  useEffect(() => {
    document.title = title ? `${title} | محل A.K سوهاج` : 'محل A.K للملابس الحريمي، سوهاج'
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])
}

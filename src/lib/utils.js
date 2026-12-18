export const egp = (n) => `${Number(n).toLocaleString('en-US')} ج`

const AR = '٠١٢٣٤٥٦٧٨٩', FA = '۰۱۲۳۴۵۶۷۸۹'
export const toLatinDigits = (s = '') =>
  String(s).replace(/[٠-٩]/g, (d) => AR.indexOf(d)).replace(/[۰-۹]/g, (d) => FA.indexOf(d))

export const cleanPhone = (s) => {
  let d = toLatinDigits(s).replace(/[^\d]/g, '')
  if (d.startsWith('0020')) d = d.slice(4)
  else if (d.startsWith('20') && d.length === 12) d = d.slice(2)
  return d.length === 10 && d.startsWith('1') ? '0' + d : d
}
export const isEgyptianMobile = (s) => /^01[0125]\d{8}$/.test(cleanPhone(s))

export const normalize = (s = '') =>
  toLatinDigits(s).toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ').trim()

/* بحث بالكلمات، وبيتجاهل «ال» التعريف والفرق بين ة/ه و أ/ا */
export const matches = (text, query) => {
  const t = normalize(text)
  return normalize(query).split(' ').filter(Boolean).every((w) => t.includes(w) || (w.length > 4 && w.startsWith('ال') && t.includes(w.slice(2))))
}

export const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const niceDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(y, m - 1, d))
}
export const niceDateTime = (ms) =>
  new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(ms))

export const orderId = (now = new Date()) =>
  `AK-${isoDate(now).slice(2).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '7')}`

export const shade = (hex, amt) => {
  const n = parseInt(hex.slice(1), 16)
  const f = (v) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)))
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`
}
export const luminance = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

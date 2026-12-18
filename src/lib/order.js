import { shop, visitPeriods, delivery, payments } from '../config/settings.js'
import { colors } from '../data/colors.js'
import { bySlug, defaultSize } from '../data/products.js'
import { egp, niceDate } from './utils.js'

export const colorLabel = (c) => (c.colorNote ? `لون تاني: ${c.colorNote}` : colors[c.color]?.name ?? '')
export const periodOf = (id) => visitPeriods.find((p) => p.id === id)
export const zoneOf = (id) => delivery.zones.find((z) => z.id === id)
export const paymentOf = (id) => payments.find((p) => p.id === id)
export const waLink = (text) => `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(text)}`

export const lineDetails = (l) => {
  if (l.type === 'bundle') {
    return (l.parts ?? []).map((p) => [p.name, p.color, p.size].filter(Boolean).join('، '))
  }
  if (l.service) return []
  return [[l.colorText, l.size && `مقاس: ${l.size}`].filter(Boolean).join('، ')].filter(Boolean)
}

/* نسخة ثابتة من السلة تتحفظ مع الطلب عشان لو الأسعار اتغيرت الطلب القديم يفضل زي ما هو */
export const snapshotLines = (lines) => lines.map((l) => ({
  type: l.type, id: l.id, qty: l.qty, name: l.name, unit: l.unit, total: l.total,
  color: l.color, colorNote: l.colorNote, size: l.size, choices: l.choices,
  service: !!l.product?.service,
  colorText: l.type === 'product' && !l.product.service ? colorLabel(l) : '',
  parts: l.type === 'bundle' ? l.bundle.items.map((s) => {
    const c = l.choices?.[s] ?? {}
    return { id: s, name: bySlug[s].name, color: colorLabel({ color: c.color ?? bySlug[s].colors[0], colorNote: c.colorNote }), size: c.size ?? defaultSize(bySlug[s]) }
  }) : undefined,
}))

export function orderMessage(o) {
  const t = o.totals
  const L = [`السلام عليكم، عايزة أطلب من ${shop.name}`, `رقم الطلب: ${o.id}`, '', 'الطلب:']
  o.lines.forEach((l, i) => {
    L.push(`${i + 1}) ${l.type === 'bundle' ? 'باقة ' : ''}${l.name} × ${l.qty} = ${egp(l.total)}`)
    lineDetails(l).forEach((d) => L.push(`   - ${d}`))
  })
  L.push('')
  if (t.quantityDiscount) L.push(`خصم العدد ${t.tierPercent}%: -${egp(t.quantityDiscount)}`)
  if (t.couponDiscount) L.push(`كود ${t.couponCode}: -${egp(t.couponDiscount)}`)
  if (o.receive.fee) L.push(`التوصيل: ${egp(o.receive.fee)}`)
  L.push(`الإجمالي: ${egp(t.total + (o.receive.fee || 0))}${o.receive.mode === 'delivery' && o.receive.fee == null ? ' (من غير مصاريف التوصيل)' : ''}`)
  L.push('', `الاسم: ${o.customer.name}`, `الموبايل: ${o.customer.phone}`)
  if (o.receive.mode === 'pickup') {
    L.push(`الاستلام: من المحل، ${niceDate(o.receive.date)}، ${periodOf(o.receive.period)?.label ?? ''} (${periodOf(o.receive.period)?.hint ?? ''})`)
  } else {
    L.push(`التوصيل: ${zoneOf(o.receive.zone)?.label ?? ''}، ${o.receive.address}`, `اليوم المناسب: ${niceDate(o.receive.date)}، ${periodOf(o.receive.period)?.label ?? ''}`)
  }
  L.push(`الدفع: ${paymentOf(o.payment)?.label ?? ''}`)
  if (o.measures) L.push(`مقاساتي: صدر ${o.measures.chest}، وسط ${o.measures.waist}، أرداف ${o.measures.hip}، طول ${o.measures.height} سم`)
  if (o.notes) L.push(`ملاحظات: ${o.notes}`)
  L.push('', 'مستنية تأكيد التوفر والسعر والميعاد.')
  return L.join('\n')
}

const stamp = (iso, hm) => `${iso.replace(/-/g, '')}T${hm.replace(':', '')}00`
export function calendarFile(o) {
  const p = periodOf(o.receive.period)
  const title = o.receive.mode === 'pickup' ? `استلام طلب ${shop.name}` : `توصيل طلب ${shop.name}`
  const desc = `رقم الطلب ${o.id}. أكدي الميعاد مع المحل على ${shop.phone}`
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AK Sohag//Orders//AR', 'BEGIN:VEVENT', `UID:${o.id}@ak-sohag`,
    `DTSTAMP:${new Date(o.createdAt).toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART;TZID=Africa/Cairo:${stamp(o.receive.date, p.start)}`, `DTEND;TZID=Africa/Cairo:${stamp(o.receive.date, p.end)}`,
    `SUMMARY:${title}`, `DESCRIPTION:${desc}`, `LOCATION:${o.receive.mode === 'pickup' ? `${shop.name} ${shop.address || shop.city}` : 'البيت'}`,
    'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
}
export const googleCalendar = (o) => {
  const p = periodOf(o.receive.period)
  const q = new URLSearchParams({ action: 'TEMPLATE', text: `${o.receive.mode === 'pickup' ? 'استلام' : 'توصيل'} طلب ${shop.name}`, dates: `${stamp(o.receive.date, p.start)}/${stamp(o.receive.date, p.end)}`, ctz: 'Africa/Cairo', details: `رقم الطلب ${o.id}` })
  return `https://calendar.google.com/calendar/render?${q}`
}

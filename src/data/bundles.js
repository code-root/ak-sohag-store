import { bundleDiscounts } from '../config/settings.js'
import { bySlug } from './products.js'

const raw = [
  { id: 'going-out', name: 'طقم الخروج', items: ['gathered-dress', 'french-khimar'],
    line: 'الدريس الواسع والخمار الفرنسي، زي التنسيق اللي في صورة المحل.',
    who: 'ليكي لو عندك زيارة أو مشوار قريب وعايزة طقم كامل جاهز.' },
  { id: 'home-comfort', name: 'طقم البيت', items: ['pajama-mf2626', 'zip-galabeya'],
    line: 'بيجامة للنوم وجلابية سوستة لبقية اليوم.',
    who: 'ليكي لو بتجددي هدوم البيت أو بتجهزي شنطة سفر أو ولادة.' },
  { id: 'casual-day', name: 'طقم الكاجول', items: ['long-tunic', 'wide-pants', 'chiffon-tarha'],
    line: 'تونيك وبنطلون وطرحة، طقم جامعة أو شغل من فوق لتحت.',
    who: 'ليكي لو بتنزلي كل يوم ومش عايزة تفكري تلبسي إيه.' },
  { id: 'bride-bag', name: 'شنطة العروسة', items: ['pajama-mf2626', 'winter-pajama', 'zip-galabeya', 'prayer-isdal', 'gathered-dress'],
    line: 'بيجامتين وجلابية وإسدال ودريس، بداية جهاز البيت.',
    who: 'ليكي لو بتجهزي، أو بتجيبي هدية كبيرة لعروسة في العيلة.' },
]

export const bundles = raw
  .filter((b) => b.items.every((s) => bySlug[s]))
  .map((b) => {
    const full = b.items.reduce((s, i) => s + bySlug[i].price, 0)
    const percent = bundleDiscounts[b.id] ?? 0
    const price = Math.round(full * (1 - percent / 100))
    return { ...b, full, percent, price, save: full - price }
  })
export const bundleById = Object.fromEntries(bundles.map((b) => [b.id, b]))

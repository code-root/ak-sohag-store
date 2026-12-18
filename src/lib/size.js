/* جدول استرشادي عام بالسنتي، مش جدول المحل */
export const sizeTable = [
  { size: 'S', chest: 90, waist: 72, hip: 96 },
  { size: 'M', chest: 96, waist: 78, hip: 102 },
  { size: 'L', chest: 104, waist: 86, hip: 110 },
  { size: 'XL', chest: 112, waist: 94, hip: 118 },
  { size: '2XL', chest: 120, waist: 102, hip: 126 },
  { size: '3XL', chest: 130, waist: 112, hip: 136 },
]
export function recommendSize({ chest, waist, hip }) {
  const idx = (k, v) => { const i = sizeTable.findIndex((r) => v <= r[k]); return i < 0 ? sizeTable.length : i }
  const by = { chest: idx('chest', chest), waist: idx('waist', waist), hip: idx('hip', hip) }
  const top = Math.max(by.chest, by.waist, by.hip)
  const bottom = Math.max(by.hip, by.waist)
  const label = (i) => sizeTable[i]?.size ?? null
  return { dress: label(top), pants: label(bottom), spread: top - Math.min(by.chest, by.waist, by.hip), by }
}
export const dressLength = (height, heel = 0) => Math.round(height * 0.83 + heel - 2)

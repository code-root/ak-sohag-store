export const categories = [
  { id: 'dresses', name: 'دريسات', garment: 'gathered', color: 'camel', line: 'واسعة ومكشكشة، للخروج والشغل والزيارات.' },
  { id: 'khimars', name: 'خمارات وطرح', garment: 'khimar', color: 'wine', line: 'الخمار الفرنسي وحاجات الصلاة والطرح.' },
  { id: 'pajamas', name: 'بيجامات', garment: 'pajama', color: 'rose', line: 'أطقم بيت صيفي وشتوي.' },
  { id: 'galabeyas', name: 'جلاليب وعبايات', garment: 'zip', color: 'royal', line: 'من جلابية السوستة للعباية المفتوحة.' },
  { id: 'casual', name: 'كاجول خروج', garment: 'shirt', color: 'sky', line: 'تونيك وبنطلون وجيبة وكارديجان.' },
  { id: 'services', name: 'خدمات', garment: 'gift', color: 'yellow', line: 'تنسيق طقم، علبة هدية، وتقصير.' },
]
export const catName = (id) => categories.find((c) => c.id === id)?.name ?? ''

export const occasions = {
  outing: 'خروج وزيارات',
  work: 'شغل وجامعة',
  home: 'البيت',
  prayer: 'صلاة',
  gift: 'هدية',
}

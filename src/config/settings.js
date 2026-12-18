/* ======================================================================
   ملف إعدادات محل A.K
   كل حاجة بتتغير كتير موجودة هنا: الأسعار، التليفون، المواعيد، التوصيل،
   الدفع، الخصومات. غيّر الرقم أو الكلام اللي بين علامتين التنصيص واحفظ.
   أي سطر جنبه كلمة «مقترح» محتاج موافقة صاحب المحل قبل النشر.
   ====================================================================== */

/* 1) بيانات المحل والتواصل */
export const shop = {
  name: 'محل A.K',
  fullName: 'محل A.K للملابس الكاجول الحريمي',
  city: 'سوهاج',
  // العنوان التفصيلي مش مكتوب على الصفحة. اكتبه هنا، مثال: 'شارع كذا، جنب كذا'
  address: '',
  // لينك خرائط جوجل لو موجود
  mapUrl: '',
  phone: '01070648415',
  // رقم الواتساب بكود الدولة ومن غير علامة +
  whatsapp: '201070648415',
  facebook: 'https://www.facebook.com/share/1DGrAGhhtQ/',
  tiktok: 'https://vt.tiktok.com/ZSPv1tw7S/',
}

/* 2) المواعيد
   مش مكتوبة على الصفحة، فالموقع بيقول «اتأكدي من الميعاد على واتساب».
   لما تعرفها شيل null واكتبها كده (0 = الأحد ... 6 = السبت):
   export const hours = [
     { days: [6, 0, 1, 2, 3, 4], label: 'السبت للخميس', open: '11:00', close: '22:00' },
     { days: [5], label: 'الجمعة', open: '14:00', close: '22:00' },
   ]  */
export const hours = null

/* فترات يختار منها العميل وهو بيحدد ميعاد الاستلام (مقترح) */
export const visitPeriods = [
  { id: 'noon', label: 'بعد الضهر', hint: 'من 1 لـ 4', start: '13:00', end: '16:00' },
  { id: 'evening', label: 'المغرب', hint: 'من 5 لـ 7', start: '17:00', end: '19:00' },
  { id: 'night', label: 'بالليل', hint: 'من 8 لـ 10', start: '20:00', end: '22:00' },
]

/* 3) الأسعار بالجنيه
   كل الأسعار 1000 جنيه بشكل مؤقت. غيّر رقم أي قطعة لوحدها من هنا. */
export const prices = {
  // قطع حقيقية من صفحة المحل
  'gathered-dress': 1000, // على الصفحة 300ج (25/6/2026)
  'ruffle-black-dress': 1000, // على الصفحة 300ج (27/6/2026)
  'french-khimar': 1000, // على الصفحة 280ج (14/8/2026)
  'pajama-mf2626': 1000, // على الصفحة 220ج (24/7/2026)
  'zip-galabeya': 1000, // على الصفحة كانت في عرض 160ج (4/7/2026)
  // أصناف مقترحة
  'shirt-dress': 1000,
  'floral-dress': 1000,
  'prayer-isdal': 1000,
  'chiffon-tarha': 1000,
  'winter-pajama': 1000,
  'home-set': 1000,
  'open-abaya': 1000,
  'sofra-galabeya': 1000,
  'long-tunic': 1000,
  'wide-pants': 1000,
  'flared-skirt': 1000,
  'long-cardigan': 1000,
  'oversize-shirt': 1000,
  // خدمات مقترحة
  'outfit-styling': 1000,
  'gift-box': 1000,
  'hemming': 1000,
}

/* الأسعار اللي كانت مكتوبة على الصفحة.
   خلّي usePublishedPrices = true وهتظهر دي بدل الـ 1000 للقطع الخمسة. */
export const usePublishedPrices = false
export const publishedPrices = {
  'gathered-dress': 300,
  'ruffle-black-dress': 300,
  'french-khimar': 280,
  'pajama-mf2626': 220,
  'zip-galabeya': 160,
}

/* جملة بتظهر جنب الأسعار لحد ما تتأكد. لما الأسعار تبقى نهائية خليها false */
export const pricesAreTemporary = true

/* خلّيها false لو عايز تخفي الأصناف والخدمات المقترحة وتسيب قطع الصفحة بس.
   الباقات اللي فيها صنف مخفي بتختفي معاها. */
export const showSuggestedItems = true

/* 4) الخصومات (كلها مقترحة) */
export const discounts = {
  // خصم العدد على القطع اللي بره الباقات
  quantity: [
    { min: 3, percent: 5 },
    { min: 5, percent: 10 },
  ],
  // أكواد الخصم
  coupons: {
    AK5: { percent: 5, label: 'كود خصم الموقع' },
  },
}

/* خليها true بعد ما توافق على الخصومات، عشان كلمة «مقترحة» تختفي من صفحة العروض */
export const offersConfirmed = false

/* خصم كل باقة (مقترح) */
export const bundleDiscounts = {
  'going-out': 10,
  'home-comfort': 10,
  'casual-day': 12,
  'bride-bag': 15,
}

/* 5) الاستلام والتوصيل
   الصفحة مش كاتبة إن فيه توصيل. اكتب رقم مكان null لما تحدد المصاريف. */
export const delivery = {
  enabled: true, // مقترح
  zones: [
    { id: 'city', label: 'مدينة سوهاج', fee: null },
    { id: 'markaz', label: 'باقي مراكز سوهاج', fee: null },
    { id: 'other', label: 'محافظة تانية', fee: null },
  ],
}

/* 6) طرق الدفع (مقترحة، الصفحة مش كاتبة طرق دفع)
   fulfil: بتظهر مع أنهي طريقة استلام
   account: رقم أو عنوان التحويل. سيبه فاضي والموقع هيقول إنه بيتبعت على واتساب */
export const payments = [
  { id: 'cash-shop', label: 'كاش في المحل', fulfil: ['pickup'], enabled: true, account: '' },
  { id: 'cod', label: 'كاش عند الاستلام', fulfil: ['delivery'], enabled: true, account: '' },
  { id: 'wallet', label: 'محفظة موبايل', fulfil: ['pickup', 'delivery'], enabled: true, account: '' },
  { id: 'instapay', label: 'إنستاباي', fulfil: ['pickup', 'delivery'], enabled: true, account: '' },
]

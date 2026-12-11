/* THE HISOBCHI sayti: umumiy taqvim ma'lumotlari (kalkulyatorlar uchun).
   Ishlanmaydigan bayram kunlari — Mehnat kodeksi 207-modda; hayit sanalari har yili farmon bilan aniqlanadi.
   Mehnatga haq to'lashning eng kam miqdori (MHTEKM) — kuchga kirgan sanasi bo'yicha, yangisi tepada.
   Yangi yil farmoni chiqqanda faqat shu fayl yangilanadi. sayt.js dan va kalkulyatorlardan OLDIN ulanadi.
   Jonli ma'lumot: o'zgaruvchan raqamlar (Markaziy bank stavkasi, MHTEKM, o'rtacha ish haqi) api.thehisobchi.uz/malumot dan
   olinadi va kelganda 'th-malumot' hodisasi chiqadi; kalkulyatorlar qayta hisoblaydi. Ulanmasa shu fayldagi qiymatlar qoladi. */
window.TH_TAQVIM = {
  bayram: {
    '2026-01-01': 1, '2026-03-08': 1, '2026-03-20': 1, '2026-03-21': 1, '2026-05-09': 1, '2026-05-27': 1, '2026-09-01': 1, '2026-10-01': 1, '2026-12-08': 1,
    '2027-01-01': 1, '2027-03-08': 1, '2027-03-10': 1, '2027-03-21': 1, '2027-05-09': 1, '2027-05-17': 1, '2027-09-01': 1, '2027-10-01': 1, '2027-12-08': 1
  },
  // hayit sanasi farmon bilan aniqlanmagan (taxminiy) kunlar
  taxminiy: { '2027-03-10': 1, '2027-05-17': 1 },
  mhtekm: [['2026-09-01', 1360000], ['2025-08-01', 1271000]],
  // Ish vaqti kalendari: farmon bilan qo'shilgan dam olish kunlari (e5/e6), ish kuniga aylangan dam olish kunlari (w5/w6).
  // 2026 — PF-257 (24.12.2025), Bandlik vazirligi kalendari bilan to'liq mos. 2027 — dastlabki: faqat Mehnat kodeksi
  // 208-m. bo'yicha yakshanbaga tushgan bayramning dushanbaga ko'chishi; 2027-yil farmoni chiqqach shu yer yangilanadi.
  yil: {
    2026: { rasmiy: 1, e5: ['2026-01-02', '2026-03-09', '2026-03-23', '2026-05-11', '2026-05-28', '2026-05-29', '2026-08-31', '2026-12-31'],
      e6: ['2026-01-02', '2026-01-03', '2026-03-09', '2026-05-28', '2026-05-29', '2026-05-30', '2026-08-31', '2026-12-31'], w5: ['2026-12-12'], w6: [] },
    2027: { rasmiy: 0, e5: ['2027-03-22', '2027-05-10'], e6: ['2027-03-22', '2027-05-10'], w5: [], w6: [] }
  }
};
(function () {
  'use strict';
  var T = window.TH_TAQVIM;
  try {
    fetch('https://api.thehisobchi.uz/malumot').then(function (r) { return r.ok ? r.json() : null; }).then(function (m) {
      if (!m || !m.ok) return;
      if (m.mhtekm && m.mhtekm.length) { T.mhtekm.length = 0; m.mhtekm.forEach(function (x) { T.mhtekm.push(x); }); }
      window.TH_MALUMOT = m;
      document.dispatchEvent(new CustomEvent('th-malumot', { detail: m }));
    }).catch(function () {});
  } catch (e) {}
})();

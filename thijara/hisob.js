// THIjara — hisob-kitob yadrosi: to'lov jadvali (yaxlitlash bilan), to'lovlarni taqsimlash, qarz va avans.
// Barcha summalar butun "tiyin"da saqlanadi (suzuvchi nuqta xatolari bo'lmasligi uchun).
(function (root) {
  'use strict';
  var T = function (x) { return Math.round(Number(x || 0) * 100); };      // so'm -> tiyin
  var S = function (t) { return t / 100; };                              // tiyin -> so'm

  function oyQosh(sana, n, kun) {            // 'YYYY-MM-DD' + n oy; to'lov kuni oy oxiridan oshsa — oyning oxirgi kuni
    var a = sana.split('-').map(Number), y = a[0], m = a[1] - 1 + n; y += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
    var oxir = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), d = Math.min(kun || a[2], oxir);
    return y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
  }

  // p: { narx, boshlangich, ustamaFoiz | ustamaSumma, oylar, qadam (yaxlitlash, so'mda), qoldiq: 'oxirgi'|'birinchi', boshSana, tolovKuni }
  function jadval(p) {
    var narx = T(p.narx), bosh = T(p.boshlangich), qoldiq = narx - bosh;
    if (qoldiq < 0) throw new Error('Boshlang\'ich to\'lov narxdan katta');
    var ustama = p.ustamaSumma != null ? T(p.ustamaSumma) : Math.round(qoldiq * (Number(p.ustamaFoiz || 0)) / 100);
    var jami = qoldiq + ustama, n = Math.max(1, Math.floor(p.oylar || 1)), q = T(p.qadam || 0) || 1;
    var oddiy = Math.ceil(jami / n / q) * q, ogoh = [];
    // Yaxlitlash juda katta bo'lsa, oxirgi oy manfiy yoki 0 bo'lib qoladi — unda qadamni kichraytiramiz
    while (q > 1 && jami - oddiy * (n - 1) <= 0) { q = Math.max(1, Math.round(q / 10)); oddiy = Math.ceil(jami / n / q) * q; ogoh.push('Yaxlitlash qadami juda katta edi — ' + S(q) + ' so\'mga kichraytirildi'); }
    var oxirgi = jami - oddiy * (n - 1), qatorlar = [];
    for (var i = 0; i < n; i++) {
      var s = p.qoldiq === 'birinchi' ? (i === 0 ? oxirgi : oddiy) : (i === n - 1 ? oxirgi : oddiy);
      qatorlar.push({ n: i + 1, sana: p.boshSana ? oyQosh(p.boshSana, i + 1, p.tolovKuni) : null, summa: s });
    }
    if (oxirgi < oddiy / 2) ogoh.push('Qoldiq to\'lov oddiy oylikning yarmidan kam (' + S(oxirgi) + ')');
    return { narx: narx, boshlangich: bosh, qoldiq: qoldiq, ustama: ustama, jami: jami, oylik: oddiy, oxirgi: oxirgi, qatorlar: qatorlar, ogohlantirish: ogoh };
  }

  // Qo'lda tahrirlangan jadval: jami mosligini tekshiradi
  function tekshir(jad, jami) { var s = jad.reduce(function (a, r) { return a + r.summa; }, 0); return { mos: s === jami, farq: s - jami }; }

  // To'lovlarni eng eski to'lanmagan oyga taqsimlash. tolovlar: [{sana, summa}] (tiyin). bugun: 'YYYY-MM-DD'
  function taqsimla(qatorlar, tolovlar, bugun) {
    var Q = qatorlar.map(function (r) { return { n: r.n, sana: r.sana, summa: r.summa, tolandi: 0, holat: '', kechikish: 0, tolovlar: [] }; });
    var avans = 0, i = 0;
    tolovlar.slice().sort(function (a, b) { return a.sana < b.sana ? -1 : 1; }).forEach(function (t) {
      var qol = t.summa;
      while (qol > 0 && i < Q.length) { var kerak = Q[i].summa - Q[i].tolandi, ol = Math.min(kerak, qol); Q[i].tolandi += ol; Q[i].tolovlar.push({ sana: t.sana, summa: ol }); qol -= ol; if (Q[i].tolandi >= Q[i].summa) { Q[i].yopildi = t.sana; i++; } }
      avans += qol;
    });
    var qarz = 0, kunFarq = function (a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); };
    Q.forEach(function (r) {
      var q = r.summa - r.tolandi;
      if (q <= 0) { r.holat = 'tolangan'; r.kechikish = r.sana && r.yopildi ? Math.max(0, kunFarq(r.sana, r.yopildi)) : 0; }
      else if (r.sana && bugun && r.sana < bugun) { r.holat = r.tolandi ? 'qisman-kechikkan' : 'kechikkan'; r.kechikish = kunFarq(r.sana, bugun); qarz += q; }
      else r.holat = r.tolandi ? 'qisman' : 'kutilmoqda';
    });
    var keyingi = Q.filter(function (r) { return r.holat !== 'tolangan'; })[0] || null;
    return { qatorlar: Q, qarz: qarz, avans: avans, keyingi: keyingi, qolganJami: Q.reduce(function (a, r) { return a + r.summa - r.tolandi; }, 0) };
  }

  // Muddatidan oldin ortiqcha to'lov: qolgan summani qayta taqsimlash — 'muddat' (oylar kamayadi) yoki 'oylik' (oylik kamayadi)
  function qaytaTuz(qolganJami, oylik, qolganOylar, usul, qadam) {
    var q = T(qadam || 0) || 1;
    if (usul === 'muddat') { var n = Math.ceil(qolganJami / oylik); return { oylar: n, oylik: oylik, oxirgi: qolganJami - oylik * (n - 1) }; }
    var o = Math.ceil(qolganJami / qolganOylar / q) * q; return { oylar: qolganOylar, oylik: o, oxirgi: qolganJami - o * (qolganOylar - 1) };
  }

  var api = { T: T, S: S, oyQosh: oyQosh, jadval: jadval, tekshir: tekshir, taqsimla: taqsimla, qaytaTuz: qaytaTuz };
  if (typeof module !== 'undefined') module.exports = api; else root.Hisob = api;
})(this);

// THIjara — ma'lumot modeli: obyekt turlari, shartnoma hisoblari, hisobotlar. UI'dan mustaqil (sinovdan o'tkaziladi).
(function (root) {
  'use strict';
  var H = root.Hisob || (typeof require !== 'undefined' ? require('./hisob.js') : null);

  // Yo'nalishlar (bepul chegara va ko'rinish shular bo'yicha) va obyekt turlari
  // Yo'nalishlar — ma'lumot tuzilishi va hisob tartibi bir xil bo'lgan turlar guruhi (bepul chegara va ko'rinish shular bo'yicha).
  // Kalitlar (avto, turar, noturar, texnika) eski bazalar bilan mos qolishi uchun özgarmaydi.
  var YONALISH = { avto: 'Transport', turar: 'Turar joy', noturar: 'Noturar joy va yer', texnika: 'Texnika va buyumlar' };
  // Texpasport tartibida (Bratan, 2026-12-20): maydonlar hujjatdagidek — avvalgi kalitlar (davlatRaqam, marka, yil, rang, texpasport, vin, sugurta, texKorik) özgarmadi
  var TRANSPORT = [['davlatRaqam', 'Davlat raqami'], ['marka', 'Marka va model'], ['kuzovTuri', 'Turi (sedan, universal…)'], ['yil', 'Işlab çiqarilgan yili', 'num'], ['rang', 'Rangi'],
    ['vin', 'Kuzov (VIN) raqami'], ['dvigatel', 'Dvigatel raqami'], ['yoqilgi', 'Yoqilği turi'], ['hajm', 'Dvigatel hajmi, sm³', 'num'], ['quvvat', 'Quvvati, o.k.', 'num'],
    ['massa', 'Töla massasi, kg', 'num'], ['yuksizMassa', 'Yuksiz massasi, kg', 'num'], ['orinlar', 'Örinlar soni', 'num'],
    ['texpasport', 'Texpasport seriyasi va raqami'], ['tpSana', 'Texpasport berilgan sana', 'date'], ['tpOrgan', 'Bergan bölinma'], ['egaFio', 'Egasi (texpasport böyiça)'], ['egaManzil', 'Egasining manzili'],
    ['sugurta', 'Sug\'urta (OSAGO) amal qiliş muddati', 'date'], ['texKorik', 'Texnik körik muddati', 'date']];
  var JOY = [['manzil', 'Manzil'], ['kadastr', 'Kadastr raqami'], ['maydon', 'Maydoni, m²', 'num']];
  var BUYUM = [['model', 'Model yoki tavsif'], ['seriya', 'Seriya / inventar raqami'], ['soni', 'Soni (dona, komplekt)', 'num']];
  var TURLAR = {
    avto: { nom: 'Yengil avtomobil', yon: 'avto', m: TRANSPORT, karta: 'texpasport' },
    yuk: { nom: 'Yuk avtomobili, avtobus', yon: 'avto', m: TRANSPORT, karta: 'texpasport' },
    moto: { nom: 'Mototsikl, skuter, velosiped', yon: 'avto', m: [['davlatRaqam', 'Davlat raqami (bo\'lsa)'], ['marka', 'Marka va model'], ['rang', 'Rangi'], ['seriya', 'Rama / seriya raqami']] },
    maxsus: { nom: 'Maxsus texnika (ekskavator, kran, traktor)', yon: 'avto', m: TRANSPORT.concat([['motosoat', 'Motosoat körsatkiçi', 'num']]), karta: 'texpasport' },
    kvartira: { nom: 'Kvartira', yon: 'turar', m: JOY.concat([['xonalar', 'Xonalar soni', 'num'], ['qavat', 'Qavati']]) },
    uy: { nom: 'Hovli uy', yon: 'turar', m: JOY.concat([['xonalar', 'Xonalar soni', 'num']]) },
    xona: { nom: 'Xona yoki yotoqxonada joy', yon: 'turar', m: [['manzil', 'Manzil'], ['joy', 'Xona / öringiz raqami'], ['maydon', 'Maydoni, m²', 'num']] },
    dacha: { nom: 'Daça, dam oliş uyi', yon: 'turar', m: JOY },
    ofis: { nom: 'Ofis', yon: 'noturar', m: JOY },
    dokon: { nom: 'Dökon, savdo joyi, rasta', yon: 'noturar', m: JOY.concat([['maqsad', 'Faoliyat turi']]) },
    ombor: { nom: 'Ombor, işlab çiqariş binosi', yon: 'noturar', m: JOY },
    turargoh: { nom: 'Garaj, avtoturargoh joyi', yon: 'noturar', m: [['manzil', 'Manzil'], ['joy', 'Joy raqami'], ['kadastr', 'Kadastr raqami']] },
    yer: { nom: 'Yer uçastkasi', yon: 'noturar', m: JOY.concat([['maqsad', 'Yerdan foydalaniş maqsadi']]) },
    noturar: { nom: 'Boşqa noturar bino', yon: 'noturar', m: JOY.concat([['maqsad', 'Foydalaniş maqsadi']]) },
    telefon: { nom: 'Telefon, planşet', yon: 'texnika', m: [['model', 'Model'], ['imei', 'IMEI'], ['rang', 'Rangi']] },
    orgtexnika: { nom: 'Kompyuter va orgtexnika', yon: 'texnika', m: BUYUM },
    maishiy: { nom: 'Maişiy texnika', yon: 'texnika', m: BUYUM },
    asbob: { nom: 'Asbob-uskuna, generator', yon: 'texnika', m: BUYUM },
    tadbir: { nom: 'Tadbir jihozlari (stol, stul, çodir, ovoz)', yon: 'texnika', m: BUYUM },
    kiyim: { nom: 'Kiyim, libos', yon: 'texnika', m: [['model', 'Tavsif'], ['olcham', 'Ölçami'], ['rang', 'Rangi'], ['soni', 'Soni', 'num']] },
    sport: { nom: 'Sport va bolalar buyumlari', yon: 'texnika', m: BUYUM },
    boshqa: { nom: 'Boşqa buyum', yon: 'texnika', m: BUYUM }
  };
  var DAVR = { oy: 'oy', hafta: 'hafta', kun: 'kun' };
  function yon(o) { return (TURLAR[o.tur] || TURLAR.boshqa).yon; }
  function obyektNomi(o) { if (!o) return 'öçirilgan obyekt'; var f = o.f || {}; return o.nom || f.davlatRaqam || f.manzil || f.model || (TURLAR[o.tur] || {}).nom || 'Obyekt'; }

  function id() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function bugun() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function kunQosh(s, n) { var d = new Date(Date.parse(s) + n * 864e5); return d.toISOString().slice(0, 10); }

  // Shartnoma jadvalini parametrlardan qurish. ijara: oylik × oylar; vikup: narx − boşlang'ich + ustama, yaxlitlash bilan
  function jadvalQur(sh) {
    if (sh.tur === 'vikup') { var vj = H.jadval({ narx: sh.narx, boshlangich: sh.boshlangich, ustamaFoiz: sh.ustamaTuri === 'summa' ? null : sh.ustamaFoiz, ustamaSumma: sh.ustamaTuri === 'summa' ? sh.ustamaSumma : null, oylar: sh.oylar, qadam: sh.qadam, qoldiq: sh.qoldiq || 'oxirgi', boshSana: sh.boshSana, tolovKuni: sh.tolovKuni }); vj.tugash = vj.qatorlar.length ? vj.qatorlar[vj.qatorlar.length - 1].sana : null; return vj; }
    // Oddiy ijara: davr — oy, hafta yoki kun; narx bir davr uchun. Kunlik va haftalik ijarada tölov odatda bir martada oldindan olinadi.
    var oy = H.T(sh.oylik), n = Math.max(1, sh.oylar | 0), q = [], davr = sh.davr || 'oy';
    var tugash = davr === 'oy' ? H.oyQosh(sh.boshSana, n, Number(sh.boshSana.slice(8))) : kunQosh(sh.boshSana, n * (davr === 'hafta' ? 7 : 1));
    if (davr !== 'oy' && sh.birMarta !== false) q.push({ n: 1, sana: sh.boshSana, summa: oy * n });
    else for (var i = 0; i < n; i++) q.push({ n: i + 1, sana: davr === 'oy' ? H.oyQosh(sh.boshSana, sh.oldindan ? i : i + 1, sh.tolovKuni) : kunQosh(sh.boshSana, (sh.oldindan ? i : i + 1) * (davr === 'hafta' ? 7 : 1)), summa: oy });
    return { jami: oy * n, oylik: oy, oxirgi: q[q.length - 1].summa, qatorlar: q, tugash: tugash, ogohlantirish: [] };
  }
  function tolovT(sh) { return (sh.tolovlar || []).map(function (t) { return { sana: t.sana, summa: t.summa }; }); }
  function holat(sh, kun) { return H.taqsimla(sh.jadval || [], tolovT(sh), kun || bugun()); }
  function garovQoldiq(sh) { var g = sh.garov || {}; return (g.summa || 0) - (g.ushlandi || []).reduce(function (a, x) { return a + x.summa; }, 0) - (g.qaytarildi || []).reduce(function (a, x) { return a + x.summa; }, 0); }

  // Bosh sahifa: kim qancha berishi kerak, kim qancha bergan, muddatlar
  function xulosa(b, kun) {
    kun = kun || bugun();
    var hafta = kunQosh(kun, 7), oy = kunQosh(kun, 30), R = { kirimKech: [], kirimBugun: [], chiqim: [], muddatlar: [], tugash: [], kirimQarz: 0, chiqimQarz: 0, buOyKutilgan: 0, buOyTushgan: 0 }, ym = kun.slice(0, 7);
    b.shartnomalar.forEach(function (sh) {
      if (sh.holat !== 'faol') return;
      var h = holat(sh, kun), ob = b.obyektlar.filter(function (o) { return o.id === sh.obyektId; })[0], tomon = b.shaxslar.filter(function (s) { return s.id === sh.tomon; })[0];
      var qator = { sh: sh, ob: ob, tomon: tomon, h: h };
      (sh.jadval || []).forEach(function (r) { if (r.sana && r.sana.slice(0, 7) === ym && sh.yonalish === 'berdim') R.buOyKutilgan += r.summa; });
      (sh.tolovlar || []).forEach(function (t) { if (t.sana.slice(0, 7) === ym && sh.yonalish === 'berdim') R.buOyTushgan += t.summa; });
      if (sh.yonalish === 'berdim') {
        if (h.qarz > 0) { R.kirimKech.push(qator); R.kirimQarz += h.qarz; }
        else if (h.keyingi && h.keyingi.sana && h.keyingi.sana <= hafta) R.kirimBugun.push(qator);
      } else {
        if (h.qarz > 0 || (h.keyingi && h.keyingi.sana && h.keyingi.sana <= hafta)) { R.chiqim.push(qator); R.chiqimQarz += h.qarz; }
      }
      var oxir = (sh.jadval || []).slice(-1)[0]; if (sh.tugashSana || oxir) { var ts = sh.tugashSana || oxir.sana; if (ts && ts <= oy) R.tugash.push({ sh: sh, ob: ob, tomon: tomon, sana: ts }); }
    });
    b.obyektlar.forEach(function (o) {
      var f = o.f || {};
      [['sugurta', 'Sug\'urta'], ['texKorik', 'Texnik körik']].forEach(function (k) { if (f[k[0]] && f[k[0]] <= oy) R.muddatlar.push({ ob: o, nom: k[1], sana: f[k[0]], otgan: f[k[0]] < kun }); });
    });
    R.kirimKech.sort(function (a, b) { return b.h.qarz - a.h.qarz; });
    R.muddatlar.sort(function (a, b) { return a.sana < b.sana ? -1 : 1; });
    return R;
  }

  // Boşqaruvchi hisoboti: boşqa egalarning obyektlari bo'yiça — yig'ilgan, komissiya, xarajat, egaga ötkazilgan, qoldiq
  function egaHisobot(b, egaId, dan, gacha) {
    var obs = b.obyektlar.filter(function (o) { return o.egasi === egaId; }), ids = obs.map(function (o) { return o.id; });
    var tushum = 0, komissiya = 0, xarajat = 0, otk = 0, satr = [];
    var ichida = function (s) { return (!dan || s >= dan) && (!gacha || s <= gacha); };
    b.shartnomalar.forEach(function (sh) {
      if (sh.yonalish !== 'berdim' || ids.indexOf(sh.obyektId) < 0) return;
      var ob = obs.filter(function (o) { return o.id === sh.obyektId; })[0], kf = Number(ob.komissiya || 0);
      (sh.tolovlar || []).forEach(function (t) { if (!ichida(t.sana)) return; var k = Math.round(t.summa * kf / 100); tushum += t.summa; komissiya += k; satr.push({ sana: t.sana, ob: ob, sh: sh, summa: t.summa, komissiya: k }); });
    });
    b.xarajatlar.forEach(function (x) { if (ids.indexOf(x.obyektId) >= 0 && x.egaHisobidan && ichida(x.sana)) xarajat += x.summa; });
    (b.otkazmalar || []).forEach(function (x) { if (x.shaxsId === egaId && ichida(x.sana)) otk += x.summa; });
    return { obyektlar: obs, tushum: tushum, komissiya: komissiya, xarajat: xarajat, otkazildi: otk, qoldiq: tushum - komissiya - xarajat - otk, satr: satr };
  }

  // Subijara foydasi: men olgan obyekt (oldim) va uning bölaklarini (berdim) solishtirish — oylik bo'yiça
  function subijara(b) {
    var natija = [];
    b.obyektlar.forEach(function (ota) {
      var bolalar = b.obyektlar.filter(function (o) { return o.ota === ota.id; }); if (!bolalar.length) return;
      var faol = function (sh) { return sh.holat === 'faol'; };
      var chiqim = b.shartnomalar.filter(function (sh) { return faol(sh) && sh.obyektId === ota.id && sh.yonalish === 'oldim'; }).reduce(function (a, sh) { return a + (sh.tur === 'ijara' ? H.T(sh.oylik) : 0); }, 0);
      var kirim = 0, bosh = 0, band = 0;
      bolalar.forEach(function (o) {
        var s = b.shartnomalar.filter(function (sh) { return faol(sh) && sh.obyektId === o.id && sh.yonalish === 'berdim'; });
        if (s.length) { band++; s.forEach(function (sh) { kirim += sh.tur === 'ijara' ? H.T(sh.oylik) : 0; }); } else bosh++;
      });
      natija.push({ ota: ota, bolalar: bolalar.length, band: band, bosh: bosh, chiqim: chiqim, kirim: kirim, foyda: kirim - chiqim });
    });
    return natija;
  }

  // Obyekt bo'yiça daromad, xarajat, foyda (vikupda — qoplanish)
  function obyektFoyda(b, obId) {
    var kirim = 0, chiqim = 0, xar = 0;
    b.shartnomalar.forEach(function (sh) { if (sh.obyektId !== obId) return; (sh.tolovlar || []).forEach(function (t) { if (sh.yonalish === 'berdim') kirim += t.summa; else chiqim += t.summa; }); if (sh.tur === 'vikup' && sh.yonalish === 'berdim') kirim += H.T(sh.boshlangich || 0); });
    b.xarajatlar.forEach(function (x) { if (x.obyektId === obId) xar += x.summa; });
    (b.hisoblar || []).forEach(function (h) { if (h.obyektId === obId && h.tolandi && h.zimma === 'men') xar += h.summa; });   // men tölagan kommunal/jarima — xarajat
    return { kirim: kirim, chiqim: chiqim, xarajat: xar, foyda: kirim - chiqim - xar };
  }

  var api = { YONALISH: YONALISH, TURLAR: TURLAR, DAVR: DAVR, yon: yon, obyektNomi: obyektNomi, id: id, bugun: bugun, kunQosh: kunQosh, jadvalQur: jadvalQur, holat: holat, garovQoldiq: garovQoldiq, xulosa: xulosa, egaHisobot: egaHisobot, subijara: subijara, obyektFoyda: obyektFoyda };
  if (typeof module !== 'undefined') module.exports = api; else root.Model = api;
})(this);

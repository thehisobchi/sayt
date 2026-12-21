/* THE HISOBCHI sayti: ish vaqti kalendari (ish-vaqti-kalendari.html).
   Har oy uchun ish kunlari va soat normasi: besh kunlik 40 soat (kuniga 8), olti kunlik 40 soat (dushanba–juma 7, shanba 5),
   olti kunlik 36 soat (kuniga 6). Bayram oldidagi ish kuni 1 soatga qisqaradi. Bayram va farmondagi qo'shimcha dam olish kunlari
   taqvim.js dagi TH_TAQVIM dan olinadi (2026 — Bandlik vazirligi kalendari bilan to'liq mos tekshirilgan).
   Hammasi brauzerda hisoblanadi. taqvim.js dan keyin, sayt.js dan OLDIN ulanadi. */
(function () {
  'use strict';
  var K = document.getElementById('ishvaqt'); if (!K) return;
  var TQ = window.TH_TAQVIM; if (!TQ || !TQ.yil) return;
  var BAY = TQ.bayram, TAX = TQ.taxminiy || {};
  var OY = [['Yanvar', 'Январь'], ['Fevral', 'Февраль'], ['Mart', 'Март'], ['Aprel', 'Апрель'], ['May', 'Май'], ['Iyun', 'Июнь'], ['Iyul', 'Июль'], ['Avgust', 'Август'], ['Sentabr', 'Сентябрь'], ['Oktabr', 'Октябрь'], ['Noyabr', 'Ноябрь'], ['Dekabr', 'Декабрь']];
  var HAF = [['Du', 'Пн'], ['Se', 'Вт'], ['Ço', 'Ср'], ['Pa', 'Чт'], ['Ju', 'Пт'], ['Şa', 'Сб'], ['Ya', 'Вс']];
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function som(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function son(s) { return Number(String(s).replace(/[^\d]/g, '')) || 0; }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function toplam(a) { var o = {}; (a || []).forEach(function (x) { o[x] = 1; }); return o; }

  var yillar = Object.keys(TQ.yil).map(Number).sort();
  var bugun = new Date(), yil0 = bugun.getFullYear() + (bugun.getMonth() === 11 ? 1 : 0);
  var holat = { yil: yillar.indexOf(yil0) >= 0 ? yil0 : yillar[yillar.length - 1], rej: '5' };

  // bir kun holati: {ish, soat, tur: 'ish'|'dam'|'bayram'|'qosh', qisqa}
  function kun(d, rej, Y) {
    var s = iso(d), wd = (d.getDay() + 6) % 7, keyin = iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1));
    var besh = rej === '5', e = besh ? Y.e5 : Y.e6, w = besh ? Y.w5 : Y.w6;
    var dam = besh ? wd >= 5 : wd === 6;
    if (BAY[s]) return { ish: 0, soat: 0, tur: 'bayram' };
    if (e[s]) return { ish: 0, soat: 0, tur: 'qosh' };
    if (dam && !w[s]) return { ish: 0, soat: 0, tur: 'dam' };
    var h = rej === '5' ? 8 : rej === '6' ? (wd === 5 ? 5 : 7) : 6, q = !!BAY[keyin];
    return { ish: 1, soat: h - (q ? 1 : 0), tur: 'ish', qisqa: q };
  }
  function yilHisob() {
    var Yx = TQ.yil[holat.yil], Y = { e5: toplam(Yx.e5), e6: toplam(Yx.e6), w5: toplam(Yx.w5), w6: toplam(Yx.w6) }, r = [];
    for (var m = 0; m < 12; m++) {
      var o = { kunlar: [], ish: 0, soat: 0, dam: 0, bay: 0 };
      for (var d = new Date(holat.yil, m, 1); d.getMonth() === m; d = new Date(d.getFullYear(), m, d.getDate() + 1)) {
        var k = kun(d, holat.rej, Y); k.d = d; o.kunlar.push(k); o.ish += k.ish; o.soat += k.soat; if (!k.ish) o.dam++; if (k.tur === 'bayram') o.bay++;
      }
      r.push(o);
    }
    return r;
  }

  function seg(nomUz, nomRu, vars, kalit) {
    var g = el('div', 'kl-g'); g.appendChild(el('span', 'kl-gs', nomUz, nomRu));
    var s = el('div', 'kl-seg'); s.setAttribute('role', 'radiogroup');
    vars.forEach(function (v) {
      var b = el('button', '', v[1], v[2]); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', holat[kalit] === v[0] ? 'true' : 'false');
      b.addEventListener('click', function () { holat[kalit] = v[0]; var bb = s.querySelectorAll('button'); for (var i = 0; i < bb.length; i++) bb[i].setAttribute('aria-checked', bb[i] === b ? 'true' : 'false'); chiz(); });
      s.appendChild(b);
    });
    g.appendChild(s); return g;
  }
  var tan = el('div', 'kl-tanlov');
  tan.appendChild(seg('Yil', 'Год', yillar.map(function (y) { return [y, String(y), String(y)]; }), 'yil'));
  tan.appendChild(seg('Iş haftasi', 'Рабочая неделя', [['5', '5 kunlik, 40 soat', '5 дней, 40 ч'], ['6', '6 kunlik, 40 soat', '6 дней, 40 ч'], ['36', '6 kunlik, 36 soat', '6 дней, 36 ч']], 'rej'));
  K.appendChild(tan);

  var lO = el('label', 'ox-may iv-oylik'); lO.appendChild(el('span', 'kl-gs', 'Oylik maoş (ixtiyoriy) — soatlik stavka uçun', 'Оклад (необязательно) — для часовой ставки'));
  var iO = document.createElement('input'); iO.type = 'text'; iO.inputMode = 'numeric'; iO.autocomplete = 'off'; iO.className = 'ox-kirit'; iO.placeholder = '6 000 000';
  var wO = el('div', 'ox-iw'); wO.appendChild(iO); wO.appendChild(el('span', 'ox-som', 'söm', 'сум')); lO.appendChild(wO); K.appendChild(lO);
  iO.addEventListener('input', function () { var v = son(iO.value); iO.value = v ? som(v) : ''; chiz(); });

  var ogoh = el('p', 'iv-ogoh'); K.appendChild(ogoh);
  var jami = el('div', 'iv-jami'); K.appendChild(jami);
  var tor = el('div', 'iv-tor'); K.appendChild(tor);
  var bel = el('div', 'iv-bel');
  [['bayram', 'Bayram', 'Праздник'], ['qosh', 'Qöşimça dam oliş', 'Доп. выходной'], ['dam', 'Dam oliş', 'Выходной'], ['qisqa', 'Qisqartirilgan kun', 'Сокращённый день']].forEach(function (x) {
    var s = el('span', ''); s.appendChild(el('i', 'iv-k iv-' + x[0])); s.appendChild(el('span', '', x[1], x[2])); bel.appendChild(s);
  });
  K.appendChild(bel);

  function chiz() {
    var r = yilHisob(), oylik = son(iO.value), Yx = TQ.yil[holat.yil];
    var bor = Object.keys(TAX).some(function (s) { return s.slice(0, 4) === String(holat.yil); });
    ogoh.textContent = '';
    if (!Yx.rasmiy) {
      var u = holat.yil + '-yil uçun dastlabki hisob: farmon bilan qöşimça dam oliş kunlari hali e’lon qilinmagan' + (bor ? ', hayit sanalari taxminiy' : '') + '. Farmon çiqişi bilan yangilanadi.';
      var ru = 'Предварительный расчёт на ' + holat.yil + ' год: указ о дополнительных выходных ещё не опубликован' + (bor ? ', даты хайитов ориентировочные' : '') + '. Обновим сразу после указа.';
      ogoh.setAttribute('data-uz', u); ogoh.setAttribute('data-ru', ru); ogoh.textContent = til() === 'ru' ? ru : u; ogoh.style.display = '';
    } else ogoh.style.display = 'none';
    var ji = 0, js = 0; r.forEach(function (o) { ji += o.ish; js += o.soat; });
    jami.textContent = '';
    function j(uz, ru, q) { var d = el('div', 'iv-j'); d.appendChild(el('b', '', q, null)); d.appendChild(el('span', '', uz, ru)); jami.appendChild(d); }
    j(holat.yil + '-yilda iş kunlari', 'Рабочих дней в ' + holat.yil + ' году', String(ji));
    j('Soat normasi', 'Норма часов', som(js));
    j('Dam oliş va bayram kunlari', 'Выходных и праздников', String(365 + (holat.yil % 4 === 0 ? 1 : 0) - ji));
    tor.textContent = '';
    r.forEach(function (o, m) {
      var k = el('section', 'iv-oy' + (holat.yil === bugun.getFullYear() && m === bugun.getMonth() ? ' iv-joriy' : ''));
      var bosh = el('header', 'iv-ob'); bosh.appendChild(el('h3', '', OY[m][0], OY[m][1]));
      var raq = el('p', 'iv-raq'); raq.appendChild(el('b', '', String(o.ish), null)); raq.appendChild(el('span', '', ' iş kuni · ', ' раб. дн. · '));
      raq.appendChild(el('b', '', String(o.soat), null)); raq.appendChild(el('span', '', ' soat', ' ч'));
      bosh.appendChild(raq); k.appendChild(bosh);
      var g = el('div', 'iv-g');
      HAF.forEach(function (h, i) { g.appendChild(el('span', 'iv-h' + (i >= 5 ? ' iv-hd' : ''), h[0], h[1])); });
      var bir = (o.kunlar[0].d.getDay() + 6) % 7;
      for (var b = 0; b < bir; b++) g.appendChild(el('span', 'iv-b'));
      o.kunlar.forEach(function (x) {
        var c = el('span', 'iv-c iv-' + (x.tur === 'ish' ? (x.qisqa ? 'qisqa' : 'ish') : x.tur), String(x.d.getDate()), null);
        if (TAX[iso(x.d)]) c.className += ' iv-tax';
        g.appendChild(c);
      });
      k.appendChild(g);
      if (oylik && o.soat) k.appendChild(el('p', 'iv-st', 'Soatlik stavka: ' + som(oylik / o.soat) + ' söm', 'Часовая ставка: ' + som(oylik / o.soat) + ' сум'));
      tor.appendChild(k);
    });
  }
  chiz();

  var past = el('div', 'kl-past');
  var b1 = el('div', 'kl-taklif');
  b1.appendChild(el('h3', '', 'Soliq kalendari', 'Налоговый календарь'));
  b1.appendChild(el('p', '', 'Hisobot va tölov muddatlari — dam oliş kunlariga surilgan holda, Telegram orqali eslatma bilan.', 'Сроки отчётов и платежей с переносом на рабочие дни и напоминанием в Telegram.'));
  var a1 = el('a', 'tugma asosiy', 'Muddatlarni köriş', 'Смотреть сроки'); a1.href = 'kalendar.html'; b1.appendChild(a1);
  var b2 = el('div', 'kl-taklif kl-oq');
  b2.appendChild(el('h3', '', 'Ta’til puli', 'Отпускные'));
  b2.appendChild(el('p', '', 'Ta’til puli, işga çiqiş kuni va kompensatsiya.', 'Отпускные, дата выхода и компенсация.'));
  var a2 = el('a', 'tugma', 'Hisoblaş', 'Рассчитать'); a2.href = 'tatil-kalkulyator.html'; b2.appendChild(a2);
  past.appendChild(b1); past.appendChild(b2); K.appendChild(past);
  K.appendChild(el('p', 'kl-izoh', 'Hisob Mehnat kodeksining 207–208-moddalari va Prezident farmonidagi qöşimça dam oliş kunlari böyiça. Olti kunlik 40 soatlik haftada duşanba–juma 7 soat, şanba 5 soat; bayram oldidagi iş kuni 1 soatga qisqaradi. 2026-yil raqamlari Bandlik vazirligi tasdiqlagan kalendar bilan bir xil.', 'Расчёт по статьям 207–208 Трудового кодекса и указу Президента о дополнительных выходных. При шестидневке 40 часов: пн–пт по 7 часов, суббота 5 часов; предпраздничный день короче на 1 час. Данные за 2026 год совпадают с календарём, утверждённым Минзанятости.'));
})();

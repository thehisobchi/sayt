/* THE HISOBCHI sayti: mol-mulk va yer solig'i kalkulyatori (mol-mulk-kalkulyator.html), 2026-12-31.
   Manba: Soliq kodeksi — 2027-yil stavkalari 29.12.2026 dagi O'RQ-1216-son, 2026-yil stavkalari 25.12.2025 dagi O'RQ-1108-son Qonun bo'yicha.
   Yil tanlanadi: 2027 boshida 2026-yil hisobotlari ham topshiriladi. Har qiymat juft: [2027, 2026].
   412-modda (1 kv.m eng kam qiymat), 415 (1,5%), 422 (jismoniy shaxs uy-joyi), 429 (yuridik shaxs yeri, 1 ga), 437 (jismoniy shaxs yeri, 1 kv.m).
   Qishloq xo'jaligi yerlari — me'yoriy qiymatning 0,95%. Hududiy kengashlar 0,5–1,2 koeffitsiyent qo'llashi mumkin. */
(function () {
  'use strict';
  var K = document.getElementById('mulk'); if (!K) return;
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function som(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function son(s) { var v = String(s).replace(/\s/g, '').replace(',', '.').replace(/[^\d.]/g, ''); return Number(v) || 0; }
  function kasr(n, k) { var p = (Math.round(n * Math.pow(10, k)) / Math.pow(10, k)).toString().split('.'); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (p[1] ? ',' + p[1] : ''); }

  // Hududlar: [kalit, uz, ru, yuridik shaxs yer (mln so'm / 1 ga) [2027, 2026], jismoniy shaxs yer (so'm / 1 kv.m) [2027, 2026]]
  var HUDUD = [
    ['t1', 'Toşkent şahri — 1-hudud', 'г. Ташкент — зона 1', [338.1, 319], [1967, 1856]],
    ['t2', 'Toşkent şahri — 2-hudud', 'г. Ташкент — зона 2', [269.4, 254.2], [1668, 1574]],
    ['t3', 'Toşkent şahri — 3-hudud', 'г. Ташкент — зона 3', [208.4, 196.6], [1367, 1290]],
    ['t4', 'Toşkent şahri — 4-hudud', 'г. Ташкент — зона 4', [138.4, 130.6], [1075, 1014]],
    ['t5', 'Toşkent şahri — 5-hudud', 'г. Ташкент — зона 5', [69.8, 65.9], [768, 725]],
    ['qq', 'Qoraqalpoğiston Respublikasi', 'Республика Каракалпакстан', [43.6, 41.2], [400, 377]],
    ['an', 'Andijon viloyati', 'Андижанская область', [54.9, 51.8], [491, 463]],
    ['bu', 'Buxoro viloyati', 'Бухарская область', [44.9, 42.4], [400, 377]],
    ['ji', 'Jizzax viloyati', 'Джизакская область', [44.9, 42.4], [400, 377]],
    ['qa', 'Qaşqadaryo viloyati', 'Кашкадарьинская область', [44.9, 42.4], [400, 377]],
    ['na', 'Navoiy viloyati', 'Навоийская область', [44.9, 42.4], [400, 377]],
    ['nm', 'Namangan viloyati', 'Наманганская область', [54.9, 51.8], [491, 463]],
    ['sa', 'Samarqand viloyati', 'Самаркандская область', [54.9, 51.8], [491, 463]],
    ['su', 'Surxondaryo viloyati', 'Сурхандарьинская область', [39.9, 37.7], [374, 353]],
    ['si', 'Sirdaryo viloyati', 'Сырдарьинская область', [33.7, 31.8], [315, 297]],
    ['tv', 'Toşkent viloyati', 'Ташкентская область', [46.1, 43.5], [415, 392]],
    ['fa', 'Farğona viloyati', 'Ферганская область', [46.1, 43.5], [415, 392]],
    ['xo', 'Xorazm viloyati', 'Хорезмская область', [44.9, 42.4], [400, 377]]
  ];
  var MIN_KV = { tosh: [3740000, 3530000], markaz: [2490000, 2350000], boshqa: [1475000, 1390000] };   // yuridik shaxs mol-mulki: 1 kv.m uchun eng kam qiymat

  var UY = [[0.38, 0.5, 0.68], [0.36, 0.48, 0.64]];   // jismoniy shaxs uy-joyi, foizda: 200 kv.m gacha, 200–500 (boshqa punktda 200 dan ortiq), 500 dan ortiq
  var holat = { yil: 0, kim: 'k', tur: 'm', joy: 'tosh', jjoy: 'shahar', obyekt: 'uy', yer: 'qx0', hudud: 't1' };

  function seg(nomUz, nomRu, vars, kalit, keyin) {
    var g = el('div', 'kl-g'); g.appendChild(el('span', 'kl-gs', nomUz, nomRu));
    var s = el('div', 'kl-seg'); s.setAttribute('role', 'radiogroup');
    vars.forEach(function (v) {
      var b = el('button', '', v[1], v[2]); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', holat[kalit] === v[0] ? 'true' : 'false');
      b.addEventListener('click', function () { holat[kalit] = v[0]; var bb = s.querySelectorAll('button'); for (var i = 0; i < bb.length; i++) bb[i].setAttribute('aria-checked', bb[i] === b ? 'true' : 'false'); if (keyin) keyin(); else hisobla(); });
      s.appendChild(b);
    });
    g.appendChild(s); return g;
  }
  function maydon(nomUz, nomRu, birlikUz, birlikRu, ph, izUz, izRu) {
    var inp = document.createElement('input'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.autocomplete = 'off'; inp.className = 'ox-kirit'; inp.placeholder = ph;
    var l = el('label', 'ox-may'); l.appendChild(el('span', 'kl-gs', nomUz, nomRu));
    var w = el('div', 'ox-iw'); w.appendChild(inp); w.appendChild(el('span', 'ox-som', birlikUz, birlikRu)); l.appendChild(w);
    if (izUz) l.appendChild(el('small', 'kl-maslahat', izUz, izRu));
    inp.addEventListener('input', function () {
      var x = inp.value.replace(/[^\d,]/g, ''), p = x.split(','), b = p[0].replace(/^0+(?=\d)/, '');
      inp.value = (b ? b.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : '') + (p.length > 1 ? ',' + p[1].slice(0, 2) : '');
      hisobla();
    });
    l.inp = inp; return l;
  }
  function hududTanlov() {
    var l = el('label', 'ox-may'); l.appendChild(el('span', 'kl-gs', 'Hudud', 'Регион'));
    var s = document.createElement('select'); s.className = 'ox-kirit mk-sel';
    HUDUD.forEach(function (h) { var o = document.createElement('option'); o.value = h[0]; o.textContent = til() === 'ru' ? h[2] : h[1]; o.setAttribute('data-uz', h[1]); o.setAttribute('data-ru', h[2]); if (h[0] === holat.hudud) o.selected = true; s.appendChild(o); });
    s.addEventListener('change', function () { holat.hudud = s.value; hisobla(); });
    l.appendChild(s);
    l.appendChild(el('small', 'kl-maslahat', 'Toşkentdagi hudud raqami yer uçastkasining kadastr hujjatida yoki soliq xabarnomasida körsatiladi.', 'Номер зоны в Ташкенте указан в кадастровых документах участка или в налоговом уведомлении.'));
    return l;
  }

  // ---- shakl
  var tan = el('div', 'kl-tanlov'); K.appendChild(tan);
  var f = el('div', 'px-forma'); K.appendChild(f);
  var nat = el('div', 'ox-nat'); K.appendChild(nat);

  var fMaydonKv = maydon('Bino maydoni', 'Площадь здания', 'kv.m', 'кв.м', '250', 'Kadastr hujjatidagi umumiy maydon.', 'Общая площадь по кадастровому документу.');
  var fQoldiq = maydon("Ortaça yillik qoldiq qiymati", 'Среднегодовая остаточная стоимость', 'söm', 'сум', '900 000 000', 'Buxgalteriya balansidagi bino va inşootlar qiymati. Bilmasangiz, böş qoldiring — eng kam baza bilan hisoblanadi.', 'Стоимость зданий и сооружений по балансу. Если не знаете, оставьте пустым — расчёт по минимальной базе.');
  var fYerKv = maydon('Yer maydoni', 'Площадь участка', 'kv.m', 'кв.м', '1 200', '1 sotix = 100 kv.m, 1 gektar = 10 000 kv.m.', '1 сотка = 100 кв.м, 1 гектар = 10 000 кв.м.');
  var fMeyoriy = maydon("Yerning me'yoriy qiymati", 'Нормативная стоимость земли', 'söm', 'сум', '150 000 000', "Qişloq xöjaligi yerining me'yoriy qiymati kadastr hujjatida körsatiladi.", 'Нормативная стоимость сельхозземли указана в кадастровых документах.');
  var fJMaydon = maydon('Uy yoki bino maydoni', 'Площадь дома или помещения', 'kv.m', 'кв.м', '120');
  var fKadastr = maydon('Kadastr qiymati', 'Кадастровая стоимость', 'söm', 'сум', '600 000 000', 'Soliq xabarnomasida yoki kadastr guvohnomasida körsatiladi.', 'Указана в налоговом уведомлении или кадастровом паспорте.');
  var fHudud = hududTanlov();

  var IZOH = [["2027-yil stavkalari (Soliq kodeksi, 29.12.2026 dagi ÖRQ-1216-son Qonun bilan kiritilgan özgarişlar). Hududiy kengaşlar yer soliği stavkasiga 0,5 dan 1,2 gaça koeffitsiyent qöllaşi mumkin, imtiyozlar hisobga olinmagan — natija taxminiy.", 'Ставки 2027 года (Налоговый кодекс с изменениями Закона № ЗРУ-1216 от 29.12.2026). Областные кенгаши могут применять к ставкам земельного налога коэффициент от 0,5 до 1,2; льготы не учтены — результат ориентировочный.'],
    ["2026-yil stavkalari (Soliq kodeksi, 25.12.2025 dagi ÖRQ-1108-son Qonun bilan kiritilgan özgarişlar). Hududiy kengaşlar yer soliği stavkasiga 0,5 dan 1,2 gaça koeffitsiyent qöllaşi mumkin, imtiyozlar hisobga olinmagan — natija taxminiy.", 'Ставки 2026 года (Налоговый кодекс с изменениями Закона № ЗРУ-1108 от 25.12.2025). Областные кенгаши могут применять к ставкам земельного налога коэффициент от 0,5 до 1,2; льготы не учтены — результат ориентировочный.']];
  var izoh = el('div');

  function chiz() {
    tan.textContent = ''; f.textContent = '';
    izoh.textContent = ''; izoh.appendChild(el('p', 'kl-izoh', IZOH[holat.yil][0], IZOH[holat.yil][1]));
    tan.appendChild(seg('Yil', 'Год', [[0, '2027', '2027'], [1, '2026', '2026']], 'yil', chiz));
    tan.appendChild(seg('Kim uçun', 'Для кого', [['k', 'Korxona', 'Компания'], ['j', 'Jismoniy şaxs', 'Физлицо']], 'kim', chiz));
    tan.appendChild(seg('Soliq', 'Налог', [['m', 'Mol-mulk soliği', 'Налог на имущество'], ['y', 'Yer soliği', 'Земельный налог']], 'tur', chiz));
    if (holat.kim === 'k' && holat.tur === 'm') {
      tan.appendChild(seg('Bino qayerda', 'Где здание', [['tosh', 'Toşkent şahri', 'г. Ташкент'], ['markaz', 'Nukus yoki viloyat markazi', 'Нукус или областной центр'], ['boshqa', 'Boşqa hudud', 'Другая местность']], 'joy'));
      f.appendChild(fMaydonKv); f.appendChild(fQoldiq);
    } else if (holat.kim === 'k') {
      tan.appendChild(seg('Yer turi', 'Тип земли', [['qx0', "Qişloq xöjaligiga möljallanmagan", 'Несельскохозяйственная'], ['qx1', 'Qişloq xöjaligi yeri', 'Сельхозземля']], 'yer', chiz));
      if (holat.yer === 'qx0') { f.appendChild(fHudud); f.appendChild(fYerKv); } else f.appendChild(fMeyoriy);
    } else if (holat.tur === 'm') {
      tan.appendChild(seg('Joylaşuv', 'Расположение', [['shahar', 'Toşkent yoki viloyat markazi', 'Ташкент или областной центр'], ['boshqa', 'Boşqa aholi punkti', 'Другой населённый пункт']], 'jjoy'));
      tan.appendChild(seg('Obyekt', 'Объект', [['uy', 'Uy-joy, kvartira, dala hovli', 'Жильё, квартира, дача'], ['tij', 'Tadbirkorlik uçun noturar bino', 'Нежилое для бизнеса']], 'obyekt'));
      f.appendChild(fJMaydon); f.appendChild(fKadastr);
    } else {
      f.appendChild(fHudud); f.appendChild(fYerKv);
    }
    // tanlov matnlarini til bilan yangilash (select)
    var o = fHudud.querySelectorAll('option'); for (var i = 0; i < o.length; i++) o[i].textContent = til() === 'ru' ? o[i].getAttribute('data-ru') : o[i].getAttribute('data-uz');
    hisobla();
  }

  function qator(uz, ru, qiymat, cls, izUz, izRu, birlik) {
    var r = el('div', 'ox-q' + (cls ? ' ' + cls : '')); var c = el('div', 'ox-qm'); c.appendChild(el('span', '', uz, ru));
    if (izUz) c.appendChild(el('small', '', izUz, izRu)); r.appendChild(c);
    var b = el('b', '', qiymat + ' '); b.appendChild(birlik === false ? document.createTextNode('') : el('span', '', 'söm', 'сум')); r.appendChild(b); return r;
  }
  function bos(uz, ru) { nat.appendChild(el('p', 'kl-bos', uz, ru)); }
  function hudud() { for (var i = 0; i < HUDUD.length; i++) if (HUDUD[i][0] === holat.hudud) return HUDUD[i]; return HUDUD[0]; }

  function korxonaTolov(yil) {   // yuridik shaxslar: bo'nak to'lovlari jadvali
    var y = el('div', 'ox-blok'); y.appendChild(el('h3', '', 'Qaçon tölanadi', 'Когда платить'));
    y.appendChild(qator('QQS tölovçilar — har oy', 'Плательщики НДС — ежемесячно', som(yil / 12), '', "Har oyning 10-sanasigaça, yillik summaning 1/12 qismi", 'До 10-го числа каждого месяца, 1/12 годовой суммы'));
    y.appendChild(qator('Aylanma soliq tölovçilar — har çorak', 'Плательщики налога с оборота — ежеквартально', som(yil / 4), '', "Çorakning uçinçi oyi 20-sanasigaça, yillik summaning 1/4 qismi", 'До 20-го числа третьего месяца квартала, 1/4 годовой суммы'));
    return y;
  }

  function hisobla() {
    nat.textContent = '';
    var x = el('div', 'ox-blok'); x.appendChild(el('h3', '', 'Natija', 'Итог'));
    if (holat.kim === 'k' && holat.tur === 'm') {
      var kv = son(fMaydonKv.inp.value), qol = son(fQoldiq.inp.value);
      if (!kv && !qol) return bos('Bino maydonini kiriting — soliq darhol hisoblanadi.', 'Введите площадь здания — налог рассчитается сразу.');
      var min = kv * MIN_KV[holat.joy][holat.yil], baza = Math.max(qol, min), soliq = baza * 0.015;
      x.appendChild(qator('Eng kam soliq bazasi', 'Минимальная налоговая база', som(min), '', kasr(kv, 2) + ' kv.m × ' + som(MIN_KV[holat.joy][holat.yil]) + ' söm', kasr(kv, 2) + ' кв.м × ' + som(MIN_KV[holat.joy][holat.yil]) + ' сум'));
      if (qol) x.appendChild(qator('Qoldiq qiymati', 'Остаточная стоимость', som(qol)));
      x.appendChild(qator('Soliq bazasi', 'Налоговая база', som(baza), '', qol > min ? 'Qoldiq qiymati — eng kam bazadan yuqori' : 'Eng kam baza qöllanadi', qol > min ? 'Остаточная стоимость выше минимальной базы' : 'Применяется минимальная база'));
      x.appendChild(qator('Yillik mol-mulk soliği', 'Налог на имущество за год', som(soliq), 'ox-asosiy', 'Baza × 1,5%', 'База × 1,5%'));
      nat.appendChild(x); nat.appendChild(korxonaTolov(soliq));
    } else if (holat.kim === 'k') {
      if (holat.yer === 'qx1') {
        var me = son(fMeyoriy.inp.value);
        if (!me) return bos("Me'yoriy qiymatni kiriting — soliq darhol hisoblanadi.", 'Введите нормативную стоимость — налог рассчитается сразу.');
        x.appendChild(qator("Yillik yer soliği", 'Земельный налог за год', som(me * 0.0095), 'ox-asosiy', "Me'yoriy qiymat × 0,95%", 'Нормативная стоимость × 0,95%'));
        nat.appendChild(x); return;
      }
      var m2 = son(fYerKv.inp.value);
      if (!m2) return bos('Yer maydonini kiriting — soliq darhol hisoblanadi.', 'Введите площадь участка — налог рассчитается сразу.');
      var h = hudud(), ga = m2 / 10000, st = h[3][holat.yil] * 1e6, ys = ga * st;
      x.appendChild(qator('Maydon', 'Площадь', kasr(ga, 4) + (til() === 'ru' ? ' га' : ' ga'), '', kasr(m2, 2) + ' kv.m', kasr(m2, 2) + ' кв.м', false));
      x.appendChild(qator('Bazaviy stavka (1 gektar)', 'Базовая ставка (1 гектар)', som(st), '', til() === 'ru' ? h[2] : h[1], h[2]));
      x.appendChild(qator('Yillik yer soliği', 'Земельный налог за год', som(ys), 'ox-asosiy', 'Gektar × bazaviy stavka', 'Гектары × базовая ставка'));
      nat.appendChild(x); nat.appendChild(korxonaTolov(ys));
    } else if (holat.tur === 'm') {
      var jm = son(fJMaydon.inp.value), kd = son(fKadastr.inp.value);
      if (!kd) return bos('Kadastr qiymatini kiriting — soliq darhol hisoblanadi.', 'Введите кадастровую стоимость — налог рассчитается сразу.');
      var sv;
      if (holat.obyekt === 'tij') sv = 1.5;
      else if (jm <= 200) sv = UY[holat.yil][0];
      else if (holat.jjoy === 'boshqa') sv = UY[holat.yil][1];
      else sv = UY[holat.yil][jm <= 500 ? 1 : 2];
      var izU = holat.obyekt === 'tij' ? 'Tadbirkorlikda foydalaniladigan noturar obyekt' : (jm <= 200 ? 'Uy-joy 200 kv.m gaça' : (holat.jjoy === 'boshqa' ? 'Boşqa aholi punktida, 200 kv.m dan ortiq' : (jm <= 500 ? 'Şaharda, 200–500 kv.m' : 'Şaharda, 500 kv.m dan ortiq')));
      var izR = holat.obyekt === 'tij' ? 'Нежилой объект для предпринимательства' : (jm <= 200 ? 'Жильё до 200 кв.м' : (holat.jjoy === 'boshqa' ? 'В другом населённом пункте, свыше 200 кв.м' : (jm <= 500 ? 'В городе, 200–500 кв.м' : 'В городе, свыше 500 кв.м')));
      if (holat.obyekt === 'uy' && !jm) x.appendChild(el('p', 'kl-maslahat', 'Maydon kiritilmadi — 200 kv.m gaça stavka olindi.', 'Площадь не указана — взята ставка для жилья до 200 кв.м.'));
      x.appendChild(qator('Stavka', 'Ставка', kasr(sv, 2) + '%', '', izU, izR, false));
      x.appendChild(qator('Yillik mol-mulk soliği', 'Налог на имущество за год', som(kd * sv / 100), 'ox-asosiy', 'Kadastr qiymati × ' + kasr(sv, 2) + '%', 'Кадастровая стоимость × ' + kasr(sv, 2) + '%'));
      x.appendChild(el('p', 'kl-maslahat', 'Jismoniy şaxslar soliqni öz hisoblamaydi: soliq organi xabarnoma yuboradi. Tölaş muddati — 15-oktabrgaça.', 'Физлица не рассчитывают налог сами: налоговый орган присылает уведомление. Срок уплаты — до 15 октября.'));
      nat.appendChild(x);
    } else {
      var jy = son(fYerKv.inp.value);
      if (!jy) return bos('Yer maydonini kiriting — soliq darhol hisoblanadi.', 'Введите площадь участка — налог рассчитается сразу.');
      var hh = hudud();
      x.appendChild(qator('Stavka (1 kv.m)', 'Ставка (1 кв.м)', som(hh[4][holat.yil]), '', til() === 'ru' ? hh[2] : hh[1], hh[2]));
      x.appendChild(qator('Yillik yer soliği', 'Земельный налог за год', som(jy * hh[4][holat.yil]), 'ox-asosiy', kasr(jy, 2) + ' kv.m × ' + som(hh[4][holat.yil]) + ' söm', kasr(jy, 2) + ' кв.м × ' + som(hh[4][holat.yil]) + ' сум'));
      x.appendChild(el('p', 'kl-maslahat', 'Soliq organi xabarnoma yuboradi. Tölaş muddati — 15-oktabrgaça.', 'Налоговый орган присылает уведомление. Срок уплаты — до 15 октября.'));
      nat.appendChild(x);
    }
  }
  chiz();

  var past = el('div', 'kl-past');
  var b1 = el('div', 'kl-taklif');
  b1.appendChild(el('h3', '', 'Muddatlarni unutmang', 'Не пропустите сроки'));
  b1.appendChild(el('p', '', 'Mol-mulk va yer soliği muddatlari — Telegram orqali eslatma bilan.', 'Сроки налога на имущество и земельного налога — с напоминанием в Telegram.'));
  var a1 = el('a', 'tugma asosiy', 'Soliq kalendari', 'Налоговый календарь'); a1.href = 'kalendar.html'; b1.appendChild(a1);
  var b2 = el('div', 'kl-taklif kl-oq');
  b2.appendChild(el('h3', '', 'Imtiyoz yoki hisobot kerakmi?', 'Нужна льгота или отчёт?'));
  b2.appendChild(el('p', '', "Buxgalter soliqni tekşirib, imtiyozlarni hisobga oladi.", 'Бухгалтер проверит расчёт и учтёт льготы.'));
  var a2 = el('a', 'tugma', 'Buxgalter topiş', 'Найти бухгалтера'); a2.href = 'hamkorlar.html?y=buxgalteriya'; b2.appendChild(a2);
  past.appendChild(b1); past.appendChild(b2); K.appendChild(past);
  K.appendChild(izoh);
})();

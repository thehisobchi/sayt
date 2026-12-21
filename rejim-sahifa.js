/* THE HISOBCHI sayti: soliq rejimi kalkulyatori (soliq-rejimi-kalkulyator.html), 2026-12-12.
   Uch variantni bir xil sotuv narxida solishtiradi (tushum mijozdan olinadigan summa, QQS bilan):
   1) Aylanmadan olinadigan soliq — 4% (SK 467-m.); YaTT va o'zini o'zi band qilganlar — 1%, yillik daromad 1 mlrd so'mgacha
      (O'RQ-1108, 25.12.2025, 2026-yil 1-yanvardan). Qo'llash chegarasi — 12 000 BHM (PF-100, 2026-yil 1-iyundan).
   2) Umumiy tartib: QQS 12% (kirim QQSi hisobga olinadi) + foyda solig'i 15%. Aylanma soliqdan ilk marta o'tganlar
      1 yil foyda solig'idan ozod (O'RQ-1108).
   3) Soddalashtirilgan QQS 6% (2026-yil 1-iyundan 2030-yil 1-yanvargacha; savdo, umumiy ovqatlanish, xizmatlar):
      barcha aylanmadan 6%, kirim QQSi hisobga olinmaydi, foyda solig'i to'lanmaydi; yirik soliq to'lovchilar mumkin emas.
   Ish haqi soliqlari (JShDS, ijtimoiy soliq) hamma rejimda bir xil — solishtirishga kiritilmaydi. Hammasi brauzerda. */
(function () {
  'use strict';
  var K = document.getElementById('rejim'); if (!K) return;
  var BHM = [['2026-09-01', 440000], ['2025-08-01', 412000]];
  var CHEGARA_BHM = 12000, YIRIK = 100e9, YATT_CHEGARA = 1e9;
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function som(n) { return (n < 0 ? '−' : '') + Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function son(s) { return Number(String(s).replace(/[^\d]/g, '')) || 0; }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function bhm() { var s = iso(new Date()); for (var i = 0; i < BHM.length; i++) if (s >= BHM[i][0]) return BHM[i][1]; return BHM[BHM.length - 1][1]; }
  function foiz(x) { return (Math.round(x * 1000) / 10).toString().replace('.', ',') + '%'; }

  var holat = { shakl: 'y', soha: 's', ulush: 50, ozod: false };
  function seg(nomUz, nomRu, vars, kalit) {
    var g = el('div', 'kl-g'); g.appendChild(el('span', 'kl-gs', nomUz, nomRu));
    var s = el('div', 'kl-seg'); s.setAttribute('role', 'radiogroup');
    vars.forEach(function (v) {
      var b = el('button', '', v[1], v[2]); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', holat[kalit] === v[0] ? 'true' : 'false');
      b.addEventListener('click', function () { holat[kalit] = v[0]; var bb = s.querySelectorAll('button'); for (var i = 0; i < bb.length; i++) bb[i].setAttribute('aria-checked', bb[i] === b ? 'true' : 'false'); hisobla(); });
      s.appendChild(b);
    });
    g.appendChild(s); return g;
  }
  function maydon(uz, ru, input, izUz, izRu) {
    var l = el('label', 'ox-may'); l.appendChild(el('span', 'kl-gs', uz, ru));
    var w = el('div', 'ox-iw'); w.appendChild(input); w.appendChild(el('span', 'ox-som', 'söm', 'сум')); l.appendChild(w);
    if (izUz) l.appendChild(el('small', 'ox-iz', izUz, izRu)); return l;
  }
  function kirit(ph) { var i = document.createElement('input'); i.type = 'text'; i.inputMode = 'numeric'; i.autocomplete = 'off'; i.className = 'ox-kirit'; i.placeholder = ph; return i; }

  var tan = el('div', 'kl-tanlov');
  tan.appendChild(seg('Korxona şakli', 'Форма бизнеса', [['y', 'YaTT', 'ИП'], ['m', 'Yuridik şaxs', 'Юридическое лицо']], 'shakl'));
  tan.appendChild(seg('Faoliyat', 'Деятельность', [['s', 'Savdo, umumiy ovqatlaniş, xizmat', 'Торговля, общепит, услуги'], ['b', 'Boşqa (işlab çiqariş va h.k.)', 'Другое (производство и т. д.)']], 'soha'));
  K.appendChild(tan);

  var iD = kirit('1 000 000 000'), iX = kirit('600 000 000');
  var f = el('div', 'px-forma');
  f.appendChild(maydon('Yillik tuşum', 'Выручка за год', iD, 'Mijozlardan olinadigan jami summa', 'Вся сумма, получаемая от клиентов'));
  f.appendChild(maydon('Yillik xarajatlar', 'Расходы за год', iX, 'Xarid, ijara, kommunal va boşqalar — iş haqisiz', 'Закупки, аренда, коммунальные и прочее — без зарплаты'));
  K.appendChild(f);
  var t2 = el('div', 'kl-tanlov');
  t2.appendChild(seg('Xarajatlarning qançasi QQS tölovçilardan', 'Какая часть расходов — у плательщиков НДС', [[100, 'Hammasi', 'Все'], [50, 'Taxminan yarmi', 'Примерно половина'], [0, 'Deyarli yöq', 'Почти нет']], 'ulush'));
  K.appendChild(t2);
  var ozL = el('label', 'rj-ozod'), ozI = document.createElement('input'); ozI.type = 'checkbox';
  ozL.appendChild(ozI); ozL.appendChild(el('span', '', 'Aylanma soliqdan QQSga birinçi marta ötyapman — bir yil foyda soliğidan ozod', 'Впервые перехожу с налога с оборота на НДС — год без налога на прибыль'));
  ozI.addEventListener('change', function () { holat.ozod = ozI.checked; hisobla(); });
  K.appendChild(ozL);
  [iD, iX].forEach(function (x) { x.addEventListener('input', function () { var v = son(x.value); x.value = v ? som(v) : ''; hisobla(); }); });

  var nat = el('div', 'rj-nat'), izoh = el('div', 'rj-izohlar');
  K.appendChild(nat); K.appendChild(izoh);
  function qator(uz, ru, qiymat, cls, izUz, izRu) {
    var r = el('div', 'ox-q' + (cls ? ' ' + cls : '')); var c = el('div', 'ox-qm'); c.appendChild(el('span', '', uz, ru));
    if (izUz) c.appendChild(el('small', '', izUz, izRu)); r.appendChild(c);
    var b = el('b', '', qiymat + ' '); b.appendChild(el('span', '', 'söm', 'сум')); r.appendChild(b); return r;
  }

  function hisobla() {
    nat.textContent = ''; izoh.textContent = '';
    var D = son(iD.value), X = son(iX.value), chegara = CHEGARA_BHM * bhm();
    if (!D) { nat.appendChild(el('p', 'kl-bos', 'Yillik tuşumni kiriting — uç rejim darhol soliştiriladi.', 'Введите выручку за год — три режима сравнятся сразу.')); return; }
    var V = [];
    // 1) aylanma soliq
    var yatt1 = holat.shakl === 'y' && D <= YATT_CHEGARA, st = yatt1 ? 0.01 : 0.04, ay = D * st;
    V.push({ nom: ['Aylanma soliq', 'Налог с оборота'], st: [foiz(st) + ' tuşumdan', foiz(st) + ' от выручки'],
      mumkin: D <= chegara, sabab: ['Tuşum ' + som(chegara) + ' sömdan (12 000 BHM) oşgan — QQS va foyda soliğiga ötiş majburiy', 'Выручка выше ' + som(chegara) + ' сум (12 000 БРВ) — переход на НДС и налог на прибыль обязателен'],
      q: [[['Aylanmadan olinadigan soliq', 'Налог с оборота'], ay]], jami: ay, qol: D - X - ay });
    // 2) QQS 12% + foyda solig'i 15%
    var chiq = D * 12 / 112, kir = X * holat.ulush / 100 * 12 / 112, qqs = chiq - kir, foyda = (D - chiq) - (X - kir), fs = holat.ozod ? 0 : Math.max(0, foyda) * 0.15;
    var qqsT = Math.max(0, qqs), j2 = qqsT + fs;
    V.push({ nom: ['QQS 12% + foyda soliği', 'НДС 12% + налог на прибыль'], st: ['Kirim QQSi hisobga olinadi', 'Входящий НДС к зачёту'], mumkin: true,
      q: [[['QQS (12%)', 'НДС (12%)'], qqsT, qqs < 0 ? ['Kirim QQSi köp: ' + som(-qqs) + ' söm keyingi davrga ötadi', 'Входящий НДС больше: ' + som(-qqs) + ' сум переносится'] : null],
        [['Foyda soliği (15%)', 'Налог на прибыль (15%)'], fs, holat.ozod ? ['Birinçi yil — ozod', 'Первый год — освобождение'] : (foyda <= 0 ? ['Foyda yöq', 'Прибыли нет'] : null)]], jami: j2, qol: D - X - j2 });
    // 3) soddalashtirilgan QQS 6%
    var q6 = D * 6 / 106;
    V.push({ nom: ['Soddalaştirilgan QQS 6%', 'Упрощённый НДС 6%'], st: ['Foyda soliği yöq, kirim QQSi hisobga olinmaydi', 'Без налога на прибыль, без зачёта входящего НДС'],
      mumkin: holat.soha === 's' && D <= YIRIK, sabab: holat.soha !== 's' ? ['Faqat savdo, umumiy ovqatlaniş va xizmatlar uçun', 'Только для торговли, общепита и услуг'] : ['Yirik soliq tölovçilarga mumkin emas', 'Недоступно крупным налогоплательщикам'],
      q: [[['QQS (6%)', 'НДС (6%)'], q6]], jami: q6, qol: D - X - q6 });

    var eng = null; V.forEach(function (v) { if (v.mumkin && (!eng || v.jami < eng.jami)) eng = v; });
    V.forEach(function (v) {
      var b = el('div', 'ox-blok rj-v' + (v === eng ? ' rj-eng' : '') + (v.mumkin ? '' : ' rj-yoq'));
      if (v === eng) b.appendChild(el('span', 'rj-belgi', 'Eng kam soliq', 'Меньше всего налогов'));
      b.appendChild(el('h3', '', v.nom[0], v.nom[1])); b.appendChild(el('p', 'rj-st', v.st[0], v.st[1]));
      if (!v.mumkin) { b.appendChild(el('p', 'rj-sabab', v.sabab[0], v.sabab[1])); nat.appendChild(b); return; }
      v.q.forEach(function (q) { b.appendChild(qator(q[0][0], q[0][1], som(q[1]), '', q[2] ? q[2][0] : null, q[2] ? q[2][1] : null)); });
      b.appendChild(qator('Jami soliq', 'Всего налогов', som(v.jami), 'ox-asosiy', 'Tuşumning ' + foiz(v.jami / D), foiz(v.jami / D) + ' от выручки'));
      b.appendChild(qator('Qölda qoladi', 'Остаётся', som(v.qol), '', 'Tuşum − xarajat − soliq', 'Выручка − расходы − налоги'));
      nat.appendChild(b);
    });
    if (holat.shakl === 'y' && D > YATT_CHEGARA && D <= chegara) izoh.appendChild(el('p', 'ox-yil', 'YaTT uçun 1% stavka yillik daromad 1 mlrd sömgaça qöllanadi; undan oşsa — 4%.', 'Ставка 1% для ИП применяется при доходе до 1 млрд сум в год; выше — 4%.'));
    if (D > chegara) izoh.appendChild(el('p', 'ox-yil', '2026-yilda çegara 1-iyundan özgargani uçun yillik çegarani hisoblaş tartibi böyiça Soliq qömitasi tuşuntiriş bermoqda — mutaxassis bilan aniqlaştiring.', 'Так как порог изменился с 1 июня 2026 года, порядок расчёта годового порога уточняется Налоговым комитетом — уточните у специалиста.'));
  }
  hisobla();

  var past = el('div', 'kl-past');
  var b1 = el('div', 'kl-taklif');
  b1.appendChild(el('h3', '', 'Rejimni tanlaşda yordam kerakmi?', 'Нужна помощь с выбором режима?'));
  b1.appendChild(el('p', '', 'Buxgalter korxonangiz raqamlari böyiça aniq hisoblab, ötiş tartibini bajarib beradi.', 'Бухгалтер точно рассчитает по цифрам вашей компании и оформит переход.'));
  var a1 = el('a', 'tugma asosiy', 'Buxgalter topiş', 'Найти бухгалтера'); a1.href = 'hamkorlar.html?y=buxgalteriya'; b1.appendChild(a1);
  var b2 = el('div', 'kl-taklif kl-oq');
  b2.appendChild(el('h3', '', 'Soliq kalendari', 'Налоговый календарь'));
  b2.appendChild(el('p', '', 'Tanlangan rejim böyiça hisobot va tölov muddatlari.', 'Сроки отчётов и платежей по выбранному режиму.'));
  var a2 = el('a', 'tugma', 'Muddatlarni köriş', 'Смотреть сроки'); a2.href = 'kalendar.html'; b2.appendChild(a2);
  past.appendChild(b1); past.appendChild(b2); K.appendChild(past);
  K.appendChild(el('p', 'kl-izoh', 'Hisob 2026-yil dekabr holatidagi qoidalar böyiça: aylanma soliq 4% (YaTT uçun 1%), qöllaş çegarasi 12 000 BHM, QQS 12%, foyda soliği 15%, soddalaştirilgan QQS 6%. Iş haqi soliqlari hamma rejimda bir xil, şuning uçun soliştirişga kiritilmagan. Imtiyozlar, aksiz, mol-mulk va yer soliği hisobga olinmagan. Bu hisob möljal uçun, soliq maslahati emas.', 'Расчёт по правилам на декабрь 2026 года: налог с оборота 4% (для ИП 1%), порог 12 000 БРВ, НДС 12%, налог на прибыль 15%, упрощённый НДС 6%. Налоги с зарплаты одинаковы во всех режимах и в сравнение не входят. Льготы, акцизы, налоги на имущество и землю не учтены. Расчёт ориентировочный и не является налоговой консультацией.'));
})();

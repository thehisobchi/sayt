/* THE HISOBCHI sayti: aliment kalkulyatori (aliment-kalkulyator.html).
   Oila kodeksi 99-m.: kelishuv bo'lmasa, voyaga yetmagan bolalar uchun ish haqi va boshqa daromaddan — bir bolaga 1/4,
   ikki bolaga 1/3, uch va undan ortiq bolaga 1/2; har bir bola uchun MHTEKM ning 26,5 foizidan kam emas.
   "Sud hujjatlari ... ijro etish to'g'risida"gi Qonun 65-m.: ushlab qolish soliqlar ushlangandan keyingi summadan hisoblanadi.
   Mehnat kodeksi 270-m.: aliment bo'yicha ushlab qolish hisoblangan ish haqining 70 foizidan oshmaydi.
   Rasmiy daromadi yo'q to'lovchi uchun Majburiy ijro byurosi respublikadagi o'rtacha oylik ish haqidan hisoblaydi.
   Hammasi brauzerda hisoblanadi. taqvim.js dan keyin, sayt.js dan OLDIN ulanadi. */
(function () {
  'use strict';
  var K = document.getElementById('aliment'); if (!K) return;
  var MHTEKM = (window.TH_TAQVIM || { mhtekm: [['2026-09-01', 1360000]] }).mhtekm;
  var ORTACHA = 6820000;   // respublikada o'rtacha oylik ish haqi, 2026-yil 1-aprel holati (MIB hisobida qo'llangan)
  var JSHDS = 0.12;
  var ULUSH = { 1: [1 / 4, '1/4'], 2: [1 / 3, '1/3'], 3: [1 / 2, '1/2'] };
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function som(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function son(s) { return Number(String(s).replace(/[^\d]/g, '')) || 0; }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function eng() { var s = iso(new Date()); for (var i = 0; i < MHTEKM.length; i++) if (s >= MHTEKM[i][0]) return MHTEKM[i][1]; return MHTEKM[MHTEKM.length - 1][1]; }

  var holat = { yon: 'r', bola: 1 };
  function seg(nomUz, nomRu, vars, kalit, fn) {
    var g = el('div', 'kl-g'); g.appendChild(el('span', 'kl-gs', nomUz, nomRu));
    var s = el('div', 'kl-seg'); s.setAttribute('role', 'radiogroup');
    vars.forEach(function (v) {
      var b = el('button', '', v[1], v[2]); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', holat[kalit] === v[0] ? 'true' : 'false');
      b.addEventListener('click', function () { holat[kalit] = v[0]; var bb = s.querySelectorAll('button'); for (var i = 0; i < bb.length; i++) bb[i].setAttribute('aria-checked', bb[i] === b ? 'true' : 'false'); fn(); });
      s.appendChild(b);
    });
    g.appendChild(s); return g;
  }
  function maydon(uz, ru, input, qosh, izUz, izRu) {
    var l = el('label', 'ox-may'); l.appendChild(el('span', 'kl-gs', uz, ru));
    var w = el('div', 'ox-iw'); w.appendChild(input); if (qosh) w.appendChild(qosh); l.appendChild(w);
    if (izUz) l.appendChild(el('small', 'ox-iz', izUz, izRu)); return l;
  }
  function kirit(ph, q) { var i = document.createElement('input'); i.type = 'text'; i.inputMode = 'numeric'; i.autocomplete = 'off'; i.className = 'ox-kirit'; i.placeholder = ph; if (q) i.value = q; return i; }

  var tan = el('div', 'kl-tanlov');
  tan.appendChild(seg('Tölovçining daromadi', 'Доход плательщика', [['r', 'Rasmiy iş haqi', 'Официальная зарплата'], ['n', 'Rasmiy daromadi yöq', 'Нет официального дохода']], 'yon', korsat));
  tan.appendChild(seg('Bolalar soni', 'Количество детей', [[1, '1', '1'], [2, '2', '2'], [3, '3 va undan köp', '3 и более']], 'bola', hisobla));
  K.appendChild(tan);

  var iO = kirit('5 000 000'), iA = kirit('6 820 000', som(ORTACHA));
  var fR = el('div', 'px-forma'), fN = el('div', 'px-forma');
  fR.appendChild(maydon('Hisoblangan oylik', 'Начисленная зарплата', iO, el('span', 'ox-som', 'söm', 'сум'), 'Soliq uşlanişidan oldingi summa', 'Сумма до удержания налога'));
  fN.appendChild(maydon('Respublikada örtaça oylik iş haqi', 'Средняя зарплата по республике', iA, el('span', 'ox-som', 'söm', 'сум'), '2026-yil 1-aprel holati. Yangilangan körsatkiç e’lon qilinsa, şu yerga yozing', 'На 1 апреля 2026 года. Если опубликован новый показатель — впишите его'));
  K.appendChild(fR); K.appendChild(fN);
  [iO, iA].forEach(function (x) { x.addEventListener('input', function () { var v = son(x.value); x.value = v ? som(v) : ''; hisobla(); }); });

  var nat = el('div', 'ox-nat'); K.appendChild(nat);
  function qator(uz, ru, qiymat, birlik, cls, izohUz, izohRu) {
    var r = el('div', 'ox-q' + (cls ? ' ' + cls : '')); var c = el('div', 'ox-qm'); c.appendChild(el('span', '', uz, ru));
    if (izohUz) c.appendChild(el('small', '', izohUz, izohRu)); r.appendChild(c);
    var b = el('b', '', qiymat + ' ', null); if (birlik) b.appendChild(el('span', '', birlik[0], birlik[1])); r.appendChild(b); return r;
  }
  var SOM = ['söm', 'сум'];
  function korsat() { fR.style.display = holat.yon === 'r' ? '' : 'none'; fN.style.display = holat.yon === 'n' ? '' : 'none'; hisobla(); }

  function hisobla() {
    nat.textContent = '';
    var n = holat.bola, u = ULUSH[n], e = eng(), minB = e * 0.265, minJ = minB * n;
    var x1 = el('div', 'ox-blok'), x2 = el('div', 'ox-blok');
    x1.appendChild(el('h3', '', 'Hisob', 'Расчёт')); x2.appendChild(el('h3', '', 'Natija', 'Итог'));
    var bolaUz = n === 3 ? '3 va undan köp bola' : n + ' bola', bolaRu = n === 3 ? '3 и более детей' : n === 1 ? '1 ребёнка' : '2 детей';
    if (holat.yon === 'r') {
      var o = son(iO.value);
      if (!o) { nat.appendChild(el('p', 'kl-bos', 'Oylikni kiriting — aliment darhol hisoblanadi.', 'Введите зарплату — алименты рассчитаются сразу.')); return; }
      var j = o * JSHDS, net = o - j, ulush = net * u[0], al = Math.max(ulush, minJ), chek = o * 0.7, cheklandi = al > chek;
      if (cheklandi) al = chek;
      x1.appendChild(qator('Hisoblangan oylik', 'Начисленная зарплата', som(o), SOM));
      x1.appendChild(qator('JŞDS (12%)', 'НДФЛ (12%)', som(j), SOM));
      x1.appendChild(qator('Aliment hisoblanadigan summa', 'База для алиментов', som(net), SOM, '', 'Soliq uşlangandan keyingi qoldiq', 'Остаток после удержания налога'));
      x1.appendChild(qator('Ulush', 'Доля', u[1], null, '', bolaUz + ' uçun', 'на ' + bolaRu));
      x2.appendChild(qator('Oyiga aliment', 'Алименты в месяц', som(al), SOM, 'ox-asosiy', ulush < minJ && !cheklandi ? 'Eng kam miqdor qöllandi: har bir bolaga ' + som(minB) + ' söm' : (n === 2 ? 'Har bir bolaga ' + som(al / n) + ' söm' : ''), ulush < minJ && !cheklandi ? 'Применён минимум: ' + som(minB) + ' сум на каждого ребёнка' : (n === 2 ? 'На каждого ребёнка ' + som(al / n) + ' сум' : '')));
      x2.appendChild(qator('Tölovçining qölida qoladi', 'Остаётся у плательщика', som(net - al), SOM, '', 'Oylik − JŞDS − aliment', 'Зарплата − НДФЛ − алименты'));
      nat.appendChild(x1); nat.appendChild(x2);
      if (cheklandi) nat.appendChild(el('p', 'ox-yil', 'Uşlab qoliş hisoblangan oylikning 70 foizi bilan çeklandi (Mehnat kodeksi 270-modda).', 'Удержание ограничено 70% начисленной зарплаты (ст. 270 Трудового кодекса).'));
    } else {
      var a = son(iA.value);
      if (!a) { nat.appendChild(el('p', 'kl-bos', 'Örtaça oylik iş haqini kiriting.', 'Введите среднюю зарплату.')); return; }
      var al2 = Math.max(a * u[0], minJ);
      x1.appendChild(qator('Örtaça oylik iş haqi', 'Средняя зарплата', som(a), SOM, '', 'Respublika böyiça', 'По республике'));
      x1.appendChild(qator('Ulush', 'Доля', u[1], null, '', bolaUz + ' uçun', 'на ' + bolaRu));
      x2.appendChild(qator('Oyiga aliment', 'Алименты в месяц', som(al2), SOM, 'ox-asosiy', n === 2 ? 'Har bir bolaga ' + som(al2 / n) + ' söm' : '', n === 2 ? 'На каждого ребёнка ' + som(al2 / n) + ' сум' : ''));
      x2.appendChild(qator('Yiliga', 'За год', som(al2 * 12), SOM));
      nat.appendChild(x1); nat.appendChild(x2);
      nat.appendChild(el('p', 'ox-yil', 'Rasmiy daromad bölmasa, qarzdorlik respublikadagi örtaça oylik iş haqidan hisoblanadi.', 'Без официального дохода задолженность рассчитывается от средней зарплаты по республике.'));
    }
    nat.appendChild(el('p', 'ox-yil', 'Eng kam miqdor: har bir bolaga eng kam iş haqining (' + som(e) + ' söm) 26,5 foizi — ' + som(minB) + ' söm.', 'Минимум: 26,5% МРОТ (' + som(e) + ' сум) на каждого ребёнка — ' + som(minB) + ' сум.'));
  }
  korsat();
  var qolda = false; iA.addEventListener('input', function () { qolda = true; });
  function jonli(m) {
    if (m && m.ortacha > 0 && !qolda) {
      iA.value = som(m.ortacha);
      var iz = fN.querySelector('.ox-iz'), d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(m.ortacha_sana || '');
      if (iz && d) { var u = d[3] + '.' + d[2] + '.' + d[1] + ' holati, rasmiy statistika', r = 'На ' + d[3] + '.' + d[2] + '.' + d[1] + ', официальная статистика'; iz.setAttribute('data-uz', u); iz.setAttribute('data-ru', r); iz.textContent = til() === 'ru' ? r : u; }
    }
    hisobla();
  }
  if (window.TH_MALUMOT) jonli(window.TH_MALUMOT);
  document.addEventListener('th-malumot', function (e) { jonli(e.detail); });

  var past = el('div', 'kl-past');
  var b1 = el('div', 'kl-taklif');
  b1.appendChild(el('h3', '', 'Yurist maslahati kerakmi?', 'Нужна консультация юриста?'));
  b1.appendChild(el('p', '', 'Aliment, kelişuv, qarzdorlik yoki miqdorni özgartiriş böyiça mutaxassis toping.', 'Найдите специалиста по алиментам, соглашению, задолженности или изменению размера.'));
  var a1 = el('a', 'tugma asosiy', 'Yurist topiş', 'Найти юриста'); a1.href = 'hamkorlar.html?y=huquqiy-xizmat'; b1.appendChild(a1);
  var b2 = el('div', 'kl-taklif kl-oq');
  b2.appendChild(el('h3', '', 'Oylik kalkulyatori', 'Калькулятор зарплаты'));
  b2.appendChild(el('p', '', 'Oylikdan JŞDS va qölga tegadigan summa.', 'НДФЛ и сумма на руки.'));
  var a2 = el('a', 'tugma', 'Hisoblaş', 'Рассчитать'); a2.href = 'oylik-kalkulyator.html'; b2.appendChild(a2);
  past.appendChild(b1); past.appendChild(b2); K.appendChild(past);
  K.appendChild(el('p', 'kl-izoh', 'Hisob Oila kodeksining 99-moddasi böyiça, ota-ona örtasida kelişuv bölmagan hol uçun. Sud tomonlarning ahvolini hisobga olib uluşni kamaytirişi yoki köpaytirişi, qat’iy summa belgilaşi mumkin. Aliment iş haqidan taşqari boşqa daromadlardan ham uşlanadi. Bu hisob möljal uçun, yuridik maslahat emas.', 'Расчёт по статье 99 Семейного кодекса для случая, когда соглашения между родителями нет. Суд может уменьшить или увеличить долю с учётом положения сторон или назначить твёрдую сумму. Алименты удерживаются и с других доходов, кроме зарплаты. Расчёт ориентировочный и не является юридической консультацией.'));
})();

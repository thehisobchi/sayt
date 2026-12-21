/* THE HISOBCHI sayti: oylik va JShDS kalkulyatori (oylik-kalkulyator.html).
   Stavkalar (2026–2027): JShDS 12% (shundan 0,1% — INPS, shaxsiy jamg'arib boriladigan pensiya hisobi), ijtimoiy soliq 12% (byudjet tashkiloti — 25%).
   Hammasi brauzerda hisoblanadi, hech narsa serverga yuborilmaydi. sayt.js dan OLDIN ulanadi. */
(function () {
  'use strict';
  var K = document.getElementById('oylik'); if (!K) return;
  var JSHDS = 0.12, INPS = 0.001;
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function som(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function son(s) { return Number(String(s).replace(/[^\d]/g, '')) || 0; }

  var holat = { yon: 'h', soc: 0.12, summa: '' };
  try { var es = JSON.parse(localStorage.getItem('th-oylik') || 'null'); if (es) { holat.yon = es.yon === 'q' ? 'q' : 'h'; holat.soc = es.soc === 0.25 ? 0.25 : 0.12; } } catch (e) {}
  function saqla() { try { localStorage.setItem('th-oylik', JSON.stringify({ yon: holat.yon, soc: holat.soc })); } catch (e) {} }

  // tanlov tugmalari
  function seg(nomUz, nomRu, var1, var2, kalit) {
    var g = el('div', 'kl-g'); g.appendChild(el('span', 'kl-gs', nomUz, nomRu));
    var s = el('div', 'kl-seg'); s.setAttribute('role', 'radiogroup');
    [var1, var2].forEach(function (v) {
      var b = el('button', '', v[1], v[2]); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', holat[kalit] === v[0] ? 'true' : 'false');
      b.addEventListener('click', function () { holat[kalit] = v[0]; saqla(); var bb = s.querySelectorAll('button'); for (var i = 0; i < bb.length; i++) bb[i].setAttribute('aria-checked', bb[i] === b ? 'true' : 'false'); yozuv(); hisobla(); });
      s.appendChild(b);
    });
    g.appendChild(s); return g;
  }
  var tan = el('div', 'kl-tanlov');
  tan.appendChild(seg('Nimani bilasiz?', 'Что вы знаете?', ['h', 'Hisoblangan oylik', 'Начисленную зарплату'], ['q', 'Qölga tegadigan', 'Сумму на руки'], 'yon'));
  tan.appendChild(seg('Iş beruvçi', 'Работодатель', [0.12, 'Korxona, YaTT', 'Компания, ИП'], [0.25, 'Byudjet taşkiloti', 'Бюджетная организация'], 'soc'));
  K.appendChild(tan);

  var mf = el('label', 'ox-may'); var ml = el('span', 'kl-gs'); mf.appendChild(ml);
  var inp = document.createElement('input'); inp.type = 'text'; inp.inputMode = 'numeric'; inp.autocomplete = 'off'; inp.className = 'ox-kirit'; inp.placeholder = '5 000 000';
  var qo = el('span', 'ox-som', 'söm', 'сум'); var iw = el('div', 'ox-iw'); iw.appendChild(inp); iw.appendChild(qo); mf.appendChild(iw); K.appendChild(mf);
  function yozuv() {
    var u = holat.yon === 'h' ? ['Hisoblangan oylik (soliqlar ushlanmasdan oldin)', 'Начисленная зарплата (до удержания налогов)'] : ['Qölga tegadigan summa', 'Сумма на руки'];
    ml.setAttribute('data-uz', u[0]); ml.setAttribute('data-ru', u[1]); ml.textContent = til() === 'ru' ? u[1] : u[0];
    if (window.thLat && til() === 'uz') { /* sayt.js yozuvga moslaydi */ ml.setAttribute('data-uz', u[0]); }
  }
  yozuv();
  inp.addEventListener('input', function () { var c = inp.selectionStart, eski = inp.value.length; var v = son(inp.value); inp.value = v ? som(v) : ''; var d = inp.value.length - eski; try { inp.setSelectionRange(Math.max(0, c + d), Math.max(0, c + d)); } catch (e) {} hisobla(); });

  var nat = el('div', 'ox-nat'); K.appendChild(nat);
  function qator(uz, ru, qiymat, cls, izohUz, izohRu) {
    var r = el('div', 'ox-q' + (cls ? ' ' + cls : '')); var c = el('div', 'ox-qm'); c.appendChild(el('span', '', uz, ru));
    if (izohUz) c.appendChild(el('small', '', izohUz, izohRu)); r.appendChild(c); r.appendChild(el('b', '', som(qiymat) + ' ', null)).appendChild(el('span', '', 'söm', 'сум')); return r;
  }
  function hisobla() {
    nat.textContent = '';
    var v = son(inp.value);
    if (!v) { nat.appendChild(el('p', 'kl-bos', 'Summani kiriting — natija darhol çiqadi.', 'Введите сумму — результат появится сразу.')); return; }
    var hisob = holat.yon === 'h' ? v : v / (1 - JSHDS);
    var jshds = hisob * JSHDS, inps = hisob * INPS, qol = hisob - jshds, soc = hisob * holat.soc;
    var x1 = el('div', 'ox-blok');
    x1.appendChild(el('h3', '', 'Xodim uçun', 'Для сотрудника'));
    x1.appendChild(qator('Hisoblangan oylik', 'Начисленная зарплата', hisob));
    x1.appendChild(qator('JŞDS (12%)', 'НДФЛ (12%)', jshds, '', 'Şundan INPS (0,1%) — ' + som(inps) + ' söm, byudjetga — ' + som(jshds - inps) + ' söm', 'В том числе ИНПС (0,1%) — ' + som(inps) + ' сум, в бюджет — ' + som(jshds - inps) + ' сум'));
    x1.appendChild(qator('Qölga tegadi', 'На руки', qol, 'ox-asosiy'));
    var x2 = el('div', 'ox-blok');
    x2.appendChild(el('h3', '', 'Iş beruvçi uçun', 'Для работодателя'));
    x2.appendChild(qator('Ijtimoiy soliq (' + (holat.soc === 0.25 ? '25' : '12') + '%)', 'Социальный налог (' + (holat.soc === 0.25 ? '25' : '12') + '%)', soc, '', 'Iş haqidan uşlanmaydi, iş beruvçi özi tölaydi', 'Не удерживается из зарплаты, платит работодатель'));
    x2.appendChild(qator('Iş beruvçining jami xarajati', 'Общие расходы работодателя', hisob + soc, 'ox-asosiy', 'Hisoblangan oylik + ijtimoiy soliq', 'Начисленная зарплата + социальный налог'));
    x2.appendChild(qator('Byudjetga jami soliq', 'Всего налогов в бюджет', jshds + soc, '', 'JŞDS + ijtimoiy soliq', 'НДФЛ + социальный налог'));
    nat.appendChild(x1); nat.appendChild(x2);
    var yil = el('p', 'ox-yil', 'Bir yilda: xodim qölga ' + som(qol * 12) + ' söm oladi, iş beruvçi jami ' + som((hisob + soc) * 12) + ' söm sarflaydi.', 'За год: сотрудник получит на руки ' + som(qol * 12) + ' сум, работодатель потратит всего ' + som((hisob + soc) * 12) + ' сум.');
    nat.appendChild(yil);
  }
  hisobla();

  // pastki bloklar
  var past = el('div', 'kl-past');
  var b1 = el('div', 'kl-taklif');
  b1.appendChild(el('h3', '', 'Oylik va hisobotlarni topşiring', 'Доверьте зарплату и отчёты'));
  b1.appendChild(el('p', '', 'Iş haqi hisobi, JŞDS va ijtimoiy soliq hisobotlari — «Xizmatlar» bölimidan buxgalter tanlang va unga töğridan-töğri yozing.', 'Расчёт зарплаты, отчёты по НДФЛ и социальному налогу — выберите бухгалтера в разделе «Услуги» и напишите ему напрямую.'));
  var a1 = el('a', 'tugma asosiy', 'Buxgalter topiş', 'Найти бухгалтера'); a1.href = 'hamkorlar.html?y=kadr-va-ish-haqi'; b1.appendChild(a1);
  var b2 = el('div', 'kl-taklif kl-oq');
  b2.appendChild(el('h3', '', 'Muddatni ötkazib yubormang', 'Не пропустите срок'));
  b2.appendChild(el('p', '', 'JŞDS va ijtimoiy soliq har oyning 15-sanasigaça tölanadi. Soliq kalendari eslatib turadi.', 'НДФЛ и социальный налог уплачиваются до 15-го числа каждого месяца. Налоговый календарь напомнит.'));
  var a2 = el('a', 'tugma', 'Soliq kalendari', 'Налоговый календарь'); a2.href = 'kalendar.html'; b2.appendChild(a2);
  past.appendChild(b1); past.appendChild(b2); K.appendChild(past);
  K.appendChild(el('p', 'kl-izoh', 'Hisob Soliq kodeksidagi umumiy stavkalar böyiça: JŞDS 12%, ijtimoiy soliq 12% (byudjet taşkilotlari uçun 25%). Imtiyozlar (nogironligi bor xodimlar, ayrim sohalar) va boşqa uşlanmalar (aliment, qarz) hisobga olinmagan — aniq hisob uçun buxgalteringiz bilan tekşiring.', 'Расчёт по общим ставкам Налогового кодекса: НДФЛ 12%, социальный налог 12% (для бюджетных организаций — 25%). Льготы (сотрудники с инвалидностью, отдельные отрасли) и прочие удержания (алименты, долги) не учтены — для точного расчёта сверьтесь с бухгалтером.'));
})();

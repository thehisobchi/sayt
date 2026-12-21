/* THE HISOBCHI sayti: QQS kalkulyatori (qqs-kalkulyator.html), 2026-12-12.
   QQS stavkasi 12% (SK); soddalashtirilgan tartibda 6% (2026-yil 1-iyundan). Ikki yo'nalish:
   qo'shish — QQSsiz summaga QQS qo'shiladi; ajratish — QQS bilan summadan QQS ajratiladi (summa × st / (100 + st)). */
(function () {
  'use strict';
  var K = document.getElementById('qqs'); if (!K) return;
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function som(n) { var r = Math.round(n * 100) / 100, b = Math.floor(r), t = Math.round((r - b) * 100); return b.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (t ? ',' + ('0' + t).slice(-2) : ''); }
  function son(s) { var v = String(s).replace(/\s/g, '').replace(',', '.').replace(/[^\d.]/g, ''); return Number(v) || 0; }

  var holat = { yon: 'a', st: 12 };
  function seg(nomUz, nomRu, vars, kalit) {
    var g = el('div', 'kl-g'); g.appendChild(el('span', 'kl-gs', nomUz, nomRu));
    var s = el('div', 'kl-seg'); s.setAttribute('role', 'radiogroup');
    vars.forEach(function (v) {
      var b = el('button', '', v[1], v[2]); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', holat[kalit] === v[0] ? 'true' : 'false');
      b.addEventListener('click', function () { holat[kalit] = v[0]; var bb = s.querySelectorAll('button'); for (var i = 0; i < bb.length; i++) bb[i].setAttribute('aria-checked', bb[i] === b ? 'true' : 'false'); yorliq(); hisobla(); });
      s.appendChild(b);
    });
    g.appendChild(s); return g;
  }
  var tan = el('div', 'kl-tanlov');
  tan.appendChild(seg('Nima qilamiz', 'Что делаем', [['a', 'QQSni ajratiş', 'Выделить НДС'], ['q', 'QQS qöşiş', 'Начислить НДС']], 'yon'));
  tan.appendChild(seg('Stavka', 'Ставка', [[12, '12%', '12%'], [6, '6% (soddalaştirilgan)', '6% (упрощённый)']], 'st'));
  K.appendChild(tan);

  var inp = document.createElement('input'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.autocomplete = 'off'; inp.className = 'ox-kirit'; inp.placeholder = '1 120 000';
  var l = el('label', 'ox-may'), nom = el('span', 'kl-gs'); l.appendChild(nom);
  var w = el('div', 'ox-iw'); w.appendChild(inp); w.appendChild(el('span', 'ox-som', 'söm', 'сум')); l.appendChild(w);
  var f = el('div', 'px-forma'); f.appendChild(l); K.appendChild(f);
  function yorliq() {
    var uz = holat.yon === 'a' ? 'Summa (QQS bilan)' : 'Summa (QQSsiz)', ru = holat.yon === 'a' ? 'Сумма (с НДС)' : 'Сумма (без НДС)';
    nom.setAttribute('data-uz', uz); nom.setAttribute('data-ru', ru); nom.textContent = til() === 'ru' ? ru : uz;
  }
  inp.addEventListener('input', function () {
    var x = inp.value.replace(/[^\d,]/g, ''), p = x.split(','), b = p[0].replace(/^0+(?=\d)/, '');
    inp.value = (b ? b.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : '') + (p.length > 1 ? ',' + p[1].slice(0, 2) : '');
    hisobla();
  });

  var nat = el('div', 'ox-nat'); K.appendChild(nat);
  function qator(uz, ru, qiymat, cls, izUz, izRu) {
    var r = el('div', 'ox-q' + (cls ? ' ' + cls : '')); var c = el('div', 'ox-qm'); c.appendChild(el('span', '', uz, ru));
    if (izUz) c.appendChild(el('small', '', izUz, izRu)); r.appendChild(c);
    var b = el('b', '', qiymat + ' '); b.appendChild(el('span', '', 'söm', 'сум')); r.appendChild(b); return r;
  }
  function hisobla() {
    nat.textContent = '';
    var s = son(inp.value), st = holat.st;
    if (!s) { nat.appendChild(el('p', 'kl-bos', 'Summani kiriting — QQS darhol hisoblanadi.', 'Введите сумму — НДС рассчитается сразу.')); return; }
    var qqs, siz, bil;
    if (holat.yon === 'a') { bil = s; qqs = s * st / (100 + st); siz = s - qqs; } else { siz = s; qqs = s * st / 100; bil = s + qqs; }
    var x = el('div', 'ox-blok'); x.appendChild(el('h3', '', 'Natija', 'Итог'));
    x.appendChild(qator('QQSsiz summa', 'Сумма без НДС', som(siz)));
    x.appendChild(qator('QQS (' + st + '%)', 'НДС (' + st + '%)', som(qqs), 'ox-asosiy', holat.yon === 'a' ? 'Summa × ' + st + ' / ' + (100 + st) : 'Summa × ' + st + '%', holat.yon === 'a' ? 'Сумма × ' + st + ' / ' + (100 + st) : 'Сумма × ' + st + '%'));
    x.appendChild(qator('QQS bilan summa', 'Сумма с НДС', som(bil)));
    var y = el('div', 'ox-blok'); y.appendChild(el('h3', '', 'Hujjat uçun', 'Для документа'));
    var nb2 = function (n) { return som(n).replace(/ /g, '\u00a0'); };
    var matnUz = 'Jami ' + nb2(bil) + '\u00a0söm, şu jumladan QQS (' + st + '%) ' + nb2(qqs) + '\u00a0söm.', matnRu = 'Итого ' + nb2(bil) + '\u00a0сум, в том числе НДС (' + st + '%) ' + nb2(qqs) + '\u00a0сум.';
    var p = el('p', 'qq-matn', matnUz, matnRu); y.appendChild(p);
    var nb = el('button', 'qq-nusxa', 'Nusxalaş', 'Копировать'); nb.type = 'button';
    nb.addEventListener('click', function () {
      var tx = p.textContent, ok = function () { nb.textContent = til() === 'ru' ? '✓ Скопировано' : '✓ Nusxalandi'; setTimeout(function () { nb.textContent = til() === 'ru' ? 'Копировать' : 'Nusxalaş'; }, 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tx).then(ok, function () {});
    });
    y.appendChild(nb);
    nat.appendChild(x); nat.appendChild(y);
  }
  yorliq(); hisobla();

  var past = el('div', 'kl-past');
  var b1 = el('div', 'kl-taklif');
  b1.appendChild(el('h3', '', 'Qaysi rejim arzonroq?', 'Какой режим дешевле?'));
  b1.appendChild(el('p', '', 'Aylanma soliq, QQS 12% va QQS 6% ni tuşum va xarajatlaringiz bilan soliştiring.', 'Сравните налог с оборота, НДС 12% и НДС 6% по вашей выручке и расходам.'));
  var a1 = el('a', 'tugma asosiy', 'Soliştiriş', 'Сравнить'); a1.href = 'soliq-rejimi-kalkulyator.html'; b1.appendChild(a1);
  var b2 = el('div', 'kl-taklif kl-oq');
  b2.appendChild(el('h3', '', 'QQS hisoboti kerakmi?', 'Нужен отчёт по НДС?'));
  b2.appendChild(el('p', '', 'Buxgalter hisobotni tayyorlab, muddatida topşiradi.', 'Бухгалтер подготовит и сдаст отчёт в срок.'));
  var a2 = el('a', 'tugma', 'Buxgalter topiş', 'Найти бухгалтера'); a2.href = 'hamkorlar.html?y=buxgalteriya'; b2.appendChild(a2);
  past.appendChild(b1); past.appendChild(b2); K.appendChild(past);
  K.appendChild(el('p', 'kl-izoh', 'QQS stavkasi 12%. Soddalaştirilgan tartibni tanlagan savdo, umumiy ovqatlaniş va xizmat körsatuvçi korxonalar uçun 6% (2026-yil 1-iyundan). Natija tiyingaça yaxlitlanadi.', 'Ставка НДС 12%. Для торговли, общепита и услуг, выбравших упрощённый порядок, — 6% (с 1 июня 2026 года). Результат округляется до тийина.'));
})();

/* THE HISOBCHI sayti: «Summa so'z bilan» (summa-soz.html), 2026-12-23.
   Raqamni hujjat uchun so'z bilan yozadi: o'zbekcha (lotin, kirill), ruscha va inglizcha; so'm va tiyin. */
(function () {
  'use strict';
  var K = document.getElementById('ssoz'); if (!K) return;
  var L = document.documentElement.lang || 'uz';
  function T(uz, oz, ru, en) { return /^ru/.test(L) ? ru : /^en/.test(L) ? en : /Cyrl/.test(L) ? oz : uz; }
  // --- o'zbekcha (yangi lotin) va kirill
  var UZ = { b: ['', 'bir', 'ikki', 'uç', 'tört', 'beş', 'olti', 'yetti', 'sakkiz', 'töqqiz'], o: ['', 'ön', 'yigirma', 'öttiz', 'qirq', 'ellik', 'oltmiş', 'yetmiş', 'sakson', 'töqson'], y: 'yuz', s: ['', 'ming', 'million', 'milliard', 'trillion'], nol: 'nol', som: 'söm', ti: 'tiyin' };
  var OZ = { b: ['', 'бир', 'икки', 'уч', 'тўрт', 'беш', 'олти', 'етти', 'саккиз', 'тўққиз'], o: ['', 'ўн', 'йигирма', 'ўттиз', 'қирқ', 'эллик', 'олтмиш', 'етмиш', 'саксон', 'тўқсон'], y: 'юз', s: ['', 'минг', 'миллион', 'миллиард', 'триллион'], nol: 'нол', som: 'сўм', ti: 'тийин' };
  function uz3(n, D) { var r = [], y = Math.floor(n / 100), o = Math.floor(n % 100 / 10), b = n % 10; if (y) r.push(D.b[y], D.y); if (o) r.push(D.o[o]); if (b) r.push(D.b[b]); return r; }
  function uzSoz(n, D) { if (n === 0) return D.nol; var r = [], i = 0, q = []; while (n > 0) { q.push(n % 1000); n = Math.floor(n / 1000); } for (i = q.length - 1; i >= 0; i--) if (q[i]) { r = r.concat(uz3(q[i], D)); if (D.s[i]) r.push(D.s[i]); } return r.join(' '); }
  // --- ruscha
  var RU = { m: ['', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять'], f: ['', 'одна', 'две', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять'],
    t: ['десять', 'одиннадцать', 'двенадцать', 'тринадцать', 'четырнадцать', 'пятнадцать', 'шестнадцать', 'семнадцать', 'восемнадцать', 'девятнадцать'],
    o: ['', '', 'двадцать', 'тридцать', 'сорок', 'пятьдесят', 'шестьдесят', 'семьдесят', 'восемьдесят', 'девяносто'],
    y: ['', 'сто', 'двести', 'триста', 'четыреста', 'пятьсот', 'шестьсот', 'семьсот', 'восемьсот', 'девятьсот'],
    s: [null, ['тысяча', 'тысячи', 'тысяч'], ['миллион', 'миллиона', 'миллионов'], ['миллиард', 'миллиарда', 'миллиардов'], ['триллион', 'триллиона', 'триллионов']] };
  function shakl(n, f) { var a = n % 100, b = n % 10; if (a > 10 && a < 20) return f[2]; if (b === 1) return f[0]; if (b > 1 && b < 5) return f[1]; return f[2]; }
  function ru3(n, ayol) { var r = [], y = Math.floor(n / 100), o = Math.floor(n % 100 / 10), b = n % 10; if (y) r.push(RU.y[y]); if (o === 1) r.push(RU.t[b]); else { if (o) r.push(RU.o[o]); if (b) r.push((ayol ? RU.f : RU.m)[b]); } return r; }
  function ruSoz(n) { if (n === 0) return 'ноль'; var r = [], q = [], i; while (n > 0) { q.push(n % 1000); n = Math.floor(n / 1000); } for (i = q.length - 1; i >= 0; i--) if (q[i]) { r = r.concat(ru3(q[i], i === 1)); if (RU.s[i]) r.push(shakl(q[i], RU.s[i])); } return r.join(' '); }
  // --- inglizcha
  var EN = { b: ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'], t: ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], o: ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'], s: ['', 'thousand', 'million', 'billion', 'trillion'] };
  function en3(n) { var r = [], y = Math.floor(n / 100), o = Math.floor(n % 100 / 10), b = n % 10; if (y) r.push(EN.b[y] + ' hundred'); if (o === 1) r.push(EN.t[b]); else if (o) r.push(EN.o[o] + (b ? '-' + EN.b[b] : '')); else if (b) r.push(EN.b[b]); return r; }
  function enSoz(n) { if (n === 0) return 'zero'; var r = [], q = [], i; while (n > 0) { q.push(n % 1000); n = Math.floor(n / 1000); } for (i = q.length - 1; i >= 0; i--) if (q[i]) { r = r.concat(en3(q[i])); if (EN.s[i]) r.push(EN.s[i]); } return r.join(' '); }
  function bosh(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function ajrat(v) { v = String(v).replace(/[\s\u00a0']/g, '').replace(',', '.'); if (!/^\d{1,15}(\.\d{0,2})?$/.test(v)) return null; var p = v.split('.'); return { s: Number(p[0]), t: p[1] ? Number((p[1] + '0').slice(0, 2)) : 0 }; }
  function ikki(t) { return ('0' + t).slice(-2); }
  function natija(x) {
    var ti = ikki(x.t);
    return [
      ['uz', 'Özbekça', bosh(uzSoz(x.s, UZ)) + ' ' + UZ.som + ' ' + ti + ' ' + UZ.ti],
      ['uz-Cyrl', 'Ўзбекча', bosh(uzSoz(x.s, OZ)) + ' ' + OZ.som + ' ' + ti + ' ' + OZ.ti],
      ['ru', 'Русский', bosh(ruSoz(x.s)) + ' ' + shakl(x.s, ['сум', 'сума', 'сумов']) + ' ' + ti + ' ' + shakl(x.t, ['тийин', 'тийина', 'тийинов'])],
      ['en', 'English', bosh(enSoz(x.s)) + ' ' + (x.s === 1 ? 'soum' : 'soums') + ' ' + ti + ' ' + (x.t === 1 ? 'tiyin' : 'tiyins')]];
  }
  // --- sahifa
  var may = document.createElement('div'); may.className = 'ox-may';
  var lab = document.createElement('label'); lab.className = 'kl-gs'; lab.setAttribute('for', 'ssoz-i');
  lab.textContent = T('Summa (tiyin bölsa — vergul bilan)', 'Сумма (тийин бўлса — вергул билан)', 'Сумма (тийины — через запятую)', 'Amount (tiyin after a comma)');
  var kut = document.createElement('div'); kut.className = 'ox-iw';
  var inp = document.createElement('input'); inp.id = 'ssoz-i'; inp.type = 'text'; inp.className = 'ox-kirit'; inp.inputMode = 'decimal'; inp.autocomplete = 'off'; inp.placeholder = '1 250 000,50';
  var bir = document.createElement('span'); bir.className = 'ox-som'; bir.textContent = T('söm', 'сўм', 'сум', 'UZS');
  kut.appendChild(inp); kut.appendChild(bir); may.appendChild(lab); may.appendChild(kut);
  var out = document.createElement('div'); out.className = 'ssoz-n';
  K.appendChild(may); K.appendChild(out);
  function chiz() {
    var x = ajrat(inp.value); out.innerHTML = '';
    if (!inp.value.trim()) { var b = document.createElement('p'); b.className = 'kl-bos'; b.textContent = T('Summani kiriting — natija darhol çiqadi.', 'Суммани киритинг — натижа дарҳол чиқади.', 'Введите сумму — результат появится сразу.', 'Enter an amount — the result appears at once.'); out.appendChild(b); return; }
    if (!x) { var e = document.createElement('p'); e.className = 'kl-bos'; e.textContent = T('Faqat raqam kiriting: masalan, 1 250 000 yoki 1250000,50.', 'Фақат рақам киритинг: масалан, 1 250 000 ёки 1250000,50.', 'Введите только число: например, 1 250 000 или 1250000,50.', 'Enter digits only: for example, 1 250 000 or 1250000,50.'); out.appendChild(e); return; }
    natija(x).forEach(function (r) {
      var q = document.createElement('div'); q.className = 'ssoz-q';
      var t = document.createElement('span'); t.className = 'ssoz-t'; t.textContent = r[1];
      var m = document.createElement('p'); m.className = 'ssoz-m'; m.lang = r[0]; m.textContent = r[2];
      var c = document.createElement('button'); c.type = 'button'; c.className = 'mn-c'; c.textContent = T('Nusxa', 'Нусха', 'Копировать', 'Copy');
      c.addEventListener('click', function () { var a = c.textContent; if (navigator.clipboard) navigator.clipboard.writeText(r[2]).then(function () { c.classList.add('ok'); c.textContent = '✓'; setTimeout(function () { c.classList.remove('ok'); c.textContent = a; }, 1400); }); });
      q.appendChild(t); q.appendChild(m); q.appendChild(c); out.appendChild(q);
    });
  }
  inp.addEventListener('input', function () {   // minglarni bo'sh joy bilan ajratish
    var v = inp.value, m = v.replace(/[^\d,.]/g, '').replace('.', ','), q = m.split(','), b = q[0].replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    var yangi = b + (q.length > 1 ? ',' + q[1].slice(0, 2) : ''); if (yangi !== v) inp.value = yangi; chiz(); });
  chiz();
  window.__summaSoz = function (v) { var x = ajrat(v); return x ? natija(x).map(function (r) { return r[2]; }) : null; };   // nazorat uchun
})();

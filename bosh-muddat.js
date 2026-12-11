/* THE HISOBCHI bosh sahifasi: "yaqin soliq muddatlari" varag'i.
   Muddatlar worker'dagi /kalendar dan olinadi (soliq kalendari bilan bir manba, dam olish kunlariga surilgan).
   Korxona profili soliq kalendarida tanlangan bo'lsa (th-kalendar), o'shanga moslanadi. */
(function () {
  'use strict';
  var V = document.getElementById('muddat'); if (!V || !window.thSor) return;
  var R = document.getElementById('md-r'), SAR = document.getElementById('md-sar'), BUG = document.getElementById('md-bugun');
  var OY_UZ = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  var OY_UZB = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
  var OY_RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var OY_RUB = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  var ru = document.documentElement.lang === 'ru';
  function yangi(s) {
    return String(s).split(/(JShDS|MChJ|YaTT|INPS|QQS|BHMS)/).map(function (q, i) {
      return i % 2 ? q : q.replace(/O‘/g, 'Ö').replace(/o‘/g, 'ö').replace(/G‘/g, 'Ğ').replace(/g‘/g, 'ğ').replace(/SH/g, 'Ş').replace(/Sh/g, 'Ş').replace(/sh/g, 'ş').replace(/CH/g, 'Ç').replace(/Ch/g, 'Ç').replace(/ch/g, 'ç');
    }).join('');
  }
  function yoz(el, uz, r) {
    var y = document.documentElement.getAttribute('data-til');
    el.setAttribute('data-uz', uz); el.setAttribute('data-ru', r);
    el.textContent = ru ? r : (y === 'oz' && window.thKir ? window.thKir(uz) : (y === 'uz' && window.thLat ? window.thLat(uz) : uz));
  }
  function e(t, c) { var x = document.createElement(t); if (c) x.className = c; return x; }
  function kun(s) { var p = s.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }

  var es = {}; try { es = JSON.parse(localStorage.getItem('th-kalendar') || '{}') || {}; } catch (x) {}
  var bugun = new Date(Date.now() + 5 * 3600e3), Y = bugun.getUTCFullYear(), M = bugun.getUTCMonth() + 1;
  function oyS(y, m) { return y + '-' + (m < 10 ? '0' : '') + m; }
  function sor(oy, rj) {
    var u = new URLSearchParams({ rejim: rj, xodim: es.xodim != null ? es.xodim : 1, mulk: es.mulk != null ? es.mulk : 0, oy: oy });
    return window.thSor('/kalendar?' + u.toString(), { method: 'GET' }).then(function (r) { if (!r.ok) throw r.status; return r.json(); });
  }
  var keyin = M === 12 ? oyS(Y + 1, 1) : oyS(Y, M + 1);
  var RJ = es.rejim === 'qqs' || es.rejim === 'aylanma' ? [es.rejim] : ['qqs', 'aylanma'], so = [];
  RJ.forEach(function (rj) { so.push(sor(oyS(Y, M), rj)); so.push(sor(keyin, rj)); });
  Promise.all(so).then(function (j) {
    var b = j[0].bugun || bugun.toISOString().slice(0, 10), tB = kun(b), kor = {}, hammasi = [];
    j.forEach(function (x) { (x.muddatlar || []).forEach(function (m) { var k = m.sana + m.uz; if (!kor[k] && m.sana >= b) { kor[k] = 1; hammasi.push(m); } }); });
    hammasi.sort(function (a, c) { return a.sana < c.sana ? -1 : a.sana > c.sana ? 1 : 0; });
    var uch = hammasi.slice(0, 3); if (!uch.length) throw 'bosh';
    var bd = b.split('-');
    yoz(BUG, 'Bugun: ' + (+bd[2]) + '-' + OY_UZ[+bd[1] - 1], 'Сегодня: ' + (+bd[2]) + ' ' + OY_RU[+bd[1] - 1]);
    var oylar = {}; uch.forEach(function (m) { oylar[m.sana.slice(0, 7)] = 1; });
    var bitta = Object.keys(oylar).length === 1, om = +uch[0].sana.slice(5, 7) - 1;
    if (bitta) yoz(SAR, OY_UZB[om] + ' muddatlari', 'Сроки: ' + OY_RUB[om].toLowerCase());
    R.textContent = '';
    uch.forEach(function (m) {
      var li = e('li'), d = e('span', 'kun'), mt = e('div', 'md-m'), bb = e('b'), sm = e('small'), q = e('span', 'qol');
      d.textContent = +m.sana.slice(8, 10); var oyk = e('small'), mi = +m.sana.slice(5, 7) - 1; yoz(oyk, OY_UZ[mi], OY_RU[mi]); d.appendChild(oyk);
      var uz = yangi(m.uz).split(' — '), r = String(m.ru).split(' — ');
      var asosUz = uz[0].replace(/ hisoboti va töl[oö]vi/, '').replace(/ va badallari/, ''), asosRu = r[0].replace(/: отчёт и уплата/, '').replace(/ и взносы/, '');
      var dUz = (uz[1] || '').replace(/^\d{4}-yil /, ''), dRu = (r[1] || '').replace(/ \d{4} г\.$/, '');
      if (m.surildi) { var a = m.asl.split('-'); dUz += ', ' + (+a[2]) + '-' + OY_UZ[+a[1] - 1] + 'dan surildi'; dRu += ', перенесено с ' + (+a[2]) + ' ' + OY_RU[+a[1] - 1]; }
      yoz(bb, asosUz, asosRu); yoz(sm, dUz.charAt(0).toUpperCase() + dUz.slice(1), dRu.charAt(0).toUpperCase() + dRu.slice(1));
      var n = Math.round((kun(m.sana) - tB) / 864e5);
      if (n === 0) yoz(q, 'Bugun', 'Сегодня'); else if (n === 1) yoz(q, 'Ertaga', 'Завтра');
      else yoz(q, n + ' kun qoldi', 'Осталось ' + n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'день' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'дня' : 'дней')));
      if (n <= 5) q.classList.add('yaqin');
      mt.appendChild(bb); mt.appendChild(sm); li.appendChild(d); li.appendChild(mt); li.appendChild(q); R.appendChild(li);
    });
    var K5 = document.getElementById('v5k'), m0 = uch[0];
    if (K5 && m0) {
      var a0 = yangi(m0.uz).split(' — ')[0].replace(/ hisoboti va töl[oö]vi/, '').replace(/ va badallari/, ''), r0 = String(m0.ru).split(' — ')[0].replace(/: отчёт и уплата/, '').replace(/ и взносы/, ''), mi0 = +m0.sana.slice(5, 7) - 1;
      var sn = K5.querySelector('.bs5-son'), b2 = K5.querySelector('.bs5-b2'), i5 = K5.querySelector('.bs5-i');
      if (sn) sn.textContent = +m0.sana.slice(8, 10); if (b2) yoz(b2, OY_UZ[mi0], OY_RU[mi0]); if (i5) yoz(i5, a0, r0);
    }
    V.setAttribute('data-hol', 'tayyor');
  }).catch(function () { V.setAttribute('data-hol', 'xato'); });
})();

/* THE HISOBCHI bosh sahifasi («eshik», 2026-12-12): «Soliq kalendari» kartochkasida eng yaqin muddat.
   Manba — worker'dagi /kalendar (soliq kalendari bilan bir xil). Korxona profili tanlangan bo'lsa (th-kalendar), o'shanga moslanadi.
   Yuklanmasa — kartochkadagi oddiy yozuv («Har oy yangilanadi») qoladi. */
(function () {
  'use strict';
  var K = document.getElementById('es-kal'); if (!K || !window.thSor) return;
  var M_ = K.querySelector('.es-mt'); if (!M_) return;
  var OY_UZ = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  var OY_RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var ru = /^(ru|en)$/.test(document.documentElement.lang);
  function yoz(el, uz, r) {
    var y = document.documentElement.getAttribute('data-til');
    el.setAttribute('data-uz', uz); el.setAttribute('data-ru', r);
    el.textContent = ru ? r : (y === 'oz' && window.thKir ? window.thKir(uz) : (y === 'uz' && window.thLat ? window.thLat(uz) : uz));
  }
  var es = {}; try { es = JSON.parse(localStorage.getItem('th-kalendar') || '{}') || {}; } catch (x) {}
  var b = new Date(Date.now() + 5 * 3600e3), Y = b.getUTCFullYear(), M = b.getUTCMonth() + 1, bugun = b.toISOString().slice(0, 10);
  function oyN(n) { var m = M + n, y = Y + Math.floor((m - 1) / 12); m = (m - 1) % 12 + 1; return y + '-' + (m < 10 ? '0' : '') + m; }
  function sor(oy, rj) {
    var u = new URLSearchParams({ rejim: rj, xodim: es.xodim != null ? es.xodim : 1, mulk: es.mulk != null ? es.mulk : 0, oy: oy });
    return window.thSor('/kalendar?' + u.toString(), { method: 'GET' }).then(function (r) { if (!r.ok) throw r.status; return r.json(); });
  }
  var rejimlar = (es.rejim === 'qqs' || es.rejim === 'aylanma') ? [es.rejim] : ['aylanma', 'qqs'], so = [];
  rejimlar.forEach(function (rj) { so.push(sor(oyN(0), rj)); so.push(sor(oyN(1), rj)); });
  Promise.all(so).then(function (j) {
    var bg = (j[0] && j[0].bugun) || bugun, eng = null;
    j.forEach(function (x) { (x.muddatlar || []).forEach(function (m) { if (m.sana >= bg && (!eng || m.sana < eng)) eng = m.sana; }); });
    if (!eng) return;
    var d = +eng.slice(8, 10), mi = +eng.slice(5, 7) - 1;
    var n = Math.round((Date.UTC(+eng.slice(0, 4), mi, d) - Date.UTC(+bg.slice(0, 4), +bg.slice(5, 7) - 1, +bg.slice(8, 10))) / 864e5);
    var qu = n === 0 ? ' (bugun)' : n === 1 ? ' (ertaga)' : '', qr = n === 0 ? ' (сегодня)' : n === 1 ? ' (завтра)' : '';
    yoz(M_, 'Keyingi muddat: ' + d + '-' + OY_UZ[mi] + qu, 'Ближайший срок: ' + d + ' ' + OY_RU[mi] + qr);
    K.classList.add('es-jonli');
  }).catch(function () { /* oddiy yozuv qoladi */ });
})();

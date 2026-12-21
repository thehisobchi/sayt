/* THE HISOBCHI sayti: asosiy raqamlar (asosiy-raqamlar.html). Markaziy bank stavkasi, eng kam ish haqi va o'rtacha oylik
   worker'dagi /malumot dan (taqvim.js 'th-malumot' hodisasi) jonli yangilanadi; qolgani sahifaning o'zida. */
(function () {
  'use strict';
  if (!document.querySelector('[data-jonli]')) return;
  function som(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  var OU = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  var OR = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  function uzS(s) { var d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return d ? d[1] + '-yil ' + (+d[3]) + '-' + OU[+d[2] - 1] : ''; }
  function ruS(s) { var d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return d ? (+d[3]) + ' ' + OR[+d[2] - 1] + ' ' + d[1] + ' года' : ''; }
  function izoh(dd, uz, ru) {
    var dt = dd.parentNode.querySelector('dt'), sm = dt && dt.querySelector('small'); if (!sm) return;
    sm.setAttribute('data-uz', uz); sm.setAttribute('data-ru', ru); var y = document.documentElement.getAttribute('data-til'); sm.textContent = /^(ru|en)$/.test(document.documentElement.lang) ? ru : (y === 'oz' && window.thKir ? window.thKir(uz) : (y === 'uz' && window.thLat ? window.thLat(uz) : uz));
  }
  function qoy(m) {
    if (!m) return;
    var st = document.querySelector('[data-jonli="stavka"]'), mh = document.querySelector('[data-jonli="mhtekm"]'), or = document.querySelector('[data-jonli="ortacha"]');
    if (st && m.stavka > 0) { st.textContent = String(m.stavka).replace('.', ',') + '%'; if (m.stavka_sana) izoh(st, uzS(m.stavka_sana) + 'dan; penya hisobida qöllanadi', 'с ' + ruS(m.stavka_sana) + '; применяется при расчёте пени'); }
    if (mh && m.mhtekm && m.mhtekm.length) { var bugun = new Date().toISOString().slice(0, 10), q = null; m.mhtekm.forEach(function (x) { if (x[0] <= bugun && (!q || x[0] > q[0])) q = x; }); if (q) { mh.firstChild.textContent = som(q[1]) + ' '; izoh(mh, uzS(q[0]) + 'dan', 'с ' + ruS(q[0])); } }
    if (or && m.ortacha > 0) { or.firstChild.textContent = som(m.ortacha) + ' '; if (m.ortacha_sana) izoh(or, uzS(m.ortacha_sana) + ' holati', 'на ' + ruS(m.ortacha_sana)); }
  }
  if (window.TH_MALUMOT) qoy(window.TH_MALUMOT);
  document.addEventListener('th-malumot', function (e) { qoy(e.detail); });
})();

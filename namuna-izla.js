/* Hujjat namunalari: ro'yxat ichida qidirish (har uch o'zbek yozuvi va rus tilida). */
(function () {
  'use strict';
  var I = document.getElementById('hn2-izla'); if (!I) return;
  var S = document.querySelector('.hn2-son'), L = [].slice.call(document.querySelectorAll('.hn2-r li')), G = [].slice.call(document.querySelectorAll('.hn2-g')), B = document.getElementById('hn2-bosh');
  function nor(s) {
    return String(s).toLowerCase().replace(/[‘’'ʻ`ʼ]/g, '').replace(/ö/g, 'o').replace(/ğ/g, 'g').replace(/ş/g, 'sh').replace(/ç/g, 'ch').replace(/\s+/g, ' ');
  }
  var Q = L.map(function (li) { return nor(li.getAttribute('data-q')); });
  I.addEventListener('input', function () {
    var q = nor(I.value.trim()), n = 0;
    L.forEach(function (li, i) { var ok = !q || Q[i].indexOf(q) >= 0; li.hidden = !ok; if (ok) n++; });
    G.forEach(function (g) { g.hidden = !g.querySelector('li:not([hidden])'); });
    if (B) B.hidden = n > 0;
    if (S) S.textContent = S.textContent.replace(/\d+/, n);
  });
})();

/* THE HISOBCHI — Qonunchilik: kodeks mundarijasida modda raqami yoki nomi bo'yicha qidiruv (2026-12-24).
   Ro'yxat qonun-<kalit>.json dan olinadi: [[raqam, nom, sahifa], …]. Matn DOM ga faqat textContent orqali qo'yiladi. */
(function () {
  var q = document.getElementById('qn-q'); if (!q) return;
  var nat = document.getElementById('qn-nat'), yoq = document.getElementById('qn-yoq'), mund = document.getElementById('qn-mund');
  var k = q.getAttribute('data-k'), idx = null, kutmoqda = false;
  function sodda(s) { return String(s).toLowerCase().replace(/[ʻʼ‘’'`]/g, '').replace(/ё/g, 'е').replace(/\s+/g, ' ').trim(); }
  function yukla() {   // ro'yxat bir marta olinadi; kelgach, o'sha paytdagi so'rov bo'yicha natija chiziladi
    if (idx) return chiz(); if (kutmoqda) return; kutmoqda = true;
    fetch(q.getAttribute('data-idx'), { credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : []; })
      .then(function (j) { idx = (Array.isArray(j) ? j : []).map(function (x) { return [String(x[0]), String(x[1]), Number(x[2]) || 1, sodda(x[1])]; }); })
      .catch(function () { idx = []; })
      .then(function () { kutmoqda = false; chiz(); });
  }
  function chiz() {
    var s = sodda(q.value); nat.textContent = '';
    if (!s) { nat.hidden = true; yoq.hidden = true; mund.hidden = false; return; }
    var raqam = /^\d+([.^-]\d+)?$/.test(s) ? s.replace(/[.-]/, '^') : null, top = [];
    for (var i = 0; i < idx.length && top.length < 60; i++) {
      var x = idx[i];
      if (raqam ? (x[0] === raqam || x[0].indexOf(raqam) === 0) : x[3].indexOf(s) >= 0) top.push(x);
    }
    if (raqam) top.sort(function (a, b) { return (a[0] === raqam ? 0 : 1) - (b[0] === raqam ? 0 : 1); });
    top.forEach(function (x) {
      var li = document.createElement('li'), a = document.createElement('a'), n = document.createElement('span');
      a.href = 'qonun-' + k + '-' + x[2] + '.html#m' + x[0].replace('^', '-');
      n.className = 'qm-n'; n.textContent = x[0].replace('^', '.'); a.appendChild(n); a.appendChild(document.createTextNode(' ' + x[1]));
      li.appendChild(a); nat.appendChild(li);
    });
    nat.hidden = !top.length; yoq.hidden = !!top.length; mund.hidden = true;
  }
  q.addEventListener('input', yukla);
  q.addEventListener('focus', yukla);
})();
/* Modda havolasi (#m237) bilan kelganda o'sha modda ajratib ko'rsatiladi — CSS :target orqali; bu yerda kod kerak emas. */
/* Qonunlar ro'yxati (qonun-royxat.html): nom, raqam yoki yil bo'yicha qidiruv — sahifadagi tayyor ro'yxat ustida, serverga so'rovsiz. */
(function () {
  var q = document.getElementById('ql-q'), ql = document.getElementById('ql'); if (!q || !ql) return;
  var yoq = document.getElementById('ql-yoq'), li = null, vaqt = 0;
  function sodda(s) { return String(s).toLowerCase().replace(/[ʻʼ‘’'`]/g, '').replace(/ё/g, 'е').replace(/\s+/g, ' ').trim(); }
  function chiz() {
    if (!li) li = Array.prototype.map.call(ql.querySelectorAll('li'), function (x) { return [x, sodda(x.getAttribute('data-q') || '')]; });
    var s = sodda(q.value).split(' ').filter(Boolean), n = 0;
    li.forEach(function (x) { var k = s.every(function (w) { return x[1].indexOf(w) >= 0; }); x[0].hidden = !k; if (k) n++; });
    Array.prototype.forEach.call(ql.querySelectorAll('section'), function (b) { b.hidden = !b.querySelector('li:not([hidden])'); });
    yoq.hidden = n > 0;
  }
  q.addEventListener('input', function () { clearTimeout(vaqt); vaqt = setTimeout(chiz, 120); });
})();

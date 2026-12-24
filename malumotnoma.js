/* THE HISOBCHI — Ma'lumotnoma sahifasi (2026-12-22): qidiruv (banklar, filiallar, idoralar) va rekvizitni nusxalash. */
(function () {
  'use strict';
  // Havola #kalit bilan kelgan bo'lsa (sayt qidiruvidan) — o'sha qator ochiladi va ko'rinadigan joyga keltiriladi
  function hashOch() { try { var h = decodeURIComponent(location.hash.slice(1)); if (!/^[a-z0-9-]+$/.test(h)) return; var d = document.getElementById(h); if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView({ block: 'center' }); } } catch (e) { /* shart emas */ } }
  hashOch(); window.addEventListener('hashchange', hashOch);
  var q = document.getElementById('mn-q'); if (!q) return;
  var V = '';   // bank sahifasi: tanlangan viloyat
  var K = Array.prototype.slice.call(document.querySelectorAll('.mn-k:not(.mn-kf), .sk-m')), F = Array.prototype.slice.call(document.querySelectorAll('.mn-kf')), yoq = document.getElementById('mn-yoq');
  function norm(s) { return String(s || '').toLowerCase().replace(/[‘’ʻʼ'`"“”]/g, '').replace(/\s+/g, ' ').trim(); }
  q.addEventListener('input', function () {
    var v = norm(q.value), n = 0;
    K.forEach(function (k) { var ok = !v || norm(k.getAttribute('data-q') + ' ' + k.textContent).indexOf(v) !== -1; k.hidden = !ok; if (ok) n++; });
    F.forEach(function (g) {   // filiallar: bank nomi mos kelsa — hammasi, aks holda faqat mos qatorlar; topilsa guruh ochiladi
      var bank = !v || norm(g.getAttribute('data-q')).indexOf(v) !== -1, m = 0;
      Array.prototype.forEach.call(g.querySelectorAll('.mn-f'), function (r) { var ok = bank || norm(r.getAttribute('data-q') + ' ' + r.textContent).indexOf(v) !== -1; r.hidden = !ok; if (ok) m++; });
      g.hidden = !!v && !m; if (m) n++;
      if (v && m && !bank) g.open = true; else if (!v) g.open = false;
    });
    // bank sahifasidagi filiallar
    Array.prototype.forEach.call(document.querySelectorAll('.mn-fl2 .mn-f'), function (r) { var ok = (!V || r.getAttribute('data-v') === V) && (!v || norm(r.getAttribute('data-q') + ' ' + r.textContent).indexOf(v) !== -1); r.hidden = !ok; if (ok) n++; });
    // Banklar sahifasi: istalgan MFO (bosh ofis yoki filial) — natijalar ro'yxati
    var nat = document.getElementById('mn-nat');
    if (nat) {
      var c = 0;
      Array.prototype.forEach.call(nat.querySelectorAll('.mn-nr'), function (r) { var ok = v.length >= 2 && c < (+nat.getAttribute('data-max') || 12) && norm(r.getAttribute('data-q') + ' ' + r.textContent).indexOf(v) !== -1; r.hidden = !ok; if (ok) c++; });
      nat.hidden = !c; n += c;
    }
    if (yoq) yoq.hidden = !v || n > 0;
    var hub = document.querySelector('.mn-hub'); if (hub && document.getElementById('mn-nat')) hub.hidden = v.length >= 2;
    Array.prototype.forEach.call(document.querySelectorAll('.mn-g'), function (g) { g.hidden = !!v && !g.querySelector('.mn-k:not([hidden])'); });
  });
  // Guruh tugmachalari (davlat idoralari): bittasi tanlansa — faqat o'sha guruh
  var G = '';
  function guruh() {
    if (q.value.trim() && G) { G = ''; Array.prototype.forEach.call(document.querySelectorAll('.mn-chip'), function (x) { var on = !x.getAttribute('data-g'); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }   // qidiruv doim hamma guruhdan izlaydi
    Array.prototype.forEach.call(document.querySelectorAll('.mn-idl .mn-g'), function (g) { if (G && g.getAttribute('data-g') !== G) g.hidden = true; }); }
  Array.prototype.forEach.call(document.querySelectorAll('.mn-chip:not(.mn-vc)'), function (b) {
    b.addEventListener('click', function () {
      G = b.getAttribute('data-g') || ''; if (G) q.value = '';
      Array.prototype.forEach.call(document.querySelectorAll('.mn-chip'), function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      q.dispatchEvent(new Event('input'));
    });
  });
  q.addEventListener('input', guruh);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.mn-c'); if (!b || b.classList.contains('mn-cr')) return;
    var t = b.getAttribute('data-c'), asl = b.textContent;
    function tayyor() { b.classList.add('ok'); b.textContent = '✓'; setTimeout(function () { b.classList.remove('ok'); b.textContent = asl; }, 1400); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(tayyor, function () {});
  });
  // Bank rekvizitlari — bitta bosishda (nomi, MFO, STIR, manzil), sahifa tilida
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.mn-cr'); if (!b) return;
    var bs = b.closest('.mn-bs'), qat = [];
    Array.prototype.forEach.call(bs.querySelectorAll('[data-rk]'), function (r) {
      var dd = r.querySelector('dd').cloneNode(true);
      Array.prototype.forEach.call(dd.querySelectorAll('button, .mn-x'), function (x) { x.remove(); });
      qat.push(r.querySelector('dt').textContent.trim() + ': ' + dd.textContent.replace(/\s+/g, ' ').trim());
    });
    var asl = b.innerHTML;
    function tayyor() { b.classList.add('ok'); b.textContent = '✓'; setTimeout(function () { b.classList.remove('ok'); b.innerHTML = asl; }, 1600); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(qat.join('\n')).then(tayyor, function () {});
  });
  Array.prototype.forEach.call(document.querySelectorAll('.mn-vc'), function (b) {
    b.addEventListener('click', function () {
      V = b.getAttribute('data-v') || '';
      Array.prototype.forEach.call(document.querySelectorAll('.mn-vc'), function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      q.dispatchEvent(new Event('input'));
    });
  });
})();

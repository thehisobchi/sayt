/* THE HISOBCHI sayti: sayt egasi uchun arizalar boshqaruvi (boshqaruv.html#arizalar) — arizani chiqarish yoki rad etish,
   hamkor shikoyatlari (pulni qaytarish) va hamyonni qo'lda to'ldirish (UzQR API ulanguncha). sayt.js dan OLDIN ulanadi. */
(function () {
  'use strict';
  var J = document.getElementById('bosh-ariza'), Y = (window.TH_HAMKOR || {}).yonalish || {};
  if (!J) return;
  var D = null, xabar = '', HK = [];
  function el(tag, cls, matn) { var e = document.createElement(tag); if (cls) e.className = cls; if (matn != null) e.textContent = matn; return e; }
  function belgi() { try { return localStorage.getItem('thKab') || ''; } catch (e) { return ''; } }
  function sor(yol, tana) {
    var o = { method: tana ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + belgi() } }; if (tana) { o.headers['content-type'] = 'application/json'; o.body = JSON.stringify(tana); }
    return window.thSor(yol, o).then(function (r) { return r.json().then(function (j) { j._kod = r.status; return j; }); });
  }
  function som(n) { return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function sana(ms) { var d = new Date(ms); return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  var HOLAT = { korikda: '🟡 Körib chiqish kerak', ochiq: '🟢 Hamkorlarga chiqdi', yopildi: '⚪ Yopildi', rad: '🔴 Rad etildi' };
  function yukla() { if (!belgi()) return; if (!HK.length) sor('/admin/arizalar').then(function (j) { HK = (j.arizalar || []).filter(function (h) { return h.holat === 'tasdiq' && !h.egasi; }); chiz(); }).catch(function () {}); sor('/admin/arizalar-m').then(function (j) { D = j._kod === 200 ? j : null; chiz(); }).catch(function () {}); }
  function amal(yol, tana, b) { b.disabled = true; sor(yol, tana).then(function (j) { xabar = j.ok ? (j.yuborildi != null ? 'Chiqarildi: ' + j.yuborildi + ' ta hamkorga xabar ketdi.' : 'Bajarildi.') : 'Xato: ' + (j.xato || j._kod); yukla(); }).catch(function () { b.disabled = false; }); }
  function chiz() {
    J.textContent = ''; if (!D) return;
    var q = el('div', 'qut'); q.id = 'arizalar';
    q.appendChild(el('h2', '', 'Mijozlar arizalari'));
    if (xabar) q.appendChild(el('p', 'ar-ok', xabar));
    var kut = D.arizalar.filter(function (a) { return a.holat === 'korikda'; }).length;
    q.appendChild(el('p', 'kich-izoh', 'Körib chiqishni kutmoqda: ' + kut + ' ta. Chiqarilgan ariza shu yönalishdagi barcha tasdiqlangan hamkorlarga Telegram orqali boradi (mijoz raqamisiz).'));
    if (!D.arizalar.length) q.appendChild(el('p', 'ar-bosh', 'Hozircha ariza yöq.'));
    D.arizalar.forEach(function (a) {
      var k = el('div', 'ar-k' + (a.holat === 'korikda' ? ' kut' : ''));
      var t = el('div', 'ar-t'); t.appendChild(el('span', 'ar-y', '№' + a.id + ' · ' + ((Y[a.yonalish] || {}).nom || a.yonalish))); t.appendChild(el('span', '', HOLAT[a.holat] || a.holat)); t.appendChild(el('span', 'ar-v', sana(a.yaratildi)));
      k.appendChild(t);
      k.appendChild(el('p', 'ar-q', [a.korxona, a.hudud, a.onlayn ? 'onlayn ham' : '', a.muddat ? 'muddat: ' + a.muddat : '', a.byudjet ? 'byudjet: ' + som(a.byudjet) + ' söm' : ''].filter(Boolean).join(' · ')));
      k.appendChild(el('p', 'ar-i', a.izoh));
      k.appendChild(el('p', 'ar-q', 'Mijoz: ' + (a.ism || '—') + (a.telefon ? ', ' + a.telefon : '') + (a.holat !== 'korikda' ? ' · ochganlar: ' + (3 - a.joy) + '/3' : '')));
      if (a.sabab) k.appendChild(el('p', 'kich-izoh', 'Sabab: ' + a.sabab));
      if (a.holat === 'korikda') {
        var p = el('div', 'ar-p'), c = el('button', 'tugma asosiy', 'Hamkorlarga chiqarish'), r = el('button', 'kich', 'Rad etish');
        c.type = r.type = 'button';
        c.addEventListener('click', function () { amal('/admin/ariza/qaror', { id: a.id, qaror: 'chiqar' }, c); });
        r.addEventListener('click', function () { var s = prompt('Rad etish sababi (mijozga körinmaydi):', 'Soxta yoki mavzuga aloqasiz'); if (s === null) return; amal('/admin/ariza/qaror', { id: a.id, qaror: 'rad', sabab: s }, r); });
        p.appendChild(c); p.appendChild(r); k.appendChild(p);
      }
      q.appendChild(k);
    });
    if (D.shikoyatlar.length) {
      q.appendChild(el('h3', '', 'Hamkorlar shikoyatlari'));
      D.shikoyatlar.forEach(function (s) {
        var k = el('div', 'ar-k' + (s.shikoyat_holat === 'kutmoqda' ? ' kut' : ''));
        k.appendChild(el('p', 'ar-q', 'Ariza №' + s.ariza_id + ' · ' + s.nom + ' · tölagan: ' + (s.narx ? som(s.narx) + ' söm' : 'bepul ochish')));
        k.appendChild(el('p', 'ar-i', '«' + s.shikoyat + '»'));
        if (s.shikoyat_holat === 'kutmoqda') {
          var p = el('div', 'ar-p'), y = el('button', 'tugma asosiy', 'Asosli — qaytarish'), n = el('button', 'kich', 'Asossiz');
          y.type = n.type = 'button';
          y.addEventListener('click', function () { amal('/admin/ariza/qaytar', { id: s.id, qaror: 'qaytar' }, y); });
          n.addEventListener('click', function () { amal('/admin/ariza/qaytar', { id: s.id, qaror: 'rad' }, n); });
          p.appendChild(y); p.appendChild(n); k.appendChild(p);
        } else k.appendChild(el('p', 'kich-izoh', s.shikoyat_holat === 'qaytarildi' ? 'Qaytarilgan' : 'Rad etilgan'));
        q.appendChild(k);
      });
    }
    // har oy beriladigan bepul ochishlar
    q.appendChild(el('h3', '', 'Har oy beriladigan bepul arizalar'));
    q.appendChild(el('p', 'kich-izoh', 'Har oyning 1-sanasida har bir hamkorning bepul ochishlari shu songa tiklanadi (ishlatilmagani keyingi oyga ötmaydi). Hozir: ' + (D.bepul != null ? D.bepul : 3) + ' ta.'));
    var bf = el('div', 'ar-p'), bi = el('input'), bb = el('button', 'kich t2', 'Saqlash'); bi.inputMode = 'numeric'; bi.size = 4; bi.value = D.bepul != null ? D.bepul : 3; bb.type = 'button';
    bb.addEventListener('click', function () { var n = Number(bi.value); if (!(n >= 0 && n <= 50)) return; amal('/admin/ariza/sozlama', { bepul: n }, bb); });
    bf.appendChild(bi); bf.appendChild(bb); q.appendChild(bf);
    // hamyonni qo'lda to'ldirish
    q.appendChild(el('h3', '', 'Hamyonni töldirish (qölda)'));
    q.appendChild(el('p', 'kich-izoh', 'Hamkor tölov qilgandan keyin uni tanlab, summani kiriting. Manfiy summa — tuzatish.'));
    var f = el('div', 'ar-p'), id = el('select'), sm = el('input'), iz = el('input'), b = el('button', 'kich t2', 'Qöshish');
    id.appendChild(el('option', '', 'Hamkorni tanlang')).value = ''; HK.forEach(function (h) { var o = el('option', '', h.nom + ' · ' + (h.shahar || '') + ' · ID ' + h.id); o.value = h.id; id.appendChild(o); }); sm.placeholder = 'Summa, söm'; sm.inputMode = 'numeric'; sm.size = 12; iz.placeholder = 'Izoh (masalan: UzQR, 10.12)'; b.type = 'button';
    b.addEventListener('click', function () { var s = Number(String(sm.value).replace(/[^0-9-]/g, '')); if (!Number(id.value) || !s) return; if (!confirm(id.options[id.selectedIndex].textContent + ' hamyoniga ' + som(s) + ' söm qöshilsinmi?')) return; amal('/admin/hamyon', { id: Number(id.value), summa: s, izoh: iz.value }, b); });
    [id, sm, iz, b].forEach(function (x) { f.appendChild(x); }); q.appendChild(f);
    J.appendChild(q);
    if (location.hash === '#arizalar' && !chiz.kordi) { chiz.kordi = true; q.scrollIntoView({ block: 'start' }); }
  }
  yukla();
})();

/* THE HISOBCHI: sayt egasi paneli — hamkorlar hamyoni va tasdiq belgilari (boshqaruv.html#hamyonlar), 2026-12-13.
   Belgi berish (hujjatlar tekshirilgach) va olib tashlash, hamyonga pulni qo'lda kiritish (UzQR ulanguncha) va tuzatish,
   bir nechta yoki hamma hamkorga bayram bonusi, hamkor hamyoni tarixi (kim kiritgani bilan). Hamma amal jurnalga yoziladi.
   sayt.js dan OLDIN ulanadi. */
(function () {
  'use strict';
  var J = document.getElementById('bosh-hamyon'); if (!J) return;
  var D = null, xabar = '', izla = '', tanlangan = {}, ochiq = {}, tarixlar = {}, bonusKut = false, band = false;
  function el(tag, cls, matn) { var e = document.createElement(tag); if (cls) e.className = cls; if (matn != null) e.textContent = matn; return e; }
  function belgi() { try { return localStorage.getItem('thKab') || ''; } catch (e) { return ''; } }
  function sor(yol, tana) {
    var o = { method: tana ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + belgi() } }; if (tana) { o.headers['content-type'] = 'application/json'; o.body = JSON.stringify(tana); }
    return window.thSor(yol, o).then(function (r) { return r.json().then(function (j) { j._kod = r.status; return j; }); });
  }
  function som(n) { return (n < 0 ? '−' : '') + String(Math.round(Math.abs(n || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function kun(ms) { var d = new Date(ms); return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear(); }
  function vaqt(ms) { var d = new Date(ms); return kun(ms) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function sonOl(inp) { var m = /^\s*-/.test(inp.value) ? -1 : 1; return m * Number(String(inp.value).replace(/\D/g, '')); }
  function sonYoz(inp) { inp.addEventListener('input', function () { var m = /^\s*-/.test(inp.value), v = inp.value.replace(/\D/g, ''); inp.value = (m ? '-' : '') + (v ? Number(v).toLocaleString('ru-RU').replace(/ /g, ' ') : ''); }); }
  var XATO = { summa: 'Summani tekşiring.', sabab: 'Sababini yozing (masalan, «Mustaqillik bayrami»).', tanlanmagan: 'Hamkor tanlanmagan.', manfiy: 'Tuzatiş summasi balansdan katta.', topilmadi: 'Hamkor topilmadi.', 'ruxsat-yoq': 'Ruxsat yöq.' };
  function natija(j, ok) { xabar = j.ok ? ok(j) : 'Xato: ' + (XATO[j.xato] || j.xato || j._kod); }

  function yukla() { if (!belgi()) return; sor('/admin/hamyonlar').then(function (j) { if (j._kod !== 200) return; D = j; chiz(); }).catch(function () {}); }
  function amal(yol, tana, b, ok) { if (band) return; band = true; if (b) b.disabled = true; sor(yol, tana).then(function (j) { band = false; natija(j, ok); yukla(); }).catch(function () { band = false; xabar = 'Tarmoq xatosi.'; chiz(); }); }

  function bonusQator(q) {
    var w = el('div', 'bh-bonus'); w.appendChild(el('b', '', '🎁 Bayram bonusi'));
    var s = el('input'); s.type = 'text'; s.inputMode = 'numeric'; s.placeholder = 'Summa, masalan 10 000'; sonYoz(s);
    var c = el('input'); c.type = 'text'; c.maxLength = 80; c.placeholder = 'Sababi: Mustaqillik bayrami';
    var n = Object.keys(tanlangan).length, hamma = D.hamkorlar.filter(function (h) { return h.holat === 'tasdiq'; }).length;
    var b1 = el('button', 'tugma', n ? 'Tanlanganlarga (' + n + ')' : 'Tanlanganlarga'); b1.type = 'button'; b1.disabled = !n;
    var b2 = el('button', 'tugma asosiy', 'Hamma hamkorlarga (' + hamma + ')'); b2.type = 'button';
    function ber(hammasi, b) {
      var sm = sonOl(s); if (!sm || sm < 1000) { xabar = 'Bonus summasi kamida 1 000 söm.'; chiz(); return; }
      if (c.value.trim().length < 3) { xabar = XATO.sabab; chiz(); return; }
      var k = hammasi ? hamma : n;
      if (bonusKut !== (hammasi ? 'h' : 't')) { bonusKut = hammasi ? 'h' : 't'; b.textContent = 'Tasdiqlaysizmi? ' + k + ' × ' + som(sm) + ' = ' + som(k * sm) + ' söm'; b.classList.add('ogoh'); return; }
      bonusKut = false; amal('/admin/bonus', { hammasi: hammasi, idlar: hammasi ? [] : Object.keys(tanlangan).map(Number), summa: sm, sabab: c.value.trim() }, b, function (j) { tanlangan = {}; return '🎁 Bonus berildi: ' + j.soni + ' ta hamkorga ' + som(sm) + ' sömdan. Har biriga botda xabar ketdi.'; });
    }
    b1.addEventListener('click', function () { ber(false, b1); }); b2.addEventListener('click', function () { ber(true, b2); });
    var f = el('div', 'bh-f'); f.appendChild(s); f.appendChild(c); f.appendChild(b1); f.appendChild(b2); w.appendChild(f);
    w.appendChild(el('p', 'kich-izoh', 'Bonus alohida «bonus» balansga tuşadi (daromad emas), boşqa hamkorga ötkazilmaydi va naqd qilinmaydi.'));
    q.appendChild(w);
  }
  function r(k) { return !!D && (D.ega || (D.ruxsatlar || []).indexOf(k) >= 0); }
  function qator(h) {
    var li = el('li', 'bh-q'), bosh = el('div', 'bh-b');
    var cb = el('input'); cb.type = 'checkbox'; cb.checked = !!tanlangan[h.id]; cb.setAttribute('aria-label', 'Tanlaş: ' + h.nom);
    cb.addEventListener('change', function () { if (cb.checked) tanlangan[h.id] = 1; else delete tanlangan[h.id]; bonusKut = false; chiz(); });
    var nm = el('div', 'bh-nm'); nm.appendChild(el('b', '', h.nom)); nm.appendChild(el('span', '', h.raqam + (h.shahar ? ' · ' + h.shahar : '') + (h.holat !== 'tasdiq' ? ' · ' + ({ kutmoqda: 'tekşiruvda', toxtatilgan: 'töxtatilgan', rad: 'rad etilgan' }[h.holat] || h.holat) : '')));
    var bg = el('span', 'bh-bel ' + (h.faol ? 'faol' : h.tek ? 'tek' : ''), h.faol ? '✓ ' + kun(h.gacha) + ' gaça' + (h.avto ? '' : ' · avto öçiq') : h.tek ? 'Tekşirilgan, pul kutilmoqda' : 'Belgisiz');
    var bl = el('div', 'bh-bal'); bl.appendChild(el('span', '', som(h.asosiy) + ' söm')); if (h.bonus) bl.appendChild(el('span', 'bonus', '+ ' + som(h.bonus) + ' bonus'));
    if (r('bonus')) bosh.appendChild(cb); else bosh.classList.add('bh-b-cbsiz'); bosh.appendChild(nm); bosh.appendChild(bg); bosh.appendChild(bl); li.appendChild(bosh);
    var tg = el('div', 'bh-tug');
    var g = el('button', 'kich', h.tek ? 'Belgini olib taşlaş' : 'Hujjatlar tekşirildi — belgi beriş'); g.type = 'button';
    g.addEventListener('click', function () {
      if (h.tek) { if (ochiq[h.id] !== 'ol') { ochiq[h.id] = 'ol'; chiz(); } return; }
      amal('/admin/galochka', { id: h.id, amal: 'ber' }, g, function (j) { return j.yondi ? '✓ ' + h.nom + ': belgi yondi.' : h.nom + ': belgiga ruxsat berildi. Hamyonda ' + som(D.narx) + ' söm bölganda özi yonadi.'; });
    });
    var p = el('button', 'kich', 'Pul kiritiş'); p.type = 'button'; p.addEventListener('click', function () { ochiq[h.id] = ochiq[h.id] === 'pul' ? 0 : 'pul'; chiz(); });
    var t = el('button', 'kich', ochiq[h.id] === 'tarix' ? 'Tarixni yopiş' : 'Tarix'); t.type = 'button';
    t.addEventListener('click', function () { if (ochiq[h.id] === 'tarix') { ochiq[h.id] = 0; chiz(); return; } ochiq[h.id] = 'tarix'; sor('/admin/hamyon/tarix?id=' + h.id).then(function (j) { tarixlar[h.id] = j.tarix || []; chiz(); }); });
    if (r(h.tek ? 'belgi' : 'hujjat')) tg.appendChild(g); if (r('pul')) tg.appendChild(p); tg.appendChild(t); li.appendChild(tg);
    if (ochiq[h.id] === 'pul') {
      var f = el('div', 'bh-f'), s = el('input'); s.type = 'text'; s.inputMode = 'numeric'; s.placeholder = 'Summa (tuzatiş uçun minus bilan: -5 000)'; sonYoz(s);
      var iz = el('input'); iz.type = 'text'; iz.maxLength = 120; iz.placeholder = 'Izoh: Kartaga ötkazma, 13.12';
      var sb = el('button', 'tugma asosiy', 'Saqlaş'); sb.type = 'button';
      sb.addEventListener('click', function () { var sm = sonOl(s); if (!sm) return; amal('/admin/hamyon', { id: h.id, summa: sm, izoh: iz.value.trim() }, sb, function (j) { ochiq[h.id] = 0; return h.nom + ': ' + (sm > 0 ? '+' : '') + som(sm) + ' söm kiritildi.' + (j.yondi ? ' Belgi yondi.' : '') + (sm > 0 ? ' Hamkorga botda xabar ketdi.' : ''); }); });
      f.appendChild(s); f.appendChild(iz); f.appendChild(sb); li.appendChild(f);
      li.appendChild(el('p', 'kich-izoh', 'Yozuvlar öçirilmaydi: xato kiritilgan summani minus bilan tuzatiş yozuvi qiling.'));
    }
    if (ochiq[h.id] === 'ol') {
      var f2 = el('div', 'bh-f'), sbb = el('input'); sbb.type = 'text'; sbb.maxLength = 200; sbb.placeholder = 'Sababi (hamkorga yuboriladi)';
      var ob = el('button', 'tugma ogoh', 'Belgini olib taşlaş'); ob.type = 'button';
      var bk = el('button', 'kich', 'Bekor qiliş'); bk.type = 'button'; bk.addEventListener('click', function () { ochiq[h.id] = 0; chiz(); });
      ob.addEventListener('click', function () { amal('/admin/galochka', { id: h.id, amal: 'ol', sabab: sbb.value.trim() }, ob, function () { ochiq[h.id] = 0; return h.nom + ': belgi olib taşlandi.'; }); });
      f2.appendChild(sbb); f2.appendChild(ob); f2.appendChild(bk); li.appendChild(f2);
    }
    if (ochiq[h.id] === 'tarix') {
      var tr = tarixlar[h.id]; if (!tr) li.appendChild(el('p', 'kich-izoh', 'Yuklanmoqda…'));
      else if (!tr.length) li.appendChild(el('p', 'kich-izoh', 'Hali yozuv yöq.'));
      else { var u = el('ul', 'hy-tar'); tr.forEach(function (x) { var r = el('li', x.summa < 0 ? 'chiq' : (x.balans === 'bonus' ? 'bonus' : 'kir')), c = el('div');
        c.appendChild(el('b', '', ({ toldirish: 'Töldiriş', bonus: 'Bonus', galochka: 'Tasdiq belgisi', tuzatish: 'Tuzatiş', otkazma: 'Ötkazma' }[x.tur] || x.tur))); if (x.izoh) c.appendChild(el('span', '', x.izoh));
        c.appendChild(el('time', '', vaqt(x.vaqt) + (x.kim_nom ? ' · ' + x.kim_nom : ''))); r.appendChild(c); r.appendChild(el('strong', '', (x.summa < 0 ? '' : '+') + som(x.summa) + (x.balans === 'bonus' ? ' · bonus' : ''))); u.appendChild(r); }); li.appendChild(u); }
    }
    return li;
  }
  function chiz() {
    J.textContent = ''; if (!D) return;
    var q = el('div', 'qut bh'); q.id = 'hamyonlar';
    q.appendChild(el('h2', '', 'Hamyonlar va tasdiq belgilari'));
    var faol = D.hamkorlar.filter(function (h) { return h.faol; }).length, jami = D.hamkorlar.reduce(function (s, h) { return s + h.asosiy; }, 0);
    q.appendChild(el('p', 'kich-izoh', 'Belgisi faol: ' + faol + ' ta · Hamyonlardagi asosiy mablağ: ' + som(jami) + ' söm · Belgi narxi: ' + som(D.narx) + ' söm / 30 kun'));
    if (xabar) q.appendChild(el('p', /^Xato|Tarmoq/.test(xabar) ? 'xato' : 'bh-ok', xabar));
    if (r('bonus')) bonusQator(q);
    var iz = el('input', 'bh-izla'); iz.type = 'search'; iz.placeholder = 'Qidiruv: nomi yoki TH-raqami'; iz.value = izla;
    iz.addEventListener('input', function () { izla = iz.value; var p = iz.selectionStart; chiz(); var y = J.querySelector('.bh-izla'); if (y) { y.focus(); y.setSelectionRange(p, p); } });
    var sb = el('div', 'bh-sar'); sb.appendChild(iz);
    var ko = D.hamkorlar.filter(function (h) { var s = izla.trim().toLowerCase(); return !s || h.nom.toLowerCase().indexOf(s) >= 0 || h.raqam.toLowerCase().indexOf(s.replace(/\s/g, '')) >= 0; });
    var ht = el('label', 'bh-hammasi'), hc = el('input'); hc.type = 'checkbox'; hc.checked = ko.length > 0 && ko.every(function (h) { return tanlangan[h.id]; });
    hc.addEventListener('change', function () { ko.forEach(function (h) { if (hc.checked) tanlangan[h.id] = 1; else delete tanlangan[h.id]; }); bonusKut = false; chiz(); });
    ht.appendChild(hc); ht.appendChild(el('span', '', 'Hammasini belgilaş')); if (r('bonus')) sb.appendChild(ht); q.appendChild(sb);
    var ul = el('ul', 'bh-r'); ko.forEach(function (h) { ul.appendChild(qator(h)); }); q.appendChild(ul);
    if (!ko.length) q.appendChild(el('p', 'kich-izoh', 'Hamkor topilmadi.'));
    J.appendChild(q);
  }
  setInterval(function () { if (!D && belgi()) yukla(); }, 3000);
  yukla();
})();

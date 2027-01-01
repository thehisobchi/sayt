/* THE HISOBCHI Chat — mijoz va mutaxassis yozişuvi (2026-12-31). Server: api.thehisobchi.uz /chat/...
   Xodimlar uçun «Murojaatlar» bölimi — operator paneli (operator.html) şu ilova içida oçiladi. */
(function () {
  'use strict';
  try { if (window.top !== window.self) { document.documentElement.style.display = 'none'; window.top.location = window.location.href; return; } } catch (e) { return; }
  var ILDIZ = document.getElementById('chat'), MATN = window.THCHAT_MATN, XIZ = window.THCHAT_XIZMAT;
  var RANG = ['#3F6476', '#55753A', '#8C6620', '#7A5A8C', '#2E6B5E', '#8C4A3A'];
  function xotira(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  function til() { var t = xotira('til'); return t === 'oz' || t === 'ru' || t === 'en' ? t : 'yn'; }
  var TN = { yn: 0, oz: 1, ru: 2, en: 3 };
  function T(k) { var q = MATN[k]; return q ? q[TN[til()]] : k; }
  function xizmat(k) { return XIZ[k] ? XIZ[k][TN[til()]] : ''; }
  document.documentElement.lang = { yn: 'uz', oz: 'uz-Cyrl', ru: 'ru', en: 'en' }[til()];
  var S = { men: null, ochiq: false, royxat: [], murojaat: 0, qidir: '', faol: 0, bolim: 'suhbat', x: [], yangi: {}, u_oqildi: 0, korindi: 0, blok: '', yana: false, farq: 0, uzildi: false };
  var Q = {}, navbat = {}, blob = {}, BR = 0;

  // ---------- yordamçilar
  function el(t, c, m) { var e = document.createElement(t); if (c) e.className = c; if (m != null) e.textContent = m; return e; }
  function tug(c, m, f) { var b = el('button', c, m); b.type = 'button'; if (f) b.addEventListener('click', f); return b; }
  var IK = { orqa: '<path d="M15 18l-6-6 6-6"/>', sozla: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/>', yana: '<circle cx="12" cy="5" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="19" r="1.4" fill="currentColor"/>', skr: '<path d="M21 11.5l-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9"/>', yub: '<path d="M21 3L10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z"/>', past: '<path d="M6 9l6 6 6-6"/>', fayl: '<path d="M14 3H6v18h12V7zM14 3v4h4"/>', bir: '<path d="M5 12.5l4.5 4.5L19 7"/>', ikki: '<path d="M2 12.5L6.500 17 15 7.500M11.500 16.500l.5.5 9.500-9.500"/>', soat: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>', xato: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.500v.1"/>', yop: '<path d="M6 6l12 12M18 6L6 18"/>', yuk: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', uy: '<path d="M4 11l8-7 8 7v9H4z"/>' };
  function ik(n, w) { var s = el('span'); s.style.display = 'inline-flex'; s.innerHTML = '<svg width="' + (w || 24) + '" height="' + (w || 24) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IK[n] + '</svg>'; return s.firstChild; }
  function ikTug(n, nom, f, c) { var b = tug('ik' + (c ? ' ' + c : ''), null, f); b.setAttribute('aria-label', nom); b.title = nom; b.appendChild(ik(n)); return b; }
  function belgi(w) { var s = el('span'); s.innerHTML = '<svg class="lg" viewBox="0 0 256 256" aria-hidden="true"><rect width="256" height="256" rx="58" fill="#B5366F"/><path d="M62 66H194V166H124L92 198V166H62Z" fill="none" stroke="#F3EFD9" stroke-width="14" stroke-linejoin="round"/><path fill="#F3EFD9" d="M90 94h76v13H90zM90 123h48v13H90z"/></svg>'; return s.firstChild; }
  function kalit() { return xotira('thKab') || ''; }
  function sor(yol, tana, xom) {
    var o = { method: tana != null ? 'POST' : 'GET', headers: {} }; if (tana != null) { o.headers['content-type'] = xom ? 'text/plain' : 'application/json'; o.body = xom ? tana : JSON.stringify(tana); }
    o.headers.authorization = 'Bearer ' + kalit();
    return window.thSor(yol, o).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._kod = r.status; return j; }); });
  }
  var bt; function bildir(m) { var e = document.querySelector('.bild'); if (e) e.remove(); e = el('div', 'bild', m); e.setAttribute('role', 'status'); document.body.appendChild(e); clearTimeout(bt); bt = setTimeout(function () { e.remove(); }, 4500); }
  var XT = { kop: 'x_kop', 'javob-kuting': 'x_javob', ozingiz: 'x_ozingiz', topilmadi: 'x_topilmadi', yopiq: 'yopiq_t', blok: 'blok_u', 'blok-men': 'blok_men', 'hisob-yoq': 'hisob_yoq', 'fayl-tur': 'x_tur', 'fayl-katta': 'x_katta', katta: 'x_katta', joy: 'x_joy', ombor: 'x_ombor' };
  function xatoM(x) { return T(XT[x] || 'x_umumiy'); }
  function ik2(n) { return ('0' + n).slice(-2); }
  function hozir() { return Math.floor(Date.now() / 1000) + S.farq; }
  function soat(t) { var d = new Date(t * 1000); return ik2(d.getHours()) + ':' + ik2(d.getMinutes()); }
  function kunFarq(t) { var a = new Date(hozir() * 1000), b = new Date(t * 1000); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); return Math.round((a - b) / 864e5); }
  function sana(t) { var d = new Date(t * 1000), k = kunFarq(t); return k === 0 ? T('bugun') : k === 1 ? T('kecha') : ik2(d.getDate()) + '.' + ik2(d.getMonth() + 1) + '.' + d.getFullYear(); }
  function qisqaVaqt(t) { return kunFarq(t) === 0 ? soat(t) : sana(t); }
  function hajm(n) { return n < 1024 * 1024 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1).replace('.', til() === 'en' ? '.' : ',') + ' MB'; }
  function avatar(s, c) {
    var ism = s.ism || '?', a = el('div', 'av' + (c ? ' ' + c : '') + (s.onlayn ? ' on' : ''), ism.charAt(0).toUpperCase()), h = 0; for (var i = 0; i < ism.length; i++) h = (h * 31 + ism.charCodeAt(i)) >>> 0; a.style.background = RANG[h % RANG.length]; a.setAttribute('aria-hidden', 'true');
    var u = s.elon_rasm ? window.TH_KABINET.api + '/elon-rasm?v=' + s.elon_rasm : /^https:\/\//.test(s.rasm || '') ? s.rasm : '';
    if (u) { var im = new Image(); im.alt = ''; im.referrerPolicy = 'no-referrer'; im.onload = function () { a.textContent = ''; a.style.background = ''; a.appendChild(im); }; im.src = u; } return a;
  }
  function oyna(nom, qur) {
    var of = el('div', 'of'), on = el('div', 'oyn'), eski = document.activeElement; on.setAttribute('role', 'dialog'); on.setAttribute('aria-modal', 'true'); on.setAttribute('aria-label', nom); on.appendChild(el('h2', '', nom));
    function yop() { of.remove(); document.removeEventListener('keydown', kl, true); if (eski && eski.focus) eski.focus(); }
    function kl(e) { if (e.key === 'Escape') { e.stopPropagation(); yop(); } if (e.key === 'Tab') { var f = [].filter.call(on.querySelectorAll('button,a[href],input,select,textarea'), function (x) { return !x.disabled && x.offsetParent; }); if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } } }
    of.addEventListener('mousedown', function (e) { if (e.target === of) yop(); }); document.addEventListener('keydown', kl, true);
    qur(on, yop); of.appendChild(on); document.body.appendChild(of); var b = on.querySelector('[data-f]') || on.querySelector('button,select,textarea'); if (b) b.focus();
  }
  function sora(nom, matn, tugma, xavf, f) { oyna(nom, function (on, yop) { on.appendChild(el('p', '', matn)); var q = el('div', 'tq'), b = tug('t', T('bekor'), yop); b.setAttribute('data-f', ''); q.appendChild(b); q.appendChild(tug('t' + (xavf ? ' xv' : ' as'), tugma, function () { yop(); f(); })); on.appendChild(q); }); }
  function menyu(x, y, band) {
    var fon = el('div', 'mfon'), m = el('div', 'menyu'); m.setAttribute('role', 'menu'); function yop() { fon.remove(); m.remove(); document.removeEventListener('keydown', kl, true); }
    function kl(e) { var b = [].slice.call(m.children), i = b.indexOf(document.activeElement); if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); yop(); } if (e.key === 'ArrowDown') { e.preventDefault(); b[(i + 1) % b.length].focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); b[(i - 1 + b.length) % b.length].focus(); } }
    band.forEach(function (q) { var b = tug(q[2] || '', q[0], function () { yop(); q[1](); }); b.setAttribute('role', 'menuitem'); m.appendChild(b); });
    fon.addEventListener('mousedown', yop); fon.addEventListener('contextmenu', function (e) { e.preventDefault(); yop(); }); document.body.appendChild(fon); document.body.appendChild(m); document.addEventListener('keydown', kl, true);
    m.style.left = Math.max(8, Math.min(x, innerWidth - m.offsetWidth - 8)) + 'px'; m.style.top = Math.max(8, Math.min(y, innerHeight - m.offsetHeight - 8)) + 'px'; m.firstChild.focus();
  }

  // ---------- kiriş va xato oynalari
  var holatK = '';
  function kirOyna(k) {
    if (holatK === k) return; holatK = k; Q = {}; ILDIZ.textContent = ''; var a = el('div', 'app'), q = el('div', 'kir'); q.appendChild(belgi()); q.appendChild(el('h1', '', 'THE HISOBCHI Chat')); q.appendChild(el('p', '', T(k + '_t')));
    function hv(m, u, f) { var l = el('a', 't as', m); l.href = u; if (f) l.addEventListener('click', f); q.appendChild(l); }
    if (k === 'kir') hv(T('kir'), '/kabinet.html?qayt=thchat');
    if (k === 'tarmoq') q.appendChild(tug('t as', T('qayta'), function () { location.reload(); }));
    if (k === 'yopiq') {
      var p = {}; try { p = JSON.parse(xotira('thMen') || '{}') || {}; } catch (e) {} if (p.email || p.ism) q.appendChild(el('p', '', T('hisob') + (p.email || p.ism)));
      hv(T('xizmatlar'), '/xizmatlar.html'); var b = tug('t', T('boshqa'), function () { xotira('thKab', null); xotira('thMen', null); location.href = '/kabinet.html?qayt=thchat'; }); b.style.marginLeft = '8px'; b.style.marginTop = '8px'; q.appendChild(b);
    }
    a.appendChild(q); ILDIZ.appendChild(a);
  }

  // ---------- asosiy körinişi
  function qobiq() {
    holatK = ''; ILDIZ.textContent = ''; Q = {}; Q.app = el('div', 'app');
    var c = el('section', 'chap'), t = el('header', 'tepa'); t.appendChild(belgi()); t.appendChild(el('b', '', 'THE HISOBCHI Chat')); var kb = el('a', 'ik'); kb.href = '/kabinet.html'; kb.title = T('kabinetga'); kb.setAttribute('aria-label', T('kabinetga')); kb.appendChild(ik('uy')); t.appendChild(kb); t.appendChild(ikTug('sozla', T('sozlama'), sozlama)); c.appendChild(t);
    Q.uz = el('div', 'uz', T('uzildi')); Q.uz.hidden = true; Q.uz.setAttribute('role', 'status'); c.appendChild(Q.uz);
    Q.bol = el('div', 'bol'); Q.bol.setAttribute('role', 'tablist'); c.appendChild(Q.bol);
    Q.qid = el('div', 'qid'); var i = el('input'); i.type = 'search'; i.placeholder = T('qidir'); i.setAttribute('aria-label', T('qidir')); i.addEventListener('input', function () { S.qidir = i.value.trim().toLowerCase(); royxatChiz(); }); Q.qid.appendChild(i); c.appendChild(Q.qid);
    Q.tak = el('div'); c.appendChild(Q.tak); Q.ro = el('nav', 'ro'); Q.ro.setAttribute('aria-label', T('suhbatlar')); c.appendChild(Q.ro); Q.app.appendChild(c); Q.ong = el('main', 'ong'); Q.app.appendChild(Q.ong); ILDIZ.appendChild(Q.app); takChiz(); bolChiz(); royxatChiz(); ongChiz();
  }
  function bolChiz() {
    var k = JSON.stringify([S.men.xodim, S.bolim, S.murojaat]); if (Q.bolK === k) return; Q.bolK = k; Q.bol.textContent = ''; Q.bol.hidden = !S.men.xodim; if (!S.men.xodim) return;
    [['suhbat', 'suhbatlar', 0], ['mur', 'murojaatlar', S.murojaat]].forEach(function (x) { var b = tug(S.bolim === x[0] ? 'f' : '', T(x[1]), function () { location.hash = x[0] === 'mur' ? '#murojaat' : '#'; }); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(S.bolim === x[0])); if (x[2]) b.appendChild(el('span', 'son', x[2])); Q.bol.appendChild(b); });
  }
  function qatorMatn(s) { var p = s.meniki ? T('siz') : ''; if (s.ochirildi) return T('och_x'); return p + (s.matn || (s.fayl ? T(s.fayl) : '')); }
  function royxatChiz() {
    if (!Q.ro) return; var r = S.royxat.filter(function (s) { return !S.qidir || (s.ism || '').toLowerCase().indexOf(S.qidir) >= 0; }); Q.qid.hidden = S.royxat.length < 6;
    var k = JSON.stringify([r, S.faol, til(), new Date().getDate()]); if (Q.roK === k) return; Q.roK = k; var ty = Q.ro.scrollTop, fk = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-id'); Q.ro.textContent = '';
    if (!r.length) { var b = el('div', 'bosh'); if (S.qidir) b.textContent = T('topilmadi'); else { b.appendChild(el('b', '', T('bosh_b'))); b.appendChild(el('p', '', T('bosh_m'))); var a = el('a', 't', T('xizmatlar')); a.href = '/xizmatlar.html'; b.appendChild(a); } Q.ro.appendChild(b); return; }
    r.forEach(function (s) {
      var b = tug('q' + (S.faol === s.id && S.bolim === 'suhbat' ? ' f' : ''), null, function () { location.hash = '#s' + s.id; }); b.setAttribute('data-id', s.id); b.appendChild(avatar(s)); var i = el('div', 'qi'), a = el('div', 'qa'), c = el('div', 'qb'); a.appendChild(el('b', '', s.yoq ? T('hisob_yoq') : s.ism)); if (s.matn || s.fayl || s.ochirildi) a.appendChild(el('time', '', qisqaVaqt(s.oxirgi))); c.appendChild(el('span', '', qatorMatn(s) || (s.xizmat ? xizmat(s.xizmat) : ''))); if (s.oqilmagan) c.appendChild(el('span', 'son', s.oqilmagan > 99 ? '99+' : s.oqilmagan)); i.appendChild(a); i.appendChild(c); b.appendChild(i); Q.ro.appendChild(b); if (fk === String(s.id)) b.focus();
    }); Q.ro.scrollTop = ty;
  }
  function suhbat() { return S.royxat.filter(function (s) { return s.id === S.faol; })[0]; }
  function ongChiz() {
    Q.ong.textContent = ''; Q.xl = Q.ta = null; Q.app.classList.toggle('och', !!S.faol || S.bolim === 'mur');
    if (S.bolim === 'mur') { var f = el('iframe'); f.src = '/operator.html?ichki=1'; f.title = T('murojaatlar'); if (innerWidth <= 820) { var h = el('header', 'sb'); h.appendChild(ikTug('orqa', T('orqaga'), function () { location.hash = '#'; }, 'orqa')); var z = el('div', 'ism'); z.appendChild(el('b', '', T('murojaatlar'))); h.appendChild(z); Q.ong.appendChild(h); } Q.ong.appendChild(f); return; }
    if (!S.faol) { var o = el('div', 'orta'); o.appendChild(belgi()); o.appendChild(el('div', '', T('tanla'))); Q.ong.appendChild(o); return; }
    var hd = el('header', 'sb'); hd.appendChild(ikTug('orqa', T('orqaga'), function () { location.hash = '#'; }, 'orqa')); Q.sbA = el('div'); hd.appendChild(Q.sbA); var i = el('div', 'ism'); Q.sbI = el('b'); Q.sbH = el('span'); i.appendChild(Q.sbI); i.appendChild(Q.sbH); hd.appendChild(i); var y = ikTug('yana', T('yana'), function () { var r = y.getBoundingClientRect(); suhbatMenyu(r.right - 210, r.bottom + 4); }); hd.appendChild(y); Q.ong.appendChild(hd);
    Q.xl = el('div', 'xl'); Q.xl.setAttribute('role', 'log'); Q.xl.setAttribute('aria-live', 'polite'); Q.xl.tabIndex = 0; Q.xl.addEventListener('scroll', aylandi, { passive: true }); Q.ong.appendChild(Q.xl);
    Q.pst = tug('pst', null, function () { Q.xl.scrollTo({ top: Q.xl.scrollHeight, behavior: 'smooth' }); }); Q.pst.setAttribute('aria-label', T('pastga')); Q.pst.appendChild(ik('past')); Q.pstS = el('span', 'son'); Q.pstS.hidden = true; Q.pst.appendChild(Q.pstS); Q.pst.hidden = true; Q.ong.appendChild(Q.pst); Q.yz = el('div', 'yz'); Q.ong.appendChild(Q.yz); Q.yzK = ''; sbChiz(); yzChiz(); xChiz(true);
  }
  function sbChiz() {
    if (!Q.sbI) return; var s = suhbat() || {}, on = S.korindi && hozir() - S.korindi < 75, k = [s.ism, s.yoq, s.elon_rasm, s.rasm].join('|'); if (Q.sbK !== k || !Q.sbA.firstChild) { Q.sbK = k; Q.sbA.textContent = ''; Q.sbA.appendChild(avatar({ ism: s.ism, elon_rasm: s.elon_rasm, rasm: s.rasm }, 'kich')); }
    Q.sbI.textContent = s.yoq ? T('hisob_yoq') : s.ism || ''; var d = S.korindi ? hozir() - S.korindi : 0, h = s.yoq || !S.korindi ? '' : on ? T('onlayn') : d < 3600 ? T('ko_h') : T('ko') + sana(S.korindi) + ', ' + soat(S.korindi); Q.sbH.textContent = [s.tur === 'mijoz' ? T('mijoz') : '', xizmat(s.xizmat), h].filter(Boolean).join(' · ');
  }

  // ---------- xabarlar
  // notaniş saytga havola: avval manzili körsatiladi (firibgarlik havolalaridan himoya)
  var TANISH = /(^|\.)(thehisobchi\.uz|gov\.uz|soliq\.uz|lex\.uz|stat\.uz|cbu\.uz|mehnat\.uz|didox\.uz|e-imzo\.uz|birdarcha\.uz)$/;
  function himoya(a, u) {
    var h = ''; try { h = new URL(u).hostname; } catch (e) {} if (TANISH.test(h)) return;
    a.addEventListener('auxclick', function (e) { e.preventDefault(); });
    a.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); oyna(T('hv_n'), function (on, yop) { on.appendChild(el('p', '', T('hv_t'))); on.appendChild(el('div', 'manzil', h || u)); on.appendChild(el('p', '', T('hv_o'))); var q = el('div', 'tq'); q.appendChild(tug('t', T('hv_h'), function () { yop(); window.open(u, '_blank', 'noopener,noreferrer'); })); var y = tug('t as', T('hv_y'), yop); y.setAttribute('data-f', ''); q.appendChild(y); on.appendChild(q); }); });
  }
  function matnQoy(p, m) { // havolalar bosiladigan; HTML heç qaçon işlatilmaydi
    var re = /https?:\/\/[^\s<>"']+/g, i = 0, g; while ((g = re.exec(m))) { var u = g[0].replace(/[.,;:!?)\]]+$/, ''); p.appendChild(document.createTextNode(m.slice(i, g.index))); var a = el('a', '', u); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer nofollow'; himoya(a, u); p.appendChild(a); i = g.index + u.length; re.lastIndex = i; } p.appendChild(document.createTextNode(m.slice(i)));
  }
  function xEl(x, oldingi) {
    var d = el('div', 'x' + (x.meniki ? ' m' : '') + (oldingi && oldingi.meniki === x.meniki && x.vaqt - oldingi.vaqt < 180 && kunFarq(x.vaqt) === kunFarq(oldingi.vaqt) ? ' dv' : ''));
    if (x.ochirildi) d.appendChild(el('div', 'och', T('och_x'))); else { if (x.fayl) d.appendChild(faylEl(x)); if (x.matn) { var t = el('div', 'tx'); matnQoy(t, x.matn); d.appendChild(t); } }
    var v = el('div', 'v');
    if (x.xato) { v.appendChild(ik('xato')); v.appendChild(el('span', '', x.xatoM || T('ketmadi'))); if (!x.oxir) v.appendChild(tug('', T('qayta'), function () { qaytaYubor(x); })); v.appendChild(tug('', T('ochir'), function () { olib(x); })); }
    else { v.appendChild(el('span', '', soat(x.vaqt))); if (x.meniki && !x.ochirildi) { var h = x.kut ? 'yuborilmoqda' : x.id <= S.u_oqildi ? 'oqildi' : 'yuborildi', ii = ik(x.kut ? 'soat' : h === 'oqildi' ? 'ikki' : 'bir'); if (x.foiz) v.insertBefore(el('span', '', x.foiz + '%'), v.firstChild); v.appendChild(ii); v.appendChild(el('span', 'ys', T(h))); } }
    d.appendChild(v);
    if (!x.ochirildi && !x.kut && !x.xato) {
      var ochM = function (a, b) { var r = []; if (x.matn) r.push([T('nusxa'), function () { navigator.clipboard.writeText(x.matn).then(function () { bildir(T('nusxalandi')); }, function () { bildir(T('x_umumiy')); }); }]); if (x.fayl && !x.fayl.eskirgan) r.push([T('yuklash'), function () { yuklab(x.fayl); }]); if (x.meniki) r.push([T('ochir'), function () { sora(T('ochir'), T('ochir_t'), T('ochir'), true, function () { xOchir(x); }); }, 'xv']); if (r.length) menyu(a, b, r); };
      d.addEventListener('contextmenu', function (e) { if (e.target.closest('a')) return; e.preventDefault(); ochM(e.clientX, e.clientY); }); var bs, sk; if (iOS) d.addEventListener('touchstart', function (e) { var t = e.touches[0]; sk = [t.clientX, t.clientY]; bs = setTimeout(function () { bs = 0; ochM(sk[0], sk[1]); }, 480); }, { passive: true }); if (iOS) ['touchend', 'touchmove', 'touchcancel'].forEach(function (n) { d.addEventListener(n, function (e) { if (n === 'touchend' && !bs) e.preventDefault(); clearTimeout(bs); }); });
      var mn = tug('mn', null, function () { var r = mn.getBoundingClientRect(); ochM(r.left, r.bottom); }); mn.setAttribute('aria-label', T('yana')); mn.appendChild(ik('yana', 20)); d.appendChild(mn);
    }
    return d;
  }
  function hammasi() { return S.x.concat(navbat[S.faol] || []); }
  function xChiz(pastga) {
    if (!Q.xl) return; var x = Q.xl, past = pastga || x.scrollHeight - x.scrollTop - x.clientHeight < 90, h0 = x.scrollHeight, t0 = x.scrollTop, r = hammasi(); x.textContent = '';
    if (!S.yana) { var s = suhbat(); x.appendChild(el('div', 'esl', T(s && s.tur === 'mijoz' ? 'esl_u' : 'esl_m'))); } var k = null;
    r.forEach(function (q, i) { var n = kunFarq(q.vaqt); if (n !== k) { k = n; x.appendChild(el('div', 'kun', sana(q.vaqt))); } x.appendChild(q.el = xEl(q, r[i - 1])); });
    if (past) x.scrollTop = x.scrollHeight; else x.scrollTop = S.eskiQosh ? t0 + x.scrollHeight - h0 : t0; S.eskiQosh = false; pstChiz();
  }
  var yangiSon = 0;
  function pstChiz() { if (!Q.xl) return; var p = Q.xl.scrollHeight - Q.xl.scrollTop - Q.xl.clientHeight; if (p < 90) yangiSon = 0; Q.pst.hidden = p < 260 && !yangiSon; Q.pst.style.bottom = Q.yz.offsetHeight + 14 + 'px'; Q.pstS.hidden = !yangiSon; Q.pstS.textContent = yangiSon; }
  function aylandi() { pstChiz(); if (Q.xl.scrollTop < 120 && S.yana && !S.eskiY && S.x.length) { S.eskiY = true; var id = S.faol; sor('/chat/x?id=' + id + '&gacha=' + S.x[0].id).then(function (j) { S.eskiY = false; if (id !== S.faol || !j.xabarlar) return; S.x = j.xabarlar.concat(S.x); S.yana = j.yana; S.eskiQosh = true; xChiz(); }, function () { S.eskiY = false; }); } }

  // ---------- fayllar
  function b64Blob(q, tur) { return new Blob(q.map(function (s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }), { type: tur }); }
  var RT = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', webm: 'audio/webm' };   // faqat şu turlar brauzerda oçiladi; qolgani — oddiy bayt sifatida yuklab olinadi
  function faylOl(f) {
    if (f.url) return Promise.resolve(f.url); if (blob[f.b]) return blob[f.b]; var kn = (/\.(\w+)$/.exec(f.nom) || [])[1], tur = RT[(kn || '').toLowerCase()] || 'application/octet-stream', q = [], B = 600 * 1024, n = Math.ceil(f.hajm / B);
    function bir(i, u) { return window.thSor('/chat/fayl?f=' + f.b + '&n=' + i, { headers: { authorization: 'Bearer ' + kalit() } }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) { q[i] = t; if (i + 1 < n) return bir(i + 1); }, function (e) { if (u) throw e; return bir(i, 1); }); }
    return (blob[f.b] = bir(0).then(function () { return URL.createObjectURL(b64Blob(q, tur)); }).catch(function (e) { delete blob[f.b]; throw e; }));
  }
  function yuklab(f) { faylOl(f).then(function (u) { var a = el('a'); a.href = u; a.download = f.nom; document.body.appendChild(a); a.click(); a.remove(); }, function () { bildir(T('yuklanmadi')); }); }
  function rasmKor(f, u) { var o = el('div', 'rko'), i = el('img'), q = el('div'), eski = document.activeElement; i.src = u; i.alt = f.nom; o.appendChild(i); function yop() { o.remove(); document.removeEventListener('keydown', k, true); if (eski) eski.focus(); } function k(e) { if (e.key === 'Escape') { e.stopPropagation(); yop(); } } q.appendChild(ikTug('yuk', T('yuklash'), function (e) { e.stopPropagation(); yuklab(f); })); var y = ikTug('yop', T('yop'), yop); q.appendChild(y); o.appendChild(q); o.addEventListener('click', function (e) { if (e.target === o) yop(); }); document.addEventListener('keydown', k, true); document.body.appendChild(o); y.focus(); }
  function faylEl(x) {
    var f = x.fayl; if (f.eskirgan) return el('div', 'och', T('eskirgan') + ' · ' + f.nom);
    if (f.t === 'rasm') { var b = tug('rs'); b.setAttribute('aria-label', T('rasm') + ': ' + f.nom); if (f.en) b.style.aspectRatio = f.en + '/' + f.boy; faylOl(f).then(function (u) { var i = el('img'), p = Q.xl && Q.xl.scrollHeight - Q.xl.scrollTop - Q.xl.clientHeight < 90; i.alt = f.nom; i.onload = function () { b.style.minHeight = 0; if (p && Q.xl) Q.xl.scrollTop = Q.xl.scrollHeight; }; i.src = u; b.appendChild(i); b.addEventListener('click', function () { rasmKor(f, u); }); }, function () { b.textContent = T('yuklanmadi'); b.style.padding = '16px'; }); return b; }
    if (f.t === 'ovoz') { var w = el('div'), au = el('audio'); au.controls = true; au.preload = 'none'; w.appendChild(el('small', '', f.nom)); w.appendChild(au); faylOl(f).then(function (u) { au.src = u; }, function () { w.textContent = T('yuklanmadi'); }); return w; }
    var g = tug('fl', null, function () { yuklab(f); }), ii = el('i'), z = el('div'); ii.appendChild(ik('fayl', 22)); z.appendChild(el('b', '', f.nom)); z.appendChild(el('small', '', hajm(f.hajm) + (f.b && !x.xato ? ' · ' + T('yuklash') : ''))); g.appendChild(ii); g.appendChild(z); return g;
  }
  // katta surat tomoni 1920 px gaça kiçraytiriladi (hujjat yozuvi öqiladigan bölib qoladi); surat içidagi joylaşuv ma'lumoti ham şunda yöqoladi
  function rasmSiq(f) {
    if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(f.type) || !window.createImageBitmap) return Promise.resolve({ f: f, nom: f.name });
    return createImageBitmap(f, { imageOrientation: 'from-image' }).then(function (b) { var n = Math.min(1, 1920 / Math.max(b.width, b.height)), png = f.type === 'image/png'; if (png && n === 1 && f.size < 600 * 1024) return { f: f, nom: f.name, en: b.width, boy: b.height }; var c = el('canvas'); c.width = Math.max(1, Math.round(b.width * n)); c.height = Math.max(1, Math.round(b.height * n)); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, c.width, c.height); return new Promise(function (r) { c.toBlob(function (y) { r(y ? { f: y, nom: (f.name || 'rasm').replace(/\.\w+$/, '') + '.jpg', en: c.width, boy: c.height } : { f: f, nom: f.name }); }, 'image/jpeg', .86); }); }).catch(function () { return { f: f, nom: f.name }; });
  }
  function b64(bl) { return new Promise(function (r, x) { var o = new FileReader(); o.onload = function () { r(String(o.result).split(',')[1] || ''); }; o.onerror = x; o.readAsDataURL(bl); }); }

  // ---------- yuboriş: navbat bilan; internet uzilsa xabar yöqolmaydi, qayta yuborilganda ikki marta tuşmaydi (kalit)
  function yangiKalit() { return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'k' + Date.now() + '-' + Math.random().toString(16).slice(2, 10); }
  function qoshNavbat(q) { q.meniki = true; q.kut = true; q.kalit = yangiKalit(); q.vaqt = hozir(); q.id = 9e15; q.s = S.faol; (navbat[S.faol] = navbat[S.faol] || []).push(q); xChiz(true); haydash(q.s); }
  function olib(q) { navbat[q.s] = (navbat[q.s] || []).filter(function (x) { return x !== q; }); if (q.s === S.faol) xChiz(); }
  function qaytaYubor(q) { q.xato = false; q.kut = true; xChiz(); haydash(q.s); }
  var haydov = {};
  function haydash(s) {
    if (haydov[s]) return; var q = (navbat[s] || []).filter(function (x) { return x.kut; })[0]; if (!q) return; haydov[s] = true;
    var tay = q.xom && !q.belgi ? faylYukla(q) : Promise.resolve(); tay.then(function () { return sor('/chat/yoz', { id: s, matn: q.matn || '', fayl: q.belgi, kalit: q.kalit }); }).then(function (j) {
      if (!j.ok) throw j; if (q.belgi && q.fayl.url) { blob[q.belgi] = Promise.resolve(q.fayl.url); } olib(q); q.kut = false; q.id = j.id; q.vaqt = j.vaqt; if (q.fayl) q.fayl.b = q.belgi; delete q.xom; if (s === S.faol && !S.x.some(function (x) { return x.id === j.id; })) { S.x.push(q); S.x.sort(function (a, b) { return a.id - b.id; }); } if (s === S.faol) xChiz(true); tezlash();
    }).catch(function (j) { q.kut = false; q.xato = true; q.xatoM = j && j.xato ? xatoM(j.xato) : ''; q.oxir = j && /^(fayl-tur|fayl-katta|hisob-yoq)$/.test(j.xato); if (j && j.xato === 'fayl-chala') q.belgi = null; if (s === S.faol) xChiz(); }).then(function () { haydov[s] = false; haydash(s); });
  }
  function faylYukla(q) {
    return sor('/chat/fayl', { id: q.s, nom: q.fayl.nom, hajm: q.xom.size }).then(function (j) {
      if (!j.belgi) throw j; function bir(i, u) { return b64(q.xom.slice(i * j.bolak, (i + 1) * j.bolak)).then(function (t) { return sor('/chat/bolak?f=' + j.belgi + '&n=' + i, t, true); }).then(function (r) { if (!r.ok) { var e = r; e.aniq = r.xato; throw e; } q.foiz = Math.round((i + 1) / j.soni * 100); if (q.el && q.s === S.faol) { var y = xEl(q); q.el.replaceWith(y); q.el = y; } if (i + 1 < j.soni) return bir(i + 1); }).catch(function (e) { if (u || (e && e.aniq)) throw e; return bir(i, 1); }); }
      return bir(0).then(function () { q.belgi = j.belgi; q.foiz = 0; });
    });
  }
  function fayllar(r) {
    var s = S.faol; if (!s || S.blok) return; [].slice.call(r, 0, 10).reduce(function (p, f) { return p.then(function () { return rasmSiq(f); }).then(function (o) { if (s !== S.faol) return; if (o.f.size > 10 * 1024 * 1024) return bildir(T('x_katta')); var kn = ((/\.(\w+)$/.exec(o.nom || '') || [])[1] || '').toLowerCase(), t = /^image\//.test(RT[kn]) ? 'rasm' : RT[kn] ? 'ovoz' : 'fayl'; qoshNavbat({ matn: '', xom: o.f, fayl: { t: t, nom: o.nom || 'fayl', hajm: o.f.size, en: o.en, boy: o.boy, url: URL.createObjectURL(o.f) } }); }); }, Promise.resolve());
  }
  function yzChiz() {
    var s = suhbat() || {}, k = s.yoq ? 'yoq' : S.blok || 'yoz'; if (!Q.yz || Q.yzK === S.faol + k) return; Q.yzK = S.faol + k; Q.yz.textContent = ''; Q.ta = null;
    if (k !== 'yoz') { var b = el('div', 'band'); b.appendChild(el('span', '', T(k === 'yoq' ? 'hisob_yoq' : k === 'men' ? 'blok_men' : 'blok_u'))); if (k === 'men') b.appendChild(tug('t', T('blokdan'), function () { blokla(false); })); Q.yz.appendChild(b); return; }
    var q = el('div', 'yq'), f = el('input'); f.type = 'file'; f.multiple = true; f.hidden = true; f.accept = 'image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.odt,.ods,.rtf,.txt,.csv,.xml,.zip,.rar,.7z,.p7b,.mp3,.m4a,.ogg'; f.addEventListener('change', function () { fayllar(f.files); f.value = ''; });
    q.appendChild(ikTug('skr', T('biriktir'), function () { f.click(); })); q.appendChild(f); var t = Q.ta = el('textarea'); t.rows = 1; t.maxLength = 4000; t.placeholder = T('yoz'); t.setAttribute('aria-label', T('yoz')); t.value = xotira('thchatQ' + S.faol) || '';
    function bo() { t.style.height = 'auto'; t.style.height = Math.min(180, t.scrollHeight + 2) + 'px'; yb.disabled = !t.value.trim(); if (Q.pst) pstChiz(); } function ket() { var m = t.value.trim(); if (!m) return; t.value = ''; xotira('thchatQ' + S.faol, null); bo(); qoshNavbat({ matn: m }); t.focus(); }
    t.addEventListener('input', function () { bo(); xotira('thchatQ' + S.faol, t.value.trim() ? t.value : null); }); t.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(hover:hover) and (pointer:fine)').matches) { e.preventDefault(); ket(); } });
    t.addEventListener('paste', function (e) { var r = e.clipboardData && e.clipboardData.files; if (r && r.length) { e.preventDefault(); fayllar(r); } }); var yb = tug('yb', null, ket); yb.setAttribute('aria-label', T('yubor')); yb.appendChild(ik('yub', 22)); q.appendChild(t); q.appendChild(yb); Q.yz.appendChild(q); setTimeout(bo, 0); if (matchMedia('(hover:hover)').matches) t.focus();
  }
  var tk = 0; ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(function (n) { document.addEventListener(n, function (e) { if (!e.dataTransfer || [].indexOf.call(e.dataTransfer.types || [], 'Files') < 0) return; e.preventDefault(); if (!Q.ta) return; if (n === 'dragenter') tk++; if (n === 'dragleave') tk--; if (n === 'drop') { tk = 0; fayllar(e.dataTransfer.files); } var o = Q.ong.querySelector('.tash'); if (tk > 0 && !o) Q.ong.appendChild(el('div', 'tash', T('tashla'))); if (tk <= 0 && o) o.remove(); }); });

  // ---------- suhbat amallari
  function xOchir(x) { sor('/chat/ochir', { id: S.faol, xabar: x.id }).then(function (j) { if (!j.ok) return bildir(xatoM(j.xato)); x.ochirildi = true; x.matn = ''; x.fayl = null; xChiz(); tezlash(); }, function () { bildir(T('x_umumiy')); }); }
  function blokla(b) { var id = S.faol; sor('/chat/blok', { id: id, blok: b }).then(function (j) { if (!j.ok) return bildir(xatoM(j.xato)); if (id !== S.faol) return; S.blok = j.blok; yzChiz(); }, function () { bildir(T('x_umumiy')); }); }
  function suhbatMenyu(x, y) {
    var id = S.faol, r = []; if (S.blok !== 'u') r.push(S.blok === 'men' ? [T('blokdan'), function () { blokla(false); }] : [T('blok'), function () { sora(T('blok'), T('blok_t'), T('blok'), true, function () { blokla(true); }); }]);
    r.push([T('shik'), function () { oyna(T('shik'), function (on, yop) { on.appendChild(el('p', '', T('shik_t'))); var t = el('textarea'); t.maxLength = 500; t.setAttribute('aria-label', T('shik')); on.appendChild(t); var q = el('div', 'tq'); q.appendChild(tug('t', T('bekor'), yop)); var b = tug('t as', T('yubor'), function () { b.disabled = true; sor('/chat/shikoyat', { id: id, izoh: t.value }).then(function (j) { if (!j.ok) { b.disabled = false; return bildir(xatoM(j.xato)); } yop(); bildir(T('shik_y')); }, function () { b.disabled = false; bildir(T('x_umumiy')); }); }); b.disabled = true; t.setAttribute('data-f', ''); t.addEventListener('input', function () { b.disabled = !t.value.trim(); }); q.appendChild(b); on.appendChild(q); }); }]);
    r.push([T('yashir'), function () { sora(T('yashir'), T('yashir_t'), T('yashir'), true, function () { sor('/chat/yashir', { id: id }).then(function (j) { if (!j.ok) return bildir(xatoM(j.xato)); location.hash = '#'; tezlash(); }, function () { bildir(T('x_umumiy')); }); }); }, 'xv']); menyu(x, y, r);
  }

  // ---------- bildirişnoma, tovuş
  var iOS = /iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), ornatilgan = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  function pushBor() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  var sw = 'serviceWorker' in navigator ? navigator.serviceWorker.register('/thchat-sw.js', { scope: '/thchat.html' }).catch(function () { return null; }) : Promise.resolve(null);
  function obuna() { return !pushBor() ? Promise.resolve(null) : sw.then(function (r) { return r && r.pushManager.getSubscription(); }).catch(function () { return null; }); }
  // xodim uçun şu bitta ruxsat murojaatlarga ham işlaydi; eski operator ilovasining alohida obunasi yopiladi — bitta xabar ikki marta kelmasin
  function opObuna(o) {
    if (!S.men || !S.men.xodim) return; var j = o.toJSON(); sor('/op/push/obuna', { endpoint: j.endpoint, keys: j.keys }).catch(function () {});
    navigator.serviceWorker.getRegistration('/operator').then(function (r) { if (!r || !/\/operator$/.test(r.scope)) return; return r.pushManager.getSubscription().then(function (e) { if (e && e.endpoint !== o.endpoint) return sor('/op/push/ochir', { endpoint: e.endpoint }).then(function () { return e.unsubscribe(); }); }); }).catch(function () {});
  }
  function pushSaqla(o) { opObuna(o); var j = o.toJSON(); return sor('/chat/push', { endpoint: j.endpoint, keys: j.keys, til: til() }); }
  function pushYoq() {
    if (!pushBor()) { bildir(T(iOS && !ornatilgan ? 'bild_ios' : 'bild_yoq')); return Promise.resolve(false); }
    return Notification.requestPermission().then(function (p) { if (p !== 'granted') { bildir(T('bild_blok')); return false; } return Promise.all([sw, sor('/chat/push-kalit')]).then(function (v) { var s = v[1].kalit.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var k = Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); return v[0].pushManager.getSubscription().then(function (o) { return o || v[0].pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k }); }); }).then(pushSaqla).then(function (j) { return !!j.ok; }); }).catch(function () { bildir(T('x_umumiy')); return false; });
  }
  function pushOch() { return obuna().then(function (o) { if (!o) return; if (S.men && S.men.xodim) sor('/op/push/ochir', { endpoint: o.endpoint }).catch(function () {}); return sor('/chat/push-ochir', { endpoint: o.endpoint }).then(function () { return o.unsubscribe(); }); }).catch(function () {}); }
  function takChiz() {
    if (!Q.tak) return; Q.tak.textContent = ''; var k = +xotira('thchatKeyin') || 0; if (Date.now() - k < 7 * 864e5 || (!pushBor() && !(iOS && !ornatilgan)) || (window.Notification && Notification.permission === 'denied')) return;
    obuna().then(function (o) { if (o || !Q.tak || Q.tak.firstChild) return; var t = el('div', 'taklif'); t.appendChild(el('p', '', T(pushBor() ? 'bild_t' : 'bild_ios'))); var q = el('div'); if (pushBor()) q.appendChild(tug('t as', T('yoq'), function () { pushYoq().then(function (v) { if (v) t.remove(); }); })); q.appendChild(tug('t', T('keyin'), function () { xotira('thchatKeyin', Date.now()); t.remove(); })); t.appendChild(q); Q.tak.appendChild(t); });
  }
  var ac; function tovush() { if (xotira('thchatTovush') === '0') return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); [660, 880].forEach(function (h, i) { var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .13; o.frequency.value = h; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .28); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .3); }); } catch (e) {} }
  document.addEventListener('pointerdown', function () { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {} }, { once: true });
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', function (e) { var u = e.data && e.data.och; if (u) location.hash = '#' + (String(u).split('#')[1] || '').replace(/^m\d+$/, 'murojaat'); });
  var orn; window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); orn = e; });

  // ---------- sozlamalar
  function sozlama() {
    oyna(T('sozlama'), function (on, yop) {
      function q(nom, izoh, n) { var d = el('label', 'sz'), z = el('div'); z.appendChild(el('b', '', nom)); if (izoh) z.appendChild(el('small', '', izoh)); d.appendChild(z); if (n) d.appendChild(n); on.appendChild(d); return d; }
      function yb(v) { var i = el('input'); i.type = 'checkbox'; i.setAttribute('role', 'switch'); i.checked = v; return i; }
      var b = yb(false); q(T('bild'), T('bild_h'), b); obuna().then(function (o) { b.checked = !!o; }); b.addEventListener('change', function () { b.disabled = true; (b.checked ? pushYoq() : pushOch().then(function () { return false; })).then(function (v) { b.disabled = false; b.checked = v; if (v && Q.tak) Q.tak.textContent = ''; }); });
      var t = yb(xotira('thchatTovush') !== '0'); q(T('tovush'), T('tovush_h'), t); t.addEventListener('change', function () { xotira('thchatTovush', t.checked ? '1' : '0'); if (t.checked) tovush(); });
      q(T('tg'), T(S.men.telegram ? 'tg_h' : 'tg_yoq'));
      var s = el('select'); [['yn', 'Özbekça'], ['oz', 'Ўзбекча'], ['ru', 'Русский'], ['en', 'English']].forEach(function (x) { var o = el('option', '', x[1]); o.value = x[0]; s.appendChild(o); }); s.value = til(); q(T('til'), '', s); s.addEventListener('change', function () { xotira('til', s.value); var y = function () { location.reload(); }; Promise.all([sor('/til', { til: s.value }), obuna().then(function (o) { return o && pushSaqla(o); })]).then(y, y); });
      var tn = yb(document.documentElement.getAttribute('data-tema') === 'tun'); q(T('tun'), '', tn); tn.addEventListener('change', function () { var v = tn.checked ? 'tun' : 'kun'; xotira('th-tema', v); document.cookie = 'th-tema=' + v + '; path=/; max-age=31536000; SameSite=Lax; Secure' + (/thehisobchi\.uz$/.test(location.hostname) ? '; domain=.thehisobchi.uz' : ''); document.documentElement.setAttribute('data-tema', v); });
      if (S.men.ega) { var o = yb(S.ochiq); q(T('ochiq'), T('ochiq_h'), o); o.addEventListener('change', function () { function yubor(v) { sor('/chat/ochiqlik', { ochiq: v }).then(function (j) { if (!j.ok) { o.checked = !v; return bildir(xatoM(j.xato)); } S.ochiq = o.checked = j.ochiq; }, function () { o.checked = !v; bildir(T('x_umumiy')); }); } if (o.checked) { o.checked = false; sora(T('ochiq'), T('ochiq_t'), T('och'), false, function () { yubor(true); }); } else yubor(false); }); }
      var k = el('div', 'tq'); k.style.marginTop = '14px'; if (orn) k.appendChild(tug('t', T('ornat'), function () { orn.prompt(); orn = null; yop(); })); k.appendChild(tug('t as', T('yop'), yop)); on.appendChild(k);
    });
  }

  // ---------- ma'lumot oliş: ekran oçiq va faol bölsa tez-tez, tinç tursa sekinroq, yaşirin bölsa töxtaydi (bildirişnoma işlaydi)
  var jami = -1, oxirgiFaol = Date.now(), tm, yurmoqda = false;
  ['pointerdown', 'keydown', 'focus'].forEach(function (n) { window.addEventListener(n, function () { var u = Date.now() - oxirgiFaol > 60000; oxirgiFaol = Date.now(); if (u) tezlash(); }, { passive: true }); });
  function holatOl() {
    return sor('/chat/holat' + (document.hidden ? '' : '?faol=1')).then(function (j) {
      if (j._kod === 401) { S.men = null; kirOyna('kir'); return false; } if (j._kod === 403) { S.men = null; kirOyna('yopiq'); return false; } if (!j.men) { if (!S.men) kirOyna('tarmoq'); return !!S.men; }
      var birinchi = !S.men; S.men = j.men; if (birinchi) { xotira('thChatXodim', j.men.xodim ? '1' : null); obuna().then(function (o) { if (o) opObuna(o); }); } S.ochiq = j.ochiq; S.murojaat = j.murojaat; S.farq = j.hozir - Math.floor(Date.now() / 1000); S.royxat = j.suhbatlar; if (Q.uz) Q.uz.hidden = true; if (birinchi || holatK) { qobiq(); manzil(); }
      var n = S.royxat.reduce(function (a, s) { return a + (s.id === S.faol && !document.hidden && document.hasFocus() ? 0 : s.oqilmagan); }, 0); if (jami >= 0 && n > jami) tovush(); jami = n; document.title = (n ? '(' + n + ') ' : '') + 'THE HISOBCHI Chat'; try { if (navigator.setAppBadge) n ? navigator.setAppBadge(n) : navigator.clearAppBadge(); } catch (e) {}
      bolChiz(); royxatChiz(); sbChiz(); yzChiz(); return true;
    }, function () { if (S.men) { if (Q.uz) Q.uz.hidden = false; return true; } kirOyna('tarmoq'); return false; });
  }
  function xOl(boshi) {
    var id = S.faol; if (!id || S.bolim !== 'suhbat') return Promise.resolve(); var dan = boshi || !S.x.length ? 0 : S.x[S.x.length - 1].id, kor = !document.hidden && document.hasFocus();
    return sor('/chat/x?id=' + id + (dan ? '&dan=' + dan : '') + (kor ? '&oq=1' : '')).then(function (j) {
      if (id !== S.faol) return; if (j._kod === 404) { location.hash = '#'; return; } if (!j.xabarlar) return;
      var oz = boshi || !dan, ks = S.x.map(function (x) { return x.id; }), yg = j.xabarlar.filter(function (x) { return ks.indexOf(x.id) < 0; }); if (dan) { S.x = S.x.concat(yg); S.x.sort(function (a, b) { return a.id - b.id; }); } else { S.x = j.xabarlar; S.yana = j.yana; }
      var kl = S.x.map(function (x) { return x.kalit; }).filter(Boolean); if (navbat[id]) navbat[id] = navbat[id].filter(function (q) { return kl.indexOf(q.kalit) < 0; });
      if (yg.length && dan) { oz = true; var u = yg.filter(function (x) { return !x.meniki; }).length; if (u && Q.xl.scrollHeight - Q.xl.scrollTop - Q.xl.clientHeight > 90) yangiSon += u; if (u && kor) tovush(); }
      (j.ochirilgan || []).forEach(function (i) { S.x.forEach(function (x) { if (x.id === i && !x.ochirildi) { x.ochirildi = true; x.matn = ''; x.fayl = null; oz = true; } }); }); if (j.u_oqildi !== S.u_oqildi) { S.u_oqildi = j.u_oqildi; oz = true; } S.korindi = j.korindi; S.blok = j.blok; if (oz) xChiz(!dan); sbChiz(); yzChiz();
    });
  }
  function yur() { clearTimeout(tm); if (yurmoqda) return; yurmoqda = true; BR++; var hm = BR % 3 === 1 || !S.faol || S.bolim === 'mur'; (hm ? holatOl() : Promise.resolve(true)).then(function (o) { return o && S.men ? xOl().catch(function () { if (Q.uz) Q.uz.hidden = false; }) : null; }).then(function () { yurmoqda = false; rejala(); }, function () { yurmoqda = false; rejala(); }); }
  function rejala() { clearTimeout(tm); if (!S.men && (holatK === 'kir' || holatK === 'yopiq')) return; var t = Date.now() - oxirgiFaol, k = document.hidden ? 0 : t > 10 * 60000 ? 60000 : t > 2 * 60000 ? 15000 : S.faol ? 3000 : 7000; if (k) tm = setTimeout(yur, k); }
  function tezlash() { BR = 0; clearTimeout(tm); yur(); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { oxirgiFaol = Date.now(); tezlash(); } }); window.addEventListener('online', function () { Object.keys(navbat).forEach(function (s) { navbat[s].forEach(function (q) { if (q.xato && !q.xatoM) { q.xato = false; q.kut = true; } }); haydash(+s); }); tezlash(); });
  window.addEventListener('storage', function (e) { if (e.key === 'thKab' && (!S.men || !e.newValue)) location.reload(); });

  // ---------- manzil: #s12 — suhbat, #murojaat — operator bölimi; ?k=3&x=buxgalteriya — e'londan kelgan mijoz
  function manzil() {
    var h = location.hash.slice(1), m = /^s(\d{1,12})$/.exec(h), b = h === 'murojaat' && S.men && S.men.xodim ? 'mur' : 'suhbat', f = m ? +m[1] : 0; if (!S.men || (b === S.bolim && f === S.faol && Q.chizildi)) return;
    S.bolim = b; if (f !== S.faol) { S.faol = f; S.x = []; S.yana = false; S.u_oqildi = 0; S.korindi = 0; S.blok = (suhbat() || {}).blok || ''; yangiSon = 0; } Q.chizildi = true; bolChiz(); royxatChiz(); ongChiz(); if (f) { oxirgiFaol = Date.now(); if (!suhbat()) tezlash(); xOl(true).catch(function () {}); }
  }
  window.addEventListener('hashchange', manzil);
  var qk = /[?&]k=(\d{1,9})\b/.exec(location.search), qx = /[?&]x=([a-z-]{2,40})\b/.exec(location.search);
  if (qk) { xotira('thchatOch', qk[1] + '|' + (qx ? qx[1] : '') + '|' + Date.now()); history.replaceState(null, '', '/thchat.html'); }
  function boshla() {
    if (!kalit()) return kirOyna('kir'); var o = (xotira('thchatOch') || '').split('|');
    if (o[0] && Date.now() - o[2] < 36e5) { xotira('thchatOch', null); sor('/chat/och', { kim: +o[0], xizmat: o[1] }).then(function (j) { if (j.id) history.replaceState(null, '', '#s' + j.id); else if (j._kod === 401) xotira('thchatOch', o.join('|')); else if (j.xato && j.xato !== 'yopiq') bildir(xatoM(j.xato)); }).catch(function () { xotira('thchatOch', o.join('|')); }).then(yur); return; }
    yur();
  }
  boshla();
})();

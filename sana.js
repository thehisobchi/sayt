/* THE HISOBCHI: sana va fayl tanlash maydonlari doim kk.oo.yyyy (O'zbekistonda qabul qilingan tartib) ko'rinishida.
   Brauzer tili ingliz bo'lsa, oddiy <input type="date"> oy/kun/yil (mm/dd/yyyy) ko'rsatadi — bu chalkashlik keltiradi.
   Shu fayl sahifadagi (va keyin qo'shiladigan) har bir type="date" maydon oldiga matnli maydon qo'yadi:
   foydalanuvchi 19.12.2026 deb yozadi (nuqta o'zi qo'yiladi), yoki kalendar tugmasidan tanlaydi.
   Asl maydon yashirin qoladi va qiymati avvalgidek YYYY-MM-DD — sahifa kodi hech narsani sezmaydi. (2026-12-19) */
(function () {
  if (window.__thSana) return; window.__thSana = 1;
  var P = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  function til() { var l = (document.documentElement.getAttribute('lang') || '').toLowerCase(); return l.indexOf('ru') === 0 ? 'ru' : l.indexOf('en') === 0 ? 'en' : l.indexOf('cyrl') > 0 ? 'k' : 'uz'; }
  function ru() { return til() === 'ru'; }
  function namuna() { var x = til(); return x === 'ru' ? 'дд.мм.гггг' : x === 'en' ? 'dd.mm.yyyy' : x === 'k' ? 'кк.оо.йййй' : 'kk.oo.yyyy'; }
  function isoDan(v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? m[3] + '.' + m[2] + '.' + m[1] : ''; }
  function isoga(s) {
    var m = /^\s*(\d{1,2})[.\/\-\s](\d{1,2})[.\/\-\s](\d{2}|\d{4})\s*$/.exec(s || ''); if (!m) return null;
    var d = +m[1], o = +m[2], y = +m[3]; if (m[3].length === 2) y += 2000;
    var t = new Date(Date.UTC(y, o - 1, d)); if (t.getUTCFullYear() !== y || t.getUTCMonth() !== o - 1 || t.getUTCDate() !== d) return null;
    return y + '-' + (o < 10 ? '0' : '') + o + '-' + (d < 10 ? '0' : '') + d;
  }
  function niqob(s) {   // faqat raqam yoziladi, nuqtalar o'zi qo'yiladi: 19122026 → 19.12.2026
    var r = s.replace(/[^\d]/g, '').slice(0, 8);
    return r.length > 4 ? r.slice(0, 2) + '.' + r.slice(2, 4) + '.' + r.slice(4) : r.length > 2 ? r.slice(0, 2) + '.' + r.slice(2) : r;
  }
  function yasa(n) {
    if (n.__thSana || n.type !== 'date') return; n.__thSana = 1;
    var w = document.createElement('span'); w.className = 'th-sana';
    var t = document.createElement('input'); t.type = 'text'; t.inputMode = 'numeric'; t.autocomplete = 'off'; t.maxLength = 10;
    t.className = n.className; if (n.style.cssText) t.style.cssText = n.style.cssText;
    t.placeholder = namuna(); t.classList.add('th-sana-t');
    var lb = n.getAttribute('aria-label') || n.title; if (lb) t.setAttribute('aria-label', lb);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'th-sana-b'; b.tabIndex = -1;
    b.setAttribute('aria-label', til() === 'en' ? 'Pick in the calendar' : ru() ? 'Выбрать в календаре' : 'Kalendardan tanlash');
    b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
    // asl maydon sahifaga joylashib o'lchami ma'lum bo'lgach almashtiramiz: butun qatorni egallagan bo'lsa — yangi maydon ham shunday
    (function joyla(k) {
      if (!n.isConnected || !n.offsetWidth) { if (k < 60) requestAnimationFrame(function () { joyla(k + 1); }); return; }
      var pw = n.parentNode.clientWidth, nw = n.offsetWidth;
      n.parentNode.insertBefore(w, n); w.appendChild(t); w.appendChild(b); w.appendChild(n);
      if (pw && nw >= pw * 0.9) { w.style.display = 'flex'; w.style.width = '100%'; } else t.style.width = nw + 'px';
      n.classList.add('th-sana-asl');
    })(0);
    n.tabIndex = -1; n.setAttribute('aria-hidden', 'true');
    function korsat() { t.value = isoDan(P.get.call(n)); t.classList.remove('xato'); t.disabled = n.disabled; t.required = n.required; }
    // kod n.value = '2026-12-19' deb yozsa ham ko'rinadigan maydon yangilansin
    Object.defineProperty(n, 'value', { configurable: true, get: function () { return P.get.call(n); }, set: function (v) { P.set.call(n, v); korsat(); } });
    function yubor(v) { if (P.get.call(n) === v) return; P.set.call(n, v); n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }
    t.addEventListener('input', function () {
      var a = t.value, s = niqob(a); if (s !== a) { t.value = s; }
      if (!s) { t.classList.remove('xato'); yubor(''); return; }
      var iso = s.length === 10 ? isoga(s) : null;
      if (iso) { t.classList.remove('xato'); yubor(iso); }
    });
    t.addEventListener('blur', function () {
      var s = t.value.trim(); if (!s) { t.classList.remove('xato'); return; }
      var iso = isoga(s); if (iso) { yubor(iso); korsat(); } else t.classList.add('xato');
    });
    t.addEventListener('keydown', function (e) { if (e.key === 'Enter') { t.blur(); } });
    n.addEventListener('change', korsat); n.addEventListener('input', korsat);
    b.addEventListener('click', function () { if (n.disabled) return; try { n.showPicker(); } catch (e) { t.focus(); } });
    new MutationObserver(korsat).observe(n, { attributes: true, attributeFilter: ['disabled', 'required'] });
    korsat();
  }
  // Fayl tanlash tugmasi ham brauzer tilida («Выбрать файлы», «Choose files») chiqadi — o'zimizning tugma bilan almashtiramiz.
  // So'zlar ataylab sh/ch/o'/g' harfsiz tanlangan: eski va yangi lotin alifbosida bir xil yoziladi.
  function fYoz(k) { var x = til(), T = { uz: { f: 'Fayl tanlang', fs: 'Fayllarni tanlang', r: 'Rasm tanlang', rs: 'Rasmlarni tanlang', y: 'Hali tanlanmagan', n: ' ta fayl' },
      k: { f: 'Файл танланг', fs: 'Файлларни танланг', r: 'Расм танланг', rs: 'Расмларни танланг', y: 'Ҳали танланмаган', n: ' та файл' },
      ru: { f: 'Выбрать файл', fs: 'Выбрать файлы', r: 'Выбрать фото', rs: 'Выбрать фото', y: 'Файл не выбран', n: ' файл(ов)' },
      en: { f: 'Choose file', fs: 'Choose files', r: 'Choose photo', rs: 'Choose photos', y: 'No file chosen', n: ' file(s)' } }; return T[x][k]; }
  function fayl(n) {
    if (n.__thFayl || n.type !== 'file' || !n.parentNode) return;
    if (n.hidden || n.style.display === 'none' || (n.parentNode && n.parentNode.tagName === 'LABEL' && /btn|tugma/.test(n.parentNode.className))) return;   // tugma ichiga yashirilgan maydonlar o'zi chiroyli
    n.__thFayl = 1;
    var w = document.createElement('span'); w.className = 'th-fayl';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'th-fayl-b';
    var l = document.createElement('span'); l.className = 'th-fayl-n';
    var rasm = /image/.test(n.accept || '');
    function yangila() { b.textContent = fYoz((rasm ? 'r' : 'f') + (n.multiple ? 's' : '')); var f = n.files || [];
      l.textContent = !f.length ? fYoz('y') : f.length === 1 ? f[0].name : f.length + fYoz('n'); b.disabled = n.disabled; }
    n.parentNode.insertBefore(w, n); w.appendChild(b); w.appendChild(l); w.appendChild(n); n.classList.add('th-sana-asl'); n.tabIndex = -1;
    b.addEventListener('click', function () { n.click(); });
    n.addEventListener('change', yangila); n.form && n.form.addEventListener('reset', function () { setTimeout(yangila, 0); });
    yangila(); n.__thFaylY = yangila;
  }
  function hammasi(r) { if (r.querySelectorAll) { r.querySelectorAll('input[type="date"]').forEach(yasa); r.querySelectorAll('input[type="file"]').forEach(fayl); } if (r.tagName === 'INPUT') { yasa(r); fayl(r); } }
  var st = document.createElement('style');
  st.textContent = '.th-sana{position:relative;display:inline-flex;align-items:center;max-width:100%;vertical-align:middle}' +
    '.th-sana>input[type="text"]{padding-right:38px!important;width:100%;font-variant-numeric:tabular-nums}' +
    '.th-sana>input.xato{border-color:#C0392B!important;box-shadow:0 0 0 2px rgba(192,57,43,.15)}' +
    '.th-sana-b{position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:transparent;color:inherit;opacity:.65;padding:4px;cursor:pointer;line-height:0;border-radius:6px}' +
    '.th-sana-b:hover{opacity:1}' +
    '.th-fayl{position:relative;display:inline-flex;align-items:center;gap:10px;flex-wrap:wrap;max-width:100%}' +
    '.th-fayl-b{font:inherit;font-size:14px;padding:8px 14px;border-radius:10px;border:1px solid rgba(0,0,0,.18);background:rgba(0,0,0,.04);color:inherit;cursor:pointer}' +
    '.th-fayl-b:hover{background:rgba(0,0,0,.08)}.th-fayl-n{font-size:14px;opacity:.7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:260px}' +
    'html[data-tema="tun"] .th-fayl-b{border-color:rgba(255,255,255,.22);background:rgba(255,255,255,.06)}' +
    '.th-sana-asl{position:absolute!important;right:0;bottom:0;width:1px!important;height:1px!important;opacity:0!important;pointer-events:none;border:0!important;padding:0!important}';
  document.head.appendChild(st);
  function boshla() {
    hammasi(document);
    new MutationObserver(function () { document.querySelectorAll('.th-sana-t').forEach(function (x) { x.placeholder = namuna(); }); document.querySelectorAll('input[type="file"]').forEach(function (x) { if (x.__thFaylY) x.__thFaylY(); }); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    new MutationObserver(function (ml) { ml.forEach(function (m) { if (m.type === 'attributes') { if (m.target.tagName === 'INPUT') { yasa(m.target); fayl(m.target); } return; } m.addedNodes.forEach(function (x) { if (x.nodeType === 1) hammasi(x); }); }); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['type'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boshla); else boshla();
})();

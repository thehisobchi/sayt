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
/* ---------------------------------------------------------------- O'QISH PANELI (2026-12-25) ----------------------------------------------------------------
   Hujjat matni bor har sahifada (kodeks bobi, qonun, farmon, qaror): doim ko'rinib turadigan panel —
   «Mundarija» (yon oyna), hujjat ichida qidirish (topilganlar bo'yalib turadi, oldingi/keyingi), «Avvalgi joyga» (moddaga o'tgach bir bosishda qaytish),
   «Yuqoriga», harf o'lchami, modda raqamini bosib havolasini nusxalash. Sahifa mazmuni o'zgartirilmaydi; yozuvlar DOM ga faqat textContent orqali qo'yiladi. */
(function () {
  var matn = document.querySelector('.qn-matn'); if (!matn) return;
  var til = (location.pathname.match(/^\/(oz|ru|en)\//) || [0, ''])[1];
  var T = {
    '': { mund: 'Mundarija', izla: 'Hujjat içida qidiriş', oldin: 'Oldingi', keyin: 'Keyingi', qayt: '← Avvalgi joyga', yuq: '↑ Yuqoriga', yop: 'Yopiş', hav: 'Havola nusxalandi', yoq: 'topilmadi', tol: 'Töliq mundarija', kich: 'Harfni kiçraytiriş', kat: 'Harfni kattalaştiriş' },
    oz: { mund: 'Мундарижа', izla: 'Ҳужжат ичида қидириш', oldin: 'Олдинги', keyin: 'Кейинги', qayt: '← Аввалги жойга', yuq: '↑ Юқорига', yop: 'Ёпиш', hav: 'Ҳавола нусхаланди', yoq: 'топилмади', tol: 'Тўлиқ мундарижа', kich: 'Ҳарфни кичрайтириш', kat: 'Ҳарфни катталаштириш' },
    ru: { mund: 'Оглавление', izla: 'Поиск в документе', oldin: 'Назад', keyin: 'Далее', qayt: '← Вернуться', yuq: '↑ Наверх', yop: 'Закрыть', hav: 'Ссылка скопирована', yoq: 'не найдено', tol: 'Полное оглавление', kich: 'Уменьшить шрифт', kat: 'Увеличить шрифт' },
    en: { mund: 'Contents', izla: 'Search in document', oldin: 'Previous', keyin: 'Next', qayt: '← Back to where I was', yuq: '↑ Top', yop: 'Close', hav: 'Link copied', yoq: 'not found', tol: 'Full contents', kich: 'Smaller text', kat: 'Larger text' }
  }[til];
  function el(teg, sinf, yozuv) { var e = document.createElement(teg); if (sinf) e.className = sinf; if (yozuv != null) e.textContent = yozuv; return e; }
  function tugma(sinf, yozuv, nom) { var b = el('button', 'oq-t' + (sinf ? ' ' + sinf : ''), yozuv); b.type = 'button'; if (nom) b.setAttribute('aria-label', nom); return b; }
  function sodda(s) { return String(s).toLowerCase().replace(/[ʻʼ‘’'`]/g, "'").replace(/ё/g, 'е'); }

  // ---- panel
  var bar = el('div', 'oq-bar'); bar.setAttribute('role', 'toolbar');
  var bMund = tugma('oq-asos', '☰ ' + T.mund), iz = el('label', 'oq-iz'), inp = el('input'), son = el('span', 'oq-son'), bOld = tugma('', '↑', T.oldin), bKey = tugma('', '↓', T.keyin);
  var bKich = tugma('oq-yoz', 'A−', T.kich), bKat = tugma('oq-yoz', 'A+', T.kat);
  inp.type = 'search'; inp.placeholder = T.izla; inp.setAttribute('aria-label', T.izla); inp.autocomplete = 'off'; son.setAttribute('aria-live', 'polite');
  iz.appendChild(inp); iz.appendChild(son); iz.appendChild(bOld); iz.appendChild(bKey);
  bar.appendChild(bMund); bar.appendChild(iz); bar.appendChild(bKich); bar.appendChild(bKat);
  var ym = document.querySelector('details.qn-ym'); (ym || matn).parentNode.insertBefore(bar, ym || matn);
  function tepa() { var h = 0; ['header.bosh.kichik', 'nav.yol'].forEach(function (s) { var n = document.querySelector(s); if (n && getComputedStyle(n).position === 'sticky') h += n.getBoundingClientRect().height; }); document.documentElement.style.setProperty('--oq-top', Math.round(h) + 'px'); return h + bar.getBoundingClientRect().height + 10; }
  tepa(); window.addEventListener('resize', tepa);

  // ---- avvalgi joyga qaytish va yuqoriga
  var suz = el('div', 'oq-suz'), bQayt = tugma('oq-asos', T.qayt), bYuq = tugma('', T.yuq), joylar = [];
  bQayt.hidden = true; bYuq.hidden = true; suz.appendChild(bQayt); suz.appendChild(bYuq); document.body.appendChild(suz);
  function eslab() { joylar.push(window.scrollY); if (joylar.length > 30) joylar.shift(); bQayt.hidden = false; }
  function bor(e) { if (!e) return; var y = e.getBoundingClientRect().top + window.scrollY - tepa(); window.scrollTo({ top: Math.max(0, y), behavior: 'instant' }); }
  bQayt.addEventListener('click', function () { var y = joylar.pop(); if (y != null) window.scrollTo({ top: y, behavior: 'instant' }); bQayt.hidden = !joylar.length; });
  bYuq.addEventListener('click', function () { eslab(); window.scrollTo({ top: 0, behavior: 'instant' }); });
  window.addEventListener('scroll', function () { bYuq.hidden = window.scrollY < 900; }, { passive: true });

  // ---- mundarija (yon oyna): yaxlit hujjatda — tayyor mundarija; bob sahifasida — shu bobning moddalari va to'liq mundarijaga havola
  var pan = el('aside', 'oq-pan'), pb = el('div', 'oq-pan-b'), pi = el('div', 'oq-pan-i'), bYop = tugma('', '✕', T.yop);
  pan.setAttribute('aria-label', T.mund); pb.appendChild(el('span', '', T.mund)); pb.appendChild(bYop); pan.appendChild(pb); pan.appendChild(pi); document.body.appendChild(pan);
  var tayyor = ym && ym.querySelector('.qn-mund');
  if (tayyor) { pi.appendChild(tayyor.cloneNode(true)); ym.hidden = true; }
  else {
    var sec = el('section', 'qn-b'), ul = el('ul');
    Array.prototype.forEach.call(matn.querySelectorAll('article.qm'), function (a) {
      var h = a.querySelector('.qm-h'); if (!h || !a.id) return; var li = el('li'), l = el('a'), rn = h.querySelector('.qm-n'), nomi = (h.textContent || '').replace(rn ? rn.textContent : '', '').trim();
      if (rn && !nomi) {   // nomsiz modda: yolg'iz raqam emas — «1-modda» va matn boshi
        var px1 = a.querySelector('p'), tx = px1 ? px1.textContent.replace(/\s+/g, ' ').trim() : '', n1 = el('span', 'qm-n', rn.textContent.replace(/\.\s*$/, ''));
        if (tx.length > 110) { tx = tx.slice(0, 110); var bi = tx.lastIndexOf(' '); tx = (bi > 60 ? tx.slice(0, bi) : tx).replace(/[\s,;:—–-]+$/, '') + '…'; }
        li.className = 'qm-ns'; l.appendChild(n1); if (tx) { l.appendChild(document.createTextNode(' ')); l.appendChild(el('span', 'qm-p', tx)); }
      } else l.textContent = h.textContent;
      l.href = '#' + a.id; li.appendChild(l); ul.appendChild(li);
    });
    var hm = document.querySelector('.qn-nav a.qn-nm');   // to'liq mundarija — navigatsiyadagi eng qisqa manzilli havola (qonun-<kalit>.html)
    if (!hm) Array.prototype.forEach.call(document.querySelectorAll('.qn-nav a[href^="qonun-"]'), function (a) { if (!hm || a.getAttribute('href').length < hm.getAttribute('href').length) hm = a; });
    if (hm) { var p = el('p', 'qn-bs'), l2 = el('a', '', '← ' + T.tol); l2.href = hm.getAttribute('href'); p.appendChild(l2); sec.appendChild(p); }
    sec.appendChild(ul); pi.appendChild(sec);
  }
  // keng ekranda mundarija yon tomonda turadi va matnni yopmaydi (sahifa o'ngga suriladi); tor ekranda — ustidan ochiladigan oyna
  function panel(och, jim) { pan.classList.toggle('och', och); document.documentElement.classList.toggle('oq-dock', och); bMund.setAttribute('aria-expanded', och ? 'true' : 'false'); if (och) { belgi(); if (!jim) bYop.focus(); } tepa(); }
  if (window.innerWidth >= 1300) panel(true, true);
  bMund.addEventListener('click', function () { panel(!pan.classList.contains('och')); });
  bYop.addEventListener('click', function () { panel(false); bMund.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pan.classList.contains('och')) panel(false); });
  pi.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var m = document.getElementById(a.getAttribute('href').slice(1)); if (!m) return;
    e.preventDefault(); eslab(); bor(m); history.replaceState(null, '', a.getAttribute('href')); if (window.innerWidth < 1100) panel(false); belgi();
  });
  function belgi() {   // mundarijada hozir o'qilayotgan modda belgilanadi; ro'yxat faqat yon oyna ichida suriladi (sahifa joyidan qimirlamaydi)
    var arts = matn.querySelectorAll('article.qm[id]'), joriy = null, chegara = tepa() + 30;
    for (var i = 0; i < arts.length; i++) { if (arts[i].getBoundingClientRect().top <= chegara) joriy = arts[i]; else break; }
    Array.prototype.forEach.call(pi.querySelectorAll('a.oq-j'), function (x) { x.classList.remove('oq-j'); });
    if (joriy) { var l = pi.querySelector('a[href="#' + joriy.id + '"]'); if (l) { l.classList.add('oq-j'); var gb = l.closest ? l.closest('details.qn-bd') : null; if (gb && !gb.open && gb !== belgi.g) { gb.open = true; } belgi.g = gb;   /* o'qilayotgan bob mundarijada o'zi ochiladi (foydalanuvchi yopgan bo'lsa — qayta ochilmaydi) */ if (pan.classList.contains('och')) { var r = l.getBoundingClientRect(), k = pi.getBoundingClientRect(); if (r.top < k.top || r.bottom > k.bottom) pi.scrollTop += r.top - k.top - k.height / 3; } } }
  }
  var bv = 0; window.addEventListener('scroll', function () { if (!pan.classList.contains('och')) return; clearTimeout(bv); bv = setTimeout(belgi, 120); }, { passive: true });

  // ---- hujjat ichida qidirish: topilganlar bo'yaladi (CSS Highlight), ↑ ↓ bilan yuriladi
  var topilgan = [], jr = -1, HL = typeof CSS !== 'undefined' && CSS.highlights && typeof Highlight !== 'undefined';
  function tozala() { if (HL) { CSS.highlights.delete('oq'); CSS.highlights.delete('oq-j'); } topilgan = []; jr = -1; }
  function korsat(i, eslash) {
    if (!topilgan.length) return; jr = (i + topilgan.length) % topilgan.length; var r = topilgan[jr];
    if (HL) CSS.highlights.set('oq-j', new Highlight(r));
    if (eslash) eslab();
    var y = r.getBoundingClientRect().top + window.scrollY - tepa() - window.innerHeight * 0.2; window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
    son.textContent = (jr + 1) + ' / ' + topilgan.length;
  }
  function qidir() {
    tozala(); var s = sodda(inp.value.trim()); if (s.length < 2) { son.textContent = ''; bOld.disabled = bKey.disabled = true; return; }
    var w = document.createTreeWalker(matn, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode()) && topilgan.length < 2000) {
      var xom = n.nodeValue, ix = [], toza = '';   // yumshoq chiziqcha (U+00AD, bo'g'in ko'chirish) qidiruvga xalaqit bermasin
      for (var c = 0; c < xom.length; c++) if (xom.charCodeAt(c) !== 173) { ix.push(c); toza += xom[c]; }
      var t = sodda(toza), k = t.indexOf(s);
      while (k >= 0 && topilgan.length < 2000) { var r = document.createRange(); r.setStart(n, ix[k]); r.setEnd(n, ix[k + s.length - 1] + 1); topilgan.push(r); k = t.indexOf(s, k + s.length); }
    }
    bOld.disabled = bKey.disabled = !topilgan.length;
    if (!topilgan.length) { son.textContent = T.yoq; return; }
    if (HL) { var h = new Highlight(); topilgan.forEach(function (r) { h.add(r); }); CSS.highlights.set('oq', h); }
    korsat(0, true);
  }
  var qv = 0; inp.addEventListener('input', function () { clearTimeout(qv); qv = setTimeout(qidir, 220); });
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (topilgan.length) korsat(jr + (e.shiftKey ? -1 : 1)); else qidir(); } });
  bKey.addEventListener('click', function () { korsat(jr + 1); }); bOld.addEventListener('click', function () { korsat(jr - 1); }); bOld.disabled = bKey.disabled = true;

  // ---- harf o'lchami (shu brauzerda eslab qolinadi)
  var sh = 1; try { sh = parseFloat(localStorage.getItem('oq-shrift')) || 1; } catch (e) {}
  function shrift(v) { sh = Math.min(1.5, Math.max(0.85, Math.round(v * 20) / 20)); document.documentElement.style.setProperty('--oq-shrift', sh); try { localStorage.setItem('oq-shrift', sh); } catch (e) {} bKich.disabled = sh <= 0.85; bKat.disabled = sh >= 1.5; }
  shrift(sh); bKich.addEventListener('click', function () { shrift(sh - 0.1); }); bKat.addEventListener('click', function () { shrift(sh + 0.1); });

  // ---- modda raqamini bosish — shu moddaning havolasi nusxalanadi
  function xabar(m) { var x = el('div', 'oq-xabar', m); x.setAttribute('role', 'status'); document.body.appendChild(x); setTimeout(function () { x.remove(); }, 1800); }
  matn.addEventListener('click', function (e) {
    var n = e.target.closest && e.target.closest('.qm-h .qm-n'); if (!n) return; var a = n.closest('article.qm'); if (!a || !a.id) return;
    var u = location.origin + location.pathname + '#' + a.id; history.replaceState(null, '', '#' + a.id);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { xabar(T.hav); }, function () {});
  });
  // sahifa moddaga havola bilan ochilganda (…#m237) modda panel ostida qolib ketmasin
  if (location.hash && document.getElementById(location.hash.slice(1))) setTimeout(function () { bor(document.getElementById(location.hash.slice(1))); }, 60);
})();
/* Qidiruv so'rovi manzilda saqlanadi (?q=…): natijadan hujjatga o'tib, «orqaga» qaytilganda ro'yxat va so'rov joyida turadi.
   Mundarija sahifasi «?m=237» bilan ochilsa — o'sha modda turgan sahifaga o'zi o'tadi (izoh sahifalaridagi «Moddaning to'liq matni» havolalari). */
(function () {
  var q = document.getElementById('qn-q') || document.getElementById('ql-q') || document.getElementById('hj-q') || document.getElementById('hm-q');
  var p = new URLSearchParams(location.search), m = p.get('m');
  if (m && /^\d{1,4}(-\d{1,2})?$/.test(m)) {
    var x = document.getElementById('qn-q');
    if (x) fetch(x.getAttribute('data-idx'), { credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : []; }).then(function (j) {
      var k = m.replace('-', '^'); for (var i = 0; i < j.length; i++) if (String(j[i][0]) === k) { location.replace('qonun-' + x.getAttribute('data-k') + '-' + Number(j[i][2]) + '.html#m' + m); return; }
    }).catch(function () {});
    else if (document.getElementById('m' + m)) location.replace(location.pathname + '#m' + m);
  }
  if (!q) return;
  var s = p.get('q');
  if (s && s.length < 120) { q.value = s; q.dispatchEvent(new Event('input')); }
  var v = 0; q.addEventListener('input', function () { clearTimeout(v); v = setTimeout(function () { var u = new URLSearchParams(location.search); if (q.value.trim()) u.set('q', q.value.trim()); else u.delete('q'); u.delete('m'); var z = u.toString(); history.replaceState(null, '', location.pathname + (z ? '?' + z : '') + location.hash); }, 400); });
})();
/* ---------------------------------------------------------------- SHAXSIY JAVON (2026-12-25) ----------------------------------------------------------------
   1) «Davom ettirish»: har hujjatda qayerda to'xtalgani eslab qolinadi — qayta ochilganda o'sha moddaga bir bosishda o'tiladi.
   2) Xatcho'plar: paneldagi ☆ tugmasi o'qilayotgan moddani saqlaydi.
   3) Bosh sahifada «Yaqinda o'qilganlar» va «Xatcho'plar» ro'yxati.
   Hammasi faqat shu brauzerda (localStorage) saqlanadi — serverga hech narsa yuborilmaydi; kabinetga kirish shart emas. Yozuvlar DOM ga faqat textContent orqali qo'yiladi. */
(function () {
  var K = 'thq-javon';
  function oq() { try { var j = JSON.parse(localStorage.getItem(K) || '{}'); return { o: Array.isArray(j.o) ? j.o : [], x: Array.isArray(j.x) ? j.x : [] }; } catch (e) { return { o: [], x: [] }; } }
  function yoz(j) { try { localStorage.setItem(K, JSON.stringify(j)); } catch (e) {} }
  var til = (location.pathname.match(/^\/(oz|ru|en)\//) || [0, ''])[1];
  var T = {
    '': { dav: 'Davom ettiriş', yaq: 'Yaqinda öqilganlar', xat: 'Xatçöplar', xq: 'Xatçöpga qöşiş', xo: 'Xatçöpdan oliş', xqd: 'Xatçöpga qöşildi', xod: 'Xatçöpdan olindi', ol: 'Olib taşlaş', yop: 'Yopiş', tox: 'Şu yerda töxtagansiz' },
    oz: { dav: 'Давом эттириш', yaq: 'Яқинда ўқилганлар', xat: 'Хатчўплар', xq: 'Хатчўпга қўшиш', xo: 'Хатчўпдан олиш', xqd: 'Хатчўпга қўшилди', xod: 'Хатчўпдан олинди', ol: 'Олиб ташлаш', yop: 'Ёпиш', tox: 'Шу ерда тўхтагансиз' },
    ru: { dav: 'Продолжить', yaq: 'Недавно читали', xat: 'Закладки', xq: 'Добавить в закладки', xo: 'Убрать из закладок', xqd: 'Добавлено в закладки', xod: 'Убрано из закладок', ol: 'Убрать', yop: 'Закрыть', tox: 'Вы остановились здесь' },
    en: { dav: 'Continue', yaq: 'Recently read', xat: 'Bookmarks', xq: 'Add bookmark', xo: 'Remove bookmark', xqd: 'Bookmarked', xod: 'Bookmark removed', ol: 'Remove', yop: 'Close', tox: 'You stopped here' }
  }[til];
  function el(teg, sinf, yozuv) { var e = document.createElement(teg); if (sinf) e.className = sinf; if (yozuv != null) e.textContent = yozuv; return e; }
  function xabar(m) { var x = el('div', 'oq-xabar', m); x.setAttribute('role', 'status'); document.body.appendChild(x); setTimeout(function () { x.remove(); }, 1800); }
  function xavfsiz(u) { return typeof u === 'string' && /^\/(?:(?:oz|ru|en)\/)?\d{3,12}(?:\/\d{1,4})?(?:#[a-z0-9-]{1,40})?$/.test(u); }   // faqat shu saytdagi hujjat manzili
  function tiliU(u) { return (String(u).match(/^\/(oz|ru|en)\//) || [0, ''])[1]; }

  var yol = location.pathname, hm = yol.match(/^\/(?:(?:oz|ru|en)\/)?(\d{3,12})(?:\/\d{1,4})?$/), matn = document.querySelector('.qn-matn');
  if (hm) {
    var dk = (til ? '/' + til : '') + '/' + hm[1], h1 = document.querySelector('h1'), nom = h1 ? h1.textContent.replace(/\s+/g, ' ').trim().slice(0, 200) : '';
    var avval = oq().o.filter(function (x) { return x && x.k === dk; })[0];
    var arts = matn ? matn.querySelectorAll('article.qm[id]') : [];
    function joriy() { var j = null; for (var i = 0; i < arts.length; i++) { if (arts[i].getBoundingClientRect().top <= 225) j = arts[i]; else break; } return j; }
    function yorliq(a) { var n = a && a.querySelector('.qm-h .qm-n'); return n ? n.textContent.replace(/\.\s*$/, '').replace(/\s+/g, ' ').trim().slice(0, 40) : ''; }
    function manzil(a) { return yol + (a ? '#' + a.id : ''); }

    // ---- davom ettirish
    if (avval && xavfsiz(avval.u) && avval.u !== yol && avval.m && !location.hash && !/[?&]m=/.test(location.search)) {
      var qp = avval.u.split('#'), shuSahifa = qp[0] === yol, nishon = shuSahifa && qp[1] ? document.getElementById(qp[1]) : null;
      if (!shuSahifa || nishon) {
        var d = el('div', 'oq-dav'), a = el('a', '', T.dav + ': ' + avval.m), y = el('button', '', '✕');
        a.href = avval.u; y.type = 'button'; y.setAttribute('aria-label', T.yop); d.appendChild(el('span', 'oq-dav-s', T.tox + ' —')); d.appendChild(a); d.appendChild(y);
        var joy = document.querySelector('.oq-bar') || document.getElementById('hm-mund') || matn;
        if (joy) joy.parentNode.insertBefore(d, joy);
        y.addEventListener('click', function () { d.remove(); });
        a.addEventListener('click', function (e) { if (!nishon) return; e.preventDefault(); nishon.scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -70); history.replaceState(null, '', '#' + nishon.id); d.remove(); });
      }
    }

    // ---- xatcho'p tugmasi va o'qish joyini eslab qolish
    var bar = document.querySelector('.oq-bar'), bx = null;
    function bormi(u) { return oq().x.some(function (x) { return x && x.u === u; }); }
    function holat() { if (!bx) return; var bor = bormi(manzil(joriy())); bx.textContent = bor ? '★' : '☆'; bx.setAttribute('aria-pressed', bor ? 'true' : 'false'); bx.setAttribute('aria-label', bor ? T.xo : T.xq); bx.title = bor ? T.xo : T.xq; }
    if (bar && matn) {
      bx = el('button', 'oq-t oq-xat', '☆'); bx.type = 'button'; bar.appendChild(bx); holat();
      bx.addEventListener('click', function () {
        var a = joriy(), u = manzil(a), j = oq(), bor = j.x.some(function (x) { return x && x.u === u; });
        j.x = j.x.filter(function (x) { return x && x.u !== u; });
        if (!bor) { j.x.unshift({ u: u, n: nom, m: yorliq(a), t: Date.now() }); j.x = j.x.slice(0, 100); }
        yoz(j); holat(); xabar(bor ? T.xod : T.xqd);
      });
    }
    if (matn && arts.length) {
      var v = 0;
      window.addEventListener('scroll', function () {
        clearTimeout(v); v = setTimeout(function () {
          var a = joriy(), j = oq(); j.o = j.o.filter(function (x) { return x && x.k !== dk; });
          j.o.unshift({ k: dk, u: manzil(a), n: nom, m: yorliq(a), t: Date.now() }); j.o = j.o.slice(0, 8); yoz(j); holat();
        }, 700);
      }, { passive: true });
    }
  }

  // ---- bosh sahifa: yaqinda o'qilganlar va xatcho'plar
  var hq = document.getElementById('hj-q'), asos = document.getElementById('hj-asos');
  if (hq && asos && (hq.getAttribute('data-tur') || '').indexOf(',') > 0) {
    var quti = el('div', 'oq-jv-q');
    function chiz() {
      quti.textContent = ''; var j = oq();
      [[T.yaq, j.o.slice(0, 5), 'o'], [T.xat, j.x, 'x']].forEach(function (q) {
        var qat = q[1].filter(function (x) { return x && xavfsiz(x.u) && tiliU(x.u) === til && x.n; }); if (!qat.length) return;
        var sec = el('section', 'oq-jv-b'), ul = el('ul', 'ql-l oq-jv'); sec.appendChild(el('h2', 'mn-gh', q[0]));
        qat.forEach(function (x) {
          var li = el('li'), a = el('a', '', String(x.n).slice(0, 200)), o = el('button', 'oq-jv-x', '✕'); a.href = x.u; a.setAttribute('translate', 'no');
          li.appendChild(a); if (x.m) li.appendChild(el('span', 'ql-b', String(x.m).slice(0, 40)));
          o.type = 'button'; o.setAttribute('aria-label', T.ol); o.title = T.ol; li.appendChild(o);
          o.addEventListener('click', function () { var k = oq(); k[q[2]] = k[q[2]].filter(function (z) { return z && z.u !== x.u; }); yoz(k); chiz(); });
          ul.appendChild(li);
        });
        sec.appendChild(ul); quti.appendChild(sec);
      });
    }
    chiz(); asos.insertBefore(quti, asos.firstChild);
    window.addEventListener('pageshow', chiz);   // «orqaga» bilan qaytilganda ro'yxat yangilanadi
  }
})();

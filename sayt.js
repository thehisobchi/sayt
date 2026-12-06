/* THE HISOBCHI sayti: til, bandlar holati va qidiruv */
(function () {
  'use strict';
  var TG = 'https://t.me/thehisobchi';
  function ol() { try { return localStorage.getItem('til'); } catch (e) { return null; } }
  function yoz(v) { try { localStorage.setItem('til', v); } catch (e) {} }
  var til = 'uz';
  function qoy(t) {
    til = t; var b = document.body;
    document.documentElement.lang = t;
    document.title = b.getAttribute('data-t-' + t) || document.title;
    var m = document.querySelector('meta[name="description"]'); if (m && b.getAttribute('data-d-' + t)) m.setAttribute('content', b.getAttribute('data-d-' + t));
    var e = document.querySelectorAll('[data-uz]'); for (var i = 0; i < e.length; i++) e[i].textContent = e[i].getAttribute('data-' + t);
    var p = document.querySelectorAll('[data-ph-uz]'); for (var k = 0; k < p.length; k++) p[k].setAttribute('placeholder', p[k].getAttribute('data-ph-' + t));
    var tb = document.querySelectorAll('.til button'); for (var j = 0; j < tb.length; j++) tb[j].setAttribute('aria-pressed', tb[j].getAttribute('data-til') === t ? 'true' : 'false');
    if (typeof chiz === 'function') chiz();
  }

  // holat.js: tayyor bandlar ochiladi (xiralik va «Tez orada» olinadi), havolasi bo'lsa bosiladigan bo'ladi
  var H = (window.TH_HOLAT && window.TH_HOLAT.tayyor) || {};
  function bor(n) { return Object.prototype.hasOwnProperty.call(H, n); }
  (function () {
    var K = document.querySelectorAll('.karta[data-nom]');
    for (var i = 0; i < K.length; i++) {
      var k = K[i], n = k.getAttribute('data-nom');
      if (k.querySelector('.kh')) continue;   // katalogga olib boradigan bandlar doim tiniq
      if (!bor(n)) { if (!k.classList.contains('kut')) k.classList.add('kut'); continue; }
      k.classList.remove('kut'); var ns = k.querySelector('.nish'); if (ns) ns.parentNode.removeChild(ns);
      if (H[n]) (function (el, u) {
        el.classList.add('havola'); el.setAttribute('role', 'link'); el.setAttribute('tabindex', '0');
        el.addEventListener('click', function () { window.open(u, '_blank', 'noopener'); });
        el.addEventListener('keydown', function (e) { if (e.key === 'Enter') window.open(u, '_blank', 'noopener'); });
      })(k, H[n]);
    }
    var T = document.querySelectorAll('.tur');
    for (var j = 0; j < T.length; j++) { var c = T[j].children, a = [], b = [];
      for (var m = 0; m < c.length; m++) (c[m].classList.contains('kut') ? b : a).push(c[m]);
      a.concat(b).forEach(function (x) { T[j].appendChild(x); }); }
  })();

  // Qidiruv (faqat bosh sahifada)
  var q = document.getElementById('q'), nat = document.getElementById('natija'), Q = window.TH_QIDIRUV || [], chiz = null;
  function sodda(s) {   // eski va yangi alifbo, katta-kichik harf farqisiz solishtirish
    return String(s).toLowerCase().replace(/ö/g, 'o').replace(/ğ/g, 'g').replace(/ş/g, 'sh').replace(/ç/g, 'ch').replace(/ё/g, 'е').replace(/[‘’ʻ'`ʼ]/g, '').replace(/\s+/g, ' ').trim();
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  if (q && nat) {
    var M = { uz: { yoq: 'Hech narsa topilmadi. Savolingizni Telegram orqali yozing — yordam beramiz.', yoz: 'Telegram orqali yoziş', tez: 'Tez orada',
                    kb: 'Korxona haqida ma’lumot', km: 'STIR böyiça korxona ma’lumotini körsatiş xizmati tez orada işga tuşadi. Hozirça şu korxona böyiça savolingizni Telegram orqali yozing.' },
              ru: { yoq: 'Ничего не найдено. Напишите свой вопрос в Telegram — мы поможем.', yoz: 'Написать в Telegram', tez: 'Скоро',
                    kb: 'Сведения о компании', km: 'Сервис сведений о компании по ИНН скоро заработает. А пока напишите свой вопрос по этой компании в Telegram.' } };
    // Xizmatlar bo'limidagi har bir xizmat mutaxassislar katalogi orqali ochiq
    function ochiq(o) { return bor(o.n) || /^xizmatlar\.html/.test(o.s); }
    chiz = function () {
      var v = q.value.trim(); nat.textContent = '';
      if (v.length < 2) { nat.hidden = true; return; }
      var raqam = v.replace(/[\s-]/g, ''), m = M[til];
      if (/^\d{9}$/.test(raqam) || /^\d{14}$/.test(raqam)) {
        var x = el('div', 'xabar'); x.appendChild(el('b', '', m.kb + ' — ' + raqam)); x.appendChild(el('small', '', m.km));
        var a = el('a', '', m.yoz); a.href = TG; a.target = '_blank'; a.rel = 'noopener'; x.appendChild(a); nat.appendChild(x); nat.hidden = false; return;
      }
      var s = sodda(v), top = [];
      for (var i = 0; i < Q.length; i++) {
        var o = Q[i], nomi = sodda(til === 'ru' ? o.r : o.u), ikki = sodda(o.u + ' ' + o.r + ' ' + o.n), tav = sodda(til === 'ru' ? o.dr : o.du);
        var b = nomi.indexOf(s) === 0 ? 0 : ikki.indexOf(s) !== -1 ? 1 : tav.indexOf(s) !== -1 ? 2 : -1;
        if (b !== -1) top.push([b + (ochiq(o) ? 0 : 1.2), i]);
      }
      top.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
      if (!top.length) { var y = el('div', 'xabar'); y.appendChild(el('small', '', m.yoq)); var ya = el('a', '', m.yoz); ya.href = TG; ya.target = '_blank'; ya.rel = 'noopener'; y.appendChild(ya); nat.appendChild(y); nat.hidden = false; return; }
      for (var k = 0; k < top.length && k < 7; k++) {
        var it = Q[top[k][1]], l = el('a'), xz = /^xizmatlar\.html#(.+)$/.exec(it.s); l.href = xz ? 'hamkorlar.html?y=' + xz[1] : it.s;
        if (!ochiq(it)) l.appendChild(el('span', 'belgi', m.tez));
        l.appendChild(el('b', '', til === 'ru' ? it.r : it.u)); l.appendChild(el('small', '', til === 'ru' ? it.dr : it.du)); nat.appendChild(l);
      }
      nat.hidden = false;
    };
    q.addEventListener('input', chiz);
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = nat.querySelector('a'); if (a && !nat.hidden) a.click(); } else if (e.key === 'Escape') { q.value = ''; chiz(); } });
  }

  var sor = (location.search.match(/[?&]lang=(uz|ru)/) || [])[1];
  qoy(sor || ol() || (/^ru/i.test(navigator.language || '') ? 'ru' : 'uz'));
  var tb = document.querySelectorAll('.til button');
  for (var i = 0; i < tb.length; i++) tb[i].addEventListener('click', function () { var x = this.getAttribute('data-til'); yoz(x); qoy(x); });
})();

/* Kirish tugmasi: kirgan foydalanuvchiga «Kabinet» deb ko'rsatiladi */
(function () {
  var b = document.querySelector('.kirb'); if (!b) return;
  var bor = ''; try { bor = localStorage.getItem('thKab') || ''; } catch (e) {}
  var s = b.querySelector('.kirm');
  if (bor && s) { s.setAttribute('data-uz', 'Kabinet'); s.setAttribute('data-ru', 'Кабинет'); var t = 'uz'; try { t = localStorage.getItem('til') || 'uz'; } catch (e) {} s.textContent = s.getAttribute('data-' + t); b.classList.add('ichida'); }
  if (/kabinet\.html$/.test(location.pathname)) b.setAttribute('aria-current', 'page');
})();

/* «← Orqaga»: sayt ichidan kelgan bo'lsa — aynan oldingi sahifaga (o'sha joyiga) qaytadi; tashqaridan kelgan bo'lsa — havoladagi sahifaga */
(function () {
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.orqa'); if (!a) return;
    var ichki = false; try { ichki = !!document.referrer && new URL(document.referrer).origin === location.origin && document.referrer !== location.href; } catch (x) {}
    if (ichki && history.length > 1) { e.preventDefault(); history.back(); }
  });
})();
// Pastki qatordagi yil har yili o'zi yangilanadi
(function () { var y = String(new Date().getFullYear()); document.querySelectorAll('.yil').forEach(function (s) { s.textContent = y; }); })();
// Ilova (PWA): o'rnatish tugmasi va oflayn ishlash
(function () {
  if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  var ichida = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (ichida) return;   // ilova allaqachon o'rnatilgan va ichidan ochilgan — tugma kerak emas
  var ua = navigator.userAgent || '', ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var tugmalar = [].slice.call(document.querySelectorAll('.ornat')), taklif = null;
  function korsat(b) { tugmalar.forEach(function (t) { t.hidden = !b; }); }
  function ru() { return document.documentElement.lang === 'ru'; }
  function iosOyna() {
    var ul = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v13"/><path d="M8 7l4-4 4 4"/><path d="M5 12v8h14v-8"/></svg>';
    var qo = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
    var safari = !/CriOS|FxiOS|EdgiOS|OPiOS|YaBrowser|GSA\//.test(ua);   // iPhone'da ilova faqat Safari orqali ishonchli o'rnatiladi
    var R = ru(), qadam = [], izoh;
    if (safari) {
      izoh = R ? 'На iPhone и iPad приложение устанавливается через Safari.' : 'iPhone va iPad’da ilova Safari brauzeri orqali örnatiladi.';
    } else {
      izoh = R ? 'На iPhone и iPad приложение устанавливается только через браузер <b class="saf">Safari</b>. Сейчас сайт открыт в другом браузере.' : 'iPhone va iPad’da ilova faqat <b class="saf">Safari</b> brauzeri orqali örnatiladi. Hozir sayt boşqa brauzerda oçilgan.';
      qadam.push(R ? 'Нажмите <button type="button" class="nusxa">Скопировать ссылку</button>' : '<button type="button" class="nusxa">Havolani nusxalaş</button> tugmasini bosing');
      qadam.push(R ? 'Откройте <strong class="saf">Safari</strong>, вставьте ссылку в адресную строку и откройте сайт' : '<strong class="saf">Safari</strong>ni oçing, havolani manzil satriga qöying va saytni oçing');
    }
    qadam.push(R ? 'Нажмите ' + ul + ' «Поделиться» на панели Safari' : 'Safari panelidagi ' + ul + ' «Ulaşiş» (Share) belgisini bosing');
    qadam.push(R ? 'Выберите ' + qo + ' «На экран «Домой»»' : qo + ' «Ekranga qöşiş» (Add to Home Screen) ni tanlang');
    qadam.push(R ? 'Нажмите «Добавить»' : '«Qöşiş» (Add) ni bosing');
    var li = qadam.map(function (q, i) { return '<li><b>' + (i + 1) + '</b><span>' + q + '</span></li>'; }).join('');
    var o = document.createElement('div'); o.className = 'ornat-oyna';
    o.innerHTML = '<div class="q" role="dialog" aria-modal="true"><h3>' + (R ? 'Установить приложение' : 'Ilovani örnatiş') + '</h3><p class="saf-izoh">' + izoh + '</p><ol>' + li + '</ol><button type="button" class="yop">' + (R ? 'Понятно' : 'Tuşunarli') + '</button></div>';
    o.addEventListener('click', function (e) {
      var n = e.target.closest && e.target.closest('.nusxa');
      if (n) {
        var ok = function () { n.textContent = R ? '✓ Скопировано' : '✓ Nusxalandi'; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText('https://thehisobchi.uz/').then(ok, function () { prompt('', 'https://thehisobchi.uz/'); });
        else prompt('', 'https://thehisobchi.uz/');
        return;
      }
      if (e.target === o || (e.target.closest && e.target.closest('.yop'))) o.remove();
    });
    document.body.appendChild(o);
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); taklif = e; korsat(true); });
  window.addEventListener('appinstalled', function () { taklif = null; korsat(false); });
  if (ios) korsat(true);
  tugmalar.forEach(function (t) {
    t.addEventListener('click', function () {
      if (taklif) { taklif.prompt(); taklif.userChoice.then(function (r) { if (r.outcome === 'accepted') korsat(false); taklif = null; }); }
      else if (ios) iosOyna();
    });
  });
})();
// Office sahifasi: bitta yuklab olish tugmasi qurilmaga moslashadi
(function () {
  var q = document.getElementById('office-yukla'); if (!q) return;
  var ua = navigator.userAgent || '';
  var android = /Android/i.test(ua), ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var win = /Windows/i.test(ua) && !android, mac = !ios && /Macintosh|Mac OS X/.test(ua), linux = !android && /Linux|X11|CrOS/.test(ua);
  if (win) return;   // Windows: tugma o'zgarmaydi — fayl yuklanadi
  var a = q.querySelector('a.tugma'), iz = q.querySelector('.yizoh'), ru = document.documentElement.lang === 'ru';
  function yoz(el, uz, r) { if (!el) return; el.setAttribute('data-uz', uz); el.setAttribute('data-ru', r); el.textContent = ru ? r : uz; }
  var tz = android ? 'Android' : ios ? 'iOS' : mac ? 'macOS' : linux ? 'Linux' : '';
  a.removeAttribute('href'); a.classList.add('ochmas'); a.setAttribute('aria-disabled', 'true');
  var o = a.querySelector('[aria-hidden]'); if (o) o.remove();
  yoz(a.querySelector('span'), tz ? tz + ' versiyasi tez orada' : 'Bu tizim uçun versiya tez orada', tz ? 'Версия для ' + tz + ' скоро' : 'Версия для этой системы скоро');
  yoz(iz, 'Hozircha THE HISOBCHI Office Windows 10 va 11 uçun. Uni Windows kompyuterda şu sahifani oçib yuklab oling.', 'Пока THE HISOBCHI Office доступен для Windows 10 и 11. Откройте эту страницу на компьютере с Windows и скачайте.');
})();

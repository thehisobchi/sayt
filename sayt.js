/* telefon yoki planşet — dastur sahifalarida «Telefonda oçiş» körsatiladi (2026-12-20) */
(function () { try { if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent))) document.documentElement.classList.add('tel'); } catch (e) {} })();
/* Til va kun/tun rejimi hamma bölimda bir xil (Bratan, 01.01.2027): qonun.thehisobchi.uz — alohida manzil, localStorage u yerga ötmaydi.
   Şuning uçun tanlov umumiy cookie'da (.thehisobchi.uz) turadi; localStorage — nusxasi. Cookie ustun. */
window.thTanlov = (function () {
  var UMUM = /(^|\.)thehisobchi\.uz$/.test(location.hostname), ASOSIY = !/^qonun\./.test(location.hostname);
  function kuki(k) { var m = document.cookie.match(new RegExp('(?:^|; )' + k + '=([a-z]+)')); return m ? m[1] : null; }
  function kukiYoz(k, v) { try { document.cookie = k + '=' + v + '; path=/; max-age=31536000; SameSite=Lax' + (UMUM ? '; domain=.thehisobchi.uz' : '') + (location.protocol === 'https:' ? '; Secure' : ''); } catch (e) {} }
  function lok(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lokYoz(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var R = { til: /^(yn|oz|ru|en)$/, 'th-tema': /^(kun|tun)$/ };
  ['til', 'th-tema'].forEach(function (k) {
    var c = kuki(k), l = lok(k); if (k === 'til' && l === 'uz') l = 'yn';
    if (c && R[k].test(c)) { if (l !== c) lokYoz(k, c); } else if (ASOSIY && l && R[k].test(l)) kukiYoz(k, l);   // eski tanlov faqat asosiy saytdan köçiriladi
  });
  return { ol: function (k) { var c = kuki(k); return c && R[k].test(c) ? c : lok(k); }, yoz: function (k, v) { lokYoz(k, v); if (R[k].test(v)) kukiYoz(k, v); } };
})();
/* THE HISOBCHI sayti: til, bandlar holati va qidiruv */
(function () {
  'use strict';
  var TG = 'https://t.me/TheHisobchiAloqaBot?start=sayt';
  function ol() { try { var v = window.thTanlov.ol('til'); return v === 'uz' ? 'yn' : v; } catch (e) { return null; } }   // eski lotin tanlagan bölsa — lotin
  function yoz(v) { window.thTanlov.yoz('til', v); }
  // Til sahifa manzilidan: / — lotin (asosiy), /oz/ — kirill, /ru/ — rus. Eski lotin (/lotin/) 2026-12-20 da olib taşlandi.
  var HT = document.documentElement, SAHIFA_TIL = HT.getAttribute('data-til') || 'yn', PAPKA = { yn: '', oz: 'oz', ru: 'ru', en: 'en' };
  if (SAHIFA_TIL === 'uz') SAHIFA_TIL = 'yn';
  var YAKKA = !!document.querySelector('.til a[href^="?"]');   // faqat ildizda bo'lgan sahifa (kabinet): til joyida almashadi
  var EN = SAHIFA_TIL === 'en';   // inglizça (2026-12-21): ruscha matn asosida, data-en yoki en.js lug'ati bilan
  var til = (SAHIFA_TIL === 'ru' || EN) ? 'ru' : 'uz', yozuv = (SAHIFA_TIL === 'ru' || EN) ? 'yn' : SAHIFA_TIL;
  // \u2068…\u2069 (ko'rinmas «ajratiş» belgilari) ichidagi matn — foydalanuvçi kiritgan ism/nom: hech qaysi yozuvga ögirilmaydi (Bratan, 2026-12-22)
  var HIMOYA = new RegExp("⁨[^⁩]*⁩|https?://\\S+|\\b(?:[a-z0-9-]+\\.)+(?:uz|com|ru|org|net)\\b|[\\w.+-]+@[\\w-]+\\.[\\w.]+|@\\w+(?:-\\w+)*|\\bCC BY(?:-[A-Z]{2})*(?: \\d\\.\\d)?(?: IGO)?|\\bTHE HISOBCHI(?: (?:Chat|Operator|AI|Tax|Office|Ijara)\\b(?:, (?:Tax|Office|Ijara)\\b)*)?|\\bTax\\b|\\bOffice\\b|\\(Yes\\)|\\bthehisobchi(?:\\.uz)?\\b|\\b(?:ITECHNOLOGY|WEFB)\\b|\\b(?:Nest One|Tashkent City)\\b|\\bTH[A-Z][A-Za-z]*\\b|\\bTH(?=[-\\s])|\\bVIP\\b|\\bE-IMZO\\b|\\bGoogle (?:Disk|Drive|Play|Chrome|Docs|Sheets|Maps|Business)\\b|\\bDisk\\b|\\b(?:Play Market|App Store)\\b|«[^«»\\n]{1,80}\\.(?:json|xlsx|xls|docx|doc|pdf|csv|zip|exe|png|jpg|txt)»|[\\w-]+\\.(?:json|xlsx|xls|docx|doc|pdf|csv|zip|exe|png|jpg|txt)\\b|\\b(?:ASIA ALLIANCE(?: BANK)?|ANOR BANK|UZUM BANK|APEX BANK|HAYOT BANK|POYTAXT BANK|SODEROT Bank|ABB Davr Bank|TBC Bank|Tenge Bank|AVO bank|Open bank|Octobank|Ziraat Bank Uzbekistan|Universal bank|Orient Finans|Madad Invest Bank|Hi-Tech bank|ABB|TBC|ANOR|UZUM|APEX|SODEROT|AVO|E-ijara|E-notarius|E-auksion|e-Stat|ISA|Moody’s)(?![\\w‘’'])|\\b(?:OneID|MyID|Mobile-ID|NAPP|UZINFOCOM|LexUZ|SWIFT|Visa|Mastercard|Humo|Uzcard|HUMO|UZCARD|Paynet|AmCham|UzEx|FinTech|InFinBank|Triodos|DEG|OTP|KDB)\\b|\\bUzQR\\b|\\bIFRS\\b|\\b(?:Office|Word|Excel|PowerPoint|PDF|Windows|Telegram|Google|Instagram|YouTube|Android|iOS|OLX|QR|API|Jost|Payme|Click|Uzum|Didox|GitHub|Facebook|Gmail|Viber|WhatsApp|Linux|macOS|ChatGPT|Gemini|Workers|Microsoft|Cloudflare|Chrome|Edge|Firefox|Safari|Opera|Apple|iPhone|iPad|MacBook|TikTok|LinkedIn|Zoom|Skype|MetaTrader|AI|OpenStreetMap|geoBoundaries|OCHA|ODbL|GeoJSON|JSON|CSV|ZIP|XML|USB|URL|PIN|VIN|IMEI|GPS|NFC|PWA|Wi-Fi|username|email|e-mail|HTTPS|HTML|ID|IP|IT|SMS|TH)\\b|(?<![.\\w])(?:I{1,3}|IV|VI{0,3}|IX|X)(?![.\\w])|\\b[A-Za-z]*(?:w|c(?!h))[A-Za-z]*\\b|<[^>]+>|&\\w+;|\\{[^}]*\\}", 'g');   // kirill.py dan avtomatik (himoya_sinx.py)
  function parcha(s, f) { var o = '', i = 0, m; HIMOYA.lastIndex = 0; while ((m = HIMOYA.exec(s))) { o += f(s.slice(i, m.index)) + m[0]; i = m.index + m[0].length; } return o + f(s.slice(i)); }
  var QOLSIN = { MChJ: 1, JShDS: 1, JShShIR: 1, YaTT: 1, JShSh: 1 };
  function lat1(t) {
    t = t.replace(/Ş/g, 'Sh').replace(/ş/g, 'sh').replace(/Ç/g, 'Ch').replace(/ç/g, 'ch').replace(/Ö/g, 'O‘').replace(/ö/g, 'o‘').replace(/Ğ/g, 'G‘').replace(/ğ/g, 'g‘');
    t = t.replace(/([OoGg])['ʻ`’]/g, '$1‘').replace(/'/g, '’');
    return t.replace(/[A-Za-z‘]+/g, function (w) { if (QOLSIN[w] || w.length < 3) return w; return /[a-gi-z‘]/.test(w.replace(/Sh|Ch/g, '')) ? w : w.replace(/Sh|Ch/g, function (x) { return x.toUpperCase(); }); });
  }
  var H1 = { a: 'а', b: 'б', d: 'д', f: 'ф', g: 'г', h: 'ҳ', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'қ', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', x: 'х', y: 'й', z: 'з', c: 'с' };
  var UNLI = 'aeiouAEIOUоаэиуўОАЭИУЎ', Y2 = { o: 'ё', u: 'ю', a: 'я', e: 'е' };
  function kir1(t) {
    var r = '', i = 0, n = t.length;
    while (i < n) {
      var c = t[i], lo = c.toLowerCase(), up = c !== lo, nx = t[i + 1] || '', nx2 = t[i + 2] || '', nl = nx.toLowerCase();
      var U = function (x) { return up ? x.toUpperCase() : x; };
      if ((lo === 'o' || lo === 'g') && (nx === '‘' || nx === 'ʻ')) { r += U(lo === 'o' ? 'ў' : 'ғ'); i += 2; continue; }
      if ((lo === 's' || lo === 'c') && nl === 'h') { r += U(lo === 's' ? 'ш' : 'ч'); i += 2; continue; }
      if (lo === 'y' && nl && 'oaue'.indexOf(nl) !== -1 && !(nl === 'o' && (nx2 === '‘' || nx2 === 'ʻ'))) { r += U(Y2[nl]); i += 2; continue; }
      if (lo === 'e') { var bosh = i === 0 || !/[A-Za-zЀ-ӿ‘]/.test(t[i - 1]); r += U(bosh || UNLI.indexOf(t[i - 1]) !== -1 ? 'э' : 'е'); i++; continue; }
      if (c === '’' || c === 'ʼ') { r += i === 0 ? '’' : 'ъ'; i++; continue; }
      if (H1[lo]) { r += U(H1[lo]); i++; continue; }
      r += c; i++;
    }
    return r;
  }
  function thLat(s) { return parcha(String(s), lat1); }
  // Ruschadan o'zlashgan so'zlar kirillda asl imlosida (kirill.py dagi LUG bilan bir xil, 2026-12-13)
  var LUG = [["yanvar", "январ", 1], ["fevral", "феврал", 1], ["aprel", "апрел", 1], ["iyun", "июн", 1], ["iyul", "июл", 1], ["sentabr", "сентябр", 1], ["oktabr", "октябр", 1], ["noyabr", "ноябр", 1], ["dekabr", "декабр", 1], ["kalendar", "календар", 1], ["parol", "парол", 1], ["profil", "профил", 1], ["portfel", "портфел", 1], ["model", "модел", 1], ["kalkulyator", "калькулятор", 0], ["kompyuter", "компьютер", 0], ["litsenz", "лиценз", 0], ["koeffitsiyent", "коэффициент", 0], ["aksiz", "акциз", 0], ["obyekt", "объект", 0], ["subyekt", "субъект", 0], ["protsent", "процент", 0], ["protsess", "процесс", 0], ["konsult", "консульт", 0], ["kontrol", "контрол", 1], ["fayl", "файл", 0], ["avtomobil", "автомобил", 1], ["konsept", "концепт", 0], ["tsentr", "центр", 0], ["spetsial", "специал", 0], ["sotsial", "социал", 0], ["assots", "ассоц", 0], ["retsept", "рецепт", 0], ["shveytsar", "швейцар", 0], ["federats", "федерац", 0], ["organizats", "организац", 0], ["kvitants", "квитанц", 0]], ICHKI = [["tsiya", "ция"], ["tsion", "цион"], ["ksiya", "кция"]];   // kirill.py dan avtomatik (himoya_sinx.py); ICHKI shu qatorda — 2026-12-23 da tushib qolib, sayt.js ishdan chiqqan edi
  var LUG_RE = new RegExp('(^|[^A-Za-z‘’])(' + LUG.map(function (x) { return x[0]; }).join('|') + ")([A-Za-z‘’]*)", 'gi');
  var ICH_RE = new RegExp(ICHKI.map(function (x) { return x[0]; }).join('|'), 'gi');
  function katta(asl, k) { return asl.length > 1 && asl === asl.toUpperCase() ? k.toUpperCase() : (asl[0] !== asl[0].toLowerCase() ? k[0].toUpperCase() + k.slice(1) : k); }
  function lug(t) {
    t = t.replace(LUG_RE, function (m, old, ozak, dum) { var x = LUG.filter(function (q) { return q[0] === ozak.toLowerCase(); })[0]; return old + katta(ozak, x[1]) + (x[2] && !dum ? 'ь' : '') + dum; });
    return t.replace(ICH_RE, function (m) { var x = ICHKI.filter(function (q) { return q[0] === m.toLowerCase(); })[0]; return katta(m, x[1]); });
  }
  var QOSH = new RegExp("\\b(Google (?:Disk|Drive|Play|Chrome|Docs|Sheets|Maps|Business)|Disk)(?=[a-z‘])", 'g');   // brend nomiga yopishgan qo'shimcha: «Google Disk’ка» — kirill.py dan avtomatik
  function thKir(s) { if (s == null) return ''; s = String(s); return parcha(thLat(s).replace(QOSH, '$1’'), function (t) { return kir1(lug(t)); }); }   // bo'sh qiymat yozuvga aylanib chiqmasin (2026-12-25)
  window.thLat = thLat; window.thKir = thKir; window.thHimoya = HIMOYA;   // thHimoya — bo'g'in ko'chirish brend nomlarini bo'lmasin (2026-12-27)
  window.thIsm = function (x) { x = String(x == null ? '' : x); return x ? '\u2068' + x.replace(/[\u2068\u2069]/g, '') + '\u2069' : x; };
  function uzMatn(s) { return yozuv === 'oz' ? thKir(s) : s; }
  function bitta(el) {
    if (til === 'ru') { if (EN && el.hasAttribute('data-en')) el.textContent = el.getAttribute('data-en'); else if (el.hasAttribute('data-ru')) el.textContent = EN && window.thEn ? window.thEn(el.getAttribute('data-ru')) : el.getAttribute('data-ru'); return; }
    el.textContent = uzMatn(el.getAttribute('data-uz'));
  }
  // Til tengligi (30.12.2026): skript chizgan kartochka matniga ham eng uzun tildagi nusxasi (data-bo) yoziladi — til almashganda kartochka bo'yi o'zgarmaydi.
  // Tayyor sahifalarda buni nazorat/til_teng.py oldindan yozib qo'yadi; ko'rinishi — sayt.css dagi [data-bo].
  var ENI = null, KART = '.karta,.plitka,.mn-hk,.bs5-p,.kl-taklif,.kq';
  function eni(s) { try { ENI = ENI || document.createElement('canvas').getContext('2d'); ENI.font = '16px Commissioner, sans-serif'; return ENI.measureText(s).width; } catch (e) { return s.length; } }
  function tengla(r) {
    var e = (r || document).querySelectorAll('[data-uz][data-ru]');
    for (var i = -1; i < e.length; i++) {
      var x = i < 0 ? r : e[i]; if (!x || !x.getAttribute || !x.getAttribute('data-uz') || !x.closest(KART) || x.closest('.tugma,.nish,.bs5-pt,button')) continue;
      var o = x.parentNode, n = /^(P|H2|H3|B|SMALL|DIV)$/.test(x.nodeName) ? x : (/^(A|SPAN)$/.test(x.nodeName) && o && /^(P|H2|H3)$/.test(o.nodeName) && o.children.length === 1 ? o : null);
      if (!n || n.hasAttribute('data-bo') || (n === x && x.children.length)) continue;
      var u = x.getAttribute('data-uz'), ru = x.getAttribute('data-ru'), v = [u, thKir(u), ru, x.getAttribute('data-en') || (window.thEn ? window.thEn(ru) : '')], b = '', k = -1;
      for (var j = 0; j < 4; j++) { var w = v[j] ? eni(v[j]) : 0; if (w > k) { k = w; b = v[j]; } }
      if (b) n.setAttribute('data-bo', b);
    }
  }
  function hammasi(r) {
    var e = (r || document).querySelectorAll('[data-uz]'); for (var i = 0; i < e.length; i++) bitta(e[i]);
    var p = (r || document).querySelectorAll('[data-ph-uz]'); for (var k = 0; k < p.length; k++) p[k].setAttribute('placeholder', til === 'ru' ? ((EN && p[k].getAttribute('data-ph-en')) || p[k].getAttribute('data-ph-ru')) : uzMatn(p[k].getAttribute('data-ph-uz')));
  }
  function qoy() {
    var b = document.body;
    HT.lang = EN ? 'en' : (til === 'ru' ? 'ru' : (yozuv === 'oz' ? 'uz-Cyrl' : 'uz')); window.TH_EN_FAOL = EN;
    if (YAKKA) { var tt = (EN && b.getAttribute('data-t-en')) || b.getAttribute('data-t-' + til); if (tt) document.title = til === 'ru' ? tt : uzMatn(tt); }
    hammasi(document); tengla(document);
    var joriy = EN ? 'en' : (til === 'ru' ? 'ru' : yozuv);
    var ta = document.querySelectorAll('.til a'); for (var j = 0; j < ta.length; j++) { var k = ta[j].getAttribute('data-til'); if (k === joriy) ta[j].setAttribute('aria-current', 'true'); else ta[j].removeAttribute('aria-current'); }
    var sm = document.querySelector('.til summary'), NM = { yn: ['Özbekça', 'UZ', 'uz'], oz: ['Ўзбекча', 'ЎЗ', 'uz-Cyrl'], ru: ['Русский', 'RU', 'ru'], en: ['English', 'EN', 'en'] };   // bitta tugma: joriy til nomi (2026-12-21)
    if (sm && NM[joriy]) { var v = NM[joriy], tu = sm.querySelector('.tu'), tq = sm.querySelector('.tq'); if (tu) { tu.textContent = v[0]; tu.lang = v[2]; } if (tq) tq.textContent = v[1]; }
    if (typeof chiz === 'function') chiz();
    if (EN && YAKKA) enYukla(); else if (EN && window.thEnHammasi) window.thEnHammasi();
  }
  function enYukla() { if (window.thEnHammasi) { window.thEnHammasi(); return; } if (document.getElementById('th-en-js')) return; var sc = document.createElement('script'); sc.id = 'th-en-js'; sc.src = '/en.js'; sc.onload = function () { if (EN && window.thEnHammasi) window.thEnHammasi(); }; document.head.appendChild(sc); }
  // Boshqa skriptlar keyin chizgan matnlar ham sahifa yozuviga o'giriladi
  if (window.MutationObserver) new MutationObserver(function (ml) {
    for (var q = 0; q < ml.length; q++) for (var h = 0; h < ml[q].addedNodes.length; h++) if (ml[q].addedNodes[h].nodeType === 1) tengla(ml[q].addedNodes[h]);
    if (til === 'ru' && !YAKKA) return;
    for (var i = 0; i < ml.length; i++) for (var j = 0; j < ml[i].addedNodes.length; j++) {
      var n = ml[i].addedNodes[j]; if (n.nodeType !== 1) continue;
      if (n.hasAttribute('data-uz')) bitta(n); hammasi(n);
    }
  }).observe(document.documentElement, { childList: true, subtree: true });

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
    var M = { uz: { yoq: 'Hech narsa topilmadi. Savolingizni Telegram orqali yozing — yordam beramiz.', yoz: 'Telegram orqali yoziş', tez: 'Tez orada' },
              ru: { yoq: 'Ничего не найдено. Напишите свой вопрос в Telegram — мы поможем.', yoz: 'Написать в Telegram', tez: 'Скоро' } };
    // Xizmatlar bo'limidagi har bir xizmat mutaxassislar katalogi orqali ochiq
    function ochiq(o) { return bor(o.n) || /^xizmatlar\.html/.test(o.s); }
    chiz = function () {
      var v = q.value.trim(); nat.textContent = '';
      if (v.length < 2) { nat.hidden = true; return; }
      var m = M[til];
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

  // Saqlangan til: lotin sahifaga kelganda boshqa tilni tanlagan bo'lsa, o'sha versiyaga o'tadi (qidiruv robotlari uchun emas)
  var pref = ol();
  if (YAKKA) { var sq = (location.search.match(/[?&]til=(yn|uz|oz|ru|en)/) || [])[1]; if (sq === 'uz') sq = 'yn'; var tq = sq || pref || 'yn'; EN = tq === 'en'; til = (tq === 'ru' || EN) ? 'ru' : 'uz'; yozuv = (tq === 'ru' || EN) ? 'yn' : tq; }
  else if (SAHIFA_TIL === 'yn' && PAPKA[pref] && !/bot|crawl|spider/i.test(navigator.userAgent)) { location.replace('/' + PAPKA[pref] + location.pathname.replace(/^\/(lotin|oz|ru|en)\//, '/') + location.search + location.hash); return; }
  qoy();
  var ta = document.querySelectorAll('.til a');
  // til almaştirilganda odam turgan joyida qoladi: manzildagi sörov (?y=…, ?m=…, ?stir=…) va langar yangi tildagi havolaga ham ötadi (Bratan, 01.01.2027)
  function tilHavola() { if (YAKKA) return; for (var n = 0; n < ta.length; n++) ta[n].setAttribute('href', ta[n].getAttribute('href').split(/[?#]/)[0] + location.search + location.hash); }
  for (var i = 0; i < ta.length; i++) ['pointerdown', 'focus', 'click'].forEach(function (h) { ta[i].addEventListener(h, tilHavola); });
  for (i = 0; i < ta.length; i++) ta[i].addEventListener('click', function (e) {
    var x = this.getAttribute('data-til'); yoz(x);
    if (YAKKA) { e.preventDefault(); var eski = EN; EN = x === 'en'; if (eski && !EN) { location.reload(); return; } til = (x === 'ru' || EN) ? 'ru' : 'uz'; yozuv = (x === 'ru' || EN) ? 'yn' : x; var d = document.querySelector('details.til'); if (d) d.removeAttribute('open'); qoy(); }
  });
  // ochiladigan ro'yxat: tashqariga bosilsa yopiladi
  document.addEventListener('click', function (e) { var d = document.querySelector('details.til[open]'); if (d && !d.contains(e.target)) d.removeAttribute('open'); });
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; var d = document.querySelector('details.til[open]'); if (d) { d.removeAttribute('open'); var q = d.querySelector('summary'); if (q) q.focus(); } });
})();

/* Kirish tugmasi: kirgan foydalanuvchiga «Kabinet» deb ko'rsatiladi */
(function () {
  var b = document.querySelector('.kirb'); if (!b) return;
  var bor = ''; try { bor = localStorage.getItem('thKab') || ''; } catch (e) {}
  var s = b.querySelector('.kirm');
  if (bor && s) { s.setAttribute('data-uz', 'Kabinet'); s.setAttribute('data-ru', 'Кабинет'); s.textContent = document.documentElement.lang === 'en' ? 'Account' : (/^(ru|uz-Cyrl)$/.test(document.documentElement.lang) ? 'Кабинет' : 'Kabinet'); b.classList.add('ichida'); }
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
  if (/^qonun\./.test(location.hostname)) return;   // ilova — asosiy sayt; qonun bölimidan alohida ilova örnatilmaydi
  if (ichida) return;   // ilova allaqachon o'rnatilgan va ichidan ochilgan — tugma kerak emas
  var ua = navigator.userAgent || '', ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var tugmalar = [].slice.call(document.querySelectorAll('.ornat')), taklif = null;
  function korsat(b) { tugmalar.forEach(function (t) { t.hidden = !b; }); }
  function ru() { return /^(ru|en)$/.test(document.documentElement.lang); }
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
// Office sahifasi (2026-12-20): Windows — yuklab oliş va onlayn; telefon — «Telefonda oçiş» (CSS: html.tel);
// macOS / Linux — to'liq versiya hozirça yöq, şuning uçun asosiy tugma — onlayn versiya («tez orada» yozuvi körsatilmaydi).
(function () {
  var q = document.getElementById('office-yukla'); if (!q || document.documentElement.classList.contains('tel')) return;
  var ua = navigator.userAgent || '';
  if (/Windows/i.test(ua)) return;
  var tz = /Macintosh|Mac OS X/.test(ua) ? 'macOS' : /CrOS/.test(ua) ? 'Chromebook' : 'Linux', ru = /^(ru|en)$/.test(document.documentElement.lang);
  var k = q.querySelector('.faqat-kom'), yuk = k && k.querySelector('a.tugma.asosiy'), onl = k && k.querySelector('a.tugma.ikkinchi'); if (!yuk || !onl) return;
  yuk.remove(); onl.classList.remove('ikkinchi'); onl.classList.add('asosiy');
  var iz = q.querySelector('.yizoh .faqat-kom'); if (!iz) return;
  var uz = 'To\'liq THE HISOBCHI Office hozirça Windows uçun. ' + tz + 'da onlayn versiya brauzerda işlaydi: Word, Excel va PDF fayllarni oçiş, tahrirlaş va saqlaş.', r = 'Полный THE HISOBCHI Office пока для Windows. На ' + tz + ' работает онлайн-версия в браузере: открывайте, правьте и сохраняйте файлы Word, Excel и PDF.';
  var y = document.documentElement.getAttribute('data-til'), sp = document.createElement('span'); sp.setAttribute('data-uz', uz); sp.setAttribute('data-ru', r);
  sp.textContent = ru ? r : (y === 'oz' && window.thKir ? window.thKir(uz) : (y === 'uz' && window.thLat ? window.thLat(uz) : uz)); iz.textContent = ''; iz.appendChild(sp);
})();
/* Kunduzgi / tungi rejim (2026-12-11): tanlov shu brauzerda eslab qolinadi; tanlanmagan bo'lsa — qurilma sozlamasiga ergashadi */
(function () {
  var H = document.documentElement;
  function qoy(t, saqla) { H.setAttribute('data-tema', t); if (saqla) window.thTanlov.yoz('th-tema', t); }
  [].forEach.call(document.querySelectorAll('.tema:not(.izla-b)'), function (b) {
    b.addEventListener('click', function () { qoy(H.getAttribute('data-tema') === 'tun' ? 'kun' : 'tun', true); });
  });
  // boşqa bölimda yoki oynada almaştirilgan bölsa — bu sahifaga qaytganda ham öşa rejim
  function moslash() { var s = window.thTanlov.ol('th-tema'); if ((s === 'kun' || s === 'tun') && s !== H.getAttribute('data-tema')) qoy(s, false); }
  window.addEventListener('pageshow', moslash); document.addEventListener('visibilitychange', function () { if (!document.hidden) moslash(); });
  try {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    var ozgar = function (e) { var s = window.thTanlov.ol('th-tema'); if (s !== 'kun' && s !== 'tun') qoy(e.matches ? 'tun' : 'kun', false); };
    if (mq.addEventListener) mq.addEventListener('change', ozgar); else if (mq.addListener) mq.addListener(ozgar);
  } catch (e) {}
})();
/* Telegram ichida (@TheHisobchiBot Mini App) ochilganda: Telegram'ga sahifa tayyorligini bildirish va to'liq ekranga yoyish */
(function () {
  'use strict';
  var tg = /tgWebApp/.test(location.hash) || !!window.TelegramWebviewProxy || /Telegram/i.test(navigator.userAgent);
  if (!tg) return;
  document.documentElement.classList.add('telegram');
  var s = document.createElement('script'); s.src = 'https://telegram.org/js/telegram-web-app.js'; s.async = true;
  s.onload = function () { try { var w = window.Telegram && window.Telegram.WebApp; if (!w || !w.initData && !/tgWebApp/.test(location.hash)) return; w.ready(); w.expand(); w.setHeaderColor && w.setHeaderColor('#696A30'); } catch (e) {} };
  document.head.appendChild(s);
})();
/* Tasdiq belgisi narxi BHMga bog'langan (2026-12-13): sahifadagi [data-gal] yozuvlari yig'ilgan paytdagi narxni ko'rsatadi —
   BHM o'zgargan bo'lsa, /narx dan joriy narx olinib, ikki tildagi matnda ham almashtiriladi. */
(function () {
  var L = document.querySelectorAll('[data-gal]'); if (!L.length || !window.fetch) return;
  var api = String((window.TH_KABINET || {}).api || 'https://api.thehisobchi.uz').replace(/\/+$/, '');
  function f(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  fetch(api + '/narx').then(function (r) { return r.json(); }).then(function (j) {
    if (!j || !(j.narx > 0)) return;
    [].forEach.call(L, function (e) {
      var o = Number(e.getAttribute('data-gal')); if (!o || o === j.narx) return;
      var a = f(o), b = f(j.narx);
      ['data-uz', 'data-ru'].forEach(function (k) { var v = e.getAttribute(k); if (v) e.setAttribute(k, v.split(a).join(b)); });
      e.textContent = e.textContent.split(a).join(b); e.setAttribute('data-gal', String(j.narx));
    });
  }).catch(function () {});
})();

/* THE HISOBCHI hisobi — har bir sahifaning yuqori öng burçagida (Google kabi, 2026-12-17):
   kirmagan — «Kiriş» tugmasi; kirgan — Google (yoki Telegram) profilidagi rasm. Bosilsa: rasm, ism, poçta, «Kabinetim», yoqilgan xizmatlar va «Çiqiş».
   Profil tez çiqişi uçun brauzerda saqlanadi (thMen) va 10 daqiqada bir yangilanadi. Ism va poçta yozuvga ögirilmaydi (data-uz qöyilmaydi). */
(function () {
  'use strict';
  var U = document.querySelector('.ust .ung') || document.querySelector('.ung'); if (!U || U.querySelector('.hsa')) return;
  var API = ['https://api.thehisobchi.uz', 'https://thehisobchi-api.netlify.app'];   // asosiy va zaxira (Netlify) — provayder asosiyni uzsa, zaxira ishlaydi
  function ol(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function qoy(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function men() { if (QONUN) return KP; try { return JSON.parse(ol('thMen') || 'null'); } catch (e) { return null; } }
  function ru() { return /^(ru|en)$/.test(document.documentElement.lang); }
  function el(tag, cls, uz, r) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = ru() && r != null ? r : uz; if (r != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', r); } } return e; }
  function sor(yol, tana) {
    var o = { method: tana ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + ol('thKab') } }; if (tana) { o.headers['content-type'] = 'application/json'; o.body = JSON.stringify(tana); }
    var ox = ol('thApiYol'), nav = (ox === API[1] ? [API[1], API[0]] : [API[0], API[1]]); nav.push(nav[0]);   // oxirgi ishlagan manzildan boshlanadi
    function urin(i) { return fetch(nav[i] + yol, o).then(function (r) { qoy('thApiYol', nav[i]); return r; }, function (e) { if (i + 1 >= nav.length) throw e; return new Promise(function (r) { setTimeout(r, i === 1 ? 1500 : 0); }).then(function () { return urin(i + 1); }); }); }
    return urin(0).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._kod = r.status; return j; }); });
  }
  var ketmoqda = false; window.addEventListener('pagehide', function () { ketmoqda = true; }); window.addEventListener('beforeunload', function () { ketmoqda = true; });
  function xatoYoz(joy, x) {   // kiriş yoki profil yuklanmasa — sababini sayt egasi köradi (şaxsiy ma'lumot yuborilmaydi)
    if (ketmoqda) return;   // sahifadan çiqilayotganda uzilgan sörovlar — xato emas
    var t = JSON.stringify({ joy: joy + ' ' + location.pathname, xato: String(x).slice(0, 400) });
    API.forEach(function (a) { try { if (!(navigator.sendBeacon && navigator.sendBeacon(a + '/hisob/xato', new Blob([t], { type: 'text/plain' })))) fetch(a + '/hisob/xato', { method: 'POST', body: t, keepalive: true }).catch(function () {}); } catch (e) {} });
  }
  window.thXatoYoz = xatoYoz;
  var RANG = ['#696A30', '#2E6B5A', '#8A5A2E', '#3F6476', '#7A4E6B', '#4E6B2E'];
  function rasm(p, o) {   // profil rasmi; yuklanmasa — ism bosh harfi rangli doirada
    var d = el('span', 'hsa-r'); d.style.width = d.style.height = o + 'px'; d.style.fontSize = Math.round(o * .44) + 'px';
    var h = String(p.harf || (p.ism || 'T').replace(/^@/, '')[0] || 'T').toUpperCase(), n = 0; for (var i = 0; i < (p.email || p.ism || '').length; i++) n += (p.email || p.ism).charCodeAt(i);
    d.style.background = RANG[n % RANG.length]; d.textContent = h;
    if (p.rasm) { var im = new Image(); im.alt = ''; im.referrerPolicy = 'no-referrer'; im.onload = function () { d.textContent = ''; d.style.background = 'transparent'; d.appendChild(im); }; im.src = p.rasm.replace(/=s\d+-c$/, '=s' + (o * 2) + '-c'); }
    return d;
  }
  // qonun.thehisobchi.uz alohida manzil: hisob holati asosiy saytdagi yaşirin köprikdan (hisob-kopruk.html) keladi (Bratan, 01.01.2027).
  // Kiriş kaliti u yerga berilmaydi — faqat ism, poçta, rasm va belgi. Foydalanuvçi uçun bitta hisob: bittasida kirsa yoki çiqsa, ikkinçisida ham şunday.
  var QONUN = /^qonun\.thehisobchi\.uz$/.test(location.hostname), ASOS = QONUN ? 'https://thehisobchi.uz' : '', KH = 'kut', KP = null, KF = null;
  function kirgan() { return QONUN ? KH === 'bor' : !!ol('thKab'); }
  function koprukka(x) { if (KF && KF.contentWindow) KF.contentWindow.postMessage({ th: x }, ASOS); }
  function kirishYol() { return ASOS + '/kabinet.html' + (QONUN && KH === 'yoq' ? '?qayt=qonun&joy=' + encodeURIComponent(location.pathname + location.hash) : ''); }
  var W = el('div', 'hsa'); U.appendChild(W);
  var B = null, M = null;
  function yop() { if (M) { M.remove(); M = null; } if (B) B.setAttribute('aria-expanded', 'false'); }
  function chiq() {
    if (QONUN) { KH = 'yoq'; KP = null; yop(); chiz(); koprukka('chiqish'); return; }   // asosiy saytdan ham çiqadi
    var b = ol('thKab'); qoy('thKab', ''); qoy('thMen', ''); yop(); chiz();
    if (b) fetch(API[0] + '/hisob/chiqish', { method: 'POST', headers: { authorization: 'Bearer ' + b } }).catch(function () { return fetch(API[1] + '/hisob/chiqish', { method: 'POST', headers: { authorization: 'Bearer ' + b } }); }).catch(function () {});
    if (window.thKabChiq) window.thKabChiq();
  }
  // Hisob oynasi — barça TH dasturlarida bir xil (umumiy th-hisob-oyna.js, 2026-12-20): rasm, poçta, ism, «Kiriş», «Çiqiş».
  var OY = null;
  function oynaYukla(cb) {
    if (window.THHisobOyna) { if (cb) cb(); return; }
    if (!OY) { OY = []; var sc = document.createElement('script'); sc.src = '/th-hisob-oyna.js?v=2'; sc.onload = function () { var q = OY; OY = []; q.forEach(function (f) { f(); }); }; sc.onerror = function () { OY = null; }; document.head.appendChild(sc); }
    if (cb && OY) OY.push(cb);
  }
  function menyu() {
    var p = men(); if (!p) return;
    oynaYukla(function () {
      if (M || !B) return;
      M = window.THHisobOyna.panel({ p: p, til: ru() ? 'ru' : 'uz', tun: document.documentElement.getAttribute('data-tema') === 'tun',
        kabinet: function () { yop(); if (/kabinet\.html$/.test(location.pathname)) { location.hash = '#asosiy'; if (window.thKabBolim) window.thKabBolim('asosiy'); } else location.href = ASOS + '/kabinet.html'; },
        chiqish: chiq, havola: function (u) { location.href = QONUN ? u : u.replace('https://thehisobchi.uz', ''); } });
      W.appendChild(M); B.setAttribute('aria-expanded', 'true');
    });
  }
  function chiz() {
    W.textContent = ''; M = null; var p = kirgan() ? men() : null;
    if (QONUN && KH === 'kut') { var kb = el('span', 'hsa-r hsa-bo'); kb.style.width = kb.style.height = '32px'; W.appendChild(kb); B = null; return; }   // javob kelgunça — böş doira («Kiriş» milt etib çiqmasin)
    if (!kirgan()) { var a = el('a', 'hsa-kir', 'Kiriş', 'Войти'); a.href = kirishYol(); if (QONUN) a.addEventListener('click', function () { a.href = kirishYol(); }); if (/kabinet\.html$/.test(location.pathname)) a.hidden = true; W.appendChild(a); B = null; return; }
    B = el('button', 'hsa-b'); B.type = 'button'; B.setAttribute('aria-haspopup', 'dialog'); B.setAttribute('aria-expanded', 'false');
    B.setAttribute('aria-label', 'WEFB ID' + (p ? ': ' + p.ism : ''));
    if (p) B.title = ['WEFB ID', p.ism, p.email].filter(Boolean).filter(function (x, i, l) { return l.indexOf(x) === i; }).join('\n');   // sichqonça olib borilganda (Google kabi): WEFB ID, ism, poçta
    if (p) { B.appendChild(rasm(p, 32)); oynaYukla(); }   // oyna bosilganda darhol oçilişi uçun oldindan yuklanadi
    else { var bo = el('span', 'hsa-r hsa-bo'); bo.style.width = bo.style.height = '32px'; bo.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 19.5c1.4-3.2 4-4.8 7-4.8s5.6 1.6 7 4.8"/></svg>'; B.appendChild(bo); }   // profil yuklanguncha — umumiy belgi
    W.appendChild(B);
    B.addEventListener('click', function (e) { e.stopPropagation(); if (!men()) { location.href = ASOS + '/kabinet.html'; return; } if (M) yop(); else menyu(); });   // profil hali yuklanmagan bölsa — to'g'ri kabinetga
  }
  document.addEventListener('click', function (e) { if (M && !W.contains(e.target)) yop(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && M) { yop(); if (B) B.focus(); } });
  function yangila(majbur) {
    if (!ol('thKab')) return;
    var p = men(); if (!majbur && p && Date.now() - (p.t || 0) < 2 * 60 * 1000) return;   // Google'dagi ism va rasm 2 daqiqada bir tekşiriladi
    sor('/hisob/profil').then(function (j) {
      if (j._kod === 401) { qoy('thKab', ''); qoy('thMen', ''); chiz(); return; }
      if (!j.profil) { xatoYoz('profil', 'status ' + j._kod + ' ' + (j.xato || '')); return; }
      var y = j.profil; y.xizmatlar = j.xizmatlar || []; y.t = Date.now(); qoy('thMen', JSON.stringify(y)); var och = !!M; chiz(); if (och) menyu();
    }).catch(function (e) { xatoYoz('profil', e && e.message || e); setTimeout(function () { yangila(true); }, 20000); });   // ulaniş uzilsa — 20 soniyadan söng yana
  }
  window.thHisobYangila = function () { yangila(true); };   // kabinet kirgandan, çiqqandan yoki xizmat özgargandan keyin çaqiradi
  window.addEventListener('storage', function (e) { if (e.key === 'thKab' || e.key === 'thMen') { chiz(); if (e.key === 'thKab') yangila(true); } });
  chiz();
  if (QONUN) {
    window.addEventListener('message', function (e) {
      var j = e.data; if (e.origin !== ASOS || !KF || e.source !== KF.contentWindow || !j || j.th !== 'hisob') return;
      var yangi = j.kirgan ? 'bor' : 'yoq', q = j.p && typeof j.p === 'object' ? j.p : null; if (yangi === KH && JSON.stringify(q) === JSON.stringify(KP)) return;
      KH = yangi; KP = q; var och = !!M; chiz(); if (och && KP) menyu();
    });
    KF = document.createElement('iframe'); KF.src = ASOS + '/hisob-kopruk.html'; KF.tabIndex = -1; KF.setAttribute('aria-hidden', 'true'); KF.title = 'THE HISOBCHI'; KF.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
    document.body.appendChild(KF);
    setTimeout(function () { if (KH === 'kut') { KH = 'nomalum'; chiz(); } }, 6000);   // köprik oçilmasa — oddiy «Kiriş» (asosiy saytdagi kabinetga)
    window.addEventListener('pageshow', function (e) { if (e.persisted) koprukka('sora'); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) koprukka('sora'); });
    return;
  }
  yangila(false);
  setInterval(function () { if (!document.hidden) yangila(false); }, 60 * 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) yangila(false); });
})();

/* Bo'limlar menyusi (telefon): joriy bo'lim ko'rinadigan joyga suriladi, davomi bor tomonda chet xiralashadi (2026-12-21) */
(function () {
  function sozla() {
    var m = document.querySelector('nav.yol .ich'); if (!m) return;
    var j = m.querySelector('a[aria-current="page"]');
    if (j && m.scrollWidth > m.clientWidth) { var x = j.offsetLeft - (m.clientWidth - j.offsetWidth) / 2; m.scrollLeft = Math.max(0, x); }
    function chet() { var o = m.scrollWidth - m.clientWidth - m.scrollLeft > 4, c = m.scrollLeft > 4; m.classList.toggle('sur-o', o); m.classList.toggle('sur-c', c); }
    chet(); m.addEventListener('scroll', chet, { passive: true }); window.addEventListener('resize', chet);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sozla); else sozla();
})();

/* Butun sayt bo'yicha qidiruv (Bratan, 2026-12-24): tepadagi lupa — sahifalar ro'yxati (izla.json) birinchi ochilganda yuklanadi */
(function () {
  var PX = (location.pathname.match(/^\/(oz|ru|en)\//) || [0, ''])[1], PFX = PX ? '/' + PX : '';
  var S = { '': ['Sayt böyiça qidiruv', 'Nima qidiryapsiz? Masalan: QQS, bank, buyruq', 'Hech narsa topilmadi. Boşqa söz bilan sinab köring.', 'Yopiş', 'Yuklanmoqda…', 'Röyxatni yuklab bölmadi. Internetni tekşirib, qayta urinib köring.'],
    oz: ['Сайт бўйича қидирув', 'Нима қидиряпсиз? Масалан: ҚҚС, банк, буйруқ', 'Ҳеч нарса топилмади. Бошқа сўз билан синаб кўринг.', 'Ёпиш', 'Юкланмоқда…', 'Рўйхатни юклаб бўлмади. Интернетни текшириб, қайта уриниб кўринг.'],
    ru: ['Поиск по сайту', 'Что ищете? Например: НДС, банк, приказ', 'Ничего не найдено. Попробуйте другое слово.', 'Закрыть', 'Загрузка…', 'Не удалось загрузить список. Проверьте интернет и попробуйте ещё раз.'],
    en: ['Search the site', 'What are you looking for? E.g. VAT, bank, order', 'Nothing found. Try another word.', 'Close', 'Loading…', 'Could not load the list. Check your connection and try again.'] }[PX];
  var oyna = null, kir, nat, R = null, yuk = false;
  // Yozuvdan qat'i nazar topish (Bratan, 2026-12-27): kirill (o'zbek va rus) ham lotinga o'giriladi — «prezident» kirill sahifada ham, «президент» lotin sahifada ham topiladi
  var KL = { 'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'j', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'x', 'ц': 's', 'ч': 'ch', 'ш': 'sh', 'щ': 'sh', 'ъ': '', 'ы': 'i', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya', 'ў': 'o', 'қ': 'q', 'ғ': 'g', 'ҳ': 'h' };
  function sodda(s) { return String(s).toLowerCase().replace(/[а-яёўқғҳ]/g, function (h) { return KL[h]; }).replace(/ö/g, 'o').replace(/ğ/g, 'g').replace(/ş/g, 'sh').replace(/ç/g, 'ch').replace(/[‘’ʻ'`ʼ"«»]/g, '').replace(/\s+/g, ' ').trim(); }
  // so'zlar bo'yicha moslik: uzun so'zning boshi (qo'shimchasiz) qidiriladi; so'zlarning kamida yarmi topilsa natija chiqadi, ko'p topilgani yuqorida
  var SAVOL = {}; ('qanday qancha qanaqa nima nimaga nega kim qayerda qayer qachon qaysi necha nechta qilish qilinadi qilsa kerak kerakmi bormi mumkin mumkinmi uchun haqida bilan va yoki ham '
    + 'kak kakoy kakaya kakie skolko chto gde kogda kto pochemu zachem nujno mojno li dlya ob o po v na i ili '
    + 'how what when where who why which much many do does is are can the a an of for to in on and or').split(' ').forEach(function (w) { SAVOL[w] = 1; });
  // Har qanday tilda qidirish (Bratan, 2026-12-27): joriy tildagi ro'yxat bilan birga boshqa tillardagisi ham yuklanadi (o'zbekcha, ruscha, inglizcha),
  // sahifa qaysi tilda yozib qidirilsa ham topiladi; natija esa doim joriy til nomi bilan ko'rsatiladi. Kirill o'zbekcha lotin bilan bir xil o'qiladi (sodda).
  function izlaOl(ok, xato) {
    var boshqa = ['', '/ru', '/en'].filter(function (p) { return p !== PFX; });
    var ol = function (p) { return fetch(p + '/izla.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }); };
    ol(PFX).then(function (d) {
      var X = {}; d.forEach(function (r) { r._n = sodda(r.n); r._d = sodda(r.d || ''); r._x = ''; r._y = ''; X[r.s] = r; });
      return Promise.all(boshqa.map(function (p) { return ol(p).catch(function () { return []; }); })).then(function (L) {
        L.forEach(function (l) { l.forEach(function (o) { var r = X[o.s]; if (r) { r._x += ' ' + sodda(o.n); r._y += ' ' + sodda(o.d || ''); } }); });
        ok(d);
      });
    }).catch(xato);
  }
  // keng tarqalgan sinonimlar (inglizcha va ruscha so'rovlar sayt matnidagi so'zga yetsin)
  var SIN = { vacation: 'leave', holiday: 'leave', salary: 'wage', income: 'tax', otpusk: 'otpusknie', zarplata: 'zarabotnaya', nds: 'nds', vat: 'vat' };
  function mosla(q) {
    var hamma = sodda(q).split(' ').filter(function (w) { return w.length > 1 || /\d/.test(w); }), t = [];
    var soz = hamma.filter(function (w) { return !SAVOL[w]; }); if (!soz.length) soz = hamma;   // savol so'zlari («qanday», «как», «how»…) qidirilmaydi
    if (!soz.length) return t;
    var kerak = Math.max(1, Math.ceil(soz.length * 0.5));
    for (var i = 0; i < R.length; i++) {
      var r = R[i], b = 0, n = 0;
      for (var j = 0; j < soz.length; j++) {
        var w = SIN[soz[j]] || soz[j], u = w.length > 6 ? w.slice(0, 6) : w, a = r._n.indexOf(u);
        if (a === 0) { b += 6; n++; } else if (a > 0) { b += (r._n.charAt(a - 1) === ' ' ? 5 : 3); n++; }
        else if (r._x && r._x.indexOf(' ' + u) >= 0) { b += 4; n++; }   // boshqa tildagi nomida
        else if (r._d.indexOf(u) >= 0 || (r._y && r._y.indexOf(u) >= 0)) { b += 1; n++; }
      }
      if (n >= kerak) t.push([b + n * 4 - r._n.length / 400, r]);
    }
    return t.sort(function (x, y) { return y[0] - x[0]; }).map(function (x) { return x[1]; });
  }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function chiz() {
    var q = sodda(kir.value); nat.textContent = '';
    if (!R) { nat.appendChild(el('p', 'izla-xb', yuk ? S[4] : S[5])); return; }
    if (q.length < 2) return;
    var t = mosla(q);
    if (!t.length) { nat.appendChild(el('p', 'izla-xb', S[2])); return; }
    t.slice(0, 30).forEach(function (x) {   // yuqoridagi qidiruv oynasida ham bosh sahifadagi kabi ko'rinish
      var a = el('a', 'izla-n izl-n'); a.href = PFX + '/' + x.s; var tt = x._t || (x._t = turi(x)); a.appendChild(belgi(tt));
      var m = el('span', 'izl-mt'), b = el('b'); b.appendChild(ajrat(qisqaNom(x.n), kir.value)); m.appendChild(b); if (x.d) m.appendChild(el('span', 'izl-d', x.d)); a.appendChild(m);
      a.appendChild(el('span', 'izl-t', TN[tt][0])); nat.appendChild(a);
    });
  }
  function yop() { if (oyna) { oyna.hidden = true; document.documentElement.classList.remove('izla-ochiq'); } }
  function och() {
    if (!oyna) {
      oyna = el('div', 'izla-o'); oyna.setAttribute('role', 'dialog'); oyna.setAttribute('aria-modal', 'true'); oyna.setAttribute('aria-label', S[0]);
      var q = el('div', 'izla-q'), ust = el('div', 'izla-u');
      kir = el('input', 'izla-k'); kir.type = 'search'; kir.autocomplete = 'off'; kir.setAttribute('aria-label', S[0]);
      var x = el('button', 'izla-x', S[3]); x.type = 'button'; x.addEventListener('click', yop);
      nat = el('div', 'izla-r'); ust.appendChild(kir); ust.appendChild(x); q.appendChild(ust); q.appendChild(nat); oyna.appendChild(q); document.body.appendChild(oyna);
      oyna.addEventListener('click', function (e) { if (e.target === oyna) yop(); });
      kir.addEventListener('input', chiz);
      kir.addEventListener('keydown', function (e) { if (e.key === 'Enter' && sodda(kir.value).length >= 2) { e.preventDefault(); location.href = natijaYol(kir.value.trim()); } });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && oyna && !oyna.hidden) yop(); });
    }
    oyna.hidden = false; document.documentElement.classList.add('izla-ochiq'); kir.focus(); kir.select();
    if (!R && !yuk) { yuk = true; chiz();
      izlaOl(function (d) { R = d; yuk = false; chiz(); }, function () { yuk = false; chiz(); });
    } else chiz();
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.izla-b'); if (b) { e.preventDefault(); och(); } });
  // Bosh sahifadagi katta qidiruv (Bratan, 2026-12-27): natijalar shu yerning o'zida, ostida ochiladi; Enter — birinchi natijaga, «Yana N ta» — to'liq oynada
  // Shior va izoh bitta qatorga aniq sig'sin (Bratan, 2026-12-27): har til va har ekranda harf o'lchami konteyner kengligiga qarab tanlanadi (kirill lotindan kengroq)
  (function () {
    var L = [[document.querySelector('.bs2 .es h1'), 40], [document.querySelector('.es .es-tav'), 17]];   // 46 — shior kichikroq (Bratan, 2026-12-28)
    function sigdir() {
      L.forEach(function (x) {
        var e = x[0]; if (!e) return; e.style.fontSize = '';
        if (getComputedStyle(e).whiteSpace !== 'nowrap') return;   // telefonda ko'p qatorli — CSS o'zi
        var fs = x[1]; e.style.fontSize = fs + 'px';
        for (var i = 0; i < 4 && e.scrollWidth > e.clientWidth + 1; i++) { fs = Math.floor(fs * e.clientWidth / e.scrollWidth * 10) / 10; e.style.fontSize = fs + 'px'; }
      });
    }
    sigdir(); var rv = 0; window.addEventListener('resize', function () { clearTimeout(rv); rv = setTimeout(sigdir, 80); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sigdir);
    if (window.MutationObserver) L.forEach(function (x) { if (x[0]) new MutationObserver(function () { clearTimeout(rv); rv = setTimeout(sigdir, 30); }).observe(x[0], { childList: true, characterData: true, subtree: true }); });
  })();
  // ---- Natijalar ro'yxati (Bratan, 2026-12-27): har natija turi rangli belgi bilan (bosh sahifa kartalari ranglarida), bo'lim filtrlari,
  // qisqa sarlavha va bir qatorli izoh, qidirilgan so'z ajratiladi; ko'p bo'lsa — shu yerning o'zida «Yana N ta»
  var TUR = {   // tur: [rang, belgi, nom (birlik), nom (ko'plik)]
    kal: ['#295644', '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h2M12 18h2M16 15v3"/>'],
    qon: ['#3F3F46', '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v16h5.5a2.5 2.5 0 0 1 2.5 2.5z"/>'],
    sk: ['#5C2350', '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 10h16M8 14h2M14 14h2M8 17h2"/>'],
    ido: ['#174A5C', '<path d="M3 21h18M5 21V10M19 21V10M9 21v-7M15 21v-7M3 10l9-6 9 6"/>'],
    bank: ['#174A5C', '<path d="M3 21h18M3 10h18M5 6l7-3 7 3M6 10v8M10 10v8M14 10v8M18 10v8"/>'],
    mal: ['#174A5C', '<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/>'],
    das: ['#8A6328', '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 20h10M12 16v4M12 7v5M9.5 9.5 12 12l2.5-2.5"/>'],
    nam: ['#295644', '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'],
    xiz: ['#4E4F22', '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>'],
    say: ['#6E6B4E', '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>']
  };
  var TN = { '': { kal: ['Kalkulyator', 'Kalkulyatorlar'], qon: ['Qonunçilik', 'Qonunçilik'], sk: ['Kalendar', 'Kalendar'], ido: ['Idora', 'Idoralar'], bank: ['Bank', 'Banklar'], mal: ['Ma’lumotnoma', 'Ma’lumotnoma'], das: ['Dastur', 'Dasturlar'], nam: ['Namuna', 'Namunalar'], xiz: ['Xizmatlar', 'Xizmatlar'], say: ['Sahifa', 'Sahifalar'], h: 'Hammasi' },
    oz: { kal: ['Калькулятор', 'Калькуляторлар'], qon: ['Қонунчилик', 'Қонунчилик'], sk: ['Календар', 'Календар'], ido: ['Идора', 'Идоралар'], bank: ['Банк', 'Банклар'], mal: ['Маълумотнома', 'Маълумотнома'], das: ['Дастур', 'Дастурлар'], nam: ['Намуна', 'Намуналар'], xiz: ['Хизматлар', 'Хизматлар'], say: ['Саҳифа', 'Саҳифалар'], h: 'Ҳаммаси' },
    ru: { kal: ['Калькулятор', 'Калькуляторы'], qon: ['Законодательство', 'Законодательство'], sk: ['Календарь', 'Календарь'], ido: ['Ведомство', 'Ведомства'], bank: ['Банк', 'Банки'], mal: ['Справочник', 'Справочник'], das: ['Программа', 'Программы'], nam: ['Шаблон', 'Шаблоны'], xiz: ['Услуги', 'Услуги'], say: ['Страница', 'Страницы'], h: 'Все' },
    en: { kal: ['Calculator', 'Calculators'], qon: ['Legislation', 'Legislation'], sk: ['Calendar', 'Calendar'], ido: ['Agency', 'Agencies'], bank: ['Bank', 'Banks'], mal: ['Reference', 'Reference'], das: ['Program', 'Programs'], nam: ['Template', 'Templates'], xiz: ['Services', 'Services'], say: ['Page', 'Pages'], h: 'All' } }[PX];
  function turi(r) {
    var u = r.s || '';
    if (/kalkulyator|summa-soz|^vositalar/.test(u)) return 'kal';
    if (/^qonunchilik|kodeksi|qonun/.test(u)) return 'qon';
    if (/kalendar/.test(u)) return 'sk';
    if (/^idora-/.test(u)) return 'ido';
    if (/^bank-/.test(u)) return 'bank';
    if (/^malumotnoma|asosiy-raqamlar|mamuriy|nsfo/.test(u)) return 'mal';
    if (/dastur|thtax|ijara|office|yuklab|ornatish/.test(u)) return 'das';
    if (/namuna/.test(u)) return 'nam';
    if (/xizmat|hamkor\.|hamkorlar|narxlar|kabinet|ariza|market/.test(u)) return 'xiz';
    return 'say';
  }
  function qisqaNom(n) { var i = n.indexOf(' — '); return i >= 3 ? n.slice(0, i) : n; }
  function belgi(t) { var x = el('span', 'izl-ik'); x.style.background = TUR[t][0]; x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + TUR[t][1] + '</svg>'; return x; }
  function ajrat(matn, q) {   // qidirilgan so'z (yozuvidan qat'i nazar) ajratib ko'rsatiladi; matn faqat textContent bilan qo'yiladi
    var st = sodda(q).split(' ').filter(function (w) { return w.length > 1 && !SAVOL[w]; }).map(function (w) { return w.length > 6 ? w.slice(0, 6) : w; });
    var f = document.createDocumentFragment();
    String(matn).split(/(\s+)/).forEach(function (w) {
      var sw = sodda(w), ok = sw && st.some(function (u) { return sw.indexOf(u) === 0; });
      if (ok) f.appendChild(el('mark', 'izl-m', w)); else f.appendChild(document.createTextNode(w));
    });
    return f;
  }
  // Ortga qaytish (Bratan, 2026-12-27): natijalar sahifasidagi «← Ortga» — saytdan kelingan bo'lsa oldingi sahifaga, aks holda bosh sahifaga;
  // natijalardan biri ochilganda o'sha sahifa tepasida «← Qidiruv natijalariga qaytish» chiqadi
  (function () {
    // «← Ortga» bosilishi — umumiy «a.orqa» qoidasi (yuqorida): saytdan kelingan bo'lsa history.back(), aks holda havoladagi sahifa
    var QQ = { '': '← Qidiruv natijalariga qaytiş', oz: '← Қидирув натижаларига қайтиш', ru: '← Назад к результатам поиска', en: '← Back to search results' }[PX];
    var oldin = ''; try { oldin = sessionStorage.getItem('th-qd') || ''; } catch (e) {}
    if (document.querySelector('.qd-r')) {
      document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.qd-r a.izla-n, .es-izla-r a.izla-n'); if (a) { try { sessionStorage.setItem('th-qd', location.href); } catch (x) {} } });
    } else if (oldin && document.referrer === oldin) {
      var joy = document.querySelector('main .ich') || document.querySelector('main');
      if (joy) {
        var b = el('a', 'orqa qd-qayt', QQ); b.href = oldin;
        var bor = joy.querySelector(':scope > .orqa'); if (bor) bor.parentNode.replaceChild(b, bor); else joy.insertBefore(b, joy.firstChild);
      }
    }
  })();
  function natijaYol(v) { return PFX + '/qidiruv.html?q=' + encodeURIComponent(v); }
  var F = document.querySelector('.es-izla'); if (!F) return;
  var hk = F.querySelector('.es-izla-k'), hr = F.querySelector('.es-izla-r'), hT = [], hj = -1;
  var Y = { '': ['Yana %s ta natija', 'Natijalar yuklanmoqda…'], oz: ['Яна %s та натижа', 'Натижалар юкланмоқда…'], ru: ['Ещё результатов: %s', 'Загружаем результаты…'], en: ['%s more results', 'Loading results…'] }[PX];
  function topish(q) { return mosla(q); }
  function hYukla(cb) {
    if (R) { cb(); return; }
    if (!yuk) { yuk = true; izlaOl(function (d) { R = d; yuk = false; if (document.activeElement === hk) hChiz(); }, function () { yuk = false; if (document.activeElement === hk) hChiz(); }); }
  }
  function hYop() { hr.hidden = true; hr.textContent = ''; hT = []; hj = -1; hk.setAttribute('aria-expanded', 'false'); }
  function hBelgi() { var l = hr.querySelectorAll('.izla-n'); for (var i = 0; i < l.length; i++) l[i].classList.toggle('tanlangan', i === hj); if (l[hj]) l[hj].scrollIntoView({ block: 'nearest' }); }
  var hF = '', hKor = 8;
  function hChiz() {
    var q = hk.value.trim(); hr.textContent = ''; hj = -1;
    if (sodda(q).length < 2) { hYop(); return; }
    if (!R) { hr.hidden = false; hr.appendChild(el('p', 'izla-xb', yuk ? Y[1] : S[5])); hYukla(function () {}); return; }
    hT = topish(q); hF = ''; hKor = 8; hr.hidden = false; hk.setAttribute('aria-expanded', 'true'); hJoy();
    if (q.length >= 3) hr.appendChild(thaiTugma(q));
    hRoyxat();
  }
  function hRoyxat() {
    var eski = hr.querySelector('.izl-r'); if (eski) eski.remove();
    var w = el('div', 'izl-r'); hr.appendChild(w);
    if (!hT.length) { w.appendChild(el('p', 'izla-xb', S[2])); return; }
    var q = hk.value.trim(), son = {}, tartib = [];
    hT.forEach(function (r) { var t = r._t || (r._t = turi(r)); if (!son[t]) { son[t] = 0; tartib.push(t); } son[t]++; });
    if (tartib.length > 1) {
      var ch = el('div', 'izl-f'); ch.setAttribute('role', 'group');
      var tugma = function (t, nom, n) {
        var b = el('button', 'izl-c' + (hF === t ? ' faol' : ''), nom + ' '); b.type = 'button'; b.setAttribute('aria-pressed', hF === t ? 'true' : 'false');
        b.appendChild(el('span', null, String(n)));
        b.addEventListener('click', function () { hF = t; hKor = 8; hj = -1; hRoyxat(); hk.focus({ preventScroll: true }); });
        ch.appendChild(b);
      };
      tugma('', TN.h, hT.length);
      tartib.sort(function (x, y) { return son[y] - son[x]; }).forEach(function (t) { tugma(t, TN[t][1], son[t]); });
      w.appendChild(ch);
    }
    var l = hF ? hT.filter(function (r) { return r._t === hF; }) : hT;
    l.slice(0, hKor).forEach(function (r) {
      var a = el('a', 'izla-n izl-n'); a.href = PFX + '/' + r.s; a.appendChild(belgi(r._t));
      var m = el('span', 'izl-mt'), b = el('b'); b.appendChild(ajrat(qisqaNom(r.n), q)); m.appendChild(b);
      if (r.d) m.appendChild(el('span', 'izl-d', r.d)); a.appendChild(m);
      if (!hF) a.appendChild(el('span', 'izl-t', TN[r._t][0]));
      w.appendChild(a);
    });
    if (l.length > hKor) {
      var y = el('button', 'es-izla-m', Y[0].replace('%s', l.length - hKor)); y.type = 'button';
      y.addEventListener('click', function () { hKor = 40; hRoyxat(); hk.focus({ preventScroll: true }); });
      w.appendChild(y);
    }
  }
  // telefonda natijalar ekranning qolgan qismini to'liq egallaydi: qidiruv tepaga suriladi, ro'yxat balandligi ekranga moslanadi
  function hJoy() {
    if (window.innerWidth > 700) { hr.style.maxHeight = ''; return; }
    var sb = document.querySelector('header.bosh.kichik'), sh = sb && getComputedStyle(sb).position === 'sticky' ? sb.offsetHeight : 0, t = F.getBoundingClientRect().top - sh;   // şapka tepada turadi — qidiruv uning tagida qoladi
    if (t > 12) window.scrollBy({ top: t - 8, behavior: 'smooth' });
    setTimeout(function () { var p = hk.getBoundingClientRect(); hr.style.maxHeight = Math.max(260, (window.visualViewport ? window.visualViewport.height : window.innerHeight) - p.bottom - 16) + 'px'; }, 320);
  }
  // ---- THE HISOBCHI AI (2026-12-27, Bratan): saytdagi qidiruvning sun'iy intellekt yordamçisi. Javob faqat sayt ma'lumotlaridan, manbaga havola bilan (api.thehisobchi.uz/thai)
  var TT = { '': ['AI’dan söraş', 'Sun’iy intellekt sayt ma’lumotlari asosida javob beradi', 'THE HISOBCHI AI javob tayyorlamoqda…', 'THE HISOBCHI AI javobi', 'Manbalar:', 'THE HISOBCHI AI — sun’iy intellekt va xato qilişi mumkin: muhim qarordan oldin manbani tekşiring. Bu yuridik maslahat emas.', 'Saytda bu savolga javob topilmadi. Savolni boşqaça yozib köring yoki mutaxassisga murojaat qiling.', 'THE HISOBCHI AI hozir band. Savolingizga mos sahifalar:', 'Bugungi savollar soni tugadi. Ertaga yana urinib köring.', 'THE HISOBCHI AI bilan boğlanib bölmadi. Internetni tekşirib, qayta urinib köring.', 'Mutaxassis topiş', 'Savolingizdagi şaxsiy raqamlar sun’iy intellektga yuborilmadi.', 'Qidiruv natijalari'],
    oz: ['AI’дан сўраш', 'Сунъий интеллект сайт маълумотлари асосида жавоб беради', 'THE HISOBCHI AI жавоб тайёрламоқда…', 'THE HISOBCHI AI жавоби', 'Манбалар:', 'THE HISOBCHI AI — сунъий интеллект ва хато қилиши мумкин: муҳим қарордан олдин манбани текширинг. Бу юридик маслаҳат эмас.', 'Сайтда бу саволга жавоб топилмади. Саволни бошқача ёзиб кўринг ёки мутахассисга мурожаат қилинг.', 'THE HISOBCHI AI ҳозир банд. Саволингизга мос саҳифалар:', 'Бугунги саволлар сони тугади. Эртага яна уриниб кўринг.', 'THE HISOBCHI AI билан боғланиб бўлмади. Интернетни текшириб, қайта уриниб кўринг.', 'Мутахассис топиш', 'Саволингиздаги шахсий рақамлар сунъий интеллектга юборилмади.', 'Қидирув натижалари'],
    ru: ['Спросить AI', 'Искусственный интеллект ответит по материалам сайта', 'THE HISOBCHI AI готовит ответ…', 'Ответ THE HISOBCHI AI', 'Источники:', 'THE HISOBCHI AI — искусственный интеллект и может ошибаться: перед важным решением проверьте источник. Это не юридическая консультация.', 'На сайте нет ответа на этот вопрос. Переформулируйте его или обратитесь к специалисту.', 'THE HISOBCHI AI сейчас занят. Подходящие страницы:', 'Лимит вопросов на сегодня исчерпан. Попробуйте завтра.', 'Не удалось связаться с THE HISOBCHI AI. Проверьте интернет и попробуйте ещё раз.', 'Найти специалиста', 'Личные номера из вашего вопроса не были переданы искусственному интеллекту.', 'Результаты поиска'],
    en: ['Ask AI', 'AI answers using the site’s own materials', 'THE HISOBCHI AI is preparing an answer…', 'THE HISOBCHI AI answer', 'Sources:', 'THE HISOBCHI AI can make mistakes: check the source before any important decision. This is not legal advice.', 'The site has no answer to this question. Try rephrasing it or contact a specialist.', 'THE HISOBCHI AI is busy right now. Matching pages:', 'Today’s question limit has been reached. Please try again tomorrow.', 'Could not reach THE HISOBCHI AI. Check your connection and try again.', 'Find a specialist', 'Personal numbers in your question were not sent to the AI.', 'Search results'] }[PX];
  var TIL = /^\/lotin\//.test(location.pathname) ? 'uz' : (PX || 'yn'), tSon = 0;
  var IKON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9z" fill="currentColor"/><path d="M19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" fill="currentColor"/></svg>';
  function thaiTugma(q) {   // yupqa qator: «AI'dan so'rash: «savol»»
    var b = el('button', 'thai-b'); b.type = 'button'; b.innerHTML = IKON;
    var m = el('span', 'thai-bm'), k = el('b', null, TT[0] + ': '); m.appendChild(k); m.appendChild(el('span', 'thai-q', '«' + q + '»')); b.appendChild(m);
    var o = el('span', 'thai-o2'); o.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'; b.appendChild(o);
    b.title = TT[1]; b.addEventListener('click', function () { thaiSor(q); });
    return b;
  }
  function thaiBlok() { var d = el('div', 'thai'); d.setAttribute('role', 'region'); d.setAttribute('aria-live', 'polite'); var u = el('div', 'thai-u'); u.innerHTML = IKON; u.appendChild(el('b', null, TT[3])); u.appendChild(el('span', 'thai-beta', 'beta')); d.appendChild(u); d.setAttribute('aria-label', TT[3]); return d; }
  function thaiOgoh(d) { d.appendChild(el('p', 'thai-o', TT[5])); }
  function thaiManbalar(d, m) {
    if (!m || !m.length) return;
    d.appendChild(el('p', 'thai-ms', TT[4])); var ol = el('ol', 'thai-ml');
    m.forEach(function (x) { var li = el('li'); li.id = 'thai-m' + x.n; var a = el('a', null, x.sahifa + (x.bolim ? ' — ' + x.bolim : '')); a.href = x.url; li.appendChild(a); ol.appendChild(li); });
    d.appendChild(ol);
  }
  function thaiMatn(t, m) {   // «[1]» ishoralari manba havolasiga aylanadi; matn faqat textContent orqali qo'yiladi (HTML sifatida emas)
    var p = el('div', 'thai-j'), qism = String(t).split(/(\[\d+\])/);
    qism.forEach(function (q) {
      var k = /^\[(\d+)\]$/.exec(q), x = k && m.filter(function (y) { return y.n === Number(k[1]); })[0];
      if (x) { var a = el('a', 'thai-r', k[1]); a.href = x.url; a.title = x.sahifa; p.appendChild(a); } else p.appendChild(document.createTextNode(q));
    });
    return p;
  }
  function thaiSor(q, joy) {   // joy — natijalar sahifasidagi blok; berilmasa ochiladigan ro'yxat ichida
    var son = ++tSon, H = joy || hr; H.textContent = ''; if (!joy) { hr.hidden = false; hj = -1; }
    var d = thaiBlok(), y = el('p', 'thai-y', TT[2]); d.appendChild(y); d.setAttribute('aria-busy', 'true'); H.appendChild(d); thaiOgoh(d);
    if (!joy) hr.scrollTop = 0;
    var tugadi = false, vaqt = setTimeout(function () { if (!tugadi) { tugadi = true; chiz2(null, 0); } }, 30000);
    function chiz2(j, st) {
      if (son !== tSon) return;   // eski so'rov — yangi savol berilgan
      d.removeAttribute('aria-busy'); d.textContent = ''; var u = thaiBlok(); while (u.firstChild) d.appendChild(u.firstChild);
      if (st === 429) d.appendChild(el('p', 'thai-x', TT[8]));
      else if (!j || !j.ok) d.appendChild(el('p', 'thai-x', TT[9]));
      else if (j.topilmadi) { d.appendChild(el('p', 'thai-x', TT[6])); var a = el('a', 'thai-mt', TT[10]); a.href = PFX + (TIL === 'uz' ? '/lotin' : '') + '/xizmatlar.html'; d.appendChild(a); }
      else if (!j.javob) { d.appendChild(el('p', 'thai-x', TT[7])); thaiManbalar(d, j.manbalar); }
      else { d.appendChild(thaiMatn(j.javob, j.manbalar)); thaiManbalar(d, j.manbalar); }
      if (j && j.yashirildi) d.appendChild(el('p', 'thai-o', TT[11]));
      thaiOgoh(d);
      if (!joy && R && hT.length) { hr.appendChild(el('p', 'thai-ns', TT[12])); hF = ''; hKor = 8; hRoyxat(); }
    }
    fetch('https://api.thehisobchi.uz/thai', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ savol: q, til: TIL }) })
      .then(function (r) { var st = r.status; return r.json().catch(function () { return null; }).then(function (j) { if (!tugadi) { tugadi = true; clearTimeout(vaqt); chiz2(j, st); } }); })
      .catch(function () { if (!tugadi) { tugadi = true; clearTimeout(vaqt); chiz2(null, 0); } });
  }
  // ---- Natijalar sahifasi (qidiruv.html?q=…): barcha natijalar, bo'lim filtrlari (manzilda ham saqlanadi — ortga qaytganda o'sha holat),
  // savol ko'rinishidagi so'rovga THE HISOBCHI AI javobi o'zi chiqadi, qisqa so'rovga — «AI'dan so'rash» tugmasi
  var QD = document.querySelector('.qd-r');
  if (QD) (function () {
    var pr = new URLSearchParams(location.search), q = (pr.get('q') || '').slice(0, 300), f0 = pr.get('t') || '', QT = document.querySelector('.qd-thai');
    var QS = { '': ['%s ta natija', 'Hech narsa topilmadi. Boşqa söz bilan qidirib köring yoki THE HISOBCHI AI’dan sörang.', 'Qidiruv natijalari'], oz: ['%s та натижа', 'Ҳеч нарса топилмади. Бошқа сўз билан қидириб кўринг ёки THE HISOBCHI AI’дан сўранг.', 'Қидирув натижалари'], ru: ['Результатов: %s', 'Ничего не найдено. Попробуйте другое слово или спросите THE HISOBCHI AI.', 'Результаты поиска'], en: ['%s results', 'Nothing found. Try another word or ask THE HISOBCHI AI.', 'Search results'] }[PX];
    var tl = document.querySelectorAll('.til-m a'); for (var i = 0; i < tl.length; i++) tl[i].setAttribute('href', tl[i].getAttribute('href').split('?')[0] + location.search);   // til almashtirilganda so'rov saqlanadi
    if (!q) { hk.focus(); return; }
    hk.value = q; document.title = q + ' — THE HISOBCHI';
    var savolmi = /\?$/.test(q) || sodda(q).split(' ').some(function (w) { return SAVOL[w] && w.length > 2; }) || sodda(q).split(' ').filter(function (w) { return w.length > 1; }).length >= 4;
    if (savolmi) thaiSor(q, QT); else QT.appendChild(thaiTugma(q));
    QT.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.thai-b')) { e.preventDefault(); e.stopPropagation(); thaiSor(q, QT); } }, true);
    function chizQD() {
      var T = mosla(q), son = {}, tartib = []; QD.textContent = '';
      T.forEach(function (r) { var t = r._t || (r._t = turi(r)); if (!son[t]) { son[t] = 0; tartib.push(t); } son[t]++; });
      if (f0 && !son[f0]) f0 = '';
      if (tartib.length > 1) {
        var ch = el('div', 'izl-f qd-f'); ch.setAttribute('role', 'group');
        var tg = function (t, nom, n) {
          var b = el('button', 'izl-c' + (f0 === t ? ' faol' : ''), nom + ' '); b.type = 'button'; b.setAttribute('aria-pressed', f0 === t ? 'true' : 'false'); b.appendChild(el('span', null, String(n)));
          b.addEventListener('click', function () { f0 = t; var u = new URL(location.href); if (t) u.searchParams.set('t', t); else u.searchParams.delete('t'); history.replaceState(null, '', u); chizQD(); });
          ch.appendChild(b);
        };
        tg('', TN.h, T.length); tartib.sort(function (x, y) { return son[y] - son[x]; }).forEach(function (t) { tg(t, TN[t][1], son[t]); });
        QD.appendChild(ch);
      }
      var L = f0 ? T.filter(function (r) { return r._t === f0; }) : T;
      QD.appendChild(el('p', 'qd-son', L.length ? QS[0].replace('%s', L.length) : QS[1]));
      L.forEach(function (r) {
        var a = el('a', 'izla-n izl-n qd-n'); a.href = PFX + '/' + r.s; a.appendChild(belgi(r._t));
        var m = el('span', 'izl-mt'), b = el('b'); b.appendChild(ajrat(qisqaNom(r.n), q)); m.appendChild(b);
        if (r.d) { var d = el('span', 'izl-d qd-d'); d.appendChild(ajrat(r.d, q)); m.appendChild(d); }
        a.appendChild(m); if (!f0) a.appendChild(el('span', 'izl-t', TN[r._t][0])); QD.appendChild(a);
      });
    }
    QD.appendChild(el('p', 'qd-son', Y[1]));
    hYukla(function () {}); var kut = setInterval(function () { if (R) { clearInterval(kut); chizQD(); } else if (!yuk) { clearInterval(kut); QD.textContent = ''; QD.appendChild(el('p', 'qd-son', S[5])); } }, 60);
  })();
  var hv = 0;
  hk.setAttribute('aria-expanded', 'false');
  hk.addEventListener('input', function () { clearTimeout(hv); if (!R) hYukla(function () {}); hv = setTimeout(hChiz, 120); });
  hk.addEventListener('focus', function () { if (!R) hYukla(function () {}); if (hk.value.trim() && hr.hidden) hChiz(); });   // ochiq ro'yxat (filtr, THE HISOBCHI AI javobi) qayta chizilmasin
  hk.addEventListener('keydown', function (e) {
    var l = hr.querySelectorAll('.izla-n');
    if (e.key === 'ArrowDown' && l.length) { e.preventDefault(); hj = (hj + 1) % l.length; hBelgi(); }
    else if (e.key === 'ArrowUp' && l.length) { e.preventDefault(); hj = (hj - 1 + l.length) % l.length; hBelgi(); }
    else if (e.key === 'Escape') { hYop(); }
  });
  // Enter yoki «Topish» — Google kabi alohida natijalar sahifasi (qidiruv.html?q=…); ortga tugmasi bilan qaytiladi (Bratan, 2026-12-27)
  F.addEventListener('submit', function (e) {
    e.preventDefault(); var v = hk.value.trim(), l = hr.querySelectorAll('.izla-n');
    if (hj >= 0 && l[hj]) { location.href = l[hj].href; return; }
    if (sodda(v).length < 2) { hk.focus(); return; }
    location.href = natijaYol(v);
  });
  document.addEventListener('click', function (e) { if (e.target.isConnected && !F.contains(e.target)) hYop(); });   // bosilgan tugma o'rnini THE HISOBCHI AI javobi egallagan bo'lsa — yopilmasin
})();
/* ---- Bo'g'in ko'chirish (2026-12-27, Bratan): ikki chetga tekislangan matnda o'zbekcha so'zlar qator oxirida
   bo'g'in bo'yicha bo'linadi («korxo-nalarning», «avtomat-lashtirish»). Brauzerlarda o'zbek tili lug'ati yo'q, shuning uchun
   so'z ichiga ko'rinmas «yumshoq chiziqcha» (U+00AD) qo'yiladi — u faqat qator oxirida «-» bo'lib ko'rinadi. Rus matni ham shu
   qoidalar bilan bo'linadi; inglizchani brauzer bo'ladi (CSS hyphens: auto). Qoidalar: har bo'g'inda bitta unli; sh/ch/ng/o'/g' bo'linmaydi;
   qator oxirida ham, boshida ham bitta harf qolmaydi; tutuq belgisi, ь va ъ oldidan bo'linmaydi; qisqartma va brend nomlari (sayt.js dagi
   HIMOYA ro'yxati), raqamli, sayt/pochta manzillari va xorijiy so'zlar (w, c) bo'linmaydi. Nusxa olinganda yumshoq chiziqchalar olib tashlanadi. */
(function () {
  var SHY = '\u00AD', AP = 'ʻʼ‘’\'`';
  var UNLI_L = 'aeiouöAEIOUÖ', UNLI_K = 'аеёиоуўэюяыАЕЁИОУЎЭЮЯЫ';
  function birlik(w) {   // so'zni tovush birliklariga ajratadi: [matn, tur] tur: u — unli, d — undosh, b — oldidan bo'linmaydigan (ь ъ tutuq)
    var r = [], i = 0, n = w.length;
    while (i < n) {
      var c = w[i], c2 = w[i + 1] || '', lc = c.toLowerCase(), l2 = c2.toLowerCase();
      if ((lc === 'o' || lc === 'g') && c2 && AP.indexOf(c2) >= 0) { r.push([c + c2, lc === 'o' ? 'u' : 'd']); i += 2; continue; }   // o' g'
      if ((lc === 's' || lc === 'c') && l2 === 'h') { r.push([c + c2, 'd']); i += 2; continue; }   // sh ch
      if ((lc === 'n' && l2 === 'g') || (lc === 'н' && l2 === 'г')) { r.push([c + c2, 'd']); i += 2; continue; }   // ng нг
      if (AP.indexOf(c) >= 0 || lc === 'ь' || lc === 'ъ') { r.push([c, 'b']); i++; continue; }
      r.push([c, (UNLI_L.indexOf(c) >= 0 || UNLI_K.indexOf(c) >= 0) ? 'u' : 'd']); i++;
    }
    return r;
  }
  function harfSoni(b, a, z) { var s = 0; for (var i = a; i < z; i++) s += b[i][0].replace(/[ʻʼ‘’'`ьъЬЪ]/g, '').length ? 1 : 0; return s; }
  function bol(w, rus) {   // bitta so'z (faqat harflar) → yumshoq chiziqchali
    if (w.length < 5 || w.indexOf(SHY) >= 0) return w;
    var b = birlik(w), uz = [], i;
    for (i = 0; i < b.length; i++) if (b[i][1] === 'u') uz.push(i);
    if (uz.length < 2) return w;
    var nuqta = [];
    for (var k = 0; k + 1 < uz.length; k++) {
      var a = uz[k], z = uz[k + 1], und = z - a - 1, p;   // a va z unlilar orasida «und» ta birlik
      if (und <= 1) p = a + 1; else p = z - 1;   // V-V, V-CV, VC-CV, VCC-CV
      if (rus && und >= 3) p = a + 2;   // ruschada: «тер-ских», «соб-ствен», «пред-при»
      else if (rus && und === 2 && 'рл'.indexOf(b[z - 1][0].toLowerCase()) >= 0 && 'рлмнй'.indexOf(b[a + 1][0].toLowerCase()) < 0) p = a + 1;   // «про-грамма», «се-кре-тарь»
      while (p <= z && b[p] && b[p][1] === 'b') p++;   // ь, ъ, tutuq oldidan bo'linmaydi
      if (p > z) continue;
      if (harfSoni(b, 0, p) < 2 || harfSoni(b, p, b.length) < 2) continue;   // bitta harf qolmasin
      nuqta.push(p);
    }
    if (!nuqta.length) return w;
    var s = '', j = 0;
    for (i = 0; i < b.length; i++) { if (nuqta[j] === i) { s += SHY; j++; } s += b[i][0]; }
    return s;
  }
  function soz(w, kir) {   // bitta so'z (oldi-ortida tutuq bo'lishi mumkin)
    var bosh = (w.match(/^[ʻʼ‘’'`]+/) || [''])[0], oxir = (w.match(/[ʻʼ‘’'`]+$/) || [''])[0], o = w.slice(bosh.length, w.length - oxir.length);
    if (!o || /^.+[A-ZÖŞÇĞÑ\u0400-\u042F\u040E]/.test(o)) return w;   // qisqartma va brend (THE, HISOBCHI, THTax, YouTube) — bosh harfdan keyin katta harf
    var lat = /[a-z]/i.test(o), krl = /[\u0400-\u04FF]/.test(o);
    if (lat && krl) return w;   // aralash yozuv
    if (lat && kir) return w;   // kirill matn ichidagi lotincha so'z — xorijiy nom
    if (/w|c(?!h)|ph/i.test(o)) return w;   // xorijiy so'z
    return bosh + bol(o, RUS) + oxir;
  }
  function qism(t, kir) {
    return t.replace(/\S+/g, function (q) {
      if (/[0-9@\/\\_=#&%+]|[A-Za-z]\.[A-Za-z]|\u2068/.test(q)) return q;   // raqam, manzil, pochta, ism-belgi
      return q.replace(/[A-Za-zÖöŞşÇçĞğÑñ\u0400-\u04FFʻʼ‘’'`]+/g, function (w) { return soz(w, kir); });
    });
  }
  var RUS = false;
  function boyla(t, kir, rus) {   // matn bo'lagi → so'zlari bo'lingan; brend va xorijiy nomlar (sayt.js dagi HIMOYA) tegilmaydi; kir — kirill matn, rus — ruscha
    RUS = !!rus;
    var H = window.thHimoya; if (!H) return qism(t, kir);
    var re = new RegExp(H.source, 'g'), s = '', i = 0, m;
    while ((m = re.exec(t))) { if (!m[0].length) { re.lastIndex++; continue; } s += qism(t.slice(i, m.index), kir) + m[0]; i = m.index + m[0].length; }
    return s + qism(t.slice(i), kir);
  }
  window.thBogin = boyla;
  if (typeof document === 'undefined') return;
  var HT = document.documentElement, ESKI = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  var NOMZOD = 'p, li, .mn-manba, .kl-izoh, .mq-kir, .mq-xul, .mq-3 li > div, .n-imt, td';
  function ozbekmi() { return /^(uz|ru)/.test(HT.lang || ''); }   // rus tilida ham: Windows'dagi Chrome ruschani o'zi bo'lmaydi (2026-12-27 sinovda katta bo'shliqlar chiqdi)
  function element(el) {
    if (!el || el.nodeType !== 1 || el.closest('script, style, pre, code, textarea, [contenteditable], .tq, nav, header, footer')) return;
    var cs = getComputedStyle(el); if (cs.textAlign !== 'justify') return;
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      var v = n.nodeValue; if (!v || v.length < 5 || (ESKI && ESKI.get(n) === v)) continue;
      var y = boyla(v, HT.lang === 'uz-Cyrl' || HT.lang === 'ru', HT.lang === 'ru'); if (y !== v) n.nodeValue = y; if (ESKI) ESKI.set(n, y);
    }
  }
  function hudud(r) {
    if (!ozbekmi()) return;
    if (r.nodeType === 3) r = r.parentNode; if (!r || r.nodeType !== 1) return;
    var e = r.closest ? r.closest(NOMZOD) : null; if (e) element(e);
    var l = r.querySelectorAll ? r.querySelectorAll(NOMZOD) : [];
    for (var i = 0; i < l.length; i++) element(l[i]);
  }
  var navbat = [], vaqt = 0;
  function yigil(r) { navbat.push(r); if (!vaqt) vaqt = setTimeout(function () { vaqt = 0; var q = navbat; navbat = []; for (var i = 0; i < q.length; i++) if (q[i].isConnected !== false) hudud(q[i]); }, 60); }
  function bosh() { yigil(document.body || HT); }
  if (window.MutationObserver) new MutationObserver(function (ml) {
    for (var i = 0; i < ml.length; i++) { var m = ml[i]; if (m.type === 'attributes') { if (m.target === HT) bosh(); continue; } yigil(m.target); }
  }).observe(HT, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['lang'] });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bosh); else bosh();
  window.addEventListener('load', bosh);
  document.addEventListener('copy', function (e) {   // nusxada yumshoq chiziqcha qolmasin
    var s = window.getSelection ? String(window.getSelection()) : ''; if (s.indexOf(SHY) < 0 || !e.clipboardData) return;
    e.clipboardData.setData('text/plain', s.split(SHY).join('')); e.preventDefault();
  });
})();

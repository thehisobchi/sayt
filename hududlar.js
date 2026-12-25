/* Hududlar (2026-12-25): viloyat → shahar va tumanlar sxemasi. Ma'lumot — /hududlar.json (robot yangilaydi: stat.uz MHOBT + gov.uz).
   Sxema — O'zbekiston xaritasi tartibidagi katakchalar; viloyat bosilsa — shahar va tumanlari, ular bosilsa — hokimlik kartasi (sayt, telefon, manzil, qabul).
   Xavfsizlik: yozuvlar DOM ga faqat textContent orqali qo'yiladi; havola faqat https://…​.uz, telefon — faqat raqamlar. */
(function () {
  'use strict';
  var quti = document.getElementById('hd'); if (!quti) return;
  var HT = document.documentElement, ST = HT.getAttribute('data-til') || 'yn'; if (ST === 'uz') ST = 'yn';
  var T = {
    uz: { izla: 'Viloyat, şahar yoki tuman nomi', shahar: 'Şaharlar', tuman: 'Tumanlar', vh: 'Hokimlik sahifasi', gov: 'Rasmiy sayti', tanla: 'Hududni tanlang — şahar va tumanlari oçiladi.',
          sayt: 'Hokimlik sayti', tel: 'Telefon', email: 'Elektron poçta', manzil: 'Manzil', qabul: 'Qabul kuni', hokim: 'Hokim', kod: 'MHOBT kodi', yoq: 'Heç narsa topilmadi.', xarita: 'Özbekiston hududlari xaritasi', reja: 'rejalaştirilmoqda', rejaiz: 'Taşkil etilişi rejalaştirilgan. Rasmiy röyxatga (stat.uz) hali kiritilmagan — kiritilgan kuni bu belgi özi olib taşlanadi.', ttan: 'Şahar yoki tumanni tanlang — hokimligi oçiladi.', tyoq: 'Xaritada çegarasi yöq, röyxatda bor:',
          kutish: 'Hokimlik ma’lumoti rasmiy manbadan olinmoqda.', rasmiy: 'gov.uz — şahar va tuman hokimliklari', sh: 'şahar', tm: 'tuman', manba: 'Manba: Milliy statistika qömitasi (MHOBT tasniflagiçi) va gov.uz. Yangilangan:', xato: 'Röyxat yuklanmadi. Sahifani yangilab köring.', hsana: 'Hokimliklar ma’lumoti:', xm: 'Xarita çegaralari taxminiy: viloyatlar — @svg-maps (CC BY 4.0); şahar va tumanlar — © OpenStreetMap hissadorlari (ODbL); ayrimlari — geoBoundaries, OCHA (CC BY 3.0 IGO), 2020-yil.', tarkib: 'tarkibida' },
    ru: { izla: 'Название области, города или района', shahar: 'Города', tuman: 'Районы', vh: 'Страница хокимията', gov: 'Официальный сайт', tanla: 'Выберите регион — откроются его города и районы.',
          sayt: 'Сайт хокимията', tel: 'Телефон', email: 'Электронная почта', manzil: 'Адрес', qabul: 'День приёма', hokim: 'Хоким', kod: 'Код СОАТО', yoq: 'Ничего не найдено.', xarita: 'Карта регионов Узбекистана', reja: 'планируется', rejaiz: 'Создание запланировано. В официальный перечень (stat.uz) пока не включён — в день включения эта отметка снимется сама.', ttan: 'Выберите город или район — откроется его хокимият.', tyoq: 'Нет границ на карте, есть в списке:',
          kutish: 'Данные хокимията загружаются из официального источника.', rasmiy: 'gov.uz — хокимияты городов и районов', sh: 'гор.', tm: 'р-н', manba: 'Источник: Национальный комитет по статистике (классификатор СОАТО) и gov.uz. Обновлено:', xato: 'Список не загрузился. Обновите страницу.', hsana: 'Данные хокимиятов:', xm: 'Границы на карте приблизительные: области — @svg-maps (CC BY 4.0); города и районы — © участники OpenStreetMap (ODbL); отдельные — geoBoundaries, OCHA (CC BY 3.0 IGO), 2020 год.', tarkib: 'в составе' },
    en: { izla: 'Region, city or district name', shahar: 'Cities', tuman: 'Districts', vh: 'Khokimiyat page', gov: 'Official website', tanla: 'Choose a region to see its cities and districts.',
          sayt: 'Khokimiyat website', tel: 'Phone', email: 'Email', manzil: 'Address', qabul: 'Reception day', hokim: 'Khokim', kod: 'SOATO code', yoq: 'Nothing found.', xarita: 'Map of the regions of Uzbekistan', reja: 'planned', rejaiz: 'Planned. Not yet in the official list (stat.uz) — this mark is removed automatically the day it is included.', ttan: 'Choose a city or district to see its khokimiyat.', tyoq: 'No outline on the map, listed below:',
          kutish: 'Khokimiyat details are being loaded from the official source.', rasmiy: 'gov.uz — city and district khokimiyats', sh: 'cities', tm: 'districts', manba: 'Source: National Statistics Committee (SOATO classifier) and gov.uz. Updated:', xato: 'The list did not load. Please refresh the page.', hsana: 'Khokimiyat details:', xm: 'Map outlines are approximate: regions — @svg-maps (CC BY 4.0); cities and districts — © OpenStreetMap contributors (ODbL); some — geoBoundaries, OCHA (CC BY 3.0 IGO), 2020.', tarkib: 'part of' }
  }[ST === 'ru' ? 'ru' : ST === 'en' ? 'en' : 'uz'];
  // yozuv: rasmiy lotin → yangi alifbo (ö, ğ, ş, ç) yoki kirill (saytning umumiy o'girgichi); ism va manzillar rasmiy manbadagidek
  function yn(s) { return String(s).replace(/O[‘ʻ']/g, 'Ö').replace(/o[‘ʻ']/g, 'ö').replace(/G[‘ʻ']/g, 'Ğ').replace(/g[‘ʻ']/g, 'ğ').replace(/Sh/g, 'Ş').replace(/sh/g, 'ş').replace(/Ch/g, 'Ç').replace(/ch/g, 'ç'); }
  function L(s) { if (ST === 'oz') return window.thKir ? window.thKir(s) : s; return ST === 'yn' ? yn(s) : s; }
  function yz(s) { if (s == null) return ''; return ST === 'oz' && window.thKir ? window.thKir(s) : s; }                      // interfeys yozuvi (allaqachon yangi alifboda)
  function nom(x) { return ST === 'ru' ? (x.ru || x.uz) : ST === 'en' ? (x.en || x.uz) : L(x.uz); }
  function qisqa(x) { if (x.kod === '1727') return nom(x).replace(/viloyati/, 'vil.').replace(/вилояти/, 'вил.').replace(/область/, 'обл.');   /* «Toshkent» ikki marta chiqmasin: shahar va viloyat ajralib tursin */
    return nom(x).replace(/\s+(viloyati|вилояти|область|region|Respublikasi|Республикаси)$/i, '').replace(/^(Республика|Republic of)\s+/i, '').replace(/^(Город|город)\s+(.)/, function (m, a, b) { return b.toUpperCase(); }); }
  function el(teg, sinf, yozuv) { var e = document.createElement(teg); if (sinf) e.className = sinf; if (yozuv != null) e.textContent = yozuv; return e; }
  function sodda(s) { return String(s).toLowerCase().replace(/[‘’ʻʼ'`]/g, '').replace(/ё/g, 'е').replace(/ş/g, 'sh').replace(/ç/g, 'ch').replace(/ö/g, 'o').replace(/ğ/g, 'g').replace(/\s+/g, ' ').trim(); }
  var X = window.TH_XARITA || null, SVG = 'http://www.w3.org/2000/svg';
  function sv(teg, atr) { var e = document.createElementNS(SVG, teg); for (var k in atr) e.setAttribute(k, atr[k]); return e; }
  // xaritada nomi ichiga sig'adigan hududlar (qolganlarining nomi xarita ostidagi ro'yxatda va ustiga borilganda chiqadi)
  var YOZ = { '1735': [150, 150], '1712': [372, 235], '1706': [352, 340], '1733': [246, 284], '1710': [462, 428], '1718': [476, 352], '1708': [544, 322], '1727': [668, 236], '1722': [528, 458] };
  var idora = {}; try { idora = JSON.parse(quti.getAttribute('data-idora') || '{}'); } catch (e) {}
  var D = null, tanlangan = null, xarita = el('div', 'hd-x'), chiplar = el('div', 'hd-cl'), maslahat = el('p', 'hd-ms'), panel = el('div', 'hd-p'), nat = el('ul', 'hd-n'), yoq = el('p', 'mn-yoq', yz(T.yoq)), manba = el('p', 'mn-manba');
  var izq = el('label', 'mn-iz-q'), inp = el('input'); inp.type = 'search'; inp.autocomplete = 'off'; inp.placeholder = yz(T.izla); inp.setAttribute('aria-label', yz(T.izla)); izq.appendChild(inp);
  xarita.setAttribute('role', 'group'); panel.setAttribute('aria-live', 'polite'); nat.hidden = true; yoq.hidden = true;
  quti.textContent = ''; [izq, yoq, nat, xarita, chiplar, panel, manba].forEach(function (x) { quti.appendChild(x); });

  function sonlar(v) { var s = 0, t = 0; v.birliklar.forEach(function (b) { if (b.reja) return; if (b.tur === 'shahar') s++; else t++; }); return (s ? s + ' ' + yz(T.sh) + ' · ' : '') + t + ' ' + yz(T.tm); }
  function qator(dl, k, qiymat) { if (!qiymat) return; var d = el('div', 'hd-q'); d.appendChild(el('dt', '', yz(k))); var dd = el('dd'); if (qiymat.nodeType) dd.appendChild(qiymat); else dd.textContent = qiymat; d.appendChild(dd); dl.appendChild(d); }
  function havola(u, yozuv) { if (!/^https:\/\/[a-z0-9.-]+\.uz(\/[\w.\/-]*)?$/.test(u || '')) return null; var a = el('a', '', yozuv || u.replace(/^https:\/\//, '')); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('translate', 'no'); return a; }
  function telefon(t) { var r = String(t || '').replace(/[^\d+]/g, ''); if (r.length < 7) return null; var a = el('a', '', t); a.href = 'tel:' + r; a.setAttribute('translate', 'no'); return a; }
  function birlik(b, v) {
    var d = el('details', 'hd-b'), s = el('summary'); d.id = 'hd-' + (b.kod || sodda(b.uz).replace(/\s/g, '-'));
    s.appendChild(el('span', 'hd-bn', nom(b))); if (b.reja) s.appendChild(el('span', 'hd-rj', yz(T.reja))); d.appendChild(s);
    var dl = el('dl', 'hd-dl'), ru = ST === 'ru' || ST === 'en', bor = b.sayt || b.tel || b.manzil;
    if (b.reja) dl.appendChild(el('p', 'hd-kut', yz(T.rejaiz)));
    if (bor) {
      qator(dl, T.sayt, havola(b.sayt));
      qator(dl, T.tel, telefon(b.tel));
      if (b.email && /^[\w.+-]+@[\w-]+\.[\w.]+$/.test(b.email)) { var m = el('a', '', b.email); m.href = 'mailto:' + b.email; m.setAttribute('translate', 'no'); qator(dl, T.email, m); }
      var mz = ru ? (b.manzil_ru || b.manzil) : b.manzil, qb = ru ? (b.qabul_ru || b.qabul) : b.qabul, hk = ru ? (b.hokim_ru || b.hokim) : b.hokim;
      if (mz) { var sp = el('span', '', ru ? mz : yz(mz)); sp.setAttribute('translate', 'no'); qator(dl, T.manzil, sp); }   // manzil va qabul kuni — sahifa yozuvida (kirillda — kirillcha); ism o'zgarmaydi
      if (qb) qator(dl, T.qabul, ru ? qb : yz(qb));
      if (hk) { var h = el('span', '', hk); h.setAttribute('translate', 'no'); qator(dl, T.hokim, h); }   // ism manbadagidek — hech qaysi yozuvga o'girilmaydi
    } else if (!b.reja) { var rs = havola('https://gov.uz/oz/' + v.slug + '/departments/regional', yz(T.rasmiy) + ' ↗'); if (rs) qator(dl, T.sayt, rs); else dl.appendChild(el('p', 'hd-kut', yz(T.kutish))); }   // hokimlik ma'lumoti hali olinmagan bo'lsa — viloyat hokimligining rasmiy «Shahar va tumanlar» sahifasi
    if (b.kod) { var k = el('span', '', b.kod); k.setAttribute('translate', 'no'); qator(dl, T.kod, k); }
    d.appendChild(dl);
    return d;
  }
  // ---- viloyat ichidagi shahar va tumanlar xaritasi (chegaralar: /hudud-tuman.json — bir marta, kerak bo'lganda yuklanadi)
  var TX = null, txKut = null;
  function txOl() { if (TX) return Promise.resolve(TX); if (!txKut) txKut = fetch('/hudud-tuman.json', { credentials: 'omit' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { TX = j; return j; }).catch(function () { txKut = null; return null; }); return txKut; }
  function bid(b) { return 'hd-' + (b.kod || sodda(b.uz).replace(/\s/g, '-')); }
  function birlikOch(b) { var e = document.getElementById(bid(b)); if (!e) return; Array.prototype.forEach.call(panel.querySelectorAll('.hd-b.hd-yon'), function (x) { x.classList.remove('hd-yon'); }); e.open = true; e.classList.add('hd-yon'); e.scrollIntoView({ block: 'center', behavior: 'instant' }); try { history.replaceState(null, '', '#' + bid(b).slice(3)); } catch (x) {} }
  function tumanXarita(v, joy) {
    txOl().then(function (j) {
      if (!j || !j.v || !j.v[v.kod] || tanlangan !== v) return;
      var d = j.v[v.kod], ch = Math.round(Math.max(d.w, d.h) * 0.03), s0 = sv('svg', { viewBox: [-ch, -ch, d.w + 2 * ch, d.h + 2 * ch].join(' '), 'class': 'hd-svg hd-tsvg', role: 'group', 'aria-label': nom(v) }), g = sv('g', {}), yoz = sv('g', { 'class': 'hd-yz hd-tyz', 'aria-hidden': 'true' });
      var ms = el('p', 'hd-ms', yz(T.ttan)), bor = {}, fs = Math.max(d.w, d.h) / 46;
      d.b.slice().sort(function (a, b2) { return (b2.q[2] - b2.q[0]) * (b2.q[3] - b2.q[1]) - (a.q[2] - a.q[0]) * (a.q[3] - a.q[1]); }).forEach(function (x) {   // kattalari avval — kichik shaharlar ustida qoladi
        var b = v.birliklar.filter(function (q) { return (q.kod || '~' + q.uz) === x.k; })[0]; if (!b) return; bor[x.k] = 1;
        var p = sv('path', { d: x.d, 'class': 'hd-h hd-t' + (b.tur === 'shahar' ? ' hd-tsh' : '') + (b.reja ? ' hd-trj' : ''), tabindex: '0', role: 'button', 'aria-label': nom(b) + (b.reja ? ' — ' + yz(T.reja) : ''), 'data-b': x.k });
        var tt = sv('title', {}); tt.textContent = nom(b) + (b.reja ? ' — ' + yz(T.reja) : ''); p.appendChild(tt);
        var tanla = function () { Array.prototype.forEach.call(g.querySelectorAll('.on'), function (e) { e.classList.remove('on'); }); p.classList.add('on'); birlikOch(b); };
        p.addEventListener('click', tanla); p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tanla(); } });
        var mn = nom(b) + (b.reja ? ' — ' + yz(T.reja) : ''); p.addEventListener('mouseenter', function () { ms.textContent = mn; }); p.addEventListener('focus', function () { ms.textContent = mn; });
        g.appendChild(p);
        var qn = nom(b).replace(/\s+(tumani|шаҳри|тумани|şahri|shahri|district|city)$/i, '').replace(/\s+район$/i, '').replace(/^Город\s+/i, ''), w = x.q[2] - x.q[0], hh = x.q[3] - x.q[1];
        if (w > qn.length * fs * 0.6 && hh > fs * 1.6) { var t1 = sv('text', { x: (x.q[0] + x.q[2]) / 2, y: (x.q[1] + x.q[3]) / 2 + fs * 0.35, 'text-anchor': 'middle' }); t1.style.fontSize = fs.toFixed(1) + 'px'; t1.textContent = qn; yoz.appendChild(t1); }
      });
      s0.appendChild(g); s0.appendChild(yoz); s0.addEventListener('mouseleave', function () { ms.textContent = yz(T.ttan); });
      joy.appendChild(s0); joy.appendChild(ms);
      var yoq = v.birliklar.filter(function (b) { return !bor[b.kod || '~' + b.uz]; });
      if (yoq.length) joy.appendChild(el('p', 'hd-tn', yz(T.tyoq) + ' ' + yoq.map(nom).join(', ') + '.'));
      joy.classList.add('bor');
    });
  }
  function och(v, birlikId) {
    tanlangan = v; Array.prototype.forEach.call(quti.querySelectorAll('[data-kod]'), function (b) { var on = b.getAttribute('data-kod') === v.kod; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    panel.textContent = '';
    var bosh = el('div', 'hd-pb'), h = el('h2', 'hd-ph', nom(v)), hav = el('div', 'hd-pl');
    if (X && X.h[v.kod] && v.kod !== '1726') {   // tanlangan hududning o'z shakli — kattalashtirilgan
      var q = X.h[v.kod].q, w = q[2] - q[0], bal = q[3] - q[1], ch = Math.max(w, bal) * 0.06, s1 = sv('svg', { viewBox: [q[0] - ch, q[1] - ch, w + 2 * ch, bal + 2 * ch].join(' '), 'class': 'hd-sk', 'aria-hidden': 'true', focusable: 'false' });
      s1.appendChild(sv('path', { d: X.h[v.kod].d })); bosh.appendChild(s1); bosh.classList.add('hd-pbs');
    }
    if (idora[v.idora]) { var a = el('a', 'hd-l', yz(T.vh) + ' →'); a.href = idora[v.idora]; hav.appendChild(a); }
    var g = havola('https://gov.uz/oz/' + v.slug, yz(T.gov) + ' ↗'); if (g) { g.className = 'hd-l'; hav.appendChild(g); }
    bosh.appendChild(h); bosh.appendChild(el('p', 'hd-ps', sonlar(v))); bosh.appendChild(hav); panel.appendChild(bosh);
    var tx = el('div', 'hd-tx'); panel.appendChild(tx); tumanXarita(v, tx);
    var ust = el('div', 'hd-us');
    [['shahar', T.shahar], ['tuman', T.tuman]].forEach(function (q) {
      var r = v.birliklar.filter(function (b) { return b.tur === q[0] && !b.ota; }); if (!r.length) return;
      var sec = el('section', 'hd-s'); sec.appendChild(el('h3', 'hd-sh', yz(q[1]) + ' · ' + r.filter(function (b) { return !b.reja; }).length));
      r.forEach(function (b) {
        sec.appendChild(birlik(b, v));
        var ich = v.birliklar.filter(function (x) { return x.ota && x.ota === b.kod; });   // shahar tarkibidagi tumanlar
        if (ich.length) { var w = el('div', 'hd-ich'); w.appendChild(el('p', 'hd-it', nom(b) + ' ' + yz(T.tarkib) + ':')); ich.forEach(function (x) { w.appendChild(birlik(x, v)); }); sec.appendChild(w); }
      });
      ust.appendChild(sec);
    });
    panel.appendChild(ust);
    if (birlikId) { var e = document.getElementById(birlikId); if (e) { e.open = true; setTimeout(function () { e.scrollIntoView({ block: 'center', behavior: 'instant' }); e.classList.add('hd-yon'); }, 40); } }
    try { history.replaceState(null, '', '#' + (birlikId ? birlikId.slice(3) : v.kod)); } catch (x) {}
  }
  var xUrin = 0;
  function chiz() {
    xarita.textContent = ''; chiplar.textContent = '';
    xarita.classList.toggle('hd-yoq', !X);   // xarita fayli yuklanmagan bo'lsa bo'sh quti ko'rinmasin
    if (!X && !xUrin) {   // bir marta qayta urinamiz: tarmoq uzilishida ham xarita chiqsin
      xUrin = 1; var sx = document.createElement('script'); sx.src = '/hudud-xarita.js?q=' + Date.now();
      sx.onload = function () { if (!window.TH_XARITA) return; X = window.TH_XARITA; var t0 = tanlangan; chiz(); if (t0 && tanlangan !== t0) och(t0); };
      document.head.appendChild(sx);
    }
    var tanla = function (v, e) { och(v); if (window.innerWidth < 900) panel.scrollIntoView({ block: 'start', behavior: 'instant' }); };
    if (X) {
      var s0 = sv('svg', { viewBox: X.viewBox, 'class': 'hd-svg', role: 'group', 'aria-label': yz(T.xarita) });
      if (X.orol) s0.appendChild(sv('path', { d: X.orol, 'class': 'hd-orol', 'aria-hidden': 'true' }));
      var ust = sv('g', {}), yoz = sv('g', { 'class': 'hd-yz', 'aria-hidden': 'true' });
      D.viloyatlar.forEach(function (v) {
        var h = X.h[v.kod]; if (!h) return;
        var p = v.kod === '1726' ? sv('circle', { cx: (h.q[0] + h.q[2]) / 2, cy: (h.q[1] + h.q[3]) / 2, r: 9 }) : sv('path', { d: h.d });
        p.setAttribute('class', 'hd-h' + (v.kod === '1726' ? ' hd-hp' : '')); p.setAttribute('data-kod', v.kod); p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button'); p.setAttribute('aria-pressed', 'false'); p.setAttribute('aria-label', nom(v) + ' — ' + sonlar(v));
        var tt = sv('title', {}); tt.textContent = nom(v) + ' — ' + sonlar(v); p.appendChild(tt);
        p.addEventListener('click', function () { tanla(v); });
        p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tanla(v); } });
        p.addEventListener('mouseenter', function () { maslahat.textContent = nom(v) + ' — ' + sonlar(v); });
        p.addEventListener('focus', function () { maslahat.textContent = nom(v) + ' — ' + sonlar(v); });
        ust.appendChild(p);
        if (YOZ[v.kod]) { var t1 = sv('text', { x: YOZ[v.kod][0], y: YOZ[v.kod][1], 'text-anchor': 'middle' }); t1.textContent = qisqa(v); yoz.appendChild(t1); }
      });
      var tsh = ust.querySelector('.hd-hp'); if (tsh) ust.appendChild(tsh);   // Toshkent shahri belgisi viloyat ustida tursin
      s0.appendChild(ust); s0.appendChild(yoz); xarita.appendChild(s0);
      s0.addEventListener('mouseleave', function () { maslahat.textContent = tanlangan ? nom(tanlangan) + ' — ' + sonlar(tanlangan) : yz(T.tanla); });
      maslahat.textContent = yz(T.tanla); xarita.appendChild(maslahat);
    }
    D.viloyatlar.forEach(function (v) {   // xarita ostida — hamma hududlar ro'yxati (kichik hududlar va telefon uchun qulay)
      var b = el('button', 'hd-ch', qisqa(v)); b.type = 'button'; b.setAttribute('data-kod', v.kod); b.setAttribute('aria-pressed', 'false'); b.title = nom(v) + ' — ' + sonlar(v);
      b.addEventListener('click', function () { tanla(v); });
      b.addEventListener('mouseenter', function () { var p = xarita.querySelector('.hd-h[data-kod="' + v.kod + '"]'); if (p) p.classList.add('ust'); });
      b.addEventListener('mouseleave', function () { var p = xarita.querySelector('.hd-h.ust'); if (p) p.classList.remove('ust'); });
      chiplar.appendChild(b);
    });
    manba.textContent = yz(T.manba) + ' ' + (D.yangilangan || '') + (D.hokimlik_sana ? ' · ' + yz(T.hsana) + ' ' + D.hokimlik_sana : '') + (X ? ' · ' + yz(T.xm) : '');
    var h = decodeURIComponent(location.hash.slice(1));
    if (h) D.viloyatlar.some(function (v) { if (v.kod === h) { och(v); return true; } return v.birliklar.some(function (b) { var id = 'hd-' + (b.kod || sodda(b.uz).replace(/\s/g, '-')); if (id === 'hd-' + h) { och(v, id); return true; } return false; }); });
  }
  var idx = null, vaqt = 0;
  function qidir() {
    var s = sodda(inp.value).split(' ').filter(Boolean); nat.textContent = '';
    if (!s.length) { nat.hidden = true; yoq.hidden = true; xarita.hidden = false; chiplar.hidden = false; panel.hidden = false; return; }
    if (!idx) { idx = []; D.viloyatlar.forEach(function (v) { idx.push([sodda(v.uz + ' ' + v.ru + ' ' + v.en + ' ' + (window.thKir ? window.thKir(v.uz) : '')), v, null]); v.birliklar.forEach(function (b) { idx.push([sodda(b.uz + ' ' + b.ru + ' ' + b.en + ' ' + (window.thKir ? window.thKir(b.uz) : '') + ' ' + (b.kod || '')), v, b]); }); }); }
    var n = 0;
    idx.forEach(function (x) {
      if (n >= 30 || !s.every(function (w) { return x[0].indexOf(w) >= 0; })) return; n++;
      var li = el('li'), b = el('button', 'hd-nb'); b.type = 'button';
      b.appendChild(el('span', 'hd-nn', nom(x[2] || x[1]))); if (x[2]) b.appendChild(el('span', 'hd-nv', nom(x[1])));
      b.addEventListener('click', function () { inp.value = ''; qidir(); och(x[1], x[2] ? 'hd-' + (x[2].kod || sodda(x[2].uz).replace(/\s/g, '-')) : null); if (!x[2]) panel.scrollIntoView({ block: 'start', behavior: 'instant' }); });
      li.appendChild(b); nat.appendChild(li);
    });
    nat.hidden = !n; yoq.hidden = n > 0; xarita.hidden = true; chiplar.hidden = true; panel.hidden = true;
  }
  inp.addEventListener('input', function () { clearTimeout(vaqt); vaqt = setTimeout(qidir, 120); });
  fetch((quti.getAttribute('data-manba') || '/hududlar.json'), { credentials: 'omit' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
    if (!j || !Array.isArray(j.viloyatlar) || j.viloyatlar.length < 10) throw 0; D = j; chiz();
  }).catch(function () { panel.textContent = ''; panel.appendChild(el('p', 'mn-yoq', yz(T.xato))); });
})();

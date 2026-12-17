/* THE HISOBCHI hisobi — kabinet (2026-12-17, Google hisobi namunasida). kabinet.js dan OLDIN ulanadi.
   Bölimlar: Asosiy (profil, tezkor xizmatlar, kiriş usullari) · Xizmatlarim (yoqiş/öçiriş; katalog anketasi şu yerda) ·
   Obuna va tölovlar (hamyon, tasdiq belgisi, kelajakdagi obunalar) · Qurilmalar (ulangan dasturlar, çiqiş) · Boşqaruv (sayt egasi va xodimlar).
   Dastur kirişi: kompyuter dasturi brauzerda kabinet.html?dastur=thijara&port=N&holat=S ni oçadi — foydalanuvçi kirgan bölsa,
   belgi darhol faqat şu kompyuterning özidagi dasturga (127.0.0.1) qaytariladi, «Ruxsat beriş» oynasisiz.
   Matnlar sayt yozuvida (yangi alifbo), sayt.js boşqa yozuvga ögiradi. Ism va poçta ögirilmaydi. */
(function () {
  'use strict';
  var K = document.getElementById('kabinet'); if (!K) return;
  window.thHisobQobiq = true;
  var P = new URLSearchParams(location.search);
  var DASTUR = /^(thijara|thtax|thoffice)$/.test(P.get('dastur') || '') ? P.get('dastur') : '';
  var PORT = /^\d{4,5}$/.test(P.get('port') || '') && +P.get('port') > 1023 && +P.get('port') < 65536 ? P.get('port') : '';
  var HOLAT = /^[A-Za-z0-9_-]{16,64}$/.test(P.get('holat') || '') ? P.get('holat') : '';
  var QAYT = { thijara: '/thijara/' }[P.get('qayt') || ''] || '';   // brauzer ilovasi (şu sayt ichida) — kirgandan keyin qaytadi
  var DNOM = { thijara: 'THIjara', thtax: 'THTax', thoffice: 'THOffice' };
  // kod orqali ulaş (dastur o'zi 127.0.0.1 da kuta olmasa — masalan THOffice): kabinet.html?ulash=ABCD-EFGH
  var ULASH = /^[A-Za-z0-9]{4}-[A-Za-z0-9]{4}$/.test(P.get('ulash') || '') ? P.get('ulash').toUpperCase() : '', ULNOM = '';
  var ILOVA = !!(DASTUR || QAYT || ULASH);

  function ru() { return document.documentElement.lang === 'ru'; }
  function el(tag, cls, uz, r) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = ru() && r != null ? r : uz; if (r != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', r); } } return e; }
  function belgi() { try { return localStorage.getItem('thKab') || ''; } catch (e) { return ''; } }
  function sor(yol, tana) {
    var o = { method: tana ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + belgi() } }; if (tana) { o.headers['content-type'] = 'application/json'; o.body = JSON.stringify(tana); }
    return window.thSor(yol, o).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._kod = r.status; return j; }); });
  }
  function sana(s) { if (!s) return ''; var d = new Date(s * 1000); return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear(); }
  var RANG = ['#696A30', '#2E6B5A', '#8A5A2E', '#3F6476', '#7A4E6B', '#4E6B2E'];
  function rasm(p, o) {
    var d = el('span', 'hsa-r'); d.style.width = d.style.height = o + 'px'; d.style.fontSize = Math.round(o * .44) + 'px';
    var s = p.email || p.ism || '', n = 0; for (var i = 0; i < s.length; i++) n += s.charCodeAt(i);
    d.style.background = RANG[n % RANG.length]; d.textContent = p.harf || 'T';
    if (p.rasm) { var im = new Image(); im.alt = ''; im.referrerPolicy = 'no-referrer'; im.onload = function () { d.textContent = ''; d.style.background = 'transparent'; d.appendChild(im); }; im.src = p.rasm.replace(/=s\d+-c$/, '=s' + (o * 2) + '-c'); }
    return d;
  }

  // ---- qobiq: kabinet.js dan oldin yaratiladi (kab-usul, kab-boshqaruv konteynerlarini u şu yerda topadi)
  var D = el('div', 'hs-dastur'); D.hidden = true; K.parentNode.insertBefore(D, K);
  var H = el('div', 'hs'); H.hidden = true; K.parentNode.insertBefore(H, K);
  var BOSH = el('div', 'hs-bosh'); H.appendChild(BOSH);
  var NAV = el('nav', 'hs-nav'); NAV.setAttribute('aria-label', 'Kabinet'); H.appendChild(NAV);
  var BOL = {}, TAB = [['asosiy', 'Asosiy', 'Главная'], ['xizmatlar', 'Xizmatlarim', 'Мои сервисы'], ['obuna', 'Obuna va tölovlar', 'Подписки и оплата'], ['qurilmalar', 'Qurilmalar va xavfsizlik', 'Устройства и безопасность'], ['boshqaruv', 'Boşqaruv', 'Управление']];
  var NB = {};
  TAB.forEach(function (t) {
    var b = el('a', 'hs-t', t[1], t[2]); b.href = '#' + t[0]; NB[t[0]] = b; NAV.appendChild(b);
    var s = el('section', 'hs-b'); s.setAttribute('data-b', t[0]); BOL[t[0]] = s; H.appendChild(s);
  });
  // Asosiy
  var TEZ = el('div', 'hs-q'); BOL.asosiy.appendChild(TEZ);
  var USUL = el('div'); USUL.id = 'kab-usul'; BOL.asosiy.appendChild(USUL);
  // Xizmatlarim
  BOL.xizmatlar.appendChild(el('h2', 'hs-h', 'Xizmatlarim', 'Мои сервисы'));
  BOL.xizmatlar.appendChild(el('p', 'hs-iz', 'Hammasi bepul. Keraklisini yoqing — u yuqori burçakdagi menyuda ham turadi. Öçirsangiz, ma’lumotlaringiz saqlanib qoladi.', 'Всё бесплатно. Включите нужное — оно появится и в меню в правом верхнем углу. Если выключите, данные сохранятся.'));
  var XR = el('div', 'hs-xr'); BOL.xizmatlar.appendChild(XR);
  var KAT = el('div', 'hs-kat'); BOL.xizmatlar.appendChild(KAT);
  // Obuna va to'lovlar
  BOL.obuna.appendChild(el('h2', 'hs-h', 'Obuna va tölovlar', 'Подписки и оплата'));
  BOL.obuna.appendChild(el('div', 'hs-karta hs-bepul', 'Hozirça barça xizmatlar bepul. Pullik obuna yoki qöşimça imkoniyat paydo bölsa, şu yerda körinadi va uni şu yerdan yoqib-öçirasiz.', 'Сейчас все сервисы бесплатны. Если появится платная подписка или дополнительная возможность, она будет здесь, и вы сможете включить или выключить её здесь же.'));
  // Qurilmalar
  BOL.qurilmalar.appendChild(el('h2', 'hs-h', 'Qurilmalar va xavfsizlik', 'Устройства и безопасность'));
  var QR = el('div'); BOL.qurilmalar.appendChild(QR);
  // Boshqaruv
  var BQ = el('div'); BQ.id = 'kab-boshqaruv'; BOL.boshqaruv.appendChild(BQ);

  var men = null, prof = null, xiz = null, qur = null, band = false, joriy = '';
  try { prof = JSON.parse(localStorage.getItem('thMen') || 'null'); } catch (e) {}

  function bolimTanla() {
    var b = (location.hash || '').slice(1); if (!BOL[b] || (b === 'boshqaruv' && NB.boshqaruv.hidden)) b = 'asosiy';
    joriy = b;
    Object.keys(BOL).forEach(function (k) { BOL[k].hidden = k !== b; if (k === b) NB[k].setAttribute('aria-current', 'page'); else NB[k].removeAttribute('aria-current'); });
  }
  window.addEventListener('hashchange', function () { bolimTanla(); window.scrollTo({ top: 0 }); });

  function boshChiz() {
    BOSH.textContent = ''; var p = prof || {};
    var av = rasm(p, 72); if (p.google && !p.rasm) av.title = ru() ? 'Фото из Google появится после следующего входа через Google' : 'Google’dagi rasmingiz keyingi kirişda özi qöyiladi'; BOSH.appendChild(av);
    var t = el('div', 'hs-bt');
    var h = el('h1'), n = document.createElement('span'); h.appendChild(el('span', '', 'Xush kelibsiz, ', 'Добро пожаловать, ')); n.textContent = (p.qisqa || (p.ism || '').split(' ')[0] || '') + '!'; h.appendChild(n);   // ism yozuvga ögirilmaydi
    t.appendChild(h);
    if (p.email) { var e = el('div', 'hs-em'); e.textContent = p.email; t.appendChild(e); }
    BOSH.appendChild(t);
  }
  function tezChiz() {
    TEZ.textContent = ''; if (!xiz) return;
    var y = xiz.filter(function (x) { return x.yoq; });
    TEZ.appendChild(el('h2', 'hs-h', 'Xizmatlarim', 'Мои сервисы'));
    var g = el('div', 'hs-tg');
    y.forEach(function (x) {
      var a = el('a', 'hs-tk'); a.href = x.k === 'katalog' ? '#xizmatlar' : x.havola;
      var ik = el('span', 'hsa-i hsa-i-' + x.k); ik.textContent = x.nom.replace(/^TH/, '').slice(0, 1); a.appendChild(ik);
      var w = el('span', 'hs-tkm'); w.appendChild(el('b', '', x.nom, x.nom_ru)); w.appendChild(el('span', '', x.izoh, x.izoh_ru)); a.appendChild(w); g.appendChild(a);
    });
    var bq = el('a', 'hs-tk hs-tk-q'); bq.href = '#xizmatlar'; bq.appendChild(el('span', 'hsa-i hsa-i-q', '+')); var w2 = el('span', 'hs-tkm'); w2.appendChild(el('b', '', 'Boşqa xizmatlar', 'Другие сервисы')); w2.appendChild(el('span', '', 'Yoqiş yoki öçiriş', 'Включить или выключить')); bq.appendChild(w2); g.appendChild(bq);
    TEZ.appendChild(g);
  }
  function xizChiz() {
    XR.textContent = ''; if (!xiz) return;
    xiz.forEach(function (x) {
      var r = el('div', 'hs-x' + (x.yoq ? ' on' : ''));
      var ik = el('span', 'hsa-i hsa-i-' + x.k); ik.textContent = x.nom.replace(/^TH/, '').slice(0, 1); r.appendChild(ik);
      var m = el('div', 'hs-xm'); m.appendChild(el('b', '', x.nom, x.nom_ru)); m.appendChild(el('span', '', x.izoh, x.izoh_ru)); r.appendChild(m);
      if (x.yoq && x.k !== 'katalog') { var a = el('a', 'kich', 'Oçiş', 'Открыть'); a.href = x.havola; r.appendChild(a); }
      var s = el('button', 'hs-sw'); s.type = 'button'; s.setAttribute('role', 'switch'); s.setAttribute('aria-checked', x.yoq ? 'true' : 'false'); s.setAttribute('aria-label', (ru() ? x.nom_ru : x.nom)); s.disabled = band;
      s.addEventListener('click', function () { almash(x.k, !x.yoq); }); r.appendChild(s);
      XR.appendChild(r);
      if (x.k === 'katalog') r.appendChild(KAT);   // anketa katalog qatori ostida
    });
    var kat = xiz.filter(function (x) { return x.k === 'katalog'; })[0];
    window.thKatalogYoq = !!(kat && kat.yoq);
    KAT.hidden = !window.thKatalogYoq;
    if (!KAT.querySelector('.kab-bepul')) {
      var bp = el('div', 'kab-bepul'); bp.appendChild(el('b', '', 'Xizmat taklif qiliş va mijozlar bilan yoziş — bepul', 'Предложение услуг и переписка с клиентами — бесплатно'));
      bp.appendChild(el('span', '', 'E’lon 30 kun körinadi, keyin bot orqali bir tugma bilan yana 30 kunga uzaytirasiz. Ixtiyoriy: tasdiq belgisi — nomingiz yonida belgi va röyxatda yuqorida turiş («Obuna va tölovlar» bölimida).', 'Объявление видно 30 дней, затем продлевается одной кнопкой в боте ещё на 30 дней. По желанию: отметка «Проверено» — значок рядом с названием и место выше в списке (раздел «Подписки и оплата»).'));
      KAT.appendChild(bp);
    }
    if (K.parentNode !== KAT) KAT.appendChild(K);
  }
  function almash(k, yoq) {
    band = true; xizChiz();
    sor('/hisob/xizmat', { k: k, yoq: yoq }).then(function (j) {
      band = false; if (j.xizmatlar) { xiz = j.xizmatlar; profSaqla(); }
      xizChiz(); tezChiz(); if (k === 'katalog' && window.thKabChiz) window.thKabChiz();
    }).catch(function () { band = false; xizChiz(); });
  }
  function qurChiz() {
    QR.textContent = '';
    var q1 = el('div', 'qut'); q1.appendChild(el('h2', '', 'Ulangan dasturlar', 'Подключённые программы'));
    q1.appendChild(el('p', 'hy-izoh', 'Kompyuter va telefondagi TH dasturlari hisobingizga şu yerda körinadi. Dasturga faqat ismingiz, poçtangiz va rasmingiz beriladi — mijozlaringiz va hujjatlaringiz qurilmaning özida qoladi.', 'Программы TH на компьютере и телефоне, вошедшие в ваш аккаунт. Программе передаются только имя, почта и фото — ваши клиенты и документы остаются на устройстве.'));
    var l = (qur && qur.qurilmalar) || [];
    if (!l.length) q1.appendChild(el('p', 'hs-bos', 'Hozirça hech qaysi dastur kirmagan.', 'Пока ни одна программа не вошла.'));
    l.forEach(function (q) {
      var r = el('div', 'hs-q1'); var n = el('div', 'hs-q1n'), b = document.createElement('b'); b.textContent = q.nom || q.dastur_nom; n.appendChild(b);
      n.appendChild(el('span', '', q.dastur_nom + ' · kirgan ' + sana(q.ulandi) + (q.oxirgi ? ' · oxirgi faollik ' + sana(q.oxirgi) : ''), q.dastur_nom + ' · вход ' + sana(q.ulandi) + (q.oxirgi ? ' · активность ' + sana(q.oxirgi) : '')));
      r.appendChild(n);
      var u = el('button', 'kich', 'Çiqariş', 'Выйти'); u.type = 'button'; u.disabled = band;
      u.addEventListener('click', function () { band = true; qurChiz(); sor('/hisob/qurilma/ochir', { id: q.id }).then(function () { band = false; qurOl(); }).catch(function () { band = false; qurChiz(); }); });
      r.appendChild(u); q1.appendChild(r);
    });
    QR.appendChild(q1);
    var q2 = el('div', 'qut'); q2.appendChild(el('h2', '', 'Çiqiş', 'Выход'));
    var t = el('div', 'hs-ch');
    var c1 = el('button', 'kich', 'Şu brauzerdan çiqiş', 'Выйти в этом браузере'); c1.type = 'button'; c1.addEventListener('click', chiqish); t.appendChild(c1);
    var c2 = el('button', 'kich xavf', 'Barça qurilma va brauzerlardan çiqiş', 'Выйти на всех устройствах и в браузерах'); c2.type = 'button'; c2.disabled = band;
    c2.addEventListener('click', function () {
      if (!confirm(ru() ? 'Выйти на всех устройствах? Войти снова можно в любой момент — данные не пропадут.' : 'Barça qurilmalardan çiqilsinmi? Istalgan payt qayta kirişingiz mumkin — ma’lumotlar yöqolmaydi.')) return;
      band = true; sor('/hisob/hammasidan', {}).then(function () { band = false; chiqish(); }).catch(function () { band = false; qurChiz(); });
    });
    t.appendChild(c2); q2.appendChild(t);
    q2.appendChild(el('p', 'hy-izoh', 'Telefoningiz yöqolsa yoki boşqa kompyuterda çiqmay qolgan bölsangiz, «Barça qurilma va brauzerlardan çiqiş»ni bosing.', 'Если потеряли телефон или забыли выйти на чужом компьютере, нажмите «Выйти на всех устройствах и в браузерах».'));
    QR.appendChild(q2);
  }
  function chiqish() {
    try { localStorage.removeItem('thKab'); localStorage.removeItem('thMen'); } catch (e) {}
    if (window.thKabChiq) window.thKabChiq(); else location.reload();
    if (window.thHisobYangila) window.thHisobYangila();
    location.hash = '';
  }
  function profSaqla() { if (!prof) return; prof.xizmatlar = xiz; prof.t = Date.now(); try { localStorage.setItem('thMen', JSON.stringify(prof)); } catch (e) {} if (window.thHisobYangila) window.thHisobYangila(); }
  function qurOl() { sor('/hisob/qurilmalar').then(function (j) { if (j._kod === 200) { qur = j; qurChiz(); } }).catch(function () {}); }
  function profOl() {
    return sor('/hisob/profil').then(function (j) {
      if (j._kod !== 200 || !j.profil) return;
      prof = j.profil; xiz = j.xizmatlar || [];
      if (/[?&]h=1/.test(location.search)) { var k = xiz.filter(function (x) { return x.k === 'katalog'; })[0]; if (k && !k.yoq) { almash('katalog', true); location.hash = '#xizmatlar'; } else if (!location.hash) location.hash = '#xizmatlar'; }
      profSaqla(); boshChiz(); tezChiz(); xizChiz(); if (window.thKabChiz) window.thKabChiz();
    }).catch(function () {});
  }

  // ---- dastur kirişi (kompyuter dasturi yoki brauzer ilovasi)
  function dasturChiz(holat) {
    D.textContent = ''; if (!ILOVA) return; D.hidden = false;
    var nom = DNOM[DASTUR] || ULNOM || 'Dastur', q = el('div', 'qut hs-dk');
    if (holat === 'kir') { q.appendChild(el('h2', '', nom + '’ga kiriş', 'Вход в ' + nom)); q.appendChild(el('p', 'hy-izoh', 'Pastda hisobingizga kiring — dastur özi davom etadi.', 'Войдите в аккаунт ниже — программа продолжит сама.')); }
    else if (holat === 'jarayon') q.appendChild(el('h2', '', nom + '’ga kirilmoqda…', 'Выполняется вход в ' + nom + '…'));
    else if (holat === 'tayyor') { q.appendChild(el('h2', '', '✓ ' + nom + '’ga kirdingiz', '✓ Вы вошли в ' + nom)); q.appendChild(el('p', 'hy-izoh', 'Dasturga qayting. Bu sahifani yopişingiz mumkin.', 'Вернитесь в программу. Эту страницу можно закрыть.')); }
    else if (holat === 'bekor') { q.appendChild(el('h2', '', 'Ulaniş bekor qilindi', 'Подключение отменено')); q.appendChild(el('p', 'hy-izoh', 'Bu sahifani yopişingiz mumkin.', 'Эту страницу можно закрыть.')); }
    else { q.appendChild(el('h2', '', 'Kirib bölmadi', 'Не удалось войти')); q.appendChild(el('p', 'hy-izoh', 'Dasturda «Kiriş»ni qayta bosing.', 'Нажмите «Войти» в программе ещё раз.')); }
    D.appendChild(q);
  }
  var dasturBajarildi = false;
  function dasturDavom() {
    if (dasturBajarildi) return;
    if (QAYT) { dasturBajarildi = true; dasturChiz('jarayon'); location.replace(QAYT); return; }
    if (ULASH) { dasturBajarildi = true; ulashDavom(); return; }
    if (!DASTUR || !PORT || !HOLAT) return;
    dasturBajarildi = true;
    var nom = (P.get('nom') || '').replace(/[<>\u0000-\u001f]/g, ' ').slice(0, 60);
    // Google kabi ruxsat: hisob kompyuterdagi dasturga faqat egasi «Ruxsat beriş»ni bossa ulanadi (begona havola orqali jim ulab bölmaydi)
    D.textContent = ''; D.hidden = false;
    var rq = el('div', 'qut hs-dk'), dn = DNOM[DASTUR];
    rq.appendChild(el('h2', '', dn + ' hisobingizga ulanmoqçi', dn + ' хочет подключиться к вашему аккаунту'));
    var ki = document.createElement('p'); ki.className = 'hy-izoh'; var kim = (men && (men.email || men.ism)) || (prof && (prof.email || prof.ism)) || ''; ki.textContent = kim + (kim && nom ? ' · ' : '') + (nom || ''); rq.appendChild(ki);
    rq.appendChild(el('p', 'hy-izoh', 'Ruxsat bersangiz, ' + dn + ' şu kompyuterda ismingiz va rasmingizni körsatadi. Dastur ma’lumotlari hisobga yuborilmaydi. Istalgan payt «Qurilmalar va xavfsizlik» bölimida uzişingiz mumkin.', 'Если разрешите, ' + dn + ' покажет на этом компьютере ваше имя и фото. Данные программы в аккаунт не отправляются. Отключить можно в любой момент в разделе «Устройства и безопасность».'));
    var tq = el('div', 'hs-tug'), ha = el('button', 'tugma asosiy', 'Ruxsat beriş', 'Разрешить'), yo = el('button', 'tugma', 'Bekor qiliş', 'Отмена');
    ha.type = yo.type = 'button'; tq.appendChild(ha); tq.appendChild(yo); rq.appendChild(tq); D.appendChild(rq); ha.focus();
    yo.addEventListener('click', function () { dasturChiz('bekor'); });
    ha.addEventListener('click', function () { dasturChiz('jarayon'); dasturUla(nom); });
  }
  function ulashDavom() {
    sor('/hisob/qurilma/malumot?kod=' + encodeURIComponent(ULASH)).then(function (j) {
      if (j._kod !== 200 || !j.dastur_nom) { D.textContent = ''; var q = el('div', 'qut hs-dk'); q.appendChild(el('h2', '', 'Kod eskirgan yoki notöğri', 'Код устарел или неверен')); q.appendChild(el('p', 'hy-izoh', 'Dasturda «Kiriş»ni qayta bosing.', 'Нажмите «Войти» в программе ещё раз.')); D.appendChild(q); return; }
      ULNOM = j.dastur_nom; D.textContent = ''; D.hidden = false;
      var rq = el('div', 'qut hs-dk'), dn = j.dastur_nom;
      rq.appendChild(el('h2', '', dn + ' hisobingizga ulanmoqçi', dn + ' хочет подключиться к вашему аккаунту'));
      var ki = document.createElement('p'); ki.className = 'hy-izoh'; var kim = (men && (men.email || men.ism)) || ''; ki.textContent = kim + (kim ? ' · ' : '') + (j.nom || dn); rq.appendChild(ki);
      var kd = el('p', 'hs-kod'); kd.textContent = ULASH; rq.appendChild(el('p', 'hy-izoh', 'Dasturdagi kod şu bilan bir xil ekanini tekşiring:', 'Убедитесь, что код в программе совпадает:')); rq.appendChild(kd);
      var tq = el('div', 'hs-tug'), ha = el('button', 'tugma asosiy', 'Ruxsat beriş', 'Разрешить'), yo = el('button', 'tugma', 'Bekor qiliş', 'Отмена');
      ha.type = yo.type = 'button'; tq.appendChild(ha); tq.appendChild(yo); rq.appendChild(tq); D.appendChild(rq);
      function jav(rad) { ha.disabled = yo.disabled = true; sor('/hisob/qurilma/tasdiq', rad ? { kod: ULASH, rad: true } : { kod: ULASH }).then(function (r) { if (rad) return dasturChiz('bekor'); if (r.ok) dasturChiz('tayyor'); else dasturChiz('xato'); }).catch(function () { dasturChiz('xato'); }); }
      ha.addEventListener('click', function () { jav(false); }); yo.addEventListener('click', function () { jav(true); });
    }).catch(function () { dasturChiz('xato'); });
  }
  function dasturUla(nom) {
    sor('/hisob/dastur/belgi', { dastur: DASTUR, nom: nom || DNOM[DASTUR] }).then(function (j) {
      if (!j.belgi) { dasturChiz('xato'); return; }
      // belgi faqat şu kompyuterning özidagi dasturga boradi (127.0.0.1) — boşqa manzilga yuborib bölmaydi
      var qayt = 'http://127.0.0.1:' + PORT + '/th-hisob?belgi=' + encodeURIComponent(j.belgi) + '&holat=' + encodeURIComponent(HOLAT);
      dasturChiz('tayyor');
      var q = D.querySelector('.qut'); q.textContent = '';   // brauzer özi ötmasa — bitta tugma bilan
      q.appendChild(el('h2', '', (DNOM[DASTUR] || '') + '’ga kirilmoqda…', 'Вход в ' + (DNOM[DASTUR] || '') + '…'));
      q.appendChild(el('p', 'hy-izoh', 'Agar dastur özi kirmasa, pastdagi tugmani bosing.', 'Если программа не вошла сама, нажмите кнопку ниже.'));
      var a = el('a', 'tugma asosiy', 'Dasturga qaytiş', 'Вернуться в программу'); a.href = qayt; q.appendChild(a);
      location.replace(qayt);
    }).catch(function () { dasturChiz('xato'); });
  }

  function holatQoy(m) {
    men = m;
    if (!men) { H.hidden = true; if (K.parentNode !== H.parentNode) H.parentNode.insertBefore(K, H.nextSibling); K.hidden = false; dasturChiz('kir'); if (!ILOVA) D.hidden = true; return; }
    if (ILOVA) { H.hidden = true; K.hidden = true; var hmy = document.getElementById('kab-hamyon'); if (hmy) hmy.hidden = true; dasturDavom(); return; }
    H.hidden = false; D.hidden = true; K.hidden = false;
    document.title = (ru() ? 'Мой кабинет' : (document.documentElement.lang === 'uz-Cyrl' && window.thKir ? window.thKir('Kabinetim') : 'Kabinetim')) + ' — THE HISOBCHI';
    NB.boshqaruv.hidden = !(men.egasi || men.operator || (men.xodim && men.xodim.length));
    if (!prof || prof.id !== men.id) prof = { id: men.id, ism: men.ism || men.nom || (men.tg_user ? '@' + men.tg_user : men.email), email: men.email, rasm: men.rasm, harf: ((men.ism || men.nom || men.email || men.tg_user || 'T')[0] || 'T').toUpperCase() };
    xiz = xiz || prof.xizmatlar || null;
    boshChiz(); tezChiz(); xizChiz(); qurChiz(); bolimTanla();
    profOl().then(googleYangila); qurOl();
    var hm = document.getElementById('kab-hamyon'); if (hm && hm.parentNode !== BOL.obuna) BOL.obuna.appendChild(hm);
    if (window.thHisobYangila) window.thHisobYangila();
  }
  var oxirgiId;
  // server yoki tarmoq javob bermasa — böş sahifa emas, tuşunarli xabar (kabinet.js özi qayta urinadi)
  document.addEventListener('th-men-xato', function () {
    if (men) return; H.hidden = true; D.hidden = false; D.textContent = '';
    var q = el('div', 'qut hs-dk'); q.appendChild(el('h2', '', 'Serverga ulanib bölmadi', 'Не удалось подключиться к серверу'));
    q.appendChild(el('p', 'hy-izoh', 'Internet provayderingiz THE HISOBCHI serveriga ulanişni vaqtinça uzib turibdi. Sahifani yopmang — u bir necha soniyada özi qayta urinadi.', 'Ваш интернет-провайдер временно обрывает соединение с сервером THE HISOBCHI. Не закрывайте страницу — она сама повторит попытку через несколько секунд.'));
    var b = el('button', 'tugma asosiy', 'Qayta urinish', 'Повторить'); b.type = 'button'; b.addEventListener('click', function () { location.reload(); }); q.appendChild(b);
    D.appendChild(q);
  });
  // Google'dagi ism va rasm: kabinet oçilganda kuniga bir marta jim yangilanadi (faqat şu hisobga ulangan Google hisobi bölsa)
  function googleYangila() {
    var S = window.TH_KABINET || {}; if (!S.google || !prof || !prof.google) return;
    var k = 'thGoogleT'; try { if (Date.now() - Number(localStorage.getItem(k) || 0) < 24 * 3600 * 1000) return; localStorage.setItem(k, String(Date.now())); } catch (e) { return; }
    function bosh() {
      try {
        window.google.accounts.id.initialize({ client_id: S.google, auto_select: true, cancel_on_tap_outside: true, use_fedcm_for_prompt: true,
          callback: function (r) { sor('/hisob/google-yangila', { credential: r.credential }).then(function (j) { if (j.ok && j.profil) { prof = Object.assign(prof || {}, j.profil); profSaqla(); boshChiz(); } }).catch(function () {}); } });
        window.google.accounts.id.prompt();
      } catch (e) {}
    }
    if (window.google && window.google.accounts) bosh(); else { var sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true; sc.onload = bosh; document.head.appendChild(sc); }
  }
  document.addEventListener('th-men', function (e) { var m = e.detail || null; var id = m ? m.id : null;
    if (!m && belgi() && oxirgiId === undefined) return;   // sahifa endi oçildi, hisob tekşirilmoqda — kiriş formasi miltillamasin
    if (m && id === oxirgiId) { men = m; NB.boshqaruv.hidden = !(men.egasi || men.operator || (men.xodim && men.xodim.length)); bolimTanla(); return; } oxirgiId = id; holatQoy(m); });
  if (ILOVA && !belgi()) dasturChiz('kir');
  if (belgi()) { K.hidden = true; if (ILOVA) dasturChiz('jarayon'); else if (prof && prof.ism) { H.hidden = false; boshChiz(); bolimTanla(); } }   // kirgan foydalanuvçi uçun darhol (miltillamasin)
})();

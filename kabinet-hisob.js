/* THE HISOBCHI hisobi — kabinet (2026-12-17, Google hisobi namunasida). kabinet.js dan OLDIN ulanadi.
   Bölimlar: Asosiy (profil, tezkor xizmatlar, kiriş usullari) · Xizmatlarim (yoqiş/öçiriş; katalog anketasi şu yerda) ·
   Obuna va tölovlar (hamyon, tasdiq belgisi, kelajakdagi obunalar) · Qurilmalar (ulangan dasturlar, çiqiş) · Boşqaruv (sayt egasi va xodimlar).
   Dastur kirişi: kompyuter dasturi brauzerda kabinet.html?dastur=thijara&port=N&holat=S ni oçadi — foydalanuvçi kirgan bölsa,
   belgi darhol faqat şu kompyuterning özidagi dasturga (127.0.0.1) qaytariladi, «Ruxsat beriş» oynasisiz.
   Matnlar sayt yozuvida (yangi alifbo), sayt.js boşqa yozuvga ögiradi. Ism va poçta ögirilmaydi. */
(function () {
  'use strict';
  var ISM = function (x) { return window.thIsm ? window.thIsm(x) : String(x == null ? '' : x); };   // ism/nom ögirilmasin (2026-12-22)
  var K = document.getElementById('kabinet'); if (!K) return;
  window.thHisobQobiq = true;
  var P = new URLSearchParams(location.search);
  var DASTUR = /^(thijara|thtax|thoffice)$/.test(P.get('dastur') || '') ? P.get('dastur') : '';
  var PORT = /^\d{4,5}$/.test(P.get('port') || '') && +P.get('port') > 1023 && +P.get('port') < 65536 ? P.get('port') : '';
  var HOLAT = /^[A-Za-z0-9_-]{16,64}$/.test(P.get('holat') || '') ? P.get('holat') : '';
  var QAYT = { thijara: '/thijara/' }[P.get('qayt') || ''] || '';   // brauzer ilovasi (şu sayt ichida) — kirgandan keyin qaytadi
  var DNOM = { thijara: 'THE HISOBCHI Ijara', thtax: 'THE HISOBCHI Tax', thoffice: 'THE HISOBCHI Office' };
  // kod orqali ulaş (dastur o'zi 127.0.0.1 da kuta olmasa — masalan THOffice): kabinet.html?ulash=ABCD-EFGH
  var ULASH = /^[A-Za-z0-9]{4}-[A-Za-z0-9]{4}$/.test(P.get('ulash') || '') ? P.get('ulash').toUpperCase() : '', ULNOM = '';
  var ILOVA = !!(DASTUR || QAYT || ULASH);

  function ru() { return /^(ru|en)$/.test(document.documentElement.lang); }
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
  var BOL = {}, TAB = [['asosiy', 'Asosiy', 'Главная'], ['shaxs', 'Şaxsiy ma’lumotlar', 'Личные данные'], ['xizmatlar', 'Xizmatlarim', 'Мои сервисы'], ['qurilmalar', 'Qurilmalar va xavfsizlik', 'Устройства и безопасность'], ['foydalanuvchilar', 'Foydalanuvçilar', 'Пользователи'], ['jamoa', 'Jamoa', 'Команда'], ['raqamlar', 'WEFB ID raqamlari', 'Номера WEFB ID'], ['niknomlar', 'Niknomlar', 'Никнеймы'], ['vip', 'VIP va belgi', 'VIP и знак'], ['boshqaruv', 'Boşqaruv', 'Управление'], ['obuna', 'Hamyon va obuna', 'Кошелёк и подписки']];   // hamyon — oxirida: unga avatar ostidagi balansdan bir bosişda kiriladi (2026-12-18)
  var NB = {};
  TAB.forEach(function (t) {
    var b = el('a', 'hs-t', t[1], t[2]); b.href = '#' + t[0]; NB[t[0]] = b; NAV.appendChild(b);
    var s = el('section', 'hs-b'); s.setAttribute('data-b', t[0]); BOL[t[0]] = s; H.appendChild(s);
  });
  NB.jamoa.hidden = true; NB.raqamlar.hidden = true; NB.foydalanuvchilar.hidden = true; NB.niknomlar.hidden = true; NB.vip.hidden = true;
  // sayt egasi (kabinet-ega.js töldiradi): boş sahifada qisqa körsatkiçlar, alohida bölimda töliq statistika — oddiy foydalanuvçida ikkalasi ham yöq
  var EGQ = el('div'); EGQ.id = 'kab-ega-qisqa'; EGQ.hidden = true; BOL.asosiy.appendChild(EGQ); var EGT = el('div'); EGT.id = 'kab-ega-toliq'; BOL.foydalanuvchilar.appendChild(EGT);
  // Asosiy
  var TKF = el('div', 'hs-tkf'); TKF.hidden = true; BOL.asosiy.appendChild(TKF);   // bosh kabinetdan kelgan takliflar (VIP, tasdiq belgisi) — foydalanuvçi özi qabul qiladi
  var HBQ = el('div', 'hs-hb'); HBQ.id = 'kab-bot'; BOL.asosiy.appendChild(HBQ);   // mijozlar yozadigan bot — xizmat taklif qiladiganlarda eng tepada (2026-12-30)
  var HOL = el('div', 'hs-hol'); BOL.asosiy.appendChild(HOL);   // umumiy holat: kirgan zahoti hammasi bir qarashda (2026-12-19)
  var TEZ = el('div', 'hs-q'); BOL.asosiy.appendChild(TEZ);
  var USUL = el('div'); USUL.id = 'kab-usul'; BOL.asosiy.appendChild(USUL);
  // Şaxsiy ma'lumotlar
  var SX = el('div'); BOL.shaxs.appendChild(SX);
  // Xizmatlarim
  BOL.xizmatlar.appendChild(el('h2', 'hs-h', 'Xizmatlarim', 'Мои сервисы'));
  BOL.xizmatlar.appendChild(el('p', 'hs-iz', 'Yoqilgan xizmatlar yuqori burçakdagi menyuda ham turadi.', 'Включённые сервисы есть и в меню в правом верхнем углу.'));
  var XR = el('div', 'hs-xg'); BOL.xizmatlar.appendChild(XR);
  var KAT = el('div', 'hs-kat'); BOL.xizmatlar.appendChild(KAT);
  // Obuna va to'lovlar
  BOL.obuna.appendChild(el('h2', 'hs-h', 'Hamyon va obuna', 'Кошелёк и подписки'));
  var TRF = el('div'); BOL.obuna.appendChild(TRF);
  // Jamoa (faqat sayt egasi)
  var ERM = el('div'); BOL.jamoa.appendChild(ERM);   // to'liq ruxsat (02.01.2027)
  var JM = el('div'); BOL.jamoa.appendChild(JM);
  var NKM = el('div'); BOL.niknomlar.appendChild(NKM);   // niknomlar boşqaruvi (02.01.2027)
  var VPM = el('div'); BOL.vip.appendChild(VPM);   // VIP va tasdiq belgisi beriş (02.01.2027)
  var RM = el('div'); BOL.raqamlar.appendChild(RM);
  // Qurilmalar
  BOL.qurilmalar.appendChild(el('h2', 'hs-h', 'Qurilmalar va xavfsizlik', 'Устройства и безопасность'));
  var QR = el('div'); BOL.qurilmalar.appendChild(QR);
  // Boshqaruv
  var BQ = el('div'); BQ.id = 'kab-boshqaruv'; BOL.boshqaruv.appendChild(BQ);

  var men = null, prof = null, xiz = null, qur = null, band = false, joriy = '', shx = null, katOch = /[?&]h=1/.test(location.search);
  try { prof = JSON.parse(localStorage.getItem('thMen') || 'null'); } catch (e) {}

  function bolimTanla() {
    var b = (location.hash || '').slice(1); if (!BOL[b] || NB[b].hidden) b = 'asosiy';
    joriy = b;
    Object.keys(BOL).forEach(function (k) { BOL[k].hidden = k !== b; if (k === b) NB[k].setAttribute('aria-current', 'page'); else NB[k].removeAttribute('aria-current'); });
  }
  window.addEventListener('hashchange', function () { bolimTanla(); window.scrollTo({ top: 0 }); });

  var GAL = '<svg class="th-gal-k" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1D9BF0" d="M12 1.5l2.6 2 3.2-.4 1.2 3 3 1.2-.4 3.2 2 2.6-2 2.6.4 3.2-3 1.2-1.2 3-3.2-.4-2.6 2-2.6-2-3.2.4-1.2-3-3-1.2.4-3.2-2-2.6 2-2.6-.4-3.2 3-1.2 1.2-3 3.2.4z"/><path d="M7.5 12.3l3 3 6-6.2" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var BELGILI = { katalog: 1, kalendar: 1, vositalar: 1, thijara: 1, thoffice: 1, thtax: 1 };
  function ikon(x) { var ik = el('span', 'hsa-i hsa-i-' + x.k); if (!BELGILI[x.k]) ik.textContent = x.nom.replace(/^TH/, '').slice(0, 1); ik.setAttribute('aria-hidden', 'true'); return ik; }
  function egaVip() { return men ? !!(men.vip && !men.vip_gacha) : !!(prof && prof.vip); }   // sayt egasi (bosh kabinet bergan VIP emas)
  function vipBelgi() { var v = el('span', 'hs-vip'); v.textContent = 'VIP'; v.title = egaVip() ? (ru() ? 'Владелец сайта: все возможности включены, без ограничений' : 'Sayt egasi: barça imkoniyatlar yoqilgan, çeklovsiz') : (ru() ? 'VIP: все сервисы без ограничений' : 'VIP: barça xizmatlar çeklovsiz'); return v; }
  // bepul tarif: chegara oldindan oçiq, işlatilgani körinadi; 80% da ogohlantiradi, toʻlsa ham heç narsa öçmaydi
  function tarifEl(x) {
    var t = x.tarif || {}, w = el('div', 'hs-tf');
    if (t.vip) { w.appendChild(vipBelgi()); w.appendChild(el('span', 'hs-tf-s', 'Çeklanmagan', 'Без ограничений')); return w; }
    if (t.toliq) { w.appendChild(el('span', 'hs-tf-b', 'TÖLIQ OBUNA', 'ПОЛНАЯ ПОДПИСКА')); w.appendChild(el('span', 'hs-tf-s', 'Çeklovsiz', 'Без ограничений')); return w; }
    w.appendChild(el('span', 'hs-tf-b', 'BEPUL', 'БЕСПЛАТНО'));
    if (t.limit > 1 && t.ishlatildi != null) {
      var f = t.ishlatildi / t.limit, o = el('span', 'hs-tf-o'), i = document.createElement('i'); i.style.width = Math.min(100, Math.round(f * 100)) + '%'; o.appendChild(i); w.appendChild(o);
      var b = t.birlik || ['', ''];
      w.appendChild(el('span', 'hs-tf-s', t.ishlatildi + ' / ' + t.limit + ' ' + b[0], t.ishlatildi + ' из ' + t.limit + ' ' + (RU_KOP[b[1]] || b[1])));   // ruscha: «0 из 5 объектов» (2026-12-23: «0 / 5 объект» xato edi)
      if (f >= 1) { w.classList.add('tola'); w.appendChild(el('span', 'hs-tf-s', 'Barça joylar band. Qöşimça joy — «Hamyon va obuna» bölimida; ma’lumotlaringiz saqlanadi, heç narsa öçmaydi', 'Все места заняты. Дополнительные места — в разделе «Кошелёк и подписки»; данные сохраняются')); }
      else if (f >= .8) { w.classList.add('yaqin'); w.appendChild(el('span', 'hs-tf-s', 'Joylar tugaşiga oz qoldi', 'Места почти закончились')); }
    } else {
      if (t.limit == null && t.ishlatildi != null && t.birlik) w.appendChild(el('span', 'hs-tf-s', t.ishlatildi + ' ta ' + t.birlik[0], t.birlik[1] + ': ' + t.ishlatildi));   // çegarasiz, lekin qançasi işlatilgani körinadi
      if (t.izoh) w.appendChild(el('span', 'hs-tf-s', t.izoh[0], t.izoh[1]));
    }
    return w;
  }
  function tarifChiz() {
    TRF.textContent = ''; var p = prof || {};
    if (men && men.vip && men.vip_gacha) {   // bosh kabinet bergan VIP: çeklovsiz foydalaniş, boşqaruv emas
      var gv = el('div', 'hs-vipk'), gh = el('h3'); gh.appendChild(vipBelgi()); gh.appendChild(nel('span', '', 'VIP maqomi', 'VIP-статус')); gv.appendChild(gh);
      var mz = men.vip_gacha >= 4102444800000;
      gv.appendChild(nel('p', 'hy-izoh', mz ? 'Sizga VIP maqomi muddatsiz berilgan: barça xizmat va dasturlar çeklovsiz, tasdiq belgisi yoqilgan, obuna talab qilinmaydi.' : 'Sizga VIP maqomi ' + sana(men.vip_gacha / 1000) + ' gaça berilgan: barça xizmat va dasturlar çeklovsiz, tasdiq belgisi yoqilgan, obuna talab qilinmaydi.',
        mz ? 'Вам бессрочно предоставлен VIP-статус: все сервисы и программы без ограничений, знак подтверждения включён, подписка не нужна.' : 'Вам предоставлен VIP-статус до ' + sana(men.vip_gacha / 1000) + ': все сервисы и программы без ограничений, знак подтверждения включён, подписка не нужна.'));
      TRF.appendChild(gv); return;
    }
    if (p.vip || (men && men.vip)) {
      var v = el('div', 'hs-vipk'), h3 = el('h3'); h3.appendChild(vipBelgi()); h3.appendChild(men && men.bosh ? nel('span', '', 'Bosh kabinet', 'Главный кабинет') : el('span', '', 'Sayt egasi', 'Владелец сайта')); v.appendChild(h3);
      v.appendChild(el('p', 'hy-izoh', 'Hisobingizda barça imkoniyatlar oçiq, obuna talab qilinmaydi. Tasdiq belgisi barça sayt, kabinet va dasturlarda doim körinadi.', 'В вашем аккаунте открыты все возможности, подписка не требуется. Знак подтверждения всегда виден на всех сайтах, в кабинете и программах.'));
      var ul = el('ul'); [['Barça xizmat va dasturlar — çeklanmagan', 'Все сервисы и программы — без ограничений'], ['Tasdiq belgisi — doimiy', 'Знак подтверждения — постоянно'], ['Jamoa: xodim qöşiş va ruxsat beriş', 'Команда: добавление сотрудников и права'], ['Boşqaruv: mutaxassislar, murojaatlar, hamyonlar, jurnal', 'Управление: специалисты, обращения, кошельки, журнал']].forEach(function (a) { ul.appendChild(el('li', '', a[0], a[1])); });
      v.appendChild(ul); TRF.appendChild(v);
      var hq = el('div', 'qut'); hq.appendChild(el('h2', '', 'Hamyonlar', 'Кошельки'));
      hq.appendChild(el('p', 'hy-izoh', 'Mutaxassislar hamyoniga pul kiritiş, bonus beriş, tasdiq belgisi tölovlari va barça amallar tarixi. Sizga hamyon kerak emas — hisobingizda heç narsa pullik emas.', 'Пополнение кошельков специалистов, бонусы, оплаты знака подтверждения и история всех операций. Ваш собственный кошелёк не нужен — в вашем аккаунте ничего не платно.'));
      var ht = el('div', 'hs-tug'), ha = el('a', 'tugma asosiy', 'Hamyonlarni boşqariş', 'Управлять кошельками'); ha.href = '/boshqaruv.html#hamyonlar'; ht.appendChild(ha);
      var hj = el('a', 'tugma', 'Amallar jurnali', 'Журнал операций'); hj.href = '/boshqaruv.html#jurnal'; ht.appendChild(hj); hq.appendChild(ht); TRF.appendChild(hq);
      var hm0 = document.getElementById('kab-hamyon'); if (hm0) hm0.hidden = true;
      return;
    }
    var q = el('div', 'qut'); q.appendChild(el('h2', '', 'Bepul tarif', 'Бесплатный тариф'));
    q.appendChild(el('p', 'hy-izoh', 'Barça xizmatlardan bepul tarifda foydalanasiz. Ba’zilarining bepul tarifi ma’lum miqdorgaça — u şu yerda oldindan yozilgan va qançasi işlatilgani körinib turadi. Köproği kerak bölsa — obuna. Bepul tarif tölişiga yaqin qolganda oldindan ogohlantiramiz. Ma’lumotlaringiz heç qaçon öçmaydi.', 'Все сервисы доступны на бесплатном тарифе. У некоторых он ограничен количеством — это заранее указано здесь, и видно, сколько использовано. Нужно больше — подписка. Мы заранее предупредим, когда бесплатный тариф будет почти заполнен. Ваши данные никогда не удаляются.'));
    var g = el('div', 'hs-tarif');
    (xiz || []).forEach(function (x) { var r = el('div', 'hs-tr'); r.appendChild(ikon(x)); var m = el('div', 'hs-xm'); m.appendChild(el('b', '', x.nom, x.nom_ru)); m.appendChild(tarifEl(x)); r.appendChild(m); g.appendChild(r); });
    q.appendChild(g); TRF.appendChild(q);
  }
  // ---- Niknom (WEFB hisobi, 01.01.2027): har bir hisobda majburiy, takrorlanmaydi. Kabinetda köriladi va özgartiriladi.
  // Yozayotganda server bilan tekşiriladi (böş / band / qoidaga mos emas), band bölsa muqobil nomlar taklif qilinadi.
  var NIK = { och: false, qiymat: '', hol: null, ish: false, xabar: null, t: 0, so: 0 };
  var NIK_X = {
    bosh: ['Niknomni yozing', 'Введите никнейм'],
    'harf-bilan': ['Niknom lotin harfi bilan boşlanişi kerak', 'Никнейм должен начинаться с латинской буквы'],
    belgi: ['Faqat kiçik lotin harflari, raqamlar, nuqta va pastki çiziq (oxirida emas, ketma-ket emas)', 'Только строчные латинские буквы, цифры, точка и подчёркивание (не в конце и не подряд)'],
    uzun: ['Niknom 30 belgidan oşmasin', 'Не более 30 символов'],
    qisqa: ['Niknom kamida 5 belgi bölsin', 'Не менее 5 символов'],
    haqorat: ['Bu niknomni tanlab bölmaydi', 'Этот никнейм недоступен'],
    rasmiy: ['Bu niknom rasmiy nomlar uçun saqlangan', 'Этот никнейм зарезервирован для официальных имён'],
    zaxira: ['Bu niknom band', 'Этот никнейм занят'],
    band: ['Bu niknom band', 'Этот никнейм занят'],
    kop: ['Juda köp urinildi. Birozdan keyin qayta urinib köring.', 'Слишком много попыток. Попробуйте чуть позже.'],
    tarmoq: ['Serverga ulanib bölmadi. Qayta urinib köring.', 'Не удалось подключиться к серверу. Попробуйте ещё раз.']
  };
  if (!window.thEnQosh) (function () {   // en.js keyin yuklansa — lug'at u işga tuşişidan OLDIN qöşiladi (to'liq iboralar ham ögiriladi, yarim tarjima bölmaydi)
    var Q = [], L = null;
    function qosh(o) { Object.keys(o).forEach(function (k) { L[k] = o[k]; if (k.trim() !== k) L[k.trim()] = String(o[k]).trim(); }); }
    function yangila() { try { if (window.thEnHammasi && (document.documentElement.getAttribute('data-til') === 'en' || window.TH_EN_FAOL === true)) window.thEnHammasi(); } catch (e) {} }
    if (window.TH_EN_LUG) L = window.TH_EN_LUG;
    else try { Object.defineProperty(window, 'TH_EN_LUG', { configurable: true, enumerable: true, get: function () { return L; }, set: function (v) { L = v || {}; Q.forEach(qosh); } }); } catch (e) {}
    window.thEnQosh = function (o) { Q.push(o); if (L) { qosh(o); yangila(); } };
  })();
  window.thNikEn = {
    "Никнейм, совпадающий или схожий с названием, брендом другой организации или именем другого человека, может быть отозван.": "A username that matches or resembles another organization's name or brand or another person's name may be withdrawn.",
    "Отозвать никнейм": "Withdraw username",
    "Если пользователь занял имя другой организации или человека: никнейм отзывается и сразу бронируется, пользователь получает новый никнейм автоматически и уведомление с причиной в Telegram. Например, если кто-то занял никнейм @wefb — это бренд WEFB, вы его отзываете. Действие записывается в журнал.": "If a user has taken the name of another organization or person: the username is withdrawn and reserved at once, the user automatically gets a new username and a Telegram notice with the reason. For example, if someone has taken @wefb — that is the WEFB brand, so you withdraw it. The action is logged.",
    "Причина (увидит и пользователь)": "Reason (the user will see it too)",
    "Отозвать": "Withdraw",
    "{n} отозван и забронирован. Пользователь получил новый никнейм.": "{n} was withdrawn and reserved. The user got a new username.",
    "Этот никнейм никому не принадлежит — его можно забронировать ниже.": "Nobody has this username — you can reserve it below.",
    "Данные программ, подключённых к WEFB ID, и «Мои документы» хранятся в вашем Google Диске — в папке «THE HISOBCHI». Программы видят в Диске только созданные ими файлы и не трогают остальные.": "Data of programs connected to WEFB ID and “My documents” are stored in your Google Drive, in the “THE HISOBCHI” folder. Programs see only the files they created in Drive and do not touch your other files.",
    "Подключаете один раз — потом все программы и сервисы, подключённые к WEFB ID, не спрашивают разрешение Google снова.": "You connect once — after that no program or service connected to WEFB ID asks for Google permission again.",
    "Одна настройка: включите здесь — включится во всех программах, подключённых к WEFB ID, и в кабинете на всех компьютерах. Каждое изменение само записывается в Диск; войдёте на другом компьютере — всё придёт само, обновятся только изменённые места.": "One setting: turn it on here and it turns on in all programs connected to WEFB ID and in your account, on every computer. Every change is written to Drive automatically; sign in on another computer and everything arrives by itself — only the changed parts are updated.",
    "{n} забронирован.": "{n} reserved.",
    "Бронь с {n} снята.": "{n} is no longer reserved.",
    "Введите никнейм.": "Enter a username.",
    "Выдать кому-то": "Give to someone",
    "Выдать никнейм": "Give username",
    "Выдать полный доступ": "Grant full access",
    "Главному кабинету и себе полный доступ не выдаётся.": "Full access cannot be granted to the main account or to yourself.",
    "Готово: {n} выдан.": "Done: {n} given.",
    "Доверенный человек сможет делать в управлении всё, что можете вы: выдавать номера и никнеймы, бронировать, управлять командой и кошельком. Он не может трогать главный кабинет и выдавать полный доступ другим. Каждое действие записывается в журнал.": "A trusted person can do everything in management that you can: give numbers and usernames, reserve them, manage the team and wallet. They cannot touch the main account or grant full access to others. Every action is logged.",
    "Забронированные никнеймы": "Reserved usernames",
    "Забронированных никнеймов пока нет.": "No reserved usernames yet.",
    "Забронировать": "Reserve",
    "Загрузка…": "Loading…",
    "Заметка (для кого, цена)": "Note (for whom, price)",
    "Кому (номер WEFB ID, почта или @никнейм)": "To whom (WEFB ID number, email or @username)",
    "Не более 30 символов.": "No more than 30 characters.",
    "Не удалось сохранить. Попробуйте ещё раз.": "Could not save. Please try again.",
    "Никнейм": "Username",
    "Никнейм главного кабинета меняет только он сам.": "Only the main account can change its own username.",
    "Никнейм только из цифр должен совпадать с номером WEFB ID этого человека.": "A digits-only username must match that person's own WEFB ID number.",
    "Никнеймы": "Usernames",
    "Новый никнейм": "New username",
    "Обычный пользователь выбирает никнейм от 5 символов, официальные имена ему недоступны. Отсюда вы выдаёте любому человеку любой никнейм: даже из одной буквы, «wefb», «id». Никнейм только из цифр должен совпадать с номером WEFB ID этого человека.": "Regular users choose a username of at least 5 characters, and official names are not available to them. From here you can give anyone any username — even a single letter, “wefb” or “id”. A digits-only username must match that person's own WEFB ID number.",
    "Полный доступ": "Full access",
    "Полный доступ выдан.": "Full access granted.",
    "Полный доступ выдаёт и снимает только главный кабинет.": "Only the main account grants and removes full access.",
    "Полный доступ выдаёт только главный кабинет.": "Only the main account grants full access.",
    "Полный доступ пока никому не выдан.": "Full access has not been granted to anyone yet.",
    "Полный доступ снят.": "Full access removed.",
    "Пользователь не найден. Проверьте номер WEFB ID, почту или @никнейм.": "User not found. Check the WEFB ID number, email or @username.",
    "Проверьте подключение к интернету.": "Check your internet connection.",
    "Снять бронь": "Remove reservation",
    "Снять доступ": "Remove access",
    "Сохраните красивые никнеймы заранее (например, для продажи в будущем): их никто не займёт сам, выдаются только из управления.": "Save attractive usernames in advance (for example, to sell later): nobody can take them on their own, they are given only from management.",
    "Только строчные латинские буквы, цифры, точка и подчёркивание.": "Only lowercase Latin letters, digits, dot and underscore.",
    "Укажите, кому и какой никнейм выдать.": "Specify who gets which username.",
    "Этот никнейм занят.": "This username is taken.",
    "Главный кабинет": "Main account",
    'Введите никнейм': 'Enter a username', 'Никнейм должен начинаться с латинской буквы': 'The username must start with a Latin letter',
    'Только строчные латинские буквы, цифры, точка и подчёркивание (не в конце и не подряд)': 'Only lowercase Latin letters, digits, dots and underscores (not at the end, not twice in a row)',
    'Не более 30 символов': 'No more than 30 characters', 'Не менее 5 символов': 'At least 5 characters', 'Этот никнейм недоступен': 'This username is not allowed',
    'Этот никнейм зарезервирован для официальных имён': 'This username is reserved for official names', 'Этот никнейм занят': 'This username is taken',
    'Слишком много попыток. Попробуйте чуть позже.': 'Too many attempts. Please try again a little later.',
    'Никнейм': 'Username', 'Изменить': 'Change', 'Сохранить': 'Save', 'Отмена': 'Cancel', 'Свободен': 'Available', 'Это ваш текущий никнейм': 'This is your current username',
    'Проверяем…': 'Checking…', 'Свободные варианты:': 'Available options:', 'Никнейм сохранён': 'Username saved',
    'Ваше имя на сайте и во всех программах. По нему вам можно перевести деньги и добавить вас в команду.': 'Your name on the site and in every program. People can send you money and add you to a team with it.',
    'Старый никнейм 30 дней остаётся за вами — только вы можете вернуть его.': 'Your old username stays reserved for you for 30 days — only you can take it back.',
    'Никнейм сохранён. Старый никнейм 30 дней остаётся за вами — только вы можете вернуть его.': 'Username saved. Your old username stays reserved for you for 30 days — only you can take it back.'
  };
  // WEFB ID umumiy matnlar (02.01.2027)
  Object.assign(window.thNikEn, {
    "В вашем аккаунте открыты все возможности, подписка не требуется. Знак подтверждения всегда виден на всех сайтах, в кабинете и программах.": "All features are open in your account, no subscription needed. The confirmation badge always shows on every site, in the account and in every program.",
    "Введите один раз — все программы, подключённые к WEFB ID (договоры, акты и другое), возьмут их сами. Измените в одном месте — обновится везде.": "Enter once — every program connected to WEFB ID (contracts, acts and more) takes it automatically. Change it in one place and it updates everywhere.",
    "Эти данные вы вводите сами. Они не отправляются на сервер — хранятся на этом устройстве и в вашем Google Диске, на другие устройства приходят сами.": "You enter this data yourself. It is not sent to the server — it is kept on this device and in your Google Drive, and reaches your other devices automatically.",
    "Ваш интернет-провайдер временно обрывает соединение с сервером WEFB ID. Не закрывайте страницу — она сама повторит попытку через несколько секунд.": "Your internet provider is temporarily cutting the connection to the WEFB ID server. Keep the page open — it will retry by itself in a few seconds.",
    "Программы на компьютере и телефоне, вошедшие в ваш аккаунт. Программе передаются только имя, почта и фото — ваши клиенты и документы остаются на устройстве.": "Programs on your computer and phone that are signed in to your account. A program receives only your name, email and photo — your clients and documents stay on the device.",
    "Программы на компьютере и телефоне": "Programs on your computer and phone",
    "Сохранено. Программы получат при следующем открытии.": "Saved. Programs will pick it up next time they open.",
    "Подтверждено WEFB ID": "Confirmed by WEFB ID",
    "Эти данные вы вводите сами. Они не отправляются на сервер — хранятся только на этом устройстве и, по желанию, в вашем Google Диске. На другом устройстве нажмите «Загрузить с Диска».": "You enter this data yourself. It is not sent to the server — it is kept only on this device and, if you like, in your Google Drive. On another device press «Get from Drive»."
  });
  // VIP va tasdiq belgisi (02.01.2027)
  Object.assign(window.thNikEn, {
    "VIP и знак": "VIP and badge",
    "VIP-статус": "VIP status",
    "Вам бессрочно предоставлен VIP-статус: все сервисы и программы без ограничений, знак подтверждения включён, подписка не нужна.": "You have been given VIP status with no end date: all services and programs without limits, the confirmation badge is on, no subscription needed.",
    "VIP — без ограничений и знак": "VIP — unlimited use and the badge",
    "Только знак подтверждения": "Confirmation badge only",
    "1 мес.": "1 month",
    "3 мес.": "3 months",
    "6 мес.": "6 months",
    "12 мес.": "12 months",
    "Бессрочно": "No end date",
    "Пользователь не найден. Проверьте номер WEFB ID, почту или @никнейм.": "User not found. Check the WEFB ID number, email or @username.",
    "Главный кабинет и так везде VIP.": "The main account is already VIP everywhere.",
    "VIP и знак подтверждения выдаёт только главный кабинет.": "Only the main account gives VIP and the confirmation badge.",
    "Выберите срок.": "Choose a period.",
    "Проверьте сумму.": "Check the amount.",
    "Не удалось сохранить. Попробуйте ещё раз.": "Could not save. Please try again.",
    "Проверьте подключение к интернету.": "Check your internet connection.",
    "Снять": "Remove",
    "VIP-статус снят.": "VIP status removed.",
    "Знак подтверждения снят.": "Confirmation badge removed.",
    "VIP и знак подтверждения": "VIP and confirmation badge",
    "Человек с VIP пользуется всеми сервисами и программами без ограничений, знак подтверждения тоже включается; доступа к управлению у него нет. Можно выдать бесплатно или предложить за деньги: если платно, ничего не списывается, пока человек сам не нажмёт «Принимаю» в кабинете. Каждое действие записывается в журнал.": "A person with VIP uses all services and programs without limits, and the confirmation badge turns on too; they get no access to management. You can give it free or offer it for money: if paid, nothing is charged until the person presses Accept in their account. Every action is logged.",
    "Загрузка…": "Loading…",
    "Выдать": "Give",
    "Кому (номер WEFB ID, почта или @никнейм)": "To whom (WEFB ID number, email or @username)",
    "Что выдать": "What to give",
    "Срок": "Period",
    "Оплата": "Payment",
    "Бесплатно": "Free",
    "За деньги": "For money",
    "Сумма, сум (за весь срок)": "Amount, UZS (for the whole period)",
    "Комментарий (необязательно)": "Comment (optional)",
    "Отправить предложение": "Send offer",
    "Укажите, кому выдать.": "Enter who to give it to.",
    "Укажите сумму.": "Enter the amount.",
    "Предложение отправлено. Включится, когда человек примет его в кабинете.": "Offer sent. It turns on once the person accepts it in their account.",
    "Готово: выдано.": "Done: given.",
    "VIP и знак подтверждения выдаёт и снимает только главный кабинет. Вы видите список.": "Only the main account gives and removes VIP and the confirmation badge. You can see the list.",
    "С VIP-статусом": "With VIP status",
    "VIP пока никому не выдан.": "No one has VIP yet.",
    "Со знаком подтверждения": "With the confirmation badge",
    "Знака подтверждения пока нет ни у кого.": "No one has the confirmation badge yet.",
    "Предложения без ответа": "Offers awaiting an answer",
    "Отменить": "Cancel",
    "Предложение отменено.": "Offer cancelled.",
    "Вам предложен VIP-статус": "You have been offered VIP status",
    "Вам предложен знак подтверждения": "You have been offered the confirmation badge",
    "Принимаю": "Accept",
    "Отказываюсь": "Decline",
    "Готово: включено.": "Done: turned on.",
    "Предложение отклонено.": "Offer declined.",
    "Это предложение больше не действует.": "This offer is no longer valid."
  });
  window.thEnQosh(window.thNikEn);
  window.thEnQosh({   // faol seanslar (02.01.2027)
    'Активные сеансы': 'Active sessions', 'Все браузеры, программы и сайты, в которых выполнен вход в ваш WEFB ID. Незнакомое устройство сразу завершите — с него больше не войти. О каждом новом входе приходит сообщение в Telegram.': 'All browsers, programs and sites signed in to your WEFB ID. End any device you don’t recognize right away — it won’t be able to sign in again. Every new sign-in is reported to you in Telegram.',
    'Это устройство': 'This device', 'Другие сеансы': 'Other sessions', 'Активен сейчас': 'Active now', 'Прежний вход': 'Earlier sign-in', 'Завершить': 'End', 'Завершить все другие сеансы': 'End all other sessions',
    'На других устройствах входа нет.': 'No sign-ins on other devices.', 'Автоматическое завершение сеансов': 'End sessions automatically',
    'Если устройство, программа или сайт не используются столько времени, сеанс завершится сам:': 'If a device, program or site isn’t used for this long, its session ends automatically:',
    '1 неделя': '1 week', '1 месяц': '1 month', '3 месяца': '3 months', '6 месяцев': '6 months'
  });
  function nel(tag, cls, uz, r) { var e = el(tag, cls, uz, r); var en = r != null && window.thNikEn && window.thNikEn[r]; if (en) e.setAttribute('data-en', en); if (en && document.documentElement.getAttribute('data-til') === 'en') e.textContent = en; return e; }
  function nikTozala(s) { return String(s || '').trim().replace(/^@+/, '').toLowerCase(); }
  function nikTekshir() {
    var v = nikTozala(NIK.qiymat), so = ++NIK.so;
    if (!v) { NIK.hol = null; nikYangila(); return; }
    NIK.hol = { kut: 1 }; nikYangila();
    clearTimeout(NIK.t);
    NIK.t = setTimeout(function () {
      sor('/hisob/niknom?n=' + encodeURIComponent(v)).then(function (j) { if (so !== NIK.so) return; NIK.hol = j._kod === 200 ? j : { sabab: j._kod === 429 ? 'kop' : 'tarmoq' }; nikYangila(); })
        .catch(function () { if (so === NIK.so) { NIK.hol = { sabab: 'tarmoq' }; nikYangila(); } });
    }, 350);
  }
  var NIKEL = null;
  function nikYangila() { if (NIKEL && NIKEL.yangila) NIKEL.yangila(); }
  function nikSaqla() {
    var v = nikTozala(NIK.qiymat); if (!v || NIK.ish) return;
    NIK.ish = true; nikYangila();
    sor('/hisob/niknom', { niknom: v }).then(function (j) {
      NIK.ish = false;
      if (j.ok) { prof = Object.assign(prof || {}, j.profil || { niknom: j.niknom }); prof.niknom = j.niknom; try { localStorage.setItem('thMen', JSON.stringify(prof)); } catch (e) {} NIK.och = false; NIK.xabar = { ok: 1, eski: j.eski }; boshChiz(); try { document.dispatchEvent(new CustomEvent('th-profil', { detail: prof })); } catch (e) {} return; }
      NIK.hol = { sabab: j._kod === 429 ? 'kop' : (j.xato || 'tarmoq'), taklif: j.taklif || [] }; nikYangila();
    }).catch(function () { NIK.ish = false; NIK.hol = { sabab: 'tarmoq' }; nikYangila(); });
  }
  function nikQator(p) {
    var w = nel('div', 'hs-nik');
    if (!NIK.och) {
      var q = nel('div', 'hs-em hs-nik-q');
      var b = document.createElement('b'); b.textContent = p.niknom ? '@' + p.niknom : '@…'; b.setAttribute('data-asl', '1'); q.appendChild(b);
      var o = nel('button', 'hs-nik-oz', 'Özgartiriş', 'Изменить'); o.type = 'button';
      o.addEventListener('click', function () { NIK.och = true; NIK.qiymat = p.niknom || ''; NIK.hol = p.niknom ? { bosh: true, sizniki: true } : null; NIK.xabar = null; boshChiz(); var i = BOSH.querySelector('.hs-nik input'); if (i) { i.focus(); i.select(); } });
      q.appendChild(o); w.appendChild(q);
      q.title = ru() ? 'Ваше имя на сайте и во всех программах. По нему вам можно перевести деньги и добавить вас в команду.' : 'Saytdagi va barça dasturlardagi nomingiz. Şu nom orqali sizga pul ötkazişadi va jamoaga qöşişadi.';
      if (NIK.xabar && NIK.xabar.ok) { w.appendChild(nel('div', 'hs-nik-ok', 'Niknom saqlandi' + (NIK.xabar.eski ? '. Eski niknom 30 kun siz uçun band turadi — faqat özingiz qaytarib olasiz.' : ''), 'Никнейм сохранён' + (NIK.xabar.eski ? '. Старый никнейм 30 дней остаётся за вами — только вы можете вернуть его.' : ''))); NIK.xabar = null; }
      return w;
    }
    var f = document.createElement('form'); f.className = 'hs-nik-f'; f.noValidate = true;
    var lab = nel('label'); lab.appendChild(nel('span', '', 'Niknom', 'Никнейм')); var qb = nel('div', 'hs-nik-i'); var at = nel('span'); at.textContent = '@'; qb.appendChild(at);
    var inp = document.createElement('input'); inp.type = 'text'; inp.value = NIK.qiymat; inp.maxLength = 31; inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('autocapitalize', 'none'); inp.setAttribute('data-asl', '1');
    inp.setAttribute('aria-label', ru() ? 'Никнейм' : 'Niknom'); qb.appendChild(inp);
    lab.appendChild(qb); f.appendChild(lab);
    var hol = nel('div', 'hs-nik-h'); hol.setAttribute('aria-live', 'polite'); f.appendChild(hol);
    var tk = nel('div', 'hs-nik-t'); f.appendChild(tk);
    var qd = nel('div', 'hs-iz hs-nik-qd', 'Boşqa taşkilotning nomi, brendi yoki boşqa odamning ismiga mos yoki öxşaş niknom qaytarib olinişi mumkin.', 'Никнейм, совпадающий или схожий с названием, брендом другой организации или именем другого человека, может быть отозван.'); qd.style.marginTop = '6px'; qd.style.fontSize = '13px'; f.appendChild(qd);   // qoida (02.01.2027)
    var tg = nel('div', 'hs-nik-b'); var sq = nel('button', 'hs-nik-sq', 'Saqlaş', 'Сохранить'); sq.type = 'submit'; var bk = nel('button', 'hs-nik-bk', 'Bekor qiliş', 'Отмена'); bk.type = 'button';
    tg.appendChild(sq); tg.appendChild(bk); f.appendChild(tg);
    bk.addEventListener('click', function () { NIK.och = false; NIK.hol = null; boshChiz(); });
    inp.addEventListener('input', function () { var c = inp.selectionStart, v = inp.value.toLowerCase().replace(/^@+/, ''); if (v !== inp.value) { inp.value = v; try { inp.setSelectionRange(c, c); } catch (e) {} } NIK.qiymat = v; nikTekshir(); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Escape') bk.click(); });
    f.addEventListener('submit', function (e) { e.preventDefault(); if (NIK.hol && NIK.hol.bosh && !NIK.hol.sizniki) nikSaqla(); });
    w.appendChild(f);
    NIKEL = { yangila: function () {
      var h = NIK.hol; hol.textContent = ''; tk.textContent = ''; hol.className = 'hs-nik-h';
      var bosh = !!(h && h.bosh && !h.sizniki);
      sq.disabled = !bosh || NIK.ish; sq.setAttribute('aria-busy', NIK.ish ? 'true' : 'false');
      if (!h) return;
      if (h.kut) { hol.appendChild(nel('span', '', 'Tekşirilmoqda…', 'Проверяем…')); return; }
      if (h.sizniki) { hol.appendChild(nel('span', '', 'Bu hozirgi niknomingiz', 'Это ваш текущий никнейм')); return; }
      if (h.bosh) { hol.className = 'hs-nik-h hs-nik-yaxshi'; hol.appendChild(nel('span', '', 'Böş', 'Свободен')); return; }
      var x = NIK_X[h.sabab] || NIK_X.tarmoq; hol.className = 'hs-nik-h hs-nik-yomon'; hol.appendChild(nel('span', '', x[0], x[1]));
      if (h.taklif && h.taklif.length) {
        tk.appendChild(nel('span', '', 'Böş variantlar:', 'Свободные варианты:'));
        h.taklif.forEach(function (n) { var c = nel('button', 'hs-nik-c'); c.type = 'button'; c.textContent = '@' + n; c.setAttribute('data-asl', '1'); c.addEventListener('click', function () { inp.value = n; NIK.qiymat = n; nikTekshir(); inp.focus(); }); tk.appendChild(c); });
      }
    } };
    NIKEL.yangila();
    return w;
  }
  (function () {   // niknom uslublari (faqat kabinetda)
    var st = document.createElement('style');
    st.textContent = '.hs-nik{margin-top:4px}.hs-nik-q{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.hs-nik-q b{font-weight:600;color:inherit}'
      + '.hs-nik-oz{font:inherit;font-size:13px;background:none;border:0;padding:0;color:#8A6D2E;text-decoration:underline;text-underline-offset:3px;cursor:pointer}'
      + '.hs-nik-f{margin-top:8px;max-width:420px}.hs-nik-f label{display:block;font-size:13px;color:#55563E}'
      + '.hs-nik-i{display:flex;align-items:center;margin-top:4px;border:1px solid #CFCBB6;border-radius:8px;background:#fff;padding:0 10px}.hs-nik-i:focus-within{border-color:#8A6D2E;box-shadow:0 0 0 3px rgba(138,109,46,.15)}'
      + '.hs-nik-i span{color:#8A8770;font-size:16px}.hs-nik-i input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:inherit;font-size:16px;padding:9px 2px}'
      + '.hs-nik-h{min-height:20px;margin-top:6px;font-size:13px;color:#55563E}.hs-nik-yaxshi{color:#2E7D4F}.hs-nik-yomon{color:#B4432F}'
      + '.hs-nik-t{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:4px;font-size:13px;color:#55563E}.hs-nik-t:empty{display:none}'
      + '.hs-nik-c{font:inherit;font-size:13px;border:1px solid #CFCBB6;border-radius:999px;background:#fff;padding:3px 10px;cursor:pointer}.hs-nik-c:hover{border-color:#8A6D2E}'
      + '.hs-nik-b{display:flex;gap:8px;margin-top:10px}.hs-nik-sq,.hs-nik-bk{font:inherit;font-size:14px;border-radius:8px;padding:8px 16px;cursor:pointer;border:1px solid #8A6D2E}'
      + '.hs-nik-sq{background:#8A6D2E;color:#fff}.hs-nik-sq:disabled{opacity:.45;cursor:default}.hs-nik-bk{background:transparent;color:#8A6D2E}'
      + '.hs-nik-ok{margin-top:4px;font-size:13px;color:#2E7D4F}'
      + 'html[data-tema="tun"] .hs-nik-i,html[data-tema="tun"] .hs-nik-c{background:#23241B;border-color:#4A4A38}html[data-tema="tun"] .hs-nik-f label,html[data-tema="tun"] .hs-nik-h,html[data-tema="tun"] .hs-nik-t{color:#B3B09A}'
      + 'html[data-tema="tun"] .hs-nik-oz,html[data-tema="tun"] .hs-nik-bk{color:#D9B565}html[data-tema="tun"] .hs-nik-sq{background:#D9B565;border-color:#D9B565;color:#1B1C14}html[data-tema="tun"] .hs-nik-bk{border-color:#D9B565}'
      + 'html[data-tema="tun"] .hs-nik-yaxshi,html[data-tema="tun"] .hs-nik-ok{color:#7FC79A}html[data-tema="tun"] .hs-nik-yomon{color:#E58B78}';
    document.head.appendChild(st);
  })();
  function boshChiz() {
    BOSH.textContent = ''; var p = prof || {};
    var av = rasm(p, 72); if (p.google && !p.rasm) av.title = ru() ? 'Фото из Google появится после следующего входа через Google' : 'Google’dagi rasmingiz keyingi kirişda özi qöyiladi'; BOSH.appendChild(av);
    var t = el('div', 'hs-bt');
    var h = el('h1'), n = document.createElement('span'); h.appendChild(el('span', '', 'Xush kelibsiz, ', 'Добро пожаловать, ')); n.textContent = (p.qisqa || (p.ism || '').split(' ')[0] || '') + '!'; h.appendChild(n);   // ism yozuvga ögirilmaydi
    if (p.galochka) { var gs = document.createElement('span'); gs.innerHTML = GAL; gs.title = ru() ? 'Подтверждено WEFB ID' : 'WEFB ID tomonidan tasdiqlangan'; h.appendChild(gs.firstChild); }
    if (p.vip) h.appendChild(vipBelgi());
    t.appendChild(h);
    if (p.email) { var e = el('div', 'hs-em'); e.textContent = p.email; t.appendChild(e); }
    if (p.id) t.appendChild(nikQator(p));
    if (p.id) { var rq = p.raqam || String(p.id), rr = el('div', 'hs-em hs-raq'); rr.appendChild(el('span', '', 'WEFB ID raqamingiz: ', 'Номер вашего WEFB ID: ')); var rb = el('b'); rb.textContent = rq; rr.appendChild(rb); rr.title = ru() ? 'Этот номер нужен, чтобы вас добавили в команду' : 'Sizni jamoaga qöşişlari uçun şu raqam kerak böladi'; t.appendChild(rr); }
    var hb = el('a', 'hs-bal'); hb.href = '#obuna'; hb.hidden = true; t.appendChild(hb); balChiz(hb);
    BOSH.appendChild(t);
  }
  // Balans va bonus — avatar ostida doim körinadi, bosilsa «Hamyon va obuna» bölimi oçiladi (Bratan, 2026-12-18). Sayt egasida hamyon yöq — körinmaydi.
  var BAL = window.thHamyonBal || null;
  function somF(n) { return String(Math.round(Math.abs(n || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function balChiz(hb) {
    hb = hb || BOSH.querySelector('.hs-bal'); if (!hb) return; hb.textContent = '';
    if (!BAL || egaVip()) { hb.hidden = true; return; }
    hb.hidden = false; hb.title = ru() ? 'Открыть кошелёк' : 'Hamyonni oçiş';
    var hbi = el('span', 'hs-bal-i'); hbi.innerHTML = HK_IK.hamyon; hb.appendChild(hbi); hb.appendChild(el('b', '', somF(BAL.asosiy) + ' söm', somF(BAL.asosiy) + ' сум'));
    if (BAL.bonus) { hb.appendChild(el('span', 'hs-bal-b', '+ ' + somF(BAL.bonus) + ' bonus', '+ ' + somF(BAL.bonus) + ' бонус')); }
    hb.appendChild(el('span', 'hs-bal-o', 'Hamyon ›', 'Кошелёк ›'));
  }
  document.addEventListener('th-hamyon', function (e) { BAL = e.detail || null; balChiz(); holChiz(); });
  function tezChiz() {
    TEZ.textContent = ''; if (!xiz) return;
    var y = xiz.filter(function (x) { return x.yoq; });
    TEZ.appendChild(el('h2', 'hs-h', 'Xizmatlarim', 'Мои сервисы'));
    var g = el('div', 'hs-tg');
    y.forEach(function (x) {
      var a = el('a', 'hs-tk'); a.href = (x.k === 'katalog' || !x.havola) ? '#xizmatlar' : x.havola;
      a.appendChild(ikon(x));
      var w = el('span', 'hs-tkm'); w.appendChild(el('b', '', x.nom, x.nom_ru)); w.appendChild(el('span', '', x.izoh, x.izoh_ru)); a.appendChild(w); g.appendChild(a);
    });
    // hamyon — doim köz oldida (2026-12-18, Bratan hamyonni topa olmadi): oddiy hisobda öz hamyoni, sayt egasida — mutaxassislar hamyonlari
    var vipH = egaVip(), hy = el('a', 'hs-tk'); hy.href = vipH ? '/boshqaruv.html#hamyonlar' : '#obuna';
    var hyi = el('span', 'hsa-i hsa-i-q'); hyi.innerHTML = HK_IK.hamyon; hy.appendChild(hyi); var wh = el('span', 'hs-tkm');
    wh.appendChild(el('b', '', vipH ? 'Hamyonlar' : 'Hamyon', vipH ? 'Кошельки' : 'Кошелёк'));
    wh.appendChild(el('span', '', vipH ? 'Mutaxassislar hamyoni: pul kiritiş va bonus' : 'Balans, töldiriş va tasdiq belgisi', vipH ? 'Кошельки специалистов: пополнение и бонусы' : 'Баланс, пополнение и знак подтверждения'));
    hy.appendChild(wh); if (vipH) g.appendChild(hy);   // oddiy hisobda balans avatar ostida turadi — plitka kerak emas
    var bq = el('a', 'hs-tk hs-tk-q'); bq.href = '#xizmatlar'; bq.appendChild(el('span', 'hsa-i hsa-i-q', '+')); var w2 = el('span', 'hs-tkm'); w2.appendChild(el('b', '', 'Boşqa xizmatlar', 'Другие сервисы')); w2.appendChild(el('span', '', 'Yoqiş yoki öçiriş', 'Включить или выключить')); bq.appendChild(w2); g.appendChild(bq);
    TEZ.appendChild(g);
  }
  // Tartib (Bratan, 2026-12-30): avval butunlay bepul xizmatlar, keyin bepul boşlanib köpi pullik bölganlari, oxirida — öz xizmatini taklif qiladiganlar uçun e'lon.
  // E'lon anketasi uzun: yopiq turadi, holati qatorning özida körinadi, tugma bilan oçiladi.
  var PULLIK = { thijara: 1, thtax: 1 };
  function guruhi(x) { return x.k === 'katalog' ? 2 : PULLIK[x.k] || (x.tarif && x.tarif.limit > 1) ? 1 : 0; }
  function sarala(l) { return l ? [0, 1, 2].reduce(function (a, g) { return a.concat(l.filter(function (x) { return guruhi(x) === g; })); }, []) : l; }
  var GUR = [['Butunlay bepul', 'Полностью бесплатно', 'Çeklovsiz foydalanasiz', 'Пользуйтесь без ограничений'],
    ['Bepul boşlanadi, köpi pullik', 'Начало бесплатно, больше — платно', 'Bepul miqdor yetmasa, qöşimçasi «Hamyon va obuna» bölimida olinadi', 'Если бесплатного объёма не хватит, дополнительный — в разделе «Кошелёк и подписки»'],
    ['Mutaxassislar uçun', 'Для специалистов', 'Buxgalter, yurist yoki boşqa mutaxassis bölsangiz', 'Если вы бухгалтер, юрист или другой специалист']];
  function elonHol() {   // [matn, matn_ru, tur]
    var m = men || {}, h = m.holat;
    if (h === 'kutmoqda') return ['Tekşiruvda', 'На проверке', 'kut'];
    if (h === 'toxtatilgan') return ['Vaqtinça töxtatilgan', 'Временно приостановлено', 'yom'];
    if (h === 'rad') return ['Qabul qilinmadi: tuzatib, qayta yuboring', 'Не принято: исправьте и отправьте снова', 'yom'];
    if (h === 'tasdiq') return m.egasi ? ['Saytda körinyapti', 'Видно на сайте', 'ok'] : m.muddat && m.muddat <= Date.now() ? ['Muddati tugagan: yangilang', 'Срок истёк: обновите', 'yom'] : !m.telegram ? ['Tasdiqlangan, lekin saytda hali körinmaydi', 'Одобрено, но на сайте пока не видно', 'kut'] : ['Saytda körinyapti', 'Видно на сайте', 'ok'];
    return ['Hali yuborilmagan', 'Ещё не отправлено', 'kut'];
  }
  function elonQism(m, x) {   // e'lon qatoridagi holat
    var w = el('div', 'hs-tf'); w.appendChild(el('span', 'hs-tf-b', 'BEPUL', 'БЕСПЛАТНО'));
    if (x.yoq && men) {
      var h = elonHol(); w.appendChild(el('span', 'hs-el hs-el-' + h[2], h[0], h[1]));
      if (!men.egasi && !men.telegram && men.holat !== 'qoralama') { var a = el('a', 'hs-el-t', 'Telegramni ulaş', 'Подключить Telegram'); a.href = '#asosiy'; w.appendChild(a); }
      else if (!men.egasi) { var hb = el('a', 'hs-el-t', men.hb ? 'Mijozlar boti ulangan' : 'Mijozlar botini ulaş', men.hb ? 'Бот для клиентов подключён' : 'Подключить бот для клиентов'); hb.href = '#asosiy'; w.appendChild(hb); }
    }
    m.appendChild(w);
  }
  function xizChiz() {
    XR.textContent = ''; if (!xiz) return;
    GUR.forEach(function (g, gi) {
      var l = xiz.filter(function (x) { return guruhi(x) === gi; }); if (!l.length) return;
      var b = el('div', 'hs-xgb'); b.appendChild(el('h3', '', g[0], g[1])); b.appendChild(el('span', '', g[2], g[3])); XR.appendChild(b);
      var qt = el('div', 'hs-xr'); XR.appendChild(qt);
      l.forEach(function (x) {
        var kt = x.k === 'katalog', r = el('div', 'hs-x' + (x.yoq ? ' on' : ''));
        r.appendChild(ikon(x));
        var m = el('div', 'hs-xm'); m.appendChild(el('b', '', x.nom, x.nom_ru)); m.appendChild(el('span', '', x.izoh, x.izoh_ru));
        if (kt) elonQism(m, x); else { if (gi || (x.tarif && x.tarif.vip)) m.appendChild(tarifEl(x)); if (gi === 1 && x.tarif && !x.tarif.vip && x.tarif.limit != null && x.tarif.izoh) m.appendChild(el('span', 'hs-nx', x.tarif.izoh[0], x.tarif.izoh[1])); }
        r.appendChild(m);
        if (kt && x.yoq) {
          var yangi = !men || !men.holat || men.holat === 'qoralama', eb = el('button', 'kich', katOch ? 'Yopiş' : yangi ? 'Töldiriş' : 'Tahrirlaş', katOch ? 'Свернуть' : yangi ? 'Заполнить' : 'Изменить');
          eb.type = 'button'; eb.setAttribute('aria-expanded', String(katOch)); eb.addEventListener('click', function () { katOch = !katOch; xizChiz(); }); r.appendChild(eb);
        } else if (!kt && x.havola) { var a = el('a', 'kich', 'Oçiş', 'Открыть'); a.href = x.havola; r.appendChild(a); }
        var s = el('button', 'hs-sw'); s.type = 'button'; s.setAttribute('role', 'switch'); s.setAttribute('aria-checked', x.yoq ? 'true' : 'false'); s.setAttribute('aria-label', (ru() ? x.nom_ru : x.nom)); s.disabled = band;
        s.addEventListener('click', function () { if (kt) katOch = !x.yoq; almash(x.k, !x.yoq); }); r.appendChild(s);
        qt.appendChild(r);
        if (kt) r.appendChild(KAT);   // anketa e'lon qatori ostida
      });
    });
    var kat = xiz.filter(function (x) { return x.k === 'katalog'; })[0];
    window.thKatalogYoq = !!(kat && kat.yoq);
    KAT.hidden = !window.thKatalogYoq || !katOch;
    if (!KAT.querySelector('.kab-bepul')) {
      var bp = el('div', 'kab-bepul'); bp.appendChild(el('b', '', 'Xizmatlarni taklif qiliş va mijozlar bilan yozişiş — bepul', 'Предложение услуг и переписка с клиентами — бесплатно'));
      bp.appendChild(el('span', '', 'E’lon 30 kun körinadi, keyin uni bot orqali bir tugma bilan yana 30 kunga uzaytirişingiz mumkin. Ixtiyoriy: tasdiq belgisi — nomingiz yonida belgi va röyxatda yuqorida turiş («Hamyon va obuna» bölimida).', 'Объявление видно 30 дней, затем продлевается одной кнопкой в боте ещё на 30 дней. По желанию: знак подтверждения — значок рядом с названием и место выше в списке (раздел «Кошелёк и подписки»).'));
      KAT.appendChild(bp);
    }
    if (K.parentNode !== KAT) KAT.appendChild(K);
  }
  // kabinet.js: anketa saqlandi — yiğiladi va holati körinadi
  window.thElonSaqlandi = function () { katOch = false; xizChiz(); var q = KAT.parentNode; if (q && q.scrollIntoView) q.scrollIntoView({ block: 'center' }); };
  function almash(k, yoq) {
    band = true; xizChiz();
    sor('/hisob/xizmat', { k: k, yoq: yoq }).then(function (j) {
      band = false; if (j.xizmatlar) { xiz = sarala(j.xizmatlar); profSaqla(); }
      xizChiz(); tezChiz(); tarifChiz(); if (k === 'katalog' && window.thKabChiz) window.thKabChiz();
    }).catch(function () { band = false; xizChiz(); });
  }
  // ---- Faol seanslar (02.01.2027, Bratan: Google va Telegram'dagidek): «Shu qurilma», boşqa barça brauzer, dastur va saytlar — bittalab yopiladi,
  // «Boşqa barça seanslarni yopiş», işlatilmagan seanslarni avtomatik yopiş muddati. Vaqt — kk.oo.yyyy ss:dd.
  function snVaqt(t) { if (!t) return ''; var d = new Date(t * 1000); return sana(t) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function davlatN(k) { if (!k) return ''; try { return new Intl.DisplayNames([ru() ? (document.documentElement.getAttribute('data-til') === 'en' ? 'en' : 'ru') : 'uz'], { type: 'region' }).of(k) || k; } catch (e) { return k; } }
  var SV = { kom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
    tel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2"/></svg>',
    dastur: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>',
    sayt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 3.9 5.8 3.9 9s-1.3 6.2-3.9 9M12 3C9.4 5.8 8.1 8.8 8.1 12s1.3 6.2 3.9 9"/></svg>' };
  function seansQator(o) {   // o: { ik, nom, izoh:[uz, ru], teg:[uz, ru], joriy, yop }
    var r = el('div', 'hs-jr hs-sn' + (o.joriy ? ' hs-sn-j' : '')), ik = el('span', 'hs-sn-i'); ik.innerHTML = SV[o.ik] || SV.kom; r.appendChild(ik);
    var m = el('div', 'hs-xm'), b = document.createElement('b'); b.setAttribute('data-asl', ''); b.textContent = o.nom; m.appendChild(b);
    if (o.teg) m.appendChild(el('span', 'hs-sn-t', o.teg[0], o.teg[1]));
    var iz = el('span', 'hs-ri', o.izoh[0], o.izoh[1]), en = o.izoh[1].replace(/(^| · )вход /, '$1signed in ').replace(' · активность ', ' · last active '); iz.setAttribute('data-asl', ''); iz.setAttribute('data-en', en); if (document.documentElement.getAttribute('data-til') === 'en') iz.textContent = en; m.appendChild(iz); r.appendChild(m);
    if (o.yop) { var u = el('button', 'kich', 'Çiqariş', 'Завершить'); u.type = 'button'; u.disabled = band; u.addEventListener('click', o.yop); r.appendChild(u); }
    return r;
  }
  function seansYop(yol, tana) { band = true; qurChiz(); sor(yol, tana).then(function () { band = false; qurOl(); }).catch(function () { band = false; qurChiz(); }); }
  function qurChiz() {
    QR.textContent = '';
    var ss = (qur && qur.seanslar) || [], ql = (qur && qur.qurilmalar) || [], jr = ss.filter(function (x) { return x.joriy; })[0];
    var q1 = el('div', 'qut'); q1.appendChild(el('h2', '', 'Faol seanslar', 'Активные сеансы'));
    q1.appendChild(el('p', 'hy-izoh', 'WEFB ID hisobingizga kirgan barça brauzer, dastur va saytlar. Tanimagan qurilmani darhol yoping — u yerdan hisobingizga qayta kirib bölmaydi. Yangi kiriş bölsa, Telegram’ga xabar keladi.', 'Все браузеры, программы и сайты, в которых выполнен вход в ваш WEFB ID. Незнакомое устройство сразу завершите — с него больше не войти. О каждом новом входе приходит сообщение в Telegram.'));
    function joyM(x) { var j = [x.manzil, [x.shahar, davlatN(x.davlat)].filter(Boolean).join(', ')].filter(Boolean).join(' · '); return j; }
    function webIk(x) { return /Android|iPhone|iPad/.test(x.nom || '') ? 'tel' : 'kom'; }
    if (jr) {
      q1.appendChild(el('h3', 'hs-sn-h', 'Shu qurilma', 'Это устройство'));
      var jm = joyM(jr); q1.appendChild(seansQator({ ik: webIk(jr), nom: jr.nom || 'Brauzer', joriy: true, teg: ['Hozir faol', 'Активен сейчас'], izoh: [(jm ? jm + ' · ' : '') + 'kirgan ' + snVaqt(jr.yaratildi), (jm ? jm + ' · ' : '') + 'вход ' + snVaqt(jr.yaratildi)] }));
    }
    var bosh = [];
    ss.forEach(function (x) { if (x.joriy) return; var jm = joyM(x);
      bosh.push({ t: x.oxirgi || x.yaratildi, q: seansQator({ ik: webIk(x), nom: x.nom || 'Brauzer', teg: x.eski ? ['Avvalgi kiriş', 'Прежний вход'] : null,
        izoh: [(jm ? jm + ' · ' : '') + 'kirgan ' + snVaqt(x.yaratildi) + (x.oxirgi ? ' · oxirgi faollik ' + snVaqt(x.oxirgi) : ''), (jm ? jm + ' · ' : '') + 'вход ' + snVaqt(x.yaratildi) + (x.oxirgi ? ' · активность ' + snVaqt(x.oxirgi) : '')],
        yop: function () { if (confirm(ru() ? 'Завершить сеанс «' + (x.nom || '') + '»?' : '«' + (x.nom || '') + '» seansi yopilsinmi?')) seansYop('/hisob/seans/yop', { id: x.id }); } }) }); });
    ql.forEach(function (q) { var sayt = /^sayt:/.test(q.dastur || '');
      bosh.push({ t: q.oxirgi || q.ulandi, q: seansQator({ ik: sayt ? 'sayt' : 'dastur', nom: sayt ? q.dastur_nom : qurNom(q.nom || q.dastur_nom), teg: sayt ? null : [q.dastur_nom, q.dastur_nom],
        izoh: [(sayt ? (q.nom || '') + ' · ' : '') + 'kirgan ' + snVaqt(q.ulandi) + (q.oxirgi ? ' · oxirgi faollik ' + snVaqt(q.oxirgi) : ''), (sayt ? (q.nom || '') + ' · ' : '') + 'вход ' + snVaqt(q.ulandi) + (q.oxirgi ? ' · активность ' + snVaqt(q.oxirgi) : '')],
        yop: function () { seansYop('/hisob/qurilma/ochir', { id: q.id }); } }) }); });
    bosh.sort(function (a, b) { return (b.t || 0) - (a.t || 0); });
    q1.appendChild(el('h3', 'hs-sn-h', 'Boşqa seanslar', 'Другие сеансы'));
    if (!bosh.length) q1.appendChild(el('p', 'hs-bos', 'Boşqa qurilmalarda kiriş yöq.', 'На других устройствах входа нет.'));
    else {
      var bt = el('div', 'hs-tug'), bb = el('button', 'kich xavf', 'Boşqa barça seanslarni yopiş', 'Завершить все другие сеансы'); bb.type = 'button'; bb.disabled = band;
      bb.addEventListener('click', function () { if (confirm(ru() ? 'Завершить все сеансы, кроме этого устройства? Программы и сайты тоже выйдут из аккаунта.' : 'Shu qurilmadan boşqa barça seanslar yopilsinmi? Dasturlar va saytlar ham hisobdan çiqadi.')) seansYop('/hisob/seans/boshqalar', {}); });
      bt.appendChild(bb); q1.appendChild(bt);
      var l = el('div', 'hs-jm'); bosh.forEach(function (x) { l.appendChild(x.q); }); q1.appendChild(ixcham(l, 'sn'));
    }
    QR.appendChild(q1);
    // avtomatik yopiş muddati
    var qm = el('div', 'qut'); qm.appendChild(el('h2', '', 'Seanslarni avtomatik yopiş', 'Автоматическое завершение сеансов'));
    qm.appendChild(el('p', 'hy-izoh', 'Qurilma, dastur yoki sayt şuncha vaqt işlatilmasa, seans özi yopiladi:', 'Если устройство, программа или сайт не используются столько времени, сеанс завершится сам:'));
    var mt = el('div', 'hy-ob-oy'), MD = { 7: ['1 hafta', '1 неделя'], 30: ['1 oy', '1 месяц'], 90: ['3 oy', '3 месяца'], 180: ['6 oy', '6 месяцев'] };
    ((qur && qur.muddatlar) || [7, 30, 90, 180]).forEach(function (k) {
      var c = el('button', 'hy-ob-ch' + ((qur && qur.muddat) === k ? ' tanl' : ''), MD[k][0], MD[k][1]); c.type = 'button'; c.setAttribute('aria-pressed', String((qur && qur.muddat) === k)); c.disabled = band;
      c.addEventListener('click', function () { if (qur && qur.muddat === k) return; band = true; sor('/hisob/seans/muddat', { kun: k }).then(function (j) { band = false; if (j && j.ok) qur.muddat = j.muddat; qurChiz(); }).catch(function () { band = false; qurChiz(); }); });
      mt.appendChild(c);
    });
    qm.appendChild(mt); QR.appendChild(qm);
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
  // ---- Jamoa: sayt egasi xodim qöşadi va lavozim beradi (lavozim — ruxsatlar töplami; xohlasa alohida katakçalar bilan sozlaydi)
  var LAV = {
    operator: ['Operator', 'Оператор', ['murojaat'], 'Mijozlar murojaatlariga (sayt va Telegram) javob beradi', 'Отвечает на обращения клиентов (сайт и Telegram)'],
    moderator: ['Moderator', 'Модератор', ['karta', 'hujjat', 'belgi'], 'Mutaxassis e’lonlari va hujjatlarini tekşiradi, tasdiq belgisi beradi', 'Проверяет объявления и документы специалистов, выдаёт знак'],
    kassir: ['Kassir', 'Кассир', ['pul', 'bonus', 'jurnal'], 'Hamyonlarga pul kiritadi, bonus beradi, jurnalni köradi', 'Пополняет кошельки, начисляет бонусы, видит журнал'],
    buxgalter: ['Buxgalter', 'Бухгалтер', ['thtax'], 'THE HISOBCHI Tax dasturida korxonalar bilan işlaydi', 'Работает с компаниями в программе THE HISOBCHI Tax']
  };
  var JD = null, jxabar = null, jband = false, jyangi = { raqam: '', lav: {}, rx: {} };
  function lavAniq(rl) { var t = []; Object.keys(LAV).forEach(function (k) { if (LAV[k][2].every(function (r) { return rl.indexOf(r) >= 0; })) t.push(k); }); return t; }
  function jamoaOl() { sor('/admin/xodimlar').then(function (j) { if (j._kod === 200) { JD = j; jamoaChiz(); } }).catch(function () {}); }
  function jamoaSaqla(raqam, rl, ok) {
    if (jband) return; jband = true; jamoaChiz();
    sor('/admin/xodim', { raqam: raqam, ruxsatlar: rl }).then(function (j) {
      jband = false;
      jxabar = j.ok ? { ok: 1, uz: ok[0].replace('{n}', ISM(j.nom || raqam)), ru: ok[1].replace('{n}', ISM(j.nom || raqam)) }
        : j.xato === 'topilmadi' ? { uz: 'Bunday WEFB ID raqamli foydalanuvçi topilmadi. Avval u saytga Google yoki Telegram orqali kirib, kabinetidagi WEFB ID raqamini sizga aytsin.', ru: 'Пользователь с таким номером WEFB ID не найден. Пусть сначала войдёт на сайт через Google или Telegram и сообщит вам номер своего WEFB ID из кабинета.' }
        : j.xato === 'ruxsat-tanlanmagan' ? { uz: 'Kamida bitta lavozim yoki ruxsat tanlang.', ru: 'Выберите хотя бы одну должность или право.' }
        : { uz: 'Saqlab bölmadi. Qayta urinib köring.', ru: 'Не удалось сохранить. Попробуйте ещё раз.' };
      if (j.ok) jyangi = { raqam: '', lav: {}, rx: {} };
      jamoaOl(); jamoaChiz();
    }).catch(function () { jband = false; jxabar = { uz: 'Serverga ulanib bölmadi. Qayta urinib köring.', ru: 'Не удалось подключиться к серверу. Попробуйте ещё раз.' }; jamoaChiz(); });
  }
  function jamoaChiz() {
    JM.textContent = '';
    JM.appendChild(el('h2', 'hs-h', 'Jamoa', 'Команда'));
    JM.appendChild(nel('p', 'hs-iz', 'Xodim saytga öz Google yoki Telegram hisobi bilan kiradi. Siz uni WEFB ID raqami bilan qöşib, lavozim berasiz — u öz kabinetida faqat şu lavozimga tegişli bölimlarni köradi. Xodimning har bir amali jurnalga yoziladi.', 'Сотрудник входит на сайт через свой Google или Telegram. Вы добавляете его по номеру WEFB ID и назначаете должность — в своём кабинете он видит только разделы этой должности. Каждое действие сотрудника записывается в журнал.'));
    if (jxabar) JM.appendChild(el('div', 'hs-jx ' + (jxabar.ok ? 'ok' : 'x'), jxabar.uz, jxabar.ru));
    var q = el('div', 'qut'); q.appendChild(el('h2', '', 'Xodimlar', 'Сотрудники'));
    var l = (JD && JD.xodimlar) || [], g = el('div', 'hs-jm');
    if (!JD) g.appendChild(el('p', 'hs-bos', 'Yuklanmoqda…', 'Загрузка…'));
    else if (!l.length) g.appendChild(el('p', 'hs-bos', 'Hozirça xodim yöq. Pastda birinçisini qöşing.', 'Сотрудников пока нет. Добавьте первого ниже.'));
    l.forEach(function (x) {
      var r = el('div', 'hs-jr'), m = el('div', 'hs-xm'), b = document.createElement('b'); b.textContent = x.nom + ' · ' + x.raqam; m.appendChild(b);
      var lv = lavAniq(x.ruxsatlar || []), qt = el('div', 'hs-tf');
      lv.forEach(function (k) { qt.appendChild(el('span', 'hs-lv hs-lv-' + k, LAV[k][0], LAV[k][1])); });
      var qol = (x.ruxsatlar || []).filter(function (r) { return !lv.some(function (k) { return LAV[k][2].indexOf(r) >= 0; }); });
      qol.forEach(function (r) { var n = JD.ruxsatlar[r]; if (n) qt.appendChild(el('span', 'hs-lv', n[0], n[1])); });
      m.appendChild(qt); r.appendChild(m);
      var tz = el('button', 'kich', 'Özgartiriş', 'Изменить'); tz.type = 'button';
      tz.addEventListener('click', function () { var lv2 = {}; lavAniq(x.ruxsatlar || []).forEach(function (k) { lv2[k] = 1; }); var rx2 = {}; (x.ruxsatlar || []).forEach(function (k) { rx2[k] = 1; }); jyangi = { raqam: x.raqam, lav: lv2, rx: rx2, tahrir: 1 }; jxabar = null; jamoaChiz(); var f = JM.querySelector('.hs-jf'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
      var oc = el('button', 'kich xavf', 'Jamoadan çiqariş', 'Исключить'); oc.type = 'button'; oc.disabled = jband;
      oc.addEventListener('click', function () {
        if (!confirm(ru() ? x.nom + ' больше не будет сотрудником. Его личный аккаунт останется. Продолжить?' : x.nom + ' endi xodim bölmaydi. Uning şaxsiy hisobi saqlanadi. Davom etilsinmi?')) return;
        jband = true; sor('/admin/xodim/ochir', { raqam: x.raqam }).then(function () { jband = false; jxabar = { ok: 1, uz: ISM(x.nom) + ' jamoadan çiqarildi.', ru: ISM(x.nom) + ' исключён из команды.' }; jamoaOl(); }).catch(function () { jband = false; jamoaChiz(); });
      });
      r.appendChild(tz); r.appendChild(oc); g.appendChild(r);
    });
    q.appendChild(ixcham(g, 'jm')); JM.appendChild(q);
    // qöşiş / özgartiriş
    var f = el('div', 'hs-jf'); f.appendChild(el('h3', '', jyangi.tahrir ? 'Xodim lavozimini özgartiriş' : 'Xodim qöşiş', jyangi.tahrir ? 'Изменить должность сотрудника' : 'Добавить сотрудника'));
    var lb = el('label', 'hs-jl'), inp = document.createElement('input'); inp.type = 'text'; inp.placeholder = '1234'; inp.value = jyangi.raqam; inp.autocomplete = 'off'; inp.readOnly = !!jyangi.tahrir;
    inp.addEventListener('input', function () { jyangi.raqam = inp.value; }); lb.appendChild(el('span', '', 'WEFB ID raqami', 'номер WEFB ID')); lb.appendChild(inp); f.appendChild(lb);
    f.appendChild(el('b', '', 'Lavozim', 'Должность'));
    var rg = el('div', 'hs-rol');
    Object.keys(LAV).forEach(function (k) {
      var la = el('label'), c = document.createElement('input'); c.type = 'checkbox'; c.checked = !!jyangi.lav[k];
      c.addEventListener('change', function () { if (c.checked) { jyangi.lav[k] = 1; LAV[k][2].forEach(function (r) { jyangi.rx[r] = 1; }); } else { delete jyangi.lav[k]; LAV[k][2].forEach(function (r) { delete jyangi.rx[r]; }); } jamoaChiz(); });
      la.appendChild(c); var t = el('span'); t.appendChild(el('b', '', LAV[k][0], LAV[k][1])); t.appendChild(el('span', '', LAV[k][3], LAV[k][4])); la.appendChild(t); rg.appendChild(la);
    });
    f.appendChild(rg);
    if (JD && JD.ruxsatlar) {
      var d = el('details'); d.appendChild(el('summary', '', 'Ruxsatlarni alohida sozlaş', 'Настроить права по отдельности'));
      var rx = el('div', 'hs-rx');
      Object.keys(JD.ruxsatlar).forEach(function (k) { var la = el('label'), c = document.createElement('input'); c.type = 'checkbox'; c.checked = !!jyangi.rx[k]; c.addEventListener('change', function () { if (c.checked) jyangi.rx[k] = 1; else delete jyangi.rx[k]; }); la.appendChild(c); la.appendChild(el('span', '', JD.ruxsatlar[k][0], JD.ruxsatlar[k][1])); rx.appendChild(la); });
      d.appendChild(rx); f.appendChild(d);
    }
    var tq = el('div', 'hs-tug'), sv = el('button', 'tugma asosiy', jyangi.tahrir ? 'Saqlaş' : 'Qöşiş', jyangi.tahrir ? 'Сохранить' : 'Добавить'); sv.type = 'button'; sv.disabled = jband;
    sv.addEventListener('click', function () { jamoaSaqla(jyangi.raqam.trim(), Object.keys(jyangi.rx), jyangi.tahrir ? ['{n} — lavozimi saqlandi.', '{n} — должность сохранена.'] : ['{n} jamoaga qöşildi. U kabinetini yangilasa, yangi bölimlarni köradi.', '{n} добавлен в команду. Обновив кабинет, он увидит новые разделы.']); });
    tq.appendChild(sv);
    if (jyangi.tahrir) { var bk = el('button', 'tugma', 'Bekor qiliş', 'Отмена'); bk.type = 'button'; bk.addEventListener('click', function () { jyangi = { raqam: '', lav: {}, rx: {} }; jamoaChiz(); }); tq.appendChild(bk); }
    f.appendChild(tq); JM.appendChild(f);
    var jl = el('p', 'hy-izoh'); var ja = el('a', '', 'Xodimlar harakatlari jurnali', 'Журнал действий сотрудников'); ja.href = '/boshqaruv.html#jurnal'; jl.appendChild(ja); JM.appendChild(jl);
  }
  // ---- WEFB ID raqamlari (faqat sayt egasi): band/böş raqamlar nazorati, istalgan kabinetga raqam beriş, zaxira
  var RD = null, rx = null, rband = false, rf = { kim: '', yangi: '', eskiZ: true }, zf = { raqam: '', izoh: '' };
  function rq(n) { return String(n); }
  function raqamOl() { sor('/admin/raqamlar').then(function (j) { if (j._kod === 200) { RD = j; raqamChiz(); } }).catch(function () {}); }
  function rYubor(yol, tana, okM) {
    if (rband) return; rband = true; raqamChiz();
    sor(yol, tana).then(function (j) {
      rband = false;
      if (j.xato === 'zaxirada' && yol === '/admin/raqam/ber') {
        if (confirm(ru() ? 'Этот номер забронирован. Всё равно назначить его этому кабинету?' : 'Bu raqam bron qilingan. Baribir şu kabinetga berilsinmi?')) { tana.zaxiradan = true; return rYubor(yol, tana, okM); }
        raqamChiz(); return;
      }
      rx = j.ok ? (j.band && j.band.length ? { uz: 'Bron qilindi. Band bölgani uçun olinmadi: ' + j.band.join(', '), ru: 'Забронировано. Не взяты (уже заняты): ' + j.band.join(', ') } : { ok: 1, uz: okM[0].replace('{r}', j.raqam || '').replace('{e}', j.eski || ''), ru: okM[1].replace('{r}', j.raqam || '').replace('{e}', j.eski || '') })
        : j.xato === 'band' ? { uz: 'Bu raqam boşqa kabinetda turibdi. Avval önikini özgartiring yoki boşqa raqam tanlang.', ru: 'Этот номер уже у другого кабинета. Сначала смените его там или выберите другой.' }
        : j.xato === 'topilmadi' ? { uz: 'Bunday kabinet topilmadi. WEFB ID raqami yoki poçtasini tekşiring.', ru: 'Кабинет не найден. Проверьте номер WEFB ID или почту.' }
        : j.xato === 'raqam-notogri' ? { uz: 'Raqam notögri. Masalan: 2 yoki 100-110.', ru: 'Неверный номер. Например: 2 или 100-110.' }
        : { uz: 'Saqlab bölmadi. Qayta urinib köring.', ru: 'Не удалось сохранить. Попробуйте ещё раз.' };
      if (j.ok && yol === '/admin/raqam/ber') { rf = { kim: '', yangi: '', eskiZ: true }; if (window.thHisobYangila) window.thHisobYangila(); }
      if (j.ok && yol === '/admin/raqam/zaxira' && !tana.ochir) zf = { raqam: '', izoh: '' };
      raqamOl(); raqamChiz();
    }).catch(function () { rband = false; rx = { uz: 'Serverga ulanib bölmadi. Qayta urinib köring.', ru: 'Не удалось подключиться к серверу. Попробуйте ещё раз.' }; raqamChiz(); });
  }
  // ---- To'liq ruxsat (02.01.2027, Bratan): bosh kabinet ishonçli odamga barça boşqaruv imkoniyatlarini beradi.
  // Beriş va qaytarib oliş — faqat bosh kabinetda; ruxsatli odam bosh kabinetga tegolmaydi, har bir amali jurnalga yoziladi.
  var ERD = null, erx = null, erband = false, erKim = '';
  function erOl() { sor('/admin/egaruxsat').then(function (j) { if (j._kod === 200) { ERD = j; erChiz(); } }).catch(function () {}); }
  function erYubor(tana, okM) {
    if (erband) return; erband = true; erChiz();
    sor('/admin/egaruxsat', tana).then(function (j) {
      erband = false;
      erx = j.ok ? { ok: 1, uz: okM[0], ru: okM[1] } : j.xato === 'topilmadi' ? { uz: 'Bunday foydalanuvçi topilmadi. WEFB ID raqami, poçta yoki @niknomni tekşiring.', ru: 'Пользователь не найден. Проверьте номер WEFB ID, почту или @никнейм.' }
        : j.xato === 'bosh-ega' ? { uz: 'Bosh kabinetga va özingizga to\'liq ruxsat berilmaydi.', ru: 'Главному кабинету и себе полный доступ не выдаётся.' }
        : j.xato === 'faqat-bosh' ? { uz: 'To\'liq ruxsatni faqat bosh kabinet beradi.', ru: 'Полный доступ выдаёт только главный кабинет.' }
        : { uz: 'Saqlab bölmadi. Qayta urinib köring.', ru: 'Не удалось сохранить. Попробуйте ещё раз.' };
      if (j.ok) erKim = ''; erOl(); erChiz();
    }).catch(function () { erband = false; erx = { uz: 'Internet aloqasini tekşiring.', ru: 'Проверьте подключение к интернету.' }; erChiz(); });
  }
  function erChiz() {
    ERM.textContent = ''; if (!ERD) return;
    var q = el('div', 'qut hs-er');
    q.appendChild(nel('h2', '', 'To\'liq ruxsat', 'Полный доступ'));
    q.appendChild(nel('p', 'hy-izoh', ERD.bosh ? 'Ishonçli odamga bersangiz, u boşqaruvda siz qila oladigan hamma işni qiladi: raqam va niknom beriş, zaxira, jamoa, hamyon. Faqat bosh kabinetga tegolmaydi va boşqaga to\'liq ruxsat berolmaydi. Har bir amali jurnalga yoziladi.' : 'To\'liq ruxsatni faqat bosh kabinet beradi va qaytarib oladi.', ERD.bosh ? 'Доверенный человек сможет делать в управлении всё, что можете вы: выдавать номера и никнеймы, бронировать, управлять командой и кошельком. Он не может трогать главный кабинет и выдавать полный доступ другим. Каждое действие записывается в журнал.' : 'Полный доступ выдаёт и снимает только главный кабинет.'));
    if (erx) q.appendChild(el('div', 'hs-jx ' + (erx.ok ? 'ok' : 'x'), erx.uz, erx.ru));
    var l = el('div', 'hs-jm');
    if (!ERD.odamlar.length) l.appendChild(nel('p', 'hs-bos', 'Hozirça heç kimga to\'liq ruxsat berilmagan.', 'Полный доступ пока никому не выдан.'));
    ERD.odamlar.forEach(function (x) {
      var r = el('div', 'hs-jr'), m = el('div', 'hs-xm'), b = document.createElement('b'); b.setAttribute('data-asl', ''); b.textContent = (x.nom || '—') + (x.niknom ? ' · @' + x.niknom : ''); m.appendChild(b);
      var iz = el('span', 'hs-ri'); iz.setAttribute('data-asl', ''); iz.textContent = 'WEFB ID ' + x.raqam + (x.email ? ' · ' + x.email : ''); m.appendChild(iz); r.appendChild(m);
      if (ERD.bosh) { var ob = nel('button', 'kich', 'Ruxsatni oliş', 'Снять доступ'); ob.type = 'button'; ob.disabled = erband;
        ob.addEventListener('click', function () { if (!confirm(ru() ? 'Снять полный доступ у ' + (x.nom || x.raqam) + '?' : (x.nom || x.raqam) + ' to\'liq ruxsatdan mahrum qilinsinmi?')) return; erYubor({ kim: x.raqam, amal: 'ol' }, ['To\'liq ruxsat olindi.', 'Полный доступ снят.']); });
        r.appendChild(ob); }
      l.appendChild(r);
    });
    q.appendChild(ixcham(l, 'er'));
    if (ERD.bosh) {
      var f = el('div', 'hs-rg'); f.appendChild(maydon('Kimga (WEFB ID raqami, poçta yoki @niknom)', 'Кому (номер WEFB ID, почта или @никнейм)', '2, ism@gmail.com, @niknom', erKim, function (v) { erKim = v; })); q.appendChild(f);
      var t = el('div', 'hs-tug'), sb = nel('button', 'tugma asosiy', 'To\'liq ruxsat beriş', 'Выдать полный доступ'); sb.type = 'button'; sb.disabled = erband;
      sb.addEventListener('click', function () { var k = erKim.trim(); if (!k) return; if (!confirm(ru() ? 'Выдать полный доступ к управлению: ' + k + '?' : k + ' — boşqaruvga to\'liq ruxsat berilsinmi?')) return; erYubor({ kim: k, amal: 'ber' }, ['To\'liq ruxsat berildi.', 'Полный доступ выдан.']); });
      t.appendChild(sb); q.appendChild(t);
    }
    ERM.appendChild(q);
  }
  // ---- Niknomlar (02.01.2027, Bratan): boşqaruvdan istalgan odamga istalgan niknom (1 ta harf, «wefb», «id» ham), çiroyli niknomlarni zaxiraga oliş
  var NKD = null, nkx = null, nkband = false, nf = { kim: '', nik: '' }, nz = { nik: '', izoh: '' }, nt = { nik: '', izoh: '' };
  function nkOl() { sor('/hisob/niknom/admin').then(function (j) { if (j._kod === 200) { NKD = j; nkChiz(); } }).catch(function () {}); }
  function nkXato(j) {
    var X = { topilmadi: ['Bunday foydalanuvçi topilmadi. WEFB ID raqami, poçta yoki @niknomni tekşiring.', 'Пользователь не найден. Проверьте номер WEFB ID, почту или @никнейм.'], 'bosh-ega': ['Bosh kabinetning niknomini faqat uning özi özgartiradi.', 'Никнейм главного кабинета меняет только он сам.'],
      band: ['Bu niknom band.', 'Этот никнейм занят.'], belgi: ['Faqat kiçik lotin harflari, raqamlar, nuqta va pastki çiziq.', 'Только строчные латинские буквы, цифры, точка и подчёркивание.'], uzun: ['Niknom 30 belgidan oşmasin.', 'Не более 30 символов.'],
      'raqam-nik': ['Faqat raqamdan iborat niknom öşa odamning öz WEFB ID raqamiga teng bölishi kerak.', 'Никнейм только из цифр должен совпадать с номером WEFB ID этого человека.'], bosh: ['Niknomni yozing.', 'Введите никнейм.'], 'egasi-yoq': ['Bu niknom heç kimda yöq — uni pastda zaxiraga olişingiz mumkin.', 'Этот никнейм никому не принадлежит — его можно забронировать ниже.'] };
    var x = X[j.xato] || ['Saqlab bölmadi. Qayta urinib köring.', 'Не удалось сохранить. Попробуйте ещё раз.']; return { uz: x[0], ru: x[1] };
  }
  function nkYubor(tana, okM) {
    if (nkband) return; nkband = true; nkChiz();
    sor('/hisob/niknom/admin', tana).then(function (j) {
      nkband = false; var nn = '@' + (j.niknom || tana.niknom); nkx = j.ok ? { ok: 1, uz: okM[0].replace('{n}', nn), ru: okM[1].replace('{n}', nn), en: String((window.thNikEn || {})[okM[1]] || okM[1]).replace('{n}', nn) } : nkXato(j);
      if (j.ok) { if (tana.amal === 'ber') nf = { kim: '', nik: '' }; if (tana.amal === 'zaxira') nz = { nik: '', izoh: '' }; if (tana.amal === 'tortib') nt = { nik: '', izoh: '' }; }
      nkOl(); nkChiz();
    }).catch(function () { nkband = false; nkx = { uz: 'Internet aloqasini tekşiring.', ru: 'Проверьте подключение к интернету.' }; nkChiz(); });
  }
  function nkChiz() {
    NKM.textContent = '';
    NKM.appendChild(nel('h2', 'hs-h', 'Niknomlar', 'Никнеймы'));
    NKM.appendChild(nel('p', 'hs-iz', 'Oddiy foydalanuvçi kamida 5 belgili niknom oladi, rasmiy nomlar unga berilmaydi. Bu yerdan esa istalgan odamga istalgan niknom berasiz: 1 ta harf, «\u2068wefb\u2069», «\u2068id\u2069» ham. Faqat raqamdan iborat niknom öşa odamning öz WEFB ID raqamiga teng bölishi kerak.', 'Обычный пользователь выбирает никнейм от 5 символов, официальные имена ему недоступны. Отсюда вы выдаёте любому человеку любой никнейм: даже из одной буквы, «wefb», «id». Никнейм только из цифр должен совпадать с номером WEFB ID этого человека.'));
    if (nkx) { var nxe = el('div', 'hs-jx ' + (nkx.ok ? 'ok' : 'x'), nkx.uz, nkx.ru); if (nkx.en) { nxe.setAttribute('data-en', nkx.en); if (document.documentElement.getAttribute('data-til') === 'en') nxe.textContent = nkx.en; } NKM.appendChild(nxe); }
    if (!NKD) { NKM.appendChild(nel('p', 'hs-bos', 'Yuklanmoqda…', 'Загрузка…')); return; }
    // beriş
    var f = el('div', 'hs-jf hs-rf'); f.appendChild(nel('h3', '', 'Niknom beriş', 'Выдать никнейм'));
    var g = el('div', 'hs-rg');
    g.appendChild(maydon('Kimga (WEFB ID raqami, poçta yoki @niknom)', 'Кому (номер WEFB ID, почта или @никнейм)', '2, ism@gmail.com, @niknom', nf.kim, function (v) { nf.kim = v; }));
    g.appendChild(maydon('Yangi niknom', 'Новый никнейм', 'wefb', nf.nik, function (v) { nf.nik = v; }));
    f.appendChild(g);
    var t = el('div', 'hs-tug'), sb = nel('button', 'tugma asosiy', 'Niknomni beriş', 'Выдать никнейм'); sb.type = 'button'; sb.disabled = nkband;
    sb.addEventListener('click', function () { var k = nf.kim.trim(), n = nf.nik.trim().replace(/^@+/, ''); if (!k || !n) { nkx = { uz: 'Kimga berilişini va niknomni yozing.', ru: 'Укажите, кому и какой никнейм выдать.' }; nkChiz(); return; } nkYubor({ amal: 'ber', kim: k, niknom: n }, ['Tayyor: {n} berildi.', 'Готово: {n} выдан.']); });
    t.appendChild(sb); f.appendChild(t); NKM.appendChild(f);
    // qaytarib oliş (02.01.2027): nom boşqa tashkilot yoki odamning brendi/ismi bölsa — foydalanuvçidan olinib, zaxiraga tuşadi
    var tq = el('div', 'qut'); tq.appendChild(nel('h2', '', 'Niknomni qaytarib oliş', 'Отозвать никнейм'));
    tq.appendChild(nel('p', 'hy-izoh', 'Foydalanuvçi boşqa tashkilot yoki odamning nomini olib qöygan bölsa: nom undan olinadi va darhol zaxiraga tuşadi, unga avtomatik yangi niknom beriladi va Telegram orqali sababi bilan xabar boradi. Masalan, kimdir \u2068@wefb\u2069 niknomini olgan bölsa — bu \u2068WEFB\u2069 brendi, uni qaytarib olasiz. Amal jurnalga yoziladi.', 'Если пользователь занял имя другой организации или человека: никнейм отзывается и сразу бронируется, пользователь получает новый никнейм автоматически и уведомление с причиной в Telegram. Например, если кто-то занял никнейм @wefb — это бренд WEFB, вы его отзываете. Действие записывается в журнал.'));
    var gt = el('div', 'hs-rg');
    gt.appendChild(maydon('Niknom', 'Никнейм', '@wefb', nt.nik, function (v) { nt.nik = v; }));
    gt.appendChild(maydon('Sabab (foydalanuvçiga ham boradi)', 'Причина (увидит и пользователь)', 'WEFB brendi', nt.izoh, function (v) { nt.izoh = v; }));
    tq.appendChild(gt);
    var tt = el('div', 'hs-tug'), tb = nel('button', 'tugma', 'Qaytarib oliş', 'Отозвать'); tb.type = 'button'; tb.disabled = nkband;
    tb.addEventListener('click', function () { var n = nt.nik.trim().replace(/^@+/, ''); if (!n) return; if (!confirm(ru() ? 'Отозвать @' + n + ' у пользователя и забронировать?' : '@' + n + ' foydalanuvçidan qaytarib olinib, zaxiraga olinsinmi?')) return; nkYubor({ amal: 'tortib', niknom: n, izoh: nt.izoh.trim() }, ['{n} qaytarib olindi va zaxiraga tuşdi. Foydalanuvçiga yangi niknom berildi.', '{n} отозван и забронирован. Пользователь получил новый никнейм.']); });
    tt.appendChild(tb); tq.appendChild(tt); NKM.appendChild(tq);
    // zaxira
    var z = el('div', 'qut'); z.appendChild(nel('h2', '', 'Zaxiradagi niknomlar', 'Забронированные никнеймы'));
    z.appendChild(nel('p', 'hy-izoh', 'Çiroyli niknomlarni oldindan saqlab qöying (masalan, keyinçalik sotiş uçun): ularni heç kim özi ololmaydi, faqat boşqaruvdan beriladi.', 'Сохраните красивые никнеймы заранее (например, для продажи в будущем): их никто не займёт сам, выдаются только из управления.'));
    var g2 = el('div', 'hs-rg');
    g2.appendChild(maydon('Niknom', 'Никнейм', 'bank', nz.nik, function (v) { nz.nik = v; }));
    g2.appendChild(maydon('Izoh (kim uçun, narxi)', 'Заметка (для кого, цена)', '', nz.izoh, function (v) { nz.izoh = v; }));
    z.appendChild(g2);
    var t2 = el('div', 'hs-tug'), zb = nel('button', 'tugma', 'Zaxiraga oliş', 'Забронировать'); zb.type = 'button'; zb.disabled = nkband;
    zb.addEventListener('click', function () { var n = nz.nik.trim().replace(/^@+/, ''); if (!n) return; nkYubor({ amal: 'zaxira', niknom: n, izoh: nz.izoh.trim() }, ['{n} zaxiraga olindi.', '{n} забронирован.']); });
    t2.appendChild(zb); z.appendChild(t2);
    var zl = el('div', 'hs-jm');
    if (!NKD.zaxira.length) zl.appendChild(nel('p', 'hs-bos', 'Hozirça zaxirada niknom yöq.', 'Забронированных никнеймов пока нет.'));
    NKD.zaxira.slice().sort(function (a, b) { return String(a.niknom).localeCompare(String(b.niknom)); }).forEach(function (x) {
      var r = el('div', 'hs-jr'), m = el('div', 'hs-xm'), b = document.createElement('b'); b.setAttribute('data-asl', ''); b.textContent = '@' + x.niknom; m.appendChild(b);
      if (x.izoh) { var iz = el('span', 'hs-ri'); iz.setAttribute('data-asl', ''); iz.textContent = x.izoh; m.appendChild(iz); } r.appendChild(m);
      var be = nel('button', 'kich', 'Kimgadir beriş', 'Выдать кому-то'); be.type = 'button'; be.addEventListener('click', function () { nf.nik = x.niknom; nkChiz(); var i = NKM.querySelector('.hs-rf input'); if (i) i.focus(); }); r.appendChild(be);
      var oc = nel('button', 'kich', 'Zaxiradan çiqariş', 'Снять бронь'); oc.type = 'button'; oc.disabled = nkband;
      oc.addEventListener('click', function () { if (!confirm(ru() ? 'Снять бронь с @' + x.niknom + '?' : '@' + x.niknom + ' zaxiradan çiqarilsinmi?')) return; nkYubor({ amal: 'ol', niknom: x.niknom }, ['{n} zaxiradan çiqarildi.', 'Бронь с {n} снята.']); });
      r.appendChild(oc); zl.appendChild(r);
    });
    z.appendChild(ixcham(zl, 'nz')); NKM.appendChild(z);
  }
  // Uzun röyxat ixcham (Bratan, 02.01.2027): 8 tadan köp bölsa — balandligi çeklangan quti, içida sichqonça bilan aylantiriladi, ustida qidiruv.
  // Qidiruv matni röyxat qayta çizilganda ham saqlanadi (kalit böyiça). Hamma uzun röyxatlar şu bitta funksiya orqali.
  var IXQ = {};
  function tilM(uz, r, en) { var t = document.documentElement.getAttribute('data-til'); if (t === 'en') return en; if (ru()) return r; return document.documentElement.lang === 'uz-Cyrl' && window.thKir ? window.thKir(uz) : uz; }
  function ixcham(l, kalit, esik) {
    var qat = [].filter.call(l.children, function (c) { return c.classList.contains('hs-jr'); }), n = qat.length; if (n <= (esik || 8)) return l;
    var w = el('div', 'hs-ixw'), t = el('div', 'hs-ixt'), i = document.createElement('input'), sn = el('span', 'hs-ixs');
    i.type = 'search'; i.className = 'hs-ixq'; i.autocomplete = 'off'; i.placeholder = tilM('Röyxatdan qidiriş', 'Поиск по списку', 'Search the list'); i.setAttribute('aria-label', i.placeholder); i.value = IXQ[kalit] || '';
    function suz() { var q = i.value.trim().toLowerCase(), k = 0; IXQ[kalit] = i.value; qat.forEach(function (r) { var ok = !q || r.textContent.toLowerCase().indexOf(q) >= 0; r.hidden = !ok; if (ok) k++; }); sn.textContent = k === n ? tilM('Jami: ', 'Всего: ', 'Total: ') + n : tilM('Topildi: ', 'Найдено: ', 'Found: ') + k + ' / ' + n; }
    i.addEventListener('input', suz); t.appendChild(i); t.appendChild(sn); w.appendChild(t); l.classList.add('hs-ix'); w.appendChild(l); suz(); return w;
  }
  function maydon(nom, nomR, ph, qiy, oz) {
    var lb = el('label', 'hs-jl'), i = document.createElement('input'); i.type = 'text'; i.placeholder = ph; i.value = qiy; i.autocomplete = 'off';
    i.addEventListener('input', function () { oz(i.value); }); lb.appendChild(nel('span', '', nom, nomR)); lb.appendChild(i); return lb;
  }
  // ---- VIP va tasdiq belgisi (02.01.2027, Bratan): bosh kabinet istalgan odamga bepul yoki pul evaziga beradi.
  // Pul evaziga — foydalanuvçiga taklif boradi, u özi «Qabul qilaman» bosmaguniça heç narsa yechilmaydi.
  var VPD = null, vpx = null, vpband = false, vf = { kim: '', tur: 'vip', oy: 0, pul: 0, narx: '', izoh: '' };
  var VP_OY = [[1, '1 oy', '1 мес.'], [3, '3 oy', '3 мес.'], [6, '6 oy', '6 мес.'], [12, '12 oy', '12 мес.'], [0, 'Muddatsiz', 'Бессрочно']];
  var VP_TUR = { vip: ['VIP — çeklovsiz va tasdiq belgisi', 'VIP — без ограничений и знак'], galochka: ['Faqat tasdiq belgisi', 'Только знак подтверждения'] };
  function vpOl() { sor('/admin/vip').then(function (j) { if (j._kod === 200) { VPD = j; vpChiz(); } }).catch(function () {}); }
  function vpYubor(tana, okM) {
    if (vpband) return; vpband = true; vpChiz();
    sor('/admin/vip', tana).then(function (j) {
      vpband = false;
      var X = { topilmadi: ['Bunday foydalanuvçi topilmadi. WEFB ID raqami, poçta yoki @niknomni tekşiring.', 'Пользователь не найден. Проверьте номер WEFB ID, почту или @никнейм.'], 'bosh-ega': ['Bosh kabinet özi hamma joyda VIP.', 'Главный кабинет и так везде VIP.'],
        'faqat-bosh': ['VIP va tasdiq belgisini faqat bosh kabinet beradi.', 'VIP и знак подтверждения выдаёт только главный кабинет.'], muddat: ['Muddatni tanlang.', 'Выберите срок.'], narx: ['Summani tekşiring.', 'Проверьте сумму.'] };
      var x = X[j.xato] || ['Saqlab bölmadi. Qayta urinib köring.', 'Не удалось сохранить. Попробуйте ещё раз.'];
      vpx = j.ok ? { ok: 1, uz: okM[0], ru: okM[1] } : { uz: x[0], ru: x[1] };
      if (j.ok && tana.amal === 'ber') vf = { kim: '', tur: vf.tur, oy: vf.oy, pul: 0, narx: '', izoh: '' };
      vpOl(); vpChiz();
    }).catch(function () { vpband = false; vpx = { uz: 'Internet aloqasini tekşiring.', ru: 'Проверьте подключение к интернету.' }; vpChiz(); });
  }
  function vpL(uz, r) { var p = nel('p', '', uz, r); p.style.cssText = 'margin:14px 0 6px;font-size:13px;font-weight:600'; return p; }
  function vpTanlov(joy, royxat, qiy, oz) {   // bir nechta variantdan bittasi (tugmalar)
    var w = el('div', 'hy-ob-oy'); w.setAttribute('role', 'radiogroup');
    royxat.forEach(function (o) { var b = nel('button', 'hy-ob-ch' + (qiy === o[0] ? ' tanl' : ''), o[1], o[2]); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(qiy === o[0])); b.addEventListener('click', function () { oz(o[0]); vpChiz(); }); w.appendChild(b); });
    joy.appendChild(w);
  }
  function vpMuddat(x) { return x.muddatsiz ? (ru() ? 'бессрочно' : 'muddatsiz') : (ru() ? 'до ' : '') + sana(x.gacha / 1000) + (ru() ? '' : ' gaça'); }
  function vpQator(l, x, tur) {
    var r = el('div', 'hs-jr'), m = el('div', 'hs-xm'), b = document.createElement('b'); b.setAttribute('data-asl', ''); b.textContent = (x.nom || '—') + (x.niknom ? ' · @' + x.niknom : ''); m.appendChild(b);
    var iz = el('span', 'hs-ri'); iz.setAttribute('data-asl', ''); iz.textContent = 'WEFB ID ' + x.raqam + (x.email ? ' · ' + x.email : '') + ' · ' + vpMuddat(x) + (x.izoh ? ' · ' + x.izoh : ''); m.appendChild(iz); r.appendChild(m);
    if (VPD.bosh) { var ob = nel('button', 'kich', 'Olib tashlaş', 'Снять'); ob.type = 'button'; ob.disabled = vpband;
      ob.addEventListener('click', function () { var sb = prompt(ru() ? 'Причина (увидит пользователь), можно пусто:' : 'Sabab (foydalanuvçiga boradi), bo‘sh qoldirsa ham bo‘ladi:', ''); if (sb === null) return; vpYubor({ amal: 'ol', tur: tur, kim: x.raqam, izoh: sb }, tur === 'vip' ? ['VIP maqomi olib tashlandi.', 'VIP-статус снят.'] : ['Tasdiq belgisi olib tashlandi.', 'Знак подтверждения снят.']); });
      r.appendChild(ob); }
    l.appendChild(r);
  }
  function vpChiz() {
    VPM.textContent = '';
    VPM.appendChild(nel('h2', 'hs-h', 'VIP va tasdiq belgisi', 'VIP и знак подтверждения'));
    VPM.appendChild(nel('p', 'hs-iz', 'VIP berilgan odam barça xizmat va dasturlardan çeklovsiz foydalanadi, tasdiq belgisi ham yonadi; boşqaruvga esa kirmaydi. Bepul berişingiz yoki pul evaziga taklif qilişingiz mumkin: pullik bölsa, odam kabinetida «Qabul qilaman» bosmaguniça heç narsa yechilmaydi. Har bir amal jurnalga yoziladi.', 'Человек с VIP пользуется всеми сервисами и программами без ограничений, знак подтверждения тоже включается; доступа к управлению у него нет. Можно выдать бесплатно или предложить за деньги: если платно, ничего не списывается, пока человек сам не нажмёт «Принимаю» в кабинете. Каждое действие записывается в журнал.'));
    if (vpx) VPM.appendChild(el('div', 'hs-jx ' + (vpx.ok ? 'ok' : 'x'), vpx.uz, vpx.ru));
    if (!VPD) { VPM.appendChild(nel('p', 'hs-bos', 'Yuklanmoqda…', 'Загрузка…')); return; }
    if (VPD.bosh) {
      var f = el('div', 'hs-jf hs-rf'); f.appendChild(nel('h3', '', 'Beriş', 'Выдать'));
      var g = el('div', 'hs-rg'); g.appendChild(maydon('Kimga (WEFB ID raqami, poçta yoki @niknom)', 'Кому (номер WEFB ID, почта или @никнейм)', '2, ism@gmail.com, @niknom', vf.kim, function (v) { vf.kim = v; })); f.appendChild(g);
      f.appendChild(vpL('Nima beriladi', 'Что выдать')); vpTanlov(f, [['vip', VP_TUR.vip[0], VP_TUR.vip[1]], ['galochka', VP_TUR.galochka[0], VP_TUR.galochka[1]]], vf.tur, function (v) { vf.tur = v; });
      f.appendChild(vpL('Muddat', 'Срок')); vpTanlov(f, VP_OY, vf.oy, function (v) { vf.oy = v; });
      f.appendChild(vpL('Tölov', 'Оплата')); vpTanlov(f, [[0, 'Bepul', 'Бесплатно'], [1, 'Pul evaziga', 'За деньги']], vf.pul, function (v) { vf.pul = v; });
      var g2 = el('div', 'hs-rg'); g2.style.marginTop = '14px';
      if (vf.pul) g2.appendChild(maydon('Summa, söm (hamma muddat uçun)', 'Сумма, сум (за весь срок)', '100000', vf.narx, function (v) { vf.narx = v.replace(/[^\d]/g, ''); }));
      g2.appendChild(maydon('Izoh (ixtiyoriy)', 'Комментарий (необязательно)', 'Hamkorlik uçun', vf.izoh, function (v) { vf.izoh = v; })); f.appendChild(g2);
      var t = el('div', 'hs-tug'), sb = nel('button', 'tugma asosiy', vf.pul ? 'Taklif yuboriş' : 'Beriş', vf.pul ? 'Отправить предложение' : 'Выдать'); sb.type = 'button'; sb.disabled = vpband;
      sb.addEventListener('click', function () {
        var k = vf.kim.trim(), n = Number(String(vf.narx).replace(/\s/g, '')) || 0;
        if (!k) { vpx = { uz: 'Kimga berilişini yozing.', ru: 'Укажите, кому выдать.' }; vpChiz(); return; }
        if (vf.pul && !n) { vpx = { uz: 'Summani yozing.', ru: 'Укажите сумму.' }; vpChiz(); return; }
        var oyM = VP_OY.filter(function (o) { return o[0] === vf.oy; })[0], tm = VP_TUR[vf.tur];
        var sv = ru() ? k + ': ' + tm[1] + ', ' + oyM[2] + (vf.pul ? ', ' + somF(n) + ' сум — отправить предложение?' : ', бесплатно — выдать?') : k + ': ' + tm[0] + ', ' + oyM[1] + (vf.pul ? ', ' + somF(n) + ' söm — taklif yuborilsinmi?' : ', bepul — berilsinmi?');
        if (!confirm(sv)) return;
        vpYubor({ amal: 'ber', kim: k, tur: vf.tur, oy: vf.oy, narx: vf.pul ? n : 0, izoh: vf.izoh.trim() }, vf.pul ? ['Taklif yuborildi. Odam kabinetida qabul qilganda yonadi.', 'Предложение отправлено. Включится, когда человек примет его в кабинете.'] : ['Tayyor: berildi.', 'Готово: выдано.']);
      });
      t.appendChild(sb); f.appendChild(t); VPM.appendChild(f);
    } else VPM.appendChild(nel('p', 'hs-iz', 'VIP va tasdiq belgisini faqat bosh kabinet beradi va oladi. Siz röyxatni körasiz.', 'VIP и знак подтверждения выдаёт и снимает только главный кабинет. Вы видите список.'));
    var q1 = el('div', 'qut'); q1.appendChild(nel('h2', '', 'VIP berilganlar', 'С VIP-статусом')); var l1 = el('div', 'hs-jm');
    if (!VPD.vip.length) l1.appendChild(nel('p', 'hs-bos', 'Hozirça heç kimga VIP berilmagan.', 'VIP пока никому не выдан.')); VPD.vip.forEach(function (x) { vpQator(l1, x, 'vip'); }); q1.appendChild(ixcham(l1, 'vv')); VPM.appendChild(q1);
    var q2 = el('div', 'qut'); q2.appendChild(nel('h2', '', 'Tasdiq belgisi borlar', 'Со знаком подтверждения')); var l2 = el('div', 'hs-jm');
    if (!VPD.galochka.length) l2.appendChild(nel('p', 'hs-bos', 'Hozirça heç kimda tasdiq belgisi yöq.', 'Знака подтверждения пока нет ни у кого.')); VPD.galochka.forEach(function (x) { vpQator(l2, x, 'galochka'); }); q2.appendChild(ixcham(l2, 'vg')); VPM.appendChild(q2);
    if (VPD.takliflar.length) {
      var q3 = el('div', 'qut'); q3.appendChild(nel('h2', '', 'Javob kutilayotgan takliflar', 'Предложения без ответа')); var l3 = el('div', 'hs-jm');
      VPD.takliflar.forEach(function (x) {
        var r = el('div', 'hs-jr'), m = el('div', 'hs-xm'), b = document.createElement('b'); b.setAttribute('data-asl', ''); b.textContent = x.nom || x.email || '—'; m.appendChild(b);
        var oyM = VP_OY.filter(function (o) { return o[0] === x.oy; })[0] || VP_OY[4];
        m.appendChild(el('span', 'hs-ri', VP_TUR[x.tur][0] + ' · ' + oyM[1] + ' · ' + somF(x.narx) + ' söm', VP_TUR[x.tur][1] + ' · ' + oyM[2] + ' · ' + somF(x.narx) + ' сум')); r.appendChild(m);
        if (VPD.bosh) { var bk = nel('button', 'kich', 'Bekor qiliş', 'Отменить'); bk.type = 'button'; bk.disabled = vpband; bk.addEventListener('click', function () { if (confirm(ru() ? 'Отменить предложение?' : 'Taklif bekor qilinsinmi?')) vpYubor({ amal: 'bekor', id: x.id }, ['Taklif bekor qilindi.', 'Предложение отменено.']); }); r.appendChild(bk); }
        l3.appendChild(r);
      });
      q3.appendChild(ixcham(l3, 'vt')); VPM.appendChild(q3);
    }
  }
  // ---- foydalanuvçiga kelgan takliflar: özi qabul qiladi yoki rad etadi
  var TKD = null, tkx = null, tkband = false;
  function tkOl() { sor('/taklif').then(function (j) { if (j._kod === 200) { TKD = j; tkChiz(); } }).catch(function () {}); }
  function tkChiz() {
    TKF.textContent = ''; var l = (TKD && TKD.takliflar) || []; TKF.hidden = !l.length && !tkx; if (TKF.hidden) return;
    if (tkx) TKF.appendChild(el('div', 'hs-jx ' + (tkx.ok ? 'ok' : 'x'), tkx.uz, tkx.ru));
    l.forEach(function (x) {
      var oyM = VP_OY.filter(function (o) { return o[0] === x.oy; })[0] || VP_OY[4], k = el('div', 'qut hs-tk1');
      k.appendChild(nel('h3', '', x.tur === 'vip' ? 'Sizga VIP maqomi taklif qilindi' : 'Sizga tasdiq belgisi taklif qilindi', x.tur === 'vip' ? 'Вам предложен VIP-статус' : 'Вам предложен знак подтверждения'));
      k.appendChild(el('p', 'hy-izoh', (x.tur === 'vip' ? 'Barça xizmat va dasturlar çeklovsiz, tasdiq belgisi bilan. ' : 'Nomingiz yonida tasdiq belgisi yonadi. ') + 'Muddat: ' + oyM[1].toLowerCase() + '. Narx: ' + somF(x.narx) + ' söm — qabul qilsangiz, hamyoningizdan yechiladi (avval bonus). Qabul qilmaguningizça heç narsa yechilmaydi.',
        (x.tur === 'vip' ? 'Все сервисы и программы без ограничений, со знаком подтверждения. ' : 'Рядом с вашим именем появится знак подтверждения. ') + 'Срок: ' + oyM[2].toLowerCase() + '. Цена: ' + somF(x.narx) + ' сум — при согласии спишется с кошелька (сначала бонус). Пока вы не примете, ничего не списывается.'));
      if (x.izoh) { var iz = el('p', 'hs-ri'); iz.setAttribute('data-asl', ''); iz.textContent = x.izoh; k.appendChild(iz); }
      var t = el('div', 'hs-tug'), qb = nel('button', 'tugma asosiy', 'Qabul qilaman', 'Принимаю'), rd = nel('button', 'tugma', 'Rad etaman', 'Отказываюсь'); qb.type = rd.type = 'button'; qb.disabled = rd.disabled = tkband;
      function jav(qabul) {
        if (tkband) return; if (qabul && !confirm(ru() ? 'Списать ' + somF(x.narx) + ' сум с кошелька и включить?' : somF(x.narx) + ' söm hamyondan yechilib, yoqilsinmi?')) return;
        tkband = true; tkChiz();
        sor('/taklif/javob', { id: x.id, qabul: qabul }).then(function (j) {
          tkband = false;
          tkx = j.ok ? (qabul ? { ok: 1, uz: 'Tayyor: yoqildi.', ru: 'Готово: включено.' } : { ok: 1, uz: 'Taklif rad etildi.', ru: 'Предложение отклонено.' })
            : j.xato === 'mablag' ? { uz: 'Hamyoningizda mablağ yetmaydi: yana ' + somF(j.kerak) + ' söm kerak. Hamyonni «Hamyon va obuna» bölimida töldiring.', ru: 'Недостаточно средств: нужно ещё ' + somF(j.kerak) + ' сум. Пополните кошелёк в разделе «Кошелёк и подписки».' }
            : { uz: 'Bu taklif endi amal qilmaydi.', ru: 'Это предложение больше не действует.' };
          tkOl(); if (j.ok && qabul) setTimeout(function () { location.reload(); }, 1500);   // VIP/belgi hamma joyda yangilansin
        }).catch(function () { tkband = false; tkx = { uz: 'Internet aloqasini tekşiring.', ru: 'Проверьте подключение к интернету.' }; tkChiz(); });
      }
      qb.addEventListener('click', function () { jav(true); }); rd.addEventListener('click', function () { jav(false); });
      t.appendChild(qb); t.appendChild(rd); k.appendChild(t); TKF.appendChild(k);
    });
  }
  // Raqamlar (30.12.2026, Bratan): navbatdagi va çiroyli raqamlar röyxatdan tanlanadi — bir tugma bilan bron qilinadi yoki kabinetga beriladi.
  var rt = {}, rtIz = '';   // tanlangan raqamlar
  function rtSon() { return Object.keys(rt).map(Number); }
  function berForma(n, zax) { rf.yangi = rq(n); rf.zax = !!zax; rt = {}; rx = null; raqamChiz(); var i = RM.querySelector('.hs-rf input[data-k=kim]'); if (i) { i.focus(); i.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }
  function raqamPlita(joy, sonlar, bir) {   // tanlanadigan raqamlar va ular ostidagi amal qatori
    var bs = el('div', 'hs-rch'), am = el('div', 'hs-tug hs-ram'), bor = {};
    sonlar.forEach(function (n) { bor[n] = 1; });
    function amal() {
      am.textContent = ''; var t = rtSon().filter(function (n) { return bor[n]; }), hm = t.length === sonlar.length;
      var ha = el('button', 'kich', hm ? 'Tanlovni bekor qiliş' : 'Hammasini tanlaş', hm ? 'Снять выбор' : 'Выбрать все'); ha.type = 'button';
      ha.addEventListener('click', function () { rt = {}; if (!hm) sonlar.forEach(function (n) { rt[n] = 1; }); raqamChiz(); }); 
      if (!t.length) { am.appendChild(ha); return; }
      var iz = document.createElement('input'); iz.type = 'text'; iz.maxLength = 120; iz.value = rtIz; iz.placeholder = ru() ? 'Для кого (необязательно)' : 'Kim uçun (ixtiyoriy)'; iz.setAttribute('aria-label', iz.placeholder); iz.addEventListener('input', function () { rtIz = iz.value; }); 
      var zb = el('button', 'tugma asosiy', 'Bron qiliş: ' + t.length + ' ta', 'Забронировать: ' + t.length); zb.type = 'button'; zb.disabled = rband;
      zb.addEventListener('click', function () { var iz1 = rtIz.trim(); rt = {}; rtIz = ''; rYubor('/admin/raqam/zaxira', { raqam: t.join(','), izoh: iz1 }, [t.length + ' ta raqam bron qilindi.', 'Забронировано номеров: ' + t.length + '.']); });
      am.appendChild(iz); am.appendChild(zb);
      if (t.length === 1) { var bb = el('button', 'tugma', 'Kabinetga beriş', 'Назначить кабинету'); bb.type = 'button'; bb.addEventListener('click', function () { berForma(t[0]); }); am.appendChild(bb); }
      am.appendChild(ha);
    }
    sonlar.forEach(function (n) {
      var c = el('button', 'hs-rc'); c.type = 'button'; c.textContent = rq(n); c.setAttribute('aria-pressed', String(!!rt[n]));
      c.addEventListener('click', function () { if (rt[n]) delete rt[n]; else { rtSon().forEach(function (m) { if (!bor[m]) delete rt[m]; }); rt[n] = 1; } RM.querySelectorAll('.hs-rc[data-n]').forEach(function (b) { b.setAttribute('aria-pressed', String(!!rt[b.getAttribute('data-n')])); }); RM.querySelectorAll('.hs-ram').forEach(function (a) { if (a.yangila) a.yangila(); }); });
      c.setAttribute('data-n', n); bs.appendChild(c);
    });
    if (sonlar.length > 48) bs.classList.add('hs-rch-ix');   // köp raqam — ixcham quti, sichqonça bilan aylantiriladi («Hammasini körsatiş» tugmasisiz)
    am.yangila = amal; amal(); joy.appendChild(bs); joy.appendChild(am);
  }
  function raqamChiz() {
    RM.textContent = '';
    RM.appendChild(el('h2', 'hs-h', 'WEFB ID raqamlari', 'Номера WEFB ID'));
    RM.appendChild(el('p', 'hs-iz', 'Raqamni istalgan kabinetga berişingiz yoki oldindan bron qilişingiz mumkin. Raqam almaşsa, hisob, hamyon va tarix özgarmaydi.', 'Номер можно назначить любому кабинету или забронировать заранее. При смене номера аккаунт, кошелёк и история не меняются.'));
    if (rx) RM.appendChild(el('div', 'hs-jx ' + (rx.ok ? 'ok' : 'x'), rx.uz, rx.ru));
    if (!RD) { RM.appendChild(el('p', 'hs-bos', 'Yuklanmoqda…', 'Загрузка…')); return; }
    var nav = RD.navbat || [], chir = RD.chiroyli || [], bosh = RD.bosh || [];
    var st = el('div', 'hs-rs');
    [[RD.odamlar.length, 'kabinet', 'кабинетов'], [nav.length ? rq(nav[0]) : '—', 'keyingi odamga beriladi', 'получит следующий'], [RD.zaxira.length, 'bron qilingan', 'забронировано']].forEach(function (x) { var c = el('div', 'hs-rsk'), b = el('b'); b.textContent = x[0]; c.appendChild(b); c.appendChild(el('span', '', x[1], x[2])); st.appendChild(c); });
    RM.appendChild(st);
    // raqam beriş
    var f = el('div', 'hs-jf hs-rf'); f.appendChild(el('h3', '', 'Kabinetga raqam beriş', 'Назначить номер кабинету'));
    var g2 = el('div', 'hs-rg');
    var km = maydon('Kimga', 'Кому', '6, ism@gmail.com', rf.kim, function (v) { rf.kim = v; }), ki = km.querySelector('input'), dl = document.createElement('datalist');
    ki.setAttribute('data-k', 'kim'); dl.id = 'th-kimlar'; ki.setAttribute('list', dl.id);
    RD.odamlar.forEach(function (x) { var o = document.createElement('option'); o.value = x.raqam + (x.nom ? ' · ' + x.nom : '') + (x.email ? ' · ' + x.email : ''); dl.appendChild(o); }); km.appendChild(dl);
    g2.appendChild(km);
    var ym = maydon('Yangi raqam', 'Новый номер', '777', rf.yangi, function (v) { rf.yangi = v; rf.zax = false; }); ym.querySelector('input').setAttribute('data-k', 'yangi'); g2.appendChild(ym);
    f.appendChild(g2);
    var cl = el('label', 'hs-rck'), cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = rf.eskiZ; cb.addEventListener('change', function () { rf.eskiZ = cb.checked; });
    cl.appendChild(cb); cl.appendChild(el('span', '', 'Eski raqamini bronga oliş (tavsiya etiladi: adaşib boşqa odamga berilmaydi)', 'Забронировать старый номер (рекомендуется: его не выдадут другому по ошибке)')); f.appendChild(cl);
    var tq = el('div', 'hs-tug'), sv = el('button', 'tugma asosiy', 'Raqamni beriş', 'Назначить номер'); sv.type = 'button'; sv.disabled = rband;
    sv.addEventListener('click', function () {
      var k = rf.kim.trim(), kk = k.toLowerCase(), top = RD.odamlar.filter(function (x) { return k === x.raqam || k.indexOf(x.raqam + ' ·') === 0 || (x.nom || '').toLowerCase() === kk; });
      if (!k || !rf.yangi.trim()) { rx = { uz: 'Kimga berilişini va yangi raqamni yozing.', ru: 'Укажите, кому и какой номер назначить.' }; raqamChiz(); return; }
      if (top.length > 1) { rx = { uz: 'Bunday ismli bir neça kabinet bor. Röyxatdan keraklisini tanlang.', ru: 'Кабинетов с таким именем несколько. Выберите нужный из списка.' }; raqamChiz(); return; }
      var tn = { kim: top.length ? top[0].raqam : k, yangi: rf.yangi.trim(), eski_zaxira: rf.eskiZ }; if (rf.zax) tn.zaxiradan = true;
      rYubor('/admin/raqam/ber', tn, ['Tayyor: kabinet raqami endi {r} (eskisi {e}).', 'Готово: номер кабинета теперь {r} (был {e}).']);
    });
    tq.appendChild(sv); f.appendChild(tq); RM.appendChild(f);
    // navbatdagi raqamlar
    var nz = el('div', 'qut'); nz.appendChild(el('h2', '', 'Navbatdagi raqamlar', 'Ближайшие номера'));
    nz.appendChild(el('p', 'hy-izoh', 'Yangi foydalanuvçilar röyxatdan ötganda şu tartibda oladi. Keraklisini belgilab, bron qiling: u navbatdan çiqadi.', 'Новые пользователи получают их при регистрации в этом порядке. Отметьте нужные и забронируйте — они выйдут из очереди.'));
    raqamPlita(nz, nav); RM.appendChild(nz);
    // çiroyli raqamlar
    var cq = el('div', 'qut'); cq.appendChild(el('h2', '', 'Çiroyli raqamlar', 'Красивые номера'));
    cq.appendChild(el('p', 'hy-izoh', 'Yangi foydalanuvçilarga heç qaçon özi berilmaydi — faqat siz berasiz. 5 va 6 xonali çiroyli raqamlar ham himoyalangan.', 'Новым пользователям автоматически не выдаются — назначаете только вы. Красивые 5- и 6-значные номера тоже защищены.'));
    raqamPlita(cq, chir);
    RM.appendChild(cq);
    if (bosh.length) { var bq = el('div', 'qut'); bq.appendChild(el('h2', '', 'Oraliqda böş qolgan raqamlar', 'Свободные номера в середине')); bq.appendChild(el('p', 'hy-izoh', 'Bular ham özi heç kimga berilmaydi.', 'Они тоже никому не выдаются автоматически.')); raqamPlita(bq, bosh); RM.appendChild(bq); }
    // bron
    var z = el('div', 'qut'); z.appendChild(el('h2', '', 'Bron qilingan', 'Забронированные'));
    var g3 = el('div', 'hs-rg');
    g3.appendChild(maydon('Boşqa raqam yoki oraliq', 'Другой номер или диапазон', '345, 340-350', zf.raqam, function (v) { zf.raqam = v; }));
    g3.appendChild(maydon('Izoh (kim uçun)', 'Заметка (для кого)', '', zf.izoh, function (v) { zf.izoh = v; }));
    z.appendChild(g3);
    var tz = el('div', 'hs-tug'), zb = el('button', 'tugma', 'Bron qiliş', 'Забронировать'); zb.type = 'button'; zb.disabled = rband;
    zb.addEventListener('click', function () { if (!zf.raqam.trim()) return; rYubor('/admin/raqam/zaxira', { raqam: zf.raqam.trim(), izoh: zf.izoh.trim() }, ['Bron qilindi.', 'Забронировано.']); });
    tz.appendChild(zb); z.appendChild(tz);
    var zl = el('div', 'hs-jm');
    if (!RD.zaxira.length) zl.appendChild(el('p', 'hs-bos', 'Hozirça bron qilingan raqam yöq.', 'Забронированных номеров пока нет.'));
    RD.zaxira.slice().sort(function (a, b) { return (a.son || 0) - (b.son || 0); }).forEach(function (x) {
      var r = el('div', 'hs-jr'), m = el('div', 'hs-xm'), b = document.createElement('b'); b.textContent = x.raqam; m.appendChild(b); if (x.izoh) { var iz = el('span', 'hs-ri'); iz.textContent = x.izoh; m.appendChild(iz); } r.appendChild(m);
      var be = el('button', 'kich', 'Kabinetga beriş', 'Назначить кабинету'); be.type = 'button'; be.addEventListener('click', function () { berForma(x.son, true); }); r.appendChild(be);
      var oc = el('button', 'kich', 'Bronni oliş', 'Снять бронь'); oc.type = 'button'; oc.disabled = rband;
      oc.addEventListener('click', function () { if (!confirm(ru() ? 'Снять бронь с ' + x.raqam + '?' : x.raqam + ' bronidan çiqarilsinmi?')) return; rYubor('/admin/raqam/zaxira', { ochir: x.son }, [x.raqam + ' bronidan çiqarildi.', 'Бронь снята: ' + x.raqam + '.']); });
      r.appendChild(oc); zl.appendChild(r);
    });
    z.appendChild(ixcham(zl, 'rz')); RM.appendChild(z);
    // barça kabinetlar
    var k = el('div', 'qut'); k.appendChild(el('h2', '', 'Barça kabinetlar', 'Все кабинеты'));
    var kl = el('div', 'hs-jm');
    RD.odamlar.forEach(function (x) {
      var r = el('div', 'hs-jr'), m = el('div', 'hs-xm'), b = document.createElement('b'); b.textContent = x.raqam + (x.nom ? ' · ' + x.nom : ''); m.appendChild(b);
      var iz = el('span', 'hs-ri'); iz.textContent = x.email || x.telegram || '—'; m.appendChild(iz);
      var qt = el('div', 'hs-tf'); if (x.egasi) qt.appendChild(el('span', 'hs-lv', 'Sayt egasi', 'Владелец сайта')); if (x.maxsus) qt.appendChild(el('span', 'hs-lv', 'Raqam qölda berilgan', 'Номер назначен вручную')); if (qt.firstChild) m.appendChild(qt);
      r.appendChild(m);
      var tz2 = el('button', 'kich', 'Raqamini özgartiriş', 'Сменить номер'); tz2.type = 'button';
      tz2.addEventListener('click', function () { rf.kim = x.raqam + (x.nom ? ' · ' + x.nom : ''); rx = null; raqamChiz(); var i = RM.querySelector('.hs-rf input[data-k=yangi]'); if (i) { i.focus(); i.scrollIntoView({ behavior: 'smooth', block: 'center' }); } });
      r.appendChild(tz2); kl.appendChild(r);
    });
    k.appendChild(ixcham(kl, 'rk')); RM.appendChild(k);
  }
  function chiqish() {
    try { localStorage.removeItem('thKab'); localStorage.removeItem('thMen'); } catch (e) {}
    if (window.thKabChiq) window.thKabChiq(); else location.reload();
    if (window.thHisobYangila) window.thHisobYangila();
    location.hash = '';
  }
  // ===== Umumiy holat (Asosiy): dasturlar, tariflar, şaxsiy ma'lumot, Telegram, qurilmalar, hamyon — bir qarashda
  var RU_KOP = { 'объект': 'объектов', 'организация': 'организаций', 'документ': 'документов', 'сотрудник': 'сотрудников' };   // «из N …» dan keyin ko'plik qaratqich
  // Qurilma nomi dastur tomonidan özbekça yuboriladi («THIjara — brauzer»): ruscha/inglizcha sahifada oxirgi söz tarjima qilinadi (2026-12-23)
  var QUR_SOZ = { brauzer: ['браузер', 'browser'], telefon: ['телефон', 'phone'], kompyuter: ['компьютер', 'computer'], planşet: ['планшет', 'tablet'], planshet: ['планшет', 'tablet'] };
  function qurNom(s) { s = String(s || ''); var m = s.match(/^(.*— )(\S+)$/); if (!m || !QUR_SOZ[m[2]]) return s; var L = document.documentElement.getAttribute('data-til'); return L === 'en' ? m[1] + QUR_SOZ[m[2]][1] : ru() ? m[1] + QUR_SOZ[m[2]][0] : s; }
  // Holat kartalari belgilari (2026-12-23): emoji/belgi örniga bir uslubdagi SVG, har biri öz rangida (kun va tun uçun)
  var HK_IK = {"dastur": "<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.5\" y=\"3.5\" width=\"7\" height=\"7\" rx=\"1.6\"/><rect x=\"13.5\" y=\"3.5\" width=\"7\" height=\"7\" rx=\"1.6\"/><rect x=\"3.5\" y=\"13.5\" width=\"7\" height=\"7\" rx=\"1.6\"/><path d=\"M17 13.5v7M13.5 17h7\"/></svg>", "shaxs": "<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"8\" r=\"3.6\"/><path d=\"M4.5 20.5a7.5 7.5 0 0 1 15 0\"/></svg>", "telegram": "<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 4 3 11l6.5 2.5L18 7l-6.5 8 7 5z\"/></svg>", "qurilma": "<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2.5\" y=\"5\" width=\"13\" height=\"9.5\" rx=\"1.5\"/><path d=\"M6 18h6\"/><rect x=\"17.5\" y=\"8\" width=\"4.5\" height=\"10.5\" rx=\"1\"/></svg>", "hamyon": "<svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 7.5h14.5a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2H5.5A2.5 2.5 0 0 1 3 17.5v-11A2.5 2.5 0 0 1 5.5 4H16v3.5\"/><circle cx=\"16.3\" cy=\"13.8\" r=\"1.2\" fill=\"currentColor\" stroke=\"none\"/></svg>"};
  var HK_RANG = {"dastur": ["#4E6194", "#A8BDF2"], "shaxs": ["#7D517C", "#DBACD8"], "telegram": ["#04707C", "#7DCDD9"], "qurilma": ["#776022", "#D3BB82"], "hamyon": ["#3F7047", "#9BCCA1"]};
  function holKarta(ik, sarl, qiymat, iz, havola, ogoh) {
    var a = el('a', 'hs-hk' + (ogoh ? ' ogoh' : '')); a.href = havola;
    var bi = el('span', 'hs-hk-i'); bi.innerHTML = HK_IK[ik] || ''; if (HK_RANG[ik]) { bi.style.setProperty('--hc', HK_RANG[ik][0]); bi.style.setProperty('--hcn', HK_RANG[ik][1]); } a.appendChild(bi); var m = el('span', 'hs-hk-m');
    m.appendChild(el('span', 'hs-hk-s', sarl[0], sarl[1])); m.appendChild(el('b', '', qiymat[0], qiymat[1]));
    if (iz) m.appendChild(el('span', 'hs-hk-z', iz[0], iz[1])); a.appendChild(m); return a;
  }
  function shaxsTola() { var x = shx || {}, n = ['fio', 'telefon', 'shahar', 'manzil'].filter(function (k) { return x[k]; }).length, z = nzOl(); return n + (z.pasport ? 1 : 0) + (z.jshshir ? 1 : 0); }
  function hbChiz() {
    HBQ.textContent = ''; var kat = (xiz || []).filter(function (x) { return x.k === 'katalog'; })[0];
    var q = kat && kat.yoq && window.thHbQator ? window.thHbQator() : null; if (q) HBQ.appendChild(q);
    var ch = window.thChatQator && window.thChatQator(); if (ch) HBQ.appendChild(ch);
  }
  function holChiz() {
    hbChiz();
    HOL.textContent = ''; if (!prof) return;
    HOL.appendChild(el('h2', 'hs-h', 'Hisobingiz holati', 'Состояние аккаунта'));
    var g = el('div', 'hs-hg'), y = (xiz || []).filter(function (x) { return x.yoq; });
    var tf = y.filter(function (x) { return x.tarif && x.tarif.limit > 1 && x.tarif.ishlatildi != null; }).map(function (x) { return x.nom + ': ' + x.tarif.ishlatildi + ' / ' + x.tarif.limit; });
    var tola = y.some(function (x) { return x.tarif && x.tarif.limit > 1 && x.tarif.ishlatildi >= x.tarif.limit; });
    g.appendChild(holKarta('dastur', ['Dasturlar va xizmatlar', 'Программы и сервисы'], [y.length + ' ta yoqilgan', 'Включено: ' + y.length],
      prof.vip ? ['VIP — barçasi çeklanmagan', 'VIP — всё без ограничений'] : (tf.length ? [tf.join(' · '), tf.join(' · ')] : ['Bepul tarif', 'Бесплатный тариф']), '#xizmatlar', tola));
    var n = shaxsTola();
    g.appendChild(holKarta('shaxs', ['Şaxsiy ma’lumotlar', 'Личные данные'], n >= 6 ? ['Töliq', 'Заполнены'] : [n + ' / 6 töldirilgan', 'Заполнено: ' + n + ' из 6'],
      n >= 6 ? ['Hujjatlarga özi qöyiladi', 'Подставляются в документы'] : ['Bir marta kiriting — barça dasturlar oladi', 'Введите один раз — получат все программы'], '#shaxs', n < 6));
    g.appendChild(holKarta('telegram', ['Telegram', 'Telegram'], prof.telegram ? ['Ulangan', 'Подключён'] : ['Ulanmagan', 'Не подключён'],
      prof.telegram ? [prof.telegram === 'ulangan' ? 'Hujjat va eslatmalar şu yerga keladi' : prof.telegram, prof.telegram === 'ulangan' ? 'Документы и напоминания приходят сюда' : prof.telegram] : ['Ulasangiz, hujjatlar va eslatmalar Telegram’ga keladi', 'Подключите — документы и напоминания будут приходить в Telegram'], '#asosiy-usul', !prof.telegram));
    var ql = (qur && qur.qurilmalar) || [];
    g.appendChild(holKarta('qurilma', ['Qurilmalar', 'Устройства'], [ql.length + ' ta ulangan', 'Подключено: ' + ql.length], ['Kompyuter va telefondagi dasturlar', 'Программы на компьютере и телефоне'], '#qurilmalar', false));
    if (!egaVip() && BAL) g.appendChild(holKarta('hamyon', ['Hamyon', 'Кошелёк'], [somF(BAL.asosiy) + ' söm', somF(BAL.asosiy) + ' сум'], BAL.bonus ? ['+ ' + somF(BAL.bonus) + ' bonus', '+ ' + somF(BAL.bonus) + ' бонус'] : ['Töldiriş va obunalar', 'Пополнение и подписки'], '#obuna', false));
    HOL.appendChild(g);
  }
  // Telegram kartasi kiriş usullariga olib boradi (ular Asosiy bölimida)
  window.addEventListener('hashchange', function () { if (location.hash === '#asosiy-usul') { history.replaceState(null, '', '#asosiy'); bolimTanla(); var u = document.getElementById('kab-usul'); if (u) u.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });

  // ===== Şaxsiy ma'lumotlar
  // F.I.Ş., telefon, şahar, manzil — serverda (barça dasturlar oladi). Pasport va JŞŞIR — serverga YUBORILMAYDI:
  // faqat foydalanuvçining öz Google Diskida («THE HISOBCHI shaxsiy ma'lumotlar.json», drive.file — boşqa fayllarga tegmaydi) va şu qurilmada.
  var NZ_NOM = 'THE HISOBCHI shaxsiy ma\u2019lumotlar.json', DTOK = null, DISK = null;   // DISK — Google Disk holati (serverdan): { tayyor, ulangan, email, sinx }
  function nzKey(t) { return 'thNozik' + (t || '') + (prof && prof.id || ''); }
  function nzOl() { try { return JSON.parse(localStorage.getItem(nzKey()) || 'null') || {}; } catch (e) { return {}; } }
  function nzQoy(v) { try { localStorage.setItem(nzKey(), JSON.stringify(v)); } catch (e) {} if (window.thDastur && window.thDastur.nozik) window.thDastur.nozik({ pasport: v.pasport || '', jshshir: v.jshshir || '' }); }   // dastur içida bölsa — hujjatlar uçun dasturga ham
  function gsi() {
    if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
    return new Promise(function (ok, no) { var sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true; sc.onload = function () { ok(); }; sc.onerror = function () { no(new Error(ru() ? 'Не удалось связаться с Google' : 'Google bilan bog‘lanib bölmadi')); }; document.head.appendChild(sc); });
  }
  // Google oynasida boşqa poçta tanlansa — uning Diskidagi hujjatlar bu kabinetga tuşmasin (2026-12-30)
  function diskEga(t) {
    var kerak = String(prof && prof.email || '').toLowerCase(); if (!kerak) return Promise.resolve(t);
    return dSor('GET', 'https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)', { authorization: 'Bearer ' + t }).then(function (r) {
      var e = String(((r.j || {}).user || {}).emailAddress || '').toLowerCase();
      if (e && e !== kerak) { DTOK = null; throw new Error((ru() ? 'В окне Google выберите почту вашего кабинета: ' : 'Google oynasida kabinetingiz poçtasini tanlang: ') + prof.email); }
      return t;
    });
  }
  function dToken(jim) {   // Disk ulangan bölsa — serverdan (Google oynasisiz); aks holda Google ruxsati söraladi (jim=true bölsa söralmaydi)
    if (DTOK && DTOK.g > Date.now() + 60000) return Promise.resolve(DTOK.t);
    var srv = DISK && DISK.ulangan ? sor('/hisob/disk-token').then(function (j) {
      if (j && j.token) { DTOK = { t: j.token, g: Date.now() + (Number(j.muddat) || 3000) * 1000 }; return DTOK.t; }
      if (j && j.xato === 'qayta-ulash') { DISK.ulangan = false; diskKarta(); }
      return null;
    }, function () { return null; }) : Promise.resolve(null);
    return srv.then(function (t) {
      if (t) return t;
      if (jim) throw new Error(ru() ? 'Google Диск не подключён' : 'Google Disk ulanmagan');
      // dastur (THIjara, THTax…) içida: Google ruxsatini dasturning öz yöli beradi — Google dastur oynasida kirişga ruxsat bermaydi
      if (window.thDastur && window.thDastur.diskToken) return window.thDastur.diskToken('').then(function (r) { if (!r || !r.token) throw new Error(r && r.xato === 'bekor' ? (ru() ? 'Окно Google закрыто' : 'Google oynasi yopildi') : (ru() ? 'Google не дал разрешение' : 'Google ruxsat bermadi')); DTOK = { t: r.token, g: Date.now() + (Number(r.muddat) || 3000) * 1000 }; return diskEga(DTOK.t); });
      var S = window.TH_KABINET || {};
      return gsi().then(function () { return new Promise(function (ok, no) {
        google.accounts.oauth2.initTokenClient({ client_id: S.google, scope: 'https://www.googleapis.com/auth/drive.file', hint: (prof && prof.email) || undefined,
          callback: function (r) { if (r && r.access_token) { DTOK = { t: r.access_token, g: Date.now() + (Number(r.expires_in) || 3600) * 1000 }; ok(DTOK.t); } else no(new Error(ru() ? 'Google не дал разрешение' : 'Google ruxsat bermadi')); },
          error_callback: function () { no(new Error(ru() ? 'Окно Google закрыто' : 'Google oynasi yopildi')); } }).requestAccessToken();
      }); }).then(diskEga);
    });
  }
  function dSor(usul, url, sarl, tana) { return fetch(url, { method: usul, headers: sarl, body: tana }).then(function (r) { return r.text().then(function (t) { var j = {}; try { j = JSON.parse(t || '{}'); } catch (e) {} return { kod: r.status, j: j, matn: t }; }); }); }
  function dPapka(tok) {   // «THE HISOBCHI» papkasi (barça TH dasturlari uçun bitta): bor bölsa topadi, yöq bölsa yaratadi
    var A = { authorization: 'Bearer ' + tok }, q = encodeURIComponent("name = 'THE HISOBCHI' and mimeType = 'application/vnd.google-apps.folder' and trashed = false");
    return dSor('GET', 'https://www.googleapis.com/drive/v3/files?q=' + q + '&orderBy=createdTime&pageSize=1&fields=files(id)', A).then(function (r) {
      var f = ((r.j || {}).files || [])[0]; if (f) return f.id;
      return dSor('POST', 'https://www.googleapis.com/drive/v3/files?fields=id', Object.assign({ 'content-type': 'application/json' }, A), JSON.stringify({ name: 'THE HISOBCHI', mimeType: 'application/vnd.google-apps.folder', description: 'THE HISOBCHI dasturlari ma\'lumotlari (THIjara, THTax, kabinet)' })).then(function (r2) { return (r2.j || {}).id || ''; });
    }, function () { return ''; });
  }
  function dTop(tok) {
    var A = { authorization: 'Bearer ' + tok }, q = encodeURIComponent("name = '" + NZ_NOM.replace(/'/g, "\\'") + "' and trashed = false");
    return dSor('GET', 'https://www.googleapis.com/drive/v3/files?q=' + q + '&orderBy=modifiedTime desc&pageSize=1&fields=files(id,modifiedTime)', A).then(function (r) {
      if (r.kod === 401) { DTOK = null; throw new Error(ru() ? 'Разрешение Google истекло — нажмите снова' : 'Google ruxsati eskirdi — qayta bosing'); }
      if (r.kod !== 200) throw new Error((ru() ? 'Google Диск не ответил (' : 'Google Disk javob bermadi (') + r.kod + ')');
      return (r.j.files || [])[0] || null;
    });
  }
  function nzDiskka(v) {   // Diskdagi faylda boşqa ma'lumot ham bölishi mumkin (masalan, THIjara olgan my.gov.uz hujjatlari) — ular saqlanib, faqat pasport va JŞŞIR yangilanadi
    return dToken().then(function (tok) {
      var A = { authorization: 'Bearer ' + tok };
      return dTop(tok).then(function (f) {
        var eski = f ? dSor('GET', 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(f.id) + '?alt=media', A).then(function (r) { return r.kod === 200 && r.j && typeof r.j === 'object' ? r.j : {}; }, function () { return {}; }) : Promise.resolve({});
        return eski.then(function (e) {
          var yangi = { tur: 'THE HISOBCHI shaxsiy', vaqt: new Date().toISOString() }; Object.keys(v).forEach(function (k) { if (k !== 'vaqt') yangi[k] = v[k] || ''; });
          var matn = JSON.stringify(Object.assign({}, e, yangi));
          if (f) return dSor('PATCH', 'https://www.googleapis.com/upload/drive/v3/files/' + encodeURIComponent(f.id) + '?uploadType=media', Object.assign({ 'content-type': 'application/json; charset=UTF-8' }, A), matn);
          return dPapka(tok).then(function (pid) {
          var ch = 'th' + Math.random().toString(36).slice(2), meta = JSON.stringify({ name: NZ_NOM, parents: pid ? [pid] : undefined, mimeType: 'application/json', description: 'THE HISOBCHI: Hujjatlarim — faqat sizning Diskingizda' });
          return dSor('POST', 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', Object.assign({ 'content-type': 'multipart/related; boundary=' + ch }, A),
            '--' + ch + '\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n' + meta + '\r\n--' + ch + '\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n' + matn + '\r\n--' + ch + '--');
          });
        });
      }).then(function (r) { if (r.kod !== 200) throw new Error((ru() ? 'Не удалось сохранить в Google Диск (' : 'Google Diskka saqlab bölmadi (') + r.kod + ')'); });
    });
  }
  function nzDiskdan() {
    return dToken().then(function (tok) {
      return dTop(tok).then(function (f) {
        if (!f) throw new Error(ru() ? 'В вашем Google Диске пока нет этих данных' : 'Google Diskingizda bu ma’lumot hali yöq');
        return dSor('GET', 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(f.id) + '?alt=media', { authorization: 'Bearer ' + tok }).then(function (r) {
          if (r.kod !== 200) throw new Error((ru() ? 'Не удалось прочитать (' : 'Öqib bölmadi (') + r.kod + ')'); return r.j;
        });
      });
    });
  }
  var SX_ISH = false, SX_XABAR = null, SXB = null;
  // xabar yozilganda forma qayta çizilmaydi — foydalanuvçi yozgan (hali saqlanmagan) qiymatlar yöqolmasin; qayta=true faqat saqlangandan keyin
  function sxXabar(m, xato, qayta) { SX_XABAR = m ? [m, !!xato] : null; if (qayta || !SXB) { shaxsChiz(); return; } SXB.hidden = !m; SXB.className = 'hs-sx-x' + (xato ? ' xato' : ''); SXB.textContent = m || ''; }
  function shaxsChiz() {
    SX.textContent = ''; if (!prof) return;
    SX.appendChild(el('h2', 'hs-h', 'Şaxsiy ma’lumotlar', 'Личные данные'));
    SX.appendChild(el('p', 'hs-iz', 'Bir marta kiriting — WEFB ID’ga ulangan barça dasturlar (şartnoma, dalolatnoma va boşqalar) özi oladi. Birini özgartirsangiz, hamma joyda yangilanadi.', 'Введите один раз — все программы, подключённые к WEFB ID (договоры, акты и другое), возьмут их сами. Измените в одном месте — обновится везде.'));
    // Google hisobi
    var q0 = el('div', 'qut hs-sx-p'); q0.appendChild(rasm(prof, 48)); var m0 = el('div');
    var nm = el('b'); nm.textContent = prof.ism || ''; m0.appendChild(nm);
    var em = el('div', 'hs-em'); em.textContent = (prof.email || '') + (prof.raqam ? ' · ' + prof.raqam : ''); m0.appendChild(em);
    m0.appendChild(el('div', 'hs-iz', prof.google ? 'Ism, poçta va rasm Google hisobingizdan olinadi' : 'Ism va poçta kiriş usulingizdan olinadi', prof.google ? 'Имя, почта и фото берутся из вашего аккаунта Google' : 'Имя и почта берутся из способа входа'));
    q0.appendChild(m0); SX.appendChild(q0);
    // rekvizitlar (serverda)
    var x = shx || {}, f = el('form', 'qut hs-sx'); f.noValidate = true;
    f.appendChild(el('h3', '', 'Rekvizitlar', 'Реквизиты'));
    f.appendChild(el('p', 'hs-iz', 'Şartnoma va dalolatnomalarga özi qöyiladi (masalan, THE HISOBCHI Ijara’da «Ijaraga beruvçi» yoki «Ijaraçi» sifatida). Korxona bölsangiz — korxona nomini yozing.', 'Подставляются в договоры и акты (например, в THE HISOBCHI Ijara — как «Арендодатель» или «Арендатор»). Если вы компания — укажите её название.'));
    var M = [['fio', 'F.I.Ş. yoki korxona nomi', 'Ф.И.О. или название компании', 'text', 'name', 120], ['telefon', 'Telefon', 'Телефон', 'tel', 'tel', 30], ['shahar', 'Şahar (şartnoma tuziladigan joy)', 'Город (место заключения договора)', 'text', 'address-level2', 60], ['manzil', 'Manzil', 'Адрес', 'text', 'street-address', 200]];
    var gr = el('div', 'hs-sx-g'), inp = {};
    M.forEach(function (d) { var l = el('label', 'hs-sx-m'); l.appendChild(el('span', '', d[1], d[2])); var i = document.createElement('input'); i.type = d[3]; i.autocomplete = d[4]; i.maxLength = d[5]; i.value = x[d[0]] || ''; if (d[0] === 'telefon') i.placeholder = '+998 90 123 45 67'; inp[d[0]] = i; l.appendChild(i); gr.appendChild(l); });
    f.appendChild(gr);
    var tq = el('div', 'hs-tug'), sb = el('button', 'tugma asosiy', 'Saqlaş', 'Сохранить'); sb.type = 'submit'; tq.appendChild(sb);
    if (x.vaqt) tq.appendChild(el('span', 'hs-iz', 'Oxirgi özgartiriş: ' + sana(x.vaqt), 'Последнее изменение: ' + sana(x.vaqt)));
    f.appendChild(tq);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (SX_ISH) return; SX_ISH = true; sb.disabled = true; var tik = function () { SX_ISH = false; sb.disabled = false; };
      var t = {}; Object.keys(inp).forEach(function (k) { t[k] = inp[k].value.trim(); });
      if (t.telefon && t.telefon.replace(/\D/g, '').length < 9) { tik(); sxXabar(ru() ? 'Телефон указан не полностью' : 'Telefon raqami töliq emas', true); inp.telefon.focus(); return; }
      sor('/hisob/shaxs', t).then(function (j) { SX_ISH = false; if (j._kod === 200 && j.shaxs) { shx = j.shaxs; sxXabar(ru() ? 'Сохранено. Программы получат при следующем открытии.' : 'Saqlandi. Dasturlar keyingi oçilişda oladi.', false, true); holChiz(); } else { tik(); sxXabar(ru() ? 'Не удалось сохранить — попробуйте снова' : 'Saqlab bölmadi — qayta urinib köring', true); } })
        .catch(function () { tik(); sxXabar(ru() ? 'Нет связи с сервером — попробуйте снова' : 'Server bilan aloqa yöq — qayta urinib köring', true); });
    });
    SX.appendChild(f);
    // Hujjatlarim (2026-12-20, Bratan qarori): foydalanuvçi özi kiritadi (davlat saytlaridan olinmaydi) — ID karta va haydovçilik guvohnomasi hujjatning özidagi tartibda.
    // Bular THE HISOBCHI serveriga yuborilmaydi: faqat şu qurilmada va xohlasa öz Google Diskida.
    var z = nzOl(), q2 = el('div', 'qut hs-sx');
    q2.appendChild(el('h3', '', 'Hujjatlarim', 'Мои документы'));
    q2.appendChild(el('p', 'hs-iz hs-sx-xav', sinxOn() ? 'Bu ma’lumotlarni özingiz kiritasiz. Ular serverga yuborilmaydi — şu qurilmada va Google Diskingizda saqlanadi, boşqa qurilmalarga özi keladi.' : 'Bu ma’lumotlarni özingiz kiritasiz. Ular serverga yuborilmaydi — faqat şu qurilmada va xohlasangiz öz Google Diskingizda saqlanadi. Boşqa qurilmada «Diskdan oliş»ni bosing.', sinxOn() ? 'Эти данные вы вводите сами. Они не отправляются на сервер — хранятся на этом устройстве и в вашем Google Диске, на другие устройства приходят сами.' : 'Эти данные вы вводите сами. Они не отправляются на сервер — хранятся только на этом устройстве и, по желанию, в вашем Google Диске. На другом устройстве нажмите «Загрузить с Диска».'));
    var ip = {};
    var KOZ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
      KOZY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7c2 0 3.8.7 5.2 1.6M22 12s-3.6 7-10 7c-2 0-3.8-.7-5.2-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M3 3l18 18"/></svg>';
    function maydon(joy, d) {   // d: [kalit, uz, ru, namuna, uzunlik, tur: 'sir' | 'sana' | '', keng]
      var l = el('label', 'hs-sx-m' + (d[6] ? ' hs-doc-keng' : '')); l.appendChild(el('span', '', d[1], d[2]));
      var w = el('span', 'hs-sx-iw'), i = document.createElement('input'); i.autocomplete = 'off'; i.spellcheck = false; i.value = z[d[0]] || ''; ip[d[0]] = i;
      if (d[5] === 'sana') {   // sana har doim kk.oo.yyyy (brauzer tiliga bog'liq emas); ichida yyyy-oo-kk
        i.type = 'text'; i.inputMode = 'numeric'; i.maxLength = 10; i.placeholder = ru() ? 'дд.мм.гггг' : 'kk.oo.yyyy'; i.value = z[d[0]] ? String(z[d[0]]).split('-').reverse().join('.') : ''; i.dataset.sana = '1';
        i.addEventListener('input', function () { var r = i.value.replace(/\D/g, '').slice(0, 8); i.value = r.length > 4 ? r.slice(0, 2) + '.' + r.slice(2, 4) + '.' + r.slice(4) : r.length > 2 ? r.slice(0, 2) + '.' + r.slice(2) : r; });
      } else { i.type = 'text'; i.name = 'th-' + d[0]; if (d[5] === 'sir') { i.setAttribute('data-lpignore', 'true'); i.setAttribute('data-1p-ignore', ''); i.setAttribute('data-form-type', 'other'); if (d[0] === 'jshshir') i.inputMode = 'numeric'; } i.maxLength = d[4] + 2; i.placeholder = d[3]; }
      w.appendChild(i);
      // type=password EMAS (2026-12-30): brauzer uni kiriş paroli deb bilib, şu kompyuterda saqlangan boşqa odamning ma'lumotini özi qöyib yuborardi. Yaşiriş — CSS (.hs-sir) bilan
      if (d[5] === 'sir') {   // ko'z tugmasi: maydon içida, bosilsa körinadi, yana bosilsa yaşirinadi
        var kb = el('button', 'hs-sx-koz'); kb.type = 'button';
        var yoz = function (kor) { i.classList.toggle('hs-sir', !kor); kb.innerHTML = kor ? KOZY : KOZ; kb.setAttribute('aria-pressed', String(kor)); var t = kor ? (ru() ? 'Скрыть' : 'Yaşiriş') : (ru() ? 'Показать' : 'Körsatiş'); kb.setAttribute('aria-label', t); kb.title = t; };
        yoz(false); kb.addEventListener('click', function (ev) { ev.preventDefault(); yoz(i.classList.contains('hs-sir')); }); w.appendChild(kb);
      }
      l.appendChild(w); joy.appendChild(l);
    }
    function muddat(v) {   // amal qiliş muddati holati
      if (!v) return null; var k = Math.round((Date.parse(v) - Date.parse(new Date().toISOString().slice(0, 10))) / 86400000);
      return k < 0 ? ['kech', ru() ? 'срок истёк' : 'muddati ötgan'] : k <= 60 ? ['yaqin', (ru() ? 'осталось дней: ' : 'qolgan kun: ') + k] : ['ok', (ru() ? 'действует до ' : 'amal qiladi: ') + v.split('-').reverse().join('.')];
    }
    function hujjat(sar, sarRu, kalitlar, muddatKalit) {
      var k = el('div', 'hs-doc'), b = el('div', 'hs-doc-b'); b.appendChild(el('b', '', sar, sarRu));
      var m = muddat(z[muddatKalit]); if (m) b.appendChild(el('span', 'hs-doc-h ' + m[0], m[1]));
      k.appendChild(b); var g = el('div', 'hs-sx-g hs-doc-g'); kalitlar.forEach(function (d) { maydon(g, d); }); k.appendChild(g); q2.appendChild(k);
    }
    hujjat('ID karta (pasport)', 'ID-карта (паспорт)', [['pasport', 'Seriya va raqami', 'Серия и номер', 'AA1234567', 9, 'sir'], ['jshshir', 'JŞŞIR (14 ta raqam)', 'ПИНФЛ (14 цифр)', '12345678901234', 14, 'sir'],
      ['tugilgan', 'Tuğilgan sana', 'Дата рождения', '', 10, 'sana'], ['idBerilgan', 'Berilgan sana', 'Дата выдачи', '', 10, 'sana'], ['idMuddat', 'Amal qiliş muddati', 'Действителен до', '', 10, 'sana'], ['idKim', 'Kim tomonidan berilgan', 'Кем выдан', 'IIV …', 80, '']], 'idMuddat');
    hujjat('Haydovçilik guvohnomasi', 'Водительское удостоверение', [['prRaqam', 'Seriya va raqami', 'Серия и номер', 'AF1234567', 12, 'sir'], ['prToifa', 'Toifalari', 'Категории', 'B, C', 20, ''],
      ['prBerilgan', 'Berilgan sana', 'Дата выдачи', '', 10, 'sana'], ['prMuddat', 'Amal qiliş muddati', 'Действительно до', '', 10, 'sana']], 'prMuddat');
    var KAL = ['pasport', 'jshshir', 'tugilgan', 'idBerilgan', 'idMuddat', 'idKim', 'prRaqam', 'prToifa', 'prBerilgan', 'prMuddat'];
    function yigish() {
      var v = {}; KAL.forEach(function (k) { v[k] = String(ip[k].value || '').trim(); });
      for (var n = 0; n < KAL.length; n++) { var ii = ip[KAL[n]]; if (ii.dataset.sana && v[KAL[n]]) { var m = v[KAL[n]].match(/^(\d{2})\.(\d{2})\.(\d{4})$/); if (!m || isNaN(Date.parse(m[3] + '-' + m[2] + '-' + m[1]))) return (ru() ? 'Дата в формате дд.мм.гггг: ' : 'Sana kk.oo.yyyy shaklida bölsin: ') + v[KAL[n]]; v[KAL[n]] = m[3] + '-' + m[2] + '-' + m[1]; } }
      v.pasport = v.pasport.replace(/\s+/g, '').toUpperCase(); v.jshshir = v.jshshir.replace(/\D/g, ''); v.prRaqam = v.prRaqam.replace(/\s+/g, '').toUpperCase();
      if (v.pasport && !/^[A-Z]{2}\d{7}$/.test(v.pasport)) return ru() ? 'Паспорт / ID: 2 буквы и 7 цифр (например, AA1234567)' : 'Pasport / ID: 2 ta harf va 7 ta raqam (masalan, AA1234567)';
      if (v.jshshir && v.jshshir.length !== 14) return ru() ? 'ПИНФЛ — ровно 14 цифр' : 'JŞŞIR — aniq 14 ta raqam';
      return v;
    }
    var t2 = el('div', 'hs-tug'), bs = el('button', 'tugma asosiy', 'Saqlaş', 'Сохранить'), bd = el('button', 'tugma', 'Google Diskka saqlaş', 'Сохранить в Google Диск'), bo = el('button', 'tugma', 'Diskdan oliş', 'Загрузить с Диска');
    (sinxOn() ? [bs] : [bs, bd, bo]).forEach(function (b) { b.type = 'button'; b.disabled = SX_ISH; t2.appendChild(b); });
    if (sinxOn()) t2.appendChild(el('span', 'hs-iz', z.disk ? '✓ Google Disk bilan sinxron · ' + sana(Date.parse(z.disk) / 1000) : 'Saqlaşda Google Diskka ham yoziladi', z.disk ? '✓ Синхронизировано с Google Диском · ' + sana(Date.parse(z.disk) / 1000) : 'При сохранении записывается и в Google Диск'));
    else if (z.disk) t2.appendChild(el('span', 'hs-iz', 'Diskka saqlangan: ' + sana(Date.parse(z.disk) / 1000), 'Сохранено в Диск: ' + sana(Date.parse(z.disk) / 1000)));
    q2.appendChild(t2);
    function ish(b) { SX_ISH = b; bs.disabled = bd.disabled = bo.disabled = b; }
    bs.addEventListener('click', function () {
      var v = yigish(); if (typeof v === 'string') { sxXabar(v, true); return; }
      v.vaqt = new Date().toISOString(); v.disk = z.disk || ''; nzQoy(v);
      if (!sinxOn()) { sxXabar(ru() ? 'Сохранено на этом устройстве' : 'Şu qurilmada saqlandi', false, true); holChiz(); return; }
      ish(true); nzDiskka(v).then(function () { v.disk = new Date().toISOString(); nzQoy(v); ish(false); sxXabar(ru() ? 'Сохранено — на этом устройстве и в Google Диске' : 'Saqlandi — şu qurilmada va Google Diskda', false, true); holChiz(); },
        function (e) { ish(false); sxXabar((ru() ? 'Сохранено на этом устройстве. Google Диск: ' : 'Şu qurilmada saqlandi. Google Disk: ') + e.message, true); });
    });
    bd.addEventListener('click', function () {
      var v = yigish(); if (typeof v === 'string') { sxXabar(v, true); return; }
      ish(true); sxXabar(ru() ? 'Открывается окно Google — разрешите доступ…' : 'Google oynasi oçilmoqda — ruxsat bering…');
      nzDiskka(v).then(function () { v.vaqt = v.disk = new Date().toISOString(); nzQoy(v); ish(false); sxXabar(ru() ? 'Сохранено в ваш Google Диск и на этом устройстве' : 'Google Diskingizga va şu qurilmaga saqlandi', false, true); holChiz(); },
        function (e) { ish(false); sxXabar(e.message, true); });
    });
    bo.addEventListener('click', function () {
      ish(true); sxXabar(ru() ? 'Открывается окно Google…' : 'Google oynasi oçilmoqda…');
      nzDiskdan().then(function (j) { var v = { vaqt: j.vaqt || '', disk: new Date().toISOString() }; KAL.forEach(function (k) { v[k] = j[k] || ''; }); nzQoy(v); ish(false); sxXabar(ru() ? 'Загружено из Google Диска' : 'Google Diskdan olindi', false, true); holChiz(); },
        function (e) { ish(false); sxXabar(e.message, true); });
    });
    SX.appendChild(q2);
    diskKarta();
    SXB = el('p', 'hs-sx-x' + (SX_XABAR && SX_XABAR[1] ? ' xato' : '')); SXB.setAttribute('role', 'status'); SXB.textContent = SX_XABAR ? SX_XABAR[0] : ''; SXB.hidden = !SX_XABAR; SX.insertBefore(SXB, SX.children[2] || null);
  }
  // ---- Google Disk (2026-12-20, Bratan: «bitta poçta, bitta kiriş»): kabinetning öz Google hisobi Diski, «THE HISOBCHI» papkasi.
  // Bir marta «Google Diskni ulaş» — keyin WEFB ID’ga ulangan barça dastur va xizmatlar Google ruxsatini qayta söramaydi.
  // «Avtomatik sinxronlaş» — hisobdagi BITTA sozlama: şu yerda yoki istalgan dasturda yoqilsa, hamma dastur va kompyuterda yoqiladi.
  var DK = null, DK_ISH = false, DK_X = null;
  function sinxOn() { return !!(DISK && DISK.sinx); }
  function hajm(b) { b = Number(b) || 0; return b >= 1073741824 ? (b / 1073741824).toFixed(1).replace('.', ',') + ' GB' : b >= 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }
  function vaqtS(iso) { var d = new Date(iso); if (isNaN(d)) return ''; var n = function (x) { return (x < 10 ? '0' : '') + x; }; return n(d.getDate()) + '.' + n(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + n(d.getHours()) + ':' + n(d.getMinutes()); }
  function dkFayllar(tok) {   // Diskdagi TH fayllari (faqat THE HISOBCHI dasturlari yaratganlari körinadi) va joy — dastur böyiça jamlab
    var A = { authorization: 'Bearer ' + tok }, q = encodeURIComponent("trashed = false and mimeType != 'application/vnd.google-apps.folder'"), hammasi = [];
    function bet(t, n) {
      return dSor('GET', 'https://www.googleapis.com/drive/v3/files?q=' + q + '&pageSize=1000&fields=nextPageToken,files(name,modifiedTime,size,appProperties)' + (t ? '&pageToken=' + encodeURIComponent(t) : ''), A).then(function (r) {
        if (r.kod === 401) { DTOK = null; throw new Error(ru() ? 'Разрешение Google истекло — нажмите снова' : 'Google ruxsati eskirdi — qayta bosing'); }
        if (r.kod !== 200) throw new Error((ru() ? 'Google Диск не ответил (' : 'Google Disk javob bermadi (') + r.kod + ')');
        hammasi = hammasi.concat(r.j.files || []); return r.j.nextPageToken && n < 10 ? bet(r.j.nextPageToken, n + 1) : null;
      });
    }
    return Promise.all([dSor('GET', 'https://www.googleapis.com/drive/v3/about?fields=storageQuota', A), bet('', 0)]).then(function (r) {
      var G = {};
      hammasi.forEach(function (f) {
        var d = (f.appProperties && f.appProperties.th) || (/^THIjara/i.test(f.name) ? 'THIjara' : /shaxsiy/i.test(f.name) ? 'Hujjatlarim' : 'THTax');
        var g = G[d] || (G[d] = { nom: d === 'Hujjatlarim' ? (ru() ? 'Мои документы (кабинет)' : 'Hujjatlarim (kabinet)') : ({ THIjara: DNOM.thijara, THTax: DNOM.thtax, THOffice: DNOM.thoffice }[d] || d), n: 0, hajm: 0, vaqt: '' });
        g.n++; g.hajm += Number(f.size) || 0; if (f.modifiedTime > g.vaqt) g.vaqt = f.modifiedTime;
      });
      return { joy: (r[0].j || {}).storageQuota || null, guruh: Object.keys(G).map(function (k) { return G[k]; }) };
    });
  }
  function dkKor() {
    if (DK_ISH) return; DK_ISH = true; DK_X = null; diskKarta();
    dToken().then(dkFayllar).then(function (x) { DK = x; DK_ISH = false; diskKarta(); }, function (e) { DK_ISH = false; DK_X = e.message; diskKarta(); });
  }
  var ULA_XATO = { 'boshqa-pochta': ['Google oynasida kabinetingiz poçtasini tanlang: ', 'В окне Google выберите почту вашего кабинета: '], 'ruxsat-yoq': ['Google oynasida «Google Disk» belgisini olib tashlamang — usiz dasturlar Diskka yoza olmaydi', 'В окне Google не снимайте отметку «Google Диск» — без неё программы не смогут записывать в Диск'],
    qayta: ['Google ruxsatni yangiladi — «Google Diskni ulaş»ni yana bir marta bosing', 'Google обновил разрешение — нажмите «Подключить Google Диск» ещё раз'], kop: ['Juda köp urinish — birozdan keyin qayta bosing', 'Слишком много попыток — повторите чуть позже'] };
  function diskUla() {
    if (DK_ISH) return; var S = window.TH_KABINET || {};
    DK_ISH = true; DK_X = null; diskKarta();
    gsi().then(function () { return new Promise(function (ok, no) {
      google.accounts.oauth2.initCodeClient({ client_id: S.google, scope: 'openid email https://www.googleapis.com/auth/drive.file', ux_mode: 'popup', login_hint: (prof && prof.email) || undefined,
        callback: function (r) { if (r && r.code) ok(r.code); else no(new Error(ru() ? 'Google не дал разрешение' : 'Google ruxsat bermadi')); },
        error_callback: function () { no(new Error(ru() ? 'Окно Google закрыто' : 'Google oynasi yopildi')); } }).requestCode();
    }); }).then(function (code) { return sor('/hisob/disk-ulash', { code: code }); }).then(function (j) {
      DK_ISH = false;
      if (j._kod === 200 && j.disk) { DISK = j.disk; DTOK = null; DK = null; sxXabar(ru() ? 'Google Диск подключён. Автосинхронизация включена во всех программах.' : 'Google Disk ulandi. Avtomatik sinxronlaş barça dasturlarda yoqildi.', false, true); nzSinx(); return; }
      var m = ULA_XATO[j.xato]; DK_X = m ? (ru() ? m[1] : m[0]) + (j.xato === 'boshqa-pochta' ? (prof && prof.email || '') : '') : (ru() ? 'Не удалось подключить — попробуйте снова' : 'Ulab bölmadi — qayta urinib köring'); diskKarta();
    }, function (e) { DK_ISH = false; DK_X = e.message; diskKarta(); });
  }
  function diskUz() {
    if (!window.confirm(ru() ? 'Отключить Google Диск? Файлы в Диске не удалятся; программы перестанут синхронизироваться, пока не подключите снова.' : 'Google Disk uzilsinmi? Diskdagi fayllar öçmaydi; qayta ulamaguningizça dasturlar sinxronlaşni töxtatadi.')) return;
    sor('/hisob/disk-uzish', {}).then(function (j) { if (j._kod === 200 && j.disk) { DISK = j.disk; DTOK = null; DK = null; sxXabar(ru() ? 'Google Диск отключён' : 'Google Disk uzildi', false, true); } });
  }
  function sinxAlmash(yoq) {
    sor('/hisob/sinx', { yoq: !!yoq }).then(function (j) {
      if (j._kod === 200 && j.disk) { DISK = j.disk; sxXabar(yoq ? (ru() ? 'Автосинхронизация включена — во всех программах и на всех компьютерах' : 'Avtomatik sinxronlaş yoqildi — barça dasturlar va kompyuterlarda') : (ru() ? 'Автосинхронизация выключена во всех программах' : 'Avtomatik sinxronlaş barça dasturlarda öçirildi'), false, true); if (yoq) nzSinx(); }
      else { sxXabar(ru() ? 'Не удалось сохранить — попробуйте снова' : 'Saqlab bölmadi — qayta urinib köring', true); diskKarta(); }
    }, function () { sxXabar(ru() ? 'Нет связи с сервером' : 'Server bilan aloqa yöq', true); diskKarta(); });
  }
  // «Hujjatlarim» va Google Disk: sinxron yoqilgan bölsa — kabinet oçilganda Diskdagi yangiroq nusxa olinadi yoki bu yerdagisi yoziladi
  var NZ_SINX = false;
  function nzSinx() {
    if (NZ_SINX || !sinxOn() || !(DISK && DISK.ulangan)) return; NZ_SINX = true; var kimId = prof && prof.id, osha = function () { if (!prof || prof.id !== kimId) throw new Error('hisob almaşdi'); };
    var KAL = ['pasport', 'jshshir', 'tugilgan', 'idBerilgan', 'idMuddat', 'idKim', 'prRaqam', 'prToifa', 'prBerilgan', 'prMuddat'];
    dToken(true).then(function (tok) { return dTop(tok).then(function (f) {
      osha(); var z = nzOl(), bor = KAL.some(function (k) { return z[k]; });
      if (!f) { if (!bor) return; return nzDiskka(z).then(function () { z.disk = new Date().toISOString(); nzQoy(z); shaxsChiz(); }); }
      return dSor('GET', 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(f.id) + '?alt=media', { authorization: 'Bearer ' + tok }).then(function (r) {
        osha(); var j = r.kod === 200 && r.j ? r.j : null; if (!j) return;
        if (!bor || (j.vaqt && (!z.vaqt || j.vaqt > z.vaqt))) { var v = { vaqt: j.vaqt || '', disk: new Date().toISOString() }; KAL.forEach(function (k) { v[k] = j[k] || ''; }); nzQoy(v); shaxsChiz(); holChiz(); }
        else if (z.vaqt && (!j.vaqt || z.vaqt > j.vaqt)) return nzDiskka(z).then(function () { z.disk = new Date().toISOString(); nzQoy(z); shaxsChiz(); });
      });
    }); }).catch(function () {}).then(function () { NZ_SINX = false; });
  }
  function diskKarta() {
    var eski = document.getElementById('hs-dk'), q = el('div', 'qut hs-sx'); q.id = 'hs-dk';
    var D0 = DISK || { tayyor: false, ulangan: false, sinx: false };
    q.appendChild(el('h3', '', 'Google Disk', 'Google Диск'));
    q.appendChild(el('p', 'hs-iz', 'WEFB ID’ga ulangan dasturlar va «Hujjatlarim» ma’lumotlari Google Diskingizda — «THE HISOBCHI» papkasida saqlanadi. Dasturlar Diskda faqat özlari yaratgan fayllarni köradi, boşqa fayllaringizga tegmaydi.', 'Данные программ, подключённых к WEFB ID, и «Мои документы» хранятся в вашем Google Диске — в папке «THE HISOBCHI». Программы видят в Диске только созданные ими файлы и не трогают остальные.'));
    if (D0.tayyor) {
      var hr = el('div', 'hs-dk-u');
      if (D0.ulangan) {
        hr.appendChild(el('span', 'hs-dk-ok', '✓ Ulangan', '✓ Подключён')); var em = el('span', 'hs-iz'); em.textContent = (D0.email || (prof && prof.email) || '') + (D0.ulandi ? ' · ' + sana(D0.ulandi) : ''); hr.appendChild(em);
        var uz = el('button', 'tugma kich', 'Uziş', 'Отключить'); uz.type = 'button'; uz.addEventListener('click', diskUz); hr.appendChild(uz);
      } else if (window.thDastur) {   // dastur oynasida Google kirişi işlamaydi — ulaş brauzerda (bir marta)
        hr.appendChild(el('span', 'hs-iz', 'Bir marta ulaysiz — brauzerda oçilgan kabinetda. Keyin dasturlar Google ruxsatini qayta söramaydi.', 'Подключаете один раз — в кабинете, открывшемся в браузере. Потом программы не спрашивают разрешение Google снова.'));
        var a = el('a', 'tugma asosiy', 'Google Diskni ulaş', 'Подключить Google Диск'); a.href = 'https://thehisobchi.uz/kabinet.html#shaxs'; a.target = '_blank'; a.rel = 'noopener'; hr.appendChild(a);
      } else {
        hr.appendChild(el('span', 'hs-iz', 'Bir marta ulaysiz — keyin WEFB ID’ga ulangan barça dastur va xizmatlar Google ruxsatini qayta söramaydi.', 'Подключаете один раз — потом все программы и сервисы, подключённые к WEFB ID, не спрашивают разрешение Google снова.'));
        var ub = el('button', 'tugma asosiy', DK_ISH ? 'Kuting…' : 'Google Diskni ulaş', DK_ISH ? 'Подождите…' : 'Подключить Google Диск'); ub.type = 'button'; ub.disabled = DK_ISH; ub.addEventListener('click', diskUla); hr.appendChild(ub);
      }
      q.appendChild(hr);
    }
    var sl = el('label', 'hs-dk-sx'), cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!D0.sinx; cb.addEventListener('change', function () { sinxAlmash(cb.checked); });
    sl.appendChild(cb); var st = el('span'); st.appendChild(el('b', '', 'Avtomatik sinxronlaş — barça dasturlarda', 'Автосинхронизация — во всех программах'));
    st.appendChild(el('span', 'hs-iz', 'Bitta sozlama: şu yerda yoqsangiz, WEFB ID’ga ulangan barça dasturlarda va kabinetda, hamma kompyuterda yoqiladi. Har bir özgariş Diskka özi yoziladi; boşqa kompyuterda WEFB ID bilan kirsangiz — hammasi özi keladi, faqat özgargan joylari yangilanadi.', 'Одна настройка: включите здесь — включится во всех программах, подключённых к WEFB ID, и в кабинете на всех компьютерах. Каждое изменение само записывается в Диск; войдёте на другом компьютере — всё придёт само, обновятся только изменённые места.'));
    sl.appendChild(st); q.appendChild(sl);
    // Telegram'ga oylik zaxira — ikkinçi, mustaqil nusxa (THTax korxonalari ma'lumoti, siqilgan arxiv)
    var tz = el('label', 'hs-dk-sx'), tc = document.createElement('input'); tc.type = 'checkbox'; tc.checked = !!D0.tgZaxira; tc.disabled = !D0.telegram;
    tc.addEventListener('change', function () { tc.disabled = true; sor('/hisob/tg-zaxira', { yoq: tc.checked }).then(function (j) { if (j._kod === 200 && j.disk) { DISK = j.disk; sxXabar(tc.checked ? (ru() ? 'Ежемесячная копия в Telegram включена — первая придёт в ближайшее время' : 'Telegram’ga oylik zaxira yoqildi — birinçisi tez orada keladi') : (ru() ? 'Ежемесячная копия в Telegram выключена' : 'Telegram’ga oylik zaxira öçirildi'), false, true); } else diskKarta(); }, function () { diskKarta(); }); });
    tz.appendChild(tc); var ts = el('span'); ts.appendChild(el('b', '', 'Har oy Telegram’ga zaxira nusxa', 'Ежемесячная копия в Telegram'));
    ts.appendChild(el('span', 'hs-iz', D0.telegram ? 'THE HISOBCHI Tax korxonalari ma’lumoti oyiga bir marta siqilgan arxiv bölib Telegram’ingizga keladi — Diskdan mustaqil ikkinçi nusxa. Tiklaş: THE HISOBCHI Tax → «Nusxadan tiklaş».' : 'Buning uçun avval «Asosiy» bölimidagi kiriş usullarida Telegram’ni ulang.', D0.telegram ? 'Данные организаций THE HISOBCHI Tax раз в месяц приходят в ваш Telegram сжатым архивом — вторая копия, независимая от Диска. Восстановление: THE HISOBCHI Tax → «Восстановить из копии».' : 'Для этого сначала подключите Telegram в способах входа раздела «Главная».'));
    tz.appendChild(ts); q.appendChild(tz);
    if (D0.sinx && D0.tayyor && !D0.ulangan) q.appendChild(el('p', 'hs-sx-x', 'Sinxronlaş yoqilgan, lekin Google Disk hali ulanmagan — yuqoridagi tugmani bir marta bosing.', 'Синхронизация включена, но Google Диск ещё не подключён — нажмите кнопку выше один раз.'));
    // Disk holati
    var dh = el('div', 'hs-dk-h');
    if (DK) {
      if (DK.joy && DK.joy.limit) {
        var b = Number(DK.joy.usage) || 0, l = Number(DK.joy.limit), f = Math.min(100, Math.round(b * 100 / l));
        var bar = el('div', 'hs-dk-bar' + (f >= 80 ? ' tola' : '')), ic = el('span'); ic.style.width = f + '%'; bar.appendChild(ic); dh.appendChild(bar);
        dh.appendChild(el('div', 'hs-iz', hajm(b) + ' / ' + hajm(l) + ' band (' + f + '%)' + (f >= 80 ? ' — Disk tölişiga oz qoldi: Google Diskdagi keraksiz fayllarni öçiring yoki joyni kengaytiring' : ''), 'занято ' + hajm(b) + ' из ' + hajm(l) + ' (' + f + '%)' + (f >= 80 ? ' — Диск почти заполнен: удалите ненужные файлы в Google Диске или расширьте место' : '')));
      }
      if (DK.guruh.length) {
        var tb = el('table', 'hs-dk-t'), hd = el('tr'); [ru() ? 'Программа' : 'Dastur', ru() ? 'Обновлено' : 'Yangilangan', ru() ? 'Файлов' : 'Fayllar', ru() ? 'Размер' : 'Hajmi'].forEach(function (v) { var th = el('th'); th.textContent = v; hd.appendChild(th); }); tb.appendChild(hd);
        DK.guruh.forEach(function (g) { var tr = el('tr'); [g.nom, vaqtS(g.vaqt), String(g.n), hajm(g.hajm)].forEach(function (v) { var td = el('td'); td.textContent = v; tr.appendChild(td); }); tb.appendChild(tr); });
        dh.appendChild(tb);
      } else dh.appendChild(el('p', 'hs-iz', 'Diskda hali TH ma’lumotlari yöq — sinxronlaş yoqilgandan keyin dasturlar özi yozadi.', 'В Диске пока нет данных TH — после включения синхронизации программы запишут сами.'));
    }
    if (DK_X) dh.appendChild(el('p', 'hs-sx-x xato', DK_X, DK_X));   // ikkala qiymat — sayt yozuvi (kirill/lotin) ögiriladi
    var kb = el('button', 'tugma kich', DK_ISH && DK ? 'Kuting…' : DK ? 'Yangilaş' : 'Disk holatini körish', DK_ISH && DK ? 'Подождите…' : DK ? 'Обновить' : 'Показать состояние Диска'); kb.type = 'button'; kb.disabled = DK_ISH; kb.addEventListener('click', dkKor); dh.appendChild(kb);
    q.appendChild(dh);
    if (eski) eski.replaceWith(q); else SX.appendChild(q);
  }
  function profSaqla() { if (!prof) return; prof.xizmatlar = xiz; prof.t = Date.now(); try { localStorage.setItem('thMen', JSON.stringify(prof)); } catch (e) {} if (window.thHisobYangila) window.thHisobYangila(); }
  function qurOl() { sor('/hisob/qurilmalar').then(function (j) { if (j._kod === 200) { qur = j; qurChiz(); holChiz(); } }).catch(function () {}); }
  function profOl() {
    return sor('/hisob/profil').then(function (j) {
      if (j._kod !== 200 || !j.profil || (men && j.profil.id !== men.id)) return;
      prof = j.profil; xiz = sarala(j.xizmatlar || []); if (j.shaxs) shx = j.shaxs; if (j.disk) DISK = j.disk;
      if (/[?&]h=1/.test(location.search)) { var k = xiz.filter(function (x) { return x.k === 'katalog'; })[0]; if (k && !k.yoq) { almash('katalog', true); location.hash = '#xizmatlar'; } else if (!location.hash) location.hash = '#xizmatlar'; }
      profSaqla(); boshChiz(); tezChiz(); xizChiz(); tarifChiz(); shaxsChiz(); holChiz(); if (window.thKabChiz) window.thKabChiz(); if (window.thDastur && window.thDastur.nozik) { var nz0 = nzOl(); if (nz0.pasport || nz0.jshshir) window.thDastur.nozik(nz0); } nzSinx();
    }).catch(function () {});
  }

  // ---- dastur kirişi (kompyuter dasturi yoki brauzer ilovasi)
  function dasturChiz(holat) {
    D.textContent = ''; if (!ILOVA) return; D.hidden = false;
    var nom = DNOM[DASTUR] || ULNOM || 'Dastur', q = el('div', 'qut hs-dk');
    if (holat === 'kir') { q.appendChild(el('h2', '', nom + '’ga kiriş', 'Вход в ' + nom)); q.appendChild(el('p', 'hy-izoh', 'Pastda WEFB ID bilan kiring — dastur özi davom etadi.', 'Войдите через WEFB ID ниже — программа продолжит сама.')); }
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
    rq.appendChild(el('h2', '', dn + ' WEFB ID’ingizga ulanmoqçi', dn + ' хочет подключиться к вашему WEFB ID'));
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
      rq.appendChild(el('h2', '', dn + ' WEFB ID’ingizga ulanmoqçi', dn + ' хочет подключиться к вашему WEFB ID'));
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

  // hisobdan çiqilsa yoki boşqa hisobga ötilsa: oldingi odamning rekvizitlari, Google Disk ruxsati va qurilmalari xotirada qolmaydi (2026-12-30)
  function tozala() { prof = null; xiz = null; qur = null; shx = null; DTOK = null; DISK = null; DK = null; DK_X = null; SX_XABAR = null; SX_ISH = false; BAL = null; katOch = false; SX.textContent = ''; SXB = null; }
  function holatQoy(m) {
    men = m;
    if (!men || (prof && prof.id !== men.id)) tozala();
    if (!men) { H.hidden = true; if (K.parentNode !== H.parentNode) H.parentNode.insertBefore(K, H.nextSibling); K.hidden = false; dasturChiz('kir'); if (!ILOVA) D.hidden = true; return; }
    if (ILOVA) { H.hidden = true; K.hidden = true; var hmy = document.getElementById('kab-hamyon'); if (hmy) hmy.hidden = true; dasturDavom(); return; }
    H.hidden = false; D.hidden = true; K.hidden = false;
    document.title = (ru() ? 'Личный кабинет' : document.documentElement.getAttribute('data-til') === 'en' ? 'Personal account' : (document.documentElement.lang === 'uz-Cyrl' && window.thKir ? window.thKir('Şaxsiy kabinet') : 'Şaxsiy kabinet')) + ' — WEFB ID';
    NB.boshqaruv.hidden = !(men.egasi || men.operator || (men.xodim && men.xodim.length));
    NB.jamoa.hidden = !men.egasi; NB.raqamlar.hidden = !men.egasi; NB.foydalanuvchilar.hidden = !men.egasi; NB.niknomlar.hidden = !men.egasi; NB.vip.hidden = !men.egasi; if (men.egasi) { jamoaOl(); raqamOl(); erOl(); nkOl(); vpOl(); } tkOl();
    if (!prof || prof.id !== men.id) prof = { id: men.id, ism: men.ism || men.nom || (men.tg_user ? '@' + men.tg_user : men.email), email: men.email, rasm: men.rasm, harf: ((men.ism || men.nom || men.email || men.tg_user || 'T')[0] || 'T').toUpperCase() };
    xiz = sarala(xiz || prof.xizmatlar || null);
    boshChiz(); tezChiz(); xizChiz(); tarifChiz(); qurChiz(); shaxsChiz(); holChiz(); bolimTanla();
    profOl().then(googleYangila); qurOl();
    var hm = document.getElementById('kab-hamyon'); if (hm && (hm.parentNode !== BOL.obuna || hm.nextSibling !== TRF)) BOL.obuna.insertBefore(hm, TRF);   // hamyon bölim boşida — balansdan kelgan odam darhol köradi
    if (window.thHisobYangila) window.thHisobYangila();
  }
  var oxirgiId;
  // server yoki tarmoq javob bermasa — böş sahifa emas, tuşunarli xabar (kabinet.js özi qayta urinadi)
  document.addEventListener('th-men-xato', function () {
    if (men) return; H.hidden = true; D.hidden = false; D.textContent = '';
    var q = el('div', 'qut hs-dk'); q.appendChild(el('h2', '', 'Serverga ulanib bölmadi', 'Не удалось подключиться к серверу'));
    q.appendChild(el('p', 'hy-izoh', 'Internet provayderingiz WEFB ID serveriga ulanişni vaqtinça uzib turibdi. Sahifani yopmang — u bir neça soniyada özi qayta urinadi.', 'Ваш интернет-провайдер временно обрывает соединение с сервером WEFB ID. Не закрывайте страницу — она сама повторит попытку через несколько секунд.'));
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
  document.addEventListener('th-men', function (e) { var m = e.detail || null; setTimeout(hbChiz, 0); var id = m ? m.id : null;
    if (!m && belgi() && oxirgiId === undefined) return;   // sahifa endi oçildi, hisob tekşirilmoqda — kiriş formasi miltillamasin
    if (m && id === oxirgiId) { men = m; NB.boshqaruv.hidden = !(men.egasi || men.operator || (men.xodim && men.xodim.length)); NB.jamoa.hidden = !men.egasi; NB.raqamlar.hidden = !men.egasi; NB.foydalanuvchilar.hidden = !men.egasi; NB.niknomlar.hidden = !men.egasi; NB.vip.hidden = !men.egasi; bolimTanla(); xizChiz(); return; } oxirgiId = id; holatQoy(m); });
  if (ILOVA && !belgi()) dasturChiz('kir');
  if (belgi()) { K.hidden = true; if (ILOVA) dasturChiz('jarayon'); else if (prof && prof.ism) { H.hidden = false; boshChiz(); bolimTanla(); } }   // kirgan foydalanuvçi uçun darhol (miltillamasin)
})();

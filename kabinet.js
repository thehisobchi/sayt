/* Xavfsizlik (2026-12-18): kabinet, boshqaruv va operator sahifalari begona sayt ichida (iframe) oçilmaydi — yaşirin bosiş (clickjacking) hujumidan himoya.
   Telegram mini-ilovasi (web.telegram.org) istisno. */
(function () {
  // WEFB ID (02.01.2027): yangi ruscha matnlarning inglizchasi (en.js umumiy lug'atiga qöşiladi)
  if (!window.thEnQosh) (function () {   // en.js keyin yuklansa — lug'at u işga tuşişidan OLDIN qöşiladi (to'liq iboralar ham ögiriladi, yarim tarjima bölmaydi)
    var Q = [], L = null;
    function qosh(o) { Object.keys(o).forEach(function (k) { L[k] = o[k]; if (k.trim() !== k) L[k.trim()] = String(o[k]).trim(); }); }
    function yangila() { try { if (window.thEnHammasi && (document.documentElement.getAttribute('data-til') === 'en' || window.TH_EN_FAOL === true)) window.thEnHammasi(); } catch (e) {} }
    if (window.TH_EN_LUG) L = window.TH_EN_LUG;
    else try { Object.defineProperty(window, 'TH_EN_LUG', { configurable: true, enumerable: true, get: function () { return L; }, set: function (v) { L = v || {}; Q.forEach(qosh); } }); } catch (e) {}
    window.thEnQosh = function (o) { Q.push(o); if (L) { qosh(o); yangila(); } };
  })();
  window.thEnQosh({ 'Вход через WEFB ID': 'Sign in with WEFB ID', 'Один WEFB ID — для всех сервисов и программ WEFB и THE HISOBCHI.': 'One WEFB ID for all WEFB and THE HISOBCHI services and programs.',
    'Пароль не нужен. При первом входе WEFB ID создаётся сам.': 'No password needed. Your WEFB ID is created automatically the first time you sign in.', 'Войдите через WEFB ID ниже — программа продолжит сама.': 'Sign in with WEFB ID below — the program will continue by itself.',
    ' хочет подключиться к вашему WEFB ID': ' wants to connect to your WEFB ID' }); try { if (window.top === window.self) return; var tg = /tgWebApp/.test(location.hash + location.search) || /(^|\.)telegram\.org$/.test((location.ancestorOrigins && location.ancestorOrigins[0] || document.referrer || '').replace(/^https?:\/\/([^\/:]+).*$/, '$1'));
  if (tg) return; document.documentElement.style.display = 'none'; try { window.top.location = window.location.href; } catch (e) {} } catch (e) {} })();
/* THE HISOBCHI sayti: mutaxassis kabineti (kabinet.html). sayt.js dan OLDIN ulanadi. Parol yo'q — kirish asosan Google orqali (Telegram — qo'shimcha usul). */
(function () {
  'use strict';
  var K = document.getElementById('kabinet'), S = window.TH_KABINET || {}, Y = (window.TH_HAMKOR || {}).yonalish || {};
  if (!K) return;
  var API = String(S.api || '').replace(/\/+$/, ''), men = null, arizalar = null, xabar = null, band = false;
  // dastur (THIjara, THTax…) öz oynasida kabinetni oçganda: bir martalik kod (?dk=) — oddiy sessiyaga almaşadi, kod manzildan darhol öçiriladi
  var DK = (location.search.match(/[?&]dk=([0-9a-f]{16,128})/) || [])[1];
  if (DK) {
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
    K.textContent = til() === 'ru' ? 'Кабинет открывается…' : 'Kabinet oçilmoqda…';
    var dkKir = function () {
      var f = window.thSor ? window.thSor('/hisob/kabinet-kirish', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kod: DK }) }) : fetch(API + '/hisob/kabinet-kirish', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kod: DK }) });
      f.then(function (r) { return r.json(); }).then(function (j) { if (j.belgi) { belgi(j.belgi); try { localStorage.removeItem('thMen'); } catch (e) {} } location.reload(); }, function () { location.reload(); });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dkKir); else dkKir();
    return;
  }
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  // operator paneli «Kiriş»ga yuborgan bölsa (?qayt=operator) — kirgaç özi panelga qaytadi; ruxsati yöq hisob kabinetda qoladi va sababi yoziladi
  function panelga() {
    if (/[?&]qayt=thchat\b/.test(location.search) && men) { location.replace('/thchat.html'); return true; }   // THE HISOBCHI Chat'dan kirişga kelgan
    if (/[?&]qayt=qonun\b/.test(location.search) && men) {   // qonun bölimidan kirişga kelgan — öqib turgan hujjatiga qaytadi (manzil doim şu sayt, faqat yöl olinadi)
      var qj = new URLSearchParams(location.search).get('joy') || '/'; location.replace('https://qonun.thehisobchi.uz' + (/^\/(?![\/\\])[\w\/#-]*$/.test(qj) ? qj : '/')); return true;
    }
    if (!/[?&]qayt=operator\b/.test(location.search) || !men) return false;
    if (men.operator) { location.replace('/operator.html'); return true; }
    xabar = ['Bu hisobda mijozlar murojaatlari paneliga ruxsat yöq. Ruxsatni sayt egasi «Jamoa» bölimida beradi.', 'У этого аккаунта нет доступа к панели обращений. Доступ даёт владелец сайта в разделе «Команда».'];
    return false;
  }
  function belgi(v) { try { if (v === undefined) return localStorage.getItem('thKab') || ''; if (v) localStorage.setItem('thKab', v); else localStorage.removeItem('thKab'); } catch (e) {} return v || ''; }
  function sor(yol, tana) {
    var o = { method: tana ? 'POST' : 'GET', headers: {} }; if (tana) { o.headers['content-type'] = 'application/json'; o.body = JSON.stringify(tana); }
    if (belgi()) o.headers.authorization = 'Bearer ' + belgi();
    return window.thSor(yol, o).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._kod = r.status; return j; }); });
  }
  var XATO = { google: ['Google orqali kirib bölmadi. Qayta urinib köring.', 'Не удалось войти через Google. Попробуйте ещё раз.'], telegram: ['Telegram orqali kirib bölmadi. Qayta urinib köring.', 'Не удалось войти через Telegram. Попробуйте ещё раз.'],
    band: ['Bu hisob boşqa kabinetga boğlangan.', 'Этот аккаунт уже привязан к другому кабинету.'], 'toliq-emas': ['Nomini yozing va kamida bitta xizmatni belgilang.', 'Укажите название и выберите хотя бы одну услугу.'], telefon: ['Telefon raqami notöğri. Masalan: +998 90 123 45 67', 'Неверный номер телефона. Например: +998 90 123 45 67'], tarmoq: ['Aloqa uzildi. Birozdan söng qayta urinib köring.', 'Нет связи. Попробуйте чуть позже.'] };
  function xato(k) { xabar = XATO[k] || XATO.tarmoq; band = false; chiz(); }
  function yukla(src, tayyor) { var s = document.createElement('script'); s.src = src; s.async = true; if (tayyor) s.onload = tayyor; document.head.appendChild(s); return s; }

  // ---- kirish tugmalari: maqsad 'kir' (kirish) yoki 'bogla' (ikkinchi usulni bog'lash / almashtirish)
  function googleTugma(joy, maqsad) {
    if (!S.google) return;
    function ochilmadi() { if (joy.querySelector('.g-yoq')) return; var x = el('p', 'izoh g-yoq', 'Google orqali kiriş hozir oçilmadi (internet yoki brauzer kengaytmasi tösgan bölişi mumkin). Sahifani yangilang yoki Telegram orqali kiring.', 'Вход через Google сейчас не открылся (возможно, мешает интернет или расширение браузера). Обновите страницу или войдите через Telegram.'); joy.appendChild(x); if (window.thXatoYoz) window.thXatoYoz('google gsi', 'yuklanmadi'); }
    function qoy() { if (!(window.google && window.google.accounts)) return ochilmadi(); window.google.accounts.id.initialize({ client_id: S.google, callback: function (r) { kirdi(maqsad, 'google', { credential: r.credential }); } });
      window.google.accounts.id.renderButton(joy, { theme: 'outline', size: 'large', shape: 'pill', text: maqsad === 'kir' ? 'signin_with' : 'continue_with', locale: til(), width: 300 }); }
    if (window.google && window.google.accounts) qoy(); else { var sc = yukla('https://accounts.google.com/gsi/client', qoy); sc.onerror = ochilmadi; }
  }
  // Telegram: bot orqali kirish — telefonda Telegram ilovasi o'zi ochiladi; botda «Start» bosilishi bilan sayt o'zi kiradi
  var tg = { kod: '', havola: '', vaqt: 0, maqsad: '', kutish: false, taymer: 0, olinmoqda: false };
  function tgKodOl(maqsad) {
    if (tg.olinmoqda) return; tg.olinmoqda = true;
    sor('/tg/boshla', { maqsad: maqsad }).then(function (j) { tg.olinmoqda = false; if (!j.kod) return; tg.kod = j.kod; tg.havola = j.havola; tg.vaqt = Date.now(); tg.maqsad = maqsad; chiz(); }).catch(function () { tg.olinmoqda = false; });
  }
  function tgTekshir() {
    if (!tg.kutish || !tg.kod) return;
    if (Date.now() - tg.vaqt > 10 * 60 * 1000) { tgToxta(); tg.kod = ''; chiz(); return; }
    sor('/tg/holat', { kod: tg.kod }).then(function (j) {
      if (j.kutish) return;
      tgToxta(); tg.kod = '';
      if (j.xato === 'eskirgan') { chiz(); return; }
      if (j.xato) return xato(j.xato);
      if (j.belgi) belgi(j.belgi); men = j.men; ochiq = ''; if (panelga()) return; if (men.egasi) arizaOl(); chiz();
    }).catch(function () {});
  }
  function tgToxta() { tg.kutish = false; if (tg.taymer) clearInterval(tg.taymer); tg.taymer = 0; }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) tgTekshir(); });
  var TELEFON = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (window.matchMedia && matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches);
  function tgBoshlaKut() { tg.kutish = true; if (!tg.taymer) tg.taymer = setInterval(tgTekshir, 2000); }
  function qrChiz(joy, matn) {
    function qoy() { try { joy.textContent = ''; new window.QRCode(joy, { text: matn, width: 176, height: 176, colorDark: '#2F3016', colorLight: '#ffffff', correctLevel: window.QRCode.CorrectLevel.M }); } catch (e) {} }
    if (window.QRCode) qoy(); else yukla('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js', qoy);
  }
  function telegramTugma(joy, maqsad) {
    if (!S.bot) return;
    var eski = !tg.kod || tg.maqsad !== maqsad || Date.now() - tg.vaqt > 8 * 60 * 1000;
    if (eski && !tg.kutish) { tg.kod = ''; tgKodOl(maqsad); }
    var bot = String(S.bot), start = tg.kod ? (tg.maqsad === 'tel' ? 't_' : 'k_') + tg.kod : '';   // telefon uchun bot «t_» kodini kutadi (avval «k_» ketib, raqam saqlanmas edi)
    var a = el('a', 'tgb');
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 13 1.4 11.5c-1-.3-1-1 .2-1.5l18.9-7.3c.9-.3 1.6.2 1.4 1.6z"/></svg>';
    var YOZ = { kir: ['Telegram orqali kiriş', 'Войти через Telegram'], bogla: ['Telegram orqali tasdiqlaş', 'Подтвердить через Telegram'], tel: ['Raqamni Telegram orqali ulaşiş', 'Передать номер через Telegram'] }[maqsad] || ['Telegram', 'Telegram'];
    a.appendChild(el('span', '', YOZ[0], YOZ[1]));
    if (!tg.kod) a.classList.add('kut');
    if (TELEFON) {   // telefonda: Telegram ilovasi to'g'ridan-to'g'ri ochiladi
      if (tg.kod) a.href = tg.havola;
      a.addEventListener('click', function (e) { if (!tg.kod) { e.preventDefault(); return; } tgBoshlaKut(); setTimeout(chiz, 50); });
    } else {         // kompyuterda: QR (telefon bilan skanerlash), kompyuterdagi Telegram yoki Telegram Web
      a.href = '#'; a.addEventListener('click', function (e) { e.preventDefault(); if (!tg.kod) return; tgBoshlaKut(); chiz(); });
    }
    joy.appendChild(a);
    if (!tg.kutish || !tg.kod) return;
    var k = el('div', 'tgkut');
    if (TELEFON) {
      k.appendChild(maqsad === 'tel' ? el('p', '', 'Telegram oçildi. Botda «Start», keyin «📱 Raqamni ulaşiş» tugmasini bosing — raqam özi saqlanadi.', 'Telegram открыт. Нажмите в боте «Start», затем «📱 Поделиться номером» — номер сохранится сам.') : el('p', '', 'Telegram oçildi. «Start» ni bosing — sayt özi kiradi.', 'Telegram открыт. Нажмите «Start» — сайт войдёт сам.'));
    } else {
      var qr = el('div', 'tgqr'), qj = el('div', 'tgqrr'); qr.appendChild(qj); qrChiz(qj, tg.havola);
      var yo = el('div', 'tgyol');
      yo.appendChild(el('b', '', 'Telefoningiz kamerasi bilan skanerlang', 'Отсканируйте камерой телефона'));
      yo.appendChild(maqsad === 'tel' ? el('p', '', 'Telegram oçiladi: «Start», keyin «📱 Raqamni ulaşiş» ni bosing — raqam özi saqlanadi.', 'Откроется Telegram: нажмите «Start», затем «📱 Поделиться номером» — номер сохранится сам.') : el('p', '', 'Telegram oçiladi: «Start» ni bosing — bu sahifa özi kiradi.', 'Откроется Telegram: нажмите «Start» — эта страница войдёт сама.'));
      yo.appendChild(el('p', 'eslat', 'Yoki şu kompyuterda oçing:', 'Или откройте на этом компьютере:'));
      var l1 = el('a', 'kich t2', 'Telegram dasturida', 'В приложении Telegram'); l1.href = 'tg://resolve?domain=' + bot + '&start=' + start;
      var l2 = el('a', 'kich', 'Telegram Web’da', 'В Telegram Web'); l2.href = 'https://web.telegram.org/k/#?tgaddr=' + encodeURIComponent('tg://resolve?domain=' + bot + '&start=' + start); l2.target = '_blank'; l2.rel = 'noopener';
      var ly = el('div', 'tgl'); ly.appendChild(l1); ly.appendChild(l2); yo.appendChild(ly);
      qr.appendChild(yo); k.appendChild(qr);
    }
    var q = el('button', 'kich', 'Bekor qiliş', 'Отмена'); q.type = 'button'; q.addEventListener('click', function () { tgToxta(); tg.kod = ''; chiz(); }); k.appendChild(q);
    joy.appendChild(k);
  }
  function kirdi(maqsad, usul, tana) {
    band = true; xabar = null;
    sor('/' + maqsad + '/' + usul, tana).then(function (j) { band = false; if (j.xato) return xato(j.xato); if (j.belgi) belgi(j.belgi); men = j.men; ochiq = ''; if (panelga()) return; if (men.egasi) arizaOl(); chiz(); }).catch(function () { xato('tarmoq'); });
  }
  function arizaOl() { sor('/admin/arizalar').then(function (j) { arizalar = j.arizalar || []; chiz(); }).catch(function () {}); }

  var mutOch = false;   // foydalanuvchi «Mutaxassis sifatida qo'shilish»ni bosganmi
  var ochiq = '';   // qaysi kirish usuli hozir bog'lanmoqda/almashtirilmoqda
  function telKor(t) { var d = String(t || '').replace(/\D/g, ''); return d.length === 12 ? '+' + d.slice(0, 3) + ' ' + d.slice(3, 5) + ' ' + d.slice(5, 8) + ' ' + d.slice(8, 10) + ' ' + d.slice(10) : (t || ''); }
  function telQator() {
    var q = el('div', 'usul'); q.appendChild(el('span', 'n', 'Telefon', 'Телефон')); q.appendChild(el('span', 'q', men.telefon ? telKor(men.telefon) : '—'));
    if (men.telefon) q.appendChild(el('span', 'ok', '✓ Tasdiqlangan', '✓ Подтверждён'));
    if (ochiq === 'tel') { var j = el('span', 'kjoy'); q.appendChild(j); telegramTugma(j, 'tel'); }
    else {
      var b = el('button', 'kich' + (men.telefon ? '' : ' t2'), men.telefon ? 'Yangilaş' : 'Telegram orqali ulaşiş', men.telefon ? 'Обновить' : 'Передать через Telegram'); b.type = 'button'; b.addEventListener('click', function () { ochiq = 'tel'; chiz(); }); q.appendChild(b);
      if (men.telefon) { var d = el('button', 'kich', 'Öçiriş', 'Удалить'); d.type = 'button'; d.addEventListener('click', function () { band = true; sor('/men/tel-ochir', {}).then(function (j) { band = false; if (j.xato) return xato(j.xato); men = j.men; chiz(); }).catch(function () { xato('tarmoq'); }); }); q.appendChild(d); }
    }
    return q;
  }
  function usulQator(nomi, bor, qiymat, usul) {
    var q = el('div', 'usul'); q.appendChild(el('span', 'n', nomi)); q.appendChild(el('span', 'q', qiymat || '—'));
    q.appendChild(bor ? el('span', 'ok', '✓ Tasdiqlangan', '✓ Подтверждён') : el('span', 'yoq', 'Tasdiqlanmagan', 'Не подтверждён'));
    if (ochiq === usul) { var j = el('span', 'kjoy'); q.appendChild(j); (usul === 'google' ? googleTugma : telegramTugma)(j, 'bogla'); }
    else { var b = el('button', 'kich' + (bor ? '' : ' t2'), bor ? 'Özgartiriş' : 'Tasdiqlaş', bor ? 'Изменить' : 'Подтвердить'); b.type = 'button'; b.addEventListener('click', function () { ochiq = usul; chiz(); }); q.appendChild(b); }
    return q;
  }
  var TURLAR = [['YaTT', 'ИП'], ['MChJ', 'ООО'], ['Jismoniy şaxs', 'Физическое лицо'], ['Öz-özini band qilgan', 'Самозанятый']];
  var SHAHARLAR = [['Toshkent şahri', 'г. Ташкент'], ['Toshkent viloyati', 'Ташкентская обл.'], ['Andijon', 'Андижан'], ['Buxoro', 'Бухара'], ['Farğona', 'Фергана'], ['Jizzax', 'Джизак'], ['Xorazm', 'Хорезм'], ['Namangan', 'Наманган'], ['Navoiy', 'Навои'], ['Qaşqadaryo', 'Кашкадарья'], ['Qoraqalpoğiston', 'Каракалпакстан'], ['Samarqand', 'Самарканд'], ['Sirdaryo', 'Сырдарья'], ['Surxondaryo', 'Сурхандарья']];
  // bazadagi qiymat ('MChJ') o'zgarmaydi — faqat ko'rinishi yangi alifboda (MÇJ)
  function yk(v) { return String(v).replace(/\bMChJ\b/g, 'MÇJ'); }
  function royxatMaydon(nomi_uz, nomi_ru, kalit, ROY) {
    var l = el('label', ''); l.appendChild(el('span', '', nomi_uz, nomi_ru)); var s = document.createElement('select'); var o = el('option', '', 'Tanlang', 'Выберите'); o.value = ''; s.appendChild(o);
    ROY.forEach(function (r) { var q = el('option', '', yk(r[0]), r[1]); q.value = r[0]; if (men[kalit] === r[0]) q.selected = true; s.appendChild(q); });
    if (men[kalit] && !ROY.some(function (r) { return r[0] === men[kalit]; })) { var e = el('option', '', men[kalit]); e.value = men[kalit]; e.selected = true; s.appendChild(e); }
    s.addEventListener('change', function () { men[kalit] = s.value; var r = ROY.filter(function (x) { return x[0] === s.value; })[0]; men[kalit + '_ru'] = r ? r[1] : s.value; });
    l.appendChild(s); return l;
  }
  function maydon(nomi_uz, nomi_ru, kalit, keng) { var l = el('label', keng ? 'keng' : ''); l.appendChild(el('span', '', nomi_uz, nomi_ru)); var i = document.createElement('input'); i.type = 'text'; i.maxLength = 80; i.value = men[kalit] || ''; i.setAttribute('data-k', kalit); i.addEventListener('input', function () { men[kalit] = i.value; }); l.appendChild(i); return l; }
  // ---- hamkorlar boti: mijozlar hamkorga şu bot orqali yozadi (raqam va Telegram hisobi ikki tomonga ham körinmaydi)
  var hbKut = null, hbUzildi = false;
  // «Asosiy» bölimida doim köz oldida (kabinet-hisob.js qöyadi): bot nomi — havola (Bratan, 2026-12-30: avval yopiq anketa içida edi, hech kim topmasdi)
  function hbQator() {
    var d = el('div', 'hol elon hb-k' + (men.hb ? ' yx' : '')), t = el('div', 'hb-m');
    t.appendChild(el('b', '', 'Mijozlar bilan yozişuv', 'Переписка с клиентами'));
    t.appendChild(men.hb ? el('span', '', '✓ Bot ulangan. Mijozlar xabari Telegram’dagi şu botga keladi:', '✓ Бот подключён. Сообщения клиентов приходят в этот бот в Telegram:')
      : el('span', '', 'Mijozlar xabari sizga hali yetmaydi. Şu botni bir marta ulang:', 'Сообщения клиентов до вас пока не доходят. Подключите этот бот — один раз:'));
    var ha = el('a', 'hb-h'); ha.href = 'https://t.me/TheHisobchiHamkorBot' + (men.hb ? '' : '?start=ulan'); ha.target = '_blank'; ha.rel = 'noopener'; ha.textContent = '@TheHisobchiHamkorBot'; ha.setAttribute('data-asl', ''); ha.setAttribute('translate', 'no');
    if (!men.hb) ha.addEventListener('click', function (e) { e.preventDefault(); b.click(); });   // havola ham tugma kabi: şaxsiy ulaş havolasi bilan oçiladi
    t.appendChild(ha);
    if (men.hb && men.hb_nom) { var tn = el('span', 'hb-t', 'Ulangan Telegram: ', 'Подключённый Telegram: '), tb = el('b'); tb.textContent = men.hb_nom; tb.setAttribute('data-asl', ''); tb.setAttribute('translate', 'no'); tn = [tn, tb]; var tq = el('div', 'hb-t'); tn.forEach(function (x) { tq.appendChild(x); }); t.appendChild(tq); }
    d.appendChild(t);
    if (men.hb) {
      var o = el('a', 'tugma asosiy kich-t', 'Botni oçiş', 'Открыть бот'); o.href = ha.href; o.target = '_blank'; o.rel = 'noopener';
      var am = el('div', 'hb-am'), uz = el('button', 'kich', 'Botdan uziş', 'Отключить бот'); uz.type = 'button'; am.appendChild(o); am.appendChild(uz); d.appendChild(am);
      uz.addEventListener('click', function () {   // sahifa içida söraladi — brauzer oynasi çiqmaydi
        am.textContent = ''; am.className = 'hb-am hb-sor';
        am.appendChild(el('span', '', 'Bot şu Telegram’dan uzilsinmi? Qayta ulamaguningizça mijozlar xabari sizga yetmaydi. E’loningiz saytda qoladi.', 'Отключить бот от этого Telegram? Пока не подключите снова, сообщения клиентов до вас доходить не будут. Объявление останется на сайте.'));
        var h = el('button', 'tugma asosiy kich-t', 'Ha, uzilsin', 'Да, отключить'), y = el('button', 'kich', 'Bekor qiliş', 'Отмена'); h.type = y.type = 'button'; am.appendChild(h); am.appendChild(y); y.focus();
        y.addEventListener('click', chiz);
        h.addEventListener('click', function () { h.disabled = y.disabled = true; sor('/hb/uzish', {}).then(function (j) { if (!j.men) return xato(j.xato || 'tarmoq'); men.hb = false; men.hb_nom = ''; hbUzildi = true; chiz(); }).catch(function () { h.disabled = y.disabled = false; xato('tarmoq'); }); });
      });
      d.appendChild(el('small', '', 'Javob beriş uçun mijoz xabariga «Ответить» qilib yozing. Raqamingiz mijozga körinmaydi.', 'Чтобы ответить, нажмите «Ответить» на сообщении клиента. Ваш номер клиенту не виден.'));
      return d;
    }
    var b = el('button', 'tugma asosiy kich-t', 'Botni ulaş', 'Подключить бот'); b.type = 'button';
    b.addEventListener('click', function () {
      var tgw = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData ? window.Telegram.WebApp : null;
      var w = tgw ? null : window.open('about:blank', '_blank');   // oyna bosiş paytida oçiladi — brauzer bloklamasin
      b.disabled = true;
      sor('/hb/ulash', {}).then(function (j) {
        b.disabled = false;
        if (!j.havola) { if (w) w.close(); return xato(j.xato || 'tarmoq'); }
        if (tgw) tgw.openTelegramLink(j.havola); else if (w) w.location.href = j.havola; else location.href = j.havola;
        hbKuz();
      }).catch(function () { b.disabled = false; if (w) w.close(); xato('tarmoq'); });
    });
    d.appendChild(b);
    if (hbUzildi) d.appendChild(el('small', '', '✓ Bot uzildi. Boşqa Telegram’ga ulaş uçun avval Telegram ilovasida öşa hisobni tanlang, keyin «Botni ulaş» tugmasini bosing.', '✓ Бот отключён. Чтобы подключить другой Telegram, сначала выберите нужный аккаунт в приложении Telegram, затем нажмите «Подключить бот».'));
    d.appendChild(el('small', '', 'Telegram oçiladi — «Start» tugmasini bosing. Mijozning raqami sizga, sizniki mijozga körinmaydi.', 'Откроется Telegram — нажмите «Старт». Номер клиента не виден вам, ваш — клиенту.'));
    return d;
  }
  // THE HISOBCHI Chat: yozişuvlar ilovasiga kiriş (hozirça sinovda — faqat ruxsati borlarga körinadi)
  window.thChatQator = function () {
    if (!men || !men.chat) return null; var n = men.chat.yangi, d = el('div', 'hol elon hb-k yx'), t = el('div', 'hb-m'), b = el('b'); b.textContent = 'THE HISOBCHI Chat'; b.setAttribute('data-asl', ''); b.setAttribute('translate', 'no'); t.appendChild(b);
    t.appendChild(n ? el('span', '', 'Yangi xabarlar bor: ' + n, 'Есть новые сообщения: ' + n) : el('span', '', 'Mijoz va mutaxassis yozişuvlari şu yerda.', 'Переписка клиентов и специалистов — здесь.')); d.appendChild(t);
    var a = el('a', 'tugma asosiy kich-t', 'Yozişuvlarni oçiş', 'Открыть переписку'); a.href = '/thchat.html'; d.appendChild(a); return d;
  };
  window.thHbQator = function () { return men && !men.egasi ? hbQator() : null; };
  function hbKuz() {   // ulanganini kutiş: 3 daqiqagaça har 3 soniyada
    if (hbKut) clearInterval(hbKut); var n = 0;
    hbKut = setInterval(function () { if (++n > 60) return clearInterval(hbKut); sor('/men').then(function (j) { if (j.men && j.men.hb) { clearInterval(hbKut); men = j.men; chiz(); } }).catch(function () {}); }, 3000);
  }
  // THE HISOBCHI hisobi qobig'i (kabinet-hisob.js): «Kiriş usullari» (A), «Boşqaruv» (B) alohida bölimlarda; katalog anketasi — «Xizmatlarim» ichida
  var A = document.getElementById('kab-usul'), B = document.getElementById('kab-boshqaruv'), QOBIQ = !!A;
  function xabarBer() { try { document.dispatchEvent(new CustomEvent('th-men', { detail: men })); } catch (e) {} }
  window.thKabChiq = function () { belgi(''); men = null; arizalar = null; xabar = null; mutOch = false; chiz(); };
  function chiz() { chiz0(); xabarBer(); }
  function chiz0() {
    var HK = /[?&]h=1/.test(location.search);   // hamkor sifatida kelgan (bosh sahifa «Men mutaxassisman»)
    K.textContent = ''; if (A) A.textContent = ''; if (B) B.textContent = '';
    if (!men || !QOBIQ) K.appendChild(el('h1', '', men ? 'Kabinetim' : (HK ? 'Xizmatlaringizni taklif qiling' : 'WEFB ID bilan kiriş'), men ? 'Мой кабинет' : (HK ? 'Предложите свои услуги' : 'Вход через WEFB ID'))); if (!men && !HK) K.lastChild.setAttribute('data-en', 'Sign in with WEFB ID');
    if (!API) { K.appendChild(el('p', 'izoh', 'Kiriş tez orada işga tuşadi. Hozirça savollaringizni Telegram orqali yozing.', 'Вход скоро заработает. Пока пишите свои вопросы в Telegram.'));
      var a = el('a', 'tugma asosiy'); a.href = 'https://t.me/TheHisobchiAloqaBot?start=sayt'; a.target = '_blank'; a.rel = 'noopener'; a.appendChild(el('span', '', 'Telegram orqali yoziş', 'Написать в Telegram')); K.appendChild(a); return; }
    if (xabar) K.appendChild(el('div', 'hol xt', xabar[0], xabar[1]));
    if (!men) {   // ---- kirish sahifasi
      if (HK) { var qd = el('ol', 'hqadam'); [['Google orqali kiring','Войдите через Google'],['Xizmatingiz haqida qisqa yozing','Коротко опишите свою услугу'],['Mijozlar sizni özi topadi','Клиенты найдут вас сами']].forEach(function (x) { qd.appendChild(el('li', '', x[0], x[1])); }); K.appendChild(qd); }
      else { K.appendChild(el('p', 'izoh', 'Bitta WEFB ID — «WEFB»ning barça sayt, dastur va yönalişlari uçun.', 'Один WEFB ID — для всех сайтов, программ и направлений WEFB.')); K.lastChild.setAttribute('data-en', 'One WEFB ID for every WEFB site, program and direction.'); }
      var k = el('div', 'kir'), g = el('div', 'kjoy kgoogle'); k.appendChild(g); K.appendChild(k); googleTugma(g, 'kir');
      if (!S.google) telegramTugma(g, 'kir');
      else {   // Telegram — qo'shimcha usul (asosiysi Google, Bratan qarori 2026-12-10)
        var bq = el('div', 'kboshqa');
        if (ochiq === 'tgkir') { var tj = el('div', 'kjoy'); bq.appendChild(tj); telegramTugma(tj, 'kir'); }
        else { var tb = el('button', 'kich', 'Boşqa usul: Telegram orqali kiriş', 'Другой способ: войти через Telegram'); tb.type = 'button'; tb.addEventListener('click', function () { ochiq = 'tgkir'; chiz(); }); bq.appendChild(tb); }
        K.appendChild(bq);
      }
      K.appendChild(el('p', 'eslat', 'Parol kerak emas. Birinçi marta kirsangiz, WEFB ID özi yaratiladi.', 'Пароль не нужен. При первом входе WEFB ID создаётся сам.')); K.lastChild.setAttribute('data-en', 'No password needed. Your WEFB ID is created automatically the first time you sign in.');
      var mx = el('a', 'eslat', 'Maxfiylik siyosati', 'Политика конфиденциальности'); mx.href = 'maxfiylik.html'; K.appendChild(mx); var hof = el('a', 'eslat', 'Mutaxassislar uçun ommaviy oferta', 'Публичная оферта для специалистов'); hof.href = 'hamkor-oferta.html'; K.appendChild(el('br')); K.appendChild(hof); return;
    }
    var mutBor = QOBIQ ? window.thKatalogYoq === true : (men.egasi || men.holat !== 'qoralama' || (men.xizmatlar && men.xizmatlar.length) || mutOch);
    var H = { qoralama: ['Ma’lumotlaringizni töldirib, yuboring.', 'Заполните данные и отправьте.'], kutmoqda: ['⏳ Anketangiz sayt egasiga körib çiqiş uçun yuborildi. Tasdiqlangaç, tanlagan xizmatlaringiz sahifasida paydo bölasiz.', '⏳ Анкета отправлена владельцу сайта на проверку. После подтверждения вы появитесь на страницах выбранных услуг.'],
      tasdiq: (men.egasi || men.telegram) ? ['✓ Tasdiqlangan. Siz saytda körinasiz.', '✓ Подтверждено. Вы видны на сайте.'] : ['✓ Tasdiqlangan.', '✓ Подтверждено.'], toxtatilgan: ['⏸ Profilingiz vaqtinça töxtatilgan: e’lon saytda körinmaydi va yangi arizalarni oça olmaysiz. Ma’lumotlaringiz va balansingiz saqlanadi. Tekşiruv yakunlangaç, profil qayta tiklanadi.', '⏸ Ваш профиль временно приостановлен: объявление не видно на сайте, и вы не можете открывать новые заявки. Данные и баланс сохранены. После проверки профиль будет восстановлен.'], rad: ['Anketa qabul qilinmadi. Ma’lumotni tuzatib, qayta yuboring.', 'Анкета не принята. Исправьте данные и отправьте снова.'] }[men.holat] || null;
    if (H && mutBor) { var hb = el('div', 'hol' + (men.holat === 'tasdiq' ? ' yx' : ''), H[0], H[1]); if (men.sabab && men.holat !== 'tasdiq' && men.holat !== 'toxtatilgan') hb.appendChild(el('div', 'hol-sabab', 'Sabab: ' + men.sabab, 'Причина: ' + men.sabab)); K.appendChild(hb); }
    // e'lon muddati: 30 kun ichida yangilanmasa katalogdan yashiriladi (sayt egasi bundan ozod)
    if (men.holat === 'tasdiq' && !men.egasi && men.muddat) {
      var tug = men.muddat <= Date.now(), sana = new Date(men.muddat), ss = ('0' + sana.getDate()).slice(-2) + '.' + ('0' + (sana.getMonth() + 1)).slice(-2) + '.' + sana.getFullYear();
      var mq = el('div', 'hol elon' + (tug ? ' xt' : (men.muddat - Date.now() < 3 * 864e5 ? ' tez' : '')));
      mq.appendChild(el('span', '', tug ? 'E’loningiz muddati tugagan, u hozir saytda körinmayapti.' : (men.telegram ? 'E’loningiz ' + ss + ' gaça saytda turadi.' : 'E’lon muddati: ' + ss + ' gaça.'), tug ? 'Срок объявления истёк, сейчас его не видно на сайте.' : (men.telegram ? 'Объявление на сайте до ' + ss + '.' : 'Срок объявления — до ' + ss + '.')));
      var yb = el('button', 'tugma asosiy kich-t', 'Yangilaş', 'Обновить'); yb.type = 'button'; yb.disabled = band;
      yb.addEventListener('click', function () { band = true; yb.disabled = true; sor('/yangila', {}).then(function (j) { band = false; if (j.xato) return xato(j.xato); men = j.men; chiz(); }); });
      mq.appendChild(yb); mq.appendChild(el('small', '', 'Bir marta bossangiz, e’lon yana 30 kun saytda turadi.', 'Одно нажатие — и объявление ещё 30 дней на сайте.')); K.appendChild(mq);
    }
    // Google orqali kirgan, lekin Telegram ulanmagan mutaxassis: karta tasdiqlansa ham saytda çiqmaydi — buni anketa yuborişdan oldin ham oçiq aytamiz (2026-12-18)
    if (!men.egasi && !men.telegram && (men.holat !== 'qoralama' || HK)) K.appendChild(el('div', 'hol', men.holat === 'tasdiq' ? 'E’loningiz tasdiqlangan, lekin saytda hali körinmayapti: Telegramni ulang. Mijozlar sizga Telegram orqali yozadi, yangi arizalar ham Telegramga keladi.' : 'Muhim: e’loningiz saytda çiqişi uçun «Asosiy» bölimida Telegramni ulang. Mijozlar sizga Telegram orqali yozadi, yangi arizalar ham Telegramga keladi.', men.holat === 'tasdiq' ? 'Объявление одобрено, но пока не видно на сайте: подключите Telegram. Клиенты пишут вам в Telegram, новые заявки тоже приходят в Telegram.' : 'Важно: чтобы объявление появилось на сайте, подключите Telegram в разделе «Главная». Клиенты пишут вам в Telegram, новые заявки тоже приходят в Telegram.'));
    if (!QOBIQ && !men.egasi && men.holat !== 'qoralama') K.appendChild(hbQator());   // mijozlar bilan yozişma — @TheHisobchiHamkorBot
    var q1 = el('div', 'qut'); q1.appendChild(el('h2', '', QOBIQ ? 'Kiriş usullari' : 'Hisobim', QOBIQ ? 'Способы входа' : 'Мой аккаунт'));
    if (QOBIQ && men.google) q1.appendChild(usulQator('Google', true, men.email, 'google'));
    q1.appendChild(usulQator('Telegram', men.telegram, men.tg_user ? '@' + men.tg_user : '', 'telegram'));
    q1.appendChild(telQator());
    (QOBIQ ? A : K).appendChild(q1); q1.appendChild(el('p', 'eslat', 'Saytga Google yoki Telegram orqali kirasiz. Telefon raqami esa Telegram orqali ulaşiladi — şunda u sizniki ekani tasdiqlanadi. Raqam saytda faqat «Raqamni körsatiş» bosilganda körinadi.', 'Вы входите на сайт через Google или Telegram. А номер телефона передаётся через Telegram — так подтверждается, что он ваш. На сайте номер виден только после нажатия «Показать номер».'));
    if (!mutBor && QOBIQ) { adminChiz(); return; }   // katalog xizmati öçiq — anketa körinmaydi (yoqiş «Xizmatlarim»da)
    if (!mutBor) {
      var mq = el('div', 'qut mut'), mc = el('div'); mc.appendChild(el('h2', '', 'Xizmat körsatasizmi?', 'Оказываете услуги?'));
      mc.appendChild(el('p', 'eslat', 'Xizmatlaringizni bepul taklif qiling — mijozlar sizga Telegram orqali töğridan-töğri yozadi.', 'Разместите услугу в разделе «Услуги» бесплатно — клиенты напишут вам напрямую в Telegram.'));
      var mb = el('button', 'tugma asosiy', 'Xizmatlaringizni taklif qiling', 'Предложите свои услуги'); mb.type = 'button'; mb.addEventListener('click', function () { mutOch = true; chiz(); });
      mq.appendChild(mc); mq.appendChild(mb); K.appendChild(mq);
      var pc = el('div', 'past'), cb = el('button', 'kich', 'Çiqiş', 'Выйти'); cb.type = 'button'; cb.addEventListener('click', function () { belgi(''); men = null; arizalar = null; xabar = null; mutOch = false; chiz(); }); pc.appendChild(cb); K.appendChild(pc);
      return;
    }
    // e'lon rasmi: tanlangan rasm sayt tomonidan moslanadi va siqiladi (elon-rasm.js), darhol saqlanadi — «Saqlaş va yuboriş» shart emas
    function rasmQator() {
      var q = el('div', 'er-qator'), av = el('div', 'kq-av er-av', String(men.nom || men.ism || 'T').charAt(0).toUpperCase()), t = el('div', 'er-t'), h = el('p', 'eslat', 'E’londa nomingiz yonida turadi: logotip yoki suratingiz. Istalgan hajmdagi rasmni tanlang — sayt uni özi moslaydi va siqadi.', 'Стоит рядом с названием в объявлении: логотип или ваше фото. Выберите изображение любого размера — сайт сам подгонит и сожмёт его.'), b = el('div', 'er-b'), xt = el('p', 'er-x');
      if (window.thElonRasmQoy) window.thElonRasmQoy(av, men.elon_rasm); av.setAttribute('data-asl', '');
      var f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.hidden = true;
      var qo = el('button', 'kich', men.elon_rasm ? 'Rasmni almaştiriş' : 'Rasm qöyiş', men.elon_rasm ? 'Заменить фото' : 'Добавить фото'), oc = el('button', 'kich xavf-ch', 'Öçiriş', 'Удалить'); qo.type = oc.type = 'button'; oc.hidden = !men.elon_rasm;
      var XR = { ochilmadi: ['Bu fayl rasm sifatida oçilmadi. JPG, PNG yoki WebP rasm tanlang.', 'Не удалось открыть файл как изображение. Выберите JPG, PNG или WebP.'], 'rasm-mos-emas': ['Bu rasm e’longa mos emas. Logotip yoki öz suratingizni qöying; pasport va bank kartasi surati mumkin emas.', 'Это изображение не подходит. Поставьте логотип или своё фото; снимки паспорта и банковской карты нельзя.'], kop: ['Bugun rasm köp marta almaştirildi. Ertaga urinib köring.', 'Сегодня фото меняли слишком много раз. Попробуйте завтра.'], tarmoq: ['Rasm saqlanmadi. Internetni tekşirib, qayta urinib köring.', 'Фото не сохранилось. Проверьте интернет и попробуйте ещё раз.'] };
      function xat(k) { xt.textContent = ''; var x = XR[k] || XR.tarmoq; xt.appendChild(el('span', '', x[0], x[1])); qo.disabled = oc.disabled = false; }
      function yubor(yol, tana) {
        qo.disabled = oc.disabled = true; xt.textContent = ''; xt.appendChild(el('span', 'er-kut', 'Saqlanyapti…', 'Сохраняется…'));
        sor(yol, tana).then(function (j) { if (!j.ok) return xat(j.xato); men.elon_rasm = j.elon_rasm || ''; q.parentNode.replaceChild(rasmQator(), q); }).catch(function () { xat('tarmoq'); });
      }
      qo.addEventListener('click', function () { f.click(); });
      f.addEventListener('change', function () { var x = f.files && f.files[0]; f.value = ''; if (!x || !window.thElonRasm) return; xt.textContent = ''; window.thElonRasm(x, til(), function (d, bekor, k) { if (d) yubor('/men/rasm', { rasm: d }); else if (k) xat(k); }); });
      oc.addEventListener('click', function () { yubor('/men/rasm-ochir', {}); });
      b.appendChild(qo); b.appendChild(oc); t.appendChild(b); t.appendChild(h); xt.setAttribute('role', 'status'); t.appendChild(xt); q.appendChild(av); q.appendChild(t); q.appendChild(f); return q;
    }
    // saqlangan matnning avtomatik tarjimasi (server tarjima qiladi; matn o'zgarsa yashiriladi)
    var TJ = men.tarjima || {};
    // til serverda matnning o'zidan aniqlanadi (tj.til: uz, oz — kirill o'zbekcha, ru, rl — lotin harfli ruscha, en); odam yozganidan boshqa hamma tildagisi ko'rsatiladi
    function tarjKor(tj, asl) {
      if (!tj || !asl) return null;
      var t = tj.til || (/[\u0400-\u04FF]/.test(asl) ? 'ru' : 'uz'), q = el('small', 'tarj'), n = 0; q.style.fontWeight = '400';
      [['uz', 'Özbekça', 'На узбекском'], ['ru', 'Rusça', 'На русском'], ['en', 'Inglizça', 'На английском']].forEach(function (x) {
        var m = tj[x[0]]; if (x[0] === 'uz' && m && document.documentElement.lang === 'uz-Cyrl' && window.thKir) m = window.thKir(m);   // kirill rejimida o'zbekchasi ham kirillda
        if (!m || t === x[0] || m === asl) return;
        if (tj.chala && (x[0] === 'ru') !== /[\u0400-\u04FF]/.test(tj[x[0]])) return;   // hali tarjima bo'lmagan matn tarjima deb ko'rsatilmaydi
        var d = el('span', 'tarj-q'); d.style.display = 'block'; if (n) d.style.marginTop = '5px'; d.appendChild(el('b', '', x[1], x[2])); d.appendChild(document.createTextNode(': ')); var s = el('span', '', m); s.setAttribute('data-asl', ''); s.lang = x[0]; s.style.fontWeight = '400'; d.appendChild(s); q.appendChild(d); n++;
      });
      if (tj.chala) { var tq = el('span', 'tarj-q', 'Tarjima hali tayyor emas. Sayt uni bir necha soat içida özi tayyorlaydi.', 'Перевод ещё не готов. Сайт подготовит его сам в течение нескольких часов.'); tq.style.display = 'block'; q.appendChild(tq); n++; }
      return n ? q : null;
    }
    function tarjUla(w, ta, tj) { var asl = ta.value, k = tarjKor(tj, asl); if (!k) return; w.appendChild(k); ta.addEventListener('input', function () { k.style.display = ta.value === asl ? '' : 'none'; }); }
    var q2 = el('div', 'qut'); q2.appendChild(el('h2', '', 'Ma’lumotlarim', 'Мои данные')); var m = el('div', 'may'); q2.appendChild(rasmQator());
    m.appendChild(maydon('Nomi', 'Название', 'nom'));
    m.appendChild(royxatMaydon('Turi', 'Тип', 'tur', TURLAR));
    m.appendChild(royxatMaydon('Şahar (viloyat)', 'Город (область)', 'shahar', SHAHARLAR));
    var dl = el('label', 'keng'); dl.appendChild(el('span', '', 'Umumiy tavsif', 'Общее описание')); var da = document.createElement('textarea'); da.maxLength = 160; da.rows = 3; da.value = men.tavsif || ''; da.placeholder = (/^(ru|en)$/.test(document.documentElement.lang)) ? 'Например: бухгалтерия для ИП и небольших ООО, 8 лет опыта.' : 'Masalan: YaTT va kiçik MÇJlar uçun buxgalteriya, 8 yillik tajriba.';
    var dc = el('small', 'kich-izoh', (men.tavsif || '').length + ' / 160'); da.addEventListener('input', function () { men.tavsif = da.value; dc.textContent = da.value.length + ' / 160'; }); dl.appendChild(da); dl.appendChild(dc); tarjUla(dl, da, TJ.tavsif); m.appendChild(dl);
    q2.appendChild(m); K.appendChild(q2);
    var q3 = el('div', 'qut'); q3.appendChild(el('h2', '', 'Xizmatlarim', 'Мои услуги')); var x = el('div', 'xz');
    Object.keys(Y).forEach(function (k) { var l = el('label', men.xizmatlar.indexOf(k) >= 0 ? 'h' : ''), c = document.createElement('input'); c.type = 'checkbox'; c.checked = men.xizmatlar.indexOf(k) >= 0;
      c.addEventListener('change', function () { var i = men.xizmatlar.indexOf(k); if (c.checked && i < 0) men.xizmatlar.push(k); if (!c.checked && i >= 0) men.xizmatlar.splice(i, 1); l.classList.toggle('h', c.checked); });
      l.appendChild(c); l.appendChild(el('span', '', Y[k].nom, Y[k].nom_ru)); x.appendChild(l); }); q3.appendChild(x);
    // har bir tanlangan xizmat uchun alohida izoh (bo'sh qolsa — umumiy tavsif chiqadi)
    if (!men.izohlar || typeof men.izohlar !== 'object') men.izohlar = {};
    if (!men.narxlar || typeof men.narxlar !== 'object') men.narxlar = {};
    var iz = el('div', 'xizoh');
    function izohChiz() {
      iz.textContent = ''; var tan = Object.keys(Y).filter(function (k) { return men.xizmatlar.indexOf(k) >= 0; });
      if (!tan.length) return;
      iz.appendChild(el('h3', '', 'Har bir xizmat uçun izoh va narx', 'Описание и цена для каждой услуги'));
      iz.appendChild(el('p', 'eslat', 'Bu izoh va narx mijozga faqat şu xizmat sahifasida körinadi. Izohni böş qoldirsangiz, umumiy tavsif çiqadi; narxni böş qoldirsangiz, «Narx kelişuv asosida» deb yoziladi. Qaysi til va yozuvda qulay bölsa, şunda yozing: saqlaganingizda sayt matnni qolgan tillarga özi tarjima qiladi.', 'Это описание и цену клиент увидит только на странице этой услуги. Если описание пустое, покажется общее; если цена пустая, будет «Цена по договорённости». Пишите на любом удобном языке и любыми буквами: при сохранении сайт сам переведёт текст на остальные языки.'));
      tan.forEach(function (k) {
        var w = el('label', 'keng'); w.appendChild(el('span', '', Y[k].nom, Y[k].nom_ru));
        var t = document.createElement('textarea'); t.maxLength = 160; t.rows = 2; t.value = men.izohlar[k] || ''; t.placeholder = men.tavsif || (til() === 'ru' ? 'Общее описание' : 'Umumiy tavsif');
        var sn = el('small', 'kich-izoh', t.value.length + ' / 160');
        t.addEventListener('input', function () { if (t.value) men.izohlar[k] = t.value; else delete men.izohlar[k]; sn.textContent = t.value.length + ' / 160'; });
        w.appendChild(t); w.appendChild(sn); tarjUla(w, t, (TJ.izohlar || {})[k]); iz.appendChild(w);
        // narx — ixtiyoriy; katalogda «... sömdan» bo'lib chiqadi, bo'sh qolsa «Narx kelişuv asosida»
        var nl = el('label', 'narx-q'); nl.appendChild(el('span', '', 'Narxi (sömdan, ixtiyoriy)', 'Цена (от, сум, необязательно)'));
        var ni = document.createElement('input'); ni.type = 'text'; ni.inputMode = 'numeric'; ni.maxLength = 13; ni.placeholder = til() === 'ru' ? 'Например: 500 000' : 'Masalan: 500 000';
        var ochir = function (v) { v = String(v || '').replace(/[^0-9]/g, ''); return v ? Number(v).toLocaleString('ru-RU').replace(/\u00a0/g, ' ') : ''; };
        ni.value = ochir(men.narxlar[k]);
        ni.addEventListener('input', function () { var v = ni.value.replace(/[^0-9]/g, ''); ni.value = ochir(v); if (v) men.narxlar[k] = Number(v); else delete men.narxlar[k]; });
        nl.appendChild(ni); iz.appendChild(nl);
      });
    }
    izohChiz(); x.addEventListener('change', izohChiz); q3.appendChild(iz); K.appendChild(q3);
    var p = el('div', 'past'), ch = el('button', 'kich', 'Çiqiş', 'Выйти'), sq = el('button', 'tugma asosiy', men.egasi ? 'Saqlaş' : 'Saqlaş va yuboriş', men.egasi ? 'Сохранить' : 'Сохранить и отправить'); ch.type = 'button'; sq.type = 'button'; sq.disabled = band;
    ch.addEventListener('click', function () { belgi(''); men = null; arizalar = null; xabar = null; chiz(); });
    if (QOBIQ) ch.hidden = true;   // çiqiş — yuqori burçakdagi menyuda va «Qurilmalar» bölimida
    sq.addEventListener('click', function () { band = true; xabar = null; sor('/men', { nom: men.nom, shahar: men.shahar, shahar_ru: men.shahar_ru, tur: men.tur, tur_ru: men.tur_ru, tavsif: men.tavsif || '', izohlar: men.izohlar || {}, narxlar: men.narxlar || {}, xizmatlar: men.xizmatlar }).then(function (j) { band = false; if (j.xato) { xato(j.xato); K.scrollIntoView(); return; } men = j.men; if (men.egasi) arizaOl(); chiz(); if (QOBIQ && window.thElonSaqlandi) window.thElonSaqlandi(); else window.scrollTo(0, 0); }).catch(function () { xato('tarmoq'); K.scrollIntoView(); }); });
    p.appendChild(ch); p.appendChild(sq); K.appendChild(p);
    if (!men.egasi) { var ofq = el('p', 'of-roz'), ofa = el('a', '', 'Mutaxassislar uçun ommaviy oferta', 'Публичной оферты для специалистов'); ofa.href = 'hamkor-oferta.html'; ofa.target = '_blank';
      ofq.appendChild(el('span', '', '«Saqlaş va yuboriş»ni bosib, siz ', 'Нажимая «Сохранить и отправить», вы принимаете условия ')); ofq.appendChild(ofa); ofq.appendChild(el('span', '', ' şartlarini qabul qilasiz.', '.')); K.appendChild(ofq); }
    adminChiz();
  }
  function adminChiz() {
    var K0 = K; K = B || K;   // boşqaruv kartalari qobiqda alohida bölimda
    if (men.operator) {   // ---- xodimlar va sayt egasi: mijozlar murojaatlari paneli
      var q5 = el('div', 'qut'); q5.appendChild(el('h2', '', 'Mijozlar murojaatlari', 'Обращения клиентов'));
      q5.appendChild(el('p', '', 'Telegram bot va saytdan kelgan murojaatlarga javob beriş paneli.', 'Панель для ответов на обращения из Telegram-бота и сайта.'));
      var op = el('a', 'tugma asosiy', 'Panelni oçiş', 'Открыть панель'); op.href = '/thchat.html#murojaat'; q5.appendChild(op);
      K.appendChild(q5);
    }
    if (men.egasi && arizalar) {   // ---- faqat sayt egasiga: qisqa holat va to'liq ro'yxat sahifasiga havola
      var q4 = el('div', 'qut'); q4.appendChild(el('h2', '', 'Mutaxassislar', 'Специалисты'));
      var boshqa = arizalar.filter(function (a) { return a.id !== men.id; });
      var san = function (h) { return boshqa.filter(function (a) { return a.holat === h; }).length; };
      var sl = el('div', 'bsan');
      [['kutmoqda', 'Kutmoqda', 'Ожидают'], ['tasdiq', 'Tasdiqlangan', 'Подтверждённые'], ['toxtatilgan', 'Töxtatilgan', 'Приостановленные'], ['rad', 'Rad etilgan', 'Отклонённые']].forEach(function (x) { var d = el('div', 'bs' + (x[0] === 'kutmoqda' && san(x[0]) ? ' muhim' : '')); d.appendChild(el('b', '', String(san(x[0])))); d.appendChild(el('span', '', x[1], x[2])); sl.appendChild(d); });
      q4.appendChild(sl);
      var oa = el('a', 'tugma asosiy', 'Röyxatni oçiş', 'Открыть список'); oa.href = 'boshqaruv.html'; q4.appendChild(oa);
      K.appendChild(q4);
    }
    if (men.egasi) {   // ---- sayt egasi: hamyonlar va jurnal
      var qh = el('div', 'qut'); qh.appendChild(el('h2', '', 'Hamyonlar va jurnal', 'Кошельки и журнал'));
      qh.appendChild(el('p', '', 'Mutaxassislar hamyoniga pul kiritiş, bonus beriş va xodimlarning barça amallari jurnali.', 'Пополнение кошельков специалистов, бонусы и журнал всех действий сотрудников.'));
      var t2 = el('div', 'hs-tug'), h1 = el('a', 'tugma asosiy', 'Hamyonlar', 'Кошельки'); h1.href = 'boshqaruv.html#hamyonlar'; t2.appendChild(h1);
      var h2 = el('a', 'tugma', 'Jurnal', 'Журнал'); h2.href = 'boshqaruv.html#jurnal'; t2.appendChild(h2); qh.appendChild(t2); K.appendChild(qh);
    }
    if (!men.egasi && men.xodim && men.xodim.length) {   // ---- THE HISOBCHI xodimi: faqat sayt egasi bergan vazifalar
      var VZ = { karta: ['Mutaxassis e’lonlarini tekşiriş', 'Проверка объявлений специалистов', 'boshqaruv.html'], hujjat: ['Hujjatlarni tekşirib, tasdiq belgisi beriş', 'Проверка документов и знак', 'boshqaruv.html'], belgi: ['Tasdiq belgisini olib taşlaş', 'Снятие знака', 'boshqaruv.html'],
        pul: ['Hamyonlarga pul kiritiş', 'Пополнение кошельков', 'boshqaruv.html#hamyonlar'], bonus: ['Bonus beriş', 'Начисление бонусов', 'boshqaruv.html#hamyonlar'], jurnal: ['Jurnalni köriş', 'Просмотр журнала', 'boshqaruv.html#jurnal'],
        murojaat: ['Mijozlar murojaatlari', 'Обращения клиентов', '/thchat.html#murojaat'], thtax: ['THE HISOBCHI Tax dasturi (buxgalter)', 'Программа THE HISOBCHI Tax (бухгалтер)', '#xizmatlar'] };
      var qx = el('div', 'qut'); qx.appendChild(el('h2', '', 'THE HISOBCHI xodimi', 'Сотрудник THE HISOBCHI'));
      qx.appendChild(el('p', '', 'Sayt egasi sizga quyidagi vazifalarni bergan. Har bir amalingiz jurnalga yoziladi.', 'Владелец сайта поручил вам следующие задачи. Каждое ваше действие записывается в журнал.'));
      var ul = el('div', 'hs-jm');
      men.xodim.forEach(function (k) { var v = VZ[k]; if (!v || (k === 'murojaat' && men.operator)) return; var a = el('a', 'hs-jr'); a.href = v[2]; a.appendChild(el('b', '', v[0], v[1])); ul.appendChild(a); });
      qx.appendChild(ul); K.appendChild(qx);
    }
    K = K0;
  }
  window.thKabChiz = chiz;
  chiz();
  // hisobni yuklaş: faqat 401 (sessiya tugagan) bölsa çiqariladi; server yoki tarmoq xatosida — xabar va «Qayta urinish», sessiya saqlanadi
  function menYukla() {
    sor('/men').then(function (j) {
      if (j.men) { men = j.men; xabar = null; if (panelga()) return; if (men.egasi) arizaOl(); tilSaqla(); }
      else if (j._kod === 401) belgi('');
      else { xabar = ['Server javob bermadi (' + j._kod + '). Birozdan söng qayta urinib köring.', 'Сервер не ответил (' + j._kod + '). Попробуйте чуть позже.']; if (window.thXatoYoz) window.thXatoYoz('kabinet /men', 'status ' + j._kod); setTimeout(menYukla, 5000); }
      chiz();
    }).catch(function (e) { xabar = XATO.tarmoq; if (window.thXatoYoz) window.thXatoYoz('kabinet /men', e && e.message || e); chiz(); document.dispatchEvent(new CustomEvent('th-men-xato')); setTimeout(menYukla, 5000); });
  }
  // Telegram xabarlari foydalanuvçi tanlagan tilda borişi uçun tilni serverda saqlaymiz (2026-12-21)
  function joriyTil() {
    var v = null; try { v = localStorage.getItem('til'); } catch (e) {}
    if (v === 'uz') v = 'yn';
    if (!/^(yn|oz|ru|en)$/.test(v || '')) { var l = document.documentElement.lang; v = l === 'ru' ? 'ru' : l === 'en' ? 'en' : l === 'uz-Cyrl' ? 'oz' : 'yn'; }
    return v;
  }
  function tilSaqla() { if (!men) return; var t = joriyTil(); if (men.til === t) return; sor('/til', { til: t }).then(function (j) { if (j && j.ok) men.til = j.til; }).catch(function () {}); }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('details.til a[data-til]')) setTimeout(tilSaqla, 300); });
  if (API && belgi()) menYukla();
})();
// WEFB ID (02.01.2027, Bratan): kabinet qaysi saytdan oçilgan bölsa — sarlavhadagi «... ga qaytiş» tugmasi öşa saytga olib boradi va uning rangini körsatadi.
// Kabinetning özi rangsiz (hamma yönaliş uçun bir xil); yönaliş rangi faqat şu kiçik belgida. Yangi yönaliş qöşilsa — şu röyxatga bir qator.
(function () {
  var a = document.querySelector('.wid-q'); if (!a) return;
  var uy = location.hostname === 'thehisobchi.uz';   // accounts.wefb.uz da ham şu kabinet oçiladi
  var Y = { 'thehisobchi.uz': { r: '#696A30', u: uy ? './' : 'https://thehisobchi.uz/' }, 'wefb.uz': { r: '#1F4E43', u: 'https://wefb.uz/', ula: 'wefb.uz' } };
  var q = '';
  try { q = (new URLSearchParams(location.search).get('qayt') || '').toLowerCase(); } catch (e) {}
  try { if (Y[q]) sessionStorage.setItem('widQayt', q); else q = sessionStorage.getItem('widQayt') || ''; } catch (e) {}
  if (!Y[q]) { try { var rf = new URL(document.referrer).hostname.replace(/^www\./, ''); if (Y[rf]) q = rf; } catch (e) {} }
  if (!Y[q]) q = uy ? 'thehisobchi.uz' : 'wefb.uz';
  if (q === 'thehisobchi.uz' && uy) return;
  var y = Y[q], em = a.querySelector('em');
  // Kirgan odam WEFB saytiga qaytsa — u yerda ham dumaloq avatar bilan körinadi: bosilganda 2 daqiqalik bir martalik kod olinadi (parol yoki kiriş kaliti berilmaydi)
  if (y.ula) a.addEventListener('click', function (e) {
    var b = ''; try { b = localStorage.getItem('thKab') || ''; } catch (x) {} if (!b || e.ctrlKey || e.metaKey || e.shiftKey || a.dataset.kut) return;
    e.preventDefault(); a.dataset.kut = '1';
    var ket = function (k) { location.href = y.u + (k ? '#wid=' + encodeURIComponent(k) : ''); };
    var t = setTimeout(function () { ket(''); }, 4000);
    fetch('https://api.thehisobchi.uz/hisob/sayt/kod', { method: 'POST', headers: { authorization: 'Bearer ' + b, 'content-type': 'application/json' }, body: JSON.stringify({ sayt: y.ula }) })
      .then(function (r) { return r.json(); }).then(function (j) { clearTimeout(t); ket(j && j.kod); }, function () { clearTimeout(t); ket(''); });
  });
  a.href = y.u; a.style.setProperty('--wid-r', y.r); a.setAttribute('aria-label', q);
  if (!em) return;
  var uz = '\u2068' + q + '\u2069 ga qaytiş', ru = 'Вернуться на ' + q, en = 'Back to ' + q;
  em.setAttribute('data-uz', uz); em.setAttribute('data-ru', ru); em.setAttribute('data-en', en);
  var t = document.documentElement.getAttribute('data-til');
  em.textContent = t === 'ru' ? ru : t === 'en' ? en : (document.documentElement.lang === 'uz-Cyrl' && window.thKir ? window.thKir(uz) : uz);
})();

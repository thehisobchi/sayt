/* THE HISOBCHI: hamkor kabinetidagi «Hamyon va tasdiq belgisi» bo'limi (2026-12-13). sayt.js dan OLDIN ulanadi.
   Ikki balans: asosiy (hamkor tashlagan pul) va bonus (THE HISOBCHI sovg'asi). Tasdiq belgisi oyiga narx — hamyondan avtomatik.
   Tarix yillar bo'yicha (o'tgan yil bilan aralashib ketmasin). Matnlar sayt yozuvida (yangi alifbo), sayt.js boshqa yozuvga o'giradi. */
(function () {
  'use strict';
  var J = document.getElementById('kab-hamyon'); if (!J) return;
  var D = null, yil = 0, oxirgi = null, band = false;
  var ALOQA = 'https://t.me/TheHisobchiAloqaBot?start=';
  function til() { return document.documentElement.lang === 'ru' ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function belgi() { try { return localStorage.getItem('thKab') || ''; } catch (e) { return ''; } }
  function sor(yol, tana) {
    var o = { method: tana ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + belgi() } }; if (tana) { o.headers['content-type'] = 'application/json'; o.body = JSON.stringify(tana); }
    return window.thSor(yol, o).then(function (r) { return r.json().then(function (j) { j._kod = r.status; return j; }); });
  }
  function som(n) { return String(Math.round(Math.abs(n || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function kun(ms) { var d = new Date(ms); return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear(); }
  // tasdiq belgisi — katalogdagi bilan bir xil rasm (harf emas: klaviaturadan yozib bo'lmaydi)
  var GAL = '<svg class="th-gal" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="thgal-k" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34D399"/><stop offset="1" stop-color="#059669"/></linearGradient></defs><path fill="url(#thgal-k)" d="M12.00 0.60 L14.48 2.73 L17.70 2.13 L18.79 5.21 L21.87 6.30 L21.27 9.52 L23.40 12.00 L21.27 14.48 L21.87 17.70 L18.79 18.79 L17.70 21.87 L14.48 21.27 L12.00 23.40 L9.52 21.27 L6.30 21.87 L5.21 18.79 L2.13 17.70 L2.73 14.48 L0.60 12.00 L2.73 9.52 L2.13 6.30 L5.21 5.21 L6.30 2.13 L9.52 2.73Z"/><path d="M7.5 12.4l3 3 6-6.6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var TUR = { toldirish: ['Hamyon töldirildi', 'Пополнение'], bonus: ['THE HISOBCHI bonusi', 'Бонус THE HISOBCHI'], galochka: ['Tasdiq belgisi', 'Отметка «Проверено»'], tuzatish: ['Tuzatiş', 'Корректировка'], ochish: ['Ariza oçiş', 'Открытие заявки'], qaytarish: ['Qaytarildi', 'Возврат'], otkazma: ['Ötkazma', 'Перевод'] };

  function yukla() {
    var b = belgi(); oxirgi = b; if (!b) { D = null; chiz(); return; }
    sor('/hamyon' + (yil ? '?yil=' + yil : '')).then(function (j) { D = j._kod === 200 ? j : null; if (D) yil = D.yil; chiz(); }).catch(function () {});
  }
  setInterval(function () { if (belgi() !== oxirgi) { yil = 0; yukla(); } }, 2000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && belgi()) yukla(); });

  // keyingi uzaytirish narxi: BHM o'zgarishi sanasidan keyin tushsa — yangi narx (to'langan muddat eski narxda)
  function keyingi(gacha) { var k = D.narx_hol && D.narx_hol.kelgusi; return k && gacha >= k.vaqt ? k.narx : D.narx; }
  function bf() { return (D.narx_hol && D.narx_hol.foiz) || 10; }
  function holat(q) {
    var g = D.galochka, w = el('div', 'hy-gal' + (g.faol ? ' faol' : '')), ik = el('span', 'hy-gal-ik'); ik.innerHTML = GAL; w.appendChild(ik);
    var t = el('div', 'hy-gal-t');
    if (g.faol) { t.appendChild(el('b', '', 'Tasdiq belgisi faol', 'Отметка «Проверено» активна')); t.appendChild(el('span', '', kun(g.gacha) + ' gaça. Keyingi oy: ' + som(keyingi(g.gacha)) + ' söm.', 'До ' + kun(g.gacha) + '. Следующий месяц: ' + som(keyingi(g.gacha)) + ' сум.')); }
    else if (g.tek) { t.appendChild(el('b', '', 'Hujjatlaringiz tasdiqlangan', 'Документы проверены')); t.appendChild(el('span', '', 'Belgi hamyonda ' + som(D.narx) + ' söm bölganda özi yonadi.', 'Отметка включится сама, когда на кошельке будет ' + som(D.narx) + ' сум.')); }
    else {
      t.appendChild(el('b', '', 'Tasdiq belgisi — oyiga ' + som(D.narx) + ' söm', 'Отметка «Проверено» — ' + som(D.narx) + ' сум в месяц'));
      t.appendChild(el('span', 'hy-bhm', 'Narx — BHMning ' + bf() + ' foizi, BHM özgarsa özi yangilanadi.', 'Цена — ' + bf() + '% БРВ, при изменении БРВ обновляется сама.'));
      t.appendChild(el('span', '', 'Olish uçun YaTT yoki MÇJ guvohnomangizni yuboring — tekşirilgaç belgi yonadi.', 'Отправьте свидетельство ИП или ООО — после проверки отметка включится.'));
      var h = el('a', 'kich', 'Hujjat yuboriş', 'Отправить документ'); h.href = ALOQA + 'galochka'; h.target = '_blank'; h.rel = 'noopener'; t.appendChild(h);
    }
    w.appendChild(t); q.appendChild(w);
    var im = el('ul', 'hy-imt');
    [['«Xizmatlar» bölimida nomingiz yonida tasdiq belgisi', 'Отметка рядом с названием в разделе «Услуги»'], ['Röyxatda boşqalardan yuqorida turasiz', 'Вы выше других в списке'], ['E’loningiz 30 kunda yaşirinmaydi', 'Объявление не скрывается через 30 дней']].forEach(function (s) { im.appendChild(el('li', '', s[0], s[1])); });
    q.appendChild(im);
    if (g.tek || g.faol) {
      var l = el('label', 'hy-avto'), c = document.createElement('input'); c.type = 'checkbox'; c.checked = !!g.avto;
      c.addEventListener('change', function () { if (band) return; band = true; c.disabled = true; sor('/hamyon/avto', { yoq: c.checked }).then(function () { band = false; yukla(); }).catch(function () { band = false; c.disabled = false; }); });
      l.appendChild(c); l.appendChild(el('span', '', 'Avtomatik uzaytiriş: muddat tugaganda hamyondan yeçiladi', 'Автопродление: списывается с кошелька по окончании срока'));
      q.appendChild(l);
    }
    q.appendChild(el('p', 'hy-izoh', 'Tölov töxtasa, belgi va imtiyozlar ham töxtaydi.', 'Если оплата прекращается, отметка и преимущества тоже отключаются.'));
  }
  function balans(q) {
    var r = el('div', 'hy-bal');
    var a = el('div', 'hy-b'); a.appendChild(el('span', '', 'Asosiy balans', 'Основной баланс')); a.appendChild(el('b', '', som(D.asosiy) + ' söm', som(D.asosiy) + ' сум')); r.appendChild(a);
    var b = el('div', 'hy-b bonus'); b.appendChild(el('span', '', 'Bonus', 'Бонус')); b.appendChild(el('b', '', som(D.bonus) + ' söm', som(D.bonus) + ' сум')); r.appendChild(b);
    var t = el('a', 'tg-a hy-tol', 'Hamyonni töldiriş', 'Пополнить кошелёк'); t.href = ALOQA + 'hamyon'; t.target = '_blank'; t.rel = 'noopener'; r.appendChild(t);
    q.appendChild(r);
    q.appendChild(el('p', 'hy-izoh', 'Istalgan summani istalgan paytda tashlaşingiz mumkin — masalan, bugun 10 000, ertaga 5 000 söm. Avval bonus işlatiladi. Tuşgan mablağ qaytarilmaydi.', 'Пополняйте на любую сумму в любое время — например, сегодня 10 000, завтра 5 000 сум. Сначала расходуется бонус. Поступившие средства не возвращаются.'));
  }
  var otk = { xabar: null, nom: '', raqam: '' };
  function otkazma(q) {
    var w = el('details', 'hy-otk'); if (otk.ochiq) w.open = true; w.addEventListener('toggle', function () { otk.ochiq = w.open; });
    var sm = el('summary', '', 'Boşqa mutaxassisga pul ötkaziş', 'Перевести другому специалисту'); w.appendChild(sm);
    w.appendChild(el('p', 'hy-izoh', 'Sizning raqamingiz: ' + D.raqam + '. Hamkasbingiz sizga pul ötkazmoqçi bölsa, şu raqamni ayting.', 'Ваш номер: ' + D.raqam + '. Если коллега хочет перевести вам деньги, сообщите этот номер.'));
    if (!D.telegram) { w.appendChild(el('p', 'xato', 'Ötkazma Telegram orqali tasdiqlanadi — avval kabinetingizga Telegram’ni ulang.', 'Перевод подтверждается в Telegram — сначала подключите Telegram к кабинету.')); q.appendChild(w); return; }
    var f = el('div', 'hy-otk-f');
    var r = document.createElement('input'); r.type = 'text'; r.placeholder = 'TH-0000'; r.maxLength = 10; r.autocomplete = 'off'; r.value = otk.raqam; r.setAttribute('aria-label', til() === 'ru' ? 'Номер специалиста' : 'Hamkor raqami'); r.className = 'hy-otk-r';
    var n = el('span', 'hy-otk-nom'); if (otk.nom) n.textContent = '→ ' + otk.nom;
    var x = document.createElement('input'); x.type = 'text'; x.inputMode = 'numeric'; x.setAttribute('data-ph-uz', 'Summa, söm'); x.setAttribute('data-ph-ru', 'Сумма, сум'); x.placeholder = til() === 'ru' ? 'Сумма, сум' : 'Summa, söm'; x.setAttribute('aria-label', x.placeholder);
    var b = el('button', 'tg-a', 'Ötkaziş', 'Перевести'); b.type = 'button';
    var t = null;
    r.addEventListener('input', function () { otk.raqam = r.value; otk.nom = ''; n.textContent = ''; clearTimeout(t); if (r.value.replace(/\D/g, '').length < 1) return;
      t = setTimeout(function () { sor('/hamyon/qabul?raqam=' + encodeURIComponent(r.value)).then(function (j) { otk.nom = j.nom || ''; n.removeAttribute('data-uz'); n.removeAttribute('data-ru'); if (j.nom) n.textContent = '→ ' + j.nom; else { n.setAttribute('data-uz', 'Hamkor topilmadi'); n.setAttribute('data-ru', 'Партнёр не найден'); n.textContent = til() === 'ru' ? 'Партнёр не найден' : 'Hamkor topilmadi'; } n.className = 'hy-otk-nom' + (j.nom ? '' : ' xato'); }); }, 400); });
    x.addEventListener('input', function () { var v = x.value.replace(/\D/g, ''); x.value = v ? Number(v).toLocaleString('ru-RU').replace(/\u00a0/g, ' ') : ''; });
    b.addEventListener('click', function () {
      if (band || !otk.nom) return; var s = Number(x.value.replace(/\D/g, '')); if (!s) return; band = true; b.disabled = true;
      sor('/hamyon/otkaz', { raqam: r.value, summa: s }).then(function (j) {
        band = false; b.disabled = false;
        otk.xabar = j.ok ? ['Telegram’dagi botga tasdiqlaş xabari yuborildi. «Tasdiqlaş»ni bosganingizdan keyin pul ötadi.', 'В Telegram-бот отправлен запрос подтверждения. Деньги переведутся после нажатия «Подтвердить».', 'ok']
          : ({ yetmaydi: ['Asosiy balansda mablağ yetarli emas (bonus ötkazilmaydi).', 'Недостаточно средств на основном балансе (бонус не переводится).'], chegara: ['Kunlik chegara: ' + som(D.otkaz_kunlik) + ' söm. Bugun yana ' + som(D.otkaz_qoldi) + ' söm ötkazişingiz mumkin.', 'Дневной лимит: ' + som(D.otkaz_kunlik) + ' сум. Сегодня можно ещё ' + som(D.otkaz_qoldi) + ' сум.'], kam: ['Eng kam summa — 1 000 söm.', 'Минимальная сумма — 1 000 сум.'], topilmadi: ['Hamkor topilmadi.', 'Партнёр не найден.'] }[j.xato] || ['Xato. Qayta urinib köring.', 'Ошибка. Попробуйте ещё раз.']);
        if (j.ok) { otk.raqam = ''; otk.nom = ''; } chiz();
      }).catch(function () { band = false; b.disabled = false; });
    });
    var q1 = el('div', 'hy-otk-q'); q1.appendChild(r); q1.appendChild(n); f.appendChild(q1); f.appendChild(x); f.appendChild(b); w.appendChild(f);
    if (otk.xabar) w.appendChild(el('p', otk.xabar[2] === 'ok' ? 'hy-otk-ok' : 'xato', otk.xabar[0], otk.xabar[1]));
    w.appendChild(el('p', 'hy-izoh', 'Faqat asosiy balansdagi pul ötkaziladi, bonus ötkazilmaydi. Kuniga ' + som(D.otkaz_kunlik) + ' sömgaça. Ötkazma Telegram orqali tasdiqlanadi va qaytarilmaydi.', 'Переводятся только средства основного баланса, бонус не переводится. До ' + som(D.otkaz_kunlik) + ' сум в день. Перевод подтверждается в Telegram и необратим.'));
    q.appendChild(w);
  }
  function tarix(q) {
    var s = el('div', 'hy-tsar'); s.appendChild(el('h3', '', 'Hamyon tarixi', 'История кошелька'));
    if (D.yillar.length > 1) {
      var sel = document.createElement('select'); sel.className = 'ch'; D.yillar.forEach(function (y) { var o = document.createElement('option'); o.value = y; o.textContent = y; if (y === D.yil) o.selected = true; sel.appendChild(o); });
      sel.addEventListener('change', function () { yil = Number(sel.value); yukla(); }); s.appendChild(sel);
    } else s.appendChild(el('span', 'hy-yil', String(D.yil)));
    q.appendChild(s);
    var j = el('div', 'hy-jami');
    [['Tuşgan', 'Поступило', D.jami.kirim, ''], ['Bonus', 'Бонус', D.jami.bonus, 'bonus'], ['Işlatilgan', 'Израсходовано', D.jami.chiqim, 'chiq']].forEach(function (x) {
      var d = el('div', x[3]); d.appendChild(el('span', '', x[0], x[1])); d.appendChild(el('b', '', som(x[2]) + ' söm', som(x[2]) + ' сум')); j.appendChild(d); });
    q.appendChild(j);
    if (!D.tarix.length) { q.appendChild(el('p', 'hy-bos', D.yil + '-yilda hali yozuv yöq.', 'За ' + D.yil + ' год записей пока нет.')); return; }
    var u = el('ul', 'hy-tar');
    D.tarix.forEach(function (x) {
      var li = el('li', x.summa < 0 ? 'chiq' : (x.balans === 'bonus' ? 'bonus' : 'kir')), c = el('div'), nm = TUR[x.tur] || [x.tur, x.tur];
      c.appendChild(el('b', '', nm[0], nm[1])); if (x.izoh) c.appendChild(el('span', '', x.izoh)); c.appendChild(el('time', '', kun(x.vaqt)));
      li.appendChild(c); li.appendChild(el('strong', '', (x.summa < 0 ? '− ' : '+ ') + som(x.summa) + ' söm' + (x.balans === 'bonus' ? ' · bonus' : ''), (x.summa < 0 ? '− ' : '+ ') + som(x.summa) + ' сум' + (x.balans === 'bonus' ? ' · бонус' : '')));
      u.appendChild(li);
    });
    q.appendChild(u);
  }
  function chiz() {
    J.textContent = ''; if (!D || D.egasi) return;
    var q = el('div', 'qut hy'); q.id = 'hamyon';
    q.appendChild(el('h2', '', 'Hamyon va tasdiq belgisi', 'Кошелёк и отметка «Проверено»'));
    balans(q); otkazma(q); holat(q); tarix(q);
    q.appendChild(el('p', 'hy-izoh hy-oxir', 'Hamyonga tuşgan mablağ THE HISOBCHI xizmatlari uçun oldindan tölov hisoblanadi va faqat platforma içida — tasdiq belgisi va boşqa xizmatlarimiz uçun işlatiladi. Mablağ heç qanday şaklda qaytarilmaydi: naqd pulda ham, kartaga yoki hisob raqamiga ötkazma orqali ham. Bonus balans boşqa mutaxassisga ötkazilmaydi. Şu sababli hamyonni kerakli summaga töldirişingizni tavsiya qilamiz.', 'Средства, поступившие на кошелёк, — предоплата за услуги THE HISOBCHI и используются только внутри платформы: для отметки «Проверено» и других наших услуг. Средства не возвращаются ни в какой форме — ни наличными, ни переводом на карту или банковский счёт. Бонусный баланс другому специалисту не передаётся. Поэтому рекомендуем пополнять кошелёк на нужную сумму.'));
    var of = el('a', 'hy-of', 'Mutaxassislar uçun ommaviy oferta', 'Публичная оферта для специалистов'); of.href = 'hamkor-oferta.html'; q.appendChild(of);
    J.appendChild(q);
  }
  // bo'lim kabinetning o'zida, holat xabarlaridan keyin («Hisobim»dan oldin) turadi — hamkor uni pastda qidirmasin.
  // kabinet.js o'z qismini qayta chizganda bo'lim qayta joyiga qo'yiladi.
  (function () {
    var K = document.getElementById('kabinet'); if (!K || !window.MutationObserver) return;
    function joyla() { if (window.thHisobQobiq) return;   // yagona hisob kabinetida hamyon «Obuna va tölovlar» bölimida turadi
      var q = K.querySelector(':scope > .qut'); if (q && J.parentNode !== K) K.insertBefore(J, q); else if (q && J.nextSibling !== q) K.insertBefore(J, q); }
    new MutationObserver(function () { if (J.firstChild) joyla(); }).observe(K, { childList: true });
    var eski = chiz; chiz = function () { eski(); if (J.firstChild) joyla(); };
  })();
  if (belgi()) yukla();
})();

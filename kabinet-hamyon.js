/* THE HISOBCHI: hamkor kabinetidagi «Hamyon va tasdiq belgisi» bo'limi (2026-12-13). sayt.js dan OLDIN ulanadi.
   Ikki balans: asosiy (hamkor tashlagan pul) va bonus (THE HISOBCHI sovg'asi). Pullik xizmat (tasdiq belgisi) faqat mutaxassis özi yoqsa yechiladi (2026-12-18).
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
  var GAL = '<svg class="th-gal" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1D9BF0" d="M12 1.5l2.6 2 3.2-.4 1.2 3 3 1.2-.4 3.2 2 2.6-2 2.6.4 3.2-3 1.2-1.2 3-3.2-.4-2.6 2-2.6-2-3.2.4-1.2-3-3-1.2.4-3.2-2-2.6 2-2.6-.4-3.2 3-1.2 1.2-3 3.2.4z"/><path d="M7.5 12.3l3 3 6-6.2" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var TUR = { yechish: ['Yechib olindi', 'Списано'], toldirish: ['Hamyon töldirildi', 'Пополнение'], bonus: ['THE HISOBCHI bonusi', 'Бонус THE HISOBCHI'], galochka: ['Tasdiq belgisi', 'Отметка «Проверено»'], tuzatish: ['Tuzatiş', 'Корректировка'], ochish: ['Ariza oçiş', 'Открытие заявки'], qaytarish: ['Qaytarildi', 'Возврат'], otkazma: ['Ötkazma', 'Перевод'] };

  // avatar ostidagi balans uçun (kabinet-hisob.js): faqat raqamlar, sayt egasiga — yöq
  function xabarla() { var d = D && !D.egasi ? { asosiy: D.asosiy || 0, bonus: D.bonus || 0 } : null; window.thHamyonBal = d; try { document.dispatchEvent(new CustomEvent('th-hamyon', { detail: d })); } catch (e) {} }
  function yukla() {
    var b = belgi(); oxirgi = b; if (!b) { D = null; chiz(); xabarla(); return; }
    sor('/hamyon' + (yil ? '?yil=' + yil : '')).then(function (j) { D = j._kod === 200 ? j : null; if (D) yil = D.yil; chiz(); xabarla(); }).catch(function () {});
  }
  setInterval(function () { if (belgi() !== oxirgi) { yil = 0; yukla(); } }, 2000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && belgi()) yukla(); });

  // keyingi uzaytirish narxi: BHM o'zgarishi sanasidan keyin tushsa — yangi narx (to'langan muddat eski narxda)
  function keyingi(gacha) { var k = D.narx_hol && D.narx_hol.kelgusi; return k && gacha >= k.vaqt ? k.narx : D.narx; }
  function bf() { return (D.narx_hol && D.narx_hol.foiz) || 10; }
  // Pullik xizmatlar (Bratan, 2026-12-18): hammasi bir joyda — nomi, narxi, nima uçunligi va yoqiş/öçiriş. Hech narsa mutaxassis özi yoqmaguncha yechilmaydi.
  function pullik(q) {
    var g = D.galochka, w = el('div', 'hy-pul');
    w.appendChild(el('h3', 'hy-pul-s', 'Pullik xizmatlar', 'Платные услуги'));
    w.appendChild(el('p', 'hy-izoh', 'Pul faqat siz özingiz yoqqan xizmat uçun yechiladi. Hamyonni töldiriş hech qaysi xizmatni yoqmaydi. Har bir yechişdan 3 kun oldin Telegram orqali ogohlantiramiz.', 'Деньги списываются только за услуги, которые вы включили сами. Пополнение кошелька ничего не включает. За 3 дня до каждого списания предупредим в Telegram.'));
    var r = el('div', 'hy-xiz' + (g.avto ? ' hy-on' : '')), ik = el('span', 'hy-gal-ik'); ik.innerHTML = GAL; r.appendChild(ik);
    var t = el('div', 'hy-xiz-t');
    var b1 = el('div', 'hy-xiz-b'); b1.appendChild(el('b', '', 'Tasdiq belgisi', 'Отметка «Проверено»')); b1.appendChild(el('span', 'hy-narx', som(D.narx) + ' söm / 30 kun', som(D.narx) + ' сум / 30 дней')); t.appendChild(b1);
    t.appendChild(el('span', 'hy-xiz-n', 'Nima beradi: «Xizmatlar» bölimida nomingiz yonida tasdiq belgisi, röyxatda boşqalardan yuqorida turasiz, e’loningiz 30 kunda yaşirinmaydi.', 'Что даёт: отметка рядом с названием в разделе «Услуги», вы выше других в списке, объявление не скрывается через 30 дней.'));
    t.appendChild(el('span', 'hy-bhm', 'Narx — BHMning ' + bf() + ' foizi; BHM özgarsa, yangi narx keyingi 30 kundan qöllanadi.', 'Цена — ' + bf() + '% БРВ; при изменении БРВ новая цена действует со следующих 30 дней.'));
    var hl;
    if (g.faol) hl = [kun(g.gacha) + ' gaça tölangan. ' + (g.avto ? 'Keyin yana ' + som(keyingi(g.gacha)) + ' söm yechilib, 30 kunga uzayadi.' : 'Keyin uzaytirilmaydi — pul yechilmaydi.'), 'Оплачено до ' + kun(g.gacha) + '. ' + (g.avto ? 'Затем снова спишется ' + som(keyingi(g.gacha)) + ' сум и продлится на 30 дней.' : 'Дальше не продлевается — деньги не спишутся.')];
    else if (g.avto && !g.tek) hl = ['Yoqilgan. Hujjatingiz tekşirilgaç, hamyondan ' + som(D.narx) + ' söm yechilib, belgi yonadi.', 'Включено. После проверки документа с кошелька спишется ' + som(D.narx) + ' сум и отметка включится.'];
    else if (g.avto) hl = ['Yoqilgan, lekin hamyonda mablağ yetarli emas — töldirilsa belgi yonadi.', 'Включено, но на кошельке недостаточно средств — после пополнения отметка включится.'];
    else hl = ['Öçirilgan. Pul yechilmaydi.', 'Выключено. Деньги не списываются.'];
    t.appendChild(el('span', 'hy-xiz-h', hl[0], hl[1]));
    if (!g.tek) {
      t.appendChild(el('span', '', 'Belgi faqat YaTT yoki MÇJ guvohnomasi tekşirilgan mutaxassisga beriladi.', 'Отметка выдаётся только после проверки свидетельства ИП или ООО.'));
      var h = el('a', 'kich', 'Hujjat yuboriş', 'Отправить документ'); h.href = ALOQA + 'galochka'; h.target = '_blank'; h.rel = 'noopener'; t.appendChild(h);
    }
    r.appendChild(t);
    var tb = el('button', g.avto ? 'tugma' : 'tugma asosiy', g.avto ? 'Öçiriş' : 'Yoqiş', g.avto ? 'Выключить' : 'Включить'); tb.type = 'button';
    tb.setAttribute('aria-pressed', String(!!g.avto));
    tb.addEventListener('click', function () {
      if (band) return;
      var ru = til() === 'ru', yoq = !g.avto, savol = yoq
        ? (ru ? 'Включить отметку «Проверено»?\n\n' + (g.tek ? 'Сейчас с кошелька спишется ' + som(D.narx) + ' сум (если хватает средств)' : 'После проверки документа с кошелька спишется ' + som(D.narx) + ' сум') + ', далее — каждые 30 дней. Выключить можно в любой момент: следующего списания не будет.'
              : 'Tasdiq belgisini yoqasizmi?\n\n' + (g.tek ? 'Hozir hamyondan ' + som(D.narx) + ' söm yechiladi (mablağ yetsa)' : 'Hujjatingiz tekşirilgaç hamyondan ' + som(D.narx) + ' söm yechiladi') + ', keyin har 30 kunda. Istalgan payt öçirsangiz, keyingi yechiş bölmaydi.')
        : (ru ? 'Выключить отметку «Проверено»?' + (g.faol ? '\n\nОна останется до ' + kun(g.gacha) + ' (уже оплачено), потом не продлится и деньги не спишутся.' : '') : 'Tasdiq belgisini öçirasizmi?' + (g.faol ? '\n\nU ' + kun(g.gacha) + ' gaça turadi (tölangan), keyin uzaytirilmaydi va pul yechilmaydi.' : ''));
      if (!window.confirm(savol)) return;
      band = true; tb.disabled = true;
      sor('/hamyon/avto', { yoq: yoq }).then(function () { band = false; yukla(); }).catch(function () { band = false; tb.disabled = false; });
    });
    r.appendChild(tb); w.appendChild(r);
    w.appendChild(el('p', 'hy-izoh', 'Boşqa hamma narsa bepul: e’lon joylaştiriş va uzaytiriş, mijozlar bilan yozişiş, soliq kalendari, kalkulyatorlar, THOffice, THIjara (10 tagaça obyekt).', 'Всё остальное бесплатно: размещение и продление объявления, переписка с клиентами, налоговый календарь, калькуляторы, THOffice, THIjara (до 10 объектов).'));
    q.appendChild(w);
  }
  function balans(q) {
    var r = el('div', 'hy-bal');
    var a = el('div', 'hy-b'); a.appendChild(el('span', '', 'Asosiy balans', 'Основной баланс')); a.appendChild(el('b', '', som(D.asosiy) + ' söm', som(D.asosiy) + ' сум')); r.appendChild(a);
    var b = el('div', 'hy-b bonus'); b.appendChild(el('span', '', 'Bonus', 'Бонус')); b.appendChild(el('b', '', som(D.bonus) + ' söm', som(D.bonus) + ' сум')); r.appendChild(b);
    var t = el('a', 'tg-a hy-tol', 'Hamyonni töldiriş', 'Пополнить кошелёк'); t.href = ALOQA + 'hamyon'; t.target = '_blank'; t.rel = 'noopener'; r.appendChild(t);
    q.appendChild(r);
    q.appendChild(el('p', 'hy-izoh', 'Istalgan summani istalgan paytda taşlaşingiz mumkin — masalan, bugun 10 000, ertaga 5 000 söm. Avval bonus işlatiladi. Tuşgan mablağ qaytarilmaydi.', 'Пополняйте на любую сумму в любое время — например, сегодня 10 000, завтра 5 000 сум. Сначала расходуется бонус. Поступившие средства не возвращаются.'));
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
    q.appendChild(el('h2', '', 'Hamyon', 'Кошелёк'));
    pullik(q); balans(q); otkazma(q); tarix(q);
    q.appendChild(el('p', 'hy-izoh hy-oxir', 'Hamyonga tuşgan mablağ THE HISOBCHI xizmatlari uçun oldindan tölov hisoblanadi va faqat platforma içida — tasdiq belgisi va boşqa xizmatlarimiz uçun işlatiladi. Mablağ heç qanday şaklda qaytarilmaydi: naqd pulda ham, kartaga yoki hisob raqamiga ötkazma orqali ham. Bonus balans boşqa mutaxassisga ötkazilmaydi. Şu sababli hamyonni kerakli summaga töldirişingizni tavsiya qilamiz.', 'Средства, поступившие на кошелёк, — предоплата за услуги THE HISOBCHI и используются только внутри платформы: для отметки «Проверено» и других наших услуг. Средства не возвращаются ни в какой форме — ни наличными, ни переводом на карту или банковский счёт. Бонусный баланс другому специалисту не передаётся. Поэтому рекомендуем пополнять кошелёк на нужную сумму.'));
    var of = el('a', 'hy-of', 'Mutaxassislar uçun ommaviy oferta', 'Публичная оферта для специалистов'); of.href = 'hamkor-oferta.html'; q.appendChild(of);
    J.appendChild(q);
  }
  // bo'lim kabinetning o'zida, holat xabarlaridan keyin («Hisobim»dan oldin) turadi — hamkor uni pastda qidirmasin.
  // kabinet.js o'z qismini qayta chizganda bo'lim qayta joyiga qo'yiladi.
  (function () {
    var K = document.getElementById('kabinet'); if (!K || !window.MutationObserver) return;
    function joyla() { if (window.thHisobQobiq) return;   // yagona hisob kabinetida hamyon «Hamyon va obuna» bölimida turadi
      var q = K.querySelector(':scope > .qut'); if (q && J.parentNode !== K) K.insertBefore(J, q); else if (q && J.nextSibling !== q) K.insertBefore(J, q); }
    new MutationObserver(function () { if (J.firstChild) joyla(); }).observe(K, { childList: true });
    var eski = chiz; chiz = function () { eski(); if (J.firstChild) joyla(); };
  })();
  if (belgi()) yukla();
})();

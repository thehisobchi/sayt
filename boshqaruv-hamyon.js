/* THE HISOBCHI: sayt egasi paneli — hamkorlar hamyoni va tasdiq belgilari (boshqaruv.html#hamyonlar), 2026-12-13.
   Belgi berish (hujjatlar tekshirilgach) va olib tashlash, hamyonga pulni qo'lda kiritish (UzQR ulanguncha) va tuzatish,
   bir nechta yoki hamma hamkorga bayram bonusi, hamkor hamyoni tarixi (kim kiritgani bilan). Hamma amal jurnalga yoziladi.
   Matnlar ikki tilda (data-uz yangi alifboda / data-ru) — sayt.js tanlangan yozuv va tilga o'giradi. sayt.js dan OLDIN ulanadi. */
(function () {
  'use strict';
  var ISM = function (x) { return window.thIsm ? window.thIsm(x) : String(x == null ? '' : x); };   // ism/nom ögirilmasin (2026-12-22)
  var J = document.getElementById('bosh-hamyon'); if (!J) return;
  var D = null, xabar = null, izla = '', tanlangan = {}, ochiq = {}, tarixlar = {}, bonusKut = false, band = false, bonusQiymat = { s: '', c: '' };
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function kirit(cls, uz, ru) { var i = document.createElement('input'); i.type = 'text'; if (cls) i.className = cls; i.setAttribute('data-ph-uz', uz); i.setAttribute('data-ph-ru', ru); i.placeholder = til() === 'ru' ? ru : uz; i.setAttribute('aria-label', i.placeholder); return i; }
  function belgi() { try { return localStorage.getItem('thKab') || ''; } catch (e) { return ''; } }
  function sor(yol, tana) {
    var o = { method: tana ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + belgi() } }; if (tana) { o.headers['content-type'] = 'application/json'; o.body = JSON.stringify(tana); }
    return window.thSor(yol, o).then(function (r) { return r.json().then(function (j) { j._kod = r.status; return j; }); });
  }
  function som(n) { return (n < 0 ? '−' : '') + String(Math.round(Math.abs(n || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function kun(ms) { var d = new Date(ms); return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear(); }
  function vaqt(ms) { var d = new Date(ms); return kun(ms) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function sonOl(inp) { var m = /^\s*[-−]/.test(inp.value) ? -1 : 1; return m * Number(String(inp.value).replace(/\D/g, '')); }
  function sonYoz(inp) { inp.inputMode = 'numeric'; inp.addEventListener('input', function () { var m = /^\s*[-−]/.test(inp.value), v = inp.value.replace(/\D/g, ''); inp.value = (m ? '-' : '') + (v ? Number(v).toLocaleString('ru-RU').replace(/ /g, ' ') : ''); }); }
  var XATO = { sana: ['Sanani tanlang.', 'Выберите дату.'], qiymat: ['BHM miqdorini tekşiring (100 000 dan 10 000 000 gaça).', 'Проверьте размер БРВ (от 100 000 до 10 000 000).'], 'otgan-sana': ['Ötgan sanadagi BHMni özgartirib bölmaydi.', 'БРВ за прошедшую дату изменить нельзя.'], summa: ['Summani tekşiring.', 'Проверьте сумму.'], sabab: ['Sababini yozing (masalan, «Mustaqillik bayrami»).', 'Укажите причину (например, «День независимости»).'], tanlanmagan: ['Hamkor tanlanmagan.', 'Партнёр не выбран.'], manfiy: ['Tuzatiş summasi balansdan katta.', 'Сумма корректировки больше баланса.'], topilmadi: ['Hamkor topilmadi.', 'Партнёр не найден.'], 'ruxsat-yoq': ['Bu amal uçun ruxsatingiz yöq.', 'У вас нет прав на это действие.'] };
  function xato(j) { var x = XATO[j.xato] || [String(j.xato || j._kod), String(j.xato || j._kod)]; return { x: 1, uz: 'Xato: ' + x[0], ru: 'Ошибка: ' + x[1] }; }
  function r(k) { return !!D && (D.ega || (D.ruxsatlar || []).indexOf(k) >= 0); }

  var pulAmal = {};   // ochiq «Kiritiş / yechiş» formasidagi tanlov
  var bhmOchiq = false;   // BHM sozlamasi oçiq/yopiq
  function yukla() { if (!belgi()) return; sor('/admin/hamyonlar').then(function (j) { if (j._kod !== 200) return; D = j; chiz(); }).catch(function () {}); }
  function amal(yol, tana, b, ok) { if (band) return; band = true; if (b) b.disabled = true; sor(yol, tana).then(function (j) { band = false; xabar = j.ok ? ok(j) : xato(j); yukla(); }).catch(function () { band = false; xabar = { x: 1, uz: 'Tarmoq xatosi. Qayta urinib köring.', ru: 'Ошибка сети. Попробуйте ещё раз.' }; chiz(); }); }

  // BHM: tasdiq belgisi narxi undan hisoblanadi (BHMning foizi, 1 000 söm aniqlikda). Yangi qiymat oldindan, kuchga kirish sanasi bilan kiritiladi.
  var bhmQiymat = { s: '', q: '' };
  function sanaKor(s) { return s ? s.slice(8, 10) + '.' + s.slice(5, 7) + '.' + s.slice(0, 4) : ''; }
  function bhmQator(q) {
    var B = D.bhm; if (!B) return;
    var w = el('div', 'bh-bhm'), t = el('div', 'bh-bhm-t');
    t.appendChild(el('b', '', 'Belgi narxi BHMga bağlangan', 'Цена знака привязана к БРВ'));
    t.appendChild(el('span', '', 'BHM ' + som(B.bhm) + ' söm (' + sanaKor(B.sana) + ' dan) × ' + B.foiz + '% = ' + som(B.narx) + ' söm / 30 kun', 'БРВ ' + som(B.bhm) + ' сум (с ' + sanaKor(B.sana) + ') × ' + B.foiz + '% = ' + som(B.narx) + ' сум / 30 дней'));
    if (B.kelgusi) {
      var k = B.kelgusi, kq = el('span', 'bh-bhm-k', sanaKor(k.sana) + ' dan: BHM ' + som(k.bhm) + ' söm → belgi ' + som(k.narx) + ' söm', 'С ' + sanaKor(k.sana) + ': БРВ ' + som(k.bhm) + ' сум → отметка ' + som(k.narx) + ' сум');
      t.appendChild(kq);
      if (D.ega) { var ob = el('button', 'tg-b ogoh-b', 'Bekor qiliş', 'Отменить'); ob.type = 'button'; ob.addEventListener('click', function () { amal('/admin/bhm', { ochir: k.sana }, ob, function () { return { uz: 'Kelgusi BHM qiymati bekor qilindi.', ru: 'Будущее значение БРВ отменено.' }; }); }); t.appendChild(ob); }
    }
    w.appendChild(t);
    if (D.ega) {
      var f = el('div', 'bh-f');
      var sn = document.createElement('input'); sn.type = 'date'; sn.value = bhmQiymat.s; sn.setAttribute('aria-label', til() === 'ru' ? 'Дата вступления в силу' : 'Kuçga kiriş sanasi'); sn.addEventListener('input', function () { bhmQiymat.s = sn.value; });
      var qi = kirit('', 'Yangi BHM, masalan 470 000', 'Новая БРВ, например 470 000'); sonYoz(qi); qi.value = bhmQiymat.q; qi.addEventListener('input', function () { bhmQiymat.q = qi.value; });
      var sb = el('button', 'tg-a', 'Saqlaş', 'Сохранить'); sb.type = 'button';
      sb.addEventListener('click', function () {
        var v = sonOl(qi); if (!sn.value) { xabar = xato({ xato: 'sana' }); chiz(); return; }
        amal('/admin/bhm', { sana: sn.value, qiymat: v }, sb, function (j) { bhmQiymat = { s: '', q: '' }; return { uz: '✓ BHM saqlandi. ' + sanaKor(sn.value) + ' dan belgi narxi: ' + som(Math.round(v * j.foiz / 100000) * 1000) + ' söm.', ru: '✓ БРВ сохранена. С ' + sanaKor(sn.value) + ' цена знака: ' + som(Math.round(v * j.foiz / 100000) * 1000) + ' сум.' }; });
      });
      f.appendChild(sn); f.appendChild(qi); f.appendChild(sb); w.appendChild(f);
      w.appendChild(el('p', 'kich-izoh', 'BHM farmon bilan özgarganda yangi miqdorni va kuçga kiriş sanasini kiriting. Şu kundan sayt, bot va hisob-kitob özi yangi narxga ötadi; tasdiq belgisini yoqqan hamkorlarga 10 kun oldin bot xabar beradi. Tölangan muddat eski narxda qoladi.', 'При изменении БРВ указом введите новый размер и дату вступления в силу. С этого дня сайт, бот и расчёты сами перейдут на новую цену; партнёрам с автопродлением бот сообщит за 10 дней. Оплаченный срок остаётся по старой цене.'));
    }
    q.appendChild(w);
  }
  function bonusQator(q) {
    var w = el('div', 'bh-bonus'); w.appendChild(el('b', '', '🎁 Bayram bonusi', '🎁 Праздничный бонус'));
    var s = kirit('', 'Summa, masalan 10 000', 'Сумма, например 10 000'); sonYoz(s); s.value = bonusQiymat.s; s.addEventListener('input', function () { bonusQiymat.s = s.value; bonusKut = false; });
    var c = kirit('', 'Sababi: Mustaqillik bayrami', 'Причина: День независимости'); c.maxLength = 80; c.value = bonusQiymat.c; c.addEventListener('input', function () { bonusQiymat.c = c.value; bonusKut = false; });
    var n = Object.keys(tanlangan).length, hamma = D.hamkorlar.filter(function (h) { return h.holat === 'tasdiq'; }).length;
    var b1 = el('button', 'tg-b', 'Tanlanganlarga (' + n + ')', 'Выбранным (' + n + ')'); b1.type = 'button'; b1.disabled = !n;
    var b2 = el('button', 'tg-a', 'Hamma hamkorlarga (' + hamma + ')', 'Всем партнёрам (' + hamma + ')'); b2.type = 'button'; b2.disabled = !hamma;
    function ber(hammasi, b) {
      var sm = sonOl(s); if (!sm || sm < 1000) { xabar = { x: 1, uz: 'Xato: bonus summasi kamida 1 000 söm.', ru: 'Ошибка: сумма бонуса — не меньше 1 000 сум.' }; chiz(); return; }
      if (c.value.trim().length < 3) { xabar = xato({ xato: 'sabab' }); chiz(); return; }
      var k = hammasi ? hamma : n, tur = hammasi ? 'h' : 't';
      if (bonusKut !== tur) { bonusKut = tur; b.textContent = ''; b.setAttribute('data-uz', 'Tasdiqlaysizmi? ' + k + ' × ' + som(sm) + ' = ' + som(k * sm) + ' söm'); b.setAttribute('data-ru', 'Подтвердить? ' + k + ' × ' + som(sm) + ' = ' + som(k * sm) + ' сум'); b.textContent = til() === 'ru' ? b.getAttribute('data-ru') : b.getAttribute('data-uz'); b.classList.add('ogoh'); return; }
      bonusKut = false; amal('/admin/bonus', { hammasi: hammasi, idlar: hammasi ? [] : Object.keys(tanlangan).map(Number), summa: sm, sabab: c.value.trim() }, b, function (j) { tanlangan = {}; bonusQiymat = { s: '', c: '' }; return { uz: '🎁 Bonus berildi: ' + j.soni + ' ta hamkorga ' + som(sm) + ' sömdan. Har biriga botda xabar ketdi.', ru: '🎁 Бонус начислен: ' + j.soni + ' партнёрам по ' + som(sm) + ' сум. Каждому отправлено сообщение в боте.' }; });
    }
    b1.addEventListener('click', function () { ber(false, b1); }); b2.addEventListener('click', function () { ber(true, b2); });
    var f = el('div', 'bh-f'); f.appendChild(s); f.appendChild(c); f.appendChild(b1); f.appendChild(b2); w.appendChild(f);
    w.appendChild(el('p', 'kich-izoh', 'Bonus alohida «bonus» balansga tuşadi (daromad emas), boşqa hamkorga ötkazilmaydi va pulga almaştirilmaydi.', 'Бонус зачисляется на отдельный бонусный баланс (не является доходом), не передаётся другим партнёрам и не обменивается на деньги.'));
    q.appendChild(w);
  }
  var HOLAT = { kutmoqda: ['tekşiruvda', 'на проверке'], toxtatilgan: ['töxtatilgan', 'приостановлен'], rad: ['rad etilgan', 'отклонён'] };
  var TUR = { hammasi: ['Töliq obuna', 'Полная подписка'], thijara: ['THE HISOBCHI Ijara obunasi', 'Подписка THE HISOBCHI Ijara'], thtax: ['THE HISOBCHI Tax obunasi', 'Подписка THE HISOBCHI Tax'], yechish: ['Yechib olindi', 'Списано'], toldirish: ['Töldiriş', 'Пополнение'], bonus: ['Bonus', 'Бонус'], galochka: ['Tasdiq belgisi', 'Знак подтверждения'], tuzatish: ['Tuzatiş', 'Корректировка'], otkazma: ['Ötkazma', 'Перевод'], ochish: ['Ariza oçiş', 'Открытие заявки'], qaytarish: ['Qaytarildi', 'Возврат'] };
  function qator(h) {
    var li = el('li', 'bh-q'), bosh = el('div', 'bh-b');
    var cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!tanlangan[h.id]; cb.setAttribute('aria-label', h.nom);
    cb.addEventListener('change', function () { if (cb.checked) tanlangan[h.id] = 1; else delete tanlangan[h.id]; bonusKut = false; chiz(); });
    var nm = el('div', 'bh-nm'); nm.appendChild(el('b', '', h.nom)); var hl = HOLAT[h.holat];
    nm.appendChild(el('span', '', h.raqam + (h.shahar ? ' · ' + h.shahar : '') + (hl ? ' · ' + hl[0] : ''), h.raqam + (h.shahar ? ' · ' + h.shahar : '') + (hl ? ' · ' + hl[1] : '')));
    var bg = h.faol ? el('span', 'bh-bel faol', '✓ ' + kun(h.gacha) + ' gaça' + (h.avto ? '' : ' · uzaytirilmaydi (yoqmagan)'), '✓ до ' + kun(h.gacha) + (h.avto ? '' : ' · не продлевается (не включал)'))
      : h.tek ? (h.avto ? el('span', 'bh-bel tek', 'Tekşirilgan, yoqqan — pul kutilmoqda', 'Проверен, включил — ждёт оплату') : el('span', 'bh-bel tek', 'Tekşirilgan, belgini yoqmagan', 'Проверен, знак не включал')) : el('span', 'bh-bel', 'Belgisiz', 'Без знака');
    var bl = el('div', 'bh-bal'); bl.appendChild(el('span', '', som(h.asosiy) + ' söm', som(h.asosiy) + ' сум')); if (h.bonus) bl.appendChild(el('span', 'bonus', '+ ' + som(h.bonus) + ' bonus', '+ ' + som(h.bonus) + ' бонус'));
    if (r('bonus')) bosh.appendChild(cb); else bosh.classList.add('bh-b-cbsiz');
    bosh.appendChild(nm); bosh.appendChild(bg); bosh.appendChild(bl); li.appendChild(bosh);
    var tg = el('div', 'bh-tug');
    var g = h.tek ? el('button', 'kich', 'Belgini olib taşlaş', 'Снять знак') : el('button', 'kich', 'Hujjatlar tekşirildi — belgi beriş', 'Документы проверены — выдать знак'); g.type = 'button';
    g.addEventListener('click', function () {
      if (h.tek) { ochiq[h.id] = ochiq[h.id] === 'ol' ? 0 : 'ol'; chiz(); return; }
      amal('/admin/galochka', { id: h.id, amal: 'ber' }, g, function (j) { return j.yondi ? { uz: '✓ ' + ISM(h.nom) + ': belgi yondi.', ru: '✓ ' + ISM(h.nom) + ': знак включён.' } : { uz: ISM(h.nom) + ': belgiga ruxsat berildi. Hamyonda ' + som(D.narx) + ' söm bölganda özi yonadi.', ru: ISM(h.nom) + ': знак разрешён. Включится сама, когда на кошельке будет ' + som(D.narx) + ' сум.' }; });
    });
    var p = el('button', 'kich', 'Kiritiş / yechiş', 'Внести / списать'); p.type = 'button'; p.addEventListener('click', function () { ochiq[h.id] = ochiq[h.id] === 'pul' ? 0 : 'pul'; chiz(); });
    var t = ochiq[h.id] === 'tarix' ? el('button', 'kich', 'Tarixni yopiş', 'Скрыть историю') : el('button', 'kich', 'Tarix', 'История'); t.type = 'button';
    t.addEventListener('click', function () { if (ochiq[h.id] === 'tarix') { ochiq[h.id] = 0; chiz(); return; } ochiq[h.id] = 'tarix'; chiz(); sor('/admin/hamyon/tarix?id=' + h.id).then(function (j) { tarixlar[h.id] = j.tarix || []; chiz(); }); });
    if (r(h.tek ? 'belgi' : 'hujjat')) tg.appendChild(g); if (r('pul') || r('bonus')) tg.appendChild(p); tg.appendChild(t); li.appendChild(tg);
    if (ochiq[h.id] === 'pul') {   // kiritiş yoki yechib oliş, asosiy yoki bonus balans (2026-12-18)
      var A = pulAmal[h.id] = pulAmal[h.id] || { amal: 'kirit', bal: r('pul') ? 'asosiy' : 'bonus' }, f = el('div', 'bh-f bh-pul');
      function seg(qiy, kalit) { var w = el('div', 'kl-seg bh-seg'); qiy.forEach(function (v) { if (v[3] === false) return; var b = el('button', '', v[1], v[2]); b.type = 'button'; b.setAttribute('aria-pressed', String(A[kalit] === v[0])); b.addEventListener('click', function () { A[kalit] = v[0]; chiz(); }); w.appendChild(b); }); return w; }
      f.appendChild(seg([['kirit', 'Kiritiş', 'Внести'], ['yech', 'Yechib oliş', 'Списать']], 'amal'));
      f.appendChild(seg([['asosiy', 'Asosiy: ' + som(h.asosiy) + ' söm', 'Основной: ' + som(h.asosiy) + ' сум', r('pul')], ['bonus', 'Bonus: ' + som(h.bonus) + ' söm', 'Бонус: ' + som(h.bonus) + ' сум', r('bonus')]], 'bal'));
      var ye = A.amal === 'yech', s = kirit('', 'Summa, masalan 10 000', 'Сумма, например 10 000'); sonYoz(s);
      var iz = ye ? kirit('', 'Sababi (mutaxassisga boradi)', 'Причина (увидит специалист)') : kirit('', A.bal === 'bonus' ? 'Izoh: Bayram sovğasi' : 'Izoh: Kartaga ötkazma, 13.12', A.bal === 'bonus' ? 'Комментарий: Праздничный подарок' : 'Комментарий: Перевод на карту, 13.12'); iz.maxLength = 120;
      var sb = el('button', ye ? 'tg-a ogoh' : 'tg-a', ye ? 'Yechib oliş' : 'Kiritiş', ye ? 'Списать' : 'Внести'); sb.type = 'button';
      sb.addEventListener('click', function () {
        var sm = Math.abs(sonOl(s)), ru = til() === 'ru', bor = A.bal === 'bonus' ? h.bonus : h.asosiy, bn = A.bal === 'bonus' ? (ru ? 'бонусного' : 'bonus') : (ru ? 'основного' : 'asosiy');
        if (!sm) { xabar = { x: 1, uz: 'Summani yozing.', ru: 'Укажите сумму.' }; chiz(); return; }
        if (ye && iz.value.trim().length < 3) { xabar = { x: 1, uz: 'Yechib oliş sababini yozing — u mutaxassisga yuboriladi.', ru: 'Укажите причину списания — она будет отправлена специалисту.' }; chiz(); return; }
        if (ye && sm > bor) { xabar = { x: 1, uz: 'Balansda ' + som(bor) + ' söm bor — undan ortiq yechib bölmaydi.', ru: 'На балансе ' + som(bor) + ' сум — больше списать нельзя.' }; chiz(); return; }
        if (ye && !window.confirm(ru ? h.nom + ': списать ' + som(sm) + ' сум с ' + bn + ' баланса?\n\nПричина: ' + iz.value.trim() + '\n\nСпециалист получит сообщение с причиной. Запись в истории не удаляется.' : h.nom + ': ' + bn + ' balansdan ' + som(sm) + ' söm yechib olinsinmi?\n\nSababi: ' + iz.value.trim() + '\n\nMutaxassisga sababi bilan xabar boradi. Tarixdagi yozuv öçirilmaydi.')) return;
        amal('/admin/hamyon', { id: h.id, summa: sm, amal: A.amal, balans: A.bal, izoh: iz.value.trim() }, sb, function (j) { ochiq[h.id] = 0; delete pulAmal[h.id]; delete tarixlar[h.id];
          return ye ? { uz: ISM(h.nom) + ': ' + bn + ' balansdan ' + som(sm) + ' söm yechib olindi. Mutaxassisga sababi bilan xabar ketdi.', ru: ISM(h.nom) + ': с ' + bn + ' баланса списано ' + som(sm) + ' сум. Специалисту отправлена причина.' }
            : { uz: ISM(h.nom) + ': ' + bn + ' balansga ' + som(sm) + ' söm kiritildi.' + (j.yondi ? ' Belgi yondi.' : '') + ' Mutaxassisga botda xabar ketdi.', ru: ISM(h.nom) + ': на ' + bn + ' баланс внесено ' + som(sm) + ' сум.' + (j.yondi ? ' Знак включён.' : '') + ' Специалисту отправлено сообщение.' }; });
      });
      var bk0 = el('button', 'tg-b', 'Bekor qiliş', 'Отмена'); bk0.type = 'button'; bk0.addEventListener('click', function () { ochiq[h.id] = 0; delete pulAmal[h.id]; chiz(); });
      var qr = el('div', 'bh-f'); qr.appendChild(s); qr.appendChild(iz); qr.appendChild(sb); qr.appendChild(bk0); f.appendChild(qr); li.appendChild(f);
      li.appendChild(el('p', 'kich-izoh', 'Yozuvlar öçirilmaydi: har bir kiritiş va yechiş tarixda va jurnalda qoladi, kim qilgani bilan.', 'Записи не удаляются: каждое внесение и списание остаётся в истории и журнале с указанием, кто его сделал.'));
    }
    if (ochiq[h.id] === 'ol') {
      var f2 = el('div', 'bh-f'), sbb = kirit('', 'Sababi (hamkorga yuboriladi)', 'Причина (будет отправлена партнёру)'); sbb.maxLength = 200;
      var ob = el('button', 'tg-a ogoh', 'Belgini olib taşlaş', 'Снять знак'); ob.type = 'button';
      var bk = el('button', 'tg-b', 'Bekor qiliş', 'Отмена'); bk.type = 'button'; bk.addEventListener('click', function () { ochiq[h.id] = 0; chiz(); });
      ob.addEventListener('click', function () { amal('/admin/galochka', { id: h.id, amal: 'ol', sabab: sbb.value.trim() }, ob, function () { ochiq[h.id] = 0; return { uz: ISM(h.nom) + ': belgi olib taşlandi.', ru: ISM(h.nom) + ': знак снят.' }; }); });
      f2.appendChild(sbb); f2.appendChild(ob); f2.appendChild(bk); li.appendChild(f2);
    }
    if (ochiq[h.id] === 'tarix') {
      var tr = tarixlar[h.id]; if (!tr) li.appendChild(el('p', 'kich-izoh', 'Yuklanmoqda…', 'Загрузка…'));
      else if (!tr.length) li.appendChild(el('p', 'kich-izoh', 'Hali yozuv yöq.', 'Записей пока нет.'));
      else { var u = el('ul', 'hy-tar'); tr.forEach(function (x) { var rw = el('li', x.summa < 0 ? 'chiq' : (x.balans === 'bonus' ? 'bonus' : 'kir')), c = el('div'), tn = TUR[x.tur] || [x.tur, x.tur];
        c.appendChild(el('b', '', tn[0], tn[1])); if (x.izoh) c.appendChild(el('span', '', x.izoh));
        c.appendChild(el('time', '', vaqt(x.vaqt) + (x.kim_nom ? ' · ' + x.kim_nom : '')));
        rw.appendChild(c); rw.appendChild(el('strong', '', (x.summa < 0 ? '' : '+') + som(x.summa) + (x.balans === 'bonus' ? ' · bonus' : ''), (x.summa < 0 ? '' : '+') + som(x.summa) + (x.balans === 'bonus' ? ' · бонус' : ''))); u.appendChild(rw); }); li.appendChild(u); }
    }
    return li;
  }
  function chiz() {
    var f = document.activeElement, fi = f && J.contains(f) && f.classList.contains('bh-izla');
    J.textContent = ''; if (!D) return;
    var q = el('div', 'qut bh'); q.id = 'hamyonlar';
    q.appendChild(el('h2', '', 'Hamyonlar va tasdiq belgilari', 'Кошельки и знаки подтверждения'));
    var faol = D.hamkorlar.filter(function (h) { return h.faol; }).length, jami = D.hamkorlar.reduce(function (s, h) { return s + h.asosiy; }, 0);
    q.appendChild(el('p', 'kich-izoh', 'Belgisi faol: ' + faol + ' ta · Hamyonlardagi asosiy mablağ: ' + som(jami) + ' söm · Belgi narxi: ' + som(D.narx) + ' söm / 30 kun', 'Со знаком: ' + faol + ' · Основные средства на кошельках: ' + som(jami) + ' сум · Цена знака: ' + som(D.narx) + ' сум / 30 дней'));
    if (xabar) q.appendChild(el('p', xabar.x ? 'xato' : 'bh-ok', xabar.uz, xabar.ru));
    if (r('bonus')) bonusQator(q);
    var iz = document.createElement('input'); iz.type = 'search'; iz.className = 'bh-izla'; iz.setAttribute('data-ph-uz', 'Qidiruv: nomi yoki WEFB ID raqami'); iz.setAttribute('data-ph-ru', 'Поиск: название или номер WEFB ID'); iz.placeholder = til() === 'ru' ? 'Поиск: название или номер WEFB ID' : 'Qidiruv: nomi yoki WEFB ID raqami'; iz.value = izla;
    iz.addEventListener('input', function () { izla = iz.value; var p = iz.selectionStart; chiz(); var y = J.querySelector('.bh-izla'); if (y) { y.focus(); y.setSelectionRange(p, p); } });
    var sb = el('div', 'bh-sar'); sb.appendChild(iz);
    var ko = D.hamkorlar.filter(function (h) { var s = izla.trim().toLowerCase(); return !s || h.nom.toLowerCase().indexOf(s) >= 0 || h.raqam.toLowerCase().indexOf(s.replace(/\s/g, '')) >= 0; });
    if (r('bonus')) { var ht = el('label', 'bh-hammasi'), hc = document.createElement('input'); hc.type = 'checkbox'; hc.checked = ko.length > 0 && ko.every(function (h) { return tanlangan[h.id]; });
      hc.addEventListener('change', function () { ko.forEach(function (h) { if (hc.checked) tanlangan[h.id] = 1; else delete tanlangan[h.id]; }); bonusKut = false; chiz(); });
      ht.appendChild(hc); ht.appendChild(el('span', '', 'Hammasini belgilaş', 'Выбрать всех')); sb.appendChild(ht); }
    q.appendChild(sb);
    var ul = el('ul', 'bh-r'); ko.forEach(function (h) { ul.appendChild(qator(h)); }); q.appendChild(ul);
    if (!ko.length) q.appendChild(el('p', 'kich-izoh', D.hamkorlar.length ? 'Hamkor topilmadi.' : 'Hozirça hamkorlar yöq.', D.hamkorlar.length ? 'Партнёр не найден.' : 'Партнёров пока нет.'));
    // BHM — yilda 1–2 marta özgaradi, faqat egasi va xodimlar uçun: eng pastda, yopiq holda (Bratan, 2026-12-18)
    if (D.bhm) { var bd = el('details', 'bh-bhm-d'); bd.open = bhmOchiq; bd.addEventListener('toggle', function () { bhmOchiq = bd.open; });
      var bs = el('summary', '', '⚙ Belgi narxi sozlamasi (BHM) — ' + som(D.narx) + ' söm / 30 kun', '⚙ Настройка цены знака (БРВ) — ' + som(D.narx) + ' сум / 30 дней'); bd.appendChild(bs); bhmQator(bd); q.appendChild(bd); }
    J.appendChild(q);
    if (fi) { var y2 = J.querySelector('.bh-izla'); if (y2) y2.focus(); }
  }
  window.thBhChiz = function () { chiz(); };
  setInterval(function () { if (!D && belgi()) yukla(); }, 3000);
  yukla();
})();
// Havola böyiça bölimga tuşiş (02.01.2027): kabinetdagi «Hamyonlar» / «Jurnal» bosilganda — bölim ma'lumot kelganidan keyin çiziladi,
// şuning uçun brauzer özi aylantirolmaydi; bölim paydo bölişi bilan unga olib boriladi (boşqaruvning barça bölimlari uçun).
(function () {
  var h = decodeURIComponent(location.hash.slice(1)); if (!/^[a-z0-9-]+$/.test(h)) return;
  var n = 0, t = setInterval(function () { var e = document.getElementById(h); if (e && e.offsetHeight > 0) { clearInterval(t); e.scrollIntoView({ block: 'start' }); } else if (++n > 60) clearInterval(t); }, 150);
  ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { addEventListener(ev, function () { clearInterval(t); }, { once: true, passive: true }); });   // odam özi aylantirsa — xalaqit bermaydi
})();

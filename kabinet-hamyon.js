/* THE HISOBCHI: hamkor kabinetidagi «Hamyon va tasdiq belgisi» bo'limi (2026-12-13). sayt.js dan OLDIN ulanadi.
   Ikki balans: asosiy (hamkor tashlagan pul) va bonus (THE HISOBCHI sovg'asi). Pullik xizmat (tasdiq belgisi) faqat mutaxassis özi yoqsa yechiladi (2026-12-18).
   Tarix yillar bo'yicha (o'tgan yil bilan aralashib ketmasin). Matnlar sayt yozuvida (yangi alifbo), sayt.js boshqa yozuvga o'giradi. */
(function () {
  'use strict';
  var J = document.getElementById('kab-hamyon'); if (!J) return;
  var D = null, yil = 0, oxirgi = null, band = false;
  var ALOQA = 'https://t.me/TheHisobchiAloqaBot?start=';
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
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
  var TUR = { hammasi: ['Töliq obuna', 'Полная подписка'], yechish: ['Yechib olindi', 'Списано'], toldirish: ['Hamyon töldirildi', 'Пополнение'], bonus: ['THE HISOBCHI bonusi', 'Бонус THE HISOBCHI'], galochka: ['Tasdiq belgisi', 'Знак подтверждения'], thijara: ['THE HISOBCHI Ijara obunasi', 'Подписка THE HISOBCHI Ijara'], thtax: ['THE HISOBCHI Tax obunasi', 'Подписка THE HISOBCHI Tax'], qaytarish: ['Obuna puli qaytarildi', 'Возврат за подписку'], tuzatish: ['Tuzatiş', 'Корректировка'], ochish: ['Ariza oçiş', 'Открытие заявки'], qaytarish: ['Qaytarildi', 'Возврат'], otkazma: ['Ötkazma', 'Перевод'] };

  // avatar ostidagi balans uçun (kabinet-hisob.js): faqat raqamlar, sayt egasiga — yöq
  function xabarla() { var d = D && !D.egasi ? { asosiy: D.asosiy || 0, bonus: D.bonus || 0 } : null; window.thHamyonBal = d; try { document.dispatchEvent(new CustomEvent('th-hamyon', { detail: d })); } catch (e) {} }
  var OB = null, TAN = {};   // obunalar (/hisob/obuna) va har bir karta uçun tanlangan muddat/son
  function yukla() {
    var b = belgi(); oxirgi = b; if (!b) { D = null; chiz(); xabarla(); return; }
    Promise.all([sor('/hamyon' + (yil ? '?yil=' + yil : '')), sor('/hisob/obuna').catch(function () { return {}; })]).then(function (r) { var j = r[0]; D = j._kod === 200 ? j : null; OB = r[1] && r[1]._kod === 200 ? r[1] : null; if (D) yil = D.yil; chiz(); xabarla(); }).catch(function (e) { if (window.console) console.error(e); });
  }
  setInterval(function () { if (belgi() !== oxirgi) { yil = 0; yukla(); } }, 2000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && belgi()) yukla(); });

  // keyingi uzaytirish narxi: BHM o'zgarishi sanasidan keyin tushsa — yangi narx (to'langan muddat eski narxda)
  function keyingi(gacha) { var k = D.narx_hol && D.narx_hol.kelgusi; return k && gacha >= k.vaqt ? k.narx : D.narx; }
  function bf() { return (D.narx_hol && D.narx_hol.foiz) || 10; }
  // Pullik xizmatlar (Bratan, 2026-12-18): hammasi bir joyda — nomi, narxi, nima uçunligi va yoqiş/öçiriş. Hech narsa mutaxassis özi yoqmaguncha yechilmaydi.
  // Obunalar (Bratan, 2026-12-20): har bir pullik xizmat bitta kartada — nima beradi, narxi, holati; muddatidan oldin uzaytiriş (1/3/6/12 oy, uzoq muddatga çegirma),
  // bepul çegaraga yetmasdan qöşimça joy oliş, avto-uzaytiriş va bekor qiliş (işlatilmagan töliq oylar puli hamyonga qaytadi). Pul faqat foydalanuvçi tasdiqlaganda yechiladi.
  var NOM = { hammasi: ['Töliq obuna', 'Полная подписка'], galochka: ['Tasdiq belgisi', 'Знак подтверждения'], thijara: ['THE HISOBCHI Ijara — qöşimça obyektlar', 'THE HISOBCHI Ijara — дополнительные объекты'], thtax: ['THE HISOBCHI Tax — qöşimça korxonalar', 'THE HISOBCHI Tax — дополнительные организации'] };
  var NIMA = { hammasi: ['Hammasi bitta obunada: THE HISOBCHI Ijara obyektlari çeklovsiz va tasdiq belgisi. THE HISOBCHI Tax oçilganda u ham kiradi.', 'Всё в одной подписке: объекты THE HISOBCHI Ijara без ограничений и знак подтверждения. Когда откроется THE HISOBCHI Tax, он тоже войдёт.'],
    galochka: ['«Xizmatlar» bölimida nomingiz yonida tasdiq belgisi, röyxatda boşqalardan yuqorida turasiz, e’loningiz 30 kunda yaşirinmaydi.', 'Знак рядом с названием в разделе «Услуги», вы выше других в списке, объявление не скрывается через 30 дней.'],
    thijara: ['Bepul tarifdan ortiq obyektlar uçun joy. Obyekt boşiga oyiga.', 'Места для объектов сверх бесплатного тарифа. Цена за объект в месяц.'], thtax: ['Bepul korxonalardan ortiqlari uçun joy. Korxona boşiga oyiga.', 'Места для организаций сверх бесплатных. Цена за организацию в месяц.'] };
  var BIRLIK = { thijara: ['obyekt', 'объект'], thtax: ['korxona', 'организация'] };
  function ru() { return til() === 'ru'; }
  function T(uz, r) { return ru() ? r : uz; }
  function sanaS(t) { return t ? kun(t * 1000) : ''; }
  function narxHis(o, son, oy) { var c = (OB.chegirma || {})[oy] || 0; return Math.round(o.birlik * son * oy * (100 - c) / 100); }
  function yz(e, uz, r) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', r); e.textContent = T(uz, r); }   // til almaşsa ham ögiriladi
  function ol(k) { return (OB.obunalar || []).filter(function (x) { return x.k === k; })[0]; }
  function karta(w, o) {
    var yakka = o.k === 'galochka' || o.k === 'hammasi';   // joylar soni yöq obunalar
    var t0 = TAN[o.k] || (TAN[o.k] = { oy: 1, son: yakka ? 1 : Math.max(1, o.son || Math.max(1, (o.ishlatildi || 0) - (o.bepul || 0))) });
    var r = el('div', 'hy-xiz hy-ob' + (o.faol ? ' hy-on' : '')), ik = el('span', 'hy-gal-ik');
    if (o.k === 'galochka') ik.innerHTML = GAL; else if (o.k === 'hammasi') { var ih = document.createElement('img'); ih.src = '/favicon-192.png'; ih.alt = ''; ih.className = 'hy-ik-img'; ik.appendChild(ih); } else { var lg = { thijara: 'THIjara', thtax: 'THTax', thoffice: 'THOffice' }[o.k]; if (lg) { var im = document.createElement('img'); im.src = '/belgi/' + lg + '.svg'; im.alt = ''; im.className = 'hy-ik-img'; ik.appendChild(im); } }   // dastur öz logotipi bilan (2026-12-23: ▦/▤ örniga)
    r.appendChild(ik);
    var t = el('div', 'hy-xiz-t');
    var b1 = el('div', 'hy-xiz-b'); b1.appendChild(el('b', '', NOM[o.k][0], NOM[o.k][1]));
    b1.appendChild(el('span', 'hy-narx', som(o.birlik) + ' söm / ' + (yakka ? 'oy' : BIRLIK[o.k][0] + ' / oy'), som(o.birlik) + ' сум / ' + (yakka ? 'мес.' : BIRLIK[o.k][1] + ' / мес.'))); t.appendChild(b1);
    t.appendChild(el('span', 'hy-xiz-n', NIMA[o.k][0], NIMA[o.k][1]));
    if (o.toliqda) { t.appendChild(el('span', 'hy-xiz-h', 'Töliq obunaga kiradi — alohida tölaş şart emas.', 'Входит в полную подписку — отдельно платить не нужно.')); r.appendChild(t); w.appendChild(r); return; }
    if (o.k === 'hammasi') {
      var gb = ol('galochka'), tb = ol('thijara');
      if (!o.faol && gb && tb && tb.birlik) { var nq = Math.ceil((o.birlik - gb.birlik) / tb.birlik); t.appendChild(el('span', 'hy-xiz-n', 'Belgi va ' + nq + ' tadan ortiq qöşimça obyekt kerak bölsa, alohida olgandan arzon.', 'Выгоднее, чем по отдельности, если нужны знак и больше ' + nq + ' дополнительных объектов.')); }
      if (!o.tek) t.appendChild(el('span', '', 'Belgi YaTT yoki MÇJ guvohnomasi tekşirilgandan keyin yonadi. Qolgan hammasi darhol işlaydi.', 'Знак включится после проверки свидетельства ИП или ООО. Остальное работает сразу.'));
      if (!o.faol && (OB.obunalar || []).some(function (x) { return x.k !== 'hammasi' && x.faol; })) t.appendChild(el('span', '', 'Alohida obunalaringizning qolgan kunlari puli hamyonga qaytadi.', 'Остаток отдельных подписок вернётся в кошелёк по дням.'));
    }
    // holat
    var hol;
    if (!yakka && o.ishlatildi != null) t.appendChild(el('span', 'hy-xiz-h', 'Hozir ' + o.ishlatildi + ' ta ' + BIRLIK[o.k][0] + '. Bepul tarifda — ' + o.bepul + ' ta' + (o.son ? ', obuna bilan yana ' + o.son + ' ta' : '') + '.', 'Сейчас: ' + o.ishlatildi + '. Бесплатно — ' + o.bepul + (o.son ? ', по подписке ещё ' + o.son : '') + '.'));
    if (o.faol) hol = [sanaS(o.gacha) + ' gaça tölangan' + (!yakka ? ' (' + o.son + ' ta joy)' : '') + '. ' + (o.avto ? 'Keyin avtomatik 1 oyga uzayadi.' : 'Keyin uzaytirilmaydi — pul yechilmaydi.'), 'Оплачено до ' + sanaS(o.gacha) + (!yakka ? ' (' + o.son + ' мест)' : '') + '. ' + (o.avto ? 'Затем продлится на 1 месяц автоматически.' : 'Дальше не продлевается — деньги не спишутся.')];
    else hol = ['Faol emas.', 'Не активна.'];
    t.appendChild(el('span', 'hy-xiz-h', hol[0], hol[1]));
    if (o.k === 'galochka' && !o.tek) {
      t.appendChild(el('span', '', 'Belgi faqat YaTT yoki MÇJ guvohnomasi tekşirilgan mutaxassisga beriladi.', 'Знак выдаётся только после проверки свидетельства ИП или ООО.'));
      var h = el('a', 'kich', 'Hujjat yuboriş', 'Отправить документ'); h.href = ALOQA + 'galochka'; h.target = '_blank'; h.rel = 'noopener'; t.appendChild(h);
      r.appendChild(t); w.appendChild(r); return;
    }
    // tanlov: son (joylar) va muddat
    var tq = el('div', 'hy-ob-t');
    if (!yakka) {
      var sl = el('label', 'hy-ob-son'); sl.appendChild(el('span', '', o.faol ? 'Joylar soni:' : 'Nechta joy:', o.faol ? 'Количество мест:' : 'Сколько мест:'));
      var mn = el('button', 'tugma kich', '−'), si = document.createElement('input'), pl = el('button', 'tugma kich', '+'); mn.type = pl.type = 'button';
      si.type = 'number'; si.min = o.faol ? o.son : 1; si.max = 1000; si.value = Math.max(t0.son, o.faol ? o.son : 1); si.inputMode = 'numeric';
      mn.setAttribute('aria-label', T('Kamaytiriş', 'Меньше')); pl.setAttribute('aria-label', T('Köpaytiriş', 'Больше'));
      var sq = function (v) { t0.son = Math.max(Number(si.min) || 1, Math.min(1000, Math.floor(Number(v) || 1))); si.value = t0.son; yangi(); };
      mn.addEventListener('click', function () { sq(t0.son - 1); }); pl.addEventListener('click', function () { sq(t0.son + 1); }); si.addEventListener('change', function () { sq(si.value); });
      sl.appendChild(mn); sl.appendChild(si); sl.appendChild(pl); tq.appendChild(sl);
      t0.son = Number(si.value);
    }
    var ml = el('div', 'hy-ob-oy'); ml.setAttribute('role', 'radiogroup'); ml.setAttribute('aria-label', T('Muddat', 'Срок'));
    var OYLAR = o.faol && !yakka ? [0, 1, 3, 6, 12] : [1, 3, 6, 12];
    var nt = el('div', 'hy-ob-n');
    function yangi() {
      ml.textContent = '';
      OYLAR.forEach(function (m) {
        if (m === 0 && t0.son <= o.son) return;   // «faqat joy qöşiş» — son oşgandagina
        var c = (OB.chegirma || {})[m] || 0, b = el('button', 'hy-ob-ch' + (t0.oy === m ? ' tanl' : ''), m === 0 ? 'Faqat joy qöşiş' : m + ' oy' + (c ? ' −' + c + '%' : ''), m === 0 ? 'Только добавить места' : m + ' мес.' + (c ? ' −' + c + '%' : ''));
        b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(t0.oy === m));
        b.addEventListener('click', function () { t0.oy = m; yangi(); }); ml.appendChild(b);
      });
      if (t0.oy === 0 && t0.son <= o.son) t0.oy = 1;
      // summa: yangi muddat + (faol bölsa) qöşilgan joylar qolgan kunlarga
      var summa = t0.oy ? narxHis(o, yakka ? 1 : t0.son, t0.oy) : 0, hz = Date.now() / 1000;
      if (o.faol && !yakka && t0.son > o.son) summa += Math.round(o.birlik * (t0.son - o.son) * Math.max(0, o.gacha - hz) / (30 * 86400));
      var dan = o.faol ? o.gacha : hz, gacha = t0.oy ? dan + t0.oy * 30 * 86400 : o.gacha;
      yz(nt, 'Jami: ' + som(summa) + ' söm · ' + sanaS(gacha) + ' gaça', 'Итого: ' + som(summa) + ' сум · до ' + sanaS(gacha));
      if (o.faol && t0.oy) yz(sb, 'Uzaytiriş', 'Продлить'); else if (o.faol) yz(sb, 'Joy qöşiş', 'Добавить места'); else yz(sb, 'Sotib oliş', 'Купить');
      sb._summa = summa; sb._gacha = gacha;
    }
    tq.appendChild(ml); t.appendChild(tq);
    var tg = el('div', 'hy-ob-tg'), sb = el('button', 'tugma asosiy'); sb.type = 'button'; tg.appendChild(nt); tg.appendChild(sb); t.appendChild(tg);
    yangi();
    sb.addEventListener('click', function () {
      if (band) return; var summa = sb._summa;
      if ((OB.asosiy || 0) + (OB.bonus || 0) < summa) { window.alert(T('Hamyonda mablağ yetarli emas: kerak ' + som(summa) + ' söm, bor ' + som((OB.asosiy || 0) + (OB.bonus || 0)) + ' söm. Avval hamyonni töldiring.', 'Недостаточно средств: нужно ' + som(summa) + ' сум, есть ' + som((OB.asosiy || 0) + (OB.bonus || 0)) + ' сум. Сначала пополните кошелёк.')); return; }
      if (!window.confirm(T(NOM[o.k][0] + '\n\nHamyondan ' + som(summa) + ' söm yechiladi (avval bonus). Amal qiliş muddati: ' + sanaS(sb._gacha) + ' gaça.\n\nTasdiqlaysizmi?', NOM[o.k][1] + '\n\nС кошелька спишется ' + som(summa) + ' сум (сначала бонус). Действует до ' + sanaS(sb._gacha) + '.\n\nПодтверждаете?'))) return;
      band = true; sb.disabled = true;
      sor('/hisob/obuna/sotib', { k: o.k, oy: t0.oy, son: t0.son }).then(function (j) {
        band = false;
        if (j._kod === 200) { window.alert(T('Tayyor: ' + som(j.summa) + ' söm yechildi. ' + sanaS(j.gacha) + ' gaça amal qiladi.' + (j.qaytdi ? ' Alohida obunalardan ' + som(j.qaytdi) + ' söm qaytdi.' : ''), 'Готово: списано ' + som(j.summa) + ' сум. Действует до ' + sanaS(j.gacha) + '.' + (j.qaytdi ? ' За отдельные подписки возвращено ' + som(j.qaytdi) + ' сум.' : ''))); TAN[o.k] = null; }
        else window.alert(j.xato === 'pul' ? T('Hamyonda mablağ yetarli emas.', 'Недостаточно средств.') : T('Bajarib bölmadi. Qayta urinib köring.', 'Не удалось. Попробуйте ещё раз.'));
        yukla();
      }).catch(function () { band = false; sb.disabled = false; });
    });
    // avto va bekor
    var qo = el('div', 'hy-ob-q'), av = el('label', 'hy-ob-av'), cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!o.avto;
    av.appendChild(cb); av.appendChild(el('span', '', 'Muddati tugaganda avtomatik 1 oyga uzaytiriş', 'Автопродление на 1 месяц по окончании срока')); if (o.faol) qo.appendChild(av);   // faol bölmasa — avval sotib olinadi; belgining özi pul yechmasin
    cb.addEventListener('change', function () { if (band) { cb.checked = !cb.checked; return; } band = true; sor('/hisob/obuna/avto', { k: o.k, yoq: cb.checked }).then(function () { band = false; yukla(); }).catch(function () { band = false; cb.checked = !cb.checked; }); });
    if (o.faol) {
      var oyQ = Math.floor((o.gacha - Date.now() / 1000) / (30 * 86400)), bk = el('button', 'tugma kich', 'Bekor qiliş', 'Отменить'); bk.type = 'button';
      bk.addEventListener('click', function () {
        var qs = o.qaytadi != null ? o.qaytadi : 0; oyQ = o.oyQ != null ? o.oyQ : oyQ;
        var m = oyQ > 0 ? T('Obunani bekor qilasizmi?\n\nHamyonga ' + som(qs) + ' söm qaytadi: oldindan tölangan ' + oyQ + ' ta töliq oy uçun. Işlatilgan oylar oddiy narxda, çegirmasiz hisoblandi.\n\nJoriy oy oxirigaça obuna işlayveradi.', 'Отменить подписку?\n\nВ кошелёк вернётся ' + som(qs) + ' сум: за оплаченные вперёд полные месяцы (' + oyQ + '). Использованные месяцы посчитаны по обычной цене, без скидки.\n\nДо конца текущего месяца подписка действует.')
          : T('Obunani bekor qilasizmi?\n\nQaytariladigan töliq oy yöq: obuna ' + sanaS(o.gacha) + ' gaça işlaydi va uzaytirilmaydi.', 'Отменить подписку?\n\nПолных месяцев к возврату нет: подписка действует до ' + sanaS(o.gacha) + ' и не продлится.');
        if (!window.confirm(m) || band) return; band = true;
        sor('/hisob/obuna/bekor', { k: o.k }).then(function (j) { band = false; if (j._kod === 200) window.alert(T('Bekor qilindi. Hamyonga ' + som(j.qaytdi) + ' söm qaytdi.', 'Отменено. В кошелёк возвращено ' + som(j.qaytdi) + ' сум.')); yukla(); }).catch(function () { band = false; });
      });
      qo.appendChild(bk);
    }
    t.appendChild(qo); r.appendChild(t); w.appendChild(r);
  }
  function pullik(q) {
    var w = el('div', 'hy-pul');
    w.appendChild(el('h3', 'hy-pul-s', 'Obunalar va pullik xizmatlar', 'Подписки и платные услуги'));
    w.appendChild(el('p', 'hy-izoh', 'Pul faqat siz tasdiqlaganingizda yechiladi. Muddatini istalgan payt oldindan uzaytirişingiz mumkin — yangi muddat hozirgisining oxiridan qöşiladi. 3, 6 va 12 oyga olsangiz arzonroq. Bekor qilsangiz, işlatilmagan töliq oylar puli hamyonga qaytadi, işlatilgan oylar esa çegirmasiz narxda hisoblanadi.', 'Деньги списываются только после вашего подтверждения. Продлить можно заранее в любой момент — новый срок добавится к концу текущего. На 3, 6 и 12 месяцев дешевле. При отмене деньги за неиспользованные полные месяцы вернутся в кошелёк, а использованные месяцы считаются по цене без скидки.'));
    if (!OB) { w.appendChild(el('p', 'hs-bos', 'Obunalar yuklanmadi — sahifani yangilang.', 'Подписки не загрузились — обновите страницу.')); q.appendChild(w); return; }
    (OB.obunalar || []).forEach(function (o) { if (o.k === 'thtax' && !o.ochiq) return; if (o.k === 'galochka' && D.holat === 'qoralama' && !o.faol) return; karta(w, o); });
    var kf = D.narx_hol && D.narx_hol.kelgusi && D.narx_hol.kelgusi.foiz !== bf() ? D.narx_hol.kelgusi : null, kfs = kf ? kun(kf.vaqt) : '';   // foiz özgarişi rejalaştirilgan bölsa — sanasi bilan
    var fz = function (k) { var x = ol(k); return x && x.foiz || 0; };
    w.appendChild(el('p', 'hy-izoh', 'Narxlar BHMga boğliq: töliq obuna — ' + fz('hammasi') + '%, tasdiq belgisi — ' + bf() + '%' + (kf ? ', ' + kfs + ' dan ' + kf.foiz + '%' : '') + ', THE HISOBCHI Ijara obyekti — ' + fz('thijara') + '%, THE HISOBCHI Tax korxonasi — ' + fz('thtax') + '%. Narx özgarsa, tölangan muddat narxi özgarmaydi.', 'Цены привязаны к БРВ: полная подписка — ' + fz('hammasi') + '%, знак — ' + bf() + '%' + (kf ? ', с ' + kfs + ' — ' + kf.foiz + '%' : '') + ', объект THE HISOBCHI Ijara — ' + fz('thijara') + '%, организация THE HISOBCHI Tax — ' + fz('thtax') + '%. При изменении цены оплаченный срок не меняется.'));
    w.appendChild(el('p', 'hy-izoh', 'Boşqa hamma narsa bepul: e’lon joylaştiriş va uzaytiriş, mijozlar bilan yozişiş, soliq kalendari, kalkulyatorlar, THE HISOBCHI Office, Ijara (5 tagaça obyekt).', 'Всё остальное бесплатно: размещение и продление объявления, переписка с клиентами, налоговый календарь, калькуляторы, THE HISOBCHI Office, Ijara (до 5 объектов).'));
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
    balans(q); pullik(q); otkazma(q); tarix(q);
    q.appendChild(el('p', 'hy-izoh hy-oxir', 'Hamyonga tuşgan mablağ THE HISOBCHI xizmatlari uçun oldindan tölov hisoblanadi va faqat platforma içida — tasdiq belgisi va boşqa xizmatlarimiz uçun işlatiladi. Mablağ heç qanday şaklda qaytarilmaydi: naqd pulda ham, kartaga yoki hisob raqamiga ötkazma orqali ham. Bonus balans boşqa mutaxassisga ötkazilmaydi. Şu sababli hamyonni kerakli summaga töldirişingizni tavsiya qilamiz.', 'Средства, поступившие на кошелёк, — предоплата за услуги THE HISOBCHI и используются только внутри платформы: для знака подтверждения и других наших услуг. Средства не возвращаются ни в какой форме — ни наличными, ни переводом на карту или банковский счёт. Бонусный баланс другому специалисту не передаётся. Поэтому рекомендуем пополнять кошелёк на нужную сумму.'));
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

/* THE HISOBCHI sayti: ta'til puli va foydalanilmagan ta'til uchun kompensatsiya kalkulyatori (tatil-kalkulyator.html).
   Mehnat kodeksi (28.10.2022): 217-m. — eng kam asosiy ta'til 21 kalendar kun; ta'til davriga to'g'ri kelgan ishlanmaydigan
   bayram kunlari ta'til muddatiga kirmaydi (ta'til shuncha uzayadi); 257-m. — o'rtacha kunlik ish haqi = oldingi 12 oydagi
   o'rtacha oylik ÷ 25,3 (olti kunlik ish haftasi). Ta'til puli yakshanbalarsiz kunlar uchun to'lanadi (21 kun → 18 kun);
   kompensatsiyada ham yakshanbalar chiqariladi (234-m. 3-q.). Ta'til puli oylik kabi JShDS 12% ga tortiladi.
   Hammasi brauzerda hisoblanadi. taqvim.js dan keyin, sayt.js dan OLDIN ulanadi. */
(function () {
  'use strict';
  var K = document.getElementById('tatil'); if (!K) return;
  var BAYRAM = (window.TH_TAQVIM || { bayram: {} }).bayram;
  var JSHDS = 0.12, INPS = 0.001;
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function som(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function son(s) { return Number(String(s).replace(/[^\d]/g, '')) || 0; }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function oqi(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; }
  function sana(d) { return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear(); }
  function ertasi(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + (n || 1)); }

  var holat = { yon: 't' };
  function seg(nomUz, nomRu, vars, kalit, fn) {
    var g = el('div', 'kl-g'); g.appendChild(el('span', 'kl-gs', nomUz, nomRu));
    var s = el('div', 'kl-seg'); s.setAttribute('role', 'radiogroup');
    vars.forEach(function (v) {
      var b = el('button', '', v[1], v[2]); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', holat[kalit] === v[0] ? 'true' : 'false');
      b.addEventListener('click', function () { holat[kalit] = v[0]; var bb = s.querySelectorAll('button'); for (var i = 0; i < bb.length; i++) bb[i].setAttribute('aria-checked', bb[i] === b ? 'true' : 'false'); fn(); });
      s.appendChild(b);
    });
    g.appendChild(s); return g;
  }
  function maydon(uz, ru, input, qosh, izUz, izRu) {
    var l = el('label', 'ox-may'); l.appendChild(el('span', 'kl-gs', uz, ru));
    var w = el('div', 'ox-iw'); w.appendChild(input); if (qosh) w.appendChild(qosh); l.appendChild(w);
    if (izUz) l.appendChild(el('small', 'ox-iz', izUz, izRu)); return l;
  }
  function kirit(ph, qiymat) { var i = document.createElement('input'); i.type = 'text'; i.inputMode = 'numeric'; i.autocomplete = 'off'; i.className = 'ox-kirit'; i.placeholder = ph; if (qiymat != null) i.value = qiymat; return i; }
  function kun(uz, ru) { return el('span', 'ox-som', uz || 'kun', ru || 'дн.'); }

  var tan = el('div', 'kl-tanlov');
  tan.appendChild(seg('Nimani hisoblaymiz?', 'Что считаем?', [['t', 'Ta’til puli', 'Отпускные'], ['k', 'Işdan böşaganda kompensatsiya', 'Компенсация при увольнении']], 'yon', korsat));
  K.appendChild(tan);

  var bugun = new Date(); bugun.setHours(0, 0, 0, 0);
  var iO = kirit('6 000 000');
  // ta'til puli
  var fT = el('div', 'px-forma');
  var iB = document.createElement('input'); iB.type = 'date'; iB.className = 'ox-kirit px-sana'; iB.value = iso(ertasi(bugun, 7));
  var iK = kirit('21', '21');
  fT.appendChild(maydon('Ta’til boşlanadigan kun', 'Первый день отпуска', iB));
  fT.appendChild(maydon('Ta’til davomiyligi', 'Продолжительность отпуска', iK, kun(), 'Kalendar kunlar: eng kamida 21, staj uçun har 5 yilga +2 kun', 'Календарные дни: минимум 21, за стаж +2 дня за каждые 5 лет'));
  // kompensatsiya
  var fK = el('div', 'px-forma');
  var iY = kirit('21', '21'), iM = kirit('12', '12'), iI = kirit('0', '0');
  fK.appendChild(maydon('Yillik ta’til', 'Ежегодный отпуск', iY, kun(), 'Kalendar kunlar', 'Календарные дни'));
  fK.appendChild(maydon('Işlagan oylar', 'Отработано месяцев', iM, kun('oy', 'мес.'), 'Ta’til olinmagan davr, oylarda', 'Период, за который не брали отпуск'));
  fK.appendChild(maydon('Şu davrda olingan ta’til', 'Использовано за этот период', iI, kun(), 'Kalendar kunlar', 'Календарные дни'));

  var fO = el('div', 'px-forma');
  fO.appendChild(maydon('Örtaça oylik iş haqi', 'Средняя месячная зарплата', iO, el('span', 'ox-som', 'söm', 'сум'), 'Oxirgi 12 oydagi iş haqi, ustama va mukofotlar ÷ 12', 'Зарплата, надбавки и премии за 12 месяцев ÷ 12'));
  K.appendChild(fO); K.appendChild(fT); K.appendChild(fK);

  iO.addEventListener('input', function () { var v = son(iO.value); iO.value = v ? som(v) : ''; hisobla(); });
  [iK, iY, iM, iI].forEach(function (x) { x.addEventListener('input', function () { x.value = x.value === '' ? '' : String(son(x.value)); hisobla(); }); });
  [iB].forEach(function (x) { x.addEventListener('input', hisobla); x.addEventListener('change', hisobla); });

  var nat = el('div', 'ox-nat'); K.appendChild(nat);
  function qator(uz, ru, qiymat, birlik, cls, izohUz, izohRu) {
    var r = el('div', 'ox-q' + (cls ? ' ' + cls : '')); var c = el('div', 'ox-qm'); c.appendChild(el('span', '', uz, ru));
    if (izohUz) c.appendChild(el('small', '', izohUz, izohRu)); r.appendChild(c);
    var b = el('b', '', qiymat + ' ', null); if (birlik) b.appendChild(el('span', '', birlik[0], birlik[1])); r.appendChild(b); return r;
  }
  var SOM = ['söm', 'сум'], KUN = ['kun', 'дн.'];
  function bos(uz, ru) { nat.appendChild(el('p', 'kl-bos', uz, ru)); }
  function soliq(blok, jami) {
    var j = jami * JSHDS;
    blok.appendChild(qator('JŞDS (12%)', 'НДФЛ (12%)', som(j), SOM, '', 'Şundan INPS (0,1%) — ' + som(jami * INPS) + ' söm', 'В том числе ИНПС (0,1%) — ' + som(jami * INPS) + ' сум'));
    blok.appendChild(qator('Qölga tegadi', 'На руки', som(jami - j), SOM, 'ox-asosiy'));
  }
  function korsat() { fT.style.display = holat.yon === 't' ? '' : 'none'; fK.style.display = holat.yon === 'k' ? '' : 'none'; hisobla(); }

  function hisobla() {
    nat.textContent = '';
    var o = son(iO.value);
    if (!o) { bos('Örtaça oylikni kiriting — natija darhol çiqadi.', 'Введите среднюю зарплату — результат появится сразу.'); return; }
    var kunlik = o / 25.3;
    var x1 = el('div', 'ox-blok'), x2 = el('div', 'ox-blok');
    x1.appendChild(el('h3', '', 'Hisob', 'Расчёт')); x2.appendChild(el('h3', '', 'Natija', 'Итог'));
    if (holat.yon === 't') {
      var b = oqi(iB.value), n = son(iK.value);
      if (!b || !n) { bos('Boşlaniş kuni va ta’til kunlarini kiriting.', 'Введите дату начала и число дней отпуска.'); return; }
      if (n > 120) { bos('Ta’til kunlari juda köp — tekşirib qayta kiriting.', 'Слишком много дней отпуска — проверьте ввод.'); return; }
      var d = b, sanaldi = 0, bay = 0, yak = 0, tol = 0, oxir = b;
      while (sanaldi < n) {
        if (BAYRAM[iso(d)]) bay++;
        else { sanaldi++; oxir = d; if (d.getDay() === 0) yak++; else tol++; }
        d = ertasi(d);
      }
      var ishga = ertasi(oxir); while (ishga.getDay() === 0 || BAYRAM[iso(ishga)]) ishga = ertasi(ishga);
      x1.appendChild(qator('Ta’til davri', 'Период отпуска', String(n + bay), KUN, '', sana(b) + ' – ' + sana(oxir) + (bay ? ' (' + bay + ' bayram kuni hisobiga uzaydi)' : ''), sana(b) + ' – ' + sana(oxir) + (bay ? ' (продлён на ' + bay + ' праздн. дн.)' : '')));
      x1.appendChild(qator('Haq tölanadigan kunlar', 'Оплачиваемых дней', String(tol), KUN, '', n + ' kun − ' + yak + ' yakşanba', n + ' дн. − ' + yak + ' воскр.'));
      x1.appendChild(qator('Örtaça kunlik iş haqi', 'Средний дневной заработок', som(kunlik), SOM, '', som(o) + ' ÷ 25,3', som(o) + ' ÷ 25,3'));
      x1.appendChild(qator('Işga çiqiş kuni', 'Выход на работу', sana(ishga), null));
      var jami = kunlik * tol;
      x2.appendChild(qator('Ta’til puli', 'Отпускные', som(jami), SOM, '', som(kunlik) + ' × ' + tol + ' kun', som(kunlik) + ' × ' + tol + ' дн.'));
      soliq(x2, jami);
      nat.appendChild(x1); nat.appendChild(x2);
    } else {
      var yil = son(iY.value), oy = son(iM.value), ish = son(iI.value);
      if (!yil || !oy) { bos('Yillik ta’til va işlagan oylarni kiriting.', 'Введите ежегодный отпуск и отработанные месяцы.'); return; }
      var hosil = yil / 12 * oy, qol = Math.max(0, Math.round(hosil - ish));
      if (!qol) { bos('Foydalanilmagan ta’til kunlari yöq — kompensatsiya tölanmaydi.', 'Неиспользованных дней отпуска нет — компенсация не выплачивается.'); return; }
      var yk = Math.floor(qol / 7), tk = qol - yk, kj = kunlik * tk;
      x1.appendChild(qator('Töplangan ta’til', 'Заработано дней отпуска', String(Math.round(hosil * 100) / 100).replace('.', ','), KUN, '', yil + ' ÷ 12 × ' + oy + ' oy', yil + ' ÷ 12 × ' + oy + ' мес.'));
      x1.appendChild(qator('Foydalanilmagan kunlar', 'Неиспользованных дней', String(qol), KUN, '', ish ? 'Olingan ' + ish + ' kun ayirildi, butun kungaça yaxlitlandi' : 'Butun kungaça yaxlitlandi', ish ? 'За вычетом ' + ish + ' исп. дн., округлено до целых' : 'Округлено до целых'));
      x1.appendChild(qator('Haq tölanadigan kunlar', 'Оплачиваемых дней', String(tk), KUN, '', qol + ' kun − ' + yk + ' yakşanba', qol + ' дн. − ' + yk + ' воскр.'));
      x1.appendChild(qator('Örtaça kunlik iş haqi', 'Средний дневной заработок', som(kunlik), SOM, '', som(o) + ' ÷ 25,3', som(o) + ' ÷ 25,3'));
      x2.appendChild(qator('Kompensatsiya', 'Компенсация', som(kj), SOM, '', som(kunlik) + ' × ' + tk + ' kun', som(kunlik) + ' × ' + tk + ' дн.'));
      soliq(x2, kj);
      nat.appendChild(x1); nat.appendChild(x2);
    }
  }
  korsat();

  var past = el('div', 'kl-past');
  var b1 = el('div', 'kl-taklif');
  b1.appendChild(el('h3', '', 'Kadr va iş haqi hisobini topşiring', 'Доверьте кадры и зарплату'));
  b1.appendChild(el('p', '', 'Ta’til, kasallik varaqasi, oylik va hisobotlarni bir mutaxassis yuritadi.', 'Отпуска, больничные, зарплату и отчёты ведёт один специалист.'));
  var a1 = el('a', 'tugma asosiy', 'Buxgalter topiş', 'Найти бухгалтера'); a1.href = 'hamkorlar.html?y=buxgalteriya'; b1.appendChild(a1);
  var b2 = el('div', 'kl-taklif kl-oq');
  b2.appendChild(el('h3', '', 'Kasallik varaqasi', 'Больничный'));
  b2.appendChild(el('p', '', 'Yangi tartib böyiça nafaqa: iş beruvçi va Jamğarma uluşi.', 'Пособие по новым правилам: доли работодателя и Фонда.'));
  var a2 = el('a', 'tugma', 'Hisoblaş', 'Рассчитать'); a2.href = 'kasallik-kalkulyator.html'; b2.appendChild(a2);
  past.appendChild(b1); past.appendChild(b2); K.appendChild(past);
  K.appendChild(el('p', 'kl-izoh', 'Hisob Mehnat kodeksining 217-, 234- va 257-moddalari böyiça: örtaça kunlik iş haqi olti kunlik iş haftasidan (25,3) kelib çiqadi, yakşanbalar tölanmaydi, ta’tilga tuşgan bayram kunlari ta’tilni uzaytiradi. Örtaça oylikka nimalar kirişi va hisob davridan çiqariladigan kunlar korxonangizdagi holatga bağliq — bu hisob möljal uçun.', 'Расчёт по статьям 217, 234 и 257 Трудового кодекса: средний дневной заработок исходя из шестидневки (25,3), воскресенья не оплачиваются, праздники внутри отпуска продлевают его. Состав средней зарплаты и исключаемые периоды зависят от ситуации на предприятии — расчёт ориентировочный.'));
})();

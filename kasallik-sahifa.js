/* THE HISOBCHI sayti: kasallik varaqasi (vaqtincha mehnatga layoqatsizlik nafaqasi) kalkulyatori (kasallik-kalkulyator.html).
   Manba: VMQ 17.12.2025 796-son, 4-ilova (Nizom), 2026-yil 1-iyuldan boshlangan sug'urta hodisalari uchun:
   16-b. Nafaqa = O'OIH ÷ 25,3 × SK × KS;  17-b. yakshanba va ishlanmaydigan bayram kunlari hisobga olinmaydi;
   18-b. SK: 6–96 oy staj — 60%, 97+ oy — 80%;  19-b. imtiyozli toifa +20 foiz bandi (bittasi), yilda 77 kalendar kundan
   oshgan kunlar uchun −10 foiz bandi;  20-b. yilda 182 kalendar kungacha, kalendar yildagi dastlabki 5 kun — ish beruvchi,
   6-kundan — Jamg'arma;  26-b. O'OIH — oldingi 12 oy, 10 × MHTEKM dan oshgani hisobga olinmaydi.
   Hammasi brauzerda hisoblanadi. sayt.js dan OLDIN ulanadi. */
(function () {
  'use strict';
  var K = document.getElementById('kasallik'); if (!K) return;
  // Mehnatga haq to'lashning eng kam miqdori (MHTEKM), sana bo'yicha
  var MHTEKM = [['2026-09-01', 1360000], ['2025-08-01', 1271000]];
  // Ishlanmaydigan bayram kunlari (Mehnat kodeksi 207-m.; hayit sanalari farmon bilan aniqlanadi)
  var BAYRAM = { '2026-01-01': 1, '2026-03-08': 1, '2026-03-20': 1, '2026-03-21': 1, '2026-05-09': 1, '2026-05-27': 1, '2026-09-01': 1, '2026-10-01': 1, '2026-12-08': 1,
    '2027-01-01': 1, '2027-03-08': 1, '2027-03-10': 1, '2027-03-21': 1, '2027-05-09': 1, '2027-05-17': 1, '2027-09-01': 1, '2027-10-01': 1, '2027-12-08': 1 };
  var BOSH_SANA = '2026-07-01';

  function til() { return document.documentElement.lang === 'ru' ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function som(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function son(s) { return Number(String(s).replace(/[^\d]/g, '')) || 0; }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function oqi(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; }
  function sana(d) { return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear(); }
  function eng(s) { for (var i = 0; i < MHTEKM.length; i++) if (s >= MHTEKM[i][0]) return MHTEKM[i][1]; return MHTEKM[MHTEKM.length - 1][1]; }

  var holat = { staj: 'o', imt: 0 };
  function seg(nomUz, nomRu, vars, kalit) {
    var g = el('div', 'kl-g'); g.appendChild(el('span', 'kl-gs', nomUz, nomRu));
    var s = el('div', 'kl-seg'); s.setAttribute('role', 'radiogroup');
    vars.forEach(function (v) {
      var b = el('button', '', v[1], v[2]); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', holat[kalit] === v[0] ? 'true' : 'false');
      b.addEventListener('click', function () { holat[kalit] = v[0]; var bb = s.querySelectorAll('button'); for (var i = 0; i < bb.length; i++) bb[i].setAttribute('aria-checked', bb[i] === b ? 'true' : 'false'); hisobla(); });
      s.appendChild(b);
    });
    g.appendChild(s); return g;
  }
  function maydon(uz, ru, input, qosh, izUz, izRu) {
    var l = el('label', 'ox-may'); l.appendChild(el('span', 'kl-gs', uz, ru));
    var w = el('div', 'ox-iw'); w.appendChild(input); if (qosh) w.appendChild(qosh); l.appendChild(w);
    if (izUz) l.appendChild(el('small', 'ox-iz', izUz, izRu)); return l;
  }
  function kirit(ph, mode) { var i = document.createElement('input'); i.type = 'text'; i.inputMode = mode || 'numeric'; i.autocomplete = 'off'; i.className = 'ox-kirit'; i.placeholder = ph; return i; }

  var tan = el('div', 'kl-tanlov');
  tan.appendChild(seg('Suğurta staji', 'Страховой стаж', [['k', '6 oydan kam', 'Меньше 6 мес.'], ['o', '6 oy – 8 yil', '6 мес. – 8 лет'], ['y', '8 yildan ortiq', 'Больше 8 лет']], 'staj'));
  tan.appendChild(seg('Imtiyozli toifa', 'Льготная категория', [[0, 'Yöq', 'Нет'], [1, 'Bor', 'Есть']], 'imt'));
  tan.appendChild(el('p', 'kk-imt', 'Imtiyozli toifa: I yoki II guruh nogironligi bor, 18 yoşgaça 4 va undan ortiq farzandi bor yoki nogironligi bor farzandni tarbiyalayotgan şaxs.', 'Льготная категория: инвалидность I или II группы, четверо и более детей до 18 лет или воспитание ребёнка с инвалидностью.'));
  K.appendChild(tan);

  var bugun = new Date(); bugun.setHours(0, 0, 0, 0);
  var fq = el('div', 'px-forma');
  var iO = kirit('6 000 000');
  var iB = document.createElement('input'); iB.type = 'date'; iB.className = 'ox-kirit px-sana'; iB.value = iso(new Date(bugun.getTime() - 9 * 86400000));
  var iT = document.createElement('input'); iT.type = 'date'; iT.className = 'ox-kirit px-sana'; iT.value = iso(bugun);
  var iA = kirit('0'); iA.value = '0';
  fq.appendChild(maydon('Örtaça oylik iş haqi', 'Средняя месячная зарплата', iO, el('span', 'ox-som', 'söm', 'сум'), 'Oxirgi 12 oydagi hisoblangan iş haqi ÷ 12', 'Начисленная зарплата за последние 12 месяцев ÷ 12'));
  fq.appendChild(maydon('Kasallik varaqasi boşlangan kun', 'Начало больничного', iB));
  fq.appendChild(maydon('Kasallik varaqasi tugagan kun', 'Окончание больничного', iT));
  fq.appendChild(maydon('Şu yil avval kasallik varaqasida bölgan kunlar', 'Дней на больничном ранее в этом году', iA, el('span', 'ox-som', 'kun', 'дн.'), 'Kalendar kunlar. Bilmasangiz 0 qoldiring', 'Календарные дни. Если не знаете — оставьте 0'));
  K.appendChild(fq);
  iO.addEventListener('input', function () { var v = son(iO.value); iO.value = v ? som(v) : ''; hisobla(); });
  iA.addEventListener('input', function () { iA.value = String(son(iA.value) || (iA.value === '' ? '' : 0)); hisobla(); });
  [iB, iT].forEach(function (x) { x.addEventListener('input', hisobla); x.addEventListener('change', hisobla); });

  var nat = el('div', 'ox-nat'); K.appendChild(nat);
  function qator(uz, ru, qiymat, birlik, cls, izohUz, izohRu) {
    var r = el('div', 'ox-q' + (cls ? ' ' + cls : '')); var c = el('div', 'ox-qm'); c.appendChild(el('span', '', uz, ru));
    if (izohUz) c.appendChild(el('small', '', izohUz, izohRu)); r.appendChild(c);
    var b = el('b', '', qiymat + ' ', null); if (birlik) b.appendChild(el('span', '', birlik[0], birlik[1])); r.appendChild(b); return r;
  }
  function bos(uz, ru) { nat.appendChild(el('p', 'kl-bos', uz, ru)); }
  function foiz(x) { return String(Math.round(x * 100)) + '%'; }

  function hisobla() {
    nat.textContent = '';
    var o = son(iO.value), b = oqi(iB.value), t = oqi(iT.value), avval = son(iA.value);
    if (!o || !b || !t) { bos('Iş haqi va sanalarni kiriting — nafaqa darhol hisoblanadi.', 'Введите зарплату и даты — пособие рассчитается сразу.'); return; }
    if (t < b) { bos('Tugaş kuni boşlanişdan oldin bölişi mumkin emas.', 'Дата окончания не может быть раньше начала.'); return; }
    if (iso(b) < BOSH_SANA) { bos('Bu kalkulyator 2026-yil 1-iyuldan keyin boşlangan kasallik varaqalari uçun. Undan oldingilari eski tartibda — iş beruvçi tölaydi.', 'Калькулятор для больничных, начавшихся с 1 июля 2026 года. Более ранние оплачиваются по старому порядку — работодателем.'); return; }
    if (holat.staj === 'k') { bos('Suğurta staji 6 oydan kam bölsa, Nizomga köra nafaqa tayinlanmaydi.', 'При страховом стаже меньше 6 месяцев пособие по Положению не назначается.'); return; }
    var chek = 10 * eng(iso(b)), asos = Math.min(o, chek), kunlik = asos / 25.3;
    var sk0 = (holat.staj === 'y' ? 0.8 : 0.6) + (holat.imt ? 0.2 : 0);
    var r = { ib: { k: 0, s: 0 }, jm: { k: 0, s: 0 }, yak: 0, bay: 0, ortiq: 0, kam: 0, kal: 0 };
    var yil = b.getFullYear(), c = avval;
    for (var d = new Date(b); d <= t; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
      if (d.getFullYear() !== yil) { yil = d.getFullYear(); c = 0; }
      c++; r.kal++;
      if (c > 182) { r.ortiq++; continue; }
      if (d.getDay() === 0) { r.yak++; continue; }
      if (BAYRAM[iso(d)]) { r.bay++; continue; }
      var sk = Math.min(1, sk0 - (c > 77 ? 0.1 : 0)); if (c > 77) r.kam++;
      var q = c <= 5 ? r.ib : r.jm; q.k++; q.s += kunlik * sk;
    }
    var tk = r.ib.k + r.jm.k, jami = r.ib.s + r.jm.s;
    var x1 = el('div', 'ox-blok');
    x1.appendChild(el('h3', '', 'Hisob', 'Расчёт'));
    x1.appendChild(qator('Kasallik varaqasidagi kunlar', 'Дней по больничному', String(r.kal), ['kun', 'дн.'], '', sana(b) + ' – ' + sana(t), sana(b) + ' – ' + sana(t)));
    var chiq = r.yak + r.bay;
    x1.appendChild(qator('Tölanadigan kunlar', 'Оплачиваемых дней', String(tk), ['kun', 'дн.'], '', chiq ? 'Yakşanba va bayram kunlari çiqarildi: ' + chiq : 'Yakşanba va bayram kunlari çiqariladi', chiq ? 'Исключены воскресенья и праздники: ' + chiq : 'Воскресенья и праздники исключаются'));
    x1.appendChild(qator('Hisobga olinadigan oylik', 'Учитываемая зарплата', som(asos), ['söm', 'сум'], '', o > chek ? '10 × ' + som(eng(iso(b))) + ' = ' + som(chek) + ' söm çegarasi qöllandi' : 'Çegara: 10 × eng kam iş haqi = ' + som(chek) + ' söm', o > chek ? 'Применён предел 10 × ' + som(eng(iso(b))) + ' = ' + som(chek) + ' сум' : 'Предел: 10 × МРОТ = ' + som(chek) + ' сум'));
    x1.appendChild(qator('Staj koeffitsiyenti', 'Коэффициент стажа', foiz(Math.min(1, sk0)), null, '', holat.imt ? 'Imtiyozli toifa uçun +20 foiz bandi bilan' : '', holat.imt ? 'С учётом +20 п.п. для льготной категории' : ''));
    x1.appendChild(qator('Bir kunlik nafaqa', 'Пособие за один день', som(kunlik * Math.min(1, sk0)), ['söm', 'сум'], '', som(asos) + ' ÷ 25,3 × ' + foiz(Math.min(1, sk0)), som(asos) + ' ÷ 25,3 × ' + foiz(Math.min(1, sk0))));
    var x2 = el('div', 'ox-blok');
    x2.appendChild(el('h3', '', 'Kim tölaydi', 'Кто платит'));
    x2.appendChild(qator('Iş beruvçi', 'Работодатель', som(r.ib.s), ['söm', 'сум'], '', r.ib.k + ' kun — yildagi dastlabki 5 kun içida', r.ib.k + ' дн. — в пределах первых 5 дней года'));
    x2.appendChild(qator('Ijtimoiy suğurta jamğarmasi', 'Фонд социального страхования', som(r.jm.s), ['söm', 'сум'], '', r.jm.k + ' kun — kartaga avtomatik tuşadi', r.jm.k + ' дн. — поступает на карту автоматически'));
    x2.appendChild(qator('Jami nafaqa', 'Итого пособие', som(jami), ['söm', 'сум'], 'ox-asosiy', 'Soliq uşlanişidan oldingi summa', 'Сумма до удержания налога'));
    nat.appendChild(x1); nat.appendChild(x2);
    if (r.kam) nat.appendChild(el('p', 'ox-yil', 'Yil boşidan 77 kundan oşgan ' + r.kam + ' kun uçun koeffitsiyent 10 foiz bandiga kamaytirildi.', 'За ' + r.kam + ' дн. сверх 77 дней в году коэффициент снижен на 10 п.п.'));
    if (r.ortiq) nat.appendChild(el('p', 'ox-yil', 'Yilda 182 kundan oşgan ' + r.ortiq + ' kun tölanmaydi (bola parvarişi bundan mustasno).', 'Сверх 182 дней в году ' + r.ortiq + ' дн. не оплачиваются (кроме ухода за ребёнком).'));
    if (r.jm.k) {
      var u = t.getDate() <= 15 ? 'şu oyning 25-sanasigaça' : 'keyingi oyning 10-sanasigaça', ur = t.getDate() <= 15 ? 'до 25-го числа этого месяца' : 'до 10-го числа следующего месяца';
      nat.appendChild(el('p', 'ox-yil', 'Jamğarma ulushi tayinlangandan keyin ' + u + ' tölanadi.', 'Доля Фонда выплачивается после назначения ' + ur + '.'));
    }
  }
  hisobla();

  var past = el('div', 'kl-past');
  var b1 = el('div', 'kl-taklif');
  b1.appendChild(el('h3', '', 'Hisob-kitobni buxgalterga topşiring', 'Доверьте расчёты бухгалтеру'));
  b1.appendChild(el('p', '', 'Kasallik varaqalari, ta’til va oylikni bir joyda yuritadigan mutaxassis toping.', 'Найдите специалиста, который ведёт больничные, отпуска и зарплату в одном месте.'));
  var a1 = el('a', 'tugma asosiy', 'Buxgalter topiş', 'Найти бухгалтера'); a1.href = 'ariza.html?y=buxgalteriya'; b1.appendChild(a1);
  var b2 = el('div', 'kl-taklif kl-oq');
  b2.appendChild(el('h3', '', 'Oylik kalkulyatori', 'Калькулятор зарплаты'));
  b2.appendChild(el('p', '', 'Oylikdan JShDS, qölga tegadigan summa va iş beruvçining ijtimoiy soliği.', 'НДФЛ, сумма на руки и социальный налог работодателя.'));
  var a2 = el('a', 'tugma', 'Hisoblaş', 'Рассчитать'); a2.href = 'oylik-kalkulyator.html'; b2.appendChild(a2);
  past.appendChild(b1); past.appendChild(b2); K.appendChild(past);
  K.appendChild(el('p', 'kl-izoh', 'Hisob Vazirlar Mahkamasining 2025-yil 17-dekabrdagi 796-son qaroriga 4-ilova (Nizom) böyiça, 2026-yil 1-iyuldan boşlangan kasallik varaqalari uçun. Bola parvarişi, homiladorlik va tuğiş nafaqalari boşqa qoidalar böyiça hisoblanadi. Aniq summani Jamğarma tayinlaydi; bu hisob möljal uçun.', 'Расчёт по Положению (приложение 4 к постановлению Кабмина № 796 от 17 декабря 2025 года) для больничных, начавшихся с 1 июля 2026 года. Уход за ребёнком, пособия по беременности и родам считаются по другим правилам. Точную сумму назначает Фонд; расчёт ориентировочный.'));
})();

/* THE HISOBCHI sayti: soliq penyasi kalkulyatori (penya-kalkulyator.html).
   Soliq kodeksi 110-modda: kechiktirilgan har bir kun uchun to'lanmagan summaning Markaziy bank asosiy stavkasining 1/300 qismi miqdorida.
   Stavka sahifa ochilganda api.thehisobchi.uz/malumot dan yangilanadi (taqvim.js); quyidagi STAVKA — zaxira.
   Kunlar: muddatdan keyingi kundan to'lov kunigacha (to'lov kuni bilan, buxgalter.uz namunasidagidek: 16.04–15.05 = 30 kun). Hammasi brauzerda hisoblanadi. sayt.js dan OLDIN ulanadi. */
(function () {
  'use strict';
  var K = document.getElementById('penya'); if (!K) return;
  var STAVKA = 14;   // Markaziy bank asosiy stavkasi, % (2026-yil 4-noyabr qarori)
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function som(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function son(s) { return Number(String(s).replace(/[^\d]/g, '')) || 0; }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function oqi(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; }
  function sana(d) { return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear(); }

  function maydon(uz, ru, input, qosh) {
    var l = el('label', 'ox-may'); l.appendChild(el('span', 'kl-gs', uz, ru));
    var w = el('div', 'ox-iw'); w.appendChild(input); if (qosh) w.appendChild(qosh); l.appendChild(w); return l;
  }
  var bugun = new Date(); bugun.setHours(0, 0, 0, 0);
  var oldin = new Date(bugun.getFullYear(), bugun.getMonth() - 1, 15);
  var fq = el('div', 'px-forma');
  var iQ = document.createElement('input'); iQ.type = 'text'; iQ.inputMode = 'numeric'; iQ.autocomplete = 'off'; iQ.className = 'ox-kirit'; iQ.placeholder = '10 000 000';
  var iM = document.createElement('input'); iM.type = 'date'; iM.className = 'ox-kirit px-sana'; iM.value = iso(oldin);
  var iT = document.createElement('input'); iT.type = 'date'; iT.className = 'ox-kirit px-sana'; iT.value = iso(bugun);
  var iS = document.createElement('input'); iS.type = 'text'; iS.inputMode = 'decimal'; iS.className = 'ox-kirit px-st'; iS.value = String(STAVKA);
  fq.appendChild(maydon('Kechiktirilgan soliq summasi', 'Сумма просроченного налога', iQ, el('span', 'ox-som', 'söm', 'сум')));
  fq.appendChild(maydon('Tölov muddati (oxirgi kun)', 'Срок уплаты (последний день)', iM));
  fq.appendChild(maydon('Tölangan yoki tölanadigan kun', 'Дата фактической уплаты', iT));
  fq.appendChild(maydon('Markaziy bank asosiy stavkasi', 'Основная ставка Центробанка', iS, el('span', 'ox-som', '%', '%')));
  K.appendChild(fq);
  iQ.addEventListener('input', function () { var v = son(iQ.value); iQ.value = v ? som(v) : ''; hisobla(); });
  [iM, iT, iS].forEach(function (x) { x.addEventListener('input', hisobla); x.addEventListener('change', hisobla); });

  var nat = el('div', 'ox-nat'); K.appendChild(nat);
  function qator(uz, ru, qiymat, birlik, cls, izohUz, izohRu) {
    var r = el('div', 'ox-q' + (cls ? ' ' + cls : '')); var c = el('div', 'ox-qm'); c.appendChild(el('span', '', uz, ru));
    if (izohUz) c.appendChild(el('small', '', izohUz, izohRu)); r.appendChild(c);
    var b = el('b', '', qiymat + ' ', null); if (birlik) b.appendChild(el('span', '', birlik[0], birlik[1])); r.appendChild(b); return r;
  }
  function hisobla() {
    nat.textContent = '';
    var q = son(iQ.value), m = oqi(iM.value), t = oqi(iT.value), st = Number(String(iS.value).replace(',', '.'));
    if (!q || !m || !t || !(st > 0)) { nat.appendChild(el('p', 'kl-bos', 'Summa va sanalarni kiriting — penya darhol hisoblanadi.', 'Введите сумму и даты — пеня рассчитается сразу.')); return; }
    var kun = Math.round((t - m) / 86400000);
    if (kun <= 0) { nat.appendChild(el('p', 'kl-bos', 'Tölov muddatida yoki undan oldin qilingan — penya hisoblanmaydi.', 'Оплата в срок или раньше — пеня не начисляется.')); return; }
    var bosh = new Date(m.getTime() + 86400000), oxir = t;
    var foiz = st / 300, kunlik = q * foiz / 100, jami = kunlik * kun;
    var x1 = el('div', 'ox-blok');
    x1.appendChild(el('h3', '', 'Hisob', 'Расчёт'));
    x1.appendChild(qator('Kechiktirilgan kunlar', 'Дней просрочки', String(kun), ['kun', 'дн.'], '', sana(bosh) + ' – ' + sana(oxir), sana(bosh) + ' – ' + sana(oxir)));
    x1.appendChild(qator('Kunlik penya stavkasi', 'Ставка пени в день', (Math.round(foiz * 10000) / 10000).toString().replace('.', ','), ['%', '%'], '', 'Asosiy stavka ' + String(st).replace('.', ',') + '% ÷ 300', 'Основная ставка ' + String(st).replace('.', ',') + '% ÷ 300'));
    x1.appendChild(qator('Bir kunlik penya', 'Пеня за один день', som(kunlik), ['söm', 'сум']));
    var x2 = el('div', 'ox-blok');
    x2.appendChild(el('h3', '', 'Natija', 'Итог'));
    x2.appendChild(qator('Jami penya', 'Итого пеня', som(jami), ['söm', 'сум'], 'ox-asosiy'));
    x2.appendChild(qator('Soliq bilan birga tölanadi', 'К уплате вместе с налогом', som(q + jami), ['söm', 'сум'], '', 'Soliq summasi + penya', 'Сумма налога + пеня'));
    nat.appendChild(x1); nat.appendChild(x2);
    nat.appendChild(el('p', 'ox-yil', 'Har bir qöşimça kun penyani ' + som(kunlik) + ' sömga oşiradi.', 'Каждый дополнительный день увеличивает пеню на ' + som(kunlik) + ' сум.'));
  }
  hisobla();
  // jonli stavka (taqvim.js → api /malumot): foydalanuvchi o'zi o'zgartirmagan bo'lsa yangilanadi
  var qolda = false; iS.addEventListener('input', function () { qolda = true; });
  function jonli(m) { if (m && m.stavka > 0 && !qolda) { iS.value = String(m.stavka).replace('.', ','); hisobla(); } }
  if (window.TH_MALUMOT) jonli(window.TH_MALUMOT);
  document.addEventListener('th-malumot', function (e) { jonli(e.detail); });

  var past = el('div', 'kl-past');
  var b1 = el('div', 'kl-taklif');
  b1.appendChild(el('h3', '', 'Soliq qarzi yoki talabnoma keldimi?', 'Пришло требование или есть долг?'));
  b1.appendChild(el('p', '', 'Mutaxassis qarz va penyani tekşiradi, xatolarni topadi va qanday yöpişni tuşuntiradi.', 'Специалист проверит долг и пеню, найдёт ошибки и объяснит, как закрыть.'));
  var a1 = el('a', 'tugma asosiy', 'Mutaxassis topiş', 'Найти специалиста'); a1.href = 'hamkorlar.html?y=huquqiy-xizmat'; b1.appendChild(a1);
  var b2 = el('div', 'kl-taklif kl-oq');
  b2.appendChild(el('h3', '', 'Penyaga yöl qöymang', 'Не допускайте пени'));
  b2.appendChild(el('p', '', 'Soliq kalendari korxonangizga tegişli muddatlarni Telegram orqali oldindan eslatadi.', 'Налоговый календарь заранее напомнит сроки вашей компании в Telegram.'));
  var a2 = el('a', 'tugma', 'Soliq kalendari', 'Налоговый календарь'); a2.href = 'kalendar.html'; b2.appendChild(a2);
  past.appendChild(b1); past.appendChild(b2); K.appendChild(past);
  K.appendChild(el('p', 'kl-izoh', 'Hisob Soliq kodeksining 110-moddasi böyiça: keçiktirilgan har bir kun uçun tölanmagan summaning Markaziy bank asosiy stavkasining 1/300 qismi. Davr içida stavka özgargan bölsa, har bir qism alohida hisoblanadi. Moliyaviy jarimalar bu hisobga kirmaydi. Aniq summa soliq organining şaxsiy hisobvarağida (KLS) körsatiladi.', 'Расчёт по статье 110 Налогового кодекса: за каждый день просрочки — 1/300 основной ставки Центробанка от неуплаченной суммы. Если ставка менялась внутри периода, каждая часть считается отдельно. Финансовые штрафы в расчёт не входят. Точная сумма отражается в лицевом счёте (КЛС) налогового органа.'));
})();

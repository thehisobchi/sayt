/* THE HISOBCHI sayti: korxonani tekshirish (korxona.html?stir=123456789 | ?q=nom).
   Ma'lumot worker'dagi /korxona dan (Soliq qo'mitasining rasmiy xizmati). sayt.js dan OLDIN ulanadi. */
(function () {
  'use strict';
  var K = document.getElementById('korxona'); if (!K) return;
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function ikki(o) { return o ? [o.uz || o.ru || '', o.ru || o.uz || ''] : null; }
  function som(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }

  var forma = el('form', 'kx-f'); forma.setAttribute('role', 'search');
  var inp = el('input'); inp.type = 'search'; inp.name = 'q'; inp.autocomplete = 'off'; inp.maxLength = 120; inp.required = true;
  inp.setAttribute('aria-label', til() === 'ru' ? 'ИНН или название компании' : 'STIR yoki korxona nomi');
  inp.placeholder = til() === 'ru' ? 'ИНН или название компании' : 'STIR yoki korxona nomi';
  inp.setAttribute('data-ph-uz', 'STIR yoki korxona nomi'); inp.setAttribute('data-ph-ru', 'ИНН или название компании');
  var btn = el('button', 'tugma asosiy', 'Tekşiriş', 'Проверить'); btn.type = 'submit';
  forma.appendChild(inp); forma.appendChild(btn);
  var natija = el('div', 'kx-n');
  K.appendChild(forma); K.appendChild(natija);
  K.appendChild(el('p', 'kx-izoh', 'Ma’lumotlar Soliq qömitasining rasmiy oçiq manbasidan olinadi. Rahbar va xodimlarning şaxsiy aloqa ma’lumotlari körsatilmaydi.', 'Данные берутся из официального открытого источника Налогового комитета. Личные контакты руководителя и сотрудников не показываются.'));

  function xabar(uz, ru) { natija.textContent = ''; natija.appendChild(el('p', 'kx-bos', uz, ru)); }
  function qator(dl, uz, ru, qiymat) {
    if (qiymat == null || qiymat === '' || (Array.isArray(qiymat) && !qiymat[0])) return;
    dl.appendChild(el('dt', '', uz, ru));
    dl.appendChild(Array.isArray(qiymat) ? el('dd', '', qiymat[0], qiymat[1]) : el('dd', '', String(qiymat)));
  }
  function karta(o, vaqt, eski) {
    natija.textContent = '';
    var k = el('article', 'kx-k');
    var b = el('div', 'kx-b');
    b.appendChild(el('h2', '', o.nom || o.qisqa || o.stir));
    if (o.holat) { var h = ikki(o.holat); b.appendChild(el('span', 'kx-h ' + (o.faol ? 'faol' : 'nofaol'), h[0], h[1])); }
    k.appendChild(b);
    var dl = el('dl', 'kx-d');
    qator(dl, 'STIR', 'ИНН', o.stir);
    if (o.qisqa && o.qisqa !== o.nom) qator(dl, 'Qisqa nomi', 'Краткое название', o.qisqa);
    qator(dl, 'Taşkiliy-huquqiy şakli', 'Организационно-правовая форма', ikki(o.shakl));
    if (o.faoliyat) qator(dl, 'Faoliyat turi', 'Вид деятельности', [(o.faoliyat.kod ? o.faoliyat.kod + ' — ' : '') + (o.faoliyat.uz || ''), (o.faoliyat.kod ? o.faoliyat.kod + ' — ' : '') + (o.faoliyat.ru || o.faoliyat.uz || '')]);
    qator(dl, 'Röyxatdan ötgan', 'Дата регистрации', o.royxat);
    if (o.qayta) qator(dl, 'Qayta röyxatdan ötgan', 'Перерегистрация', o.qayta);
    if (o.tugatilgan) qator(dl, 'Tugatilgan', 'Дата ликвидации', o.tugatilgan);
    if (o.ustav != null) qator(dl, 'Ustav fondi', 'Уставный фонд', [som(o.ustav) + ' söm', som(o.ustav) + ' сум']);
    qator(dl, 'QQS guvohnomasi', 'Свидетельство НДС', o.qqs ? ['Bor', 'Есть'] : ['Yöq', 'Нет']);
    var hudud = [o.viloyat && ikki(o.viloyat), o.tuman && ikki(o.tuman)].filter(Boolean);
    if (hudud.length) qator(dl, 'Hudud', 'Регион', [hudud.map(function (x) { return x[0]; }).join(', '), hudud.map(function (x) { return x[1]; }).join(', ')]);
    qator(dl, 'Manzil', 'Адрес', o.manzil);
    qator(dl, 'Rahbar', 'Руководитель', o.rahbar);
    k.appendChild(dl);
    var d = new Date((vaqt || 0) * 1000);
    var sana = d.getUTCDate() + '.' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '.' + d.getUTCFullYear();
    k.appendChild(el('p', 'kx-m', 'Manba: Soliq qömitasi · ' + sana + ' holatiga' + (eski ? ' (manba vaqtincha javob bermadi)' : ''), 'Источник: Налоговый комитет · на ' + sana + (eski ? ' (источник временно не ответил)' : '')));
    natija.appendChild(k);
    var t = el('div', 'kx-t');
    t.appendChild(el('p', '', 'Korxonangizga buxgalter kerakmi? «Xizmatlar» bölimidan tanlang va unga töğridan-töğri yozing.', 'Нужен бухгалтер? Выберите в разделе «Услуги» и напишите ему напрямую.'));
    var a1 = el('a', 'tugma asosiy', 'Buxgalter topiş', 'Найти бухгалтера'); a1.href = 'hamkorlar.html?y=buxgalteriya'; t.appendChild(a1);
    var a2 = el('a', 'tugma', 'Soliq kalendari', 'Налоговый календарь'); a2.href = 'kalendar.html?tur=' + (o.qqs ? 'qqs,foyda,ish,moliya' : 'ayl,ish,moliya'); t.appendChild(a2);
    natija.appendChild(t);
    document.title = (o.qisqa || o.nom || o.stir) + ' — STIR ' + o.stir + ' — THE HISOBCHI';
  }
  function royxat(l, q) {
    natija.textContent = '';
    if (!l.length) { xabar('Bu nom bilan korxona hali bazamizda yöq. STIR (9 xonali raqam) bilan qidirib köring — u butun respublika böyiça işlaydi.', 'Компании с таким названием пока нет в нашей базе. Попробуйте искать по ИНН (9 цифр) — поиск по ИНН работает по всей республике.'); return; }
    var u = el('ul', 'kx-r');
    l.forEach(function (x) {
      var li = el('li'), a = el('a'); a.href = 'korxona.html?stir=' + x.stir;
      a.appendChild(el('b', '', x.qisqa || x.nom)); a.appendChild(el('span', '', 'STIR ' + x.stir + (x.viloyat ? ' · ' + x.viloyat : '') + (x.tuman ? ', ' + x.tuman : '')));
      li.appendChild(a); u.appendChild(li);
    });
    natija.appendChild(u);
  }
  function izla(q, yoz) {
    q = String(q || '').trim(); if (!q) return;
    var s = q.replace(/\s/g, ''), stir = /^\d{9}$/.test(s) ? s : '';
    if (/^\d+$/.test(s) && !stir) { xabar('STIR 9 xonali raqamdan iborat bölişi kerak.', 'ИНН должен состоять из 9 цифр.'); return; }
    if (!stir && q.length < 3) { xabar('Kamida 3 ta harf yozing.', 'Введите не менее 3 букв.'); return; }
    if (yoz) { try { history.replaceState(null, '', 'korxona.html?' + (stir ? 'stir=' + stir : 'q=' + encodeURIComponent(q))); } catch (e) { /* shart emas */ } }
    xabar('Qidirilmoqda…', 'Поиск…');
    window.thSor('/korxona?' + (stir ? 'stir=' + stir : 'q=' + encodeURIComponent(q)), { method: 'GET' }).then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); }).then(function (x) {
      if (x.j && x.j.korxona) return karta(x.j.korxona, x.j.yangilangan, x.j.eski);
      if (x.j && x.j.royxat) return royxat(x.j.royxat, q);
      if (x.s === 404) return xabar('Bu STIR bilan korxona topilmadi. Raqamni tekşiring.', 'Компания с таким ИНН не найдена. Проверьте номер.');
      if (x.s === 429) return xabar('Bugun juda köp söroq yuborildi. Ertaga qayta urinib köring.', 'Сегодня отправлено слишком много запросов. Попробуйте завтра.');
      xabar('Hozir ma’lumotni olib bölmadi. Birozdan keyin qayta urinib köring.', 'Сейчас не удалось получить данные. Попробуйте чуть позже.');
    }).catch(function () { xabar('Hozir ma’lumotni olib bölmadi. Birozdan keyin qayta urinib köring.', 'Сейчас не удалось получить данные. Попробуйте чуть позже.'); });
  }
  forma.addEventListener('submit', function (e) { e.preventDefault(); izla(inp.value, true); });
  var p = new URLSearchParams(location.search), b0 = p.get('stir') || p.get('q') || '';
  if (b0) { inp.value = b0; izla(b0, false); } else inp.focus();
})();

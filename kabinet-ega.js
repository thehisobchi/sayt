/* THE HISOBCHI: sayt egasining kabineti — foydalanuvçilar statistikasi (faqat egasi), 2026-12-30.
   Boş sahifada qisqa körsatkiçlar, «Foydalanuvçilar» bölimida töliq holat va röyxat. Oddiy foydalanuvçi kabinetida bu qism umuman yöq: ma'lumotni server faqat egasiga beradi.
   Matnlar ikki tilda (data-uz / data-ru); odam ismi va manzili ögirilmaydi. kabinet-hisob.js dan KEYIN, sayt.js dan OLDIN ulanadi. */
(function () {
  'use strict';
  var Q = document.getElementById('kab-ega-qisqa'), T = document.getElementById('kab-ega-toliq'); if (!Q || !T) return;
  var F = null, xato = false, filtr = 'hamma', izla = '', kop = 40, egaId = null, vaqt = 0;
  var HOL = { oddiy: ['Oddiy foydalanuvçi', 'Обычный пользователь', 'Oddiy', 'Обычные'], qoralama: ['E’loni tugallanmagan', 'Объявление не завершено', 'E’loni tugallanmagan', 'Не завершили объявление'], kutmoqda: ['Tekşiruv kutmoqda', 'Ожидает проверки', 'Tekşiruv kutmoqda', 'Ожидают проверки'],
    tasdiq: ['E’loni tasdiqlangan', 'Объявление подтверждено', 'E’loni tasdiqlangan', 'Объявление подтверждено'], toxtatilgan: ['Töxtatilgan', 'Приостановлен', 'Töxtatilgan', 'На паузе'], rad: ['Rad etilgan', 'Отклонён', 'Rad etilgan', 'Отклонены'] };
  var XZ = { thijara: 'THE HISOBCHI Ijara', thtax: 'THE HISOBCHI Tax', thoffice: 'THE HISOBCHI Office', kalendar: ['Soliq kalendari eslatmasi', 'Напоминания календаря'], katalog: ['E’lon', 'Объявление'], vositalar: ['Kalkulyator va namunalar', 'Калькуляторы и шаблоны'] };
  function ru() { return /^(ru|en)$/.test(document.documentElement.lang); }
  function el(tag, cls, uz, r) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = ru() && r != null ? r : uz; if (r != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', r); } } return e; }
  function asl(tag, cls, m) { var e = el(tag, cls); e.textContent = m; e.setAttribute('translate', 'no'); e.setAttribute('data-asl', ''); return e; }
  function belgi() { try { return localStorage.getItem('thKab') || ''; } catch (e) { return ''; } }
  function sana(ms) { if (!ms) return '—'; var d = new Date(ms); return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear(); }
  function uslub() {
    if (document.getElementById('kab-ega-u')) return; var u = document.createElement('style'); u.id = 'kab-ega-u';
    u.textContent = '.eg-g{overflow-wrap:anywhere;display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:10px;margin:12px 0 18px}.eg-k{padding:13px 15px;border:1px solid var(--ch);border-radius:14px;min-width:0}.eg-k b{display:block;font-size:26px;line-height:1.15;font-weight:600;color:var(--m)}.eg-k span{display:block;margin-top:3px;font-size:13.5px;line-height:1.35;opacity:.78}'
      + '.eg-k.muhim{border-color:#B07A2A;background:rgba(176,122,42,.1)}button.eg-k{display:flex;flex-direction:column;justify-content:flex-start;font:inherit;color:inherit;text-align:left;background:none;cursor:pointer}button.eg-k:hover{border-color:var(--z)}button.eg-k[aria-pressed=true]{border-color:var(--z);box-shadow:inset 0 0 0 1px var(--z)}'
      + '#kab-ega-qisqa .qut{margin-bottom:22px}.eg-h{font-size:16px;font-weight:600;margin:20px 0 0}.eg-iz{width:100%;box-sizing:border-box;min-height:46px;padding:10px 14px;border:1px solid var(--ch);border-radius:12px;font:inherit;background:transparent;color:inherit;margin:12px 0 4px}'
      + '.eg-r{padding:13px 0;border-bottom:1px solid var(--ch)}.eg-r1{display:flex;flex-wrap:wrap;align-items:center;gap:5px 10px}.eg-r1 b{overflow-wrap:anywhere}.eg-r2{font-size:13.5px;opacity:.78;margin-top:4px;overflow-wrap:anywhere;line-height:1.5}'
      + '.eg-b{display:inline-flex;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:600;background:rgba(105,106,48,.14);color:var(--m)}.eg-b.tasdiq,.eg-b.gal{background:rgba(46,125,79,.14)}.eg-b.kutmoqda{background:rgba(176,122,42,.18)}.eg-b.rad,.eg-b.toxtatilgan{background:rgba(156,59,51,.15)}';
    document.head.appendChild(u);
  }
  function kart(n, uz, r, muhim, bos, tanlangan) { var k = el(bos ? 'button' : 'div', 'eg-k' + (muhim ? ' muhim' : '')); if (bos) { k.type = 'button'; k.setAttribute('aria-pressed', tanlangan ? 'true' : 'false'); k.addEventListener('click', bos); } k.appendChild(asl('b', '', String(n))); k.appendChild(el('span', '', uz, r)); return k; }
  function guruh(q, a) { var g = el('div', 'eg-g'); a.forEach(function (x) { g.appendChild(x); }); q.appendChild(g); }
  function qisqa() {
    Q.textContent = ''; if (!F) { Q.hidden = true; return; } Q.hidden = false;
    var q = el('div', 'qut'); q.appendChild(el('h2', '', 'Foydalanuvçilar', 'Пользователи'));
    guruh(q, [kart(F.jami, 'röyxatdan ötgan', 'всего пользователей'), kart(F.yangi.oy, 'yangi, 30 kunda', 'новых за 30 дней'), kart(F.faol.oy, 'faol, 30 kunda', 'активных за 30 дней'), kart(F.holat.tasdiq, 'e’loni tasdiqlangan', 'объявление подтверждено'), kart(F.holat.kutmoqda, 'tekşiruv kutmoqda', 'ожидают проверки', F.holat.kutmoqda > 0)]);
    var a = el('a', 'tugma asosiy', 'Töliq statistika', 'Вся статистика'); a.href = '#foydalanuvchilar'; q.appendChild(a); Q.appendChild(q);
  }
  function mos(x) {
    if (filtr === 'belgi' ? !x.belgi : filtr === 'xodim' ? !x.xodim : filtr !== 'hamma' && x.holat !== filtr) return false;
    return !izla || (x.nom + ' ' + x.elon_nom + ' ' + x.email + ' ' + x.telegram + ' ' + x.raqam).toLowerCase().indexOf(izla) >= 0;
  }
  function qator(x) {
    var d = el('div', 'eg-r'), a = el('div', 'eg-r1'), h = HOL[x.holat];
    if (x.nom) a.appendChild(asl('b', '', x.nom)); else a.appendChild(el('b', '', 'Ismi yozilmagan', 'Имя не указано'));
    a.appendChild(asl('span', '', x.raqam)); a.appendChild(el('span', 'eg-b ' + x.holat, h[0], h[1]));
    if (x.belgi) a.appendChild(el('span', 'eg-b gal', 'Tasdiq belgisi bor', 'Есть знак подтверждения')); if (x.xodim) a.appendChild(el('span', 'eg-b', 'Xodim', 'Сотрудник')); d.appendChild(a);
    var b = [x.email, x.telegram].filter(Boolean).join(' · '); if (x.elon_nom && x.elon_nom !== x.nom) b = x.elon_nom + (b ? ' · ' + b : ''); if (b) d.appendChild(asl('div', 'eg-r2', b));
    var r = sana(x.royxat), k = sana(x.kirgan);
    d.appendChild(x.aniq ? el('div', 'eg-r2', 'Röyxatdan ötgan: ' + r + ' · Oxirgi kirgan: ' + k, 'Регистрация: ' + r + ' · Последний вход: ' + k) : el('div', 'eg-r2', 'Röyxatdan ötgan: ' + r + ' gaça · Oxirgi kirgan: ' + k, 'Регистрация: не позднее ' + r + ' · Последний вход: ' + k));
    return d;
  }
  function royxat(j) {
    j.textContent = ''; var r = F.odamlar.filter(mos);
    j.appendChild(el('p', 'hs-iz', 'Topildi: ' + r.length, 'Найдено: ' + r.length));
    r.slice(0, kop).forEach(function (x) { j.appendChild(qator(x)); });
    if (r.length > kop) { var b = el('button', 'tugma', 'Yana körsatiş', 'Показать ещё'); b.type = 'button'; b.style.marginTop = '14px'; b.addEventListener('click', function () { kop += 80; royxat(j); }); j.appendChild(b); }
  }
  function toliq() {
    T.textContent = ''; T.appendChild(el('h2', 'hs-h', 'Foydalanuvçilar', 'Пользователи'));
    if (xato) { T.appendChild(el('p', 'hs-iz', 'Yuklab bölmadi. Sahifani yangilang.', 'Не удалось загрузить. Обновите страницу.')); return; }
    if (!F) { T.appendChild(el('p', 'hs-iz', 'Yuklanmoqda…', 'Загрузка…')); return; }
    T.appendChild(el('p', 'hs-iz', 'Saytda röyxatdan ötganlar. Bu bölimni faqat siz körasiz, özingiz sanoqqa kirmaysiz.', 'Зарегистрированные на сайте. Этот раздел видите только вы, сами вы в подсчёт не входите.'));
    var q = el('div', 'qut'); T.appendChild(q);
    guruh(q, [kart(F.jami, 'jami röyxatdan ötgan', 'всего пользователей'), kart(F.yangi.bugun, 'yangi, bugun', 'новых сегодня'), kart(F.yangi.hafta, 'yangi, 7 kunda', 'новых за 7 дней'), kart(F.yangi.oy, 'yangi, 30 kunda', 'новых за 30 дней'), kart(F.faol.bugun, 'faol, bugun', 'активных сегодня'), kart(F.faol.oy, 'faol, 30 kunda', 'активных за 30 дней')]);
    q.appendChild(el('h3', 'eg-h', 'Qanday kiradi', 'Способ входа'));
    guruh(q, [kart(F.kirish.google, 'faqat Google', 'только Google'), kart(F.kirish.telegram, 'faqat Telegram', 'только Telegram'), kart(F.kirish.ikkala, 'ikkalasi ulangan', 'подключены оба')]);
    var xk = Object.keys(F.xizmat).filter(function (k) { return XZ[k] && F.xizmat[k] > 0; });
    if (xk.length) { q.appendChild(el('h3', 'eg-h', 'Xizmatlardan foydalanayotganlar', 'Пользуются сервисами')); guruh(q, xk.map(function (k) { var n = XZ[k]; return typeof n === 'string' ? kart(F.xizmat[k], n) : kart(F.xizmat[k], n[0], n[1]); })); }
    var h = el('div', 'qut'); T.appendChild(h); h.appendChild(el('h2', '', 'Holati', 'Статус')); h.appendChild(el('p', 'hs-iz', 'Holatni bossangiz, pastda şu odamlar çiqadi.', 'Нажмите на статус — ниже появятся эти люди.'));
    function tanla(k) { return function () { filtr = filtr === k ? 'hamma' : k; kop = 40; toliq(); }; }
    guruh(h, [kart(F.jami, 'Hammasi', 'Все', false, tanla('hamma'), filtr === 'hamma')].concat(['oddiy', 'qoralama', 'kutmoqda', 'tasdiq', 'toxtatilgan', 'rad'].map(function (k) { return kart(F.holat[k], HOL[k][2], HOL[k][3], k === 'kutmoqda' && F.holat[k] > 0, tanla(k), filtr === k); }),
      [kart(F.belgi, 'Tasdiq belgisi bor', 'Есть знак', false, tanla('belgi'), filtr === 'belgi')], F.xodim ? [kart(F.xodim, 'Xodimlar', 'Сотрудники', false, tanla('xodim'), filtr === 'xodim')] : []));
    if (F.holat.kutmoqda) { var a = el('a', 'tugma asosiy', 'E’lonlarni tekşiriş', 'Проверить объявления'); a.href = '/boshqaruv.html'; h.appendChild(a); }
    var i = document.createElement('input'); i.type = 'search'; i.className = 'eg-iz'; i.value = izla; i.autocomplete = 'off'; i.placeholder = ru() ? 'Имя, почта, Telegram или номер WEFB ID' : document.documentElement.lang === 'uz-Cyrl' && window.thKir ? window.thKir('Ism, poçta, Telegram yoki WEFB ID raqami') : 'Ism, poçta, Telegram yoki WEFB ID raqami'; i.setAttribute('data-ph-uz', 'Ism, poçta, Telegram yoki WEFB ID raqami'); i.setAttribute('data-ph-ru', 'Имя, почта, Telegram или номер WEFB ID'); i.setAttribute('data-ph-en', 'Name, email, Telegram or WEFB ID number'); if (document.documentElement.lang === 'en') i.placeholder = 'Name, email, Telegram or WEFB ID number'; i.setAttribute('aria-label', i.placeholder);
    var j = el('div'); i.addEventListener('input', function () { izla = i.value.trim().toLowerCase(); kop = 40; royxat(j); }); h.appendChild(i); h.appendChild(j); royxat(j);
  }
  function ol() {
    vaqt = Date.now(); xato = false; uslub(); toliq();
    window.thSor('/admin/foydalanuvchilar', { method: 'GET', headers: { authorization: 'Bearer ' + belgi() } }).then(function (r) { return r.json().then(function (j) { if (r.status !== 200 || !j.odamlar) throw new Error('javob'); F = j; qisqa(); toliq(); }); }).catch(function () { xato = !F; toliq(); });
  }
  document.addEventListener('th-men', function (e) { var m = e.detail || null;
    if (!m || !m.egasi) { F = null; egaId = null; Q.textContent = ''; Q.hidden = true; T.textContent = ''; return; }   // çiqqanda ma'lumot ekranda qolmaydi
    if (egaId === m.id && Date.now() - vaqt < 60000) return; egaId = m.id; ol(); });
})();

/* THE HISOBCHI: sayt egasi paneli — xodimlar va ruxsatlar (faqat egasi), harakatlar jurnali (egasi yoki «jurnal» ruxsati), 2026-12-13.
   Xodim — saytga o'z Telegram yoki Google hisobi bilan kirgan odam; egasi uni WEFB ID raqami bo'yicha qo'shib, ruxsatlarini belgilaydi.
   Jurnal o'chirilmaydi. Matnlar ikki tilda (data-uz / data-ru), sayt.js yozuv va tilga o'giradi. sayt.js dan OLDIN ulanadi. */
(function () {
  'use strict';
  var J = document.getElementById('bosh-xodim'); if (!J) return;
  var men = null, X = null, JR = null, filtr = { oy: '', kim: '' }, xabar = null, band = false, yangi = { raqam: '', r: {} }, tahrir = {};
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function belgi() { try { return localStorage.getItem('thKab') || ''; } catch (e) { return ''; } }
  function sor(yol, tana) {
    var o = { method: tana ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + belgi() } }; if (tana) { o.headers['content-type'] = 'application/json'; o.body = JSON.stringify(tana); }
    return window.thSor(yol, o).then(function (r) { return r.json().then(function (j) { j._kod = r.status; return j; }); });
  }
  function kunS(ms) { var d = new Date(ms); return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear(); }
  function vaqt(ms) { var d = new Date(ms); return kunS(ms) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  var OY = [['yanvar', 'январь'], ['fevral', 'февраль'], ['mart', 'март'], ['aprel', 'апрель'], ['may', 'май'], ['iyun', 'июнь'], ['iyul', 'июль'], ['avgust', 'август'], ['sentabr', 'сентябрь'], ['oktabr', 'октябрь'], ['noyabr', 'ноябрь'], ['dekabr', 'декабрь']];
  var AMAL = { elon_rasm_ochdi: ['🖼 E’lon rasmi olib taşlandi', '🖼 Фото объявления убрано'], hujjat_tasdiq: ['✓ Hujjatlar tasdiqlandi, belgiga ruxsat berildi', '✓ Документы проверены, знак разрешён'], belgi_olindi: ['✕ Tasdiq belgisi olib taşlandi', '✕ Знак подтверждения снят'], toldirish: ['💳 Hamyon töldirildi (söm)', '💳 Кошелёк пополнен (сум)'], tuzatish: ['✎ Hamyonda tuzatiş (söm)', '✎ Корректировка кошелька (сум)'], bonus: ['🎁 Bonus tarqatildi (söm)', '🎁 Начислен бонус (сум)'], otkazma: ['↔ Hamkorlar orasida ötkazma (söm)', '↔ Перевод между партнёрами (сум)'], xodim: ['👤 Xodim qöşildi yoki ruxsati özgardi', '👤 Сотрудник добавлен или права изменены'], xodim_ochirildi: ['👤 Xodim olib taşlandi', '👤 Сотрудник удалён'], karta_toxtatildi: ['⏸ E’lon töxtatildi', '⏸ Объявление приостановлено'], karta_tiklandi: ['▶ E’lon qayta tiklandi', '▶ Объявление восстановлено'], karta_tasdiqlandi: ['✓ E’lon tasdiqlandi', '✓ Объявление одобрено'], karta_rad: ['✕ E’lon rad etildi', '✕ Объявление отклонено'], bhm: ['📈 BHM kiritildi (sana: BHM → belgi narxi)', '📈 БРВ внесена (дата: БРВ → цена знака)'], bhm_ochirildi: ['📈 Kelgusi BHM bekor qilindi', '📈 Будущая БРВ отменена'] };
  function rx(k) { return men && (men.egasi || (men.xodim || []).indexOf(k) >= 0); }

  function yukla() {
    if (men.egasi) sor('/admin/xodimlar').then(function (j) { if (j._kod === 200) { X = j; chiz(); } });
    if (rx('jurnal')) jurnalOl();
  }
  function jurnalOl() { var q = []; if (filtr.oy) { var p = filtr.oy.split('-'); q.push('yil=' + p[0], 'oy=' + Number(p[1])); } if (filtr.kim) q.push('kim=' + filtr.kim);
    sor('/admin/jurnal' + (q.length ? '?' + q.join('&') : '')).then(function (j) { if (j._kod === 200) { JR = j; if (!filtr.oy) filtr.oy = j.yil + '-' + ('0' + j.oy).slice(-2); chiz(); } }); }
  function saqla(raqam, ruxsatlar, b, ok) {
    if (band) return; band = true; if (b) b.disabled = true;
    sor('/admin/xodim', { raqam: raqam, ruxsatlar: ruxsatlar }).then(function (j) { band = false;
      xabar = j.ok ? ok(j) : ({ topilmadi: { x: 1, uz: 'Xato: bunday raqamli foydalanuvçi topilmadi. Avval u saytga kirib, kabinetidagi WEFB ID raqamini sizga aytsin.', ru: 'Ошибка: пользователь с таким номером не найден. Пусть он сначала войдёт на сайт и сообщит вам номер WEFB ID из кабинета.' }, 'ruxsat-tanlanmagan': { x: 1, uz: 'Xato: kamida bitta ruxsat belgilang.', ru: 'Ошибка: отметьте хотя бы одно право.' } }[j.xato] || { x: 1, uz: 'Xato: ' + (j.xato || j._kod), ru: 'Ошибка: ' + (j.xato || j._kod) });
      yukla(); }).catch(function () { band = false; xabar = { x: 1, uz: 'Tarmoq xatosi. Qayta urinib köring.', ru: 'Ошибка сети. Попробуйте ещё раз.' }; chiz(); });
  }
  function ruxsatKatak(w, tanlov) {
    var g = el('div', 'bx-rx'); Object.keys(X.ruxsatlar).forEach(function (k) { var l = el('label'), c = document.createElement('input'); c.type = 'checkbox'; c.checked = !!tanlov[k];
      c.addEventListener('change', function () { if (c.checked) tanlov[k] = 1; else delete tanlov[k]; }); l.appendChild(c); l.appendChild(el('span', '', X.ruxsatlar[k][0], X.ruxsatlar[k][1])); g.appendChild(l); });
    w.appendChild(g);
  }
  function xodimlar(q) {
    var w = el('div', 'qut bx'); w.id = 'xodimlar'; w.appendChild(el('h2', '', 'Xodimlar va ruxsatlar', 'Сотрудники и права'));
    w.appendChild(el('p', 'kich-izoh', 'Xodim saytga öz Telegram yoki Google hisobi bilan kiradi va kabinetidagi WEFB ID raqamini sizga aytadi. Pul kiritiş va bonus tarqatişni faqat işonçli odamga bering — xodim har safar pul bilan işlaganda sizga botda xabar keladi.', 'Сотрудник входит на сайт через свой Telegram или Google и сообщает вам номер WEFB ID из кабинета. Право вносить деньги и начислять бонусы давайте только доверенным людям — о каждой денежной операции сотрудника вам придёт сообщение в боте.'));
    if (xabar) w.appendChild(el('p', xabar.x ? 'xato' : 'bh-ok', xabar.uz, xabar.ru));
    (X.xodimlar || []).forEach(function (x) {
      var d = el('div', 'bx-q'), s = el('div', 'bx-s'); s.appendChild(el('b', '', x.nom)); s.appendChild(el('span', '', x.raqam + ' · ' + kunS(x.vaqt) + ' dan beri', x.raqam + ' · с ' + kunS(x.vaqt))); d.appendChild(s);
      if (tahrir[x.id]) {
        ruxsatKatak(d, tahrir[x.id]);
        var f = el('div', 'bh-f'), sb = el('button', 'tg-a', 'Saqlaş', 'Сохранить'), bk = el('button', 'tg-b', 'Bekor qiliş', 'Отмена'), oc = el('button', 'tg-b ogoh-b', 'Xodimni olib taşlaş', 'Удалить сотрудника'); sb.type = bk.type = oc.type = 'button';
        sb.addEventListener('click', function () { saqla(x.raqam, Object.keys(tahrir[x.id]), sb, function () { delete tahrir[x.id]; return { uz: x.nom + ': ruxsatlar saqlandi.', ru: x.nom + ': права сохранены.' }; }); });
        bk.addEventListener('click', function () { delete tahrir[x.id]; chiz(); });
        oc.addEventListener('click', function () { if (oc.dataset.t !== '1') { oc.dataset.t = '1'; oc.setAttribute('data-uz', 'Tasdiqlaysizmi? Ha, olib taşlansin'); oc.setAttribute('data-ru', 'Подтвердить? Да, удалить'); oc.textContent = til() === 'ru' ? 'Подтвердить? Да, удалить' : 'Tasdiqlaysizmi? Ha, olib taşlansin'; oc.classList.add('ogoh'); return; }
          sor('/admin/xodim/ochir', { raqam: x.raqam }).then(function () { delete tahrir[x.id]; xabar = { uz: x.nom + ': xodim ruxsatlari olib taşlandi.', ru: x.nom + ': права сотрудника сняты.' }; yukla(); }); });
        f.appendChild(sb); f.appendChild(bk); f.appendChild(oc); d.appendChild(f);
      } else {
        var u = el('ul', 'bx-ul'); x.ruxsatlar.forEach(function (k) { var rl = X.ruxsatlar[k] || [k, k]; u.appendChild(el('li', '', rl[0], rl[1])); }); d.appendChild(u);
        var t = el('button', 'kich', 'Özgartiriş', 'Изменить'); t.type = 'button'; t.addEventListener('click', function () { var o = {}; x.ruxsatlar.forEach(function (k) { o[k] = 1; }); tahrir[x.id] = o; chiz(); }); d.appendChild(t);
      }
      w.appendChild(d);
    });
    if (!(X.xodimlar || []).length) w.appendChild(el('p', 'kich-izoh', 'Hozirça xodim yöq.', 'Сотрудников пока нет.'));
    var y = el('div', 'bx-yangi'); y.appendChild(el('b', '', 'Yangi xodim qöşiş', 'Добавить сотрудника'));
    var ri = document.createElement('input'); ri.type = 'text'; ri.maxLength = 10; ri.setAttribute('data-ph-uz', 'WEFB ID raqami, masalan 12'); ri.setAttribute('data-ph-ru', 'Номер WEFB ID, например 12'); ri.placeholder = til() === 'ru' ? 'Номер WEFB ID, например 12' : 'WEFB ID raqami, masalan 12'; ri.value = yangi.raqam; ri.addEventListener('input', function () { yangi.raqam = ri.value; });
    y.appendChild(ri); ruxsatKatak(y, yangi.r);
    var qb = el('button', 'tg-a', 'Xodim qöşiş', 'Добавить сотрудника'); qb.type = 'button';
    qb.addEventListener('click', function () { saqla(yangi.raqam, Object.keys(yangi.r), qb, function (j) { yangi = { raqam: '', r: {} }; return { uz: j.nom + ' xodim sifatida qöşildi.', ru: j.nom + ' добавлен как сотрудник.' }; }); });
    y.appendChild(qb); w.appendChild(y); q.appendChild(w);
  }
  function jurnal(q) {
    var w = el('div', 'qut bx'); w.id = 'jurnal'; w.appendChild(el('h2', '', 'Jurnal', 'Журнал'));
    w.appendChild(el('p', 'kich-izoh', 'Kim, qaçon, qaysi hamkorga nima qildi. Yozuvlarni heç kim öçira olmaydi.', 'Кто, когда и с каким партнёром что сделал. Записи никто не может удалить.'));
    var f = el('div', 'bh-sar');
    var so = document.createElement('select'); so.className = 'ch'; (JR.oylar.length ? JR.oylar : [filtr.oy]).forEach(function (m) { var n = OY[Number(m.slice(5)) - 1] || ['', '']; var o = el('option', '', n[0] + ' ' + m.slice(0, 4), n[1] + ' ' + m.slice(0, 4)); o.value = m; if (m === filtr.oy) o.selected = true; so.appendChild(o); });
    so.addEventListener('change', function () { filtr.oy = so.value; jurnalOl(); });
    var sk = document.createElement('select'); sk.className = 'ch'; var o0 = el('option', '', 'Hamma odamlar', 'Все сотрудники'); o0.value = ''; sk.appendChild(o0);
    JR.odamlar.forEach(function (x) { var o = el('option', '', x.nom + ' (' + x.raqam + ')'); o.value = x.id; if (String(x.id) === String(filtr.kim)) o.selected = true; sk.appendChild(o); });
    sk.addEventListener('change', function () { filtr.kim = sk.value; jurnalOl(); });
    f.appendChild(so); f.appendChild(sk); w.appendChild(f);
    if (!JR.jurnal.length) w.appendChild(el('p', 'kich-izoh', 'Bu oyda yozuv yöq.', 'В этом месяце записей нет.'));
    var u = el('ul', 'bx-j'); JR.jurnal.forEach(function (x) { var li = el('li'), b = el('div', 'bx-jb'), a = AMAL[x.amal] || [x.amal, x.amal];
      b.appendChild(el('b', '', a[0], a[1])); b.appendChild(el('time', '', vaqt(x.vaqt))); li.appendChild(b);
      if (x.tafsil) li.appendChild(el('p', '', x.tafsil)); li.appendChild(x.kim === 'Tizim' ? el('span', 'bx-kim', 'Tizim', 'Система') : el('span', 'bx-kim', x.kim)); u.appendChild(li); });
    w.appendChild(u); q.appendChild(w);
  }
  function chiz() {
    J.textContent = ''; if (!men) return;
    if (men.egasi && X) xodimlar(J);
    if (rx('jurnal') && JR) jurnal(J);
  }
  if (belgi()) sor('/men').then(function (j) { if (!j.men) return; men = j.men; if (men.egasi || (men.xodim || []).length) yukla(); }).catch(function () {});
})();

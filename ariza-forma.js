/* THE HISOBCHI sayti: mijoz arizasi (ariza.html?y=<yo'nalish>). Mijoz ariza qoldiradi → raqamini Telegram bot orqali tasdiqlaydi →
   ariza ko'rib chiqilgach shu yo'nalishdagi ko'pi bilan 3 ta mutaxassisga beriladi. sayt.js dan OLDIN ulanadi. */
(function () {
  'use strict';
  var K = document.getElementById('ariza'), Y = (window.TH_HAMKOR || {}).yonalish || {};
  if (!K) return;
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function ph(e, uz, ru) { e.setAttribute('data-ph-uz', uz); e.setAttribute('data-ph-ru', ru); e.placeholder = til() === 'ru' ? ru : uz; return e; }
  function sor(yol, tana) { return window.thSor(yol, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(tana) }).then(function (r) { return r.json().then(function (j) { j._kod = r.status; return j; }); }); }
  var m = /[?&]y=([a-z0-9-]+)/.exec(location.search), tanlangan = m && Y[m[1]] ? m[1] : '';
  var holat = { bosqich: 'forma', kod: '', havola: '', xabar: null, taymer: 0, vaqt: 0 }, f = {};

  function maydon(qut, uz, ru, e, keng) { var l = el('label', keng ? 'keng' : ''); l.appendChild(el('span', '', uz, ru)); l.appendChild(e); qut.appendChild(l); return e; }
  function tanlov(variantlar, qiymat) { var s = document.createElement('select'); variantlar.forEach(function (v) { var o = el('option', '', v[1], v[2]); o.value = v[0]; if (v[0] === qiymat) o.selected = true; s.appendChild(o); }); return s; }

  function forma() {
    K.appendChild(el('h1', '', 'Mutaxassis topib beramiz', 'Подберём специалиста'));
    K.appendChild(el('p', 'izoh', 'Vazifangizni qisqaça yozing — mos mutaxassislar sizga özlari boğlanadi. Bu bepul.', 'Коротко опишите задачу — подходящие специалисты сами свяжутся с вами. Это бесплатно.'));
    var q = el('div', 'qut'), may = el('div', 'may');
    var yv = [['', 'Yönalişni tanlang', 'Выберите направление']]; Object.keys(Y).forEach(function (k) { yv.push([k, Y[k].nom, Y[k].nom_ru || Y[k].nom]); });
    f.yonalish = maydon(may, 'Yönaliş', 'Направление', tanlov(yv, tanlangan), true);
    f.korxona = maydon(may, 'Siz kimsiz', 'Кто вы', tanlov([['mchj', 'MÇJ', 'ООО'], ['yatt', 'YaTT', 'ИП'], ['jismoniy', 'Jismoniy şaxs', 'Физическое лицо'], ['boshqa', 'Boşqa', 'Другое']], 'mchj'));
    f.hudud = maydon(may, 'Şahar yoki tuman', 'Город или район', ph(inp(60), 'Masalan: Toşkent, Çilonzor', 'Например: Ташкент, Чиланзар'));
    f.izoh = maydon(may, 'Nima kerak', 'Что нужно', ph(document.createElement('textarea'), 'Masalan: MÇJ uçun oylik buxgalteriya va soliq hisobotlari', 'Например: ежемесячная бухгалтерия и налоговая отчётность для ООО'), true);
    f.izoh.maxLength = 600; f.izoh.rows = 4;
    f.muddat = maydon(may, 'Qaçon kerak (ixtiyoriy)', 'Когда нужно (необязательно)', ph(inp(60), 'Masalan: şu haftada', 'Например: на этой неделе'));
    f.byudjet = maydon(may, 'Byudjet, söm (ixtiyoriy)', 'Бюджет, сум (необязательно)', ph(inp(15), 'Masalan: 1 000 000', 'Например: 1 000 000')); f.byudjet.inputMode = 'numeric';
    f.ism = maydon(may, 'Ismingiz', 'Ваше имя', inp(60));
    var on = el('label', 'keng xz'); f.onlayn = document.createElement('input'); f.onlayn.type = 'checkbox'; f.onlayn.checked = true; on.appendChild(f.onlayn); on.appendChild(el('span', '', 'Onlayn (masofadan) işlaş ham mumkin', 'Можно работать онлайн (удалённо)')); may.appendChild(on);
    var rz = el('label', 'keng xz'); f.rozilik = document.createElement('input'); f.rozilik.type = 'checkbox'; rz.appendChild(f.rozilik);
    var rs = el('span'); rs.appendChild(el('span', '', 'Telefon raqamim köpi bilan 3 ta mutaxassisga berilişiga roziman. ', 'Согласен(на), что мой номер получат не более 3 специалистов. '));
    var mx = el('a', '', 'Maxfiylik siyosati', 'Политика конфиденциальности'); mx.href = 'maxfiylik.html'; mx.target = '_blank'; rs.appendChild(mx); rz.appendChild(rs); may.appendChild(rz);
    q.appendChild(may);
    if (holat.xabar) q.appendChild(el('p', 'xato', holat.xabar[0], holat.xabar[1]));
    var b = el('button', 'tugma asosiy', 'Davom etiş', 'Продолжить'); b.type = 'button'; b.addEventListener('click', yubor);
    var tq = el('div', 'tq'); tq.appendChild(b); q.appendChild(tq);
    q.appendChild(el('p', 'kich-izoh', 'Keyingi qadamda raqamingizni Telegram orqali tasdiqlaysiz — bu soxta arizalardan himoya qiladi.', 'На следующем шаге вы подтвердите номер через Telegram — это защита от фальшивых заявок.'));
    K.appendChild(q);
  }
  function inp(n) { var i = document.createElement('input'); i.type = 'text'; i.maxLength = n; return i; }
  var saqlangan = {};
  function yubor() {
    var t = { yonalish: f.yonalish.value, korxona: f.korxona.value, hudud: f.hudud.value, izoh: f.izoh.value, muddat: f.muddat.value, byudjet: f.byudjet.value, ism: f.ism.value, onlayn: f.onlayn.checked, rozilik: f.rozilik.checked };
    saqlangan = t;
    if (!t.yonalish) return xato(['Yönalişni tanlang.', 'Выберите направление.']);
    if (String(t.izoh).trim().length < 10) return xato(['Nima kerakligini batafsilroq yozing (kamida 10 ta belgi).', 'Опишите задачу подробнее (минимум 10 символов).']);
    if (String(t.ism).trim().length < 2) return xato(['Ismingizni yozing.', 'Укажите имя.']);
    if (!t.rozilik) return xato(['Raqamingiz mutaxassislarga berilişiga rozilik belgisini qöying.', 'Отметьте согласие на передачу номера специалистам.']);
    sor('/ariza/yangi', t).then(function (j) {
      if (j._kod === 429) return xato(['Bugun juda köp ariza yuborildi. Ertaga urinib köring.', 'Сегодня отправлено слишком много заявок. Попробуйте завтра.']);
      if (!j.kod) return xato(['Arizani yuborib bölmadi. Maydonlarni tekşirib, qayta urinib köring.', 'Не удалось отправить. Проверьте поля и попробуйте ещё раз.']);
      holat.bosqich = 'tasdiq'; holat.kod = j.kod; holat.havola = j.havola; holat.xabar = null; holat.vaqt = Date.now(); chiz();
      if (!holat.taymer) holat.taymer = setInterval(tekshir, 2500);
    }).catch(function () { xato(['Internet bilan boğlanib bölmadi. Qayta urinib köring.', 'Нет связи. Попробуйте ещё раз.']); });
  }
  function xato(x) { holat.xabar = x; chiz(); }
  function tekshir() {
    if (holat.bosqich !== 'tasdiq') return;
    if (Date.now() - holat.vaqt > 30 * 60 * 1000) { clearInterval(holat.taymer); holat.taymer = 0; holat.bosqich = 'forma'; holat.xabar = ['Tasdiqlaş vaqti tugadi. Arizani qayta yuboring.', 'Время подтверждения истекло. Отправьте заявку ещё раз.']; chiz(); return; }
    sor('/ariza/holat', { kod: holat.kod }).then(function (j) { if (j.holat && j.holat !== 'tasdiqlanmagan') { clearInterval(holat.taymer); holat.taymer = 0; holat.bosqich = 'tayyor'; chiz(); } }).catch(function () {});
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) tekshir(); });
  function tasdiqOyna() {
    K.appendChild(el('h1', '', 'Raqamingizni tasdiqlang', 'Подтвердите номер'));
    var q = el('div', 'qut ariza-t');
    q.appendChild(el('p', '', 'Pastdagi tugmani bosing — Telegram oçiladi. Botda «Start», keyin «Raqamni yuboriş» tugmasini bosing. Şundan keyin bu sahifa özi yangilanadi.', 'Нажмите кнопку ниже — откроется Telegram. В боте нажмите «Start», затем «Отправить номер». После этого страница обновится сама.'));
    var a = el('a', 'tugma asosiy', 'Telegramda tasdiqlaş', 'Подтвердить в Telegram'); a.href = holat.havola; a.target = '_blank'; a.rel = 'noopener'; q.appendChild(a);
    q.appendChild(el('p', 'kich-izoh', 'Telegram yöqmi? Bizga @TheHisobchiAloqaBot orqali yoki info@thehisobchi.uz manziliga yozing.', 'Нет Telegram? Напишите нам через @TheHisobchiAloqaBot или на info@thehisobchi.uz.'));
    K.appendChild(q);
  }
  function tayyor() {
    K.appendChild(el('h1', '', 'Arizangiz qabul qilindi', 'Заявка принята'));
    var q = el('div', 'qut ariza-t');
    q.appendChild(el('p', '', 'Rahmat! Arizangizni körib çiqib, mos mutaxassislarga yuboramiz. Ular siz bilan telefon orqali boğlanadi. Raqamingizni köpi bilan 3 ta mutaxassis oladi.', 'Спасибо! Мы проверим заявку и передадим подходящим специалистам. Они свяжутся с вами по телефону. Ваш номер получат не более 3 специалистов.'));
    var a = el('a', 'kich', 'Yana ariza qoldiriş', 'Оставить ещё заявку'); a.href = 'ariza.html'; q.appendChild(a);
    K.appendChild(q);
  }
  function chiz() {
    K.textContent = '';
    if (holat.bosqich === 'tasdiq') tasdiqOyna(); else if (holat.bosqich === 'tayyor') tayyor(); else {
      forma();
      if (saqlangan.izoh != null) { f.yonalish.value = saqlangan.yonalish; f.korxona.value = saqlangan.korxona; f.hudud.value = saqlangan.hudud; f.izoh.value = saqlangan.izoh; f.muddat.value = saqlangan.muddat; f.byudjet.value = saqlangan.byudjet; f.ism.value = saqlangan.ism; f.onlayn.checked = saqlangan.onlayn; f.rozilik.checked = saqlangan.rozilik; }
    }
  }
  chiz();
  document.addEventListener('th-til', chiz);
})();

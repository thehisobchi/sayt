/* THE HISOBCHI sayti: hamkor kabinetidagi «Arizalar» bo'limi va hamyon (kabinet.html#arizalar). sayt.js dan OLDIN ulanadi.
   Mijoz raqami faqat «Ochish» bosilgandan keyin ko'rinadi; narx hamyondan yechiladi (yangi hamkorga dastlabki bir nechtasi bepul). */
(function () {
  'use strict';
  var J = document.getElementById('kab-ariza'), Y = (window.TH_HAMKOR || {}).yonalish || {};
  if (!J) return;
  var D = null, oxirgiBelgi = null, xabar = null, band = false;
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function belgi() { try { return localStorage.getItem('thKab') || ''; } catch (e) { return ''; } }
  function sor(yol, tana) {
    var o = { method: tana ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + belgi() } }; if (tana) { o.headers['content-type'] = 'application/json'; o.body = JSON.stringify(tana); }
    return window.thSor(yol, o).then(function (r) { return r.json().then(function (j) { j._kod = r.status; return j; }); });
  }
  function som(n) { return String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function telKor(t) { var d = String(t).replace(/\D/g, ''); return d.length === 12 ? '+' + d.slice(0, 3) + ' ' + d.slice(3, 5) + ' ' + d.slice(5, 8) + ' ' + d.slice(8, 10) + ' ' + d.slice(10) : t; }
  function sana(ms) { var d = new Date(ms); return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function yukla() {
    var b = belgi(); oxirgiBelgi = b;
    if (!b) { D = null; chiz(); return; }
    sor('/ariza/royxat').then(function (j) { D = j._kod === 200 ? j : null; chiz(); }).catch(function () {});
  }
  setInterval(function () { if (belgi() !== oxirgiBelgi) yukla(); }, 2000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && belgi()) yukla(); });

  function malumot(q, a) {
    var t = el('div', 'ar-t'); var yn = Y[a.yonalish]; if (yn) t.appendChild(el('span', 'ar-y', yn.nom, yn.nom_ru || yn.nom));
    var b = [a.korxona, a.hudud].filter(Boolean).join(' · '); if (b) t.appendChild(el('span', '', b));
    if (a.onlayn) t.appendChild(el('span', '', 'onlayn ham böladi', 'можно онлайн'));
    if (a.chiqdi) t.appendChild(el('span', 'ar-v', sana(a.chiqdi)));
    q.appendChild(t); q.appendChild(el('p', 'ar-i', a.izoh));
    var x = [];
    if (a.muddat) x.push(['Muddat: ' + a.muddat, 'Срок: ' + a.muddat]);
    if (a.byudjet) x.push(['Byudjet: ' + som(a.byudjet) + ' söm', 'Бюджет: ' + som(a.byudjet) + ' сум']);
    x.forEach(function (s) { q.appendChild(el('p', 'ar-q', s[0], s[1])); });
  }
  function och(a, tugma) {
    if (band) return; band = true; tugma.disabled = true;
    sor('/ariza/och', { id: a.id }).then(function (j) {
      band = false;
      if (j.ok) { xabar = null; yukla(); return; }
      xabar = { balans: ['Hamyonda mablağ yetarli emas. Hamyonni töldiring.', 'Недостаточно средств. Пополните кошелёк.'], 'joy-yoq': ['Afsus, arizani allaqaçon 3 ta mutaxassis oçgan.', 'Увы, заявку уже открыли 3 специалиста.'], yopilgan: ['Ariza yopilgan.', 'Заявка закрыта.'] }[j.xato] || ['Oçib bölmadi. Qayta urinib köring.', 'Не удалось открыть. Попробуйте ещё раз.'];
      yukla();
    }).catch(function () { band = false; tugma.disabled = false; });
  }
  function shikoyat(a, w) {
    w.textContent = ''; var t = document.createElement('textarea'); t.rows = 2; t.maxLength = 300; t.setAttribute('data-ph-uz', 'Nima böldi? Masalan: raqam işlamayapti'); t.setAttribute('data-ph-ru', 'Что случилось? Например: номер не отвечает'); t.placeholder = t.getAttribute('data-ph-' + til());
    var y = el('button', 'kich t2', 'Yuboriş', 'Отправить'); y.type = 'button';
    y.addEventListener('click', function () { if (t.value.trim().length < 5) return; y.disabled = true; sor('/ariza/shikoyat', { id: a.id, sabab: t.value }).then(function () { yukla(); }); });
    w.appendChild(t); w.appendChild(y);
  }
  function chiz() {
    J.textContent = '';
    if (!D) return;
    J.id = 'kab-ariza'; var q = el('div', 'qut'); q.id = 'arizalar';
    q.appendChild(el('h2', '', 'Mijozlar arizalari', 'Заявки клиентов'));
    var hy = el('div', 'ar-hamyon');
    hy.appendChild(el('span', '', 'Hamyon: ' + som(D.balans) + ' söm', 'Кошелёк: ' + som(D.balans) + ' сум'));
    hy.appendChild(el('span', 'ar-bepul', 'Bu oy bepul: ' + D.bepul + ' ta', 'Бесплатно в этом месяце: ' + D.bepul));
    var tl = el('a', 'kich', 'Töldiriş', 'Пополнить'); tl.href = 'https://t.me/TheHisobchiAloqaBot?start=hamyon'; tl.target = '_blank'; tl.rel = 'noopener'; hy.appendChild(tl);
    q.appendChild(hy);
    q.appendChild(el('p', 'kich-izoh', 'Ariza tuşişi bilan Telegramga xabar keladi. Bitta arizani köpi bilan 3 ta mutaxassis oçadi — oçgan zahoti mijozning ismi va raqami körinadi. Har oy bir neçta ariza bepul, keyingisi ' + som(D.narx) + ' söm.', 'О новой заявке придёт сообщение в Telegram. Одну заявку открывают не более 3 специалистов — после открытия видно имя и номер клиента. Несколько заявок в месяц бесплатно, далее ' + som(D.narx) + ' сум.'));
    if (xabar) q.appendChild(el('p', 'xato', xabar[0], xabar[1]));
    if (!D.ruxsat) q.appendChild(el('p', '', 'Arizalar e’loningiz tasdiqlangandan keyin körinadi.', 'Заявки появятся после одобрения вашего объявления.'));
    else if (!D.ochiq.length) q.appendChild(el('p', 'ar-bosh', 'Hozirça yangi ariza yöq. Yangisi tuşişi bilan Telegramga xabar keladi.', 'Пока новых заявок нет. О новой придёт сообщение в Telegram.'));
    D.ochiq.forEach(function (a) {
      var k = el('div', 'ar-k'); malumot(k, a);
      var p = el('div', 'ar-p'); p.appendChild(el('span', 'ar-joy', 'Qolgan joy: ' + a.joy, 'Осталось мест: ' + a.joy));
      var b = D.bepul ? el('button', 'tugma asosiy', 'Bepul oçiş', 'Открыть бесплатно') : el('button', 'tugma asosiy', 'Oçiş — ' + som(D.narx) + ' söm', 'Открыть — ' + som(D.narx) + ' сум');
      b.type = 'button'; b.addEventListener('click', function () { och(a, b); }); p.appendChild(b); k.appendChild(p); q.appendChild(k);
    });
    if (D.ochganlar.length) {
      q.appendChild(el('h3', '', 'Men oçgan arizalar', 'Открытые мной'));
      D.ochganlar.forEach(function (a) {
        var k = el('div', 'ar-k ochiq'); malumot(k, a);
        var m = el('div', 'ar-m'); m.appendChild(el('b', '', a.ism || '—'));
        if (a.telefon) { var t = el('a', 'ar-tel'); t.href = 'tel:' + a.telefon; t.textContent = telKor(a.telefon); m.appendChild(t); }
        else m.appendChild(el('span', 'kich-izoh', 'Raqam 90 kundan keyin öçirilgan', 'Номер удалён через 90 дней'));
        k.appendChild(m);
        var w = el('div', 'ar-sh');
        if (a.shikoyat) w.appendChild(el('span', 'kich-izoh', 'Şikoyatingiz körib çiqilmoqda', 'Жалоба на рассмотрении'));
        else { var sb = el('button', 'kq-sh-b', 'Mijoz soxta yoki raqam işlamaydi', 'Клиент фальшивый или номер не отвечает'); sb.type = 'button'; sb.addEventListener('click', function () { shikoyat(a, w); }); w.appendChild(sb); }
        k.appendChild(w); q.appendChild(k);
      });
    }
    J.appendChild(q);
    if (location.hash === '#arizalar' && !chiz.kordi) { chiz.kordi = true; q.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  yukla();
})();

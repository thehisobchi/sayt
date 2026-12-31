/* THE HISOBCHI: sayt egasi paneli — THE HISOBCHI AI yordamchisiga berilgan savollar (faqat egasi), 2026-12-30.
   Savollar egasiz saqlanadi: kim so'ragani, hisobi va IP manzili yo'q; 30 kundan keyin o'chadi. Avval javobsiz qolganlari ko'rsatiladi — THE HISOBCHI AI ni nimaga o'rgatish kerakligi shundan bilinadi.
   Matnlar ikki tilda (data-uz / data-ru). sayt.js dan OLDIN ulanadi. */
(function () {
  'use strict';
  var J = document.getElementById('bosh-thai'); if (!J) return;
  var S = null, bolim = '', kop = 30;
  var YOQ = /(manba|matn|ma.?lumot)[^.]{0,60}(yo.?q\b|mavjud emas|berilmagan|k[oö]rsatilmagan|keltirilmagan|topilmadi)|(источник|материал|сведени|информаци)[^.]{0,60}(нет|не содерж|не указан|отсутств|не найден)|(нет|отсутству\S*) (информации|сведений|данных)|sources? (do|does) not|not (contain|specified|mentioned)/i;
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function asl(tag, cls, m) { var e = el(tag, cls); e.textContent = m; e.setAttribute('translate', 'no'); e.setAttribute('data-asl', ''); return e; }   // odam yozgan matn o'girilmaydi
  function belgi() { try { return localStorage.getItem('thKab') || ''; } catch (e) { return ''; } }
  function sor(yol) { return window.thSor(yol, { method: 'GET', headers: { authorization: 'Bearer ' + belgi() } }).then(function (r) { return r.json().then(function (j) { j._kod = r.status; return j; }); }); }
  function kun(s) { var d = new Date(s * 1000); return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear(); }
  function javobsiz(x) { return !x.topildi || !x.javob || YOQ.test(x.javob); }
  // baza yangilangach bir xil savol yangi javob bilan qayta yoziladi — ro'yxatda bitta qator bo'ladi: soni qo'shiladi, eng yangi javob qoladi
  function birla(r) { var m = {}, o = []; r.slice().sort(function (a, b) { return a.oxirgi - b.oxirgi; }).forEach(function (x) { var k = x.til + '|' + x.savol.toLowerCase().replace(/[‘’ʻʼ'`]/g, '').replace(/[?!.\s]+$/, ''), y = m[k];
    if (!y) { m[k] = x; o.push(x); return; } y.soni += x.soni; y.oxirgi = x.oxirgi; y.topildi = x.topildi; y.javob = x.javob; y.manbalar = x.manbalar; }); return o; }
  function qator(x) {
    var d = el('details', 'bx-q th-sq'), s = el('summary'); s.appendChild(asl('b', '', x.savol)); s.appendChild(document.createTextNode(' '));
    s.appendChild(el('span', 'kich-izoh', (x.soni ? x.soni + ' marta · ' : '') + kun(x.oxirgi), (x.soni ? x.soni + ' раз · ' : '') + kun(x.oxirgi))); d.appendChild(s);
    d.appendChild(x.javob ? asl('p', 'th-sj', x.javob) : el('p', 'kich-izoh', 'AI javob bermagan: mos manba topilmagan yoki limit band bölgan.', 'ИИ не ответил: источник не найден или лимит был занят.'));
    if (x.manbalar && x.manbalar.length) d.appendChild(asl('p', 'kich-izoh', x.manbalar.join('; ')));
    return d;
  }
  function uslub() { if (document.getElementById('th-sq-u')) return; var u = document.createElement('style'); u.id = 'th-sq-u'; u.textContent = '.th-sq summary{cursor:pointer;min-height:44px;padding:10px 0;overflow-wrap:anywhere}.th-sq summary .kich-izoh{display:inline-block}.th-sj{white-space:pre-line;margin:4px 0 8px;overflow-wrap:anywhere}#thai-savollari .kich-izoh{font-size:13.5px;color:#7b7c63}html[data-tema="tun"] #thai-savollari .kich-izoh{color:#B3B09A}'; document.head.appendChild(u); }
  function chiz() {
    uslub(); J.textContent = ''; var w = el('div', 'qut bx'); w.id = 'thai-savollari'; w.appendChild(el('h2', '', 'THE HISOBCHI AI savollari', 'Вопросы к THE HISOBCHI AI'));
    var H = S.filter(function (x) { return x.soni > 0; }), T = S.filter(function (x) { return !x.soni; }), yoq = S.filter(javobsiz); if (!bolim) bolim = yoq.length ? 'yoq' : 'hamma';
    var jami = S.reduce(function (n, x) { return n + (x.soni || 1); }, 0);
    w.appendChild(el('p', 'kich-izoh', 'Oxirgi 30 kun: ' + H.length + ' xil savol, jami ' + jami + ' marta. Kim söragani saqlanmaydi.', 'Последние 30 дней: разных вопросов — ' + H.length + ', всего обращений — ' + jami + '. Кто спрашивал, не сохраняется.'));
    var t = el('div', 'btab'); [['yoq', 'Javobsiz', 'Без ответа', yoq.length], ['hamma', 'Söralgan', 'Заданные', H.length], ['tayyor', 'Oldindan tayyorlangan', 'Подготовленные', T.length]].forEach(function (b) {
      var x = el('button', 'bt' + (bolim === b[0] ? ' faol' : ''), b[1] + ' (' + b[3] + ')', b[2] + ' (' + b[3] + ')'); x.type = 'button'; x.setAttribute('aria-pressed', bolim === b[0] ? 'true' : 'false');
      x.addEventListener('click', function () { bolim = b[0]; kop = 30; chiz(); }); t.appendChild(x); }); w.appendChild(t);
    var r = (bolim === 'yoq' ? yoq : bolim === 'tayyor' ? T : H).slice().sort(function (a, b) { return b.soni - a.soni || b.oxirgi - a.oxirgi; });
    if (!r.length) w.appendChild(el('p', 'kich-izoh', bolim === 'yoq' ? 'Javobsiz qolgan savol yöq.' : 'Hozirça savol yöq.', bolim === 'yoq' ? 'Вопросов без ответа нет.' : 'Вопросов пока нет.'));
    r.slice(0, kop).forEach(function (x) { w.appendChild(qator(x)); });
    if (r.length > kop) { var k = el('button', 'tg-b', 'Yana körsatiş', 'Показать ещё'); k.type = 'button'; k.addEventListener('click', function () { kop += 50; chiz(); }); w.appendChild(k); }
    J.appendChild(w); 
  }
  function boshla() {
    if (!belgi() || !window.thSor) return;
    sor('/men').then(function (j) { if (!j.men || !j.men.egasi) return; return sor('/admin/thai-savol').then(function (r) { if (r._kod !== 200) return; S = birla(r.savollar || []); chiz(); }); }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boshla); else boshla();
})();

/* THE HISOBCHI sayti: hamkorlar katalogi (hamkorlar.html?y=<yo'nalish>). sayt.js dan OLDIN ulanadi — matnlar data-uz/data-ru bilan chiziladi. */
(function () {
  'use strict';
  var K = document.getElementById('katalog'), D = window.TH_HAMKOR || {}, Y = D.yonalish || {};
  if (!K) return;
  var TG = 'https://t.me/thehisobchi';
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function havola(cls, url, uz, ru) { var a = el('a', cls); a.href = /^https:\/\/t\.me\//.test(url || '') ? url : TG; a.target = '_blank'; a.rel = 'noopener'; a.appendChild(el('span', '', uz, ru)); return a; }
  var m = /[?&]y=([a-z0-9-]+)/.exec(location.search), kalit = m ? m[1] : '', B = Y[kalit];
  if (!B) {   // yo'nalish berilmagan: mavjud yo'nalishlar ro'yxati
    K.appendChild(el('h1', '', 'Mutaxassislar', 'Специалисты'));
    K.appendChild(el('p', 'izoh', 'Yönalişni tanlang.', 'Выберите направление.'));
    var pl = el('div', 'plitkalar');
    Object.keys(Y).forEach(function (k) { var a = el('a', 'plitka'); a.href = 'hamkorlar.html?y=' + k; var s = el('span', 'mt'); s.appendChild(el('b', '', Y[k].nom, Y[k].nom_ru)); a.appendChild(s); var i = el('i', '', '→'); i.setAttribute('aria-hidden', 'true'); a.appendChild(i); pl.appendChild(a); });
    K.appendChild(pl); return;
  }
  // har kuni almashadigan, hammaga teng tartib: kun raqami bo'yicha aylantirish
  function aylantir(a) { if (a.length < 2) return a; var kun = Math.floor(Date.now() / 86400000), s = kun % a.length; return a.slice(s).concat(a.slice(0, s)); }
  var R = [], N = D.yuqori_soni || 3, tepa = [], qolgan = [];
  function tartibla(royxat) {
    R = (royxat || []).filter(function (x) { return x && x.nom && !x.egasi; });
    tepa = aylantir(R.filter(function (x) { return x.yuqori; })).slice(0, N);
    qolgan = aylantir(R.filter(function (x) { return tepa.indexOf(x) < 0; }));
  }
  tartibla(B.royxat);
  var tanlov = { shahar: '', tur: '', tek: false };
  K.appendChild(el('h1', '', B.nom, B.nom_ru)); K.appendChild(el('p', 'izoh', B.izoh, B.izoh_ru));
  function blok(belgi_uz, belgi_ru, s_uz, s_ru, i_uz, i_ru, t_uz, t_ru, url) {
    var d = el('div', 'oz'), c = el('div'); c.appendChild(el('span', 'ozb', belgi_uz, belgi_ru)); c.appendChild(el('h2', '', s_uz, s_ru)); c.appendChild(el('p', '', i_uz, i_ru));
    d.appendChild(c); d.appendChild(url ? havola('tugma', url, t_uz, t_ru) : el('span', 'tezb', t_uz, t_ru)); K.appendChild(d);
  }
  var tv = B.tavsif || '', tvr = B.tavsif_ru || tv;
  if (B.rasmiy && B.rasmiy.nom) blok('THE HISOBCHI rasmiy hamkori', 'Официальный партнёр THE HISOBCHI', B.rasmiy.nom, B.rasmiy.nom, B.rasmiy.izoh || '', B.rasmiy.izoh_ru || B.rasmiy.izoh || '', 'Telegramda yoziş', 'Написать в Telegram', B.rasmiy.tg || TG);
  var joy = el('div'); K.appendChild(joy);
  function karta(x, top) {
    var a = el('article', 'kk' + (top ? ' top' : '')), av = el('div', 'av', String(x.nom).charAt(0).toUpperCase()), kt = el('div', 'kt'), kn = el('div', 'kn');
    kn.appendChild(el('b', '', x.nom)); if (x.tek) kn.appendChild(el('span', 'tek', '✓ Tekşirilgan', '✓ Проверен'));
    kt.appendChild(kn); kt.appendChild(el('div', 'ks', [x.shahar, x.tur].filter(Boolean).join(' · '), [x.shahar_ru || x.shahar, x.tur_ru || x.tur].filter(Boolean).join(' · ')));
    a.appendChild(av); a.appendChild(kt); a.appendChild(havola('kyoz', x.tg, 'Telegramda yoziş', 'Написать в Telegram'));
    if (top) a.appendChild(el('span', 'rek', 'Reklama', 'Реклама')); return a;
  }
  // THE HISOBCHI kartasi: faqat o'zimiz qiladigan xizmatlarda (oz: true) chiqadi — ro'yxatda doim birinchi, zaytun rangda
  function bizniki() {
    var a = el('article', 'kk biz'), av = el('div', 'av', 'TH'), kt = el('div', 'kt'), kn = el('div', 'kn');
    kn.appendChild(el('b', '', 'THE HISOBCHI')); kt.appendChild(kn); kt.appendChild(el('div', 'ks', tv, tvr));
    a.appendChild(av); a.appendChild(kt); a.appendChild(havola('kyoz', TG, 'Telegramda yoziş', 'Написать в Telegram')); return a;
  }
  function mos(x) { return (!tanlov.shahar || x.shahar === tanlov.shahar) && (!tanlov.tur || x.tur === tanlov.tur) && (!tanlov.tek || x.tek); }
  function tanla(maydon, uz, ru) {
    var s = document.createElement('select'); s.className = 'ch'; var o = el('option', '', uz, ru); o.value = ''; s.appendChild(o); var kor = {};
    R.forEach(function (x) { var v = x[maydon]; if (v && !kor[v]) { kor[v] = 1; var q = el('option', '', v, x[maydon + '_ru'] || v); q.value = v; s.appendChild(q); } });
    s.addEventListener('change', function () { tanlov[maydon] = s.value; chiz(); }); return s;
  }
  var sar = el('div', 'sar');
  function saralash() {
    sar.textContent = ''; if (R.length < 2) return;
    sar.appendChild(tanla('shahar', 'Şahar', 'Город')); sar.appendChild(tanla('tur', 'Yönaliş', 'Направление'));
    var tb = el('button', 'ch', 'Tekşirilganlar', 'Проверенные'); tb.type = 'button'; tb.setAttribute('aria-pressed', 'false');
    tb.addEventListener('click', function () { tanlov.tek = !tanlov.tek; tb.setAttribute('aria-pressed', String(tanlov.tek)); tb.classList.toggle('faol', tanlov.tek); chiz(); }); sar.appendChild(tb);
  }
  function til() { return document.documentElement.lang === 'ru' ? 'ru' : 'uz'; }
  function chiz() {
    joy.textContent = '';
    var t = tepa.filter(mos), q = qolgan.filter(mos), k = el('div', 'kr');
    if (B.oz) k.appendChild(bizniki()); t.forEach(function (x) { k.appendChild(karta(x, true)); }); joy.appendChild(k);
    if (q.length) { var h2 = el('div', 'hb'); h2.appendChild(el('span', 'alm', 'Tartib har kuni almaşadi — hammaga teng', 'Порядок меняется каждый день — поровну для всех')); joy.appendChild(h2);
      var k2 = el('div', 'kr'); q.forEach(function (x) { k2.appendChild(karta(x, false)); }); joy.appendChild(k2); }
    if (!t.length && !q.length && (R.length || !B.oz)) joy.appendChild(el('p', 'boshq', R.length ? 'Tanlovga mos mutaxassis topilmadi.' : 'Bu yönalişda hozirça mutaxassislar yöq.', R.length ? 'По выбранным условиям специалистов нет.' : 'В этом направлении пока нет специалистов.'));
    var e = joy.querySelectorAll('[data-uz]'), l = til(); for (var i = 0; i < e.length; i++) e[i].textContent = e[i].getAttribute('data-' + l);
  }
  var sq = el('div', 'hb sarq'); sq.appendChild(sar); K.insertBefore(sq, joy);
  saralash(); chiz();
  // kabinet yordamchisi sozlangan bo'lsa, tasdiqlangan hamkorlar o'sha yerdan olinadi
  var API = String((window.TH_KABINET || {}).api || '').replace(/\/+$/, '');
  if (API && window.fetch) fetch(API + '/royxat?y=' + encodeURIComponent(kalit)).then(function (r) { return r.json(); }).then(function (j) {
    if (!j || !j.royxat) return; tartibla((B.royxat || []).concat(j.royxat)); saralash(); chiz();
    var e = sar.querySelectorAll('[data-uz]'), l = til(); for (var i = 0; i < e.length; i++) e[i].textContent = e[i].getAttribute('data-' + l);
  }).catch(function () {});
  var qo = el('div', 'qosh'), qc = el('div'); qc.appendChild(el('b', '', 'Mutaxassismisiz?', 'Вы специалист?')); qc.appendChild(el('p', '', 'Röyxatga qöşiliş bepul. Mijoz sizga töğridan-töğri yozadi.', 'Добавление в список бесплатно. Клиент пишет вам напрямую.'));
  var qa = el('a', 'tugma asosiy'); qa.href = 'kabinet.html'; qa.appendChild(el('span', '', 'Röyxatga qöşiliş', 'Добавиться в список')); qo.appendChild(qc); qo.appendChild(qa); K.appendChild(qo);
})();

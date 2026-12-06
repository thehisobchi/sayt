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
  var R = (B.royxat || []).filter(function (x) { return x && x.nom; });
  var N = D.yuqori_soni || 3, yuq = aylantir(R.filter(function (x) { return x.yuqori; })), tepa = yuq.slice(0, N);
  var qolgan = aylantir(R.filter(function (x) { return tepa.indexOf(x) < 0; }));
  var tanlov = { shahar: '', tur: '', tek: false };
  K.appendChild(el('h1', '', B.nom, B.nom_ru)); K.appendChild(el('p', 'izoh', B.izoh, B.izoh_ru));
  function blok(belgi_uz, belgi_ru, s_uz, s_ru, i_uz, i_ru, t_uz, t_ru, url) {
    var d = el('div', 'oz'), c = el('div'); c.appendChild(el('span', 'ozb', belgi_uz, belgi_ru)); c.appendChild(el('h2', '', s_uz, s_ru)); c.appendChild(el('p', '', i_uz, i_ru));
    d.appendChild(c); d.appendChild(url ? havola('tugma', url, t_uz, t_ru) : el('span', 'tezb', t_uz, t_ru)); K.appendChild(d);
  }
  var tv = B.tavsif || '', tvr = B.tavsif_ru || tv;
  if (B.rasmiy && B.rasmiy.nom) blok('THE HISOBCHI rasmiy hamkori', 'Официальный партнёр THE HISOBCHI', B.rasmiy.nom, B.rasmiy.nom, B.rasmiy.izoh || '', B.rasmiy.izoh_ru || B.rasmiy.izoh || '', 'Telegramda yoziş', 'Написать в Telegram', B.rasmiy.tg || TG);
  else if (B.oz) blok('THE HISOBCHI — öz xizmatimiz', 'THE HISOBCHI — наша услуга', 'Bu işni özimiz bajaramiz', 'Эту работу выполняем мы сами', tv, tvr, 'Murojaat qiliş', 'Обратиться', TG);
  else blok('THE HISOBCHI — öz xizmatimiz', 'THE HISOBCHI — наша услуга', 'Bu xizmatni özimiz ham boşlaymiz', 'Эту услугу запустим и мы сами', tv, tvr, 'Tez orada', 'Скоро', '');
  var joy = el('div'); K.appendChild(joy);
  function karta(x, top) {
    var a = el('article', 'kk' + (top ? ' top' : '')), av = el('div', 'av', String(x.nom).charAt(0).toUpperCase()), kt = el('div', 'kt'), kn = el('div', 'kn');
    kn.appendChild(el('b', '', x.nom)); if (x.tek) kn.appendChild(el('span', 'tek', '✓ Tekşirilgan', '✓ Проверен'));
    kt.appendChild(kn); kt.appendChild(el('div', 'ks', [x.shahar, x.tur].filter(Boolean).join(' · '), [x.shahar_ru || x.shahar, x.tur_ru || x.tur].filter(Boolean).join(' · ')));
    a.appendChild(av); a.appendChild(kt); a.appendChild(havola('kyoz', x.tg, 'Telegramda yoziş', 'Написать в Telegram'));
    if (top) a.appendChild(el('span', 'rek', 'Reklama', 'Реклама')); return a;
  }
  function mos(x) { return (!tanlov.shahar || x.shahar === tanlov.shahar) && (!tanlov.tur || x.tur === tanlov.tur) && (!tanlov.tek || x.tek); }
  function tanla(maydon, uz, ru) {
    var s = document.createElement('select'); s.className = 'ch'; var o = el('option', '', uz, ru); o.value = ''; s.appendChild(o); var kor = {};
    R.forEach(function (x) { var v = x[maydon]; if (v && !kor[v]) { kor[v] = 1; var q = el('option', '', v, x[maydon + '_ru'] || v); q.value = v; s.appendChild(q); } });
    s.addEventListener('change', function () { tanlov[maydon] = s.value; chiz(); }); return s;
  }
  var sar = el('div', 'sar');
  if (R.length > 1) { sar.appendChild(tanla('shahar', 'Şahar', 'Город')); sar.appendChild(tanla('tur', 'Yönaliş', 'Направление'));
    var tb = el('button', 'ch', 'Tekşirilganlar', 'Проверенные'); tb.type = 'button'; tb.setAttribute('aria-pressed', 'false');
    tb.addEventListener('click', function () { tanlov.tek = !tanlov.tek; tb.setAttribute('aria-pressed', String(tanlov.tek)); tb.classList.toggle('faol', tanlov.tek); chiz(); }); sar.appendChild(tb); }
  function til() { return document.documentElement.lang === 'ru' ? 'ru' : 'uz'; }
  function chiz() {
    joy.textContent = '';
    var t = tepa.filter(mos), q = qolgan.filter(mos);
    if (t.length) { var h = el('div', 'hb'); h.appendChild(el('h2', '', 'Yuqori örinlar', 'Верхние места')); joy.appendChild(h); var k = el('div', 'kr'); t.forEach(function (x) { k.appendChild(karta(x, true)); }); joy.appendChild(k); }
    if (q.length) { var h2 = el('div', 'hb'); h2.appendChild(el('h2', '', 'Barça mutaxassislar', 'Все специалисты')); h2.appendChild(el('span', 'alm', 'Tartib har kuni almaşadi — hammaga teng', 'Порядок меняется каждый день — поровну для всех')); joy.appendChild(h2);
      var k2 = el('div', 'kr'); q.forEach(function (x) { k2.appendChild(karta(x, false)); }); joy.appendChild(k2); }
    if (!t.length && !q.length) joy.appendChild(el('p', 'boshq', R.length ? 'Tanlovga mos mutaxassis topilmadi.' : 'Bu yönalişda hozirça hamkor mutaxassislar yöq.', R.length ? 'По выбранным условиям специалистов нет.' : 'В этом направлении пока нет специалистов-партнёров.'));
    var e = joy.querySelectorAll('[data-uz]'), l = til(); for (var i = 0; i < e.length; i++) e[i].textContent = e[i].getAttribute('data-' + l);
  }
  if (sar.children.length) { var sq = el('div', 'hb sarq'); sq.appendChild(sar); K.insertBefore(sq, joy); }
  chiz();
  var qo = el('div', 'qosh'), qc = el('div'); qc.appendChild(el('b', '', 'Mutaxassismisiz?', 'Вы специалист?')); qc.appendChild(el('p', '', 'Röyxatga qöşiliş bepul. Mijoz sizga töğridan-töğri yozadi.', 'Добавление в список бесплатно. Клиент пишет вам напрямую.'));
  qo.appendChild(qc); qo.appendChild(havola('tugma asosiy', TG, 'Röyxatga qöşiliş', 'Добавиться в список')); K.appendChild(qo);
})();

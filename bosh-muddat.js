/* THE HISOBCHI bosh sahifasi: "yaqin soliq muddatlari" varag'i.
   Muddatlar worker'dagi /kalendar dan olinadi (soliq kalendari bilan bir manba, dam olish kunlariga surilgan).
   Korxona profili soliq kalendarida tanlangan bo'lsa (th-kalendar), o'shanga moslanadi. */
(function () {
  'use strict';
  var V = document.getElementById('muddat'); if (!V || !window.thSor) return;
  var R = document.getElementById('md-r'), SAR = document.getElementById('md-sar'), BUG = document.getElementById('md-bugun');
  var OY_UZ = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  var OY_UZB = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
  var OY_RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var OY_RUB = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  var ru = /^(ru|en)$/.test(document.documentElement.lang);
  function yangi(s) {
    return String(s).split(/(YaTT|INPS|QQS|BHMS)/).map(function (q, i) {
      return i % 2 ? q : q.replace(/O‘/g, 'Ö').replace(/o‘/g, 'ö').replace(/G‘/g, 'Ğ').replace(/g‘/g, 'ğ').replace(/SH/g, 'Ş').replace(/Sh/g, 'Ş').replace(/sh/g, 'ş').replace(/CH/g, 'Ç').replace(/Ch/g, 'Ç').replace(/ch/g, 'ç');
    }).join('');
  }
  function yoz(el, uz, r) {
    var y = document.documentElement.getAttribute('data-til');
    el.setAttribute('data-uz', uz); el.setAttribute('data-ru', r);
    el.textContent = ru ? r : (y === 'oz' && window.thKir ? window.thKir(uz) : (y === 'uz' && window.thLat ? window.thLat(uz) : uz));
  }
  function e(t, c) { var x = document.createElement(t); if (c) x.className = c; return x; }
  function kun(s) { var p = s.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }

  var es = {}; try { es = JSON.parse(localStorage.getItem('th-kalendar') || '{}') || {}; } catch (x) {}
  var bugun = new Date(Date.now() + 5 * 3600e3), Y = bugun.getUTCFullYear(), M = bugun.getUTCMonth() + 1;
  function oyS(y, m) { return y + '-' + (m < 10 ? '0' : '') + m; }
  function sor(oy, tr) {   // tr — soliq turlari: 'ayl,qqs,...' (2026-12-18)
    var u = new URLSearchParams({ tur: tr, oy: oy });
    return window.thSor('/kalendar?' + u.toString(), { method: 'GET' }).then(function (r) { if (!r.ok) throw r.status; return r.json(); });
  }
  function oyN(n) { var m = M + n, y = Y + Math.floor((m - 1) / 12); m = (m - 1) % 12 + 1; return oyS(y, m); }
  // Profil tanlanmagan bo'lsa — har bir asosiy soliq turidan eng yaqin muddat va u kimga tegishli ekani
  // (oddiy odam faqat "aylanma"ni ko'rib, QQS to'lovchilar uchun emas deb o'ylamasin — Bratan, 2026-12-12)
  var ESKI = es.rejim === 'qqs' ? ['qqs', 'foyda'] : es.rejim === 'aylanma' ? ['ayl'] : [];
  if (ESKI.length) { if (String(es.xodim) === '1') ESKI.push('ish'); if (String(es.mulk) === '1') ESKI.push('mulk'); ESKI.push('moliya'); }
  var TANL = Array.isArray(es.tur) ? es.tur : ESKI, PROFIL = TANL.length > 0;
  var TUR = [[/^J(?:Sh|Ş)DS/, 'Xodimi bor barcha korxonalar', 'Все работодатели'], [/^Aylanma/, 'Aylanma soliq to‘lovchilari', 'Плательщики налога с оборота'],
    [/^QQS/, 'QQS to‘lovchilari', 'Плательщики НДС'], [/^Foyda/, 'Foyda solig‘i to‘lovchilari', 'Плательщики налога на прибыль']];
  function tur(m) { for (var i = 0; i < TUR.length; i++) if (TUR[i][0].test(m.uz)) return i; return -1; }
  var so = [];
  if (PROFIL) { so.push(sor(oyN(0), TANL.join(','))); so.push(sor(oyN(1), TANL.join(','))); }
  else { [0, 1, 2, 3].forEach(function (n) { so.push(sor(oyN(n), 'ayl,qqs,foyda,ish')); }); }
  Promise.all(so).then(function (j) {
    var b = j[0].bugun || bugun.toISOString().slice(0, 10), tB = kun(b), kor = {}, hammasi = [];
    j.forEach(function (x) { (x.muddatlar || []).forEach(function (m) { var k = m.sana + m.uz; if (!kor[k] && m.sana >= b) { kor[k] = 1; hammasi.push(m); } }); });
    hammasi.sort(function (a, c) { return a.sana < c.sana ? -1 : a.sana > c.sana ? 1 : 0; });
    var uch;
    if (PROFIL) uch = hammasi.slice(0, 3);
    else { var bor = {}; uch = hammasi.filter(function (m) { var i = tur(m); if (i < 0 || bor[i]) return false; bor[i] = 1; m.kim = TUR[i]; return true; }); }
    if (!uch.length) throw 'bosh';
    var bd = b.split('-');
    yoz(BUG, 'Bugun: ' + (+bd[2]) + '-' + OY_UZ[+bd[1] - 1], 'Сегодня: ' + (+bd[2]) + ' ' + OY_RU[+bd[1] - 1]);
    var oylar = {}; uch.forEach(function (m) { oylar[m.sana.slice(0, 7)] = 1; });
    var bitta = Object.keys(oylar).length === 1, om = +uch[0].sana.slice(5, 7) - 1;
    if (PROFIL) yoz(SAR, 'Korxonangiz muddatlari', 'Сроки вашей компании');
    else if (bitta) yoz(SAR, OY_UZB[om] + ' muddatlari', 'Сроки: ' + OY_RUB[om].toLowerCase());
    R.textContent = '';
    uch.forEach(function (m) {
      var li = e('li'), d = e('span', 'kun'), mt = e('div', 'md-m'), bb = e('b'), sm = e('small'), q = e('span', 'qol');
      d.textContent = +m.sana.slice(8, 10); var oyk = e('small'), mi = +m.sana.slice(5, 7) - 1; yoz(oyk, OY_UZ[mi], OY_RU[mi]); d.appendChild(oyk);
      var uz = yangi(m.uz).split(' — '), r = String((document.documentElement.lang === 'en' && m.en) || m.ru).split(' — ');
      var asosUz = uz[0].replace(/ yillik hisoboti va töl[oö]vi/, ' (yillik hisobot)').replace(/ hisob-kitobi va töl[oö]vi/, '').replace(/ hisoboti va töl[oö]vi/, '').replace(/ va badallari/, ''), asosRu = r[0].replace(/: годовой отчёт и уплата/, ' (годовой отчёт)').replace(/: расчёт и уплата/, '').replace(/: отчёт и уплата/, '').replace(/ и взносы/, '');
      if (asosUz === 'QQS') { asosUz = yangi('Qo‘shilgan qiymat solig‘i (QQS)'); asosRu = 'НДС'; }
      var dUz = (uz[1] || '').replace(/^\d{4}-yil (?!uçun)/, ''), dRu = (r[1] || '').replace(/([а-я]{4,}) \d{4} г\.$/, '$1');
      if (m.surildi) { var a = m.asl.split('-'); dUz += ', ' + (+a[2]) + '-' + OY_UZ[+a[1] - 1] + 'dan surildi'; dRu += ', перенесено с ' + (+a[2]) + ' ' + OY_RU[+a[1] - 1]; }
      yoz(bb, asosUz, asosRu); yoz(sm, dUz.charAt(0).toUpperCase() + dUz.slice(1), dRu.charAt(0).toUpperCase() + dRu.slice(1));
      var ki = null; if (m.kim) { ki = e('small', 'md-kim'); yoz(ki, yangi(m.kim[1]), m.kim[2]); }
      var n = Math.round((kun(m.sana) - tB) / 864e5);
      if (n === 0) yoz(q, 'Bugun', 'Сегодня'); else if (n === 1) yoz(q, 'Ertaga', 'Завтра');
      else yoz(q, n + ' kun qoldi', 'Осталось ' + n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'день' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'дня' : 'дней')));
      if (n <= 5) q.classList.add('yaqin');
      mt.appendChild(bb); mt.appendChild(sm); if (ki) mt.appendChild(ki); li.appendChild(d); li.appendChild(mt); li.appendChild(q); R.appendChild(li);
    });
    var K5 = document.getElementById('v5k'), m0 = uch[0];
    if (K5 && m0) {
      var a0 = yangi(m0.uz).split(' — ')[0].replace(/ hisoboti va töl[oö]vi/, '').replace(/ va badallari/, ''), r0 = String((document.documentElement.lang === 'en' && m0.en) || m0.ru).split(' — ')[0].replace(/: отчёт и уплата/, '').replace(/ и взносы/, ''), mi0 = +m0.sana.slice(5, 7) - 1;
      var sn = K5.querySelector('.bs5-son'), b2 = K5.querySelector('.bs5-b2'), i5 = K5.querySelector('.bs5-i');
      if (sn) sn.textContent = +m0.sana.slice(8, 10); if (b2) yoz(b2, OY_UZ[mi0], OY_RU[mi0]); if (i5) yoz(i5, a0, r0);
    }
    V.setAttribute('data-hol', 'tayyor');
  }).catch(function () { V.setAttribute('data-hol', 'xato'); });
})();

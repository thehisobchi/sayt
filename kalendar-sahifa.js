/* THE HISOBCHI sayti: soliq kalendari (kalendar.html?tur=ayl,qqs,foyda,ish,mulk,moliya&oy=YYYY-MM).
   2026-12-18: korxona rejimi emas — kerakli soliq turlari belgilanadi (bir neçtasi birga). Eski ?rejim=&xodim=&mulk= havolalar ham ishlaydi.
   Muddatlar worker'dagi /kalendar dan olinadi (Soliq kodeksi qoidalari, dam olish va bayram kunlariga surilgan).
   Profil tanlovi shu brauzerda eslab qolinadi. sayt.js dan OLDIN ulanadi. */
(function () {
  'use strict';
  var K = document.getElementById('kalendar'); if (!K) return;
  var BOT = 'https://t.me/TheHisobchiAloqaBot?start=kal';
  var OY_UZ = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'İyun', 'İyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
  var OY_RU = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  var HK_UZ = ['Yakşanba', 'Duşanba', 'Seşanba', 'Çorşanba', 'Payşanba', 'Juma', 'Şanba'];
  var HK_RU = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
  // Bot matni eski alifboda keladi — sayt yangi alifboda (qisqartmalar o'zgarmaydi)
  function yangi(s) {
    return String(s).split(/(YaTT|INPS|QQS|BHMS)/).map(function (q, i) {
      return i % 2 ? q : q.replace(/O‘/g, 'Ö').replace(/o‘/g, 'ö').replace(/G‘/g, 'Ğ').replace(/g‘/g, 'ğ').replace(/SH/g, 'Ş').replace(/Sh/g, 'Ş').replace(/sh/g, 'ş').replace(/CH/g, 'Ç').replace(/Ch/g, 'Ç').replace(/ch/g, 'ç');
    }).join('');
  }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function saqla(p) { try { localStorage.setItem('th-kalendar', JSON.stringify(p)); } catch (e) { /* shart emas */ } }
  function eslabQol() { try { return JSON.parse(localStorage.getItem('th-kalendar') || 'null'); } catch (e) { return null; } }

  var q = new URLSearchParams(location.search), es = eslabQol() || {};
  var TURLAR = [['ayl', 'Aylanma soliq', 'Налог с оборота'], ['qqs', 'QQS', 'НДС'], ['foyda', 'Foyda soliği', 'Налог на прибыль'], ['bonak', 'Foyda soliği bönaklari (daromad 20 mlrd+)', 'Авансы по налогу на прибыль (доход 20 млрд+)'], ['ish', 'Iş haqi soliqlari', 'Налоги с зарплаты'], ['mulk', 'Mol-mulk va yer soliği', 'Имущество и земля'], ['qx', 'Qişloq xöjaligi yeri', 'Сельхозземли'], ['moliya', 'Yillik moliyaviy hisobot', 'Годовая фин. отчётность']];
  var KALIT = TURLAR.map(function (t) { return t[0]; });
  function eskidan(o) {   // eski profil (rejim/xodim/mulk) → turlar
    var t = []; if (!o) return t;
    if (o.rejim === 'qqs') t.push('qqs', 'foyda'); else if (o.rejim === 'aylanma') t.push('ayl');
    if (String(o.xodim) === '1') t.push('ish'); if (String(o.mulk) === '1') t.push('mulk'); if (o.rejim) t.push('moliya');
    return t;
  }
  var tur = q.has('tur') ? q.get('tur').split(',') : q.has('rejim') ? eskidan({ rejim: q.get('rejim'), xodim: q.get('xodim'), mulk: q.get('mulk') }) : Array.isArray(es.tur) ? es.tur : eskidan(es);
  var p = { tur: KALIT.filter(function (k) { return tur.indexOf(k) >= 0; }) };
  var bugun = new Date(Date.now() + 5 * 3600e3), oy = (q.get('oy') || '').match(/^(\d{4})-(\d{2})$/);
  var Y = oy ? +oy[1] : bugun.getUTCFullYear(), M = oy ? +oy[2] : bugun.getUTCMonth() + 1;
  var bugunS = bugun.toISOString().slice(0, 10);

  var tanlov = el('div', 'kl-tanlov'), navi = el('div', 'kl-oy'), royxat = el('div', 'kl-r'), past = el('div', 'kl-past');
  K.appendChild(tanlov); K.appendChild(navi); K.appendChild(royxat); K.appendChild(past);

  function turlarEl() {   // yoqiladigan/öçiriladigan soliq turlari
    var g = el('div', 'kl-g'); g.appendChild(el('span', 'kl-gs', 'Sizga tegişli soliq va hisobotlar (bir neçtasini belgilaş mumkin)', 'Ваши налоги и отчёты (можно отметить несколько)'));
    var s = el('div', 'kl-seg kl-tur'); s.setAttribute('role', 'group');
    TURLAR.forEach(function (v) {
      var on = p.tur.indexOf(v[0]) >= 0, b = el('button', on ? 'on' : '', (on ? '✓ ' : '') + v[1], (on ? '✓ ' : '') + v[2]); b.type = 'button'; b.setAttribute('aria-pressed', String(on));
      b.addEventListener('click', function () { var i = p.tur.indexOf(v[0]); if (i >= 0) p.tur.splice(i, 1); else p.tur.push(v[0]); p.tur = KALIT.filter(function (k) { return p.tur.indexOf(k) >= 0; }); saqla(p); chiz(); yukla(); });
      s.appendChild(b);
    });
    g.appendChild(s); return g;
  }
  function chiz() {
    tanlov.textContent = '';
    tanlov.appendChild(turlarEl());
    navi.textContent = '';
    var o = el('button', 'kl-ok', '‹'); o.type = 'button'; o.setAttribute('aria-label', til() === 'ru' ? 'Предыдущий месяц' : 'Oldingi oy');
    o.addEventListener('click', function () { M--; if (M < 1) { M = 12; Y--; } chiz(); yukla(); });
    var k = el('button', 'kl-ok', '›'); k.type = 'button'; k.setAttribute('aria-label', til() === 'ru' ? 'Следующий месяц' : 'Keyingi oy');
    k.addEventListener('click', function () { M++; if (M > 12) { M = 1; Y++; } chiz(); yukla(); });
    o.disabled = Y <= 2026 && M <= 1; k.disabled = Y >= 2030 && M >= 12;
    navi.appendChild(o); navi.appendChild(el('h2', '', OY_UZ[M - 1] + ' ' + Y, OY_RU[M - 1] + ' ' + Y)); navi.appendChild(k);
  }
  function qoldi(s) {
    var d = Math.round((Date.parse(s) - Date.parse(bugunS)) / 864e5);
    if (d < 0) return null; if (d === 0) return ['Bugun oxirgi kun', 'Сегодня последний день', 'shosh'];
    if (d === 1) return ['Ertaga', 'Завтра', 'shosh']; return [d + ' kun qoldi', 'Осталось ' + d + ' дн.', d <= 3 ? 'shosh' : ''];
  }
  function yukla() {
    var hammasi = !p.tur.length;   // hech narsa belgilanmagan — barça muddatlar, izoh bilan (sahifa böş turmasin)
    var oyS = Y + '-' + (M < 10 ? '0' : '') + M;
    var u = new URLSearchParams(hammasi ? { oy: oyS } : { oy: oyS, tur: p.tur.join(',') });
    try { history.replaceState(null, '', 'kalendar.html?' + u.toString()); } catch (e) { /* shart emas */ }
    var su = hammasi ? new URLSearchParams({ oy: oyS, tur: KALIT.join(',') }) : u;
    royxat.textContent = '';
    royxat.appendChild(el('p', 'kl-bos', 'Yuklanmoqda…', 'Загрузка…'));
    window.thSor('/kalendar?' + su.toString(), { method: 'GET' }).then(function (r) { return r.json(); }).then(function (j) {
      royxat.textContent = '';
      if (hammasi) royxat.appendChild(el('p', 'kl-izoh kl-hamma', 'Barça muddatlar körsatilmoqda. Faqat özingizga tegişlilarini köriş uçun yuqorida soliq va hisobotlarni belgilang.', 'Показаны все сроки. Чтобы видеть только свои, отметьте выше ваши налоги и отчёты.'));
      var l = j.muddatlar || [];
      if (!l.length) { royxat.appendChild(el('p', 'kl-bos', 'Bu oyda sizga tegişli muddat yöq.', 'В этом месяце у вас нет сроков.'));
        // foyda soliği faqat çorak va yil oxirida — nega körinmayotganini tuşuntiramiz
        if (!hammasi && p.tur.indexOf('foyda') >= 0) royxat.appendChild(el('p', 'kl-izoh', 'Foyda soliği hisob-kitobi çorakda bir marta topşiriladi: 20-aprel, 20-iyul, 20-oktyabr, yillik hisobot — 1-mart. Jami daromadi 20 mlrd sömdan oşgan korxonalar har oy 23-sanagaça bönak tölaydi — buning uçun «Foyda soliği bönaklari»ni ham belgilang.', 'Расчёт по налогу на прибыль сдаётся раз в квартал: 20 апреля, 20 июля, 20 октября, годовой отчёт — 1 марта. Компании с совокупным доходом свыше 20 млрд сум ежемесячно до 23-го платят авансы — для этого отметьте также «Авансы по налогу на прибыль».'));
        return; }
      l.forEach(function (x) {
        var d = new Date(x.sana + 'T00:00:00Z'), qq = qoldi(x.sana);
        var k = el('article', 'kl-k' + (qq ? '' : ' otdi') + (qq && qq[2] ? ' shosh' : ''));
        var s = el('div', 'kl-s'); s.appendChild(el('b', '', String(d.getUTCDate()))); s.appendChild(el('span', '', HK_UZ[d.getUTCDay()], HK_RU[d.getUTCDay()])); k.appendChild(s);
        var m = el('div', 'kl-m'); m.appendChild(el('p', 'kl-n', yangi(x.uz), (document.documentElement.lang === 'en' && x.en) || x.ru));   // inglizça — serverdan x.en
        var t = el('div', 'kl-t');
        if (qq) t.appendChild(el('span', 'kl-b ' + qq[2], qq[0], qq[1])); else t.appendChild(el('span', 'kl-b', 'Ötdi', 'Прошёл'));
        if (x.surildi) { var a = x.asl.split('-'); t.appendChild(el('span', 'kl-i', 'Dam oliş kuni sababli ' + (+a[2]) + '-sanadan surilgan', 'Перенесено с ' + (+a[2]) + '-го из-за выходного')); }
        if (x.taxminiy) t.appendChild(el('span', 'kl-i ogoh', 'Hayit sanasi hali rasman e’lon qilinmagan', 'Дата хайита ещё не объявлена официально'));
        m.appendChild(t); k.appendChild(m); royxat.appendChild(k);
      });
    }).catch(function () { royxat.textContent = ''; royxat.appendChild(el('p', 'kl-bos', 'Muddatlarni yuklab bölmadi. Sahifani yangilang.', 'Не удалось загрузить сроки. Обновите страницу.')); });
  }
  // pastki bloklar: eslatma va buxgalter
  var b1 = el('div', 'kl-taklif');
  b1.appendChild(el('h3', '', 'Telegram orqali eslatib turamiz', 'Напомним в Telegram'));
  b1.appendChild(el('p', '', 'Faqat sizga tegişli muddatlar, muddatdan 3 kun va 1 kun oldin. Bepul, istalgan payt öçiriş mumkin.', 'Только ваши сроки — за 3 дня и за 1 день. Бесплатно, отключить можно в любой момент.'));
  var a1 = el('a', 'tugma asosiy', 'Eslatmani yoqiş', 'Включить напоминания'); a1.href = BOT; a1.target = '_blank'; a1.rel = 'noopener'; b1.appendChild(a1);
  var b2 = el('div', 'kl-taklif kl-oq');
  b2.appendChild(el('h3', '', 'Hisobotlarni buxgalterga topşiring', 'Доверьте отчёты бухгалтеру'));
  b2.appendChild(el('p', '', '«Xizmatlar» bölimidan buxgalter tanlang va unga töğridan-töğri yozing.', 'Выберите бухгалтера в разделе «Услуги» и напишите ему напрямую.'));
  var a2 = el('a', 'tugma', 'Buxgalter topiş', 'Найти бухгалтера'); a2.href = 'hamkorlar.html?y=buxgalteriya'; b2.appendChild(a2);
  past.appendChild(b1); past.appendChild(b2);
  K.appendChild(el('p', 'kl-izoh', 'Muddatlar Soliq kodeksi asosida hisoblangan va dam oliş hamda bayram kunlariga surilgan. Bu umumiy möljal: korxonangizning özigagina xos majburiyatlar (aksiz, suv, yer qa’ri soliqlari va boşqalar) bölişi mumkin — buxgalteringiz bilan tekşiring.', 'Сроки рассчитаны по Налоговому кодексу с переносом на рабочие дни. Это общий ориентир: у вашей компании могут быть и другие обязанности (акциз, вода, недра и др.) — сверьтесь с бухгалтером.'));
  chiz(); yukla();
})();

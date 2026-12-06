/* THE HISOBCHI sayti: mutaxassis kabineti (kabinet.html). sayt.js dan OLDIN ulanadi. Parol yo'q — kirish Google yoki Telegram orqali. */
(function () {
  'use strict';
  var K = document.getElementById('kabinet'), S = window.TH_KABINET || {}, Y = (window.TH_HAMKOR || {}).yonalish || {};
  if (!K) return;
  var API = String(S.api || '').replace(/\/+$/, ''), men = null, arizalar = null, xabar = null, band = false;
  function til() { return document.documentElement.lang === 'ru' ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function belgi(v) { try { if (v === undefined) return localStorage.getItem('thKab') || ''; if (v) localStorage.setItem('thKab', v); else localStorage.removeItem('thKab'); } catch (e) {} return v || ''; }
  function sor(yol, tana) {
    var o = { method: tana ? 'POST' : 'GET', headers: {} }; if (tana) { o.headers['content-type'] = 'application/json'; o.body = JSON.stringify(tana); }
    if (belgi()) o.headers.authorization = 'Bearer ' + belgi();
    return fetch(API + yol, o).then(function (r) { return r.json().then(function (j) { j._kod = r.status; return j; }); });
  }
  var XATO = { google: ['Google orqali kirib bölmadi. Qayta urinib köring.', 'Не удалось войти через Google. Попробуйте ещё раз.'], telegram: ['Telegram orqali kirib bölmadi. Qayta urinib köring.', 'Не удалось войти через Telegram. Попробуйте ещё раз.'],
    band: ['Bu hisob boşqa kabinetga boğlangan.', 'Этот аккаунт уже привязан к другому кабинету.'], 'toliq-emas': ['Nomini yozing va kamida bitta xizmatni belgilang.', 'Укажите название и выберите хотя бы одну услугу.'], tarmoq: ['Aloqa uzildi. Birozdan söng qayta urinib köring.', 'Нет связи. Попробуйте чуть позже.'] };
  function xato(k) { xabar = XATO[k] || XATO.tarmoq; band = false; chiz(); }
  function yukla(src, tayyor) { var s = document.createElement('script'); s.src = src; s.async = true; if (tayyor) s.onload = tayyor; document.head.appendChild(s); return s; }

  // ---- kirish tugmalari: maqsad 'kir' (kirish) yoki 'bogla' (ikkinchi usulni bog'lash / almashtirish)
  function googleTugma(joy, maqsad) {
    if (!S.google) return;
    function qoy() { window.google.accounts.id.initialize({ client_id: S.google, callback: function (r) { kirdi(maqsad, 'google', { credential: r.credential }); } });
      window.google.accounts.id.renderButton(joy, { theme: 'outline', size: 'large', shape: 'pill', text: maqsad === 'kir' ? 'signin_with' : 'continue_with', locale: til(), width: 300 }); }
    if (window.google && window.google.accounts) qoy(); else yukla('https://accounts.google.com/gsi/client', qoy);
  }
  function telegramTugma(joy, maqsad) {
    if (!S.bot) return;
    window.thTgKirdi = function (u) { kirdi(window.thTgMaqsad || 'kir', 'telegram', u); }; window.thTgMaqsad = maqsad;
    var s = document.createElement('script'); s.src = 'https://telegram.org/js/telegram-widget.js?22'; s.async = true;
    s.setAttribute('data-telegram-login', S.bot); s.setAttribute('data-size', 'large'); s.setAttribute('data-radius', '20'); s.setAttribute('data-request-access', 'write'); s.setAttribute('data-onauth', 'thTgKirdi(user)'); s.setAttribute('data-lang', til());
    joy.appendChild(s);
  }
  function kirdi(maqsad, usul, tana) {
    band = true; xabar = null;
    sor('/' + maqsad + '/' + usul, tana).then(function (j) { band = false; if (j.xato) return xato(j.xato); if (j.belgi) belgi(j.belgi); men = j.men; ochiq = ''; if (men.egasi) arizaOl(); chiz(); }).catch(function () { xato('tarmoq'); });
  }
  function arizaOl() { sor('/admin/arizalar').then(function (j) { arizalar = j.arizalar || []; chiz(); }).catch(function () {}); }

  var mutOch = false;   // foydalanuvchi «Mutaxassis sifatida qo'shilish»ni bosganmi
  var ochiq = '';   // qaysi kirish usuli hozir bog'lanmoqda/almashtirilmoqda
  function usulQator(nomi, bor, qiymat, usul) {
    var q = el('div', 'usul'); q.appendChild(el('span', 'n', nomi)); q.appendChild(el('span', 'q', qiymat || '—'));
    q.appendChild(bor ? el('span', 'ok', '✓ Tasdiqlangan', '✓ Подтверждён') : el('span', 'yoq', 'Tasdiqlanmagan', 'Не подтверждён'));
    if (ochiq === usul) { var j = el('span', 'kjoy'); q.appendChild(j); (usul === 'google' ? googleTugma : telegramTugma)(j, 'bogla'); }
    else { var b = el('button', 'kich' + (bor ? '' : ' t2'), bor ? 'Özgartiriş' : 'Tasdiqlaş', bor ? 'Изменить' : 'Подтвердить'); b.type = 'button'; b.addEventListener('click', function () { ochiq = usul; chiz(); }); q.appendChild(b); }
    return q;
  }
  function maydon(nomi_uz, nomi_ru, kalit, keng) { var l = el('label', keng ? 'keng' : ''); l.appendChild(el('span', '', nomi_uz, nomi_ru)); var i = document.createElement('input'); i.type = 'text'; i.maxLength = 80; i.value = men[kalit] || ''; i.setAttribute('data-k', kalit); i.addEventListener('input', function () { men[kalit] = i.value; }); l.appendChild(i); return l; }
  function chiz() {
    K.textContent = ''; K.appendChild(el('h1', '', men ? 'Kabinetim' : 'Kiriş', men ? 'Мой кабинет' : 'Вход'));
    if (!API) { K.appendChild(el('p', 'izoh', 'Kiriş tez orada işga tuşadi. Hozirça savollaringizni Telegram orqali yozing.', 'Вход скоро заработает. Пока пишите свои вопросы в Telegram.'));
      var a = el('a', 'tugma asosiy'); a.href = 'https://t.me/thehisobchi'; a.target = '_blank'; a.rel = 'noopener'; a.appendChild(el('span', '', 'Telegram orqali yoziş', 'Написать в Telegram')); K.appendChild(a); return; }
    if (xabar) K.appendChild(el('div', 'hol xt', xabar[0], xabar[1]));
    if (!men) {   // ---- kirish sahifasi
      K.appendChild(el('p', 'izoh', 'THE HISOBCHI’ga bitta hisob bilan kiring — mijozlar ham, mutaxassislar ham.', 'Войдите в THE HISOBCHI одним аккаунтом — и клиенты, и специалисты.'));
      var k = el('div', 'kir'), g = el('div', 'kjoy'), t = el('div', 'kjoy'); k.appendChild(g); k.appendChild(t); K.appendChild(k); googleTugma(g, 'kir'); telegramTugma(t, 'kir');
      K.appendChild(el('p', 'eslat', 'Parol kerak emas. Birinçi marta kirsangiz, hisobingiz özi oçiladi.', 'Пароль не нужен. При первом входе аккаунт создаётся сам.'));
      var mx = el('a', 'eslat', 'Maxfiylik siyosati', 'Политика конфиденциальности'); mx.href = 'maxfiylik.html'; K.appendChild(mx); return;
    }
    var mutBor = men.egasi || men.holat !== 'qoralama' || (men.xizmatlar && men.xizmatlar.length) || mutOch;
    var H = { qoralama: ['Ma’lumotlaringizni töldirib, yuboring.', 'Заполните данные и отправьте.'], kutmoqda: ['⏳ Arizangiz körib çiqilmoqda. Tasdiqlangaç, tanlagan xizmatlaringiz sahifasida paydo bölasiz.', '⏳ Заявка на рассмотрении. После подтверждения вы появитесь на страницах выбранных услуг.'],
      tasdiq: ['✓ Tasdiqlangan. Siz saytda körinasiz.', '✓ Подтверждено. Вы видны на сайте.'], rad: ['Ariza qabul qilinmadi. Ma’lumotni tuzatib, qayta yuboring.', 'Заявка не принята. Исправьте данные и отправьте снова.'] }[men.holat] || null;
    if (H && mutBor) K.appendChild(el('div', 'hol' + (men.holat === 'tasdiq' ? ' yx' : ''), H[0], H[1]));
    if (men.holat === 'tasdiq' && !men.telegram) K.appendChild(el('div', 'hol', 'Saytda körinişingiz uçun Telegramni tasdiqlang: mijozlar sizga Telegram orqali yozadi.', 'Чтобы появиться на сайте, подтвердите Telegram: клиенты пишут вам в Telegram.'));
    var q1 = el('div', 'qut'); q1.appendChild(el('h2', '', 'Kiriş usullari', 'Способы входа'));
    q1.appendChild(usulQator('Google', men.google, men.email, 'google')); q1.appendChild(usulQator('Telegram', men.telegram, men.tg_user ? '@' + men.tg_user : '', 'telegram'));
    q1.appendChild(el('p', 'eslat', 'Ikkalasi tasdiqlansa, istalgan biri orqali kirasiz. Mijozlar sizga tasdiqlangan Telegram orqali yozadi.', 'Если подтверждены оба, входите через любой. Клиенты пишут вам в подтверждённый Telegram.')); K.appendChild(q1);
    if (!mutBor) {
      var mq = el('div', 'qut mut'), mc = el('div'); mc.appendChild(el('h2', '', 'Mutaxassismisiz?', 'Вы специалист?'));
      mc.appendChild(el('p', 'eslat', 'Xizmatlaringizni saytga joylang — mijozlar sizga töğridan-töğri yozadi. Bepul.', 'Разместите свои услуги на сайте — клиенты напишут вам напрямую. Бесплатно.'));
      var mb = el('button', 'tugma asosiy', 'Mutaxassis sifatida qöşiliş', 'Добавиться как специалист'); mb.type = 'button'; mb.addEventListener('click', function () { mutOch = true; chiz(); });
      mq.appendChild(mc); mq.appendChild(mb); K.appendChild(mq);
      var pc = el('div', 'past'), cb = el('button', 'kich', 'Çiqiş', 'Выйти'); cb.type = 'button'; cb.addEventListener('click', function () { belgi(''); men = null; arizalar = null; xabar = null; mutOch = false; chiz(); }); pc.appendChild(cb); K.appendChild(pc);
      return;
    }
    var q2 = el('div', 'qut'); q2.appendChild(el('h2', '', 'Ma’lumotlarim', 'Мои данные')); var m = el('div', 'may');
    m.appendChild(maydon('Nomi', 'Название', 'nom')); m.appendChild(maydon('Şahar', 'Город', 'shahar')); m.appendChild(maydon('Yönaliş (qisqa)', 'Специализация (кратко)', 'tur', true)); q2.appendChild(m); K.appendChild(q2);
    var q3 = el('div', 'qut'); q3.appendChild(el('h2', '', 'Xizmatlarim', 'Мои услуги')); var x = el('div', 'xz');
    Object.keys(Y).forEach(function (k) { var l = el('label', men.xizmatlar.indexOf(k) >= 0 ? 'h' : ''), c = document.createElement('input'); c.type = 'checkbox'; c.checked = men.xizmatlar.indexOf(k) >= 0;
      c.addEventListener('change', function () { var i = men.xizmatlar.indexOf(k); if (c.checked && i < 0) men.xizmatlar.push(k); if (!c.checked && i >= 0) men.xizmatlar.splice(i, 1); l.classList.toggle('h', c.checked); });
      l.appendChild(c); l.appendChild(el('span', '', Y[k].nom, Y[k].nom_ru)); x.appendChild(l); }); q3.appendChild(x); K.appendChild(q3);
    var p = el('div', 'past'), ch = el('button', 'kich', 'Çiqiş', 'Выйти'), sq = el('button', 'tugma asosiy', men.egasi ? 'Saqlaş' : 'Saqlaş va yuboriş', men.egasi ? 'Сохранить' : 'Сохранить и отправить'); ch.type = 'button'; sq.type = 'button'; sq.disabled = band;
    ch.addEventListener('click', function () { belgi(''); men = null; arizalar = null; xabar = null; chiz(); });
    sq.addEventListener('click', function () { band = true; xabar = null; sor('/men', { nom: men.nom, shahar: men.shahar, shahar_ru: men.shahar_ru, tur: men.tur, tur_ru: men.tur_ru, xizmatlar: men.xizmatlar }).then(function (j) { band = false; if (j.xato) return xato(j.xato); men = j.men; if (men.egasi) arizaOl(); chiz(); window.scrollTo(0, 0); }).catch(function () { xato('tarmoq'); }); });
    p.appendChild(ch); p.appendChild(sq); K.appendChild(p);
    if (men.egasi && arizalar) {   // ---- faqat sayt egasiga: arizalar
      var q4 = el('div', 'qut'); q4.appendChild(el('h2', '', 'Arizalar', 'Заявки'));
      var boshqa = arizalar.filter(function (a) { return a.id !== men.id; });
      if (!boshqa.length) q4.appendChild(el('p', 'eslat', 'Hozirça arizalar yöq.', 'Заявок пока нет.'));
      boshqa.forEach(function (a) {
        var r = el('div', 'ariza'), c = el('div', 'kt'); c.appendChild(el('b', '', a.nom || '—'));
        c.appendChild(el('div', 'ks', [a.shahar, a.tur, a.tg_user ? '@' + a.tg_user : (a.email || '')].filter(Boolean).join(' · ')));
        c.appendChild(el('div', 'ks', a.xizmatlar.map(function (k) { return Y[k] ? Y[k].nom : k; }).join(', '), a.xizmatlar.map(function (k) { return Y[k] ? Y[k].nom_ru : k; }).join(', ')));
        var hol = { kutmoqda: ['Kutmoqda', 'Ожидает'], tasdiq: ['Tasdiqlangan', 'Подтверждён'], rad: ['Rad etilgan', 'Отклонён'] }[a.holat]; c.appendChild(el('span', a.holat === 'tasdiq' ? 'ok' : 'yoq', hol[0], hol[1])); if (!a.telegram) c.appendChild(el('span', 'yoq', 'Telegram tasdiqlanmagan', 'Telegram не подтверждён'));
        var t = el('div', 'atug'); function kat(nomi_uz, nomi_ru, kalit) { var l = el('label', 'akat'), i = document.createElement('input'); i.type = 'checkbox'; i.checked = !!a[kalit]; i.addEventListener('change', function () { a[kalit] = i.checked; }); l.appendChild(i); l.appendChild(el('span', '', nomi_uz, nomi_ru)); return l; }
        t.appendChild(kat('Tekşirilgan', 'Проверен', 'tek')); t.appendChild(kat('Yuqori örin', 'Верхнее место', 'yuqori'));
        function qaror(nomi_uz, nomi_ru, q, cls) { var b = el('button', 'kich ' + cls, nomi_uz, nomi_ru); b.type = 'button'; b.addEventListener('click', function () { sor('/admin/qaror', { id: a.id, qaror: q, tek: a.tek, yuqori: a.yuqori }).then(arizaOl).catch(function () { xato('tarmoq'); }); }); return b; }
        t.appendChild(qaror('Tasdiqlaş', 'Подтвердить', 'tasdiq', 't2')); t.appendChild(qaror('Rad etiş', 'Отклонить', 'rad', '')); r.appendChild(c); r.appendChild(t); q4.appendChild(r);
      }); K.appendChild(q4);
    }
  }
  window.thKabChiz = chiz;
  chiz();
  if (API && belgi()) sor('/men').then(function (j) { if (j.men) { men = j.men; if (men.egasi) arizaOl(); } else belgi(''); chiz(); }).catch(function () {});
})();

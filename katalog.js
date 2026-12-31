/* THE HISOBCHI sayti: hamkorlar katalogi (hamkorlar.html?y=<yo'nalish>). sayt.js dan OLDIN ulanadi — matnlar data-uz/data-ru bilan chiziladi. */
(function () {
  'use strict';
  var K = document.getElementById('katalog'), D = window.TH_HAMKOR || {}, Y = D.yonalish || {};
  if (!K) return;
  var TG = 'https://t.me/TheHisobchiAloqaBot?start=sayt';
  // chizilgan bo'lakni sahifa tiliga o'tkazish. Inglizchada avval tayyor tarjima (data-en) olinadi: internetdan kech kelgan e'lon matni
  // lug'at bilan bo'lak-bo'lak o'girilib, «Веду учёт from…» bo'lib chiqqan edi (30.12.2026)
  function tilga(q) {
    var e = q.querySelectorAll('[data-uz]'), l = document.documentElement.lang, i, r;
    for (i = 0; i < e.length; i++) { r = e[i].getAttribute('data-ru'); e[i].textContent = l === 'en' ? e[i].getAttribute('data-en') || (window.thEn ? window.thEn(r) : r) : l === 'ru' ? r : e[i].getAttribute('data-uz'); }
  }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function havola(cls, url, uz, ru) { var a = el('a', cls); a.href = /^https:\/\/t\.me\//.test(url || '') ? url : TG; a.target = '_blank'; a.rel = 'noopener'; a.appendChild(el('span', '', uz, ru)); return a; }
  var m = /[?&]y=([a-z0-9-]+)/.exec(location.search), kalit = m ? m[1] : '', B = Y[kalit];
  if (!B) {   // yo'nalish berilmagan: mavjud yo'nalishlar ro'yxati
    K.appendChild(el('h1', '', 'Mutaxassislar', 'Специалисты'));
    K.appendChild(el('p', 'izoh', 'Yönalişni tanlang.', 'Выберите направление.'));
    var pl = el('div', 'plitkalar');
    Object.keys(Y).forEach(function (k) { var a = el('a', 'plitka'); a.href = 'hamkorlar.html?y=' + k; var s = el('span', 'mt'); s.appendChild(el('b', '', Y[k].nom, Y[k].nom_ru)); a.appendChild(s); pl.appendChild(a); });
    K.appendChild(pl); return;
  }
  // yo'nalish sahifasida orqaga havola — «Xizmatlar» bo'limiga
  (function () { var o = document.querySelector('a.orqa'); if (!o) return; o.href = 'xizmatlar.html'; o.textContent = ''; o.appendChild(document.createTextNode('← ')); o.appendChild(el('span', '', 'Xizmatlar', 'Услуги')); })();
  // har kuni almashadigan, hammaga teng tartib: kun raqami bo'yicha aylantirish
  function aylantir(a) { if (a.length < 2) return a; var kun = Math.floor(Date.now() / 86400000), s = kun % a.length; return a.slice(s).concat(a.slice(0, s)); }
  var R = [], N = D.yuqori_soni || 3, tepa = [], qolgan = [], ega = null, jonli = false;
  // THE HISOBCHI kartasi: sayt egasi kabinetida belgilagan xizmatlarda chiqadi (kabinetga ulanib bo'lmasa — hamkorlar.js dagi oz belgisi)
  function bizMi() { return jonli ? !!ega : !!B.oz; }
  function tartibla(royxat) {
    var e = (royxat || []).filter(function (x) { return x && x.egasi; }); if (jonli) ega = e[0] || null;
    R = (royxat || []).filter(function (x) { return x && x.nom && !x.egasi; });
    tepa = aylantir(R.filter(function (x) { return x.yuqori; })).slice(0, N);
    // tasdiq belgisi faol hamkorlar (pullik imtiyoz) — reklamadan keyin, qolganlardan oldin; ular orasida ham tartib har kuni almashadi
    var qr = R.filter(function (x) { return tepa.indexOf(x) < 0; });
    qolgan = aylantir(qr.filter(function (x) { return x.gal; })).concat(aylantir(qr.filter(function (x) { return !x.gal; })));
  }
  tartibla(B.royxat);
  var tanlov = { shahar: '', tur: '', tek: false };
  (function () { var ik = (window.TH_IKON || {})[kalit], h = el('h1', '', B.nom, B.nom_ru);
    if (ik) { var w = el('div', 'kat-sar'); w.innerHTML = ik; w.appendChild(h); K.appendChild(w); } else K.appendChild(h); })();
  K.appendChild(el('p', 'izoh', B.izoh, B.izoh_ru));
  function blok(belgi_uz, belgi_ru, s_uz, s_ru, i_uz, i_ru, t_uz, t_ru, url) {
    var d = el('div', 'oz'), c = el('div'); c.appendChild(el('span', 'ozb', belgi_uz, belgi_ru)); c.appendChild(el('h2', '', s_uz, s_ru)); c.appendChild(el('p', '', i_uz, i_ru));
    d.appendChild(c); d.appendChild(url ? havola('tugma', url, t_uz, t_ru) : el('span', 'tezb', t_uz, t_ru)); K.appendChild(d);
  }
  var tv = B.tavsif || '', tvr = B.tavsif_ru || tv;
  if (B.rasmiy && B.rasmiy.nom) blok('THE HISOBCHI rasmiy hamkori', 'Официальный партнёр THE HISOBCHI', B.rasmiy.nom, B.rasmiy.nom, B.rasmiy.izoh || '', B.rasmiy.izoh_ru || B.rasmiy.izoh || '', 'Telegram orqali yoziş', 'Написать в Telegram', B.rasmiy.tg || TG);
  var joy = el('div'); K.appendChild(joy);
  // ro'yxat ostida: mos mutaxassis topilmasa — THE HISOBCHI jamoasiga yozish (ariza tizimi 2026-12-13 da yopildi)
  var API = String((window.TH_KABINET || {}).api || '').replace(/\/+$/, '');
  var RANG = ['#3F6476', '#7A4E7E', '#4E7A5A', '#8A5A3C', '#5A5F8A', '#7A6A2E', '#3E6E6E', '#8A4A55'];
  function rang(s) { var h = 0; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return RANG[h % RANG.length]; }
  var IK_TG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 13 1.4 11.5c-1-.3-1-1 .2-1.5l18.9-7.3c.9-.3 1.6.2 1.4 1.6z"/></svg>';
  var IK_TEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8.1 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
  function telKor(t) { var d = String(t).replace(/\D/g, ''); return d.length === 12 ? '+' + d.slice(0, 3) + ' ' + d.slice(3, 5) + ' ' + d.slice(5, 8) + ' ' + d.slice(8, 10) + ' ' + d.slice(10) : t; }
  function tgTugma(url) { var a = havola('kq-tg', url, 'Telegram orqali yoziş', 'Написать в Telegram'); a.insertAdjacentHTML('afterbegin', IK_TG); return a; }
  // THE HISOBCHI Chat (thchat.html): hammaga oçilganda server «chat» belgisini beradi; sinov davrida tugmani faqat xodimlar köradi
  var chatOch = false; try { chatOch = localStorage.getItem('thChatXodim') === '1'; } catch (e) {}
  function chatTugma(id) { var a = el('a', 'kq-tg kq-yz'); a.href = '/thchat.html?k=' + encodeURIComponent(id) + '&x=' + encodeURIComponent(kalit); a.appendChild(el('span', '', 'Saytda yoziş', 'Написать на сайте')); a.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11h-8l-4 4v-4H4z"/></svg>'); return a; }
  function telTugma(id) {
    var b = el('button', 'kq-tel'); b.type = 'button'; b.insertAdjacentHTML('afterbegin', IK_TEL); b.appendChild(el('span', '', 'Raqamni körsatiş', 'Показать номер'));
    b.addEventListener('click', function () {
      if (!API || b.disabled) return; b.disabled = true;
      window.thSor('/tel?id=' + encodeURIComponent(id)).then(function (r) { return r.json(); }).then(function (j) {
        if (j && j.xato === 'kop') { var sp = b.querySelector('span'); sp.setAttribute('data-uz', 'Keyinroq urinib köring'); sp.setAttribute('data-ru', 'Попробуйте позже'); sp.textContent = /^(ru|en)$/.test(document.documentElement.lang) ? 'Попробуйте позже' : 'Keyinroq urinib köring'; return; }
        if (!j || !j.telefon) { b.disabled = false; return; }
        var a = el('a', 'kq-tel ochiq'); a.href = 'tel:' + j.telefon; a.insertAdjacentHTML('afterbegin', IK_TEL); a.appendChild(el('span', '', telKor(j.telefon))); b.parentNode.replaceChild(a, b);
      }).catch(function () { b.disabled = false; });
    });
    return b;
  }
  // mijoz shikoyati: kartaning pastida kichik havola; 3 ta turli odam shikoyat qilsa, server kartani yashiradi va sayt egasiga xabar beradi
  function shikoyat(id) {
    var w = el('div', 'kq-sh'), b = el('button', 'kq-sh-b', 'Şikoyat qiliş', 'Пожаловаться'); b.type = 'button'; w.appendChild(b);
    b.addEventListener('click', function () {
      w.textContent = ''; var f = el('div', 'kq-sh-f'), tur = '';
      f.appendChild(el('b', '', 'Nima böldi?', 'Что случилось?'));
      var tg = el('div', 'kq-sh-t');
      [['firib', 'Firibgarlik', 'Мошенничество'], ['notogri', 'Notöğri ma’lumot', 'Неверные данные'], ['javobsiz', 'Javob bermaydi', 'Не отвечает'], ['boshqa', 'Boşqa', 'Другое']].forEach(function (q) {
        var t = el('button', '', q[1], q[2]); t.type = 'button';
        t.addEventListener('click', function () { tur = q[0]; var all = tg.querySelectorAll('button'); for (var i = 0; i < all.length; i++) all[i].classList.toggle('h', all[i] === t); yb.disabled = false; });
        tg.appendChild(t);
      }); f.appendChild(tg);
      var iz = document.createElement('textarea'); iz.rows = 2; iz.maxLength = 300; iz.setAttribute('data-ph-uz', 'Qisqaça yozing (ixtiyoriy)'); iz.setAttribute('data-ph-ru', 'Коротко опишите (необязательно)'); iz.placeholder = iz.getAttribute('data-ph-' + til()); f.appendChild(iz);
      var tq = el('div', 'kq-sh-q'), yb = el('button', 'kq-sh-y', 'Yuboriş', 'Отправить'), bk = el('button', 'kq-sh-b', 'Bekor qiliş', 'Отмена'); yb.type = bk.type = 'button'; yb.disabled = true;
      bk.addEventListener('click', function () { w.parentNode.replaceChild(shikoyat(id), w); });
      yb.addEventListener('click', function () {
        yb.disabled = true;
        window.thSor('/shikoyat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: id, tur: tur, izoh: iz.value }) }).then(function () {
          w.textContent = ''; w.appendChild(el('p', 'kq-sh-ok', 'Rahmat. Şikoyatingiz sayt egasiga yuborildi.', 'Спасибо. Жалоба отправлена владельцу сайта.'));
          tilga(w);
        }).catch(function () { yb.disabled = false; });
      });
      tq.appendChild(bk); tq.appendChild(yb); f.appendChild(tq); w.appendChild(f);
      tilga(w);
    });
    return w;
  }
  // narx: hamkor kabinetda yozgan bo'lsa «... sömdan», bo'lmasa «Narx kelişuv asosida» (hammaga bir xil ko'rinishda)
  function narxEl(n) {
    if (!n) return el('div', 'kq-narx kelis', 'Narx kelişuv asosida', 'Цена по договорённости');
    var s = Number(n).toLocaleString('ru-RU').replace(/\u00a0/g, ' ');
    return el('div', 'kq-narx', s + ' sömdan', 'от ' + s + ' сум');
  }
  // tasdiq belgisi: rasm (harf emas — nomga yozib bo'lmaydi), faqat server bergan «gal» bilan chiqadi
  var GAL_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#1D9BF0" d="M12 1.5l2.6 2 3.2-.4 1.2 3 3 1.2-.4 3.2 2 2.6-2 2.6.4 3.2-3 1.2-1.2 3-3.2-.4-2.6 2-2.6-2-3.2.4-1.2-3-3-1.2.4-3.2-2-2.6 2-2.6-.4-3.2 3-1.2 1.2-3 3.2.4z"/><path d="M7.5 12.3l3 3 6-6.2" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function galBelgi() { var b = document.createElement('span'); b.className = 'th-gal'; b.innerHTML = GAL_SVG; b.setAttribute('role', 'img'); var u = 'Hujjatlari THE HISOBCHI tomonidan tekşirilgan hamkor', r = 'Документы партнёра проверены THE HISOBCHI'; b.setAttribute('data-t-uz', u); b.setAttribute('data-t-ru', r); function yoz() { var y = document.documentElement.getAttribute('data-til'); b.title = til() === 'ru' ? r : (y === 'oz' && window.thKir ? window.thKir(u) : (y === 'uz' && window.thLat ? window.thLat(u) : u)); b.setAttribute('aria-label', b.title); } yoz(); b.addEventListener('mouseenter', yoz); b.addEventListener('focus', yoz); b.tabIndex = 0; return b; }
  // mutaxassis yozgan matn: har tilda serverdagi o'z tarjimasi (inglizcha ham) — sayt lug'ati bilan bo'lak-bo'lak o'girilmaydi (2026-12-30)
  function matnEl(cls, uz, ru, en) { var e = el('p', cls, uz, ru || uz); if (en) e.setAttribute('data-en', en); return e; }
  function karta(x, top) {
    var a = el('article', 'kq' + (top ? ' top' : '')), bo = el('div', 'kq-bosh'), av = el('div', 'kq-av', String(x.nom).charAt(0).toUpperCase()), t = el('div');
    av.style.background = rang(x.nom); if (x.rasm && window.thElonRasmQoy) window.thElonRasmQoy(av, x.rasm); var nm = el('div', 'kq-nm', x.nom); if (x.gal) nm.appendChild(galBelgi()); t.appendChild(nm);
    var ks = [x.tur && x.tur.replace(/\bMChJ\b/g, 'MÇJ'), x.shahar].filter(Boolean).join(' · '), ksr = [x.tur_ru || x.tur, x.shahar_ru || x.shahar].filter(Boolean).join(' · ');
    if (ks) t.appendChild(el('div', 'kq-tur', ks, ksr));
    bo.appendChild(av); bo.appendChild(t); a.appendChild(bo);
    if (x.tavsif) a.appendChild(matnEl('kq-tv', x.tavsif, x.tavsif_ru, x.tavsif_en)); a.appendChild(narxEl(x.narx));   // yo'nalishlar ro'yxati kartada ko'rsatilmaydi (Bratan, 2026-12-14): mijoz allaqachon shu yo'nalish sahifasida
    var tg = el('div', 'kq-tug'); if (chatOch && x.id) tg.appendChild(chatTugma(x.id)); if (/^https:\/\/t\.me\//.test(x.tg || '')) tg.appendChild(tgTugma(x.tg)); if (x.tel && x.id) tg.appendChild(telTugma(x.id)); a.appendChild(tg);   // server har bir e'longa yozish havolasini beradi: bot ulanmagan bo'lsa ham mijoz kirib kutadi, mutaxassis chaqiriladi (hamkorbot.js)
    if (x.id && API) a.appendChild(shikoyat(x.id));
    if (top) a.appendChild(el('span', 'rek', 'Reklama', 'Реклама')); return a;
  }
  // THE HISOBCHI kartasi: faqat o'zimiz qiladigan xizmatlarda chiqadi — ro'yxatda birinchi, lekin ko'rinishi hamkorlarniki bilan BIR XIL (Bratan, 2026-12-10: ustunlik sezilmasin)
  function bizniki() {
    var a = el('article', 'kq'), bo = el('div', 'kq-bosh'), av = el('div', 'kq-av'), t = el('div'); av.style.background = rang('THE HISOBCHI');
    var en = el('div', 'kq-nm', 'THE HISOBCHI'); en.appendChild(galBelgi()); t.appendChild(en);   // platformaning o'z kartasi doim tasdiqlangan (Bratan, 2026-12-14)
    av.innerHTML = '<svg viewBox="0 0 256 256" aria-hidden="true"><g fill="#F3EFD9" transform="translate(128 128) scale(1.65) translate(-67.4 -55.1)"><rect x="18" y="15" width="58.9" height="10.8"/><rect x="37.5" y="15" width="13.5" height="69.4"/><rect x="55.3" y="27" width="13.2" height="68.2"/><rect x="103.6" y="24.2" width="13.2" height="71"/><rect x="55.3" y="52.8" width="61.5" height="11.8"/></g></svg>';
    bo.appendChild(av); bo.appendChild(t); a.appendChild(bo);
    if (ega && ega.izoh) a.appendChild(matnEl('kq-tv', ega.izoh, ega.izoh_ru, ega.izoh_en)); else if (tv) a.appendChild(el('p', 'kq-tv', tv, tvr)); a.appendChild(narxEl(ega && ega.narx));   // sayt egasi kabinetda shu xizmat uchun izoh yozgan bo'lsa — o'sha
    var tg = el('div', 'kq-tug'); if (chatOch && ega && ega.id) tg.appendChild(chatTugma(ega.id)); tg.appendChild(tgTugma(TG)); a.appendChild(tg); return a;
  }
  function mos(x) { return (!tanlov.shahar || x.shahar === tanlov.shahar) && (!tanlov.tur || x.tur === tanlov.tur) && (!tanlov.tek || x.gal); }
  function tanla(maydon, uz, ru) {
    var s = document.createElement('select'); s.className = 'ch'; var o = el('option', '', uz, ru); o.value = ''; s.appendChild(o); var kor = {};
    R.forEach(function (x) { var v = x[maydon]; if (v && !kor[v]) { kor[v] = 1; var q = el('option', '', maydon === 'tur' ? v.replace(/\bMChJ\b/g, 'MÇJ') : v, x[maydon + '_ru'] || v); q.value = v; s.appendChild(q); } });
    s.addEventListener('change', function () { tanlov[maydon] = s.value; chiz(); }); return s;
  }
  var sar = el('div', 'sar');
  function saralash() {
    sar.textContent = ''; if (R.length < 2) return;
    sar.appendChild(tanla('shahar', 'Şahar', 'Город')); sar.appendChild(tanla('tur', 'Turi', 'Тип'));
  }
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
  function chiz() {
    joy.textContent = '';
    var t = tepa.filter(mos), q = qolgan.filter(mos), k = el('div', 'kr');
    if (q.some(function (x) { return x.gal; })) { var hg = el('div', 'gal-q'), gi = galBelgi(); gi.removeAttribute('tabindex'); hg.appendChild(gi); hg.appendChild(el('span', '', 'Belgili hamkorlarning hujjatlari tekşirilgan — ular röyxat boşida', 'У партнёров со знаком подтверждения проверены документы — они в начале списка')); joy.appendChild(hg); }
    if (q.length > 1) { var h2 = el('div', 'hb alm-q'); h2.appendChild(el('span', 'alm', 'Tartib har kuni almaşadi — hammaga teng', 'Порядок меняется каждый день — поровну для всех')); joy.appendChild(h2); }
    if (bizMi()) k.appendChild(bizniki()); t.forEach(function (x) { k.appendChild(karta(x, true)); }); q.forEach(function (x) { k.appendChild(karta(x, false)); }); joy.appendChild(k);
    if (!t.length && !q.length && (R.length || !bizMi())) joy.appendChild(el('p', 'boshq', R.length ? 'Tanlovga mos mutaxassis topilmadi.' : 'Bu yönalişda hozirça mutaxassislar yöq.', R.length ? 'По выбранным условиям специалистов нет.' : 'В этом направлении пока нет специалистов.'));
    tilga(joy);
  }
  var sq = el('div', 'hb sarq'); sq.appendChild(sar); K.insertBefore(sq, joy);
  saralash(); chiz();
  // kabinet yordamchisi sozlangan bo'lsa, tasdiqlangan hamkorlar o'sha yerdan olinadi
  if (API && window.fetch && window.thSor) window.thSor('/royxat?y=' + encodeURIComponent(kalit)).then(function (r) { return r.json(); }).then(function (j) {
    if (!j || !j.royxat) return; if (j.chat) chatOch = true; jonli = true; tartibla((B.royxat || []).concat(j.royxat)); saralash(); chiz();
    tilga(sar);
  }).catch(function () {});
  // Pastdagi ikki taklif — qutisiz, ikki ingichka qator (Bratan, 2026-12-14: «juda katta ko'rinyapti»)
  (function () {
    var p = el('div', 'kat-past');
    var r1 = el('p'); r1.appendChild(el('span', '', 'Mos mutaxassis topmadingizmi?', 'Не нашли подходящего специалиста?')); r1.appendChild(document.createTextNode(' '));
    r1.appendChild(havola('', TG, 'Bizga yozing', 'Напишите нам')); p.appendChild(r1);
    var r2 = el('p'); r2.appendChild(el('span', '', 'Xizmat körsatasizmi?', 'Оказываете услуги?')); r2.appendChild(document.createTextNode(' '));
    var qa = el('a', ''); qa.href = '/kabinet.html?h=1&til=' + (document.documentElement.getAttribute('data-til') || 'yn');   // kabinet faqat ildizda; til saqlanadi
    qa.appendChild(el('span', '', 'Xizmatlaringizni bepul taklif qiling', 'Предложите свои услуги бесплатно')); r2.appendChild(qa); p.appendChild(r2);
    K.appendChild(p);
  })();
})();

/* Xavfsizlik (2026-12-18): kabinet, boshqaruv va operator sahifalari begona sayt ichida (iframe) oçilmaydi — yaşirin bosiş (clickjacking) hujumidan himoya.
   Telegram mini-ilovasi (web.telegram.org) istisno. */
(function () { try { if (window.top === window.self) return; try { if (window.top.location.origin === location.origin && window.top.location.pathname === '/thchat.html') return; } catch (e) {} var tg = /tgWebApp/.test(location.hash + location.search) || /(^|\.)telegram\.org$/.test((location.ancestorOrigins && location.ancestorOrigins[0] || document.referrer || '').replace(/^https?:\/\/([^\/:]+).*$/, '$1'));
  if (tg) return; document.documentElement.style.display = 'none'; try { window.top.location = window.location.href; } catch (e) {} } catch (e) {} })();
/* THE HISOBCHI Operator — murojaatlar paneli (operator.html). Faqat xodimlar va sayt egasi uchun.
   Mijozlar Telegram'dagi @TheHisobchiAloqaBot ga yozadi; xabarlar shu panelga tushadi. Server: api.thehisobchi.uz /op/... */
(function () {
  'use strict';
  // panel tillari (operator-til.js): özbekça matn — kalit; lotindan boşqa tilda tarjimasi olinadi
  var TIL = 'yn'; try { TIL = localStorage.getItem('til') || 'yn'; } catch (e) {}
  var TN = { oz: 0, ru: 1, en: 2 }[TIL], LUGAT = window.TH_OP_MATN || {};
  function TT(k) { var q = TN == null ? null : LUGAT[k]; return q ? q[TN] : k; }
  function tizimTT(m) { return TN == null ? m : String(m).replace(/ (qabul qildi|navbatga qaytardi|firibgar deb belgiladi)$/, function (_, k) { return ' ' + TT(k); }).replace(/ → (.+) ga o'tkazdi$/, function (_, k) { return ' → ' + k + ' (' + TT("o'tkazdi") + ')'; }); }
  document.documentElement.lang = { oz: 'uz-Cyrl', ru: 'ru', en: 'en' }[TIL] || 'uz';
  // THE HISOBCHI Chat içida (thchat.html → «Murojaatlar»): öz menyusi yaşirin
  var ICHKI = window.top !== window.self; if (ICHKI) document.documentElement.classList.add('ichki');
  var ILOVA = document.getElementById('ilova');
  var S = { men: null, holat: null, tab: 'meniki', kanal: '', royxat: [], hozir: 0, faol: null, mur: null, xabarlar: [], oldingi: [], oxirgiId: 0, yuborish: false, eslatmaOz: false, mobilOch: false };
  var RANG = ['#3F6476', '#55753A', '#B98A2E', '#7A5A8C', '#2E6B5E', '#8C4A3A'];
  var KANAL = { tg: 'Telegram', sayt: TT('Sayt'), insta: 'Instagram' };
  var TAYYOR = [
    [TT('Salomlaşiş'), TT('Assalomu alaykum! THE HISOBCHI, sizni eşitaman. Qanday yordam bera olamiz?')],
    [TT('Ma’lumot söraş'), TT('Iltimos, korxonangiz nomi va STIR raqamini yozib yuboring.')],
    [TT('Iş vaqti'), TT('Xabaringizni istalgan vaqtda qoldirişingiz mumkin — javobni 9:00 dan 18:00 gaça beramiz.')],
    [TT('Rahmat'), TT('Murojaatingiz uçun rahmat! Yana savollar bölsa, şu yerga yozing.')]
  ];

  // ---------- yordamchilar
  function el(tag, cls, matn) { var e = document.createElement(tag); if (cls) e.className = cls; if (matn != null) e.textContent = matn; return e; }
  function svg(d, o) { var s = '<svg width="' + ((o && o.w) || 20) + '" height="' + ((o && o.w) || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; var t = document.createElement('span'); t.style.display = 'inline-flex'; t.innerHTML = s; return t; }
  var IK = {
    xabar: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    odam: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6"/><path d="M17 11a3 3 0 1 0 0-6"/><path d="M22 21c0-3-2-5-5-5"/>',
    hisob: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    sozla: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    orqa: '<path d="M15 18l-6-6 6-6"/>',
    tg: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
    sayt: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
    insta: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
    fayl: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    chiq: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>'
  };
  function belgi() { try { return localStorage.getItem('thKab') || ''; } catch (e) { return ''; } }
  function sor(yol, tana) {
    var o = { method: tana ? 'POST' : 'GET', headers: {} }; if (tana) { o.headers['content-type'] = 'application/json'; o.body = JSON.stringify(tana); }
    if (belgi()) o.headers.authorization = 'Bearer ' + belgi();
    return window.thSor(yol, o).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._kod = r.status; return j; }); });
  }
  function bildir(m, tugma, amal) { document.querySelectorAll('.bildir').forEach(function (x) { x.remove(); }); var b = el('div', 'bildir', m); b.setAttribute('role', 'status'); if (tugma) { var t = el('button', null, tugma); t.onclick = function () { b.remove(); amal(); }; b.appendChild(t); } document.body.appendChild(b); setTimeout(function () { b.remove(); }, tugma ? 9000 : 3500); }
  function bosh(ism) { var p = String(ism || '?').trim().split(/\s+/); return ((p[0] || '?')[0] + ((p[1] || '')[0] || '')).toUpperCase(); }
  function rang(id) { return RANG[Math.abs(Number(id) || 0) % RANG.length]; }
  function vaqt(t) { var d = new Date(t * 1000), b = new Date(); var hm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); if (d.toDateString() === b.toDateString()) return hm; var k = new Date(b); k.setDate(b.getDate() - 1); if (d.toDateString() === k.toDateString()) return TT('Kecha ') + hm; return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + ' ' + hm; }
  function kutish(t) { var s = Math.max(0, (S.hozir || Math.floor(Date.now() / 1000)) - t), d = Math.floor(s / 60); if (d < 1) return TT('hozirgina'); if (d < 60) return d + TT(' daq kutyapti'); var h = Math.floor(d / 60); if (h >= 24) return Math.floor(h / 24) + TT(' kun kutyapti'); return h + TT(' soat ') + (d % 60) + TT(' daq kutyapti'); }
  function manba(m) { return (KANAL[m.kanal] || m.kanal) + (m.manba_nomi && m.manba_nomi !== KANAL[m.kanal] ? ' · ' + TT(m.manba_nomi) : ''); }

  // ---------- ovoz va bildirişnoma (yangi murojaat yoki yangi xabar)
  var ovozCtx = null;
  function jiring() { try { ovozCtx = ovozCtx || new (window.AudioContext || window.webkitAudioContext)(); var o = ovozCtx.createOscillator(), g = ovozCtx.createGain(); o.type = 'sine'; o.frequency.value = 880; g.gain.setValueAtTime(0.0001, ovozCtx.currentTime); g.gain.exponentialRampToValueAtTime(0.25, ovozCtx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ovozCtx.currentTime + 0.5); o.connect(g); g.connect(ovozCtx.destination); o.start(); o.stop(ovozCtx.currentTime + 0.55); } catch (e) {} }
  function xabarBer(sarlavha, matn) {
    jiring();
    try { if (document.hidden && window.Notification && Notification.permission === 'granted') { var n = new Notification(sarlavha, { body: matn, icon: '/operator-192.png', tag: 'th-op' }); n.onclick = function () { window.focus(); n.close(); }; } } catch (e) {}
  }
  function ruxsatSora() { try { if (window.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {} }
  if (!ICHKI) document.addEventListener('click', ruxsatSora, { once: true });

  // ---------- kirish holatlari
  // kiriş oynasi matnlari 4 tilda (saytda tanlangan til)
  var KT = {
    kir: { yn: 'Mijozlar xabarlariga javob beriş uçun THE HISOBCHI hisobingizga kiring. Kirgaç, şu sahifaga özi qaytadi.', oz: 'Мижозлар хабарларига жавоб бериш учун THE HISOBCHI ҳисобингизга киринг. Киргач, шу саҳифага ўзи қайтади.', ru: 'Войдите в аккаунт THE HISOBCHI, чтобы отвечать на сообщения клиентов. После входа вы вернётесь сюда автоматически.', en: 'Sign in to your THE HISOBCHI account to answer clients. You will be returned here automatically.' },
    ruxsat: { yn: 'Bu hisobda panelga ruxsat yöq. Ruxsatni sayt egasi kabinetdagi «Jamoa» bölimida beradi.', oz: 'Бу ҳисобда панелга рухсат йўқ. Рухсатни сайт эгаси кабинетдаги «Жамоа» бўлимида беради.', ru: 'У этого аккаунта нет доступа к панели. Доступ даёт владелец сайта в кабинете, в разделе «Команда».', en: 'This account has no access to the panel. The site owner grants it in the “Team” section of the cabinet.' },
    tarmoq: { yn: 'Serverga ulanib bölmadi. Internetni tekşiring — ulaniş tiklansa, panel özi oçiladi.', oz: 'Серверга уланиб бўлмади. Интернетни текширинг — уланиш тикланса, панель ўзи очилади.', ru: 'Не удалось подключиться к серверу. Проверьте интернет — панель откроется сама, когда связь восстановится.', en: 'Could not reach the server. Check your internet — the panel will open by itself once the connection is back.' },
    t_kir: { yn: 'Kiriş', oz: 'Кириш', ru: 'Войти', en: 'Sign in' }, t_boshqa: { yn: 'Boşqa hisob bilan kiriş', oz: 'Бошқа ҳисоб билан кириш', ru: 'Войти в другой аккаунт', en: 'Use another account' }, t_qayta: { yn: 'Qayta uriniş', oz: 'Қайта уриниш', ru: 'Повторить', en: 'Try again' }, hisob: { yn: 'Hozirgi hisob: ', oz: 'Ҳозирги ҳисоб: ', ru: 'Текущий аккаунт: ', en: 'Current account: ' }
  };
  function kt(k) { var t = 'yn'; try { t = localStorage.getItem('til') || 'yn'; } catch (e) {} return KT[k][t] || KT[k].yn; }
  var holatK = '';
  function kirishOyna(k) {   // kir | ruxsat | tarmoq
    if (holatK === k && ILOVA.querySelector('.kirish')) return; holatK = k; Q = {};
    ILOVA.innerHTML = ''; var q = el('div', 'kirish'); q.appendChild(el('h1', null, 'THE HISOBCHI Operator')); q.appendChild(el('p', null, kt(k)));
    if (k === 'ruxsat') { var p = {}; try { p = JSON.parse(localStorage.getItem('thMen') || '{}') || {}; } catch (e) {} if (p.email || p.ism) q.appendChild(el('p', null, kt('hisob') + (p.email || p.ism))); }
    var a = el('a', null, kt(k === 'kir' ? 't_kir' : k === 'ruxsat' ? 't_boshqa' : 't_qayta')); a.href = k === 'tarmoq' ? '/operator.html' : '/kabinet.html?qayt=operator';
    if (k === 'ruxsat') a.addEventListener('click', function () { try { localStorage.removeItem('thKab'); localStorage.removeItem('thMen'); } catch (e) {} });
    q.appendChild(a); ILOVA.appendChild(q);
  }
  // kabinetga boşqa oynada kirilsa — panel özi oçiladi
  window.addEventListener('storage', function (e) { if (e.key === 'thKab' && e.newValue && !S.men) location.reload(); });
  function kirishKerak(matn, tugma) {
    ILOVA.innerHTML = ''; var k = el('div', 'kirish');
    k.appendChild(el('h1', null, 'THE HISOBCHI Operator'));
    k.appendChild(el('p', null, matn));
    if (tugma) { var a = el('a', null, 'Kabinetga kiriş'); a.href = 'kabinet.html'; k.appendChild(a); }
    ILOVA.appendChild(k);
  }

  // ---------- ma'lumot olish
  function holatOl() {
    return sor('/op/holat').then(function (j) {
      if (j._kod === 401) { S.men = null; kirishOyna('kir'); return false; }
      if (j._kod === 403) { S.men = null; kirishOyna('ruxsat'); return false; }
      if (!j.men) { if (S.men) return true; kirishOyna('tarmoq'); return false; }
      holatK = '';
      var eski = S.holat; S.holat = j; S.men = j.men;
      if (eski && j.navbat > eski.navbat) xabarBer(TT('Yangi murojaat'), TT('Navbatda ') + j.navbat + TT(' ta murojaat'));
      else if (eski && j.oqilmagan > eski.oqilmagan) xabarBer(TT('Yangi xabar'), TT('Mijozdan yangi xabar keldi'));
      var jami = j.navbat + j.oqilmagan; document.title = (jami ? '(' + jami + ') ' : '') + TT('Murojaatlar — THE HISOBCHI Operator');
      return true;
    }).catch(function () { if (S.men) return true; kirishOyna('tarmoq'); return false; });
  }
  function royxatOl() {
    return sor('/op/royxat?tur=' + S.tab + (S.kanal ? '&kanal=' + S.kanal : '')).then(function (j) { if (j.royxat) { S.royxat = j.royxat; S.hozir = j.hozir; } }).catch(function () {});
  }
  function murOl(toliq) {
    if (!S.faol) return Promise.resolve();
    var id = S.faol;
    return sor('/op/mur?id=' + id + '&dan=' + (toliq ? 0 : S.oxirgiId)).then(function (j) {
      if (S.faol !== id) return;
      if (j._kod === 403 || j._kod === 404) { if (j.xato === 'boshqa-xodimda') bildir(TT('Bu murojaatni boşqa xodim qabul qildi')); S.faol = null; S.mur = null; S.mobilOch = false; chiz(); return; }
      if (!j.mur) return;
      S.mur = j.mur; S.oldingi = j.oldingi || [];
      if (toliq) S.xabarlar = [];
      var yangi = j.xabarlar || [];
      if (yangi.length) { S.xabarlar = S.xabarlar.concat(yangi); S.oxirgiId = yangi[yangi.length - 1].id; }
      if (toliq || yangi.length) suhbatChiz(toliq);
      else { sarlavhaChiz(); ogohChiz(); yozuvChiz(); }
    }).catch(function () {});
  }

  // ---------- chizish
  var Q = {};
  function chiz() {
    ILOVA.innerHTML = ''; Q = {};
    var a = el('div', 'ilova' + (S.mobilOch ? ' och' : '')); Q.ilova = a;
    // chap menyu
    var m = el('nav', 'menyu'); m.setAttribute('aria-label', TT('Asosiy menyu'));
    m.appendChild(el('div', 'logo', 'TH'));
    var kq = el('a', 'mt'); kq.href = '/kabinet.html'; kq.title = TT('Kabinetga qaytiş'); kq.setAttribute('aria-label', TT('Kabinetga qaytiş')); kq.appendChild(svg(IK.orqa, { w: 22 })); m.appendChild(kq);   // kabinetga qaytiş (2026-12-12)
    var t1 = el('button', 'mt faol'); t1.setAttribute('aria-label', TT('Murojaatlar')); t1.appendChild(svg(IK.xabar, { w: 22 })); m.appendChild(t1);
    if (S.men && S.men.ega) {
      var t2 = el('button', 'mt'); t2.setAttribute('aria-label', TT('Xodimlar')); t2.title = TT('Xodimlar'); t2.appendChild(svg(IK.odam, { w: 22 })); t2.onclick = xodimlarOyna; m.appendChild(t2);
      var t3 = el('button', 'mt'); t3.setAttribute('aria-label', TT('Hisobot')); t3.title = TT('Hisobot'); t3.appendChild(svg(IK.hisob, { w: 22 })); t3.onclick = hisobotOyna; m.appendChild(t3);
      var t4 = el('button', 'mt'); t4.setAttribute('aria-label', TT('Sozlamalar')); t4.title = TT('Sozlamalar'); t4.appendChild(svg(IK.sozla, { w: 22 })); t4.onclick = sozlamaOyna; m.appendChild(t4);
    }
    var mb = el('div', 'men-belgi', bosh(S.men && S.men.ism)); mb.title = (S.men && S.men.ism) || ''; m.appendChild(mb);
    a.appendChild(m);
    // ro'yxat
    var r = el('section', 'royxat'); r.setAttribute('aria-label', TT('Murojaatlar röyxati'));
    var rb = el('div', 'rb');
    var mt = el('div', 'mobil-tepa'); var kq2 = el('a', 'kab-orqa'); kq2.href = '/kabinet.html'; kq2.setAttribute('aria-label', TT('Kabinetga qaytiş')); kq2.appendChild(svg(IK.orqa, { w: 22 })); kq2.appendChild(el('span', null, TT('Kabinet'))); mt.appendChild(kq2); mt.appendChild(el('div', 'logo', 'TH')); var mtn = el('b', null, (S.men && S.men.ism) || ''); mtn.style.flex = '1'; mt.appendChild(mtn);
    if (S.men && S.men.ega) { var ms = el('button', 'tg', TT('Boşqaruv')); ms.onclick = sozlamaOyna; mt.appendChild(ms); }
    rb.appendChild(mt);
    rb.appendChild(el('h1', null, TT('Murojaatlar')));
    var tb = el('div', 'tablar'); tb.setAttribute('role', 'tablist');
    var h = S.holat || {}, TABLAR = [['navbat', TT('Navbat'), h.navbat], ['meniki', TT('Meniki'), h.meniki], ['yopilgan', TT('Yopilgan'), null]];
    if (S.men && S.men.ega) TABLAR.splice(2, 0, ['hammasi', TT('Hammasi'), null]);
    TABLAR.forEach(function (x) {
      var b = el('button', 'tab' + (S.tab === x[0] ? ' faol' : '') + (x[0] === 'navbat' ? ' nv' : ''), x[1]); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', S.tab === x[0]);
      if (x[2]) b.appendChild(el('span', null, x[2]));
      b.onclick = function () { S.tab = x[0]; S.royxat = []; royxatOl().then(royxatChiz); chiz(); };
      tb.appendChild(b);
    });
    rb.appendChild(tb);
    var ch = el('div', 'chiplar');
    [['', TT('Hammasi')], ['tg', 'Telegram'], ['sayt', TT('Sayt')], ['insta', 'Instagram']].forEach(function (x) {
      var b = el('button', 'chip' + (S.kanal === x[0] ? ' faol' : ''), x[1]); b.setAttribute('aria-pressed', S.kanal === x[0]);
      b.onclick = function () { S.kanal = x[0]; royxatOl().then(royxatChiz); chiz(); }; ch.appendChild(b);
    });
    // firibgarlik himoyasi: alohida, körinib turadigan, lekin navbatga aralaşmaydigan bölim
    var sb = el('button', 'chip shb' + (S.tab === 'shubhali' ? ' faol' : ''), TT('Şubhali')); sb.setAttribute('aria-pressed', S.tab === 'shubhali'); Q.shs = el('span', null, h.shubhali ? String(h.shubhali) : ''); sb.appendChild(Q.shs);
    sb.onclick = function () { S.tab = S.tab === 'shubhali' ? 'navbat' : 'shubhali'; S.royxat = []; royxatOl().then(royxatChiz); chiz(); }; ch.appendChild(sb);
    rb.appendChild(ch); r.appendChild(rb);
    Q.push = el('div'); r.appendChild(Q.push); pushBanner();
    Q.qr = el('div', 'qator-r'); r.appendChild(Q.qr); a.appendChild(r);
    // suhbat
    Q.suhbat = el('main', 'suhbat'); a.appendChild(Q.suhbat);
    Q.mal = el('aside', 'malumot'); Q.mal.setAttribute('aria-label', TT('Mijoz ma’lumoti')); a.appendChild(Q.mal);
    ILOVA.appendChild(a);
    royxatChiz(); suhbatChiz(true);
  }

  function royxatChiz() {
    if (!Q.qr) return; Q.qr.innerHTML = '';
    if (!S.royxat.length) { Q.qr.appendChild(el('div', 'bosh-r', { navbat: TT('Navbat böş. Yangi murojaat kelsa, ovozli signal beriladi.'), meniki: TT('Sizda oçiq suhbat yöq. «Navbat» bölimidan murojaatni qabul qiling.'), hammasi: TT('Oçiq suhbat yöq.'), shubhali: TT('Şubhali xabar yöq. Firibgar deb belgilangan va himoya özi ajratgan xabarlar şu yerda 30 kun turadi.'), yopilgan: TT('Yopilgan suhbatlar yöq.') }[S.tab])); return; }
    S.royxat.forEach(function (m) {
      var b = el('button', 'q' + (S.faol === m.id ? ' faol' : ''));
      var av = el('div', 'av', bosh(m.ism)); av.style.background = rang(m.id); b.appendChild(av);
      var i = el('div', 'qi'), t = el('div', 'qt');
      t.appendChild(el('span', 'qn', m.ism));
      t.appendChild(el('span', 'qv' + (m.holat === 'navbat' ? ' kut' : ''), m.holat === 'navbat' ? kutish(m.ochildi) : vaqt(m.oxirgi)));
      i.appendChild(t);
      var mm = el('div', 'qm'); mm.appendChild(svg(IK[m.kanal] || IK.xabar, { w: 13 })); mm.appendChild(el('span', null, manba(m) + (S.tab === 'hammasi' && m.op ? ' · ' + m.op : '') + (m.baho ? ' · ' + '★'.repeat(m.baho) : ''))); i.appendChild(mm);
      i.appendChild(el('div', 'qx', m.oxirgi_matn || '—'));
      if ((m.shubha || []).length && m.holat !== 'shubhali') i.appendChild(el('div', 'qsh', TT('Ehtiyot böling')));
      b.appendChild(i);
      if (m.oqilmagan && m.holat !== 'navbat') b.appendChild(el('span', 'son', String(m.oqilmagan)));
      b.onclick = function () { och(m.id); };
      Q.qr.appendChild(b);
    });
  }

  function och(id) {
    S.faol = id; S.mur = null; S.xabarlar = []; S.oxirgiId = 0; S.mobilOch = true; S.eslatmaOz = false;
    if (Q.ilova) Q.ilova.classList.add('och');
    royxatChiz(); suhbatChiz(true); murOl(true);
  }

  function sarlavhaChiz() {
    if (!Q.sb || !S.mur) return;
    var m = S.mur; Q.sb.innerHTML = '';
    var o = el('button', 'orqa'); o.setAttribute('aria-label', TT('Orqaga')); o.appendChild(svg(IK.orqa, { w: 22 })); o.onclick = function () { S.mobilOch = false; S.faol = null; Q.ilova.classList.remove('och'); royxatChiz(); }; Q.sb.appendChild(o);
    var av = el('div', 'av', bosh(m.ism)); av.style.background = rang(m.id); Q.sb.appendChild(av);
    var is = el('div', 'ism'); is.appendChild(el('b', null, m.ism));
    is.appendChild(el('span', null, manba(m) + ' · ' + (m.holat === 'navbat' ? TT('navbatda') : m.holat === 'yopildi' ? TT('yopilgan') : m.holat === 'shubhali' ? TT('şubhali') : (m.op_id === S.men.id ? TT('sizga biriktirilgan') : m.op)))); Q.sb.appendChild(is);
    // qabul qilmasdan ham bosiladi; adaşilsa — «Qaytariş»
    if (m.holat === 'shubhali') { var fe = el('button', 'tg yash', TT('Firibgar emas')); fe.title = TT('Navbatga qaytariş'); fe.onclick = function () { tikla(m.id); }; Q.sb.appendChild(fe); }
    else if (m.holat === 'navbat' || (m.holat === 'jarayon' && (m.op_id === S.men.id || S.men.ega))) { var fb = el('button', 'tg xavf', TT('Firibgar')); fb.title = TT('«Şubhali» bölimiga ötkaziş va jönatuvçini bloklaş'); fb.onclick = function () { fb.disabled = true; firibgar(m.id); }; Q.sb.appendChild(fb); }
    var meniki = m.holat === 'jarayon' && (m.op_id === S.men.id || S.men.ega);
    if (meniki) {
      var ot = el('button', 'tg', TT('Boşqa xodimga ötkaziş')); ot.onclick = otkazOyna; Q.sb.appendChild(ot);
      var yp = el('button', 'tg asos', TT('Suhbatni yopiş')); yp.onclick = function () { if (!confirm(TT('Suhbat yopilsinmi? Mijozdan xizmatga baho söraladi.'))) return; amal('/op/yop', { id: m.id }, TT('Suhbat yopildi')); }; Q.sb.appendChild(yp);
    } else if (m.holat === 'navbat' && S.men.ega) {
      var y2 = el('button', 'tg', TT('Javobsiz yopiş')); y2.onclick = function () { if (confirm(TT('Bu murojaat javobsiz yopilsinmi (masalan, spam)?'))) amal('/op/yop', { id: m.id, baho: false }, TT('Yopildi')); }; Q.sb.appendChild(y2);
    }
    if (S.men.ega) {   // o'chirish — faqat ega
      var oc = el('button', 'tg xavf', TT('Öçiriş')); oc.title = TT('Suhbatni butunlay öçiriş');
      oc.onclick = function () {
        if (!confirm('«' + m.ism + TT('» bilan butun yozişma butunlay öçirilsinmi?\n\nUni qayta tiklab bölmaydi. Mijozning Telegram\'idagi xabarlar qoladi.'))) return;
        sor('/op/ochir', { id: m.id }).then(function (j) { if (j.ok) { bildir(TT('Yozişma öçirildi')); S.faol = null; S.mur = null; S.mobilOch = false; Q.ilova.classList.remove('och'); yangila(true); } else bildir(TT('Öçirib bölmadi')); });
      };
      Q.sb.appendChild(oc);
    }
  }

  function firibgar(id) {
    sor('/op/shubhali', { id: id }).then(function (j) {
      if (!j.ok) { bildir(j.xato === 'band' || j.xato === 'boshqa-xodimda' ? TT('Bu murojaatni boşqa xodim qabul qildi') : TT('Bajarib bölmadi')); yangila(true); return; }
      S.faol = null; S.mur = null; S.mobilOch = false; if (Q.ilova) Q.ilova.classList.remove('och'); yangila(true);
      bildir(TT('Bloklandi va «Şubhali»ga ötdi'), TT('Qaytariş'), function () { tikla(id); });
    }).catch(function () { bildir(TT('Internet bilan aloqa yöq')); });
  }
  function tikla(id) { sor('/op/tikla', { id: id }).then(function (j) { if (j.ok) { S.tab = 'navbat'; S.faol = null; S.mur = null; S.mobilOch = false; if (Q.ilova) Q.ilova.classList.remove('och'); yangila(true); bildir(TT('Navbatga qaytarildi')); } else bildir(TT('Bajarib bölmadi')); }).catch(function () { bildir(TT('Internet bilan aloqa yöq')); }); }
  // himoya nima topgani — xodimga tuşunarli tilda
  var BELGI = { kod: TT('kod, parol yoki karta raqamini söragan'), daromad: TT('oson daromad va’da qilgan'), investitsiya: TT('kripto, stavka yoki qimor haqida yozgan'), yutuq: TT('yutuq yoki tölov va’da qilgan'), shoshilish: TT('şoşiltirgan'), ilova: TT('dastur örnatişni söragan'), reklama: TT('reklama yoki hamkorlik taklifi'), havola: TT('notaniş havola yuborgan'), dastur: TT('dastur fayli yuborgan'), aralash: TT('harflarni aralaştirib yozgan'), takror: TT('şu matnni boşqa odam ham yuborgan'), tanish: TT('oldin firibgar deb belgilangan matn yoki havola'), sayt: TT('oldin firibgar yuborgan saytga havola') };
  function ogohChiz() {
    if (!Q.og || !S.mur) return; var m = S.mur, b = (m.shubha || []).map(function (k) { return BELGI[k]; }).filter(Boolean), k = m.id + m.holat + b.join() + m.bloklangan; if (Q.ogK === k) return; Q.ogK = k; Q.og.textContent = '';
    if (!b.length && m.holat !== 'shubhali') return;
    var d = el('div', 'ogoh'); d.setAttribute('role', 'note');
    d.appendChild(el('b', null, m.holat === 'shubhali' ? (m.bloklangan ? TT('Jönatuvçi bloklangan') : TT('Himoya özi ajratgan')) : TT('Ehtiyot böling')));
    if (b.length) d.appendChild(el('div', null, TT('Sababi: ') + b.join(', ') + '.'));
    d.appendChild(el('div', null, m.holat === 'shubhali' ? TT('Havola va fayllar oçilmaydi. 30 kundan keyin yozişma özi öçadi.') : TT('Havola va faylni oçmang, kod va karta raqamini yubormang.')));
    Q.og.appendChild(d);
  }
  // havolalar: taniş saytlar darhol, qolganlari manzili körsatilib söraladi; şubhali suhbatda bosilmaydi
  var TANISH = /(^|\.)(thehisobchi\.uz|gov\.uz|soliq\.uz|lex\.uz|stat\.uz|cbu\.uz|mehnat\.uz|didox\.uz|e-imzo\.uz|birdarcha\.uz)$/;
  function matnQoy(p, m) {
    if (S.mur && S.mur.holat === 'shubhali') { p.appendChild(document.createTextNode(m)); return; }
    var re = /https?:\/\/[^\s<>"']+/g, i = 0, g;
    while ((g = re.exec(m))) { var u = g[0].replace(/[.,;:!?)\]]+$/, ''); p.appendChild(document.createTextNode(m.slice(i, g.index))); p.appendChild(havolaEl(u)); i = g.index + u.length; re.lastIndex = i; }
    p.appendChild(document.createTextNode(m.slice(i)));
  }
  function havolaEl(u) {
    var a = el('a', 'hv', u), h = ''; try { h = new URL(u).hostname; } catch (e) { return document.createTextNode(u); }
    a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer nofollow'; if (TANISH.test(h)) return a;
    a.onclick = function (e) {
      e.preventDefault(); var d = el('div'), f; d.appendChild(el('p', null, TT('Bu havola boşqa saytga olib boradi:'))); d.appendChild(el('div', 'manzil', h));
      d.appendChild(el('p', null, TT('U yerda parol, SMS kod yoki karta raqamini kiritmang va heç narsa örnatmang.')));
      var tq = el('div', 'tq'), y = el('button', 'tg yash', TT('Oçmaslik')), b = el('button', 'tg xavf', TT('Baribir oçiş')); y.onclick = function () { f.remove(); }; tq.appendChild(y); tq.appendChild(b); b.onclick = function () { f.remove(); window.open(u, '_blank', 'noopener,noreferrer'); }; d.appendChild(tq);
      f = oyna(TT('Notaniş havola'), d); f.querySelector('.oyna > .tg').remove(); y.focus();
    };
    a.onauxclick = function (e) { e.preventDefault(); }; return a;
  }

  function suhbatChiz(toliq) {
    if (!Q.suhbat) return;
    if (!S.faol) { Q.suhbat.innerHTML = ''; var b = el('div', 'bosh-s'); b.appendChild(svg(IK.xabar, { w: 40 })); b.appendChild(el('div', null, TT('Suhbatni tanlang'))); Q.suhbat.appendChild(b); Q.mal.innerHTML = ''; return; }
    if (toliq || !Q.xl) {
      Q.suhbat.innerHTML = '';
      Q.sb = el('header', 'sb'); Q.suhbat.appendChild(Q.sb);
      Q.og = el('div'); Q.ogK = null; Q.suhbat.appendChild(Q.og);
      Q.xl = el('div', 'xabarlar'); Q.xl.setAttribute('aria-live', 'polite'); Q.suhbat.appendChild(Q.xl);
      Q.yz = el('div', 'yozuv'); Q.suhbat.appendChild(Q.yz);
      if (!S.mur) { Q.xl.appendChild(el('div', 'tz', TT('Yuklanmoqda…'))); return; }
      Q.qoyilgan = 0; Q.yzKalit = null; Q.malKalit = null; S.eslatmaOz = false;
    }
    sarlavhaChiz(); ogohChiz();
    var past = Q.xl.scrollHeight - Q.xl.scrollTop - Q.xl.clientHeight < 80;
    if (Q.qoyilgan === 0) Q.xl.innerHTML = '';
    S.xabarlar.slice(Q.qoyilgan).forEach(function (x) { Q.xl.appendChild(xabarEl(x)); });
    Q.qoyilgan = S.xabarlar.length;
    if (past || toliq) Q.xl.scrollTop = Q.xl.scrollHeight;
    yozuvChiz(); malumotChiz();
  }

  function xabarEl(x) {
    if (x.kim === 'tizim') return el('div', 'tz', vaqt(x.vaqt) + ' · ' + tizimTT(x.matn));
    var d = el('div', 'x' + (x.kim === 'op' ? ' op' : ''));
    if (x.fayl) d.appendChild(faylEl(x));
    if (x.matn) matnQoy(d, x.matn);
    d.appendChild(el('div', 'xv', vaqt(x.vaqt) + (x.kim === 'op' && x.op ? ' · ' + x.op : '')));
    return d;
  }
  var blobKesh = {};
  function faylOl(id) { if (blobKesh[id]) return Promise.resolve(blobKesh[id]); return window.thSor('/op/fayl?id=' + id, { headers: { authorization: 'Bearer ' + belgi() } }).then(function (r) { if (!r.ok) throw new Error('fayl'); return r.blob(); }).then(function (b) { return (blobKesh[id] = URL.createObjectURL(b)); }); }
  function faylEl(x) {
    var f = x.fayl, w = el('div');
    if (f.xavfli || (S.mur && S.mur.holat === 'shubhali')) {   // server ham bermaydi
      var xf = el('div', 'xfl'); xf.appendChild(svg(IK.fayl, { w: 16 })); xf.appendChild(el('span', null, f.nom || ({ rasm: TT('Rasm'), video: TT('Video'), ovoz: TT('Ovozli xabar'), audio: TT('Ovozli xabar') }[f.tur] || TT('Hujjat')))); w.appendChild(xf);
      w.appendChild(el('small', 'xfs', f.xavfli ? TT('Bu dastur fayli. U qurilmangizga zarar yetkazişi mumkin, şuning uçun oçilmaydi.') : TT('Fayl himoya uçun yopiq.'))); return w;
    }
    if (f.tur === 'rasm' || f.tur === 'stiker') { var im = el('img'); im.alt = TT('Mijoz yuborgan rasm'); faylOl(x.id).then(function (u) { im.src = u; im.onclick = function () { window.open(u, '_blank'); }; }).catch(function () { im.replaceWith(el('span', null, TT('🖼 Rasm (yuklab bölmadi)'))); }); w.appendChild(im); }
    else if (f.tur === 'ovoz' || f.tur === 'audio') { var au = el('audio'); au.controls = true; au.preload = 'none'; faylOl(x.id).then(function (u) { au.src = u; }).catch(function () {}); w.appendChild(au); }
    else { var a = el('a', 'fl'); a.href = '#'; a.appendChild(svg(IK.fayl, { w: 16 })); a.appendChild(el('span', null, f.nom || (f.tur === 'video' ? TT('Video') : TT('Hujjat')))); a.onclick = function (e) { e.preventDefault(); faylOl(x.id).then(function (u) { var l = document.createElement('a'); l.href = u; l.download = f.nom || 'fayl'; document.body.appendChild(l); l.click(); l.remove(); }).catch(function () { bildir(TT('Faylni olib bölmadi')); }); }; w.appendChild(a); }
    return w;
  }

  function yozuvChiz() {
    if (!Q.yz || !S.mur) return;
    var m = S.mur, kalit = m.id + ':' + m.holat + ':' + m.op_id; if (Q.yzKalit === kalit) return; Q.yzKalit = kalit;
    Q.yz.innerHTML = '';
    if (m.holat === 'navbat') {
      var bq = el('div', 'qabul-band'); bq.appendChild(el('span', null, TT('Bu murojaat navbatda. Javob beriş uçun qabul qiling.')));
      var qb = el('button', 'tg yash', TT('Qabul qilaman')); qb.onclick = function () { qb.disabled = true; sor('/op/qabul', { id: m.id }).then(function (j) { if (j.ok) { S.tab = 'meniki'; bildir(TT('Murojaat sizga biriktirildi')); yangila(true); } else { bildir(j.xato === 'band' ? TT('Bu murojaatni ') + (j.op || TT('boşqa xodim')) + TT(' qabul qildi') : TT('Qabul qilib bölmadi')); qb.disabled = false; yangila(); } }); };
      bq.appendChild(qb); Q.yz.appendChild(bq); return;
    }
    if (m.holat === 'shubhali') { Q.yz.appendChild(el('div', 'qabul-band', TT('Bu odamga javob yozilmaydi. Adaşilgan bölsa, «Firibgar emas» tugmasini bosing.'))); return; }
    if (m.holat === 'yopildi') { Q.yz.appendChild(el('div', 'qabul-band', TT('Suhbat yopilgan') + (m.baho ? TT(' · mijoz bahosi: ') + '★'.repeat(m.baho) : '') + TT('. Mijoz yana yozsa, yangi murojaat oçiladi.'))); return; }
    if (m.op_id !== S.men.id && !S.men.ega) { Q.yz.appendChild(el('div', 'qabul-band', TT('Bu suhbat ') + m.op + TT(' da.'))); return; }
    var ty = el('div', 'tayyor');
    TAYYOR.forEach(function (x) { var b = el('button', null, x[0]); b.title = x[1]; b.onclick = function () { Q.ta.value = (Q.ta.value ? Q.ta.value + '\n' : '') + x[1]; Q.ta.focus(); osir(); }; ty.appendChild(b); });
    Q.yz.appendChild(ty);
    var yq = el('div', 'yq'), lb = el('label', 'yashir', TT('Javob')); lb.htmlFor = 'javob';
    Q.ta = el('textarea'); Q.ta.id = 'javob'; Q.ta.rows = 1; Q.ta.placeholder = TT('Javob yozing…');
    function osir() { Q.ta.style.height = 'auto'; Q.ta.style.height = Math.min(180, Q.ta.scrollHeight) + 'px'; }
    Q.ta.addEventListener('input', osir);
    Q.ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && window.matchMedia('(min-width: 761px)').matches) { e.preventDefault(); yubor(); } });
    var yb = el('button', 'tg yash', TT('Yuboriş')); yb.onclick = yubor; Q.yb = yb;
    yq.appendChild(lb); yq.appendChild(Q.ta); yq.appendChild(yb); Q.yz.appendChild(yq);
    try { var q = sessionStorage.getItem('thQoralama:' + m.id); if (q) { Q.ta.value = q; osir(); } } catch (e) {}
    Q.ta.addEventListener('input', function () { try { sessionStorage.setItem('thQoralama:' + m.id, Q.ta.value); } catch (e) {} });
  }
  function yubor() {
    var matn = (Q.ta.value || '').trim(); if (!matn || S.yuborish || !S.mur) return;
    S.yuborish = true; Q.yb.disabled = true; var id = S.mur.id;
    sor('/op/yoz', { id: id, matn: matn }).then(function (j) {
      S.yuborish = false; if (Q.yb) Q.yb.disabled = false;
      if (j.ok) { if (S.mur && S.mur.id === id) { Q.ta.value = ''; Q.ta.style.height = 'auto'; } try { sessionStorage.removeItem('thQoralama:' + id); } catch (e) {} murOl(false); royxatOl().then(royxatChiz); }
      else bildir(j.xato === 'yuborilmadi' ? TT('Mijozga yetkazilmadi: ') + (j.sabab || TT('Telegram xatosi')) : j.xato === 'boshqa-xodimda' ? TT('Suhbat boşqa xodimga ötgan') : TT('Yuborib bölmadi'));
    }).catch(function () { S.yuborish = false; if (Q.yb) Q.yb.disabled = false; bildir(TT('Internet bilan aloqa yöq')); });
  }

  function malumotChiz() {
    if (!Q.mal || !S.mur) return;
    var m = S.mur, kalit = m.id + ':' + S.oldingi.length + ':' + m.holat; if (Q.malKalit === kalit && S.eslatmaOz) return; Q.malKalit = kalit;
    if (Q.mal.contains(document.activeElement)) return;
    Q.mal.innerHTML = '';
    Q.mal.appendChild(el('h2', null, TT('Mijoz')));
    function q(nom, qiymat, yorliq) { var d = el('div', 'mq'); d.appendChild(el('small', null, nom)); var v = el(yorliq ? 'span' : 'div', yorliq ? 'yorliq' : null, qiymat); d.appendChild(v); Q.mal.appendChild(d); }
    q(TT('Manba'), (KANAL[m.kanal] || m.kanal) + (m.user ? ' · ' + m.user : ''));
    q(TT('Qayerdan keldi'), TT(m.manba_nomi) || TT('Noma’lum'), !!m.manba_nomi);
    q(TT('Murojaat oçildi'), vaqt(m.ochildi));
    if (m.qabul) q(TT('Qabul qilindi'), vaqt(m.qabul) + ' · ' + Math.max(0, Math.round((m.qabul - m.ochildi) / 60)) + TT(' daq kutdi'));
    Q.mal.appendChild(el('div', 'chiz'));
    var od = el('div'); od.appendChild(el('h3', null, TT('Oldingi murojaatlar')));
    if (!S.oldingi.length) od.appendChild(el('div', 'old', TT('Yöq — yangi mijoz')));
    S.oldingi.forEach(function (o) { od.appendChild(el('div', 'old', vaqt(o.ochildi) + ' · ' + (o.oxirgi_matn || '') + (o.baho ? ' · ' + '★'.repeat(o.baho) : ''))); });
    Q.mal.appendChild(od);
    Q.mal.appendChild(el('div', 'chiz'));
    var es = el('div'); es.appendChild(el('h3', null, TT('Xodim eslatmasi')));
    var ta = el('textarea'); ta.placeholder = TT('Faqat xodimlar köradi. Mijozga körinmaydi.'); ta.value = m.eslatma || ''; ta.setAttribute('aria-label', TT('Xodim eslatmasi'));
    ta.addEventListener('change', function () { sor('/op/eslatma', { id: m.id, matn: ta.value }).then(function (j) { if (j.ok) { m.eslatma = ta.value; bildir(TT('Eslatma saqlandi')); } }); });
    es.appendChild(ta); Q.mal.appendChild(es); S.eslatmaOz = true;
  }

  function amal(yol, tana, ok) { return sor(yol, tana).then(function (j) { if (j.ok) { bildir(ok); yangila(true); } else bildir(TT('Bajarib bölmadi')); return j; }); }

  // ---------- oynalar
  function oyna(sarlavha, ich) {
    var f = el('div', 'oyna-fon'), o = el('div', 'oyna'); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', sarlavha);
    o.appendChild(el('h2', null, sarlavha)); o.appendChild(ich);
    var y = el('button', 'tg', TT('Yopiş')); y.style.marginTop = '16px'; y.onclick = function () { f.remove(); }; o.appendChild(y);
    f.onclick = function (e) { if (e.target === f) f.remove(); }; f.appendChild(o); document.body.appendChild(f);
    document.addEventListener('keydown', function es(e) { if (e.key === 'Escape') { f.remove(); document.removeEventListener('keydown', es); } });
    return f;
  }
  function otkazOyna() {
    var m = S.mur, d = el('div'), f;
    (S.holat.xodimlar || []).filter(function (x) { return x.id !== m.op_id; }).forEach(function (x) {
      var r = el('div', 'oq'); r.appendChild(el('span', null, (x.onlayn ? '🟢 ' : '⚪ ') + x.ism)); r.firstChild.style.flex = '1';
      var b = el('button', 'tg', TT('Ötkaziş')); b.onclick = function () { amal('/op/otkaz', { id: m.id, kimga: x.id }, x.ism + TT(' ga ötkazildi')).then(function () { f.remove(); S.faol = null; S.mobilOch = false; chiz(); }); };
      r.appendChild(b); d.appendChild(r);
    });
    var r0 = el('div', 'oq'); r0.appendChild(el('span', null, TT('Umumiy navbatga qaytariş'))); r0.firstChild.style.flex = '1';
    var b0 = el('button', 'tg', TT('Qaytariş')); b0.onclick = function () { amal('/op/otkaz', { id: m.id, kimga: 0 }, TT('Navbatga qaytarildi')).then(function () { f.remove(); S.faol = null; S.mobilOch = false; chiz(); }); };
    r0.appendChild(b0); d.appendChild(r0);
    f = oyna(TT('Suhbatni ötkaziş'), d);
  }
  function xodimlarOyna() {
    var d = el('div'); d.appendChild(el('p', null, TT('Xodim qiliş uçun u avval saytdagi kabinetga Telegram yoki Google orqali bir marta kirgan bölişi kerak. Söng uni şu röyxatdan belgilang.')));
    var izla = el('input'); izla.type = 'text'; izla.placeholder = TT('Ism, @username yoki email böyiça qidiriş'); izla.style.cssText = 'width:100%;height:40px;border:1px solid #D6D2C4;border-radius:8px;padding:0 12px;margin-bottom:8px'; d.appendChild(izla);
    var ro = el('div'); d.appendChild(ro);
    var hamma = [];
    function chizR() {
      ro.innerHTML = ''; var s = izla.value.trim().toLowerCase();
      hamma.filter(function (x) { return !s || (x.ism + ' ' + x.tg_user + ' ' + x.email).toLowerCase().indexOf(s) >= 0; }).slice(0, 60).forEach(function (x) {
        var r = el('div', 'oq'); var nm = el('input'); nm.type = 'text'; nm.value = x.ism; nm.setAttribute('aria-label', TT('Xodimning panelda körinadigan ismi')); r.appendChild(nm);
        r.appendChild(el('small', null, x.tg_user ? '@' + x.tg_user : x.email));
        if (x.ega) r.appendChild(el('small', null, TT('sayt egasi')));
        else { var b = el('button', 'tg' + (x.operator ? '' : ' yash'), x.operator ? TT('Olib taşlaş') : TT('Xodim qiliş')); b.onclick = function () { sor('/op/xodim', { id: x.id, operator: !x.operator, ism: nm.value }).then(function (j) { if (j.ok) { x.operator = !x.operator; x.ism = nm.value; bildir(x.operator ? TT('Xodim qöşildi') : TT('Xodim olib taşlandi')); chizR(); holatOl(); } }); }; r.appendChild(b); }
        if (x.operator && !x.ega) nm.addEventListener('change', function () { sor('/op/xodim', { id: x.id, operator: true, ism: nm.value }).then(function (j) { if (j.ok) bildir(TT('Ism saqlandi')); }); });
        ro.appendChild(r);
      });
    }
    izla.addEventListener('input', chizR);
    sor('/op/nomzodlar').then(function (j) { hamma = j.royxat || []; chizR(); });
    oyna(TT('Xodimlar'), d);
  }
  function hisobotOyna() {
    var d = el('div', null, TT('Yuklanmoqda…'));
    sor('/op/hisobot').then(function (j) {
      d.textContent = ''; d.appendChild(el('h3', null, TT('Xodimlar (oxirgi 30 kun)')));
      if (!(j.xodimlar || []).length) d.appendChild(el('p', null, TT('Hali ma’lumot yöq.')));
      (j.xodimlar || []).forEach(function (x) { d.appendChild(el('div', 'oq', x.ism + ' — ' + x.soni + TT(' ta murojaat') + (x.kutish_daq != null ? TT(', örtaça kutiş ') + x.kutish_daq + TT(TT(' daq')) : '') + (x.baho ? TT(', baho ') + x.baho : ''))); });
      d.appendChild(el('h3', null, TT('Qayerdan kelişdi'))); d.lastChild.style.marginTop = '16px';
      (j.manbalar || []).forEach(function (x) { d.appendChild(el('div', 'oq', (KANAL[x.manba] || x.manba) + ' — ' + x.soni + TT(' ta'))); });
    });
    oyna(TT('Hisobot'), d);
  }
  function sozlamaOyna() {
    var d = el('div');
    d.appendChild(el('p', null, TT('Murojaatlar qayerga kelsin? Hozirça har bir xabar sizning Telegramingizga ham keladi. Xodimlar panelda işlay boşlagach, «Faqat panel» ni tanlang.')));
    var b1 = el('button', 'tg', TT('Telegram + panel')), b2 = el('button', 'tg yash', TT('Faqat panel')); b1.style.marginRight = '8px';
    b1.onclick = function () { sor('/admin/aloqa-rejim', { rejim: 'telegram' }).then(function (j) { if (j.ok) bildir(TT('Xabarlar Telegramingizga ham keladi')); }); };
    b2.onclick = function () { if (confirm(TT('Endi mijoz xabarlari Telegramingizga kelmaydi, faqat şu panelga tuşadi. Davom etilsinmi?'))) sor('/admin/aloqa-rejim', { rejim: 'panel' }).then(function (j) { if (j.ok) bildir(TT('Endi xabarlar faqat panelga tuşadi')); }); };
    d.appendChild(b1); d.appendChild(b2);
    var b3 = el('button', 'tg', TT('Sinov bildirişnomasi')); b3.style.marginLeft = '8px'; b3.onclick = function () { sor('/op/push/sinov', {}).then(function (j) { bildir(j.ok ? TT('Yuborildi — telefoningizni tekşiring') : TT('Bu qurilmada bildirişnoma yoqilmagan')); }); }; d.appendChild(b3);
    d.appendChild(el('h3', null, TT('E’lonlar uçun havolalar'))); d.lastChild.style.marginTop = '18px';
    d.appendChild(el('p', null, TT('Har e’longa öz havolasini qöying — panelda mijoz qayerdan kelgani körinadi.')));
    [['olx', 'OLX'], ['hhuz', 'hh.uz'], ['insta', 'Instagram'], ['sayt', TT('Sayt')], ['kanal', TT('Telegram kanal')], ['uybor', 'Uybor']].forEach(function (x) {
      var r = el('div', 'oq'), u = 'https://t.me/TheHisobchiAloqaBot?start=' + x[0]; r.appendChild(el('span', null, x[1])); r.firstChild.style.width = '110px';
      var i = el('input'); i.type = 'text'; i.readOnly = true; i.value = u; i.setAttribute('aria-label', x[1] + TT(' havolasi')); r.appendChild(i);
      var k = el('button', 'tg', TT('Nusxa')); k.onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { bildir(TT('Nusxa olindi')); }, function () { i.select(); }); }; r.appendChild(k); d.appendChild(r);
    });
    if (ICHKI || window.matchMedia('(max-width: 760px)').matches) { var x1 = el('button', 'tg', TT('Xodimlar')), x2 = el('button', 'tg', TT('Hisobot')); x1.style.margin = '16px 8px 0 0'; x2.style.marginTop = '16px'; x1.onclick = xodimlarOyna; x2.onclick = hisobotOyna; d.appendChild(x1); d.appendChild(x2); }
    oyna(TT('Sozlamalar'), d);
  }

  // ---------- bildirişnomalar (Web Push): ilova yopiq bölsa ham telefon/kompyuterga xabar
  var SW = null, PUSH = 'nomalum';
  function ub64(t) { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; var b = atob(t), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  var IOS = /iphone|ipad|ipod/i.test(navigator.userAgent), ORNATILGAN = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function pushHolat() {
    if (!('serviceWorker' in navigator)) return Promise.resolve('yoq');
    if (!('PushManager' in window)) return Promise.resolve(IOS && !ORNATILGAN ? 'ios' : 'yoq');
    return navigator.serviceWorker.register('/operator-sw.js', { scope: '/operator' }).then(function (r) { SW = r; return r.pushManager.getSubscription(); }).then(function (o) {
      if (o && Notification.permission === 'granted') { sor('/op/push/obuna', o.toJSON()); return 'bor'; }
      return Notification.permission === 'denied' ? 'taqiq' : 'kerak';
    }).catch(function () { return 'yoq'; });
  }
  function pushYoq() {
    return Notification.requestPermission().then(function (p) {
      if (p !== 'granted') { PUSH = 'taqiq'; pushBanner(); throw new Error('ruxsat'); }
      return sor('/op/push/kalit');
    }).then(function (j) {
      return SW.pushManager.getSubscription().then(function (o) { return o || SW.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: ub64(j.kalit) }); });
    }).then(function (o) { return sor('/op/push/obuna', o.toJSON()); }).then(function (j) {
      if (j.ok) { PUSH = 'bor'; pushBanner(); bildir(TT('Bildirişnomalar yoqildi')); sor('/op/push/sinov', {}); }
    }).catch(function (e) { if (String(e && e.message) !== 'ruxsat') bildir(TT('Yoqib bölmadi. Qayta urinib köring.')); });
  }
  function pushBanner() {
    if (!Q.push || ICHKI) return;   // THE HISOBCHI Chat içida bitta umumiy taklif bor — ikki marta söralmaydi
    Q.push.innerHTML = '';
    var M = {
      kerak: [TT('Ilova yopiq bölsa ham yangi murojaatlar haqida telefon va kompyuterga xabar kelişi uçun bildirişnomalarni yoqing.'), TT('Yoqiş')],
      ios: [TT('iPhone’da xabar oliş uçun: pastdagi «Поделиться» (⬆) → «На экран «Домой»», söng ilovani şu belgidan oçing.'), null],
      taqiq: [TT('Bildirişnomalar brauzer sozlamasida taqiqlangan. Manzil satridagi qulf belgisini bosib, «Уведомления» ni «Разрешить» qiling.'), null]
    }[PUSH];
    if (!M) return;
    var b = el('div', 'qabul-band'); b.style.margin = '0 12px 8px'; b.style.fontSize = '13px'; b.appendChild(el('span', null, M[0]));
    if (M[1]) { var t = el('button', 'tg yash', M[1]); t.style.height = '36px'; t.onclick = pushYoq; b.appendChild(t); }
    Q.push.appendChild(b);
  }
  if (!ICHKI) pushHolat().then(function (h) { PUSH = h; pushBanner(); });
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', function (e) { var m = /#m(\d+)/.exec((e.data && e.data.och) || ''); if (m) murniOch(Number(m[1])); });
  function murniOch(id) { if (!S.men) { S.kutilgan = id; return; } och(id); }
  window.addEventListener('hashchange', function () { var m = /^#m(\d+)$/.exec(location.hash); if (m) murniOch(Number(m[1])); });

  // ---------- yangilab turiş: ro'yxat har 5 soniyada, ochiq suhbat har 3 soniyada
  var band = false;
  function yangila(toliq) {
    if (band && !toliq) return; band = true;
    holatOl().then(function (ok) {
      if (!ok) { band = false; return; }
      if (!Q.ilova) chiz();
      return royxatOl().then(function () {
        band = false;
        // tablar sonini yangilaş
        var tb = Q.ilova && Q.ilova.querySelectorAll('.tab span');
        if (toliq) chiz(); else royxatChiz();
        if (toliq && S.faol) { S.xabarlar = []; S.oxirgiId = 0; Q.xl = null; murOl(true); }
        var hm = /^#m(\d+)$/.exec(location.hash); if (toliq && !S.faol && (S.kutilgan || hm)) { var kid = S.kutilgan || Number(hm[1]); S.kutilgan = null; history.replaceState(null, '', location.pathname); och(kid); }
        if (Q.shs) Q.shs.textContent = S.holat.shubhali || '';
        if (!toliq && tb) { var h = S.holat; Q.ilova.querySelectorAll('.tab').forEach(function (b) { var s = b.querySelector('span'); if (!s) return; if (b.classList.contains('nv')) s.textContent = h.navbat || ''; else if (b.textContent.indexOf(TT('Meniki')) === 0) s.textContent = h.meniki || ''; }); }
      });
    }).catch(function () { band = false; });
  }
  if (!window.thSor) { kirishKerak(TT('Sahifa töliq yuklanmadi. Qayta oching.'), false); return; }
  if (!belgi()) { kirishOyna('kir'); return; }
  ILOVA.textContent = '';
  yangila(true);
  setInterval(function () { if (!document.hidden || (window.Notification && Notification.permission === 'granted')) yangila(false); }, 5000);
  setInterval(function () { if (S.faol && !document.hidden) murOl(false); }, 3000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { yangila(false); if (S.faol) murOl(false); } });
})();

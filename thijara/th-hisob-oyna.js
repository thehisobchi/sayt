/* THE HISOBCHI — hisob oynasi (2026-12-20). BITTA MANBA: /home/claude/umumiy/th-hisob-oyna.js
   Sayt, THIjara, THTax va keyingi har bir TH dasturi shu faylning nusxasini ishlatadi — oyna hamma joyda bir xil.
   Google kabi: oynada faqat hisob — rasm, poçta, ism, şu dasturdagi tarif holati, «Kiriş», «Çiqiş».
   Dasturlar ro'yxati, sozlamalar va sinxronlaş bu yerda emas: ular kabinetda va dasturning «Sozlamalar»ida.
   Yozuvlar yangi alifboda, data-uz / data-ru bilan — sayt ularni tanlangan yozuvga özi ögiradi. */
(function () {
  'use strict';
  if (window.THHisobOyna) return;
  var RANG = ['#696A30', '#2E6B5A', '#8A5A2E', '#3F6476', '#7A4E6B', '#4E6B2E'];
  var GAL = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#1D9BF0" d="M12 1.5l2.6 1.9 3.2-.2 1 3 2.7 1.8-1 3.1 1 3.1-2.7 1.8-1 3-3.2-.2L12 22.5l-2.6-1.9-3.2.2-1-3-2.7-1.8 1-3.1-1-3.1 2.7-1.8 1-3 3.2.2z"/><path d="M8 12.2l2.6 2.6L16.2 9" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CSS = '' +
    '.tho{position:absolute;right:-4px;top:calc(100% + 10px);z-index:1000;width:min(340px,calc(100vw - 24px));box-sizing:border-box;background:var(--tho-bg,#F7F6EE);color:var(--tho-m,#23241A);border-radius:26px;box-shadow:0 14px 40px rgba(31,32,12,.28),0 0 0 1px rgba(47,48,22,.06);padding:18px 16px 12px;display:flex;flex-direction:column;align-items:center;text-align:center;font:inherit;font-size:15px;line-height:1.4;cursor:default}' +
    '.tho *{box-sizing:border-box}' +
    '.tho-e{font-size:14px;color:var(--tho-x,#5C5E48);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tho-n{margin-top:2px;font-size:13px;font-weight:600;color:var(--tho-a,#696A30);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.tho-r{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;color:#fff;font-weight:600;overflow:hidden;flex:none;line-height:1}' +
    '.tho-r img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.tho .tho-r.kat{margin-top:16px;box-shadow:0 0 0 3px var(--tho-bg,#F7F6EE),0 0 0 4px var(--tho-ch,#D6D9B3)}' +
    '.tho-s{font-size:21px;font-weight:600;margin:10px 0 2px;max-width:100%;overflow-wrap:anywhere}' +
    '.tho-sg{display:flex;align-items:center;justify-content:center;gap:6px}.tho-sg svg{flex:none}' +
    '.tho-v{display:flex;align-items:center;justify-content:center;gap:6px;font-size:13px;color:var(--tho-x,#5C5E48);margin-top:4px}' +
    '.tho-vip{background:#B8923A;color:#fff;font-weight:700;font-size:11px;letter-spacing:.06em;border-radius:999px;padding:2px 8px}' +
    '.tho-d{width:100%;margin-top:14px;background:var(--tho-k,#fff);border-radius:18px;padding:12px 14px;text-align:left;display:flex;gap:12px;align-items:flex-start}' +
    '.tho-di{width:36px;height:36px;border-radius:10px;flex:none;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:15px}' +
    '.tho-dm{flex:1;min-width:0}' +
    '.tho-dn{font-weight:600;font-size:15px}' +
    '.tho-dh{font-size:13px;color:var(--tho-x,#5C5E48);margin-top:1px}' +
    '.tho-dh.ogoh{color:#9A5B00}.tho-dh.tola{color:#B3261E}' +
    '.tho-bar{height:5px;border-radius:9px;background:var(--tho-ch,#E4E6CC);margin-top:7px;overflow:hidden}' +
    '.tho-bar i{display:block;height:100%;border-radius:9px;background:var(--tho-a,#696A30)}' +
    '.tho-bar.ogoh i{background:#D08A00}.tho-bar.tola i{background:#B3261E}' +
    '.tho-b{width:100%;margin-top:14px;display:flex;flex-direction:column;gap:8px}' +
    '.tho-b button{font:inherit;font-size:15px;font-weight:600;border-radius:999px;padding:11px 16px;cursor:pointer;width:100%}' +
    '.tho-k{background:var(--tho-a,#696A30);color:#fff;border:0}' +
    '.tho-k:hover{filter:brightness(1.08)}' +
    '.tho-c{background:transparent;color:inherit;border:1px solid var(--tho-ch,#D6D9B3)}' +
    '.tho-c:hover{background:rgba(0,0,0,.04)}' +
    '.tho-b button:focus-visible,.tho-f a:focus-visible{outline:2px solid var(--tho-a,#696A30);outline-offset:2px}' +
    '.tho-f{margin-top:10px;font-size:12px;color:var(--tho-x,#5C5E48);display:flex;gap:6px;justify-content:center}' +
    '.tho-f a{color:inherit;text-decoration:none}.tho-f a:hover{text-decoration:underline}' +
    '.tho.tun{--tho-bg:#2A2C1F;--tho-m:#EDEEDF;--tho-x:#B9BBA3;--tho-k:#35372A;--tho-ch:#4A4C3A}' +
    '.tho.tun .tho-c:hover{background:rgba(255,255,255,.06)}.tho.tun .tho-n{color:#D3D59A}' +
    '.tho.tun .tho-dh.ogoh{color:#F0B44C}.tho.tun .tho-dh.tola{color:#FF8A80}';
  function uslub() { if (document.getElementById('tho-css')) return; var s = document.createElement('style'); s.id = 'tho-css'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }
  // Inglizça (2026-12-21): til 'en' bölsa ruscha matn şu lug'at bilan inglizçaga
  var EN = { 'WEFB ID': 'WEFB ID', 'Без ограничений — VIP': 'Unlimited — VIP', 'Бесплатно': 'Free', 'Бесплатный тариф': 'Free plan', 'Все возможности включены': 'All features on', 'Выйти': 'Sign out', 'Здравствуйте!': 'Hello!', 'Здравствуйте, ': 'Hello, ', 'Конфиденциальность': 'Privacy', 'Места': 'Slots', 'Организации': 'Companies', 'Объекты': 'Properties', 'Оферта': 'Offer', 'Подписка до ': 'Subscription until ', 'Личный кабинет': 'My account', ' — заняты': ' — full' };
  function en(r) { if (r == null) return r; r = String(r); if (EN[r] != null) return EN[r]; for (var k in EN) if (k.length > 3 && r.indexOf(k) >= 0) r = r.split(k).join(EN[k]); return window.thEn ? window.thEn(r) : r; }
  function el(t, c, uz, ru, til) {
    var e = document.createElement(t); if (c) e.className = c;
    if (uz != null) { e.textContent = til === 'en' && ru != null ? en(ru) : til === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); e.setAttribute('data-en', en(ru)); } }
    return e;
  }
  function avatar(p, o) {   // profil rasmi; yuklanmasa — ism bosh harfi rangli doirada (hamma joyda bir xil rang)
    uslub(); p = p || {}; var s = p.email || p.ism || '', n = 0; for (var i = 0; i < s.length; i++) n += s.charCodeAt(i);
    var d = document.createElement('span'); d.className = 'tho-r'; d.style.width = d.style.height = o + 'px'; d.style.fontSize = Math.round(o * .44) + 'px'; d.style.background = RANG[n % RANG.length];
    d.setAttribute('data-asl', ''); d.textContent = String(p.harf || (p.ism || p.email || 'T').replace(/^@/, '')[0] || 'T').toUpperCase();
    if (p.rasm) { var im = new Image(); im.alt = ''; im.referrerPolicy = 'no-referrer'; im.onload = function () { d.textContent = ''; d.style.background = 'transparent'; d.appendChild(im); }; im.src = String(p.rasm).replace(/=s\d+-c$/, '=s' + (o * 2) + '-c'); }
    return d;
  }
  function tunmi() {
    var h = document.documentElement; if (h.getAttribute('data-tema') === 'tun' || h.classList.contains('dark') || h.getAttribute('data-theme') === 'dark') return true;
    try { var c = getComputedStyle(document.body).backgroundColor.match(/\d+/g); if (c && c.length >= 3) return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) < 90; } catch (e) {}
    return false;
  }
  /* o = { p: profil {email, ism, qisqa, rasm, vip, galochka},
           dastur: null (sayt) yoki { nom: 'THTax', rang: '#7A2E3A', ikon: dastur belgisi (url), harf: 'T', tarif: serverdagi tarif, son: ishlatilgani, birlik: ['Korxonalar','Организации'] },
           til: 'uz' | 'ru' | 'en', kabinet: fn, chiqish: fn, havola: fn(url) — dasturda brauzerda oçiş uçun } */
  function panel(o) {
    uslub(); var til = o.til || 'uz', p = o.p || {};
    var M = el('div', 'tho' + (o.tun != null ? (o.tun ? ' tun' : '') : (tunmi() ? ' tun' : ''))); M.setAttribute('role', 'dialog'); M.setAttribute('aria-label', til === 'en' ? 'WEFB ID' : til === 'ru' ? 'WEFB ID' : 'WEFB ID');
    if (o.dastur && o.dastur.rang) M.style.setProperty('--tho-a', o.dastur.rang);
    M.addEventListener('click', function (e) { e.stopPropagation(); });
    if (p.email) { var e = el('div', 'tho-e'); e.textContent = p.email; e.setAttribute('data-asl', ''); e.setAttribute('translate', 'no'); M.appendChild(e); }
    if (p.niknom) { var nk = el('div', 'tho-n'); nk.textContent = '@' + p.niknom; nk.setAttribute('data-asl', ''); nk.setAttribute('translate', 'no'); nk.title = p.raqam ? 'WEFB ID ' + p.raqam : ''; M.appendChild(nk); }   // niknom poçta ostida (2027-01-02)   // poçta va ism yozuvga ögirilmaydi
    var r = avatar(p, 72); r.classList.add('kat'); M.appendChild(r);
    var qs = p.qisqa || (p.ism || '').split(' ')[0];
    var sl = el('div', 'tho-s'); sl.appendChild(el('span', '', qs ? 'Salom, ' : 'Salom!', qs ? 'Здравствуйте, ' : 'Здравствуйте!', til)); if (qs) { var sn = document.createElement('span'); sn.textContent = qs + '!'; sn.setAttribute('data-asl', ''); sn.setAttribute('translate', 'no'); sl.appendChild(sn); } M.appendChild(sl);
    if (p.galochka && !p.vip) { sl.insertAdjacentHTML('beforeend', GAL); sl.classList.add('tho-sg'); }   // belgi ism yonida, yozuvsiz (Bratan, 2026-12-23)
    if (p.vip) {
      var v = el('div', 'tho-v'); if (p.galochka) v.insertAdjacentHTML('beforeend', GAL);
      if (p.vip) { var vb = el('span', 'tho-vip'); vb.textContent = 'VIP'; v.appendChild(vb); v.appendChild(el('span', '', 'Barça imkoniyatlar yoqilgan', 'Все возможности включены', til)); }
      // Tasdiq belgisi yonida yozuv kerak emas — belgining özi yetarli (Bratan, 2026-12-23)
      M.appendChild(v);
    }
    var d = o.dastur;
    if (d) {   // şu dasturdagi holat — bitta karta, hamma dasturda bir xil tuzilişda
      var t = d.tarif || {}, k = el('div', 'tho-d'), ik = el('div', 'tho-di'); ik.style.background = d.rang || '#696A30';
      if (d.ikon) { var ii = new Image(); ii.alt = ''; ii.src = d.ikon; ii.style.cssText = 'width:100%;height:100%;border-radius:10px;display:block'; ik.appendChild(ii); } else ik.textContent = d.harf || String(d.nom || 'T').replace(/^TH/, '').charAt(0);
      k.appendChild(ik);
      var m = el('div', 'tho-dm'); var nm = el('div', 'tho-dn'); nm.textContent = d.nom; nm.setAttribute('data-asl', ''); m.appendChild(nm);
      var b = d.birlik || ['Joylar', 'Места'];
      if (t.vip) m.appendChild(el('div', 'tho-dh', 'Çeklovsiz — VIP', 'Без ограничений — VIP', til));
      else if (t.limit) {
        var n = d.son != null ? d.son : (t.ishlatildi || 0), f = Math.min(1, n / t.limit), hl = n >= t.limit ? ' tola' : f >= .8 ? ' ogoh' : '';
        m.appendChild(el('div', 'tho-dh' + hl, b[0] + ': ' + n + ' / ' + t.limit + (n >= t.limit ? ' — band' : ''), b[1] + ': ' + n + ' / ' + t.limit + (n >= t.limit ? ' — заняты' : ''), til));
        var br = el('div', 'tho-bar' + hl), i = document.createElement('i'); i.style.width = Math.round(f * 100) + '%'; br.appendChild(i); m.appendChild(br);
        m.appendChild(t.obuna ? el('div', 'tho-dh', 'Obuna: ' + t.obuna.sana + ' gaça', 'Подписка до ' + t.obuna.sana, til) : el('div', 'tho-dh', 'Bepul tarif', 'Бесплатный тариф', til));
      } else m.appendChild(el('div', 'tho-dh', 'Bepul', 'Бесплатно', til));
      k.appendChild(m); M.appendChild(k);
    }
    var bs = el('div', 'tho-b');
    var kb = el('button', 'tho-k', 'Şaxsiy kabinet', 'Личный кабинет', til); kb.type = 'button'; kb.addEventListener('click', function () { if (o.kabinet) o.kabinet(); }); bs.appendChild(kb);
    var cb = el('button', 'tho-c', 'Çiqiş', 'Выйти', til); cb.type = 'button'; cb.addEventListener('click', function () { if (o.chiqish) o.chiqish(); }); bs.appendChild(cb);
    M.appendChild(bs);
    var ft = el('div', 'tho-f');
    [['Maxfiylik', 'Конфиденциальность', 'https://thehisobchi.uz/maxfiylik.html'], ['Oferta', 'Оферта', 'https://thehisobchi.uz/oferta.html']].forEach(function (x, j) {
      if (j) { var s = document.createElement('span'); s.textContent = '·'; s.setAttribute('aria-hidden', 'true'); ft.appendChild(s); }
      var a = el('a', '', x[0], x[1], til); a.href = x[2]; if (o.havola) a.addEventListener('click', function (ev) { ev.preventDefault(); o.havola(x[2]); }); else { a.target = '_blank'; a.rel = 'noopener'; }
      ft.appendChild(a);
    });
    M.appendChild(ft);
    return M;
  }
  window.THHisobOyna = { panel: panel, avatar: avatar, versiya: 1 };
})();

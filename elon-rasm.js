/* THE HISOBCHI — e'lon rasmi (avatar) oynasi (30.12.2026).
   Odam xohlagan rasmini tanlaydi — hajmi va o'lchami ahamiyatsiz. Sayt uni o'zi kvadratga moslaydi: suratni to'ldirib, logotipni butunligicha sig'dirib,
   bo'sh joyni logotip foni rangi bilan to'ldiradi; so'ng odam surib, kattalashtirib o'zi xohlaganicha qo'yadi. Tayyor rasm 384×384 px va 60 KB atrofida bo'ladi.
   Rasm brauzerning o'zida ishlanadi: asl fayl (va undagi joylashuv kabi yashirin ma'lumot) hech qayerga yuborilmaydi.
   window.thElonRasm(fayl, til, tayyor) — tayyor(dataURL, bekor, xato) ; window.thElonRasmUrl(belgi, zaxira) — rasm manzili. */
(function () {
  'use strict';
  var TOMON = 384, HAJM = 60 * 1024, ENG = 110 * 1024;
  window.thElonRasmUrl = function (v, zaxira) {
    var S = window.TH_KABINET || {}, a = String(S.api || '').replace(/\/+$/, ''), z = String(S.zaxira || '').replace(/\/+$/, ''), o = ''; try { o = localStorage.getItem('thApiYol') || ''; } catch (e) {}
    var b = o && o === z ? z : a; if (zaxira) b = b === a ? z : a; return b + '/elon-rasm?v=' + encodeURIComponent(v);
  };
  // rasm elementi: asosiy manzil ochilmasa zaxirasi, u ham ochilmasa — harf qoladi
  window.thElonRasmQoy = function (av, v) {
    if (!v) return; var im = new Image(), n = 0; im.alt = ''; im.className = 'er-im'; im.decoding = 'async';
    im.onload = function () { av.textContent = ''; av.classList.add('rasmli'); av.appendChild(im); };
    im.onerror = function () { if (!n++) im.src = window.thElonRasmUrl(v, true); };
    im.src = window.thElonRasmUrl(v);
  };
  function och(f) {   // telefon suratining burilishi (EXIF) hisobga olinadi
    return new Promise(function (ha, yoq) {
      function oddiy() { var u = URL.createObjectURL(f), im = new Image(); im.onload = function () { URL.revokeObjectURL(u); im.naturalWidth ? ha(im) : yoq(); }; im.onerror = function () { URL.revokeObjectURL(u); yoq(); }; im.src = u; }
      if (!window.createImageBitmap || /svg/.test(f.type)) return oddiy();
      createImageBitmap(f, { imageOrientation: 'from-image' }).then(ha, oddiy);
    });
  }
  function kanva(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // chetidagi rang va shaffoflik: logotipmi yoki suratmi — shunga qarab boshlang'ich joylashuv va fon tanlanadi
  function tahlil(im, w, h) {
    var n = 48, c = kanva(n, n), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h, 0, 0, n, n);
    var d = x.getImageData(0, 0, n, n).data, R = 0, G = 0, B = 0, k = 0, shaf = 0, P = [];
    for (var i = 0; i < n; i++) [[i, 0], [i, n - 1], [0, i], [n - 1, i]].forEach(function (q) { var j = (q[1] * n + q[0]) * 4; if (d[j + 3] < 200) { shaf++; return; } P.push([d[j], d[j + 1], d[j + 2]]); R += d[j]; G += d[j + 1]; B += d[j + 2]; k++; });
    if (shaf > n) {   // shaffof fon: och rangli logotipga to'q, qolganiga oq fon
      var L = 0, m = 0; for (var t = 0; t < d.length; t += 4) if (d[t + 3] > 128) { L += d[t] * .3 + d[t + 1] * .59 + d[t + 2] * .11; m++; }
      return { logo: true, fon: m && L / m > 200 ? '#2F3016' : '#ffffff' };
    }
    R /= k; G /= k; B /= k; var farq = P.reduce(function (s, p) { return s + Math.abs(p[0] - R) + Math.abs(p[1] - G) + Math.abs(p[2] - B); }, 0) / k;
    return { logo: farq < 24, fon: 'rgb(' + Math.round(R) + ',' + Math.round(G) + ',' + Math.round(B) + ')' };
  }
  // katta rasm bosqichma-bosqich kichraytiriladi — mayda chiziqlar va yozuvlar tiniq qoladi
  function chiz(im, w, h, s, sx, sy, fon) {
    var src = im, sw = w, sh = h, m = s;
    while (m < .5) { var c = kanva(Math.max(1, Math.round(sw / 2)), Math.max(1, Math.round(sh / 2))), q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(src, 0, 0, sw, sh, 0, 0, c.width, c.height); src = c; m = s * w / c.width; sw = c.width; sh = c.height; }
    var o = kanva(TOMON, TOMON), x = o.getContext('2d'); x.fillStyle = fon; x.fillRect(0, 0, TOMON, TOMON); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    x.drawImage(src, 0, 0, sw, sh, sx, sy, w * s, h * s); return o;
  }
  function siq(c) {   // sifat 0.92 dan boshlanadi va faqat hajm katta bo'lsa pasayadi
    var tur = /^data:image\/webp/.test(kanva(1, 1).toDataURL('image/webp')) ? 'image/webp' : 'image/jpeg', q = .92, d;
    do { d = c.toDataURL(tur, q); q -= .06; } while (d.length * .75 > HAJM && q > .6);
    while (d.length * .75 > ENG && q > .2) { d = c.toDataURL(tur, q); q -= .1; }
    return d;
  }
  window.thElonRasm = function (f, til, tayyor) {
    var ru = til === 'ru', en = document.documentElement.lang === 'en', oz = document.documentElement.lang === 'uz-Cyrl';
    function M(u, r, e) { return en ? e : ru ? r : (oz && window.thKir ? window.thKir(u) : u); }
    function el(t, c, m) { var x = document.createElement(t); if (c) x.className = c; if (m) x.textContent = m; return x; }
    och(f).then(function (im) {
      var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height; if (!w || !h) throw 0;
      var T = tahlil(im, w, h), sig = TOMON / Math.max(w, h), tol = TOMON / Math.min(w, h), eng = Math.max(tol * 4, sig * 4), nis = Math.max(w, h) / Math.min(w, h);
      var s = T.logo && nis > 1.04 ? sig * .9 : tol, x = (TOMON - w * s) / 2, y = (TOMON - h * s) / (h > w && !T.logo ? 3.2 : 2), kam = sig * .6;   // tik suratda yuz odatda yuqoriroqda
      var D = el('div', 'er-fon'), O = el('div', 'er-oyna'); O.setAttribute('role', 'dialog'); O.setAttribute('aria-modal', 'true'); O.setAttribute('aria-label', M('E’lon rasmi', 'Фото объявления', 'Listing picture'));
      O.appendChild(el('h2', '', M('Rasmni joylaştiring', 'Расположите фото', 'Position the picture')));
      O.appendChild(el('p', 'er-iz', M('Suring va kattalaştiring — e’londa aynan şunday körinadi.', 'Двигайте и масштабируйте — в объявлении будет именно так.', 'Drag and zoom — this is exactly how it will look in your listing.')));
      var sh = el('div', 'er-sahna'), K = kanva(TOMON, TOMON); K.className = 'er-k'; K.tabIndex = 0; K.setAttribute('role', 'img'); K.setAttribute('aria-label', M('Rasm: strelkalar bilan ham surasiz', 'Фото: можно двигать стрелками', 'Picture: arrow keys also move it')); sh.appendChild(K); O.appendChild(sh);
      var qr = el('div', 'er-qr'), sl = document.createElement('input'); sl.type = 'range'; sl.min = 0; sl.max = 1000; sl.className = 'er-sl'; sl.setAttribute('aria-label', M('Kattaligi', 'Масштаб', 'Zoom'));
      var kc = el('button', 'er-pm', '−'), kt = el('button', 'er-pm', '+'); kc.type = kt.type = 'button'; kc.setAttribute('aria-label', M('Kiçraytiriş', 'Уменьшить', 'Zoom out')); kt.setAttribute('aria-label', M('Kattalaştiriş', 'Увеличить', 'Zoom in')); qr.appendChild(kc); qr.appendChild(sl); qr.appendChild(kt); O.appendChild(qr);
      var tz = el('div', 'er-tz'), b1 = el('button', 'kich', M('Töldiriş', 'Заполнить', 'Fill')), b2 = el('button', 'kich', M('Butun siğdiriş', 'Вместить целиком', 'Fit whole')); b1.type = b2.type = 'button'; tz.appendChild(b1); tz.appendChild(b2);
      var fl = el('label', 'er-fr', M('Fon', 'Фон', 'Background')), fi = document.createElement('input'); fi.type = 'color'; fl.appendChild(fi); tz.appendChild(fl); O.appendChild(tz);
      if (Math.min(w, h) < 150) O.appendChild(el('p', 'er-og', M('Bu rasm juda kiçik (' + w + '×' + h + '). Sayt uni kattalaştiradi, lekin tiniqroq rasm bölsa yaxşiroq körinadi.', 'Фото очень маленькое (' + w + '×' + h + '). Сайт увеличит его, но более чёткое будет смотреться лучше.', 'This picture is very small (' + w + '×' + h + '). The site will enlarge it, but a sharper one will look better.')));
      var ps = el('div', 'er-ps'), bk = el('button', 'kich', M('Bekor qiliş', 'Отмена', 'Cancel')), sq = el('button', 'tugma asosiy', M('Saqlaş', 'Сохранить', 'Save')); bk.type = sq.type = 'button'; ps.appendChild(bk); ps.appendChild(sq); O.appendChild(ps); D.appendChild(O);
      var cx = K.getContext('2d'), fon = T.fon, kut = 0, oldin = document.activeElement;
      (function () { var c = kanva(1, 1).getContext('2d'); c.fillStyle = fon; fi.value = /^#/.test(c.fillStyle) ? c.fillStyle : '#ffffff'; })();
      // tez ko'rsatish uchun kichraytirilgan nusxa; saqlashda asl rasm ishlatiladi
      var kn = Math.min(1, 1400 / Math.max(w, h)), N = kanva(Math.max(1, Math.round(w * kn)), Math.max(1, Math.round(h * kn))); (function () { var q = N.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, w, h, 0, 0, N.width, N.height); })();
      function cheg() {   // rasm oynadan chiqib ketmaydi: katta bo'lsa chetgacha, kichik bo'lsa ichida suriladi
        var W = w * s, H = h * s; x = W >= TOMON ? Math.min(0, Math.max(TOMON - W, x)) : Math.max(0, Math.min(TOMON - W, x)); y = H >= TOMON ? Math.min(0, Math.max(TOMON - H, y)) : Math.max(0, Math.min(TOMON - H, y));
      }
      function kor() { kut = 0; cx.fillStyle = fon; cx.fillRect(0, 0, TOMON, TOMON); cx.imageSmoothingQuality = 'high'; cx.drawImage(N, x, y, w * s, h * s); sl.value = Math.round(1000 * Math.log(s / kam) / Math.log(eng / kam)); fl.hidden = w * s >= TOMON - .5 && h * s >= TOMON - .5 && !T.logo; }
      function yangi() { cheg(); if (!kut) kut = requestAnimationFrame(kor); }
      function masht(y2, px, py) { y2 = Math.min(eng, Math.max(kam, y2)); px = px == null ? TOMON / 2 : px; py = py == null ? TOMON / 2 : py; x = px - (px - x) * y2 / s; y = py - (py - y) * y2 / s; s = y2; yangi(); }
      function orta(v) { s = v; x = (TOMON - w * s) / 2; y = (TOMON - h * s) / 2; yangi(); }
      sl.addEventListener('input', function () { masht(kam * Math.pow(eng / kam, sl.value / 1000)); }); kt.addEventListener('click', function () { masht(s * 1.12); }); kc.addEventListener('click', function () { masht(s / 1.12); });
      b1.addEventListener('click', function () { orta(tol); }); b2.addEventListener('click', function () { orta(sig); }); fi.addEventListener('input', function () { fon = fi.value; yangi(); });
      var B = {}, mas = 0; function joy(e) { var r = K.getBoundingClientRect(); return { x: (e.clientX - r.left) * TOMON / r.width, y: (e.clientY - r.top) * TOMON / r.height }; }
      K.addEventListener('pointerdown', function (e) { K.setPointerCapture(e.pointerId); B[e.pointerId] = joy(e); mas = 0; e.preventDefault(); K.focus({ preventScroll: true }); });
      K.addEventListener('pointermove', function (e) {
        var o = B[e.pointerId]; if (!o) return; var j = joy(e), I = Object.keys(B);
        if (I.length > 1) { B[e.pointerId] = j; var p = B[I[0]], q = B[I[1]], m = Math.hypot(p.x - q.x, p.y - q.y); if (mas) masht(s * m / mas, (p.x + q.x) / 2, (p.y + q.y) / 2); mas = m; return; }
        x += j.x - o.x; y += j.y - o.y; B[e.pointerId] = j; yangi();
      });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { K.addEventListener(n, function (e) { delete B[e.pointerId]; mas = 0; }); });
      K.addEventListener('wheel', function (e) { e.preventDefault(); var j = joy(e); masht(s * Math.pow(1.0016, -e.deltaY), j.x, j.y); }, { passive: false });
      K.addEventListener('keydown', function (e) { var k = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (k) { e.preventDefault(); x += k[0]; y += k[1]; yangi(); } });
      function yop() { document.removeEventListener('keydown', tug, true); D.remove(); document.documentElement.classList.remove('er-ochiq'); if (im.close) im.close(); if (oldin && oldin.focus) try { oldin.focus(); } catch (e) {} }
      function tug(e) {
        if (e.key === 'Escape') { e.preventDefault(); yop(); tayyor(null, true); return; }
        if (e.key !== 'Tab') return; var F = [].filter.call(O.querySelectorAll('button,input,canvas'), function (n) { return n.offsetWidth; }), i = F.indexOf(document.activeElement);   // fokus oynadan chiqmaydi
        if (e.shiftKey ? i <= 0 : i === F.length - 1) { e.preventDefault(); F[e.shiftKey ? F.length - 1 : 0].focus(); }
      }
      bk.addEventListener('click', function () { yop(); tayyor(null, true); });
      sq.addEventListener('click', function () { sq.disabled = true; setTimeout(function () { var d; try { d = siq(chiz(im, w, h, s, x, y, fon)); } catch (e) {} yop(); d ? tayyor(d) : tayyor(null, false, 'ochilmadi'); }, 20); });
      document.addEventListener('keydown', tug, true); document.documentElement.classList.add('er-ochiq'); document.body.appendChild(D); cheg(); kor(); sq.focus();
    }).catch(function () { tayyor(null, false, 'ochilmadi'); });
  };
})();

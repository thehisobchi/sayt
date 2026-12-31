/* THOffice onlayn (2026-12-20) — telefon va kompyuter brauzerida Word, Excel va PDF fayllar bilan ishlash.
   Fayl serverga yuborilmaydi: hammasi şu qurilmaning brauzerida ochiladi va saqlanadi.
   To'liq imkoniyatlar — kompyuterdagi THOffice'da (Windows). Bu — yengil versiya. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var I = $('ilova'), O = $('ustO');
  var TELEFON = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
  var HOLAT = { tur: null, nom: '', ozgardi: false };

  var L = window.L || function (x) { return x; };   // til.js — Lotin / Kirill / Русский
  function el(tag, cls, matn) { var e = document.createElement(tag); if (cls) e.className = cls; if (matn != null) e.textContent = L(matn); return e; }
  function tugma(matn, f, cls) { var b = el('button', cls || 'tg', matn); b.type = 'button'; b.addEventListener('click', f); return b; }
  var XT = null;
  function xabar(m, uzoq) { var x = $('xabar'); x.textContent = L(m); x.classList.add('kor'); clearTimeout(XT); XT = setTimeout(function () { x.classList.remove('kor'); }, uzoq ? 7000 : 3200); }
  var YUK = {};
  function yukla(src) {   // kutubxona faqat kerak bo'lganda yuklanadi — telefonda tez ochilishi uçun
    if (!YUK[src]) YUK[src] = new Promise(function (ok, xato) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { delete YUK[src]; xato(new Error('Yuklanmadi: ' + src)); }; document.head.appendChild(s); });
    return YUK[src];
  }
  function saqla(blob, nom) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nom; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    HOLAT.ozgardi = false; xabar('Saqlandi: ' + nom);
  }
  function asos(nom) { return String(nom || 'Hujjat').replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'Hujjat'; }
  window.addEventListener('beforeunload', function (e) { if (HOLAT.ozgardi) { e.preventDefault(); e.returnValue = ''; } });

  // ================= BOSH OYNA =================
  function bosh() {
    if (HOLAT.ozgardi && !confirm(L('Saqlanmagan özgarişlar yöqoladi. Davom etasizmi?'))) return;
    HOLAT = { tur: null, nom: '', ozgardi: false }; O.textContent = ''; document.title = L('THE HISOBCHI Office onlayn');
    I.className = 'bosh'; I.textContent = '';
    var w = el('section', 'b-ich');
    w.appendChild(el('h1', '', 'Fayllar bilan brauzerda ishlang'));
    w.appendChild(el('p', 'b-iz', 'Word, Excel va PDF fayllarni oçing, tahrirlang va saqlang. Fayl hech qayerga yuborilmaydi — hammasi şu ' + (TELEFON ? 'telefonda' : 'kompyuterda') + ' qoladi.'));
    var g = el('div', 'b-kar');
    g.appendChild(karta('thdocs.svg', 'Yangi hujjat', 'Word kabi matn', function () { docs('<p><br></p>', L('Yangi hujjat')); }));
    g.appendChild(karta('thsheets.svg', 'Yangi jadval', 'Excel kabi jadval', function () { sheets(null, L('Yangi jadval')); }));
    g.appendChild(karta('fayl-och.svg', 'Fayl oçiş', 'Word, Excel, PDF', function () { $('fayl').click(); }, 'asosiy'));
    w.appendChild(g);
    var t = el('div', 'b-tash'); t.appendChild(el('span', '', TELEFON ? 'Telefondagi, Telegram yoki Google Diskdagi faylni «Fayl oçiş» orqali tanlang.' : 'Faylni şu oynaga sudrab taşlasangiz ham böladi.')); w.appendChild(t);
    var k = el('div', 'b-kom');
    if (TELEFON) k.appendChild(el('p', '', 'To\'liq THE HISOBCHI Office — kompyuter uçun (Windows). Telefonda hozircha şu onlayn versiya işlaydi.'));
    else { k.appendChild(el('p', '', 'Katta va murakkab fayllar uçun — kompyuterga örnatiladigan to\'liq THE HISOBCHI Office (bepul).')); var a = el('a', 'tg', 'To\'liq THE HISOBCHI Office\'ni yuklab oliş'); a.href = '/office.html#office-yukla'; k.appendChild(a); }
    w.appendChild(k);
    I.appendChild(w);
  }
  function karta(ik, nom, iz, f, cls) {
    var b = el('button', 'b-k' + (cls ? ' ' + cls : '')); b.type = 'button'; var im = el('img'); im.src = ik; im.alt = ''; b.appendChild(im);
    var m = el('span'); m.appendChild(el('b', '', nom)); m.appendChild(el('small', '', iz)); b.appendChild(m); b.addEventListener('click', f); return b;
  }

  // ================= FAYL OÇIŞ =================
  $('fayl').addEventListener('change', function () { var f = this.files && this.files[0]; this.value = ''; if (f) och(f); });
  document.addEventListener('dragover', function (e) { e.preventDefault(); });
  document.addEventListener('drop', function (e) { e.preventDefault(); var f = e.dataTransfer && e.dataTransfer.files[0]; if (f) och(f); });
  function och(f) {
    if (HOLAT.ozgardi && !confirm(L('Saqlanmagan özgarişlar yöqoladi. Davom etasizmi?'))) return;
    var n = f.name.toLowerCase(), kut = function () { I.className = 'kut'; I.textContent = ''; I.appendChild(el('p', '', 'Oçilmoqda: ' + f.name + '…')); };
    if (f.size > 60 * 1024 * 1024) { xabar('Fayl juda katta (' + Math.round(f.size / 1048576) + ' MB). Bunday fayllar uçun kompyuterdagi THE HISOBCHI Office\'dan foydalaning.', true); return; }
    kut();
    f.arrayBuffer().then(function (buf) {
      if (/\.docx$/.test(n)) return yukla('lib/mammoth.browser.min.js').then(function () { return window.mammoth.convertToHtml({ arrayBuffer: buf }); }).then(function (r) { docs(r.value || '<p><br></p>', f.name, r.messages && r.messages.length); });
      if (/\.(xlsx|xls|ods|csv)$/.test(n)) return yukla('lib/xlsx.full.min.js').then(function () { sheets(window.XLSX.read(buf, { type: 'array', cellDates: true, cellFormula: true, sheetStubs: true }), f.name); });
      if (/\.pdf$/.test(n)) return pdf(buf, f.name);
      if (/\.txt$/.test(n)) { var t = new TextDecoder('utf-8').decode(buf); return docs(t.split(/\r?\n/).map(function (q) { return '<p>' + (q ? q.replace(/&/g, '&amp;').replace(/</g, '&lt;') : '<br>') + '</p>'; }).join(''), f.name); }
      if (/\.doc$/.test(n)) throw new Error('Eski .doc formatini brauzerda oçib bölmaydi. Uni kompyuterdagi THE HISOBCHI Office yoki Word\'da .docx qilib saqlang.');
      throw new Error('Bu fayl turini oçib bölmaydi. Word (.docx), Excel (.xlsx, .xls, .csv) va PDF fayllar oçiladi.');
    }).catch(function (e) { bosh(); xabar(String(e && e.message || e), true); });
  }

  // ================= THDocs — matn =================
  function docs(html, nom, murakkab) {
    HOLAT = { tur: 'docs', nom: nom, ozgardi: false }; document.title = asos(nom) + L(' — THE HISOBCHI Office onlayn');
    I.className = 'docs'; I.textContent = ''; O.textContent = '';
    var ism = el('input', 'nom'); ism.value = asos(nom); ism.setAttribute('aria-label', L('Hujjat nomi')); O.appendChild(ism);
    var asb = el('div', 'asb'); I.appendChild(asb);
    var V = el('div', 'varaq'); V.contentEditable = 'true'; V.spellcheck = true; V.setAttribute('lang', 'uz'); V.innerHTML = html; V.setAttribute('aria-label', L('Hujjat matni'));
    var Q = el('div', 'qogoz'); Q.appendChild(V); I.appendChild(Q);
    function buy(c, q) { V.focus(); document.execCommand(c, false, q || null); HOLAT.ozgardi = true; }
    var B = [['Q', 'Qalin', 'bold', 1], ['K', 'Kursiv', 'italic', 1], ['T', 'Tagiga çiziş', 'underline', 1]];
    B.forEach(function (x) { var b = tugma(x[0], function () { buy(x[2]); }, 'ik ' + x[2]); b.title = L(x[1]); b.setAttribute('aria-label', L(x[1])); asb.appendChild(b); });
    var tur = el('select', 'tur'); tur.setAttribute('aria-label', L('Matn turi'));
    [['p', 'Oddiy matn'], ['h1', 'Sarlavha 1'], ['h2', 'Sarlavha 2'], ['h3', 'Sarlavha 3']].forEach(function (x) { var o = el('option', '', x[1]); o.value = x[0]; tur.appendChild(o); });
    tur.addEventListener('change', function () { buy('formatBlock', '<' + tur.value + '>'); }); asb.appendChild(tur);
    [['insertUnorderedList', '• Röyxat'], ['insertOrderedList', '1. Röyxat']].forEach(function (x) { asb.appendChild(tugma(x[1], function () { buy(x[0]); }, 'tg kich')); });
    [['justifyLeft', 'Çapga'], ['justifyCenter', 'Örtaga'], ['justifyRight', 'Öngga'], ['justifyFull', 'Ikki tomonga']].forEach(function (x) { var b = tugma('', function () { buy(x[0]); }, 'ik al ' + x[0]); b.title = L(x[1]); b.setAttribute('aria-label', L(x[1])); asb.appendChild(b); });
    asb.appendChild(tugma('Jadval', function () { var s = Math.max(1, Math.min(20, parseInt(prompt(L('Neçta ustun?'), '3'), 10) || 0)), q = Math.max(1, Math.min(60, parseInt(prompt(L('Neçta qator?'), '3'), 10) || 0)); if (!s || !q) return; var h = '<table class="jd"><tbody>'; for (var i = 0; i < q; i++) { h += '<tr>'; for (var j = 0; j < s; j++) h += '<td><br></td>'; h += '</tr>'; } buy('insertHTML', h + '</tbody></table><p><br></p>'); }, 'tg kich'));
    asb.appendChild(tugma('↶', function () { buy('undo'); }, 'ik')).title = L('Ortga');
    asb.appendChild(tugma('↷', function () { buy('redo'); }, 'ik')).title = L('Qaytariş');
    var sp = el('span', 'bosliq'); asb.appendChild(sp);
    asb.appendChild(tugma('PDF', function () { window.print(); }, 'tg kich'));
    asb.appendChild(tugma('Saqlaş (.docx)', function () { docxSaqla(V, ism.value); }, 'tg asosiy'));
    asb.appendChild(tugma('Yopiş', bosh, 'tg kich'));
    V.addEventListener('input', function () { HOLAT.ozgardi = true; });
    if (murakkab) xabar('Fayl oçildi. Murakkab bezaklar (kolontitul, ustunlar, izohlar) onlayn versiyada körinmasligi mumkin — ular uçun kompyuterdagi THE HISOBCHI Office.', true);
    setTimeout(function () { V.focus(); }, 50);
  }
  function docxSaqla(V, nom) {
    xabar('Tayyorlanmoqda…');
    yukla('lib/docx.umd.js').then(function () {
      var D = window.docx, bolaklar = [];
      function runlar(n, s, chiq) {
        if (n.nodeType === 3) { if (n.nodeValue) chiq.push(new D.TextRun({ text: n.nodeValue.replace(/\u00a0/g, ' '), bold: s.b, italics: s.i, underline: s.u ? {} : undefined, strike: s.s, size: s.sz })); return; }
        if (n.nodeType !== 1) return;
        var t = n.tagName, y = { b: s.b, i: s.i, u: s.u, s: s.s, sz: s.sz }, st = n.style || {};
        if (t === 'BR') { chiq.push(new D.TextRun({ text: '', break: 1 })); return; }
        if (t === 'IMG' && /^data:image\/(png|jpe?g|gif)/.test(n.src)) { try { var b64 = n.src.split(',')[1], bin = atob(b64), u8 = new Uint8Array(bin.length); for (var k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k); var w = Math.min(600, n.naturalWidth || 300), h = Math.round(w * ((n.naturalHeight || 200) / (n.naturalWidth || 300))); chiq.push(new D.ImageRun({ data: u8, transformation: { width: w, height: h } })); } catch (e) {} return; }
        if (t === 'B' || t === 'STRONG' || st.fontWeight === 'bold' || +st.fontWeight >= 600) y.b = true;
        if (t === 'I' || t === 'EM' || st.fontStyle === 'italic') y.i = true;
        if (t === 'U' || /underline/.test(st.textDecoration || '')) y.u = true;
        if (t === 'S' || t === 'STRIKE' || /line-through/.test(st.textDecoration || '')) y.s = true;
        for (var c = n.firstChild; c; c = c.nextSibling) runlar(c, y, chiq);
      }
      function tekis(n) { var a = (n.style && n.style.textAlign) || n.getAttribute('align') || ''; return { center: D.AlignmentType.CENTER, right: D.AlignmentType.RIGHT, justify: D.AlignmentType.JUSTIFIED }[a]; }
      function paragraf(n, q) { var r = []; runlar(n, { sz: undefined }, r); q = q || {}; q.children = r.length ? r : [new D.TextRun('')]; var al = tekis(n); if (al) q.alignment = al; return new D.Paragraph(q); }
      var HL = { H1: D.HeadingLevel.HEADING_1, H2: D.HeadingLevel.HEADING_2, H3: D.HeadingLevel.HEADING_3, H4: D.HeadingLevel.HEADING_4 };
      function blok(n, chiq) {
        if (n.nodeType === 3) { if (n.nodeValue.trim()) chiq.push(new D.Paragraph({ children: [new D.TextRun(n.nodeValue)] })); return; }
        if (n.nodeType !== 1) return; var t = n.tagName;
        if (HL[t]) chiq.push(paragraf(n, { heading: HL[t] }));
        else if (t === 'UL' || t === 'OL') Array.prototype.forEach.call(n.children, function (li) { chiq.push(paragraf(li, t === 'UL' ? { bullet: { level: 0 } } : { numbering: { reference: 'raqam', level: 0 } })); });
        else if (t === 'TABLE') {
          var rows = Array.prototype.map.call(n.querySelectorAll('tr'), function (tr) { return new D.TableRow({ children: Array.prototype.map.call(tr.children, function (td) { var ic = []; Array.prototype.forEach.call(td.childNodes, function (c) { if (c.nodeType === 1 && /^(P|H\d|UL|OL|DIV)$/.test(c.tagName)) blok(c, ic); }); if (!ic.length) ic.push(paragraf(td)); return new D.TableCell({ children: ic }); }) }); });
          if (rows.length) chiq.push(new D.Table({ rows: rows, width: { size: 100, type: D.WidthType.PERCENTAGE } }));
        } else if (t === 'DIV' || t === 'SECTION' || t === 'ARTICLE') { if (n.querySelector('p,h1,h2,h3,h4,ul,ol,table,div')) Array.prototype.forEach.call(n.childNodes, function (c) { blok(c, chiq); }); else chiq.push(paragraf(n)); }
        else if (t === 'HR') chiq.push(new D.Paragraph({ children: [], border: { bottom: { style: D.BorderStyle.SINGLE, size: 6, color: '999999', space: 1 } } }));
        else chiq.push(paragraf(n));
      }
      Array.prototype.forEach.call(V.childNodes, function (n) { blok(n, bolaklar); });
      var doc = new D.Document({ creator: 'THE HISOBCHI Office onlayn', numbering: { config: [{ reference: 'raqam', levels: [{ level: 0, format: D.LevelFormat.DECIMAL, text: '%1.', alignment: D.AlignmentType.START, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] }] },
        styles: { default: { document: { run: { font: 'Times New Roman', size: 24 } } } },
        sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1701, right: 850 } } }, children: bolaklar.length ? bolaklar : [new D.Paragraph('')] }] });
      return D.Packer.toBlob(doc);
    }).then(function (b) { saqla(b, asos(nom) + '.docx'); }).catch(function (e) { xabar('Saqlab bölmadi: ' + (e && e.message || e), true); });
  }

  // ================= THSheets — jadval =================
  function harf(i) { var s = ''; i++; while (i) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function sheets(wb, nom) {
    (wb ? Promise.resolve() : yukla('lib/xlsx.full.min.js')).then(function () {
      var X = window.XLSX; if (!wb) { wb = X.utils.book_new(); X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([[]]), L('Varaq') + '1'); }
      HOLAT = { tur: 'sheets', nom: nom, ozgardi: false }; document.title = asos(nom) + L(' — THE HISOBCHI Office onlayn');
      I.className = 'sheets'; I.textContent = ''; O.textContent = '';
      var ism = el('input', 'nom'); ism.value = asos(nom); ism.setAttribute('aria-label', L('Jadval nomi')); O.appendChild(ism);
      var asb = el('div', 'asb'), fx = el('input', 'fx'); fx.placeholder = L('Katakni tanlang'); fx.setAttribute('aria-label', L('Katak qiymati yoki formula'));
      var manz = el('span', 'manz', 'A1'); asb.appendChild(manz); asb.appendChild(fx);
      asb.appendChild(tugma('+ Qator', function () { kengay(1, 0); }, 'tg kich'));
      asb.appendChild(tugma('+ Ustun', function () { kengay(0, 1); }, 'tg kich'));
      asb.appendChild(tugma('Saqlaş (.xlsx)', function () { X.writeFile(wb, asos(ism.value) + '.xlsx', { compression: true }); HOLAT.ozgardi = false; xabar('Saqlandi: ' + asos(ism.value) + '.xlsx'); }, 'tg asosiy'));
      asb.appendChild(tugma('CSV', function () { saqla(new Blob(['\ufeff' + X.utils.sheet_to_csv(wb.Sheets[joriy])], { type: 'text/csv' }), asos(ism.value) + '.csv'); }, 'tg kich'));
      asb.appendChild(tugma('Yopiş', bosh, 'tg kich'));
      I.appendChild(asb);
      var JW = el('div', 'jw'); I.appendChild(JW);
      var tabs = el('div', 'tabs'); I.appendChild(tabs);
      var joriy = wb.SheetNames[0], tan = null;
      function chiz() {
        var ws = wb.Sheets[joriy], r = X.utils.decode_range(ws['!ref'] || 'A1');
        var nr = Math.max(r.e.r + 1 + (TELEFON ? 10 : 20), TELEFON ? 30 : 50), nc = Math.max(r.e.c + 1 + 3, TELEFON ? 6 : 12);
        nr = Math.min(nr, 5000); nc = Math.min(nc, 200);
        var t = el('table', 'jad'), th = el('thead'), hr = el('tr'); hr.appendChild(el('th', 'bur'));
        for (var c = 0; c < nc; c++) hr.appendChild(el('th', '', harf(c))); th.appendChild(hr); t.appendChild(th);
        var tb = el('tbody');
        for (var i = 0; i < nr; i++) {
          var tr = el('tr'); tr.appendChild(el('th', '', String(i + 1)));
          for (var j = 0; j < nc; j++) { var a = X.utils.encode_cell({ r: i, c: j }), cell = ws[a], td = el('td'); td.dataset.a = a; td.textContent = cell ? (cell.w != null ? cell.w : (cell.v instanceof Date ? cell.v.toLocaleDateString('ru-RU') : (cell.v != null ? String(cell.v) : (cell.f ? '=' + cell.f : '')))) : ''; if (cell && cell.t === 'n') td.className = 'son'; tr.appendChild(td); }
          tb.appendChild(tr);
        }
        t.appendChild(tb); JW.textContent = ''; JW.appendChild(t);
        if (r.e.r + 1 > 5000) xabar('Jadval katta: dastlabki 5000 qator körsatilgan. Hammasi saqlanadi.', true);
        tabs.textContent = ''; wb.SheetNames.forEach(function (n) { var b = tugma(n, function () { joriy = n; tan = null; chiz(); }, 'tab' + (n === joriy ? ' on' : '')); tabs.appendChild(b); });
        tabs.appendChild(tugma('+', function () { var n = L('Varaq') + (wb.SheetNames.length + 1); X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([[]]), n); joriy = n; HOLAT.ozgardi = true; chiz(); }, 'tab qosh'));
      }
      function kengay(dr, dc) { var ws = wb.Sheets[joriy], r = X.utils.decode_range(ws['!ref'] || 'A1'); r.e.r += dr; r.e.c += dc; ws['!ref'] = X.utils.encode_range(r); chiz(); }
      function tanla(td) { if (tan) tan.classList.remove('tan'); tan = td; td.classList.add('tan'); manz.textContent = td.dataset.a; var c = wb.Sheets[joriy][td.dataset.a]; fx.value = c ? (c.f ? '=' + c.f : (c.v instanceof Date ? c.v.toLocaleDateString('ru-RU') : c.v != null ? c.v : '')) : ''; }
      function yoz(td, v) {
        var ws = wb.Sheets[joriy], a = td.dataset.a; v = String(v);
        if (v === '') delete ws[a];
        else if (v[0] === '=') ws[a] = { t: 'n', f: v.slice(1), v: hisob(v.slice(1), ws) };
        else if (/^-?\d+([.,]\d+)?$/.test(v.replace(/\s/g, ''))) ws[a] = { t: 'n', v: parseFloat(v.replace(/\s/g, '').replace(',', '.')) };
        else ws[a] = { t: 's', v: v };
        var rr = X.utils.decode_range(ws['!ref'] || 'A1'), ca = X.utils.decode_cell(a); if (ca.r > rr.e.r) rr.e.r = ca.r; if (ca.c > rr.e.c) rr.e.c = ca.c; ws['!ref'] = X.utils.encode_range(rr);
        var c = ws[a]; td.textContent = c ? (c.v != null && !(typeof c.v === 'number' && isNaN(c.v)) ? String(c.v) : '=' + c.f) : ''; td.className = (c && c.t === 'n' ? 'son ' : '') + 'tan'; delete (c || {}).w; HOLAT.ozgardi = true;
      }
      // oddiy formulalar: =A1+B2*3, =SUM(A1:A9) / =SUMM, AVERAGE, MIN, MAX, COUNT — Excel oçganda özi to'liq qayta hisoblaydi
      function hisob(f, ws) {
        try {
          var qiy = function (a) { var c = ws[a.toUpperCase()]; return c && typeof c.v === 'number' ? c.v : (c && !isNaN(parseFloat(c.v)) ? parseFloat(c.v) : 0); };
          var oraliq = function (s) { var r = X.utils.decode_range(s.toUpperCase()), o = []; for (var i = r.s.r; i <= r.e.r; i++) for (var j = r.s.c; j <= r.e.c; j++) o.push(qiy(X.utils.encode_cell({ r: i, c: j }))); return o; };
          var e = f.replace(/\b(SUM|SUMM|СУММ|AVERAGE|СРЗНАЧ|MIN|МИН|MAX|МАКС|COUNT|СЧЁТ)\(([A-Za-z]+\d+:[A-Za-z]+\d+)\)/gi, function (m, fn, r) { var o = oraliq(r), F = fn.toUpperCase(); if (/SUM|СУММ/.test(F)) return o.reduce(function (a, b) { return a + b; }, 0); if (/AVER|СРЗН/.test(F)) return o.length ? o.reduce(function (a, b) { return a + b; }, 0) / o.length : 0; if (/MIN|МИН/.test(F)) return Math.min.apply(null, o); if (/MAX|МАКС/.test(F)) return Math.max.apply(null, o); return o.length; });
          e = e.replace(/\b[A-Za-z]{1,3}\d+\b/g, function (a) { return '(' + qiy(a) + ')'; }).replace(/,/g, '.');
          if (!/^[\d\s.+\-*/()]+$/.test(e)) return undefined;
          var n = arif(e); return isFinite(n) ? Math.round(n * 1e10) / 1e10 : undefined;
        } catch (x) { return undefined; }
      }
      function arif(e) {   // + - * / va qavslar — eval'siz (sayt xavfsizlik qoidasi eval'ni taqiqlaydi)
        var t = e.replace(/\s+/g, ''), i = 0;
        function son() { if (t[i] === '(') { i++; var v = qosh(); i++; return v; } if (t[i] === '-') { i++; return -son(); } if (t[i] === '+') { i++; return son(); } var m = /^\d+(\.\d+)?/.exec(t.slice(i)); if (!m) throw 0; i += m[0].length; return parseFloat(m[0]); }
        function kop() { var v = son(); while (t[i] === '*' || t[i] === '/') { var o = t[i++], w = son(); v = o === '*' ? v * w : v / w; } return v; }
        function qosh() { var v = kop(); while (t[i] === '+' || t[i] === '-') { var o = t[i++], w = kop(); v = o === '+' ? v + w : v - w; } return v; }
        var r = qosh(); if (i !== t.length) throw 0; return r;
      }
      JW.addEventListener('click', function (e) { var td = e.target.closest('td'); if (td) tanla(td); });
      JW.addEventListener('dblclick', function (e) { var td = e.target.closest('td'); if (td) { tanla(td); fx.focus(); fx.select(); } });
      fx.addEventListener('keydown', function (e) { if (e.key === 'Enter' && tan) { e.preventDefault(); yoz(tan, fx.value); var a = X.utils.decode_cell(tan.dataset.a), n = JW.querySelector('td[data-a="' + X.utils.encode_cell({ r: a.r + 1, c: a.c }) + '"]'); if (n) tanla(n); } });
      fx.addEventListener('change', function () { if (tan) yoz(tan, fx.value); });
      document.onkeydown = function (e) {   // kompyuterda: katak tanlangan bölsa, yozişni darhol boşlaş
        if (HOLAT.tur !== 'sheets' || !tan || document.activeElement === fx || document.activeElement === ism || e.ctrlKey || e.metaKey || e.altKey) return;
        var a = X.utils.decode_cell(tan.dataset.a), y = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], Enter: [1, 0], Tab: [0, 1] }[e.key];
        if (y) { e.preventDefault(); var n = JW.querySelector('td[data-a="' + X.utils.encode_cell({ r: Math.max(0, a.r + y[0]), c: Math.max(0, a.c + y[1]) }) + '"]'); if (n) { tanla(n); n.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } return; }
        if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); yoz(tan, ''); fx.value = ''; return; }
        if (e.key.length === 1) { fx.value = ''; fx.focus(); }
      };
      wb.SheetNames.forEach(function (n) { var ws = wb.Sheets[n]; Object.keys(ws).forEach(function (a) { var c = ws[a]; if (a[0] === '!' || !c) return; if (c.f && (c.t === 'z' || c.v == null)) { var v = hisob(c.f, ws); ws[a] = { t: 'n', f: c.f, v: v }; } else if (c.t === 'z') delete ws[a]; }); });   // qiymati saqlanmagan formulalar (boşqa dasturda yozilgan) — hisoblab körsatiladi
      chiz(); var b1 = JW.querySelector('td'); if (b1) tanla(b1);
    }).catch(function (e) { bosh(); xabar(String(e && e.message || e), true); });
  }

  // ================= PDF — ko'riş =================
  function pdf(buf, nom) {
    return yukla('lib/pdf.min.js').then(function () {
      var P = window.pdfjsLib; P.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js';
      return P.getDocument({ data: new Uint8Array(buf.slice(0)), isEvalSupported: false }).promise;
    }).then(function (d) {
      HOLAT = { tur: 'pdf', nom: nom, ozgardi: false }; document.title = asos(nom) + L(' — THE HISOBCHI Office onlayn');
      I.className = 'pdf'; I.textContent = ''; O.textContent = ''; O.appendChild(el('span', 'nomt', nom));
      var asb = el('div', 'asb'), mas = TELEFON ? 1 : 1.3, sah = el('span', 'manz', d.numPages + ' sahifa');
      asb.appendChild(tugma('−', function () { mas = Math.max(.5, mas - .2); chiz(); }, 'ik')).setAttribute('aria-label', L('Kiçraytiriş'));
      asb.appendChild(tugma('+', function () { mas = Math.min(3, mas + .2); chiz(); }, 'ik')).setAttribute('aria-label', L('Kattalaştiriş'));
      asb.appendChild(sah); asb.appendChild(el('span', 'bosliq'));
      asb.appendChild(tugma('Yuklab oliş', function () { saqla(new Blob([buf], { type: 'application/pdf' }), nom); }, 'tg kich'));
      asb.appendChild(tugma('Yopiş', bosh, 'tg kich')); I.appendChild(asb);
      var W = el('div', 'sahifalar'); I.appendChild(W);
      var navbat = 0;
      function chiz() {
        var men = ++navbat; W.textContent = ''; var ken = Math.min(W.clientWidth || window.innerWidth, 1100) - 24;
        var q = function (i) { if (i > d.numPages || men !== navbat) return; d.getPage(i).then(function (p) { var v0 = p.getViewport({ scale: 1 }), s = TELEFON ? (ken / v0.width) * mas : mas, v = p.getViewport({ scale: s * (window.devicePixelRatio || 1) }); var c = document.createElement('canvas'); c.width = v.width; c.height = v.height; c.style.width = Math.round(v.width / (window.devicePixelRatio || 1)) + 'px'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', i + '-sahifa'); W.appendChild(c); return p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise; }).then(function () { q(i + 1); }); };
        q(1);
      }
      chiz();
    }).catch(function (e) { bosh(); xabar('PDF oçilmadi' + (/password/i.test(String(e && e.name)) ? ': fayl parol bilan himoyalangan.' : '.'), true); });
  }

  bosh();
  if (/[?&]och=1/.test(location.search)) setTimeout(function () { $('fayl').click(); }, 300);
})();

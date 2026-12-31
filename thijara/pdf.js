// THIjara — hujjatlarni PDF qiliş (2026-12-19).
// Hujjat.js yasagan Word tanasi (w:p, w:tbl — oddiy, özimiz yozgan tuzilma) pdfmake ta'rifiga ögiriladi, şunda har bir hujjatning
// matni bitta joyda turadi. Sahifadan sahifaga ötiş tuşunarli bölişi uçun:
//  — jadval sarlavhasi har sahifada qaytariladi, qator ikki sahifaga bölinmaydi;
//  — bölim sarlavhasi (keepNext) sahifa oxirida yolğiz qolmaydi — matni bilan keyingi sahifaga ötadi;
//  — imzolar bloki (çegarasiz ikki ustun) bölinmaydi;
//  — (sahifa tepasi va pasti headlineLevel 9 bilan belgilanadi — ular «keyingi matn» hisoblanmaydi)
//  — 2-sahifadan boşlab tepada «… — davomi», har sahifa pastida «Sahifa N / M».
(function (root) {
  'use strict';
  var TW = 20;   // 1 pt = 20 twip
  var W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  function bola(el, nom) { var r = []; for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 1 && n.localName === nom) r.push(n); return r; }
  function bir(el, nom) { return bola(el, nom)[0] || null; }
  function atr(el, nom) { return el ? (el.getAttributeNS(W, nom) || el.getAttribute('w:' + nom)) : null; }
  var JC = { both: 'justify', left: 'left', center: 'center', right: 'right' };

  function paragraf(pe, ichki) {
    var pr = bir(pe, 'pPr'), sp = pr && bir(pr, 'spacing'), jc = pr && bir(pr, 'jc'), ind = pr && bir(pr, 'ind'), keep = pr && bir(pr, 'keepNext');
    var qism = [], hajm = null, yangiSahifa = false;
    bola(pe, 'r').forEach(function (r) {
      var rp = bir(r, 'rPr'), sz = rp && bir(rp, 'sz'), o = {};
      if (rp && bir(rp, 'b')) o.bold = true;
      if (rp && bir(rp, 'i')) o.italics = true;
      if (sz) { o.fontSize = Number(atr(sz, 'val')) / 2; hajm = hajm || o.fontSize; }
      for (var n = r.firstChild; n; n = n.nextSibling) {
        if (n.nodeType !== 1) continue;
        if (n.localName === 't') qism.push(Object.assign({ text: n.textContent }, o));
        else if (n.localName === 'br') { if (atr(n, 'type') === 'page') yangiSahifa = true; else qism.push(Object.assign({ text: '\n' }, o)); }
        else if (n.localName === 'tab') qism.push(Object.assign({ text: '    ' }, o));
      }
    });
    var bosh = !qism.some(function (q) { return /\S/.test(q.text); });
    if (yangiSahifa && bosh) return { text: '', pageBreak: 'after' };   // Word'dagi «yangi sahifa» (masalan, ilova) PDF'da ham yangi sahifadan boşlanadi
    var after = sp && atr(sp, 'after') != null ? Number(atr(sp, 'after')) / TW : 4;
    var n = { text: bosh ? ' ' : qism, alignment: JC[jc && atr(jc, 'val')] || 'justify', margin: [0, 0, 0, after] };
    if (bosh) { n.fontSize = (hajm || 12) * 0.6; n.lineHeight = 1; }
    if (ind && atr(ind, 'firstLine')) n.leadingIndent = Number(atr(ind, 'firstLine')) / TW;
    if (keep) n.headlineLevel = 1;
    if (ichki && n.alignment === 'justify') n.alignment = 'left';
    return n;
  }

  function jadval(te) {
    var pr = bir(te, 'tblPr'), chegara = !!(pr && bir(pr, 'tblBorders')), gr = bir(te, 'tblGrid');
    var eni = gr ? bola(gr, 'gridCol').map(function (g) { return Number(atr(g, 'w')) / TW; }) : [];
    var satrlar = bola(te, 'tr'), sarlavha = 0;
    var tana = satrlar.map(function (tr, i) {
      var trp = bir(tr, 'trPr'); if (i === 0 && trp && bir(trp, 'tblHeader')) sarlavha = 1;
      return bola(tr, 'tc').map(function (tc) {
        var tcp = bir(tc, 'tcPr'), shd = tcp && bir(tcp, 'shd'), f = shd && atr(shd, 'fill');
        var k = { stack: tanaOgir(tc, true) };
        if (f && f !== 'auto') k.fillColor = '#' + f;
        return k;
      });
    });
    var ustun = Math.max.apply(null, tana.map(function (r) { return r.length; }));
    tana.forEach(function (r) { while (r.length < ustun) r.push({ text: '' }); });
    while (eni.length < ustun) eni.push('*');
    var n = { table: { widths: eni, body: tana, headerRows: sarlavha, dontBreakRows: true, keepWithHeaderRows: sarlavha ? 1 : 0 }, margin: [0, 2, 0, 4] };
    if (chegara && tana.length <= 16) n.unbreakable = true;   // kiçik jadval bölinmaydi: «Jami» qatori yolğiz keyingi sahifaga ötib qolmasin
    if (chegara) {
      n.layout = { hLineWidth: function () { return 0.5; }, vLineWidth: function () { return 0.5; }, hLineColor: function () { return '#808080'; }, vLineColor: function () { return '#808080'; },
        paddingLeft: function () { return 4; }, paddingRight: function () { return 4; }, paddingTop: function () { return 2; }, paddingBottom: function () { return 2; } };
    } else {
      n.layout = 'noBorders'; n.unbreakable = true;   // imzolar va rekvizitlar bloki bitta sahifada qoladi
    }
    return n;
  }

  function matnUz(n) { return Array.isArray(n.text) ? n.text.map(function (q) { return q.text; }).join('').length : 0; }
  function tanaOgir(el, ichki) {
    var r = [];
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType !== 1) continue;
      if (n.localName === 'p') r.push(paragraf(n, ichki));
      else if (n.localName === 'tbl') {
        // jadval oldidagi qisqa izoh va sarlavha (masalan «… ilova», «TO'LOV JADVALI») jadvaldan ajralmaydi
        for (var i = r.length - 1, k = 0; i >= 0 && k < 2; i--) { if (r[i].text === ' ') continue; if (matnUz(r[i]) > 160) break; r[i].headlineLevel = 1; k++; }
        r.push(jadval(n));
      }
    }
    return r;
  }

  function sarlavhaTop(nodlar) {   // hujjat nomi: birinçi qalin, örtadagi paragraf
    for (var i = 0; i < nodlar.length && i < 6; i++) {
      var n = nodlar[i];
      if (Array.isArray(n.text) && n.alignment === 'center') return n.text.map(function (q) { return q.text; }).join('').replace(/\s+/g, ' ').trim();
    }
    return '';
  }

  function tarif(xml, o) {
    o = o || {};
    var doc = new DOMParser().parseFromString('<w:body xmlns:w="' + W + '">' + xml + '</w:body>', 'application/xml');
    if (doc.getElementsByTagName('parsererror').length) throw new Error('Hujjat tuzilmasi buzilgan');
    var tana = tanaOgir(doc.documentElement, false);
    while (tana.length && tana[tana.length - 1].text === ' ') tana.pop();   // oxirgi böş qatorlar yangi böş sahifa oçmasin
    var ru = o.til === 'ru', en = o.til === 'en', nom = (o.sarlavha || sarlavhaTop(tana) || '').slice(0, 90);
    return {
      pageSize: 'A4', pageMargins: [70.9, 56, 42.5, 50],
      info: { title: nom, creator: 'THE HISOBCHI Ijara', producer: 'THE HISOBCHI Ijara' },
      defaultStyle: { font: 'LS', fontSize: 12, lineHeight: 1.08 },
      content: tana,
      header: function (joriy) { return joriy > 1 && nom ? { text: nom + (en ? ' — continued' : ru ? ' — продолжение' : ' — davomi'), fontSize: 9, color: '#666666', margin: [70.9, 26, 42.5, 0], headlineLevel: 9 } : null; },
      footer: function (joriy, jami) { return jami > 1 ? { text: (en ? 'Page ' : ru ? 'Страница ' : 'Sahifa ') + joriy + ' / ' + jami, fontSize: 9, color: '#666666', alignment: 'right', margin: [70.9, 16, 42.5, 0], headlineLevel: 9 } : null; },
      // sarlavha (yoki jadval izohi) sahifa oxirida yolğiz qolsa — matni bilan birga keyingi sahifaga ötadi
      pageBreakBefore: function (n, keyingi) { return n.headlineLevel === 1 && keyingi.every(function (k) { return k.headlineLevel === 1 || k.headlineLevel === 9 || k.text === ' '; }); }
    };
  }

  var yuklandi = null;
  function skript(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = function () { ok(); }; s.onerror = function () { no(new Error('PDF moduli yuklanmadi: ' + src)); }; document.head.appendChild(s); }); }
  function tayyorla() {
    if (root.pdfMake && root.THpdfShrift) return Promise.resolve();
    if (!yuklandi) yuklandi = skript('pdfmake.min.js').then(function () { return root.THpdfShrift ? null : skript('pdf-shrift.js'); }).catch(function (e) { yuklandi = null; throw e; });
    return yuklandi;
  }
  function shriftQoy() {
    var pm = root.pdfMake; if (pm.__th) return;
    if (pm.addVirtualFileSystem) pm.addVirtualFileSystem(root.THpdfShrift); else pm.vfs = root.THpdfShrift;
    pm.fonts = { LS: { normal: 'LS-Regular.ttf', bold: 'LS-Bold.ttf', italics: 'LS-Italic.ttf', bolditalics: 'LS-BoldItalic.ttf' } };
    pm.__th = true;
  }
  // yasa(wordTanasi, {til, sarlavha}) → Promise<Uint8Array>
  function yasa(xml, o) {
    return tayyorla().then(function () {
      shriftQoy();
      var t = tarif(xml, o);
      return new Promise(function (ok, no) {
        try { root.pdfMake.createPdf(t).getBuffer(function (b) { ok(new Uint8Array(b)); }); } catch (e) { no(e); }
      });
    });
  }
  root.HujjatPdf = { yasa: yasa, _tarif: tarif };
})(typeof window !== 'undefined' ? window : this);

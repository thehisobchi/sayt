/* THE HISOBCHI — interfeysni yangi o'zbek alifbosida ko'rsatish (ö, ğ, ş, ç).
   Faqat EKRANDAGI ko'rinish o'zgaradi: saqlanadigan ma'lumot, rasmiy hujjatlar, Excel/PDF fayllar va
   portallarga yuboriladigan matnlar hozirgi rasmiy yozuvda qoladi. O'chirish: localStorage 'thAlifbo' = 'eski'. */
(function () {
  'use strict';
  var yoq; try { yoq = localStorage.getItem('thAlifbo') === 'eski'; } catch (e) { yoq = false; }
  if (yoq) return;
  var BOR = /sh|ch|[og]['‘ʻ’`]/i;
  var INGL = { tech:1, technologies:1, technology:1, check:1, checked:1, change:1, chrome:1, search:1, cache:1, chat:1, chart:1, share:1, shift:1, show:1, shell:1, hash:1, flash:1, refresh:1, exchange:1, sheet:1, sheets:1, schema:1, switch:1, each:1, such:1, which:1, touch:1, watch:1, match:1, batch:1, fetch:1, push:1, cash:1, shop:1, school:1, chief:1, church:1, china:1, chicago:1, shell:1, machine:1, research:1, launch:1, branch:1, french:1, english:1, fresh:1, wash:1, finish:1, publish:1 };
  function soz(t) {
    if (!BOR.test(t)) return t;
    if (/[0-9@\/_\\$#]/.test(t) && !/^\d+-[A-Za-z'‘ʻ’`]+[.,]?$/.test(t)) return t;                         // kod, manzil, raqamli belgi
    if (t.replace(/^[.'’]+|[.'’]+$/g, '').indexOf('.') !== -1) return t; // my.soliq.uz, F.I.Sh.
    if (/[a-zа-яё'‘ʻ’][A-ZА-ЯЁ]/.test(t)) return t;               // JShShIR, MChJ, YaTT, camelCase
    var harf = t.replace(/[^A-Za-zА-Яа-яЁё]/g, '');
    if (harf.length > 1 && harf === harf.toUpperCase()) return t;   // QISQARTMA yoki BOSH HARFLI NOM
    if (INGL[harf.toLowerCase()]) return t;
    return t.replace(/O['‘ʻ’`]/g, 'Ö').replace(/o['‘ʻ’`]/g, 'ö').replace(/G['‘ʻ’`]/g, 'Ğ').replace(/g['‘ʻ’`]/g, 'ğ')
            .replace(/Sh/g, 'Ş').replace(/sh/g, 'ş').replace(/Ch/g, 'Ç').replace(/ch/g, 'ç');
  }
  function matn(s) {
    if (!s || !BOR.test(s)) return s;
    return s.replace(/[^\s<>&;,()\[\]{}«»“”"!?:—–·…+=*|]+/g, soz);
  }
  window.THyangi = matn;   // Word hujjatlar uçun ham (tarjima.js THyozuv)
  var TEGYOQ = { SCRIPT:1, STYLE:1, TEXTAREA:1, INPUT:1, CODE:1, PRE:1 };
  function ruxsat(el) {
    for (; el && el.nodeType === 1; el = el.parentNode) {
      if (TEGYOQ[el.tagName] || el.isContentEditable || (el.hasAttribute && el.hasAttribute('data-asl'))) return false;
    }
    return true;
  }
  function tugun(n) {
    var v = n.nodeValue; if (!v || !BOR.test(v)) return;
    var p = n.parentNode; if (!p || !ruxsat(p)) return;
    if (p.tagName === 'OPTION' && !p.hasAttribute('value')) p.setAttribute('value', v); // qiymat asl yozuvda qoladi
    var y = matn(v); if (y !== v) n.nodeValue = y;
  }
  var ATR = ['title', 'placeholder', 'aria-label'];
  function atr(el) {
    for (var i = 0; i < ATR.length; i++) {
      var v = el.getAttribute && el.getAttribute(ATR[i]);
      if (v && BOR.test(v)) { var y = matn(v); if (y !== v) el.setAttribute(ATR[i], y); }
    }
  }
  function daraxt(root) {
    if (root.nodeType === 3) { tugun(root); return; }
    if (root.nodeType !== 1) return;
    atr(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) tugun(n); else atr(n); }
  }
  function boshla() {
    daraxt(document.body);
    if (document.title) { var t = matn(document.title); if (t !== document.title) document.title = t; }
    new MutationObserver(function (L) {
      for (var i = 0; i < L.length; i++) {
        var m = L[i];
        if (m.type === 'characterData') tugun(m.target);
        else if (m.type === 'attributes') atr(m.target);
        else for (var j = 0; j < m.addedNodes.length; j++) daraxt(m.addedNodes[j]);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATR });
  }
  if (document.body) boshla(); else document.addEventListener('DOMContentLoaded', boshla);
})();

/* THE HISOBCHI: hisob köprigi (Bratan, 01.01.2027). qonun.thehisobchi.uz şu sahifani yaşirin oyna qilib oçadi va hisob holatini soraydi.
   Faqat qonun.thehisobchi.uz ga javob beradi. Kiriş kaliti (thKab) heç qaçon yuborilmaydi — faqat körsatiladigan ma'lumot: ism, poçta, rasm, belgi. */
(function () {
  'use strict';
  var KIM = 'https://qonun.thehisobchi.uz', API = ['https://api.thehisobchi.uz', 'https://thehisobchi-api.netlify.app'];
  if (window.parent === window) { location.replace('/'); return; }
  function ol(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function qoy(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function men() { try { return JSON.parse(ol('thMen') || 'null'); } catch (e) { return null; } }
  function yubor() {
    var b = !!ol('thKab'), m = b ? men() : null, p = null;
    if (m) { p = {}; ['ism', 'qisqa', 'email', 'rasm', 'harf', 'vip', 'galochka'].forEach(function (k) { if (m[k] != null) p[k] = m[k]; }); }
    window.parent.postMessage({ th: 'hisob', kirgan: b, p: p }, KIM);
  }
  function sor(yol, post, b) {
    var o = { method: post ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + b } };
    return fetch(API[0] + yol, o).catch(function () { return fetch(API[1] + yol, o); });
  }
  var band = false;
  function yangila() {   // ism va rasm asosiy saytdagidek 2 daqiqada bir tekşiriladi
    var b = ol('thKab'), m = men(); if (!b || band || (m && Date.now() - (m.t || 0) < 2 * 60 * 1000)) return;
    band = true;
    sor('/hisob/profil', false, b).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) {
      band = false; if (ol('thKab') !== b) return;   // şu orada hisob almaşgan
      if (r.status === 401) { qoy('thKab', ''); qoy('thMen', ''); } else if (j.profil) { var y = j.profil; y.xizmatlar = j.xizmatlar || []; y.t = Date.now(); qoy('thMen', JSON.stringify(y)); } else return;
      yubor();
    }); }).catch(function () { band = false; });
  }
  window.addEventListener('message', function (e) {
    if (e.origin !== KIM || e.source !== window.parent || !e.data) return;
    if (e.data.th === 'sora') { yubor(); yangila(); }
    if (e.data.th === 'chiqish') { var b = ol('thKab'); qoy('thKab', ''); qoy('thMen', ''); yubor(); if (b) sor('/hisob/chiqish', true, b).catch(function () {}); }
  });
  window.addEventListener('storage', function (e) { if (e.key === 'thKab' || e.key === 'thMen' || e.key === null) { yubor(); yangila(); } });   // asosiy saytda kirsa yoki çiqsa — darhol
  yubor(); yangila();
})();

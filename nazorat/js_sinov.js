// Sayt skriptlari brauzersiz ishga tushirib ko'riladi (2026-12-24: sayt.js da ICHKI o'zgaruvchisi tushib qolib, butun skript bir kun ishlamagan).
// Har qanday xossa va chaqiruvga javob beradigan soxta muhit: aniqlanmagan o'zgaruvchi (ReferenceError) yoki sintaksis xatosi bo'lsa — xato.
const fs = require('fs'), vm = require('vm'), path = require('path');
function soxta() { const f = function () {}; return new Proxy(f, { get(t, k) { if (k === Symbol.toPrimitive) return () => ''; if (k === 'length') return 0; if (k === Symbol.iterator) return function* () {}; if (k === 'then') return undefined; return soxta(); }, apply() { return soxta(); }, construct() { return soxta(); }, has() { return true; } }); }
let xato = 0;
for (const f of process.argv.slice(2)) {
  const s = soxta(), g = { window: s, document: s, navigator: s, location: s, localStorage: s, sessionStorage: s, matchMedia: s, fetch: s, history: s, console, setTimeout() {}, setInterval() {}, clearTimeout() {}, requestAnimationFrame() {}, MutationObserver: s, IntersectionObserver: s, URLSearchParams, URL, Intl, Date, Math, JSON, RegExp, String, Number, Array, Object, Set, Map, Promise, Symbol, Error, TypeError, parseInt, parseFloat, isNaN, encodeURIComponent, decodeURIComponent, alert() {}, confirm() {}, prompt() {}, Event: s, CustomEvent: s, Blob: s, FormData: s, FileReader: s, Image: s, getComputedStyle: s, innerWidth: 1200, innerHeight: 800, addEventListener() {}, removeEventListener() {}, self: s, top: s, screen: s, performance: s, crypto: s, atob: s, btoa: s, TextEncoder, TextDecoder, google: s };
  try { vm.runInNewContext(fs.readFileSync(f, 'utf8'), g, { filename: path.basename(f), timeout: 5000 }); }
  catch (e) { if (process.env.HAMMA) console.log('  (' + path.basename(f) + ': ' + (e && e.message) + ')'); if (e && (e.name === 'ReferenceError' || e.name === 'SyntaxError')) { xato++; console.log('XATO ' + path.basename(f) + ': ' + e.message); } }
}
process.exit(xato ? 1 : 0);

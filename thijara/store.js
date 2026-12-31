// THIjara — ma'lumotlar ombori. Kompyuterda (.exe) — AppData\THIjara\baza.json fayli (preload orqali),
// telefonda/brauzerda (PWA) — IndexedDB. Baza bitta JSON obyekt; har saqlashda nusxa (zaxira) ham yuritiladi.
(function (root) {
  'use strict';
  var BOSH = function () { return { v: 1, yaratildi: new Date().toISOString(), sozlama: { yonalish: { avto: true, turar: true, noturar: true, texnika: true }, valyuta: 'UZS', qadam: 1000, ism: '' }, shaxslar: [], obyektlar: [], shartnomalar: [], xarajatlar: [], hisoblar: [], otkazmalar: [], keyingiRaqam: 1 }; };

  function idb() {
    return new Promise(function (ok, xato) {
      var r = indexedDB.open('thijara', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { xato(r.error); };
    });
  }
  function idbOl(k) { return idb().then(function (db) { return new Promise(function (ok, x) { var t = db.transaction('kv').objectStore('kv').get(k); t.onsuccess = function () { ok(t.result); }; t.onerror = function () { x(t.error); }; }); }); }
  function idbYoz(k, v) { return idb().then(function (db) { return new Promise(function (ok, x) { var tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = function () { ok(); }; tx.onerror = function () { x(tx.error); }; }); }); }

  var desk = root.thBaza;   // Electron preload (bo'lsa)
  var Store = {
    turi: desk ? 'fayl' : 'brauzer',
    hisob: 0,   // joriy THE HISOBCHI hisobi (id) — har hisobning bazasi alohida
    yukla: function () {
      var id = Store.hisob; if (!id) return Promise.reject(new Error('Hisobga kirilmagan'));
      var p = desk ? desk.yukla(id) : idbOl('baza-' + id);
      return Promise.resolve(p).then(function (t) {
        if (!t) return BOSH();
        var b = typeof t === 'string' ? JSON.parse(t) : t, d = BOSH();
        Object.keys(d).forEach(function (k) { if (b[k] == null) b[k] = d[k]; });
        Object.keys(d.sozlama).forEach(function (k) { if (b.sozlama[k] == null) b.sozlama[k] = d.sozlama[k]; });
        return b;
      });
    },
    saqla: function (b) { var id = Store.hisob; if (!id) return Promise.reject(new Error('Hisobga kirilmagan')); b.saqlandi = new Date().toISOString(); var j = JSON.stringify(b); return desk ? desk.saqla(j, id) : idbYoz('baza-' + id, j); },
    // eski (hisoblarga ajratilmagan) umumiy baza
    eskiBaza: function () {
      if (desk) return Promise.resolve(desk.eskiBaza ? desk.eskiBaza() : null);
      return idbOl('baza').then(function (t) { if (!t) return null; try { var b = typeof t === 'string' ? JSON.parse(t) : t; return { obyekt: (b.obyektlar || []).length, shartnoma: (b.shartnomalar || []).length, shaxs: (b.shaxslar || []).length }; } catch (e) { return null; } });
    },
    eskiOl: function () {
      var id = Store.hisob; if (!id) return Promise.reject(new Error('Hisobga kirilmagan'));
      if (desk) return Promise.resolve(desk.eskiOl(id));
      return idbOl('baza').then(function (t) { if (!t) return { xato: 'yoq' }; return idbOl('baza-' + id).then(function (bor) { if (bor) return { xato: 'band' }; return idbYoz('baza-' + id, t).then(function () { return idbYoz('baza-eski-' + id + '-' + Date.now(), t); }).then(function () { return idb(); }).then(function (db) { return new Promise(function (ok) { var tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').delete('baza'); tx.oncomplete = function () { ok({ ok: true }); }; }); }); }); });
    },
    // Google Disk sinxroni uçun «asos» — oxirgi sinxron paytidagi holat (uç tomonlama birlashtiriş uçun). Faqat şu qurilmada.
    asosOl: function () { var id = Store.hisob; if (!id) return Promise.resolve(null); var p = desk ? (desk.asosOl ? desk.asosOl(id) : null) : idbOl('asos-' + id); return Promise.resolve(p).then(function (t) { if (!t) return null; try { return typeof t === 'string' ? JSON.parse(t) : t; } catch (e) { return null; } }); },
    asosYoz: function (b) { var id = Store.hisob; if (!id) return Promise.resolve(); var j = JSON.stringify(b); return Promise.resolve(desk ? (desk.asosYoz ? desk.asosYoz(j, id) : null) : idbYoz('asos-' + id, j)); },
    yangi: BOSH,
    // Zaxira nusxa: foydalanuvchi o'zi faylga oladi va qaytadan tiklaydi
    eksport: function (b) { return JSON.stringify(b, null, 1); },
    import: function (matn) { var b = JSON.parse(matn); if (!b || !b.shartnomalar || !b.obyektlar) throw new Error('Bu THE HISOBCHI Ijara zaxira fayli emas'); return b; }
  };
  root.Store = Store;
})(this);

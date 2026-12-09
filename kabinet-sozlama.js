/* THE HISOBCHI — kabinet sozlamalari (maxfiy narsa yo'q).
   api    — kabinet yordamchisining asosiy manzili (o'z domenimiz);
   zaxira — asosiy manzilga ulanib bo'lmasa ishlatiladigan zaxira manzil;
   bot    — Telegram orqali kirish uchun bot nomi (@ belgisisiz). */
window.TH_KABINET = { "api": "https://api.thehisobchi.uz", "zaxira": "https://kabinet.thehisobchi.workers.dev", "google": "1064358932314-qc3e0l8lvp3hfjefqek4b7v50c7ajr06.apps.googleusercontent.com", "bot": "thehisobchi_kabinet_bot" };
/* So'rov: avval ishlagan manzil, so'ng asosiy, so'ng zaxira — biri tarmoqda ochilmasa, keyingisiga o'tadi */
window.thSor = function (yol, o) {
  var S = window.TH_KABINET || {}, b = [S.api, S.zaxira].filter(Boolean).map(function (x) { return String(x).replace(/\/+$/, ''); });
  try { var t = sessionStorage.getItem('thApi'); if (t && b.indexOf(t) > 0) b = [t].concat(b.filter(function (x) { return x !== t; })); } catch (e) {}
  function urin(i) {
    return fetch(b[i] + yol, o).then(function (r) { try { sessionStorage.setItem('thApi', b[i]); } catch (e) {} return r; },
      function (e) { if (i + 1 < b.length) return urin(i + 1); throw e; });
  }
  return urin(0);
};

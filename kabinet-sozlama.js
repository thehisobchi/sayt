/* THE HISOBCHI — kabinet sozlamalari (maxfiy narsa yo'q).
   api    — kabinet yordamchisining asosiy manzili (o'z domenimiz);
   zaxira — asosiy manzilga ulanib bo'lmasa ishlatiladigan zaxira manzil;
   bot    — Telegram orqali kirish uchun bot nomi (@ belgisisiz). */
window.TH_KABINET = { "api": "https://api.thehisobchi.uz", "zaxira": "https://kabinet.thehisobchi.workers.dev", "google": "1064358932314-qc3e0l8lvp3hfjefqek4b7v50c7ajr06.apps.googleusercontent.com", "bot": "thehisobchi_kabinet_bot" };
/* So'rov: avval asosiy manzil; tarmoq bir lahza uzilsa — 1,5 soniyadan söng yana asosiy, keyin zaxira.
   (Zaxira manzil ba'zi internet provayderlarida yopiq, şuning uçun unga "yopişib qolinmaydi".) */
window.thSor = function (yol, o) {
  var S = window.TH_KABINET || {}, a = String(S.api || '').replace(/\/+$/, ''), z = String(S.zaxira || '').replace(/\/+$/, '');
  var navbat = [a, a, z].filter(Boolean);
  function urin(i) {
    return fetch(navbat[i] + yol, o).catch(function (e) {
      if (i + 1 >= navbat.length) throw e;
      return new Promise(function (r) { setTimeout(r, i === 0 ? 1500 : 0); }).then(function () { return urin(i + 1); });
    });
  }
  return urin(0);
};

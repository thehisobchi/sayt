/* THE HISOBCHI — kabinet sozlamalari (maxfiy narsa yo'q).
   api    — kabinet yordamchisining asosiy manzili (o'z domenimiz);
   zaxira — asosiy manzilga ulanib bo'lmasa ishlatiladigan zaxira manzil;
   bot    — Telegram orqali kirish uchun bot nomi (@ belgisisiz). */
window.TH_KABINET = { "api": "https://api.thehisobchi.uz", "zaxira": "https://thehisobchi-api.netlify.app", "google": "1064358932314-qc3e0l8lvp3hfjefqek4b7v50c7ajr06.apps.googleusercontent.com", "bot": "thehisobchi_kabinet_bot" };
/* So'rov: oxirgi marta ishlagan manzildan boshlanadi; ulanish uzilsa — darhol ikkinchisiga, keyin yana birinchisiga.
   Asosiy — api.thehisobchi.uz; zaxira — Netlify orqali (ba'zi provayderlar asosiy manzilni uzib qo'yadi, 2026-12-17). */
window.thSor = function (yol, o) {
  var S = window.TH_KABINET || {}, a = String(S.api || '').replace(/\/+$/, ''), z = String(S.zaxira || '').replace(/\/+$/, '');
  var b = [a, z].filter(Boolean), oxirgi = ''; try { oxirgi = localStorage.getItem('thApiYol') || ''; } catch (e) {}
  if (oxirgi && b.indexOf(oxirgi) > 0) b = [oxirgi].concat(b.filter(function (x) { return x !== oxirgi; }));
  var navbat = b.concat([b[0]]);
  function urin(i) {
    return fetch(navbat[i] + yol, o).then(function (r) { try { localStorage.setItem('thApiYol', navbat[i]); } catch (e) {} return r; }, function (e) {
      if (i + 1 >= navbat.length) throw e;
      return new Promise(function (r) { setTimeout(r, i === 1 ? 1500 : 0); }).then(function () { return urin(i + 1); });
    });
  }
  return urin(0);
};

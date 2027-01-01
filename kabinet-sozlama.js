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

/* Inglizça lug'atga qöşimça (2027-01-02, «WEFB ID raqami»): en.js keyinroq yuklanadi — kelganda qöşiladi va sahifa qayta ögiriladi */
if (!window.thEnQosh) (function () {   // en.js keyin yuklansa — lug'at u işga tuşişidan OLDIN qöşiladi (to'liq iboralar ham ögiriladi, yarim tarjima bölmaydi)
  var Q = [], L = null;
  function qosh(o) { Object.keys(o).forEach(function (k) { L[k] = o[k]; if (k.trim() !== k) L[k.trim()] = String(o[k]).trim(); }); }
  function yangila() { try { if (window.thEnHammasi && (document.documentElement.getAttribute('data-til') === 'en' || window.TH_EN_FAOL === true)) window.thEnHammasi(); } catch (e) {} }
  if (window.TH_EN_LUG) L = window.TH_EN_LUG;
  else try { Object.defineProperty(window, 'TH_EN_LUG', { configurable: true, enumerable: true, get: function () { return L; }, set: function (v) { L = v || {}; Q.forEach(qosh); } }); } catch (e) {}
  window.thEnQosh = function (o) { Q.push(o); if (L) { qosh(o); yangila(); } };
})();
window.thEnQosh({
 "Имя, почта или номер WEFB ID": "Name, email or WEFB ID number",
 "Имя, почта, Telegram или номер WEFB ID": "Name, email, Telegram or WEFB ID number",
 "номер WEFB ID": "WEFB ID number",
 "Номер WEFB ID — видимый номер кабинета. Его можно назначить любому кабинету, а номера — зарезервировать. При смене номера аккаунт, кошелёк и история не меняются — меняется только номер. Старый номер автоматически уходит в резерв, чтобы его по ошибке не выдали другому.": "The WEFB ID number is the account's visible number. It can be assigned to any account, and numbers can be reserved. Changing the number does not change the account, wallet or history — only the number. The old number is reserved automatically so it is not given to someone else by mistake.",
 "Номера WEFB ID": "WEFB ID numbers",
 "Номер вашего WEFB ID: ": "Your WEFB ID number: ",
 "Кабинет (текущий номер WEFB ID или почта)": "Account (current WEFB ID number or email)",
 "Кабинет не найден. Проверьте номер WEFB ID или почту.": "Account not found. Check the WEFB ID number or email.",
 "Неверный номер. Например: 2 или 100-110.": "Invalid number. For example: 2 or 100-110.",
 "Пользователь с таким номером WEFB ID не найден. Пусть сначала войдёт на сайт через Google или Telegram и сообщит вам номер своего WEFB ID из кабинета.": "No user with this WEFB ID number was found. Ask them to sign in to the site with Google or Telegram first and tell you the WEFB ID number from their account.",
 "Сотрудник входит на сайт через свой Google или Telegram. Вы добавляете его по номеру WEFB ID и назначаете должность — в своём кабинете он видит только разделы этой должности. Каждое действие сотрудника записывается в журнал.": "A staff member signs in to the site with their own Google or Telegram. You add them by WEFB ID number and assign a position — in their account they see only that position's sections. Every action of the staff member is logged."
});

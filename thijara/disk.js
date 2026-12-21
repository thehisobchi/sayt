// THIjara → Google Disk ruxsat sahifasi (dasturdan oçiladi). Kalit faqat şu kompyuterdagi THIjara dasturiga (127.0.0.1) qaytadi.
(function () {
  'use strict';
  var CID = '1064358932314-qc3e0l8lvp3hfjefqek4b7v50c7ajr06.apps.googleusercontent.com';
  var M = {
    uz: { m: 'Zaxira nusxani Google Diskingizga saqlaş uçun ruxsat bering. THIjara Diskingizda faqat öz zaxira faylini köradi va yangilaydi — boşqa fayllaringizga tegmaydi.', iz: 'Ruxsat tugaguncha THIjara dasturi oçiq tursin.', b: 'Google bilan ruxsat beriş', yoq: 'Bu sahifa THIjara dasturidan oçiladi: dasturda Sozlamalar → «Google Diskka saqlaş»ni bosing.', rad: 'Ruxsat berilmadi. Qayta urinib köriş uçun tugmani bosing.', ok: 'Ruxsat olindi — dasturga qaytilmoqda…', yop: 'Google oynasi yopildi. Qayta urinib köriş uçun tugmani bosing.', gyoq: 'Google xizmati yuklanmadi. Internetni tekşirib, sahifani yangilang.' },
    kiril: { m: 'Захира нусхани Google Дискингизга сақлаш учун рухсат беринг. THIjara Дискингизда фақат ўз захира файлини кўради ва янгилайди — бошқа файлларингизга тегмайди.', iz: 'Рухсат тугагунча THIjara дастури очиқ турсин.', b: 'Google билан рухсат бериш', yoq: 'Бу саҳифа THIjara дастуридан очилади: дастурда Созламалар → «Google Дискка сақлаш»ни босинг.', rad: 'Рухсат берилмади. Қайта уриниб кўриш учун тугмани босинг.', ok: 'Рухсат олинди — дастурга қайтилмоқда…', yop: 'Google ойнаси ёпилди. Қайта уриниб кўриш учун тугмани босинг.', gyoq: 'Google хизмати юкланмади. Интернетни текшириб, саҳифани янгиланг.' },
    ru: { m: 'Разрешите сохранять резервную копию на ваш Google Диск. THIjara видит и обновляет на Диске только свой файл резервной копии — другие ваши файлы не затрагиваются.', iz: 'Не закрывайте программу THIjara, пока не дадите разрешение.', b: 'Разрешить через Google', yoq: 'Эта страница открывается из программы THIjara: в программе нажмите Настройки → «Сохранять на Google Диск».', rad: 'Разрешение не получено. Нажмите кнопку, чтобы попробовать снова.', ok: 'Разрешение получено — возвращаемся в программу…', yop: 'Окно Google закрыто. Нажмите кнопку, чтобы попробовать снова.', gyoq: 'Сервис Google не загрузился. Проверьте интернет и обновите страницу.' },
    en: { m: 'Allow THIjara to save its backup to your Google Drive. THIjara only sees and updates its own backup file on your Drive — your other files are never touched.', iz: 'Keep the THIjara app open until permission is given.', b: 'Allow with Google', yoq: 'This page opens from the THIjara app: in the app, go to Settings → “Save to Google Drive”.', rad: 'Permission was not given. Press the button to try again.', ok: 'Permission received — returning to the app…', yop: 'The Google window was closed. Press the button to try again.', gyoq: 'Google service did not load. Check your internet connection and refresh the page.' }
  };
  var q = new URLSearchParams(location.search), til = q.get('til') || '';
  if (!M[til]) { try { til = localStorage.getItem('thijaraTil') || ''; } catch (e) {} }
  if (!M[til]) { var n = (navigator.language || '').toLowerCase(); til = n.indexOf('ru') === 0 ? 'ru' : n.indexOf('en') === 0 ? 'en' : 'uz'; }
  var T = M[til]; document.documentElement.lang = til === 'kiril' ? 'uz-Cyrl' : til;
  var PORT = q.get('port') || '', HOLAT = q.get('holat') || '', hq = q.get('hint') || '';
  var HINT = /^[^\s@<>"']+@[^\s@<>"']+$/.test(hq) ? hq : '';
  var m = document.getElementById('m'), b = document.getElementById('b');
  document.getElementById('iz').textContent = T.iz; b.textContent = T.b; m.textContent = T.m;
  var togri = /^\d{2,5}$/.test(PORT) && +PORT > 1023 && +PORT < 65536 && /^[0-9a-f]{48}$/.test(HOLAT);
  function xab(t, k) { m.textContent = t; m.className = k || ''; }
  if (!togri) { xab(T.yoq, 'x'); return; }
  // URL'dagi parametrlarni manzil satridan olib taşlaymiz (holat kaliti tarixda qolmasin)
  try { history.replaceState(null, '', location.pathname); } catch (e) {}
  var urin = 0;
  (function kut() {
    if (window.google && google.accounts && google.accounts.oauth2) return tayyor();
    if (++urin > 100) return xab(T.gyoq, 'x');
    setTimeout(kut, 100);
  })();
  function tayyor() {
    var tc = google.accounts.oauth2.initTokenClient({
      client_id: CID, scope: 'https://www.googleapis.com/auth/drive.file', hint: HINT || undefined,
      callback: function (r) {
        if (r.error || !r.access_token) { xab(T.rad, 'x'); b.disabled = false; return; }
        xab(T.ok, 'ok');
        location.href = 'http://127.0.0.1:' + PORT + '/th-disk?token=' + encodeURIComponent(r.access_token) + '&muddat=' + encodeURIComponent(r.expires_in || 3600) + '&holat=' + HOLAT;
      },
      error_callback: function () { xab(T.yop, 'x'); b.disabled = false; }
    });
    b.disabled = false;
    b.onclick = function () { b.disabled = true; tc.requestAccessToken(); };
  }
})();

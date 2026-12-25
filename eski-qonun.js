/* THE HISOBCHI: kodeks va qonunlarning to'liq matni qonun.thehisobchi.uz ga ko'chdi (2026-12-25).
   Eski manzil (…/qonun-soliq-31.html, …/qonun-q12345.html, …/qonun-royxat.html) ochilsa — yangi manzilga o'tkaziladi. Faqat 404 sahifasida ishlaydi. */
(function () {
  var m = location.pathname.match(/^\/(?:(oz|ru|en)\/)?qonun-([a-z0-9-]+?)(?:-(\d+))?\.html$/); if (!m) return;
  var K = {"konstitutsiya": 6445145, "soliq": 4674902, "bojxona": 2876354, "byudjet": 2304138, "fuqarolik-1": 111189, "fuqarolik-2": 180552, "mehnat": 6257288, "yer": 152653, "uy-joy": 106136, "shaharsozlik": 5307951, "suv": 7655343, "havo": 55594, "oila": 104720, "saylov": 4386848, "mjtk": 97664, "jinoyat": 111453, "jinoyat-ijroiya": 163629, "fpk": 3517337, "ipk": 3523891, "jpk": 111460, "msiytk": 3527353}, asos = 'https://qonun.thehisobchi.uz' + (m[1] ? '/' + m[1] : '') + '/', k = m[2], n = m[3], q = new URLSearchParams(location.search).get('m');
  var id = null;
  if (K[k + (n ? '-' + n : '')]) { id = K[k + '-' + n]; }             // «fuqarolik-1», «fuqarolik-2» — kalitning o'zi raqam bilan tugaydi
  else if (K[k]) id = K[k];
  else if (/^q\d+$/.test(k)) id = k.slice(1);
  else if (k === 'royxat') { location.replace(asos + 'qonun'); return; }
  location.replace(id ? asos + id + (q && /^\d{1,4}(-\d{1,2})?$/.test(q) ? '?m=' + q : '') + location.hash : asos);
})();

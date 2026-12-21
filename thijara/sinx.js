// THIjara — Google Disk bilan sinxronlash uchun birlashtirish (2026-12-20, Bratan: «o'zgargan joyiga ustidan yozish kerak»).
// Uch tomonlama birlashtirish: asos (oxirgi sinxron holati), mahalliy (shu qurilma), uzoq (Diskdagi).
// Har bir yozuv (obyekt, shartnoma, shaxs…) id bo'yicha solishtiriladi:
//   faqat bir tomonda o'zgargan bo'lsa — o'sha o'zgarish olinadi (o'chirish ham);
//   ikkala tomonda turlicha o'zgargan bo'lsa — keyinroq saqlangan qurilmaniki olinadi, ikkinchisi «to'qnashuv» sifatida sanaladi.
// Hech narsa bilmasdan yo'qolmaydi: o'chirish faqat boshqa tomonda o'sha yozuv o'zgarmagan bo'lsa qo'llanadi.
(function (root) {
  'use strict';
  var RO = ['shaxslar', 'obyektlar', 'shartnomalar', 'xarajatlar', 'hisoblar', 'otkazmalar'];
  function s(x) { return x === undefined ? undefined : JSON.stringify(x); }
  function xarita(a) { var m = {}; (a || []).forEach(function (x) { if (x && x.id != null) m[x.id] = x; }); return m; }
  // bitta qiymat uchun 3 tomonlama tanlov; lYangi — mahalliy keyinroq saqlanganmi
  function tanla(a, l, r, lYangi, st) {
    var sa = s(a), sl = s(l), sr = s(r);
    if (sl === sr) return l;
    if (sa === sl) { st.olindi++; return r; }
    if (sa === sr) { st.berildi++; return l; }
    st.toqnash++; return lYangi ? l : r;
  }
  function royxat(a, l, r, lYangi, st) {
    var ma = xarita(a), ml = xarita(l), mr = xarita(r), nat = [], bor = {};
    function qosh(id) {
      if (bor[id]) return; bor[id] = 1;
      var v = tanla(ma[id], ml[id], mr[id], lYangi, st);
      if (v !== undefined) nat.push(v);
    }
    (l || []).forEach(function (x) { if (x && x.id != null) qosh(x.id); });
    (r || []).forEach(function (x) { if (x && x.id != null) qosh(x.id); });
    // asosda bo'lib, ikkala tomonda ham yo'q — ikkalasi ham o'chirgan, hech narsa qilinmaydi
    return nat;
  }
  function obyekt(a, l, r, lYangi, st) {   // sozlama: har bir kalit alohida
    a = a || {}; l = l || {}; r = r || {}; var n = {}, k = {};
    Object.keys(l).concat(Object.keys(r)).forEach(function (x) { k[x] = 1; });
    Object.keys(k).forEach(function (x) { var v = tanla(a[x], l[x], r[x], lYangi, st); if (v !== undefined) n[x] = v; });
    return n;
  }
  function birlashtir(asos, mah, uzoq) {
    var st = { olindi: 0, berildi: 0, toqnash: 0 };
    if (!uzoq) return { b: mah, st: st, ozgardi: false };
    if (!asos) asos = {};   // birinchi sinxron: asos yo'q — hamma yozuvlar qo'shiladi, bir xil id'lar to'qnashuvda saqlash vaqti bo'yicha
    var lYangi = String(mah.saqlandi || '') >= String(uzoq.saqlandi || ''), n = {};
    Object.keys(mah).forEach(function (k) { n[k] = mah[k]; });
    RO.forEach(function (k) { n[k] = royxat(asos[k], mah[k], uzoq[k], lYangi, st); });
    n.sozlama = obyekt(asos.sozlama, mah.sozlama, uzoq.sozlama, lYangi, st);
    n.keyingiRaqam = Math.max(Number(mah.keyingiRaqam) || 1, Number(uzoq.keyingiRaqam) || 1);
    // shartnoma raqami takrorlansa (ikki qurilmada bir vaqtda yangi shartnoma) — keyingi qo'shilganiga yangi raqam
    var raq = {}; (n.shartnomalar || []).forEach(function (sh) {
      if (!sh.raqam) return;
      if (raq[sh.raqam] && raq[sh.raqam] !== sh.id) { var m = String(sh.raqam).match(/^(.*?)(\d+)$/); if (m) { sh.raqam = m[1] + String(n.keyingiRaqam).padStart(m[2].length, '0'); n.keyingiRaqam++; st.raqam = (st.raqam || 0) + 1; } }
      raq[sh.raqam] = sh.id;
    });
    var ozgardi = s(n) !== s(mah);
    return { b: n, st: st, ozgardi: ozgardi };
  }
  var Sinx = { birlashtir: birlashtir, RO: RO };
  if (typeof module !== 'undefined') module.exports = Sinx; else root.Sinx = Sinx;
})(this);

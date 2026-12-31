// THIjara — interfeys. Bitta universal kabinet: men berganlar va men olganlar, boşqaruvchi, subijara.
(function () {
  'use strict';
  var H = window.Hisob, M = window.Model, Store = window.Store;
  var B = null;                       // baza
  var S = { bolim: 'bosh', yon: 'hammasi', shYon: 'berdim', ochiq: null, qidir: '' };

  // ---------- yordamchilar ----------
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(t) { return (Number(t || 0) / 100).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/ /g, ' '); }
  function son(v) { var x = String(v == null ? '' : v).replace(/\s/g, '').replace(',', '.'); var n = parseFloat(x); return isNaN(n) ? 0 : n; }
  function sana(s) { if (!s) return 'sanasiz'; var a = s.split('-'); return a[2] + '.' + a[1] + '.' + a[0]; }
  function xabar(m) { var x = $('xabar'); x.textContent = m; x.hidden = false; clearTimeout(xabar.t); xabar.t = setTimeout(function () { x.hidden = true; }, 2600); }
  function saqla(m) { return Store.saqla(B).then(function () { if (m) xabar(m); sinxRej(); try { var h = hisobOl(); if (h && h.belgi) tarifYubor(h.belgi, h.tarif); } catch (e) {} }, function (e) { xabar('Saqlab bo\'lmadi: ' + e.message); }); }
  function shaxs(id) { return B.shaxslar.filter(function (s) { return s.id === id; })[0]; }
  function obyekt(id) { return B.obyektlar.filter(function (o) { return o.id === id; })[0]; }
  function shartnoma(id) { return B.shartnomalar.filter(function (s) { return s.id === id; })[0]; }
  function ism(id) { if (id === 'men') return 'Men'; var s = shaxs(id); return s ? s.fio : 'öçirilgan şaxs'; }
  function ue(x) { return '<bdi data-asl>' + esc(x) + '</bdi>'; }   // foydalanuvçi kiritgan matn: alifbo özgartirmaydi (ism, marka, manzil)
  function onNom(o) { return ue(M.obyektNomi(o)); }
  function turNom(o) { return esc((M.TURLAR[o.tur] || M.TURLAR.boshqa).nom); }
  var HOLAT = { tolangan: ['Tölangan', 'yashil'], qisman: ['Qisman tölangan', 'sariq'], kutilmoqda: ['Kutilmoqda', ''], kechikkan: ['Kechikkan', 'qizil'], 'qisman-kechikkan': ['Qisman, kechikkan', 'qizil'] };
  function pill(h) { var x = HOLAT[h] || [h, '']; return '<span class="pill ' + x[1] + '">' + x[0] + '</span>'; }
  function yonOn(y) { return B.sozlama.yonalish[y] !== false; }
  function faolYon(o) { return yonOn(M.yon(o)); }

  // ---------- kommunal, jarima va boşqa hisoblar ----------
  var HTUR = [['svet', 'Elektr energiya'], ['gaz', 'Gaz'], ['suv', 'Suv'], ['issiq', 'Issiqlik va issiq suv'], ['chiqindi', 'Çiqindi'], ['internet', 'Internet'], ['jarima', 'Jarima (YHXX)'], ['parkovka', 'Avtoturargoh'], ['soliq', 'Mol-mulk soliği'], ['boshqa', 'Boşqa']];
  function htNom(t) { var x = HTUR.filter(function (h) { return h[0] === t; })[0]; return x ? x[1] : t; }
  function hTolanmagan(ob) { return (B.hisoblar || []).filter(function (h) { return !h.tolandi && (!ob || h.obyektId === ob); }); }
  function hZimma(h) {
    if (h.zimma === 'ijarachi') { var sh = B.shartnomalar.filter(function (x) { return x.obyektId === h.obyektId && x.yonalish === 'berdim' && x.holat === 'faol'; })[0]; return 'ijarachi' + (sh ? ': ' + ism(sh.tomon) : ''); }
    return h.zimma === 'ega' ? 'ega: ' + ism((obyekt(h.obyektId) || {}).egasi) : 'men';
  }
  function hJadval(L, obUstun) {
    return '<table><tr><th>Sana</th>' + (obUstun ? '<th>Obyekt</th>' : '') + '<th>Turi</th><th>Kim tölaydi</th><th>Izoh</th><th class="n">Summa</th><th>Holati</th><th></th></tr>' + L.map(function (h) {
      return '<tr><td>' + sana(h.sana) + '</td>' + (obUstun ? '<td><a href="#" data-act="obyektOch" data-id="' + h.obyektId + '">' + onNom(obyekt(h.obyektId) || {}) + '</a></td>' : '') + '<td>' + esc(htNom(h.tur)) + (h.davr ? ' <span class="izoh">(' + esc(h.davr) + ')</span>' : '') + '</td><td>' + esc(hZimma(h)) + '</td><td>' + ue(h.izoh || '') + '</td><td class="n">' + fmt(h.summa) + '</td><td>' + (h.tolandi ? '<span class="pill yashil">Tölangan ' + sana(h.tolandi) + '</span>' : (h.muddat && h.muddat < M.bugun() ? '<span class="pill qizil">Muddati ötgan</span>' : '<span class="pill sariq">Tölanmagan</span>')) + '</td><td style="white-space:nowrap">' + (h.tolandi ? '<button class="btn sm ghost" data-act="hisobQayt" data-id="' + h.id + '">Bekor qiliş</button>' : '<button class="btn sm" data-act="hisobTol" data-id="' + h.id + '">Tölandi</button>') + ' <button class="btn sm ghost" data-act="hisobTahrir" data-id="' + h.id + '">Tahrirlaş</button> <button class="btn sm xavf" data-act="hisobOchir" data-id="' + h.id + '">Öçiriş</button></td></tr>';
    }).join('') + '</table>';
  }
  function hisobForma(h, obId) {
    var o = obyekt(obId || h.obyektId), avto = o && o.tur === 'avto', ijarada = o && bandMi(o);
    h = h || { sana: M.bugun(), tur: avto ? 'jarima' : 'svet', zimma: ijarada ? 'ijarachi' : 'men' };
    och('<h1>' + (h.id ? 'Hisobni tahrirlaş' : 'Kommunal, jarima yoki boşqa hisob') + ' — ' + onNom(o) + '</h1><div class="ustun2">' + sel('tur', 'Turi', HTUR, h.tur) + fld('summa', 'Summa', h.summa ? h.summa / 100 : '', 'text', ' inputmode="decimal"') + fld('sana', 'Hisob (qaror) sanasi', h.sana, 'date') + fld('muddat', 'Tölaş muddati (ixtiyoriy)', h.muddat, 'date') + fld('davr', 'Davr (masalan: noyabr 2026) yoki qaror raqami', h.davr) +
      sel('zimma', 'Kim tölaydi', [['ijarachi', 'Ijarachi'], ['men', 'Men'], ['ega', 'Obyekt egasi']], h.zimma) + '</div>' + fld('izoh', 'Izoh (hisoblagiç körsatkiçi, jarima joyi va h.k.)', h.izoh) +
      '<div class="tugmalar"><button class="btn ghost" data-act="yop">Bekor qiliş</button><button class="btn" data-act="hisobSaqla" data-id="' + (h.id || '') + '" data-ob="' + o.id + '">Saqlaş</button></div>');
  }

  // ---------- navigatsiya ----------
  var BOLIM = [['bosh', 'Bosh sahifa'], ['obyektlar', 'Obyektlar'], ['shartnomalar', 'Şartnomalar'], ['shaxslar', 'Şaxslar'], ['hisobotlar', 'Hisobotlar'], ['sozlama', 'Sozlamalar']];
  function nav() { $('nav').innerHTML = BOLIM.map(function (b) { return '<button data-act="bolim" data-v="' + b[0] + '"' + (S.bolim === b[0] ? ' class="on"' : '') + '>' + b[1] + '</button>'; }).join(''); }
  function chiz() {
    if (!B) { darvoza(); return; }
    nav();
    var f = { bosh: bosh, obyektlar: obyektlar, obyekt: obyektKarta, shartnomalar: shartnomalar, shartnoma: shartnomaKarta, shaxslar: shaxslar, shaxs: shaxsKarta, hisobotlar: hisobotlar, sozlama: sozlama }[S.bolim] || bosh;
    $('ilova').innerHTML = f();
  }
  function ot(bolim, ochiq) { S.bolim = bolim; S.ochiq = ochiq || null; chiz(); window.scrollTo(0, 0); }

  // ---------- bosh sahifa ----------
  function bosh() {
    var x = M.xulosa(B), h = '<h1>' + (B.sozlama.ism ? esc(B.sozlama.ism) + ' — bugungi holat' : 'Bugungi holat') + '</h1>';
    h += sinxEslatma() + zaxiraEslatma();
    h += '<div class="kartalar">' +
      karta('Menga qarzlar (muddati ötgan)', fmt(x.kirimQarz), x.kirimKech.length + ' ta şartnoma', x.kirimQarz ? 'qizil' : '') +
      karta('Bu oy kutilgan kirim', fmt(x.buOyKutilgan), 'jadval bo\'yiça', '') +
      karta('Bu oy tushgan kirim', fmt(x.buOyTushgan), 'kelgan tölovlar', 'yashil') +
      karta('Men tölaşim kerak', fmt(x.chiqimQarz), x.chiqim.length + ' ta (7 kun ichida va kechikkan)', x.chiqimQarz ? 'qizil' : '') + '</div>';
    h += tarifOgoh();
    if (!B.obyektlar.length) h += '<div class="panel"><div class="bosh">Hali obyekt yöq. Avval ijaraga beradigan yoki olgan obyektingizni qöşing (avtomobil, kvartira, bino, texnika…), keyin şartnoma tuzing. <button class="btn sm" data-act="obyektYangi">Obyekt qöşiş</button></div></div>';
    h += royxat('Muddati ötgan tölovlar — kim qança berişi kerak', x.kirimKech, true);
    var ht = hTolanmagan(), htI = ht.filter(function (q) { return q.zimma === 'ijarachi'; }), htM = ht.filter(function (q) { return q.zimma !== 'ijarachi'; });
    if (ht.length) h += '<div class="panel"><h2>Tölanmagan kommunal va jarimalar — ijaraçilar ' + fmt(htI.reduce(function (a, q) { return a + q.summa; }, 0)) + ', men va egalar ' + fmt(htM.reduce(function (a, q) { return a + q.summa; }, 0)) + '</h2>' + hJadval(ht, true) + '</div>';
    h += royxat('7 kun içida tölanadiganlar', x.kirimBugun, false);
    if (x.chiqim.length) h += royxat('Men tölaşim kerak (men olganlar)', x.chiqim, true);
    if (x.muddatlar.length) h += '<div class="panel"><h2>Sug\'urta va texnik körik muddatlari (30 kun içida)</h2><table><tr><th>Obyekt</th><th>Nima</th><th>Muddati</th><th></th></tr>' + x.muddatlar.map(function (m) { return '<tr class="bos" data-act="obyektOch" data-id="' + m.ob.id + '"><td>' + onNom(m.ob) + '</td><td>' + m.nom + '</td><td>' + sana(m.sana) + '</td><td>' + (m.otgan ? '<span class="pill qizil">Muddati ötgan</span>' : '<span class="pill sariq">Yaqinlaşmoqda</span>') + '</td></tr>'; }).join('') + '</table></div>';
    if (x.tugash.length) h += '<div class="panel"><h2>30 kun içida tugaydigan şartnomalar</h2><table><tr><th>Şartnoma</th><th>Obyekt</th><th>Tomon</th><th>Tugaşi</th></tr>' + x.tugash.map(function (t) { return '<tr class="bos" data-act="shOch" data-id="' + t.sh.id + '"><td>' + ue(t.sh.raqam) + '</td><td>' + onNom(t.ob) + '</td><td>' + (t.tomon ? ue(t.tomon.fio) : 'şaxs yöq') + '</td><td>' + sana(t.sana) + '</td></tr>'; }).join('') + '</table></div>';
    return h;
  }
  function karta(i, s, q, cls) { return '<div class="karta ' + cls + '"><div class="i">' + i + '</div><div class="s">' + s + '</div><div class="i">' + q + '</div></div>'; }
  function royxat(t, arr, qarz) {
    if (!arr.length) return '<div class="panel"><h2>' + t + '</h2><div class="bosh">Hozirça yöq.</div></div>';
    return '<div class="panel"><h2>' + t + '</h2><table><tr><th>Şartnoma</th><th>Obyekt</th><th>Tomon</th><th>Telefon</th><th>Keyingi tölov</th><th class="n">' + (qarz ? 'Qarz' : 'Summa') + '</th><th class="n">Keçikiş</th><th></th></tr>' +
      arr.map(function (q) {
        var k = q.h.keyingi, kech = q.h.qatorlar.reduce(function (a, r) { return Math.max(a, r.holat.indexOf('kechikkan') >= 0 ? r.kechikish : 0); }, 0);
        return '<tr class="bos" data-act="shOch" data-id="' + q.sh.id + '"><td>' + ue(q.sh.raqam) + '</td><td>' + onNom(q.ob) + '</td><td>' + (q.tomon ? ue(q.tomon.fio) : 'şaxs yöq') + '</td><td>' + esc(q.tomon && q.tomon.tel || '') + '</td><td>' + (k ? sana(k.sana) : 'tölangan') + '</td><td class="n"><b>' + fmt(qarz ? q.h.qarz : (k ? k.summa - k.tolandi : 0)) + '</b></td><td class="n">' + kech + ' kun</td><td style="white-space:nowrap"><button class="btn sm" data-act="tolovYangi" data-id="' + q.sh.id + '">Tölov</button> <button class="btn sm ghost" data-act="eslatmaMatn" data-id="' + q.sh.id + '">Eslatma</button></td></tr>';
      }).join('') + '</table></div>';
  }

  // ---------- obyektlar ----------
  function yonTablar(joriy, act) {
    var t = [['hammasi', 'Hammasi']].concat(Object.keys(M.YONALISH).filter(yonOn).map(function (k) { return [k, M.YONALISH[k]]; }));
    return '<div class="tablar">' + t.map(function (x) { return '<button data-act="' + act + '" data-v="' + x[0] + '"' + (joriy === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>';
  }
  function bandMi(o) { return B.shartnomalar.filter(function (sh) { return sh.holat === 'faol' && sh.obyektId === o.id && sh.yonalish === 'berdim'; })[0]; }
  function obyektlar() {
    var q = S.qidir.toLowerCase();
    var L = B.obyektlar.filter(function (o) { return faolYon(o) && (S.yon === 'hammasi' || M.yon(o) === S.yon) && (!q || JSON.stringify([o.nom, o.f, ism(o.egasi)]).toLowerCase().indexOf(q) >= 0); });
    var h = '<div class="yuqori"><h1>Obyektlar</h1><input style="max-width:260px" placeholder="Qidiriş: raqam, manzil, ega…" data-inp="qidir" value="' + esc(S.qidir) + '"><button class="btn" data-act="obyektYangi">+ Obyekt</button></div>' + yonTablar(S.yon, 'yonTab');
    if (!L.length) return h + '<div class="panel"><div class="bosh">Obyekt topilmadi.</div></div>';
    return h + '<div class="panel"><table><tr><th>Obyekt</th><th>Turi</th><th>Egasi</th><th>Holati</th><th>Kimda</th></tr>' + L.map(function (o) {
      var sh = bandMi(o), bolak = o.ota ? ' <span class="izoh">(' + onNom(obyekt(o.ota)) + ' bölagi)</span>' : '';
      return '<tr class="bos" data-act="obyektOch" data-id="' + o.id + '"><td>' + ((o.rasmlar || [])[0] ? '<img class="miniat" src="' + o.rasmlar[0] + '" alt="">' : '') + '<b>' + onNom(o) + '</b>' + bolak + '</td><td>' + turNom(o) + '</td><td>' + ue(ism(o.egasi)) + '</td><td>' + (sh ? '<span class="pill yashil">Ijarada</span>' : '<span class="pill">Böş</span>') + '</td><td>' + (sh ? ue(ism(sh.tomon)) : 'hech kimda emas') + '</td></tr>';
    }).join('') + '</table></div>';
  }
  function obyektKarta() {
    var o = obyekt(S.ochiq); if (!o) return '<div class="bosh">Obyekt topilmadi.</div>';
    var t = M.TURLAR[o.tur] || M.TURLAR.boshqa, f = o.f || {}, fo = M.obyektFoyda(B, o.id);
    var h = '<button class="orqaga" data-act="bolim" data-v="obyektlar">← Obyektlar</button><div class="yuqori"><h1>' + onNom(o) + '</h1><button class="btn" data-act="shYangi" data-ob="' + o.id + '">+ Şartnoma</button><button class="btn ghost" data-act="obyektTahrir" data-id="' + o.id + '">Tahrirlaş</button><button class="btn ghost" data-act="bolakYangi" data-id="' + o.id + '">+ Bölak (subijara)</button><button class="btn xavf" data-act="obyektOchir" data-id="' + o.id + '">Öçiriş</button></div>';
    h += '<div class="panel"><div class="malumot"><div><span>Turi</span>' + esc(t.nom) + '</div><div><span>Egasi</span>' + ue(ism(o.egasi)) + (o.egasi !== 'men' ? ' (komissiya ' + (o.komissiya || 0) + '%)' : '') + '</div>' +
      (t.karta ? '' : t.m.map(function (m) { return '<div><span>' + m[1] + '</span>' + (f[m[0]] ? ue(m[2] === 'date' ? sana(f[m[0]]) : f[m[0]]) : '<span class="izoh">kiritilmagan</span>') + '</div>'; }).join('')) +
      '<div><span>Qiymati</span>' + fmt(H.T(o.narx || 0)) + '</div>' + (o.ota ? '<div><span>Asosiy obyekt</span>' + onNom(obyekt(o.ota)) + '</div>' : '') + (o.izoh ? '<div><span>Izoh</span>' + ue(o.izoh) + '</div>' : '') + '</div></div>'
    if (t.karta === 'texpasport') h += '<div class="panel tp-panel">' + tpKarta(o.tur, f, false) + '</div>';
    if ((o.rasmlar || []).length) h += '<div class="panel" style="padding:10px 16px"><div class="rasmlar">' + o.rasmlar.map(function (r, i) { return '<span class="rasmq"><img src="' + r + '" data-act="rasm" alt=""><button class="rasmx" data-act="obRasmOchir" data-id="' + o.id + '" data-i="' + i + '">×</button></span>'; }).join('') + '</div></div>';
    h += '<div class="kartalar">' + karta('Kirim (tölovlar)', fmt(fo.kirim), 'men berganlar bo\'yiça', 'yashil') + karta('Chiqim (ijara haqi)', fmt(fo.chiqim), 'men olganlar bo\'yiça', '') + karta('Xarajatlar', fmt(fo.xarajat), 'ta\'mir, sug\'urta va boşqa', '') + karta('Natija', fmt(fo.foyda), 'kirim − chiqim − xarajat', fo.foyda < 0 ? 'qizil' : 'yashil') + '</div>';
    var shl = B.shartnomalar.filter(function (sh) { return sh.obyektId === o.id; });
    h += '<div class="panel"><h2>Şartnomalar</h2>' + (shl.length ? shJadval(shl) : '<div class="bosh">Şartnoma yöq.</div>') + '</div>';
    var bol = B.obyektlar.filter(function (x) { return x.ota === o.id; });
    if (bol.length) h += '<div class="panel"><h2>Bölaklar (subijara)</h2><table><tr><th>Bölak</th><th>Holati</th><th>Kimda</th></tr>' + bol.map(function (x) { var sh = bandMi(x); return '<tr class="bos" data-act="obyektOch" data-id="' + x.id + '"><td>' + onNom(x) + '</td><td>' + (sh ? '<span class="pill yashil">Ijarada</span>' : '<span class="pill">Böş</span>') + '</td><td>' + (sh ? ue(ism(sh.tomon)) : 'hech kimda emas') + '</td></tr>'; }).join('') + '</table></div>';
    var hl = (B.hisoblar || []).filter(function (x) { return x.obyektId === o.id; }).sort(function (a, b) { return a.sana < b.sana ? 1 : -1; });
    h += '<div class="panel"><div class="qator" style="padding:0 16px"><h2 class="grow">Kommunal, jarimalar va boşqa hisoblar' + (hTolanmagan(o.id).length ? ' — tölanmagan ' + fmt(hTolanmagan(o.id).reduce(function (a, q) { return a + q.summa; }, 0)) : '') + '</h2><button class="btn sm ghost" data-act="hisobYangi" data-id="' + o.id + '">+ Hisob</button></div>' + (hl.length ? hJadval(hl, false) : '<div class="bosh">Kiritilmagan. Svet, gaz, suv hisoblari yoki YHXX jarimasini qöşsangiz, kim tölaşi kerakligi bilan bosh sahifada çiqib turadi.</div>') + '</div>';
    var xl = B.xarajatlar.filter(function (x) { return x.obyektId === o.id; });
    h += '<div class="panel"><div class="qator" style="padding:0 16px"><h2 class="grow">Xarajatlar</h2><button class="btn sm ghost" data-act="xarajatYangi" data-id="' + o.id + '">+ Xarajat</button></div>' + (xl.length ? '<table><tr><th>Sana</th><th>Turi</th><th>Izoh</th><th class="n">Summa</th><th></th></tr>' + xl.map(function (x) { return '<tr><td>' + sana(x.sana) + '</td><td>' + esc(x.tur) + (x.egaHisobidan ? ' <span class="pill">ega hisobidan</span>' : '') + '</td><td>' + ue(x.izoh || '') + '</td><td class="n">' + fmt(x.summa) + '</td><td><button class="btn sm xavf" data-act="xarajatOchir" data-id="' + x.id + '">Öçiriş</button></td></tr>'; }).join('') + '</table>' : '<div class="bosh">Xarajat kiritilmagan.</div>') + '</div>';
    return h;
  }

  // ---------- shartnomalar ----------
  function shJadval(L) {
    return '<table><tr><th>Raqam</th><th>Obyekt</th><th>' + 'Tomon</th><th>Turi</th><th class="n">Oylik</th><th>Keyingi tölov</th><th class="n">Qarz</th><th>Holati</th></tr>' + L.map(function (sh) {
      var h = M.holat(sh), k = h.keyingi, ob = obyekt(sh.obyektId);
      var hol = sh.holat !== 'faol' ? '<span class="pill">' + (sh.holat === 'yakunlangan' ? 'Yakunlangan' : 'Bekor qilingan') + '</span>' : (h.qarz ? '<span class="pill qizil">Qarzdor</span>' : '<span class="pill yashil">Faol</span>');
      return '<tr class="bos" data-act="shOch" data-id="' + sh.id + '"><td>' + ue(sh.raqam) + '<div class="izoh">' + (sh.yonalish === 'berdim' ? 'men berdim' : 'men oldim') + '</div></td><td>' + onNom(ob) + '</td><td>' + ue(ism(sh.tomon)) + '</td><td>' + (sh.tur === 'vikup' ? 'Vikup' : 'Ijara') + '</td><td class="n">' + fmt(sh.jadval && sh.jadval[0] ? sh.jadval[0].summa : 0) + '</td><td>' + (k ? sana(k.sana) : 'hammasi tölangan') + '</td><td class="n">' + fmt(h.qarz) + '</td><td>' + hol + '</td></tr>';
    }).join('') + '</table>';
  }
  function shartnomalar() {
    var q = S.qidir.toLowerCase();
    var L = B.shartnomalar.filter(function (sh) { var ob = obyekt(sh.obyektId); return sh.yonalish === S.shYon && (!ob || faolYon(ob)) && (S.yon === 'hammasi' || (ob && M.yon(ob) === S.yon)) && (!q || JSON.stringify([sh.raqam, ism(sh.tomon), ob && ob.f, ob && ob.nom]).toLowerCase().indexOf(q) >= 0); });
    L.sort(function (a, b) { return (a.holat === 'faol' ? 0 : 1) - (b.holat === 'faol' ? 0 : 1) || (a.raqam < b.raqam ? 1 : -1); });
    var h = '<div class="yuqori"><h1>Şartnomalar</h1><input style="max-width:260px" placeholder="Qidiriş: raqam, ism, davlat raqami…" data-inp="qidir" value="' + esc(S.qidir) + '"><button class="btn" data-act="shYangi">+ Şartnoma</button></div>';
    h += '<div class="tablar"><button data-act="shYon" data-v="berdim"' + (S.shYon === 'berdim' ? ' class="on"' : '') + '>Men berganlar</button><button data-act="shYon" data-v="oldim"' + (S.shYon === 'oldim' ? ' class="on"' : '') + '>Men olganlar</button></div>' + yonTablar(S.yon, 'yonTab');
    return h + '<div class="panel">' + (L.length ? shJadval(L) : '<div class="bosh">Şartnoma topilmadi.</div>') + '</div>';
  }
  function shartnomaKarta() {
    var sh = shartnoma(S.ochiq); if (!sh) return '<div class="bosh">Şartnoma topilmadi.</div>';
    var ob = obyekt(sh.obyektId), h0 = M.holat(sh), g = sh.garov || {};
    var h = '<button class="orqaga" data-act="bolim" data-v="shartnomalar">← Şartnomalar</button><div class="yuqori"><h1>' + ue(sh.raqam) + ' — <a href="#" data-act="obyektOch" data-id="' + (ob ? ob.id : '') + '">' + onNom(ob) + '</a></h1>';
    if (sh.holat === 'faol') h += '<button class="btn" data-act="tolovYangi" data-id="' + sh.id + '">+ Tölov</button><button class="btn ghost" data-act="dalYangi" data-id="' + sh.id + '">+ Dalolatnoma</button><button class="btn ghost" data-act="shYakun" data-id="' + sh.id + '">Yakunlaş</button>' + (sh.tur !== 'vikup' ? '<button class="btn ghost" data-act="shUzayt" data-id="' + sh.id + '">Uzaytiriş</button>' : (h0.qolganJami > 0 ? '<button class="btn ghost" data-act="chegirma" data-id="' + sh.id + '">Chegirma</button>' : ''));
    else h += '<button class="btn ghost" data-act="shQayta" data-id="' + sh.id + '">Qayta faollaştiriş</button>';
    if (sh.tur === 'vikup' && h0.qolganJami <= 0) h += '<button class="btn" data-act="wordEgalik" data-id="' + sh.id + '">Egalikka ötkaziş dalolatnomasi</button>';
    h += '<button class="btn ghost" data-act="shTahrir" data-id="' + sh.id + '">Tahrirlaş</button><button class="btn ghost" data-act="wordSh" data-id="' + sh.id + '">Şartnoma (PDF)</button><button class="btn ghost" data-act="grafikPdf" data-id="' + sh.id + '">Grafik (PDF)</button><button class="btn ghost" data-act="tgOyna" data-id="' + sh.id + '">Telegramga yuboriş</button><button class="btn ghost" data-act="wordAkt" data-id="' + sh.id + '">Soliştiriş dalolatnomasi</button><button class="btn ghost" data-act="chop">Chop etiş</button><button class="btn xavf" data-act="shOchir" data-id="' + sh.id + '">Öçiriş</button></div>';
    h += '<div class="panel"><div class="malumot"><div><span>Yönaliş</span>' + (sh.yonalish === 'berdim' ? 'Men ijaraga berdim' : 'Men ijaraga oldim') + '</div><div><span>' + (sh.yonalish === 'berdim' ? 'Ijarachi' : 'Ijaraga beruvçi') + '</span><a href="#" data-act="shaxsOch" data-id="' + esc(sh.tomon) + '">' + ue(ism(sh.tomon)) + '</a>' + (shaxs(sh.tomon) && shaxs(sh.tomon).tel ? ', ' + esc(shaxs(sh.tomon).tel) : '') + '</div>' +
      '<div><span>Turi</span>' + (sh.tur === 'vikup' ? 'Vikup (ijara keyin egalikka ötadi)' : 'Ijara') + '</div><div><span>Şartnoma sanasi</span>' + sana(sh.sana) + '</div><div><span>Tölov kuni</span>har oyning ' + (sh.tolovKuni || 1) + '-sanasi</div><div><span>Muddat</span>' + (sh.oylar || 0) + ' oy</div>' +
      (sh.tur === 'vikup' ? '<div><span>Narxi</span>' + fmt(H.T(sh.narx)) + '</div><div><span>Boşlanğiç tölov</span>' + fmt(H.T(sh.boshlangich)) + '</div><div><span>Ustama</span>' + (sh.ustamaTuri === 'summa' ? fmt(H.T(sh.ustamaSumma)) : sh.ustamaTuri === 'koef' ? '× ' + String(sh.ustamaKoef).replace('.', ',') + ' baravar' : (sh.ustamaFoiz || 0) + '%') + '</div>' : '') +
      '<div><span>Jami jadval bo\'yiça</span>' + fmt((sh.jadval || []).reduce(function (a, r) { return a + r.summa; }, 0)) + '</div><div><span>Tölangan</span>' + fmt((sh.tolovlar || []).reduce(function (a, t) { return a + t.summa; }, 0)) + '</div><div><span>Qolgan</span><b>' + fmt(h0.qolganJami) + '</b></div><div><span>Muddati ötgan qarz</span><b style="color:var(--late)">' + fmt(h0.qarz) + '</b></div>' + (h0.avans ? '<div><span>Ortiqça tölangan (avans)</span>' + fmt(h0.avans) + '</div>' : '') + ((sh.chegirmalar || []).length ? '<div><span>Çegirma (beruvçi ixtiyori bilan)</span>' + fmt(sh.chegirmalar.reduce(function (a, c) { return a + c.summa; }, 0)) + '</div>' : '') +
      (ob && ob.egasi !== 'men' && sh.yonalish === 'berdim' ? '<div><span>Ko\'rinish</span>Ega ijarachini ' + (sh.korinish && sh.korinish.egaIjarachini === false ? 'körmaydi' : 'köradi') + ', ijarachi egani ' + (sh.korinish && sh.korinish.ijarachiEgani ? 'köradi' : 'körmaydi') + '</div>' : '') + (sh.izoh ? '<div><span>Izoh</span>' + ue(sh.izoh) + '</div>' : '') + '</div></div>';
    var kum = 0;   // har qatorda: şu oygaça jami qolgan qarz (tugma şu summani taklif qiladi)
    h += '<div class="panel"><h2>Tölov jadvali</h2><table><tr><th>#</th><th>Sana</th><th class="n">Summa</th><th class="n">Tölandi</th><th class="n">Qoldi</th><th>Holati</th><th class="n">Keçikiş</th>' + (sh.holat === 'faol' ? '<th></th>' : '') + '</tr>' + h0.qatorlar.map(function (r) { kum += r.summa - r.tolandi; return '<tr><td>' + r.n + '</td><td>' + sana(r.sana) + '</td><td class="n">' + fmt(r.summa) + '</td><td class="n">' + (r.tolovlar && r.tolovlar.length ? r.tolovlar.map(function (t) { return '<div class="tq-t">+' + fmt(t.summa) + ' <small>' + sana(t.sana) + '</small></div>'; }).join('') : fmt(0)) + '</td><td class="n">' + (r.summa - r.tolandi > 0 ? (r.tolandi > 0 ? '<b class="tq-q">−' + fmt(r.summa - r.tolandi) + '</b>' : fmt(r.summa - r.tolandi)) : fmt(0)) + '</td><td>' + pill(r.holat) + '</td><td class="n">' + (r.kechikish || 0) + ' kun</td>' +
      (sh.holat === 'faol' ? '<td class="n">' + (r.summa - r.tolandi > 0 ? '<button class="btn sm" data-act="tolovQator" data-id="' + sh.id + '" data-s="' + kum + '" title="Şu oygaça qolgan qarz: ' + fmt(kum) + '">Tölov qiliş</button>' : '') + '</td>' : '') + '</tr>'; }).join('') + '</table>' +
      '<div class="izoh" style="padding:8px 16px">Tölov eng eski tölanmagan oydan boşlab yopiladi: kam berilsa — qolgani «Qoldi»da minus bilan turadi, köp berilsa — ortiği keyingi oyga ötadi.</div></div>';
    var tl = (sh.tolovlar || []).slice().sort(function (a, b) { return a.sana < b.sana ? 1 : -1; });
    h += '<div class="panel"><h2>Tölovlar</h2>' + (tl.length ? '<table><tr><th>Sana</th><th>Usul</th><th>Izoh</th><th class="n">Summa</th><th></th></tr>' + tl.map(function (t) { return '<tr><td>' + sana(t.sana) + '</td><td>' + esc({ naqd: 'naqd', karta: 'karta', bank: 'bank ötkazmasi', click: 'elektron hamyon', boshqa: 'boşqa' }[t.usul] || t.usul || '') + '</td><td>' + ue(t.izoh || '') + (t.tarix && t.tarix.length ? ' <small class="tq-tah" title="' + esc(t.tarix.map(function (x) { return 'Oldin: ' + sana(x.sana) + ', ' + fmt(x.summa) + ' (özgartirildi ' + vaqtYoz(x.vaqt) + ')'; }).join('\n')) + '">tahrirlangan</small>' : '') + '</td><td class="n">' + fmt(t.summa) + '</td><td style="white-space:nowrap"><button class="btn sm ghost" data-act="tolovTahrir" data-sh="' + sh.id + '" data-id="' + t.id + '">Tahrirlaş</button> <button class="btn sm ghost" data-act="wordKv" data-sh="' + sh.id + '" data-id="' + t.id + '">Kvitansiya</button> <button class="btn sm xavf" data-act="tolovOchir" data-sh="' + sh.id + '" data-id="' + t.id + '">Öçiriş</button></td></tr>'; }).join('') + '</table>' : '<div class="bosh">Hali tölov kelmagan.</div>') + '</div>';
    h += '<div class="panel"><div class="qator" style="padding:0 16px"><h2 class="grow">Garov puli (zalog)</h2><button class="btn sm ghost" data-act="garovAmal" data-id="' + sh.id + '" data-v="ushlandi">Uşlab qoliş</button><button class="btn sm ghost" data-act="garovAmal" data-id="' + sh.id + '" data-v="qaytarildi">Qaytariş</button></div><div class="malumot"><div><span>Olingan</span>' + fmt(g.summa || 0) + '</div><div><span>Uşlab qolingan</span>' + fmt((g.ushlandi || []).reduce(function (a, x) { return a + x.summa; }, 0)) + '</div><div><span>Qaytarilgan</span>' + fmt((g.qaytarildi || []).reduce(function (a, x) { return a + x.summa; }, 0)) + '</div><div><span>Qoldiq</span><b>' + fmt(M.garovQoldiq(sh)) + '</b></div></div>' +
      ((g.ushlandi || []).length ? '<div class="bosh">' + g.ushlandi.map(function (x) { return sana(x.sana) + ' — ' + fmt(x.summa) + ': ' + esc(x.sabab || ''); }).join('<br>') + '</div>' : '') + '</div>';
    var dl = sh.dalolatnomalar || [];
    h += '<div class="panel"><h2>Topşiriş-qabul dalolatnomalari</h2>' + (dl.length ? dl.map(function (d) { return '<div style="padding:8px 16px;border-bottom:1px solid #eeeee2"><b>' + (d.tur === 'qaytarildi' ? 'Qaytarib olindi' : 'Topşirildi') + '</b> — ' + sana(d.sana) + (d.km ? ', yurgan masofa: ' + esc(d.km) + ' km' : '') + (d.hisoblagich ? ', hisoblagiç: ' + esc(d.hisoblagich) : '') + (d.izoh ? '<div class="izoh">' + ue(d.izoh) + '</div>' : '') + '<div class="rasmlar">' + (d.rasmlar || []).map(function (r, i) { return '<img src="' + r + '" data-act="rasm" data-sh="' + sh.id + '" data-d="' + d.id + '" data-i="' + i + '" alt="">'; }).join('') + '</div><button class="btn sm ghost" style="margin-top:6px" data-act="wordDal" data-sh="' + sh.id + '" data-id="' + d.id + '">Dalolatnoma (PDF)</button> <button class="btn sm xavf" style="margin-top:6px" data-act="dalOchir" data-sh="' + sh.id + '" data-id="' + d.id + '">Öçiriş</button></div>'; }).join('') : '<div class="bosh">Dalolatnoma yöq. Obyektni berişda va qaytarib olişda holatini rasmlar bilan qayd eting — nizo çiqsa, dalil böladi.</div>') + '</div>';
    return h;
  }

  // ---------- shaxslar ----------
  function shaxslar() {
    var q = S.qidir.toLowerCase(), L = B.shaxslar.filter(function (s) { return !q || JSON.stringify(s).toLowerCase().indexOf(q) >= 0; });
    var h = '<div class="yuqori"><h1>Şaxslar</h1><input style="max-width:260px" placeholder="Qidiriş: ism, telefon…" data-inp="qidir" value="' + esc(S.qidir) + '"><button class="btn" data-act="shaxsYangi">+ Şaxs</button></div>';
    if (!L.length) return h + '<div class="panel"><div class="bosh">Hali heç kim kiritilmagan. Ijaraçilar, ijaraga beruvçilar va siz boşqaradigan obyektlarning egalari şu yerda turadi.</div></div>';
    return h + '<div class="panel"><table><tr><th>F.I.Ş. / nomi</th><th>Telefon</th><th>Kimligi</th><th class="n">Menga qarzi</th></tr>' + L.map(function (s) {
      var rol = [], qarz = 0;
      B.shartnomalar.forEach(function (sh) { if (sh.tomon !== s.id) return; rol.push(sh.yonalish === 'berdim' ? 'ijarachi' : 'ijaraga beruvçi'); if (sh.yonalish === 'berdim' && sh.holat === 'faol') qarz += M.holat(sh).qarz; });
      if (B.obyektlar.some(function (o) { return o.egasi === s.id; })) rol.push('ega (men boşqaraman)');
      rol = rol.filter(function (x, i) { return rol.indexOf(x) === i; });
      return '<tr class="bos" data-act="shaxsOch" data-id="' + s.id + '"><td><b>' + ue(s.fio) + '</b></td><td>' + esc(s.tel || '') + '</td><td>' + (rol.join(', ') || 'bog\'lanmagan') + '</td><td class="n">' + fmt(qarz) + '</td></tr>';
    }).join('') + '</table></div>';
  }
  function shaxsKarta() {
    var s = shaxs(S.ochiq); if (!s) return '<div class="bosh">Şaxs topilmadi.</div>';
    var h = '<button class="orqaga" data-act="bolim" data-v="shaxslar">← Şaxslar</button><div class="yuqori"><h1>' + ue(s.fio) + '</h1><button class="btn ghost" data-act="shaxsTahrir" data-id="' + s.id + '">Tahrirlaş</button><button class="btn xavf" data-act="shaxsOchir" data-id="' + s.id + '">Öçiriş</button></div>';
    h += '<div class="panel"><div class="malumot"><div><span>Telefon</span>' + esc(s.tel || 'kiritilmagan') + '</div><div><span>Qöşimça telefon</span>' + esc(s.tel2 || 'kiritilmagan') + '</div><div><span>JŞŞIR / STIR</span>' + esc(s.pinfl || 'kiritilmagan') + '</div><div><span>Pasport</span>' + esc(s.pasport || 'kiritilmagan') + '</div><div><span>Manzil</span>' + ue(s.manzil || 'kiritilmagan') + '</div>' + (s.izoh ? '<div><span>Iç izoh (faqat sizga körinadi)</span>' + esc(s.izoh) + '</div>' : '') + '</div></div>';
    var shl = B.shartnomalar.filter(function (sh) { return sh.tomon === s.id; });
    h += '<div class="panel"><h2>Şartnomalar</h2>' + (shl.length ? shJadval(shl) : '<div class="bosh">Şartnoma yöq.</div>') + '</div>';
    if (B.obyektlar.some(function (o) { return o.egasi === s.id; })) h += egaBlok(s.id);
    return h;
  }
  function egaBlok(egaId) {
    var r = M.egaHisobot(B, egaId), ot = (B.otkazmalar || []).filter(function (x) { return x.shaxsId === egaId; });
    return '<div class="panel"><div class="qator" style="padding:0 16px"><h2 class="grow">Boşqaruv hisoboti — ' + ue(ism(egaId)) + ' obyektlari (' + r.obyektlar.length + ' ta)</h2><button class="btn sm ghost" data-act="otkazmaYangi" data-id="' + egaId + '">+ Egaga ötkazma</button></div>' +
      '<div class="malumot"><div><span>Ijarachilardan yig\'ildi</span>' + fmt(r.tushum) + '</div><div><span>Mening komissiyam</span>' + fmt(r.komissiya) + '</div><div><span>Ega hisobidan xarajatlar</span>' + fmt(r.xarajat) + '</div><div><span>Egaga ötkazildi</span>' + fmt(r.otkazildi) + '</div><div><span>Egaga berilişi kerak</span><b>' + fmt(r.qoldiq) + '</b></div></div>' +
      (ot.length ? '<table><tr><th>Ötkazma sanasi</th><th>Izoh</th><th class="n">Summa</th><th></th></tr>' + ot.map(function (x) { return '<tr><td>' + sana(x.sana) + '</td><td>' + ue(x.izoh || '') + '</td><td class="n">' + fmt(x.summa) + '</td><td><button class="btn sm xavf" data-act="otkazmaOchir" data-id="' + x.id + '">Öçiriş</button></td></tr>'; }).join('') + '</table>' : '') + '</div>';
  }

  // ---------- hisobotlar ----------
  function hisobotlar() {
    var h = '<div class="yuqori"><h1>Hisobotlar</h1><button class="btn ghost" data-act="excel">Excel\'ga çiqariş</button></div>', egalar = B.shaxslar.filter(function (s) { return B.obyektlar.some(function (o) { return o.egasi === s.id; }); });
    // Oylar bo'yiça pul oqimi: kutilgan va haqiqiy kirim/çiqim (2 oy oldin — 9 oy keyin)
    var bug = M.bugun(), oylar = [];
    for (var oi = -2; oi <= 9; oi++) { var d0 = new Date(Number(bug.slice(0, 4)), Number(bug.slice(5, 7)) - 1 + oi, 1); oylar.push(d0.getFullYear() + '-' + String(d0.getMonth() + 1).padStart(2, '0')); }
    var OQ = {}; oylar.forEach(function (m) { OQ[m] = { kk: 0, tk: 0, kc: 0, tc: 0 }; });
    B.shartnomalar.forEach(function (sh) {
      if (sh.holat === 'bekor') return; var ber = sh.yonalish === 'berdim';
      (sh.jadval || []).forEach(function (r) { var m = (r.sana || '').slice(0, 7); if (OQ[m]) OQ[m][ber ? 'kk' : 'kc'] += r.summa; });
      (sh.tolovlar || []).forEach(function (t) { var m = (t.sana || '').slice(0, 7); if (OQ[m]) OQ[m][ber ? 'tk' : 'tc'] += t.summa; });
    });
    var OYN = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
    h += '<div class="panel"><h2>Oylar böyiça pul oqimi</h2><table><tr><th>Oy</th><th class="n">Kutilgan kirim</th><th class="n">Tuşgan kirim</th><th class="n">Kutilgan çiqim</th><th class="n">Tölangan çiqim</th><th class="n">Kutilgan sof natija</th></tr>' + oylar.map(function (m) {
      var o = OQ[m], joriy = m === bug.slice(0, 7);
      return '<tr' + (joriy ? ' style="background:#eef4f5;font-weight:600"' : '') + '><td>' + OYN[Number(m.slice(5)) - 1] + ' ' + m.slice(0, 4) + '</td><td class="n">' + fmt(o.kk) + '</td><td class="n">' + fmt(o.tk) + '</td><td class="n">' + fmt(o.kc) + '</td><td class="n">' + fmt(o.tc) + '</td><td class="n"><b style="color:' + (o.kk - o.kc < 0 ? 'var(--late)' : 'inherit') + '">' + fmt(o.kk - o.kc) + '</b></td></tr>';
    }).join('') + '</table><div class="bosh">Kutilgan summalar — şartnomalar jadvali bo\'yiça, tuşgan va tölangan — haqiqatda kiritilgan tölovlar bo\'yiça.</div></div>';
    var sub = M.subijara(B);
    h += '<div class="panel"><h2>Subijara foydasi (oylik)</h2>' + (sub.length ? '<table><tr><th>Asosiy obyekt</th><th class="n">Bölaklar</th><th class="n">Ijarada</th><th class="n">Böş</th><th class="n">Men tölayman</th><th class="n">Menga tölaşadi</th><th class="n">Farqi</th></tr>' + sub.map(function (x) { return '<tr class="bos" data-act="obyektOch" data-id="' + x.ota.id + '"><td>' + onNom(x.ota) + '</td><td class="n">' + x.bolalar + '</td><td class="n">' + x.band + '</td><td class="n">' + x.bosh + '</td><td class="n">' + fmt(x.chiqim) + '</td><td class="n">' + fmt(x.kirim) + '</td><td class="n"><b style="color:' + (x.foyda < 0 ? 'var(--late)' : 'var(--ok)') + '">' + fmt(x.foyda) + '</b></td></tr>'; }).join('') + '</table><div class="bosh">Farq musbat bölsa — öz qismingiz tekinga tuşadi va ustiga foyda qoladi.</div>' : '<div class="bosh">Subijara yöq. Olgan obyektingizni bölaklarga ajratib berganingizda (obyekt kartasida «+ Bölak») şu yerda hisob çiqadi.</div>') + '</div>';
    h += '<div class="panel"><h2>Boşqaruvdagi obyektlar egalari bilan hisob</h2>' + (egalar.length ? '<table><tr><th>Ega</th><th class="n">Obyektlar</th><th class="n">Yig\'ildi</th><th class="n">Komissiya</th><th class="n">Xarajat</th><th class="n">Ötkazildi</th><th class="n">Berilişi kerak</th></tr>' + egalar.map(function (s) { var r = M.egaHisobot(B, s.id); return '<tr class="bos" data-act="shaxsOch" data-id="' + s.id + '"><td>' + ue(s.fio) + '</td><td class="n">' + r.obyektlar.length + '</td><td class="n">' + fmt(r.tushum) + '</td><td class="n">' + fmt(r.komissiya) + '</td><td class="n">' + fmt(r.xarajat) + '</td><td class="n">' + fmt(r.otkazildi) + '</td><td class="n"><b>' + fmt(r.qoldiq) + '</b></td></tr>'; }).join('') + '</table>' : '<div class="bosh">Boşqa odamlarning obyektlarini boşqarmayapsiz. Obyekt qöşişda «Egasi» qatorida boşqa şaxsni tanlasangiz, şu hisobot çiqadi.</div>') + '</div>';
    var obs = B.obyektlar.filter(faolYon);
    h += '<div class="panel"><h2>Obyektlar bo\'yiça natija</h2>' + (obs.length ? '<table><tr><th>Obyekt</th><th class="n">Kirim</th><th class="n">Chiqim</th><th class="n">Xarajat</th><th class="n">Natija</th></tr>' + obs.map(function (o) { var r = M.obyektFoyda(B, o.id); return '<tr class="bos" data-act="obyektOch" data-id="' + o.id + '"><td>' + onNom(o) + '</td><td class="n">' + fmt(r.kirim) + '</td><td class="n">' + fmt(r.chiqim) + '</td><td class="n">' + fmt(r.xarajat) + '</td><td class="n"><b>' + fmt(r.foyda) + '</b></td></tr>'; }).join('') + '</table>' : '<div class="bosh">Obyekt yöq.</div>') + '</div>';
    return h;
  }

  // ---------- sozlamalar ----------
  function sozlama() {
    var s = B.sozlama;
    return '<h1>Sozlamalar</h1><div class="panel" style="padding:14px 16px"><label class="m"><span>Interfeys tili</span><select data-til>' + [['uz', 'Özbekça'], ['kiril', 'Ўзбекча'], ['ru', 'Русский'], ['en', 'English']].map(function (t) { return '<option value="' + t[0] + '"' + ((window.THtil || 'uz') === t[0] ? ' selected' : '') + ' data-asl>' + t[1] + '</option>'; }).join('') + '</select></label></div><div class="panel" style="padding:14px 16px"><label class="m"><span>Ismingiz yoki korxona nomi (bosh sahifada körinadi)</span><input data-soz="ism" value="' + esc(s.ism) + '"></label>' +
      rekvizitBlok() +
      '<label class="m"><span>Vikupda standart yaxlitlaş qadami</span><select data-soz="qadam">' + [1, 10, 100, 1000, 10000].map(function (q) { return '<option value="' + q + '"' + (Number(s.qadam) === q ? ' selected' : '') + '>' + q.toLocaleString('ru-RU').replace(/ /g, ' ') + '</option>'; }).join('') + '</select></label>' +
      '<div class="izoh" style="margin:6px 0">Qaysi yönalişlar bilan işlaysiz? Keraksizlari yaşiriladi (ma\'lumotlar öçmaydi).</div>' + Object.keys(M.YONALISH).map(function (k) { return '<label class="ch"><input type="checkbox" data-yon="' + k + '"' + (yonOn(k) ? ' checked' : '') + '> ' + M.YONALISH[k] + '</label>'; }).join('') + '</div>' +
      '<div class="panel" style="padding:14px 16px"><h2 style="margin:0 0 6px">Zaxira nusxa</h2><div class="izoh" style="margin-bottom:10px">Barça ma\'lumot ' + (Store.turi === 'fayl' ? 'kompyuteringizda' : 'şu qurilmada') + ' saqlanadi. Telefon almaşsa yoki kompyuter buzilsa yöqolmasligi uçun vaqti-vaqti bilan zaxira oling.</div><div class="qator"><button class="btn" data-act="zaxiraOl">Zaxira nusxa oliş</button><button class="btn ghost" data-act="zaxiraTg" data-matn="Telegramga zaxira">Telegramga zaxira</button><button class="btn ghost" data-act="qollanma">Foydalanuvçi qöllanmasi</button><label class="btn ghost" style="display:inline-block">Zaxiradan tiklaş<input type="file" accept=".json,application/json" data-fayl="tiklash" hidden></label></div>' + (B.saqlandi ? '<div class="izoh" style="margin-top:8px">Oxirgi saqlaş: ' + vaqtYoz(B.saqlandi) + '</div>' : '') +
        diskPanel() + '</div>';
  }

  // ---------- Google Disk zaxirasi (2026-12-19): foydalanuvçi xohlasa — zaxira uning öz Google Diskiga saqlanadi.
  // Ruxsat faqat drive.file: dastur Diskda faqat özi yaratgan faylni köradi. Kalit 1 soatlik, faqat xotirada turadi (bazaga yozilmaydi).
  var DISK_CID = '1064358932314-qc3e0l8lvp3hfjefqek4b7v50c7ajr06.apps.googleusercontent.com', DISK_SC = 'https://www.googleapis.com/auth/drive.file', DISK = null, DISK_BAND = false;
  function vaqtYoz(iso) {   // ISO (UTC) vaqtni şu kompyuterning mahalliy vaqtida: kk.oo.yyyy ss:dd
    var d = new Date(iso); if (isNaN(d)) return ''; var n = function (x) { return (x < 10 ? '0' : '') + x; };
    return n(d.getDate()) + '.' + n(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + n(d.getHours()) + ':' + n(d.getMinutes());
  }
  // Zaxira eslatmasi (2026-12-19): ma'lumot bor, lekin 7 kundan beri zaxira (fayl yoki Google Disk) olinmagan bölsa — bosh sahifada yumşoq eslatma
  function zaxiraVaqt() { var v = [diskHol().vaqt]; try { v.push(localStorage.getItem('thZaxiraFayl' + (Store.hisob || ''))); v.push(localStorage.getItem('thZaxiraTg' + (Store.hisob || ''))); } catch (e) {} v = v.filter(Boolean).sort(); return v.length ? v[v.length - 1] : ''; }
  function zaxiraEslatma() {
    if (!((B.shartnomalar || []).length || (B.obyektlar || []).length)) return '';
    try { if ((localStorage.getItem('thZaxiraEslat' + (Store.hisob || '')) || '') > new Date().toISOString()) return ''; } catch (e) {}
    var v = zaxiraVaqt(), kun = v ? Math.floor((Date.now() - new Date(v).getTime()) / 86400000) : -1;
    if (kun >= 0 && kun < 7) return '';
    return '<div class="panel" style="padding:12px 16px;border-left:4px solid #c9a227"><b>' + (kun < 0 ? 'Ma\'lumotlaringizning zaxira nusxasi hali olinmagan' : 'Oxirgi zaxira ' + kun + ' kun oldin olingan') + '</b>' +
      '<div class="izoh" style="margin:4px 0 10px">Kompyuter buzilsa yoki almaşsa ma\'lumot yöqolmasligi uçun zaxira oling — bir tugma bilan.</div><div class="qator">' +
      (diskMumkin() ? '<button class="btn" data-act="diskSaqla"' + (DISK_BAND ? ' disabled' : '') + '>Google Diskka saqlaş</button><button class="btn ghost" data-act="zaxiraOl">Faylga saqlaş</button>' : '<button class="btn" data-act="zaxiraOl">Zaxira nusxa oliş</button>') +
      '<button class="btn ghost" data-act="zaxiraTg" data-matn="Telegramga">Telegramga</button><button class="btn ghost" data-act="zaxiraKeyin">Keyinroq</button></div></div>';
  }
  function diskVeb() { return !(window.thBaza && window.thBaza.diskKir) && /(^|\.)thehisobchi\.uz$/.test(location.hostname); }
  function diskMumkin() { return !!(window.thBaza && window.thBaza.diskKir) || diskVeb(); }
  function diskNom() { return 'THIjara zaxira' + (Store.hisob ? ' ' + Store.hisob : '') + '.json'; }
  function diskHol() { try { return JSON.parse(localStorage.getItem('thDisk' + (Store.hisob || '')) || 'null') || {}; } catch (e) { return {}; } }
  function diskHolQoy(v) { try { localStorage.setItem('thDisk' + (Store.hisob || ''), JSON.stringify(v)); } catch (e) {} }
  function gsiYukla() {
    if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
    if (gsiYukla.p) return gsiYukla.p;
    gsiYukla.p = new Promise(function (ok, no) { var sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true; sc.onload = function () { ok(); }; sc.onerror = function () { gsiYukla.p = null; no(new Error('Google bilan bog\'lanib bölmadi')); }; document.head.appendChild(sc); });
    return gsiYukla.p;
  }
  function diskPanel() {
    if (!diskMumkin()) return '';
    if (diskVeb()) gsiYukla().catch(function () {});   // tugma bosilganda Google oynasi darhol oçilişi uçun oldindan yuklanadi
    var h = diskHol(), sx = sinxHol(), yoq = sinxYoqmi(), d = diskHisob(), kir = !!(hisobOl() && hisobOl().belgi);
    return '<div data-sinx style="border-top:1px solid var(--chiziq, #e3e3d6);margin-top:14px;padding-top:12px"><h3 style="margin:0 0 6px;font-size:15px">Google Disk</h3>' +
      '<label class="sinx-ch"><input type="checkbox" data-act="sinxYoq"' + (yoq ? ' checked' : '') + (kir ? '' : ' disabled') + '><span><b>Avtomatik sinxronlaş — barça dasturlarda</b><br>' + (kir ? 'Bitta sozlama: THE HISOBCHI hisobingizda saqlanadi va THE HISOBCHI Ijara, Tax, kabinetda — hamma kompyuterda amal qiladi. Özgarişlar Google Diskingizdagi «THE HISOBCHI» papkasiga özi yoziladi; boşqa kompyuterda hisobingizga kirsangiz, hammasi özi keladi. Özgargan yozuvlar ustidan yoziladi — heç narsa bilmasdan öçmaydi.' : 'Yoqiş uçun yuqori öng burçakdan THE HISOBCHI hisobingizga kiring.') + '</span></label>' +
      (yoq && d.tayyor && !d.ulangan ? '<div class="sinx-pl" style="margin:8px 0"><div><b>Google Diskni bir marta ulang</b><div class="izoh">Kabinetda «Google Diskni ulaş»ni bir marta bossangiz, dasturlar Google ruxsatini qayta söramaydi.</div></div><button class="btn" data-act="diskUlaKab">Ulaş</button></div>' : '') +
      (yoq ? '<div class="izoh" style="margin:6px 0 10px">' + (sx.vaqt ? 'Oxirgi sinxron: <b>' + vaqtYoz(sx.vaqt) + '</b>' + (sx.olindi ? ' · Diskdan ' + sx.olindi + ' ta özgariş olindi' : '') : 'Hali sinxronlanmagan') + (sx.xato ? ' · <span style="color:var(--late)">' + esc(sx.xato) + '</span>' : '') + (!sinxTokenBor() && sx.vaqt && !d.ulangan ? ' · keyingi sinxronda Google ruxsati söraladi' : '') + '</div>' +
        '<div class="qator"><button class="btn" data-act="sinxHozir"' + (DISK_BAND || SINX_ISH ? ' disabled' : '') + '>' + (SINX_ISH ? 'Sinxronlanmoqda…' : 'Hozir sinxronlaş') + '</button><button class="btn ghost" data-act="diskTikla"' + (DISK_BAND ? ' disabled' : '') + '>Diskdagi nusxa bilan to\'liq almaştiriş</button></div>'
      : '<div class="izoh" style="margin:6px 0 10px">Yoqilmasa ham, bir martalik zaxira olsa böladi: THE HISOBCHI Ijara Diskingizda faqat özi yaratgan «' + diskNom() + '» faylini köradi, boşqa fayllaringizga tegmaydi.</div>' +
        '<div class="qator"><button class="btn" data-act="diskSaqla"' + (DISK_BAND ? ' disabled' : '') + '>Google Diskka saqlaş</button><button class="btn ghost" data-act="diskTikla"' + (DISK_BAND ? ' disabled' : '') + '>Google Diskdan tiklaş</button></div>' +
        (h.vaqt ? '<div class="izoh" style="margin-top:8px">Diskka oxirgi saqlaş: ' + vaqtYoz(h.vaqt) + '</div>' : '')) +
      (DISK_BAND && window.thBaza && window.thBaza.diskBekor ? '<div class="qator" style="margin-top:8px"><button class="btn ghost" data-act="diskBekor">Bekor qiliş</button></div>' : '') +
      (DISK_BAND ? '<div class="izoh" style="margin-top:8px">Brauzerda Google ruxsatini kutyapmiz…</div>' : '') + '</div>';
  }
  function diskHisob() { var h = hisobOl(); return (h && h.disk) || {}; }
  function sinxYoqmi() { return !!diskHisob().sinx; }   // hisobdagi umumiy sozlama (kabinet, THIjara, THTax — bitta)
  function serverToken() {   // Disk kabinetda ulangan bölsa — Google oynasisiz, serverdan
    var h = hisobOl(); if (!h || !h.belgi || !diskHisob().ulangan) return Promise.resolve(null);
    return apiSor('/hisob/disk-token', null, h.belgi).then(function (j) {
      if (j && j.token) { DISK = { token: j.token, gacha: Date.now() + (Number(j.muddat) || 3000) * 1000 }; return j.token; }
      if (j && j.ulangan === false) { var hh = hisobOl(); if (hh && hh.disk) { hh.disk.ulangan = false; hisobQoy(hh); } }
      return null;
    }, function () { return null; });
  }
  function diskToken(jim) {
    if (DISK && DISK.gacha > Date.now() + 60000) return Promise.resolve(DISK.token);
    return serverToken().then(function (t) { if (t) return t; if (jim) throw new Error('Google Disk ulanmagan'); return diskTokenEski(); });
  }
  function diskTokenEski() {
    if (window.thBaza && window.thBaza.diskKir) {
      xabar('Brauzerda Google ruxsati oçildi — ruxsat bering, keyin dastur özi davom etadi');
      var hint = ((hisobOl() || {}).hisob || {}).email || '';
      return window.thBaza.diskKir(hint).then(function (r) {
        if (!r || !r.token) throw new Error(r && r.xato === 'bekor' ? 'Bekor qilindi' : r && r.xato === 'muddat' ? 'Google ruxsati kutilgan vaqtda kelmadi' : 'Google ruxsati olinmadi');
        DISK = { token: r.token, gacha: Date.now() + r.muddat * 1000 }; return r.token;
      });
    }
    return gsiYukla().then(function () {
      return new Promise(function (ok, no) {
        var hintV = ((hisobOl() || {}).hisob || {}).email || '';
        google.accounts.oauth2.initTokenClient({ client_id: DISK_CID, scope: DISK_SC, hint: hintV || undefined,
          callback: function (r) { if (r && r.access_token) { DISK = { token: r.access_token, gacha: Date.now() + (Number(r.expires_in) || 3600) * 1000 }; ok(r.access_token); } else no(new Error('Google ruxsati berilmadi')); },
          error_callback: function () { no(new Error('Google oynasi yopildi')); } }).requestAccessToken();
      });
    });
  }
  function diskSorov(usul, url, sarlavha, tana) {
    if (window.thBaza && window.thBaza.diskSorov) return window.thBaza.diskSorov(usul, url, sarlavha, tana).then(function (r) { if (r.xato) throw new Error('Internet bilan bog\'lanib bölmadi'); return r; });
    return fetch(url, { method: usul, headers: sarlavha, body: usul === 'GET' ? undefined : tana }).then(function (r) { return r.text().then(function (t) { return { kod: r.status, matn: t }; }); });
  }
  function diskJson(r) { try { return JSON.parse(r.matn || '{}'); } catch (e) { return {}; } }
  function diskTop(tok) {   // avval saqlangan fayl (id) yoki Diskdan nomi böyiça (faqat dastur özi yaratganlari körinadi)
    var A = { authorization: 'Bearer ' + tok }, h = diskHol();
    var izla = function () {
      var q = encodeURIComponent("name = '" + diskNom().replace(/'/g, "\\'") + "' and trashed = false");
      return diskSorov('GET', 'https://www.googleapis.com/drive/v3/files?q=' + q + '&orderBy=modifiedTime desc&pageSize=1&fields=files(id,modifiedTime)', A).then(function (r) {
        if (r.kod === 401) throw diskEskirdi(); if (r.kod !== 200) throw new Error('Google Disk javob bermadi (' + r.kod + ')');
        var f = (diskJson(r).files || [])[0]; return f ? { id: f.id, vaqt: f.modifiedTime } : null;
      });
    };
    if (!h.id) return izla();
    return diskSorov('GET', 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(h.id) + '?fields=id,modifiedTime,trashed', A).then(function (r) {
      if (r.kod === 401) throw diskEskirdi(); var j = diskJson(r);
      return r.kod === 200 && !j.trashed ? { id: j.id, vaqt: j.modifiedTime } : izla();
    });
  }
  function diskEskirdi() { DISK = null; return new Error('Google ruxsati eskirdi — tugmani qayta bosing'); }
  function diskIsh(f) { if (DISK_BAND) return; DISK_BAND = true; chiz(); diskToken().then(f).catch(function (e) { xabar(e.message); }).then(function () { DISK_BAND = false; chiz(); }); }
  function diskTiklaIsh(tok) {
    return diskTop(tok).then(function (f) {
      if (!f) throw new Error('Google Diskingizda THE HISOBCHI Ijara zaxirasi topilmadi — avval «Google Diskka saqlaş»ni bosing');
      return diskSorov('GET', 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(f.id) + '?alt=media', { authorization: 'Bearer ' + tok }).then(function (r) {
        if (r.kod === 401) throw diskEskirdi(); if (r.kod !== 200) throw new Error('Zaxirani Diskdan öqib bölmadi (' + r.kod + ')');
        var nb = Store.import(r.matn), vaqt = f.vaqt ? vaqtYoz(f.vaqt) : '';
        diskHolQoy({ id: f.id, vaqt: diskHol().vaqt || f.vaqt });
        setTimeout(function () {
          tasdiq('Hozirgi ma\'lumotlar Google Diskdagi zaxira' + (vaqt ? ' (' + vaqt + ' holati)' : '') + ' bilan almaştiriladi. Davom etamizmi?', function () { B = nb; saqla('Google Diskdagi zaxiradan tiklandi'); yop(); ot('bosh'); });
          $('oyna').querySelector('[data-act="tasdiqOk"]').textContent = 'Ha, tiklaş';
        }, 0);
      });
    });
  }

  // ---------- Google Disk bilan avtomatik sinxronlash (2026-12-20, Bratan: «saqlash bitta, qaysi dastur yoki kompyuterdan bo'lmasin») ----------
  // Diskda bitta «THE HISOBCHI» papkasi; har dastur o'z faylini shu yerga yozadi. Google ruxsati barcha TH dasturlari va kabinet uchun bitta.
  // Har sinxronda: Diskdagi nusxa + shu qurilmadagi + oxirgi sinxron holati (asos) uch tomonlama birlashtiriladi (sinx.js) — o'zgargan yozuvlar ustidan yoziladi.
  var PAPKA_NOM = 'THE HISOBCHI', SINX_T = null, SINX_ISH = false;
  function sinxHol() { try { return JSON.parse(localStorage.getItem('thSinx' + (Store.hisob || '')) || 'null') || {}; } catch (e) { return {}; } }
  function sinxHolQoy(v) { try { localStorage.setItem('thSinx' + (Store.hisob || ''), JSON.stringify(Object.assign(sinxHol(), v))); } catch (e) {} }
  function papkaTop(tok) {   // «THE HISOBCHI» papkasi: bor bo'lsa — topadi, yo'q bo'lsa — yaratadi (faqat TH dasturlari yaratgani ko'rinadi)
    var A = { authorization: 'Bearer ' + tok }, q = encodeURIComponent("name = '" + PAPKA_NOM + "' and mimeType = 'application/vnd.google-apps.folder' and trashed = false");
    return diskSorov('GET', 'https://www.googleapis.com/drive/v3/files?q=' + q + '&orderBy=createdTime&pageSize=1&fields=files(id)', A).then(function (r) {
      if (r.kod === 401) throw diskEskirdi(); var f = (diskJson(r).files || [])[0]; if (f) return f.id;
      return diskSorov('POST', 'https://www.googleapis.com/drive/v3/files?fields=id', Object.assign({ 'content-type': 'application/json' }, A), JSON.stringify({ name: PAPKA_NOM, mimeType: 'application/vnd.google-apps.folder', description: 'THE HISOBCHI dasturlari ma\'lumotlari (Ijara, Tax, kabinet)' })).then(function (r2) { if (r2.kod !== 200) throw new Error('Diskda papka yaratib bo\'lmadi (' + r2.kod + ')'); return diskJson(r2).id; });
    });
  }
  function diskYukla(tok, f, matn) {   // f — mavjud fayl (yoki null): yangi bo'lsa papkaga yaratiladi, eskisi papkaga ko'chiriladi
    var A = { authorization: 'Bearer ' + tok };
    return papkaTop(tok).then(function (pid) {
      if (f) return diskSorov('PATCH', 'https://www.googleapis.com/upload/drive/v3/files/' + encodeURIComponent(f.id) + '?uploadType=media&fields=id,modifiedTime,parents&addParents=' + encodeURIComponent(pid), Object.assign({ 'content-type': 'application/json; charset=UTF-8' }, A), matn);
      var ch = 'th' + Math.random().toString(36).slice(2), meta = JSON.stringify({ name: diskNom(), parents: [pid], mimeType: 'application/json', description: 'THE HISOBCHI Ijara ma\'lumotlari' });
      return diskSorov('POST', 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,modifiedTime', Object.assign({ 'content-type': 'multipart/related; boundary=' + ch }, A),
        '--' + ch + '\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n' + meta + '\r\n--' + ch + '\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n' + matn + '\r\n--' + ch + '--');
    }).then(function (r) { if (r.kod === 401) throw diskEskirdi(); if (r.kod !== 200) throw new Error('Google Diskka yozib bo\'lmadi (' + r.kod + ')'); return diskJson(r); });
  }
  function sinxron(tok, jim) {
    if (SINX_ISH) return Promise.resolve(); SINX_ISH = true;
    var A = { authorization: 'Bearer ' + tok };
    return diskTop(tok).then(function (f) {
      var uzoqP = f ? diskSorov('GET', 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(f.id) + '?alt=media', A).then(function (r) { if (r.kod === 401) throw diskEskirdi(); if (r.kod !== 200) throw new Error('Diskdan o\'qib bo\'lmadi (' + r.kod + ')'); return Store.import(r.matn); }) : Promise.resolve(null);
      return Promise.all([uzoqP, Store.asosOl()]).then(function (q) {
        var uzoq = q[0], r = window.Sinx.birlashtir(q[1], B, uzoq), yangi = r.b, kerak = !uzoq || JSON.stringify(yangi) !== JSON.stringify(uzoq);
        var tayyor = function () {
          return Store.asosYoz(yangi).then(function () {
            var olindi = r.st.olindi; sinxHolQoy({ vaqt: new Date().toISOString(), olindi: olindi, toqnash: r.st.toqnash, xato: '' }); diskHolQoy({ id: (f && f.id) || diskHol().id, vaqt: new Date().toISOString() });
            if (!jim || olindi) xabar(olindi ? 'Diskdan ' + olindi + ' ta o\'zgarish olindi' + (r.st.toqnash ? ' (' + r.st.toqnash + ' tasida ikkala tomonda o\'zgargan — keyingisi olindi)' : '') : 'Google Disk bilan sinxronlandi');
          });
        };
        if (r.ozgardi) { B = yangi; Store.saqla(B); chiz(); }
        if (!kerak) return tayyor();
        return diskYukla(tok, f, Store.eksport(yangi)).then(function (j) { if (j.id) diskHolQoy({ id: j.id, vaqt: new Date().toISOString() }); return tayyor(); });
      });
    }).catch(function (e) { sinxIz('xato ' + (e && (e.stack || e.message))); sinxHolQoy({ xato: e.message }); if (!jim) xabar(e.message); }).then(function () { SINX_ISH = false; if (!$('modal').hidden && $('oyna').querySelector('[data-sinx]')) diskPanelYangila(); });
  }
  function diskPanelYangila() { var x = $('oyna').querySelector('[data-sinx]'); if (x) x.outerHTML = diskPanel(); }
  function sinxTokenBor() { return DISK && DISK.gacha > Date.now() + 60000; }
  function sinxIz(m) { try { var h = hisobOl(); apiSor('/hisob/xato', { joy: 'THIjara sinx', xato: String(m).slice(0, 400) }, h && h.belgi).catch(function () {}); } catch (e) {} }   // sinxron xatosi serverdagi xatolar jurnaliga (sababini topish uçun; şaxsiy ma'lumot yozilmaydi)
  function sinxRej(ms) {   // o'zgarishdan keyin biroz kutib (ketma-ket saqlashlarni bittaga yig'ib) — ruxsat bor bo'lsa jim sinxron
    if (!sinxYoqmi()) return; var d = ms == null ? 15000 : ms;
    if (SINX_T && SINX_VAQT && SINX_VAQT <= Date.now() + d) return;   // ertaroq sinxron allaqaçon rejada — keyinga surilmaydi
    clearTimeout(SINX_T); SINX_VAQT = Date.now() + d;
    SINX_T = setTimeout(function () { SINX_T = null; SINX_VAQT = 0; if (!B) { sinxRej(1000); return; } if (sinxTokenBor()) sinxron(DISK.token, true); else serverToken().then(function (t) { if (t) sinxron(t, true); else chiz(); }); }, d);
  }
  var SINX_VAQT = 0;
  setInterval(function () { if (!B || !sinxYoqmi()) return; if (sinxTokenBor()) sinxron(DISK.token, true); else serverToken().then(function (t) { if (t) sinxron(t, true); }); }, 5 * 60 * 1000);
  function sinxUmumiy(yoq) {   // umumiy sozlama: hisobga yoziladi — barça dastur va kompyuterlarda bir xil
    var h = hisobOl(); if (!h || !h.belgi) { xabar('Avval THE HISOBCHI hisobiga kiring (yuqori öng burçak)'); diskPanelYangila(); return; }
    apiSor('/hisob/sinx', { yoq: yoq }, h.belgi).then(function (j) {
      if (j._kod !== 200 || !j.disk) throw new Error('Saqlab bölmadi — internetni tekşiring');
      var hh = hisobOl() || h; hh.disk = j.disk; hisobQoy(hh); diskPanelYangila(); chiz();
      if (!yoq) { xabar('Avtomatik sinxronlaş barça dasturlarda öçirildi'); return; }
      xabar('Avtomatik sinxronlaş yoqildi — barça dasturlar va kompyuterlarda');
      if (j.disk.ulangan) serverToken().then(function (t) { if (t) sinxron(t, false); else diskIsh(function (tok) { return sinxron(tok, false); }); });
      else if (!j.disk.tayyor) diskIsh(function (tok) { return sinxron(tok, false); });
    }).catch(function (e) { xabar(e.message); diskPanelYangila(); });
  }
  function sinxEslatma() {   // sinxron yoqilgan, lekin Google ruxsati eskirgan — bosh sahifada bitta tugma
    if (!diskMumkin()) return '';
    if (!sinxYoqmi() && !(B.obyektlar || []).length && !(B.shartnomalar || []).length)   // yangi kompyuter: boşqa joyda işlagan bölsa — bir bosişda keladi
      return '<div class="panel sinx-pl"><div><b>Boşqa kompyuterda THE HISOBCHI Ijara bilan işlaganmisiz?</b><div class="izoh">Google Diskingizdagi ma\'lumotlaringizni şu yerga oling — keyin özgarişlar avtomatik sinxronlanib turadi.</div></div><button class="btn" data-act="sinxBoshla"' + (DISK_BAND ? ' disabled' : '') + '>Google Diskdan oliş</button></div>';
    if (!sinxYoqmi() || sinxTokenBor() || diskHisob().ulangan) return '';
    if (diskHisob().tayyor) return '<div class="panel sinx-pl"><div><b>Google Diskni bir marta ulang</b><div class="izoh">Sinxronlaş yoqilgan. Kabinetda «Google Diskni ulaş»ni bir marta bossangiz — THE HISOBCHI Ijara va boşqa dasturlar Google ruxsatini qayta söramaydi.</div></div><button class="btn" data-act="diskUlaKab">Ulaş</button></div>';
    return '<div class="panel sinx-pl"><div><b>Google Disk bilan sinxronlash</b><div class="izoh">Boshqa kompyuter va dasturlardagi o\'zgarishlarni olish uchun Google ruxsatini bir marta tasdiqlang.</div></div><button class="btn" data-act="sinxHozir"' + (DISK_BAND ? ' disabled' : '') + '>Sinxronlash</button></div>';
  }

  // ---------- modal oynalar ----------
  function och(html) { $('oyna').innerHTML = html; $('modal').hidden = false; var f = $('oyna').querySelector('input,select,textarea'); if (f) f.focus(); }
  function yop() { $('modal').hidden = true; $('oyna').innerHTML = ''; }
  // Ustama yozuvi turiga qarab: «necha baravar» foiz tushunchasidan qochadiganlar uchun (Bratan, 2026-12-19) — qoldiq × 1,25 = qaytadigan summa
  var USTAMA_YOZ = { koef: 'Necha baravar (qoldiq × son)', foiz: 'Ustama, %', summa: 'Ustama summasi' };
  function fld(nom, lab, val, typ, extra) { return '<label class="m"><span>' + lab + '</span><input name="' + nom + '" type="' + (typ || 'text') + '" value="' + esc(val == null ? '' : val) + '"' + (extra || '') + '></label>'; }
  function sel(nom, lab, opts, val, extra) { return '<label class="m"><span>' + lab + '</span><select name="' + nom + '"' + (extra || '') + '>' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + (o[2] ? ' data-asl' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>'; }
  function qiymat(nom) { var e = $('oyna').querySelector('[name="' + nom + '"]'); return e ? (e.type === 'checkbox' ? e.checked : e.value.trim()) : ''; }
  function tasdiq(matn, ok) { och('<h1>Tasdiqlang</h1><p>' + matn + '</p><div class="tugmalar"><button class="btn ghost" data-act="yop">Bekor qiliş</button><button class="btn xavf" data-act="tasdiqOk">Ha, öçiriş</button></div>'); tasdiq.ok = ok; }
  function shaxsOpts(bosh) { return [['', bosh || 'tanlang…']].concat(B.shaxslar.slice().sort(function (a, b) { return a.fio < b.fio ? -1 : 1; }).map(function (s) { return [s.id, s.fio + (s.tel ? ' — ' + s.tel : ''), 1]; })).concat([['__yangi', '+ Yangi şaxs qöşiş']]); }

  function obyektForma(o, ota) {
    o = o || { tur: ota ? ota.tur : 'avto', egasi: ota ? ota.egasi : 'men', f: {}, ota: ota ? ota.id : null };
    var h = '<h1>' + (o.id ? 'Obyektni tahrirlaş' : ota ? 'Yangi bölak: ' + onNom(ota) : 'Yangi obyekt') + '</h1><div class="ustun2">' + turSel(o.tur) + fld('nom', 'Qisqa nomi (ixtiyoriy)', o.nom, 'text', ' placeholder="masalan: Cobalt oq, 3-xona"') + '</div><div class="' + ((M.TURLAR[o.tur] || {}).karta ? 'tp-joy' : 'ustun2') + '" id="turMaydon">' + turMaydon(o.tur, o.f) + '</div>';
    h += '<div class="ustun2">' + sel('egasi', 'Egasi', [['men', 'Men (öz obyektim)']].concat(shaxsOpts('').slice(1)), o.egasi, ' data-act="formaEga"') + '<span id="komQ"' + (o.egasi === 'men' ? ' hidden' : '') + '>' + fld('komissiya', 'Mening komissiyam (boşqaruv haqi), %', o.komissiya || '', 'text', ' inputmode="decimal"') + '</span>' + fld('narx', 'Qiymati (ixtiyoriy)', o.narx || '', 'text', ' inputmode="decimal"') + '</div>' + fld('izoh', 'Izoh', o.izoh) + '<label class="m"><span>Rasmlar (' + ((o.rasmlar || []).length ? 'hozir ' + o.rasmlar.length + ' ta, yangilari qöşiladi' : '8 tagaça') + ')</span><input type="file" accept="image/*" multiple name="rasmlar"></label>';
    h += '<div class="tugmalar"><button class="btn ghost" data-act="yop">Bekor qiliş</button><button class="btn" data-act="obyektSaqla" data-id="' + (o.id || '') + '" data-ota="' + (o.ota || '') + '">Saqlaş</button></div>';
    och(h);
  }
  function turSel(val) {
    return '<label class="m"><span>Turi</span><select name="tur" data-act="formaTur">' + Object.keys(M.YONALISH).filter(yonOn).map(function (y) {
      return '<optgroup label="' + esc(M.YONALISH[y]) + '">' + Object.keys(M.TURLAR).filter(function (k) { return M.TURLAR[k].yon === y; }).map(function (k) { return '<option value="' + k + '"' + (k === val ? ' selected' : '') + '>' + esc(M.TURLAR[k].nom) + '</option>'; }).join('') + '</optgroup>';
    }).join('') + '</select></label>';
  }
  // ---- Texpasport kartasi (Bratan, 2026-12-20): avtomobil ma'lumoti hujjatning öziga qarab töldirilgandek — maydonlar texpasportdagi tartibda.
  // Rasmiy hujjat nusxasi emas: gerb, golografiya va davlat nomi yöq — faqat tanish tartib va uslub.
  var TP_OLD = [['marka', 'Marka va model', 2], ['kuzovTuri', 'Turi'], ['yil', 'Yili'], ['rang', 'Rangi'], ['yoqilgi', 'Yoqilği'], ['vin', 'Kuzov (VIN) raqami', 2, 'kod'], ['dvigatel', 'Dvigatel raqami', 2, 'kod']];
  var TP_ORQA = [['hajm', 'Dvigatel hajmi, sm³'], ['quvvat', 'Quvvati, o.k.'], ['massa', 'Töla massasi, kg'], ['yuksizMassa', 'Yuksiz massasi, kg'], ['orinlar', 'Örinlar soni'], ['motosoat', 'Motosoat'], ['egaFio', 'Egasi', 2], ['egaManzil', 'Manzili', 2], ['tpSana', 'Berilgan sana', 1, 'sana'], ['tpOrgan', 'Bergan bölinma']];
  // davlat raqamini O'zbekiston andozasida yoziş: 01A777AA → «01 A 777 AA», 01777AAA → «01 777 AAA» (yuridik şaxs)
  function raqamFmt(v) { var x = String(v || '').toUpperCase().replace(/[\s-]+/g, ''), m = x.match(/^(\d{2})([A-Z])(\d{3})([A-Z]{2})$/) || x.match(/^(\d{2})(\d{3})([A-Z]{3})$/); return m ? m.slice(1).join(' ') : String(v || '').toUpperCase().replace(/\s+/g, ' ').trim(); }
  function muddatHol(d) {   // texpasport kartasi ostidagi muddatlar: necha kun qoldi
    if (!d) return null; var k = Math.round((Date.parse(d) - Date.parse(M.bugun())) / 86400000);
    return k < 0 ? { c: 'kech', t: 'muddati ötgan' } : k <= 30 ? { c: 'yaqin', t: k + ' kun qoldi' } : { c: 'ok', t: sana(d) + ' gaça' };
  }
  function tpKarta(tur, f, tahrir) {
    f = f || {}; var ms = {}; (M.TURLAR[tur] || M.TURLAR.boshqa).m.forEach(function (m) { ms[m[0]] = m; });
    function q(d) {
      if (!ms[d[0]]) return '';
      var v = f[d[0]], kl = 'tp-q' + (d[2] === 2 ? ' tp-keng' : '') + (d[3] === 'kod' ? ' tp-kod' : ''), num = ms[d[0]][2] === 'num';
      if (tahrir) return '<label class="' + kl + '"><span>' + d[1] + '</span><input name="f_' + d[0] + '" type="' + (ms[d[0]][2] === 'date' ? 'date' : 'text') + '" value="' + esc(v == null ? '' : v) + '"' + (num ? ' inputmode="numeric"' : '') + (d[3] === 'kod' ? ' autocapitalize="characters" spellcheck="false"' : '') + '></label>';
      return '<div class="' + kl + '"><span>' + d[1] + '</span><b>' + (v ? ue(d[3] === 'sana' ? sana(v) : v) : '<i>—</i>') + '</b></div>';
    }
    var raqam = tahrir ? '<input class="tp-raqam" name="f_davlatRaqam" value="' + esc(f.davlatRaqam ? raqamFmt(f.davlatRaqam) : '') + '" placeholder="01 A 777 AA" autocapitalize="characters" spellcheck="false" aria-label="Davlat raqami">'
      : '<span class="tp-raqam">' + (f.davlatRaqam ? ue(raqamFmt(f.davlatRaqam)) : '<i>raqamsiz</i>') + '</span>';
    var seriya = tahrir ? '<label class="tp-seriya"><span>Texpasport</span><input name="f_texpasport" value="' + esc(f.texpasport || '') + '" placeholder="AAF 1234567" autocapitalize="characters" spellcheck="false"></label>'
      : '<div class="tp-seriya"><span>Texpasport</span><b>' + (f.texpasport ? ue(f.texpasport) : '<i>—</i>') + '</b></div>';
    var h = '<div class="tp"><div class="tp-yuz"><div class="tp-bosh"><div class="tp-pl">' + raqam + '<span class="tp-uz" aria-hidden="true">UZ</span></div>' + seriya + '</div>' +
      '<div class="tp-g">' + TP_OLD.map(q).join('') + '</div><div class="tp-tomon">Old tomoni</div></div>' +
      '<div class="tp-yuz tp-orqa"><div class="tp-g">' + TP_ORQA.map(q).join('') + '</div><div class="tp-tomon">Orqa tomoni</div></div></div>';
    // muddatlar — alohida, hujjat emas (sug'urta polisi va texnik körik)
    h += '<div class="tp-mud">' + [['sugurta', 'Sug\'urta (OSAGO)'], ['texKorik', 'Texnik körik']].map(function (d) {
      if (!ms[d[0]]) return '';
      if (tahrir) return '<label class="m"><span>' + d[1] + ' — amal qiliş muddati</span><input name="f_' + d[0] + '" type="date" value="' + esc(f[d[0]] || '') + '"></label>';
      var x = muddatHol(f[d[0]]);
      return '<div class="tp-mq"><span>' + d[1] + '</span>' + (x ? '<b class="tp-h ' + x.c + '">' + x.t + '</b>' : '<b class="tp-h">kiritilmagan</b>') + '</div>';
    }).join('') + '</div>';
    return h;
  }
  function turMaydon(tur, f) { f = f || {}; if ((M.TURLAR[tur] || {}).karta === 'texpasport') return tpKarta(tur, f, true); return (M.TURLAR[tur] || M.TURLAR.boshqa).m.map(function (m) { return fld('f_' + m[0], m[1], f[m[0]], m[2] === 'date' ? 'date' : 'text', m[2] === 'num' ? ' inputmode="decimal"' : ''); }).join(''); }

  function shaxsForma(s, qaytish) {
    s = s || {};
    och('<h1>' + (s.id ? 'Şaxsni tahrirlaş' : 'Yangi şaxs') + '</h1><div class="ustun2">' + fld('fio', 'F.I.Ş. yoki korxona nomi', s.fio) + fld('tel', 'Telefon', s.tel, 'tel') + fld('tel2', 'Qöşimça telefon', s.tel2, 'tel') + fld('pinfl', 'JŞŞIR yoki STIR', s.pinfl, 'text', ' inputmode="numeric"') + fld('pasport', 'Pasport seriya va raqami', s.pasport) + fld('manzil', 'Manzil', s.manzil) + '</div>' + fld('izoh', 'Iç izoh (faqat sizga körinadi)', s.izoh) +
      '<div class="tugmalar"><button class="btn ghost" data-act="yop">Bekor qiliş</button><button class="btn" data-act="shaxsSaqla" data-id="' + (s.id || '') + '">Saqlaş</button></div>');
    shaxsForma.qaytish = qaytish || null;
  }

  function shForma(sh, obId) {
    var yangi = !sh;
    sh = sh || { yonalish: 'berdim', tur: 'ijara', sana: M.bugun(), boshSana: M.bugun(), tolovKuni: Number(M.bugun().slice(8)), oylar: 12, qadam: B.sozlama.qadam, ustamaFoiz: 25, ustamaKoef: 1.25, ustamaTuri: 'koef', qoldiq: 'oxirgi', obyektId: obId || '', korinish: { egaIjarachini: true, ijarachiEgani: false } };
    var obs = B.obyektlar.filter(faolYon).map(function (o) { return [o.id, M.obyektNomi(o) + ' — ' + (M.TURLAR[o.tur] || {}).nom + (o.egasi !== 'men' ? ' (egasi: ' + ism(o.egasi) + ')' : ''), 1]; });
    if (!obs.length) { xabar('Avval obyekt qöşing'); return obyektForma(); }
    var tolangan = !yangi && (sh.tolovlar || []).length;
    var h = '<h1>' + (yangi ? 'Yangi şartnoma' : 'Şartnomani tahrirlaş: ' + ue(sh.raqam)) + '</h1>' + (tolangan ? '<div class="ogoh">Bu şartnoma bo\'yiça tölovlar bor. Jadvalni özgartirsangiz, tölovlar yangi jadvalga qaytadan taqsimlanadi.</div>' : '') +
      '<div class="ustun2">' + sel('yonalish', 'Yönaliş', [['berdim', 'Men ijaraga beraman'], ['oldim', 'Men ijaraga olaman']], sh.yonalish) + sel('obyektId', 'Obyekt', [['', 'tanlang…']].concat(obs), sh.obyektId) +
      sel('tomon', sh.yonalish === 'oldim' ? 'Ijaraga beruvçi' : 'Ijarachi', shaxsOpts(), sh.tomon) + sel('tur', 'Turi', [['ijara', 'Ijara (oddiy)'], ['vikup', 'Vikup (ijara keyin egalikka ötadi)']], sh.tur, ' data-act="shQayt"') +
      fld('sana', 'Şartnoma sanasi', sh.sana, 'date') + fld('boshSana', 'Ijara boşlanadigan sana', sh.boshSana, 'date') + fld('oylar', 'Muddati (' + ({ oy: 'oy', hafta: 'hafta', kun: 'kun' }[sh.tur === 'vikup' ? 'oy' : (sh.davr || 'oy')]) + ')', sh.oylar, 'number', ' min="1" max="3650" data-act="shQayt"') + fld('tolovKuni', 'Tölov kuni (oyning neçançi sanasi)', sh.tolovKuni, 'number', ' min="1" max="31" data-act="shQayt"') + '</div>' +
      '<div id="ijMaydon" class="ustun2"' + (sh.tur === 'vikup' ? ' hidden' : '') + '>' + sel('davr', 'Ijara davri', [['oy', 'Oylik'], ['hafta', 'Haftalik'], ['kun', 'Kunlik']], sh.davr || 'oy', ' data-act="shQayt"') + fld('oylik', 'Bir davr uchun ijara haqi', sh.oylik, 'text', ' inputmode="decimal" data-act="shQayt"') + '<label class="ch"><input type="checkbox" name="oldindan"' + (sh.oldindan ? ' checked' : '') + ' data-act="shQayt"> Har davr uçun tölov davr boşida (oldindan) olinadi</label><label class="ch" id="birMartaQ"><input type="checkbox" name="birMarta"' + (sh.birMarta !== false ? ' checked' : '') + ' data-act="shQayt"> Butun muddat uçun bir martada, boşlanişida tölanadi</label></div>' +
      '<div id="vkMaydon"' + (sh.tur === 'vikup' ? '' : ' hidden') + '><div class="ustun3">' + fld('narx', 'Narxi (tan narxi)', sh.narx, 'text', ' inputmode="decimal" data-act="shQayt"') + fld('boshlangich', 'Boşlanğiç tölov', sh.boshlangich, 'text', ' inputmode="decimal" data-act="shQayt"') + sel('ustamaTuri', 'Ustama (foyda) qanday belgilanadi', [['koef', 'Necha baravar qaytadi (masalan 1,25)'], ['foiz', 'Qoldiqqa nisbatan, %'], ['summa', 'Aniq summa']], sh.ustamaTuri || 'foiz', ' data-act="shQayt"') +
      fld('ustama', USTAMA_YOZ[sh.ustamaTuri || 'foiz'], sh.ustamaTuri === 'summa' ? sh.ustamaSumma : sh.ustamaTuri === 'koef' ? String(sh.ustamaKoef != null ? sh.ustamaKoef : 1 + (sh.ustamaFoiz || 0) / 100).replace('.', ',') : sh.ustamaFoiz, 'text', ' inputmode="decimal" data-act="shQayt"') + sel('qadam', 'Yaxlitlaş', [1, 10, 100, 1000, 10000].map(function (q) { return [q, q === 1 ? 'yaxlitlanmaydi' : q.toLocaleString('ru-RU').replace(/ /g, ' ') + ' gacha']; }), sh.qadam, ' data-act="shQayt"') + sel('qoldiq', 'Qoldiq qaysi oyga', [['oxirgi', 'Oxirgi oyga'], ['birinchi', 'Birinchi oyga']], sh.qoldiq, ' data-act="shQayt"') + '</div></div>' +
      '<div class="oldindan" id="korish"></div><div class="ustun2">' + fld('garov', 'Garov puli (zalog)', sh.garov ? sh.garov.summa / 100 : '', 'text', ' inputmode="decimal"') + fld('izoh', 'Izoh', sh.izoh) + '</div>' +
      '<div id="korMaydon"><div class="izoh">Boşqa egasining obyekti bölsa — kim nimani köradi:</div><label class="ch"><input type="checkbox" name="egaIjarachini"' + (sh.korinish && sh.korinish.egaIjarachini !== false ? ' checked' : '') + '> Ega ijarachining ismi va telefonini köradi</label><label class="ch"><input type="checkbox" name="ijarachiEgani"' + (sh.korinish && sh.korinish.ijarachiEgani ? ' checked' : '') + '> Ijaraçi egani köradi</label></div>' +
      '<div class="tugmalar"><button class="btn ghost" data-act="yop">Bekor qiliş</button><button class="btn" data-act="shSaqla" data-id="' + (sh.id || '') + '">Saqlaş</button></div>';
    och(h); shKorish();
  }
  function shFormaParam() {
    var tur = qiymat('tur'), p = { tur: tur, oylar: Math.max(1, parseInt(qiymat('oylar'), 10) || 1), tolovKuni: Math.min(31, Math.max(1, parseInt(qiymat('tolovKuni'), 10) || 1)), boshSana: qiymat('boshSana') || M.bugun() };
    if (tur === 'vikup') { p.narx = son(qiymat('narx')); p.boshlangich = son(qiymat('boshlangich')); p.ustamaTuri = qiymat('ustamaTuri'); var u = son(qiymat('ustama')); if (p.ustamaTuri === 'summa') p.ustamaSumma = u; else if (p.ustamaTuri === 'koef') { p.ustamaKoef = u; p.ustamaFoiz = Math.round((u - 1) * 1e8) / 1e6; } else p.ustamaFoiz = u; p.qadam = Number(qiymat('qadam')) || 1; p.qoldiq = qiymat('qoldiq'); }
    else { p.davr = qiymat('davr') || 'oy'; p.oylik = son(qiymat('oylik')); p.oldindan = qiymat('oldindan'); p.birMarta = p.davr !== 'oy' && qiymat('birMarta'); }
    return p;
  }
  function shKorish() {
    var tur = qiymat('tur'); $('ijMaydon').hidden = tur === 'vikup'; $('vkMaydon').hidden = tur !== 'vikup';
    var dv = tur === 'vikup' ? 'oy' : (qiymat('davr') || 'oy'), lm = $('oyna').querySelector('[name="oylar"]').previousElementSibling, lk = $('oyna').querySelector('[name="tolovKuni"]').closest('label');
    lm.textContent = 'Muddati (' + { oy: 'oy', hafta: 'hafta', kun: 'kun' }[dv] + ')'; lk.hidden = dv !== 'oy'; $('birMartaQ').hidden = dv === 'oy';
    var ob = obyekt(qiymat('obyektId')); $('korMaydon').hidden = !(ob && ob.egasi !== 'men' && qiymat('yonalish') === 'berdim');
    // ustama turi almashtirilsa — kiritilgan qiymat yangi turga o'giriladi (1,25 ↔ 25% ↔ summa), yozuv ham almashadi
    var ut = $('oyna').querySelector('[name="ustamaTuri"]'), ui = $('oyna').querySelector('[name="ustama"]');
    if (ut && ui) { var eski = ut.dataset.eski || ut.value, yangiT = ut.value;
      if (eski !== yangiT) { var v = son(ui.value), qold = son(qiymat('narx')) - son(qiymat('boshlangich')), f = eski === 'koef' ? (v - 1) * 100 : eski === 'foiz' ? v : (qold > 0 ? v / qold * 100 : 0);
        var nv = yangiT === 'koef' ? 1 + f / 100 : yangiT === 'foiz' ? f : qold * f / 100; nv = Math.round(nv * (yangiT === 'summa' ? 1 : 10000)) / (yangiT === 'summa' ? 1 : 10000);
        ui.value = String(nv).replace('.', ','); }
      ut.dataset.eski = yangiT; ui.previousElementSibling.textContent = USTAMA_YOZ[yangiT]; }
    var k = $('korish'), p = shFormaParam(), j;
    try { j = M.jadvalQur(p); } catch (e) { k.innerHTML = '<div class="ogoh">' + esc(e.message) + '</div>'; return; }
    var q = j.qatorlar, birxil = q.length > 1 && q.slice(0, -1).every(function (r) { return r.summa === q[0].summa; });
    k.innerHTML = '<b>Jadval:</b> ' + (tur === 'vikup' ? (p.ustamaTuri === 'koef' ? 'qoldiq ' + fmt(j.qoldiq) + ' × ' + String(p.ustamaKoef).replace('.', ',') + ' = <b>' + fmt(j.jami) + '</b> (ustama ' + fmt(j.ustama) + '); ' : 'qoldiq ' + fmt(j.qoldiq) + ' + ustama ' + fmt(j.ustama) + ' = <b>' + fmt(j.jami) + '</b>; ') : 'jami <b>' + fmt(j.jami) + '</b>; ') +
      (dv !== 'oy' && q.length === 1 ? 'bir martada tölanadi' : birxil && q[q.length - 1].summa !== q[0].summa ? (q.length - 1) + ' oy ' + fmt(q[0].summa) + ' dan, ' + q.length + '-oy ' + fmt(q[q.length - 1].summa) : q.length + ' ta tölov ' + fmt(q[0].summa) + ' dan') +
      (j.tugash ? '; ijara ' + sana(j.tugash) + ' da tugaydi' : '') + (q.length === 1 ? '; tölov sanasi ' + sana(q[0].sana) + '.' : '; birinchi tölov ' + sana(q[0].sana) + ', oxirgisi ' + sana(q[q.length - 1].sana) + '.') + (j.ogohlantirish || []).map(function (w) { return '<div class="ogoh">' + esc(w) + '</div>'; }).join('');
  }

  function tolovForma(sh, taklif, t) {   // t — tahrirlanadigan tölov (bölmasa yangi tölov)
    var h = M.holat(sh), k = h.keyingi, kutilgan = k ? k.summa - k.tolandi : 0;
    och('<h1>' + (t ? 'Tölovni tahrirlaş' : 'Tölov qabul qiliş') + ' — ' + ue(sh.raqam) + '</h1><div class="izoh" style="margin-bottom:10px">' + ue(ism(sh.tomon)) + ', ' + onNom(obyekt(sh.obyektId)) + '. Muddati ötgan qarz: <b>' + fmt(h.qarz) + '</b>' + (k ? ', keyingi tölov ' + sana(k.sana) + ' — ' + fmt(kutilgan) : '') + '. Kam yoki köp tölansa ham bo\'ladi: summa eng eski tölanmagan oydan boşlab taqsimlanadi.</div>' +
      '<div class="ustun2">' + fld('sana', 'Sana', t ? t.sana : M.bugun(), 'date') + fld('summa', 'Summa', t ? String(t.summa / 100).replace('.', ',') : ((taklif || h.qarz || kutilgan) / 100) || '', 'text', ' inputmode="decimal"') + sel('usul', 'Usul', [['naqd', 'Naqd'], ['karta', 'Karta'], ['bank', 'Bank ötkazmasi'], ['click', 'Elektron hamyon (QR, ilova)'], ['boshqa', 'Boşqa']], t ? t.usul || 'naqd' : 'naqd') + fld('izoh', 'Izoh', t ? t.izoh || '' : '') + '</div>' +
      '<div class="tugmalar"><button class="btn ghost" data-act="yop">Bekor qiliş</button><button class="btn" data-act="tolovSaqla" data-id="' + sh.id + '"' + (t ? ' data-tid="' + t.id + '"' : '') + '>' + (t ? 'Saqlaş' : 'Qabul qiliş') + '</button></div>');
  }
  function dalForma(sh) {
    var avto = (obyekt(sh.obyektId) || {}).tur === 'avto';
    och('<h1>Topşiriş-qabul dalolatnomasi</h1><div class="ustun2">' + sel('tur', 'Nima bo\'ldi', [['topshirildi', 'Obyekt topşirildi'], ['qaytarildi', 'Obyekt qaytarib olindi']], 'topshirildi') + fld('sana', 'Sana', M.bugun(), 'date') + (avto ? fld('km', 'Yurgan masofa (km)', '', 'text', ' inputmode="numeric"') : fld('hisoblagich', 'Hisoblagiçlar körsatkiçi (svet, gaz, suv)', '')) + '</div>' + fld('izoh', 'Holati, kamçiliklar, topşirilgan narsalar (kalit, hujjat…)', '') +
      '<label class="m"><span>Rasmlar</span><input type="file" accept="image/*" multiple name="rasmlar" capture="environment"></label><div class="tugmalar"><button class="btn ghost" data-act="yop">Bekor qiliş</button><button class="btn" data-act="dalSaqla" data-id="' + sh.id + '">Saqlaş</button></div>');
  }
  function rasmKichrayt(file) {
    return new Promise(function (ok) {
      var r = new FileReader(); r.onload = function () { var img = new Image(); img.onload = function () { var k = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.72)); }; img.onerror = function () { ok(null); }; img.src = r.result; }; r.readAsDataURL(file);
    });
  }

  // ---------- Word hujjatlar ----------
  // Rasmiy hujjat davlat tilida bölişi şart («Davlat tili haqida»gi Qonun, 10-modda): dastur tili ruscha/inglizça bölsa —
  // avval özbekça (yangi alifbo) asosiy matn, keyin yangi sahifadan tanlangan tildagi tarjima (2026-12-21, Bratan)
  function ikkiTil(nom, d) {
    var t = window.THtil, H = window.Hujjat;
    if ((t !== 'ru' && t !== 'en') || !H || !H[nom] || !HJ()[nom] || HJ() === H) return HJ()[nom](d);
    var eskiY = window.THyozuv, uz, tr;
    window.THfaqatTana = true;
    try { window.THyozuv = window.THyangi || null; uz = H[nom](d); window.THyozuv = eskiY; tr = HJ()[nom](d); }
    finally { window.THfaqatTana = false; window.THyozuv = eskiY; }
    var p = H._h.p, ru = t === 'ru';
    return H._h.hujjat(uz + '<w:p><w:r><w:br w:type="page"/></w:r></w:p>' +
      p(ru ? 'ПЕРЕВОД НА РУССКИЙ ЯЗЫК' : 'ENGLISH TRANSLATION', { jc: 'center', b: true, after: 40 }) +
      p(ru ? 'Основным является текст на узбекском языке (выше).' : 'The Uzbek text above is the governing version.', { jc: 'center', i: true, sz: 20, after: 240 }) + tr);
  }
  function HJ() { return window.THtil === 'ru' && window.HujjatRu ? window.HujjatRu : window.THtil === 'en' && window.HujjatEn ? window.HujjatEn : window.Hujjat; }
  // Shaxsiy ma'lumotlarim (rekvizitlar): Sozlamalarda ham, hisob menyusida ham bir xil maydonlar (2026-12-19)
  // Sozlamalardagi rekvizitlar: hisobga kirilgan bölsa — faqat körsatiladi, özgartiriş kabinetda (kabinet hamma joyda bitta); hisobsiz — şu yerda tahrirlanadi
  function rekvizitBlok() {
    var h = hisobOl(), m = B.sozlama.men || {};
    if (!(h && h.belgi)) return '<div class="izoh" style="margin:10px 0 4px">Mening rekvizitlarim — şartnoma va dalolatnomalarda «Ijaraga beruvçi» yoki «Ijaraçi» sifatida yoziladi:</div><div class="ustun2">' + menMaydonlar() + '</div>';
    var q = [['fio', 'F.I.Ş. yoki korxona nomi'], ['pinfl', 'JŞŞIR yoki STIR', 1], ['pasport', 'Pasport seriya va raqami', 1], ['manzil', 'Manzil'], ['tel', 'Telefon'], ['shahar', 'Şartnoma tuziladigan şahar']];
    return '<div class="rek-b"><div class="rek-s"><b>Mening rekvizitlarim</b><span class="izoh">Şartnoma va dalolatnomalarda yoziladi. Ular THE HISOBCHI kabinetidan olinadi — kabinet hamma dasturda bitta.</span></div><button class="btn ghost" data-act="menForma">Kabinetda özgartiriş</button></div>' +
      '<div class="malumot rek-m">' + q.map(function (x) { var v = m[x[0]] || (x[0] === 'shahar' ? 'Toshkent' : ''); if (v && x[2]) v = String(v).slice(0, 2) + '•••' + String(v).slice(-2); return '<div><span>' + x[1] + '</span>' + (v ? ue(v) : '<i class="izoh">kiritilmagan</i>') + '</div>'; }).join('') + '</div>';
  }
  function menMaydonlar() { var m = B.sozlama.men || {}, h = hisobOl(), p = (h && h.hisob) || {};
    return [['fio', 'F.I.Ş. yoki korxona nomi'], ['pinfl', 'JŞŞIR yoki STIR'], ['pasport', 'Pasport seriya va raqami'], ['manzil', 'Manzil'], ['tel', 'Telefon'], ['shahar', 'Şartnoma tuziladigan şahar']].map(function (q) {
      return '<label class="m"><span>' + q[1] + '</span><input data-men="' + q[0] + '" value="' + esc(m[q[0]] || (q[0] === 'shahar' ? 'Toshkent' : '')) + '"' + (q[0] === 'fio' && !m.fio && p.ism ? ' placeholder="' + esc(p.ism) + '"' : '') + '></label>'; }).join(''); }
  // ---------- Umumiy kabinet bilan şaxsiy ma'lumot (2026-12-19): F.I.Ş., telefon, şahar, manzil — kabinetdagi bilan bir xil;
  // pasport va JŞŞIR serverga ketmaydi: kabinet ularni foydalanuvçining Google Diskidagi «THE HISOBCHI shaxsiy ma'lumotlar.json» ga yozadi, dastur şu fayldan oladi.
  var SHAXS_MAP = { fio: 'fio', tel: 'telefon', shahar: 'shahar', manzil: 'manzil' }, SHAXS_T = null;
  function shaxsKel(x) {   // kabinetda özgargan bölsa — şu qurilmaga ham
    if (!x) return;
    if (!B || !B.sozlama) { setTimeout(function () { shaxsKel(x); }, 1000); return; }   // baza hali yuklanmagan
    if (!x.vaqt) {   // kabinetda hali yöq, dasturda bor bölsa — bir marta kabinetga yuboriladi (avval kiritilganlar yöqolmasin)
      var mm = B.sozlama.men || {}; if (['fio', 'tel', 'manzil'].some(function (k) { return mm[k]; })) shaxsYubor(); return;
    }
    if (B.sozlama.menSrv === x.vaqt) return;
    var m = B.sozlama.men = B.sozlama.men || {}, oz = false;
    Object.keys(SHAXS_MAP).forEach(function (k) { var v = x[SHAXS_MAP[k]]; if (v && v !== m[k]) { m[k] = v; oz = true; } });
    B.sozlama.menSrv = x.vaqt; saqla(oz ? 'Şaxsiy ma\'lumotlar kabinetdan yangilandi' : '');
  }
  function shaxsYubor() {   // dasturda özgartirilsa — kabinetga ham (biroz kutib, bitta söröv bilan)
    var h = hisobOl(); if (!h || !h.belgi) return;
    clearTimeout(SHAXS_T); SHAXS_T = setTimeout(function () {
      var m = B.sozlama.men || {}, t = {}; Object.keys(SHAXS_MAP).forEach(function (k) { t[SHAXS_MAP[k]] = m[k] || ''; }); if (!t.shahar) t.shahar = 'Toshkent';   // ekranda va hujjatlarda ham şu standart
      apiSor('/hisob/shaxs', t, h.belgi).then(function (j) { if (j.shaxs && j.shaxs.vaqt) { B.sozlama.menSrv = j.shaxs.vaqt; saqla(''); } }, function () {});
    }, 1200);
  }
  var NZ_NOM = 'THE HISOBCHI shaxsiy ma\u2019lumotlar.json';
  function nzTop(tok) {
    var q = encodeURIComponent("name = '" + NZ_NOM.replace(/'/g, "\\'") + "' and trashed = false");
    return diskSorov('GET', 'https://www.googleapis.com/drive/v3/files?q=' + q + '&orderBy=modifiedTime desc&pageSize=1&fields=files(id)', { authorization: 'Bearer ' + tok }).then(function (r) {
      if (r.kod === 401) throw diskEskirdi(); if (r.kod !== 200) throw new Error('Google Disk javob bermadi (' + r.kod + ')'); return (diskJson(r).files || [])[0] || null;
    });
  }
  function nzMaydonQoy(k, v) { var i = $('oyna').querySelector('[data-men="' + k + '"]'); if (i) i.value = v; }

  // Kabinet hamma dasturda bitta (2026-12-20): hisobga kirilgan bölsa — saytdagi kabinetning özi oçiladi (dasturda — öz oynasida, saytda — kabinet sahifasi).
  // Hisobsiz işlayotgan bölsa — eski oyna (rekvizitlar faqat şu qurilmada). Qaytaradi: oçildimi.
  function kabinetOch(bolim) {
    var h = hisobOl(); if (!h || !h.belgi) return false;
    if (SAYTDA) { location.href = '/kabinet.html' + (bolim ? '#' + bolim : ''); return true; }
    if (!(window.thBaza && window.thBaza.kabinetOch)) return false;
    apiSor('/hisob/kabinet-kod', {}, h.belgi).then(function (j) { window.thBaza.kabinetOch(j && j.kod || '', bolim); }, function () { window.thBaza.kabinetOch('', bolim); });
    return true;
  }
  if (window.thBaza && window.thBaza.onNozik) window.thBaza.onNozik(function (v) {   // kabinetda pasport/JŞŞIR saqlansa — hujjatlar uçun şu yerga ham
    var m = B.sozlama.men = B.sozlama.men || {}, oz = false;
    if (v.pasport && v.pasport !== m.pasport) { m.pasport = v.pasport; oz = true; }
    if (v.jshshir && v.jshshir !== m.pinfl) { m.pinfl = v.jshshir; oz = true; }
    if (oz) saqla('Pasport va JŞŞIR kabinetdan olindi');
  });
  if (window.thBaza && window.thBaza.onKabYopildi) window.thBaza.onKabYopildi(function () { if (typeof hisobYangila === 'function') hisobYangila(); });
  function menForma() {
    och('<h1>Şaxsiy ma\'lumotlarim</h1><div class="izoh" style="margin-bottom:10px">Şartnoma, dalolatnoma va kvitansiyalarda «Ijaraga beruvçi» yoki «Ijaraçi» sifatida şu ma\'lumotlar yoziladi.' + (hisobOl() && hisobOl().belgi ? ' F.I.Ş., telefon, şahar va manzil THE HISOBCHI kabinetingiz bilan bir xil: birida özgartirsangiz, ikkinçisiga ham ötadi.' : '') + ' Pasport va JŞŞIR serverga yuborilmaydi — faqat şu qurilmada va xohlasangiz öz Google Diskingizda.</div><div class="ustun2">' + menMaydonlar() + '</div>' +
      (diskMumkin() ? '<div class="qator" style="margin-top:6px"><button class="btn ghost" data-act="nzOl">Pasport va JŞŞIR — Google Diskdan oliş</button><button class="btn ghost" data-act="nzSaqla">Google Diskka saqlaş</button></div>' : '') +
      '<div class="tugmalar"><button class="btn" data-act="yop">Tayyor</button></div>');
  }
  // To'lov grafigi Excel faylda (2026-12-19). Fayl matnlari rasmiy lotin yozuvida (yoki rus tilida) — ekrandagi yangi alifbo faylga o'tmaydi
  function grafikXlsx(sh) {
    var ru = window.THtil === 'ru', T = function (uz, r) { return window.THtil === 'en' && window.THruEn ? window.THruEn(r) : ru ? r : uz; }, h0 = M.holat(sh), ob = obyekt(sh.obyektId), so = function (t) { return Math.round(t) / 100; };
    var HN = { tolangan: T('To\'langan', 'Оплачено'), qisman: T('Qisman to\'langan', 'Оплачено частично'), kutilmoqda: T('Kutilmoqda', 'Ожидается'), kechikkan: T('Kechikkan', 'Просрочено'), 'qisman-kechikkan': T('Qisman, kechikkan', 'Частично, просрочено') };
    var q = [[{ v: T('To\'lov grafigi', 'График платежей') + ' — ' + sh.raqam, s: 'sar' }], [],
      [{ v: T('Obyekt', 'Объект'), s: 'b' }, '', String(onNom(ob)).replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")],
      [{ v: sh.yonalish === 'berdim' ? T('Ijarachi', 'Арендатор') : T('Ijaraga beruvchi', 'Арендодатель'), s: 'b' }, '', ism(sh.tomon)],
      [{ v: T('Shartnoma sanasi', 'Дата договора'), s: 'b' }, '', sana(sh.sana)],
      [{ v: T('Turi', 'Тип'), s: 'b' }, '', sh.tur === 'vikup' ? T('Vikup (ijara keyin egalikka o\'tadi)', 'Выкуп (аренда с переходом в собственность)') : T('Ijara', 'Аренда')],
      [{ v: T('Muddat', 'Срок'), s: 'b' }, '', (sh.oylar || 0) + ' ' + T('oy', 'мес.')], [],
      ['№', T('Sana', 'Дата'), T('Summa', 'Сумма'), T('To\'landi', 'Оплачено'), T('Qoldi', 'Остаток'), T('Holati', 'Статус'), T('To\'lovlar (sana — summa)', 'Платежи (дата — сумма)')].map(function (x) { return { v: x, s: 'b' }; })];
    var jS = 0, jT = 0;
    h0.qatorlar.forEach(function (r) { jS += r.summa; jT += r.tolandi;
      q.push([r.n, sana(r.sana), { v: so(r.summa), s: 'pul' }, { v: so(r.tolandi), s: 'pul' }, { v: so(r.summa - r.tolandi), s: 'pul' }, HN[r.holat] || r.holat, (r.tolovlar || []).map(function (t) { return sana(t.sana) + ' — ' + fmt(t.summa); }).join('; ')]); });
    q.push([{ v: T('Jami', 'Итого'), s: 'b' }, '', { v: so(jS), s: 'bpul' }, { v: so(jT), s: 'bpul' }, { v: so(jS - jT), s: 'bpul' }]);
    q.push([]); q.push([{ v: T('Muddati o\'tgan qarz', 'Просроченный долг') + ': ' + fmt(h0.qarz) + '. ' + T('Tuzildi', 'Сформировано') + ': ' + sana(M.bugun()) + ', THE HISOBCHI Ijara', s: 'izoh' }]);
    var BL = ['A1:G1', 'A3:B3', 'C3:G3', 'A4:B4', 'C4:G4', 'A5:B5', 'C5:G5', 'A6:B6', 'C6:G6', 'A7:B7', 'C7:G7', 'A' + q.length + ':G' + q.length];   // rekvizit qatorlari: nomi 2 ustunda, qiymati qolganida
    return window.Hujjat.xlsxJadval({ nom: sh.raqam, kenglik: [6, 13, 15, 15, 15, 20, 44], qatorlar: q, birlash: BL });
  }
  function grafikHujjat(sh) {   // tölov grafigi — PDF uçun (hujjat.js yordamçilari bilan, şunda sahifa ötişi va şrift boşqa hujjatlar bilan bir xil)
    var h = window.Hujjat._h, p = h.p, ru = window.THtil === 'ru', T = function (uz, r) { return window.THtil === 'en' && window.THruEn ? window.THruEn(r) : ru ? r : uz; }, h0 = M.holat(sh), ob = obyekt(sh.obyektId);
    var HN = { tolangan: T('To\'langan', 'Оплачено'), qisman: T('Qisman to\'langan', 'Оплачено частично'), kutilmoqda: T('Kutilmoqda', 'Ожидается'), kechikkan: T('Kechikkan', 'Просрочено'), 'qisman-kechikkan': T('Qisman, kechikkan', 'Частично, просрочено') };
    var aslT = function (t) { return h.asl(String(t)); }, n = function (t) { return { t: aslT(fmt(t)), jc: 'right' }; };
    var obNom = String(onNom(ob)).replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    var x = p(T('TO\'LOV GRAFIGI', 'ГРАФИК ПЛАТЕЖЕЙ') + ' — ' + sh.raqam, { b: true, jc: 'center', sz: 26, after: 160 }) +
      [[T('Obyekt', 'Объект'), obNom], [sh.yonalish === 'berdim' ? T('Ijarachi', 'Арендатор') : T('Ijaraga beruvchi', 'Арендодатель'), ism(sh.tomon)], [T('Shartnoma sanasi', 'Дата договора'), sana(sh.sana)],
       [T('Turi', 'Тип'), sh.tur === 'vikup' ? T('Vikup (ijara keyin egalikka o\'tadi)', 'Выкуп (аренда с переходом в собственность)') : T('Ijara', 'Аренда')], [T('Muddat', 'Срок'), (sh.oylar || 0) + ' ' + T('oy', 'мес.')]]
        .map(function (r) { return p([[r[0] + ': ', { b: true }], [aslT(r[1])]], { jc: 'left', after: 40 }); }).join('') + p('', { after: 80 });
    var jS = 0, jT = 0, q = [[{ t: '№', jc: 'center' }, T('Sana', 'Дата'), { t: T('Summa', 'Сумма'), jc: 'right' }, { t: T('To\'landi', 'Оплачено'), jc: 'right' }, { t: T('Qoldi', 'Остаток'), jc: 'right' }, T('Holati', 'Статус'), T('To\'lovlar', 'Платежи')]];
    h0.qatorlar.forEach(function (r) { jS += r.summa; jT += r.tolandi;
      q.push([{ t: String(r.n), jc: 'center' }, aslT(sana(r.sana)), n(r.summa), n(r.tolandi), n(r.summa - r.tolandi), HN[r.holat] || r.holat, aslT((r.tolovlar || []).map(function (t) { return sana(t.sana) + ' — ' + fmt(t.summa); }).join('\n'))]); });
    q.push([{ t: '', jc: 'left' }, { t: T('Jami', 'Итого'), b: true }, { t: aslT(fmt(jS)), jc: 'right', b: true }, { t: aslT(fmt(jT)), jc: 'right', b: true }, { t: aslT(fmt(jS - jT)), jc: 'right', b: true }, '', '']);
    x += h.jadval([450, 1150, 1400, 1400, 1400, 1450, 2388], q, true);
    x += p(T('Muddati o\'tgan qarz', 'Просроченный долг') + ': ' + aslT(fmt(h0.qarz)) + '. ' + T('Tuzildi', 'Сформировано') + ': ' + aslT(sana(M.bugun())) + ', THE HISOBCHI Ijara.', { jc: 'left', sz: 20, after: 0 });
    return h.hujjat(x);
  }
  function menShaxs() { var m = B.sozlama.men || {}; return { fio: m.fio || B.sozlama.ism || '', pinfl: m.pinfl, pasport: m.pasport, manzil: m.manzil, tel: m.tel }; }
  function hujjatMalumot(sh) { var men = menShaxs(), t = shaxs(sh.tomon) || {}; return { M: Object.assign({ T: H.T }, M), sh: sh, ob: obyekt(sh.obyektId) || { f: {} }, beruvchi: sh.yonalish === 'berdim' ? men : t, oluvchi: sh.yonalish === 'berdim' ? t : men, shahar: (B.sozlama.men || {}).shahar || 'Toshkent' }; }
  function faylNom(s) { return String(s).replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, '$3.$2.$1').replace(/[ö]/g, 'o').replace(/[ğ]/g, 'g').replace(/[ş]/g, 'sh').replace(/[ç]/g, 'ch').replace(/[^A-Za-z0-9 ._-]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  // ---------- hujjatni Telegram'ga yuboriş (2026-12-19): THE HISOBCHI boti orqali hisobga ulangan Telegram'ga; serverda saqlanmaydi ----------
  var TG_HUJ = null;
  function tgTayyor() {
    var h = hisobOl(); if (!h || !h.belgi) { xabar('Avval THE HISOBCHI hisobiga kiring (yuqori öng burçak)'); return null; }
    if (h.hisob && !h.hisob.telegram) { xabar('Hisobingizga Telegram ulanmagan: THE HISOBCHI kabinetida Telegram\'ni ulang, keyin qayta bosing'); return null; }
    return h;
  }
  function tgFayl(nom, b, tugma, okFn) {
    var h = tgTayyor(); if (!h) return;
    var s64 = '', i; for (i = 0; i < b.length; i += 32768) s64 += String.fromCharCode.apply(null, b.subarray(i, i + 32768));
    if (tugma && !tugma.dataset.nom) tugma.dataset.nom = tugma.dataset.matn || tugma.textContent;
    var asl = tugma && tugma.dataset.nom; if (tugma) { tugma.disabled = true; tugma.textContent = 'Yuborilmoqda…'; }
    var tugadi = function (ok, m) { if (tugma) { tugma.disabled = false; tugma.innerHTML = ok ? '✓ ' + asl.replace(/^✓ /, '') : asl; if (ok) tugma.classList.add('tg-ok'); } xabar(m); };
    apiSor('/hisob/telegram-fayl', { nom: nom, fayl: btoa(s64), izoh: 'THE HISOBCHI Ijara — ' + nom.replace(/\.(docx|xlsx|pdf|json)$/i, '') }, h.belgi).then(function (j) {
      if (j.ok) { tugadi(true, 'Telegram\'ingizga yuborildi: ' + nom); if (okFn) okFn(); }
      else if (j.xato === 'telegram-yoq') tugadi(false, 'Hisobingizga Telegram ulanmagan: THE HISOBCHI kabinetida Telegram\'ni ulang');
      else if (j.xato === 'kirilmagan') tugadi(false, 'Hisobdan çiqib ketilgan — qayta kiring');
      else if (j.xato === 'kop') tugadi(false, 'Bir soatda juda köp yuborildi — birozdan keyin urinib köring');
      else if (j.xato === 'hajm') tugadi(false, 'Fayl juda katta (5 MB dan oşmasin)');
      else tugadi(false, 'Yuborib bölmadi — internetni tekşirib, qayta urinib köring');
    }, function () { tugadi(false, 'Yuborib bölmadi — internetni tekşirib, qayta urinib köring'); });
  }
  function tgOyna(sh) {   // şu şartnomaning barça hujjatlari bitta röyxatda: bosilgani Telegram'ga ketadi
    if (!tgTayyor()) return;
    var t = function (amal, matn, d) { return '<button class="btn ghost tg-h" data-act="tgHujjat" data-amal="' + amal + '" data-matn="' + esc(matn) + '"' + Object.keys(d).map(function (k) { return ' data-' + k + '="' + esc(d[k]) + '"'; }).join('') + '>' + matn + '</button>'; };
    var L = (sh.tolovlar || []).slice().sort(function (a, b) { return a.sana < b.sana ? -1 : a.sana > b.sana ? 1 : 0; });
    var h = '<h1>Telegramga yuboriş</h1><div class="izoh" style="margin-bottom:12px">Bosilgan hujjat PDF bölib THE HISOBCHI boti orqali Telegram\'ingizga keladi. U yerdan ijaraçiga yoki boşqa odamga uzatişingiz mumkin.</div><div class="tg-r">' +
      t('wordSh', 'Şartnoma', { id: sh.id }) + t('grafikPdf', 'Tölov grafigi', { id: sh.id }) + t('wordAkt', 'Soliştiriş dalolatnomasi', { id: sh.id }) +
      (sh.dalolatnomalar || []).map(function (d) { return t('wordDal', 'Dalolatnoma — ' + sana(d.sana), { sh: sh.id, id: d.id }); }).join('') +
      L.slice().reverse().map(function (x) { return t('wordKv', 'Kvitansiya №' + (L.indexOf(x) + 1) + ' — ' + sana(x.sana) + ', ' + fmt(x.summa), { sh: sh.id, id: x.id }); }).join('') +
      '</div><div class="tugmalar"><button class="btn" data-act="yop">Yopiş</button></div>';
    och(h);
  }
  function wordBer(nom, baytlar, rekvizitsiz) {
    // Hujjatlar PDF bölib çiqadi (2026-12-19): ular faqat THIjara'da tahrirlanadi — fayl özgarmas, telefonda ham bir xil oçiladi
    var tg = TG_HUJ; TG_HUJ = null;
    if (baytlar && baytlar.xml && window.HujjatPdf) {
      var pnom = nom.replace(/\.docx$/i, '') + '.pdf';
      if (tg) { tg.disabled = true; tg.textContent = 'Tayyorlanmoqda…'; }
      window.HujjatPdf.yasa(baytlar.xml, { til: window.THtil }).then(function (b) { if (tg) tgFayl(pnom, b, tg); else faylBer(pnom, b, rekvizitsiz); },
        function (e) { if (tg) { tg.disabled = false; tg.textContent = 'Qayta urinib köring'; } xabar('PDF tayyorlab bölmadi: ' + e.message); });
      return;
    }
    if (tg) { tgFayl(nom, baytlar, tg); return; }
    faylBer(nom, baytlar, rekvizitsiz);
  }
  function faylBer(nom, baytlar, rekvizitsiz) {
    if (!rekvizitsiz && !(B.sozlama.men || {}).fio && !B.sozlama.ism) xabar('Hisob menyusidagi «Şaxsiy ma\'lumotlarim»ni töldiring — hozir hujjatda böş joy qoldi');
    if (window.thBaza && window.thBaza.hujjat) return window.thBaza.hujjat(nom, baytlar).then(function (yol) { xabar('Saqlandi va ochildi: ' + yol); }, function (e) { xabar('Hujjatni saqlab bo\'lmadi: ' + e.message); });
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([baytlar], { type: 'application/octet-stream' })); a.download = nom; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  // ---------- ijarachiga eslatma xabari (Telegram / SMS) ----------
  function eslatmaMatni(sh) {
    var h = M.holat(sh), t = shaxs(sh.tomon) || {}, ob = obyekt(sh.obyektId), men = menShaxs(), k = h.keyingi;
    var ism = (t.fio || '').split(/\s+/)[1] || t.fio || '';
    var m = 'Assalomu alaykum' + (ism ? ', ' + ism : '') + '!\n' + M.obyektNomi(ob) + ' bo\'yicha ' + sh.raqam + '-sonli ijara shartnomasi.\n';
    if (h.qarz > 0) m += 'Muddati o\'tgan to\'lov: ' + fmt(h.qarz) + ' so\'m.\n';
    if (k && (!h.qarz || k.sana >= M.bugun())) m += 'Navbatdagi to\'lov: ' + sana(k.sana) + ' — ' + fmt(k.summa - k.tolandi) + ' so\'m.\n';
    m += 'Iltimos, to\'lovni o\'z vaqtida amalga oshiring.' + (men.fio ? '\nHurmat bilan, ' + men.fio + (men.tel ? ', ' + men.tel : '') : '');
    if (window.THtil === 'ru') {
      m = 'Здравствуйте' + (ism ? ', ' + ism : '') + '!\nДоговор аренды № ' + sh.raqam + ' — ' + M.obyektNomi(ob) + '.\n';
      if (h.qarz > 0) m += 'Просроченный платёж: ' + fmt(h.qarz) + ' сум.\n';
      if (k && (!h.qarz || k.sana >= M.bugun())) m += 'Следующий платёж: ' + sana(k.sana) + ' — ' + fmt(k.summa - k.tolandi) + ' сум.\n';
      m += 'Пожалуйста, оплатите вовремя.' + (men.fio ? '\nС уважением, ' + men.fio + (men.tel ? ', ' + men.tel : '') : '');
    } else if (window.THtil === 'en') {
      m = 'Hello' + (ism ? ', ' + ism : '') + '!\nRental agreement No. ' + sh.raqam + ' — ' + M.obyektNomi(ob) + '.\n';
      if (h.qarz > 0) m += 'Overdue payment: ' + fmt(h.qarz) + ' UZS.\n';
      if (k && (!h.qarz || k.sana >= M.bugun())) m += 'Next payment: ' + sana(k.sana) + ' — ' + fmt(k.summa - k.tolandi) + ' UZS.\n';
      m += 'Please pay on time.' + (men.fio ? '\nKind regards, ' + men.fio + (men.tel ? ', ' + men.tel : '') : '');
    } else if (window.THyozuv) m = window.THyozuv(m);
    return m;
  }
  function tashqi(url) { if (window.thBaza && window.thBaza.tashqi) window.thBaza.tashqi(url); else window.open(url, '_blank'); }

  // ---------- THE HISOBCHI hisobi (Google kabi: yuqori öng burçakda profil rasmi). Belgi bazaga emas, alohida saqlanadi (zaxiraga tuşmaydi) ----------
  // Kiriş: kompyuterda — brauzer oçiladi, saytda kirgan bölsa dastur bir zumda kiradi (belgi faqat şu kompyuterdagi dasturga, 127.0.0.1 orqali qaytadi);
  // brauzer ilovasida (thehisobchi.uz/thijara) — saytdagi hisob özi ulanadi. Dastur hisobsiz ham töliq işlaydi, ma'lumotlar qurilmada qoladi.
  var API = ['https://api.thehisobchi.uz', 'https://thehisobchi-api.netlify.app'];   // asosiy va zaxira (Netlify)
  function apiSor(yol, tana, belgi) {
    var o = { method: tana ? 'POST' : 'GET', headers: {} }; if (tana) { o.headers['content-type'] = 'application/json'; o.body = JSON.stringify(tana); } if (belgi) o.headers.authorization = 'Bearer ' + belgi;
    if (window.thBaza && window.thBaza.api) return window.thBaza.api(yol, o).then(function (r) {   // kompyuter dasturi: asosiy jarayon orqali
      if (!r || r.xato) { if (yol !== '/hisob/xato') window.thBaza.api('/hisob/xato', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ joy: 'THIjara ' + yol, xato: String(r && r.xato) }) }); throw new Error(r && r.xato || 'tarmoq'); }
      var j = r.j || {}; j._kod = r.kod; return j;
    });
    var ox = ''; try { ox = localStorage.getItem('thApiYol') || ''; } catch (e) {}
    var nav = ox === API[1] ? [API[1], API[0]] : [API[0], API[1]]; nav.push(nav[0]);   // oxirgi ishlagan manzildan boshlanadi
    function urin(i) { return fetch(nav[i] + yol, o).then(function (r) { try { localStorage.setItem('thApiYol', nav[i]); } catch (e) {} return r; }, function (e) { if (i + 1 >= nav.length) throw e; return new Promise(function (r) { setTimeout(r, i === 1 ? 1500 : 0); }).then(function () { return urin(i + 1); }); }); }
    return urin(0).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._kod = r.status; return j; }); });
  }
  function hisobOl() { try { return JSON.parse(localStorage.getItem('thHisob') || 'null'); } catch (e) { return null; } }
  function hisobQoy(v) { try { if (v) localStorage.setItem('thHisob', JSON.stringify(v)); else localStorage.removeItem('thHisob'); } catch (e) {} hisobChiz();
    var nid = (v && v.belgi && v.hisob && Number(v.hisob.id)) || 0; if (BOSHLANDI && nid !== Store.hisob) location.reload(); }   // hisob almaşdi — boşqa odamning ma'lumoti bir lahza ham körinmasin
  // ---- Hisoblar böyiça (2026-12-17): kirilmagan bölsa — kiriş oynasi; har hisobning bazasi alohida
  var BOSHLANDI = false;
  function darvoza() {
    var J = $('ilova'); if (!J) return;
    document.body.classList.add('darvozada');   // kirilmaguncha «+ Yangi» va böş bölimlar körinmaydi
    J.innerHTML = '<div class="panel darvoza"><img class="darvoza-b" src="belgi.svg" alt="" width="64" height="64"><h1>THE HISOBCHI Ijara\'ga xuş kelibsiz</h1><p>Ma\'lumotlaringizni köriş uçun THE HISOBCHI hisobingizga kiring. Bitta kompyuterda bir neçta kişi işlasa, har kim faqat öz obyekt va şartnomalarini köradi.</p>' +
      '<div class="tugmalar"><button class="btn" data-act="hisobKir"' + (KIRMOQDA ? ' disabled' : '') + '>' + (KIRMOQDA ? 'Kutilmoqda…' : 'THE HISOBCHI hisobi bilan kiriş') + '</button></div>' +
      '<p class="izoh">Ma\'lumotlar şu qurilmada saqlanadi, hisobga yuborilmaydi.</p>' +
      // kirişdan oldin ham til tanlanadi — bitta tugma, ro'yxatdan tanlaş (2026-12-21)
      '<label class="darvoza-til"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9s1.3-6.4 3.8-9z"/></svg><select data-til aria-label="Til · Тил · Язык · Language">' + [['uz', 'Özbekça'], ['kiril', 'Ўзбекча'], ['ru', 'Русский'], ['en', 'English']].map(function (t) { return '<option value="' + t[0] + '"' + ((window.THtil || 'uz') === t[0] ? ' selected' : '') + ' data-asl>' + t[1] + '</option>'; }).join('') + '</select></label></div>';
  }
  function eskiTekshir() {   // hisoblarga ajratilmagan eski umumiy baza — bir marta, egasi biriktiradi
    if (B.eskiRad || B.obyektlar.length || B.shartnomalar.length) return;
    Store.eskiBaza().then(function (e) {
      if (!e || !(e.obyekt || e.shartnoma || e.shaxs)) return;
      och('<h1>Avvalgi ma\'lumotlar</h1><p>Bu qurilmada hali hech bir hisobga biriktirilmagan ma\'lumotlar bor: ' + e.obyekt + ' ta obyekt, ' + e.shartnoma + ' ta şartnoma, ' + e.shaxs + ' ta şaxs.</p><p>Ular sizniki bölsa — hisobingizga biriktiring. Şundan keyin ular faqat sizning hisobingizda körinadi. Boşqa odamniki bölsa — «Meniki emas»ni bosing, u öz hisobi bilan kirib, özi biriktiradi.</p>' +
        '<div class="tugmalar"><button class="btn ghost" data-act="eskiRad">Meniki emas</button><button class="btn" data-act="eskiOl">Menga biriktiriş</button></div>');
    }).catch(function () {});
  }
  var SAYTDA = /(^|\.)thehisobchi\.uz$/.test(location.hostname), KIRMOQDA = false, HMENYU = false;
  function saytBelgi() { try { return SAYTDA ? localStorage.getItem('thKab') || '' : ''; } catch (e) { return ''; } }
  var RANG = ['#696A30', '#2E6B5A', '#8A5A2E', '#3F6476', '#7A4E6B', '#4E6B2E'];
  function avatar(h, o) {
    var p = (h && h.hisob) || {}, s = p.email || p.ism || '', n = 0; for (var i = 0; i < s.length; i++) n += s.charCodeAt(i);
    var harf = esc(((p.ism || p.email || 'T').replace(/^@/, '')[0] || 'T').toUpperCase());
    return '<span class="hsr" style="width:' + o + 'px;height:' + o + 'px;font-size:' + Math.round(o * .44) + 'px;background:' + RANG[n % RANG.length] + '"><bdi data-asl>' + harf + '</bdi>' +
      (p.rasm ? '<img alt="" referrerpolicy="no-referrer" src="' + esc(p.rasm.replace(/=s\d+-c$/, '=s' + (o * 2) + '-c')) + '">' : '') + '</span>';
  }
  document.addEventListener('error', function (e) { var t = e.target; if (t && t.tagName === 'IMG' && t.parentNode && t.parentNode.classList && t.parentNode.classList.contains('hsr')) t.remove(); }, true);   // profil rasmi yuklanmasa — bosh harf qoladi
  // Bepul tarif (THE HISOBCHI hisobi): hisobga faqat obyektlar SONI yuboriladi — obyektning özi emas. VIP (sayt egasi) — çeklovsiz.
  function obyektSoni() { return B && B.obyektlar ? B.obyektlar.length : 0; }   // baza hali yuklanmagan bölsa — 0
  function tarifYubor(belgi, t) {
    var n = obyektSoni(); if (!belgi || (t && t.ishlatildi === n)) return;
    apiSor('/hisob/foydalanish', { son: n }, belgi).then(function (j) { if (j.ok && j.tarif) { var h = hisobOl(); if (h && h.belgi === belgi) hisobQoy({ belgi: belgi, hisob: h.hisob, tarif: j.tarif, disk: h.disk || null }); } }).catch(function () {});
  }
  function tarifHtml() {   // menyu va bosh sahifa uçun
    var h = hisobOl(), t = h && h.tarif; if (!t) return '';
    if (t.vip) return '<div class="hsm-vip"><span class="vipb">VIP</span> Barça imkoniyatlar yoqilgan, çeklovsiz</div>';
    if (!t.limit) return '';
    var n = obyektSoni(), f = Math.min(1, n / t.limit);
    return '<div class="hsm-tf' + (n >= t.limit ? ' tola' : f >= .8 ? ' yaqin' : '') + '"><span>Obyektlar: ' + n + ' / ' + t.limit + '</span><i style="width:' + Math.round(f * 100) + '%"></i></div>';
  }
  // çegaraga yetganda yangi obyekt qöşilmaydi (mavjudlari işlayveradi); qöşimça joy — kabinetda (2026-12-20)
  function tarifTola() {
    var h = hisobOl(), t = h && h.tarif; if (!t || t.vip || !t.limit || obyektSoni() < t.limit) return false;
    och('<h1>Obyekt joylari band</h1><p>Hozir ' + obyektSoni() + ' ta obyekt bor — bepul tarif va obunadagi joylarning hammasi band. Mavjud obyektlar va barça ma\'lumotlar avvalgidek işlayveradi.</p>' +
      '<p>Yana obyekt qöşiş uçun THE HISOBCHI kabinetida qöşimça joy oling: «Hamyon va obuna» → «THE HISOBCHI Ijara — qöşimça obyektlar». Joyni oldindan, 1, 3, 6 yoki 12 oyga olsa böladi — uzoq muddatga arzonroq.</p>' +
      '<div class="tugmalar"><button class="btn ghost" data-act="yop">Yopiş</button><a class="btn" href="https://thehisobchi.uz/kabinet.html#obuna" target="_blank" rel="noopener">Kabinetda joy oliş</a></div>');
    return true;
  }
  function tarifOgoh() {   // chegaraga yaqinlaşsa — oldindan, oçiq; töldi — ma'lumot saqlanadi
    var h = hisobOl(), t = h && h.tarif; if (!t || t.vip || !t.limit) return '';
    var n = obyektSoni(); if (n < t.limit * .8) return '';
    return '<div class="panel tf-ogoh' + (n >= t.limit ? ' tola' : '') + '"><b>' + (n >= t.limit ? 'Obyekt joylari band: ' + n + ' / ' + t.limit : 'Obyekt joylari tugaşiga oz qoldi: ' + n + ' / ' + t.limit) + '</b>' +
      '<p>' + (n >= t.limit ? 'Barça ma’lumotlaringiz saqlanadi va işlayveradi. Yana obyekt qöşiş uçun kabinetdagi «Hamyon va obuna» bölimida qöşimça joy oling.' : 'Köproq joy kerak bölsa, kabinetdagi «Hamyon va obuna» bölimida oldindan oliş mumkin. Ma’lumotlaringiz heç qaçon öçmaydi.') + '</p></div>';
  }
  function hisobChiz() {
    var J = $('hisobJoy'); if (!J) return; var h = hisobOl();
    if (!h || !h.belgi) { J.innerHTML = '<button class="hskir" data-act="hisobKir"' + (KIRMOQDA ? ' disabled' : '') + '>' + (KIRMOQDA ? 'Kutilmoqda…' : 'Kiriş') + '</button>' + (KIRMOQDA ? '<div class="hsm hsm-kut"><p>Brauzerda THE HISOBCHI oçildi. Hisobingizga kiring — dastur özi davom etadi.</p><p class="hsm-iz">Brauzer oçilmagan yoki sahifa yopilib ketgan bölsa, «Qayta oçiş»ni bosing.</p><div class="qator"><button class="btn" data-act="hisobQayta">Qayta oçiş</button><button class="btn ghost" data-act="hisobBekor">Bekor qiliş</button></div></div>' : ''); return; }
    var p = h.hisob || {};
    J.innerHTML = '<button class="hsb" data-act="hisobMenyu" aria-label="THE HISOBCHI hisobi" aria-expanded="' + HMENYU + '">' + avatar(h, 32) + '</button>';
    if (HMENYU && window.THHisobOyna) {   // hisob oynasi — barça TH dasturlarida bir xil (umumiy th-hisob-oyna.js)
      J.appendChild(window.THHisobOyna.panel({ p: p, til: 'uz', tun: false,
        dastur: { nom: 'THE HISOBCHI Ijara', rang: '#1F6F78', ikon: 'belgi.svg', tarif: h.tarif || {}, son: obyektSoni(), birlik: ['Obyektlar', 'Объекты'] },
        kabinet: function () { AMAL.hisobKabinet(); }, chiqish: function () { AMAL.hisobChiq(); },
        havola: SAYTDA ? null : tashqi }));
    }
  }
  function hisobKirdi(belgi, hisob) {
    KIRMOQDA = false; HMENYU = false;
    if (hisob) { hisobQoy({ belgi: belgi, hisob: hisob }); xabar('Hisobga kirdingiz'); return; }
    apiSor('/hisob/men', null, belgi).then(function (j) { if (j.hisob) { hisobQoy({ belgi: belgi, hisob: j.hisob }); xabar('Hisobga kirdingiz'); } else hisobChiz(); }).catch(function () { hisobQoy({ belgi: belgi, hisob: {} }); setTimeout(function () { hisobOxirgi = 0; hisobYangila(false); }, 5000); });
  }
  function saytdanUla(jim) {   // brauzer ilovasi: saytda kirgan hisob bilan
    var b = saytBelgi(); if (!b) return false;
    apiSor('/hisob/dastur/belgi', { dastur: 'thijara', nom: 'THE HISOBCHI Ijara — ' + (/Android|iPhone|iPad/.test(navigator.userAgent) ? 'telefon' : 'brauzer') }, b).then(function (j) { if (j.belgi) hisobKirdi(j.belgi, j.hisob); else if (!jim) xabar('Serverga ulanib bölmadi. Internetni tekşiring'); }).catch(function () { if (!jim) xabar('Serverga ulanib bölmadi. Internetni tekşiring'); });
    return true;
  }
  var BRAUZERDA = !window.thBaza && !(window.matchMedia && matchMedia('(display-mode: standalone)').matches) && !navigator.standalone, IMENYU = false;
  var SAYT = SAYTDA ? '' : 'https://thehisobchi.uz';
  // Tepadagi til tugmasi — hisob (kabinet) tugmasi yonida, barça TH dasturlarida bir xil joyda (2026-12-21)
  function tilChiz() { var J = $('tilJoy'); if (!J) return;
    J.innerHTML = '<label class="tiltepa" title="Til · Тил · Язык · Language"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9s1.3-6.4 3.8-9z"/></svg><select data-til aria-label="Til · Тил · Язык · Language">' + [['uz', 'Özbekça'], ['kiril', 'Ўзбекча'], ['ru', 'Русский'], ['en', 'English']].map(function (t) { return '<option value="' + t[0] + '"' + ((window.THtil || 'uz') === t[0] ? ' selected' : '') + ' data-asl>' + t[1] + '</option>'; }).join('') + '</select></label>'; }
  function ilovaChiz() { var J = $('ilovaJoy'); if (J) J.textContent = ''; }   // dasturlar ro'yxati hisob oynasida körsatilmaydi — Google kabi; hammasi kabinetda (2026-12-20)

  document.addEventListener('click', function (ev) { if (IMENYU && !ev.target.closest('#ilovaJoy')) { IMENYU = false; ilovaChiz(); } });
  setTimeout(ilovaChiz, 0);
  document.addEventListener('click', function (ev) { if (HMENYU && !ev.target.closest('#hisobJoy')) { HMENYU = false; hisobChiz(); } });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && HMENYU) { HMENYU = false; hisobChiz(); } });
  // ism va rasm (Google'dagi) dastur oçilganda, keyin har 2 daqiqada va oynaga qaytilganda yangilanadi;
  // kabinetdan çiqarilgan bölsa — kirilmagan holatga qaytadi (internet bölmasa — hech narsa özgarmaydi)
  // çiqiş: dasturdagi belgi bekor qilinadi; sayt ichida (brauzer ilovasi) — saytdagi hisobdan ham, Google kabi bitta hisob
  function hisobChiqish(jim) {
    var h = hisobOl(); if (h && h.belgi) apiSor('/hisob/chiqish', {}, h.belgi).catch(function () {});
    if (SAYTDA && !jim) { var b = saytBelgi(); if (b) apiSor('/hisob/chiqish', {}, b).catch(function () {}); try { localStorage.removeItem('thKab'); localStorage.removeItem('thMen'); } catch (e) {} }
    hisobQoy(null); if (!jim) xabar('Hisobdan çiqildi');
  }
  var hisobOxirgi = 0;
  function hisobYangila(birinchi) {
    if (!birinchi && (document.hidden || KIRMOQDA || Date.now() - hisobOxirgi < 110000)) return;
    hisobOxirgi = Date.now(); var h = hisobOl();
    if (!h || !h.belgi) { if (birinchi || SAYTDA) saytdanUla(true); return; }
    if (SAYTDA && !saytBelgi()) { hisobChiqish(true); return; }   // saytdan çiqilgan — brauzer ilovasidan ham (Google kabi)
    apiSor('/hisob/men', null, h.belgi).then(function (j) {
      if (j._kod === 200 && j.hisob) {
        var sinxEdi = sinxYoqmi();
        if (JSON.stringify(j.hisob) !== JSON.stringify(h.hisob) || JSON.stringify(j.tarif) !== JSON.stringify(h.tarif) || JSON.stringify(j.disk) !== JSON.stringify(h.disk)) try { hisobQoy({ belgi: h.belgi, hisob: j.hisob, tarif: j.tarif || null, disk: j.disk || null }); } catch (e) {}   // çizişdagi xato sinxronni töxtatmasin
        if (j.disk && j.disk.sinx && (birinchi || !sinxEdi)) sinxRej(1500);   // dastur oçilganda (yoki boşqa joyda yoqilganda) — Diskdagi özgarişlar darhol olinadi
        try { tarifYubor(h.belgi, j.tarif); if (j.shaxs) shaxsKel(j.shaxs); } catch (e) {}   // dastur oçilganda (yoki boşqa joyda yoqilganda) — Diskdagi özgarişlar darhol olinadi
      }
      else if (j._kod === 401) hisobQoy(null);
    }).catch(function () { setTimeout(function () { hisobOxirgi = 0; hisobYangila(false); }, 20000); });   // internet provayderi ulanişni uzsa — 20 soniyadan söng yana
  }
  tilChiz();
  setTimeout(function () { hisobChiz(); hisobYangila(true); }, 300);
  setInterval(function () { hisobYangila(false); }, 120000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) hisobYangila(false); });

  // ---------- amallar ----------
  var AMAL = {
    bolim: function (e) { S.qidir = ''; ot(e.dataset.v); },
    yop: yop,
    yonTab: function (e) { S.yon = e.dataset.v; chiz(); },
    shYon: function (e) { S.shYon = e.dataset.v; chiz(); },
    yangiMenyu: function () { och('<h1>Nima qöşamiz?</h1><div class="qator"><button class="btn" data-act="shYangi">Şartnoma</button><button class="btn ghost" data-act="obyektYangi">Obyekt</button><button class="btn ghost" data-act="shaxsYangi">Şaxs</button></div><div class="tugmalar"><button class="btn ghost" data-act="yop">Yopiş</button></div>'); },
    obyektYangi: function () { if (tarifTola()) return; obyektForma(); },
    obyektTahrir: function (e) { obyektForma(obyekt(e.dataset.id)); },
    bolakYangi: function (e) { obyektForma(null, obyekt(e.dataset.id)); },
    obyektOch: function (e) { yop(); ot('obyekt', e.dataset.id); },
    formaTur: function () { var t = qiymat('tur'), el = $('turMaydon'), eski = {}; Array.prototype.forEach.call(el.querySelectorAll('[name^="f_"]'), function (i) { if (i.value) eski[i.name.slice(2)] = i.value; }); el.className = (M.TURLAR[t] || {}).karta ? 'tp-joy' : 'ustun2'; el.innerHTML = turMaydon(t, eski); },
    formaEga: function (e) { if (e.value === '__yangi') return shaxsForma(null, 'obyekt'); $('komQ').hidden = e.value === 'men'; },
    obyektSaqla: function (e) {
      var o = e.dataset.id ? obyekt(e.dataset.id) : { id: M.id(), yaratildi: M.bugun(), ota: e.dataset.ota || null }, tur = qiymat('tur'), f = {};
      (M.TURLAR[tur] || M.TURLAR.boshqa).m.forEach(function (m) { var v = qiymat('f_' + m[0]); if (v) f[m[0]] = m[0] === 'davlatRaqam' ? raqamFmt(v) : m[0] === 'texpasport' ? v.toUpperCase().replace(/\s+/g, ' ') : m[0] === 'vin' ? v.toUpperCase().replace(/\s+/g, '') : m[0] === 'dvigatel' ? v.toUpperCase().replace(/\s+/g, ' ') : v; });
      if (f.vin && f.vin.length !== 17 && !e.dataset.vinOk) { e.dataset.vinOk = '1'; xabar('VIN odatda 17 ta belgidan iborat — tekşirib, yana «Saqlaş»ni bosing'); return; }
      o.tur = tur; o.nom = qiymat('nom'); o.f = f; o.egasi = qiymat('egasi') || 'men'; o.komissiya = son(qiymat('komissiya')); o.narx = son(qiymat('narx')); o.izoh = qiymat('izoh');
      if (!o.nom && !f.davlatRaqam && !f.manzil && !f.model) { xabar('Nomini yoki asosiy ma\'lumotini (raqam, manzil, model) kiriting'); return; }
      if (f.davlatRaqam && B.obyektlar.some(function (x) { return x.id !== o.id && x.f && raqamFmt(x.f.davlatRaqam).replace(/ /g, '') === f.davlatRaqam.replace(/ /g, ''); })) { xabar('Bu davlat raqamli avtomobil allaqaçon bor'); return; }
      var fl = Array.prototype.slice.call(($('oyna').querySelector('[name="rasmlar"]') || {}).files || []);
      Promise.all(fl.slice(0, 8).map(rasmKichrayt)).then(function (r) {
        o.rasmlar = (o.rasmlar || []).concat(r.filter(Boolean)).slice(0, 8);
        if (!e.dataset.id && tarifTola()) return;
        if (!e.dataset.id) B.obyektlar.push(o);
        saqla('Saqlandi'); yop(); ot('obyekt', o.id);
      });
    },
    obyektOchir: function (e) {
      var id = e.dataset.id, n = B.shartnomalar.filter(function (s) { return s.obyektId === id; }).length;
      if (n) { xabar('Bu obyektda ' + n + ' ta şartnoma bor — avval ularni öçiring'); return; }
      tasdiq('Obyekt öçirilsinmi? Uning xarajatlari ham öçadi.', function () { B.obyektlar = B.obyektlar.filter(function (o) { return o.id !== id; }); B.obyektlar.forEach(function (o) { if (o.ota === id) o.ota = null; }); B.xarajatlar = B.xarajatlar.filter(function (x) { return x.obyektId !== id; }); B.hisoblar = (B.hisoblar || []).filter(function (x) { return x.obyektId !== id; }); saqla('Öçirildi'); yop(); ot('obyektlar'); });
    },
    xarajatYangi: function (e) { och('<h1>Xarajat qöşiş</h1><div class="ustun2">' + fld('sana', 'Sana', M.bugun(), 'date') + fld('summa', 'Summa', '', 'text', ' inputmode="decimal"') + sel('tur', 'Turi', [['Ta\'mir', 'Ta\'mir'], ['Sug\'urta', 'Sug\'urta'], ['Texnik körik', 'Texnik körik'], ['Kommunal', 'Kommunal'], ['Soliq', 'Soliq'], ['Jarima', 'Jarima'], ['Boşqa', 'Boşqa']], 'Ta\'mir') + fld('izoh', 'Izoh', '') + '</div><label class="ch"><input type="checkbox" name="egaHisobidan"> Ega hisobidan (boşqaruvdagi obyekt — egaga beriladigan summadan ayriladi)</label><div class="tugmalar"><button class="btn ghost" data-act="yop">Bekor qiliş</button><button class="btn" data-act="xarajatSaqla" data-id="' + e.dataset.id + '">Saqlaş</button></div>'); },
    xarajatSaqla: function (e) { var s = son(qiymat('summa')); if (!s) { xabar('Summani kiriting'); return; } B.xarajatlar.push({ id: M.id(), obyektId: e.dataset.id, sana: qiymat('sana'), summa: H.T(s), tur: qiymat('tur'), izoh: qiymat('izoh'), egaHisobidan: qiymat('egaHisobidan') }); saqla('Xarajat qöşildi'); yop(); chiz(); },
    xarajatOchir: function (e) { var id = e.dataset.id; tasdiq('Xarajat öçirilsinmi?', function () { B.xarajatlar = B.xarajatlar.filter(function (x) { return x.id !== id; }); saqla('Öçirildi'); yop(); chiz(); }); },

    shaxsYangi: function () { shaxsForma(); },
    shaxsTahrir: function (e) { shaxsForma(shaxs(e.dataset.id)); },
    shaxsOch: function (e) { yop(); ot('shaxs', e.dataset.id); },
    shaxsSaqla: function (e) {
      var fio = qiymat('fio'); if (!fio) { xabar('F.I.Ş. ni kiriting'); return; }
      var s = e.dataset.id ? shaxs(e.dataset.id) : { id: M.id() };
      ['fio', 'tel', 'tel2', 'pinfl', 'pasport', 'manzil', 'izoh'].forEach(function (k) { s[k] = qiymat(k); });
      if (!e.dataset.id) B.shaxslar.push(s);
      saqla('Saqlandi'); var q = shaxsForma.qaytish; shaxsForma.qaytish = null;
      if (q === 'sh') { var d = shForma.qoralama; shForma.qoralama = null; d.tomon = s.id; shForma(d.id ? d : null, d.obyektId); if (!d.id) setTimeout(function () { $('oyna').querySelector('[name="tomon"]').value = s.id; ['yonalish', 'tur', 'oylar', 'tolovKuni', 'boshSana', 'sana', 'oylik', 'narx', 'boshlangich', 'ustama'].forEach(function (k) { var el = $('oyna').querySelector('[name="' + k + '"]'); if (el && d[k] != null) el.value = d[k]; }); shKorish(); }); return; }
      if (q === 'obyekt') { obyektForma(); $('oyna').querySelector('[name="egasi"]').value = s.id; $('komQ').hidden = false; return; }
      yop(); ot('shaxs', s.id);
    },
    shaxsOchir: function (e) {
      var id = e.dataset.id; if (B.shartnomalar.some(function (s) { return s.tomon === id; }) || B.obyektlar.some(function (o) { return o.egasi === id; })) { xabar('Bu şaxsning şartnomalari yoki obyektlari bor — avval ularni öçiring'); return; }
      tasdiq('Şaxs öçirilsinmi?', function () { B.shaxslar = B.shaxslar.filter(function (s) { return s.id !== id; }); saqla('Öçirildi'); yop(); ot('shaxslar'); });
    },
    otkazmaYangi: function (e) { var r = M.egaHisobot(B, e.dataset.id); och('<h1>Egaga ötkazma — ' + ue(ism(e.dataset.id)) + '</h1><div class="ustun2">' + fld('sana', 'Sana', M.bugun(), 'date') + fld('summa', 'Summa', r.qoldiq > 0 ? r.qoldiq / 100 : '', 'text', ' inputmode="decimal"') + '</div>' + fld('izoh', 'Izoh', '') + '<div class="tugmalar"><button class="btn ghost" data-act="yop">Bekor qiliş</button><button class="btn" data-act="otkazmaSaqla" data-id="' + e.dataset.id + '">Saqlaş</button></div>'); },
    otkazmaSaqla: function (e) { var s = son(qiymat('summa')); if (!s) { xabar('Summani kiriting'); return; } B.otkazmalar.push({ id: M.id(), shaxsId: e.dataset.id, sana: qiymat('sana'), summa: H.T(s), izoh: qiymat('izoh') }); saqla('Ötkazma qöşildi'); yop(); chiz(); },
    otkazmaOchir: function (e) { var id = e.dataset.id; tasdiq('Ötkazma öçirilsinmi?', function () { B.otkazmalar = B.otkazmalar.filter(function (x) { return x.id !== id; }); saqla('Öçirildi'); yop(); chiz(); }); },

    shYangi: function (e) { shForma(null, e.dataset.ob || ''); },
    shTahrir: function (e) { shForma(shartnoma(e.dataset.id)); },
    shOch: function (e) { yop(); ot('shartnoma', e.dataset.id); },
    shQayt: function () { shKorish(); },
    shSaqla: function (e) {
      if (qiymat('tomon') === '__yangi') { shForma.qoralama = Object.assign({ id: e.dataset.id || null }, shFormaParam(), { yonalish: qiymat('yonalish'), obyektId: qiymat('obyektId'), sana: qiymat('sana'), ustama: qiymat('ustama') }); shaxsForma(null, 'sh'); return; }
      var obId = qiymat('obyektId'), tomon = qiymat('tomon'); if (!obId) { xabar('Obyektni tanlang'); return; } if (!tomon) { xabar((qiymat('yonalish') === 'oldim' ? 'Ijaraga beruvçini' : 'Ijarachini') + ' tanlang'); return; }
      var p = shFormaParam(), j; try { j = M.jadvalQur(p); } catch (x) { xabar(x.message); return; }
      if (p.tur === 'ijara' && !p.oylik) { xabar('Oylik ijara haqini kiriting'); return; } if (p.tur === 'vikup' && !p.narx) { xabar('Narxini kiriting'); return; }
      var sh = e.dataset.id ? shartnoma(e.dataset.id) : { id: M.id(), raqam: 'IJ-' + String(B.keyingiRaqam++).padStart(4, '0'), holat: 'faol', tolovlar: [], dalolatnomalar: [], garov: { summa: 0, ushlandi: [], qaytarildi: [] } };
      var band = qiymat('yonalish') === 'berdim' && B.shartnomalar.filter(function (x) { return x.id !== sh.id && x.holat === 'faol' && x.obyektId === obId && x.yonalish === 'berdim'; })[0];
      Object.assign(sh, p, { yonalish: qiymat('yonalish'), obyektId: obId, tomon: tomon, sana: qiymat('sana'), izoh: qiymat('izoh'), korinish: { egaIjarachini: qiymat('egaIjarachini'), ijarachiEgani: qiymat('ijarachiEgani') }, jadval: j.qatorlar, tugashSana: j.tugash || null });
      delete sh.penyaFoiz; delete sh.penyaImtiyoz; delete sh.penyaChegara;
      sh.garov = sh.garov || { ushlandi: [], qaytarildi: [] }; sh.garov.summa = H.T(son(qiymat('garov')));
      if (!e.dataset.id) B.shartnomalar.push(sh);
      saqla(band ? 'Saqlandi. Diqqat: bu obyekt ' + band.raqam + ' bo\'yiça ham ijarada turibdi' : 'Saqlandi'); yop(); ot('shartnoma', sh.id);
    },
    shYakun: function (e) { var sh = shartnoma(e.dataset.id), h = M.holat(sh); och('<h1>Şartnomani yakunlaş</h1><p>' + (h.qolganJami ? 'Jadval bo\'yiça hali <b>' + fmt(h.qolganJami) + '</b> tölanmagan. ' : 'Jadval to\'liq tölangan. ') + (M.garovQoldiq(sh) ? 'Garovdan <b>' + fmt(M.garovQoldiq(sh)) + '</b> qaytarilmagan.' : '') + '</p><div class="tugmalar"><button class="btn ghost" data-act="yop">Bekor qiliş</button><button class="btn" data-act="shYakunOk" data-id="' + sh.id + '">Yakunlaş</button></div>'); },
    shYakunOk: function (e) { var sh = shartnoma(e.dataset.id); sh.holat = 'yakunlangan'; sh.yakunSana = M.bugun(); saqla('Yakunlandi'); yop(); chiz(); },
    shQayta: function (e) { var sh = shartnoma(e.dataset.id); sh.holat = 'faol'; saqla('Faollaştirildi'); chiz(); },
    shOchir: function (e) { var id = e.dataset.id, sh = shartnoma(id); tasdiq('<b>' + ue(sh.raqam) + '</b> şartnomasi va uning ' + (sh.tolovlar || []).length + ' ta tölovi öçirilsinmi? Buni qaytarib bo\'lmaydi.', function () { B.shartnomalar = B.shartnomalar.filter(function (s) { return s.id !== id; }); saqla('Öçirildi'); yop(); ot('shartnomalar'); }); },
    tgOyna: function (e) { tgOyna(shartnoma(e.dataset.id)); },
    tgHujjat: function (e) {   // tanlangan hujjat Word/Excel kabi yasaladi, lekin saqlanmasdan Telegram'ga yuboriladi
      var f = AMAL[e.dataset.amal]; if (!f || TG_HUJ) return;
      TG_HUJ = e; try { f(e); } finally { TG_HUJ = null; }
    },
    grafikPdf: function (e) { var sh = shartnoma(e.dataset.id); wordBer(faylNom(sh.raqam + (window.THtil === 'ru' ? ' grafik platezhey' : window.THtil === 'en' ? ' payment schedule' : ' tolov grafigi')) + '.docx', grafikHujjat(sh), true); },
    grafikExcel: function (e) { var sh = shartnoma(e.dataset.id); wordBer(faylNom(sh.raqam + (window.THtil === 'ru' ? ' grafik platezhey' : window.THtil === 'en' ? ' payment schedule' : ' tolov grafigi')) + '.xlsx', grafikXlsx(sh), true); },
    menForma: function () { HMENYU = false; hisobChiz(); if (!kabinetOch('shaxs')) menForma(); },
    tolovYangi: function (e) { tolovForma(shartnoma(e.dataset.id)); },
    tolovQator: function (e) { tolovForma(shartnoma(e.dataset.id), Number(e.dataset.s) || 0); },
    tolovTahrir: function (e) { var sh = shartnoma(e.dataset.sh), t = (sh.tolovlar || []).filter(function (x) { return x.id === e.dataset.id; })[0]; if (t) tolovForma(sh, 0, t); },
    tolovSaqla: function (e) { var sh = shartnoma(e.dataset.id), s = son(qiymat('summa')); if (!s || s < 0) { xabar('Summani kiriting'); return; }
      if (e.dataset.tid) {   // tahrir: eski qiymat tarixda qoladi (kim, qaçon, nima edi) — xato tuzatilgani körinib tursin
        var t = sh.tolovlar.filter(function (x) { return x.id === e.dataset.tid; })[0]; if (!t) { yop(); return; }
        var yangi = { sana: qiymat('sana') || t.sana, summa: H.T(s), usul: qiymat('usul'), izoh: qiymat('izoh') };
        if (yangi.sana !== t.sana || yangi.summa !== t.summa || yangi.usul !== t.usul || yangi.izoh !== (t.izoh || '')) { (t.tarix = t.tarix || []).push({ vaqt: new Date().toISOString(), sana: t.sana, summa: t.summa, usul: t.usul, izoh: t.izoh || '' }); Object.assign(t, yangi); }
        saqla('Tölov tahrirlandi: ' + fmt(t.summa) + ', ' + sana(t.sana)); yop(); chiz(); return; }
      sh.tolovlar.push({ id: M.id(), sana: qiymat('sana') || M.bugun(), summa: H.T(s), usul: qiymat('usul'), izoh: qiymat('izoh')}); saqla('Tölov qabul qilindi: ' + fmt(H.T(s))); yop(); chiz(); },
    tolovOchir: function (e) { var sh = shartnoma(e.dataset.sh), id = e.dataset.id; tasdiq('Tölov öçirilsinmi?', function () { sh.tolovlar = sh.tolovlar.filter(function (t) { return t.id !== id; }); saqla('Öçirildi'); yop(); chiz(); }); },
    garovAmal: function (e) { var t = e.dataset.v; och('<h1>Garov: ' + (t === 'ushlandi' ? 'uşlab qoliş' : 'qaytariş') + '</h1><div class="ustun2">' + fld('sana', 'Sana', M.bugun(), 'date') + fld('summa', 'Summa', M.garovQoldiq(shartnoma(e.dataset.id)) / 100 || '', 'text', ' inputmode="decimal"') + '</div>' + (t === 'ushlandi' ? fld('sabab', 'Sababi (ta\'mir, jarima, qarz…)', '') : '') + '<div class="tugmalar"><button class="btn ghost" data-act="yop">Bekor qiliş</button><button class="btn" data-act="garovSaqla" data-id="' + e.dataset.id + '" data-v="' + t + '">Saqlaş</button></div>'); },
    garovSaqla: function (e) { var sh = shartnoma(e.dataset.id), s = son(qiymat('summa')); if (!s) { xabar('Summani kiriting'); return; } if (H.T(s) > M.garovQoldiq(sh)) { xabar('Garov qoldig\'idan köp: ' + fmt(M.garovQoldiq(sh))); return; } sh.garov[e.dataset.v] = sh.garov[e.dataset.v] || []; sh.garov[e.dataset.v].push({ sana: qiymat('sana'), summa: H.T(s), sabab: qiymat('sabab') }); saqla('Saqlandi'); yop(); chiz(); },
    dalYangi: function (e) { dalForma(shartnoma(e.dataset.id)); },
    dalSaqla: function (e) {
      var sh = shartnoma(e.dataset.id), inp = $('oyna').querySelector('[name="rasmlar"]'), fl = Array.prototype.slice.call(inp.files || []), d = { id: M.id(), tur: qiymat('tur'), sana: qiymat('sana'), km: qiymat('km'), hisoblagich: qiymat('hisoblagich'), izoh: qiymat('izoh'), rasmlar: [] };
      Promise.all(fl.slice(0, 12).map(rasmKichrayt)).then(function (r) { d.rasmlar = r.filter(Boolean); sh.dalolatnomalar = sh.dalolatnomalar || []; sh.dalolatnomalar.push(d); saqla('Dalolatnoma saqlandi'); yop(); chiz(); });
    },
    dalOchir: function (e) { var sh = shartnoma(e.dataset.sh), id = e.dataset.id; tasdiq('Dalolatnoma va uning rasmlari öçirilsinmi?', function () { sh.dalolatnomalar = sh.dalolatnomalar.filter(function (d) { return d.id !== id; }); saqla('Öçirildi'); yop(); chiz(); }); },
    rasm: function (e) { och('<img src="' + e.getAttribute('src') + '" style="width:100%;border-radius:8px" alt=""><div class="tugmalar"><button class="btn ghost" data-act="yop">Yopiş</button></div>'); },
    hisobYangi: function (e) { hisobForma(null, e.dataset.id); },
    hisobTahrir: function (e) { hisobForma(B.hisoblar.filter(function (x) { return x.id === e.dataset.id; })[0]); },
    hisobSaqla: function (e) {
      var s = son(qiymat('summa')); if (!s) { xabar('Summani kiriting'); return; }
      B.hisoblar = B.hisoblar || [];
      var h = e.dataset.id ? B.hisoblar.filter(function (x) { return x.id === e.dataset.id; })[0] : { id: M.id(), obyektId: e.dataset.ob, tolandi: null };
      Object.assign(h, { tur: qiymat('tur'), summa: H.T(s), sana: qiymat('sana') || M.bugun(), muddat: qiymat('muddat'), davr: qiymat('davr'), zimma: qiymat('zimma'), izoh: qiymat('izoh') });
      if (!e.dataset.id) B.hisoblar.push(h);
      saqla('Saqlandi'); yop(); chiz();
    },
    hisobTol: function (e) { var h = B.hisoblar.filter(function (x) { return x.id === e.dataset.id; })[0]; h.tolandi = M.bugun(); saqla('Tölangan deb belgilandi'); chiz(); },
    hisobQayt: function (e) { var h = B.hisoblar.filter(function (x) { return x.id === e.dataset.id; })[0]; h.tolandi = null; saqla('Tölanmagan holatga qaytarildi'); chiz(); },
    hisobOchir: function (e) { var id = e.dataset.id; tasdiq('Hisob öçirilsinmi?', function () { B.hisoblar = B.hisoblar.filter(function (x) { return x.id !== id; }); saqla('Öçirildi'); yop(); chiz(); }); },
    eslatmaMatn: function (e) {
      var sh = shartnoma(e.dataset.id), t = shaxs(sh.tomon) || {};
      och('<h1>Eslatma xabari — ' + ue(t.fio || '') + '</h1><div class="izoh" style="margin-bottom:8px">Matnni özgartiriş mumkin. Yuborişni özingiz tanlaysiz.</div><textarea id="esMatn" rows="7" style="width:100%">' + esc(eslatmaMatni(sh)) + '</textarea><div class="tugmalar"><button class="btn ghost" data-act="yop">Yopiş</button><button class="btn ghost" data-act="esNusxa">Nusxalaş</button>' + (t.tel ? '<button class="btn ghost" data-act="esSms" data-tel="' + esc(t.tel) + '">SMS</button>' : '') + '<button class="btn" data-act="esTg">Telegram\'da yuboriş</button></div>');
    },
    esNusxa: function () { var m = $('esMatn').value; (navigator.clipboard ? navigator.clipboard.writeText(m) : Promise.reject()).then(function () { xabar('Nusxalandi'); }, function () { $('esMatn').select(); document.execCommand('copy'); xabar('Nusxalandi'); }); },
    esTg: function () { tashqi('tg://msg?text=' + encodeURIComponent($('esMatn').value)); },
    esSms: function (e) { tashqi('sms:' + e.dataset.tel.replace(/[^+\d]/g, '') + '?body=' + encodeURIComponent($('esMatn').value)); },
    excel: function () {
      var S2 = function (t) { return Math.round(t) / 100; }, bugun = M.bugun();
      var sh = [['Raqam', 'Yönaliş', 'Turi', 'Obyekt', 'Obyekt turi', 'Tomon', 'Telefon', 'Şartnoma sanasi', 'Boşlanişi', 'Tugaşi', 'Holati', 'Jadval jami', 'Tölangan', 'Qolgan', 'Muddati ötgan qarz']];
      B.shartnomalar.forEach(function (x) { var hh = M.holat(x), ob = obyekt(x.obyektId) || {}, t = shaxs(x.tomon) || {}, jam = (x.jadval || []).reduce(function (a, r) { return a + r.summa; }, 0), tol = (x.tolovlar || []).reduce(function (a, r) { return a + r.summa; }, 0);
        sh.push([x.raqam, x.yonalish === 'berdim' ? 'men berdim' : 'men oldim', x.tur === 'vikup' ? 'vikup' : 'ijara', M.obyektNomi(ob), (M.TURLAR[ob.tur] || {}).nom || '', t.fio || '', t.tel || '', sana(x.sana), sana(x.boshSana), x.tugashSana ? sana(x.tugashSana) : '', x.holat, S2(jam), S2(tol), S2(hh.qolganJami), S2(hh.qarz)]); });
      var tl = [['Sana', 'Şartnoma', 'Obyekt', 'Tomon', 'Yönaliş', 'Usul', 'Izoh', 'Summa']];
      B.shartnomalar.forEach(function (x) { (x.tolovlar || []).forEach(function (t) { tl.push([sana(t.sana), x.raqam, M.obyektNomi(obyekt(x.obyektId)), ism(x.tomon), (x.yonalish === 'berdim' ? 'kirim' : 'çiqim'), t.usul || '', t.izoh || '', S2(t.summa)]); }); });
      var ob = [['Obyekt', 'Turi', 'Yönaliş', 'Egasi', 'Holati', 'Kirim', 'Çiqim', 'Xarajat', 'Natija']];
      B.obyektlar.forEach(function (o) { var r = M.obyektFoyda(B, o.id); ob.push([M.obyektNomi(o), (M.TURLAR[o.tur] || {}).nom || '', M.YONALISH[M.yon(o)], ism(o.egasi), bandMi(o) ? 'ijarada' : 'böş', S2(r.kirim), S2(r.chiqim), S2(r.xarajat), S2(r.foyda)]); });
      var hs = [['Sana', 'Obyekt', 'Turi', 'Davr / qaror', 'Kim tölaydi', 'Summa', 'Tölangan sana']];
      (B.hisoblar || []).forEach(function (h) { hs.push([sana(h.sana), M.obyektNomi(obyekt(h.obyektId)), htNom(h.tur), h.davr || '', hZimma(h), S2(h.summa), h.tolandi ? sana(h.tolandi) : 'tölanmagan']); });
      var tr = (window.THtil === 'ru' || window.THtil === 'en') && window.THtarjima ? window.THtarjima : function (x) { return x; };
      var r = function (a) { return a.map(function (q) { return q.map(function (c) { return typeof c === 'string' ? tr(c).replace(/ö/g, 'o\'').replace(/ğ/g, 'g\'').replace(/ş/g, 'sh').replace(/ç/g, 'ch').replace(/Ö/g, 'O\'').replace(/Ş/g, 'Sh').replace(/Ç/g, 'Ch') : c; }); }); };
      wordBer('THIjara hisobot ' + sana(bugun) + '.xlsx', Hujjat.xlsx([
        { nom: tr('Şartnomalar'), ustunlar: [10, 12, 8, 28, 22, 28, 16, 13, 13, 13, 12, 15, 15, 15, 15], qatorlar: r(sh) },
        { nom: tr('Tölovlar'), ustunlar: [12, 10, 28, 28, 10, 12, 30, 15], qatorlar: r(tl) },
        { nom: tr('Obyektlar'), ustunlar: [30, 26, 20, 24, 10, 15, 15, 15, 15], qatorlar: r(ob) },
        { nom: tr('Kommunal va jarimalar'), ustunlar: [12, 28, 22, 18, 30, 15, 14], qatorlar: r(hs) }
      ]), true);
    },
    wordKv: function (e) {
      var sh = shartnoma(e.dataset.sh), d = hujjatMalumot(sh), L = (sh.tolovlar || []).slice().sort(function (a, b) { return a.sana < b.sana ? -1 : a.sana > b.sana ? 1 : 0; });
      d.t = L.filter(function (x) { return x.id === e.dataset.id; })[0]; d.tartib = L.indexOf(d.t) + 1;
      var oldin = L.slice(0, d.tartib).reduce(function (a, x) { return a + x.summa; }, 0);
      d.qoldiq = Math.max(0, (sh.jadval || []).reduce(function (a, r) { return a + r.summa; }, 0) - oldin);
      wordBer(faylNom(sh.raqam + ' kvitansiya ' + d.tartib + ' ' + d.t.sana) + '.docx', ikkiTil('kvitansiya', d));
    },
    wordAkt: function (e) {
      var sh = shartnoma(e.dataset.id), d = hujjatMalumot(sh), bugun = M.bugun(), Q = [];
      (sh.jadval || []).forEach(function (r) { if (r.sana <= bugun) Q.push({ sana: r.sana, mazmun: (sh.tur === 'vikup' ? 'Jadval bo\'yicha to\'lov' : 'Ijara haqi') + ' (' + r.n + '-to\'lov)', hisoblandi: r.summa }); });
      (sh.tolovlar || []).forEach(function (t) { Q.push({ sana: t.sana, mazmun: 'To\'lov qabul qilindi', tolandi: t.summa }); });
      Q.sort(function (a, b) { return a.sana < b.sana ? -1 : a.sana > b.sana ? 1 : (a.hisoblandi ? -1 : 1); });
      d.qatorlar = Q; d.sana = bugun;
      wordBer(faylNom(sh.raqam + ' solishtirish dalolatnomasi ' + bugun) + '.docx', ikkiTil('akt', d));
    },
    shUzayt: function (e) { var sh = shartnoma(e.dataset.id), dv = sh.davr || 'oy'; och('<h1>Şartnomani uzaytiriş — ' + ue(sh.raqam) + '</h1><p class="izoh">Hozir ' + (sh.tugashSana ? sana(sh.tugashSana) + ' da tugaydi' : 'tugaş sanasi belgilanmagan') + '. Qöşimça tölovlar jadval oxiriga qöşiladi, avvalgi tölovlar özgarmaydi.</p><div class="ustun2">' + fld('n', 'Qança ' + { oy: 'oyga', hafta: 'haftaga', kun: 'kunga' }[dv] + ' uzaytiriladi', '', 'number', ' min="1"') + fld('narx', 'Bir ' + { oy: 'oy', hafta: 'hafta', kun: 'kun' }[dv] + ' uchun narx', sh.oylik, 'text', ' inputmode="decimal"') + '</div><div class="tugmalar"><button class="btn ghost" data-act="yop">Bekor qiliş</button><button class="btn" data-act="shUzaytOk" data-id="' + sh.id + '">Uzaytiriş</button></div>'); },
    shUzaytOk: function (e) {
      var sh = shartnoma(e.dataset.id), n = parseInt(qiymat('n'), 10), narx = son(qiymat('narx'));
      if (!n || n < 1) { xabar('Muddatni kiriting'); return; } if (!narx) { xabar('Narxni kiriting'); return; }
      var bosh = sh.tugashSana || ((sh.jadval || []).slice(-1)[0] || {}).sana || M.bugun();
      var j = M.jadvalQur(Object.assign({}, sh, { boshSana: bosh, oylar: n, oylik: narx, tur: 'ijara' })), k = (sh.jadval || []).length;
      j.qatorlar.forEach(function (r, i) { sh.jadval.push({ n: k + i + 1, sana: r.sana, summa: r.summa }); });
      sh.oylar = (sh.oylar || 0) + n; sh.tugashSana = j.tugash; sh.oylik = narx;
      (sh.uzaytirishlar = sh.uzaytirishlar || []).push({ sana: M.bugun(), n: n, narx: narx, eskiTugash: bosh, yangiTugash: j.tugash });
      if (sh.holat !== 'faol') sh.holat = 'faol';
      saqla('Uzaytirildi: ' + sana(j.tugash) + ' gaça'); yop(); chiz();
    },
    obRasmOchir: function (e) { var o = obyekt(e.dataset.id), i = Number(e.dataset.i); tasdiq('Rasm öçirilsinmi?', function () { o.rasmlar.splice(i, 1); saqla('Öçirildi'); yop(); chiz(); }); },
    chegirma: function (e) { var sh = shartnoma(e.dataset.id), q = M.holat(sh).qolganJami; och('<h1>Chegirma — ' + ue(sh.raqam) + '</h1><p class="izoh">Qolgan summa ' + fmt(q) + '. Çegirma beruvçining öz ixtiyori bilan beriladi (masalan, muddatidan oldin tölaganda). Summa jadvalning oxirgi tölovlaridan ayriladi.</p><div class="ustun2">' + fld('summa', 'Chegirma summasi', '', 'text', ' inputmode="decimal"') + fld('izoh', 'Sababi', 'Muddatidan oldin tölagani uçun') + '</div><div class="tugmalar"><button class="btn ghost" data-act="yop">Bekor qiliş</button><button class="btn" data-act="chegirmaOk" data-id="' + sh.id + '">Çegirma beriş</button></div>'); },
    chegirmaOk: function (e) {
      var sh = shartnoma(e.dataset.id), v = H.T(son(qiymat('summa'))), q = M.holat(sh).qolganJami;
      if (!v || v < 0) { xabar('Summani kiriting'); return; } if (v > q) { xabar('Qolgan summadan köp: ' + fmt(q)); return; }
      var qol = v; for (var i = sh.jadval.length - 1; i >= 0 && qol > 0; i--) { var r = sh.jadval[i], tol = M.holat(sh).qatorlar[i].tolandi, bosh = r.summa - tol, ol = Math.min(bosh, qol); r.summa -= ol; qol -= ol; }
      sh.jadval = sh.jadval.filter(function (r) { return r.summa > 0; }).map(function (r, i) { r.n = i + 1; return r; });
      if (sh.jadval.length) sh.tugashSana = sh.jadval[sh.jadval.length - 1].sana;
      (sh.chegirmalar = sh.chegirmalar || []).push({ sana: M.bugun(), summa: v, izoh: qiymat('izoh') });
      saqla('Chegirma berildi: ' + fmt(v)); yop(); chiz();
    },
    wordEgalik: function (e) { var sh = shartnoma(e.dataset.id), d = hujjatMalumot(sh); d.sana = M.bugun(); d.jami = (sh.tolovlar || []).reduce(function (a, t) { return a + t.summa; }, 0) + H.T(sh.boshlangich || 0); wordBer(faylNom(sh.raqam + ' egalikka otkazish ' + M.obyektNomi(d.ob)) + '.docx', ikkiTil('egalik', d)); },
    qollanma: function () { wordBer(window.THtil === 'ru' ? 'THIjara rukovodstvo.docx' : window.THtil === 'en' ? 'THIjara user guide.docx' : 'THIjara qollanma.docx', HJ().qollanma(), true); },
    hisobMenyu: function () { HMENYU = !HMENYU; IMENYU = false; ilovaChiz(); hisobChiz(); },
    ilovaMenyu: function () { IMENYU = !IMENYU; HMENYU = false; hisobChiz(); ilovaChiz(); },
    hisobKir: function () {
      if (KIRMOQDA) return;
      if (window.thBaza && window.thBaza.hisobKir) {   // kompyuter dasturi
        KIRMOQDA = true; hisobChiz(); var id = (AMAL._kid = (AMAL._kid || 0) + 1);
        window.thBaza.hisobKir().then(function (r) { if (id !== AMAL._kid) return; if (r && r.belgi) hisobKirdi(r.belgi); else { KIRMOQDA = false; hisobChiz(); if (r && r.xato === 'muddat') xabar('Kiriş vaqti tugadi. Qayta urinib köring'); } }).catch(function () { KIRMOQDA = false; hisobChiz(); });
        return;
      }
      if (saytdanUla(false)) return;
      location.href = SAYTDA ? '/kabinet.html?qayt=thijara' : 'https://thehisobchi.uz/kabinet.html?qayt=thijara';
    },
    hisobQayta: function () { if (window.thBaza && window.thBaza.hisobBekor) window.thBaza.hisobBekor(); KIRMOQDA = false; setTimeout(AMAL.hisobKir, 300); },
    hisobBekor: function () { if (window.thBaza && window.thBaza.hisobBekor) window.thBaza.hisobBekor(); KIRMOQDA = false; hisobChiz(); },
    hisobKabinet: function () { HMENYU = false; hisobChiz(); if (!kabinetOch('')) { if (SAYTDA) location.href = '/kabinet.html'; else tashqi('https://thehisobchi.uz/kabinet.html'); } },
    hisobChiq: function () { HMENYU = false; hisobChiqish(false); },
    eskiOl: function () { Store.eskiOl().then(function (r) { if (r && r.ok) location.reload(); else { yop(); xabar(r && r.xato === 'band' ? 'Hisobingizda allaqaçon ma\'lumot bor' : 'Biriktirib bölmadi'); } }).catch(function (e) { xabar('Biriktirib bölmadi: ' + e.message); }); },
    eskiRad: function () { B.eskiRad = 1; saqla(); yop(); },
    chop: function () { window.print(); },
    wordSh: function (e) { var sh = shartnoma(e.dataset.id), d = hujjatMalumot(sh); wordBer(faylNom(sh.raqam + ' shartnoma ' + (d.oluvchi.fio || '') + ' ' + M.obyektNomi(d.ob)) + '.docx', ikkiTil('shartnoma', d)); },
    wordDal: function (e) { var sh = shartnoma(e.dataset.sh), d = hujjatMalumot(sh); d.dal = (sh.dalolatnomalar || []).filter(function (x) { return x.id === e.dataset.id; })[0]; wordBer(faylNom(sh.raqam + ' dalolatnoma ' + d.dal.sana + ' ' + M.obyektNomi(d.ob)) + '.docx', ikkiTil('dalolatnoma', d)); },
    tasdiqOk: function () { var f = tasdiq.ok; tasdiq.ok = null; if (f) f(); },
    sinxYoq: function (e) { sinxUmumiy(!!e.checked); },
    sinxBoshla: function () { sinxUmumiy(true); },
    diskUlaKab: function () { tashqi('https://thehisobchi.uz/kabinet.html#shaxs'); xabar('Brauzerda kabinet oçildi — «Google Diskni ulaş»ni bosing'); },
    sinxHozir: function () { diskIsh(function (tok) { return sinxron(tok, false); }); },
    diskSaqla: function () { diskIsh(function (tok) { return sinxron(tok, false); }); },   // saqlaş ham birlaştirib: boşqa qurilmadagi özgarişlar yöqolmasin
    diskTikla: function () { diskIsh(diskTiklaIsh); },
    zaxiraKeyin: function () { try { localStorage.setItem('thZaxiraEslat' + (Store.hisob || ''), new Date(Date.now() + 3 * 86400000).toISOString()); } catch (x) {} chiz(); },
    nzOl: function () {
      diskIsh(function (tok) {
        return nzTop(tok).then(function (f) {
          if (!f) throw new Error('Google Diskingizda hali yöq — kabinetdagi «Şaxsiy ma\'lumotlar» bölimida yoki şu yerda «Google Diskka saqlaş»ni bosing');
          return diskSorov('GET', 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(f.id) + '?alt=media', { authorization: 'Bearer ' + tok }).then(function (r) {
            if (r.kod !== 200) throw new Error('Google Diskdan öqib bölmadi (' + r.kod + ')');
            var j = diskJson(r), m = B.sozlama.men = B.sozlama.men || {};
            if (j.pasport) { m.pasport = j.pasport; nzMaydonQoy('pasport', j.pasport); }
            if (j.jshshir) { m.pinfl = j.jshshir; nzMaydonQoy('pinfl', j.jshshir); }
            saqla(j.pasport || j.jshshir ? 'Pasport va JŞŞIR Google Diskdan olindi' : 'Diskdagi faylda pasport va JŞŞIR böş');
          });
        });
      });
    },
    nzSaqla: function () {
      var m = B.sozlama.men || {}, js = String(m.pinfl || '').replace(/\D/g, ''), ps = String(m.pasport || '').replace(/\s+/g, '').toUpperCase();
      if (!ps && js.length !== 14) { xabar('Avval pasport yoki JŞŞIR (14 ta raqam) kiriting'); return; }
      diskIsh(function (tok) {
        var A = { authorization: 'Bearer ' + tok }, matn = JSON.stringify({ tur: 'THE HISOBCHI shaxsiy', pasport: ps, jshshir: js.length === 14 ? js : '', vaqt: new Date().toISOString() });
        return nzTop(tok).then(function (f) {
          if (f) return diskSorov('PATCH', 'https://www.googleapis.com/upload/drive/v3/files/' + encodeURIComponent(f.id) + '?uploadType=media', Object.assign({ 'content-type': 'application/json; charset=UTF-8' }, A), matn);
          var ch = 'th' + Math.random().toString(36).slice(2), meta = JSON.stringify({ name: NZ_NOM, mimeType: 'application/json', description: 'THE HISOBCHI: pasport va JŞŞIR — faqat sizning Diskingizda' });
          return diskSorov('POST', 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', Object.assign({ 'content-type': 'multipart/related; boundary=' + ch }, A),
            '--' + ch + '\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n' + meta + '\r\n--' + ch + '\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n' + matn + '\r\n--' + ch + '--');
        }).then(function (r) { if (r.kod === 401) throw diskEskirdi(); if (r.kod !== 200) throw new Error('Google Diskka saqlab bölmadi (' + r.kod + ')'); xabar('Pasport va JŞŞIR Google Diskingizga saqlandi — kabinet va boşqa qurilmalar u yerdan oladi'); });
      });
    },
    diskBekor: function () { if (window.thBaza && window.thBaza.diskBekor) window.thBaza.diskBekor(); },
    // Telegram zaxirasi (2026-12-20): zaxira fayli hisobga ulangan Telegram'ga bot orqali boradi (serverda saqlanmaydi). Tiklaş — faylni Telegramdan olib «Zaxiradan tiklaş»
    zaxiraTg: function (e) {
      var b = new TextEncoder().encode(Store.eksport(B));
      if (b.length > 5 * 1024 * 1024) { xabar('Zaxira 5 MB dan katta — Telegram orqali emas, «Zaxira nusxa oliş» yoki Google Disk bilan saqlang'); return; }
      tgFayl('THIjara zaxira ' + sana(M.bugun()) + '.json', b, e, function () { try { localStorage.setItem('thZaxiraTg' + (Store.hisob || ''), new Date().toISOString()); } catch (x) {} chiz(); });
    },
    zaxiraOl: function () { var a = document.createElement('a'), b = new Blob([Store.eksport(B)], { type: 'application/json' }); a.href = URL.createObjectURL(b); a.download = 'THIjara-zaxira-' + sana(M.bugun()) + '.json'; document.body.appendChild(a); a.click(); try { localStorage.setItem('thZaxiraFayl' + (Store.hisob || ''), new Date().toISOString()); } catch (x) {} chiz(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); xabar('Zaxira fayli yuklab olindi'); }
  };

  document.addEventListener('click', function (ev) {
    var e = ev.target.closest('[data-act]'); if (!e) { if (ev.target.id === 'modal') yop(); return; }
    if (e.tagName === 'SELECT' || (e.tagName === 'INPUT' && e.type !== 'button')) return;
    if (e.tagName === 'A' || e.tagName === 'BUTTON' || e.tagName === 'TR' || e.tagName === 'IMG') ev.preventDefault();
    var f = AMAL[e.dataset.act]; if (f) f(e);
  });
  document.addEventListener('change', function (ev) {
    var e = ev.target;
    if (e.dataset.act && AMAL[e.dataset.act] && (e.tagName === 'SELECT' || e.tagName === 'INPUT')) AMAL[e.dataset.act](e);
    if (e.name === 'tomon' && e.value === '__yangi') AMAL.shSaqla({ dataset: { id: ($('oyna').querySelector('[data-act="shSaqla"]') || {}).dataset.id } });
    if (e.name === 'obyektId' || e.name === 'yonalish') shKorish();
    if (e.hasAttribute('data-til')) { try { localStorage.setItem('thijaraTil', e.value); if (e.value === 'uz') localStorage.removeItem('thAlifbo'); else localStorage.setItem('thAlifbo', 'eski'); } catch (x) {} location.reload(); return; }
    if (e.dataset.men) { B.sozlama.men = B.sozlama.men || {}; B.sozlama.men[e.dataset.men] = e.value.trim(); saqla('Saqlandi'); if (SHAXS_MAP[e.dataset.men]) shaxsYubor(); }
    if (e.dataset.soz) { B.sozlama[e.dataset.soz] = e.dataset.soz === 'qadam' ? Number(e.value) : e.value; saqla('Saqlandi'); }
    if (e.dataset.yon) { B.sozlama.yonalish[e.dataset.yon] = e.checked; saqla('Saqlandi'); S.yon = 'hammasi'; }
    if (e.dataset.fayl === 'tiklash' && e.files[0]) {
      var r = new FileReader(); r.onload = function () { try { var nb = Store.import(r.result); tasdiq('Hozirgi ma\'lumotlar zaxira fayldagilar bilan almaştiriladi. Davom etamizmi?', function () { B = nb; saqla('Zaxiradan tiklandi'); yop(); ot('bosh'); }); $('oyna').querySelector('[data-act="tasdiqOk"]').textContent = 'Ha, tiklaş'; } catch (x) { xabar(x.message); } }; r.readAsText(e.files[0]);
    }
  });
  document.addEventListener('input', function (ev) {
    var e = ev.target;
    if (e.dataset.inp === 'qidir') { S.qidir = e.value; var p = e.selectionStart; chiz(); var n = document.querySelector('[data-inp="qidir"]'); if (n) { n.focus(); n.setSelectionRange(p, p); } }
    if (e.dataset.act === 'shQayt') shKorish();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !$('modal').hidden) yop(); });

  (function () { var h = hisobOl(); Store.hisob = (h && h.belgi && h.hisob && Number(h.hisob.id)) || 0; BOSHLANDI = true; })();
  if (!Store.hisob) darvoza(); else Store.yukla().then(function (b) {
    B = b; chiz(); eskiTekshir();
    var x = M.xulosa(B), bugun = M.bugun();
    if (window.thBaza && window.thBaza.eslatma && B.eslatildi !== bugun && (x.kirimKech.length || x.chiqimQarz || x.muddatlar.some(function (m) { return m.otgan; }))) {
      var q = []; if (x.kirimKech.length) q.push(x.kirimKech.length + ' ta ijarachida qarz: ' + fmt(x.kirimQarz)); if (x.chiqimQarz) q.push('Siz tölaşingiz kerak: ' + fmt(x.chiqimQarz)); var mo = x.muddatlar.filter(function (m) { return m.otgan; }).length; if (mo) q.push(mo + ' ta sug\'urta yoki texnik körik muddati ötgan');
      window.thBaza.eslatma('THE HISOBCHI Ijara — bugungi eslatma', q.join('\n')); B.eslatildi = bugun; saqla();
    }
  }, function (e) { $('ilova').innerHTML = '<div class="bosh">Ma\'lumotlarni öqib bölmadi: ' + esc(e.message) + '</div>'; });
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) navigator.serviceWorker.register('sw.js').catch(function () {});
})();

// THIjara — Word (.docx) hujjatlar: ijara şartnomasi (tölov jadvali ilovasi bilan) va topşiriş-qabul dalolatnomasi.
// Kutubxonasiz: WordprocessingML qöl bilan yoziladi va ZIP (siqmasdan, "stored") ga yig'iladi.
// Hujjat matni manbada rasmiy lotin yozuvida (o', g', sh, ch) yozilgan; chiqishda tanlangan yozuvga ögiriladi: lotin — yangi alifbo, kirill yoki rus (2026-12-20).
(function (root) {
  'use strict';

  // ---------- ZIP (stored) ----------
  var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function utf8(s) { return new TextEncoder().encode(s); }
  function zip(fayllar) {
    var qismlar = [], markaz = [], ofset = 0;
    function u16(v) { return [v & 255, (v >>> 8) & 255]; } function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
    fayllar.forEach(function (f) {
      var nom = utf8(f[0]), d = utf8(f[1]), c = crc32(d);
      var bosh = [].concat(u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(c), u32(d.length), u32(d.length), u16(nom.length), u16(0));
      qismlar.push(new Uint8Array(bosh), nom, d);
      markaz.push([].concat(u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(c), u32(d.length), u32(d.length), u16(nom.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(ofset)), nom);
      ofset += bosh.length + nom.length + d.length;
    });
    var mUzun = 0, mBosh = ofset;
    markaz.forEach(function (m, i) { var x = i % 2 ? m : new Uint8Array(m); qismlar.push(x); mUzun += x.length; });
    qismlar.push(new Uint8Array([].concat(u32(0x06054b50), u16(0), u16(0), u16(fayllar.length), u16(fayllar.length), u32(mUzun), u32(mBosh), u16(0))));
    var jami = qismlar.reduce(function (a, q) { return a + q.length; }, 0), out = new Uint8Array(jami), p = 0;
    qismlar.forEach(function (q) { out.set(q, p); p += q.length; });
    return out;
  }

  // ---------- WordprocessingML ----------
  function x(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  // \u0001…\u0002 orasidagi matn (raqamlar, davlat raqami, VIN, kadastr) yozuvi özgartirilmaydi
  function asl(t) { return '\u0001' + t + '\u0002'; }
  function yoz(t) {
    t = String(t == null ? '' : t);
    var f = (typeof window !== 'undefined' && window.THyozuv) || null;
    return t.split(/(\u0001[^\u0002]*\u0002)/).map(function (q) { return q.charAt(0) === '\u0001' ? q.slice(1, -1) : (f ? f(q) : q); }).join('');
  }   // tanlangan yozuv: rasmiy lotin yoki kirill
  function run(t, o) { o = o || {}; t = yoz(t); return '<w:r><w:rPr>' + (o.b ? '<w:b/>' : '') + (o.i ? '<w:i/>' : '') + (o.sz ? '<w:sz w:val="' + o.sz + '"/>' : '') + '</w:rPr><w:t xml:space="preserve">' + x(t) + '</w:t></w:r>'; }
  // p(matn | [[matn, {b:true}], ...], {jc:'center'|'both'|'right', b, sz, after, ind})
  function p(m, o) {
    o = o || {}; var r = Array.isArray(m) ? m.map(function (q) { return run(q[0], Object.assign({ sz: o.sz }, q[1] || {})); }).join('') : run(m, o);
    return '<w:p><w:pPr>' + (o.keep ? '<w:keepNext/>' : '') + '<w:spacing w:after="' + (o.after == null ? 80 : o.after) + '" w:line="264" w:lineRule="auto"/>' + (o.ind ? '<w:ind w:firstLine="567"/>' : '') + '<w:jc w:val="' + (o.jc || 'both') + '"/></w:pPr>' + r + '</w:p>';
  }
  function jadval(eni, qatorlar, sarlavha) {   // eni — ustun kengliklari (twip), qatorlar — [[matn...]]
    var jami = eni.reduce(function (a, b) { return a + b; }, 0), chegara = '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (t) { return '<w:' + t + ' w:val="single" w:sz="4" w:space="0" w:color="808080"/>'; }).join('') + '</w:tblBorders>';
    return '<w:tbl><w:tblPr><w:tblW w:w="' + jami + '" w:type="dxa"/>' + chegara + '<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' + eni.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join('') + '</w:tblGrid>' +
      qatorlar.map(function (q, i) {
        return '<w:tr>' + (i === 0 && sarlavha ? '<w:trPr><w:tblHeader/></w:trPr>' : '') + q.map(function (c, j) {
          var o = c && typeof c === 'object' ? c : { t: c };
          return '<w:tc><w:tcPr><w:tcW w:w="' + eni[j] + '" w:type="dxa"/>' + (i === 0 && sarlavha ? '<w:shd w:val="clear" w:color="auto" w:fill="E8EEF0"/>' : '') + '</w:tcPr>' + p(o.t, { jc: o.jc || 'left', b: o.b || (i === 0 && sarlavha), after: 0, sz: 21 }) + '</w:tc>';
        }).join('') + '</w:tr>';
      }).join('') + '</w:tbl>' + p('', { after: 60 });
  }
  function hujjat(tana) {
    if (root.THfaqatTana) return tana;   // ikki tilli hujjat yig'ilayotganda — faqat matn qaytadi (app.js ikkiTil)
    var doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + tana +
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="850" w:bottom="1134" w:left="1418" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr></w:body></w:document>';
    var uslub = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="uz-Latn-UZ"/></w:rPr></w:rPrDefault><w:pPrDefault/></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>';
    var z = zip([
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
      ['word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
      ['word/document.xml', doc], ['word/styles.xml', uslub]
    ]);
    z.xml = tana;   // PDF uçun (pdf.js): hujjat tanasi — Word fayl bilan bir xil matn
    return z;
  }

  // ---------- yordamchilar ----------
  var OY = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  function sanaS(s) { if (!s) return '«___» __________ 20__ yil'; var a = s.split('-'); return a[0] + ' yil ' + Number(a[2]) + ' ' + OY[Number(a[1]) - 1]; }
  function sanaQ(s) { if (!s) return '__.__.____'; var a = s.split('-'); return a[2] + '.' + a[1] + '.' + a[0]; }
  function son(t) { return (Number(t || 0) / 100).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\u00a0/g, ' '); }
  function pul(t) { return (Number(t || 0) / 100).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/ /g, ' ') + ' so\'m'; }
  // Rasmiy hujjatda ism: "Aliyev Vali Valiyevich" -> "V.V.Aliyev"; korxona nomi o'zgarmaydi
  function qisqa(fio) {
    var f = String(fio || '').trim(); if (!f) return '____________';
    if (/["«»]|\b(MCHJ|MChJ|OK|AJ|XK|QK|YaTT|YATT|DUK|NNT|LLC)\b/.test(f)) return f;
    var q = f.split(/\s+/); if (q.length < 2) return f;
    return q.slice(1, 3).map(function (s) { return s.charAt(0).toUpperCase() + '.'; }).join('') + q[0];
  }
  function tomonMatn(s) {
    if (!s || !s.fio) return '____________________';
    return s.fio + (s.pinfl ? ' (JShShIR/STIR ' + s.pinfl + ')' : '') + (s.pasport ? ', pasport ' + s.pasport : '') + (s.manzil ? ', manzil: ' + s.manzil : '');
  }
  function rekvizit(rol, s) {
    s = s || {};
    return [p(rol, { b: true, jc: 'left', after: 40 }), p(s.fio || '____________________', { jc: 'left', after: 20 }), p('JShShIR/STIR: ' + (s.pinfl || '______________'), { jc: 'left', after: 20 }), p('Pasport: ' + (s.pasport || '______________'), { jc: 'left', after: 20 }), p('Manzil: ' + (s.manzil || '______________'), { jc: 'left', after: 20 }), p('Telefon: ' + (s.tel || '______________'), { jc: 'left', after: 160 }), p('Imzo: ____________  ' + qisqa(s.fio), { jc: 'left', after: 0 })].join('');
  }
  function ikkiUstun(chap, ong) {
    return '<w:tbl><w:tblPr><w:tblW w:w="9638" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid><w:gridCol w:w="4819"/><w:gridCol w:w="4819"/></w:tblGrid><w:tr><w:tc><w:tcPr><w:tcW w:w="4819" w:type="dxa"/></w:tcPr>' + chap + '</w:tc><w:tc><w:tcPr><w:tcW w:w="4819" w:type="dxa"/></w:tcPr>' + ong + '</w:tc></w:tr></w:tbl>';
  }
  // Obyekt tavsifi: turi va to'ldirilgan maydonlari ("Davlat raqami: 01 A 123 BC; Markasi: ...")
  function obyektMatn(M, o) {
    var t = M.TURLAR[o.tur] || M.TURLAR.boshqa, f = o.f || {};
    var KOD = { davlatRaqam: 1, vin: 1, imei: 1, texpasport: 1, kadastr: 1, seriya: 1, joy: 1, model: 1, marka: 1, dvigatel: 1, egaFio: 1, egaManzil: 1, tpOrgan: 1, kuzovTuri: 1 };
    var q = t.m.filter(function (m) { return f[m[0]]; }).map(function (m) { return m[1] + ': ' + (m[2] === 'date' ? sanaQ(f[m[0]]) : KOD[m[0]] ? asl(f[m[0]]) : f[m[0]]); });
    return rasmiy(t.nom + (o.nom ? ' «' + o.nom + '»' : '') + (q.length ? ' (' + q.join('; ') + ')' : ''));
  }
  function rasmiy(s) { return String(s).replace(/ö/g, 'o\'').replace(/Ö/g, 'O\'').replace(/ğ/g, 'g\'').replace(/Ğ/g, 'G\'').replace(/ş/g, 'sh').replace(/Ş/g, 'Sh').replace(/ç/g, 'ch').replace(/Ç/g, 'Ch'); }

  // ---------- ijara şartnomasi ----------
  function shartnoma(d) {   // d: {M, sh, ob, beruvchi, oluvchi, shahar}
    var M = d.M, sh = d.sh, ob = d.ob, vik = sh.tur === 'vikup', jad = sh.jadval || [], n = 1, b = [];
    var jami = jad.reduce(function (a, r) { return a + r.summa; }, 0), garov = sh.garov && sh.garov.summa || 0;
    var oxirgi = jad.length ? jad[jad.length - 1].sana : null;
    var k = 0;
    function bob(t) { k = 0; b.push(p(n + '. ' + t.toUpperCase(), { b: true, jc: 'center', keep: true, after: 80 })); n++; }
    function bnd(t) { k++; b.push(p((n - 1) + '.' + k + '. ' + t, { ind: true })); }

    b.push(p((vik ? 'MULKNI KEYINCHALIK SOTIB OLISH SHARTI BILAN IJARAGA BERISH' : 'MULK IJARASI') + ' SHARTNOMASI № ' + asl(sh.raqam), { b: true, jc: 'center', sz: 26, after: 120 }));
    b.push(ikkiUstun(p((d.shahar || 'Toshkent') + ' shahri', { jc: 'left', after: 160 }), p(sanaS(sh.sana), { jc: 'right', after: 160 })));
    b.push(p([[tomonMatn(d.beruvchi), { b: true }], [', bundan keyin «Ijaraga beruvchi» deb ataladi, bir tomondan, va '], [tomonMatn(d.oluvchi), { b: true }], [', bundan keyin «Ijarachi» deb ataladi, ikkinchi tomondan, birgalikda «Tomonlar» deb ataluvchilar, O\'zbekiston Respublikasi Fuqarolik kodeksiga muvofiq ushbu shartnomani quyidagilar haqida tuzdilar:']], { ind: true, after: 120 }));

    bob('Shartnoma predmeti');
    bnd('Ijaraga beruvchi Ijarachiga quyidagi mol-mulkni (bundan keyin — «Mulk») vaqtincha egalik qilish va foydalanish uchun haq evaziga beradi: ' + obyektMatn(M, ob) + '.');
    if (ob.narx) bnd('Tomonlar Mulkning qiymatini ' + pul(Math.round(ob.narx * 100)) + ' deb baholadilar.');
    if (vik) bnd('Ijaraga beruvchi Ijarachi ushbu shartnoma bo\'yicha barcha to\'lovlarni to\'liq amalga oshirgan taqdirda Mulkni Ijarachining mulkiga o\'tkazish majburiyatini (va\'dasini) oladi. Mulkka egalik huquqi alohida hujjat — mulkni topshirish (sotish) dalolatnomasi bilan o\'tkaziladi. Bungacha Mulk Ijaraga beruvchining mulki bo\'lib qoladi.');
    bnd('Mulk Ijarachiga topshirish-qabul qilish dalolatnomasi asosida topshiriladi. Dalolatnoma ushbu shartnomaning ajralmas qismi hisoblanadi.');

    bob('Shartnoma muddati');
    var tug = sh.tugashSana || oxirgi;
    bnd('Shartnoma imzolangan kundan kuchga kiradi. Ijara muddati — ' + (sh.oylar || jad.length) + ' ' + ({ kun: 'kun', hafta: 'hafta' }[vik ? '' : sh.davr] || 'oy') + ', ' + sanaS(sh.boshSana) + 'dan ' + (tug ? sanaS(tug) + 'gacha' : 'tomonlar majburiyatlarni to\'liq bajargunga qadar') + '.');
    bnd('Muddat tugagach, Tomonlarning kelishuviga ko\'ra shartnoma yangi muddatga uzaytirilishi mumkin.');

    bob('To\'lovlar va hisob-kitob tartibi');
    if (vik) {
      bnd('Mulkning sotish narxi ' + pul(Math.round(sh.narx * 100)) + '. Ijarachi shartnoma imzolanganda boshlang\'ich to\'lov sifatida ' + pul(Math.round((sh.boshlangich || 0) * 100)) + ' to\'laydi.');
      bnd('Qolgan summa ' + pul(Math.round(((sh.narx || 0) - (sh.boshlangich || 0)) * 100)) + ' va unga hisoblangan ustama bilan birga jami ' + pul(jami) + ' Ijarachi tomonidan ' + jad.length + ' oy davomida ushbu shartnomaga ilova qilingan to\'lov jadvali asosida to\'lanadi.');
    } else {
      bnd(({ kun: 'Bir kunlik', hafta: 'Bir haftalik' }[sh.davr] || 'Oylik') + ' ijara haqi ' + pul(Math.round((sh.oylik || 0) * 100)) + ' miqdorida belgilanadi. Shartnoma muddati uchun jami ijara haqi ' + pul(jami) + '.');
    }
    if (!vik && sh.davr && sh.davr !== 'oy' && jad.length === 1) bnd('Ijara haqi butun muddat uchun bir martada, ' + sanaS(jad[0].sana) + ' kuni naqd pulda yoki Ijaraga beruvchi ko\'rsatgan hisob raqamiga (karta) o\'tkazish yo\'li bilan to\'lanadi.');
    else bnd('To\'lovlar ' + (!vik && sh.davr && sh.davr !== 'oy' ? 'ilovadagi jadvalda ko\'rsatilgan sanalarda' : 'har oyning ' + (sh.tolovKuni || 1) + '-sanasigacha' + (sh.oldindan ? ' joriy oy uchun oldindan' : '')) + ' ilovadagi jadvalga muvofiq naqd pulda yoki Ijaraga beruvchi ko\'rsatgan hisob raqamiga (karta) o\'tkazish yo\'li bilan amalga oshiriladi.');
    bnd('Ijarachi to\'lovlarni muddatidan oldin yoki jadvaldagidan ko\'proq miqdorda to\'lashga haqli. Ortiqcha to\'langan summa keyingi to\'lovlar hisobiga o\'tkaziladi. Kam to\'langan summa navbatdagi to\'lov muddatida to\'lanishi shart. Kelib tushgan to\'lovlar birinchi navbatda eng oldin muddati kelgan to\'lov hisobiga olinadi.');
    bnd('To\'lov kechiktirilgan yoki muddati uzaytirilgan taqdirda ham shartnomada belgilangan jami summa oshirilmaydi; kechikish uchun foiz, penya yoki boshqa qo\'shimcha to\'lov undirilmaydi.');
    if (vik) bnd('Ijarachi to\'lovlarni muddatidan oldin to\'liq amalga oshirganda Ijaraga beruvchi o\'z ixtiyori bilan qolgan summadan chegirma berishi mumkin.');
    if (garov) bnd('Ijarachi shartnoma majburiyatlarining bajarilishini ta\'minlash uchun ' + pul(garov) + ' miqdorida garov puli beradi. Garov puli shartnoma muddati tugaganda, Mulk lozim holatda qaytarilgan va qarzdorlik bo\'lmaganda Ijarachiga qaytariladi; aks holda Mulkka yetkazilgan zarar yoki qarzdorlik summasi garov hisobidan ushlab qolinadi.');
    bnd('Kommunal xizmatlar, Mulkdan foydalanish davrida qo\'llanilgan jarimalar (shu jumladan yo\'l harakati qoidalarini buzganlik uchun jarimalar) va Mulkdan foydalanish bilan bog\'liq boshqa joriy xarajatlar, agar Tomonlar boshqacha kelishmagan bo\'lsa, Ijarachi tomonidan to\'lanadi.');

    bob('Tomonlarning huquq va majburiyatlari');
    bnd('Ijaraga beruvchi: Mulkni soz holatda, shartnomada belgilangan muddatda topshirish; Mulkka nisbatan uchinchi shaxslarning huquqlari yo\'qligini kafolatlash; Mulkning asosiy (kapital) ta\'mirini va Mulk egasi sifatida uni sug\'urtalashni (agar sug\'urta qilinsa) o\'z hisobidan amalga oshirish; Ijarachining Mulkdan foydalanishiga to\'sqinlik qilmaslik majburiyatini oladi.');
    bnd('Ijarachi: Mulkdan uning vazifasiga muvofiq ehtiyotkorlik bilan foydalanish; joriy (kundalik) texnik xizmat va mayda ta\'mirni o\'z hisobidan bajarish; to\'lovlarni o\'z vaqtida amalga oshirish; Mulkni Ijaraga beruvchining yozma roziligisiz uchinchi shaxslarga ijaraga (subijaraga) bermaslik; o\'z aybi yoki ehtiyotsizligi bilan Mulkka yetkazilgan zararni qoplash; shartnoma tugaganda Mulkni tabiiy eskirishini hisobga olgan holda olingan holatida qaytarish majburiyatini oladi.');
    bnd('Mulk Ijarachining aybisiz yaroqsiz holga kelsa yoki yo\'q bo\'lsa, bu xatar Ijaraga beruvchi zimmasida bo\'ladi: Mulkdan foydalanib bo\'lmagan davr uchun ijara haqi hisoblanmaydi' + (vik ? ', Ijarachi esa faqat Mulkdan foydalangan davr uchun to\'lovlarni to\'lagan hisoblanadi.' : '.'));
    bnd('Ijaraga beruvchi Mulkning holatini Ijarachini oldindan xabardor qilgan holda tekshirishga haqli.');

    bob('Tomonlarning javobgarligi');
    bnd('To\'lov muddati 10 (o\'n) kundan ortiq kechiktirilgan taqdirda, Ijaraga beruvchi Ijarachini yozma ravishda (shu jumladan elektron xabar orqali) ogohlantirib, qarzdorlik to\'langunga qadar Mulkdan foydalanishni to\'xtatishni yoki shartnomani bir tomonlama bekor qilishni talab qilishga haqli.');
    if (vik) bnd('Shartnoma Ijarachining aybi bilan bekor qilinganda, Ijarachi tomonidan to\'langan summalar Mulkdan foydalanganlik uchun ijara haqi sifatida hisobga olinadi va Tomonlarning yozma kelishuvisiz qaytarilmaydi.');
    bnd('Tomonlar ushbu shartnoma bo\'yicha majburiyatlarni bajarmaganlik yoki lozim darajada bajarmaganlik uchun O\'zbekiston Respublikasi qonunchiligiga muvofiq javobgar bo\'ladilar.');

    bob('Nizolarni hal qilish va yakuniy qoidalar');
    bnd('Shartnoma bo\'yicha nizolar muzokaralar yo\'li bilan, kelishuvga erishilmaganda esa O\'zbekiston Respublikasi qonunchiligida belgilangan tartibda sudda hal qilinadi.');
    bnd('Shartnomaga o\'zgartish va qo\'shimchalar Tomonlar tomonidan yozma ravishda rasmiylashtirilgan taqdirda haqiqiy hisoblanadi.');
    bnd('Shartnoma teng yuridik kuchga ega ikki nusxada, har bir Tomon uchun bittadan tuzildi. Ilova: to\'lov jadvali.');
    if (sh.izoh) bnd('Qo\'shimcha shartlar: ' + rasmiy(sh.izoh) + '.');

    b.push(p('TOMONLARNING REKVIZITLARI VA IMZOLARI', { b: true, jc: 'center', keep: true, after: 120 }));
    b.push(ikkiUstun(rekvizit('Ijaraga beruvchi:', d.beruvchi), rekvizit('Ijarachi:', d.oluvchi)));

    // Ilova — to'lov jadvali (yangi sahifada)
    b.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
    b.push(p(sanaS(sh.sana) + 'dagi ' + asl(sh.raqam) + '-sonli shartnomaga ilova', { jc: 'right', i: true, after: 120 }));
    b.push(p('TO\'LOV JADVALI', { b: true, jc: 'center', sz: 26, after: 120 }));
    var q = [['№', 'To\'lov sanasi', { t: 'Summa, so\'m', jc: 'right' }, { t: 'Qolgan qarz, so\'m', jc: 'right' }]], qol = jami;
    jad.forEach(function (r) { qol -= r.summa; q.push([String(r.n), sanaQ(r.sana), { t: son(r.summa), jc: 'right' }, { t: son(qol), jc: 'right' }]); });
    q.push([{ t: '', b: true }, { t: 'Jami', b: true }, { t: son(jami), jc: 'right', b: true }, '']);
    b.push(jadval([700, 2600, 3169, 3169], q, true));
    b.push(ikkiUstun(p('Ijaraga beruvchi: ____________ ' + qisqa(d.beruvchi && d.beruvchi.fio), { jc: 'left' }), p('Ijarachi: ____________ ' + qisqa(d.oluvchi && d.oluvchi.fio), { jc: 'left' })));
    return hujjat(b.join(''));
  }

  // ---------- topshirish-qabul dalolatnomasi ----------
  function dalolatnoma(d) {   // d: {M, sh, ob, beruvchi, oluvchi, dal, shahar}
    var M = d.M, sh = d.sh, dal = d.dal, qayt = dal.tur === 'qaytarildi', b = [];
    var bergan = qayt ? d.oluvchi : d.beruvchi, olgan = qayt ? d.beruvchi : d.oluvchi;
    b.push(p((qayt ? 'MULKNI QAYTARISH' : 'MULKNI TOPSHIRISH-QABUL QILISH') + ' DALOLATNOMASI', { b: true, jc: 'center', sz: 26, after: 60 }));
    b.push(p(sanaS(sh.sana) + 'dagi ' + asl(sh.raqam) + '-sonli shartnomaga', { jc: 'center', after: 160 }));
    b.push(ikkiUstun(p((d.shahar || 'Toshkent') + ' shahri', { jc: 'left', after: 160 }), p(sanaS(dal.sana), { jc: 'right', after: 160 })));
    b.push(p([[tomonMatn(bergan), { b: true }], [' (' + (qayt ? 'Ijarachi' : 'Ijaraga beruvchi') + ') topshirdi, '], [tomonMatn(olgan), { b: true }], [' (' + (qayt ? 'Ijaraga beruvchi' : 'Ijarachi') + ') esa qabul qilib oldi:']], { ind: true }));
    b.push(p('1. Mulk: ' + obyektMatn(M, d.ob) + '.', { ind: true }));
    if (dal.km) b.push(p('2. Spidometr ko\'rsatkichi: ' + dal.km + ' km.', { ind: true }));
    if (dal.hisoblagich) b.push(p('2. Hisoblagichlar ko\'rsatkichlari: ' + rasmiy(dal.hisoblagich) + '.', { ind: true }));
    b.push(p((dal.km || dal.hisoblagich ? '3' : '2') + '. Mulkning holati, birga topshirilgan narsalar va kamchiliklar: ' + (dal.izoh ? rasmiy(dal.izoh) : 'soz holatda, kamchiliklarsiz') + '.', { ind: true }));
    if ((dal.rasmlar || []).length) b.push(p('Mulkning holati ' + dal.rasmlar.length + ' ta fotosuratda qayd etildi; fotosuratlar Tomonlarda saqlanadi.', { ind: true }));
    b.push(p('Tomonlar bir-biriga e\'tirozlari yo\'q. Dalolatnoma ikki nusxada tuzildi.', { ind: true, after: 240 }));
    b.push(ikkiUstun(rekvizit('Topshirdi:', bergan), rekvizit('Qabul qildi:', olgan)));
    return hujjat(b.join(''));
  }

  // ---------- Excel (.xlsx): varaqlar = [{nom, ustunlar:[kenglik], qatorlar:[[qiymat...]]}]; son — raqam katak, qolgani matn ----------
  function xlsx(varaqlar) {
    function kol(i) { var s = ''; i++; while (i) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = (i - m - 1) / 26; } return s; }
    var f = [], ws = varaqlar.map(function (v, vi) {
      var rows = v.qatorlar.map(function (q, ri) {
        return '<row r="' + (ri + 1) + '">' + q.map(function (c, ci) {
          var ref = kol(ci) + (ri + 1), st = ri === 0 ? ' s="1"' : (typeof c === 'number' ? ' s="2"' : '');
          if (typeof c === 'number') return '<c r="' + ref + '"' + st + '><v>' + c + '</v></c>';
          return '<c r="' + ref + '" t="inlineStr"' + st + '><is><t xml:space="preserve">' + x(yoz(c)) + '</t></is></c>';
        }).join('') + '</row>';
      }).join('');
      f.push(['xl/worksheets/sheet' + (vi + 1) + '.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>' + (v.ustunlar || []).map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>' + rows + '</sheetData>' + (v.qatorlar.length > 1 ? '<autoFilter ref="A1:' + kol(v.qatorlar[0].length - 1) + v.qatorlar.length + '"/>' : '') + '</worksheet>']);
      return v;
    });
    var nomlar = ws.map(function (v) { return String(yoz(v.nom)).replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 31); });
    f.unshift(
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + ws.map(function (v, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + nomlar.map(function (n, i) { return '<sheet name="' + x(n) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets>' + '</workbook>'],
      ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + ws.map(function (v, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rId' + (ws.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8EEF0"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="164" applyNumberFormat="1"/></cellXfs></styleSheet>']
    );
    return zip(f);
  }

  // ---------- to'lov kvitansiyasi ----------
  function kvitansiya(d) {   // d: {M, sh, ob, beruvchi, oluvchi, t (to'lov), qoldiq}
    var t = d.t, b = [];
    var blok = function (nusxa) {
      return [p('TO\'LOV KVITANSIYASI № ' + asl(d.sh.raqam) + '-' + d.tartib + (nusxa ? '  (' + nusxa + ')' : ''), { b: true, jc: 'center', sz: 26, after: 120 }),
        jadval([3200, 6438], [
          ['Sana', sanaS(t.sana)],
          ['To\'lovchi', (d.oluvchi && d.oluvchi.fio) || ''],
          ['Qabul qiluvchi', (d.beruvchi && d.beruvchi.fio) || ''],
          ['Asos', asl(d.sh.raqam) + '-sonli ' + sanaQ(d.sh.sana) + ' sanadagi shartnoma, ' + obyektMatn(d.M, d.ob)],
          ['To\'lov maqsadi', 'Ijara to\'lovi'],
          ['To\'lov usuli', { naqd: 'naqd pul', karta: 'bank kartasi', bank: 'bank o\'tkazmasi', click: 'elektron hamyon', boshqa: 'boshqa' }[t.usul] || ''],
          [{ t: 'Summa', b: true }, { t: pul(t.summa), b: true }],
          ['Shartnoma bo\'yicha qolgan summa', pul(d.qoldiq)]
        ], false),
        ikkiUstun(p('Qabul qildi: ____________ ' + qisqa(d.beruvchi && d.beruvchi.fio), { jc: 'left' }), p('To\'ladi: ____________ ' + qisqa(d.oluvchi && d.oluvchi.fio), { jc: 'left', after: 360 }))].join('');
    };
    b.push(blok('1-nusxa'));
    b.push(p('- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -', { jc: 'center', after: 360 }));
    b.push(blok('2-nusxa'));
    return hujjat(b.join(''));
  }

  // ---------- o'zaro hisob-kitoblarni solishtirish dalolatnomasi (akt sverka) ----------
  function akt(d) {   // d: {M, sh, ob, beruvchi, oluvchi, sana (holatiga), qatorlar: [{sana, mazmun, hisoblandi, tolandi}]}
    var b = [], qarz = 0, jH = 0, jT = 0;
    b.push(p('O\'ZARO HISOB-KITOBLARNI SOLISHTIRISH DALOLATNOMASI', { b: true, jc: 'center', sz: 26, after: 60 }));
    b.push(p(sanaQ(d.sh.sana) + ' sanadagi ' + asl(d.sh.raqam) + '-sonli shartnoma bo\'yicha, ' + sanaS(d.sana) + ' holatiga', { jc: 'center', after: 160 }));
    b.push(p([[ 'Biz, quyida imzo qo\'yuvchilar, ' ], [(d.beruvchi && d.beruvchi.fio) || '____________', { b: true }], [' (Ijaraga beruvchi) va '], [(d.oluvchi && d.oluvchi.fio) || '____________', { b: true }], [' (Ijarachi), ' + obyektMatn(d.M, d.ob) + ' ijarasi bo\'yicha o\'zaro hisob-kitoblarni solishtirib, quyidagilarni aniqladik:']], { ind: true, after: 120 }));
    var q = [['Sana', 'Mazmuni', { t: 'Hisoblandi, so\'m', jc: 'right' }, { t: 'To\'landi, so\'m', jc: 'right' }, { t: 'Qoldiq, so\'m', jc: 'right' }]];
    d.qatorlar.forEach(function (r) { jH += r.hisoblandi || 0; jT += r.tolandi || 0; qarz = jH - jT; q.push([sanaQ(r.sana), r.mazmun, { t: r.hisoblandi ? son(r.hisoblandi) : '', jc: 'right' }, { t: r.tolandi ? son(r.tolandi) : '', jc: 'right' }, { t: son(qarz), jc: 'right' }]); });
    q.push([{ t: '', b: true }, { t: 'Jami', b: true }, { t: son(jH), jc: 'right', b: true }, { t: son(jT), jc: 'right', b: true }, { t: son(qarz), jc: 'right', b: true }]);
    b.push(jadval([1300, 3138, 1750, 1750, 1700], q, true));
    b.push(p(sanaS(d.sana) + ' holatiga ' + (qarz > 0 ? 'Ijarachining Ijaraga beruvchidan qarzi ' + pul(qarz) + ' ni tashkil etadi.' : qarz < 0 ? 'Ijarachi ' + pul(-qarz) + ' miqdorida oldindan (ortiqcha) to\'lagan.' : 'tomonlar o\'rtasida qarzdorlik yo\'q.'), { ind: true, after: 240 }));
    b.push(ikkiUstun(rekvizit('Ijaraga beruvchi:', d.beruvchi), rekvizit('Ijarachi:', d.oluvchi)));
    return hujjat(b.join(''));
  }

  // ---------- vikup yakunida: mulkni egalikka o'tkazish dalolatnomasi ----------
  function egalik(d) {   // d: {M, sh, ob, beruvchi, oluvchi, sana, jami}
    var b = [], avto = (d.M.TURLAR[d.ob.tur] || {}).yon === 'avto';
    b.push(p('MULKNI EGALIKKA O\'TKAZISH DALOLATNOMASI', { b: true, jc: 'center', sz: 26, after: 60 }));
    b.push(p(sanaQ(d.sh.sana) + ' sanadagi ' + asl(d.sh.raqam) + '-sonli shartnomaga', { jc: 'center', after: 160 }));
    b.push(ikkiUstun(p((d.shahar || 'Toshkent') + ' shahri', { jc: 'left', after: 160 }), p(sanaS(d.sana), { jc: 'right', after: 160 })));
    b.push(p([[tomonMatn(d.beruvchi), { b: true }], [' (bundan keyin — «Topshiruvchi») va '], [tomonMatn(d.oluvchi), { b: true }], [' (bundan keyin — «Qabul qiluvchi») quyidagilarni tasdiqlaymiz:']], { ind: true, after: 120 }));
    b.push(p('1. Qabul qiluvchi ' + asl(d.sh.raqam) + '-sonli shartnoma bo\'yicha jami ' + pul(d.jami) + ' miqdoridagi barcha to\'lovlarni to\'liq amalga oshirdi. Tomonlarning bir-biriga moliyaviy da\'volari yo\'q.', { ind: true }));
    b.push(p('2. Topshiruvchi shartnomada bergan va\'dasiga muvofiq quyidagi Mulkni Qabul qiluvchining mulkiga o\'tkazadi: ' + obyektMatn(d.M, d.ob) + '.', { ind: true }));
    b.push(p('3. ' + (avto ? 'Transport vositasini ro\'yxatdan o\'tkazish (qayta ro\'yxatga olish) qonunchilikda belgilangan tartibda amalga oshiriladi; Topshiruvchi buning uchun zarur hujjatlarni (texpasport va boshqalar) topshiradi va ishtirok etadi.' : 'Mulkka bo\'lgan huquq qonunchilikda belgilangan tartibda rasmiylashtiriladi va davlat ro\'yxatidan o\'tkaziladi; Topshiruvchi buning uchun zarur hujjatlarni topshiradi va ishtirok etadi.'), { ind: true }));
    b.push(p('4. Dalolatnoma ikki nusxada tuzildi va imzolangan kundan kuchga kiradi.', { ind: true, after: 240 }));
    b.push(ikkiUstun(rekvizit('Topshiruvchi:', d.beruvchi), rekvizit('Qabul qiluvchi:', d.oluvchi)));
    return hujjat(b.join(''));
  }

  // ---------- foydalanuvchi qo'llanmasi ----------
  function qollanmaQur(Q) {   // Q: [[sarlavha, [band, ...]], ...] — birinchi element hujjat nomi
    var b = [p(Q[0], { b: true, jc: 'center', sz: 30, after: 200 })];
    Q.slice(1).forEach(function (bo, i) { b.push(p((i + 1) + '. ' + bo[0], { b: true, jc: 'left', keep: true, after: 80, sz: 26 })); bo[1].forEach(function (t) { b.push(p('• ' + t, { jc: 'both', after: 60 })); }); });
    return hujjat(b.join(''));
  }
  function qollanma() {
    return qollanmaQur(['THE HISOBCHI IJARA — FOYDALANUVCHI QO\'LLANMASI',
      ['Dastur nima qiladi', ['THE HISOBCHI Ijara — ijaraga beruvchi va ijarachi uchun bitta universal dastur: transport, turar joy, noturar joy va yer, texnika va buyumlar ijarasi hisobini yuritadi.', 'Siz ham ijaraga bera olasiz, ham o\'zingiz ijaraga olgan narsalaringizni yuritasiz — ikkalasi bitta kabinetda.', 'Barcha ma\'lumot kompyuteringizda saqlanadi, internet shart emas.']],
      ['Ishni boshlash', ['Sozlamalarda ismingiz yoki korxona nomini va rekvizitlaringizni kiriting — ular Word shartnoma va dalolatnomalarga avtomatik yoziladi.', 'Keraksiz yo\'nalishlarni o\'chirib qo\'ying — ro\'yxatlar soddalashadi (ma\'lumot o\'chmaydi).', 'Interfeys tilini tanlang: lotin (o\'zbek), kirill (o\'zbek) yoki ruscha. Hujjatlar ham shu yozuvda chiqadi.']],
      ['Obyekt qo\'shish', ['«Obyektlar» → «+ Obyekt». Turini tanlang: har bir turda o\'ziga kerakli maydonlar chiqadi (davlat raqami, kadastr, IMEI va h.k.).', 'Obyekt boshqa odamniki bo\'lsa va siz uni boshqarsangiz, «Egasi» qatorida o\'sha odamni tanlang va komissiyangizni kiriting — egalar bilan hisob «Hisobotlar»da avtomatik chiqadi.', 'Olgan joyingizni qismlarga bo\'lib bermoqchi bo\'lsangiz, obyekt kartasida «+ Bo\'lak (subijara)» tugmasini bosing — foyda «Hisobotlar»da ko\'rinadi.', 'Har obyektga 8 tagacha rasm qo\'shish mumkin.']],
      ['Shartnoma tuzish', ['Obyekt kartasida yoki «Shartnomalar»da «+ Shartnoma». Yo\'nalish: «Men ijaraga beraman» yoki «Men ijaraga olaman».', 'Oddiy ijara: oylik, haftalik yoki kunlik; kunlik/haftalik ijarada butun muddat uchun bir martada to\'lash mumkin.', 'Vikup: narx, boshlang\'ich to\'lov va ustama kiritiladi, oylik to\'lov yaxlitlanadi, qoldiq oxirgi (yoki birinchi) oyga tushadi. Jadval formaning o\'zida darhol ko\'rinadi.', 'Dasturda penya va foiz yo\'q: kechikkanda ham summa oshmaydi.']],
      ['To\'lovlar', ['«+ To\'lov» — summa istalgancha bo\'lishi mumkin: kam yoki ko\'p to\'lov eng eski to\'lanmagan oydan boshlab taqsimlanadi, ortiqchasi avans bo\'ladi.', 'Har bir to\'lovga kvitansiya (Word, ikki nusxa) chiqarish mumkin.', 'Bosh sahifada muddati o\'tganlar, 7 kun ichida to\'lanadiganlar va sizning to\'lovlaringiz turadi. «Eslatma» tugmasi ijarachiga tayyor xabar beradi (Telegram, SMS yoki nusxa).']],
      ['Hujjatlar', ['Shartnoma (Word) — to\'lov jadvali ilovasi bilan.', 'Topshirish-qabul dalolatnomasi — obyektni berishda va qaytarib olishda, rasmlar bilan.', 'Solishtirish dalolatnomasi — shartnoma bo\'yicha hisoblangan va to\'langanlar.', 'Vikup tugagach — mulkni egalikka o\'tkazish dalolatnomasi.', 'Hujjatlar «Документы» (Documents)\\THIjara\\Hujjatlar papkasiga saqlanadi va THE HISOBCHI Office\'da ochiladi.']],
      ['Boshqa imkoniyatlar', ['Kommunal, jarima va boshqa hisoblar: kim to\'lashi (ijarachi, men yoki ega) belgilanadi, to\'lanmaganlar bosh sahifada turadi.', 'Garov puli: ushlab qolish va qaytarish tarixi bilan.', 'Shartnomani uzaytirish, yakunlash; vikupda chegirma.', '«Hisobotlar»: oylar bo\'yicha pul oqimi, subijara foydasi, egalar bilan hisob, obyektlar natijasi va Excel\'ga chiqarish.']],
      ['Ma\'lumotlar xavfsizligi', ['Dastur har kuni avtomatik zaxira oladi (oxirgi 30 kun saqlanadi), asosiy fayl buzilsa zaxiradan o\'zi tiklanadi.', 'Sozlamalarda «Zaxira nusxa olish» bilan faylni boshqa joyga (fleshka, Telegram, Google Drive) saqlab qo\'ying.']]
    ]);
  }

  // ---- Excel (.xlsx) — tölov grafigi uçun (2026-12-19). Hujayra: matn, son yoki { v, s: 'b'|'pul'|'bpul'|'sar'|'izoh' }
  function xlsxJadval(varaq) {   // bitta varaq, uslublar (sarlavha, qalin, pul formati) va birlaştirilgan kataklar bilan
    var X = function (v) { return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    var USL = { b: 1, pul: 2, bpul: 3, sar: 4, izoh: 5 }, H = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    var rows = varaq.qatorlar.map(function (q, i) {
      return '<row r="' + (i + 1) + '">' + q.map(function (c, j) { if (c == null || c === '') return '';
        var o = typeof c === 'object' ? c : { v: c }, ref = H[j] + (i + 1), st = USL[o.s] ? ' s="' + USL[o.s] + '"' : '';
        return typeof o.v === 'number' ? '<c r="' + ref + '"' + st + '><v>' + o.v + '</v></c>' : '<c r="' + ref + '"' + st + ' t="inlineStr"><is><t xml:space="preserve">' + X(o.v) + '</t></is></c>'; }).join('') + '</row>'; }).join('');
    var cols = '<cols>' + varaq.kenglik.map(function (w, j) { return '<col min="' + (j + 1) + '" max="' + (j + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols>';
    var merge = (varaq.birlash || []).length ? '<mergeCells count="' + varaq.birlash.length + '">' + varaq.birlash.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join('') + '</mergeCells>' : '';
    var sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"/></sheetViews>' + cols + '<sheetData>' + rows + '</sheetData>' + merge +
      '<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="0"/></worksheet>';
    var styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts>' +
      '<fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font><font><i/><sz val="10"/><color rgb="FF666666"/><name val="Calibri"/></font></fonts>' +
      '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8EEDD"/></patternFill></fill></fills>' +
      '<borders count="2"><border/><border><bottom style="thin"><color rgb="FFB8BC9E"/></bottom></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs>' +
      '<cellXfs count="6"><xf/><xf fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1"/><xf numFmtId="164" applyNumberFormat="1"/><xf numFmtId="164" fontId="1" applyNumberFormat="1" applyFont="1"/><xf fontId="2" applyFont="1"/><xf fontId="3" applyFont="1"/></cellXfs></styleSheet>';
    var nom = X(String(varaq.nom || 'Grafik').replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 31));
    return zip([
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="' + nom + '" sheetId="1" r:id="rId1"/></sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
      ['xl/worksheets/sheet1.xml', sheet], ['xl/styles.xml', styles]]);
  }
  root.Hujjat = { xlsx: xlsx, xlsxJadval: xlsxJadval, qollanma: qollanma, _qollanmaQur: qollanmaQur, _h: { p: p, jadval: jadval, hujjat: hujjat, ikkiUstun: ikkiUstun, asl: asl, sanaQ: sanaQ, son: son, qisqa: qisqa, x: x }, egalik: egalik, kvitansiya: kvitansiya, akt: akt, xlsx: xlsx, shartnoma: shartnoma, dalolatnoma: dalolatnoma, qisqa: qisqa, _zip: zip, _crc32: crc32 };
})(typeof window !== 'undefined' ? window : globalThis);

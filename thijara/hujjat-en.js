// THIjara — Word hujjatlarning ingliz tilidagi matni (interfeys inglizça bölganda, 2026-12-21). hujjat-ru.js dan yasalgan.
// Tuzilishi va yordamchi funksiyalari hujjat.js bilan bir xil; faqat matn ruscha.
(function (root) {
  'use strict';
  var H = root.Hujjat._h, p = H.p, jadval = H.jadval, hujjat = H.hujjat, ikkiUstun = H.ikkiUstun, asl = H.asl, sanaQ = H.sanaQ, son = H.son, qisqa = H.qisqa;
  var OY = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function sanaS(s) { if (!s) return '____ __________ 20__'; var a = s.split('-'); return Number(a[2]) + ' ' + OY[Number(a[1]) - 1] + ' ' + a[0]; }
  function pul(t) { return son(t) + ' UZS'; }
  function tr(s) { return root.THtarjima ? root.THtarjima(String(s)) : String(s); }
  // Uzbek nom bilan kelgan shaharni ruschaga ("Toshkent" -> "Ташкент")
  function shahar(s) { var m = { 'toshkent': 'Tashkent', 'samarqand': 'Samarkand', 'buxoro': 'Bukhara', 'andijon': 'Andijan', 'namangan': 'Namangan', 'farg\'ona': 'Fergana', 'qarshi': 'Karshi', 'nukus': 'Nukus', 'termiz': 'Termez', 'jizzax': 'Jizzakh', 'guliston': 'Gulistan', 'navoiy': 'Navoi', 'urganch': 'Urgench' }; return m[String(s || 'Toshkent').toLowerCase()] || s; }
  function tomonMatn(s) {
    if (!s || !s.fio) return '____________________';
    return s.fio + (s.pinfl ? ' (PINFL/TIN ' + s.pinfl + ')' : '') + (s.pasport ? ', passport ' + s.pasport : '') + (s.manzil ? ', address: ' + s.manzil : '');
  }
  function rekvizit(rol, s) {
    s = s || {};
    return [p(rol, { b: true, jc: 'left', after: 40 }), p(s.fio || '____________________', { jc: 'left', after: 20 }), p('PINFL/TIN: ' + (s.pinfl || '______________'), { jc: 'left', after: 20 }), p('Passport: ' + (s.pasport || '______________'), { jc: 'left', after: 20 }), p('Address: ' + (s.manzil || '______________'), { jc: 'left', after: 20 }), p('Phone: ' + (s.tel || '______________'), { jc: 'left', after: 160 }), p('Signature: ____________  ' + qisqa(s.fio), { jc: 'left', after: 0 })].join('');
  }
  function obyektMatn(M, o) {
    var t = M.TURLAR[o.tur] || M.TURLAR.boshqa, f = o.f || {};
    var KOD = { davlatRaqam: 1, vin: 1, imei: 1, texpasport: 1, kadastr: 1, seriya: 1, joy: 1, model: 1, marka: 1 };
    var q = t.m.filter(function (m) { return f[m[0]]; }).map(function (m) { return tr(m[1]) + ': ' + (m[2] === 'date' ? sanaQ(f[m[0]]) : KOD[m[0]] ? asl(f[m[0]]) : f[m[0]]); });
    return tr(t.nom) + (o.nom ? ' «' + o.nom + '»' : '') + (q.length ? ' (' + q.join('; ') + ')' : '');
  }
  function sarlavha(t) { return p(t, { b: true, jc: 'center', sz: 26, after: 60 }); }
  function shaharSana(d, sana) { return ikkiUstun(p('' + shahar(d.shahar), { jc: 'left', after: 160 }), p(sanaS(sana), { jc: 'right', after: 160 })); }
  function davrSoz(sh, n) { var d = sh.tur === 'vikup' ? 'oy' : (sh.davr || 'oy'); return d === 'kun' ? 'days' : d === 'hafta' ? 'wk.' : 'mo.'; }

  function shartnoma(d) {
    var M = d.M, sh = d.sh, ob = d.ob, vik = sh.tur === 'vikup', jad = sh.jadval || [], n = 1, k = 0, b = [];
    var jami = jad.reduce(function (a, r) { return a + r.summa; }, 0), garov = sh.garov && sh.garov.summa || 0;
    var tug = sh.tugashSana || (jad.length ? jad[jad.length - 1].sana : null);
    function bob(t) { k = 0; b.push(p(n + '. ' + t.toUpperCase(), { b: true, jc: 'center', keep: true, after: 80 })); n++; }
    function bnd(t) { k++; b.push(p((n - 1) + '.' + k + '. ' + t, { ind: true })); }

    b.push(p((vik ? 'PROPERTY LEASE AGREEMENT WITH SUBSEQUENT BUYOUT' : 'PROPERTY LEASE AGREEMENT') + ' № ' + asl(sh.raqam), { b: true, jc: 'center', sz: 26, after: 120 }));
    b.push(shaharSana(d, sh.sana));
    b.push(p([[tomonMatn(d.beruvchi), { b: true }], [', hereinafter the “Landlord”, of the one part, and '], [tomonMatn(d.oluvchi), { b: true }], [', hereinafter the “Tenant”, of the other part, together the “Parties”, have concluded this agreement in accordance with the Civil Code of the Republic of Uzbekistan as follows:']], { ind: true, after: 120 }));

    bob('Subject of the agreement');
    bnd('The Landlord transfers to the Tenant for temporary possession and use for a fee the following property (the “Property”): ' + obyektMatn(M, ob) + '.');
    if (ob.narx) bnd('The Parties have valued the Property at ' + pul(Math.round(ob.narx * 100)) + '.');
    if (vik) bnd('The Landlord undertakes (promises) to transfer the Property into the Tenant\'s ownership provided that all payments under this agreement are made in full. Ownership passes under a separate document — an act of transfer (sale) of the property. Until then, the Property remains the Landlord\'s property.');
    bnd('The Property is handed over to the Tenant under a handover act, which is an integral part of this agreement.');

    bob('Term of the agreement');
    bnd('The agreement takes effect upon signing. The lease term is ' + (sh.oylar || jad.length) + ' ' + davrSoz(sh) + ', from ' + sanaS(sh.boshSana) + (tug ? ' to ' + sanaS(tug) : ' until the Parties fully perform their obligations') + '.');
    bnd('When the term ends, the agreement may be extended for a new term by agreement of the Parties.');

    bob('Payments and settlement procedure');
    if (vik) {
      bnd('The sale price of the Property is ' + pul(Math.round(sh.narx * 100)) + '. When signing the agreement, the Tenant makes a down payment of ' + pul(Math.round((sh.boshlangich || 0) * 100)) + '.');
      bnd('The remaining amount of ' + pul(Math.round(((sh.narx || 0) - (sh.boshlangich || 0)) * 100)) + ' together with the markup, a total of ' + pul(jami) + ', is paid by the Tenant over ' + jad.length + ' months according to the payment schedule attached to the agreement.');
    } else {
      bnd(({ kun: 'The daily', hafta: 'The weekly' }[sh.davr] || 'The monthly') + ' rent is ' + pul(Math.round((sh.oylik || 0) * 100)) + '. The total rent for the term of the agreement is ' + pul(jami) + '.');
    }
    if (!vik && sh.davr && sh.davr !== 'oy' && jad.length === 1) bnd('The rent for the whole term is paid in a single payment ' + sanaS(jad[0].sana) + ' in cash or by transfer to the account (card) specified by the Landlord.');
    else bnd('Payments are made ' + (!vik && sh.davr && sh.davr !== 'oy' ? 'on the dates given in the schedule' : 'monthly by the ' + (sh.tolovKuni || 1) + 'th day of the month' + (sh.oldindan ? ' in advance for the current month' : '')) + ' according to the attached schedule in cash or by transfer to the account (card) specified by the Landlord.');
    bnd('The Tenant may make payments early or in larger amounts than the schedule. An overpayment is credited towards the following payments. An underpaid amount is paid on the next payment date. Payments received are credited first towards the payment with the earliest due date.');
    bnd('If a payment is late or the term is extended, the total amount set by the agreement does not increase; no interest, penalties or other additional charges for late payment are made.');
    if (vik) bnd('In case of full early payment, the Landlord may at its discretion grant a discount on the remaining amount.');
    if (garov) bnd('To secure performance of its obligations, the Tenant pays a deposit of ' + pul(garov) + '. The deposit is returned to the Tenant at the end of the agreement if the Property is returned in proper condition and there is no debt; otherwise, the amount of damage or debt is withheld from the deposit.');
    bnd('Utilities, fines imposed during the period of use of the Property (including for traffic violations) and other running costs related to the use of the Property are paid by the Tenant unless the Parties agree otherwise.');

    bob('Rights and obligations of the parties');
    bnd('The Landlord undertakes to: hand over the Property in good working order on time; guarantee that no third parties have rights to the Property; carry out major repairs of the Property at its own expense and, as owner, insure it (if insurance is taken out); not hinder the Tenant\'s use of the Property.');
    bnd('The Tenant undertakes to: use the Property with care and for its intended purpose; carry out routine maintenance and minor repairs at its own expense; make payments on time; not sublet the Property without the Landlord\'s written consent; compensate damage caused to the Property through its fault or negligence; at the end of the agreement, return the Property in the condition in which it was received, allowing for normal wear and tear.');
    bnd('If the Property becomes unusable or is lost through no fault of the Tenant, the Landlord bears this risk: no rent is charged for the period when the Property cannot be used' + (vik ? ', and the Tenant is deemed to have paid only for the period of actual use.' : '.'));
    bnd('The Landlord may inspect the condition of the Property after notifying the Tenant in advance.');

    bob('Liability of the parties');
    bnd('If a payment is more than 10 (ten) days late, the Landlord may, after warning the Tenant in writing (including by electronic message), demand that use of the Property stop until the debt is repaid or terminate the agreement unilaterally.');
    if (vik) bnd('If the agreement is terminated through the Tenant\'s fault, the amounts paid by the Tenant are counted as rent for the use of the Property and are not refunded without a written agreement of the Parties.');
    bnd('The Parties are liable for non-performance or improper performance of their obligations under the agreement in accordance with the law of the Republic of Uzbekistan.');

    bob('Dispute resolution and final provisions');
    bnd('Disputes under the agreement are resolved through negotiation and, if no agreement is reached, in court in the manner established by the law of the Republic of Uzbekistan.');
    bnd('Amendments and additions to the agreement are valid if made in writing by the Parties.');
    bnd('The agreement is made in two copies of equal legal force, one for each Party. Annex: payment schedule.');
    if (sh.izoh) bnd('Additional terms: ' + sh.izoh + '.');

    b.push(p('DETAILS AND SIGNATURES OF THE PARTIES', { b: true, jc: 'center', keep: true, after: 120 }));
    b.push(ikkiUstun(rekvizit('Landlord:', d.beruvchi), rekvizit('Tenant:', d.oluvchi)));
    b.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
    b.push(p('Annex to agreement No. ' + asl(sh.raqam) + ' dated ' + sanaS(sh.sana), { jc: 'right', i: true, after: 120 }));
    b.push(p('PAYMENT SCHEDULE', { b: true, jc: 'center', sz: 26, after: 120 }));
    var q = [['№', 'Payment date', { t: 'Amount, UZS', jc: 'right' }, { t: 'Remaining debt, UZS', jc: 'right' }]], qol = jami;
    jad.forEach(function (r) { qol -= r.summa; q.push([String(r.n), sanaQ(r.sana), { t: son(r.summa), jc: 'right' }, { t: son(qol), jc: 'right' }]); });
    q.push(['', { t: 'Total', b: true }, { t: son(jami), jc: 'right', b: true }, '']);
    b.push(jadval([700, 2600, 3169, 3169], q, true));
    b.push(ikkiUstun(p('Landlord: ____________ ' + qisqa(d.beruvchi && d.beruvchi.fio), { jc: 'left' }), p('Tenant: ____________ ' + qisqa(d.oluvchi && d.oluvchi.fio), { jc: 'left' })));
    return hujjat(b.join(''));
  }

  function dalolatnoma(d) {
    var M = d.M, sh = d.sh, dal = d.dal, qayt = dal.tur === 'qaytarildi', b = [], n = 1;
    var bergan = qayt ? d.oluvchi : d.beruvchi, olgan = qayt ? d.beruvchi : d.oluvchi;
    b.push(sarlavha(qayt ? 'PROPERTY RETURN ACT' : 'PROPERTY HANDOVER ACT'));
    b.push(p('to agreement No. ' + asl(sh.raqam) + ' dated ' + sanaS(sh.sana), { jc: 'center', after: 160 }));
    b.push(shaharSana(d, dal.sana));
    b.push(p([[tomonMatn(bergan), { b: true }], [' (' + (qayt ? 'Tenant' : 'Landlord') + ') has handed over, and '], [tomonMatn(olgan), { b: true }], [' (' + (qayt ? 'Landlord' : 'Tenant') + ') has received:']], { ind: true }));
    b.push(p((n++) + '. Property: ' + obyektMatn(M, d.ob) + '.', { ind: true }));
    if (dal.km) b.push(p((n++) + '. Odometer reading: ' + dal.km + ' km.', { ind: true }));
    if (dal.hisoblagich) b.push(p((n++) + '. Meter readings: ' + dal.hisoblagich + '.', { ind: true }));
    b.push(p((n++) + '. Condition of the Property, items handed over with it and defects: ' + (dal.izoh || 'in good working order, without defects') + '.', { ind: true }));
    if ((dal.rasmlar || []).length) b.push(p('The condition of the Property is recorded in ' + dal.rasmlar.length + ' photos; the photos are kept by the Parties.', { ind: true }));
    b.push(p('The Parties have no claims against each other. The act is made in two copies.', { ind: true, after: 240 }));
    b.push(ikkiUstun(rekvizit('Handed over:', bergan), rekvizit('Received:', olgan)));
    return hujjat(b.join(''));
  }

  function kvitansiya(d) {
    var t = d.t, b = [];
    var blok = function (nusxa) {
      return [p('PAYMENT RECEIPT No. ' + asl(d.sh.raqam + '-' + d.tartib) + '  (' + nusxa + ')', { b: true, jc: 'center', sz: 26, after: 120 }),
        jadval([3200, 6438], [
          ['Date', sanaS(t.sana)], ['Payer', (d.oluvchi && d.oluvchi.fio) || ''], ['Recipient', (d.beruvchi && d.beruvchi.fio) || ''],
          ['Basis', 'agreement No. ' + asl(d.sh.raqam) + ' dated ' + sanaQ(d.sh.sana) + ', ' + obyektMatn(d.M, d.ob)], ['Payment purpose', 'Rent payment'],
          ['Payment method', { naqd: 'cash', karta: 'bank card', bank: 'bank transfer', click: 'e-wallet', boshqa: 'other' }[t.usul] || ''],
          [{ t: 'Amount', b: true }, { t: pul(t.summa), b: true }], ['Balance under the agreement', pul(d.qoldiq)]
        ], false),
        ikkiUstun(p('Received by: ____________ ' + qisqa(d.beruvchi && d.beruvchi.fio), { jc: 'left' }), p('Paid by: ____________ ' + qisqa(d.oluvchi && d.oluvchi.fio), { jc: 'left', after: 360 }))].join('');
    };
    b.push(blok('Copy 1')); b.push(p('- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -', { jc: 'center', after: 360 })); b.push(blok('Copy 2'));
    return hujjat(b.join(''));
  }

  function akt(d) {
    var b = [], jH = 0, jT = 0, qarz = 0;
    b.push(sarlavha('ACT OF RECONCILIATION OF MUTUAL SETTLEMENTS'));
    b.push(p('under agreement No. ' + asl(d.sh.raqam) + ' dated ' + sanaQ(d.sh.sana) + ', as of ' + sanaS(d.sana), { jc: 'center', after: 160 }));
    b.push(p([['We, the undersigned, '], [(d.beruvchi && d.beruvchi.fio) || '____________', { b: true }], [' (Landlord) and '], [(d.oluvchi && d.oluvchi.fio) || '____________', { b: true }], [' (Tenant), having reconciled the mutual rent settlements: ' + obyektMatn(d.M, d.ob) + ', have established the following:']], { ind: true, after: 120 }));
    var q = [['Date', 'Description', { t: 'Charged, UZS', jc: 'right' }, { t: 'Paid, UZS', jc: 'right' }, { t: 'Balance, UZS', jc: 'right' }]];
    d.qatorlar.forEach(function (r) {
      jH += r.hisoblandi || 0; jT += r.tolandi || 0; qarz = jH - jT;
      var m = r.hisoblandi ? (d.sh.tur === 'vikup' ? 'Scheduled payment' : 'Rent') + ' (' + (r.mazmun.match(/\d+/) || [''])[0] + 'th payment)' : 'Payment received';
      q.push([sanaQ(r.sana), m, { t: r.hisoblandi ? son(r.hisoblandi) : '', jc: 'right' }, { t: r.tolandi ? son(r.tolandi) : '', jc: 'right' }, { t: son(qarz), jc: 'right' }]);
    });
    q.push(['', { t: 'Total', b: true }, { t: son(jH), jc: 'right', b: true }, { t: son(jT), jc: 'right', b: true }, { t: son(qarz), jc: 'right', b: true }]);
    b.push(jadval([1300, 3138, 1750, 1750, 1700], q, true));
    b.push(p('As of ' + sanaS(d.sana) + ' ' + (qarz > 0 ? 'the Tenant\'s debt to the Landlord is ' + pul(qarz) + '.' : qarz < 0 ? 'the Tenant has made an advance (overpayment) of ' + pul(-qarz) + '.' : 'there is no debt between the Parties.'), { ind: true, after: 240 }));
    b.push(ikkiUstun(rekvizit('Landlord:', d.beruvchi), rekvizit('Tenant:', d.oluvchi)));
    return hujjat(b.join(''));
  }

  function egalik(d) {
    var b = [], avto = (d.M.TURLAR[d.ob.tur] || {}).yon === 'avto';
    b.push(sarlavha('ACT OF TRANSFER OF PROPERTY INTO OWNERSHIP'));
    b.push(p('to agreement No. ' + asl(d.sh.raqam) + ' dated ' + sanaQ(d.sh.sana), { jc: 'center', after: 160 }));
    b.push(shaharSana(d, d.sana));
    b.push(p([[tomonMatn(d.beruvchi), { b: true }], [' (the “Transferring party”) and '], [tomonMatn(d.oluvchi), { b: true }], [' (the “Receiving party”) confirm the following:']], { ind: true, after: 120 }));
    b.push(p('1. The Receiving party has made all payments under agreement No. ' + asl(d.sh.raqam) + ' for a total of ' + pul(d.jami) + '. The Parties have no financial claims against each other.', { ind: true }));
    b.push(p('2. In accordance with the promise given in the agreement, the Transferring party transfers the following Property into the ownership of the Receiving party: ' + obyektMatn(d.M, d.ob) + '.', { ind: true }));
    b.push(p('3. ' + (avto ? 'Re-registration of the vehicle is carried out in the manner established by law; the Transferring party hands over the necessary documents (registration certificate, etc.) and takes part in it.' : 'The right to the Property is formalised and registered in the manner established by law; the Transferring party hands over the necessary documents and takes part in it.'), { ind: true }));
    b.push(p('4. The act is made in two copies and takes effect upon signing.', { ind: true, after: 240 }));
    b.push(ikkiUstun(rekvizit('Transferring party:', d.beruvchi), rekvizit('Receiving party:', d.oluvchi)));
    return hujjat(b.join(''));
  }

  function qollanma() {
    return root.Hujjat._qollanmaQur(['THE HISOBCHI IJARA — USER GUIDE',
      ['What the program does', ['THE HISOBCHI Ijara is one program for landlords and tenants: rental accounting for vehicles, housing, non-residential premises and land, equipment and items.', 'You can both let property and keep track of what you rent yourself — all in one place.', 'All data is stored on your computer; no internet needed.']],
      ['Getting started', ['In Settings, enter your name or company name and details — they will automatically appear in Word contracts and acts.', 'Turn off areas you don\'t need — the lists become simpler (data is not deleted).', 'Choose the interface language: Uzbek (Latin or Cyrillic), Russian or English. Documents are produced in the same language.']],
      ['Adding a property', ['“Properties” → “+ Property”. Choose a type: each type has its own fields (licence plate, cadastral number, IMEI, etc.).', 'If the property belongs to someone else and you manage it, enter the owner and your commission — settlements with owners will appear in “Reports”.', 'To sublet a rented space in parts, press “+ Part (sublet)” on the card — the income shows in “Reports”.', 'You can add up to 8 photos to each property.']],
      ['Drawing up a contract', ['On the property card or in “Contracts” — “+ Contract”. Direction: “I let it out” or “I rent it”.', 'Regular rent: monthly, weekly or daily; for daily/weekly rent you can pay for the whole term at once.', 'Buyout: price, down payment and markup; the monthly payment is rounded and the remainder goes to the last (or first) month. The schedule is shown right in the form.', 'The program has no penalties or interest: the amount does not grow if a payment is late.']],
      ['Payments', ['“+ Payment” — any amount: an underpayment or overpayment is allocated from the earliest unpaid month, and any excess becomes an advance.', 'A receipt can be issued for each payment (Word, two copies).', 'The home screen shows overdue payments, payments for the next 7 days and your own payments. The “Reminder” button prepares a message to the tenant (Telegram, SMS or copy).']],
      ['Documents', ['Contract (Word) — with the payment schedule attached.', 'Handover act — when handing over and taking back the property, with photos.', 'Reconciliation act — charged and paid under the contract.', 'At the end of a buyout — an act of transfer of the property into ownership.', 'Documents are saved to the “Documents”\\THIjara\\Hujjatlar folder and open in THE HISOBCHI Office.']],
      ['Other features', ['Utilities, fines and other bills: you set who pays (tenant, me or the owner); unpaid ones show on the home screen.', 'Deposit: with a history of withholdings and returns.', 'Extending and completing a contract; a discount on buyout.', '“Reports”: cash flow by month, sublet income, settlements with owners, results by property and export to Excel.']],
      ['Data safety', ['The program makes a backup every day (the last 30 days are kept) and restores itself from it if the main file is damaged.', 'In Settings, use “Make a backup” to save the file elsewhere (USB stick, Telegram, Google Drive).']]
    ]);
  }
  root.HujjatEn = { qollanma: qollanma, shartnoma: shartnoma, dalolatnoma: dalolatnoma, kvitansiya: kvitansiya, akt: akt, egalik: egalik, xlsx: root.Hujjat.xlsx, qisqa: qisqa };
})(typeof window !== 'undefined' ? window : globalThis);

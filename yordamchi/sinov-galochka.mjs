// Tasdiq belgisi (galochka) va hamkor hamyoni sinovi: soxta D1 va soxta Telegram
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import worker, { sessYasa, muddatlar, ELON_MUDDAT } from './worker.js';
import { hamyonYoz, galUzayt, galochkaCron, narxHisob, nomTozala, bhmHol } from './galochka.js';
const GAL_NARX = narxHisob(440000);
const sql = new DatabaseSync(':memory:'); sql.exec(readFileSync('./sxema.sql', 'utf8'));
sql.exec("CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)");
const st = (q) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => sql.prepare(q).get(...a) ?? null, all: async () => ({ results: sql.prepare(q).all(...a) }), run: async () => sql.prepare(q).run(...a) }; return o; };
const DB = { prepare: st, batch: async (l) => { for (const p of l) await p.run(); } };
const env = { DB, BOT_TOKEN: '123456:SINOV-KALITI-uzunroq-qilingan-kalit-0001', SAYT: 'https://thehisobchi.uz', ADMIN_EMAIL: 'thehisobchi@gmail.com' };
const yuborilgan = [];
globalThis.fetch = async (u, o) => { let b = null; try { b = JSON.parse(o.body); } catch (e) {} yuborilgan.push({ u: String(u), b }); return new Response(JSON.stringify({ ok: true, result: { message_id: 1 } })); };
const ORG = 'https://kabinet.thehisobchi.workers.dev';
const hook = (u) => worker.fetch(new Request(ORG + '/tg/webhook', { method: 'POST', headers: { 'content-type': 'application/json', 'x-telegram-bot-api-secret-token': createHmac('sha256', env.BOT_TOKEN).update('th-webhook-v1').digest('hex').slice(0, 48) }, body: JSON.stringify(u) }), env);
const api = async (yol, belgi, tana) => { const r = await worker.fetch(new Request(ORG + yol, { method: tana ? 'POST' : 'GET', headers: { 'content-type': 'application/json', authorization: belgi ? 'Bearer ' + belgi : '' }, body: tana ? JSON.stringify(tana) : undefined }), env); return { s: r.status, j: await r.json() }; };
const ok = []; const tek = (n, v) => ok.push([n, !!v]);
const X = '["buxgalteriya"]';
sql.exec(`INSERT INTO hamkor (id, tg_id, tg_user, nom, egasi, holat, xizmatlar) VALUES (1,'500','ega','THE HISOBCHI',1,'tasdiq','${X}'), (2,'600','a','Aziz',0,'tasdiq','${X}'), (3,'700','b','Bobur',0,'tasdiq','${X}'), (4,'800','c','Davron',0,'tasdiq','${X}')`);
const E = await sessYasa(env, 1), A = await sessYasa(env, 2), B = await sessYasa(env, 3);
await api('/men', E);
const hz = Math.floor(Date.now() / 1000);
const H = (id) => sql.prepare('SELECT * FROM hamkor WHERE id = ?').get(id);

// 1) nom himoyasi
tek('nomdagi soxta ✓/✅/«Tasdiqlangan» olib tashlanadi', nomTozala('LaSavdo ✅ (Tasdiqlangan)') === 'LaSavdo' && nomTozala('Verified Audit ✔️') === 'Audit' && nomTozala('Pro Buxgalter') === 'Pro Buxgalter');
const sq = await api('/men', A, { nom: 'Aziz ✔ Buxgalter', shahar: 'Toshkent', tur: 'YaTT', xizmatlar: ['buxgalteriya'] });
tek('kabinetda saqlanganda ham soxta belgi tushib qoladi', !/[✔✓]/.test(H(2).nom) && /Aziz/.test(H(2).nom));
sql.prepare("UPDATE hamkor SET holat = 'tasdiq', nom = 'Aziz Buxgalter ✅' WHERE id = 2").run();   // eski bazada qolgan belgi
tek('katalogda eski soxta belgi ham ko\'rinmaydi', (await api('/royxat?y=buxgalteriya')).j.royxat.every((r) => !/[✅✔✓]/.test(r.nom)));

// 2) hamyon: tekshirilmagan hamkorga pul yechilmaydi
await hamyonYoz(env.DB, 3, 30000, 'toldirish', 'Kartaga o‘tkazma', 'asosiy', 1);
await hamyonYoz(env.DB, 3, 10000, 'toldirish', 'Kartaga o‘tkazma', 'asosiy', 1);
await hamyonYoz(env.DB, 3, 15000, 'bonus', 'Mustaqillik bayrami', 'bonus', 1);
tek('balanslar alohida: asosiy 40 000, bonus 15 000', H(3).balans === 40000 && H(3).bonus === 15000);
tek('hujjati tekshirilmagan — belgi yonmaydi, pul yechilmaydi', (await galUzayt(env.DB, H(3), hz)) === false && H(3).balans === 40000);

// 3) tekshirildi → yechish: avval bonus (Bobur belgini özi yoqqan — rozilik)
sql.prepare('UPDATE hamkor SET tek = 1, gal_rozi = 1 WHERE id = 3').run();
const g = await galUzayt(env.DB, H(3), hz);
tek('belgi 30 kunga yondi', g === hz + 30 * 86400 && H(3).gal_gacha === g);
tek('avval bonus (15 000), keyin asosiy (29 000) yechildi', H(3).bonus === 0 && H(3).balans === 40000 - (GAL_NARX - 15000));
const rx = (await api('/royxat?y=buxgalteriya')).j.royxat;
tek('katalogda gal: true faqat Boburda', rx.find((r) => r.id === 3).gal === true && !rx.find((r) => r.id === 2).gal);

// 4) belgisi faol hamkor e'loni 30 kundan keyin ham yashirinmaydi
sql.prepare('UPDATE hamkor SET yangilash = ? WHERE id IN (3, 4)').run(hz - 31 * 86400);
const r2 = (await api('/royxat?y=buxgalteriya')).j.royxat.map((r) => r.id);
tek('belgili e\'lon qoladi, belgisizi yashiriladi', r2.includes(3) && !r2.includes(4));
sql.prepare('UPDATE hamkor SET yangilash = ? WHERE id IN (3, 4)').run(hz);

// 5) hamkor kabineti: /hamyon
const hy = (await api('/hamyon', B)).j;
tek('/hamyon: balanslar, belgi holati, avto yoqilgan', hy.asosiy === H(3).balans && hy.bonus === 0 && hy.galochka.faol && hy.galochka.avto && hy.narx === GAL_NARX);
tek('/hamyon: yil jamlari (tushgan 40 000, bonus 15 000, ishlatilgan 44 000)', hy.jami.kirim === 40000 && hy.jami.bonus === 15000 && hy.jami.chiqim === GAL_NARX && hy.tarix.length === 5);
sql.prepare('INSERT INTO hamyon (hamkor_id, summa, tur, izoh, vaqt, balans) VALUES (3, 5000, ?, ?, ?, ?)').run('toldirish', 'O‘tgan yil', Math.floor(Date.UTC(2025, 5, 1) / 1000), 'asosiy');
const hy25 = (await api('/hamyon?yil=2025', B)).j, hyJ = (await api('/hamyon', B)).j;
tek('yillar filtri: 2025 alohida, joriy yil aralashmaydi', hy25.yil === 2025 && hy25.tarix.length === 1 && hyJ.yillar.includes(2025) && hyJ.tarix.length === 5);
tek('boshqa hamkor birovning hamyonini ko\'rmaydi', (await api('/hamyon', A)).j.asosiy === 0);
tek('kirmagan odamga hamyon yopiq', (await api('/hamyon')).s === 401);

// 6) cron: muddat tugadi, pul yetmaydi → belgi o'chadi, xabar; to'ldirilgach avto yonadi
sql.prepare('UPDATE hamkor SET gal_gacha = ? WHERE id = 3').run(hz - 10);
yuborilgan.length = 0;
const c1 = await galochkaCron(env.DB, async (h, m) => { yuborilgan.push({ b: { chat_id: h.tg_id, text: m } }); }, hz);
tek('pul yetmasa belgi o\'chadi va hamkorga xabar boradi', c1.tugadi === 1 && !(await api('/royxat?y=buxgalteriya')).j.royxat.find((r) => r.id === 3).gal && yuborilgan.some((x) => /mablag' yetarli emas/.test(x.b.text)));
await galochkaCron(env.DB, async () => { yuborilgan.push(1); }, hz + 3600);
tek('«tugadi» xabari takrorlanmaydi', yuborilgan.length === 1);
await hamyonYoz(env.DB, 3, 60000, 'toldirish', 'Kartaga o‘tkazma', 'asosiy', 1);
const c2 = await galochkaCron(env.DB, async () => {}, hz + 7200);
tek('to\'ldirilgach keyingi tekshiruvda belgi o\'zi qayta yonadi', c2.uzaydi === 1 && H(3).gal_gacha > hz + 7200);

// 7) avtomatik uzaytirish o'chirilsa — pul yechilmaydi
await api('/hamyon/avto', B, { yoq: false });
const bal = H(3).balans; sql.prepare('UPDATE hamkor SET gal_gacha = ? WHERE id = 3').run(hz - 10);
await galochkaCron(env.DB, async () => {}, hz);
tek('avto o\'chirilgan: pul yechilmadi, belgi o\'chdi', H(3).balans === bal && !(await api('/hamyon', B)).j.galochka.faol);
await hamyonYoz(env.DB, 3, 40000, 'toldirish', 'Kartaga o‘tkazma', 'asosiy', 1); const bal2 = H(3).balans;
await api('/hamyon/avto', B, { yoq: true });
tek('avto qayta yoqilganda (pul yetsa) belgi darhol yonadi', (await api('/hamyon', B)).j.galochka.faol && H(3).balans === bal2 - GAL_NARX);

// 8) 7 va 3 kun oldin eslatma (balans yetmasa)
sql.prepare('UPDATE hamkor SET gal_gacha = ?, balans = 0, bonus = 0, gal_ogoh = NULL WHERE id = 3').run(hz + 6 * 86400);
const n7 = []; await galochkaCron(env.DB, async (h, m) => n7.push(m), hz);
const n3 = []; await galochkaCron(env.DB, async (h, m) => n3.push(m), hz + 3.5 * 86400);
const n3b = []; await galochkaCron(env.DB, async (h, m) => n3b.push(m), hz + 3.6 * 86400);
tek('7 kun va 3 kun oldin bittadan eslatma', n7.length === 1 && n3.length === 1 && n3b.length === 0 && /44 000/.test(n7[0]));

// 9) muddatlar() (soatlik cron) galochkani ham ishlatadi
const m = await muddatlar(env, hz + 30 * 86400);
tek('soatlik cron galochka natijasini qaytaradi', m.galochka && typeof m.galochka.tugadi === 'number');


// 10) sayt egasi: belgi berish/olish, pul kiritish, bonus, tarix — oddiy hamkor qila olmaydi
sql.prepare("UPDATE hamkor SET tek = 0, gal_gacha = NULL, balans = 0, bonus = 0 WHERE id IN (2, 4)").run();
tek('oddiy hamkor admin yo\'llariga kira olmaydi', (await api('/admin/hamyonlar', A)).s === 403 && (await api('/admin/bonus', A, { hammasi: true, summa: 10000, sabab: 'Sinov' })).s === 403);
const ro = (await api('/admin/hamyonlar', E)).j;
tek('egasi ro\'yxatni ko\'radi (o\'zi kirmaydi)', ro.hamkorlar.length === 3 && !ro.hamkorlar.some((h) => h.nom === 'THE HISOBCHI') && ro.hamkorlar.find((h) => h.id === 3).raqam === 'TH-0003');
yuborilgan.length = 0;
await api('/admin/hamyon', E, { id: 4, summa: 60000, izoh: 'Kartaga o‘tkazma 13.12' });
tek('pul kiritildi, hamkorga xabar ketdi, kim kiritgani yozildi', H(4).balans === 60000 && yuborilgan.some((x) => x.b && x.b.chat_id === '800' && /60 000/.test(x.b.text)) && sql.prepare("SELECT kim FROM hamyon WHERE hamkor_id = 4 ORDER BY id DESC").get().kim === 1);
tek('hujjat tasdiqlanmagan — pul tushsa ham belgi yonmaydi', !H(4).gal_gacha);
const gb = (await api('/admin/galochka', E, { id: 4, amal: 'ber' })).j;
tek('hujjat tasdiqlandi, lekin mutaxassis belgini yoqmagan — pul yechilmaydi', !gb.yondi && H(4).tek === 1 && !H(4).gal_gacha && H(4).balans === 60000 && yuborilgan.some((x) => x.b && /Pullik xizmatlar/.test(x.b.text) && /hech narsa yechilmaydi/.test(x.b.text)));
await api('/hamyon/avto', await sessYasa(env, 4), { yoq: true });
tek('mutaxassis özi yoqgach — darhol yondi va bir marta yechildi', H(4).gal_rozi === 1 && H(4).gal_gacha > hz && H(4).balans === 60000 - GAL_NARX);
tek('manfiy tuzatish balansdan oshmaydi', (await api('/admin/hamyon', E, { id: 4, summa: -999999 })).s === 400);
await api('/admin/hamyon', E, { id: 4, summa: -1000, izoh: 'Xato kiritilgan' });
tek('tuzatish yozuvi qo\'shildi (o\'chirilmadi)', H(4).balans === 60000 - GAL_NARX - 1000 && sql.prepare("SELECT COUNT(*) n FROM hamyon WHERE hamkor_id = 4").get().n === 3);
await api('/admin/galochka', E, { id: 4, amal: 'ol', sabab: 'Hujjat muddati tugagan' });
tek('belgi olib tashlandi', H(4).tek === 0 && !H(4).gal_gacha && !(await api('/royxat?y=buxgalteriya')).j.royxat.find((r) => r.id === 4).gal);
const bn = (await api('/admin/bonus', E, { idlar: [2, 4], summa: 10000, sabab: 'Mustaqillik bayrami' })).j;
tek('tanlanganlarga bonus: 2 ta, bonus balansga', bn.soni === 2 && H(2).bonus === 10000 && H(4).bonus === 10000 && H(2).balans === 0);
const bh = (await api('/admin/bonus', E, { hammasi: true, summa: 5000, sabab: 'Yangi yil' })).j;
tek('hammaga bonus (faqat tasdiqlangan hamkorlar, egasiga emas)', bh.soni === 3 && H(1).bonus === 0);
tek('bonus xabari botga ketdi', yuborilgan.some((x) => x.b && /Mustaqillik bayrami/.test(x.b.text || '')));
tek('jurnalda kim nima qilgani yozilgan', sql.prepare("SELECT COUNT(*) n FROM jurnal WHERE kim = 1").get().n >= 5);
const tr = (await api('/admin/hamyon/tarix?id=4', E)).j;
tek('egasi hamkor tarixini kim kiritgani bilan ko\'radi', tr.tarix.length >= 4 && tr.tarix.some((x) => x.kim_nom === 'THE HISOBCHI'));

// 11) hamkorlar o'rtasida o'tkazma: faqat haqiqiy pul, Telegram tasdig'i bilan
sql.prepare("UPDATE hamkor SET balans = 100000 WHERE id = 2").run();
tek('qabul qiluvchi raqam bo\'yicha topiladi', (await api('/hamyon/qabul?raqam=TH-0004', A)).j.nom === 'Davron' && (await api('/hamyon/qabul?raqam=4', A)).j.nom === 'Davron');
tek('o\'ziga o\'tkazib bo\'lmaydi', (await api('/hamyon/qabul?raqam=TH-0002', A)).s === 404);
tek('balansdan ko\'p o\'tkazib bo\'lmaydi (bonus hisobga olinmaydi)', (await api('/hamyon/otkaz', A, { raqam: 'TH-0004', summa: 105000 })).j.xato === 'yetmaydi');
tek('kunlik chegara 500 000', (await (async () => { sql.prepare("UPDATE hamkor SET balans = 900000 WHERE id = 2").run(); const r = (await api('/hamyon/otkaz', A, { raqam: 'TH-0004', summa: 600000 })).j.xato; sql.prepare("UPDATE hamkor SET balans = 100000 WHERE id = 2").run(); return r; })()) === 'chegara');
yuborilgan.length = 0;
const ot = (await api('/hamyon/otkaz', A, { raqam: 'TH-0004', summa: 20000 })).j;
const tg = yuborilgan.find((x) => x.b && x.b.chat_id === '600' && x.b.reply_markup);
tek('o\'tkazma kutilmoqda, jo\'natuvchiga tasdiqlash tugmasi ketdi, pul hali yechilmagan', ot.kutilmoqda && tg && H(2).balans === 100000);
const okd = tg.b.reply_markup.inline_keyboard[0][0].callback_data;
await hook({ update_id: 951, callback_query: { id: 'z1', from: { id: 800 }, data: okd, message: { message_id: 9, chat: { id: 800 } } } });
tek('boshqa odam tasdiqlay olmaydi', H(2).balans === 100000 && H(4).balans === 60000 - GAL_NARX - 1000);
await hook({ update_id: 952, callback_query: { id: 'z2', from: { id: 600 }, data: okd, message: { message_id: 9, chat: { id: 600 } } } });
tek('tasdiqlangach pul o\'tdi: −20 000 / +20 000 (asosiy balansga)', H(2).balans === 80000 && H(4).balans === 60000 - GAL_NARX - 1000 + 20000 && H(4).bonus === 15000);
tek('ikkala tarixda ko\'rinadi', /→ Davron \(TH-0004\)/.test(sql.prepare("SELECT izoh FROM hamyon WHERE hamkor_id = 2 ORDER BY id DESC").get().izoh) && /← Aziz/.test(sql.prepare("SELECT izoh FROM hamyon WHERE hamkor_id = 4 ORDER BY id DESC").get().izoh));
tek('qabul qiluvchiga xabar ketdi', yuborilgan.some((x) => x.b && x.b.chat_id === '800' && /o'tkazildi/.test(x.b.text || '')));
await hook({ update_id: 953, callback_query: { id: 'z3', from: { id: 600 }, data: okd, message: { message_id: 9, chat: { id: 600 } } } });
tek('ikkinchi bosish ikki marta o\'tkazmaydi', H(2).balans === 80000);
const ot2 = (await api('/hamyon/otkaz', A, { raqam: 'TH-0003', summa: 5000 })).j; const k2 = yuborilgan.filter((x) => x.b && x.b.chat_id === '600' && x.b.reply_markup).pop().b.reply_markup.inline_keyboard[1][0].callback_data;
await hook({ update_id: 954, callback_query: { id: 'z4', from: { id: 600 }, data: k2, message: { message_id: 10, chat: { id: 600 } } } });
tek('«Bekor qilish» — pul o\'tmaydi', H(2).balans === 80000 && sql.prepare("SELECT holat FROM otkazma ORDER BY id DESC").get().holat === 'bekor');
sql.prepare("UPDATE otkazma SET holat = 'kutmoqda', vaqt = ? WHERE id = (SELECT MAX(id) FROM otkazma)").run(hz - 3600);
const k3 = k2.replace('otk:no:', 'otk:ok:');
await hook({ update_id: 955, callback_query: { id: 'z5', from: { id: 600 }, data: k3, message: { message_id: 10, chat: { id: 600 } } } });
tek('15 daqiqadan keyin tasdiqlab bo\'lmaydi', H(2).balans === 80000 && sql.prepare("SELECT holat FROM otkazma ORDER BY id DESC").get().holat === 'eskirgan');
tek('/hamyon raqam va kunlik qoldiqni ko\'rsatadi', (await api('/hamyon', A)).j.raqam === 'TH-0002' && (await api('/hamyon', A)).j.otkaz_qoldi === 480000);


// 12) xodimlar va ruxsatlar, jurnal
const D = await sessYasa(env, 4);
tek('xodim bo\'lmagan hamkor admin bo\'limlariga kira olmaydi', (await api('/admin/hamyonlar', D)).s === 403 && (await api('/admin/arizalar', D)).s === 403);
tek('xodim qo\'shish faqat egasiga', (await api('/admin/xodim', A, { raqam: 'TH-0004', ruxsatlar: ['pul'] })).s === 403);
tek('egasi xodim qo\'shadi (hujjat + jurnal)', (await api('/admin/xodim', E, { raqam: 'TH-0004', ruxsatlar: ['hujjat', 'jurnal', 'xato-ruxsat'] })).j.ok);
tek('/men xodimga ruxsatlarini ko\'rsatadi', JSON.stringify((await api('/men', D)).j.men.xodim) === '["hujjat","jurnal"]');
tek('xodim ro\'yxatni ko\'radi va belgi bera oladi', (await api('/admin/hamyonlar', D)).s === 200 && (await api('/admin/galochka', D, { id: 2, amal: 'ber' })).j.ok && H(2).tek === 1);
tek('lekin belgini ola olmaydi, pul kirita olmaydi, bonus bera olmaydi', (await api('/admin/galochka', D, { id: 2, amal: 'ol' })).s === 403 && (await api('/admin/hamyon', D, { id: 2, summa: 5000 })).s === 403 && (await api('/admin/bonus', D, { hammasi: true, summa: 5000, sabab: 'Sinov' })).s === 403);
tek('«karta» ruxsatisiz kartalarni boshqara olmaydi', (await api('/admin/arizalar', D)).s === 403 && (await api('/admin/holat', D, { id: 2, amal: 'toxtat' })).s === 403);
tek('xodimlar ro\'yxati va xodim o\'chirish faqat egasiga', (await api('/admin/xodimlar', D)).s === 403 && (await api('/admin/xodimlar', E)).j.xodimlar.length === 1);
await api('/admin/xodim', E, { raqam: 'TH-0004', ruxsatlar: ['karta', 'pul', 'jurnal'] });
yuborilgan.length = 0;
tek('ruxsat o\'zgartirildi: endi karta to\'xtata oladi (o\'chira olmaydi)', (await api('/admin/holat', D, { id: 3, amal: 'toxtat', izoh: 'Sinov' })).j.ok && (await api('/admin/ochir', D, { id: 3 })).s === 403);
await api('/admin/holat', D, { id: 3, amal: 'tikla' });
const yp = (await api('/admin/hamyon', D, { id: 2, summa: 7000, izoh: 'Naqd' })).j;
tek('xodim pul kiritsa — egasiga botda darhol xabar', yp.ok && yuborilgan.some((x) => x.b && x.b.chat_id === '500' && /Davron \(TH-0004\)/.test(x.b.text || '') && /7 000/.test(x.b.text || '')));
const jr = (await api('/admin/jurnal', D)).j;
tek('jurnal: kim, nima, kimga — oy bo\'yicha', jr.jurnal.length >= 10 && jr.jurnal.some((x) => /Davron \(TH-0004\)/.test(x.kim) && x.amal === 'karta_toxtatildi') && jr.jurnal.some((x) => x.amal === 'hujjat_tasdiq' && /TH-0004/.test(x.kim)));
tek('jurnal kim bo\'yicha filtr', (await api('/admin/jurnal?kim=4', E)).j.jurnal.every((x) => /TH-0004/.test(x.kim)) && (await api('/admin/jurnal', E)).j.odamlar.length >= 2);
await api('/admin/xodim/ochir', E, { raqam: 'TH-0004' });
tek('xodim o\'chirilgach ruxsatlari yo\'qoladi', (await api('/admin/hamyonlar', D)).s === 403 && JSON.stringify((await api('/men', D)).j.men.xodim) === '[]');

// 13) BHM — narx o'zi hisoblanadi (2026-12-13)
const nx = (await api('/narx')).j;
tek('/narx: BHM 440 000 → belgi 44 000 (ochiq)', nx.bhm === 440000 && nx.narx === 44000 && nx.foiz === 10 && nx.kelgusi === null);
tek('BHM: xodim/hamkor o\'zgartira olmaydi', (await api('/admin/bhm', B, { sana: '2027-09-01', qiymat: 470000 })).s === 403);
const kel = new Date((hz + 18000 + 5 * 86400) * 1000).toISOString().slice(0, 10);
const bq = (await api('/admin/bhm', E, { sana: kel, qiymat: 471500 })).j;
tek('BHM: egasi oldindan kiritadi, hozirgi narx o\'zgarmaydi, kelgusi 47 150 (yaxlitlanmaydi)', bq.ok && bq.narx === 44000 && bq.kelgusi && bq.kelgusi.narx === 47150);
tek('BHM: noto\'g\'ri qiymat rad etiladi', (await api('/admin/bhm', E, { sana: kel, qiymat: 5 })).s === 400 && (await api('/admin/bhm', E, { sana: '2027/01/01', qiymat: 470000 })).s === 400);
sql.prepare("UPDATE hamkor SET tek = 1, gal_rozi = 1, holat = 'tasdiq', gal_gacha = ?, balans = 200000, bonus = 0, gal_ogoh = NULL WHERE id = 3").run(hz + 20 * 86400);
const bx = []; await galochkaCron(env.DB, async (h, m) => bx.push([h.id, m]), hz);
const bx2 = []; await galochkaCron(env.DB, async (h, m) => bx2.push([h.id, m]), hz + 3600);
tek('BHM o\'zgarishidan oldin avto-hamkorga bir marta xabar (yangi narx 47 150)', bx.some(([i, m]) => i === 3 && /47 150/.test(m) && /BHM/.test(m)) && !bx2.some(([, m]) => /BHM/.test(m)));
const kv = Math.floor(Date.UTC(+kel.slice(0, 4), +kel.slice(5, 7) - 1, +kel.slice(8, 10)) / 1000) - 18000;
sql.prepare('UPDATE hamkor SET gal_gacha = ? WHERE id = 3').run(kv + 3600);
const b0 = H(3).balans; await galochkaCron(env.DB, async () => {}, kv + 7200);
tek('kuchga kirgan kundan keyingi uzaytirishda yangi narx yechiladi', H(3).balans === b0 - 47150);
tek('BHM: o\'tgan sanani o\'chirib bo\'lmaydi, jurnalga yozildi', (await api('/admin/bhm', E, { ochir: '2026-09-01' })).s === 400 && sql.prepare("SELECT COUNT(*) n FROM jurnal WHERE amal = 'bhm'").get().n === 1);
tek('BHM: kelgusi qiymatni o\'chirish', (await api('/admin/bhm', E, { ochir: kel })).j.kelgusi === null);

// 12) Bratan qoidasi (2026-12-18): rozilik bölmasa — hamyon töldirilsa ham, bonus berilsa ham, muddati tugasa ham pul yechilmaydi
sql.prepare("UPDATE hamkor SET tek = 1, gal_rozi = 0, gal_gacha = NULL, balans = 0, bonus = 0, holat = 'tasdiq', gal_ogoh = NULL WHERE id = 2").run();
await api('/admin/hamyon', E, { id: 2, summa: 100000, izoh: 'Sinov töldiriş' });
await api('/admin/bonus', E, { idlar: [2], summa: 50000, sabab: 'Sinov bonus' });
tek('rozilik yöq: töldiriş va bonusdan keyin pul yechilmadi, belgi yönmadi', H(2).balans === 100000 && H(2).bonus === 50000 && !H(2).gal_gacha);
sql.prepare('UPDATE hamkor SET gal_gacha = ? WHERE id = 2').run(hz + 2 * 86400); yuborilgan.length = 0;
await galochkaCron(env.DB, async (h, m) => { yuborilgan.push({ b: { chat_id: h.tg_id || h.id, text: m } }); }, hz);
tek('rozilik yöq: tugaşidan 3 kun oldin «davom ettiriş uçun yoqing» xabari, pul yechilmadi', H(2).balans === 100000 && yuborilgan.some((x) => x.b && x.b.chat_id && /o'zi uzaytirilmaydi/.test(x.b.text)));
sql.prepare('UPDATE hamkor SET gal_gacha = ? WHERE id = 2').run(hz - 60);
await galochkaCron(env.DB, async (h, m) => { yuborilgan.push({ b: { chat_id: h.tg_id || h.id, text: m } }); }, hz);
tek('rozilik yöq: muddat tugadi — uzaytirilmadi, pul yechilmadi', H(2).balans === 100000 && H(2).bonus === 50000);

// 13) rozi va pul yetadi: yechishdan 3 kun oldin bir marta ogohlantiriladi, pul hali yechilmaydi
sql.prepare("UPDATE hamkor SET gal_rozi = 1, gal_gacha = ?, gal_ogoh = NULL WHERE id = 2").run(hz + 2 * 86400); yuborilgan.length = 0;
await galochkaCron(env.DB, async (h, m) => { yuborilgan.push({ b: { chat_id: h.tg_id || h.id, text: m } }); }, hz);
await galochkaCron(env.DB, async (h, m) => { yuborilgan.push({ b: { chat_id: h.tg_id || h.id, text: m } }); }, hz + 3600);
tek('rozi, pul yetadi: 3 kun oldin bir marta «… so\'m yechiladi, kerak bo\'lmasa o\'chiring», pul yechilmadi', yuborilgan.filter((x) => /yechiladi va tasdiq belgisi yana 30 kunga/.test(x.b.text)).length === 1 && H(2).balans === 100000 && H(2).bonus === 50000);

// 14) yechib oliş (2026-12-18): asosiy va bonusdan, sababi şart, balansdan oşmaydi, mutaxassisga xabar, ruxsatsiz — yöq
sql.prepare("UPDATE hamkor SET balans = 50000, bonus = 20000 WHERE id = 2").run(); yuborilgan.length = 0;
tek('yechiş: sababsiz bölmaydi', (await api('/admin/hamyon', E, { id: 2, summa: 10000, amal: 'yech', balans: 'asosiy' })).j.xato === 'sabab' && H(2).balans === 50000);
tek('yechiş: balansdan ortiq bölmaydi', (await api('/admin/hamyon', E, { id: 2, summa: 60000, amal: 'yech', balans: 'asosiy', izoh: 'Xato kiritilgan' })).s === 400 && H(2).balans === 50000);
await api('/admin/hamyon', E, { id: 2, summa: 10000, amal: 'yech', balans: 'asosiy', izoh: 'Xato kiritilgan to‘lov' });
tek('yechiş: asosiydan 10 000 yechildi, yozuv «yechish», mutaxassisga sababi bilan xabar', H(2).balans === 40000 && H(2).bonus === 20000 && sql.prepare("SELECT COUNT(*) n FROM hamyon WHERE hamkor_id = 2 AND tur = 'yechish' AND summa = -10000 AND balans = 'asosiy'").get().n === 1 && yuborilgan.some((x) => x.b && /yechib olindi/.test(x.b.text) && /Xato kiritilgan/.test(x.b.text)));
await api('/admin/hamyon', E, { id: 2, summa: 5000, amal: 'yech', balans: 'bonus', izoh: 'Bonus xato berilgan' });
tek('yechiş: bonusdan 5 000 yechildi, asosiy tegilmadi', H(2).bonus === 15000 && H(2).balans === 40000);
tek('yechiş: bonusdan ortiq bölmaydi', (await api('/admin/hamyon', E, { id: 2, summa: 20000, amal: 'yech', balans: 'bonus', izoh: 'Sinov' })).s === 400 && H(2).bonus === 15000);
await api('/admin/hamyon', E, { id: 2, summa: 3000, amal: 'kirit', balans: 'bonus', izoh: 'Sovg‘a' });
tek('kiritiş: bonusga alohida kiritildi', H(2).bonus === 18000 && H(2).balans === 40000);
tek('yechiş: oddiy mutaxassis qila olmaydi', (await api('/admin/hamyon', A, { id: 3, summa: 1000, amal: 'yech', balans: 'asosiy', izoh: 'Sinov' })).s === 403);

for (const [n, v] of ok) console.log(v ? 'OK  ' : 'XATO', n);
console.log(ok.every((x) => x[1]) ? `HAMMASI O'TDI (${ok.length})` : 'XATO BOR');
process.exit(ok.every((x) => x[1]) ? 0 : 1);

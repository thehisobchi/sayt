// Tasdiq belgisi (galochka) va hamkor hamyoni sinovi: soxta D1 va soxta Telegram
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import worker, { sessYasa, muddatlar, ELON_MUDDAT } from './worker.js';
import { hamyonYoz, galUzayt, galochkaCron, GAL_NARX, nomTozala } from './galochka.js';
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

// 3) tekshirildi → yechish: avval bonus
sql.prepare('UPDATE hamkor SET tek = 1 WHERE id = 3').run();
const g = await galUzayt(env.DB, H(3), hz);
tek('belgi 30 kunga yondi', g === hz + 30 * 86400 && H(3).gal_gacha === g);
tek('avval bonus (15 000), keyin asosiy (34 000) yechildi', H(3).bonus === 0 && H(3).balans === 40000 - (GAL_NARX - 15000));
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
tek('/hamyon: yil jamlari (tushgan 40 000, bonus 15 000, ishlatilgan 49 000)', hy.jami.kirim === 40000 && hy.jami.bonus === 15000 && hy.jami.chiqim === GAL_NARX && hy.tarix.length === 5);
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
tek('7 kun va 3 kun oldin bittadan eslatma', n7.length === 1 && n3.length === 1 && n3b.length === 0 && /49 000/.test(n7[0]));

// 9) muddatlar() (soatlik cron) galochkani ham ishlatadi
const m = await muddatlar(env, hz + 30 * 86400);
tek('soatlik cron galochka natijasini qaytaradi', m.galochka && typeof m.galochka.tugadi === 'number');

for (const [n, v] of ok) console.log(v ? 'OK  ' : 'XATO', n);
console.log(ok.every((x) => x[1]) ? `HAMMASI O'TDI (${ok.length})` : 'XATO BOR');
process.exit(ok.every((x) => x[1]) ? 0 : 1);

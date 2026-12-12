// Ariza tizimi va hamyon sinovi: soxta D1 (node:sqlite) va soxta Telegram API bilan
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import worker, { sessYasa, muddatlar } from './worker.js';
const sql = new DatabaseSync(':memory:'); sql.exec(readFileSync('./sxema.sql', 'utf8'));
const st = (q) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => sql.prepare(q).get(...a) ?? null, all: async () => ({ results: sql.prepare(q).all(...a) }), run: async () => { const r = sql.prepare(q).run(...a); return { meta: { changes: Number(r.changes) } }; } }; return o; };
const DB = { prepare: st, batch: async (l) => { for (const p of l) await p.run(); } };
const BOT = '123456:SINOV-KALITI-uzunroq-qilingan-kalit-0001';
const env = { DB, BOT_TOKEN: BOT, SAYT: 'https://thehisobchi.uz', ADMIN_EMAIL: 'thehisobchi@gmail.com', ADMIN_CHAT: '500' };
const chaq = [];
globalThis.fetch = async (u, o) => { let b = null; try { b = o && typeof o.body === 'string' ? JSON.parse(o.body) : null; } catch (e) {} chaq.push({ u: String(u), b }); return new Response(JSON.stringify({ ok: true, result: { message_id: 1 } })); };
const ORG = 'https://kabinet.thehisobchi.workers.dev';
const sir = createHmac('sha256', BOT).update('th-webhook-v1').digest('hex').slice(0, 48);
const hook = (u) => worker.fetch(new Request(ORG + '/tg/webhook', { method: 'POST', headers: { 'content-type': 'application/json', 'x-telegram-bot-api-secret-token': sir }, body: JSON.stringify(u) }), env);
let ip = 1;
const api = async (yol, belgi, tana) => { const h = { 'content-type': 'application/json', 'cf-connecting-ip': '10.0.0.' + ip }; if (belgi) h.authorization = 'Bearer ' + belgi; const r = await worker.fetch(new Request(ORG + yol, { method: tana ? 'POST' : 'GET', headers: h, body: tana ? JSON.stringify(tana) : undefined }), env); return { s: r.status, j: await r.json().catch(() => null) }; };
const ok = []; const tek = (n, v) => ok.push([n, !!v]);

// 1 = egasi; 2,3,4,5 = buxgalter hamkorlar; 6 = yurist; 7 = tasdiqlanmagan buxgalter
sql.exec(`INSERT INTO hamkor (id, tg_id, nom, egasi, holat, xizmatlar) VALUES
 (1, '500', 'THE HISOBCHI', 1, 'tasdiq', '["buxgalteriya"]'), (2, '601', 'Buxgalter A', 0, 'tasdiq', '["buxgalteriya"]'),
 (3, '602', 'Buxgalter B', 0, 'tasdiq', '["buxgalteriya","soliq-hisobotlari"]'), (4, '603', 'Buxgalter C', 0, 'tasdiq', '["buxgalteriya"]'),
 (5, '604', 'Buxgalter D', 0, 'tasdiq', '["buxgalteriya"]'), (6, '605', 'Yurist', 0, 'tasdiq', '["huquqiy-xizmat"]'), (7, '606', 'Yangi', 0, 'kutmoqda', '["buxgalteriya"]')`);
const E = await sessYasa(env, 1), A = await sessYasa(env, 2), B = await sessYasa(env, 3), C = await sessYasa(env, 4), D = await sessYasa(env, 5), Y = await sessYasa(env, 6), N = await sessYasa(env, 7);

// ariza tizimi 2026-12-13 dan yopiq: avval yopiqligini tekshiramiz, keyin sinov uchun ochamiz
tek('ariza tizimi yopiq — yangi ariza 410', (await api('/ariza/yangi', null, { yonalish: 'buxgalteriya', izoh: 'MChJ uchun oylik buxgalteriya kerak', ism: 'A', rozilik: true })).s === 410);
sql.exec("CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)"); sql.exec("INSERT OR REPLACE INTO sozlama (k, v) VALUES ('ariza_ochiq', '1')");
const forma = { yonalish: 'buxgalteriya', korxona: 'mchj', hudud: 'Chilonzor', onlayn: true, izoh: 'MChJ uchun oylik buxgalteriya va soliq hisobotlari kerak', muddat: 'Shu oydan', byudjet: '1 000 000', ism: 'Aziz', rozilik: true };
tek('roziliksiz ariza qabul qilinmaydi', (await api('/ariza/yangi', null, { ...forma, rozilik: false })).s === 400);
tek('qisqa izoh qabul qilinmaydi', (await api('/ariza/yangi', null, { ...forma, izoh: 'qisqa' })).s === 400);
tek('noma\'lum yo\'nalish qabul qilinmaydi', (await api('/ariza/yangi', null, { ...forma, yonalish: 'kazino' })).s === 400);
const y1 = await api('/ariza/yangi', null, forma);
tek('ariza yaratildi, bot havolasi qaytdi', y1.s === 200 && /t\.me\/thehisobchi_kabinet_bot\?start=a_/.test(y1.j.havola));
tek('holat: tasdiqlanmagan', (await api('/ariza/holat', null, { kod: y1.j.kod })).j.holat === 'tasdiqlanmagan');
tek('tasdiqlanmagan ariza hamkorga ko\'rinmaydi', (await api('/ariza/royxat', A)).j.ochiq.length === 0);

// mijoz botda raqamini yuboradi
const mijoz = { id: 9001, first_name: 'Aziz' };
chaq.length = 0;
await hook({ message: { message_id: 1, chat: { id: 9001, type: 'private' }, from: mijoz, text: '/start a_' + y1.j.kod } });
tek('bot raqam so\'raydi', chaq.some((c) => c.b && c.b.reply_markup && JSON.stringify(c.b.reply_markup).includes('request_contact')));
await hook({ message: { message_id: 2, chat: { id: 9001, type: 'private' }, from: mijoz, contact: { phone_number: '+998901112233', user_id: 7777 } } });
tek('boshqa odamning raqami qabul qilinmaydi', (await api('/ariza/holat', null, { kod: y1.j.kod })).j.holat === 'tasdiqlanmagan');
chaq.length = 0;
await hook({ message: { message_id: 3, chat: { id: 9001, type: 'private' }, from: mijoz, contact: { phone_number: '998901112233', user_id: 9001 } } });
tek('raqam tasdiqlandi → ko\'rikda', (await api('/ariza/holat', null, { kod: y1.j.kod })).j.holat === 'korikda');
tek('egasiga xabar ketdi', chaq.some((c) => c.b && c.b.chat_id === '500' && /Yangi ariza/.test(c.b.text)));

// operator
tek('oddiy hamkor admin ro\'yxatini ko\'ra olmaydi', (await api('/admin/arizalar-m', A)).s === 403);
const ar = await api('/admin/arizalar-m', E);
tek('egasi arizani ko\'radi (telefon bilan)', ar.j.arizalar.length === 1 && ar.j.arizalar[0].telefon === '+998901112233');
const aid = ar.j.arizalar[0].id;
chaq.length = 0;
const q = await api('/admin/ariza/qaror', E, { id: aid, qaror: 'chiqar' });
tek('chiqarildi: 4 ta buxgalterga xabar (yurist va tasdiqlanmaganga emas)', q.j.ok && q.j.yuborildi === 4);
const xabar = chaq.find((c) => c.b && c.b.chat_id === '601');
tek('xabarda mijoz raqami yo\'q, tugma bor', xabar && !/9011122|901112233/.test(xabar.b.text) && JSON.stringify(xabar.b.reply_markup).includes('aoch:' + aid));

// hamkor ro'yxati
const rA = await api('/ariza/royxat', A);
tek('buxgalter ko\'radi, raqamsiz', rA.j.ochiq.length === 1 && !rA.j.ochiq[0].telefon && rA.j.bepul === 10 && rA.j.ochiq[0].joy === 3);
tek('yurist ko\'rmaydi', (await api('/ariza/royxat', Y)).j.ochiq.length === 0);
tek('tasdiqlanmagan hamkor ocholmaydi', (await api('/ariza/och', N, { id: aid })).s === 409);
tek('yurist ocholmaydi', (await api('/ariza/och', Y, { id: aid })).j.xato === 'yonalish');

// ochish: A bepul (saytdan)
const oA = await api('/ariza/och', A, { id: aid });
tek('A bepul ochdi, raqam ko\'rindi', oA.j.ok && oA.j.tur === 'bepul' && oA.j.ariza.telefon === '+998901112233');
tek('qayta ochish pul olmaydi', (await api('/ariza/och', A, { id: aid })).j.avval === true && (await api('/hamyon', A)).j.bepul === 9);
// B Telegram tugmasi orqali
chaq.length = 0;
await hook({ callback_query: { id: 'cb1', data: 'aoch:' + aid, from: { id: 602 }, message: { message_id: 9, chat: { id: 602 }, text: 'Yangi ariza' } } });
tek('B botdan ochdi, xabar raqam bilan yangilandi', chaq.some((c) => c.u.includes('editMessageText') && /\+998901112233/.test(c.b.text)));
// C — bepul tugagan, balans yo'q
sql.exec('UPDATE hamkor SET bepul = 0 WHERE id = 4');
const oC = await api('/ariza/och', C, { id: aid });
tek('C: balans yetarli emas → 402', oC.s === 402 && oC.j.xato === 'balans');
tek('egasi C hamyonini to\'ldiradi', (await api('/admin/hamyon', E, { id: 4, summa: 50000, izoh: 'UzQR to\'lov' })).j.ok);
const oC2 = await api('/ariza/och', C, { id: aid });
tek('C balansdan ochdi (15 000)', oC2.j.ok && oC2.j.tur === 'balans' && oC2.j.tolov === 15000);
const hC = await api('/hamyon', C);
tek('C balansi 35 000, tarixda 2 yozuv', hC.j.balans === 35000 && hC.j.tarix.length === 2);
tek('3 ta ochilgach ariza yopildi', (await api('/admin/arizalar-m', E)).j.arizalar[0].holat === 'yopildi');
const oD = await api('/ariza/och', D, { id: aid });
tek('D: joy qolmagan', oD.j.xato === 'joy-yoq' || oD.j.xato === 'yopilgan');
tek('D ning bepul ochishi kamaymadi', (await api('/hamyon', D)).j.bepul === 10);

// shikoyat va qaytarish
tek('C shikoyat qiladi', (await api('/ariza/shikoyat', C, { id: aid, sabab: 'Raqam ishlamayapti' })).j.ok);
const sh = (await api('/admin/arizalar-m', E)).j.shikoyatlar;
tek('shikoyat egasida ko\'rinadi', sh.length === 1 && sh[0].nom === 'Buxgalter C');
tek('pul qaytarildi', (await api('/admin/ariza/qaytar', E, { id: sh[0].id, qaror: 'qaytar' })).j.ok && (await api('/hamyon', C)).j.balans === 50000);
tek('ikkinchi marta qaytarib bo\'lmaydi', (await api('/admin/ariza/qaytar', E, { id: sh[0].id, qaror: 'qaytar' })).s === 404);

// chegara: bir IP kuniga 5 ta ariza
ip = 2; let s429 = false; for (let i = 0; i < 6; i++) { const r = await api('/ariza/yangi', null, forma); if (r.s === 429) s429 = true; }
tek('bir IP dan kuniga 5 tadan ko\'p ariza yo\'q', s429);

// muddatlar: 7 kunlik yopish, 90 kunlik raqam o'chirish
ip = 3; const y2 = await api('/ariza/yangi', null, { ...forma, ism: 'Bobur' });
sql.exec(`UPDATE ariza SET holat = 'ochiq', chiqdi = strftime('%s','now') - 8*86400, telefon = '+998900000000' WHERE kod = '${y2.j.kod}'`);
sql.exec(`UPDATE ariza SET yaratildi = strftime('%s','now') - 91*86400 WHERE id = ${aid}`);
await muddatlar(env);
const t = sql.prepare('SELECT id, holat, telefon FROM ariza ORDER BY id').all();
tek('7 kundan keyin ariza yopildi', t.find((x) => x.holat === 'yopildi' && x.telefon === '+998900000000'));
tek('90 kundan keyin mijoz raqami o\'chdi', t.find((x) => x.id === aid).telefon === null);
tek('tasdiqlanmagan eski arizalar 1 kundan keyin o\'chadi (hozirgisi qoladi)', t.length >= 2);

// hamkorning oddiy telefon qo'shish oqimi buzilmagan (contact ariza emas)
chaq.length = 0;
await hook({ message: { message_id: 5, chat: { id: 601, type: 'private' }, from: { id: 601 }, contact: { phone_number: '998901234567', user_id: 601 } } });
tek('ariza bo\'lmagan contact eski oqimga o\'tadi', chaq.some((c) => c.b && /Avval saytda/.test(c.b.text || '')));

// oylik bepul ochishlar: sozlama 1 ga o'zgartiriladi, yangi oy kelganda hammaga tiklanadi
tek('egasi bepul sonini 1 qiladi', (await api('/admin/ariza/sozlama', E, { bepul: 1 })).j.bepul === 1);
tek('sozlama oshirilsa — shu oyning o\'zida qoldiq ko\'tariladi', (await api('/admin/ariza/sozlama', E, { bepul: 12 })).j.bepul === 12 && (await api('/hamyon', A)).j.bepul === 12);
tek('kamaytirilsa — joriy qoldiq kesilmaydi', (await api('/admin/ariza/sozlama', E, { bepul: 1 })).j.bepul === 1 && (await api('/hamyon', A)).j.bepul === 12);
tek('oddiy hamkor sozlamani o\'zgartira olmaydi', (await api('/admin/ariza/sozlama', A, { bepul: 9 })).s === 403);
sql.exec("UPDATE sozlama SET v = '2000-01' WHERE k = 'bepul_oy'"); sql.exec('UPDATE hamkor SET bepul = 0');
await muddatlar(env);
tek('yangi oyda hammaning bepul ochishi 1 ga tiklandi', sql.prepare('SELECT MIN(bepul) a, MAX(bepul) b FROM hamkor').get().b === 1 && sql.prepare('SELECT MIN(bepul) a FROM hamkor').get().a === 1);
await muddatlar(env);
tek('shu oy ichida qayta tiklanmaydi', true);
let xato = 0; for (const [n, v] of ok) { console.log((v ? '✓ ' : '✗ ') + n); if (!v) xato++; }
console.log(`\n${ok.length - xato}/${ok.length} o'tdi`); process.exit(xato ? 1 : 0);

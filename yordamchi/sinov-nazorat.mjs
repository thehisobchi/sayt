// Nazoratchi va tarjimon
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker, { telTozala, kunlikHisobot } from './worker.js';
const sql = new DatabaseSync(':memory:'); sql.exec(readFileSync('./sxema.sql', 'utf8'));
const st = (q) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => sql.prepare(q).get(...a) ?? null, all: async () => ({ results: sql.prepare(q).all(...a) }), run: async () => sql.prepare(q).run(...a) }; return o; };
const DB = { prepare: st, batch: async (l) => { for (const p of l) await p.run(); } };
const env = { DB, BOT_TOKEN: '123456:SINOV-KALITI-uzunroq-qilingan-kalit-0001', SAYT: 'https://thehisobchi.uz', ADMIN_EMAIL: 'egasi@example.com' };
const tgx = []; globalThis.fetch = async (u, o) => { if (String(u).includes('sendMessage')) tgx.push(JSON.parse(o.body)); return new Response('{"ok":true}'); };
const ORG = 'https://kabinet.thehisobchi.workers.dev';
const so = (yol, tana, h = {}, m = 'POST') => worker.fetch(new Request(ORG + yol, { method: m, headers: { 'content-type': 'application/json', ...h }, body: m === 'POST' ? JSON.stringify(tana) : undefined }), env).then(async (r) => { const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t; } return { s: r.status, j }; });
const ok = [];
ok.push(['telefon tozalash', telTozala('90 123 45 67') === '+998901234567' && telTozala('+998 (90) 123-45-67') === '+998901234567' && telTozala('') === '' && telTozala('12345') === null]);
let AIJ = null, aiSorov = null;
env.AI = { run: async (model, o) => { aiSorov = o; if (AIJ === 'xato') throw new Error('ai'); return { response: typeof AIJ === 'string' ? AIJ : AIJ }; } };
sql.prepare("INSERT INTO hamkor (tg_id, tg_user, holat, xizmatlar) VALUES ('77','aziza','qoralama','[]')").run();
let belgi;
{ const b = await so('/tg/boshla', { maqsad: 'kir' }); const kod = b.j.kod; sql.prepare("UPDATE tgkir SET holat='tasdiq', tg_id='77', tg_user='aziza' WHERE kod=?").run(kod); belgi = (await so('/tg/holat', { kod })).j.belgi; }
const A = { authorization: 'Bearer ' + belgi };
const anketa = (q = {}) => ({ nom: 'Aziza Karimova', shahar: 'Toshkent', tur: 'YaTT', tavsif: "Kichik biznes uchun to'liq buxgalteriya hisobi", xizmatlar: ['buxgalteriya', 'soliq-hisobotlari'], izohlar: { 'soliq-hisobotlari': 'Ежеквартальная налоговая отчётность' }, ...q });
// 1) yashil + tarjima
AIJ = '```json\n{"verdict":"green","reason":"","t":{"tavsif":"Полный бухгалтерский учёт для малого бизнеса","i_soliq-hisobotlari":"Har chorakda soliq hisoboti"}}\n```';
let s = await so('/men', anketa(), A);
ok.push(['yashil: darhol tasdiq', s.j.men.holat === 'tasdiq' && s.j.men.sabab === '']);
let r = (await so('/royxat?y=buxgalteriya', null, {}, 'GET')).j.royxat[0];
ok.push(['umumiy tavsif uz (yangi alifbo) va ru', r.tavsif === "Kiçik biznes uçun töliq buxgalteriya hisobi" && r.tavsif_ru === 'Полный бухгалтерский учёт для малого бизнеса']);
r = (await so('/royxat?y=soliq-hisobotlari', null, {}, 'GET')).j.royxat[0];
ok.push(['ruscha izoh uzbekchaga', r.izoh === 'Har çorakda soliq hisoboti' && r.izoh_ru === 'Ежеквартальная налоговая отчётность' && r.tavsif === r.izoh]);
ok.push(['AI ga matnlar yuborildi', JSON.stringify(aiSorov.messages[1].content).includes('i_soliq-hisobotlari')]);
// 2) AI yashil, lekin matnda telefon -> sariq
s = await so('/men', anketa({ tavsif: 'Qo‘ng‘iroq qiling: +998 90 123 45 67' }), A);
ok.push(['telefon raqami -> sariq', s.j.men.holat === 'kutmoqda' && /telefon/.test(s.j.men.sabab)]);
ok.push(['kutmoqda ro‘yxatda yo‘q', !(await so('/royxat?y=buxgalteriya', null, {}, 'GET')).j.royxat.length]);
// 3) AI qizil
AIJ = { verdict: 'red', reason: 'Firibgarlik belgisi', t: {} };
s = await so('/men', anketa(), A);
ok.push(['AI qizil -> rad', s.j.men.holat === 'rad' && s.j.men.sabab === 'Firibgarlik belgisi']);
// 4) taqiqlangan so'z AI yashil bo'lsa ham qizil
AIJ = { verdict: 'green', t: {} };
s = await so('/men', anketa({ tavsif: 'Kazino uchun hisob' }), A);
ok.push(['taqiqlangan so‘z -> qizil', s.j.men.holat === 'rad']);
// 5) AI ishlamasa -> sariq, matn ikkala tilda asl holida
AIJ = 'xato';
s = await so('/men', anketa(), A);
ok.push(['AI xato -> sariq', s.j.men.holat === 'kutmoqda' && /işlamadi/.test(s.j.men.sabab) && s.j.men.tarjima.tavsif.ru === "Kichik biznes uchun to'liq buxgalteriya hisobi"]);
// 6) bir xil nom -> sariq
AIJ = { verdict: 'green', t: {} };
sql.prepare("INSERT INTO hamkor (tg_id, nom, holat, xizmatlar) VALUES ('88','aziza karimova','tasdiq','[]')").run();
s = await so('/men', anketa(), A);
ok.push(['takror nom -> sariq', s.j.men.holat === 'kutmoqda' && /nomli/.test(s.j.men.sabab)]);
// 7) haqiqiy Workers AI javob shakli: t qiymatlari {text}, va ruschani ruschaga 'tarjima' qilsa tashlanadi
sql.prepare("DELETE FROM hamkor WHERE tg_id = '88'").run();
AIJ = { verdict: 'green', reason: '', t: { tavsif: { text: 'Полный учёт' }, 'i_soliq-hisobotlari': { text: 'Квартальная отчётность' } } };
s = await so('/men', anketa(), A);
ok.push(['{text} shakli va noto‘g‘ri til tashlanadi', s.j.men.holat === 'tasdiq' && s.j.men.tarjima.tavsif.ru === 'Полный учёт' && s.j.men.tarjima.izohlar['soliq-hisobotlari'].uz === 'Ежеквартальная налоговая отчётность' && aiSorov.messages[1].content.includes('"to":"uz"')]);
// 8) egasiga Telegram xabari (ADMIN_CHAT yo'q — egasining tg_id siga)
sql.prepare("INSERT INTO hamkor (tg_id, nom, holat, xizmatlar, egasi) VALUES ('5005','THE HISOBCHI','tasdiq','[]',1)").run();
tgx.length = 0; AIJ = { verdict: 'yellow', reason: 'Shubhali', t: {} };
await so('/men', anketa(), A);
ok.push(['egasiga xabar ketdi', tgx.length === 1 && String(tgx[0].chat_id) === '5005' && /🟡/.test(tgx[0].text) && /Şubhali/.test(tgx[0].text)]);
// 9) shikoyatlar
AIJ = { verdict: 'green', t: {} }; await so('/men', anketa({ nom: 'Shikoyat Sinov' }), A);
const hid = sql.prepare("SELECT id FROM hamkor WHERE tg_id = '77'").get().id;
const egaId2 = sql.prepare("SELECT id FROM hamkor WHERE tg_id = '5005'").get().id;
const sh = (ip, q = {}) => so('/shikoyat', { id: hid, tur: 'firib', izoh: 'Pul oldi, ish qilmadi', ...q }, { 'cf-connecting-ip': ip });
tgx.length = 0;
await sh('1.1.1.1'); await sh('1.1.1.1');
ok.push(['bir odam ikki marta hisoblanmaydi', sql.prepare('SELECT COUNT(*) n FROM shikoyat').get().n === 1 && tgx.length === 1 && /Firibgarlik/.test(tgx[0].text)]);
await sh('2.2.2.2');
ok.push(['2 ta shikoyatda karta turadi', sql.prepare('SELECT holat FROM hamkor WHERE id = ?').get(hid).holat === 'tasdiq']);
await sh('3.3.3.3');
const hh = sql.prepare('SELECT holat, toxtat_izoh FROM hamkor WHERE id = ?').get(hid);
ok.push(['3 ta shikoyatda vaqtincha to‘xtatiladi', hh.holat === 'toxtatilgan' && /3 ta şikoyat/.test(hh.toxtat_izoh) && /yashirildi/.test(tgx.at(-1).text)]);
ok.push(['egasiga shikoyat qilib bo‘lmaydi', (await so('/shikoyat', { id: egaId2, tur: 'firib' }, { 'cf-connecting-ip': '9.9.9.9' })).j.ok && !sql.prepare('SELECT id FROM shikoyat WHERE hamkor_id = ?').get(egaId2)]);
ok.push(['IP o‘zi saqlanmaydi', !JSON.stringify(sql.prepare('SELECT * FROM shikoyat').all()).includes('1.1.1.1')]);
// 10) kunlik hisobot
tgx.length = 0; const yubordi = await kunlikHisobot(env);
ok.push(['kunlik hisobot', yubordi && tgx.length === 1 && /Şikoyatlar: 3|Shikoyatlar: 3/.test(tgx[0].text) && /Hozir kutayotganlar/.test(tgx[0].text)]);
for (const [n, v] of ok) console.log(v ? 'OK  ' : 'XATO', n);
process.exit(ok.every((q) => q[1]) ? 0 : 1);

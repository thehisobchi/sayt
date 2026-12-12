// Hamkorlar boti sinovi: ulaş, mijoz → hamkor, hamkor → mijoz, bloklaş, töxtatilgan hamkor, Telegram 403
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker, { sessYasa } from './worker.js';
import { hbSir } from './hamkorbot.js';
const sql = new DatabaseSync(':memory:'); sql.exec(readFileSync('./sxema.sql', 'utf8'));
sql.exec("CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)");
const st = (q) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => sql.prepare(q).get(...a) ?? null, all: async () => ({ results: sql.prepare(q).all(...a) }), run: async () => sql.prepare(q).run(...a) }; return o; };
const DB = { prepare: st, batch: async (l) => { for (const p of l) await p.run(); } };
const env = { DB, BOT_TOKEN: '123456:SINOV-KALITI-uzunroq-qilingan-kalit-0001', HAMKOR_BOT_TOKEN: '654321:HAMKOR-SINOV-KALITI-uzunroq-kalit-0002', SAYT: 'https://thehisobchi.uz' };
let mid = 100, xato403 = new Set(); const tg = [];
globalThis.fetch = async (u, o) => {
  const usul = String(u).split('/').pop(), b = o && o.body ? JSON.parse(o.body) : {};
  if (String(u).includes('api.telegram.org')) { tg.push({ usul, ...b }); if (xato403.has(String(b.chat_id))) return new Response(JSON.stringify({ ok: false, error_code: 403 })); return new Response(JSON.stringify({ ok: true, result: { message_id: ++mid } })); }
  return new Response('{}');
};
const so = async (yol, b, h = {}, m) => { const r = await worker.fetch(new Request('https://api.thehisobchi.uz' + yol, { method: m || (b ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', 'cf-connecting-ip': '1.1.1.1', ...h }, body: b ? JSON.stringify(b) : undefined }), env, { waitUntil() {} }); let j = {}; try { j = await r.json(); } catch (e) {} return { s: r.status, j }; };
const sir = await hbSir(env);
const wh = (upd, s = sir) => so('/hamkorbot/webhook', upd, { 'x-telegram-bot-api-secret-token': s });
let uid = 1; const xab = (chat, text, o = {}) => wh({ update_id: uid++, message: { message_id: ++mid, chat: { id: chat, type: 'private' }, from: { id: chat, is_bot: false, language_code: o.til || 'uz', first_name: 'Ali', username: 'ali_mijoz' }, text, ...o.q } });
const oxirgi = (chat) => [...tg].reverse().find((x) => String(x.chat_id) === String(chat));

sql.exec("INSERT INTO hamkor (id, tg_id, nom, holat, telefon, xizmatlar) VALUES (2,'600','LaSavdo','tasdiq',NULL,'[\"buxgalteriya\"]')");
await so('/royxat?y=buxgalteriya');   // ustunlar
const ok = []; const tek = (n, v) => ok.push([n, !!v]);

tek('soxta webhook rad etiladi', (await wh({ update_id: 1 }, 'notogri')).s === 403);
const A = { authorization: 'Bearer ' + await sessYasa(env, 2) };
tek('ro‘yxatda bot ulanmagan — tugma yo‘q', (await so('/royxat?y=buxgalteriya')).j.royxat[0].tg === '');
const u = await so('/hb/ulash', {}, A); const kod = (/start=(u[0-9a-f]{24})$/.exec(u.j.havola || '') || [])[1];
tek('kabinetda ulaş havolasi', !!kod && u.j.havola.startsWith('https://t.me/TheHisobchiHamkorBot?start=u'));
tek('ulaşsiz /hb/ulash ruxsat yo‘q', (await so('/hb/ulash', {})).s === 401);
await xab(500, '/start ' + kod);
tek('hamkor botni uladi', sql.prepare('SELECT hb_chat FROM hamkor WHERE id = 2').get().hb_chat === '500' && /Bot ulandi/.test(oxirgi(500).text));
await xab(501, '/start ' + kod);
tek('kod ikkinçi marta işlamaydi', /eskirgan/.test(oxirgi(501).text) && sql.prepare('SELECT hb_chat FROM hamkor WHERE id = 2').get().hb_chat === '500');
tek('kabinet: hb belgisi', (await so('/men', null, A)).j.men.hb === true);
const rl = (await so('/royxat?y=buxgalteriya')).j.royxat[0];
tek('karta tugmasi bot orqali', rl.tg === 'https://t.me/TheHisobchiHamkorBot?start=h2');

// mijoz
await xab(900, '/start h2');
tek('mijozga salom, hamkor nomi bilan', /LaSavdo/.test(oxirgi(900).text) && /körinmaydi/.test(oxirgi(900).text));
await xab(900, 'Salom, hisobot topşirish kerak');
const h1 = tg.filter((x) => String(x.chat_id) === '500').at(-1);
tek('xabar hamkorga yetdi, mijoz raqami/ismi yo‘q', /Mijoz №1/.test(h1.text) && /hisobot topşirish/.test(h1.text) && !/Ali|ali_mijoz|900/.test(h1.text) && h1.reply_markup.inline_keyboard[0][0].callback_data === 'hb:blok:1');
tek('mijozga «yetkazildi»', /yetkazildi/.test(oxirgi(900).text));
await xab(900, 'Yana bir savol');
tek('ikkinçi xabarda «yetkazildi» takrorlanmaydi', /Yana bir savol/.test(oxirgi(500).text) && /yetkazildi/.test(oxirgi(900).text) && tg.filter((x) => String(x.chat_id) === '900' && /yetkazildi/.test(x.text || '')).length === 1);

// hamkor javobi: reply bilan
const hm = sql.prepare("SELECT msg FROM hb_map WHERE chat = '500' ORDER BY msg LIMIT 1").get().msg;
await xab(500, 'Assalomu alaykum, yordam beraman', { q: { reply_to_message: { message_id: hm } } });
tek('hamkor javobi mijozga yetdi', /💼 LaSavdo:/.test(oxirgi(900).text) && /yordam beraman/.test(oxirgi(900).text));
await xab(500, 'Narxi 500 ming');
tek('bitta faol suhbat — reply’siz ham yetadi', /Narxi 500 ming/.test(oxirgi(900).text));

// ikkinçi mijoz (rus tilida)
await xab(901, '/start h2', { til: 'ru' });
tek('ruscha salom', /Вы связались/.test(oxirgi(901).text));
await xab(901, 'Здравствуйте', { til: 'ru' });
await xab(500, 'Kimga yozyapman?');
tek('ikki faol suhbat — reply so‘raladi', /Ответить/.test(oxirgi(500).text) && !/Kimga/.test(oxirgi(900).text || '') && !/Kimga/.test(oxirgi(901).text || ''));

// rasm (matnsiz) — sarlavha + nusxa
await wh({ update_id: uid++, message: { message_id: ++mid, chat: { id: 901, type: 'private' }, from: { id: 901, is_bot: false, language_code: 'ru' }, photo: [{ file_id: 'x' }] } });
const cp = tg.filter((x) => x.usul === 'copyMessage').at(-1);
tek('rasm nusxa qilib yetkazildi', cp && String(cp.chat_id) === '500' && String(cp.from_chat_id) === '901');

// bloklaş
const cb = await wh({ update_id: uid++, callback_query: { id: 'c1', from: { id: 500 }, data: 'hb:blok:2', message: { message_id: 5, chat: { id: 500 } } } });
tek('hamkor mijozni blokladi', sql.prepare('SELECT blok FROM hb_suhbat WHERE id = 2').get().blok === 1);
await wh({ update_id: uid++, callback_query: { id: 'c2', from: { id: 999 }, data: 'hb:blok:1', message: { message_id: 6, chat: { id: 999 } } } });
tek('begona odam bloklay olmaydi', sql.prepare('SELECT blok FROM hb_suhbat WHERE id = 1').get().blok === 0);
const n500 = tg.filter((x) => String(x.chat_id) === '500').length;
await xab(901, 'Ещё вопрос', { til: 'ru' });
tek('bloklangan mijoz xabari yetmaydi', /завершил/.test(oxirgi(901).text) && tg.filter((x) => String(x.chat_id) === '500').length === n500);

// raqamlaş: har bir hamkorda alohida, 1 dan
sql.exec("INSERT INTO hamkor (id, tg_id, nom, holat, xizmatlar, hb_chat, yangilash) VALUES (3,'601','Bojxona','tasdiq','[\"buxgalteriya\"]','502', strftime('%s','now'))");
await xab(902, '/start h3'); await xab(902, 'Bojxona savoli');
tek('boşqa hamkorda raqam 1 dan boşlanadi', /Mijoz №1\b/.test(oxirgi(502).text));
tek('birinçi hamkorda ikkinçi mijoz №2', sql.prepare("SELECT raqam FROM hb_suhbat WHERE hamkor_id = 2 AND mijoz_chat = '901'").get().raqam === 2);
// töxtatilgan hamkor
sql.exec("UPDATE hamkor SET holat = 'toxtatilgan' WHERE id = 2");
await xab(900, 'Javob kutyapman');
tek('töxtatilgan hamkorga xabar ketmaydi', /qabul qilmayapti/.test(oxirgi(900).text));
await xab(500, 'Salom');
tek('töxtatilgan hamkor yoza olmaydi', /töxtatilgan/.test(oxirgi(500).text));
sql.exec("UPDATE hamkor SET holat = 'tasdiq' WHERE id = 2");

// hamkor botni to'xtatgan (403)
xato403.add('500');
await xab(900, 'Bormisiz?');
tek('403: bot uzildi, mijozga xabar, karta bot tugmasini yo‘qotdi', sql.prepare('SELECT hb_chat FROM hamkor WHERE id = 2').get().hb_chat === null && /qabul qilmayapti/.test(oxirgi(900).text) && (await so('/royxat?y=buxgalteriya')).j.royxat[0].tg === '');

// begona
await xab(777, '/start');
tek('oddiy /start — saytga yo‘naltiradi', /saytdan tanlang/.test(oxirgi(777).text));
await xab(778, '/start h99');
tek('yo‘q hamkor', /qabul qilmayapti/.test(oxirgi(778).text));

for (const [n, v] of ok) console.log(v ? 'OK  ' : 'XATO', n);
console.log(ok.every((x) => x[1]) ? `HAMMASI O'TDI (${ok.length})` : 'XATO BOR');
process.exit(ok.every((x) => x[1]) ? 0 : 1);

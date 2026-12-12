// Anketa: tavsif va telefon; ro'yxatda raqam berilmasligi; /tel orqali olinishi
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker, { telTozala } from './worker.js';
const sql = new DatabaseSync(':memory:'); sql.exec(readFileSync('./sxema.sql', 'utf8'));
const st = (q) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => sql.prepare(q).get(...a) ?? null, all: async () => ({ results: sql.prepare(q).all(...a) }), run: async () => sql.prepare(q).run(...a) }; return o; };
const DB = { prepare: st, batch: async (l) => { for (const p of l) await p.run(); } };
const env = { DB, BOT_TOKEN: '123456:SINOV-KALITI-uzunroq-qilingan-kalit-0001', SAYT: 'https://thehisobchi.uz', ADMIN_EMAIL: 'egasi@example.com' };
globalThis.fetch = async () => new Response('{"ok":true}');
const ORG = 'https://kabinet.thehisobchi.workers.dev';
const so = (yol, tana, h = {}, m = 'POST') => worker.fetch(new Request(ORG + yol, { method: m, headers: { 'content-type': 'application/json', ...h }, body: m === 'POST' ? JSON.stringify(tana) : undefined }), env).then(async (r) => { const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t; } return { s: r.status, j }; });
const ok = [];
ok.push(['telefon tozalash', telTozala('90 123 45 67') === '+998901234567' && telTozala('+998 (90) 123-45-67') === '+998901234567' && telTozala('') === '' && telTozala('12345') === null]);
// foydalanuvchi: Telegram orqali
sql.prepare("INSERT INTO hamkor (tg_id, tg_user, holat, xizmatlar) VALUES ('77','aziza','qoralama','[]')").run();
// sessiya: /tg oqimi o'rniga to'g'ridan-to'g'ri — worker eksport qilmasa, tg/holat orqali
let belgi;
{ const b = await so('/tg/boshla', { maqsad: 'kir' }); const kod = b.j.kod; sql.prepare("UPDATE tgkir SET holat='tasdiq', tg_id='77', tg_user='aziza' WHERE kod=?").run(kod); belgi = (await so('/tg/holat', { kod })).j.belgi; }
const A = { authorization: 'Bearer ' + belgi };
const s = await so('/men', { nom: 'Aziza Karimova', shahar: 'Toshkent', tur: 'YaTT', tavsif: 'YaTT uchun buxgalteriya <b>', xizmatlar: ['buxgalteriya'], telefon: '90 123 45 67' }, A);
ok.push(['saqlandi, qo\'lda telefon olinmaydi', s.s === 200 && s.j.men.telefon === '' && s.j.men.tavsif === 'YaTT uchun buxgalteriya b' && s.j.men.holat === 'kutmoqda']);
// webhook sirini olish
const calls = []; globalThis.fetch = async (u, o) => { calls.push({ u: String(u), b: o && o.body ? JSON.parse(o.body) : null }); return new Response('{"ok":true}'); };
sql.prepare("DELETE FROM sozlama").run();
const tb = await so('/tg/boshla', { maqsad: 'tel' }, A);
ok.push(['telefon havolasi t_', /start=t_/.test(tb.j.havola)]);
const sir = calls.find((c) => c.u.endsWith('/setWebhook')).b.secret_token, H = { 'x-telegram-bot-api-secret-token': sir };
await so('/tg/webhook', { message: { chat: { id: 9, type: 'private' }, from: { id: 99 }, text: '/start t_' + tb.j.kod } }, H);
ok.push(['begona Telegram rad', /faqat kabinetingizga/.test(calls.at(-1).b.text)]);
await so('/tg/webhook', { message: { chat: { id: 7, type: 'private' }, from: { id: 77 }, text: '/start t_' + tb.j.kod } }, H);
ok.push(['«Raqamni ulashish» tugmasi', calls.at(-1).b.reply_markup.keyboard[0][0].request_contact === true]);
await so('/tg/webhook', { message: { chat: { id: 7, type: 'private' }, from: { id: 77 }, contact: { phone_number: '+998911112233', user_id: 55 } } }, H);
ok.push(['boshqaning raqami rad', /o‘zingizning/.test(calls.at(-1).b.text)]);
await so('/tg/webhook', { message: { chat: { id: 7, type: 'private' }, from: { id: 77 }, contact: { phone_number: '998901234567', user_id: 77 } } }, H);
const hl = await so('/tg/holat', { kod: tb.j.kod }, A);
ok.push(['raqam saqlandi', hl.s === 200 && hl.j.men.telefon === '+998901234567']);
sql.prepare("UPDATE hamkor SET holat='tasdiq' WHERE tg_id='77'").run();
const r = await so('/royxat?y=buxgalteriya', null, {}, 'GET');
const x = r.j.royxat[0];
ok.push(['ro\'yxatda tavsif, raqam yo\'q', x && x.tavsif && x.tel === true && !('telefon' in x) && !JSON.stringify(r.j).includes('901234567')]);
const t = await so('/tel?id=' + x.id, null, {}, 'GET');
ok.push(['/tel raqam beradi', t.s === 200 && t.j.telefon === '+998901234567']);
ok.push(['/tel tasdiqlanmaganga yo\'q', (await so('/tel?id=999', null, {}, 'GET')).s === 404]);
const del = await so('/men/tel-ochir', {}, A);
ok.push(['raqamni o\'chirish', del.j.men.telefon === '' && (await so('/tel?id=' + x.id, null, {}, 'GET')).s === 404]);
// har xizmat uchun alohida izoh
{ const s2 = await so('/men', { nom: 'Aziza Karimova', shahar: 'Toshkent', tur: 'YaTT', tavsif: 'Umumiy izoh', xizmatlar: ['buxgalteriya', 'bojxona-tif'], izohlar: { 'buxgalteriya': 'Buxgalteriya izohi', 'bojxona-tif': '', 'tenderlar': 'tanlanmagan' } }, A);
  ok.push(['izohlar saqlanadi (faqat tanlanganlar, bo\'shi tashlanadi)', JSON.stringify(s2.j.men.izohlar) === '{"buxgalteriya":"Buxgalteriya izohi"}']);
  sql.prepare("UPDATE hamkor SET holat='tasdiq' WHERE tg_id='77'").run();
  const rb = (await so('/royxat?y=buxgalteriya', null, {}, 'GET')).j.royxat[0], rj = (await so('/royxat?y=bojxona-tif', null, {}, 'GET')).j.royxat[0];
  ok.push(['ro\'yxatda xizmat izohi, yo\'q bo\'lsa umumiy', rb.tavsif === 'Buxgalteriya izohi' && rj.tavsif === 'Umumiy izoh']); }
// sayt egasi: mutaxassisni butunlay o'chirish
ok.push(['oddiy foydalanuvchi o\'chira olmaydi', (await so('/admin/ochir', { id: x.id }, A)).s === 403]);
sql.prepare("INSERT INTO hamkor (tg_id, tg_user, holat, xizmatlar, egasi) VALUES ('88','ega','tasdiq','[]',1)").run();
let eb; { const b = await so('/tg/boshla', { maqsad: 'kir' }); sql.prepare("UPDATE tgkir SET holat='tasdiq', tg_id='88', tg_user='ega' WHERE kod=?").run(b.j.kod); eb = (await so('/tg/holat', { kod: b.j.kod })).j.belgi; }
const EA = { authorization: 'Bearer ' + eb }, egaId = sql.prepare("SELECT id FROM hamkor WHERE tg_id='88'").get().id;
ok.push(['egasi o\'zini o\'chira olmaydi', (await so('/admin/ochir', { id: egaId }, EA)).s === 400]);
// sayt egasi: vaqtincha to'xtatish va qayta tiklash
{ const kor = async () => (await so('/royxat?y=buxgalteriya', null, {}, 'GET')).j.royxat.length;
  const oldin = await kor();
  ok.push(['oddiy foydalanuvchi to\'xtata olmaydi', (await so('/admin/holat', { id: x.id, amal: 'toxtat' }, A)).s === 403]);
  const t1 = await so('/admin/holat', { id: x.id, amal: 'toxtat', izoh: 'Shubhali harakat' }, EA);
  const h1 = sql.prepare('SELECT holat, toxtat_izoh, balans FROM hamkor WHERE id = ?').get(x.id);
  ok.push(['to\'xtatildi: saytdan yashirindi, izoh saqlandi', t1.j.ok && h1.holat === 'toxtatilgan' && h1.toxtat_izoh === 'Şubhali harakat' && (await kor()) === oldin - 1]);
  ok.push(['qayta to\'xtatib bo\'lmaydi (409)', (await so('/admin/holat', { id: x.id, amal: 'toxtat' }, EA)).s === 409]);
  ok.push(['egasi o\'zini to\'xtata olmaydi', (await so('/admin/holat', { id: egaId, amal: 'toxtat' }, EA)).s === 400]);
  const ro = (await so('/admin/arizalar', null, EA, 'GET')).j.arizalar.find((h) => h.id === x.id);
  ok.push(['boshqaruv ro\'yxatida to\'xtatilgan va izoh ko\'rinadi', ro && ro.holat === 'toxtatilgan' && ro.toxtat_izoh === 'Şubhali harakat']);
  sql.prepare("INSERT INTO shikoyat (hamkor_id, ipx, tur, izoh) VALUES (?, 'a', 'boshqa', '')").run(x.id);
  const t2 = await so('/admin/holat', { id: x.id, amal: 'tikla' }, EA);
  const h2 = sql.prepare('SELECT holat, toxtat_izoh FROM hamkor WHERE id = ?').get(x.id);
  ok.push(['qayta tiklandi: saytda yana ko\'rinadi, izoh va shikoyatlar tozalandi', t2.j.ok && h2.holat === 'tasdiq' && !h2.toxtat_izoh && (await kor()) === oldin && !sql.prepare('SELECT id FROM shikoyat WHERE hamkor_id = ?').get(x.id)]);
  ok.push(['tasdiqlangan hamkorni tiklab bo\'lmaydi (409)', (await so('/admin/holat', { id: x.id, amal: 'tikla' }, EA)).s === 409]); }
const oc = await so('/admin/ochir', { id: x.id }, EA);
ok.push(['egasi mutaxassisni o\'chiradi', oc.j.ok === true && !sql.prepare('SELECT id FROM hamkor WHERE id = ?').get(x.id) && !(await so('/royxat?y=buxgalteriya', null, {}, 'GET')).j.royxat.length]);
for (const [n, v] of ok) console.log(v ? 'OK  ' : 'XATO', n);
process.exit(ok.every((q) => q[1]) ? 0 : 1);

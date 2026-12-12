// E'lon muddati (30 kun) va uzoq kirilmagan kabinetni o'chirish (12 oy) sinovi: soxta D1 va soxta Telegram
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import worker, { sessYasa, muddatlar, ELON_MUDDAT, KAB_MUDDAT } from './worker.js';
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
sql.exec(`INSERT INTO hamkor (id, tg_id, tg_user, nom, egasi, holat, xizmatlar) VALUES (1,'500','ega','THE HISOBCHI',1,'tasdiq','${X}'), (2,'600','a','Aziz',0,'tasdiq','${X}'), (3,'700','b','Bobur',0,'tasdiq','${X}'), (4,'800','c','Eski',0,'tasdiq','${X}'), (5,NULL,NULL,'TgYoq',0,'qoralama','[]')`);
const E = await sessYasa(env, 1), A = await sessYasa(env, 2);
await api('/men', E);   // ustunlar yaratiladi, eski kabinetlar uchun muddat hozirdan boshlanadi
const hozir = Math.floor(Date.now() / 1000);
tek('migratsiyadan keyin hamma ko\'rinadi', (await api('/royxat?y=buxgalteriya')).j.royxat.length === 4);
// Bobur 28 kun oldin yangilagan, Eski 31 kun oldin; egasi ham 100 kun oldin
sql.prepare('UPDATE hamkor SET yangilash = ? WHERE id = 3').run(hozir - 28 * 86400);
sql.prepare('UPDATE hamkor SET yangilash = ? WHERE id = 4').run(hozir - 31 * 86400);
sql.prepare('UPDATE hamkor SET yangilash = ? WHERE id = 1').run(hozir - 100 * 86400);
const r1 = (await api('/royxat?y=buxgalteriya')).j.royxat.map((x) => x.nom).sort().join();
tek('31 kun yangilanmagan yashirinadi, egasi qoladi', r1 === 'Aziz,Bobur,THE HISOBCHI');
const m = await muddatlar(env);
tek('3 kun qolganga eslatma Boburga — tugma bilan', yuborilgan.some((x) => x.b && x.b.chat_id === '700' && /3 kundan keyin/.test(x.b.text) && x.b.reply_markup && x.b.reply_markup.inline_keyboard[0][0].callback_data === 'eln:3'));
tek('yangi yashirilgan e\'lon egasiga xabar (Eski) — tugma bilan', m.ogoh === 2 && yuborilgan.some((x) => x.b && x.b.chat_id === '800' && /yashirildi/.test(x.b.text) && x.b.reply_markup.inline_keyboard[0][0].callback_data === 'eln:4'));
{ const n0 = yuborilgan.length;
  await hook({ update_id: 901, callback_query: { id: 'q1', from: { id: 700 }, data: 'eln:4', message: { message_id: 5, chat: { id: 700 } } } });
  tek('boshqa odam birovning e\'lonini faollashtira olmaydi', sql.prepare('SELECT yangilash FROM hamkor WHERE id = 4').get().yangilash < hozir - 30 * 86400);
  await hook({ update_id: 902, callback_query: { id: 'q2', from: { id: 800 }, data: 'eln:4', message: { message_id: 6, chat: { id: 800 } } } });
  const h4 = sql.prepare('SELECT yangilash, ogoh FROM hamkor WHERE id = 4').get();
  tek('tugma bilan e\'lon 30 kunga faollashdi va katalogga qaytdi', h4.yangilash >= hozir && !/x/.test(h4.ogoh || '') && (await api('/royxat?y=buxgalteriya')).j.royxat.some((r) => r.nom === 'Eski'));
  tek('faollashtirilgach xabar yangilandi', yuborilgan.slice(n0).some((x) => /editMessageText/.test(x.u) && /faollashtirildi/.test(x.b.text)));
  sql.prepare("UPDATE hamkor SET yangilash = ?, ogoh = 'x' WHERE id = 4").run(hozir - 31 * 86400); }
const oldin = yuborilgan.length; await muddatlar(env);
tek('eslatma qayta yuborilmaydi', yuborilgan.length === oldin);
// Eski kabinetga kirib «Yangilash»ni bosadi
const ES = await sessYasa(env, 4); const y = await api('/yangila', ES, {});
tek('Yangilash yana 30 kun beradi', y.s === 200 && Math.abs(y.j.men.muddat - (Date.now() + ELON_MUDDAT * 1000)) < 5000);
tek('yangilangach katalogda qaytadi', (await api('/royxat?y=buxgalteriya')).j.royxat.some((x) => x.nom === 'Eski'));
// Kabinet: Aziz 340 kun kirmagan (25 kun qoldi), TgYoq 366 kun, egasi 400 kun
sql.prepare('UPDATE hamkor SET kirgan = ? WHERE id = 2').run(hozir - 340 * 86400);
sql.prepare('UPDATE hamkor SET kirgan = ? WHERE id = 5').run(hozir - 366 * 86400);
sql.prepare('UPDATE hamkor SET kirgan = ? WHERE id = 1').run(hozir - 400 * 86400);
const k = await muddatlar(env);
tek('30 kunlik ogohlantirish yuborildi', k.kabOgoh === 1 && yuborilgan.some((x) => x.b && x.b.chat_id === '600' && /25 kundan keyin/.test(x.b.text)));
tek('12 oy kirilmagan kabinet o\'chirildi', k.ochdi === 1 && !sql.prepare('SELECT id FROM hamkor WHERE id = 5').get());
tek('egasi o\'chirilmaydi', !!sql.prepare('SELECT id FROM hamkor WHERE id = 1').get());
sql.prepare('UPDATE hamkor SET kirgan = ? WHERE id = 2').run(hozir - 360 * 86400);
const k7 = await muddatlar(env);
tek('7 kunlik ogohlantirish', k7.kabOgoh === 1 && yuborilgan.some((x) => x.b && x.b.chat_id === '600' && /5 kundan keyin/.test(x.b.text)));
// Aziz kabinetga kiradi — hisob qaytadan boshlanadi
await api('/men', A);
const az = sql.prepare('SELECT kirgan, ogoh FROM hamkor WHERE id = 2').get();
tek('kirganda muddat yangilanadi va ogohlantirish belgilari tozalanadi', az.kirgan >= hozir && !/k7|k30/.test(az.ogoh || ''));
const k2 = await muddatlar(env, hozir + 360 * 86400);
tek('kirgan hamkor 360 kundan keyin ham o\'chmaydi', !!sql.prepare('SELECT id FROM hamkor WHERE id = 2').get());
for (const [n, v] of ok) console.log(v ? 'OK  ' : 'XATO', n);
console.log(ok.every((x) => x[1]) ? `HAMMASI O'TDI (${ok.length})` : 'XATO BOR');
process.exit(ok.every((x) => x[1]) ? 0 : 1);

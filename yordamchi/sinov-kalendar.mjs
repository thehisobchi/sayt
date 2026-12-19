// Soliq kalendari sinovi: qoidalar, ish kuniga surish, sayt API, aloqa boti oqimi va kunlik eslatma
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import worker, { sessYasa } from './worker.js';
import { oyMuddatlari, ishKuni, kalEslat, oyRoyxat, bugunTosh } from './kalendar.js';
const sql = new DatabaseSync(':memory:'); sql.exec(readFileSync('./sxema.sql', 'utf8'));
const st = (q) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => sql.prepare(q).get(...a) ?? null, all: async () => ({ results: sql.prepare(q).all(...a) }), run: async () => { const r = sql.prepare(q).run(...a); return { meta: { changes: Number(r.changes) } }; } }; return o; };
const DB = { prepare: st, batch: async (l) => { for (const p of l) await p.run(); } };
const BOT = '123456:SINOV-KALITI-uzunroq-qilingan-kalit-0001', ALOQA = '654321:ALOQA-KALITI-uzunroq-qilingan-kalit-0002';
const env = { DB, BOT_TOKEN: BOT, ALOQA_TOKEN: ALOQA, SAYT: 'https://thehisobchi.uz', ADMIN_EMAIL: 'thehisobchi@gmail.com', ADMIN_CHAT: '500' };
const chaq = [];
globalThis.fetch = async (u, o) => { let b = null; try { b = o && typeof o.body === 'string' ? JSON.parse(o.body) : null; } catch (e) {} chaq.push({ u: String(u), b }); return new Response(JSON.stringify({ ok: true, result: { message_id: 1 } })); };
const ORG = 'https://kabinet.thehisobchi.workers.dev';
const sir = createHmac('sha256', ALOQA).update('th-aloqa-v1').digest('hex').slice(0, 48);
const hook = (u) => worker.fetch(new Request(ORG + '/aloqa/webhook', { method: 'POST', headers: { 'content-type': 'application/json', 'x-telegram-bot-api-secret-token': sir }, body: JSON.stringify(u) }), env);
const api = async (yol, belgi, tana) => { const h = { 'content-type': 'application/json' }; if (belgi) h.authorization = 'Bearer ' + belgi; const r = await worker.fetch(new Request(ORG + yol, { method: tana ? 'POST' : 'GET', headers: h, body: tana ? JSON.stringify(tana) : undefined }), env); return { s: r.status, j: await r.json().catch(() => null) }; };
const ok = []; const tek = (n, v) => ok.push([n, !!v]);
sql.exec(`INSERT INTO hamkor (id, tg_id, nom, egasi, holat, xizmatlar) VALUES (1, '500', 'THE HISOBCHI', 1, 'tasdiq', '["buxgalteriya"]'), (2, '601', 'Buxgalter A', 0, 'tasdiq', '["buxgalteriya"]')`);
const E = await sessYasa(env, 1), A = await sessYasa(env, 2);

// 1) Qoidalar
const q = (y, m, p) => oyMuddatlari(y, m, p).map((x) => x.kalit.split(':')[0]);
tek('QQS: har oy 20-da QQS', q(2027, 1, { rejim: 'qqs' }).includes('qqs'));
tek('QQS: aylanma soliq yo\'q', !q(2027, 1, { rejim: 'qqs' }).includes('aylanma'));
tek('Aylanma: har oy aylanma, QQS yo\'q', q(2027, 5, { rejim: 'aylanma' }).includes('aylanma') && !q(2027, 5, { rejim: 'aylanma' }).includes('qqs'));
tek('Xodim yo\'q — JShDS yo\'q', !q(2027, 5, { rejim: 'aylanma', xodim: 0 }).includes('jshds'));
tek('Xodim bor — JShDS 15-da', oyMuddatlari(2027, 5, { rejim: 'aylanma', xodim: 1 }).find((x) => x.kalit.startsWith('jshds')).asl === '2027-05-15');
tek('Foyda solig\'i choraklik: aprel, iyul, oktabr', q(2027, 4, { rejim: 'qqs' }).includes('foyda') && q(2027, 7, { rejim: 'qqs' }).includes('foyda') && q(2027, 10, { rejim: 'qqs' }).includes('foyda') && !q(2027, 5, { rejim: 'qqs' }).includes('foyda'));
tek('Mart: yillik foyda, mol-mulk, moliyaviy hisobot', ['foyda-yil', 'mulk-yil', 'moliya-yil'].every((k) => q(2027, 3, { rejim: 'qqs', mulk: 1 }).includes(k)));
tek('Mulk QQS: har oy 10-da 1/12', oyMuddatlari(2027, 2, { rejim: 'qqs', mulk: 1 }).find((x) => x.kalit.startsWith('mulk-oy')).asl === '2027-02-10');
tek('Mulk aylanma: faqat chorak oxiri oylari', q(2027, 3, { rejim: 'aylanma', mulk: 1 }).includes('mulk-chorak') && !q(2027, 2, { rejim: 'aylanma', mulk: 1 }).includes('mulk-chorak'));
tek('Fevral: yillik JShDS eslatmasi matnda', oyMuddatlari(2027, 2, { rejim: 'aylanma', xodim: 1 }).find((x) => x.kalit.startsWith('jshds')).uz.includes('yillik'));
tek('Davr: yanvar muddati — o\'tgan yil dekabri uchun', oyMuddatlari(2027, 1, { rejim: 'qqs' }).find((x) => x.kalit.startsWith('qqs')).uz.includes('2026-yil dekabr'));

// 2) Ish kuniga surish
const bs = new Set(['2027-03-08', '2027-03-22']);
tek('Shanba → dushanba', ishKuni('2027-02-20', bs) === '2027-02-22');
tek('Yakshanba → dushanba', ishKuni('2027-03-21', bs) === '2027-03-23');
tek('Bayram → keyingi ish kuni', ishKuni('2027-03-08', bs) === '2027-03-09');
tek('Oddiy ish kuni o\'zgarmaydi', ishKuni('2027-01-20', bs) === '2027-01-20');
const r12 = await oyRoyxat(DB, 2026, 12, { rejim: 'qqs', xodim: 1, mulk: 1 });
tek('2026-dekabr: QQS 20 (yakshanba) → 21-dekabr (buxgalter.uz bilan bir xil)', r12.find((x) => x.kalit.startsWith('qqs')).sana === '2026-12-21');
tek('2026-dekabr: mol-mulk 10-dekabr (payshanba) surilmaydi', r12.find((x) => x.kalit.startsWith('mulk-oy')).sana === '2026-12-10');
const r2 = await oyRoyxat(DB, 2026, 2, { rejim: 'aylanma', xodim: 1 });
tek('2026-fevral: 15 (yakshanba) → 16-fevral (buxgalter.uz bilan bir xil)', r2.every((x) => x.sana === '2026-02-16'));
const r3 = await oyRoyxat(DB, 2026, 3, { rejim: 'qqs', xodim: 1, mulk: 1 });
tek('2026-mart: 1-mart (yakshanba) → 2-mart', r3.find((x) => x.kalit.startsWith('foyda-yil')).sana === '2026-03-02');
tek('2026-mart: QQS 20 (hayit) → 24-mart (buxgalter.uz bilan bir xil)', r3.find((x) => x.kalit.startsWith('qqs')).sana === '2026-03-24');
tek('Tartib: sana bo\'yicha', r3.every((x, i) => !i || r3[i - 1].sana <= x.sana));
const r27 = (await oyRoyxat(DB, 2027, 3, { rejim: 'qqs', mulk: 1 })).find((x) => x.kalit.startsWith('mulk-oy'));
tek('2027-mart: 10-mart taxminiy hayit → 11-mart, «taxminiy» belgisi bilan', r27.sana === '2027-03-11' && r27.taxminiy);

// 3) Sayt API
const a1 = await api('/kalendar?oy=2026-12&rejim=qqs&xodim=1&mulk=0');
tek('API: 200 va muddatlar', a1.s === 200 && a1.j.muddatlar.length === 2 && a1.j.oy === '2026-12');
tek('API: kalit tashqariga chiqmaydi', a1.j.muddatlar.every((x) => !('kalit' in x)));
tek('API: rejimsiz 400', (await api('/kalendar?oy=2026-12')).s === 400);
tek('API: noto\'g\'ri oy 400', (await api('/kalendar?oy=2019-01&rejim=qqs')).s === 400);

// 4) Bot oqimi
chaq.length = 0;
await hook({ update_id: 1, message: { message_id: 10, chat: { id: 7001, type: 'private' }, from: { id: 7001, first_name: 'Ali' }, text: '/start kal' } });
tek('Bot: soliq turlari ro\'yxatini ko\'rsatadi', chaq.some((c) => c.b && JSON.stringify(c.b).includes('kal:t:qqs') && JSON.stringify(c.b).includes('kal:ok')));
tek('Bot: kalendar buyrug\'i egaga murojaat sifatida yuborilmaydi', !chaq.some((c) => c.b && String(c.b.chat_id) === '500'));
const cb = (data) => hook({ update_id: 2, callback_query: { id: 'q' + data, from: { id: 7001 }, data, message: { message_id: 11, chat: { id: 7001, type: 'private' } } } });
await cb('kal:t:ayl'); tek('Bot: aylanma belgilandi', chaq.some((c) => c.b && JSON.stringify(c.b).includes('✅ Aylanma')));
await cb('kal:t:ish'); await cb('kal:t:qqs'); await cb('kal:t:qqs'); tek('Bot: qayta bosilsa o\'chadi', chaq.some((c) => c.b && JSON.stringify(c.b).includes('⬜ QQS')));
chaq.length = 0; await cb('kal:ok');
const o = sql.prepare('SELECT * FROM kal_obuna WHERE chat_id = ?').get('7001');
tek('Bot: obuna faol, turlar saqlandi', o && o.faol === 1 && o.tur === 'ayl,ish');
tek('Bot: ro\'yxat va ariza tugmasi', chaq.some((c) => c.b && c.b.text && c.b.text.includes('Eslatmalar yoqildi') && JSON.stringify(c.b.reply_markup).includes('ariza.html?y=buxgalteriya')));
tek('Bot: soxta tugma rad etiladi (baho oqimiga o\'tadi, xato yo\'q)', (await cb('kal:t:kazino')).status === 200);
chaq.length = 0;
await hook({ update_id: 3, message: { message_id: 12, chat: { id: 7002, type: 'private' }, from: { id: 7002, first_name: 'Vali' }, text: 'Salom, savolim bor' } });
tek('Oddiy murojaat egaga boradi (eski oqim buzilmagan)', chaq.some((c) => c.b && String(c.b.chat_id) === '500'));

// 5) Kunlik eslatma: 2027-yil 12-yanvar (Toshkent 09:07) — 15-yanvar (juma) 3 kun qoldi
const vaqt = (s, soat = 4) => Date.UTC(...s.split('-').map((x, i) => (i === 1 ? Number(x) - 1 : Number(x))), soat, 7) / 1000;
chaq.length = 0;
let n = await kalEslat(env, DB, (u, t) => globalThis.fetch(`https://api.telegram.org/bot${ALOQA}/${u}`, { method: 'POST', body: JSON.stringify(t) }).then((r) => r.json()), vaqt('2027-01-12'));
tek('Eslatma: 3 kun qolganda yuborildi (JShDS va aylanma)', n.yuborildi === 2 && chaq.filter((c) => c.b && c.b.text && c.b.text.includes('3 kun qoldi')).length === 2);
n = await kalEslat(env, DB, (u, t) => globalThis.fetch('x/' + u, { method: 'POST', body: JSON.stringify(t) }).then((r) => r.json()), vaqt('2027-01-12'));
tek('Eslatma: qayta yuborilmaydi', n.yuborildi === 0);
n = await kalEslat(env, DB, (u, t) => globalThis.fetch('x/' + u, { method: 'POST', body: JSON.stringify(t) }).then((r) => r.json()), vaqt('2027-01-13'));
tek('Eslatma: 2 kun qolganda yuborilmaydi', n.yuborildi === 0);
chaq.length = 0;
n = await kalEslat(env, DB, (u, t) => globalThis.fetch('x/' + u, { method: 'POST', body: JSON.stringify(t) }).then((r) => r.json()), vaqt('2027-01-14'));
tek('Eslatma: ertaga oxirgi kun', n.yuborildi === 2 && chaq.some((c) => c.b && c.b.text.includes('Ertaga oxirgi kun')));
tek('Eslatma: ariza tugmasi bor', chaq.every((c) => !c.b || JSON.stringify(c.b.reply_markup || {}).includes('ariza.html')));
await hook({ update_id: 4, message: { message_id: 13, chat: { id: 7001, type: 'private' }, from: { id: 7001 }, text: '/kalendar_ochir' } });
n = await kalEslat(env, DB, (u, t) => globalThis.fetch('x/' + u, { method: 'POST', body: JSON.stringify(t) }).then((r) => r.json()), vaqt('2027-02-12'));
tek('O\'chirilgandan keyin eslatma yo\'q', n.yuborildi === 0);
tek('Toshkent sanasi: UTC 20:00 → ertangi kun', bugunTosh(Date.UTC(2027, 0, 12, 20, 0) / 1000) === '2027-01-13');

// 6) Boshqaruv
tek('Admin: hamkor kira olmaydi', (await api('/admin/kalendar', A)).s === 403);
const ad = await api('/admin/kalendar', E);
tek('Admin: obunachilar soni', ad.s === 200 && ad.j.obuna === 1 && ad.j.faol === 0);
tek('Admin: bayram jadvalini yangilash', (await api('/admin/kalendar/bayram', E, { bayram: [{ s: '2027-01-01' }, { s: '2027-01-20' }, { s: 'yomon' }] })).j.soni === 2);
const r1 = await api('/kalendar?oy=2027-01&rejim=qqs');
tek('Yangi bayram hisobga olinadi: 20-yanvar → 21-yanvar', r1.j.muddatlar.find((x) => x.uz.startsWith('QQS')).sana === '2027-01-21');

// 6) Soliq turlari (2026-12-18): bir neçtasi birga, mol-mulk ikkala tartibda izoh bilan, eski profil ögiriladi
{ const r3 = oyMuddatlari(2027, 3, { tur: 'ayl,qqs,mulk' }), k3 = r3.map((x) => x.kalit.split(':')[0]);
  tek('Turlar: aylanma va QQS birga', k3.includes('aylanma') && k3.includes('qqs'));
  tek('Turlar: QQS belgilanib foyda belgilanmasa — foyda solig\'i chiqmaydi', !k3.includes('foyda-yil'));
  const m3 = r3.filter((x) => /^mulk-(oy|chorak)/.test(x.kalit));
  tek('Turlar: mol-mulk ikkala tartibda, kimga tegishli yozilgan', m3.length === 2 && m3.every((x) => /to‘lovchilar uchun/.test(x.uz) && /для плательщиков/.test(x.ru)));
  const r4 = oyMuddatlari(2027, 3, { tur: 'ayl,mulk' });
  tek('Turlar: faqat aylanma — mol-mulk izohsiz, choraklik', r4.some((x) => x.kalit.startsWith('mulk-chorak') && !/to‘lovchilar/.test(x.uz)) && !r4.some((x) => x.kalit.startsWith('mulk-oy')));
  tek('Turlar: moliyaviy hisobot faqat belgilansa', !r4.some((x) => x.kalit.startsWith('moliya')) && oyMuddatlari(2027, 3, { tur: 'moliya' }).some((x) => x.kalit.startsWith('moliya')));
  const eski = oyMuddatlari(2027, 3, { rejim: 'qqs', xodim: 1, mulk: 0 }).map((x) => x.kalit.split(':')[0]);
  tek('Turlar: eski profil (QQS+xodim) avvalgidek ishlaydi', eski.includes('qqs') && eski.includes('foyda-yil') && eski.includes('jshds') && eski.includes('moliya-yil'));
  const j = await (await worker.fetch(new Request('https://api.thehisobchi.uz/kalendar?oy=2027-03&tur=qqs,foyda'), env, { waitUntil() {} })).json();
  tek('Sayt API: tur= bilan ishlaydi', Array.isArray(j.muddatlar) && j.muddatlar.some((x) => /QQS/.test(x.uz)));
  const j0 = await worker.fetch(new Request('https://api.thehisobchi.uz/kalendar?oy=2027-03&tur='), env, { waitUntil() {} });
  tek('Sayt API: hech narsa belgilanmasa 400', j0.status === 400); }

tek('Bo‘nak: har oy 23-da (dekabr ham)', oyMuddatlari(2026, 12, { tur: 'bonak' }).some((x) => x.kalit.startsWith('bonak:') && x.asl === '2026-12-23'));
tek('Bo‘nak ma’lumotnomasi chorak birinchi oyining 15-sida, boshqa oyda yo‘q', q(2027, 4, { tur: 'bonak' }).includes('bonak-mal') && !q(2027, 5, { tur: 'bonak' }).includes('bonak-mal'));
tek('Foyda (bo‘naksiz) dekabrda muddat bermaydi, bo‘nak tanlanmasa 23-sana yo‘q', !q(2026, 12, { tur: 'foyda' }).includes('bonak'));

const xato = ok.filter((x) => !x[1]);
for (const [n2, v] of ok) console.log((v ? '✓ ' : '✗ ') + n2);
console.log(`\n${ok.length - xato.length}/${ok.length} o'tdi`);
process.exit(xato.length ? 1 : 0);

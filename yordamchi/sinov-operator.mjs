// Operator paneli (murojaatlar navbati) sinovi: soxta D1 (node:sqlite) va soxta Telegram API bilan
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import worker, { sessYasa } from './worker.js';
const sql = new DatabaseSync(':memory:'); sql.exec(readFileSync('./sxema.sql', 'utf8'));
sql.exec("CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)");
const st = (q) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => sql.prepare(q).get(...a) ?? null, all: async () => ({ results: sql.prepare(q).all(...a) }), run: async () => sql.prepare(q).run(...a) }; return o; };
const DB = { prepare: st, batch: async (l) => { for (const p of l) await p.run(); } };
const BOT = '123456:SINOV-KALITI-uzunroq-qilingan-kalit-0001', ALOQA = '777777:ALOQA-SINOV-KALITI-uzunroq-qilingan-0002';
const env = { DB, BOT_TOKEN: BOT, ALOQA_TOKEN: ALOQA, SAYT: 'https://thehisobchi.uz', ADMIN_EMAIL: 'thehisobchi@gmail.com' };
const chaq = []; let msgId = 1000;
globalThis.fetch = async (u, o) => { let b = null; try { b = o && typeof o.body === 'string' ? JSON.parse(o.body) : null; } catch (e) {} chaq.push({ u: String(u), b }); return new Response(JSON.stringify({ ok: true, result: { message_id: ++msgId } })); };
const ORG = 'https://kabinet.thehisobchi.workers.dev';
const sir = createHmac('sha256', ALOQA).update('th-aloqa-v1').digest('hex').slice(0, 48);
const hook = (u) => worker.fetch(new Request(ORG + '/aloqa/webhook', { method: 'POST', headers: { 'content-type': 'application/json', 'x-telegram-bot-api-secret-token': sir }, body: JSON.stringify(u) }), env);
const api = async (yol, belgi, tana) => { const r = await worker.fetch(new Request(ORG + yol, { method: tana ? 'POST' : 'GET', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + belgi }, body: tana ? JSON.stringify(tana) : undefined }), env); return { s: r.status, j: await r.json().catch(() => null) }; };
const ok = []; const tek = (n, v) => ok.push([n, !!v]);

// foydalanuvchilar: 1 = sayt egasi, 2 = xodim, 3 = oddiy foydalanuvchi
sql.exec("INSERT INTO hamkor (id, tg_id, tg_user, nom, egasi, holat) VALUES (1, '500', 'ega', 'THE HISOBCHI', 1, 'tasdiq'), (2, '600', 'xodim1', 'Xodim', 0, 'qoralama'), (3, '700', 'begona', 'Begona', 0, 'qoralama'), (4, '800', 'xodim2', 'Xodim2', 0, 'qoralama')");
const E = await sessYasa(env, 1), X = await sessYasa(env, 2), B = await sessYasa(env, 3), X2 = await sessYasa(env, 4);
await api('/men', E);   // ustunlarni yaratadi
tek('oddiy foydalanuvchi panelga kira olmaydi', (await api('/op/holat', B)).s === 403);
tek('ega xodim qo\'shadi', (await api('/op/xodim', E, { id: 2, operator: true, ism: 'D.I.Ibroximov' })).j.ok);
await api('/op/xodim', E, { id: 4, operator: true, ism: 'G.J.Ibroximova' });
const mijoz = { id: 9001, type: 'private' }, kimdan = { id: 9001, first_name: 'Aziz', last_name: 'Rahimov', username: 'aziz_r' };
await hook({ message: { message_id: 1, chat: mijoz, from: kimdan, text: '/start olx' } });
await hook({ message: { message_id: 2, chat: mijoz, from: kimdan, text: 'MChJ ochmoqchiman, narxi qancha?' } });
await hook({ message: { message_id: 3, chat: mijoz, from: kimdan, photo: [{ file_id: 'kichik' }, { file_id: 'katta' }], caption: 'pasport' } });
const nav = await api('/op/royxat?tur=navbat', X);
tek('murojaat navbatda, manba OLX', nav.j.royxat.length === 1 && nav.j.royxat[0].manba_nomi === "OLX e'loni" && nav.j.royxat[0].oqilmagan === 2);
tek('telegram rejimida egaga ham keldi', chaq.some((c) => c.u.includes('copyMessage') && c.b.chat_id === '500'));
const id = nav.j.royxat[0].id;
tek('xodim qabul qilmay javob yoza olmaydi', (await api('/op/yoz', X, { id, matn: 'salom' })).s === 403);
tek('xodim qabul qiladi', (await api('/op/qabul', X, { id })).j.ok);
const b2 = await api('/op/qabul', X2, { id });
tek('ikkinchi xodim ololmaydi (band)', b2.s === 409 && b2.j.op === 'D.I.Ibroximov');
tek('ikkinchi xodim suhbatni ko\'ra olmaydi', (await api('/op/mur?id=' + id, X2)).s === 403);
chaq.length = 0;
tek('javob mijozga boradi', (await api('/op/yoz', X, { id, matn: 'Va alaykum assalom!' })).j.ok && chaq.some((c) => c.u.includes('sendMessage') && c.b.chat_id === '9001' && c.b.text === 'Va alaykum assalom!'));
const mr = await api('/op/mur?id=' + id, X);
tek('xabarlar tarixi: 2 mijoz + tizim + javob', mr.j.xabarlar.length === 4 && mr.j.xabarlar[1].fayl.tur === 'rasm' && mr.j.xabarlar[2].kim === 'tizim' && mr.j.xabarlar[3].op === 'D.I.Ibroximov');
tek('o\'qilmaganlar nolga tushdi', (await api('/op/royxat?tur=meniki', X)).j.royxat[0].oqilmagan === 0);
await hook({ message: { message_id: 4, chat: mijoz, from: kimdan, text: 'Buxgalteriyani ham olasizmi?' } });
const h1 = await api('/op/holat', X);
tek('holat: meniki 1, o\'qilmagan 1, xodimlar 3', h1.j.meniki === 1 && h1.j.oqilmagan === 1 && h1.j.xodimlar.length === 3);
tek('boshqa xodimga o\'tkazish', (await api('/op/otkaz', X, { id, kimga: 4 })).j.ok && (await api('/op/royxat?tur=meniki', X2)).j.royxat.length === 1);
chaq.length = 0;
tek('yopish va baho so\'rash', (await api('/op/yop', X2, { id })).j.ok && chaq.some((c) => c.b && c.b.reply_markup && /baho:/.test(JSON.stringify(c.b.reply_markup))));
await hook({ callback_query: { id: 'cb1', data: `baho:${id}:5`, from: kimdan, message: { message_id: 55, chat: mijoz } } });
tek('baho saqlandi', (await api('/op/royxat?tur=yopilgan', X2)).j.royxat[0].baho === 5);
// yangi xabar → yangi murojaat
await hook({ message: { message_id: 5, chat: mijoz, from: kimdan, text: 'Yana savol' } });
const nav2 = await api('/op/royxat?tur=navbat', X);
tek('yopilgandan keyin yangi murojaat ochiladi', nav2.j.royxat.length === 1 && nav2.j.royxat[0].id !== id);
const mr2 = await api('/op/mur?id=' + nav2.j.royxat[0].id, X);
tek('oldingi murojaatlar ko\'rinadi', mr2.j.oldingi.length === 1 && mr2.j.oldingi[0].baho === 5);
// ega Telegram'dan reply qilsa — panelga yoziladi
const egaXabar = chaq.filter((c) => c.u.includes('sendMessage') && c.b.chat_id === '500').pop();
const adminMsg = sql.prepare('SELECT admin_msg FROM aloqa_xabar WHERE chat_id = 9001 ORDER BY admin_msg DESC LIMIT 1').get().admin_msg;
await hook({ message: { message_id: 77, chat: { id: 500, type: 'private' }, from: { id: 500, first_name: 'Ega' }, text: 'Telegramdan javob', reply_to_message: { message_id: adminMsg } } });
const mr3 = await api('/op/mur?id=' + nav2.j.royxat[0].id, E);
tek('egani Telegram javobi panelda, murojaat egaga biriktirildi', mr3.j.xabarlar.some((x) => x.kim === 'op' && x.matn === 'Telegramdan javob') && mr3.j.mur.holat === 'jarayon');
// panel rejimi: egaga endi kelmaydi
await api('/admin/aloqa-rejim', E, { rejim: 'panel' }); chaq.length = 0;
await hook({ message: { message_id: 6, chat: mijoz, from: kimdan, text: 'Panel rejimi' } });
tek('panel rejimida egaga yuborilmaydi', !chaq.some((c) => c.b && c.b.chat_id === '500'));
const hs = await api('/op/hisobot', E);
tek('hisobot: manbalar va xodimlar', hs.j.manbalar[0].manba === "OLX e'loni" && hs.j.xodimlar.length >= 1);
tek('xodim hisobotni ko\'ra olmaydi', (await api('/op/hisobot', X)).s === 403);
tek('xodim olib tashlansa suhbatlari navbatga qaytadi', (await api('/op/xodim', E, { id: 4, operator: false })).j.ok && (await api('/op/holat', X2)).s === 403);
// bildirişnomalar
const kalit = await api('/op/push/kalit', X);
tek('VAPID ochiq kalit beriladi (65 bayt)', kalit.j.kalit && Buffer.from(kalit.j.kalit, 'base64url').length === 65);
tek('ikkinchi chaqiruvda kalit o\'zgarmaydi', (await api('/op/push/kalit', E)).j.kalit === kalit.j.kalit);
const ua = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
const uaPub = Buffer.from(await crypto.subtle.exportKey('raw', ua.publicKey)).toString('base64url');
tek('xodim obuna bo\'ladi', (await api('/op/push/obuna', X, { endpoint: 'https://fcm.googleapis.com/fcm/send/sinov-xodim-1', keys: { p256dh: uaPub, auth: Buffer.from('1234567890abcdef').toString('base64url') } })).j.ok);
await api('/op/push/obuna', E, { endpoint: 'https://fcm.googleapis.com/fcm/send/sinov-ega-1', keys: { p256dh: uaPub, auth: Buffer.from('1234567890abcdef').toString('base64url') } });
tek('noto\'g\'ri obuna rad etiladi', (await api('/op/push/obuna', X, { endpoint: 'javascript:1', keys: {} })).s === 400);
chaq.length = 0;
await hook({ message: { message_id: 8, chat: { id: 9100, type: 'private' }, from: { id: 9100, first_name: 'Yangi' }, text: 'Salom' } });
const pushlar = chaq.filter((c) => c.u.startsWith('https://fcm.googleapis.com/'));
tek('yangi murojaatda ikkala qurilmaga push ketdi', pushlar.length === 2);
const sv = await api('/op/push/sinov', X, {}); tek('sinov xabari', sv.j.ok);
// o'chirish: faqat ega
const oxirgi = (await env.DB.prepare('SELECT id FROM mur ORDER BY id DESC LIMIT 1').first()).id;
tek('xodim o\'chira olmaydi', (await api('/op/ochir', X, { id: oxirgi })).s === 403);
const oc = await api('/op/ochir', E, { id: oxirgi });
tek('ega o\'chiradi', oc.j.ok && !(await env.DB.prepare('SELECT id FROM mur WHERE id = ?').bind(oxirgi).first()) && !(await env.DB.prepare('SELECT id FROM mxabar WHERE mur_id = ?').bind(oxirgi).first()));
const yiq = ok.filter((x) => !x[1]);
for (const [n, v] of ok) console.log(v ? '✓' : '✗', n);
console.log(yiq.length ? `XATO: ${yiq.length}` : `HAMMASI O'TDI (${ok.length})`);

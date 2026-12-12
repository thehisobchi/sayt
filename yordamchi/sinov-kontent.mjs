// Kontent zavodi sinovi: reja → egaga ko'rinish, tasdiq/rad, vaqtida chiqarish, begona tugma, noto'g'ri yozuv
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import worker from './worker.js';
import { ktVaqt, ktTekshir, ktChiqar } from './kontent.js';
const sql = new DatabaseSync(':memory:'); sql.exec(readFileSync('./sxema.sql', 'utf8'));
const st = (q) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => sql.prepare(q).get(...a) ?? null, all: async () => ({ results: sql.prepare(q).all(...a) }), run: async () => { const r = sql.prepare(q).run(...a); return { meta: { changes: Number(r.changes) } }; } }; return o; };
const DB = { prepare: st, batch: async (l) => { for (const p of l) await p.run(); } };
const ALOQA = '654321:ALOQA-KALITI-uzunroq-qilingan-kalit-0002';
const BOSH = '777777:BOSHQARUV-KALITI-uzunroq-qilingan-kalit-03';
const env = { DB, BOT_TOKEN: '123456:SINOV-KALITI-uzunroq-qilingan-kalit-0001', ALOQA_TOKEN: ALOQA, BOSHQARUV_TOKEN: BOSH, SAYT: 'https://thehisobchi.uz', ADMIN_EMAIL: 'thehisobchi@gmail.com', ADMIN_CHAT: '500' };
const hozir = Math.floor(Date.now() / 1000);
const tosh = (t) => { const d = new Date((t + 5 * 3600) * 1000); return [d.toISOString().slice(0, 10), d.toISOString().slice(11, 16)]; };
const [k1, s1] = tosh(hozir + 2 * 3600), [k2, s2] = tosh(hozir + 3 * 3600);
let reja = { postlar: [
  { id: 'p1-uz', kun: k1, soat: s1, til: 'uz', matn: '<b>Sinov posti</b>\nBu sinov uçun yozilgan matn.', havola: 'https://thehisobchi.uz/kalendar.html', tugma: 'Kalendarni oçiş', rasm: 'https://thehisobchi.uz/kontent/rasm/sinov-uz.jpg?v=ab12' },
  { id: 'p2-ru', kun: k2, soat: s2, til: 'ru', matn: '<b>Тестовый пост</b>\nЭто текст для проверки.' },
  { id: 'yomon', kun: k1, soat: s1, til: 'uz', matn: '<script>alert(1)</script> uzun matn uzun matn' },
] };
const chaq = [];
globalThis.fetch = async (u, o) => { u = String(u); if (u.includes('/kontent/reja.json')) return new Response(JSON.stringify(reja)); let b = null; try { b = JSON.parse(o.body); } catch (e) {} chaq.push({ u, b }); return new Response(JSON.stringify({ ok: true, result: { message_id: 100 + chaq.length } })); };
const ORG = 'https://kabinet.thehisobchi.workers.dev';
const sir = createHmac('sha256', BOSH).update('th-boshqaruv-v1').digest('hex').slice(0, 48);
const hook = (u) => worker.fetch(new Request(ORG + '/boshqaruv/webhook', { method: 'POST', headers: { 'content-type': 'application/json', 'x-telegram-bot-api-secret-token': sir }, body: JSON.stringify(u) }), env);
const get = async (y) => { const r = await worker.fetch(new Request(ORG + y), env); return r.json(); };
const ok = []; const tek = (n, v) => ok.push([n, !!v]);
const kanalga = () => chaq.filter((c) => /\/send(Message|Photo)$/.test(c.u) && c.b && c.b.chat_id === '@thehisobchi');
const fApi = (u, t) => globalThis.fetch(`https://api.telegram.org/bot${BOSH}/` + u, { body: JSON.stringify(t) }).then((r) => r.json());
const B = { nom: 'boshqaruv', api: fApi, kanalApi: fApi, apilar: { boshqaruv: fApi } };

tek('Toshkent vaqti: 2026-12-12 10:00 = 05:00 UTC', ktVaqt('2026-12-12', '10:00') === Date.UTC(2026, 11, 12, 5, 0) / 1000);
tek('Yomon teg rad etiladi', ktTekshir(reja.postlar[2]) === 'teg');
tek('Begona havola rad etiladi', ktTekshir({ ...reja.postlar[0], havola: 'https://evil.com/x' }) === 'havola');
tek('Begona rasm manzili rad etiladi', ktTekshir({ ...reja.postlar[0], rasm: 'https://evil.com/a.jpg' }) === 'rasm');
tek('Rasm izohi juda uzun bo\'lsa rad etiladi', ktTekshir({ ...reja.postlar[0], matn: 'a'.repeat(1010) }) === 'izoh');
let j = await get('/kontent/yangila');
tek('Sinxron: 2 yangi, 1 xato', j.ok && j.yangi === 2 && j.xato === 1);
tek('Boshqaruv boti ulanmaguncha hech kimga ko\'rinish yuborilmaydi (Aloqa botiga ham)', !chaq.some((c) => /\/send(Message|Photo)$/.test(c.u)));
await hook({ message: { chat: { id: 999, type: 'private' }, from: { id: 999 }, text: '/start' } });
tek('Begona odamga Boshqaruv boti «faqat ma\'muriyat uchun» deydi', chaq.some((c) => c.u.includes('bot' + BOSH) && c.b.chat_id === 999 && /ma’muriyati/.test(c.b.text)));
const yolgon = await worker.fetch(new Request(ORG + '/boshqaruv/webhook', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'x' }, body: '{}' }), env);
tek('Boshqaruv webhooki sirsiz so\'rovni rad etadi', yolgon.status === 403);
await hook({ message: { chat: { id: 500, type: 'private' }, from: { id: 500 }, text: '/start' } });
tek('Ega /start qildi — ulandi', chaq.some((c) => c.u.includes('bot' + BOSH) && c.b.chat_id === 500 && /Ulandingiz/.test(c.b.text)));
chaq.length = 0;
j = await get('/kontent/yangila');
tek('Ulangach kutilgan 2 ta ko\'rinish Boshqaruv botiga keldi', j.kochdi === 2);
const kor = chaq.filter((c) => c.u.includes('bot' + BOSH) && /\/send(Message|Photo)$/.test(c.u) && c.b && c.b.chat_id === '500');
tek('Egaga 2 ta ko\'rinish tugmalar bilan', kor.length === 2 && kor.every((c) => c.b.reply_markup.inline_keyboard[0].length === 2));
tek('Rasmli post ko\'rinishi rasm bilan (sendPhoto)', kor.some((c) => c.u.endsWith('/sendPhoto') && c.b.photo.includes('sinov-uz.jpg') && c.b.caption.includes('Sinov posti')));
tek('Kanalga hali hech narsa chiqmadi', kanalga().length === 0);
j = await get('/kontent/yangila');
tek('Takroriy sinxron hech narsa qo\'shmaydi', j.yangi === 0 && j.ozgar === 0 && j.kochdi === 0);
const rows = sql.prepare('SELECT id, kalit FROM kontent').all(); const id1 = rows.find((r) => r.kalit === 'p1-uz').id, id2 = rows.find((r) => r.kalit === 'p2-ru').id;
await hook({ callback_query: { id: 'c0', from: { id: 999 }, data: `kt:ok:${id1}`, message: { chat: { id: 999 }, message_id: 5 } } });
tek('Begona odam tasdiqlay olmaydi', sql.prepare('SELECT holat FROM kontent WHERE id=?').get(id1).holat === 'kutmoqda');
await hook({ callback_query: { id: 'c1', from: { id: 500 }, data: `kt:ok:${id1}`, message: { chat: { id: 500 }, message_id: 5 } } });
await hook({ callback_query: { id: 'c2', from: { id: 500 }, data: `kt:no:${id2}`, message: { chat: { id: 500 }, message_id: 6 } } });
tek('Ega tasdiqladi', sql.prepare('SELECT holat FROM kontent WHERE id=?').get(id1).holat === 'tasdiq');
tek('Ega rad etdi', sql.prepare('SELECT holat FROM kontent WHERE id=?').get(id2).holat === 'rad');
await ktChiqar(DB, B, '500', hozir);
tek('Vaqti kelmagan post chiqmaydi', kanalga().length === 0);
await ktChiqar(DB, B, '500', hozir + 3 * 3600 + 60);
const kn = kanalga();
tek('Tasdiqlangan post vaqtida rasm bilan chiqdi, rad etilgani chiqmadi', kn.length === 1 && kn[0].u.endsWith('/sendPhoto') && kn[0].b.caption.includes('Sinov posti') && kn[0].b.parse_mode === 'HTML' && kn[0].b.reply_markup.inline_keyboard[0][0].url.includes('kalendar'));
await ktChiqar(DB, B, '500', hozir + 3 * 3600 + 120);
tek('Chiqqan post qayta chiqmaydi', kanalga().length === 1);
reja.postlar[0].matn += ' o\'zgardi';
j = await get('/kontent/yangila');
tek('Chiqqan post rejada o\'zgarsa ham qayta yuborilmaydi', j.ozgar === 0);
const nT = chaq.length;
reja.postlar[0].tahrir = '1'; reja.postlar[0].matn += ' yangi qator';
j = await get('/kontent/yangila');
{ const yc = chaq.slice(nT), e = yc.filter((c) => c.u.endsWith('/editMessageCaption'));
  tek('«tahrir» belgisi bor post kanalda izoh sifatida tahrirlandi (tugmalar saqlandi)', j.tahrir === 1 && e.length === 1 && e[0].b.chat_id === '@thehisobchi' && e[0].b.caption.includes('yangi qator') && e[0].b.reply_markup.inline_keyboard[0][0].url.includes('kalendar'));
  tek('Kanalga yangi post yuborilmadi', !yc.some((c) => /\/send(Message|Photo)$/.test(c.u) && c.b && c.b.chat_id === '@thehisobchi'));
  tek('Egaga «yangilandi» xabari', yc.some((c) => c.b && c.b.chat_id === '500' && /✏️/.test(c.b.text || ''))); }
j = await get('/kontent/yangila');
tek('Takroriy sinxron qayta tahrirlamaydi', j.tahrir === 0);
// tasdiqlanmagan post: eslatma bir marta
const [k3, s3] = tosh(hozir + 4 * 3600);
reja.postlar.push({ id: 'p3-uz', kun: k3, soat: s3, til: 'uz', matn: '<b>Uçinçi post</b>\nTasdiqlanmagan holatda qoladi.' });
await get('/kontent/yangila');
const n0 = chaq.length;
const ch = (t) => ktChiqar(DB, B, '500', t);
await ch(hozir + 4 * 3600 + 60); await ch(hozir + 4 * 3600 + 3700);
const esl = chaq.slice(n0).filter((c) => c.b && String(c.b.text || '').startsWith('⏰'));
tek('Tasdiqlanmagan post chiqmaydi, egaga bir marta eslatiladi', esl.length === 1 && kanalga().length === 1);
const id3 = sql.prepare("SELECT id FROM kontent WHERE kalit='p3-uz'").get().id;
const [k4, s4] = tosh(hozir - 3600); sql.prepare('UPDATE kontent SET kun=?, soat=? WHERE id=?').run(k4, s4, id3);   // vaqti 1 soat oldin o'tgan
await hook({ callback_query: { id: 'c3', from: { id: 500 }, data: `kt:ok:${id3}`, message: { chat: { id: 500 }, message_id: 7 } } });
tek('Vaqti o\'tib tasdiqlansa — darhol chiqadi', kanalga().length === 2);
const h = await get('/kontent/holat');
tek('Holat ro\'yxati', h.ok && h.postlar.length === 3);
// egaga hisobot (kunlik/ariza) endi Boshqaruv botidan
try { sql.exec("INSERT INTO hamkor (id, nom, egasi, holat, yangilangan) VALUES (50, 'Yangi hamkor', 0, 'kutmoqda', datetime('now'))"); } catch (e) { console.log('hamkor qo\'shilmadi', e.message); }
chaq.length = 0;
{ const kut = []; await worker.scheduled({ cron: '7 4 * * *' }, env, { waitUntil: (p) => kut.push(p) }); await Promise.all(kut); }
{ const h = chaq.filter((c) => c.b && /kunlik hisobot/.test(c.b.text || '')); tek('Kunlik hisobot faqat Boshqaruv botidan keladi', h.length > 0 && h.every((c) => c.u.includes('bot' + BOSH))); }
for (const [n, v] of ok) console.log(v ? '✓' : '✗', n);
const yiq = ok.filter((x) => !x[1]).length; console.log(yiq ? `${yiq} ta xato` : `Hammasi o'tdi: ${ok.length}`); process.exit(yiq ? 1 : 0);

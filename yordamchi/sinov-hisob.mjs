// THE HISOBCHI hisobi sinovi: dasturni qurilma kodi bilan ulash, belgi, qurilmalar, çiqiş (soxta D1)
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker, { sessYasa } from './worker.js';
const sql = new DatabaseSync(':memory:'); sql.exec(readFileSync('./sxema.sql', 'utf8'));
sql.exec('CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)');
const st = (q) => { let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => sql.prepare(q).get(...a) ?? null, all: async () => ({ results: sql.prepare(q).all(...a) }), run: async () => sql.prepare(q).run(...a) }; return o; };
const env = { DB: { prepare: st, batch: async (l) => { for (const p of l) await p.run(); } }, BOT_TOKEN: '123456:SINOV-KALITI-uzunroq-qilingan-kalit-0001', SAYT: 'https://thehisobchi.uz', ADMIN_EMAIL: 'thehisobchi@gmail.com' };
globalThis.fetch = async () => new Response(JSON.stringify({ ok: true, result: {} }));
const ORG = 'https://api.thehisobchi.uz';
const api = async (yol, belgi, tana, origin) => { const h = { 'content-type': 'application/json' }; if (belgi) h.authorization = 'Bearer ' + belgi; if (origin) h.origin = origin; const r = await worker.fetch(new Request(ORG + yol, { method: tana ? 'POST' : 'GET', headers: h, body: tana ? JSON.stringify(tana) : undefined }), env); return { s: r.status, j: await r.json().catch(() => ({})), cors: r.headers.get('access-control-allow-origin') }; };
const ok = []; const tek = (n, v) => ok.push([n, !!v]);
sql.exec(`INSERT INTO hamkor (id, google_sub, email, nom, holat, xizmatlar) VALUES (5, 'g5', 'ali@example.com', '', 'qoralama', '[]'), (6, 'g6', 'vali@example.com', 'Vali', 'qoralama', '[]')`);
const A = await sessYasa(env, 5), V = await sessYasa(env, 6);
await api('/men', A);

// 1) kod olish — har qanday manbadan (dastur: file:// yoki boşqa domen)
const b = await api('/hisob/qurilma/boshla', null, { dastur: 'thijara', nom: 'Ish kompyuteri' }, 'null');
tek('kod olindi (XXXX-XXXX)', b.s === 200 && /^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(b.j.kod) && b.j.sir.length === 64 && b.j.havola.endsWith('?ulash=' + b.j.kod));
tek('CORS: /hisob/ uçun *', b.cors === '*');
tek('noma\'lum dastur rad etiladi', (await api('/hisob/qurilma/boshla', null, { dastur: 'yoq' })).s === 400);
tek('boşqa yöllar CORS: faqat sayt', (await api('/malumot')).cors === 'https://thehisobchi.uz');
// 2) tasdiqlanmaguncha belgi berilmaydi
tek('kutmoqda', (await api('/hisob/qurilma/holat', null, { sir: b.j.sir })).j.holat === 'kutmoqda');
tek('soxta sir — yöq', (await api('/hisob/qurilma/holat', null, { sir: 'x'.repeat(64) })).s === 404);
tek('kabinetsiz tasdiqlab bölmaydi', (await api('/hisob/qurilma/tasdiq', null, { kod: b.j.kod })).s === 401);
const m = await api('/hisob/qurilma/malumot?kod=' + b.j.kod.toLowerCase(), A);
tek('kabinet kod ma\'lumotini köradi (kiçik harf ham)', m.s === 200 && m.j.dastur_nom === 'THIjara' && m.j.nom === 'Ish kompyuteri');
tek('tasdiq', (await api('/hisob/qurilma/tasdiq', A, { kod: b.j.kod })).j.holat === 'tasdiq');
tek('kod ikkinçi marta işlamaydi', (await api('/hisob/qurilma/tasdiq', V, { kod: b.j.kod })).s === 404);
const h1 = await api('/hisob/qurilma/holat', null, { sir: b.j.sir });
tek('belgi berildi', h1.j.holat === 'faol' && /^q_[0-9a-f]{64}$/.test(h1.j.belgi) && h1.j.hisob.email === 'ali@example.com');
tek('belgi faqat bir marta', (await api('/hisob/qurilma/holat', null, { sir: b.j.sir })).s === 404);
tek('bazada belgining özi saqlanmaydi', !sql.prepare('SELECT tok FROM qurilma').all().some((r) => r.tok === h1.j.belgi));
const Q = h1.j.belgi;
// 3) dastur hisobni köradi
const mn = await api('/hisob/men', Q);
tek('dastur: /hisob/men', mn.s === 200 && mn.j.hisob.id === 5 && mn.j.hisob.ism === 'ali@example.com' && mn.j.hisob.qisqa === 'ali@example.com' && mn.j.qurilma.dastur === 'thijara');
tek('qurilma belgisi kabinetga kirmaydi', (await api('/men', Q)).s === 401);
// 4) kabinet: qurilmalar ro'yxati, boşqa hisob körmaydi
const r = await api('/hisob/qurilmalar', A);
tek('ro\'yxatda 1 ta qurilma, dasturlar ro\'yxati', r.j.qurilmalar.length === 1 && r.j.dasturlar.find((d) => d.k === 'thijara').ulangan);
tek('boşqa hisob körmaydi', (await api('/hisob/qurilmalar', V)).j.qurilmalar.length === 0);
tek('boşqa hisob öçira olmaydi', (await api('/hisob/qurilma/ochir', V, { id: r.j.qurilmalar[0].id })).s === 200 && (await api('/hisob/men', Q)).s === 200);
// 5) rad etiş
const b2 = await api('/hisob/qurilma/boshla', null, { dastur: 'thtax' });
await api('/hisob/qurilma/tasdiq', A, { kod: b2.j.kod, rad: true });
tek('rad etilgan kod belgi bermaydi', (await api('/hisob/qurilma/holat', null, { sir: b2.j.sir })).j.holat === 'rad');
// 6) muddat ötgan kod
const b3 = await api('/hisob/qurilma/boshla', null, { dastur: 'thoffice' });
sql.prepare('UPDATE qurilma SET yaratildi = yaratildi - 700 WHERE dastur = ?').run('thoffice');
tek('10 daqiqadan keyin kod işlamaydi', (await api('/hisob/qurilma/malumot?kod=' + b3.j.kod, A)).s === 404 && (await api('/hisob/qurilma/holat', null, { sir: b3.j.sir })).j.holat === 'muddat');
// 7) qurilmani kabinetdan öçiriş
await api('/hisob/qurilma/ochir', A, { id: r.j.qurilmalar[0].id });
tek('öçirilgan qurilma kira olmaydi', (await api('/hisob/men', Q)).s === 401);
// 8) dasturning özi çiqadi; hammasidan çiqiş
const b4 = await api('/hisob/qurilma/boshla', null, { dastur: 'thijara' }); await api('/hisob/qurilma/tasdiq', A, { kod: b4.j.kod }); const Q4 = (await api('/hisob/qurilma/holat', null, { sir: b4.j.sir })).j.belgi;
await api('/hisob/chiqish', Q4, {}); tek('dastur özi çiqdi', (await api('/hisob/men', Q4)).s === 401);
const b5 = await api('/hisob/qurilma/boshla', null, { dastur: 'thijara' }); await api('/hisob/qurilma/tasdiq', A, { kod: b5.j.kod }); const Q5 = (await api('/hisob/qurilma/holat', null, { sir: b5.j.sir })).j.belgi;
tek('ulanişdan keyin işlaydi', (await api('/hisob/men', Q5)).s === 200);
{ const b6 = await api('/hisob/qurilma/boshla', null, { dastur: 'thtax' }); await api('/hisob/qurilma/tasdiq', A, { kod: b6.j.kod }); const Q6 = (await api('/hisob/qurilma/holat', null, { sir: b6.j.sir })).j.belgi;
  const f6 = await api('/hisob/foydalanish', Q6, { son: 4 });
  tek('THTax: korxonalar soni hisobga yoziladi (jamoa uçun çegarasiz)', f6.s === 200 && f6.j.tarif.limit === null && f6.j.tarif.ishlatildi === 4); }
// 7b) tölov grafigini Telegram'ga yuboriş: Telegram ulanmagan bölsa — rad; ulangan bölsa — bot sendDocument
{ const fayl = Buffer.from('PK\x03\x04 sinov').toString('base64');
  tek('Telegram ulanmagan — 409', (await api('/hisob/telegram-fayl', Q5, { nom: 'IJ-0001 tolov grafigi.xlsx', fayl })).s === 409);
  sql.exec("UPDATE hamkor SET tg_id = '777' WHERE id = 5");
  let yubor = null; const eski = globalThis.fetch;
  globalThis.fetch = async (u, o) => { if (String(u).includes('/sendDocument')) yubor = { chat: o.body.get('chat_id'), nom: o.body.get('document').name }; return new Response(JSON.stringify({ ok: true, result: {} })); };
  const t = await api('/hisob/telegram-fayl', Q5, { nom: 'IJ-0001 tolov grafigi.xlsx', fayl, izoh: 'Grafik' });
  tek('Telegram: fayl hisob egasiga yuborildi', t.s === 200 && yubor && yubor.chat === '777' && yubor.nom === 'IJ-0001 tolov grafigi.xlsx');
  tek('Telegram: ruxsatsiz tur rad etiladi', (await api('/hisob/telegram-fayl', Q5, { nom: 'x.exe', fayl })).s === 400);
  tek('Telegram: belgisiz kirib bölmaydi', (await api('/hisob/telegram-fayl', null, { nom: 'a.xlsx', fayl })).s !== 200);
  globalThis.fetch = eski; }
await new Promise((r2) => setTimeout(r2, 1100));
await api('/hisob/hammasidan', A, {});
tek('hammasidan çiqiş: qurilma yopildi', (await api('/hisob/men', Q5)).s === 401);
tek('hammasidan çiqiş: kabinet sessiyasi ham yopildi', (await api('/men', A)).s === 401);
tek('boşqa hisob ta\'sirlanmadi', (await api('/men', V)).s === 200);

// 9) profil (Google ism va rasmi), xizmatlar va dastur kirişi (127.0.0.1 orqali, «Ruxsat beriş»siz)
sql.exec(`INSERT INTO hamkor (id, google_sub, email, ism, rasm, nom, holat, xizmatlar) VALUES (7, 'g7', 'sardor@example.com', 'Sardor Karimov', 'https://lh3.googleusercontent.com/a/abc=s96-c', '', 'tasdiq', '["buxgalteriya"]')`);
const S7 = await sessYasa(env, 7);
const p7 = await api('/hisob/profil', S7);
tek('profil: Google ismi, rasmi, bosh harfi', p7.s === 200 && p7.j.profil.ism === 'Sardor Karimov' && p7.j.profil.rasm.startsWith('https://lh3.') && p7.j.profil.harf === 'S' && p7.j.profil.qisqa === 'Sardor');
tek('profil: kirmagan — 401', (await api('/hisob/profil')).s === 401);
const kt = (j) => j.xizmatlar.find((x) => x.k === 'katalog');
tek('xizmatlar: katalog (hamkor) yoqilgan, dasturlar yoqilgan', kt(p7.j).yoq && p7.j.xizmatlar.find((x) => x.k === 'thijara').yoq);
tek('yangi hisobda katalog öçiq', !kt((await api('/hisob/profil', V)).j).yoq);
const x1 = await api('/hisob/xizmat', S7, { k: 'katalog', yoq: false });
tek('katalog öçirildi — karta yaşirildi', !kt(x1.j).yoq && sql.prepare('SELECT yashir FROM hamkor WHERE id = 7').get().yashir === 1);
const x2 = await api('/hisob/xizmat', S7, { k: 'katalog', yoq: true });
tek('katalog qayta yoqildi', kt(x2.j).yoq && sql.prepare('SELECT yashir FROM hamkor WHERE id = 7').get().yashir === 0);
await api('/hisob/xizmat', S7, { k: 'thoffice', yoq: false });
tek('THOffice öçirildi (saqlandi)', !(await api('/hisob/profil', S7)).j.xizmatlar.find((x) => x.k === 'thoffice').yoq);
tek('noma\'lum xizmat — 400', (await api('/hisob/xizmat', S7, { k: 'yoq', yoq: true })).s === 400);
const d7 = await api('/hisob/dastur/belgi', S7, { dastur: 'thijara', nom: 'THIjara — Ish kompyuteri' });
tek('dastur kirişi: belgi darhol', d7.s === 200 && /^q_[0-9a-f]{64}$/.test(d7.j.belgi) && d7.j.hisob.rasm.startsWith('https://lh3.'));
tek('dastur kirişi: belgi işlaydi', (await api('/hisob/men', d7.j.belgi)).j.hisob.ism === 'Sardor Karimov');
tek('dastur kirişi: kabinetsiz — 401', (await api('/hisob/dastur/belgi', null, { dastur: 'thijara' })).s === 401);
tek('dastur kirişi: qurilmalar röyxatida', (await api('/hisob/qurilmalar', S7)).j.qurilmalar.length === 1);

for (const [n, v] of ok) console.log(v ? 'OK  ' : 'XATO', n);
console.log(ok.every((x) => x[1]) ? `HAMMASI O'TDI (${ok.length})` : 'XATOLAR BOR');
process.exit(ok.every((x) => x[1]) ? 0 : 1);

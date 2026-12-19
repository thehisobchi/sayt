// THE HISOBCHI hisobi (2026-12-17): sayt, kabinet va barça TH dasturlari (THIjara, THTax, THOffice…) uçun bitta hisob.
// Hisob — «hamkor» jadvalidagi qator (Google yoki Telegram orqali kiriş). Hamkor bo'liş — shu hisobdagi ixtiyoriy rol.
// Kompyuter va telefon dasturlari parol kiritmaydi: «qurilma kodi» usuli —
//   dastur /hisob/qurilma/boshla dan kod oladi va brauzerda kabinetni oçadi -> foydalanuvçi kabinetda «Ruxsat beriş»ni bosadi ->
//   dastur /hisob/qurilma/holat ni söraydi va bir martalik qurilma belgisini oladi. Belgi bazada faqat xeşi bilan saqlanadi.
// Qurilmaga hisob ma'lumotidan boşqa hech narsa berilmaydi: mijozlar va şartnomalar ma'lumoti qurilmaning özida qoladi.
import { xodimRuxsat, raqam, bhmHol } from './galochka.js';
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const xesh = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(String(s))));
const KOD_MUDDAT = 600;                              // kod 10 daqiqa amal qiladi
export const DASTURLAR = {                           // hisobga ulanadigan dasturlar (yangisi qöşilsa — şu yerga bitta qator)
  thijara: { nom: 'THIjara', izoh: 'Ijara hisobi', izoh_ru: 'Учёт аренды', havola: '/ijara.html' },   // dastur sahifasi
  thtax: { nom: 'THTax', izoh: 'Buxgalteriya va soliq hisobotlari', izoh_ru: 'Бухгалтерия и налоговая отчётность', havola: '' },
  thoffice: { nom: 'THOffice', izoh: 'Word, Excel, PowerPoint va PDF', izoh_ru: 'Word, Excel, PowerPoint и PDF', havola: '/office.html' },
};
// Kabinetdagi «Xizmatlarim»: har biri yoqiladi yoki öçiriladi (yoqilganlari yuqori burchakdagi menyuda ham turadi). Yangi xizmat yoki obuna — şu yerga bitta qator.
export const XIZMATLAR = {
  katalog: { nom: 'Xizmatlaringizni taklif qiling', nom_ru: 'Предложите свои услуги', izoh: '«Xizmatlar» bölimida mutaxassis sifatida körinasiz, mijozlar sizga Telegram orqali yozadi', izoh_ru: 'Вы видны в разделе «Услуги» как специалист, клиенты пишут вам в Telegram', havola: '/kabinet.html#xizmatlar', ik: 'katalog' },
  kalendar: { nom: 'Soliq kalendari', nom_ru: 'Налоговый календарь', izoh: 'Hisobot va tölov muddatlari, Telegram orqali eslatma', izoh_ru: 'Сроки отчётов и платежей, напоминание в Telegram', havola: '/kalendar.html', ik: 'kalendar' },
  vositalar: { nom: 'Kalkulyator va namunalar', nom_ru: 'Калькуляторы и шаблоны', izoh: 'Soliq, oylik va xodimlar böyiça hisob-kitoblar', izoh_ru: 'Расчёты по налогам, зарплате и сотрудникам', havola: '/vositalar.html', ik: 'vositalar' },
  thijara: { nom: 'THIjara', nom_ru: 'THIjara', izoh: 'Ijara hisobi: şartnoma, jadval, tölovlar', izoh_ru: 'Учёт аренды: договоры, график, платежи', havola: '/thijara/', ik: 'thijara', dastur: true },
  thoffice: { nom: 'THOffice', nom_ru: 'THOffice', izoh: 'Word, Excel, PowerPoint va PDF', izoh_ru: 'Word, Excel, PowerPoint и PDF', havola: '/office.html', ik: 'thoffice', dastur: true },
  thtax: { nom: 'THTax', nom_ru: 'THTax', izoh: 'Buxgalteriya va soliq hisobotlari (THE HISOBCHI jamoasi uçun)', izoh_ru: 'Бухгалтерия и налоговая отчётность (для команды THE HISOBCHI)', havola: '', ik: 'thtax', dastur: true, faqat: 'thtax' },
};
// Bepul tarif (Bratan, 2026-12-17): hamma xizmat bepul, ba'zilarida chegara bor — u oldindan oçiq yoziladi, işlatilgani körinib turadi,
// chegaraga yaqinlaşganda oldindan ogohlantiriladi. Chegaradan oşsa ham heç narsa öçmaydi. Raqamlarni faqat şu yerda özgartiriş kifoya.
export const TARIF = {
  katalog: { limit: 1, birlik: ['e’lon', 'объявление'], izoh: ['Bitta e’lon — bepul. Unda xohlagança yönaliş belgilaysiz: e’lon har bir tanlangan yönalişda körinadi, har biriga alohida narx va izoh yozsa böladi. 30 kunda bir bosişda uzaytiriladi', 'Одно объявление — бесплатно. В нём можно отметить сколько угодно направлений: объявление показывается в каждом из них, для каждого можно указать свою цену и описание. Продлевается в один клик раз в 30 дней'] },
  kalendar: { limit: null, izoh: ['Bepul, çeklanmagan: kerakli soliq turlarini yoqasiz — faqat ularning eslatmasi keladi', 'Бесплатно, без ограничений: включаете нужные налоги — приходят напоминания только по ним'] },
  vositalar: { limit: null, izoh: ['Çeklanmagan, bepul', 'Без ограничений, бесплатно'] },
  thijara: { limit: 10, birlik: ['obyekt', 'объект'], izoh: ['10 tagaça obyekt — bepul', 'До 10 объектов — бесплатно'] },
  thoffice: { limit: null, izoh: ['Çeklanmagan, bepul', 'Без ограничений, бесплатно'] },
  // THTax hozirça faqat jamoa uçun: korxonalar soni yozib boriladi, çegara dastur hammaga oçilganda qöyiladi.
  // Narx (Bratan qarori, 2026-12-19): har oy, har bir korxona uçun; birinçi `bepul` ta korxona bepul; narx BHMning `foiz` foizi (yaxlitlanmaydi — hamyondan yechiladi; 2026-12-19: 3 → 5 foiz), BHM özgarsa özi yangilanadi.
  thtax: { limit: null, bepul: 3, foiz: 5, birlik: ['korxona', 'организация'], izoh: ['THE HISOBCHI jamoasi uçun', 'Для команды THE HISOBCHI'] },
};
// BHMga bog'langan oylik narx: korxona (yoki boşqa birlik) boşiga, so'mda
export async function birlikNarx(db, k) { const tf = TARIF[k] || {}; if (!tf.foiz) return null; const h = await bhmHol(db); return { narx: Math.round(h.bhm * tf.foiz / 100), bhm: h.bhm, foiz: tf.foiz, bepul: tf.bepul || 0 }; }
async function tarifIzoh(db, k) { const tf = TARIF[k] || {}, iz = tf.izoh ? tf.izoh.slice() : null; if (!tf.foiz || !iz) return iz;
  let n = null; try { n = await birlikNarx(db, k); } catch (e) { n = null; } if (!n) return iz; const f = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return [iz[0] + `. Hammaga oçilganda: ${n.bepul} ta korxona bepul, keyingi har biri oyiga ${f(n.narx)} so'm (BHMning ${n.foiz} foizi)`, iz[1] + `. После открытия для всех: ${n.bepul} организации бесплатно, каждая следующая — ${f(n.narx)} сум в месяц (${n.foiz}% БРВ)`]; }
async function foydalanishJadval(db) { await db.prepare('CREATE TABLE IF NOT EXISTS foydalanish (hamkor_id INTEGER NOT NULL, k TEXT NOT NULL, son INTEGER NOT NULL, vaqt INTEGER NOT NULL, PRIMARY KEY (hamkor_id, k))').run(); }
// sayt egasi (thehisobchi@gmail.com) — hamma joyda VIP: tasdiq belgisi, barça imkoniyat yoqilgan, chegara yöq
let EGA = (h) => !!(h && h.egasi);
async function tanlovJadval(db) { await db.prepare('CREATE TABLE IF NOT EXISTS xizmat_tanlov (hamkor_id INTEGER NOT NULL, k TEXT NOT NULL, yoq INTEGER NOT NULL, PRIMARY KEY (hamkor_id, k))').run(); }
const katalogBor = (h) => !h.yashir && ((h.holat && h.holat !== 'qoralama') || JSON.parse(h.xizmatlar || '[]').length > 0);
async function xizmatlarim(db, h) {
  await tanlovJadval(db); await foydalanishJadval(db);
  const r = await db.prepare('SELECT k, yoq FROM xizmat_tanlov WHERE hamkor_id = ?').bind(h.id).all(), t = {};
  (r.results || []).forEach((x) => { t[x.k] = !!x.yoq; });
  const f = await db.prepare('SELECT k, son FROM foydalanish WHERE hamkor_id = ?').bind(h.id).all(), fs = {};
  (f.results || []).forEach((x) => { fs[x.k] = x.son; });
  const vip = EGA(h), rx = vip ? null : await xodimRuxsat(db, h);
  const ishlatildi = { katalog: katalogBor(h) ? 1 : 0, ...fs };
  const IZ = {}; for (const kk of Object.keys(TARIF)) IZ[kk] = await tarifIzoh(db, kk);
  return Object.keys(XIZMATLAR).filter((k) => !XIZMATLAR[k].faqat || vip || (rx || []).includes(XIZMATLAR[k].faqat)).map((k) => {
    const tf = TARIF[k] || {};
    return { k, ...XIZMATLAR[k], yoq: k === 'katalog' ? (k in t ? t[k] && !h.yashir : katalogBor(h)) : (k in t ? t[k] : true),
      tarif: { limit: vip ? null : (tf.limit ?? null), ishlatildi: ishlatildi[k] ?? null, birlik: tf.birlik || null, izoh: vip ? ['VIP — çeklanmagan', 'VIP — без ограничений'] : (IZ[k] ?? null), vip } };
  });
}
function profil(h) {
  return { ...hisobKoz(h), rasm: h.rasm || '', harf: (String(h.ism || h.nom || h.email || h.tg_user || 'T').replace(/^@/, '').trim()[0] || 'T').toUpperCase() };
}
const HARF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';     // adaştiriladigan belgilar (0/O, 1/I) yöq
function kodYasa() { const b = new Uint8Array(8); crypto.getRandomValues(b); let s = ''; for (let i = 0; i < 8; i++) s += HARF[b[i] % HARF.length]; return s.slice(0, 4) + '-' + s.slice(4); }
function sirYasa(n = 32) { const b = new Uint8Array(n); crypto.getRandomValues(b); return hex(b); }
const qisq = (s, n) => String(s == null ? '' : s).replace(/[<>\u0000-\u001f]/g, ' ').trim().slice(0, n);

export async function hisobJadval(db) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS qurilma (
    id INTEGER PRIMARY KEY AUTOINCREMENT, hamkor_id INTEGER, dastur TEXT NOT NULL, nom TEXT,
    kod TEXT UNIQUE, sir TEXT UNIQUE, tok TEXT UNIQUE, holat TEXT NOT NULL DEFAULT 'kutmoqda',
    yaratildi INTEGER NOT NULL, ulandi INTEGER, oxirgi INTEGER)`).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS qurilma_h ON qurilma (hamkor_id)').run();
}
function qisqaIsm(h) {   // salomlaşiş uçun: odam ismi bölsa — birinçi sözi; korxona nomi (THE HISOBCHI, «ITECH» MÇJ…) bölinmaydi
  const i = (h.ism || '').trim(); if (!i) return ism(h);
  const s = i.split(/\s+/); return s.length > 1 && s[0] !== s[0].toUpperCase() ? s[0] : i;
}
function ism(h) { return (h.ism || '').trim() || (h.nom || '').trim() || h.email || (h.tg_user ? '@' + h.tg_user : 'THE HISOBCHI hisobi'); }
export function hisobKoz(h) {
  return { id: h.id, raqam: raqam(h.id), ism: ism(h), qisqa: qisqaIsm(h), rasm: h.rasm || '', email: h.email || '', telegram: h.tg_user ? '@' + h.tg_user : (h.tg_id ? 'ulangan' : ''), google: !!h.google_sub,
    hamkor: h.holat && h.holat !== 'qoralama' ? h.holat : '', galochka: EGA(h) || !!(h.tek && h.gal_gacha && h.gal_gacha > Date.now() / 1000), vip: EGA(h) };
}
// Qurilma belgisini tekshiriş (Authorization: Bearer q_…). «Hammasidan çiqiş» (h.chiq) dan oldin ulangan qurilmalar ham yopiladi.
export async function qurilmaKim(db, belgi) {
  belgi = String(belgi || ''); if (!/^q_[0-9a-f]{64}$/.test(belgi)) return null;
  await hisobJadval(db);
  const q = await db.prepare("SELECT * FROM qurilma WHERE tok = ? AND holat = 'faol'").bind(await xesh(belgi)).first(); if (!q) return null;
  const h = await db.prepare('SELECT * FROM hamkor WHERE id = ?').bind(q.hamkor_id).first(); if (!h) return null;
  if (h.chiq && (q.ulandi || 0) < h.chiq) { await db.prepare("UPDATE qurilma SET holat = 'yopilgan' WHERE id = ?").bind(q.id).run(); return null; }
  const hz = Math.floor(Date.now() / 1000); if (!q.oxirgi || hz - q.oxirgi > 3600) await db.prepare('UPDATE qurilma SET oxirgi = ? WHERE id = ?').bind(hz, q.id).run();
  return { h, q };
}

// Yo'llar. Ochiq (dasturlar uçun, CORS *): /hisob/qurilma/boshla, /hisob/qurilma/holat, /hisob/men (qurilma belgisi bilan), /hisob/chiqish.
// Kabinet sessiyasi kerak: /hisob/qurilma/malumot, /hisob/qurilma/tasdiq, /hisob/qurilmalar, /hisob/qurilma/ochir, /hisob/dasturlar.
export async function hisobYol({ yol, req, url, tana, db, javob, kimWeb, chegara, sayt, admin, google, tgFayl }) {
  if (!yol.startsWith('/hisob/')) return null;
  if (admin) EGA = admin;
  await hisobJadval(db);
  const hz = Math.floor(Date.now() / 1000), sirsiz = { 'cache-control': 'no-store' };
  // ---- dastur: kod olish
  if (yol === '/hisob/qurilma/boshla' && req.method === 'POST') {
    if (!(await chegara('hq', 20, 3600))) return javob({ xato: 'kop' }, 429);
    const dastur = DASTURLAR[tana.dastur] ? tana.dastur : ''; if (!dastur) return javob({ xato: 'dastur' }, 400);
    const kod = kodYasa(), sir = sirYasa();
    await db.prepare('INSERT INTO qurilma (dastur, nom, kod, sir, holat, yaratildi) VALUES (?, ?, ?, ?, \'kutmoqda\', ?)').bind(dastur, qisq(tana.nom, 60) || DASTURLAR[dastur].nom, kod, await xesh(sir), hz).run();
    if (Math.random() < 0.05) await db.prepare("DELETE FROM qurilma WHERE holat IN ('kutmoqda', 'rad') AND yaratildi < ?").bind(hz - 86400).run();
    return javob({ kod, sir, havola: `${sayt}/kabinet.html?ulash=${kod}`, muddat: KOD_MUDDAT }, 200, sirsiz);
  }
  // ---- dastur: ruxsat berildimi? (belgi faqat bir marta beriladi)
  if (yol === '/hisob/qurilma/holat' && req.method === 'POST') {
    if (!(await chegara('hh', 400, 3600))) return javob({ xato: 'kop' }, 429);
    const q = await db.prepare('SELECT * FROM qurilma WHERE sir = ?').bind(await xesh(tana.sir || '')).first();
    if (!q) return javob({ holat: 'yoq' }, 404, sirsiz);
    if (q.holat === 'kutmoqda' && hz - q.yaratildi > KOD_MUDDAT) { await db.prepare("UPDATE qurilma SET holat = 'rad' WHERE id = ?").bind(q.id).run(); return javob({ holat: 'muddat' }, 200, sirsiz); }
    if (q.holat === 'kutmoqda' || q.holat === 'rad') return javob({ holat: q.holat }, 200, sirsiz);
    if (q.holat !== 'tasdiq') return javob({ holat: 'yoq' }, 404, sirsiz);
    const tok = 'q_' + sirYasa();
    await db.prepare("UPDATE qurilma SET tok = ?, sir = NULL, kod = NULL, holat = 'faol', oxirgi = ? WHERE id = ?").bind(await xesh(tok), hz, q.id).run();
    const h = await db.prepare('SELECT * FROM hamkor WHERE id = ?').bind(q.hamkor_id).first();
    return javob({ holat: 'faol', belgi: tok, hisob: h ? hisobKoz(h) : null }, 200, sirsiz);
  }
  // ---- brauzer xatolari (kiriş va profil yuklanmasa): sayt egasi körib, sababini topadi. Şaxsiy ma'lumot yozilmaydi.
  if (yol === '/hisob/xato' && req.method === 'POST') {
    if (!(await chegara('hx', 60, 3600))) return javob({ ok: true });
    await db.prepare('CREATE TABLE IF NOT EXISTS xato_log (id INTEGER PRIMARY KEY AUTOINCREMENT, vaqt INTEGER, joy TEXT, xato TEXT, ua TEXT)').run();
    await db.prepare('INSERT INTO xato_log (vaqt, joy, xato, ua) VALUES (?, ?, ?, ?)').bind(hz, qisq(tana.joy, 200), qisq(tana.xato, 500), qisq(req.headers.get('user-agent'), 200)).run();
    if (Math.random() < 0.05) await db.prepare('DELETE FROM xato_log WHERE vaqt < ?').bind(hz - 30 * 86400).run();
    return javob({ ok: true });
  }
  // ---- dastur: hisob ma'lumoti va çiqiş (qurilma belgisi bilan)
  const qb = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (yol === '/hisob/men' && req.method === 'GET' && qb.startsWith('q_')) {
    const k = await qurilmaKim(db, qb); if (!k) return javob({ xato: 'kirilmagan' }, 401, sirsiz);
    await foydalanishJadval(db);
    const tf = TARIF[k.q.dastur] || {}, vip = EGA(k.h), fz = await db.prepare('SELECT son FROM foydalanish WHERE hamkor_id = ? AND k = ?').bind(k.h.id, k.q.dastur).first();
    return javob({ hisob: hisobKoz(k.h), qurilma: { id: k.q.id, dastur: k.q.dastur, nom: k.q.nom },
      tarif: { limit: vip ? null : (tf.limit ?? null), ishlatildi: fz ? fz.son : null, birlik: tf.birlik || null, izoh: vip ? ['VIP — çeklanmagan', 'VIP — без ограничений'] : (await tarifIzoh(db, k.q.dastur)), vip } }, 200, sirsiz);
  }
  if (yol === '/hisob/foydalanish' && req.method === 'POST' && qb.startsWith('q_')) {   // dastur faqat sonni yuboradi (masalan, obyektlar soni) — ma'lumotning özi emas
    const k = await qurilmaKim(db, qb); if (!k) return javob({ xato: 'kirilmagan' }, 401, sirsiz);
    const x = TARIF[k.q.dastur] ? k.q.dastur : ''; if (!x) return javob({ xato: 'dastur' }, 400);
    const son = Math.max(0, Math.min(100000, Math.floor(Number(tana.son) || 0)));
    await foydalanishJadval(db);
    await db.prepare('INSERT INTO foydalanish (hamkor_id, k, son, vaqt) VALUES (?, ?, ?, ?) ON CONFLICT(hamkor_id, k) DO UPDATE SET son = excluded.son, vaqt = excluded.vaqt').bind(k.h.id, x, son, hz).run();
    const tf = TARIF[x], vip = EGA(k.h);
    return javob({ ok: true, tarif: { limit: vip ? null : tf.limit, ishlatildi: son, birlik: tf.birlik || null, izoh: vip ? ['VIP — çeklanmagan', 'VIP — без ограничений'] : (await tarifIzoh(db, x)), vip } }, 200, sirsiz);
  }
  // ---- dastur faylni (masalan, tölov grafigi .xlsx) hisobga ulangan Telegram'ga yuboradi: fayl serverda saqlanmaydi, faqat bot orqali uzatiladi
  if (yol === '/hisob/telegram-fayl' && req.method === 'POST' && qb.startsWith('q_')) {
    const k = await qurilmaKim(db, qb); if (!k) return javob({ xato: 'kirilmagan' }, 401, sirsiz);
    if (!k.h.tg_id) return javob({ xato: 'telegram-yoq' }, 409, sirsiz);
    if (!(await chegara('tgf', 30, 3600))) return javob({ xato: 'kop' }, 429, sirsiz);
    const nom = String(tana.nom || '').replace(/[\\/:*?"<>|\r\n]+/g, ' ').trim().slice(0, 120);
    if (!/\.(xlsx|docx|pdf)$/i.test(nom)) return javob({ xato: 'tur' }, 400, sirsiz);
    let bayt; try { bayt = Uint8Array.from(atob(String(tana.fayl || '')), (c) => c.charCodeAt(0)); } catch { bayt = null; }
    if (!bayt || !bayt.length || bayt.length > 5 * 1024 * 1024) return javob({ xato: 'hajm' }, 400, sirsiz);
    const izoh = String(tana.izoh || '').slice(0, 900);
    const ok = tgFayl ? await tgFayl(k.h.tg_id, nom, bayt, izoh) : false;
    return ok ? javob({ ok: true }, 200, sirsiz) : javob({ xato: 'yuborilmadi' }, 502, sirsiz);
  }
  if (yol === '/hisob/chiqish' && req.method === 'POST' && qb.startsWith('q_')) {
    const k = await qurilmaKim(db, qb); if (k) await db.prepare("UPDATE qurilma SET holat = 'yopilgan', tok = NULL WHERE id = ?").bind(k.q.id).run();
    return javob({ ok: true }, 200, sirsiz);
  }
  // ---- kabinet (sayt sessiyasi)
  const men = await kimWeb(); if (!men) return javob({ xato: 'kirilmagan' }, 401, sirsiz);
  // ---- profil: ism, pochta va rasm Google (yoki Telegram) profilidan; xizmatlar ro'yxati — yuqori burçakdagi menyu va kabinet uçun
  // ---- Google profilidan ism va rasmni yangilaş (kabinet oçilganda, kuniga bir marta jim): faqat şu hisobga ulangan Google hisobi bölsa
  if (yol === '/hisob/google-yangila' && req.method === 'POST') {
    const g = google ? await google(tana.credential) : null;
    if (!g || !men.google_sub || g.sub !== men.google_sub) return javob({ ok: false }, 200, sirsiz);
    if ((g.ism && g.ism !== men.ism) || (g.rasm && g.rasm !== men.rasm)) { await db.prepare('UPDATE hamkor SET ism = ?, rasm = ? WHERE id = ?').bind(g.ism || men.ism, g.rasm || men.rasm, men.id).run(); men.ism = g.ism || men.ism; men.rasm = g.rasm || men.rasm; }
    return javob({ ok: true, profil: profil(men) }, 200, sirsiz);
  }
  if (yol === '/hisob/xatolar' && req.method === 'GET') {
    if (!admin || !admin(men)) return javob({ xato: 'ruxsat' }, 403);
    await db.prepare('CREATE TABLE IF NOT EXISTS xato_log (id INTEGER PRIMARY KEY AUTOINCREMENT, vaqt INTEGER, joy TEXT, xato TEXT, ua TEXT)').run();
    return javob({ xatolar: (await db.prepare('SELECT * FROM xato_log ORDER BY id DESC LIMIT 100').all()).results }, 200, sirsiz);
  }
  if (yol === '/hisob/profil' && req.method === 'GET') return javob({ profil: profil(men), xizmatlar: await xizmatlarim(db, men) }, 200, sirsiz);
  if (yol === '/hisob/xizmat' && req.method === 'POST') {
    const k = XIZMATLAR[tana.k] ? tana.k : ''; if (!k) return javob({ xato: 'xizmat' }, 400);
    const yoq = tana.yoq ? 1 : 0; await tanlovJadval(db);
    await db.prepare('INSERT INTO xizmat_tanlov (hamkor_id, k, yoq) VALUES (?, ?, ?) ON CONFLICT (hamkor_id, k) DO UPDATE SET yoq = excluded.yoq').bind(men.id, k, yoq).run();
    if (k === 'katalog') { await db.prepare('UPDATE hamkor SET yashir = ? WHERE id = ?').bind(yoq ? 0 : 1, men.id).run(); men.yashir = yoq ? 0 : 1; }   // öçirilsa karta katalogdan yaşiriladi, ma'lumotlar saqlanadi
    return javob({ ok: true, xizmatlar: await xizmatlarim(db, men) }, 200, sirsiz);
  }
  // ---- dastur kirişi: foydalanuvçi saytda kirgan — kompyuter dasturi (127.0.0.1 orqali) yoki telefon ilovasi belgini darhol oladi, «Ruxsat beriş» oynasisiz
  if (yol === '/hisob/dastur/belgi' && req.method === 'POST') {
    if (!(await chegara('hd', 30, 3600))) return javob({ xato: 'kop' }, 429);
    const dastur = DASTURLAR[tana.dastur] ? tana.dastur : ''; if (!dastur) return javob({ xato: 'dastur' }, 400);
    const tok = 'q_' + sirYasa();
    const qnom = qisq(tana.nom, 60) || DASTURLAR[dastur].nom;   // şu qurilmaning avvalgi kirişlari yopiladi — «Qurilmalar»da bir xil qator köpaymasin
    await db.prepare("UPDATE qurilma SET holat = 'yopilgan', tok = NULL WHERE hamkor_id = ? AND dastur = ? AND nom = ? AND holat = 'faol'").bind(men.id, dastur, qnom).run();
    await db.prepare("INSERT INTO qurilma (hamkor_id, dastur, nom, tok, holat, yaratildi, ulandi, oxirgi) VALUES (?, ?, ?, ?, 'faol', ?, ?, ?)").bind(men.id, dastur, qisq(tana.nom, 60) || DASTURLAR[dastur].nom, await xesh(tok), hz, hz, hz).run();
    return javob({ belgi: tok, hisob: hisobKoz(men) }, 200, sirsiz);
  }
  if (yol === '/hisob/qurilma/malumot' && req.method === 'GET') {
    const q = await db.prepare("SELECT * FROM qurilma WHERE kod = ? AND holat = 'kutmoqda'").bind(String(url.searchParams.get('kod') || '').toUpperCase()).first();
    if (!q || hz - q.yaratildi > KOD_MUDDAT) return javob({ xato: 'kod' }, 404, sirsiz);
    return javob({ dastur: q.dastur, dastur_nom: DASTURLAR[q.dastur].nom, nom: q.nom }, 200, sirsiz);
  }
  if (yol === '/hisob/qurilma/tasdiq' && req.method === 'POST') {
    const q = await db.prepare("SELECT * FROM qurilma WHERE kod = ? AND holat = 'kutmoqda'").bind(String(tana.kod || '').toUpperCase()).first();
    if (!q || hz - q.yaratildi > KOD_MUDDAT) return javob({ xato: 'kod' }, 404, sirsiz);
    if (tana.rad) { await db.prepare("UPDATE qurilma SET holat = 'rad', kod = NULL WHERE id = ?").bind(q.id).run(); return javob({ ok: true, holat: 'rad' }); }
    await db.prepare("UPDATE qurilma SET holat = 'yopilgan', tok = NULL WHERE hamkor_id = ? AND dastur = ? AND nom = ? AND holat = 'faol'").bind(men.id, q.dastur, q.nom).run();   // şu qurilmaning eski kirişi yopiladi
    await db.prepare("UPDATE qurilma SET hamkor_id = ?, holat = 'tasdiq', ulandi = ? WHERE id = ?").bind(men.id, hz, q.id).run();
    return javob({ ok: true, holat: 'tasdiq', dastur_nom: DASTURLAR[q.dastur].nom });
  }
  if (yol === '/hisob/qurilmalar' && req.method === 'GET') {
    const r = await db.prepare("SELECT id, dastur, nom, ulandi, oxirgi FROM qurilma WHERE hamkor_id = ? AND holat = 'faol' ORDER BY COALESCE(oxirgi, ulandi) DESC").bind(men.id).all();
    const qur = r.results.filter((q) => !(men.chiq && (q.ulandi || 0) < men.chiq)).map((q) => ({ ...q, dastur_nom: (DASTURLAR[q.dastur] || {}).nom || q.dastur }));
    return javob({ hisob: hisobKoz(men), qurilmalar: qur, dasturlar: Object.keys(DASTURLAR).map((k) => ({ k, ...DASTURLAR[k], ulangan: qur.some((q) => q.dastur === k) })) }, 200, sirsiz);
  }
  if (yol === '/hisob/qurilma/ochir' && req.method === 'POST') {
    await db.prepare("UPDATE qurilma SET holat = 'yopilgan', tok = NULL WHERE id = ? AND hamkor_id = ?").bind(Number(tana.id || 0), men.id).run();
    return javob({ ok: true });
  }
  if (yol === '/hisob/hammasidan' && req.method === 'POST') {   // barça qurilma va brauzerlardan çiqiş (şu brauzer ham)
    await db.prepare('UPDATE hamkor SET chiq = ? WHERE id = ?').bind(hz, men.id).run();
    await db.prepare("UPDATE qurilma SET holat = 'yopilgan', tok = NULL WHERE hamkor_id = ? AND holat = 'faol'").bind(men.id).run();
    return javob({ ok: true });
  }
  return javob({ xato: 'yoq' }, 404);
}

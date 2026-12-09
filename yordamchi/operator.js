// THE HISOBCHI — operator paneli (murojaatlar navbati) uchun server qismi.
// Mijoz Telegram'dagi @TheHisobchiAloqaBot ga (keyinchalik saytdagi chatga) yozadi → murojaat navbatga tushadi →
// xodim «Qabul qilaman» bosadi → murojaat faqat unga biriktiriladi → javobi mijozga bot orqali boradi.
import { vapidOl, pushYubor } from './webpush.js';
// Xodim = hamkor jadvalidagi kabinet egasi, operator = 1 (sayt egasi belgilaydi). Sayt egasining o'zi doim operator.

const qisqa = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ' ').trim().slice(0, n);
const soniya = () => Math.floor(Date.now() / 1000);
const MANBA = { olx: 'OLX e\'loni', hhuz: 'hh.uz', insta: 'Instagram', sayt: 'Sayt', kanal: 'Telegram kanal', youtube: 'YouTube', google: 'Google', uybor: 'Uybor' };
export const manbaNomi = (m) => MANBA[m] || (m ? m : '');

let tayyor = false;
export async function opJadval(db) {
  if (tayyor) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS mur (
      id INTEGER PRIMARY KEY AUTOINCREMENT, kanal TEXT NOT NULL, mijoz TEXT NOT NULL, ism TEXT, user TEXT, manba TEXT,
      holat TEXT NOT NULL DEFAULT 'navbat', op_id INTEGER, ochildi INTEGER NOT NULL, qabul INTEGER, yopildi INTEGER,
      oxirgi INTEGER NOT NULL, oxirgi_matn TEXT, oqilmagan INTEGER NOT NULL DEFAULT 0, baho INTEGER, eslatma TEXT)`),
    db.prepare('CREATE INDEX IF NOT EXISTS mur_holat ON mur (holat, oxirgi)'),
    db.prepare('CREATE INDEX IF NOT EXISTS mur_mijoz ON mur (kanal, mijoz, holat)'),
    db.prepare(`CREATE TABLE IF NOT EXISTS mxabar (
      id INTEGER PRIMARY KEY AUTOINCREMENT, mur_id INTEGER NOT NULL, kim TEXT NOT NULL, op_id INTEGER,
      matn TEXT, fayl TEXT, vaqt INTEGER NOT NULL, tg_msg INTEGER)`),
    db.prepare('CREATE INDEX IF NOT EXISTS mxabar_mur ON mxabar (mur_id, id)'),
    db.prepare('CREATE TABLE IF NOT EXISTS op_push (endpoint TEXT PRIMARY KEY, op_id INTEGER NOT NULL, p256dh TEXT NOT NULL, auth TEXT NOT NULL, vaqt INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)'),
  ]);
  const r = await db.prepare('PRAGMA table_info(hamkor)').all(); const bor = new Set((r.results || []).map((c) => c.name));
  for (const [u, t] of [['operator', 'INTEGER'], ['op_ism', 'TEXT'], ['op_korindi', 'INTEGER']]) if (!bor.has(u)) await db.prepare(`ALTER TABLE hamkor ADD COLUMN ${u} ${t}`).run();
  tayyor = true;
}

// Telegram xabaridan matn va fayl ma'lumoti
export function xabarMazmuni(m) {
  const matn = qisqa(m.text || m.caption || '', 4000);
  let fayl = null;
  if (m.photo && m.photo.length) fayl = { tur: 'rasm', id: m.photo[m.photo.length - 1].file_id };
  else if (m.document) fayl = { tur: 'hujjat', id: m.document.file_id, nom: qisqa(m.document.file_name, 120) };
  else if (m.voice) fayl = { tur: 'ovoz', id: m.voice.file_id, sek: m.voice.duration || 0 };
  else if (m.audio) fayl = { tur: 'audio', id: m.audio.file_id, nom: qisqa(m.audio.file_name || m.audio.title, 120) };
  else if (m.video) fayl = { tur: 'video', id: m.video.file_id };
  else if (m.video_note) fayl = { tur: 'video', id: m.video_note.file_id };
  else if (m.sticker) fayl = { tur: 'stiker', id: m.sticker.file_id, emoji: m.sticker.emoji || '' };
  else if (m.contact) return { matn: '📞 ' + qisqa([m.contact.first_name, m.contact.phone_number].filter(Boolean).join(' '), 200), fayl: null };
  else if (m.location) return { matn: `📍 https://maps.google.com/?q=${m.location.latitude},${m.location.longitude}`, fayl: null };
  return { matn, fayl };
}
const FAYL_YOZUV = { rasm: '🖼 Rasm', hujjat: '📎 Hujjat', ovoz: '🎤 Ovozli xabar', audio: '🎵 Audio', video: '🎬 Video', stiker: 'Stiker' };
const korinish = (matn, fayl) => matn || (fayl ? FAYL_YOZUV[fayl.tur] || 'Fayl' : '');

// Mijozdan kelgan xabarni yozib qo'yish: ochiq murojaat bo'lsa unga, bo'lmasa yangisi (navbatga)
export async function mijozYozdi(db, { kanal, mijoz, ism, user, manba, matn, fayl, tg_msg }) {
  await opJadval(db);
  const t = soniya();
  let m = await db.prepare("SELECT id, holat, op_id FROM mur WHERE kanal = ? AND mijoz = ? AND holat <> 'yopildi' ORDER BY id DESC LIMIT 1").bind(kanal, String(mijoz)).first();
  let yangi = false;
  if (!m) {
    await db.prepare("INSERT INTO mur (kanal, mijoz, ism, user, manba, holat, ochildi, oxirgi) VALUES (?, ?, ?, ?, ?, 'navbat', ?, ?)").bind(kanal, String(mijoz), ism || '', user || '', manba || '', t, t).run();
    m = await db.prepare("SELECT id, holat, op_id FROM mur WHERE kanal = ? AND mijoz = ? AND holat = 'navbat' ORDER BY id DESC LIMIT 1").bind(kanal, String(mijoz)).first();
    yangi = true;
  }
  await db.batch([
    db.prepare("INSERT INTO mxabar (mur_id, kim, matn, fayl, vaqt, tg_msg) VALUES (?, 'mijoz', ?, ?, ?, ?)").bind(m.id, matn || '', fayl ? JSON.stringify(fayl) : null, t, tg_msg || null),
    db.prepare('UPDATE mur SET oxirgi = ?, oxirgi_matn = ?, oqilmagan = oqilmagan + 1, ism = ?, user = ? WHERE id = ?').bind(t, qisqa(korinish(matn, fayl), 200), ism || '', user || '', m.id),
  ]);
  // bildirişnoma: yangi murojaat — hamma xodimlarga; ochiq suhbatdagi xabar — faqat biriktirilgan xodimga
  try {
    const qisqaMatn = qisqa(korinish(matn, fayl), 140), kim = ism || 'Mijoz';
    if (yangi) await pushTarqat(db, null, { sarlavha: 'Yangi murojaat', matn: `${kim}: ${qisqaMatn}`, url: `/operator.html#m${m.id}`, tag: `mur-${m.id}` });
    else if (m.holat === 'jarayon' && m.op_id) await pushTarqat(db, [m.op_id], { sarlavha: `${kim} yozdi`, matn: qisqaMatn, url: `/operator.html#m${m.id}`, tag: `mur-${m.id}` });
  } catch (e) { console.log('push', e && e.message); }
  return { id: m.id, yangi };
}

// Bildirişnomani xodimlarning qurilmalariga tarqatiş (opIds = null — barcha xodimlar va sayt egasi)
export async function pushTarqat(db, opIds, malumot) {
  await opJadval(db);
  const r = opIds
    ? await db.prepare(`SELECT * FROM op_push WHERE op_id IN (${opIds.map(() => '?').join(',')})`).bind(...opIds).all()
    : await db.prepare('SELECT op_push.* FROM op_push JOIN hamkor ON hamkor.id = op_push.op_id WHERE hamkor.operator = 1 OR hamkor.egasi = 1').all();
  const obunalar = r.results || []; if (!obunalar.length) return 0;
  const vapid = await vapidOl(db); let ok = 0;
  await Promise.all(obunalar.map(async (o) => {
    const n = await pushYubor(vapid, o, malumot);
    if (n === 'eskirgan') await db.prepare('DELETE FROM op_push WHERE endpoint = ?').bind(o.endpoint).run();
    if (n === 'ok') ok++;
  }));
  return ok;
}

// Xodim (yoki sayt egasi Telegram orqali) javob berganini yozib qo'yish
export async function opYozdi(db, murId, opId, matn, fayl, tgMsg) {
  const t = soniya();
  await db.batch([
    db.prepare("INSERT INTO mxabar (mur_id, kim, op_id, matn, fayl, vaqt, tg_msg) VALUES (?, 'op', ?, ?, ?, ?, ?)").bind(murId, opId || null, matn || '', fayl ? JSON.stringify(fayl) : null, t, tgMsg || null),
    db.prepare('UPDATE mur SET oxirgi = ?, oxirgi_matn = ?, oqilmagan = 0 WHERE id = ?').bind(t, qisqa(korinish(matn, fayl), 200), murId),
  ]);
}
async function tizimYoz(db, murId, matn) { await db.prepare("INSERT INTO mxabar (mur_id, kim, matn, vaqt) VALUES (?, 'tizim', ?, ?)").bind(murId, matn, soniya()).run(); }

const opNomi = (h) => (h && (h.op_ism || h.nom || (h.tg_user ? '@' + h.tg_user : '') || h.email)) || 'Xodim';
const qator = (r, ops) => ({
  id: r.id, kanal: r.kanal, ism: r.ism || 'Mijoz', user: r.user || '', manba: r.manba || '', manba_nomi: manbaNomi(r.manba),
  holat: r.holat, op_id: r.op_id || null, op: r.op_id ? (ops[r.op_id] || 'Xodim') : '', ochildi: r.ochildi, qabul: r.qabul || null, yopildi: r.yopildi || null,
  oxirgi: r.oxirgi, oxirgi_matn: r.oxirgi_matn || '', oqilmagan: r.oqilmagan || 0, baho: r.baho || null,
});
async function opXarita(db) {
  const r = await db.prepare('SELECT id, op_ism, nom, tg_user, email FROM hamkor WHERE operator = 1 OR egasi = 1').all(); const o = {};
  for (const h of r.results || []) o[h.id] = opNomi(h); return o;
}

// Operator API. Qaytaradi: Response yoki null (bu yo'l emas)
// yuborish(chat_id, matn) → { ok, message_id, xato } — Telegram'ga yuboruvchi (worker beradi)
export async function opYol({ yol, req, url, tana, men, admin, db, javob, yuborish, faylOl }) {
  if (!yol.startsWith('/op/')) return null;
  await opJadval(db);
  const ega = admin(men), xodim = ega || men.operator === 1;
  if (!xodim) return javob({ xato: 'ruxsat-yoq' }, 403);
  const t = soniya();
  if (!men.op_korindi || t - men.op_korindi > 30) await db.prepare('UPDATE hamkor SET op_korindi = ? WHERE id = ?').bind(t, men.id).run();
  const ol = async (id) => db.prepare('SELECT * FROM mur WHERE id = ?').bind(Number(id || 0)).first();
  const meniki = (m) => m && (m.op_id === men.id || ega);

  // umumiy holat: hisoblagichlar, men kimman, xodimlar ro'yxati
  if (yol === '/op/holat' && req.method === 'GET') {
    const n = async (q, ...a) => (((await db.prepare(q).bind(...a).first()) || {}).n || 0);
    const ops = await db.prepare('SELECT id, op_ism, nom, tg_user, email, op_korindi, egasi FROM hamkor WHERE operator = 1 OR egasi = 1 ORDER BY egasi DESC, id').all();
    return javob({
      men: { id: men.id, ism: opNomi(men), ega },
      navbat: await n("SELECT COUNT(*) n FROM mur WHERE holat = 'navbat'"),
      meniki: await n("SELECT COUNT(*) n FROM mur WHERE holat = 'jarayon' AND op_id = ?", men.id),
      oqilmagan: await n("SELECT COALESCE(SUM(oqilmagan), 0) n FROM mur WHERE holat = 'jarayon' AND op_id = ?", men.id),
      xodimlar: (ops.results || []).map((h) => ({ id: h.id, ism: opNomi(h), onlayn: !!h.op_korindi && t - h.op_korindi < 90, ega: !!h.egasi })),
    }, 200, { 'cache-control': 'no-store' });
  }
  // ro'yxat: navbat | meniki | yopilgan | hammasi (faqat ega); kanal bo'yicha saralash
  if (yol === '/op/royxat' && req.method === 'GET') {
    const tur = url.searchParams.get('tur') || 'meniki', kanal = url.searchParams.get('kanal') || '';
    let q = 'SELECT * FROM mur WHERE ', a = [];
    if (tur === 'navbat') q += "holat = 'navbat'";
    else if (tur === 'yopilgan') { q += "holat = 'yopildi'"; if (!ega) { q += ' AND op_id = ?'; a.push(men.id); } }
    else if (tur === 'hammasi' && ega) q += "holat = 'jarayon'";
    else { q += "holat = 'jarayon' AND op_id = ?"; a.push(men.id); }
    if (['tg', 'sayt', 'insta'].includes(kanal)) { q += ' AND kanal = ?'; a.push(kanal); }
    q += tur === 'navbat' ? ' ORDER BY ochildi ASC LIMIT 300' : ' ORDER BY oxirgi DESC LIMIT 300';
    const r = await db.prepare(q).bind(...a).all(), ops = await opXarita(db);
    return javob({ royxat: (r.results || []).map((x) => qator(x, ops)), hozir: t }, 200, { 'cache-control': 'no-store' });
  }
  // bitta murojaat: xabarlar (dan = shu id dan keyingilari — har 3 soniyada so'rash uchun)
  if (yol === '/op/mur' && req.method === 'GET') {
    const m = await ol(url.searchParams.get('id')); if (!m) return javob({ xato: 'topilmadi' }, 404);
    if (m.holat !== 'navbat' && !meniki(m)) return javob({ xato: 'boshqa-xodimda' }, 403);
    const dan = Number(url.searchParams.get('dan') || 0);
    const x = await db.prepare('SELECT id, kim, op_id, matn, fayl, vaqt FROM mxabar WHERE mur_id = ? AND id > ? ORDER BY id LIMIT 500').bind(m.id, dan).all();
    if (m.op_id === men.id && m.oqilmagan) await db.prepare('UPDATE mur SET oqilmagan = 0 WHERE id = ?').bind(m.id).run();
    const ops = await opXarita(db);
    const oldin = await db.prepare("SELECT id, ochildi, yopildi, oxirgi_matn, baho FROM mur WHERE kanal = ? AND mijoz = ? AND id <> ? ORDER BY id DESC LIMIT 10").bind(m.kanal, m.mijoz, m.id).all();
    return javob({
      mur: { ...qator(m, ops), eslatma: m.eslatma || '' },
      xabarlar: (x.results || []).map((r) => ({ id: r.id, kim: r.kim, op: r.op_id ? (ops[r.op_id] || 'Xodim') : '', matn: r.matn || '', fayl: r.fayl ? (() => { try { const f = JSON.parse(r.fayl); return { tur: f.tur, nom: f.nom || '', sek: f.sek || 0 }; } catch (e) { return null; } })() : null, vaqt: r.vaqt })),
      oldingi: oldin.results || [],
    }, 200, { 'cache-control': 'no-store' });
  }
  // qabul qilish: faqat navbatdagi murojaatni, birinchi bosgan oladi
  if (yol === '/op/qabul' && req.method === 'POST') {
    const id = Number(tana.id || 0);
    const r = await db.prepare("UPDATE mur SET holat = 'jarayon', op_id = ?, qabul = ? WHERE id = ? AND holat = 'navbat'").bind(men.id, t, id).run();
    const ozgardi = r && r.meta ? r.meta.changes : (r && r.changes);
    if (!ozgardi) { const m = await ol(id); return javob({ xato: m && m.op_id ? 'band' : 'topilmadi', op: m && m.op_id ? (await opXarita(db))[m.op_id] : '' }, 409); }
    await tizimYoz(db, id, `${opNomi(men)} qabul qildi`);
    return javob({ ok: true });
  }
  // javob yozish: faqat o'ziga biriktirilgan murojaatga
  if (yol === '/op/yoz' && req.method === 'POST') {
    const m = await ol(tana.id); if (!m) return javob({ xato: 'topilmadi' }, 404);
    if (m.holat !== 'jarayon' || !meniki(m)) return javob({ xato: m.holat === 'navbat' ? 'avval-qabul' : 'boshqa-xodimda' }, 403);
    const matn = qisqa(tana.matn, 4000); if (!matn) return javob({ xato: 'bosh' }, 400);
    const y = await yuborish(m, matn);
    if (!y.ok) return javob({ xato: 'yuborilmadi', sabab: y.xato || '' }, 502);
    await opYozdi(db, m.id, men.id, matn, null, y.message_id);
    return javob({ ok: true });
  }
  if (yol === '/op/eslatma' && req.method === 'POST') {
    const m = await ol(tana.id); if (!meniki(m)) return javob({ xato: 'ruxsat-yoq' }, 403);
    await db.prepare('UPDATE mur SET eslatma = ? WHERE id = ?').bind(qisqa(tana.matn, 2000), m.id).run(); return javob({ ok: true });
  }
  if (yol === '/op/otkaz' && req.method === 'POST') {   // boshqa xodimga o'tkazish yoki navbatga qaytarish (kimga = 0)
    const m = await ol(tana.id); if (!m || m.holat !== 'jarayon' || !meniki(m)) return javob({ xato: 'ruxsat-yoq' }, 403);
    const kimga = Number(tana.kimga || 0);
    if (!kimga) { await db.prepare("UPDATE mur SET holat = 'navbat', op_id = NULL, qabul = NULL WHERE id = ?").bind(m.id).run(); await tizimYoz(db, m.id, `${opNomi(men)} navbatga qaytardi`); return javob({ ok: true }); }
    const h = await db.prepare('SELECT * FROM hamkor WHERE id = ? AND (operator = 1 OR egasi = 1)').bind(kimga).first(); if (!h) return javob({ xato: 'xodim-yoq' }, 400);
    await db.prepare('UPDATE mur SET op_id = ?, qabul = ? WHERE id = ?').bind(h.id, t, m.id).run();
    await tizimYoz(db, m.id, `${opNomi(men)} → ${opNomi(h)} ga o'tkazdi`);
    try { await pushTarqat(db, [h.id], { sarlavha: 'Sizga suhbat ötkazildi', matn: `${opNomi(men)}: ${m.ism || 'Mijoz'}`, url: `/operator.html#m${m.id}`, tag: `mur-${m.id}` }); } catch (e) {}
    return javob({ ok: true });
  }
  if (yol === '/op/yop' && req.method === 'POST') {
    const m = await ol(tana.id); if (!m || m.holat === 'yopildi' || !(meniki(m) || (ega && m.holat === 'navbat'))) return javob({ xato: 'ruxsat-yoq' }, 403);
    await db.prepare("UPDATE mur SET holat = 'yopildi', yopildi = ?, oqilmagan = 0, op_id = COALESCE(op_id, ?) WHERE id = ?").bind(t, men.id, m.id).run();
    await tizimYoz(db, m.id, `${opNomi(men)} suhbatni yopdi`);
    if (tana.baho !== false) await yuborish(m, null, { baho: m.id });
    return javob({ ok: true });
  }
  // suhbatni butunlay o'chirish — faqat sayt egasi (Bratan talabi, 2026-12-10); xodimlar o'chira olmaydi
  if (yol === '/op/ochir' && req.method === 'POST') {
    if (!ega) return javob({ xato: 'ruxsat-yoq' }, 403);
    const m = await ol(tana.id); if (!m) return javob({ xato: 'topilmadi' }, 404);
    await db.batch([db.prepare('DELETE FROM mxabar WHERE mur_id = ?').bind(m.id), db.prepare('DELETE FROM mur WHERE id = ?').bind(m.id)]);
    return javob({ ok: true });
  }
  // fayl (rasm, hujjat, ovoz): Telegram'dan olib beriladi — kalit brauzerga chiqmaydi
  if (yol === '/op/fayl' && req.method === 'GET') {
    const x = await db.prepare('SELECT mxabar.fayl, mur.op_id, mur.holat FROM mxabar JOIN mur ON mur.id = mxabar.mur_id WHERE mxabar.id = ?').bind(Number(url.searchParams.get('id') || 0)).first();
    if (!x || !x.fayl || (x.holat !== 'navbat' && !(x.op_id === men.id || ega))) return javob({ xato: 'topilmadi' }, 404);
    let f; try { f = JSON.parse(x.fayl); } catch (e) { return javob({ xato: 'topilmadi' }, 404); }
    return faylOl(f);
  }
  // bildirişnoma obunasi (telefon yoki kompyuter brauzeri)
  if (yol === '/op/push/kalit' && req.method === 'GET') return javob({ kalit: (await vapidOl(db)).ochiq });
  if (yol === '/op/push/obuna' && req.method === 'POST') {
    const e = String(tana.endpoint || ''), k = tana.keys || {};
    if (!/^https:\/\/[^\s]{10,800}$/.test(e) || !k.p256dh || !k.auth || String(k.p256dh).length > 200 || String(k.auth).length > 100) return javob({ xato: 'obuna' }, 400);
    await db.prepare('INSERT INTO op_push (endpoint, op_id, p256dh, auth, vaqt) VALUES (?, ?, ?, ?, ?) ON CONFLICT(endpoint) DO UPDATE SET op_id = excluded.op_id, p256dh = excluded.p256dh, auth = excluded.auth, vaqt = excluded.vaqt').bind(e, men.id, String(k.p256dh), String(k.auth), t).run();
    return javob({ ok: true });
  }
  if (yol === '/op/push/ochir' && req.method === 'POST') { await db.prepare('DELETE FROM op_push WHERE endpoint = ? AND op_id = ?').bind(String(tana.endpoint || ''), men.id).run(); return javob({ ok: true }); }
  if (yol === '/op/push/sinov' && req.method === 'POST') {
    const n = await pushTarqat(db, [men.id], { sarlavha: 'THE HISOBCHI Operator', matn: 'Sinov xabari: bildirişnomalar işlayapti ✓', url: '/operator.html', tag: 'sinov' });
    return javob({ ok: n > 0, soni: n });
  }
  // sayt egasi: xodim qo'shish / olib tashlash / ismini belgilash
  if (yol === '/op/xodim' && req.method === 'POST') {
    if (!ega) return javob({ xato: 'ruxsat-yoq' }, 403);
    const id = Number(tana.id || 0); const h = await db.prepare('SELECT * FROM hamkor WHERE id = ?').bind(id).first(); if (!h) return javob({ xato: 'topilmadi' }, 404);
    await db.prepare('UPDATE hamkor SET operator = ?, op_ism = ? WHERE id = ?').bind(tana.operator ? 1 : 0, qisqa(tana.ism, 60) || h.op_ism || null, id).run();
    if (!tana.operator) { await db.prepare("UPDATE mur SET holat = 'navbat', op_id = NULL, qabul = NULL WHERE holat = 'jarayon' AND op_id = ?").bind(id).run(); await db.prepare('DELETE FROM op_push WHERE op_id = ?').bind(id).run(); }   // ketgan xodimning suhbatlari navbatga qaytadi
    return javob({ ok: true });
  }
  if (yol === '/op/nomzodlar' && req.method === 'GET') {   // xodim qilish uchun: saytga kirgan foydalanuvchilar
    if (!ega) return javob({ xato: 'ruxsat-yoq' }, 403);
    const r = await db.prepare('SELECT id, nom, op_ism, tg_user, email, operator, egasi FROM hamkor ORDER BY operator DESC, id DESC LIMIT 500').all();
    return javob({ royxat: (r.results || []).map((h) => ({ id: h.id, ism: opNomi(h), tg_user: h.tg_user || '', email: h.email || '', operator: !!h.operator || !!h.egasi, ega: !!h.egasi })) });
  }
  if (yol === '/op/hisobot' && req.method === 'GET') {   // sayt egasi: kim nechta, o'rtacha kutish, baholar, manbalar (30 kun)
    if (!ega) return javob({ xato: 'ruxsat-yoq' }, 403);
    const dan = t - 30 * 86400, ops = await opXarita(db);
    const x = await db.prepare('SELECT op_id, COUNT(*) soni, AVG(qabul - ochildi) kutish, AVG(baho) baho FROM mur WHERE ochildi >= ? AND op_id IS NOT NULL GROUP BY op_id').bind(dan).all();
    const mb = await db.prepare("SELECT COALESCE(NULLIF(manba, ''), kanal) manba, COUNT(*) soni FROM mur WHERE ochildi >= ? GROUP BY 1 ORDER BY 2 DESC").bind(dan).all();
    return javob({
      xodimlar: (x.results || []).map((r) => ({ ism: ops[r.op_id] || 'Xodim', soni: r.soni, kutish_daq: r.kutish ? Math.round(r.kutish / 60) : null, baho: r.baho ? Math.round(r.baho * 10) / 10 : null })),
      manbalar: (mb.results || []).map((r) => ({ manba: manbaNomi(r.manba) || r.manba, soni: r.soni })),
    });
  }
  return javob({ xato: 'topilmadi' }, 404);
}

// Mijoz bahosi (suhbat yopilgach yuborilgan tugmalardan)
export async function bahoQoy(db, murId, baho) {
  await opJadval(db);
  const b = Math.max(1, Math.min(5, Number(baho) || 0));
  const r = await db.prepare("UPDATE mur SET baho = ? WHERE id = ? AND holat = 'yopildi' AND baho IS NULL").bind(b, Number(murId)).run();
  return !!(r && r.meta ? r.meta.changes : (r && r.changes));
}

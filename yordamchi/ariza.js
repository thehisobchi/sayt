// THE HISOBCHI — mijoz arizalari va hamkor hamyoni (Bratan bilan kelishilgan, 2026-12-10).
// Mijoz saytda ariza qoldiradi → raqamini kabinet boti orqali tasdiqlaydi → operator ko'rib chiqib chiqaradi →
// shu yo'nalishdagi hamkorlarga Telegram'da xabar boradi (mijoz raqamisiz) → hamkor «Ochish» bosadi →
// hamyonidan narx yechiladi (yangi hamkorga dastlabki bir nechtasi bepul) → mijoz ismi va raqami ko'rinadi.
// Bitta arizani ko'pi bilan ARIZA_OCHISH ta hamkor ochadi; ariza 7 kundan keyin yopiladi; mijoz raqami 90 kundan keyin o'chiriladi.

export const ARIZA_NARX = 15000, ARIZA_OCHISH = 3, ARIZA_BEPUL = 10;   // boshlang'ich davr imtiyozi (Bratan qarori, 2026-12-12; avval 3)
export const ARIZA_MUDDAT = 7 * 86400, ARIZA_TEL_SAQLASH = 90 * 86400, ARIZA_KOD_MUDDAT = 1800;
export const KORXONA = { yatt: 'YaTT', mchj: 'MChJ', jismoniy: 'Jismoniy shaxs', boshqa: 'Boshqa' };
const qisqa = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const soniya = () => Math.floor(Date.now() / 1000);
const ozgardi = (r) => Number((r && r.meta && r.meta.changes) ?? (r && r.changes) ?? 0);

let tayyor = false;
export async function arizaJadval(db) {
  if (tayyor) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS ariza (
      id INTEGER PRIMARY KEY AUTOINCREMENT, kod TEXT UNIQUE, yonalish TEXT NOT NULL, korxona TEXT, hudud TEXT, onlayn INTEGER NOT NULL DEFAULT 0,
      izoh TEXT, muddat TEXT, byudjet INTEGER, ism TEXT, telefon TEXT, tg_id TEXT,
      holat TEXT NOT NULL DEFAULT 'tasdiqlanmagan', sabab TEXT, yaratildi INTEGER NOT NULL, chiqdi INTEGER, yopildi INTEGER)`),
    db.prepare('CREATE INDEX IF NOT EXISTS ariza_holat ON ariza (holat, yonalish, chiqdi)'),
    db.prepare(`CREATE TABLE IF NOT EXISTS ariza_ochish (
      id INTEGER PRIMARY KEY AUTOINCREMENT, ariza_id INTEGER NOT NULL, hamkor_id INTEGER NOT NULL, narx INTEGER NOT NULL DEFAULT 0,
      vaqt INTEGER NOT NULL, shikoyat TEXT, shikoyat_holat TEXT, UNIQUE (ariza_id, hamkor_id))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS hamyon (
      id INTEGER PRIMARY KEY AUTOINCREMENT, hamkor_id INTEGER NOT NULL, summa INTEGER NOT NULL, tur TEXT NOT NULL, izoh TEXT, vaqt INTEGER NOT NULL)`),
    db.prepare('CREATE INDEX IF NOT EXISTS hamyon_h ON hamyon (hamkor_id, id)'),
  ]);
  const r = await db.prepare('PRAGMA table_info(hamkor)').all(); const bor = new Set((r.results || []).map((c) => c.name));
  if (!bor.has('balans')) await db.prepare('ALTER TABLE hamkor ADD COLUMN balans INTEGER NOT NULL DEFAULT 0').run();
  if (!bor.has('bepul')) await db.prepare(`ALTER TABLE hamkor ADD COLUMN bepul INTEGER NOT NULL DEFAULT ${ARIZA_BEPUL}`).run();
  // bir martalik: bepul arizalar 3 → 10 (2026-12-12) — sozlama ham, hamkorlarning shu oydagi qoldig'i ham
  await db.prepare('CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)').run();
  if (!(await db.prepare("SELECT v FROM sozlama WHERE k = 'bepul_10'").first())) await db.batch([
    db.prepare("INSERT INTO sozlama (k, v) VALUES ('ariza_bepul', '10') ON CONFLICT(k) DO UPDATE SET v = excluded.v"),
    db.prepare('UPDATE hamkor SET bepul = 10 WHERE bepul < 10'),
    db.prepare("INSERT INTO sozlama (k, v) VALUES ('bepul_10', '1') ON CONFLICT(k) DO NOTHING"),
  ]);
  tayyor = true;
}

// mijoz to'ldirgan arizani tozalash; xato bo'lsa null
export function arizaTozala(b, XIZMAT) {
  const y = String(b.yonalish || ''); if (!XIZMAT.includes(y)) return null;
  const izoh = qisqa(b.izoh, 600), ism = qisqa(b.ism, 60);
  if (izoh.length < 10 || ism.length < 2) return null;
  const byudjet = Math.round(Number(String(b.byudjet ?? '').replace(/[^0-9]/g, '')) / 1000) * 1000;
  return { yonalish: y, korxona: KORXONA[b.korxona] ? b.korxona : 'boshqa', hudud: qisqa(b.hudud, 60), onlayn: b.onlayn ? 1 : 0,
    izoh, muddat: qisqa(b.muddat, 60), byudjet: byudjet >= 10000 && byudjet <= 1e10 ? byudjet : null, ism };
}

// hamkorga ko'rinadigan qism; ochgan bo'lsa — ism va telefon ham
export function arizaKoz(a, ochilgan, ochishSoni) {
  const o = { id: a.id, yonalish: a.yonalish, korxona: KORXONA[a.korxona] || '', hudud: a.hudud || '', onlayn: !!a.onlayn, izoh: a.izoh || '', muddat: a.muddat || '',
    byudjet: a.byudjet || 0, chiqdi: (a.chiqdi || 0) * 1000, holat: a.holat, joy: Math.max(0, ARIZA_OCHISH - (ochishSoni || 0)), ochilgan: !!ochilgan };
  if (ochilgan) { o.ism = a.ism || ''; o.telefon = a.telefon || ''; }
  return o;
}
export const arizaMatn = (a, sayt) => `🆕 Yangi ariza №${a.id}\n${KORXONA[a.korxona] || ''}${a.hudud ? ' · ' + a.hudud : ''}${a.onlayn ? ' · onlayn ham bo‘ladi' : ''}\n\n${a.izoh}${a.muddat ? '\n\nMuddat: ' + a.muddat : ''}${a.byudjet ? '\nByudjet: ' + Number(a.byudjet).toLocaleString('ru-RU').replace(/ /g, ' ') + ' so‘m' : ''}\n\nMijoz bilan bog‘lanish uchun arizani oching. Ko‘pi bilan ${ARIZA_OCHISH} ta mutaxassis ochishi mumkin.\n${sayt}/kabinet.html#arizalar`;

// hamkor arizani ochadi: navbat — joy bor-yo'qligi, keyin to'lov (egasi bepul; bepul ochishlar; balans)
export async function arizaOch(db, h, arizaId, narx = ARIZA_NARX) {
  await arizaJadval(db);
  const a = await db.prepare('SELECT * FROM ariza WHERE id = ?').bind(arizaId).first();
  if (!a) return { xato: 'topilmadi' };
  const xz = JSON.parse(h.xizmatlar || '[]');
  if (!h.egasi && (h.holat !== 'tasdiq' || !xz.includes(a.yonalish))) return { xato: 'yonalish' };
  const bor = await db.prepare('SELECT id FROM ariza_ochish WHERE ariza_id = ? AND hamkor_id = ?').bind(a.id, h.id).first();
  if (bor) return { ok: true, ariza: arizaKoz(a, true, 0), avval: true };
  if (a.holat !== 'ochiq' || soniya() - (a.chiqdi || 0) > ARIZA_MUDDAT) return { xato: 'yopilgan' };
  const hz = soniya();
  // joyni egallash (joy qolgan bo'lsagina yoziladi)
  const r = await db.prepare(`INSERT INTO ariza_ochish (ariza_id, hamkor_id, narx, vaqt) SELECT ?, ?, 0, ? WHERE (SELECT COUNT(*) FROM ariza_ochish WHERE ariza_id = ?) < ?`).bind(a.id, h.id, hz, a.id, ARIZA_OCHISH).run();
  if (!ozgardi(r)) return { xato: 'joy-yoq' };
  let tolov = 0, tur = '';
  if (h.egasi) tur = 'egasi';
  else if (ozgardi(await db.prepare('UPDATE hamkor SET bepul = bepul - 1 WHERE id = ? AND bepul > 0').bind(h.id).run())) tur = 'bepul';
  else if (ozgardi(await db.prepare('UPDATE hamkor SET balans = balans - ? WHERE id = ? AND balans >= ?').bind(narx, h.id, narx).run())) { tur = 'balans'; tolov = narx; }
  else { await db.prepare('DELETE FROM ariza_ochish WHERE ariza_id = ? AND hamkor_id = ?').bind(a.id, h.id).run(); return { xato: 'balans', kerak: narx }; }
  await db.prepare('UPDATE ariza_ochish SET narx = ? WHERE ariza_id = ? AND hamkor_id = ?').bind(tolov, a.id, h.id).run();
  if (tolov) await db.prepare('INSERT INTO hamyon (hamkor_id, summa, tur, izoh, vaqt) VALUES (?, ?, ?, ?, ?)').bind(h.id, -tolov, 'ariza', `Ariza №${a.id}`, hz).run();
  const soni = ((await db.prepare('SELECT COUNT(*) n FROM ariza_ochish WHERE ariza_id = ?').bind(a.id).first()) || {}).n || 0;
  if (soni >= ARIZA_OCHISH) await db.prepare("UPDATE ariza SET holat = 'yopildi', yopildi = ? WHERE id = ? AND holat = 'ochiq'").bind(hz, a.id).run();
  return { ok: true, tur, tolov, ariza: arizaKoz({ ...a, holat: soni >= ARIZA_OCHISH ? 'yopildi' : a.holat }, true, soni) };
}

export async function hamyonQosh(db, hamkorId, summa, tur, izoh) {
  await arizaJadval(db);
  await db.batch([
    db.prepare('UPDATE hamkor SET balans = balans + ? WHERE id = ?').bind(summa, hamkorId),
    db.prepare('INSERT INTO hamyon (hamkor_id, summa, tur, izoh, vaqt) VALUES (?, ?, ?, ?, ?)').bind(hamkorId, summa, tur, qisqa(izoh, 120), soniya()),
  ]);
}

// har oyning 1-sanasida (birinchi kunlik ishga tushishda) har bir hamkorning bepul ochishlari soni sozlamadagi songa tiklanadi; qolgani keyingi oyga o'tmaydi
export async function bepulSoni(db) { try { const v = await db.prepare("SELECT v FROM sozlama WHERE k = 'ariza_bepul'").first(); const n = v ? Number(v.v) : ARIZA_BEPUL; return Number.isFinite(n) && n >= 0 && n <= 50 ? n : ARIZA_BEPUL; } catch (e) { return ARIZA_BEPUL; } }
export async function oylikBepul(db, hz = soniya()) {
  await db.prepare('CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)').run();
  const oy = new Date((hz + 5 * 3600) * 1000).toISOString().slice(0, 7);   // Toshkent vaqti bo'yicha oy
  const v = await db.prepare("SELECT v FROM sozlama WHERE k = 'bepul_oy'").first();
  if (v && v.v === oy) return false;
  const n = await bepulSoni(db);
  if (v) await db.prepare('UPDATE hamkor SET bepul = ?').bind(n).run();   // birinchi marta (joriy etilgan kuni) — faqat belgi qo'yiladi
  await db.prepare("INSERT INTO sozlama (k, v) VALUES ('bepul_oy', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(oy).run();
  return !!v;
}
// har kuni: muddati o'tgan arizalarni yopish, tasdiqlanmaganlarni va eski mijoz raqamlarini o'chirish
export async function arizaTozalash(db, hz = soniya()) {
  await arizaJadval(db); await oylikBepul(db, hz);
  await db.prepare("UPDATE ariza SET holat = 'yopildi', yopildi = ? WHERE holat = 'ochiq' AND chiqdi < ?").bind(hz, hz - ARIZA_MUDDAT).run();
  await db.prepare("DELETE FROM ariza WHERE holat = 'tasdiqlanmagan' AND yaratildi < ?").bind(hz - 86400).run();
  await db.prepare('UPDATE ariza SET telefon = NULL, ism = NULL, tg_id = NULL WHERE yaratildi < ? AND telefon IS NOT NULL').bind(hz - ARIZA_TEL_SAQLASH).run();
}

// ---- HTTP yo'llari. ochiq = kirishsiz; men = kirgan hamkor (bo'lmasa null)
export async function arizaYol(c) {
  const { yol, req, url, tana, db, javob, men, admin, XIZMAT, chegara, botNomi, tgYoz, egagaYoz, sayt } = c;
  const mijozBot = c.mijozBot || botNomi;   // mijoz arizasi mijozlar boti (@TheHisobchiAloqaBot) orqali tasdiqlanadi
  if (!yol.startsWith('/ariza') && !yol.startsWith('/admin/ariza') && !yol.startsWith('/hamyon') && yol !== '/admin/hamyon') return null;
  await arizaJadval(db);
  const hz = soniya();
  // mijoz: ariza yuborish → bot havolasi (raqam tasdiqlangach operatorga ko'rinadi)
  // Ariza tizimi yopildi (Bratan, 2026-12-13): mijoz mutaxassisni o'zi tanlab, to'g'ridan-to'g'ri yozadi. Yangi ariza qabul qilinmaydi.
  // Qayta ochish kerak bo'lsa: sozlama jadvalida 'ariza_ochiq' = '1'.
  if (yol === '/ariza/yangi' && req.method === 'POST') {
    const och = await db.prepare("SELECT v FROM sozlama WHERE k = 'ariza_ochiq'").first().catch(() => null);
    if (!och || och.v !== '1') return javob({ xato: 'yopildi' }, 410);
    if (!(await chegara('ariza', 5, 86400))) return javob({ xato: 'kop' }, 429);
    const a = arizaTozala(tana, XIZMAT); if (!a) return javob({ xato: 'toliq-emas' }, 400);
    if (!tana.rozilik) return javob({ xato: 'rozilik' }, 400);
    const kod = c.tasodif(18);
    await db.prepare('INSERT INTO ariza (kod, yonalish, korxona, hudud, onlayn, izoh, muddat, byudjet, ism, yaratildi) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(kod, a.yonalish, a.korxona, a.hudud, a.onlayn, a.izoh, a.muddat, a.byudjet, a.ism, hz).run();
    return javob({ kod, havola: `https://t.me/${mijozBot}?start=a_${kod}`, muddat: ARIZA_KOD_MUDDAT });
  }
  if (yol === '/ariza/holat' && req.method === 'POST') {
    const a = await db.prepare('SELECT holat FROM ariza WHERE kod = ?').bind(String(tana.kod || '')).first();
    return javob({ holat: a ? a.holat : 'yoq' }, 200, { 'cache-control': 'no-store' });
  }
  if (!men) return javob({ xato: 'kirilmagan' }, 401);
  // hamkor: o'z yo'nalishlaridagi ochiq arizalar + o'zi ochganlari + hamyon
  if (yol === '/ariza/royxat' && req.method === 'GET') {
    const xz = JSON.parse(men.xizmatlar || '[]'), ruxsat = men.egasi || men.holat === 'tasdiq';
    const ochganlar = await db.prepare('SELECT a.*, o.vaqt ovaqt, o.shikoyat FROM ariza_ochish o JOIN ariza a ON a.id = o.ariza_id WHERE o.hamkor_id = ? ORDER BY o.id DESC LIMIT 200').bind(men.id).all();
    const och = new Set((ochganlar.results || []).map((a) => a.id));
    let ochiq = [];
    if (ruxsat && (xz.length || men.egasi)) {
      const r = await db.prepare(`SELECT a.*, (SELECT COUNT(*) FROM ariza_ochish o WHERE o.ariza_id = a.id) n FROM ariza a WHERE a.holat = 'ochiq' AND a.chiqdi > ? ORDER BY a.chiqdi DESC LIMIT 200`).bind(hz - ARIZA_MUDDAT).all();
      ochiq = (r.results || []).filter((a) => (men.egasi || xz.includes(a.yonalish)) && !och.has(a.id)).map((a) => arizaKoz(a, false, a.n));
    }
    const h = await db.prepare('SELECT balans, bepul FROM hamkor WHERE id = ?').bind(men.id).first();
    return javob({ ochiq, ochganlar: (ochganlar.results || []).map((a) => ({ ...arizaKoz(a, true, 0), shikoyat: a.shikoyat || '' })), balans: (h && h.balans) || 0, bepul: (h && h.bepul) || 0, narx: ARIZA_NARX, ruxsat: !!ruxsat }, 200, { 'cache-control': 'no-store' });
  }
  if (yol === '/ariza/och' && req.method === 'POST') {
    const r = await arizaOch(db, men, Number(tana.id || 0));
    return javob(r, r.ok ? 200 : (r.xato === 'balans' ? 402 : 409));
  }
  if (yol === '/ariza/shikoyat' && req.method === 'POST') {
    const sabab = qisqa(tana.sabab, 300); if (sabab.length < 5) return javob({ xato: 'sabab' }, 400);
    const r = await db.prepare("UPDATE ariza_ochish SET shikoyat = ?, shikoyat_holat = 'kutmoqda' WHERE ariza_id = ? AND hamkor_id = ? AND shikoyat IS NULL").bind(sabab, Number(tana.id || 0), men.id).run();
    if (ozgardi(r)) await egagaYoz(`⚠️ Ariza №${Number(tana.id)} bo‘yicha shikoyat (${men.nom || 'hamkor'}): «${sabab}»\n${sayt}/boshqaruv.html#arizalar`);
    return javob({ ok: true });
  }
  if (yol === '/hamyon' && req.method === 'GET') {
    const h = await db.prepare('SELECT balans, bepul FROM hamkor WHERE id = ?').bind(men.id).first();
    const t = await db.prepare('SELECT summa, tur, izoh, vaqt FROM hamyon WHERE hamkor_id = ? ORDER BY id DESC LIMIT 100').bind(men.id).all();
    return javob({ balans: (h && h.balans) || 0, bepul: (h && h.bepul) || 0, tarix: (t.results || []).map((x) => ({ ...x, vaqt: x.vaqt * 1000 })) }, 200, { 'cache-control': 'no-store' });
  }
  // ---- sayt egasi
  if (!admin(men)) return javob({ xato: 'ruxsat-yoq' }, 403);
  if (yol === '/admin/arizalar-m' && req.method === 'GET') {
    const r = await db.prepare(`SELECT a.*, (SELECT COUNT(*) FROM ariza_ochish o WHERE o.ariza_id = a.id) n FROM ariza a WHERE a.holat <> 'tasdiqlanmagan' ORDER BY a.holat = 'korikda' DESC, a.id DESC LIMIT 500`).all();
    const sh = await db.prepare(`SELECT o.id, o.ariza_id, o.narx, o.shikoyat, o.shikoyat_holat, h.nom FROM ariza_ochish o JOIN hamkor h ON h.id = o.hamkor_id WHERE o.shikoyat IS NOT NULL ORDER BY o.shikoyat_holat = 'kutmoqda' DESC, o.id DESC LIMIT 200`).all();
    return javob({ arizalar: (r.results || []).map((a) => ({ ...arizaKoz(a, true, a.n), sabab: a.sabab || '', yaratildi: a.yaratildi * 1000 })), shikoyatlar: sh.results || [], bepul: await bepulSoni(db) }, 200, { 'cache-control': 'no-store' });
  }
  if (yol === '/admin/ariza/qaror' && req.method === 'POST') {
    const a = await db.prepare("SELECT * FROM ariza WHERE id = ? AND holat = 'korikda'").bind(Number(tana.id || 0)).first();
    if (!a) return javob({ xato: 'topilmadi' }, 404);
    if (tana.qaror === 'rad') { await db.prepare("UPDATE ariza SET holat = 'rad', sabab = ? WHERE id = ?").bind(qisqa(tana.sabab, 200), a.id).run(); return javob({ ok: true }); }
    if (tana.qaror !== 'chiqar') return javob({ xato: 'qaror' }, 400);
    await db.prepare("UPDATE ariza SET holat = 'ochiq', chiqdi = ? WHERE id = ?").bind(hz, a.id).run();
    const hk = await db.prepare("SELECT id, tg_id FROM hamkor WHERE holat = 'tasdiq' AND egasi = 0 AND tg_id IS NOT NULL AND xizmatlar LIKE ?").bind(`%"${a.yonalish}"%`).all();
    let n = 0; const matn = arizaMatn({ ...a, chiqdi: hz }, sayt);
    for (const h of hk.results || []) { if (await tgYoz(h.tg_id, matn, { inline_keyboard: [[{ text: '🔓 Arizani ochish', callback_data: `aoch:${a.id}` }]] })) n++; }
    return javob({ ok: true, yuborildi: n });
  }
  if (yol === '/admin/ariza/qaytar' && req.method === 'POST') {   // shikoyat asosli: pulni qaytarish yoki rad etish
    const o = await db.prepare("SELECT * FROM ariza_ochish WHERE id = ? AND shikoyat_holat = 'kutmoqda'").bind(Number(tana.id || 0)).first();
    if (!o) return javob({ xato: 'topilmadi' }, 404);
    if (tana.qaror === 'qaytar') {
      if (o.narx > 0) await hamyonQosh(db, o.hamkor_id, o.narx, 'qaytarish', `Ariza №${o.ariza_id} — shikoyat asosli`);
      else await db.prepare('UPDATE hamkor SET bepul = bepul + 1 WHERE id = ?').bind(o.hamkor_id).run();
      await db.prepare("UPDATE ariza_ochish SET shikoyat_holat = 'qaytarildi' WHERE id = ?").bind(o.id).run();
    } else await db.prepare("UPDATE ariza_ochish SET shikoyat_holat = 'rad' WHERE id = ?").bind(o.id).run();
    return javob({ ok: true });
  }
  if (yol === '/admin/ariza/sozlama' && req.method === 'POST') {   // har oy beriladigan bepul ochishlar soni
    const n = Math.round(Number(tana.bepul)); if (!Number.isFinite(n) || n < 0 || n > 50) return javob({ xato: 'son' }, 400);
    await db.prepare("INSERT INTO sozlama (k, v) VALUES ('ariza_bepul', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(String(n)).run();
    await db.prepare('UPDATE hamkor SET bepul = ? WHERE bepul < ?').bind(n, n).run();   // oshirilsa — darhol, shu oyning o'zida; kamaytirilsa joriy qoldiq kesilmaydi
    return javob({ ok: true, bepul: n });
  }
  if (yol === '/admin/hamyon' && req.method === 'POST') {   // UzQR API ulanguncha: to'lovni qo'lda kiritish
    const id = Number(tana.id || 0), s = Math.round(Number(tana.summa || 0));
    if (!id || !s || Math.abs(s) > 1e8) return javob({ xato: 'summa' }, 400);
    await hamyonQosh(db, id, s, s > 0 ? 'toldirish' : 'tuzatish', tana.izoh || (s > 0 ? 'To‘ldirish' : 'Tuzatish'));
    return javob({ ok: true });
  }
  return null;
}

// ---- kabinet boti: mijoz raqamini tasdiqlash (start a_KOD → «Raqamni yuborish» → contact) va hamkor «Ochish» tugmasi
export async function arizaBot(c, m) {
  const { db, tgApi, egagaYoz, sayt } = c; await arizaJadval(db); const hz = soniya();
  const k = /^\/start\s+a_([A-Za-z0-9_-]{16,40})$/.exec(String(m.text || '').trim());
  if (k) {
    const a = await db.prepare('SELECT * FROM ariza WHERE kod = ?').bind(k[1]).first();
    if (!a || a.holat !== 'tasdiqlanmagan' || hz - a.yaratildi > ARIZA_KOD_MUDDAT) { await tgApi('sendMessage', { chat_id: m.chat.id, text: 'Bu havola eskirgan. Arizani saytda qaytadan yuboring.\n\nСсылка устарела. Отправьте заявку на сайте ещё раз.' }); return true; }
    await db.prepare('UPDATE ariza SET tg_id = ? WHERE id = ?').bind(String(m.from.id), a.id).run();
    await tgApi('sendMessage', { chat_id: m.chat.id, text: 'Arizangizni tasdiqlash uchun pastdagi tugma orqali telefon raqamingizni yuboring. Raqamingiz ko‘pi bilan 3 ta mutaxassisga beriladi.\n\nЧтобы подтвердить заявку, отправьте свой номер кнопкой ниже. Номер получат не более 3 специалистов.', reply_markup: { keyboard: [[{ text: '📱 Raqamni yuborish / Отправить номер', request_contact: true }]], resize_keyboard: true, one_time_keyboard: true } });
    return true;
  }
  if (m.contact) {
    const a = await db.prepare("SELECT * FROM ariza WHERE tg_id = ? AND holat = 'tasdiqlanmagan' AND yaratildi >= ? ORDER BY id DESC").bind(String(m.from.id), hz - ARIZA_KOD_MUDDAT).first();
    if (!a) return false;   // ariza emas — boshqa (hamkor telefoni) oqimi
    const tel = c.telTozala(m.contact.phone_number); let matn;
    if (String(m.contact.user_id || '') !== String(m.from.id)) matn = 'Faqat o‘zingizning raqamingizni yuboring (pastdagi tugma orqali).\n\nОтправьте только свой номер (кнопкой ниже).';
    else if (!tel) matn = 'Hozircha faqat O‘zbekiston raqamlari qabul qilinadi.\n\nПока принимаются только номера Узбекистана.';
    else {
      await db.prepare("UPDATE ariza SET telefon = ?, holat = 'korikda' WHERE id = ?").bind(tel, a.id).run();
      matn = '✅ Arizangiz qabul qilindi. Tez orada mutaxassislar siz bilan bog‘lanadi.\n✅ Заявка принята. Скоро с вами свяжутся специалисты.';
      await egagaYoz(`📝 Yangi ariza №${a.id} ko‘rib chiqishni kutmoqda:\n${a.izoh}\n${sayt}/boshqaruv.html#arizalar`);
    }
    await tgApi('sendMessage', { chat_id: m.chat.id, text: matn, reply_markup: { remove_keyboard: true } });
    return true;
  }
  return false;
}
export async function arizaTugma(c, q) {
  const { db, tgApi } = c; const d = /^aoch:(\d+)$/.exec(String(q.data || '')); if (!d) return false;
  const h = await db.prepare('SELECT * FROM hamkor WHERE tg_id = ?').bind(String(q.from.id)).first();
  let javobMatn = '';
  if (!h) javobMatn = 'Kabinet topilmadi.';
  else {
    const r = await arizaOch(db, h, Number(d[1]));
    if (r.ok) {
      javobMatn = r.avval ? 'Bu arizani avval ochgansiz.' : (r.tur === 'bepul' ? 'Bepul ochildi.' : r.tur === 'balans' ? `Hamyondan ${r.tolov} so‘m yechildi.` : 'Ochildi.');
      if (q.message) await tgApi('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text: `${q.message.text || ''}\n\n✅ Mijoz: ${r.ariza.ism}, ${r.ariza.telefon}` });
    } else javobMatn = { balans: `Hamyonda mablag‘ yetarli emas (${ARIZA_NARX} so‘m kerak). Hamyonni kabinetda to‘ldiring.`, 'joy-yoq': 'Afsus, arizani allaqachon 3 ta mutaxassis ochgan.', yopilgan: 'Ariza yopilgan.', yonalish: 'Bu ariza sizning yo‘nalishingizga tegishli emas.', topilmadi: 'Ariza topilmadi.' }[r.xato] || 'Xato.';
  }
  await tgApi('answerCallbackQuery', { callback_query_id: q.id, text: javobMatn, show_alert: true });
  return true;
}

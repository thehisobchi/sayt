// THE HISOBCHI — tasdiq belgisi (galochka) va hamkor hamyoni (Bratan bilan kelishilgan, 2026-12-13).
// Katalogga joylash bepul. Tasdiq belgisi — oyiga GAL_NARX so'm, hamyondan avtomatik yechiladi (hamkor o'chirib qo'yishi mumkin).
// Belgi faqat hujjatlari tekshirilgan (hamkor.tek = 1) hamkorga yonadi; to'lov to'xtasa — belgi va imtiyozlar ham to'xtaydi.
// Hamyonda ikki balans: «asosiy» (hamkor tashlagan haqiqiy pul — daromad) va «bonus» (THE HISOBCHI sovg'asi — daromad emas).
// Yechishda avval bonus ishlatiladi. Hamyondagi mablag' naqd pulga almashtirilmaydi, faqat platforma xizmatlariga sarflanadi.
// Yozuvlar o'chirilmaydi: xato kiritilgan summa «tuzatish» yozuvi bilan to'g'rilanadi.

export const GAL_NARX = 49000, GAL_MUDDAT = 30 * 86400;
const soniya = () => Math.floor(Date.now() / 1000);
const qisqa = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const som = (n) => String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const sana = (t) => new Date((t + 5 * 3600) * 1000).toISOString().slice(0, 10).split('-').reverse().join('.');

// Nomdan soxta «tasdiq» belgilari va so'zlarini olib tashlash: haqiqiy belgini faqat server qo'yadi
const SOXTA_BELGI = /[✓✔✅☑☒√\u{1F5F8}\u{1F197}\u{1F51D}\u{2B50}\u{1F31F}\u{1F48E}\u{1F396}\u{1F3C5}\u{1F947}\u{1F6E1}️⃣]/gu;
const SOXTA_SOZ = /(^|[\s(\[«"'|,.:;\-–—])(verified|verify|tasdiqlangan|tasdiqlandi|тасдиқланган|подтвержден[а-я]*|проверен[а-я]*|верифицирован[а-я]*)(?=$|[\s)\]»"'|,.:;\-–—!])/giu;
export function nomTozala(s) {
  let t = String(s == null ? '' : s).replace(SOXTA_BELGI, ' ');
  for (let i = 0; i < 3; i++) t = t.replace(SOXTA_SOZ, '$1');
  return t.replace(/[\s(\[«"'|,.:;\-–—]+$/u, '').replace(/^[\s)\]»"'|,.:;\-–—]+/u, '').replace(/\(\s*\)|\[\s*\]|«\s*»/g, '').replace(/\s{2,}/g, ' ').trim();
}

let tayyor = false;
export async function galJadval(db) {
  if (tayyor) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS hamyon (
    id INTEGER PRIMARY KEY AUTOINCREMENT, hamkor_id INTEGER NOT NULL, summa INTEGER NOT NULL, tur TEXT NOT NULL, izoh TEXT, vaqt INTEGER NOT NULL)`).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS hamyon_h ON hamyon (hamkor_id, id)').run();
  const hy = new Set(((await db.prepare('PRAGMA table_info(hamyon)').all()).results || []).map((c) => c.name));
  if (!hy.has('balans')) await db.prepare("ALTER TABLE hamyon ADD COLUMN balans TEXT NOT NULL DEFAULT 'asosiy'").run();
  if (!hy.has('kim')) await db.prepare('ALTER TABLE hamyon ADD COLUMN kim INTEGER').run();
  const hk = new Set(((await db.prepare('PRAGMA table_info(hamkor)').all()).results || []).map((c) => c.name));
  for (const [u, t] of [['balans', 'INTEGER NOT NULL DEFAULT 0'], ['bonus', 'INTEGER NOT NULL DEFAULT 0'], ['tek', 'INTEGER NOT NULL DEFAULT 0'], ['gal_gacha', 'INTEGER'], ['gal_avto', 'INTEGER NOT NULL DEFAULT 1'], ['gal_ogoh', 'TEXT']])
    if (!hk.has(u)) await db.prepare(`ALTER TABLE hamkor ADD COLUMN ${u} ${t}`).run();
  tayyor = true;
}

// hamyonga yozuv: summa (+ kirim, − chiqim), balans: 'asosiy' | 'bonus'; kim — kiritgan xodim (hamkor.id) yoki null (tizim)
export async function hamyonYoz(db, hid, summa, tur, izoh, balans = 'asosiy', kim = null) {
  await galJadval(db);
  const ust = balans === 'bonus' ? 'bonus' : 'balans';
  await db.batch([
    db.prepare(`UPDATE hamkor SET ${ust} = ${ust} + ? WHERE id = ?`).bind(summa, hid),
    db.prepare('INSERT INTO hamyon (hamkor_id, summa, tur, izoh, vaqt, balans, kim) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(hid, summa, tur, qisqa(izoh, 160), soniya(), balans === 'bonus' ? 'bonus' : 'asosiy', kim),
  ]);
}

export const galFaol = (h, hz = soniya()) => !!(h && h.tek && h.gal_gacha && h.gal_gacha > hz);

// belgini 30 kunga uzaytirish: pul yetsa yechadi (avval bonus), yetmasa — false. Hujjati tekshirilmagan hamkorga hech narsa yechilmaydi.
export async function galUzayt(db, h, hz = soniya()) {
  await galJadval(db);
  if (!h || !h.tek) return false;
  const bonus = Math.max(0, h.bonus || 0), asosiy = Math.max(0, h.balans || 0);
  if (bonus + asosiy < GAL_NARX) return false;
  const b = Math.min(bonus, GAL_NARX), a = GAL_NARX - b;
  const dan = Math.max(hz, h.gal_gacha || 0), gacha = dan + GAL_MUDDAT;
  const izoh = `${sana(dan)} — ${sana(gacha)}`;
  if (b) await hamyonYoz(db, h.id, -b, 'galochka', izoh, 'bonus');
  if (a) await hamyonYoz(db, h.id, -a, 'galochka', izoh, 'asosiy');
  await db.prepare('UPDATE hamkor SET gal_gacha = ?, gal_ogoh = NULL WHERE id = ?').bind(gacha, h.id).run();
  return gacha;
}

// soatlik: muddati tugagan belgilarni (avtomatik yoqilgan bo'lsa) uzaytirish; balans yetmasa 7 va 3 kun oldin eslatish
export async function galochkaCron(db, yoz, hz = soniya()) {
  await galJadval(db); const n = { uzaydi: 0, tugadi: 0, ogoh: 0 };
  const t = await db.prepare("SELECT * FROM hamkor WHERE tek = 1 AND gal_gacha IS NOT NULL AND gal_gacha <= ? AND holat = 'tasdiq'").bind(hz).all();
  for (const h of t.results || []) {
    if (h.gal_avto && await galUzayt(db, h, hz)) { n.uzaydi++; await yoz(h, `✅ Tasdiq belgingiz yana 30 kunga uzaytirildi. Hamyondan ${som(GAL_NARX)} so'm yechildi.\n\n✅ Отметка «Проверено» продлена на 30 дней. С кошелька списано ${som(GAL_NARX)} сум.`); continue; }
    if (h.gal_ogoh !== 'tugadi') { n.tugadi++;
      await yoz(h, h.gal_avto
        ? `Tasdiq belgingiz muddati tugadi: hamyonda mablag' yetarli emas (kerak: ${som(GAL_NARX)} so'm). Hamyon to'ldirilishi bilan belgi o'zi qayta yonadi.\n\nСрок отметки «Проверено» истёк: на кошельке недостаточно средств (нужно ${som(GAL_NARX)} сум). После пополнения отметка включится сама.`
        : `Tasdiq belgingiz muddati tugadi (avtomatik uzaytirish o'chirilgan). Qayta yoqish uchun kabinetingizda «Avtomatik uzaytirish»ni yoqing.\n\nСрок отметки «Проверено» истёк (автопродление выключено). Чтобы включить снова, включите автопродление в кабинете.`);
      await db.prepare("UPDATE hamkor SET gal_ogoh = 'tugadi' WHERE id = ?").bind(h.id).run(); }
  }
  const e = await db.prepare("SELECT * FROM hamkor WHERE tek = 1 AND gal_avto = 1 AND gal_gacha > ? AND gal_gacha <= ? AND holat = 'tasdiq'").bind(hz, hz + 7 * 86400).all();
  for (const h of e.results || []) {
    const yetadi = (h.bonus || 0) + (h.balans || 0) >= GAL_NARX; if (yetadi) continue;
    const bel = h.gal_gacha - hz <= 3 * 86400 ? 'k3' : 'k7'; if (String(h.gal_ogoh || '').includes(bel)) continue;
    const kerak = GAL_NARX - (h.bonus || 0) - (h.balans || 0), kun = Math.ceil((h.gal_gacha - hz) / 86400);
    await yoz(h, `Tasdiq belgingiz ${kun} kundan keyin (${sana(h.gal_gacha)}) uzaytiriladi. Hamyonda ${som((h.bonus || 0) + (h.balans || 0))} so'm bor — yana ${som(kerak)} so'm kerak.\n\nОтметка «Проверено» продлевается через ${kun} дн. (${sana(h.gal_gacha)}). На кошельке ${som((h.bonus || 0) + (h.balans || 0))} сум — не хватает ${som(kerak)} сум.`);
    await db.prepare('UPDATE hamkor SET gal_ogoh = ? WHERE id = ?').bind([...new Set(String(h.gal_ogoh || '').split(',').filter(Boolean).concat(bel))].join(','), h.id).run(); n.ogoh++;
  }
  return n;
}

// hamkor kabineti: GET /hamyon?yil=2026, POST /hamyon/avto {yoq}
export async function galYol({ yol, req, url, tana, db, javob, men }) {
  if (yol !== '/hamyon' && yol !== '/hamyon/avto') return null;
  await galJadval(db);
  if (!men) return javob({ xato: 'kirilmagan' }, 401);
  const h = await db.prepare('SELECT * FROM hamkor WHERE id = ?').bind(men.id).first(); const hz = soniya();
  if (yol === '/hamyon/avto' && req.method === 'POST') {
    await db.prepare('UPDATE hamkor SET gal_avto = ? WHERE id = ?').bind(tana.yoq ? 1 : 0, h.id).run();
    // yoqilganda belgi muddati o'tib ketgan bo'lsa va pul yetsa — darhol yonadi
    if (tana.yoq && h.tek && (!h.gal_gacha || h.gal_gacha <= hz)) await galUzayt(db, h, hz);
    return javob({ ok: true });
  }
  if (yol !== '/hamyon' || req.method !== 'GET') return null;
  const yillar = ((await db.prepare("SELECT DISTINCT CAST(strftime('%Y', vaqt + 18000, 'unixepoch') AS INTEGER) y FROM hamyon WHERE hamkor_id = ? ORDER BY y DESC").bind(h.id).all()).results || []).map((x) => x.y);
  const joriy = new Date((hz + 18000) * 1000).getUTCFullYear(); if (!yillar.includes(joriy)) yillar.unshift(joriy);
  let yil = Number(url.searchParams.get('yil')) || joriy; if (!yillar.includes(yil)) yil = joriy;
  const bosh = Date.UTC(yil, 0, 1) / 1000 - 18000, oxir = Date.UTC(yil + 1, 0, 1) / 1000 - 18000;
  const t = ((await db.prepare('SELECT summa, tur, izoh, vaqt, balans FROM hamyon WHERE hamkor_id = ? AND vaqt >= ? AND vaqt < ? ORDER BY id DESC').bind(h.id, bosh, oxir).all()).results || []);
  const jami = { kirim: 0, bonus: 0, chiqim: 0 };
  for (const x of t) { if (x.summa < 0) jami.chiqim -= x.summa; else if (x.balans === 'bonus') jami.bonus += x.summa; else jami.kirim += x.summa; }
  return javob({
    egasi: !!h.egasi, holat: h.holat, asosiy: h.balans || 0, bonus: h.bonus || 0, narx: GAL_NARX, balans: h.balans || 0, bepul: h.bepul || 0,   // balans, bepul — eski ariza kabineti bilan moslik
    galochka: { faol: galFaol(h, hz), gacha: h.gal_gacha ? h.gal_gacha * 1000 : 0, tek: !!h.tek, avto: !!h.gal_avto },
    yillar, yil, jami, tarix: t.map((x) => ({ summa: x.summa, tur: x.tur, izoh: x.izoh || '', vaqt: x.vaqt * 1000, balans: x.balans })),
  }, 200, { 'cache-control': 'no-store' });
}

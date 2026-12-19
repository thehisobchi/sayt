// THE HISOBCHI — tasdiq belgisi (galochka) va hamkor hamyoni (Bratan bilan kelishilgan, 2026-12-13).
// Katalogga joylash bepul. Tasdiq belgisi — oyiga BHMning 10 foizi, hamyondan avtomatik yechiladi (hamkor o'chirib qo'yishi mumkin).
// Belgi faqat hujjatlari tekshirilgan (hamkor.tek = 1) hamkorga yonadi; to'lov to'xtasa — belgi va imtiyozlar ham to'xtaydi.
// Hamyonda ikki balans: «asosiy» (hamkor tashlagan haqiqiy pul — daromad) va «bonus» (THE HISOBCHI sovg'asi — daromad emas).
// Yechishda avval bonus ishlatiladi. Hamyondagi mablag' naqd pulga almashtirilmaydi, faqat platforma xizmatlariga sarflanadi.
// Yozuvlar o'chirilmaydi: xato kiritilgan summa «tuzatish» yozuvi bilan to'g'rilanadi.

export const GAL_MUDDAT = 30 * 86400;
// Tasdiq belgisi narxi BHMga bog'langan (Bratan qarori, 2026-12-13): BHMning GAL_FOIZ foizi. 2026-12-19 dan yaxlitlanmaydi (hamyondan yechiladi — aniq summa noqulay emas), faqat butun so'mgacha.
// BHM qiymatlari «sozlama» jadvalida (k = 'bhm'): [{ sana: 'YYYY-MM-DD', qiymat }] — yangi qiymat oldindan kiritiladi, o'sha kundan (Toshkent vaqti) amal qiladi.
// To'langan 30 kun eski narxda qoladi — yangi narx faqat keyingi uzaytirishda yechiladi.
export const GAL_FOIZ = 10, BHM_BOSH = [{ sana: '2026-09-01', qiymat: 440000 }];
export const narxHisob = (bhm) => Math.round(bhm * GAL_FOIZ / 100);
const kunBosh = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 1000 - 18000;   // o'sha kun 00:00, Toshkent
const SANA_RE = /^\d{4}-\d{2}-\d{2}$/;
export async function bhmRoyxat(db) {
  await db.prepare('CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)').run();
  let r = null; try { r = JSON.parse(((await db.prepare("SELECT v FROM sozlama WHERE k = 'bhm'").first()) || {}).v || 'null'); } catch (e) { r = null; }
  if (!Array.isArray(r) || !r.length) r = BHM_BOSH;
  return r.filter((x) => x && SANA_RE.test(x.sana) && x.qiymat > 0).sort((a, b) => a.sana < b.sana ? -1 : 1);
}
export async function bhmHol(db, hz = soniya()) {
  const r = await bhmRoyxat(db); let j = r[0], k = null;
  for (const x of r) { if (kunBosh(x.sana) <= hz) j = x; else if (!k) k = x; }
  return { bhm: j.qiymat, sana: j.sana, narx: narxHisob(j.qiymat), foiz: GAL_FOIZ, kelgusi: k ? { sana: k.sana, bhm: k.qiymat, narx: narxHisob(k.qiymat), vaqt: kunBosh(k.sana) * 1000 } : null, royxat: r };
}
export const galNarx = async (db, hz = soniya()) => (await bhmHol(db, hz)).narx;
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
  for (const [u, t] of [['balans', 'INTEGER NOT NULL DEFAULT 0'], ['bonus', 'INTEGER NOT NULL DEFAULT 0'], ['tek', 'INTEGER NOT NULL DEFAULT 0'], ['gal_gacha', 'INTEGER'], ['gal_avto', 'INTEGER NOT NULL DEFAULT 1'], ['gal_ogoh', 'TEXT'], ['gal_rozi', 'INTEGER NOT NULL DEFAULT 0']])
    if (!hk.has(u)) await db.prepare(`ALTER TABLE hamkor ADD COLUMN ${u} ${t}`).run();
  // Tasdiq belgisi — faqat egasining ROZILIGI bilan (Bratan, 2026-12-18): hamyon töldirilsa yoki hujjat tekşirilsa ham pul özi yechilmaydi.
  // gal_rozi = 1 — mutaxassis «Pullik xizmatlar»da belgini özi yoqqan (shu bilan har 30 kunda uzaytiriş ham). Eski gal_avto endi işlatilmaydi:
  // hamma 0 dan boşlaydi; tölangan muddat oxirigaça amal qiladi, tugaşidan oldin «davom ettiriş uçun yoqing» xabari boradi.
  await db.prepare(`CREATE TABLE IF NOT EXISTS jurnal (
    id INTEGER PRIMARY KEY AUTOINCREMENT, vaqt INTEGER NOT NULL, kim INTEGER, amal TEXT NOT NULL, hamkor_id INTEGER, tafsil TEXT)`).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS jurnal_v ON jurnal (vaqt)').run();
  await db.prepare('CREATE TABLE IF NOT EXISTS xodim (hamkor_id INTEGER PRIMARY KEY, ruxsatlar TEXT NOT NULL, qoshdi INTEGER, vaqt INTEGER NOT NULL)').run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS otkazma (
    id INTEGER PRIMARY KEY AUTOINCREMENT, dan INTEGER NOT NULL, ga INTEGER NOT NULL, summa INTEGER NOT NULL, holat TEXT NOT NULL DEFAULT 'kutmoqda', vaqt INTEGER NOT NULL)`).run();
  tayyor = true;
}
// harakatlar jurnali: o'chirilmaydi (kim — xodim/hamkor id, null — tizim). tafsil — tilga bog'liq bo'lmagan ma'lumot (nom, raqam, summa, sabab); amal nomi panelda ikki tilda
export async function jurnalYoz(db, kim, amal, hamkorId, tafsil) {
  await db.prepare('INSERT INTO jurnal (vaqt, kim, amal, hamkor_id, tafsil) VALUES (?, ?, ?, ?, ?)').bind(soniya(), kim ?? null, amal, hamkorId ?? null, qisqa(tafsil, 300)).run();
}
// xodim ruxsatlari: sayt egasi belgilaydi (egasining o'zi hammasiga ega). Nomlar sayt yozuvida (yangi alifbo) — panelda shundayligicha chiqadi
export const RUXSATLAR = {
  karta: ['E’lonlarni tasdiqlaş, rad etiş, töxtatiş va tiklaş', 'Одобрять, отклонять, приостанавливать и восстанавливать объявления'],
  hujjat: ['Hujjatlarni tekşirib, tasdiq belgisi beriş', 'Проверять документы и выдавать отметку «Проверено»'],
  belgi: ['Tasdiq belgisini olib taşlaş', 'Снимать отметку «Проверено»'],
  pul: ['Hamyonga pul kiritiş va tuzatiş', 'Вносить и корректировать деньги на кошельках'],
  bonus: ['Bonus tarqatiş', 'Начислять бонусы'],
  jurnal: ['Jurnalni köriş', 'Просматривать журнал'],
  murojaat: ['Mijozlar murojaatlariga javob beriş (operator paneli)', 'Отвечать на обращения клиентов (панель оператора)'],
  thtax: ['THTax dasturi bilan işlaş (buxgalter)', 'Работать в программе THTax (бухгалтер)'],
};
export async function xodimRuxsat(db, men) {
  if (!men) return []; await galJadval(db);
  const r = await db.prepare('SELECT ruxsatlar FROM xodim WHERE hamkor_id = ?').bind(men.id).first();
  try { return r ? JSON.parse(r.ruxsatlar).filter((k) => RUXSATLAR[k]) : []; } catch (e) { return []; }
}
async function operatorQoy(db, id, v) {   // «operator» ustuni operator paneli birinçi oçilganda qöşiladi — bu yerda ham bölmasa qöşamiz
  const q = () => db.prepare('UPDATE hamkor SET operator = ? WHERE id = ? AND COALESCE(egasi, 0) = 0').bind(v, id).run();
  try { await q(); } catch (e) { try { await db.prepare('ALTER TABLE hamkor ADD COLUMN operator INTEGER').run(); } catch (x) {} await q(); }
}
// ---- TH-raqamlar (2026-12-17). Ichki id hech qachon özgarmaydi (hamyon, jurnal, xodim — hammasi id ga bog'langan).
// TH-raqam — alohida «ko'rinadigan» qatlam: hamkor.raqam böş bölsa TH-raqam = id; egasi istalgan kabinetga boşqa raqam bera oladi,
// raqamlarni zaxiraga oladi (raqam_zaxira). Raqami özgartirilgan odamning eski raqami avtomatik zaxiraga tuşadi — eski raqamga
// pul yoki xodim tayinlaş adaşib boşqa odamga ketmasin.
const RQ = { m: new Map(), r: new Map(), z: new Map(), t: 0 };   // m: id→raqam, r: raqam→id (faqat maxsus), z: zaxira raqam→izoh
let rqJadval = false;
export async function raqamJadval(db) {
  if (rqJadval) return;
  const hk = new Set(((await db.prepare('PRAGMA table_info(hamkor)').all()).results || []).map((c) => c.name));
  if (!hk.has('raqam')) { try { await db.prepare('ALTER TABLE hamkor ADD COLUMN raqam INTEGER').run(); } catch (e) {} }
  await db.prepare('CREATE UNIQUE INDEX IF NOT EXISTS hamkor_raqam ON hamkor (raqam) WHERE raqam IS NOT NULL').run();
  await db.prepare('CREATE TABLE IF NOT EXISTS raqam_zaxira (raqam INTEGER PRIMARY KEY, izoh TEXT, vaqt INTEGER NOT NULL)').run();
  rqJadval = true;
}
export async function raqamYukla(db, majbur) {
  const hz = Date.now(); if (!majbur && hz - RQ.t < 60000) return;
  await raqamJadval(db);
  // yangi kabinet id si kimningdir maxsus raqamiga yoki zaxiradagi raqamga tögri kelsa — unga keyingi böş raqam beriladi
  const toq = (await db.prepare('SELECT id FROM hamkor WHERE raqam IS NULL AND (id IN (SELECT raqam FROM hamkor WHERE raqam IS NOT NULL) OR id IN (SELECT raqam FROM raqam_zaxira)) ORDER BY id').all()).results || [];
  for (const x of toq) { const b = await boshRaqam(db, x.id); await db.prepare('UPDATE hamkor SET raqam = ? WHERE id = ?').bind(b, x.id).run(); }
  const m = (await db.prepare('SELECT id, raqam FROM hamkor WHERE raqam IS NOT NULL').all()).results || [];
  const z = (await db.prepare('SELECT raqam, izoh FROM raqam_zaxira').all()).results || [];
  RQ.m = new Map(m.map((x) => [x.id, x.raqam])); RQ.r = new Map(m.map((x) => [x.raqam, x.id])); RQ.z = new Map(z.map((x) => [x.raqam, x.izoh || ''])); RQ.t = hz;
}
async function bandmi(db, n, kimdan) {   // n raqami kimgadir tegişlimi (kimdan — özi hisoblanmaydi)
  const a = await db.prepare('SELECT id FROM hamkor WHERE raqam = ? OR (raqam IS NULL AND id = ?) LIMIT 1').bind(n, n).first();
  if (a && a.id !== kimdan) return 'band';
  if (await db.prepare('SELECT raqam FROM raqam_zaxira WHERE raqam = ?').bind(n).first()) return 'zaxira';
  return '';
}
async function boshRaqam(db, dan) { let n = Math.max(1, dan | 0); while (await bandmi(db, n, -1)) n++; return n; }
export const raqamSon = (id) => RQ.m.get(Number(id)) ?? Number(id);
export const raqam = (id) => 'TH-' + String(raqamSon(id)).padStart(4, '0');
const raqamNum = (s) => { const m = /^\s*(?:TH)?[-\s]*0*(\d{1,7})\s*$/i.exec(String(s || '')); return m ? Number(m[1]) : 0; };
export const raqamId = (n) => { n = Number(n) || 0; if (!n) return 0; if (RQ.r.has(n)) return RQ.r.get(n); if (RQ.m.has(n) || RQ.z.has(n)) return 0; return n; };
const raqamOqi = (s) => raqamId(raqamNum(s));
export const OTKAZ_KUNLIK = 500000, OTKAZ_MIN = 1000, OTKAZ_KUTISH = 15 * 60;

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
  const narx = await galNarx(db, hz);
  if (bonus + asosiy < narx) return false;
  const b = Math.min(bonus, narx), a = narx - b;
  const dan = Math.max(hz, h.gal_gacha || 0), gacha = dan + GAL_MUDDAT;
  const izoh = `${sana(dan)} — ${sana(gacha)}`;
  if (b) await hamyonYoz(db, h.id, -b, 'galochka', izoh, 'bonus');
  if (a) await hamyonYoz(db, h.id, -a, 'galochka', izoh, 'asosiy');
  await db.prepare('UPDATE hamkor SET gal_gacha = ?, gal_ogoh = NULL WHERE id = ?').bind(gacha, h.id).run();
  return gacha;
}

// soatlik: muddati tugagan belgilarni (avtomatik yoqilgan bo'lsa) uzaytirish; balans yetmasa 7 va 3 kun oldin eslatish
export async function galochkaCron(db, yoz, hz = soniya()) {
  await galJadval(db); const n = { uzaydi: 0, tugadi: 0, ogoh: 0, bhm: 0 };
  const hol = await bhmHol(db, hz), GAL_NARX = hol.narx;
  // BHM o'zgarishidan 10 kun oldin: avtomatik uzaytirish yoqilgan hamkorlarga yangi narx haqida bir marta xabar
  const kk = hol.kelgusi;
  if (kk && kk.narx !== GAL_NARX && kk.vaqt / 1000 - hz <= 10 * 86400) {
    const bor = ((await db.prepare("SELECT v FROM sozlama WHERE k = 'bhm_ogoh'").first()) || {}).v;
    if (bor !== kk.sana) {
      await db.prepare("INSERT INTO sozlama (k, v) VALUES ('bhm_ogoh', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(kk.sana).run();
      const o = await db.prepare("SELECT * FROM hamkor WHERE tek = 1 AND gal_rozi = 1 AND holat = 'tasdiq'").all();
      const s1 = sana(kk.vaqt / 1000);
      for (const h of o.results || []) { n.bhm++;
        await yoz(h, `ℹ️ ${s1} dan bazaviy hisoblash miqdori (BHM) ${som(kk.bhm)} so'm bo'ladi. Tasdiq belgisi narxi BHMning ${GAL_FOIZ} foizi bo'lgani uchun keyingi uzaytirishdan boshlab ${som(kk.narx)} so'm yechiladi. Hozir to'langan muddat o'zgarmaydi.\n\nℹ️ С ${s1} базовая расчётная величина (БРВ) составит ${som(kk.bhm)} сум. Отметка «Проверено» стоит ${GAL_FOIZ}% БРВ, поэтому со следующего продления будет списываться ${som(kk.narx)} сум. Уже оплаченный срок не меняется.`); }
    }
  }
  const t = await db.prepare("SELECT * FROM hamkor WHERE tek = 1 AND gal_gacha IS NOT NULL AND gal_gacha <= ? AND holat = 'tasdiq'").bind(hz).all();
  for (const h of t.results || []) {
    if (h.gal_rozi && await galUzayt(db, h, hz)) { n.uzaydi++; await yoz(h, `✅ Tasdiq belgingiz yana 30 kunga uzaytirildi. Hamyondan ${som(GAL_NARX)} so'm yechildi.\n\n✅ Отметка «Проверено» продлена на 30 дней. С кошелька списано ${som(GAL_NARX)} сум.`); continue; }
    if (h.gal_ogoh !== 'tugadi') { n.tugadi++;
      await yoz(h, h.gal_rozi
        ? `Tasdiq belgingiz muddati tugadi: hamyonda mablag' yetarli emas (kerak: ${som(GAL_NARX)} so'm). Hamyon to'ldirilishi bilan belgi o'zi qayta yonadi.\n\nСрок отметки «Проверено» истёк: на кошельке недостаточно средств (нужно ${som(GAL_NARX)} сум). После пополнения отметка включится сама.`
        : `Tasdiq belgingiz muddati tugadi va o'zi uzaytirilmaydi — siz uni yoqmagansiz. Davom ettirmoqchi bo'lsangiz, kabinetdagi «Hamyon va obuna» → «Pullik xizmatlar» bo'limida yoqing (${som(GAL_NARX)} so'm / 30 kun).\n\nСрок отметки «Проверено» истёк, автоматически она не продлевается — вы её не включали. Чтобы продолжить, включите её в кабинете: «Кошелёк и подписки» → «Платные услуги» (${som(GAL_NARX)} сум / 30 дней).`);
      await db.prepare("UPDATE hamkor SET gal_ogoh = 'tugadi' WHERE id = ?").bind(h.id).run(); }
  }
  const e = await db.prepare("SELECT * FROM hamkor WHERE tek = 1 AND gal_rozi = 1 AND gal_gacha > ? AND gal_gacha <= ? AND holat = 'tasdiq'").bind(hz, hz + 7 * 86400).all();
  for (const h of e.results || []) {
    const yetadi = (h.bonus || 0) + (h.balans || 0) >= GAL_NARX;
    if (yetadi) {   // pul yetadi — baribir 3 kun oldin bir marta ogohlantiramiz: «bilmasdan pul ketdi» bölmasin (Bratan, 2026-12-18)
      if (h.gal_gacha - hz > 3 * 86400 || String(h.gal_ogoh || '').includes('u3')) continue;
      const nr = await galNarx(db, h.gal_gacha);
      await yoz(h, `ℹ️ ${sana(h.gal_gacha)} kuni hamyoningizdan ${som(nr)} so'm yechiladi va tasdiq belgisi yana 30 kunga uzaytiriladi. Kerak bo'lmasa, shu kungacha kabinetdagi «Hamyon va obuna» → «Pullik xizmatlar» bo'limida o'chiring — pul yechilmaydi.\n\nℹ️ ${sana(h.gal_gacha)} с кошелька спишется ${som(nr)} сум и отметка «Проверено» продлится ещё на 30 дней. Если не нужна — до этой даты выключите её в кабинете: «Кошелёк и подписки» → «Платные услуги», и деньги не спишутся.`);
      await db.prepare('UPDATE hamkor SET gal_ogoh = ? WHERE id = ?').bind([...new Set(String(h.gal_ogoh || '').split(',').filter(Boolean).concat('u3'))].join(','), h.id).run(); n.ogoh++;
      continue;
    }
    const bel = h.gal_gacha - hz <= 3 * 86400 ? 'k3' : 'k7'; if (String(h.gal_ogoh || '').includes(bel)) continue;
    const kerak = GAL_NARX - (h.bonus || 0) - (h.balans || 0), kun = Math.ceil((h.gal_gacha - hz) / 86400);
    await yoz(h, `Tasdiq belgingiz ${kun} kundan keyin (${sana(h.gal_gacha)}) uzaytiriladi. Hamyonda ${som((h.bonus || 0) + (h.balans || 0))} so'm bor — yana ${som(kerak)} so'm kerak.\n\nОтметка «Проверено» продлевается через ${kun} дн. (${sana(h.gal_gacha)}). На кошельке ${som((h.bonus || 0) + (h.balans || 0))} сум — не хватает ${som(kerak)} сум.`);
    await db.prepare('UPDATE hamkor SET gal_ogoh = ? WHERE id = ?').bind([...new Set(String(h.gal_ogoh || '').split(',').filter(Boolean).concat(bel))].join(','), h.id).run(); n.ogoh++;
  }
  // roziligi yöq (yoqmagan), lekin tölangan muddati tugayotgan belgi: 3 kun oldin bir marta — «davom ettiriş uçun yoqing» (pul yechilmaydi)
  const r0 = await db.prepare("SELECT * FROM hamkor WHERE tek = 1 AND gal_rozi = 0 AND gal_gacha > ? AND gal_gacha <= ? AND holat = 'tasdiq'").bind(hz, hz + 3 * 86400).all();
  for (const h of r0.results || []) {
    if (String(h.gal_ogoh || '').includes('r3')) continue;
    await yoz(h, `Tasdiq belgingiz ${sana(h.gal_gacha)} da tugaydi va o'zi uzaytirilmaydi. Davom ettirmoqchi bo'lsangiz, kabinetdagi «Hamyon va obuna» → «Pullik xizmatlar» bo'limida yoqing (${som(GAL_NARX)} so'm / 30 kun). Kerak bo'lmasa, hech narsa qilmang — pul yechilmaydi.\n\nОтметка «Проверено» заканчивается ${sana(h.gal_gacha)} и автоматически не продлевается. Чтобы продолжить, включите её в кабинете: «Кошелёк и подписки» → «Платные услуги» (${som(GAL_NARX)} сум / 30 дней). Если не нужна — ничего не делайте, деньги не спишутся.`);
    await db.prepare('UPDATE hamkor SET gal_ogoh = ? WHERE id = ?').bind([...new Set(String(h.gal_ogoh || '').split(',').filter(Boolean).concat('r3'))].join(','), h.id).run(); n.ogoh++;
  }
  return n;
}

// hamkor kabineti: GET /hamyon?yil=2026, POST /hamyon/avto {yoq}
async function bugunOtkaz(db, id) {
  const hz = soniya(), kun = hz - ((hz + 18000) % 86400);   // Toshkent vaqti bilan bugun
  return ((await db.prepare("SELECT COALESCE(SUM(summa), 0) s FROM otkazma WHERE dan = ? AND vaqt >= ? AND (holat = 'bajarildi' OR (holat = 'kutmoqda' AND vaqt > ?))").bind(id, kun, hz - OTKAZ_KUTISH).first()) || {}).s || 0;
}
// ochiq ko'rinish: saytdagi narx yozuvlari shundan oladi
export async function narxOchiq(db, hz = soniya()) { const h = await bhmHol(db, hz); return { narx: h.narx, bhm: h.bhm, sana: h.sana, foiz: h.foiz, kelgusi: h.kelgusi }; }
export const GAL_YOLLAR = ['/narx', '/admin/bhm', '/hamyon', '/hamyon/avto', '/hamyon/qabul', '/hamyon/otkaz', '/admin/hamyonlar', '/admin/galochka', '/admin/hamyon', '/admin/bonus', '/admin/hamyon/tarix', '/admin/xodimlar', '/admin/xodim', '/admin/xodim/ochir', '/admin/jurnal', '/admin/raqamlar', '/admin/raqam/ber', '/admin/raqam/zaxira'];
export async function galYol({ yol, req, url, tana, db, javob, men, admin, tgYoz, egagaYoz }) {
  if (!GAL_YOLLAR.includes(yol)) return null;
  await raqamYukla(db);
  if (yol === '/narx' && req.method === 'GET') return javob(await narxOchiq(db), 200, { 'cache-control': 'public, max-age=600' });
  if (yol.startsWith('/admin/')) return adminYol({ yol, req, url, tana, db, javob, men, admin, tgYoz, egagaYoz: egagaYoz || (async () => {}) });
  if (yol === '/hamyon/qabul' || yol === '/hamyon/otkaz') return otkazYol({ yol, req, url, tana, db, javob, men, tgYoz });
  await galJadval(db);
  if (!men) return javob({ xato: 'kirilmagan' }, 401);
  const h = await db.prepare('SELECT * FROM hamkor WHERE id = ?').bind(men.id).first(); const hz = soniya();
  if (yol === '/hamyon/avto' && req.method === 'POST') {
    await db.prepare('UPDATE hamkor SET gal_rozi = ? WHERE id = ?').bind(tana.yoq ? 1 : 0, h.id).run();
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
    egasi: !!h.egasi, holat: h.holat, raqam: raqam(h.id), telegram: !!h.tg_id, otkaz_kunlik: OTKAZ_KUNLIK, otkaz_qoldi: Math.max(0, OTKAZ_KUNLIK - await bugunOtkaz(db, h.id)), asosiy: h.balans || 0, bonus: h.bonus || 0, narx: await galNarx(db, hz), narx_hol: await narxOchiq(db, hz), balans: h.balans || 0, bepul: h.bepul || 0,   // balans, bepul — eski ariza kabineti bilan moslik
    galochka: { faol: galFaol(h, hz), gacha: h.gal_gacha ? h.gal_gacha * 1000 : 0, tek: !!h.tek, avto: !!h.gal_rozi },
    yillar, yil, jami, tarix: t.map((x) => ({ summa: x.summa, tur: x.tur, izoh: x.izoh || '', vaqt: x.vaqt * 1000, balans: x.balans })),
  }, 200, { 'cache-control': 'no-store' });
}

// ---- hamkorlar o'rtasida haqiqiy pul o'tkazmasi (bonus o'tkazilmaydi). Telegram botida «Tasdiqlash» bosilgandagina bajariladi.
async function otkazYol({ yol, req, url, tana, db, javob, men, tgYoz }) {
  await galJadval(db);
  if (!men) return javob({ xato: 'kirilmagan' }, 401);
  const qabul = async (r) => { const id = raqamOqi(r); if (!id || id === men.id) return null;
    return db.prepare("SELECT id, nom, tg_id, holat, egasi FROM hamkor WHERE id = ? AND holat IN ('tasdiq', 'toxtatilgan', 'kutmoqda')").bind(id).first(); };
  if (yol === '/hamyon/qabul' && req.method === 'GET') {
    const q = await qabul(url.searchParams.get('raqam')); return javob(q ? { nom: nomTozala(q.nom), raqam: raqam(q.id) } : { xato: 'topilmadi' }, q ? 200 : 404, { 'cache-control': 'no-store' });
  }
  if (yol !== '/hamyon/otkaz' || req.method !== 'POST') return null;
  const h = await db.prepare('SELECT * FROM hamkor WHERE id = ?').bind(men.id).first();
  if (!h.tg_id) return javob({ xato: 'telegram-kerak' }, 400);
  const q = await qabul(tana.raqam); if (!q) return javob({ xato: 'topilmadi' }, 404);
  const s = Math.round(Number(String(tana.summa ?? '').replace(/[^0-9]/g, '')));
  if (!s || s < OTKAZ_MIN) return javob({ xato: 'kam' }, 400);
  if (s > (h.balans || 0)) return javob({ xato: 'yetmaydi' }, 400);
  if (s + await bugunOtkaz(db, h.id) > OTKAZ_KUNLIK) return javob({ xato: 'chegara' }, 400);
  const r = await db.prepare('INSERT INTO otkazma (dan, ga, summa, vaqt) VALUES (?, ?, ?, ?)').bind(h.id, q.id, s, soniya()).run();
  const id = Number((r.meta && r.meta.last_row_id) ?? r.lastInsertRowid ?? 0) || ((await db.prepare('SELECT MAX(id) i FROM otkazma WHERE dan = ?').bind(h.id).first()) || {}).i;
  const nom = nomTozala(q.nom);
  await tgYoz(h.tg_id, `💸 O'tkazmani tasdiqlang\n\n${som(s)} so'm → ${nom} (${raqam(q.id)})\n\nO'tkazma bajarilgach qaytarilmaydi. 15 daqiqa ichida tasdiqlang.\n\n💸 Подтвердите перевод: ${som(s)} сум → ${nom} (${raqam(q.id)}). Перевод необратим. Подтвердите в течение 15 минут.`,
    { inline_keyboard: [[{ text: '✅ Tasdiqlash / Подтвердить', callback_data: 'otk:ok:' + id }], [{ text: 'Bekor qilish / Отменить', callback_data: 'otk:no:' + id }]] });
  return javob({ ok: true, kutilmoqda: true, nom });
}
// bot tugmasi: otk:ok:ID / otk:no:ID — faqat jo'natuvchining o'z Telegram hisobi bosa oladi
export async function otkazTugma(db, c, tgApi, tgYoz) {
  const m = /^otk:(ok|no):(\d+)$/.exec(String(c.data || '')); if (!m) return false;
  await galJadval(db); const hz = soniya();
  const o = await db.prepare('SELECT * FROM otkazma WHERE id = ?').bind(Number(m[2])).first();
  const h = o ? await db.prepare('SELECT * FROM hamkor WHERE id = ?').bind(o.dan).first() : null;
  let matn;
  if (!o || !h || String(h.tg_id) !== String(c.from.id)) matn = 'Bu o‘tkazma topilmadi. / Перевод не найден.';
  else if (o.holat !== 'kutmoqda') matn = o.holat === 'bajarildi' ? '✅ Bu o‘tkazma allaqachon bajarilgan. / Перевод уже выполнен.' : 'Bu o‘tkazma bekor qilingan. / Перевод отменён.';
  else if (m[1] === 'no') { await db.prepare("UPDATE otkazma SET holat = 'bekor' WHERE id = ?").bind(o.id).run(); matn = 'O‘tkazma bekor qilindi. / Перевод отменён.'; }
  else if (hz - o.vaqt > OTKAZ_KUTISH) { await db.prepare("UPDATE otkazma SET holat = 'eskirgan' WHERE id = ?").bind(o.id).run(); matn = 'Tasdiqlash muddati (15 daqiqa) o‘tib ketdi. Kabinetda qayta yuboring.\nСрок подтверждения (15 минут) истёк.'; }
  else {
    const q = await db.prepare('SELECT * FROM hamkor WHERE id = ?').bind(o.ga).first();
    const u = await db.prepare("UPDATE otkazma SET holat = 'bajarildi' WHERE id = ? AND holat = 'kutmoqda'").bind(o.id).run();
    const ozg = Number((u && u.meta && u.meta.changes) ?? (u && u.changes) ?? 0);
    if (!q) matn = 'Qabul qiluvchi topilmadi. / Получатель не найден.';
    else if (!ozg) matn = 'Bu o‘tkazma allaqachon ko‘rib chiqilgan. / Уже обработан.';
    else if ((h.balans || 0) < o.summa) { await db.prepare("UPDATE otkazma SET holat = 'bekor' WHERE id = ?").bind(o.id).run(); matn = 'Asosiy balansda mablag‘ yetarli emas — o‘tkazma bekor qilindi.\nНедостаточно средств — перевод отменён.'; }
    else {
      await hamyonYoz(db, h.id, -o.summa, 'otkazma', `→ ${nomTozala(q.nom)} (${raqam(q.id)})`, 'asosiy', h.id);
      await hamyonYoz(db, q.id, o.summa, 'otkazma', `← ${nomTozala(h.nom)} (${raqam(h.id)})`, 'asosiy', h.id);
      await jurnalYoz(db, h.id, 'otkazma', q.id, `${nomTozala(h.nom)} (${raqam(h.id)}) → ${nomTozala(q.nom)} (${raqam(q.id)}): ${som(o.summa)}`);
      const q2 = await db.prepare('SELECT * FROM hamkor WHERE id = ?').bind(q.id).first();
      if (q2.tek && q2.gal_rozi && (!q2.gal_gacha || q2.gal_gacha <= hz)) await galUzayt(db, q2, hz);
      if (q.tg_id) await tgYoz(q.tg_id, `💸 Hamyoningizga ${som(o.summa)} so'm o'tkazildi: ${nomTozala(h.nom)} (${raqam(h.id)}).\n\n💸 На ваш кошелёк переведено ${som(o.summa)} сум от ${nomTozala(h.nom)}.`);
      matn = `✅ O‘tkazma bajarildi: ${som(o.summa)} so‘m → ${nomTozala(q.nom)}.\n✅ Перевод выполнен.`;
    }
  }
  await tgApi('answerCallbackQuery', { callback_query_id: c.id });
  if (c.message) await tgApi('editMessageText', { chat_id: c.message.chat.id, message_id: c.message.message_id, text: matn });
  return true;
}

// ---- sayt egasi (keyin — ruxsati bor xodim): belgilar, hamyonga pul kiritish, bayram bonusi, hamkor tarixi
async function adminYol({ yol, req, url, tana, db, javob, men, admin, tgYoz, egagaYoz }) {
  await galJadval(db);
  if (!men) return javob({ xato: 'kirilmagan' }, 401);
  const ega = admin(men), rx = ega ? Object.keys(RUXSATLAR) : await xodimRuxsat(db, men), ruxsat = (k) => rx.includes(k);
  const yoq = () => javob({ xato: 'ruxsat-yoq' }, 403);
  if (!rx.length) return yoq();
  const hz = soniya(), kimNom = `${nomTozala(men.nom) || 'Xodim'} (${raqam(men.id)})`;
  // xodim pul yoki bonus bilan ishlasa — egasiga darhol xabar
  const egagaAyt = async (t) => { if (!ega) await egagaYoz(`👤 ${kimNom}: ${t}`); };
  // ---- BHM (tasdiq belgisi narxi shundan hisoblanadi): ko'rish — hamma admin, o'zgartirish — faqat egasi
  if (yol === '/admin/bhm') {
    if (req.method === 'GET') { const h = await bhmHol(db, hz); return javob({ ega, ...h }, 200, { 'cache-control': 'no-store' }); }
    if (req.method !== 'POST' || !ega) return yoq();
    let r = await bhmRoyxat(db);
    if (tana.ochir) {   // faqat hali kuchga kirmagan qiymat o'chiriladi
      const sn = String(tana.ochir); if (!SANA_RE.test(sn) || kunBosh(sn) <= hz) return javob({ xato: 'otgan-sana' }, 400);
      r = r.filter((x) => x.sana !== sn);
      await jurnalYoz(db, men.id, 'bhm_ochirildi', null, sn);
    } else {
      const sn = String(tana.sana || ''), q = Math.round(Number(tana.qiymat || 0));
      if (!SANA_RE.test(sn) || isNaN(kunBosh(sn))) return javob({ xato: 'sana' }, 400);
      if (!(q >= 100000 && q <= 10000000)) return javob({ xato: 'qiymat' }, 400);
      if (kunBosh(sn) < hz - 86400 && r.some((x) => x.sana > sn)) return javob({ xato: 'otgan-sana' }, 400);   // o'tmishni orqadan qayta yozib bo'lmaydi
      r = r.filter((x) => x.sana !== sn).concat({ sana: sn, qiymat: q }).sort((a, b) => a.sana < b.sana ? -1 : 1);
      await jurnalYoz(db, men.id, 'bhm', null, `${sn}: ${som(q)} → ${som(narxHisob(q))}`);
    }
    await db.prepare("INSERT INTO sozlama (k, v) VALUES ('bhm', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(JSON.stringify(r)).run();
    return javob({ ok: true, ...(await bhmHol(db, hz)) });
  }
  // ---- TH-raqamlar boşqaruvi (faqat egasi): nazorat, raqam beriş, zaxira
  if (yol === '/admin/raqamlar' && req.method === 'GET') {
    if (!ega) return yoq();
    await raqamYukla(db, true);
    const r = (await db.prepare('SELECT id, raqam, nom, ism, email, tg_user, egasi FROM hamkor').all()).results || [];
    const odam = r.map((h) => ({ id: h.id, son: h.raqam ?? h.id, raqam: raqam(h.id), maxsus: h.raqam != null, nom: (h.ism || '').trim() || nomTozala(h.nom) || '', email: h.email || '', telegram: h.tg_user ? '@' + h.tg_user : '', egasi: !!h.egasi })).sort((a, b) => a.son - b.son);
    const zx = ((await db.prepare('SELECT raqam, izoh, vaqt FROM raqam_zaxira ORDER BY raqam').all()).results || []).map((x) => ({ son: x.raqam, raqam: 'TH-' + String(x.raqam).padStart(4, '0'), izoh: x.izoh || '', vaqt: x.vaqt * 1000 }));
    // böş raqamlar: kabinetlar orasidagi böşliqlar + oxirgi kabinetdan keyingi 10 ta (zaxiradagilar hisoblanmaydi)
    const band = new Set(odam.map((x) => x.son).concat(zx.map((x) => x.son))), eng = Math.max(0, ...odam.map((x) => x.son)), bosh = [];
    for (let n = 1, keyin = 0; bosh.length < 40 && keyin < 10; n++) { if (n > eng) keyin++; if (!band.has(n)) bosh.push(n); else if (n > eng) keyin--; }
    return javob({ odamlar: odam, zaxira: zx, bosh, eng_katta: eng }, 200, { 'cache-control': 'no-store' });
  }
  if (yol === '/admin/raqam/ber' && req.method === 'POST') {
    if (!ega) return yoq();
    await raqamYukla(db, true);
    const kim = String(tana.kim || '').trim(), yangi = raqamNum(tana.yangi);
    if (!(yangi >= 1 && yangi <= 999999)) return javob({ xato: 'raqam-notogri' }, 400);
    const id = /@/.test(kim) ? ((await db.prepare('SELECT id FROM hamkor WHERE lower(email) = lower(?)').bind(kim).first()) || {}).id : (Number(tana.id) || raqamOqi(kim));
    const h = id ? await db.prepare('SELECT id, raqam, nom, ism FROM hamkor WHERE id = ?').bind(id).first() : null;
    if (!h) return javob({ xato: 'topilmadi' }, 404);
    const eski = h.raqam ?? h.id; if (eski === yangi) return javob({ ok: true, raqam: raqam(h.id) });
    const b = await bandmi(db, yangi, h.id);
    if (b === 'band') return javob({ xato: 'band' }, 409);
    if (b === 'zaxira' && !tana.zaxiradan) return javob({ xato: 'zaxirada' }, 409);
    await db.prepare('DELETE FROM raqam_zaxira WHERE raqam = ?').bind(yangi).run();
    await db.prepare('UPDATE hamkor SET raqam = ? WHERE id = ?').bind(yangi === h.id ? null : yangi, h.id).run();
    const nm = (h.ism || '').trim() || nomTozala(h.nom) || '';
    const eskiS = 'TH-' + String(eski).padStart(4, '0'), yangiS = 'TH-' + String(yangi).padStart(4, '0');
    // eski raqam zaxiraga — adaşib boşqa odamga pul ketmasin (egasi xohlasa böşatadi)
    if (tana.eski_zaxira !== false) await db.prepare('INSERT OR IGNORE INTO raqam_zaxira (raqam, izoh, vaqt) VALUES (?, ?, ?)').bind(eski, `Eski raqam: ${nm || '—'} → ${yangiS}`, soniya()).run();
    await jurnalYoz(db, men.id, 'raqam', h.id, `${nm} : ${eskiS} → ${yangiS}`);
    await raqamYukla(db, true);
    return javob({ ok: true, raqam: raqam(h.id), eski: eskiS });
  }
  if (yol === '/admin/raqam/zaxira' && req.method === 'POST') {
    if (!ega) return yoq();
    await raqamYukla(db, true);
    if (tana.ochir != null) {
      const n = raqamNum(tana.ochir); await db.prepare('DELETE FROM raqam_zaxira WHERE raqam = ?').bind(n).run();
      await jurnalYoz(db, men.id, 'raqam_zaxira_ochirildi', null, 'TH-' + String(n).padStart(4, '0'));
    } else {
      const izoh = String(tana.izoh || '').trim().slice(0, 120), sonlar = [];
      for (const q of String(tana.raqam || '').split(/[,;\s]+/).filter(Boolean)) {   // «12, 100-105» kabi ham bölişi mumkin
        const d = /^(?:TH-?)?0*(\d{1,6})(?:\s*-\s*(?:TH-?)?0*(\d{1,6}))?$/i.exec(q); if (!d) return javob({ xato: 'raqam-notogri' }, 400);
        const a = +d[1], b = d[2] ? +d[2] : a; if (!(a >= 1 && b >= a && b - a < 200)) return javob({ xato: 'raqam-notogri' }, 400);
        for (let n = a; n <= b; n++) sonlar.push(n);
      }
      if (!sonlar.length) return javob({ xato: 'raqam-notogri' }, 400);
      const band = [];
      for (const n of sonlar) { const x = await bandmi(db, n, -1); if (x === 'band') band.push('TH-' + String(n).padStart(4, '0')); else if (!x) await db.prepare('INSERT INTO raqam_zaxira (raqam, izoh, vaqt) VALUES (?, ?, ?)').bind(n, izoh, soniya()).run(); }
      await jurnalYoz(db, men.id, 'raqam_zaxira', null, `${sonlar.length > 1 ? sonlar[0] + '–' + sonlar[sonlar.length - 1] : sonlar[0]}${izoh ? ' — ' + izoh : ''}`);
      if (band.length) { await raqamYukla(db, true); return javob({ ok: true, band }); }
    }
    await raqamYukla(db, true);
    return javob({ ok: true });
  }
  // ---- xodimlar (faqat egasi)
  if (yol === '/admin/xodimlar' && req.method === 'GET') {
    if (!ega) return yoq();
    const r = await db.prepare('SELECT x.hamkor_id, x.ruxsatlar, x.vaqt, h.nom, h.ism, h.email, h.tg_user FROM xodim x JOIN hamkor h ON h.id = x.hamkor_id ORDER BY x.vaqt').all();
    return javob({ ruxsatlar: RUXSATLAR, xodimlar: (r.results || []).map((x) => ({ id: x.hamkor_id, raqam: raqam(x.hamkor_id), nom: (x.ism || '').trim() || nomTozala(x.nom) || x.email || (x.tg_user ? '@' + x.tg_user : '—'), ruxsatlar: JSON.parse(x.ruxsatlar || '[]'), vaqt: x.vaqt * 1000 })) }, 200, { 'cache-control': 'no-store' });
  }
  if (yol === '/admin/xodim' && req.method === 'POST') {
    if (!ega) return yoq();
    const id = raqamOqi(tana.raqam); const h = id ? await db.prepare('SELECT id, nom, ism, egasi FROM hamkor WHERE id = ?').bind(id).first() : null;
    if (!h || h.egasi) return javob({ xato: 'topilmadi' }, 404);
    const rl = [...new Set((Array.isArray(tana.ruxsatlar) ? tana.ruxsatlar : []).filter((k) => RUXSATLAR[k]))];
    if (!rl.length) return javob({ xato: 'ruxsat-tanlanmagan' }, 400);
    await db.prepare('INSERT INTO xodim (hamkor_id, ruxsatlar, qoshdi, vaqt) VALUES (?, ?, ?, ?) ON CONFLICT(hamkor_id) DO UPDATE SET ruxsatlar = excluded.ruxsatlar').bind(h.id, JSON.stringify(rl), men.id, hz).run();
    await operatorQoy(db, h.id, rl.includes('murojaat') ? 1 : 0);   // operator paneli — «murojaat» ruxsati bilan
    await jurnalYoz(db, men.id, 'xodim', h.id, `${nomTozala(h.nom) || raqam(h.id)} (${raqam(h.id)})`);
    return javob({ ok: true, nom: (h.ism || '').trim() || nomTozala(h.nom) || raqam(h.id) });
  }
  if (yol === '/admin/xodim/ochir' && req.method === 'POST') {
    if (!ega) return yoq();
    const id = Number(tana.id) || raqamOqi(tana.raqam); await db.prepare('DELETE FROM xodim WHERE hamkor_id = ?').bind(id).run();
    await operatorQoy(db, id, 0);
    await jurnalYoz(db, men.id, 'xodim_ochirildi', id, `${raqam(id)}`);
    return javob({ ok: true });
  }
  // ---- jurnal: oy bo'yicha (egasi yoki «jurnal» ruxsati)
  if (yol === '/admin/jurnal' && req.method === 'GET') {
    if (!ruxsat('jurnal')) return yoq();
    const joriy = new Date((hz + 18000) * 1000), y = Number(url.searchParams.get('yil')) || joriy.getUTCFullYear(), o = Number(url.searchParams.get('oy')) || joriy.getUTCMonth() + 1;
    const bosh = Date.UTC(y, o - 1, 1) / 1000 - 18000, oxir = Date.UTC(y, o, 1) / 1000 - 18000;
    const kim = Number(url.searchParams.get('kim') || 0);
    const r = await db.prepare(`SELECT j.*, k.nom kim_nom FROM jurnal j LEFT JOIN hamkor k ON k.id = j.kim WHERE j.vaqt >= ? AND j.vaqt < ?${kim ? ' AND j.kim = ?' : ''} ORDER BY j.id DESC LIMIT 2000`).bind(...(kim ? [bosh, oxir, kim] : [bosh, oxir])).all();
    const oylar = ((await db.prepare("SELECT DISTINCT strftime('%Y-%m', vaqt + 18000, 'unixepoch') m FROM jurnal ORDER BY m DESC").all()).results || []).map((x) => x.m);
    const odam = ((await db.prepare('SELECT DISTINCT j.kim, k.nom FROM jurnal j JOIN hamkor k ON k.id = j.kim ORDER BY k.nom').all()).results || []).map((x) => ({ id: x.kim, nom: nomTozala(x.nom) || raqam(x.kim), raqam: raqam(x.kim) }));
    return javob({ yil: y, oy: o, oylar, odamlar: odam, jurnal: (r.results || []).map((x) => ({ vaqt: x.vaqt * 1000, amal: x.amal, tafsil: x.tafsil || '', kim: x.kim ? `${nomTozala(x.kim_nom) || '—'} (${raqam(x.kim)})` : 'Tizim' })) }, 200, { 'cache-control': 'no-store' });
  }
  if (yol === '/admin/hamyonlar' && req.method === 'GET') {
    const r = await db.prepare("SELECT id, nom, shahar, holat, tek, gal_gacha, gal_rozi, balans, bonus, tg_id FROM hamkor WHERE egasi = 0 AND holat <> 'qoralama' ORDER BY nom COLLATE NOCASE").all();
    return javob({ ega, ruxsatlar: rx, narx: await galNarx(db, hz), bhm: await narxOchiq(db, hz), hamkorlar: (r.results || []).map((h) => ({ id: h.id, raqam: raqam(h.id), nom: nomTozala(h.nom) || '—', shahar: h.shahar || '', holat: h.holat, tek: !!h.tek, faol: galFaol(h, hz), gacha: h.gal_gacha ? h.gal_gacha * 1000 : 0, avto: !!h.gal_rozi, asosiy: h.balans || 0, bonus: h.bonus || 0, tg: !!h.tg_id })) }, 200, { 'cache-control': 'no-store' });
  }
  if (yol === '/admin/hamyon/tarix' && req.method === 'GET') {
    const id = Number(url.searchParams.get('id') || 0);
    const t = await db.prepare('SELECT y.summa, y.tur, y.izoh, y.vaqt, y.balans, k.nom kim_nom FROM hamyon y LEFT JOIN hamkor k ON k.id = y.kim WHERE y.hamkor_id = ? ORDER BY y.id DESC LIMIT 300').bind(id).all();
    return javob({ tarix: (t.results || []).map((x) => ({ ...x, vaqt: x.vaqt * 1000, kim_nom: x.kim_nom ? nomTozala(x.kim_nom) : '' })) }, 200, { 'cache-control': 'no-store' });
  }
  if (req.method !== 'POST') return null;
  const ol = async (id) => db.prepare("SELECT * FROM hamkor WHERE id = ? AND egasi = 0").bind(Number(id || 0)).first();
  if (yol === '/admin/galochka') {
    if (!ruxsat(tana.amal === 'ber' ? 'hujjat' : 'belgi')) return yoq();
    const h = await ol(tana.id); if (!h) return javob({ xato: 'topilmadi' }, 404);
    if (tana.amal === 'ber') {
      await db.prepare('UPDATE hamkor SET tek = 1, gal_ogoh = NULL WHERE id = ?').bind(h.id).run();
      await jurnalYoz(db, men.id, 'hujjat_tasdiq', h.id, `${nomTozala(h.nom)} (${raqam(h.id)})`);
      const g = (!h.gal_gacha || h.gal_gacha <= hz) ? (h.gal_rozi ? await galUzayt(db, { ...h, tek: 1 }, hz) : false) : h.gal_gacha;   // pul faqat mutaxassis belgini özi yoqqan bölsa yechiladi
      if (h.tg_id) await tgYoz(h.tg_id, g
        ? `✅ Hujjatlaringiz tasdiqlandi. Tasdiq belgisi yondi: ${sana(g)} gacha. «Xizmatlar» bo'limida nomingiz yonida belgi ko'rinadi.\n\n✅ Документы проверены. Отметка «Проверено» включена до ${sana(g)}.`
        : (h.gal_rozi ? `✅ Hujjatlaringiz tasdiqlandi. Tasdiq belgisi hamyonda ${som(await galNarx(db, hz))} so'm bo'lganda yonadi.\n\n✅ Документы проверены. Отметка включится, когда на кошельке будет ${som(await galNarx(db, hz))} сум.` : `✅ Hujjatlaringiz tasdiqlandi. Endi xohlasangiz, kabinetdagi «Hamyon va obuna» → «Pullik xizmatlar» bo'limida tasdiq belgisini yoqishingiz mumkin: ${som(await galNarx(db, hz))} so'm / 30 kun. O'zingiz yoqmaguningizcha hech narsa yechilmaydi.\n\n✅ Документы проверены. Если хотите, включите отметку «Проверено» в кабинете: «Кошелёк и подписки» → «Платные услуги» — ${som(await galNarx(db, hz))} сум / 30 дней. Пока вы сами не включите, ничего не списывается.`));
      return javob({ ok: true, yondi: !!g });
    }
    if (tana.amal === 'ol') {
      await db.prepare('UPDATE hamkor SET tek = 0, gal_gacha = NULL, gal_ogoh = NULL WHERE id = ?').bind(h.id).run();
      const sabab = qisqa(tana.sabab, 200);
      await jurnalYoz(db, men.id, 'belgi_olindi', h.id, `${nomTozala(h.nom)} (${raqam(h.id)})${sabab ? ' — ' + sabab : ''}`);
      if (h.tg_id) await tgYoz(h.tg_id, `Tasdiq belgingiz olib tashlandi${sabab ? ': ' + sabab : '.'} Savollar bo'lsa, THE HISOBCHI'ga yozing: @TheHisobchiAloqaBot\n\nОтметка «Проверено» снята.`);
      return javob({ ok: true });
    }
    return javob({ xato: 'amal' }, 400);
  }
  if (yol === '/admin/hamyon') {   // qölda: kiritiş yoki yechib oliş (2026-12-18), asosiy yoki bonus balansdan. Eski usul (manfiy summa = asosiydan tuzatiş) ham işlaydi.
    const bal = tana.balans === 'bonus' ? 'bonus' : 'asosiy';
    if (!ruxsat(bal === 'bonus' ? 'bonus' : 'pul')) return yoq();
    const h = await ol(tana.id); if (!h) return javob({ xato: 'topilmadi' }, 404);
    let s = Math.round(Number(tana.summa || 0)); const izoh = qisqa(tana.izoh, 120);
    if (tana.amal === 'yech') s = -Math.abs(s); else if (tana.amal === 'kirit') s = Math.abs(s);
    if (!s || Math.abs(s) > 1e8) return javob({ xato: 'summa' }, 400);
    const bor = bal === 'bonus' ? (h.bonus || 0) : (h.balans || 0);
    if (s < 0 && -s > bor) return javob({ xato: 'manfiy', bor }, 400);
    const yech = s < 0 && tana.amal === 'yech';
    if (yech && izoh.length < 3) return javob({ xato: 'sabab' }, 400);   // mutaxassis pulini yechib oliş — sababi bilan, u ham köradi
    const tur = s > 0 ? (bal === 'bonus' ? 'bonus' : 'toldirish') : (yech ? 'yechish' : 'tuzatish');
    await hamyonYoz(db, h.id, s, tur, izoh || (s > 0 ? 'To‘ldirish' : 'Tuzatish'), bal, men.id);
    const balNom = bal === 'bonus' ? 'bonus' : 'asosiy';
    await jurnalYoz(db, men.id, tur, h.id, `${nomTozala(h.nom)} (${raqam(h.id)}): ${s > 0 ? '+' : '−'}${som(Math.abs(s))} (${balNom})${izoh ? ' — ' + izoh : ''}`);
    await egagaAyt(`hamyon ${s > 0 ? '+' : '−'}${som(Math.abs(s))} so'm (${balNom}) → ${nomTozala(h.nom)} (${raqam(h.id)})${izoh ? ' — ' + izoh : ''}`);
    let g = false;
    if (s > 0) { const h2 = await ol(h.id); if (h2.tek && h2.gal_rozi && (!h2.gal_gacha || h2.gal_gacha <= hz)) g = await galUzayt(db, h2, hz); }
    if (h.tg_id && s > 0) await tgYoz(h.tg_id, bal === 'bonus'
      ? `🎁 Hamyoningizga ${som(s)} so'm bonus tushdi.${izoh ? ' ' + izoh : ''}${g ? ` Tasdiq belgisi yondi: ${sana(g)} gacha.` : ''}\n\n🎁 На ваш кошелёк начислен бонус ${som(s)} сум.`
      : `💳 Hamyoningizga ${som(s)} so'm tushdi.${g ? ` Tasdiq belgisi yondi: ${sana(g)} gacha.` : ''}\n\n💳 На ваш кошелёк поступило ${som(s)} сум.`);
    if (h.tg_id && yech) await tgYoz(h.tg_id, `💳 Hamyoningizning ${bal === 'bonus' ? 'bonus' : 'asosiy'} balansidan ${som(-s)} so'm yechib olindi. Sababi: ${izoh}. Savolingiz bo'lsa, @TheHisobchiAloqaBot ga yozing.\n\n💳 С ${bal === 'bonus' ? 'бонусного' : 'основного'} баланса вашего кошелька списано ${som(-s)} сум. Причина: ${izoh}. Если есть вопросы, напишите в @TheHisobchiAloqaBot.`);
    return javob({ ok: true, yondi: !!g });
  }
  if (yol === '/admin/bonus') {   // bayram bonusi: bir nechta yoki hamma hamkorga
    if (!ruxsat('bonus')) return yoq();
    const s = Math.round(Number(tana.summa || 0)), sabab = qisqa(tana.sabab, 80);
    if (!s || s < 1000 || s > 1e7) return javob({ xato: 'summa' }, 400);
    if (sabab.length < 3) return javob({ xato: 'sabab' }, 400);
    const r = tana.hammasi
      ? await db.prepare("SELECT * FROM hamkor WHERE egasi = 0 AND holat = 'tasdiq'").all()
      : { results: (await Promise.all((Array.isArray(tana.idlar) ? tana.idlar : []).slice(0, 5000).map((i) => ol(i)))).filter(Boolean) };
    const l = r.results || []; if (!l.length) return javob({ xato: 'tanlanmagan' }, 400);
    let n = 0;
    for (const h of l) {
      await hamyonYoz(db, h.id, s, 'bonus', sabab, 'bonus', men.id); n++;
      const h2 = await ol(h.id); if (h2.tek && h2.gal_rozi && (!h2.gal_gacha || h2.gal_gacha <= hz)) await galUzayt(db, h2, hz);
      if (h.tg_id) await tgYoz(h.tg_id, `🎁 THE HISOBCHI sizga «${sabab}» munosabati bilan ${som(s)} so'm bonus berdi! Bonus hamyoningizda — tasdiq belgisi va boshqa xizmatlarimiz uchun ishlatiladi.\n\n🎁 THE HISOBCHI дарит вам ${som(s)} сум бонуса: «${sabab}». Бонус уже на кошельке.`);
    }
    await egagaAyt(`bonus «${sabab}»: ${n} ta hamkorga ${som(s)} so'mdan (jami ${som(n * s)} so'm)`);
    await jurnalYoz(db, men.id, 'bonus', null, `«${sabab}»: ${n} × ${som(s)} = ${som(n * s)}`);
    return javob({ ok: true, soni: n });
  }
  return null;
}

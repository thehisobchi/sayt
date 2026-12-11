// THE HISOBCHI — korxona qidiruv (Bratan bilan kelishilgan, 2026-12-11).
// Manba: Soliq qo'mitasining rasmiy bepul xizmati (my.soliq.uz, 708) — kalit Cloudflare sirida: SOLIQ_KEY.
// STIR bo'yicha to'liq ochiq ma'lumot (24 soat keshlanadi); har ochilgan korxona nom bo'yicha qidiruv bazasiga qo'shiladi.
// Shaxsiy aloqa ma'lumotlari (rahbar telefoni/pochtasi, buxgalter) saqlanmaydi va ko'rsatilmaydi.

const SOLIQ_API = 'https://my.soliq.uz/api/remote-access-api/company/info/';
const KESH_SONIYA = 24 * 3600;
const KUNLIK_CHEGARA = 40;         // bitta foydalanuvchi uchun kuniga yangi (keshda yo'q) so'rovlar
const UMUMIY_CHEGARA = 3000;       // butun sayt uchun kuniga Soliq xizmatiga so'rovlar

let tayyor = false;
export async function korxonaJadval(db) {
  if (tayyor) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS korxona_kesh (stir TEXT PRIMARY KEY, malumot TEXT NOT NULL, vaqt INTEGER NOT NULL)'),
    db.prepare(`CREATE TABLE IF NOT EXISTS korxona_nom (stir TEXT PRIMARY KEY, nom TEXT NOT NULL, qisqa TEXT, izlov TEXT NOT NULL,
      viloyat TEXT, tuman TEXT, faol INTEGER, yangilandi INTEGER NOT NULL)`),
    db.prepare('CREATE INDEX IF NOT EXISTS korxona_nom_izlov ON korxona_nom (izlov)'),
    db.prepare('CREATE TABLE IF NOT EXISTS korxona_chegara (kalit TEXT PRIMARY KEY, n INTEGER NOT NULL, kun TEXT NOT NULL)'),
  ]);
  tayyor = true;
}

// Qidiruv uchun: kichik harf, tutuq/qo'shtirnoqlarsiz, tashkiliy shakl so'zlarisiz, kirill → lotin
const KIR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 's', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h' };
const SHAKL = /\b(mas.?uliyati cheklangan jamiyat|masuliyati cheklangan jamiyat|xususiy korxona|aksiyadorlik jamiyati|oilaviy korxona|qo.?shma korxona|mchj|xk|aj|ok|qk|ooo|chp|ao)\b/g;
export function izlovMatn(s) {
  let t = String(s || '').toLowerCase().replace(/[а-яёўқғҳ]/g, (h) => KIR[h] ?? h);
  t = t.replace(/[‘’ʻʼ`'´]/g, '').replace(/ş/g, 'sh').replace(/ç/g, 'ch').replace(/ö/g, 'o').replace(/ğ/g, 'g');
  t = t.replace(SHAKL, ' ').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
  return t.replace(/x/g, 'h');   // х/ҳ va x/h yozuvlari aralash: qidiruvda bir xil
}

const tl = (o) => (o ? { uz: o.name_uz_latn || o.name || o.name_ru || null, ru: o.name_ru || o.name_uz_cyrl || o.name || null } : null);

// Xizmat javobidan saytga chiqadigan ochiq qism
export function ochiqQism(j) {
  const c = (j && j.company) || {}, a = (j && j.companyBillingAddress) || {}, d = (j && j.director) || null;
  if (!c.tin) return null;
  const manzil = [a.streetName || c.streetName, a.house || c.house ? `${a.house || c.house}-uy` : null].filter(Boolean).join(', ') || null;
  return {
    stir: String(c.tin),
    nom: c.name || null,
    qisqa: c.shortName || null,
    holat: tl(c.statusDetail),
    faol: c.statusDetail ? String(c.statusDetail.group || '').toUpperCase() === 'ACTIVE' : null,
    royxat: c.registrationDate || null,
    qayta: c.reregistrationDate || null,
    tugatilgan: c.liquidationDate || null,
    shakl: tl(c.businessStructureDetail) || tl(c.opfDetail),
    faoliyat: c.okedDetail ? { kod: c.okedDetail.code || c.oked || null, ...tl(c.okedDetail) } : (c.oked ? { kod: c.oked } : null),
    ustav: Number.isFinite(Number(c.businessFund)) && c.businessFund != null ? Number(c.businessFund) : null,
    qqs: c.vatNumber ? true : false,
    viloyat: tl(a.region),
    tuman: tl(a.district),
    manzil,
    rahbar: d && (d.lastName || d.firstName) ? [d.lastName, d.firstName, d.middleName].filter(Boolean).join(' ') : null,
  };
}

const bugun = (h) => new Date((h + 5 * 3600) * 1000).toISOString().slice(0, 10);
async function shaxsKaliti(req) {
  const ip = req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || 'nomalum';
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('th-korxona|' + ip));
  return 'ip:' + [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, '0')).join('');
}
async function chegaraOsh(db, kalit, max, hz) {
  const k = bugun(hz);
  const r = await db.prepare(`INSERT INTO korxona_chegara (kalit, n, kun) VALUES (?, 1, ?)
    ON CONFLICT(kalit) DO UPDATE SET n = CASE WHEN korxona_chegara.kun = excluded.kun THEN korxona_chegara.n + 1 ELSE 1 END, kun = excluded.kun
    RETURNING n`).bind(kalit, k).first();
  return Number(r && r.n) <= max;
}

async function nomYoz(db, o, hz) {
  await db.prepare(`INSERT INTO korxona_nom (stir, nom, qisqa, izlov, viloyat, tuman, faol, yangilandi) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(stir) DO UPDATE SET nom = excluded.nom, qisqa = excluded.qisqa, izlov = excluded.izlov, viloyat = excluded.viloyat, tuman = excluded.tuman, faol = excluded.faol, yangilandi = excluded.yangilandi`)
    .bind(o.stir, o.nom || o.qisqa || o.stir, o.qisqa, izlovMatn((o.nom || '') + ' ' + (o.qisqa || '')), o.viloyat && o.viloyat.uz, o.tuman && o.tuman.uz, o.faol == null ? null : (o.faol ? 1 : 0), hz).run();
}

// GET /korxona?stir=123456789  |  GET /korxona?q=nom
export async function korxonaYol(req, url, env, javob, f = fetch) {
  if (url.pathname !== '/korxona' || req.method !== 'GET') return null;
  const db = env.DB; await korxonaJadval(db); const hz = Math.floor(Date.now() / 1000);
  const q = String(url.searchParams.get('q') || '').trim(), stirX = String(url.searchParams.get('stir') || '').replace(/\D/g, '');
  const stir = stirX || (/^\d{9}$/.test(q.replace(/\s/g, '')) ? q.replace(/\s/g, '') : '');

  if (!stir) {
    const iz = izlovMatn(q);
    if (iz.length < 3) return javob({ xato: 'qisqa' }, 400);
    const r = await db.prepare('SELECT stir, nom, qisqa, viloyat, tuman, faol FROM korxona_nom WHERE izlov LIKE ? ORDER BY CASE WHEN izlov LIKE ? THEN 0 ELSE 1 END, length(izlov) LIMIT 20')
      .bind('%' + iz.replace(/[%_]/g, '') + '%', iz.replace(/[%_]/g, '') + '%').all();
    return javob({ royxat: r.results || [] }, 200, { 'cache-control': 'public, max-age=300' });
  }
  if (!/^\d{9}$/.test(stir)) return javob({ xato: 'stir' }, 400);

  const k = await db.prepare('SELECT malumot, vaqt FROM korxona_kesh WHERE stir = ?').bind(stir).first();
  if (k && hz - Number(k.vaqt) < KESH_SONIYA) return javob({ korxona: JSON.parse(k.malumot), yangilangan: Number(k.vaqt) }, 200, { 'cache-control': 'public, max-age=900' });

  if (!env.SOLIQ_KEY) return k ? javob({ korxona: JSON.parse(k.malumot), yangilangan: Number(k.vaqt), eski: true }) : javob({ xato: 'sozlanmagan' }, 503);
  if (!(await chegaraOsh(db, await shaxsKaliti(req), KUNLIK_CHEGARA, hz))) return k ? javob({ korxona: JSON.parse(k.malumot), yangilangan: Number(k.vaqt), eski: true }) : javob({ xato: 'chegara' }, 429);
  if (!(await chegaraOsh(db, 'umumiy', UMUMIY_CHEGARA, hz))) return k ? javob({ korxona: JSON.parse(k.malumot), yangilangan: Number(k.vaqt), eski: true }) : javob({ xato: 'band' }, 503);

  let r, j = null, xatoMatn = '';
  try {
    r = await f(SOLIQ_API + stir + '?type=full', { headers: { 'X-API-KEY': env.SOLIQ_KEY, Accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
    const t = await r.text(); try { j = JSON.parse(t); } catch (e) { j = null; }
  } catch (e) { r = null; xatoMatn = String((e && (e.name + ': ' + e.message)) || e).slice(0, 160); }
  if (!r || !r.ok) {
    if (r && (r.status === 404 || r.status === 400)) return javob({ xato: 'topilmadi' }, 404);
    const kod = r ? r.status : 0;
    console.error('korxona soliq: ' + (r ? 'HTTP ' + kod : 'ulanmadi ' + xatoMatn));
    return k ? javob({ korxona: JSON.parse(k.malumot), yangilangan: Number(k.vaqt), eski: true }) : javob({ xato: 'manba', kod }, 502);
  }
  const o = ochiqQism(j);
  if (!o) return javob({ xato: 'topilmadi' }, 404);
  await db.prepare('INSERT INTO korxona_kesh (stir, malumot, vaqt) VALUES (?, ?, ?) ON CONFLICT(stir) DO UPDATE SET malumot = excluded.malumot, vaqt = excluded.vaqt').bind(stir, JSON.stringify(o), hz).run();
  await nomYoz(db, o, hz);
  return javob({ korxona: o, yangilangan: hz }, 200, { 'cache-control': 'public, max-age=900' });
}

// THE HISOBCHI — kabinet yordamchisi (Cloudflare Worker + D1).
// Maxfiy: BOT_TOKEN (Telegram bot kaliti). Ochiq sozlamalar: GOOGLE_CLIENT_ID, ADMIN_EMAIL, SAYT (https://thehisobchi.uz).
// Parol saqlanmaydi: kirish faqat Google yoki Telegram orqali. Sessiya — imzolangan qisqa belgi (30 kun).
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
async function hmac(keyBytes, msg) {
  const k = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return crypto.subtle.sign('HMAC', k, enc.encode(msg));
}
const sha256 = (s) => crypto.subtle.digest('SHA-256', enc.encode(s));
function teng(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }

// Telegram «Login Widget» ma'lumotini tekshirish: kalit = SHA256(bot_token), imzo = HMAC(kalit, saralangan "k=v" qatorlar)
export async function telegramTekshir(d, botToken, hozir = Date.now() / 1000) {
  if (!d || !d.hash || !d.id || !d.auth_date) return null;
  if (hozir - Number(d.auth_date) > 86400) return null;
  const qator = Object.keys(d).filter((k) => k !== 'hash' && d[k] != null).sort().map((k) => `${k}=${d[k]}`).join('\n');
  const imzo = hex(await hmac(await sha256(botToken), qator));
  return teng(imzo, String(d.hash)) ? { id: String(d.id), user: d.username ? String(d.username) : '' } : null;
}
async function sessKalit(env) { return hmac(enc.encode(env.BOT_TOKEN), 'th-kabinet-sessiya-v1'); }
export async function sessYasa(env, id, hozir = Date.now()) {
  const tana = `${id}.${Math.floor(hozir / 1000) + 30 * 86400}`;
  return `${tana}.${hex(await hmac(await sessKalit(env), tana))}`;
}
export async function sessOqi(env, belgi, hozir = Date.now()) {
  const p = String(belgi || '').split('.'); if (p.length !== 3) return null;
  const tana = `${p[0]}.${p[1]}`;
  if (!teng(hex(await hmac(await sessKalit(env), tana)), p[2])) return null;
  return Number(p[1]) > hozir / 1000 ? Number(p[0]) : null;
}
async function googleTekshir(credential, env) {
  const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential));
  if (!r.ok) return null; const j = await r.json();
  if (j.aud !== env.GOOGLE_CLIENT_ID || j.email_verified !== 'true' || !j.sub) return null;
  return { sub: String(j.sub), email: String(j.email || '').toLowerCase() };
}

const XIZMAT = ['buxgalteriya', 'soliq-hisobotlari', 'huquqiy-xizmat', 'kadr-va-ish-haqi', 'tekshiruv-va-xulosa', 'korxona-ochish', 'intellektual-mulk', 'manzil-va-kovorking', 'bojxona-tif', 'grant-va-subsidiya', 'ozini-band-qilgan', 'onlayn-yurist', 'ruxsatnomalar', 'tenderlar'];
const qisqa = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export function tozala(b) {
  const x = Array.isArray(b.xizmatlar) ? [...new Set(b.xizmatlar.filter((s) => XIZMAT.includes(s)))] : [];
  return { nom: qisqa(b.nom, 80), shahar: qisqa(b.shahar, 40), shahar_ru: qisqa(b.shahar_ru, 40), tur: qisqa(b.tur, 80), tur_ru: qisqa(b.tur_ru, 80), xizmatlar: x };
}
const koz = (h, env) => ({   // kabinet egasiga ko'rsatiladigan ko'rinish
  id: h.id, email: h.email || '', google: !!h.google_sub, telegram: !!h.tg_id, tg_user: h.tg_user || '',
  nom: h.nom || '', shahar: h.shahar || '', shahar_ru: h.shahar_ru || '', tur: h.tur || '', tur_ru: h.tur_ru || '',
  xizmatlar: JSON.parse(h.xizmatlar || '[]'), holat: h.holat, egasi: !!h.egasi || (!!h.email && h.email === String(env.ADMIN_EMAIL || '').toLowerCase()),
});

export default {
  async fetch(req, env) {
    const url = new URL(req.url), yol = url.pathname, sayt = env.SAYT || 'https://thehisobchi.uz';
    const cors = { 'Access-Control-Allow-Origin': sayt, 'Access-Control-Allow-Headers': 'content-type, authorization', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', Vary: 'Origin' };
    const javob = (o, s = 200, q = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', ...cors, ...q } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    try {
      const db = env.DB;
      const tana = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
      const kim = async () => { const id = await sessOqi(env, (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '')); return id ? db.prepare('SELECT * FROM hamkor WHERE id = ?').bind(id).first() : null; };
      const admin = (h) => !!h && (!!h.egasi || (!!h.email && h.email === String(env.ADMIN_EMAIL || '').toLowerCase()));

      // ---- ochiq: bitta yo'nalishdagi tasdiqlangan hamkorlar (saytdagi katalog shu yerdan o'qiydi)
      if (yol === '/royxat' && req.method === 'GET') {
        const y = url.searchParams.get('y') || ''; if (!XIZMAT.includes(y)) return javob({ royxat: [] });
        const r = await db.prepare("SELECT nom, shahar, shahar_ru, tur, tur_ru, tg_user, tek, yuqori, egasi FROM hamkor WHERE holat = 'tasdiq' AND tg_id IS NOT NULL AND xizmatlar LIKE ?").bind(`%"${y}"%`).all();
        return javob({ royxat: r.results.map((h) => ({ nom: h.nom, shahar: h.shahar, shahar_ru: h.shahar_ru, tur: h.tur, tur_ru: h.tur_ru, tg: h.tg_user ? 'https://t.me/' + h.tg_user : '', tek: !!h.tek, yuqori: !!h.yuqori, egasi: !!h.egasi })) }, 200, { 'cache-control': 'public, max-age=120' });
      }
      // Bot kaliti kiritilmaguncha kirish va kabinet yopiq turadi (kalitsiz sessiya imzosi ishonchsiz bo'lardi)
      if (!env.BOT_TOKEN || String(env.BOT_TOKEN).length < 30) return javob({ xato: 'sozlanmagan' }, 503);
      // ---- kirish
      if (yol === '/kir/google' && req.method === 'POST') {
        const g = await googleTekshir(tana.credential, env); if (!g) return javob({ xato: 'google' }, 401);
        let h = await db.prepare('SELECT * FROM hamkor WHERE google_sub = ?').bind(g.sub).first();
        if (!h) { await db.prepare("INSERT INTO hamkor (google_sub, email, holat, xizmatlar) VALUES (?, ?, 'qoralama', '[]')").bind(g.sub, g.email).run(); h = await db.prepare('SELECT * FROM hamkor WHERE google_sub = ?').bind(g.sub).first(); }
        return javob({ belgi: await sessYasa(env, h.id), men: koz(h, env) });
      }
      if (yol === '/kir/telegram' && req.method === 'POST') {
        const t = await telegramTekshir(tana, env.BOT_TOKEN); if (!t) return javob({ xato: 'telegram' }, 401);
        let h = await db.prepare('SELECT * FROM hamkor WHERE tg_id = ?').bind(t.id).first();
        if (!h) { await db.prepare("INSERT INTO hamkor (tg_id, tg_user, holat, xizmatlar) VALUES (?, ?, 'qoralama', '[]')").bind(t.id, t.user).run(); h = await db.prepare('SELECT * FROM hamkor WHERE tg_id = ?').bind(t.id).first(); }
        else if (t.user && t.user !== h.tg_user) await db.prepare('UPDATE hamkor SET tg_user = ? WHERE id = ?').bind(t.user, h.id).run();
        return javob({ belgi: await sessYasa(env, h.id), men: koz({ ...h, tg_user: t.user || h.tg_user }, env) });
      }
      const men = await kim(); if (!men) return javob({ xato: 'kirilmagan' }, 401);
      if (yol === '/men' && req.method === 'GET') return javob({ men: koz(men, env) });
      // ---- ikkinchi kirish usulini bog'lash yoki almashtirish (faqat yangisiga kirib tasdiqlash orqali; bittasi faqat bitta kabinetga)
      if (yol === '/bogla/google' && req.method === 'POST') {
        const g = await googleTekshir(tana.credential, env); if (!g) return javob({ xato: 'google' }, 401);
        const b = await db.prepare('SELECT id FROM hamkor WHERE google_sub = ? AND id <> ?').bind(g.sub, men.id).first(); if (b) return javob({ xato: 'band' }, 409);
        await db.prepare('UPDATE hamkor SET google_sub = ?, email = ? WHERE id = ?').bind(g.sub, g.email, men.id).run();
        return javob({ men: koz({ ...men, google_sub: g.sub, email: g.email }, env) });
      }
      if (yol === '/bogla/telegram' && req.method === 'POST') {
        const t = await telegramTekshir(tana, env.BOT_TOKEN); if (!t) return javob({ xato: 'telegram' }, 401);
        const b = await db.prepare('SELECT id FROM hamkor WHERE tg_id = ? AND id <> ?').bind(t.id, men.id).first(); if (b) return javob({ xato: 'band' }, 409);
        await db.prepare('UPDATE hamkor SET tg_id = ?, tg_user = ? WHERE id = ?').bind(t.id, t.user, men.id).run();
        return javob({ men: koz({ ...men, tg_id: t.id, tg_user: t.user }, env) });
      }
      // ---- ma'lumotni saqlash: har o'zgarish qayta ko'rib chiqishga ketadi (sayt egasining o'zi bundan mustasno)
      if (yol === '/men' && req.method === 'POST') {
        const m = tozala(tana); if (!m.nom || !m.xizmatlar.length) return javob({ xato: 'toliq-emas' }, 400);
        const holat = admin(men) ? 'tasdiq' : 'kutmoqda';
        await db.prepare("UPDATE hamkor SET nom = ?, shahar = ?, shahar_ru = ?, tur = ?, tur_ru = ?, xizmatlar = ?, holat = ?, egasi = ?, yangilangan = datetime('now') WHERE id = ?")
          .bind(m.nom, m.shahar, m.shahar_ru, m.tur, m.tur_ru, JSON.stringify(m.xizmatlar), holat, admin(men) ? 1 : 0, men.id).run();
        if (!admin(men) && env.ADMIN_CHAT) await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: env.ADMIN_CHAT, text: `Yangi ariza: ${m.nom} (${m.shahar}) — ${m.xizmatlar.length} ta xizmat.\n${sayt}/kabinet.html` }) }).catch(() => {});
        return javob({ men: koz({ ...men, ...m, xizmatlar: JSON.stringify(m.xizmatlar), holat }, env) });
      }
      if (yol === '/men/ochir' && req.method === 'POST') { await db.prepare('DELETE FROM hamkor WHERE id = ?').bind(men.id).run(); return javob({ ok: true }); }
      // ---- sayt egasi: arizalar va qaror
      if (!admin(men)) return javob({ xato: 'ruxsat-yoq' }, 403);
      if (yol === '/admin/arizalar' && req.method === 'GET') {
        const r = await db.prepare("SELECT * FROM hamkor WHERE holat IN ('kutmoqda', 'tasdiq', 'rad') ORDER BY holat = 'kutmoqda' DESC, yangilangan DESC LIMIT 500").all();
        return javob({ arizalar: r.results.map((h) => ({ ...koz(h, env), tek: !!h.tek, yuqori: !!h.yuqori })) });
      }
      if (yol === '/admin/qaror' && req.method === 'POST') {
        const q = { tasdiq: 'tasdiq', rad: 'rad' }[tana.qaror]; if (!q || !tana.id) return javob({ xato: 'qaror' }, 400);
        await db.prepare('UPDATE hamkor SET holat = ?, tek = ?, yuqori = ? WHERE id = ?').bind(q, tana.tek ? 1 : 0, tana.yuqori ? 1 : 0, Number(tana.id)).run();
        return javob({ ok: true });
      }
      return javob({ xato: 'topilmadi' }, 404);
    } catch (e) { return javob({ xato: 'ichki' }, 500); }
  },
};

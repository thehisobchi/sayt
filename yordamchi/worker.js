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
// sessiya berilgan vaqt (soniya): muddatdan 30 kun oldin
export function sessVaqt(belgi) { const p = String(belgi || '').split('.'); return p.length === 3 ? Number(p[1]) - 30 * 86400 : 0; }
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


// ---- Telegram bot orqali kirish (telefonda Telegram ilovasi o'zi ochiladi): sayt kod oladi -> t.me/bot?start=k_KOD ->
// bot «Tasdiqlash» tugmasini yuboradi -> foydalanuvchi bosadi -> sayt kodni tekshirib kiradi. Kod 10 daqiqa, bir martalik.
const TG_MUDDAT = 600;
async function tgJadval(db) {
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS tgkir (kod TEXT PRIMARY KEY, maqsad TEXT NOT NULL, hamkor_id INTEGER, tg_id TEXT, tg_user TEXT, holat TEXT NOT NULL DEFAULT \'kutmoqda\', vaqt INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)'),
  ]);
}
async function tgSir(env) { return hex(await hmac(enc.encode(env.BOT_TOKEN), 'th-webhook-v1')).slice(0, 48); }
function tasodif(n) { const b = new Uint8Array(n); crypto.getRandomValues(b); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
async function tgApi(env, usul, tana) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${usul}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(tana) });
  return r.json().catch(() => ({}));
}
async function tgWebhookOrnat(env, db, ozi) {
  ozi = String(env.WEBHOOK_ORIGIN || ozi).replace(/\/+$/, '');   // webhook doim bitta manzilda turadi (domenlar almashib ketmasin)
  const v = await db.prepare("SELECT v FROM sozlama WHERE k = 'webhook'").first();
  const kerak = `${ozi}/tg/webhook|v2`;
  if (v && v.v === kerak) return;
  const j = await tgApi(env, 'setWebhook', { url: `${ozi}/tg/webhook`, secret_token: await tgSir(env), allowed_updates: ['message', 'callback_query'], drop_pending_updates: true });
  if (j.ok) await db.prepare("INSERT INTO sozlama (k, v) VALUES ('webhook', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(kerak).run();
}

const XIZMAT = ['buxgalteriya', 'soliq-hisobotlari', 'huquqiy-xizmat', 'kadr-va-ish-haqi', 'tekshiruv-va-xulosa', 'korxona-ochish', 'intellektual-mulk', 'manzil-va-kovorking', 'bojxona-tif', 'grant-va-subsidiya', 'ozini-band-qilgan', 'onlayn-yurist', 'ruxsatnomalar', 'tenderlar'];
const qisqa = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
// telefon: faqat O'zbekiston raqami (+998 va 9 raqam); bo'sh bo'lishi mumkin; noto'g'ri bo'lsa null
export function telTozala(t) {
  let d = String(t == null ? '' : t).replace(/\D/g, '');
  if (!d) return '';
  if (d.length === 9) d = '998' + d;
  return /^998\d{9}$/.test(d) ? '+' + d : null;
}
export function tozala(b) {
  const x = Array.isArray(b.xizmatlar) ? [...new Set(b.xizmatlar.filter((s) => XIZMAT.includes(s)))] : [];
  return { nom: qisqa(b.nom, 80), shahar: qisqa(b.shahar, 40), shahar_ru: qisqa(b.shahar_ru, 40), tur: qisqa(b.tur, 80), tur_ru: qisqa(b.tur_ru, 80), tavsif: qisqa(b.tavsif, 160), telefon: telTozala(b.telefon), xizmatlar: x };
}
// yangi ustunlar (tavsif, telefon) — eski bazaga bir marta qo'shiladi
let ustunTayyor = false;
async function ustunlar(db) {
  if (ustunTayyor) return;
  const r = await db.prepare('PRAGMA table_info(hamkor)').all(); const bor = new Set((r.results || []).map((c) => c.name));
  for (const u of ['tavsif', 'telefon', 'chiq']) if (!bor.has(u)) await db.prepare(`ALTER TABLE hamkor ADD COLUMN ${u} ${u === 'chiq' ? 'INTEGER' : 'TEXT'}`).run();
  ustunTayyor = true;
}
const koz = (h, env) => ({   // kabinet egasiga ko'rsatiladigan ko'rinish
  id: h.id, email: h.email || '', google: !!h.google_sub, telegram: !!h.tg_id, tg_user: h.tg_user || '',
  nom: h.nom || '', shahar: h.shahar || '', shahar_ru: h.shahar_ru || '', tur: h.tur || '', tur_ru: h.tur_ru || '', tavsif: h.tavsif || '', telefon: h.telefon || '',
  xizmatlar: JSON.parse(h.xizmatlar || '[]'), holat: h.holat, egasi: !!h.egasi || (!!h.email && h.email === String(env.ADMIN_EMAIL || '').toLowerCase()),
});

export default {
  async fetch(req, env) {
    const url = new URL(req.url), yol = url.pathname, sayt = env.SAYT || 'https://thehisobchi.uz';
    const cors = { 'Access-Control-Allow-Origin': sayt, 'Access-Control-Allow-Headers': 'content-type, authorization', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', Vary: 'Origin' };
    const javob = (o, s = 200, q = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', ...cors, ...q } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    try {
      const db = env.DB; await ustunlar(db);
      const tana = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
      const kim = async () => { const b = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''); const id = await sessOqi(env, b); if (!id) return null; const h = await db.prepare('SELECT * FROM hamkor WHERE id = ?').bind(id).first(); if (h && h.chiq && sessVaqt(b) < h.chiq) return null; return h; };
      const admin = (h) => !!h && (!!h.egasi || (!!h.email && h.email === String(env.ADMIN_EMAIL || '').toLowerCase()));

      // ---- ochiq: bitta yo'nalishdagi tasdiqlangan hamkorlar (saytdagi katalog shu yerdan o'qiydi)
      if (yol === '/royxat' && req.method === 'GET') {
        const y = url.searchParams.get('y') || ''; if (!XIZMAT.includes(y)) return javob({ royxat: [] });
        const r = await db.prepare("SELECT id, nom, shahar, shahar_ru, tur, tur_ru, tavsif, telefon, xizmatlar, tg_user, tek, yuqori, egasi FROM hamkor WHERE holat = 'tasdiq' AND tg_id IS NOT NULL AND xizmatlar LIKE ?").bind(`%"${y}"%`).all();
        // telefon raqamining o'zi ro'yxatda berilmaydi (avtomatik yig'ib olinmasin) — «Raqamni ko'rsatish» bosilganda /tel dan olinadi
        return javob({ royxat: r.results.map((h) => ({ id: h.id, nom: h.nom, shahar: h.shahar, shahar_ru: h.shahar_ru, tur: h.tur, tur_ru: h.tur_ru, tavsif: h.tavsif || '', xizmatlar: JSON.parse(h.xizmatlar || '[]'), tg: h.tg_user ? 'https://t.me/' + h.tg_user : '', tel: !!h.telefon, tek: !!h.tek, yuqori: !!h.yuqori, egasi: !!h.egasi })) }, 200, { 'cache-control': 'public, max-age=120' });
      }
      if (yol === '/tel' && req.method === 'GET') {
        const h = await db.prepare("SELECT telefon FROM hamkor WHERE id = ? AND holat = 'tasdiq'").bind(Number(url.searchParams.get('id') || 0)).first();
        return javob({ telefon: (h && h.telefon) || '' }, h && h.telefon ? 200 : 404, { 'cache-control': 'no-store' });
      }
      // Bot kaliti kiritilmaguncha kirish va kabinet yopiq turadi (kalitsiz sessiya imzosi ishonchsiz bo'lardi)
      if (!env.BOT_TOKEN || String(env.BOT_TOKEN).length < 30) return javob({ xato: 'sozlanmagan' }, 503);
      // ---- Telegram bot: Telegram serveri chaqiradi (maxfiy sarlavha bilan)
      if (yol === '/tg/webhook' && req.method === 'POST') {
        if (!teng(req.headers.get('x-telegram-bot-api-secret-token') || '', await tgSir(env))) return new Response('', { status: 403 });
        await tgJadval(db); const u = tana, hozir = Math.floor(Date.now() / 1000);
        if (u.message && u.message.chat && u.message.chat.type === 'private') {
          const m = u.message, k = /^\/start\s+k_([A-Za-z0-9_-]{16,40})$/.exec(String(m.text || '').trim()), tk = /^\/start\s+t_([A-Za-z0-9_-]{16,40})$/.exec(String(m.text || '').trim());
          if (tk) {   // telefon raqamini ulashish: kodni shu Telegram foydalanuvchisiga bog'lab, «Raqamni ulashish» tugmasini yuboramiz
            const r = await db.prepare("SELECT * FROM tgkir WHERE kod = ? AND maqsad = 'tel'").bind(tk[1]).first();
            const h = r ? await db.prepare('SELECT tg_id FROM hamkor WHERE id = ?').bind(r.hamkor_id).first() : null;
            if (!r || r.holat !== 'kutmoqda' || hozir - r.vaqt > TG_MUDDAT) await tgApi(env, 'sendMessage', { chat_id: m.chat.id, text: 'Bu havola eskirgan. Saytda qayta bosing.\n\nСсылка устарела. Нажмите на сайте ещё раз.' });
            else if (!h || String(h.tg_id) !== String(m.from.id)) await tgApi(env, 'sendMessage', { chat_id: m.chat.id, text: 'Raqamni faqat kabinetingizga bog‘langan Telegram hisobidan ulashish mumkin.\n\nНомер можно передать только из Telegram-аккаунта, привязанного к вашему кабинету.' });
            else { await db.prepare('UPDATE tgkir SET tg_id = ? WHERE kod = ?').bind(String(m.from.id), tk[1]).run();
              await tgApi(env, 'sendMessage', { chat_id: m.chat.id, text: 'Telefon raqamingizni saytdagi kartangizga qo‘shish uchun pastdagi tugmani bosing.\n\nЧтобы добавить номер в вашу карточку на сайте, нажмите кнопку ниже.', reply_markup: { keyboard: [[{ text: '📱 Raqamni ulashish / Поделиться номером', request_contact: true }]], resize_keyboard: true, one_time_keyboard: true } }); }
          } else if (m.contact) {
            const c = m.contact, tel = telTozala(c.phone_number);
            const r = await db.prepare("SELECT * FROM tgkir WHERE maqsad = 'tel' AND tg_id = ? AND holat = 'kutmoqda' AND vaqt >= ? ORDER BY vaqt DESC").bind(String(m.from.id), hozir - TG_MUDDAT).first();
            let matn;
            if (!r) matn = 'Avval saytda «Raqamni Telegram orqali ulashish» tugmasini bosing.\n\nСначала нажмите на сайте «Передать номер через Telegram».';
            else if (String(c.user_id || '') !== String(m.from.id)) matn = 'Faqat o‘zingizning raqamingizni ulashing (pastdagi tugma orqali).\n\nПоделитесь только своим номером (кнопкой ниже).';
            else if (!tel) matn = 'Hozircha faqat O‘zbekiston raqamlari qabul qilinadi.\n\nПока принимаются только номера Узбекистана.';
            else { await db.batch([db.prepare('UPDATE hamkor SET telefon = ? WHERE id = ?').bind(tel, r.hamkor_id), db.prepare("UPDATE tgkir SET holat = 'tasdiq' WHERE kod = ?").bind(r.kod)]);
              matn = '✅ Raqam saqlandi. Brauzerga qayting — sahifa o‘zi yangilanadi.\n✅ Номер сохранён. Вернитесь в браузер — страница обновится сама.'; }
            await tgApi(env, 'sendMessage', { chat_id: m.chat.id, text: matn, reply_markup: { remove_keyboard: true } });
          } else if (k) {   // kirish: bot darhol tasdiqlaydi (qo'shimcha tugmasiz); «Bu men emasman» — xavfsizlik uchun
            const r = await db.prepare('SELECT * FROM tgkir WHERE kod = ?').bind(k[1]).first();
            if (!r || r.holat !== 'kutmoqda' || hozir - r.vaqt > TG_MUDDAT) await tgApi(env, 'sendMessage', { chat_id: m.chat.id, text: 'Bu kirish havolasi eskirgan. Saytda «Telegram orqali kirish»ni qayta bosing.\n\nСсылка для входа устарела. Нажмите «Войти через Telegram» на сайте ещё раз.' });
            else {
              await db.prepare("UPDATE tgkir SET holat = 'tasdiq', tg_id = ?, tg_user = ? WHERE kod = ? AND holat = 'kutmoqda'").bind(String(m.from.id), m.from.username ? String(m.from.username) : '', k[1]).run();
              await tgApi(env, 'sendMessage', { chat_id: m.chat.id, text: '✅ Kirdingiz. THE HISOBCHI sahifasiga qayting.\n✅ Вы вошли. Вернитесь на страницу THE HISOBCHI.' });
            }
          } else if (/^\/chiqish\b/.test(String(m.text || ''))) {   // xavfsizlik: shu Telegram hisobining barcha sessiyalarini yopish
            await db.prepare('UPDATE hamkor SET chiq = ? WHERE tg_id = ?').bind(hozir + 1, String(m.from.id)).run();
            await tgApi(env, 'sendMessage', { chat_id: m.chat.id, text: '✅ Barcha qurilmalarda saytdan chiqildi.\n✅ Выполнен выход на всех устройствах.' });
          } else if (/^\/start\b/.test(String(m.text || ''))) {
            await tgApi(env, 'sendMessage', { chat_id: m.chat.id, text: 'Assalomu alaykum! Bu THE HISOBCHI saytiga kirish boti. Saytda «Kiriş» → «Telegram orqali kirish» tugmasini bosing.\n\nЗдравствуйте! Это бот для входа на сайт THE HISOBCHI. На сайте нажмите «Вход» → «Войти через Telegram».' });
          }
        }
        if (u.callback_query) {
          const c = u.callback_query, d = /^(ok|yoq):([A-Za-z0-9_-]{16,40})$/.exec(String(c.data || ''));
          let matn = 'Havola eskirgan. / Ссылка устарела.';
          if (d) {
            const r = await db.prepare('SELECT * FROM tgkir WHERE kod = ?').bind(d[2]).first();
            if (r && r.holat === 'kutmoqda' && hozir - r.vaqt <= TG_MUDDAT) {
              if (d[1] === 'ok') { await db.prepare("UPDATE tgkir SET holat = 'tasdiq', tg_id = ?, tg_user = ? WHERE kod = ? AND holat = 'kutmoqda'").bind(String(c.from.id), c.from.username ? String(c.from.username) : '', d[2]).run(); matn = '✅ Tasdiqlandi. Saytga qayting — u o‘zi kiradi.\n✅ Подтверждено. Вернитесь на сайт — вход выполнится сам.'; }
              else { await db.prepare('DELETE FROM tgkir WHERE kod = ?').bind(d[2]).run(); matn = 'Bekor qilindi. / Отменено.'; }
            } else if (d[1] === 'yoq') {   // kirish allaqachon bajarilgan bo'lsa ham — shu Telegram hisobining barcha sessiyalari yopiladi
              await db.prepare('UPDATE hamkor SET chiq = ? WHERE tg_id = ?').bind(hozir + 1, String(c.from.id)).run();
              matn = '🔒 Barcha kirishlar bekor qilindi. Saytga faqat o‘zingiz kirishingiz mumkin.\n🔒 Все входы отменены.';
            }
          }
          await tgApi(env, 'answerCallbackQuery', { callback_query_id: c.id });
          if (c.message) await tgApi(env, 'editMessageText', { chat_id: c.message.chat.id, message_id: c.message.message_id, text: matn });
        }
        return new Response('ok');
      }
      // ---- holat tekshiruvi: Telegram webhook ulanganmi (kalitsiz, faqat holat)
      if (yol === '/tg/tekshir' && req.method === 'GET') {
        await tgJadval(db); await tgWebhookOrnat(env, db, url.origin);
        const j = await tgApi(env, 'getWebhookInfo', {}); const r = j.result || {};
        return javob({ ok: !!j.ok, url: r.url || '', kutilayotgan: r.pending_update_count || 0, oxirgi_xato: r.last_error_message || '', xato_vaqti: r.last_error_date || 0 }, 200, { 'cache-control': 'no-store' });
      }
      // ---- sayt: kirish kodini olish (bog'lash uchun sessiya bilan)
      if (yol === '/tg/boshla' && req.method === 'POST') {
        await tgJadval(db); await tgWebhookOrnat(env, db, url.origin);
        const maqsad = tana.maqsad === 'bogla' || tana.maqsad === 'tel' ? tana.maqsad : 'kir'; let hid = null;
        if (maqsad !== 'kir') { const h = await kim(); if (!h) return javob({ xato: 'kirilmagan' }, 401); hid = h.id; }
        const kod = tasodif(18), hozir = Math.floor(Date.now() / 1000);
        await db.batch([db.prepare('DELETE FROM tgkir WHERE vaqt < ?').bind(hozir - TG_MUDDAT * 3), db.prepare('INSERT INTO tgkir (kod, maqsad, hamkor_id, vaqt) VALUES (?, ?, ?, ?)').bind(kod, maqsad, hid, hozir)]);
        const bot = String(env.BOT_USERNAME || 'thehisobchi_kabinet_bot');
        return javob({ kod, havola: `https://t.me/${bot}?start=${maqsad === 'tel' ? 't' : 'k'}_${kod}`, muddat: TG_MUDDAT });
      }
      // ---- sayt: kod tasdiqlandimi? Tasdiqlangan bo'lsa — kiradi (yoki bog'laydi) va kod o'chiriladi
      if (yol === '/tg/holat' && req.method === 'POST') {
        await tgJadval(db); const hozir = Math.floor(Date.now() / 1000);
        const r = await db.prepare('SELECT * FROM tgkir WHERE kod = ?').bind(String(tana.kod || '')).first();
        if (!r || hozir - r.vaqt > TG_MUDDAT) return javob({ xato: 'eskirgan' }, 410);
        if (r.holat !== 'tasdiq') return javob({ kutish: true });
        await db.prepare('DELETE FROM tgkir WHERE kod = ?').bind(r.kod).run();
        if (r.maqsad === 'tel') { const h = await kim(); if (!h || h.id !== r.hamkor_id) return javob({ xato: 'kirilmagan' }, 401); return javob({ men: koz(h, env) }); }
        if (r.maqsad === 'bogla') {
          const h = await kim(); if (!h || h.id !== r.hamkor_id) return javob({ xato: 'kirilmagan' }, 401);
          const b = await db.prepare('SELECT id FROM hamkor WHERE tg_id = ? AND id <> ?').bind(r.tg_id, h.id).first(); if (b) return javob({ xato: 'band' }, 409);
          await db.prepare('UPDATE hamkor SET tg_id = ?, tg_user = ? WHERE id = ?').bind(r.tg_id, r.tg_user, h.id).run();
          return javob({ men: koz({ ...h, tg_id: r.tg_id, tg_user: r.tg_user }, env) });
        }
        let h = await db.prepare('SELECT * FROM hamkor WHERE tg_id = ?').bind(r.tg_id).first();
        if (!h) { await db.prepare("INSERT INTO hamkor (tg_id, tg_user, holat, xizmatlar) VALUES (?, ?, 'qoralama', '[]')").bind(r.tg_id, r.tg_user).run(); h = await db.prepare('SELECT * FROM hamkor WHERE tg_id = ?').bind(r.tg_id).first(); }
        else if (r.tg_user && r.tg_user !== h.tg_user) await db.prepare('UPDATE hamkor SET tg_user = ? WHERE id = ?').bind(r.tg_user, h.id).run();
        return javob({ belgi: await sessYasa(env, h.id), men: koz({ ...h, tg_user: r.tg_user || h.tg_user }, env) });
      }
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
        await db.prepare("UPDATE hamkor SET nom = ?, shahar = ?, shahar_ru = ?, tur = ?, tur_ru = ?, tavsif = ?, xizmatlar = ?, holat = ?, egasi = ?, yangilangan = datetime('now') WHERE id = ?")
          .bind(m.nom, m.shahar, m.shahar_ru, m.tur, m.tur_ru, m.tavsif, JSON.stringify(m.xizmatlar), holat, admin(men) ? 1 : 0, men.id).run();
        if (!admin(men) && env.ADMIN_CHAT) await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: env.ADMIN_CHAT, text: `Yangi ariza: ${m.nom} (${m.shahar}) — ${m.xizmatlar.length} ta xizmat.\n${sayt}/kabinet.html` }) }).catch(() => {});
        return javob({ men: koz({ ...men, ...m, telefon: men.telefon, xizmatlar: JSON.stringify(m.xizmatlar), holat }, env) });
      }
      if (yol === '/men/tel-ochir' && req.method === 'POST') { await db.prepare('UPDATE hamkor SET telefon = NULL WHERE id = ?').bind(men.id).run(); return javob({ men: koz({ ...men, telefon: '' }, env) }); }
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

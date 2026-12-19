// THE HISOBCHI — kabinet yordamchisi (Cloudflare Worker + D1).
// Maxfiy: BOT_TOKEN (@thehisobchi_kabinet_bot — hamkorlar), ALOQA_TOKEN (@TheHisobchiAloqaBot — mijozlar), BOSHQARUV_TOKEN (Boshqaruv boti — faqat ega), SAYT_BOT_TOKEN (@TheHisobchiBot — saytning Telegram nusxasi). Ochiq sozlamalar: GOOGLE_CLIENT_ID, ADMIN_EMAIL, SAYT (https://thehisobchi.uz).
// Parol saqlanmaydi: kirish faqat Google yoki Telegram orqali. Sessiya — imzolangan qisqa belgi (30 kun).
import { opYol, mijozYozdi, opYozdi, xabarMazmuni, bahoQoy, opJadval } from './operator.js';
import { arizaYol, arizaBot, arizaTugma, arizaTozalash } from './ariza.js';
import { galYol, galJadval, galFaol, galochkaCron, nomTozala, GAL_YOLLAR, otkazTugma, xodimRuxsat, jurnalYoz, raqam, raqamYukla } from './galochka.js';
import { kalYol, kalBot, kalTugma, kalEslat, kalAdmin } from './kalendar.js';
import { korxonaYol } from './korxona.js';
import { ktSinxron, ktChiqar, ktTugma, ktHolat, ktQosh } from './kontent.js';
import { aiHaftalik, aiQoralama, isoHafta } from './aikontent.js';
import { saytKuzat, nazoratKuzat } from './kuzatuv.js';
import { malOl, cbKuzat, malTugma } from './malumot.js';
import { sbKeldi, sbSozla, sbSir, sbApi } from './saytbot.js';
import { izohSozla } from './botizoh.js';
import { hbKeldi, hbSozla, hbSir, hbApi, hbTozala, hbUlashHavola, HB_USER } from './hamkorbot.js';
import { hisobYol } from './hisob.js';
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
  if (!teng(imzo, String(d.hash))) return null;
  const rasm = /^https:\/\/t\.me\/i\/userpic\//.test(String(d.photo_url || '')) ? String(d.photo_url).slice(0, 400) : '';
  return { id: String(d.id), user: d.username ? String(d.username) : '', ism: [d.first_name, d.last_name].filter(Boolean).join(' ').replace(/[<>\u0000-\u001f]/g, ' ').trim().slice(0, 80), rasm };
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
  const rasm = /^https:\/\/[a-z0-9.-]+\.googleusercontent\.com\//.test(String(j.picture || '')) ? String(j.picture).slice(0, 400) : '';   // Google profil rasmi (faqat Google manzili)
  return { sub: String(j.sub), email: String(j.email || '').toLowerCase(), ism: String(j.name || '').replace(/[<>\u0000-\u001f]/g, ' ').trim().slice(0, 80), rasm };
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
// Telegram'ga fayl (hujjat) yuboriş — multipart; muvaffaqiyatli bölsa true
async function tgFaylYubor(env, chat, nom, bayt, izoh) {
  try {
    const f = new FormData(); f.append('chat_id', String(chat)); if (izoh) f.append('caption', izoh);
    f.append('document', new Blob([bayt], { type: 'application/octet-stream' }), nom);
    const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendDocument`, { method: 'POST', body: f });
    const j = await r.json().catch(() => ({})); return !!j.ok;
  } catch { return false; }
}
async function tgWebhookOrnat(env, db, ozi) {
  ozi = String(env.WEBHOOK_ORIGIN || ozi).replace(/\/+$/, '');   // webhook doim bitta manzilda turadi (domenlar almashib ketmasin)
  const v = await db.prepare("SELECT v FROM sozlama WHERE k = 'webhook'").first();
  const kerak = `${ozi}/tg/webhook|v2`;
  if (v && v.v === kerak) return;
  const j = await tgApi(env, 'setWebhook', { url: `${ozi}/tg/webhook`, secret_token: await tgSir(env), allowed_updates: ['message', 'callback_query'], drop_pending_updates: true });
  if (j.ok) await db.prepare("INSERT INTO sozlama (k, v) VALUES ('webhook', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(kerak).run();
}

// ===== Boshqaruv boti — FAQAT sayt egasi uchun (12.12.2026): kanal postlari tasdig'i, kunlik hisobotlar, ogohlantirishlar.
// Kalit: Cloudflare'dagi BOSHQARUV_TOKEN siri. Ega botni /start qilmaguncha xabarlar eski yo'l bilan ketadi (hech narsa yo'qolmaydi).
// Botlar vazifasi: @TheHisobchiAloqaBot — faqat mijozlar; @thehisobchi_kabinet_bot — faqat hamkorlar (kirish, ariza xabarlari); Boshqaruv — faqat ega.
// @TheHisobchiBot — saytning Telegramdagi nusxasi uchun saqlangan (hali ulanmagan).
async function bApi(env, usul, tana) {
  if (!env.BOSHQARUV_TOKEN) return { ok: false, description: 'BOSHQARUV_TOKEN yo‘q' };
  const r = await fetch(`https://api.telegram.org/bot${env.BOSHQARUV_TOKEN}/${usul}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(tana) });
  return r.json().catch(() => ({ ok: false }));
}
async function bSir(env) { return hex(await hmac(enc.encode(env.BOSHQARUV_TOKEN), 'th-boshqaruv-v1')).slice(0, 48); }
async function bJadval(db) { await db.prepare('CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)').run(); }
async function bUlangan(db, env) {
  if (!env.BOSHQARUV_TOKEN) return false;
  await bJadval(db);
  const v = await db.prepare("SELECT v FROM sozlama WHERE k = 'boshqaruv_ega'").first().catch(() => null);
  return !!(v && v.v && String(v.v) === String(await egaChatOl(db, env)));
}
// kanalga post chiqaradigan va egaga ko'rinish yuboradigan bot: Boshqaruv (ulangan bo'lsa)
async function xizmatBot(db, env) {
  const a = (u, t) => aloqaApi(env, u, t), b = (u, t) => bApi(env, u, t);
  // ulanmagan bo'lsa: ko'rinishlar yuborilmaydi (korsatma), allaqachon tasdiqlangan postlar Aloqa boti orqali kanalga chiqadi
  return (await bUlangan(db, env)) ? { nom: 'boshqaruv', api: b, kanalApi: b, apilar: { boshqaruv: b, aloqa: a } } : { nom: 'aloqa', korsatma: true, api: a, kanalApi: a, apilar: { aloqa: a, boshqaruv: b } };
}
async function bWebhook(env, db, ozi) {
  await bJadval(db);
  ozi = String(env.WEBHOOK_ORIGIN || ozi).replace(/\/+$/, '');
  const kerak = `${ozi}/boshqaruv/webhook|v1`, v = await db.prepare("SELECT v FROM sozlama WHERE k = 'boshqaruv_webhook'").first();
  if (v && v.v === kerak) return;
  const j = await bApi(env, 'setWebhook', { url: `${ozi}/boshqaruv/webhook`, secret_token: await bSir(env), allowed_updates: ['message', 'callback_query'], drop_pending_updates: false });
  if (j.ok) await db.prepare("INSERT INTO sozlama (k, v) VALUES ('boshqaruv_webhook', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(kerak).run();
}
const B_ULANDI = '✅ Ulandingiz. Bu bot faqat siz uçun: kanal postlarini tasdiqlaş, kunlik hisobotlar va ogohlantirişlar şu yerga keladi.\nMijozlar murojaati — operator panelida, hamkorlar xabarlari — @thehisobchi_kabinet_bot’da.';
const B_BEGONA = 'Bu bot faqat THE HISOBCHI ma’muriyati uçun.\nSavolingiz bo‘lsa: @TheHisobchiAloqaBot\n\nЭтот бот только для администрации THE HISOBCHI.\nПо вопросам: @TheHisobchiAloqaBot';
async function bKeldi(env, db, m) {
  if (!m || !m.chat || m.chat.type !== 'private' || !m.from || m.from.is_bot) return;
  const ega = String((await egaChatOl(db, env)) || '');
  if (!ega || String(m.from.id) !== ega) { await bApi(env, 'sendMessage', { chat_id: m.chat.id, text: B_BEGONA }); return; }
  await bJadval(db);
  await db.prepare("INSERT INTO sozlama (k, v) VALUES ('boshqaruv_ega', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(ega).run();
  await bApi(env, 'sendMessage', { chat_id: m.chat.id, text: B_ULANDI });
}

// ===== @TheHisobchiAloqaBot — mijozlar murojaati (07.12.2026). Kalit: Cloudflare'dagi ALOQA_TOKEN siri.
// Mijoz yozgan har bir xabar sayt egasiga keladi; ega o'sha xabarga «Javob berish» (reply) qilsa, bot javobni mijozga yetkazadi.
async function aloqaApi(env, usul, tana) {
  const r = await fetch(`https://api.telegram.org/bot${env.ALOQA_TOKEN}/${usul}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(tana) });
  return r.json().catch(() => ({}));
}
async function aloqaSir(env) { return hex(await hmac(enc.encode(env.ALOQA_TOKEN), 'th-aloqa-v1')).slice(0, 48); }
async function aloqaJadval(db) {
  await db.prepare('CREATE TABLE IF NOT EXISTS aloqa_xabar (admin_msg INTEGER PRIMARY KEY, chat_id INTEGER NOT NULL, vaqt TEXT DEFAULT CURRENT_TIMESTAMP)').run();
  await db.prepare('CREATE TABLE IF NOT EXISTS aloqa_mijoz (chat_id INTEGER PRIMARY KEY, ism TEXT, user TEXT, oxirgi_avto INTEGER DEFAULT 0, soni INTEGER DEFAULT 0, vaqt TEXT DEFAULT CURRENT_TIMESTAMP)').run();
  const r = await db.prepare('PRAGMA table_info(aloqa_mijoz)').all();
  if (!(r.results || []).some((c) => c.name === 'manba')) await db.prepare('ALTER TABLE aloqa_mijoz ADD COLUMN manba TEXT').run();
}
// panel rejimi: 'panel' bo'lsa mijoz xabarlari sayt egasining Telegramiga emas, faqat operator paneliga tushadi
async function aloqaRejim(db) { try { const v = await db.prepare("SELECT v FROM sozlama WHERE k = 'aloqa_rejim'").first(); return (v && v.v) || 'telegram'; } catch (e) { return 'telegram'; } }
// mijozga Telegram orqali yuborish (operator panelidan)
async function aloqaYubor(env, m, matn, q = {}) {
  if (m.kanal !== 'tg') return { ok: false, xato: 'kanal' };
  const j = q.baho
    ? await aloqaApi(env, 'sendMessage', { chat_id: m.mijoz, text: 'Murojaatingiz yakunlandi. Xizmatimizni baholang:\nОбращение завершено. Оцените нашу работу:', reply_markup: { inline_keyboard: [[1, 2, 3, 4, 5].map((b) => ({ text: '⭐'.repeat(b), callback_data: `baho:${q.baho}:${b}` }))] } })
    : await aloqaApi(env, 'sendMessage', { chat_id: m.mijoz, text: matn });
  return j.ok ? { ok: true, message_id: j.result && j.result.message_id } : { ok: false, xato: String(j.description || 'xato').slice(0, 150) };
}
// Telegram faylini xodimga ko'rsatish (bot kaliti brauzerga chiqmaydi)
async function aloqaFayl(env, f) {
  const g = await aloqaApi(env, 'getFile', { file_id: f.id });
  if (!g.ok || !g.result || !g.result.file_path) return new Response('fayl topilmadi', { status: 404 });
  const r = await fetch(`https://api.telegram.org/file/bot${env.ALOQA_TOKEN}/${g.result.file_path}`);
  const tur = { rasm: 'image/jpeg', ovoz: 'audio/ogg' }[f.tur] || r.headers.get('content-type') || 'application/octet-stream';
  const h = { 'content-type': tur, 'cache-control': 'private, max-age=3600', 'Access-Control-Allow-Origin': 'https://thehisobchi.uz' };
  if (f.tur === 'hujjat') h['content-disposition'] = `attachment; filename*=UTF-8''${encodeURIComponent(f.nom || 'fayl')}`;
  return new Response(r.body, { status: r.status, headers: h });
}
async function aloqaWebhook(env, db, ozi) {
  ozi = String(env.WEBHOOK_ORIGIN || ozi).replace(/\/+$/, '');
  const kerak = `${ozi}/aloqa/webhook|v2`, v = await db.prepare("SELECT v FROM sozlama WHERE k = 'aloqa_webhook'").first();
  if (v && v.v === kerak) return;
  const j = await aloqaApi(env, 'setWebhook', { url: `${ozi}/aloqa/webhook`, secret_token: await aloqaSir(env), allowed_updates: ['message', 'callback_query'], drop_pending_updates: false });
  if (j.ok) await db.prepare("INSERT INTO sozlama (k, v) VALUES ('aloqa_webhook', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(kerak).run();
}
const ALOQA_SALOM = 'Assalomu alaykum! Bu THE HISOBCHI’ning aloqa boti.\nSavolingizni istalgan vaqtda şu yerga yozing — mutaxassis 9:00 dan 18:00 gaça javob beradi. Hujjat, rasm yoki ovozli xabar ham yuboriş mumkin.\n\nЗдравствуйте! Это бот для связи с THE HISOBCHI.\nПишите в любое время — специалист ответит с 9:00 до 18:00. Можно отправить документ, фото или голосовое сообщение.';
// Javob vaqti 9:00–18:00 (Toshkent). Bu vaqtdan taşqari yozganga javob qaçon kelişi aytiladi (Bratan qarori, 2026-12-19).
const ALOQA_QABUL = (hz = Date.now()) => { const s = new Date(hz + 5 * 3600 * 1000).getUTCHours(), ish = s >= 9 && s < 18;
  return ish ? '✅ Xabaringiz qabul qilindi. Mutaxassis tez orada javob beradi.\n✅ Ваше сообщение получено. Специалист скоро ответит.'
    : '✅ Xabaringiz qabul qilindi. Javobni 9:00 dan 18:00 gaça beramiz.\n✅ Ваше сообщение получено. Ответим с 9:00 до 18:00.'; };
async function aloqaKeldi(env, db, m) {
  if (!m || !m.chat || m.chat.type !== 'private' || !m.from || m.from.is_bot) return;
  await aloqaJadval(db);
  const ega = String((await egaChatOl(db, env)) || '');
  if (ega && String(m.chat.id) === ega) {   // sayt egasi: mijozga javob
    const r = m.reply_to_message && await db.prepare('SELECT chat_id FROM aloqa_xabar WHERE admin_msg = ?').bind(m.reply_to_message.message_id).first();
    if (!r && /^\/start\b/.test(m.text || '')) { await aloqaApi(env, 'sendMessage', { chat_id: m.chat.id, text: '✅ Siz THE HISOBCHI egasi sifatida ulandingiz. Mijozlar yozgan xabarlar şu yerga keladi; javob beriş uçun xabarga «Ответить» (reply) qilib yozing.' }); return; }
    if (!r) { await aloqaApi(env, 'sendMessage', { chat_id: m.chat.id, text: 'Mijozga javob beriş uçun uning xabariga «Ответить» (reply) qilib yozing. Bot javobingizni mijozga yetkazadi.' }); return; }
    const j = await aloqaApi(env, 'copyMessage', { chat_id: r.chat_id, from_chat_id: m.chat.id, message_id: m.message_id });
    if (j.ok) await db.prepare('INSERT OR REPLACE INTO aloqa_xabar (admin_msg, chat_id) VALUES (?, ?)').bind(m.message_id, r.chat_id).run();
    if (j.ok) try {   // panelda ham ko'rinsin: ochiq murojaatga sayt egasining javobi sifatida
      await opJadval(db); const eh = await db.prepare('SELECT id FROM hamkor WHERE egasi = 1 ORDER BY id LIMIT 1').first();
      const mr = await db.prepare("SELECT id, holat FROM mur WHERE kanal = 'tg' AND mijoz = ? AND holat <> 'yopildi' ORDER BY id DESC LIMIT 1").bind(String(r.chat_id)).first();
      if (mr && eh) { if (mr.holat === 'navbat') await db.prepare("UPDATE mur SET holat = 'jarayon', op_id = ?, qabul = ? WHERE id = ?").bind(eh.id, Math.floor(Date.now() / 1000), mr.id).run();
        const x = xabarMazmuni(m); await opYozdi(db, mr.id, eh.id, x.matn, x.fayl, j.result && j.result.message_id); }
    } catch (e) { console.log('panel yozuv', e && e.message); }
    await aloqaApi(env, 'sendMessage', { chat_id: m.chat.id, reply_to_message_id: m.message_id, text: j.ok ? '✓ Mijozga yuborildi' : '⚠️ Yuborilmadi: ' + String(j.description || 'xato').slice(0, 150) });
    return;
  }
  const ism = qisqa([m.from.first_name, m.from.last_name].filter(Boolean).join(' '), 80), user = m.from.username ? '@' + m.from.username : '';
  if (/^\/start\b/.test(m.text || '')) {
    const manba = (/^\/start\s+([a-z0-9_]{2,30})$/i.exec(String(m.text).trim()) || [])[1] || '';
    await aloqaApi(env, 'sendMessage', { chat_id: m.chat.id, text: ALOQA_SALOM, reply_markup: { inline_keyboard: [[{ text: '🌐 thehisobchi.uz', url: env.SAYT || 'https://thehisobchi.uz' }, { text: '📢 Kanal / Канал', url: 'https://t.me/thehisobchi' }]] } });
    await db.prepare("INSERT INTO aloqa_mijoz (chat_id, ism, user, manba) VALUES (?, ?, ?, ?) ON CONFLICT(chat_id) DO UPDATE SET ism = excluded.ism, user = excluded.user, manba = CASE WHEN excluded.manba <> '' THEN excluded.manba ELSE aloqa_mijoz.manba END").bind(m.chat.id, ism, user, manba.toLowerCase()).run();
    if (ega && (await aloqaRejim(db)) !== 'panel') await aloqaApi(env, 'sendMessage', { chat_id: ega, text: `👋 Yangi mijoz botni oçdi: ${ism}${user ? ' (' + user + ')' : ''}${manba ? ' — manba: ' + manba : ''}` });
    return;
  }
  const s = await db.prepare('SELECT oxirgi_avto, soni, manba FROM aloqa_mijoz WHERE chat_id = ?').bind(m.chat.id).first();
  const xm = xabarMazmuni(m);
  try { await mijozYozdi(db, { kanal: 'tg', mijoz: m.chat.id, ism, user, manba: (s && s.manba) || '', matn: xm.matn, fayl: xm.fayl, tg_msg: m.message_id }); } catch (e) { console.log('panel yozuv', e && e.message); }
  if (ega && (await aloqaRejim(db)) !== 'panel') {
  const h = await aloqaApi(env, 'sendMessage', { chat_id: ega, text: `📩 ${ism}${user ? ' (' + user + ')' : ''}${s && s.soni ? '' : ' — yangi mijoz'}\nJavob beriş uçun pastdagi xabarga «Ответить» qiling.` });
  const c = await aloqaApi(env, 'copyMessage', { chat_id: ega, from_chat_id: m.chat.id, message_id: m.message_id });
  for (const x of [h, c]) if (x && x.ok && x.result && x.result.message_id) await db.prepare('INSERT OR REPLACE INTO aloqa_xabar (admin_msg, chat_id) VALUES (?, ?)').bind(x.result.message_id, m.chat.id).run();
  }
  const hozir = Math.floor(Date.now() / 1000);
  await db.prepare('INSERT INTO aloqa_mijoz (chat_id, ism, user, soni) VALUES (?, ?, ?, 1) ON CONFLICT(chat_id) DO UPDATE SET ism = excluded.ism, user = excluded.user, soni = soni + 1').bind(m.chat.id, ism, user).run();
  if (!s || hozir - (s.oxirgi_avto || 0) > 6 * 3600) {   // avtomatik javob: 6 soatda bir marta
    await aloqaApi(env, 'sendMessage', { chat_id: m.chat.id, text: ALOQA_QABUL() });
    await db.prepare('UPDATE aloqa_mijoz SET oxirgi_avto = ? WHERE chat_id = ?').bind(hozir, m.chat.id).run();
  }
}

const XIZMAT = ['buxgalteriya', 'soliq-hisobotlari', 'huquqiy-xizmat', 'kadr-va-ish-haqi', 'tekshiruv-va-xulosa', 'korxona-ochish', 'intellektual-mulk', 'bojxona-tif', 'ruxsatnomalar', 'tenderlar'];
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
  return { nom: nomTozala(qisqa(b.nom, 80)),   // soxta ✓ va «tasdiqlangan» so'zlari olib tashlanadi (tasdiq belgisini faqat server qo'yadi)
           shahar: qisqa(b.shahar, 40), shahar_ru: qisqa(b.shahar_ru, 40), tur: qisqa(b.tur, 80), tur_ru: qisqa(b.tur_ru, 80), tavsif: qisqa(b.tavsif, 160), telefon: telTozala(b.telefon), xizmatlar: x, narxlar: narxTozala(b.narxlar, x), izohlar: izohTozala(b.izohlar, x) };
}
// har xizmat uchun alohida izoh: { xizmat: matn } — faqat tanlangan xizmatlar, har biri 160 belgigacha
// har xizmat uchun hamkorning o'z narxi (so'mda, «...dan»): { xizmat: son } — ixtiyoriy; 10 000 dan 1 mlrd gacha, minggacha yaxlitlanadi
export function narxTozala(o, x) { const r = {}; if (o && typeof o === 'object') for (const k of x) { const v = Math.round(Number(String(o[k] ?? '').replace(/[^0-9]/g, '')) / 1000) * 1000; if (v >= 10000 && v <= 1e9) r[k] = v; } return r; }
const narxOqi = (h) => { try { const o = JSON.parse(h.narxlar || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } };
export function izohTozala(o, x) { const r = {}; if (o && typeof o === 'object') for (const k of x) { const v = qisqa(o[k], 160); if (v) r[k] = v; } return r; }
const izohOqi = (h) => { try { const o = JSON.parse(h.izohlar || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } };

// ---- nazoratchi va tarjimon (Bratan, 2026-12-07): anketa saqlanganda qoidalar + Workers AI; yashil = darhol saytda, sariq = egasi ko'radi, qizil = rad
const APS = /['ʻʼ‘’`]/;
export function yangiAlif(s) { return String(s || "").split(/(https?:\/\/\S+|YaTT|THE HISOBCHI)/).map((q, i) => i % 2 ? q : q.replace(new RegExp("([OoGg])" + APS.source, "g"), (m, h) => ({ O: "Ö", o: "ö", G: "Ğ", g: "ğ" })[h]).replace(/SH/g, "Ş").replace(/Sh/g, "Ş").replace(/sh/g, "ş").replace(/CH/g, "Ç").replace(/Ch/g, "Ç").replace(/ch/g, "ç")).join(""); }
export const ruMi = (s) => (String(s || "").match(/[Ѐ-ӿ]/g) || []).length > String(s || "").length * 0.3;
const QIZIL_SOZ = /kazino|казино|stavka|ставк|1xbet|melbet|porn|порн|seks|секс|narkot|наркот|jalab|сука|бля|хуй|пизд|ебан/i;
const SARIQ_SOZ = /https?:\/\/|www\.|t\.me\/|@[a-z0-9_]{4,}|\+?998[\s-]?\d|\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/i;
export function qoidaTekshir(m, nomBand) {
  const matn = [m.nom, m.tur, m.tavsif, ...Object.values(m.izohlar || {})].join(" ");
  if (QIZIL_SOZ.test(matn)) return { rang: "qizil", sabab: "Matnda taqiqlangan so‘z bor." };
  if (SARIQ_SOZ.test(matn)) return { rang: "sariq", sabab: "Matnda havola yoki telefon raqami bor (bog‘lanish tugmalari e’lonning o‘zida bor)." };
  if (nomBand) return { rang: "sariq", sabab: "Shu nomli boshqa anketa bor." };
  return { rang: "yashil", sabab: "" };
}
const RANG_TARTIB = { yashil: 0, sariq: 1, qizil: 2 };
export async function aiTekshir(env, m) {
  const matnlar = {}, bir = (v) => ({ text: v, to: ruMi(v) ? "uz" : "ru" }); if (m.tavsif) matnlar.tavsif = bir(m.tavsif); for (const [k, v] of Object.entries(m.izohlar || {})) matnlar["i_" + k] = bir(v);
  const sorov = { nom: m.nom, faoliyat: m.tur, xizmatlar: m.xizmatlar, matnlar };
  const tizim = "You moderate and translate partner profiles for THE HISOBCHI, an Uzbek marketplace of accounting, tax, payroll, audit, legal and business services. "
    + "1) verdict: green = a genuine professional description that fits the selected services; yellow = suspicious (ads for other companies or sites, unrelated activity, misleading promises, nonsense, very low quality); red = offensive, spam, fraud, gambling, adult or illegal content. "
    + "2) translate: each item of matnlar has text and to. to=ru: translate the Uzbek text into natural Russian. to=uz: translate the Russian text into natural Uzbek in official Latin script. Never return the text in its original language. Write as a native business copywriter, not word by word. "
    + "Glossary: YaTT = ИП, MChJ = ООО, buxgalteriya hisobi = бухгалтерский учёт, hisobot = отчётность, ish haqi = заработная плата, INPS = ИНПС, soliq = налог. Keep names, abbreviations and numbers. "
    + "Answer with JSON only: " + JSON.stringify({ verdict: "green|yellow|red", reason: "short reason in Uzbek Latin, empty if green", t: { "same key": "translation text" } });
  if (!env.AI) return null;
  try {
    const r = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", { messages: [{ role: "system", content: tizim }, { role: "user", content: JSON.stringify(sorov) }], max_tokens: 1500, temperature: 0.1 });
    let o = r && r.response; if (typeof o === "string") { const a = o.indexOf("{"), b = o.lastIndexOf("}"); o = a >= 0 && b > a ? JSON.parse(o.slice(a, b + 1)) : null; }
    if (!o || typeof o !== "object") return null;
    const rang = { green: "yashil", yellow: "sariq", red: "qizil" }[String(o.verdict || "").toLowerCase()] || "sariq";
    const t = {}; if (o.t && typeof o.t === "object") for (const [k, v] of Object.entries(o.t)) t[k] = v && typeof v === "object" ? v.text : v;
    return { rang, sabab: qisqa(o.reason, 200), t };
  } catch (e) { return null; }
}
export function ikkiTil(asl, tarj) { const a = qisqa(asl, 160); let t = qisqa(tarj, 240); if (t && ruMi(t) === ruMi(a)) t = ""; if (!a) return { uz: "", ru: "" }; return ruMi(a) ? { uz: t ? yangiAlif(t) : a, ru: a } : { uz: yangiAlif(a), ru: t || a }; }
export async function nazorat(env, m, nomBand, egasi) {
  const q = qoidaTekshir(m, nomBand), ai = await aiTekshir(env, m), t = (ai && ai.t) || {};
  const tarjima = { tavsif: ikkiTil(m.tavsif, t.tavsif), izohlar: {} };
  for (const [k, v] of Object.entries(m.izohlar || {})) tarjima.izohlar[k] = ikkiTil(v, t["i_" + k]);
  let r = ai ? (RANG_TARTIB[ai.rang] > RANG_TARTIB[q.rang] ? ai : q) : (q.rang === "yashil" ? { rang: "sariq", sabab: "Avtomatik tekshiruv ishlamadi, sayt egasi ko‘rib chiqadi." } : q);
  if (egasi) r = { rang: "yashil", sabab: "" };
  return { rang: r.rang, sabab: yangiAlif(r.sabab || ""), holat: { yashil: "tasdiq", sariq: "kutmoqda", qizil: "rad" }[r.rang], tarjima };
}
// ---- sayt egasiga Telegram xabari: ADMIN_CHAT berilmagan bo'lsa — egasining kabinetiga ulangan Telegram (bot bilan shaxsiy chat)
async function egaChatOl(db, env) { return env.ADMIN_CHAT || ((await db.prepare('SELECT tg_id FROM hamkor WHERE egasi = 1 AND tg_id IS NOT NULL ORDER BY id LIMIT 1').first()) || {}).tg_id || null; }
async function egagaYoz(db, env, text) { const c = await egaChatOl(db, env); if (!c) return; if (await bUlangan(db, env)) { const j = await bApi(env, 'sendMessage', { chat_id: c, text, disable_web_page_preview: true }); if (j.ok) return; } if (!env.BOT_TOKEN) return; await fetch('https://api.telegram.org/bot' + env.BOT_TOKEN + '/sendMessage', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: c, text, disable_web_page_preview: true }) }).catch(() => {}); }
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 32); }
export const SHIKOYAT_TUR = { firib: 'Firibgarlik', notogri: 'Noto‘g‘ri ma’lumot', javobsiz: 'Javob bermaydi', boshqa: 'Boshqa' };
// yangi hamkorga beriladigan bepul arizalar — sayt egasi sozlamasidagi son (yo'q bo'lsa 10)
const ozgardi = (r) => Number((r && r.meta && r.meta.changes) ?? (r && r.changes) ?? 0);
const BEPUL_SQL = "COALESCE((SELECT CAST(v AS INTEGER) FROM sozlama WHERE k = 'ariza_bepul'), 10)";
export const SHIKOYAT_CHEGARA = 3;   // 30 kun ichida shuncha turli odam shikoyat qilsa — e’lon yashiriladi
// har kuni ertalab sayt egasiga qisqa hisobot (o'tgan 24 soat; hech narsa bo'lmasa yuborilmaydi)
// E'lon muddati: hamkor 30 kun ichida yangilamasa katalogdan yashiriladi (kabinetda saqlanadi). Sayt egasi bundan ozod.
export const ELON_MUDDAT = 30 * 86400, ELON_OGOH = 3 * 86400;
// Kabinet: 12 oy kirilmasa butunlay o'chiriladi; 30 va 7 kun oldin Telegram orqali ogohlantiriladi. Egasi va xodimlar ozod.
export const KAB_MUDDAT = 365 * 86400;
const ogohBor = (h, k) => String(h.ogoh || '').split(',').includes(k);
const ogohQosh = (h, k) => [...new Set(String(h.ogoh || '').split(',').filter(Boolean).concat(k))].join(',');
export async function muddatlar(env, hozir = Math.floor(Date.now() / 1000)) {
  const db = env.DB; await ustunlar(db); await opJadval(db); await arizaTozalash(db, hozir); const sayt = env.SAYT || 'https://thehisobchi.uz', n = { ogoh: 0, kabOgoh: 0, ochdi: 0 };
  const yoz = async (h, matn, rm) => { if (!h.tg_id) return false; try { await tgApi(env, 'sendMessage', { chat_id: h.tg_id, text: matn, ...(rm ? { reply_markup: rm } : {}) }); return true; } catch (e) { return false; } };
  const faolTugma = (h) => ({ inline_keyboard: [[{ text: '🔄 Faollashtirish / Продлить', callback_data: 'eln:' + h.id }]] });
  // 1) e'lon tugashiga 3 kun qolganda eslatma
  await galJadval(db);
  const e = await db.prepare("SELECT * FROM hamkor WHERE holat = 'tasdiq' AND egasi = 0 AND yangilash <= ? AND yangilash > ? AND NOT (tek = 1 AND COALESCE(gal_gacha, 0) > ?)").bind(hozir - ELON_MUDDAT + ELON_OGOH, hozir - ELON_MUDDAT, hozir + ELON_OGOH).all();
  for (const h of e.results || []) { if (ogohBor(h, 'y')) continue;
    await yoz(h, `E'loningiz «${h.nom || ''}» 3 kundan keyin thehisobchi.uz saytidagi «Xizmatlar» bo'limidan yashiriladi. Yana 30 kun ko'rinib turishi uchun pastdagi tugmani bosing — bepul.\n\nВаше объявление «${h.nom || ''}» через 3 дня будет скрыто из раздела «Услуги» thehisobchi.uz. Чтобы продлить ещё на 30 дней, нажмите кнопку ниже — бесплатно.`, faolTugma(h));
    await db.prepare('UPDATE hamkor SET ogoh = ? WHERE id = ?').bind(ogohQosh(h, 'y'), h.id).run(); n.ogoh++; }
  // 1b) e'lon yashirildi (muddati so'nggi 7 kunda tugagan): bir marta xabar va tugma
  const x = await db.prepare("SELECT * FROM hamkor WHERE holat = 'tasdiq' AND egasi = 0 AND yangilash <= ? AND yangilash > ? AND NOT (tek = 1 AND COALESCE(gal_gacha, 0) > ?)").bind(hozir - ELON_MUDDAT, hozir - ELON_MUDDAT - 7 * 86400, hozir).all();
  for (const h of x.results || []) { if (ogohBor(h, 'x')) continue;
    await yoz(h, `E'loningiz «${h.nom || ''}» thehisobchi.uz saytidagi «Xizmatlar» bo'limidan yashirildi. Qaytarish uchun pastdagi tugmani bosing — bepul, bir zumda.\n\nВаше объявление «${h.nom || ''}» скрыто из раздела «Услуги» thehisobchi.uz. Чтобы вернуть его, нажмите кнопку ниже — бесплатно.`, faolTugma(h));
    await db.prepare('UPDATE hamkor SET ogoh = ? WHERE id = ?').bind(ogohQosh(h, 'x'), h.id).run(); n.ogoh++; }
  // 1c) tasdiq belgisi: muddati tugaganlarni hamyondan uzaytirish va eslatmalar (galochka.js)
  Object.assign(n, { galochka: await galochkaCron(db, yoz, hozir) });
  // 2) uzoq kirilmagan kabinetlar: 30 va 7 kun oldin ogohlantirish, muddat tugasa o'chirish
  const k = await db.prepare('SELECT * FROM hamkor WHERE egasi = 0 AND COALESCE(operator, 0) = 0 AND kirgan <= ?').bind(hozir - KAB_MUDDAT + 30 * 86400).all();
  for (const h of k.results || []) {
    const qoldi = h.kirgan + KAB_MUDDAT - hozir;
    if (qoldi <= 0) { await db.batch([db.prepare('DELETE FROM shikoyat WHERE hamkor_id = ?').bind(h.id), db.prepare('DELETE FROM hamkor WHERE id = ?').bind(h.id)]); n.ochdi++; continue; }
    const bel = qoldi <= 7 * 86400 ? 'k7' : 'k30'; if (ogohBor(h, bel)) continue;
    const kun = Math.ceil(qoldi / 86400);
    await yoz(h, `THE HISOBCHI kabinetingizga bir yildan beri kirilmagan. ${kun} kundan keyin kabinet va undagi barcha ma'lumotlar butunlay o'chiriladi. Saqlab qolish uchun kabinetga bir marta kiring: ${sayt}/kabinet.html\n\nВ ваш кабинет THE HISOBCHI не входили почти год. Через ${kun} дн. кабинет и все данные будут удалены. Чтобы сохранить, просто войдите: ${sayt}/kabinet.html`);
    await db.prepare('UPDATE hamkor SET ogoh = ? WHERE id = ?').bind(ogohQosh(h, bel), h.id).run(); n.kabOgoh++; }
  return n;
}
export async function kunlikHisobot(env) {
  const db = env.DB; await ustunlar(db);
  const r = await db.prepare("SELECT holat, COUNT(*) n FROM hamkor WHERE egasi = 0 AND yangilangan >= datetime('now', '-1 day') GROUP BY holat").all();
  const n = {}; for (const x of r.results || []) n[x.holat] = x.n;
  const sh = ((await db.prepare("SELECT COUNT(*) n FROM shikoyat WHERE vaqt >= datetime('now', '-1 day')").first()) || {}).n || 0;
  const kut = ((await db.prepare("SELECT COUNT(*) n FROM hamkor WHERE holat = 'kutmoqda'").first()) || {}).n || 0;
  if (!(n.tasdiq || n.kutmoqda || n.rad || sh)) return false;
  await egagaYoz(db, env, 'Hamkorlar bo‘yicha kunlik hisobot (oxirgi 24 soat):\n🟢 Saytga chiqdi: ' + (n.tasdiq || 0) + '\n🟡 Ko‘rib chiqish kerak: ' + (n.kutmoqda || 0) + '\n🔴 Rad etildi: ' + (n.rad || 0) + '\n⚠️ Shikoyatlar: ' + sh + '\n\nHozir kutayotganlar: ' + kut + '\n' + (env.SAYT || 'https://thehisobchi.uz') + '/boshqaruv.html');
  return true;
}
const tjOqi = (h) => { try { const o = JSON.parse(h.tarjima || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } };
const ikkiOqi = (h, y) => { const tj = tjOqi(h), iz = izohOqi(h)[y]; const z = iz ? (tj.izohlar || {})[y] : tj.tavsif; const asl = iz || h.tavsif || ""; return z && z.uz ? z : { uz: asl, ru: asl }; };
// yangi ustunlar (tavsif, telefon) — eski bazaga bir marta qo'shiladi
let ustunTayyor = false;
async function ustunlar(db) {
  if (ustunTayyor) return;
  const r = await db.prepare('PRAGMA table_info(hamkor)').all(); const bor = new Set((r.results || []).map((c) => c.name));
  for (const u of ['tavsif', 'telefon', 'chiq', 'izohlar', 'tarjima', 'sabab', 'narxlar', 'yangilash', 'kirgan', 'ogoh', 'toxtat_izoh', 'hb_chat', 'ism', 'rasm', 'yashir']) if (!bor.has(u)) await db.prepare(`ALTER TABLE hamkor ADD COLUMN ${u} ${['chiq', 'yangilash', 'kirgan', 'yashir'].includes(u) ? 'INTEGER' : 'TEXT'}`).run();   // ism, rasm — Google/Telegram profilidan; yashir — kabinetda «Katalog» xizmati öçirilgan
  await db.prepare('CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)').run();   // bepul arizalar soni yangi hamkorga shu yerdan beriladi
  // eski kabinetlar: e'lon muddati va oxirgi kirish hozirdan boshlanadi (birdan yashirinib qolmasin)
  await db.prepare("UPDATE hamkor SET yangilash = CAST(strftime('%s','now') AS INTEGER) WHERE yangilash IS NULL").run();
  await db.prepare("UPDATE hamkor SET kirgan = CAST(strftime('%s','now') AS INTEGER) WHERE kirgan IS NULL").run();
  await db.prepare('CREATE TABLE IF NOT EXISTS shikoyat (id INTEGER PRIMARY KEY AUTOINCREMENT, hamkor_id INTEGER NOT NULL, ipx TEXT NOT NULL, tur TEXT, izoh TEXT, vaqt TEXT DEFAULT (datetime(\'now\')))').run();
  await db.prepare('CREATE TABLE IF NOT EXISTS chegara (k TEXT NOT NULL, vaqt INTEGER NOT NULL)').run();
  await galJadval(db);
  await db.prepare('CREATE INDEX IF NOT EXISTS chegara_k ON chegara (k, vaqt)').run();
  ustunTayyor = true;
}
// So'rov chegarasi (IP bo'yicha; IP o'zi saqlanmaydi, faqat shifrlangan ko'rinishi): oynada n tadan ko'p bo'lsa — false
export async function chegara(db, env, req, nom, n, oyna) {
  const hozir = Math.floor(Date.now() / 1000), k = nom + ':' + await sha((req.headers.get('cf-connecting-ip') || '') + '|' + nom + '|' + (env.BOT_TOKEN || ''));
  const c = ((await db.prepare('SELECT COUNT(*) n FROM chegara WHERE k = ? AND vaqt > ?').bind(k, hozir - oyna).first()) || {}).n || 0;
  if (c >= n) return false;
  await db.prepare('INSERT INTO chegara (k, vaqt) VALUES (?, ?)').bind(k, hozir).run();
  if (Math.random() < 0.02) await db.prepare('DELETE FROM chegara WHERE vaqt < ?').bind(hozir - 2 * 86400).run();
  return true;
}
const koz = (h, env) => ({   // kabinet egasiga ko'rsatiladigan ko'rinish
  id: h.id, raqam: raqam(h.id), email: h.email || '', ism: h.ism || '', rasm: h.rasm || '', google: !!h.google_sub, telegram: !!h.tg_id, tg_user: h.tg_user || '', hb: !!h.hb_chat,
  nom: h.nom || '', shahar: h.shahar || '', shahar_ru: h.shahar_ru || '', tur: h.tur || '', tur_ru: h.tur_ru || '', tavsif: h.tavsif || '', izohlar: izohOqi(h), narxlar: narxOqi(h), telefon: h.telefon || '', tarjima: tjOqi(h), sabab: h.sabab || '',
  muddat: h.yangilash ? (h.yangilash + ELON_MUDDAT) * 1000 : 0, operator: !!h.operator || !!h.egasi, xizmatlar: JSON.parse(h.xizmatlar || '[]'), holat: h.holat, egasi: !!h.egasi || (!!h.email && h.email === String(env.ADMIN_EMAIL || '').toLowerCase()),
  vip: !!h.egasi || (!!h.email && h.email === String(env.ADMIN_EMAIL || '').toLowerCase()),   // sayt egasi — hamma joyda VIP
});

export default {
  async fetch(req, env) {
    const url = new URL(req.url), yol = url.pathname, sayt = env.SAYT || 'https://thehisobchi.uz';
    // /hisob/ — TH dasturlari (kompyuter va telefon ilovalari) ham murojaat qiladi: kiriş belgi bilan, cookie yöq — har qanday manbadan ruxsat
    const cors = { 'Access-Control-Allow-Origin': yol.startsWith('/hisob/') ? '*' : sayt, 'Access-Control-Allow-Headers': 'content-type, authorization', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', Vary: 'Origin' };
    const javob = (o, s = 200, q = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'strict-transport-security': 'max-age=31536000; includeSubDomains', 'x-frame-options': 'DENY', ...cors, ...q } });
    if (req.method === 'POST' && Number(req.headers.get('content-length') || 0) > 256 * 1024) return javob({ xato: 'katta' }, 413);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    try {
      const db = env.DB; await ustunlar(db);
      const tana = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
      const kim = async () => { const b = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''); const id = await sessOqi(env, b); if (!id) return null; const h = await db.prepare('SELECT * FROM hamkor WHERE id = ?').bind(id).first(); if (h && h.chiq && sessVaqt(b) < h.chiq) return null; if (h) { const hz = Math.floor(Date.now() / 1000); if (!h.kirgan || hz - h.kirgan > 3600) { await db.prepare("UPDATE hamkor SET kirgan = ?, ogoh = NULLIF(REPLACE(REPLACE(REPLACE(COALESCE(ogoh, ''), 'k30', ''), 'k7', ''), ',,', ','), ',') WHERE id = ?").bind(hz, h.id).run(); h.kirgan = hz; } } return h; };
      const admin = (h) => !!h && (!!h.egasi || (!!h.email && h.email === String(env.ADMIN_EMAIL || '').toLowerCase()));
      // ---- ochiq: soliq kalendari (sayt sahifasi o'qiydi)
      { const kj = await kalYol(req, url, db, javob); if (kj) return kj; }
      // ---- ochiq: korxona qidiruv (Soliq qo'mitasi 708-xizmati, kalit SOLIQ_KEY sirida)
      { const kq = await korxonaYol(req, url, env, javob); if (kq) return kq; }
      if (/^\/(hisob|admin|men|hamkor|hamyon|kabinet)/.test(yol)) { try { await raqamYukla(db); } catch (e) {} }   // TH-raqamlar (maxsus va zaxira)
      // ---- THE HISOBCHI hisobi: dasturlarni hisobga ulash (qurilma kodi), qurilmalar ro'yxati (hisob.js)
      { const hs = await hisobYol({ yol, req, url, tana, db, javob, kimWeb: kim, sayt, admin, google: (c) => googleTekshir(c, env), chegara: (nom, n, oyna) => chegara(db, env, req, nom, n, oyna), tgFayl: (chat, nom, bayt, izoh) => tgFaylYubor(env, chat, nom, bayt, izoh) }); if (hs) return hs; }
      // ---- kontent zavodi: rejani darhol o'qish (faqat yangi postlar egaga ko'rsatiladi) va holat ro'yxati
      if (yol === '/kontent/yangila' && req.method === 'GET') {
        if (!env.ALOQA_TOKEN && !env.BOSHQARUV_TOKEN) return javob({ ok: false, xato: 'bot kaliti yo‘q' }, 503);
        if (!(await chegara(db, env, req, 'kt', 20, 3600))) return javob({ xato: 'kop' }, 429);
        const ega = await egaChatOl(db, env);
        return javob(await ktSinxron(db, await xizmatBot(db, env), ega, sayt), 200, { 'cache-control': 'no-store' });
      }
      if (yol === '/malumot' && req.method === 'GET') return javob({ ok: true, ...(await malOl(db)) }, 200, { 'cache-control': 'public, max-age=600' });
      // AI qoralama sinovi: shu haftaning post matnini qaytaradi, hech qayerga yubormaydi va bazaga yozmaydi
      if (yol === '/kontent/ai-sinov' && req.method === 'GET') {
        if (!(await chegara(db, env, req, 'ais', 5, 3600))) return javob({ xato: 'kop' }, 429);
        const b = new Date(Date.now() + 5 * 3600e3), k = (b.getUTCDay() + 6) % 7; b.setUTCDate(b.getUTCDate() - k); const dush = b.toISOString().slice(0, 10);
        return javob(await aiQoralama(env, db, null, null, null, dush, isoHafta(dush)), 200, { 'cache-control': 'no-store' });
      }
      if (yol === '/kontent/holat' && req.method === 'GET') return javob({ ok: true, postlar: await ktHolat(db) }, 200, { 'cache-control': 'no-store' });

      // ---- ochiq: bitta yo'nalishdagi tasdiqlangan hamkorlar (saytdagi katalog shu yerdan o'qiydi)
      if (yol === '/royxat' && req.method === 'GET') {
        const y = url.searchParams.get('y') || ''; if (!XIZMAT.includes(y)) return javob({ royxat: [] });
        const r = await db.prepare("SELECT id, nom, shahar, shahar_ru, tur, tur_ru, tavsif, izohlar, narxlar, tarjima, telefon, xizmatlar, tg_user, hb_chat, tek, gal_gacha, yuqori, egasi FROM hamkor WHERE holat = 'tasdiq' AND tg_id IS NOT NULL AND COALESCE(yashir, 0) = 0 AND xizmatlar LIKE ? AND (egasi = 1 OR yangilash > ? OR (tek = 1 AND gal_gacha > ?))").bind(`%"${y}"%`, Math.floor(Date.now() / 1000) - ELON_MUDDAT, Math.floor(Date.now() / 1000)).all();   // tasdiq belgisi faol bo'lsa e'lon 30 kunda yashirinmaydi
        // telefon raqamining o'zi ro'yxatda berilmaydi (avtomatik yig'ib olinmasin) — «Raqamni ko'rsatish» bosilganda /tel dan olinadi
        return javob({ royxat: r.results.map((h) => ({ id: h.id, nom: nomTozala(h.nom), shahar: h.shahar, shahar_ru: h.shahar_ru, tur: h.tur, tur_ru: h.tur_ru, tavsif: ikkiOqi(h, y).uz, tavsif_ru: ikkiOqi(h, y).ru, izoh: izohOqi(h)[y] ? ikkiOqi(h, y).uz : '', izoh_ru: izohOqi(h)[y] ? ikkiOqi(h, y).ru : '', narx: narxOqi(h)[y] || 0, xizmatlar: JSON.parse(h.xizmatlar || '[]'), tg: h.hb_chat ? `https://t.me/${HB_USER(env)}?start=h${h.id}` : (h.tg_user ? 'https://t.me/' + h.tg_user : ''), tel: !!h.telefon, tek: !!h.tek, gal: galFaol(h) || h.egasi === 1,   // platformaning o'z e’loni (THE HISOBCHI) doim tasdiqlangan (Bratan, 2026-12-14)
 yuqori: !!h.yuqori, egasi: !!h.egasi })) }, 200, { 'cache-control': 'public, max-age=120' });
      }
      // ---- ochiq: mijoz hamkor e’loni ustidan shikoyat qiladi (bir odam bir hamkorga 30 kunda bir marta; kuniga 10 tadan ko'p emas)
      if (yol === '/shikoyat' && req.method === 'POST') {
        const id = Number(tana.id || 0), tur = SHIKOYAT_TUR[tana.tur] ? tana.tur : 'boshqa', izoh = qisqa(tana.izoh, 300);
        const h = await db.prepare("SELECT id, nom, shahar, egasi FROM hamkor WHERE id = ? AND holat = 'tasdiq'").bind(id).first();
        if (!h || h.egasi) return javob({ ok: true });
        const ipx = await sha((req.headers.get('cf-connecting-ip') || '') + '|' + (env.BOT_TOKEN || ''));
        if (await db.prepare("SELECT id FROM shikoyat WHERE hamkor_id = ? AND ipx = ? AND vaqt >= datetime('now', '-30 day')").bind(id, ipx).first()) return javob({ ok: true });
        if ((((await db.prepare("SELECT COUNT(*) n FROM shikoyat WHERE ipx = ? AND vaqt >= datetime('now', '-1 day')").bind(ipx).first()) || {}).n || 0) >= 10) return javob({ ok: true });
        await db.prepare('INSERT INTO shikoyat (hamkor_id, ipx, tur, izoh) VALUES (?, ?, ?, ?)').bind(id, ipx, tur, izoh).run();
        const soni = ((await db.prepare("SELECT COUNT(DISTINCT ipx) n FROM shikoyat WHERE hamkor_id = ? AND vaqt >= datetime('now', '-30 day')").bind(id).first()) || {}).n || 0;
        let yashirildi = false;
        if (soni >= SHIKOYAT_CHEGARA) { const u = await db.prepare("UPDATE hamkor SET holat = 'toxtatilgan', toxtat_izoh = ? WHERE id = ? AND holat = 'tasdiq'").bind(yangiAlif('Avtomatik: 30 kunda ' + soni + ' ta shikoyat'), id).run(); yashirildi = ozgardi(u) > 0; }
        await egagaYoz(db, env, `⚠️ Shikoyat: ${h.nom} (${h.shahar || ''}) — ${SHIKOYAT_TUR[tur]}${izoh ? '\n«' + izoh + '»' : ''}\nJami (30 kun): ${soni}${yashirildi ? '\nKarta saytdan vaqtincha yashirildi (boshqaruvda «To‘xtatilgan» bo‘limida).' : ''}\n${sayt}/boshqaruv.html`);
        return javob({ ok: true });
      }
      if (yol === '/tel' && req.method === 'GET') {
        // raqamlarni avtomatik yig'ib olishdan himoya: bir IP kuniga 40 marta; faqat katalogda ko'rinib turgan e’lonlar
        if (!(await chegara(db, env, req, 'tel', 40, 86400))) return javob({ xato: 'kop' }, 429);
        const h = await db.prepare("SELECT telefon FROM hamkor WHERE id = ? AND holat = 'tasdiq' AND tg_id IS NOT NULL AND (egasi = 1 OR yangilash > ? OR (tek = 1 AND gal_gacha > ?))").bind(Number(url.searchParams.get('id') || 0), Math.floor(Date.now() / 1000) - ELON_MUDDAT, Math.floor(Date.now() / 1000)).first();
        return javob({ telefon: (h && h.telefon) || '' }, h && h.telefon ? 200 : 404, { 'cache-control': 'no-store' });
      }
      // ---- Boshqaruv boti (faqat ega)
      if (yol === '/boshqaruv/webhook' && req.method === 'POST') {
        if (!env.BOSHQARUV_TOKEN || !teng(req.headers.get('x-telegram-bot-api-secret-token') || '', await bSir(env))) return new Response('', { status: 403 });
        try {
          const bot = await xizmatBot(db, env);
          if (tana.callback_query && /^ml:/.test(String(tana.callback_query.data || ''))) await malTugma(db, (u, t) => bApi(env, u, t), await egaChatOl(db, env), tana.callback_query);
          else if (tana.callback_query && /^kt:/.test(String(tana.callback_query.data || ''))) await ktTugma(db, { ...bot, nom: 'boshqaruv', api: (u, t) => bApi(env, u, t) }, await egaChatOl(db, env), tana.callback_query);
          else if (tana.callback_query) await bApi(env, 'answerCallbackQuery', { callback_query_id: tana.callback_query.id });
          else await bKeldi(env, db, tana.message);
        } catch (e) { console.log('boshqaruv xato', e && e.message); }
        return new Response('ok');
      }
      // ---- @TheHisobchiBot: saytning Telegram nusxasi (kalit SAYT_BOT_TOKEN)
      if (yol === '/saytbot/webhook' && req.method === 'POST') {
        if (!env.SAYT_BOT_TOKEN || !teng(req.headers.get('x-telegram-bot-api-secret-token') || '', await sbSir(env))) return new Response('', { status: 403 });
        try { await sbKeldi(env, db, sayt, tana); } catch (e) { console.log('saytbot xato', e && e.message); }
        return new Response('ok');
      }
      // ---- @TheHisobchiHamkorBot: mijoz ↔ hamkor yozişmasi (kalit HAMKOR_BOT_TOKEN)
      if (yol === '/hamkorbot/webhook' && req.method === 'POST') {
        if (!env.HAMKOR_BOT_TOKEN || !teng(req.headers.get('x-telegram-bot-api-secret-token') || '', await hbSir(env))) return new Response('', { status: 403 });
        try { await ustunlar(db); await hbKeldi(env, db, sayt, tana, { muddat: ELON_MUDDAT, egagaYoz: (t) => egagaYoz(db, env, t) }); } catch (e) { console.log('hamkorbot xato', e && e.message); }
        return new Response('ok');
      }
      if (yol === '/hamkorbot/tekshir' && req.method === 'GET') {
        if (!env.HAMKOR_BOT_TOKEN || String(env.HAMKOR_BOT_TOKEN).length < 30) return javob({ ok: false, xato: 'HAMKOR_BOT_TOKEN kiritilmagan' }, 503, { 'cache-control': 'no-store' });
        const s2 = await hbSozla(env, db, url.origin), j = await hbApi(env, 'getWebhookInfo', {}), me = await hbApi(env, 'getMe', {}); const r = j.result || {};
        return javob({ ok: !!j.ok, bot: (me.result || {}).username || '', url: r.url || '', kutilayotgan: r.pending_update_count || 0, oxirgi_xato: r.last_error_message || '', sozlama: s2 }, 200, { 'cache-control': 'no-store' });
      }
      if (yol === '/botizoh/holat' && req.method === 'GET') return javob(await izohSozla(env, db), 200, { 'cache-control': 'no-store' });
      if (yol === '/saytbot/tekshir' && req.method === 'GET') {
        if (!env.SAYT_BOT_TOKEN || String(env.SAYT_BOT_TOKEN).length < 30) return javob({ ok: false, xato: 'SAYT_BOT_TOKEN kiritilmagan' }, 503, { 'cache-control': 'no-store' });
        const s2 = await sbSozla(env, db, url.origin, sayt), j = await sbApi(env, 'getWebhookInfo', {}), me = await sbApi(env, 'getMe', {}); const r = j.result || {};
        return javob({ ok: !!j.ok, bot: (me.result || {}).username || '', url: r.url || '', kutilayotgan: r.pending_update_count || 0, oxirgi_xato: r.last_error_message || '', sozlama: s2 }, 200, { 'cache-control': 'no-store' });
      }
      if (yol === '/boshqaruv/tekshir' && req.method === 'GET') {
        if (!env.BOSHQARUV_TOKEN || String(env.BOSHQARUV_TOKEN).length < 30) return javob({ ok: false, xato: 'BOSHQARUV_TOKEN kiritilmagan' }, 503, { 'cache-control': 'no-store' });
        await bWebhook(env, db, url.origin);
        const j = await bApi(env, 'getWebhookInfo', {}), me = await bApi(env, 'getMe', {}); const r = j.result || {};
        return javob({ ok: !!j.ok, bot: (me.result || {}).username || '', url: r.url || '', kutilayotgan: r.pending_update_count || 0, oxirgi_xato: r.last_error_message || '', ega_ulangan: await bUlangan(db, env) }, 200, { 'cache-control': 'no-store' });
      }
      // ---- @TheHisobchiAloqaBot: mijozlar murojaati (o'z kaliti ALOQA_TOKEN bilan)
      if (yol === '/aloqa/webhook' && req.method === 'POST') {
        if (!env.ALOQA_TOKEN || !teng(req.headers.get('x-telegram-bot-api-secret-token') || '', await aloqaSir(env))) return new Response('', { status: 403 });
        try {
          const kApi = (usul, t) => aloqaApi(env, usul, t);
          if (tana.callback_query && /^kt:/.test(String(tana.callback_query.data || '')) && await ktTugma(db, { ...(await xizmatBot(db, env)), nom: 'aloqa', api: kApi }, await egaChatOl(db, env), tana.callback_query)) { /* eski ko'rinishlar */ }
          else if (tana.callback_query && await kalTugma(db, kApi, sayt, tana.callback_query)) { /* kalendar */ }
          else if (tana.message && tana.message.chat && tana.message.chat.type === 'private' && await kalBot(db, kApi, sayt, tana.message)) { /* kalendar */ }
          else if (tana.callback_query) {
            const c = tana.callback_query, d = /^baho:(\d+):([1-5])$/.exec(String(c.data || ''));
            const ok = d ? await bahoQoy(db, d[1], d[2]) : false;
            await aloqaApi(env, 'answerCallbackQuery', { callback_query_id: c.id, text: ok ? 'Rahmat! / Спасибо!' : '' });
            if (ok && c.message) await aloqaApi(env, 'editMessageText', { chat_id: c.message.chat.id, message_id: c.message.message_id, text: `Bahoyingiz: ${'⭐'.repeat(Number(d[2]))}\nRahmat! / Спасибо!` });
          } else if (tana.message && await arizaBot({ db, tgApi: kApi, egagaYoz: (t) => egagaYoz(db, env, t), sayt, telTozala }, tana.message)) { /* mijoz arizasini tasdiqlash */ }
          else await aloqaKeldi(env, db, tana.message);
        } catch (e) { console.log('aloqa xato', e && e.message); }
        return new Response('ok');
      }
      if (yol === '/aloqa/tekshir' && req.method === 'GET') {
        if (!env.ALOQA_TOKEN || String(env.ALOQA_TOKEN).length < 30) return javob({ ok: false, xato: 'ALOQA_TOKEN kiritilmagan' }, 503, { 'cache-control': 'no-store' });
        await tgJadval(db); await aloqaJadval(db); await aloqaWebhook(env, db, url.origin);
        const j = await aloqaApi(env, 'getWebhookInfo', {}); const r = j.result || {};
        const ega = await egaChatOl(db, env);
        return javob({ ok: !!j.ok, url: r.url || '', kutilayotgan: r.pending_update_count || 0, oxirgi_xato: r.last_error_message || '', ega_bor: !!ega }, 200, { 'cache-control': 'no-store' });
      }
      // Bot kaliti kiritilmaguncha kirish va kabinet yopiq turadi (kalitsiz sessiya imzosi ishonchsiz bo'lardi)
      if (!env.BOT_TOKEN || String(env.BOT_TOKEN).length < 30) return javob({ xato: 'sozlanmagan' }, 503);
      // ---- Telegram bot: Telegram serveri chaqiradi (maxfiy sarlavha bilan)
      if (yol === '/tg/webhook' && req.method === 'POST') {
        if (!teng(req.headers.get('x-telegram-bot-api-secret-token') || '', await tgSir(env))) return new Response('', { status: 403 });
        await tgJadval(db); const u = tana, hozir = Math.floor(Date.now() / 1000);
        const ac = { db, tgApi: (usul, t) => tgApi(env, usul, t), egagaYoz: (t) => egagaYoz(db, env, t), sayt, telTozala };
        // e'lonni faollashtirish (eslatmadagi tugma): faqat shu kabinetga bog'langan Telegram hisobi bosa oladi
        if (u.callback_query && /^otk:(ok|no):\d+$/.test(String(u.callback_query.data || ''))) {   // hamkorlar o'rtasida o'tkazmani tasdiqlash
          await otkazTugma(db, u.callback_query, (usul, t) => tgApi(env, usul, t), async (chat, text) => { try { await tgApi(env, 'sendMessage', { chat_id: chat, text }); } catch (e) {} });
          return new Response('ok');
        }
        if (u.callback_query && /^eln:\d+$/.test(String(u.callback_query.data || ''))) {
          const c = u.callback_query, id = Number(String(c.data).slice(4));
          const h = await db.prepare("SELECT id, nom, ogoh FROM hamkor WHERE id = ? AND tg_id = ? AND holat = 'tasdiq'").bind(id, String(c.from.id)).first();
          if (h) await db.prepare('UPDATE hamkor SET yangilash = ?, ogoh = ? WHERE id = ?').bind(hozir, String(h.ogoh || '').split(',').filter((x) => x && x !== 'y' && x !== 'x').join(',') || null, h.id).run();
          const gacha = new Date((hozir + ELON_MUDDAT + 5 * 3600) * 1000).toISOString().slice(0, 10).split('-').reverse().join('.');
          await tgApi(env, 'answerCallbackQuery', { callback_query_id: c.id, text: h ? '✅' : 'Faollashtirib bo‘lmadi / Не удалось' });
          if (h && c.message) await tgApi(env, 'editMessageText', { chat_id: c.message.chat.id, message_id: c.message.message_id, text: `✅ E'loningiz «${h.nom || ''}» faollashtirildi: ${gacha} gacha «Xizmatlar» bo'limida ko'rinadi.\n\n✅ Объявление «${h.nom || ''}» продлено: видно в разделе «Услуги» до ${gacha}.` });
          return new Response('ok');
        }
        if (u.message && u.message.chat && u.message.chat.type === 'private' && u.message.from && !(await arizaBot(ac, u.message))) {
          const m = u.message, k = /^\/start\s+k_([A-Za-z0-9_-]{16,40})$/.exec(String(m.text || '').trim()), tk = /^\/start\s+t_([A-Za-z0-9_-]{16,40})$/.exec(String(m.text || '').trim());
          if (tk) {   // telefon raqamini ulashish: kodni shu Telegram foydalanuvchisiga bog'lab, «Raqamni ulashish» tugmasini yuboramiz
            const r = await db.prepare("SELECT * FROM tgkir WHERE kod = ? AND maqsad = 'tel'").bind(tk[1]).first();
            const h = r ? await db.prepare('SELECT tg_id FROM hamkor WHERE id = ?').bind(r.hamkor_id).first() : null;
            if (!r || r.holat !== 'kutmoqda' || hozir - r.vaqt > TG_MUDDAT) await tgApi(env, 'sendMessage', { chat_id: m.chat.id, text: 'Bu havola eskirgan. Saytda qayta bosing.\n\nСсылка устарела. Нажмите на сайте ещё раз.' });
            else if (!h || String(h.tg_id) !== String(m.from.id)) await tgApi(env, 'sendMessage', { chat_id: m.chat.id, text: 'Raqamni faqat kabinetingizga bog‘langan Telegram hisobidan ulashish mumkin.\n\nНомер можно передать только из Telegram-аккаунта, привязанного к вашему кабинету.' });
            else { await db.prepare('UPDATE tgkir SET tg_id = ? WHERE kod = ?').bind(String(m.from.id), tk[1]).run();
              await tgApi(env, 'sendMessage', { chat_id: m.chat.id, text: 'Telefon raqamingizni saytdagi e’loningizga qo‘shish uchun pastdagi tugmani bosing.\n\nЧтобы добавить номер в ваше объявление на сайте, нажмите кнопку ниже.', reply_markup: { keyboard: [[{ text: '📱 Raqamni ulashish / Поделиться номером', request_contact: true }]], resize_keyboard: true, one_time_keyboard: true } }); }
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
        if (u.callback_query && !(await arizaTugma(ac, u.callback_query))) {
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
        if (!(await chegara(db, env, req, 'tgkod', 30, 600))) return javob({ xato: 'kop' }, 429);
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
        if (!h) { await db.prepare("INSERT INTO hamkor (tg_id, tg_user, holat, xizmatlar, bepul) VALUES (?, ?, 'qoralama', '[]', " + BEPUL_SQL + ")").bind(r.tg_id, r.tg_user).run(); h = await db.prepare('SELECT * FROM hamkor WHERE tg_id = ?').bind(r.tg_id).first(); }
        else if (r.tg_user && r.tg_user !== h.tg_user) await db.prepare('UPDATE hamkor SET tg_user = ? WHERE id = ?').bind(r.tg_user, h.id).run();
        return javob({ belgi: await sessYasa(env, h.id), men: koz({ ...h, tg_user: r.tg_user || h.tg_user }, env) });
      }
      // ---- kirish
      if (yol === '/kir/google' && req.method === 'POST') {
        if (!(await chegara(db, env, req, 'kir', 30, 600))) return javob({ xato: 'kop' }, 429);
        const g = await googleTekshir(tana.credential, env); if (!g) return javob({ xato: 'google' }, 401);
        let h = await db.prepare('SELECT * FROM hamkor WHERE google_sub = ?').bind(g.sub).first();
        if (!h) { await db.prepare("INSERT INTO hamkor (google_sub, email, ism, rasm, holat, xizmatlar, bepul) VALUES (?, ?, ?, ?, 'qoralama', '[]', " + BEPUL_SQL + ")").bind(g.sub, g.email, g.ism || null, g.rasm || null).run(); h = await db.prepare('SELECT * FROM hamkor WHERE google_sub = ?').bind(g.sub).first(); }
        else if ((g.ism && g.ism !== h.ism) || (g.rasm && g.rasm !== h.rasm) || (g.email && g.email !== h.email)) { await db.prepare('UPDATE hamkor SET ism = ?, rasm = ?, email = ? WHERE id = ?').bind(g.ism || h.ism, g.rasm || h.rasm, g.email || h.email, h.id).run(); h = { ...h, ism: g.ism || h.ism, rasm: g.rasm || h.rasm, email: g.email || h.email }; }   // Google'da ism yoki rasm özgarsa — bizda ham
        return javob({ belgi: await sessYasa(env, h.id), men: koz(h, env) });
      }
      if (yol === '/kir/telegram' && req.method === 'POST') {
        if (!(await chegara(db, env, req, 'kir', 30, 600))) return javob({ xato: 'kop' }, 429);
        const t = await telegramTekshir(tana, env.BOT_TOKEN); if (!t) return javob({ xato: 'telegram' }, 401);
        let h = await db.prepare('SELECT * FROM hamkor WHERE tg_id = ?').bind(t.id).first();
        if (!h) { await db.prepare("INSERT INTO hamkor (tg_id, tg_user, ism, rasm, holat, xizmatlar, bepul) VALUES (?, ?, ?, ?, 'qoralama', '[]', " + BEPUL_SQL + ")").bind(t.id, t.user, t.ism || null, t.rasm || null).run(); h = await db.prepare('SELECT * FROM hamkor WHERE tg_id = ?').bind(t.id).first(); }
        else { if (t.user && t.user !== h.tg_user) await db.prepare('UPDATE hamkor SET tg_user = ? WHERE id = ?').bind(t.user, h.id).run();
          if (!h.google_sub && ((t.ism && t.ism !== h.ism) || (t.rasm && t.rasm !== h.rasm))) { await db.prepare('UPDATE hamkor SET ism = ?, rasm = ? WHERE id = ?').bind(t.ism || h.ism, t.rasm || h.rasm, h.id).run(); h = { ...h, ism: t.ism || h.ism, rasm: t.rasm || h.rasm }; } }   // Google ulangan bölsa — Google profili ustun
        return javob({ belgi: await sessYasa(env, h.id), men: koz({ ...h, tg_user: t.user || h.tg_user }, env) });
      }
      // ---- mijoz arizalari va hamkor hamyoni (ariza.js)
      if (yol.startsWith('/admin/kalendar')) { const m0 = await kim(); return await kalAdmin(req, url, db, javob, admin(m0), tana); }
      if (GAL_YOLLAR.includes(yol)) {   // tasdiq belgisi, hamyon, o'tkazmalar, bonuslar (galochka.js)
        const tgYoz = async (chat, text, rm) => { try { await tgApi(env, 'sendMessage', { chat_id: chat, text, ...(rm ? { reply_markup: rm } : {}) }); return true; } catch (e) { return false; } };
        const g = await galYol({ yol, req, url, tana, db, javob, men: await kim(), admin, tgYoz, egagaYoz: (t) => egagaYoz(db, env, t) }); if (g) return g;
      }
      if (/^\/(ariza|hamyon|admin\/ariza|admin\/hamyon)/.test(yol)) {
        const ar = await arizaYol({ yol, req, url, tana, db, javob, men: await kim(), admin, XIZMAT, sayt, tasodif, chegara: (nom, n, oyna) => chegara(db, env, req, nom, n, oyna),
          botNomi: String(env.BOT_USERNAME || 'thehisobchi_kabinet_bot'), mijozBot: env.ALOQA_TOKEN ? String(env.ALOQA_USERNAME || 'TheHisobchiAloqaBot') : '', egagaYoz: (t) => egagaYoz(db, env, t),
          tgYoz: async (chat, text, rm) => { const j = await tgApi(env, 'sendMessage', { chat_id: chat, text, disable_web_page_preview: true, reply_markup: rm }); return !!j.ok; } });
        if (ar) return ar;
      }
      const men = await kim(); if (!men) return javob({ xato: 'kirilmagan' }, 401);
      if (yol === '/men' && req.method === 'GET') return javob({ men: { ...koz(men, env), xodim: admin(men) ? [] : await xodimRuxsat(db, men) } });   // xodim — sayt egasi bergan ruxsatlar
      // ---- e'lonni yana 30 kunga uzaytirish (qayta tekshiruvsiz)
      if (yol === '/yangila' && req.method === 'POST') {
        const hz = Math.floor(Date.now() / 1000), og = String(men.ogoh || '').split(',').filter((x) => x && x !== 'y' && x !== 'x').join(',') || null;
        await db.prepare('UPDATE hamkor SET yangilash = ?, ogoh = ? WHERE id = ?').bind(hz, og, men.id).run();
        return javob({ men: koz({ ...men, yangilash: hz, ogoh: og }, env) });
      }
      // ---- operator paneli (murojaatlar): xodimlar va sayt egasi
      const op = await opYol({ yol, req, url, tana, men, admin, db, javob, yuborish: (m, matn, q) => aloqaYubor(env, m, matn, q), faylOl: (f) => aloqaFayl(env, f) });
      if (op) return op;
      if (yol === '/admin/aloqa-rejim' && req.method === 'POST' && admin(men)) {
        const v = tana.rejim === 'panel' ? 'panel' : 'telegram';
        await db.prepare("INSERT INTO sozlama (k, v) VALUES ('aloqa_rejim', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(v).run();
        return javob({ ok: true, rejim: v });
      }
      // ---- ikkinchi kirish usulini bog'lash yoki almashtirish (faqat yangisiga kirib tasdiqlash orqali; bittasi faqat bitta kabinetga)
      if (yol === '/bogla/google' && req.method === 'POST') {
        const g = await googleTekshir(tana.credential, env); if (!g) return javob({ xato: 'google' }, 401);
        const b = await db.prepare('SELECT id FROM hamkor WHERE google_sub = ? AND id <> ?').bind(g.sub, men.id).first(); if (b) return javob({ xato: 'band' }, 409);
        await db.prepare('UPDATE hamkor SET google_sub = ?, email = ?, ism = ?, rasm = ? WHERE id = ?').bind(g.sub, g.email, g.ism || men.ism || null, g.rasm || men.rasm || null, men.id).run();
        return javob({ men: koz({ ...men, google_sub: g.sub, email: g.email, ism: g.ism || men.ism, rasm: g.rasm || men.rasm }, env) });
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
        const band = await db.prepare('SELECT id FROM hamkor WHERE lower(nom) = lower(?) AND id <> ?').bind(m.nom, men.id).first();
        const n = await nazorat(env, m, !!band, admin(men)); const holat = men.holat === 'toxtatilgan' && !admin(men) ? 'toxtatilgan' : n.holat,   // to'xtatilgan hamkor anketani saqlasa ham to'xtatilganligicha qoladi
           tj = JSON.stringify(n.tarjima);
        await db.prepare("UPDATE hamkor SET nom = ?, shahar = ?, shahar_ru = ?, tur = ?, tur_ru = ?, tavsif = ?, izohlar = ?, narxlar = ?, tarjima = ?, sabab = ?, xizmatlar = ?, holat = ?, egasi = ?, yangilash = CAST(strftime('%s','now') AS INTEGER), ogoh = NULL, yangilangan = datetime('now') WHERE id = ?")
          .bind(m.nom, m.shahar, m.shahar_ru, m.tur, m.tur_ru, m.tavsif, JSON.stringify(m.izohlar), JSON.stringify(m.narxlar), tj, n.sabab, JSON.stringify(m.xizmatlar), holat, admin(men) ? 1 : 0, men.id).run();
        const belgi = { yashil: '🟢 Saytga avtomatik chiqdi', sariq: '🟡 Ko‘rib chiqishingiz kerak', qizil: '🔴 Avtomatik rad etildi' }[n.rang];
        if (!admin(men)) await egagaYoz(db, env, `${belgi}: ${m.nom} (${m.shahar}) — ${m.xizmatlar.length} ta xizmat.${n.sabab ? '\nSabab: ' + n.sabab : ''}\n${sayt}/boshqaruv.html`);
        return javob({ men: koz({ ...men, ...m, telefon: men.telefon, izohlar: JSON.stringify(m.izohlar), narxlar: JSON.stringify(m.narxlar), tarjima: tj, sabab: n.sabab, xizmatlar: JSON.stringify(m.xizmatlar), holat, yangilash: Math.floor(Date.now() / 1000) }, env) });
      }
      if (yol === '/men/tel-ochir' && req.method === 'POST') { await db.prepare('UPDATE hamkor SET telefon = NULL WHERE id = ?').bind(men.id).run(); return javob({ men: koz({ ...men, telefon: '' }, env) }); }
      if (yol === '/hb/ulash' && req.method === 'POST') {   // hamkorlar botini ulaş uçun bir martalik havola
        if (!env.HAMKOR_BOT_TOKEN) return javob({ xato: 'bot' }, 503);
        await ustunlar(db); return javob({ havola: await hbUlashHavola(env, db, men) }, 200, { 'cache-control': 'no-store' });
      }
      if (yol === '/men/ochir' && req.method === 'POST') { await db.prepare('DELETE FROM hamkor WHERE id = ?').bind(men.id).run(); return javob({ ok: true }); }
      // ---- sayt egasi va ruxsati bor xodimlar: e’lonlar boshqaruvi («e’lon» ruxsati); o'chirish — faqat egasi
      const rx = admin(men) ? null : await xodimRuxsat(db, men), ruxsat = (k) => admin(men) || (rx || []).includes(k);
      if (!ruxsat('karta')) return javob({ xato: 'ruxsat-yoq' }, 403);
      if (yol === '/admin/arizalar' && req.method === 'GET') {
        const r = await db.prepare("SELECT * FROM hamkor WHERE holat IN ('kutmoqda', 'tasdiq', 'toxtatilgan', 'rad') ORDER BY holat = 'kutmoqda' DESC, yangilangan DESC LIMIT 5000").all();
        const sq = await db.prepare("SELECT hamkor_id, tur, izoh, vaqt FROM shikoyat ORDER BY id DESC LIMIT 5000").all(), shm = {};
        for (const x of sq.results || []) (shm[x.hamkor_id] = shm[x.hamkor_id] || []).push({ tur: SHIKOYAT_TUR[x.tur] || x.tur, izoh: x.izoh || '', vaqt: x.vaqt });
        return javob({ arizalar: r.results.map((h) => ({ ...koz(h, env), toxtat_izoh: h.toxtat_izoh || '', tek: !!h.tek, yuqori: !!h.yuqori, shikoyatlar: shm[h.id] || [] })) });
      }
      if (yol === '/admin/ochir' && req.method === 'POST') {   // sayt egasi mutaxassisni butunlay o'chiradi (o'zini emas)
        if (!admin(men)) return javob({ xato: 'ruxsat-yoq' }, 403);
        const id = Number(tana.id || 0); if (!id || id === men.id) return javob({ xato: 'ochir' }, 400);
        await db.batch([db.prepare('DELETE FROM tgkir WHERE hamkor_id = ?').bind(id), db.prepare('DELETE FROM shikoyat WHERE hamkor_id = ?').bind(id), db.prepare('DELETE FROM hamkor WHERE id = ?').bind(id)]);
        return javob({ ok: true });
      }
      // ---- sayt egasi: hamkorni vaqtincha to'xtatish / qayta tiklash (rad ham, o'chirish ham emas: ma'lumot va balans saqlanadi)
      if (yol === '/admin/holat' && req.method === 'POST') {
        const id = Number(tana.id || 0); if (!id || id === men.id) return javob({ xato: 'holat' }, 400);
        let u;
        if (tana.amal === 'toxtat') u = await db.prepare("UPDATE hamkor SET holat = 'toxtatilgan', toxtat_izoh = ? WHERE id = ? AND holat = 'tasdiq' AND egasi = 0").bind(yangiAlif(qisqa(tana.izoh, 300)) || null, id).run();
        else if (tana.amal === 'tikla') {   // e'lon muddati qaytadan boshlanadi, eski shikoyatlar ko'rib chiqilgan hisoblanadi
          u = await db.prepare("UPDATE hamkor SET holat = 'tasdiq', toxtat_izoh = NULL, yangilash = CAST(strftime('%s','now') AS INTEGER), ogoh = NULL WHERE id = ? AND holat = 'toxtatilgan'").bind(id).run();
          if (ozgardi(u)) await db.prepare('DELETE FROM shikoyat WHERE hamkor_id = ?').bind(id).run();
        } else return javob({ xato: 'amal' }, 400);
        if (!ozgardi(u)) return javob({ xato: 'holat' }, 409);
        const hn = await db.prepare('SELECT nom FROM hamkor WHERE id = ?').bind(id).first();
        await jurnalYoz(db, men.id, tana.amal === 'toxtat' ? 'karta_toxtatildi' : 'karta_tiklandi', id, `${(hn && hn.nom) || ''} (${raqam(id)})${tana.amal === 'toxtat' && tana.izoh ? ' — ' + qisqa(tana.izoh, 150) : ''}`);
        return javob({ ok: true });
      }
      if (yol === '/admin/qaror' && req.method === 'POST') {
        const q = { tasdiq: 'tasdiq', rad: 'rad' }[tana.qaror]; if (!q || !tana.id) return javob({ xato: 'qaror' }, 400);
        // tasdiq belgisi (tek) faqat «hujjat» ruxsati bilan o'zgaradi; «yuqori» (reklama) — faqat egasi
        const eski = await db.prepare('SELECT nom, tek, yuqori FROM hamkor WHERE id = ?').bind(Number(tana.id)).first(); if (!eski) return javob({ xato: 'topilmadi' }, 404);
        const tek = ruxsat('hujjat') ? (tana.tek ? 1 : 0) : eski.tek, yuq = admin(men) ? (tana.yuqori ? 1 : 0) : eski.yuqori;
        await db.prepare('UPDATE hamkor SET holat = ?, tek = ?, yuqori = ?, sabab = ? WHERE id = ?').bind(q, tek, yuq, q === 'tasdiq' ? '' : yangiAlif(qisqa(tana.sabab, 200)), Number(tana.id)).run();
        await jurnalYoz(db, men.id, q === 'tasdiq' ? 'karta_tasdiqlandi' : 'karta_rad', Number(tana.id), `${eski.nom || ''} (${raqam(Number(tana.id))})${q === 'rad' && tana.sabab ? ' — ' + qisqa(tana.sabab, 150) : ''}`);
        if (q === 'tasdiq' && tana.shikoyatTozala) await db.prepare('DELETE FROM shikoyat WHERE hamkor_id = ?').bind(Number(tana.id)).run();   // egasi ko'rib chiqib qayta tasdiqladi
        return javob({ ok: true });
      }
      return javob({ xato: 'topilmadi' }, 404);
    } catch (e) { console.error('kabinet xato', yol, e && e.stack || e); return javob({ xato: 'ichki' }, 500); }
  },
  async scheduled(ev, env, ctx) {
    if (ev.cron === '0 * * * *') {   // soatlik: sayt kuzatuvi + kontent zavodi (reja → egaga ko'rinish, vaqti kelgan postlarni kanalga)
      if (env.SAYT_BOT_TOKEN) ctx.waitUntil(sbSozla(env, env.DB, env.WEBHOOK_ORIGIN || 'https://api.thehisobchi.uz', env.SAYT || 'https://thehisobchi.uz').catch((e) => console.error('saytbot sozla', e)));
      ctx.waitUntil(izohSozla(env, env.DB).catch((e) => console.error('bot izoh', e)));
      if (env.HAMKOR_BOT_TOKEN) ctx.waitUntil((async () => { await hbSozla(env, env.DB, env.WEBHOOK_ORIGIN || 'https://api.thehisobchi.uz'); await hbTozala(env.DB); })().catch((e) => console.error('hamkorbot', e)));
      ctx.waitUntil(saytKuzat(env.DB, env.SAYT || 'https://thehisobchi.uz', (t) => egagaYoz(env.DB, env, t)).catch((e) => console.error('kuzatuv', e)));
      if (!env.ALOQA_TOKEN && !env.BOSHQARUV_TOKEN) return;
      ctx.waitUntil((async () => { const db = env.DB, ega = await egaChatOl(db, env), bot = await xizmatBot(db, env);
        await ktSinxron(db, bot, ega, env.SAYT || 'https://thehisobchi.uz').catch((e) => console.error('kt sinxron', e)); await ktChiqar(db, bot, ega);
        await aiHaftalik(env, db, bot, ega, ktQosh).catch((e) => console.error('ai haftalik', e)); })().catch((e) => console.error('kontent', e)));
      return;
    }
    ctx.waitUntil(nazoratKuzat(env.DB, (t) => egagaYoz(env.DB, env, t)).catch((e) => console.error('nazorat kuzatuv', e)));
    ctx.waitUntil((async () => { if (await bUlangan(env.DB, env)) await cbKuzat(env.DB, (u, t) => bApi(env, u, t), await egaChatOl(env.DB, env)); })().catch((e) => console.error('cb kuzatuv', e)));
    ctx.waitUntil(kunlikHisobot(env).catch((e) => console.error('hisobot', e))); ctx.waitUntil(muddatlar(env).catch((e) => console.error('muddatlar', e))); ctx.waitUntil((env.ALOQA_TOKEN ? kalEslat(env, env.DB, (u, t) => aloqaApi(env, u, t)) : Promise.resolve()).catch((e) => console.error('kalendar', e)));
  },
};

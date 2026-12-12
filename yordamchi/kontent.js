// THE HISOBCHI — kontent zavodi: @thehisobchi kanaliga rejadagi postlarni o'z vaqtida chiqarish (2026-12-11).
// Reja: https://thehisobchi.uz/kontent/reja.json (postlar ro'yxati). Har yangi post sayt egasiga @TheHisobchiAloqaBot
// orqali oldindan ko'rinishda keladi: «✅ Chiqarish» bosilgan post belgilangan kun va soatda (Toshkent vaqti) kanalga
// chiqadi, «❌ Chiqarmaslik» bosilgani hech qachon chiqmaydi. Tasdiqlanmagan post chiqmaydi. Kanalga chiqqan post qayta
// yozilmaydi. Soatlik cron tekshiradi; GET /kontent/yangila rejani darhol o'qiydi; GET /kontent/holat — holat ro'yxati.

const KANAL = '@thehisobchi';
const REJA = '/kontent/reja.json';
const TOSH = 5 * 3600;   // Toshkent UTC+5
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

let tayyor = false;
export async function ktJadval(db) {
  if (tayyor) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS kontent (
    id INTEGER PRIMARY KEY AUTOINCREMENT, kalit TEXT UNIQUE NOT NULL, kun TEXT NOT NULL, soat TEXT NOT NULL, til TEXT,
    matn TEXT NOT NULL, havola TEXT, tugma TEXT, xesh TEXT, holat TEXT NOT NULL DEFAULT 'kutmoqda',
    korinish INTEGER, kanal_msg INTEGER, xato TEXT, eslatildi INTEGER NOT NULL DEFAULT 0, vaqt INTEGER, rasm TEXT, korinish_bot TEXT)`).run();
  for (const u of ['rasm TEXT', 'korinish_bot TEXT']) { try { await db.prepare('ALTER TABLE kontent ADD COLUMN ' + u).run(); } catch (e) { /* bor */ } }
  tayyor = true;
}

// Toshkent vaqti bo'yicha post chiqish vaqti (unix soniya)
export function ktVaqt(kun, soat) {
  const [y, m, d] = String(kun).split('-').map(Number), [hh, mm] = String(soat).split(':').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d, hh || 0, mm || 0) / 1000) - TOSH;
}
async function xeshOl(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].slice(0, 8).map((x) => x.toString(16).padStart(2, '0')).join(''); }
const OY = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
function sarlavha(p) { const [, m, d] = p.kun.split('-').map(Number); return `${d}-${OY[m - 1]}, ${p.soat} · ${p.til === 'ru' ? 'ruscha' : "o'zbekcha"}`; }
// Rasmli post: sendPhoto (izoh = matn); rasmsiz: sendMessage
async function yubor(api, chat, r, qosh = {}) {
  const t = { chat_id: chat, parse_mode: 'HTML', ...qosh };
  if (r.rasm) return api('sendPhoto', { ...t, photo: r.rasm, caption: r.matn });
  return api('sendMessage', { ...t, text: r.matn, disable_web_page_preview: true });
}
// Bir nechta tugma (masalan, mahkamlanadigan post): rejada tugmalar: [[{matn, havola}, ...], ...] — bazada tugma ustunida JSON
function qatorlar(p) { if (String(p.tugma || '').startsWith('[')) { try { return JSON.parse(p.tugma); } catch (e) { return null; } } return null; }
function tugmalar(p) {
  const q = qatorlar(p); if (q) return { inline_keyboard: q.map((r) => r.map((t) => ({ text: t.matn, url: t.havola }))) };
  return p.havola ? { inline_keyboard: [[{ text: p.tugma || 'thehisobchi.uz', url: p.havola }]] } : undefined;
}
export function tugmalarTekshir(t) {
  if (!Array.isArray(t) || !t.length || t.length > 6) return false;
  return t.every((r) => Array.isArray(r) && r.length >= 1 && r.length <= 2 && r.every((b) => b && typeof b.matn === 'string' && b.matn.length >= 2 && b.matn.length <= 40 && /^https:\/\/(thehisobchi\.uz|t\.me)\//.test(String(b.havola || ''))));
}

// rejani tekshirish: noto'g'ri yozuv o'tkazib yuboriladi (post buzilib chiqmasin)
export function ktTekshir(p) {
  if (!p || typeof p !== 'object') return 'yozuv';
  if (!/^[a-z0-9-]{3,60}$/.test(String(p.id || ''))) return 'id';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(p.kun || ''))) return 'kun';
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(p.soat || ''))) return 'soat';
  if (!['uz', 'ru'].includes(p.til)) return 'til';
  const m = String(p.matn || '');
  if (m.length < 20 || m.length > 3800) return 'matn';
  if (/<(?!\/?(b|i|u|s|a|code|blockquote)\b)[^>]*>/i.test(m)) return 'teg';
  if (p.havola && !/^https:\/\/(thehisobchi\.uz|t\.me)\//.test(p.havola)) return 'havola';
  if (p.tugma && String(p.tugma).length > 40) return 'tugma';
  if (p.tugmalar != null && !tugmalarTekshir(p.tugmalar)) return 'tugmalar';
  if (p.rasm && !/^https:\/\/thehisobchi\.uz\/kontent\/rasm\/[a-z0-9-]+\.jpg(\?v=[a-z0-9]+)?$/.test(p.rasm)) return 'rasm';
  if (p.rasm && m.replace(/<[^>]+>/g, '').length > 1000) return 'izoh';   // Telegram chegarasi 1024
  if (p.tahrir != null && !/^[a-z0-9-]{1,20}$/.test(String(p.tahrir))) return 'tahrir';
  return '';
}

async function korsat(db, bot, ega, r) {
  if (bot.korsatma) return false;   // Boshqaruv boti ulanmaguncha ko'rinish hech qayerga yuborilmaydi (mijozlar botiga aralashmasin)
  const bosh = `📝 <b>Kanal posti</b> — ${esc(sarlavha(r))}\n━━━━━━━━━━━━\n`, q = qatorlar(r), oxir = q ? `\n\n🔘 Tugmalar: ${q.flat().map((t) => '«' + esc(t.matn) + '»').join(', ')}` : r.havola ? `\n\n🔘 Tugma: «${esc(r.tugma || 'thehisobchi.uz')}»` : '';
  const j = await yubor(bot.api, ega, { ...r, matn: bosh + r.matn + oxir },
    { reply_markup: { inline_keyboard: [[{ text: '✅ Chiqarish', callback_data: `kt:ok:${r.id}` }, { text: '❌ Chiqarmaslik', callback_data: `kt:no:${r.id}` }]] } });
  if (j.ok) await db.prepare('UPDATE kontent SET korinish = ?, korinish_bot = ? WHERE id = ?').bind(j.result.message_id, bot.nom, r.id).run();
  return !!j.ok;
}
// eski ko'rinishning tugmalarini olib, «yangilangan» deb belgilash (o'chirilmaydi)
async function eskirt(bot, ega, r, izoh) {
  if (!r.korinish || !ega) return;
  const api = (bot.apilar || {})[r.korinish_bot || 'aloqa'] || bot.api;
  await api('editMessageReplyMarkup', { chat_id: ega, message_id: r.korinish, reply_markup: { inline_keyboard: [[{ text: izoh, callback_data: 'kt:eski' }]] } });
}

// reja.json → jadval. Yangi yoki o'zgargan (hali chiqmagan) post egaga ko'rsatiladi.
export async function ktSinxron(db, bot, ega, sayt, olish = fetch) {
  await ktJadval(db);
  const r = await olish(`${sayt}${REJA}?v=${Date.now()}`, { cf: { cacheTtl: 0 } });
  if (!r.ok) return { ok: false, xato: 'reja ' + r.status };
  const d = await r.json().catch(() => null);
  if (!d || !Array.isArray(d.postlar)) return { ok: false, xato: 'reja format' };
  let yangi = 0, ozgar = 0, xato = 0, tahrir = 0;
  const hozir = Math.floor(Date.now() / 1000);
  for (const p0 of d.postlar) {
    if (ktTekshir(p0)) { xato++; continue; }
    const p = p0.tugmalar ? { ...p0, tugma: JSON.stringify(p0.tugmalar), havola: null } : p0;
    const xesh = await xeshOl([p.kun, p.soat, p.til, p.matn, p.havola || '', p.tugma || '', p.rasm || ''].join('|'));
    const bor = await db.prepare('SELECT * FROM kontent WHERE kalit = ?').bind(p.id).first();
    // kanalda turgan postni tahrirlash: faqat rejada «tahrir» belgisi bo'lsa (masalan, mahkamlangan post ro'yxati yangilanganda)
    if (p.tahrir && bor && bor.holat === 'chiqdi' && bor.kanal_msg && bor.xesh !== xesh) {
      const j = await ktTahrir(db, bot.kanalApi || bot.api, bor, p, xesh);
      if (j.ok) tahrir++; else xato++;
      if (ega && !bot.korsatma) await bot.api('sendMessage', { chat_id: ega, text: j.ok ? `✏️ Kanaldagi post yangilandi: ${sarlavha(bor)}` : `⚠️ Kanaldagi post yangilanmadi (${sarlavha(bor)}): ${String(j.description || 'xato').slice(0, 150)}` });
      continue;
    }
    if (ktVaqt(p.kun, p.soat) < hozir - 3600) continue;   // o'tib ketgan post yangidan qo'shilmaydi
    if (bor && (bor.xesh === xesh || ['chiqdi', 'rad'].includes(bor.holat))) continue;
    if (bor) {
      await db.prepare("UPDATE kontent SET kun=?, soat=?, til=?, matn=?, havola=?, tugma=?, rasm=?, xesh=?, holat='kutmoqda', eslatildi=0 WHERE id=?")
        .bind(p.kun, p.soat, p.til, p.matn, p.havola || null, p.tugma || null, p.rasm || null, xesh, bor.id).run();
      await eskirt(bot, ega, bor, bot.nom === (bor.korinish_bot || 'aloqa') ? '♻️ Yangilangan nusxasi pastda' : '♻️ Boshqaruv botiga ko‘chdi');
      ozgar++;
    } else {
      await db.prepare('INSERT INTO kontent (kalit, kun, soat, til, matn, havola, tugma, rasm, xesh, vaqt) VALUES (?,?,?,?,?,?,?,?,?,?)')
        .bind(p.id, p.kun, p.soat, p.til, p.matn, p.havola || null, p.tugma || null, p.rasm || null, xesh, hozir).run();
      yangi++;
    }
    const q = await db.prepare('SELECT * FROM kontent WHERE kalit = ?').bind(p.id).first();
    if (ega) await korsat(db, bot, ega, q);
  }
  // xizmat boti almashgan bo'lsa (Aloqa → Boshqaruv): hali hal qilinmagan ko'rinishlar yangi botga ko'chadi
  let kochdi = 0;
  if (ega && !bot.korsatma) for (const r of ((await db.prepare("SELECT * FROM kontent WHERE holat = 'kutmoqda' AND (korinish IS NULL OR COALESCE(korinish_bot, 'aloqa') <> ?)").bind(bot.nom).all()).results || [])) {
    if (ktVaqt(r.kun, r.soat) < hozir) continue;
    await eskirt(bot, ega, r, '♻️ Boshqaruv botiga ko‘chdi'); if (await korsat(db, bot, ega, r)) kochdi++;
  }
  return { ok: true, yangi, ozgar, xato, kochdi, tahrir };
}

// Tashqaridan (masalan, AI qoralamasi) bitta post qo'shish: tekshiriladi, kalit band bo'lsa qayta qo'shilmaydi, egaga ko'rsatiladi
export async function ktQosh(db, bot, ega, p0) {
  await ktJadval(db);
  const x = ktTekshir(p0); if (x) return { ok: false, xato: x };
  const p = p0.tugmalar ? { ...p0, tugma: JSON.stringify(p0.tugmalar), havola: null } : p0;
  if (await db.prepare('SELECT id FROM kontent WHERE kalit = ?').bind(p.id).first()) return { ok: false, xato: 'bor' };
  const xesh = await xeshOl([p.kun, p.soat, p.til, p.matn, p.havola || '', p.tugma || '', p.rasm || ''].join('|'));
  await db.prepare('INSERT INTO kontent (kalit, kun, soat, til, matn, havola, tugma, rasm, xesh, vaqt) VALUES (?,?,?,?,?,?,?,?,?,?)')
    .bind(p.id, p.kun, p.soat, p.til, p.matn, p.havola || null, p.tugma || null, p.rasm || null, xesh, Math.floor(Date.now() / 1000)).run();
  const q = await db.prepare('SELECT * FROM kontent WHERE kalit = ?').bind(p.id).first();
  const korsatildi = ega ? await korsat(db, bot, ega, q) : false;
  return { ok: true, id: q.id, korsatildi };
}

// kanaldagi post matni va tugmalarini almashtirish (rasm o'zgarmaydi). «o'zgarmadi» javobi ham muvaffaqiyat.
async function ktTahrir(db, api, bor, p, xesh) {
  const t = { chat_id: KANAL, message_id: bor.kanal_msg, parse_mode: 'HTML', reply_markup: tugmalar(p) };
  let j = bor.rasm ? await api('editMessageCaption', { ...t, caption: p.matn })
    : await api('editMessageText', { ...t, text: p.matn, disable_web_page_preview: true });
  if (!j.ok && /not modified/i.test(String(j.description || ''))) j = { ok: true };
  if (j.ok) await db.prepare('UPDATE kontent SET matn=?, havola=?, tugma=?, xesh=?, xato=NULL WHERE id=?').bind(p.matn, p.havola || null, p.tugma || null, xesh, bor.id).run();
  return j;
}

async function chiqar(db, api, r) {
  const j = await yubor(api, KANAL, r, { reply_markup: tugmalar(r) });
  if (j.ok) await db.prepare("UPDATE kontent SET holat='chiqdi', kanal_msg=?, xato=NULL WHERE id=?").bind(j.result.message_id, r.id).run();
  else await db.prepare("UPDATE kontent SET holat='xato', xato=? WHERE id=?").bind(String(j.description || 'xato').slice(0, 200), r.id).run();
  return j;
}

// soatlik: vaqti kelgan tasdiqlangan postlarni chiqarish; tasdiqlanmaganini egaga bir marta eslatish
export async function ktChiqar(db, bot, ega, hozir = Math.floor(Date.now() / 1000)) {
  await ktJadval(db); const api = bot.api;
  const rs = (await db.prepare("SELECT * FROM kontent WHERE holat IN ('tasdiq','kutmoqda','xato') ORDER BY kun, soat").all()).results || [];
  let chiqdi = 0;
  for (const r of rs) {
    const t = ktVaqt(r.kun, r.soat);
    if (t > hozir) continue;
    if (hozir - t > 18 * 3600) { if (r.holat !== 'xato') await db.prepare("UPDATE kontent SET holat='otdi' WHERE id=?").bind(r.id).run(); continue; }
    if (r.holat === 'tasdiq') {
      const j = await chiqar(db, bot.kanalApi || api, r);
      if (j.ok) chiqdi++;
      else if (ega) await api('sendMessage', { chat_id: ega, text: `⚠️ Kanal posti chiqmadi (${sarlavha(r)}): ${String(j.description || 'xato').slice(0, 150)}` });
    } else if (r.holat === 'kutmoqda' && !r.eslatildi && ega && !bot.korsatma) {
      await db.prepare('UPDATE kontent SET eslatildi=1 WHERE id=?').bind(r.id).run();
      await api('sendMessage', { chat_id: ega, text: `⏰ ${sarlavha(r)} posti vaqti keldi, lekin tasdiqlanmagan. «✅ Chiqarish»ni bossangiz, darhol kanalga chiqadi.`, reply_to_message_id: r.korinish || undefined, allow_sending_without_reply: true });
    }
  }
  return chiqdi;
}

// egadan kelgan tugma: kt:ok:ID / kt:no:ID. Boshqa odam bossa — hech narsa bo'lmaydi.
export async function ktTugma(db, bot, ega, c, hozir = Math.floor(Date.now() / 1000)) {
  const api = bot.api;
  const d = /^kt:(ok|no|eski):?(\d*)$/.exec(String((c && c.data) || ''));
  if (!d) return false;
  if (!ega || String(c.from && c.from.id) !== String(ega) || d[1] === 'eski') { await api('answerCallbackQuery', { callback_query_id: c.id }); return true; }
  await ktJadval(db);
  const r = await db.prepare('SELECT * FROM kontent WHERE id = ?').bind(Number(d[2])).first();
  let izoh = 'Topilmadi';
  if (r && r.holat === 'chiqdi') izoh = 'Bu post allaqachon kanalda';
  else if (r && d[1] === 'no') { await db.prepare("UPDATE kontent SET holat='rad' WHERE id=?").bind(r.id).run(); izoh = 'Chiqmaydi'; }
  else if (r && r.holat === 'otdi') izoh = 'Vaqti o‘tib ketgan';
  else if (r) {
    await db.prepare("UPDATE kontent SET holat='tasdiq' WHERE id=?").bind(r.id).run();
    izoh = '✅ Tasdiqlandi — ' + sarlavha(r);
    const t = ktVaqt(r.kun, r.soat);
    if (t <= hozir && hozir - t <= 18 * 3600) { const j = await chiqar(db, bot.kanalApi || api, { ...r, holat: 'tasdiq' }); izoh = j.ok ? '✅ Kanalga chiqdi' : '⚠️ Chiqmadi: ' + String(j.description || 'xato').slice(0, 120); }
  }
  await api('answerCallbackQuery', { callback_query_id: c.id, text: izoh.slice(0, 190) });
  if (c.message) await api('editMessageReplyMarkup', { chat_id: c.message.chat.id, message_id: c.message.message_id, reply_markup: { inline_keyboard: [[{ text: izoh.slice(0, 60), callback_data: 'kt:eski' }]] } });
  return true;
}

export async function ktHolat(db) {
  await ktJadval(db);
  const rs = (await db.prepare('SELECT kalit, kun, soat, til, holat, kanal_msg, xato FROM kontent ORDER BY kun DESC, soat DESC LIMIT 60').all()).results || [];
  return rs;
}

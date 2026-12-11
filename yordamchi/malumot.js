// THE HISOBCHI — saytdagi o'zgaruvchan raqamlar (jonli ma'lumot) va ularning avtomatik kuzatuvi.
// Kalkulyatorlar bu raqamlarni GET /malumot dan oladi, shuning uchun ular o'zgarganda saytni qayta yasash shart emas.
// Kuzatuv: kuniga bir marta cbu.uz dagi Markaziy bank asosiy stavkasini o'qiydi; saytdagidan farq qilsa egaga
// Boshqaruv botida «Ha, yangilansin / Yo'q» tugmalari bilan taklif yuboradi. Ega tasdiqlamaguncha hech narsa o'zgarmaydi.
export const MAL_STANDART = {
  stavka: 14, stavka_sana: '2026-11-04',                     // Markaziy bank asosiy stavkasi (penya uchun)
  mhtekm: [['2026-09-01', 1360000], ['2025-08-01', 1271000]], // mehnatga haq to'lashning eng kam miqdori
  ortacha: 6820000, ortacha_sana: '2026-04-01',             // respublikadagi o'rtacha oylik ish haqi (aliment, rasmiy daromadsiz)
};
const CB_URL = 'https://cbu.uz/uz/';

async function jadval(db) { await db.prepare('CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)').run(); }
async function olJ(db, k) { const r = await db.prepare('SELECT v FROM sozlama WHERE k = ?').bind(k).first().catch(() => null); try { return r ? JSON.parse(r.v) : null; } catch (e) { return null; } }
async function yozJ(db, k, v) { await db.prepare('INSERT INTO sozlama (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(k, JSON.stringify(v)).run(); }

export async function malOl(db) { await jadval(db); return { ...MAL_STANDART, ...((await olJ(db, 'malumot')) || {}) }; }

// cbu.uz sahifasidan "Asosiy stavka 14% 04.11.2026 dan" ni o'qiydi
export function cbAjrat(html) {
  const t = String(html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
  const m = /Asosiy stavka\s*(\d{1,2}(?:[.,]\d{1,2})?)\s*%\s*(\d{2})\.(\d{2})\.(\d{4})\s*dan/i.exec(t);
  if (!m) return null;
  const st = Number(m[1].replace(',', '.'));
  if (!(st >= 1 && st <= 40)) return null;
  return { stavka: st, sana: `${m[4]}-${m[3]}-${m[2]}` };
}

export async function cbKuzat(db, api, ega) {
  if (!ega) return { yoq: 'ega' };
  let html;
  try { const r = await fetch(CB_URL, { headers: { 'user-agent': 'THE-HISOBCHI-kuzatuv/1' } }); if (!r.ok) return { xato: 'cbu ' + r.status }; html = await r.text(); } catch (e) { return { xato: 'cbu ulanmadi' }; }
  const cb = cbAjrat(html); if (!cb) return { xato: 'stavka topilmadi' };
  const m = await malOl(db);
  if (cb.stavka === m.stavka) return { teng: cb.stavka };
  const kalit = cb.stavka + '|' + cb.sana, oldin = await olJ(db, 'mal_taklif');
  if (oldin && oldin.kalit === kalit) return { kutilmoqda: kalit };
  const s = String(cb.stavka).replace('.', ','), e = String(m.stavka).replace('.', ',');
  const d = cb.sana.split('-').reverse().join('.');
  await api('sendMessage', { chat_id: ega, text: `🏦 Markaziy bank asosiy stavkasi o‘zgardi: ${e}% → ${s}% (${d} dan).\nManba: cbu.uz\n\nSaytdagi penya kalkulyatorida yangilansinmi?`,
    reply_markup: { inline_keyboard: [[{ text: '✅ Ha, yangilansin', callback_data: `ml:st:${cb.stavka}:${cb.sana}` }, { text: 'Yo‘q', callback_data: 'ml:no' }]] } });
  await yozJ(db, 'mal_taklif', { kalit, vaqt: Date.now() });
  return { taklif: kalit };
}

export async function malTugma(db, api, ega, cq) {
  const d = String(cq.data || ''), chat = cq.message && cq.message.chat && String(cq.message.chat.id), mid = cq.message && cq.message.message_id;
  if (!ega || String(cq.from && cq.from.id) !== String(ega)) { await api('answerCallbackQuery', { callback_query_id: cq.id, text: 'Ruxsat yo‘q' }); return; }
  const m = /^ml:st:(\d{1,2}(?:\.\d{1,2})?):(\d{4}-\d{2}-\d{2})$/.exec(d);
  if (m) {
    const st = Number(m[1]); if (!(st >= 1 && st <= 40)) return;
    const joriy = (await olJ(db, 'malumot')) || {}; joriy.stavka = st; joriy.stavka_sana = m[2];
    await yozJ(db, 'malumot', joriy);
    await api('answerCallbackQuery', { callback_query_id: cq.id, text: 'Yangilandi' });
    await api('editMessageText', { chat_id: chat, message_id: mid, text: (cq.message.text || '') + `\n\n✅ Yangilandi: saytda endi ${String(st).replace('.', ',')}%.` });
    return;
  }
  if (d === 'ml:no') {
    await api('answerCallbackQuery', { callback_query_id: cq.id, text: 'Qoldirildi' });
    await api('editMessageText', { chat_id: chat, message_id: mid, text: (cq.message.text || '') + '\n\n— O‘zgartirilmadi.' });
  }
}

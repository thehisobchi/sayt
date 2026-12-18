// THE HISOBCHI — @TheHisobchiBot: saytning Telegram'dagi nusxasi (Bratan qarori, 2026-12-12).
// Asosiysi — Telegram ichida ochiladigan sayt (Mini App): saytdagi hamma imkoniyat botda ham bor, yangi vosita qo'shilsa
// botda o'zi paydo bo'ladi. Bot o'zi tezkor ishlarni qiladi: /start menyusi, raqam yozilsa oylik hisobi, /muddatlar.
// Kalit: Cloudflare'dagi SAYT_BOT_TOKEN siri. Mijozning shaxsiy ma'lumoti saqlanmaydi.
import { sbSavol } from './botsavol.js';
import { oyRoyxat, bugunTosh } from './kalendar.js';

export async function sbApi(env, usul, tana) {
  const r = await fetch(`https://api.telegram.org/bot${env.SAYT_BOT_TOKEN}/${usul}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(tana) });
  return r.json().catch(() => ({}));
}
const enc = new TextEncoder();
export async function sbSir(env) {
  const k = await crypto.subtle.importKey('raw', enc.encode(env.SAYT_BOT_TOKEN), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode('th-saytbot-v1')))].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 48);
}

async function tilJadval(db) { await db.prepare('CREATE TABLE IF NOT EXISTS saytbot_til (chat_id TEXT PRIMARY KEY, til TEXT NOT NULL)').run(); }
// foydalanuvchi tanlagan til: true — rus, false — o'zbek, null — hali tanlanmagan
async function tilOl(db, chat) { await tilJadval(db); const r = await db.prepare('SELECT til FROM saytbot_til WHERE chat_id = ?').bind(String(chat)).first().catch(() => null); return r ? r.til === 'ru' : null; }
export const SB_TIL_SAVOL = 'Tilni tanlang · Выберите язык';
export const SB_TIL_KB = { inline_keyboard: [[{ text: '🇺🇿 O‘zbekcha', callback_data: 'sb:til:uz' }, { text: '🇷🇺 Русский', callback_data: 'sb:til:ru' }]] };
const som = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

function sahifa(sayt, ru, yol = '') { return `${sayt}/${ru ? 'ru/' : ''}${yol}`; }
export function sbMenyu(sayt, ru) {
  const w = (t, y) => ({ text: t, web_app: { url: sahifa(sayt, ru, y) } });
  return { inline_keyboard: ru ? [
    [w('🌐 Открыть THE HISOBCHI', '')],
    [w('📅 Налоговый календарь', 'kalendar.html'), w('💰 Зарплата', 'oylik-kalkulyator.html')],
    [w('🤒 Больничный', 'kasallik-kalkulyator.html'), w('🏖 Отпускные', 'tatil-kalkulyator.html')],
    [w('👶 Алименты', 'aliment-kalkulyator.html'), w('⏰ Пеня', 'penya-kalkulyator.html')],
    [w('🧾 Калькулятор НДС', 'qqs-kalkulyator.html'), w('⚖️ Налоговый режим', 'soliq-rejimi-kalkulyator.html')],
    [w('🗓 Произв. календарь', 'ish-vaqti-kalendari.html'), w('📄 Образцы документов', 'hujjat-namunalari.html')],
    [w('📊 НСФО 2027', 'nsfo-2027.html'), w('📌 Основные показатели', 'asosiy-raqamlar.html')],
    [w('🏠 Имущество и земля', 'mol-mulk-kalkulyator.html'), w('🖥 THOffice', 'office.html')],
    [w('👥 Специалисты', 'hamkorlar.html'), w('🧮 Калькуляторы и шаблоны', 'vositalar.html')],
    [{ text: '💬 Задать вопрос', url: 'https://t.me/TheHisobchiAloqaBot' }],
    [{ text: '🇺🇿 O‘zbekcha', callback_data: 'sb:til:uz' }],
  ] : [
    [w('🌐 THE HISOBCHI’ni oçiş', '')],
    [w('📅 Soliq kalendari', 'kalendar.html'), w('💰 Oylik', 'oylik-kalkulyator.html')],
    [w('🤒 Kasallik varaqasi', 'kasallik-kalkulyator.html'), w('🏖 Ta’til puli', 'tatil-kalkulyator.html')],
    [w('👶 Aliment', 'aliment-kalkulyator.html'), w('⏰ Penya', 'penya-kalkulyator.html')],
    [w('🧾 QQS kalkulyatori', 'qqs-kalkulyator.html'), w('⚖️ Soliq rejimi', 'soliq-rejimi-kalkulyator.html')],
    [w('🗓 Iş vaqti kalendari', 'ish-vaqti-kalendari.html'), w('📄 Hujjat namunalari', 'hujjat-namunalari.html')],
    [w('📊 MHMS 2027', 'nsfo-2027.html'), w('📌 Asosiy raqamlar', 'asosiy-raqamlar.html')],
    [w('🏠 Mol-mulk va yer', 'mol-mulk-kalkulyator.html'), w('🖥 THOffice', 'office.html')],
    [w('👥 Mutaxassislar', 'hamkorlar.html'), w('🧮 Kalkulyator va namunalar', 'vositalar.html')],
    [{ text: '💬 Savol beriş', url: 'https://t.me/TheHisobchiAloqaBot' }],
    [{ text: '🇷🇺 Русский', callback_data: 'sb:til:ru' }],
  ] };
}
export const SB_SALOM = {
  uz: 'Assalomu alaykum! Bu — THE HISOBCHI: biznes uçun mutaxassislar, bepul kalkulyatorlar va namunalar.\n\nPastdagi tugmalar Telegram’ning özida oçiladi. Tezkor hisob: oylik summasini yozing (masalan, 5000000) — qölga qança tegişini darhol aytaman.\nSavol ham yozing — masalan, «QQS qaçon topşiriladi?» (şaxsiy ma’lumot yozmang).\n/muddatlar — şu oydagi soliq muddatlari.',
  ru: 'Здравствуйте! Это THE HISOBCHI: специалисты, бесплатные калькуляторы и шаблоны для бизнеса.\n\nКнопки ниже открываются прямо в Telegram. Быстрый расчёт: напишите сумму зарплаты (например, 5000000) — сразу скажу, сколько на руки.\nМожно задать вопрос — например, «Когда сдавать НДС?» (не пишите личные данные).\n/muddatlar — налоговые сроки этого месяца.',
};

export function sbOylik(matn, ru) {
  const t = String(matn || '').replace(/[\s.,'’`_]/g, '').replace(/(so[‘']?m|сум|sum|сўм)$/i, '');
  if (!/^\d{5,10}$/.test(t)) return null;
  const v = Number(t); if (v < 100000) return null;
  const j = v * 0.12, inps = v * 0.001, soc = v * 0.12;
  return ru
    ? `💰 Зарплата ${som(v)} сум:\n• НДФЛ 12% — ${som(j)} сум (в т.ч. ИНПС 0,1% — ${som(inps)})\n• На руки — ${som(v - j)} сум\n• Соцналог работодателя 12% — ${som(soc)} сум\n\nПодробнее и обратный расчёт — в калькуляторе.`
    : `💰 Oylik ${som(v)} söm:\n• JŞDS 12% — ${som(j)} söm (şundan INPS 0,1% — ${som(inps)})\n• Qölga tegadi — ${som(v - j)} söm\n• Iş beruvçining ijtimoiy soliği 12% — ${som(soc)} söm\n\nBatafsil va teskari hisob — kalkulyatorda.`;
}

const OY_UZ = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const OY_RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
export async function sbMuddat(db, ru) {
  const [y, m] = bugunTosh().split('-').map(Number), bugun = bugunTosh();
  const r = (await oyRoyxat(db, y, m, { tur: 'ayl,qqs,foyda,ish,mulk,moliya' })).filter((x) => x.sana >= bugun).slice(0, 8);
  if (!r.length) return ru ? 'В этом месяце больше сроков нет.' : 'Bu oyda boşqa muddat qolmadi.';
  const q = r.map((x) => { const d = Number(x.sana.slice(8)); return `• ${ru ? d + ' ' + OY_RU[m - 1] : d + '-' + OY_UZ[m - 1]} — ${ru ? x.ru : x.uz}`; }).join('\n');
  return (ru ? '📅 Ближайшие сроки (общий список):\n' : '📅 Yaqin muddatlar (umumiy röyxat):\n') + q +
    (ru ? '\n\nТолько ваши сроки с напоминаниями — в налоговом календаре.' : '\n\nFaqat sizga tegişli muddatlar va eslatma — soliq kalendarida.');
}

// Webhook'dan kelgan yangilanish
export async function sbKeldi(env, db, sayt, u) {
  const q = u && u.callback_query;
  if (q) {
    const mm = /^sb:til:(uz|ru)$/.exec(String(q.data || '')), chat = q.message && q.message.chat;
    await sbApi(env, 'answerCallbackQuery', { callback_query_id: q.id });
    if (!mm || !chat || chat.type !== 'private') return;
    await tilJadval(db);
    await db.prepare('INSERT INTO saytbot_til (chat_id, til) VALUES (?, ?) ON CONFLICT(chat_id) DO UPDATE SET til = excluded.til').bind(String(chat.id), mm[1]).run();
    const ru2 = mm[1] === 'ru';
    await sbApi(env, 'editMessageText', { chat_id: chat.id, message_id: q.message.message_id, text: ru2 ? SB_SALOM.ru : SB_SALOM.uz, disable_web_page_preview: true, reply_markup: sbMenyu(sayt, ru2) });
    return;
  }
  const m = u && u.message; if (!m || !m.chat || m.chat.type !== 'private' || !m.from || m.from.is_bot) return;
  const tanlangan = await tilOl(db, m.chat.id), t = String(m.text || '').trim();
  const yoz = (text, kb) => sbApi(env, 'sendMessage', { chat_id: m.chat.id, text, disable_web_page_preview: true, ...(kb ? { reply_markup: kb } : {}) });
  if (tanlangan === null || /^\/til\b/.test(t)) return yoz(SB_TIL_SAVOL, SB_TIL_KB);   // birinchi marta (yoki /til): avval til, keyin xizmatlar
  const ru = tanlangan;
  if (/^\/start\b/.test(t) || /^\/menu\b/.test(t)) return yoz(ru ? SB_SALOM.ru : SB_SALOM.uz, sbMenyu(sayt, ru));
  if (/^\/muddatlar\b/.test(t)) return yoz(await sbMuddat(db, ru), { inline_keyboard: [[{ text: ru ? '📅 Налоговый календарь' : '📅 Soliq kalendari', web_app: { url: sahifa(sayt, ru, 'kalendar.html') } }]] });
  const o = sbOylik(t, ru);
  if (o) return yoz(o, { inline_keyboard: [[{ text: ru ? '💰 Открыть калькулятор' : '💰 Kalkulyatorni oçiş', web_app: { url: sahifa(sayt, ru, 'oylik-kalkulyator.html') } }]] });
  if (t.length >= 4 && !t.startsWith('/') && /\p{L}{3}/u.test(t)) {   // erkin savol — sayt bilim bazasi + Gemini (botsavol.js)
    const j = await sbSavol(env, db, sayt, m.chat.id, t, ru, yoz, (y) => sahifa(sayt, ru, y)).catch((e) => { console.log('savol', e && e.message); return false; });
    if (j !== false) return j;
  }
  return yoz(ru ? 'Выберите нужное ниже. Вопрос специалисту — в @TheHisobchiAloqaBot.' : 'Keraklisini pastdan tanlang. Mutaxassisga savol — @TheHisobchiAloqaBot’da.', sbMenyu(sayt, ru));
}

// Webhook, menyu tugmasi va buyruqlarni o'rnatadi (bir marta; holat sozlama jadvalida)
export async function sbSozla(env, db, ozi, sayt) {
  await db.prepare('CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)').run();
  ozi = String(env.WEBHOOK_ORIGIN || ozi).replace(/\/+$/, '');
  const kerak = `${ozi}/saytbot/webhook|v4`, v = await db.prepare("SELECT v FROM sozlama WHERE k = 'saytbot_sozlama'").first();
  if (v && v.v === kerak) return { tayyor: true };
  const w = await sbApi(env, 'setWebhook', { url: `${ozi}/saytbot/webhook`, secret_token: await sbSir(env), allowed_updates: ['message', 'callback_query'], drop_pending_updates: false });
  await sbApi(env, 'setChatMenuButton', { menu_button: { type: 'web_app', text: 'THE HISOBCHI', web_app: { url: sayt + '/' } } });
  // izohlar botizoh.js da (tilga qarab)
  await sbApi(env, 'setMyCommands', { commands: [{ command: 'start', description: 'Menyu' }, { command: 'muddatlar', description: 'Soliq muddatlari' }, { command: 'til', description: 'Tilni almaştiriş' }] });
  await sbApi(env, 'setMyCommands', { commands: [{ command: 'start', description: 'Меню' }, { command: 'muddatlar', description: 'Налоговые сроки' }, { command: 'til', description: 'Сменить язык' }], language_code: 'ru' });
  if (w.ok) await db.prepare("INSERT INTO sozlama (k, v) VALUES ('saytbot_sozlama', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(kerak).run();
  return { webhook: !!w.ok };
}

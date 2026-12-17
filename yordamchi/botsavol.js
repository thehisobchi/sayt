// @TheHisobchiBot: erkin savolga javob (2026-12-12, Bratan tasdiqlagan). Javob FAQAT saytning ommaviy bilim bazasidan
// (kontent/bilim.json: sayt savol-javoblari, asosiy raqamlar, kalendar qoidalari) Google Gemini orqali tuziladi.
// Bazada yo'q savolga AI o'zidan javob to'qimaydi — mutaxassisga yo'naltiradi. Savoldan telefon, STIR, karta, pochta kabi
// raqam va manzillar AI'ga yuborilishidan oldin olib tashlanadi. Har foydalanuvchiga kuniga 15 ta savol.
import { yangi } from './aikontent.js';

export const SAVOL_KUN = 15;
const MODELLAR = ['gemini-flash-lite-latest', 'gemini-flash-latest'];
let kesh = null, keshVaqt = 0;

export async function bilimOl(sayt, olish = fetch) {
  if (kesh && Date.now() - keshVaqt < 3600e3) return kesh;
  const r = await olish(`${sayt}/kontent/bilim.json`, { cf: { cacheTtl: 3600 } });
  if (!r.ok) return kesh;
  const d = await r.json().catch(() => null);
  if (d && Array.isArray(d.bilim)) { kesh = d.bilim; keshVaqt = Date.now(); }
  return kesh;
}

// shaxsiy ma'lumotga o'xshash narsalarni olib tashlash (AI'ga faqat savolning mazmuni boradi)
export function tozala(s) {
  return String(s || '').slice(0, 500)
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[pochta]')
    .replace(/https?:\/\/\S+/g, '[havola]')
    .replace(/\+?\d[\d\s-]{6,}\d/g, '[raqam]');
}

async function limit(db, chat) {
  await db.prepare('CREATE TABLE IF NOT EXISTS saytbot_savol (chat_id TEXT NOT NULL, kun TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (chat_id, kun))').run();
  const kun = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
  const r = await db.prepare('SELECT n FROM saytbot_savol WHERE chat_id = ? AND kun = ?').bind(String(chat), kun).first();
  if (r && r.n >= SAVOL_KUN) return false;
  await db.prepare('INSERT INTO saytbot_savol (chat_id, kun, n) VALUES (?, ?, 1) ON CONFLICT(chat_id, kun) DO UPDATE SET n = n + 1').bind(String(chat), kun).run();
  return true;
}

export async function aiJavob(kalit, bilim, savol, ru, olish = fetch) {
  const sahifalar = [...new Set(bilim.map((b) => b.y))];
  const baza = bilim.map((b, i) => `[${i}] (${b.y}) ${ru ? b.s_ru : b.s} — ${ru ? b.j_ru : b.j}`).join('\n');
  const sys = `You are the assistant of THE HISOBCHI (thehisobchi.uz), a free accounting tools website in Uzbekistan. Answer in ${ru ? 'Russian' : 'Uzbek (Latin script)'}.
Use ONLY the knowledge base below. If the answer is not clearly in it, set "bilmayman": true — never guess, never use outside knowledge, never give legal or tax advice beyond the knowledge base.
Keep the answer short: 1–4 sentences, plain text, no markdown, no emojis. Choose "sahifa" — the most relevant page from this list, or "" if none: ${sahifalar.join(', ')}.
Reply with JSON only: {"javob": "...", "sahifa": "...", "bilmayman": false}
Knowledge base:
${baza}`;
  let oxir = '';
  for (const model of MODELLAR) {
    try {
      const sorov = (tez) => olish(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': kalit },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts: [{ text: savol }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 500, responseMimeType: 'application/json', ...(tez ? { thinkingConfig: { thinkingBudget: 0 } } : {}) } }) });
      let r = await sorov(true);   // tez rejim: "o'ylash" o'chiq — javob bir necha soniyada
      if (r.status === 400) r = await sorov(false);   // model bu sozlamani qo'llamasa — oddiy so'rov
      const j = await r.json().catch(() => null);
      if (!r.ok) { oxir = model + ' ' + r.status; continue; }
      const t = ((((j || {}).candidates || [])[0] || {}).content || {}).parts ? j.candidates[0].content.parts.map((x) => x.text || '').join('') : '';
      const m = /\{[\s\S]*\}/.exec(t); if (!m) { oxir = model + ' json yoq'; continue; }
      const o = JSON.parse(m[0]);
      if (o.bilmayman) return { bilmayman: true };
      const javob = String(o.javob || '').replace(/[*#<>`_]/g, '').trim();
      if (javob.length < 5 || javob.length > 900) { oxir = model + ' uzunlik'; continue; }
      return { javob, sahifa: sahifalar.includes(o.sahifa) ? o.sahifa : '' };
    } catch (e) { oxir = model + ' ' + String(e && e.message || e).slice(0, 80); }
  }
  return { xato: oxir || 'xato' };
}

const NOM = { 'oylik-kalkulyator.html': ['Oylik kalkulyatori', 'Калькулятор зарплаты'], 'penya-kalkulyator.html': ['Penya kalkulyatori', 'Калькулятор пени'], 'kasallik-kalkulyator.html': ['Kasallik varaqasi', 'Больничный'],
  'tatil-kalkulyator.html': ['Ta’til puli', 'Отпускные'], 'aliment-kalkulyator.html': ['Aliment', 'Алименты'], 'qqs-kalkulyator.html': ['QQS kalkulyatori', 'Калькулятор НДС'],
  'soliq-rejimi-kalkulyator.html': ['Soliq rejimi', 'Налоговый режим'], 'ish-vaqti-kalendari.html': ['Ish vaqti kalendari', 'Производственный календарь'], 'nsfo-2027.html': ['MHMS 2027', 'НСФО 2027'],
  'xizmatlar.html': ['Xizmatlar', 'Услуги'], 'asosiy-raqamlar.html': ['Asosiy raqamlar', 'Основные показатели'], 'kalendar.html': ['Soliq kalendari', 'Налоговый календарь'] };

// Javob matni va tugmalari. yozuvchi(text, kb), sahifaUrl(y) — saytbot.js dan.
export async function sbSavol(env, db, sayt, chat, matn, ru, yoz, sahifaUrl, olish = fetch) {
  const mut = { text: ru ? '👩‍💼 Спросить специалиста' : yangi('👩‍💼 Mutaxassisdan so‘rash'), url: 'https://t.me/TheHisobchiAloqaBot' };
  if (!env.GEMINI_KEY) return false;
  if (!(await limit(db, chat))) return yoz(ru ? `Сегодня вы уже задали ${SAVOL_KUN} вопросов — это дневная норма. Завтра можно снова, а сейчас напишите специалисту — это бесплатно.` : yangi(`Bugun ${SAVOL_KUN} ta savol berdingiz — bu kunlik me'yor. Ertaga yana so'rashingiz mumkin, hozir esa savolingizni mutaxassisga yozing — bu bepul.`), { inline_keyboard: [[mut]] });
  const bilim = await bilimOl(sayt, olish);
  if (!bilim || !bilim.length) return false;
  const yozmoqda = () => olish(`https://api.telegram.org/bot${env.SAYT_BOT_TOKEN}/sendChatAction`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: chat, action: 'typing' }) }).catch(() => {});
  await yozmoqda(); const tik = setInterval(yozmoqda, 4500);   // javob tayyorlanguncha "yozmoqda..." ko'rinib tursin
  let j; try { j = await aiJavob(env.GEMINI_KEY, bilim, tozala(matn), ru, olish); } finally { clearInterval(tik); }
  if (j.xato) { console.log('savol ai', j.xato); return false; }
  if (j.bilmayman) return yoz(ru ? 'На этот вопрос у меня нет точного ответа. Специалист THE HISOBCHI ответит бесплатно.' : yangi('Bu savolga aniq javobim yo‘q. THE HISOBCHI mutaxassisi bepul javob beradi.'), { inline_keyboard: [[mut]] });
  const kb = [];
  if (j.sahifa) kb.push([{ text: '📄 ' + (ru ? NOM[j.sahifa][1] : yangi(NOM[j.sahifa][0])), web_app: { url: sahifaUrl(j.sahifa) } }]);
  kb.push([mut]);
  const izoh = ru ? '\n\nОтвет составлен ИИ по материалам сайта; для точного расчёта уточните у специалиста.' : yangi('\n\nJavob sayt ma’lumotlari asosida sun’iy intellekt tomonidan tuzildi; aniq hisob uchun mutaxassisdan so‘rang.');
  return yoz((ru ? j.javob : yangi(j.javob)) + izoh, { inline_keyboard: kb });
}

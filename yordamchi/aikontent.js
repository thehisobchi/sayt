// THE HISOBCHI — haftalik kanal posti qoralamasi, bepul Cloudflare Workers AI bilan (2026-12-12, Bratan tasdiqlagan).
// Har dushanba (Toshkent vaqti, soat 9 dan keyin) bir marta: shu haftaning soliq muddatlari (kalendar.js dan — aniq
// ma'lumot, AI to'qimaydi) + "hafta vositasi". AI faqat kirish gapi va vosita haqidagi 1–2 gapni yozadi; muddatlar ro'yxati
// shablon bilan quriladi. AI ishlamasa — shablon matn. Post egaga Boshqaruv botida ko'rsatiladi, ✅ bosilsa 12:00/12:05 da
// chiqadi. AI'ga hech qachon mijoz ma'lumoti yuborilmaydi — faqat ommaviy sayt ma'lumotlari.
import { oyRoyxat, bugunTosh } from './kalendar.js';

export const AI_MODELLAR = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast'];
// Google Gemini (bepul kalit GEMINI_KEY, thehisobchi@gmail.com) — o'zbek tilini yaxshi biladi, birinchi navbatda shu ishlatiladi
export const GEMINI_MODELLAR = ['gemini-flash-lite-latest', 'gemini-flash-latest'];
async function gemini(kalit, model, sys, user, olish = fetch) {
  const sorov = (tez) => olish(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': kalit },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { temperature: 0.4, maxOutputTokens: 600, responseMimeType: 'application/json', ...(tez ? { thinkingConfig: { thinkingBudget: 0 } } : {}) } }) });
  let r = await sorov(true); if (r.status === 400) r = await sorov(false);
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error('gemini ' + r.status + ' ' + String(j && j.error && j.error.message || '').slice(0, 150));
  return ((((j || {}).candidates || [])[0] || {}).content || {}).parts ? j.candidates[0].content.parts.map((x) => x.text || '').join('') : '';
}
const S = 'https://thehisobchi.uz';
// hafta vositalari (navbat bilan, ISO hafta raqami bo'yicha)
export const VOSITALAR = [
  { y: 'qqs-kalkulyator.html', uz: 'QQS kalkulyatori', ru: 'Калькулятор НДС', tuz: 'summadan QQSni ajratadi yoki summaga QQS qo‘shadi, 12% va 6% stavkada, hujjat uchun tayyor matn bilan', tru: 'выделяет НДС из суммы или начисляет его по ставке 12% и 6%, с готовой формулировкой для документа' },
  { y: 'soliq-rejimi-kalkulyator.html', uz: 'Soliq rejimi kalkulyatori', ru: 'Калькулятор налогового режима', tuz: 'aylanma soliq, QQS 12% va soddalashtirilgan QQS 6% ni tushum va xarajatlar bo‘yicha yonma-yon solishtiradi', tru: 'сравнивает налог с оборота, НДС 12% и упрощённый НДС 6% по выручке и расходам' },
  { y: 'oylik-kalkulyator.html', uz: 'Oylik kalkulyatori', ru: 'Калькулятор зарплаты', tuz: 'oylikdan JShDS va qo‘lga tegadigan summani hisoblaydi', tru: 'считает НДФЛ и сумму на руки' },
  { y: 'kasallik-kalkulyator.html', uz: 'Kasallik varaqasi kalkulyatori', ru: 'Калькулятор больничного', tuz: 'yangi tartib bo‘yicha kasallik nafaqasini, ish beruvchi va Fond to‘laydigan qismni hisoblaydi', tru: 'считает пособие по больничному по новым правилам, долю работодателя и Фонда' },
  { y: 'tatil-kalkulyator.html', uz: 'Ta’til puli kalkulyatori', ru: 'Калькулятор отпускных', tuz: 'ta’til puli va ishdan bo‘shaganda kompensatsiyani hisoblaydi', tru: 'считает отпускные и компенсацию при увольнении' },
  { y: 'penya-kalkulyator.html', uz: 'Penya kalkulyatori', ru: 'Калькулятор пени', tuz: 'kechikkan soliq uchun penyani Markaziy bank stavkasi bo‘yicha hisoblaydi', tru: 'считает пеню за просроченный налог по ставке Центрального банка' },
  { y: 'aliment-kalkulyator.html', uz: 'Aliment kalkulyatori', ru: 'Калькулятор алиментов', tuz: 'Oila kodeksi bo‘yicha aliment miqdorini hisoblaydi', tru: 'считает алименты по Семейному кодексу' },
  { y: 'ish-vaqti-kalendari.html', uz: 'Ish vaqti kalendari', ru: 'Производственный календарь', tuz: 'har oy ish kunlari va soat normasini ko‘rsatadi', tru: 'показывает рабочие дни и норму часов по месяцам' },
  { y: 'asosiy-raqamlar.html', uz: 'Asosiy raqamlar', ru: 'Основные показатели', tuz: 'BHM, eng kam ish haqi, soliq stavkalari va chegaralarni bir sahifada jamlaydi', tru: 'собирает БРВ, МРОТ, ставки налогов и пороги на одной странице' },
  { y: 'hujjat-namunalari.html', uz: 'Hujjat namunalari', ru: 'Образцы документов', tuz: 'buyruq, ishonchnoma va dalolatnoma namunalarini Word formatida beradi', tru: 'даёт образцы приказов, доверенностей и актов в Word' },
];

const APS = /[‘’'ʻʼ`]/;
// o'zbekcha matnni yangi alifboga o'giradi; havola, @nom, qisqartmalar va brendlar o'zgarmaydi
export function yangi(s) {
  return String(s || '').split(/(https?:\/\/\S+|\S*thehisobchi\S*|@\w+|MChJ|YaTT|JShDS|INPS|QQS|BHM|THE HISOBCHI|THOffice)/i).map((q, i) => i % 2 ? q : q
    .replace(new RegExp('([OoGg])' + APS.source, 'g'), (m, h) => ({ O: 'Ö', o: 'ö', G: 'Ğ', g: 'ğ' })[h])
    .replace(/SH/g, 'Ş').replace(/Sh/g, 'Ş').replace(/sh/g, 'ş').replace(/CH/g, 'Ç').replace(/Ch/g, 'Ç').replace(/ch/g, 'ç')).join('');
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const OYU = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const OYR = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
function sanaQ(s, n) { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
export function isoHafta(s) { const d = new Date(s + 'T00:00:00Z'), k = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - k + 3); const y = d.getUTCFullYear(), b = new Date(Date.UTC(y, 0, 4)); return y + '-W' + String(1 + Math.round(((d - b) / 864e5 - 3 + ((b.getUTCDay() + 6) % 7)) / 7)).padStart(2, '0'); }

// Hafta muddatlari: dushanbadan yakshanbagacha, ikkala rejim (xodim va mol-mulk bilan), takrorsiz
export async function haftaMuddatlari(db, dush) {
  const yak = sanaQ(dush, 6), oylar = new Set([dush.slice(0, 7), yak.slice(0, 7)]), r = [], bor = new Set();
  for (const oy of oylar) {
    const [y, m] = oy.split('-').map(Number);
    for (const rejim of ['aylanma', 'qqs']) for (const x of await oyRoyxat(db, y, m, { rejim, xodim: 1, mulk: 1 })) {
      if (x.sana < dush || x.sana > yak) continue;
      const k = x.sana + '|' + x.uz; if (bor.has(k)) continue; bor.add(k);
      r.push({ ...x, kim: /^Aylanma/.test(x.uz) || (rejim === 'aylanma' && x.tur === 'mulk') ? 'aylanma' : (/^(QQS|Foyda)/.test(x.uz) || (rejim === 'qqs' && x.tur === 'mulk') ? 'qqs' : 'hamma') });
    }
  }
  return r.sort((a, b) => (a.sana < b.sana ? -1 : a.sana > b.sana ? 1 : 0));
}

// AI: qisqa kirish va vosita gapi. Faqat berilgan faktlar; JSON qaytaradi. Xato bo'lsa — null (shablon ishlatiladi).
export async function aiGaplar(ai, til, faktlar, vosita, dbg, gemKalit, olish = fetch) {
  const rad = (x) => { if (dbg) dbg.push(til + ': ' + x); return null; };
  if (!ai && !gemKalit) return rad('AI ulanmagan');
  const ru = til === 'ru', tilNom = ru ? 'Russian' : 'Uzbek (Latin script, standard literary Uzbek)';
  const namuna = ru
    ? '{"kirish": "Начинается новая неделя — ниже собраны налоговые сроки, о которых важно не забыть.", "vosita": "Калькулятор зарплаты за секунду показывает НДФЛ и сумму на руки. Удобно бухгалтерам и руководителям, которые проверяют расчёт перед выплатой."}'
    : '{"kirish": "Yangi hafta boshlandi — quyida unutmaslik kerak bo‘lgan soliq muddatlari jamlangan.", "vosita": "Oylik kalkulyatori bir zumda JShDS va qo‘lga tegadigan summani ko‘rsatadi. Oylik to‘lashdan oldin hisobni tekshiradigan buxgalter va rahbarlar uchun qulay."}';
  const sys = `You write short Telegram channel posts for THE HISOBCHI, a free accounting tools website in Uzbekistan. Write in ${tilNom}. Tone: calm, professional, helpful; no hype, no emojis, no exclamation marks. Use ONLY the facts given; never invent dates, rates, laws or numbers. Every sentence must be complete, grammatical and end with a period. Reply with JSON only, exactly like this example: ${namuna}`;
  const user = `This week's tax deadlines (listed separately, do not repeat them): ${faktlar || 'none this week'}.\nTool of the week: "${ru ? vosita.ru : vosita.uz}" — ${ru ? vosita.tru : vosita.tuz}.\nWrite "kirish": one complete sentence (12–25 words) opening the week${faktlar ? ' and pointing to the deadlines below' : ''}. Write "vosita": two complete sentences (25–45 words in total): what the tool does and whom it helps. The tool is free and needs no registration.`;
  const navbat = [...(gemKalit ? GEMINI_MODELLAR.map((m) => ['g', m]) : []), ...(ai ? AI_MODELLAR.map((m) => ['c', m]) : [])];
  for (const [tur, model] of navbat) {
    try {
      let raw;
      const t0 = Date.now();
      if (tur === 'g') raw = await gemini(gemKalit, model, sys, user, olish);
      else { const j = await ai.run(model, { messages: [{ role: 'system', content: sys }, { role: 'user', content: user }], max_tokens: 350, temperature: 0.3 }); raw = j && (j.response != null ? j.response : j.result); }
      if (dbg) dbg.push(til + ': ' + model + ' ' + (Date.now() - t0) + ' ms');
      let o, t;
      if (raw && typeof raw === 'object') { o = raw; t = JSON.stringify(raw); }
      else { t = String(raw || ''); const m = /\{[\s\S]*\}/.exec(t); if (!m) { rad(model + ' JSON yoq: ' + t.slice(0, 200)); continue; } try { o = JSON.parse(m[0]); } catch (e) { rad(model + ' JSON buzuq'); continue; } }
      const k = String(o.kirish || '').trim(), v = String(o.vosita || '').trim();
      const soz = (x) => x.split(/\s+/).filter(Boolean).length, gap = (x) => (x.match(/[.!?](\s|$)/g) || []).length;
      if (soz(k) < 8 || soz(k) > 30 || !/\.$/.test(k)) { rad(model + ' kirish: ' + k.slice(0, 160)); continue; }
      if (soz(v) < 18 || soz(v) > 55 || gap(v) < 2 || !/\.$/.test(v)) { rad(model + ' vosita: ' + v.slice(0, 200)); continue; }
      if (/\d{1,2}[.\-/]\d{1,2}|https?:|!/.test(k + ' ' + v)) { rad(model + ' sana/havola'); continue; }
      if (/\d+\s*%/.test(k + ' ' + v) && !/\b(12|6)\s*%/.test(k + ' ' + v)) { rad(model + ' foiz'); continue; }
      if (/<|>|\*|#/.test(k + v)) { rad(model + ' belgi'); continue; }
      if (ru ? /[a-z]{4,}/i.test((k + v).replace(/THE HISOBCHI|THOffice|Word|Excel|PDF|Telegram/g, '')) : /[а-яё]/i.test(k + v)) { rad(model + ' boshqa til'); continue; }
      return { kirish: k, vosita: v, model };
    } catch (e) { rad(model + ' xato: ' + String(e && e.message || e).slice(0, 200)); }
  }
  return null;
}

const KIM = { hamma: ['hamma', 'всех'], aylanma: ['aylanma soliq to‘lovchilari', 'плательщиков налога с оборота'], qqs: ['QQS to‘lovchilari', 'плательщиков НДС'] };
function qisqa(uz) { return uz.split(' — ')[0].replace(/ hisoboti va to‘lovi/, '').replace(/ va badallari/, ''); }
function qisqaRu(ru) { return ru.split(' — ')[0].replace(/: отчёт и уплата/, '').replace(/ и взносы/, ''); }

// Bitta tildagi post matni (HTML)
export function postMatn(til, muddatlar, vosita, gap) {
  const ru = til === 'ru';
  const sar = ru ? 'Неделя бухгалтера: сроки и полезный инструмент' : 'Buxgalter haftasi: muddatlar va foydali vosita';
  const kir = gap ? gap.kirish : (muddatlar.length ? (ru ? 'Новая неделя — проверьте налоговые сроки ниже.' : 'Yangi hafta — quyidagi soliq muddatlarini tekshirib oling.') : (ru ? 'На этой неделе налоговых сроков нет — хорошее время навести порядок в учёте.' : 'Bu hafta soliq muddatlari yo‘q — hisobni tartibga keltirish uchun qulay vaqt.'));
  let m = `<b>${esc(sar)}</b>\n\n${esc(kir)}`;
  if (muddatlar.length) {
    m += ru ? '\n\n<b>Сроки недели</b>' : '\n\n<b>Hafta muddatlari</b>';
    for (const x of muddatlar) {
      const [, mo, d] = x.sana.split('-').map(Number), kim = KIM[x.kim] || KIM.hamma;
      m += ru ? `\n• ${d} ${OYR[mo - 1]} — ${esc(qisqaRu(x.ru))}${x.kim !== 'hamma' ? ' (для ' + kim[1] + ')' : ''}`
              : `\n• ${d}-${OYU[mo - 1]} — ${esc(qisqa(x.uz))}${x.kim !== 'hamma' ? ' (' + kim[0] + ' uchun)' : ''}`;
    }
  }
  const vt = gap ? gap.vosita : (ru ? `${vosita.ru} ${vosita.tru}. Бесплатно и без регистрации.` : `${vosita.uz} ${vosita.tuz}. Bepul va ro‘yxatdan o‘tmasdan.`);
  m += (ru ? '\n\n<b>Инструмент недели: ' : '\n\n<b>Hafta vositasi: ') + esc(ru ? vosita.ru : vosita.uz) + '</b>\n' + esc(vt);
  return ru ? m : yangi(m);
}

// Dushanba kuni bir marta: qoralama yaratib, egaga ko'rsatadi. qosh — kontent.js ktQosh.
export async function aiHaftalik(env, db, bot, ega, qosh, hozir = Math.floor(Date.now() / 1000)) {
  const b = bugunTosh(hozir), soat = new Date((hozir + 5 * 3600) * 1000).getUTCHours();
  const hk = (new Date(b + 'T00:00:00Z').getUTCDay() + 6) % 7;   // 0 = dushanba
  if (hk !== 0 || soat < 9 || soat >= 11) return { otkazildi: 'vaqt emas' };
  await db.prepare('CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)').run();
  const hafta = isoHafta(b), v = await db.prepare("SELECT v FROM sozlama WHERE k = 'ai_hafta'").first();
  if (v && v.v === hafta) return { tayyor: true };
  await db.prepare("INSERT INTO sozlama (k, v) VALUES ('ai_hafta', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(hafta).run();
  return aiQoralama(env, db, bot, ega, qosh, b, hafta);
}

export async function aiQoralama(env, db, bot, ega, qosh, dush, hafta) {
  const mud = await haftaMuddatlari(db, dush), n = Number(hafta.split('-W')[1]) || 0, vos = VOSITALAR[n % VOSITALAR.length];
  const faktUz = mud.map((x) => x.sana + ': ' + qisqa(x.uz)).join('; '), faktRu = mud.map((x) => x.sana + ': ' + qisqaRu(x.ru)).join('; ');
  const dbg = [], gUz = await aiGaplar(env.AI, 'uz', faktUz, vos, dbg, env.GEMINI_KEY), gRu = await aiGaplar(env.AI, 'ru', faktRu, vos, dbg, env.GEMINI_KEY);
  const tug = (ru) => [[{ matn: ru ? 'Открыть инструмент' : yangi('Vositani ochish'), havola: S + (ru ? '/ru/' : '/') + vos.y }],
    [{ matn: ru ? 'Налоговый календарь' : yangi('Soliq kalendari'), havola: S + (ru ? '/ru/' : '/') + 'kalendar.html' }]];
  const postlar = [
    { id: 'ai-' + hafta.toLowerCase() + '-ru', kun: dush, soat: '12:00', til: 'ru', matn: postMatn('ru', mud, vos, gRu), tugmalar: tug(true) },
    { id: 'ai-' + hafta.toLowerCase() + '-uz', kun: dush, soat: '12:05', til: 'uz', matn: postMatn('uz', mud, vos, gUz), tugmalar: tug(false) }];
  const nat = [];
  for (const p of postlar) nat.push(qosh ? await qosh(db, bot, ega, p) : p);
  return { hafta, muddatlar: mud.length, ai: { uz: gUz ? gUz.model : false, ru: gRu ? gRu.model : false }, gemini: !!env.GEMINI_KEY, dbg, nat };
}

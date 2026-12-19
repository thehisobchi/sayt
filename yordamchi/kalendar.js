// THE HISOBCHI — soliq kalendari va @TheHisobchiAloqaBot eslatmalari (Bratan bilan kelishilgan, 2026-12-11).
// Muddatlar Soliq kodeksidagi oylik/choraklik/yillik qoidalardan hisoblanadi; dam olish yoki bayram kuniga to'g'ri
// kelsa keyingi ish kuniga suriladi. Bayram jadvali sozlama 'kal_bayram' da (boshqaruvdan o'zgartiriladi), farmon
// chiqmaguncha hayit sanalari «taxminiy».
// 2026-12-18 (Bratan qarori): korxona emas — soliq turlari yoqiladi/öchiriladi (bir vaqtda bir neçtasi), bepul va cheklovsiz.
// Turlar: ayl (aylanma soliq), qqs, foyda, ish (JShDS, ijtimoiy soliq, INPS), mulk (mol-mulk va yer), moliya (yillik moliyaviy hisobot).
// Eski profil (rejim/xodim/mulk) avtomatik turlarga ögiriladi.
// Eslatma: muddatdan 3 kun va 1 kun oldin, kunlik cron (Toshkent 09:07) ichida. Har eslatma tagida ariza tugmasi.

const KUN = 86400;
const pad = (n) => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const OYLAR_UZ = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const OYLAR_RU = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const OYLAR_RU_R = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

// Standart bayramlar (Mehnat kodeksi 207-m.) va ma'lum qo'shimcha dam olish kunlari. t: 1 — taxminiy (farmon kutilmoqda).
export const BAYRAM_STANDART = [
  // 2026 (PF-257, 24.12.2025 va Qurbon hayit qarori 20.05.2026)
  { s: '2026-01-01' }, { s: '2026-03-08' }, { s: '2026-03-09' }, { s: '2026-03-20' }, { s: '2026-03-21' }, { s: '2026-03-23' },
  { s: '2026-05-09' }, { s: '2026-05-27' }, { s: '2026-05-28' }, { s: '2026-05-29' }, { s: '2026-08-31' }, { s: '2026-09-01' },
  { s: '2026-10-01' }, { s: '2026-12-08' }, { s: '2026-12-31' },
  // 2027 — dastlabki (qo'shimcha kunlar farmoni dekabr oxirida chiqadi)
  { s: '2027-01-01' }, { s: '2027-03-08' }, { s: '2027-03-10', t: 1 }, { s: '2027-03-22' }, { s: '2027-05-10' }, { s: '2027-05-17', t: 1 },
  { s: '2027-09-01' }, { s: '2027-10-01' }, { s: '2027-12-08' },
];

let tayyor = false;
export async function kalJadval(db) {
  if (tayyor) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS kal_obuna (
      chat_id TEXT PRIMARY KEY, rejim TEXT, xodim INTEGER, mulk INTEGER, faol INTEGER NOT NULL DEFAULT 0,
      yaratildi INTEGER NOT NULL, ozgardi INTEGER, tur TEXT)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS kal_yuborildi (chat_id TEXT NOT NULL, kalit TEXT NOT NULL, vaqt INTEGER NOT NULL, PRIMARY KEY (chat_id, kalit))`),
    db.prepare('CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)'),
  ]);
  try { await db.prepare('ALTER TABLE kal_obuna ADD COLUMN tur TEXT').run(); } catch (e) { /* bor */ }
  tayyor = true;
}

export async function bayramlar(db) {
  try {
    const v = await db.prepare("SELECT v FROM sozlama WHERE k = 'kal_bayram'").first();
    if (v && v.v) { const a = JSON.parse(v.v); if (Array.isArray(a)) return a.filter((b) => b && /^\d{4}-\d{2}-\d{2}$/.test(b.s)); }
  } catch (e) { /* standart */ }
  return BAYRAM_STANDART;
}

// Toshkent sanasi (UTC+5) — 'YYYY-MM-DD'
export function bugunTosh(hozir = Math.floor(Date.now() / 1000)) {
  const d = new Date((hozir + 5 * 3600) * 1000); return iso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}
function sanaUTC(s) { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); }
function sanaQosh(s, n) { const d = new Date(sanaUTC(s) + n * KUN * 1000); return iso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()); }
function oyKunlari(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }

// Dam olish (shanba, yakshanba) yoki bayram bo'lsa — keyingi ish kuni
export function ishKuni(s, bset) {
  let x = s;
  for (let i = 0; i < 15; i++) {
    const wd = new Date(sanaUTC(x)).getUTCDay();
    if (wd !== 0 && wd !== 6 && !bset.has(x)) return x;
    x = sanaQosh(x, 1);
  }
  return x;
}

const oyUz = (m) => OYLAR_UZ[m - 1], oyRu = (m) => OYLAR_RU[m - 1];
const otgan = (y, m) => (m === 1 ? [y - 1, 12] : [y, m - 1]);

export const TURLAR = ['ayl', 'qqs', 'foyda', 'bonak', 'ish', 'mulk', 'moliya'];
export const TUR_NOM = { ayl: ['Aylanma soliq', 'Налог с оборота'], qqs: ['QQS', 'НДС'], foyda: ['Foyda solig‘i', 'Налог на прибыль'], bonak: ['Foyda solig‘i bo‘naklari (daromad 20 mlrd+)', 'Авансы по налогу на прибыль (доход 20 млрд+)'], ish: ['Ish haqi soliqlari (JShDS, ijtimoiy soliq, INPS)', 'Налоги с зарплаты (НДФЛ, соцналог, ИНПС)'], mulk: ['Mol-mulk va yer solig‘i', 'Налог на имущество и земельный налог'], moliya: ['Yillik moliyaviy hisobot', 'Годовая финансовая отчётность'] };
// profil → turlar to'plami (yangi: p.tur = 'ayl,qqs,...'; eski: rejim/xodim/mulk)
export function turlar(p) {
  if (p && typeof p.tur === 'string') return new Set(p.tur.split(',').filter((t) => TURLAR.includes(t)));
  const t = new Set(); if (!p) return t;
  if (p.rejim === 'qqs') { t.add('qqs'); t.add('foyda'); } else if (p.rejim === 'aylanma') t.add('ayl');
  if (Number(p.xodim)) t.add('ish'); if (Number(p.mulk)) t.add('mulk'); if (p.rejim) t.add('moliya');
  return t;
}
// Bir oy (y, m) ichidagi muddatlar. p: { tur } yoki eski { rejim, xodim, mulk }
export function oyMuddatlari(y, m, p) {
  const r = [], T = turlar(p);
  const [oy, om] = otgan(y, m);
  const qqs = T.has('qqs'), ayl = T.has('ayl'), foyda = T.has('foyda'), bonak = T.has('bonak'), umumiy = qqs || foyda || bonak, ikkala = umumiy && ayl;
  const add = (kun, kalit, uz, ru, tur) => r.push({ asl: iso(y, m, Math.min(kun, oyKunlari(y, m))), kalit: `${kalit}:${y}-${pad(m)}`, uz, ru, tur });
  const davrUz = `${oy}-yil ${oyUz(om)}`, davrRu = `${oyRu(om)} ${oy} г.`;

  if (T.has('ish')) {
    add(15, 'jshds', `JShDS va ijtimoiy soliq hisoboti va to‘lovi, INPS reyestri va badallari — ${davrUz} uchun` + (m === 2 ? ` (${y - 1}-yil uchun yillik hisobot ham)` : ''),
      `НДФЛ и социальный налог: отчёт и уплата, реестр и взносы ИНПС — за ${davrRu}` + (m === 2 ? ` (а также годовой отчёт за ${y - 1} г.)` : ''), 'xodim');
  }
  if (ayl) {
    add(15, 'aylanma', `Aylanmadan olinadigan soliq hisoboti va to‘lovi — ${davrUz} uchun` + (m === 2 ? ` (${y - 1}-yil uchun yillik hisobot ham)` : ''),
      `Налог с оборота: отчёт и уплата — за ${davrRu}` + (m === 2 ? ` (а также годовой отчёт за ${y - 1} г.)` : ''), 'soliq');
  }
  if (qqs) add(20, 'qqs', `QQS hisoboti va to‘lovi — ${davrUz} uchun`, `НДС: отчёт и уплата — за ${davrRu}`, 'soliq');
  if (foyda) {
    if (m === 4 || m === 7 || m === 10) {
      const ch = m === 4 ? 'I' : m === 7 ? 'II' : 'III';
      add(20, 'foyda', `Foyda solig‘i hisob-kitobi va to‘lovi — ${y}-yil ${ch} chorak uchun`, `Налог на прибыль: расчёт и уплата — за ${ch} квартал ${y} г.`, 'soliq');
    }
    if (m === 3) add(1, 'foyda-yil', `Foyda solig‘i yillik hisoboti va to‘lovi — ${y - 1}-yil uchun`, `Налог на прибыль: годовой отчёт и уплата — за ${y - 1} г.`, 'soliq');
  }
  // SK 340-modda: jami daromadi 20 mlrd so'mdan oshgan foyda solig'i to'lovchilar har oyning 23-sanasigacha bo'nak to'laydi;
  // bo'nak summasi haqida ma'lumotnoma — chorak birinchi oyining 15-sanasigacha (ixtiyoriy huquq). Manba: lex.uz/acts/4674902
  if (bonak) {
    add(23, 'bonak', `Foyda solig‘i bo‘yicha bo‘nak to‘lovi — ${y}-yil ${oyUz(m)} uchun`, `Налог на прибыль: авансовый платёж — за ${oyRu(m)} ${y} г.`, 'soliq');
    if (m === 1 || m === 4 || m === 7 || m === 10) { const ch = m === 1 ? 'I' : m === 4 ? 'II' : m === 7 ? 'III' : 'IV';
      add(15, 'bonak-mal', `Bo‘nak to‘lovlari summasi to‘g‘risida ma’lumotnoma (ixtiyoriy) — ${y}-yil ${ch} chorak uchun`, `Справка о сумме авансовых платежей (по желанию) — за ${ch} квартал ${y} г.`, 'soliq'); }
  }
  if (T.has('mulk')) {
    const izU = (k) => (ikkala ? (k ? ' (QQS va foyda solig‘i to‘lovchilar uchun)' : ' (aylanma soliq to‘lovchilar uchun)') : ''), izR = (k) => (ikkala ? (k ? ' (для плательщиков НДС и налога на прибыль)' : ' (для плательщиков налога с оборота)') : '');
    if (umumiy) {
      add(10, 'mulk-oy', `Mol-mulk solig‘i bo‘nak to‘lovi va yer solig‘i (1/12 qismi) — ${y}-yil ${oyUz(m)} uchun${izU(true)}`, `Авансовый платёж налога на имущество и земельный налог (1/12) — за ${oyRu(m)} ${y} г.${izR(true)}`, 'mulk');
    }
    if (ayl && (m === 3 || m === 6 || m === 9 || m === 12)) {
      const ch = { 3: 'I', 6: 'II', 9: 'III', 12: 'IV' }[m];
      add(20, 'mulk-chorak', `Mol-mulk solig‘i bo‘nak to‘lovi va yer solig‘i (1/4 qismi) — ${y}-yil ${ch} chorak uchun${izU(false)}`, `Авансовый платёж налога на имущество и земельный налог (1/4) — за ${ch} квартал ${y} г.${izR(false)}`, 'mulk');
    }
    if (m === 1) add(20, 'mulk-malumot', `Mol-mulk solig‘i bo‘naklari ma’lumotnomasi va yer solig‘i hisoboti — ${y}-yil uchun`, `Справка об авансовых платежах по налогу на имущество и отчёт по земельному налогу — на ${y} г.`, 'mulk');
    if (m === 3) add(1, 'mulk-yil', `Mol-mulk solig‘i yillik hisoboti va to‘lovi — ${y - 1}-yil uchun`, `Налог на имущество: годовой отчёт и уплата — за ${y - 1} г.`, 'mulk');
  }
  if (T.has('moliya') && m === 3) add(1, 'moliya-yil', `Yillik moliyaviy hisobot (BHMS) — ${y - 1}-yil uchun`, `Годовая финансовая отчётность (НСБУ) — за ${y - 1} г.`, 'hisobot');
  return r;
}

// Oy muddatlari, ish kuniga surilgan holda, sana bo'yicha tartiblangan
export async function oyRoyxat(db, y, m, p) {
  const bl = await bayramlar(db), bset = new Set(bl.map((b) => b.s)), taxmin = new Set(bl.filter((b) => b.t).map((b) => b.s));
  return oyMuddatlari(y, m, p).map((x) => {
    const sana = ishKuni(x.asl, bset);
    let t = false; for (let s = x.asl; s <= sana; s = sanaQosh(s, 1)) if (taxmin.has(s)) t = true;
    return { ...x, sana, surildi: sana !== x.asl, taxminiy: t };
  }).sort((a, b) => (a.sana < b.sana ? -1 : a.sana > b.sana ? 1 : 0));
}

export function profilOqi(o) {
  if (o.tur != null) return { tur: String(o.tur).split(',').filter((t) => TURLAR.includes(t)).join(',') };
  const rejim = o.rejim === 'qqs' || o.rejim === 'aylanma' ? o.rejim : null;
  return { rejim, xodim: String(o.xodim) === '1' ? 1 : 0, mulk: String(o.mulk) === '1' ? 1 : 0 };
}

const sanaUz = (s) => { const [y, m, d] = s.split('-').map(Number); return `${d}-${oyUz(m)}`; };
const sanaRu = (s) => { const [y, m, d] = s.split('-').map(Number); return `${d} ${OYLAR_RU_R[m - 1]}`; };

// ---------------- HTTP: /kalendar?oy=YYYY-MM&rejim=..&xodim=..&mulk=..
export async function kalYol(req, url, db, javob) {
  if (url.pathname !== '/kalendar' || req.method !== 'GET') return null;
  await kalJadval(db);
  const p = profilOqi(Object.fromEntries(url.searchParams));
  if (!turlar(p).size) return javob({ xato: 'tur' }, 400);
  let [y, m] = (url.searchParams.get('oy') || bugunTosh().slice(0, 7)).split('-').map(Number);
  if (!(y >= 2026 && y <= 2030 && m >= 1 && m <= 12)) return javob({ xato: 'oy' }, 400);
  const r = await oyRoyxat(db, y, m, p);
  return javob({ oy: `${y}-${pad(m)}`, bugun: bugunTosh(), muddatlar: r.map(({ kalit, ...x }) => x) }, 200, { 'cache-control': 'public, max-age=600' });
}

// ---------------- Bot (@TheHisobchiAloqaBot)
const TUGMA_ARIZA = (sayt) => ({ text: '🧾 Buxgalter topish / Найти бухгалтера', url: `${sayt}/ariza.html?y=buxgalteriya` });
const SAVOL_TUR = 'Soliq kalendari — bepul eslatmalar.\nQaysi soliq va hisobotlar sizga tegishli? Keraklilarini belgilang (bir nechtasini birga tanlash mumkin), keyin «Saqlash»ni bosing. Faqat belgilanganlarining muddati eslatiladi: 3 kun va 1 kun oldin.\n\nНалоговый календарь — бесплатные напоминания.\nКакие налоги и отчёты вас касаются? Отметьте нужные (можно несколько), затем нажмите «Сохранить». Напомню только об отмеченных: за 3 дня и за 1 день.';
function kbTur(T) {
  const q = TURLAR.map((k) => [{ text: (T.has(k) ? '✅ ' : '⬜ ') + TUR_NOM[k][0] + ' / ' + TUR_NOM[k][1], callback_data: 'kal:t:' + k }]);
  q.push([{ text: '💾 Saqlash / Сохранить', callback_data: 'kal:ok' }]);
  return { inline_keyboard: q };
}
const turMatn = (T) => [...T].join(',');

export function kalBuyruqmi(m) {
  const t = String((m && m.text) || '').trim();
  return /^\/start\s+kal\b/i.test(t) || /^\/(kalendar|kalendar_ochir)\b/i.test(t);
}

function royxatMatn(r, y, m) {
  if (!r.length) return `${oyUz(m)} ${y}: muddat yo‘q.\n${oyRu(m)} ${y}: сроков нет.`;
  const qator = r.map((x) => `• ${sanaUz(x.sana)}${x.surildi ? '*' : ''} — ${x.uz}`).join('\n');
  const qatorRu = r.map((x) => `• ${sanaRu(x.sana)}${x.surildi ? '*' : ''} — ${x.ru}`).join('\n');
  const izoh = r.some((x) => x.surildi) ? '\n* dam olish yoki bayram kuni sababli keyingi ish kuniga surilgan / перенесено на следующий рабочий день' : '';
  const tx = r.some((x) => x.taxminiy) ? '\n⚠️ Hayit sanasi hali rasman e’lon qilinmagan, muddat o‘zgarishi mumkin / дата хайита ещё не объявлена официально' : '';
  return `📅 ${y}-yil ${oyUz(m)}:\n${qator}\n\n📅 ${oyRu(m)} ${y}:\n${qatorRu}${izoh}${tx}`;
}

// m — xabar; api(usul, tana) — aloqa bot API. true qaytarsa xabar kalendar uchun edi.
export async function kalBot(db, api, sayt, m) {
  if (!kalBuyruqmi(m)) return false;
  await kalJadval(db); const hz = Math.floor(Date.now() / 1000), chat = String(m.chat.id);
  if (/^\/kalendar_ochir\b/i.test(String(m.text).trim())) {
    await db.prepare('UPDATE kal_obuna SET faol = 0, ozgardi = ? WHERE chat_id = ?').bind(hz, chat).run();
    await api('sendMessage', { chat_id: m.chat.id, text: '🔕 Soliq eslatmalari o‘chirildi. Qayta yoqish: /kalendar\n\n🔕 Напоминания отключены. Включить снова: /kalendar' });
    return true;
  }
  await db.prepare('INSERT INTO kal_obuna (chat_id, faol, yaratildi) VALUES (?, 0, ?) ON CONFLICT(chat_id) DO NOTHING').bind(chat, hz).run();
  const o = await db.prepare('SELECT * FROM kal_obuna WHERE chat_id = ?').bind(chat).first();
  await api('sendMessage', { chat_id: m.chat.id, text: SAVOL_TUR, reply_markup: kbTur(turlar(o && o.tur != null ? { tur: o.tur } : o)) });
  return true;
}

export async function kalTugma(db, api, sayt, q) {
  const d = /^kal:(?:t:(ayl|qqs|foyda|bonak|ish|mulk|moliya)|(ok)|[rxm]:(?:qqs|aylanma|0|1))$/.exec(String(q.data || '')); if (!d) return false;
  await kalJadval(db); const hz = Math.floor(Date.now() / 1000), chat = String((q.message && q.message.chat.id) || q.from.id);
  const tahrir = (text, reply_markup) => q.message && api('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text, ...(reply_markup ? { reply_markup } : {}) });
  await db.prepare('INSERT INTO kal_obuna (chat_id, faol, yaratildi) VALUES (?, 0, ?) ON CONFLICT(chat_id) DO NOTHING').bind(chat, hz).run();
  const o = await db.prepare('SELECT * FROM kal_obuna WHERE chat_id = ?').bind(chat).first();
  const T = turlar(o && o.tur != null ? { tur: o.tur } : o);
  if (d[1]) {   // bitta turni yoqish/o'chirish
    if (T.has(d[1])) T.delete(d[1]); else T.add(d[1]);
    await db.prepare('UPDATE kal_obuna SET tur = ?, ozgardi = ? WHERE chat_id = ?').bind(turMatn(T), hz, chat).run();
    await tahrir(SAVOL_TUR, kbTur(T));
    await api('answerCallbackQuery', { callback_query_id: q.id });
  } else if (d[2]) {   // saqlash
    if (!T.size) { await api('answerCallbackQuery', { callback_query_id: q.id, text: 'Kamida bittasini belgilang / Отметьте хотя бы один пункт', show_alert: true }); return true; }
    await db.prepare('UPDATE kal_obuna SET tur = ?, faol = 1, ozgardi = ? WHERE chat_id = ?').bind(turMatn(T), hz, chat).run();
    const [y, mm] = bugunTosh(hz).split('-').map(Number);
    const r = (await oyRoyxat(db, y, mm, { tur: turMatn(T) })).filter((x) => x.sana >= bugunTosh(hz));
    const tanl = [...T].map((k) => '• ' + TUR_NOM[k][0]).join('\n'), tanlRu = [...T].map((k) => '• ' + TUR_NOM[k][1]).join('\n');
    await tahrir(`✅ Eslatmalar yoqildi:\n${tanl}\n\n✅ Напоминания включены:\n${tanlRu}\n\n${royxatMatn(r, y, mm)}\n\nO‘zgartirish / Изменить: /kalendar\nO‘chirish / Отключить: /kalendar_ochir`, { inline_keyboard: [[TUGMA_ARIZA(sayt)]] });
    await api('answerCallbackQuery', { callback_query_id: q.id });
  } else {   // eski xabardagi tugma (3 savolli tartib) — yangi ro'yxatni ko'rsatamiz
    await tahrir(SAVOL_TUR, kbTur(T));
    await api('answerCallbackQuery', { callback_query_id: q.id });
  }
  return true;
}

// ---------------- Kunlik eslatma (cron). 3 va 1 kun qolganda; bir xil muddat uchun bir marta.
export async function kalEslat(env, db, api, hozir = Math.floor(Date.now() / 1000)) {
  await kalJadval(db); const sayt = env.SAYT || 'https://thehisobchi.uz', n = { yuborildi: 0, xato: 0 };
  const bugun = bugunTosh(hozir), [y, m] = bugun.split('-').map(Number), [ky, km] = m === 12 ? [y + 1, 1] : [y, m + 1];
  const ob = await db.prepare("SELECT * FROM kal_obuna WHERE faol = 1 AND ((tur IS NOT NULL AND tur <> '') OR (tur IS NULL AND rejim IS NOT NULL))").all();
  const kesh = new Map();
  for (const o of ob.results || []) {
    const pr = o.tur != null ? { tur: o.tur } : o, pk = [...turlar(pr)].sort().join(',');
    if (!pk) continue;
    if (!kesh.has(pk)) kesh.set(pk, [...(await oyRoyxat(db, y, m, pr)), ...(await oyRoyxat(db, ky, km, pr))]);
    for (const x of kesh.get(pk)) {
      const qoldi = Math.round((sanaUTC(x.sana) - sanaUTC(bugun)) / (KUN * 1000));
      if (qoldi !== 3 && qoldi !== 1) continue;
      const kalit = `${x.kalit}:${qoldi}`;
      const r = await db.prepare('INSERT INTO kal_yuborildi (chat_id, kalit, vaqt) VALUES (?, ?, ?) ON CONFLICT DO NOTHING').bind(o.chat_id, kalit, hozir).run();
      if (!Number((r.meta && r.meta.changes) ?? 0)) continue;
      const qUz = qoldi === 1 ? 'Ertaga oxirgi kun' : `${qoldi} kun qoldi`, qRu = qoldi === 1 ? 'Завтра последний день' : `Осталось ${qoldi} дня`;
      const text = `⏰ ${qUz} (${sanaUz(x.sana)}):\n${x.uz}\n\n⏰ ${qRu} (${sanaRu(x.sana)}):\n${x.ru}${x.taxminiy ? '\n\n⚠️ Hayit sanasi hali rasman e’lon qilinmagan / дата хайита ещё не объявлена' : ''}`;
      const j = await api('sendMessage', { chat_id: o.chat_id, text, reply_markup: { inline_keyboard: [[TUGMA_ARIZA(sayt)]] } });
      if (j && j.ok) n.yuborildi++;
      else {
        n.xato++;
        if (j && (j.error_code === 403 || /blocked|deactivated|not found/i.test(String(j.description || '')))) await db.prepare('UPDATE kal_obuna SET faol = 0 WHERE chat_id = ?').bind(o.chat_id).run();
      }
    }
  }
  await db.prepare('DELETE FROM kal_yuborildi WHERE vaqt < ?').bind(hozir - 120 * KUN).run();
  return n;
}

// ---------------- Boshqaruv: obunachilar soni va bayram jadvali
export async function kalAdmin(req, url, db, javob, adminmi, tana) {
  if (!url.pathname.startsWith('/admin/kalendar')) return null;
  if (!adminmi) return javob({ xato: 'ruxsat' }, 403);
  await kalJadval(db);
  if (url.pathname === '/admin/kalendar' && req.method === 'GET') {
    const s = await db.prepare('SELECT COUNT(*) n, SUM(faol) f FROM kal_obuna').first();
    return javob({ obuna: Number(s.n || 0), faol: Number(s.f || 0), bayram: await bayramlar(db) }, 200, { 'cache-control': 'no-store' });
  }
  if (url.pathname === '/admin/kalendar/bayram' && req.method === 'POST') {
    const b = tana || {};
    const a = Array.isArray(b && b.bayram) ? b.bayram.filter((x) => x && /^\d{4}-\d{2}-\d{2}$/.test(x.s)).map((x) => (x.t ? { s: x.s, t: 1 } : { s: x.s })) : null;
    if (!a || a.length > 200) return javob({ xato: 'qiymat' }, 400);
    await db.prepare("INSERT INTO sozlama (k, v) VALUES ('kal_bayram', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(JSON.stringify(a)).run();
    return javob({ ok: true, soni: a.length });
  }
  return javob({ xato: 'topilmadi' }, 404);
}

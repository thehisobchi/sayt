// THE HISOBCHI — soliq kalendari va @TheHisobchiAloqaBot eslatmalari (Bratan bilan kelishilgan, 2026-12-11).
// Muddatlar Soliq kodeksidagi oylik/choraklik/yillik qoidalardan hisoblanadi; dam olish yoki bayram kuniga to'g'ri
// kelsa keyingi ish kuniga suriladi. Bayram jadvali sozlama 'kal_bayram' da (boshqaruvdan o'zgartiriladi), farmon
// chiqmaguncha hayit sanalari «taxminiy». Profil: rejim (qqs | aylanma), xodim (0/1), mulk (mol-mulk/yer: 0/1).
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
      yaratildi INTEGER NOT NULL, ozgardi INTEGER)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS kal_yuborildi (chat_id TEXT NOT NULL, kalit TEXT NOT NULL, vaqt INTEGER NOT NULL, PRIMARY KEY (chat_id, kalit))`),
    db.prepare('CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)'),
  ]);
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

// Bir oy (y, m) ichidagi muddatlar. p: { rejim, xodim, mulk }
export function oyMuddatlari(y, m, p) {
  const r = [];
  const [oy, om] = otgan(y, m);
  const qqs = p.rejim === 'qqs', ayl = p.rejim === 'aylanma';
  const add = (kun, kalit, uz, ru, tur) => r.push({ asl: iso(y, m, Math.min(kun, oyKunlari(y, m))), kalit: `${kalit}:${y}-${pad(m)}`, uz, ru, tur });
  const davrUz = `${oy}-yil ${oyUz(om)}`, davrRu = `${oyRu(om)} ${oy} г.`;

  if (p.xodim) {
    add(15, 'jshds', `JShDS va ijtimoiy soliq hisoboti va to‘lovi, INPS reyestri va badallari — ${davrUz} uchun` + (m === 2 ? ` (${y - 1}-yil uchun yillik hisobot ham)` : ''),
      `НДФЛ и социальный налог: отчёт и уплата, реестр и взносы ИНПС — за ${davrRu}` + (m === 2 ? ` (а также годовой отчёт за ${y - 1} г.)` : ''), 'xodim');
  }
  if (ayl) {
    add(15, 'aylanma', `Aylanmadan olinadigan soliq hisoboti va to‘lovi — ${davrUz} uchun` + (m === 2 ? ` (${y - 1}-yil uchun yillik hisobot ham)` : ''),
      `Налог с оборота: отчёт и уплата — за ${davrRu}` + (m === 2 ? ` (а также годовой отчёт за ${y - 1} г.)` : ''), 'soliq');
  }
  if (qqs) {
    add(20, 'qqs', `QQS hisoboti va to‘lovi — ${davrUz} uchun`, `НДС: отчёт и уплата — за ${davrRu}`, 'soliq');
    if (m === 4 || m === 7 || m === 10) {
      const ch = m === 4 ? 'I' : m === 7 ? 'II' : 'III';
      add(20, 'foyda', `Foyda solig‘i hisob-kitobi va to‘lovi — ${y}-yil ${ch} chorak uchun`, `Налог на прибыль: расчёт и уплата — за ${ch} квартал ${y} г.`, 'soliq');
    }
    if (m === 3) add(1, 'foyda-yil', `Foyda solig‘i yillik hisoboti va to‘lovi — ${y - 1}-yil uchun`, `Налог на прибыль: годовой отчёт и уплата — за ${y - 1} г.`, 'soliq');
  }
  if (p.mulk) {
    if (qqs) {
      add(10, 'mulk-oy', `Mol-mulk solig‘i bo‘nak to‘lovi va yer solig‘i (1/12 qismi) — ${y}-yil ${oyUz(m)} uchun`, `Авансовый платёж налога на имущество и земельный налог (1/12) — за ${oyRu(m)} ${y} г.`, 'mulk');
    }
    if (ayl && (m === 3 || m === 6 || m === 9 || m === 12)) {
      const ch = { 3: 'I', 6: 'II', 9: 'III', 12: 'IV' }[m];
      add(20, 'mulk-chorak', `Mol-mulk solig‘i bo‘nak to‘lovi va yer solig‘i (1/4 qismi) — ${y}-yil ${ch} chorak uchun`, `Авансовый платёж налога на имущество и земельный налог (1/4) — за ${ch} квартал ${y} г.`, 'mulk');
    }
    if (m === 1) add(20, 'mulk-malumot', `Mol-mulk solig‘i bo‘naklari ma’lumotnomasi va yer solig‘i hisoboti — ${y}-yil uchun`, `Справка об авансовых платежах по налогу на имущество и отчёт по земельному налогу — на ${y} г.`, 'mulk');
    if (m === 3) add(1, 'mulk-yil', `Mol-mulk solig‘i yillik hisoboti va to‘lovi — ${y - 1}-yil uchun`, `Налог на имущество: годовой отчёт и уплата — за ${y - 1} г.`, 'mulk');
  }
  if (m === 3) add(1, 'moliya-yil', `Yillik moliyaviy hisobot (BHMS) — ${y - 1}-yil uchun`, `Годовая финансовая отчётность (НСБУ) — за ${y - 1} г.`, 'hisobot');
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
  if (!p.rejim) return javob({ xato: 'rejim' }, 400);
  let [y, m] = (url.searchParams.get('oy') || bugunTosh().slice(0, 7)).split('-').map(Number);
  if (!(y >= 2026 && y <= 2030 && m >= 1 && m <= 12)) return javob({ xato: 'oy' }, 400);
  const r = await oyRoyxat(db, y, m, p);
  return javob({ oy: `${y}-${pad(m)}`, bugun: bugunTosh(), muddatlar: r.map(({ kalit, ...x }) => x) }, 200, { 'cache-control': 'public, max-age=600' });
}

// ---------------- Bot (@TheHisobchiAloqaBot)
const TUGMA_ARIZA = (sayt) => ({ text: '🧾 Buxgalter topish / Найти бухгалтера', url: `${sayt}/ariza.html?y=buxgalteriya` });
const SAVOL_REJIM = 'Soliq kalendari: faqat sizga tegishli muddatlarni eslatib turaman (muddatdan 3 kun va 1 kun oldin).\n\nKorxonangiz qaysi soliq rejimida?\n\nНалоговый календарь: буду напоминать только о ваших сроках (за 3 дня и за 1 день).\n\nКакой у вашей компании налоговый режим?';
const KB_REJIM = { inline_keyboard: [[{ text: 'QQS to‘lovchi / Плательщик НДС', callback_data: 'kal:r:qqs' }], [{ text: 'Aylanma soliq / Налог с оборота', callback_data: 'kal:r:aylanma' }]] };
const KB_XODIM = { inline_keyboard: [[{ text: 'Ha / Да', callback_data: 'kal:x:1' }, { text: 'Yo‘q / Нет', callback_data: 'kal:x:0' }]] };
const KB_MULK = { inline_keyboard: [[{ text: 'Ha / Да', callback_data: 'kal:m:1' }, { text: 'Yo‘q / Нет', callback_data: 'kal:m:0' }]] };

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
  await api('sendMessage', { chat_id: m.chat.id, text: SAVOL_REJIM, reply_markup: KB_REJIM });
  return true;
}

export async function kalTugma(db, api, sayt, q) {
  const d = /^kal:([rxm]):(qqs|aylanma|0|1)$/.exec(String(q.data || '')); if (!d) return false;
  await kalJadval(db); const hz = Math.floor(Date.now() / 1000), chat = String((q.message && q.message.chat.id) || q.from.id);
  const tahrir = (text, reply_markup) => q.message && api('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text, ...(reply_markup ? { reply_markup } : {}) });
  await db.prepare('INSERT INTO kal_obuna (chat_id, faol, yaratildi) VALUES (?, 0, ?) ON CONFLICT(chat_id) DO NOTHING').bind(chat, hz).run();
  if (d[1] === 'r' && (d[2] === 'qqs' || d[2] === 'aylanma')) {
    await db.prepare('UPDATE kal_obuna SET rejim = ?, ozgardi = ? WHERE chat_id = ?').bind(d[2], hz, chat).run();
    await tahrir('Korxonada ishlaydigan xodimlar bormi (ish haqi to‘lanadimi)?\n\nЕсть ли у компании сотрудники (выплачивается зарплата)?', KB_XODIM);
  } else if (d[1] === 'x' && (d[2] === '0' || d[2] === '1')) {
    await db.prepare('UPDATE kal_obuna SET xodim = ?, ozgardi = ? WHERE chat_id = ?').bind(Number(d[2]), hz, chat).run();
    await tahrir('Korxona balansida bino, inshoot yoki yer uchastkasi bormi (mol-mulk va yer solig‘i)?\n\nЕсть ли на балансе здания, сооружения или земельный участок (налог на имущество и землю)?', KB_MULK);
  } else if (d[1] === 'm' && (d[2] === '0' || d[2] === '1')) {
    await db.prepare('UPDATE kal_obuna SET mulk = ?, ozgardi = ? WHERE chat_id = ?').bind(Number(d[2]), hz, chat).run();
    const o = await db.prepare('SELECT * FROM kal_obuna WHERE chat_id = ?').bind(chat).first();
    if (!o || !o.rejim || o.xodim == null) { await tahrir(SAVOL_REJIM, KB_REJIM); }
    else {
      await db.prepare('UPDATE kal_obuna SET faol = 1, ozgardi = ? WHERE chat_id = ?').bind(hz, chat).run();
      const [y, mm] = bugunTosh(hz).split('-').map(Number);
      const r = (await oyRoyxat(db, y, mm, o)).filter((x) => x.sana >= bugunTosh(hz));
      await tahrir(`✅ Eslatmalar yoqildi. / Напоминания включены.\n\n${royxatMatn(r, y, mm)}\n\nO‘chirish / Отключить: /kalendar_ochir\nProfilni o‘zgartirish / Изменить профиль: /kalendar`, { inline_keyboard: [[TUGMA_ARIZA(sayt)], [{ text: '📅 To‘liq kalendar / Полный календарь', url: `${sayt}/kalendar.html?rejim=${o.rejim}&xodim=${o.xodim}&mulk=${o.mulk}` }]] });
    }
  } else return false;
  await api('answerCallbackQuery', { callback_query_id: q.id });
  return true;
}

// ---------------- Kunlik eslatma (cron). 3 va 1 kun qolganda; bir xil muddat uchun bir marta.
export async function kalEslat(env, db, api, hozir = Math.floor(Date.now() / 1000)) {
  await kalJadval(db); const sayt = env.SAYT || 'https://thehisobchi.uz', n = { yuborildi: 0, xato: 0 };
  const bugun = bugunTosh(hozir), [y, m] = bugun.split('-').map(Number), [ky, km] = m === 12 ? [y + 1, 1] : [y, m + 1];
  const ob = await db.prepare('SELECT * FROM kal_obuna WHERE faol = 1 AND rejim IS NOT NULL').all();
  const kesh = new Map();
  for (const o of ob.results || []) {
    const pk = `${o.rejim}|${o.xodim}|${o.mulk}`;
    if (!kesh.has(pk)) kesh.set(pk, [...(await oyRoyxat(db, y, m, o)), ...(await oyRoyxat(db, ky, km, o))]);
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

// THE HISOBCHI — @TheHisobchiHamkorBot: mijoz ↔ hamkor yozişmasi bot orqali (Bratan qarori, 2026-12-12).
// Nega: hamkorning Telegram username'i bo'lmasa ham mijoz unga yoza oladi; mijozning raqami va Telegram hisobi
// hamkorga, hamkorniki mijozga ko'rinmaydi; sayt egasining @TheHisobchiAloqaBot'i bilan aralashmaydi.
// Kalit: Cloudflare'dagi HAMKOR_BOT_TOKEN siri. Xabar matnlari saqlanmaydi — faqat qaysi xabar qaysi suhbatga tegişliligi (30 kun).
//
// Oqim: hamkor kabinetda «Botni ulaş» → bir martalik kod (15 daqiqa) bilan botga /start u<kod> → hamkor.hb_chat yoziladi.
// Mijoz saytdagi kartadan t.me/<bot>?start=h<id> → suhbat oçiladi → yozgan hamma narsasi hamkorga «Mijoz №N» nomi bilan boradi.
// Hamkor mijoz xabariga «Ответить» qilib javob beradi (24 soat ichida faqat bitta faol suhbat bo'lsa — reply'siz ham yetadi).

const SOAT = 3600, KUN = 86400;
const KOD_MUDDAT = 15 * 60, MAP_MUDDAT = 30 * KUN;
const MIJOZ_SOAT_CHEGARA = 30, MIJOZ_KUN_SUHBAT = 10;
const soniya = () => Math.floor(Date.now() / 1000);
const enc = new TextEncoder();
const ozgardi = (r) => Number((r && r.meta && r.meta.changes) ?? (r && r.changes) ?? 0);

export const HB_USER = (env) => String((env && env.HAMKOR_BOT_USERNAME) || 'TheHisobchiHamkorBot');

export async function hbApi(env, usul, tana) {
  const r = await fetch(`https://api.telegram.org/bot${env.HAMKOR_BOT_TOKEN}/${usul}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(tana) });
  return r.json().catch(() => ({}));
}
export async function hbSir(env) {
  const k = await crypto.subtle.importKey('raw', enc.encode(env.HAMKOR_BOT_TOKEN), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode('th-hamkorbot-v1')))].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 48);
}

let tayyor = false;
export async function hbJadval(db) {
  if (tayyor) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS hb_kod (kod TEXT PRIMARY KEY, hamkor_id INTEGER NOT NULL, vaqt INTEGER NOT NULL)'),
    db.prepare(`CREATE TABLE IF NOT EXISTS hb_suhbat (id INTEGER PRIMARY KEY AUTOINCREMENT, hamkor_id INTEGER NOT NULL, mijoz_chat TEXT NOT NULL,
      til TEXT, blok INTEGER NOT NULL DEFAULT 0, yaratildi INTEGER NOT NULL, oxirgi INTEGER NOT NULL, mijoz_soni INTEGER NOT NULL DEFAULT 0, hamkor_soni INTEGER NOT NULL DEFAULT 0,
      UNIQUE (hamkor_id, mijoz_chat))`),
    db.prepare('CREATE INDEX IF NOT EXISTS hb_suhbat_h ON hb_suhbat (hamkor_id, oxirgi)'),
    db.prepare('CREATE TABLE IF NOT EXISTS hb_mijoz (chat TEXT PRIMARY KEY, suhbat_id INTEGER NOT NULL, til TEXT)'),
    db.prepare('CREATE TABLE IF NOT EXISTS hb_map (chat TEXT NOT NULL, msg INTEGER NOT NULL, suhbat_id INTEGER NOT NULL, vaqt INTEGER NOT NULL, PRIMARY KEY (chat, msg))'),
    db.prepare('CREATE TABLE IF NOT EXISTS hb_hisob (chat TEXT NOT NULL, soat INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (chat, soat))'),
  ]);
  // mijoz raqami — har bir hamkorda alohida, 1 dan (saytdagi umumiy suhbatlar soni hamkorga bilinmasin; Bratan qarori 2026-12-12)
  const ust = await db.prepare('PRAGMA table_info(hb_suhbat)').all();
  if (!(ust.results || []).some((c) => c.name === 'raqam')) {
    await db.prepare('ALTER TABLE hb_suhbat ADD COLUMN raqam INTEGER').run();
    await db.prepare('UPDATE hb_suhbat SET raqam = (SELECT COUNT(*) FROM hb_suhbat s2 WHERE s2.hamkor_id = hb_suhbat.hamkor_id AND s2.id <= hb_suhbat.id) WHERE raqam IS NULL').run();
  }
  tayyor = true;
}

// ---- matnlar (yangi alifbo; ruscha — Telegram'i rus tilida bo'lgan mijozga)
const M = {
  salom: (nom, ru) => ru
    ? `Вы связались со специалистом «${nom}».\n\nНапишите здесь ваш вопрос — сообщение будет передано специалисту, ответ придёт сюда же. Ваш номер и аккаунт Telegram специалисту не видны.`
    : `Siz «${nom}» mutaxassisi bilan boğlandingiz.\n\nSavolingizni şu yerga yozing — xabaringiz mutaxassisga yetkaziladi, javobi ham şu yerga keladi. Raqamingiz va Telegram hisobingiz mutaxassisga körinmaydi.`,
  tanla: (ru) => ru ? 'Выберите специалиста на сайте и нажмите «Написать в Telegram» в его объявлении.' : 'Mutaxassisni saytdan tanlang va uning e’lonidagi «Telegramda yoziş» tugmasini bosing.',
  yoq: (ru) => ru ? 'Этот специалист сейчас не принимает сообщения. Выберите другого специалиста на сайте.' : 'Bu mutaxassis hozir xabar qabul qilmayapti. Saytdan boşqa mutaxassisni tanlang.',
  blok: (ru) => ru ? 'Специалист завершил этот диалог.' : 'Mutaxassis bu suhbatni yakunlagan.',
  kop: (ru) => ru ? 'Слишком много сообщений. Напишите чуть позже.' : 'Juda köp xabar yuborildi. Birozdan söng yozing.',
  kopSuhbat: (ru) => ru ? 'Сегодня вы уже связались со многими специалистами. Попробуйте завтра.' : 'Bugun köp mutaxassis bilan boğlandingiz. Ertaga urinib köring.',
  yetkazildi: (ru) => ru ? '✓ Передано специалисту. Ответ придёт сюда.' : '✓ Mutaxassisga yetkazildi. Javob şu yerga keladi.',
  tugma: (ru) => ru ? '🔎 Специалисты' : '🔎 Mutaxassislar',
};
const H = {
  ulandi: (nom) => `✅ Bot ulandi${nom ? ` — «${nom}»` : ''}.\n\nEndi mijozlar saytdagi e’loningiz orqali sizga şu yerga yozadi. Mijozning raqami va Telegram hisobi körinmaydi — u «Mijoz №…» deb körsatiladi.\n\nJavob beriş uçun mijoz xabariga «Ответить» (reply) qilib yozing. Matn, rasm, fayl va ovozli xabar yuboriş mumkin.`,
  kodEski: 'Bu havola eskirgan yoki işlatilgan. Kabinetda «Botni ulaş» tugmasini qayta bosing.',
  begona: 'Bu bot orqali mijozlar THE HISOBCHI hamkorlariga yozadi.\n\nHamkor bölsangiz — kabinetda «Botni ulaş» tugmasini bosing: thehisobchi.uz/kabinet.html',
  qaysi: 'Qaysi mijozga javob berayotganingizni biliş uçun uning xabariga «Ответить» (reply) qilib yozing.',
  hechKim: 'Hozirça sizga yozgan mijoz yöq. Mijoz yozsa, xabari şu yerga keladi.',
  yetmadi: 'Xabar yetkazilmadi: mijoz botni töxtatgan bölişi mumkin.',
  bloklandi: (n) => `🚫 Mijoz №${n} bloklandi: undan xabar kelmaydi.`,
  ochildi: (n) => `✓ Mijoz №${n} blokdan çiqarildi.`,
  sarlavha: (n, yangi) => `💬 Mijoz №${n}${yangi ? ' · yangi suhbat, sayt orqali' : ''}`,
  toxtatilgan: 'Profilingiz vaqtinça töxtatilgan — hozir mijozlarga xabar yuborib bölmaydi.',
};

const blokKb = (sid, blok) => ({ inline_keyboard: [[blok ? { text: '↩️ Blokdan çiqariş', callback_data: `hb:och:${sid}` } : { text: '🚫 Bloklaş', callback_data: `hb:blok:${sid}` }]] });

// Webhook va buyruqlar (bir marta; holat sozlama jadvalida)
export async function hbSozla(env, db, ozi) {
  if (!env.HAMKOR_BOT_TOKEN) return { kalit: false };
  await db.prepare('CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)').run();
  ozi = String(env.WEBHOOK_ORIGIN || ozi).replace(/\/+$/, '');
  const kerak = `${ozi}/hamkorbot/webhook|v1`, v = await db.prepare("SELECT v FROM sozlama WHERE k = 'hamkorbot_sozlama'").first();
  if (v && v.v === kerak) return { tayyor: true };
  const w = await hbApi(env, 'setWebhook', { url: `${ozi}/hamkorbot/webhook`, secret_token: await hbSir(env), allowed_updates: ['message', 'callback_query'], drop_pending_updates: false });
  await hbApi(env, 'setMyCommands', { commands: [{ command: 'start', description: 'Boşlaş' }] });
  await hbApi(env, 'setMyCommands', { commands: [{ command: 'start', description: 'Начать' }], language_code: 'ru' });
  if (w.ok) await db.prepare("INSERT INTO sozlama (k, v) VALUES ('hamkorbot_sozlama', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(kerak).run();
  return { webhook: !!w.ok };
}

// eski bog'lanişlarni tozalaş (soatlik)
export async function hbTozala(db, hz = soniya()) {
  await hbJadval(db);
  await db.prepare('DELETE FROM hb_map WHERE vaqt < ?').bind(hz - MAP_MUDDAT).run();
  await db.prepare('DELETE FROM hb_kod WHERE vaqt < ?').bind(hz - KOD_MUDDAT).run();
  await db.prepare('DELETE FROM hb_hisob WHERE soat < ?').bind(Math.floor(hz / SOAT) - 48).run();
}

// kabinet: bir martalik ulaş havolasi
export async function hbUlashHavola(env, db, men) {
  await hbJadval(db);
  const b = new Uint8Array(12); crypto.getRandomValues(b);
  const kod = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  await db.prepare('DELETE FROM hb_kod WHERE hamkor_id = ?').bind(men.id).run();
  await db.prepare('INSERT INTO hb_kod (kod, hamkor_id, vaqt) VALUES (?, ?, ?)').bind(kod, men.id, soniya()).run();
  return `https://t.me/${HB_USER(env)}?start=u${kod}`;
}

// karta saytda körinadimi (katalog bilan bir xil şart) — mijoz faqat körinib turgan hamkorga yoza oladi
async function faolHamkor(db, id, muddat) {
  return db.prepare("SELECT id, nom, hb_chat FROM hamkor WHERE id = ? AND holat = 'tasdiq' AND tg_id IS NOT NULL AND hb_chat IS NOT NULL AND (egasi = 1 OR yangilash > ?)")
    .bind(id, soniya() - muddat).first();
}

async function belgila(db, chat, msg, sid) {
  if (!msg) return;
  await db.prepare('INSERT OR REPLACE INTO hb_map (chat, msg, suhbat_id, vaqt) VALUES (?, ?, ?, ?)').bind(String(chat), Number(msg), sid, soniya()).run();
}

// bir xabarni boşqa chatga yetkazadi: matn — sarlavha bilan bitta xabar; boşqasi — sarlavha, keyin nusxa
async function yetkaz(env, chat, m, sarlavha, kb) {
  const idlar = [];
  if (m.text) {
    const r = await hbApi(env, 'sendMessage', { chat_id: chat, text: `${sarlavha}\n\n${m.text}`.slice(0, 4096), reply_markup: kb, disable_web_page_preview: true });
    if (!r.ok) return { ok: false, kod: r.error_code }; idlar.push(r.result.message_id);
  } else {
    const r1 = await hbApi(env, 'sendMessage', { chat_id: chat, text: sarlavha, reply_markup: kb });
    if (!r1.ok) return { ok: false, kod: r1.error_code }; idlar.push(r1.result.message_id);
    const r2 = await hbApi(env, 'copyMessage', { chat_id: chat, from_chat_id: m.chat.id, message_id: m.message_id });
    if (r2.ok && r2.result) idlar.push(r2.result.message_id);
  }
  return { ok: true, idlar };
}

async function hisobla(db, chat) {   // mijoz bir soatda nechta xabar yubordi
  const s = Math.floor(soniya() / SOAT);
  await db.prepare('INSERT INTO hb_hisob (chat, soat, n) VALUES (?, ?, 1) ON CONFLICT(chat, soat) DO UPDATE SET n = n + 1').bind(String(chat), s).run();
  const r = await db.prepare('SELECT n FROM hb_hisob WHERE chat = ? AND soat = ?').bind(String(chat), s).first();
  return (r && r.n) || 0;
}

export async function hbKeldi(env, db, sayt, upd, c = {}) {
  await hbJadval(db);
  const muddat = c.muddat || 30 * KUN, egagaYoz = c.egagaYoz || (async () => {});
  const yoz = (chat, text, kb) => hbApi(env, 'sendMessage', { chat_id: chat, text, reply_markup: kb, disable_web_page_preview: true });
  const saytKb = (ru) => ({ inline_keyboard: [[{ text: M.tugma(ru), url: `${sayt}/${ru ? 'ru/' : ''}xizmatlar.html` }]] });

  // ---- tugmalar: faqat suhbat egasi bo'lgan hamkor bloklay oladi
  if (upd.callback_query) {
    const q = upd.callback_query, d = /^hb:(blok|och):(\d+)$/.exec(q.data || ''), chat = String(q.from.id);
    if (!d) return hbApi(env, 'answerCallbackQuery', { callback_query_id: q.id });
    const s = await db.prepare('SELECT s.id, s.raqam, s.blok FROM hb_suhbat s JOIN hamkor h ON h.id = s.hamkor_id WHERE s.id = ? AND h.hb_chat = ?').bind(Number(d[2]), chat).first();
    if (!s) return hbApi(env, 'answerCallbackQuery', { callback_query_id: q.id });
    const blok = d[1] === 'blok' ? 1 : 0;
    await db.prepare('UPDATE hb_suhbat SET blok = ? WHERE id = ?').bind(blok, s.id).run();
    if (q.message) await hbApi(env, 'editMessageReplyMarkup', { chat_id: q.message.chat.id, message_id: q.message.message_id, reply_markup: blokKb(s.id, blok) });
    return hbApi(env, 'answerCallbackQuery', { callback_query_id: q.id, text: blok ? H.bloklandi(s.raqam) : H.ochildi(s.raqam) });
  }

  const m = upd.message; if (!m || !m.chat || m.chat.type !== 'private' || !m.from || m.from.is_bot) return;
  const chat = String(m.chat.id), ru = /^ru/i.test(m.from.language_code || ''), matn = String(m.text || '');

  // ---- /start u<kod> — hamkor botni ulaydi
  let st = /^\/start\s+u([0-9a-f]{24})$/.exec(matn);
  if (st) {
    const k = await db.prepare('SELECT * FROM hb_kod WHERE kod = ?').bind(st[1]).first();
    if (!k || soniya() - k.vaqt > KOD_MUDDAT) return yoz(chat, H.kodEski);
    await db.batch([
      db.prepare('UPDATE hamkor SET hb_chat = NULL WHERE hb_chat = ? AND id <> ?').bind(chat, k.hamkor_id),   // bitta Telegram — bitta hamkor
      db.prepare('UPDATE hamkor SET hb_chat = ? WHERE id = ?').bind(chat, k.hamkor_id),
      db.prepare('DELETE FROM hb_kod WHERE hamkor_id = ?').bind(k.hamkor_id),
    ]);
    const h = await db.prepare('SELECT nom FROM hamkor WHERE id = ?').bind(k.hamkor_id).first();
    return yoz(chat, H.ulandi(h && h.nom));
  }

  // ---- /start h<id> — mijoz saytdagi kartadan keldi
  st = /^\/start\s+h(\d{1,9})$/.exec(matn);
  if (st) {
    const h = await faolHamkor(db, Number(st[1]), muddat);
    if (!h) return yoz(chat, M.yoq(ru), saytKb(ru));
    if (h.hb_chat === chat) return yoz(chat, 'Bu — sizning öz e’loningiz. Mijozlar xabari şu yerga keladi.');
    const hz = soniya();
    let s = await db.prepare('SELECT * FROM hb_suhbat WHERE hamkor_id = ? AND mijoz_chat = ?').bind(h.id, chat).first();
    if (!s) {
      const n = ((await db.prepare('SELECT COUNT(*) n FROM hb_suhbat WHERE mijoz_chat = ? AND yaratildi > ?').bind(chat, hz - KUN).first()) || {}).n || 0;
      if (n >= MIJOZ_KUN_SUHBAT) return yoz(chat, M.kopSuhbat(ru));
      await db.prepare('INSERT INTO hb_suhbat (hamkor_id, mijoz_chat, til, yaratildi, oxirgi, raqam) VALUES (?, ?, ?, ?, ?, (SELECT COALESCE(MAX(raqam), 0) + 1 FROM hb_suhbat WHERE hamkor_id = ?))').bind(h.id, chat, ru ? 'ru' : 'uz', hz, hz, h.id).run();
      s = await db.prepare('SELECT * FROM hb_suhbat WHERE hamkor_id = ? AND mijoz_chat = ?').bind(h.id, chat).first();
    }
    await db.prepare('INSERT INTO hb_mijoz (chat, suhbat_id, til) VALUES (?, ?, ?) ON CONFLICT(chat) DO UPDATE SET suhbat_id = excluded.suhbat_id, til = excluded.til').bind(chat, s.id, ru ? 'ru' : 'uz').run();
    return yoz(chat, s.blok ? M.blok(ru) : M.salom(h.nom, ru));
  }

  // ---- hamkormi?
  const men = await db.prepare('SELECT id, nom, holat FROM hamkor WHERE hb_chat = ?').bind(chat).first();
  if (men) {
    if (/^\/start\b/.test(matn)) return yoz(chat, H.ulandi(men.nom));
    if (men.holat === 'toxtatilgan') return yoz(chat, H.toxtatilgan);
    let s = null;
    if (m.reply_to_message) {
      const r = await db.prepare('SELECT suhbat_id FROM hb_map WHERE chat = ? AND msg = ?').bind(chat, m.reply_to_message.message_id).first();
      if (r) s = await db.prepare('SELECT * FROM hb_suhbat WHERE id = ? AND hamkor_id = ?').bind(r.suhbat_id, men.id).first();
    }
    if (!s) {   // reply'siz: so'nggi 24 soatda faqat bitta mijoz yozgan bo'lsa — unga
      const r = await db.prepare('SELECT * FROM hb_suhbat WHERE hamkor_id = ? AND blok = 0 AND oxirgi > ? ORDER BY oxirgi DESC LIMIT 2').bind(men.id, soniya() - KUN).all();
      const l = r.results || [];
      if (l.length === 1) s = l[0];
      else return yoz(chat, l.length ? H.qaysi : H.hechKim);
    }
    if (s.blok) return yoz(chat, H.bloklandi(s.raqam), blokKb(s.id, 1));
    const y = await yetkaz(env, s.mijoz_chat, m, `💼 ${men.nom}:`);
    if (!y.ok) return yoz(chat, H.yetmadi);
    for (const id of y.idlar) await belgila(db, s.mijoz_chat, id, s.id);
    await db.prepare('UPDATE hb_suhbat SET oxirgi = ?, hamkor_soni = hamkor_soni + 1 WHERE id = ?').bind(soniya(), s.id).run();
    return;
  }

  // ---- mijoz
  if (/^\/start\b/.test(matn)) return yoz(chat, M.tanla(ru), saytKb(ru));
  let sid = null;
  if (m.reply_to_message) { const r = await db.prepare('SELECT suhbat_id FROM hb_map WHERE chat = ? AND msg = ?').bind(chat, m.reply_to_message.message_id).first(); if (r) sid = r.suhbat_id; }
  if (!sid) { const r = await db.prepare('SELECT suhbat_id FROM hb_mijoz WHERE chat = ?').bind(chat).first(); if (r) sid = r.suhbat_id; }
  const s = sid ? await db.prepare('SELECT * FROM hb_suhbat WHERE id = ? AND mijoz_chat = ?').bind(sid, chat).first() : null;
  if (!s) return yoz(chat, M.tanla(ru), saytKb(ru));
  if (s.blok) return yoz(chat, M.blok(ru), saytKb(ru));
  const h = await faolHamkor(db, s.hamkor_id, muddat);
  if (!h) return yoz(chat, M.yoq(ru), saytKb(ru));
  if ((await hisobla(db, chat)) > MIJOZ_SOAT_CHEGARA) return yoz(chat, M.kop(ru));
  const yangi = !s.mijoz_soni;
  const y = await yetkaz(env, h.hb_chat, m, H.sarlavha(s.raqam, yangi), blokKb(s.id, 0));
  if (!y.ok) {
    if (y.kod === 403) {   // hamkor botni töxtatgan — kartadan bot tugmasi olinadi, egaga xabar
      await db.prepare('UPDATE hamkor SET hb_chat = NULL WHERE id = ?').bind(h.id).run();
      await egagaYoz(`⚠️ Hamkorlar boti: «${h.nom}» botni töxtatgan — mijoz xabari yetmadi. E’lon bot orqali yozişni körsatmaydi.`);
    }
    return yoz(chat, M.yoq(ru), saytKb(ru));
  }
  for (const id of y.idlar) await belgila(db, h.hb_chat, id, s.id);
  await db.prepare('UPDATE hb_suhbat SET oxirgi = ?, mijoz_soni = mijoz_soni + 1 WHERE id = ?').bind(soniya(), s.id).run();
  if (yangi) await yoz(chat, M.yetkazildi(ru));
}

// sayt egasi uçun qisqa hisob: hamkor böyiça suhbatlar soni
export async function hbHisobot(db) {
  await hbJadval(db);
  const r = await db.prepare('SELECT hamkor_id, COUNT(*) suhbat, SUM(mijoz_soni) mijoz, SUM(hamkor_soni) javob FROM hb_suhbat GROUP BY hamkor_id').all();
  return r.results || [];
}

// THE HISOBCHI botlarining izohlari (2026-12-12, Bratan tasdiqlagan): tilga qarab — o'zbekcha asosiy (language_code yo'q),
// ruscha — Telegram'i rus tilida bo'lganlarga (language_code: 'ru'). Ikki tilni bir matnga aralashtirmaymiz.
// Bir marta o'rnatiladi (sozlama jadvalida 'bot_izoh' = IZOH_V). Matn o'zgarsa — IZOH_V ni oshiring.
export const IZOH_V = 'v6';

export const IZOHLAR = {
  ALOQA_TOKEN: {
    uz: ['Assalomu alaykum! Bu — THE HISOBCHI’ning rasmiy aloqa boti.\n\nBuxgalteriya, soliq hisobotlari, kadr va iş haqi, korxona oçiş va boşqa xizmatlar böyiça savolingizni istalgan vaqtda yozing — mutaxassis 9:00 dan 18:00 gaça javob beradi.\n\nthehisobchi.uz',
      'THE HISOBCHI — buxgalteriya, soliq va huquqiy xizmatlar. Savolingizni yozing, javob beramiz. thehisobchi.uz'],
    ru: ['Здравствуйте! Это официальный бот THE HISOBCHI для связи.\n\nНапишите ваш вопрос по бухгалтерии, налогам, кадрам и зарплате или открытию компании в любое время — специалист ответит с 9:00 до 18:00.\n\nthehisobchi.uz',
      'THE HISOBCHI — бухгалтерские, налоговые и юридические услуги. Напишите вопрос — ответим. thehisobchi.uz'],
  },
  SAYT_BOT_TOKEN: {
    uz: ['THE HISOBCHI — biznes uçun mutaxassislar, bepul kalkulyatorlar va namunalar: soliq kalendari, oylik, kasallik varaqasi, ta’til puli, aliment, penya, QQS, soliq rejimi, iş vaqti kalendari, hujjat namunalari va THOffice. Hammasi Telegram’ning özida.\n\nthehisobchi.uz',
      'Biznes uçun mutaxassislar, bepul kalkulyatorlar va namunalar — Telegram’ning özida. thehisobchi.uz'],
    ru: ['THE HISOBCHI — специалисты, бесплатные калькуляторы и шаблоны для бизнеса: налоговый календарь, зарплата, больничный, отпускные, алименты, пеня, НДС, налоговый режим, производственный календарь, образцы документов и THOffice. Всё прямо в Telegram.\n\nthehisobchi.uz',
      'Специалисты, бесплатные калькуляторы и шаблоны для бизнеса — прямо в Telegram. thehisobchi.uz'],
  },
  BOT_TOKEN: {
    uz: ['THE HISOBCHI hamkorlari — buxgalterlar, yuristlar va boşqa mutaxassislar uçun kabinet boti: kabinetga kiriş, kunlik hisobot va xabarnomalar. E’lonni joylaştiriş va mijozlar bilan yozişiş — bepul.\n\nHamkor böliş: thehisobchi.uz/kabinet.html',
      'THE HISOBCHI hamkorlari uçun kabinet: kiriş, hisobotlar va xabarnomalar. thehisobchi.uz'],
    ru: ['Бот кабинета партнёров THE HISOBCHI — бухгалтеров, юристов и других специалистов: вход в кабинет, ежедневные отчёты и уведомления. Размещение объявления и переписка с клиентами — бесплатно.\n\nСтать партнёром: thehisobchi.uz/ru/kabinet.html',
      'Кабинет партнёров THE HISOBCHI: вход, отчёты и уведомления. thehisobchi.uz'],
  },
  HAMKOR_BOT_TOKEN: {
    uz: ['THE HISOBCHI mutaxassislari bilan yozişiş boti.\n\nSaytdan buxgalter, yurist yoki boşqa mutaxassisni tanlang va e’lonidagi «Telegramda yoziş» tugmasini bosing — savolingiz şu bot orqali mutaxassisga yetadi, javobi ham şu yerga keladi. Raqamingiz va Telegram hisobingiz mutaxassisga körinmaydi.\n\nthehisobchi.uz',
      'THE HISOBCHI mutaxassislari bilan yozişiş. Raqamingiz mutaxassisga körinmaydi. thehisobchi.uz'],
    ru: ['Бот для переписки со специалистами THE HISOBCHI.\n\nВыберите на сайте бухгалтера, юриста или другого специалиста и нажмите «Написать в Telegram» в его объявлении — вопрос дойдёт до специалиста через этот бот, ответ придёт сюда же. Ваш номер и аккаунт Telegram специалисту не видны.\n\nthehisobchi.uz',
      'Переписка со специалистами THE HISOBCHI. Ваш номер специалисту не виден. thehisobchi.uz'],
  },
  BOSHQARUV_TOKEN: {
    uz: ['THE HISOBCHI ma’muriyati uçun xizmat boti.\n\nMijozlar uçun: @TheHisobchiAloqaBot',
      'THE HISOBCHI ma’muriyati uçun xizmat boti. Mijozlar uçun: @TheHisobchiAloqaBot'],
    ru: ['Служебный бот администрации THE HISOBCHI.\n\nДля клиентов: @TheHisobchiAloqaBot',
      'Служебный бот администрации THE HISOBCHI. Для клиентов: @TheHisobchiAloqaBot'],
  },
};

export function izohTekshir() {
  const x = [];
  for (const [k, t] of Object.entries(IZOHLAR)) for (const til of ['uz', 'ru']) {
    const [d, q] = t[til];
    if (!d || d.length > 512) x.push(`${k}/${til}: izoh ${d.length}`);
    if (!q || q.length > 120) x.push(`${k}/${til}: qisqa ${q.length}`);
  }
  return x;
}

async function tg(token, usul, tana, olish = fetch) {
  const r = await olish(`https://api.telegram.org/bot${token}/${usul}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(tana) });
  return r.json().catch(() => ({ ok: false }));
}

// Hamma botga izohlarni o'rnatadi. Kaliti yo'q bot o'tkazib yuboriladi (keyin kalit qo'shilsa — versiya belgisi qo'yilmagani uchun qayta urinadi).
export async function izohSozla(env, db, olish = fetch) {
  await db.prepare('CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)').run();
  const v = await db.prepare("SELECT v FROM sozlama WHERE k = 'bot_izoh'").first();
  if (v && v.v === IZOH_V) return { tayyor: true };
  let hammasi = true; const nat = {};
  for (const [k, t] of Object.entries(IZOHLAR)) {
    if (!env[k]) { hammasi = false; nat[k] = 'kalit yo‘q'; continue; }
    let ok = true;
    for (const til of ['uz', 'ru']) {
      const lc = til === 'ru' ? { language_code: 'ru' } : {};
      const a = await tg(env[k], 'setMyDescription', { description: t[til][0], ...lc }, olish);
      const b = await tg(env[k], 'setMyShortDescription', { short_description: t[til][1], ...lc }, olish);
      ok = ok && !!a.ok && !!b.ok;
    }
    nat[k] = ok ? 'ok' : 'xato'; if (!ok) hammasi = false;
  }
  if (hammasi) await db.prepare("INSERT INTO sozlama (k, v) VALUES ('bot_izoh', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(IZOH_V).run();
  return nat;
}

CREATE TABLE IF NOT EXISTS hamkor (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  google_sub TEXT UNIQUE, email TEXT,
  tg_id TEXT UNIQUE, tg_user TEXT,
  nom TEXT, shahar TEXT, shahar_ru TEXT, tur TEXT, tur_ru TEXT, tavsif TEXT, telefon TEXT,
  xizmatlar TEXT NOT NULL DEFAULT '[]',
  holat TEXT NOT NULL DEFAULT 'qoralama',
  egasi INTEGER NOT NULL DEFAULT 0, tek INTEGER NOT NULL DEFAULT 0, yuqori INTEGER NOT NULL DEFAULT 0,
  narxlar TEXT, yangilash INTEGER, kirgan INTEGER, ogoh TEXT,
  yangilangan TEXT DEFAULT (datetime('now'))
);

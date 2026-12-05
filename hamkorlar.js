/* THE HISOBCHI sayti — hamkor mutaxassislar katalogi.
   Har yo'nalish uchun:
     nom / nom_ru, izoh / izoh_ru — sarlavha va izoh;
     oz: true      — tepada «THE HISOBCHI — o'z xizmatimiz» bloki chiqadi (faqat o'zimiz qiladigan xizmatlarda);
     rasmiy: {...} — tepada «THE HISOBCHI rasmiy hamkori» bloki (nom, izoh, izoh_ru, tg); bo'lmasa null;
     royxat: [...] — hamkorlar: nom, shahar, shahar_ru, tur, tur_ru, tg (https://t.me/...), tek (tekshirilgan), yuqori (pullik yuqori o'rin).
   Yuqori o'rinlar soni cheklangan (3 ta); talabgor ko'p bo'lsa va qolgan hamma — tartib har kuni o'zi almashadi. */
window.TH_HAMKOR = {
  "yuqori_soni": 3,
  "yonalish": {
    "buxgalteriya": {
      "nom": "Buxgalteriya",
      "nom_ru": "Бухгалтерия",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": true,
      "rasmiy": null,
      "royxat": []
    },
    "soliq-hisobotlari": {
      "nom": "Soliq hisobotlari",
      "nom_ru": "Налоговая отчётность",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": true,
      "rasmiy": null,
      "royxat": []
    },
    "huquqiy-xizmat": {
      "nom": "Huquqiy xizmat",
      "nom_ru": "Юридические услуги",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": true,
      "rasmiy": null,
      "royxat": []
    },
    "kadr-va-ish-haqi": {
      "nom": "Kadr va iş haqi",
      "nom_ru": "Кадры и зарплата",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": true,
      "rasmiy": null,
      "royxat": []
    },
    "tekshiruv-va-xulosa": {
      "nom": "Tekşiruv va xulosa",
      "nom_ru": "Проверка и заключение",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": true,
      "rasmiy": null,
      "royxat": []
    },
    "korxona-ochish": {
      "nom": "Korxona oçiş",
      "nom_ru": "Открытие компании",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": false,
      "rasmiy": null,
      "royxat": []
    },
    "intellektual-mulk": {
      "nom": "Intellektual mulk",
      "nom_ru": "Интеллектуальная собственность",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": false,
      "rasmiy": null,
      "royxat": []
    },
    "manzil-va-kovorking": {
      "nom": "Manzil va kovorking",
      "nom_ru": "Адрес и коворкинг",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": false,
      "rasmiy": null,
      "royxat": []
    },
    "bojxona-tif": {
      "nom": "Bojxona (TIF)",
      "nom_ru": "Таможня (ВЭД)",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": false,
      "rasmiy": null,
      "royxat": []
    },
    "grant-va-subsidiya": {
      "nom": "Grant va subsidiya",
      "nom_ru": "Гранты и субсидии",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": false,
      "rasmiy": null,
      "royxat": []
    },
    "ozini-band-qilgan": {
      "nom": "Özini band qilgan",
      "nom_ru": "Самозанятые",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": false,
      "rasmiy": null,
      "royxat": []
    },
    "onlayn-yurist": {
      "nom": "Onlayn yurist",
      "nom_ru": "Онлайн-юрист",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": false,
      "rasmiy": null,
      "royxat": []
    },
    "ruxsatnomalar": {
      "nom": "Ruxsatnomalar",
      "nom_ru": "Разрешения",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": false,
      "rasmiy": null,
      "royxat": []
    },
    "tenderlar": {
      "nom": "Tenderlar",
      "nom_ru": "Тендеры",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": false,
      "rasmiy": null,
      "royxat": []
    }
  }
};

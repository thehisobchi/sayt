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
      "nom": "Buxgalteriya", "nom_ru": "Бухгалтерия",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.", "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": true, "rasmiy": null, "royxat": []
    },
    "bojxona": {
      "nom": "Bojxona (TIF)", "nom_ru": "Таможня (ВЭД)",
      "izoh": "Deklarantni özingiz tanlang va töğridan-töğri kelişing.", "izoh_ru": "Выберите декларанта сами и договоритесь напрямую.",
      "oz": false, "rasmiy": null, "royxat": []
    }
  }
};

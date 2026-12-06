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
      "tavsif": "Korxonangiz hisobini boşidan oxirigaça yuritamiz: birlamçi hujjatlar, provodkalar, balans.",
      "tavsif_ru": "Ведём учёт компании от начала до конца: первичные документы, проводки, баланс.",
      "rasmiy": null,
      "royxat": []
    },
    "soliq-hisobotlari": {
      "nom": "Soliq hisobotlari",
      "nom_ru": "Налоговая отчётность",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": true,
      "tavsif": "Barça soliq hisobotlarini öz vaqtida tayyorlab topşiramiz. Muddat va jarima haqida öylamaysiz.",
      "tavsif_ru": "Готовим и сдаём все налоговые отчёты в срок. Вам не нужно думать о сроках и штрафах.",
      "rasmiy": null,
      "royxat": []
    },
    "huquqiy-xizmat": {
      "nom": "Huquqiy xizmat",
      "nom_ru": "Юридические услуги",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": true,
      "tavsif": "Şartnoma, nizom, buyruq va boşqa hujjatlarni tayyorlaymiz, biznes böyiça yuridik maslahat beramiz.",
      "tavsif_ru": "Готовим договоры, уставы, приказы и другие документы, консультируем по вопросам бизнеса.",
      "rasmiy": null,
      "royxat": []
    },
    "kadr-va-ish-haqi": {
      "nom": "Kadr va iş haqi",
      "nom_ru": "Кадры и зарплата",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": true,
      "tavsif": "Işga qabul, böşatiş, ta’til buyruqlari, mehnat şartnomalari va oylik hisob-kitobini yuritamiz.",
      "tavsif_ru": "Ведём приём, увольнение, приказы об отпусках, трудовые договоры и расчёт заработной платы.",
      "rasmiy": null,
      "royxat": []
    },
    "tekshiruv-va-xulosa": {
      "nom": "Tekşiruv va xulosa",
      "nom_ru": "Проверка и заключение",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": true,
      "tavsif": "Korxona hujjatlari va hisobini tekşirib, xatolar va xavflar böyiça yozma xulosa beramiz.",
      "tavsif_ru": "Проверяем документы и учёт компании, даём письменное заключение об ошибках и рисках.",
      "rasmiy": null,
      "royxat": []
    },
    "korxona-ochish": {
      "nom": "Korxona oçiş",
      "nom_ru": "Открытие компании",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": false,
      "tavsif": "Yangi tadbirkorni YaTT yoki MChJ sifatida röyxatdan ötkazamiz: korxona nomi böş yoki bandligini tekşirib, nomni oldindan zaxiraga olib beramiz.",
      "tavsif_ru": "Регистрируем нового предпринимателя как ИП или ООО: проверяем, свободно ли название компании, и заранее резервируем его.",
      "rasmiy": null,
      "royxat": []
    },
    "intellektual-mulk": {
      "nom": "Intellektual mulk",
      "nom_ru": "Интеллектуальная собственность",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": false,
      "tavsif": "Brendingiz va nomingizni himoyalaymiz: nom band emasligini tekşiramiz, tovar belgisini röyxatdan ötkazamiz va muddatlarini kuzatib boramiz.",
      "tavsif_ru": "Защищаем ваш бренд и название: проверяем, свободно ли имя, регистрируем товарный знак и следим за сроками.",
      "rasmiy": null,
      "royxat": []
    },
    "manzil-va-kovorking": {
      "nom": "Manzil va kovorking",
      "nom_ru": "Адрес и коворкинг",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": false,
      "tavsif": "Yangi korxonaga yuridik manzil va kerak bölsa iş joyi.",
      "tavsif_ru": "Юридический адрес и, при необходимости, рабочее место для новой компании.",
      "rasmiy": null,
      "royxat": []
    },
    "bojxona-tif": {
      "nom": "Bojxona (TIF)",
      "nom_ru": "Таможня (ВЭД)",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": false,
      "tavsif": "Import va eksport uçun bojxona deklaratsiyalari va taşqi savdo hujjatlari.",
      "tavsif_ru": "Таможенные декларации и внешнеторговые документы для импорта и экспорта.",
      "rasmiy": null,
      "royxat": []
    },
    "grant-va-subsidiya": {
      "nom": "Grant va subsidiya",
      "nom_ru": "Гранты и субсидии",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": false,
      "tavsif": "Davlat imtiyozlari, subsidiya, imtiyozli kredit va grantlarni topib, hujjatlarini tayyorlaymiz.",
      "tavsif_ru": "Находим государственные льготы, субсидии, льготные кредиты и гранты, готовим документы.",
      "rasmiy": null,
      "royxat": []
    },
    "ozini-band-qilgan": {
      "nom": "Özini band qilgan",
      "nom_ru": "Самозанятые",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": false,
      "tavsif": "Hunarmand, usta, repetitor va frilanserlarni röyxatdan ötkazamiz, soliq va daromad hisobini soddalaştiramiz.",
      "tavsif_ru": "Регистрируем ремесленников, мастеров, репетиторов и фрилансеров, упрощаем учёт налогов и доходов.",
      "rasmiy": null,
      "royxat": []
    },
    "onlayn-yurist": {
      "nom": "Onlayn yurist",
      "nom_ru": "Онлайн-юрист",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": false,
      "tavsif": "Meros, oila, mehnat nizosi kabi masalalarda onlayn yuridik maslahat.",
      "tavsif_ru": "Онлайн-консультации по наследству, семейным и трудовым спорам.",
      "rasmiy": null,
      "royxat": []
    },
    "ruxsatnomalar": {
      "nom": "Ruxsatnomalar",
      "nom_ru": "Разрешения",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": false,
      "tavsif": "Litsenziya va sertifikat olişda hujjat tayyorlaş va kuzatib boriş.",
      "tavsif_ru": "Подготовка документов и сопровождение при получении лицензий и сертификатов.",
      "rasmiy": null,
      "royxat": []
    },
    "tenderlar": {
      "nom": "Tenderlar",
      "nom_ru": "Тендеры",
      "izoh": "Mutaxassisni özingiz tanlang va töğridan-töğri kelişing.",
      "izoh_ru": "Выберите специалиста сами и договоритесь напрямую.",
      "oz": false,
      "tavsif": "Davlat xaridlari va tenderlarni kuzatamiz, mosini topib, ariza va hujjatlarni tayyorlaymiz.",
      "tavsif_ru": "Отслеживаем госзакупки и тендеры, подбираем подходящие, готовим заявки и документы.",
      "rasmiy": null,
      "royxat": []
    }
  }
};

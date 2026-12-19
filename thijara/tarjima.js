// THIjara — rus tili. Interfeys matni (text node, placeholder, title) yuklanganda va özgarganda ruschaga ögiriladi.
// Kalitlar yangi alifboda (ö, ğ, ş, ç) yozilgan; sahifadagi matn ham avval şu shaklga keltirilib qidiriladi.
// Foydalanuvçi kiritgan matnlar (data-asl) özgarmaydi. Til: localStorage 'thijaraTil' = 'ru' | 'uz'.
(function () {
  'use strict';
  // Tillar: uz — özbek (yangi lotin, standart), lotin — özbek (rasmiy lotin), kiril — özbek (kirill), ru — rus
  var til; try { til = localStorage.getItem('thijaraTil') || 'uz'; } catch (e) { til = 'uz'; }
  // Saytdan kelganda (?til=ru|lotin|kiril|uz) — birinchi ochilişda shu til tanlanadi
  try { var qt = new URLSearchParams(location.search).get('til'); if (qt && ['uz', 'lotin', 'kiril', 'ru'].indexOf(qt) >= 0 && !localStorage.getItem('thijaraTil')) { localStorage.setItem('thijaraTil', qt); til = qt; } } catch (e) {}
  if (['uz', 'lotin', 'kiril', 'ru'].indexOf(til) < 0) til = 'uz';
  window.THtil = til;
  document.documentElement.lang = til === 'ru' ? 'ru' : til === 'kiril' ? 'uz-Cyrl' : 'uz';
  // Yangi lotin -> rasmiy lotin (oʻ, gʻ, sh, ch)
  function rasmiy(s) { return s.replace(/Ş(?=[A-ZÖĞŞÇ])/g, 'SH').replace(/Ç(?=[A-ZÖĞŞÇ])/g, 'CH').replace(/ö/g, 'oʻ').replace(/Ö/g, 'Oʻ').replace(/ğ/g, 'gʻ').replace(/Ğ/g, 'Gʻ').replace(/ş/g, 'sh').replace(/Ş/g, 'Sh').replace(/ç/g, 'ch').replace(/Ç/g, 'Ch').replace(/([oOgG])['‘’`]/g, '$1ʻ'); }
  // Rasmiy lotin -> kirill
  var ISTISNO = { THIjara: 1, THIJARA: 1, Word: 1, Excel: 1, Telegram: 1, SMS: 1, IMEI: 1, VIN: 1, QR: 1, THOffice: 1, PDF: 1, Internet: 0 };
  function kirSoz(w) {
    if (ISTISNO[w]) return w;
    var ap = w.match(/^([A-Za-z]+)['’](.+)$/); if (ap && ISTISNO[ap[1]]) return ap[1] + '\'' + kirSoz(ap[2]);
    var katta = w.length > 1 && w === w.toUpperCase(), r = '', unli = 'aeiouAEIOUўЎ', L = w;
    var M2 = { 'oʻ': 'ў', 'Oʻ': 'Ў', 'gʻ': 'ғ', 'Gʻ': 'Ғ', sh: 'ш', Sh: 'Ш', SH: 'Ш', ch: 'ч', Ch: 'Ч', CH: 'Ч', yo: 'ё', Yo: 'Ё', YO: 'Ё', yu: 'ю', Yu: 'Ю', YU: 'Ю', ya: 'я', Ya: 'Я', YA: 'Я', ye: 'е', Ye: 'Е', YE: 'Е' };
    var M1 = { a: 'а', b: 'б', d: 'д', f: 'ф', g: 'г', h: 'ҳ', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'қ', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', x: 'х', y: 'й', z: 'з', c: 'с', w: 'в' };
    for (var i = 0; i < L.length; i++) {
      var d = L.substr(i, 2);
      if (d.toLowerCase() === 'ye' && i > 0 && /[bcdfghjklmnpqrstvxzBCDFGHJKLMNPQRSTVXZ]/.test(L[i - 1])) { r += d[0] === 'Y' ? 'ЪЕ' : 'ъе'; i++; continue; }   // obyekt -> объект
      if ((d.toLowerCase() === 'yu' || d.toLowerCase() === 'ya') && i > 0 && /[bcdfgjklmnprstvzBCDFGJKLMNPRSTVZ]/.test(L[i - 1])) { r += (d[0] === 'Y' ? 'Ь' : 'ь') + M2[d.toLowerCase()]; i++; continue; }   // kompyuter -> компьютер
      if (M2[d] && !(d.toLowerCase() === 'yo' && L[i + 2] === 'ʻ')) { r += M2[d]; i++; continue; }
      var c = L[i], lc = c.toLowerCase();
      if (lc === 'e') { var bosh = i === 0 || unli.indexOf(L[i - 1]) >= 0; var e = bosh ? 'э' : 'е'; r += c === lc ? e : e.toUpperCase(); continue; }
      if (c === 'ʻ' || c === '\'' || c === '’') { r += 'ъ'; continue; }
      if (M1[lc]) { r += c === lc ? M1[lc] : M1[lc].toUpperCase(); continue; }
      r += c;
    }
    return katta ? r.toUpperCase() : r;
  }
  function kiril(s) { return rasmiy(s).replace(/[A-Za-zʻ]+(?:['’][A-Za-zʻ]+)*/g, kirSoz); }
  window.THyozuv = til === 'kiril' ? kiril : til === 'lotin' ? rasmiy : null;   // Word hujjatlar uchun
  if (til === 'uz') { try { localStorage.removeItem('thAlifbo'); } catch (e) {} return; }
  try { localStorage.setItem('thAlifbo', 'eski'); } catch (e) {}   // yangi lotin ögirgichi bu tillarda kerak emas

  function N(s) { return s.replace(/o['‘ʻ’`]/g, 'ö').replace(/O['‘ʻ’`]/g, 'Ö').replace(/g['‘ʻ’`]/g, 'ğ').replace(/G['‘ʻ’`]/g, 'Ğ').replace(/sh/g, 'ş').replace(/Sh/g, 'Ş').replace(/SH/g, 'Ş').replace(/ch/g, 'ç').replace(/Ch/g, 'Ç'); }

  // To'liq iboralar (aniq moslik)
  var D = {
    'Boş sahifa': 'Главная', 'Obyektlar': 'Объекты', 'Şartnomalar': 'Договоры', 'Şaxslar': 'Контрагенты', 'Hisobotlar': 'Отчёты', 'Sozlamalar': 'Настройки', '+ Yangi': '+ Создать',
    'Bugungi holat': 'Состояние на сегодня', 'Menga qarzlar (muddati ötgan)': 'Долги мне (просроченные)', 'Bu oy kutilgan kirim': 'Ожидается в этом месяце', 'jadval böyiça': 'по графику',
    'Bu oy tuşgan kirim': 'Поступило в этом месяце', 'kelgan tölovlar': 'полученные платежи', 'Men tölaşim kerak': 'Мне нужно оплатить',
    'Hali obyekt yöq. Avval ijaraga beradigan yoki olgan obyektingizni qöşing (avtomobil, kvartira, bino, texnika…), keyin şartnoma tuzing.': 'Объектов пока нет. Сначала добавьте объект, который сдаёте или арендуете (автомобиль, квартира, здание, техника…), затем оформите договор.',
    'Obyekt qöşiş': 'Добавить объект', 'Muddati ötgan tölovlar — kim qança berişi kerak': 'Просроченные платежи — кто сколько должен', '7 kun içida tölanadiganlar': 'Платежи в ближайшие 7 дней',
    'Men tölaşim kerak (men olganlar)': 'Мне нужно оплатить (арендую я)', 'Suğurta va texnik körik muddatlari (30 kun içida)': 'Сроки страховки и техосмотра (в течение 30 дней)',
    'Nima': 'Что', 'Muddati': 'Срок', 'Yaqinlaşmoqda': 'Приближается', '30 kun içida tugaydigan şartnomalar': 'Договоры, истекающие в течение 30 дней',
    'Şartnoma': 'Договор', 'Tomon': 'Сторона', 'Tugaşi': 'Окончание', 'şaxs yöq': 'нет контрагента', 'Hozirça yöq.': 'Пока нет.', 'Telefon': 'Телефон', 'Keyingi tölov': 'Следующий платёж',
    'Qarz': 'Долг', 'Keçikiş': 'Просрочка', 'tölangan': 'оплачено', 'Tölov': 'Платёж', 'Eslatma': 'Напоминание', 'Hammasi': 'Все', '+ Obyekt': '+ Объект', 'Obyekt topilmadi.': 'Объект не найден.',
    'Obyekt': 'Объект', 'Turi': 'Тип', 'Egasi': 'Владелец', 'Holati': 'Статус', 'Kimda': 'У кого', 'Ijarada': 'В аренде', 'Böş': 'Свободен', 'heç kimda emas': 'ни у кого', '← Obyektlar': '← Объекты',
    '+ Şartnoma': '+ Договор', 'Tahrirlaş': 'Изменить', '+ Bölak (subijara)': '+ Часть (субаренда)', 'Öçiriş': 'Удалить', 'kiritilmagan': 'не указано', 'Qiymati': 'Стоимость', 'Asosiy obyekt': 'Основной объект',
    'Kirim (tölovlar)': 'Приход (платежи)', 'men berganlar böyiça': 'по сданным мной', 'Çiqim (ijara haqi)': 'Расход (арендная плата)', 'men olganlar böyiça': 'по арендованным мной', 'Xarajatlar': 'Затраты',
    'ta\'mir, suğurta va boşqa': 'ремонт, страховка и прочее', 'Natija': 'Результат', 'kirim − çiqim − xarajat': 'приход − расход − затраты', 'Şartnoma yöq.': 'Договоров нет.', 'Bölaklar (subijara)': 'Части (субаренда)', 'Bölak': 'Часть',
    'Kommunal, jarimalar va boşqa hisoblar': 'Коммунальные, штрафы и прочие счета', '+ Hisob': '+ Счёт', '+ Xarajat': '+ Затраты', 'ega hisobidan': 'за счёт владельца', 'Xarajat kiritilmagan.': 'Расходы не внесены.',
    'Kiritilmagan. Svet, gaz, suv hisoblari yoki YHXX jarimasini qöşsangiz, kim tölaşi kerakligi bilan boş sahifada çiqib turadi.': 'Не внесено. Добавьте счета за свет, газ, воду или штраф ГАИ — они появятся на главной с указанием, кто платит.',
    'Sana': 'Дата', 'Izoh': 'Примечание', 'Summa': 'Сумма', 'Raqam': 'Номер', 'Oylik': 'Ежемесячно', 'Yakunlangan': 'Завершён', 'Bekor qilingan': 'Отменён', 'Qarzdor': 'Должник', 'Faol': 'Активен',
    'men berdim': 'сдал я', 'men oldim': 'арендую я', 'Vikup': 'Выкуп', 'Ijara': 'Аренда', 'hammasi tölangan': 'всё оплачено', 'Men berganlar': 'Сдаю я', 'Men olganlar': 'Арендую я', 'Şartnoma topilmadi.': 'Договор не найден.',
    '← Şartnomalar': '← Договоры', '+ Tölov': '+ Платёж', '+ Dalolatnoma': '+ Акт', 'Yakunlaş': 'Завершить', 'Uzaytiriş': 'Продлить', 'Çegirma': 'Скидка', 'Egalikka ötkaziş dalolatnomasi': 'Акт передачи в собственность',
    'Qayta faollaştiriş': 'Активировать снова', 'Şartnoma (Word)': 'Договор (Word)', 'Soliştiriş dalolatnomasi': 'Акт сверки', 'Çop etiş': 'Печать', 'Yönaliş': 'Направление', 'Men ijaraga berdim': 'Я сдал в аренду',
    'Men ijaraga oldim': 'Я арендую', 'Ijaraçi': 'Арендатор', 'Ijaraga beruvçi': 'Арендодатель', 'Vikup (ijara keyin egalikka ötadi)': 'Выкуп (аренда с переходом в собственность)', 'Şartnoma sanasi': 'Дата договора',
    'Tölov kuni': 'День оплаты', 'Muddat': 'Срок', 'Narxi': 'Цена', 'Boşlanğiç tölov': 'Первоначальный взнос', 'Ustama': 'Наценка', 'Jami jadval böyiça': 'Итого по графику', 'Tölangan': 'Оплачено', 'Qolgan': 'Остаток',
    'Muddati ötgan qarz': 'Просроченный долг', 'Ortiqça tölangan (avans)': 'Переплата (аванс)', 'Çegirma (beruvçi ixtiyori bilan)': 'Скидка (по решению арендодателя)', 'Köriniş': 'Видимость', 'Tölov jadvali': 'График платежей',
    'Qoldi': 'Осталось', 'Tölovlar': 'Платежи', 'Usul': 'Способ', 'naqd': 'наличные', 'karta': 'карта', 'bank ötkazmasi': 'банковский перевод', 'elektron hamyon': 'электронный кошелёк', 'boşqa': 'другое', 'Kvitansiya': 'Квитанция',
    'Hali tölov kelmagan.': 'Платежей пока нет.', 'Garov puli (zalog)': 'Залог', 'Olingan': 'Получено', 'Uşlab qolingan': 'Удержано', 'Qaytarilgan': 'Возвращено', 'Qoldiq': 'Остаток', 'Uşlab qoliş': 'Удержать', 'Qaytariş': 'Вернуть',
    'Topşiriş-qabul dalolatnomalari': 'Акты приёма-передачи', 'Qaytarib olindi': 'Возвращён', 'Topşirildi': 'Передан', 'Dalolatnoma (Word)': 'Акт (Word)',
    'Dalolatnoma yöq. Obyektni berişda va qaytarib olişda holatini rasmlar bilan qayd eting — nizo çiqsa, dalil böladi.': 'Актов нет. При передаче и возврате фиксируйте состояние объекта с фото — при споре это будет доказательством.',
    '+ Şaxs': '+ Контрагент', 'Hali heç kim kiritilmagan. Ijaraçilar, ijaraga beruvçilar va siz boşqaradigan obyektlarning egalari şu yerda turadi.': 'Пока никого нет. Здесь будут арендаторы, арендодатели и владельцы объектов, которыми вы управляете.',
    'F.I.Ş. / nomi': 'Ф.И.О. / название', 'Kimligi': 'Роль', 'Menga qarzi': 'Долг мне', 'ijaraçi': 'арендатор', 'ijaraga beruvçi': 'арендодатель', 'ega (men boşqaraman)': 'владелец (управляю я)', 'boğlanmagan': 'не связан',
    'Şaxs topilmadi.': 'Контрагент не найден.', '← Şaxslar': '← Контрагенты', 'Qöşimça telefon': 'Доп. телефон', 'JŞŞIR / STIR': 'ПИНФЛ / ИНН', 'Pasport': 'Паспорт', 'Manzil': 'Адрес', 'Iç izoh (faqat sizga körinadi)': 'Внутреннее примечание (видно только вам)',
    '+ Egaga ötkazma': '+ Перечисление владельцу', 'Ijaraçilardan yiğildi': 'Собрано с арендаторов', 'Mening komissiyam': 'Моя комиссия', 'Ega hisobidan xarajatlar': 'Расходы за счёт владельца', 'Egaga ötkazildi': 'Перечислено владельцу',
    'Egaga berilişi kerak': 'К выплате владельцу', 'Ötkazma sanasi': 'Дата перечисления', 'Excel\'ga çiqariş': 'Выгрузить в Excel', 'Subijara foydasi (oylik)': 'Доход от субаренды (в месяц)', 'Bölaklar': 'Части', 'Ijarada ': 'В аренде',
    'Men tölayman': 'Плачу я', 'Menga tölaşadi': 'Платят мне', 'Farqi': 'Разница', 'Farq musbat bölsa — öz qismingiz tekinga tuşadi va ustiga foyda qoladi.': 'Если разница положительная — ваша часть обходится бесплатно и остаётся прибыль.',
    'Subijara yöq. Olgan obyektingizni bölaklarga ajratib berganingizda (obyekt kartasida «+ Bölak») şu yerda hisob çiqadi.': 'Субаренды нет. Когда разделите арендованный объект на части (в карточке объекта «+ Часть»), расчёт появится здесь.',
    'Boşqaruvdagi obyektlar egalari bilan hisob': 'Расчёты с владельцами объектов в управлении', 'Ega': 'Владелец', 'Yiğildi': 'Собрано', 'Komissiya': 'Комиссия', 'Xarajat': 'Затраты', 'Ötkazildi': 'Перечислено', 'Berilişi kerak': 'К выплате',
    'Boşqa odamlarning obyektlarini boşqarmayapsiz. Obyekt qöşişda «Egasi» qatorida boşqa şaxsni tanlasangiz, şu hisobot çiqadi.': 'Вы не управляете чужими объектами. Если при добавлении объекта выбрать другого владельца, здесь появится отчёт.',
    'Obyektlar böyiça natija': 'Результат по объектам', 'Kirim': 'Приход', 'Çiqim': 'Расход', 'Obyekt yöq.': 'Объектов нет.',
    'Ismingiz yoki korxona nomi (boş sahifada körinadi)': 'Ваше имя или название компании (видно на главной)', 'F.I.Ş. yoki korxona nomi': 'Ф.И.О. или название компании', 'JŞŞIR yoki STIR': 'ПИНФЛ или ИНН', 'Pasport seriya va raqami': 'Серия и номер паспорта',
    'Şartnoma tuziladigan şahar': 'Город заключения договора', 'Vikupda standart yaxlitlaş qadami': 'Шаг округления при выкупе', 'Qaysi yönalişlar bilan işlaysiz? Keraksizlari yaşiriladi (ma\'lumotlar öçmaydi).': 'С какими направлениями работаете? Ненужные скрываются (данные не удаляются).',
    'Mening rekvizitlarim — Word şartnoma va dalolatnomalarda «Ijaraga beruvçi» yoki «Ijaraçi» sifatida yoziladi:': 'Мои реквизиты — указываются в договорах и актах Word как «Арендодатель» или «Арендатор»:',
    'Zaxira nusxa': 'Резервная копия', 'Zaxira nusxa oliş': 'Сделать резервную копию', 'Zaxiradan tiklaş': 'Восстановить из копии', 'Tasdiqlang': 'Подтвердите', 'Ha, öçiriş': 'Да, удалить', 'tanlang…': 'выберите…', '+ Yangi şaxs qöşiş': '+ Новый контрагент',
    'Obyektni tahrirlaş': 'Изменить объект', 'Yangi obyekt': 'Новый объект', 'Qisqa nomi (ixtiyoriy)': 'Краткое название (необязательно)', 'Men (öz obyektim)': 'Я (мой объект)', 'Mening komissiyam (boşqaruv haqi), %': 'Моя комиссия (за управление), %',
    'Qiymati (ixtiyoriy)': 'Стоимость (необязательно)', 'Şaxsni tahrirlaş': 'Изменить контрагента', 'Yangi şaxs': 'Новый контрагент', 'Avval obyekt qöşing': 'Сначала добавьте объект', 'Yangi şartnoma': 'Новый договор',
    'Bu şartnoma böyiça tölovlar bor. Jadvalni özgartirsangiz, tölovlar yangi jadvalga qaytadan taqsimlanadi.': 'По договору есть платежи. При изменении графика они будут заново распределены.',
    'Men ijaraga beraman': 'Я сдаю в аренду', 'Men ijaraga olaman': 'Я арендую', 'Ijara (oddiy)': 'Аренда (обычная)', 'Ijara boşlanadigan sana': 'Дата начала аренды', 'Tölov kuni (oyning neçançi sanasi)': 'День оплаты (число месяца)',
    'Ijara davri': 'Период аренды', 'Haftalik': 'Еженедельно', 'Kunlik': 'Посуточно', 'Bir davr uçun ijara haqi': 'Плата за один период', 'Har davr uçun tölov davr boşida (oldindan) olinadi': 'Оплата берётся в начале каждого периода (предоплата)',
    'Butun muddat uçun bir martada, boşlanişida tölanadi': 'Оплата за весь срок разом, в начале', 'Narxi (tan narxi)': 'Цена (себестоимость)', 'Ustama (foyda) qanday belgilanadi': 'Как определяется наценка (прибыль)', 'Qoldiqqa nisbatan, %': 'От остатка, %', 'Tölov qiliş': 'Оплатить', 'Tölovni tahrirlaş': 'Изменить платёж', 'tahrirlangan': 'изменён', 'Tölov eng eski tölanmagan oydan boşlab yopiladi: kam berilsa — qolgani «Qoldi»da minus bilan turadi, köp berilsa — ortiği keyingi oyga ötadi.': 'Оплата закрывает самый ранний неоплаченный месяц: если заплатили меньше — остаток виден в «Осталось» с минусом, если больше — излишек переходит на следующий месяц.', 'Aniq summa': 'Точная сумма', 'Necha baravar qaytadi (masalan 1,25)': 'Во сколько раз вернётся (например 1,25)', 'Necha baravar (qoldiq × son)': 'Во сколько раз (остаток × число)', 'Ustama, %': 'Наценка, %', 'Ustama summasi': 'Сумма наценки',
    'Yaxlitlaş': 'Округление', 'yaxlitlanmaydi': 'без округления', 'Qoldiq qaysi oyga': 'Остаток на какой месяц', 'Oxirgi oyga': 'На последний', 'Birinçi oyga': 'На первый', 'Boşlanğiç tölov ': 'Первоначальный взнос',
    'Boşqa egasining obyekti bölsa — kim nimani köradi:': 'Если объект чужой — кто что видит:', 'Ega ijaraçining ismi va telefonini köradi': 'Владелец видит имя и телефон арендатора', 'Ijaraçi egani köradi': 'Арендатор видит владельца',
    'Garov puli (zalog) ': 'Залог', 'Bekor qiliş': 'Отмена', 'Saqlaş': 'Сохранить', 'Naqd': 'Наличные', 'Karta': 'Карта', 'Bank ötkazmasi': 'Банковский перевод', 'Elektron hamyon (QR, ilova)': 'Электронный кошелёк (QR, приложение)', 'Boşqa': 'Другое',
    'Qabul qiliş': 'Принять', 'Topşiriş-qabul dalolatnomasi': 'Акт приёма-передачи', 'Nima böldi': 'Что произошло', 'Obyekt topşirildi': 'Объект передан', 'Obyekt qaytarib olindi': 'Объект возвращён', 'Yurgan masofa (km)': 'Пробег (км)',
    'Hisoblagiçlar körsatkiçi (svet, gaz, suv)': 'Показания счётчиков (свет, газ, вода)', 'Holati, kamçiliklar, topşirilgan narsalar (kalit, hujjat…)': 'Состояние, недостатки, переданные вещи (ключи, документы…)', 'Rasmlar': 'Фото',
    'Nima qöşamiz?': 'Что добавить?', 'Şaxs': 'Контрагент', 'Yopiş': 'Закрыть', 'Saqlandi': 'Сохранено', 'Öçirildi': 'Удалено', 'Xarajat qöşiş': 'Добавить затраты', 'Ta\'mir': 'Ремонт', 'Suğurta': 'Страховка', 'Texnik körik': 'Техосмотр',
    'Kommunal': 'Коммунальные', 'Soliq': 'Налог', 'Jarima': 'Штраф', 'Ega hisobidan (boşqaruvdagi obyekt — egaga beriladigan summadan ayriladi)': 'За счёт владельца (объект в управлении — вычитается из суммы к выплате)',
    'Summani kiriting': 'Введите сумму', 'Xarajat qöşildi': 'Расход добавлен', 'Xarajat öçirilsinmi?': 'Удалить расход?', 'F.I.Ş. ni kiriting': 'Введите Ф.И.О.', 'Bu şaxsning şartnomalari yoki obyektlari bor — avval ularni öçiring': 'У контрагента есть договоры или объекты — сначала удалите их',
    'Şaxs öçirilsinmi?': 'Удалить контрагента?', 'Ötkazma qöşildi': 'Перечисление добавлено', 'Ötkazma öçirilsinmi?': 'Удалить перечисление?', 'Obyektni tanlang': 'Выберите объект', 'Ijaraga beruvçini tanlang': 'Выберите арендодателя', 'Ijaraçini tanlang': 'Выберите арендатора',
    'Oylik ijara haqini kiriting': 'Введите арендную плату', 'Narxini kiriting': 'Введите цену', 'Şartnomani yakunlaş': 'Завершить договор', 'Jadval töliq tölangan.': 'График оплачен полностью.', 'Yakunlandi': 'Завершено', 'Faollaştirildi': 'Активировано',
    'Tölov öçirilsinmi?': 'Удалить платёж?', 'Sababi (ta\'mir, jarima, qarz…)': 'Причина (ремонт, штраф, долг…)', 'Dalolatnoma saqlandi': 'Акт сохранён', 'Dalolatnoma va uning rasmlari öçirilsinmi?': 'Удалить акт и его фото?',
    'Tölangan deb belgilandi': 'Отмечено как оплачено', 'Tölanmagan holatga qaytarildi': 'Возвращено в неоплаченные', 'Hisob öçirilsinmi?': 'Удалить счёт?', 'Matnni özgartiriş mumkin. Yuborişni özingiz tanlaysiz.': 'Текст можно изменить. Способ отправки выбираете сами.',
    'Nusxalaş': 'Копировать', 'Telegram\'da yuboriş': 'Отправить в Telegram', 'Nusxalandi': 'Скопировано', 'Rasm öçirilsinmi?': 'Удалить фото?', 'Muddatni kiriting': 'Введите срок', 'Narxni kiriting': 'Введите цену',
    'Çegirma summasi': 'Сумма скидки', 'Sababi': 'Причина', 'Muddatidan oldin tölagani uçun': 'За досрочную оплату', 'Çegirma beriş': 'Дать скидку', 'Zaxira fayli yuklab olindi': 'Файл резервной копии скачан',
    'Hozirgi ma\'lumotlar zaxira fayldagilar bilan almaştiriladi. Davom etamizmi?': 'Текущие данные будут заменены данными из копии. Продолжить?', 'Zaxiradan tiklandi': 'Восстановлено из копии', 'Ha, tiklaş': 'Да, восстановить',
    'Uzaytiriş ': 'Продлить', 'Tölangan ': 'Оплачено', 'Tölanmagan': 'Не оплачено', 'Muddati ötgan': 'Просрочено', 'Tölandi': 'Оплачено', 'Hisobni tahrirlaş': 'Изменить счёт', 'Kommunal, jarima yoki boşqa hisob': 'Коммунальный, штраф или другой счёт',
    'Hisob (qaror) sanasi': 'Дата счёта (постановления)', 'Tölaş muddati (ixtiyoriy)': 'Срок оплаты (необязательно)', 'Davr (masalan: noyabr 2026) yoki qaror raqami': 'Период (например: ноябрь 2026) или номер постановления', 'Kim tölaydi': 'Кто платит',
    'Obyekt egasi': 'Владелец объекта', 'Izoh (hisoblagiç körsatkiçi, jarima joyi va h.k.)': 'Примечание (показания, место штрафа и т.п.)', 'Men': 'Я', 'Ijaraçi ': 'Арендатор',
    'Elektr energiya': 'Электроэнергия', 'Gaz': 'Газ', 'Suv': 'Вода', 'Issiqlik va issiq suv': 'Отопление и горячая вода', 'Çiqindi': 'Вывоз мусора', 'Internet': 'Интернет', 'Jarima (YHXX)': 'Штраф (ГАИ)', 'Avtoturargoh': 'Парковка', 'Mol-mulk soliği': 'Налог на имущество',
    'Kutilmoqda': 'Ожидается', 'Keçikkan': 'Просрочен', 'Qisman tölangan': 'Оплачен частично', 'Qisman, keçikkan': 'Частично, просрочен', 'öçirilgan şaxs': 'удалённый контрагент', 'öçirilgan obyekt': 'удалённый объект', 'sanasiz': 'без даты',
    'Transport': 'Транспорт', 'Turar joy': 'Жильё', 'Noturar joy va yer': 'Нежилые помещения и земля', 'Texnika va buyumlar': 'Техника и вещи', 'Davlat raqami': 'Госномер', 'Marka va model': 'Марка и модель', 'Işlab çiqarilgan yili': 'Год выпуска',
    'Rangi': 'Цвет', 'Texpasport raqami': 'Номер техпаспорта', 'Kuzov (VIN) raqami': 'Номер кузова (VIN)', 'Suğurta amal qiliş muddati': 'Срок действия страховки', 'Texnik körik muddati': 'Срок техосмотра', 'Kadastr raqami': 'Кадастровый номер',
    'Maydoni, m²': 'Площадь, м²', 'Model yoki tavsif': 'Модель или описание', 'Seriya / inventar raqami': 'Серийный / инвентарный номер', 'Soni (dona, komplekt)': 'Количество (шт., комплект)', 'Yengil avtomobil': 'Легковой автомобиль',
    'Yuk avtomobili, avtobus': 'Грузовик, автобус', 'Mototsikl, skuter, velosiped': 'Мотоцикл, скутер, велосипед', 'Davlat raqami (bölsa)': 'Госномер (если есть)', 'Rama / seriya raqami': 'Номер рамы / серийный', 'Maxsus texnika (ekskavator, kran, traktor)': 'Спецтехника (экскаватор, кран, трактор)',
    'Motosoat körsatkiçi': 'Моточасы', 'Kvartira': 'Квартира', 'Xonalar soni': 'Количество комнат', 'Qavati': 'Этаж', 'Hovli uy': 'Частный дом', 'Xona yoki yotoqxonada joy': 'Комната или место в общежитии', 'Xona / öringiz raqami': 'Номер комнаты / места',
    'Daça, dam oliş uyi': 'Дача, дом отдыха', 'Ofis': 'Офис', 'Dökon, savdo joyi, rasta': 'Магазин, торговое место', 'Faoliyat turi': 'Вид деятельности', 'Ombor, işlab çiqariş binosi': 'Склад, производство', 'Garaj, avtoturargoh joyi': 'Гараж, парковочное место',
    'Joy raqami': 'Номер места', 'Yer uçastkasi': 'Земельный участок', 'Yerdan foydalaniş maqsadi': 'Назначение земли', 'Boşqa noturar bino': 'Другое нежилое здание', 'Foydalaniş maqsadi': 'Назначение', 'Telefon, planşet': 'Телефон, планшет', 'Model': 'Модель',
    'Kompyuter va orgtexnika': 'Компьютеры и оргтехника', 'Maişiy texnika': 'Бытовая техника', 'Asbob-uskuna, generator': 'Инструменты, генераторы', 'Tadbir jihozlari (stol, stul, çodir, ovoz)': 'Оборудование для мероприятий (столы, стулья, шатры, звук)',
    'Kiyim, libos': 'Одежда, платья', 'Tavsif': 'Описание', 'Ölçami': 'Размер', 'Soni': 'Количество', 'Sport va bolalar buyumlari': 'Спортивные и детские товары', 'Boşqa buyum': 'Другая вещь',
    'Kommunal va jarimalar': 'Коммунальные и штрафы', 'Şartnoma sanasi ': 'Дата договора', 'Obyekt turi': 'Тип объекта', 'Boşlanişi': 'Начало', 'Jadval jami': 'Итого по графику', 'Davr / qaror': 'Период / постановление', 'Tölangan sana': 'Дата оплаты',
    'faol': 'активен', 'kirim': 'приход', 'çiqim': 'расход', 'yakunlangan': 'завершён', 'bekor': 'отменён', 'ijara': 'аренда', 'vikup': 'выкуп', 'ijarada': 'в аренде', 'böş': 'свободен', 'tölanmagan': 'не оплачено', 'Yönaliş ': 'Направление',
    'Oylar böyiça pul oqimi': 'Денежный поток по месяцам', 'Oy': 'Месяц', 'Kutilgan kirim': 'Ожидаемый приход', 'Tuşgan kirim': 'Поступило', 'Kutilgan çiqim': 'Ожидаемый расход', 'Tölangan çiqim': 'Оплачено расходов', 'Kutilgan sof natija': 'Ожидаемый итог',
    'Kutilgan summalar — şartnomalar jadvali böyiça, tuşgan va tölangan — haqiqatda kiritilgan tölovlar böyiça.': 'Ожидаемые суммы — по графикам договоров, поступившие и оплаченные — по фактически внесённым платежам.',
    'Foydalanuvçi qöllanmasi': 'Руководство пользователя',
    'THE HISOBCHI hisobi': 'Аккаунт THE HISOBCHI', 'Hisobga kiriş': 'Войти в аккаунт', 'Kabinetni oçiş': 'Открыть кабинет', 'Hisobdan çiqiş': 'Выйти из аккаунта', 'Kabinetni qayta oçiş': 'Открыть кабинет ещё раз', 'Hisobga ulandi': 'Аккаунт подключён', 'Ulaş rad etildi': 'Подключение отклонено', 'Kod muddati tugadi. Qayta urinib köring': 'Срок кода истёк. Попробуйте ещё раз', 'Serverga ulanib bölmadi. Internetni tekşiring': 'Не удалось подключиться к серверу. Проверьте интернет', 'Juda köp urinish. Birozdan söng qayta urinib köring': 'Слишком много попыток. Попробуйте чуть позже', 'Hisobdan çiqildi': 'Вы вышли из аккаунта', 'Ha, uziş': 'Да, отключить',
    'Bitta hisob — sayt va barça TH dasturlari uçun. Ulash ixtiyoriy: dastur hisobsiz ham töliq işlaydi. Ulanganda ma\'lumotlaringiz baribir şu qurilmada qoladi.': 'Один аккаунт — для сайта и всех программ TH. Подключение необязательно: программа полностью работает и без аккаунта. Ваши данные в любом случае остаются на этом устройстве.',
    'Brauzerda THE HISOBCHI kabineti oçildi. U yerda kiring va «Ruxsat beriş» tugmasini bosing. Kabinetdagi kod şu bilan bir xil bölişi kerak:': 'В браузере открылся кабинет THE HISOBCHI. Войдите и нажмите «Разрешить». Код в кабинете должен совпадать с этим:',
    'Dastur hisobdan uzilsinmi? Ma\'lumotlaringiz şu qurilmada qoladi.': 'Отключить программу от аккаунта? Ваши данные останутся на этом устройстве.',
    'Qayta oçiş': 'Открыть снова', 'Brauzer oçilmagan yoki sahifa yopilib ketgan bölsa, «Qayta oçiş»ni bosing.': 'Если браузер не открылся или страница закрылась, нажмите «Открыть снова».',
    'Kiriş': 'Войти', 'Kutilmoqda…': 'Ожидание…', 'THE HISOBCHI kabineti': 'Кабинет THE HISOBCHI', 'Çiqiş': 'Выйти', 'Hisobga kirdingiz': 'Вы вошли в аккаунт', 'Kiriş vaqti tugadi. Qayta urinib köring': 'Время входа истекло. Попробуйте ещё раз',
    'Brauzerda THE HISOBCHI oçildi. Hisobingizga kiring — dastur özi davom etadi.': 'В браузере открылся THE HISOBCHI. Войдите в аккаунт — программа продолжит сама.',
    'Ma\'lumotlaringiz şu qurilmada saqlanadi, hisobga yuborilmaydi.': 'Ваши данные хранятся на этом устройстве и не отправляются в аккаунт.',
    'Sayt boş sahifasi': 'Главная сайта', 'Kabinetim': 'Мой кабинет', 'Mutaxassislar': 'Специалисты', 'Soliq kalendari': 'Налоговый календарь', 'Kalkulyatorlar': 'Калькуляторы',
    'Til': 'Язык', 'Interfeys tili': 'Язык интерфейса', 'Oçiş': 'Открыть'
  };
  // Qisman iboralar (matn içida almaştiriladi; uzunlari oldin)
  var Q = [
    ['ta şartnoma bor — avval ularni öçiring', 'договор(ов) — сначала удалите их'], ['ta (7 kun içida va keçikkan)', '(в ближайшие 7 дней и просроченные)'], ['ta şartnoma', 'договор(ов)'],
    ['Tölanmagan kommunal va jarimalar — ijaraçilar', 'Неоплаченные коммунальные и штрафы — арендаторы'], [', men va egalar', ', я и владельцы'], ['— tölanmagan', '— не оплачено'], ['— bugungi holat', '— состояние на сегодня'],
    ['bölagi)', 'часть)'], ['(komissiya', '(комиссия'], ['har oyning', 'ежемесячно'], ['-sanasi', '-го числа'], ['Ega ijaraçini', 'Владелец арендатора'], [', ijaraçi egani', ', арендатор владельца'], ['körmaydi', 'не видит'], ['köradi', 'видит'],
    [', yurgan masofa:', ', пробег:'], [', hisoblagiç:', ', счётчик:'], ['Boşqaruv hisoboti —', 'Отчёт по управлению —'], ['obyektlari (', 'объекты ('], ['ta)', 'шт.)'], ['Barça ma\'lumot', 'Все данные хранятся'], ['kompyuteringizda', 'на вашем компьютере'],
    ['şu qurilmada', 'на этом устройстве'], ['saqlanadi. Telefon almaşsa yoki kompyuter buzilsa yöqolmasligi uçun vaqti-vaqti bilan zaxira oling.', '. Чтобы не потерять их при смене телефона или поломке компьютера, периодически делайте резервную копию.'],
    ['Oxirgi saqlaş:', 'Последнее сохранение:'], ['Yangi bölak:', 'Новая часть:'], ['Rasmlar (', 'Фото ('], ['ta, yangilari qöşiladi', 'шт., новые добавятся'], ['8 tagaça', 'до 8'], ['(egasi:', '(владелец:'], ['Şartnomani tahrirlaş:', 'Изменить договор:'],
    ['Şaxsiy ma\'lumotlarim', 'Мои данные'],
    ['Google Diskka saqlaş', 'Сохранить в Google Диск'], ['Telegramga yuboriş', 'Отправить в Telegram'], ['Bosilgan hujjat PDF bölib THE HISOBCHI boti orqali Telegram\'ingizga keladi. U yerdan ijaraçiga yoki boşqa odamga uzatişingiz mumkin.', 'Выбранный документ в PDF придёт в ваш Telegram через бота THE HISOBCHI. Оттуда его можно переслать арендатору или другому человеку.'], ['Şartnoma (PDF)', 'Договор (PDF)'], ['Grafik (PDF)', 'График (PDF)'], ['Dalolatnoma (PDF)', 'Акт (PDF)'], ['Tölov grafigi', 'График платежей'], ['Soliştiriş dalolatnomasi', 'Акт сверки'], ['Tayyorlanmoqda…', 'Готовится…'], ['PDF tayyorlab bölmadi:', 'Не удалось подготовить PDF:'], ['Qayta urinib köring', 'Попробуйте снова'],
    ['Tölov grafigi (Excel)', 'График платежей (Excel)'], ['Soliştiriş dalolatnomasi (Word)', 'Акт сверки (Word)'], ['Telegram\'ingizga yuborildi:', 'Отправлено в ваш Telegram:'], ['Fayl juda katta (5 MB dan oşmasin)', 'Файл слишком большой (не более 5 МБ)'], ['Yopiş', 'Закрыть'], ['Ma\'lumotlaringizning zaxira nusxasi hali olinmagan', 'Резервная копия ваших данных ещё не создавалась'], ['Oxirgi zaxira', 'Последняя копия создана'], ['kun oldin olingan', 'дн. назад'],
    ['Kompyuter buzilsa yoki almaşsa ma\'lumot yöqolmasligi uçun zaxira oling — bir tugma bilan.', 'Сделайте копию одной кнопкой, чтобы данные не пропали при поломке или замене компьютера.'], ['Faylga saqlaş', 'Сохранить в файл'], ['Keyinroq', 'Позже'], ['Ruxsat tugaguncha THIjara dasturi ochiq tursin.', ''], ['Google Diskdan tiklaş', 'Восстановить из Google Диска'], ['Diskka oxirgi saqlaş:', 'Последнее сохранение в Диск:'], ['Brauzerda Google ruxsatini kutyapmiz…', 'Ждём разрешения Google в браузере…'],
    ['Xohlasangiz, zaxira öz Google Diskingizga saqlanadi — kompyuter buzilsa ham ma\'lumot yöqolmaydi. THIjara Diskingizda faqat özi yaratgan', 'По желанию копия сохраняется в вашем Google Диске — данные не пропадут, даже если компьютер сломается. THIjara видит в Диске только созданный ею файл'],
    ['faylini köradi; boşqa fayllaringizga tegmaydi.', '; остальные ваши файлы не затрагиваются.'],
    ['Brauzerda Google ruxsati oçildi — ruxsat bering, keyin dastur özi davom etadi', 'В браузере открылось окно Google — разрешите доступ, программа продолжит сама'],
    ['Google Diskka saqlanmoqda…', 'Сохраняется в Google Диск…'], ['Zaxira Google Diskingizga saqlandi:', 'Копия сохранена в Google Диск:'], ['Google Diskdagi zaxiradan tiklandi', 'Восстановлено из копии в Google Диске'],
    ['Google ruxsati eskirdi — tugmani qayta bosing', 'Разрешение Google истекло — нажмите кнопку снова'], ['Google ruxsati olinmadi', 'Разрешение Google не получено'], ['Google ruxsati berilmadi', 'Разрешение Google не дано'], ['Google oynasi yopildi', 'Окно Google закрыто'],
    ['Google Diskingizda THIjara zaxirasi topilmadi — avval «Google Diskka saqlaş»ni bosing', 'В вашем Google Диске нет копии THIjara — сначала нажмите «Сохранить в Google Диск»'],
    ['Hozirgi ma\'lumotlar Google Diskdagi zaxira', 'Текущие данные будут заменены копией из Google Диска'], ['holati) bilan almaştiriladi. Davom etamizmi?', ') . Продолжить?'], [' bilan almaştiriladi. Davom etamizmi?', '. Продолжить?'], ['Grafik (Excel)', 'График (Excel)'], ['Grafikni Telegramga', 'График в Telegram'], ['Yuborilmoqda…', 'Отправляется…'],
    ['Grafik Telegram\'ingizga yuborildi', 'График отправлен в ваш Telegram'], ['Avval THE HISOBCHI hisobiga kiring (yuqori öng burçak)', 'Сначала войдите в аккаунт THE HISOBCHI (правый верхний угол)'],
    ['Hisobingizga Telegram ulanmagan: THE HISOBCHI kabinetida Telegram\'ni ulang, keyin qayta bosing', 'К аккаунту не подключён Telegram: подключите его в кабинете THE HISOBCHI и нажмите снова'],
    ['Hisobingizga Telegram ulanmagan: THE HISOBCHI kabinetida Telegram\'ni ulang', 'К аккаунту не подключён Telegram: подключите его в кабинете THE HISOBCHI'],
    ['Hisobdan çiqib ketilgan — qayta kiring', 'Вы вышли из аккаунта — войдите снова'], ['Bir soatda juda köp yuborildi — birozdan keyin urinib köring', 'Слишком много отправок за час — попробуйте позже'],
    ['Yuborib bölmadi — internetni tekşirib, qayta urinib köring', 'Не удалось отправить — проверьте интернет и попробуйте снова'],
    ['Muddati (', 'Срок ('], ['oy)', 'мес.)'], ['hafta)', 'нед.)'], ['kun)', 'дн.)'], ['Jadval:', 'График:'], ['+ ustama', '+ наценка'], ['(ustama', '(наценка'], ['Tölov tahrirlandi:', 'Платёж изменён:'], [' baravar', ' раз'], ['bir martada tölanadi', 'оплата разом'], ['ta tölov', 'платежей по'], ['; ijara', '; аренда до'],
    ['da tugaydi', ''], ['; tölov sanasi', '; дата оплаты'], ['; birinçi tölov', '; первый платёж'], [', oxirgisi', ', последний'], ['Tölov qabul qiliş —', 'Приём платежа —'], ['. Muddati ötgan qarz:', '. Просроченный долг:'], [', keyingi tölov', ', следующий платёж'],
    ['Kam yoki köp tölansa ham böladi: summa eng eski tölanmagan oydan boşlab taqsimlanadi.', 'Можно платить больше или меньше: сумма распределяется начиная с самого раннего неоплаченного месяца.'], ['Saqlandi va oçildi:', 'Сохранено и открыто:'],
    ['Sozlamalarda öz rekvizitlaringizni kiriting — hozir hujjatda böş joy qoldi', 'Укажите свои реквизиты в настройках — сейчас в документе остались пустые места'], ['Hujjatni saqlab bölmadi:', 'Не удалось сохранить документ:'],
    ['Saqlab bölmadi:', 'Не удалось сохранить:'], ['Bu davlat raqamli avtomobil allaqaçon bor', 'Автомобиль с таким госномером уже есть'], ['Nomini yoki asosiy ma\'lumotini (raqam, manzil, model) kiriting', 'Введите название или основные данные (номер, адрес, модель)'],
    ['Bu obyektda', 'У объекта'], ['Obyekt öçirilsinmi? Uning xarajatlari ham öçadi.', 'Удалить объект? Его расходы тоже удалятся.'], ['Egaga ötkazma —', 'Перечисление владельцу —'], ['Saqlandi. Diqqat: bu obyekt', 'Сохранено. Внимание: этот объект также в аренде по'],
    ['böyiça ham ijarada turibdi', ''], ['Jadval böyiça hali', 'По графику ещё не оплачено'], ['tölanmagan.', '.'], ['Garovdan', 'Из залога не возвращено'], ['qaytarilmagan.', '.'], ['şartnomasi va uning', ': удалить договор и его'], ['ta tölovi öçirilsinmi? Buni qaytarib bölmaydi.', 'платеж(ей)? Это необратимо.'],
    ['Tölov qabul qilindi:', 'Платёж принят:'], ['Garov:', 'Залог:'], ['uşlab qoliş', 'удержание'], ['qaytariş', 'возврат'], ['Garov qoldiğidan köp:', 'Больше остатка залога:'], ['Eslatma xabari —', 'Текст напоминания —'],
    ['Şartnomani uzaytiriş —', 'Продление договора —'], ['Hozir', 'Сейчас'], ['tugaş sanasi belgilanmagan', 'дата окончания не указана'], ['Qöşimça tölovlar jadval oxiriga qöşiladi, avvalgi tölovlar özgarmaydi.', 'Новые платежи добавятся в конец графика, прежние не меняются.'],
    ['Qança oyga uzaytiriladi', 'На сколько месяцев продлить'], ['Qança haftaga uzaytiriladi', 'На сколько недель продлить'], ['Qança kunga uzaytiriladi', 'На сколько дней продлить'], ['Bir oy uçun narx', 'Цена за месяц'], ['Bir hafta uçun narx', 'Цена за неделю'], ['Bir kun uçun narx', 'Цена за день'],
    ['Uzaytirildi:', 'Продлено до'], ['gaça', ''], ['Çegirma —', 'Скидка —'], ['Qolgan summa', 'Остаток'], ['Çegirma beruvçining öz ixtiyori bilan beriladi (masalan, muddatidan oldin tölaganda). Summa jadvalning oxirgi tölovlaridan ayriladi.', 'Скидка даётся по решению арендодателя (например, при досрочной оплате). Сумма вычитается из последних платежей графика.'],
    ['Qolgan summadan köp:', 'Больше остатка:'], ['Çegirma berildi:', 'Скидка предоставлена:'], ['ta ijaraçida qarz:', 'арендатор(ов) с долгом:'], ['Siz tölaşingiz kerak:', 'Вам нужно оплатить:'], ['ta suğurta yoki texnik körik muddati ötgan', 'просроченных страховок или техосмотров'],
    ['THIjara — bugungi eslatma', 'THIjara — напоминание на сегодня'], ['Ma\'lumotlarni öqib bölmadi:', 'Не удалось прочитать данные:'], ['ega:', 'владелец:'], ['ijaraçi:', 'арендатор:'], ['Tölangan ', 'Оплачено '], ['Penya', 'Пеня'],
    ['Yaxlitlaş qadami juda katta edi —', 'Шаг округления был слишком большим, уменьшен до'], ['sömga kiçraytirildi', 'сум'], ['Qoldiq tölov oddiy oylikning yarmidan kam (', 'Последний платёж меньше половины обычного ('],
    ['-oy', '-й мес.'], ['oy', 'мес.'], ['dan', ''], ['kun', 'дн.'], ['jami', 'итого'], ['qoldiq', 'остаток'],
    ['yanvar', 'январь'], ['fevral', 'февраль'], ['mart', 'март'], ['aprel', 'апрель'], ['may', 'май'], ['iyun', 'июнь'], ['iyul', 'июль'], ['avgust', 'август'], ['sentabr', 'сентябрь'], ['oktabr', 'октябрь'], ['noyabr', 'ноябрь'], ['dekabr', 'декабрь'],
    ['Dastur hisobingizga ulangan:', 'Программа подключена к аккаунту:'], ['. Ma\'lumotlaringiz şu qurilmada qoladi, hisobga faqat ulanganlik haqida xabar boradi.', '. Данные остаются на этом устройстве, аккаунт знает только о подключении.'],
    ['Salom,', 'Здравствуйте,'],
    ['ta', 'шт.']
  ];
  var DN = {}; Object.keys(D).forEach(function (k) { DN[N(k).trim()] = D[k]; });
  var QN = Q.map(function (q) { return [N(q[0]), q[1]]; }).sort(function (a, b) { return b[0].length - a[0].length; });
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  var QR = QN.map(function (q) { var k = q[0]; var bosh = /^[A-Za-zÖöĞğŞşÇç]/.test(k) ? '(^|[^A-Za-zÖöĞğŞşÇçА-Яа-я])' : '()'; var oxir = /[A-Za-zÖöĞğŞşÇç]$/.test(k) ? '(?=$|[^A-Za-zÖöĞğŞşÇç])' : ''; return [new RegExp(bosh + esc(k) + oxir, 'g'), q[1]]; });

  function ogirRu(s) {
    if (!s || !/[A-Za-zÖöĞğŞşÇç]{2}/.test(s)) return s;
    var n = N(s), t = n.trim();
    if (DN[t] != null) return s.replace(s.trim(), DN[t]);
    var o = n; QR.forEach(function (q) { o = o.replace(q[0], function (m, a) { return a + q[1]; }); });
    return o.replace(/\s{2,}/g, ' ');
  }
  var ogir = til === 'ru' ? ogirRu : til === 'kiril' ? function (s) { return /[A-Za-zÖöĞğŞşÇç]/.test(s) ? kiril(s) : s; } : function (s) { return /[ÖöĞğŞşÇç]|[oOgG]['‘’`]/.test(s) ? rasmiy(s) : s; };
  var YOQ = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1 };
  function ruxsat(el) { for (; el && el.nodeType === 1; el = el.parentNode) { if (YOQ[el.tagName] || el.isContentEditable || el.hasAttribute('data-asl')) return false; } return true; }
  function tugun(n) { var p = n.parentNode; if (!p || !ruxsat(p) || n.__ru === n.nodeValue) return; var y = ogir(n.nodeValue); n.__ru = y; if (y !== n.nodeValue) n.nodeValue = y; }
  function atr(el) { ['placeholder', 'title', 'aria-label'].forEach(function (a) { var v = el.getAttribute && el.getAttribute(a); if (v) { var y = ogir(v); if (y !== v) el.setAttribute(a, y); } }); }
  function daraxt(r) {
    if (r.nodeType === 3) return tugun(r); if (r.nodeType !== 1) return; atr(r);
    var w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n; while ((n = w.nextNode())) { if (n.nodeType === 3) tugun(n); else atr(n); }
  }
  window.THtarjima = ogir;
  function boshla() {
    daraxt(document.body);
    new MutationObserver(function (L) { L.forEach(function (m) { if (m.type === 'characterData') tugun(m.target); else m.addedNodes.forEach(daraxt); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boshla); else boshla();
})();

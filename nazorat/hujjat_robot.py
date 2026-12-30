#!/usr/bin/env python3
# THE HISOBCHI — HUJJAT ROBOTI (2026-12-24). Prezident farmonlari va qarorlari, Vazirlar Mahkamasi qarorlarining amaldagi TO'LIQ rasmiy matnini
# lex.uz dan oladi va alohida ma'lumot omboriga (github.com/thehisobchi/hujjat-matn) siqilgan holda yozadi. Sahifalarni server yig'adi
# (kabinet/hujjat.js → qonun.thehisobchi.uz), shuning uchun hajm chegarasi yo'q. Hech kimning ishtirokisiz ishlaydi (o'sha ombordagi GitHub Actions).
# Xavfsizlik va sifat qoidalari:
#   - faqat https://lex.uz dan o'qiladi; matn ichidagi teglar tozalanadi (nazorat/qonun/lexoqi.py: skript va atributlar o'tmaydi);
#   - matn O'ZGARTIRILMAYDI; bo'sh yoki keskin qisqargan matn yozilmaydi — eski nusxa qoladi;
#   - ro'yxat yilma-yil olinadi va har qadamda saqlanadi: ish uzilsa — keyingi safar davom etadi;
#   - ro'yxatdan chiqqan (kuchini yo'qotgan) hujjatning matni ombordan olib tashlanadi;
#   - har bir hujjat alohida: bittasi olinmasa, qolganlari davom etadi; lex.uz javob bermasa (ketma-ket xato) — to'xtaydi.
# Ishlatish:  python3 hujjat_robot.py --ombor PAPKA [--tur farmon,pq,vmq] [--royxat]      (vaqt: HUJJAT_DAQIQA, sukut 45)
import sys, os, re, json, html, time, ssl, gzip, datetime, collections, hashlib, shutil, urllib.request, urllib.parse, http.cookiejar
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'qonun'))
import lexoqi

UA = {'User-Agent': 'Mozilla/5.0 (compatible; THE HISOBCHI qonunchilik; +https://thehisobchi.uz)'}
CTX = ssl.create_default_context()
OCH = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()), urllib.request.HTTPSHandler(context=CTX))
# tur: lex.uz izlash sharti (amaldagi, yaxlit hujjatlar) va nomi
# 2026-12-25: Konstitutsiya, kodekslar va qonunlar ham shu yerda — lex.uz dan olinadigan hamma hujjat bitta joyda (qonun.thehisobchi.uz).
TUR = {
 'kodeks': (['&form_id=4131', '&form_id=3964'], 'Konstitutsiya va kodekslar'),
 'qonun':  (['&form_id=3968'], 'Qonunlar'),
 'farmon': (['&form_id=3973'], 'Prezident farmonlari'),
 'pq':     (['&form_id=3972&fbody_id=19123'], 'Prezident qarorlari'),
 'vmq':    (['&form_id=3972&fbody_id=819'], 'Vazirlar Mahkamasi qarorlari'),
}
KATTA = 300000   # shundan katta hujjat (kodekslar) boblarga bo'lib saqlanadi: sahifa server tomonda tez yig'ilishi uchun
QTIL = {'yn': ('uz', 4), 'oz': ('uz', 3), 'ru': ('ru', 1)}
TILLAR = ['yn', 'oz', 'ru', 'en']   # en — lex.uz dagi rasmiy inglizcha matn (bo'lsa) yoki sun'iy intellekt tarjimasi (pastda)
SATR = re.compile(r'<tr class="dd-table__main-item">(.*?)</tr>', re.S)


def ol(url, n=None, tana=None, t=90):
    if not url.startswith('https://lex.uz/'): raise ValueError('faqat lex.uz')
    for urinish in range(3):
        try:
            rq = urllib.request.Request(url, data=tana, headers=dict(UA, **({'Content-Type': 'application/x-www-form-urlencoded'} if tana else {})))
            with OCH.open(rq, timeout=t) as r: return (r.read(n) if n else r.read()).decode('utf-8', 'ignore')
        except Exception:
            if urinish == 2: raise
            time.sleep(15 * (urinish + 1))


def _toza(x): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', x))).strip()


def kalit(belgi):
    """Tillar orasida bir xil hujjatni topish kaliti: (sana, raqam). «PF-250», «УП-250» → 250."""
    sm = re.search(r'\d\d\.\d\d\.\d{4}', belgi); rm = re.search(r'(?:yildagi|йилдаги|№)\s*(.+?)(?:-son|-сон)?\s*$', belgi)
    if not sm or not rm: return None
    r = re.sub(r'^[^\d]+', '', rm.group(1).upper().replace('І', 'I').replace('Х', 'X')).replace(' ', '')
    return sm.group(0) + '|' + r if r else None


def satrlar(sah):
    out = []
    for m in SATR.finditer(sah):
        a = re.search(r'<a class="lx_link\s*" href="/(?:uz|ru)/docs/(-?\d+)"[^>]*>(.*?)</a>', m.group(1), re.S)
        b = re.search(r'<span class="badge[^"]*">(.*?)</span>', m.group(1), re.S)
        # belgi (tur, sana, raqam) ba'zi hujjatlarda bo'lmaydi — masalan Konstitutsiyada; u ham ro'yxatga kiradi
        if a and _toza(a.group(2)): out.append((abs(int(a.group(1))), _toza(a.group(2))[:500], _toza(b.group(1))[:200] if b else ''))
    return out


def yashirin(sah):
    return {m.group(1): html.unescape(m.group(2)) for m in re.finditer(r'<input type="hidden" name="(__[A-Z]+)" id="[^"]*" value="([^"]*)"', sah)}


def yil_ol(tur, til, y, ogoh):
    """Bitta tur, til va yil: [(lex id, nom, belgi)] — hamma sahifalari bilan (lex.uz har sahifada 20 ta beradi, keyingisi — «Keyingisi» tugmasi)."""
    pre, lang = QTIL[til]; hammasi = []; korilgan = set()
    for shart in TUR[tur][0]:
        url = f'https://lex.uz/{pre}/search/all?lang={lang}&status=Y&minor=N{shart}&fyear={y}'
        sah = ol(url); time.sleep(1); r = satrlar(sah)
        hammasi += [x for x in r if x[0] not in korilgan]; korilgan |= {x[0] for x in r}
        for _ in range(60):   # 1200 tagacha
            if len(r) < 20: break
            f = yashirin(sah)
            if '__VIEWSTATE' not in f: ogoh.append(f"ro'yxat: {tur} {y} ({til}) — keyingi sahifa ochilmadi, to'liq bo'lmasligi mumkin"); break
            f['__EVENTTARGET'] = 'ucFoundActsControl$LinkButton1'; f['__EVENTARGUMENT'] = ''
            sah = ol(url, tana=urllib.parse.urlencode(f).encode()); time.sleep(1); r = satrlar(sah)
            yangi = [x for x in r if x[0] not in korilgan]
            if not yangi: break
            hammasi += yangi; korilgan |= {x[0] for x in yangi}
    return hammasi


def bolaklar(q):
    """Katta hujjat qismlarini boblarga bo'ladi: har bir bob (3-daraja) — alohida; bob bo'lmasa bo'lim, u ham bo'lmasa 30 moddadan."""
    dar = {x[1] for x in q if x[0] == 's'}; chegara = 3 if 3 in dar else (2 if 2 in dar else None)
    b = []; joriy = []; modbor = False; n = 0
    for x in q:
        yangi = (x[0] == 's' and chegara and x[1] <= chegara and modbor) or (not chegara and x[0] == 'm' and n and n % 30 == 0 and modbor)
        if yangi: b.append(joriy); joriy = []; modbor = False
        joriy.append(x)
        if x[0] == 'm': modbor = True; n += 1
    if joriy:
        if modbor or not b: b.append(joriy)
        else: b[-1].extend(joriy)
    return b


def matn_ochir(O, lid, til=None):
    import glob
    for t in ([til] if til else TILLAR):
        for p in glob.glob(os.path.join(O, 'matn', '%02d' % (int(lid) % 100), f'{lid}-{t}*.json.gz')):
            if re.fullmatch(rf'{lid}-{t}(-\d+)?\.json\.gz', os.path.basename(p)): os.remove(p)


def matn_saqla(O, lid, til, d, hajm):
    """Kichik hujjat — bitta fayl. Katta hujjat — asosiy fayl (mundarija: 'mund', boblar: 'bob') va har bob alohida fayl (<id>-<til>-<n>.json.gz)."""
    matn_ochir(O, lid, til)
    if hajm <= KATTA: matn_yoz(matn_yol(O, lid, til), d); return 0
    bl = bolaklar(d['qismlar']); mund = []; bob = []
    for n, b in enumerate(bl, 1):
        sar = [x for x in b if x[0] == 's']; mods = [x for x in b if x[0] == 'm' and x[1]]
        bob.append({'n': n, 'nom': (sar[-1][2] if sar else '')[:300], 'a': mods[0][1] if mods else '', 'b': mods[-1][1] if mods else ''})
        for x in b:
            if x[0] == 's': mund.append(['s', x[1], x[2], n])
            elif x[0] == 'm' and x[1]:
                # nomsiz modda: mundarijada yolg'iz raqam qolmasligi uchun matnining birinchi xatboshisi ham beriladi (sayt uni qisqartirib ko'rsatadi)
                bx = next((p for p in (x[4] if len(x) > 4 else []) if p and not str(p).startswith('<table')), '')
                mund.append(['m', x[1], x[2], n] + ([str(bx)[:400]] if not str(x[2] or '').strip() and bx else []))
        matn_yoz(matn_yol(O, lid, til)[:-8] + f'-{n}.json.gz', {'id': lid, 'til': til, 'n': n, 'qismlar': b})
    matn_yoz(matn_yol(O, lid, til), dict(d, qismlar=[], bob=bob, mund=mund))
    return len(bl)


def j_oq(p, d=None):
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else (d if d is not None else {})


def j_yoz(p, d):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'), sort_keys=True)


def matn_yol(O, lid, til): return os.path.join(O, 'matn', '%02d' % (int(lid) % 100), f'{lid}-{til}.json.gz')


def matn_yoz(p, d):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'wb') as f:
        with gzip.GzipFile(fileobj=f, mode='wb', mtime=0) as g: g.write(json.dumps(d, ensure_ascii=False, separators=(',', ':')).encode('utf-8'))


def royxat(O, tur, ogoh, muddat, majbur=False):
    """royxat/<tur>/<yil>.json va royxat/<tur>/index.json. Joriy yil — kuniga bir marta, qolganlari — 30 kunda bir marta (yangilari oldin)."""
    ip = os.path.join(O, 'royxat', tur, 'index.json'); ix = j_oq(ip, {'yil': {}}); bugun = datetime.date.today(); bs = bugun.strftime('%d.%m.%Y')
    yilsiz = []   # yil tanlovi chiqmaydigan shartlar (hujjati juda kam: Konstitutsiya — bitta hujjat): yili alohida topiladi
    try:
        ys = set()
        for sh in TUR[tur][0]:
            sah = ol(f'https://lex.uz/uz/search/all?lang=4&status=Y&minor=N{sh}'); time.sleep(1)
            yy = {int(x) for x in re.findall(r'fyear=(\d{4})', sah)}; ys |= yy
            if not yy:
                ids = sorted(x[0] for x in satrlar(sah))
                if ids: yilsiz.append((sh, ids))
        ys = sorted(ys, reverse=True)
    except Exception: ys = []
    qy = set()
    for sh, ids in yilsiz:
        k = ix.setdefault('yilsiz', {}).get(sh) or {}
        try: yangi_k = k.get('ids') == ids and (bugun - datetime.datetime.strptime(k.get('sana', ''), '%d.%m.%Y').date()).days < 30
        except Exception: yangi_k = False
        if not yangi_k:
            topildi = set(); yillar = []
            try:
                for y in range(bugun.year, 1990, -1):
                    if time.time() > muddat: break
                    r = {x[0] for x in satrlar(ol(f'https://lex.uz/uz/search/all?lang=4&status=Y&minor=N{sh}&fyear={y}'))} & set(ids); time.sleep(1)
                    if r: yillar.append(y); topildi |= r
                    if topildi == set(ids): break
            except Exception as e: ogoh.append(f"ro'yxat: {tur} — yilsiz hujjat yili aniqlanmadi ({str(e)[:80]})")
            if topildi == set(ids): k = {'ids': ids, 'yil': yillar, 'sana': bs}; ix['yilsiz'][sh] = k; j_yoz(ip, ix)
            elif not k: ogoh.append(f"ro'yxat: {tur} — {len(ids)} ta hujjatning yili topilmadi, ro'yxatga kirmadi")
        qy |= set(k.get('yil') or [])
    ys = sorted(set(ys) | qy, reverse=True) if ys else ys
    # lex.uz shu turdagi hujjat bor yillarni o'zi beradi; faqat u o'qilmasa — hamma yillar (kodekslar kam yilda qabul qilingan, bo'sh yillarga so'rov ketmasin)
    ys = sorted(set(ys) | {bugun.year}, reverse=True) if ys else list(range(bugun.year, 1990, -1))
    def eskirgan(y):
        t = (ix['yil'].get(str(y)) or {}).get('sana')
        if majbur or not t: return True
        if y in qy and not all(i in {v['id'] for v in j_oq(os.path.join(O, 'royxat', tur, f'{y}.json'), [])} for sh, ids in yilsiz for i in ids if y in ((ix.get('yilsiz') or {}).get(sh) or {}).get('yil', [])): return True
        return (bugun - datetime.datetime.strptime(t, '%d.%m.%Y').date()).days >= (1 if y == bugun.year else 30)
    chiqqan = []
    for y in [y for y in ys if eskirgan(y)]:
        if time.time() > muddat: print(f"ro'yxat ({tur}): vaqt chegarasi — qolgan yillar keyingi safar", flush=True); break
        yp = os.path.join(O, 'royxat', tur, f'{y}.json'); eski = j_oq(yp, [])
        try:
            yn = yil_ol(tur, 'yn', y, ogoh)
            if not yn and len(eski) > 3: ogoh.append(f"ro'yxat: {tur} {y} bo'sh keldi (avval {len(eski)} ta) — o'zgartirilmadi"); continue
            if eski and len(yn) < len(eski) * 0.6 and len(eski) > 10: ogoh.append(f"ro'yxat: {tur} {y} keskin qisqardi ({len(eski)} → {len(yn)}) — o'zgartirilmadi"); continue
            oz = {lid: (nom, belgi) for lid, nom, belgi in yil_ol(tur, 'oz', y, ogoh)} if yn else {}
            ruk = {}; ru_b = []   # ru_b — belgisiz (sana-raqamsiz) ruscha yozuvlar: belgisiz lotincha yozuvlarga tartib bo'yicha mos keladi
            for lid, nom, belgi in (yil_ol(tur, 'ru', y, ogoh) if yn else []):
                kk = kalit(belgi)
                if kk: ruk[kk] = (lid, nom, belgi)
                else: ru_b.append((lid, nom, belgi))
        except Exception as e:
            ogoh.append(f"ro'yxat: {tur} {y} olinmadi — {str(e)[:100]}"); continue
        yangi = []
        yn_b = [x for x in yn if not kalit(x[2])]
        for lid, nom, belgi in yn:
            kk = kalit(belgi); sm = re.search(r'\d\d\.\d\d\.\d{4}', belgi)
            rk = ruk.get(kk) if kk else (ru_b[[x[0] for x in yn_b].index(lid)] if len(ru_b) == len(yn_b) else None)
            yangi.append({'id': lid, 'ru': rk[0] if rk else None, 'sana': sm.group(0) if sm else f'00.00.{y}',   # sana noma'lum: faqat yil
                          'nom': {'yn': nom, 'oz': oz.get(lid, (nom,))[0], 'ru': rk[1] if rk else None},
                          'belgi': {'yn': belgi, 'oz': oz.get(lid, (None, belgi))[1], 'ru': rk[2] if rk else None}})
        bg = j_oq(os.path.join(O, 'boglam', f'{tur}.json'))
        for v in yangi: boglam_qosh(v, bg.get(str(v['id'])))
        yangi.sort(key=lambda v: (v['sana'][6:], v['sana'][3:5], v['sana'][:2], v['id']), reverse=True)
        chiqqan += [v['id'] for v in eski if v['id'] not in {x['id'] for x in yangi}]
        j_yoz(yp, yangi); ix['yil'][str(y)] = {'n': len(yangi), 'sana': bs}; j_yoz(ip, ix)
        print(f"ro'yxat ({tur}): {y}-yil — {len(yangi)} ta", flush=True)
    ix['toliq'] = all(str(y) in ix['yil'] for y in ys); ix['jami'] = sum(v['n'] for v in ix['yil'].values()); j_yoz(ip, ix)
    return ix, chiqqan


# ---------------------------------------------------------------------------------------------------------------------------------------------
# INGLIZCHA MATN (2026-12-28). Saytdagi har bir hujjat 4 tilda bo'lishi kerak (Bratan). Tartib:
#   1) lex.uz da rasmiy inglizcha matn bo'lsa (hujjat sahifasida «In english» tugmasi) — o'sha olinadi (holat: 'en' → rasmiy);
#   2) bo'lmasa — rasmiy ruscha (u ham bo'lmasa lotincha) matndan sun'iy intellekt tarjimasi (api.thehisobchi.uz/nazorat/tarjima, Gemini).
#      Tarjima norasmiy: sahifada shu haqda aniq yozuv chiqadi. Har bir bo'lak tekshiriladi (tarjima_tekshir): raqamlar, sanalar, modda
#      raqamlari, HTML teglari saqlangan, kirill harfi qolmagan, uzunlik mos. Bitta bo'lak ham o'tmasa — hujjat chiqarilmaydi (yarim tarjima yo'q).
#   3) Manba matn yangilansa (tahrir), faqat o'zgargan bo'laklar qayta tarjima qilinadi ('h' — manba bo'laklarining izi).
# Kirish: GitHub Actions imzoli guvohnomasi (OIDC) — maxfiy kalit yo'q. Kunlik chegara serverda.
TARJIMA_URL = 'https://api.thehisobchi.uz/nazorat/tarjima'
TARJIMA_NUSXA = '1'          # tarjima qoidasi o'zgarsa oshiriladi: hamma tarjima qayta qilinadi
TARJIMA_HAJM = 16000         # bitta so'rovga ko'pi bilan shuncha belgi
TARJIMA_BOLAK = 60           # bitta so'rovga ko'pi bilan shuncha bo'lak
TARJIMA_ORALIQ = 5.0         # so'rovlar orasida kamida shuncha soniya (Gemini bepul chegarasi: daqiqasiga 15)
TARJIMA_BIRLIK = 5000        # shundan uzun xatboshi <br> va gaplar bo'yicha bo'linadi
HARF = re.compile(r'[A-Za-zА-Яа-яЁёЎўҚқҒғҲҳʻʼ‘’]')
KIRILL = re.compile(r'[А-Яа-яЁёЎўҚқҒғҲҳ]')
OXSHASH = str.maketrans('АВСЕНІКМОРТХаеорсухі', 'ABCEHIKMOPTXaeopcyxi')   # kirill harfi lotincha ko'rinishda (XI БЎЛИМ dagi «Х») — inglizcha matnda xato
TEG = re.compile(r'</?([a-z0-9]+)\b[^>]*>', re.I)


BOSH_TEG = re.compile(r'<(sup|sub|b|i|u)>\s*</\1>', re.I)   # ichi bo'sh teg: ko'rinishga ta'siri yo'q, tarjimada tushib qolsa xato emas


def iz(s): import hashlib; return hashlib.sha1(s.encode('utf-8')).hexdigest()[:12]


def segmentlar(q):
    """Tarjima qilinadigan matnlar (tartib bilan): ['t', MATN, ..], ['s', daraja, MATN, ..], ['m', raqam, NOM, .., [XATBOSHILAR]]."""
    for x in q:
        if x[0] == 't': yield str(x[1])
        elif x[0] == 's': yield str(x[2])
        elif x[0] == 'm':
            yield str(x[2] or '')
            for p in (x[4] if len(x) > 4 and x[4] else []): yield str(p)


def segment_qoy(q, tr):
    """segmentlar() tartibida tarjimalarni joyiga qo'yadi; tuzilma (modda raqami, daraja, id) o'zgarmaydi."""
    it = iter(tr); out = []
    for x in q:
        x = list(x)
        if x[0] == 't': x[1] = next(it)
        elif x[0] == 's': x[2] = next(it)
        elif x[0] == 'm':
            x[2] = next(it)
            if len(x) > 4 and x[4]: x[4] = [next(it) for _ in x[4]]
        out.append(x)
    return out


def birliklar(s):
    """Bitta segment → qolip: [('m', matn) | ('b', tarjima birligi)]. Jadval — har katakning matni alohida birlik (teglar qo'lda saqlanadi);
    uzun xatboshi — <br> va gaplar bo'yicha. Harfi yo'q matn (raqam, belgi) tarjima qilinmaydi."""
    if not s.strip() or not HARF.search(s): return [('m', s)]
    if '<table' in s or '<td' in s or '<tr' in s:
        out = []
        for i, b in enumerate(re.split(r'(<[^>]+>)', s)):
            if i % 2: out.append(('m', b))
            elif b.strip() and HARF.search(b): bosh = b[:len(b) - len(b.lstrip())]; ox = b[len(b.rstrip()):]; out += [('m', bosh), ('b', b.strip()), ('m', ox)]
            else: out.append(('m', b))
        return out
    if len(s) <= TARJIMA_BIRLIK: return [('b', s)]
    out = []
    for i, p in enumerate(re.split(r'(\s*<br>\s*)', s)):
        if i % 2: out.append(('m', p)); continue
        if len(p) <= TARJIMA_BIRLIK: out.append(('b', p) if HARF.search(p) else ('m', p)); continue
        gaplar = re.split(r'(?<=[.;:])\s+', p); joriy = ''
        for g in gaplar:
            if joriy and len(joriy) + len(g) + 1 > TARJIMA_BIRLIK: out += [('b', joriy), ('m', ' ')]; joriy = g
            else: joriy = (joriy + ' ' + g) if joriy else g
        if joriy: out.append(('b', joriy))
    return out


OYLAR = 'January February March April May June July August September October November December'.split()


def raqamlar(s): return re.findall(r'\d+', re.sub(r'<[^>]+>', ' ', s))


# Qo'lda tekshirib o'girilgan bandlar (31.12.2026): AI qayta-qayta yiqilgan yakka bandlar butun kodeksni ushlab turmasin. {manba bandi: tarjimasi}
# Shu faylning ichida turadi: robot ombordan faqat shu faylni oladi.
QOLDA = {
    'В случаях, не терпящих отлагательства, обыск может быть произведен без согласия суда на основании постановления следователя или дознавателя, но с последующим уведомлением о произведенном обыске суда и прокурора в течение двадцати четырех часов. В уведомлении должны быть конкретно указаны обстоятельства, не терпящие отлагательства. К указанному уведомлению прилагаются копии постановления следователя или дознавателя о производстве обыска, протокола обыска и необходимых материалов для проверки законности решения о его производстве. Получив указанное уведомление и приложенные к нему материалы, судья в порядке статей 158^2<sup> </sup>и 158^3 настоящего Кодекса в течение сорока восьми часов проверяет законность произведенного обыска и выносит определение о его законности или незаконности. В случае, если судья признает произведенный обыск незаконным, все доказательства, полученные в ходе произведенного обыска, признаются недопустимыми в соответствии со статьей 95^1 настоящего Кодекса.':
        'In cases not admitting of delay, a search may be carried out without the consent of the court on the basis of a resolution of the investigator or inquiry officer, but with subsequent notification of the court and the prosecutor of the search carried out within twenty-four hours. The notification must specifically indicate the circumstances not admitting of delay. Copies of the resolution of the investigator or inquiry officer on carrying out the search, the search protocol and the materials necessary for verifying the lawfulness of the decision to carry it out shall be attached to the said notification. Having received the said notification and the materials attached to it, the judge shall, in the manner provided for by Articles 158^2 and 158^3 of this Code, within forty-eight hours verify the lawfulness of the search carried out and issue a ruling on its lawfulness or unlawfulness. If the judge finds the search carried out to be unlawful, all evidence obtained in the course of the search shall be deemed inadmissible in accordance with Article 95^1 of this Code.',
    'При уклонении поклажедателя от получения вещи хранитель вправе, если иное не предусмотрено договором хранения, самостоятельно реализовать вещь, а в случае, когда ее стоимость превышает сумму пятидесятикратной установленной базовой расчетной величины — в порядке, предусмотренном статьями З79, 380 и 381 настоящего Кодекса.':
        'If the bailor evades taking back the thing, the custodian shall have the right, unless otherwise provided by the storage agreement, to sell the thing independently, and where its value exceeds fifty times the established base calculation amount — in the manner provided for by Articles 379, 380 and 381 of this Code.',
    'Органам юстиции подведомственны дела об административных правонарушениях, предусмотренных статьей 215^5<sup> </sup>настоящего Кодекса. Рассматривать дела об административных правонарушениях и применять административные взыскания в виде штрафа от имени органов юстиции вправе:':
        'Cases on administrative offenses provided for by Article 215^5 of this Code are under the jurisdiction of the justice bodies. The following are entitled to consider cases on administrative offenses and apply administrative penalties in the form of a fine on behalf of the justice bodies:',
    'Органам Бюро принудительного исполнения при Генеральной прокуратуре Республики Узбекистан подведомственны дела об административных правонарушениях, предусмотренных статьей 198<sup>1 </sup>и частями первой — четвертой статьи 198^2 настоящего Кодекса.':
        'Cases on administrative offenses provided for by Article 198^1 and parts one to four of Article 198^2 of this Code are under the jurisdiction of the bodies of the Bureau of Compulsory Enforcement under the General Prosecutor’s Office of the Republic of Uzbekistan.',
    'Должностные лица Инспекции государственного финансового контроля Департамента по борьбе с экономическими преступлениями при Генеральной прокуратуре Республики Узбекистан при установлении правонарушений, предусмотренных статьей 61 (в части мелкого хищения имущества бюджетных организаций, получателей бюджетных средств, государственных целевых фондов и иных фондов, созданных в установленном порядке путем присвоения или растраты), статьями 175^2<sup> </sup>и 175^8 настоящего Кодекса, составляют протокол об административном правонарушении.':
        'Officials of the State Financial Control Inspectorate of the Department for Combating Economic Crimes under the General Prosecutor’s Office of the Republic of Uzbekistan, upon establishing offenses provided for by Article 61 (insofar as it concerns petty theft, by means of misappropriation or embezzlement, of the property of budget organizations, recipients of budget funds, state trust funds and other funds established in the prescribed manner) and Articles 175^2 and 175^8 of this Code, shall draw up a protocol on the administrative offense.',
    'полное — «El-yurt umidi» Foundation for training specialists abroad and the dialogue with compatriots;':
        'full name — “El-yurt umidi” Foundation for training specialists abroad and the dialogue with compatriots;',
    'сокращенное — «El-yurt umidi» Foundation.':
        'abbreviated name — “El-yurt umidi” Foundation.',
    '(Agriculture annual report)':
        '(Agriculture annual report)',
    '10. Хокимият города Ташкента — платформа «Xalq nazorati» (xalqnazorati.uz).':
        '10. Khokimiyat of the city of Tashkent — the “Xalq nazorati” (People’s Control) platform (xalqnazorati.uz).',
    'а) пункты 1, 4, 5 и 13 приложения № 1 после слова «зилзилабардошлик» дополнить словами «ногиронлиги бўлган шахсларга тўсиқсиз муҳит яратилганлиги,»;':
        'a) in points 1, 4, 5 and 13 of Annex No. 1, the word “zilzilabardoshlik” (earthquake resistance) shall be followed by the words “nogironligi boʻlgan shaxslarga toʻsiqsiz muhit yaratilganligi,” (creation of a barrier-free environment for persons with disabilities);',
    'Оказание образовательных услуг (повышение квалификации, переподготовка, обучение новым профессиям, подготовительные курсы и т.д.)':
        'Provision of educational services (advanced training, retraining, teaching of new professions, preparatory courses, etc.)',
    '<b>расчетно</b>-<b>клиринговая палата</b> (далее — РКП) — структурное подразделение электронной системы государственных закупок, обеспечивающее доступ к электронным закупкам участникам закупочных процедур, выполняющим обязательства по договорам о государственных закупках, путем депонирования и учета их авансовых платежей.':
        '<b>settlement</b> <b>and clearing chamber</b> (hereinafter — RKP) — a structural subdivision of the electronic public procurement system that provides access to electronic procurement to participants in procurement procedures who fulfil obligations under public procurement contracts, by depositing and recording their advance payments.',
    'При наличии хотя бы одного смягчающего ответственность обстоятельства размер штрафа подлежит уменьшению в два раза по сравнению с размером, установленным соответствующей статьей настоящего Кодекса.':
        'If there is at least one circumstance mitigating liability, the amount of the fine shall be reduced by half compared with the amount established by the relevant Article of this Code.',
    'При признании вины в выявленных налоговых правонарушениях и добровольной уплате сумм финансовых санкций в десятидневный срок со дня получения решения налогового органа о привлечении к ответственности за совершение налогового правонарушения размер штрафа подлежит уменьшению в два раза по сравнению с размером, установленным соответствующей статьей настоящего Кодекса.':
        'If guilt for the tax offenses identified is admitted and the amounts of financial sanctions are voluntarily paid within ten days from the date of receipt of the decision of the tax authority on imposing liability for a tax offense, the amount of the fine shall be reduced by half compared with the amount established by the relevant Article of this Code.',
    'не допускать применение принудительного и наихудших форм детского труда;':
        'to prevent the use of forced labor and the worst forms of child labor;',
    'Заместители Уполномоченного по защите прав предпринимателей':
        'Deputy Business Ombudsmen',
    'Указ Президента Республики Узбекистан, от 14.02.2025 г. № УП-23':
        'Decree of the President of the Republic of Uzbekistan No. UP-23 dated February 14, 2025',
    'Постановление Президента Республики Узбекистан, от 12.08.2024 г. № ПП-287':
        'Resolution of the President of the Republic of Uzbekistan No. PP-287 dated August 12, 2024',
    'Для регистрации договора о создании консолидированной группы налогоплательщиков ответственный участник этой группы представляет в налоговый орган по месту своего учета следующие документы:':
        'To register the agreement on the creation of a consolidated group of taxpayers, the responsible participant of this group shall submit the following documents to the tax authority at its place of registration:',
    '11. Корпоративные заказчики и участники допускаются к участию в электронных государственных закупках после перечисления на их счета в РКП авансового платежа, достаточного для уплаты комиссионного сбора оператора электронной системы государственных закупок и суммы задатка сторон.':
        '11. Corporate customers and participants are admitted to participate in electronic public procurement after transferring to their accounts in the RKP an advance payment sufficient to pay the commission fee of the electronic public procurement system operator and the amount of the deposit of the parties.',
    'Госкомтуризм, Союз молодежи Узбекистана, МНО, МВССО':
        'State Committee for Tourism Development, Youth Union of Uzbekistan, Ministry of Public Education, Ministry of Higher and Secondary Specialized Education',
    'Госкомтуризм, МИД, ИСМИ, ЦЭИ, другие организации':
        'State Committee for Tourism Development, Ministry of Foreign Affairs, Institute for Strategic and Interregional Studies, Center for Economic Research, other organizations',
    'г) увеличении в два раза размера ежемесячных надбавок, устанавливаемых за счет Специального фонда для материального стимулирования управленческого, профессорско-преподавательского, научного, учебно-вспомогательного, технического и обслуживающего персонала ТГЮУ.':
        'd) doubling the amount of monthly allowances established at the expense of the Special Fund for material incentives of the managerial, teaching, research, teaching support, technical and service personnel of Tashkent State University of Law.',
    'Мининфоком (О. Умаров), Минюст (Р. Давлетов)':
        'Ministry for the Development of Information Technologies and Communications (O. Umarov), Ministry of Justice (R. Davletov)',
    '** Эффективность деятельности созданных новых региональных центров социальных услуг (РЦСУ) оценивается по завершению опытно-экспериментальных мероприятий, финансируемых за счет кредитных средств в рамках 2-го компонента. Для продолжения оказания видов социальных услуг, признанных успешными, расходы на операционную деятельность РЦСУ, связанные с этой деятельностью, финансируются за счет средств Государственного бюджета (в период реализации проекта — в размере 30063 тыс долларов США в эквиваленте).':
        '** The effectiveness of the newly established regional social services centers (RSSCs) shall be assessed upon completion of the experimental activities financed from loan funds under Component 2. To continue the provision of the types of social services found to be successful, the operating expenses of the RSSCs related to these activities shall be financed from the State Budget (during the project implementation period — in the amount equivalent to 30,063 thousand US dollars).',
}
TEKSHIR_NUSXA = '2'          # tekshiruv yumshatilsa yoki aniqlashsa oshiriladi: o'tmagan hujjatlar 2 kun kutmay qayta uriniladi
TASHKILOT = {'АО': 'JSC', 'ООО': 'LLC', 'АКБ': 'JSCB', 'СП': 'JV', 'ЧП': 'PE', 'ГУП': 'SUE', 'СП ООО': 'JV LLC', 'ИП ООО': 'FE LLC', '': ''}
NOMLAR = re.compile(r'^(%s)\s*([«"“]+)\s*([^«»"“”А-Яа-яЁёЎўҚқҒғҲҳ<>]{2,80}?)\s*[»"”]+$' % '|'.join(sorted(TASHKILOT, key=len, reverse=True)))


def nom_ogir(b):
    """Faqat korxona nomidan iborat band («ООО «Buxoro shahar sharobsavdo»»): AI siz, aniq qoida bilan. Nom o'z yozuvida qoladi."""
    m = NOMLAR.match(b.strip())
    if not m or (not m.group(1) and any(w.lower() in UZ_SOZ for w in sozlar(m.group(3)))): return None
    return (TASHKILOT[m.group(1)] + ' ' if m.group(1) else '') + '“' + m.group(3) + '”'


def tayyor_tarjima(b): return QOLDA.get(b) or nom_ogir(b)


# Matn haqiqatan inglizchami: model ba'zan o'zbekcha (lotin) bandni o'girmay, o'zini qaytaradi — kirill tekshiruvi buni ko'rmaydi (28.12.2026: Suv kodeksi).
EN_SOZ = set('the of and to in for shall by or is be on with this from as at are that not its may which their has have been under any other if no'.split())
UZ_SOZ = set("va bilan uchun boʻyicha hamda yoki tomonidan ushbu toʻgʻrisida toʻgʻrisidagi modda moddasi boʻlgan boʻlsa boʻladi boʻlishi qilish qilinadi etiladi etish etilgan "
             "kerak mumkin emas shuningdek asosida asosan muvofiq tartibda belgilangan orqali haqida haqidagi qonun qonuni qonunchilik qarori qoidalar umumiy boʻlim bob ilova davlat organlari".split())
UZ_QOSH = re.compile(r"(lari|larni|larning|larga|larda|lardan|ning|ligi|adi|idagi|sidagi|ilgan|ishi|ayotgan)$")


def sozlar(s): return re.findall(r"[A-Za-zʻʼ‘’'`]+", re.sub(r'<[^>]+>', ' ', s))


def ozbekcha_qolgan(asl, tr):
    """Tarjima o'rniga o'zbekcha (lotin) matn turibdimi."""
    w = [re.sub("[‘’'`]", 'ʻ', x) for x in sozlar(tr)]
    en = sum(x.lower() in EN_SOZ for x in w)
    uz = sum(x.lower() in UZ_SOZ or (x[:1].islower() and ('ʻ' in x[1:-1] and not re.search('ʻ(s|t|re|ll|ve|d)$', x) or (len(x) > 6 and bool(UZ_QOSH.search(x))))) for x in w)
    if uz >= 2 and uz > en: return True
    if uz >= 4 and uz > 0.4 * en: return True   # yarmi o'girilgan
    a = [re.sub("[‘’'`]", 'ʻ', x).lower() for x in sozlar(asl)]
    kich = [x for x in w if x[:1].islower() and len(x) > 3]; qolgan = sum(x in set(a) for x in kich)   # lotincha manbaning kichik harfli so'zlari tarjimada o'zicha turibdi
    if qolgan >= 2 and qolgan >= 0.4 * len(kich): return True
    if a == [x.lower() for x in w] and any(x.lower() in UZ_SOZ or (len(x) > 6 and UZ_QOSH.search(x.lower())) for x in w) and not en: return True   # qisqa sarlavha o'zgarmay qaytgan
    return False


# Atamalar lex.uz dagi rasmiy inglizcha matnlardagidek va hamma tarjimada bir xil (30.12.2026: 5190 bandni solishtirish natijasi).
# (manbada bor, manbada yo'q, inglizchada, o'rniga). Tuzatish aniq qoida bilan, sun'iy intellektsiz: eski tarjimalarga ham qo'llanadi.
ATAMALAR = [(re.compile(a, re.I), re.compile(y, re.I) if y else None, re.compile(e, re.I), o) for a, y, e, o in [
    ('сервитут', '', r'\ban easement', 'a servitude'), ('сервитут', '', r'\beasement', 'servitude'),
    ('инкассов', '', r'\ban inkasso order', 'a collection order'), ('инкассов', '', r'\binkasso order', 'collection order'),
    ('налогов\\w+ задолженност', 'недоимк', r'\btax arrears are\b', 'tax debt is'), ('налогов\\w+ задолженност', 'недоимк', r'\btax arrears were\b', 'tax debt was'),
    ('налогов\\w+ задолженност', 'недоимк', r'\btax arrears have\b', 'tax debt has'), ('налогов\\w+ задолженност', 'недоимк', r'\btax arrears\b', 'tax debt'),
    ('нанимател', 'работодател|аренд|трудов', r'\ban employer\b', 'a tenant'), ('нанимател', 'работодател|аренд|трудов', r'\bemployer\b', 'tenant'), ('нанимател', 'работодател|аренд|трудов', r'\bemployers\b', 'tenants'),
    ('нанимател', 'аренд|лизинг', r'\blessee', 'tenant'), ('наймодател', 'аренд|лизинг', r'\blessor', 'landlord'),
    ('арендатор', 'нанимател|найм', r'\btenant', 'lessee'), ('арендодател', 'наймодател|найм', r'\blandlord', 'lessor'),
    ('договор\\w* (?:\\w+ ){0,3}найма', 'аренд|трудов', r'\blease (agreement|contract)', r'tenancy \1'),
    ('ордер', '', r'\((order|orders)\)', lambda m: '(warrant' + m.group(1)[5:] + ')'), ('обменн\\w+ ордер', '', r'\bexchange order', 'exchange warrant'),
    ('обособленн\\w+ подразделени', '', r'\bseparate (division|unit)', 'separate subdivision'),
    ('дехкан', '', r'\bde(hkh|kh)an', 'dehkan'), ('выкуп', '', r'\bbuy-out', 'buyout'),
    ('физическ\\w+', '', r'\blegal and (?:physical|natural) (?:entities|persons)', 'legal entities and individuals'), ('физическ\\w+ лиц', '', r'\bphysical (?:entities|persons)', 'individuals'), ('физическ\\w+ лиц', '', r'\ba physical (?:entity|person)', 'an individual'),
    ('реализаци\\w+ (?:\\w+ )?(?:товар|земельн|имуществ|в собственность|продукци|сельскохоз)', '', r'\brealization (?=(?:of|into)\b)', 'sale '),
]]


def atama_tuzat(asl, tr):
    """Tarjimadagi atamalarni qoidaga keltiradi (katta-kichik harf saqlanadi)."""
    tr = chiqindi_tuzat(asl, tr)
    for a, y, e, o in ATAMALAR:
        if not e.search(tr) or not a.search(asl) or (y and y.search(asl)): continue
        def q(m):
            z = o(m) if callable(o) else m.expand(o)
            h = m.group(0)
            return z.upper() if h.isupper() and len(h) > 2 else z[0].upper() + z[1:] if h[0].isupper() else z
        tr = e.sub(q, tr)
    return tr


RSON = [(re.compile(r'(?<![а-яё])(?:%s)(?![а-яё])' % k, re.I), re.compile(v, re.I)) for k, v in (
    ('дв(?:а|е|ух|ум|умя)', r'\btwo|second|both|dual|twice|doubl\w*|hal(?:f|v)\w*|twofold|2'), ('тр(?:и|ех|ём|ем|емя)', r'three|third|thrice|3'), ('четыр(?:е|ех|ем)', 'four|4'), ('пят(?:ь|и|ью)', 'five|fifth|5'), ('шест(?:ь|и|ью)', 'six|6'),
    ('семи', 'seven|7'), ('восемь|восьми', 'eight|8'), ('девят(?:ь|и)', 'nin|9'), ('десят(?:ь|и|ью)', r'\bten|10'), ('пятнадцат[ьи]', 'fifteen|15'), ('двадцат[ьи]', 'twent|20'), ('тридцат[ьи]', 'thirt|30'))]
INKOR = re.compile(r"\b(not|non\w*|nor?|none|neither|never|without|unless|except\w*|prohibit\w*|forbid\w*|fail\w*|least|only|cannot|lack\w*|un\w{3,}|in\w{4,}|il\w{4,}|im\w{4,}|ir\w{4,}|dis\w{3,}|outside|beyond|other|within|up to|maximum|minimum|absence|exceed\w*|refus\w*|\w+less|late\w*|any\w*|no\w*|avoid\w*|prevent\w*|preclud\w*|contrary|regardless|evad\w*)\b", re.I)


# Tomonlar almashib qolmasin (30.12.2026: Mehnat kodeksida «по инициативе работника» — «on the employer's initiative» bo'lib qolgan edi)
def _t(*x): return [(re.compile(r'(?<![а-яё])(?:%s)' % a, re.I), re.compile(r'\b(?:%s)' % b, re.I), re.compile(r'(?<![а-яё])(?:%s)' % c, re.I), re.compile(r'\b(?:%s)' % d, re.I)) for a, b, c, d in x]
TASHABBUS = _t(('инициатив[а-я]+ (?:работника|работников)(?![а-яё])', r"(?:employees?|workers?|staff)['’]?s?['’]? (?:own )?initiative|initiatives? (?:of|by|from) (?:\w+ ){0,2}(?:employee|worker)", 'инициатив[а-я]+ работодател', r"employers?['’]s?['’]? (?:own )?initiative|initiatives? (?:of|by|from) (?:\w+ ){0,2}employer"))[0]
TOMON = _t(('работник', 'employee|worker|staff|personnel', 'работодател', 'employer'), ('покупател', 'buyer|purchaser|customer', 'продав(?:ец|ц)', 'seller|vendor'), ('кредитор(?!ск)', 'creditor|lender', 'должник|дебитор', 'debtor'),
    ('истец|истц', 'plaintiff|claimant', 'ответчик', 'defendant|respondent'), ('подрядчик', 'contractor', 'заказчик', 'customer|client'), ('арендодател', 'lessor|landlord', 'арендатор', 'lessee|tenant'), ('займодав', 'lender|creditor', 'за[её]мщик', 'borrower'),
    ('импорт', 'import', 'экспорт', 'export'), ('увелич|повыш', 'increas|rais|improv|rais|enhanc|higher|exceed|elevat', 'уменьш|сниж|пониж', 'decreas|reduc|lower'))


# Begona harflar (30.12.2026): AI ba'zan so'zlarni yopishtirib («ofthis», «performnotarial») yoki ikki marta yozadi, orasiga «_» qo'yadi
CHIQINDI = re.compile(r"\b(?:of(?!f|ten\b|t\b)[a-z]{2,}|epiz|shamness|duression|cumpulsory|tolod|performnotarial|theof|ofthe|tothe|inthe|andthe)\b", re.I)
TAKROR = re.compile(r"\b(?!that\b|had\b|one\b)([a-z]{3,})\s+\1\b(?!-)", re.I)
CHIQ_JOYIDA = ((r'\bof cumpulsory the\b', 'of the'), (r'\boforod the\b', 'of the'), (r'\bofency of\b', 'of'), (r'\bofisters of\b', 'of'), (r'\btolod to\b', 'to'), (r'\bduression\b', 'duress'), (r'\bshamness\b', 'sham nature'))
YOT = re.compile(r'[\u0370-\u03ff\u0530-\u1dff\u2c00-\ud7ff\uf900-\ufdff\ufe70-\uffef\ufffd]')   # begona yozuv (hind, xitoy, arab...): «ofೆಂದು» (31.12.2026)
def yot_tuzat(asl, tr):   # begona yozuv faqat qolgan jumla shubhasiz butun bo'lganda olib tashlanadi; aks holda band qayta tarjima qilinadi
    if not YOT.search(tr) or YOT.search(asl): return tr
    Y = '(?:' + YOT.pattern + r'|[\u200b-\u200d])+'; P = r'\b(of|to|on|in|under|by|for|from|with|at)'
    tr = re.sub(P + r'\s*' + Y + r'\s*(?=(?:the|Projects)\b)', r'\1 ', tr)
    tr = re.sub(P + r'\s*' + Y + r'he\b', r'\1 the', tr); tr = re.sub(P + r'\s*' + Y + r'\s+(?=(?:Republic of|President of|Cabinet of)\b)', r'\1 the ', tr)
    tr = re.sub(r'\bRepublic ' + Y + r' (?=Uzbekistan)', 'Republic of ', tr); return re.sub(r'\b(has|have)' + Y + r' (?=the right)', r'\1 ', tr)
def chiqindi_tuzat(asl, tr):   # shubhasiz holatlar joyida tuzatiladi
    tr = yot_tuzat(asl, tr); tr = re.sub(r'(\b(?:19|20)\d\d) y\.(?=[\s,;)]|$)', r'\1', tr)   # «2017 y.» — ruscha «г.» izi
    tr = re.sub(r'\b([Ll])abour(?!\w* Organi[sz]ation)', r'\1abor', tr); tr = re.sub(r'\bLABOUR\b', 'LABOR', tr)   # bir xil imlo
    if '_' not in asl and '_' in tr: tr = re.sub(r'(?<=[A-Za-z])_(?=[A-Za-z])', ' ', re.sub(r'\bepiz_', 'the ', tr))
    tr = re.sub(r'\bofthis\b', 'of this', tr); tr = re.sub(r'\bperformnotarial\b', 'perform notarial', tr)
    for x, y in CHIQ_JOYIDA: tr = re.sub(x, y, tr)
    if re.search('по инициативе работника(?![а-яё])', asl, re.I) and not re.search('работодател', asl, re.I): tr = re.sub(r"\bemployer(['’]s initiative)", r'employee\1', tr)
    if not re.search(r'(?<![а-яёa-z])([а-яёa-z]{3,})\s+\1(?![а-яёa-z])', asl, re.I): tr = TAKROR.sub(r'\1', tr)
    return re.sub(r'\b(the|of|to|and|shall|be|for|is|in|by)(\s+)\1\b(?!-)', r'\1', tr)
def chiqindi_tekshir(a, t):
    y = [x for x in YOT.findall(t) if x not in a]
    if y: return 'begona yozuv: ' + ''.join(y)[:10]
    m = CHIQINDI.search(t)
    if m and m.group(0).lower() not in a.lower(): return f'begona soʻz: {m.group(0)}'
    if '_' in t and '_' not in a: return 'begona belgi: _'
    m = TAKROR.search(t)
    return f'soʻz ikki marta yozilgan: {m.group(1)}' if m else None


def tomon_tekshir(a, t):
    A, A2, B, B2 = TASHABBUS
    if A.search(a) and not B.search(a) and B2.search(t) and not A2.search(t): return 'tashabbus egasi almashgan'
    if B.search(a) and not A.search(a) and A2.search(t) and not B2.search(t): return 'tashabbus egasi almashgan'
    for A, A2, B, B2 in TOMON:
        x, y, p, q = A.search(a), B.search(a), A2.search(t), B2.search(t)
        if x and not y and q and not p: return f'tomonlar almashgan: {x.group(0)} — {q.group(0)}'
        if y and not x and p and not q: return f'tomonlar almashgan: {y.group(0)} — {p.group(0)}'
    return None


def mano_tekshir(asl, tr):
    """Ma'no tekshiruvi (ruscha manba): inkor yo'qolmasin, majburiyat va huquq almashmasin, so'z bilan yozilgan son tushib qolmasin, ish beruvchi — ijarachi emas."""
    a, t = re.sub(r'<[^>]+>', ' ', asl), re.sub(r'<[^>]+>', ' ', tr)
    if re.search(r'(?<![а-яё])(?:не|нельзя|запрещ\w+)(?![а-яё])', a, re.I) and not INKOR.search(t): return 'inkor yoʻqolgan'
    if not re.search(r'(?<![а-яё])(?:не|ни|нет|без|вне|кроме|иначе|нельзя|лишь|только|недо\w*|не\w{3,}|исключ\w*|отсутств\w*|отказ\w*|запрещ\w*|прекра\w*)(?![а-яё])', a, re.I) and re.search(r'[а-я]{4}', a) and re.search(r'\b(not|cannot|never|neither)\b', t, re.I): return 'ortiqcha inkor'
    if re.search(r'(?<![а-яё])обязан[ыао]?(?![а-яё])', a, re.I) and not re.search(r'\b(shall|must|oblig\w*|require\w*|bound|dut(y|ies)|ha(ve|s) to|order\w*|compel\w*)\b', t, re.I): return 'majburiyat yoʻqolgan'
    if re.search(r'(?<![а-яё])вправе(?![а-яё])', a, re.I) and not re.search(r'\b(rights?|may|entitled|can|could|authori\w*|empowered|allowed)\b', t, re.I): return 'huquq yoʻqolgan'
    if re.search('нанимател', a, re.I) and not re.search('работодател|трудов', a, re.I) and re.search(r'\bemployer', t, re.I): return 'nanimatel — employer emas'
    x = tomon_tekshir(a, t)
    if x: return x
    for k, v in RSON:
        if k.search(a) and not v.search(t): return 'soʻz bilan yozilgan son yoʻqolgan'
    return None


def tarjima_tekshir(asl, tr):
    """Bitta birlikning tarjimasini tekshiradi. To'g'ri bo'lsa None, aks holda sababi. Nazoratchi ham shu funksiyani ishlatadi."""
    if not isinstance(tr, str) or not tr.strip(): return "bo'sh"
    if tr == tayyor_tarjima(asl): return None   # qo'lda tekshirilgan band yoki korxona nomi
    if '```' in tr or re.match(r'\s*(translation|here is)\b', tr, re.I): return 'ortiqcha izoh'
    if KIRILL.search(tr): return 'kirill harfi qolgan: ' + ''.join(sorted(set(KIRILL.findall(tr))))[:10]
    if ozbekcha_qolgan(asl, tr): return "oʻzbekcha qolgan (oʻgirilmagan)"
    if [m.group(1).lower() for m in TEG.finditer(BOSH_TEG.sub('', asl))] != [m.group(1).lower() for m in TEG.finditer(BOSH_TEG.sub('', tr))]: return 'HTML teglari mos emas'
    a, t = raqamlar(asl), raqamlar(tr); qol = list(t)
    for r in a:
        if r in qol: qol.remove(r)
        elif len(r) == 2 and r[0] == '0' and r[1] in qol: qol.remove(r[1])   # 05 → 5
        elif len(r) == 2 and 1 <= int(r) <= 12 and re.search(r'\d\.' + r + r'\.\d{4}', asl) and OYLAR[int(r) - 1] in tr: pass   # 14.02.2025 → February 14, 2025
        elif len(r) >= 4 and re.search(r'(?<![\d,])' + f'{int(r):,}' + r'(?![\d])', tr): pass   # 30063 → 30,063
        else: return f'raqam yoʻqoldi: {r}'
    if len(qol) > 2: return f"ortiqcha raqam: {' '.join(qol[:4])}"
    la, lt = len(re.sub(r'<[^>]+>', '', asl)), len(re.sub(r'<[^>]+>', '', tr))
    qisq = la < 120 and len(re.findall(r'(?<![А-Яа-яЁё])(?:[А-ЯЁ]{3,}|(?:Гос|Мин)[а-я]{3,})', asl)) >= 2   # qisqartma nomlar ro'yxati («МИД, ИСМИ, ЦЭИ») inglizchada to'liq yoziladi
    if la >= 40 and not (0.45 <= lt / la <= (5 if qisq else 2.6)) and not (la < 90 and 0.38 <= lt / la < 0.45): return f'uzunlik mos emas ({la} → {lt})'
    if la >= 12 and lt < 3: return 'juda qisqa'
    x = chiqindi_tekshir(re.sub(r'<[^>]+>', ' | ', asl), re.sub(r'<[^>]+>', ' | ', tr))   # jadvalning ikki katagidagi bir xil so'z — takror emas
    if x: return x
    m = mano_tekshir(asl, tr)
    return f'maʼno: {m}' if m else None


def tarjima_toza(tr): return re.sub(r'[ \t]{2,}', ' ', str(tr).translate(OXSHASH)).strip()


class Tarjimon:
    """Server bilan aloqa: guvohnoma (har 4 daqiqada yangilanadi), so'rovlar orasidagi tanaffus, chegara va xatolar."""
    def __init__(self, muddat):
        self.muddat = muddat; self.tok = None; self.tv = 0; self.oxirgi = 0; self.sorov = 0; self.toxta = ''; self.ketma = 0; self.model = {}; self.kutdi = 0; self.yangi = 0; self.dam_gacha = 0; self.band = 0; self.uzun = 0
        self.url = os.environ.get('ACTIONS_ID_TOKEN_REQUEST_URL'); self.rt = os.environ.get('ACTIONS_ID_TOKEN_REQUEST_TOKEN')
        if not self.url or not self.rt: self.toxta = 'guvohnoma yoʻq (GitHub Actions tashqarisida)'

    def token(self):
        if self.tok and time.time() - self.tv < 240: return self.tok
        rq = urllib.request.Request(self.url + ('&' if '?' in self.url else '?') + 'audience=thehisobchi-nazorat', headers={'Authorization': 'bearer ' + self.rt})
        with urllib.request.urlopen(rq, timeout=30, context=CTX) as r: self.tok = json.load(r)['value']; self.tv = time.time()
        return self.tok

    def post(self, tana, t=150):
        tana = dict(tana, token=self.token())
        rq = urllib.request.Request(TARJIMA_URL, data=json.dumps(tana, ensure_ascii=False).encode('utf-8'), headers={'Content-Type': 'application/json', **UA})
        try:
            with urllib.request.urlopen(rq, timeout=t, context=CTX) as r: return r.status, json.load(r)
        except urllib.error.HTTPError as e:
            try: return e.code, json.loads(e.read().decode('utf-8', 'ignore') or '{}')
            except Exception: return e.code, {}

    def kun(self):
        try: k, j = self.post({'holat': 1}, 30); return j if k == 200 else None
        except Exception: return None

    def tarjima(self, manba, matnlar, muhim, qayta=False):
        """→ tarjimalar ro'yxati yoki None (self.toxta — butunlay to'xtash sababi)."""
        if self.toxta: return None
        if time.time() > self.muddat: self.toxta = 'vaqt'; return None
        kut = self.oxirgi + TARJIMA_ORALIQ - time.time()
        if kut > 0: time.sleep(kut)
        self.oxirgi = time.time(); self.sorov += 1
        for _ in range(8):
            try: k, j = self.post({'manba': manba, 'muhim': bool(muhim), 'qayta': bool(qayta), 'matnlar': matnlar})
            except Exception as e: k, j = 0, {'xato': str(e)[:100]}
            if k == 502 and re.search(r'gemini 50\d|time', ' '.join(j.get('xatolar') or []), re.I) and self.band < 14:   # Google serveri band: to'xtamay, biroz kutib qayta so'raydi
                self.band += 1; j = dict(j, kut=(30, 60, 90, 120)[min(_, 3)]); k = 429 if time.time() + j['kut'] < self.muddat else 502
            kut = float(j.get('kut') or 0) if k == 429 else 0   # daqiqalik chegara: server aytgancha kutib, o'sha so'rovni takrorlaydi
            if kut > 150:   # server 3–15 daqiqa kutishni so'rasa, ish to'xtamaydi (31.12.2026: ikki safar bitta so'rovdan keyin behuda tugagan) — bir ishga tushishda ko'pi bilan 3 marta
                if kut > 1000 or self.uzun >= 3: break
                self.uzun += 1
            if kut <= 0 or time.time() + kut + 60 > self.muddat: break
            time.sleep(kut + 1); self.oxirgi = time.time(); self.kutdi += 1
        if k == 200 and isinstance(j.get('tarjima'), list) and len(j['tarjima']) == len(matnlar):
            self.ketma = 0; self.model[j.get('model', '?')] = self.model.get(j.get('model', '?'), 0) + 1; return j['tarjima']
        if k == 429 and j.get('xato') == 'ai': k = 502
        if k == 429: self.dam_gacha = int(time.time() + float(j.get('kut') or 0)); self.toxta = f"kunlik chegara (server: {j.get('kut', '?')} soniyadan keyin)"; return None
        if k == 401: self.tok = None
        self.ketma += 1
        if self.ketma >= 4: self.toxta = f'ketma-ket 4 ta xato (oxirgisi: {k} {str(j.get("xato", ""))[:60]} {"; ".join(j.get("xatolar") or [])[:160]})'
        return None


def matn_toliq(O, lid, til):
    """Hujjatning to'liq matni (katta hujjat boblari bilan birga) yoki None."""
    p = matn_yol(O, lid, til)
    if not os.path.exists(p): return None
    d = json.load(gzip.open(p))
    if d.get('bob'):
        q = []
        for b in d['bob']:
            pb = p[:-8] + f"-{b['n']}.json.gz"
            if not os.path.exists(pb): return None
            q += json.load(gzip.open(pb))['qismlar']
        d = dict(d, qismlar=q); d.pop('bob', None); d.pop('mund', None)
    return d


def kesh_yol(O, lid): return os.path.join(O, 'tarjima', 'kesh', '%02d' % (int(lid) % 100), f'{lid}.json.gz')


def hujjat_tarjima(O, lid, tur, v, hs, T, bs):
    """Bitta hujjatni inglizchaga o'giradi. → (holat, nom, belgi): holat 'tayyor' | 'chala' (vaqt yoki chegara — bajarilgani keshda qoladi,
    keyingi safar davom etadi) | 'xato' (ba'zi bo'laklar tekshiruvdan o'tmadi: hujjat chiqarilmaydi) | 'manbasiz'."""
    manba = 'ru' if (hs.get('ru') and not hs['ru'].get('matnsiz')) else 'yn'
    d = matn_toliq(O, lid, manba)
    if not d or not d.get('qismlar'): return 'manbasiz', None, None
    segs = list(segmentlar(d['qismlar'])); qoliplar = [birliklar(s) for s in segs]
    birlik = [b[1] for q in qoliplar for b in q if b[0] == 'b']
    nom_asl = str(d.get('nom') or v['nom'].get(manba) or v['nom']['yn']); belgi_asl = str(d.get('belgi') or v['belgi'].get(manba) or v['belgi']['yn'] or '')
    birlik += [x for x in (nom_asl, belgi_asl) if x.strip() and HARF.search(x)]
    # kesh (hujjat bo'yicha): manba bo'lagining izi → tekshirilgan tarjima. Manba yangilansa, o'zgarmagan bo'laklar qayta yuborilmaydi;
    # vaqt yoki chegara tugab ish to'xtasa, keyingi safar qolgan joyidan davom etadi.
    kp = kesh_yol(O, lid); kesh = {}
    if os.path.exists(kp):
        try:
            k0 = json.load(gzip.open(kp))
            if k0.get('oq') == TARJIMA_NUSXA and k0.get('asos') == manba: kesh = k0.get('t') or {}
        except Exception: kesh = {}
    for b in birlik:   # keshdagi eski tarjimalar bugungi tekshiruvdan qayta o'tadi: tekshiruv kuchaysa, o'tmagani qayta tarjima qilinadi
        if tayyor_tarjima(b): kesh[iz(b)] = tayyor_tarjima(b); continue
        if iz(b) in kesh:
            kesh[iz(b)] = atama_tuzat(b, kesh[iz(b)])
            if tarjima_tekshir(b, kesh[iz(b)]): del kesh[iz(b)]
    kerak = []; korildi = set()
    for b in birlik:
        h = iz(b)
        if h not in kesh and h not in korildi: kerak.append(b); korildi.add(h)
    muhim = tur in ('kodeks', 'qonun'); xatolar = []
    def yubor(paket, muh, qayta=False):
        tr = T.tarjima(manba, paket, muh, qayta)
        if tr is None: return None
        yomon = []
        for a, t in zip(paket, tr):
            t2 = atama_tuzat(a, tarjima_toza(t)); sab = tarjima_tekshir(a, t2)
            if sab: yomon.append((a, sab))
            else: kesh[iz(a)] = t2; T.yangi += 1
        return yomon
    i = 0
    while i < len(kerak) and not T.toxta:
        paket = []; hajm = 0
        while i < len(kerak) and len(paket) < TARJIMA_BOLAK and (not paket or hajm + len(kerak[i]) <= TARJIMA_HAJM): paket.append(kerak[i]); hajm += len(kerak[i]); i += 1
        yomon = yubor(paket, muhim)
        if yomon is None: i -= len(paket); break
        if len(yomon) > 1:   # o'tmaganlari avval birga qayta so'raladi (kunlik so'rovlar tejaladi), shundan keyin ham o'tmagani — yakka holda
            y1 = yubor([x[0] for x in yomon], True, True)
            if y1 is None: i = len(kerak) + 1; break
            yomon = y1
        if len(yomon) > 8: xatolar += [f'{x[1]}: «{x[0][:70]}»' for x in yomon[8:]]; yomon = yomon[:8]   # yakka so'rovlar chegaralanadi: kunlik limit bitta hujjatga ketib qolmasin
        for a, sab in yomon:   # tekshiruvdan o'tmagan bo'lak — yakka holda, kuchli model bilan yana bir marta
            y2 = yubor([a], True, True)
            if y2 is None: i = len(kerak) + 1; break
            if y2: xatolar.append(f'{y2[0][1]}: «{a[:70]}»')
    kerakli = {iz(b) for b in birlik}
    def kesh_yoz():
        os.makedirs(os.path.dirname(kp), exist_ok=True)
        with open(kp, 'wb') as f:
            with gzip.GzipFile(fileobj=f, mode='wb', mtime=0) as g: g.write(json.dumps({'oq': TARJIMA_NUSXA, 'asos': manba, 't': {h: t for h, t in kesh.items() if h in kerakli}}, ensure_ascii=False, separators=(',', ':'), sort_keys=True).encode('utf-8'))
    if not all(h in kesh for h in kerakli):
        kesh_yoz()
        if xatolar and i == len(kerak):   # hamma bo'lak yuborildi, lekin ba'zilari tekshiruvdan o'tmadi — hujjat chiqarilmaydi (eski tarjimasi bo'lsa, o'sha qoladi)
            hs['en'] = dict(hs.get('en') or {}, mt=1, xato=len(xatolar), sabab=xatolar[:3], xtek=bs, xq=TEKSHIR_NUSXA, xtahrir=(hs.get(manba) or {}).get('tahrir', ''))
            return 'xato', None, None
        return 'chala', None, None
    tr_seg = [''.join(x[1] if x[0] == 'm' else kesh[iz(x[1])] for x in q) for q in qoliplar]
    q_en = segment_qoy(d['qismlar'], tr_seg)
    tz = lambda s: kesh.get(iz(s), s) if s.strip() and HARF.search(s) else s
    den = {k: d[k] for k in ('id', 'tur', 'sana', 'tahrir', 'manba', 'ru') if k in d}
    den.update({'til': 'en', 'nom': tz(nom_asl), 'belgi': tz(belgi_asl), 'olingan': bs, 'mt': 1, 'asos': manba, 'oq': TARJIMA_NUSXA, 'qismlar': q_en})
    hajm = sum(len(json.dumps(x, ensure_ascii=False)) for x in q_en)
    nb = matn_saqla(O, lid, 'en', den, hajm); kesh_yoz()
    hs['en'] = {'mt': 1, 'tahrir': d.get('tahrir', ''), 'tek': bs, 'olingan': bs, 'hajm': hajm, 'bob': nb, 'modda': sum(1 for x in q_en if x[0] == 'm'), 'asos': manba, 'asos_tahrir': (hs.get(manba) or {}).get('tahrir', ''), 'oq': TARJIMA_NUSXA}
    return 'tayyor', den['nom'], den['belgi']


def tarjima_kerakmi(hs, bog):
    """Hujjatga AI tarjimasi kerakmi: rasmiy inglizchasi yo'q, manba matni bor, tarjima yo'q yoki eskirgan."""
    if bog.get('en'): return False   # lex.uz da rasmiy inglizcha matn bor — o'sha olinadi
    if not (hs.get('yn') or {}).get('tug'): return False   # lex.uz dagi til tugmalari hali ko'rilmagan: rasmiy inglizchasi yoki ruschasi bo'lishi mumkin
    if bog.get('ru') and not hs.get('ru'): return False   # ruscha rasmiy matn topilgan, hali olinmagan — tarjima o'shandan qilinadi
    manba = 'ru' if (hs.get('ru') and not hs['ru'].get('matnsiz')) else 'yn'
    m = hs.get(manba)
    if not m or m.get('matnsiz') or not m.get('hajm'): return False
    e = hs.get('en')
    if not e: return True
    if not e.get('mt'): return False
    if e.get('xato') and e.get('xq') != TEKSHIR_NUSXA: return True
    if e.get('xato'):   # tekshiruvdan o'tmagan: 2 kundan keyin yoki manba yangilansa qayta urinadi
        try: return (datetime.date.today() - datetime.datetime.strptime(e.get('xtek', ''), '%d.%m.%Y').date()).days >= 2 or e.get('xtahrir') != m.get('tahrir', '')
        except Exception: return True
    if not e.get('hajm'): return True
    return e.get('asos') != manba or e.get('asos_tahrir') != m.get('tahrir', '') or e.get('oq') != TARJIMA_NUSXA


# ---- boglam/<tur>.json: lex.uz hujjat sahifasidagi til tugmalaridan topilgan bog'lanishlar va inglizcha nomlar.
#      Ro'yxat (royxat/) har safar lex.uz dan qayta yig'iladi, shuning uchun bu ma'lumot alohida saqlanadi va ro'yxatga qo'shib boriladi.
RU_TUGMA = re.compile(r'''openUrl\('/(?:uz|ru|en)/docs/(\d+)'\)"\s+title="На русском"''')
EN_TUGMA = re.compile(r'''openUrl\('/(?:uz|ru|en)/docs/(\d+)'\)"\s+title="In english"''', re.I)


def tugmalar(sah):
    """Hujjat sahifasidagi til tugmalari: {'ru': id, 'en': id} (bori)."""
    out = {}
    m = RU_TUGMA.search(sah)
    if m: out['ru'] = int(m.group(1))
    m = EN_TUGMA.search(sah)
    if m: out['en'] = int(m.group(1))
    return out


def sarlavha(sah):
    m = re.search(r'<title>\s*(.*?)\s*</title>', sah, re.S)
    if not m: return ''
    return re.sub(r'^\s*\d\d\.\d\d\.\d{4}\.\s*', '', _toza(m.group(1)))[:500]


def boglam_qosh(v, b):
    """Ro'yxat yozuviga bog'lamdagi ma'lumot: ruscha id va nom (ro'yxatda topilmagan bo'lsa), inglizcha nom va belgi."""
    if not b: return v
    if not v.get('ru') and b.get('ru'):
        v['ru'] = b['ru']
        if b.get('ru_nom'): v['nom']['ru'] = b['ru_nom']
    if b.get('nom_en'): v['nom']['en'] = b['nom_en']
    if b.get('belgi_en'): v['belgi']['en'] = b['belgi_en']
    return v



OZSINOV = [   # tarjima tekshiruvining o'z sinovi: robot har safar avval shuni o'tkazadi; o'tmasa tarjima qilinmaydi
    ('Статья 5. Срок — 10 дней, 1 000 сумов.', 'Article 5. The term is 10 days, 1,000 soums.', None),
    ('Статья 5. Срок — 10 дней.', 'Article 5. The term is 15 days.', 'raqam'),
    ('Статья 5. Срок — 10 дней.', 'Article 5. Срок is 10 days.', 'kirill'),
    ('Текст<br>второй <b>жирный</b>', 'Text<br>second <b>bold</b>', None),
    ('Текст<br>второй <b>жирный</b>', 'Text second bold', 'teg'),
    ('Утвердить положение о порядке выдачи лицензий согласно приложению.', 'Approve.', 'uzunlik'),
    ('Утвердить положение.', '```Approve the regulation.```', 'izoh'),
    ('ХI БЎЛИМ', 'SECTION ХI', 'kirill'),
    ('Suv obyektlaridan foydalanish ushbu Qonunga muvofiq amalga oshiriladi.', 'Suv obyektlaridan foydalanish ushbu Qonunga muvofiq amalga oshiriladi.', 'ozbekcha'),
    ('Umumiy qoidalar', 'Umumiy qoidalar', 'ozbekcha'),
    ('Umumiy qoidalar', 'General Provisions', None),
    ('Наниматель не вправе передавать помещение.', 'The tenant has the right to transfer the premises.', 'inkor'),
    ('Наниматель не вправе передавать помещение.', 'The tenant shall not have the right to transfer the premises.', None),
    ('Собственник вправе продать дом.', 'The owner shall sell the house.', 'huquq'),
    ('Собственник обязан уплатить налог.', 'The owner may pay the tax.', 'majburiyat'),
    ('Договор заключается сроком до пяти лет.', 'The contract is concluded for a term of up to three years.', 'son'),
    ('Договор заключается сроком до пяти лет.', 'The contract is concluded for a term of up to five years.', None),
    ('Если наниматель не внес плату', 'If the employer has not paid', 'employer'),
    ('Указ Президента, от 05.02.2025 г. № УП-23', 'Presidential Decree No. UP-23 of February 5, 2025', None),
    ('Указ Президента, от 14.02.2025 г. № УП-23', 'Presidential Decree No. UP-23 of March 14, 2025', 'raqam'),
    ('Oʻzbekneftgaz AJ va Oʻzbekiston temir yoʻllari AJ', 'Oʻzbekneftgaz JSC and Oʻzbekiston Temir Yoʻllari JSC', None),
    ('Shavkat Mirziyoyev', 'Shavkat Mirziyoyev', None),
    ('ООО «Buxoro shahar sharobsavdo»', 'LLC “Buxoro shahar sharobsavdo”', None),
    ('«Umumiy qoidalar va boʻlim»', '“Umumiy qoidalar va boʻlim”', 'ozbekcha'),
    ('статьей 215^5<sup> </sup>настоящего Кодекса', 'Article 215^5 of this Code', None),
    ('статьей 215<sup>5</sup> настоящего Кодекса', 'Article 215 of this Code, 5', 'teg'),
    ('штраф подлежит уменьшению в два раза', 'the fine shall be reduced by half', None),
    ('не допускать применение детского труда;', 'to prevent the use of child labour;', None),
    ('в размере 30063 тыс долларов США', 'in the amount of 30,063 thousand US dollars', None),
    ('в размере 30063 тыс долларов США', 'in the amount of 30,065 thousand US dollars', 'raqam'),
    ('Уполномоченный при Президенте Республики', 'Ombudsman under the President ofೆಂದು the Republic', 'begona yozuv'),
    ('28-bob. Suvga doir davlatlararo munosabatlar', '28-bob. Suvga doir davlatlararo munosabatlar', 'ozbekcha'),
]


def tarjima_ozsinov():
    xato = []
    for a, t, kut in OZSINOV:
        r = tarjima_tekshir(a, t)
        if (r is None) != (kut is None): xato.append(f'«{t}»: kutilgan {kut}, natija {r}')
    if tarjima_tekshir('ХI БЎЛИМ', tarjima_toza('SECTION ХI')) is not None: xato.append("kirill o'xshash harf tuzatilmadi")
    for a, t, k in (('Если наниматель не внес плату', 'If the employer fails to pay', 'If the tenant fails to pay'), ('ПУБЛИЧНЫЙ СЕРВИТУТ', 'PUBLIC EASEMENT', 'PUBLIC SERVITUDE'), ('Недоимка и налоговая задолженность', 'Tax arrears and tax debt', 'Tax arrears and tax debt'),
                    ('Налоговая задолженность взыскивается', 'Tax arrears are collected', 'Tax debt is collected'), ('Договор найма жилого помещения', 'Lease agreement for residential premises', 'Tenancy agreement for residential premises')):
        if atama_tuzat(a, t) != k: xato.append(f'atama: «{t}» → «{atama_tuzat(a, t)}»')
    for a, t, k in (('по инициативе работника', "on the employer's initiative", "on the employee's initiative"), ('Законы Республики обязательны', 'Laws_of the the Republic are mandatory', 'Laws of the Republic are mandatory'), ('дача согласия', 'giving giving consent ofthis', 'giving consent of this'), ('Президент Республики', 'President ofೆಂದು the Republic', 'President of the Republic'), ('от 29.08.2017 г. № 440', 'dated 29.08.2017 y. No. 440', 'dated 29.08.2017 No. 440')):
        if atama_tuzat(a, t) != k: xato.append(f'begona: «{t}» → «{atama_tuzat(a, t)}»')
    if tarjima_tekshir('<table><tr><td>Срок</td><td>Срок</td></tr></table>', '<table><tr><td>Term</td><td>Term</td></tr></table>') is not None: xato.append('jadval kataklari takror deb olindi')
    for a, t in (('Договор расторгнут по инициативе работодателя.', "The contract was terminated on the employee's initiative."), ('Продавец обязан передать товар.', 'The buyer shall transfer the goods.'), ('Совершение преступления', 'Commission ofency of a crime')):
        if tarjima_tekshir(a, t) is None: xato.append(f'oʻtib ketdi: «{t}»')
    s = 'Матн<br>' + 'Gap. ' * 3000; q = birliklar(s)
    if ''.join(x[1] for x in q) != s.replace('  ', ' ') and ''.join(x[1] for x in q).replace(' ', '') != s.replace(' ', ''): xato.append("uzun xatboshi bo'linganda matn yo'qoldi")
    t = '<table><tbody><tr><td>Номи</td><td>1 000</td></tr></tbody></table>'; q = birliklar(t)
    if [x[1] for x in q if x[0] == 'b'] != ['Номи'] or ''.join(x[1] for x in q) != t: xato.append("jadval kataklarga to'g'ri bo'linmadi")
    return xato


ATAMA_SANOQ = [0]


def juftlar(a, t):
    """Jadvalli segment → [(manba katagi, tarjima katagi)] yoki None (jadval emas yoki tuzilma mos emas)."""
    if '<td' not in a: return None
    x, y = re.split(r'(<[^>]+>)', a), re.split(r'(<[^>]+>)', t)
    if x[1::2] != y[1::2]: return None
    return [(p.strip(), q.strip()) for p, q in zip(x[::2], y[::2]) if p.strip() and HARF.search(p)]


def juft_atama(a, t):
    if '<td' in a:
        x, y = re.split(r'(<[^>]+>)', a), re.split(r'(<[^>]+>)', t)
        if x[1::2] == y[1::2]: return [(p, q if i % 2 or not q.strip() else q[:len(q) - len(q.lstrip())] + atama_tuzat(p.strip(), q.strip()) + q[len(q.rstrip()):]) for i, (p, q) in enumerate(zip(x, y))]
    return [(a, atama_tuzat(a, t))]


def tarjima_nazorat(O, H, hammasi, n, bs):
    """Tarjima nazoratchisi: chiqarilgan AI tarjimalarini navbat bilan (eng uzoq tekshirilmaganidan) qayta tekshiradi — manba matni bilan
    tuzilma (bo'laklar soni, modda raqamlari) va har bir bo'lak (tarjima_tekshir). Buzilgani olib tashlanadi va qayta tarjima navbatiga tushadi."""
    roy = []
    for lid, (tur, v) in hammasi.items():
        e = (H[tur].get(str(lid)) or {}).get('en') or {}
        if e.get('mt') and e.get('hajm'): roy.append((e.get('ntek', '01.01.2000'), lid, tur))
    roy.sort(key=lambda x: (x[0][6:], x[0][3:5], x[0][:2])); tekshirildi = 0; buzuq = []
    for _, lid, tur in roy[:n]:
        hs = H[tur][str(lid)]; e = hs['en']; tekshirildi += 1
        d = matn_toliq(O, lid, e.get('asos', 'ru')); en = matn_toliq(O, lid, 'en'); sabab = None
        if not d or not en: sabab = 'fayl yoʻq'
        else:
            sa, se = list(segmentlar(d['qismlar'])), list(segmentlar(en['qismlar']))
            ma = [x[1] for x in d['qismlar'] if x[0] == 'm']; me = [x[1] for x in en['qismlar'] if x[0] == 'm']
            if len(sa) != len(se): sabab = f"bo'laklar soni: {len(sa)} → {len(se)}"
            elif ma != me: sabab = 'modda raqamlari mos emas'
            elif e.get('asos_tahrir') != (hs.get(e.get('asos', 'ru')) or {}).get('tahrir', ''): sabab = None   # manba yangilangan — oddiy qayta tarjima navbatida
            else:
                s2 = [''.join(y for _, y in juft_atama(a, t)) for a, t in zip(sa, se)]
                if s2 != se:   # atamalar qoidaga keltiriladi — hujjat saytdan tushmasdan, joyida tuzatiladi
                    q2 = segment_qoy(en['qismlar'], s2); hj = sum(len(json.dumps(x, ensure_ascii=False)) for x in q2)
                    e['bob'] = matn_saqla(O, lid, 'en', dict(en, qismlar=q2), hj); e['hajm'] = hj; ATAMA_SANOQ[0] += 1; se = s2
                for a, t in zip(sa, se):
                    if HARF.search(a) and a.strip():
                        j = juftlar(a, t)   # jadval kataklari alohida-alohida tekshiriladi (tarjima paytidagidek)
                        r = next((q for q in (tarjima_tekshir(x, y) for x, y in j) if q), None) if j else tarjima_tekshir(a, t)
                        nb = sum(1 for x in birliklar(a) if x[0] == 'b')
                        if r and not (nb > 1 and (r.startswith('uzunlik') or r.startswith('ortiqcha raqam'))): sabab = f'{r}: «{a[:60]}»'; break
        if sabab:
            matn_ochir(O, lid, 'en'); hs.pop('en', None); buzuq.append(f'{tur} {lid}: {sabab}')
        else: e['ntek'] = bs
    return tekshirildi, buzuq


TARJIMA_YOQ = os.environ.get('HUJJAT_TARJIMA', '1') != '0'


# THAI yordamchisi uchun kodekslar indeksi: har modda — alohida bo'lak (uzuni xatboshilar bo'yicha bo'linadi).
THAI_KODEKS = {6257288: ('Mehnat kodeksi', 'Трудовой кодекс'), 4674902: ('Soliq kodeksi', 'Налоговый кодекс'), 111189: ('Fuqarolik kodeksi (1-qism)', 'Гражданский кодекс (часть первая)'), 180552: ('Fuqarolik kodeksi (2-qism)', 'Гражданский кодекс (часть вторая)'),
    97664: ('Maʼmuriy javobgarlik kodeksi', 'Кодекс об административной ответственности'), 104720: ('Oila kodeksi', 'Семейный кодекс'), 106136: ('Uy-joy kodeksi', 'Жилищный кодекс'), 152653: ('Yer kodeksi', 'Земельный кодекс'), 6445145: ('Konstitutsiya', 'Конституция'), 2876354: ('Bojxona kodeksi', 'Таможенный кодекс')}
TH_SHARD, TH_GR, TH_UZ = 512, 6, 1250
def th_sodda(s):
    s = s.lower()
    for a, b in (('ö','o'),('ğ','g'),('ş','sh'),('ç','ch'),('ё','е')): s = s.replace(a, b)
    return re.sub(r"[‘’ʻʼ'`\"«»]", '', s)
def th_soz(s): return [w[:6] for w in re.findall(r'[a-zа-яўқғҳ0-9]+', th_sodda(s)) if len(w) > 1]
def th_shard(w):
    h = 0
    for c in w: h = (h * 31 + ord(c)) % 1000003
    return h % TH_SHARD
def thai_indeks(O):
    J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    for til in ('yn', 'ru'):
        d = []
        for i, nom in THAI_KODEKS.items():
            pap = os.path.join(O, 'matn', '%02d' % (i % 100)); q = []; bosh = None
            fn = lambda s='': os.path.join(pap, f'{i}-{til}{s}.json.gz')
            if not os.path.exists(fn()): continue
            bosh = json.load(gzip.open(fn())); q = list(bosh.get('qismlar') or [])
            for b in bosh.get('bob') or []:
                if os.path.exists(fn(f"-{b['n']}")): q += json.load(gzip.open(fn(f"-{b['n']}"))).get('qismlar') or []
            bob = ''; korilgan = set()
            for x in q:
                if x[0] == 's': bob = x[2]; continue
                if x[0] != 'm' or not x[1]: continue
                xat = [str(p if isinstance(p, str) else (p[-1] if p and isinstance(p[-1], str) else '')).strip() for p in x[4] or []]; xat = [p for p in xat if p]
                if not xat or x[1] in korilgan: continue
                korilgan.add(x[1]); r = str(x[1]); kor = re.sub(r'\^(\d+)', lambda m: m[1].translate(str.maketrans('0123456789', '⁰¹²³⁴⁵⁶⁷⁸⁹')), r)
                sar = (f'{kor}-modda' if til == 'yn' else f'Статья {kor}') + (('. ' + x[2]) if x[2] else ''); url = f"{i}?m={r.replace('^', '-')}"
                bol = []; t = ''
                for p in xat:
                    while len(p) > TH_UZ: k = p.rfind(' ', 0, TH_UZ); k = k if k > 200 else TH_UZ; bol += [t] if t else []; t = ''; bol.append(p[:k]); p = p[k:].strip()
                    if t and len(t) + len(p) > TH_UZ: bol.append(t); t = p
                    else: t = (t + '\n' + p) if t else p
                if t: bol.append(t)
                for n, b in enumerate(bol): d.append((nom[0 if til == 'yn' else 1], sar, url, b, bob, n))   # n — moddaning nechanchi qismi: THAI bosh qismni ham o'qiydi
        if len(d) < 4000: raise ValueError(f'moddalar kam: {til} {len(d)}')   # matn yo\'qolgan bo\'lsa eski baza saqlanadi
        iz = hashlib.md5(J(d).encode()).hexdigest()[:10]; chiq = os.path.join(O, 'thai', til); mf = os.path.join(chiq, 'meta.json')
        if os.path.exists(mf) and json.load(open(mf, encoding='utf-8')).get('iz') == iz: continue   # o'zgarmagan
        post = collections.defaultdict(list); uz = []
        for n, x in enumerate(d):
            w = th_soz(' '.join((x[0], x[1], x[1], x[4], x[3]))); uz.append(len(w))
            for s, c in collections.Counter(w).items(): post[s] += [n, c]
        shutil.rmtree(chiq, ignore_errors=True); os.makedirs(chiq); q = [dict() for _ in range(TH_SHARD)]
        for s, p in sorted(post.items()): q[th_shard(s)][s] = p
        def yoz(o, f): open(os.path.join(chiq, f), 'w', encoding='utf-8').write(J(o))
        for k in range(TH_SHARD): yoz(q[k], f'ix-{k:02d}.json')
        for g in range(0, len(d), TH_GR): yoz([list(x[:4]) + ([x[5]] if x[5] else []) for x in d[g:g + TH_GR]], f'b-{g // TH_GR:03d}.json')
        yoz({s: len(p) // 2 for s, p in sorted(post.items()) if len(s) >= 3 and len(p) >= 6 and not s.isdigit()}, 'soz.json')
        yoz({'N': len(d), 'iz': iz, 'avg': round(sum(uz) / len(uz), 3), 'len': uz, 'gr': TH_GR, 'shard': TH_SHARD}, 'meta.json')
        print('THAI indeksi:', til, len(d), "bo'lak,", len(post), "so'z")

def main():
    a = sys.argv[1:]; boshi = time.time(); O = os.path.abspath(a[a.index('--ombor') + 1])
    turlar = [x for x in (a[a.index('--tur') + 1].split(',') if '--tur' in a else TUR) if x in TUR]
    daqiqa = float(os.environ.get('HUJJAT_DAQIQA', '45')); bs = datetime.date.today().strftime('%d.%m.%Y')
    ogoh = []; xato = []; qxato = []; yangi = 0; tekshirildi = 0; matnsiz = 0
    # 1) ro'yxatlar: umumiy vaqtning ko'pi bilan 40 foizi
    hammasi = {}   # id → (tur, yozuv)
    B = {}         # tur → boglam (til tugmalaridan topilgan ruscha/inglizcha bog'lanishlar, inglizcha nomlar)
    # ro'yxati hali to'lmagan turlar oldin; ro'yxatlarga umumiy vaqtning 45 foizigacha (to'lmagani bo'lsa — 70 foizigacha)
    def toliqmi(t): return bool(j_oq(os.path.join(O, 'royxat', t, 'index.json'), {}).get('toliq'))
    rmuddat = boshi + daqiqa * 60 * (0.45 if all(toliqmi(t) for t in turlar) else 0.7)
    for n, tur in enumerate(sorted(turlar, key=toliqmi)):
        try:
            ix, chiqqan = royxat(O, tur, ogoh, rmuddat, '--royxat' in a)
        except Exception as e:
            xato.append(f"ro'yxat ({tur}): {str(e)[:140]}"); ix = j_oq(os.path.join(O, 'royxat', tur, 'index.json'), {'yil': {}}); chiqqan = []
        hp = os.path.join(O, 'holat', f'{tur}.json'); holat = j_oq(hp)
        for lid in chiqqan:   # kuchini yo'qotgan: matn, tarjima keshi va holat olib tashlanadi
            matn_ochir(O, lid)
            if os.path.exists(kesh_yol(O, lid)): os.remove(kesh_yol(O, lid))
            holat.pop(str(lid), None); print(f'- kuchini yoʻqotgan, olib tashlandi: {tur} {lid}', flush=True)
        j_yoz(hp, holat)
        B[tur] = j_oq(os.path.join(O, 'boglam', f'{tur}.json'))
        for y in ix['yil']:
            for v in j_oq(os.path.join(O, 'royxat', tur, f'{y}.json'), []): hammasi[v['id']] = (tur, boglam_qosh(v, B[tur].get(str(v['id']))))
        print(f"ro'yxat ({tur}): jami {ix.get('jami', 0)} ta ({'hamma yillar' if ix.get('toliq') else 'hali hamma yillar emas'})", flush=True)
    # 2) matnlar: avval hali olinmaganlar (yangilari oldin), so'ng eng uzoq tekshirilmaganlarning tahrir sanasi
    H = {tur: j_oq(os.path.join(O, 'holat', f'{tur}.json')) for tur in turlar}
    def sk(v): s = v['sana']; return (s[6:], s[3:5], s[:2])
    def bg(lid): return B[hammasi[lid][0]].setdefault(str(lid), {})
    juft = [(lid, til) for lid, (tur, v) in hammasi.items() for til in TILLAR if til in ('yn', 'oz') or (til == 'ru' and v.get('ru')) or (til == 'en' and (B[tur].get(str(lid)) or {}).get('en'))]
    def yoqmi(x):   # matn hali olinmagan (rasmiy inglizcha matn topilgan, lekin hozir AI tarjimasi turgan bo'lsa — ham)
        h = H[hammasi[x[0]][0]].get(str(x[0]), {})
        return x[1] not in h or (x[1] == 'en' and h['en'].get('mt'))
    yoq = sorted([x for x in juft if yoqmi(x)], key=lambda x: (-list(TUR).index(hammasi[x[0]][0]) if hammasi[x[0]][0] in ('kodeks', 'qonun') else -9, sk(hammasi[x[0]][1]), x[0], -TILLAR.index(x[1])), reverse=True)   # avval kodekslar, so'ng qonunlar, keyin qolganlari — yangilari oldin
    def tk(x): t = H[hammasi[x[0]][0]][str(x[0])][x[1]].get('tek', '01.01.2000'); return (t[6:], t[3:5], t[:2])
    bor = sorted([x for x in juft if not yoqmi(x) and H[hammasi[x[0]][0]][str(x[0])][x[1]].get('tek') != bs], key=tk)
    ketma = 0; urinish = 0; saqlangan = time.time()
    def saqla():
        for tur in turlar: j_yoz(os.path.join(O, 'holat', f'{tur}.json'), H[tur]); j_yoz(os.path.join(O, 'boglam', f'{tur}.json'), {k: b for k, b in B[tur].items() if b})
    # o'qish qoidasi yangilangan (NUSXA) bo'lsa, eski qoida bilan olingan matnlar navbatsiz yangilanadi: avval kodeks va qonunlar
    asos = lambda x: hammasi[x[0]][0] in ('kodeks', 'qonun')
    eskiq = [x for x in juft if (H[hammasi[x[0]][0]].get(str(x[0]), {}).get(x[1]) or {}).get('oq') not in (None, '', lexoqi.NUSXA)]
    eskiq.sort(key=lambda x: (list(TUR).index(hammasi[x[0]][0]), x[0]))
    es = set(eskiq); bor = [x for x in bor if x not in es]
    # til tugmalari hali ko'rilmagan hujjatlar (AI tarjimasidan oldin rasmiy ruscha va inglizcha matn izlanadi): kodeks, qonun, farmon oldin
    tugk = set(); tugsiz = [x for x in bor if x[1] == 'yn' and not H[hammasi[x[0]][0]][str(x[0])]['yn'].get('tug')]
    ts0 = set(tugsiz); tugsiz += [(lid, 'yn') for lid, (tur, v) in hammasi.items() if (lid, 'yn') not in ts0 and (H[tur].get(str(lid)) or {}).get('yn') and not H[tur][str(lid)]['yn'].get('tug')]
    ts = set(tugsiz); es2 = set(eskiq); tugsiz = [x for x in tugsiz if x not in es2]; bor = [x for x in bor if x not in ts]
    tugsiz.sort(key=lambda x: (list(TUR).index(hammasi[x[0]][0]), [-int(c) for c in ''.join(sk(hammasi[x[0]][1])) if c.isdigit()]))
    navbat = [x for x in yoq if asos(x)] + [x for x in eskiq if asos(x)] + [x for x in tugsiz if hammasi[x[0]][0] in ('kodeks', 'qonun', 'farmon')] + [x for x in yoq if not asos(x)] + [x for x in eskiq if not asos(x)] + [x for x in tugsiz if hammasi[x[0]][0] not in ('kodeks', 'qonun', 'farmon')] + bor
    # AI ning kunlik chegarasi tugagan bo'lsa (oldingi ishga tushish holat.json ga yozgan), tarjimaga vaqt ajratilmaydi — hammasi lex.uz matnlariga ketadi
    eski_t = (j_oq(os.path.join(O, 'holat.json')) or {}).get('tarjima') or {}; ai_dam = float(eski_t.get('dam_gacha') or 0) > boshi + daqiqa * 60
    kop = sum(1 for x in tugsiz) + sum(1 for x in yoq) > 500
    if kop: daqiqa = max(daqiqa, 60) if daqiqa >= 45 else daqiqa   # navbat katta: GitHub dagi 75 daqiqalik chegara ichida uzoqroq ishlaydi
    matn_tugash = boshi + daqiqa * 60 * (0.62 if TARJIMA_YOQ and not ai_dam else 0.92)   # qolgan vaqt — inglizcha tarjimaga
    print(f'matnlarga {round((matn_tugash - boshi) / 60)} daqiqa' + (' (AI kunlik chegarasi tugagan, tarjima kutmoqda)' if ai_dam else ''), flush=True)
    for lid, til in navbat:
        if time.time() > matn_tugash: print('vaqt chegarasi — qolgani keyingi ishga tushishda', flush=True); break
        tur, v = hammasi[lid]; hs = H[tur].setdefault(str(lid), {}); eski = hs.get(til); urinish += 1
        url = f"https://lex.uz/ru/docs/{v['ru']}" if til == 'ru' else (f"https://lex.uz/uz/docs/{bg(lid)['en']}" if til == 'en' else f"https://lex.uz/uz/docs/{'-' if til == 'yn' else ''}{lid}")
        def tugma_ol(sah):   # o'zbekcha sahifadagi «На русском» / «In english» tugmalari: ro'yxatda topilmagan ruscha va rasmiy inglizcha matn
            if til not in ('yn', 'oz'): return
            if len(sah) > 3000 and re.search(r'lex\.uz|docContentHeader|lx_date', sah): tugk.add(lid); hs.setdefault('yn', {})['tug'] = 1
            t = tugmalar(sah); b = bg(lid)
            if t.get('ru') and not v.get('ru'): b['ru'] = v['ru'] = t['ru']; print(f'+ ruscha matn topildi (til tugmasidan): {tur} {lid} → {t["ru"]}', flush=True)
            if t.get('en') and b.get('en') != t['en']: b['en'] = t['en']; print(f'+ rasmiy inglizcha matn topildi: {tur} {lid} → {t["en"]}', flush=True)
        try:
            if eski and eski.get('oq') == lexoqi.NUSXA:   # faqat sahifa boshi: tahrir sanasi o'zgarmagan bo'lsa matn qayta olinmaydi
                bosh = ol(url, 150000); mm = re.search(r'lx_date_selected stopProp">\s*(\d\d\.\d\d\.\d{4})', bosh); time.sleep(1.5); tugma_ol(bosh)
                eski['tek'] = bs; tekshirildi += 1
                if (mm.group(1) if mm else '') == eski.get('tahrir', ''): ketma = 0; continue
            sah = ol(url); time.sleep(2.5); tugma_ol(sah)
            if til == 'ru' and not v['nom'].get('ru') and sarlavha(sah): v['nom']['ru'] = bg(lid)['ru_nom'] = sarlavha(sah)
            if til == 'en' and sarlavha(sah): v['nom']['en'] = bg(lid)['nom_en'] = sarlavha(sah); bg(lid).pop('belgi_en', None)
            # Yangi qabul qilingan hujjatning lex.uz da matni bir necha kun bo'lmaydi (faqat rasmiy PDF): bu xato emas — «matnsiz» deb belgilanadi,
            # sahifada rasmiy manbaga havola chiqadi va keyingi safarlar qayta ko'riladi.
            d = lexoqi.ajrat(sah) if 'id="divCont"' in sah else {'tahrir': '', 'qismlar': []}
            if not d['qismlar']:
                if 'lex.uz' not in sah.lower() or len(sah) < 3000: raise ValueError('sahifa ochilmadi')
                if eski and not eski.get('matnsiz'): raise ValueError('matn bo\'sh keldi — eski nusxa saqlandi')
                matn_ochir(O, lid, til); matn_yoz(matn_yol(O, lid, til), {'id': lid, 'tur': tur, 'til': til, 'nom': v['nom'].get(til) or v['nom']['yn'], 'belgi': v['belgi'].get(til) or v['belgi']['yn'], 'sana': v['sana'], 'olingan': bs, 'manba': url, 'ru': v.get('ru'), 'tahrir': '', 'qismlar': [], 'matnsiz': 1})
                hs[til] = {'tahrir': '', 'tek': bs, 'matnsiz': 1, 'oq': ''}; ketma = 0; matnsiz += 1; continue
            hajm = sum(len(json.dumps(x, ensure_ascii=False)) for x in d['qismlar'])
            if eski and not eski.get('matnsiz') and hajm < eski.get('hajm', 0) * 0.5: raise ValueError(f"matn keskin qisqardi: {eski.get('hajm')} → {hajm}")
            d.update({'id': lid, 'tur': tur, 'til': til, 'nom': v['nom'].get(til) or v['nom']['yn'], 'belgi': v['belgi'].get(til) or v['belgi']['yn'], 'sana': v['sana'], 'olingan': bs, 'manba': url, 'ru': v.get('ru'), 'oq': lexoqi.NUSXA})
            nb = matn_saqla(O, lid, til, d, hajm)
            hs[til] = {'tahrir': d['tahrir'], 'tek': bs, 'olingan': bs, 'hajm': hajm, 'bob': nb, 'modda': sum(1 for x in d['qismlar'] if x[0] == 'm'), 'oq': lexoqi.NUSXA, **({'rasmiy': 1} if til == 'en' else {})}
            if lid in tugk and hs.get('yn'): hs['yn']['tug'] = 1
            yangi += 1; ketma = 0
            if yangi % 25 == 0: print(f'+ {yangi} ta matn olindi (oxirgisi: {tur} {lid}/{til})', flush=True)
        except Exception as e:
            qxato.append(f'{tur} {lid}/{til}: {str(e)[:120]}'); ketma += 1
            if ketma >= 8: xato.append('ketma-ket 8 ta xato — lex.uz javob bermayapti, toʻxtatildi'); break
        if time.time() - saqlangan > 300: saqla(); saqlangan = time.time()
    saqla()
    # 2b) inglizcha tarjima (sun'iy intellekt): rasmiy inglizchasi yo'q hujjatlar — avval kodeks, qonun, so'ng yangi hujjatlar
    tj = {'tayyor': 0, 'chala': 0, 'xato': 0}; T = Tarjimon(boshi + daqiqa * 60 * 0.92)
    oz = tarjima_ozsinov() if TARJIMA_YOQ else []
    if oz: T.toxta = "tarjima tekshiruvining o'z sinovi o'tmadi"; xato.append('tarjima nazoratchisi buzilgan: ' + '; '.join(oz)[:300])
    if TARJIMA_YOQ and not oz:
        nt, buzuq = tarjima_nazorat(O, H, hammasi, 400, bs)
        print(f'tarjima nazoratchisi: {nt} ta tarjima qayta tekshirildi, buzuq: {len(buzuq)}', flush=True)
        for x in buzuq: ogoh.append('tarjima nazoratchisi olib tashladi (qayta tarjima qilinadi): ' + x)
    if TARJIMA_YOQ and not T.toxta:
        kun = T.kun(); print(f"tarjima: server holati — {json.dumps(kun, ensure_ascii=False) if kun else 'javob yoʻq'}", flush=True)
        nomzod = [(lid, tur, v) for lid, (tur, v) in hammasi.items() if tarjima_kerakmi(H[tur].get(str(lid), {}), B[tur].get(str(lid)) or {})]
        nomzod.sort(key=lambda x: (list(TUR).index(x[1]), [-int(c) for c in (x[2]['sana'][6:] + x[2]['sana'][3:5] + x[2]['sana'][:2]).replace('?', '0') if c.isdigit()], x[0]))
        print(f'tarjima: navbatda {len(nomzod)} ta hujjat', flush=True)
        for lid, tur, v in nomzod:
            if T.toxta: break
            hs = H[tur].setdefault(str(lid), {})
            try: natija, nom_en, belgi_en = hujjat_tarjima(O, lid, tur, v, hs, T, bs)
            except Exception as e: natija = 'xato'; qxato.append(f'tarjima {tur} {lid}: {str(e)[:120]}'); nom_en = None
            if natija == 'tayyor':
                b = B[tur].setdefault(str(lid), {}); b['nom_en'] = v['nom']['en'] = nom_en
                if belgi_en: b['belgi_en'] = v['belgi']['en'] = belgi_en
            elif natija == 'xato': qxato.append(f"tarjima {tur} {lid}: tekshiruvdan oʻtmadi — {'; '.join((hs.get('en') or {}).get('sabab') or [])[:200]}")
            if natija in tj: tj[natija] += 1
            if time.time() - saqlangan > 300: saqla(); saqlangan = time.time()
        saqla()
        print(f"tarjima: tayyor {tj['tayyor']}, chala (keyingi safar davom etadi) {tj['chala']}, tekshiruvdan oʻtmagan {tj['xato']}; soʻrovlar {T.sorov} {json.dumps(T.model)}; toʻxtash sababi: {T.toxta or 'navbat tugadi'}", flush=True)
        if T.toxta.startswith('ketma-ket'): ogoh.append('tarjima: ' + T.toxta)
    elif TARJIMA_YOQ: print('tarjima: ' + T.toxta, flush=True)
    # tarjima holati ochiq faylda (holat.json): nazoratchi va egasi ko'rib turadi; navbat bor-u 36 soat birorta ham yangi bo'lak chiqmasa — xato (qorovul xabar beradi)
    eh = (j_oq(os.path.join(O, 'holat.json')) or {}).get('tarjima') or {}; qoldi = 0
    if TARJIMA_YOQ:
        qoldi = sum(1 for lid, (tur, v) in hammasi.items() if tarjima_kerakmi(H[tur].get(str(lid), {}), B[tur].get(str(lid)) or {}))
        tn = {'navbat': qoldi, 'tugma_korilmagan': sum(1 for lid, (tur, v) in hammasi.items() if (H[tur].get(str(lid)) or {}).get('yn') and not H[tur][str(lid)]['yn'].get('tug')),
              'sorov': T.sorov, 'kutdi': T.kutdi, 'band': T.band, 'bolak': T.yangi, 'tayyor': tj['tayyor'], 'chala': tj['chala'], 'xato': tj['xato'], 'olib_tashlandi': len(buzuq) if not oz else 0, 'atama_tuzatildi': ATAMA_SANOQ[0], 'model': T.model, 'toxta': T.toxta, 'dam_gacha': T.dam_gacha,
              'oxirgi': int(time.time()) if T.yangi or not qoldi else eh.get('oxirgi', int(time.time()))}
        if time.time() - tn['oxirgi'] > 36 * 3600: xato.append(f'tarjima 36 soatdan beri oldinga siljimayapti (navbatda {qoldi} ta): {T.toxta}')
    else: tn = eh
    # 3) qidiruv ro'yxati (sayt sahifasi o'qiydi) va sayt xaritasi — har tur uchun
    jami_bor = 0; jami = 0; jami_en = 0; jami_ai = 0
    for tur in turlar:
        ix = j_oq(os.path.join(O, 'royxat', tur, 'index.json'), {'yil': {}}); iz = []; sm = []
        for y in sorted(ix['yil'], reverse=True):
            yp = os.path.join(O, 'royxat', tur, f'{y}.json'); ry = j_oq(yp, []); oldin = json.dumps(ry, sort_keys=True)
            for v in ry: boglam_qosh(v, B.get(tur, {}).get(str(v['id'])))
            if json.dumps(ry, sort_keys=True) != oldin: j_yoz(yp, ry)   # ro'yxatda inglizcha nom va topilgan ruscha bog'lanish darhol ko'rinsin
            for v in ry:
                hs = H[tur].get(str(v['id']), {}); t = ''.join(c for c, til in (('l', 'yn'), ('k', 'oz'), ('r', 'ru'), ('e', 'en')) if hs.get(til) and not hs[til].get('matnsiz') and hs[til].get('hajm'))
                rq = re.search(r'(?:yildagi|йилдаги|№)\s*(.+?)\s*$', v['belgi']['yn'])
                iz.append([v['id'], v['sana'], v['nom']['yn'], v['nom'].get('oz') or '', v['nom'].get('ru') or '', re.sub(r'-son$', '', rq.group(1)) if rq else '', t, v['nom'].get('en') if 'e' in t else ''])
                if 'e' in t: jami_en += 1; jami_ai += 1 if hs['en'].get('mt') else 0
                jami += 1; jami_bor += 1 if 'l' in t else 0
                for c, px in (('l', ''), ('k', 'oz/'), ('r', 'ru/'), ('e', 'en/')):
                    if c in t: sm.append(f'<url><loc>https://qonun.thehisobchi.uz/{px}{v["id"]}</loc></url>')
                    if c in t:   # boblarga bo'lingan katta hujjat: har bob — alohida sahifa
                        for nb in range(1, (hs.get({'l': 'yn', 'k': 'oz', 'r': 'ru', 'e': 'en'}[c]) or {}).get('bob', 0) + 1): sm.append(f'<url><loc>https://qonun.thehisobchi.uz/{px}{v["id"]}/{nb}</loc></url>')
        j_yoz(os.path.join(O, 'izla', f'{tur}.json'), iz)
        os.makedirs(os.path.join(O, 'sitemap'), exist_ok=True)
        open(os.path.join(O, 'sitemap', f'{tur}.xml'), 'w', encoding='utf-8', newline='\n').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(sm) + '\n</urlset>\n')
    j_yoz(os.path.join(O, 'holat.json'), {'yangilangan': bs, 'vaqt': int(time.time()), 'hujjat': jami, 'matnli': jami_bor, 'inglizcha': jami_en, 'inglizcha_ai': jami_ai, 'tarjima': tn, 'tur': {tur: j_oq(os.path.join(O, 'royxat', tur, 'index.json'), {}).get('jami', 0) for tur in TUR}})
    if 'kodeks' in turlar:   # THAI yordamchisining kodekslar bazasi — matn o'zgargandagina qayta quriladi
        try: thai_indeks(O)
        except Exception as e: xato.append(f'THAI indeksi: {type(e).__name__}: {e}')
    if len(qxato) > max(8, urinish * 0.15): xato.append(f'{len(qxato)} ta hujjat olinmadi ({urinish} urinishdan)')
    print(f'HUJJATLAR: {jami} ta, lotincha matni bor: {jami_bor}, inglizchasi bor: {jami_en} (shundan AI tarjimasi: {jami_ai}); bu safar yangi matn: {yangi}, lex.uz da matni hali yoʻq: {matnsiz}, tahriri tekshirildi: {tekshirildi}')
    print('OGOHLANTIRISH:', len(ogoh)); [print(' ', x) for x in ogoh[:60]]
    print('HUJJAT XATOLARI:', len(qxato)); [print(' ', x) for x in qxato[:60]]
    print('XATO:', len(xato)); [print(' ', x) for x in xato]
    if xato: sys.exit(1)


if __name__ == '__main__': main()

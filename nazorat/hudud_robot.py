# Hududlar roboti (2026-12-25): viloyat → shahar va tumanlar tuzilishi va ularning hokimliklari (sayt, telefon, manzil, qabul kuni).
# Manbalar — faqat rasmiy:
#   1) Milliy statistika qo'mitasi, MHOBT (SOATO) tasniflagichi bo'yicha «Tumanlar» to'plami: api.siat.stat.uz — tuzilish va nomlar (uz, ru, en);
#   2) gov.uz — viloyat hokimliklarining «Shahar va tuman hokimligi» bo'limi: har bir hokimlikning sayti, telefoni, manzili, qabul kuni.
# Natija: hududlar.json (sayt ildizida) — sahifa uni o'zi o'qiydi, saytni qayta yig'ish shart emas.
# Xavfsizlik: faqat standart kutubxona; faqat ruxsat etilgan manzillar; manba javob bermasa yoki ro'yxat keskin qisqarsa — eski ma'lumot saqlanadi.
import json, os, re, sys, time, datetime, urllib.request, urllib.parse

ILD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHIQ = os.path.join(ILD, 'hududlar.json')
XOM = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hudud_xom.txt')   # zaxira: stat.uz javob bermasa
STAT = 'https://api.siat.stat.uz/media/uploads/sdmx/sdmx_data_307.json'
UA = {'User-Agent': 'Mozilla/5.0 (compatible; THE-HISOBCHI-hudud/1; +https://thehisobchi.uz)'}
RUXSAT = ('https://api.siat.stat.uz/', 'https://gov.uz/', 'https://api-portal.gov.uz/')
# SOATO viloyat kodi → (gov.uz dagi manzil qismi, saytimizdagi hokimlik sahifasi)
VIL = {'1735': ('karakalpakstan', 'hk-qr'), '1703': ('andijan', 'hk-andijon'), '1706': ('buxoro', 'hk-buxoro'), '1708': ('jizzax', 'hk-jizzax'), '1710': ('qashqadaryo', 'hk-qashqadaryo'),
       '1712': ('navoi', 'hk-navoiy'), '1714': ('namangan', 'hk-namangan'), '1718': ('samarqand', 'hk-samarqand'), '1722': ('surxondaryo', 'hk-surxondaryo'), '1724': ('sirdaryo', 'hk-sirdaryo'),
       '1727': ('toshvil', 'hk-toshvil'), '1730': ('ferghana', 'hk-fargona'), '1733': ('xorazm', 'hk-xorazm'), '1726': ('toshkent', 'hk-toshkent')}
# stat.uz to'plamida nomma-nom yo'q, lekin lex.uz dagi qarorlar bilan tashkil etilgan (Senat SQ-136-IV, 11.09.2020; Qonunchilik palatasi 873-IV, 19.04.2021)
QOSHIMCHA = {'1714401': [('', 'Davlatobod tumani', 'Давлатабадский район', 'Davlatobod district'), ('', 'Yangi Namangan tumani', 'Район Янги Наманган', 'Yangi Namangan district')]}

# Rejadagi birliklar (2026-12-25, Bratan: «reja bo'lsa — rejalashtirilmoqda deb qo'shgan ma'qul, kuchga kirganda avtomatik qo'shiladi»):
# rasmiy ro'yxatda (stat.uz) hali yo'q, lekin tashkil etilishi e'lon qilingan. «reja» belgisi bilan chiqadi; stat.uz ro'yxatiga kirgan kuni
# shu yerdagi yozuv o'zi tushib qoladi va birlik oddiy (rasmiy kodli) bo'lib chiqadi.
REJA = {'1726': [('tuman', 'Yangi Toshkent tumani', 'Район Янги Тошкент', 'Yangi Toshkent district')]}


def ol(url, sarlavha=None, t=40):
    if not url.startswith(RUXSAT): raise ValueError('ruxsat etilmagan manzil')
    for urinish in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=dict(UA, **(sarlavha or {}))), timeout=t) as r: return r.read(3000000).decode('utf-8', 'ignore')
        except Exception:
            if urinish == 2: raise
            time.sleep(8 * (urinish + 1))


def toza(s): return re.sub(r'\s+', ' ', str(s or '').replace('`', '‘').replace("'", '‘')).strip()
_LK = str.maketrans('aceopxyABCEHKMOPTXy', 'асеорхуАВСЕНКМОРТХу')
def rus(s):
    """stat.uz ruscha nomlarida ba'zan kirill so'z ichida lotin harfi uchraydi («Чиpчик» — lotincha p): ko'rinishi bir xil kirill harfiga almashtiriladi."""
    return re.sub(r'[A-Za-zА-Яа-яЁё-]+', lambda m: m.group(0).translate(_LK) if re.search('[А-Яа-яЁё]', m.group(0)) and re.search('[A-Za-z]', m.group(0)) else m.group(0), toza(s))
_KL = str.maketrans('асеорхуАВСЕНКМОРТХ', 'aceopxyABCEHKMOPTX')
def lot(s):
    """Aksincha: lotincha nom ichida kirill harfi («Jalаquduk» — kirillcha а) — lotin harfiga."""
    return re.sub(r'[A-Za-zА-Яа-яЁё‘’-]+', lambda m: m.group(0).translate(_KL) if re.search('[А-Яа-яЁё]', m.group(0)) and re.search('[A-Za-z]', m.group(0)) else m.group(0), str(s or ''))
def nomT(s):
    s = toza(s); s = re.sub(r'([A-Za-z‘])(shahri|shahar|city|district)$', r'\1 \2', s); s = re.sub(r'\bshahar$', 'shahri', s)
    return s
def kalit(s): return re.sub(r'[^a-z]', '', re.sub(r'[‘’ʻʼ`\']', '', str(s).lower()).replace('ş', 'sh').replace('ç', 'ch').replace('ö', 'o').replace('ğ', 'g'))


def stat_qator():
    """[(kod, uz, ru, en)] — avval stat.uz, bo'lmasa zaxira fayl."""
    try:
        d = json.loads(ol(STAT))[0]['data']
        q = [(str(x['Code']), nomT(lot(x['Klassifikator'])), rus(x.get('Klassifikator_ru')), nomT(lot(x.get('Klassifikator_en')))) for x in d]
        q = [x for x in q if x[0] != '1700' and x[1]]
        if len(q) < 200: raise ValueError('stat.uz ro\'yxati qisqa: %d' % len(q))
        return q, 'stat.uz'
    except Exception as e:
        print('stat.uz olinmadi (%s) — zaxira ro\'yxat ishlatiladi' % str(e)[:80], flush=True)
        q = [(k, nomT(lot(u)), rus(r), nomT(lot(e))) for k, u, r, e in (l.strip().split('|')[:4] for l in open(XOM, encoding='utf-8') if l.strip())]
        return q, 'zaxira'


def govuz(slug, ogoh):
    """Viloyat hokimligining «Shahar va tuman hokimligi» bo'limi: {kalit(nom): {...}}"""
    out = {}
    try:
        h = ol(f'https://gov.uz/oz/{slug}/departments/regional')
        ids = []
        for m in re.finditer(r'\\?"id\\?":(\d{3,7}),\\?"title\\?":\\?"([^"\\]{3,80})', h):
            if re.search(r'tuman|shahr|shahar|rayon', m.group(2), re.I) and m.group(1) not in [i for i, _ in ids]: ids.append((m.group(1), m.group(2)))
        for did, nom in ids:
            rek = {}
            for til in ('oz', 'ru'):
                try:
                    j = json.loads(ol(f'https://api-portal.gov.uz/authorities/lists/get-department-with-guide?department_type=regional&department_id={did}', {'code': slug, 'language': til}))
                    g = (j.get('guides') or [{}])[0]
                    s = toza(g.get('website'))
                    if til == 'oz':
                        rek.update({'hokim': str(g.get('title') or '').strip()[:120], 'lavozim': toza(g.get('position_title'))[:80], 'tel': toza(g.get('phone'))[:60], 'email': toza(g.get('email'))[:80] if re.match(r'^[\w.+-]+@[\w-]+\.[\w.]+$', toza(g.get('email'))) else '',
                                    'sayt': s[:160] if re.match(r'^https://[a-z0-9.-]+\.uz(/[\w./-]*)?$', s) else '', 'manzil': str(g.get('address') or '').strip()[:240], 'qabul': str(g.get('reception_day') or '').strip()[:120]})
                    else:
                        rek.update({'hokim_ru': str(g.get('title') or '').strip()[:120], 'lavozim_ru': toza(g.get('position_title'))[:80], 'manzil_ru': str(g.get('address') or '').strip()[:240], 'qabul_ru': str(g.get('reception_day') or '').strip()[:120]})
                except Exception as e: ogoh.append(f'{slug}: {nom} ({til}) olinmadi — {str(e)[:60]}')
                time.sleep(0.6)
            if rek: rek['_n'] = nom; out[nom] = rek
    except Exception as e: ogoh.append(f'{slug}: bo\'lim olinmadi — {str(e)[:80]}')
    return out


def ozak(s):
    """Nomning o'zagi: tur so'zlari va «hokimligi» olib tashlanadi — «Bektemir tumani hokimligi» → bektemir."""
    k = kalit(re.sub(r"\b(hokimligi|hokimiyati|hokimi|hakimligi|ha‘kimligi|ha‘kimiyati|rayoni|rayonı|tumani|tuman|shahri|shahar|şahri|şahar|qalasi|qalası)\b", ' ', toza(s).lower().replace('ş', 'sh').replace('ç', 'ch').replace('ö', 'o‘').replace('ğ', 'g‘')))
    return {'sergeli': 'sirgali'}.get(k, k)   # gov.uz da ruscha talaffuzda yozilgan nom
def turi(s): return 'shahar' if re.search(r'\b(shahri|shahar|şahri|şahar|qalasi|qalası)\b', str(s).lower()) and not re.search(r'\b(tumani|tuman|rayoni|rayonı)\b', str(s).lower()) else 'tuman'
def mos(b, g, band):
    """Rasmiy ro'yxatdagi birlikka gov.uz yozuvini topadi: avval aniq nom, so'ng o'zak va tur, oxirida — o'xshashlik (imlo farqi: Qo‘ng‘irot / Qon'irat)."""
    import difflib
    o = ozak(b['uz']); nomz = [(k, v) for k, v in g.items() if k not in band]
    for k, v in nomz:
        if ozak(v.get('_n', k)) == o and turi(v.get('_n', k)) == b['tur']: band.add(k); return v
    yaqin = [(difflib.SequenceMatcher(None, o, ozak(v.get('_n', k))).ratio(), k, v) for k, v in nomz if turi(v.get('_n', k)) == b['tur']]
    yaqin.sort(key=lambda x: -x[0])
    if yaqin and yaqin[0][0] >= 0.8 and (len(yaqin) < 2 or yaqin[0][0] - yaqin[1][0] >= 0.08): band.add(yaqin[0][1]); return yaqin[0][2]
    return None


def nusxa():
    """gov.uz robotga javob bermasa (GitHub serverlariga 403 beradi): brauzer orqali bir marta yig'ilgan nusxa — nazorat/hudud_govuz.json.
    Tuzilishi: {"sana": "dd.mm.yyyy", "v": {slug: [{n: nom, h: hokim, l: lavozim, t: telefon, e: pochta, s: sayt, m: manzil, q: qabul kuni}]}}"""
    try: j = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hudud_govuz.json'), encoding='utf-8'))
    except Exception: return {}, ''
    out = {}
    for slug, qat in (j.get('v') or {}).items():
        d = {}
        for g in qat or []:
            s = toza(g.get('s')); e = toza(g.get('e'))
            r = {'hokim': str(g.get('h') or '').strip()[:120], 'lavozim': toza(g.get('l'))[:80], 'tel': toza(g.get('t'))[:60], 'email': e[:80] if re.match(r'^[\w.+-]+@[\w-]+\.[\w.]+$', e) else '',
                 'sayt': s[:160] if re.match(r'^https://[a-z0-9.-]+\.uz(/[\w./-]*)?$', s) else '', 'manzil': str(g.get('m') or '').strip()[:240], 'qabul': str(g.get('q') or '').strip()[:120]}
            if g.get('n'): r['_n'] = str(g['n']); d[str(g['n'])] = {k: v for k, v in r.items() if v}
        out[slug] = d
    return out, str(j.get('sana') or '')


def main():
    eski = {}
    try: eski = json.load(open(CHIQ, encoding='utf-8'))
    except Exception: pass
    eski_r = {b['kod'] or b['uz']: b for v in eski.get('viloyatlar', []) for b in v.get('birliklar', [])}
    ogoh = []; q, manba = stat_qator(); vil = []; NUS, nus_sana = nusxa(); nusxadan = []
    for kod, uz, ru, en in q:
        if len(kod) != 4 or kod not in VIL: continue
        slug, idora = VIL[kod]
        bir = [{'kod': k, 'tur': 'shahar' if k[4] == '4' else 'tuman', 'uz': u, 'ru': r, 'en': e} for k, u, r, e in q if len(k) == 7 and k[:4] == kod]
        for ota, qosh in QOSHIMCHA.items():
            if ota[:4] == kod and not any(b['uz'] == qosh[0][1] for b in bir):
                bir += [{'kod': '', 'tur': 'tuman', 'uz': u, 'ru': r, 'en': e, 'ota': ota} for _, u, r, e in qosh]
        for tr, u, r, e in REJA.get(kod, []):
            if not any(ozak(x['uz']) == ozak(u) for x in bir): bir.append({'kod': '', 'tur': tr, 'uz': u, 'ru': r, 'en': e, 'reja': True})
        g = govuz(slug, ogoh) if '--tuzilish' not in sys.argv else {}
        if not g and NUS.get(slug): g = NUS[slug]; nusxadan.append(slug)   # gov.uz javob bermadi — brauzer orqali yig'ilgan nusxa
        topildi = 0; band = set()
        for b in bir:
            r = mos(b, g, band)
            if r and (r.get('sayt') or r.get('tel') or r.get('manzil')): b.update({k: v for k, v in r.items() if v and k != '_n'}); topildi += 1
            else:   # yangi ma'lumot kelmadi — avvalgisi saqlanadi (manba vaqtincha ishlamasa, karta bo'shab qolmasin)
                e0 = eski_r.get(b['kod'] or b['uz']) or {}
                b.update({k: v for k, v in e0.items() if k not in b and v and k != 'reja'})
        if g and topildi < len(bir) * 0.5: ogoh.append(f'{uz}: gov.uz dan {topildi}/{len(bir)} ta hokimlik ma\'lumoti mos keldi')
        vil.append({'kod': kod, 'uz': uz, 'ru': ru, 'en': en, 'slug': slug, 'idora': idora, 'birliklar': bir})
        print(f'{uz}: {sum(1 for b in bir if b["tur"] == "shahar")} shahar, {sum(1 for b in bir if b["tur"] == "tuman")} tuman; hokimlik ma\'lumoti: {topildi}', flush=True)
    jami = sum(len(v['birliklar']) for v in vil); ejami = sum(len(v.get('birliklar', [])) for v in eski.get('viloyatlar', []))
    if len(vil) != 14 or jami < 190 or (ejami and jami < ejami * 0.9):
        print(f'XATO: ro\'yxat to\'liq emas (viloyat: {len(vil)}, birlik: {jami}, avval: {ejami}) — fayl o\'zgartirilmadi', flush=True); sys.exit(1)
    yangi = {'yangilangan': datetime.date.today().strftime('%d.%m.%Y'), 'manba': manba, 'viloyatlar': vil}
    if nusxadan and nus_sana: yangi['hokimlik_sana'] = nus_sana   # hokimlik ma'lumotlari qaysi sanadagi nusxadan olingani sahifada ko'rsatiladi
    if nusxadan: ogoh = [o for o in ogoh if 'bo\'lim olinmadi' not in o] + [f'gov.uz javob bermadi — {len(nusxadan)} hududda {nus_sana} dagi nusxa ishlatildi']
    if json.dumps({k: v for k, v in yangi.items() if k != 'yangilangan'}, sort_keys=True, ensure_ascii=False) != json.dumps({k: v for k, v in eski.items() if k != 'yangilangan'}, sort_keys=True, ensure_ascii=False) or not eski:
        json.dump(yangi, open(CHIQ, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        print(f'hududlar.json yangilandi: {len(vil)} hudud, {jami} shahar va tuman', flush=True)
    else: print('o\'zgarish yo\'q', flush=True)
    for o in ogoh: print('OGOHLANTIRISH:', o, flush=True)


if __name__ == '__main__': main()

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


def ol(url, sarlavha=None, t=40):
    if not url.startswith(RUXSAT): raise ValueError('ruxsat etilmagan manzil')
    for urinish in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=dict(UA, **(sarlavha or {}))), timeout=t) as r: return r.read(3000000).decode('utf-8', 'ignore')
        except Exception:
            if urinish == 2: raise
            time.sleep(8 * (urinish + 1))


def toza(s): return re.sub(r'\s+', ' ', str(s or '').replace('`', '‘').replace("'", '‘')).strip()
def nomT(s):
    s = toza(s); s = re.sub(r'([A-Za-z‘])(shahri|shahar|city|district)$', r'\1 \2', s); s = re.sub(r'\bshahar$', 'shahri', s)
    return s
def kalit(s): return re.sub(r'[^a-z]', '', re.sub(r'[‘’ʻʼ`\']', '', str(s).lower()).replace('ş', 'sh').replace('ç', 'ch').replace('ö', 'o').replace('ğ', 'g'))


def stat_qator():
    """[(kod, uz, ru, en)] — avval stat.uz, bo'lmasa zaxira fayl."""
    try:
        d = json.loads(ol(STAT))[0]['data']
        q = [(str(x['Code']), nomT(x['Klassifikator']), toza(x.get('Klassifikator_ru')), nomT(x.get('Klassifikator_en'))) for x in d]
        q = [x for x in q if x[0] != '1700' and x[1]]
        if len(q) < 200: raise ValueError('stat.uz ro\'yxati qisqa: %d' % len(q))
        return q, 'stat.uz'
    except Exception as e:
        print('stat.uz olinmadi (%s) — zaxira ro\'yxat ishlatiladi' % str(e)[:80], flush=True)
        q = [tuple(l.strip().split('|')[:4]) for l in open(XOM, encoding='utf-8') if l.strip()]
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
            if rek: out[kalit(nom)] = rek
    except Exception as e: ogoh.append(f'{slug}: bo\'lim olinmadi — {str(e)[:80]}')
    return out


def main():
    eski = {}
    try: eski = json.load(open(CHIQ, encoding='utf-8'))
    except Exception: pass
    eski_r = {b['kod'] or b['uz']: b for v in eski.get('viloyatlar', []) for b in v.get('birliklar', [])}
    ogoh = []; q, manba = stat_qator(); vil = []
    for kod, uz, ru, en in q:
        if len(kod) != 4 or kod not in VIL: continue
        slug, idora = VIL[kod]
        bir = [{'kod': k, 'tur': 'shahar' if k[4] == '4' else 'tuman', 'uz': u, 'ru': r, 'en': e} for k, u, r, e in q if len(k) == 7 and k[:4] == kod]
        for ota, qosh in QOSHIMCHA.items():
            if ota[:4] == kod and not any(b['uz'] == qosh[0][1] for b in bir):
                bir += [{'kod': '', 'tur': 'tuman', 'uz': u, 'ru': r, 'en': e, 'ota': ota} for _, u, r, e in qosh]
        g = govuz(slug, ogoh) if '--tuzilish' not in sys.argv else {}
        topildi = 0
        for b in bir:
            r = g.get(kalit(b['uz'])) or g.get(kalit(b['uz'].replace(' tumani', '').replace(' shahri', '')))
            if r and (r.get('sayt') or r.get('tel') or r.get('manzil')): b.update({k: v for k, v in r.items() if v}); topildi += 1
            else:   # yangi ma'lumot kelmadi — avvalgisi saqlanadi (manba vaqtincha ishlamasa, karta bo'shab qolmasin)
                e0 = eski_r.get(b['kod'] or b['uz']) or {}
                b.update({k: v for k, v in e0.items() if k not in b and v})
        if g and topildi < len(bir) * 0.5: ogoh.append(f'{uz}: gov.uz dan {topildi}/{len(bir)} ta hokimlik ma\'lumoti mos keldi')
        vil.append({'kod': kod, 'uz': uz, 'ru': ru, 'en': en, 'slug': slug, 'idora': idora, 'birliklar': bir})
        print(f'{uz}: {sum(1 for b in bir if b["tur"] == "shahar")} shahar, {sum(1 for b in bir if b["tur"] == "tuman")} tuman; hokimlik ma\'lumoti: {topildi}', flush=True)
    jami = sum(len(v['birliklar']) for v in vil); ejami = sum(len(v.get('birliklar', [])) for v in eski.get('viloyatlar', []))
    if len(vil) != 14 or jami < 190 or (ejami and jami < ejami * 0.9):
        print(f'XATO: ro\'yxat to\'liq emas (viloyat: {len(vil)}, birlik: {jami}, avval: {ejami}) — fayl o\'zgartirilmadi', flush=True); sys.exit(1)
    yangi = {'yangilangan': datetime.date.today().strftime('%d.%m.%Y'), 'manba': manba, 'viloyatlar': vil}
    if json.dumps({k: v for k, v in yangi.items() if k != 'yangilangan'}, sort_keys=True, ensure_ascii=False) != json.dumps({k: v for k, v in eski.items() if k != 'yangilangan'}, sort_keys=True, ensure_ascii=False) or not eski:
        json.dump(yangi, open(CHIQ, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        print(f'hududlar.json yangilandi: {len(vil)} hudud, {jami} shahar va tuman', flush=True)
    else: print('o\'zgarish yo\'q', flush=True)
    for o in ogoh: print('OGOHLANTIRISH:', o, flush=True)


if __name__ == '__main__': main()

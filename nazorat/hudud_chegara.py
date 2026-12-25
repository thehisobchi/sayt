# Tumanlar xaritasi (2026-12-25) — «Hududlar roboti» har hafta ro'yxatdan keyin ishga tushiradi: yangi tuman ro'yxatga kirsa, manbada chegarasi bo'lsa, o'zi bog'lanadi.
# Tumanlar xaritasi: viloyat ichidagi shahar va tumanlar chegarasi → chiqish/hudud-tuman.json.
# Asosiy manba (2026-12-25 dan): OpenStreetMap, admin_level=6 (ODbL) — chiqish/nazorat/hudud_chegara_osm.json; unda yo'q birliklar uchun:
# Manba: geoBoundaries gbOpen UZB ADM2 (asl manba — OCHA ROCCA, 2020-yil holati), litsenziya CC BY 3.0 IGO. Xom fayl: chiqish/nazorat/hudud_chegara_xom.json.
# Har shakl rasmiy ro'yxatdagi (hududlar.json, MHOBT) birlikka nomi bo'yicha bog'lanadi; 2020-yildan keyin tuzilgan tumanlarning chegarasi bu manbada yo'q —
# ular xaritada chiqmaydi, ro'yxatda qoladi. Chegaralar taxminiy (soddalashtirilgan), rasmiy hujjat emas.
import json, math, os, re, difflib
import sys
ILD = os.path.dirname(os.path.abspath(__file__)); CH = os.path.dirname(ILD)   # nazorat/ ichida turadi; CH — sayt ildizi
X = json.load(open(os.path.join(CH, 'nazorat', 'hudud_chegara_xom.json'), encoding='utf-8'))
H = json.load(open(os.path.join(CH, 'hududlar.json'), encoding='utf-8'))
VN = {'Andijan Region': '1703', 'Namangan Region': '1714', 'Fergana Region': '1730', 'Republic of Karakalpakstan': '1735', 'Xorazm Region': '1733', 'Navoiy Region': '1712', 'Surxondaryo Region': '1722',
      'Samarqand Region': '1718', 'Tashkent Region': '1727', 'Sirdaryo Region': '1724', 'Jizzakh Region': '1708', 'Bukhara Region': '1706', 'Qashqadaryo Region': '1710', 'Tashkent': '1726'}
QOLDA = {'Khazarasp': '1733', 'Shirin city': '1724', 'Bulungur': '1718'}   # markazi chegaradan tashqariga tushganlar
NOM = {'Boz': 'Bo‘ston tumani', 'Dzhizak city': 'Jizzax shahri', 'Dzhambay': 'Jomboy tumani'}   # manbadagi eski yoki ruscha talaffuzdagi nom → rasmiy nom
def oz(s):
    s = str(s).lower()
    for q in '‘’ʻʼ`\'': s = s.replace(q, '')
    s = re.sub(r'\(.*?\)', ' ', s)
    s = re.sub(r'\b(district|city|tumani|shahri|region|town|hokimiyati|rayon[ıi]?)\b', ' ', s)
    for a, b in (('kh', 'x'), ('q', 'k'), ('yo', 'e'), ('dj', 'j'), ('ts', 's'), ('h', 'x'), ('w', 'v')): s = s.replace(a, b)
    s = re.sub(r'[^a-z]', '', s)
    return re.sub(r'[aeiouy]', lambda m: {'o': 'a', 'u': 'u', 'y': 'i', 'e': 'a'}.get(m.group(0), m.group(0)), s)   # unlilar yaqinlashtiriladi: Chilanzar ~ Chilonzor
def tur(n): return 'shahar' if re.search(r'\b(city|town)\b', n, re.I) else 'tuman'
def tur_osm(n): return 'tuman' if re.search(r'tuman|rayon', n, re.I) else 'shahar'   # OSM: «Angren», «Chirchiq shahri» — shahar
V = {v['kod']: v for v in H['viloyatlar']}
tosh = {oz(b['en']) for b in V['1726']['birliklar']} | {oz(b['uz']) for b in V['1726']['birliklar']}
# 1-manba: OpenStreetMap (joriy holat, ODbL) — asosiy; 2-manba: geoBoundaries (2020) — OSM'da yo'q birliklar uchun
O = json.load(open(os.path.join(CH, 'nazorat', 'hudud_chegara_osm.json'), encoding='utf-8'))
ISO = {'UZ-AN': '1703', 'UZ-BU': '1706', 'UZ-FA': '1730', 'UZ-JI': '1708', 'UZ-NG': '1714', 'UZ-NW': '1712', 'UZ-QA': '1710', 'UZ-SA': '1718', 'UZ-SI': '1724', 'UZ-SU': '1722', 'UZ-TK': '1726', 'UZ-TO': '1727', 'UZ-XO': '1733', '': '1735', 'Namangan shahri': '1714'}
NOM.update({'Bozataw rayonı': 'Bo‘zatov tumani', 'Nurafshon (Toytepa)': 'Nurafshon shahri', 'Yangi hayot tumani': 'Yangihayot tumani'})
TASHLA = {"Matbuotchilar ko'chasi", 'Yangihayot'}
guruh = {}; guruh2 = {}
for t in O['t']:
    if t['n'] in TASHLA: continue
    guruh.setdefault(ISO[t['v']], []).append({'n': t['n'], 'tur': tur_osm(t['n']), 'h': t['h'], 'ichki': t['v'] == 'Namangan shahri'})
for t in X['t']:
    kod = QOLDA.get(t['n']) or VN.get(t['v'])
    if kod == '1727' and tur(t['n']) == 'tuman' and difflib.get_close_matches(oz(t['n']), list(tosh), 1, 0.82): kod = '1726'   # poytaxt tumanlari viloyat ichiga tushib qolgan
    guruh2.setdefault(kod, []).append({'n': t['n'], 'tur': tur(t['n']), 'h': t['h'], 'ichki': False})
def kalit(b): return b['kod'] or '~' + b['uz']   # kodi yo'q (shahar ichidagi) tumanlar nomi bilan
def bogla(tl, bir, band, chegara):
    juft = []; mosl = []
    for i, t in enumerate(tl):
        for b in bir:
            if kalit(b) in band or b['tur'] != t['tur'] or bool(b.get('ota')) != t['ichki']: continue
            r = max(difflib.SequenceMatcher(None, oz(t['n']), oz(b['en'])).ratio(), difflib.SequenceMatcher(None, oz(t['n']), oz(b['uz'])).ratio())
            if NOM.get(t['n']) == b['uz']: r = 1.0
            juft.append((r, i, kalit(b)))
    juft.sort(reverse=True); ti = set()
    for r, i, bk in juft:
        if r < chegara: break
        if i in ti or bk in band: continue
        ti.add(i); band.add(bk); mosl.append((tl[i], bk, r))
        if r < 0.97: past.append(f"{tl[i]['n']} → {next(b['uz'] for b in bir if kalit(b) == bk)} ({r:.2f})")
    return mosl, [t['n'] for i, t in enumerate(tl) if i not in ti]
past = []
chiq = {'manba': 'OpenStreetMap (ODbL); geoBoundaries (OCHA ROCCA), CC BY 3.0 IGO', 'v': {}}; hisobot = []
for kod in sorted(V):
    bir = V[kod]['birliklar']; band = set()
    m1, ort1 = bogla(guruh.get(kod, []), bir, band, 0.8); m2, _ = bogla(guruh2.get(kod, []), bir, band, 0.72)
    mosl = m1 + m2; qolgan_t = ort1; qolgan_b = [b['uz'] for b in bir if kalit(b) not in band]
    eski = {bk for _, bk, _ in m2}
    # proyeksiya: viloyat markazi kengligida teng masofali; kenglik 1000 birlik
    pts = [c for t, _, _ in mosl for h in t['h'] for c in h]
    if not pts: continue
    lat0 = sum(c[1] for c in pts) / len(pts); k = math.cos(math.radians(lat0))
    xs = [c[0] * k for c in pts]; ys = [-c[1] for c in pts]; x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys); m = 1000 / max(x1 - x0, (y1 - y0))
    W, Hh = round((x1 - x0) * m), round((y1 - y0) * m); shakl = []
    for t, bk, r in mosl:
        d = ''; eng = None
        for h in t['h']:
            q = [(round((c[0] * k - x0) * m), round((-c[1] - y0) * m)) for c in h]; q2 = [q[0]]
            for p in q[1:]:
                if p != q2[-1]: q2.append(p)
            if len(q2) < 3: continue
            d += 'M' + 'L'.join(f'{a} {b}' for a, b in q2) + 'Z'
            if eng is None or len(q2) > len(eng): eng = q2
        if not d: continue
        ax = [p[0] for p in eng]; ay = [p[1] for p in eng]
        shakl.append(dict({'k': bk, 'd': d, 'q': [min(ax), min(ay), max(ax), max(ay)]}, **({'e': 1} if bk in eski else {})))
    chiq['v'][kod] = {'w': W, 'h': Hh, 'b': shakl}
    hisobot.append(f"{V[kod]['uz']}: {len(shakl)}/{len(bir)} shakl ({len(m2)} tasi 2020-yilgi manbadan); manbada ortiqcha: {qolgan_t}; chegarasi yo'q: {qolgan_b}; eng past moslik: {min((r for _, _, r in mosl), default=0):.2f}")
# Himoya: biror hududda shakllar 90% dan kam bo'lsa yoki jami oldingidan 10% dan ko'p kamaysa — fayl yozilmaydi (eski xarita qoladi)
_yol = os.path.join(CH, 'hudud-tuman.json'); _jami = sum(len(d['b']) for d in chiq['v'].values())
try: _eski = sum(len(d['b']) for d in json.load(open(_yol, encoding='utf-8'))['v'].values())
except Exception: _eski = 0
_kam = [V[k]['uz'] for k in V if len((chiq['v'].get(k) or {}).get('b') or []) < len(V[k]['birliklar']) * 0.9]
if len(chiq['v']) != 14 or _kam or _jami < _eski * 0.9:
    print('XATO: tumanlar xaritasi to\'liq emas — yozilmadi:', _kam, _jami, _eski); sys.exit(1)
json.dump(chiq, open(_yol, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('\n'.join(hisobot)); print('TEKSHIRISH UCHUN:', '; '.join(past)); print('hajm:', os.path.getsize(os.path.join(CH, 'hudud-tuman.json')))

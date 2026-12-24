#!/usr/bin/env python3
# THE HISOBCHI — HUJJAT ROBOTI (2026-12-24). Prezident farmonlari va qarorlari, Vazirlar Mahkamasi qarorlarining amaldagi TO'LIQ rasmiy matnini
# lex.uz dan oladi va alohida ma'lumot omboriga (github.com/thehisobchi/hujjat-matn) siqilgan holda yozadi. Sahifalarni server yig'adi
# (kabinet/hujjat.js → hujjat.thehisobchi.uz), shuning uchun hajm chegarasi yo'q. Hech kimning ishtirokisiz ishlaydi (o'sha ombordagi GitHub Actions).
# Xavfsizlik va sifat qoidalari:
#   - faqat https://lex.uz dan o'qiladi; matn ichidagi teglar tozalanadi (nazorat/qonun/lexoqi.py: skript va atributlar o'tmaydi);
#   - matn O'ZGARTIRILMAYDI; bo'sh yoki keskin qisqargan matn yozilmaydi — eski nusxa qoladi;
#   - ro'yxat yilma-yil olinadi va har qadamda saqlanadi: ish uzilsa — keyingi safar davom etadi;
#   - ro'yxatdan chiqqan (kuchini yo'qotgan) hujjatning matni ombordan olib tashlanadi;
#   - har bir hujjat alohida: bittasi olinmasa, qolganlari davom etadi; lex.uz javob bermasa (ketma-ket xato) — to'xtaydi.
# Ishlatish:  python3 hujjat_robot.py --ombor PAPKA [--tur farmon,pq,vmq] [--royxat]      (vaqt: HUJJAT_DAQIQA, sukut 45)
import sys, os, re, json, html, time, ssl, gzip, datetime, urllib.request, urllib.parse, http.cookiejar
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'qonun'))
import lexoqi

UA = {'User-Agent': 'Mozilla/5.0 (compatible; THE HISOBCHI qonunchilik; +https://thehisobchi.uz)'}
CTX = ssl.create_default_context()
OCH = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()), urllib.request.HTTPSHandler(context=CTX))
# tur: lex.uz izlash sharti (amaldagi, yaxlit hujjatlar) va nomi
TUR = {
 'farmon': ('&form_id=3973', 'Prezident farmonlari'),
 'pq':     ('&form_id=3972&fbody_id=19123', 'Prezident qarorlari'),
 'vmq':    ('&form_id=3972&fbody_id=819', 'Vazirlar Mahkamasi qarorlari'),
}
QTIL = {'yn': ('uz', 4), 'oz': ('uz', 3), 'ru': ('ru', 1)}
TILLAR = ['yn', 'oz', 'ru']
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
        if a and b and _toza(a.group(2)): out.append((abs(int(a.group(1))), _toza(a.group(2))[:500], _toza(b.group(1))[:200]))
    return out


def yashirin(sah):
    return {m.group(1): html.unescape(m.group(2)) for m in re.finditer(r'<input type="hidden" name="(__[A-Z]+)" id="[^"]*" value="([^"]*)"', sah)}


def yil_ol(tur, til, y, ogoh):
    """Bitta tur, til va yil: [(lex id, nom, belgi)] — hamma sahifalari bilan (lex.uz har sahifada 20 ta beradi, keyingisi — «Keyingisi» tugmasi)."""
    pre, lang = QTIL[til]; url = f'https://lex.uz/{pre}/search/all?lang={lang}&status=Y&minor=N{TUR[tur][0]}&fyear={y}'
    sah = ol(url); time.sleep(1); r = satrlar(sah); hammasi = list(r); korilgan = {x[0] for x in r}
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
    try:
        ys = sorted({int(x) for x in re.findall(r'fyear=(\d{4})', ol(f'https://lex.uz/uz/search/all?lang=4&status=Y&minor=N{TUR[tur][0]}'))}, reverse=True); time.sleep(1)
    except Exception: ys = []
    if len(ys) < 5 or bugun.year not in ys: ys = sorted(set(ys) | set(range(1991, bugun.year + 1)), reverse=True)
    def eskirgan(y):
        t = (ix['yil'].get(str(y)) or {}).get('sana')
        if majbur or not t: return True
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
            ruk = {}
            for lid, nom, belgi in (yil_ol(tur, 'ru', y, ogoh) if yn else []):
                kk = kalit(belgi)
                if kk: ruk[kk] = (lid, nom, belgi)
        except Exception as e:
            ogoh.append(f"ro'yxat: {tur} {y} olinmadi — {str(e)[:100]}"); continue
        yangi = []
        for lid, nom, belgi in yn:
            rk = ruk.get(kalit(belgi) or '-'); sm = re.search(r'\d\d\.\d\d\.\d{4}', belgi)
            yangi.append({'id': lid, 'ru': rk[0] if rk else None, 'sana': sm.group(0) if sm else f'01.01.{y}',
                          'nom': {'yn': nom, 'oz': oz.get(lid, (nom,))[0], 'ru': rk[1] if rk else None},
                          'belgi': {'yn': belgi, 'oz': oz.get(lid, (None, belgi))[1], 'ru': rk[2] if rk else None}})
        yangi.sort(key=lambda v: (v['sana'][6:], v['sana'][3:5], v['sana'][:2], v['id']), reverse=True)
        chiqqan += [v['id'] for v in eski if v['id'] not in {x['id'] for x in yangi}]
        j_yoz(yp, yangi); ix['yil'][str(y)] = {'n': len(yangi), 'sana': bs}; j_yoz(ip, ix)
        print(f"ro'yxat ({tur}): {y}-yil — {len(yangi)} ta", flush=True)
    ix['toliq'] = all(str(y) in ix['yil'] for y in ys); ix['jami'] = sum(v['n'] for v in ix['yil'].values()); j_yoz(ip, ix)
    return ix, chiqqan


def main():
    a = sys.argv[1:]; boshi = time.time(); O = os.path.abspath(a[a.index('--ombor') + 1])
    turlar = [x for x in (a[a.index('--tur') + 1].split(',') if '--tur' in a else TUR) if x in TUR]
    daqiqa = float(os.environ.get('HUJJAT_DAQIQA', '45')); bs = datetime.date.today().strftime('%d.%m.%Y')
    ogoh = []; xato = []; qxato = []; yangi = 0; tekshirildi = 0; matnsiz = 0
    # 1) ro'yxatlar: umumiy vaqtning ko'pi bilan 40 foizi
    hammasi = {}   # id → (tur, yozuv)
    for n, tur in enumerate(turlar):
        try:
            ix, chiqqan = royxat(O, tur, ogoh, boshi + daqiqa * 60 * 0.4 * (n + 1) / len(turlar), '--royxat' in a)
        except Exception as e:
            xato.append(f"ro'yxat ({tur}): {str(e)[:140]}"); ix = j_oq(os.path.join(O, 'royxat', tur, 'index.json'), {'yil': {}}); chiqqan = []
        hp = os.path.join(O, 'holat', f'{tur}.json'); holat = j_oq(hp)
        for lid in chiqqan:   # kuchini yo'qotgan: matn va holat olib tashlanadi
            for til in TILLAR:
                p = matn_yol(O, lid, til)
                if os.path.exists(p): os.remove(p)
            holat.pop(str(lid), None); print(f'- kuchini yoʻqotgan, olib tashlandi: {tur} {lid}', flush=True)
        j_yoz(hp, holat)
        for y in ix['yil']:
            for v in j_oq(os.path.join(O, 'royxat', tur, f'{y}.json'), []): hammasi[v['id']] = (tur, v)
        print(f"ro'yxat ({tur}): jami {ix.get('jami', 0)} ta ({'hamma yillar' if ix.get('toliq') else 'hali hamma yillar emas'})", flush=True)
    # 2) matnlar: avval hali olinmaganlar (yangilari oldin), so'ng eng uzoq tekshirilmaganlarning tahrir sanasi
    H = {tur: j_oq(os.path.join(O, 'holat', f'{tur}.json')) for tur in turlar}
    def sk(v): s = v['sana']; return (s[6:], s[3:5], s[:2])
    juft = [(lid, til) for lid, (tur, v) in hammasi.items() for til in TILLAR if til != 'ru' or v.get('ru')]
    yoq = sorted([x for x in juft if x[1] not in H[hammasi[x[0]][0]].get(str(x[0]), {})], key=lambda x: (sk(hammasi[x[0]][1]), x[0], -TILLAR.index(x[1])), reverse=True)
    def tk(x): t = H[hammasi[x[0]][0]][str(x[0])][x[1]].get('tek', '01.01.2000'); return (t[6:], t[3:5], t[:2])
    bor = sorted([x for x in juft if x[1] in H[hammasi[x[0]][0]].get(str(x[0]), {}) and H[hammasi[x[0]][0]][str(x[0])][x[1]].get('tek') != bs], key=tk)
    ketma = 0; urinish = 0; saqlangan = time.time()
    def saqla():
        for tur in turlar: j_yoz(os.path.join(O, 'holat', f'{tur}.json'), H[tur])
    for lid, til in yoq + bor:
        if time.time() - boshi > daqiqa * 60: print('vaqt chegarasi — qolgani keyingi ishga tushishda', flush=True); break
        tur, v = hammasi[lid]; hs = H[tur].setdefault(str(lid), {}); eski = hs.get(til); urinish += 1
        url = f"https://lex.uz/ru/docs/{v['ru']}" if til == 'ru' else f"https://lex.uz/uz/docs/{'-' if til == 'yn' else ''}{lid}"
        try:
            if eski and eski.get('oq') == lexoqi.NUSXA:   # faqat sahifa boshi: tahrir sanasi o'zgarmagan bo'lsa matn qayta olinmaydi
                bosh = ol(url, 150000); mm = re.search(r'lx_date_selected stopProp">\s*(\d\d\.\d\d\.\d{4})', bosh); time.sleep(1.5)
                eski['tek'] = bs; tekshirildi += 1
                if (mm.group(1) if mm else '') == eski.get('tahrir', ''): ketma = 0; continue
            sah = ol(url); time.sleep(2.5)
            # Yangi qabul qilingan hujjatning lex.uz da matni bir necha kun bo'lmaydi (faqat rasmiy PDF): bu xato emas — «matnsiz» deb belgilanadi,
            # sahifada rasmiy manbaga havola chiqadi va keyingi safarlar qayta ko'riladi.
            d = lexoqi.ajrat(sah) if 'id="divCont"' in sah else {'tahrir': '', 'qismlar': []}
            if not d['qismlar']:
                if 'lex.uz' not in sah.lower() or len(sah) < 3000: raise ValueError('sahifa ochilmadi')
                if eski and not eski.get('matnsiz'): raise ValueError('matn bo\'sh keldi — eski nusxa saqlandi')
                matn_yoz(matn_yol(O, lid, til), {'id': lid, 'tur': tur, 'til': til, 'nom': v['nom'].get(til) or v['nom']['yn'], 'belgi': v['belgi'].get(til) or v['belgi']['yn'], 'sana': v['sana'], 'olingan': bs, 'manba': url, 'ru': v.get('ru'), 'tahrir': '', 'qismlar': [], 'matnsiz': 1})
                hs[til] = {'tahrir': '', 'tek': bs, 'matnsiz': 1, 'oq': ''}; ketma = 0; matnsiz += 1; continue
            hajm = sum(len(json.dumps(x, ensure_ascii=False)) for x in d['qismlar'])
            if eski and not eski.get('matnsiz') and hajm < eski.get('hajm', 0) * 0.5: raise ValueError(f"matn keskin qisqardi: {eski.get('hajm')} → {hajm}")
            d.update({'id': lid, 'tur': tur, 'til': til, 'nom': v['nom'].get(til) or v['nom']['yn'], 'belgi': v['belgi'].get(til) or v['belgi']['yn'], 'sana': v['sana'], 'olingan': bs, 'manba': url, 'ru': v.get('ru'), 'oq': lexoqi.NUSXA})
            matn_yoz(matn_yol(O, lid, til), d)
            hs[til] = {'tahrir': d['tahrir'], 'tek': bs, 'olingan': bs, 'hajm': hajm, 'modda': sum(1 for x in d['qismlar'] if x[0] == 'm'), 'oq': lexoqi.NUSXA}
            yangi += 1; ketma = 0
            if yangi % 25 == 0: print(f'+ {yangi} ta matn olindi (oxirgisi: {tur} {lid}/{til})', flush=True)
        except Exception as e:
            qxato.append(f'{tur} {lid}/{til}: {str(e)[:120]}'); ketma += 1
            if ketma >= 8: xato.append('ketma-ket 8 ta xato — lex.uz javob bermayapti, toʻxtatildi'); break
        if time.time() - saqlangan > 300: saqla(); saqlangan = time.time()
    saqla()
    # 3) qidiruv ro'yxati (sayt sahifasi o'qiydi) va sayt xaritasi — har tur uchun
    jami_bor = 0; jami = 0
    for tur in turlar:
        ix = j_oq(os.path.join(O, 'royxat', tur, 'index.json'), {'yil': {}}); iz = []; sm = []
        for y in sorted(ix['yil'], reverse=True):
            for v in j_oq(os.path.join(O, 'royxat', tur, f'{y}.json'), []):
                hs = H[tur].get(str(v['id']), {}); t = ''.join(c for c, til in (('l', 'yn'), ('k', 'oz'), ('r', 'ru')) if hs.get(til) and not hs[til].get('matnsiz'))
                rq = re.search(r'(?:yildagi|йилдаги|№)\s*(.+?)\s*$', v['belgi']['yn'])
                iz.append([v['id'], v['sana'], v['nom']['yn'], v['nom'].get('oz') or '', v['nom'].get('ru') or '', re.sub(r'-son$', '', rq.group(1)) if rq else '', t])
                jami += 1; jami_bor += 1 if 'l' in t else 0
                for c, px in (('l', ''), ('k', 'oz/'), ('r', 'ru/')):
                    if c in t: sm.append(f'<url><loc>https://hujjat.thehisobchi.uz/{px}{v["id"]}</loc></url>')
        j_yoz(os.path.join(O, 'izla', f'{tur}.json'), iz)
        os.makedirs(os.path.join(O, 'sitemap'), exist_ok=True)
        open(os.path.join(O, 'sitemap', f'{tur}.xml'), 'w', encoding='utf-8', newline='\n').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(sm) + '\n</urlset>\n')
    j_yoz(os.path.join(O, 'holat.json'), {'yangilangan': bs, 'vaqt': int(time.time()), 'hujjat': jami, 'matnli': jami_bor, 'tur': {tur: j_oq(os.path.join(O, 'royxat', tur, 'index.json'), {}).get('jami', 0) for tur in TUR}})
    if len(qxato) > max(8, urinish * 0.15): xato.append(f'{len(qxato)} ta hujjat olinmadi ({urinish} urinishdan)')
    print(f'HUJJATLAR: {jami} ta, lotincha matni bor: {jami_bor}; bu safar yangi matn: {yangi}, lex.uz da matni hali yoʻq: {matnsiz}, tahriri tekshirildi: {tekshirildi}')
    print('OGOHLANTIRISH:', len(ogoh)); [print(' ', x) for x in ogoh[:60]]
    print('HUJJAT XATOLARI:', len(qxato)); [print(' ', x) for x in qxato[:60]]
    print('XATO:', len(xato)); [print(' ', x) for x in xato]
    if xato: sys.exit(1)


if __name__ == '__main__': main()

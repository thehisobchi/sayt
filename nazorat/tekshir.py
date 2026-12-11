# THE HISOBCHI sayti nazoratchisi. Har yuborishda va har kuni ishlaydi; xato topsa ish "qizil" bo'ladi va egasiga xat boradi.
# Ishlatish:  python nazorat/tekshir.py [--jonli]
import re, sys, os, json, html, urllib.request, urllib.error
XATO = []; OGOH = []
def x(s): XATO.append(s)
ild = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def o(n):
    with open(os.path.join(ild, n), encoding='utf-8') as f: return f.read()
SAH = ['index.html', 'xizmatlar.html', 'dasturlar.html', 'office.html', 'moliya.html', 'shaxsiy-moliya.html', 'market.html', 'talim.html', 'platforma.html', 'narxlar.html']   # hamjamiyat/malumot — bosh sahifaga yo'naltiruvchi sahifalar (2026-12-10)
for f in SAH + ['holat.js', 'qidiruv.js', 'sayt.js', 'sayt.css', 'Jost.ttf', 'favicon.svg', 'CNAME']:
    if not os.path.exists(os.path.join(ild, f)): x('fayl yo\'q: ' + f)
if XATO: print('\n'.join(XATO)); sys.exit(1)
if o('CNAME').strip() != 'thehisobchi.uz': x('CNAME noto\'g\'ri')
h = o('index.html'); H = {f: o(f) for f in SAH}; hamma = '\n'.join(H.values())
MUST = re.compile(r'THE HISOBCHI|thehisobchi|MChJ|YaTT|TH[A-Z][a-z]+')
uz = []; nom = []
for f, s in H.items():
    # 1) ikki til: har bir data-uz yonida bo'sh bo'lmagan data-ru
    j = re.findall(r'data-(?:ph-|t-|d-)?uz="([^"]*)"\s+data-(?:ph-|t-|d-)?ru="([^"]*)"', s)
    if len(re.findall(r'data-(?:ph-|t-|d-)?uz="', s)) != len(j): x(f + ': tarjimasi yo\'q matn bor')
    for a, b in j:
        if not a.strip() or not b.strip(): x(f + ': bo\'sh tarjima: ' + html.unescape(a)[:60])
        if re.search('[а-яё]', a, re.I): x(f + ': o\'zbekcha matnda kirill harfi: ' + html.unescape(a)[:60])
        # 2) eski alifbo qoldiqlari (nomlar bundan mustasno)
        if re.search(r'[OoGg][‘ʻ\']|sh|ch', MUST.sub('', html.unescape(a))): OGOH.append(f + ': eski alifbo: ' + html.unescape(a)[:60])
    uz += j
    for tg in ('sayt.css', 'holat.js', 'sayt.js'):
        if tg not in s: x(f + ': ' + tg + ' ulanmagan')
    # ichki havolalar
    for u in re.findall(r'href="([a-z-]+\.html)(?:#[^"]*)?"', s):
        if u not in SAH and u not in ('kabinet.html', 'hamkorlar.html', 'maxfiylik.html', 'hamjamiyat.html', 'malumot.html', 'kalendar.html', 'korxona.html'): x(f + ': yo\'q sahifaga havola: ' + u)
    nom += [html.unescape(n) for n in re.findall(r'class="karta[^"]*" id="[^"]*" data-nom="([^"]*)"', s)]
if len(uz) < 300: x('tarjima juftlari kam: %d' % len(uz))
# 3) kartalar, holat.js va qidiruv
if len(nom) < 60: x('kartalar kam: %d' % len(nom))
if len(set(nom)) != len(nom): x('takror karta nomi bor')
m = re.search(r'window\.TH_HOLAT\s*=\s*(\{.*\})\s*;', o('holat.js'), re.S)
try:
    hol = json.loads(m.group(1))['tayyor']
except Exception as e:
    hol = {}; x('holat.js o\'qilmadi: %s' % e)
for k, v in hol.items():
    if k not in nom: x('holat.js da saytda yo\'q nom: ' + k)
    if v and not v.startswith('https://'): x('holat.js havolasi https emas: ' + k)
try:
    qd = json.loads(re.search(r'window\.TH_QIDIRUV\s*=\s*(\[.*\])\s*;', o('qidiruv.js'), re.S).group(1))
    if sorted(q['n'] for q in qd) != sorted(nom): x('qidiruv ro\'yxati kartalarga mos emas')
    for q in qd:
        f, _, a = q['s'].partition('#')
        if f not in H or ('id="%s"' % a) not in H[f]: x('qidiruv havolasi noto\'g\'ri: ' + q['s'])
except Exception as e: x('qidiruv.js o\'qilmadi: %s' % e)
if 'id="q"' not in o('xizmatlar.html') and 'class="plitkalar"' not in h: x('bosh sahifada yo\'nalishlar yo\'q')   # qidiruv bosh sahifadan olindi (2026-12-10)
h = hamma
# 4) taqiqlangan yozuvlar
for s in ('Click va Payme', 'Payme', 'Hamkor bank', 'банк-партн', 'Collabora', 'lorem', 'TODO'):
    if s.lower() in h.lower(): x('saytda bo\'lmasligi kerak bo\'lgan yozuv: ' + s)
if re.search(r'\+?998[\s\d-]{7,}', h): x('telefon raqami bor (reklamada ishlatilmaydi)')
# 5) jonli sayt
if '--jonli' in sys.argv:
    def ol(u):
        r = urllib.request.Request(u, headers={'User-Agent': 'TH-nazorat'})
        with urllib.request.urlopen(r, timeout=30) as q: return q.status, q.read().decode('utf-8', 'replace')
    for u in ('http://thehisobchi.uz/', 'http://thehisobchi.uz/holat.js'):
        try:
            st, body = ol(u)
            if st != 200: x('%s javobi %s' % (u, st))
            elif u.endswith('/') and 'THE HISOBCHI' not in body: x('jonli sahifa buzilgan')
            elif u.endswith('/') and body.strip() != H['index.html'].strip(): OGOH.append('jonli sahifa ombordagidan farq qiladi (yangilanish kutilayotgan bo\'lishi mumkin)')
        except Exception as e: x('%s ochilmadi: %s' % (u, e))
    import time, json as _j
    # asosiy sahifalar HTTPS orqali, tezligi bilan
    for f in ('', 'xizmatlar.html', 'office.html', 'narxlar.html', 'kabinet.html', 'maxfiylik.html', 'hamkorlar.html?y=buxgalteriya', 'sayt.css', 'kabinet.js', 'katalog.js'):
        u = 'https://thehisobchi.uz/' + f; t0 = time.time()
        try:
            st, body = ol(u)
            if st != 200: x('%s javobi %s' % (u, st))
            elif time.time() - t0 > 8: OGOH.append('%s sekin ochildi (%.1f s)' % (u, time.time() - t0))
        except Exception as e: x('%s ochilmadi: %s' % (u, str(e)[:80]))
    # kabinet serveri (Cloudflare): katalog ro'yxati va kirishsiz so'rov 401 qaytarishi
    try:
        st, body = ol('https://api.thehisobchi.uz/royxat?y=buxgalteriya')
        j = _j.loads(body)
        if st != 200 or 'royxat' not in j: x('server: katalog ro\'yxati noto\'g\'ri javob berdi')
        elif not any(r.get('egasi') for r in j['royxat']): OGOH.append('server: katalogda THE HISOBCHI kartasi yo\'q')
    except Exception as e: x('server (api.thehisobchi.uz) ochilmadi: %s' % str(e)[:80])
    try:
        ol('https://api.thehisobchi.uz/men'); x('server: kirishsiz /men ochilib qoldi (xavfsizlik)')
    except urllib.error.HTTPError as e:
        if e.code != 401: x('server: /men kutilmagan javob %s' % e.code)
    except Exception as e: x('server: /men tekshirilmadi: %s' % str(e)[:80])
    # pochta (info@thehisobchi.uz) uchun MX yozuvlari joyida
    try:
        _, body = ol('https://dns.google/resolve?name=thehisobchi.uz&type=MX')
        if 'mx.cloudflare.net' not in body: x('pochta: thehisobchi.uz MX yozuvlari Cloudflare\'ga ishora qilmayapti')
    except Exception as e: OGOH.append('pochta MX tekshirilmadi: %s' % str(e)[:60])
for s in OGOH: print('OGOHLANTIRISH:', s)
for s in XATO: print('XATO:', s)
print('Kartalar: %d, ochiq: %d, tarjima juftlari: %d' % (len(nom), len(hol), len(uz)))
sys.exit(1 if XATO else 0)

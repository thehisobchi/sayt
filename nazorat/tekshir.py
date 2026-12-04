# THE HISOBCHI sayti nazoratchisi. Har yuborishda va har kuni ishlaydi; xato topsa ish "qizil" bo'ladi va egasiga xat boradi.
# Ishlatish:  python nazorat/tekshir.py [--jonli]
import re, sys, os, json, html, urllib.request
XATO = []; OGOH = []
def x(s): XATO.append(s)
ild = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def o(n):
    with open(os.path.join(ild, n), encoding='utf-8') as f: return f.read()
for f in ('index.html', 'holat.js', 'Jost.ttf', 'favicon.svg', 'CNAME'):
    if not os.path.exists(os.path.join(ild, f)): x('fayl yo\'q: ' + f)
if XATO: print('\n'.join(XATO)); sys.exit(1)
h = o('index.html')
if o('CNAME').strip() != 'thehisobchi.uz': x('CNAME noto\'g\'ri')
# 1) ikki til: har bir data-uz yonida bo'sh bo'lmagan data-ru
uz = re.findall(r'data-uz="([^"]*)"(?:\s+data-ru="([^"]*)")?', h)
if len(uz) < 150: x('tarjima juftlari kam: %d' % len(uz))
for a, b in uz:
    if not a.strip() or not (b or '').strip(): x('tarjimasi yo\'q: ' + html.unescape(a)[:60])
    if re.search('[а-яё]', a, re.I): x('o\'zbekcha matnda kirill harfi: ' + html.unescape(a)[:60])
    if b and not re.search('[а-яё]', b, re.I) and not re.fullmatch(r'[\w .:@()—-]+', html.unescape(b)): x('ruscha matn shubhali: ' + html.unescape(b)[:60])
# 2) eski alifbo qoldiqlari (o‘, g‘, sh, ch) o'zbekcha matnda bo'lmasin (nomlar bundan mustasno)
MUST = re.compile(r'THE HISOBCHI|thehisobchi|MChJ|YaTT|TH[A-Z][a-z]+')
for a, _ in uz:
    t = MUST.sub('', html.unescape(a))
    if re.search(r'[OoGg][‘ʻ\']|sh|ch', t): OGOH.append('eski alifbo: ' + html.unescape(a)[:60])
# 3) kartalar va holat.js
nom = re.findall(r'class="karta[^"]*" data-nom="([^"]*)"', h); nom = [html.unescape(n) for n in nom]
if len(nom) < 90: x('kartalar kam: %d' % len(nom))
if len(set(nom)) != len(nom): x('takror karta nomi bor')
m = re.search(r'window\.TH_HOLAT\s*=\s*(\{.*\})\s*;', o('holat.js'), re.S)
try:
    hol = json.loads(m.group(1))['tayyor']
except Exception as e:
    hol = {}; x('holat.js o\'qilmadi: %s' % e)
for k, v in hol.items():
    if k not in nom: x('holat.js da saytda yo\'q nom: ' + k)
    if v and not v.startswith('https://'): x('holat.js havolasi https emas: ' + k)
if 'src="holat.js"' not in h: x('index.html holat.js ni yuklamaydi')
# 4) taqiqlangan yozuvlar
for s in ('Click va Payme', 'Collabora', 'lorem', 'TODO'):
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
            elif u.endswith('/') and body.strip() != h.strip(): OGOH.append('jonli sahifa ombordagidan farq qiladi (yangilanish kutilayotgan bo\'lishi mumkin)')
        except Exception as e: x('%s ochilmadi: %s' % (u, e))
    try:
        st, _ = ol('https://thehisobchi.uz/')
    except Exception as e: OGOH.append('HTTPS hali yoqilmagan: %s' % str(e)[:80])
for s in OGOH: print('OGOHLANTIRISH:', s)
for s in XATO: print('XATO:', s)
print('Kartalar: %d, ochiq: %d, tarjima juftlari: %d' % (len(nom), len(hol), len(uz)))
sys.exit(1 if XATO else 0)

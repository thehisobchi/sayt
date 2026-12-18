# THE HISOBCHI sayti nazoratchisi. Har yuborishda va har kuni ishlaydi; xato topsa ish "qizil" bo'ladi va egasiga xat boradi.
# Ishlatish:  python nazorat/tekshir.py [--jonli]
import re, sys, os, json, html, urllib.request, urllib.error
XATO = []; OGOH = []
def x(s): XATO.append(s)
ild = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def o(n):
    with open(os.path.join(ild, n), encoding='utf-8') as f: return f.read()
SAH = ['index.html', 'xizmatlar.html', 'office.html', 'narxlar.html', 'biz-haqimizda.html']   # faqat ko'rinadigan sahifalar (2026-12-11); bo'sh bo'limlar yashirin va noindex
YASHIRIN = ['dasturlar.html', 'moliya.html', 'shaxsiy-moliya.html', 'market.html', 'talim.html', 'platforma.html']
for f in SAH + ['holat.js', 'qidiruv.js', 'sayt.js', 'sayt.css', 'Jost.ttf', 'favicon.svg', 'CNAME']:
    if not os.path.exists(os.path.join(ild, f)): x('fayl yo\'q: ' + f)
if XATO: print('\n'.join(XATO)); sys.exit(1)
if o('CNAME').strip() != 'thehisobchi.uz': x('CNAME noto\'g\'ri')
# To'rt versiya (2026-12-11): / — yangi lotin (asosiy), /lotin/ — rasmiy lotin, /oz/ — kirill, /ru/ — rus
for px, lg in (('', 'uz'), ('lotin', 'uz-Latn'), ('oz', 'uz-Cyrl'), ('ru', 'ru')):
    for f in SAH:
        fp = os.path.join(ild, px, f)
        if not os.path.exists(fp): x('fayl yo\'q: ' + (px + '/' if px else '') + f); continue
        t = open(fp, encoding='utf-8').read()
        if ('lang="%s"' % lg) not in t[:300]: x((px + '/' if px else '') + f + ': html lang noto\'g\'ri')
        if 'rel="canonical"' not in t or 'hreflang="uz-Cyrl"' not in t or 'hreflang="uz-Latn"' not in t: x((px + '/' if px else '') + f + ': canonical yoki hreflang yo\'q')
        h1 = re.search(r'<h1[^>]*>([^<]*)', t)
        if px == 'oz' and h1 and re.search(r'[a-z]{4,}', re.sub(r'THE HISOBCHI|Office|TH[A-Z]\w*', '', h1.group(1))): x('oz/' + f + ': sarlavha kirillga o\'girilmagan')
for f in YASHIRIN:
    if os.path.exists(os.path.join(ild, f)) and 'noindex' not in o(f): x(f + ': yashirin sahifada noindex yo\'q')
    if re.search(r'[/>]' + re.escape(f) + '<', o('sitemap.xml')): x('sitemap.xml da yashirin sahifa: ' + f)   # bepul-dasturlar.html ≠ dasturlar.html
    for g in SAH:
        if ('href="%s"' % f) in o(g): x(g + ': yashirin sahifaga havola: ' + f)
h = o('index.html'); H = {f: o(f) for f in SAH}; hamma = '\n'.join(H.values())
MUST = re.compile(r'THE HISOBCHI|thehisobchi|MChJ|YaTT|TH[A-Z][a-z]+')
uz = []; nom = []
for f, s in H.items():
    # 1) ikki til: har bir data-uz yonida bo'sh bo'lmagan data-ru
    j = re.findall(r'data-(?:ph-|t-|d-)?uz="([^"]*)"\s+data-(?:ph-|t-|d-)?ru="([^"]*)"', s)
    jm = re.findall(r'data-(?:t-|d-)uz="([^"]*)"', s)   # sarlavha va tavsif — Google uchun rasmiy lotinda (2026-12-11)
    if len(re.findall(r'data-(?:ph-|t-|d-)?uz="', s)) != len(j): x(f + ': tarjimasi yo\'q matn bor')
    for a, b in j:
        if not a.strip() or not b.strip(): x(f + ': bo\'sh tarjima: ' + html.unescape(a)[:60])
        if re.search('[а-яё]', a, re.I): x(f + ': o\'zbekcha matnda kirill harfi: ' + html.unescape(a)[:60])
        # 2) eski alifbo qoldiqlari (nomlar bundan mustasno)
        if a not in jm and re.search(r'[OoGg][‘ʻ\']|sh|ch', MUST.sub('', html.unescape(a))): OGOH.append(f + ': eski alifbo: ' + html.unescape(a)[:60])
    uz += j
    for tg in ('sayt.css', 'holat.js', 'sayt.js'):
        if tg not in s: x(f + ': ' + tg + ' ulanmagan')
    # ichki havolalar
    for u in re.findall(r'href="([a-z-]+\.html)(?:#[^"]*)?"', s):
        if u not in SAH and u not in ('kabinet.html', 'hamkorlar.html', 'maxfiylik.html', 'ofertalar.html', 'oferta.html', 'hamkor-oferta.html', 'hamjamiyat.html', 'malumot.html', 'kalendar.html', 'korxona.html', 'biz-haqimizda.html', 'ariza.html', 'oferta.html', 'hamkor-oferta.html', 'oylik-kalkulyator.html', 'penya-kalkulyator.html', 'kasallik-kalkulyator.html', 'tatil-kalkulyator.html', 'aliment-kalkulyator.html', 'soliq-rejimi-kalkulyator.html', 'asosiy-raqamlar.html', 'qqs-kalkulyator.html', 'ish-vaqti-kalendari.html', 'hujjat-namunalari.html', 'nsfo-2027.html', 'mol-mulk-kalkulyator.html', 'vositalar.html', 'bepul-dasturlar.html'): x(f + ': yo\'q sahifaga havola: ' + u)
    nom += [html.unescape(n) for n in re.findall(r'class="karta[^"]*" id="[^"]*" data-nom="([^"]*)"', s)]
if len(uz) < 150: x('tarjima juftlari kam: %d' % len(uz))
# 3) kartalar, holat.js va qidiruv
if len(nom) < 12: x('kartalar kam: %d' % len(nom))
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
_xz = open('xizmatlar.html', encoding='utf-8').read()   # bosh sahifa «eshik»: vaziyatlar va ariza Xizmatlar sahifasida (2026-12-12)
if 'href="hamkorlar.html?y=' not in _xz or 'class="xz-q"' not in _xz: x('xizmatlar sahifasida katalog yoki «Qanday ishlaydi» yo\'q')   # 2026-12-13: vaziyatlar va savollar olib tashlandi
# ariza tizimi yopildi (2026-12-13): saytda ariza formasiga yo'l qolmasin
for _g in [g for g in os.listdir(ild) if g.endswith('.html') and g != 'ariza.html'] + [g for g in os.listdir(ild) if g.endswith('.js') and g != 'ariza-forma.js']:   # eski forma fayli ishlatilmaydi
    if 'href="ariza.html' in o(_g) or "'ariza.html" in o(_g) or 'ariza-forma.js' in o(_g): x(_g + ': ariza formasiga havola qolgan')
if sum(('href="%s"' % u) in h for u in ('xizmatlar.html', 'vositalar.html', 'kalendar.html', 'bepul-dasturlar.html')) < 4 or h.count('class="es-k') != 4: x('bosh sahifada 4 ta yo\'nalish tugmasi yo\'q')   # yangi bosh sahifa (2026-12-11)
if 'id="es-kal"' not in h or 'bosh-eshik.js' not in h or 'kabinet-sozlama.js' not in h: x('bosh sahifada «Soliq kalendari» tugmasi (yoki eng yaqin muddat skripti) yo\'q')   # «eshik» (2026-12-12)   # muddatlar varag'i (2026-12-11)
_nm = open('hujjat-namunalari.html', encoding='utf-8').read() if os.path.exists('hujjat-namunalari.html') else ''
if _nm and ('id="hn2-izla"' not in _nm or 'namuna-izla.js' not in _nm): x('hujjat namunalari: qidiruv maydoni yoki skripti yo\'q')   # ixcham ro'yxat (2026-12-11)
if '.hn2-r li[hidden]' not in open('sayt.css', encoding='utf-8').read(): x('sayt.css: qidiruvda yashirilgan namunalar ko\'rinib qoladi (li[hidden] qoidasi yo\'q)')
if 'class="ff fk fk3' not in h: x('bosh sahifada yangi pastki qism (fk3) yo\'q')
_css = open('sayt.css', encoding='utf-8').read()
if 'class="muhr"' in h or '.muhr' in _css: x('bosh sahifada muhr qaytib qolgan — u 2026-12-11 egasining qarori bilan olib tashlangan')
# Office plitkasi «Bepul vositalar» sahifasida, bosh sahifada esa unga havola (bosh sahifa ixchamlashtirildi, 2026-12-12)
if 'class="bs5-p" href="office.html"' not in open('bepul-dasturlar.html', encoding='utf-8').read(): x('bepul-dasturlar.html da Office plitkasi yo\'q')
if 'Jost' in _css or _css.count("font-family: 'Commissioner'") < 4: x('sayt.css: shrift Commissioner emas yoki uning to\'rt qismi (lotin, lotin-kengaytma, kirill, kirill-kengaytma) to\'liq ulanmagan — o\'zbek kirill harflari (қ ғ ҳ) boshqa shriftda chiqib qoladi')   # 2026-12-11
for _sf in ('latin', 'latin-ext', 'cyrillic', 'cyrillic-ext'):
    if not os.path.exists(f'shrift/commissioner-{_sf}.woff2'): x(f'shrift/commissioner-{_sf}.woff2 yo\'q')
if '/* TUN:BOSH' not in _css or '/* TUN:OXIR */' not in _css: x('sayt.css: tungi rejim bloki yo\'q — tun_yasa.py ni ishga tushiring')   # 2026-12-11
elif _css.index('/* TUN:OXIR */') < len(_css.rstrip()) - len('/* TUN:OXIR */') - 2: x('sayt.css: tungi rejim bloki eng oxirida emas — sayt.css o\'zgargach tun_yasa.py qayta ishga tushirilmagan')
if 'class="tema"' not in h or "localStorage.getItem('th-tema')" not in h: x('bosh sahifada kun/tun rejim tugmasi yoki boshlang\'ich skripti yo\'q')
h = hamma
# 4) taqiqlangan yozuvlar
for s in ('Click va Payme', 'Payme', 'Hamkor bank', 'банк-партн', 'Collabora', 'lorem', 'TODO'):
    if s.lower() in h.lower(): x('saytda bo\'lmasligi kerak bo\'lgan yozuv: ' + s)
for tel in re.findall(r'\+?998[\s\d-]{7,}\d', h):   # rasmiy raqam Bratan ruxsati bilan (2026-12-11); boshqasi bo'lmasin
    if re.sub(r'\D', '', tel) != '998909956111': x('saytda notanish telefon raqami: ' + tel)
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
# Imlo nazorati (Bratan, 2026-12-13): saytdagi xato — ishonchga zarba. Kirillda o'zlashgan so'zlar asl imlosida,
# xorijiy so'zlar (username, cookie, GitHub...) o'girilmaydi; lotinda «Telegram orqali», «joylashtirish».
import glob as _g
_KIR_XATO = re.compile(r'литсенз|тсия|тсион|консулт[аи]|компютер|калкулятор|концептуал(?!)|консептуал|усернаме|сооkие|гитҳуб|ҳттпс|клоудфларе|обект|субект|автомобил\b|(?<![а-яёўқғҳ])(?:январ|феврал|апрел|июн|июл|сентябр|октябр|ноябр|декабр|календар|парол|профил)(?![а-яёўқғҳь])|ксия|\bИИ\b|буджет', re.I)
_LAT_XATO = re.compile(r"Telegram[’']da (?:yoz|yoziş|eslat|bepul eslatma|to.g.ridan|töğridan)|joylaşing|joylashing|[Jj]oylaş bepul|[Jj]oylash bepul|Kompyuteringiz uçun dasturlar|Mutaxassismisiz|Röyxatga qöşiliş|joylang\b|Kompyuteringiz uchun dasturlar|budjet")
for fp in sorted(_g.glob(os.path.join(ild, 'oz', '*.html'))):
    t = re.sub(r'<script.*?</script>|<style.*?</style>|<[^>]+>', ' ', open(fp, encoding='utf-8').read(), flags=re.S)
    for m in set(_KIR_XATO.findall(html.unescape(t))): x('oz/' + os.path.basename(fp) + ': kirill imlo xatosi: ' + m)
for fp in sorted(_g.glob(os.path.join(ild, '*.html')) + _g.glob(os.path.join(ild, '*.js'))):
    t = open(fp, encoding='utf-8').read()
    for m in set(_LAT_XATO.findall(t)): x(os.path.basename(fp) + ': matn qoidasiga zid: ' + m)
# Qisqartmalar yangi alifboda (Bratan, 2026-12-13): MÇJ, JŞDS, JŞŞIR. Korxona nomlari va bazadagi qiymatlar o'zgarmaydi.
_ESKI_Q = re.compile(r'\b(?:MChJ|JShDS|JShShIR)\b')
for fp in sorted(_g.glob(os.path.join(ild, '*.html'))):
    t = re.sub(r'<script.*?</script>|<style.*?</style>|<meta[^>]*>|<title>.*?</title>|data-ru="[^"]*"|data-[a-z]-(?:uz|ru)="[^"]*"', ' ', open(fp, encoding='utf-8').read(), flags=re.S)   # meta tavsif — qidiruv uchun rasmiy lotinda
    for m in set(_ESKI_Q.findall(html.unescape(t))): x(os.path.basename(fp) + ': yangi alifboda eski qisqartma: ' + m)
for fp in sorted(_g.glob(os.path.join(ild, '*.js'))):
    for n, L in enumerate(open(fp, encoding='utf-8').read().split('\n'), 1):
        st = L.strip()
        if st.startswith(('/*', '*', '//')) or re.search(r'QOLSIN|TURLAR|\.split\(/|\\bMChJ|\[\'mchj\'', L): continue
        for m in set(_ESKI_Q.findall(' '.join(re.findall(r"'[^'\n]*'|\"[^\"\n]*\"|`[^`\n]*`", L)))):
            x(os.path.basename(fp) + ':' + str(n) + ': yangi alifboda eski qisqartma: ' + m)
# kesh belgisi (2026-12-18): sahifadagi ?v= fayl mazmuniga mos bölişi kerak — aks holda telefon va brauzer eski JS/CSS'ni işlatib qoladi
import hashlib as _hl
for _h in _g.glob(os.path.join(ild, '**', '*.html'), recursive=True):
    if '/nazorat/' in _h: continue
    for _m in re.finditer(r'(?:src|href)="/([a-z0-9-]+\.(?:js|css))\?v=([0-9a-f]{8})"', open(_h, encoding='utf-8').read()):
        _fp = os.path.join(ild, _m.group(1))
        if os.path.exists(_fp) and _hl.md5(open(_fp, 'rb').read()).hexdigest()[:8] != _m.group(2): x('%s: %s eski versiya belgisi bilan (saytni qayta yig\'ing)' % (os.path.relpath(_h, ild), _m.group(1))); break
for s in OGOH: print('OGOHLANTIRISH:', s)
for s in XATO: print('XATO:', s)
print('Kartalar: %d, ochiq: %d, tarjima juftlari: %d' % (len(nom), len(hol), len(uz)))
sys.exit(1 if XATO else 0)

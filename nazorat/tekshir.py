import glob
# THE HISOBCHI sayti nazoratchisi. Har yuborishda va har kuni ishlaydi; xato topsa ish "qizil" bo'ladi va egasiga xat boradi.
# Ishlatish:  python nazorat/tekshir.py [--jonli]
import re, sys, os, json, html, urllib.request, urllib.error
XATO = []; OGOH = []
def x(s): XATO.append(s)
# Rasmiy qonun matni (qonun roboti uni <!--QM-->…<!--/QM--> orasiga qo'yadi) imlo, alifbo va matn qoidalari bilan tekshirilmaydi:
# u lex.uz dagi rasmiy matn — unda «budjet» ham, aralash yozuvli so'z ham bo'lishi mumkin va uni o'zgartirib bo'lmaydi (2026-12-24).
import builtins as _bi, io as _io
_asl_open = _bi.open
def open(fp, mode='r', *a, **k):
    f = _asl_open(fp, mode, *a, **k)
    if 'b' not in mode and 'w' not in mode and 'a' not in mode and re.search(r'qonun-[a-z0-9-]+\.html$', str(fp)) and not str(fp).endswith('qonun-qolip.html'):
        s = f.read(); f.close(); s = re.sub(r'<!--QM-->.*?<!--/QM-->', '', s, flags=re.S)
        if re.search(r'qonun-q\d+(-\d+)?\.html$', str(fp)):   # alohida qonun: nomi ham rasmiy matn (sarlavha, tavsif va h1 da takrorlanadi)
            _n = re.search(r'<h1[^>]*>(.*?)</h1>', s, flags=re.S)
            if _n and len(_n.group(1).strip()) > 3: s = s.replace(_n.group(1).strip(), 'Qonun')
        return _io.StringIO(s)
    return f

ild = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def o(n):
    with open(os.path.join(ild, n), encoding='utf-8') as f: return f.read()
SAH = ['index.html', 'xizmatlar.html', 'office.html', 'narxlar.html', 'biz-haqimizda.html']   # faqat ko'rinadigan sahifalar (2026-12-11); bo'sh bo'limlar yashirin va noindex
YASHIRIN = ['dasturlar.html', 'moliya.html', 'shaxsiy-moliya.html', 'market.html', 'talim.html', 'platforma.html', 'qidiruv.html']   # qidiruv.html — natijalar sahifasi, indekslanmaydi
for f in SAH + ['holat.js', 'qidiruv.js', 'sayt.js', 'sayt.css', 'Jost.ttf', 'favicon.svg', 'CNAME']:
    if not os.path.exists(os.path.join(ild, f)): x('fayl yo\'q: ' + f)
if XATO: print('\n'.join(XATO)); sys.exit(1)
if o('CNAME').strip() != 'thehisobchi.uz': x('CNAME noto\'g\'ri')
# Uç versiya (2026-12-20): / — lotin (asosiy), /oz/ — kirill, /ru/ — rus; /lotin/ — faqat eski manzillardan yönaltiriş
for px, lg in (('', 'uz'), ('oz', 'uz-Cyrl'), ('ru', 'ru'), ('en', 'en')):   # inglizça (2026-12-21)
    for f in SAH:
        fp = os.path.join(ild, px, f)
        if not os.path.exists(fp): x('fayl yo\'q: ' + (px + '/' if px else '') + f); continue
        t = open(fp, encoding='utf-8').read()
        if ('lang="%s"' % lg) not in t[:300]: x((px + '/' if px else '') + f + ': html lang noto\'g\'ri')
        if 'rel="canonical"' not in t or 'hreflang="uz-Cyrl"' not in t or 'hreflang="en"' not in t or 'hreflang="uz-Latn"' in t: x((px + '/' if px else '') + f + ': canonical yoki hreflang yo\'q')
        h1 = re.search(r'<h1[^>]*>([^<]*)', t)
        if px == '' and re.search(r'<details class="til".*?</details>', t, re.S) and re.search(r"O‘zbekcha|/lotin/|uz-Latn", re.search(r'<details class="til".*?</details>', t, re.S).group(0)): x(f + ': til tanlagiçda eski lotin qolgan')
        if px == 'en':   # inglizça sahifada ruscha/kirillça matn qolmasin (til tanlagiç va JSON-LD tashqari)
            _e = re.sub(r'<script.*?</script>|<style.*?</style>|<svg.*?</svg>|<details class="til".*?</details>|data-[a-z-]+="[^"]*"', ' ', t, flags=re.S)
            for _m in sorted(set(re.findall(r'[^<>"]*[А-Яа-яЁёЎўҚқҒғҲҳ][^<>"]*', _e)))[:5]: x('en/' + f + ': tarjima qilinmagan: ' + _m.strip()[:80])
        if px in ('ru', 'en'):   # yorliqlar (aria-label, title, alt, placeholder) ham tarjima bölsin — ekran öquvçi va tooltipda özbekça qolmasin (2026-12-21)
            for _a in set(re.findall(r'(?:aria-label|title|alt|placeholder)="([^"]*)"', t)):
                if re.search(r"[öğşçÖĞŞÇ]|[a-z][‘ʻ'’][a-z]|\b(?:va|uçun|uchun|bilan|bo‘limlar|Yo‘nalishlar)\b", _a) and 'HISOBCHI' not in _a and '·' not in _a: x(px + '/' + f + ': yorliq özbekça qolgan: ' + _a[:60])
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
    for u in re.findall(r'href="([a-z0-9-]+\.html)(?:#[^"]*)?"', s):
        if u not in SAH and u not in ('kabinet.html', 'hamkorlar.html', 'maxfiylik.html', 'ofertalar.html', 'oferta.html', 'hamkor-oferta.html', 'hamjamiyat.html', 'malumot.html', 'malumotnoma.html', 'malumotnoma-banklar.html', 'malumotnoma-filiallar.html', 'malumotnoma-idoralar.html', 'malumotnoma-elektron.html', 'malumotnoma-yopilgan.html', 'malumotnoma-tashkilotlar.html', 'malumotnoma-moliya.html', 'qonunchilik.html', 'soliq-kodeksi.html', 'mehnat-kodeksi.html', 'fuqarolik-kodeksi.html', 'mamuriy-jarimalar.html', 'malumotnoma-ehf.html', 'malumotnoma-raqamlar.html', 'kalendar.html', 'korxona.html', 'biz-haqimizda.html', 'ariza.html', 'oferta.html', 'hamkor-oferta.html', 'oylik-kalkulyator.html', 'penya-kalkulyator.html', 'kasallik-kalkulyator.html', 'tatil-kalkulyator.html', 'aliment-kalkulyator.html', 'soliq-rejimi-kalkulyator.html', 'asosiy-raqamlar.html', 'qqs-kalkulyator.html', 'summa-soz.html', 'ish-vaqti-kalendari.html', 'hujjat-namunalari.html', 'nsfo-2027.html', 'mol-mulk-kalkulyator.html', 'vositalar.html', 'bepul-dasturlar.html', 'ijara.html', 'thtax.html', 'ornatish.html') and not re.match(r'(bank|idora|yopilgan)-[a-z0-9-]+\.html$', u): x(f + ': yo\'q sahifaga havola: ' + u)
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
if sum(('href="%s"' % u) in h for u in ('xizmatlar.html', 'vositalar.html', 'kalendar.html', 'bepul-dasturlar.html', 'malumotnoma.html', 'https://qonun.thehisobchi.uz/')) < 6 or h.count('class="es-k') != 6: x('bosh sahifada 6 ta yo\'nalish tugmasi yo\'q')   # 6-chi — Qonunchilik (2026-12-25)   # yangi bosh sahifa (2026-12-11)
if 'id="es-kal"' not in h or 'bosh-eshik.js' not in h or 'kabinet-sozlama.js' not in h: x('bosh sahifada «Soliq kalendari» tugmasi (yoki eng yaqin muddat skripti) yo\'q')   # «eshik» (2026-12-12)   # muddatlar varag'i (2026-12-11)
_nm = open('hujjat-namunalari.html', encoding='utf-8').read() if os.path.exists('hujjat-namunalari.html') else ''
if _nm and ('id="hn2-izla"' not in _nm or 'namuna-izla.js' not in _nm): x('hujjat namunalari: qidiruv maydoni yoki skripti yo\'q')   # ixcham ro'yxat (2026-12-11)
if '.hn2-r li[hidden]' not in open('sayt.css', encoding='utf-8').read(): x('sayt.css: qidiruvda yashirilgan namunalar ko\'rinib qoladi (li[hidden] qoidasi yo\'q)')
if 'class="ff fk fk3' not in h: x('bosh sahifada yangi pastki qism (fk3) yo\'q')
_css = open('sayt.css', encoding='utf-8').read()
# mantiq qoidalari (Bratan, 30.12.2026): sahifa öziga özi zid bölmasin, tez eskiradigan gap bölmasin
_T = {}
for _il, _d, _ff in os.walk(ild):
    if '.git' in _il.split(os.sep): continue
    for _f in _ff:
        if _f.endswith('.html'): _T[os.path.relpath(os.path.join(_il, _f), ild).replace(os.sep, '/')] = open(os.path.join(_il, _f), encoding='utf-8').read()
for _n, _s in _T.items():
    _b = _n.split('/')[-1]
    if _b == 'office.html' and 'data-uz="Tez orada"' in _s: x(_n + ': dastur yuklab olinadi, lekin qismida «Tez orada» yozilgan')
    if re.search(r'data-uz="[^"]*\d{4}-yil (?:yanvar|fevral|mart|aprel|may|iyun|iyul|avgust|sentabr|oktabr|noyabr|dekabr) holati', _s): x(_n + ': «… oy holati» yozuvi keyingi oyda eskiradi — sana har körsatkiçning yonida bölsin')
    if re.search(r'-kalkulyator\.html$', _b) and '<a class="orqa" href="./">' in _s: x(_n + ': orqaga tugmasi boş sahifaga oborayapti — «Kalkulyator va namunalar»ga qaytişi kerak')
    if 'Yangilari şu yerga' in _s or 'eski lotin, kirill' in _s: x(_n + ': eskirgan yoki ortiqça gap qaytgan')
for _t in ('yn', 'ru'):   # THE HISOBCHI AI hali oçilmagan (noindex) bölimni tayyor xizmat deb aytmasin
    _p = os.path.join(ild, 'ai', 'bilim-%s.json' % _t)
    if os.path.exists(_p):
        for _u in sorted({_z['url'] for _z in json.load(open(_p, encoding='utf-8'))['bolaklar']}):
            if re.search(r'name="robots" content="[^"]*noindex', _T.get(_u, '')): x('THE HISOBCHI AI bazasida hali oçilmagan sahifa bor: ' + _u)
# shior bitta (Bratan, 30.12.2026): eski shior qaytmasin; bosh sahifada shior ostida bo'limlar sanab o'tilmaydi — yangi yo'nalish qo'shilsa eskirib qoladi
if 'es-tav' in h: x('bosh sahifada shior ostidagi sanab ötiş (es-tav) qaytib qolgan — bölimlar pastda turadi')
for _il, _d, _ff in os.walk(ild):
    for _f in _ff:
        if _f.endswith('.html') and '.git' not in _il:
            _s = open(os.path.join(_il, _f), encoding='utf-8').read()
            if re.search('Biznesingiz u(?:ç|ch)un hammasi|Бизнесингиз учун ҳаммаси|Всё для вашего бизнеса —|Everything for your business —', _s): x(os.path.relpath(os.path.join(_il, _f), ild) + ': eski şior qolgan')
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
    if re.search(r'\b' + re.escape(s.lower()) + r'\b', h.lower()): x('saytda bo\'lmasligi kerak bo\'lgan yozuv: ' + s)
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
    # qonun roboti yig'gan sahifalar: sayt qobig'i yangilangach robot ularni bir necha daqiqada o'zi qayta yig'adi (qonun.yml, push)
    if re.search(r'qonun-[a-z0-9-]+\.html$', _h) and not _h.endswith('qonun-qolip.html'): continue
    for _m in re.finditer(r'(?:src|href)="/([a-z0-9-]+\.(?:js|css))\?v=([0-9a-f]{8})"', open(_h, encoding='utf-8').read()):
        _fp = os.path.join(ild, _m.group(1))
        if os.path.exists(_fp) and _hl.md5(open(_fp, 'rb').read()).hexdigest()[:8] != _m.group(2): x('%s: %s eski versiya belgisi bilan (saytni qayta yig\'ing)' % (os.path.relpath(_h, ild), _m.group(1))); break
# bo'limlar menyusi (2026-12-21): bo'lim, kalkulyator va namuna sahifalarida joriy bo'lim menyuda belgilangan bölişi kerak
_JORIY = ['xizmatlar', 'hamkorlar', 'vositalar', 'kalendar', 'malumotnoma', 'malumotnoma-banklar', 'malumotnoma-filiallar', 'malumotnoma-idoralar', 'malumotnoma-elektron', 'malumotnoma-yopilgan', 'malumotnoma-tashkilotlar', 'malumotnoma-moliya', 'qonunchilik', 'soliq-kodeksi', 'mehnat-kodeksi', 'fuqarolik-kodeksi', 'mamuriy-jarimalar', 'malumotnoma-ehf', 'malumotnoma-raqamlar', 'bepul-dasturlar', 'biz-haqimizda', 'ijara', 'office', 'thtax', 'ornatish',
          'oylik-kalkulyator', 'penya-kalkulyator', 'kasallik-kalkulyator', 'tatil-kalkulyator', 'aliment-kalkulyator', 'asosiy-raqamlar',
          'qqs-kalkulyator', 'mol-mulk-kalkulyator', 'soliq-rejimi-kalkulyator', 'ish-vaqti-kalendari', 'nsfo-2027', 'amaliy-qoidalar', 'hujjat-namunalari']
for _t in ('', 'oz/', 'ru/', 'en/'):
    for _n in _JORIY:
        _f = os.path.join(ild, _t + _n + '.html')
        if not os.path.exists(_f): continue
        _y = re.search(r'<nav class="yol".*?</nav>', open(_f, encoding='utf-8').read(), re.S)
        if _y and _y.group(0).count('aria-current="page"') != 1: x(_t + _n + '.html: bölimlar menyusida joriy bölim belgilanmagan')
# til nomlari (Bratan, 2026-12-21): «Özbekça» / «Ўзбекча» — alifbo nomning özidan körinadi, «(lotin)/(кирилл)» yozilmaydi
for _h in _g.glob(os.path.join(ild, '**', '*.*'), recursive=True):
    if not _h.endswith(('.html', '.js')) or '/nazorat/' in _h: continue
    if re.search(r"Özbekça \(lotin\)|Ўзбекча \(кирилл\)", open(_h, encoding='utf-8', errors='ignore').read()): x(os.path.relpath(_h, ild) + ': til nomida «(lotin)/(кирилл)» qolgan')
# Eski lotin (/lotin/) — faqat yönaltiriş sahifalari (2026-12-20): unda töliq sahifa bölmasligi kerak
for f in SAH:
    fp = os.path.join(ild, 'lotin', f)
    if os.path.exists(fp) and 'http-equiv="refresh"' not in open(fp, encoding='utf-8').read(): x('lotin/' + f + ': eski lotin sahifa qolgan (yönaltiriş bölishi kerak)')
# xavfsizlik (2026-12-21): har bir töliq HTML sahifada CSP va referrer siyosati bölsin (yönaltiriş va Google tasdiq fayli bundan mustasno)
for _h in _g.glob(os.path.join(ild, '**', '*.html'), recursive=True):
    if '/nazorat/' in _h or os.path.basename(_h).startswith('google'): continue
    _s = open(_h, encoding='utf-8', errors='ignore').read()
    if 'http-equiv="refresh"' in _s: continue
    if 'Content-Security-Policy' not in _s: x(os.path.relpath(_h, ild) + ': CSP (Content-Security-Policy) yöq')
    if 'name="referrer"' not in _s: x(os.path.relpath(_h, ild) + ': referrer siyosati yöq')
# uslub (2026-12-30): "xizmat bilan şuğullaniş" emas — xizmat körsatiladi; WEFB nomi qöştirnoqda ("«WEFB»ga")
for _h in _g.glob(os.path.join(ild, '*.html')):
    _s = open(_h, encoding='utf-8', errors='ignore').read()
    for _x in ('xizmatlar bilan şuğullan', 'xizmat bilan şuğullan', 'WEFB’', "WEFB'ga", 'ularning filiallarining', 'uçun oçiq eşik', 'kalitlar, oylik'):
        if _x in _s: x(os.path.basename(_h) + ': ğaliz ibora: ' + _x)
# 2026-12-30 (Bratan): THE HISOBCHI nomi yuridik şaklsiz yoziladi — MÇJ / МЧЖ / ООО / LLC heç qaerda qolmasin
for _d in ('', 'oz', 'ru', 'en'):
    for _h in _g.glob(os.path.join(ild, _d, '*.html')):
        _s = open(_h, encoding='utf-8', errors='ignore').read()
        if re.search(r'THE HISOBCHI(?:&quot;|["»”])? ?(?:MÇJ|MChJ|МЧЖ|LLC)|ООО (?:&quot;|["«“])?THE HISOBCHI', _s): x(os.path.join(_d, os.path.basename(_h)) + ': THE HISOBCHI yonida yuridik şakl (MÇJ/ООО/LLC) qolgan')
# imlo (2026-12-22): bir söz ičida lotin va kirill harflari aralaşmasin ("Тoshkent"); "call/koll/колл-марказ" kabi duragay sözlar bölmasin
import re as _re, html as _ht
_AR=_re.compile(r'\b(?=\w*[А-Яа-яЁёЎўҚқҒғҲҳ])(?=\w*[A-Za-z])\w+\b'); _DUR=_re.compile(r'(?i)\b(call|koll|колл)[-‑ ]?(markaz|марказ)')
for _h in _g.glob(os.path.join(ild, '**', '*.html'), recursive=True):
    if '/nazorat/' in _h: continue
    _t = _re.sub(r'<(script|style)\b.*?</\1>', ' ', open(_h, encoding='utf-8', errors='ignore').read(), flags=_re.S)
    _t = _ht.unescape(_re.sub(r'<[^>]+>', ' ', _t))
    for _w in set(_AR.findall(_t)): x(os.path.relpath(_h, ild) + ': lotin-kirill aralaş söz: ' + _w)
    for _w in set(m.group() for m in _DUR.finditer(_t)): x(os.path.relpath(_h, ild) + ': duragay söz: ' + _w)

# Brend va xorijiy nomlar (2026-12-23, «Э-ижара» xatosidan keyin): 1) sayt.js dagi himoya kirill.py bilan bir xil bo'lsin
# (til tugmasi bosilganda matn brauzerda o'giriladi); 2) himoyadagi nomlarning kirillga o'girilgan shakli hech bir sahifada bo'lmasin.
try:
    sys.path[:0] = [os.path.join(ild, 'nazorat'), os.path.dirname(ild)]; import kirill as _kr
    _sj = open(os.path.join(ild, 'sayt.js'), encoding='utf-8').read()
    if json.dumps(_kr.HIMOYA.pattern, ensure_ascii=False) not in _sj: x('sayt.js: brend nomlari himoyasi kirill.py dan farq qiladi — himoya_sinx.py ni ishga tushiring')
    _nom = set()
    for _g1 in re.findall(r'\\b\(\?:([^()]*(?:\([^()]*\)[^()]*)*)\)', _kr.HIMOYA.pattern):
        for _n in _g1.split('|'):
            _n = re.sub(r'\(\?:[^)]*\)\??', '', _n).replace('\\', '').strip()
            if len(_n) >= 4 and re.search('[a-z]', _n) and re.search('[A-Z]', _n[:1] + _n): _nom.add(_n)
    _buz = {}
    for _n in _nom:
        _k = _kr._parcha(_n, lambda t: t) and _kr._kir(_kr._lat(_n))
        if _k != _n and re.search('[а-яўқғҳ]', _k, re.I): _buz[_k] = _n
    for fp in sorted(_g.glob(os.path.join(ild, '*.html')) + _g.glob(os.path.join(ild, 'oz', '*.html')) + _g.glob(os.path.join(ild, 'ru', '*.html'))):
        _t = html.unescape(open(fp, encoding='utf-8').read())
        for _k, _n in _buz.items():
            if re.search(r'(?<![а-яўқғҳё])' + re.escape(_k) + r'(?![а-яўқғҳё])', _t): x(os.path.relpath(fp, ild) + f': «{_n}» kirillga o\'girilgan («{_k}») — asl yozuvida qolishi kerak')
except Exception as _e: OGOH.append('brend nomlari nazorati ishlamadi: %s' % str(_e)[:80])

# Ö'qiliş (2026-12-23): kunduzgi rejimda mayda yozuv fondan kamida 4,5 baravar ajralib tursin — matn shaffofligi .7 dan past bölmasin
# (kutiş, öçirilgan, ötgan holatlar, kulrang belgilar bundan mustasno).
_SKIP = re.compile(r'\.kut|ochmas|\.otdi|grayscale|disabled|hover|cancel-button|rj-yoq|::after|data-tema')
for _i, _l in enumerate(open(os.path.join(ild, 'sayt.css'), encoding='utf-8').read().split('\n'), 1):
    if not _SKIP.search(_l) and re.search(r'opacity: *\.[0-6]\d*\s*[;}]', _l): x(f'sayt.css:{_i}: matn juda xira (opacity < .7) — kunduzgi rejimda öqiş qiyin: ' + _l.strip()[:70])
# Takroriy meta (2026-12-23): bitta sahifada bir xil <meta name=...> bir necha marta bölmasin
for fp in sorted(_g.glob(os.path.join(ild, '*.html')) + _g.glob(os.path.join(ild, '*', '*.html'))):
    _t = open(fp, encoding='utf-8').read(); _sn = {}
    for _mm in re.findall(r'<meta (?:name|http-equiv)="([^"]+)"', _t): _sn[_mm] = _sn.get(_mm, 0) + 1
    for _k, _v in _sn.items():
        if _v > 1: x(os.path.relpath(fp, ild) + f': <meta {_k}> {_v} marta takrorlangan')
# Rangli belgilar (2026-12-23, Bratan: «yönalişlar tugmasi bir xil rangda — zerikarli»): bir guruhdagi tugma/karta belgilari
# har biri öz rangida bölsin — rangsiz (standart) belgi qolmasin va ikki belgi bir xil rangda bölmasin.
for _f in ['malumotnoma.html', 'oz/malumotnoma.html', 'ru/malumotnoma.html', 'en/malumotnoma.html']:
    _fp = os.path.join(ild, _f)
    if not os.path.exists(_fp): continue
    for _hub in re.findall(r'<div class="mn-hub">(.*?)</div>\s*(?:</|<p|$)', open(_fp, encoding='utf-8').read(), re.S):
        _k = re.findall(r'<a class="mn-hk"[^>]*>', _hub); _r = [re.search(r'--hc:(#[0-9A-Fa-f]{6})', a) for a in _k]
        if any(r is None for r in _r): x(_f + ': Ma\'lumotnoma yönaliş tugmasiga rang berilmagan (yasa2.py _HKR)')
        _r = [r.group(1).upper() for r in _r if r]
        if len(set(_r)) != len(_r): x(_f + ': Ma\'lumotnoma yönaliş tugmalarida rang takrorlangan: ' + ', '.join(sorted({c for c in _r if _r.count(c) > 1})))
for _f in ['vositalar.html', 'oz/vositalar.html', 'ru/vositalar.html', 'en/vositalar.html']:
    _fp = os.path.join(ild, _f)
    if not os.path.exists(_fp): continue
    _r = [c.upper() for c in re.findall(r'<svg class="ik"[^>]*>\s*<rect[^>]*fill="(#[0-9A-Fa-f]{6})"', open(_fp, encoding='utf-8').read())]
    if len(set(_r)) != len(_r): x(_f + ': kalkulyator belgilarida rang takrorlangan: ' + ', '.join(sorted({c for c in _r if _r.count(c) > 1})))
# Kabinet belgilari (2026-12-23): belgi örnida emoji yoki tasodifiy belgi (▦ ✈ 💳 …) bölmasin — faqat bir uslubdagi SVG
for _js in _g.glob(os.path.join(ild, 'kabinet*.js')):
    _t = open(_js, encoding='utf-8').read()
    for _m in re.finditer(r"(?:holKarta\(|el\('span', '[\w -]*?(?:-i|hsa-i)[\w -]*', )'([^'\x00-\x7f\u0400-\u04ff]{1,2})'", _t):
        x(os.path.basename(_js) + f': belgi örnida «{_m.group(1)}» — rangli SVG belgi işlatilsin (HK_IK)')
    for _m in re.finditer(r"'([\U0001F300-\U0001FAFF\u2600-\u2712\u2714-\u2716\u2718-\u27BF])\ufe0f? [A-ZА-ЯЎҚҒҲÖĞŞÇa-zа-я]", _t):
        x(os.path.basename(_js) + f': matn boşida emoji «{_m.group(1)}» — CSS/SVG belgi işlatilsin')
# Ma'lumotnoma röyxatlari böş qolmasin (2026-12-23: «Jamoat taşkilotlari» sahifasida röyxat örnida faqat telefonlar çiqib qolgan edi —
# yasa2.py da özgaruvçi nomi takrorlangan). Bosh sahifadagi har bir yönaliş sonini öşa sahifadagi haqiqiy yozuvlar soni bilan solişitiradi.
_SAN = {'malumotnoma-idoralar.html': 'class="mn-k', 'malumotnoma-elektron.html': 'class="mn-k', 'malumotnoma-tashkilotlar.html': 'class="mn-k', 'malumotnoma-moliya.html': 'class="mn-k', 'soliq-kodeksi.html': 'class="sk-m"', 'mehnat-kodeksi.html': 'class="sk-m"', 'fuqarolik-kodeksi.html': 'class="sk-m"', 'mamuriy-jarimalar.html': 'class="sk-m"', 'qonunchilik.html': 'class="mn-k qn-k"',
        'malumotnoma-ehf.html': 'class="mn-opn"', 'malumotnoma-banklar.html': 'class="mn-wm mn-wk"', 'malumotnoma-raqamlar.html': 'class="mn-tqn"'}
for _p in ['', 'oz/', 'ru/', 'en/']:
    _hp = os.path.join(ild, _p + 'malumotnoma.html')
    if not os.path.exists(_hp): continue
    _ht = open(_hp, encoding='utf-8').read()
    for _href, _n in re.findall(r'<a class="mn-hk" href="([^"]+)"[^>]*>.*?<span class="mn-hn">(\d+)</span>', _ht, re.S):
        _fp = os.path.join(ild, _p + _href)
        if _href not in _SAN or not os.path.exists(_fp): continue
        _bor = open(_fp, encoding='utf-8').read().count(_SAN[_href])
        if _bor == 0: x(f'{_p}{_href}: röyxat böş — sahifada birorta ham yozuv yöq')
        elif _bor != int(_n): x(f'{_p}{_href}: bosh sahifada {_n} ta deyilgan, sahifada {_bor} ta yozuv bor')
# Kirill imlosi (2026-12-23: «Ассотсиациялар» xatosi): ruschadan özlaşgan sözlarda «ц» örniga «тс» bölmasin (ассоциация, рецепт, Швейцария, федерация)
_TSX = re.compile(r'[А-Яа-яЁёЎўҚқҒғҲҳ]*[а-яўқғҳ]тс(?:ия|ион|иа|епт|ар|ент)[А-Яа-яЁёЎўҚқҒғҲҳ]*')
_tsb = {}
for fp in sorted(_g.glob(os.path.join(ild, 'oz', '*.html'))):
    for _w in _TSX.findall(re.sub(r'<[^>]+>', ' ', open(fp, encoding='utf-8').read())): _tsb.setdefault(_w, os.path.relpath(fp, ild))
for _w, _f in sorted(_tsb.items()): x(f'{_f}: kirill imlosi xato — «{_w}» («тс» örniga «ц» bölishi kerak; kirill.py LUG ga qöşing)')
# Barça sahifalarda ichki havola va yönaltiriş manzili mavjud faylga olib borişi şart (2026-12-24: lotin/_sinov_rang.html yöq sahifaga yönaltirar edi)
_bor = set(os.path.relpath(f, ild).replace(os.sep, '/') for f in _g.glob(os.path.join(ild, '**', '*'), recursive=True))
_sinq = {}
for fp in _g.glob(os.path.join(ild, '**', '*.html'), recursive=True):
    _r = os.path.relpath(fp, ild).replace(os.sep, '/')
    if _r.startswith(('nazorat/', 'yordamchi/', 'thijara/')) or '/node_modules/' in _r: continue
    _d = os.path.dirname(_r); _t = open(fp, encoding='utf-8', errors='ignore').read()
    for _h in re.findall(r'(?:href|src)="([^"#?:]+)(?:[?#][^"]*)?"', _t) + re.findall(r'http-equiv="refresh" content="0; url=([^"#?:]+)"', _t):
        if _h.startswith('//') or _h in ('.', './'): continue
        _q = _h.lstrip('/') if _h.startswith('/') else os.path.normpath(os.path.join(_d, _h)).replace(os.sep, '/')
        if _q in ('', '.') or _q.endswith('/'): _q = (_q.rstrip('/') + '/index.html').lstrip('./') if _q not in ('', '.') else 'index.html'
        # qonun-<kalit>.html sahifalarini qonun roboti omborning o'zida yig'adi; robot hali ishlamagan nusxada (holat.json yo'q) ular bo'lmaydi
        if re.fullmatch(r'(?:(?:oz|ru|en)/)?qonun-[a-z0-9-]+\.html', _q) and not os.path.exists(os.path.join(ild, 'nazorat', 'qonun', 'holat.json')): continue
        if _q not in _bor and _q + '/index.html' not in _bor: _sinq.setdefault(_h, _r)
for _h, _r in sorted(_sinq.items()): x(f'{_r}: havola yöq faylga olib boradi — {_h}')
# Inglizça sahifalarda tarjimasiz ruscha matn qolmasin (2026-12-24: THTax narxi va «12 образцов» tarjimasiz edi).
# Istisno: til tugmasidagi tillar nomi va manzillardagi harf (15/АБВ).
_TILN = {'Русский', 'Ўзбекча', 'Кирилл', 'Ўзбек', 'Кириллча'}
_enq = {}
for fp in _g.glob(os.path.join(ild, 'en', '*.html')):
    _t = open(fp, encoding='utf-8').read()
    if 'http-equiv="refresh"' in _t: continue
    _t = html.unescape(re.sub(r'<[^>]+>', '\n', re.sub(r'<(script|style)\b[^>]*>.*?</\1>', '', _t, flags=re.S)))
    for _l in _t.split('\n'):
        _l = _l.strip()
        if _l and _l not in _TILN and re.search(r'[А-Яа-яЁё][а-яё]{2,}', _l): _enq.setdefault(_l[:80], os.path.relpath(fp, ild))
for _l, _f in sorted(_enq.items()): x(f'{_f}: inglizça sahifada tarjimasiz matn — «{_l}» (til/en.json ga qöşing)')
# Butun sayt qidiruvi (2026-12-24): har tilda izla.json bor, bo'sh emas, har yozuvi mavjud sahifaga olib boradi; har sahifada lupa tugmasi bor
for _px in ('', 'oz/', 'ru/', 'en/'):
    _if = os.path.join(ild, _px + 'izla.json')
    if not os.path.exists(_if): x(f'{_px}izla.json yöq — sayt qidiruvi işlamaydi'); continue
    _il = json.load(open(_if, encoding='utf-8'))
    if len(_il) < 150: x(f'{_px}izla.json juda qisqa ({len(_il)} ta sahifa)')
    for _r in _il:
        if _r.get('n') and re.fullmatch(r'qonun-[a-z0-9-]+\.html', _r['s']) and not os.path.exists(os.path.join(ild, 'nazorat', 'qonun', 'holat.json')): continue   # robot sahifasi: yig'ish joyida hali yo'q, saytda robot yaratadi
        if not _r.get('n') or not os.path.exists(os.path.join(ild, _px + (_r['s'].split('#')[0] or 'index.html'))): x(f'{_px}izla.json: yöq sahifa yoki böş nom — {_r.get("s")}'); break
    if _px == 'en/' and any(re.search(r'[А-Яа-яЁё][а-яё]{2,}', _r['n'] + ' ' + _r.get('d', '')) for _r in _il): x('en/izla.json: tarjimasiz ruscha matn bor')
_sm = o('sitemap.xml')
for _r in json.load(open(os.path.join(ild, 'izla.json'), encoding='utf-8')):
    if '#' in _r['s']: continue
    if re.fullmatch(r'qonun-[a-z0-9-]+\.html', _r['s']): continue   # qonun roboti sahifalari o'z xaritasida: sitemap-qonun.xml
    if _r['s'] not in ('kabinet.html', 'boshqaruv.html', 'operator.html', 'thchat.html') and f'<loc>https://thehisobchi.uz/{_r["s"]}</loc>' not in _sm: x(f'sitemap.xml da yöq: {_r["s"]} (sitemap_yasa.py ni işga tuşiring)')
if 'class="tema izla-b"' not in open(os.path.join(ild, 'index.html'), encoding='utf-8').read(): x('bosh sahifada qidiruv tugmasi (lupa) yöq')
# Sayt skriptlari ishga tushadimi (2026-12-24: sayt.js da ICHKI tushib qolib, til almashtirish va boshqa skriptlar bir kun ishlamagan — hech bir qoida ushlamagan edi)
import subprocess as _sp, shutil as _sh
if _sh.which('node'):
    _js = sorted(f for f in _g.glob(os.path.join(ild, '*.js')) if os.path.basename(f) not in ('sw.js', 'operator-sw.js', 'thchat-sw.js'))
    _r = _sp.run(['node', os.path.join(ild, 'nazorat', 'js_sinov.js')] + _js, capture_output=True, text=True, timeout=120)
    for _l in _r.stdout.splitlines():
        if _l.startswith('XATO'): x('skript işlamaydi — ' + _l[5:])
    if _r.returncode and 'XATO' not in _r.stdout: x('js_sinov.js işlamadi: ' + (_r.stderr or '')[:200])
else: OGOH.append('node topilmadi — skriptlar sinovi ötkazilmadi')
# Kirill o'girgichi hamma joyda bitta (2026-12-25, THIjara'da «Гоогле Диск», «ТҲЕ ҲИСОБЧИ», «6.жсон» xatosidan keyin):
# 1) dasturlardagi nusxa sayt.js dagi blok bilan aynan bir xil bo'lsin (himoya_sinx.py ko'chiradi); 2) hech bir dasturda eski, alohida o'girgich qolmasin;
# 3) brend, xorijiy nom va fayl nomlari kirillda asl yozuvida qolsin — kirill.py ning o'zida ham sinaladi.
try:
    _sj2 = open(os.path.join(ild, 'sayt.js'), encoding='utf-8').read()
    _bl = re.search(r'^  var HIMOYA = .*?^  function thKir\(s\) \{.*?$', _sj2, re.S | re.M).group(0)
    for _f in ('thijara/tarjima.js', 'thoffice/til.js'):
        _t = open(os.path.join(ild, _f), encoding='utf-8').read()
        if _bl not in _t: x(_f + ': kirill o\'girgichi sayt.js dagidan farq qiladi — himoya_sinx.py ni ishga tushiring')
        if 'kirSoz' in _t or 'ISTISNO' in _t: x(_f + ': eski, alohida kirill o\'girgichi qolgan')
    for _f in _g.glob(os.path.join(ild, '**', '*.js'), recursive=True):
        if os.path.getsize(_f) < 400000 and 'function kirSoz' in open(_f, encoding='utf-8', errors='ignore').read(): x(os.path.relpath(_f, ild) + ': alohida kirill o\'girgichi — umumiy thKirUmumiy ishlatilsin')
    _SIN = [("THE HISOBCHI Ijara, Tax va kabinet, THE HISOBCHI AI javobi", "THE HISOBCHI Ijara, Tax ва кабинет, THE HISOBCHI AI жавоби"), ("THE HISOBCHI Office’da oçing", "THE HISOBCHI Office’да очинг"), ("«Да» (Yes) ni bosing", "«Да» (Yes) ни босинг"),
            ("viloyatlar — @svg-maps (CC BY 4.0); © OpenStreetMap hissadorlari (ODbL); geoBoundaries, OCHA (CC BY 3.0 IGO)", "вилоятлар — @svg-maps (CC BY 4.0); © OpenStreetMap ҳиссадорлари (ODbL); geoBoundaries, OCHA (CC BY 3.0 IGO)"), ("Google Diskka saqlaş", "Google Disk’ка сақлаш"), ("Google Diskdan tiklaş", "Google Disk’дан тиклаш"), ("THE HISOBCHI hisobingizda saqlanadi", "THE HISOBCHI ҳисобингизда сақланади"),
            ("THIjara, THTax, kabinetda", "THIjara, THTax, кабинетда"), ("«THIjara zaxira 6.json» faylini köradi", "«THIjara zaxira 6.json» файлини кўради"),
            ("Chrome brauzerida oçing", "Chrome браузерида очинг"), ("Telegram'ingizga yuborildi", "Telegram’ингизга юборилди"), ("hisobot.xlsx fayli", "hisobot.xlsx файли"),
            ("IMEI va VIN raqami", "IMEI ва VIN рақами"), ("Word, Excel va PDF fayllar", "Word, Excel ва PDF файллар"), ("OneID orqali kiring", "OneID орқали киринг")]
    for _a, _b in _SIN:
        if _kr.KIR(_a) != _b: x(f'kirill o\'girgichi: «{_a}» → «{_kr.KIR(_a)}» (kutilgan: «{_b}»)')
    import subprocess as _sp2, tempfile as _tf2
    _js = "const fs=require('fs');const s=fs.readFileSync(process.argv[1],'utf8');const b=s.slice(s.indexOf('/*TH-YOZUV-BOSHI'),s.indexOf('/*TH-YOZUV-OXIRI*/'));const k=new Function(b+';return thKirUmumiy;')();const S=JSON.parse(process.argv[2]);const x=S.filter(([a,q])=>k(a)!==q).map(([a,q])=>a+' → '+k(a));if(x.length){console.log(x.join(' | '));process.exit(1)}"
    for _f in ('thijara/tarjima.js', 'thoffice/til.js'):
        _r = _sp2.run(['node', '-e', _js, os.path.join(ild, _f), json.dumps(_SIN, ensure_ascii=False)], capture_output=True, text=True, timeout=60)
        if _r.returncode: x(_f + ': kirillda brend nomi buzilyapti: ' + (_r.stdout or _r.stderr)[:200])
except Exception as _e: OGOH.append('kirill o\'girgichi nazorati ishlamadi: %s' % str(_e)[:80])

# Matn joylashuvi qoidasi (2026-12-25): hujjat sahifalarida (oferta, maxfiylik; qonun matni) sarlavhalar markazda, matn xatboshi bilan — qoida CSS da turibdimi.
try:
    _cj = open(os.path.join(ild, 'sayt.css'), encoding='utf-8').read()
    for _q, _n in (('.kb.matn > h1, .kb.matn > .izoh, .kb.matn > h2 { text-align: center', 'oferta va siyosat sarlavhalari markazda emas'), ('.qn-matn .qn-s { text-align: center', 'qonun matnida bo\'lim/bob sarlavhalari markazda emas'),
                   ('.qn-matn > p, .qm > p { text-indent:', 'qonun matnida xatboshi (birinchi qator ichkariga) yo\'q'), ('main:has(.qn-matn) h1', 'hujjat nomi markazda emas')):
        if _q not in _cj: x('sayt.css: matn joylashuvi qoidasi buzilgan — ' + _n)
    # 2026-12-26 (Bratan): hujjat matni IKKI CHETGA tekislanadi (25.12 dagi «chapdan» qoidasi bekor qilindi)
    if not re.search(r'\.qn-matn > p, \.qm > p \{[^}]*text-align:\s*justify', _cj): x('sayt.css: qonun matni ikki chetga tekislanmagan (justify yo\'q)')
    if not re.search(r'\.kb\.matn > p:not\(\.izoh\) \{[^}]*text-align:\s*justify', _cj): x('sayt.css: oferta va siyosat matni ikki chetga tekislanmagan (justify yo\'q)')
    # 2026-12-27 (Bratan): boshqa sahifalardagi uzun matn ham ikki chetga, «Biz haqimizda» sarlavhasi markazda
    if not re.search(r'\.bs-biz > p, \.mn-manba[^{]*\{[^}]*text-align:\s*justify', _cj): x('sayt.css: sahifalardagi uzun matn (Biz haqimizda, izohlar, savol-javob, jarimalar, bank haqida) ikki chetga tekislanmagan')
    # 2026-12-27 (Bratan): telefonda ham ikki chetga, so'zlar bo'g'in bo'yicha bo'linsin
    if re.search(r'@media \(min-width: 600px\) \{ \.bs-biz > p', _cj): x('sayt.css: uzun matn telefonda yana chapdan — ikki chetga tekislash barcha ekranlarda bo\'lishi kerak')
    if 'window.thBogin' not in open(os.path.join(ild, 'sayt.js'), encoding='utf-8').read(): x('sayt.js: o\'zbekcha bo\'g\'in ko\'chirish (thBogin) yo\'q — telefonda matnda katta bo\'shliqlar chiqadi')
    if not re.search(r'\.bs-biz > h1 \{[^}]*text-align:\s*center', _cj): x('sayt.css: «Biz haqimizda» sarlavhasi markazda emas')
    if not re.search(r'\.bs-biz > p(?::not\(\.kl-izoh\))? \{[^}]*text-indent', _cj): x('sayt.css: «Biz haqimizda» abzatslari xat boshisiz (text-indent yo\'q)')
    for _f in ('oferta.html', 'hamkor-oferta.html', 'maxfiylik.html'):
        if 'class="ich kb matn"' not in open(os.path.join(ild, _f), encoding='utf-8').read(): x(_f + ': hujjat sahifasi «matn» qolipida emas — sarlavhalari markazga tushmaydi')
except Exception as _e: OGOH.append('matn joylashuvi nazorati ishlamadi: %s' % str(_e)[:80])
# Hududlar (2026-12-25): ro'yxat to'liq (14 hudud, 190+ shahar va tuman), har birida nom uch tilda; sahifa va skript joyida.
try:
    _hd = json.load(open(os.path.join(ild, 'hududlar.json'), encoding='utf-8')); _hb = [b for v in _hd['viloyatlar'] for b in v['birliklar']]
    if len(_hd['viloyatlar']) != 14 or len(_hb) < 190: x('hududlar.json: ro\'yxat to\'liq emas (%d hudud, %d birlik)' % (len(_hd['viloyatlar']), len(_hb)))
    for _b in _hb:
        if not (_b.get('uz') and _b.get('ru') and _b.get('en')): x('hududlar.json: nomi to\'liq emas — ' + str(_b.get('kod') or _b.get('uz')))
        if _b.get('sayt') and not re.match(r'^https://[a-z0-9.-]+\.uz(/[\w./-]*)?$', _b['sayt']): x('hududlar.json: shubhali sayt manzili — ' + _b['sayt'][:60])
    for _v in _hd['viloyatlar']:
        if not os.path.exists(os.path.join(ild, 'idora-' + _v['idora'] + '.html')): x('hududlar.json: hokimlik sahifasi yo\'q — ' + _v['idora'])
    for _p in ('', 'oz/', 'ru/', 'en/'):
        _hs = open(os.path.join(ild, _p + 'malumotnoma-hududlar.html'), encoding='utf-8').read()
        if 'id="hd"' not in _hs or 'hududlar.js' not in _hs: x(_p + 'malumotnoma-hududlar.html: sxema joyi yoki skripti yo\'q')
        if 'hudud-xarita.js' not in _hs: x(_p + 'malumotnoma-hududlar.html: xarita skripti ulanmagan')
    # xarita (2026-12-25, Bratan: «xarita ko'rinishida bo'lsin»): 14 hududning hammasi xaritada bor, har biri bosiladigan shakl
    _xr = open(os.path.join(ild, 'hudud-xarita.js'), encoding='utf-8').read(); _xj = json.loads(_xr[_xr.index('window.TH_XARITA=') + 17:_xr.rindex(';')])
    for _v in _hd['viloyatlar']:
        if _v['kod'] not in _xj['h'] or len(_xj['h'][_v['kod']]['d']) < 50: x('hudud-xarita.js: xaritada hudud yo\'q — ' + _v['uz'])
    # tumanlar xaritasi (2026-12-25, Bratan: «viloyat ichi ham xaritadek bo'lsin»): 14 hududning hammasida shakllar bor, har shakl ro'yxatdagi birlikka bog'langan
    _tx = json.load(open(os.path.join(ild, 'hudud-tuman.json'), encoding='utf-8')); _kodlar = {b.get('kod') or '~' + b['uz'] for b in _hb}
    for _v in _hd['viloyatlar']:
        _s = (_tx['v'].get(_v['kod']) or {}).get('b') or []
        if len(_s) < len(_v['birliklar']) * 0.9: x('hudud-tuman.json: %s — shakllar kam (%d ta)' % (_v['uz'], len(_s)))
        for _q in _s:
            if _q['k'] not in _kodlar: x('hudud-tuman.json: ro\'yxatda yo\'q birlikka bog\'langan shakl — ' + str(_q['k']))
            if len(_q['d']) < 20: x('hudud-tuman.json: buzuq shakl — ' + str(_q['k']))
    # bo'sh qiymat yozuvga aylantirilganda «undefined/ундефинед» chiqmasin (2026-12-25, Rishton kartasida «Қабул куни: ундефинед» ko'rindi)
    if "if (s == null) return ''" not in open(os.path.join(ild, 'sayt.js'), encoding='utf-8').read().split('function thKir(s)')[1][:60]: x("sayt.js: thKir bo'sh qiymatni himoyalamaydi («ундефинед» chiqadi)")
    for _f in sorted(os.listdir(ild)):
        if _f.endswith('.js') and 'ундефинед' in open(os.path.join(ild, _f), encoding='utf-8', errors='ignore').read(): x(_f + ': «ундефинед» yozuvi bor')
    if 'nazorat/hudud_chegara.py' not in open(os.path.join(ild, '.github', 'workflows', 'hudud.yml'), encoding='utf-8').read(): x('hudud.yml: robot tumanlar xaritasini qayta bog\'lamayapti (hudud_chegara.py chaqirilmagan)')
    # rejadagi birlik (2026-12-25): rasmiy kodi bo'lmaydi va sahifada «rejalashtirilmoqda» belgisi bilan chiqadi
    for _b in _hb:
        if _b.get('reja') and _b.get('kod'): x('hududlar.json: rejadagi birlikda rasmiy kod bor — ' + _b['uz'])
    # sahifa supurgichi (2026-12-26): hamma sahifani brauzerda ochib, ekranga chiqqan «undefined/NaN/null» va skript xatolarini qidiradi
    _sy = os.path.join(ild, '.github', 'workflows', 'supurgi.yml')
    if not os.path.exists(_sy) or 'nazorat/supurgi.py' not in open(_sy, encoding='utf-8').read() or not os.path.exists(os.path.join(ild, 'nazorat', 'supurgi.py')): x('Sahifa supurgichi o\'chirilgan (supurgi.yml yoki nazorat/supurgi.py yo\'q)')
    _hjs = open(os.path.join(ild, 'hududlar.js'), encoding='utf-8').read()
    if 'hd-yoq' not in _hjs or 'xUrin' not in _hjs: x('hududlar.js: xarita fayli yuklanmasa bo\'sh quti qoladi (qayta urinish va yashirish yo\'q)')
    if 'b.reja' not in _hjs or 'hd-rj' not in _hjs: x('hududlar.js: rejadagi birliklar belgisi yo\'q')
    for _q, _n in (("sv('path', { d: h.d })", 'hududlar xaritada shakl bilan chizilmayapti'), ('function tumanXarita', 'viloyat ichidagi tumanlar xaritasi yo\'q'), ("p.addEventListener('keydown'", 'xaritadagi hududni klaviatura bilan tanlab bo\'lmaydi'), ('innerHTML', None)):
        if _n is None:
            if _q in _hjs: x('hududlar.js: innerHTML ishlatilgan — tashqi manbadan kelgan matn faqat textContent bilan qo\'yiladi')
        elif _q not in _hjs: x('hududlar.js: ' + _n)
    # hokimlik ma'lumotlari: telefon va sayt shakli to'g'ri, kamida yarmi to'ldirilgan (robot nusxani yo'qotib qo'ymasin)
    if sum(1 for _b in _hb if _b.get('tel') or _b.get('sayt')) and sum(1 for _b in _hb if _b.get('tel') or _b.get('sayt')) < len(_hb) * 0.5: x('hududlar.json: hokimlik ma\'lumotlari keskin kamaygan')
except Exception as _e: x('hududlar nazorati: %s' % str(_e)[:100])
# hisob asosiy sayt va qonun bölimida bitta (Bratan, 01.01.2027); köprik kiriş kalitini (thKab) taşqariga bermasin
_k = open(os.path.join(ild, 'hisob-kopruk.js'), encoding='utf-8').read() if os.path.exists(os.path.join(ild, 'hisob-kopruk.js')) else ''
if "var KIM = 'https://qonun.thehisobchi.uz'" not in _k or 'e.origin !== KIM' not in _k or "postMessage({ th: 'hisob', kirgan: b, p: p }, KIM)" not in _k or _k.count('postMessage(') != 1: x('hisob-kopruk.js yöq yoki himoyasi özgargan: faqat qonun.thehisobchi.uz ga, kalitsiz javob berişi şart')
for _d in ('', 'oz', 'ru', 'en'):
    if 'gsi/ https://thehisobchi.uz; worker-src' not in open(os.path.join(ild, _d, 'qonun-qolip.html'), encoding='utf-8').read(): x(_d + '/qonun-qolip.html: CSP frame-src da asosiy sayt yöq — hisob qonun bölimiga ötmaydi')
# til va kun/tun rejimi qonun bölimi bilan umumiy cookie'da (Bratan, 01.01.2027)
if 'window.thTanlov' not in open(os.path.join(ild, 'sayt.js'), encoding='utf-8').read() or 'th-tema=(kun|tun)' not in h: x('til yoki kun/tun rejimi qonun bölimiga ötmaydi (thTanlov / th-tema cookie)')
# şapka va bölimlar qatori doim tepada turadi (Bratan, 01.01.2027)
if 'header.bosh.kichik { position: sticky; top: 0;' not in _css or 'nav.yol { position: sticky; top: var(--sq);' not in _css: x('sayt.css: şapka yoki bölimlar qatori tepada turmayapti (position: sticky)')
# til almaştirilganda odam turgan sahifasida qoladi (Bratan, 01.01.2027): sörov va langar til havolasiga ötişi şart
if "+ location.search + location.hash); }" not in open(os.path.join(ild, 'sayt.js'), encoding='utf-8').read(): x('sayt.js: til almaştirilganda manzildagi sörov (?y=…) saqlanmayapti')
# WEFB logotipi (Bratan, 01.01.2027): pastki qismda va «Biz haqimizda»da wefb.uz ga, sahifa tilida, yangi oynada olib boradi
for _d, _m in (('', ''), ('oz', ''), ('ru', 'ru/'), ('en', 'en/')):
    for _f in _g.glob(os.path.join(ild, _d, '*.html')):
        for _a in re.findall(r'<a class="(?:fk3-w|bs-wl)"[^>]*>', open(_f, encoding='utf-8').read()):
            if f'href="https://wefb.uz/{_m}" target="_blank" rel="noopener"' not in _a: x(os.path.relpath(_f, ild) + ': WEFB logotipi havolasi notoğri — ' + _a)
# yordamçi nomi (Bratan, 31.12.2026): «THE HISOBCHI AI»; eski «THAI» nomi odamlar köradigan joyga qaytmasin
for _f in glob.glob(os.path.join(ild, '*.html')) + glob.glob(os.path.join(ild, '??', '*.html')) + [os.path.join(ild, _n) for _n in ('sayt.js', 'en.js', 'boshqaruv-thai.js')]:
    if re.search(r'(?<![A-Za-z_])THAI(?![A-Za-z_])', open(_f, encoding='utf-8').read()): x(os.path.relpath(_f, ild) + ': eski «THAI» nomi bor — «THE HISOBCHI AI» deb yozilsin')
# dasturlarning rasmiy nomi (Bratan, 31.12.2026): saytda «THE HISOBCHI Tax / Ijara / Office»; qisqa nom faqat belgi ostida, qavsda va örnatiş izohida
for _f in glob.glob(os.path.join(ild, '*.html')) + glob.glob(os.path.join(ild, '??', '*.html')):
    _t = open(_f, encoding='utf-8').read(); _t = re.sub(r'\(TH(?:Tax|Office|Ijara)\)|/TH(?:Tax|Office|Ijara)|THOffice, THIjara (?:yoki|ёки|или|or) THTax', '', _t)
    if re.search(r'\bTH(?:Tax|Office|Ijara)\b', _t): x(os.path.relpath(_f, ild) + ': dastur qisqa nomda yozilgan — «THE HISOBCHI Tax/Ijara/Office» deb yozilsin')
for s in OGOH: print('OGOHLANTIRISH:', s)
# Qidiruv maydoni bor sahifada qidiruv skripti taniydigan kamida bitta ro'yxat elementi bo'lishi shart
# (2026-12-24: «Soliq kodeksi» sahifasida maydon bor edi, ammo skript moddalarni ko'rmagani uchun hech narsa topmasdi)
try:
    _mj = open(os.path.join(ild, 'malumotnoma.js'), encoding='utf-8').read()
    _qs = set(re.findall(r"querySelectorAll\('([^']+)'\)", _mj))
    _qc = set(c for q_ in _qs for c in re.findall(r'\.((?:mn|sk)-[a-z0-9]+)', q_)) - {'mn-chip', 'mn-vc', 'mn-g', 'mn-hub', 'mn-idl', 'mn-fl2'}
    for _d in ('', 'oz', 'ru', 'en'):
        for _f in _g.glob(os.path.join(ild, _d, '*.html')):
            _t = open(_f, encoding='utf-8').read()
            if 'id="mn-q"' not in _t: continue
            _bor = set(re.findall(r'class="([^"]+)"', _t)); _bor = set(c for b_ in _bor for c in b_.split())
            if not (_bor & _qc): x((_d + '/' if _d else '') + os.path.basename(_f) + ": qidiruv maydoni bor, ammo qidiruv skripti taniydigan ro'yxat yo'q")
except Exception as _e: x('qidiruv tekshiruvi işlamadi: ' + str(_e)[:120])
# Qonun hujjatlarining inglizcha tarjimasi (hujjat roboti, 2026-12-28): tarjima tekshiruvining o'zi to'g'ri ishlashi shart —
# u buzilsa robot noto'g'ri tarjimani o'tkazib yuborishi yoki to'g'risini rad etishi mumkin.
try:
    import importlib.util as _iu
    _hr = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hujjat_robot.py')
    if os.path.exists(_hr):
        _sp = _iu.spec_from_file_location('hujjat_robot_tek', _hr); _rm = _iu.module_from_spec(_sp); _sp.loader.exec_module(_rm)
        for _e in _rm.tarjima_ozsinov(): x('hujjat roboti, tarjima tekshiruvi: ' + _e)
        if 'en' not in _rm.TILLAR: x("hujjat roboti: inglizcha matn (en) tillar ro'yxatidan tushib qolgan")
except Exception as _e: x('hujjat roboti tarjima nazorati ishlamadi: ' + str(_e)[:120])
# Saytda parol yo'q — «password» turidagi maydon bo'lmasin (30.12.2026): brauzer unga shu kompyuterda saqlangan qiymatni o'zi qo'yadi
# (pasport maydonida boshqa odamning seriyasi chiqib qolgan edi). Yashirish kerak bo'lsa — text maydon va .hs-sir sinfi.
for _f in _g.glob(os.path.join(ild, '*.js')) + _g.glob(os.path.join(ild, '*.html')):
    if re.search(r'''type=["']password|\.type\s*=[^;\n]{0,60}['"]password['"]''', open(_f, encoding='utf-8').read()): x(os.path.basename(_f) + ': «password» turidagi maydon — brauzer boshqa odamning ma\'lumotini o\'zi to\'ldirib yuboradi')
_kh = open(os.path.join(ild, 'kabinet-hisob.js'), encoding='utf-8').read()
if 'function tozala()' not in _kh or 'prof.id !== men.id)) tozala()' not in _kh: x('kabinet: hisob almashganda oldingi odamning ma\'lumoti tozalanmayapti')
# Pullik xizmat narxi hamma joyda bir xil bo'lsin (30.12.2026): oferta, THTax sahifasi va THE HISOBCHI AI bazasi
try:
    _of = open(os.path.join(ild, 'hamkor-oferta.html'), encoding='utf-8').read(); _tx = open(os.path.join(ild, 'thtax.html'), encoding='utf-8').read(); _bl = open(os.path.join(ild, 'ai', 'bilim-yn.json'), encoding='utf-8').read()
    _a = re.search(r'THE HISOBCHI Tax korxonasi uçun (\d+) foizi', _of).group(1); _b = re.search(r'BHMning (\d+) foizi', _tx).group(1); _c = set(re.findall(r'THE HISOBCHI Tax korxonasi uçun (\d+) foizi', _bl))
    if _a != _b or _c != {_a}: x('THTax narxi har xil: oferta %s%%, sahifa %s%%, THE HISOBCHI AI %s' % (_a, _b, sorted(_c)))
    _y = re.search(r'5, 10 va (\d+) foiz', _of).group(1)
    if _y != re.search(r'5, 10 va (\d+) foiz', _tx).group(1): x('yillik chegirma ofertada va THTax sahifasida har xil')
except Exception as _e: x('narxlar nazorati ishlamadi: ' + str(_e)[:120])
# Footerda bo'limlar ro'yxati ham, «Barça bölimlar» tugmasi ham yo'q (31.12.2026): logotip yonida ijtimoiy tarmoqlar turadi
for _f in _g.glob(os.path.join(ild, '*.html')) + [os.path.join(ild, _t, 'index.html') for _t in ('oz', 'ru', 'en')]:
    _s = open(_f, encoding='utf-8').read()
    if 'class="fk3-g"' in _s and ('class="fk3-bt"' in _s or not re.search(r'class="fk3-logo".*?</a>\s*<div class="ftar">', _s, re.S) or re.search(r'<nav class="fk3-u"[^>]*><h2[^>]*data-ru="Разделы"', _s)): x(os.path.relpath(_f, ild) + ': footerda bo\'limlar ro\'yxati takror, «Barça bölimlar» tugmasi qaytgan yoki tarmoqlar logotip yonida emas')
# Tor telefon ekranida sahifa yonga siljimasin (29.12.2026): haqiqiy brauzerda 320, 360, 375 px
import importlib.util as _iu
# Til tengligi (30.12.2026): til almashganda kartochka bo'yi va sahifa tuzilishi o'zgarmasin
_tt = _iu.spec_from_file_location('til_teng', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'til_teng.py')); _tm = _iu.module_from_spec(_tt); _tt.loader.exec_module(_tm)
for _l in _tm.tekshir(ild)[0]: x(_l)
_ts = _iu.spec_from_file_location('tor_ekran', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tor_ekran.py')); _te = _iu.module_from_spec(_ts); _ts.loader.exec_module(_te)
_tr, _tn = _te.tekshir()
if _tr is None: OGOH.append('tor ekran nazorati: brauzer topilmadi yoki javob bermadi, tekshirilmadi')
for _u, _w, _s in (_tr or [])[:20]: x('%s: %s px li telefonda sahifa yonga siljiydi (eni %s px)' % (_u, _w, _s))
# WEFB ID (02.01.2027, Bratan): kirgan odam hamma joyda dumaloq avatarni köradi, sichqonça olib borilsa — qisqa yozuv (WEFB ID, ism, poçta);
# kabinet sarlavhasida WEFB logosi; «wefb.uz ga qaytiş» kirgan odamni wefb.uz ga ham tanitadi. Bittasi tuşib qolsa — yangilaniş töxtaydi.
try:
    _sj = o('sayt.js'); _kj = o('kabinet.js'); _kh = o('kabinet.html')
    if 'B.title = ' not in _sj or "'WEFB ID'" not in _sj: x('sayt.js: avatar ustida sichqonça yozuvi (WEFB ID, ism, poçta) yöq')
    if '/hisob/sayt/kod' not in _kj: x('kabinet.js: «wefb.uz ga qaytiş» kirgan odamni wefb.uz ga tanitmaydi')
    if '<s role="img" aria-label="WEFB"></s>ID' not in _kh: x('kabinet.html: sarlavhada WEFB logosi yöq')
except Exception as _e: x('WEFB ID nazorati işlamadi: ' + str(_e))
for s in XATO: print('XATO:', s)
print('Kartalar: %d, ochiq: %d, tarjima juftlari: %d' % (len(nom), len(hol), len(uz)))
sys.exit(1 if XATO else 0)

# lex.uz hujjat sahifasini tuzilishga ajratadi (faqat standart kutubxona). Qonun matni O'ZGARTIRILMAYDI: faqat lex.uz interfeys qismlari
# (taklif/audio tugmalari, tahrir izohlari, ichki havolalar) olib tashlanadi. Manba: Qonunchilik ma'lumotlari milliy bazasi (lex.uz).
import re, html

EL = re.compile(r'<div class="([A-Z][A-Z_]+)(?: [a-z_0-9 ]+)?"[^>]*>')
MATNLI = {'ACT_TEXT', 'BY_DEFAULT', 'FOOTNOTE', 'TABLE_STD', 'ACT_FORM', 'ACT_ESSENTIAL_ELEMENTS', 'ACT_NECESSARY_ELEMENT', 'SIGNATURE'}
SARLAVHA = {'TEXT_HEADER_DEFAULT', 'ACT_TITLE', 'ACT_TITLE_APPL', 'APPL_BANNER_TITLE', 'TEXT_CENTER_DEFAULT'}
ICHKI = re.compile(r'<div name="(-?\d+)" id="-?\d+"[^>]*>')
MODDA = re.compile(r'^\s*(?:(\d+)\s*(?:\^\s*(\d+))?\s*-\s*(?:modda|модда)|(?:Статья|Article)\s+(\d+)\s*(?:\^\s*(\d+))?)\s*\.?\s*(.*)$', re.S | re.I)
DARAJA = [(1, re.compile(r'(QISM|ҚИСМ|ЧАСТЬ|PART)\b', re.I)), (2, re.compile(r'(BO.LIM|БЎЛИМ|РАЗДЕЛ|SECTION)\b', re.I)), (3, re.compile(r'(\bbob\b|боб\b|Глава|Chapter)', re.I)), (4, re.compile(r'§|paragraf|параграф', re.I))]
RUXSAT = {'sup', 'sub', 'table', 'tr', 'td', 'th', 'tbody', 'thead', 'b', 'i', 'br', 'p'}


def toza(x):
    """Ichki HTML: faqat xavfsiz teglar (atributsiz), qolgani matn. Skript va begona atributlar o'tmaydi."""
    x = re.sub(r'<(script|style)\b.*?</\1>', '', x, flags=re.S | re.I)
    x = re.sub(r'<!--.*?-->', '', x, flags=re.S)
    def teg(m):
        yop, nom = m.group(1), m.group(2).lower()
        if nom not in RUXSAT: return ''
        if nom in ('td', 'th') and not yop:
            a = ''.join(f' {k}="{v}"' for k, v in re.findall(r'\b(colspan|rowspan)="?(\d{1,2})"?', m.group(0)))
            return f'<{nom}{a}>'
        return f'<{yop}{nom}>'
    x = re.sub(r'<(/?)([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>', teg, x)
    x = re.sub(r'<p>\s*', '', x).replace('</p>', '<br>')
    x = re.sub(r'[ \t\r\n\xa0]+', ' ', x)
    x = re.sub(r'(?:<br>\s*)+$', '', x.strip())
    return x.strip()


def matn(x): return html.unescape(re.sub(r'<[^>]+>', ' ', x)).replace('\xa0', ' ').strip()


# Erkin matn turi: 'i' — imzo (o'ngda), 'r' — rekvizit (joy, sana, raqam), 'f' — hujjat shakli/turi (markazda), 'z' — izoh (kichik)
TUR_T = {'SIGNATURE': 'i', 'ACT_ESSENTIAL_ELEMENTS': 'r', 'ACT_NECESSARY_ELEMENT': 'r', 'ACT_FORM': 'f', 'FOOTNOTE': 'z'}
NUSXA = '3'   # o'qish qoidasi o'zgarganda oshiriladi: robot keshdagi eski o'qilgan matnni lex.uz dan qayta oladi


def ajrat(sahifa):
    """Qaytaradi: {'tahrir', 'kelgusi', 'qismlar': [...]}; qism: ('s', daraja, matn, lexid) yoki ('m', raqam, nom, lexid, [xatboshilar])."""
    m = re.search(r'lx_date_selected stopProp">\s*(\d\d\.\d\d\.\d{4})', sahifa)
    i = sahifa.find('id="divCont"')
    if i < 0: raise ValueError('divCont topilmadi — sahifa tuzilishi o\'zgargan')
    j = sahifa.find('id="divFooter"', i); b = sahifa[i:j if j > 0 else len(sahifa)]
    b = re.sub(r"<sup[^>]*>\s*(\d+)\s*(\.?)\s*</sup>", r"^\1\2", b)   # 175¹-modda → 175^1; ruschada nuqta ham yuqori indeks ichida: «289<sup>1.</sup>»
    joy = [(x.start(), x.end(), x.group(1)) for x in EL.finditer(b)]
    qism = []; modda = None
    for n, (bosh, oxir, tur) in enumerate(joy):
        bolak = b[oxir: joy[n + 1][0] if n + 1 < len(joy) else len(b)]
        im = ICHKI.search(bolak)
        if not im: continue
        ich = bolak[im.end():]
        ich = re.sub(r'<div class="lx_elem2">.*?</div>\s*</div>', '', ich, flags=re.S)   # lex.uz tugmalari (taklif, audio, havola)
        ich = re.sub(r'(?:\s*</div>)+\s*$', '', ich)   # element va o'ramining yopilishi
        lid = im.group(1)
        if tur != 'CLAUSE_DEFAULT' and tur not in MATNLI and tur not in SARLAVHA: continue   # tahrir izohlari, manbalar, lex.uz sharhlari — matn emas
        if tur == 'CLAUSE_DEFAULT':
            t = matn(ich); mm = MODDA.match(t)
            if mm:
                r = (mm.group(1) or mm.group(3)) + (('^' + (mm.group(2) or mm.group(4))) if (mm.group(2) or mm.group(4)) else '')
                modda = ['m', r, mm.group(5).strip(), lid, []]; qism.append(modda); continue
            modda = ['m', '', t, lid, []]; qism.append(modda); continue
        if tur in SARLAVHA:
            t = matn(ich)
            if not t: continue
            d = next((dj for dj, rx in DARAJA if rx.search(t[:40])), 5)
            qism.append(['s', d, t, lid]); modda = None; continue
        z = toza(ich)
        if not z: continue
        if modda is not None: modda[4].append(z)
        else: qism.append(['t', z, lid] + ([TUR_T[tur]] if tur in TUR_T else []))   # 4-element — matn turi: sayt shunga qarab joylaydi (imzo — o'ngda, hujjat turi — markazda)
    return {'tahrir': m.group(1) if m else '', 'qismlar': qism}


def sanoq(d):
    ms = [q for q in d['qismlar'] if q[0] == 'm']
    return {'modda': len(ms), 'raqamli': sum(1 for q in ms if q[1]), 'bosh_modda': sum(1 for q in ms if not q[4]), 'sarlavha': sum(1 for q in d['qismlar'] if q[0] == 's'), 'erkin': sum(1 for q in d['qismlar'] if q[0] == 't')}

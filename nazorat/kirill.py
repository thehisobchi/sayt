# O'zbek matnini yozuvlar orasida o'girish: yangi alifbo / rasmiy lotin -> rasmiy lotin (LAT) va kirill (KIR).
# Brend nomlari, havolalar, pochta va @nomlar o'zgarmaydi. Xuddi shu qoidalar sayt.js da ham bor (thLat/thKir).
import re
HIMOYA = re.compile(r"⁨[^⁩]*⁩|https?://\S+|\b(?:[a-z0-9-]+\.)+(?:uz|com|ru|org|net)\b|[\w.+-]+@[\w-]+\.[\w.]+|@\w+(?:-\w+)*|\bCC BY(?:-[A-Z]{2})*(?: \d\.\d)?(?: IGO)?|\bTHE HISOBCHI(?: (?:Chat|Operator|AI|Tax|Office|Ijara)\b(?:, (?:Tax|Office|Ijara)\b)*)?|\bTax\b|\bOffice\b|\(Yes\)|\bthehisobchi(?:\.uz)?\b|\b(?:ITECHNOLOGY|WEFB)\b|\b(?:Nest One|Tashkent City)\b|\bTH[A-Z][A-Za-z]*\b|\bTH(?=[-\s])|\bVIP\b|\bE-IMZO\b|\bGoogle (?:Disk|Drive|Play|Chrome|Docs|Sheets|Maps|Business)\b|\bDisk\b|\b(?:Play Market|App Store)\b|«[^«»\n]{1,80}\.(?:json|xlsx|xls|docx|doc|pdf|csv|zip|exe|png|jpg|txt)»|[\w-]+\.(?:json|xlsx|xls|docx|doc|pdf|csv|zip|exe|png|jpg|txt)\b|\b(?:ASIA ALLIANCE(?: BANK)?|ANOR BANK|UZUM BANK|APEX BANK|HAYOT BANK|POYTAXT BANK|SODEROT Bank|ABB Davr Bank|TBC Bank|Tenge Bank|AVO bank|Open bank|Octobank|Ziraat Bank Uzbekistan|Universal bank|Orient Finans|Madad Invest Bank|Hi-Tech bank|ABB|TBC|ANOR|UZUM|APEX|SODEROT|AVO|E-ijara|E-notarius|E-auksion|e-Stat|ISA|Moody’s)(?![\w‘’'])|\b(?:OneID|MyID|Mobile-ID|NAPP|UZINFOCOM|LexUZ|SWIFT|Visa|Mastercard|Humo|Uzcard|HUMO|UZCARD|Paynet|AmCham|UzEx|FinTech|InFinBank|Triodos|DEG|OTP|KDB)\b|\bUzQR\b|\bIFRS\b|\b(?:Office|Word|Excel|PowerPoint|PDF|Windows|Telegram|Google|Instagram|YouTube|Android|iOS|OLX|QR|API|Jost|Payme|Click|Uzum|Didox|GitHub|Facebook|Gmail|Viber|WhatsApp|Linux|macOS|ChatGPT|Gemini|Workers|Microsoft|Cloudflare|Chrome|Edge|Firefox|Safari|Opera|Apple|iPhone|iPad|MacBook|TikTok|LinkedIn|Zoom|Skype|MetaTrader|AI|OpenStreetMap|geoBoundaries|OCHA|ODbL|GeoJSON|JSON|CSV|ZIP|XML|USB|URL|PIN|VIN|IMEI|GPS|NFC|PWA|Wi-Fi|username|email|e-mail|HTTPS|HTML|ID|IP|IT|SMS|TH)\b|(?<![.\w])(?:I{1,3}|IV|VI{0,3}|IX|X)(?![.\w])|\b[A-Za-z]*(?:w|c(?!h))[A-Za-z]*\b|<[^>]+>|&\w+;|\{[^}]*\}")
YANGI = [('Ş','Sh'),('ş','sh'),('Ç','Ch'),('ç','ch'),('Ö','O‘'),('ö','o‘'),('Ğ','G‘'),('ğ','g‘')]
def _parcha(s, f):
    out = []; i = 0
    for m in HIMOYA.finditer(s):
        out.append(f(s[i:m.start()])); out.append(m.group(0)); i = m.end()
    out.append(f(s[i:])); return ''.join(out)
def _lat(t):
    for a, b in YANGI: t = t.replace(a, b)
    t = re.sub(r"([OoGg])['ʻ`’]", r"\1‘", t)          # o' g' -> o‘ g‘
    t = t.replace("'", "’")                            # tutuq
    QOLSIN = {'MChJ','JShDS','JShShIR','YaTT','JShSh'}
    def katta(w):
        w = w.group(0)
        if w in QOLSIN or len(w) < 3: return w
        return re.sub(r"(Sh|Ch)", lambda m: m.group(1).upper(), w) if not re.search(r"[a-gi-z‘]", w.replace('Sh','').replace('Ch','')) else w
    t = re.sub(r"\b[A-Za-z‘]+\b", katta, t)   # SHAHAR kabi to'liq bosh harfli so'zlar
    return t
def LAT(s): return _parcha(s, _lat)
H1 = dict(zip("abdefghijklmnopqrstuvxyzc", "абдэфгҳижклмнопқрстувхйзс"))
UNLI = set("aeiouAEIOUоаэиуўОАЭИУЎ")
def _kir(t):
    r = []; i = 0; n = len(t)
    def bosh(): return i == 0 or not t[i-1].isalpha()
    while i < n:
        c = t[i]; lo = c.lower(); up = c.isupper(); nx = t[i+1] if i+1 < n else ''; nx2 = t[i+2] if i+2 < n else ''
        def U(x, katta=up): return x.upper() if katta else x
        if lo in 'og' and nx and nx in '‘ʻ':
            r.append(U('ў' if lo == 'o' else 'ғ')); i += 2; continue
        if lo == 's' and nx and nx.lower() == 'h': r.append(U('ш')); i += 2; continue
        if lo == 'c' and nx and nx.lower() == 'h': r.append(U('ч')); i += 2; continue
        if lo == 'y' and nx and nx.lower() in 'oaue' and not (nx.lower() == 'o' and nx2 and nx2 in '‘ʻ'):
            m = {'o': 'ё', 'u': 'ю', 'a': 'я', 'e': 'е'}[nx.lower()]
            r.append(U(m)); i += 2; continue
        if lo == 'e':
            r.append(U('э' if (bosh() or (i > 0 and t[i-1] in UNLI)) else 'е')); i += 1; continue
        if c and c in '’ʼ': r.append('’' if i == 0 else 'ъ'); i += 1; continue   # brend nomidan keyingi qo'shimcha: THE HISOBCHI’ga
        if lo and lo in H1: r.append(U(H1[lo])); i += 1; continue
        r.append(c); i += 1
    return ''.join(r)
# Ruschadan o'zlashgan so'zlar kirillda asl imlosida yoziladi (Bratan, 2026-12-13: «litsenziya» → «лицензия», «yanvar» → «январь»):
# o'zak lotin yozuvida topiladi va to'g'ridan-to'g'ri kirill shakli qo'yiladi; «ь» faqat so'z o'zak bilan tugasa (январь, лекин январдан).
LUG = [('yanvar','январ',1),('fevral','феврал',1),('aprel','апрел',1),('iyun','июн',1),('iyul','июл',1),('sentabr','сентябр',1),
 ('oktabr','октябр',1),('noyabr','ноябр',1),('dekabr','декабр',1),('kalendar','календар',1),('parol','парол',1),('profil','профил',1),
 ('portfel','портфел',1),('model','модел',1),('kalkulyator','калькулятор',0),('kompyuter','компьютер',0),('litsenz','лиценз',0),
 ('koeffitsiyent','коэффициент',0),('aksiz','акциз',0),('obyekt','объект',0),('subyekt','субъект',0),('protsent','процент',0),
 ('protsess','процесс',0),('konsult','консульт',0),('kontrol','контрол',1),('fayl','файл',0),('avtomobil','автомобил',1),('konsept','концепт',0),('tsentr','центр',0),('spetsial','специал',0),('sotsial','социал',0),
 ('assots','ассоц',0),('retsept','рецепт',0),('shveytsar','швейцар',0),('federats','федерац',0),('organizats','организац',0),('kvitants','квитанц',0)]
ICHKI = [('tsiya','ция'),('tsion','цион'),('ksiya','кция')]
_LUG_RE = re.compile(r"(?<![A-Za-z‘’])(" + "|".join(a for a,_,_ in LUG) + r")([A-Za-z‘’]*)", re.I)
_ICH_RE = re.compile("|".join(a for a,_ in ICHKI), re.I)
def _katta(asl, kir): return kir.upper() if asl.isupper() and len(asl) > 1 else (kir[0].upper() + kir[1:] if asl[0].isupper() else kir)
def _lug(t):
    d = {a: (b, y) for a, b, y in LUG}
    def f(m):
        b, y = d[m.group(1).lower()]; dum = m.group(2)
        return _katta(m.group(1), b) + ('ь' if y and not dum else '') + dum
    t = _LUG_RE.sub(f, t)
    return _ICH_RE.sub(lambda m: _katta(m.group(0), dict(ICHKI)[m.group(0).lower()]), t)
# Brend nomiga yopishgan qo'shimcha («Google Diskka») — nom asl yozuvida qoladi, qo'shimcha tutuq belgisi bilan ajraladi: «Google Disk’ка» (THE HISOBCHI’га kabi)
QOSH = r"\b(Google (?:Disk|Drive|Play|Chrome|Docs|Sheets|Maps|Business)|Disk)(?=[a-z‘])"   # sayt.js ga ham shu ko'chadi (himoya_sinx.py)
_QOSH_RE = re.compile(QOSH)
def KIR(s): return _parcha(_QOSH_RE.sub(lambda m: m.group(1) + '’', LAT(s)), lambda t: _kir(_lug(t)))

if __name__ == '__main__':
    for s in ["Biznesingiz uchun hammasi bir joyda", "Soliq hisobotlari va yo‘l", "Ma'lumot olish, ta'lim", "THE HISOBCHI — buxgalteriya, soliq va huquqiy xizmatlar",
              "Böyiça işlaş: hujjatlarni topşiriş", "YaTT yoki MChJ ochish, BHM, STIR, E-IMZO kaliti", "Ekspert, poeziya, yer, yetkazib berish, Yangi", "info@thehisobchi.uz, @TheHisobchiAloqaBot", "SHAHAR va O‘ZBEKISTON", "g‘alaba, Qo‘ng‘iroq"]:
        print(LAT(s), ' | ', KIR(s))

#!/usr/bin/env python3
"""Til tengligi nazoratchisi (30.12.2026, Bratan: «tilni o'zgartirsam kartochkalarda o'zgarish bor»).
Sabab: matn bir tilda ikki qatorga, boshqasida uch qatorga tushib, kartochkaning bo'yi har tilda boshqacha chiqardi.
Yechim: kartochka matniga uning to'rt tildagi eng uzun nusxasi (data-bo) yoziladi; sayt.css uni ko'rinmas holda
ustma-ust joylab, joyni hamma tilda BIR XIL band qiladi — ekran o'lchami qanday bo'lmasin. Skript chizgan kartochkalarga shu ishni sayt.js dagi tengla() qiladi.
Ishlatish:  python3 nazorat/til_teng.py --yoz   (sahifalar yasalgandan keyin; yasa2.py o'zi chaqiradi)
            python3 nazorat/til_teng.py         (faqat tekshirish; tekshir.py o'zi chaqiradi)"""
import glob, html, os, re, sys
from html.parser import HTMLParser
ILD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ILD, 'nazorat'))
import kirill as _kr
KART = {'karta', 'plitka', 'mn-hk', 'bs5-p', 'kl-taklif'}
BLOK = {'p', 'h2', 'h3', 'b', 'small', 'span'}
YOPIQ = {'br', 'img', 'input', 'meta', 'link', 'hr', 'wbr', 'col', 'source'}
# sayt şriftidagi (Commissioner) harflar eni, 1/100 em — eng uzun matnni taxminan emas, ölçab tanlaş uçun
ENI = {c: w for w, s in {18: "'", 19: ' ', 21: '!,.:;·‘’', 24: 'ijlı', 25: 'I|', 27: 'J', 30: '¹', 32: '"', 34: '[]', 36: '()“”', 37: '{}', 38: '_f', 39: 'r²', 40: 't', 41: '1?', 42: '-', 44: '/\\гғ', 45: 'sş', 46: '*т', 48: 'zз', 49: 'vyуьў', 50: 'cxçсхя', 51: '7«»кчэ', 52: 'akавҳ', 53: 'eéеёқ', 54: '2gğ', 55: '$u', 56: '3<=>ГЗдлнпцҒ', 57: '5FLdhnий–', 58: '+SqŞр', 59: '4EbpЁЕ', 60: '689`oöоъ', 61: 'PБРб', 63: 'BYВ', 64: '0TТ…', 65: 'KRXКХЯ', 66: 'ZЎУЧ', 67: '#AVА', 68: 'ыҚҲ', 69: 'CÇСЭм', 71: '&', 73: 'U', 74: 'DGĞ', 75: 'HЛНПЦж', 76: 'NИЙ', 77: 'Дф', 78: 'w—', 80: 'ю', 82: 'OQÖОФш', 83: '%©щ', 87: 'm', 88: '@', 95: 'MМ', 100: 'W', 101: 'Ж', 103: 'Ш', 107: 'Ю'}.items() for c in s}


def en_(s): return sum(ENI.get(c, 58) for c in s)
def variant(uz, ru, en): return min((x.strip() for x in (uz, _kr.KIR(uz), ru, en) if x and x.strip()), key=lambda x: (-en_(x), x))


class P(HTMLParser):
    """Kartochka ichidagi matnli elementlarni topadi: [(o'rni, teg matni, (uz, ru, en))]"""
    def __init__(s, t): super().__init__(convert_charrefs=False); s.st = []; s.top = {}; s.qat = [0] + [m.end() for m in re.finditer('\n', t)]; s.feed(t)
    def handle_starttag(s, t, a):
        d = dict(a); k = (d.get('class') or '').split(); l, c = s.getpos(); joy = s.qat[l - 1] + c
        if 'data-uz' in d and 'data-ru' in d:
            i = next((i for i in range(len(s.st) - 1, -1, -1) if KART & set(s.st[i][1])), None)
            if i is not None and not any({'tugma', 'nish', 'bs5-pt'} & set(x[1]) for x in s.st[i + 1:] + [(t, k)]):
                ota = s.st[-1] if s.st else None
                nishon = (ota[2], ota[3]) if ota and ota[0] in ('h2', 'h3', 'p') and t in ('a', 'span') else ((joy, s.get_starttag_text()) if t in BLOK else None)
                if nishon: s.top.setdefault(nishon[0], [nishon[1], []])[1].append((d['data-uz'], d['data-ru'], d.get('data-en') or ''))
        if t not in YOPIQ: s.st.append((t, k, joy, s.get_starttag_text()))
    def handle_startendtag(s, t, a): pass
    def handle_endtag(s, t):
        for i in range(len(s.st) - 1, -1, -1):
            if s.st[i][0] == t: del s.st[i:]; break


ATR = re.compile(r' data-bo2?="[^"]*"')
def sahifa(t):
    o, oxir = [], 0
    for joy, (teg, m) in sorted(P(t).top.items()):
        if len(m) != 1: continue   # bir blokda bir necha tarjimali bo'lak — o'lchamni bo'lak emas, blokning o'zi belgilaydi
        a = variant(*m[0]); tz = ATR.sub('', teg)
        yangi = tz[:-1] + f' data-bo="{html.escape(a)}"' + '>'
        o.append(t[oxir:joy]); o.append(yangi); oxir = joy + len(teg)
    return ''.join(o) + t[oxir:]


def fayllar(ild): return [f for x in ('', 'oz/', 'ru/', 'en/') for f in sorted(glob.glob(os.path.join(ild, x + '*.html')))]
def tekshir(ild=ILD, yoz=False):
    xato, n = [], 0
    for f in fayllar(ild):
        t = open(f, encoding='utf-8', newline='').read()
        if not any(k in t for k in KART): continue
        y = sahifa(t)
        if y == t: continue
        n += 1
        if yoz: open(f, 'w', encoding='utf-8', newline='').write(y)
        else: xato.append(os.path.relpath(f, ild) + ': kartoçka matnida til tengligi belgisi (data-bo) yöq yoki eskirgan — «python3 nazorat/til_teng.py --yoz» ni işga tuşiring')
    # to'rt tildagi sahifa tuzilishi bir xilmi (bo'lim, tugma yoki kartochka biror tilda tushib qolmaganmi)
    def qolip(p):
        t = re.sub(r'<(script|style|svg)\b.*?</\1>', '', open(p, encoding='utf-8').read(), flags=re.S); t = t[t.find('<body'):]
        return [m[0] + '.' + ' '.join(sorted(m[1].split())) for m in re.findall(r'<(a|button|article|section|nav|h1|h2|h3|li|input|select|details|summary)\b(?:[^>]*? class="([^"]*)")?', t)]
    for f in sorted(glob.glob(os.path.join(ild, '*.html'))):
        n0 = os.path.basename(f); bosh = None
        if n0 == 'hujjat-namunalari.html': continue   # inglizça hujjat nusxasi yöq — u sahifada yuklab oliş havolalari ataylab boşqaça
        for x in ('oz/', 'ru/', 'en/'):
            g = os.path.join(ild, x + n0)
            if not os.path.exists(g): continue
            bosh = bosh if bosh is not None else qolip(f); q = qolip(g)
            if q != bosh:
                far = sorted(set(q) ^ set(bosh))[:4]; xato.append(f'{x}{n0}: tuzilişi özbekça sahifadan farq qiladi ({len(bosh)} / {len(q)} element{": " + ", ".join(far) if far else ""})')
    c = open(os.path.join(ild, 'sayt.css'), encoding='utf-8').read()
    if '[data-bo]::before' not in c: xato.append('sayt.css: [data-bo] qoidasi yöq — kartochkalar har tilda har xil böyda çiqadi')
    if 'function tengla(' not in open(os.path.join(ild, 'sayt.js'), encoding='utf-8').read(): xato.append('sayt.js: tengla() yöq — skript çizgan kartoçkalar har tilda har xil böyda çiqadi')
    # skript matnni «data-» + til bilan özi almaştirsa, inglizça sahifada tayyor tarjima (data-en) ötkazib yuboriladi va aralaş til çiqadi
    for f in sorted(glob.glob(os.path.join(ild, '*.js'))):
        if re.search(r"textContent = \w+(?:\[\w+\])?\.getAttribute\('data-' \+ ", open(f, encoding='utf-8').read()): xato.append(os.path.basename(f) + ": matn «data-» + til bilan yozilyapti — inglizçada data-en olinmaydi, aralaş til çiqadi (katalog.js dagi tilga() kabi qiling)")
    return xato, n


if __name__ == '__main__':
    yoz = '--yoz' in sys.argv; x, n = tekshir(yoz=yoz)
    print('\n'.join('XATO ' + i for i in x) or 'Til tengligi: xato yöq', f'\n{n} sahifa ' + ('yangilandi' if yoz else 'eskirgan')); sys.exit(1 if x else 0)

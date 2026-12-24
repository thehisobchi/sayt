#!/usr/bin/env python3
# THE HISOBCHI — QONUN ROBOTI (2026-12-24). Konstitutsiya va kodekslarning TO'LIQ rasmiy matnini lex.uz dan oladi va sayt sahifalarini yig'adi.
# Hech kimning ishtirokisiz ishlaydi (GitHub Actions, .github/workflows/qonun.yml): har kuni har bir hujjatning tahrir sanasini tekshiradi,
# o'zgargan bo'lsa matnni qayta oladi, sahifalarni qayta yig'adi. Faqat standart kutubxona.
# Xavfsizlik va sifat qoidalari:
#   - faqat https://lex.uz dan o'qiladi; matn ichidagi teglar tozalanadi (nazorat/qonun/lexoqi.py: skript va atributlar o'tmaydi);
#   - qonun matni O'ZGARTIRILMAYDI (alifbo ham): rasmiy matn lex.uz dagidek chiqadi;
#   - yangi matn eski nusxadan keskin kichik bo'lsa (moddalar 3% dan ko'p kamaysa) yoki bo'sh bo'lsa — YOZILMAYDI, eski sahifalar qoladi, robot xato bilan tugaydi;
#   - har bir hujjat alohida: bittasi olinmasa, qolganlari yangilanaveradi.
# Ishlatish (sayt ildizidan):  python3 nazorat/qonun_robot.py [--hammasi] [--faqat kalit,kalit] [--manba PAPKA]
import sys, os, re, json, html, time, ssl, glob, datetime, urllib.request
ILD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ILD, 'nazorat', 'qonun'))
import lexoqi
QP = os.path.join(ILD, 'nazorat', 'qonun')
UA = {'User-Agent': 'Mozilla/5.0 (compatible; THE HISOBCHI qonunchilik; +https://thehisobchi.uz)'}
CTX = ssl.create_default_context()
TILLAR = ['', 'oz', 'ru', 'en']   # papka: '' — lotin, oz — kirill, ru, en
M = {   # sahifa yozuvlari (lotin yozuvi — saytning yangi alifbosida)
 '':   dict(modda='{r}-modda.', mund='Mundarija', tahrir='Tahrir sanasi', oraliq='{a}–{b}-moddalar', rasmiy='Rasmiy matn — lex.uz', old='Oldingi', key='Keyingi', izla="Modda raqami yoki nomi", yoq='Heç narsa topilmadi.', hammasi='Barça kodekslar', izoh='THE HISOBCHI izohi', eslat="Matn lex.uz — Qonunçilik ma’lumotlari milliy bazasidan özgarişsiz olingan. Rasmiy manba — lex.uz; qaror qabul qilişdan oldin amaldagi tahrirni öşa yerda tekşiring.", olingan='Olingan sana', modsoni='{n} ta modda', tolq="{nom}: töliq matn", tavsif="{nom}ning töliq rasmiy matni: barça moddalar, mundarija va modda raqami böyiça qidiruv. Tahrir sanasi: {t}.", lang='uz-Latn'),
 'oz': dict(modda='{r}-модда.', mund='Мундарижа', tahrir='Таҳрир санаси', oraliq='{a}–{b}-моддалар', rasmiy='Расмий матн — lex.uz', old='Олдинги', key='Кейинги', izla='Модда рақами ёки номи', yoq='Ҳеч нарса топилмади.', hammasi='Барча кодекслар', izoh='THE HISOBCHI изоҳи', eslat='Матн lex.uz — Қонунчилик маълумотлари миллий базасидан ўзгаришсиз олинган. Расмий манба — lex.uz; қарор қабул қилишдан олдин амалдаги таҳрирни ўша ерда текширинг.', olingan='Олинган сана', modsoni='{n} та модда', tolq='{nom}: тўлиқ матн', tavsif='{nom}нинг тўлиқ расмий матни: барча моддалар, мундарижа ва модда рақами бўйича қидирув. Таҳрир санаси: {t}.', lang='uz-Cyrl'),
 'ru': dict(modda='Статья {r}.', mund='Оглавление', tahrir='Дата редакции', oraliq='статьи {a}–{b}', rasmiy='Официальный текст — lex.uz', old='Назад', key='Далее', izla='Номер или название статьи', yoq='Ничего не найдено.', hammasi='Все кодексы', izoh='Пояснение THE HISOBCHI', eslat='Текст взят без изменений с lex.uz — Национальной базы данных законодательства. Официальный источник — lex.uz; перед принятием решения проверьте там действующую редакцию.', olingan='Дата получения', modsoni='Статей: {n}', tolq='{nom}: полный текст', tavsif='{nom}: полный официальный текст — все статьи, оглавление и поиск по номеру статьи. Дата редакции: {t}.', lang='ru'),
 'en': dict(modda='Article {r}.', mund='Contents', tahrir='Edition date', oraliq='Articles {a}–{b}', rasmiy='Official text — lex.uz', old='Previous', key='Next', izla='Article number or title', yoq='Nothing found.', hammasi='All codes', izoh='THE HISOBCHI note', eslat='The text is taken unchanged from lex.uz, the National Database of Legislation. The official source is lex.uz; check the edition in force there before making a decision.', olingan='Retrieved on', modsoni='{n} articles', tolq='{nom}: full text', tavsif='{nom}: full official text — all articles, contents and search by article number. Edition date: {t}.', lang='en', asl="There is no official English translation of this code on lex.uz, so the official Uzbek text is shown."),
}
MQ = {   # qonunlar (alohida hujjatlar) uchun yozuvlar
 '':   dict(tolq='{nom} — qonun, töliq matn', tavsif='«{nom}» qonunining töliq rasmiy matni: barça moddalar va modda böyiça qidiruv. {belgi}.', sar='Qonunlar: amaldagi barça qonunlar',
            lid='Özbekiston Respublikasining amaldagi qonunlari — töliq rasmiy matni bilan. Qonun nomi, raqami yoki yilini yozing.', izla='Qonun nomi, raqami yoki yili', son='{n} ta qonun',
            tav='Özbekiston Respublikasining amaldagi barça qonunlari röyxati va töliq rasmiy matni: nomi, raqami va yili böyiça qidiruv. Manba — lex.uz.', kut='matni tez orada', orqa='Barça qonunlar'),
 'oz': dict(tolq='{nom} — қонун, тўлиқ матн', tavsif='«{nom}» қонунининг тўлиқ расмий матни: барча моддалар ва модда бўйича қидирув. {belgi}.', sar='Қонунлар: амалдаги барча қонунлар',
            lid='Ўзбекистон Республикасининг амалдаги қонунлари — тўлиқ расмий матни билан. Қонун номи, рақами ёки йилини ёзинг.', izla='Қонун номи, рақами ёки йили', son='{n} та қонун',
            tav='Ўзбекистон Республикасининг амалдаги барча қонунлари рўйхати ва тўлиқ расмий матни: номи, рақами ва йили бўйича қидирув. Манба — lex.uz.', kut='матни тез орада', orqa='Барча қонунлар'),
 'ru': dict(tolq='{nom} — закон, полный текст', tavsif='Закон «{nom}»: полный официальный текст, все статьи и поиск по статье. {belgi}.', sar='Законы: все действующие законы',
            lid='Действующие законы Республики Узбекистан — с полным официальным текстом. Введите название, номер или год закона.', izla='Название, номер или год закона', son='Законов: {n}',
            tav='Перечень и полный официальный текст всех действующих законов Республики Узбекистан: поиск по названию, номеру и году. Источник — lex.uz.', kut='текст скоро появится', orqa='Все законы'),
 'en': dict(tolq='{nom} — law, full text', tavsif='Law “{nom}”: full official text. {belgi}.', sar='Laws: all laws in force',
            lid='Laws of the Republic of Uzbekistan in force, with the full official text. Laws are shown in Uzbek, the official language. Type a title, number or year.', izla='Title, number or year', son='{n} laws',
            tav='List and full official text of all laws of the Republic of Uzbekistan in force: search by title, number and year. Source: lex.uz.', kut='text coming soon', orqa='All laws'),
}
E = lambda s: html.escape(str(s), quote=True)
import hashlib
YIGUV = '2026-12-24d'   # sahifa yig'ish tartibi o'zgarganda shu belgi yangilanadi — hamma sahifa keshdagi matndan qayta yig'iladi
QJS = hashlib.md5(open(os.path.join(ILD, 'qonun.js'), 'rb').read()).hexdigest()[:8]   # kesh belgisi: qonun.js o'zgarsa brauzer yangisini oladi


def ol(url, n=None, t=90):
    if not url.startswith('https://lex.uz/'): raise ValueError('faqat lex.uz')
    for urinish in range(3):   # tarmoq uzilishi bitta hujjatni tashlab ketmasin: 3 marta, oraliq bilan
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=t, context=CTX) as r:
                return (r.read(n) if n else r.read()).decode('utf-8', 'ignore')
        except Exception:
            if urinish == 2: raise
            time.sleep(20 * (urinish + 1))


def manzil(h, til):
    if til == '': return f"https://lex.uz/uz/docs/-{h['uz']}", 'uz-Latn'
    if til == 'oz': return f"https://lex.uz/uz/docs/{h['uz']}", 'uz-Cyrl'
    if til == 'ru': return f"https://lex.uz/ru/docs/{h['ru']}", 'ru'
    if h.get('en'): return f"https://lex.uz/en/docs/{h['en']}", 'en'
    return f"https://lex.uz/uz/docs/-{h['uz']}", 'uz-Latn'   # inglizcha rasmiy tarjima yo'q — rasmiy o'zbekcha matn


def rq(r): return re.sub(r'\^(\d+)', r'<sup>\1</sup>', E(r))
def anchor(r): return 'm' + r.replace('^', '-')


def bolaklar(q):
    """Qismlarni sahifalarga bo'ladi: har bir bob (3-daraja) — alohida sahifa; bob bo'lmasa bo'lim, u ham bo'lmasa 30 moddadan."""
    dar = {x[1] for x in q if x[0] == 's'}; chegara = 3 if 3 in dar else (2 if 2 in dar else None)
    b = []; joriy = []; modbor = False; n = 0
    for x in q:
        yangi = (x[0] == 's' and chegara and x[1] <= chegara and modbor) or (not chegara and x[0] == 'm' and n and n % 30 == 0 and modbor)
        if yangi: b.append(joriy); joriy = []; modbor = False
        joriy.append(x)
        if x[0] == 'm': modbor = True; n += 1
    if joriy:
        if modbor or not b: b.append(joriy)
        else: b[-1].extend(joriy)
    return b


def qolip(til):
    p = os.path.join(ILD, til, 'qonun-qolip.html'); s = open(p, encoding='utf-8').read()
    for i in '1235':
        if f'@@{i}@@' not in s: raise ValueError(f'qolipda @@{i}@@ yo\'q: {p}')
    return s


def sahifa(q, sarlavha, tavsif, h1, kirish, tana, fayl, til):
    # kirish (bob nomi — rasmiy matn) qolipdagi <p class="mn-lid" data-uz=… data-ru=…> o'rniga atributsiz qo'yiladi: atribut ichiga teg sig'maydi
    q, n = re.subn(r'<p class="mn-lid"[^>]*>@@4@@</p>', lambda _: f'<p class="mn-lid">{kirish}</p>', q, count=1)
    if n != 1: raise ValueError('qolipda mn-lid topilmadi')
    s = q.replace('@@1@@', E(sarlavha)).replace('@@2@@', E(tavsif)).replace('@@3@@', E(h1)).replace('@@4@@', '').replace('@@5@@', tana + f'<script src="/qonun.js?v={QJS}" defer></script>')
    s = s.replace('qonun-qolip.html', fayl)   # canonical, hreflang va til almashtirgich havolalari
    s = s.replace('<meta name="robots" content="noindex">', '')
    if '@@' in s: raise ValueError('qolip to\'liq to\'ldirilmadi')
    return s


def kesh_oq(p):
    import gzip
    return json.loads(gzip.open(p, 'rb').read().decode('utf-8'))


def kesh_yoz(p, d):
    import gzip
    with open(p, 'wb') as f:   # mtime=0: mazmun o'zgarmasa fayl ham o'zgarmaydi (git'da ortiqcha o'zgarish bo'lmaydi)
        with gzip.GzipFile(fileobj=f, mode='wb', mtime=0) as g: g.write(json.dumps(d, ensure_ascii=False, separators=(',', ':')).encode('utf-8'))


def yigish(h, til, d, olingan, izohlar, uz_tahrir='', qonun=False):
    """Bitta hujjatning bitta tildagi barcha sahifalari: {fayl nomi: matn}."""
    m = M[til]; k = h['k']; nom = h['nom'][til or 'yn']; url, mlang = manzil(h, til); q = qolip(til)
    if qonun:   # alohida qonun: nomi ham rasmiy matn (lex.uz yozuvida), sarlavha va tavsif qonunga mos, orqaga — qonunlar ro'yxati
        belgi = h['belgi'].get(til or 'yn') or h['belgi']['yn']
        m = dict(m, tolq=MQ[til]['tolq'], tavsif=MQ[til]['tavsif'].replace('{belgi}', belgi.replace('{', '(').replace('}', ')')) + ' ' + m['tahrir'] + ': {t}.')
        q = re.sub(r'<a class="orqa" href="qonunchilik\.html">.*?</a>', lambda _: f'<a class="orqa" href="qonun-royxat.html">← {E(MQ[til]["orqa"])}</a>', q, count=1, flags=re.S)
    bl = bolaklar(d['qismlar']); out = {}; idx = []; mund = ''
    # Qonun (kodeks emas) katta bo'lmasa — butun matn BITTA sahifada: o'qish va sahifa ichida qidirish qulay, saytda sahifalar soni ham ko'paymaydi.
    yaxlit = qonun and sum(len(x[2]) + sum(len(p) for p in x[4]) if x[0] == 'm' else len(str(x[1])) + len(str(x[2])) for x in d['qismlar']) < 250000
    if yaxlit: bl = [d['qismlar']]
    yt = ''
    asl = f'<p class="qn-asl">{E(M["en"]["asl"])}</p>' if (til == 'en' and mlang != 'en') else ''
    if til == 'en' and mlang == 'en':   # rasmiy inglizcha tarjima amaldagi o'zbekcha tahrirdan orqada bo'lishi mumkin — ochiq aytiladi
        asl = (f'<p class="qn-asl">English translation published on lex.uz. It may lag behind the current edition: the Uzbek text is the authoritative one'
               + (f' (current edition: {E(uz_tahrir)})' if uz_tahrir else '') + f'. <a href="/qonun-{k}.html">Open the current Uzbek text</a></p>')
    meta = '<p class="qn-meta">' + (f'<span lang="{mlang}" translate="no"><!--QM-->{E(belgi)}<!--/QM--></span> · ' if qonun else '') + (f'{E(m["tahrir"])}: <b>{E(d["tahrir"])}</b> · ' if d["tahrir"] else '') + f'{E(m["olingan"])}: {E(olingan)} · <a href="{E(url)}" target="_blank" rel="noopener">{E(m["rasmiy"])}</a></p>'
    for n, b in enumerate(bl, 1):
        fayl = f'qonun-{k}.html' if yaxlit else f'qonun-{k}-{n}.html'; t = ''; sar = [x[2] for x in b if x[0] == 's']; mods = [x for x in b if x[0] == 'm']
        for x in b:
            if x[0] == 's': t += f'<h{min(2 + max(x[1] - 2, 0), 4)} class="qn-s qn-s{x[1]}">{E(x[2])}</h{min(2 + max(x[1] - 2, 0), 4)}>'
            elif x[0] == 't': t += f'<p>{x[1]}</p>'
            else:
                r = x[1]; iz = izohlar.get(r)
                t += f'<article class="qm" id="{anchor(r) if r else "e" + x[3]}"><h3 class="qm-h">' + (f'<span class="qm-n">{m["modda"].format(r=rq(r))}</span> ' if r else '') + f'{E(x[2])}</h3>' + ''.join((p if p.startswith('<table') else f'<p>{p}</p>') for p in x[4]) + f'<p class="qm-l"><a href="{E(url)}#{"-" if til == "" or mlang == "uz-Latn" else ""}{E(x[3])}" target="_blank" rel="noopener">lex.uz</a>' + (f'<a href="{E(iz)}">{E(m["izoh"])}</a>' if iz else '') + '</p></article>'
                if r: idx.append([r, x[2], n])
        nav = '<nav class="qn-nav">' + (f'<a href="qonun-{k}-{n - 1}.html">← {E(m["old"])}</a>' if n > 1 else '<span></span>') + f'<a href="qonun-{k}.html">{E(m["mund"])}</a>' + (f'<a href="qonun-{k}-{n + 1}.html">{E(m["key"])} →</a>' if n < len(bl) else '<span></span>') + '</nav>'
        bob = sar[-1] if sar else (m['modda'].format(r=mods[0][1]) if mods else nom)
        # <!--QM-->…<!--/QM--> — rasmiy matn chegarasi: sayt tekshiruvchisi (tekshir.py) bu oraliqni imlo qoidalari bilan tekshirmaydi
        tana = f'{meta}{asl}{nav}<div class="qn-matn" lang="{mlang}" translate="no"><!--QM-->{t}<!--/QM--></div>{nav}<p class="mn-manba">{E(m["eslat"])}</p>'
        rr = [x[1].replace('^', '.') for x in mods if x[1]]; orl = (m['oraliq'].format(a=rr[0], b=rr[-1]) if len(rr) > 1 else m['modda'].format(r=rr[0]).rstrip('.')) if rr else str(n)
        if yaxlit: yt = t
        else: out[fayl] = sahifa(q, f'{nom}: {orl} | THE HISOBCHI', m['tavsif'].format(nom=nom, t=d['tahrir'] or '—') + ' ' + orl + '.', nom, f'<span lang="{mlang}" translate="no"><!--QM-->{E(bob)}<!--/QM--></span>', tana, fayl, til)
        mund += '<section class="qn-b">' + ''.join(f'<p class="qn-bs qn-s{x[1]}">{E(x[2])}</p>' for x in b if x[0] == 's') + '<ul>' + ''.join(f'<li><a href="{fayl}#{anchor(x[1])}"><span class="qm-n">{rq(x[1])}</span> {E(x[2])}</a></li>' for x in mods if x[1]) + '</ul></section>'
    nm = sum(1 for x in d['qismlar'] if x[0] == 'm')
    if yaxlit:
        mund = ''; ochiq = False   # mundarija matndagi tartibda: sarlavha, uning moddalari, keyingi sarlavha…
        for x in d['qismlar']:
            if x[0] == 's': mund += ('</ul>' if ochiq else '') + f'<p class="qn-bs qn-s{x[1]}">{E(x[2])}</p>'; ochiq = False
            elif x[0] == 'm' and x[1]: mund += ('' if ochiq else '<ul>') + f'<li><a href="#{anchor(x[1])}"><span class="qm-n">{rq(x[1])}</span> {E(x[2])}</a></li>'; ochiq = True
        mund = '<section class="qn-b">' + mund + ('</ul>' if ochiq else '') + '</section>'
        mun = (f'<details class="qn-ym"><summary>{E(m["mund"])}</summary><div class="qn-mund" lang="{mlang}" translate="no"><!--QM-->{mund}<!--/QM--></div></details>' if nm >= 8 else '')
        tana = f'{meta}{mun}<div class="qn-matn" lang="{mlang}" translate="no"><!--QM-->{yt}<!--/QM--></div><p class="mn-manba">{E(m["eslat"])}</p>'
        out[f'qonun-{k}.html'] = sahifa(q, m['tolq'].format(nom=nom) + ' | THE HISOBCHI', m['tavsif'].format(nom=nom, t=d['tahrir'] or '—'), nom, E(m['modsoni'].format(n=nm)) if nm else '', tana, f'qonun-{k}.html', til)
        return out, nm, 0
    tana = (f'{meta}{asl}<label class="mn-iz-q"><span class="sr">{E(m["izla"])}</span><input id="qn-q" type="search" autocomplete="off" placeholder="{E(m["izla"])}" data-idx="qonun-{k}.json" data-k="{k}"></label>'
            f'<p class="mn-yoq" id="qn-yoq" hidden>{E(m["yoq"])}</p><ul class="qn-nat" id="qn-nat" hidden></ul>'
            f'<div class="qn-mund" id="qn-mund" lang="{mlang}" translate="no"><!--QM-->{mund}<!--/QM--></div><p class="mn-manba">{E(m["eslat"])}</p>')
    out[f'qonun-{k}.html'] = sahifa(q, m['tolq'].format(nom=nom) + ' | THE HISOBCHI', m['tavsif'].format(nom=nom, t=d['tahrir'] or '—'), nom, E(m['modsoni'].format(n=nm)), tana, f'qonun-{k}.html', til)
    out[f'qonun-{k}.json'] = json.dumps(idx, ensure_ascii=False, separators=(',', ':'))
    return out, nm, len(bl)


def yoz(til, fayllar, k):
    p = os.path.join(ILD, til) if til else ILD
    for f in glob.glob(os.path.join(p, f'qonun-{k}-*.html')):   # endi yo'q boblar sahifasi qolib ketmasin
        # faqat shu hujjatning o'z sahifalari: «jinoyat» qolipi «jinoyat-ijroiya» sahifalariga tegmasligi kerak
        if re.fullmatch(rf'qonun-{re.escape(k)}-\d+\.html', os.path.basename(f)) and os.path.basename(f) not in fayllar: os.remove(f)
    jf = os.path.join(p, f'qonun-{k}.json')
    if f'qonun-{k}.json' not in fayllar and os.path.exists(jf): os.remove(jf)   # yaxlit sahifaga o'tgan qonunning eski qidiruv ro'yxati
    for f, s in fayllar.items(): open(os.path.join(p, f), 'w', encoding='utf-8', newline='\n').write(s)


def til_havola(kalitlar):
    # Tillarda boblar soni har xil bo'lishi mumkin (tarjima boshqa tahrirda yoki hali olinmagan). Boshqa tildagi shu sahifa yo'q bo'lsa,
    # til almashtirgich va hreflang havolasi o'sha tildagi hujjat mundarijasiga, u ham bo'lmasa (qonunlar: inglizcha va ba'zan ruscha matn yo'q)
    # o'sha tildagi qonunlar ro'yxatiga olib boradi — bo'sh havola qolmaydi.
    n = 0   # kalit aniq ro'yxatdan: «qonun-fuqarolik-2.html» — mundarija, bob sahifasi emas
    qol = re.compile(r'(/(?:oz/|ru/|en/)?)qonun-(' + '|'.join(re.escape(k) for k in sorted(kalitlar, key=len, reverse=True)) + r'|q\d+)(-\d+)?\.html')
    bor = {til: set(os.listdir(os.path.join(ILD, til))) for til in TILLAR}
    for til in TILLAR:
        for f in glob.glob(os.path.join(ILD, til, 'qonun-*.html')):
            if f.endswith('qonun-qolip.html'): continue
            s = open(f, encoding='utf-8').read()
            def alm(m):
                tl = m.group(1).strip('/'); fs = bor.get(tl, ())
                if f'qonun-{m.group(2)}{m.group(3) or ""}.html' in fs: return m.group(0)
                if f'qonun-{m.group(2)}.html' in fs: return f'{m.group(1)}qonun-{m.group(2)}.html'
                return f'{m.group(1)}qonun-royxat.html' if re.fullmatch(r'q\d+', m.group(2)) else f'{m.group(1)}qonun-{m.group(2)}.html'
            s2 = qol.sub(alm, s)
            if s2 != s: open(f, 'w', encoding='utf-8', newline='\n').write(s2); n += 1
    return n


def sitemap(holat):
    u = []
    for k, hk in sorted(holat.items()):
        for til, x in sorted(hk.items()):
            px = (til + '/') if til else ''; sana = datetime.datetime.strptime(x['olingan'], '%d.%m.%Y').strftime('%Y-%m-%d')
            for f in [f'qonun-{k}.html'] + [f'qonun-{k}-{n}.html' for n in range(1, x['sahifa'] + 1)]:
                u.append(f'<url><loc>https://thehisobchi.uz/{px}{f}</loc><lastmod>{sana}</lastmod></url>')
    if os.path.exists(os.path.join(ILD, 'qonun-royxat.html')):
        for til in TILLAR: u.append(f'<url><loc>https://thehisobchi.uz/{(til + "/") if til else ""}qonun-royxat.html</loc></url>')
    open(os.path.join(ILD, 'sitemap-qonun.xml'), 'w', encoding='utf-8', newline='\n').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(u) + '\n</urlset>\n')


# ---------------------------------------------------------------- QONUNLAR (alohida hujjatlar) ----------------------------------------------------------------
# lex.uz izlash sahifasi: amaldagi (status=Y), yaxlit (minor=N — o'zgartirish kirituvchi emas) qonunlar; yil va oy bo'yicha, har sahifada 20 tagacha.
QIZ = 'https://lex.uz/{pre}/search/all?act_type=22&lang={lang}&status=Y&minor=N'
QTIL = {'': ('uz', 4), 'oz': ('uz', 3), 'ru': ('ru', 1)}
SATR = re.compile(r'<tr class="dd-table__main-item">(.*?)</tr>', re.S)


def _toza(x): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', x))).strip()


def qonun_kalit(belgi):
    """Tillar orasida bir xil qonunni topish kaliti: (qabul sanasi, raqam). «O‘RQ-598», «ЎРҚ-598», «ЗРУ-598» → 598; «257-I» o'zicha."""
    sm = re.search(r'\d\d\.\d\d\.\d{4}', belgi)
    rm = re.search(r'(?:yildagi|йилдаги|№)\s*(.+?)(?:-son|-сон)?\s*$', belgi)
    if not sm or not rm: return None
    r = re.sub(r'^[^\d]+', '', rm.group(1).upper().replace('І', 'I').replace('Х', 'X').replace('ІІ', 'II')).replace(' ', '')
    return sm.group(0) + '|' + r if r else None


def satrlar(sah):
    out = []
    for m in SATR.finditer(sah):
        a = re.search(r'<a class="lx_link\s*" href="/(?:uz|ru)/docs/(-?\d+)"[^>]*>(.*?)</a>', m.group(1), re.S)
        b = re.search(r'<span class="badge[^"]*">(.*?)</span>', m.group(1), re.S)
        if a and b and _toza(a.group(2)): out.append((abs(int(a.group(1))), _toza(a.group(2))[:400], _toza(b.group(1))[:200]))
    return out


def yil_ol(til, y, ogoh):
    """Bitta til, bitta yil: [(lex id, nom, belgi)]. 20 ta (bir sahifa to'la) chiqsa — oylarga bo'lib olinadi."""
    pre, lang = QTIL[til]; asos = QIZ.format(pre=pre, lang=lang)
    r = satrlar(ol(f'{asos}&fyear={y}')); time.sleep(1)
    if len(r) >= 20:
        r = []
        for oy in range(1, 13):
            ro = satrlar(ol(f'{asos}&fyear={y}&fmonth={oy}')); time.sleep(1)
            if len(ro) >= 20: ogoh.append(f"qonunlar ro'yxati: {y}-yil {oy}-oyda 20 tadan ko'p qonun — ro'yxat to'liq bo'lmasligi mumkin ({til or 'yn'})")
            r += ro
    return r


def qonunlar_royxati(ogoh, muddat, majbur=False):
    """nazorat/qonun/qonunlar.json ni YILMA-YIL yangilaydi va har yildan keyin saqlaydi (uzilib qolsa — keyingi safar davom etadi).
    Joriy yil — kuniga bir marta; qolgan yillar — 30 kunda bir marta (yangilari oldin). muddat — shu vaqtdan (time.time) keyin yangi yil boshlanmaydi.
    Yil ro'yxatida endi yo'q qonun (kuchini yo'qotgan yoki amalda emas) ro'yxatdan chiqadi."""
    p = os.path.join(QP, 'qonunlar.json'); d = json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}
    d.setdefault('q', {}); d.setdefault('yil', {}); bugun = datetime.date.today(); bs = bugun.strftime('%d.%m.%Y')
    try:
        ys = sorted({int(x) for x in re.findall(r'fyear=(\d{4})', ol(QIZ.format(pre='uz', lang=4)))}, reverse=True); time.sleep(1)
    except Exception: ys = []
    if len(ys) < 10 or bugun.year not in ys: ys = sorted(set(ys) | set(range(1989, bugun.year + 1)), reverse=True)
    def eskirgan(y):
        t = d['yil'].get(str(y))
        if majbur or not t: return True
        kun = (bugun - datetime.datetime.strptime(t, '%d.%m.%Y').date()).days
        return kun >= (1 if y == bugun.year else 30)
    n = 0
    for y in [y for y in ys if eskirgan(y)]:
        if time.time() > muddat: print("qonunlar ro'yxati: vaqt chegarasi — qolgan yillar keyingi safar", flush=True); break
        yn = yil_ol('', y, ogoh); eski_y = {k: v for k, v in d['q'].items() if v.get('fy') == y}
        if not yn and len(eski_y) > 3: ogoh.append(f"qonunlar ro'yxati: {y}-yil bo'sh keldi (avval {len(eski_y)} ta) — o'zgartirilmadi"); continue
        oz = {lid: (nom, belgi) for lid, nom, belgi in yil_ol('oz', y, ogoh)} if yn else {}
        ruk = {}
        for lid, nom, belgi in (yil_ol('ru', y, ogoh) if yn else []):
            kk = qonun_kalit(belgi)
            if kk: ruk[kk] = (lid, nom, belgi)
        for k in eski_y: del d['q'][k]
        for lid, nom, belgi in yn:
            rk = ruk.get(qonun_kalit(belgi) or '-'); sm = re.search(r'\d\d\.\d\d\.\d{4}', belgi)
            d['q'][str(lid)] = {'uz': lid, 'ru': rk[0] if rk else None, 'fy': y, 'sana': sm.group(0) if sm else f'01.01.{y}',
                                'nom': {'yn': nom, 'oz': oz.get(lid, (nom,))[0], 'ru': rk[1] if rk else None},
                                'belgi': {'yn': belgi, 'oz': oz.get(lid, (None, belgi))[1], 'ru': rk[2] if rk else None}}
        d['yil'][str(y)] = bs; n += 1
        json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
        print(f"qonunlar ro'yxati: {y}-yil — {len(yn)} ta", flush=True)
    d['toliq'] = all(str(y) in d['yil'] for y in ys)
    json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
    return d


def qonun_h(lid, v):
    return {'k': 'q' + str(lid), 'uz': v['uz'], 'ru': v.get('ru'), 'en': None, 'nom': {'yn': v['nom']['yn'], 'oz': v['nom'].get('oz') or v['nom']['yn'], 'ru': v['nom'].get('ru') or v['nom']['yn'], 'en': v['nom']['yn']},
            'belgi': {'yn': v['belgi']['yn'], 'oz': v['belgi'].get('oz') or v['belgi']['yn'], 'ru': v['belgi'].get('ru') or v['belgi']['yn']}, 'izoh': {}}


def qonun_sana(v):
    m = re.match(r'(\d\d)\.(\d\d)\.(\d{4})', v.get('sana') or ''); return (m.group(3), m.group(2), m.group(1)) if m else ('0000', '00', '00')


def royxat_sahifa(qd, holat):
    """qonun-royxat.html — har bir tilda: yillar bo'yicha, qidiruv bilan. Matni hali olinmagan qonun lex.uz ga olib boradi."""
    tart = sorted(qd['q'].items(), key=lambda kv: (qonun_sana(kv[1]), kv[1]['uz']), reverse=True)
    for til in TILLAR:
        mq = MQ[til]; m = M[til]; tk = '' if til == 'en' else til; kt = tk or 'yn'; mlang = {'': 'uz-Latn', 'oz': 'uz-Cyrl', 'ru': 'ru', 'en': 'uz-Latn'}[til]
        ich = ''; yil = None; bor = 0
        for lid, v in tart:
            y = qonun_sana(v)[0]
            if y != yil: ich += ('</ul></section>' if yil else '') + f'<section class="ql-y"><h2 class="mn-gh">{E(y)}</h2><ul class="ql-l">'; yil = y
            nom = v['nom'].get(kt) or v['nom']['yn']; belgi = v['belgi'].get(kt) or v['belgi']['yn']; k = 'q' + lid
            tayyor = bool(holat.get(k, {}).get(tk))
            if not tayyor and til != 'en' and holat.get(k, {}).get(''): tayyor = True; pref = '/'   # shu tilda matn yo'q (masalan, ruscha tarjima yo'q) — lotincha rasmiy matn
            else: pref = '/' if til == 'en' else ''
            if tayyor:   # bir sahifali (qisqa) qonun to'g'ri matnga ochiladi
                a = f'<a href="{pref}qonun-{k}.html">{E(nom)}</a>'; bor += 1
            else: a = f'<a href="https://lex.uz/{"ru" if (til == "ru" and v.get("ru")) else "uz"}/docs/{v["ru"] if (til == "ru" and v.get("ru")) else ("-" if mlang == "uz-Latn" else "") + str(v["uz"])}" target="_blank" rel="noopener">{E(nom)}</a>'
            ich += f'<li data-q="{E((nom + " " + belgi + " " + v["nom"]["yn"]).lower())}">{a}<span class="ql-b">{E(belgi)}</span></li>'
        ich += '</ul></section>' if yil else ''
        tana = (f'<label class="mn-iz-q"><span class="sr">{E(mq["izla"])}</span><input id="ql-q" type="search" autocomplete="off" placeholder="{E(mq["izla"])}"></label>'
                f'<p class="mn-yoq" id="ql-yoq" hidden>{E(m["yoq"])}</p><div class="ql" id="ql" lang="{mlang}" translate="no"><!--QM-->{ich}<!--/QM--></div><p class="mn-manba">{E(m["eslat"])}</p>')
        s = sahifa(qolip(til), mq['sar'] + ' | THE HISOBCHI', mq['tav'], mq['sar'], E(mq['lid']) + ' ' + E(mq['son'].format(n=len(tart))) + '.', tana, 'qonun-royxat.html', til)
        open(os.path.join(ILD, til, 'qonun-royxat.html'), 'w', encoding='utf-8', newline='\n').write(s)


def main():
    a = sys.argv[1:]; hammasi = '--hammasi' in a; boshi = time.time()
    faqat = [x for x in a[a.index('--faqat') + 1].split(',') if re.fullmatch(r'[a-z0-9-]{2,30}', x)] if '--faqat' in a else None
    manba = a[a.index('--manba') + 1] if '--manba' in a else None
    daqiqa = float(os.environ.get('QONUN_DAQIQA', '50'))   # shu vaqtdan keyin yangi qonun olinmaydi — qolgani keyingi ishga tushishda
    royxat = json.load(open(os.path.join(QP, 'royxat.json'), encoding='utf-8'))
    hp = os.path.join(QP, 'holat.json'); holat = json.load(open(hp, encoding='utf-8')) if os.path.exists(hp) else {}
    bugun = datetime.date.today().strftime('%d.%m.%Y'); xato = []; yangi = []; ogoh = []; qxato = []; qurinish = [0]
    qh = {til: hashlib.sha256((qolip(til) + QJS + YIGUV).encode('utf-8')).hexdigest()[:16] for til in TILLAR}   # qolip (sayt qobig'i, CSS/JS belgisi) o'zgarsa — sahifalar keshdan qayta yig'iladi
    MP = os.path.join(QP, 'matn'); os.makedirs(MP, exist_ok=True)

    def bitta(h0, til, qonun=False, tarmoq=True):
        """Bitta hujjatning bitta tili. Qaytaradi: 'yangi' | 'qayta' | 'ozgarmagan' | 'kutadi' | 'matnsiz' | 'xato'."""
        k = h0['k']; h = h0; url, _ = manzil(h, til); eski = holat.get(k, {}).get(til); kp = os.path.join(MP, f'{k}-{til or "yn"}.json.gz'); d = None; olindi = False
        try:
            if til == 'en' and h.get('en') and not hammasi and os.path.exists(kp) and kesh_oq(kp).get('en_yoq'):
                h = dict(h, en=None); url, _ = manzil(h, til)   # inglizcha tarjima avval ham ochilmagan: rasmiy o'zbekcha matn kuzatiladi
            if manba:
                fp = os.path.join(manba, f'{k}-{til or "yn"}.html')
                if os.path.exists(fp): d = lexoqi.ajrat(open(fp, encoding='utf-8', errors='ignore').read()); olindi = True; d['oq'] = lexoqi.NUSXA
                elif not os.path.exists(kp): return 'kutadi'
            elif tarmoq:
                kerak = hammasi or not eski or not os.path.exists(kp) or kesh_oq(kp).get('oq') != lexoqi.NUSXA
                if not kerak:   # avval faqat sahifa boshi: tahrir sanasi o'zgarmagan bo'lsa, og'ir matnni qayta olmaymiz
                    bosh = ol(url, 150000); mm = re.search(r'lx_date_selected stopProp">\s*(\d\d\.\d\d\.\d{4})', bosh); time.sleep(1.5)
                    kerak = (mm.group(1) if mm else '') != eski['tahrir']
                    eski['tek'] = bugun
                if kerak:
                    try: sah = ol(url)
                    except Exception:
                        if til != 'en' or not h.get('en'): raise
                        h = dict(h, en=None); url, _ = manzil(h, til); sah = ol(url)   # inglizcha tarjima ochilmadi — rasmiy o'zbekcha matn
                    time.sleep(3); d = lexoqi.ajrat(sah) if (not qonun or 'id="divCont"' in sah) else {'tahrir': '', 'qismlar': []}; olindi = True   # yangi qonunning matni lex.uz da hali yo'q bo'lishi mumkin
                    if til == 'en' and h.get('en') and lexoqi.sanoq(d)['modda'] < 5:   # inglizcha sahifa bo'sh yoki boshqacha — rasmiy o'zbekcha matn
                        h = dict(h, en=None); url, _ = manzil(h, til); sah = ol(url); time.sleep(3); d = lexoqi.ajrat(sah)
                    d['en_yoq'] = (til == 'en' and not h.get('en')); d['oq'] = lexoqi.NUSXA
            elif not eski or not os.path.exists(kp): return 'kutadi'
            if d is None:
                if eski and eski.get('qolip') == qh[til] and os.path.exists(os.path.join(ILD, til, f'qonun-{k}.html')): return 'ozgarmagan'
                d = kesh_oq(kp)
            if til == 'en' and d.get('en_yoq'): h = dict(h, en=None)
            sq = lexoqi.sanoq(d)
            if qonun:
                if not d['qismlar']:   # lex.uz da matni hali joylanmagan (yangi qabul qilingan) qonun — xato emas, keyinroq qayta ko'riladi
                    ogoh.append(f"{k}/{til or 'yn'}: lex.uz da matn hali yo'q"); return 'matnsiz'
            elif sq['modda'] < 5 or sq['bosh_modda'] > sq['modda'] * 0.2: raise ValueError(f"matn shubhali: {sq}")
            rq = [x[1] for x in d['qismlar'] if x[0] == 'm' and x[1]]; tk = sorted({r for r in rq if rq.count(r) > 1})
            if tk: ogoh.append(f"{k}/{til or 'yn'}: modda raqami takrorlangan — {', '.join(tk[:8])}")
            if olindi and eski and sq['modda'] < eski['modda'] * 0.97: raise ValueError(f"moddalar keskin kamaydi: {eski['modda']} → {sq['modda']}")
            sana = bugun if olindi or not eski else eski['olingan']
            fayllar, nm, ns = yigish(h, til, d, sana, h.get('izoh', {}), (holat.get(k, {}).get('') or {}).get('tahrir', ''), qonun=qonun)
            yoz(til, fayllar, k)
            if olindi: kesh_yoz(kp, d)
            if not eski:   # bu til endi paydo bo'ldi: boshqa tillardagi sahifalar keyingi safar qayta yig'ilib, til havolalari shu sahifaga to'g'rilanadi
                for t2, x2 in holat.get(k, {}).items(): x2['qolip'] = ''
            holat.setdefault(k, {})[til] = {'tahrir': d['tahrir'], 'olingan': sana, 'modda': nm, 'sahifa': ns, 'qolip': qh[til], 'tek': bugun if (olindi or not eski) else eski.get('tek', sana)}
            yangi.append(f"{k}/{til or 'yn'}: {'yangi matn' if olindi else 'qayta yig‘ildi'}, tahrir {d['tahrir'] or '—'}, {nm} modda, {ns} sahifa")
            print('+', yangi[-1], flush=True)   # jarayon jurnalda ko'rinib tursin
            return 'yangi' if olindi else 'qayta'
        except Exception as e:
            (qxato if qonun else xato).append(f"{k}/{til or 'yn'}: {str(e)[:140]}")   # bitta qonunning xatosi butun ishni «qizil» qilmaydi (pastda: ko'p bo'lsa — xato)
            p0 = os.path.join(ILD, til, f'qonun-{k}.html')
            if not qonun and not os.path.exists(p0):   # hali hech qachon olinmagan: Qonunchilik sahifasidagi havola bo'sh qolmasin — rasmiy manbaga yo'llovchi sahifa
                try:
                    m = M[til]; nom = h['nom'][til or 'yn']
                    open(p0, 'w', encoding='utf-8', newline='\n').write(sahifa(qolip(til), m['tolq'].format(nom=nom) + ' | THE HISOBCHI', m['tavsif'].format(nom=nom, t='—'), nom, '', f'<p class="qn-meta"><a href="{E(url)}" target="_blank" rel="noopener">{E(m["rasmiy"])}</a></p><p class="mn-manba">{E(m["eslat"])}</p>', f'qonun-{k}.html', til))
                except Exception as e2: xato.append(f"{k}/{til or 'yn'} (vaqtincha sahifa): {str(e2)[:100]}")
            return 'xato'

    # 1) Konstitutsiya va kodekslar — har safar, to'liq
    for h0 in royxat['hujjatlar']:
        if faqat and h0['k'] not in faqat: continue
        for til in TILLAR: bitta(h0, til)

    # 2) Qonunlar: ro'yxat (joriy yil — har safar, hammasi — oyda bir marta), so'ng matnlar — vaqt chegarasi ichida
    qd = None; qp = os.path.join(QP, 'qonunlar.json')
    if not faqat and '--qonunsiz' not in a:
        try:
            if manba: qd = json.load(open(qp, encoding='utf-8')) if os.path.exists(qp) else None
            else:   # ro'yxatga ko'pi bilan 20 daqiqa (yoki umumiy vaqtning qolgani): qolgan vaqt matnlarga
                qd = qonunlar_royxati(ogoh, min(time.time() + 20 * 60, boshi + daqiqa * 60), majbur='--royxat' in a)
                print(f"qonunlar ro'yxati: jami {len(qd['q'])} ta ({'hamma yillar' if qd.get('toliq') else 'hali hamma yillar emas'})", flush=True)
        except Exception as e:
            xato.append(f"qonunlar ro'yxati: {str(e)[:140]}"); qd = json.load(open(qp, encoding='utf-8')) if os.path.exists(qp) else None
    if qd:
        hl = {lid: qonun_h(lid, v) for lid, v in qd['q'].items()}
        # ro'yxatdan chiqqan (kuchini yo'qotgan) qonunlarning sahifalari va keshi olib tashlanadi
        for k in [k for k in holat if re.fullmatch(r'q\d+', k) and k[1:] not in hl]:
            for til in TILLAR:
                for f in glob.glob(os.path.join(ILD, til, f'qonun-{k}*')):
                    if re.fullmatch(rf'qonun-{k}(-\d+)?\.(html|json)', os.path.basename(f)): os.remove(f)
            for f in glob.glob(os.path.join(MP, f'{k}-*.json.gz')): os.remove(f)
            del holat[k]; print('- kuchini yoʻqotgan, olib tashlandi:', k, flush=True)
        juft = [(lid, til) for lid in hl for til in ('', 'oz', 'ru') if til != 'ru' or hl[lid]['ru']]
        # a) qolip o'zgargan bo'lsa — keshdan qayta yig'ish (tarmoqsiz, tez)
        for lid, til in juft:
            if holat.get('q' + lid, {}).get(til): bitta(hl[lid], til, qonun=True, tarmoq=False)
        if not manba:
            # b) hali olinmaganlar (yangilari oldin), c) eng uzoq tekshirilmaganlarning tahrir sanasi — vaqt tugaguncha
            def tk(x): t = holat.get('q' + x[0], {}).get(x[1], {}).get('tek', '01.01.2000'); return (t[6:], t[3:5], t[:2])
            yoq = sorted([x for x in juft if not holat.get('q' + x[0], {}).get(x[1])], key=lambda x: qonun_sana(qd['q'][x[0]]), reverse=True)
            bor = sorted([x for x in juft if holat.get('q' + x[0], {}).get(x[1]) and holat['q' + x[0]][x[1]].get('tek') != bugun], key=tk)
            ketma = 0
            for lid, til in yoq + bor:
                if time.time() - boshi > daqiqa * 60: print('vaqt chegarasi — qolgan qonunlar keyingi ishga tushishda', flush=True); break
                qurinish[0] += 1
                if bitta(hl[lid], til, qonun=True) == 'xato': ketma += 1
                else: ketma = 0
                if ketma >= 8: xato.append('qonunlar: ketma-ket 8 ta xato — lex.uz javob bermayapti, toʻxtatildi'); break
        else:
            for lid, til in juft: bitta(hl[lid], til, qonun=True)
        royxat_sahifa(qd, holat)
        qsoni = len(juft); qbor = sum(1 for lid, til in juft if holat.get('q' + lid, {}).get(til))
        print(f'qonunlar: {len(hl)} ta hujjat, matnlar {qbor}/{qsoni}', flush=True)

    tn = til_havola([h['k'] for h in royxat['hujjatlar']])
    if tn: print(f'til havolalari moslandi: {tn} sahifa')
    json.dump(holat, open(hp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)
    sitemap(holat)
    print('YANGILANDI:', len(yangi)); [print(' ', x) for x in yangi[:400]]
    print('OGOHLANTIRISH:', len(ogoh)); [print(' ', x) for x in ogoh]
    if len(qxato) > max(5, qurinish[0] * 0.1): xato.append(f"qonunlar: {len(qxato)} ta hujjat olinmadi ({qurinish[0]} urinishdan)")
    print('QONUN XATOLARI:', len(qxato)); [print(' ', x) for x in qxato[:60]]
    print('XATO:', len(xato)); [print(' ', x) for x in xato]
    if xato: sys.exit(1)


if __name__ == '__main__': main()

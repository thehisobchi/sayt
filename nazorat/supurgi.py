# Sahifa supurgichi (2026-12-26): saytning hamma sahifasini haqiqiy brauzerda ochib chiqadi va ikki turdagi xatoni qidiradi:
#   1) ekranga chiqib qolgan texnik so'zlar — «undefined», «ундефинед», «NaN», «null», «[object Object]»
#      (25.12.2026 da Rishton hokimligi kartasida «Қабул куни: ундефинед» chiqqan edi);
#   2) sahifa skriptining xatosi (pageerror).
# Har sahifada yopiq bo'limlar (<details>) ochiladi, Hududlar sahifasida 14 hududning hammasi bosib chiqiladi.
# Tashqi manzillarga so'rov yuborilmaydi (faqat mahalliy nusxa). Xato topilsa — chiqish kodi 1.
import asyncio, glob, os, re, sys
from playwright.async_api import async_playwright
ILD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(os.environ.get('SUPURGI_PORT', '8137'))
YOM = re.compile(r'\bundefined\b|ундефинед|\bNaN\b|\[object Object\]|(?<![\w.])null(?![\w.])|нулл|НаН')
OCH = "document.querySelectorAll('details').forEach(function(d){d.open=true}); document.body.innerText"
async def main():
    os.chdir(ILD)
    fl = sorted(glob.glob('*.html') + glob.glob('oz/*.html') + glob.glob('ru/*.html') + glob.glob('en/*.html'))
    fl = [f for f in fl if not os.path.basename(f).startswith(('google', 'yandex'))]
    srv = await asyncio.create_subprocess_exec(sys.executable, '-m', 'http.server', str(PORT), stdout=asyncio.subprocess.DEVNULL, stderr=asyncio.subprocess.DEVNULL)
    await asyncio.sleep(1.5); nat = []; sem = asyncio.Semaphore(6)
    try:
        async with async_playwright() as p:
            kw = {'args': ['--no-sandbox']}
            if os.path.exists('/usr/bin/google-chrome') and not os.environ.get('CI'): kw['executable_path'] = '/usr/bin/google-chrome'
            b = await p.chromium.launch(**kw)
            ctx = await b.new_context(viewport={'width': 1280, 'height': 900})
            await ctx.route(re.compile(r'^https?://(?!localhost)'), lambda r: r.abort())
            async def bir(f):
                async with sem:
                    pg = await ctx.new_page(); xato = []
                    pg.on('pageerror', lambda e: xato.append(str(e)[:160]))
                    try:
                        await pg.goto(f'http://localhost:{PORT}/{f}', wait_until='load', timeout=40000); await pg.wait_for_timeout(700)
                        t = await pg.evaluate(OCH)
                        if f.endswith('malumotnoma-hududlar.html'):
                            await pg.wait_for_selector('.hd-ch', timeout=15000)
                            for k in await pg.evaluate("[...document.querySelectorAll('.hd-ch')].map(e=>e.dataset.kod)"):
                                await pg.click(f'.hd-ch[data-kod="{k}"]'); await pg.wait_for_timeout(250); t += '\n' + await pg.evaluate(OCH)
                        m = [t[max(0, x.start() - 40):x.end() + 30].replace('\n', ' ') for x in YOM.finditer(t)][:3]
                        if m or xato: nat.append((f, m, xato[:2]))
                    except Exception as e: nat.append((f, [], ['OCHILMADI ' + str(e)[:100]]))
                    await pg.close()
            await asyncio.gather(*[bir(f) for f in fl])
            await b.close()
    finally:
        srv.terminate()
    print(f'Supurgi: {len(fl)} sahifa ochildi, muammoli: {len(nat)}')
    for f, m, x in sorted(nat)[:80]: print('XATO:', f, '|', m, '|', x)
    if len(fl) < 200: print('XATO: sahifalar juda kam topildi'); sys.exit(1)
    sys.exit(1 if nat else 0)
asyncio.run(main())

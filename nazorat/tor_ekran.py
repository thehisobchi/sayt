#!/usr/bin/env python3
"""Tor ekran nazoratchisi: sahifalar 320, 360 va 375 px li telefonda yonga siljimasligini haqiqiy brauzerda tekshiradi (29.12.2026).
Sabab: «Kirish» tugmasi qo'shilgach tepa qator tor telefonga sig'may, butun sahifa yonga siljigan edi. Brauzer yo'q kompyuterda jim o'tadi.
Ishlatish: python3 nazorat/tor_ekran.py   (tekshir.py uni o'zi chaqiradi)"""
import functools, glob, html, http.server, json, os, re, shutil, subprocess, sys, tempfile, threading

ILD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENLAR = (320, 360, 375)
NOMLAR = ['index', 'xizmatlar', 'biz-haqimizda', 'qidiruv', 'malumotnoma', 'qonunchilik', 'dasturlar', 'soliq-kalendari', 'vositalar', 'savollar']


def brauzer():
    for n in ('google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'):
        if shutil.which(n): return shutil.which(n)
    g = sorted(glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome')); return g[-1] if g else None


def sahifalar():
    r = [f'{t}{n}.html' for n in NOMLAR for t in ('', 'oz/', 'ru/', 'en/')]
    for q in ('idora-*', 'yopilgan-*', 'malumotnoma-*', '*kalkulyator*'):   # har qolipdan namuna
        r += [f'{t}{os.path.basename(f)}' for t in ('', 'ru/') for f in sorted(glob.glob(os.path.join(ILD, q + '.html')))[:2]]
    return [x for x in dict.fromkeys(r) if os.path.exists(os.path.join(ILD, x)) and 'http-equiv="refresh"' not in open(os.path.join(ILD, x), encoding='utf-8').read(3000)]


def tekshir():
    b = brauzer()
    if not b: return None, 0
    P = sahifalar()
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path != '/__tor': return super().do_GET()
            t = ('<!doctype html><meta charset=utf-8><body><pre id=n>KUTILMOQDA</pre><script>const P=%s,E=%s,R=[];(async()=>{for(const u of P){const f=document.createElement("iframe");f.style.cssText="border:0;height:740px;width:375px";document.body.append(f);'
                 'await new Promise(o=>{f.onload=o;f.src="/"+u;setTimeout(o,8000)});await new Promise(o=>setTimeout(o,150));for(const w of E){f.style.width=w+"px";try{const d=f.contentDocument.documentElement;d.getBoundingClientRect();if(d.scrollWidth>w+1)R.push([u,w,d.scrollWidth])}catch(e){R.push([u,w,-1])}}f.remove()}'
                 'n.textContent="TAYYOR"+JSON.stringify(R)})()</script>' % (json.dumps(P), json.dumps(ENLAR))).encode()
            self.send_response(200); self.send_header('content-type', 'text/html; charset=utf-8'); self.send_header('content-length', str(len(t))); self.end_headers(); self.wfile.write(t)
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ILD)); threading.Thread(target=s.serve_forever, daemon=True).start()
    try:
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
            o = subprocess.run([b, '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', '--no-proxy-server', '--user-data-dir=' + d, '--virtual-time-budget=600000', '--dump-dom', f'http://127.0.0.1:{s.server_port}/__tor'], capture_output=True, text=True, timeout=240).stdout
    except Exception: return None, len(P)
    finally: s.shutdown()
    m = re.search(r'<pre id="n">TAYYOR(.*?)</pre>', o, re.S)
    return (json.loads(html.unescape(m.group(1))) if m else None), len(P)


if __name__ == '__main__':
    r, n = tekshir()
    print('brauzer natija bermadi (oʻtkazib yuborildi)' if r is None else f'{n} sahifa, {len(ENLAR)} xil en; yonga siljiydigani: {len(r)}')
    for x in r or []: print('XATO:', *x)
    sys.exit(1 if r else 0)

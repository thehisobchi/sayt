// THE HISOBCHI — mustaqil kuzatuv (kompyuter va Claude'siz ishlaydi, Cloudflare cron ichida).
// 1) saytKuzat — har soatda asosiy sahifalar ochilishini tekshiradi. Ketma-ket 2 marta xato bo'lsa egaga
//    "sayt ishlamayapti" xabari, tiklanganda "sayt tiklandi" xabari boradi (har soatda takror yozmaydi).
// 2) nazoratKuzat — kuniga bir marta GitHub'dagi "Sayt nazoratchisi" (nazorat.yml) oxirgi natijasini o'qiydi;
//    xato bilan tugagan bo'lsa egaga havola bilan xabar beradi (bitta natija haqida bir marta).
// Holat sozlama jadvalida: kuz_sayt, kuz_gh. Maxfiy kalit kerak emas: sayt va ombor ochiq.
export const KUZ_SAHIFALAR = ['/', '/ru/', '/kalendar.html', '/oylik-kalkulyator.html', '/ariza.html'];
export const KUZ_OMBOR = 'thehisobchi/sayt';

async function ol(db, k) { const r = await db.prepare('SELECT v FROM sozlama WHERE k = ?').bind(k).first().catch(() => null); try { return r ? JSON.parse(r.v) : null; } catch (e) { return null; } }
async function yoz(db, k, v) { await db.prepare('INSERT INTO sozlama (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(k, JSON.stringify(v)).run(); }

async function sahifaOchiladimi(url) {
  try {
    const r = await fetch(url, { headers: { 'user-agent': 'THE-HISOBCHI-kuzatuv/1', 'cache-control': 'no-cache' }, redirect: 'follow', cf: { cacheTtl: 0 } });
    if (r.status !== 200) return 'HTTP ' + r.status;
    const t = await r.text();
    return t.includes('THE HISOBCHI') ? null : 'mazmun noto‘g‘ri';
  } catch (e) { return 'ulanib bo‘lmadi'; }
}

export async function saytKuzat(db, sayt, xabar) {
  await db.prepare('CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)').run();
  const xatolar = [];
  for (const y of KUZ_SAHIFALAR) { const x = await sahifaOchiladimi(sayt + y); if (x) xatolar.push(y + ' — ' + x); }
  const h = (await ol(db, 'kuz_sayt')) || { ketma: 0, ogoh: false };
  if (xatolar.length) {
    h.ketma++;
    if (h.ketma >= 2 && !h.ogoh) { await xabar('⚠️ Sayt kuzatuvi: ' + sayt + ' da muammo (2 soat ketma-ket):\n' + xatolar.join('\n')); h.ogoh = true; }
  } else {
    if (h.ogoh) await xabar('✅ Sayt tiklandi: hamma sahifalar ochilyapti.');
    h.ketma = 0; h.ogoh = false;
  }
  h.oxirgi = xatolar; await yoz(db, 'kuz_sayt', h);
  return { xatolar, ketma: h.ketma, ogoh: h.ogoh };
}

export async function nazoratKuzat(db, xabar) {
  await db.prepare('CREATE TABLE IF NOT EXISTS sozlama (k TEXT PRIMARY KEY, v TEXT)').run();
  let j;
  try {
    const r = await fetch(`https://api.github.com/repos/${KUZ_OMBOR}/actions/workflows/nazorat.yml/runs?per_page=1&status=completed`, { headers: { 'user-agent': 'THE-HISOBCHI-kuzatuv/1', accept: 'application/vnd.github+json' } });
    if (!r.ok) return { xato: 'github ' + r.status };
    j = await r.json();
  } catch (e) { return { xato: 'github ulanmadi' }; }
  const run = j && j.workflow_runs && j.workflow_runs[0]; if (!run) return { yoq: true };
  const h = (await ol(db, 'kuz_gh')) || {};
  if (run.conclusion === 'failure' && h.id !== run.id) {
    await xabar('⚠️ Sayt nazoratchisi xato topdi (GitHub).\nBatafsil: ' + run.html_url);
    await yoz(db, 'kuz_gh', { id: run.id, natija: run.conclusion });
    return { ogoh: true, id: run.id };
  }
  if (h.id !== run.id) await yoz(db, 'kuz_gh', { id: run.id, natija: run.conclusion });
  return { natija: run.conclusion, id: run.id };
}

// THE HISOBCHI — zaxira yöl (2026-12-17). Ba'zi internet provayderlari api.thehisobchi.uz ga ulanişni uzib qöyganda
// sayt va TH dasturlari şu manzil orqali işlaydi: sörov özgarmasdan asosiy serverga uzatiladi, javob ham özgarmasdan qaytadi.
// Bu yerda heç narsa saqlanmaydi va yozilmaydi.
export const config = { runtime: 'edge' };
const ASOSIY = 'https://api.thehisobchi.uz';
const OTADI = ['authorization', 'content-type', 'accept', 'accept-language', 'user-agent', 'x-telegram-bot-api-secret-token'];
export default async function (req) {
  const u = new URL(req.url);
  const yol = (u.searchParams.get('yol') || '/').replace(/^\/*/, '/');
  u.searchParams.delete('yol');
  if (!/^\/[A-Za-z0-9/_.-]*$/.test(yol)) return new Response('{"xato":"yol"}', { status: 400, headers: { 'content-type': 'application/json' } });
  const h = new Headers();
  for (const k of OTADI) { const v = req.headers.get(k); if (v) h.set(k, v); }
  const ip = req.headers.get('x-real-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  if (ip) h.set('x-th-mijoz-ip', ip);
  h.set('x-th-zaxira', 'vercel');
  const qs = u.searchParams.toString();
  const r = await fetch(ASOSIY + yol + (qs ? '?' + qs : ''), { method: req.method, headers: h, body: ['GET', 'HEAD'].includes(req.method) ? undefined : await req.arrayBuffer(), redirect: 'manual' });
  const jh = new Headers(r.headers); jh.delete('set-cookie');
  return new Response(r.body, { status: r.status, headers: jh });
}

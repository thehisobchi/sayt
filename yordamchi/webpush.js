// Web Push (telefon va kompyuterga bildirişnoma) — Cloudflare Worker'da tashqi kutubxonasiz.
// VAPID kaliti birinchi marta o'zi yaratiladi va bazada (sozlama: vapid) saqlanadi — qo'lda maxfiy kalit kiritiş shart emas.
// Shifrlash: RFC 8291 (aes128gcm), imzo: RFC 8292 (VAPID, ES256).
const enc = new TextEncoder();
export const b64u = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const ub64 = (s) => { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); };
const birlash = (...a) => { const n = a.reduce((s, x) => s + x.length, 0), r = new Uint8Array(n); let i = 0; for (const x of a) { r.set(x, i); i += x.length; } return r; };
async function hmac(kalit, malumot) { const k = await crypto.subtle.importKey('raw', kalit, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return new Uint8Array(await crypto.subtle.sign('HMAC', k, malumot)); }

export async function vapidOl(db) {
  const v = await db.prepare("SELECT v FROM sozlama WHERE k = 'vapid'").first();
  if (v && v.v) return JSON.parse(v.v);
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const yangi = { jwk: await crypto.subtle.exportKey('jwk', kp.privateKey), ochiq: b64u(await crypto.subtle.exportKey('raw', kp.publicKey)) };
  await db.prepare("INSERT INTO sozlama (k, v) VALUES ('vapid', ?) ON CONFLICT(k) DO NOTHING").bind(JSON.stringify(yangi)).run();
  const qayta = await db.prepare("SELECT v FROM sozlama WHERE k = 'vapid'").first();   // bir vaqtda ikki so'rov bo'lsa ham bitta kalit qoladi
  return JSON.parse(qayta.v);
}

async function vapidSarlavha(vapid, endpoint, sub) {
  const aud = new URL(endpoint).origin;
  const h = b64u(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const p = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub })));
  const k = await crypto.subtle.importKey('jwk', vapid.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const imzo = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, enc.encode(`${h}.${p}`));
  return `vapid t=${h}.${p}.${b64u(imzo)}, k=${vapid.ochiq}`;
}

// RFC 8291: xabarni qabul qiluvchining ochiq kaliti (p256dh) va auth siri bilan shifrlash
export async function shifrla(matn, p256dh, auth, sinov) {
  const uaOchiq = ub64(p256dh), authSir = ub64(auth);
  const as = sinov && sinov.as ? sinov.as : await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asOchiq = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const uaKalit = await crypto.subtle.importKey('raw', uaOchiq, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKalit }, as.privateKey, 256));
  const prkKey = await hmac(authSir, ecdh);
  const ikm = await hmac(prkKey, birlash(enc.encode('WebPush: info\0'), uaOchiq, asOchiq, new Uint8Array([1])));
  const salt = sinov && sinov.salt ? sinov.salt : crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, birlash(enc.encode('Content-Encoding: aes128gcm\0'), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, birlash(enc.encode('Content-Encoding: nonce\0'), new Uint8Array([1])))).slice(0, 12);
  const k = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const shifr = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, k, birlash(enc.encode(matn), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]);   // 4096
  return birlash(salt, rs, new Uint8Array([asOchiq.length]), asOchiq, shifr);
}

// Bitta obunaga yuboriş. Qaytaradi: 'ok' | 'eskirgan' (obunani öçiriş kerak) | 'xato'
export async function pushYubor(vapid, obuna, malumot, sub = 'mailto:thehisobchi@gmail.com') {
  try {
    const tana = await shifrla(JSON.stringify(malumot), obuna.p256dh, obuna.auth);
    const r = await fetch(obuna.endpoint, { method: 'POST', headers: { Authorization: await vapidSarlavha(vapid, obuna.endpoint, sub), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high' }, body: tana });
    if (r.status === 404 || r.status === 410) return 'eskirgan';
    return r.ok ? 'ok' : 'xato';
  } catch (e) { return 'xato'; }
}

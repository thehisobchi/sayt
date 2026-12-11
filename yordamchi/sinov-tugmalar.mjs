// Ko'p tugmali post sinovi (mahkamlanadigan post uchun)
import { ktTekshir, tugmalarTekshir } from './kontent.js';
const ok = []; const tek = (n, v) => ok.push([n, !!v]);
const asos = { id: 'mahkam-uz', kun: '2026-12-12', soat: '12:00', til: 'uz', matn: '<b>Sinov</b> matni yetarlicha uzun bo‘lishi kerak.' };
const T = [[{ matn: 'Saytni oçiş', havola: 'https://thehisobchi.uz/' }], [{ matn: 'Kalendar', havola: 'https://thehisobchi.uz/kalendar.html' }, { matn: 'Bot', havola: 'https://t.me/TheHisobchiBot' }]];
tek('To‘g‘ri tugmalar qabul qilinadi', tugmalarTekshir(T) && ktTekshir({ ...asos, tugmalar: T }) === '');
tek('Begona domen rad etiladi', ktTekshir({ ...asos, tugmalar: [[{ matn: 'X', havola: 'https://evil.com' }]] }) === 'tugmalar');
tek('Qatorda 3 ta tugma rad etiladi', !tugmalarTekshir([[T[1][0], T[1][0], T[1][0]]]));
tek('7 qator rad etiladi', !tugmalarTekshir(Array(7).fill([T[0][0]])));
tek('Uzun matn rad etiladi', !tugmalarTekshir([[{ matn: 'a'.repeat(41), havola: 'https://thehisobchi.uz/' }]]));
let y = 0; for (const [n, v] of ok) { console.log((v ? '✓ ' : '✗ ') + n); if (v) y++; }
console.log(`${y}/${ok.length}`); if (y !== ok.length) process.exit(1);

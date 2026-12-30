/* Xavfsizlik (2026-12-18): kabinet, boshqaruv va operator sahifalari begona sayt ichida (iframe) oçilmaydi — yaşirin bosiş (clickjacking) hujumidan himoya.
   Telegram mini-ilovasi (web.telegram.org) istisno. */
(function () { try { if (window.top === window.self) return; var tg = /tgWebApp/.test(location.hash + location.search) || /(^|\.)telegram\.org$/.test((location.ancestorOrigins && location.ancestorOrigins[0] || document.referrer || '').replace(/^https?:\/\/([^\/:]+).*$/, '$1'));
  if (tg) return; document.documentElement.style.display = 'none'; try { window.top.location = window.location.href; } catch (e) {} } catch (e) {} })();
/* THE HISOBCHI sayti: mutaxassislar boshqaruvi (boshqaruv.html) — faqat sayt egasi uchun. sayt.js dan OLDIN ulanadi. */
(function () {
  'use strict';
  var K = document.getElementById('boshqaruv'), Y = (window.TH_HAMKOR || {}).yonalish || {};
  if (!K) return;
  var royxat = null, men = null, bolim = 'kutmoqda', izla = '', ochirKut = 0, toxtatKut = 0, xabar = '', cheklov = '';
  function til() { return /^(ru|en)$/.test(document.documentElement.lang) ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function belgi() { try { return localStorage.getItem('thKab') || ''; } catch (e) { return ''; } }
  function sor(yol, tana) {
    var o = { method: tana ? 'POST' : 'GET', headers: {} }; if (tana) { o.headers['content-type'] = 'application/json'; o.body = JSON.stringify(tana); }
    if (belgi()) o.headers.authorization = 'Bearer ' + belgi();
    return window.thSor(yol, o).then(function (r) { return r.json().then(function (j) { j._kod = r.status; return j; }); });
  }
  var BOLIM = [['kutmoqda', 'Kutmoqda', 'Ожидают'], ['tasdiq', 'Tasdiqlangan', 'Подтверждённые'], ['toxtatilgan', 'Töxtatilgan', 'Приостановленные'], ['rad', 'Rad etilgan', 'Отклонённые'], ['hammasi', 'Hammasi', 'Все']];
  function yuklash() { sor('/admin/arizalar').then(function (j) { if (j._kod === 401) return chiqar('kirilmagan'); if (j._kod === 403) return chiqar('ruxsat'); royxat = (j.arizalar || []).filter(function (a) { return !men || a.id !== men.id; }); chiz(); }).catch(function () { xabar = 'tarmoq'; chiz(); }); }
  function chiqar(sabab) { cheklov = sabab; K.textContent = ''; var q = el('div', 'qut');
    if (sabab === 'kirilmagan') { q.appendChild(el('p', 'eslat', 'Bu sahifani oçiş uçun kabinetga kiring.', 'Чтобы открыть эту страницу, войдите в кабинет.')); var a = el('a', 'tugma asosiy', 'Kabinetga kiriş', 'Войти в кабинет'); a.href = 'kabinet.html'; q.appendChild(a); }
    else q.appendChild(el('p', 'eslat', 'Bu sahifa faqat sayt egasi va THE HISOBCHI xodimlari uçun.', 'Эта страница только для владельца сайта и сотрудников THE HISOBCHI.'));
    K.appendChild(q); }
  function mos(a) {
    if (bolim !== 'hammasi' && a.holat !== bolim) return false;
    if (!izla) return true;
    var s = [a.nom, a.tur, a.shahar, a.telefon, a.tg_user, a.email, a.tavsif].join(' ').toLowerCase();
    return s.indexOf(izla) >= 0;
  }
  function qator(a) {
    var r = el('div', 'ariza'), c = el('div', 'kt');
    if (a.elon_rasm && window.thElonRasmQoy) {   // e'londagi rasm: nomaqbul bo'lsa bir tugma bilan olinadi, e'lonning o'zi qoladi
      var rq = el('div', 'er-qator'), ra = el('div', 'kq-av'); window.thElonRasmQoy(ra, a.elon_rasm); var ro = el('button', 'kich xavf-ch', 'Rasmni olib taşlaş', 'Убрать фото'); ro.type = 'button';
      ro.addEventListener('click', function () { ro.disabled = true; sor('/admin/rasm-ochir', { id: a.id }).then(function (j) { if (j.ok) a.elon_rasm = ''; else xabar = 'xato'; chiz(); }).catch(function () { xabar = 'tarmoq'; chiz(); }); });
      rq.appendChild(ra); rq.appendChild(ro); c.appendChild(rq);
    }
    c.appendChild(el('b', '', a.nom || '—'));
    c.appendChild(el('div', 'ks', [a.tur, a.shahar, a.telefon, a.tg_user ? '@' + a.tg_user : (a.email || '')].filter(Boolean).join(' · ')));
    if (a.tavsif) c.appendChild(el('div', 'ks', a.tavsif));
    var xz = (a.xizmatlar || []).filter(function (k) { return Y[k]; });
    c.appendChild(el('div', 'ks', xz.map(function (k) { return Y[k].nom; }).join(', '), xz.map(function (k) { return Y[k].nom_ru; }).join(', ')));
    var izl = a.izohlar || {}; xz.forEach(function (k) { if (izl[k]) { var d = el('div', 'ks aiz'); d.appendChild(el('b', '', Y[k].nom + ': ', Y[k].nom_ru + ': ')); d.appendChild(document.createTextNode(izl[k])); c.appendChild(d); } });
    if (a.holat === 'toxtatilgan' && a.toxtat_izoh) c.appendChild(el('div', 'ks asab', 'Izoh (faqat sizga körinadi): ' + a.toxtat_izoh, 'Заметка (видна только вам): ' + a.toxtat_izoh));
    if (a.sabab && a.holat !== 'tasdiq' && a.holat !== 'toxtatilgan') c.appendChild(el('div', 'ks asab', 'Sabab: ' + a.sabab, 'Причина: ' + a.sabab));
    if (a.shikoyatlar && a.shikoyatlar.length) { var sk = el('div', 'ks ashk'); sk.appendChild(el('b', '', '⚠️ Şikoyatlar: ' + a.shikoyatlar.length, '⚠️ Жалобы: ' + a.shikoyatlar.length)); a.shikoyatlar.slice(0, 5).forEach(function (x) { sk.appendChild(el('div', '', String(x.vaqt || '').slice(0, 10) + ' — ' + x.tur + (x.izoh ? ': «' + x.izoh + '»' : ''))); }); c.appendChild(sk); }
    var hol = { kutmoqda: ['Kutmoqda', 'Ожидает'], tasdiq: ['Tasdiqlangan', 'Подтверждён'], toxtatilgan: ['Töxtatilgan', 'Приостановлен'], rad: ['Rad etilgan', 'Отклонён'] }[a.holat] || ['—', '—'];
    var bel = el('div', 'abel'); bel.appendChild(el('span', a.holat === 'tasdiq' ? 'ok' : 'yoq', hol[0], hol[1])); if (!a.telegram) bel.appendChild(el('span', 'yoq', 'Telegram tasdiqlanmagan', 'Telegram не подтверждён')); c.appendChild(bel);
    var t = el('div', 'atug');
    if (ochirKut === a.id) {
      t.appendChild(el('span', 'osor', 'Butunlay öçirilsinmi? Qaytarib bölmaydi.', 'Удалить навсегда? Восстановить нельзя.'));
      var ha = el('button', 'kich xavf', 'Ha, öçiriş', 'Да, удалить'), yoq = el('button', 'kich', 'Yöq', 'Нет'); ha.type = yoq.type = 'button';
      ha.addEventListener('click', function () { ha.disabled = true; sor('/admin/ochir', { id: a.id }).then(function (j) { ochirKut = 0; if (j.ok) royxat = royxat.filter(function (x) { return x.id !== a.id; }); else xabar = 'xato'; chiz(); }).catch(function () { xabar = 'tarmoq'; chiz(); }); });
      yoq.addEventListener('click', function () { ochirKut = 0; chiz(); });
      t.appendChild(ha); t.appendChild(yoq); r.appendChild(c); r.appendChild(t); return r;
    }
    function holat(amal, izoh, b) { if (b) b.disabled = true; return sor('/admin/holat', { id: a.id, amal: amal, izoh: izoh || '' }).then(function (j) { toxtatKut = 0; if (j.ok) { a.holat = amal === 'toxtat' ? 'toxtatilgan' : 'tasdiq'; a.toxtat_izoh = amal === 'toxtat' ? (izoh || '') : ''; if (amal === 'tikla') a.shikoyatlar = []; } else xabar = 'xato'; chiz(); }).catch(function () { xabar = 'tarmoq'; chiz(); }); }
    if (toxtatKut === a.id) {   // to'xtatishdan oldin: ixtiyoriy izoh (hamkorga körinmaydi)
      t.appendChild(el('span', 'osor', 'Vaqtinça töxtatilsinmi? E’lon saytdan yaşirinadi, ma’lumot va balans saqlanadi.', 'Приостановить? Объявление скроется с сайта, данные и баланс сохранятся.'));
      var iz = document.createElement('input'); iz.type = 'text'; iz.className = 'toxtat-izoh'; iz.maxLength = 300; iz.placeholder = til() === 'ru' ? 'Причина — видна только вам (необязательно)' : 'Sabab — faqat sizga körinadi (ixtiyoriy)';
      var tx = el('button', 'kich xavf', 'Töxtatiş', 'Приостановить'), bk = el('button', 'kich', 'Bekor qiliş', 'Отмена'); tx.type = bk.type = 'button';
      tx.addEventListener('click', function () { holat('toxtat', iz.value, tx); });
      bk.addEventListener('click', function () { toxtatKut = 0; chiz(); });
      t.appendChild(iz); t.appendChild(tx); t.appendChild(bk); r.appendChild(c); r.appendChild(t); setTimeout(function () { iz.focus(); }, 0); return r;
    }
    function kat(uz, ru, kalit) { var l = el('label', 'akat'), i = document.createElement('input'); i.type = 'checkbox'; i.checked = !!a[kalit]; i.addEventListener('change', function () { a[kalit] = i.checked; if (a.holat === 'tasdiq') qaror('tasdiq'); }); l.appendChild(i); l.appendChild(el('span', '', uz, ru)); return l; }
    function qaror(q, toz) { return sor('/admin/qaror', { id: a.id, qaror: q, tek: a.tek, yuqori: a.yuqori, shikoyatTozala: !!toz }).then(function (j) { if (j.ok) { a.holat = q; chiz(); } else { xabar = 'xato'; chiz(); } }).catch(function () { xabar = 'tarmoq'; chiz(); }); }
    function tug(uz, ru, cls, f) { var b = el('button', 'kich ' + cls, uz, ru); b.type = 'button'; b.addEventListener('click', f); return b; }
    t.appendChild(kat('Tekşirilgan', 'Проверен', 'tek')); t.appendChild(kat('Yuqori örin', 'Верхнее место', 'yuqori'));
    if (a.holat === 'tasdiq') t.appendChild(tug('Töxtatib turiş', 'Приостановить', '', function () { toxtatKut = a.id; ochirKut = 0; chiz(); }));
    if (a.holat === 'toxtatilgan') t.appendChild(tug('Qayta tiklaş', 'Восстановить', 't2', function (e) { holat('tikla', '', e.currentTarget); }));
    else if (a.holat !== 'tasdiq') t.appendChild(tug('Tasdiqlaş', 'Подтвердить', 't2', function () { qaror('tasdiq', true); if (a.shikoyatlar) a.shikoyatlar = []; }));
    if (a.holat !== 'rad') t.appendChild(tug('Rad etiş', 'Отклонить', '', function () { qaror('rad'); }));
    t.appendChild(tug('Öçiriş', 'Удалить', 'xavf-ch', function () { ochirKut = a.id; toxtatKut = 0; chiz(); }));
    r.appendChild(c); r.appendChild(t); return r;
  }
  function chiz() {
    if (cheklov) return chiqar(cheklov);
    K.textContent = '';
    K.appendChild(el('h1', '', 'Mutaxassislar', 'Специалисты'));
    if (xabar) { K.appendChild(el('p', 'xabar', xabar === 'tarmoq' ? 'Serverga ulanib bölmadi. Qayta urinib köring.' : 'Amal bajarilmadi. Sahifani yangilab, qayta urinib köring.', xabar === 'tarmoq' ? 'Не удалось подключиться к серверу. Попробуйте ещё раз.' : 'Действие не выполнено. Обновите страницу и попробуйте снова.')); xabar = ''; }
    if (!royxat) { K.appendChild(el('p', 'eslat', 'Yuklanmoqda…', 'Загрузка…')); return; }
    var bt = el('div', 'btab');
    BOLIM.forEach(function (b) {
      var n = royxat.filter(function (a) { return b[0] === 'hammasi' || a.holat === b[0]; }).length;
      var x = el('button', 'bt' + (bolim === b[0] ? ' faol' : '')); x.type = 'button';
      x.appendChild(el('span', '', b[1], b[2])); x.appendChild(el('span', 'son', String(n)));
      x.addEventListener('click', function () { bolim = b[0]; ochirKut = 0; chiz(); }); bt.appendChild(x);
    });
    K.appendChild(bt);
    var iz = document.createElement('input'); iz.type = 'search'; iz.className = 'bizla'; iz.value = izla;
    iz.placeholder = til() === 'ru' ? 'Поиск: имя, телефон, @telegram' : 'Qidiruv: nom, telefon, @telegram';
    iz.setAttribute('data-ph-uz', 'Qidiruv: nom, telefon, @telegram'); iz.setAttribute('data-ph-ru', 'Поиск: имя, телефон, @telegram');
    iz.addEventListener('input', function () { izla = iz.value.trim().toLowerCase().replace(/^@/, ''); var p = K.querySelector('.qut'); if (p) p.replaceWith(ruyxat()); });
    K.appendChild(iz); K.appendChild(ruyxat());
  }
  function ruyxat() {
    var q = el('div', 'qut'), m = royxat.filter(mos);
    if (!m.length) q.appendChild(el('p', 'eslat', izla ? 'Hech narsa topilmadi.' : 'Bu bölimda hozirça heç kim yöq.', izla ? 'Ничего не найдено.' : 'В этом разделе пока никого нет.'));
    m.forEach(function (a) { q.appendChild(qator(a)); });
    return q;
  }
  window.thKabChiz = chiz;
  chiz();
  if (!belgi()) chiqar('kirilmagan');
  else sor('/men').then(function (j) { if (!j.men) return chiqar('kirilmagan'); men = j.men; var rx = men.xodim || []; if (!men.egasi && !rx.length) return chiqar('ruxsat'); if (men.egasi || rx.indexOf('karta') >= 0) yuklash(); else { K.textContent = ''; } }).catch(function () { xabar = 'tarmoq'; chiz(); });
})();

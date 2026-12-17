/* THE HISOBCHI hisobi (2026-12-17): kabinetdagi «Dasturlarim va qurilmalar» bo'limi va dasturni hisobga ulash.
   Dastur (THIjara, THTax…) foydalanuvçini kabinet.html?ulash=KOD ga yuboradi; foydalanuvçi kirgan bo'lsa «Ruxsat beriş»ni bosadi.
   Matnlar sayt yozuvida (yangi alifbo), sayt.js boşqa yozuvga ögiradi. */
(function () {
  'use strict';
  var K = document.getElementById('kabinet'); if (!K) return;
  var U = document.createElement('div'); U.id = 'kab-ulash'; K.parentNode.insertBefore(U, K);
  var J = document.createElement('div'); J.id = 'kab-hisob'; K.parentNode.insertBefore(J, K.nextSibling);
  var KOD = (function () { var m = /[?&]ulash=([A-Za-z0-9-]{9})/.exec(location.search); return m ? m[1].toUpperCase() : ''; })();
  var D = null, M = null, natija = '', band = false, oxirgi = null;
  function til() { return document.documentElement.lang === 'ru' ? 'ru' : 'uz'; }
  function el(tag, cls, uz, ru) { var e = document.createElement(tag); if (cls) e.className = cls; if (uz != null) { e.textContent = til() === 'ru' && ru != null ? ru : uz; if (ru != null) { e.setAttribute('data-uz', uz); e.setAttribute('data-ru', ru); } } return e; }
  function belgi() { try { return localStorage.getItem('thKab') || ''; } catch (e) { return ''; } }
  function sor(yol, tana) {
    var o = { method: tana ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + belgi() } }; if (tana) { o.headers['content-type'] = 'application/json'; o.body = JSON.stringify(tana); }
    return window.thSor(yol, o).then(function (r) { return r.json().then(function (j) { j._kod = r.status; return j; }); });
  }
  function vaqt(s) { if (!s) return ''; var d = new Date(s * 1000); return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + d.getFullYear(); }
  function tugma(cls, uz, ru, f) { var b = el('button', cls, uz, ru); b.type = 'button'; b.disabled = band; b.addEventListener('click', f); return b; }

  function yukla() {
    var b = belgi(); oxirgi = b;
    if (!b) { D = null; M = null; chiz(); return; }
    sor('/hisob/qurilmalar').then(function (j) { D = j._kod === 200 ? j : null; chiz(); }).catch(function () {});
    if (KOD && !natija) sor('/hisob/qurilma/malumot?kod=' + encodeURIComponent(KOD)).then(function (j) { M = j._kod === 200 ? j : { xato: j.xato || 'kod' }; chiz(); }).catch(function () {});
  }
  setInterval(function () { if (belgi() !== oxirgi) yukla(); }, 1500);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && belgi()) yukla(); });

  function ulashChiz() {
    U.textContent = ''; if (!KOD) return;
    var q = el('div', 'qut hs-ulash');
    if (natija === 'tasdiq') {
      q.appendChild(el('h2', '', '✓ Dastur hisobingizga ulandi', '✓ Программа подключена к вашему аккаунту'));
      q.appendChild(el('p', 'hy-izoh', 'Endi dasturga qayting — u özi davom etadi. Bu sahifani yopişingiz mumkin.', 'Вернитесь в программу — она продолжит сама. Эту страницу можно закрыть.'));
    } else if (natija === 'rad') {
      q.appendChild(el('h2', '', 'Ulaş rad etildi', 'Подключение отклонено'));
      q.appendChild(el('p', 'hy-izoh', 'Dastur hisobingizga ulanmadi.', 'Программа не подключена к аккаунту.'));
    } else if (!belgi()) {
      q.appendChild(el('h2', '', 'Dasturni hisobingizga ulaş', 'Подключение программы к аккаунту'));
      q.appendChild(el('p', 'hy-izoh', 'Davom etiş uçun pastda Google yoki Telegram orqali kiring. Hisobingiz bölmasa, özi oçiladi.', 'Чтобы продолжить, войдите ниже через Google или Telegram. Если аккаунта нет — он создастся сам.'));
    } else if (!M) {
      q.appendChild(el('p', 'hy-izoh', 'Tekşirilmoqda…', 'Проверяем…'));
    } else if (M.xato) {
      q.appendChild(el('h2', '', 'Kod eskirgan yoki notöğri', 'Код устарел или неверен'));
      q.appendChild(el('p', 'hy-izoh', 'Dasturda «Hisobga kiriş»ni qayta bosing — yangi kod beriladi. Kod 10 daqiqa amal qiladi.', 'Нажмите в программе «Войти в аккаунт» ещё раз — будет выдан новый код. Код действует 10 минут.'));
    } else {
      q.appendChild(el('h2', '', M.dastur_nom + ' hisobingizga ulanmoqda', M.dastur_nom + ' подключается к вашему аккаунту'));
      var p = el('p', 'hy-izoh hs-kod'), pn = document.createElement('span'); pn.textContent = '«' + M.nom + '» — '; p.appendChild(pn); p.appendChild(el('span', '', 'dasturdagi kod: ', 'код в программе: '));
      var kb = document.createElement('b'); kb.textContent = KOD; kb.setAttribute('data-asl', ''); p.appendChild(kb); q.appendChild(p);
      q.appendChild(el('p', 'hy-izoh', 'Kod dasturdagi bilan bir xil bölsa va dasturni özingiz oçgan bölsangiz, ruxsat bering. Dasturga faqat hisobingiz nomi beriladi — mijozlaringiz va hujjatlaringiz qurilmaning özida qoladi.', 'Разрешайте, только если код совпадает и программу открыли вы сами. Программа получит лишь имя аккаунта — ваши клиенты и документы остаются на устройстве.'));
      var t = el('div', 'hs-tug');
      t.appendChild(tugma('tugma asosiy', 'Ruxsat beriş', 'Разрешить', function () { band = true; ulashChiz(); sor('/hisob/qurilma/tasdiq', { kod: KOD }).then(function (j) { band = false; natija = j.ok ? 'tasdiq' : ''; if (!j.ok) M = { xato: j.xato || 'kod' }; if (j.ok) { try { history.replaceState(null, '', location.pathname); } catch (e) {} yukla(); } ulashChiz(); }).catch(function () { band = false; ulashChiz(); }); }));
      t.appendChild(tugma('kich', 'Rad etiş', 'Отклонить', function () { band = true; sor('/hisob/qurilma/tasdiq', { kod: KOD, rad: true }).then(function () { band = false; natija = 'rad'; ulashChiz(); }).catch(function () { band = false; }); }));
      q.appendChild(t);
    }
    U.appendChild(q);
  }

  function hisobChiz() {
    J.textContent = ''; if (!D) return;
    var q = el('div', 'qut hs');
    q.appendChild(el('h2', '', 'THE HISOBCHI hisobi', 'Аккаунт THE HISOBCHI'));
    q.appendChild(el('p', 'hy-izoh', 'Bitta hisob — sayt, kabinet va barça TH dasturlari uçun. Dasturlar hisobga ulanganda faqat hisob nomini oladi, ma’lumotlaringiz qurilmaning özida qoladi.', 'Один аккаунт — для сайта, кабинета и всех программ TH. Подключённая программа получает только имя аккаунта, ваши данные остаются на устройстве.'));
    q.appendChild(el('h3', '', 'Dasturlarim', 'Мои программы'));
    var ul = el('ul', 'hs-dast');
    (D.dasturlar || []).filter(function (d) { return d.ulangan || d.havola; }).forEach(function (d) {   // hali chiqmagan dasturlar ko'rsatilmaydi
      var li = el('li', d.ulangan ? 'ulangan' : ''), n = el('b', '', d.nom); n.setAttribute('data-asl', ''); li.appendChild(n);
      li.appendChild(el('span', '', d.izoh, d.izoh_ru));
      if (d.ulangan) li.appendChild(el('span', 'hs-belgi', 'Ulangan', 'Подключена'));
      else if (d.havola) { var a = el('a', 'kich', 'Oçiş', 'Открыть'); a.href = d.havola; li.appendChild(a); }
      ul.appendChild(li);
    });
    q.appendChild(ul);
    q.appendChild(el('h3', '', 'Ulangan qurilmalar', 'Подключённые устройства'));
    if (!(D.qurilmalar || []).length) q.appendChild(el('p', 'hy-bos', 'Hali hech bir dastur ulanmagan. Dasturda «Hisobga kiriş» tugmasini bosing.', 'Пока ни одна программа не подключена. Нажмите в программе «Войти в аккаунт».'));
    else {
      var ql = el('ul', 'hs-qur');
      D.qurilmalar.forEach(function (x) {
        var li = el('li', ''), b = el('b', '', x.nom); b.setAttribute('data-asl', ''); li.appendChild(b);
        li.appendChild(el('span', '', x.dastur_nom + ' · ulangan ' + vaqt(x.ulandi) + (x.oxirgi ? ' · oxirgi faollik ' + vaqt(x.oxirgi) : ''), x.dastur_nom + ' · подключено ' + vaqt(x.ulandi) + (x.oxirgi ? ' · последняя активность ' + vaqt(x.oxirgi) : '')));
        li.appendChild(tugma('kich', 'Uziş', 'Отключить', function () { band = true; sor('/hisob/qurilma/ochir', { id: x.id }).then(function () { band = false; yukla(); }).catch(function () { band = false; }); }));
        ql.appendChild(li);
      });
      q.appendChild(ql);
    }
    var hb = tugma('kich hs-hamma', 'Barça qurilma va brauzerlardan çiqiş', 'Выйти на всех устройствах и в браузерах', function () {
      if (!window.confirm(til() === 'ru' ? 'Выйти на всех устройствах? Программы и этот браузер нужно будет подключить заново.' : 'Barça qurilmalardan çiqilsinmi? Dasturlar va şu brauzerni qayta ulaş kerak bo‘ladi.')) return;
      band = true; sor('/hisob/hammasidan', {}).then(function () { band = false; try { localStorage.removeItem('thKab'); } catch (e) {} location.reload(); }).catch(function () { band = false; });
    });
    q.appendChild(hb);
    J.appendChild(q);
  }
  function chiz() { ulashChiz(); hisobChiz(); }
  yukla(); chiz();
})();

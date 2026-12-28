// Startseite: kurze Registrierung oben und "Teste Vivi". Die Fragen sind fest hinterlegt, ohne KI.
(function () {
  var w = document.getElementById('login-wrap'), L = document.getElementById('sp-login'), q = document.getElementById('qreg'); if (!w || !L || !q) return;
  function neu(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }
  function anmelden() { L.classList.remove('neu'); }
  // Wer sich auf diesem Geraet schon angemeldet hat, sieht sofort das Anmeldefeld
  try { if (localStorage.getItem('mf-mode')) { w.classList.add('bekannt'); anmelden(); } } catch (e) {}
  // Offene Registrierung, Einladung oder Link aus der E-Mail gehen immer vor
  var reg = document.getElementById('reg'); if (reg) { if (!reg.hidden) anmelden(); new MutationObserver(function () { if (!reg.hidden) anmelden(); }).observe(reg, { attributes: true, attributeFilter: ['hidden'] }); }
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href="#sp-login"]'); if (a) { anmelden(); } }, true);
  // Anmeldung fuer Eltern oder Kind direkt waehlen, das vorhandene Anmeldefeld wird umgeschaltet
  q.querySelectorAll('[data-wer]').forEach(function (b) { b.onclick = function () { var kind = b.dataset.wer === 'kind', f = function () { return document.getElementById('mfpw').hidden; }; anmelden(); if (kind === f()) document.getElementById('mfother').click(); var i = document.getElementById(kind ? 'kname' : 'lmail'); L.scrollIntoView({ block: 'nearest' }); if (i) i.focus({ preventScroll: true }); }; });
  if (window.mfGutschein) { var gh = neu('p', '🎁 Ihren Code ' + window.mfGutschein + ' lösen Sie ein, wenn Sie Ihr Kind anlegen. Er steht dort schon bereit.', 'qgs'); q.insertBefore(gh, q.querySelector('label')); }
  q.addEventListener('submit', function (e) { e.preventDefault(); if (window.mfRegStart) window.mfRegStart(document.getElementById('qname').value.trim(), document.getElementById('qmail').value.trim()); });
  // Leiste unten erst zeigen, wenn das Formular nicht mehr im Bild ist
  if ('IntersectionObserver' in window) new IntersectionObserver(function (l) { document.body.classList.toggle('formda', l[l.length - 1].isIntersecting); }).observe(L);

  var F = [
    { c: 'mathe', f: 'Weißt du, was 7 × 8 ist?', a: ['54', '56', '63'], r: 1, b: ['punkte', 7, 8, 5], t: '7 × 5 ist 35 und 7 × 3 ist 21. Zähl beides zusammen.', ok: 'Mein Trick: 5, 6, 7, 8. 56 ist 7 mal 8.' },
    { c: 'wurm', f: 'Wie viele Silben hat Banane?', a: ['2', '3', '4'], r: 1, b: ['silben', ['Ba', 'na', 'ne'], '🍌'], t: 'Sprich langsam und klatsche mit.', ok: 'Ba-na-ne. Da kannst du dreimal klatschen.' },
    { c: 'garde', f: 'Was heißt „dog“?', a: ['Katze', 'Hund', 'Maus'], r: 1, b: ['vokabel', '🐶', 'dog'], t: 'Schau mal, wer da guckt.', ok: 'Dog heißt Hund.' },
    { c: 'explorer', f: 'Wie viele Beine hat eine Ameise?', a: ['4', '6', '8'], r: 1, b: ['kette', [['🐜', 'Ameise'], ['3️⃣', 'links'], ['3️⃣', 'rechts']]], t: 'Auf jeder Seite sind es 3.', ok: 'Alle Insekten haben 6 Beine.' },
    { c: 'mathe', f: 'Welches Stück Pizza ist größer?', a: ['1/3', '1/8', 'beide gleich'], r: 0, b: ['pizza2', 1, 3, 1, 8], t: 'Vergleiche die beiden Pizzen.', ok: 'Je weniger Stücke, desto größer ist jedes.' }
  ], n = 0, $ = function (i) { return document.getElementById(i); }, K = $('tvk'), B = $('tvb'), V = $('tvv'), P = $('tvp'), R = $('tva'), H = $('tvh');
  function vivi(m) { V.textContent = ''; V.appendChild(window.viviFace(120, m, F[n].c)); }
  function frage() {
    var x = F[n]; K.classList.remove('mitbild'); P.textContent = ''; R.textContent = ''; H.textContent = ''; B.textContent = x.f; vivi('smile');
    x.a.forEach(function (t, i) { var b = neu('button', t); b.type = 'button'; b.onclick = function () { antwort(i, b); }; R.appendChild(b); });
    H.appendChild(neu('p', 'Tippe auf eine Antwort.', 'tvt'));
  }
  function bild(x) { var s = window.mfMal && window.mfMal(x.b); if (!s || P.firstChild) return; P.innerHTML = s; P.querySelectorAll('.mb').forEach(function (e) { e.style.animationDelay = (parseFloat(e.style.animationDelay) || 0) * 0.35 + 's'; }); K.classList.add('mitbild'); }
  function antwort(i, b) {
    var x = F[n], ok = i === x.r; [].forEach.call(R.children, function (e) { e.className = ''; }); b.className = ok ? 'ok' : 'no'; vivi(ok ? 'cheer' : 'think'); bild(x); H.textContent = '';
    var p = neu('p', '', 'tvt'); p.appendChild(neu('b', ok ? 'Super! ' : 'Fast! ')); p.appendChild(document.createTextNode(ok ? x.ok : x.t)); H.appendChild(p);
    if (!ok) return; [].forEach.call(R.children, function (e) { e.disabled = true; });
    var z = neu('button', 'Noch eine Frage', 'tvn'); z.type = 'button'; z.onclick = function () { n = (n + 1) % F.length; frage(); }; H.appendChild(z);
  }
  if (K && window.viviFace) frage();
})();

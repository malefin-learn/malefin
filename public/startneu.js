// Startseite: kurze Registrierung oben und "Teste Vivi". Die Fragen sind fest hinterlegt, ohne KI.
(function () {
  var w = document.getElementById('login-wrap'), L = document.getElementById('sp-login'), q = document.getElementById('qreg'); if (!w || !L || !q) return;
  function neu(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }
  function anmelden() { L.classList.remove('neu'); }
  // Wer sich auf diesem Geraet schon angemeldet hat, sieht sofort das Anmeldefeld
  try { if (localStorage.getItem('mf-mode')) { w.classList.add('bekannt'); anmelden(); } } catch (e) {}
  // Offene Registrierung, Einladung oder Link aus der E-Mail gehen immer vor
  var reg = document.getElementById('reg'); if (reg) { if (!reg.hidden) anmelden(); new MutationObserver(function () { if (!reg.hidden) anmelden(); }).observe(reg, { attributes: true, attributeFilter: ['hidden'] }); }
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href="#sp-login"]'); if (a) { anmelden(); if (a.classList.contains('qa')) e.preventDefault(); } }, true);
  q.addEventListener('submit', function (e) { e.preventDefault(); if (window.mfRegStart) window.mfRegStart(document.getElementById('qname').value.trim(), document.getElementById('qmail').value.trim()); });
  // Leiste unten erst zeigen, wenn das Formular nicht mehr im Bild ist
  if ('IntersectionObserver' in window) new IntersectionObserver(function (l) { document.body.classList.toggle('formda', l[l.length - 1].isIntersecting); }).observe(L);

  var F = [
    { c: 'mathe', f: 'Weißt du, was 7 × 8 ist?', a: ['54', '56', '63'], r: 1, b: ['punkte', 7, 8, 5], t: '7 × 5 ist 35 und 7 × 3 ist 21. Zähl beides zusammen.', ok: 'Mein Trick: 5, 6, 7, 8. 56 ist 7 mal 8.' },
    { c: 'wurm', f: 'Wie viele Silben hat Banane?', a: ['2', '3', '4'], r: 1, b: ['silben', ['Ba', 'na', 'ne'], '🍌'], t: 'Sprich langsam und klatsche mit.', ok: 'Ba-na-ne. Da kannst du dreimal klatschen.' },
    { c: 'garde', f: 'Was heißt „dog“?', a: ['Katze', 'Hund', 'Maus'], r: 1, b: ['vokabel', '🐶', 'dog'], t: 'Schau mal, wer da guckt.', ok: 'Dog heißt Hund.' },
    { c: 'explorer', f: 'Wie viele Beine hat eine Ameise?', a: ['4', '6', '8'], r: 1, b: ['kette', [['🐜', 'Ameise'], ['3️⃣', 'links'], ['3️⃣', 'rechts']]], t: 'Auf jeder Seite sind es 3.', ok: 'Alle Insekten haben 6 Beine.' },
    { c: 'mathe', f: 'Welches Stück Pizza ist größer?', a: ['1/3', '1/8', 'beide gleich'], r: 0, b: ['pizza2', 1, 3, 1, 8], t: 'Vergleiche die beiden Pizzen.', ok: 'Je weniger Stücke, desto größer ist jedes.' }
  ], n = 0, K = document.getElementById('tvk'), B = document.getElementById('tvb'), V = document.getElementById('tvv');
  function vivi(m) { V.textContent = ''; V.appendChild(window.viviFace(170, m, F[n].c)); }
  function frage() {
    var x = F[n]; K.textContent = ''; B.textContent = x.f; vivi('smile'); K.classList.remove('gut');
    var r = neu('div', '', 'tva'), h = neu('div', '', 'tvh'); h.setAttribute('role', 'status');
    x.a.forEach(function (t, i) { var b = neu('button', t); b.type = 'button'; b.onclick = function () { antwort(i, b, r, h); }; r.appendChild(b); }); K.appendChild(r); K.appendChild(h);
    if (!n && !frage.da) h.appendChild(neu('p', 'Tippe auf eine Antwort.', 'tvt')); else h.appendChild(neu('p', 'Was meinst du?', 'tvt')); frage.da = 1;
  }
  function bild(h, x) { var s = window.mfMal && window.mfMal(x.b); if (!s) return; var d = neu('div', '', 'tvp'); d.innerHTML = s; d.querySelectorAll('.mb').forEach(function (e) { e.style.animationDelay = (parseFloat(e.style.animationDelay) || 0) * 0.35 + 's'; }); h.appendChild(d); }
  function antwort(i, b, r, h) {
    var x = F[n], ok = i === x.r, hatte = h.querySelector('.tvp'); [].forEach.call(r.children, function (e) { e.className = ''; }); b.className = ok ? 'ok' : 'no'; vivi(ok ? 'cheer' : 'think');
    if (!hatte) { h.textContent = ''; bild(h, x); } [].forEach.call(h.querySelectorAll('p,.tvn'), function (e) { e.remove(); });
    var p = neu('p', '', 'tvt'); p.appendChild(neu('b', ok ? 'Super! ' : 'Fast! ')); p.appendChild(document.createTextNode(ok ? x.ok : x.t)); h.appendChild(p);
    if (!ok) return; [].forEach.call(r.children, function (e) { e.disabled = true; }); K.classList.add('gut');
    var z = neu('button', 'Noch eine Frage', 'tvn'); z.type = 'button'; z.onclick = function () { n = (n + 1) % F.length; frage(); }; h.appendChild(z);
  }
  if (K && window.viviFace) frage();
})();

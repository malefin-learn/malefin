// Vorschau einer Lernkarte im Eltern-Bereich: dieselben Seiten und Aufgaben wie beim Kind.
// Arbeitet nur mit einer Kopie der Karte: Fortschritt, "angesehen" und Lerngedaechtnis bleiben unberuehrt, es laeuft keine KI.
(function () {
  window.mfKartenVorschau = function (k, orig) {
    var u = JSON.parse(JSON.stringify(orig)), c = window.upCard(u, {}), vorher = { PL: window.PL, PREVIEW: window.PREVIEW, KC: window.KC }, zurueck = document.activeElement;
    var kl2 = parseInt(k.klasse, 10) <= 2, tricks = window.mfTricks ? window.mfTricks(u) : [], fin = { h: 'Und jetzt?', fin: 1 };
    var lang = [{ h: 'Worum geht es?', t: 'p', b: c.wo }, { h: 'Merksatz', t: 'p', b: [c.merk], m: 1 }], kurz = [{ h: 'Das Wichtigste', t: 'p', b: (c.wo || []).slice(0, kl2 ? 2 : 3) }, lang[1]];
    c.bsp.forEach(function (x, i) { lang.push({ h: 'Beispiel ' + (i + 1) + ': ' + x.t, t: 'ol', b: x.s, bb: x.b }); });
    if (c.st && c.st.length) lang.push({ h: 'Pass auf', t: 'ul', b: c.st.slice(0, 3) });
    if (c.bsp.length) kurz.push({ h: 'Beispiel: ' + c.bsp[0].t, t: 'ol', b: c.bsp[0].s.slice(0, kl2 ? 3 : 99), bb: c.bsp[0].b });
    if (tricks.length) { var tr = { h: tricks.length > 1 ? 'Vivis Tricks' : 'Vivis Trick', t: 'ul', b: tricks.slice(0, kl2 ? 2 : 4), tr: 1 }; lang.push(tr); kurz.push(tr); }
    lang.push(fin); kurz.push(fin);
    // Je Aufgabenart hoechstens zwei Beispiele, leichte zuerst
    var je = {}, alle = window.playTasks(u).sort(function (a, b) { return (a.lv || 2) - (b.lv || 2); }).filter(function (t) { je[t.typ] = (je[t.typ] || 0) + 1; return je[t.typ] <= 2; });
    var S = lang.length > kurz.length ? kurz : lang, i = 0, f = u.f, el = window.el, btn = window.btn;
    var ov = el('div', '', 'demov mfv'), bx = el('div', '', 'demob'), hd = el('div', '', 'plh'), tt = el('div'), box = el('div'), zu = btn('Schließen', schliessen, 'btn mute');
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Vorschau der Lernkarte');
    hd.appendChild(window.viviFace(44, null, null)); tt.style.flex = '1'; tt.appendChild(el('b', 'So sieht ' + k.name + ' die Lernkarte')); tt.appendChild(el('div', 'Probieren Sie alles aus, es wird nichts gespeichert.', 'muted')); hd.appendChild(tt); hd.appendChild(zu);
    bx.appendChild(hd); bx.appendChild(el('h2', c.k, 'mfvt')); bx.appendChild(box); ov.appendChild(bx);
    function schliessen() { window.stopSpeak(); document.removeEventListener('keydown', taste); ov.remove(); document.body.style.overflow = ''; window.PL = vorher.PL; window.PREVIEW = vorher.PREVIEW; window.KC = vorher.KC; if (zurueck && zurueck.focus) zurueck.focus({ preventScroll: true }); }
    function taste(e) { if (e.key === 'Escape') schliessen(); }
    document.addEventListener('keydown', taste); ov.onclick = function (e) { if (e.target === ov) schliessen(); };
    function leiste(vor, text, n, von, weiter) {
      var nv = el('div', '', 'knav'), dt = el('div', '', 'dots'), j; for (j = 0; j < von; j++) dt.appendChild(el('i', '', j === n ? 'on' : '')); dt.setAttribute('aria-hidden', 'true');
      nv.appendChild(btn('Zurück', vor, 'btn mute')); var l = el('span', text + ' ' + (n + 1) + ' von ' + von, 'muted'); l.setAttribute('aria-live', 'polite'); nv.appendChild(l); nv.appendChild(dt); if (weiter) nv.appendChild(btn('Weiter', weiter)); box.appendChild(nv);
    }
    function seite() {
      window.stopSpeak(); box.innerHTML = ''; ov.scrollTop = 0; var s = S[i], ka = el('div', '', 'kst' + (s.m ? ' merk' : '')), kopf = el('div', '', 'plqh');
      ka.appendChild(window.scene(f, s.m || s.tr ? '💡' : s.fin ? '🎈' : s.h === 'Pass auf' ? '👀' : (s.bb || c.bild || window.FI[f] || '📘'))); kopf.appendChild(el('h3', s.h));
      if (!s.fin) { var sp = el('button', '🔊', 'sp'); sp.type = 'button'; sp.setAttribute('aria-label', 'Vorlesen'); sp.onclick = function () { window.stopSpeak(); window.speak(s.h + '. ' + s.b.join(' ')); }; kopf.appendChild(sp); }
      ka.appendChild(kopf);
      if (s.fin) {
        ka.appendChild(el('p', alle.length ? 'Magst du das gleich üben? Ganz in Ruhe, ohne Punkte.' : 'Du kannst die Karte jederzeit nochmal lesen.')); var b = el('div', '', 'kbtns');
        if (alle.length) b.appendChild(btn('🎯 Üben', function () { aufgabe(0); })); if (S !== lang && lang.length > kurz.length) b.appendChild(btn('📖 Mehr lesen', function () { S = lang; i = 0; seite(); }, 'btn mute')); ka.appendChild(b);
        ka.appendChild(el('p', alle.length ? 'Für Sie: Hier sehen Sie ' + alle.length + ' Beispielaufgaben. ' + k.name + ' bekommt eine passende Auswahl aus allen Aufgaben dieser Karte.' : 'Für Sie: Zu dieser Karte gibt es noch keine Aufgaben. Malefin baut sie beim ersten Üben.', 'muted'));
      } else if (s.t === 'p') s.b.forEach(function (x) { ka.appendChild(el('p', x)); });
      else { var ls = el(s.t); s.b.forEach(function (x) { ls.appendChild(el('li', x)); }); ka.appendChild(ls); if (s.tr && window.mfTrickBilder) window.mfTrickBilder(ka, u, s.b.length); }
      box.appendChild(ka); leiste(function () { if (i) { i--; seite(); } else schliessen(); }, 'Karte', i, S.length, i < S.length - 1 ? function () { i++; seite(); } : null);
    }
    function aufgabe(n) {
      window.stopSpeak(); box.innerHTML = ''; ov.scrollTop = 0; var t = JSON.parse(JSON.stringify(alle[n]));
      window.PL = { mode: 'ueben', i: 0, res: [], log: [], cos: null, u: u, tasks: [t] };
      var ka = el('div', '', 'kst'), area = el('div', '', 'pa'), fb = el('div', '', 'bubble'), nx = btn('Nochmal ausprobieren', function () { aufgabe(n); }, 'btn mute'); fb.setAttribute('role', 'status'); fb.hidden = nx.hidden = true;
      if (t.b) ka.appendChild(window.scene(f, t.b)); ka.appendChild(el('p', window.plQ(t).replace(/___+/g, '＿＿＿'), 'plq')); ka.appendChild(area); ka.appendChild(fb); ka.appendChild(nx); box.appendChild(ka);
      leiste(function () { if (n) aufgabe(n - 1); else seite(); }, 'Beispielaufgabe', n, alle.length, n < alle.length - 1 ? function () { aufgabe(n + 1); } : null);
      ({ wahl: window.plWahl, luecke: window.plWahl, wf: window.plWf, zuordnen: window.plZu, reihe: window.plRe, frei: window.plFrei })[t.typ]({ area: area, fb: fb, nx: nx, tries: 0, done: false }, t);
    }
    window.PREVIEW = true; window.KC = k; document.body.style.overflow = 'hidden'; document.body.appendChild(ov); seite(); zu.focus({ preventScroll: true });
  };
})();

// Beim Ueben: Antwort erst auswaehlen, dann pruefen. So laesst sich Vertipptes korrigieren, bevor es zaehlt. Dazu: Vivi traegt das Kostuem des Fachs.
// Vorhandene Funktionen werden nur umhuellt, Aufgaben und Lernstaende bleiben unveraendert.
(function () {
  function neu(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }

  // Kostuem: In diesen Faechern immer das Fachkostuem. In Sachfaechern weiter passend zum Thema (z. B. Pharao).
  var FEST = { Mathe: 1, Deutsch: 1, Englisch: 1, Sport: 1, Kunst: 1, Musik: 1 }, vc = window.viviCos;
  window.viviCos = function (u) { return u && FEST[u.f] && window.COSF[u.f] ? window.COSF[u.f] : vc.apply(this, arguments); };

  // Antippen: markieren, umentscheiden, korrigieren, pruefen
  function waehlen(n) {
    var o = window[n]; if (typeof o !== 'function') return;
    window[n] = function (ui, t) {
      var r = o.apply(this, arguments); if (!window.PL || window.PL.mode === 'check') return r;
      var bs = [].slice.call(ui.area.querySelectorAll('button.ans')), wahl = null, tun = bs.map(function (b) { return b.onclick; }), z = neu('div', '', 'awz'), p = neu('button', 'Prüfen', 'btn'), k = neu('button', '↩️ Korrigieren', 'btn mute');
      p.type = k.type = 'button'; k.setAttribute('aria-label', 'Vertippt? Auswahl zurücknehmen'); z.hidden = true; z.appendChild(p); z.appendChild(k); ui.area.appendChild(z);
      function zeig(i) { wahl = i; bs.forEach(function (b, j) { b.classList.toggle('pick', j === i); b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); }); z.hidden = i === null; }
      bs.forEach(function (b, i) { b.setAttribute('aria-pressed', 'false'); b.onclick = function () { if (ui.done) return; if (!ui.tries) ui.fb.hidden = true; zeig(i); }; });
      p.onclick = function () { if (wahl === null || ui.done) return; var i = wahl; zeig(null); tun[i].call(bs[i]); };
      k.onclick = function () { var i = wahl; zeig(null); if (bs[i]) bs[i].focus({ preventScroll: true }); };
      return r;
    };
  }
  ['plWahl', 'plWf'].forEach(waehlen);

  // Zuordnen und Reihenfolge werten jeden Tipp sofort. Hier laesst sich die Aufgabe einmal zuruecksetzen.
  ['plZu', 'plRe'].forEach(function (n) {
    var o = window[n]; if (typeof o !== 'function') return;
    window[n] = function (ui, t) {
      var r = o.apply(this, arguments), P = window.PL; if (!P || P.mode === 'check') return r; P.neuV = P.neuV || {}; if (P.neuV[P.i]) return r;
      var z = neu('div', '', 'awz'), k = neu('button', '↩️ Vertippt? Nochmal von vorn', 'btn mute'), i = P.i; k.type = 'button'; z.hidden = true; z.appendChild(k); ui.area.parentNode.insertBefore(z, ui.area.nextSibling);
      ui.area.addEventListener('click', function () { var l = (P.log || [])[i] || []; z.hidden = !l.some(function (x) { return /\(falsch\)|^falscher Schritt/.test(x); }); });
      k.onclick = function () { P.neuV[i] = 1; P.res[i] = undefined; if (P.log) P.log[i] = []; window.plShow(); };
      return r;
    };
  });
})();

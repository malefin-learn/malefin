// Schaltet fuer Kinder ab Klasse 6 automatisch den neuen Look ein. Die Klasse pflegen die Eltern im Profil.
(function () {
  var H = document.documentElement, rolle; try { rolle = sessionStorage.getItem('mf-role'); } catch (e) { return; }
  var an = false;
  function alt() { var k = window.KC; return k && parseInt(k.klasse, 10) >= 6; }
  function lade() {
    if (an) return; an = true; H.classList.add('k6warte'); setTimeout(fertig, 4000);
    var c = document.createElement('link'), s = document.createElement('script'); c.rel = 'stylesheet'; c.href = '/k6.css'; document.head.appendChild(c);
    function js() { s.src = '/k6.js'; s.onload = function () { fertig(); document.dispatchEvent(new Event('k6da')); }; s.onerror = fertig; document.body.appendChild(s); } c.onload = js; c.onerror = fertig;
  }
  function fertig() { H.classList.remove('k6warte'); }
  if (rolle === 'kind') {
    if (alt()) lade();
    // Eltern aendern die Klasse, waehrend das Kind angemeldet ist: beim naechsten Zurueckkehren zur Seite umschalten
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') setTimeout(function () { if (alt() && !an) lade(); else if (!alt() && an) location.reload(); }, 2500); });
    return;
  }
  // Eltern sehen in der Ansicht ihres Kindes denselben Look und kommen danach in den gewohnten Eltern-Bereich zurueck
  var auf = window.openAsKid, zu = window.backParent;
  if (typeof auf === 'function') window.openAsKid = function (k) { var r = auf.apply(this, arguments); if (k && parseInt(k.klasse, 10) >= 6) lade(); return r; };
  if (typeof zu === 'function') window.backParent = function () { if (!an) return zu.apply(this, arguments); window.PREVIEW = false; H.classList.add('k6warte'); location.reload(); };
})();

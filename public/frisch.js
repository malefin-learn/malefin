// Merkt, wenn Malefin aktualisiert wurde, waehrend die Seite offen war. Laedt beim Zurueckkehren neu, aber nie waehrend einer Aufgabe oder Eingabe.
(function () {
  var erst = null, neuDa = false, weg = 0, letzte = 0;
  function marke() { return fetch('/', { method: 'HEAD', cache: 'no-store' }).then(function (r) { return r.ok ? r.headers.get('etag') : null; }).catch(function () { return null; }); }
  function frei() { var u = window.UP, sicht = function (i) { var e = document.getElementById(i); return e && !e.hidden && e.offsetParent; }; return !u && !sicht('play') && !sicht('quiz') && !window.EDIT && !window.UEDIT && !document.querySelector('.demov') && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') && ![].some.call(document.querySelectorAll('textarea,input[type=text]'), function (e) { return e.offsetParent && e.value && e.value !== e.defaultValue; }); }
  function sag() { if (document.querySelector('.mffrisch')) return; var d = document.createElement('div'), b = document.createElement('button'); d.className = 'mffrisch'; d.setAttribute('role', 'status'); d.appendChild(document.createTextNode('Malefin wurde verbessert.')); b.type = 'button'; b.textContent = 'Neu laden'; b.onclick = function () { location.reload(); }; d.appendChild(b); document.body.appendChild(d); }
  function schau(zurueck) { if (Date.now() - letzte < 60000 && !neuDa) return; letzte = Date.now(); marke().then(function (m) { if (!m) return; if (!erst) { erst = m; return; } if (m !== erst) neuDa = true; if (!neuDa) return; if (zurueck && frei()) location.reload(); else sag(); }); }
  if (!/^https?:$/.test(location.protocol)) return;
  setTimeout(function () { schau(false); }, 1500); setInterval(function () { if (document.visibilityState === 'visible') schau(false); }, 300000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') weg = Date.now(); else schau(Date.now() - weg > 20000); });
})();

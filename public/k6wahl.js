// Nur interne Vorschau: Umschalter fuer die Vivi-Fassungen
(function () {
  document.title = 'Malefin, interne Vorschau ab Klasse 6';
  var l = window.logout; window.logout = function () { location.reload(); };
  var d = document.createElement('div'); d.id = 'k6wahl'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Vivi auswählen'); var t = document.createElement('span'); t.textContent = 'Vivi'; d.appendChild(t);
  [['klar', '1'], ['linie', '2'], ['blase', '3'], ['ohne', 'ohne']].forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.textContent = x[1]; b.setAttribute('aria-pressed', x[0] === 'klar' ? 'true' : 'false'); b.onclick = function () { window.k6Vivi(x[0]); d.querySelectorAll('button').forEach(function (e) { e.setAttribute('aria-pressed', e === b ? 'true' : 'false'); }); }; d.appendChild(b); });
  document.body.appendChild(d);
})();

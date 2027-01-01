// Nur interne Vorschau: Umschalter fuer die Vivi-Fassungen
(function () { function los() {
  document.title = 'Malefin, interne Vorschau ab Klasse 6';
  var l = window.logout; window.logout = function () { location.reload(); };
  // Themenvorschlaege, wie sie in der 6. Klasse typisch sind
  var TH = { Mathe: ['Volumen von Quadern', 'Terme und Gleichungen', 'Zuordnungen', 'Daten auswerten', 'Primzahlen und Teiler'], Deutsch: ['Ballade', 'Aktiv und Passiv', 'Formeller Brief', 'Indirekte Rede'], Englisch: ['Comparison of adjectives', 'Natur und Umwelt', 'Traditionen in Großbritannien'], GeWi: ['Demokratie und Mitbestimmung', 'Europa: Grenzenlos?', 'Mode und Konsum'], NaWi: ['Bewegung in Luft und Wasser', 'Körper und Gesundheit', 'Mikroskopieren'], Sport: ['Ausdauer trainieren', 'Torspiele: Taktik'] };
  window.rlpFor = function (f) { return (TH[f] || []).slice(); }; try { window.vHome(); } catch (e) {}
  var d = document.createElement('div'); d.id = 'k6wahl'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Vivi auswählen'); var t = document.createElement('span'); t.textContent = 'Vivi'; d.appendChild(t);
  [['klar', '1'], ['linie', '2'], ['blase', '3'], ['ohne', 'ohne']].forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.textContent = x[1]; b.setAttribute('aria-pressed', x[0] === 'klar' ? 'true' : 'false'); b.onclick = function () { window.k6Vivi(x[0]); d.querySelectorAll('button').forEach(function (e) { e.setAttribute('aria-pressed', e === b ? 'true' : 'false'); }); }; d.appendChild(b); });
  document.body.appendChild(d);
} if (window.k6Vivi) los(); else document.addEventListener('k6da', los); })();

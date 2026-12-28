// Kuendigen und Widerrufen ohne Anmeldung. Der Server haelt die Erklaerung fest, bestaetigt per E-Mail und beendet das richtige Abo.
(function () {
  var f = document.getElementById('vf'), aus = document.getElementById('vo'), m = document.getElementById('vm'), art = f.dataset.art, $ = function (i) { return document.getElementById(i); };
  function wahl(n) { var e = f.querySelector('input[name=' + n + ']:checked'); return e ? e.value : ''; }
  function zeig() { $('vk').hidden = wahl('umfang') === 'alle'; if ($('vd')) $('vd').hidden = wahl('wann') !== 'datum'; if ($('vg')) $('vg').hidden = wahl('kart') !== 'wichtig'; }
  f.addEventListener('change', zeig); zeig();
  // Aus dem Eltern-Bereich: Name des Kindes schon eintragen (nur in diesem Browser, nie in der Adresse)
  try { var k = sessionStorage.getItem('mf-vertragkind'); if (k) { $('kinder').value = k; sessionStorage.removeItem('mf-vertragkind'); } } catch (e) {}
  if ($('datum')) { var d = new Date(Date.now() + 864e5); $('datum').min = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
  function fehler(t, i) { m.textContent = t; if (i) i.focus(); }
  function neu(t, x) { var e = document.createElement(t); if (x) e.textContent = x; return e; }
  f.addEventListener('submit', function (ev) {
    ev.preventDefault(); m.textContent = '';
    var alle = wahl('umfang') === 'alle', b = f.querySelector('.vb');
    if (!$('name').value.trim()) return fehler('Bitte geben Sie Ihren Namen an.', $('name'));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($('email').value.trim())) return fehler('Bitte geben Sie die E-Mail-Adresse Ihres Kontos an.', $('email'));
    if (!alle && !$('kinder').value.trim()) return fehler('Bitte geben Sie den Namen des Kindes an.', $('kinder'));
    if (wahl('wann') === 'datum' && !$('datum').value) return fehler('Bitte wählen Sie ein Datum.', $('datum'));
    if (wahl('kart') === 'wichtig' && !$('grund').value.trim()) return fehler('Bitte nennen Sie den wichtigen Grund.', $('grund'));
    var D = { art: art, name: $('name').value.trim(), email: $('email').value.trim(), alle: alle, kinder: alle ? '' : $('kinder').value.trim(), wann: wahl('wann') === 'datum' ? $('datum').value : 'bald', wichtig: wahl('kart') === 'wichtig', grund: $('grund') ? $('grund').value.trim() : '' };
    b.disabled = true; m.textContent = 'Einen Moment ...';
    fetch('/api/app', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'vertragEnde', data: D }) }).then(function (r) { return r.json().then(function (j) { j.status = r.status; return j; }); }).then(function (j) {
      b.disabled = false; if (j.status !== 200 || !j.ok) return fehler(j.error || 'Das hat nicht geklappt. Bitte schreiben Sie uns an kontakt@malefin.de.'); fertig(D, j);
    }).catch(function () { b.disabled = false; fehler('Keine Verbindung. Bitte versuchen Sie es noch einmal oder schreiben Sie uns an kontakt@malefin.de.'); });
  });
  function fertig(D, j) {
    var kue = art === 'kuendigung', z = [['Erklärung', kue ? (D.wichtig ? 'Außerordentliche Kündigung aus wichtigem Grund, ersatzweise ordentliche Kündigung' : 'Ordentliche Kündigung') : 'Hiermit widerrufe ich den von mir abgeschlossenen Vertrag über die Nutzung von Malefin.'], ['Vertrag', 'Malefin-Abo für: ' + (D.alle ? 'alle Kinder' : D.kinder)], ['Name', D.name], ['E-Mail-Adresse', D.email]];
    if (kue) { if (D.wichtig) z.push(['Grund', D.grund]); z.push(['Gewünschtes Ende', D.wann === 'bald' ? 'zum nächstmöglichen Zeitpunkt' : 'zum ' + D.wann.split('-').reverse().join('.')]); }
    z.push(['Abgegeben am', j.datum + ' um ' + j.uhr + ' Uhr, über die Schaltfläche „' + (kue ? 'jetzt kündigen' : 'Widerruf bestätigen') + '“']);
    f.hidden = true; aus.textContent = ''; aus.appendChild(neu('h2', kue ? 'Ihre Kündigung ist eingegangen' : 'Ihr Widerruf ist eingegangen'));
    aus.appendChild(neu('p', 'Sie bekommen jetzt eine Bestätigung per E-Mail.' + (kue ? ' Darin steht auch, wann der Vertrag endet.' : '') + ' Schauen Sie bitte auch im Spam-Ordner nach.'));
    var l = neu('dl'); z.forEach(function (x) { l.appendChild(neu('dt', x[0])); l.appendChild(neu('dd', x[1])); }); aus.appendChild(l);
    var s = neu('button', 'Als Datei speichern'), p = neu('button', 'Drucken oder als PDF'); s.type = p.type = 'button';
    s.onclick = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([(kue ? 'Kündigung' : 'Widerruf') + ' bei Malefin (www.malefin.de)\r\n\r\n' + z.map(function (x) { return x[0] + ': ' + x[1]; }).join('\r\n') + '\r\n'], { type: 'text/plain;charset=utf-8' })); a.download = 'Malefin ' + (kue ? 'Kuendigung' : 'Widerruf') + ' ' + j.datum + '.txt'; document.body.appendChild(a); a.click(); a.remove(); };
    p.onclick = function () { window.print(); }; aus.appendChild(s); aus.appendChild(p); aus.hidden = false; aus.focus({ preventScroll: true }); aus.scrollIntoView({ block: 'start' });
  }
})();

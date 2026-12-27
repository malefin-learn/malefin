// Neuer erster Blick der Startseite (Handyansicht). Die Knoepfe nutzen die vorhandene Registrierung und Anmeldung.
(function () {
  var w = document.getElementById('login-wrap'); if (!w) return;
  // Wer sich auf diesem Geraet schon angemeldet hat, sieht wie bisher sofort das Anmeldefeld
  try { if (localStorage.getItem('mf-mode')) w.classList.add('bekannt'); } catch (e) {}
  var b = w.querySelector('#nh .nb'); if (b && window.mfBild) b.innerHTML = window.mfBild('Mathe', 'Brüche', '1/2') || '';
  w.querySelectorAll('.ncta').forEach(function (x) { x.addEventListener('click', function () { document.getElementById('sp-reg').click(); }); });
})();

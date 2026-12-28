// Ergaenzt die Darstellung der Verwaltung: Kopf mit Vivi, Statistik in Feldern, Zahlen ueber den Balken. Keine Daten, keine Funktionen.
(function () {
  var h = document.querySelector('.top h1');
  if (h) {
    var m = document.createElement('div'), t = document.createElement('div'), s = document.createElement('small'); m.className = 'amarke';
    m.innerHTML = '<svg viewBox="0 -3 44 46" aria-hidden="true"><rect x="3" y="4" width="38" height="36" rx="14" fill="#fbf0d4" stroke="#e2b560" stroke-width="2.5"/><path d="M22 4V0" stroke="#e2b560" stroke-width="2.5"/><circle cx="22" cy="1" r="2.2" fill="#e2b560"/><circle cx="15" cy="21" r="3.3" fill="#0b1730"/><circle cx="29" cy="21" r="3.3" fill="#0b1730"/><circle cx="16.3" cy="19.7" r="1.1" fill="#fff"/><circle cx="30.3" cy="19.7" r="1.1" fill="#fff"/><path d="M15 29.5Q22 35.5 29 29.5" fill="none" stroke="#0b1730" stroke-width="2.6" stroke-linecap="round"/><circle cx="9.5" cy="29" r="3" fill="#f6b8b0"/><circle cx="34.5" cy="29" r="3" fill="#f6b8b0"/></svg>';
    h.parentNode.insertBefore(m, h); s.textContent = 'Malefin'; t.appendChild(s); t.appendChild(h); m.appendChild(t);
  }
  var st = document.getElementById('st'); if (!st || !window.MutationObserver) return;
  function felder() {
    var hs = [].filter.call(st.children, function (e) { return e.tagName === 'H3'; }); if (!hs.length) return;
    var g = document.createElement('div'); g.className = 'araster'; st.insertBefore(g, hs[0]);
    hs.forEach(function (x) {
      var f = document.createElement('div'), n = x; f.className = 'afeld';
      do { var w = n.nextElementSibling; f.appendChild(n); n = w; } while (n && n.tagName !== 'H3' && n.tagName !== 'P');
      var geld = x.textContent.indexOf('Umsatz') === 0; if (geld || f.querySelector('.bars')) f.className += ' breit'; if (geld) { f.className += ' geld'; g.className += ' mitgeld'; } g.appendChild(f);
    });
    st.querySelectorAll('.bars i').forEach(function (i) { var v = (/: (\d+)$/.exec(i.title) || [])[1]; if (v === undefined) return; if (v === '0') i.className = 'null'; else { var u = document.createElement('u'); u.textContent = v; i.appendChild(u); } });
  }
  new MutationObserver(felder).observe(st, { childList: true }); felder();
})();

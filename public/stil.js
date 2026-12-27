// Ergaenzungen zur neuen Gestaltung. Vorhandene Funktionen bleiben und werden nur umhuellt, Daten werden nicht veraendert.
(function () {
  function $(i) { return document.getElementById(i); }
  function nach(n, fn) { var o = window[n]; if (typeof o !== 'function') return; window[n] = function () { var r = o.apply(this, arguments); try { var x = fn.call(this, r, arguments); if (x) r = x; } catch (e) {} return r; }; }
  function neu(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }

  // Bilder auf die Karten in Meine Reise
  nach('fachRender', function () {
    var f = window.CF; document.querySelectorAll('#fthemen .rcard').forEach(function (k) {
      var t = k.querySelector('.rtit'); if (!t || k.querySelector('.rbild')) return;
      var s = window.mfBild && window.mfBild(f, t.textContent, t.textContent); if (!s) return;
      var b = neu('div', '', 'rbild'); b.setAttribute('aria-hidden', 'true'); b.innerHTML = s; k.insertBefore(b, k.firstChild);
    });
  });

  // Haken bei "Lesen" bei Standardkarten erst zeigen, wenn die Karte auf diesem Geraet geoeffnet oder geuebt wurde
  var GK = 'mf-gelesen', ge = {}; try { ge = JSON.parse(localStorage.getItem(GK) || '{}') || {}; } catch (e) {}
  function key(u) { return (window.KC && window.KC.id || '') + '|' + u.id; }
  nach('openLearn', function (r, a) { var c = window.findCard && window.findCard(a[0], a[1]); if (!c || !c.uid) return; ge[(window.KC && window.KC.id || '') + '|' + c.uid] = 1; try { localStorage.setItem(GK, JSON.stringify(ge)); } catch (e) {} setTimeout(function () { try { if (window.CF === a[0]) window.fachRender(); } catch (e) {} }, 0); });
  nach('reise', function (w, a) {
    var u = a[0]; if (!u || !u.builtin && u.by !== 'Malefin' || ge[key(u)] || (window.KC.pl || []).some(function (p) { return p.uid === u.id; })) return;
    var x = w.querySelector('.rs'); if (!x) return; x.classList.remove('done'); x.classList.add('stoffen');
    [].forEach.call(x.children, function (e) { if (e.textContent === '✓ Lesen') e.textContent = 'Lesen'; });
    var n = w.querySelector('.rs.now'); if (n && n !== x) { var v = n.querySelector('.rv'), z = x.querySelector('.rv'); if (v && z) while (v.firstChild) z.appendChild(v.firstChild); n.classList.remove('now'); x.classList.remove('stoffen'); x.classList.add('now'); }
  });

  // Eltern: Lernkarte erstellen direkt vom Kind aus, Verlauf auf dem Handy lesbar
  nach('eAll', function () {
    var ks = (window.KIDS || []).filter(function (k) { return !window.isPh(k); });
    document.querySelectorAll('#ebody .kgrid>.kcard').forEach(function (c, i) {
      var k = ks[i]; if (!k || c.querySelector('.schnell')) return;
      var s = neu('div', '', 'schnell'), b = neu('button', '✨ Lernkarte erstellen', 'btn mute'); b.type = 'button';
      b.onclick = function (e) { e.stopPropagation(); var o = c.querySelector('.eacts .btn'); if (o) o.click(); window.UKS = k.id; window.NEUWEG = null; window.UADD = null; window.ETAB = 'neu'; window.eRender(); window.scrollTo(0, 0); };
      s.appendChild(b); c.appendChild(s);
    });
  });
  nach('verlauf', function (r) {
    if (!r || !r.querySelectorAll) return; var t = r.matches && r.matches('table') ? [r] : r.querySelectorAll('table');
    [].forEach.call(t, function (tb) { var h = [].map.call(tb.querySelectorAll('th'), function (x) { return x.textContent; }); if (!h.length) return; [].forEach.call(tb.querySelectorAll('tr'), function (z) { [].forEach.call(z.querySelectorAll('td'), function (d, i) { if (!d.hasAttribute('colspan')) d.setAttribute('data-l', h[i] || ''); }); }); });
  });

  // Reiter auf dem Handy: der aktive Reiter bleibt sichtbar
  nach('eRender', function () { var a = document.querySelector('#ebody .chips>.vc.act'); if (a && a.parentNode.scrollWidth > a.parentNode.clientWidth + 4) a.parentNode.scrollLeft = Math.max(0, a.offsetLeft - a.parentNode.offsetLeft - 60); });

  // Falls der Bereich schon aufgebaut ist, einmal auffrischen
  try { if (window.KC) { if ($('eltern') && !$('eltern').hidden) window.eRender(); } } catch (e) {}
})();

// Ergaenzungen zur neuen Gestaltung. Vorhandene Funktionen bleiben und werden nur umhuellt, Daten werden nicht veraendert.
(function () {
  function $(i) { return document.getElementById(i); }
  function nach(n, fn) { var o = window[n]; if (typeof o !== 'function') return; window[n] = function () { var r = o.apply(this, arguments); try { var x = fn.call(this, r, arguments); if (x) r = x; } catch (e) {} return r; }; }
  function neu(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }

  // Termin: ruhig in Tagen statt Minuten
  var cd = window.cdText;
  if (typeof cd === 'function') window.cdText = function (e) { var x = String(cd(e)), n = window.dayDiff ? window.dayDiff(e.d) : 0; return /^Noch \d+ Tage?, /.test(x) && n > 1 ? 'Noch ' + n + ' Tage' : x; };
  nach('dTerm', function () { document.querySelectorAll('#dterm .tsir.on').forEach(function (s) { s.textContent = '📅'; }); document.querySelectorAll('#dterm .tbox>h3').forEach(function (h) { h.textContent = h.textContent.replace('🚨 ', ''); }); });

  // Heute fuer dich: die naechste offene Lernkarte gross obenan
  function heute() {
    var k = $('kind'), d = $('heute'), K = window.KC; if (!k) return;
    if (!d) { d = neu('div'); d.id = 'heute'; k.insertBefore(d, $('dterm')); }
    d.innerHTML = ''; if (!K) return;
    var l = (K.up || []).filter(function (u) { return u.text && u.by !== 'Malefin' && !u.builtin && window.offen(u); });
    l.sort(function (a, b) { return (a.seen === false ? 0 : 1) - (b.seen === false ? 0 : 1); });
    var u = l[0]; if (!u) return;
    var c = window.findAny && window.findAny(u.title); if (!c) return;
    var w = neu('div', '', 'heute'), b = neu('div', '', 'hb'), t = neu('div'), bt = neu('button', u.seen === false ? 'Jetzt ansehen' : 'Weitermachen', 'btn');
    var sv = window.mfBild && window.mfBild(u.f, u.title, u.title);
    if (sv) { b.innerHTML = sv; b.setAttribute('aria-hidden', 'true'); w.appendChild(b); } else w.style.gridTemplateColumns = '1fr';
    t.appendChild(neu('small', 'Heute für dich · ' + u.f)); t.appendChild(neu('h2', u.title));
    t.appendChild(neu('p', (u.by === 'Lehrkraft' ? 'Von deiner Lehrkraft.' : 'Von deinen Eltern.') + ' Ganz in Ruhe, wenn du magst.' + (l.length > 1 ? ' Danach ' + (l.length === 2 ? 'wartet noch 1 Karte.' : 'warten noch ' + (l.length - 1) + ' Karten.') : '')));
    bt.type = 'button'; bt.onclick = function () { window.openLearn(u.f, u.title); }; t.appendChild(bt); w.appendChild(t); d.appendChild(w);
  }
  nach('fachBadges', heute);

  // Lange Formulare einklappen
  function zu(el, txt) { if (!el || el.closest('.stzu')) return; var d = neu('details', '', 'stzu'); el.parentNode.insertBefore(d, el); d.appendChild(neu('summary', txt)); d.appendChild(el); }
  zu($('nform'), '+ Eigenen Termin eintragen');
  var hx = $('hx'); if (hx) zu(hx.parentNode, '+ Hausaufgabe eintragen');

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

  nach('termCard', function (c) { c.querySelectorAll('p').forEach(function (p) { if (/Countdown und Sirene/.test(p.textContent)) p.textContent = p.textContent.replace('Countdown und Sirene', 'Countdown'); }); });
  // Reiter auf dem Handy: der aktive Reiter bleibt sichtbar
  nach('eRender', function () { var a = document.querySelector('#ebody .chips>.vc.act'); if (a && a.parentNode.scrollWidth > a.parentNode.clientWidth + 4) a.parentNode.scrollLeft = Math.max(0, a.offsetLeft - a.parentNode.offsetLeft - 60); });

  // Falls der Bereich schon aufgebaut ist, einmal auffrischen
  try { if (window.KC) { if ($('kind') && !$('kind').hidden) window.fachBadges(); if ($('eltern') && !$('eltern').hidden) window.eRender(); } } catch (e) {}
})();

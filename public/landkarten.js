// Landkarten: antippen und ueben auf der Lernkarte, stumme Karte in der Klassenarbeit. Umrisse und Namen kommen immer aus der festen Vorlage.
(function () {
  function neu(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }
  var TITEL = { europa: 'Europa', nachbarn: 'Deutschland und seine Nachbarn', deutschland: 'Deutschland', welt: 'Kontinente und Ozeane' }, laed = null;
  function laden() { if (window.MF_KARTEN_GEO) return Promise.resolve(window.MF_KARTEN_GEO); if (!laed) laed = new Promise(function (j, n) { var s = document.createElement('script'); s.src = '/landkarten-daten.js'; s.onload = function () { j(window.MF_KARTEN_GEO); }; s.onerror = function () { laed = null; n(new Error('karte')); }; document.head.appendChild(s); }); return laed; }
  function norm(x) { return String(x || '').toLowerCase().replace(/^(die|der|das) /, '').replace(/[^a-zäöüß]/g, ''); }
  function finde(l, n) { n = norm(n); return l.filter(function (o) { return norm(o.n) === n || (o.a || []).some(function (a) { return norm(a) === n; }); })[0]; }
  var NB = ['Dänemark', 'Polen', 'Tschechien', 'Österreich', 'Schweiz', 'Frankreich', 'Luxemburg', 'Belgien', 'Niederlande'];
  // Auswahl der Orte: was die Lernkarte nennt, sonst die ganze Karte
  function auswahl(k, orte, fluss) {
    var l = [], alle = k === 'nachbarn' ? window.MF_KARTEN_GEO[k].orte.filter(function (o) { return NB.indexOf(o.n) >= 0; }) : window.MF_KARTEN_GEO[k].orte.filter(function (o) { return k === 'welt' || o.r >= 7 && o.n !== 'Zypern' && o.n !== 'Kosovo'; }).sort(function (a, b) { return k === 'welt' ? 0 : a.n.localeCompare(b.n, 'de'); }), f = window.MF_KARTEN_GEO[k].fluesse;
    (orte || []).forEach(function (n) { var o = finde(alle, n) || finde(f, n); if (o && l.indexOf(o) < 0) l.push(o); }); if (l.length >= 3) return l; return fluss && f.length ? f.slice() : alle;
  }
  function svg(k, o) {
    var g = window.MF_KARTEN_GEO[k], hell = o.hell, s = '<svg viewBox="0 0 ' + g.w + ' ' + g.h + '" role="img" aria-label="' + (hell ? 'Stumme Karte: ' : 'Karte: ') + TITEL[k] + '"><rect width="' + g.w + '" height="' + g.h + '" fill="' + (hell ? '#dcecf8' : '#16305c') + '"/>';
    s += '<path d="' + g.rest + '" fill="' + (hell ? k === 'welt' ? '#f6f1e2' : '#e9e9e6' : k === 'welt' ? '#8fc39b' : '#2b4270') + '" stroke="' + (hell ? '#0b1730' : '#16305c') + '" stroke-width="1.3" stroke-linejoin="round"/>';
    g.orte.forEach(function (x, i) { if (x.d) s += '<path data-i="' + i + '" d="' + x.d + '" fill="' + (hell ? '#f6f1e2' : o.an && o.an.indexOf(x) >= 0 ? '#8fc39b' : '#3c5688') + '" stroke="' + (hell ? '#0b1730' : '#16305c') + '" stroke-width="' + (hell ? 1.5 : 1.8) + '" stroke-linejoin="round"/>'; });
    if (o.fluss) g.fluesse.forEach(function (x, i) { s += '<path data-f="' + i + '" d="' + x.d + '" fill="none" stroke="' + (hell ? '#2f6fc4' : '#9fd0ff') + '" stroke-width="' + (hell ? 4 : 5) + '" stroke-linecap="round" stroke-linejoin="round"/>'; });
    return s + '</svg>';
  }
  // Lernkarte
  window.mfKarte = function (d, o) {
    var h = neu('div', '', 'k6gr mfk'); d.appendChild(h); if (!o.mini) h.style.minHeight = '240px';
    laden().then(function (G) {
      var k = o.karte, g = G[k], an = auswahl(k, o.orte, o.fluesse), flu = o.fluesse || an.some(function (x) { return g.fluesse.indexOf(x) >= 0; }); h.style.minHeight = ''; h.innerHTML = svg(k, { an: an, fluss: flu }); if (o.mini) return;
      var v = h.firstChild, f = neu('p', '', 'k6fo'), t = neu('p', '', 'er'), i = 0, quiz = null, pu = [], rest = []; f.setAttribute('aria-live', 'polite');
      function pfad(x) { var j = g.fluesse.indexOf(x); return v.querySelector(j >= 0 ? '[data-f="' + j + '"]' : '[data-i="' + g.orte.indexOf(x) + '"]'); }
      function farbe(x, c) { var p = pfad(x); if (!p) return; if (g.fluesse.indexOf(x) >= 0) { p.setAttribute('stroke', c || '#9fd0ff'); p.setAttribute('stroke-width', c ? 10 : 5); } else p.setAttribute('fill', c || (an.indexOf(x) >= 0 ? '#8fc39b' : '#3c5688')); }
      if (k === 'welt') an.forEach(function (x, j) { var b = neu('button', String(j + 1), 'pu'); b.type = 'button'; b.setAttribute('aria-label', 'Nummer ' + (j + 1)); b.style.left = x.x / g.w * 100 + '%'; b.style.top = x.y / g.h * 100 + '%'; b.onclick = function () { tipp(x); }; h.appendChild(b); pu.push(b); });
      function zeig(x) { i = an.indexOf(x) >= 0 ? an.indexOf(x) : i; g.orte.concat(g.fluesse).forEach(function (y) { farbe(y, y === x ? '#e9b949' : ''); }); pu.forEach(function (b, j) { b.classList.toggle('an', an[j] === x); }); v.querySelectorAll('.hs').forEach(function (e) { e.remove(); }); f.textContent = x.n; t.textContent = x.h ? (k === 'deutschland' ? 'Landeshauptstadt: ' : 'Hauptstadt: ') + x.h : ''; if (x.c && x.h) { var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('class', 'hs'); c.setAttribute('cx', x.c[0]); c.setAttribute('cy', x.c[1]); c.setAttribute('r', 8); c.setAttribute('fill', '#d8402f'); c.setAttribute('stroke', '#fff'); c.setAttribute('stroke-width', 3); v.appendChild(c); } }
      function frag() { if (!rest.length) { quiz = null; q.textContent = 'Noch einmal'; f.textContent = 'Geschafft! Alles gefunden.'; t.textContent = ''; return; } quiz = rest.shift(); g.orte.concat(g.fluesse).forEach(function (y) { farbe(y, ''); }); pu.forEach(function (b) { b.classList.remove('an'); }); v.querySelectorAll('.hs').forEach(function (e) { e.remove(); }); f.textContent = 'Finde: ' + quiz.n; t.textContent = 'Tippe auf die Karte.'; }
      function tipp(x) { if (!x) return; if (!quiz) { zeig(x); return; } if (x === quiz) { var w = quiz; quiz = null; zeig(w); f.textContent = 'Richtig: ' + w.n; setTimeout(function () { if (d.isConnected && !quiz) frag(); }, 1500); } else { t.textContent = 'Das ist ' + x.n + '. Versuch es noch einmal.'; farbe(x, '#f0705f'); setTimeout(function () { farbe(x, ''); }, 900); } }
      v.onclick = function (e) { var a = e.target.getAttribute('data-i'), b = e.target.getAttribute('data-f'); tipp(b !== null ? g.fluesse[b] : a !== null ? g.orte[a] : null); }; v.style.cursor = 'pointer';
      var kn = neu('div', '', 'k6kn'), z = neu('button', 'Weiter'), q = neu('button', 'Finde es auf der Karte'); z.type = q.type = 'button'; z.onclick = function () { quiz = null; rest = []; zeig(an[(i + 1) % an.length]); }; q.onclick = function () { rest = window.shuf(an).slice(0, 8); frag(); }; kn.appendChild(z); kn.appendChild(q); d.appendChild(f); d.appendChild(t); d.appendChild(kn); zeig(an.filter(function (x) { return x.n === 'Deutschland'; })[0] || an[0]);
    }).catch(function () { h.style.minHeight = ''; h.appendChild(neu('p', 'Die Karte konnte nicht geladen werden.')); });
  };
  window.mfKartePruef = function (a) { if (!a || !TITEL[a.karte]) return null; return { typ: 'karte', karte: a.karte, titel: TITEL[a.karte], orte: (Array.isArray(a.orte) ? a.orte : []).slice(0, 20).map(function (x) { return String(x).slice(0, 40); }), fluesse: !!a.fluesse }; };
  // Klassenarbeit: Vorrat an Teilen. In jeder Arbeit wird daraus neu ausgewaehlt.
  window.mfKarteSkizze = function (a) { return laden().then(function () { var p = window.mfKartePruef(a); if (!p) return null; var l = auswahl(p.karte, p.orte, p.fluesse), G = window.MF_KARTEN_GEO[p.karte]; l = l.filter(function (x) { return x.r === undefined || x.r >= 9; }); if (l.length < 4) return null; return { karte: p.karte, titel: TITEL[p.karte], fluss: l.some(function (x) { return G.fluesse.indexOf(x) >= 0; }), teile: l.map(function (x) { return { w: x.n, auch: x.a || [], x: x.x, y: x.y, t: x.h || '' }; }) }; }); };
  window.mfKarteStumm = function (sk) { return laden().then(function (G) { var d = neu('div'); d.innerHTML = svg(sk.karte, { hell: 1, fluss: sk.fluss }); return d.firstChild; }); };
  window.mfKarteMass = { europa: [1000, 964], nachbarn: [1000, 960], deutschland: [800, 990], welt: [1000, 482] };
})();

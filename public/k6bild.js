// Schaubilder zum Anfassen fuer den Look ab Klasse 6. k6Bild(fach, titel, {mini, bsp}) liefert ein Element oder null.
(function () {
  var W = '#fff', G = '#e9b949', R = '#f0705f', B = '#74aef8', GR = '#62c48f', L = '#3a4a70', M = '#c3cce0', N = '#0b1730';
  function neu(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }
  function svg(w, h, x, lab) { return '<svg viewBox="0 0 ' + w + ' ' + h + '"' + (lab ? ' role="img" aria-label="' + lab + '"' : ' aria-hidden="true"') + '>' + x + '</svg>'; }
  function tx(x, y, s, t, f, a, w) { return '<text x="' + x + '" y="' + y + '" font-size="' + s + '" fill="' + (f || W) + '" text-anchor="' + (a || 'middle') + '" font-weight="' + (w || 500) + '">' + t + '</text>'; }
  function knoepfe(l, an, tu) { var d = neu('div', '', 'k6kn'); l.forEach(function (x, i) { var b = neu('button', x); b.type = 'button'; b.setAttribute('aria-pressed', i === an ? 'true' : 'false'); b.onclick = function () { d.querySelectorAll('button').forEach(function (e) { e.setAttribute('aria-pressed', e === b ? 'true' : 'false'); }); tu(i); }; d.appendChild(b); }); return d; }
  function teile(d) { var o = neu('div', '', 'k6gr'), u = neu('div', '', 'k6un'); d.appendChild(o); d.appendChild(u); return [o, u]; }

  var A = {
    bruch: function (d, o) {
      var t = teile(d), F = [[1, 2, 1, 3, 6], [1, 2, 1, 4, 4], [1, 3, 1, 4, 12]];
      function z(i) {
        var f = F[i], n = f[4], a = f[0] * n / f[1], b = f[2] * n / f[3], e = 360 / n, s = '', k; for (k = 0; k <= n; k++) { var v = k === 0 ? '0' : k === n ? '1' : k + '/' + n; s += '<path d="M' + (30 + e * k) + ' 16V118" stroke="' + L + '"/>'; if (n < 12 || k % 3 === 0 && k !== 6 || k === a + b) s += tx(30 + e * k, 145, 16, v, k === a + b ? G : M); }
        t[0].innerHTML = svg(420, 155, s + '<rect x="30" y="22" width="' + a * e + '" height="36" rx="5" fill="' + G + '"/><rect x="' + (30 + a * e) + '" y="68" width="' + b * e + '" height="36" rx="5" fill="' + W + '"/>' + tx(30 + a * e / 2, 46, 17, f[0] + '/' + f[1], N, 0, 600) + tx(30 + (a + b / 2) * e, 92, 17, f[2] + '/' + f[3], N, 0, 600) + '<path d="M30 118H390" stroke="#fff" stroke-width="2"/><path d="M' + (30 + (a + b) * e) + ' 110V126" stroke="' + G + '" stroke-width="4" stroke-linecap="round"/>', f[0] + '/' + f[1] + ' plus ' + f[2] + '/' + f[3] + ' ergibt ' + (a + b) + '/' + n);
        if (!o.mini) { t[1].textContent = ''; t[1].appendChild(neu('p', f[0] + '/' + f[1] + ' + ' + f[2] + '/' + f[3] + ' = ' + a + '/' + n + ' + ' + b + '/' + n + ' = ' + (a + b) + '/' + n, 'k6fo')); }
      }
      z(0); if (!o.mini) d.appendChild(knoepfe(F.map(function (f) { return f[0] + '/' + f[1] + ' + ' + f[2] + '/' + f[3]; }), 0, z));
    },
    winkel: function (d, o) {
      var t = teile(d), a = [50, 210], b = [370, 210], c = o.bsp ? [210, 20] : [250, 45]; if (o.bsp) { a = [141, 210]; b = [279, 210]; }
      t[0].innerHTML = svg(420, 240, '<path class="w1"/><path class="w2"/><path class="w3"/><path class="dr" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><g class="bz"></g>' + (o.mini || o.bsp ? '' : '<circle class="gr" r="13" fill="' + G + '" stroke="#fff" stroke-width="3" tabindex="0" role="slider" aria-label="Ecke verschieben" aria-valuemin="0" aria-valuemax="180"/>'));
      var s = t[0].firstChild, q = function (x) { return s.querySelector(x); }, gr = q('.gr');
      function w(p, x, y) { var m = Math.atan2(x[1] - p[1], x[0] - p[0]), n = Math.atan2(y[1] - p[1], y[0] - p[0]), g = Math.abs(m - n); return g > Math.PI ? 2 * Math.PI - g : g; }
      function bogen(el, p, x, y, f) { var r = 36, m = Math.atan2(x[1] - p[1], x[0] - p[0]), n = Math.atan2(y[1] - p[1], y[0] - p[0]), g = n - m; while (g > Math.PI) g -= 2 * Math.PI; while (g < -Math.PI) g += 2 * Math.PI; el.setAttribute('d', 'M' + p + 'L' + (p[0] + r * Math.cos(m)) + ' ' + (p[1] + r * Math.sin(m)) + 'A' + r + ' ' + r + ' 0 0 ' + (g > 0 ? 1 : 0) + ' ' + (p[0] + r * Math.cos(n)) + ' ' + (p[1] + r * Math.sin(n)) + 'Z'); el.setAttribute('fill', f); }
      function z() {
        var wa = Math.round(w(a, b, c) * 180 / Math.PI), wb = Math.round(w(b, a, c) * 180 / Math.PI), wc = 180 - wa - wb;
        q('.dr').setAttribute('d', 'M' + a + 'L' + b + 'L' + c + 'Z'); bogen(q('.w1'), a, b, c, B); bogen(q('.w2'), b, a, c, GR); bogen(q('.w3'), c, a, b, G);
        if (gr) { gr.setAttribute('cx', c[0]); gr.setAttribute('cy', c[1]); gr.setAttribute('aria-valuenow', wc); gr.setAttribute('aria-valuetext', wc + ' Grad'); }
        if (!o.mini) t[1].innerHTML = '<p class="k6fo"><b style="color:' + B + '">' + wa + '°</b> + <b style="color:' + GR + '">' + wb + '°</b> + <b style="color:' + G + '">' + wc + '°</b> = 180°</p>' + (o.bsp ? '' : '<p>Zieh an der goldenen Ecke. Die Summe bleibt immer gleich.</p>');
      }
      function setz(x, y) { c = [Math.max(75, Math.min(345, x)), Math.max(24, Math.min(160, y))]; z(); } z();
      if (gr) { gr.style.cssText = 'cursor:grab;touch-action:none'; gr.onpointerdown = function (e) { gr.setPointerCapture(e.pointerId); e.preventDefault(); }; gr.onpointermove = function (e) { if (!gr.hasPointerCapture(e.pointerId)) return; var k = s.getBoundingClientRect(); setz((e.clientX - k.left) * 420 / k.width, (e.clientY - k.top) * 240 / k.height); }; gr.onkeydown = function (e) { var v = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (v) { e.preventDefault(); setz(c[0] + v[0], c[1] + v[1]); } }; }
    },
    feld: function (d, o) {
      var t = teile(d); function k(n) { return String(n).replace('.', ','); }
      function z(a, b) {
        var s = '', i, j; for (j = 0; j < 10; j++) for (i = 0; i < 10; i++) s += '<rect x="' + (110 + i * 20) + '" y="' + (12 + j * 20) + '" width="18" height="18" rx="3" fill="' + (i < a && j < b ? G : i < a || j < b ? '#40547f' : '#1a2a4d') + '"/>';
        t[0].innerHTML = svg(420, 222, s, a * b + ' von 100 Feldern sind golden'); if (!o.mini) { t[1].innerHTML = '<p class="k6fo">' + k(a / 10) + ' · ' + k(b / 10) + ' = ' + k(a * b / 100) + '</p><p>' + a * b + ' von 100 Feldern sind golden. Tippe ins Feld und ändere die Zahlen.</p>'; }
      }
      z(4, 3); if (!o.mini) { t[0].style.cursor = 'pointer'; t[0].onclick = function (e) { var r = t[0].firstChild.getBoundingClientRect(), x = Math.ceil(((e.clientX - r.left) * 420 / r.width - 110) / 20), y = Math.ceil(((e.clientY - r.top) * 222 / r.height - 12) / 20); if (x > 0 && x < 11 && y > 0 && y < 11) z(x, y); }; }
    },
    herz: function (d, o) {
      var t = teile(d); d.classList.add('k6herz'); if (o.bsp) d.classList.add('sport');
      var l = [['M178 196H118V52H160', B], ['M260 52H302V150H244', R], ['M244 196H358V300H280', R], ['M140 300H62V150H176', B]], s = '';
      l.forEach(function (x, i) { if (i === 3) s += '<path d="M104 150H132" stroke="' + N + '" stroke-width="26"/>'; s += '<path d="' + x[0] + '" fill="none" stroke="' + x[1] + '" stroke-opacity=".38" stroke-width="14" stroke-linejoin="round"/><path class="fl" d="' + x[0] + '" fill="none" stroke="' + x[1] + '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0.1 20"/>'; });
      s += '<path d="M204 22V34M204 34C186 14 150 34 148 74Q147 94 168 90Q196 86 200 66ZM216 34C234 14 270 34 272 74Q273 94 252 90Q224 86 220 66Z" fill="#f3b9b2" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M210 12V34M210 34L200 46M210 34L220 46" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>';
      s += '<g class="hz"><path d="M210 250C150 218 142 176 150 146C158 118 194 112 210 132C226 112 262 118 270 146C278 176 270 218 210 250Z" fill="#1d2f57" stroke="#fff" stroke-width="3"/><path d="M204 139C190 124 164 128 160 152V162H204Z" fill="' + B + '"/><path d="M160 169H204V236C176 220 160 198 160 169Z" fill="' + B + '"/><path d="M216 139C230 124 256 128 260 152V162H216Z" fill="' + R + '"/><path d="M216 169H260C260 198 244 220 216 236Z" fill="' + R + '"/></g>';
      s += '<rect x="140" y="276" width="140" height="48" rx="24" fill="#1d2f57" stroke="#fff" stroke-width="2.5"/>' + tx(210, 306, 18, 'Körper', W, 0, 600) + tx(210, 105, 18, 'Lunge', W, 0, 600);
      t[0].innerHTML = svg(420, 336, s, 'Blutkreislauf: Die rechte Herzhälfte pumpt sauerstoffarmes Blut zur Lunge, die linke pumpt sauerstoffreiches Blut in den Körper');
      if (!o.mini) { t[1].innerHTML = '<p class="k6le"><span><i style="background:' + B + '"></i>sauerstoffarm</span><span><i style="background:' + R + '"></i>sauerstoffreich</span></p><p>Du schaust die Person von vorn an. Deshalb liegt ihre rechte Herzhälfte im Bild links.</p>'; d.appendChild(knoepfe(['In Ruhe', 'Beim Sport'], o.bsp ? 1 : 0, function (i) { d.classList.toggle('sport', i === 1); })); }
    },
    reise: function (d, o) {
      var t = teile(d);
      function haus(x, h) { var s = '<rect x="' + x + '" y="' + (150 - h) + '" width="38" height="' + h + '" rx="3" fill="#fff"/>', y; for (y = 158 - h; y < 142; y += 16) s += '<path d="M' + (x + 8) + ' ' + y + 'h7v8h-7zM' + (x + 23) + ' ' + y + 'h7v8h-7z" fill="#f2b53a"/>'; return s; }
      function gast(x, y, f) { return '<circle cx="' + x + '" cy="' + y + '" r="4.5" fill="#8a4b2a"/><path d="M' + (x - 5) + ' ' + (y + 17) + 'v-7a5 5 0 0 1 10 0v7z" fill="' + f + '"/>'; }
      function z(n) {
        var s = '<defs><clipPath id="k6rc"><rect width="420" height="230" rx="10"/></clipPath></defs><g clip-path="url(#k6rc)"><rect width="420" height="230" fill="#bfe0fb"/><circle cx="352" cy="40" r="20" fill="#f7c948"/><path d="M0 150H420V190H0Z" fill="#f2dba6"/><path d="M0 188Q35 180 70 188T140 188T210 188T280 188T350 188T420 188V230H0Z" fill="#3f82d6"/>', i;
        for (i = n; i < 6; i++) { var b = 40 + i * 62; s += '<path d="M' + (b - 34) + ' 151Q' + b + ' 104 ' + (b + 34) + ' 151Z" fill="#5fae74"/><path d="M' + (b - 8) + ' 128q3 -14 1 -18M' + b + ' 128q0 -14 4 -20M' + (b + 8) + ' 129q0 -10 6 -15" stroke="#2f7d4b" stroke-width="2.5" fill="none" stroke-linecap="round"/>'; }
        for (i = 0; i < n; i++) s += haus(20 + i * 62, 44 + (i * 29) % 46);
        for (i = 0; i < n * n; i++) s += gast(14 + (i * 47 + 20) % 392, 156 + (i * 7) % 14, [R, '#2f62b5', '#2f8f5a', '#7a4fb5'][i % 4]);
        for (i = 0; i < n - 1; i++) s += '<path transform="translate(' + (40 + i * 82) + ' ' + (26 + (i % 2) * 24) + ')" d="M0 0h30q8 0 10 5q-2 4 -10 4H6zM14 0L8 -10h5L22 0M14 9L7 19h5L23 9" fill="#fff" stroke="#5c7697" stroke-width="1.3"/>';
        t[0].innerHTML = svg(420, 230, s + '</g>', 'Küstenort mit ' + n + ' Hotels');
        if (!o.mini) bal.forEach(function (x) { x[0].style.width = x[1][n - 1] + '%'; });
      }
      var bal = []; if (!o.mini) {
        [['Einnahmen', [18, 42, 64, 78, 84], G], ['Wasserverbrauch', [12, 26, 46, 70, 95], B], ['Mieten', [15, 22, 40, 68, 94], R]].forEach(function (x) { var p = neu('div', '', 'k6ba'), i = neu('i'), b = neu('b'); i.style.background = x[2]; b.appendChild(i); p.appendChild(neu('span', x[0])); p.appendChild(b); t[1].appendChild(p); bal.push([i, x[1]]); });
        var la = neu('label', '', 'k6sl'), ra = neu('input'); ra.type = 'range'; ra.min = 1; ra.max = 5; ra.value = 2; ra.oninput = function () { z(+ra.value); }; la.appendChild(neu('span', 'Wenige Gäste')); la.appendChild(ra); la.appendChild(neu('span', 'Sehr viele')); ra.setAttribute('aria-label', 'Anzahl der Gäste'); d.appendChild(la); d.appendChild(neu('p', 'Vereinfachtes Modell, keine echten Messwerte.', 'k6kl'));
      } z(o.mini ? 3 : 2);
    },
    satz: function (d, o) {
      var F = { z: ['Zeit', G], g: ['Grund', R], s: ['Subjekt', B], v: ['Prädikat', W], h: ['Hauptsatz', B], n: ['Nebensatz', G], k: ['Bindewort', R], e: ['Verb am Ende', W], a: ['Begleiter', B], r: ['bezieht sich auf „Buch“', G], x: ['Bindewort', R], o: ['', M] },
        S = o.art === 'neben' ? [[['Ich bleibe zu Hause,', 'h'], ['weil', 'k'], ['ich krank', 'n'], ['bin.', 'e']], [['Ich komme mit,', 'h'], ['obwohl', 'k'], ['es regnet.', 'e']]] : o.art === 'dass' ? [[['Das', 'a'], ['Buch,', 'o'], ['das', 'r'], ['ich lese, ist spannend.', 'o']], [['Ich hoffe,', 'o'], ['dass', 'x'], ['du kommst.', 'o']]] : [[['Gestern', 'z'], ['fiel', 'v'], ['wegen des Sturms', 'g'], ['der Unterricht', 's'], ['aus.', 'v']], [['Wegen des Sturms', 'g'], ['fiel', 'v'], ['gestern', 'z'], ['der Unterricht', 's'], ['aus.', 'v']], [['Der Unterricht', 's'], ['fiel', 'v'], ['gestern', 'z'], ['wegen des Sturms', 'g'], ['aus.', 'v']]], i = 0, r = neu('div', '', 'k6sa'); d.appendChild(r);
      function z() { r.textContent = ''; S[i].forEach(function (x) { var b = neu('span'), f = F[x[1]]; b.style.setProperty('--f', f[1]); b.appendChild(neu('b', x[0])); if (f[0]) b.appendChild(neu('small', f[0])); r.appendChild(b); }); } z();
      if (!o.mini) { var k = neu('div', '', 'k6kn'), b = neu('button', o.art ? 'Anderes Beispiel' : 'Satz umstellen'); b.type = 'button'; b.onclick = function () { i = (i + 1) % S.length; z(); }; k.appendChild(b); d.appendChild(k); }
    },
    past: function (d, o) {
      var t = teile(d); t[0].innerHTML = svg(420, 130, '<path d="M24 78H384M374 68L386 78L374 88" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="90" y="62" width="84" height="32" rx="16" fill="' + G + '"/><path d="M300 54V102" stroke="' + B + '" stroke-width="4" stroke-linecap="round"/>' + tx(132, 46, 18, 'last summer', G, 0, 600) + tx(300, 42, 18, 'now', B, 0, 600) + tx(132, 120, 16, 'abgeschlossen', M), 'Zeitstrahl: Die Handlung ist vor jetzt abgeschlossen');
      var S = ['She <b>went</b> to London.', 'She <i>didn’t</i> <b>go</b> to London.', '<i>Did</i> she <b>go</b> to London?']; function z(i) { t[1].innerHTML = '<p class="k6fo">' + S[i] + '</p>'; } z(0); if (!o.mini) d.appendChild(knoepfe(['Aussage', 'Verneinung', 'Frage'], 0, z));
    }
  };
  var W1 = [['Mathe', /br[uü]ch/i, 'bruch'], ['Mathe', /winkel/i, 'winkel'], ['Mathe', /dezimal/i, 'feld'], ['NaWi', /herz|kreislauf/i, 'herz'], ['GeWi', /touris/i, 'reise'], ['Deutsch', /adverbial/i, 'satz'], ['Deutsch', /nebensatz/i, 'satz', 'neben'], ['Deutsch', /das oder dass/i, 'satz', 'dass'], ['Englisch', /past/i, 'past']];
  window.k6Bild = function (f, titel, o) {
    o = o || {}; var w = W1.filter(function (x) { return x[0] === f && x[1].test(titel || ''); })[0]; if (!w || o.bsp && !/bruch|winkel|herz/.test(w[2])) return null;
    var d = neu('div', '', 'k6bi k6b-' + w[2] + (o.mini ? ' mini' : '')); o.art = w[3]; A[w[2]](d, o); if (o.mini) d.setAttribute('aria-hidden', 'true'); return d;
  };
})();

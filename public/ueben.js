// Ueben: feste Aufgaben fuer die Standardkarten, Warteanimation, Klasse und Lehrplan fuer neue Aufgaben, Name des Kindes.
// Vorhandene Funktionen bleiben bestehen und werden nur umhuellt. Vorhandene Aufgaben und Lernstaende werden nie ersetzt.
(function () {
  function $(i) { return document.getElementById(i); }
  function neu(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }
  function kindVon(u) { return (window.KIDS || []).filter(function (k) { return (k.up || []).indexOf(u) >= 0; })[0] || window.KC; }

  // Standardkarten: fuer welche Klassen sie laut Lehrplan passen
  var KL = { 'b-Mathe-rechnenbis100': [2, 2], 'b-Mathe-einmaleins': [2, 4], 'b-Mathe-rechnenmitgeld': [3, 4], 'b-Mathe-zahlenfolgen': [2, 3], 'b-Mathe-sachaufgaben': [2, 3], 'b-Deutsch-nomenverbenundadjektive': [2, 4], 'b-Deutsch-wörtlicherede': [3, 4] };
  window.mfPasst = function (k, u) { var r = u && u.builtin && KL[u.id], n = parseInt(k && k.klasse, 10); return !r || !n || (n >= r[0] && n <= r[1]); };
  var rl = window.rebuildLern;
  window.rebuildLern = function () {
    var r = rl.apply(this, arguments);
    try { var o = window.LERN; Object.keys(o).forEach(function (f) { o[f] = o[f].filter(function (c) { var u = c.uid && window.upById(c.uid); return !u || window.mfPasst(window.KC, u); }); }); } catch (e) {}
    name(); return r;
  };
  var md = window.memDue;
  window.memDue = function () { return md.apply(this, arguments).filter(function (e) { return window.mfPasst(window.KC, window.upById(e.uid)); }); };

  // Feste Aufgaben erst laden, wenn sie gebraucht werden
  var POOL = null;
  function pool() { if (!POOL) POOL = fetch('/aufgaben.json').then(function (r) { if (!r.ok) throw new Error('pool'); return r.json(); }).catch(function () { POOL = null; return {}; }); return POOL; }
  var ma = window.makeAufg;
  window.makeAufg = function (u, more, fresh) {
    if (!u || !u.builtin || fresh) return ma.apply(this, arguments);
    var L = Math.max(1, window.LVN.indexOf(more && u.mix && u.mix.st || '')); if (!more || !(u.mix && window.LVN.indexOf(u.mix.st) > 0)) L = window.lvOf(u);
    return pool().then(function (P) {
      var have = (u.aufg || []).map(window.wrKey), add = (P[u.id] || []).filter(function (t) { return t.lv === L && have.indexOf(window.wrKey(t)) < 0; });
      if (add.length) { u.aufg = (u.aufg || []).concat(JSON.parse(JSON.stringify(add))); window.save(); return add.length; }
      if (P[u.id] && window.BLD[u.id]) throw new Error('voll');
      return ma(u, more, fresh);
    });
  };

  // Neue Aufgaben der KI: Klasse, Lehrplan und Lern-Gedaechtnis mitgeben
  var ct = window.covTxt;
  window.covTxt = function (u) {
    var t = ct.apply(this, arguments), k = kindVon(u);
    try {
      var th = window.rlpFor(u.f, k.klasse, k.land).slice(0, 12), w = (k.mem || []).filter(function (e) { return e.uid === u.id && e.st === 'wackelt'; }).map(function (e) { return String(e.th).replace(/[„“"\n]/g, ''); }).slice(0, 4);
      t += 'Das Kind geht in Klasse ' + k.klasse + (k.schule && k.klasse >= 5 ? ' (' + k.schule + ')' : '') + (k.land ? ' in ' + k.land : '') + '. Wortwahl, Zahlenraum und Anspruch passen genau zu dieser Klasse, nicht zu leicht und nicht zu schwer. Leicht, mittel und schwer sind immer im Vergleich zu dieser Klasse gemeint. ' +
        (th.length ? 'Der Lehrplan nennt für diese Klasse in ' + u.f + ' unter anderem: ' + th.join('; ') + '. Das ist nur der Rahmen, das Thema gibt das Material vor. ' : '') +
        (w.length ? 'Bei diesen Teilthemen ist das Kind noch unsicher, dazu gibt es etwas mehr Aufgaben: ' + w.join('; ') + '. ' : '') + '\n';
    } catch (e) {}
    return t;
  };
  var as = window.aufgSpec;
  window.aufgSpec = function () {
    return as.apply(this, arguments).replace('; Antworten höchstens 6 Wörter', '; das Kind soll etwas lösen oder anwenden, frage nie Merksätze oder Selbstverständliches ab (schlecht: „Beim Minus nimmst du weg. Stimmt das?“), in Mathe sind es konkrete Rechenaufgaben und Sachaufgaben mit eigenen, passenden Zahlen$&');
  };

  // Warteanimation: Vivi legt die Aufgaben zurecht
  function warte(u, was) {
    var P = $('play'), F = $('fokus'), alt = ['lern', 'play', 'quiz', 'lenpick', 'qwrap'].map(function (i) { return [$(i), $(i).hidden]; }).concat([[F, F.hidden]]);
    alt.forEach(function (x) { x[0].hidden = true; }); P.innerHTML = '';
    var k = neu('div', '', 'kst mfw'), b = neu('div', '', 'mfw-b'), v = neu('div', '', 'mfw-v'), s = neu('div', '', 'mfw-s'), t = neu('p', '', 'mfw-t'), d = neu('div', '', 'mfw-d'), i;
    b.setAttribute('aria-hidden', 'true'); t.setAttribute('role', 'status');
    [window.FI[u.f] || '📘', '✏️', '🎯'].forEach(function (x) { s.appendChild(neu('span', x)); });
    v.appendChild(window.viviFace(96, 'happy', window.viviCos(u))); b.appendChild(s); b.appendChild(v);
    for (i = 0; i < 3; i++) d.appendChild(neu('i'));
    k.appendChild(b); k.appendChild(neu('h3', was)); k.appendChild(t); k.appendChild(d);
    k.appendChild(window.btn('Abbrechen', function () { window.closePlay(); }, 'btn mute'));
    P.appendChild(k); P.hidden = false; F.hidden = false; F.scrollIntoView();
    var T = ['Vivi schaut sich deine Karte an.', 'Vivi denkt sich Aufgaben für dich aus.', 'Vivi legt die leichten Aufgaben nach vorn.', 'Gleich geht es los.'], n = 0;
    t.textContent = T[0]; var iv = setInterval(function () { if (!k.isConnected || n >= T.length - 1) return clearInterval(iv); t.textContent = T[++n]; }, 3500);
    return { da: function () { return k.isConnected && !P.hidden && !F.hidden; }, zurueck: function () { clearInterval(iv); P.innerHTML = ''; alt.forEach(function (x) { x[0].hidden = x[1]; }); }, ende: function () { clearInterval(iv); } };
  }
  function mind(p, ms) { return Promise.all([p, new Promise(function (r) { setTimeout(r, ms); })]).then(function (x) { return x[0]; }); }

  window.prepPlay = function (u, b, m, more, fresh, alt) {
    if (b.disabled) return; b.disabled = true; var w = warte(u, 'Deine Aufgaben kommen');
    mind(window.makeAufg(u, more, fresh), 1300).then(function () {
      w.ende(); b.disabled = false; var da = w.da(); window.rebuildLern(); if (window.CF && !(!da && !$('play').hidden)) window.fachRender(); if (da) sp(u.id, 'ueben');
    }).catch(function (e) {
      b.disabled = false; if (w.da()) w.zurueck(); else w.ende();
      m.textContent = e && e.message === 'nosample' ? 'Neue Aufgaben gehen gerade nicht. Bitte frag deine Eltern.' : 'Das hat gerade nicht geklappt. Versuch es später nochmal.'; if (alt) alt();
    });
  };

  // Standardkarten: frueher von der KI gebaute Fragen bleiben gespeichert, gezeigt werden aber die geprueften festen Aufgaben
  function fest(u, L) { return (u.aufg || []).filter(function (t) { return t.fest && (!L || t.lv === L); }).length; }
  var pt = window.playTasks;
  window.playTasks = function (u) { var r = pt.apply(this, arguments); return u && u.builtin && fest(u) ? r.filter(function (t) { return t.fest; }) : r; };

  // Neue Stufe: erst starten, wenn es wirklich Aufgaben auf dieser Stufe gibt. Sonst kaemen noch einmal die leichteren.
  var PEND = {}, lb = window.lvBuild;
  window.lvBuild = function (u, L) { var k = u.id + '|' + L; if (PEND[k]) return PEND[k]; var p = PEND[k] = lb.apply(this, arguments); function f() { delete PEND[k]; } p.then(f, f); return p; };
  var sp = window.startPlay;
  window.startPlay = function (id, mode, opt) {
    var u = window.upById(id), self = this, a = arguments;
    if (u && mode === 'ueben' && !window.PREVIEW && u.text && u.t !== 'Vokabelliste' && (u.aufg || []).length && !window.uebResume(u) && !window.uebDone(u) && window.lvOf(u) > 1 && window.lvCnt(u, window.lvOf(u)) < 6) {
      var w = warte(u, 'Stufe ' + window.LVT[window.lvOf(u)] + ' wird vorbereitet');
      mind(window.lvBuild(u, window.lvOf(u)), 1300).catch(function () {}).then(function () { w.ende(); if (w.da()) sp.apply(self, a); });
      return;
    }
    var rs = window.KC && window.KC.rs;
    if (u && u.builtin && KL[u.id] && !window.PREVIEW && (u.aufg || []).length && !fest(u, window.lvOf(u)) && !(rs && rs.uid === u.id && rs.mode === mode)) {
      var w2 = warte(u, 'Deine Aufgaben kommen');
      mind(window.makeAufg(u), 900).catch(function () {}).then(function () { w2.ende(); if (w2.da()) sp.apply(self, a); });
      return;
    }
    return sp.apply(this, a);
  };

  // Startseite des Kindes: zeigen, wer angemeldet ist
  function name() {
    try {
      var k = window.KC, h = $('kwer'), sec = $('kind'); if (!sec || !k) return;
      if (!h) { h = neu('div', '', 'kwer'); h.id = 'kwer'; sec.insertBefore(h, sec.querySelector('.topbar').nextSibling); }
      h.innerHTML = ''; if (!k.name || k.name === 'Mein Kind') { h.hidden = true; return; }
      h.hidden = false; h.appendChild(neu('b', 'Hallo ' + k.name + '! 👋')); if (k.klasse) h.appendChild(neu('span', 'Klasse ' + k.klasse));
    } catch (e) {}
  }
  var tb = window.tab; if (typeof tb === 'function') window.tab = function () { var r = tb.apply(this, arguments); name(); return r; };
  try { if (window.KC) { window.rebuildLern(); } } catch (e) {}
})();

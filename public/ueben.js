// Ueben: feste Aufgaben fuer die Standardkarten, Warteanimation, Klasse und Lehrplan fuer neue Aufgaben, Name des Kindes.
// Vorhandene Funktionen bleiben bestehen und werden nur umhuellt. Vorhandene Aufgaben und Lernstaende werden nie ersetzt.
(function () {
  function $(i) { return document.getElementById(i); }
  function neu(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }
  function kindVon(u) { return (window.KIDS || []).filter(function (k) { return (k.up || []).indexOf(u) >= 0; })[0] || window.KC; }

  // Standardkarten: fuer welche Klassen sie laut Lehrplan passen
  var KL = { 'b-Mathe-rechnenbis100': [2, 2], 'b-Mathe-einmaleins': [2, 4], 'b-Mathe-rechnenmitgeld': [3, 4], 'b-Mathe-zahlenfolgen': [2, 3], 'b-Mathe-sachaufgaben': [2, 3], 'b-Deutsch-nomenverbenundadjektive': [2, 4], 'b-Deutsch-wörtlicherede': [3, 4] };
  var NEU = window.MF_KARTEN || []; NEU.forEach(function (c) { KL[c.id] = [c.kl[0], c.kl[1], c.land]; });
  window.mfPasst = function (k, u) { var r = u && u.builtin && KL[u.id], n = parseInt(k && k.klasse, 10); return !r || !n || (n >= r[0] && n <= r[1] && (!r[2] || r[2].indexOf(k.land || 'Berlin') >= 0)); };
  // Grundbestand merken und je Kind nur die passenden neuen Karten dazulegen
  var BASIS = null;
  function bestand() {
    if (!BASIS) BASIS = window.LERN0 || window.LERN; var o = {}, k = window.KC;
    Object.keys(BASIS).forEach(function (f) { o[f] = BASIS[f].slice(); });
    if (k) NEU.forEach(function (c) { if (!window.mfPasst(k, { id: c.id, builtin: 1 })) return; (o[c.f] = o[c.f] || []).push(c.karte = c.karte || { k: c.k, kurz: 'Lernkarte', wo: c.wo, merk: c.merk, bsp: c.bsp, st: c.st }); });
    window.LERN0 = o;
  }
  var rl = window.rebuildLern;
  window.rebuildLern = function () {
    try { bestand(); } catch (e) {}
    var r = rl.apply(this, arguments);
    try { var o = window.LERN; Object.keys(o).forEach(function (f) { o[f] = o[f].filter(function (c) { var u = c.uid && window.upById(c.uid); return !u || window.mfPasst(window.KC, u); }); }); } catch (e) {}
    name(); return r;
  };
  var md = window.memDue;
  window.memDue = function () { return md.apply(this, arguments).filter(function (e) { return window.mfPasst(window.KC, window.upById(e.uid)); }); };

  // Feste Aufgaben erst laden, wenn sie gebraucht werden
  var POOL = null;
  function hol(d) { return fetch(d).then(function (r) { if (!r.ok) throw new Error('pool'); return r.json(); }); }
  function pool() { if (!POOL) POOL = Promise.all([hol('/aufgaben.json'), hol('/aufgaben2.json')]).then(function (x) { return Object.assign({}, x[0], x[1]); }).catch(function () { POOL = null; return {}; }); return POOL; }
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
        (w.length ? 'Bei diesen Teilthemen ist das Kind noch unsicher: ' + w.join('; ') + '. Etwa die Hälfte der Aufgaben übt genau das, von verschiedenen Seiten und in kleinen Schritten. ' : '') + '\n';
      // Genau das, was in Uebung oder letztem Abschlusstest nicht geklappt hat
      var a0 = (u.ka || [])[0], sw = a0 ? (a0.aufg || []).filter(function (x, i) { return a0.pkt && a0.pkt[i] !== null && a0.pkt[i] < x.p * 0.75; }).map(function (x) { return x.q; }) : [], wr = (k.wr || []).filter(function (e) { return e.uid === u.id; }).map(function (e) { return e.lb; });
      sw = sw.concat(wr).filter(Boolean).map(function (x) { return String(x).replace(/\s+/g, ' ').slice(0, 160); }).slice(0, 8);
      if (sw.length) t += 'Diese Aufgaben haben zuletzt nicht geklappt. Übe die Fähigkeit dahinter mit ganz neuen Aufgaben, wiederhole sie nicht wörtlich:\n' + sw.join('\n') + '\n';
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
    if (u && mode === 'ueben' && !window.PREVIEW && u.text && u.t !== 'Vokabelliste' && (u.aufg || []).length && !window.uebResume(u) && !window.uebDone(u) && window.lvOf(u) > 1 && (window.lvCnt(u, window.lvOf(u)) < 6 || !u.builtin && window.snFresh(u, window.lvOf(u)) < 12 && (u.aufg || []).length < 200)) {
      var w = warte(u, 'Stufe ' + window.LVT[window.lvOf(u)] + ' wird vorbereitet');
      mind(window.lvBuild(u, window.lvOf(u)), 1300).catch(function () {}).then(function () { w.ende(); if (w.da()) sp.apply(self, a); });
      return;
    }
    // Noch einmal ueben: erst neue Fragen derselben Stufe bauen, wenn kaum noch unbekannte da sind
    if (u && mode === 'ueben' && opt === true && !u.builtin && !window.PREVIEW && u.text && u.t !== 'Vokabelliste' && !window.uebResume(u) && window.uebDone(u) && window.snFresh(u, window.lvOf(u)) < 8 && (u.aufg || []).length < 220) {
      var w3 = warte(u, 'Neue Aufgaben für dich');
      mind(Promise.race([window.lvBuild(u, window.lvOf(u)), new Promise(function (_, x) { setTimeout(x, 60000); })]), 1300).catch(function () {}).then(function () { w3.ende(); if (w3.da()) sp.apply(self, a); });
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

  // Themen aus dem Lehrplan: Kinder ohne hinterlegtes Bundesland (vor der Auswahl angelegt) gelten wie im Eltern-Bereich als Berlin/Brandenburg
  var rf = window.rlpFor;
  window.rlpFor = function (f, kl, land) { return rf.call(this, f, kl, land || 'Berlin'); };

  // Vivi auf der Startseite: Vorschlaege aus allen Faechern des Kindes, passend zu Klasse und Lehrplan
  var MIX = 0, START = 0, vs = window.vSay;
  function zufall(l, s) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; var j = Math.floor(s / 233280 * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
  // Kindgerechte Kurznamen fuer lange Lehrplan-Themen
  var NAME = { 'Rechtschreiben: Laute und Buchstaben': 'Richtig schreiben', 'Sachtexte: Liste, Tabelle, Kinderlexikon': 'Sachtexte lesen', 'Sachtexte: Beschreibung und Diagramm': 'Sachtexte lesen', 'Medien: Website und Kurznachricht': 'Webseiten und Nachrichten', 'Erde: Unser Platz im All und Lebensräume': 'Die Erde im Weltall', 'Erde: Europa, Deutschland und Berlin': 'Europa und Deutschland', 'Markt: Einkaufen, Geld und gesunde Ernährung': 'Einkaufen und gesund essen', 'Tier: Tiere einteilen, Haustiere, Dinosaurier': 'Tiere und Dinosaurier', 'Wohnen: Wie Menschen früher und heute wohnen': 'Wohnen früher und heute', 'Kind: Unser Körper und die Rechte von Kindern': 'Körper und Kinderrechte', 'Rad: Verkehr, Fahrradfahren und Erfindungen': 'Fahrrad und Verkehr', 'Wasser: Vorkommen, Lebensraum und Nutzung': 'Wasser', 'Ernährung: Wie werden Menschen satt?': 'Wie werden alle satt?', 'Wasser: Natur und Nutzung durch den Menschen': 'Wasser und Natur', 'Demokratie: Mitbestimmung und Gleichberechtigung': 'Mitbestimmen in der Demokratie', 'Kinderwelten: Kindheit und Kinderrechte': 'Kinderrechte', 'Medien: Von der Schrift bis zum Internet': 'Von der Schrift zum Internet', 'Zeit: Früher und heute': 'Früher und heute' };
  function ideen() {
    var k = window.KC, s = Math.floor(Date.now() / 864e5) * 7 + MIX * 131 + 11, o = [], je = {};
    zufall(window.fachList(), s).forEach(function (f, i) {
      var l = (window.LERN[f] || []).filter(function (c) { var u = c.uid && window.upById(c.uid); return u && u.builtin && !window.uebDone(u); }).map(function (c) { return { f: f, t: c.k, k: c.k }; });
      window.rlpFor(f, k.klasse, k.land).forEach(function (t) { var z = t.indexOf(':'), kurz = NAME[t] || (z > 0 && t.length > 32 ? t.slice(0, z).trim() : t); if (kurz.length <= 42) l.push({ f: f, t: kurz, topic: t }); });
      l = zufall(l, s + i * 17); if (!MIX) l.sort(function (a, b) { return (b.k ? 1 : 0) - (a.k ? 1 : 0); }); // fertige Karten zuerst: sofort da, ohne KI
      je[f] = l;
    });
    for (var r = 0; r < 6 && o.length < 6; r++) Object.keys(je).forEach(function (f) { if (o.length < 6 && je[f][r]) o.push(je[f][r]); });
    if (!o.length) window.fachList().slice(0, 8).forEach(function (f) { o.push({ f: f, t: f, fach: 1 }); });
    return o;
  }
  window.mfIdeen = ideen;
  function zeig(x) {
    if (x.fach) { window.goFach(x.f); return; }
    if (x.k) { window.goFach(x.f); window.openLearn(x.f, x.k); return; }
    vs(x.f + ': „' + (x.topic || x.t) + '“. Soll ich dir dazu eine Lernkarte bauen?', [], [{ l: 'Ja, Lernkarte bauen', f: function () { START = 0; window.vBuild(x.f, x.topic); } }, { l: 'Etwas anderes', f: function () { MIX++; window.vHome(); } }]); rueck(true);
  }
  function rueck(an) { var v = $('vreset'), b = v && v.querySelector('button'); if (!v) return; v.hidden = !an; if (b) b.textContent = '← Zurück zu den Vorschlägen'; }
  window.vSay = function (t, chips) {
    if (chips !== window.VK || window.CF || !window.KC) { START = 0; rueck(!window.CF); return vs.apply(this, arguments); }
    var anf = /^Hallo, ich bin Vivi/.test(t), l = []; try { l = ideen(); } catch (e) {}
    if (!l.length) { rueck(!anf); return vs.apply(this, arguments); }
    START = anf ? 1 : 0; vs.call(this, anf ? 'Ich bin Vivi. Was möchtest du heute lernen? Tippe auf ein Thema oder schreib mir dein eigenes.' : t, []);
    var c = $('vch'); l.forEach(function (x) { var b = neu('button', (window.FI[x.f] || '📘') + ' ' + x.t, 'vc'); b.type = 'button'; b.title = x.f; b.setAttribute('aria-label', x.f + ': ' + x.t); b.onclick = function () { zeig(x); }; c.appendChild(b); });
    var m = neu('button', '🔄 Andere Themen', 'vc mfmehr'); m.type = 'button'; m.onclick = function () { MIX++; window.vHome(); }; c.appendChild(m);
    rueck(!anf);
  };

  // Startseite des Kindes: zeigen, wer angemeldet ist
  var LETZT = '';
  function name() {
    try {
      var k = window.KC, h = $('kwer'), sec = $('kind'); if (!sec || !k) return;
      if (!h) { h = neu('div', '', 'kwer'); h.id = 'kwer'; sec.insertBefore(h, sec.querySelector('.topbar').nextSibling); }
      h.innerHTML = ''; if (!k.name || k.name === 'Mein Kind') { h.hidden = true; return; }
      if (LETZT !== k.id + '|' + k.klasse + '|' + k.land) { LETZT = k.id + '|' + k.klasse + '|' + k.land; if (!window.CF && !$('kind').hidden) window.vHome(); }
      h.hidden = false; h.appendChild(neu('b', 'Hallo ' + k.name + '! 👋')); if (k.klasse) h.appendChild(neu('span', 'Klasse ' + k.klasse));
    } catch (e) {}
  }
  var tb = window.tab; if (typeof tb === 'function') window.tab = function () { var r = tb.apply(this, arguments); name(); return r; };
  try { if (window.KC) { window.rebuildLern(); } } catch (e) {}
})();

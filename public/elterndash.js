// Elternbereich neu geordnet: Startseite, So laeuft es, Lernkarte erstellen, Schule. Nur Anzeige:
// Vorhandene Karten, Formulare und Knoepfe werden weiterverwendet und umsortiert. Der Lehrkraft-Bereich bleibt, wie er ist.
(function () {
  function $(i) { return document.getElementById(i); }
  function neu(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }
  function kn(x, fn, c) { var b = neu('button', x, c === undefined ? 'btn' : c); b.type = 'button'; b.onclick = fn; return b; }
  function eltern() { return window.ROLE !== 'l'; }
  var AUF = {};
  // ---------- Gestaltung ab Januar 2027: dieselbe Sprache wie die Lernkarten ----------
  var IC = { kurve: 'M4 18l5-6 4 3 7-9', buch: 'M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5zM12 6v13', kal: 'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4', kopf: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20c1-4 4-5 7-5s6 1 7 5', schl: 'M14.5 4a5.5 5.5 0 1 1-4.300 8.900L4 19v2h3v-2h2v-2h2l1.800-1.800M15.500 8.500h.01', pf: 'M9 6l6 6-6 6', plus: 'M12 5v14M5 12h14', menu: 'M4 8h16M4 16h16', stift: 'M5 19l1-4L16 5l3 3L9 18z', zur: 'M19 12H5M11 6l-6 6 6 6', vor: 'M5 12h14M13 6l6 6-6 6', zu: 'M6 6l12 12M18 6L6 18', haus: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', frage: 'M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 18h.01', raus: 'M10 5H5v14h5M14 8l4 4-4 4M18 12H9', karte: 'M3 7h18v11H3zM3 11h18', zahn: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4.500v5M6.500 14.500v5', glocke: 'M6 16v-5a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4', lupe: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4 4' };
  function ic(n, z) { return '<svg width="' + (z || 24) + '" height="' + (z || 24) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + IC[n] + '"/></svg>'; }
  function ik(n, fn, c, l) { var b = kn('', fn, c); b.innerHTML = ic(n); if (l) b.setAttribute('aria-label', l); return b; }
  function ohneEmo(t) { return String(t || '').replace(/^[^\p{L}\p{N}„"]+/u, ''); }
  var HUEGEL = '<svg viewBox="0 0 390 120" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="M0 44Q97 8 195 38T390 32V120H0Z"/><path class="b" d="M0 82Q117 54 242 80T390 72V120H0Z"/></svg>';
  function vivi(z, cos, mood) { var v = window.viviFace(z, mood || null, cos || ''); v.setAttribute('aria-hidden', 'true'); return v; }
  // Blaue Buehne oben. o: { zu, balken, name, rechts, titel, satz, vivi, mood }
  function buehne(bd, o) {
    var b = neu('header', '', 'enb' + (o.klein ? ' klein' : '')), h = neu('div', '', 'enh'), k = neu('div', '', 'enk'), t = neu('h1', o.titel), x = neu('p', o.satz || ''), v = neu('div', '', 'env'); h.innerHTML = HUEGEL; b.appendChild(h);
    if (o.zurueck) k.appendChild(ik(o.kreuz ? 'zu' : 'zur', o.zurueck, 'enr', o.kreuz ? 'Schließen' : 'Zurück zur Startseite')); if (o.logo) k.appendChild(o.logo);
    var ba = null; if (o.balken) { ba = neu('div', '', 'enp'); k.appendChild(ba); } else k.appendChild(neu('span', o.name || '', 'enn')); (o.rechts || []).forEach(function (e) { k.appendChild(e); }); b.appendChild(k); b.appendChild(t); b.appendChild(x); v.appendChild(vivi(128, o.vivi, o.mood)); b.appendChild(v); bd.appendChild(b);
    b.setz = function (n, ti, vi, mo) { if (ba && n) { ba.textContent = ''; [1, 2, 3].forEach(function (i) { ba.appendChild(neu('i', '', i <= n ? 'an' : '')); }); ba.setAttribute('role', 'img'); ba.setAttribute('aria-label', 'Schritt ' + n + ' von 3'); } if (ti) t.textContent = ti; if (vi !== undefined || mo) { v.textContent = ''; v.appendChild(vivi(128, vi, mo)); } }; return b;
  }
  function inhalt(bd) { var c = neu('div', '', 'eni'); bd.appendChild(c); return c; }
  function abschnitt(c, t, k) { var a = neu('section', '', 'ens' + (k ? ' ' + k : '')); if (t) a.appendChild(neu('h2', t)); if (c) c.appendChild(a); return a; }
  function zeile(i, t, u, fn) { var z = kn('', fn, 'enz'), r = neu('span', '', 'eni0'), g = neu('span', '', 'g'); r.innerHTML = ic(i); z.appendChild(r); g.appendChild(neu('b', t)); if (u) g.appendChild(neu('small', u)); z.appendChild(g); if (fn) z.insertAdjacentHTML('beforeend', '<span class="pf">' + ic('pf', 22) + '</span>'); else z.disabled = true; return z; }
  var KOPF = null;
  function kosVon(k) { var g = geuebt(k)[0], u = (k.up || []).filter(function (x) { return !x.builtin && !x.arch; })[0]; try { return window.viviCos(g ? { f: g.f, title: '' } : u || { f: (k.faecher || [])[0] || 'Mathe', title: '' }); } catch (e) { return ''; } }
  // Auf- und zuklappen, Zustand bleibt beim Neuzeichnen erhalten
  function klapp(id, titel, unter, auf) { var d = neu('details', '', 'edk'), s = neu('summary'), t = neu('span'); t.appendChild(neu('b', titel)); if (unter) t.appendChild(neu('small', unter)); s.appendChild(t); d.appendChild(s); d.open = AUF[id] === undefined ? !!auf : AUF[id]; d.ontoggle = function () { AUF[id] = d.open; }; return d; }
  function wie(l, a) { return [].filter.call(l, function (e) { return e.textContent.indexOf(a) === 0; })[0] || null; }
  function tagVon(z) { var d = new Date(z); return isNaN(d) ? '' : new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
  function geuebt(k) { return (k.pl || []).filter(function (p) { return !p.pv; }).concat(k.H || []).map(function (p) { return { d: tagVon(p.ts), f: p.fach || p.f || 'Mathe', ts: p.ts }; }).filter(function (x) { return x.d; }).sort(function (a, b) { return a.ts < b.ts ? 1 : -1; }); }
  function oeffne(k, tab, uid) { window.EM = k.id; window.ETAB = tab || 'ueb'; window.UOPEN = uid || null; window.EMSG = ''; window.UKS = k.id; window.upDiscard(); window.UADD = null; window.UEDIT = null; window.UMIX = null; window.UDONE = null; window.UMSG = ''; window.NEUWEG = null; }
  function geh(k, tab, uid) { oeffne(k, tab, uid); window.eRender(); window.scrollTo(0, 0); }
  function neueKarte(k, fach, thema) { oeffne(k, 'neu'); if (fach) window.UFA = fach; else window.UFA = ''; if (thema) window.USTICH = thema; window.eRender(); window.scrollTo(0, 0); }

  // Woche: an welchen Tagen wurde geuebt
  function woche(k) {
    var w = neu('div', '', 'edwo'), mo = window.monOf(window.TODAY), g = geuebt(k), tage = {}, n = 0; g.forEach(function (x) { tage[x.d] = 1; });
    ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].forEach(function (t, i) { var d = window.addD(mo, i), s = neu('span', t, (tage[d] ? 'ja' : '') + (d === window.TODAY ? ' heute' : '')); if (tage[d]) n++; w.appendChild(s); });
    var tx = n ? 'Diese Woche an ' + n + (n === 1 ? ' Tag' : ' Tagen') + ' geübt, zuletzt ' + g[0].f : g.length ? 'Zuletzt am ' + window.fmt(g[0].d) + ' geübt, ' + g[0].f : 'Noch nicht geübt. Alles ist freiwillig.';
    w.setAttribute('role', 'img'); w.setAttribute('aria-label', tx); w.satz = tx; return w;
  }


  // 1. Startseite
  function anstehend(k) {
    var l = [];
    if (window.mfPwLine) { var p = window.mfPwLine(k).textContent; if (/^Gesperrt/.test(p)) l.push({ i: 'schl', t: 'Anmeldung von ' + k.name + ' gesperrt', s: 'Bitte ein neues Passwort vergeben', z: 'prof', o: 0 }); else if (/^Noch kein/.test(p)) l.push({ i: 'schl', t: 'Passwort für ' + k.name + ' festlegen', s: 'Dann kann ' + k.name + ' sich selbst anmelden', z: 'prof', o: 1 }); }
    if (window.mfBillLine && /fehlgeschlagen|beendet|nicht freigeschaltet/i.test(window.mfBillLine(k).textContent || '')) l.push({ i: 'karte', t: 'Abo für ' + k.name + ' prüfen', s: window.mfBillLine(k).textContent, z: 'prof', o: 0 });
    (k.evs || []).filter(function (e) { var n = window.dayDiff(e.d); return n >= 0 && n <= 14; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; }).slice(0, 2).forEach(function (e) { var n = window.dayDiff(e.d); l.push({ i: 'kal', t: (e.t === 'arbeit' ? 'Klassenarbeit' : 'Test') + (n === 0 ? ' heute' : n === 1 ? ' morgen' : ' in ' + n + ' Tagen'), s: k.name + ', ' + e.x, z: 'term', o: 2 + n }); });
    var st = window.stNew(k).length; if (st) l.push({ i: 'glocke', t: st + (st > 1 ? ' neue Einträge' : ' neuer Eintrag') + ' von ' + k.name, s: 'Im Stundenplan', z: 'unt', o: 5 });
    return l.map(function (x) { x.k = k; return x; });
  }
  var altAll = window.eAll, NB = null;
  // Ein Satz zum Kind: Karten, was sitzt, was noch wackelt
  function kurz(k) {
    var n = (k.up || []).filter(function (u) { return !u.builtin && !u.arch; }).length, m = k.mem || [], w = m.filter(function (x) { return x.st === 'wackelt'; })[0], s = m.filter(function (x) { return x.st === 'sitzt'; })[0], p = neu('p', '', 'enku'), g = geuebt(k).length;
    p.appendChild(document.createTextNode(n ? n + (n === 1 ? ' Lernkarte.' : ' Lernkarten.') : 'Noch keine Lernkarte.')); if (s) p.appendChild(document.createTextNode(' „' + s.th + '“ sitzt' + (w ? ', ' : '.'))); if (w) { if (!s) p.appendChild(document.createTextNode(' ')); p.appendChild(neu('mark', w.th)); p.appendChild(document.createTextNode(' wackelt noch.')); } if (!g && !m.length) p.appendChild(document.createTextNode(' Noch nicht geübt, alles ganz in Ruhe.')); return p;
  }
  function einst(c, duo) { if (!duo || !duo.childNodes.length) return; var d = klapp('set', 'Einstellungen', 'Zweites Elternteil, Abo, Kündigung, Hilfe', false); d.id = 'enset'; d.classList.add('ens'); d.appendChild(duo); c.appendChild(d); }
  function fragen() { var f = $('faqbtn'); if (f) f.click(); }
  function einstellungen() { AUF.set = true; window.eHome(); var d = $('enset'); if (d) { d.open = true; d.scrollIntoView({ block: 'start' }); } }
  function neuesKind() { if (window.EM !== 'all' || window.EDIT) window.eHome(); if (NB) NB.click(); }
  function eintraege() { var l = [['haus', 'Start', function () { window.eHome(); }, window.EM === 'all' && !window.EDIT]]; window.KIDS.forEach(function (k) { if (!window.isPh(k)) l.push(['kopf', k.name, function () { geh(k, 'ueb'); }, window.EM === k.id]); }); l.push(['plus', 'Weiteres Kind hinzufügen', neuesKind, window.EDIT === 'new']); l.push(['frage', 'Wichtigste Fragen', fragen]); l.push(['zahn', 'Einstellungen', einstellungen]); l.push(['raus', 'Abmelden', function () { window.logout(); }]); return l; }
  function knopf(x, zu) { var b = kn('', function () { if (zu) zu(); x[2](); }, 'enl'); b.innerHTML = ic(x[0]); b.appendChild(document.createTextNode(x[1])); if (x[3]) b.setAttribute('aria-current', 'page'); return b; }
  // Handy: Menue als Blatt von unten
  function menue() {
    if ($('enmenu')) return; var w = neu('div', '', 'enmw'), b = neu('div', '', 'enm'), vor = document.activeElement; w.id = 'enmenu'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-label', 'Menü'); function zu() { document.removeEventListener('keydown', ta, true); w.remove(); if (vor && vor.isConnected) vor.focus({ preventScroll: true }); } function ta(e) { if (e.key === 'Escape') { e.stopPropagation(); zu(); } }
    eintraege().forEach(function (x) { b.appendChild(knopf(x, zu)); }); var s = kn('Schließen', zu, 'btn mute'); b.appendChild(s); w.onclick = function (e) { if (e.target === w) zu(); }; w.appendChild(b); $('eltern').appendChild(w); document.addEventListener('keydown', ta, true); b.firstChild.focus({ preventScroll: true });
  }
  function menueKopf() { var r = neu('div', '', 'enkl'); r.innerHTML = '<img src="/logo.svg" alt="Malefin" width="110" height="40">'; r.appendChild(ik('menu', menue, 'enr dunkel', 'Menü öffnen')); return r; }
  // Computer: feste Leiste links
  function leiste() {
    var E = $('eltern'), a = $('enseite'); if (!a) { a = neu('aside', '', 'ena'); a.id = 'enseite'; a.setAttribute('aria-label', 'Elternbereich'); E.insertBefore(a, E.firstChild); } a.textContent = ''; var h = neu('div', '', 'enh'), i = neu('div', '', 'enai'), lo = neu('span', '', 'enlogo'), v = neu('div', '', 'enav'); h.innerHTML = HUEGEL; lo.innerHTML = '<img src="/logo.svg" alt="Malefin" width="108" height="39">'; a.appendChild(h); i.appendChild(lo); eintraege().forEach(function (x) { if (/^Weiteres/.test(x[1])) x[1] = 'Weiteres Kind'; i.appendChild(knopf(x)); }); v.appendChild(vivi(170, 'zwinkert')); i.appendChild(v); a.appendChild(i);
  }
  window.eAll = function (bd) {
    if (!eltern()) return altAll.apply(this, arguments);
    var tmp = neu('div'); altAll.call(this, tmp);
    var ks = window.KIDS.filter(function (k) { return !window.isPh(k); }), an = []; ks.forEach(function (k) { an = an.concat(anstehend(k)); }); an.sort(function (a, b) { return a.o - b.o; });
    var nb = wie(tmp.querySelectorAll('.kgrid .btn'), '+ Kind'), duo = tmp.querySelector('.eduo'), lz = ks.map(function (k) { return { k: k, g: geuebt(k)[0] }; }).filter(function (x) { return x.g; }).sort(function (a, b) { return a.g.ts < b.g.ts ? 1 : -1; })[0], n = lz ? -window.dayDiff(lz.g.d) : 0;
    NB = nb; if (nb) nb.addEventListener('click', function () { setTimeout(function () { if (window.EDIT === 'new') window.scrollTo(0, 0); }, 0); });
    if (!ks.length && nb) { var c0 = inhalt(bd); c0.classList.add('leer'); c0.appendChild(menueKopf()); leer(c0, nb); einst(c0, duo); return; }
    var lo = neu('span', '', 'enlogo'); lo.innerHTML = '<img src="/logo.svg" alt="Malefin" width="92" height="33">';
    buehne(bd, { logo: lo, titel: 'Hallo!', satz: lz ? lz.k.name + ' hat ' + (n <= 0 ? 'heute' : n === 1 ? 'gestern' : n < 7 ? 'vor ' + n + ' Tagen' : 'am ' + window.fmt(lz.g.d)) + ' ' + lz.g.f + ' geübt.' : 'Schön, dass Sie da sind.', vivi: 'zwinkert', rechts: [ik('menu', menue, 'enr', 'Menü öffnen')] }).classList.add('start');
    var c = inhalt(bd), a = abschnitt(null, 'Das steht an', 'enan'); c.classList.add('start'); if (an.length) { an.slice(0, 5).forEach(function (x) { a.appendChild(zeile(x.i, x.t, x.s, function () { geh(x.k, x.z); })); }); c.appendChild(a); }
    var g = neu('div', '', 'enkids'); c.appendChild(g);
    ks.forEach(function (k, i) {
      var s = abschnitt(g, '', 'enkid'), h = kn('', function () { geh(k, 'ueb'); }, 'enkk'), v = neu('span', '', 'enkv f' + i % 4), t = neu('span', '', 'g'), bl = window.mfBillLine && window.mfBillLine(k); h.setAttribute('aria-label', k.name + ' öffnen'); v.appendChild(vivi(70, kosVon(k))); h.appendChild(v); t.appendChild(neu('b', k.name)); t.appendChild(neu('small', 'Klasse ' + k.klasse)); h.appendChild(t); s.appendChild(h);
      s.appendChild(woche(k)); s.appendChild(kurz(k)); if (bl && bl.nodeType === 1 && bl.textContent) s.appendChild(neu('p', bl.textContent, 'enabo'));
      var r = neu('div', '', 'enak'); r.appendChild(kn(k.name + ' öffnen', function () { geh(k, 'ueb'); })); r.appendChild(ik('plus', function () { neueKarte(k); }, 'enrund', 'Neue Lernkarte für ' + k.name)); s.appendChild(r);
    });
    if (nb) { nb.className = 'enmehr'; nb.textContent = ''; var q = neu('span'); q.innerHTML = ic('plus'); nb.appendChild(q); nb.appendChild(document.createTextNode('Weiteres Kind hinzufügen')); c.appendChild(nb); }
    einst(c, duo);
  };

  // Vivis Augen folgen Maus und Finger
  function augen(f) {
    var a = f.querySelector('.eyes'); if (!a) return;
    document.addEventListener('pointermove', function g(e) {
      if (!f.isConnected) return document.removeEventListener('pointermove', g);
      var r = f.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, n = Math.hypot(x, y) || 1, s = Math.min(1, n / 120);
      a.style.transform = 'translate(' + (x / n * 3 * s).toFixed(2) + 'px,' + (y / n * 2.5 * s).toFixed(2) + 'px)';
    }, { passive: true });
  }

  // Noch kein Kind: freundlicher Start statt leerer Seite
  function leer(bd, nb) {
    var h = neu('section', '', 'edst'), l = neu('div', '', 'g'), pl = window.mfPlan && window.mfPlan(), code = pl && pl.abo ? pl.code : !pl && window.mfAktionCode ? window.mfAktionCode() : '';
    l.appendChild(neu('h1', 'Schön, dass Sie da sind!')); l.appendChild(neu('p', 'Legen Sie Ihr Kind an, dann geht es los. Ein Vorname oder Spitzname genügt.'));
    nb.className = 'btn'; nb.textContent = '+ Kind hinzufügen'; nb.addEventListener('click', function () { setTimeout(function () { if (window.EDIT === 'new') window.scrollTo(0, 0); }, 0); }); l.appendChild(nb);
    if (code) l.appendChild(neu('p', '🎁 Ihr Code ' + code + ' steht dort schon bereit: ' + (pl && pl.days || 10) + ' Tage kostenlos.', 'edgut')); h.appendChild(l);
    var v = neu('div', '', 'edvi'); v.appendChild(neu('p', 'Ich bin Vivi. Wen darf ich kennenlernen?')); var vf = window.viviFace(150, 'grin'); vf.classList.add('edlebt'); v.appendChild(vf); h.appendChild(v); augen(vf); bd.appendChild(h);
    var r = neu('div', '', 'edzwei'), a = neu('section'), o = neu('ol', '', 'edsch'); a.appendChild(neu('h2', 'So geht es weiter'));
    [['Kind anlegen', 'Name, Klasse und Bundesland. Den Stundenplan können Sie gleich mit eintragen.'], ['Lernkarte erstellen', 'Ein Thema, ein Foto vom Heft oder ein Stichwort genügt.'], ['Ihr Kind übt', 'Es meldet sich mit Spitzname und Passwort an, und Vivi hilft.']].forEach(function (x) { var i = neu('li'), d = neu('div'); d.appendChild(neu('b', x[0])); d.appendChild(neu('span', x[1])); i.appendChild(d); o.appendChild(i); }); a.appendChild(o); r.appendChild(a);
    var b = neu('section', '', 'edbsp'), k = neu('div', '', 'ens enkid'), h2 = neu('div', '', 'enkk'), kv = neu('span', '', 'enkv f1'), kt = neu('span', '', 'g'), kw = neu('div', '', 'edwo'), kp = neu('p', '4 Lernkarten. „Plus bis 100“ sitzt, ', 'enku'); b.appendChild(neu('h2', 'Das sehen Sie bald hier'));
    k.setAttribute('role', 'img'); k.setAttribute('aria-label', 'Beispiel: Maxi, Klasse 3, diese Woche an 3 Tagen geübt, 4 Lernkarten, Wörter mit ck wackeln noch.');
    kv.appendChild(vivi(52, 'wurm')); h2.appendChild(kv); kt.appendChild(neu('b', 'Maxi')); kt.appendChild(neu('small', 'Klasse 3')); h2.appendChild(kt); h2.appendChild(neu('span', 'Beispiel', 'edmu')); k.appendChild(h2); ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].forEach(function (t, i) { kw.appendChild(neu('span', t, /[024]/.test(i) ? 'ja' : '')); }); k.appendChild(kw); kp.appendChild(neu('mark', 'Wörter mit ck')); kp.appendChild(document.createTextNode(' wackeln noch.')); k.appendChild(kp); b.appendChild(k); r.appendChild(b); bd.appendChild(r);
  }

  // 2. So laeuft es
  function zuHause(k, e) {
    var u = (k.up || []).filter(function (x) { return x.id === e.uid; })[0], h = null; try { h = u && window.mfHilfeFuer && window.mfHilfeFuer(u, { tt: e.th }); } catch (x) {}
    var c = neu('section', '', 'ens rosa'); c.appendChild(neu('span', 'So helfen Sie zu Hause', 'enkl0'));
    if (h && h.trick) { var s = window.mfMal && window.mfMal(h.b); if (s) { var i = neu('div', '', 'edbild'); i.innerHTML = s; c.appendChild(i); } c.appendChild(neu('p', 'Sagen Sie Ihrem Kind diesen Trick zu „' + e.th + '“:')); c.appendChild(neu('h2', h.trick)); }
    else { c.appendChild(neu('h2', 'Lassen Sie sich „' + e.th + '“ einmal erklären.')); c.appendChild(neu('p', 'Wer etwas erklärt, merkt es sich besser.')); }
    return c;
  }
  function laeuft(bd, k, tmp) {
    var m = k.mem || [], w = m.filter(function (e) { return e.st === 'wackelt'; }), s = m.filter(function (e) { return e.st === 'sitzt'; }), g = geuebt(k);
    var ti = !g.length && !m.length ? k.name + ' hat noch nicht geübt' : s.length >= w.length && s.length ? k.name + ' kommt gut voran' : w.length ? k.name + ' ist mittendrin' : k.name + ' hat angefangen', wo = woche(k), c = bd;
    KOPF.setz(0, ti, '', g.length ? 'cheer' : 'grin'); KOPF.querySelector('p').textContent = !g.length && !m.length ? 'Das ist völlig in Ordnung.' : wo.satz.replace(/^Diese Woche an/, 'Diese Woche an');
    abschnitt(c, 'Diese Woche', 'edsatz').appendChild(wo);
    function karte(e) { return (k.up || []).filter(function (x) { return x.id === e.uid; })[0]; }
    function reihe(a, l) { l.slice(0, 4).forEach(function (e) { var u = karte(e); a.appendChild(zeile('buch', e.th, u && u.title !== e.th ? (e.f || u.f) + ', ' + u.title : e.f || u && u.f || '', u ? function () { geh(k, 'mat', u.id); } : null)); }); if (l.length > 4) a.appendChild(neu('p', 'und ' + (l.length - 4) + ' weitere, siehe unten', 'muted')); }
    if (w.length) {
      var a = abschnitt(c, '', 'gelb'), o = neu('div', '', 'engo'), t = neu('div', '', 'g'), u0 = karte(w[0]); t.appendChild(neu('span', 'Das wackelt noch', 'enkl0')); t.appendChild(neu('h2', w[0].th)); t.appendChild(neu('p', 'Kommt beim Üben von allein wieder, ganz in Ruhe.')); o.appendChild(t); o.appendChild(vivi(96, window.viviCos(u0 || { f: w[0].f || 'Mathe', title: w[0].th }))); a.appendChild(o);
      if (w.length > 1 || u0) { var b = neu('div', '', 'enweiss'); reihe(b, w.length > 1 ? w : [w[0]]); a.appendChild(b); } a.appendChild(kn('Passende Lernkarte erstellen', function () { neueKarte(k, w[0].f, w[0].th); })); c.appendChild(zuHause(k, w[0]));
    }
    if (s.length) reihe(abschnitt(c, 'Das sitzt schon'), s);
    if (!m.length) abschnitt(c, '', '').appendChild(neu('p', g.length ? 'Nach den nächsten Übungen sehen Sie hier, was sitzt und was noch wackelt.' : 'Sobald es losgeht, sehen Sie hier, was sitzt und was noch wackelt.'));
    var d = klapp('alle' + k.id, 'Alle Übungen ansehen', 'Verlauf, diese Woche, Lern-Gedächtnis'); d.classList.add('ens'); [].slice.call(tmp.querySelectorAll('.card')).filter(function (x) { return !x.parentNode.closest('.card'); }).reverse().forEach(function (x) { d.appendChild(x); }); c.appendChild(d);
  }

  // 3. Lernkarten als Bildkacheln
  var FILT = {};
  function karten(c, k, tmp) {
    var l = (k.up || []).filter(function (u) { return !u.builtin && !u.arch; }), fs = [], alt = tmp.querySelector('.card'), g = neu('div', '', 'engr'), nb = kn('', function () { neueKarte(k); }, 'enneu'); l.forEach(function (u) { if (fs.indexOf(u.f) < 0) fs.push(u.f); }); nb.innerHTML = ic('plus'); nb.appendChild(document.createTextNode('Neue Lernkarte'));
    [].forEach.call(alt.children, function (e) { if (e.getAttribute('role') === 'status') { var p = neu('p', e.textContent, 'enms'); p.setAttribute('role', 'status'); c.appendChild(p); } }); c.appendChild(nb); if (fs.indexOf(FILT[k.id]) < 0) FILT[k.id] = '';
    if (!l.length) abschnitt(c, '').appendChild(neu('p', 'Noch keine eigene Lernkarte. Ein Thema genügt, den Rest macht Malefin.'));
    if (l.length > 5) { var s = document.createElement('input'); s.type = 'search'; s.placeholder = 'Lernkarte suchen'; s.className = 'ensu'; s.setAttribute('aria-label', 'Lernkarte suchen'); s.oninput = function () { mal(s.value.trim().toLowerCase()); }; c.appendChild(s); }
    if (fs.length > 1) { var ch = neu('div', '', 'ench'); [''].concat(fs).forEach(function (f) { var b = kn(f || 'Alle', function () { FILT[k.id] = f; [].forEach.call(ch.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); mal(''); if (s) s.value = ''; }, ''); b.setAttribute('aria-pressed', FILT[k.id] === f ? 'true' : 'false'); ch.appendChild(b); }); c.appendChild(ch); }
    function kachel(u) {
      var b = kn('', function () { geh(k, 'mat', u.id); }, 'enka'), p = (k.pl || []).filter(function (x) { return x.uid === u.id && !x.pv; }), te = p.some(function (x) { return x.play === 'check'; }) || (u.ka || []).length, ue = p.some(function (x) { return x.play === 'uebung'; }), n = te ? 3 : ue ? 2 : u.seen ? 1 : 0, t = neu('span', '', 'enkt'), ba = neu('span', '', 'enkb'), bi = window.mfKachel ? window.mfKachel(u, k) : neu('span', u.bild || '📘', 'enbi'); b.appendChild(bi); t.appendChild(neu('b', u.title)); t.appendChild(neu('small', u.f)); [1, 2, 3].forEach(function (i) { ba.appendChild(neu('i', '', i <= n ? 'an' : '')); }); t.appendChild(ba); t.appendChild(neu('span', ['Noch nicht geöffnet', 'Gelesen', 'Geübt, Test ist offen', 'Test geschrieben'][n], 'enst')); b.appendChild(t); return b;
    }
    function mal(q) { g.textContent = ''; l.filter(function (u) { return q ? String(u.title).toLowerCase().indexOf(q) >= 0 : !FILT[k.id] || u.f === FILT[k.id]; }).forEach(function (u) { g.appendChild(kachel(u)); }); if (q && !g.firstChild) g.appendChild(neu('p', 'Dazu gibt es noch keine Lernkarte.')); }
    mal(''); c.appendChild(g);
    [].slice.call(alt.querySelectorAll('details')).filter(function (d) { return !d.classList.contains('fgrp'); }).forEach(function (d) { var su = d.querySelector('summary'), a = /^✓/.test(su.textContent), z = su.textContent.match(/\((\d+)\)/), e = klapp((a ? 'arc' : 'std') + k.id, a ? 'Erledigte Lernkarten' : 'Karten von Malefin', (z ? z[1] + ' Karten, ' : '') + (a ? 'jederzeit wieder ansehen' : 'zum Ansehen')); e.classList.add('ens'); var gr = neu('div', '', 'engr'); (k.up || []).filter(function (u) { return a ? !u.builtin && u.arch : u.builtin && !(window.mfPasst && !window.mfPasst(k, u)); }).forEach(function (u) { gr.appendChild(kachel(u)); }); e.appendChild(gr); c.appendChild(e); });
  }

  // 4. Schule: Termine und Unterricht auf einer Seite
  function schule(bd, k) {
    var ev = (k.evs || []).filter(function (e) { return e.d >= window.TODAY; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; })[0];
    if (ev) {
      var q = window.dayDiff(ev.d), gz = abschnitt(bd, '', 'gelb'), zl = neu('div', '', 'enzahl'), was = (ev.t === 'arbeit' ? 'zur Klassenarbeit' : 'zum Test') + ' am ' + window.dOf(ev.d).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' }); zl.appendChild(neu('b', q > 1 ? String(q) : q === 1 ? 'Morgen' : 'Heute', q > 1 ? '' : 'wort')); zl.appendChild(neu('span', q > 1 ? 'Tage bis ' + was : 'ist es so weit: ' + ev.x)); gz.appendChild(zl); var wb = neu('div', '', 'enweiss'), ec = window.evCards(ev, k); gz.appendChild(wb);
      if (ec.length) ec.slice(0, 3).forEach(function (u) { wb.appendChild(zeile('buch', u.title, k.name + ' übt dafür mit dieser Karte', function () { geh(k, 'mat', u.id); })); }); else wb.appendChild(zeile('plus', ev.x, 'Lernkarte dafür erstellen', function () { neueKarte(k, window.evFach(ev), ev.x.replace(/^[^:]*:\s*/, '')); }));
    }
    var t = window.termCard(k), h = wie(t.querySelectorAll('h3'), 'Neuen Termin'), p = t.querySelector('h2+p');
    if (p) p.textContent = k.name + ' sieht die Termine auf der Startseite und kann gleich dafür üben.';
    [].forEach.call(t.querySelectorAll('.upr>div:first-child>div:first-child'), function (e) { e.textContent = ohneEmo(e.textContent); e.classList.add('enfett'); });
    if (h) { var d = klapp('termneu', 'Termin eintragen', 'Klassenarbeit oder Test', false), x = h.nextSibling, l = []; delete AUF.termneu; while (x) { l.push(x); x = x.nextSibling; } h.replaceWith(d); l.forEach(function (e) { d.appendChild(e); }); }
    var n = window.unterrichtCard(k), i = n.querySelector('h2+p'), nv = n.querySelectorAll('.eacts')[0]; n.querySelector('h2').textContent = 'Unterricht von ' + k.name;
    if (i) i.textContent = 'Tippen Sie auf eine Stunde und tragen Sie ein, was dran war. ' + k.name + ' kann das auch selbst. Gelb heißt: Hier steht etwas.';
    if (nv && nv.children.length >= 4) { nv.className = 'ednav'; nv.children[0].innerHTML = ic('zur', 20); nv.children[0].setAttribute('aria-label', 'Woche zurück'); nv.children[2].innerHTML = ic('vor', 20); nv.children[2].setAttribute('aria-label', 'Woche vor'); }
    bd.appendChild(t); bd.appendChild(n);
  }

  var altKid = window.eKidPage;
  window.eKidPage = function (bd, k) {
    if (!eltern()) return altKid.apply(this, arguments);
    var T = window.ETAB, N = T === 'neu', bd0 = bd, re = [], name = k.name + ', Klasse ' + k.klasse;
    if (!N) window.KIDS.forEach(function (o) { if (o === k || window.isPh(o)) return; var b = kn(o.name.trim().charAt(0).toUpperCase(), function () { geh(o, window.ETAB); }, 'enr'); b.setAttribute('aria-label', 'Zu ' + o.name + ' wechseln'); b.title = o.name; re.push(b); });
    var auf = T === 'mat' && (window.UEDIT || window.UMIX || window.UOPEN), W = { ueb: ['So läuft es', '', 'grin'], mat: ['Lernkarten', 'explorer'], term: ['Schule', 'buero'], unt: ['Schule', 'buero'], prof: ['Profil', 'zwinkert'], neu: ['Neue Lernkarte', '', 'think'] }[T] || ['So läuft es', ''], nk = (k.up || []).filter(function (u) { return !u.builtin && !u.arch; }), fz = nk.map(function (u) { return u.f; }).filter(function (f, i, a) { return a.indexOf(f) === i; }).length;
    KOPF = buehne(bd, { name: name, rechts: re, titel: W[0], vivi: W[1], mood: W[2], klein: N || !!auf, balken: N, kreuz: N, zurueck: N ? function () { var nach = window.UADD ? window.UADD.id : null; geh(k, 'mat', nach); } : auf ? function () { geh(k, 'mat', window.UOPEN && (window.UEDIT || window.UMIX) ? window.UOPEN : null); } : window.eHome, satz: T === 'mat' && !auf ? (nk.length ? nk.length + (nk.length === 1 ? ' Karte' : ' Karten in ' + fz + (fz === 1 ? ' Fach' : ' Fächern')) : 'Hier entsteht die erste') : T === 'term' || T === 'unt' ? 'Termine und Unterricht' : T === 'prof' ? 'Angaben, Passwort und Abo' : '' });
    if (auf) { var zr = KOPF.querySelector('.enr'); if (zr) zr.setAttribute('aria-label', 'Zurück zu den Lernkarten'); var gu = window.upFind([k], window.UEDIT || window.UMIX || window.UOPEN); if (gu) KOPF.setz(0, gu[1].title, window.viviCos(gu[1])); }
    if (!N && !auf) {
      var nav = neu('nav', '', 'ent'); nav.setAttribute('aria-label', 'Bereiche');
      [['ueb', 'kurve', 'So läuft es'], ['mat', 'buch', 'Lernkarten'], ['term', 'kal', 'Schule'], ['prof', 'kopf', 'Profil']].forEach(function (t) { var on = T === t[0] || t[0] === 'term' && T === 'unt', b = kn('', function () { geh(k, t[0]); }, on ? 'an' : ''); b.innerHTML = ic(t[1], 22); b.appendChild(document.createTextNode(t[2])); if (on) b.setAttribute('aria-current', 'page'); if (t[0] === 'term' && !on && window.stNew(k).length) { var pu = neu('i'); pu.title = 'Neue Einträge'; b.appendChild(pu); } nav.appendChild(b); }); bd.appendChild(nav);
    }
    bd = inhalt(bd); if (N) bd.classList.add('blatt');
    if (T === 'term' || T === 'unt') { window.NEUWEG = null; schule(bd, k); return; }
    // Vorhandene Seite bauen lassen und ohne die alte Kopfzeile uebernehmen
    var tmp = neu('div'); altKid.call(this, tmp, k); tmp.removeChild(tmp.firstChild); tmp.removeChild(tmp.firstChild);
    if (T === 'prof') { var pw = wie(tmp.querySelectorAll('h2'), 'Passwort für'), pr = wie(tmp.querySelectorAll('h2'), 'Profil von'); if (pw && pr) pr.parentNode.after(pw.parentNode); if (pr) { var fl = pr.parentNode.querySelector('p+div'); if (fl) fl.textContent = (k.faecher || []).join(', '); } }
    if (T === 'mat' && !auf) { karten(bd, k, tmp); return; }
    if (T === 'mat' || N) { var zb = wie(tmp.querySelectorAll('.btn'), '← Zurück zu Lernkarten'); if (zb) zb.remove(); }
    if (T === 'mat') { var h2 = tmp.querySelector('.card h2'); if (h2 && window.UOPEN && !window.UEDIT && !window.UMIX) { h2.remove(); [].forEach.call(tmp.querySelectorAll('.card>.btn.mute>b:first-child'), function (b) { b.textContent = ohneEmo(b.textContent); b.parentNode.classList.add('enopt'); }); [].forEach.call(tmp.querySelectorAll('summary'), function (b) { if (!b.children.length) b.textContent = ohneEmo(b.textContent); }); } }
    if (T === 'mat' || N || T === 'prof') { while (tmp.firstChild) bd.appendChild(tmp.firstChild); if (N && !window.UP) KOPF.setz(1, 'Was soll ' + k.name + ' üben?', '', 'think'); if (N && window.UADD) KOPF.setz(0, 'Neuer Stoff für die Karte'); if (N) stand(); return; }
    laeuft(bd, k, tmp);
  };

  // Kopf: auf der Startseite freundlich und klein, beim Kind ohne Kopfbild
  var altR = window.eRender, IMRF = 0;
  window.eRender = function () {
    var E = $('eltern'), ec = $('ecard'), bd = $('ebody'); if (E && ec && bd && ec.parentNode !== E) E.insertBefore(ec, bd); KOPF = null;
    var r = altR.apply(this, arguments), h = $('eh'), en = eltern(); if (!h || !E) return r; E.classList.toggle('en', en); if (!en) { var as = $('enseite'); if (as) as.remove(); h.hidden = false; return r; }
    h.hidden = true; leiste();
    if (window.EDIT) {
      var f = bd.firstChild, k = window.EDIT === 'new' ? null : window.kidById(window.EDIT), c = neu('div', '', 'eni'), hf = f && f.querySelector('h2'); if (hf) hf.hidden = true; bd.textContent = '';
      KOPF = buehne(bd, { klein: 1, kreuz: 1, zurueck: function () { window.EDIT = null; window.EMSG = ''; window.eRender(); window.scrollTo(0, 0); }, name: k ? k.name + ', Klasse ' + k.klasse : '', titel: k ? k.name + ' bearbeiten' : 'Wen darf ich kennenlernen?', vivi: '', mood: 'grin' }); bd.appendChild(c); if (f) c.appendChild(f);
    }
    var i = bd.querySelector('.eni'); if (i) i.insertBefore(ec, i.firstChild);
    if (window.ETAB === 'neu' && window.EM !== 'all' && !window.EDIT && window.UP && window.UP.st === 'ready' && !IMRF) { IMRF = 1; try { window.upRefresh(); } finally { IMRF = 0; } }
    return r;
  };

  // 3. Lernkarte erstellen
  var altN = window.neuChooser, altU = window.uploadCard;
  window.neuChooser = function (k) {
    var w = altN.apply(this, arguments); if (!eltern() || window.UADD) return w;
    try { var h = w.querySelector('h2'), g = w.querySelector('.nwg'); if (h && g) { h.remove(); g.classList.add('edw'); ['Thema oder Foto', 'Unterricht', 'Vokabeln'].forEach(function (t, i) { var b = g.children[i]; b.textContent = t; }); } } catch (e) {}
    return w;
  };
  function schritt1(c) {
    var fs = c.querySelector('#ufa'), ta = c.querySelector('#ustich'), sb = c.querySelector('#usub'), sg = sb && sb.previousSibling, go = wie(c.querySelectorAll('.btn'), 'Lernkarte als Vorschau'), fr = c.querySelector('.ufrow'); if (!fs || !ta || !go || !fr) return;
    var k = window.kidById(window.UKS) || (window.EM !== 'all' && window.kidById(window.EM)) || window.KIDS[0], priv = c.querySelector('p.priv'), mix = c.querySelector('div.priv'), m = c.querySelector('#umsg'), ok = c.querySelector('.okbox'), fl = wie(c.querySelectorAll('label'), 'Fotos oder PDFs');
    var o = neu('div', '', 'card edf'); if (ok) o.appendChild(ok); 
    o.appendChild(neu('label', 'Fach')); var fc = neu('div', '', 'edch'); function faecher() { fc.innerHTML = ''; [].forEach.call(fs.options, function (x) { if (!x.value || x.value === 'Mittag') return; var b = kn(x.value, function () { fs.value = fs.value === x.value ? '' : x.value; fs.onchange(); faecher(); }, 'vc' + (fs.value === x.value ? ' an' : '')); b.setAttribute('aria-pressed', fs.value === x.value ? 'true' : 'false'); fc.appendChild(b); }); } faecher(); o.appendChild(fc); fs.hidden = true; o.appendChild(fs);
    var mehr = kn('Mehr Themen zeigen', function () { sg.classList.add('alle'); mehr.hidden = true; }, 'edlk'); sg.classList.add('edsg'); function zahl() { sg.classList.remove('alle'); mehr.hidden = sg.querySelectorAll(".vc").length <= (window.innerWidth <= 520 ? 6 : 9); } new MutationObserver(zahl).observe(sg, { childList: true }); zahl();
    o.appendChild(sg); o.appendChild(mehr); o.appendChild(sb); var la = neu('label', 'Thema oder Stichworte'); la.htmlFor = 'ustich'; o.appendChild(la); o.appendChild(ta);
    var f = klapp('foto', 'Foto oder PDF dazu', 'Freiwillig, zum Beispiel eine Seite aus dem Heft', !!window.UFILE); if (priv) f.appendChild(priv); if (fl) { fl.style.marginTop = '8px'; f.appendChild(fl); } f.appendChild(fr); o.appendChild(f);
    if (mix) { var x = klapp('mix', 'Übungen: leicht beginnen', 'Anzahl und Art ändern'); x.appendChild(mix); o.appendChild(x); }
    go.textContent = 'Lernkarte erstellen'; go.insertAdjacentHTML('beforeend', ic('vor', 22)); go.classList.add('edgo'); o.appendChild(go); if (m) o.appendChild(m); o.appendChild(neu('p', 'Sie sehen alles, bevor ' + k.name + ' es sieht.', 'muted edmit')); return o;
  }
  var LETZT = null, STAND = '';
  // Nach jedem Schritt wieder oben anfangen, aber nicht bei kleinen Aenderungen dazwischen
  function oben(x) { if (STAND === x) return; STAND = x; setTimeout(function () { window.scrollTo(0, 0); }, 0); }
  function schritt2(c) {
    var u = window.UP, R = c.querySelectorAll('.updual>.upbox')[1], s = c.querySelector('.steps'); if (LETZT !== u) { LETZT = u; ['vauf', 'vwun', 'vles'].forEach(function (x) { delete AUF[x]; }); }
    var k = window.kidById(u.kid) || window.kidById(window.UKS) || window.KIDS[0], h = c.querySelector('h2'), p = c.querySelector('p.priv'), L = c.querySelectorAll('.updual>.upbox')[0], du = c.querySelector('.updual'); c.classList.add('edvor'); if (s) s.remove(); if (h) h.remove(); if (p && u.kind === 'stich') p.remove(); if (KOPF && KOPF.isConnected) stand();
    if (u.st !== 'ready' || !R || !du) return;
    // Reihenfolge wie in der Skizze: erst das Bild, dann Text 2 go, Aufgaben und Aenderungen
    var bild = neu('div', '', 'sbstat'), t2 = neu('div', '', 'sbstat'), tx = klapp('vtxt', 'Texte prüfen', 'Erklärung, Merksatz und Stolpersteine'), ti = klapp('vtit', 'Titel und Fach', (u.title || '') + (u.fach ? ', ' + u.fach : '')), ziel = tx, hin = neu('div'); bild.id = 'sbstat'; t2.id = 't2stat'; t2.hidden = true; t2.setAttribute('role', 'status'); bild.setAttribute('role', 'status'); hin.className = 'enhin';
    [].slice.call(R.children).forEach(function (e) {
      var t = e.textContent; if (e.tagName === 'H3' && /^Lerninhalte/.test(t)) { e.remove(); return; }
      if (e.tagName === 'H3' && /^Übungsaufgaben/.test(t)) { ziel = klapp('vauf', t, 'Ansehen, streichen oder neu bauen'); hin.appendChild(ziel); e.remove(); return; }
      if (ziel === tx && e.tagName === 'DIV' && /^Übungsaufgaben: wie viele/.test(t)) { ziel = klapp('vauf', 'Übungsaufgaben', 'Anzahl und Art wählen'); hin.appendChild(ziel); ziel.appendChild(e); return; }
      if (e.tagName === 'P' && /^Das ist ein Entwurf/.test(t)) { e.remove(); ziel = tx; return; }
      if (e.tagName === 'LABEL' && /^Änderungswunsch/.test(t)) { ziel = klapp('vwun', 'Etwas ändern', 'Zum Beispiel einfacher oder mit mehr Beispielen'); hin.appendChild(ziel); e.remove(); return; }
      ziel.appendChild(e);
    });
    if (tx.children.length > 1) hin.appendChild(tx); if (L && u.kind !== 'stich') { var ma = klapp('vmat', 'Ihr Material', 'Foto, PDF oder Stichworte'); while (L.firstChild) ma.appendChild(L.firstChild); hin.appendChild(ma); }
    var z = du.nextSibling, l = []; while (z) { l.push(z); z = z.nextSibling; } l.forEach(function (e) { if (e.nodeType === 1 && /^(LABEL|INPUT|SELECT)$/.test(e.tagName)) ti.appendChild(e); }); if (ti.children.length > 1) hin.appendChild(ti);
    du.replaceWith(bild); bild.after(t2); t2.after(hin); var vb = c.querySelector('#uvor'); if (vb) { vb.textContent = 'Ganze Karte ansehen'; } var zu = wie(c.querySelectorAll('.btn'), 'Passt so, zuweisen'); if (zu) { zu.textContent = 'Passt so, für ' + k.name + ' freigeben'; zu.classList.add('edgo'); }
  }
  // Kopf und Schrittbalken zum Stand der Lernkarte
  function stand() { var u = window.UP, k = window.kidById(u && u.kid) || window.kidById(window.UKS) || window.KIDS[0]; if (!KOPF || window.ETAB !== 'neu') return; if (window.UADD || u && u.addTo) return; if (!u) KOPF.setz(1, window.UDONE ? 'Geschafft!' : 'Was soll ' + k.name + ' üben?', '', window.UDONE ? 'cheer' : 'think'); else if (u.st === 'ready') KOPF.setz(3, 'So sieht ' + k.name + ' die Karte', 'zwinkert'); else KOPF.setz(2, 'Malefin baut die Lernkarte', 'buero'); }
  window.uploadCard = function () {
    var c = altU.apply(this, arguments); if (!eltern() || window.UADD || window.UP && window.UP.addTo) return c;
    try { oben(!window.UP ? (window.UDONE ? 'fertig' : '') : window.UP.st === 'ready' ? 'pruefen' : 'bauen'); if (!window.UP) { if (!Array.isArray(window.UFILE) && c.querySelector('#ustich')) return schritt1(c) || c; var s = c.querySelector('.steps'); if (s) s.remove(); } else schritt2(c); setTimeout(stand, 0); } catch (e) {}
    return c;
  };

  try { if (window.KC && $('eltern') && !$('eltern').hidden) window.eRender(); } catch (e) {}
})();

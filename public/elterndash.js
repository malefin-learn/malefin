// Elternbereich neu geordnet: Startseite, So laeuft es, Lernkarte erstellen, Schule. Nur Anzeige:
// Vorhandene Karten, Formulare und Knoepfe werden weiterverwendet und umsortiert. Der Lehrkraft-Bereich bleibt, wie er ist.
(function () {
  function $(i) { return document.getElementById(i); }
  function neu(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }
  function kn(x, fn, c) { var b = neu('button', x, c === undefined ? 'btn' : c); b.type = 'button'; b.onclick = fn; return b; }
  function eltern() { return window.ROLE !== 'l'; }
  var AUF = {};
  // Auf- und zuklappen, Zustand bleibt beim Neuzeichnen erhalten
  function klapp(id, titel, unter, auf) { var d = neu('details', '', 'edk'), s = neu('summary'), t = neu('span'); t.appendChild(neu('b', titel)); if (unter) t.appendChild(neu('small', unter)); s.appendChild(t); d.appendChild(s); d.open = AUF[id] === undefined ? !!auf : AUF[id]; d.ontoggle = function () { AUF[id] = d.open; }; return d; }
  function wie(l, a) { return [].filter.call(l, function (e) { return e.textContent.indexOf(a) === 0; })[0] || null; }
  function avatar(k, c) { var i = window.KIDS.indexOf(k), a = neu('span', (k.name || '?').trim().charAt(0).toUpperCase(), 'edav f' + (i < 0 ? 0 : i % 4) + (c ? ' ' + c : '')); a.setAttribute('aria-hidden', 'true'); return a; }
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
    w.setAttribute('role', 'img'); w.setAttribute('aria-label', tx); var f = document.createDocumentFragment(); f.appendChild(w); f.appendChild(neu('div', tx, 'muted edwt')); return f;
  }

  // Das Wichtigste zu einem Kind: [Bild, Text]
  function wichtig(k) {
    var g = geuebt(k)[0], l = [], n = g ? -window.dayDiff(g.d) : 0, e = (k.evs || []).filter(function (x) { return window.dayDiff(x.d) >= 0; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; })[0], m = k.mem || [], w = m.filter(function (x) { return x.st === 'wackelt'; })[0], s = m.filter(function (x) { return x.st === 'sitzt'; }).length;
    var kt = (k.up || []).filter(function (u) { return !u.builtin && !u.arch; }).length;
    l.push(['🕒', g ? 'Zuletzt geübt: ' + (n <= 0 ? 'heute' : n === 1 ? 'gestern' : n < 7 ? 'vor ' + n + ' Tagen' : 'am ' + window.fmt(g.d)) + ', ' + g.f : 'Noch nicht geübt. Alles ist freiwillig.']);
    l.push(['📚', kt ? kt + (kt === 1 ? ' Lernkarte' : ' Lernkarten') : 'Noch keine Lernkarte']);
    if (e) { var d = window.dayDiff(e.d); l.push(['📝', (e.t === 'arbeit' ? 'Klassenarbeit' : 'Test') + (e.f ? ' ' + e.f : '') + (d === 0 ? ' heute' : d === 1 ? ' morgen' : ' in ' + d + ' Tagen')]); }
    if (s) l.push(['✅', s + (s === 1 ? ' Thema sitzt' : ' Themen sitzen')]);
    if (w) l.push(['🌱', 'Wackelt noch: ' + w.th]);
    return l;
  }
  function infos(c, l, abo) { var u = neu('ul', '', 'edinf'); l.forEach(function (x) { var i = neu('li'), b = neu('span', x[0]); b.setAttribute('aria-hidden', 'true'); i.appendChild(b); i.appendChild(neu('span', x[1])); u.appendChild(i); }); c.appendChild(u); if (abo) c.appendChild(neu('div', abo, 'edabo')); }

  // 1. Startseite
  function anstehend(k) {
    var l = [];
    if (window.mfPwLine) { var p = window.mfPwLine(k).textContent; if (/^Gesperrt/.test(p)) l.push({ i: '🔒', t: k.name + ': Anmeldung gesperrt', s: 'Bitte ein neues Passwort vergeben', z: 'prof', o: 0 }); else if (/^Noch kein/.test(p)) l.push({ i: '🔑', t: k.name + ': noch kein Passwort', s: 'Damit kann sich ' + k.name + ' selbst anmelden', z: 'prof', o: 1 }); }
    if (window.mfBillLine && /fehlgeschlagen|beendet|nicht freigeschaltet/i.test(window.mfBillLine(k).textContent || '')) l.push({ i: '💳', t: k.name + ': Bitte Abo prüfen', s: window.mfBillLine(k).textContent, z: 'prof', o: 0 });
    (k.evs || []).filter(function (e) { var n = window.dayDiff(e.d); return n >= 0 && n <= 14; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; }).slice(0, 2).forEach(function (e) { var n = window.dayDiff(e.d); l.push({ i: '📝', t: k.name + ': ' + (e.t === 'arbeit' ? 'Klassenarbeit' : 'Test') + (n === 0 ? ' heute' : n === 1 ? ' morgen' : ' in ' + n + ' Tagen'), s: e.x, z: 'term', o: 2 + n }); });
    var st = window.stNew(k).length; if (st) l.push({ i: '🔔', t: k.name + ': ' + st + (st > 1 ? ' neue Einträge' : ' neuer Eintrag'), s: 'im Stundenplan', z: 'unt', o: 5 });
    return l.map(function (x) { x.k = k; return x; });
  }
  var altAll = window.eAll;
  window.eAll = function (bd) {
    if (!eltern()) return altAll.apply(this, arguments);
    var tmp = neu('div'); altAll.call(this, tmp);
    var ks = window.KIDS.filter(function (k) { return !window.isPh(k); }), an = []; ks.forEach(function (k) { an = an.concat(anstehend(k)); }); an.sort(function (a, b) { return a.o - b.o; });
    $('eintro').textContent = !ks.length ? 'Schön, dass Sie da sind.' : an.length ? 'Das steht an:' : 'Gerade steht nichts an.';
    if (an.length) { var b = neu('div', '', 'edan'); an.forEach(function (x) { var z = kn('', function () { geh(x.k, x.z); }, 'edz'), m = neu('span', '', 'g'); z.appendChild(neu('span', x.i, 'ic')); m.appendChild(neu('b', x.t)); m.appendChild(neu('small', x.s)); z.appendChild(m); z.appendChild(neu('span', '›', 'pf')); b.appendChild(z); }); bd.appendChild(b); }
    var g = neu('div', '', 'edkids'); bd.appendChild(g);
    ks.forEach(function (k) {
      var c = neu('div', '', 'edkid'), h = kn('', function () { geh(k, 'ueb'); }, 'edkopf'), bl = window.mfBillLine && window.mfBillLine(k); h.setAttribute('aria-label', k.name + ' öffnen');
      h.appendChild(avatar(k)); h.appendChild(neu('b', k.name)); h.appendChild(neu('small', 'Klasse ' + k.klasse + (k.alter ? ' · ' + k.alter + ' Jahre' : ''))); c.appendChild(h);
      var ic = (k.faecher || []).map(function (f) { return window.FI[f] || ''; }).filter(Boolean); if (ic.length) { var fr = neu('div', ic.join(' '), 'edfae'); fr.setAttribute('role', 'img'); fr.setAttribute('aria-label', 'Fächer: ' + k.faecher.join(', ')); c.appendChild(fr); }
      infos(c, wichtig(k), bl && bl.nodeType === 1 ? bl.textContent : '');
      var ak = neu('div', '', 'edakt'); ak.appendChild(kn(k.name + ' öffnen', function () { geh(k, 'ueb'); })); ak.appendChild(kn('✨ Lernkarte erstellen', function () { neueKarte(k); }, 'btn mute')); c.appendChild(ak); g.appendChild(c);
    });
    var nb = wie(tmp.querySelectorAll('.kgrid .btn'), '+ Kind'); 
    if (!ks.length && nb) { leer(bd, nb); nb = null; }
    // Weiteres Kind: goldene Kachel neben den Kindern
    if (nb) { nb.className = 'edplus'; nb.textContent = ''; nb.appendChild(neu('span', '+', 'pl')); nb.appendChild(neu('b', 'Weiteres Kind hinzufügen')); nb.addEventListener('click', function () { setTimeout(function () { if (window.EDIT === 'new') window.scrollTo(0, 0); }, 0); }); g.appendChild(nb); }
    var duo = tmp.querySelector('.eduo'); if (duo && duo.childNodes.length) { var d = klapp('set', '⚙️ Einstellungen', 'Zweites Elternteil, Abo, Kündigung, Hilfe', true); d.classList.add('edlin'); d.appendChild(duo); bd.appendChild(d); }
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
    var b = neu('section', '', 'edbsp'), k = neu('div', '', 'edkid'), h2 = neu('div', '', 'edkopf'); b.appendChild(neu('h2', 'Das sehen Sie bald hier'));
    k.setAttribute('role', 'img'); k.setAttribute('aria-label', 'Beispiel: Maxi, Klasse 3, zuletzt heute Mathe geübt, 4 Lernkarten, Wörter mit ck wackeln noch.');
    k.appendChild(neu('span', 'Beispiel', 'edmu')); h2.appendChild(neu('span', 'M', 'edav')); h2.appendChild(neu('b', 'Maxi')); h2.appendChild(neu('small', 'Klasse 3 · 8 Jahre')); k.appendChild(h2); k.appendChild(neu('div', '🔢 📖 🌳 ⚽ 🎨', 'edfae'));
    infos(k, [['🕒', 'Zuletzt geübt: heute, Mathe'], ['📚', '4 Lernkarten'], ['✅', '3 Themen sitzen'], ['🌱', 'Wackelt noch: Wörter mit ck']]); b.appendChild(k); r.appendChild(b); bd.appendChild(r);
  }

  // 2. So laeuft es
  function zuHause(k, e) {
    var u = (k.up || []).filter(function (x) { return x.id === e.uid; })[0], h = null; try { h = u && window.mfHilfeFuer && window.mfHilfeFuer(u, { tt: e.th }); } catch (x) {}
    var c = neu('div', '', 'card edh'); c.appendChild(neu('h2', '💡 So helfen Sie zu Hause'));
    if (h && h.trick) { var s = window.mfMal && window.mfMal(h.b); if (s) { var i = neu('div', '', 'edbild'); i.innerHTML = s; c.appendChild(i); } c.appendChild(neu('p', 'Sagen Sie Ihrem Kind diesen Trick zu „' + e.th + '“:', 'muted')); c.appendChild(neu('p', h.trick)); }
    else c.appendChild(neu('p', 'Lassen Sie sich „' + e.th + '“ von Ihrem Kind erklären. Wer etwas erklärt, merkt es sich besser.'));
    return c;
  }
  function laeuft(bd, k, tmp) {
    var m = k.mem || [], w = m.filter(function (e) { return e.st === 'wackelt'; }), s = m.filter(function (e) { return e.st === 'sitzt'; }), g = geuebt(k);
    var a = neu('div', '', 'card edsatz'), t = neu('div', '', 'g'); a.appendChild(window.viviFace(58, w.length ? 'happy' : 'grin'));
    t.appendChild(neu('h2', !g.length && !m.length ? k.name + ' hat noch nicht geübt.' : s.length >= w.length && s.length ? k.name + ' kommt gut voran.' : w.length ? k.name + ' ist mittendrin im Lernen.' : k.name + ' hat angefangen zu üben.'));
    t.appendChild(neu('p', !g.length && !m.length ? 'Das ist völlig in Ordnung. Sobald es losgeht, sehen Sie hier, was sitzt und was noch wackelt.' : w.length ? 'Bei „' + w[0].th + '“ hilft noch etwas Übung.' : s.length ? 'Im Moment wackelt nichts.' : 'Nach den nächsten Übungen sehen Sie hier, was sitzt und was noch wackelt.')); a.appendChild(t); a.appendChild(woche(k)); bd.appendChild(a);
    function liste(ti, l, btnA) {
      if (!l.length) return; var c = neu('div', '', 'card'); c.appendChild(neu('h2', ti));
      l.slice(0, 4).forEach(function (e) { var u = (k.up || []).filter(function (x) { return x.id === e.uid; })[0], z = kn('', function () { if (u) geh(k, 'mat', u.id); }, 'edz'), x = neu('span', '', 'g'); z.disabled = !u; z.appendChild(neu('span', window.FI[e.f] || '📘', 'ic')); x.appendChild(neu('b', e.th)); if (u && u.title !== e.th) x.appendChild(neu('small', u.title)); z.appendChild(x); if (u) z.appendChild(neu('span', '›', 'pf')); c.appendChild(z); });
      if (l.length > 4) c.appendChild(neu('p', 'und ' + (l.length - 4) + ' weitere, siehe unten', 'muted')); if (btnA) c.appendChild(btnA); bd.appendChild(c);
    }
    liste('🌱 Das wackelt noch', w, w.length && kn('✨ Lernkarte dazu erstellen', function () { neueKarte(k, w[0].f, w[0].th); }, 'btn mute'));
    if (w.length) bd.appendChild(zuHause(k, w[0]));
    liste('✅ Das sitzt', s);
    var d = klapp('alle' + k.id, 'Alle Übungen und Einzelheiten', 'Verlauf, diese Woche, Lern-Gedächtnis'); d.classList.add('edlin'); [].slice.call(tmp.querySelectorAll('.card')).filter(function (c) { return !c.parentNode.closest('.card'); }).reverse().forEach(function (c) { d.appendChild(c); }); bd.appendChild(d);
  }

  // 4. Schule: Termine und Unterricht auf einer Seite
  function schule(bd, k) {
    var t = window.termCard(k), h = wie(t.querySelectorAll('h3'), 'Neuen Termin'), p = t.querySelector('h2+p');
    if (p) p.textContent = k.name + ' sieht die Termine auf der Startseite und kann gleich dafür üben.';
    [].forEach.call(t.querySelectorAll('.upr>div:first-child>div:first-child'), function (e) { e.textContent = e.textContent.replace(/^🚨 /, '📝 ').replace(/^📅 /, '📝 '); e.style.fontWeight = '700'; });
    if (h) { var d = klapp('termneu', '+ Termin eintragen', '', false), x = h.nextSibling, l = []; delete AUF.termneu; while (x) { l.push(x); x = x.nextSibling; } h.replaceWith(d); l.forEach(function (e) { d.appendChild(e); }); }
    var n = window.unterrichtCard(k), i = n.querySelector('h2+p'), nv = n.querySelectorAll('.eacts')[0]; n.querySelector('h2').textContent = 'Unterricht von ' + k.name;
    if (i) i.textContent = 'Tippen Sie auf eine Stunde und tragen Sie ein, was dran war. ' + k.name + ' kann das auch selbst. 🔔 heißt: neu eingetragen.';
    if (nv && nv.children.length >= 4) { nv.className = 'ednav'; nv.children[0].textContent = '‹'; nv.children[0].setAttribute('aria-label', 'Woche zurück'); nv.children[2].textContent = '›'; nv.children[2].setAttribute('aria-label', 'Woche vor'); }
    bd.appendChild(t); bd.appendChild(n);
  }

  var altKid = window.eKidPage;
  window.eKidPage = function (bd, k) {
    if (!eltern()) return altKid.apply(this, arguments);
    var T = window.ETAB, top = neu('div', '', 'edtop'), z = kn('‹', window.eHome, 'edzur'), n = neu('div', '', 'g'); z.setAttribute('aria-label', 'Zurück zur Startseite'); top.appendChild(z); top.appendChild(avatar(k)); n.appendChild(neu('h2', k.name)); n.appendChild(neu('small', 'Klasse ' + k.klasse)); top.appendChild(n);
    window.KIDS.forEach(function (o) { if (o === k || window.isPh(o)) return; var b = kn('', function () { geh(o, window.ETAB === 'neu' ? 'mat' : window.ETAB); }, 'edwe'); b.setAttribute('aria-label', 'Zu ' + o.name + ' wechseln'); b.title = o.name; b.appendChild(avatar(o, 'kl')); top.appendChild(b); }); bd.appendChild(top);
    var nav = neu('nav', '', 'edtab'); nav.setAttribute('aria-label', 'Bereiche');
    [['ueb', '📈', 'So läuft es'], ['mat', '📚', 'Lernkarten'], ['term', '📅', 'Schule'], ['prof', '👤', 'Profil']].forEach(function (t) { var on = T === t[0] || t[0] === 'mat' && T === 'neu' || t[0] === 'term' && T === 'unt', b = kn('', function () { geh(k, t[0]); }, on ? 'an' : ''); b.appendChild(neu('span', t[1])); b.appendChild(document.createTextNode(t[2])); if (on) b.setAttribute('aria-current', 'page'); if (t[0] === 'term' && !on && window.stNew(k).length) { b.appendChild(neu('i', '🔔')); } nav.appendChild(b); }); bd.appendChild(nav);
    if (T === 'term' || T === 'unt') { window.NEUWEG = null; schule(bd, k); return; }
    // Vorhandene Seite bauen lassen und ohne die alte Kopfzeile uebernehmen
    var tmp = neu('div'); altKid.call(this, tmp, k); tmp.removeChild(tmp.firstChild); tmp.removeChild(tmp.firstChild);
    if (T === 'prof') { var pw = wie(tmp.querySelectorAll('h2'), 'Passwort für'), pr = wie(tmp.querySelectorAll('h2'), 'Profil von'); if (pw && pr) pr.parentNode.after(pw.parentNode); }
    if (T === 'mat' || T === 'neu' || T === 'prof') { while (tmp.firstChild) bd.appendChild(tmp.firstChild); return; }
    laeuft(bd, k, tmp);
  };

  // Kopf: auf der Startseite freundlich und klein, beim Kind ohne Kopfbild
  var altR = window.eRender;
  window.eRender = function () {
    var r = altR.apply(this, arguments), h = $('eh'), neuK = eltern() && !window.EDIT; if (!h) return r;
    h.classList.toggle('ed', neuK && window.EM === 'all'); h.hidden = neuK && (window.EM !== 'all' || !window.KIDS.some(function (k) { return !window.isPh(k); })); if (neuK) $('eh1').textContent = 'Hallo!'; return r;
  };

  // 3. Lernkarte erstellen
  var altN = window.neuChooser, altU = window.uploadCard;
  window.neuChooser = function (k) {
    var w = altN.apply(this, arguments); if (!eltern() || window.UADD) return w;
    try { var h = w.querySelector('h2'), g = w.querySelector('.nwg'); if (h && g) { h.textContent = 'Neue Lernkarte für ' + k.name; h.className = 'edneu'; g.classList.add('edw'); ['💡 Thema oder Foto', '📅 Unterricht', '📝 Vokabeln'].forEach(function (t, i) { var b = g.children[i]; b.textContent = t; }); } } catch (e) {}
    return w;
  };
  function balken(n) { var s = neu('div', '', 'edschr'); [1, 2, 3].forEach(function (i) { s.appendChild(neu('i', '', i <= n ? 'an' : '')); }); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Schritt ' + n + ' von 3'); return s; }
  function schritt1(c) {
    var fs = c.querySelector('#ufa'), ta = c.querySelector('#ustich'), sb = c.querySelector('#usub'), sg = sb && sb.previousSibling, go = wie(c.querySelectorAll('.btn'), 'Lernkarte als Vorschau'), fr = c.querySelector('.ufrow'); if (!fs || !ta || !go || !fr) return;
    var k = window.kidById(window.UKS) || (window.EM !== 'all' && window.kidById(window.EM)) || window.KIDS[0], priv = c.querySelector('p.priv'), mix = c.querySelector('div.priv'), m = c.querySelector('#umsg'), ok = c.querySelector('.okbox'), fl = wie(c.querySelectorAll('label'), 'Fotos oder PDFs');
    var o = neu('div', '', 'card edf'); if (ok) o.appendChild(ok); o.appendChild(balken(1)); o.appendChild(neu('h2', 'Was soll ' + k.name + ' üben?'));
    o.appendChild(neu('label', 'Fach')); var fc = neu('div', '', 'edch'); function faecher() { fc.innerHTML = ''; [].forEach.call(fs.options, function (x) { if (!x.value || x.value === 'Mittag') return; var b = kn(x.text, function () { fs.value = fs.value === x.value ? '' : x.value; fs.onchange(); faecher(); }, 'vc' + (fs.value === x.value ? ' an' : '')); b.setAttribute('aria-pressed', fs.value === x.value ? 'true' : 'false'); fc.appendChild(b); }); } faecher(); o.appendChild(fc); fs.hidden = true; o.appendChild(fs);
    var mehr = kn('Mehr Themen zeigen', function () { sg.classList.add('alle'); mehr.hidden = true; }, 'edlk'); sg.classList.add('edsg'); function zahl() { sg.classList.remove('alle'); mehr.hidden = sg.querySelectorAll(".vc").length <= (window.innerWidth <= 520 ? 6 : 9); } new MutationObserver(zahl).observe(sg, { childList: true }); zahl();
    o.appendChild(sg); o.appendChild(mehr); o.appendChild(sb); var la = neu('label', 'Thema oder Stichworte'); la.htmlFor = 'ustich'; o.appendChild(la); o.appendChild(ta);
    var f = klapp('foto', '📷 Foto oder PDF dazu', 'freiwillig, zum Beispiel eine Seite aus dem Heft', !!window.UFILE); if (priv) f.appendChild(priv); if (fl) { fl.style.marginTop = '8px'; f.appendChild(fl); } f.appendChild(fr); o.appendChild(f);
    if (mix) { var x = klapp('mix', '🎯 Übungen: Malefin wählt passend', 'leicht beginnen, dann schwerer. Hier ändern'); x.appendChild(mix); o.appendChild(x); }
    go.classList.add('edgo'); o.appendChild(go); if (m) o.appendChild(m); o.appendChild(neu('p', 'Sie prüfen alles, bevor ' + k.name + ' es sieht.', 'muted edmit')); return o;
  }
  var LETZT = null, STAND = '';
  // Nach jedem Schritt wieder oben anfangen, aber nicht bei kleinen Aenderungen dazwischen
  function oben(x) { if (STAND === x) return; STAND = x; setTimeout(function () { window.scrollTo(0, 0); }, 0); }
  function schritt2(c) {
    var u = window.UP, R = c.querySelectorAll('.updual>.upbox')[1], s = c.querySelector('.steps'); if (LETZT !== u) { LETZT = u; ['vauf', 'vwun', 'vles'].forEach(function (x) { delete AUF[x]; }); }
    c.classList.add('edvor'); if (s) s.replaceWith(balken(u.st === 'ready' ? 3 : 2)); var h = c.querySelector('h2'); if (h) h.textContent = u.st === 'ready' ? 'Bitte kurz prüfen' : 'Malefin baut die Lernkarte'; var p = c.querySelector('p.priv'); if (p && u.kind === 'stich') p.remove();
    if (u.st !== 'ready' || !R) return; var ziel = null;
    [].slice.call(R.children).forEach(function (e) {
      var t = e.textContent; if (e.tagName === 'H3' && /^Übungsaufgaben/.test(t)) { ziel = klapp('vauf', '🎯 ' + t, 'ansehen, streichen oder neu bauen'); e.replaceWith(ziel); return; }
      if (!ziel && e.tagName === 'DIV' && /^Übungsaufgaben: wie viele/.test(t)) { ziel = klapp('vauf', '🎯 Übungsaufgaben', 'Anzahl und Art wählen'); e.replaceWith(ziel); ziel.appendChild(e); return; }
      if (e.tagName === 'P' && /^Das ist ein Entwurf/.test(t)) { ziel = null; e.textContent = 'Das ist ein Entwurf von Malefin. Bitte prüfen Sie ihn.'; return; }
      if (e.tagName === 'LABEL' && /^Änderungswunsch/.test(t)) { ziel = klapp('vwun', '✏️ Änderung wünschen', 'zum Beispiel einfacher oder mit mehr Beispielen'); e.replaceWith(ziel); return; }
      if (e.tagName === 'H3' && /^Lesetext/.test(t)) { ziel = klapp('vles', '📖 Text 2 go', 'ein kleines Magazin zum Thema', !!(u.lese || u.lb)); if (u.lb) ziel.open = true; e.replaceWith(ziel); return; }
      if (ziel) ziel.appendChild(e);
    });
  }
  window.uploadCard = function () {
    var c = altU.apply(this, arguments); if (!eltern() || window.UADD || window.UP && window.UP.addTo) return c;
    try { oben(!window.UP ? (window.UDONE ? 'fertig' : '') : window.UP.st === 'ready' ? 'pruefen' : 'bauen'); if (!window.UP) { if (!Array.isArray(window.UFILE) && c.querySelector('#ustich')) return schritt1(c) || c; var s = c.querySelector('.steps'); if (s) s.replaceWith(balken(1)); } else schritt2(c); } catch (e) {}
    return c;
  };

  try { if (window.KC && $('eltern') && !$('eltern').hidden) window.eRender(); } catch (e) {}
})();

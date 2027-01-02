// Kinderseite fuer Klasse 1 bis 5 im bunten Look und Farben der Faecher (Farbe wie der Hefter in der Schule).
// Nur Aussehen und Anordnung: Termine, Hausaufgaben, Stundenplan und Lernkarten laufen ueber die vorhandenen Funktionen.
// Ab Klasse 6 uebernimmt k6.js, dann bleibt hier alles aus. Die Farben stehen als k.ff = { Fach: 'rot' } beim Kind, nur Eltern aendern sie.
(function () {
  'use strict';
  function $(i) { return document.getElementById(i); }
  function neu(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }
  function kn(t, fn, c) { var b = neu('button', t, c); b.type = 'button'; b.onclick = fn; return b; }
  function nach(n, fn) { var o = window[n]; if (typeof o !== 'function') return; window[n] = function () { var r = o.apply(this, arguments); try { fn.apply(this, arguments); } catch (e) { console.error(n, e); } return r; }; }
  function vor(n, fn) { var o = window[n]; if (typeof o !== 'function') return; window[n] = function () { try { fn.apply(this, arguments); } catch (e) { console.error(n, e); } return o.apply(this, arguments); }; }
  var H = document.documentElement, K = $('kind'); if (!K || !$('kfach') || !$('plan')) return;

  // ---------- 1. Farben der Faecher ----------
  var PAL = { ohne: ['Keine Farbe', '#e9ebf1'], rot: ['Rot', '#ff8278'], orange: ['Orange', '#ffb066'], gelb: ['Gelb', '#ffdc57'], hellgruen: ['Hellgrün', '#bde873'], gruen: ['Grün', '#6fd69a'], tuerkis: ['Türkis', '#66d8d0'], hellblau: ['Hellblau', '#9ad6ff'], blau: ['Blau', '#85aaff'], lila: ['Lila', '#c6a6ff'], rosa: ['Rosa', '#ffb0d2'], braun: ['Braun', '#d6ab7f'], grau: ['Grau', '#c6cdd9'], weiss: ['Weiß', '#ffffff'], schwarz: ['Schwarz', '#39425a'] };
  var STD = { Mathe: 'blau', Deutsch: 'rot', Sachkunde: 'gruen', Englisch: 'gelb', NaWi: 'gruen', GeWi: 'braun', Kunst: 'orange', Musik: 'lila', Sport: 'hellblau', Religion: 'hellgruen', Ethik: 'hellgruen', 'L-E-R': 'hellgruen', 'Französisch': 'rosa', WAT: 'grau', Werken: 'grau' };
  var FREI = ['tuerkis', 'rosa', 'hellgruen', 'grau', 'hellblau', 'lila', 'orange', 'braun'];
  function name(k, f) {
    if (k && k.ff && PAL[k.ff[f]]) return k.ff[f]; if (STD[f]) return STD[f]; if (/schwimm/i.test(f)) return 'tuerkis';
    var n = 0, i; for (i = 0; i < f.length; i++) n = (n * 31 + f.charCodeAt(i)) % 9973; return FREI[n % FREI.length];
  }
  function hell(n) { return n !== 'schwarz'; }
  function farbe(k, f) { return PAL[name(k, f)][1]; }
  function jung(k) { return !!k && parseInt(k.klasse, 10) < 6; }
  // Die vorhandene Farbtabelle der App folgt dem Kind, das gerade gezeigt wird
  var ALT = Object.assign({}, window.FC), GES = {};
  function tabelle(k) { Object.keys(GES).forEach(function (f) { if (ALT[f]) window.FC[f] = ALT[f]; else delete window.FC[f]; }); GES = {}; if (!k) return; [].concat(k.faecher || [], Object.keys(k.ff || {})).forEach(function (f) { if (window.isPause(f) || !(jung(k) || (k.ff && k.ff[f]))) return; var n = name(k, f); window.FC[f] = n === 'weiss' || n === 'ohne' ? '#c6cdd9' : PAL[n][1]; GES[f] = 1; }); }
  nach('useKid', function (k) { tabelle(k); look(); });
  vor('eRender', function () { var k = typeof window.EM === 'string' && window.EM !== 'all' ? window.kidById(window.EM) : null; tabelle(k || window.KC); });

  // Eltern waehlen die Farben direkt unter dem Stundenplan, beim Anlegen und spaeter beim Bearbeiten
  function wahl(k, entwurf) {
    var w = neu('div', '', 'bfw'), g = neu('div', '', 'bfg'), m = neu('p', '', 'muted'); m.setAttribute('role', 'status');
    w.appendChild(neu('h3', 'Farben der Fächer')); w.appendChild(neu('p', 'Nehmen Sie am besten die Farben der Hefter aus der Schule. Dann findet ' + (k.name || 'Ihr Kind') + ' das Fach auf einen Blick. Ein Fach ohne Hefter, zum Beispiel Sport, kann auch ohne Farbe bleiben. Wenn Sie nichts auswählen, vergibt Malefin passende Farben.', 'muted'));
    w.appendChild(g); w.appendChild(m); var AUF = '';
    function mal(fokus) {
      g.textContent = '';
      (k.faecher || []).filter(function (f) { return !window.isPause(f); }).forEach(function (f) {
        var n = name(k, f), eig = !!(k.ff && PAL[k.ff[f]]), b = kn('', function () { AUF = AUF === f ? '' : f; mal(f); }, 'bfb'), p = neu('span', '', 'bfp'), t = neu('span', '', 'bft');
        p.style.background = PAL[n][1]; if (n === 'ohne') p.classList.add('ohne'); t.appendChild(neu('b', f)); t.appendChild(neu('small', PAL[n][0] + (eig ? '' : ' (automatisch)'))); b.appendChild(p); b.appendChild(t); b.setAttribute('aria-expanded', AUF === f ? 'true' : 'false'); b.setAttribute('aria-label', 'Farbe für ' + f + ': ' + PAL[n][0] + '. Ändern'); b.dataset.f = f; g.appendChild(b);
        if (AUF !== f) return;
        var r = neu('div', '', 'bfr'); r.setAttribute('role', 'group'); r.setAttribute('aria-label', 'Farbe für ' + f);
        Object.keys(PAL).forEach(function (x) { var c = kn('', function () { setz(f, x); }, 'bfc'), s = neu('span', '', 'bfp'); s.style.background = PAL[x][1]; if (x === 'ohne') s.classList.add('ohne'); c.appendChild(s); c.appendChild(neu('small', PAL[x][0])); c.setAttribute('aria-pressed', eig && n === x ? 'true' : 'false'); r.appendChild(c); });
        if (eig) r.appendChild(kn('Automatisch wählen', function () { setz(f, ''); }, 'btn mute bfa')); g.appendChild(r);
      });
      if (fokus) { var z = [].filter.call(g.querySelectorAll('.bfb'), function (b) { return b.dataset.f === fokus; })[0]; if (z) z.focus({ preventScroll: true }); }
    }
    function setz(f, x) {
      var war = Object.assign({}, k.ff); k.ff = Object.assign({}, k.ff); if (x) k.ff[f] = x; else delete k.ff[f];
      if (!entwurf && !window.save()) { k.ff = war; m.textContent = 'Das hat nicht geklappt. Der Speicher des Browsers ist voll.'; return; }
      m.textContent = (name(k, f) === 'ohne' ? f + ' hat jetzt keine Farbe.' : f + ' ist jetzt ' + PAL[name(k, f)][0] + '.') + (entwurf ? ' Übernommen wird es mit „Speichern“ unten.' : ' Gespeichert.'); AUF = ''; mal(f); tabelle(k); if (!entwurf && k === window.KC) window.ttView();
    }
    mal(); return w;
  }
  var tc = window.ttCard; if (typeof tc === 'function') window.ttCard = function (k, dr) { var c = tc.apply(this, arguments); try { c.appendChild(wahl(k, !!dr)); } catch (e) { console.error(e); } return c; };
  window.mfFarbe = farbe; window.mfFarbName = name;

  // ---------- 2. Look ein- und ausschalten ----------
  function an() { return H.classList.contains('bunt'); }
  function klein() { return H.classList.contains('bunt-k'); }
  function look() { var k = window.KC, j = jung(k) && !H.classList.contains('k6'), kl = j && parseInt(k.klasse, 10) <= 3; H.classList.toggle('bunt', j); H.classList.toggle('bunt-k', !!kl); H.classList.toggle('bunt-g', j && !kl); }
  new MutationObserver(function () { if (H.classList.contains('k6') && an()) look(); }).observe(H, { attributes: true, attributeFilter: ['class'] });

  // ---------- 3. Vivi je Fach ----------
  function kost(f, t) {
    var c = t ? window.viviCos({ f: '', title: t }) : ''; if (c) return c;
    if (window.COSF[f]) return window.COSF[f];
    return /schwimm/i.test(f) ? 'schwimm' : /lernb|förder|klassenrat|lernzeit/i.test(f) ? 'buero' : /projekt/i.test(f) ? 'projekt' : /franz/i.test(f) ? 'franz' : /ethik|l-e-r|soziales/i.test(f) ? 'herz' : /werk|technik/i.test(f) ? 'werken' : '';
  }
  function vivi(z, c) { var s = window.viviFace(z, 'grin', c), v = s.querySelector('svg'); if (v) { v.setAttribute('viewBox', '-12 -18 68 68'); v.setAttribute('width', z); v.setAttribute('height', z); } s.classList.add('bvi'); s.setAttribute('aria-hidden', 'true'); return s; }

  // ---------- 4. Kopf ----------
  var kopf = neu('div'); kopf.id = 'bkopf'; K.insertBefore(kopf, $('kfach'));
  function gruss() {
    var k = window.KC; if (!k || !an()) return; var s = k.id + '|' + k.name + '|' + k.klasse; if (kopf.dataset.s === s) return; kopf.dataset.s = s; kopf.textContent = '';
    var n = k.name && k.name !== 'Mein Kind' ? ' ' + k.name : '', t = neu('div', '', 'bgr'); t.appendChild(neu('h1', 'Hallo' + n + (klein() ? '!' : ''))); t.appendChild(neu('span', klein() ? 'Los geht’s!' : 'Klasse ' + k.klasse)); var v = vivi(klein() ? 150 : 124, klein() ? '' : 'abschluss'); v.classList.add('bgv');
    kopf.appendChild(t); kopf.appendChild(v);
  }
  // Vivi schaut dem Zeiger oder Finger hinterher
  document.addEventListener('pointermove', function (e) {
    if (!an() || K.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) return; var a = kopf.querySelector('.eyes'); if (!a) return;
    var r = a.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, n = Math.hypot(x, y) || 1, w = Math.min(1, n / 120); a.style.transform = 'translate(' + (x / n * 2.6 * w).toFixed(2) + 'px,' + (y / n * 2.2 * w).toFixed(2) + 'px)';
  }, { passive: true });
  [].forEach.call(K.querySelectorAll('.topbar .btn:not(.bkp)'), function (b) {
    if (/Profil/.test(b.textContent)) { b.classList.add('bpr'); b.setAttribute('aria-label', 'Mein Profil'); b.insertAdjacentHTML('beforeend', '<svg class="bic" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-5 4-7 8-7s7 2 8 7"/></svg>'); }
    else if (/Abmelden/.test(b.textContent)) b.classList.add('bab');
  });
  var pa = document.querySelector('#profil .topbar .acts'); if (pa) pa.appendChild(kn('Abmelden', function () { window.logout(); }, 'btn bnur'));

  // ---------- 5. Faecher ----------
  var offen = neu('span', '', 'bof'); $('kfach').insertBefore(offen, $('fbadges'));
  function faecher() {
    if (!an()) return; gruss(); var l = window.fachList(), ges = 0;
    [].forEach.call(document.querySelectorAll('#fbadges .fb'), function (b, i) {
      var f = l[i]; if (!f || b.querySelector('.bvw')) return; var n = window.neuFor(f).length, w = window.memDue(f).length, x = neu('span', '', 'bvw'); ges += n;
      b.style.borderLeft = ''; b.style.setProperty('--f', farbe(window.KC, f)); b.classList.toggle('bdk', !hell(name(window.KC, f)));
      x.appendChild(vivi(klein() ? 88 : 54, kost(f))); b.appendChild(x); b.appendChild(neu('span', f, 'bna'));
      if (w) { var r = neu('span', klein() ? '🔁' : 'Nochmal ansehen', 'bno'); b.appendChild(r); }
      if (n) b.appendChild(neu('span', String(n), 'bza'));
      b.setAttribute('aria-label', f + (n ? ', ' + n + ' offen' : '') + (w ? ', nochmal ansehen' : ''));
    });
    offen.textContent = ges ? ges + ' offen' : ''; liste();
  }
  nach('fachBadges', faecher);

  // ---------- 6. Stundenplan: immer die ganze Woche, in den Ferien gleich die naechste Schulwoche ----------
  function start() { var i = window.TODAY, n = 0, d; while (n < 70) { d = window.dOf(i).getDay(); if (d && d < 6 && !window.freeDay(i)) break; i = window.addD(i, 1); n++; } return window.monOf(n < 70 ? i : window.TODAY); }
  var KID = '';
  vor('ttView', function () { tabelle(window.KC); look(); if (an() && window.KC && (KID !== window.KC.id || !window.WK0)) { KID = window.KC.id; window.WK0 = start(); } });
  var hv = window.wkHeute; if (typeof hv === 'function') window.wkHeute = function () { if (!an()) return hv.apply(this, arguments); window.WK0 = start(); window.POP = null; window.ttView(); };
  function kurz(f) { return f.length <= 8 ? f : f.slice(0, 5) + '.'; }
  nach('ttView', function () {
    if (!an()) return; var z = document.querySelector('#plan .calhead .kzu'); if (z && !z.hidden && z.getAttribute('aria-expanded') === 'false') z.click();
    $('wkh').hidden = window.WK0 === start();
    [].forEach.call(document.querySelectorAll('#ttv .kb'), function (b) {
      var f = (b.getAttribute('aria-label') || '').split(', ')[0], s = b.querySelector('small'); if (!f || !s) return; if (window.isPause(f)) { b.classList.add('bpa'); return; }
      b.style.borderTop = ''; b.style.setProperty('--f', farbe(window.KC, f)); b.classList.toggle('bdk', !hell(name(window.KC, f))); b.title = b.title || f;
      if (klein()) { var i = b.querySelector('.ic'); i.textContent = ''; i.appendChild(vivi(54, kost(f))); } else { s.textContent = ''; s.appendChild(neu('span', f, 'blg')); s.appendChild(neu('span', kurz(f), 'bkz')); }
    });
  });

  // ---------- 7. Termine und Hausaufgaben in einer Liste ----------
  var st = $('hwl').closest('.stack'), box = neu('div', '', 'card'), bk = neu('div', '', 'bbk'), bt = neu('div'), bh = neu('h2'), bs = neu('span', '', 'muted'), plus = kn('', function () { zeigWahl(wa.hidden); }, 'bpl'), wa = neu('div', '', 'bwa'), bl = neu('div', '', 'bli'), ALLE = false; box.id = 'bnv'; wa.hidden = true;
  plus.setAttribute('aria-label', 'Etwas eintragen'); plus.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  function zeigWahl(a) { wa.hidden = !a; plus.setAttribute('aria-expanded', a ? 'true' : 'false'); if (a) wa.firstChild.focus(); }
  function oeffne(form) { var c = form.closest('.card'), b = c.querySelector('.kkopf .kzu'); zeigWahl(false); if (form.hidden && b) b.click(); c.scrollIntoView({ block: 'nearest' }); var i = form.querySelector('select,input'); if (i) i.focus({ preventScroll: true }); }
  wa.appendChild(kn('📒 Hausaufgabe', function () { oeffne($('hwform')); })); wa.appendChild(kn('📅 Klassenarbeit oder Test', function () { oeffne($('nform')); }));
  bt.appendChild(bh); bt.appendChild(bs); bk.appendChild(bt); bk.appendChild(plus); box.appendChild(bk); box.appendChild(wa); box.appendChild(bl); st.insertBefore(box, st.firstChild); zeigWahl(false);
  [$('nform'), $('hwform')].forEach(function (f) { var c = f && f.closest('.card'); if (!c) return; function s() { c.classList.toggle('bauf', !f.hidden); } new MutationObserver(s).observe(f, { attributes: true, attributeFilter: ['hidden'] }); s(); });
  function tag(d) { var n = window.dayDiff(d); return n === 0 ? 'Heute' : n === 1 ? 'Morgen' : window.dOf(d).toLocaleDateString('de-DE', n > 1 && n < 7 && klein() ? { weekday: 'long' } : { weekday: klein() ? undefined : 'long', day: 'numeric', month: 'long' }); }
  function zeile(o) {
    var r = neu('div', '', 'bze' + (o.ok ? ' ok' : '')), t = neu('label', '', 'bzt'), c; r.style.setProperty('--f', farbe(window.KC, o.f || '')); r.appendChild(vivi(klein() ? 68 : 46, kost(o.f || '')));
    t.appendChild(neu('span', o.x, 'bzx')); t.appendChild(neu('span', (o.hw ? (klein() ? '' : o.f + ' · ') + (window.dayDiff(o.d) < 0 ? 'war bis ' : 'bis ') : '') + tag(o.d), 'bzd')); r.appendChild(t);
    if (o.hw) { c = neu('input'); c.type = 'checkbox'; c.id = 'bhw' + o.i; c.checked = o.ok; c.setAttribute('aria-label', (o.f ? o.f + ': ' : '') + o.x + ' erledigt'); c.onchange = function () { window.hwTog(o.i); }; t.htmlFor = c.id; r.insertBefore(c, klein() ? null : r.firstChild); }
    else if (o.b) r.appendChild(kn(o.b.textContent, function () { o.b.click(); }, 'bzu')); else if (klein()) r.appendChild(neu('span', '📅', 'bka'));
    return r;
  }
  function liste() {
    if (!an() || !window.KC) return; var hw = window.hw || [], ev = window.evs || [], l = [], zu = [];
    hw.forEach(function (h, i) { (h.ok ? zu : l).push({ hw: 1, i: i, f: h.f, x: h.x, d: h.d, ok: !!h.ok }); });
    var b = document.querySelectorAll('#dterm .kt-r'), nah = ev.filter(function (e) { var n = window.dayDiff(e.d); return n >= 0 && n <= (e.t === 'arbeit' ? 30 : 14); }).sort(function (x, y) { return x.d < y.d ? -1 : 1; }).slice(0, 3);
    ev.filter(function (e) { return e.d >= window.TODAY; }).forEach(function (e) { var i = nah.indexOf(e), f = window.evFach(e), th = String(e.x).replace(f, '').replace(/^[\s:,-]+/, '').trim(); l.push({ f: f, d: e.d, x: (e.t === 'arbeit' ? 'Klassenarbeit' : 'Test') + (f ? ' ' + f : '') + (th ? ': ' + th : ''), b: i >= 0 && b[i] && b[i].querySelector('.btn') }); });
    l.sort(function (x, y) { return x.d < y.d ? -1 : x.d > y.d ? 1 : 0; });
    bh.textContent = klein() ? 'Nicht vergessen!' : 'Termine und Hausaufgaben'; bs.textContent = !l.length ? '' : klein() ? '' : l.length === 1 ? '1 Sache steht an' : l.length + ' Sachen stehen an'; bl.textContent = '';
    if (!l.length) { var le = neu('div', '', 'ble'); le.appendChild(vivi(64, '')); le.appendChild(neu('span', 'Gerade ist nichts offen.')); bl.appendChild(le); }
    (ALLE ? l : l.slice(0, 5)).forEach(function (o) { bl.appendChild(zeile(o)); });
    if (l.length > 5) bl.appendChild(kn(ALLE ? 'Weniger zeigen' : 'Alle ' + l.length + ' zeigen', function () { ALLE = !ALLE; liste(); }, 'bmehr'));
    if (zu.length) { var d = neu('details', '', 'bfe'); d.open = AUF; d.ontoggle = function () { AUF = d.open; }; d.appendChild(neu('summary', 'Geschafft (' + zu.length + ')')); zu.reverse().slice(0, 20).forEach(function (o) { d.appendChild(zeile(o)); }); bl.appendChild(d); }
  }
  var AUF = false;
  ['hwRender', 'cal', 'dTerm'].forEach(function (n) { nach(n, liste); });

  // ---------- 8. Lernen mit Vivi: Funken und goldener Rand ----------
  var V = $('vivi'), fu = neu('span', '', 'bfu'); fu.setAttribute('aria-hidden', 'true'); for (var i = 0; i < 7; i++) fu.appendChild(neu('i', '✨')); V.insertBefore(fu, V.firstChild);
  var frag = kn('✏️ Selbst etwas fragen', function () { V.classList.add('bfrag'); $('vin').focus(); }, 'btn bfr'), vin = V.querySelector('.vin'); V.insertBefore(frag, vin);
  function themen() {
    var m = $('vmsg'), c = $('vch'), s = /^Ich bin Vivi\. Was möchtest du heute lernen/.test(m.textContent); V.classList.toggle('bst', an() && !window.CF && (s || m.dataset.b === m.textContent)); if (!an() || window.CF) return;
    if (!s) { if (m.dataset.b !== m.textContent) V.classList.remove('bst'); return; }
    V.classList.remove('bfrag'); m.textContent = klein() ? 'Was magst du lernen?' : 'Was möchtest du heute lernen?'; m.dataset.b = m.textContent;
    [].forEach.call(c.querySelectorAll('.vc:not(.mfmehr)'), function (b, i) { var f = b.title, t = (b.getAttribute('aria-label') || '').slice(f.length + 2) || b.textContent; b.textContent = ''; b.classList.add('bth'); b.appendChild(vivi(klein() ? 84 : 40, kost(f, t))); b.appendChild(neu('span', t)); if (klein() && i > 3) b.hidden = true; });
  }
  nach('vSay', themen);

  // ---------- 9. Unterseiten: Fach, Lernkarte, Ueben und Profil im selben Stil ----------
  var F = $('fach'), fk = neu('div'), LT = F && F.querySelector('.fwide>h2'), LA = LT && LT.textContent; fk.id = 'bfk'; if (F) F.insertBefore(fk, $('vslot-f'));
  var PF = { 'Lesen': 'M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14', 'Üben': 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM12 11.900v.2', 'Abschlusstest': 'M5 12.500l4.500 4.500L19 7.500' };
  function strich(d, z) { return '<svg class="bst-i" width="' + z + '" height="' + z + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  function schritte() { if (!an() || !F) return; F.querySelectorAll('.rs .rc:not([data-b])').forEach(function (c) { var n = c.parentNode.lastChild, l = [].map.call(c.parentNode.children, function (e) { return e.textContent.replace('✓ ', ''); }), k = Object.keys(PF).filter(function (x) { return l.indexOf(x) >= 0; })[0]; c.dataset.b = '1'; if (!k || !n) return; var t = c.firstChild; if (t && t.nodeType === 3) { t.remove(); c.insertAdjacentHTML('afterbegin', strich(PF[k], 30)); } }); }
  function fach() {
    if (!F) return; if (LT) LT.textContent = an() ? 'Meine Lernkarten' : LA; if (!an() || !window.CF) return;
    var f = window.CF, n = window.neuFor(f).length, dk = !hell(name(window.KC, f)), s = [window.KC.id, f, n, name(window.KC, f), klein()].join('|'); F.style.setProperty('--f', farbe(window.KC, f)); F.classList.toggle('bdkf', dk); schritte();
    if (fk.dataset.s === s) return; fk.dataset.s = s; fk.textContent = ''; var t = neu('div', '', 'bfkt'); t.appendChild(neu('h1', f)); t.appendChild(neu('span', n ? (n === 1 ? 'Eine Lernkarte wartet auf dich' : n + ' Lernkarten warten auf dich') : klein() ? 'Was magst du lernen?' : 'Such dir etwas aus')); fk.appendChild(t); var v = vivi(klein() ? 156 : 140, kost(f)); v.classList.add('bgv'); fk.appendChild(v);
  }
  ['fachRender', 'goFach', 'openLearn', 'openSum', 'startPlay'].forEach(function (n) { nach(n, fach); }); if (F) new MutationObserver(schritte).observe(F, { childList: true, subtree: true });
  [].forEach.call(document.querySelectorAll('#fach>.topbar .btn:not(.bkp),#profil>.topbar .btn:not(.bkp)'), function (b) { if (/Zurück|Übersicht/.test(b.textContent)) b.classList.add('bzr'); else if (/Abmelden/.test(b.textContent) && !b.classList.contains('bnur')) b.classList.add('bab'); });

  // ---------- Start ----------
  tabelle(window.KC); look(); try { if (window.KC) { window.WK0 = null; window.ttView(); window.cal(); if (!window.CF && window.vHome) window.vHome(); } } catch (e) { console.error(e); }
  nach('tab', function (t) { look(); if (t === 'k') { gruss(); liste(); } });
})();

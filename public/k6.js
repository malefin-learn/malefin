// Look fuer aeltere Kinder (ab Klasse 6). Nur Aussehen und Anordnung: alle Funktionen kommen unveraendert aus der App.
// Wird von k6an.js geladen, sobald das angemeldete Kind in Klasse 6 oder hoeher ist.
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, app = $('app'); if (!app) return;
  function neu(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }
  function kn(t, fn, c) { var b = neu('button', t, c); b.type = 'button'; b.onclick = fn; return b; }
  function nach(n, fn) { var o = window[n]; if (typeof o !== 'function') return; window[n] = function () { var r = o.apply(this, arguments); try { fn.apply(this, arguments); } catch (e) { console.error(n, e); } return r; }; }
  document.documentElement.classList.add('k6');

  // 1. Vivi fuer Aeltere: drei Fassungen, ohne Wangen und ohne Verkleidung
  var ART = 'klar', N = '#0b1730', G = '#c8922a';
  function mund(m) { return m === 'think' ? 'M18 29.5H26.5' : m === 'cheer' || m === 'grin' ? 'M15.5 27.5Q22 35 28.5 27.5' : 'M16.5 28Q22 32.5 27.5 28'; }
  function gesicht(m) {
    var a = { klar: ['#fff6e0', N, G, N], linie: ['#ffffff', N, N, N], blase: [N, '#ffffff', N, '#f0c35a'] }[ART] || ['#fff6e0', N, G, N], k, v;
    k = ART === 'blase' ? '<path d="M13 4H31A10 10 0 0 1 41 14V25A10 10 0 0 1 31 35H21L12 42V35A10 10 0 0 1 3 25V14A10 10 0 0 1 13 4Z" fill="' + a[0] + '"/>' : '<path d="M22 6V2.6" stroke="' + a[2] + '" stroke-width="2" stroke-linecap="round"/><circle cx="22" cy="2" r="2" fill="#e2a92f"/><rect x="4" y="6" width="36" height="34" rx="12.5" fill="' + a[0] + '" stroke="' + a[2] + '" stroke-width="2"/>';
    v = m === 'cheer' ? '<path d="M12.5 20.5Q15.2 17 18 20.5M26 20.5Q28.8 17 31.5 20.5" fill="none" stroke="' + a[3] + '" stroke-width="2.3" stroke-linecap="round"/>' : '<g class="eyes"><circle cx="15.5" cy="20" r="2.5" fill="' + a[3] + '"/><circle cx="28.5" cy="20" r="2.5" fill="' + a[3] + '"/></g>';
    return k + '<g' + (ART === 'blase' ? ' transform="translate(0 -1)"' : ' transform="translate(0 1)"') + '>' + v + '<path d="' + mund(m) + '" fill="none" stroke="' + a[3] + '" stroke-width="2.2" stroke-linecap="round"/></g>';
  }
  function male(d) { var z = Math.min(Number(d.dataset.z) || 44, 56); d.hidden = ART === 'ohne'; d.innerHTML = ART === 'ohne' ? '' : '<svg width="' + z + '" height="' + z + '" viewBox="0 0 44 44" aria-hidden="true">' + gesicht(d.dataset.m) + '</svg>'; }
  window.viviFace = function (z, m) { var d = document.createElement('span'); d.className = 'k6v'; d.dataset.z = z || 44; d.dataset.m = m || ''; male(d); return d; };
  window.viviCos = function () { return ''; };
  window.k6Vivi = function (a) { if (a) { ART = a; document.querySelectorAll('.k6v').forEach(male); document.documentElement.classList.toggle('k6ohne', a === 'ohne'); } return ART; };
  window.BOTC = null; try { var vb = $('vbot'); if (vb) vb.innerHTML = ''; if (vb) { vb.appendChild(window.viviFace(52)); } window.updBot = function () { var v = $('vivi'); if (v) v.classList.toggle('fachmode', !!window.CF); }; } catch (e) {}

  // 2. Keine Emojis. Knoepfe, die nur aus einem Symbol bestehen, bekommen ein Strichsymbol
  var EMO = /(?:\p{Extended_Pictographic}|\p{Emoji_Presentation})(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*|[\u{1F1E6}-\u{1F1FF}]{2}|\d\uFE0F?\u20E3|\uFE0F|[❄❅❆]/gu;
  var IC = { ton: 'M4 9V15H8L13 19V5L8 9ZM16.5 9Q18.5 12 16.5 15M19 6.5Q22.5 12 19 17.5', zu: 'M6 11H18V20H6ZM8.5 11V8A3.5 3.5 0 0 1 15.5 8V11' };
  function bild(n) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', 20); s.setAttribute('height', 20); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'k6i'); var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', IC[n]); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', 1.8); p.setAttribute('stroke-linejoin', 'round'); p.setAttribute('stroke-linecap', 'round'); s.appendChild(p); return s; }
  function text(t) {
    var v = t.nodeValue; if (!v || !EMO.test(v)) { EMO.lastIndex = 0; return; } EMO.lastIndex = 0;
    var p = t.parentNode; if (p && p.closest && p.closest('.k6bi,.ka,.plq,.pa,.kst li,.kst details p,.demov')) return; var w = v.replace(EMO, '').replace(/^\s+(?=\S)/, '').replace(/ {2,}/g, ' '); if (!p || /SCRIPT|STYLE|TEXTAREA/.test(p.nodeName)) return;
    if (!w.trim() && /[🔊🔈🔉]/u.test(v)) { t.nodeValue = ''; p.insertBefore(bild('ton'), t); return; }
    if (!w.trim() && /🔒/u.test(v)) { t.nodeValue = ''; p.insertBefore(bild('zu'), t); return; }
    t.nodeValue = w; if (!w.trim() && !p.textContent.trim() && !p.children.length && p.nodeName !== 'BUTTON') p.classList.add('k6leer');
  }
  function putz(n) { if (n.nodeType === 3) return text(n); if (n.nodeType !== 1 || n.closest('#k6wahl,.k6bi')) return; var w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), l = [], x; while ((x = w.nextNode())) l.push(x); l.forEach(text); }
  putz(document.body);
  new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') text(m.target); else m.addedNodes.forEach(putz); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });

  // 3. Statt bunter Bilder: ein sachliches Schaubild, wo es hilft, sonst nichts
  var TIT = ''; ['openLearn', 'openSum'].forEach(function (n) { var o = window[n]; if (o) window[n] = function (f, x) { TIT = x || ''; return o.apply(this, arguments); }; });
  window.scene = function (f) {
    var d = neu('div', '', 'k6sz'); d.hidden = true;
    var ak = window.mfSbAkt(); Promise.resolve().then(function () { var k = d.parentNode, h = k && k.querySelector('h3'); if (!h || k.closest('#play') || !/Worum|Wichtigste|Beispiel/.test(h.textContent)) return; var u = ak.u, x = /^Beispiel/.test(h.textContent.trim()); if (u && u.id && !x) d.setAttribute('data-sbu', u.id); if (u && u.sbX && !u.sb) return; if (!x && u && !(u.sb && u.sb.v) && window.mfSbWarte(u, d)) return; var b = window.k6Bild(f, ak.t, { bsp: x, sb: u && u.sb }); if (b) { d.hidden = false; d.appendChild(b); } else if (!x) window.mfSbWarte(u, d); });
    return d;
  };

  // 4. Kopfzeile mit Navigation
  function kopf(s, an) {
    var t = $(s).querySelector('.topbar'); if (!t) return; var k = neu('div', '', 'k6k'), m = kn('', function () { start(); }, 'k6m'), n = neu('nav', '', 'k6n'), r = neu('div', '', 'k6r'); m.setAttribute('aria-label', 'Malefin, zur Übersicht'); var lo = new Image(136, 49); lo.src = '/logo.svg'; lo.alt = 'Malefin'; m.appendChild(lo); n.setAttribute('aria-label', 'Hauptmenü');
    [['Übersicht', start, 'k'], ['Fächer', function () { start(); zu('kfach'); }, 'f'], ['Stundenplan', function () { start(); var b = document.querySelector('#plan .calhead .kzu'); if (b && !b.hidden && b.getAttribute('aria-expanded') === 'false') b.click(); zu('plan'); }, 's']].forEach(function (x) { var b = kn(x[0], x[1]); if (x[2] === an) b.setAttribute('aria-current', 'page'); n.appendChild(b); });
    r.appendChild(kn('Mein Profil', function () { window.tab('p'); })); r.appendChild(window.PREVIEW && window.sessionStorage.getItem('mf-role') === 'eltern' ? kn('Zum Eltern-Bereich', function () { window.backParent(); }, 'k6l') : kn('Abmelden', function () { window.logout(); }, 'k6l')); k.appendChild(m); k.appendChild(n); k.appendChild(r); t.textContent = ''; t.appendChild(k);
  }
  function start() { window.stopSpeak && window.stopSpeak(); if (window.CF) window.backFach(); else window.tab('k'); }
  function zu(i) { var e = $(i); if (e) e.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }
  kopf('kind', 'k'); kopf('fach', 'f'); kopf('profil', '');

  // 5. Uebersicht: Gruss, naechste Lernkarte und naechste Klassenarbeit
  var K = $('kind'), oben = neu('div', '', 'k6o'); oben.id = 'k6o'; K.insertBefore(oben, K.querySelector('.topbar').nextSibling);
  function stand(u) { var t = window.playTasks(u).length, g = u.seen !== false, ue = window.uebDone(u), te = window.chkDone(u), rs = window.KC.rs; return { g: g, u: ue, t: te, n: rs && rs.uid === u.id && rs.mode === 'ueben' ? rs.i || 0 : 0, von: rs && rs.uid === u.id && rs.tasks ? rs.tasks.length : t }; }
  function naechste() { var l = (window.KC.up || []).filter(function (u) { return !u.builtin && !u.arch && u.text && !window.chkDone(u); }), r = window.KC.rs && l.filter(function (u) { return u.id === window.KC.rs.uid; })[0]; return r || l.filter(function (u) { return u.seen === false; })[0] || l[0] || null; }
  function uebersicht() {
    var k = window.KC; if (!k || !oben) return; oben.textContent = '';
    var z = neu('div', '', 'k6g'); z.appendChild(neu('h1', 'Hallo ' + k.name)); z.appendChild(neu('span', new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }))); oben.appendChild(z);
    var r = neu('div', '', 'k6z'), u = naechste(); oben.appendChild(r);
    if (u) {
      var s = stand(u), c = neu('section', '', 'k6f'), a = neu('div', '', 'k6ft'), o = neu('ol'); a.appendChild(neu('span', u.f + (u.seen === false ? ', neu zugewiesen' : ', als Nächstes'), 'k6neu')); a.appendChild(neu('h2', u.title));
      [['Lesen', s.g, ''], ['Üben', s.u, s.n ? s.n + ' von ' + s.von + ' Aufgaben' : s.von && !s.u ? s.von + ' Aufgaben' : ''], ['Abschlusstest', s.t, '']].forEach(function (x, i, l) { var li = neu('li', '', x[1] ? 'fertig' : l.slice(0, i).every(function (y) { return y[1]; }) ? 'dran' : ''); li.appendChild(neu('b', x[0])); li.appendChild(neu('span', x[1] ? 'Fertig' : x[2])); o.appendChild(li); }); a.appendChild(o);
      a.appendChild(kn(!s.g ? 'Jetzt lesen' : !s.u ? (s.n ? 'Weiter üben' : 'Jetzt üben') : 'Zum Abschlusstest', function () { if (!s.g) { window.goFach(u.f); window.openLearn(u.f, u.title); } else window.startPlay(u.id, s.u ? 'check' : 'ueben'); }, 'btn')); c.appendChild(a);
      var p = neu('div', '', 'k6fb'); var gb = window.k6Bild(u.f, u.title, { mini: 1, sb: u.sb }); if (gb) p.appendChild(gb); else { var h = window.upCard(u, {}); p.appendChild(neu('span', 'Merksatz')); p.appendChild(neu('p', h.merk)); } c.appendChild(p); r.appendChild(c);
    }
    var e = (k.evs || []).filter(function (x) { var n = window.dayDiff(x.d); return n >= 0 && n <= 30; }).sort(function (x, y) { return x.d < y.d ? -1 : 1; })[0];
    if (e) {
      var n = window.dayDiff(e.d), f = window.evFach(e), th = String(e.x).replace(f, '').replace(/^[\s:,-]+/, '').trim(), t = neu('section', '', 'k6a'), i, sv = '', B = Math.max(1, Math.min(n, 14)); t.appendChild(neu('span', (e.t === 'arbeit' ? 'Klassenarbeit' : 'Test') + (f ? ' ' + f : ''))); t.appendChild(neu('h2', n === 0 ? 'Heute' : n === 1 ? 'Morgen' : 'In ' + n + ' Tagen')); if (th) t.appendChild(neu('p', 'Thema: ' + th));
      for (i = 1; i < B; i++) sv += '<path d="M' + (8 + 264 * i / B) + ' 20V32" stroke="#8d98ae" stroke-width="2" stroke-linecap="round"/>';
      var g = neu('div', '', 'k6s'); g.innerHTML = '<svg viewBox="0 0 280 42" aria-hidden="true"><path d="M8 26H272" stroke="#cbd2df" stroke-width="2"/>' + sv + '<circle cx="8" cy="26" r="7" fill="' + N + '"/><circle cx="272" cy="26" r="7" fill="#e2a92f"/></svg>'; var b = neu('div'); b.appendChild(neu('span', 'Heute')); b.appendChild(neu('span', window.dOf(e.d).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'long' }))); g.appendChild(b); t.appendChild(g); r.appendChild(t);
    }
  }
  function faecher() { document.querySelectorAll('#fbadges .fb').forEach(function (b) { var m = b.querySelector('.muted'); if (m && /Zum Fach/.test(m.textContent)) { m.textContent = 'Nichts offen'; m.hidden = !!b.querySelector('.newtag'); } }); uebersicht(); }
  var WORT = { 'Meine Reise': 'Deine Lernkarten', 'Tippe auf einen Schritt. Ganz in Ruhe, du kannst überall weitermachen.': 'Wähle einen Schritt aus. Du kannst jederzeit weitermachen.', 'Ich bin Vivi. Was möchtest du heute lernen? Tippe auf ein Thema oder schreib mir dein eigenes.': 'Neues Thema lernen? Wähle eins aus oder schreib dein eigenes.' };
  function worte(w) { w.querySelectorAll('h3.sub,p.muted,.vmsg').forEach(function (e) { var t = e.textContent.trim(); if (WORT[t]) e.textContent = WORT[t]; else if (/^Wir sind im Fach /.test(t)) e.textContent = 'Neues Thema in ' + (window.CF || 'diesem Fach'); }); }
  // Kleines Schaubild oben auf jeder Lernkarte der Fachseite
  function karten() { document.querySelectorAll('#fach .rcard:not([data-k6b])').forEach(function (c) { var t = c.querySelector('.rtit'); if (!t || !window.CF) return; c.setAttribute('data-k6b', '1'); var kx = window.findCard(window.CF, t.textContent), ux = kx && kx.uid && window.upById(kx.uid), b = ux && ux.sbX && !ux.sb ? null : window.k6Bild(window.CF, t.textContent, { mini: 1, sb: ux && ux.sb }); if (b) c.insertBefore(b, c.firstChild); }); }
  new MutationObserver(function () { ['kind', 'fach'].forEach(function (i) { var w = $(i); if (w) worte(w); }); karten(); }).observe(document.body, { childList: true, subtree: true }); worte(document.body);
  nach('fachBadges', faecher); nach('tab', function (t) { if (t === 'k') uebersicht(); });
  // Fachseite: erst die Lernkarten, dann das neue Thema. Der Vivi-Kasten der Startseite wandert dafuer nur optisch (CSS order)
  try { window.fachBadges(); } catch (e) {} uebersicht();
  document.addEventListener('pointermove', function (e) { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; var a = document.querySelector('#vbot .eyes'); if (!a) return; var r = a.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, n = Math.hypot(x, y) || 1, s = Math.min(1, n / 120); a.style.transform = 'translate(' + (x / n * 2 * s).toFixed(2) + 'px,' + (y / n * 1.6 * s).toFixed(2) + 'px)'; }, { passive: true });
})();

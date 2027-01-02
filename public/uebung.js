// Ueben und Abschlusstest in Klasse 1 bis 5: dieselbe Welt wie beim Lesen, je Aufgabenart ein eigenes Bild.
// Nur Ansicht: Aufgaben, Auswertung und Speichern kommen unveraendert aus den vorhandenen Funktionen.
// Dazu hoechstens zwei Aufgaben aus dem eigenen Schaubild der Karte (Stelle antippen, Bilder ordnen). Sie werden nicht gespeichert und zaehlen nicht ins Lern-Gedaechtnis.
(function () {
  'use strict';
  var H = document.documentElement, P = document.getElementById('play'); if (!P) return;
  function neu(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }
  function kn(x, fn, c, l) { var b = neu('button', '', c); b.type = 'button'; b.innerHTML = x; b.onclick = fn; if (l) b.setAttribute('aria-label', l); return b; }
  function ic(d, z) { return '<svg width="' + (z || 24) + '" height="' + (z || 24) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  var ZU = 'M6 6l12 12M18 6L6 18', TON = 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11', VOR = 'M5 12h14M13 6l6 6-6 6', ZUR = 'M19 12H5M11 6l-6 6 6 6';
  function bunt() { return H.classList.contains('bunt'); }

  // ---------- Aufgaben aus dem Schaubild ----------
  function ausBild(u) {
    var sb = u && u.sb, l = [], z = u && !(u.sbX && !u.sb) && window.mfZeichnung ? window.mfZeichnung(u.f, u.title, u.sb) : null;
    if (z && (z.punkte || []).length > 2) { var ns = z.punkte.map(function (p) { return p.w; }), and = function (w) { return ns.filter(function (x) { return x !== w; }); }; if (ns.filter(function (x, i) { return ns.indexOf(x) === i; }).length !== ns.length) return l;
      if (z.fr) { window.shuf(z.fr.slice()).slice(0, z.re ? 1 : 2).forEach(function (q) { l.push({ typ: 'wahl', lv: 1, sbp: 1, q: q.q, un: q.u, ri: q.ok, a: ns[q.a], f: and(ns[q.a]) }); }); if (z.re) l.push({ typ: 'reihe', lv: 1, sbp: 1, q: z.re.q, s: z.re.s.slice() }); }
      else window.shuf(ns.slice()).slice(0, 2).forEach(function (w) { l.push({ typ: 'wahl', lv: 1, sbp: 1, q: 'Wo siehst du das? „' + w + '“', un: 'Tippe ins Bild.', a: w, f: and(w) }); }); return l; }
    if (!sb) return l; try { sb = window.mfSbPruef && sb.typ === 'zeichnung' ? window.mfSbPruef(sb) : sb; } catch (e) { return l; } if (!sb) return l;
    if (sb.typ === 'ablauf' && sb.st && sb.st.length > 2) { var s = sb.st.slice(0, 4).map(function (x) { return (x.b ? x.b + ' ' : '') + x.w; }); if (s.filter(function (x, i) { return s.indexOf(x) === i; }).length === s.length) l.push({ typ: 'reihe', lv: 1, sbp: 1, q: 'Was passiert nacheinander?', s: s }); }
    return l;
  }
  function ohne(n) { var o = window[n]; if (typeof o !== 'function') return; window[n] = function (u, ts, res) { var t = [], r = []; (ts || []).forEach(function (x, i) { if (!x.sbp) { t.push(x); r.push(res ? res[i] : undefined); } }); return o.call(this, u, t, r); }; }
  ohne('wrNote'); ohne('memNote'); ohne('snNote');

  // ---------- Ansicht einer Aufgabe ----------
  // ka: Karte der Aufgabe, o: { u, k, t, kopf } - kopf nur beim Kind
  function haut(ka, o) {
    var t = o.t, u = o.u, k = o.k || {}, kl = parseInt(k.klasse, 10) || 4, q = ka.querySelector('.plq'), area = ka.querySelector('.pa'), fb = ka.querySelector('.bubble'); if (!t || !q || !area || !fb) return;
    ka.classList.add('uk', 'uk-' + t.typ); if (kl <= 3) ka.classList.add('uk-k'); ka.insertBefore(window.mfWelt(ka, k, u.f, u.title), ka.firstChild);
    var nx = fb.nextElementSibling, hilf = ka.querySelector('.mfhb'), sp = ka.querySelector('.sp'), tag = ka.querySelector('.newtag');
    if (o.kopf) { ka.insertBefore(o.kopf, ka.children[1]); } if (sp && o.kopf) sp.classList.add('ukweg'); if (tag) tag.textContent = 'Das üben wir noch einmal';
    var unt = { wahl: 'Tippe auf die richtige Antwort.', luecke: 'Welches Wort passt in die Lücke?', wf: '', frei: 'Schreib deine Antwort auf.', zuordnen: '', reihe: '' }[t.typ]; if (t.sbp && t.typ === 'wahl') unt = t.un || 'Tippe ins Bild.'; if (hilf && /Hilf mir/.test(hilf.textContent)) hilf.textContent = 'Gib mir einen Tipp';
    if (t.typ === 'wf') q.textContent = t.q; if (t.typ === 'wf') unt = 'Stimmt das?'; if (t.typ === 'zuordnen') { q.textContent = 'Was gehört zusammen?'; unt = 'Tippe links und dann rechts.'; } if (t.typ === 'reihe') { q.textContent = t.q; unt = 'Tippe der Reihe nach an.'; kacheln(area, t, u, ka); }
    if (unt) q.parentNode.insertBefore(neu('p', unt, 'ukunt'), q.nextSibling);
    // Das Schaubild steht gross da, wo es beim Antworten hilft. Sonst reicht ein Knopf, damit nicht jede Aufgabe gleich aussieht
    var sk = ka.querySelector('.sbklein'); if (sk && (t.sbp || /^(frei|luecke|zuordnen|reihe)$/.test(t.typ))) { sk.classList.add('ukweg'); }
    // Luecke: das gewaehlte Wort erscheint gleich im Satz
    if (t.typ === 'luecke') { var te = t.q.split(/_{3,}/), lu = neu('span', '\u00a0', 'uklu'); if (te.length > 1) { q.textContent = ''; q.appendChild(document.createTextNode(te[0])); q.appendChild(lu); q.appendChild(document.createTextNode(te.slice(1).join(' … '))); new MutationObserver(function () { var b = area.querySelector('.ans.ok') || area.querySelector('.ans.pick'); lu.textContent = b ? b.textContent : '\u00a0'; }).observe(area, { subtree: true, attributes: true, attributeFilter: ['class'] }); } }
    if ((t.typ === 'wahl' || t.typ === 'luecke') && !t.sbp) { var lg = [t.a].concat(t.f || []).every(function (x) { return String(x).length <= 5; }); if (lg) area.classList.add('kurz'); }
    if (t.sbp && t.typ === 'wahl') imBild(area, t, u, ka);
    // Unten: Hilfe und Vivi, nach der Antwort ein farbiges Blatt
    var re = neu('div', '', 'ukr'), vi = neu('div', '', 'ukv'), bl = neu('div', '', 'ukb'); vi.setAttribute('aria-hidden', 'true'); vi.appendChild(window.viviFace(96, null, window.viviCos(u))); fb.parentNode.insertBefore(re, fb); if (hilf) re.appendChild(hilf); if (sk && sk.classList.contains('ukweg') && !t.sbp) re.appendChild(kn('Bild', function () { sk.click(); }, 'ukbild', 'Bild ansehen')); re.appendChild(vi); re.parentNode.insertBefore(bl, re.nextSibling); bl.appendChild(fb); if (nx && nx.classList.contains('btn')) bl.appendChild(nx);
    function blattAn() {
      var an = !fb.hidden && fb.textContent.trim(); bl.hidden = !an && (!nx || nx.hidden); ka.classList.toggle('ukan', !bl.hidden); if (bl.hidden) return; var s = fb.lastElementChild; if (!s || s.dataset.u) return; s.dataset.u = '1';
      var x = s.textContent, m = x.match(/^([^.!…]{2,24}[.!])\s*([\s\S]*)$/), art = /^Fast|^Das kommt noch|^Kein Problem/.test(x) ? 'fast' : /^Ich schaue|^Schreib erst/.test(x) ? 'neutral' : 'gut'; bl.className = 'ukb ' + art;
      if (t.sbp && t.typ === 'wahl') { var tp = ka.dataset.tipp, pz = tp && ka._z && ka._z.punkte.filter(function (q) { return q.w === tp; })[0]; if (art === 'gut' && t.ri) { x = 'Genau! ' + t.ri; m = ['', 'Genau!', t.ri]; } else if (art === 'fast' && pz && (!nx || nx.hidden)) { m = ['', 'Fast!', 'Hier siehst du: ' + pz.w + '. ' + pz.t.replace(/\*/g, '') + ' Schau noch einmal genau hin.']; if (!bl.querySelector('.uknm')) bl.appendChild(kn('Nochmal probieren', function () { fb.hidden = true; }, 'btn uknm')); } }
      if (/^Das kommt noch nicht dran/.test(x)) m = ['', 'Noch nicht!', x.replace(/^[^.]*\.\s*/, '')];
      var nm = bl.querySelector('.uknm'); if (nm) nm.hidden = !!(nx && !nx.hidden) || art !== 'fast';
      if (m && art !== 'neutral') { s.textContent = ''; s.appendChild(neu('b', m[1].replace(/\.$/, '!'))); if (m[2]) s.appendChild(document.createTextNode(' ' + m[2])); }
      var f = fb.firstElementChild; if (f && f !== s) { var g = window.viviFace(92, art === 'gut' ? 'cheer' : 'think'); f.replaceWith(g); }
      setTimeout(function () { var r = bl.getBoundingClientRect(); if (r.bottom > window.innerHeight) bl.scrollIntoView({ block: 'end', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }, 30);
    }
    var mo = new MutationObserver(blattAn); mo.observe(fb, { childList: true, attributes: true, attributeFilter: ['hidden'] }); if (nx) mo.observe(nx, { attributes: true, attributeFilter: ['hidden'] }); blattAn();
  }
  window.mfUebHaut = haut;
  // Das Bild fuellt die Buehne. Ein Tipp auf einen Teil ist die Antwort. Auswerten laeuft wie immer ueber die Antwortknoepfe
  function imBild(area, t, u, ka) {
    var z = window.mfZeichnung && window.mfZeichnung(u.f, u.title, u.sb); if (!z) return; var bs = [].slice.call(area.querySelectorAll('button.ans')), aw = ka.querySelector('.awz'), bi = window.mfBuehnenBild(z, { ruhig: 1, tipp: function (i) { var b = bs.filter(function (x) { return x.textContent === z.punkte[i].w; })[0], fb = ka.querySelector('.bubble'); if (!b || b.disabled || fb && !fb.hidden) return; ka.dataset.tipp = z.punkte[i].w; b.click(); var p = aw && aw.querySelector('.btn:not(.mute)'); if (p && !p.disabled) p.click(); bi.setz(i); } }); if (!bi) return;
    ka._z = z; ka.classList.add('uk-bild'); bs.forEach(function (b) { b.classList.add('ukunsicht'); b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }); if (!z.neu && z.v !== 3) ka.classList.add('uk-alt'); z.punkte.forEach(function (_, i) { var b = bi.querySelectorAll('.lzpu')[i]; if (b) b.setAttribute('aria-label', 'Stelle ' + (i + 1) + ' im Bild'); }); area.insertBefore(bi, area.firstChild);
    var fb = ka.querySelector('.bubble'); new MutationObserver(function () { if (fb.hidden) bi.setz(-1); }).observe(fb, { attributes: true, attributeFilter: ['hidden'] });
  }
  // Reihenfolge: Kacheln bleiben stehen und bekommen ihre Nummer
  function kacheln(area, t, u, ka) {
    var z = t.sbp && window.mfSzene ? window.mfSzene(u.f, u.title, null) : null, bi = z && z.re && z.re.b, sl = area.querySelector('.pslots'), bs = [].slice.call(area.querySelectorAll('.pa button.ans')); if (!sl) return; ka.classList.add('uk-kach');
    bs.forEach(function (b) { var tx = b.textContent, x = tx.match(/^(\S+)\s+(.+)$/), v = bi && bi[tx] && window.mfSvg(bi[tx]); b.dataset.w = tx; if (v) { v.setAttribute('aria-hidden', 'true'); v.setAttribute('preserveAspectRatio', 'xMidYMid slice'); b.textContent = ''; b.appendChild(v); b.appendChild(neu('span', tx)); ka.classList.add('uk-kbild'); } else if (x && !/[A-Za-zÄÖÜäöü0-9]/.test(x[1])) { b.textContent = ''; b.appendChild(neu('span', x[1], 'ukemo')); b.appendChild(neu('span', x[2])); } });
    function zahl() { bs.forEach(function (b) { b.classList.remove('ukfalsch'); var n = [].findIndex.call(sl.children, function (l) { return l.classList.contains('fill') && l.textContent.replace(/^\d+\.\s/, '') === b.dataset.w && !bs.some(function (c) { return c !== b && c.dataset.n && c.textContent === b.textContent; }); }); if (b.hidden && n >= 0) { b.dataset.n = n + 1; b.setAttribute('aria-disabled', 'true'); } else { delete b.dataset.n; b.removeAttribute('aria-disabled'); } }); }
    new MutationObserver(zahl).observe(sl, { childList: true, subtree: true, attributes: true }); bs.forEach(function (b) { b.addEventListener('click', function (e) { if (b.hidden) { e.stopImmediatePropagation(); return; } setTimeout(function () { b.classList.toggle('ukfalsch', !b.hidden); }, 0); }, true); }); zahl();
  }

  var ps = window.plShow; if (typeof ps === 'function') window.plShow = function () {
    var L = window.PL; P.classList.remove('uep');
    try { if (bunt() && L && L.mode === 'ueben' && L.i === 0 && !L.sbp && L.tasks.length > 7 && !L.tasks.some(function (x) { return x.sbp; })) { L.sbp = 1; var n = ausBild(L.u); if (n.length) { L.tasks = L.tasks.slice(); n.forEach(function (x, i) { L.tasks.splice(i ? 5 : 1, 0, x); }); } } } catch (e) { console.error(e); }
    var r = ps.apply(this, arguments); var F0 = document.getElementById('fokus'); if (F0) F0.scrollTop = 0; if (!bunt() || !L || L.mode === 'check') return r;
    try {
      var ka = P.querySelector(':scope>.kst'), hd = P.querySelector(':scope>.plh'), pb = P.querySelector(':scope>.pbar'), n2 = L.tasks.length, k0 = neu('div', '', 'lzk'), ba = neu('div', '', 'lzp'), i; if (!ka || !hd) return r; P.classList.add('uep');
      var en = hd.querySelector('.btn'), sp = ka.querySelector('.sp'); k0.appendChild(kn(ic(ZU), function () { if (en) en.click(); }, 'lzr', 'Üben beenden')); if (n2 <= 12) for (i = 0; i < n2; i++) ba.appendChild(neu('i', '', i <= L.i ? 'an' : '')); else { var g = neu('i', '', 'ganz'), f = neu('b'); f.style.width = (L.i + 1) / n2 * 100 + '%'; g.appendChild(f); ba.appendChild(g); } k0.appendChild(ba);
      k0.appendChild(kn(ic(TON), function () { if (window.SPK) { window.stopSpeak(); return; } if (sp) sp.click(); }, 'lzr', 'Vorlesen')); var kopf = neu('div', '', 'ukk'), wo = hd.querySelector('.muted'); kopf.appendChild(k0); kopf.appendChild(neu('div', wo ? wo.textContent : '', 'ukwo'));
      haut(ka, { u: L.u, k: window.KC, t: L.tasks[L.i], kopf: kopf });
    } catch (e) { console.error('ueben', e); P.classList.remove('uep'); }
    return r;
  };
  var pf = window.plFinish; if (typeof pf === 'function') window.plFinish = function () { P.classList.remove('uep'); var r = pf.apply(this, arguments); if (bunt()) P.classList.toggle('uef', !P.classList.contains('kaan')); return r; };
  ['startPlay', 'closePlay'].forEach(function (n) { var o = window[n]; if (typeof o === 'function') window[n] = function () { P.classList.remove('uef'); return o.apply(this, arguments); }; });

  // ---------- Abschlusstest: ein ruhiges Blatt, Seite fuer Seite ----------
  function test() {
    var s = P.querySelector(':scope>article.ka'), o = P.querySelector(':scope>.ka-o'), me = P.querySelector(':scope>.ka-me'), b = P.querySelector(':scope>.ka-b'); P.classList.toggle('tst', bunt() && P.classList.contains('kaan')); if (s && bunt() && P.classList.contains('kaan') && !s.dataset.u) { s.classList.add('kn', 'kn1'); var u0 = s.querySelector('.ka-t b'), t0 = s.querySelector('.ka-t span'); if (u0) u0.textContent = u0.textContent.replace(/^(Klassenarbeit|Lernkontrolle)/, 'Abschlusstest'); if (t0) t0.textContent = t0.textContent.replace(/^Thema: /, ''); if (!o) { s.classList.add('fertig'); s.dataset.u = '1'; } } if (!bunt() || !P.classList.contains('kaan') || !s || !o || !me || !b || s.dataset.u) return; s.dataset.u = '1';
    var l = o.querySelector('.btn');
    var S = [], A = [].slice.call(s.querySelectorAll(':scope>.ka-a')), nr = 0; A.forEach(function (a) { var g = a.querySelector('.ka-sk') || a.querySelectorAll('textarea').length && parseInt((a.querySelector('textarea') || {}).rows, 10) > 4 ? 2 : 1, x = S[S.length - 1]; if (x && x.g + g <= 2) { x.l.push(a); x.g += g; } else S.push({ l: [a], g: g }); });
    var kopf = neu('div', '', 'kno'), pa = kn('Pause', function () { l.click(); }, 'knp', 'Pause, später weiterschreiben'), an = neu('span', '', 'kns'), nav = neu('div', '', 'knn'), z = kn(ic(ZUR), function () { geh(nr - 1); }, 'knz', 'Seite zurück'), tx = neu('span', 'Schreib in Ruhe. Es läuft keine Zeit.'), v = kn('', function () { geh(nr + 1); }, 'knv'), pu = neu('div', '', 'knpu'); an.setAttribute('aria-live', 'polite'); kopf.appendChild(pa); kopf.appendChild(pu); kopf.appendChild(an); o.replaceWith(kopf); s.after(nav); nav.appendChild(z); nav.appendChild(tx); nav.appendChild(v);
    S.forEach(function (_, i) { pu.appendChild(kn('', function () { geh(i); }, '', 'Zu Seite ' + (i + 1))); });
    function geh(i, still) { nr = Math.max(0, Math.min(S.length - 1, i)); S.forEach(function (x, j) { x.l.forEach(function (a) { a.hidden = j !== nr; }); pu.children[j].classList.toggle('an', j <= nr); }); s.classList.toggle('kn1', nr === 0); var e = nr === S.length - 1; an.textContent = 'Seite ' + (nr + 1) + ' von ' + S.length; z.style.visibility = nr ? '' : 'hidden'; v.hidden = e; v.innerHTML = 'Seite ' + (nr + 2) + ic(VOR, 22); tx.textContent = e ? 'Letzte Seite. Lies alles noch einmal durch.' : 'Schreib in Ruhe. Es läuft keine Zeit.'; me.hidden = b.hidden = !e; if (!still) { var F1 = document.getElementById('fokus'); F1.scrollTop = 0; F1.scrollIntoView(); } s.querySelectorAll('textarea').forEach(function (q) { if (q.offsetParent && q.value) { q.style.height = 'auto'; q.style.height = Math.max(q.scrollHeight, q.rows * 34) + 'px'; } }); }
    // Beim Abgeben nennt Malefin offene Aufgaben: direkt dorthin springen
    new MutationObserver(function () { var m = /^(?:Aufgabe|Die Aufgaben) (\d+)/.exec(me.textContent); if (!m || me.querySelector('button')) return; var i = S.findIndex(function (x) { return x.l.indexOf(A[m[1] - 1]) >= 0; }); if (i < 0) return; me.appendChild(document.createTextNode(' ')); me.appendChild(kn('Zu Aufgabe ' + m[1], function () { geh(i); }, 'lk')); }).observe(me, { childList: true });
    geh(0, 1);
  }
  new MutationObserver(test).observe(P, { childList: true, attributes: true, attributeFilter: ['class'] });
})();

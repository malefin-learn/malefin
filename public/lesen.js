// Lesen in Klasse 1 bis 5: Das Schaubild ist die Buehne und bleibt auf jeder Seite, darunter steht der kurze Text.
// Nur Aussehen: Die Seiten, Knoepfe und gespeicherten Angaben der Lernkarte kommen unveraendert aus openLearn und der Eltern-Vorschau.
// Ab Klasse 6 bleibt alles aus.
(function () {
  'use strict';
  var H = document.documentElement;
  function neu(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }
  function kn(x, fn, c, l) { var b = neu('button', '', c); b.type = 'button'; b.innerHTML = x; b.onclick = fn; if (l) b.setAttribute('aria-label', l); return b; }
  function ic(d, z) { return '<svg width="' + (z || 24) + '" height="' + (z || 24) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  var ZU = 'M6 6l12 12M18 6L6 18', TON = 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11', VOR = 'M5 12h14M13 6l6 6-6 6', ZUR = 'M19 12H5M11 6l-6 6 6 6', HAND = 'M9 11V5.500a1.500 1.500 0 0 1 3 0V11M12 10.500a1.500 1.500 0 0 1 3 0V12M15 11.500a1.500 1.500 0 0 1 3 0V15a6 6 0 0 1-6 6c-2.500 0-4-1-5.200-3L4.500 14.500a1.500 1.500 0 0 1 2.500-1.600L9 15';
  // Dunkler Ton zur Fachfarbe, damit weisse Schrift gut lesbar ist
  var DK = { rot: '#74202c', orange: '#73380f', gelb: '#574508', hellgruen: '#2f4d13', gruen: '#0f4a38', tuerkis: '#0b494d', hellblau: '#133f66', blau: '#1f3a8a', lila: '#3d2674', rosa: '#691d47', braun: '#4e311a', grau: '#2c364a', weiss: '#2c364a', schwarz: '#161c2c' };
  var HUEGEL = '<svg viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 46Q90 0 200 34T400 26V120H0Z" fill="#fff" fill-opacity=".07"/><path d="M0 84Q110 46 220 78T400 66V120H0Z" fill="#fff" fill-opacity=".08"/></svg>';
  var WELLEN = '<svg viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50Q25 36 50 50T100 50T150 50T200 50T250 50T300 50T350 50T400 50V120H0Z" fill="#fff" fill-opacity=".07"/><path d="M-25 82Q0 68 25 82T75 82T125 82T175 82T225 82T275 82T325 82T375 82T425 82V120H-25Z" fill="#fff" fill-opacity=".08"/></svg>';
  function sterne() { var s = '', i; for (i = 0; i < 46; i++) s += '<circle cx="' + (i * 97 + 23) % 400 + '" cy="' + (i * 61 + 17) % 420 + '" r="' + (i % 5 ? 1.1 : 2) + '" fill="#fff" fill-opacity="' + (i % 3 ? 0.55 : 0.95) + '"/>'; return '<svg viewBox="0 0 400 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + s + '</svg>'; }
  // Welt zum Thema: Weltall, Wasser, Rechenheft, Schreibheft oder Landschaft
  function welt(f, t) {
    if (/weltall|planet|sonnensystem|mond|sterne|astronaut|tag und nacht/i.test(t)) return ['all', sterne()];
    if (/wasser|meer|fluss|flüsse|ozean|fische|schwimm/i.test(t + f)) return ['nass', WELLEN];
    if (f === 'Mathe') return ['karo', '']; if (/Deutsch|Englisch|Franz/.test(f)) return ['zeilen', '']; return ['land', HUEGEL];
  }
  function stamm(w) { return w.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss').replace(/(ern|en|er|es|e|n|s)$/, ''); }

  // root: bekommt die neue Ansicht, box: darin zeichnet die App jede Seite neu
  function buehne(root, box, o) {
    var u = o.u, f = o.f, t = o.t || '', k = o.k || {}, kl = parseInt(k.klasse, 10) || 4, n = window.mfFarbName ? window.mfFarbName(k, f) : 'gruen', w = welt(f, t), all = w[0] === 'all';
    root.className = 'lz lz-' + w[0] + (kl <= 3 ? ' lz-k' : ''); root.style.setProperty('--lf', window.mfFarbe ? window.mfFarbe(k, f) : '#6fd69a'); root.style.setProperty('--ld', all ? '#160f3a' : DK[n] || DK.gruen);
    var b = neu('div', '', 'lzb'), de = neu('div', '', 'lzd'), ko = neu('div', '', 'lzk'), ba = neu('div', '', 'lzp'), s = neu('div', '', 'lzs'), s2 = neu('div', '', 'lzs lzx'), vi = neu('div', '', 'lzv'), d = neu('div');
    de.innerHTML = w[1]; de.setAttribute('aria-hidden', 'true'); b.appendChild(de);
    if (o.zu) ko.appendChild(kn(ic(ZU), o.zu, 'lzr', 'Lernkarte schließen')); ko.appendChild(ba);
    var ton = kn(ic(TON), function () { if (window.SPK) { window.stopSpeak(); return; } var x = box.querySelector('.kst .sp'); if (x) x.click(); }, 'lzr', 'Vorlesen'); ko.appendChild(ton); b.appendChild(ko);
    b.appendChild(o.titel || neu('h2', t)); b.appendChild(s); b.appendChild(s2); b.appendChild(vi); vi.setAttribute('aria-hidden', 'true');
    var pr = kn(ic(HAND, 20) + '<span>Bild ausprobieren</span>', function () { root.classList.add('auf'); zeig(s); }, 'lzq'); b.appendChild(pr); root.insertBefore(b, box);
    s.appendChild(d); if (u && u.id && !o.nurBild) d.setAttribute('data-sbu', u.id);
    function zeig(e) { var r = b.getBoundingClientRect(); if (r.top < 0) b.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }
    function ersatz() { var x = window.mfBild && window.mfBild(f, t, ''), e = neu('div', '', 'lzf'); if (x) e.innerHTML = x; else { e.className = 'lzm'; e.textContent = (u && u.bild) || o.bild || window.FI[f] || '📘'; } e.setAttribute('aria-hidden', 'true'); d.textContent = ''; d.appendChild(e); }
    function male() { var x = null; if (!(u && u.sbX && !u.sb)) { if (!(u && !u.sb && window.mfSbWarte && window.mfSbWarte(u, d))) { x = window.k6Bild && window.k6Bild(f, t, { sb: u && u.sb }); if (x) { d.className = 'sbrahmen'; d.appendChild(x); } else ersatz(); } } else ersatz(); }
    male();
    // Wird das Schaubild gerade erst gezeichnet, kommt es hier von selbst an. Klappt es nicht, steht dort das Themenbild.
    new MutationObserver(function () { if (!d.firstChild) ersatz(); if (d.querySelector('.k6bi')) seite(); }).observe(d, { childList: true });
    function beweglich() { return !!d.querySelector('.k6bi button,.k6bi input,.k6bi [role=slider],.k6bi .k6un>*'); }
    function knoepfe() { return [].map.call(d.querySelectorAll('.k6bi .pu,.k6bi button.st,.k6bi .k6kn button[aria-pressed]'), function (x) { return [x, (x.getAttribute('aria-label') || x.textContent).replace(/^\d+\.\s*/, '')]; }).filter(function (q) { return !/\d/.test(q[1]); }); }
    // Woerter im Text, die auch im Bild vorkommen, sind gelb und zeigen die Stelle im Bild
    function woerter(ka) {
      var l = {}, m = 0; knoepfe().forEach(function (q) { var g = (q[1].match(/[A-ZÄÖÜ][A-Za-zäöüßÄÖÜ]{3,}/g) || []).filter(function (x) { return !/^(Hier|Diese|Dieser|Dann|Zuerst|Schalter)$/.test(x); }); if (g.length === 1 && stamm(g[0]).length > 3 && !l[stamm(g[0])]) l[stamm(g[0])] = q[0]; });
      if (!Object.keys(l).length) return; var tw = document.createTreeWalker(ka, NodeFilter.SHOW_TEXT), ns = [], x; while ((x = tw.nextNode())) if (x.parentNode.closest('p,li') && !x.parentNode.closest('button,.muted')) ns.push(x);
      ns.forEach(function (tn) {
        var v = tn.nodeValue, re = /[A-ZÄÖÜ][A-Za-zäöüßÄÖÜ]{3,}/g, q, last = 0, fr = document.createDocumentFragment();
        while ((q = re.exec(v)) && m < 5) { var z = l[stamm(q[0])]; if (!z) continue; delete l[stamm(q[0])]; m++; fr.appendChild(document.createTextNode(v.slice(last, q.index))); (function (ziel, wort) { var bt = kn('', function () { ziel.click(); root.classList.add('sagt'); zeig(); }, 'lzw', wort + ', im Bild zeigen'); bt.textContent = wort; fr.appendChild(bt); })(z, q[0]); last = q.index + q[0].length; }
        if (!last) return; fr.appendChild(document.createTextNode(v.slice(last))); tn.parentNode.replaceChild(fr, tn);
      });
    }
    var ALT = null;
    function seite() {
      var ka = box.querySelector('.kst'), nv = box.querySelector('.knav'); if (!ka) return; var ue = !!ka.querySelector('.plq'); root.classList.toggle('ub', ue); if (ue) return;
      var h = ka.querySelector('h3'), ti = h ? h.textContent.trim() : '', dt = nv ? [].slice.call(nv.querySelectorAll('.dots i')) : [], i = dt.findIndex(function (x) { return x.classList.contains('on'); }), fin = !!ka.querySelector('.kbtns'), art = fin ? 'fin' : i <= 0 ? 'start' : /^Beispiel/.test(ti) ? 'bsp' : /^Merksatz/.test(ti) ? 'merk' : /^Pass auf/.test(ti) ? 'acht' : 'trick', frisch = ka !== ALT;
      if (frisch) { ALT = ka; root.classList.remove('auf', 'sagt'); root.dataset.s = art;
        ka.querySelectorAll('details').forEach(function (e) { e.open = true; }); ka.querySelectorAll('.sbrahmen,.scene').forEach(function (e) { e.setAttribute('aria-hidden', 'true'); });
        ba.textContent = ''; dt.forEach(function (e, j) { ba.appendChild(neu('i', '', j <= i ? 'an' : '')); }); ton.style.visibility = fin ? 'hidden' : '';
        vi.textContent = ''; vi.appendChild(window.viviFace(fin ? 176 : 84, fin ? 'cheer' : art === 'acht' ? 'think' : art === 'trick' ? 'happy' : null, window.viviCos(u || { f: f, title: t })));
        if (nv) { var bs = nv.querySelectorAll('.btn'), z = bs[0], v = bs[1]; if (z) { z.innerHTML = ic(ZUR); z.setAttribute('aria-label', 'Zurück'); z.classList.add('lzz'); } if (v) { v.insertAdjacentHTML('beforeend', ic(VOR, 22)); v.classList.add('lzg'); } }
        var sk = ka.querySelector('.tskip'); if (sk) { sk.textContent = 'Text überspringen'; sk.classList.add('lzt'); box.appendChild(sk); }
        s2.textContent = ''; var eig = art === 'bsp' && f === 'Mathe' && window.mfBild ? window.mfBild(f, t, ka.textContent) : null; if (eig && eig !== window.mfBild(f, t, '')) { var e = neu('div', '', 'lzf'); e.innerHTML = eig; e.setAttribute('aria-hidden', 'true'); s2.appendChild(e); } root.classList.toggle('eig', !!s2.firstChild);
      }
      pr.hidden = !beweglich(); if (!fin && !ka.querySelector('.lzw')) woerter(ka);
    }
    new MutationObserver(seite).observe(box, { childList: true }); seite();
  }

  // ---------- Beim Kind ----------
  var L = document.getElementById('lern');
  function weg() { if (!L) return; L.classList.remove.apply(L.classList, [].slice.call(L.classList).filter(function (c) { return /^lz|^(eig|auf|sagt|ub)$/.test(c); })); L.removeAttribute('data-s'); }
  ['openLearn', 'openSum', 'openText'].forEach(function (n) { var alt = window[n]; if (typeof alt !== 'function') return; window[n] = function (f, t) {
    weg(); var r = alt.apply(this, arguments); if (n !== 'openLearn' || !L || L.hidden || !H.classList.contains('bunt')) return r;
    try {
      var c = window.findCard(f, t), hd = L.querySelector('.lh'), rw = L.querySelector(':scope>.rwrap'), box = [].filter.call(L.children, function (e) { return e.querySelector(':scope>.kst'); })[0]; if (!c || !hd || !box) return r;
      buehne(L, box, { u: c.uid ? window.upById(c.uid) : null, f: f, t: c.k, bild: c.bild, k: window.KC, titel: hd.querySelector('h2'), zu: window.closeLearn });
      var un = neu('div', '', 'lzu'), l = [].filter.call(hd.querySelectorAll('.btn'), function (b) { return !/Schließen/.test(b.textContent); }); if (rw) un.appendChild(rw); if (l.length) { var lz = neu('div', '', 'lzl'); l.forEach(function (b) { lz.appendChild(b); }); un.appendChild(lz); } hd.remove(); if (un.firstChild) L.appendChild(un);
      document.getElementById('fokus').scrollIntoView();
    } catch (e) { console.error('lesen', e); weg(); }
    return r;
  }; });

  // ---------- Eltern: Vorschau und Entwurf zeigen dieselbe Ansicht ----------
  var vo = window.mfKartenVorschau; if (typeof vo === 'function') window.mfKartenVorschau = function (k, u) {
    var r = vo.apply(this, arguments); try {
      if (parseInt(k.klasse, 10) >= 6) return r; var ov = [].slice.call(document.querySelectorAll('.demov.mfv')).pop(), h = ov && ov.querySelector('.mfvt'), box = h && h.nextElementSibling; if (!box) return r;
      var root = neu('div'); box.parentNode.insertBefore(root, box); root.appendChild(box); ov.classList.add('lzvor'); buehne(root, box, { u: u, f: u.f, t: u.title, k: k, titel: h, nurBild: true });
    } catch (e) { console.error('lesen', e); } return r;
  };
})();

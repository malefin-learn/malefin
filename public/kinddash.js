// Startseite des Kindes neu geordnet: Faecher zuerst, ruhige Terminzeile, kurze Termine und Hausaufgaben, Ferien-Hinweis.
// Es werden nur vorhandene Bereiche verschoben und auf- oder zugeklappt. Lernkarten, Aufgaben und Lernstaende bleiben unberuehrt.
(function () {
  function $(i) { return document.getElementById(i); }
  function neu(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }
  function nach(n, fn) { var o = window[n]; if (typeof o !== 'function') return; window[n] = function () { var r = o.apply(this, arguments); try { fn.apply(this, arguments); } catch (e) {} return r; }; }
  var K = $('kind'), plan = $('plan'), fb = $('fbadges'), slot = $('vslot-k'); if (!K || !plan || !fb || !slot) return;

  // 1. Meine Faecher nach oben, noch vor Vivi
  var fk = neu('div', '', 'card'); fk.id = 'kfach'; fk.appendChild(plan.querySelector('h2')); if ($('dnew')) fk.appendChild($('dnew')); fk.appendChild(fb); K.insertBefore(fk, slot);

  // 2. KI-Hinweis zu Vivi
  var ki = [].filter.call(K.children, function (e) { return e.tagName === 'P' && /mit KI/.test(e.textContent); })[0]; if (ki && $('vivi')) { ki.style.margin = ''; ki.classList.add('kihin'); $('vivi').appendChild(ki); }

  // 3. Stundenplan: in den Ferien eingeklappt
  var kopf = plan.querySelector('.calhead'), nav = kopf.querySelector('.wknav'), alles = [nav].concat(['wksub', 'ttv', 'ttnote', 'ttleg', 'ttmsg'].map($)).filter(Boolean), PLAN = false;
  var fer = neu('div', '', 'kfer'), fi = neu('span', '', 'fviv'), ft = neu('div'), pb = neu('button', '', 'btn mute kzu'); fi.setAttribute('aria-hidden', 'true'); fer.appendChild(fi); fer.appendChild(ft); pb.type = 'button'; kopf.appendChild(pb); kopf.parentNode.insertBefore(fer, kopf.nextSibling);
  pb.onclick = function () { PLAN = !PLAN; ferien(); };
  function we(i) { var d = window.dOf(i).getDay(); return d === 0 || d === 6; }
  function inFerien() {
    // Die hinterlegten Ferien gelten fuer Berlin und Brandenburg
    var l = window.KC && window.KC.land; if (l && l !== 'Berlin' && l !== 'Brandenburg') return null;
    var i = window.TODAY, n = 0, name = '';
    while (n < 60 && (we(i) || window.freeDay(i))) { var f = window.freeDay(i); if (f && f.k === 'Ferien') name = name || f.n; i = window.addD(i, 1); n++; }
    if (we(window.TODAY) && !name) [-1, -2].forEach(function (d) { var v = window.freeDay(window.addD(window.TODAY, d)); if (v && v.k === 'Ferien') name = v.n; });
    return name && n ? { bis: i, n: name } : null;
  }
  // Ferien-Vivi: das echte Gesicht mit Kopfschmuck passend zur Jahreszeit, bewegt nur per CSS
  var ZEIT = {
    winter: { f: ['❄', '❅', '❆'], z: '<path d="M4 14Q5 -5 22 -5Q39 -5 40 14Z" fill="#5b8def" stroke="#0b1730" stroke-width="1.6"/><path d="M12 -2V9M22 -5V9M32 -2V9" stroke="#bcd4f7" stroke-width="1.6" stroke-linecap="round"/><rect x="1.5" y="9" width="41" height="7.5" rx="3.75" fill="#fff" stroke="#0b1730" stroke-width="1.6"/><circle class="fbom" cx="22" cy="-8" r="4.6" fill="#fff" stroke="#0b1730" stroke-width="1.6"/>' },
    sommer: { f: ['☀️', '🌊', '🍦'], z: '<path d="M7 17.5H37" stroke="#0b1730" stroke-width="2.2"/><rect x="7.5" y="16" width="13" height="9.5" rx="4" fill="#0b1730"/><rect x="23.5" y="16" width="13" height="9.5" rx="4" fill="#0b1730"/><path d="M10.5 19L14 18M26.5 19L30 18" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>' },
    herbst: { f: ['🍂', '🍁', '🍂'], z: '<path d="M5 13Q8 -3 22 -3Q36 -3 39 13Q22 8 5 13Z" fill="#c9732b" stroke="#0b1730" stroke-width="1.6"/><path d="M22 -3Q22 -8 27 -9" fill="none" stroke="#6b3d17" stroke-width="2.4" stroke-linecap="round"/>' },
    oster: { f: ['🌷', '🥚', '🌼'], z: '<g class="fohr"><path d="M14 6Q6 -16 13 -18Q20 -16 19 5Z" fill="#fff" stroke="#0b1730" stroke-width="1.6"/><path d="M15 2Q11 -12 13.5 -13Q17 -11 17 2Z" fill="#f7b8cf"/><path d="M30 6Q38 -16 31 -18Q24 -16 25 5Z" fill="#fff" stroke="#0b1730" stroke-width="1.6"/><path d="M29 2Q33 -12 30.5 -13Q27 -11 27 2Z" fill="#f7b8cf"/></g>' }
  }, WAR = '';
  function ferVivi(name) {
    var a = /Sommer/.test(name) ? 'sommer' : /Herbst/.test(name) ? 'herbst' : /Oster/.test(name) ? 'oster' : 'winter'; if (WAR === a) return; WAR = a; fer.className = 'kfer f-' + a; fi.innerHTML = ''; fer.querySelectorAll('i').forEach(function (e) { e.remove(); });
    var v = window.viviFace(66, 'happy'), sv = v.querySelector('svg'), g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = ZEIT[a].z; sv.appendChild(g); fi.appendChild(v);
    for (var i = 0; i < 9; i++) { var e = neu('i', ZEIT[a].f[i % 3]); e.setAttribute('aria-hidden', 'true'); e.style.cssText = 'left:' + (4 + i * 11) + '%;animation-delay:-' + (i * 1.7 % 7).toFixed(1) + 's;animation-duration:' + (6 + i % 4) + 's;font-size:' + (11 + i % 3 * 3) + 'px'; fer.appendChild(e); }
  }
  function ferien() {
    var f = inFerien(), zu = !!f && !PLAN; fer.hidden = !f; pb.hidden = !f; pb.textContent = PLAN ? 'Zuklappen' : 'Stundenplan zeigen'; pb.setAttribute('aria-expanded', PLAN ? 'true' : 'false');
    if (f) { ferVivi(f.n); ft.textContent = 'Ferien! Weiter geht es am ' + window.dOf(f.bis).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }) + '.'; }
    alles.forEach(function (e) { e.hidden = zu; });
  }

  // 4. Termine und Hausaufgaben: Formular erst beim Tippen
  function klapp(form, h2, id) {
    var z = neu('div', '', 'kkopf'), b = neu('button', '+ Eintragen', 'btn mute kzu'), o = { auf: false }; b.type = 'button'; form.id = form.id || id; b.setAttribute('aria-controls', form.id);
    h2.parentNode.insertBefore(z, h2); z.appendChild(h2); z.appendChild(b);
    o.zeig = function (a) { o.auf = a; form.hidden = !a; b.textContent = a ? 'Schließen' : '+ Eintragen'; b.setAttribute('aria-expanded', a ? 'true' : 'false'); };
    b.onclick = function () { o.zeig(!o.auf); }; o.zeig(false); return o;
  }
  var nf = $('nform'), T = klapp(nf, nf.parentNode.querySelector('h2'), 'nform'), hl = $('hwl'), hf = $('hx').parentNode, H = klapp(hf, hl.parentNode.querySelector('h2'), 'hwform'), leer = neu('p', 'Gerade ist nichts offen.', 'muted'); hl.parentNode.insertBefore(leer, hl.nextSibling);
  hf.parentNode.querySelector('h2').textContent = '📒 Hausaufgaben';
  function eigene() { return (window.KC && window.KC.evs || []).filter(function (e) { return e.by === 'kind'; }).length; }
  var tz = [window.KC ? window.KC.id : null, eigene()];
  nach('kidTermForm', function () { var id = window.KC && window.KC.id, n = eigene(); if (tz[0] === id && n > tz[1]) T.zeig(false); if (tz[0] !== id) { T.zeig(false); H.zeig(false); PLAN = false; } tz = [id, n]; });
  function hwLeer() { leer.hidden = !!hl.children.length; }
  nach('hwRender', hwLeer);
  nach('hwAdd', function () { if (!$('hx').value) H.zeig(false); });

  // 5. Ruhige Terminzeile statt Alarm, mit direktem Weg zur passenden Lernkarte
  function karte(e, f) {
    var l = (window.LERN[f] || []).filter(function (c) { return c.uid && window.upById(c.uid) && !window.upById(c.uid).arch; }), ids = e.c || [], z = l.filter(function (c) { return ids.indexOf(c.uid) >= 0; });
    if (!z.length) { var w = String(e.x).replace(f, '').toLowerCase().match(/[a-zäöüß]{5,}/g) || []; z = l.filter(function (c) { var k = c.k.toLowerCase(); return w.some(function (x) { return k.indexOf(x.slice(0, 7)) >= 0; }); }); }
    return z.filter(function (c) { return !window.chkDone(window.upById(c.uid)); })[0] || z[0] || null;
  }
  window.dTerm = function () {
    var d = $('dterm'), k = window.KC; if (!d) return; d.innerHTML = ''; if (window.TTIMER) { clearInterval(window.TTIMER); window.TTIMER = null; } if (!k) return;
    var up = (k.evs || []).filter(function (e) { var n = window.dayDiff(e.d); return n >= 0 && n <= (e.t === 'arbeit' ? 30 : 14); }).sort(function (a, b) { return a.d < b.d ? -1 : 1; }).slice(0, 3); if (!up.length) return;
    var bx = neu('div', '', 'kterm'); bx.setAttribute('role', 'status');
    up.forEach(function (e) {
      var n = window.dayDiff(e.d), f = window.evFach(e), a = e.t === 'arbeit', was = { Mathe: 1, Deutsch: 1, Englisch: 1 }[f] ? f + (a ? 'arbeit' : 'test') : (a ? 'Klassenarbeit' : 'Test') + (f ? ' in ' + f : ''), th = String(e.x).replace(f, '').replace(/^[\s:,-]+/, '').trim();
      var r = neu('div', '', 'kt-r'), s = neu('span', '📅', 'kt-i'), i = neu('div', '', 'kt-t'); s.setAttribute('aria-hidden', 'true');
      i.appendChild(neu('b', n === 0 ? was + ' ist heute. Du schaffst das!' : n === 1 ? was + ' ist morgen' : was + ' in ' + n + ' Tagen'));
      i.appendChild(neu('small', (th ? th + ' · ' : '') + window.dOf(e.d).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' }))); r.appendChild(s); r.appendChild(i);
      var c = f && karte(e, f); if (f) { var b = neu('button', c ? 'Dafür üben' : 'Zum Fach', 'btn mute'); b.type = 'button'; b.setAttribute('aria-label', (c ? 'Üben für ' : 'Zum Fach: ') + was); b.onclick = function () { window.goFach(f); if (c) window.openLearn(f, c.k); }; r.appendChild(b); }
      bx.appendChild(r);
    });
    d.appendChild(bx);
  };
  nach('ttView', ferien);
  hwLeer(); ferien(); try { if (window.KC) { window.dTerm(); } } catch (e) {}
})();

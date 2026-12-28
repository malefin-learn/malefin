// Eroeffnungsaktion: 10 statt 5 Tage kostenlos mit START2027, bis einschliesslich 31.01.2027 (Berlin). Danach zeigt diese Datei nichts mehr.
// Nur Ergaenzung: Die Startseite bleibt, wie sie ist. Vorschau auf bekannten Geraeten: /?aktion=zeigen
(function () {
  var CODE = 'START2027', ENDE = '2027-01-31', TAGE = 10;
  function heute() { try { return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' }); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  window.mfAktionCode = function () { return heute() <= ENDE ? CODE : ''; };
  if (!window.mfAktionCode()) return;
  function neu(t, x, c) { var e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; }
  var W = document.getElementById('login-wrap'), start = !!W, Q = new URLSearchParams(location.search);
  if (start && (W.hidden || sessionStorage.getItem('mf-code'))) return;
  var rest = Math.round((Date.parse(ENDE) - Date.parse(heute())) / 864e5), noch = rest < 1 ? 'Nur noch heute' : rest === 1 ? 'Nur noch bis morgen' : 'Nur bis 31.01.2027';

  // Laufband ganz oben
  var kopf = document.querySelector('.sp-top') || document.querySelector('header') || document.body, band = neu(start ? 'button' : 'a', '', 'ak-band');
  if (start) { band.type = 'button'; band.onclick = function () { zeig(); }; } else band.href = '/?gutschein=' + CODE;
  band.setAttribute('aria-label', 'Zur Eröffnung ' + TAGE + ' Tage kostenlos mit dem Code ' + CODE + ', ' + noch + '. Mehr erfahren.');
  var lauf = neu('span', '', 'ak-lauf'); lauf.setAttribute('aria-hidden', 'true');
  for (var i = 0; i < 4; i++) { var s = neu('span'); s.innerHTML = '🎉 Zur Eröffnung: <s>5 Tage</s> <em>' + TAGE + ' Tage kostenlos</em> mit dem Code <mark>' + CODE + '</mark> ⏰ ' + noch; lauf.appendChild(s); }
  band.appendChild(lauf); kopf.insertBefore(band, kopf.firstChild);
  if (!start) return;

  function los() {
    if (window.mfGutscheinSetzen) window.mfGutscheinSetzen(CODE);
    var L = document.getElementById('sp-login'), f = document.getElementById('qreg'), n = document.getElementById('qname');
    if (!L || !f || !n) { location.href = '/?gutschein=' + CODE; return; }
    var reg = document.getElementById('reg'); if (!reg || reg.hidden) L.classList.add('neu');
    if (!f.querySelector('.qgs')) f.insertBefore(neu('p', '🎁 Ihren Code ' + CODE + ' lösen Sie ein, wenn Sie Ihr Kind anlegen. Er steht dort schon bereit.', 'qgs'), f.querySelector('label'));
    L.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); n.focus({ preventScroll: true });
  }

  // Grosse Karte im Kopf der Startseite
  var tx = W.querySelector('.sp-text'), hv = W.querySelector('.hv');
  if (tx && hv) {
    var k = neu('div', '', 'ak-karte'), t = neu('div', '', 't'), b = neu('button', 'Jetzt sichern'); b.type = 'button'; b.onclick = los;
    k.appendChild(neu('span', String(TAGE), 'z')); t.innerHTML = '<b>Tage kostenlos <s>statt 5</s></b>mit dem Code <strong>' + CODE + '</strong><small>' + noch + '. Ab Tag ' + (TAGE + 1) + ': 11,90\u00a0€ pro Kind und Monat, jederzeit kündbar.</small>';
    k.appendChild(t); k.appendChild(b); tx.insertBefore(k, hv);
  }

  // Aus 5 Tagen werden 10: die 5 bleibt durchgestrichen sichtbar
  [W.querySelector('.qp'), document.getElementById('sp-preise')].forEach(function (a) {
    if (!a) return; var w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT), l = [], n; while ((n = w.nextNode())) if (/(^|\s)5 (Tage|kostenlosen)/.test(n.nodeValue)) l.push(n);
    l.forEach(function (n) {
      var f = document.createDocumentFragment(); n.nodeValue.split(/(^|\s)5(?= (?:Tage|kostenlosen))/).forEach(function (x, i) { if (i % 2) { f.appendChild(document.createTextNode(x)); var o = neu('s', '5', 'ak-alt'); o.setAttribute('aria-hidden', 'true'); f.appendChild(o); f.appendChild(document.createTextNode(' ')); f.appendChild(neu('b', String(TAGE), 'ak-neu')); } else if (x) f.appendChild(document.createTextNode(x)); }); n.replaceWith(f);
    });
  });
  var qp = W.querySelector('.qp'); if (qp) qp.appendChild(document.createTextNode(' Die ' + TAGE + ' Tage gelten mit dem Code ' + CODE + ' bis 31.01.2027.'));
  [].forEach.call(document.querySelectorAll('#sp-preise h3'), function (h) { if (h.querySelector('.ak-neu')) h.after(neu('p', 'Mit Code ' + CODE + ' bis 31.01.2027', 'ak-code')); });

  // Pop-up
  var WIMPEL = '<svg class="ak-wim" viewBox="0 0 400 60" aria-hidden="true"><path d="M3.4 7.1L37.5 13.1L15.2 39.6Z" fill="#0b1730" stroke="#0b1730" stroke-width="2" stroke-linejoin="round"/><path d="M48.3 14.7L82.4 19.2L61.4 46.7Z" fill="#ffffff" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/><path d="M93.2 20.4L127.3 23.4L107.6 51.8Z" fill="#d99a26" stroke="#d99a26" stroke-width="2" stroke-linejoin="round"/><path d="M138.1 24.1L172.2 25.6L153.8 54.8Z" fill="#0b1730" stroke="#0b1730" stroke-width="2" stroke-linejoin="round"/><path d="M182.9 25.9L217.1 25.9L200.0 55.9Z" fill="#ffffff" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/><path d="M227.8 25.6L261.9 24.1L246.2 54.8Z" fill="#d99a26" stroke="#d99a26" stroke-width="2" stroke-linejoin="round"/><path d="M272.7 23.4L306.8 20.4L292.4 51.8Z" fill="#0b1730" stroke="#0b1730" stroke-width="2" stroke-linejoin="round"/><path d="M317.6 19.2L351.7 14.7L338.6 46.7Z" fill="#ffffff" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/><path d="M362.5 13.1L396.6 7.1L384.8 39.6Z" fill="#d99a26" stroke="#d99a26" stroke-width="2" stroke-linejoin="round"/><path d="M-2.0 6.0L11.5 8.6L24.9 11.0L38.4 13.2L51.9 15.2L65.3 17.1L78.8 18.8L92.3 20.3L105.7 21.6L119.2 22.8L132.7 23.8L146.1 24.6L159.6 25.2L173.1 25.6L186.5 25.9L200.0 26.0L213.5 25.9L226.9 25.6L240.4 25.2L253.9 24.6L267.3 23.8L280.8 22.8L294.3 21.6L307.7 20.3L321.2 18.8L334.7 17.1L348.1 15.2L361.6 13.2L375.1 11.0L388.5 8.6L402.0 6.0" fill="none" stroke="#0b1730" stroke-width="2"/></svg>';
  var D = null;
  function zeig() {
    if (!D) {
      // Aussehen wie die Vorderseite des Flyers: Wimpelkette, Logo, Slogan, dunkler Kreis, Vivi mit Sprechblase
      D = neu('dialog', '', 'ak-pop'); D.setAttribute('aria-labelledby', 'akh'); var c = neu('div', '', 'ak-in'); c.innerHTML = WIMPEL;
      ['#d99a26', '#fff', '#0b1730'].forEach(function (f, i) { for (var j = 0; j < 5; j++) { var q = neu('i', '', 'ak-k'); q.setAttribute('aria-hidden', 'true'); q.style.cssText = 'left:' + ((i * 31 + j * 23 + 4) % 97) + '%;background:' + f + ';animation-delay:-' + ((i * 17 + j * 13) % 70) / 10 + 's'; c.appendChild(q); } });
      var x = neu('button', '✕', 'x'); x.type = 'button'; x.setAttribute('aria-label', 'Schließen'); x.onclick = function () { D.close(); }; c.appendChild(x);
      var o = neu('div', '', 'ak-oben'), li = neu('div', '', 'ak-li'), lg = neu('img'); lg.src = '/logo.svg'; lg.alt = 'Malefin'; li.appendChild(lg);
      var sl = neu('p', '', 'ak-slogan'); sl.innerHTML = 'Lernen,<br>das zu <em>dir<svg viewBox="0 0 120 18" preserveAspectRatio="none" aria-hidden="true"><path d="M4 12 C30 3 70 3 116 9"/></svg></em><br>passt.'; li.appendChild(sl); o.appendChild(li);
      var h = neu('h2', '', 'ak-kreis'); h.id = 'akh'; h.innerHTML = '<small>Zur Eröffnung</small><b>' + TAGE + '</b><span>Tage<br>kostenlos</span>'; o.appendChild(h); c.appendChild(o);
      var vz = neu('div', '', 'ak-vivi'); if (window.viviFace) vz.appendChild(window.viviFace(84, 'grin')); vz.appendChild(neu('p', 'Hallo, ich bin Vivi. Schön, dass du da bist!')); c.appendChild(vz);
      var ti = neu('div', '', 'ak-ticket'); ti.appendChild(neu('span', 'Ihr Code')); ti.appendChild(neu('b', CODE)); var st = neu('span'); st.innerHTML = '<s>5 Tage</s> ' + TAGE + ' Tage, für bis zu 2 Kinder. ' + noch + '.'; ti.appendChild(st); c.appendChild(ti);
      var l = neu('button', 'Jetzt Elternkonto anlegen', 'ak-los'); l.type = 'button'; l.onclick = function () { D.close(); los(); }; c.appendChild(l);
      var sp = neu('button', 'Erst einmal umsehen', 'ak-spaet'); sp.type = 'button'; sp.onclick = function () { D.close(); }; c.appendChild(sp);
      c.appendChild(neu('p', 'Das Elternkonto ist immer kostenlos. Den Code lösen Sie beim Anlegen Ihres Kindes ein, dann beginnen die ' + TAGE + ' Tage. Dabei geben Sie Ihre Zahlungsdaten an. Ab Tag ' + (TAGE + 1) + ' läuft das Abo für 11,90\u00a0€ pro Kind und Monat weiter, jederzeit kündbar. Wer vorher kündigt, zahlt nichts.', 'ak-klein'));
      D.appendChild(c); D.addEventListener('click', function (e) { if (e.target === D) D.close(); }); document.body.appendChild(D);
    }
    if (D.showModal && !D.open) { D.showModal(); D.scrollTop = 0; var b = D.querySelector('.ak-los'); if (b) b.focus({ preventScroll: true }); }
  }
  // Einmal am Tag, nicht bei Links aus E-Mails, Einladungen und auf Geraeten, die Malefin schon nutzen (Kinder sollen kein Angebot sehen)
  var vor = Q.get('aktion') === 'zeigen', da = false, reg = document.getElementById('reg');
  try { da = !!localStorage.getItem('mf-mode') || localStorage.getItem('mf-aktion') === heute(); } catch (e) {}
  if (!vor && (da || Q.get('einladung') || Q.get('bill') || (reg && !reg.hidden) || /access_token|error/.test(location.hash))) return;
  setTimeout(function () { if (sessionStorage.getItem('mf-code') || (reg && !reg.hidden) || (document.activeElement && document.activeElement.tagName === 'INPUT')) return; zeig(); try { localStorage.setItem('mf-aktion', heute()); } catch (e) {} }, 1200);
})();

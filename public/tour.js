// Einfuehrung fuer Eltern: Spotlight von Button zu Button, plus "Wichtigste Fragen"
(function () {
  var KEY = 'mf-tour';
  var $ = function (id) { return document.getElementById(id); };
  var css = document.createElement('style');
  css.textContent = [
    '#tr-hole{position:absolute;z-index:9000;border-radius:30px;box-shadow:0 0 0 9999px rgba(12,18,34,.55),0 0 0 4px #ffc928;pointer-events:none;transition:all .25s ease}',
    '#tr-back{position:fixed;inset:0;z-index:8999;background:rgba(12,18,34,.55)}',
    '#tr-pop,#fq-box{font-family:Geist,system-ui,sans-serif;color:#0c1222}',
    '#tr-pop{position:fixed;z-index:9001;left:50%;transform:translateX(-50%);bottom:16px;box-sizing:border-box;width:min(480px,calc(100% - 24px));max-height:60vh;overflow:auto;background:#fff;border-radius:36px;padding:22px 24px 20px;box-shadow:0 24px 60px -12px rgba(12,18,34,.5);font-size:18px;line-height:1.45}',
    '#tr-pop.mid{bottom:auto;top:50%;transform:translate(-50%,-50%);max-height:86vh}',
    '#tr-pop .kp{display:flex;align-items:center;gap:14px;margin:0 0 10px}#tr-pop .kp .vv{flex:none;margin:2px 10px 0 4px}',
    '#tr-pop h3{margin:0;font:600 26px/1.12 Geist,system-ui,sans-serif;letter-spacing:-.03em}',
    '#tr-pop .tb{display:flex;gap:4px;margin:0 0 16px}#tr-pop .tb i{flex:1;height:6px;border-radius:3px;background:#dfe3ea}#tr-pop .tb i.an{background:#0c1222}',
    '#tr-pop img{display:block;width:100%;max-height:36vh;object-fit:contain;border-radius:24px;margin:16px 0 0}',
    '#tr-pop .rw{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px;align-items:center}',
    '#tr-pop .rw .tsp{flex:1}',
    '#tr-pop button,#fq-box button{font:400 18px/1.2 Geist,system-ui,sans-serif;cursor:pointer;border-radius:28px;min-height:54px;padding:10px 24px;border:0;background:#eef0f5;color:#0c1222}#tr-pop button:hover,#fq-box button:hover{background:#dfe3ec}',
    '#tr-pop button.go,#fq-box button.go{background:#0c1222;color:#fff}#tr-pop button.go:hover,#fq-box button.go:hover{background:#232b45}#tr-pop button:focus-visible,#fq-box :focus-visible{outline:3px solid #3f74e0;outline-offset:2px}',
    '#tr-pop button.lk{background:none;text-decoration:underline;text-underline-offset:3px;padding:10px 4px;color:#4b5568;font-size:17px}',
    '#fq-wrap{position:fixed;inset:0;z-index:9002;background:rgba(12,18,34,.55);display:flex;align-items:center;justify-content:center;padding:12px}',
    '#fq-box{background:#fff;border-radius:36px;width:min(640px,100%);max-height:90vh;overflow:auto;padding:26px 24px;font-size:18px;line-height:1.45;box-sizing:border-box}',
    '#fq-box h2{margin:0 0 4px;font:600 32px/1.1 Geist,system-ui,sans-serif;letter-spacing:-.035em}',
    '#fq-box details{border-top:1px solid #e6e8ee;padding:4px 0}',
    '#fq-box summary{cursor:pointer;font-weight:500;padding:14px 0;list-style:none;display:flex;gap:14px;align-items:center}#fq-box summary::-webkit-details-marker{display:none}#fq-box summary:after{content:"";flex:none;width:10px;height:10px;border:solid #8a93a6;border-width:0 2px 2px 0;transform:rotate(45deg);margin:-5px 4px 0 auto}#fq-box details[open] summary:after{transform:rotate(225deg);margin-top:5px}',
    '#fq-box details p{margin:0 0 14px;color:#4b5568}#fq-box details button{margin-bottom:14px;min-height:46px;font-size:17px}',
    '#fq-box .rw{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0}',
    '#faqbtn{margin-right:8px}'
  ].join('');
  document.head.appendChild(css);

  function kid() { try { return (window.kidById && kidById(EM)) || KIDS[0]; } catch (e) { return null; } }
  var lastKid = null;
  function setState(em, tab, edit) {
    if (EM === em && ETAB === tab && EDIT === edit) return;
    EM = em; ETAB = tab; EDIT = edit; EMSG = ''; UOPEN = null; UEDIT = null; UMIX = null;
    try { upDiscard(); } catch (e) {}
    eRender();
  }
  function btnText(t) {
    return [].slice.call(document.querySelectorAll('#eltern button')).filter(function (b) { return b.offsetParent && b.textContent.indexOf(t) === 0; })[0] || null;
  }
  function cardOf(h) {
    var hs = [].slice.call(document.querySelectorAll('#ebody .card h2'));
    var x = hs.filter(function (e) { return e.textContent.indexOf(h) === 0; })[0];
    return x ? x.parentNode : null;
  }
  function toKid(tab) { var k = kid() || lastKid; if (k) { lastKid = k; setState(k.id, tab, null); } else setState('all', 'ueb', null); }

  var S = [
    { t: 'Willkommen bei Malefin', x: 'In etwa 3 Minuten richten wir gemeinsam alles ein: Kind anlegen, Stundenplan eintragen, Lernkarten erstellen. Sie können die Tour jederzeit überspringen. Später finden Sie sie im Menü unter „Wichtigste Fragen“ wieder.', mid: true, v: ['', 'cheer'] },
    { t: 'Kind anlegen', x: 'Hier legen Sie Ihr Kind an. Tippen Sie auf den Knopf oder auf „Weiter“. Es genügt ein Vorname oder Spitzname.',
      enter: function () { setState('all', 'ueb', null); }, find: function () { return btnText('+ Kind hinzufügen') || btnText('Weiteres Kind'); }, auto: function () { return EDIT === 'new'; } },
    { t: 'Name, Passwort, Fächer und Stundenplan', x: 'Tragen Sie oben Name, Passwort (mindestens 8 Zeichen), Klasse, Bundesland und Fächer ein. Darunter können Sie gleich den Stundenplan ausfüllen. Tippen Sie dann hier auf „Speichern“. Danach geht die Tour von allein weiter.',
      enter: function () { if (!EDIT) setState('all', 'ueb', 'new'); }, find: function () { var b = btnText('Speichern'); return b ? b.parentNode : null; }, auto: function () { return !EDIT; } },
    { t: 'Der Stundenplan', x: 'Der Stundenplan sagt Malefin, welche Fächer wann dran sind. Falls Sie ihn eben noch nicht ausgefüllt haben, geht das jederzeit hier. Tippen Sie auf „Kind und Stundenplan bearbeiten“.',
      enter: function () { toKid('prof'); }, find: function () { return btnText('Kind und Stundenplan bearbeiten'); }, auto: function () { return !!EDIT && EDIT !== 'new'; } },
    { t: 'Stundenplan öffnen', x: 'Tippen Sie jetzt auf „Änderungen am Stundenplan vornehmen“. Der Stundenplan klappt dann auf.',
      enter: function () { var k = kid() || lastKid; if (k) { lastKid = k; setState(k.id, 'prof', k.id); } }, find: function () { return btnText('Änderungen am Stundenplan') || btnText('Stundenplan wieder'); }, auto: function () { return !!btnText('Stundenplan wieder'); } },
    { t: 'Stundenplan ausfüllen', x: 'Wählen Sie für jede Stunde das Fach. Für den Anfang reicht der Vorschlag aus den Fächern. Darunter können Sie jedem Fach die Farbe seines Hefters geben, damit das Kind es gleich wiederfindet. Die Änderungen gelten sofort. Tippen Sie danach auf „Weiter“.',
      enter: function () { var k = kid() || lastKid; if (k) { lastKid = k; setState(k.id, 'prof', k.id); } var b = btnText('Änderungen am Stundenplan'); if (b) b.click(); }, find: function () { return cardOf('Stundenplan') || btnText('Stundenplan wieder'); } },
    { t: 'Passwort ändern', x: 'Das Passwort haben Sie beim Anlegen schon vergeben. Damit meldet sich das Kind selbst an. Hier können Sie später ein neues setzen.',
      enter: function () { toKid('prof'); }, find: function () { return cardOf('Passwort für'); } },
    { t: 'Lernkarte erstellen', v: ['buero'], x: 'Wählen Sie ein Fach und tippen Sie auf ein Thema, oder schreiben Sie selbst eins. Ein Foto vom Heft geht auch. Am besten starten Sie leicht. Höhere Stufen bietet Malefin nach dem geschafften Abschlusstest an.',
      enter: function () { toKid('neu'); }, find: function () { return document.querySelector('#ebody .edf .edch') || document.querySelector('#ebody .nwg') || cardOf('Lernkarte erstellen'); } },
    { t: 'Ansehen und freigeben', x: 'Malefin zeichnet ein Bild zum Antippen, schreibt kurze Texte und baut Übungen. Dazu kommt immer der Text 2 go, ein kleines Magazin zum Thema. Sie sehen alles zuerst und geben die Karte dann mit „Passt so“ frei.', img: '/img/planeten-breit.webp', mid: true, v: ['zwinkert'] },
    { t: 'Ihre Lernkarten', x: 'Jede Karte hat ihr eigenes Bild. Die drei Striche zeigen, ob sie gelesen, geübt und getestet ist. Tippen Sie auf eine Karte, um sie anzusehen, den Text zu ändern, neuen Stoff hinzuzufügen oder die Stufe festzulegen.', v: ['explorer'],
      enter: function () { toKid('mat'); }, find: function () { return document.querySelector('#ebody .engr .enka') || document.querySelector('#ebody .enneu') || cardOf('Lernkarten'); } },
    { t: 'Klassenarbeit eintragen', v: ['buero'], x: 'Tragen Sie hier Fach, Datum und Thema einer Klassenarbeit oder eines Tests ein. Oben zählt Malefin dann die Tage herunter.',
      enter: function () { toKid('term'); }, find: function () { return cardOf('Termine von'); } },
    { t: 'Was dann passiert', x: 'Ihr Kind sieht den Termin auf der Startseite und kann gleich dazu üben. Es bleibt freiwillig, ohne Druck.',
      enter: function () { toKid('term'); }, find: function () { return document.querySelector('#ebody .ent .an') || cardOf('Termine von'); } },
    { t: 'So sieht es beim Kind aus', x: 'Das Kind meldet sich mit seinem Namen und Passwort an und sieht seine Fächer, Vivi und die Lernkarten, die Sie freigegeben haben. Es tippt ins Bild und liest oder hört dazu einen kurzen Text.', img: '/img/planeten-breit.webp', mid: true },
    { t: 'Lesen, üben, testen', x: 'Zu jedem Thema geht das Kind Schritt für Schritt: Lesen, Üben, Abschlusstest. Der Test öffnet sich erst nach dem Üben. Ohne Noten, Punkte oder Vergleiche.', img: '/img/planeten-drei.webp', mid: true },
    { t: 'Das Lern-Gedächtnis', x: 'Malefin merkt sich, was schon klappt und was noch wackelt, und bringt es später in Ruhe wieder. Unter „So läuft es“ sehen Sie das auf einen Blick, mit einem Tipp für zu Hause.', v: ['projekt'],
      enter: function () { toKid('ueb'); }, find: function () { return document.querySelector('#ebody .ens.gelb') || document.querySelector('#ebody .edsatz'); } },
    { t: 'Geschafft', v: ['', 'cheer'], x: 'Das war alles. Die „Wichtigsten Fragen“ finden Sie hier im Menü. Dort können Sie die Tour auch jederzeit neu starten.',
      enter: function () { setState('all', 'ueb', null); }, find: function () { return btnText('Wichtigste Fragen') || document.querySelector('#ebody [aria-label="Menü öffnen"]') || $('faqbtn'); } }
  ];

  var i = -1, hole, pop, back, timer;
  function end(mark) {
    clearInterval(timer); timer = null; i = -1;
    [hole, pop, back].forEach(function (e) { if (e && e.parentNode) e.parentNode.removeChild(e); });
    hole = pop = back = null; document.body.style.paddingBottom = '';
    if (mark) try { localStorage.setItem(KEY, mark); } catch (e) {}
    if (EDIT === 'new') { EDIT = null; try { eRender(); } catch (e) {} }
  }
  function build() {
    pop = document.createElement('div'); pop.id = 'tr-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-live', 'polite');
    hole = document.createElement('div'); hole.id = 'tr-hole';
    back = document.createElement('div'); back.id = 'tr-back';
    document.body.style.paddingBottom = '55vh';
    document.body.appendChild(back); document.body.appendChild(hole); document.body.appendChild(pop);
  }
  function addEl(p, tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; p.appendChild(e); return e; }
  function render() {
    var s = S[i]; pop.textContent = '';
    var tb = addEl(pop, 'div', '', 'tb'); tb.setAttribute('role', 'img'); tb.setAttribute('aria-label', 'Schritt ' + (i + 1) + ' von ' + S.length); S.forEach(function (_, j) { addEl(tb, 'i', '', j <= i ? 'an' : ''); });
    var kp = addEl(pop, 'div', '', 'kp'), vi = s.v || ['']; if (window.viviFace) kp.appendChild(window.viviFace(54, vi[1] || null, vi[0])); addEl(kp, 'h3', s.t); addEl(pop, 'p', s.x).style.margin = '0';
    if (s.img) { var im = addEl(pop, 'img'); im.src = s.img; im.alt = s.t + ' (Beispiel)'; }
    var rw = addEl(pop, 'div', '', 'rw');
    if (i > 0) { var b = addEl(rw, 'button', 'Zurück'); b.type = 'button'; b.onclick = function () { show(i - 1); }; }
    var n = addEl(rw, 'button', i === S.length - 1 ? 'Fertig' : (i === 0 ? 'Los geht’s' : 'Weiter'), 'go'); n.type = 'button';
    n.onclick = function () { if (i === S.length - 1) end('done'); else show(i + 1); };
    addEl(rw, 'span', '', 'tsp');
    var sk = addEl(rw, 'button', 'Überspringen', 'lk'); sk.type = 'button'; sk.onclick = function () { end('skip'); };
    pop.className = s.mid ? 'mid' : '';
  }
  function place(adjust) { place0(adjust); fitPop(); }
  function fitPop() {
    if (!pop) return; var v = window.visualViewport; if (!v) return;
    var mid = pop.className === 'mid';
    pop.style.left = (v.offsetLeft + v.width / 2) + 'px'; pop.style.width = Math.min(480, v.width - 24) + 'px';
    pop.style.maxHeight = Math.round(v.height * (mid ? 0.86 : 0.6)) + 'px'; pop.style.bottom = 'auto';
    pop.style.top = mid ? (v.offsetTop + v.height / 2) + 'px' : Math.max(v.offsetTop + 8, v.offsetTop + v.height - pop.offsetHeight - 16) + 'px';
  }
  function place0(adjust) {
    var s = S[i]; if (!s) return;
    var t = s.find ? s.find() : null;
    if (!t || !t.offsetParent) { hole.style.display = 'none'; back.style.display = s.mid ? '' : 'none'; pop.className = s.mid ? 'mid' : ''; return; }
    back.style.display = 'none'; hole.style.display = ''; pop.className = '';
    var r = t.getBoundingClientRect(), ph = pop.offsetHeight + 28;
    var vv = window.visualViewport, vh = vv ? vv.height : window.innerHeight, vt = vv ? vv.offsetTop : 0;
    var lim = vt + vh - ph - 12;
    if (adjust && (r.top < vt + 70 || r.bottom > lim)) { window.scrollBy({ top: r.top < vt + 70 ? r.top - vt - 90 : Math.min(r.bottom - lim + 12, r.top - vt - 90) }); r = t.getBoundingClientRect(); }
    hole.style.display = 'block';
    hole.style.left = (r.left + window.pageXOffset - 6) + 'px'; hole.style.top = (r.top + window.pageYOffset - 6) + 'px';
    hole.style.width = (r.width + 12) + 'px'; hole.style.height = (r.height + 12) + 'px';
  }
  function show(n) {
    i = n; var s = S[i];
    if (s.enter) { try { s.enter(); } catch (e) { console.error(e); } }
    render();
    back.style.display = s.mid || !s.find ? '' : 'none';
    if (s.mid) hole.style.display = 'none';
    setTimeout(function () { var t = s.find && s.find(); if (t && t.offsetParent) t.scrollIntoView({ block: 'center' }); place(true); }, 60);
    setTimeout(function () { place(true); }, 500);
    var started = Date.now();
    clearInterval(timer);
    timer = setInterval(function () {
      var cur = S[i]; if (!cur) return;
      if (cur.auto && Date.now() - started > 700 && cur.auto()) { show(i + 1); return; }
      if (!cur.mid) place(false);
    }, 350);
  }
  function active() { return $('eltern') && !$('eltern').hidden && typeof ROLE !== 'undefined' && ROLE === 'e'; }
  function start(at) { if (!active()) return; end(); build(); show(at || 0); }
  window.mfTour = start;
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', fitPop); window.visualViewport.addEventListener('scroll', fitPop); }

  // Wichtigste Fragen
  var FAQ = [
    ['Wie lege ich ein Kind an?', 'Im Eltern-Bereich auf „Weiteres Kind hinzufügen“ tippen, Vorname oder Spitzname, Klasse und Fächer wählen, speichern.', 1],
    ['Wie lege ich den Stundenplan an?', 'Kind öffnen, Bereich „Profil“, „Kind und Stundenplan bearbeiten“, dann „Änderungen am Stundenplan vornehmen“.', 3],
    ['Wie bekommt mein Kind ein Passwort?', 'Im Bereich „Profil“ ein Passwort mit mindestens 8 Zeichen vergeben. Damit meldet sich das Kind selbst an.', 6],
    ['Wie erstelle ich eine Lernkarte?', 'Kind öffnen, Bereich „Lernkarten“, gelber Knopf „Neue Lernkarte“. Fach und Thema wählen, auf Wunsch ein Foto dazu. Sie sehen alles, bevor Ihr Kind es sieht.', 7],
    ['Wie trage ich ein, was in der Schule gemacht wurde?', 'Kind öffnen, Bereich „Schule“. Stunde antippen und Stichpunkte eintragen. Das kann auch Ihr Kind im eigenen Stundenplan. Neue Einträge des Kindes zeigt ein gelber Punkt an. Zu jedem Eintrag baut Malefin auf Wunsch eine Lernkarte.', null],
    ['Mein Kind hat LRS oder Dyskalkulie. Was kann Malefin tun?', 'Kind öffnen, Bereich „Profil“, Karte „Lernbesonderheiten“. Kästchen wählen, Einfache Sprache ja oder nein, Einwilligung bestätigen. Dann gibt es größere Schrift, Vorlesen, nachsichtiges Schreiben (LRS) bzw. Mengenbilder (Dyskalkulie). Das Kind sieht keine Bezeichnung.', null],
    ['Wie bearbeite ich eine Lernkarte?', 'Bereich „Lernkarten“, auf die Karte tippen. Dort ändern Sie den Text, fügen neuen Stoff hinzu, legen die Stufe fest oder bearbeiten die Aufgaben. „Vorschau“ zeigt die Karte so, wie Ihr Kind sie sieht.', 9],
    ['Wie trage ich eine Klassenarbeit ein?', 'Kind öffnen, Bereich „Schule“, „Termin eintragen“. Fach, Datum und Thema eintragen. Das Kind sieht den Termin und kann dazu üben.', 10],
    ['Wie sieht das beim Kind aus?', 'Das Kind sieht seine Fächer, Vivi und die freigegebenen Lernkarten. Jede Karte führt durch Lesen, Üben und Abschlusstest. Der Test öffnet sich nach dem Üben, ohne Noten. Das Lern-Gedächtnis bringt in Ruhe zurück, was noch wackelt.', 12],
    ['Wie lade ich das zweite Elternteil ein?', 'Im Menü unter „Einstellungen“ die Karte „Weiteres Elternteil“: Name und E-Mail eintragen, einladen. Beide sehen dieselben Kinder.', null]
  ];
  function faq() {
    if ($('fq-wrap')) return;
    var w = document.createElement('div'); w.id = 'fq-wrap'; var b = addEl(w, 'div', '', ''); b.id = 'fq-box';
    function close() { w.parentNode && w.parentNode.removeChild(w); }
    w.onclick = function (e) { if (e.target === w) close(); };
    addEl(b, 'h2', 'Wichtigste Fragen');
    var rw = addEl(b, 'div', '', 'rw');
    var st = addEl(rw, 'button', 'Tutorial starten', 'go'); st.type = 'button'; st.onclick = function () { close(); start(0); };
    var cl = addEl(rw, 'button', 'Schließen'); cl.type = 'button'; cl.onclick = close;
    FAQ.forEach(function (f) {
      var d = addEl(b, 'details'); addEl(d, 'summary', f[0]); addEl(d, 'p', f[1]);
      if (f[2] != null) { var z = addEl(d, 'button', 'Zeig es mir'); z.type = 'button'; z.onclick = function () { close(); start(f[2]); }; }
    });
    document.body.appendChild(w);
  }
  function mount() {
    var acts = document.querySelector('#eltern .topbar .acts');
    if (!acts || $('faqbtn')) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'faqbtn'; b.className = 'btn'; b.textContent = 'Wichtigste Fragen'; b.onclick = faq;
    acts.insertBefore(b, acts.firstChild);
  }
  mount();
  // Nach der ersten Registrierung startet die Tour von allein, einmal
  function auto() {
    var done = ''; try { done = localStorage.getItem(KEY) || ''; } catch (e) {}
    if (done || sessionStorage.getItem('mf-owner') === '0') return;
    var n = 0, w = setInterval(function () {
      if (active() && typeof KIDS !== 'undefined' && $('ebody') && $('ebody').firstChild) {
        clearInterval(w); if (!document.getElementById('tr-pop')) start(0);
      } else if (++n > 50) clearInterval(w);
    }, 300);
  }
  auto();
})();

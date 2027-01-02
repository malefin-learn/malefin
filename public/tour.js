// Einfuehrung fuer Eltern: Spotlight von Button zu Button, plus "Wichtigste Fragen"
(function () {
  var KEY = 'mf-tour';
  var $ = function (id) { return document.getElementById(id); };
  var css = document.createElement('style');
  css.textContent = [
    '#tr-hole{position:absolute;z-index:9000;border-radius:14px;box-shadow:0 0 0 9999px rgba(11,23,48,.5),0 0 0 3px #e2b560 inset;pointer-events:none;transition:all .25s ease}',
    '#tr-back{position:fixed;inset:0;z-index:8999;background:rgba(11,23,48,.5)}',
    '#tr-pop{position:fixed;z-index:9001;left:50%;transform:translateX(-50%);bottom:16px;box-sizing:border-box;width:min(480px,calc(100% - 24px));max-height:60vh;overflow:auto;background:#fff;color:#0b1730;border-radius:18px;padding:18px 20px;box-shadow:0 12px 40px rgba(0,0,0,.35);font-size:16px;line-height:1.45}',
    '#tr-pop.mid{bottom:auto;top:50%;transform:translate(-50%,-50%);max-height:86vh}',
    '#tr-pop h3{margin:2px 0 6px;font-size:20px}',
    '#tr-pop .tn{font-size:13px;color:#5b6784;margin-bottom:2px}',
    '#tr-pop img{display:block;width:100%;max-height:34vh;object-fit:contain;border-radius:12px;margin:10px 0;border:1px solid #e8dfc8;background:#fffdf7}',
    '#tr-pop .rw{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;align-items:center}',
    '#tr-pop .rw .tsp{flex:1}',
    '#tr-pop button,#fq-box button{font:inherit;cursor:pointer;border-radius:999px;padding:10px 18px;border:2px solid #e2b560;background:#fff;color:#0b1730;font-weight:600}',
    '#tr-pop button.go,#fq-box button.go{background:linear-gradient(135deg,#f0cc7f,#d9a441);font-weight:700}',
    '#tr-pop button.lk{border:0;background:none;text-decoration:underline;padding:10px 4px;color:#5b6784;font-weight:500}',
    '#fq-wrap{position:fixed;inset:0;z-index:9002;background:rgba(11,23,48,.6);display:flex;align-items:center;justify-content:center;padding:12px}',
    '#fq-box{background:#fff;color:#0b1730;border-radius:18px;width:min(620px,100%);max-height:90vh;overflow:auto;padding:20px 22px;box-shadow:0 12px 40px rgba(0,0,0,.35);line-height:1.45}',
    '#fq-box h2{margin:0 0 4px}',
    '#fq-box details{border-top:1px solid #eadfc4;padding:8px 0}',
    '#fq-box summary{cursor:pointer;font-weight:700;padding:6px 0}',
    '#fq-box details p{margin:6px 0 10px}',
    '#fq-box .rw{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}',
    '#faqbtn{margin-right:8px}'
  ].join('');
  document.head.appendChild(css);

  function kid() { try { return (window.kidById && kidById(EM)) || KIDS[0]; } catch (e) { return null; } }
  var lastKid = null;
  function setState(em, tab, edit) {
    if (EM === em && ETAB === tab && EDIT === edit) return;
    EM = em; ETAB = tab; EDIT = edit; EMSG = '';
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
    { t: 'Willkommen bei Malefin', x: 'In etwa 3 Minuten richten wir gemeinsam alles ein: Kind anlegen, Stundenplan eintragen, Lernkarten erstellen. Sie können die Tour jederzeit überspringen. Über „Wichtigste Fragen“ oben finden Sie sie später wieder.', mid: true },
    { t: 'Kind anlegen', x: 'Hier legen Sie Ihr Kind an. Tippen Sie auf den Knopf oder auf „Weiter“. Es genügt ein Vorname oder Spitzname.',
      enter: function () { setState('all', 'ueb', null); }, find: function () { return btnText('+ Kind hinzufügen') || btnText('+Weiteres Kind'); }, auto: function () { return EDIT === 'new'; } },
    { t: 'Name, Passwort, Fächer und Stundenplan', x: 'Tragen Sie oben Name, Passwort (mindestens 8 Zeichen), Klasse, Bundesland und Fächer ein. Darunter können Sie gleich den Stundenplan ausfüllen. Tippen Sie dann hier auf „Speichern“. Danach geht die Tour von allein weiter.',
      enter: function () { if (!EDIT) setState('all', 'ueb', 'new'); }, find: function () { var b = btnText('Speichern'); return b ? b.parentNode : null; }, auto: function () { return !EDIT; } },
    { t: 'Der Stundenplan', x: 'Der Stundenplan sagt Malefin, welche Fächer wann dran sind. Falls Sie ihn eben noch nicht ausgefüllt haben, geht das jederzeit hier. Tippen Sie auf „Kind und Stundenplan bearbeiten“.',
      enter: function () { toKid('prof'); }, find: function () { return btnText('Kind und Stundenplan bearbeiten'); }, auto: function () { return !!EDIT && EDIT !== 'new'; } },
    { t: 'Stundenplan öffnen', x: 'Tippen Sie jetzt auf „Änderungen am Stundenplan vornehmen“. Der Stundenplan klappt dann auf.',
      enter: function () { var k = kid() || lastKid; if (k) { lastKid = k; setState(k.id, 'prof', k.id); } }, find: function () { return btnText('Änderungen am Stundenplan') || btnText('Stundenplan wieder'); }, auto: function () { return !!btnText('Stundenplan wieder'); } },
    { t: 'Stundenplan ausfüllen', x: 'Wählen Sie für jede Stunde das Fach. Für den Anfang reicht der Vorschlag aus den Fächern. Darunter können Sie jedem Fach die Farbe seines Hefters geben. Die Änderungen gelten sofort. Tippen Sie danach auf „Weiter“.',
      enter: function () { var k = kid() || lastKid; if (k) { lastKid = k; setState(k.id, 'prof', k.id); } var b = btnText('Änderungen am Stundenplan'); if (b) b.click(); }, find: function () { return cardOf('Stundenplan') || btnText('Stundenplan wieder'); } },
    { t: 'Passwort ändern', x: 'Das Passwort haben Sie beim Anlegen schon vergeben. Damit meldet sich das Kind selbst an. Hier können Sie später ein neues setzen.',
      enter: function () { toKid('prof'); }, find: function () { return cardOf('Passwort für'); } },
    { t: 'Lernkarte erstellen', x: 'Wählen Sie Fach und Thema, laden Sie Material hoch oder fügen Sie einen fertigen Text ein. Daraus entsteht eine Lernkarte mit Erklärung, Beispielen und Übungen. Als Startstufe empfehlen wir Leicht. Höhere Stufen bietet Malefin nach dem geschafften Abschlusstest an.',
      enter: function () { toKid('neu'); }, find: function () { return document.querySelector('#ebody .edf .edch') || document.querySelector('#ebody .nwg') || cardOf('Lernkarte erstellen'); } },
    { t: 'Lernkarte bearbeiten', x: 'Unter „Lernkarten“ sehen Sie alle Karten Ihres Kindes. Mit „Öffnen“ ändern Sie den Text, fügen neuen Stoff hinzu, legen die Stufe fest oder bearbeiten die Aufgaben. „Vorschau“ zeigt die Karte genau so, wie Ihr Kind sie sieht.',
      enter: function () { toKid('mat'); }, find: function () { var b = btnText('Öffnen'), d = b; while (d && (d = d.parentElement && d.parentElement.closest('details:not([open])'))) d.open = true; return b || cardOf('Lernkarten'); } },
    { t: 'Klassenarbeit eintragen', x: 'Tragen Sie hier Fach, Datum und Thema einer Klassenarbeit oder eines Tests ein.',
      enter: function () { toKid('term'); }, find: function () { return cardOf('Termine von'); } },
    { t: 'Was dann passiert', x: 'Ihr Kind sieht den Termin auf der Startseite und kann gleich dazu üben. Es bleibt freiwillig, ohne Druck.',
      enter: function () { toKid('term'); }, find: function () { return document.querySelector('#ebody .edtab .an') || cardOf('Termine von'); } },
    { t: 'So sieht es beim Kind aus', x: 'Das Kind meldet sich mit seinem Namen und Passwort an und sieht seine Fächer, Vivi und die Lernkarten, die Sie zugewiesen haben. Beim Lesen gibt es oben ein Bild zum Antippen und dazu einen kurzen Text.', img: '/img/lernkarte-lesen.webp', mid: true },
    { t: 'Meine Reise', x: 'Zu jedem Thema geht das Kind Schritt für Schritt: Lesen, Üben, Abschlusstest. Der Test öffnet sich erst nach dem Üben. Ohne Noten, Punkte oder Vergleiche.', img: '/img/reise-lesen.webp', mid: true },
    { t: 'Das Lern-Gedächtnis', x: 'Malefin merkt sich, was schon klappt und was noch wackelt, und bringt es später in Ruhe wieder. So bleibt gelernter Stoff hängen.', mid: true },
    { t: 'Geschafft', x: 'Das war alles. Bei Fragen finden Sie hier „Wichtigste Fragen“. Dort können Sie die Tour auch jederzeit neu starten.',
      enter: function () { setState('all', 'ueb', null); }, find: function () { return $('faqbtn'); } }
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
    addEl(pop, 'div', 'Schritt ' + (i + 1) + ' von ' + S.length, 'tn');
    addEl(pop, 'h3', s.t); addEl(pop, 'p', s.x).style.margin = '0';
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
    ['Wie lege ich ein Kind an?', 'Im Eltern-Bereich auf „+ Kind hinzufügen“ tippen, Vorname oder Spitzname, Klasse und Fächer wählen, speichern.', 1],
    ['Wie lege ich den Stundenplan an?', 'Kind öffnen, Bereich „Profil“, „Kind und Stundenplan bearbeiten“, dann „Änderungen am Stundenplan vornehmen“.', 3],
    ['Wie bekommt mein Kind ein Passwort?', 'Im Bereich „Profil“ ein Passwort mit mindestens 8 Zeichen vergeben. Damit meldet sich das Kind selbst an.', 6],
    ['Wie erstelle ich eine Lernkarte?', 'Kind öffnen, Bereich „Lernkarten“, erste Kachel „Neue Lernkarte“ (Button „Erstellen“). Fach und Thema wählen, Material hochladen oder einen fertigen Text einfügen.', 7],
    ['Wie trage ich ein, was in der Schule gemacht wurde?', 'Kind öffnen, Bereich „Schule“. Stunde antippen und Stichpunkte eintragen. Das kann auch Ihr Kind im eigenen Stundenplan. Neue Einträge des Kindes zeigt eine 🔔 an. Zu jedem Eintrag baut Malefin auf Wunsch eine Lernkarte.', null],
    ['Mein Kind hat LRS oder Dyskalkulie. Was kann Malefin tun?', 'Kind öffnen, Bereich „Profil“, Karte „Lernbesonderheiten“. Kästchen wählen, Einfache Sprache ja oder nein, Einwilligung bestätigen. Dann gibt es größere Schrift, Vorlesen, nachsichtiges Schreiben (LRS) bzw. Mengenbilder (Dyskalkulie). Das Kind sieht keine Bezeichnung.', null],
    ['Wie bearbeite ich eine Lernkarte?', 'Bereich „Lernkarten“, bei der Karte auf „Öffnen“ tippen. Dort ändern Sie den Text, fügen neuen Stoff hinzu, legen die Stufe fest oder bearbeiten die Aufgaben. „Vorschau“ zeigt die Karte so, wie Ihr Kind sie sieht.', 8],
    ['Wie trage ich eine Klassenarbeit ein?', 'Kind öffnen, Bereich „Schule“, „+ Termin eintragen“. Fach, Datum und Thema eintragen. Das Kind sieht den Termin und kann dazu üben.', 9],
    ['Wie sieht das beim Kind aus?', 'Das Kind sieht seine Fächer, Vivi und die zugewiesenen Lernkarten. „Meine Reise“ führt durch Lesen, Üben und Abschlusstest. Der Test öffnet sich nach dem Üben, ohne Noten. Das Lern-Gedächtnis bringt in Ruhe zurück, was noch wackelt.', 11],
    ['Wie lade ich das zweite Elternteil ein?', 'Im Eltern-Bereich ganz unten die Karte „Weiteres Elternteil“: Name und E-Mail eintragen, einladen. Beide sehen dieselben Kinder.', null]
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

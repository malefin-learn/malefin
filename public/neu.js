// Registrierung der Eltern: E-Mail, Bestaetigungslink, Passwort. Die Seite wird ueber den Link aus der Mail wieder geoeffnet.
(function () {
  if (sessionStorage.getItem('mf-code')) return;
  // Aus dem Link der Mail kommen Token oder Fehler im Teil hinter #
  var hp = new URLSearchParams((location.hash || '').replace(/^#/, ''));
  var link = { token: hp.get('access_token'), type: hp.get('type'), err: hp.get('error_description') || hp.get('error') };
  if (link.token || link.err) history.replaceState(null, '', location.pathname + location.search);

  var wrap = document.getElementById('login-wrap');
  var loginCard = wrap.querySelector('.card');
  var box = document.createElement('div'); box.className = 'card'; box.id = 'reg'; box.hidden = true;
  // Gutschein aus dem Link (z. B. QR-Code auf dem Flyer) gleich eintragen
  var gs = String(new URLSearchParams(location.search).get('gutschein') || '').trim().toUpperCase(); if (!/^[A-Z0-9_-]{3,40}$/.test(gs)) gs = '';
  window.mfGutschein = gs;
  var d = gs ? { promo: gs } : {};
  var inv = new URLSearchParams(location.search).get('einladung');
  if (inv) history.replaceState(null, '', location.pathname);

  function add(p, tag, text, cls) {
    var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls;
    p.appendChild(e); return e;
  }
  function button(p, text, cls, fn) {
    var b = add(p, 'button', text, cls || 'btn'); b.type = fn ? 'button' : 'submit';
    b.style.width = '100%'; b.style.marginTop = '8px'; if (fn) b.onclick = fn; return b;
  }
  function field(p, id, label, type, attrs) {
    add(p, 'label', label).htmlFor = id;
    var i = add(p, 'input'); i.id = id; i.type = type; i.required = true;
    for (var a in attrs || {}) i.setAttribute(a, attrs[a]);
    return i;
  }
  function post(action, data) {
    return fetch('/api/app', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: action, data: data }) })
      .then(function (r) { return r.json().then(function (j) { j.status = r.status; return j; }); });
  }
  // Ein Schritt: Titel, Formular, weiter erst wenn alles ausgefuellt ist
  function step(nr, title, build, next) {
    box.textContent = '';
    if (nr) add(box, 'div', 'Schritt ' + nr + ' von 3', 'muted');
    add(box, 'h2', title);
    var f = add(box, 'form'); build(f);
    f.onsubmit = function (e) { e.preventDefault(); next(); };
  }
  function show() { loginCard.hidden = true; box.hidden = false; box.scrollIntoView({ block: 'center' }); }
  function back() { box.hidden = true; loginCard.hidden = false; }

  // Testmodus: Der Server sagt, ob die Registrierung nur mit Gutscheincode moeglich ist
  var cfg = { test: false };
  window.mfCfgReady = fetch('/api/app', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'cfg', data: {} }) })
    .then(function (r) { return r.json(); }).then(function (j) { cfg = j || cfg; var b = document.getElementById('testbanner'); if (b) b.hidden = !cfg.test; }).catch(function () {});
  function stepData() {
    var n, m, pr, msg, c, a18, go;
    step(1, d.invite ? 'Einladung annehmen' : 'Registrierung für Eltern', function (f) {
      if (d.invite) { var bn = add(f, 'p', (d.from || 'Jemand aus deiner Familie') + ' hat dich eingeladen, Teil der Familie zu werden. Du siehst danach dieselben Kinder und denselben Lernstand.'); bn.id = 'rinv'; }
      n = field(f, 'rname', 'Dein Name', 'text', { autocomplete: 'name', maxlength: 60 });
      m = field(f, 'rmail', 'Deine E-Mail-Adresse', 'email', { autocomplete: 'email', maxlength: 120 });
      n.value = d.name || ''; m.value = d.mail || '';
      pr = field(f, 'rpromo', cfg.test ? 'Gutscheincode (Pflichtfeld)' : 'Gutscheincode (falls vorhanden)', 'text', { autocomplete: 'off', maxlength: 40, autocapitalize: 'characters' });
      pr.value = d.promo || '';
      pr.required = Boolean(cfg.test && !d.invite);
      var ph = add(f, 'p', cfg.test ? 'Die Registrierung ist aktuell nur mit Gutscheincode möglich. Hast du noch keinen? Dann melde dich bei kontakt@malefin.de.' : 'Du hast keinen Code? Dann kannst du dich trotzdem registrieren. Dein Elternkonto ist zeitlich unbegrenzt kostenlos. Kosten entstehen erst, wenn du später ein Kind anlegst: 5 Tage kostenlos testen, danach 11,90 € im Monat oder mit Gutscheincode.', 'muted'); ph.id = 'rpromohint'; if (d.promo && !d.invite && !cfg.test) ph.textContent = 'Du löst den Code ein, wenn du dein Kind anlegst. Er steht dort schon bereit. Dein Elternkonto ist zeitlich unbegrenzt kostenlos.'; if (d.invite) { ph.hidden = true; }
      if (d.invite) { m.readOnly = true; pr.hidden = true; pr.previousSibling.hidden = true; }
      var l = add(f, 'label'); l.style.cssText = 'display:flex;gap:10px;align-items:flex-start;margin-bottom:8px';
      c = add(l, 'input'); c.type = 'checkbox'; c.required = true; c.id = 'rok'; c.style.cssText = 'width:22px;height:22px;flex:none;margin:0';
      var t = add(l, 'span', 'Ich habe die ');
      var link = add(t, 'a', 'Datenschutzerklärung'); link.href = '/datenschutz.html'; link.target = '_blank';
      t.appendChild(document.createTextNode(' gelesen und bin einverstanden, dass Malefin meine E-Mail-Adresse speichert.'));
      var l2 = add(f, 'label'); l2.style.cssText = 'display:flex;gap:10px;align-items:flex-start;margin-bottom:8px';
      a18 = add(l2, 'input'); a18.type = 'checkbox'; a18.required = true; a18.id = 'radult'; a18.style.cssText = 'width:22px;height:22px;flex:none;margin:0';
      add(l2, 'span', 'Ich bin Elternteil (oder Erziehungsberechtigte/r) und mindestens 18 Jahre alt. Die erste Anmeldung ist nur für Erwachsene, Kinder können sich nicht allein anmelden.');
      msg = add(f, 'p', '', 'muted'); msg.setAttribute('role', 'status');
      go = button(f, 'Registrieren');
      button(f, 'Zurück zur Anmeldung', 'btn mute', back);
    }, function () {
      d.name = n.value.trim(); d.mail = m.value.trim(); d.promo = pr.value.trim();
      if (cfg.test && !d.invite && !d.promo) { msg.textContent = 'Die Registrierung ist aktuell nur mit Gutscheincode möglich. Bitte gib deinen Code ein. Hast du noch keinen? Dann melde dich bei kontakt@malefin.de.'; return; }
      msg.textContent = 'Einen Moment ...'; go.disabled = true;
      post('regStart', { name: d.name, email: d.mail, consent: c.checked, adult: a18.checked, promo: d.promo, invite: d.invite || '' }).then(function (j) {
        if (j.status !== 200) { msg.textContent = j.error || 'Das hat nicht geklappt.'; go.disabled = false; return; }
        stepMail();
      }).catch(function () { msg.textContent = 'Keine Verbindung.'; go.disabled = false; });
    });
  }
  function stepMail() {
    step(2, 'Bitte bestätige deine E-Mail', function (f) {
      add(f, 'p', 'Wir haben dir einen Link an ' + d.mail + ' geschickt. Tippe in der E-Mail auf den Link, dann geht es hier weiter.');
      var sp = add(f, 'p', 'Schau auch im Spam-Ordner (Junk) nach. Dort landet die Mail manchmal. Sie kann ein bis zwei Minuten brauchen.'); sp.style.fontWeight = '700';
      var msg = add(f, 'p', '', 'muted'); msg.setAttribute('role', 'status');
      var again = button(f, 'Link noch einmal schicken', 'btn mute', function () {
        again.disabled = true; msg.textContent = 'Einen Moment ...';
        post('regStart', { name: d.name, email: d.mail, consent: true, adult: true, promo: d.promo, invite: d.invite || '' }).then(function (j) {
          msg.textContent = j.status === 200 ? 'Wir haben dir den Link noch einmal geschickt.' : (j.error || 'Das hat nicht geklappt.');
          setTimeout(function () { again.disabled = false; }, 60000);
        }).catch(function () { msg.textContent = 'Keine Verbindung.'; again.disabled = false; });
      });
      if (!d.invite) button(f, 'E-Mail-Adresse ändern', 'btn mute', stepData);
      var hb = add(f, 'p', 'Öffnest du den Link auf dem Handy, legst du dort dein Passwort fest. Danach meldest du dich hier mit E-Mail und Passwort an.', 'muted'); hb.style.marginTop = '14px';
      button(f, 'Zurück zur Anmeldung', 'btn mute', back);
    }, function () {});
  }
  function stepPassword(token, reset) {
    var a, b, msg, go;
    step(reset ? 0 : 3, reset ? 'Neues Passwort wählen' : 'Wähle dein Passwort', function (f) {
      add(f, 'p', reset ? 'Mit E-Mail und diesem Passwort meldest du dich künftig an.' : 'Deine E-Mail ist bestätigt. Mit E-Mail und Passwort meldest du dich künftig an.', 'muted');
      a = field(f, 'rpw', 'Passwort (mindestens 8 Zeichen)', 'password', { autocomplete: 'new-password', minlength: 8, maxlength: 72 });
      b = field(f, 'rpw2', 'Passwort wiederholen', 'password', { autocomplete: 'new-password', minlength: 8, maxlength: 72 });
      msg = add(f, 'p', '', 'muted'); msg.setAttribute('role', 'status');
      go = button(f, reset ? 'Passwort speichern' : 'Fertig');
    }, function () {
      if (a.value !== b.value) { msg.textContent = 'Die beiden Passwörter sind nicht gleich.'; return; }
      msg.textContent = 'Einen Moment ...'; go.disabled = true;
      post('regFinish', { token: token, password: a.value }).then(function (j) {
        if (j.status === 200) { if (!reset && j.owner !== false) sessionStorage.setItem('mf-tour-new', '1'); window.mfEnter(j); return; }
        msg.textContent = j.error || 'Das hat nicht geklappt.'; go.disabled = false;
        if (j.status === 401) { var n = button(box, 'Neuen Link anfordern', 'btn', stepData); n.id = 'rnew'; }
      }).catch(function () { msg.textContent = 'Keine Verbindung.'; go.disabled = false; });
    });
  }
  function stepExpired() {
    step(0, 'Der Link geht nicht mehr', function (f) {
      add(f, 'p', 'Der Link in der E-Mail ist abgelaufen oder wurde schon benutzt. Das passiert schnell, zum Beispiel wenn das Mailprogramm ihn vorab geprüft hat.');
      button(f, 'Neuen Link anfordern', 'btn', stepData);
      button(f, 'Zurück zur Anmeldung', 'btn mute', back);
    }, function () {});
  }

  loginCard.parentNode.appendChild(box);
  var open = document.createElement('button'); open.type = 'button'; open.className = 'btn'; open.id = 'regopen';
  open.textContent = 'Neu hier? Jetzt registrieren'; open.style.cssText = 'width:100%;margin-top:10px';
  open.onclick = function () { d = gs ? { promo: gs } : {}; show(); stepData(); };
  loginCard.appendChild(open);
  // Kurzes Formular oben auf der Startseite: Name und E-Mail werden uebernommen, der Rest folgt hier
  window.mfGutscheinSetzen = function (c) { if (!gs) gs = c; window.mfGutschein = gs; if (!d.promo) d.promo = gs; };
  window.mfRegStart = function (name, mail) { d = { name: name, mail: mail, promo: gs }; show(); stepData(); box.scrollIntoView({ block: 'start' }); };
  if (inv && !link.token && !link.err) {
    post('inviteInfo', { token: inv }).then(function (j) {
      if (j.status === 200) { d = { invite: inv, name: j.name, mail: j.email, from: j.from }; show(); stepData(); }
      else { show(); step(0, 'Die Einladung geht nicht mehr', function (f) { add(f, 'p', j.error || 'Diese Einladung gilt nicht mehr. Bitte lass dir eine neue schicken.'); button(f, 'Zurück zur Anmeldung', 'btn mute', back); }, function () {}); }
    }).catch(function () {});
  }
  if (link.token) { show(); stepPassword(link.token, link.type === 'recovery'); }
  else if (link.err) { show(); stepExpired(); }
})();

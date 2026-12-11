// Vorschau der Eltern-Registrierung mit Paywall. Der Button steht auf der Startseite.
// Es wird nichts gespeichert, verschickt oder abgebucht.
(function () {
  if (sessionStorage.getItem('mf-code')) return;
  var wrap = document.getElementById('login-wrap');
  var loginCard = wrap.querySelector('.card');
  var box = document.createElement('div'); box.className = 'card'; box.id = 'reg'; box.hidden = true;
  var d = {};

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
  // Ein Schritt: Titel, Formular, weiter erst wenn alles ausgefuellt ist
  function step(nr, title, build, next) {
    box.textContent = '';
    add(box, 'p', 'Vorschau: Es wird nichts gespeichert, verschickt oder abgebucht.', 'muted');
    if (nr) add(box, 'div', 'Schritt ' + nr + ' von 4', 'muted');
    add(box, 'h2', title);
    var f = add(box, 'form'); build(f);
    f.onsubmit = function (e) { e.preventDefault(); next(); };
  }
  function back() { box.hidden = true; loginCard.hidden = false; }

  function stepData() {
    var n, m;
    step(1, 'Registrierung für Eltern', function (f) {
      n = field(f, 'rname', 'Dein Name', 'text', { autocomplete: 'name', maxlength: 60 });
      m = field(f, 'rmail', 'Deine E-Mail-Adresse', 'email', { autocomplete: 'email', maxlength: 120 });
      n.value = d.name || ''; m.value = d.mail || '';
      var l = add(f, 'label'); l.style.cssText = 'display:flex;gap:10px;align-items:flex-start;margin-bottom:8px';
      var c = add(l, 'input'); c.type = 'checkbox'; c.required = true; c.id = 'rok'; c.style.cssText = 'width:22px;height:22px;flex:none;margin:0';
      var t = add(l, 'span', 'Ich stimme den AGB zu (Text folgt) und habe die ');
      var link = add(t, 'a', 'Datenschutzerklärung'); link.href = '/datenschutz.html'; link.target = '_blank';
      t.appendChild(document.createTextNode(' gelesen.'));
      button(f, 'Registrieren');
      button(f, 'Zurück zur Anmeldung', 'btn mute', back);
    }, function () { d.name = n.value.trim(); d.mail = m.value.trim(); stepMail(); });
  }
  function stepMail() {
    step(2, 'Bitte bestätige deine E-Mail', function (f) {
      add(f, 'p', 'Wir haben dir einen Link an ' + d.mail + ' geschickt. Tippe darauf, dann geht es weiter.');
      var mail = add(f, 'div'); mail.style.cssText = 'border:2px dashed var(--line);border-radius:12px;padding:14px';
      add(mail, 'div', 'So sieht die Mail aus (Vorschau)', 'muted');
      add(mail, 'p', 'Hallo ' + d.name + ', schön, dass du da bist. Bitte bestätige deine Anmeldung bei Malefin.');
      button(mail, 'Anmeldung bestätigen');
      button(f, 'E-Mail-Adresse ändern', 'btn mute', stepData);
    }, stepPassword);
  }
  function stepPassword() {
    var a, b, msg;
    step(3, 'Wähle dein Passwort', function (f) {
      add(f, 'p', 'Deine E-Mail ist bestätigt. Mit E-Mail und Passwort meldest du dich künftig an.', 'muted');
      a = field(f, 'rpw', 'Passwort (mindestens 8 Zeichen)', 'password', { autocomplete: 'new-password', minlength: 8 });
      b = field(f, 'rpw2', 'Passwort wiederholen', 'password', { autocomplete: 'new-password', minlength: 8 });
      msg = add(f, 'p', '', 'muted'); msg.setAttribute('role', 'status');
      button(f, 'Weiter');
    }, function () {
      if (a.value !== b.value) { msg.textContent = 'Die beiden Passwörter sind nicht gleich.'; return; }
      stepChild();
    });
  }
  function stepChild() {
    var n, k;
    step(4, 'Lege dein erstes Kind an', function (f) {
      n = field(f, 'rkid', 'Spitzname des Kindes', 'text', { autocomplete: 'off', maxlength: 30 });
      add(f, 'label', 'Klasse').htmlFor = 'rklasse';
      k = add(f, 'select'); k.id = 'rklasse';
      for (var i = 1; i <= 6; i++) add(k, 'option', 'Klasse ' + i);
      field(f, 'rkpw', 'Passwort für das Kind (mindestens 8 Zeichen)', 'text', { autocomplete: 'off', autocapitalize: 'off', minlength: 8, maxlength: 40 });
      button(f, 'Kind anlegen');
    }, function () { d.kid = n.value.trim(); d.klasse = k.value; done(false); paywall(); });
  }
  function done(paid) {
    box.textContent = '';
    add(box, 'p', 'Vorschau: Es wird nichts gespeichert, verschickt oder abgebucht.', 'muted');
    add(box, 'h2', paid ? d.kid + ' ist freigeschaltet' : d.kid + ' ist angelegt');
    add(box, 'p', paid ? 'So endet die Registrierung. In der Vorschau wurde nichts bestellt.' : d.kid + ' (' + d.klasse + ') ist noch nicht freigeschaltet.');
    if (!paid) button(box, 'Jetzt freischalten', 'btn', paywall);
    button(box, 'Zurück zur Anmeldung', 'btn mute', back);
  }
  function paywall() {
    var shade = add(document.body, 'div', '', 'modal'); shade.id = 'paywall';
    var c = add(shade, 'div', '', 'card');
    c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-label', 'Kind freischalten');
    c.style.cssText = 'max-width:380px;width:100%;max-height:100%;overflow:auto;margin:0;text-align:center';
    add(c, 'h2', d.kid + ' freischalten');
    var price = add(c, 'div'); price.style.cssText = 'background:var(--hi);border-radius:14px;padding:14px;margin-bottom:12px';
    var big = add(price, 'div', '5 €'); big.style.cssText = 'font-size:40px;font-weight:800;line-height:1.1';
    add(price, 'div', 'pro Kind und Monat', 'muted');
    var ul = add(c, 'ul'); ul.style.cssText = 'text-align:left;padding-left:20px;margin:0 0 12px';
    ['Lernkarten aus euren Heft- und Buchseiten', 'Üben mit Vivi', 'Lern-Gedächtnis: Wackliges kommt wieder', 'Übersicht für Eltern'].forEach(function (t) { add(ul, 'li', t); });
    add(c, 'div', 'Monatlich kündbar.', 'muted');
    add(c, 'div', 'Vorschau: Es wird nichts abgebucht.', 'muted');
    button(c, 'Zahlungspflichtig bestellen', 'btn', function () { shade.remove(); done(true); });
    button(c, 'Später', 'btn mute', function () { shade.remove(); done(false); });
  }

  loginCard.parentNode.appendChild(box);
  var open = document.createElement('button'); open.type = 'button'; open.className = 'btn'; open.id = 'regopen';
  open.textContent = 'Neu hier? Jetzt registrieren'; open.style.cssText = 'width:100%;margin-top:10px';
  open.onclick = function () { d = {}; loginCard.hidden = true; box.hidden = false; stepData(); };
  loginCard.appendChild(open);
})();

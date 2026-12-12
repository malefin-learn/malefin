// Verwaltung der Eltern-Konten. Der Server prueft bei jeder Aktion, ob die angemeldete Adresse Betreiber ist.
(function () {
  var $ = function (x) { return document.getElementById(x); };
  var KEY = 'mf-admin';
  function post(action, data) {
    return fetch('/api/app', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: sessionStorage.getItem(KEY), action: action, data: data || {} }) })
      .then(function (r) { return r.json().then(function (j) { j.status = r.status; return j; }); });
  }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function fmt(x) { return x ? new Date(x).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) : 'noch nie'; }
  function showLogin(msg) { $('login').hidden = false; $('list').hidden = true; $('out').hidden = true; $('lm').textContent = msg || ''; }

  function load() {
    post('adminList').then(function (j) {
      if (j.status === 401) { sessionStorage.removeItem(KEY); return showLogin('Bitte neu anmelden.'); }
      if (j.status !== 200) { sessionStorage.removeItem(KEY); return showLogin(j.error || 'Das hat nicht geklappt.'); }
      $('login').hidden = true; $('list').hidden = false; $('out').hidden = false;
      var rows = $('rows'); rows.textContent = '';
      var off = j.accounts.filter(function (a) { return a.blocked; }).length;
      $('sum').textContent = j.accounts.length + ' Konten' + (off ? ', davon ' + off + ' gesperrt' : '') + '.';
      var bl = $('bans'); bl.textContent = '';
      var bh = el('h2', 'Dauerhaft gesperrte Adressen (' + (j.bans || []).length + ')'); bl.appendChild(bh);
      (j.bans || []).forEach(function (x) {
        var r = el('div', '', 'row'); r.style.alignItems = 'center'; r.appendChild(el('span', x.email + ' · seit ' + fmt(x.created_at)));
        var u = el('button', 'Freigeben'); u.type = 'button'; u.onclick = function () { u.disabled = true; post('adminUnban', { email: x.email }).then(load); };
        r.appendChild(u); bl.appendChild(r);
      });
      var f = el('div', '', 'row'); var inp = el('input'); inp.type = 'email'; inp.placeholder = 'Adresse dauerhaft sperren'; inp.setAttribute('aria-label', 'Adresse dauerhaft sperren'); inp.style.cssText = 'flex:1;min-width:200px;margin:0';
      var ab = el('button', 'Dauerhaft sperren', 'bad'); ab.type = 'button';
      ab.onclick = function () { if (!inp.value.trim()) return; ab.disabled = true; post('adminBan', { email: inp.value.trim() }).then(function (r) { if (r.status !== 200) alert(r.error || 'Das hat nicht geklappt.'); load(); }); };
      f.appendChild(inp); f.appendChild(ab); bl.appendChild(f);
      j.accounts.forEach(function (a) {
        var box = el('div', '', 'box acc');
        var head = el('div'); head.appendChild(el('strong', a.name || '(ohne Namen)')); head.appendChild(document.createTextNode(' '));
        head.appendChild(el('span', a.blocked ? 'gesperrt' : 'aktiv', 'tag' + (a.blocked ? ' off' : '')));
        box.appendChild(head); box.appendChild(el('div', a.owner_email));
        box.appendChild(el('div', 'Registriert: ' + fmt(a.created_at) + ' · Letzte Anmeldung: ' + fmt(a.last), 'muted'));
        var row = el('div', '', 'row'); box.appendChild(row);
        if (a.id === j.self) { row.appendChild(el('span', 'Das ist dein eigenes Konto.', 'muted')); rows.appendChild(box); return; }
        var b = el('button', a.blocked ? 'Entsperren' : 'Sperren'); b.type = 'button';
        b.onclick = function () { b.disabled = true; post('adminBlock', { id: a.id, blocked: !a.blocked }).then(function (r) { if (r.status !== 200) alert(r.error || 'Das hat nicht geklappt.'); load(); }); };
        row.appendChild(b);
        var d = el('button', 'Komplett löschen', 'bad'); d.type = 'button';
        d.onclick = function () {
          row.textContent = '';
          var f = el('div'); f.style.cssText = 'width:100%';
          f.appendChild(el('p', 'Das löscht das Konto, die Familie und alle Lerndaten. Das geht nicht rückgängig. Zur Bestätigung die E-Mail-Adresse eintippen:', 'muted'));
          var i = el('input'); i.type = 'text'; i.autocomplete = 'off'; i.setAttribute('aria-label', 'E-Mail-Adresse zur Bestätigung'); f.appendChild(i);
          var go = el('button', 'Endgültig löschen', 'bad'); go.type = 'button'; go.style.marginTop = '8px'; go.disabled = true; f.appendChild(go);
          var no = el('button', 'Abbrechen'); no.type = 'button'; no.style.cssText = 'margin:8px 0 0 8px'; no.onclick = load; f.appendChild(no);
          i.oninput = function () { go.disabled = i.value.trim().toLowerCase() !== String(a.owner_email).toLowerCase(); };
          var lab = el('label'); lab.style.cssText = 'display:flex;gap:8px;align-items:center;font-weight:400;margin-top:8px';
          var cb = document.createElement('input'); cb.type = 'checkbox'; cb.style.cssText = 'width:auto;margin:0'; lab.appendChild(cb);
          lab.appendChild(document.createTextNode('Adresse zusätzlich dauerhaft sperren (kann sich nie wieder registrieren)')); f.insertBefore(lab, go);
          go.onclick = function () { go.disabled = true; post('adminDelete', { id: a.id, ban: cb.checked }).then(function (r) { if (r.status !== 200) alert(r.error || 'Das hat nicht geklappt.'); load(); }); };
          row.appendChild(f); i.focus();
        };
        row.appendChild(d); rows.appendChild(box);
      });
    }).catch(function () { showLogin('Keine Verbindung.'); });
  }

  $('lf').onsubmit = function (e) {
    e.preventDefault(); $('lm').textContent = 'Einen Moment ...';
    fetch('/api/app', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'login', data: { email: $('em').value.trim(), password: $('pw').value } }) })
      .then(function (r) { return r.json().then(function (j) { j.status = r.status; return j; }); })
      .then(function (j) {
        if (j.status !== 200) { $('lm').textContent = j.error || 'Das hat nicht geklappt.'; return; }
        $('pw').value = ''; sessionStorage.setItem(KEY, j.session); load();
      }).catch(function () { $('lm').textContent = 'Keine Verbindung.'; });
  };
  $('out').onclick = function () { post('logout').catch(function () {}); sessionStorage.removeItem(KEY); showLogin(''); };
  if (sessionStorage.getItem(KEY)) load();
})();

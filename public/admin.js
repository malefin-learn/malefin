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
  function fday(x) { return x ? new Date(x + 'T12:00:00').toLocaleDateString('de-DE') : '-'; }
  function showLogin(msg) { $('login').hidden = false; $('list').hidden = true; $('out').hidden = true; $('lm').textContent = msg || ''; }

  function load() {
    post('adminList').then(function (j) {
      if (j.status === 401) { sessionStorage.removeItem(KEY); return showLogin('Bitte neu anmelden.'); }
      if (j.status !== 200) { sessionStorage.removeItem(KEY); return showLogin(j.error || 'Das hat nicht geklappt.'); }
      $('login').hidden = true; $('list').hidden = false; $('out').hidden = false;
      var rows = $('rows'); rows.textContent = '';
      var off = j.accounts.filter(function (a) { return a.blocked; }).length;
      $('sum').textContent = j.accounts.length + ' Konten' + (off ? ', davon ' + off + ' gesperrt' : '') + '.';
      var pb = $('promos'); pb.textContent = '';
      pb.appendChild(el('h2', 'Aktionscodes'));
      var uses = {}; j.accounts.forEach(function (a) { if (a.promo_code) uses[a.promo_code] = (uses[a.promo_code] || 0) + 1; });
      (j.promos || []).forEach(function (p) {
        var r = el('div', '', 'row'); r.style.cssText = 'flex-direction:column;gap:4px;margin:12px 0;padding-bottom:10px;border-bottom:1px solid #eee';
        var live = p.active && p.free_until >= new Date().toISOString().slice(0, 10) && p.used < p.max_uses;
        var h = el('div'); h.appendChild(el('strong', p.code)); h.appendChild(document.createTextNode(' ')); h.appendChild(el('span', live ? 'einlösbar' : 'nicht einlösbar', 'tag' + (live ? '' : ' off'))); r.appendChild(h);
        r.appendChild(el('div', (p.label || '') + ' · kostenlos bis ' + fday(p.free_until) + ' · bis zu ' + p.max_kids + ' Kinder · eingelöst ' + p.used + ' von ' + p.max_uses, 'muted'));
        var ed = el('button', 'Bearbeiten'); ed.type = 'button'; ed.onclick = function () { fill(p); }; r.appendChild(ed);
        pb.appendChild(r);
      });
      var pf = el('div'); pf.id = 'pf'; pf.appendChild(el('h3', 'Code anlegen oder ändern'));
      function fld(id, lbl, type, val) { var l = el('label', lbl); l.setAttribute('for', id); var i = el('input'); i.id = id; i.type = type; i.value = val == null ? '' : val; pf.appendChild(l); pf.appendChild(i); return i; }
      var fc = fld('pc', 'Code', 'text', ''), fl = fld('pl', 'Bezeichnung (nur für euch)', 'text', ''), fu = fld('pu', 'Kostenlos bis (Datum)', 'date', ''), fk = fld('pk', 'Maximale Kinderzahl', 'number', 2), fm = fld('pm', 'Wie oft einlösbar', 'number', 10);
      var la = el('label'); la.style.cssText = 'display:flex;gap:8px;align-items:center;font-weight:400'; var fa = document.createElement('input'); fa.type = 'checkbox'; fa.checked = true; fa.style.cssText = 'width:auto;margin:0'; la.appendChild(fa); la.appendChild(document.createTextNode('Code ist aktiv')); pf.appendChild(la);
      var pm = el('p', '', 'muted'); var ps = el('button', 'Speichern', 'go'); ps.type = 'button'; ps.style.marginTop = '8px';
      function fill(p) { fc.value = p.code; fl.value = p.label || ''; fu.value = p.free_until; fk.value = p.max_kids; fm.value = p.max_uses; fa.checked = p.active; pf.scrollIntoView({ block: 'center' }); }
      ps.onclick = function () { ps.disabled = true; post('promoSave', { code: fc.value, label: fl.value, free_until: fu.value, max_kids: Number(fk.value), max_uses: Number(fm.value), active: fa.checked }).then(function (r) { if (r.status !== 200) { pm.textContent = r.error || 'Das hat nicht geklappt.'; ps.disabled = false; } else load(); }); };
      pf.appendChild(ps); pf.appendChild(pm); pb.appendChild(pf);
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
        if (a.promo_code) box.appendChild(el('div', 'Aktionscode ' + a.promo_code + ' · kostenlos bis ' + fday(a.free_until) + ' · bis zu ' + a.max_kids + ' Kinder', 'muted'));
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

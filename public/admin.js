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

  var TAB = sessionStorage.getItem('mf-admin-tab') || 'st';
  function kpi(v, l) { var d = el('div', '', 'kpi'); d.appendChild(el('b', String(v))); d.appendChild(el('span', l)); return d; }
  function drawStats(j) {
    var b = $('st'); b.textContent = ''; b.appendChild(el('h2', 'Statistik'));
    b.appendChild(el('p', 'Nur Zahlen, keine Namen von Kindern. Stand: ' + fmt(new Date().toISOString()) + '.', 'muted'));
    var k = j.konten, g = el('div', '', 'kpis');
    [[k.gesamt, 'Konten gesamt'], [k.heute, 'neu heute'], [k.tage7, 'neu in 7 Tagen'], [k.tage30, 'neu in 30 Tagen'], [k.aktiv7, 'angemeldet in 7 Tagen'], [k.gesperrt, 'gesperrt']].forEach(function (x) { g.appendChild(kpi(x[0], x[1])); });
    b.appendChild(g);
    b.appendChild(el('h3', 'Registrierungen, letzte 14 Tage'));
    var mx = Math.max.apply(null, j.proTag.map(function (x) { return x[1]; }).concat([1]));
    var bars = el('div', '', 'bars'), lab = el('div', '', 'bl');
    j.proTag.forEach(function (x) { var i = el('i'); i.style.height = Math.max(2, Math.round(x[1] / mx * 100)) + '%'; i.title = fday(x[0]) + ': ' + x[1]; bars.appendChild(i); lab.appendChild(el('span', x[0].slice(8) + '.')); });
    b.appendChild(bars); b.appendChild(lab);
    b.appendChild(el('h3', 'Kinder'));
    var g2 = el('div', '', 'kpis'); [[j.kinder.gesamt, 'Kinder gesamt'], [j.kinder.familienMitKindern, 'Familien mit Kindern'], [j.kinder.schnitt, 'Kinder je Familie']].forEach(function (x) { g2.appendChild(kpi(x[0], x[1])); }); b.appendChild(g2);
    function hbars(title, list) {
      if (!list.length) return; b.appendChild(el('h3', title));
      var m = Math.max.apply(null, list.map(function (x) { return x[1]; }).concat([1]));
      list.forEach(function (x) { var r = el('div', '', 'hb'); var n = el('span', x[0]); n.style.cssText = 'width:110px'; r.appendChild(n); var e = el('em'); e.style.width = Math.max(3, Math.round(x[1] / m * 55)) + '%'; r.appendChild(e); r.appendChild(el('span', String(x[1]))); b.appendChild(r); });
    }
    hbars('Kinder nach Klasse', j.kinder.klassen); hbars('Beliebteste Fächer', j.kinder.faecher);
    b.appendChild(el('h3', 'Lernen'));
    var g3 = el('div', '', 'kpis'); [[j.lernen.karten, 'Lernkarten gebaut'], [j.lernen.schritte, 'Übungen und Tests'], [j.lernen.schritte7, 'davon in 7 Tagen']].forEach(function (x) { g3.appendChild(kpi(x[0], x[1])); }); b.appendChild(g3);
    b.appendChild(el('h3', 'Aktionen und Sicherheit'));
    var g4 = el('div', '', 'kpis'); [[k.mitCode, 'Konten mit Aktionscode'], [k.ohneCode, 'Konten ohne Code'], [j.aktionen.eingeloest, 'Code-Einlösungen gesamt'], [j.sperrliste, 'Adressen auf der Sperrliste']].forEach(function (x) { g4.appendChild(kpi(x[0], x[1])); }); b.appendChild(g4);
    if (j.familiencodeFamilien) b.appendChild(el('p', (j.familiencodeFamilien === 1 ? '1 Testfamilie nutzt' : j.familiencodeFamilien + ' Testfamilien nutzen') + ' noch den Familiencode (nicht mitgezählt).', 'muted'));
  }
  function loadStats() {
    $('st').textContent = 'Einen Moment ...';
    post('adminStats').then(function (j) {
      if (j.status !== 200) { $('st').textContent = j.error || 'Das hat nicht geklappt.'; return; }
      drawStats(j);
    }).catch(function () { $('st').textContent = 'Keine Verbindung.'; });
  }
  function showTab(t, reload) {
    TAB = t; sessionStorage.setItem('mf-admin-tab', t);
    ['st', 'rows', 'promos', 'bans'].forEach(function (x) { $(x).hidden = x !== t; });
    Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) { var on = b.getAttribute('data-t') === t; b.className = on ? 'on' : ''; b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    if (t === 'st' && reload !== false) loadStats();
  }
  Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) { b.onclick = function () { showTab(b.getAttribute('data-t')); }; });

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
      var fc = fld('pc', 'Code', 'text', ''), fl = fld('pl', 'Bezeichnung (nur für euch)', 'text', ''), fu = fld('pu', 'Kostenlos bis (Datum)', 'date', ''), fk = fld('pk', 'Kostenlose Kinder (0 = nur Registrierung, Kinder kostenpflichtig)', 'number', 2), fm = fld('pm', 'Wie oft einlösbar', 'number', 10);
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
        box.appendChild(head); box.appendChild(el('div', a.code_family ? 'Familiencode-Zugang (ohne E-Mail-Konto)' : a.owner_email));
        if (a.promo_code) box.appendChild(el('div', 'Aktionscode ' + a.promo_code + ' · kostenlos bis ' + fday(a.free_until) + ' · bis zu ' + a.max_kids + ' Kinder', 'muted'));
        box.appendChild(el('div', 'Registriert: ' + fmt(a.created_at) + ' · Letzte Anmeldung: ' + fmt(a.last), 'muted'));
        var kd = a.kinder || [];
        var tot = kd.reduce(function (s, k) { return s + k.gesamt; }, 0);
        box.appendChild(el('div', kd.length + (kd.length === 1 ? ' Kind' : ' Kinder') + ' · ' + tot + (tot === 1 ? ' erstellte Lernkarte' : ' erstellte Lernkarten') + ' (nur Anzahl, keine Themen)', 'muted'));
        kd.forEach(function (k) {
          var fs = Object.keys(k.karten).map(function (f) { return f + ' ' + k.karten[f]; }).join(', ');
          var kl = el('div', 'Kind ' + k.nr + (k.klasse ? ' (Klasse ' + k.klasse + ')' : '') + ': ' + (k.gesamt ? k.gesamt + ' Lernkarten, ' + fs : 'noch keine Lernkarten'), 'muted');
          kl.style.marginLeft = '14px'; box.appendChild(kl);
        });
        (a.members || []).forEach(function (m) {
          var mb = el('div', '', 'box'); mb.style.cssText = 'margin:8px 0 0 14px;background:#fffdf7';
          var mh = el('div'); mh.appendChild(el('strong', 'Unterkonto: ' + (m.name || '(ohne Namen)'))); mh.appendChild(document.createTextNode(' '));
          mh.appendChild(el('span', m.blocked ? 'gesperrt' : 'aktiv', 'tag' + (m.blocked ? ' off' : '')));
          mb.appendChild(mh); mb.appendChild(el('div', m.email)); mb.appendChild(el('div', 'Verbunden seit ' + fmt(m.created_at), 'muted'));
          var mr = el('div', '', 'row'); mb.appendChild(mr);
          var sb = el('button', m.blocked ? 'Entsperren' : 'Sperren'); sb.type = 'button';
          sb.onclick = function () { sb.disabled = true; post('adminMemberBlock', { id: m.user_id, blocked: !m.blocked }).then(function (r) { if (r.status !== 200) alert(r.error || 'Das hat nicht geklappt.'); load(); }); };
          mr.appendChild(sb);
          var db2 = el('button', 'Unterkonto löschen', 'bad'); db2.type = 'button';
          db2.onclick = function () {
            mr.textContent = '';
            var f = el('div'); f.style.cssText = 'width:100%';
            f.appendChild(el('p', 'Das löscht nur diesen Zugang. Das Hauptkonto und die Kinder bleiben. Zur Bestätigung die E-Mail-Adresse eintippen:', 'muted'));
            var i = el('input'); i.type = 'text'; i.autocomplete = 'off'; i.setAttribute('aria-label', 'E-Mail-Adresse zur Bestätigung'); f.appendChild(i);
            var lab = el('label'); lab.style.cssText = 'display:flex;gap:8px;align-items:center;font-weight:400;margin-top:8px';
            var cb = document.createElement('input'); cb.type = 'checkbox'; cb.style.cssText = 'width:auto;margin:0'; lab.appendChild(cb);
            lab.appendChild(document.createTextNode('Adresse zusätzlich dauerhaft sperren')); f.appendChild(lab);
            var go = el('button', 'Endgültig löschen', 'bad'); go.type = 'button'; go.style.marginTop = '8px'; go.disabled = true; f.appendChild(go);
            var no = el('button', 'Abbrechen'); no.type = 'button'; no.style.cssText = 'margin:8px 0 0 8px'; no.onclick = load; f.appendChild(no);
            i.oninput = function () { go.disabled = i.value.trim().toLowerCase() !== String(m.email).toLowerCase(); };
            go.onclick = function () { go.disabled = true; post('adminMemberDelete', { id: m.user_id, ban: cb.checked }).then(function (r) { if (r.status !== 200) alert(r.error || 'Das hat nicht geklappt.'); load(); }); };
            mr.appendChild(f); i.focus();
          };
          mr.appendChild(db2); box.appendChild(mb);
        });
        var row = el('div', '', 'row'); box.appendChild(row);
        if (a.code_family) { rows.appendChild(box); return; }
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
      showTab(TAB, !$('st').childNodes.length);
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

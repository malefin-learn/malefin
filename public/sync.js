// Anmeldung per Familiencode und Abgleich zwischen den Geraeten
(function () {
  var code = sessionStorage.getItem('mf-code'), role = sessionStorage.getItem('mf-role');
  var version = Number(sessionStorage.getItem('mf-version') || 0);
  var $ = function (x) { return document.getElementById(x); };
  // "cur" (gerade gewaehltes Kind) bleibt auf dem Geraet und wird nicht geteilt
  var shared = function (json) { if (!json) return undefined; var d = JSON.parse(json); delete d.cur; return d; };
  var base = shared(window.MF_BASE), stale = null, busy = false;

  function api(action, data, c, p) {
    return fetch('/api/app', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: c || code, pw: p || sessionStorage.getItem('mf-pw'), action: action, data: data }) })
      .then(function (r) { return r.json().then(function (j) { j.status = r.status; return j; }); });
  }
  function incoming(state) {
    var cur = ''; try { cur = JSON.parse(localStorage.getItem('malefin-kids')).cur; } catch (e) {}
    sessionStorage.setItem('mf-incoming', state ? JSON.stringify(Object.assign({ cur: cur }, state)) : '');
  }
  function leave() { sessionStorage.clear(); localStorage.removeItem('malefin-kids'); location.reload(); }
  window.logout = leave;

  window.mfImport = function (k) {
    var c = el('div', '', 'card'); c.appendChild(el('h2', 'Fertige Lernkarte einfügen'));
    c.appendChild(el('p', 'Den Text, den du von Claude bekommst, hier einfügen und zuweisen.', 'muted'));
    var t = document.createElement('textarea'); t.className = 'wegt'; c.appendChild(t);
    var m = el('p', '', 'muted');
    c.appendChild(btn('An ' + k.name + ' zuweisen', function () {
      var a, r;
      try { a = JSON.parse(t.value); r = cleanAi(a); } catch (e) { r = null; }
      if (!r || !r.fach || !r.title || !r.wo.length) { m.textContent = 'Der Text ist keine vollständige Lernkarte.'; return; }
      var it = { id: 'u' + Date.now(), seen: false, by: 'Eltern', f: r.fach, t: r.art || 'Themenzettel', title: r.title,
        name: 'Lernkarte', size: 0, ts: new Date().toISOString(), bild: r.bild, aufg: r.aufg,
        text: [r.wo.join(' '), r.merk].concat(r.bsp.map(function (x) { return x.t + ': ' + x.s.join(' '); })).join('\n'),
        ai: { wo: r.wo, merk: r.merk, bsp: r.bsp, st: r.st, kurz: r.kurz } };
      if (a.lese) { var l = cleanLese(a.lese); if (l && l.abs.length) it.lese = l; }
      k.up.unshift(it); save(); t.value = ''; m.textContent = 'Zugewiesen.';
    }));
    c.appendChild(m); return c;
  };

  function pwSet() { return JSON.parse(sessionStorage.getItem('mf-pwset') || '[]'); }
  function keepPwSet(j) { if (j.pwSet) sessionStorage.setItem('mf-pwset', JSON.stringify(j.pwSet)); }
  window.mfPwLine = function (k) {
    return el('div', pwSet().indexOf(k.id) >= 0 ? 'Zugang: Passwort vergeben' : 'Noch kein Passwort (unter Profil vergeben)', 'muted');
  };
  window.mfPw = function (k) {
    var c = el('div', '', 'card'); c.appendChild(el('h2', 'Passwort für ' + k.name));
    c.appendChild(el('p', (pwSet().indexOf(k.id) >= 0 ? 'Es ist schon ein Passwort vergeben. Hier kannst du ein neues setzen.' : 'Noch nicht freigeschaltet.') + ' Mindestens 8 Zeichen, Groß- und Kleinschreibung ist egal.', 'muted'));
    var t = document.createElement('input'); t.type = 'text'; t.maxLength = 40; t.id = 'kpw'; t.autocomplete = 'off'; t.setAttribute('autocapitalize', 'off'); c.appendChild(t);
    var m = el('p', '', 'muted');
    c.appendChild(btn('Passwort speichern', function () {
      m.textContent = 'Einen Moment ...';
      api('setPassword', { kidId: k.id, password: t.value }).then(function (j) {
        if (j.status !== 200) { m.textContent = j.error || 'Das hat nicht geklappt.'; return; }
        keepPwSet({ pwSet: pwSet().filter(function (x) { return x !== k.id; }).concat(k.id) });
        t.value = ''; m.textContent = 'Gespeichert. ' + k.name + ' meldet sich jetzt mit dem Namen "' + k.name + '" und diesem Passwort an.';
      }).catch(function () { m.textContent = 'Keine Verbindung.'; });
    }));
    c.appendChild(m); return c;
  };

  window.mfBook = function (k) {
    var c = el('div', '', 'card'); c.appendChild(el('h2', 'Buch von ' + k.name + ' nachschlagen'));
    c.appendChild(el('p', 'ISBN eingeben (steht hinten auf dem Buch). Malefin sucht im Netz nach Titel und Inhaltsverzeichnis. Den Buchtext selbst gibt es dort nicht.', 'muted'));
    var fs = document.createElement('select'); fs.id = 'bkfach'; k.faecher.forEach(function (f) { fs.add(new Option((FI[f] || '') + ' ' + f, f)); }); c.appendChild(fs);
    var inp = document.createElement('input'); inp.type = 'text'; inp.id = 'bkisbn'; inp.maxLength = 20; inp.placeholder = 'ISBN'; inp.setAttribute('inputmode', 'numeric'); c.appendChild(inp);
    var m = el('p', '', 'muted'); m.setAttribute('role', 'status'); var out = el('div');
    function show(book, fach) {
      out.innerHTML = '';
      out.appendChild(el('p', [book.n, book.v, book.i && 'ISBN ' + book.i].filter(Boolean).join(' · ')));
      if (!book.kap || !book.kap.length) { out.appendChild(el('p', 'Kein Inhaltsverzeichnis gefunden. Fotografieren Sie es oder tippen Sie die Themen unten bei den Stichworten ein.', 'muted')); return; }
      out.appendChild(el('p', 'Welche Kapitel sind gerade dran? Antippen, dann übernehmen.', 'muted'));
      var picked = [], g = el('div', '', 'chips');
      book.kap.forEach(function (t) {
        var b = btn(t, function () { var i = picked.indexOf(t); if (i < 0) picked.push(t); else picked.splice(i, 1); b.className = 'vc' + (i < 0 ? ' act' : ''); }, 'vc');
        g.appendChild(b);
      });
      out.appendChild(g);
      out.appendChild(btn('Für die Lernkarte übernehmen', function () {
        var ta = $('ustich');
        if (!picked.length) { m.textContent = 'Bitte mindestens ein Kapitel antippen.'; return; }
        if (!ta) { m.textContent = 'Bitte zuerst die offene Vorschau abschließen.'; return; }
        var who = $('ustk'), f = $('ufa');
        if (who) { who.value = k.id; who.dispatchEvent(new Event('change')); }
        if (f) { f.value = fach; f.dispatchEvent(new Event('change')); }
        ta.value = (picked.join(', ') + ' (aus dem Buch ' + book.n + ')').slice(0, 300); ta.dispatchEvent(new Event('input'));
        m.textContent = 'Übernommen. Jetzt unten die Lernkarte erstellen.'; ta.scrollIntoView({ block: 'center' });
      }));
      if (/^https:\/\//.test(book.q || '')) { var a = el('a', 'Quelle ansehen', 'muted'); a.href = book.q; a.target = '_blank'; a.rel = 'noopener noreferrer'; var p = el('p'); p.appendChild(a); out.appendChild(p); }
    }
    var go = btn('Inhalte suchen', function () {
      var fach = fs.value, isbn = inp.value.replace(/[^0-9Xx]/g, '');
      if (isbn.length !== 10 && isbn.length !== 13) { m.textContent = 'Eine ISBN hat 10 oder 13 Ziffern.'; return; }
      go.disabled = true; out.innerHTML = ''; m.textContent = 'Malefin sucht das Buch. Das kann eine Minute dauern.';
      api('book', { isbn: isbn, fach: fach, klasse: k.klasse }).then(function (j) {
        go.disabled = false;
        if (j.status !== 200) { m.textContent = j.error || 'Das hat nicht geklappt.'; return; }
        if (!j.titel) { m.textContent = 'Zu dieser ISBN habe ich nichts Verlässliches gefunden.'; return; }
        m.textContent = '';
        var book = B(j.titel, 'Buch'); book.v = j.verlag; book.i = isbn; book.kap = j.kapitel; book.q = j.quelle;
        var list = (k.books[fach] = k.books[fach] || []);
        var at = list.map(function (x) { return x.i; }).indexOf(isbn); if (at < 0) list.push(book); else { book.k = list[at].k; list[at] = book; }
        save(); show(book, fach);
      }).catch(function () { go.disabled = false; m.textContent = 'Keine Verbindung.'; });
    });
    c.appendChild(go); c.appendChild(m);
    Object.keys(k.books || {}).forEach(function (f) {
      (k.books[f] || []).forEach(function (x) { if (x.kap && x.kap.length) c.appendChild(btn((FI[f] || '') + ' ' + x.n, function () { show(x, f); }, 'vc')); });
    });
    c.appendChild(out); return c;
  };

  if (!code) {
    localStorage.removeItem('mf-family');
    var show = function (parent) {
      $('mfcode').hidden = !parent; $('mfpw').hidden = parent; $('mfmsg').textContent = '';
      $('mfother').textContent = parent ? 'Ich bin ein Kind' : 'Ich bin ein Elternteil';
    };
    var go = function () {
      var parent = !$('mfcode').hidden;
      var c = parent ? $('code').value.trim() : '', p = parent ? '' : $('pw').value.trim(), n = $('kname').value.trim();
      if (parent ? !c : !(n && p)) return;
      api('getState', parent ? {} : { name: n }, c, p).then(function (j) {
        if (j.status !== 200) { $('mfmsg').textContent = j.error || 'Das hat nicht geklappt.'; return; }
        localStorage.setItem('mf-mode', j.role);
        sessionStorage.setItem('mf-code', j.session || c); sessionStorage.setItem('mf-role', j.role);
        sessionStorage.setItem('mf-version', j.version);
        if (p) sessionStorage.setItem('mf-pw', p);
        keepPwSet(j); incoming(j.state); location.reload();
      }).catch(function () { $('mfmsg').textContent = 'Keine Verbindung.'; });
    };
    show(localStorage.getItem('mf-mode') === 'eltern');
    $('mfgo').onclick = go;
    $('mfother').onclick = function () { show($('mfcode').hidden); };
    $('code').onkeydown = $('pw').onkeydown = function (e) { if (e.key === 'Enter') go(); };
    return;
  }

  $('mfcode').hidden = true; $('mfpw').hidden = true; $('mfother').hidden = true;
  $('role').value = role === 'eltern' ? 'Elternteil' : 'Schüler/in';
  window.login();

  // Neu laden nur auf einer Startansicht, damit keine Uebung unterbrochen wird
  function idle() {
    var a = document.activeElement;
    if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return false;
    if ($('app').hidden) return true;
    if (role === 'kind') return !$('kind').hidden && $('fokus').hidden;
    return !$('eltern').hidden && EM === 'all' && !EDIT;
  }
  function sync() {
    if (busy) return; busy = true;
    var mine = shared(localStorage.getItem('malefin-kids'));
    var changed = mine !== undefined && mfStable(mine) !== mfStable(base);
    api('getState', { since: version }).then(function (j) {
      if (j.status === 401) return leave();
      if (j.status !== 200) return;
      keepPwSet(j);
      var remoteNew = j.version !== version;
      // Neue Version, aber fuer dieses Geraet nichts geaendert: nicht neu laden
      if (remoteNew && !changed && j.state && mfStable(j.state) === mfStable(base)) {
        version = j.version; sessionStorage.setItem('mf-version', version); return;
      }
      if (!changed) {
        if (remoteNew) stale = { state: j.state, version: j.version };
        return;
      }
      var send = function (server, v) {
        var merged = server ? mfMerge(base, mine, server) : mine;
        return api('putState', { version: v, state: merged }).then(function (p) {
          if (p.status !== 200) return;
          base = mine; try { sessionStorage.setItem('mf-base', JSON.stringify(mine)); } catch (e) { sessionStorage.removeItem('mf-base'); }
          version = p.version; sessionStorage.setItem('mf-version', version);
          stale = mfStable(merged) !== mfStable(mine) ? { state: merged, version: version } : null;
        });
      };
      if (remoteNew) return send(j.state, j.version);
      // Server unveraendert: sein Stand entspricht base oder einem schon zusammengefuehrten Stand
      return api('getState', {}).then(function (f) { return send(f.state, f.version); });
    }).catch(function () {}).then(function () {
      busy = false;
      if (stale && idle()) {
        incoming(stale.state); sessionStorage.setItem('mf-version', stale.version); location.reload();
      }
    });
  }
  setInterval(sync, 4000);
})();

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
    c.appendChild(el('p', (pwSet().indexOf(k.id) >= 0 ? 'Es ist schon ein Passwort vergeben. Hier kannst du ein neues setzen.' : 'Noch nicht freigeschaltet.') + ' Mindestens 6 Zeichen, Groß- und Kleinschreibung ist egal.', 'muted'));
    var t = document.createElement('input'); t.type = 'text'; t.maxLength = 40; t.id = 'kpw'; t.autocomplete = 'off'; t.setAttribute('autocapitalize', 'off'); c.appendChild(t);
    var m = el('p', '', 'muted');
    c.appendChild(btn('Passwort speichern', function () {
      m.textContent = 'Einen Moment ...';
      api('setPassword', { kidId: k.id, password: t.value }).then(function (j) {
        if (j.status !== 200) { m.textContent = j.error || 'Das hat nicht geklappt.'; return; }
        keepPwSet({ pwSet: pwSet().filter(function (x) { return x !== k.id; }).concat(k.id) });
        t.value = ''; m.textContent = 'Gespeichert. ' + k.name + ' kann sich jetzt damit anmelden.';
      }).catch(function () { m.textContent = 'Keine Verbindung.'; });
    }));
    c.appendChild(m); return c;
  };

  if (!code) {
    var family = localStorage.getItem('mf-family');
    var show = function (askPw) {
      $('mfcode').hidden = askPw; $('mfpw').hidden = !askPw; $('mfother').hidden = !askPw; $('mfmsg').textContent = '';
    };
    var go = function () {
      var askPw = !$('mfpw').hidden;
      var c = askPw ? family : $('code').value.trim(), p = askPw ? $('pw').value.trim() : '';
      if (!c || (askPw && !p)) return;
      api('getState', {}, c, p).then(function (j) {
        if (j.status !== 200) { $('mfmsg').textContent = j.error || 'Das hat nicht geklappt.'; return; }
        if (j.needPassword) {
          // Geraet merkt sich den Familiencode, danach reicht das eigene Passwort
          family = c; localStorage.setItem('mf-family', c); show(true);
          if (!j.ready) $('mfmsg').textContent = 'Deine Eltern müssen zuerst ein Passwort für dich vergeben.';
          return;
        }
        sessionStorage.setItem('mf-code', c); sessionStorage.setItem('mf-role', j.role);
        sessionStorage.setItem('mf-version', j.version);
        if (p) sessionStorage.setItem('mf-pw', p);
        keepPwSet(j); incoming(j.state); location.reload();
      }).catch(function () { $('mfmsg').textContent = 'Keine Verbindung.'; });
    };
    show(Boolean(family));
    $('mfgo').onclick = go;
    $('mfother').onclick = function () { show(false); };
    $('code').onkeydown = $('pw').onkeydown = function (e) { if (e.key === 'Enter') go(); };
    return;
  }

  $('mfcode').hidden = true;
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

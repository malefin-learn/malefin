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
    var cur = ''; try { cur = JSON.parse(sessionStorage.getItem('malefin-kids')).cur; } catch (e) {}
    sessionStorage.setItem('mf-incoming', state ? JSON.stringify(Object.assign({ cur: cur }, state)) : '');
  }
  function leave() {
    var c = sessionStorage.getItem('mf-code');
    if (c && c.indexOf('s-') === 0) fetch('/api/app', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: c, action: 'logout', data: {} }) }).catch(function () {});
    sessionStorage.clear(); sessionStorage.removeItem('malefin-kids'); location.reload(); }
  window.logout = leave;

  // Lehrplan-Themen und Treffer vom Server (nur Lesen). Bei Fehlern kommt eine leere Antwort.
  window.mfRlpGet = function (land, fach, klasse, text) {
    return api('rlpThemen', { land: land, fach: fach, klasse: klasse, text: text || '' }).then(function (j) { return j.status === 200 ? j : { themen: [], match: null }; });
  };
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

  // Hinweis auf den Aktionscode des Kontos und die Kinder-Grenze
  window.mfPlan = function () {
    var pl; try { pl = JSON.parse(sessionStorage.getItem('mf-plan') || 'null'); } catch (e) { pl = null; }
    return pl;
  };
  window.mfPlanCard = function () {
    var f = document.createDocumentFragment(), pl = window.mfPlan();
    if (!pl) return f;
    var c = el('div', '', 'card'); c.appendChild(el('h2', 'Dein Gutscheincode'));
    var d = pl.until ? new Date(pl.until + 'T12:00:00').toLocaleDateString('de-DE') : '';
    if (pl.abo) { c.appendChild(el('p', pl.code + ': ' + pl.days + ' Tage je Kind kostenlos, für bis zu ' + pl.maxKids + ' Kinder. Danach 11,90 € im Monat, jederzeit kündbar.', 'muted')); f.appendChild(c); return f; }
    c.appendChild(el('p', pl.code + ': ' + (!pl.until && pl.days ? pl.days + (pl.days === 1 ? ' Tag' : ' Tage') + ' kostenlos, ab dem Anlegen des ersten Kindes,' : pl.until >= '2090' ? 'dauerhaft kostenlos' : 'kostenlos bis ' + d) + ' für bis zu ' + pl.maxKids + ' Kinder.', 'muted'));
    f.appendChild(c); return f;
  };
  // Zweites Elternteil einladen: gleiche Familie, gleiches Dashboard
  window.mfInvite = function () {
    var f = document.createDocumentFragment();
    if (!code || sessionStorage.getItem('mf-role') !== 'eltern') return f;
    var c = el('div', '', 'card'); c.id = 'mfinv'; c.appendChild(el('h2', 'Weiteres Elternteil'));
    var list = el('div', '', ''), m = el('p', '', 'muted');
    var owner = sessionStorage.getItem('mf-owner') !== '0';
    function row(text, label, fn) {
      var r = el('div', '', 'row'); r.style.cssText = 'display:flex;gap:8px;align-items:center;justify-content:space-between;margin:6px 0;flex-wrap:wrap';
      r.appendChild(el('span', text, ''));
      if (fn) r.appendChild(btn(label, fn, 'btn mute'));
      list.appendChild(r);
    }
    var form = el('div', '', '');
    var n = document.createElement('input'); n.type = 'text'; n.maxLength = 60; n.placeholder = 'Name'; n.setAttribute('aria-label', 'Name des zweiten Elternteils'); n.autocomplete = 'off';
    var e = document.createElement('input'); e.type = 'email'; e.maxLength = 120; e.placeholder = 'E-Mail-Adresse'; e.setAttribute('aria-label', 'E-Mail-Adresse des zweiten Elternteils'); e.autocomplete = 'off';
    form.appendChild(n); form.appendChild(e);
    form.appendChild(btn('Weiteres Elternteil einladen', function () {
      if (!n.value.trim() || !e.value.trim()) { m.textContent = 'Bitte gib Name und E-Mail-Adresse ein.'; return; }
      m.textContent = 'Einen Moment ...';
      api('inviteParent', { pname: n.value.trim(), email: e.value.trim() }).then(function (j) {
        if (j.status !== 200) { m.textContent = j.error || 'Das hat nicht geklappt.'; return; }
        n.value = ''; e.value = ''; m.textContent = 'Die Einladung ist unterwegs.'; load(true);
      }).catch(function () { m.textContent = 'Keine Verbindung.'; });
    }));
    function load(keep) {
      api('parentsList', {}).then(function (j) {
        if (j.status !== 200) return;
        list.textContent = '';
        row((j.ownerName || 'Du') + (j.ownerEmail ? ' (' + j.ownerEmail + ')' : '') + ': Hauptkonto');
        j.members.forEach(function (x) { row((x.name || 'Elternteil') + ' (' + x.email + '): verbunden'); });
        j.invites.forEach(function (x) { row(x.name + ' (' + x.email + '): eingeladen, wartet auf Registrierung', 'Zurückziehen', j.owner ? function () {
          api('inviteCancel', { id: x.id }).then(function () { load(); });
        } : null); });
        form.hidden = !j.owner || j.members.length > 0 || j.invites.length >= 3;
        if (!keep) m.textContent = '';
      });
    }
    c.appendChild(el('p', owner ? 'Das zweite Elternteil bekommt eine Einladung per E-Mail und sieht danach dieselben Kinder und denselben Lernstand.' : 'Ihr beide seht dieselben Kinder und denselben Lernstand.', 'muted'));
    c.appendChild(list); c.appendChild(form); c.appendChild(m); load(); window.mfInvRefresh = function () { load(); };
    f.appendChild(c); return f;
  };
  // Elternprofil Einstellungen: Elternteil entfernen, Abo kuendigen, Profil loeschen, Support
  window.mfSettings = function () {
    var f = document.createDocumentFragment();
    if (!code || sessionStorage.getItem('mf-role') !== 'eltern') return f;
    var owner = sessionStorage.getItem('mf-owner') !== '0';
    var c = el('div', '', 'card'); c.id = 'mfset'; c.appendChild(el('h2', 'Elternprofil Einstellungen'));
    var cur = c;
    function sec(title) {
      var d = document.createElement('details'); d.style.cssText = 'border-top:1px solid #e8e2d4;padding:10px 0';
      var sm = document.createElement('summary'); sm.style.cssText = 'cursor:pointer;font-weight:700;font-size:1.05em;list-style:revert';
      sm.textContent = title; d.appendChild(sm); c.appendChild(d); cur = d;
    }
    function row() { var r = el('div', '', 'eacts'); r.style.margin = '6px 0'; return r; }
    // 1. Elternteil entfernen
    sec('Weiteres Elternteil entfernen');
    var pm = el('p', 'Wird geladen ...', 'muted'), pr = row(); cur.appendChild(pm); cur.appendChild(pr);
    if (!owner) pm.textContent = 'Das kann nur das Elternteil, das die Familie angelegt hat.';
    else api('parentsList', {}).then(function (j) {
      if (j.status !== 200) { pm.textContent = ''; return; }
      pr.textContent = '';
      if (!j.members.length) { pm.textContent = 'Es ist kein weiteres Elternteil verbunden.'; return; }
      pm.textContent = 'Das entfernte Elternteil verliert sofort den Zugang zur Familie. Die Kinder und der Lernstand bleiben erhalten.';
      j.members.forEach(function (x) {
        var b = btn('Zugang von ' + (x.name || x.email) + ' entfernen', function () {}, 'btn mute');
        window.arm(b, function () { pm.textContent = 'Einen Moment ...'; api('memberRemove', { id: x.id }).then(function (r) { pm.textContent = r.status === 200 ? 'Der Zugang wurde entfernt.' : (r.error || 'Das hat nicht geklappt.'); if (r.status === 200) pr.textContent = ''; if (window.mfInvRefresh) window.mfInvRefresh(); }).catch(function () { pm.textContent = 'Keine Verbindung.'; }); });
        pr.appendChild(b);
      });
    }).catch(function () { pm.textContent = ''; });
    // 2. Abo kuendigen
    sec('Abo kündigen');
    var bl = bill(), am = el('p', '', 'muted'), ar = row(), n = 0;
    cur.appendChild(am); cur.appendChild(ar);
    if (!bl.on) am.textContent = 'Aktuell läuft kein kostenpflichtiges Abo.';
    else {
      var open = [];
      (typeof KIDS !== 'undefined' ? KIDS : []).forEach(function (k) {
        var e = bl.kids[k.id]; if (!e || (e.st !== 'trialing' && e.st !== 'active')) return;
        if (e.cancel) ar.appendChild(el('p', k.name + ': ' + billText(k) + '.', 'muted')); else open.push(k);
      });
      n = open.length;
      if (n) {
        var sel = document.createElement('select'); sel.setAttribute('aria-label', 'Für welches Kind soll das Abo gekündigt werden?');
        open.forEach(function (k) { var o = document.createElement('option'); o.value = k.id; o.textContent = k.name; sel.appendChild(o); });
        var holder = el('span', '', ''), pick = function () {
          holder.textContent = '';
          var k = open.filter(function (x) { return x.id === sel.value; })[0];
          var b = btn('Abo von ' + k.name + ' kündigen', function () {}, 'btn mute');
          window.arm(b, function () { api('billCancel', { kidId: k.id }).then(function (j) { if (j.error) { am.textContent = j.error; return; } keepBill(j); if (window.eRender) eRender(); }).catch(function () { am.textContent = 'Keine Verbindung.'; }); });
          holder.appendChild(b);
        };
        sel.onchange = pick; pick();
        if (open.length > 1) { cur.appendChild(el('p', 'Für welches Kind soll das Abo gekündigt werden?', 'muted')); cur.appendChild(sel); }
        cur.appendChild(holder);
      }
      am.textContent = n ? 'Sie können jederzeit kündigen. Der laufende Monat bleibt nutzbar.' : 'Aktuell läuft kein kostenpflichtiges Abo.';
    }
    // 3. Gesamtes Profil loeschen
    sec('Gesamtes Profil löschen');
    if (!owner || code.indexOf('s-') !== 0) cur.appendChild(el('p', 'Das kann nur das Elternteil, das die Familie angelegt hat.', 'muted'));
    else {
      cur.appendChild(el('p', 'Löscht Ihr Konto, alle Kinder und alle Lerndaten endgültig. Das geht nicht rückgängig. Laufende Abos enden damit, es wird nichts mehr abgebucht. Der bereits bezahlte laufende Monat wird nicht erstattet. Zur Bestätigung tippen Sie LÖSCHEN.', 'muted'));
      var t = document.createElement('input'); t.type = 'text'; t.autocomplete = 'off'; t.setAttribute('aria-label', 'Zur Bestätigung LÖSCHEN eintippen'); cur.appendChild(t);
      var m = el('p', '', 'muted');
      cur.appendChild(btn('Konto endgültig löschen', function () {
        if (t.value.trim() !== 'LÖSCHEN') { m.textContent = 'Bitte tippen Sie genau LÖSCHEN.'; return; }
        m.textContent = 'Einen Moment ...';
        api('deleteAccount', { confirm: 'LÖSCHEN' }).then(function (j) {
          if (j.status !== 200) { m.textContent = j.error || 'Das hat nicht geklappt.'; return; }
          sessionStorage.clear(); sessionStorage.removeItem('malefin-kids'); location.reload();
        }).catch(function () { m.textContent = 'Keine Verbindung.'; });
      }, 'btn mute'));
      cur.appendChild(m);
    }
    // 4. Support
    sec('Kontakt zum Support');
    cur.appendChild(el('p', 'Fragen, Probleme oder Wünsche? Wir helfen gern.', 'muted'));
    var a = document.createElement('a'); a.href = 'mailto:kontakt@malefin.de?subject=Malefin%20Support'; a.className = 'btn'; a.textContent = 'Support per E-Mail kontaktieren'; a.style.display = 'inline-block'; a.style.textDecoration = 'none';
    cur.appendChild(a);
    f.appendChild(c); return f;
  };


  // ---- Abo je Kind (Stripe) ----
  function bill() { try { return JSON.parse(sessionStorage.getItem('mf-bill') || 'null') || { on: false, kids: {} }; } catch (e) { return { on: false, kids: {} }; } }
  function keepBill(j) { if (j && j.bill) sessionStorage.setItem('mf-bill', JSON.stringify(j.bill)); }
  function dl(iso) { return iso ? new Date(iso).toLocaleDateString('de-DE') : ''; }
  function billText(k) {
    var b = bill(); if (!b.on) return ''; var e = b.kids[k.id]; if (!e) return '';
    if (e.st === 'pending') return 'Noch nicht freigeschaltet';
    if (e.st === 'promo') return (e.end && new Date(e.end).getFullYear() >= 2090) ? 'Gutschein, dauerhaft kostenlos' : 'Gutschein, kostenlos bis ' + dl(e.end);
    if (e.st === 'trialing') return e.cancel ? 'Gekündigt, nutzbar bis ' + dl(e.end) : 'Kostenlos testen bis ' + dl(e.trial || e.end);
    if (e.st === 'active') return e.cancel ? 'Gekündigt, nutzbar bis ' + dl(e.end) : 'Abo aktiv, nächste Zahlung am ' + dl(e.end);
    if (e.st === 'past_due') return 'Zahlung fehlgeschlagen, bitte Zahlungsart prüfen';
    return 'Abo beendet';
  }
  window.mfBillLine = function (k) { var t = billText(k); return t ? el('div', t, 'muted') : document.createDocumentFragment(); };
  // Gutschein mit Abo danach: vor der Bezahlseite klar sagen, was kostenlos ist und ab wann gezahlt wird
  function aboSchritt(bx, code, tage, weiter, zu) {
    bx.textContent = '';
    bx.appendChild(el('h2', tage + ' Tage kostenlos')); bx.firstChild.style.marginTop = '0';
    var o = el('div', '', 'bopt'); o.appendChild(el('b', 'Gutscheincode ' + code));
    o.appendChild(el('p', 'Die ersten ' + tage + ' Tage kosten nichts. Ab Tag ' + (tage + 1) + ' läuft das Abo automatisch für 11,90 € im Monat weiter. Sie können jederzeit kündigen. Wer in den ersten ' + tage + ' Tagen kündigt, zahlt nichts.', 'muted'));
    o.appendChild(el('p', 'Die Zahlungsdaten geben Sie jetzt sicher bei Stripe ein.', 'muted'));
    var m = el('p', '', 'muted'); m.setAttribute('role', 'status');
    var w = btn('Weiter zu den Zahlungsdaten', function () { weiter(m); }); o.appendChild(w); bx.appendChild(o); bx.appendChild(m);
    var cn = btn('Abbrechen', zu, 'btn mute'); cn.style.marginTop = '10px'; bx.appendChild(cn); try { w.focus(); } catch (e) {}
  }
  function aboVor(inp) { var pl = window.mfPlan && window.mfPlan(); if (pl && pl.abo) inp.value = pl.code; else if (!pl && window.mfAktionCode && window.mfAktionCode() && (window.KIDS || []).filter(function (k) { return !(window.isPh && window.isPh(k)); }).length < 2) inp.value = window.mfAktionCode(); }
  window.mfBillGo = function (kidId, msg, tries, code) {
    tries = tries || 0;
    if (msg) msg.textContent = 'Einen Moment, Sie werden zur Zahlung weitergeleitet ...';
    api('billStart', code ? { kidId: kidId, code: code } : { kidId: kidId }).then(function (j) {
      if (j.url) { location.href = j.url; return; }
      if (j.wait && tries < 15) { setTimeout(function () { window.mfBillGo(kidId, msg, tries + 1, code); }, 1500); return; }
      if (j.free || j.already) { if (msg) msg.textContent = j.free ? 'Für dieses Kind ist keine Zahlung nötig.' : 'Für dieses Kind läuft schon ein Abo.'; refreshBill(true); return; }
      if (msg) msg.textContent = j.error || 'Die Zahlung konnte nicht gestartet werden. Bitte versuchen Sie es im Profil des Kindes noch einmal.';
    }).catch(function () { if (msg) msg.textContent = 'Keine Verbindung.'; });
  };

  // Auswahl beim Anlegen eines Kindes: kostenpflichtig oder Gutscheincode
  window.mfBillAsk = function (k, tries) {
    tries = tries || 0;
    api('billStart', { kidId: k.id, probe: true }).then(function (j) {
      if (j.wait && tries < 15) { setTimeout(function () { window.mfBillAsk(k, tries + 1); }, 1500); return; }
      if (j.bill) { keepBill({ bill: j.bill }); try { if (window.eRender) eRender(); } catch (e) {} }
      if (j.pending) window.mfBillChoose(k);
    }).catch(function () {});
  };
  window.mfBillChoose = function (k) {
    var ov = el('div', '', 'demov'), bx = el('div', '', 'demob');
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Kind freischalten');
    function close() { document.removeEventListener('keydown', kd); if (ov.parentNode) ov.parentNode.removeChild(ov); }
    function kd(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', kd);
    bx.appendChild(el('h2', 'Wie möchten Sie ' + k.name + ' freischalten?')); bx.firstChild.style.marginTop = '0';
    var m = el('p', '', 'muted'); m.setAttribute('role', 'status');
    var pay = el('div', '', 'bopt');
    pay.appendChild(el('b', 'Kostenpflichtig'));
    pay.appendChild(el('p', '11,90 € im Monat. Die ersten 5 Tage sind kostenlos. Jederzeit kündbar.', 'muted'));
    pay.appendChild(btn('Weiter zur Zahlung', function () { close(); window.mfBillGo(k.id, document.getElementById('emsg')); }));
    bx.appendChild(pay); bx.appendChild(el('div', 'oder', 'bor'));
    var gc = el('div', '', 'bopt');
    gc.appendChild(el('b', 'Gutscheincode'));
    var lab = el('label', 'Ihr Gutscheincode'); lab.setAttribute('for', 'bgc'); gc.appendChild(lab);
    var inp = document.createElement('input'); inp.type = 'text'; inp.id = 'bgc'; inp.maxLength = 40; inp.autocomplete = 'off'; inp.autocapitalize = 'characters'; aboVor(inp); gc.appendChild(inp);
    gc.appendChild(btn('Code einlösen', function () {
      if (!inp.value.trim()) { m.textContent = 'Bitte geben Sie einen Gutscheincode ein.'; return; }
      m.textContent = 'Einen Moment ...';
      api('billCode', { kidId: k.id, code: inp.value }).then(function (j) {
        if (j.status === 200 && j.abo) { var ac = inp.value.trim().toUpperCase(); aboSchritt(bx, ac, j.days, function (mm) { window.mfBillGo(k.id, mm, 0, ac); }, close); return; }
        if (j.status !== 200 || !j.bill) { m.textContent = j.error || 'Der Code konnte nicht eingelöst werden.'; return; }
        keepBill(j); close(); try { if (window.eRender) eRender(); } catch (e) {}
      }).catch(function () { m.textContent = 'Keine Verbindung.'; });
    }, 'btn mute'));
    bx.appendChild(gc); bx.appendChild(m);
    var later = btn('Später entscheiden', close, 'btn mute'); later.style.marginTop = '10px'; bx.appendChild(later);
    bx.appendChild(el('p', 'Ohne Freischaltung kann ' + k.name + ' sich noch nicht anmelden. Sie finden die Auswahl jederzeit im Profil des Kindes.', 'muted'));
    ov.appendChild(bx); document.body.appendChild(ov); try { inp.focus(); } catch (e) {}
  };
  // Vor dem Formular: Zahlung oder Gutscheincode klären (damit niemand erst alles ausfüllt)
  window.mfBillSlot = null;
  window.mfBillNeed = function (n) {
    if (!bill().on) return false;
    var pl = window.mfPlan && window.mfPlan(), today = new Date().toISOString().slice(0, 10);
    var free = pl && !pl.abo && (pl.until ? pl.until >= today : pl.days) && n < (pl.maxKids || 0);
    if (!free) { var cs = ''; try { cs = localStorage.getItem('mf-slotcs') || ''; } catch (e) {} if (cs) { window.mfBillSlot = { mode: 'slot', cs: cs }; return false; } }
    return !free;
  };
  window.mfBillPre = function (done) {
    var ov = el('div', '', 'demov'), bx = el('div', '', 'demob');
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Kind freischalten');
    function close() { document.removeEventListener('keydown', kd); if (ov.parentNode) ov.parentNode.removeChild(ov); }
    function kd(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', kd);
    bx.appendChild(el('h2', 'Wie möchten Sie das Kind freischalten?')); bx.firstChild.style.marginTop = '0';
    var m = el('p', '', 'muted'); m.setAttribute('role', 'status');
    var pay = el('div', '', 'bopt');
    pay.appendChild(el('b', 'Kostenpflichtig'));
    pay.appendChild(el('p', '11,90 € im Monat. Die ersten 5 Tage sind kostenlos. Jederzeit kündbar. Sie zahlen zuerst bei Stripe und legen danach das Kind an.', 'muted'));
    pay.appendChild(btn('Jetzt zahlen und Kind anlegen', function () { m.textContent = 'Einen Moment, Sie werden zur Zahlung weitergeleitet ...'; api('billSlotStart', {}).then(function (j) { if (j.url) { location.href = j.url; return; } m.textContent = j.error || 'Die Zahlung konnte nicht gestartet werden.'; }).catch(function () { m.textContent = 'Keine Verbindung.'; }); }));
    bx.appendChild(pay); bx.appendChild(el('div', 'oder', 'bor'));
    var gc = el('div', '', 'bopt');
    gc.appendChild(el('b', 'Gutscheincode'));
    var lab = el('label', 'Ihr Gutscheincode'); lab.setAttribute('for', 'bgc'); gc.appendChild(lab);
    var inp = document.createElement('input'); inp.type = 'text'; inp.id = 'bgc'; inp.maxLength = 40; inp.autocomplete = 'off'; inp.autocapitalize = 'characters'; aboVor(inp); gc.appendChild(inp);
    gc.appendChild(btn('Code prüfen und weiter', function () {
      if (!inp.value.trim()) { m.textContent = 'Bitte geben Sie einen Gutscheincode ein.'; return; }
      m.textContent = 'Einen Moment ...';
      api('billCodeCheck', { code: inp.value }).then(function (j) {
        if (j.status !== 200 || !j.ok) { m.textContent = j.error || 'Der Code konnte nicht geprüft werden.'; return; }
        if (j.abo) { var ac = inp.value.trim().toUpperCase(); aboSchritt(bx, ac, j.days, function (mm) { mm.textContent = 'Einen Moment, Sie werden zu Stripe weitergeleitet ...'; api('billSlotStart', { code: ac }).then(function (x) { if (x.url) { location.href = x.url; return; } mm.textContent = x.error || 'Die Zahlung konnte nicht gestartet werden.'; }).catch(function () { mm.textContent = 'Keine Verbindung.'; }); }, close); return; }
        window.mfBillSlot = { mode: 'code', code: inp.value.trim() }; close(); done();
      }).catch(function () { m.textContent = 'Keine Verbindung.'; });
    }, 'btn mute'));
    bx.appendChild(gc); bx.appendChild(m);
    var cn = btn('Abbrechen', close, 'btn mute'); cn.style.marginTop = '10px'; bx.appendChild(cn);
    ov.appendChild(bx); document.body.appendChild(ov); try { inp.focus(); } catch (e) {}
  };
  // Eine früher bezahlte Zahlung vor dem Formular prüfen, sonst wieder zur Auswahl
  window.mfBillVerify = function (done) {
    var sl = window.mfBillSlot;
    api('billSlotCheck', { cs: sl.cs }).then(function (j) {
      if (j.status === 200 && j.ok) { done(); return; }
      try { localStorage.removeItem('mf-slotcs'); } catch (e) {}
      window.mfBillSlot = null; window.mfBillPre(done);
    }).catch(function () { try { localStorage.removeItem('mf-slotcs'); } catch (e) {} window.mfBillSlot = null; window.mfBillPre(done); });
  };
  // Nach dem Anlegen: Wahl von vorhin auf das neue Kind anwenden
  window.mfBillApply = function (k, tries) {
    var sl = window.mfBillSlot; tries = tries || 0;
    if (!sl) { window.mfBillAsk(k); return; }
    if (sl.mode === 'slot') {
      api('billSlotUse', { kidId: k.id, cs: sl.cs }).then(function (j) {
        if (j.wait && tries < 15) { setTimeout(function () { window.mfBillApply(k, tries + 1); }, 1500); return; }
        window.mfBillSlot = null;
        if (j.status === 200 && j.bill) { try { localStorage.removeItem('mf-slotcs'); } catch (e) {} keepBill(j); try { if (window.eRender) eRender(); } catch (e) {} return; }
        try { localStorage.removeItem('mf-slotcs'); } catch (e) {}
        window.mfBillChoose(k);
      }).catch(function () { window.mfBillSlot = null; window.mfBillChoose(k); });
      return;
    }
    api('billCode', { kidId: k.id, code: sl.code }).then(function (j) {
      if (j.wait && tries < 15) { setTimeout(function () { window.mfBillApply(k, tries + 1); }, 1500); return; }
      window.mfBillSlot = null;
      if (j.status !== 200 && !j.bill && !j.free) { window.mfBillChoose(k); return; }
      if (j.bill) { keepBill(j); } try { if (window.eRender) eRender(); } catch (e) {}
    }).catch(function () { window.mfBillSlot = null; window.mfBillChoose(k); });
  };
  window.mfBillOn = function () { return bill().on; };
  window.mfTestCap = function () { var b = bill(); return b.test ? (b.cap || 0) : 0; };
  window.mfBillCard = function (k) {
    var f = document.createDocumentFragment(), b = bill(), e = b.kids[k.id];
    if (!b.on || !e) return f;
    var c = el('div', '', 'card'); c.appendChild(el('h2', 'Abo von ' + k.name)); c.firstChild.style.marginTop = '0';
    c.appendChild(el('p', billText(k) + '.', 'muted'));
    c.appendChild(el('p', e.st === 'promo' ? (e.end && new Date(e.end).getFullYear() >= 2090 ? 'Mit Ihrem Gutschein ist die Nutzung dauerhaft kostenlos.' : 'Mit Gutschein ist die Nutzung bis zum genannten Datum kostenlos. Danach kostet es 11,90 € im Monat, die Zahlung stellen Sie dann hier ein.') : '11,90 € pro Monat. Die ersten ' + (e.days || 5) + ' Tage sind kostenlos. Sie können jederzeit kündigen, der laufende Monat wird noch bezahlt.', 'muted'));
    var m = el('p', '', 'muted'); m.setAttribute('role', 'status');
    var r = el('div', '', 'eacts');
    if (e.st === 'pending' || e.st === 'promo') { r.appendChild(btn(e.st === 'promo' ? 'Jetzt kostenpflichtig weiter' : 'Kostenpflichtig freischalten', function () { window.mfBillGo(k.id, m); })); if (e.st === 'pending') r.appendChild(btn('Gutscheincode eingeben', function () { window.mfBillChoose(k); }, 'btn mute')); }
    else if (e.st === 'past_due') r.appendChild(btn('Zahlungsart prüfen', function () { m.textContent = 'Bitte prüfen Sie die Zahlungsart in der E-Mail von Stripe. Bei Fragen: kontakt@malefin.de.'; }, 'btn mute'));
    else if (e.st === 'trialing' || e.st === 'active') {
      if (e.cancel) r.appendChild(btn('Kündigung zurücknehmen', function () { api('billResume', { kidId: k.id }).then(function (j) { keepBill(j); if (window.eRender) eRender(); }); }, 'btn mute'));
      else { var kb = btn('Abo kündigen', function () {}, 'btn mute'); window.arm(kb, function () { api('billCancel', { kidId: k.id }).then(function (j) { if (j.error) { m.textContent = j.error; return; } keepBill(j); if (window.eRender) eRender(); }).catch(function () { m.textContent = 'Keine Verbindung.'; }); }); r.appendChild(kb); }
    }
    if (e.st === 'trialing' || e.st === 'active') { var vw = el('p', '', 'muted'), va = document.createElement('a'); va.href = '/widerrufen.html'; va.textContent = 'Vertrag für ' + k.name + ' widerrufen'; va.onclick = function () { try { sessionStorage.setItem('mf-vertragkind', k.name); } catch (x) {} }; vw.appendChild(va); vw.appendChild(document.createTextNode(' (innerhalb von 14 Tagen nach Abschluss)')); c.appendChild(r); c.appendChild(m); c.appendChild(vw); f.appendChild(c); return f; }
    c.appendChild(r); c.appendChild(m); f.appendChild(c); return f;
  };
  function refreshBill(force) {
    if (role !== 'eltern') return;
    api('billSync', { force: Boolean(force) }).then(function (j) { if (j.status === 200) { keepBill(j); try { if (window.eRender && $('eltern') && !$('eltern').hidden && !window.EDIT) eRender(); } catch (e) {} } }).catch(function () {});
  }
  function pwSet() { return JSON.parse(sessionStorage.getItem('mf-pwset') || '[]'); }
  function keepPwSet(j) { if (j.pwSet) sessionStorage.setItem('mf-pwset', JSON.stringify(j.pwSet)); if (j.pwLocked) sessionStorage.setItem('mf-pwlock', JSON.stringify(j.pwLocked)); }
  function pwLocked() { try { return JSON.parse(sessionStorage.getItem('mf-pwlock') || '[]'); } catch (e) { return []; } }
  window.mfPwLine = function (k) {
    if (pwLocked().indexOf(k.id) >= 0) { var w = el('div', 'Gesperrt: Das Passwort wurde dreimal falsch eingegeben. Bitte unter Profil ein neues Passwort vergeben.', 'muted'); w.style.color = '#b3261e'; w.style.fontWeight = '600'; return w; }
    return el('div', pwSet().indexOf(k.id) >= 0 ? 'Zugang: Passwort vergeben' : 'Noch kein Passwort (unter Profil vergeben)', 'muted');
  };
  // Passwort gleich beim Anlegen eines Kindes setzen (das Profil muss dafuer erst auf dem Server sein, daher Wiederholungen)
  window.mfKidPw = function (kidId, pw, cb) {
    var tries = 0;
    (function go() {
      api('setPassword', { kidId: kidId, password: pw }).then(function (j) {
        if (j.status === 200) {
          keepPwSet({ pwSet: pwSet().filter(function (x) { return x !== kidId; }).concat(kidId), pwLocked: pwLocked().filter(function (x) { return x !== kidId; }) });
          cb(true); return;
        }
        if (j.status === 409 && ++tries < 12) { setTimeout(go, 1500); return; }
        cb(false, j.error || 'Das hat nicht geklappt.');
      }).catch(function () { cb(false, 'Keine Verbindung.'); });
    })();
  };
  window.mfPw = function (k) {
    var c = el('div', '', 'card'); c.appendChild(el('h2', 'Passwort für ' + k.name));
    if (pwLocked().indexOf(k.id) >= 0) { var lk = el('p', 'Dieses Profil ist gesperrt, weil das Passwort dreimal falsch eingegeben wurde. Bitte vergeben Sie ein neues Passwort. Danach kann ' + k.name + ' sich wieder anmelden.', 'muted'); lk.style.color = '#b3261e'; lk.style.fontWeight = '600'; c.appendChild(lk); }
    c.appendChild(el('p', (pwSet().indexOf(k.id) >= 0 ? 'Es ist schon ein Passwort vergeben. Hier können Sie ein neues setzen.' : 'Noch nicht freigeschaltet.') + ' Mindestens 8 Zeichen, Groß- und Kleinschreibung ist egal.', 'muted'));
    var t = document.createElement('input'); t.type = 'text'; t.maxLength = 40; t.id = 'kpw'; t.autocomplete = 'off'; t.setAttribute('autocapitalize', 'off'); c.appendChild(t);
    var m = el('p', '', 'muted');
    c.appendChild(btn('Passwort speichern', function () {
      m.textContent = 'Einen Moment ...';
      api('setPassword', { kidId: k.id, password: t.value }).then(function (j) {
        if (j.status !== 200) { m.textContent = j.error || 'Das hat nicht geklappt.'; return; }
        keepPwSet({ pwSet: pwSet().filter(function (x) { return x !== k.id; }).concat(k.id), pwLocked: pwLocked().filter(function (x) { return x !== k.id; }) });
        t.value = ''; m.textContent = 'Gespeichert. ' + k.name + ' meldet sich jetzt mit dem Namen "' + k.name + '" und diesem Passwort an.';
      }).catch(function () { m.textContent = 'Keine Verbindung.'; });
    }));
    c.appendChild(m); return c;
  };

  // Nach der Anmeldung (Familiencode, E-Mail oder Registrierung) den Stand uebernehmen
  function enter(j, c, p) {
    localStorage.setItem('mf-mode', j.role);
    sessionStorage.setItem('mf-code', j.session || c); sessionStorage.setItem('mf-role', j.role);
    sessionStorage.setItem('mf-version', j.version);
    if (p) sessionStorage.setItem('mf-pw', p);
    if (j.plan) sessionStorage.setItem('mf-plan', JSON.stringify(j.plan)); else sessionStorage.removeItem('mf-plan');
    sessionStorage.setItem('mf-owner', j.owner === false ? '0' : '1');
    keepPwSet(j); keepBill(j); incoming(j.state); location.reload();
  }
  window.mfEnter = enter;

  if (!code) {
    localStorage.removeItem('mf-family');
    var mode = 'kid';
    // kid = Kind mit Name und Passwort, mail = Eltern mit E-Mail, code = Eltern mit Familiencode
    // Familiencode-Anmeldung ist nur ueber www.malefin.de/?familiencode sichtbar (wird nicht gemerkt)
    var fcOk = function () {
      return /[?&]familiencode\b/.test(location.search);
    };
    var show = function (m) {
      mode = m; localStorage.setItem('mf-pm', m === 'code' ? 'code' : 'mail');
      $('mfcode').hidden = m !== 'code'; $('mfmail').hidden = m !== 'mail'; $('mfpw').hidden = m !== 'kid'; $('mfmsg').textContent = '';
      $('mfmode').hidden = m === 'kid' || (m === 'mail' && !fcOk()); $('mfmode').textContent = m === 'code' ? 'Mit E-Mail anmelden' : 'Mit Familiencode anmelden';
      $('mfother').textContent = m === 'kid' ? 'Ich bin ein Elternteil' : 'Ich bin ein Kind';
    };
    var go = function () {
      var res = function (j, c, p) {
        if (j.status !== 200) { $('mfmsg').textContent = j.error || 'Das hat nicht geklappt.'; return; }
        enter(j, c, p);
      };
      var fail = function () { $('mfmsg').textContent = 'Keine Verbindung.'; };
      if (mode === 'mail') {
        var em = $('lmail').value.trim(), pw = $('lpw').value;
        if (!em || !pw) return;
        return api('login', { email: em, password: pw }, '', '').then(function (j) { res(j, '', ''); }).catch(fail);
      }
      var parent = mode === 'code';
      var c = parent ? $('code').value.trim() : '', p = parent ? '' : $('pw').value.trim(), n = $('kname').value.trim();
      if (parent ? !c : !(n && p)) return;
      api('getState', parent ? {} : { name: n }, c, p).then(function (j) { res(j, c, p); }).catch(fail);
    };
    show(localStorage.getItem('mf-mode') === 'kind' ? 'kid' : (/[?&]familiencode\b/.test(location.search) ? (localStorage.getItem('mf-pm') || 'mail') : 'mail'));
    $('mfgo').onclick = go;
    $('mfother').onclick = function () { show(mode === 'kid' ? (fcOk() ? localStorage.getItem('mf-pm') || 'mail' : 'mail') : 'kid'); };
    $('mfmode').onclick = function () { show(mode === 'code' ? 'mail' : 'code'); };
    $('mfforgot').onclick = function () {
      var em = $('lmail').value.trim();
      if (!em) { $('mfmsg').textContent = 'Bitte gib oben deine E-Mail-Adresse ein.'; return; }
      $('mfmsg').textContent = 'Einen Moment ...';
      api('forgot', { email: em }, '', '').then(function (j) {
        $('mfmsg').textContent = j.status === 200 ? 'Wenn es ein Konto gibt, haben wir dir eine E-Mail mit einem Link geschickt.' : (j.error || 'Das hat nicht geklappt.');
      }).catch(function () { $('mfmsg').textContent = 'Keine Verbindung.'; });
    };
    $('code').onkeydown = $('pw').onkeydown = $('lpw').onkeydown = function (e) { if (e.key === 'Enter') go(); };
    return;
  }

  $('mfcode').hidden = true; $('mfmail').hidden = true; $('mfpw').hidden = true; $('mfother').hidden = true; $('mfmode').hidden = true;
  $('role').value = role === 'eltern' ? 'Elternteil' : 'Schüler/in';
  window.login();
  if (role === 'eltern' && /[?&]bill=slot/.test(location.search)) {
    var mcs = (location.search.match(/[?&]cs=([A-Za-z0-9_]+)/) || [])[1] || '';
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    var tryOpen = function (n) {
      if (!window.eRender || !window.KIDS) { if (n < 20) setTimeout(function () { tryOpen(n + 1); }, 500); return; }
      api('billSlotCheck', { cs: mcs }).then(function (j) {
        if (j.status === 200 && j.ok) {
          try { localStorage.setItem('mf-slotcs', mcs); } catch (e) {}
          window.mfBillSlot = { mode: 'slot', cs: mcs };
          try { window.EDIT = 'new'; window.EMSG = 'Das hat geklappt. Legen Sie jetzt das Kind an.'; eRender(); } catch (e) {}
        } else { try { window.EMSG = j.used ? 'Diese Zahlung ist schon für ein Kind verwendet.' : 'Die Zahlung wurde nicht abgeschlossen.'; eRender(); } catch (e) {} }
      }).catch(function () {});
    };
    setTimeout(function () { tryOpen(0); }, 1500);
  }
  if (role === 'eltern') { var back = /[?&]bill=(ok|cancel)/.test(location.search); setTimeout(function () { refreshBill(back); }, 1200); if (back) { try { history.replaceState(null, '', location.pathname); } catch (e) {} } }

  // Neu laden nur auf einer Startansicht, damit keine Uebung unterbrochen wird
  function idle() {
    var a = document.activeElement;
    if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return false;
    if ($('app').hidden) return true;
    if (role === 'kind') return !$('kind').hidden && $('fokus').hidden;
    return !$('eltern').hidden && EM === 'all' && !EDIT;
  }
  function leerKind(k) { return k.id === 'k1' && k.name === 'Mein Kind' && !(k.up || []).some(function (u) { return !u.builtin; }); }
  function sync() {
    if (busy) return; busy = true;
    var mine = shared(sessionStorage.getItem('malefin-kids'));
    var changed = mine !== undefined && mfStable(mine) !== mfStable(base);
    api('getState', { since: version }).then(function (j) {
      if (j.status === 401 || j.status === 423) return leave();
      if (j.status !== 200) return;
      keepPwSet(j); keepBill(j);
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
        // Der leere Platzhalter ersetzt niemals echte Kinder
        if (server && server.kids && server.kids.some(function (k) { return !leerKind(k); }) && mine.kids.every(leerKind)) { stale = { state: server, version: v }; return; }
        var merged = server ? mfMerge(base, mine, server) : mine;
        var weg = []; try { weg = JSON.parse(sessionStorage.getItem('mf-weg') || '[]'); } catch (e) {}
        return api('putState', { version: v, state: merged, weg: weg }).then(function (p) {
          if (p.status !== 200) return;
          sessionStorage.removeItem('mf-weg');
          base = mine; try { sessionStorage.setItem('mf-base', JSON.stringify(mine)); } catch (e) { sessionStorage.removeItem('mf-base'); }
          version = p.version; sessionStorage.setItem('mf-version', version);
          stale = p.state ? { state: p.state, version: version } : mfStable(merged) !== mfStable(mine) ? { state: merged, version: version } : null;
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

  // Kinder werden nach 10 Minuten ohne Aktivitaet abgemeldet (wichtig bei geteilten Geraeten).
  // Aktivitaet sind Tippen, Tasten, Scrollen, Maus und Sprachausgabe. Eine Minute vorher kommt eine Rueckfrage.
  if (role === 'kind' && code) {
    var IDLE_MS = 10 * 60 * 1000, WARN_MS = 60 * 1000, last = Date.now(), bar = null;
    var touch = function () { last = Date.now(); if (bar) { bar.remove(); bar = null; } };
    ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'touchmove', 'scroll'].forEach(function (ev) { document.addEventListener(ev, function () { if (!bar) last = Date.now(); }, { capture: true, passive: true }); });
    var out = function () {
      sync();
      var n = 0, iv = setInterval(function () { if (!busy || ++n > 12) { clearInterval(iv); leave(); } }, 300);
    };
    var tick = function () {
      try { if (window.speechSynthesis && window.speechSynthesis.speaking) { if (!bar) last = Date.now(); } } catch (e) {}
      var idleFor = Date.now() - last;
      if (idleFor >= IDLE_MS) return out();
      if (idleFor >= IDLE_MS - WARN_MS && !bar) {
        bar = document.createElement('div');
        bar.setAttribute('role', 'alertdialog');
        bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;background:#14264d;color:#fffdf8;border-radius:18px;padding:16px 18px;box-shadow:0 10px 30px rgba(0,0,0,.35);display:flex;gap:14px;align-items:center;flex-wrap:wrap;font-size:17px;line-height:1.4';
        var tx = document.createElement('span'); tx.style.flex = '1 1 240px'; tx.textContent = 'Bist du noch da? Gleich melden wir dich ab, damit niemand anderes an dein Profil kommt.'; bar.appendChild(tx);
        var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Ja, ich bin da'; b.style.cssText = 'background:#f0c96a;color:#14264d;border:0;border-radius:999px;padding:12px 22px;font-weight:700;font-size:17px;cursor:pointer';
        b.onclick = function () { touch(); }; bar.appendChild(b); document.body.appendChild(bar);
      }
    };
    setInterval(tick, 10000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
  }
})();

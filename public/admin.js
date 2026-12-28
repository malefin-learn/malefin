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
  var FQ = '', FS = 'alle';
  function ago(iso) { if (!iso) return 'noch nie'; var m = Math.round((Date.now() - new Date(iso).getTime()) / 60000); if (m < 2) return 'gerade eben'; if (m < 60) return 'vor ' + m + ' Min.'; var h = Math.round(m / 60); if (h < 24) return 'vor ' + h + (h === 1 ? ' Stunde' : ' Stunden'); var d = Math.round(h / 24); return 'vor ' + d + (d === 1 ? ' Tag' : ' Tagen'); }
  function fmt(x) { return x ? new Date(x).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) : 'noch nie'; }
  function fday(x) { return x ? new Date(x + 'T12:00:00').toLocaleDateString('de-DE') : '-'; }
  function showLogin(msg) { $('login').hidden = false; $('list').hidden = true; $('out').hidden = true; $('lm').textContent = msg || ''; }

  var TAB = sessionStorage.getItem('mf-admin-tab') || 'rows';
  function kpi(v, l) { var d = el('div', '', 'kpi'); d.appendChild(el('b', String(v))); d.appendChild(el('span', l)); return d; }
  function drawStats(j) {
    var b = $('st'); b.textContent = ''; b.appendChild(el('h2', 'Statistik'));
    b.appendChild(el('p', 'Nur Zahlen, keine Namen von Kindern. Stand: ' + fmt(new Date().toISOString()) + '.', 'muted'));
    var k = j.konten, g = el('div', '', 'kpis');
    [[k.gesamt, 'Konten gesamt'], [k.heute, 'neu heute'], [k.tage7, 'neu in 7 Tagen'], [k.tage30, 'neu in 30 Tagen'], [k.aktiv7, 'angemeldet in 7 Tagen'], [k.gesperrt, 'gesperrt']].forEach(function (x) { g.appendChild(kpi(x[0], x[1])); });
    b.appendChild(g);
    if (j.umsatz) {
      var u = j.umsatz, euro = function (c) { return (c / 100).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' }); };
      b.appendChild(el('h3', 'Umsatz der Abos'));
      if (u.fehler) b.appendChild(el('div', u.fehler === 'recht' ? 'Stripe erlaubt Malefin noch nicht, die Zahlungen zu lesen.' : 'Stripe antwortet gerade nicht. Bitte später noch einmal öffnen.', 'muted'));
      else {
        var ug = el('div', '', 'kpis'), mo = u.monate, uh = function (t) { b.appendChild(el('div', t, 'muted uhin')); };
        [[euro(mo[mo.length - 1][1]), 'dieser Monat'], [euro(mo[mo.length - 2][1]), 'letzter Monat'], [euro(u.gesamt), 'insgesamt'], [euro(u.aktiv), 'pro Monat aus ' + u.aktivN + (u.aktivN === 1 ? ' aktiven Abo' : ' aktiven Abos')], [euro(u.gratis), 'pro Monat möglich aus ' + u.gratisN + (u.gratisN === 1 ? ' Kind' : ' Kindern') + ' im Gratiszeitraum']].forEach(function (x) { ug.appendChild(kpi(x[0], x[1])); }); b.appendChild(ug);
        var um = Math.max.apply(null, mo.map(function (x) { return x[1]; }).concat([1])), ul = el('div', '', 'umon');
        mo.forEach(function (x) { var r = el('div', '', 'hb'), n = el('span', new Date(x[0] + '-15T12:00:00').toLocaleDateString('de-DE', { month: 'short', year: 'numeric' })); n.style.cssText = 'width:90px'; r.appendChild(n); if (x[1] > 0) { var e = el('em'); e.style.width = Math.max(1, Math.round(x[1] / um * 50)) + '%'; r.appendChild(e); } r.appendChild(el('span', euro(x[1]))); ul.appendChild(r); }); b.appendChild(ul);
        uh((u.naechste ? 'Nächste Abbuchung: ' + new Date(u.naechste).toLocaleDateString('de-DE') + '. ' : 'Zurzeit ist keine Abbuchung geplant. ') + 'Gezählt wird nur, was wirklich bezahlt wurde, Erstattungen sind abgezogen' + (u.erstattet ? ' (' + euro(u.erstattet) + ')' : '') + '. Die Gebühren von Stripe sind noch nicht abgezogen.' + (u.voll ? '' : ' Es gibt sehr viele Zahlungen, die ältesten fehlen hier.'));
      }
    }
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
    ['st', 'rows', 'ende', 'promos', 'bans'].forEach(function (x) { $(x).hidden = x !== t; });
    Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) { var on = b.getAttribute('data-t') === t; b.className = on ? 'on' : ''; b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    if (t === 'st' && reload !== false) loadStats();
  }
  Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) { b.onclick = function () { showTab(b.getAttribute('data-t')); }; });

  // Abo-Stand eines Kindes: g = Gruppe (gratis, aktiv, ende, ohne), t = Stand, n = Hinweis. Jedes Kind ist in genau einer Gruppe.
  var EWIG = '2090';
  function stand(k, a) {
    var b = k.abo, jetzt = Date.now(), t = function (x) { return fday(String(x).slice(0, 10)); };
    var rest = function (x) { var d = Math.ceil((Date.parse(x) - jetzt) / 864e5); return d <= 1 ? 'endet bald' : 'noch ' + d + ' Tage'; };
    var gut = function (bis) { return String(bis) >= EWIG ? { g: 'ohne', t: 'Dauerhaft kostenlos', n: 'per Code, ohne Abo' } : Date.parse(String(bis).slice(0, 10) + 'T23:59:59') >= jetzt ? { g: 'gratis', t: 'Gratiszeitraum', n: 'bis ' + t(bis) + ', danach kein automatisches Abo' } : { g: 'ohne', t: 'Ohne Abo', n: 'Gratiszeit war bis ' + t(bis) }; };
    if (b && (b.st === 'trialing' || b.st === 'active')) {
      if (b.gekuendigt) return b.ende && Date.parse(b.ende) < jetzt ? { g: 'ende', t: 'Beendet', n: 'seit ' + t(b.ende) } : { g: 'ende', t: 'Gekündigt', n: (b.st === 'trialing' ? 'noch kostenlos bis ' + t(b.ende) + ', keine Abbuchung' : 'bezahlt und nutzbar bis ' + t(b.ende)) };
      if (b.st === 'trialing') return { g: 'gratis', t: 'Gratiszeitraum', n: 'bis ' + t(b.test || b.ende) + ' (' + rest(b.test || b.ende) + '), danach Abo' };
      return { g: 'aktiv', t: 'Aktives Abo', n: b.ende ? 'nächste Zahlung am ' + t(b.ende) : '' };
    }
    if (b && (b.st === 'past_due' || b.st === 'unpaid')) return { g: 'aktiv', t: 'Zahlung offen', n: 'bitte in Stripe ansehen', rot: true };
    if (b && b.st === 'promo') return gut(b.ende);
    if (b && b.st !== 'pending') return { g: 'ende', t: 'Beendet', n: b.ende ? 'seit ' + t(b.ende) : '' };
    if (a.free_until) return gut(a.free_until);
    return { g: 'ohne', t: 'Ohne Abo', n: 'noch nicht freigeschaltet' };
  }
  // Countdown: Restzeit bis zu einem Termin, rot sobald es knapp wird
  function uhr(text, bis) { var e = el('div', '', 'euhr'); e.dataset.bis = String(bis); e.dataset.text = text; tick(e); return e; }
  function tick(e) {
    var d = Number(e.dataset.bis) - Date.now(), m = Math.floor(Math.abs(d) / 60000), t = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60), z = t ? t + (t === 1 ? ' Tag ' : ' Tage ') + h + ' Std.' : h ? h + ' Std. ' + m % 60 + ' Min.' : m % 60 + ' Min.';
    e.textContent = '⏳ ' + e.dataset.text + ': ' + (d < 0 ? 'seit ' + z + ' überfällig' : 'noch ' + z); e.classList.toggle('knapp', d < 2 * 864e5 && e.dataset.text.indexOf('Erstattung') === 0 || d < 6 * 36e5);
  }
  setInterval(function () { document.querySelectorAll('.euhr').forEach(tick); }, 30000);
  // Bestaetigen: das Gesetz sagt sofort bzw. unverzueglich, 24 Stunden sind unser eigenes Ziel. Erstatten: 14 Tage ab Eingang des Widerrufs.
  var ZIEL = 24 * 36e5, ERST = 14 * 864e5;
  // Antwortvorlagen. Gruss, Unterschrift, Telefon und Anschrift haengt der Server an.
  function vorlagen(z) {
    var kue = z.art === 'kuendigung', was = kue ? 'Ihre Kündigung' : 'Ihr Widerruf', wasA = kue ? 'Ihre Kündigung' : 'Ihren Widerruf', tag = new Date(z.am).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }), an = 'Guten Tag ' + (z.name || '') + ',';
    var wege = 'So erreichen Sie uns am schnellsten:\n• Antworten Sie einfach auf diese E-Mail.\n• Rufen Sie uns an oder schreiben Sie uns eine Nachricht: +49\u00a0151\u00a040173911.', wegd = 'Machen Sie sich wegen des Datums keine Sorgen: ' + was + ' ist am ' + tag + ' bei uns eingegangen, und dieses Datum gilt.';
    var hilft = 'Damit wir das schnell klären können, hilft uns eine dieser Angaben:\n• die E-Mail-Adresse, mit der Sie sich bei Malefin angemeldet haben\n• der Vorname oder Spitzname Ihres Kindes bei Malefin\n• ein Screenshot der Bestätigung oder der Abbuchung. Bankdaten machen Sie darauf bitte unkenntlich. Ihr Passwort brauchen wir nie.';
    return [
      { k: 'konto', n: 'Kein Konto gefunden', b: 'Kurze Rückfrage zu ' + (kue ? 'Ihrer Kündigung' : 'Ihrem Widerruf'), t: [an, 'vielen Dank für Ihre Nachricht. Wir haben ' + wasA + ' vom ' + tag + ' erhalten und möchten uns gern gleich darum kümmern.', 'Leider können wir die E-Mail-Adresse ' + z.email + ' keinem Malefin-Konto zuordnen. Vielleicht haben Sie sich damals mit einer anderen Adresse angemeldet.', hilft, wege, wegd] },
      { k: 'kind', n: 'Kind nicht gefunden', b: 'Kurze Rückfrage zu ' + (kue ? 'Ihrer Kündigung' : 'Ihrem Widerruf'), t: [an, 'vielen Dank für Ihre Nachricht. Wir haben ' + wasA + ' vom ' + tag + ' erhalten.', 'Ihr Konto haben wir gefunden, aber wir sind nicht sicher, welches Kind gemeint ist. Angegeben war: ' + (z.angaben.alle ? 'alle Kinder' : (z.angaben.kinder || []).join(', ')) + '.', 'Schreiben Sie uns bitte kurz den Namen, unter dem Ihr Kind bei Malefin angelegt ist. Dann erledigen wir den Rest für Sie.', wege, wegd] },
      { k: 'grund', n: 'Rückfrage zum wichtigen Grund', b: 'Kurze Rückfrage zu Ihrer Kündigung', t: [an, 'vielen Dank für Ihre Nachricht. Es tut uns leid, dass Sie Malefin nicht mehr nutzen möchten.', 'Ihr Abo ist zum Ende des laufenden Zeitraums bereits gekündigt. Danach wird nichts mehr abgebucht.', 'Sie möchten, dass das Abo schon früher endet. Damit wir das prüfen können: Erzählen Sie uns bitte kurz, was passiert ist. Ein paar Sätze genügen.', wege] },
      { k: 'frist', n: 'Widerrufsfrist ist vorbei', b: 'Zu Ihrem Widerruf', t: [an, 'vielen Dank für Ihre Nachricht. Wir haben Ihren Widerruf vom ' + tag + ' erhalten und geprüft.', 'Ein Widerruf ist in den ersten 14 Tagen nach Vertragsschluss möglich. Diese Zeit ist bei Ihrem Vertrag nach unseren Unterlagen schon vorbei.', 'Sie können das Abo aber jederzeit kündigen. Antworten Sie einfach mit „Bitte kündigen“, dann erledigen wir das für Sie. Es endet dann zum Ende des laufenden Zeitraums.', 'Sehen Sie das anders oder haben wir etwas übersehen? Dann melden Sie sich bitte, wir schauen es uns gern gemeinsam an.', wege] },
      { k: 'frei', n: 'Eigener Text', b: 'Zu ' + (kue ? 'Ihrer Kündigung' : 'Ihrem Widerruf'), t: [an, ''] }
    ];
  }
  function feldVon(b) { return b.querySelector('.eantwort'); }
  function antwortFeld(z) {
    var f = el('div', '', 'eantwort'), V = vorlagen(z), start = !z.familie ? 'konto' : z.unklar.length || !z.kinder.length ? 'kind' : z.art === 'widerruf' ? (z.kinder.some(function (k) { return k.spaet; }) ? 'frist' : 'frei') : z.angaben.wichtig ? 'grund' : 'frei';
    function feld(t, e) { var l = el('label', t); l.appendChild(e); f.appendChild(l); return e; }
    f.appendChild(el('p', 'An: ' + z.email)); var se = feld('Vorlage', el('select')); V.forEach(function (v) { if (v.k === 'grund' && z.art !== 'kuendigung' || v.k === 'frist' && z.art !== 'widerruf') return; var o = el('option', v.n); o.value = v.k; se.appendChild(o); });
    var be = feld('Betreff', el('input')); be.type = 'text'; be.maxLength = 120; var tx = feld('Nachricht', el('textarea')); tx.maxLength = 4000;
    function fuell() { var v = V.filter(function (x) { return x.k === se.value; })[0]; be.value = v.b; tx.value = v.t.join('\n\n'); alt = tx.value; hoch(); }
    function hoch() { tx.style.height = 'auto'; tx.style.height = Math.max(180, tx.scrollHeight + 6) + 'px'; }
    var alt = '', war = start; se.value = start; fuell(); setTimeout(hoch, 0); tx.oninput = hoch;
    se.onchange = function () { if (tx.value !== alt && !confirm('Ihre Änderungen am Text gehen verloren. Trotzdem wechseln?')) { se.value = war; return; } war = se.value; fuell(); };
    f.appendChild(el('p', 'Darunter stehen automatisch „Herzliche Grüße, Vivien & Vincent“, Telefon, Anschrift und das Malefin-Logo oben. Antworten landen bei kontakt@malefin.de.', 'muted'));
    var row = el('div', '', 'row'), los = el('button', 'E-Mail senden', 'go'), no = el('button', 'Abbrechen'), ms = el('p', '', 'ewarum'); los.type = no.type = 'button'; ms.setAttribute('role', 'status'); no.onclick = function () { f.remove(); };
    los.onclick = function () { los.disabled = true; ms.textContent = 'Wird gesendet ...'; post('adminAntwort', { id: z.id, betreff: be.value, text: tx.value }).then(function (r) { if (r.status !== 200) { ms.textContent = r.error || 'Das hat nicht geklappt.'; los.disabled = false; return; } load(); }).catch(function () { ms.textContent = 'Keine Verbindung.'; los.disabled = false; }); };
    row.appendChild(los); row.appendChild(no); f.appendChild(row); f.appendChild(ms); return f;
  }
  // Gratiszeit schenken: Kinder, Dauer, Mail an das Hauptelternteil
  function schenkFeld(a, fertig) {
    var f = el('div', '', 'eantwort'), vor = String(a.name || '').trim().split(/\s+/)[0], an = 'Hallo ' + (vor ? vor.charAt(0).toUpperCase() + vor.slice(1) : '') + ',', haken = [];
    f.appendChild(el('strong', '🎁 Gratiszeit schenken'));
    var kl = el('div', '', 'ewahl'); a.kinder.forEach(function (k) {
      var ewig = k.stand.t === 'Dauerhaft kostenlos', l = el('label'), i = el('input'); i.type = 'checkbox'; i.disabled = ewig; i.checked = !ewig && k.stand.g !== 'ohne'; l.appendChild(i); l.appendChild(document.createTextNode(k.name || 'Kind ' + k.nr)); var n = el('span', '', 'muted'); l.appendChild(n); kl.appendChild(l); haken.push({ i: i, k: k, n: n, ewig: ewig }); i.onchange = zeig;
    }); f.appendChild(kl);
    var tw = el('div', '', 'fchips'), ti = el('input'); ti.type = 'number'; ti.min = 1; ti.max = 365; ti.inputMode = 'numeric'; ti.value = 30;
    [[7, '1 Woche'], [14, '2 Wochen'], [30, '30 Tage'], [90, '90 Tage']].forEach(function (x) { var b = el('button', x[1], 'fc'); b.type = 'button'; b.dataset.t = x[0]; b.onclick = function () { ti.value = x[0]; zeig(); }; tw.appendChild(b); }); f.appendChild(tw);
    function feld(t, e, wo) { var l = el('label', t); l.appendChild(e); (wo || f).appendChild(l); return e; }
    feld('Anzahl Tage', ti); ti.oninput = zeig;
    function zeig() {
      var t = Number(ti.value) || 0; tw.querySelectorAll('.fc').forEach(function (b) { b.classList.toggle('on', Number(b.dataset.t) === t); });
      haken.forEach(function (h) {
        if (h.ewig) { h.n.textContent = 'lernt schon dauerhaft kostenlos'; return; }
        var b = h.k.abo, end = b && b.ende && (h.k.lauf || b.st === 'promo') ? Date.parse(String(b.ende).length === 10 ? b.ende + 'T12:00:00' : b.ende) : 0, basis = Math.max(end, Date.now()), d = function (x) { return new Date(x).toLocaleDateString('de-DE'); };
        h.n.textContent = (end > Date.now() ? 'jetzt bis ' + d(end) : 'zurzeit keine Gratiszeit') + (h.i.checked && t > 0 ? ' → neu bis ' + d(basis + t * 864e5) : '') + (h.k.stand.g === 'aktiv' ? ' (nächste Zahlung verschiebt sich)' : h.k.stand.g === 'ende' && h.k.lauf ? ' (bleibt gekündigt)' : '');
      });
    }
    var ml = el('label', '', 'email2'), mc = el('input'); mc.type = 'checkbox'; mc.checked = true; ml.appendChild(mc); ml.appendChild(document.createTextNode('Nette E-Mail an ' + a.owner_email + ' schicken')); f.appendChild(ml);
    var V = [
      { n: 'Einfach eine Freude machen', b: 'Ein kleines Geschenk für Ihre Familie', t: [an, 'heute haben wir eine schöne Nachricht für Sie: Wir schenken Ihnen zusätzliche Zeit mit Malefin. Einfach so, weil wir uns freuen, dass Sie dabei sind.', 'Malefin ist aus unserem eigenen Familienalltag mit drei Kindern entstanden. Jede Familie, die uns ihr Vertrauen schenkt, bedeutet uns wirklich viel.', 'Lassen Sie es ruhig angehen. Schon ein paar Minuten am Tag helfen, und Vivi freut sich auf jeden Besuch.', 'Haben Sie eine Idee oder einen Wunsch? Schreiben Sie uns gern. Wir lesen jede Nachricht selbst.'] },
      { n: 'Entschuldigung, etwas lief nicht rund', b: 'Entschuldigung, und ein kleines Dankeschön', t: [an, 'bei Malefin lief für Sie zuletzt nicht alles so, wie es sein sollte. Das tut uns ehrlich leid.', 'Danke, dass Sie uns davon erzählt haben. Nur so können wir es besser machen, und genau daran arbeiten wir.', 'Als kleine Wiedergutmachung schenken wir Ihnen zusätzliche Zeit mit Malefin.', 'Klappt etwas noch nicht? Dann melden Sie sich bitte direkt bei uns. Wir kümmern uns persönlich darum.'] },
      { n: 'Danke für Ihre Rückmeldung', b: 'Danke, Sie haben uns sehr geholfen', t: [an, 'vielen Dank, dass Sie sich die Zeit genommen haben, uns Ihre Meinung zu schreiben. Solche Rückmeldungen machen Malefin jeden Tag ein Stück besser.', 'Als Dankeschön schenken wir Ihnen zusätzliche Zeit mit Malefin.', 'Wir wünschen Ihrer Familie viel Freude beim Lernen und ganz viele kleine Erfolge.'] },
      { n: 'Eigener Text', b: 'Ein kleines Geschenk für Ihre Familie', t: [an, ''] }
    ];
    var mw = el('div'); f.appendChild(mw); mc.onchange = function () { mw.hidden = !mc.checked; los.textContent = mc.checked ? 'Schenken und E-Mail senden' : 'Schenken ohne E-Mail'; };
    var se = feld('Vorlage', el('select'), mw); V.forEach(function (v, i) { var o = el('option', v.n); o.value = String(i); se.appendChild(o); });
    var be = feld('Betreff', el('input'), mw); be.type = 'text'; be.maxLength = 120; var tx = feld('Nachricht', el('textarea'), mw); tx.maxLength = 4000;
    function hoch() { tx.style.height = 'auto'; tx.style.height = Math.max(180, tx.scrollHeight + 6) + 'px'; }
    var alt = '', war = '0'; function fuell() { var v = V[Number(se.value)]; be.value = v.b; tx.value = v.t.join('\n\n'); alt = tx.value; hoch(); }
    se.onchange = function () { if (tx.value !== alt && !confirm('Ihre Änderungen am Text gehen verloren. Trotzdem wechseln?')) { se.value = war; return; } war = se.value; fuell(); }; tx.oninput = hoch; fuell(); setTimeout(hoch, 0);
    mw.appendChild(el('p', 'Automatisch ergänzt werden: die geschenkten Tage, das neue Datum für jedes Kind, was danach passiert, und Ihre Unterschrift.', 'muted'));
    var row = el('div', '', 'row'), los = el('button', 'Schenken und E-Mail senden', 'go'), no = el('button', 'Abbrechen'), ms = el('p', '', 'ewarum'); los.type = no.type = 'button'; ms.setAttribute('role', 'status'); no.onclick = function () { f.remove(); };
    los.onclick = function () {
      los.disabled = true; ms.textContent = 'Einen Moment ...';
      post('adminSchenken', { id: a.id, kinder: haken.filter(function (h) { return h.i.checked; }).map(function (h) { return h.k.id; }), tage: Number(ti.value), mail: mc.checked, betreff: be.value, text: tx.value }).then(function (r) {
        if (r.status !== 200) { ms.textContent = r.error || 'Das hat nicht geklappt.'; los.disabled = false; return; }
        f.textContent = ''; f.appendChild(el('strong', '🎁 Geschenkt!')); r.kinder.forEach(function (k) { f.appendChild(el('p', k.name + ' lernt kostenlos bis ' + new Date(k.bis).toLocaleDateString('de-DE') + '.')); });
        f.appendChild(el('p', r.gesendet === true ? 'Die E-Mail an ' + a.owner_email + ' ist raus.' : r.gesendet === false ? 'Achtung: Die Gratiszeit ist eingetragen, aber die E-Mail ging nicht raus. Bitte schreiben Sie der Familie selbst.' : 'Es wurde keine E-Mail geschickt.', r.gesendet === false ? 'ewarum' : ''));
        var ok = el('button', 'Fertig', 'go'); ok.type = 'button'; ok.onclick = load; f.appendChild(ok); ok.focus();
      }).catch(function () { ms.textContent = 'Keine Verbindung. Bitte laden Sie die Seite neu und prüfen Sie den Stand, bevor Sie es noch einmal versuchen.'; });
    };
    row.appendChild(los); row.appendChild(no); f.appendChild(row); f.appendChild(ms); zeig(); return f;
  }
  // Kuendigungen und Widerrufe: oben was geprueft werden muss, darunter das Protokoll
  function drawEnde(j) {
    var w = $('ende'), alle = j.eingaenge || [], offen = alle.filter(function (z) { return z.offen; }), rest = alle.filter(function (z) { return !z.offen; }), warten = 0, tab = document.querySelector('[data-t="ende"]');
    w.textContent = '';
    function kopf(z) {
      var h = el('div', '', 'ekopf'), kue = z.art === 'kuendigung';
      h.appendChild(el('span', kue ? 'Kündigung' : 'Widerruf', 'stand s-' + (kue ? 'gratis' : 'rot'))); h.appendChild(el('strong', z.name || z.email)); h.appendChild(el('span', z.email + ' · ' + fmt(z.am), 'muted')); return h;
    }
    function namen(z) { return z.kinder.length ? z.kinder.map(function (k) { return k.name; }).join(', ') : z.angaben.alle ? 'alle Kinder' : (z.angaben.kinder || []).join(', '); }
    w.appendChild(el('h2', 'Bitte prüfen (' + offen.length + ')'));
    if (offen.length) w.appendChild(el('p', 'Bitte bestätigen Sie so schnell wie möglich. Das Gesetz sagt „sofort“, die 24 Stunden sind nur unser eigenes Ziel. Den Eingang hat die Person schon automatisch bestätigt bekommen.', 'muted'));
    if (!offen.length) w.appendChild(el('div', 'Alles erledigt. Normale Kündigungen laufen von selbst: Das Abo endet, und die Eltern haben ihre Bestätigung schon per E-Mail bekommen.', 'box'));
    offen.forEach(function (z) {
      var b = el('div', '', 'box eoffen'), kue = z.art === 'kuendigung', a = z.angaben, spaet = z.kinder.some(function (k) { return k.spaet; }), fehlt = !z.familie || !z.kinder.length || z.unklar.length;
      b.appendChild(kopf(z)); b.appendChild(uhr('Bestätigen', Date.parse(z.am) + ZIEL));
      if (!kue && z.kinder.some(function (k) { return k.bezahlt; })) b.appendChild(uhr('Erstattung', Date.parse(z.am) + ERST));
      b.appendChild(el('p', 'Angegeben: ' + (a.alle ? 'alle Kinder' : (a.kinder || []).join(', ')) + (kue && a.wann && a.wann !== 'bald' ? ' · gewünschtes Ende: ' + fday(a.wann) : '')));
      if (a.grund) b.appendChild(el('p', 'Grund: „' + a.grund + '“'));
      b.appendChild(el('p', fehlt ? (z.familie ? 'Nicht jedes angegebene Kind passt zu einem Abo dieses Kontos.' : 'Zu dieser E-Mail-Adresse gibt es kein Konto. Schreiben Sie der Person am besten kurz.') + (z.familie ? ' Welches Kind ist gemeint?' : '') : !kue ? (spaet ? 'Der Vertrag ist älter als 14 Tage. Es wurde noch nichts geändert.' : 'Weitere Abbuchungen sind schon gestoppt. Mit der Bestätigung endet das Abo sofort.') : 'Zum normalen Vertragsende ist das Abo schon gekündigt. Soll es wegen des Grundes sofort enden?', 'ewarum'));
      if (!kue && z.kinder.some(function (k) { return k.bezahlt; })) b.appendChild(el('p', 'Es wurde schon gezahlt. Bitte erstatten Sie das Geld danach in Stripe, spätestens 14 Tage nach dem Widerruf.', 'ewarum'));
      var kand = []; j.accounts.forEach(function (c) { if (z.familie && c.id !== z.familie) return; (c.kinder || []).forEach(function (k) { if (k.lauf && !(kue && k.abo && k.abo.gekuendigt && !(a.wichtig && z.familie))) kand.push({ f: c.id, k: k.id, t: (k.name || 'Kind') + (k.klasse ? ', Klasse ' + k.klasse : '') + (z.familie ? '' : ' (' + (c.owner_email || c.name) + ')') }); }); });
      var ids = z.kinder.map(function (k) { return k.id; }), haken = [], wahl = null, hand = null;
      if (!kand.length) b.appendChild(el('p', z.familie ? 'In diesem Konto läuft kein Abo mehr.' : 'Zurzeit läuft kein Abo, das passen könnte.', 'muted'));
      else if (z.familie) { var kl = el('div', '', 'ewahl'); kand.forEach(function (x) { var l = el('label'), i = el('input'); i.type = 'checkbox'; i.checked = ids.indexOf(x.k) >= 0; l.appendChild(i); l.appendChild(document.createTextNode(x.t)); kl.appendChild(l); haken.push([i, x]); }); b.appendChild(kl); }
      else { wahl = el('select'); wahl.setAttribute('aria-label', 'Kind auswählen'); var o0 = el('option', 'Kind auswählen'); o0.value = ''; wahl.appendChild(o0); kand.forEach(function (x, i) { var o = el('option', x.t); o.value = String(i); wahl.appendChild(o); }); hand = el('div', '', 'ehand'); hand.hidden = true; hand.appendChild(el('p', 'Hier stehen alle ' + (kue ? 'noch nicht gekündigten' : 'laufenden') + ' Abos. Wählen Sie nur eins aus, wenn Sie sicher wissen, dass es dieser Person gehört.')); hand.appendChild(wahl); b.appendChild(hand); }
      var row = el('div', '', 'row'), msg = el('p', '', 'ewarum'); msg.setAttribute('role', 'status');
      function knopf(t, tat, cls) {
        var x = el('button', t, cls); x.type = 'button';
        x.onclick = function () {
          var ziele = wahl ? (wahl.value === '' ? [] : [kand[Number(wahl.value)]]) : haken.filter(function (h) { return h[0].checked; }).map(function (h) { return h[1]; });
          msg.textContent = ''; if (tat !== 'abhaken' && !ziele.length) { msg.textContent = 'Bitte wählen Sie zuerst das Kind aus.'; return; }
          if (!x.dataset.arm) { x.dataset.arm = '1'; x.textContent = 'Sicher? Noch einmal tippen.'; setTimeout(function () { delete x.dataset.arm; x.textContent = t; }, 6000); return; }
          b.querySelectorAll('.row button, .ehand button').forEach(function (q) { q.disabled = true; });
          post('adminEingang', { id: z.id, tat: tat, ziele: ziele.map(function (q) { return { f: q.f, k: q.k }; }) }).then(function (r) { if (r.status !== 200) { msg.textContent = r.error || 'Das hat nicht geklappt.'; b.querySelectorAll('.row button, .ehand button').forEach(function (q) { q.disabled = false; }); return; } if (r.gesendet === false) alert('Das Abo ist beendet, aber die E-Mail ging nicht raus. Bitte antworten Sie der Person selbst.'); load(); }).catch(function () { msg.textContent = 'Keine Verbindung.'; b.querySelectorAll('.row button, .ehand button').forEach(function (q) { q.disabled = false; }); });
        };
        (hand && tat !== 'abhaken' ? hand : row).appendChild(x);
      }
      if (kand.length) { if (!kue) knopf('Widerruf bestätigen, Abo sofort beenden', 'sofort', 'go'); else { if (fehlt) knopf('Kündigung bestätigen', 'ende', 'go'); if (a.wichtig) knopf('Sofort beenden und bestätigen', 'sofort', fehlt ? '' : 'go'); } }
      knopf(kue && a.wichtig && !fehlt ? 'Beim Vertragsende lassen' : 'Erledigt, ohne Änderung', 'abhaken');
var ma = el('button', 'E-Mail schreiben', z.familie ? '' : 'go'); ma.type = 'button'; ma.setAttribute('aria-expanded', 'false'); if (z.familie) row.appendChild(ma); else row.insertBefore(ma, row.firstChild);
      if (hand) { var zu = el('button', 'Abo von Hand zuordnen'); zu.type = 'button'; zu.setAttribute('aria-expanded', 'false'); zu.onclick = (function (h, q) { return function () { h.hidden = !h.hidden; q.setAttribute('aria-expanded', String(!h.hidden)); }; })(hand, zu); row.insertBefore(zu, row.children[1]); b.appendChild(row); b.appendChild(hand); }
      ma.onclick = (function (z, b, ma) { return function () { if (feldVon(b)) { feldVon(b).remove(); ma.setAttribute('aria-expanded', 'false'); return; } b.appendChild(antwortFeld(z)); ma.setAttribute('aria-expanded', 'true'); b.querySelector('.eantwort textarea').focus(); }; })(z, b, ma);
      if (z.antwort) b.insertBefore(el('p', '✉️ Zuletzt geschrieben am ' + fmt(z.antwort.am) + ': „' + z.antwort.betreff + '“', 'muted'), b.children[2]);
      if (!hand) b.appendChild(row); b.appendChild(msg); b.appendChild(el('p', 'Beim Bestätigen bekommt die Person automatisch eine E-Mail mit dem Vertragsende. Bei „' + (kue && a.wichtig && !fehlt ? 'Beim Vertragsende lassen' : 'Erledigt, ohne Änderung') + '“ geht keine E-Mail raus, bitte antworten Sie ihr dann über „E-Mail schreiben“.', 'muted'));
      w.appendChild(b);
    });
    w.appendChild(el('h2', 'Erledigt (' + rest.length + ')'));
    if (rest.length) { var pb = el('div', '', 'box eliste'); rest.forEach(function (z) {
      var r = el('div', '', 'ezeile'), enden = z.kinder.filter(function (k) { return k.ende; }).map(function (k) { return fday(k.ende.slice(0, 10)); }).filter(function (x, i, l) { return l.indexOf(x) === i; });
      r.appendChild(kopf(z)); r.appendChild(el('div', namen(z) + (enden.length ? ' · Vertragsende ' + enden.join(', ') : '') + ' · ' + (!z.erledigt ? 'automatisch bestätigt' : z.wie === 'abhaken' ? 'von Hand erledigt, ohne Änderung' : 'von Ihnen bestätigt am ' + fmt(z.erledigt)))); 
      if (z.art === 'widerruf' && z.wie === 'sofort' && z.kinder.some(function (k) { return k.bezahlt; })) {
        if (z.erstattet) r.appendChild(el('div', 'Geld erstattet am ' + fmt(z.erstattet))); else {
          warten++; r.appendChild(uhr('Erstattung', Date.parse(z.am) + ERST)); var er = el('button', 'Ich habe das Geld in Stripe erstattet'); er.type = 'button'; er.style.justifySelf = 'start';
          er.onclick = function () { er.disabled = true; post('adminEingang', { id: z.id, tat: 'erstattet' }).then(function (x) { if (x.status !== 200) { alert(x.error || 'Das hat nicht geklappt.'); er.disabled = false; } else load(); }); }; r.appendChild(er);
        }
      }
      pb.appendChild(r); }); w.appendChild(pb); }
    var n = offen.length + warten; tab.textContent = 'Kündigungen'; if (n) tab.appendChild(el('span', String(n), 'punkt'));
    return n;
  }
  function load() {
    post('adminList').then(function (j) {
      if (j.status === 401) { sessionStorage.removeItem(KEY); return showLogin('Bitte neu anmelden.'); }
      if (j.status !== 200) { sessionStorage.removeItem(KEY); return showLogin(j.error || 'Das hat nicht geklappt.'); }
      $('login').hidden = true; $('list').hidden = false; $('out').hidden = false;
      try { localStorage.setItem('va-disable', '1'); } catch (e) {} // eigene Geraete nicht in der Besucherzaehlung
      var rows = $('rows'); rows.textContent = '';
      // Kacheln: jede Zahl ist zugleich ein Filter fuer die Liste darunter
      var zahl = { gratis: 0, aktiv: 0, ende: 0, ohne: 0 }, kinder = 0;
      j.accounts.forEach(function (a) { (a.kinder || []).forEach(function (k) { k.stand = stand(k, a); zahl[k.stand.g]++; kinder++; }); });
      var GRUPPE = { gratis: 1, aktiv: 1, ende: 1, ohne: 1 }, knoepfe = [], nPend = (j.pending || []).length, nOff = j.accounts.filter(function (a) { return a.blocked; }).length;
      function wahl(b, w) { b.type = 'button'; b.onclick = function () { FS = w; filt(); }; knoepfe.push([b, w]); return b; }
      var kz = el('div', '', 'abok');
      [['alle', j.accounts.length, 'Eltern', 'alle Konten'], ['kinder', kinder, 'Kinder', 'alle zusammen'], ['gratis', zahl.gratis, 'Gratiszeitraum', 'lernen noch kostenlos'], ['aktiv', zahl.aktiv, 'Aktive Abos', 'zahlen jeden Monat'], ['ende', zahl.ende, 'Gekündigt', 'gekündigt oder beendet'], ['ohne', zahl.ohne, 'Ohne Abo', 'per Code oder nicht gestartet']].forEach(function (x) {
        var b = wahl(el('button', '', 'abo-' + x[0]), x[0]); b.appendChild(el('b', String(x[1]))); b.appendChild(el('strong', x[2])); b.appendChild(el('small', x[3])); kz.appendChild(b);
      });
      var nOffen = drawEnde(j);
      if (nOffen) { var hin = el('button', (nOffen === 1 ? '1 Kündigung oder Widerruf wartet' : nOffen + ' Kündigungen oder Widerrufe warten') + ' auf Sie. Jetzt prüfen', 'ehin'); hin.type = 'button'; hin.onclick = function () { showTab('ende'); }; rows.appendChild(hin); }
      rows.appendChild(kz);
      var tb = el('div', '', 'tbar'), si = el('input'); si.type = 'search'; si.placeholder = 'Suchen nach Eltern, Kind oder E-Mail'; si.setAttribute('aria-label', 'Konten suchen'); si.value = FQ; tb.appendChild(si);
      var chips = el('div', '', 'fchips'); [['code', 'Mit Aktionscode'], ['gesperrt', 'Gesperrt (' + nOff + ')'], ['unbest', 'E-Mail nicht bestätigt (' + nPend + ')']].forEach(function (c) { chips.appendChild(wahl(el('button', c[1], 'fc'), c[0])); });
      tb.appendChild(chips); rows.appendChild(tb); var cnt = el('p', '', 'muted lzahl'); cnt.setAttribute('role', 'status'); rows.appendChild(cnt);
      function filt() {
        FQ = si.value.trim().toLowerCase(); var n = 0, nk = 0;
        knoepfe.forEach(function (x) { x[0].classList.toggle('on', x[1] === FS); x[0].setAttribute('aria-pressed', String(x[1] === FS)); });
        rows.querySelectorAll('.card2').forEach(function (b) {
          var kd = b.querySelectorAll('.kzeile'), treffer = 0;
          kd.forEach(function (k) { var o = !GRUPPE[FS] || k.dataset.g === FS; k.hidden = !o; if (o) treffer++; });
          var d = b.dataset, ok = (!FQ || d.q.indexOf(FQ) >= 0) && (FS === 'unbest' ? d.st === 'unbest' : d.st !== 'unbest' && (FS === 'alle' || (FS === 'kinder' || GRUPPE[FS] ? treffer > 0 : FS === 'code' ? d.code === '1' : d.st === FS)));
          b.hidden = !ok; if (ok) { n++; nk += treffer; }
        });
        cnt.textContent = !n ? (FQ ? 'Nichts gefunden.' : 'Zurzeit niemand in dieser Gruppe.') : FS === 'unbest' ? (n === 1 ? '1 Registrierung' : n + ' Registrierungen') : (nk === 1 ? '1 Kind' : nk + ' Kinder') + ' bei ' + n + (n === 1 ? ' Elternkonto' : ' Elternkonten');
      }
      si.oninput = filt; setTimeout(filt, 0);
      (j.pending || []).forEach(function (u) {
        var pb2 = el('div', '', 'box acc card2'); pb2.dataset.q = ((u.name || '') + ' ' + (u.email || '')).toLowerCase(); pb2.dataset.st = 'unbest'; pb2.dataset.code = '';
        var ph = el('div', '', 'ahead'); ph.style.cursor = 'default';
        ph.appendChild(el('div', ((u.name || u.email || '?').trim().charAt(0) || '?').toUpperCase(), 'avatar'));
        var pm = el('div', '', 'amid'), pn2 = el('div'); pn2.appendChild(el('strong', u.name || '(ohne Namen)')); pn2.appendChild(document.createTextNode(' ')); pn2.appendChild(el('span', 'nicht bestätigt', 'tag off'));
        if (u.promo) { pn2.appendChild(document.createTextNode(' ')); pn2.appendChild(el('span', u.promo, 'tag code')); }
        pm.appendChild(pn2); pm.appendChild(el('div', u.email, 'muted')); pm.appendChild(el('div', 'Registriert: ' + fmt(u.created_at) + ' · hat den Link in der E-Mail noch nicht angeklickt', 'muted'));
        ph.appendChild(pm); pb2.appendChild(ph); rows.appendChild(pb2);
      });
      $('sum').textContent = '';
      var pb = $('promos'); pb.textContent = '';
      pb.appendChild(el('h2', 'Aktionscodes'));
      var uses = {}; j.accounts.forEach(function (a) { if (a.promo_code) uses[a.promo_code] = (uses[a.promo_code] || 0) + 1; });
      var pn = 0;
      function frei(p) { return p.free_days ? p.free_days + (p.free_days === 1 ? ' Gratistag' : ' Gratistage') + ' ab dem ersten Kind' + (p.abo ? ', danach Abo' : '') : String(p.free_until) >= '2090' ? 'dauerhaft kostenlos' : 'kostenlos bis ' + fday(p.free_until); }
      function promoBox(p) {
        var n = ++pn, isNew = !p;
        var d = document.createElement('details'); d.style.cssText = 'margin:12px 0;padding-bottom:10px;border-bottom:1px solid #eee';
        var sm = document.createElement('summary'); sm.style.cssText = 'cursor:pointer;font-weight:700;padding:6px 0';
        if (isNew) sm.textContent = '+ Neuen Code anlegen';
        else {
          var live = p.active && p.free_until >= new Date().toISOString().slice(0, 10) && p.used < p.max_uses, spaeter = live && p.valid_from && p.valid_from > new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });
          sm.appendChild(document.createTextNode(p.code + ' ')); sm.appendChild(el('span', spaeter ? 'ab ' + fday(p.valid_from) : live ? 'einlösbar' : 'nicht einlösbar', 'tag' + (live && !spaeter ? '' : ' off')));
        }
        d.appendChild(sm);
        if (!isNew) d.appendChild(el('div', (p.label || '') + ' · ' + frei(p) + (p.valid_from ? ' · gültig ab ' + fday(p.valid_from) : '') + (p.free_days && String(p.free_until) < '2090' ? ' · einlösbar bis ' + fday(p.free_until) : '') + ' · bis zu ' + p.max_kids + ' Kinder · eingelöst ' + p.used + ' von ' + p.max_uses, 'muted'));
        var pf = el('div');
        function fld(id, lbl, type, val) { var l = el('label', lbl); l.setAttribute('for', id + n); var i = el('input'); i.id = id + n; i.type = type; i.value = val == null ? '' : val; pf.appendChild(l); pf.appendChild(i); return i; }
        var fc = fld('pc', 'Code', 'text', isNew ? '' : p.code), fl = fld('pl', 'Bezeichnung (nur für euch)', 'text', isNew ? '' : p.label || ''), fu = fld('pu', 'Anzahl Gratistage' + (!isNew && !p.free_days ? ' (leer lassen: bleibt ' + frei(p) + ')' : ' (zählen ab dem Anlegen des ersten Kindes)'), 'number', isNew ? '' : p.free_days), fv = fld('pv', 'Gültig ab (leer lassen: sofort)', 'date', isNew ? '' : p.valid_from), fb = !isNew && !p.free_days ? null : fld('pb', 'Einlösbar bis (leer lassen: ohne Ende)', 'date', isNew || String(p.free_until) >= '2090' ? '' : p.free_until), fk = fld('pk', 'Kostenlose Kinder (0 = nur Registrierung, Kinder kostenpflichtig)', 'number', isNew ? 2 : p.max_kids), fm = fld('pm', 'Wie oft einlösbar', 'number', isNew ? 10 : p.max_uses);
        if (!isNew) { fc.readOnly = true; fc.style.opacity = '.7'; }
        var la = el('label'); la.style.cssText = 'display:flex;gap:8px;align-items:center;font-weight:400'; var fa = document.createElement('input'); fa.type = 'checkbox'; fa.checked = isNew ? true : p.active; fa.style.cssText = 'width:auto;margin:0'; la.appendChild(fa); la.appendChild(document.createTextNode('Code ist aktiv')); pf.appendChild(la);
        var pm = el('p', '', 'muted'); var ps = el('button', 'Speichern', 'go'); ps.type = 'button'; ps.style.marginTop = '8px';
        ps.onclick = function () { ps.disabled = true; post('promoSave', { code: fc.value, label: fl.value, free_days: Number(fu.value), valid_from: fv.value, valid_until: fb ? fb.value : '', max_kids: Number(fk.value), max_uses: Number(fm.value), active: fa.checked, abo: fz.checked }).then(function (r) { if (r.status !== 200) { pm.textContent = r.error || 'Das hat nicht geklappt.'; ps.disabled = false; } else load(); }); };
        var la2 = el('label'); la2.style.cssText = 'display:flex;gap:8px;align-items:flex-start;margin-top:10px'; var fz = el('input'); fz.type = 'checkbox'; fz.checked = Boolean(p && p.abo); fz.style.cssText = 'width:auto;margin-top:3px'; la2.appendChild(fz); la2.appendChild(document.createTextNode('Danach automatisch Abo (Zahlungsdaten gleich am Anfang)')); pf.appendChild(la2);
        fu.min = 1; fu.max = 3650; fu.inputMode = 'numeric'; if (isNew) fu.placeholder = 'z. B. 30';
        var rw = el('div', '', 'row'); rw.appendChild(ps);
        if (!isNew && p.used > 0) {
          var rs = el('button', 'Zähler auf 0 setzen'); rs.type = 'button'; rs.style.marginTop = '8px';
          rs.onclick = function () {
            if (!rs.dataset.arm) { rs.dataset.arm = '1'; rs.textContent = 'Sicher? Noch einmal tippen.'; return; }
            rs.disabled = true;
            post('promoSave', { code: p.code, label: p.label, free_days: p.free_days || 0, valid_from: p.valid_from || '', valid_until: p.free_days && String(p.free_until) < '2090' ? p.free_until : '', max_kids: p.max_kids, max_uses: p.max_uses, active: p.active, resetUsed: true }).then(function (x) { if (x.status !== 200) { alert(x.error || 'Das hat nicht geklappt.'); rs.disabled = false; } else load(); });
          };
          rw.appendChild(rs);
        }
        pf.appendChild(rw); pf.appendChild(pm); d.appendChild(pf);
        return d;
      }
      (j.promos || []).forEach(function (p) { pb.appendChild(promoBox(p)); });
      pb.appendChild(promoBox(null));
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
        var box = el('div', '', 'box acc card2');
        var kd = a.kinder || [], tot = kd.reduce(function (s, k) { return s + k.gesamt; }, 0);
        box.dataset.q = ((a.name || '') + ' ' + (a.owner_email || '') + ' ' + kd.map(function (k) { return k.name; }).join(' ')).toLowerCase(); box.dataset.st = a.blocked ? 'gesperrt' : 'aktiv'; box.dataset.code = a.promo_code ? '1' : '';
        var head = el('div', '', 'ahead'); head.tabIndex = 0; head.setAttribute('role', 'button'); head.setAttribute('aria-expanded', 'false');
        var av = el('div', ((a.name || a.owner_email || '?').trim().charAt(0) || '?').toUpperCase(), 'avatar'); head.appendChild(av);
        var mid = el('div', '', 'amid'); var nm = el('div'); nm.appendChild(el('strong', a.name || '(ohne Namen)')); nm.appendChild(document.createTextNode(' '));
        if (a.blocked) nm.appendChild(el('span', 'gesperrt', 'tag off'));
        if (a.promo_code) { nm.appendChild(document.createTextNode(' ')); nm.appendChild(el('span', a.promo_code, 'tag code')); }
        mid.appendChild(nm); mid.appendChild(el('div', a.code_family ? 'Familiencode-Zugang (ohne E-Mail-Konto)' : a.owner_email, 'muted'));
        mid.appendChild(el('div', 'Zuletzt aktiv: ' + ago(a.last), 'muted')); head.appendChild(mid);
        var kp = el('div', '', 'akpi');
        kp.appendChild(kpi(kd.length, kd.length === 1 ? 'Kind' : 'Kinder')); kp.appendChild(kpi(tot, tot === 1 ? 'Lernkarte' : 'Lernkarten'));
        head.appendChild(kp); head.appendChild(el('span', '▾', 'chev')); box.appendChild(head);
        var kl = el('div', '', 'kliste');
        kd.forEach(function (k) { var z = el('div', '', 'kzeile'); z.dataset.g = k.stand.g; z.appendChild(el('span', (k.name || 'Kind ' + k.nr) + (k.klasse ? ' · Klasse ' + k.klasse : ''), 'kn')); z.appendChild(el('span', k.stand.t, 'stand s-' + (k.stand.rot ? 'rot' : k.stand.g))); z.appendChild(el('span', k.stand.n, 'muted')); kl.appendChild(z); });
        if (!kd.length) kl.appendChild(el('div', 'Noch kein Kind angelegt', 'muted'));
        box.appendChild(kl);
        if (kd.length) {
          var kw = el('div', '', 'kids'), mx = Math.max.apply(null, kd.map(function (k) { return k.gesamt; }).concat([1]));
          kd.forEach(function (k) {
            var kr = el('div', '', 'kid'); kr.appendChild(el('span', (k.name || 'Kind ' + k.nr) + (k.klasse ? ' · Kl. ' + k.klasse : '') + (k.alter ? ' · ' + k.alter + ' J.' : ''), 'kn'));
            var bar = el('span', '', 'kbar'), fill = el('i'); fill.style.width = Math.round(100 * k.gesamt / mx) + '%'; bar.appendChild(fill); kr.appendChild(bar);
            var ch = el('span', '', 'kch'); var fs = Object.keys(k.karten).sort(function (x, y) { return k.karten[y] - k.karten[x]; });
            if (!fs.length) ch.appendChild(el('span', 'noch keine Lernkarten', 'muted'));
            fs.forEach(function (f) { var c = el('span', '', 'fch'); c.appendChild(document.createTextNode(f + ' ')); c.appendChild(el('b', String(k.karten[f]))); ch.appendChild(c); });
            kr.appendChild(ch); kw.appendChild(kr);
          }); box.__kw = kw;
        }
        var det = el('div', '', 'accbody'); det.hidden = true; box.appendChild(det);
        if (box.__kw) det.appendChild(box.__kw);
        var info = el('div', '', 'muted'); info.textContent = 'Registriert: ' + fmt(a.created_at) + ' · Letzte Anmeldung: ' + fmt(a.last); det.appendChild(info);
        if (a.promo_code) det.appendChild(el('div', 'Aktionscode ' + a.promo_code + ' · ' + ((j.promos || []).some(function (p) { return p.code === a.promo_code && p.abo; }) ? a.free_days + ' Gratistage je Kind, danach Abo' : !a.free_until && a.free_days ? a.free_days + ' Gratistage, noch nicht begonnen' : String(a.free_until) >= '2090' ? 'dauerhaft kostenlos' : 'kostenlos bis ' + fday(a.free_until)) + ' · bis zu ' + a.max_kids + ' Kinder', 'muted'));
        det.appendChild(el('div', 'Angezeigt werden Vorname, Klasse und Alter des Kindes und die Anzahl der Lernkarten je Fach, keine Themen.', 'muted'));
        function tg() { det.hidden = !det.hidden; box.classList.toggle('open', !det.hidden); head.setAttribute('aria-expanded', String(!det.hidden)); }
        head.onclick = tg; kl.onclick = tg; head.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tg(); } };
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
          mr.appendChild(db2); det.appendChild(mb);
        });
        var gz = kd.filter(function (k) { return k.abo && k.abo.geschenk; }); if (gz.length) det.insertBefore(el('div', '🎁 Geschenkt: ' + gz.map(function (k) { return k.name + ': ' + k.abo.geschenke.map(function (g) { return g.tage + (g.tage === 1 ? ' Tag' : ' Tage') + ' am ' + new Date(g.t).toLocaleDateString('de-DE'); }).join(', '); }).join(' · ')), info);
        if (kd.length && a.owner_email && !(a.free_until && String(a.free_until) >= EWIG)) {
          var gr = el('div', '', 'row'), gb = el('button', '🎁 Gratiszeit schenken', 'go'); gb.type = 'button'; gr.appendChild(gb); det.insertBefore(gr, det.firstChild);
          gb.onclick = function () { var da = det.querySelector('.eantwort'); if (da) { da.remove(); return; } gr.after(schenkFeld(a)); };
        }
        var row = el('div', '', 'row'); det.appendChild(row);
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
  $('back').onclick = function () { if (!sessionStorage.getItem(KEY)) return; FS = 'alle'; if (TAB === 'rows') load(); else showTab('rows'); window.scrollTo(0, 0); };
  $('out').onclick = function () { post('logout').catch(function () {}); sessionStorage.removeItem(KEY); showLogin(''); };
  // Beim Zurueckkommen in den Tab frische Zahlen holen, aber nie waehrend etwas aufgeklappt oder eingetippt ist
  var geladen = Date.now();
  document.addEventListener('visibilitychange', function () { if (document.hidden || !sessionStorage.getItem(KEY) || TAB !== 'rows' || $('list').hidden || Date.now() - geladen < 60000 || document.querySelector('.card2.open')) return; geladen = Date.now(); load(); });
  if (sessionStorage.getItem(KEY)) load();
})();

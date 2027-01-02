// Laeuft VOR der App: Stand vom Server in den Browser legen, Downloads ersetzen
(function () {
  var inc = sessionStorage.getItem('mf-incoming');
  if (inc !== null) {
    sessionStorage.removeItem('mf-incoming');
    if (inc) sessionStorage.setItem('malefin-kids', inc); else sessionStorage.removeItem('malefin-kids');
  } else if (!sessionStorage.getItem('mf-code')) {
    sessionStorage.removeItem('malefin-kids');
  } else if (!sessionStorage.getItem('malefin-kids')) {
    // Kinderdaten fehlen in diesem Tab: letzten Serverstand nehmen oder neu laden lassen, nie mit dem Platzhalter weiterarbeiten
    var b0 = sessionStorage.getItem('mf-base');
    if (b0) sessionStorage.setItem('malefin-kids', b0); else sessionStorage.setItem('mf-version', '-1');
  }
  // Frueher lagen die Kinderdaten fuer alle Tabs gemeinsam im Browser. Alte Reste entfernen, ausser der gesuchten Rettungskopie
  try { var alt = localStorage.getItem('malefin-kids'); if (alt && !/k179698728846841|k1796987331292191/.test(alt)) localStorage.removeItem('malefin-kids'); } catch (e) {}
  // Letzter mit dem Server abgeglichener Stand, damit Loeschungen ein Neuladen ueberstehen
  if (inc !== null) try { sessionStorage.setItem('mf-base', inc); } catch (e) {}
  window.MF_BASE = sessionStorage.getItem('mf-base') || sessionStorage.getItem('malefin-kids');
  var downloads = { save: function (f) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(f.data); a.download = f.filename;
    document.body.appendChild(a); a.click(); a.remove();
    return Promise.resolve();
  } };
  function call(action, data) {
    return fetch('/api/app', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: sessionStorage.getItem('mf-code'), pw: sessionStorage.getItem('mf-pw'), action: action, data: data }) })
      .then(function (r) { if (!r.ok) throw new Error('ai ' + r.status); return r.json(); });
  }
  // Fotos vor dem Senden verkleinern und als JPEG verpacken
  function pack(blob) {
    return createImageBitmap(blob).then(function (img) {
      var f = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * f); c.height = Math.round(img.height * f);
      var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.75).split(',')[1];
    });
  }
  function sample(prompt, opts) {
    opts = opts || {};
    return Promise.all((opts.images || []).map(pack)).then(function (images) {
      return call('ai', { prompt: prompt, images: images, tier: opts.modelTier, lib: opts.lib });
    });
  }
  sample.json = function (prompt, opts) {
    return sample(prompt, opts).then(function (r) {
      var t = r.text, a = t.indexOf('{'), b = t.lastIndexOf('}');
      var j = JSON.parse(t.slice(a, b + 1));
      // Aus dem gemeinsamen Vorrat: nur ein unsichtbarer Vermerk, damit auch das Schaubild von dort kommen kann
      if (r.vorrat && j && typeof j === 'object') Object.defineProperty(j, '_v', { value: 1 });
      return j;
    });
  };
  sample.limits = function () { return Promise.resolve({ images: { maxCount: 4 } }); };
  var ready;
  window.claude = { use: function (name) {
    if (name === 'downloads') return Promise.resolve(downloads);
    if (name !== 'sample' || !sessionStorage.getItem('mf-code')) return Promise.resolve(null);
    ready = ready || call('aiReady').then(function (j) { return j.ready ? sample : null; })
      .catch(function () { ready = null; return null; });
    return ready;
  } };
})();

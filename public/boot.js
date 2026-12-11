// Laeuft VOR der App: Stand vom Server in den Browser legen, Downloads ersetzen
(function () {
  var inc = sessionStorage.getItem('mf-incoming');
  if (inc !== null) {
    sessionStorage.removeItem('mf-incoming');
    if (inc) localStorage.setItem('malefin-kids', inc); else localStorage.removeItem('malefin-kids');
  } else if (!sessionStorage.getItem('mf-code')) {
    localStorage.removeItem('malefin-kids');
  }
  window.MF_BASE = localStorage.getItem('malefin-kids');
  var downloads = { save: function (f) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(f.data); a.download = f.filename;
    document.body.appendChild(a); a.click(); a.remove();
    return Promise.resolve();
  } };
  window.claude = { use: function (name) { return Promise.resolve(name === 'downloads' ? downloads : null); } };
})();

// Anonyme Besucherzaehlung (Vercel, ohne Cookies). Eigene Geraete zaehlen nicht mit:
// einmal www.malefin.de/?ohne-zaehlung oeffnen (rueckgaengig: ?mit-zaehlung). Die Anmeldung in der Verwaltung setzt es auch.
(function () {
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  var aus = false, info = '';
  try {
    if (/[?&]ohne-zaehlung/.test(location.search)) { localStorage.setItem('va-disable', '1'); info = 'Dieses Gerät wird nicht mehr mitgezählt.'; }
    if (/[?&]mit-zaehlung/.test(location.search)) { localStorage.removeItem('va-disable'); info = 'Dieses Gerät wird wieder mitgezählt.'; }
    aus = !!localStorage.getItem('va-disable');
  } catch (e) { if (/[?&]ohne-zaehlung/.test(location.search)) info = 'Das hat in diesem Browser nicht geklappt.'; }
  if (!aus) { var x = document.createElement('script'); x.defer = true; x.src = '/_vercel/insights/script.js'; document.head.appendChild(x); }
  if (info) { var zeig = function () { var d = document.createElement('div'); d.setAttribute('role', 'status'); d.textContent = info; d.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#0b1730;color:#fff;font:600 16px/1.4 sans-serif;padding:14px 20px;border-radius:14px;max-width:88vw;text-align:center;box-shadow:0 8px 30px rgba(11,23,48,.35)'; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 8000); }; if (document.body) zeig(); else document.addEventListener('DOMContentLoaded', zeig); }
})();

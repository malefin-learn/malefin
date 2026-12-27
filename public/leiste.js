// Test-Leiste am unteren Rand (nur Handyansicht, nur wenn niemand angemeldet ist)
(function () {
  try { if (sessionStorage.getItem('mf-code')) return; } catch (e) {}
  if (document.querySelector('.leiste')) return;
  var s = document.createElement('style');
  s.textContent = '.leiste{display:none}@media(max-width:879px){'
    + '.leiste{display:block;position:fixed;left:0;right:0;bottom:0;z-index:30;background:#0b1730;border-top:2px solid #f0c96a;padding:9px 14px calc(9px + env(safe-area-inset-bottom,0px))}'
    + '.leiste div{max-width:560px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:12px}'
    + '.leiste p{margin:0;color:#fff;font-size:14px;line-height:1.25}.leiste p b{color:#f0c96a}'
    + '.leiste a{flex:none;border-radius:999px;background:linear-gradient(135deg,#f0cc7f,#d9a441);color:#0b1730;font:700 16px/1.25 SpHead,system-ui,sans-serif;padding:12px 18px;text-decoration:none;white-space:nowrap}'
    + '.leiste a:focus-visible{outline:3px solid #7fb3ff;outline-offset:3px}'
    + 'body.mit-leiste{padding-bottom:calc(66px + env(safe-area-inset-bottom,0px))}}'
    + '@media(max-width:350px){.leiste p{font-size:12px}.leiste a{padding:11px 13px;font-size:14px}}'
    + '@media print{.leiste{display:none}}'
    // Beim Registrieren und beim Tippen stoert die Leiste nicht
    + 'body:has(#reg:not([hidden])) .leiste,body:has(input:focus) .leiste{display:none}';
  document.head.appendChild(s);
  var d = document.createElement('div');
  d.className = 'leiste'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Malefin testen');
  d.innerHTML = '<div><p><b>Alle Fächer</b><br>mit Vivi lernen</p><a href="/#registrieren">5 Tage kostenlos testen</a></div>';
  document.body.appendChild(d); document.body.classList.add('mit-leiste');
  d.querySelector('a').addEventListener('click', function (e) {
    var r = document.getElementById('sp-reg');
    if (r) { e.preventDefault(); r.click(); }
  });
})();

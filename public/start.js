// Startseite: Vivi-Figuren, kleine Probefrage, sanftes Einblenden
(function () {
  var wrap = document.getElementById('login-wrap');
  function vivi(size, mood, cos) { return window.viviFace(size, mood, cos); }
  wrap.querySelectorAll('.sp-vivi').forEach(function (e) {
    e.appendChild(vivi(Number(e.dataset.size) || 64, e.dataset.vivi || 'smile', e.dataset.cos || ''));
  });
  // Die Augen der oberen Vivi folgen Maus und Finger, beim Tippen schaut sie ins Feld
  var top = wrap.querySelector('.sp-hello .sp-vivi'), eyes = top.querySelector('.eyes');
  function look(x, y) {
    var r = top.getBoundingClientRect(), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
    var far = Math.hypot(dx, dy) || 1, f = Math.min(1, far / 120);
    eyes.style.transform = 'translate(' + (dx / far * 3 * f).toFixed(2) + 'px,' + (dy / far * 2.5 * f).toFixed(2) + 'px)';
  }
  ['pointermove', 'pointerdown'].forEach(function (n) { document.addEventListener(n, function (e) { look(e.clientX, e.clientY); }, { passive: true }); });
  document.addEventListener('touchmove', function (e) { look(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  wrap.addEventListener('focusin', function (e) { var r = e.target.getBoundingClientRect(); look(r.left + r.width / 2, r.top + r.height / 2); });

  var face = document.getElementById('sp-qv'), say = document.getElementById('sp-say');
  face.appendChild(vivi(96, 'think'));
  wrap.querySelectorAll('.sp-ans button').forEach(function (b) {
    b.onclick = function () {
      var ok = b.dataset.ok === '1';
      wrap.querySelectorAll('.sp-ans button').forEach(function (x) { x.className = ''; });
      b.className = ok ? 'ok' : 'no';
      face.textContent = ''; face.appendChild(vivi(96, ok ? 'cheer' : 'think'));
      say.textContent = ok ? 'Genau, 56! Das hast du gut gemacht.' : 'Fast! Tipp: 7 mal 7 ist 49. Dann noch einmal 7 dazu.';
    };
  });
  // Sprungmarken scrollen nur, die Adresse bleibt sauber (ohne #sp-...)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#sp-"]');
    if (!a) return;
    var t = document.getElementById(a.getAttribute('href').slice(1));
    if (!t) return;
    e.preventDefault();
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    t.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
    t.focus({ preventScroll: true });
  });
  var reg = document.getElementById('sp-reg');
  reg.onclick = function () {
    var open = document.getElementById('regopen'), card = document.getElementById('sp-login');
    if (open && !open.closest('[hidden]')) open.click();
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  // Link von anderen Seiten: /#registrieren oeffnet direkt die Registrierung
  if (location.hash === '#registrieren') { history.replaceState(null, '', location.pathname + location.search); reg.onclick(); }
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { threshold: 0.15 });
    wrap.querySelectorAll('.sp-step,.sp-quiz,.sp-subjects>div,.sp-bento>div').forEach(function (e) { e.classList.add('sp-fade'); io.observe(e); });
  }
})();

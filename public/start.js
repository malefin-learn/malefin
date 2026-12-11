// Startseite: Vivi-Figuren, kleine Probefrage, sanftes Einblenden
(function () {
  var wrap = document.getElementById('login-wrap');
  function vivi(size, mood, cos) { return window.viviFace(size, mood, cos); }
  wrap.querySelectorAll('.sp-vivi').forEach(function (e) {
    e.appendChild(vivi(Number(e.dataset.size) || 64, e.dataset.vivi || 'smile', e.dataset.cos || ''));
  });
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
  var reg = document.getElementById('sp-reg');
  reg.onclick = function () {
    var open = document.getElementById('regopen'), card = document.getElementById('sp-login');
    if (open && !open.closest('[hidden]')) open.click();
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { threshold: 0.15 });
    wrap.querySelectorAll('.sp-step,.sp-quiz,.sp-subjects>div,.sp-bento>div').forEach(function (e) { e.classList.add('sp-fade'); io.observe(e); });
  }
})();

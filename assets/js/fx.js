/* Nuvika University 2.0 · Efectos visuales (sin dependencias).
 * Revelado al hacer scroll, contadores animados, inclinación 3D en tarjetas,
 * confeti y burbujas de la mascota. Respeta prefers-reduced-motion. */
(function () {
  'use strict';
  var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.classList.add('in');
      if (e.target.hasAttribute('data-count')) contar(e.target);
    });
  }, { threshold: 0.12 }) : null;

  function contar(el) {
    var fin = Number(el.getAttribute('data-count')), suf = el.getAttribute('data-suf') || '';
    if (quieto || !fin) { el.textContent = fin + suf; return; }
    var t0 = performance.now(), dur = 1100;
    (function paso(t) {
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(fin * e) + suf;
      if (k < 1) requestAnimationFrame(paso);
    })(t0);
  }

  function inclinar(el) {
    if (quieto || el._tilt) return; el._tilt = true;
    el.addEventListener('pointermove', function (ev) {
      var r = el.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
      el.style.transform = 'perspective(900px) rotateY(' + (x * 6) + 'deg) rotateX(' + (-y * 6) + 'deg) translateY(-2px)';
      el.style.setProperty('--mx', (x + 0.5) * 100 + '%'); el.style.setProperty('--my', (y + 0.5) * 100 + '%');
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  }

  function mejorar(root) {
    root = root || document;
    var auto = root.querySelectorAll('.card, .stage, .mod, .res, .vs > div, .section-title');
    Array.prototype.forEach.call(auto, function (el, i) { if (!el.classList.contains('reveal')) { el.classList.add('reveal'); el.style.setProperty('--d', (i % 6) * 60 + 'ms'); } });
    Array.prototype.forEach.call(root.querySelectorAll('.reveal:not(.in), [data-count]'), function (el) {
      if (quieto || !io) { el.classList.add('in'); if (el.hasAttribute('data-count')) contar(el); } else io.observe(el);
    });
    Array.prototype.forEach.call(root.querySelectorAll('.tilt'), inclinar);
  }

  function confeti(n) {
    if (quieto) return;
    var cv = document.createElement('canvas'); cv.className = 'confeti';
    document.body.appendChild(cv);
    var dpr = window.devicePixelRatio || 1, W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; var g = cv.getContext('2d'); g.scale(dpr, dpr);
    var col = ['#6d28d9', '#4f46e5', '#2563eb', '#06b6d4', '#22c55e', '#facc15', '#f472b6'];
    var ps = []; n = n || 160;
    for (var i = 0; i < n; i++) ps.push({ x: W / 2 + (Math.random() - 0.5) * 120, y: H * 0.35, vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 15 - 4, r: Math.random() * 6 + 4, c: col[i % col.length], a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3 });
    var t0 = performance.now();
    (function cuadro(t) {
      g.clearRect(0, 0, W, H);
      ps.forEach(function (p) { p.vy += 0.38; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); g.restore(); });
      if (t - t0 < 3200) requestAnimationFrame(cuadro); else cv.remove();
    })(t0);
  }

  // Observa cada render del SPA y aplica los efectos solo a lo nuevo.
  function arrancar() {
    var app = document.getElementById('app'); if (!app) return;
    mejorar(app);
    new MutationObserver(function () { mejorar(app); }).observe(app, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar); else arrancar();

  window.NUFx = { mejorar: mejorar, confeti: confeti, quieto: quieto };
})();

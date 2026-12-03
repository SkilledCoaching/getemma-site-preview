// Brochure: live calculator, count-up numbers, sliders. Vanilla JS, no tracking.
(function () {
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fmtN = function (n, dec) { return n.toLocaleString('en-US', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 }); };
  function ease(p) { return 1 - Math.pow(1 - p, 3); }
  function whenVisible(el, cb) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { cb(); return; }
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); cb(); } }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(el);
  }

  // Count-up for any [data-count] (final text is already in the HTML, so no-JS shows the real number)
  document.querySelectorAll('[data-count]').forEach(function (el) {
    if (REDUCED) return;
    var to = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec || '0', 10), suf = el.dataset.suffix || '', final = el.textContent;
    whenVisible(el, function () {
      var t0 = null, D = 1500;
      function step(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / D, 1);
        el.textContent = p < 1 ? fmtN(to * ease(p), dec) + suf : final;
        if (p < 1) requestAnimationFrame(step);
      }
      el.textContent = fmtN(0, dec) + suf;
      requestAnimationFrame(step);
    });
  });

  // Calculator
  var rL = document.getElementById('rLeads'), nL = document.getElementById('nLeads'),
      rS = document.getElementById('rSale'), nS = document.getElementById('nSale'),
      rP = document.getElementById('rPct'), nP = document.getElementById('nPct'),
      oU = document.getElementById('oUnworked'), oM = document.getElementById('oMonth'), oY = document.getElementById('oYear');
  if (!rL || !nL || !rS || !nS || !rP || !nP || !oU || !oM || !oY) return;

  var shown = { u: 24, m: 12000, y: 144000 }, raf = {};
  var money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  var units = function (n) { return (Math.round(n * 10) / 10).toLocaleString('en-US'); };
  function tween(key, el, to, fmt, instant) {
    cancelAnimationFrame(raf[key]);
    var from = shown[key];
    if (REDUCED || instant || from === to) { shown[key] = to; el.textContent = fmt(to); return; }
    var t0 = null, D = 450;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / D, 1), v = from + (to - from) * ease(p);
      shown[key] = v; el.textContent = fmt(v);
      if (p < 1) raf[key] = requestAnimationFrame(step); else { shown[key] = to; el.textContent = fmt(to); }
    }
    raf[key] = requestAnimationFrame(step);
  }
  function num(inp, max) {
    var v = parseFloat(inp.value);
    if (isNaN(v) || v < 0) v = 0;
    if (max != null && v > max) v = max;
    return v;
  }
  function paint(r) { var mn = +r.min, mx = +r.max; r.style.setProperty('--p', Math.max(0, Math.min(100, (r.value - mn) / (mx - mn) * 100)) + '%'); }
  function calc(instant) {
    var leads = num(nL), sale = num(nS), pct = num(nP, 100);
    var unworked = leads * pct / 100, monthly = unworked * sale * 0.20, yearly = monthly * 12;
    tween('u', oU, unworked, units, instant);
    tween('m', oM, monthly, money, instant);
    tween('y', oY, yearly, money, instant);
    [rL, rS, rP].forEach(paint);
  }
  function link(r, n, max) {
    r.addEventListener('input', function () { n.value = r.value; calc(); });
    n.addEventListener('input', function () { if (n.value !== '') { r.value = Math.min(num(n, max), +r.max); } calc(); });
    n.addEventListener('blur', function () { n.value = num(n, max); r.value = Math.min(+n.value, +r.max); calc(); });
  }
  link(rL, nL); link(rS, nS); link(rP, nP, 100);
  calc(true);

  // Count the three outputs up from zero the first time the panel scrolls into view
  var panel = document.querySelector('.b-calc-out');
  if (!REDUCED) whenVisible(panel, function () {
    var target = { u: shown.u, m: shown.m, y: shown.y };
    shown = { u: 0, m: 0, y: 0 };
    oU.textContent = '0'; oM.textContent = '$0'; oY.textContent = '$0';
    tween('u', oU, target.u, units); tween('m', oM, target.m, money);
    cancelAnimationFrame(raf.y);
    var t0 = null, D = 1400;
    (function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / D, 1), v = target.y * ease(p);
      shown.y = v; oY.textContent = money(v);
      if (p < 1) raf.y = requestAnimationFrame(step); else calc(true);
    })(performance.now());
  });
})();

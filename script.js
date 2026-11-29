document.documentElement.classList.add('js');
var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Real call player with transcript (capped at 2:00, as on the current site)
(function () {
  var lines = [
    ['emma', "Hi Alexi, this is Emma calling from SKC. How are you doing?"],
    ['alexi', "Hi, oh yeah, how are you going?"],
    ['emma', "I'm good, thanks for asking. I saw you showed some interest in getting me for your business. Is that correct?"],
    ['alexi', "Yeah, that's right."],
    ['emma', "Great. Do you have a few minutes now for me to walk you through what that could look like?"],
    ['alexi', "Yep, go ahead."],
    ['emma', "Perfect. Aside from setting your leads, we act as more of a growth operator so your leads are optimized for closing, not just volume. Just to check, you're getting inbound leads, right?"],
    ['alexi', "Yeah. Sorry, do you guys do inbound leads too? Like, help with that type of stuff?"],
    ['emma', "We work with businesses that are already getting inbound leads and help qualify, nurture and book them so you get more sales-ready conversations."],
    ['alexi', "So you don't actually do the leads itself, because we've got a company that does that for us. We've been working with them for about four years and they've been really good."],
    ['emma', "That's perfect, Alexi. We're not a lead generation company. We step in after you've got the leads, making sure they're qualified, followed up and booked in so you don't lose opportunities. How long have you been running your business?"],
    ['alexi', "We've been going for about eight years."],
    ['emma', "Nice, eight years is solid. Where do your inbound leads usually come from? Ads, socials, or somewhere else?"],
    ['alexi', "We pay a lead acquisition company to organise leads for us. They get us anywhere between 30 to 100 leads a week."],
    ['emma', "That's a healthy volume. What are you hoping to get out of having someone like me in your business?"],
    ['alexi', "At the moment we've got a few appointment setters, and the sales guys sometimes do their own callbacks. A lot of those people are tire kickers and they waste a lot of time, taking time away from genuine customers. We lose opportunities to other solar companies because it takes time to go through all those leads, and sometimes you just miss out."],
    ['emma', "Yeah, that's kind of the thing. If you're not on top of those leads instantly, the good ones slip through."]
  ];
  var box = document.getElementById('transcript');
  var audio = document.getElementById('callAudio');
  if (!box || !audio) return;
  lines.forEach(function (l, i) {
    var d = document.createElement('div');
    d.className = 'line ' + l[0] + (i === 0 ? ' active' : '');
    d.innerHTML = '<div class="speaker">' + (l[0] === 'emma' ? 'Emma' : 'Alexi') + '</div><p></p>';
    d.querySelector('p').textContent = l[1];
    box.appendChild(d);
  });
  var els = box.querySelectorAll('.line');
  var MAX = 120, starts = [], last = 0;
  var btn = document.getElementById('playBtn'), icon = document.getElementById('playIcon');
  var bar = document.getElementById('progressBar'), fill = document.getElementById('progressFill');
  var cur = document.getElementById('currentTime');
  var PLAY = 'M8 5v14l11-7z', PAUSE = 'M6 5h4v14H6zM14 5h4v14h-4z';
  function fmt(s) { s = Math.floor(s || 0); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function dur() { return Math.min(audio.duration || MAX, MAX); }
  function computeStarts() {
    var total = lines.reduce(function (a, l) { return a + l[1].length; }, 0), acc = 0;
    starts = lines.map(function (l) { var s = acc / total * dur(); acc += l[1].length; return s; });
  }
  computeStarts();
  audio.addEventListener('loadedmetadata', computeStarts);
  var started = false;
  function startSync() {
    if (started) return; started = true;
    els.forEach(function (e, i) { if (i > 0) e.classList.add('pending'); });
    box.classList.add('playing');
  }
  btn.addEventListener('click', function () {
    if (audio.paused) { startSync(); audio.play(); icon.setAttribute('d', PAUSE); btn.setAttribute('aria-label', 'Pause the call'); }
    else { audio.pause(); icon.setAttribute('d', PLAY); btn.setAttribute('aria-label', 'Play the call'); }
  });
  bar.addEventListener('click', function (e) {
    var r = bar.getBoundingClientRect();
    audio.currentTime = (e.clientX - r.left) / r.width * dur();
  });
  audio.addEventListener('timeupdate', function () {
    if (audio.currentTime >= MAX) { audio.pause(); audio.currentTime = MAX; icon.setAttribute('d', PLAY); return; }
    fill.style.width = (audio.currentTime / dur() * 100) + '%';
    cur.textContent = fmt(audio.currentTime);
    var a = 0;
    for (var i = 0; i < starts.length; i++) if (audio.currentTime >= starts[i]) a = i;
    if (a !== last) {
      els[last].classList.remove('active'); els[a].classList.add('active');
      for (var k = 0; k <= a; k++) if (els[k].classList.contains('pending')) { els[k].classList.remove('pending'); els[k].classList.add('appear'); }
      box.scrollTo({ top: els[a].offsetTop - box.offsetTop - 40, behavior: 'smooth' });
      last = a;
    }
  });
  audio.addEventListener('ended', function () { icon.setAttribute('d', PLAY); });
})();

// Fade-up on scroll
(function () {
  document.querySelectorAll('.section .h2, .section .sub, .section .display-sm').forEach(function (e) {
    if (!e.closest('.reveal')) e.classList.add('reveal');
  });
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { items.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (e) {
    var sib = e.parentElement ? [].filter.call(e.parentElement.children, function (c) { return c.classList.contains('reveal'); }) : [];
    var i = sib.indexOf(e);
    if (sib.length > 1 && i > 0) e.style.setProperty('--d', Math.min(i, 6) * 90 + 'ms');
    io.observe(e);
  });
})();

// Sticky mobile CTA: show after the hero, hide while the opt-in form is on screen
(function () {
  var cta = document.querySelector('.mobile-cta');
  var optin = document.getElementById('opt-in');
  if (!cta || !optin) return;
  var formVisible = false;
  new IntersectionObserver(function (en) { formVisible = en[0].isIntersecting; update(); }).observe(optin);
  function update() { cta.classList.toggle('show', window.scrollY > 600 && !formVisible); }
  window.addEventListener('scroll', update, { passive: true });
})();

// Nav shrinks on scroll
(function () {
  var w = document.querySelector('.nav-wrap'); if (!w) return;
  var on = false;
  function f() { var s = window.scrollY > 40; if (s !== on) { on = s; w.classList.toggle('scrolled', s); } }
  window.addEventListener('scroll', f, { passive: true }); f();
})();

// When-in-view helper
function inView(el, cb, margin) {
  if (!el) return;
  if (!('IntersectionObserver' in window)) { cb(); return; }
  var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); cb(); } }, { rootMargin: margin || '0px 0px -15% 0px' });
  io.observe(el);
}

// Stats count up
(function () {
  var dts = document.querySelectorAll('.stats dt');
  if (!dts.length || REDUCED) return;
  inView(document.querySelector('.stats'), function () {
    dts.forEach(function (dt) {
      var raw = dt.textContent.trim(), m = raw.match(/^([\d.]+)(.*)$/); if (!m) return;
      var target = parseFloat(m[1]), suf = m[2], dec = (m[1].split('.')[1] || '').length, t0 = null, D = 1600;
      function step(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / D, 1), e = 1 - Math.pow(1 - p, 3);
        dt.textContent = (target * e).toFixed(dec) + suf;
        if (p < 1) requestAnimationFrame(step); else dt.textContent = raw;
      }
      dt.textContent = (0).toFixed(dec) + suf;
      requestAnimationFrame(step);
    });
  });
})();

// Lead -> Emma calling -> booked demo (loops while on screen)
(function () {
  var flow = document.getElementById('flow'); if (!flow) return;
  var steps = flow.querySelectorAll('.fs'), v2 = flow.querySelector('.fs2 .fs-v'), timer;
  if (REDUCED) { flow.classList.add('static'); return; }
  var visible = false, running = false;
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function count(from, to, ms) {
    return new Promise(function (res) {
      var t0 = null;
      function s(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / ms, 1); timer.textContent = Math.round(from + (to - from) * p); if (p < 1) requestAnimationFrame(s); else res(); }
      requestAnimationFrame(s);
    });
  }
  async function loop() {
    if (running) return; running = true;
    while (visible) {
      steps.forEach(function (s) { s.classList.remove('on'); }); v2.innerHTML = 'Dialling in <b class="fs-timer">30</b>s'; timer = v2.querySelector('.fs-timer');
      await wait(500); steps[0].classList.add('on');
      await wait(1100); steps[1].classList.add('on');
      await count(30, 0, 1800); v2.textContent = 'On the phone with them';
      await wait(300); steps[2].classList.add('on');
      await wait(2600);
    }
    running = false;
  }
  if (!('IntersectionObserver' in window)) { flow.classList.add('static'); return; }
  new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) loop(); }, { threshold: .3 }).observe(flow);
})();

// Do-the-sum calculator (reader's own numbers only)
(function () {
  var L = document.getElementById('sumLeads'), R = document.getElementById('sumRate'), S = document.getElementById('sumSale'), out = document.getElementById('sumOut');
  if (!L || !R || !S || !out) return;
  var idle = out.innerHTML;
  function calc() {
    var l = parseFloat(L.value), r = parseFloat(R.value), s = parseFloat(S.value);
    if ([l, r, s].some(function (v) { return isNaN(v) || v < 0; }) || r > 100) { out.innerHTML = idle; return; }
    var lost = l * (r / 100) * s, sales = l * (r / 100);
    out.innerHTML = '<b>$' + Math.round(lost).toLocaleString() + '</b>That\'s about ' + (Math.round(sales * 10) / 10) + ' sales that may have gone to whoever called first.';
  }
  [L, R, S].forEach(function (i) { i.addEventListener('input', calc); });
})();

// FAQ: one open at a time
(function () {
  var ds = document.querySelectorAll('.faq details');
  ds.forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) ds.forEach(function (o) { if (o !== d) o.open = false; }); });
  });
})();

// Products mega menu (desktop) + mobile drawer
(function () {
  var btn = document.querySelector('.nav-prod'), menu = document.getElementById('prodMenu');
  var burger = document.querySelector('.nav-burger'), drawer = document.getElementById('mobileMenu');
  var mBtn = document.querySelector('.mnav-prod'), mSub = document.getElementById('mProd');
  var hoverT, hoverAt = 0;
  function setOpen(b, panel, open) {
    if (!b || !panel) return;
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { panel.hidden = false; requestAnimationFrame(function () { panel.classList.add('open'); }); }
    else { panel.classList.remove('open'); panel.hidden = true; }
  }
  function isOpen(b) { return b && b.getAttribute('aria-expanded') === 'true'; }
  function closeAll() { setOpen(btn, menu, false); setOpen(burger, drawer, false); if (burger) burger.setAttribute('aria-label', 'Open menu'); }
  if (btn && menu) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (isOpen(btn) && Date.now() - hoverAt < 600) return; // just opened by hover; keep it open
      setOpen(btn, menu, !isOpen(btn));
    });
    var li = btn.parentElement;
    var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    if (fine) {
      [li, menu].forEach(function (el) {
        el.addEventListener('mouseenter', function () { clearTimeout(hoverT); if (!isOpen(btn)) { hoverAt = Date.now(); setOpen(btn, menu, true); } });
        el.addEventListener('mouseleave', function () { hoverT = setTimeout(function () { setOpen(btn, menu, false); }, 180); });
      });
    }
  }
  if (burger && drawer) {
    burger.addEventListener('click', function (e) {
      e.stopPropagation(); var o = !isOpen(burger);
      setOpen(burger, drawer, o); burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    });
  }
  if (mBtn && mSub) mBtn.addEventListener('click', function () { var o = !isOpen(mBtn); mBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); mSub.hidden = !o; });
  document.querySelectorAll('.mega .pm-link, .mnav .pm-link').forEach(function (a) {
    a.addEventListener('click', function () {
      var t = document.querySelector(a.getAttribute('href'));
      if (t) { var r = t.closest('.reveal') || t; r.classList.add('in'); }
      closeAll();
    });
  });
  document.addEventListener('click', function (e) {
    if (menu && !menu.hidden && !menu.contains(e.target) && e.target !== btn) setOpen(btn, menu, false);
    if (drawer && !drawer.hidden && !drawer.contains(e.target) && !burger.contains(e.target)) { setOpen(burger, drawer, false); burger.setAttribute('aria-label', 'Open menu'); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var was = isOpen(btn) ? btn : isOpen(burger) ? burger : null;
    closeAll(); if (was) was.focus();
  });
})();

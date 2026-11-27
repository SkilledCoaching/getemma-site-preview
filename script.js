// Rotating industry word in the hero
(function () {
  var el = document.querySelector('.rot-word');
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var words = ['solar and battery', 'HVAC', 'trades', 'construction', 'professional services'];
  var i = 0;
  setInterval(function () {
    el.classList.add('out');
    setTimeout(function () { i = (i + 1) % words.length; el.textContent = words[i]; el.classList.remove('out'); }, 350);
  }, 2600);
})();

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
  btn.addEventListener('click', function () {
    if (audio.paused) { audio.play(); icon.setAttribute('d', PAUSE); btn.setAttribute('aria-label', 'Pause the call'); }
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
      box.scrollTo({ top: els[a].offsetTop - box.offsetTop - 40, behavior: 'smooth' });
      last = a;
    }
  });
  audio.addEventListener('ended', function () { icon.setAttribute('d', PLAY); });
})();

// Fade-up on scroll
(function () {
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { items.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (e) { io.observe(e); });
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

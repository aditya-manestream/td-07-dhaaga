/* Dhaaga, a Manestream demo site. Plain script, no build step.
   Signature moments built first: boiling ink edges, red thread + knot, the twin radar,
   the scroll-driven model of dots, and the Simulation chapters (rain wind, IKEA boxes, meteor rewind). */
(function () {
  'use strict';
  var d = document, w = window, html = d.documentElement;
  var RM = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var G = w.gsap, ST = w.ScrollTrigger;
  if (G && ST) G.registerPlugin(ST);

  /* ---------- smooth scroll ---------- */
  var lenis = null;
  if (w.Lenis && !RM) {
    lenis = new w.Lenis({ lerp: 0.1 });
    if (G && ST) { lenis.on('scroll', ST.update); G.ticker.add(function (t) { lenis.raf(t * 1000); }); G.ticker.lagSmoothing(0); }
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'); var t = id.length > 1 && $(id); if (!t) return;
      e.preventDefault(); closeMenu();
      if (lenis) lenis.scrollTo(t, { offset: -20, duration: 1.4 }); else t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
    });
  });

  /* ---------- visibility helper: run a loop only while its element is on screen ---------- */
  function whenVisible(el, on, off) {
    if (!el) return;
    if (!('IntersectionObserver' in w)) { on(); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? on() : off && off(); }); }, { rootMargin: '100px' }).observe(el);
  }
  function loop(fn) { // a rAF loop that can be paused
    var id = 0, run = false;
    function tick(t) { if (!run) return; fn(t); id = requestAnimationFrame(tick); }
    return { start: function () { if (run || RM) return; run = true; id = requestAnimationFrame(tick); }, stop: function () { run = false; cancelAnimationFrame(id); } };
  }
  function canvas2d(cv) {
    var ctx = cv && cv.getContext && cv.getContext('2d'); if (!ctx) return null;
    var o = { cv: cv, ctx: ctx, w: 0, h: 0 };
    o.fit = function () { var r = cv.getBoundingClientRect(), dpr = Math.min(w.devicePixelRatio || 1, 2); o.w = r.width || cv.width; o.h = r.height || cv.height; cv.width = o.w * dpr; cv.height = o.h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    o.fit(); w.addEventListener('resize', o.fit); return o;
  }
  // progress of an element through the viewport: 0 when its top hits the bottom, 1 when its bottom leaves the top
  function prog(el, start, end) {
    var r = el.getBoundingClientRect(), vh = w.innerHeight;
    var a = start == null ? vh : start, b = end == null ? -r.height : end;
    return clamp((a - r.top) / (a - b || 1), 0, 1);
  }
  var onScroll = [];
  function tickScroll() { onScroll.forEach(function (f) { f(); }); }
  if (lenis) lenis.on('scroll', tickScroll); else w.addEventListener('scroll', tickScroll, { passive: true });
  w.addEventListener('resize', tickScroll);

  /* ---------- 1. boiling ink: re-seed the turbulence a few times a second ---------- */
  var inkN = $('#inkNoise'), wobN = $('#wobNoise'), seed = 1;
  if (inkN && !RM) setInterval(function () { seed = seed % 4 + 1; inkN.setAttribute('seed', seed); wobN.setAttribute('seed', seed + 3); }, 140);

  /* ---------- 2. loader with percentage lines, then the enter step ---------- */
  var loader = $('.loader'), hero = { played: false };
  function playHero() {
    if (hero.played) return; hero.played = true;
    if (G && !RM) G.from('.hero__title .line', { yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.09 });
    if (G && !RM) G.from('.phone--hero', { y: 80, rotate: 6, opacity: 0, duration: 1.2, ease: 'expo.out', delay: 0.2 });
  }
  if (loader) {
    var lines = $$('.loader__lines p'), i = 0, gate = $('.loader__gate');
    var step = function () {
      var p = lines[i]; if (!p) { gate.hidden = false; $('.loader__enter').focus({ preventScroll: true }); return; }
      p.classList.add('on'); var b = $('b', p), v = 0;
      var t = setInterval(function () { v = Math.min(100, v + 7 + Math.random() * 18); b.textContent = Math.round(v) + '%'; if (v >= 100) { clearInterval(t); i++; setTimeout(step, 120); } }, RM ? 5 : 45);
    };
    if (lenis) lenis.stop();
    html.style.overflow = 'hidden';
    step();
    $('.loader__enter').addEventListener('click', function () {
      loader.classList.add('is-out'); html.style.overflow = ''; if (lenis) lenis.start();
      setTimeout(function () { loader.remove(); }, 1000); playHero();
    });
  } else playHero();

  /* ---------- 3. red thread under the header: a travelling wave ---------- */
  var tp = $('#threadPath'), phase = 0;
  function drawThread(t) {
    if (!tp) return; var s = '', amp = 6 + Math.sin(t / 1300) * 3;
    for (var x = 0; x <= 1440; x += 24) { var y = 20 + Math.sin(x / 70 + phase) * amp + Math.sin(x / 23 + phase * 1.7) * 1.4; s += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1); }
    tp.setAttribute('d', s);
  }
  drawThread(0);
  var thr = loop(function (t) { phase = t / 600; drawThread(t); }); thr.start();

  /* ---------- 4. nav: active section gets the squiggle and the hand-drawn circle ---------- */
  var navLinks = $$('.nav__links a'), navWrap = $('.nav__links'), sq = $('.nav__squiggle'), circ = $('.nav__circle');
  function setActive(a) {
    navLinks.forEach(function (l) { l.classList.toggle('is-on', l === a); });
    navWrap.classList.toggle('has-on', !!a); if (!a) return;
    var x = a.offsetLeft, wd = a.offsetWidth;
    sq.style.width = (wd - 20) + 'px'; sq.style.transform = 'translateX(' + (x + 10) + 'px)';
    circ.style.width = (wd + 16) + 'px'; circ.style.transform = 'translateX(' + (x - 8) + 'px)';
    var p = $('path', circ); p.style.transition = 'none'; p.style.strokeDashoffset = 420; void p.getBoundingClientRect(); p.style.transition = ''; p.style.strokeDashoffset = '';
  }
  var lastA = null;
  onScroll.push(function () {
    var a = null; navLinks.forEach(function (l) { var s = $(l.getAttribute('href')); if (s) { var r = s.getBoundingClientRect(); if (r.top < w.innerHeight * 0.4 && r.bottom > w.innerHeight * 0.4) a = l; } });
    if (a !== lastA) { lastA = a; setActive(a); }
  });

  /* ---------- 5. progress line with the knot, and the bottom dock ---------- */
  var knot = $('.progress__knot'), line = $('.progress__line'), dock = $('.dock');
  onScroll.push(function () {
    var max = d.documentElement.scrollHeight - w.innerHeight, p = max > 0 ? w.scrollY / max : 0;
    if (knot) knot.style.transform = 'translateY(' + (p * (line.offsetHeight - 24)) + 'px) rotate(' + (p * 720) + 'deg)';
    if (dock) dock.classList.toggle('is-in', w.scrollY > w.innerHeight * 0.8 && p < 0.97);
  });

  /* ---------- 6. mobile menu ---------- */
  var burger = $('.nav__burger'), menu = $('#menu');
  function closeMenu() { if (!menu || menu.hidden) return; menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  burger.addEventListener('click', function () {
    var open = menu.hidden; menu.hidden = !open; burger.setAttribute('aria-expanded', String(open));
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open && G && !RM) G.from('.menu a', { y: 40, opacity: 0, stagger: 0.05, duration: 0.6, ease: 'expo.out' });
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ---------- 7. hero radar: a sweep that lights up other twins ---------- */
  var rc = canvas2d($('.radar__cv')), blips = [], live = $('.js-live'), liveN = 1204331;
  if (rc) {
    var radar = loop(function (t) {
      var c = rc.ctx, W = rc.w, H = rc.h, cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2, a = (t / 1400) % (Math.PI * 2);
      c.clearRect(0, 0, W, H); c.strokeStyle = 'rgba(26,18,56,.15)'; c.lineWidth = 1;
      for (var k = 1; k <= 4; k++) { c.beginPath(); c.arc(cx, cy, R * k / 4.2, 0, 7); c.stroke(); }
      var g = c.createRadialGradient ? null : null; // keep it light: a wedge in red
      c.fillStyle = 'rgba(224,38,125,.12)'; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R, a - 0.5, a); c.closePath(); c.fill();
      if (Math.random() < 0.35) { var rr = R * (0.2 + Math.random() * 0.75); blips.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr, l: 1 }); }
      blips = blips.filter(function (b) { b.l -= 0.006; return b.l > 0; });
      blips.forEach(function (b) { c.fillStyle = 'rgba(26,18,56,' + b.l + ')'; c.beginPath(); c.arc(b.x, b.y, 2.4, 0, 7); c.fill(); });
    });
    whenVisible(rc.cv, radar.start, radar.stop);
  }
  setInterval(function () { liveN += 3 + Math.floor(Math.random() * 40); if (live) live.textContent = fmt(liveN); }, 160);

  /* ---------- 8. city at night: windows switch on as you scroll ---------- */
  var city = canvas2d($('.city__cv')), cityEl = $('.city');
  if (city) {
    var bld = [], rnd = function (s) { var x = Math.sin(s) * 1e4; return x - Math.floor(x); };
    for (var b = 0; b < 46; b++) bld.push({ x: b / 46, w: 0.018 + rnd(b) * 0.03, h: 0.25 + rnd(b * 7) * 0.55, z: rnd(b * 3) });
    var drawCity = function () {
      var c = city.ctx, W = city.w, H = city.h, p = prog(cityEl, w.innerHeight, -cityEl.offsetHeight + w.innerHeight);
      c.fillStyle = '#0e0a1f'; c.fillRect(0, 0, W, H);
      bld.sort(function (a, b2) { return a.z - b2.z; }).forEach(function (o, n) {
        var par = (o.z - 0.5) * 80 * p, bx = o.x * W * 1.1 - W * 0.05 + par, bw = o.w * W, bh = o.h * H * (0.7 + o.z * 0.4), by = H - bh;
        c.fillStyle = 'rgb(' + (20 + o.z * 12) + ',' + (14 + o.z * 10) + ',' + (40 + o.z * 18) + ')'; c.fillRect(bx, by, bw, bh);
        for (var yy = by + 8; yy < H - 8; yy += 12) for (var xx = bx + 5; xx < bx + bw - 5; xx += 9) {
          var on = rnd(xx * 0.13 + yy * 0.7 + n) < p * 1.1 - 0.05;
          if (on) { c.fillStyle = rnd(xx + yy) > 0.9 ? '#E0267D' : 'rgba(255,214,150,' + (0.5 + o.z * 0.5) + ')'; c.fillRect(xx, yy, 4, 6); }
        }
      });
    };
    onScroll.push(function () { var r = cityEl.getBoundingClientRect(); if (r.bottom > 0 && r.top < w.innerHeight) drawCity(); });
    w.addEventListener('resize', drawCity); drawCity();
  }

  /* ---------- 9. marquees: speed follows scroll velocity ---------- */
  var marq = $$('.marquee').map(function (m, i) {
    var tr = $('.marquee__track', m), sp = $('span', tr); for (var k = 0; k < 3; k++) tr.appendChild(sp.cloneNode(true));
    return { tr: tr, sp: sp, x: 0, dir: i % 2 ? 1 : -1 };
  });
  var vel = 0, lastY = w.scrollY;
  var mq = loop(function () {
    var y = w.scrollY; vel = lerp(vel, y - lastY, 0.1); lastY = y;
    marq.forEach(function (m) { var wd = m.sp.offsetWidth || 1000; m.x += m.dir * (1 + Math.abs(vel) * 0.25); if (m.x < -wd) m.x += wd; if (m.x > 0) m.x -= wd; m.tr.style.transform = 'translateX(' + m.x + 'px)'; });
  });
  mq.start();

  /* ---------- 10. app phones ---------- */
  var ring = $('.ring__val'), ringT = $('.js-ring');
  onScroll.push(function () {
    var el = $('.app'); if (!el) return; var p = clamp(prog(el) * 1.6, 0, 0.72);
    if (ring) ring.style.strokeDashoffset = 100 - p * 100; if (ringT) ringT.textContent = Math.round(p * 100) + '%';
  });
  if (G && ST && !RM) {
    G.from('.app__phones .phone', { y: 120, rotate: function (i) { return (i - 1) * 5; }, opacity: 0, stagger: 0.12, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.app__phones', start: 'top 85%' } });
    G.from('.ticket__stamp', { scale: 2.6, opacity: 0, duration: 0.5, ease: 'back.out(2)', scrollTrigger: { trigger: '.ticket', start: 'top 70%' } });
  }

  /* ---------- 11. Act I: swipes counter and the notification stack ---------- */
  var swE = $('.js-swipes'), notifs = $$('.notifs li'), act1 = $('.act--one');
  onScroll.push(function () {
    if (!act1) return; var p = prog(act1, w.innerHeight, 0);
    if (swE) swE.textContent = fmt(3912 * p);
    notifs.forEach(function (n, k) { var q = clamp(p * notifs.length * 1.2 - k, 0, 1); n.style.opacity = RM ? 1 : q; n.style.transform = RM ? '' : 'translateX(' + (1 - q) * 60 + 'px) rotate(' + (1 - q) * 4 + 'deg)'; });
  });

  /* ---------- 12. three pinned lines ---------- */
  var p3 = $('.pin3'), p3l = $$('.pin3__line');
  onScroll.push(function () {
    if (!p3 || RM) return; var p = prog(p3, 0, -(p3.offsetHeight - w.innerHeight)) * 3;
    p3l.forEach(function (l, k) { var q = 1 - Math.min(1, Math.abs(p - k - 0.5) * 2.2); if (k === 2 && p > 2.5) q = 1; if (k === 0 && p < 0.5) q = 1; q = clamp(q, 0, 1); l.style.opacity = q; l.style.transform = 'scale(' + (0.85 + q * 0.15) + ') rotate(' + (1 - q) * -3 + 'deg)'; });
  });

  /* ---------- 13. connect: services connect, twin generates, scanner spins ---------- */
  var con = $('.connect'), svc = $$('.svc li'), chips = $$('.chips span'), gen = $('.js-gen'), pts = $('.js-points'), hrs = $('.js-hours'), genP = 0;
  onScroll.push(function () {
    if (!con) return; var p = prog(con, w.innerHeight * 0.8, -con.offsetHeight * 0.3);
    svc.forEach(function (s, k) { var on = p > 0.08 + k * 0.06; if (on !== s.classList.contains('on')) { s.classList.toggle('on', on); $('span', s).textContent = on ? 'Connected ✓' : 'Connect'; } });
    genP = clamp((p - 0.25) / 0.6, 0, 1); if (gen) gen.textContent = Math.round(genP * 100) + '%';
    if (pts) pts.textContent = fmt(genP * 2481903); if (hrs) hrs.textContent = fmt(genP * 412);
    chips.forEach(function (c, k) { var q = clamp(genP * chips.length * 1.1 - k, 0, 1); if (!RM) { c.style.opacity = q; c.style.transform = 'scale(' + (0.6 + q * 0.4) + ') rotate(' + (1 - q) * -6 + 'deg)'; } });
  });
  var sc = canvas2d($('.scan__cv'));
  if (sc) {
    var sph = []; for (var s2 = 0; s2 < 520; s2++) { var yv = 1 - (s2 / 519) * 2, rv = Math.sqrt(1 - yv * yv), th = s2 * 2.39996; sph.push([Math.cos(th) * rv, yv * 1.18, Math.sin(th) * rv]); }
    var scan = loop(function (t) {
      var c = sc.ctx, W = sc.w, H = sc.h, R = Math.min(W, H) * 0.32, a = t / 2600, sy = (Math.sin(t / 700) * 0.5 + 0.5) * H;
      c.clearRect(0, 0, W, H);
      sph.forEach(function (q, k) {
        var x = q[0] * Math.cos(a) - q[2] * Math.sin(a), z = q[0] * Math.sin(a) + q[2] * Math.cos(a), px = W / 2 + x * R, py = H / 2 - 10 + q[1] * R * 0.9;
        var lit = k / sph.length < genP, near = Math.abs(py - sy) < 10;
        c.fillStyle = near ? '#E0267D' : lit ? 'rgba(224,38,125,' + (0.35 + z * 0.35) + ')' : 'rgba(26,18,56,' + (0.15 + (z + 1) * 0.25) + ')';
        c.beginPath(); c.arc(px, py, z > 0 ? 2 : 1.2, 0, 7); c.fill();
      });
      c.strokeStyle = '#E0267D'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, sy); c.lineTo(W, sy); c.stroke();
    });
    whenVisible(sc.cv, scan.start, scan.stop);
  }

  /* ---------- 14. Act II quiz ---------- */
  var quiz = $('.quiz');
  if (quiz) {
    var upd = function () {
      var f = quiz.querySelector('input[name=fri]:checked'), km = quiz.querySelector('input[name=km]').value, db = $$('input[name=db]:checked', quiz).map(function (i) { return i.value; });
      $('.js-q1').textContent = f ? f.value : 'anything'; $('.js-q2').textContent = km + ' km'; $('.js-km').textContent = km + ' km';
      $('.js-q3').textContent = db.length ? db.join(', ') : 'anything in particular';
    };
    quiz.addEventListener('input', upd); quiz.addEventListener('change', upd); upd();
    $('[data-twin]', quiz).addEventListener('click', function (e) { burst(e.clientX, e.clientY); e.currentTarget.lastChild.textContent = 'Twin started. This is a concept.'; });
  }
  function burst(x, y) {
    if (RM || !G) return;
    for (var k = 0; k < 22; k++) { var s3 = d.createElement('i'); s3.className = 'burst'; s3.style.left = x + 'px'; s3.style.top = y + 'px'; d.body.appendChild(s3);
      G.to(s3, { x: (Math.random() - 0.5) * 420, y: -Math.random() * 300 + 120, rotate: Math.random() * 720, opacity: 0, duration: 1.2 + Math.random() * 0.6, ease: 'power3.out', onComplete: s3.remove.bind(s3) }); }
  }

  /* ---------- 15. Hall 7: thousands of twins look at your cursor ---------- */
  var hall = canvas2d($('.hall__cv')), mx = 0.5, my = 0.5;
  w.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
  if (hall) {
    var hs = loop(function () {
      var c = hall.ctx, W = hall.w, H = hall.h, r = hall.cv.getBoundingClientRect(), gap = W < 600 ? 14 : 18, rad = gap * 0.36;
      c.clearRect(0, 0, W, H);
      for (var y = gap / 2; y < H; y += gap) for (var x = gap / 2; x < W; x += gap) {
        var dx = mx - r.left - x, dy = my - r.top - y, dl = Math.hypot(dx, dy) || 1, near = dl < 120;
        c.fillStyle = near ? '#E0267D' : '#2b2350'; c.beginPath(); c.arc(x, y, rad, 0, 7); c.fill();
        c.fillStyle = '#F4ECDD'; var ox = dx / dl * rad * 0.45, oy = dy / dl * rad * 0.45;
        c.fillRect(x - rad * 0.42 + ox, y - 1 + oy, 2, 2); c.fillRect(x + rad * 0.22 + ox, y - 1 + oy, 2, 2);
      }
    });
    whenVisible(hall.cv, hs.start, hs.stop);
  }

  /* ---------- 16. count-ups when a number scrolls in ---------- */
  function countUp(el, to, dur) {
    if (!el) return; var done = false;
    whenVisible(el, function () { if (done) return; done = true; var t0 = performance.now();
      (function f(t) { var q = RM ? 1 : clamp((t - t0) / dur, 0, 1); el.textContent = fmt(to * (1 - Math.pow(1 - q, 3))); if (q < 1) requestAnimationFrame(f); })(t0); });
  }
  countUp($('.js-first'), 4180000, 2200); countUp($('.js-9412'), 9412, 2400);
  $$('.math__rows b').forEach(function (b) { var n = +b.textContent.replace(/,/g, ''); b.textContent = '0'; countUp(b, n, 1600); });

  /* ---------- 17. the model: dots go from population to funnel to lifetimes ---------- */
  var mdl = canvas2d($('.model__cv')), mEl = $('.model'), mTitle = $('.js-stage-title'), mCap = $('.js-stage-cap'), mStages = $$('.model__stages li');
  var CAPS = ['Every dot is a person your twin could meet.', 'Most drift away. A few keep talking.', 'For the few, it plays out whole lives.'], curStage = -1;
  if (mdl && mEl) {
    var N = 900, dots = []; for (var k2 = 0; k2 < N; k2++) dots.push({ r1: Math.random(), r2: Math.random(), keep: k2 < 60 ? 1 : 0, lane: k2 % 12 });
    var drawModel = function (t) {
      var c = mdl.ctx, W = mdl.w, H = mdl.h, p = prog(mEl, 0, -(mEl.offsetHeight - w.innerHeight)) * 2, s = Math.min(2, p);
      var st = s < 0.66 ? 0 : s < 1.4 ? 1 : 2; if (st !== curStage) { curStage = st; mTitle.textContent = ['Population', 'Funnel', 'Lifetimes'][st]; mCap.textContent = CAPS[st]; mStages.forEach(function (l, i) { l.classList.toggle('is-on', i === st); }); }
      c.clearRect(0, 0, W, H);
      dots.forEach(function (o, i) {
        var ax = o.r1 * W, ay = o.r2 * H + Math.sin(t / 900 + i) * 3;                        // population
        var fy = (o.r2 * 0.9 + 0.05) * H, fw = lerp(W * 0.9, W * 0.06, fy / H);                    // funnel
        var bx = o.keep ? W / 2 + (o.r1 - 0.5) * W * 0.05 : W / 2 + (o.r1 - 0.5) * fw, by = o.keep ? H * 0.88 + o.r2 * 10 : fy;
        var lx = ((o.r1 + t / 9000) % 1) * W, ly = H * (0.12 + o.lane * 0.07);                     // lifetimes
        var q1 = clamp(s, 0, 1), q2 = clamp(s - 1, 0, 1), x = lerp(ax, bx, q1), y = lerp(ay, by, q1);
        if (o.keep) { x = lerp(x, lx, q2); y = lerp(y, ly, q2); }
        var a = o.keep ? 1 : 1 - q1 * 0.8 - q2 * 0.2;
        c.fillStyle = o.keep && q1 > 0.5 ? '#E0267D' : 'rgba(26,18,56,' + a.toFixed(2) + ')';
        c.beginPath(); c.arc(x, y, o.keep ? 3 : 2, 0, 7); c.fill();
        if (o.keep && q2 > 0.5) { c.strokeStyle = 'rgba(224,38,125,.25)'; c.beginPath(); c.moveTo(0, ly); c.lineTo(x, y); c.stroke(); }
      });
    };
    var ml = loop(drawModel); whenVisible(mdl.cv, ml.start, ml.stop); drawModel(0);
    onScroll.push(function () { var r = mEl.getBoundingClientRect(); if (r.bottom > 0 && r.top < w.innerHeight) drawModel(performance.now()); });
  }

  /* ---------- 18. Simulation: sticky stats + chapters ---------- */
  var livesEl = $('.lives'), lv = $('.js-lives'), sv = $('.js-survive'), d1 = $('.js-d1'), d2 = $('.js-d2'), sp = $('.spark__p'), chaps = $$('.chapters li'), scenes = $$('.scene');
  var spark = []; for (var k3 = 0; k3 < 60; k3++) spark.push(86 + Math.sin(k3 * 0.7) * 6 + Math.sin(k3 * 2.3) * 4);
  onScroll.push(function () {
    if (!livesEl) return; var p = prog(livesEl, w.innerHeight * 0.5, -livesEl.offsetHeight + w.innerHeight * 0.5);
    lv.textContent = fmt(lerp(1150, 10000, p)); sv.textContent = Math.round(lerp(96, 94, p) + Math.sin(p * 40) * 1.5);
    d1.textContent = fmt(p * 8411); d2.textContent = fmt(p * 3120);
    var n = Math.max(2, Math.round(p * spark.length)), s4 = '';
    for (var i = 0; i < n; i++) s4 += (i ? 'L' : 'M') + (i / (spark.length - 1) * 200).toFixed(1) + ' ' + (50 - (spark[i] - 70) * 1.6).toFixed(1);
    sp.setAttribute('d', s4);
    var cur = 0; scenes.forEach(function (sc2, i) { if (sc2.getBoundingClientRect().top < w.innerHeight * 0.5) cur = i; });
    chaps.forEach(function (c, i) { c.classList.toggle('is-on', i === cur); });
  });
  chaps.forEach(function (c, i) { c.style.cursor = 'pointer'; c.addEventListener('click', function () { var t = scenes[i]; if (lenis) lenis.scrollTo(t, { offset: -120 }); else t.scrollIntoView(); }); });

  // rain with cursor wind
  var rn = canvas2d($('.rain'));
  if (rn) {
    var drops = []; for (var k4 = 0; k4 < 260; k4++) drops.push({ x: Math.random(), y: Math.random(), v: 0.6 + Math.random() * 0.8 });
    var wind = 0;
    var rl = loop(function () {
      var c = rn.ctx, W = rn.w, H = rn.h, r = rn.cv.getBoundingClientRect(), tw = clamp((mx - r.left) / W - 0.5, -0.6, 0.6) * 2; wind = lerp(wind, tw, 0.05);
      c.fillStyle = 'rgba(39,42,51,.45)'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(200,215,240,.7)'; c.lineWidth = 1.2;
      drops.forEach(function (o) { o.y += o.v * 0.012; o.x += wind * 0.006; if (o.y > 1) { o.y = 0; o.x = Math.random(); } if (o.x > 1) o.x -= 1; if (o.x < 0) o.x += 1;
        c.beginPath(); c.moveTo(o.x * W, o.y * H); c.lineTo(o.x * W - wind * 14, o.y * H - 14); c.stroke(); });
      c.fillStyle = '#1A1238'; c.beginPath(); c.ellipse(W / 2, H - 6, 70, 8, 0, 0, 7); c.fill();
      c.fillStyle = '#E0267D'; c.beginPath(); c.arc(W / 2 - 30 + wind * 10, H - 90, 46, Math.PI, 0); c.fill(); // their umbrella tilts in the wind
    });
    whenVisible(rn.cv, rl.start, rl.stop);
  }

  // IKEA: boxes drop with matter-js, click to add one
  var ik = $('.ikea');
  if (ik && w.Matter) {
    var M = w.Matter, eng = null, cv = d.createElement('canvas'); cv.style.width = '100%'; cv.style.height = '100%'; ik.appendChild(cv);
    var ic = canvas2d(cv), started = false, added = 0;
    var addBox = function (x) { if (!eng) return; var s5 = 40 + Math.random() * 50; M.Composite.add(eng.world, M.Bodies.rectangle(x || ic.w * (0.2 + Math.random() * 0.6), -60, s5 * 1.4, s5, { angle: Math.random() - 0.5, restitution: 0.2, friction: 0.6, label: 'box' + (added++ % 4) })); };
    var start = function () {
      if (started) { il.start(); return; } started = true; eng = M.Engine.create();
      var W = ic.w, H = ic.h; M.Composite.add(eng.world, [M.Bodies.rectangle(W / 2, H + 30, W * 2, 60, { isStatic: true }), M.Bodies.rectangle(-30, H / 2, 60, H * 3, { isStatic: true }), M.Bodies.rectangle(W + 30, H / 2, 60, H * 3, { isStatic: true })]);
      for (var k5 = 0; k5 < 9; k5++) setTimeout(addBox, k5 * 260);
      il.start();
    };
    var il = loop(function () {
      M.Engine.update(eng, 1000 / 60); var c = ic.ctx; c.clearRect(0, 0, ic.w, ic.h);
      M.Composite.allBodies(eng.world).forEach(function (bd) { if (bd.isStatic) return;
        c.save(); c.translate(bd.position.x, bd.position.y); c.rotate(bd.angle);
        var bw = bd.bounds.max.x - bd.bounds.min.x, v = bd.vertices, w2 = Math.hypot(v[1].x - v[0].x, v[1].y - v[0].y), h2 = Math.hypot(v[2].x - v[1].x, v[2].y - v[1].y);
        c.fillStyle = '#c9a676'; c.fillRect(-w2 / 2, -h2 / 2, w2, h2); c.strokeStyle = '#1A1238'; c.lineWidth = 2; c.strokeRect(-w2 / 2, -h2 / 2, w2, h2);
        c.fillStyle = '#1A1238'; c.font = '700 11px Schibsted Grotesk, sans-serif'; c.fillText(['ALMARI', 'DIWAN', 'RACK', 'SHELF'][+bd.label.slice(3)], -w2 / 2 + 6, 4); c.restore(); });
    });
    whenVisible(ik, start, function () { il.stop(); });
    ik.addEventListener('click', function (e) { var r = ik.getBoundingClientRect(); addBox(e.clientX - r.left); });
  }

  // meteor scrubbed by scroll, so scrolling back rewinds it; the clock and the fifty years too
  var met = $('.meteor'), rock = $('.meteor__rock'), mtx = $('.meteor__txt'), hh = $('.clock__h'), mm = $('.clock__m'), yrs = $('.years');
  if (yrs) for (var k6 = 0; k6 < 50; k6++) yrs.appendChild(d.createElement('i'));
  var yrI = yrs ? $$('i', yrs) : [];
  onScroll.push(function () {
    if (met) { var p = prog(met, w.innerHeight, w.innerHeight * 0.1); rock.style.left = lerp(85, 42, p) + '%'; rock.style.top = lerp(-12, 58, p) + '%'; rock.style.transform = 'scale(' + lerp(0.6, 1.5, p) + ')'; mtx.style.opacity = clamp((p - 0.75) * 4, 0, 1); met.style.filter = p > 0.92 ? 'brightness(' + (1 + (p - 0.92) * 8) + ')' : ''; }
    if (hh) { var q = prog(hh.ownerSVGElement, w.innerHeight, w.innerHeight * 0.2); hh.setAttribute('transform', 'rotate(' + q * (90 + 3.5) + ' 100 100)'); mm.setAttribute('transform', 'rotate(' + q * (360 * 3 + 42) + ' 100 100)'); }
    if (yrs) { var q2 = prog(yrs, w.innerHeight, w.innerHeight * 0.2); yrI.forEach(function (y, i) { y.classList.toggle('on', i < q2 * 50); }); }
  });

  /* ---------- 19. finale lines + the invite ---------- */
  if (G && ST && !RM) {
    $$('.finale__line').forEach(function (l, i) { G.from(l, { yPercent: 60, opacity: 0, rotate: -3, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: l, start: 'top 85%' } }); });
    G.from('.invite', { y: 80, rotate: 4, opacity: 0, duration: 1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.invite', start: 'top 90%' } });
    G.from('.tier', { y: 100, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.tiers', start: 'top 85%' } });
  }
  var msgs = { yes: 'See you Sunday. Meera said yes too.', maybe: 'Your twin will hold the table until 11 AM.', no: 'Your twin is already looking again.' };
  $$('.invite__rsvp button').forEach(function (b) {
    b.addEventListener('click', function (e) {
      $$('.invite__rsvp button').forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      $('.invite__msg').textContent = msgs[b.dataset.r]; if (b.dataset.r === 'yes') burst(e.clientX, e.clientY);
    });
  });

  /* ---------- 20. footer clock ---------- */
  var tm = $('.js-time');
  var clk = function () { if (tm) tm.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
  clk(); setInterval(clk, 15000);

  tickScroll();
})();

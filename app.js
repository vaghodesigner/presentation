(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  var deck = $('#deck'), wrap = $('#wrap'), slides = $$('.slide'), N = slides.length;
  var dots = $('#dots'), cnt = $('#cnt'), pv = $('#pv'), nx = $('#nx');
  var cur = -1, W = 1440, H = 768;
  // «Кто я в жизни» is a side branch: opened only from the hero button,
  // the main sequence (hero → achievements → …) skips it.
  var LIFE = slides.indexOf($('.s-life')), lifeOpen = false;
  // The main path (hero → achievements → «Три кейса») is pages 1–3. Each case is its own branch
  // (data-branch on its slides), opened only from its card; its pages continue from 4.
  var CASES = slides.indexOf($('.s-cases'));
  var branches = {};
  slides.forEach(function (s, i) { var b = s.dataset.branch; if (b) (branches[b] = branches[b] || []).push(i); });
  var order = slides.map(function (s, i) { return i; }).filter(function (i) { return i !== LIFE && !slides[i].dataset.branch; });
  var seqs = {};
  Object.keys(branches).forEach(function (b) { seqs[b] = order.concat(branches[b]); });
  // the sequence a slide belongs to: its branch (main pages + case pages) or the main path
  function seqOf(n) { var b = slides[n] && slides[n].dataset.branch; return b ? seqs[b] : order; }
  function shown() {
    if (cur > -1 && slides[cur].dataset.branch) return seqOf(cur);
    return lifeOpen ? [0, LIFE].concat(order.slice(1)) : order;
  }

  /* ---------- scale the 1440×768 canvas to the window ---------- */
  function fit() {
    var vw = innerWidth, vh = innerHeight;
    var stack = vw < 760 && vh > vw; // portrait phones: slides stacked
    document.body.classList.toggle('stack', stack);
    if (stack) {
      var s = vw / W, list = shown();
      deck.style.height = (H * list.length) + 'px';
      slides.forEach(function (el, i) {
        var k = list.indexOf(i);
        el.style.display = k < 0 ? 'none' : '';
        el.style.top = (k * H) + 'px'; el.style.bottom = 'auto'; el.style.height = H + 'px';
      });
      deck.style.left = '0'; deck.style.top = '0';
      deck.style.transform = 'scale(' + s + ')';
      wrap.style.width = vw + 'px'; wrap.style.height = (H * list.length * s) + 'px';
      wrap.style.marginTop = '0';
    } else {
      var k = Math.min(vw / W, (vh - 64) / H);
      deck.style.height = H + 'px';
      slides.forEach(function (el) { el.style.display = ''; el.style.top = ''; el.style.bottom = ''; el.style.height = ''; });
      deck.style.left = '50%'; deck.style.top = '50%';
      deck.style.transform = 'translate(-50%,-50%) scale(' + k + ')';
      wrap.style.width = (W * k) + 'px'; wrap.style.height = (H * k) + 'px';
      wrap.style.marginTop = '-44px';
    }
  }
  addEventListener('resize', fit);

  /* ---------- slide switching (user-initiated only) ---------- */
  slides.forEach(function (s) { if (s.dataset.accent) s.style.setProperty('--a', s.dataset.accent); });
  // dots show the sequence you are in: the main path, or the main path + the open case
  var dotsSeq = null;
  function renderDots(seq) {
    if (seq === dotsSeq) return;
    dotsSeq = seq; dots.innerHTML = '';
    seq.forEach(function (i, k) {
      var b = document.createElement('button');
      b.setAttribute('aria-label', 'Слайд ' + (k + 1));
      b.onclick = function () { go(i); };
      dots.appendChild(b);
    });
  }
  /* ---------- step-by-step builds: items appear one at a time on click / → ---------- */
  var builds = [['.s-prob', '.prob'], ['.s-proc', '.step']].map(function (c) {
    var slide = $(c[0]), btn = slide && $('.build-next', slide);
    return { idx: slides.indexOf(slide), items: slide ? $$(c[1], slide) : [], btn: btn, count: btn && $('.build-next-count', btn), shown: 0 };
  }).filter(function (b) { return b.idx > -1 && b.items.length; });
  function buildAt(n) { for (var i = 0; i < builds.length; i++) if (builds[i].idx === n) return builds[i]; return null; }
  function setBuild(b, n) {
    b.shown = Math.max(0, Math.min(b.items.length, n));
    b.items.forEach(function (p, i) {
      p.classList.toggle('shown', i < b.shown);
      p.classList.toggle('latest', i === b.shown - 1);
      p.setAttribute('aria-hidden', i >= b.shown);
      var r = $('.reveal', p);
      if (i >= b.shown && r) { p.classList.remove('open'); r.classList.remove('open'); }
    });
    if (b.btn) {
      b.btn.classList.toggle('done', b.shown === b.items.length);
      b.count.textContent = Math.min(b.shown + 1, b.items.length) + ' / ' + b.items.length;
    }
  }
  builds.forEach(function (b) { if (b.btn) b.btn.addEventListener('click', function () { setBuild(b, b.shown + 1); }); });

  function go(n, silent) {
    n = Math.max(0, Math.min(N - 1, n));
    if (n === cur) return;
    var relayout = (n === LIFE && !lifeOpen) || cur < 0 || seqOf(n) !== seqOf(cur);
    if (n === LIFE) lifeOpen = true;
    var seq = seqOf(n), k = seq.indexOf(n);
    renderDots(seq);
    slides.forEach(function (s, i) { s.classList.toggle('active', i === n); s.setAttribute('aria-hidden', i !== n); });
    $$('button', dots).forEach(function (b, i) { b.classList.toggle('on', i === k); });
    document.documentElement.style.setProperty('--a', slides[n].dataset.accent || '#76b900');
    cnt.textContent = n === LIFE ? slides[n].getAttribute('aria-label') : (k + 1) + ' / ' + seq.length;
    pv.disabled = n === 0; nx.disabled = n !== LIFE && n === seq[seq.length - 1];
    var bld = buildAt(n);
    if (bld) setBuild(bld, cur > n ? bld.items.length : 0);
    cur = n;
    if (relayout) fit();
    if (!silent) history.replaceState(null, '', '#' + (n + 1));
  }
  // life → next continues the main sequence after the hero; life → back returns to the hero
  function step(d) {
    if (cur === LIFE) return go(d > 0 ? order[1] : 0);
    // on build slides, next/back first reveal or hide the items one by one
    var b = buildAt(cur);
    if (b && !document.body.classList.contains('stack')) {
      if (d > 0 && b.shown < b.items.length) return setBuild(b, b.shown + 1);
      if (d < 0 && b.shown > 0) return setBuild(b, b.shown - 1);
    }
    var seq = seqOf(cur), k = seq.indexOf(cur) + d;
    if (k >= 0 && k < seq.length) go(seq[k]);
  }
  // on stacked phones the list of slides changes with the branch: jump to the slide in it
  function goScroll(n) {
    go(n);
    if (document.body.classList.contains('stack')) slides[n].scrollIntoView({ behavior: 'auto' });
  }
  pv.onclick = function () { step(-1); };
  nx.onclick = function () { step(1); };
  $$('[data-go="next"]').forEach(function (b) { b.onclick = function () { step(1); }; });
  $$('[data-go="cases"]').forEach(function (b) { b.onclick = function () { goScroll(CASES); }; });
  $$('[data-go="life"]').forEach(function (b) {
    b.onclick = function () {
      go(LIFE);
      if (document.body.classList.contains('stack')) slides[LIFE].scrollIntoView({ behavior: 'smooth' });
    };
  });

  document.addEventListener('keydown', function (e) {
    if (lb.classList.contains('open')) { if (e.key === 'Escape') closeLb(); return; }
    var hypBtn = $('.hyp.is-open > [data-toggle]');
    if (hypBtn && e.key === 'Escape') { hypBtn.click(); return; }
    var t = e.target;
    if (t && /^(INPUT|TEXTAREA)$/.test(t.tagName)) return;
    if (['ArrowRight', 'PageDown'].indexOf(e.key) > -1 || (e.key === ' ' && !(t && t.closest && t.closest('button,[role=button]')))) { e.preventDefault(); step(1); }
    else if (['ArrowLeft', 'PageUp'].indexOf(e.key) > -1) { e.preventDefault(); step(-1); }
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') { var q = seqOf(cur); go(q[q.length - 1]); }
    else if (e.key === 'f' || e.key === 'F') {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    }
  });
  var x0 = null;
  addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', function (e) {
    if (x0 === null || document.body.classList.contains('stack')) return;
    var d = e.changedTouches[0].clientX - x0;
    if (Math.abs(d) > 60) step(d < 0 ? 1 : -1);
    x0 = null;
  }, { passive: true });
  addEventListener('hashchange', function () { go((parseInt(location.hash.slice(1), 10) || 1) - 1, true); });

  /* ---------- images: local file → fallback URL → labelled placeholder ---------- */
  $$('.img img').forEach(function (img) {
    var box = img.closest('.img');
    function fail() {
      var fb = img.getAttribute('data-fallback');
      if (fb) { img.removeAttribute('data-fallback'); img.src = fb; return; }
      box.classList.add('missing');
    }
    img.addEventListener('error', fail);
    if (img.complete && img.naturalWidth === 0 && img.src) fail();
  });

  /* ---------- expandable details ---------- */
  $$('[data-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open);
      b.nextElementSibling.classList.toggle('open', open);
      b.parentElement.classList.toggle('is-open', open);
    });
  });
  $$('.prob').forEach(function (p) {
    p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button');
    function t() { var o = !p.classList.contains('open'); p.classList.toggle('open', o); $('.reveal', p).classList.toggle('open', o); }
    p.addEventListener('click', t);
    p.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); t(); } });
  });

  /* ---------- cases: hover or click opens metrics ---------- */
  var cases = $$('.case'), casesBox = $('#cases'), opened = -1, hoverable = matchMedia('(hover:hover)').matches;
  function setCase(i) {
    opened = i;
    casesBox.classList.toggle('has-open', i > -1);
    cases.forEach(function (c, k) {
      c.classList.toggle('open', k === i);
      c.setAttribute('aria-expanded', k === i);
      $('.reveal', c).classList.toggle('open', k === i);
    });
  }
  // a card with data-target opens its slides: on click with a mouse,
  // or on the second tap / Enter once its metrics are already shown
  cases.forEach(function (c, k) {
    var target = c.dataset.target && slides.indexOf($(c.dataset.target));
    function activate() {
      if (target > -1 && (hoverable || opened === k)) goScroll(target);
      else setCase(opened === k && !hoverable ? -1 : k);
    }
    c.addEventListener('mouseenter', function () { if (hoverable) setCase(k); });
    c.addEventListener('click', activate);
    c.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (target > -1 && opened === k) goScroll(target); else setCase(opened === k ? -1 : k);
    });
  });
  casesBox.addEventListener('mouseleave', function () { if (hoverable) setCase(-1); });

  /* ---------- achievements ↔ timeline highlight ---------- */
  $$('.job').forEach(function (j) {
    var row = $('.ach .row[data-job="' + j.dataset.job + '"]');
    j.addEventListener('mouseenter', function () { row && row.classList.add('hl'); });
    j.addEventListener('mouseleave', function () { row && row.classList.remove('hl'); });
  });

  /* ---------- guide tabs ---------- */
  $$('.tab').forEach(function (t, i, all) {
    t.addEventListener('click', function () { all.forEach(function (x) { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', x === t); }); });
  });

  /* ---------- lightbox ---------- */
  var lb = $('#lb'), lbImg = $('img', lb);
  function closeLb() { lb.classList.remove('open'); }
  $$('[data-zoom]').forEach(function (z) {
    z.addEventListener('click', function () {
      var img = $('img', z), box = img.closest('.img');
      if (!img || (box && box.classList.contains('missing'))) return;
      lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
      lb.classList.add('open');
    });
  });
  lb.addEventListener('click', closeLb);

  /* ---------- GFN cover: server racks + cursor light ---------- */
  var cover = $('.s-gfn');
  if (cover) {
    $$('.gfn-art .rack', cover).forEach(function (r) {
      var box = $('rect', r), w = +box.getAttribute('width'), h = +box.getAttribute('height'), g = $('.slots', r), svg = '';
      for (var y = 14, i = 0; y + 14 < h; y += 22, i++) {
        svg += '<rect class="slot" x="8" y="' + y + '" width="' + (w - 16) + '" height="14" rx="2"/>' +
               '<rect class="led" x="' + (w - 22) + '" y="' + (y + 5) + '" width="8" height="4" rx="1" style="transition-delay:' + (i * 40) + 'ms"/>';
      }
      g.innerHTML = svg;
    });
    cover.addEventListener('mousemove', function (e) {
      var r = cover.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      cover.style.setProperty('--px', (x * 2 - 1).toFixed(3));
      cover.style.setProperty('--py', (y * 2 - 1).toFixed(3));
      cover.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      cover.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });
    cover.addEventListener('mouseleave', function () {
      cover.style.setProperty('--px', 0); cover.style.setProperty('--py', 0);
    });
  }

  /* ---------- hero photo: follows the cursor on hover ---------- */
  var photo = $('.s-hero .photo');
  if (photo) {
    photo.addEventListener('mousemove', function (e) {
      var r = photo.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      photo.style.setProperty('--px', (x * 2 - 1).toFixed(3));
      photo.style.setProperty('--py', (y * 2 - 1).toFixed(3));
      photo.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      photo.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });
    photo.addEventListener('mouseleave', function () {
      photo.style.setProperty('--px', 0); photo.style.setProperty('--py', 0);
    });
  }

  /* ---------- INVEST case ---------- */
  // wave lines: a ribbon of curves interpolated between two béziers (static; drift only on hover)
  var NS = 'http://www.w3.org/2000/svg';
  $$('.iv-waves').forEach(function (svg) {
    var A = [0, 350, 300, 130, 620, 430, 1000, 60], B = [0, 420, 380, 430, 660, 30, 1000, 340], n = 26, out = '';
    svg.setAttribute('viewBox', '0 0 1000 400');
    for (var i = 0; i < n; i++) {
      var t = i / (n - 1), p = A.map(function (a, j) { return (a + (B[j] - a) * t).toFixed(1); });
      out += '<path d="M' + p[0] + ' ' + p[1] + 'C' + p.slice(2).join(' ') + '" stroke-opacity="' + (0.18 + 0.5 * Math.sin(Math.PI * t)).toFixed(2) + '"/>';
    }
    var flip = svg.classList.contains('w-tl') ? ' transform="rotate(180 500 200)"' : '';
    svg.innerHTML = '<g fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke"' + flip + '>' + out + '</g>';
    $$('path', svg).forEach(function (p) { p.setAttribute('vector-effect', 'non-scaling-stroke'); });
  });
  $$('.s-iv').forEach(function (sl) {
    sl.addEventListener('mousemove', function (e) {
      var r = sl.getBoundingClientRect();
      sl.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      sl.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
    });
    sl.addEventListener('mouseleave', function () { sl.style.setProperty('--mx', 0); sl.style.setProperty('--my', 0); });
  });
  // research flow: hover previews the path up to a step, click pins it
  $$('.iv-flow').forEach(function (f) {
    var steps = $$('.iv-step', f), arrows = $$('.iv-arrow', f), pinned = -1;
    function show(k) {
      steps.forEach(function (s, i) { s.classList.toggle('on', i <= k); });
      arrows.forEach(function (a, i) { a.classList.toggle('on', i < k); a.style.transitionDelay = (i * 90) + 'ms'; });
    }
    steps.forEach(function (s, k) {
      s.addEventListener('mouseenter', function () { show(k); });
      s.addEventListener('focus', function () { show(k); });
      s.addEventListener('click', function () { pinned = pinned === k ? -1 : k; show(pinned); });
    });
    f.addEventListener('mouseleave', function () { show(pinned); });
  });
  // persona table: hovering a column highlights that persona
  $$('.iv-persona').forEach(function (t) {
    t.addEventListener('mouseover', function (e) {
      var c = e.target.closest('td,th');
      if (c && c.cellIndex > 0) t.dataset.col = c.cellIndex + 1; else delete t.dataset.col;
    });
    t.addEventListener('mouseleave', function () { delete t.dataset.col; });
  });
  // MVP map: click a section to fold / unfold it
  $$('.iv-map button.n').forEach(function (b) {
    var li = b.parentElement;
    b.dataset.n = $$('li', li).length;
    b.addEventListener('click', function () {
      var closed = li.classList.toggle('closed');
      b.setAttribute('aria-expanded', !closed);
    });
  });
  // screen recordings: a still frame until hovered (or tapped), then the GIF plays from the start
  $$('.iv-rec').forEach(function (r) {
    var img = $('img', r), still = img.getAttribute('src'), gif = img.dataset.gif;
    function play(on) { r.classList.toggle('playing', on); img.src = on ? gif : still; }
    r.addEventListener('mouseenter', function () { play(true); });
    r.addEventListener('mouseleave', function () { play(false); });
    if (!hoverable) r.addEventListener('click', function (e) { if (!r.classList.contains('playing')) { e.stopImmediatePropagation(); play(true); } }, true);
  });
  // results: the number counts up when you point at it
  $$('.iv-kpis li').forEach(function (li) {
    var b = $('b[data-count]', li), to = +b.dataset.count, raf = 0;
    li.addEventListener('mouseenter', function () {
      cancelAnimationFrame(raf);
      var t0 = performance.now();
      (function tick(now) {
        var k = Math.min(1, (now - t0) / 700), e = 1 - Math.pow(1 - k, 3);
        b.textContent = Math.round(to * e) + '%';
        if (k < 1) raf = requestAnimationFrame(tick);
      })(t0);
    });
  });

  /* ---------- MEDIXBRIDGE case ---------- */
  // Smart Map: on hover the map zooms in slightly and drifts with the cursor
  $$('.mx-map').forEach(function (m) {
    m.addEventListener('mousemove', function (e) {
      var r = m.getBoundingClientRect();
      m.style.setProperty('--px', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      m.style.setProperty('--py', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
    });
    m.addEventListener('mouseleave', function () { m.style.setProperty('--px', 0); m.style.setProperty('--py', 0); });
  });
  // chat bubbles: pointing at one replays a short "typing…" before the message
  $$('.mx-bubble').forEach(function (b) {
    var t = 0;
    b.addEventListener('mouseenter', function () {
      if (b.classList.contains('typing')) return;
      b.classList.add('typing');
      clearTimeout(t); t = setTimeout(function () { b.classList.remove('typing'); }, 1100);
    });
  });

  fit();
  go((parseInt(location.hash.slice(1), 10) || 1) - 1, true);
})();

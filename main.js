(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function once(els, fn, opts) {
    if (!hasIO) { els.forEach(fn); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); } });
    }, opts || { rootMargin: '0px 0px -12% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }
  function play(v) { if (!v) return; if (v.preload === 'none') v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); }

  /* Countdown to Dec 31, 23:59:59 local time */
  var end = new Date(2026, 11, 31, 23, 59, 59).getTime();
  var shortEls = $$('[data-countdown-short]'), longEls = $$('[data-countdown]'), blockEls = $$('[data-countdown-blocks]');
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function tick() {
    var ms = Math.max(0, end - Date.now());
    var d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
    var short = ms ? d + 'd ' + pad(h) + 'h ' + pad(m) + 'm' : 'ended';
    var long = ms ? d + ' days ' + pad(h) + ':' + pad(m) + ':' + pad(s) + ' left' : 'This price has ended';
    shortEls.forEach(function (el) { el.textContent = short; });
    longEls.forEach(function (el) { el.textContent = long; });
    blockEls.forEach(function (el) {
      el.innerHTML = [[d, 'days'], [pad(h), 'hours'], [pad(m), 'min'], [pad(s), 'sec']].map(function (p) {
        return '<div><strong>' + p[0] + '</strong><span>' + p[1] + '</span></div>';
      }).join('');
    });
  }
  tick(); setInterval(tick, 1000);

  /* Scroll reveals and one-shot animations */
  once($$('.reveal, [data-save]'), function (el) { el.classList.add('in'); });

  /* Animated counters */
  once($$('[data-count]'), function (el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var suf = el.getAttribute('data-suffix') || '';
    if (reduce) return;
    var t0 = null, dur = 1600;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = (target * e).toFixed(dec) + suf;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }, { threshold: 0.6 });

  /* Hero demo: type the prompt, tick the steps, play the result */
  var demo = document.querySelector('[data-demo]');
  if (demo) {
    var typed = demo.querySelector('[data-typed]');
    var steps = $$('.demo__steps li', demo);
    var vid = demo.querySelector('[data-demo-video]');
    var text = typed.getAttribute('data-typed');
    function finish() { steps.forEach(function (s) { s.className = 'ok'; }); demo.classList.add('is-done'); play(vid); }
    if (reduce) { finish(); }
    else {
      typed.textContent = '';
      var i = 0;
      (function type() {
        typed.textContent = text.slice(0, ++i);
        if (i < text.length) return setTimeout(type, 34);
        var n = 0;
        (function next() {
          if (n > 0) steps[n - 1].className = 'ok';
          if (n === steps.length) return finish();
          steps[n].className = 'run'; n++;
          setTimeout(next, 900);
        })();
      })();
      if (vid) { vid.preload = 'auto'; }
    }
  }

  /* Lazy videos: play only while on screen */
  if (hasIO) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) play(e.target); else e.target.pause(); });
    }, { rootMargin: '120px' });
    $$('video[data-lazy]').forEach(function (v) { vio.observe(v); });
  }

  /* Before / after toggle */
  $$('[data-compare]').forEach(function (box) {
    var btns = $$('[data-side]', box);
    var auto = true;
    function set(side) {
      box.setAttribute('data-state', side);
      btns.forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-side') === side ? 'true' : 'false'); });
    }
    set('old');
    btns.forEach(function (b) { b.addEventListener('click', function () { auto = false; set(b.getAttribute('data-side')); }); });
    once([box], function () { setTimeout(function () { if (auto) set('new'); }, reduce ? 0 : 1400); }, { threshold: 0.5 });
  });

  /* How it works: highlight the step in view, swap the screen */
  var flow = document.querySelector('[data-flow]');
  if (flow) {
    var items = $$('[data-step]', flow), screens = $$('[data-screen]', flow);
    function show(n) {
      items.forEach(function (li) { li.classList.toggle('on', li.getAttribute('data-step') === n); });
      screens.forEach(function (sc) { sc.classList.toggle('on', sc.getAttribute('data-screen') === n); });
    }
    show('0');
    if (hasIO) {
      var fio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) show(e.target.getAttribute('data-step')); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      items.forEach(function (li) { fio.observe(li); });
    }
  }

  /* Style tabs */
  $$('[data-tabs]').forEach(function (wrap) {
    var tabs = $$('[role=tab]', wrap), panels = $$('[role=tabpanel]', wrap), inView = false;
    function select(i, focus) {
      tabs.forEach(function (t, j) { t.setAttribute('aria-selected', j === i ? 'true' : 'false'); t.tabIndex = j === i ? 0 : -1; });
      panels.forEach(function (p, j) {
        p.classList.toggle('on', j === i);
        var v = p.querySelector('video');
        if (v) { if (j === i && inView) play(v); else v.pause(); }
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') select((i + 1) % tabs.length, true);
        if (e.key === 'ArrowLeft') select((i - 1 + tabs.length) % tabs.length, true);
      });
    });
    select(0);
    if (hasIO) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        var cur = tabs.findIndex ? tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; }) : 0;
        select(cur < 0 ? 0 : cur);
      }, { rootMargin: '80px' }).observe(wrap);
    }
  });

  /* Mobile buy bar: after the hero, hidden while the pricing card is on screen */
  var bar = document.querySelector('.buybar'), hero = document.querySelector('.hero'), deal = document.querySelector('#pricing .deal__main');
  if (bar && hero && hasIO) {
    var pastHero = false, dealOn = false;
    function upd() { bar.classList.toggle('show', pastHero && !dealOn); }
    new IntersectionObserver(function (e) { pastHero = !e[0].isIntersecting; upd(); }).observe(hero);
    if (deal) new IntersectionObserver(function (e) { dealOn = e[0].isIntersecting; upd(); }).observe(deal);
  }
})();

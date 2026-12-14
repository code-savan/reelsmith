(function () {
  // Year-end offer: ends at the end of Dec 31, 2026 in the visitor's own time zone.
  var END = new Date(2026, 11, 31, 23, 59, 59);
  var short = document.querySelectorAll('[data-countdown-short]');
  var long = document.querySelectorAll('[data-countdown]');
  var blocks = document.querySelector('[data-countdown-blocks]');

  function parts() {
    var ms = Math.max(0, END - new Date());
    return {
      ms: ms,
      d: Math.floor(ms / 864e5),
      h: Math.floor(ms / 36e5) % 24,
      m: Math.floor(ms / 6e4) % 60,
      s: Math.floor(ms / 1e3) % 60
    };
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function tick() {
    var p = parts();
    var ended = p.ms === 0;
    var shortText = ended ? 'offer ended' : (p.d > 0 ? p.d + 'd ' : '') + pad(p.h) + 'h ' + pad(p.m) + 'm left';
    var longText = ended ? 'offer ended' : p.d + ' days ' + pad(p.h) + ':' + pad(p.m) + ':' + pad(p.s) + ' left';
    short.forEach(function (el) { el.textContent = shortText; });
    long.forEach(function (el) { el.textContent = longText; });
    if (blocks) {
      blocks.innerHTML = [['Days', p.d], ['Hours', p.h], ['Min', p.m], ['Sec', p.s]]
        .map(function (x) { return '<div><strong>' + pad(x[1]) + '</strong><span>' + x[0] + '</span></div>'; })
        .join('');
    }
  }
  tick();
  setInterval(tick, 1000);

  // Play muted clips only while they are on screen, to keep the page light on phones.
  var lazy = document.querySelectorAll('video[data-lazy]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (v.preload === 'none') v.preload = 'metadata';
          var pr = v.play();
          if (pr && pr.catch) pr.catch(function () {});
        } else {
          v.pause();
        }
      });
    }, { rootMargin: '120px 0px', threshold: 0.25 });
    lazy.forEach(function (v) { io.observe(v); });
  }

  // Sticky buy bar on phones: show after the hero, hide while the pricing block is on screen.
  var bar = document.querySelector('.buybar');
  var hero = document.querySelector('.hero');
  var pricing = document.querySelector('#pricing .deal');
  if (bar && hero && 'IntersectionObserver' in window) {
    var heroVisible = true, pricingVisible = false;
    var update = function () { bar.classList.toggle('is-on', !heroVisible && !pricingVisible); };
    new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; update(); }).observe(hero);
    if (pricing) new IntersectionObserver(function (e) { pricingVisible = e[0].isIntersecting; update(); }).observe(pricing);
  }
})();

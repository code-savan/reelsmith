/* Visitor counts (Vercel Web Analytics: no cookies, nothing saved on the visitor's device).
   The free plan has no custom events, so everything here is sent as a view of a made-up page:
     /clicked/<page>/<name>     a button or link, by its data-track name. Once per page load; buy buttons every time
     /reached/<page>/<section>  a section (data-reach) stayed on screen for a second
     /buy-button-clicked        any buy button, on any page
     /buy-after-quiz            any buy button, pressed by someone who opened the quiz
     /scene-...                 the quiz (launch-film/scene): shown, finished, buy-clicked
   Pages are called home, launch-film, scene, brands and terms. The free plan stops at 50,000 of these a month. */
(function () {
  "use strict";
  var page = location.pathname.replace(/index\.html$/, "").split("/").filter(Boolean).pop() || "home";
  var QUIZ = "/launch-film/scene", quiz = page === "scene" || document.referrer.indexOf(location.origin + QUIZ) === 0;

  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.va("beforeSend", function (e) { return Object.assign({}, e, { url: e.url.split("#")[0] }); });

  /* Wait for Vercel's script (window.vai). Anything sent before it is up would replace the count of the visit itself. */
  var waiting = [], timer, sent = {};
  function send(path) { window.va("pageview", { path: path, route: path }); }
  function stat(path, again) {
    if (sent[path] && !again) return;
    sent[path] = true;
    if (window.vai) return send(path);
    waiting.push(path);
    timer = timer || setInterval(function () { if (window.vai) { clearInterval(timer); waiting.splice(0).forEach(send); } }, 200);
  }
  window.stat = stat;

  function nameOf(e) {
    if (e.dataset.track) return e.dataset.track;
    var row = e.closest("[data-track-each]");
    if (row) return row.dataset.trackEach + "-" + ([].indexOf.call(row.children, e) + 1);
    return "other-" + (e.getAttribute("aria-label") || e.textContent).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40);
  }
  function click(e) {
    if (e.type === "auxclick" && e.button !== 1) return;
    var b = e.target.closest && e.target.closest("a,button,summary,[data-track]"), name, u;
    if (!b) return;
    name = nameOf(b);
    if (b.pathname === QUIZ) quiz = true;
    if (!b.matches('a[href*="whop.com/checkout"]')) return stat("/clicked/" + page + "/" + name);
    stat("/clicked/" + page + "/" + name, true);
    stat("/buy-button-clicked", true);
    if (quiz) stat("/buy-after-quiz", true);
    if (page === "scene") stat("/scene-buy-clicked", true);
    /* Whop keeps these with the sale, so a sale can be traced back to its button */
    u = new URL(b.href);
    u.searchParams.set("utm_source", "usereelsmith"); u.searchParams.set("utm_medium", page);
    u.searchParams.set("utm_campaign", quiz ? "after-quiz" : "no-quiz"); u.searchParams.set("utm_content", name);
    b.href = u.href;
  }
  document.addEventListener("click", click, true);
  document.addEventListener("auxclick", click, true);

  if (!window.IntersectionObserver) return;
  var timers = new Map(), watch = new IntersectionObserver(function (list) {
    list.forEach(function (e) {
      clearTimeout(timers.get(e.target));
      if (e.isIntersecting) timers.set(e.target, setTimeout(function () { watch.unobserve(e.target); stat("/reached/" + page + "/" + e.target.dataset.reach); }, 1000));
    });
  }, { rootMargin: "0px 0px -35% 0px" });
  [].forEach.call(document.querySelectorAll("[data-reach]"), function (e) { watch.observe(e); });
})();

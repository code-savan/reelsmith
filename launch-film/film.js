(function () {
  "use strict";
  var each = function (s, f) { [].forEach.call(document.querySelectorAll(s), f); };

  /* The price goes up for everyone at the same moment: 11:59 pm in New York on 31 December 2026.
     Until then the page is as written in the HTML. After it, the price and every buy link change. */
  var DEAL = { from: Date.UTC(2026, 11, 25, 12), ends: Date.UTC(2027, 0, 1, 4, 59), price: "$29", each: "under $3", link: "https://whop.com/checkout/plan_i31V7gXuUjYXz/" }, clock, root = document.body;
  function draw(e, units) {
    if (e.children.length !== units.length) e.innerHTML = units.map(function () { return "<span><b></b><i></i></span>"; }).join("");
    var big = e.classList.contains("lf-clock--big");
    units.forEach(function (u, i) { var c = e.children[i]; c.firstChild.textContent = u[0]; c.lastChild.textContent = big ? u[2] : u[1]; });
    e.hidden = false;
  }
  function tick() {
    var left = Math.ceil((DEAL.ends - Date.now()) / 1000);
    if (left <= 0) {
      clearInterval(clock);
      root.classList.add("is-over");
      each("[data-deal]", function (e) { e.hidden = true; });
      each("[data-price]", function (e) { e.textContent = DEAL.price; });
      each("[data-each]", function (e) { e.textContent = DEAL.each; });
      each("a[data-buy]", function (e) { e.href = DEAL.link; });
      return;
    }
    var two = function (n) { return (n < 10 ? "0" : "") + n; }, d = Math.floor(left / 86400);
    var units = [[d, "d", d === 1 ? "day" : "days"], [two(Math.floor(left / 3600) % 24), "h", "hours"], [two(Math.floor(left / 60) % 60), "m", "min"], [two(left % 60), "s", "sec"]];
    each("[data-clock]", function (e) { draw(e, units); });
    var heat = left <= 21600 ? 4 : left <= 86400 ? 3 : left <= 172800 ? 2 : 1;
    [2, 3, 4].forEach(function (n) { root.classList.toggle("heat-" + n, heat === n); });
    each(".lf-deal__left", function (e) { e.style.setProperty("--left", Math.min(1, left * 1000 / (DEAL.ends - DEAL.from)).toFixed(4)); });
    if (heat === 4) each("[data-deal-say]", function (e) { e.textContent = "for the last few hours"; });
  }
  clock = setInterval(tick, 1000); tick();
  addEventListener("pageshow", tick);

  /* Films. One with data-full plays quietly by itself, and a tap starts the real one with sound. */
  var players = [].slice.call(document.querySelectorAll("[data-player]"));
  players.forEach(function (box) {
    var v = box.querySelector("video"), b = box.querySelector("button"), full = box.dataset.full, quiet = v.getAttribute("src"), say = box.querySelector("[data-play-say]");
    function start() {
      players.forEach(function (o) { if (o !== box) o.querySelector("video").pause(); });
      if (full) { v.loop = false; v.muted = false; v.src = full; }
      v.controls = true; box.classList.remove("is-quiet"); box.classList.add("is-playing");
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      v.focus({ preventScroll: true });
    }
    b.addEventListener("click", start);
    v.addEventListener("ended", function () {
      v.controls = false; box.classList.remove("is-playing");
      if (full) { v.muted = true; v.loop = true; v.src = quiet; hush(); } else v.load();
    });
    if (!full) return;
    var near = false, calm = matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.connection && navigator.connection.saveData);
    function hush() {
      if (calm || box.classList.contains("is-playing")) return;
      if (!near) return v.pause();
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    }
    v.addEventListener("playing", function () { if (v.muted && !v.controls) { box.classList.add("is-quiet"); say.textContent = "Tap for sound"; } });
    v.addEventListener("click", function () { if (box.classList.contains("is-quiet")) start(); });
    new IntersectionObserver(function (e) { near = e[0].isIntersecting; hush(); }, { threshold: 0.2 }).observe(box);
  });

  /* Phones: a buy bar at the bottom, only while no other buy button is on screen */
  var bar = document.querySelector("[data-bar]"), showing = new Set(), watch = new IntersectionObserver(function (es) {
    es.forEach(function (e) { showing[e.isIntersecting ? "add" : "delete"](e.target); });
    bar.classList.toggle("is-up", !showing.size); bar.inert = !!showing.size;
  });
  each(".btn--lg[data-buy]", function (e) { watch.observe(e); });

  /* Phones: send the page to a computer with the phone's own share sheet, or copy the link */
  each("[data-send]", function (b) {
    var words = b.textContent, url = "https://www.usereelsmith.com/launch-film/";
    var tell = function (t) { b.textContent = t; setTimeout(function () { b.textContent = words; }, 2600); };
    var link = function () { if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { tell("Link copied. Send it to yourself."); }, function () { tell("usereelsmith.com/launch-film"); }); else tell("usereelsmith.com/launch-film"); };
    b.addEventListener("click", function () {
      if (!navigator.share) return link();
      navigator.share({ title: "Launch Film Skill", url: url }).catch(function (e) { if (e.name !== "AbortError") link(); });
    });
  });

  /* Their own link, in the message they'll paste and in the last line of the page. Never sent anywhere. */
  var mine = document.querySelector("[data-mine]"), out = document.querySelector("[data-mine-out]"), ready = document.querySelector("[data-ready]"), yours = document.querySelector("[data-yours]");
  mine.addEventListener("input", function () {
    var t = mine.value.trim(), name = t.replace(/^https?:\/\//i, "").replace(/^www\./i, "").split(/[/?#]/)[0];
    out.textContent = t || "[your link]"; ready.hidden = !t;
    yours.textContent = name.length > 2 && name.length < 26 ? name : "the app";
  });
  mine.addEventListener("keydown", function (e) { if (e.key === "Enter") mine.blur(); });

  /* The drawings: the part that matters settles into place once, when they come on screen */
  var kit = document.querySelector(".lf-kit");
  kit.querySelectorAll("li").forEach(function (li, i) { li.style.setProperty("--n", i % 4 + (innerWidth > 900 && i > 3 ? 2 : 0)); });
  kit.classList.add("will-show");
  new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { kit.classList.add("is-seen"); o.disconnect(); } }, { threshold: 0.12 }).observe(kit);

  var copy = document.querySelector("[data-copy]"), say = document.querySelector("[data-say]");
  copy.addEventListener("click", function () {
    var done = function (t) { copy.textContent = t; setTimeout(function () { copy.textContent = "Copy"; }, 1800); };
    var pick = function () { getSelection().selectAllChildren(say); done("Selected"); };
    if (navigator.clipboard) navigator.clipboard.writeText(say.textContent).then(function () { done("Copied"); }, pick); else pick();
  });

  var nav = document.querySelector(".nav");
  var glass = function () { nav.classList.toggle("is-scrolled", scrollY > 8); };
  addEventListener("scroll", glass, { passive: true }); glass();
})();

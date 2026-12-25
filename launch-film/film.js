(function () {
  "use strict";
  var players = [].slice.call(document.querySelectorAll("[data-player]"));
  players.forEach(function (box) {
    var v = box.querySelector("video"), b = box.querySelector("button");
    b.addEventListener("click", function () {
      players.forEach(function (o) { if (o !== box) o.querySelector("video").pause(); });
      v.controls = true; box.classList.add("is-playing");
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      v.focus();
    });
    v.addEventListener("ended", function () { v.controls = false; v.load(); box.classList.remove("is-playing"); });
  });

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

/* The replay on the page. One script, played on its own clock so it can pause. */
(function () {
  "use strict";
  var box = document.querySelector("[data-demo]"); if (!box) return;
  var $ = function (s, r) { return (r || box).querySelector(s); }, all = function (s, r) { return [].slice.call((r || box).querySelectorAll(s)); };
  var stage = $(".demo__stage"), log = $(".demo__log"), type = $("[data-type]"), hand = $(".demo__hand"), film = $("video"), steps = all(".demo__bar li"), toggle = $("[data-pause]");
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, stopped = calm, seen = false, run = 0, playing = false;
  var going = function () { return seen && !stopped && !document.hidden; };

  // waits `ms` of playing time; each tick gets 0..1. Throws when a newer run has started.
  function wait(ms, tick) {
    var id = run, left = 0, last = performance.now();
    return new Promise(function (ok, no) {
      (function f(now) {
        if (id !== run) return no("old");
        if (going()) left += Math.min(64, Math.max(0, now - last)); last = now;
        if (tick) tick(Math.min(1, left / ms));
        if (left >= ms) ok(); else requestAnimationFrame(f);
      })(last);
    });
  }
  function add(cls, html) {
    var h = log.offsetHeight, el = document.createElement("div"); el.className = cls; el.innerHTML = html; log.appendChild(el);
    if (!calm) { log.animate([{ transform: "translateY(" + (log.offsetHeight - h) + "px)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.23,1,.32,1)" }); el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); }
    return el;
  }
  function step(n) { steps.forEach(function (s, i) { s.className = i < n ? "is-done" : i === n ? "is-now" : ""; }); }
  function typeIn(el, text, ms) { return wait(ms, function (p) { el.textContent = text.slice(0, Math.round(p * text.length)); }); }
  function at(el) { var a = el.getBoundingClientRect(), b = stage.getBoundingClientRect(); hand.style.opacity = 1; hand.style.transform = "translate(" + (a.left - b.left + a.width * 0.55) + "px," + (a.top - b.top + a.height * 0.5) + "px)"; }
  async function press(el, cls) { await wait(120); at(el); await wait(620); el.classList.add("is-down"); await wait(130); el.classList.remove("is-down"); el.classList.add(cls || "is-on"); await wait(200); }
  function draw(p) { box.style.setProperty("--done", (p * 100).toFixed(2) + "%"); }
  var row = function (t) { return '<div class="line"><span>' + t + "</span><em>No</em><em>Yes</em></div>"; };

  async function play() {
    run++; playing = true; log.innerHTML = ""; type.textContent = ""; box.classList.remove("is-back", "has-plan"); hand.style.opacity = 0; draw(0); step(-1); film.pause(); film.preload = "auto"; try { film.currentTime = 0; } catch (e) {}
    try {
      await wait(500);
      await typeIn(type, "Use the launch-film skill. My app: tryveylit.com", 1700); await wait(350);
      add("me", type.textContent); type.textContent = ""; await wait(450);
      var th = add("think", "Thinking<i></i><i></i><i></i>"); await wait(1100);
      th.remove(); add("soft", "Read your website and tried the app."); await wait(650);
      add("", "Found the story. The black bar on your screen looks like an island, and nobody lives on it."); await wait(1700);
      box.classList.add("has-plan"); step(0); add("", "The plan: script, voice, pictures, film. You say yes before each one."); await wait(1700);

      var s = add("", row("It's an island.") + row("Veylit is a powerful all-in-one solution.") + row("So I moved everybody in.")), L = all(".line", s), b = function (i, k) { return all("em", L[i])[k]; };
      await wait(700); await press(b(0, 1)); L[0].classList.add("is-yes");
      await press(b(1, 0), "is-off"); L[1].classList.add("is-no"); await wait(500);
      var t = $("span", L[1]); L[1].classList.remove("is-no"); b(1, 0).classList.remove("is-off"); await typeIn(t, "Why is nobody living on it?", 800);
      await press(b(1, 1)); L[1].classList.add("is-yes"); await press(b(2, 1)); L[2].classList.add("is-yes"); hand.style.opacity = 0; await wait(450);

      step(1); var bars = ""; for (var i = 0; i < 18; i++) bars += '<i style="--h:' + Math.round(28 + 66 * Math.abs(Math.sin(i * 1.9) * Math.cos(i * 0.7))) + '"></i>';
      var v = add("", "Script done. Which voice speed sounds right?" + '<div class="speeds">' + [["1.2x", "1 min 16 s"], ["1.25x", "1 min 13 s"], ["1.3x", "1 min 10 s"]].map(function (x) { return '<div class="speed"><b>' + x[0] + "</b><small>" + x[1] + '</small><div class="wave">' + bars + "</div></div>"; }).join("") + "</div>");
      var S = all(".speed", v); await wait(700);
      for (var k = 0; k < 3; k++) { var W = all("i", S[k]); await wait(620, function (p) { W.forEach(function (w, n) { w.classList.toggle("is-heard", n / W.length < p); }); }); }
      await press(S[0]); hand.style.opacity = 0; await wait(500);

      step(2); var pic = add("", 'Here are the pictures.<div class="shots">' + [1, 2, 3, 4].map(function (n) { return '<img alt="" src="/media/launch-film/steps-' + n + '.webp">'; }).join("") + '</div><div class="line"><span>Build the film?</span><em>No</em><em>Yes</em></div>');
      await wait(1700); await press(all("em", pic)[1]); $(".line", pic).classList.add("is-yes"); await wait(350); hand.style.opacity = 0;

      step(3); box.classList.add("is-back"); await wait(700);
      var r = add("", 'Drawing every frame<br><span class="soft num"></span><div class="meter"><i></i></div>'), n = $(".num", r);
      await wait(5200, function (p) { var q = p < 1 ? 1 - Math.pow(1 - p, 1.25) : 1; draw(q); n.textContent = Math.round(q * 5058).toLocaleString("en-US") + " of 5,058"; });
      film.play().catch(function () {}); step(4); add("", "Done. One wide film, one tall one, both yours.");
      await wait(5600); playing = false; if (!calm) play();
    } catch (e) { if (e !== "old") throw e; }
  }
  function sync() { toggle.textContent = stopped ? "Play" : "Pause"; if (!going()) film.pause(); else if (box.classList.contains("is-back") && steps[3].className === "is-done") film.play().catch(function () {}); if (going() && !playing) play(); }
  toggle.addEventListener("click", function () { stopped = !stopped; sync(); });
  document.addEventListener("visibilitychange", sync);
  all("[data-agent]", document).forEach(function (x) { x.addEventListener("click", function () { all("[data-agent]", document).forEach(function (y) { y.setAttribute("aria-pressed", String(y === x)); }); $("[data-name]").textContent = x.dataset.agent; stopped = false; playing = false; sync(); }); });
  if (calm) { draw(1); step(4); box.classList.add("is-back", "has-plan"); add("", "Done. One wide film, one tall one, both yours."); toggle.textContent = "Play"; }
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; sync(); }, { threshold: 0.35 }).observe(stage);
})();

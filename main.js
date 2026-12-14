(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;

  function onView(el, fn, opts) {
    if (!hasIO) { fn(true); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { fn(e.isIntersecting, e); });
    }, opts || { threshold: 0.25 }).observe(el);
  }
  function play(v) { if (!v) return; var p = v.play(); if (p && p.catch) p.catch(function () {}); }

  /* Nav border once scrolled */
  var nav = document.querySelector(".nav");
  function navState() { nav.classList.toggle("is-scrolled", window.scrollY > 8); }
  navState();
  window.addEventListener("scroll", navState, { passive: true });

  /* Countdown to the end of Dec 31 */
  var cd = document.querySelector("[data-countdown]");
  if (cd) {
    var end = new Date(2026, 11, 31, 23, 59, 59).getTime();
    var tick = function () {
      var ms = Math.max(0, end - Date.now());
      var d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
      cd.textContent = ms ? d + " days, " + h + " hours and " + m + " minutes left." : "";
    };
    tick();
    setInterval(tick, 30000);
  }

  /* Hero stage: a chat in the Claude app, a render, then the Short */
  var stage = document.querySelector("[data-stage]");
  if (stage) {
    var base = "https://makeable-app.com/media/clips/";
    var scenes = [
      { style: "3D Explainer", prompt: "Make a Short about what a blood clot does inside a vein", file: "blood-clot.mp4", clip: "explainer-blood", cap: "What a clot does in a vein, 3D Explainer" },
      { style: "Roblox Stories", prompt: "Make a Short: a door appears on your 13th birthday", file: "birthday-door.mp4", clip: "roblox-x-door", cap: "The Door on Your 13th Birthday, Roblox Stories" },
      { style: "PS1", prompt: "Make a Short: a casino dealer's confession", file: "dealer-confession.mp4", clip: "ps1-casino", cap: "The dealer's confession, PS1 style" }
    ];
    var q = function (s) { return stage.querySelector(s); };
    var promptEl = q("[data-prompt]"), l1 = q("[data-l1]"), fileEl = q("[data-file]"), capEl = q("[data-cap]"),
        vid = q("[data-stage-video]"), pctEl = q("[data-pct]"), ppctEl = q("[data-ppct]"), frames = q(".frames"),
        ring = q(".render"), sound = q("[data-sound]"), soundTxt = sound ? sound.querySelector("span") : null;
    var steps = Array.prototype.slice.call(stage.querySelectorAll("[data-step]"));
    var timers = [], running = false, idx = 0, visible = false, soundOn = false;

    var later = function (fn, ms) { timers.push(setTimeout(fn, ms)); };
    var clear = function () { timers.forEach(clearTimeout); timers = []; };
    var show = function (n) { steps.forEach(function (el) { if (+el.dataset.step === n) el.classList.add("is-on"); }); };
    var setPct = function (n) {
      if (pctEl) pctEl.textContent = n + "%";
      if (ppctEl) ppctEl.textContent = n + "%";
      if (ring) ring.style.setProperty("--p", n);
    };

    var setSound = function (on) {
      soundOn = on;
      vid.muted = !on;
      sound.setAttribute("aria-pressed", on ? "true" : "false");
      soundTxt.textContent = on ? "Sound on" : "Tap for sound";
      if (on) { play(vid); }
    };
    if (sound) {
      sound.addEventListener("click", function () {
        setSound(!soundOn);
        if (soundOn) { clear(); running = true; }
        else if (stage.classList.contains("is-live")) { clear(); later(next, 5000); }
      });
    }

    var next = function () { idx++; if (visible) run(); else running = false; };

    var run = function () {
      var s = scenes[idx % scenes.length];
      clear();
      stage.classList.remove("is-done");
      steps.forEach(function (el) { el.classList.remove("is-on"); });
      l1.textContent = "On it. I'll use your " + s.style + " style.";
      fileEl.textContent = s.file;
      capEl.textContent = s.cap;
      promptEl.textContent = "";
      setPct(0);
      if (frames) frames.style.setProperty("--img", "url(" + base + s.clip + ".webp)");
      vid.pause();
      vid.poster = base + s.clip + ".webp";
      vid.src = base + s.clip + ".mp4";
      vid.load();

      var t = 500;
      for (var i = 1; i <= s.prompt.length; i++) {
        (function (n) { later(function () { promptEl.textContent = s.prompt.slice(0, n); }, t + n * 36); })(i);
      }
      t += s.prompt.length * 36 + 500;
      later(function () { show(1); }, t); t += 800;
      later(function () { show(2); }, t); t += 1000;
      later(function () { show(3); }, t); t += 1300;
      later(function () { show(4); }, t);
      for (var p = 1; p <= 20; p++) {
        (function (n) { later(function () { setPct(n * 5); }, t + n * 120); })(p);
      }
      t += 2600;
      later(function () { show(5); }, t); t += 400;
      later(function () { stage.classList.add("is-done"); vid.currentTime = 0; play(vid); }, t);
      t += 8000;
      later(next, t);
    };

    if (reduce) {
      onView(stage, function (inView) { if (inView) play(vid); else vid.pause(); }, { threshold: 0.2 });
    } else {
      stage.classList.add("is-live");
      promptEl.textContent = "";
      onView(stage, function (inView) {
        visible = inView;
        if (inView && !running) { running = true; run(); }
        else if (inView && stage.classList.contains("is-done")) { play(vid); }
        else if (!inView) { vid.pause(); if (soundOn) { setSound(false); clear(); running = false; } }
      }, { threshold: 0.3 });
    }
  }

  /* Style tabs */
  var tabsRoot = document.querySelector("[data-tabs]");
  if (tabsRoot) {
    var tabs = Array.prototype.slice.call(tabsRoot.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    var tabsVisible = false;
    var select = function (i, focus) {
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
        var v = panels[j].querySelector("video");
        if (on && tabsVisible) play(v); else v.pause();
      });
      if (focus) tabs[i].focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, n = tabs.length, to = null;
        if (k === "ArrowDown" || k === "ArrowRight") to = (i + 1) % n;
        else if (k === "ArrowUp" || k === "ArrowLeft") to = (i - 1 + n) % n;
        else if (k === "Home") to = 0;
        else if (k === "End") to = n - 1;
        if (to !== null) { e.preventDefault(); select(to, true); }
      });
    });
    select(0);
    onView(tabsRoot, function (inView) {
      tabsVisible = inView && !reduce;
      var cur = tabs.findIndex(function (t) { return t.getAttribute("aria-selected") === "true"; });
      var v = panels[cur].querySelector("video");
      if (tabsVisible) play(v); else v.pause();
    });
  }

  /* Strip videos: load near view, play while visible */
  document.querySelectorAll("video[data-lazy]").forEach(function (v) {
    onView(v, function (inView) {
      if (inView) {
        if (!v.src) v.src = v.dataset.src;
        if (!reduce) play(v);
      } else { v.pause(); }
    }, { rootMargin: "200px 0px", threshold: 0.4 });
  });

  /* Mobile buy bar: after the hero, hidden over the final call */
  var bar = document.querySelector("[data-buybar]");
  var hero = document.querySelector(".hero");
  var fin = document.querySelector(".final");
  if (bar && hero && fin && hasIO) {
    var pastHero = false, atFinal = false;
    var upd = function () { bar.classList.toggle("is-on", pastHero && !atFinal); };
    onView(hero, function (inView) { pastHero = !inView; upd(); }, { threshold: 0 });
    onView(fin, function (inView) { atFinal = inView; upd(); }, { threshold: 0 });
  } else if (bar) {
    bar.classList.add("is-on");
  }
})();

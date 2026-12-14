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

  /* Sound: only clips that really have an audio track get a button.
     One clip plays sound at a time. */
  var ICON = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M3 8h3l4-3.5v11L6 12H3z" fill="currentColor"/><path class="sound__off" d="M13 7.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path class="sound__on" d="M13.2 7.2a4 4 0 0 1 0 5.6M15.4 5a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  var voiced = [];
  function muteAll(except) {
    voiced.forEach(function (o) { if (o.v !== except && !o.v.muted) o.set(false); });
  }
  function addSound(v) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "vsound";
    btn.innerHTML = ICON;
    var wrap = document.createElement("span");
    wrap.className = "vwrap";
    v.parentNode.insertBefore(wrap, v);
    wrap.appendChild(v);
    wrap.appendChild(btn);
    var o = { v: v, set: function (on) {
      if (on) { muteAll(v); if (!v.src && v.dataset.src) v.src = v.dataset.src; }
      v.muted = !on;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.setAttribute("aria-label", on ? "Turn sound off" : "Turn sound on");
      if (on) play(v);
    } };
    o.set(false);
    btn.addEventListener("click", function (e) { e.preventDefault(); o.set(v.muted); });
    v.addEventListener("pause", function () { if (!v.muted) o.set(false); });
    voiced.push(o);
  }

  /* Type text into a chat input, with an optional slash menu */
  function typer(input, later) {
    var ph = input.querySelector("[data-ph]"), out = input.querySelector("[data-prompt]");
    return function (text, t0, menu, done) {
      var t = t0, step = 42;
      later(function () { input.classList.add("is-typing"); ph.hidden = true; out.textContent = ""; }, t);
      for (var i = 1; i <= text.length; i++) {
        (function (n) {
          later(function () {
            var cur = text.slice(0, n);
            out.innerHTML = cur.replace(/(\/[a-z0-9-]+)/g, '<span class="cmd">$1</span>');
            input.classList.toggle("has-text", n > 0);
            if (menu) {
              var word = /^\/[a-z0-9-]*$/.test(cur.split(" ").pop()) && cur.split(" ").pop();
              menu.classList.toggle("is-on", !!word);
              if (word) menu.querySelectorAll("li").forEach(function (li) {
                var hit = li.dataset.cmd.indexOf(word) === 0;
                li.classList.toggle("is-dim", !hit);
                li.classList.toggle("is-hit", hit && word.length > 2);
              });
            }
          }, t + n * step);
        })(i);
      }
      t += text.length * step + 450;
      later(function () { if (menu) menu.classList.remove("is-on"); input.classList.add("is-send"); }, t);
      t += 180;
      later(function () {
        input.classList.remove("is-send", "is-typing", "has-text");
        out.textContent = ""; ph.hidden = false;
        done();
      }, t);
      return t;
    };
  }

  /* Hero stage: a chat in the Claude app, a render, then the Short */
  var stage = document.querySelector("[data-stage]");
  if (stage) {
    var base = "https://makeable-app.com/media/clips/";
    var scenes = [
      { style: "Roblox Stories", cmd: "/roblox-stories", text: "a door appears on your 13th birthday", file: "birthday-door.mp4", clip: "roblox-x-door", audio: true, cap: "The Door on Your 13th Birthday, Roblox Stories" },
      { style: "Toon Story", cmd: "/toon-story", text: "the instinct that makes you crash", file: "instinct.mp4", clip: "toon-story", audio: true, cap: "The Instinct That Makes You Crash, Toon Story" },
      { style: "3D Explainer", cmd: "/3d-explainer", text: "what a blood clot does inside a vein", file: "blood-clot.mp4", clip: "explainer-blood", audio: false, cap: "What a clot does in a vein, 3D Explainer (silent clip)" }
    ];
    var q = function (s) { return stage.querySelector(s); };
    var sent = q("[data-sent]"), l1 = q("[data-l1]"), fileEl = q("[data-file]"), capEl = q("[data-cap]"),
        vid = q("[data-stage-video]"), pctEl = q("[data-pct]"), ppctEl = q("[data-ppct]"), frames = q(".frames"),
        ring = q(".render"), sound = q("[data-sound]"), soundTxt = sound ? sound.querySelector("span") : null,
        input = q("[data-input]"), menu = q("[data-slash]");
    var steps = Array.prototype.slice.call(stage.querySelectorAll("[data-step]"));
    var timers = [], running = false, idx = 0, visible = false, held = false;

    var later = function (fn, ms) { timers.push(setTimeout(fn, ms)); };
    var clear = function () { timers.forEach(clearTimeout); timers = []; };
    var show = function (n) { steps.forEach(function (el) { if (+el.dataset.step === n) el.classList.add("is-on"); }); };
    var setPct = function (n) {
      if (pctEl) pctEl.textContent = n + "%";
      if (ppctEl) ppctEl.textContent = n + "%";
      if (ring) ring.style.setProperty("--p", n);
    };
    var type = typer(input, later);

    var heroSound = { v: vid, set: function (on) {
      if (on) muteAll(vid);
      vid.muted = !on;
      sound.setAttribute("aria-pressed", on ? "true" : "false");
      soundTxt.textContent = on ? "Sound on" : "Tap for sound";
      if (on) play(vid);
    } };
    voiced.push(heroSound);
    sound.addEventListener("click", function () {
      var on = vid.muted;
      heroSound.set(on);
      if (on) { held = true; clear(); }
      else if (held) { held = false; clear(); later(next, 4000); }
    });

    var next = function () { idx++; if (visible) run(); else running = false; };

    var run = function () {
      var s = scenes[idx % scenes.length];
      clear();
      held = false;
      if (!vid.muted) heroSound.set(false);
      stage.classList.remove("is-done");
      steps.forEach(function (el) { el.classList.remove("is-on"); });
      sound.hidden = !s.audio;
      l1.textContent = "On it. I'll use your " + s.style + " style.";
      sent.innerHTML = '<span class="cmd">' + s.cmd + "</span> " + s.text;
      fileEl.textContent = s.file;
      capEl.textContent = s.cap;
      setPct(0);
      if (frames) frames.style.setProperty("--img", "url(" + base + s.clip + ".webp)");
      vid.pause();
      vid.poster = base + s.clip + ".webp";
      vid.src = base + s.clip + ".mp4";
      vid.load();

      var t = type(s.cmd + " " + s.text, 500, menu, function () { show(0); });
      t += 700;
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
      t += 9000;
      later(next, t);
    };

    if (reduce) {
      sound.hidden = !scenes[0].audio;
      onView(stage, function (inView) { if (inView) play(vid); else { vid.pause(); if (!vid.muted) heroSound.set(false); } }, { threshold: 0.2 });
    } else {
      stage.classList.add("is-live");
      onView(stage, function (inView) {
        visible = inView;
        if (inView && !running) { running = true; run(); }
        else if (inView && stage.classList.contains("is-done")) { play(vid); }
        else if (!inView) { vid.pause(); if (!vid.muted) heroSound.set(false); if (held) { held = false; clear(); running = false; } }
      }, { threshold: 0.3 });
    }
  }

  /* Idea window: ask, Claude picks, renders, posts. Everything stays in place. */
  var idemo = document.querySelector("[data-idemo]");
  if (idemo) {
    var ivid = idemo.querySelector("[data-ivid]");
    var isteps = Array.prototype.slice.call(idemo.querySelectorAll("[data-step]"));
    var itrack = Array.prototype.slice.call(idemo.querySelectorAll("[data-stage]"));
    var ipick = idemo.querySelector("[data-pick]"), irender = idemo.querySelector("[data-irender]"),
        ilabel = idemo.querySelector("[data-ilabel]"), iinput = idemo.querySelector(".chat__input");
    var iposts = Array.prototype.slice.call(idemo.querySelectorAll("[data-post]"));
    idemo.querySelectorAll(".idea-list li").forEach(function (li, i) { li.style.setProperty("--n", i); });
    var itimers = [], irun = false;
    var ilater = function (fn, ms) { itimers.push(setTimeout(fn, ms)); };
    var ishow = function (n) { isteps.forEach(function (el) { if (+el.dataset.step === n) el.classList.add("is-on"); }); };
    var stageTo = function (n) {
      itrack.forEach(function (li) {
        var k = +li.dataset.stage;
        li.classList.toggle("is-on", k === n);
        li.classList.toggle("is-past", k < n);
      });
    };
    var ipct = function (n) { irender.style.setProperty("--p", n); ilabel.innerHTML = 'Rendering <b>' + n + "%</b>"; };
    var itype = typer(iinput, ilater);
    var finish = function () {
      isteps.forEach(function (el) { el.classList.add("is-on"); });
      ipick.classList.add("is-pick");
      stageTo(5);
      irender.classList.add("is-off");
      iposts.forEach(function (em) { em.textContent = "Posted"; em.classList.add("is-done"); });
    };
    var istart = function () {
      itimers.forEach(clearTimeout); itimers = [];
      isteps.forEach(function (el) { el.classList.remove("is-on"); });
      ipick.classList.remove("is-pick");
      irender.classList.remove("is-off");
      irender.style.setProperty("--p", 0);
      ilabel.textContent = "Waiting for an idea";
      iposts.forEach(function (em) { em.textContent = "Posting"; em.classList.remove("is-done"); });
      stageTo(1);
      var t = itype("/pick-idea /roblox-stories", 400, null, function () { ishow(0); });
      t += 600; ilater(function () { ishow(1); }, t);
      t += 400; ilater(function () { ishow(2); }, t);
      t += 1600; ilater(function () { stageTo(2); ipick.classList.add("is-pick"); }, t);
      t += 800; ilater(function () { ishow(3); }, t);
      t += 700; ilater(function () { stageTo(3); ipct(0); if (!ivid.src) ivid.src = ivid.dataset.src; }, t);
      for (var p = 1; p <= 20; p++) {
        (function (n) { ilater(function () { ipct(n * 5); }, t + n * 110); })(p);
      }
      t += 2500; ilater(function () { irender.classList.add("is-off"); ivid.currentTime = 0; play(ivid); }, t);
      t += 1200; ilater(function () { stageTo(4); ishow(4); }, t);
      iposts.forEach(function (em, i) {
        ilater(function () { em.textContent = "Posted"; em.classList.add("is-done"); }, t + 900 + i * 600);
      });
      ilater(function () { stageTo(5); }, t + 900 + iposts.length * 600);
    };
    if (reduce) {
      finish();
      onView(idemo, function (inView) { if (inView) { if (!ivid.src) ivid.src = ivid.dataset.src; } else ivid.pause(); });
    } else {
      idemo.classList.add("idemo-live");
      onView(idemo, function (inView) {
        if (inView && !irun) { irun = true; istart(); }
        else if (inView && irender.classList.contains("is-off")) play(ivid);
        else if (!inView) ivid.pause();
      }, { threshold: 0.35 });
    }
  }

  document.querySelectorAll("video[data-audio]").forEach(addSound);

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

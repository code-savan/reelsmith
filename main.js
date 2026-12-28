(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hasIO = "IntersectionObserver" in window;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function onView(el, fn, opts) {
    if (!el) return;
    if (!hasIO) { fn(true); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { fn(e.isIntersecting, e); });
    }, opts || { threshold: 0.25 }).observe(el);
  }
  function once(el, fn, opts) {
    if (!el) return;
    if (!hasIO) { fn(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); fn(); } });
    }, opts || { threshold: 0.3 });
    io.observe(el);
  }
  function play(v) { if (!v) return; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function load(v) { if (v && !v.getAttribute("src") && v.dataset.src) v.src = v.dataset.src; }
  /* A timer group that can be cancelled in one go */
  function clock() {
    var ids = [];
    return {
      at: function (fn, ms) { ids.push(setTimeout(fn, ms)); },
      stop: function () { ids.forEach(clearTimeout); ids = []; }
    };
  }

  /* Reveal on scroll, staggered when several arrive together */
  var revealEls = $$("[data-reveal]");
  if (!hasIO) revealEls.forEach(function (el) { el.classList.add("is-in"); });
  else {
    var rio = new IntersectionObserver(function (entries) {
      var batch = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      batch.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; });
      batch.forEach(function (el, i) {
        el.style.setProperty("--rd", Math.min(i, 6) * 70 + "ms");
        el.classList.add("is-in");
        rio.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { rio.observe(el); });
  }

  /* Nav: glass once scrolled, reading progress, current section */
  var nav = $(".nav");
  var ticking = false;
  function navState() {
    ticking = false;
    var y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
    nav.classList.toggle("is-scrolled", y > 8);
    nav.style.setProperty("--sp", max > 0 ? (y / max).toFixed(4) : 0);
  }
  navState();
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(navState); } }, { passive: true });
  $$(".nav__links a").forEach(function (a) {
    var sec = document.getElementById(a.getAttribute("href").slice(1));
    onView(sec, function (inView) { a.classList.toggle("is-on", inView); }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
  });

  /* Count-up numbers */
  $$("[data-count]").forEach(function (el) {
    var to = parseFloat(el.dataset.count), dec = el.dataset.dec ? +el.dataset.dec : 1, suf = el.dataset.suffix || "";
    if (reduce) return;
    el.textContent = (0).toFixed(dec) + suf;
    once(el, function () {
      var t0 = performance.now(), dur = 1600;
      (function step(now) {
        var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4);
        el.textContent = (to * e).toFixed(dec) + suf;
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }, { threshold: 0.6 });
  });

  /* Countdown to the end of Dec 31 */
  var cd = $("[data-countdown]");
  if (cd) {
    var end = new Date(2026, 11, 31, 23, 59, 59).getTime();
    var cells = { d: $('[data-cd="d"]', cd), h: $('[data-cd="h"]', cd), m: $('[data-cd="m"]', cd), s: $('[data-cd="s"]', cd) };
    var pad = function (n) { return n < 10 ? "0" + n : "" + n; };
    var tick = function () {
      var ms = Math.max(0, end - Date.now());
      cells.d.textContent = Math.floor(ms / 864e5);
      cells.h.textContent = pad(Math.floor(ms / 36e5) % 24);
      cells.m.textContent = pad(Math.floor(ms / 6e4) % 60);
      cells.s.textContent = pad(Math.floor(ms / 1e3) % 60);
    };
    tick();
    setInterval(tick, 1000);
  }

  /* Sound: one clip plays sound at a time */
  var ICON = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M3 8h3l4-3.5v11L6 12H3z" fill="currentColor"/><path class="sound__off" d="M13 7.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path class="sound__on" d="M13.2 7.2a4 4 0 0 1 0 5.6M15.4 5a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  var voiced = [];
  function muteAll(except) { voiced.forEach(function (o) { if (o.v !== except && !o.v.muted) o.set(false); }); }
  function addSound(v) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "vsound";
    btn.dataset.track = "sound-" + (voiced.length + 1) + "-" + (v.dataset.src || v.currentSrc || v.src).split("/").pop().replace(".mp4", ""); // for stats.js
    btn.innerHTML = ICON;
    var wrap = document.createElement("span");
    wrap.className = "vwrap";
    v.parentNode.insertBefore(wrap, v);
    wrap.appendChild(v);
    wrap.appendChild(btn);
    var o = { v: v, set: function (on) {
      if (on) { muteAll(v); load(v); }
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

  /* Type into a chat input, with an optional slash menu */
  function typer(input, later) {
    var ph = $("[data-ph]", input), out = $("[data-prompt]", input);
    return function (text, t0, menu, done, keep) {
      var t = t0, step = 40;
      later(function () { input.classList.add("is-typing"); ph.hidden = true; out.textContent = ""; }, t);
      for (var i = 1; i <= text.length; i++) {
        (function (n) {
          later(function () {
            var cur = text.slice(0, n), last = cur.split(" ").pop();
            out.innerHTML = cur.replace(/(\/[a-z0-9-]+)/g, '<span class="cmd">$1</span>');
            input.classList.toggle("has-text", n > 0);
            if (menu) {
              var word = /^\/[a-z0-9-]*$/.test(last) && last;
              menu.classList.toggle("is-on", !!word);
              if (word) $$("li", menu).forEach(function (li) {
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
        if (!keep) { out.textContent = ""; ph.hidden = false; }
        if (done) done();
      }, t);
      return t;
    };
  }
  function resetInput(input, menu) {
    input.classList.remove("is-send", "is-typing", "has-text");
    $("[data-prompt]", input).textContent = "";
    $("[data-ph]", input).hidden = false;
    if (menu) $$("li", menu).forEach(function (li) { li.classList.remove("is-dim", "is-hit"); });
  }

  /* HERO: idea, script, scenes, render, ready */
  var stage = $("[data-stage]");
  if (stage) {
    var base = "/media/clips/";
    var scenes = [
      { style: "Roblox Stories", cmd: "/roblox-stories", text: "a door appears on your 13th birthday", file: "birthday-door.mp4", clip: "roblox-x-door", audio: true, cap: "The Door on Your 13th Birthday · Roblox Stories",
        lines: [["hook", "Hook", "On your 13th birthday, a door appears that only you can see."], ["loop", "Open loop", "Your friends walk right through it. So why is it locked for you?"], ["end", "Loop end", "Open it, and it's your 13th birthday again."]] },
      { style: "Toon Story", cmd: "/toon-story", text: "the instinct that makes you crash", file: "instinct.mp4", clip: "toon-story", audio: true, cap: "The Instinct That Makes You Crash · Toon Story",
        lines: [["hook", "Hook", "Your eyes steer your hands."], ["loop", "Open loop", "That's why he's about to hit the one pole on the street."], ["end", "Loop end", "So never stare at the pole. Your eyes steer your hands."]] },
      { style: "3D Explainer", cmd: "/3d-explainer", text: "what a blood clot does inside a vein", file: "blood-clot.mp4", clip: "explainer-blood", audio: false, cap: "What a clot does in a vein · 3D Explainer (silent clip)",
        lines: [["hook", "Hook", "This is a blood clot, seen from inside a vein."], ["loop", "Open loop", "It starts as a tiny repair. So how does it become a blockage?"], ["end", "Loop end", "And it all starts with a tiny repair."]] }
    ];
    var q = function (s) { return $(s, stage); };
    var sent = q("[data-sent]"), l1 = q("[data-l1]"), fileEl = q("[data-file]"), capEl = q("[data-cap]"),
        vid = q("[data-stage-video]"), pctEl = q("[data-pct]"), barEl = q("[data-bar]"), frames = q(".frames"),
        ring = q(".render"), rlabel = q("[data-rlabel]"), sound = q("[data-sound]"), soundTxt = sound ? $("span", sound) : null,
        input = q("[data-input]"), menu = q("[data-slash]"), scriptOl = q("[data-script]"), scount = q("[data-scount]"),
        renderLi = q(".ai__render"), files = q("[data-files]"), pipeLis = $$(".pipe li", stage), pipeBar = q("[data-pipebar]");
    var steps = $$("[data-step]", stage);
    var tl = clock(), running = false, idx = 0, visible = false, held = false;
    var later = tl.at;
    var show = function (n) { steps.forEach(function (el) { if (+el.dataset.step === n) el.classList.add("is-on"); }); };
    var pipe = function (n) {
      pipeLis.forEach(function (li) {
        var k = +li.dataset.p;
        li.classList.toggle("is-on", k === n);
        li.classList.toggle("is-past", k < n);
      });
      if (pipeBar) pipeBar.style.setProperty("--p", Math.max(0, n) / 4);
    };
    var setPct = function (n) {
      pctEl.textContent = n + "%";
      barEl.style.setProperty("--p", n / 100);
      ring.style.setProperty("--p", n);
      renderLi.style.setProperty("--p", n / 100);
      renderLi.classList.toggle("is-full", n >= 100);
      rlabel.innerHTML = n ? "Rendering <b>" + n + "%</b>" : "Waiting for an idea";
    };
    var fillScript = function (s) {
      scriptOl.innerHTML = s.lines.map(function (l) {
        return '<li><b class="tag tag--' + l[0] + '">' + l[1] + "</b><span>" + l[2] + "</span></li>";
      }).join("");
      scount.textContent = s.lines.length + " beats";
    };
    var addFile = function (name) {
      $$("li", files).forEach(function (li) {
        li.classList.remove("is-new");
        if (li.textContent === name) li.remove();
      });
      var li = document.createElement("li");
      li.className = "is-new";
      li.innerHTML = '<svg><use href="#i-film"/></svg>' + name;
      files.insertBefore(li, files.firstChild);
      $$("li", files).slice(4).forEach(function (x) { x.remove(); });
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
      if (on) { held = true; tl.stop(); }
      else if (held) { held = false; tl.stop(); later(next, 4000); }
    });

    var next = function () { idx++; if (visible) run(); else running = false; };

    var run = function () {
      var s = scenes[idx % scenes.length];
      tl.stop();
      held = false;
      if (!vid.muted) heroSound.set(false);
      stage.classList.remove("is-done");
      steps.forEach(function (el) { el.classList.remove("is-on"); });
      sound.hidden = !s.audio;
      l1.textContent = "On it. Using your " + s.style + " style.";
      sent.innerHTML = '<span class="cmd">' + s.cmd + "</span> " + s.text;
      fileEl.textContent = s.file;
      capEl.textContent = s.cap;
      fillScript(s);
      setPct(0);
      pipe(0);
      if (frames) frames.style.setProperty("--img", "url(" + base + s.clip + ".webp)");
      vid.pause();
      vid.poster = base + s.clip + ".webp";
      vid.src = base + s.clip + ".mp4";
      vid.preload = "auto";
      vid.load();

      var t = type(s.cmd + " " + s.text, 500, menu, function () { show(0); });
      t += 600;
      later(function () { show(1); pipe(1); }, t); t += 700;
      later(function () { show(2); }, t);
      $$("li", scriptOl).forEach(function (li, i) { later(function () { li.classList.add("is-on"); }, t + 250 + i * 450); });
      t += 250 + s.lines.length * 450 + 400;
      later(function () { show(3); pipe(2); }, t); t += 1100;
      later(function () { show(4); pipe(3); }, t);
      for (var p = 1; p <= 25; p++) {
        (function (n) { later(function () { setPct(n * 4); }, t + n * 100); })(p);
      }
      t += 2700;
      later(function () { show(5); pipe(4); addFile(s.file); }, t); t += 350;
      later(function () { stage.classList.add("is-done"); vid.currentTime = 0; play(vid); }, t);
      t += 9000;
      later(next, t);
    };

    if (reduce) {
      fillScript(scenes[0]);
      $$("li", scriptOl).forEach(function (li) { li.classList.add("is-on"); });
      setPct(100); pipe(4);
      sound.hidden = !scenes[0].audio;
      onView(stage, function (inView) { if (inView) play(vid); else { vid.pause(); if (!vid.muted) heroSound.set(false); } }, { threshold: 0.2 });
    } else {
      stage.classList.add("is-live");
      onView(stage, function (inView) {
        visible = inView;
        if (inView && !running) { running = true; run(); }
        else if (inView && stage.classList.contains("is-done")) play(vid);
        else if (!inView) { vid.pause(); if (!vid.muted) heroSound.set(false); if (held) { held = false; tl.stop(); running = false; } }
      }, { threshold: 0.3 });
    }
  }

  /* Poster marquee: copy the row once so it loops without a seam */
  var track = $(".reel__track");
  if (track) {
    $$("span", track).forEach(function (s) {
      var c = s.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      track.appendChild(c);
    });
  }

  /* With vs without: chores get crossed off one by one */
  var vs = $("[data-vs]");
  if (vs) {
    $$(".vs__chores li", vs).forEach(function (li, i) { li.style.setProperty("--n", i); });
    once(vs, function () { vs.classList.add("is-run"); }, { threshold: 0.45 });
  }

  /* HOW IT WORKS: a sticky stage that follows the step you're reading */
  var how = $("[data-how]");
  if (how) {
    var hstage = $("[data-howstage]", how);
    var hsteps = $$("[data-hstep]", how), htabs = $$("[data-t]", how), hscenes = $$("[data-scene]", how);
    var htl = clock(), active = -1, hloop = null;
    var hinput = $("[data-hinput]", how), hslash = $("[data-hslash]", how);
    var htype = typer(hinput, htl.at);
    var bview = $("[data-bview]", how), bmode = $("[data-bmode]", how), bshot = $("[data-bshot]", how),
        bout = $$("[data-bout] li", how), bbar = $$(".b3d__bar span:not(.b3d__logo)", how);
    var tilesEl = $("[data-tiles]", how), rpct = $("[data-rpct]", how), rbar = $("[data-rbar]", how),
        rframe = $("[data-rframe]", how), rfile = $("[data-rfile]", how);
    var hvid = $("[data-hvid]", how), posts = $$(".pst__list li", how);
    var COLS = 5, ROWS = 9, tiles = [];
    for (var ti = 0; ti < COLS * ROWS; ti++) tiles.push(tilesEl.appendChild(document.createElement("i")));
    /* Render buckets from the centre out, like a real render */
    var cx = (COLS - 1) / 2, cy = (ROWS - 1) / 2;
    var order = tiles.map(function (el, i) { return i; }).sort(function (a, b) {
      var da = Math.abs(a % COLS - cx) + Math.abs(Math.floor(a / COLS) - cy) * 0.8;
      var db = Math.abs(b % COLS - cx) + Math.abs(Math.floor(b / COLS) - cy) * 0.8;
      return da - db;
    });

    var setMode = function (m, label, tab) {
      bview.className = "b3d__view m-" + m;
      bmode.textContent = label;
      bbar.forEach(function (s, i) { s.classList.toggle("is-on", i === tab); });
    };
    var setRender = function (n) {
      rpct.textContent = n;
      rbar.style.setProperty("--p", n / 100);
      rframe.textContent = Math.max(1, Math.round(n * 7.2));
    };
    var resetScene = function (n) {
      if (n === 0) resetInput(hinput, hslash);
      if (n === 2) {
        setMode("wire", "Wireframe", 0);
        bshot.textContent = "Scene 1 of 6";
        bout.forEach(function (li) { li.classList.remove("is-on", "is-cur"); });
      }
      if (n === 3) {
        tiles.forEach(function (t) { t.className = ""; });
        setRender(0);
        rfile.classList.remove("is-done");
        rfile.textContent = "Saving to videos/instinct.mp4";
      }
      if (n === 4) {
        if (hvid) hvid.pause();
        posts.forEach(function (li) { li.classList.remove("is-done"); });
      }
    };
    var finalScene = function (n) {
      if (n === 0) { $("[data-prompt]", hinput).innerHTML = '<span class="cmd">/toon-story</span> the instinct that makes you crash'; $("[data-ph]", hinput).hidden = true; }
      if (n === 2) { setMode("mat", "Material preview", 2); bshot.textContent = "Scene 6 of 6"; bout.forEach(function (li) { li.classList.add("is-on"); }); }
      if (n === 3) { tiles.forEach(function (t) { t.className = "is-done"; }); setRender(100); rfile.classList.add("is-done"); rfile.textContent = "Saved videos/instinct.mp4"; }
      if (n === 4) { load(hvid); posts.forEach(function (li) { li.classList.add("is-done"); }); }
    };
    var runScene = function (n) {
      htl.stop();
      resetScene(n);
      if (reduce) { finalScene(n); return; }
      var t = 0, at = htl.at;
      if (n === 0) {
        t = htype("/toon-story the instinct that makes you crash", 500, hslash, null, true);
        at(function () { runScene(0); }, t + 2600);
      } else if (n === 2) {
        bout.forEach(function (li, i) {
          at(function () {
            bout.forEach(function (x) { x.classList.remove("is-cur"); });
            li.classList.add("is-on", "is-cur");
            bshot.textContent = "Scene " + (i + 1) + " of 6";
          }, 300 + i * 520);
        });
        at(function () { setMode("solid", "Solid", 1); }, 1500);
        at(function () { setMode("mat", "Material preview", 2); }, 2900);
        at(function () { setMode("render", "Rendered", 4); }, 4300);
        at(function () { runScene(2); }, 6600);
      } else if (n === 3) {
        var step = 70;
        order.forEach(function (k, i) {
          at(function () {
            if (i > 0) tiles[order[i - 1]].className = "is-done";
            tiles[k].className = "is-cur";
            setRender(Math.round(((i + 1) / tiles.length) * 100));
          }, 300 + i * step);
        });
        t = 300 + tiles.length * step;
        at(function () {
          tiles[order[order.length - 1]].className = "is-done";
          setRender(100);
          rfile.classList.add("is-done");
          rfile.textContent = "Saved videos/instinct.mp4";
        }, t);
        at(function () { runScene(3); }, t + 2600);
      } else if (n === 4) {
        load(hvid);
        hvid.currentTime = 0;
        play(hvid);
        posts.forEach(function (li, i) { at(function () { li.classList.add("is-done"); }, 1000 + i * 550); });
      }
    };
    var setActive = function (n) {
      if (n === active) return;
      if (active === 4 && hvid) hvid.pause();
      active = n;
      hstage.dataset.active = n;
      hscenes.forEach(function (s) { s.classList.toggle("is-on", +s.dataset.scene === n); });
      htabs.forEach(function (s) { var k = +s.dataset.t; s.classList.toggle("is-on", k === n); s.classList.toggle("is-past", k < n); });
      hsteps.forEach(function (s) { s.classList.toggle("is-on", +s.dataset.hstep === n); });
      runScene(n);
    };
    var fit = function () {
      var w = hstage.clientWidth - 32, h = hstage.clientHeight - 52 - 20;
      hstage.style.setProperty("--fit", Math.min(1, w / 440, h / 440).toFixed(3));
    };
    var pick = function () {
      hloop = null;
      var mobile = window.innerWidth <= 960;
      var ref = window.innerHeight * (mobile ? 0.78 : 0.5);
      var best = 0, bestD = Infinity;
      hsteps.forEach(function (s, i) {
        var r = s.getBoundingClientRect();
        var c = mobile ? r.top + 60 : r.top + r.height / 2;
        var d = Math.abs(c - ref);
        if (d < bestD) { bestD = d; best = i; }
      });
      setActive(best);
    };
    var onScroll = function () { if (!hloop) hloop = requestAnimationFrame(pick); };
    fit();
    window.addEventListener("resize", function () { fit(); onScroll(); });
    onView(how, function (inView) {
      if (inView) { window.addEventListener("scroll", onScroll, { passive: true }); pick(); }
      else {
        window.removeEventListener("scroll", onScroll);
        htl.stop();
        if (hvid) hvid.pause();
        active = -1;
      }
    }, { threshold: 0 });
  }

  /* IDEAS: ask, pick, render, post. Everything stays in place. */
  var idemo = $("[data-idemo]");
  if (idemo) {
    var ivid = $("[data-ivid]", idemo);
    var isteps = $$("[data-step]", idemo), itrack = $$("[data-stage]", idemo);
    var ipick = $("[data-pick]", idemo), irender = $("[data-irender]", idemo),
        ilabel = $("[data-ilabel]", idemo), iinput = $(".chat__input", idemo), ilist = $(".idea-list", idemo);
    var iposts = $$("[data-post]", idemo);
    $$(".idea-list li", idemo).forEach(function (li, i) { li.style.setProperty("--n", i); });
    var itl = clock(), irun = false, ilater = itl.at;
    var ishow = function (n) { isteps.forEach(function (el) { if (+el.dataset.step === n) el.classList.add("is-on"); }); };
    var stageTo = function (n) {
      itrack.forEach(function (li) {
        var k = +li.dataset.stage;
        li.classList.toggle("is-on", k === n);
        li.classList.toggle("is-past", k < n);
      });
    };
    var ipct = function (n) { irender.style.setProperty("--p", n); ilabel.innerHTML = "Rendering <b>" + n + "%</b>"; };
    var itype = typer(iinput, ilater);
    var finish = function () {
      isteps.forEach(function (el) { el.classList.add("is-on"); });
      ipick.classList.add("is-pick");
      ilist.classList.add("has-pick");
      stageTo(5);
      irender.classList.add("is-off");
      iposts.forEach(function (em) { em.textContent = "Posted"; em.classList.add("is-done"); });
    };
    var istart = function () {
      itl.stop();
      isteps.forEach(function (el) { el.classList.remove("is-on"); });
      ipick.classList.remove("is-pick");
      ilist.classList.remove("has-pick");
      irender.classList.remove("is-off");
      irender.style.setProperty("--p", 0);
      ilabel.textContent = "Waiting for an idea";
      iposts.forEach(function (em) { em.textContent = "Posting"; em.classList.remove("is-done"); });
      stageTo(1);
      var t = itype("/pick-idea /roblox-stories", 400, null, function () { ishow(0); });
      t += 600; ilater(function () { ishow(1); }, t);
      t += 400; ilater(function () { ishow(2); }, t);
      t += 1800; ilater(function () { stageTo(2); ipick.classList.add("is-pick"); ilist.classList.add("has-pick"); }, t);
      t += 800; ilater(function () { ishow(3); }, t);
      t += 700; ilater(function () { stageTo(3); ipct(0); load(ivid); }, t);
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
      onView(idemo, function (inView) { if (inView) load(ivid); else ivid.pause(); });
    } else {
      idemo.classList.add("idemo-live");
      onView(idemo, function (inView) {
        if (inView && !irun) { irun = true; istart(); }
        else if (inView && irender.classList.contains("is-off")) play(ivid);
        else if (!inView) ivid.pause();
      }, { threshold: 0.35 });
    }
  }

  $$("video[data-audio]").forEach(addSound);

  /* STYLES: tabs with a crossfade, videos load when picked */
  var tabsRoot = $("[data-tabs]");
  if (tabsRoot) {
    var tabs = $$('[role="tab"]', tabsRoot);
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    var tabsVisible = false;
    var current = function () { return tabs.findIndex(function (t) { return t.getAttribute("aria-selected") === "true"; }); };
    var select = function (i, focus) {
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
        var v = $("video", panels[j]);
        if (on && tabsVisible) { load(v); if (!reduce) play(v); } else v.pause();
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
      tabsVisible = inView;
      var v = $("video", panels[current()]);
      if (inView) { load(v); if (!reduce) play(v); } else v.pause();
    }, { threshold: 0.3 });
  }

  /* Sample strip arrows */
  var strip = $("[data-stripl]");
  $$("[data-strip]").forEach(function (b) {
    b.addEventListener("click", function () {
      var li = $("li", strip);
      var w = li ? li.getBoundingClientRect().width + 16 : 220;
      strip.scrollBy({ left: +b.dataset.strip * w * 2, behavior: reduce ? "auto" : "smooth" });
    });
  });

  /* Lazy videos: load near view, play while visible */
  $$("video[data-lazy]").forEach(function (v) {
    onView(v, function (inView) {
      if (inView) { load(v); if (!reduce) play(v); }
      else v.pause();
    }, { rootMargin: "200px 0px", threshold: 0.4 });
  });

  /* Bento: the four looks play on hover, light follows the pointer */
  if (fine) {
    $$(".look").forEach(function (lk) {
      var v = $("video", lk);
      lk.addEventListener("mouseenter", function () { load(v); v.currentTime = 0; play(v); lk.classList.add("is-play"); });
      lk.addEventListener("mouseleave", function () { v.pause(); lk.classList.remove("is-play"); });
    });
    $$(".tile").forEach(function (tile) {
      tile.addEventListener("pointermove", function (e) {
        var r = tile.getBoundingClientRect();
        tile.style.setProperty("--mx", (e.clientX - r.left) + "px");
        tile.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
  }

  /* Steps line draws across */
  var stepsEl = $("[data-steps]");
  once(stepsEl, function () { stepsEl.classList.add("is-in"); }, { threshold: 0.4 });

  /* Mobile buy bar: after the hero, hidden over the final call */
  var bar = $("[data-buybar]"), hero = $(".hero"), fin = $(".final");
  if (bar && hero && fin && hasIO) {
    var pastHero = false, atFinal = false;
    var upd = function () { bar.classList.toggle("is-on", pastHero && !atFinal); };
    onView(hero, function (inView) { pastHero = !inView; upd(); }, { threshold: 0 });
    onView(fin, function (inView) { atFinal = inView; upd(); }, { threshold: 0 });
  } else if (bar) bar.classList.add("is-on");
})();

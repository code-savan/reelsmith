/* The replay. One story, told in either app's own window. `wait` is a clock that stops when
   the visitor pauses, scrolls away or leaves the tab, and is skipped when they jump ahead. */
(function () {
  "use strict";
  var demo = document.querySelector("[data-demo]"), stage = demo.querySelector(".demo__stage"), M = "/media/launch-film/";
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ic = function (d, c) { return '<svg class="i ' + (c || "") + '" viewBox="0 0 16 16" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var I = {
    menu: "M2 4.5h12M2 8h12M2 11.5h12", side: "M2.5 3h11v10h-11zM6.5 3v10", find: "M7 11.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM10.4 10.4 14 14", back: "M13 8H3m4-4L3 8l4 4", fwd: "M3 8h10M9 4l4 4-4 4",
    chat: "M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z", list: "M6 4.5h8M6 8h8M6 11.5h8M2 4.5h1M2 8h1M2 11.5h1", code: "M5 4.5 1.5 8 5 11.5M11 4.5 14.5 8 11 11.5M9.2 3.5l-2.4 9", plus: "M8 3v10M3 8h10", bolt: "M9 1.8 3.5 9H8l-1 5.2L12.500 7H8z",
    box: "M2.500 6h11v7h-11zM5 6V3.500h6V6", down: "M4 6.500 8 10.500l4-4", pin: "M5 2.500h6l-1 5 2 2H4l2-2zM8 9.500V14", folder: "M2 4h4l1.500 1.500H14V13H2z", pen: "M13.500 8.500v5h-11v-11h5M7 9l6.500-6.500", term: "M2.500 3h11v10h-11zM5 6.500 7 8.500l-2 2M8.500 10.500H11", x: "M4 4l8 8M12 4l-8 8",
    globe: "M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12zM2 8h12M8 2c2 1.700 2.600 4 2.600 6S10 12.300 8 14c-2-1.700-2.600-4-2.600-6S6 3.700 8 2z", doc: "M4 2h6l2.500 2.500V14H4zM6 7.500h4M6 10h4", mic: "M8 2a2 2 0 0 1 2 2v3.500a2 2 0 0 1-4 0V4a2 2 0 0 1 2-2zM3.800 7.500a4.200 4.200 0 0 0 8.400 0M8 11.700V14", shield: "M8 1.800 13 3.700v4c0 3.200-2.200 5.300-5 6.500-2.800-1.200-5-3.300-5-6.500v-4zM8 5v3.400M8 10.700v.1", gear: "M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 1.800v2M8 12.200v2M1.800 8h2M12.200 8h2M3.600 3.600 5 5M11 11l1.400 1.400M12.400 3.600 11 5M5 11l-1.400 1.400", person: "M8 7.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM3 14c0-2.700 2.200-4.200 5-4.200s5 1.500 5 4.200", dots: "M3.500 8h.1M8 8h.1M12.500 8h.1", ret: "M13 4v4.500H4M7 5.500l-3 3 3 3", clip: "M13 7.500 8 12.500a3 3 0 0 1-4.200-4.200l5.500-5.500a2 2 0 0 1 2.800 2.800L6.700 11a1 1 0 0 1-1.400-1.400L10 5"
  };
  var rays = ""; for (var k = 0; k < 12; k++) rays += '<path d="M12 12V' + (k % 2 ? 3.4 : 1.8) + '" transform="rotate(' + k * 30 + ' 12 12)"/>';
  var SUN = '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true">' + rays + "</svg>";
  var LIGHTS = '<span class="ag__lights"><b></b><b></b><b></b>' + ic(I.side) + ic(I.back) + ic(I.fwd);

  stage.innerHTML = '<div class="demo__wall"></div><div class="ag is-home">' +
    '<div class="ag__side">' + LIGHTS + "</span>" +
      '<div class="ag__modes"><span>' + ic(I.chat) + "</span><span>" + ic(I.list) + '</span><span class="on">' + ic(I.code) + "Code</span></div>" +
      "<p>" + ic(I.plus) + "New session</p><p>" + ic(I.bolt) + "Routines</p><p>" + ic(I.box) + "Customize</p><p>" + ic(I.down) + "More</p>" +
      '<p class="cap">Pinned</p><p class="old">' + ic(I.pin) + 'Drag to pin</p><p class="cap">Veylit</p><p class="on"><i class="dot"></i>Launch film</p><p class="old"><i class="dot"></i>Send to Windows</p><p class="old"><i class="dot"></i>New website</p>' +
      '<p class="who">' + ic(I.person) + "You</p></div>" +
    '<div class="ag__main"><div class="ag__bar">' + LIGHTS + ic(I.pen) + '</span><span class="only-claude folder">' + ic(I.folder) + '</span><span class="only-claude t">Veylit <span style="opacity:.4">/</span> Launch film</span><span class="only-codex t">Launch film</span><span class="only-codex">Veylit</span><span class="only-codex">' + ic(I.dots) + '</span><span class="end only-codex">' + ic(I.term) + ic(I.side) + "</span></div>" +
      '<div class="ag__body"><div class="ag__pane"><div class="ag__tabs"></div><div class="ag__view"></div></div>' +
        '<div class="ag__chat"><div class="ag__hello">' + SUN + "<b>What will you build?</b><span>" + ic(I.folder) + 'Veylit</span></div><div class="ag__feed"><div class="ag__log"></div></div>' +
          '<div class="ag__box"><div class="ag__field"><p class="ag__type"></p></div><div class="ag__tools"></div></div></div></div></div></div>' +
    '<div class="fin"><figure class="w"><video muted playsinline preload="none" poster="' + M + 'demo-p4.webp" src="' + M + 'demo-wide.mp4"></video></figure><figure class="v"><video muted playsinline preload="none" poster="' + M + 'demo-tall.webp" src="' + M + 'demo-tall.mp4"></video></figure><p><span>Wide and tall.</span> <span>Both yours to post.</span></p></div>' +
    '<svg class="demo__hand" viewBox="0 0 24 30" aria-hidden="true"><path d="M3 2v21l5.400-4.800 3.600 8.600 4-1.700-3.600-8.400h7.300z" fill="#000" stroke="#fff" stroke-width="1.800" stroke-linejoin="round"/></svg>';
  var $ = function (s) { return stage.querySelector(s); };
  var field = $(".ag__field"), ag = $(".ag"), log = $(".ag__log"), type = $(".ag__type"), box = $(".ag__box"), tools = $(".ag__tools"), tabs = $(".ag__tabs"), pane = $(".ag__view"), hand = $(".demo__hand"), chat = $(".ag__chat");
  var films = [].slice.call(stage.querySelectorAll(".fin video"));
  var sayHead = demo.querySelector("[data-say-head]"), sayMore = demo.querySelector("[data-say-more]"), pauseBtn = demo.querySelector("[data-pause]"), dots = demo.querySelector(".demo__chapters");
  var picks = [].slice.call(document.querySelectorAll("[data-agent]"));

  var STEPS = [
    ["Paste", "You paste one message.", "Your link goes in it, and the work starts."],
    ["Audit", "It studies your app first.", "Who it's for, what annoys them, what makes them say “wait, what?”"],
    ["Story", "Ten story ideas, one film.", "The first few are what everybody makes, so it keeps going."],
    ["Script", "You read the script first.", "It checks its own writing, fixes what fails, and then asks you."],
    ["Voice", "You pick the voice by ear.", "The same words at three speeds."],
    ["Pictures", "You see pictures before anything slow starts.", "Say no to one and only that one changes."],
    ["Film", "Then it builds the film.", "Your computer draws every frame, wide and tall."]
  ];
  var LONG = [8800, 15500, 12500, 13500, 9500, 10500, 14500], chapters = STEPS.map(function (s, i) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = s[0]; b.setAttribute("aria-label", "Step " + (i + 1) + ": " + s[0]);
    b.addEventListener("click", function () { hold(false); play(i); }); dots.appendChild(b); return b;
  });

  var app = "claude", run = 0, held = false, seen = false, begun = false, fast = false, now = 0, spent = 0;
  var stopped = function () { return held || !seen || document.hidden; };
  function wait(ms, each) {
    var me = run;
    return new Promise(function (ok, no) {
      if (fast) { if (each) each(1); return ok(); }
      var left = ms, last = performance.now();
      requestAnimationFrame(function loop(t) {
        if (me !== run) return no("old");
        if (!stopped()) { left -= t - last; spent += t - last; chapters[now].style.setProperty("--p", Math.min(0.97, spent / LONG[now])); if (each) each(Math.min(1, 1 - left / ms)); }
        last = t; if (left <= 0) ok(); else requestAnimationFrame(loop);
      });
    });
  }
  var cam = function (where) { stage.dataset.cam = where || ""; }; // type = lean in on the message box, pane = lean in on the right
  function step(n, target) {
    now = n; spent = 0; fast = n < target; cam({ 1: "pane", 6: "pane" }[n]);
    chapters.forEach(function (c, i) { c.style.setProperty("--p", i < n ? 1 : 0); if (i === n) c.setAttribute("aria-current", "step"); else c.removeAttribute("aria-current"); });
    sayHead.textContent = STEPS[n][1]; sayMore.textContent = STEPS[n][2];
  }

  /* The conversation */
  function put(cls, html) {
    var e = document.createElement("div"), was = log.offsetHeight; e.className = cls; e.innerHTML = html;
    var b = log.querySelector(".busy"); if (b) log.insertBefore(e, b); else log.appendChild(e);
    var grew = log.offsetHeight - was;
    if (!fast && !calm && log.animate) log.animate([{ transform: "translateY(" + grew + "px)" }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.23,1,.32,1)" });
    return e;
  }
  var busyT = 0, started = 0;
  function busy(word) {
    var b = log.querySelector(".busy");
    if (!word) { if (b) b.remove(); ag.classList.remove("is-busy"); return; }
    if (!b) { b = put("busy", SUN + "<span></span>"); ag.classList.add("is-busy"); }
    b.lastChild.textContent = app === "codex" ? "Thinking" : word;
  }
  async function speak(text) { // words arrive the way an agent streams them
    var e = put("say", ""), w = text.split(" ");
    await wait(w.length * 42, function (p) { var n = Math.ceil(p * w.length); if (e.n !== n) { e.n = n; e.innerHTML = w.slice(0, n).join(" "); } });
    return e;
  }
  async function keys(text, ms) {
    ag.classList.add("is-typing");
    await wait(ms, function (p) { type.textContent = text.slice(0, Math.round(p * text.length)); });
    ag.classList.remove("is-typing");
  }
  async function point(e, dx, dy) {
    if (fast) return;
    var s = stage.getBoundingClientRect(), r = e.getBoundingClientRect();
    hand.classList.add("is-on"); hand.style.transform = "translate(" + (r.left - s.left + r.width * dx) + "px," + (r.top - s.top + r.height * dy) + "px)";
    await wait(680);
  }
  async function press(e, dx, dy) { await point(e, dx || 0.5, dy || 0.5); e.classList.add("is-down"); await wait(170); e.classList.remove("is-down"); await wait(90); }
  /* Asking: Claude Code shows a card to click, Codex waits for you to type */
  async function ask(q, options, pick, typed) {
    busy(); await wait(150);
    if (app === "codex") {
      await speak(q); await wait(850); hand.classList.remove("is-on");
      await keys(typed, 600); await press($(".ag__send")); type.textContent = ""; put("me", typed);
    } else {
      put("say", q);
      var a = document.createElement("div"); a.className = "ag__ask";
      a.innerHTML = "<p>" + q + "</p><ul>" + options.map(function (o, i) { return "<li><i>" + (i + 1) + "</i>" + o + "</li>"; }).join("") + "</ul>";
      chat.appendChild(a); await wait(1000);
      var li = a.querySelectorAll("li")[pick]; await point(li, 0.32, 0.55); li.classList.add("is-near"); await wait(220); li.classList.add("is-down"); await wait(330);
      a.remove(); put("ans", options[pick]);
    }
    await wait(300);
  }

  /* The pane on the right */
  function open(name, icon, cls, html) {
    var c = app === "codex", t = [["Summary", "list"], ["Browser", "globe"]];
    if (name === "Preview") tabs.innerHTML = c ? "<span>" + ic(I.list) + 'Summary</span><span class="on">' + ic(I.globe) + "Browser</span>" : '<span class="on">Preview</span>';
    else tabs.innerHTML = t.map(function (x) { return "<span>" + ic(I[x[1]]) + x[0] + "</span>"; }).join("") + '<span class="on">' + ic(I[icon]) + name + "</span>";
    if (!c) tabs.innerHTML += '<span class="on x">' + ic(I.x) + ic(I.side) + "</span>";
    [].forEach.call(pane.children, function (o) { if (fast) return o.remove(); o.classList.add("is-out"); setTimeout(function () { o.remove(); }, 260); });
    var v = document.createElement("div"); v.className = "pv " + cls; v.innerHTML = html; pane.appendChild(v); return v;
  }

  async function play(target) {
    var me = ++run; target = target || 0; begun = true; fast = false;
    demo.classList.remove("is-done"); films.forEach(function (v) { v.pause(); });
    log.innerHTML = ""; pane.innerHTML = ""; type.textContent = ""; hand.classList.remove("is-on"); hand.style.transform = "translate(" + stage.clientWidth * 0.6 + "px," + stage.clientHeight * 0.8 + "px)"; ag.className = "ag is-home";
    [".ag__ask", ".turn"].forEach(function (q) { var old = $(q); if (old) old.remove(); });
    type.dataset.hint = app === "codex" ? "Ask Codex anything" : "Type / for commands";
    var key = field.querySelector(".ag__send"); if (key) key.remove();
    if (app === "claude") field.insertAdjacentHTML("beforeend", '<span class="ag__send">' + ic(I.ret) + "</span>");
    tools.innerHTML = app === "codex"
      ? ic(I.plus) + '<span class="full">' + ic(I.shield) + "Full access" + ic(I.down) + '</span><span class="end"><span>Medium</span>' + ic(I.mic) + '<span class="ag__send"></span></span>'
      : "<span>Ask permissions</span>" + ic(I.clip) + ic(I.plus) + ic(I.mic) + '<span class="end"><span>Opus 5.6 · Medium</span><i class="ag__ring"></i></span>';
    try {
      /* 1. Paste */
      step(0, target); await wait(1000); cam("type"); await wait(500);
      await keys("Use the launch-film skill. I want a 60 second launch video for my app. Here is the website: tryveylit.com", 3600);
      await wait(500); await press($(".ag__send"));
      var words = type.textContent; type.textContent = ""; type.dataset.hint = app === "codex" ? "Ask for follow-up changes" : "Type / for commands";
      put("me", words); cam(); ag.classList.remove("is-home"); hand.classList.remove("is-on");
      var clock = put("timer", "Working for 1s"); started = 1; clearInterval(busyT);
      busyT = setInterval(function () { if (me !== run) return clearInterval(busyT); if (!stopped() && ag.classList.contains("is-busy")) clock.textContent = "Working for " + (++started) + "s"; }, 1000);
      busy("Checking your computer"); await wait(900); put("act", "Ran <code>node tools/setup.mjs</code>"); await speak("Your computer can do this. I'll look at Veylit the way a new customer would.");

      /* 2. Audit */
      step(1, target); busy("Reading the website");
      var site = open("Preview", "globe", "pv-site", '<div class="url">' + ic(I.back) + "<span>tryveylit.com</span></div><div class=\"port\"><div class=\"page\"><img src=\"" + M + 'demo-site.webp" width="760" height="4314" alt=""></div></div>');
      var page = site.querySelector(".page"), port = site.querySelector(".port");
      var look = async function (y, x, w, h, small, note) { // scroll the real page, frame one thing, write down what it means
        [].forEach.call(port.querySelectorAll(".pin,.note"), function (n) { n.remove(); });
        var tall = port.clientHeight / (page.clientWidth / 760), top = Math.max(0, Math.min(4314 - tall, y - tall * 0.24));
        page.style.setProperty("--y", top / 43.14); await wait(1250);
        var pin = document.createElement("i"); pin.className = "pin"; pin.style.cssText = "left:" + x / 7.6 + "%;top:" + y / 43.14 + "%;width:" + w / 7.6 + "%;height:" + h / 43.14 + "%"; page.appendChild(pin);
        var n = document.createElement("p"); n.className = "note"; n.innerHTML = "<small>" + small + "</small>" + note; port.appendChild(n); await wait(1500);
      };
      await wait(900); await look(180, 170, 420, 150, "What it says it is", "“The notch, brought to life.”");
      put("act", "Read the website and the changelog");
      await look(1576, 20, 350, 230, "What nobody expects", "It sends files to a Windows PC."); put("act", "Opened the app and used it");
      await look(3370, 34, 660, 190, "The problem behind it", "AirDrop won't do that.");
      cam(); busy("Writing the brief"); put("act", "Read reviews and support questions");
      var b = open("brief.md", "doc", "pv-doc", '<h4>What sells Veylit</h4><dl class="brief"></dl>').querySelector(".brief");
      var facts = [["Who it's for", "Someone who stopped noticing the notch"], ["What annoys them", "A black hole in a screen they paid a lot for", "hot"], ["The “wait, what?”", "It sends files from a Mac to a Windows PC", "hot"], ["How they should feel", "“My Mac just came alive.”"], ["Checked and true", "Free. 6 MB. macOS 14 or later.", "more"], ["Not allowed in the film", "Anything we can't prove", "more"]];
      for (var i = 0; i < facts.length; i++) { b.insertAdjacentHTML("beforeend", '<div class="' + (facts[i][2] || "") + '"><dt>' + facts[i][0] + "</dt><dd>" + facts[i][1] + "</dd></div>"); await wait(620); }
      await speak("The notch annoys people, and they've stopped seeing it. That's where the story is."); await wait(1300);

      /* 3. Story */
      step(2, target); busy("Trying ten stories");
      var ideas = ["Show every feature, one by one", "Your notch, but better", "A busy day, made easier", "Before Veylit, after Veylit", "A dashboard for your Mac", "A day in the life of a notch", "Apple built an island. Nobody lives on it.", "The notch is looking for a job", "A love letter to a black rectangle", "The Mac that envied the iPhone"];
      var idea = open("ideas.md", "doc", "pv-doc", '<h4>Ten ways to tell it</h4><ol class="ideas"></ol>'), ul = idea.querySelector(".ideas");
      for (i = 0; i < 10; i++) { ul.insertAdjacentHTML("beforeend", '<li><i>' + (i + 1) + "</i><span>" + ideas[i] + "</span></li>"); await wait(200); }
      await wait(500); await speak("The first few are the ones everybody has, so they go."); 
      var rows = ul.children, order = [0, 1, 2, 3, 4, 9, 5, 8, 7];
      for (i = 0; i < order.length; i++) { rows[order[i]].classList.add("is-no"); await wait(i < 5 ? 190 : 330); }
      rows[6].classList.add("is-it"); await wait(700);
      await speak("Number 7 makes me want to know what happens next. I'll build that one."); await wait(500);
      if (!fast) {
        var t = document.createElement("div"), f = stage.getBoundingClientRect(), v = pane.getBoundingClientRect();
        t.className = "turn"; t.innerHTML = '<img src="' + M + 'demo-island.webp" alt=""><p>Apple built an island.<br>Why is nobody living on it?</p>';
        t.style.setProperty("--from", "inset(" + [v.top - f.top, f.right - v.right, f.bottom - v.bottom, v.left - f.left].map(function (n) { return Math.max(0, n) + "px"; }).join(" ") + " round 12px)");
        stage.insertBefore(t, hand); await wait(3400); t.classList.add("is-back"); await wait(650); t.remove();
      }

      /* 4. Script */
      step(3, target); busy("Writing the script");
      var sc = open("script.txt", "doc", "pv-doc", '<h4>Script, 84 seconds</h4><div class="lines"></div>').querySelector(".lines");
      var lines = ["So Apple cut a hole in the screen and called it an island.", "It's an island. Why is nobody living on it?", "So I moved everybody in.", "This is Veylit. Come on, I'll show you around.", "Every island needs a way off."];
      for (i = 0; i < lines.length; i++) {
        var p = document.createElement("p"); if (!i) p.className = "hook"; p.innerHTML = (i ? "" : "<small>The first line, so people stop scrolling</small>") + "<span></span>"; sc.appendChild(p);
        await (function (span, t) { return wait(t.length * 17, function (q) { span.textContent = t.slice(0, Math.round(q * t.length)); }); })(p.lastChild, lines[i]); await wait(120);
      }
      busy("Checking its own writing");
      var gate = put("gate", ""), tests = [["FAIL", "longest sentence, 24 words", 1], ["PASS", "longest sentence, 13 words"], ["PASS", "opens with a hook"], ["PASS", "words a machine would say, none"], ["PASS", "talks to one person"]];
      for (i = 0; i < tests.length; i++) { var g = document.createElement("p"), before = log.offsetHeight; if (tests[i][2]) g.className = "bad"; g.innerHTML = "<b>" + tests[i][0] + "</b><span>" + tests[i][1] + "</span>"; gate.appendChild(g); await wait(i ? 380 : 800); }
      await ask("Here's the script. Are you happy with it?", ["Yes, use it", "Change something"], 0, "yes, use it");

      /* 5. Voice */
      step(4, target); busy("Recording the voice"); await wait(500);
      var bars = ""; for (i = 0; i < 44; i++) bars += '<i style="--h:' + Math.round(18 + 78 * Math.abs(Math.sin(i * 0.62) * Math.sin(i * 0.19 + 0.7))) + '"></i>';
      var vo = open("voices", "mic", "pv-doc", '<h4>One voice, three speeds</h4><div class="takes">' + ["1.2x", "1.25x", "1.3x"].map(function (s) { return '<div class="take"><em></em><div class="wave">' + bars + "</div><b>" + s + "</b></div>"; }).join("") + '</div><p class="said"></p>');
      var takes = vo.querySelectorAll(".take"), said = vo.querySelector(".said"), line = "So Apple cut a hole in the screen and called it an island.".split(" ");
      busy();
      await wait(400);
      for (i = 0; i < 3; i++) await (async function (t, ms) {
        t.classList.add("is-on"); var w = t.querySelectorAll(".wave i");
        await wait(ms, function (q) { w.forEach(function (x, n) { x.classList.toggle("is-heard", n / w.length < q); }); said.innerHTML = "“<b>" + line.slice(0, Math.ceil(q * line.length)).join(" ") + "</b> " + line.slice(Math.ceil(q * line.length)).join(" ") + "”"; });
        t.classList.remove("is-on");
      })(takes[i], [1900, 1300, 1100][i]);
      await ask("Which speed sounds right to you?", ["1.2x", "1.25x", "1.3x"], 0, "1.2x");
      takes.forEach(function (t, n) { t.classList.add(n ? "is-left" : "is-pick"); }); await wait(900);

      /* 6. Pictures */
      step(5, target); busy("Drawing the pictures");
      var st = open("stills", "doc", "pv-doc", '<h4>Six pictures from the film</h4><div class="stills"></div>').querySelector(".stills");
      for (i = 1; i < 7; i++) { st.insertAdjacentHTML("beforeend", '<div class="still"><img src="' + M + "demo-p" + i + '.webp" width="480" height="270" alt=""><i>' + i + "</i></div>"); await wait(330); }
      busy(); await speak("Here's how it will look. Tell me what's wrong."); await wait(500);
      var bad = st.children[1]; if (!fast) { await point(bad, 0.5, 0.6); } bad.classList.add("is-no"); await wait(350); hand.classList.remove("is-on");
      await keys("Number 2. Make the price bigger.", 1300); await wait(200); await press($(".ag__send")); type.textContent = ""; put("me", "Number 2. Make the price bigger."); hand.classList.remove("is-on");
      busy("Changing picture 2"); await wait(800); bad.classList.remove("is-no"); bad.classList.add("is-new"); await wait(1000); bad.classList.add("is-yes");
      await ask("Better?", ["Yes, build the film", "Change it again"], 0, "yes, build it");

      /* 7. Film */
      step(6, target); busy("Building the film"); hand.classList.remove("is-on");
      films.forEach(function (v) { v.preload = "auto"; v.load(); });
      var mk = open("film", "globe", "pv-make", '<div class="make"><img src="' + M + 'veylit-wide.webp" width="1600" height="900" alt="" style="width:100%;height:100%;object-fit:cover"><u></u><s></s></div><div class="count"><b></b><span></span></div><div class="track"><i></i></div><ul><li>Voice, music and captions in time</li><li>Nothing cuts, every shot turns into the next</li><li>Every claim checked</li><li>Wide, tall and covers</li></ul>');
      var num = mk.querySelector(".count b"), pct = mk.querySelector(".count span"), oks = mk.querySelectorAll("li"); 
      put("act", "Placed the music and " + (app === "codex" ? "sounds" : "sounds, wrote the captions")); await wait(400); speakLater("Drawing it now, frame by frame. Leave this running.");
      await wait(5200, function (q) {
        q = q < 0.5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q);
        mk.style.setProperty("--done", q.toFixed(4)); num.textContent = "Frame " + Math.round(q * 5061).toLocaleString("en-US") + " of 5,061"; pct.textContent = Math.round(q * 100) + "%";
        oks.forEach(function (o, n) { if (q > (n + 1) * 0.24) o.classList.add("is-ok"); });
      });
      busy(); clock.textContent = "Worked for 48m"; clearInterval(busyT);
      put("say", "Your film is ready: <code>film-wide.mp4</code> <code>film-tall.mp4</code>"); await wait(1500);
      demo.classList.add("is-done"); sync(); chapters[6].style.setProperty("--p", 0.9); await wait(9500); chapters[6].style.setProperty("--p", 1); await wait(1200);
      play(0);
    } catch (e) { if (e !== "old") throw e; }
  }
  function speakLater(t) { put("say", t); }

  /* Pausing, leaving, coming back */
  function sync() {
    demo.classList.toggle("is-paused", stopped());
    if (demo.classList.contains("is-done")) films.forEach(function (v) { if (stopped() || calm) v.pause(); else { var p = v.play(); if (p && p.catch) p.catch(function () {}); } });
  }
  function hold(on) { held = on; pauseBtn.textContent = on ? "Play" : "Pause"; sync(); }
  pauseBtn.addEventListener("click", function () { if (!begun) { calm = false; hold(false); return play(0); } hold(!held); });
  document.addEventListener("visibilitychange", sync);
  function dress(a) {
    app = a; demo.dataset.app = a;
    picks.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.agent === a)); });
  }
  picks.forEach(function (b) { b.addEventListener("click", function () { dress(b.dataset.agent); if (begun) { hold(false); play(now === 6 ? 0 : now); } }); });
  dress("claude");
  type.dataset.hint = "Type / for commands"; step(0, 0);
  if (calm) { pauseBtn.textContent = "Play"; ag.classList.add("is-still"); demo.classList.add("is-done"); }
  new IntersectionObserver(function (e) {
    seen = e[0].isIntersecting; sync();
    if (seen && !begun && !calm) play(0);
  }, { threshold: 0.35 }).observe(stage);
})();

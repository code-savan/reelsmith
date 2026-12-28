/* /launch-film/scene: two taps, no typing. The answers live in the address after the #, so a link opens on the same
   result: #cancel. The computer check is optional: #cancel-check, #cancel-mac-yes-claude */
(function () {
  "use strict";
  var $ = function (s, in_) { return (in_ || document).querySelector(s); };
  var all = function (s, f, in_) { [].forEach.call((in_ || document).querySelectorAll(s), f); };
  var S = window.SCENES, body = document.body;
  var phone = matchMedia("(pointer: coarse)").matches, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Counting is in /stats.js: every button by its data-track name, and buy clicks. This page adds two of its own:
     /scene-shown (they got a scene) and /scene-finished (they reached the offer). */
  function count(name) { if (window.stat) window.stat("/scene-" + name); }

  /* The price goes up at the same moment as on /launch-film. Keep these two in step (launch-film/film.js). */
  var NOW = "https://whop.com/checkout/plan_gE2cDh7pOqWj4/";
  var DEAL = { ends: Date.UTC(2027, 0, 1, 4, 59), price: "$29", link: "https://whop.com/checkout/plan_i31V7gXuUjYXz/" }, clock, over = false;
  function draw(e, units) {
    if (e.children.length !== units.length) e.innerHTML = units.map(function () { return "<span><b></b><i></i></span>"; }).join("");
    var big = e.classList.contains("lf-clock--big");
    units.forEach(function (u, i) { var c = e.children[i]; c.firstChild.textContent = u[0]; c.lastChild.textContent = big ? u[2] : u[1]; });
    e.hidden = false;
  }
  function tick() {
    var left = Math.ceil((DEAL.ends - Date.now()) / 1000);
    if (left <= 0) {
      clearInterval(clock); over = true; body.classList.add("is-over");
      all("[data-deal]", function (e) { e.hidden = true; });
      all("[data-price]", function (e) { e.textContent = DEAL.price; });
      all("a[data-buy]", function (e) { e.href = DEAL.link; });
      return;
    }
    var two = function (n) { return (n < 10 ? "0" : "") + n; }, d = Math.floor(left / 86400);
    var units = [[d, "d", d === 1 ? "day" : "days"], [two(Math.floor(left / 3600) % 24), "h", "hours"], [two(Math.floor(left / 60) % 60), "m", "min"], [two(left % 60), "s", "sec"]];
    all("[data-clock]", function (e) { draw(e, units); });
    var heat = left <= 21600 ? 4 : left <= 86400 ? 3 : left <= 172800 ? 2 : 1;
    [2, 3, 4].forEach(function (n) { body.classList.toggle("heat-" + n, heat === n); });
    if (heat === 4) all("[data-deal-say]", function (e) { e.textContent = "for the last few hours"; });
  }
  function buyLink(kind, id) {
    return '<a data-track="' + id + '" class="btn btn--lg btn--full' + (kind === "ghost" ? " btn--ghost" : "") + '" data-buy href="' + (over ? DEAL.link : NOW) + '"><span>Get the skill for <span data-price>' + (over ? DEAL.price : "$20") + '</span> <s class="was" data-deal' + (over ? " hidden" : "") + '><span class="vh">going up to </span>$29</s></span></a>';
  }
  function buyBox(kind) {
    return '<div class="sc-buy" data-buybox-in><div class="sc-buy__clock" data-deal><p><b>$20</b> <s class="was"><span class="vh">going up to </span>$29</s> <span data-deal-say>until 31 December</span></p><div class="lf-clock lf-clock--big" data-clock hidden></div></div>' +
      buyLink(kind, kind === "scene" ? "buy-offer" : "buy-nothing-built") + '<p class="lf-small">' + (kind === "scene" ? (phone ? "Buy on your phone, make the film on your computer. " : "") + "Whop emails you the link to download it. " : "") +
      '<span data-deal><b>$29 from 1 January.</b> </span>Pay once, make as many films as you like.</p></div>';
  }

  /* The three questions about their computer */
  var ASK = {
    pc: { title: true, ask: "Which computer will you use?", picks: [["mac", "Mac, M1 or newer"], ["win", "Windows 11"], ["intel", "Older Intel Mac"], ["old", "Another computer"], ["?", "I don’t know"]] },
    mem: { ask: "Does it have at least 8 GB of memory and 6 GB free?", picks: [["yes", "Yes"], ["no", "No"], ["?", "Show me how to check"]] },
    agent: { ask: "Which do you have on that computer?", picks: [["claude", "Claude Code"], ["codex", "Codex"], ["both", "Both"], ["none", "Neither"], ["unsure", "Not sure"]] }
  };
  var HOW = {
    pc: "<p><b>On a Mac:</b> click the Apple logo, top left, then About This Mac. If the chip starts with M, it’s M1 or newer. If it says Intel, it’s the older kind.</p><p><b>On a PC:</b> open Settings, then System, then About. Look for Windows 11.</p>",
    mac: "<p>Every Mac with an M1 or newer has at least 8 GB of memory, so you only need to check the free space.</p><p>Click the Apple logo, top left. Then System Settings, General, Storage.</p>",
    win: "<p><b>Memory:</b> open Settings, then System, then About. It’s next to Installed RAM.</p><p><b>Free space:</b> open Settings, then System, then Storage.</p>"
  };
  var KNOWN = { pc: ["mac", "win", "intel", "old", "later"], mem: ["yes", "no"], agent: ["claude", "codex", "both", "none", "unsure"] };
  var ends = function (s) { return s.pc === "intel" || s.pc === "old" || s.pc === "later" || s.mem === "no" || !!s.agent; };

  /* The address is the memory */
  function read() {
    var t = location.hash.slice(1).toLowerCase().split("-"), s = {};
    if (t[0] === "new") return { view: "new" };
    var has = function (o) { return Object.prototype.hasOwnProperty.call(o, t[0]); };
    if (has(S.groups)) return { view: "q2", group: t[0] };
    if (!has(S.all)) return { view: "q1" };
    s.view = "scene"; s.key = t[0];
    if (t[1] === "check") s.check = true;
    if (KNOWN.pc.indexOf(t[1]) < 0) return s;
    s.check = true; s.pc = t[1]; if (ends(s) || KNOWN.mem.indexOf(t[2]) < 0) return s;
    s.mem = t[2]; if (ends(s) || KNOWN.agent.indexOf(t[3]) < 0) return s;
    s.agent = t[3]; return s;
  }
  var write = function (s) { return s.view === "scene" ? [s.key, s.pc || (s.check && "check"), s.mem, s.agent].filter(Boolean).join("-") : s.view === "q2" ? s.group : s.view === "new" ? "new" : ""; };
  var groupOf = function (key) { return Object.keys(S.groups).filter(function (g) { return S.groups[g].indexOf(key) >= 0; })[0]; };
  function go(s) {
    var h = write(s);
    /* The whole path, because Vercel's script takes a bare "#cancel" for a new page and counts it */
    history.pushState(null, "", location.pathname + (h ? "#" + h : ""));
    show(s, true);
  }

  var state = {}, reel = $("[data-reel]"), film = $("video", reel), clip = $("[data-film]"), shown = $("video", clip), mine = $("[data-mine]");

  /* The first line, spoken. The words light up as they're said. */
  var hear = $("[data-hear]"), lineBox = $("[data-line]"), voice = new Audio(), said = [], frame;
  function label(icon, words) { $("use", hear).setAttribute("href", "#" + icon); $("span", hear).textContent = words; }
  function hush(words) {
    cancelAnimationFrame(frame); voice.pause(); lineBox.classList.remove("is-spoken");
    label("play", words || "Hear my first line");
  }
  function follow() {
    [].forEach.call(lineBox.children, function (w, i) { w.classList.toggle("is-on", voice.currentTime >= said[i] - 0.04); });
    frame = requestAnimationFrame(follow);
  }
  voice.addEventListener("ended", function () { hush("Hear it again"); });
  hear.addEventListener("click", function () {
    if (!voice.paused) return hush("Hear it again");
    shown.pause(); voice.currentTime = 0; label("stop", "Stop"); lineBox.classList.add("is-spoken"); follow();
    var p = voice.play(); if (p && p.catch) p.catch(function (e) { if (e.name !== "AbortError") hush("That didn’t play. Try again"); });
  });

  /* The real film that fits their pick */
  function load(key) {
    var f = S.films[S.all[key].film];
    rewind(); $("[data-film-say]").textContent = "Play with sound"; mine.hidden = true;
    if (shown.getAttribute("src") === f.src) return;
    shown.poster = f.poster; shown.src = f.src;
    $("button", clip).setAttribute("aria-label", "Play the film with sound, " + f.length);
  }
  function rewind() { shown.pause(); shown.controls = false; clip.classList.remove("is-playing"); if (shown.currentSrc && shown.currentTime) shown.load(); }
  shown.addEventListener("play", function () { if (!voice.paused) hush("Hear it again"); });
  shown.addEventListener("ended", function () {
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
    rewind(); $("[data-film-say]").textContent = "Play it again"; mine.hidden = false;
  });

  function picks(step, list) {
    return '<div class="sc-picks">' + list.map(function (p) { return '<button type="button" data-track="' + step + "-" + (p[0] === "?" ? "how" : p[0]) + '" data-pick="' + p[0] + '"' + (p[0] === "?" ? ' class="is-quiet" aria-expanded="false"' : "") + ">" + p[1] + "</button>"; }).join("") + "</div>";
  }
  function ask(s) {
    var step = !s.pc ? "pc" : !s.mem ? "mem" : "agent", q = ASK[step];
    return (q.title ? "<p class=\"sc-sub\">Three quick taps and you’ll know." + (phone ? " Think of your computer, not this phone." : "") + "</p>" : '<button type="button" class="sc-link sc-back" data-track="back-a-question" data-back>Back</button>') +
      '<h3 class="sc-ask__q" tabindex="-1">' + q.ask + "</h3>" + picks(step, q.picks) + '<div class="sc-how" data-how="' + step + '" hidden></div>';
  }

  var send = function (words, main) { return '<button type="button" data-track="send-from-check" class="btn btn--lg btn--full btn--' + (main ? "quiet" : "ghost") + '" data-send>' + words + "</button>"; };
  function ending(s) {
    var it = s.pc === "mac" ? "Mac" : "PC", agent = s.agent === "codex" ? "Codex" : s.agent === "both" ? "Claude Code or Codex" : "Claude Code";
    var need = s.pc === "mac" ? "You also need macOS 15 or newer, and Node.js. Both are free." : "You also need Node.js. It’s free, and your agent can help you install it.";
    var back = '<button type="button" class="sc-link" data-track="change-answer" data-back>Change my answer</button>', h, p;

    if (s.pc === "intel" || s.pc === "old" || s.mem === "no") {
      p = s.mem === "no"
        ? "<p>The film is drawn on your own computer. That takes at least 8 GB of memory and 6 GB of free space, and yours doesn’t have both.</p><p>If it’s only the space, clear 6 GB and you’re ready. If it’s the memory, don’t buy it for this computer.</p>"
        : s.pc === "intel"
          ? "<p>The film is drawn on your own computer, and the skill needs a Mac with an M1 chip or newer. An older Intel Mac can’t run it.</p>"
          : "<p>The film is drawn on your own computer, and the skill is made for two kinds: a Mac with an M1 chip or newer, or a PC with Windows 11.</p>";
      return '<h3 tabindex="-1">Don’t buy this yet.</h3>' + p +
        "<p><b>The scene is still yours.</b> Film it with your phone, or give the words to a friend who edits.</p>" + send(phone ? "Send my scene to myself" : "Copy the link to my scene", true) +
        '<button type="button" class="sc-link" data-track="another-computer" data-repick>I can use a different computer</button>';
    }
    if (s.pc === "later") {
      return '<h3 tabindex="-1">Check your computer first.</h3><p>The film is drawn on your own computer, so it needs one of these:</p>' +
        "<ul><li>A Mac with an M1 chip or newer, on macOS 15 or newer</li><li>A PC with Windows 11</li></ul><p>Either one needs 8 GB of memory, 6 GB free, and Claude Code or Codex.</p>" +
        (phone ? "<p>Send your scene to that computer. Open it there and check again.</p>" + send("Send my scene to my computer", true) : "") +
        '<button type="button" class="sc-link" data-track="ive-checked" data-repick>I’ve checked. Ask me again</button>';
    }
    if (s.agent === "none") {
      h = "Your " + it + " can make this. Get one thing first.";
      p = '<p>The skill works inside <a data-track="get-claude-code" href="https://claude.com/product/claude-code" target="_blank" rel="noopener">Claude Code</a> or <a data-track="get-codex" href="https://openai.com/codex/" target="_blank" rel="noopener">Codex</a>. They’re AI agents that work on your computer, so the normal Claude or ChatGPT chat isn’t enough.</p><p>Both have their own pricing, so look at that before you buy this.</p>';
    } else if (s.agent === "unsure") {
      h = "Your " + it + " can make this. Check one thing first.";
      p = '<p>The skill works inside <a data-track="get-claude-code" href="https://claude.com/product/claude-code" target="_blank" rel="noopener">Claude Code</a> or <a data-track="get-codex" href="https://openai.com/codex/" target="_blank" rel="noopener">Codex</a>. If an AI makes and changes files on your computer, it’s probably one of those. If you only chat with Claude or ChatGPT in a browser, you don’t have it yet.</p>';
    } else {
      h = "Your " + it + " can make this.";
      p = "<p>Open " + agent + " and give the skill your app’s link. It builds the film right there on your computer, and you say yes at each step.</p>";
    }
    p += '<p class="lf-small">' + need + "</p>";
    return '<h3 tabindex="-1">' + h + "</h3>" + p + buyLink(s.agent === "none" || s.agent === "unsure" ? "ghost" : "", "buy-after-check") + back;
  }

  function show(s, tapped) {
    var before = state, sameScene = before.view === "scene" && s.view === "scene" && before.key === s.key, box = $("[data-ask]"), to;
    state = s;
    all("[data-view]", function (v) { v.hidden = v.dataset.view !== s.view; });
    all("[data-restart]", function (b) { if (b.closest("header")) b.hidden = s.view === "q1"; });
    $("[data-still]").hidden = s.view !== "q1" && s.view !== "q2"; $("[data-clip]").hidden = s.view !== "scene"; reel.hidden = s.view !== "new";
    body.dataset.at = s.view;
    if (s.view !== "new") film.pause();
    if (s.view !== "scene") { hush(); rewind(); }

    if (s.view === "q2") $("[data-moments]").innerHTML = S.groups[s.group].map(function (k) { return '<button type="button" data-track="moment-' + k + '" data-go="' + k + '">' + S.all[k].ask + "</button>"; }).join("");
    if (s.view === "scene") {
      var c = S.all[s.key], no = s.pc === "intel" || s.pc === "old" || s.mem === "no";
      if (!sameScene) {
        $("[data-scene-name]").textContent = ": " + c.ask.toLowerCase();
        lineBox.innerHTML = c.line.split(" ").map(function (w) { return "<span>" + w + "</span>"; }).join(" ");
        $("[data-open]").textContent = c.open; $("[data-trick]").textContent = c.trick;
        $("[data-shots]").innerHTML = c.shots.map(function (t) { return "<li>" + t + "</li>"; }).join("");
        hush(); said = c.said; voice.src = "/media/scene/say-" + s.key + ".mp3"; voice.preload = "auto";
        load(s.key);
      }
      box.hidden = !s.check; $("[data-check]").hidden = !!s.check;
      box.innerHTML = !s.check ? "" : ends(s) ? '<div class="sc-end">' + ending(s) + "</div>" : ask(s);
      /* Their computer can't run it: don't leave a buy button next to that answer */
      $("[data-offer] [data-buybox]").hidden = no; $("[data-phone-only]").hidden = !phone || no || s.pc === "later";
      if (tapped) count("shown");
    }
    if (tapped && s.view === "new") count("finished");
    clearInterval(clock); if (!over) clock = setInterval(tick, 1000);
    tick(); watchBuy(s);

    /* Put the next thing in front of them */
    if (sameScene) {
      if (!tapped) return;
      to = s.check ? $("[tabindex]", box) : $("[data-check]");
      to.focus({ preventScroll: true }); (s.check ? $(".sc-need") : to).scrollIntoView({ block: s.check ? "start" : "center", behavior: calm ? "auto" : "smooth" });
    } else if (tapped) { $("h2", $('[data-view="' + s.view + '"]')).focus({ preventScroll: true }); scrollTo({ top: 0, behavior: "instant" }); }
  }

  /* The buy bar: only once they've reached the offer, and never while a buy button is already on screen,
     a question is open (it would cover the last answers) or their computer can't run it.
     Reaching the offer is also what "finished" counts. */
  var bar = $("[data-bar]"), seen = [], wants = false;
  function lift(up) { bar.classList.toggle("is-up", up); bar.inert = !up; }
  function watchBuy(s) {
    var reached = false, showing = new Set(), asking = !!$("[data-ask]:not([hidden]) .sc-picks");
    seen.forEach(function (o) { o.disconnect(); }); seen = [];
    wants = s.view === "scene" && s.pc !== "intel" && s.pc !== "old" && s.mem !== "no";
    body.classList.toggle("has-bar", wants); lift(false);
    if (s.view !== "scene") return;
    function decide() { lift(wants && reached && !asking && !showing.size); }
    /* The tall margin makes "scrolled past" count as reached, so a fast flick or a jump back to the top is never missed. */
    seen[0] = new IntersectionObserver(function (list) {
      reached = list[list.length - 1].isIntersecting;
      if (reached) count("finished");
      decide();
    }, { rootMargin: "100000px 0px 0px 0px" });
    seen[1] = new IntersectionObserver(function (list) {
      list.forEach(function (e) { showing[e.isIntersecting ? "add" : "delete"](e.target); });
      decide();
    });
    seen[0].observe($("[data-offer] h2"));
    all("a[data-buy]", function (a) { seen[1].observe(a); }, $("[data-offer]"));
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button"), d = b && b.dataset, s;
    if (!b) return;
    if (d.go) return go(d.go === "new" ? { view: "new" } : S.groups[d.go] ? { view: "q2", group: d.go } : { view: "scene", key: d.go });
    if ("restart" in d) return go({ view: "q1" });
    if ("otherMoment" in d) return go({ view: "q2", group: groupOf(state.key) });
    if ("check" in d || "repick" in d) return go({ view: "scene", key: state.key, check: true });
    if ("mine" in d) return $("[data-offer]").scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
    if ("back" in d) {
      s = Object.assign({}, state);
      if (s.view === "q2") return go({ view: "q1" });
      if (s.agent) delete s.agent; else if (s.mem) delete s.mem; else delete s.pc;
      return go(s);
    }
    if (d.pick === "?") {
      var how = $("[data-how]"), step = how.dataset.how, open = how.hidden;
      how.innerHTML = (step === "pc" ? HOW.pc + '<button type="button" class="sc-link" data-track="pc-cant-check" data-pick="later">I can’t check right now</button>' : HOW[state.pc]);
      how.hidden = !open; b.setAttribute("aria-expanded", open);
      if (open) how.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
      return;
    }
    if (d.pick) {
      s = Object.assign({}, state);
      s[!s.pc ? "pc" : !s.mem ? "mem" : "agent"] = d.pick;
      return go(s);
    }
    if ("send" in d) return share(b);
    if ("jump" in d) { up(); return play(film, reel, +d.jump); }
    if (b.closest("[data-film]")) { mine.hidden = true; play(shown, clip); return; }
    if (b.closest("[data-reel]")) { up(); play(film, reel); }
  });

  /* Send my scene to my computer: the phone's own share sheet, or copy the link */
  function share(b) {
    var words = b.textContent, url = location.origin + "/launch-film/scene#" + write(state);
    var tell = function (t) { b.textContent = t; setTimeout(function () { b.textContent = words; }, 2600); };
    var link = function () {
      var no = function () { tell("Copy the address at the top of this page"); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { tell(phone ? "Link copied. Send it to yourself." : "Link copied."); }, no); else no();
    };
    if (!phone || !navigator.share) return link();
    navigator.share({ title: "My first scene", url: url }).catch(function (e) { if (e.name !== "AbortError") link(); });
  }

  /* On a phone, lift the film to the top so its note is on screen under it */
  function up() { if (matchMedia("(max-width: 899px)").matches) reel.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" }); }
  function play(v, box, at) {
    if (at !== undefined) { if (v.readyState) v.currentTime = at; else v.addEventListener("loadedmetadata", function () { v.currentTime = at; }, { once: true }); }
    v.controls = true; box.classList.add("is-playing");
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }

  /* Notes on our own film. Times and words are from the film's captions. */
  var NOTES = [
    [0, "It opens on the strangest thing.", "A blade cuts the island out of the screen. No hello, no logo, no app name.", "Cut your intro. Start where something goes wrong."],
    [3, "It’s on your side.", "“We all went, ooh, an island.” The film laughs at everyone, itself included.", "Say “we” before you say “you”."],
    [6, "You find out if it’s about you.", "New Mac, nearly three grand. “And your Mac? Your Mac just got the hole.”", "Put the problem in one short line, before ten seconds."],
    [11, "Boring things get bodies.", "Too many apps is hard to film. So they turn into fridge magnets, then little characters with faces.", "Give the problem a shape you can pick up."],
    [23.500, "An old word comes back.", "“Then it hit me. It’s an island.” The laptop tips, they all slide off, and we’re on an actual island.", "Plant a word in your first line. Use it again later."],
    [30, "Now you hear the name.", "Thirty seconds in. Until here it was a story, not an advert.", "Hold your app’s name back until people want it."],
    [32, "Every feature starts with you.", "“You know when you copy something, then copy something else, and the first one’s just gone?”", "Show the annoying moment first, then the fix."],
    [47, "It admits what it can’t do.", "You quit the wrong app and one shortcut brings it back. “Doesn’t work on texts. I checked.”", "One honest joke makes the rest easier to believe."],
    [57, "The idea keeps going.", "“Every island needs a way off.” That’s how it shows sending a file to a PC.", "Pick one idea and let it carry the whole film."],
    [75, "The price comes last.", "Two laptops, one shot. $2,899, or free on the Mac you already have.", "Put your price next to the bigger one."],
    [81, "One thing to do.", "Name, link, one word to comment. Then it ends.", "Ask for one thing only."]
  ];
  var notes = $("[data-notes]"), on = -1;
  notes.innerHTML = NOTES.map(function (n, i) { var m = Math.floor(n[0]); return '<li><button type="button" data-track="note-' + (i + 1) + '" data-jump="' + n[0] + '" aria-label="Play from ' + m + ' seconds"><svg aria-hidden="true"><use href="#play"/></svg>' + Math.floor(m / 60) + ":" + (m % 60 < 10 ? "0" : "") + (m % 60) + "</button><h3>" + n[1] + "</h3><p>" + n[2] + '</p><p class="sc-steal"><b>Steal this:</b> ' + n[3] + "</p></li>"; }).join("");
  film.addEventListener("timeupdate", function () {
    var i = NOTES.length - 1, li;
    while (i > 0 && film.currentTime < NOTES[i][0] - 0.05) i--;
    if (i === on) return;
    on = i;
    [].forEach.call(notes.children, function (e, n) { e.classList.toggle("is-on", n === i); });
    li = notes.children[i];
    if (notes.scrollWidth > notes.clientWidth + 4) notes.scrollTo({ left: li.offsetLeft - notes.firstChild.offsetLeft, behavior: calm ? "auto" : "smooth" });
  });
  film.addEventListener("ended", function () { film.controls = false; reel.classList.remove("is-playing"); film.load(); });

  all("[data-buybox]", function (e) { e.innerHTML = buyBox(e.dataset.buybox); });
  addEventListener("popstate", function () { show(read(), false); });
  addEventListener("pageshow", tick);
  show(read(), false);
  document.documentElement.classList.remove("sc-wait");
})();

(function () {
  "use strict";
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
    v.addEventListener("playing", function () { if (v.muted && !v.controls && say) { box.classList.add("is-quiet"); say.textContent = "Tap for sound"; } });
    v.addEventListener("click", function () { if (box.classList.contains("is-quiet")) start(); });
    new IntersectionObserver(function (e) { near = e[0].isIntersecting; hush(); }, { threshold: 0.2 }).observe(box);
  });

  /* The form opens an email with everything written. If the mail app does not open, the text is shown to copy. */
  var form = document.querySelector("[data-form]"), copy = document.querySelector("[data-copy]");
  if (!form) return;
  function text(d) {
    return "Hi Eric,\n\nI'd like a launch film.\n\nProduct: " + d.get("link") + "\nFilm: " + d.get("package") + "\nLaunch date: " + d.get("date") + "\nWho it's for: " + d.get("who") + "\nReply to: " + d.get("email") + "\n\nThanks";
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = new FormData(form), body = text(d);
    var href = "mailto:hello@usereelsmith.com?subject=" + encodeURIComponent("Launch film: " + d.get("package")) + "&body=" + encodeURIComponent(body);
    if (window.stat) window.stat("/brands-form-sent", true);
    location.href = href;
    copy.hidden = false; copy.querySelector("textarea").value = body;
  });
  copy.querySelector("[data-copy-btn]").addEventListener("click", function () {
    var t = copy.querySelector("textarea"), b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).then(function () { b.textContent = "Copied"; }, function () { t.select(); document.execCommand("copy"); b.textContent = "Copied"; });
  });
})();

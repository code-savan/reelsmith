/* Visitor counts (Vercel Web Analytics, no cookies). The free plan has no custom events,
   so a click on a buy button is sent as a view of a made-up page called /buy-button-clicked. */
(function () {
  "use strict";
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  var hit = function (e) {
    if (e.type === "auxclick" && e.button !== 1) return;
    var a = e.target.closest && e.target.closest('a[href*="whop.com/checkout"]');
    if (a) window.va("pageview", { path: "/buy-button-clicked", route: "/buy-button-clicked" });
  };
  document.addEventListener("click", hit, true);
  document.addEventListener("auxclick", hit, true);
})();

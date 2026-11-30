// Sections at the end of a page are often too short for their heading to be
// scrolled to the top of the window. The theme only marks a section as the one
// being read once its heading reaches the top, so in the sidebar the mark stays
// on the previous section. When the page is scrolled to the bottom, mark instead
// the section of the clicked link (URL hash) if its heading is visible, or else
// the last section.
(function () {
  var ACTIVE = "md-nav__link--active", PASSED = "md-nav__link--passed";

  function tocLinks() {
    return Array.prototype.slice.call(
      document.querySelectorAll('[data-md-component="toc"] a.md-nav__link[href^="#"]'));
  }

  function fix() {
    var links = tocLinks();
    if (!links.length) return;
    var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (!atBottom) return;   // elsewhere, the theme's own tracking is right

    var target = null;
    if (location.hash) {
      var heading = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      var link = links.filter(function (a) { return a.getAttribute("href") === location.hash; })[0];
      if (heading && link) {
        var top = heading.getBoundingClientRect().top;
        if (top >= 0 && top < window.innerHeight) target = link;
      }
    }
    if (!target) target = links[links.length - 1];

    var i = links.indexOf(target);
    links.forEach(function (a, k) {
      a.classList.toggle(ACTIVE, k === i);
      a.classList.toggle(PASSED, k <= i);
    });
  }

  // Run after the theme has updated the sidebar for this scroll position.
  function later() { setTimeout(fix, 100); }
  window.addEventListener("scroll", later, { passive: true });
  window.addEventListener("hashchange", later);
  window.addEventListener("resize", later);
  window.addEventListener("load", function () {
    later();
    // The theme can also update the sidebar without a scroll event: apply the
    // fix again after each of its changes. fix() only changes classes that
    // differ, so this does not loop.
    var toc = document.querySelector('[data-md-component="toc"]');
    if (toc && window.MutationObserver)
      new MutationObserver(fix).observe(toc, { subtree: true, attributes: true, attributeFilter: ["class"] });
  });
})();

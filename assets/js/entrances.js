/* BTC homepage: blocks fade up as they scroll into view.
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working.

   Any element with data-rise starts hidden (see css/14-motion.css) and gets .in when it
   scrolls into view. This file loads before the sections, and some sections build their
   blocks later (the calendar, for example), so new data-rise elements are picked up too. */
BTC.section('entrances', () => {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), matchMedia('(max-width:860px), (hover:none) and (pointer:coarse)').matches
    ? {threshold: 0, rootMargin: '0px 0px -4% 0px'}   // phones/tablets: a tall block shows as soon as its top appears (v14)
    : {threshold: .12, rootMargin: '0px 0px -6% 0px'}); // desktop: unchanged (locked)

  const watched = new WeakSet();
  function scan() {
    document.querySelectorAll('[data-rise]:not(.in)').forEach(el => {
      if (!watched.has(el)) { watched.add(el); io.observe(el); }
    });
  }

  scan();                                               // blocks already in the page
  document.addEventListener('DOMContentLoaded', scan);  // blocks built by the section files
  let queued = false;                                    // blocks added any time later
  new MutationObserver(() => {
    if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; scan(); }); }
  }).observe(document.body, {childList: true, subtree: true});

  BTC.entrances = true; // the head script checks this before its no-JS fallback
});

/* BTC site: course page. The follow bar appears once the hero is out of view and hides near the enquiry form;
   the contents list marks the part being read.
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working. */
BTC.section('course', () => {
  const hero = document.getElementById('course-top');
  const bar = document.getElementById('cpBar');
  const form = document.getElementById('enquire');
  if (!hero || !bar) return;

  let heroGone = false, formNear = false;
  const show = () => bar.classList.toggle('on', heroGone && !formNear);
  new IntersectionObserver(([e]) => { heroGone = !e.isIntersecting; show(); }, {threshold: 0}).observe(hero);
  if (form) new IntersectionObserver(([e]) => { formNear = e.isIntersecting; show(); }, {threshold: 0}).observe(form);

  const links = [...document.querySelectorAll('.cp-toc a')];
  const blocks = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (!blocks.length) return;
  const mark = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
    });
  }, {rootMargin: '-30% 0px -60% 0px'});
  blocks.forEach(b => mark.observe(b));
});

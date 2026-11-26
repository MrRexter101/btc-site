/* BTC site: header hide/show, menu highlight and phone bar. (The section panel lives in rail.js.)
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working.
   Works on every page: the rail and the section-by-section menu highlight only run where the page has them. */
BTC.section('header-scroll', () => {
  const bar = document.getElementById('topbar');
  const peek = document.getElementById('navpeek');
  const mbar = document.getElementById('mbar');
  const enquire = document.getElementById('enquire');           // pages with the enquiry form
  if (!bar) return;


  // homepage: the menu underline follows the section in view. Inner pages: the build marks the current page.
  const spyLinks = [...document.querySelectorAll('#mainnav [data-spy]')];
  const spySecs = document.body.dataset.page === 'home'
    ? ['top', 'why', 'courses', 'visits', 'week', 'soon', 'gallery', 'partners', 'reviews', 'faq', 'enquire'].map(id => document.getElementById(id)).filter(Boolean)
    : [];

  function spy() {
    if (!spySecs.length) return;
    let at = spySecs[0];
    spySecs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) at = s; });
    spyLinks.forEach(a => a.dataset.spy === at.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  }

  let last = scrollY, busy = false;
  function update() {
    busy = false;
    spy();
    const y = scrollY, dy = y - last;
    bar.classList.toggle('scrolled', y > 10);
    if (Math.abs(dy) > 8) {
      const down = dy > 0, megaOpen = document.querySelector('.mega.open');
      if (down && y > 260 && !megaOpen && !bar.dataset.peek) bar.classList.add('hide');
      if (y < 120) { bar.classList.remove('hide'); delete bar.dataset.peek; }
      if (bar.dataset.peek && down && y - (+bar.dataset.peek) > 240) { bar.classList.add('hide'); delete bar.dataset.peek; }
      if (peek) peek.classList.toggle('show', bar.classList.contains('hide'));
      if (mbar) {
        const r = enquire ? enquire.getBoundingClientRect() : null;
        const nearForm = r ? r.top < innerHeight && r.bottom > 0 : false;
        mbar.classList.toggle('hide', (down && y > 200) || nearForm);
      }
      last = y;
    }
  }

  spy();
  if (peek) peek.addEventListener('click', () => {
    bar.classList.remove('hide');
    bar.dataset.peek = String(scrollY);
    peek.classList.remove('show');
    bar.querySelector('a,button').focus({preventScroll: true});
  });
  addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(update); } }, {passive: true});
});

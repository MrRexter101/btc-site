/* BTC site: "you are here" panel on the right edge (wide screens only).
   Built from the page's sections: any element with data-rail="Label" (homepage), or else every
   main section that has a heading (inner pages). Shows the current section's name and a dot per
   section; hover a dot to see its name, click to jump. Needs 3 or more sections, else it stays off.
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working. */
BTC.section('rail', () => {
  // every main section that has a name (data-rail) or a heading; the homepage hero also carries data-rail
  const secs = [...document.querySelectorAll('header[data-rail], main > section')].filter(s => s.dataset.rail || s.querySelector('h1,h2'));
  if (secs.length < 3) return;

  const label = s => s.dataset.rail || (s.querySelector('h1,h2').textContent || '').trim().replace(/\s+/g, ' ').slice(0, 26);
  secs.forEach((s, i) => { if (!s.id) s.id = 'part-' + (i + 1); });

  const nav = document.createElement('nav');
  nav.className = 'rail';
  nav.id = 'rail';
  nav.setAttribute('aria-label', 'Sections on this page');
  nav.innerHTML = '<div class="rail-card"><ol>' + secs.map((s, i) =>
    `<li><a href="#${s.id}" data-track="rail-${i + 1}" aria-label="${esc(label(s))}"><span aria-hidden="true">${esc(label(s))}</span><i aria-hidden="true"></i></a></li>`).join('') +
    '</ol><p class="rail-now" aria-live="polite"><b></b><em></em></p></div>';
  nav.hidden = true;
  document.body.appendChild(nav);

  const links = [...nav.querySelectorAll('a')];
  const nowN = nav.querySelector('.rail-now b'), nowT = nav.querySelector('.rail-now em');
  const pad = n => String(n).padStart(2, '0');
  let cur = -2, busy = false;

  function update() {
    busy = false;
    // out of the way ([hidden]) at the top of the page; fades in once the visitor scrolls
    const show = scrollY > innerHeight * .5;
    if (show && nav.hidden) { nav.hidden = false; requestAnimationFrame(() => nav.classList.add('show')); }
    else if (!show && !nav.hidden) { nav.classList.remove('show'); nav.hidden = true; }
    let at = 0;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .45) at = i; });
    if (at === cur) return;
    cur = at;
    links.forEach((a, i) => i === at ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    nowN.textContent = `${pad(at + 1)}/${pad(secs.length)}`;
    nowT.textContent = label(secs[at]);
  }
  update();
  addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(update); } }, {passive: true});
  addEventListener('resize', update);
});

/* BTC homepage: gallery cards and the shared story panel (window.Story).
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working. */
BTC.section('gallery', () => {
/* gallery (agent) */
/* Gallery: story cards that expand into a detail panel (FLIP-style clip-path reveal). */
// SAMPLE DATA: replace from the WordPress blog (photo, title, dates, stats, text, post URL). Numbers and dates are samples.
const GL_STORIES = (window.BTC_HOME && BTC_HOME.gallery && BTC_HOME.gallery.length) ? BTC_HOME.gallery : [ // real stories from home-content.js, else these samples
  {src:'/btc-site/assets/img/site-visit.jpg', alt:'Engineers in hard hats on a site visit', title:'Site visit', subtitle:'Engineering programme', date:'August 2025', place:'Bangkok', stats:[['12','People'],['5 days','Length'],['Nepal','From']],
   body:['An engineering group spent a day on a live construction site, walking the works with the site team and asking how plans change once the first concrete is poured.','Back in class the next morning they compared what they saw with their own project reviews and left with a checklist to take home.'], url:'blog/site-visit-engineering-2025.html'},
  {src:'/btc-site/assets/img/nesdc-visit.jpg', alt:"Participants at Thailand's planning council", title:'Study visit', subtitle:'NESDC, September 2025', date:'September 2025', place:'Bangkok', stats:[['18','People'],['5 days','Length'],['Nepal','From']],
   body:['The delegation met officers at the national planning council and heard how five-year plans are drafted, costed and reviewed.','Most of the session was questions. The group asked for the review templates, and we sent them the same week.'], url:'blog/study-visit-nesdc-2025.html'},
  {src:'/btc-site/assets/img/workshop.jpg', alt:'Hands-on exercise with puzzle pieces', title:'Team exercise', subtitle:'Day two of the course', date:'October 2025', place:'Bangkok', stats:[['9','People'],['5 days','Length'],['Bangladesh','From']],
   body:['A short puzzle exercise on day two shows how a team shares information under time pressure, and where it breaks down.','Participants rebuilt their own handover process straight afterward, while the lesson was still fresh.'], url:'blog/team-exercise-day-two.html'},
  {src:'/btc-site/assets/img/seminar-hall.jpg', alt:'A large seminar room', title:'Banking session', subtitle:'Delegation seminar', date:'June 2025', place:'Bangkok', stats:[['24','People'],['4 days','Length'],['Ethiopia','From']],
   body:['A banking delegation spent four days on payments, supervision and risk, with Thai practitioners presenting their own cases.','Each afternoon ended with an open round of questions, which the group said was the most useful part.'], url:'blog/banking-delegation-session.html'},
  {src:'/btc-site/assets/img/group-outdoor.jpg', alt:'A delegation in traditional dress', title:'Last day', subtitle:'Delegation in Bangkok', date:'July 2025', place:'Bangkok', stats:[['15','People'],['5 days','Length'],['Bhutan','From']],
   body:['On the final day the group dressed in traditional clothes for a photo before the certificate ceremony.','They said the week gave them time to think away from the office, and they plan to return with a second team.'], url:'blog/delegation-last-day.html'},
  {src:'/btc-site/assets/img/bangkok-dusk.jpg', alt:'Bangkok skyline along the river at dusk', title:'Evenings in Bangkok', subtitle:'A short walk from class', date:'November 2025', place:'Bangkok', stats:[['10 min','Walk'],['5 days','Length'],['Any','From']],
   body:['Most participants stay within walking distance of the training center, so evenings by the river are easy to plan.','We share a short list of places to eat and walk, chosen by our own staff.'], url:'blog/evenings-in-bangkok.html'}
];
(() => {
  const $ = id => document.getElementById(id), grid = $('gl-grid'), panel = $('gl-panel'), scrim = $('gl-scrim'), photo = panel.querySelector('.gl-p-photo');
  document.body.append(scrim, panel); // fixed layers live on body so no section transform can move them
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  grid.innerHTML = GL_STORIES.map((s, i) => `<article class="gl-card" data-i="${i}"><img src="${esc(s.src)}" alt="${esc(s.alt)}" width="1800" height="1350" loading="lazy"><div class="gl-over"><div><h3>${esc(s.title)}</h3><p>${esc(s.subtitle)}</p></div><button class="gl-pill" type="button" aria-haspopup="dialog" aria-label="Read story: ${esc(s.title)}">Read story</button></div></article>`).join('');
  let from = null, trigger = null, anim = null, pending = null; // pending = cleanup of a close still animating
  const EASE_OPEN = 'cubic-bezier(.32,.72,0,1)', EASE_CLOSE = 'cubic-bezier(.4,0,.2,1)';
  // start frame: the panel is scaled and clipped so its photo sits exactly over the card it came from
  function startFrame(el) {
    const R = panel.getBoundingClientRect(), P = photo.getBoundingClientRect(), C = el.getBoundingClientRect();
    const k = Math.max(C.width / P.width, C.height / P.height), w = C.width / k, h = C.height / k;
    const l = P.left - R.left + (P.width - w) / 2, t = P.top - R.top + (P.height - h) / 2;
    return {transform: `translate(${C.left - R.left - k * l}px,${C.top - R.top - k * t}px) scale(${k})`,
      clipPath: `inset(${t}px ${Math.max(0, R.width - l - w)}px ${Math.max(0, R.height - t - h)}px ${l}px round ${20 / k}px)`};
  }
  const END = {transform: 'none', clipPath: 'inset(0px 0px 0px 0px round 24px)'};
  function open(s, el, btn) {
    if (from) return;
    if (anim) { anim.cancel(); anim = null; }
    if (pending) { const p = pending; pending = null; p(); }
    from = el; trigger = btn || el;
    $('gl-p-img').src = s.src; $('gl-p-img').alt = s.alt || '';
    $('gl-p-title').textContent = s.title; $('gl-p-sub').textContent = s.subtitle || '';
    $('gl-p-by').textContent = [s.date, s.place].filter(Boolean).join(' · ');
    $('gl-p-stats').innerHTML = (s.stats || []).map(([v, l]) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('');
    $('gl-p-copy').innerHTML = (s.body || []).map(t => `<p>${esc(t)}</p>`).join('');
    $('gl-p-more').href = s.url || '#';
    scrim.hidden = panel.hidden = false; panel.scrollTop = 0;
    document.documentElement.style.overflow = 'hidden';
    if (el.classList.contains('gl-card')) { el.classList.add('is-active'); grid.classList.add('is-open'); }
    void scrim.offsetWidth; scrim.classList.add('on'); panel.classList.add('on');
    if (!reduce) { anim = panel.animate([startFrame(el), END], {duration: 560, easing: EASE_OPEN}); anim.onfinish = () => { anim = null; more(); }; }
    more();
    $('gl-close').focus({preventScroll: true});
  }
  function close() {
    if (!from) return;
    const el = from; from = null; scrim.classList.remove('on');
    const done = () => { pending = null; panel.hidden = scrim.hidden = true; panel.classList.remove('on'); el.classList.remove('is-active'); grid.classList.remove('is-open'); document.documentElement.style.overflow = ''; trigger && trigger.focus({preventScroll: true}); };
    if (reduce) return done();
    if (anim) anim.cancel();
    pending = done;
    panel.scrollTop = 0;
    anim = panel.animate([END, startFrame(el)], {duration: 420, easing: EASE_CLOSE, fill: 'forwards'});
    anim.onfinish = () => { const a = anim; if (pending) done(); a && a.cancel(); anim = null; };
  }
  // bottom fade only while there is more text below
  function more() { panel.classList.toggle('more', panel.scrollHeight - panel.scrollTop - panel.clientHeight > 4); }
  panel.addEventListener('scroll', more, {passive: true});
  addEventListener('resize', () => { if (from) more(); });
  window.Story = {open, close};
  grid.addEventListener('click', e => { const c = e.target.closest('.gl-card'); if (c) open(GL_STORIES[c.dataset.i], c, c.querySelector('.gl-pill')); });
  $('gl-close').addEventListener('click', close);
  scrim.addEventListener('click', close);
  document.addEventListener('keydown', e => {
    if (!from) return;
    if (e.key === 'Escape') return close();
    if (e.key === 'Tab') { // keep focus inside the open panel
      const f = [...panel.querySelectorAll('button,a[href]')], a = document.activeElement;
      if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
})();
});

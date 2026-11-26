/* BTC homepage: study visits: delegation pass and visit stories.
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working. */
BTC.section('visits', () => {
/* visits */
/* Study visits: delegation pass. Edit SV_CONFIG (admin data); everything else reads from it. */
const SV_CONFIG = {
  photo: {
    src: '/btc-site/assets/img/ctb/visit-scg.jpg',
    alt: 'A delegation on a study visit at SCG Experience, Bangkok',
    caption: 'A delegation at SCG Experience, Bangkok.'
  },
  to: 'Bangkok',
  rotateMs: 3200,
  // Sample origins. Staff can add or remove cities; first one is shown when motion is off.
  origins: ['Your ministry', 'Kathmandu', 'Nairobi', 'Thimphu', 'Dhaka'],
  // [title, line, story]. Story opens in the shared story panel (window.Story). SAMPLE stories, numbers and links: replace from the blog.
  items: (window.BTC_HOME && BTC_HOME.visits && BTC_HOME.visits.length) ? BTC_HOME.visits : [ // real stories from home-content.js, else these samples
    ['Ministries and national councils', 'Briefings with the officials who run the programmes.',
      {src:'/btc-site/assets/img/nesdc-visit.jpg', alt:"Delegation at Thailand's national planning council", title:'Ministries and national councils', subtitle:'NESDC briefing, September 2025', date:'September 2025', place:'Bangkok', stats:[['18','People'],['1 day','Visit'],['Nepal','From']],
       body:['The delegation spent a morning with planning officers at the national council, who walked through how a five-year plan is drafted, costed and checked each year.','We arrange the letters, the agenda and the questions in advance, so the hosts can prepare answers that fit your own ministry.'], url:'blog/study-visit-ministries.html'}],
    ['Plants, utilities and project sites', 'Field days for engineering, water, energy and agriculture groups.',
      {src:'/btc-site/assets/img/site-visit.jpg', alt:'Engineers in hard hats on a site visit', title:'Plants, utilities and project sites', subtitle:'Engineering field day', date:'August 2025', place:'Bangkok', stats:[['12','People'],['1 day','Visit'],['Bhutan','From']],
       body:['Engineering groups walk a live site with the project team: safety briefing, the works, then an hour of questions with the site manager.','Water, energy and agriculture groups can visit treatment plants, utilities and research stations near Bangkok.'], url:'blog/site-visit-engineering.html'}],
    ['Built around your course', 'Add a visit day to any course, or run a full delegation programme.',
      {src:'/btc-site/assets/img/group-outdoor.jpg', alt:'A delegation in traditional dress in Bangkok', title:'Built around your course', subtitle:'A course week with a visit day', date:'Any month', place:'Bangkok', stats:[['5 days','Course'],['1 to 2','Visit days'],['5+','Group size']],
       body:['Most groups add one visit day to a five-day course, matched to the course topic. Larger delegations can run a full programme of visits with a short course around it.','Tell us your topic and dates and we suggest hosts, then confirm them before you book flights.'], url:'blog/plan-a-study-visit.html'}]
  ]
};
(function () {
  const root = document.getElementById('visits');
  if (!root) return;
  const C = SV_CONFIG, $ = s => root.querySelector(s);
  const img = $('.sv-img'), from = $('.sv-from');
  img.src = C.photo.src; img.alt = C.photo.alt; $('.sv-cap').textContent = C.photo.caption;
  $('.sv-to b').textContent = C.to;
  from.textContent = C.origins[0];
  const list = $('.sv-list');
  list.textContent = '';
  C.items.forEach(([t, d, story]) => {
    const li = document.createElement('li'), i = document.createElement('i'), w = document.createElement('div'),
      b = document.createElement('b'), s = document.createElement('span');
    i.setAttribute('aria-hidden', 'true'); b.textContent = t; s.textContent = d;
    w.append(b, s); li.append(i, w);
    if (story) {
      const more = document.createElement('em'), hit = document.createElement('button');
      more.className = 'sv-more'; more.textContent = 'Read the story'; more.setAttribute('aria-hidden', 'true'); w.append(more);
      hit.type = 'button'; hit.className = 'sv-hit'; hit.setAttribute('aria-haspopup', 'dialog'); hit.setAttribute('aria-label', 'Read the story: ' + t);
      hit.addEventListener('click', () => window.Story && window.Story.open(story, li, hit));
      li.append(hit);
    }
    list.append(li);
  });

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = false, held = false, n = 0, timer = 0;

  // rotate the "from" city with a short fade and lift
  function swap() {
    if (!visible || held || C.origins.length < 2) return;
    n = (n + 1) % C.origins.length;
    from.animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'translateY(-40%)', filter: 'blur(3px)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' })
      .finished.then(() => {
        from.textContent = C.origins[n];
        from.animate([{ opacity: 0, transform: 'translateY(40%)', filter: 'blur(3px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 420, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'both' });
      }).catch(() => {});
  }
  const stop = () => { clearInterval(timer); timer = 0; };
  const go = () => { if (!timer && !reduce) timer = setInterval(swap, C.rotateMs); };

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    root.classList.toggle('sv-on', visible && !reduce);
    visible ? go() : stop();
  }, { threshold: 0.15 }).observe(root);

  // keep the city still while someone reads or focuses the pass
  const pass = $('.sv-pass');
  ['mouseenter', 'focusin'].forEach(t => pass.addEventListener(t, () => { held = true; }));
  ['mouseleave', 'focusout'].forEach(t => pass.addEventListener(t, () => { held = false; }));

  // pointer tilt, desktop only, max 4 degrees
  if (!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const stage = $('.sv-stage');
    let raf = 0, rx = 0, ry = 0;
    const paint = () => { raf = 0; pass.style.setProperty('--rx', rx.toFixed(2) + 'deg'); pass.style.setProperty('--ry', ry.toFixed(2) + 'deg'); };
    stage.addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect();
      ry = ((e.clientX - r.left) / r.width - .5) * 8;
      rx = -((e.clientY - r.top) / r.height - .5) * 8;
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
    stage.addEventListener('pointerleave', () => { rx = ry = 0; if (!raf) raf = requestAnimationFrame(paint); });
  }
})();
});

/* BTC site: phone/tablet bottom tab bar (v14, 30 Nov 2026). Markup: partials/tabbar.html, styles: css/mobile/32-tabbar.css
   and 33-menu-sheet.css. Only does anything on screens 860px and under; desktop never shows the bar.
   - The navy dot marks the current page (Home, Courses, Events; every other page lives under Menu).
   - Tapping a tab slides the dot there first, then opens the page (a short 160ms head start for the movement).
   - On phones/tablets: Courses opens the course-fields sheet, More opens the other pages (About, Gallery, Blog, FAQs,
     Contact, Enquire), Chat opens the chat options (js/chat.js listens to #tbChat). Sheets sit above the bar.
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working. */
BTC.section('tabbar', () => {
  const bar = document.getElementById('tabbar');
  if (!bar) return;
  const MQ = matchMedia('(max-width:860px)');
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const items = [...bar.querySelectorAll('.tb-item')];
  const tab = name => bar.querySelector(`[data-tab="${name}"]`);
  const chat = tab('chat'), menu = tab('menu');
  const scrim = document.getElementById('tbScrim');

  // which tab is "this page"; hrefs come from the links themselves, so the GitHub review copy (/btc-site/...) works too
  const path = location.pathname.replace(/index\.html$/, '');
  const hrefOf = n => new URL(tab(n).getAttribute('href'), location.href).pathname;
  const pageTab = path === hrefOf('home') ? 'home'
    : path.startsWith(hrefOf('courses')) || /\/study-visits\//.test(path) ? 'courses'
    : path.startsWith(hrefOf('events')) ? 'events' : 'menu';
  const pageEl = tab(pageTab);
  if (pageEl.tagName === 'A') pageEl.setAttribute('aria-current', 'page');

  function moveTo(el, animate) {
    if (!animate) bar.classList.add('still');
    bar.style.setProperty('--x', (el.offsetLeft + el.offsetWidth / 2) + 'px');
    items.forEach(i => i.classList.toggle('on', i === el));
    if (!animate) requestAnimationFrame(() => requestAnimationFrame(() => bar.classList.remove('still')));
  }
  // v19: two sheets on small screens. "More" (other pages + Enquire) and "Courses" (the fields list), each opened
  // from its tab. Only one sheet or the chat panel is open at a time; the dot follows whichever is open.
  const courses = tab('courses');
  let openSheet = null;                       // null | 'menu' | 'courses'
  const isOpen = el => el.getAttribute('aria-expanded') === 'true';
  const settle = () => moveTo(openSheet === 'menu' ? menu : openSheet === 'courses' ? courses : isOpen(chat) ? chat : pageEl, true);

  // page tabs: slide first, then go (on phones the Courses tab opens its sheet instead)
  items.filter(i => i.tagName === 'A').forEach(a => a.addEventListener('click', e => {
    if (a === courses && MQ.matches && cSheet) { e.preventDefault(); setSheet(openSheet === 'courses' ? null : 'courses'); return; }
    if (a === pageEl || e.metaKey || e.ctrlKey || e.shiftKey || still.matches) return;
    e.preventDefault();
    moveTo(a, true);
    setTimeout(() => { location.href = a.href; }, 160);
  }));

  // the lists come from the header (js/menu.js); on small screens they move next to the bar as sheets
  const list = document.getElementById('browseList'), home = list && list.parentNode;
  const fields = document.getElementById('mfields');
  let head = null, cSheet = null;
  const mkHead = (title, sub) => {
    const h = document.createElement('div');
    h.className = 'sheet-head';
    h.innerHTML = `<div><b>${title}</b><small>${sub}</small></div><button type="button" class="sheet-close" aria-label="Close">×</button>`;
    h.querySelector('button').addEventListener('click', () => setSheet(null, true));
    return h;
  };
  function placeList() {
    if (!list) return;
    if (MQ.matches && list.parentNode !== document.body) {
      document.body.appendChild(list);
      list.classList.add('sheet');
      list.setAttribute('role', 'dialog');
      list.setAttribute('aria-label', 'More');
      if (!head) {
        head = mkHead('More', 'About us, stories and help');
        const enq = document.createElement('a');
        enq.className = 'q-enquire'; enq.href = '#enquire'; enq.innerHTML = '<span class="q-t">Enquire now</span><span aria-hidden="true">→</span>';
        list.querySelector('.quick') && list.querySelector('.quick').appendChild(enq);
        // Home, Courses and Events already sit in the bar: leave them out of More
        list.querySelectorAll('.quick>a:not(.q-enquire)').forEach(a => { const p = new URL(a.href, location.href).pathname; if (p === hrefOf('home') || p === hrefOf('events')) a.classList.add('q-dup'); });
        const qc = list.querySelector('.q-courses'); if (qc) qc.classList.add('q-dup');
      }
      list.prepend(head);
      if (fields) {
        if (!cSheet) {
          cSheet = document.createElement('div');
          cSheet.className = 'sheet csheet'; cSheet.id = 'courseSheet';
          cSheet.setAttribute('role', 'dialog'); cSheet.setAttribute('aria-label', 'Courses');
          cSheet.appendChild(mkHead('Courses', 'Pick a field, or see every course'));
          cSheet.addEventListener('click', e => {
            const a = e.target.closest('a'); if (!a) return;
            const f = a.closest('[data-field]');
            if (f && window.Finder) {             // courses page: switch the finder instead of reloading
              e.preventDefault(); setSheet(null);
              Finder.showField(f.dataset.field, true);
              const t = document.getElementById('courses'); if (t) t.scrollIntoView({behavior: 'smooth', block: 'start'});
              return;
            }
            setSheet(null);                        // any other link opens normally
          });
          courses.setAttribute('aria-controls', 'courseSheet'); courses.setAttribute('aria-expanded', 'false');
        }
        cSheet.appendChild(fields); fields.hidden = false;
        document.body.appendChild(cSheet);
      }
    } else if (!MQ.matches && list.parentNode === document.body) {
      setSheet(null);
      list.classList.remove('sheet', 'open');
      list.removeAttribute('role'); list.removeAttribute('aria-label');
      if (head) head.remove();
      home.appendChild(list);
      if (fields && cSheet) { const qc = list.querySelector('.q-courses'); qc.after(fields); fields.hidden = qc.getAttribute('aria-expanded') !== 'true'; cSheet.remove(); }
    }
  }

  function setSheet(name, focusBack) {
    if (!list) return;
    const was = openSheet;
    if (name && isOpen(chat)) chat.click(); // one panel at a time
    openSheet = name;
    menu.setAttribute('aria-expanded', String(name === 'menu'));
    if (cSheet) courses.setAttribute('aria-expanded', String(name === 'courses'));
    list.classList.toggle('open', name === 'menu');
    if (cSheet) cSheet.classList.toggle('open', name === 'courses');
    scrim.hidden = !name;
    if (name) { void scrim.offsetWidth; scrim.classList.add('show'); const s = name === 'menu' ? list : cSheet; (s.querySelector('.sheet-close') || s).focus({preventScroll: true}); }
    else scrim.classList.remove('show');
    settle();
    if (!name && focusBack && was) (was === 'menu' ? menu : courses).focus();
  }
  menu.addEventListener('click', () => setSheet(openSheet === 'menu' ? null : 'menu'));
  scrim.addEventListener('click', () => { if (openSheet) setSheet(null); else if (isOpen(chat)) chat.click(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && openSheet) setSheet(null, true); });
  if (list) list.addEventListener('click', e => { if (e.target.closest('a')) setSheet(null); });

  // chat: js/chat.js toggles the panel and aria-expanded on #tbChat; the dot follows
  chat.addEventListener('click', () => { if (openSheet) setSheet(null); });
  new MutationObserver(() => {
    settle();
    if (openSheet) return;
    const open = isOpen(chat);
    scrim.hidden = !open; if (open) { void scrim.offsetWidth; scrim.classList.add('show'); } else scrim.classList.remove('show');
  }).observe(chat, {attributes: true, attributeFilter: ['aria-expanded']});

  placeList();
  moveTo(pageEl, false);
  MQ.addEventListener('change', () => { placeList(); moveTo(pageEl, false); });
  addEventListener('resize', () => moveTo(openSheet === 'menu' ? menu : openSheet === 'courses' ? courses : pageEl, false));
  addEventListener('pageshow', e => { if (e.persisted) moveTo(pageEl, false); }); // back button restores the page from memory
});

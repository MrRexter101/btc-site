/* BTC site: visitor activity hooks (clicks, scroll depth, sections seen) behind a consent banner.
   Nothing is sent anywhere yet. Events are kept in this browser only (window.BTC_EVENTS and
   localStorage "btc-events", last 300) until a tool is chosen at the WordPress stage
   (Microsoft Clarity, our own WordPress logger, etc.). To connect one, fill in send() below.
   Thailand's PDPA: nothing is recorded until the visitor presses "Accept". Form field values are never read.
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working. */
BTC.section('track', () => {
  const KEY = 'btc-consent', LOG = 'btc-events', MAX = 300;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode: keep going without saving */ } }
  };
  window.BTC_EVENTS = window.BTC_EVENTS || [];

  // the one place to connect an analytics tool later
  function send(ev) { /* e.g. clarity('event', ev.name) or fetch('/wp-json/btc/v1/event', {method:'POST', body: JSON.stringify(ev), keepalive: true}) */ }

  function record(name, data) {
    if (store.get(KEY) !== 'yes') return;
    const ev = Object.assign({name, page: location.pathname, t: Date.now()}, data || {});
    BTC_EVENTS.push(ev);
    let log = [];
    try { log = JSON.parse(store.get(LOG) || '[]'); } catch (e) { log = []; }
    log.push(ev);
    store.set(LOG, JSON.stringify(log.slice(-MAX)));
    send(ev);
  }
  window.BTC.track = record;  // other sections may call BTC.track('name', {...})

  // consent banner (closed = hidden, so it is never read out or tabbed to)
  const box = document.createElement('div');
  box.className = 'consent';
  box.setAttribute('role', 'region');
  box.setAttribute('aria-label', 'Cookie choice');
  box.hidden = true;
  box.innerHTML = '<p><b>Cookies:</b> may we note which pages and buttons you use, to improve the site? Form answers are never recorded.</p>'
    + '<div class="consent-acts"><button type="button" class="btn sm" data-c="yes">Accept</button><button type="button" class="btn sm consent-no" data-c="no">Decline</button></div>';
  document.body.appendChild(box);
  if (!store.get(KEY)) box.hidden = false;
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-c]');
    if (!b) return;
    store.set(KEY, b.dataset.c);
    box.hidden = true;
    if (b.dataset.c === 'yes') record('page-view', {ref: document.referrer ? new URL(document.referrer).host : ''});
  });

  record('page-view', {ref: document.referrer ? new URL(document.referrer).host : ''});

  // clicks: elements tagged data-track, plus any link or button (by its visible text, never by field values)
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-track],a,button');
    if (!el || box.contains(el)) return;
    record('click', {
      id: el.dataset.track || '',
      text: (el.textContent || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 60),
      href: el.getAttribute('href') || '',
      section: (el.closest('section,header,footer') || {}).id || ''
    });
  }, true);

  // forms: only that a form was sent, and which one
  document.addEventListener('submit', e => record('form-submit', {form: e.target.id || e.target.dataset.track || ''}), true);

  // scroll depth: 25, 50, 75, 100 percent, once each
  const marks = [25, 50, 75, 100], hit = new Set();
  let busy = false;
  addEventListener('scroll', () => {
    if (busy) return;
    busy = true;
    requestAnimationFrame(() => {
      busy = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      const pct = max > 0 ? Math.round(scrollY / max * 100) : 100;
      marks.forEach(m => { if (pct >= m && !hit.has(m)) { hit.add(m); record('scroll', {depth: m}); } });
    });
  }, {passive: true});

  // sections seen for at least a second
  if ('IntersectionObserver' in window) {
    const timers = new Map(), seen = new Set();
    const io = new IntersectionObserver(list => list.forEach(x => {
      const id = x.target.id;
      if (!id || seen.has(id)) return;
      if (x.isIntersecting) timers.set(id, setTimeout(() => { seen.add(id); record('section-view', {section: id}); }, 1000));
      else clearTimeout(timers.get(id));
    }), {threshold: .4});
    document.querySelectorAll('main > section[id], header.hero').forEach(s => io.observe(s));
  }

  // time on page when leaving
  const start = Date.now();
  addEventListener('pagehide', () => record('leave', {seconds: Math.round((Date.now() - start) / 1000)}));
});

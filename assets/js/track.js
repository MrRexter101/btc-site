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

  // consent banner (closed = hidden, so it is never read out or tabbed to). v14: centered, Decline red / Accept white,
  // and "Choose" opens per-type switches. Saved as "yes" or "no" under btc-consent (analytics is the only optional type).
  // Any element with data-cookie-settings (footer link) opens it again so visitors can change their choice.
  const box = document.createElement('div');
  box.className = 'consent';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-labelledby', 'consentTitle');
  box.hidden = true;
  box.innerHTML = '<p class="consent-title" id="consentTitle">Your cookie choice</p>'
    + '<p>May we note which pages and buttons you use, to improve the site? Form answers are never recorded, and we use no advertising cookies.</p>'
    + '<div class="consent-opts" id="consentOpts" hidden>'
    + '<label class="consent-opt"><span><b>Necessary</b><small>Keeps the site working and remembers this choice. Always on.</small></span><input type="checkbox" checked disabled><i aria-hidden="true"></i></label>'
    + '<label class="consent-opt"><span><b>Analytics</b><small>Which pages and buttons are used. Kept in this browser only for now.</small></span><input type="checkbox" id="consentAn"><i aria-hidden="true"></i></label>'
    + '<div class="consent-opt off"><span><b>Advertising</b><small>Not used on this site.</small></span><em>None</em></div>'
    + '</div>'
    + '<div class="consent-acts"><button type="button" class="btn consent-no" data-c="no">Decline</button><button type="button" class="btn consent-yes" data-c="yes">Accept all</button>'
    + '<button type="button" class="consent-more" aria-expanded="false" aria-controls="consentOpts">Choose</button>'
    + '<button type="button" class="btn consent-save" data-c="save" hidden>Save my choices</button></div>';
  document.body.appendChild(box);
  const opts = box.querySelector('#consentOpts'), more = box.querySelector('.consent-more'),
        save = box.querySelector('.consent-save'), an = box.querySelector('#consentAn');
  function openBox(showOpts) {
    an.checked = store.get(KEY) === 'yes';
    opts.hidden = !showOpts; save.hidden = !showOpts; more.hidden = showOpts; more.setAttribute('aria-expanded', String(showOpts));
    box.hidden = false;
  }
  if (!store.get(KEY)) openBox(false);
  more.addEventListener('click', () => { openBox(true); an.focus(); });
  document.addEventListener('click', e => { if (e.target.closest('[data-cookie-settings]')) { e.preventDefault(); openBox(true); box.querySelector('.consent-no').focus(); } });
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-c]');
    if (!b) return;
    const v = b.dataset.c === 'save' ? (an.checked ? 'yes' : 'no') : b.dataset.c;
    const was = store.get(KEY);
    store.set(KEY, v);
    box.hidden = true;
    if (v === 'yes' && was !== 'yes') record('page-view', {ref: document.referrer ? new URL(document.referrer).host : ''});
    if (v === 'no') { try { localStorage.removeItem(LOG); } catch (err) { /* nothing stored */ } BTC_EVENTS.length = 0; }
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

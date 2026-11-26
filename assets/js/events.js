/* BTC site: /events/ course calendar, two views.
   Cards: the homepage "Upcoming events" card, grouped by month, 30 at a time.
   Calendar: a month grid; each day shows how many courses start, click a day to list them.
   Every course can be added to Google Calendar, Outlook or Apple Calendar (.ics), or the visitor
   can ask for an email reminder (opens the enquiry form, so the reminder lands in BTC's inbox).
   Reads window.BTC_FULL: {field: [[title, short dates, fee, slug, startISO, endISO, sample], ...]} and F (field labels).
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working. */
BTC.section('events', () => {
  const full = window.BTC_FULL, cardsEl = document.getElementById('evCards');
  if (!full || !cardsEl) return;
  const SITE = 'https://bangkoktrainingcenter.com', PLACE = 'Bangkok Training Center, Omni Tower, Sukhumvit Soi 4, Bangkok';
  const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const LONG = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const DOW = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const $ = id => document.getElementById(id);
  const lab = Object.fromEntries(F.map(f => [f[0], f[1]]));
  const day = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  const ymd = d => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const isoOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const mkey = d => d.getFullYear() * 12 + d.getMonth();

  // one row per course (a course listed in two fields appears once)
  const rows = [], seen = new Set();
  Object.keys(full).forEach(k => full[k].forEach(c => {
    if (!c[4] || seen.has(c[3])) return;
    seen.add(c[3]);
    rows.push({title: c[0], dates: c[1], fee: c[2], slug: c[3], start: day(c[4]), end: day(c[5] || c[4]), sample: !!c[6], key: k, field: lab[k] || k});
  }));
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const upcoming = rows.filter(r => r.end >= today).sort((a, b) => a.start - b.start || a.title.localeCompare(b.title));
  if (!upcoming.length) return;

  // ---------- add to calendar ----------
  const txt = s => String(s).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n');
  function about(r) {
    return `5-day course at Bangkok Training Center. ${r.sample ? 'Sample date, to be confirmed by BTC. ' : ''}Details: ${SITE}/courses/${r.slug}/`;
  }
  // the calendar file standard (RFC 5545) wants lines folded at 75 characters
  const fold = line => line.length <= 74 ? line : line.match(/.{1,73}/g).join('\r\n ');
  function ics(r) {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bangkok Training Center//Events//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      `UID:${r.slug}-${ymd(r.start)}@bangkoktrainingcenter.com`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(r.start)}`, `DTEND;VALUE=DATE:${ymd(plus(r.end, 1))}`,
      `SUMMARY:${txt(r.title)}`, `LOCATION:${txt(PLACE)}`, `DESCRIPTION:${txt(about(r))}`, `URL:${SITE}/courses/${r.slug}/`,
      'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(body);
  }
  const google = r => 'https://calendar.google.com/calendar/render?action=TEMPLATE'
    + `&text=${encodeURIComponent(r.title)}&dates=${ymd(r.start)}/${ymd(plus(r.end, 1))}`
    + `&details=${encodeURIComponent(about(r))}&location=${encodeURIComponent(PLACE)}`;
  const outlook = r => 'https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&allday=true'
    + `&subject=${encodeURIComponent(r.title)}&startdt=${isoOf(r.start)}&enddt=${isoOf(plus(r.end, 1))}`
    + `&body=${encodeURIComponent(about(r))}&location=${encodeURIComponent(PLACE)}`;
  const file = r => r.slug.slice(0, 60) + '.ics';

  function card(r) {
    const endTxt = `${r.end.getDate()} ${MON[r.end.getMonth()]}`;
    const when = `${r.dates} ${r.start.getFullYear()}`;
    return `<li class="ev-card">`
      + `<a class="entry" href="/btc-site/courses/${esc(r.slug)}/" title="${esc(r.field)}">`
      + `<span class="tile"><b>${r.start.getDate()}</b><span>${MON[r.start.getMonth()]}</span></span>`
      + `<span class="info"><span class="t">${esc(r.title)}</span><span class="stats">`
      + `<span class="s"><b>5 days</b>to ${endTxt}</span><span class="s"><b>${esc(r.fee.replace('USD ', '$'))}</b>from</span>`
      + `<span class="go" aria-hidden="true">→</span></span></span></a>`
      + `<div class="ev-acts"><span class="ev-field">${esc(r.field)}${r.sample ? ' · sample date' : ''}</span>`
      + `<details class="ev-add"><summary>Add to calendar</summary><div class="ev-add-menu">`
      + `<a href="${google(r)}" target="_blank" rel="noopener" data-track="cal-google">Google Calendar</a>`
      + `<a href="${outlook(r)}" target="_blank" rel="noopener" data-track="cal-outlook">Outlook</a>`
      + `<a href="${ics(r)}" download="${esc(file(r))}" data-track="cal-ics">Apple or other (.ics)</a>`
      + `<a href="#enquire" data-ask="${esc('Email me a reminder: ' + r.title + ', ' + when)}" data-track="cal-reminder">Email me a reminder</a>`
      + `</div></details></div></li>`;
  }

  // ---------- state and filters ----------
  const st = {view: 'cards', mon: 'all', key: 'all', q: '', shown: 30, cm: mkey(upcoming[0].start), pick: null};
  const filtered = () => upcoming.filter(r => (st.key === 'all' || r.key === st.key)
    && (!st.q || (r.title + ' ' + r.field).toLowerCase().includes(st.q)));

  const monthKeys = [...new Set(upcoming.map(r => mkey(r.start)))];
  const mLabel = k => `${LONG[k % 12]} ${Math.floor(k / 12)}`;
  function chips(id, arr, prop) {
    const el = $(id);
    el.innerHTML = `<button type="button" class="on" data-v="all" aria-pressed="true">${prop === 'mon' ? 'All months' : 'All fields'}</button>`
      + arr.map(([v, t]) => `<button type="button" data-v="${esc(v)}" aria-pressed="false">${esc(t)}</button>`).join('');
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      st[prop] = b.dataset.v === 'all' ? 'all' : (prop === 'mon' ? +b.dataset.v : b.dataset.v);
      st.shown = 30; st.pick = null;
      el.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      draw();
    });
  }
  chips('evMonths', monthKeys.map(k => [k, mLabel(k)]), 'mon');
  const fieldSel = $('evField');
  fieldSel.insertAdjacentHTML('beforeend', F.map(f => `<option value="${esc(f[0])}">${esc(f[1])}</option>`).join(''));
  fieldSel.addEventListener('change', () => { st.key = fieldSel.value; st.shown = 30; st.pick = null; draw(); });
  $('evQ').addEventListener('input', e => { st.q = e.target.value.trim().toLowerCase(); st.shown = 30; st.pick = null; draw(); });
  $('evMore').addEventListener('click', () => { st.shown += 30; draw(); });

  // ---------- cards view ----------
  function drawCards(hit) {
    const list = st.mon === 'all' ? hit : hit.filter(r => mkey(r.start) === st.mon);
    const part = list.slice(0, st.shown);
    let html = '', last = -1;
    part.forEach(r => {
      const k = mkey(r.start);
      if (k !== last) {
        if (last !== -1) html += '</ol>';
        const n = list.filter(x => mkey(x.start) === k).length;
        html += `<h2 class="ev-mh">${LONG[k % 12]} <small>${Math.floor(k / 12)} · ${n} course${n === 1 ? '' : 's'}</small></h2><ol class="ev-cards">`;
        last = k;
      }
      html += card(r);
    });
    if (last !== -1) html += '</ol>';
    cardsEl.innerHTML = html || '<p class="ev-empty">No courses match. Try another field or word, or ask us: any course can run on your dates.</p>';
    $('evCount').textContent = `${part.length} of ${list.length} upcoming courses`;
    $('evMore').hidden = part.length >= list.length;
  }

  // ---------- calendar view ----------
  function drawMonth(hit) {
    const y = Math.floor(st.cm / 12), m = st.cm % 12;
    $('evMTitle').textContent = `${LONG[m]} ${y}`;
    const first = new Date(y, m, 1), lead = (first.getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
    const byDay = {};
    hit.forEach(r => { if (r.start.getFullYear() === y && r.start.getMonth() === m) (byDay[r.start.getDate()] = byDay[r.start.getDate()] || []).push(r); });
    let html = '<div class="ev-dow" role="row">' + DOW.map(d => `<span role="columnheader">${d}</span>`).join('') + '</div><div class="ev-cells" role="rowgroup">';
    for (let i = 0; i < lead; i++) html += '<span class="ev-cell ev-out" aria-hidden="true"></span>';
    for (let d = 1; d <= days; d++) {
      const list = byDay[d] || [], date = new Date(y, m, d), past = date < today, isToday = +date === +today;
      const on = st.pick === d;
      if (list.length) {
        html += `<button type="button" class="ev-cell ev-has${on ? ' on' : ''}${isToday ? ' ev-today' : ''}" data-d="${d}" aria-pressed="${on}" aria-label="${d} ${LONG[m]}: ${list.length} course${list.length === 1 ? '' : 's'} start">`
          + `<b>${d}</b><span class="ev-n">${list.length} course${list.length === 1 ? '' : 's'}</span>`
          + list.slice(0, 2).map(r => `<span class="ev-mini">${esc(r.title)}</span>`).join('')
          + (list.length > 2 ? `<span class="ev-plus">+${list.length - 2} more</span>` : '') + '</button>';
      } else {
        html += `<span class="ev-cell${past ? ' ev-past' : ''}${isToday ? ' ev-today' : ''}"><b>${d}</b>${isToday ? '<span class="ev-tlabel">Today</span>' : ''}</span>`;
      }
    }
    const trail = (7 - (lead + days) % 7) % 7;
    for (let i = 0; i < trail; i++) html += '<span class="ev-cell ev-out" aria-hidden="true"></span>';
    $('evGrid').innerHTML = html + '</div>';
    const keys = Object.keys(byDay).map(Number);
    if (st.pick === null && keys.length) st.pick = Math.min(...keys);
    const pick = byDay[st.pick] || [];
    $('evGrid').querySelectorAll('.ev-has').forEach(b => b.classList.toggle('on', +b.dataset.d === st.pick));
    $('evDay').innerHTML = pick.length
      ? `<h3>Starting ${st.pick} ${LONG[m]} ${y} <small>${pick.length} course${pick.length === 1 ? '' : 's'}</small></h3><ol class="ev-cards">${pick.map(card).join('')}</ol>`
      : `<p class="ev-empty">No courses start in ${LONG[m]} for this filter. Try the next month, or ask us for your own dates.</p>`;
    const total = hit.filter(r => mkey(r.start) === st.cm).length;
    $('evCount').textContent = `${total} course${total === 1 ? ' starts' : 's start'} in ${LONG[m]} ${y}`;
    $('evPrev').disabled = st.cm <= monthKeys[0];
    $('evNext').disabled = st.cm >= monthKeys[monthKeys.length - 1];
  }
  $('evGrid').addEventListener('click', e => {
    const b = e.target.closest('.ev-has'); if (!b) return;
    st.pick = +b.dataset.d; drawMonth(filtered());
    $('evDay').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest'});
  });
  $('evPrev').addEventListener('click', () => { st.cm--; st.pick = null; draw(); });
  $('evNext').addEventListener('click', () => { st.cm++; st.pick = null; draw(); });

  // ---------- view switch ----------
  const viewBtns = [...document.querySelectorAll('.ev-views button')];
  viewBtns.forEach(b => b.addEventListener('click', () => {
    st.view = b.dataset.view; st.pick = null;
    viewBtns.forEach(x => x.setAttribute('aria-pressed', x === b));
    if (window.BTC.track) BTC.track('events-view', {view: st.view});
    draw();
  }));

  function draw() {
    const hit = filtered(), cards = st.view === 'cards';
    cardsEl.hidden = !cards; $('evMonths').hidden = !cards; $('evMonth').hidden = cards;
    if (cards) drawCards(hit); else { $('evMore').hidden = true; drawMonth(hit); }
  }

  // one "Add to calendar" menu open at a time; close it after a choice
  document.addEventListener('click', e => {
    document.querySelectorAll('.ev-add[open]').forEach(d => { if (!d.contains(e.target) || e.target.closest('.ev-add-menu a')) d.open = false; });
  });

  $('evTools').hidden = false;
  draw();
});

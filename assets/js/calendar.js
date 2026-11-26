/* BTC homepage: starting soon calendar.
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working.

   Shows up to 4 intakes per month, taken from the course data F (core.js).
   It picks one course per start week first, so a month shows different dates.
   On tablets and phones (860px and under) the months become tabs and each shows 3 intakes. */
BTC.section('calendar', () => {
  // real upcoming months from catalog.js (window.BTC_CAL) when present, else the sample Jan to Mar 2027
  const CAL = Array.isArray(window.BTC_CAL) && window.BTC_CAL.length ? window.BTC_CAL : null;
  const MONTHS = CAL ? CAL.map(c => [c.m, c.full, c.year]) : [['Jan', 'January', 2027], ['Feb', 'February', 2027], ['Mar', 'March', 2027]];
  const PER_MONTH = 4;
  const root = document.getElementById('cal');

  const all = [];
  F.forEach(f => f[3].forEach(c => all.push({date: c[1], title: c[0], field: f[1], fee: c[2]})));
  const day = x => parseInt(x.date, 10);
  const used = new Set(); // a course appears in one month only

  function pick(m) {
    if (CAL) return (CAL.find(c => c.m === m) || {items: []}).items;
    const weeks = new Map();
    all.filter(x => x.date.endsWith(m) && !used.has(x.title)).forEach(x => {
      if (!weeks.has(day(x))) weeks.set(day(x), []);
      weeks.get(day(x)).push(x);
    });
    const starts = [...weeks.keys()].sort((a, b) => a - b), out = [];
    for (let round = 0; out.length < PER_MONTH && round < 6; round++) {
      for (const w of starts) {
        const x = weeks.get(w)[round];
        if (x && out.length < PER_MONTH && !out.some(y => y.title === x.title)) out.push(x);
      }
    }
    out.sort((a, b) => day(a) - day(b)).forEach(x => used.add(x.title));
    return out;
  }

  function card(x, m, year) {
    const d1 = x.date.split(' ')[0], end = x.date.split(' to ')[1] || x.date;  // "30 Nov to 4 Dec" or "4 to 8 Jan"
    const href = x.slug ? `/btc-site/courses/${encodeURIComponent(x.slug)}/` : '#enquire';
    return `<a class="entry" href="${href}"${x.slug ? '' : ` data-ask="${esc(x.title)}, ${esc(x.date)} ${year}"`} title="${esc(x.field)}">`
      + `<span class="tile"><b>${d1}</b><span>${m}</span></span>`
      + `<span class="info"><span class="t">${esc(x.title)}</span><span class="stats">`
      + `<span class="s"><b>5 days</b>to ${esc(end)}</span><span class="s"><b>${esc(x.fee.replace('USD ', '$'))}</b>from</span>`
      + `<span class="go" aria-hidden="true">→</span></span></span></a>`;
  }

  root.innerHTML = MONTHS.map(([m, full, year], i) => {
    const list = pick(m);
    return `<div class="month${i ? '' : ' on'}" id="cal-${m}" data-rise>`
      + `<h3>${full}<small>${year} · ${list.length} intakes</small></h3>`
      + `<div class="list">${list.map(x => card(x, m, year)).join('')}</div>`
      + `<a class="cal-all" href="/btc-site/events/">See all ${full} dates <span aria-hidden="true">→</span></a></div>`;
  }).join('');

  // month tabs (only visible at 860px and under, see css/04-calendar.css)
  const tabs = document.createElement('div');
  tabs.className = 'cal-tabs'; tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Show month');
  tabs.innerHTML = MONTHS.map(([m, full], i) =>
    `<button type="button" aria-controls="cal-${m}" aria-pressed="${!i}">${full}</button>`).join('');
  root.before(tabs);
  tabs.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    tabs.querySelectorAll('button').forEach(t => t.setAttribute('aria-pressed', t === b));
    root.querySelectorAll('.month').forEach(p => {
      const on = p.id === b.getAttribute('aria-controls');
      p.classList.toggle('on', on);
      if (on) p.classList.add('in'); // already on screen, so skip the fade-in wait
    });
  });
});

/* BTC site: blog index filter (All / Case studies / Guides). Without JS everything shows and the chips stay hidden. */
BTC.section('blog', () => {
  const bar = document.getElementById('blFilter'), wrap = document.getElementById('blPosts'), empty = document.getElementById('blEmpty');
  if (!bar || !wrap) return;
  bar.hidden = false;
  const items = [...wrap.querySelectorAll('[data-kind]')];
  bar.addEventListener('click', ev => {
    const b = ev.target.closest('button[data-f]'); if (!b) return;
    const f = b.dataset.f;
    bar.querySelectorAll('button').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    let n = 0;
    items.forEach(i => { const show = f === 'all' || i.dataset.kind === f; i.hidden = !show; i.style.display = show ? '' : 'none'; if (show) n++; });
    empty.hidden = n > 0;
  });
});

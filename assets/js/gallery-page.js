/* BTC site: /gallery/ filter and lightbox (dialog element; Esc closes, arrows move, focus returns). */
BTC.section('gallery-page', () => {
  const grid = document.getElementById('gpGrid'), bar = document.getElementById('gpFilter'), box = document.getElementById('gpBox');
  if (!grid || !box || !box.showModal) return;
  const img = document.getElementById('gpImg'), cap = document.getElementById('gpCap');
  const items = [...grid.querySelectorAll('.gp-item')];
  let cur = 0, opener = null;
  bar.hidden = false;
  bar.addEventListener('click', ev => {
    const b = ev.target.closest('button[data-f]'); if (!b) return;
    bar.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    items.forEach(i => { i.hidden = !(b.dataset.f === 'all' || i.dataset.cat === b.dataset.f); });
  });
  const visible = () => items.filter(i => !i.hidden);
  const show = i => { const v = visible(); cur = (i + v.length) % v.length; const p = v[cur].querySelector('img'); img.src = p.dataset.full || p.src; /* grid shows 640px thumbnails; the viewer opens the full photo */ img.alt = p.alt; cap.textContent = p.alt; };
  grid.addEventListener('click', ev => {
    const b = ev.target.closest('.gp-open'); if (!b) return;
    opener = b; show(visible().indexOf(b.closest('.gp-item'))); box.showModal(); document.getElementById('gpX').focus();
  });
  document.getElementById('gpX').onclick = () => box.close();
  document.getElementById('gpPrev').onclick = () => show(cur - 1);
  document.getElementById('gpNext').onclick = () => show(cur + 1);
  box.addEventListener('keydown', ev => { if (ev.key === 'ArrowLeft') show(cur - 1); if (ev.key === 'ArrowRight') show(cur + 1); });
  box.addEventListener('click', ev => { if (ev.target === box) box.close(); });
  box.addEventListener('close', () => { if (opener) opener.focus(); });
});

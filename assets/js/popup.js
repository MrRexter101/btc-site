/* BTC site: pop-ups. Any element with data-pop="ID" opens <dialog class="pop" id="ID">.
   Closes on the close button, Escape (built into <dialog>), or a click on the dimmed backdrop.
   Links inside that leave the site open in a new tab, so our page stays open.
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working. */
BTC.section('popup', () => {
  const open = d => {
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    document.documentElement.classList.add('pop-open');
    if (window.BTC.track) BTC.track('popup-open', {id: d.id});
  };
  const close = d => { if (d.open) { if (typeof d.close === 'function') d.close(); else d.removeAttribute('open'); } };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-pop]');
    if (t) { const d = document.getElementById(t.dataset.pop); if (d) { e.preventDefault(); open(d); } return; }
    const x = e.target.closest('[data-pop-close]');
    if (x) { close(x.closest('dialog')); return; }
    if (e.target.matches('dialog.pop')) close(e.target);   // a click on the backdrop lands on the dialog itself
  });
  document.querySelectorAll('dialog.pop').forEach(d => d.addEventListener('close', () => {
    if (!document.querySelector('dialog.pop[open]')) document.documentElement.classList.remove('pop-open');
  }));
});

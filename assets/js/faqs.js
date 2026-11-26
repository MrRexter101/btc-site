/* BTC site: FAQs page. Accordions: one open at a time per group. Questions are written in the HTML, so the page reads without JS. */
BTC.section('faqs', () => {
  document.documentElement.classList.add('fq2-js');
  document.querySelectorAll('[data-fq2-group]').forEach(group => {
    const btns = [...group.querySelectorAll('.fq2-q')];
    const set = (b, open) => b.setAttribute('aria-expanded', open ? 'true' : 'false');
    btns.forEach(b => b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') === 'true';
      btns.forEach(o => set(o, false));
      set(b, !open);
    }));
  });
  const h = location.hash && document.getElementById(location.hash.slice(1));
  if (h) h.scrollIntoView();
});

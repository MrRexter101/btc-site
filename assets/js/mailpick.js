/* BTC site: email chooser (v15, 30 Nov 2026). A plain mailto: link does nothing on a device with no email app set up
   (common for people who use Gmail or Outlook in the browser). So every mailto: link on the site, and the enquiry
   form (js/enquire.js calls BTC.mail), opens this small pop-up instead: Gmail, Outlook, the device's email app,
   or copy the address. Gmail and Outlook open in a new tab with the address, subject and message filled in.
   Uses the pop-up look from css/24-popup.css. Runs inside BTC.section, so an error here is logged and the rest
   of the page keeps working; if it fails, mailto: links simply work as before. */
BTC.section('mailpick', () => {
  const d = document.createElement('dialog');
  d.className = 'pop mailpick';
  d.setAttribute('aria-labelledby', 'mpTitle');
  d.innerHTML = '<div class="pop-in"><button type="button" class="pop-x" data-pop-close aria-label="Close">×</button>'
    + '<p class="pop-k">Email us</p><h3 id="mpTitle">How would you like to write?</h3>'
    + '<p class="mp-to"></p><div class="pop-links mp-links"></div><p class="mp-done" role="status" aria-live="polite"></p></div>';
  document.body.appendChild(d);
  const to = d.querySelector('.mp-to'), links = d.querySelector('.mp-links'), done = d.querySelector('.mp-done');
  const q = encodeURIComponent;

  function mail(addr, subject, body) {
    subject = subject || ''; body = body || '';
    const mailto = `mailto:${addr}` + (subject || body ? `?subject=${q(subject)}&body=${q(body)}` : '');
    const opts = [
      ['Gmail', `https://mail.google.com/mail/?view=cm&fs=1&to=${q(addr)}&su=${q(subject)}&body=${q(body)}`, true],
      ['Outlook', `https://outlook.live.com/mail/0/deeplink/compose?to=${q(addr)}&subject=${q(subject)}&body=${q(body)}`, true],
      ['Email app on this device', mailto, false]
    ];
    to.innerHTML = 'To: <b></b>'; to.querySelector('b').textContent = addr;
    links.innerHTML = opts.map(([t, h, ext]) => `<a href="${h}"${ext ? ' target="_blank" rel="noopener"' : ''} data-mp>${t}<span aria-hidden="true">${ext ? '↗' : '→'}</span></a>`).join('')
      + `<a href="#" data-mp-copy>Copy the address<span aria-hidden="true">⧉</span></a>`;
    done.textContent = '';
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    document.documentElement.classList.add('pop-open');
    if (BTC.track) BTC.track('email-choice-open', {});
  }
  BTC.mail = mail;

  d.addEventListener('click', e => {
    const c = e.target.closest('[data-mp-copy]');
    if (c) {
      e.preventDefault();
      const addr = to.querySelector('b').textContent;
      const ok = () => { done.textContent = 'Copied: ' + addr; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(addr).then(ok, () => { done.textContent = addr; });
      else done.textContent = addr;
      return;
    }
    if (e.target.closest('[data-mp]')) setTimeout(() => d.close && d.close(), 50); // the link still opens
  });
  d.addEventListener('close', () => { if (!document.querySelector('dialog.pop[open]')) document.documentElement.classList.remove('pop-open'); });

  // every mailto: link on the page (capture phase, so it runs before other click handlers)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="mailto:"]');
    if (!a || a.closest('.mailpick') || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const u = new URL(a.getAttribute('href'));
    mail(decodeURIComponent(u.pathname), u.searchParams.get('subject'), u.searchParams.get('body'));
  }, true);
});

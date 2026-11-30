/* BTC homepage: chat button.
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working. */
BTC.section('chat', () => {
/* chat button. Admin: edit CHAT. WhatsApp and LINE are the CTB/BTC accounts (same company), from corporatetrainingbangkok.com/contact. */
const CHAT=[
 {label:'WhatsApp',sub:'+66 63 505 0506',href:'https://wa.me/66635050506',c:'#1E9E5A',ico:'<path d="M5 19l1.2-3.6A7.5 7.5 0 1 1 9 18.3Z"/><path d="M9.5 9.5c0 2.5 2.5 5 5 5l1-1.3-1.8-.9-.8.8c-1-.4-1.9-1.3-2.3-2.3l.8-.8-.9-1.8Z"/>'},
 {label:'LINE',sub:'LINE ID: corporatetraining11',href:'https://line.me/R/ti/p/~corporatetraining11',c:'#06A64D',ico:'<path d="M12 4c4.7 0 8.5 3 8.5 6.8 0 3.4-3.6 6.6-8.2 9.2.3-1 .3-2 .1-2.4C7.2 17.3 3.5 14.4 3.5 10.8 3.5 7 7.3 4 12 4Z"/>'},
 {label:'Email',sub:'training@bangkoktrainingcenter.com',href:'mailto:training@bangkoktrainingcenter.com',c:'var(--navy)',ico:'<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="M4.5 7.5l7.5 6 7.5-6"/>'},
 {label:'Call',sub:'+66 80 365 6767',href:'tel:+66803656767',c:'var(--red-ui)',ico:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'}
];
(()=>{const cb=document.getElementById('cb'),btn=document.getElementById('cbBtn'),list=document.getElementById('cbList');
 list.innerHTML=CHAT.map(o=>`<a href="${o.href}" ${o.href.startsWith('http')?'target="_blank" rel="noopener"':''}><i style="--c:${o.c}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${o.ico}</svg></i><span><b>${esc(o.label)}</b><small>${esc(o.sub)}</small></span></a>`).join('');
 const panel=document.getElementById('cbPanel');panel.hidden=true;let t;
 const phoneBtn=document.getElementById('tbChat');
 const set=o=>{clearTimeout(t);btn.setAttribute('aria-expanded',o);if(phoneBtn)phoneBtn.setAttribute('aria-expanded',o);btn.setAttribute('aria-label',o?'Close chat options':'Chat with us');
  if(o){panel.hidden=false;void panel.offsetWidth;cb.classList.add('open','seen');list.querySelector('a').focus({preventScroll:true})}
  else{cb.classList.remove('open');t=setTimeout(()=>{panel.hidden=true},300)}};
 const toggle=()=>set(!cb.classList.contains('open'));
 btn.addEventListener('click',toggle);
 if(phoneBtn)phoneBtn.addEventListener('click',toggle); // phones/tablets open the options from the Chat tab (js/tabbar.js)
 document.addEventListener('click',e=>{if(cb.classList.contains('open')&&!cb.contains(e.target)&&!(phoneBtn&&phoneBtn.contains(e.target)))set(false)});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&cb.classList.contains('open')){set(false);(btn.offsetParent?btn:phoneBtn).focus()}});
})();
});

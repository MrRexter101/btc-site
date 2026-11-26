/* BTC homepage: five steps accordion.
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working. */
BTC.section('week', () => {
/* week */
/* Week section. Staff edit WK_STEPS only (title, text, photo, alt, chip, icon, colors, optional masc = mascot pose image). Rendered into #wk-acc. */
const WK_STEPS = [
  { title:'Enquire', text:"Tell me the course, your dates and how many of you are coming. Within one working day you get the fee, what it covers and a proforma invoice in your organization's name.", img:'/btc-site/assets/img/ctb/meeting.jpg', alt:'A BTC adviser planning a program with a client', chip:'Within 1 working day', bg:'var(--t1)', fg:'#fff', ico:'<path d="M3.5 6.5h17v11h-17z"/><path d="m4 7.5 8 6 8-6"/>' },
  { title:'Invitation letter', text:"Next I send you a signed invitation letter for your visa, with the course dates, the venue and our company registration.", img:'/btc-site/assets/img/ctb/desk-work.jpg', alt:'A participant working at a desk at the BTC training center', chip:'Signed PDF letter', bg:'var(--t2)', fg:'#fff', ico:'<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4M9 12h6M9 15.5h6"/>' },
  { title:'Arrive', text:"Welcome to Bangkok! We can meet you at the airport, and I share hotels a short walk from Omni Tower and the BTS.", img:'/btc-site/assets/img/ctb/welcome-dancers.jpg', alt:'A participant welcomed by Thai dancers in traditional dress', chip:'Airport pickup on request', bg:'var(--t3)', fg:'#fff', ico:'<path d="M3 13.5 21 5l-4.5 15-4.5-5.5z"/><path d="m12 14.5 9-9.5"/>' },
  { title:'Five days in class', text:"Five days in a small group, with a trainer who has done the work and exercises built on your own projects.", img:'/btc-site/assets/img/ctb/class-full.jpg', alt:'A full classroom of participants during a BTC course', chip:'Mon to Fri, 9:00 to 17:00', bg:'var(--t4)', fg:'var(--ink)', ico:'<path d="M3 5.5c3-1 6-1 9 1.5 3-2.5 6-2.5 9-1.5v13c-3-1-6-1-9 1.5-3-2.5-6-2.5-9-1.5zM12 7v13"/>' },
  { title:'Visit and certificate', text:"We visit a Thai agency or site together, then I hand you your certificate at the closing session.", img:'/btc-site/assets/img/ctb/certificates-2.jpg', alt:'Participants holding their certificates at the closing session', chip:'Certificate at closing', bg:'var(--t5)', fg:'var(--ink)', ico:'<circle cx="12" cy="9" r="5.5"/><path d="m8.800 13.5-1.300 7 4.5-2.5 4.5 2.5-1.300-7"/>' }
];
(()=>{
  const sec=document.getElementById('week'), acc=document.getElementById('wk-acc'), N=WK_STEPS.length;
  const track=document.getElementById('wk-track'), pauseBtn=document.getElementById('wk-pause');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svg=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  acc.innerHTML=WK_STEPS.map((s,i)=>`<div class="wk-st" style="--c:${s.bg};--k:${s.fg}"><div class="wk-card">
    <button class="wk-nm" type="button" aria-expanded="false" aria-controls="wk-b${i}"><span class="wk-ico">${svg(s.ico)}</span><span class="wk-t">${esc(s.title)}</span><span class="wk-n">${i+1}</span></button>
    <div class="wk-body" id="wk-b${i}" role="region" aria-label="${esc(s.title)}"><div class="wk-txt"><div><h3>${esc(s.title)}</h3><p class="wk-say">${esc(s.text)}</p></div><img class="wk-masc" src="${s.masc||'/btc-site/assets/img/mascot-'+(i+1)+'.png'}" alt="" width="320" height="440" loading="lazy"><small>Step ${i+1} of ${N}</small></div>
    <div class="wk-ph"><img src="${esc(s.img)}" alt="${esc(s.alt)}" loading="lazy"><span class="wk-chip"><i></i>${esc(s.chip)}</span></div></div></div></div>`).join('');
  track.querySelector('.wk-dots').innerHTML=WK_STEPS.map((s,i)=>`<i style="--p:${i/(N-1)}"><em>${i+1}</em></i>`).join('');
  const st=[...acc.children], nm=st.map(x=>x.querySelector('.wk-nm'));
  let cur=0, timer=0, hover=false, focus=false, seen=false, userPaused=reduce;
  function go(i,focusBtn){
    cur=(i+N)%N;
    st.forEach((x,k)=>{const o=k===cur;x.classList.toggle('open',o);nm[k].setAttribute('aria-expanded',o);x.querySelector('.wk-body').inert=!o});
    track.style.setProperty('--i',cur/(N-1));
    [...track.querySelectorAll('.wk-dots i')].forEach((d,k)=>d.classList.toggle('on',k<=cur));
    if(focusBtn)nm[cur].focus();
    arm();
  }
  function arm(){clearTimeout(timer);if(userPaused||hover||focus||!seen)return;timer=setTimeout(()=>go(cur+1),6000)}
  st.forEach((x,k)=>x.addEventListener('click',()=>{if(k!==cur)go(k)}));
  nm.forEach((b,k)=>b.addEventListener('keydown',e=>{
    const m={ArrowRight:k+1,ArrowDown:k+1,ArrowLeft:k-1,ArrowUp:k-1,Home:0,End:N-1}[e.key];
    if(m!==undefined){e.preventDefault();go(Math.max(0,Math.min(N-1,m)),true)}}));
  track.querySelectorAll('.wk-dots i').forEach((d,k)=>d.addEventListener('click',()=>go(k)));
  acc.addEventListener('pointerenter',()=>{hover=true;arm()});acc.addEventListener('pointerleave',()=>{hover=false;arm()});
  acc.addEventListener('focusin',()=>{focus=true;arm()});acc.addEventListener('focusout',()=>{focus=false;arm()});
  function setPaused(p){userPaused=p;pauseBtn.setAttribute('aria-pressed',p);pauseBtn.setAttribute('aria-label',p?'Resume automatic steps':'Pause automatic steps');arm()}
  pauseBtn.addEventListener('click',()=>setPaused(!userPaused));
  setPaused(userPaused);
  new IntersectionObserver(([e])=>{seen=e.isIntersecting;arm()},{threshold:.35}).observe(sec);
  go(0);
})();
});

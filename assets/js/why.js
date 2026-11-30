/* BTC homepage: why section: drifting photos.
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working. */
BTC.section('why', () => {
/* why */
/* Why section: photos drift out of the center and pass the viewer, like the pinned reference. */
// Admin: replace these photos and captions. 5 to 6 entries work best.
const WHY_FRAMES = [
  {src:'/btc-site/assets/img/ctb/class-discussion.jpg', alt:'Participants in a group discussion during a course',        caption:'Group work'},
  {src:'/btc-site/assets/img/ctb/bhutan-group.jpg',     alt:'A delegation from Bhutan in traditional dress in Bangkok',   caption:'Delegation day'},
  {src:'/btc-site/assets/img/ctb/class-large-2.jpg',    alt:'A large class of professionals in Bangkok',                  caption:'Seminar hall'},
  {src:'/btc-site/assets/img/ctb/visit-hospital.jpg',   alt:'A delegation on a study visit to a hospital',                 caption:'Study visit'},
  {src:'/btc-site/assets/img/ctb/award.jpg',            alt:'A group receiving a token of thanks at the closing session',  caption:'Closing day'},
  {src:'/btc-site/assets/img/ctb/revit-group.jpg',      alt:'An engineering group after an Autodesk Revit course',         caption:'Engineering course'}
];
(function(){
  const stage=document.getElementById('whyStage'); if(!stage) return;
  const N=WHY_FRAMES.length, PERIOD=18000;           // ms for one frame to travel center to edge
  const ANG=[-150,-35,150,25,-100,95], TILT=[-14,12,10,-12,8,-9]; // direction (deg) and 3D tilt per frame
  const frames=WHY_FRAMES.map((f,i)=>{
    const el=document.createElement('figure'); el.className='why-frame';
    el.innerHTML='<img alt="" loading="lazy" decoding="async"><figcaption></figcaption>';
    const im=el.firstChild; im.src=f.src; im.alt=''; el.lastChild.textContent=f.caption;
    stage.appendChild(el); return el;
  });
  const ease=t=>t*t*(3-2*t);
  function draw(time){
    const w=stage.clientWidth, h=stage.clientHeight, rx=w*.26, ry=h*.22;  // smaller travel keeps the stage full
    for(let i=0;i<N;i++){
      const p=((time/PERIOD)+i/N)%1;                  // 0 far and small, 1 near and large
      const a=ANG[i%ANG.length]*Math.PI/180, d=ease(p);
      const x=Math.cos(a)*rx*d*1.15, y=Math.sin(a)*ry*d*1.15;
      const s=.5+d*.7, o=Math.min(1,p*8)*Math.min(1,(1-p)*4);
      const el=frames[i];
      el.style.opacity=o.toFixed(3);
      el.style.zIndex=Math.round(p*100);
      el.style.transform='translate3d(calc(-50% + '+x.toFixed(1)+'px),calc(-50% + '+y.toFixed(1)+'px),0) perspective(900px) rotateY('+(TILT[i%TILT.length]*(1-d*.6)).toFixed(2)+'deg) rotateX('+(-TILT[i%TILT.length]*.4).toFixed(2)+'deg) scale('+s.toFixed(3)+')';
    }
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'), row=matchMedia('(max-width:860px)');
  let raf=0, t0=0, shift=0;
  function loop(now){ if(!t0) t0=now-shift; shift=now-t0; draw(shift); raf=requestAnimationFrame(loop); }
  function start(){ if(!raf && !reduce.matches && !row.matches){ t0=0; raf=requestAnimationFrame(loop);} }
  function stop(){ if(raf){ cancelAnimationFrame(raf); raf=0; } }
  // 860px and under: no drift, the photos sit in a swipe row (css/10-why.css)
  function clear(){ frames.forEach(el=>{el.style.opacity=el.style.zIndex=el.style.transform=''}); }
  const canRun=()=>!reduce.matches&&!row.matches;
  let onScreen=false;
  function sync(){ if(row.matches){ stop(); clear(); } else { draw(shift||PERIOD*.3); if(onScreen&&canRun()) start(); } }
  new IntersectionObserver(es=>es.forEach(e=>{onScreen=e.isIntersecting;onScreen&&canRun()?start():stop()}),{rootMargin:'80px'}).observe(stage);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(onScreen&&canRun())start()}); // never run the loop off screen
  addEventListener('resize',()=>{ if(!raf&&!row.matches) draw(shift); },{passive:true});
  row.addEventListener('change',sync);
  if(reduce.matches&&!row.matches) draw(PERIOD*.5);   // static collage
  sync();
})();
});

/* v16 (30 Nov 2026), phones and tablets (860px and under): the photo row glides slowly left to right on its own,
   looping, with soft fades on both edges (css/mobile/10-why.css). A touch or swipe takes over; it carries on
   2.5 s after the finger lifts. Off screen, hidden tab or reduced motion: it stays still. Desktop is untouched. */
BTC.section('why-row', () => {
  const stage = document.getElementById('whyStage');
  const row = matchMedia('(max-width:860px)'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (!stage || reduce.matches) return;
  let raf = 0, last = 0, held = false, holdT, onScreen = false, cloned = false, half = 0, pos = 0;
  const SPEED = 28; // px per second
  function setup() {
    if (cloned || !row.matches) return;
    [...stage.querySelectorAll('.why-frame')].forEach(f => { const c = f.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.classList.add('why-clone'); stage.appendChild(c); });
    cloned = true;
    stage.classList.add('why-glide');
    requestAnimationFrame(() => { half = stage.scrollWidth / 2; pos = half; stage.scrollLeft = pos; });
  }
  function tick(now) {
    const dt = last ? Math.min(64, now - last) : 16; last = now;
    if (!held && half) {
      pos -= SPEED * dt / 1000;               // content moves to the right
      if (pos <= 0) pos += half;              // loop back seamlessly (the second half is a copy)
      stage.scrollLeft = pos;
    }
    raf = requestAnimationFrame(tick);
  }
  const run = () => { if (!raf && onScreen && row.matches && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
  const halt = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };
  const hold = () => { held = true; clearTimeout(holdT); };
  const release = () => { clearTimeout(holdT); holdT = setTimeout(() => { pos = stage.scrollLeft; if (pos <= 0) pos += half; held = false; }, 2500); };
  stage.addEventListener('touchstart', hold, {passive: true});
  stage.addEventListener('touchend', release, {passive: true});
  stage.addEventListener('pointerdown', hold);
  stage.addEventListener('pointerup', release);
  stage.addEventListener('wheel', () => { hold(); release(); }, {passive: true});
  new IntersectionObserver(es => es.forEach(e => { onScreen = e.isIntersecting; onScreen ? run() : halt(); })).observe(stage);
  document.addEventListener('visibilitychange', () => document.hidden ? halt() : run());
  addEventListener('resize', () => { if (cloned) half = stage.scrollWidth / 2; }, {passive: true});
  row.addEventListener('change', () => { if (row.matches) { setup(); run(); } else halt(); });
  setup();
});

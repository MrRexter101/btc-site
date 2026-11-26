/* BTC homepage: page-wide Thai pattern on one grid.
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working. */
BTC.section('pattern', () => {
/* page pattern: same tile grid in every section, colored by the section's tone, with a seam layer in the previous tone */
(()=>{const main=[...document.querySelectorAll('main > section')]; // every page, in the order the sections appear
const secs=main.concat(document.querySelector('footer')).filter(Boolean);
// blends: each section fades in from the color of the section above it (css 18 reads --from)
const bg=el=>{const c=getComputedStyle(el).backgroundColor;return/rgba?\(0, 0, 0, 0\)|transparent/.test(c)?'#FFFFFF':c};
// a section right under an inner-page hero starts clean: the hero ends on its own edge (a navy fade under a photo hero looked like a stray band)
const afterHero=i=>i>0&&secs[i-1].classList.contains('pg-hero');
secs.forEach((el,i)=>{const prev=i?secs[i-1]:main[0]&&main[0].previousElementSibling&&main[0].previousElementSibling.matches('section')?main[0].previousElementSibling:null;el.style.setProperty('--from',afterHero(i)?bg(el):prev?bg(prev):'#FFFFFF')});
const tone=el=>{const c=getComputedStyle(el).backgroundColor.match(/[\d.]+/g)||[255,255,255,0];if(c.length>3&&+c[3]===0)return'light';return(.3*c[0]+.59*c[1]+.11*c[2])<128?'dark':'light'};
const COL={light:['#282B78',.035],dark:['#C9962E',.09]};
const paint=(d,t)=>{d.style.setProperty('--c',COL[t][0]);d.style.setProperty('--o',COL[t][1])};
const items=secs.map((el,i)=>{if(getComputedStyle(el).position==='static')el.style.position='relative';
  let own=el.querySelector(':scope>.decal.pattern');if(!own){own=document.createElement('span');own.className='decal pattern';own.setAttribute('aria-hidden','true');el.prepend(own)}
  own.classList.add('dec-main');const t=tone(el);paint(own,t);
  const seam=document.createElement('span');seam.className='decal pattern dec-seam';seam.setAttribute('aria-hidden','true');paint(seam,i&&!afterHero(i)?tone(secs[i-1]):t);el.prepend(seam);
  return{el,own,seam}});
const align=()=>items.forEach(({el,own,seam})=>{const y=-((el.getBoundingClientRect().top+scrollY)%360);const pos=`0 ${y}px,0 0`;own.style.webkitMaskPosition=own.style.maskPosition=pos;seam.style.webkitMaskPosition=seam.style.maskPosition=pos});
align();new ResizeObserver(()=>requestAnimationFrame(align)).observe(document.body);})();
});

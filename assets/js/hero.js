/* BTC homepage: hero slideshow, rotating word and hero search.
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working. */
BTC.section('hero', () => {
/* hero slideshow: crossfade, zoom held through the fade, pausable */
(()=>{const s=[...document.querySelectorAll('.slide')],bars=[...document.querySelectorAll('.cap .bars i')],t=document.getElementById('capT'),d=document.getElementById('capD');let i=0,timer;
function next(){const prev=s[i];prev.classList.remove('on');bars[i].classList.remove('on');bars[i].classList.add('done');i=(i+1)%s.length;if(i===0)bars.forEach(x=>x.classList.remove('done'));
 s[i].classList.add('on');void s[i].offsetWidth;s[i].classList.add('zoom');setTimeout(()=>prev.classList.remove('zoom'),1200);bars[i].classList.add('on');
 t.textContent=s[i].dataset.t;d.textContent=s[i].dataset.d;t.parentElement.animate([{opacity:.4},{opacity:1}],{duration:400,easing:'ease-out'});}
function run(){clearInterval(timer);if(!paused)timer=setInterval(next,6500)}
run();
const btn=document.getElementById('pause');btn.addEventListener('click',()=>{paused=!paused;btn.setAttribute('aria-pressed',paused);btn.textContent=paused?'▶':'II';btn.setAttribute('aria-label',paused?'Play the slideshow and moving headline':'Pause the slideshow and moving headline');document.body.classList.toggle('paused',paused);run();});
if(reduce){btn.textContent='▶';btn.setAttribute('aria-pressed','true')}})();

/* rotating field word: single element, skips when the tab is hidden, never stacks */
(()=>{const rot=document.getElementById('rot');const words=['Public Policy','Leadership','M&E','GIS and Drones','Credit Risk','Cyber Security','Green Building','Health Systems','Negotiation'];let i=0,busy=false;
rot.innerHTML='<span class="in">'+words[0]+'</span>';const el=rot.firstElementChild;
setInterval(()=>{if(paused||busy||document.hidden)return;busy=true;i=(i+1)%words.length;
 el.animate([{transform:'none',opacity:1},{transform:'translateY(-60%)',opacity:0}],{duration:280,easing:'cubic-bezier(.77,0,.175,1)',fill:'forwards'}).finished.then(()=>{el.textContent=words[i];
 return el.animate([{transform:'translateY(70%)',opacity:0},{transform:'none',opacity:1}],{duration:520,easing:'cubic-bezier(.23,1,.32,1)',fill:'forwards'}).finished}).then(()=>{busy=false}).catch(()=>{busy=false});},2600);})();

document.getElementById('heroSearch').addEventListener('submit',e=>{e.preventDefault();window.Finder&&Finder.search(document.getElementById('q').value,true);go()});
document.querySelectorAll('.popular button').forEach(b=>b.addEventListener('click',()=>{document.getElementById('q').value=b.textContent;window.Finder&&Finder.search(b.dataset.q,true);go()}));
});

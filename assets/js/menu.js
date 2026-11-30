/* BTC homepage: Courses mega menu and phone menu.
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working. */
BTC.section('menu', () => {
(()=>{const mega=document.getElementById('mega'),card=document.getElementById('topcard'),btn=document.getElementById('coursesBtn'),fields=[...document.querySelectorAll('#cats button[data-g]')],triggers=[btn,...fields];let isOpen=false,cur='mgmt',timer,from=btn;
const PH=['ctb/class-discussion','ctb/visit-hospital','ctb/certificates-1','ctb/group-work','ctb/visit-scg','ctb/class-full'];
function body(key){const g=G.find(x=>x[0]===key),d=groupData(g),k=G.indexOf(g);
 return `<div class="mg-tabs" role="tablist" aria-label="Fields">${G.map(x=>`<button type="button" role="tab" data-g="${x[0]}" aria-selected="${x[0]===key}">${esc(x[1])}<span>${groupData(x).total}</span></button>`).join('')}</div>
 <a class="mg-folder mg-v${k%3}" href="#courses" data-field="${d.fs[0][0]}"><span class="mg-back"></span><span class="mg-pics" aria-hidden="true">${[0,1,2].map(n=>`<img src="/btc-site/assets/img/thumbs/${PH[(k+n)%PH.length]}.jpg" alt="">`).join('')}</span><span class="mg-front"><small>${d.total} courses</small><b>${esc(g[1])}</b><span class="mg-all">See all courses →</span></span></a>
 <div class="mg-links">${d.links.slice(0,9).map(l=>`<a href="#courses" data-field="${l[2]}">${esc(l[0])}<small>${esc(l[1])}</small></a>`).join('')}</div>`;}
function mark(){btn.setAttribute('aria-expanded',String(isOpen));fields.forEach(f=>f.setAttribute('aria-expanded',String(isOpen&&f.dataset.g===cur)))}
function render(){mega.innerHTML=body(cur);mark()}
/* the course fields row (#cats) only shows while Courses is in use */
const catsList=document.querySelector('#cats>ul');let catsT;
catsList.hidden=true; // out of the page while folded; unfolds smoothly when shown
const cats=on=>{clearTimeout(catsT);
 if(on){if(catsList.hidden){catsList.hidden=false;void catsList.offsetWidth}card.classList.add('show-cats')}
 else{card.classList.remove('show-cats');catsT=setTimeout(()=>{if(!card.classList.contains('show-cats'))catsList.hidden=true},400)}};
btn.addEventListener('mouseenter',()=>cats(true));btn.addEventListener('focus',()=>cats(true));
document.querySelectorAll('#mainnav>a').forEach(a=>a.addEventListener('mouseenter',()=>{if(!isOpen)cats(false)}));
function open(key,src){cur=key||cur;from=src||btn;render();mega.classList.add('open');isOpen=true;mark();cats(true)}
function close(focus){if(!isOpen)return;isOpen=false;mega.classList.remove('open');triggers.forEach(t=>t.classList.remove('intent'));mark();if(focus)from.focus()}
const key=t=>t.dataset.g||null;
triggers.forEach(t=>{
 t.addEventListener('click',()=>{clearTimeout(timer);t.classList.remove('intent');if(isOpen&&(t===btn||key(t)===cur))close();else open(key(t),t)});
 t.addEventListener('mouseenter',()=>{if(!matchMedia('(hover:hover)').matches)return;clearTimeout(timer);if(isOpen){if(key(t)&&key(t)!==cur){cur=key(t);from=t;render()}return}t.classList.add('intent');timer=setTimeout(()=>{t.classList.remove('intent');open(key(t),t)},1000)});
 t.addEventListener('mouseleave',()=>{if(!isOpen){clearTimeout(timer);t.classList.remove('intent')}});
 t.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();open(key(t),t);mega.querySelector('[aria-selected=true]').focus()}});
});
mega.addEventListener('mouseover',e=>{const t=e.target.closest('[role=tab]');if(t&&t.dataset.g!==cur){cur=t.dataset.g;const f=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('[role=tab]');render();if(f)mega.querySelector(`[data-g="${cur}"]`).focus()}});
mega.addEventListener('click',e=>{const t=e.target.closest('[role=tab]');if(t){cur=t.dataset.g;render();mega.querySelector(`[data-g="${cur}"]`).focus();return}jump(e)});
card.addEventListener('mouseleave',()=>{clearTimeout(timer);triggers.forEach(t=>t.classList.remove('intent'));timer=setTimeout(()=>{close();cats(false)},300)});card.addEventListener('mouseenter',()=>{if(isOpen)clearTimeout(timer)});
addEventListener('keydown',e=>{if(e.key==='Escape'){close(true);cats(false)}});
document.addEventListener('click',e=>{if(!card.contains(e.target)){close();cats(false)}});
function jump(e){const a=e.target.closest('[data-field]');if(!a)return;e.preventDefault();if(!window.Finder){location.href='/btc-site/courses/?field='+encodeURIComponent(a.dataset.field);return} /* other pages: open the finder page on that field */Finder.showField(a.dataset.field,true);close();br.classList.remove('open');bb.setAttribute('aria-expanded','false');go();}
const br=document.getElementById('browse'),bl=document.getElementById('browseList'),bb=br.querySelector('button');
const HOME=(document.querySelector('#mainnav a[data-nav=home]')||{getAttribute:()=>'/'}).getAttribute('href'); /* '/' here, '/btc-site/' on the GitHub review copy */
const QUICK=[[HOME,'Home'],['/btc-site/about/','About'],['/btc-site/courses/','Courses'],['/btc-site/events/','Events'],['/btc-site/gallery/','Gallery'],['/btc-site/blog/','Blog'],['/btc-site/faqs/','FAQs'],['/btc-site/contact/','Contact Us']]; /* real pages (they were homepage anchors from the one-page mockup) */
const here=location.pathname.replace(/index\.html$/,'');
/* v14: "Courses" is a toggle; the six fields stay folded until it is tapped, with "View all courses" first */
/* v16: each item carries the same line icon as the desktop menu (copied from #mainnav, so there is one source) */
const NAV={Home:'home',About:'about',Courses:'courses',Events:'events',Gallery:'gallery',Blog:'blog',FAQs:'faqs','Contact Us':'contact'};
const ico=t=>{const v=document.querySelector(`#mainnav [data-nav="${NAV[t]}"] svg`);return `<span class="q-ico" aria-hidden="true">${v?v.outerHTML:''}</span>`};
const q=([h,t])=>h==='/btc-site/courses/'?`<button type="button" class="q-courses" aria-expanded="false" aria-controls="mfields">${ico(t)}<span class="q-t">Courses</span></button>`:`<a href="${h}"${here===h?' aria-current="page"':''}>${ico(t)}<span class="q-t">${t}</span></a>`;
bl.innerHTML=`<div class="quick">${QUICK.map(q).join('')}<div class="mfields" id="mfields" hidden><a class="mfields-all" href="/btc-site/courses/">View all courses <span aria-hidden="true">→</span></a>`+G.map(g=>{const d=groupData(g);return `<details><summary><span class="mf-n">${esc(g[1])}</span><em class="mf-c">${d.total}</em></summary>${d.links.slice(0,6).map(l=>l[3]?`<a href="/btc-site/courses/${encodeURIComponent(l[3])}/">${esc(l[0])}</a>`:`<a href="/btc-site/courses/?field=${l[2]}" data-field="${l[2]}">${esc(l[0])}</a>`).join('')}<a href="/btc-site/courses/?field=${d.fs[0][0]}" data-field="${d.fs[0][0]}"><b>All ${esc(g[1].toLowerCase())} courses →</b></a></details>`}).join('')+`</div></div>`; /* v23: course rows open their course page; real hrefs so they work without JS */
const qc=bl.querySelector('.q-courses'),mf=bl.querySelector('#mfields');
qc.addEventListener('click',()=>{const o=qc.getAttribute('aria-expanded')!=='true';qc.setAttribute('aria-expanded',o);mf.hidden=!o;if(o)mf.scrollIntoView({block:'nearest',behavior:'smooth'})});
bb.addEventListener('click',()=>{const o=br.classList.toggle('open');bb.setAttribute('aria-expanded',o)});
bl.addEventListener('click',e=>{if(e.target.closest('.quick>a,.mfields-all')){br.classList.remove('open');bb.setAttribute('aria-expanded','false');return}jump(e)});})();
});

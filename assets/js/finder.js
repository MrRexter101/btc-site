/* BTC homepage: course finder.
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working. */
BTC.section('finder', () => {
/* finder */
/* Finder: needs globals F, byKey, esc, reduce from the page script. */
(()=>{
/* Admin-editable: groups (key, label, field keys) and folder photos (/btc-site/assets/img/<name>.jpg). */
const GROUPS=G; /* one list of course groups, defined with the shared data */
const PHOTOS=['ctb/class-discussion','ctb/visit-hospital','ctb/certificates-1','ctb/group-work','ctb/visit-scg','ctb/class-full']; // small thumbnails (assets/img/thumbs)
const $=id=>document.getElementById(id),total=g=>g[2].reduce((a,k)=>a+byKey[k][2],0);
const tree=$('fdTree'),pick=$('fdPick'),crumb=$('fdCrumb'),folders=$('fdFolders'),wrap=$('fdTableWrap'),q=$('fdQ');
let cur='mgmt',mode='field',tok=0;
const grpOf=k=>GROUPS.find(g=>g[2].includes(k));
const nextIntake=f=>{const d=f[3][0][1].split(' ');return d[0]+' '+d[d.length-1]};
const ph=(f,n)=>{const i=F.indexOf(f);return PHOTOS[(i+n*2)%PHOTOS.length]};

tree.innerHTML=GROUPS.map((g,i)=>`<div class="fd-grp"><button type="button" class="fd-gh" data-g="${g[0]}" aria-expanded="false" aria-controls="fdg-${g[0]}"><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="m4 2 4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${esc(g[1])}</span><em>${total(g)}</em></button><ul id="fdg-${g[0]}" hidden>${g[2].map(k=>`<li><button type="button" class="fd-fi" data-k="${k}" aria-pressed="false"><span>${esc(byKey[k][1])}</span><em>${byKey[k][2]}</em></button></li>`).join('')}</ul></div>`).join('');
pick.innerHTML=GROUPS.map(g=>`<optgroup label="${esc(g[1])}">${g[2].map(k=>`<option value="${k}">${esc(byKey[k][1])} (${byKey[k][2]})</option>`).join('')}</optgroup>`).join('');

function openGroup(key,on){const b=tree.querySelector(`.fd-gh[data-g="${key}"]`);b.setAttribute('aria-expanded',on);$('fdg-'+key).hidden=!on;}
// full catalog (window.BTC_FULL, loaded on /courses/): every course per field, titles link to course pages
const FULL=window.BTC_FULL&&Object.keys(window.BTC_FULL).length?window.BTC_FULL:null,PAGE=20;
const title=c=>c[3]?`<a class="fd-link" href="/btc-site/courses/${encodeURIComponent(c[3])}/">${esc(c[0])}</a>`:esc(c[0]);
function row(c,f){return `<tr><td data-l="Course"><span class="fd-cell"><i class="fd-tile" aria-hidden="true"></i><span><b>${title(c)}</b><small>${esc(f[1])}</small></span></span></td><td data-l="Dates">${esc(c[1])} 2027</td><td data-l="Length">5 days</td><td data-l="Fee">${esc(c[2])}</td><td class="fd-actc"><a class="fd-act" href="#enquire" data-ask="${esc(c[0])}, ${esc(c[1])} 2027">Ask <span class="arr" aria-hidden="true">→</span></a></td></tr>`}
function render(pairs){const all=pairs.length,shown=FULL?pairs.slice(0,PAGE):pairs;
 wrap.innerHTML=table(shown.map(([c,f])=>row(c,f)).join(''))+(FULL&&all>PAGE?`<p class="fd-morewrap"><button type="button" class="btn sm navy fd-more">Show all ${all} courses</button></p>`:'');
 const more=wrap.querySelector('.fd-more');if(more)more.addEventListener('click',()=>{wrap.innerHTML=table(pairs.map(([c,f])=>row(c,f)).join(''))});}
function table(rowsHtml){return `<table class="fd-table"><thead><tr><th>Course</th><th>Dates</th><th>Length</th><th>Fee</th><th><span class="fd-sr">Action</span></th></tr></thead><tbody>${rowsHtml}</tbody></table>`}
function swap(fn){const t=++tok;if(reduce||!wrap.firstChild)return fn();const a=wrap.animate([{opacity:1},{opacity:0}],{duration:120,easing:'ease-out'});a.onfinish=()=>{if(t!==tok)return;fn();wrap.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.23,1,.32,1)'})};}

function cards(g){folders.innerHTML=g[2].map((k,i)=>{const f=byKey[k];return `<button type="button" class="fd-card fd-v${i%3}" data-k="${k}" aria-pressed="${k===cur}" style="--i:${i}"><span class="fd-back"></span><span class="fd-pics" aria-hidden="true">${[0,1,2].map(n=>`<img src="/btc-site/assets/img/thumbs/${ph(f,n)}.jpg" alt="" width="120" height="90" loading="lazy">`).join('')}</span><span class="fd-front"><i class="fd-mark" aria-hidden="true"></i><b>${esc(f[1])}</b><small>${f[2]} courses · next intake ${nextIntake(f)}</small></span></button>`}).join('');}

function showField(key,focus){const f=byKey[key];if(!f)return;const g=grpOf(key),newGroup=mode!=='field'||grpOf(cur)!==g||!folders.children.length;cur=key;mode='field';q.value='';
 tree.querySelectorAll('.fd-fi').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===key));GROUPS.forEach(x=>openGroup(x[0],x===g));pick.value=key;
 crumb.innerHTML=`<button type="button" data-k="mgmt">All courses</button><span aria-hidden="true">›</span><button type="button" data-k="${g[2][0]}">${esc(g[1])}</button><span aria-hidden="true">›</span><span aria-current="page">${esc(f[1])}</span>`;
 $('fdFieldsBox').hidden=false;if(newGroup)cards(g);else folders.querySelectorAll('.fd-card').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===key));
 const list=FULL&&FULL[key]?FULL[key]:f[3];
 $('fdTitle').textContent='Courses';$('fdCount').textContent=FULL?`${list.length} courses in ${f[1]}`:`Next 3 of ${f[2]} in ${f[1]}`;$('fdNote').textContent=FULL?'Every course in this field. Dates and fees are samples until BTC confirms them.':'The next three intakes in this field.';{const all=$('fdAskAll');all.href='/btc-site/courses/?field='+encodeURIComponent(key);all.hidden=!!FULL;}
 swap(()=>{render(list.map(c=>[c,f]))});if(focus)$('fdMain').focus({preventScroll:true});}

function search(v,focus){v=String(v||'').trim();if(!v){if(q.value){q.value=''}return showField(cur,focus)}const ql=v.toLowerCase(),hits=[],seen=new Set();
 F.forEach(f=>(FULL&&FULL[f[0]]?FULL[f[0]]:f[3]).forEach(c=>{if((c[0]+' '+f[1]).toLowerCase().includes(ql)&&!seen.has(c[0])){seen.add(c[0]);hits.push([c,f])}}));mode='search';if(q.value!==v)q.value=v;
 tree.querySelectorAll('.fd-fi').forEach(b=>b.setAttribute('aria-pressed','false'));
 crumb.innerHTML=`<button type="button" data-k="mgmt">All courses</button><span aria-hidden="true">›</span><span aria-current="page">Search: ${esc(v)}</span>`;
 $('fdFieldsBox').hidden=true;$('fdTitle').textContent=`Results for “${v}”`;$('fdCount').textContent=hits.length+(FULL?' found':' found in this sample');$('fdNote').textContent=FULL?'Not what you need? Any topic can run in-house.':'Not listed? BTC runs 730 courses.';{const all=$('fdAskAll');all.href='/btc-site/courses/?q='+encodeURIComponent(v);all.hidden=!!FULL;}
 swap(()=>{if(hits.length)return FULL?render(hits):(wrap.innerHTML=table(hits.slice(0,8).map(h=>row(h[0],h[1])).join('')));wrap.innerHTML=`<div class="fd-empty"><i class="fd-mark" aria-hidden="true"></i><p>No match in this sample list. BTC runs 730 courses, so ask us.</p><a class="btn sm" href="#enquire" data-ask="${esc(v)}">Ask about “${esc(v)}” <span class="arr" aria-hidden="true">→</span></a></div>`});
 if(focus)$('fdMain').focus({preventScroll:true});}

tree.addEventListener('click',e=>{const h=e.target.closest('.fd-gh'),b=e.target.closest('.fd-fi');
 if(h){const g=GROUPS.find(x=>x[0]===h.dataset.g),open=h.getAttribute('aria-expanded')==='true',isCur=mode==='field'&&grpOf(cur)===g;
  if(open&&isCur)openGroup(g[0],false);else showField(isCur?cur:g[2][0]);} /* a field click also swaps the folder cards */
 if(b)showField(b.dataset.k)});
folders.addEventListener('click',e=>{const b=e.target.closest('.fd-card');if(b)showField(b.dataset.k)});
crumb.addEventListener('click',e=>{const b=e.target.closest('button');if(b)showField(b.dataset.k)});
pick.addEventListener('change',()=>showField(pick.value));
$('fdSearch').addEventListener('submit',e=>{e.preventDefault();search(q.value)});
q.addEventListener('input',()=>search(q.value));
window.Finder={showField,search};
// open on ?field=<key> or search ?q=<words> when another page links here
const params=new URLSearchParams(location.search),pf=params.get('field'),pq=params.get('q');
if(pq)search(pq);else showField(byKey[pf]?pf:'mgmt');
})();
});

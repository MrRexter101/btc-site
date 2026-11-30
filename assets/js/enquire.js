/* BTC homepage: 3-step enquiry form and the "Asking about" hand-off.
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working. */
BTC.section('enquire', () => {
/* enquire (agent) */
/* Enquire: 3-step glass form with live sentence. Admin-editable data lives here. */
(()=>{
const EQ={
 sizeLabel:n=>n==1?'1 person':n+' people',
 formats:['Classroom in Bangkok','In-house at our office','Live online','Not sure yet'],
 months:['January 2027','February 2027','March 2027','April 2027','May 2027','June 2027','July 2027','August 2027','September 2027','October 2027','November 2027','December 2027'], // sample list, WordPress can feed intake months
 to:'training@bangkoktrainingcenter.com'
};
const f=document.getElementById('ask'),$=s=>f.querySelector(s),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const panels=[...f.querySelectorAll('.eq-p')],steps=[...f.querySelectorAll('.eq-steps li')],fcourse=document.getElementById('fcourse');
const nameI=document.getElementById('eqName'),mailI=document.getElementById('eqMail'),sizeI=document.getElementById('eqSize'),monthS=document.getElementById('eqMonth');
const next=document.getElementById('eqNext'),back=document.getElementById('eqBack'),send=document.getElementById('eqSend');
let cur=0;
monthS.innerHTML='<option value="">Not sure yet</option>'+EQ.months.map(m=>`<option>${m}</option>`).join('');
document.getElementById('eqFormats').innerHTML=EQ.formats.map((t,i)=>`<label><input type="radio" name="format" value="${t}"${i?'':' checked'}><span>${t}</span></label>`).join('');

/* live sentence */
const val=k=>({size:()=>EQ.sizeLabel(Math.max(1,parseInt(sizeI.value)||1)),org:()=>f.org.value.trim(),course:()=>fcourse.value.trim(),month:()=>monthS.value,format:()=>(f.format.value||'')}[k]());
const hold={size:'',org:'your organization',course:'a course',month:'a month to decide',format:'a format to decide'};
function sum(){f.querySelectorAll('.eq-sum b').forEach(b=>{const k=b.dataset.k,v=val(k),t=v||hold[k];if(b.textContent!==t){b.textContent=t;b.classList.toggle('is-empty',!v);if(!reduce){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}}})}
f.addEventListener('input',sum);f.addEventListener('change',sum);

/* steps */
function show(n,dir){
 panels.forEach((p,i)=>{p.hidden=i!==n;p.classList.remove('in-r','in-l');if(i===n&&!reduce&&dir)p.classList.add(dir>0?'in-r':'in-l')});
 steps.forEach((s,i)=>{s.classList.toggle('on',i===n);s.classList.toggle('past',i<n);const b=s.querySelector('button');i===n?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')});
 f.querySelector('#eqFill').style.setProperty('--p',n/(panels.length-1));
 back.hidden=n===0;next.hidden=n===panels.length-1;send.hidden=n!==panels.length-1;cur=n;
}
function check(i){const ok=i.value.trim()!==''&&i.checkValidity();i.setAttribute('aria-invalid',ok?'false':'true');return ok}
function stepOk(n){if(n!==0)return true;const a=check(nameI),b=check(mailI);if(!a||!b){(a?mailI:nameI).focus();return false}return true}
function go(n,focus=true){if(n===cur||n<0||n>=panels.length)return;if(n>cur&&!stepOk(cur))return;const d=n>cur?1:-1;show(n,d);if(focus)setTimeout(()=>{const t=panels[n].querySelector('input:not([type=radio]),textarea,select');t&&t.focus({preventScroll:true})},reduce?0:60)}
next.addEventListener('click',()=>go(cur+1));back.addEventListener('click',()=>go(cur-1));
steps.forEach((s,i)=>s.querySelector('button').addEventListener('click',()=>go(i)));
[nameI,mailI].forEach(i=>{i.addEventListener('blur',()=>{if(i.value)check(i)});i.addEventListener('input',()=>{if(i.getAttribute('aria-invalid')==='true')check(i)})});
f.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName!=='TEXTAREA'&&e.target.tagName!=='BUTTON'&&cur<panels.length-1){e.preventDefault();go(cur+1)}});

/* group size stepper */
const bump=d=>{sizeI.value=Math.min(999,Math.max(1,(parseInt(sizeI.value)||1)+d));sum()};
document.getElementById('eqMinus').addEventListener('click',()=>bump(-1));document.getElementById('eqPlus').addEventListener('click',()=>bump(1));

/* "Asking about" hand-off used by the rest of the page */
const asking=document.getElementById('asking'),askingT=document.getElementById('askingT');
window.askAbout=function(text){if(!text)return;fcourse.value=text;askingT.textContent=text;asking.classList.add('on');sum()};
document.addEventListener('click',e=>{const a=e.target.closest('[data-ask]');if(!a)return;e.preventDefault();askAbout(a.dataset.ask);if(f.classList.contains('sent')){f.classList.remove('sent');document.getElementById('done').classList.remove('on')}show(0);document.getElementById('enquire').scrollIntoView({behavior:reduce?'auto':'smooth'});setTimeout(()=>nameI.focus({preventScroll:true}),reduce?0:700)});
document.getElementById('askClear').addEventListener('click',()=>{fcourse.value='';asking.classList.remove('on');sum()});

/* submit: same mailto draft as before */
f.addEventListener('submit',e=>{e.preventDefault();if(!stepOk(0)){show(0,-1);nameI.focus();return}
 const d=new FormData(f),body=[...d].map(([k,v])=>`${k}: ${v}`).join('\n'),line=f.querySelector('.eq-sum').textContent;
 const subj='Enquiry: '+(d.get('course')||'course'),msg=line+'\n\n'+body; /* v15: let the visitor pick Gmail, Outlook or their email app (js/mailpick.js) */
 if(BTC.mail)BTC.mail(EQ.to,subj,msg);else location.href=`mailto:${EQ.to}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(msg)}`;
 f.classList.add('sent');const done=document.getElementById('done');done.classList.add('on');done.focus({preventScroll:true})});
show(0);sum();
})();
});

/* BTC homepage: FAQ chat.
   Runs inside BTC.section, so an error here is logged and the rest of the page keeps working. */
BTC.section('faq', () => {
/* faq (agent) */
/* FAQ chat. Admin: edit this array (question, answer). */
const FQ_ITEMS = (window.BTC_HOME && BTC_HOME.faqs && BTC_HOME.faqs.length) ? BTC_HOME.faqs : [ // real FAQs from home-content.js, else these samples
  {q:"Who are the courses for?",a:"Working professionals in government, development and corporate organizations: managers, specialists and teams who need practical skills they can use the week they get back."},
  {q:"Can you help with the visa?",a:"Yes. We issue an invitation letter on company letterhead once your place is confirmed. Most participants apply for a business visa at the Thai embassy in their country."},
  {q:"How do we pay?",a:"By bank transfer against a proforma invoice in your organization's name, in US dollars or Thai baht. Card payment is available for individuals."},
  {q:"Do you only run public courses?",a:"No. Any course can run in-house for your organization, in Bangkok or at your office, sized to your group and adapted to your sector."},
  {q:"What if the visa is refused?",a:"Send us the refusal letter and we move your place to a later date or refund the fee, less bank charges."},
  {q:"What language are courses in?",a:"English by default. Thai or bilingual delivery is available for in-house groups."}
];
(function(){
  const list=document.getElementById('fqList'),stage=document.getElementById('fqStage'); if(!list) return;
  new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){stage.classList.add('in');o.disconnect()}}),{threshold:.3}).observe(stage); /* characters walk in from their own sides */
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  list.innerHTML=FQ_ITEMS.map((it,i)=>`
    <div class="fq-item" data-i="${i}">
      <h3><button type="button" class="fq-q" id="fq-q${i}" aria-expanded="false" aria-controls="fq-a${i}">${esc(it.q)}</button></h3>
      <div class="fq-arow" aria-hidden="true"><div class="fq-ain">
        <div class="fq-region" id="fq-a${i}" role="region" aria-labelledby="fq-q${i}" hidden>
          <span class="fq-dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <div class="fq-reply"><b>BTC team</b><p>${esc(it.a)}</p></div>
        </div>
      </div></div>
    </div>`).join('');
  const items=[...list.querySelectorAll('.fq-item')];
  let timer,t2;
  const talk=who=>{stage.classList.remove('ask','answer');void stage.offsetWidth;stage.classList.add(who);};
  function close(it){
    const b=it.querySelector('.fq-q'),r=it.querySelector('.fq-region');
    b.setAttribute('aria-expanded','false'); it.classList.remove('is-open','is-typing');
    it.querySelector('.fq-arow').setAttribute('aria-hidden','true');
    setTimeout(()=>{ if(!it.classList.contains('is-open')) r.hidden=true; },still.matches?0:320);
  }
  function open(it,instant){
    const b=it.querySelector('.fq-q'),r=it.querySelector('.fq-region');
    items.forEach(o=>{ if(o!==it&&o.classList.contains('is-open')) close(o); });
    clearTimeout(timer); clearTimeout(t2);
    r.hidden=false; b.setAttribute('aria-expanded','true');
    it.querySelector('.fq-arow').setAttribute('aria-hidden','false');
    it.classList.add('is-open');
    if(instant||still.matches){ it.classList.remove('is-typing'); return; }
    it.classList.add('is-typing'); talk('ask');
    t2=setTimeout(()=>talk('answer'),420);
    timer=setTimeout(()=>it.classList.remove('is-typing'),700);
  }
  list.addEventListener('click',e=>{
    const b=e.target.closest('.fq-q'); if(!b) return;
    const it=b.closest('.fq-item');
    it.classList.contains('is-open')?(clearTimeout(timer),close(it)):open(it);
  });
  open(items[0],true);
})();
});

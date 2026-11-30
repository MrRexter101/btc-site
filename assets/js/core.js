/* BTC homepage: shared data and helpers. Every section file needs this one.
   Keep it small: only data and tiny helpers, no page work, so it cannot fail. */

window.BTC = window.BTC || {};

/* Run one section. If it throws, log it and carry on, so one broken section
   never stops the rest of the page. Broken sections are listed on <html data-broken>. */
BTC.section = function (name, run) {
  try { run(); }
  catch (err) {
    console.error('[BTC] the "' + name + '" section failed; the rest of the page still works.', err);
    const html = document.documentElement;
    html.dataset.broken = ((html.dataset.broken || '') + ' ' + name).trim();
  }
};

/* real BTC fields, counts and course titles (short forms); dates and fees are samples.
   Sample dates are real Monday to Friday weeks in 2027, spread across each month. */
const F=[
 ['mgmt','Management and leadership',43,[['Construction Project Management','4 to 8 Jan','USD 1,450'],['IT Project Management and ITIL','8 to 12 Feb','USD 1,450'],['Oil and Gas Project Management','15 to 19 Mar','USD 1,650']]],
 ['eng','Construction and engineering',93,[['Water Hammer and Surge Analysis','11 to 15 Jan','USD 1,550'],['AutoCAD MEP for Detailing','15 to 19 Feb','USD 1,350'],['Pump Operation and Maintenance','22 to 26 Mar','USD 1,450']]],
 ['it','IT and cyber security',61,[['Smart Water Metering and IoT','18 to 22 Jan','USD 1,550'],['Drone (UAV) Surveying and Mapping','22 to 26 Feb','USD 1,750'],['GIS with QGIS and ArcGIS','1 to 5 Mar','USD 1,450']]],
 ['infra','Infrastructure',43,[['Remote Sensing','25 to 29 Jan','USD 1,550'],['Drone (UAV) Surveying and Mapping','1 to 5 Feb','USD 1,750'],['GIS with QGIS and ArcGIS','8 to 12 Mar','USD 1,450']]],
 ['water','Energy and water',42,[['Water Hammer and Surge Analysis','4 to 8 Jan','USD 1,550'],['Smart Water Metering and IoT','8 to 12 Feb','USD 1,550'],['Pump Operation and Maintenance','15 to 19 Mar','USD 1,450']]],
 ['fin','Accounting and finance',39,[['Cost Control and Financial Reporting','11 to 15 Jan','USD 1,390'],['Payroll Management and Administration','15 to 19 Feb','USD 1,250'],['Petroleum Economics','22 to 26 Mar','USD 1,650']]],
 ['health','Education and healthcare',37,[['Healthcare Quality Assurance','18 to 22 Jan','USD 1,450'],['Nutrition-Sensitive M&E','22 to 26 Feb','USD 1,390'],['Environmental Health and Sanitation','1 to 5 Mar','USD 1,390']]],
 ['env','Climate and environment',32,[['Green Building','25 to 29 Jan','USD 1,450'],['Environmental Impact Assessment','1 to 5 Feb','USD 1,450'],['Landslide Mitigation','8 to 12 Mar','USD 1,550']]],
 ['agri','Agriculture and forestry',32,[['Climate-Smart Agriculture','4 to 8 Jan','USD 1,390'],['Agribusiness Development','8 to 12 Feb','USD 1,590'],['Livestock and Dairy Production','15 to 19 Mar','USD 1,590']]],
 ['gov','Governance',31,[['Public Policy Formulation and Analysis','11 to 15 Jan','USD 1,450'],['Health Systems Governance','15 to 19 Feb','USD 1,450'],['Public Sector HR Management','22 to 26 Mar','USD 1,390']]],
 ['comm','Community development',30,[['WASH in Emergencies','18 to 22 Jan','USD 1,390'],['Community Nutrition and Food Security','22 to 26 Feb','USD 1,390'],['Livelihoods and Social Protection','1 to 5 Mar','USD 1,390']]],
 ['bank','Banking and insurance',30,[['Credit and Loan Management','25 to 29 Jan','USD 1,450'],['Insurance and Bancassurance','1 to 5 Feb','USD 1,450'],['Banking Operations and Risk','8 to 12 Mar','USD 1,550']]],
 ['biz','Business and communication',25,[['Business Writing','4 to 8 Jan','USD 1,250'],['Negotiation and Conflict Resolution','8 to 12 Feb','USD 1,250'],['Time Management','15 to 19 Mar','USD 1,190']]],
 ['me','M&E and performance',24,[['Theory of Change and Logframe Design','11 to 15 Jan','USD 1,390'],['Nutrition-Sensitive M&E','15 to 19 Feb','USD 1,390'],['Project Planning with Primavera P6','22 to 26 Mar','USD 1,550']]]];
const byKey=Object.fromEntries(F.map(f=>[f[0],f]));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let paused=reduce;

/* scroll to the course finder */
const go=()=>{const c=document.getElementById('courses');if(c)c.scrollIntoView({behavior:reduce?'auto':'smooth'})}; // no course finder on this page: nothing to scroll to

/* course groups: used by the mega menu and the finder */
const G=[['mgmt','Management',['mgmt','biz','me']],['eng','Engineering',['eng','infra','water']],['gov','Government and development',['gov','comm','agri','env']],['fin','Finance',['fin','bank']],['health','Health',['health']],['tech','Technology',['it']]];
function groupData(g){const fs=g[2].map(k=>byKey[k]);const total=fs.reduce((a,f)=>a+f[2],0);const links=[];fs.forEach(f=>f[3].forEach(c=>{if(!links.find(x=>x[0]===c[0]))links.push([c[0],f[1],f[0],c[3]])}));return {fs,total,links:links.slice(0,12)};}

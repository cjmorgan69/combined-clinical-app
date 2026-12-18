// Shared renderer for every guideline page.
// Each page defines window.G before loading this file:
//   title, crumb, code, intro, sources[{s,name,url,meta}], noMatch (optional),
//   guide[{h, alert, items[{t, s, pri, sub[]}]}], prin (HTML), flags (HTML, optional),
//   meds[[name, dose, route, when, s]], medNote, calc {note, fn(weightKg) -> [{label, value, note, hot}]} (optional),
//   diffs[[topic, pre-hospital, hospital]] (optional)
// s is 'ph' (pre-hospital), 'ed' (hospital) or omitted (both / shared).
{
const G=window.G;
const T=s=>s==='ph'?'<i class="tag ph">Pre-hospital</i>':s==='ed'?'<i class="tag ed">Hospital</i>':'';
const ICON={
 med:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-40 12 12)"/><path d="M9.2 8.6l5.6 6.8"/></svg>',
 calc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/></svg>',
 tools:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>'};
const tabs=[['guide','Guideline'],['prin','Principle']].concat(G.flags?[['flags','Red flags']]:[]);
const bots=[['med','Medicines']].concat(G.calc?[['calc','Calculators']]:[]).concat([['tools','Sources']]);
const srcCards=G.sources.map(x=>`<a href="${x.url}"><b>${x.name}</b><span>${T(x.s)} ${x.meta}</span></a>`).join('')+(G.noMatch?`<div class="none"><i class="tag ed" style="margin:0 6px 0 0">Hospital</i>${G.noMatch}</div>`:'');

document.title=G.title+' combined reference';
document.body.innerHTML=`<div class="wrap">
 <div>
  <a class="back" href="../index.html">‹ All guidelines</a>
  <main class="app" aria-label="Guideline screen">
   <header class="top">
    <div class="crumb">${G.crumb}</div>
    <h1>${G.title}</h1>
    <div class="code">${G.code}</div>
    <div class="seg" role="group" aria-label="Setting">
     <button id="lv-both" data-lv="both">Both</button><button id="lv-ph" data-lv="ph">Pre-hospital</button><button id="lv-ed" data-lv="ed">Hospital</button>
    </div>
    <div class="tabs" role="tablist">${tabs.map(t=>`<button role="tab" id="t-${t[0]}" data-tab="${t[0]}">${t[1]}</button>`).join('')}</div>
   </header>
   <div class="body" id="view"></div>
   <nav class="bot" aria-label="Sections" style="grid-template-columns:repeat(${bots.length},minmax(0,1fr))">${bots.map(b=>`<button id="b-${b[0]}" data-bot="${b[0]}">${ICON[b[0]]}${b[1]}</button>`).join('')}</nav>
  </main>
 </div>
 <aside class="side">
  <h2>${G.title}</h2>
  <p>${G.intro}</p>
  <div class="legend"><span><i class="tag ph" style="margin:0">Pre-hospital</i> ambulance guideline</span><span><i class="tag ed" style="margin:0">Hospital</i> ED nurse-initiated protocol</span><span>No tag: both agree</span></div>
  <p class="warn"><b>Design prototype only, not for clinical use.</b> Wording is a paraphrase of the public sources below. Always use the current published guideline and your local policies and scope of practice.</p>
  <div class="src">${srcCards}</div>
 </aside>
</div>`;

let lv='both',tab='guide',bot='';
try{lv=localStorage.getItem('ccr-lv')||'both'}catch(e){}
const out=s=>s&&lv!=='both'&&s!==lv;
const li=i=>`<li class="${i.pri?'pri ':''}${out(i.s)?'out':''}">${i.t}${T(i.s)}${i.sub?`<ul>${i.sub.map(li).join('')}</ul>`:''}</li>`;
const v=document.getElementById('view');

function medTable(){return `<h2>Medicines</h2>${G.medNote?`<p class="note">${G.medNote}</p>`:''}<table class="stack"><thead><tr><th>Medicine</th><th>Dose</th><th>Route</th><th>When</th></tr></thead><tbody>${G.meds.map(m=>`<tr class="${out(m[4])?'out':''}"><td><b>${m[0]}</b>${T(m[4])}</td><td>${m[1]}</td><td>${m[2]}</td><td>${m[3]}</td></tr>`).join('')}</tbody></table>`}
function toolsView(){return `<h2>Sources in this page</h2><div class="src">${srcCards}</div>`+
 (G.diffs?`<h2>Where the sources differ</h2><table class="stack"><thead><tr><th>Topic</th><th>Pre-hospital</th><th>Hospital</th></tr></thead><tbody>${G.diffs.map(d=>`<tr><td>${d[0]}</td><td>${d[1]}</td><td>${d[2]}</td></tr>`).join('')}</tbody></table>`:'')+
 '<p class="note">Design prototype only, not for clinical use.</p>'}
function doCalc(){const w=parseFloat(document.getElementById('wt')?.value),r=document.getElementById('cres');if(!r)return;
 if(!(w>0)){r.innerHTML='<div><span>Enter a weight to see doses.</span></div>';return}
 r.innerHTML=G.calc.fn(w).map(x=>`<div class="${x.hot?'hot':''}"><span>${x.label}</span><strong>${x.value}</strong><span>${x.note||''}</span></div>`).join('')}

function render(){
 document.querySelectorAll('[data-lv]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lv===lv));
 document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',!bot&&b.dataset.tab===tab));
 document.querySelectorAll('[data-bot]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.bot===bot));
 if(bot==='med')v.innerHTML=medTable();
 else if(bot==='calc'){if(!document.getElementById('wt'))v.innerHTML=`<h2>Dose calculator</h2><p class="note">${G.calc.note}</p><label for="wt">Patient weight (kg)</label><input id="wt" type="number" inputmode="decimal" min="1" max="250" step="0.5" value="${G.calc.start||70}"><div class="res" id="cres"></div>`;doCalc();return}
 else if(bot==='tools')v.innerHTML=toolsView();
 else if(tab==='prin')v.innerHTML=G.prin;
 else if(tab==='flags')v.innerHTML=G.flags;
 else v.innerHTML=(lv==='both'?'':`<p class="note">Showing ${lv==='ph'?'pre-hospital':'hospital'} setting. Steps from the other setting are faded.</p>`)+
  (lv==='ed'&&G.noMatch?`<p class="note">${G.noMatch}</p>`:'')+
  G.guide.map(s=>`<h2 class="${s.alert?'alert':''}">${s.h}</h2><ul class="g">${s.items.map(li).join('')}</ul>`).join('');
}
document.querySelectorAll('[data-lv]').forEach(b=>b.addEventListener('click',()=>{lv=b.dataset.lv;try{localStorage.setItem('ccr-lv',lv)}catch(e){}if(bot==='calc')bot='';render()}));
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{tab=b.dataset.tab;bot='';render()}));
document.querySelectorAll('[data-bot]').forEach(b=>b.addEventListener('click',()=>{bot=bot===b.dataset.bot?'':b.dataset.bot;v.innerHTML='';render()}));
v.addEventListener('input',e=>{if(e.target.id==='wt')doCalc()});
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document.body,{childList:true,subtree:true});
render();
}

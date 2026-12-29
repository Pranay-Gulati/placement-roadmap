(()=>{
const D=window.DATA, $=s=>document.querySelector(s), KEY='roadmap-v1';
let S={done:{},star:{},theme:''};
try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){alert('Could not save progress in this browser.')}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stepKeys=t=>t.steps.map((_,i)=>t.id+':'+i);
const cnt=ks=>ks.filter(k=>S.done[k]).length;
const pct=ks=>ks.length?Math.round(100*cnt(ks)/ks.length):0;
const bar=p=>`<span class="pb"><i style="width:${p}%"></i></span>`;
const now=new Date(), nowKey=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
const core=D.topics.filter(t=>t.month!=='elective');
const probKeys=ps=>ps.map(p=>'q:'+p.id);
const monthKeys=m=>[...D.topics.filter(t=>t.month===m.key).flatMap(stepKeys),...probKeys(D.problems.filter(p=>p.m===m.key))];
const check=k=>`<input type="checkbox" data-k="${esc(k)}" ${S.done[k]?'checked':''}>`;
const open=new Set();

function stats(){
  const steps=core.flatMap(stepKeys), probs=probKeys(D.problems), proj=D.projects.flatMap(stepKeys);
  const due=D.months.filter(m=>m.key!=='elective'&&m.key<nowKey).flatMap(monthKeys);
  const behind=due.length-cnt(due);
  const pace=nowKey<'2027-01'?['Not started','Begins January 2027']:behind?[behind+' items behind','From months already over']:['On track','Nothing overdue'];
  const card=(t,ks)=>`<div class="stat"><small>${t}</small><b>${cnt(ks)}/${ks.length}</b>${bar(pct(ks))}</div>`;
  $('#stats').innerHTML=card('Roadmap steps',steps)+card('DSA sheet items',probs)+card('Project milestones',proj)+
    `<div class="stat"><small>Schedule</small><b>${pace[0]}</b><small>${pace[1]}</small></div>`;
}
function roadmap(){
  return D.months.map(m=>{
    const ts=D.topics.filter(t=>t.month===m.key), qs=D.problems.filter(p=>p.m===m.key);
    const nodes=ts.map(t=>{const k=stepKeys(t),p=pct(k);
      return `<button class="node ${p===100?'done':(m.key!=='elective'&&m.key<nowKey?'late':'')}" data-topic="${t.id}"><b>${esc(t.title)}</b><small>${esc(t.track)} · ${cnt(k)}/${k.length}</small>${bar(p)}</button>`}).join('');
    const q=qs.length?`<button class="node ${pct(probKeys(qs))===100?'done':''}" data-dsa="${m.key}"><b>DSA: ${esc(m.dsa.join(', '))}</b><small>${cnt(probKeys(qs))}/${qs.length} items</small>${bar(pct(probKeys(qs)))}</button>`:'';
    return `<section class="month ${m.key===nowKey?'now':''}"><div class="head"><b>${esc(m.label)} · ${esc(m.title)}</b><p>${esc(m.goal)}</p></div><div class="nodes">${q}${nodes}</div></section>`;
  }).join('');
}
let filter='all';
const link=(u,t,c='')=>u?`<a class="${c}" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`:'';
const label=k=>D.months.find(m=>m.key===k).label;
function row(x){
  return `<div class="row">${check('q:'+x.id)}${link(x.lc||x.a||x.v,x.t,'grow')||`<span class="grow">${esc(x.t)}</span>`}<span class="note">${x.k==='L'?'Lesson':label(x.m)}</span><span class="${x.d}">${x.d}</span>${link(x.lc&&x.a,'Article')}${link(x.v,'Video')}<button class="star ${S.star[x.id]?'on':''}" data-star="${esc(x.id)}" aria-label="Star for revision">★</button></div>`;
}
function dsa(){
  const secs=[...new Set(D.problems.map(x=>x.p))];
  return `<div class="tools"><select id="filter">${[['all','Everything'],['month','This month'],['todo','Not done'],['star','Starred for revision']].map(([v,t])=>`<option value="${v}" ${filter===v?'selected':''}>${t}</option>`).join('')}</select></div>
  <p class="note">${link('https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet',"Striver's A2Z sheet")} (takeUforward): ${D.problems.length} lessons and problems, in your study order. Titles open LeetCode where the sheet links it, otherwise the article or video. Some articles may need a takeUforward plan.</p>`+
  secs.map(p=>{const all=D.problems.filter(x=>x.p===p);
    const month=nowKey<'2027-01'?'2027-01':nowKey;
    const list=all.filter(x=>filter==='all'||(filter==='month'?x.m===month:filter==='todo'?!S.done['q:'+x.id]:S.star[x.id]));
    if(!list.length&&filter!=='all') return '';
    const first=label(all[0].m), last=label(all[all.length-1].m);
    let sub=null;
    return `<details data-pat="${esc(p)}" ${open.has(p)?'open':''}><summary>${esc(p)} <span class="note">${first===last?first:first+' to '+last} · ${cnt(probKeys(all))}/${all.length}</span></summary>${list.map(x=>{const h=x.sub!==sub?`<h3>${esc(sub=x.sub)}</h3>`:'';return h+row(x)}).join('')}</details>`}).join('')||'<p class="note">Nothing here.</p>';
}
function projects(){
  return D.projects.map(p=>`<h2>${esc(p.title)}</h2><div class="note">${esc(p.when)} · ${esc(p.skills)}</div>${p.steps.map((s,i)=>`<label class="step">${check(p.id+':'+i)}<span>${esc(s)}</span></label>`).join('')}`).join('');
}
function demand(){
  const m=D.meta;
  return `<p class="note">Keyword scan of ${m.files} documents from ${m.companies} companies. ${m.tech} companies had wording for software, data or AI roles; counts below are companies out of those ${m.tech} that mention each skill anywhere in their documents. Treat them as a guide to priority, not exact requirements.</p>`+
  D.demand.map(d=>`<details><summary>${esc(d.name)} <span class="note">${d.n} companies · ${Math.round(100*d.n/m.tech)}%</span>${bar(100*d.n/m.tech)}</summary>
  <p>Covered in: ${d.topics.map(id=>id==='dsa'?'<a href="#dsa">DSA A2Z</a>':`<a href="#roadmap" data-topic="${id}">${esc(D.topics.find(t=>t.id===id).title)}</a>`).join(', ')}</p>
  <p>${d.companies.map(c=>`<span class="tag">${esc(c)}</span>`).join('')}</p></details>`).join('')+
  `<p class="note">JD source: <a href="https://github.com/arihant1602/cramkit-placements" target="_blank" rel="noopener">CramKit placements</a>, gathered from the student-run VIT Placement Tracker 2026-27.</p>`;
}
function backup(){
  return `<h2>Backup and sync</h2><p>Progress is saved in this browser only. To move it to another device, export here and import there.</p>
  <div class="tools"><button id="export">Export progress</button><button id="import">Import progress</button><button id="reset">Reset all</button><input type="file" id="file" accept=".json" hidden></div>`;
}
const views={roadmap,dsa,projects,demand,backup};
const view=()=>views[location.hash.slice(1)]?location.hash.slice(1):'roadmap';
function render(){
  stats(); $('#main').innerHTML=views[view()]();
  document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+view()));
}
let current=null;
function drawer(id){
  current=id; const d=$('#drawer'); if(!id){d.hidden=true;return}
  const t=D.topics.find(x=>x.id===id);
  d.hidden=false;
  d.innerHTML=`<button data-close>Close</button><h2>${esc(t.title)}</h2><p>${t.tags.map(g=>{const x=D.demand.find(y=>y.name===g);return `<span class="tag">${esc(g)} · ${x.n} companies</span>`}).join('')}</p>
  ${t.steps.map((s,i)=>{const [art,vid]=t.links[i];return `<div class="row"><label class="step grow">${check(t.id+':'+i)}<span>${esc(s)}</span></label>${link(art,'Article')}${link(vid,'Video')}</div>`}).join('')}
  <details class="more"><summary>Full courses and books for this topic</summary>${[['Read',t.read],['Watch',t.watch]].map(([h,l])=>`<h3>${h}</h3><ul>${l.map(([n,u])=>`<li>${link(u,n)}</li>`).join('')}</ul>`).join('')}</details>`;
}
document.addEventListener('click',e=>{
  const q=s=>e.target.closest(s); let el;
  if(el=q('[data-topic]')) return drawer(el.dataset.topic);
  if(q('[data-close]')) return drawer(null);
  if(el=q('[data-dsa]')){open.clear();D.months.find(m=>m.key===el.dataset.dsa).dsa.forEach(p=>open.add(p));location.hash='dsa';return}
  if(el=q('[data-star]')){const k=el.dataset.star;S.star[k]?delete S.star[k]:S.star[k]=1;save();render();return}
  if(q('#theme')){S.theme=S.theme==='light'?'dark':'light';document.documentElement.dataset.theme=S.theme;save();return}
  if(q('#export')){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='roadmap-progress.json';a.click();return}
  if(q('#import')) return $('#file').click();
  if(q('#reset')&&confirm('Delete all saved progress in this browser?')){S.done={};S.star={};save();render()}
});
document.addEventListener('change',async e=>{
  const t=e.target;
  if(t.dataset.k){t.checked?S.done[t.dataset.k]=1:delete S.done[t.dataset.k];save();const y=scrollY,dy=$('#drawer').scrollTop;render();drawer(current);$('#drawer').scrollTop=dy;scrollTo(0,y)}
  else if(t.id==='filter'){filter=t.value;render()}
  else if(t.id==='file'&&t.files[0]){try{const j=JSON.parse(await t.files[0].text());if(!j.done||typeof j.done!=='object')throw 0;S.done=j.done;S.star=j.star||{};save();render();alert('Progress imported.')}catch(x){alert('That file is not a progress export.')}}
});
document.addEventListener('toggle',e=>{const p=e.target.dataset&&e.target.dataset.pat;if(p)e.target.open?open.add(p):open.delete(p)},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')drawer(null)});
addEventListener('hashchange',()=>{if(current&&view()!=='roadmap')drawer(null);render()});
document.documentElement.dataset.theme=S.theme||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');
render();
})();

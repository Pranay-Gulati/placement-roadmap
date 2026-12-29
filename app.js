(()=>{
const D=window.DATA, $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s), KEY='roadmap-v1';
let S={done:{},star:{},theme:''};
try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
const notice=t=>{$('#notice').textContent=t;$('#notice').hidden=!t};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){notice('Progress could not be saved in this browser. Use Backup to export it before you leave.')}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Progress keys. Saved ticks depend on these, so do not change them.
const stepKeys=t=>t.steps.map((_,i)=>t.id+':'+i);
const probKeys=ps=>ps.map(p=>'q:'+p.id);
const cnt=ks=>ks.filter(k=>S.done[k]).length;
const pct=ks=>ks.length?100*cnt(ks)/ks.length:0;

const now=new Date(), nowKey=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
const dated=D.months.filter(m=>m.key!=='elective'), first=dated[0].key, last=dated[dated.length-1].key;
const thisMonth=nowKey<first?first:nowKey>last?last:nowKey;
const topicsOf=m=>D.topics.filter(t=>t.month===m.key), probsOf=m=>D.problems.filter(p=>p.m===m.key);
const monthKeys=m=>[...topicsOf(m).flatMap(stepKeys),...probKeys(probsOf(m))];
const label=k=>D.months.find(m=>m.key===k).label;
const HINDI=['जनवरी','फ़रवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर'];
const FULL=['January','February','March','April','May','June','July','August','September','October','November','December'];
let sel=thisMonth, filter='all', query='';
const open=new Set();

// Counters and bars register the keys they cover, so a tick updates them in place.
let groups=[];
const group=ks=>groups.push(ks)-1;
const count=ks=>`<span class="n" data-n="${group(ks)}"></span>`;
const bar=ks=>`<span class="bar"><i data-w="${group(ks)}"></i></span>`;
const check=(k,name)=>`<input type="checkbox" data-k="${esc(k)}"${name?` aria-label="${esc(name)}"`:''} ${S.done[k]?'checked':''}>`;
const link=(u,t,about='')=>u?`<a class="go" href="${esc(u)}" target="_blank" rel="noopener"${about?` aria-label="${esc(t+': '+about)}"`:''}>${esc(t)}</a>`:'';

function refresh(){
  $$('[data-n]').forEach(e=>{const g=groups[e.dataset.n],c=cnt(g);e.textContent=c+'/'+g.length;e.classList.toggle('full',c===g.length)});
  $$('[data-w]').forEach(e=>e.style.width=pct(groups[e.dataset.w])+'%');
  $$('[data-p]').forEach(e=>{const v=pct(groups[e.dataset.p]);e.style.setProperty('--p',v+'%');e.classList.toggle('full',v===100);if(e.classList.contains('big'))e.textContent=Math.round(v)+'%'});
  const p=$('#pace'); if(p)p.innerHTML=pace().map((t,i)=>i?`<small>${t}</small>`:`<b>${t}</b>`).join('');
}
function pace(){
  if(nowKey<first){
    const [y,m]=first.split('-'), d=Math.round((new Date(y,m-1,1)-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/864e5);
    return [`Starts in ${d} day${d===1?'':'s'}`,`1 ${FULL[m-1]} ${y}`];
  }
  const due=dated.filter(m=>m.key<nowKey).flatMap(monthKeys), n=due.length-cnt(due);
  return n?[`${n} item${n===1?'':'s'} behind`,'From months already over']:['On track','Nothing overdue'];
}

function stepRows(id,steps,links){
  return steps.map((s,i)=>{const [a,v]=(links&&links[i])||[];
    return `<li class="row"><label>${check(id+':'+i)}<span>${esc(s)}</span></label>${link(a,'Article',s)}${link(v,'Video',s)}</li>`}).join('');
}
const ring=(ks,cls='')=>`<span class="ring ${cls}" data-p="${group(ks)}" aria-hidden="true"></span>`;
function topic(t,first){
  const asked=t.tags.map(g=>{const x=D.demand.find(y=>y.name===g);return x?`${esc(g)} at ${x.n} companies`:''}).filter(Boolean).join(', ');
  const id='t|'+t.id, isOpen=open.has(id)||(first&&!open.has('shut|'+id));
  return `<details class="card" id="t-${esc(t.id)}" data-pat="${esc(id)}" ${isOpen?'open':''}><summary>${ring(stepKeys(t))}<span class="name">${esc(t.title)}<small>${esc(t.track)}</small></span>${count(stepKeys(t))}</summary>
  <div class="body">${asked?`<p class="asked">Asked for: ${asked}</p>`:''}<ul>${stepRows(t.id,t.steps,t.links)}</ul>
  <details class="more"><summary>Full courses and books</summary><ul>${[['Read',t.read],['Watch',t.watch]].map(([h,l])=>l.map(([n,u])=>`<li><span>${h}:</span> <a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('')).join('')}</ul></details></div></details>`;
}
const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-linejoin="round" d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1.1 6.3L12 17.4 6.4 20.4l1.1-6.3L3 9.7l6.200-.9z"/></svg>';
function problem(x,when){
  const u=x.lc||x.a||x.v, on=!!S.star[x.id];
  const info=[x.k==='L'?'Lesson':'',x.d?`<span class="${esc(x.d)}">${esc(x.d)}</span>`:'',when?esc(label(x.m)):''].filter(Boolean).join(' · ');
  return `<div class="row"><div class="t">${check('q:'+x.id,x.t)}<span>${u?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(x.t)}</a>`:esc(x.t)}<small>${info}</small></span></div>${x.lc?link(x.a,'Article',x.t):''}${link(x.v,'Video',x.t)}<button type="button" class="star ${on?'on':''}" data-star="${esc(x.id)}" aria-pressed="${on}" aria-label="Star ${esc(x.t)} for revision">${STAR}</button></div>`;
}
function problems(list,when){
  let sub=null;
  return list.map(x=>(x.sub!==sub?`<h4 class="h">${esc(sub=x.sub)}</h4>`:'')+problem(x,when)).join('');
}
function pattern(p,all,list,o){
  const a=label(all[0].m), b=label(all[all.length-1].m);
  return `<details class="card" data-pat="${esc(o.id)}" ${o.open?'open':''}><summary>${ring(probKeys(all))}<span class="name">${esc(p)}${o.when?`<small>${a===b?a:a+' to '+b}</small>`:''}</span>${count(probKeys(all))}</summary><div class="body">${problems(list,o.when)}</div></details>`;
}
function nextItems(m){
  const all=[...topicsOf(m).flatMap(t=>t.steps.map((x,i)=>({k:t.id+':'+i,text:x,from:t.title,a:t.links[i]?.[0],v:t.links[i]?.[1]}))),
    ...probsOf(m).map(x=>({k:'q:'+x.id,text:x.t,from:'DSA: '+x.p,a:x.lc||x.a,v:x.v}))];
  const todo=all.filter(x=>!S.done[x.k]);
  const t=todo.filter(x=>!x.k.startsWith('q:')), q=todo.filter(x=>x.k.startsWith('q:'));
  return [...t.slice(0,q.length?2:3),...q,...t.slice(2)].slice(0,3);
}
function upNext(){
  const m=D.months.find(x=>x.key===sel), l=nextItems(m);
  return l.length?`<ul>${l.map(x=>`<li class="row"><label>${check(x.k)}<span>${esc(x.text)}<small>${esc(x.from)}</small></span></label>${link(x.a,x.k.startsWith('q:')?'Solve':'Article',x.text)}${link(x.v,'Video',x.text)}</li>`).join('')}</ul>`
    :`<p class="alldone">${monthKeys(m).length?'Everything in this month is done. Well done.':'Nothing scheduled. Use the month to catch up.'}</p>`;
}
function months(){
  return `<nav class="months" id="months" aria-label="Months">${D.months.map(x=>{const ks=monthKeys(x),e=x.key==='elective';
    return `<button type="button" data-m="${x.key}" ${x.key===sel?'aria-current="true"':''} aria-label="${esc(x.label+', '+x.title)}">${ring(ks)}<span><b>${e?'Any':x.label.slice(0,3)}</b><small>${e?'time':x.key.slice(0,4)}</small></span></button>`}).join('')}</nav>`;
}
function overview(){
  const steps=D.topics.filter(t=>t.month!=='elective').flatMap(stepKeys), probs=probKeys(D.problems), proj=D.projects.flatMap(stepKeys);
  const stat=(t,ks)=>`<div><b>${count(ks)}</b><span>${t}</span>${bar(ks)}</div>`;
  return `<div class="stats">${stat('Roadmap steps',steps)}${stat('DSA items',probs)}${stat('Project milestones',proj)}<div id="pace"></div></div>`;
}
function roadmap(){
  const m=D.months.find(x=>x.key===sel), ts=topicsOf(m), qs=probsOf(m), ks=monthKeys(m);
  const pats=[...new Set(qs.map(x=>x.p))];
  const firstT=ts.find(t=>cnt(stepKeys(t))<t.steps.length);
  const topics=ts.map(t=>topic(t,t===firstT)).join('');
  const dsa=pats.map((p,i)=>{const l=qs.filter(x=>x.p===p),id=m.key+'|'+p;return pattern(p,l,l,{id,open:open.has(id)||(i===0&&!open.has('shut|'+id))})}).join('');
  return `<div class="wrap">${months()}
  <section class="hero"><div class="intro"><p class="when">${m.key==='elective'?'Anytime':esc(m.label)}</p><h1>${esc(m.title)}</h1><p class="goal">${esc(m.goal)}</p>
  ${ks.length?`<div class="month-progress">${ring(ks,'big')}<p>${count(ks)}<small>done this month</small></p></div>`:''}</div>
  <div class="next"><h2>Up next</h2><div id="next">${upNext()}</div></div></section>
  <div class="cols ${ts.length&&qs.length?'':'one'}">${ts.length?`<section><h2>Topics</h2>${topics}</section>`:''}${qs.length?`<section><h2>DSA practice</h2>${dsa}</section>`:''}</div>
  <h2>Whole roadmap</h2>${overview()}</div>`;
}
function dsaList(){
  const q=query.trim().toLowerCase(), narrow=q||filter!=='all';
  return [...new Set(D.problems.map(x=>x.p))].map(p=>{
    const all=D.problems.filter(x=>x.p===p);
    const list=all.filter(x=>(filter==='all'||(filter==='month'?x.m===thisMonth:filter==='todo'?!S.done['q:'+x.id]:S.star[x.id]))&&(!q||(x.t+' '+x.sub+' '+x.p).toLowerCase().includes(q)));
    return list.length?pattern(p,all,list,{id:p,when:true,open:open.has(p)||q||(narrow&&filter!=='todo')}):'';
  }).join('')||`<p>${filter==='star'&&!q?'No starred problems yet. Tap the star on any problem to keep it here for revision.':'No problems match.'}</p>`;
}
function dsa(){
  return `<div class="wrap page"><h1>DSA A2Z</h1><p class="lead"><a href="https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet" target="_blank" rel="noopener">Striver's A2Z sheet</a> by takeUforward: ${D.problems.length} lessons and problems, in your study order. Titles open LeetCode where the sheet links it, otherwise the article or video. Some articles may need a takeUforward plan.</p>
  <div class="tools"><input type="search" id="q" placeholder="Search problems" aria-label="Search problems" value="${esc(query)}"><select id="filter" aria-label="Show">${[['all','Everything'],['month',label(thisMonth)],['todo','Not done'],['star','Starred for revision']].map(([v,t])=>`<option value="${v}" ${filter===v?'selected':''}>${t}</option>`).join('')}</select></div><div id="list">${dsaList()}</div></div>`;
}
function projects(){
  return `<div class="wrap page"><h1>Projects</h1><div class="projects">${D.projects.map(p=>`<section class="topic"><div class="th"><h3>${esc(p.title)}</h3>${count(stepKeys(p))}<p class="sub">${esc(p.when)}. ${esc(p.skills)}</p>${bar(stepKeys(p))}</div><ul>${stepRows(p.id,p.steps)}</ul></section>`).join('')}</div></div>`;
}
function demand(){
  const m=D.meta, max=Math.max(...D.demand.map(d=>d.n));
  return `<div class="wrap page"><h1>What the JDs ask for</h1><p class="lead">Keyword scan of ${m.files} documents from ${m.companies} companies. ${m.tech} of them had wording for software, data or AI roles, and each count is how many of those ${m.tech} mention the skill anywhere. Treat it as a guide to priority, not exact requirements.</p><div style="margin-top:28px">`+
  D.demand.map(d=>`<details class="card dem"><summary><div><span class="name">${esc(d.name)}</span><span class="bar big"><i style="width:${100*d.n/max}%"></i></span><span class="n">${d.n} · ${Math.round(100*d.n/m.tech)}%</span></div></summary><div class="body">
  <p>Covered in ${d.topics.map(id=>{const t=D.topics.find(t=>t.id===id);return id==='dsa'?'<a href="#dsa">DSA A2Z</a>':t?`<a href="#roadmap" data-topic="${esc(id)}">${esc(t.title)}</a> (${esc(label(t.month))})`:''}).filter(Boolean).join(', ')}</p><p class="cos">${d.companies.map(esc).join(', ')}</p></div></details>`).join('')+
  `</div><p class="lead">JD source: <a href="https://github.com/arihant1602/cramkit-placements" target="_blank" rel="noopener">CramKit placements</a>, gathered from the student-run VIT Placement Tracker 2026-27.</p></div>`;
}
function backup(){
  return `<div class="wrap page"><h1>Backup and sync</h1><p class="lead">Progress is saved in this browser only. To move it to another device, export it here and import the file there.</p>
  <div class="tools"><button type="button" class="btn main" id="export">Export progress</button><button type="button" class="btn" id="import">Import progress</button><button type="button" class="btn bad" id="reset">Reset all</button><input type="file" id="file" accept=".json" hidden></div></div>`;
}
const views={roadmap,dsa,projects,demand,backup};
const view=()=>views[location.hash.slice(1)]?location.hash.slice(1):'roadmap';
function render(){
  const x=$('#months')?.scrollLeft; groups=[];
  $('#main').innerHTML=views[view()](); refresh();
  $$('#nav a').forEach(a=>{const on=a.hash==='#'+view();a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  const r=$('#months'), c=$('#months [aria-current]');
  if(r){if(x!=null)r.scrollLeft=x;const l=c.offsetLeft;if(x==null||l<r.scrollLeft||l+c.offsetWidth>r.scrollLeft+r.clientWidth)r.scrollLeft=l-r.clientWidth/2+c.offsetWidth/2}
}
let timer;
function toast(text){const e=$('#toast');e.textContent=text;e.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>e.classList.remove('show'),2600)}
function cheer(k){
  const t=D.topics.find(t=>stepKeys(t).includes(k));
  if(t&&cnt(stepKeys(t))===t.steps.length)return toast(t.title+' complete');
  const m=D.months.find(m=>m.key===sel);
  if(view()==='roadmap'&&cnt(monthKeys(m))===monthKeys(m).length)toast(m.label+' is complete');
}
function relist(){$('#list').innerHTML=dsaList();refresh()}
const isDark=()=>S.theme?S.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
function theme(){const d=isDark();document.documentElement.dataset.theme=d?'dark':'light';$('#theme').textContent=d?'Light':'Dark';$('#theme').setAttribute('aria-label',`Switch to ${d?'light':'dark'} theme`)}

document.addEventListener('click',e=>{
  const q=s=>e.target.closest(s); let el;
  if(el=q('[data-m]')){sel=el.dataset.m;render();$(`[data-m="${sel}"]`).focus({preventScroll:true});return}
  if(el=q('[data-topic]')){e.preventDefault();const id=el.dataset.topic;sel=D.topics.find(t=>t.id===id).month;if(view()!=='roadmap')history.pushState(null,'','#roadmap');open.add('t|'+id);open.delete('shut|t|'+id);render();$('#t-'+CSS.escape(id)).scrollIntoView();return}
  if(el=q('[data-star]')){const k=el.dataset.star,on=!S.star[k];on?S.star[k]=1:delete S.star[k];save();el.classList.toggle('on',on);el.setAttribute('aria-pressed',on);return}
  if(q('#theme')){S.theme=isDark()?'light':'dark';save();theme();return}
  if(q('#export')){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='roadmap-progress.json';a.click();return}
  if(q('#import')) return $('#file').click();
  if(el=q('#reset')){
    if(!el.dataset.sure){el.dataset.sure=1;el.textContent='Tap again to delete all progress';return}
    S.done={};S.star={};save();render();notice('All progress in this browser was deleted.');
  }
});
document.addEventListener('change',async e=>{
  const t=e.target;
  if(t.dataset.k){const k=t.dataset.k;t.checked?S.done[k]=1:delete S.done[k];save();$$(`[data-k="${CSS.escape(k)}"]`).forEach(c=>c.checked=t.checked);refresh();
    if(t.checked)cheer(k);if($('#next'))setTimeout(()=>{if($('#next')){$('#next').innerHTML=upNext()}},450)}
  else if(t.id==='filter'){filter=t.value;relist()}
  else if(t.id==='file'&&t.files[0]){try{const j=JSON.parse(await t.files[0].text());if(!j.done||typeof j.done!=='object')throw 0;S.done=j.done;S.star=j.star||{};save();render();notice('Progress imported.')}catch(x){notice('That file is not a progress export.')}}
});
document.addEventListener('input',e=>{if(e.target.id==='q'){query=e.target.value;relist()}});
document.addEventListener('toggle',e=>{const p=e.target.dataset&&e.target.dataset.pat;if(!p)return;if(e.target.open){open.add(p);open.delete('shut|'+p)}else{open.delete(p);open.add('shut|'+p)}},true);
addEventListener('hashchange',()=>{notice('');render();scrollTo(0,0)});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(!S.theme)theme()});
theme();render();
})();

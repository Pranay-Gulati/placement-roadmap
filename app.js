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
  $$('[data-r]').forEach(e=>{const v=pct(groups[e.dataset.r]);e.style.strokeDashoffset=100-v;e.style.opacity=v?1:0});
  $$('[data-pc]').forEach(e=>e.textContent=Math.round(pct(groups[e.dataset.pc]))+'%');
  const o=$('#overall');if(o){const v=pct(allKeys());o.textContent=(v&&v<10?v.toFixed(1):Math.round(v))+'%'}
  const p=$('#pace'); if(p)p.textContent=pace().join(', ');
}
function pace(){
  if(nowKey<first){
    const [y,m]=first.split('-'), d=Math.round((new Date(y,m-1,1)-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/864e5);
    return [`Starts in ${d} day${d===1?'':'s'}`,`1 ${FULL[m-1]} ${y}`];
  }
  const due=dated.filter(m=>m.key<nowKey).flatMap(monthKeys), n=due.length-cnt(due);
  return n?[`${n} item${n===1?'':'s'} behind`,'from past months']:['On track','nothing overdue'];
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
const tagOf=x=>{if(!x.k.startsWith('q:'))return '<span class="pill blue">Topic</span>';const d=x.d||'Lesson';
  return `<span class="pill ${/Pro|Hard/.test(d)?'red':/Core|Medium/.test(d)?'amber':/Basic|Easy/.test(d)?'green':''}">${esc(d)}</span>`};
// Each of the first five months has its own colour and line drawing.
const CHAPTERS={
  '2027-01':['#b7a4f4','Sunrise','<path d="M8 62h84M26 62a24 24 0 0 1 48 0M50 26v-12M26 38l-8-8M74 38l8-8M14 74h72M30 84h40"/>'],
  '2027-02':['#dca6dd','Layers','<path d="M50 14 90 34 50 54 10 34ZM10 50l40 20 40-20M10 66l40 20 40-20"/>'],
  '2027-03':['#9db2f5','Patterns','<path d="M10 12v76h80M18 78 86 22"/><circle cx="28" cy="62" r="3"/><circle cx="42" cy="66" r="3"/><circle cx="46" cy="44" r="3"/><circle cx="62" cy="50" r="3"/><circle cx="68" cy="28" r="3"/><circle cx="82" cy="36" r="3"/>'],
  '2027-04':['#8fcbe0','Containers','<path d="M50 10 88 30v40L50 90 12 70V30ZM12 30l38 20 38-20M50 50v40M31 20l38 20v16"/>'],
  '2027-05':['#a3d9bf','Branches','<path d="M50 18 28 46M50 18l22 28M28 46 16 76M28 46l12 30M72 46 60 76M72 46l12 30"/><circle cx="50" cy="18" r="6"/><circle cx="28" cy="46" r="6"/><circle cx="72" cy="46" r="6"/><circle cx="16" cy="78" r="5"/><circle cx="40" cy="78" r="5"/><circle cx="60" cy="78" r="5"/><circle cx="84" cy="78" r="5"/>']};
const LINES=['One steady step today beats ten planned for tomorrow.','You do not need to finish everything. You need to keep showing up.','Start with the smallest task. Momentum will do the rest.','Understanding one problem well counts for more than skimming five.','Slow is fine. Stopped is the only thing to avoid.','Build it, break it, fix it. That is the learning.','Future you, in the interview room, will be glad you did this.'];
const DAY=864e5, today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
const monthDate=k=>new Date(+k.slice(0,4),+k.slice(5)-1,1);
const daysTo=d=>Math.max(0,Math.round((d-today)/DAY));
const allKeys=()=>[...D.topics.filter(t=>t.month!=='elective').flatMap(stepKeys),...probKeys(D.problems),...D.projects.flatMap(stepKeys)];
function hero(){
  const all=allKeys(), end=monthDate(last), start=monthDate(first);
  const here=Math.min(100,Math.max(0,100*(today-start)/(end-start)));
  const focus=nextItems(D.months.find(m=>m.key===thisMonth))[0];
  return `<section class="hero"><div class="hello"><p class="crumb">Dashboard / Overview</p><h1>Hello Pranay,</h1><p class="motto">${LINES[Math.round(today/DAY)%LINES.length]}</p>
  <dl class="facts"><div><dt>Days until placement sprint</dt><dd>${daysTo(end)}</dd></div><div><dt>Current focus</dt><dd class="focus">${focus?esc(focus.from.replace('DSA: ','')):'This month is complete'}</dd></div></dl>
  <p class="status"><i></i><span id="pace"></span></p></div>
  <div class="total"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cdbdff"/><stop offset="1" stop-color="#8d6fd6"/></linearGradient></defs><circle class="track" cx="100" cy="100" r="88"/><circle class="val" data-r="${group(all)}" cx="100" cy="100" r="88" pathLength="100"/></svg><div><b id="overall"></b><span>overall progress</span><small>${count(all)} done</small></div></div>
  <div class="timeline"><div class="tl-line"><i style="width:${here}%"></i></div>${dated.map((m,i)=>`<button type="button" class="tick${m.key===sel?' sel':''}${m.key===last?' goal':''}" style="left:${100*(monthDate(m.key)-start)/(end-start)}%" data-m="${m.key}" data-p="${group(monthKeys(m))}" title="${esc(m.label+': '+m.title)}" aria-label="${esc(m.label+', '+m.title)}"><i></i><span>${m.label.slice(0,3)}</span></button>`).join('')}<b class="today" style="left:${here}%">Today</b></div>
  <p class="tl-ends"><span>January 2027</span><span>Placements, May 2028</span></p></section>`;
}
function journey(){
  return `<section><div class="sec"><h2>Your first five months</h2><p>Pick a chapter. Later months are on the timeline above.</p></div><div class="journey" id="journey">${D.months.filter(m=>CHAPTERS[m.key]).map(m=>{const [c,name,art]=CHAPTERS[m.key], ks=monthKeys(m);
    return `<button type="button" class="chapter" style="--c:${c}" data-m="${m.key}" ${m.key===sel?'aria-current="true"':''}><svg viewBox="0 0 100 100" aria-hidden="true">${art}</svg><span class="mname">${FULL[+m.key.slice(5)-1]}</span><span class="theme">${name}</span><span class="mtitle">${esc(m.title)}</span>${bar(ks)}<span class="mfoot">${count(ks)}<em>${m.key===thisMonth?(nowKey<first?'Up first':'You are here'):m.key<nowKey?'Past':''}</em></span></button>`}).join('')}</div></section>`;
}
function upNext(){
  const m=D.months.find(x=>x.key===sel), l=nextItems(m);
  return l.length?`<ol class="steps">${l.map(x=>{const q=x.k.startsWith('q:');return `<li><div class="row"><label>${check(x.k)}<span>${esc(x.text)}<small>${esc(x.from)}</small></span></label>${link(x.a,q?'Solve':'Article',x.text)}${link(x.v,'Video',x.text)}</div></li>`}).join('')}</ol>`
    :`<p class="empty">${monthKeys(m).length?'Everything in this month is done. Well done.':'Nothing scheduled. Use the month to catch up.'}</p>`;
}
function arcs(m){
  const parts=[['Topics',topicsOf(m).flatMap(stepKeys),'#b7a4f4'],['DSA',probKeys(probsOf(m)),'#8fd0c4'],['Projects, all months',D.projects.flatMap(stepKeys),'#8fb4ea']].filter(p=>p[1].length);
  return `<div class="arcs"><svg viewBox="0 0 160 160" aria-hidden="true">${parts.map((p,i)=>{const r=70-i*18;return `<circle class="track" cx="80" cy="80" r="${r}"/><circle class="val" cx="80" cy="80" r="${r}" pathLength="100" stroke="${p[2]}" data-r="${group(p[1])}"/>`}).join('')}</svg>
  <ul>${parts.map(p=>`<li style="--c:${p[2]}"><b data-pc="${group(p[1])}"></b><span>${p[0]} · ${count(p[1])}</span></li>`).join('')}</ul></div>`;
}
function chart(){
  const n=dated.length, plan=dated.map(m=>monthKeys(m).length), max=Math.max(...plan,1);
  const x=i=>(i+.5)*1000/n, y=v=>190-170*v/max;
  const line=v=>v.map((q,i)=>i?`C${x(i-1)+500/n} ${y(v[i-1])} ${x(i)-500/n} ${y(q)} ${x(i)} ${y(q)}`:`M${x(0)} ${y(q)}`).join('');
  const done=dated.map(m=>cnt(monthKeys(m)));
  return `<section><div class="sec"><h2>Workload ahead</h2><p>Items planned each month, and how many you have ticked.</p></div><div class="chart"><svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a48be8" stop-opacity=".45"/><stop offset="1" stop-color="#a48be8" stop-opacity="0"/></linearGradient></defs><path fill="url(#fill)" d="${line(plan)}L${x(n-1)} 200L${x(0)} 200Z"/><path class="plan" d="${line(plan)}"/><path class="did" id="did" d="${line(done)}"/></svg>
  <div class="cols-hit">${dated.map((m,i)=>`<button type="button" data-m="${m.key}" class="${m.key===sel?'sel':''}${i<3?' lo':i>n-4?' hi':''}" data-tip="${esc(m.label)}: ${done[i]} of ${plan[i]} done" aria-label="${esc(m.label)}: ${done[i]} of ${plan[i]} done"><span>${m.label.slice(0,1)}</span></button>`).join('')}</div></div></section>`;
}
function roadmap(){
  const m=D.months.find(x=>x.key===sel), ts=topicsOf(m), qs=probsOf(m);
  const pats=[...new Set(qs.map(x=>x.p))];
  const firstT=ts.find(t=>cnt(stepKeys(t))<t.steps.length);
  const topics=ts.map(t=>topic(t,t===firstT)).join('');
  const dsa=pats.map((p,i)=>{const l=qs.filter(x=>x.p===p),id=m.key+'|'+p;return pattern(p,l,l,{id,open:open.has(id)})}).join('');
  return `<div class="wrap">${hero()}${journey()}
  <div class="month" id="month"><div><div class="sec"><h2>${m.key==='elective'?'Anytime':esc(m.label)}: ${esc(m.title)}</h2><p>${esc(m.goal)}</p></div>
  ${ts.length?`<h3 class="kicker">Topics</h3>${topics}`:''}${qs.length?`<h3 class="kicker">DSA practice</h3>${dsa}`:''}${ts.length||qs.length?'':'<p class="empty">Nothing scheduled this month.</p>'}</div>
  <aside><h3 class="kicker">This month</h3>${arcs(m)}<div class="sec-row"><h3 class="kicker">Up next</h3><button type="button" class="btn main" id="go" ${monthKeys(m).length?'':'disabled'}>Continue</button></div><div id="next">${upNext()}</div></aside></div>
  ${chart()}</div>`;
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
function enter(){const m=$('#main');m.classList.remove('enter');void m.offsetWidth;m.classList.add('enter')}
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
document.addEventListener('click',e=>{
  const q=s=>e.target.closest(s); let el;
  if(el=q('[data-m]')){const cls=['chapter','tick','cols-hit'].find(c=>el.closest('.'+c));sel=el.dataset.m;render();const m=$('#month');m.classList.add('enter');
    $(cls==='cols-hit'?`.cols-hit [data-m="${sel}"]`:`.${cls}[data-m="${sel}"]`)?.focus({preventScroll:true});
    if(cls!=='chapter')m.scrollIntoView({behavior:'smooth'});return}
  if(el=q('[data-topic]')){e.preventDefault();const id=el.dataset.topic;sel=D.topics.find(t=>t.id===id).month;if(view()!=='roadmap')history.pushState(null,'','#roadmap');open.add('t|'+id);open.delete('shut|t|'+id);render();$('#t-'+CSS.escape(id)).scrollIntoView();return}
  if(q('#go')){const x=nextItems(D.months.find(m=>m.key===sel))[0];if(!x)return toast('This month is already done');
    const t=D.topics.find(t=>stepKeys(t).includes(x.k)), prob=D.problems.find(p=>'q:'+p.id===x.k);
    const id=t?'t|'+t.id:sel+'|'+prob.p; open.add(id);open.delete('shut|'+id);render();
    const c=$(`details.card [data-k="${CSS.escape(x.k)}"]`);c.closest('.row').scrollIntoView({block:'center',behavior:'smooth'});c.focus({preventScroll:true});return}
  if(el=q('[data-star]')){const k=el.dataset.star,on=!S.star[k];on?S.star[k]=1:delete S.star[k];save();el.classList.toggle('on',on);el.setAttribute('aria-pressed',on);return}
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
    if(t.checked){cheer(k)}if($('#next'))setTimeout(()=>{if($('#next')){$('#next').innerHTML=upNext()}},450)}
  else if(t.id==='filter'){filter=t.value;relist()}
  else if(t.id==='file'&&t.files[0]){try{const j=JSON.parse(await t.files[0].text());if(!j.done||typeof j.done!=='object')throw 0;S.done=j.done;S.star=j.star||{};save();render();notice('Progress imported.')}catch(x){notice('That file is not a progress export.')}}
});
document.addEventListener('input',e=>{if(e.target.id==='q'){query=e.target.value;relist()}});
document.addEventListener('toggle',e=>{const p=e.target.dataset&&e.target.dataset.pat;if(!p)return;if(e.target.open){open.add(p);open.delete('shut|'+p)}else{open.delete(p);open.add('shut|'+p)}},true);
addEventListener('hashchange',()=>{notice('');render();enter();scrollTo(0,0)});
render();enter();
})();

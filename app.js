(()=>{
const D=window.DATA, $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s), KEY='roadmap-v1';
let S={done:{},star:{},days:{},log:{},theme:''};
try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
const notice=t=>{$('#notice').textContent=t;$('#notice').hidden=!t};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){notice('Progress could not be saved in this browser. Use Backup to export it before you leave.')}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${window.ICONS[n]||''}</svg>`;
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

// Progress keys. Saved ticks depend on these, so do not change them.
const stepKeys=t=>t.steps.map((_,i)=>t.id+':'+i);
const probKeys=ps=>ps.map(p=>'q:'+p.id);
const cnt=ks=>ks.filter(k=>S.done[k]).length;
const pct=ks=>ks.length?100*cnt(ks)/ks.length:0;
const full=ks=>ks.length>0&&cnt(ks)===ks.length;

// Dates
const now=new Date(), today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const nowKey=iso(today).slice(0,7);
const dated=D.months.filter(m=>m.key!=='elective'), first=dated[0].key, last=dated[dated.length-1].key;
const thisMonth=nowKey<first?first:nowKey>last?last:nowKey;
const monthDate=k=>new Date(+k.slice(0,4),+k.slice(5)-1,1);
const daysTo=d=>Math.max(0,Math.round((d-today)/864e5));
const FULL=['January','February','March','April','May','June','July','August','September','October','November','December'];
const monthName=m=>m.key==='elective'?'Anytime':FULL[+m.key.slice(5)-1];

const month=k=>D.months.find(m=>m.key===k), label=k=>month(k).label;
const topicsOf=m=>D.topics.filter(t=>t.month===m.key), probsOf=m=>D.problems.filter(p=>p.m===m.key);
const monthKeys=m=>[...topicsOf(m).flatMap(stepKeys),...probKeys(probsOf(m))];
const allKeys=()=>[...D.topics.filter(t=>t.month!=='elective').flatMap(stepKeys),...probKeys(D.problems),...D.projects.flatMap(stepKeys)];

// Every month has its own season: [icon, dark-theme colour, light-theme colour, season]
const WINTER=['#a99bcb','#5f4f8c'], UME=['#c99ab8','#86466c'], SAKURA=['#dfadbd','#96465f'], LEAF=['#a9c4a0','#43693b'], FUJI=['#b3a6dc','#574794'];
const LOOK={'2027-01':['sunrise',...WINTER,'Deep winter, first light'],'2027-02':['layers',...UME,'Late winter, plum blossom'],'2027-03':['chart-scatter',...SAKURA,'Spring, sakura'],'2027-04':['container',...LEAF,'Fresh leaves'],'2027-05':['git-branch',...FUJI,'Early summer, wisteria'],
'2027-06':['brain','#98a8d6','#40528f','Rainy season, hydrangea'],'2027-07':['book-open','#8bb3c9','#2a607a','High summer, indigo'],'2027-08':['bot','#d3ad96','#85503a','Late summer, long dusk'],'2027-09':['monitor','#d6c291','#715b22','Moon viewing'],'2027-10':['database','#d8a287','#8c4a2c','Autumn, persimmon'],
'2027-11':['coffee','#cf9595','#8c3e46','Red maples'],'2027-12':['network','#93bcab','#2c6452','Winter pine'],'2028-01':['cloud','#c6bba6','#665c48','New year, clear sky'],'2028-02':['puzzle',...UME,'Plum blossom again'],'2028-03':['boxes',...SAKURA,'Sakura again'],
'2028-04':['shield',...LEAF,'Fresh leaves'],'2028-05':['trophy',...FUJI,'Wisteria, the arrival'],elective:['sparkles','#a5a4bb','#54536a','Any season']};
const look=k=>LOOK[k]||LOOK.elective, tint=k=>`--c:light-dark(${look(k)[2]},${look(k)[1]})`;
const TRACK={Core:'code',Tools:'terminal','AI/ML':'brain','Cloud & DevOps':'cloud','Core CS':'cpu',Data:'database',GenAI:'sparkles',Development:'monitor',Placement:'briefcase','System Design':'network',Elective:'puzzle'};
const LINES=['One steady step today beats ten planned for tomorrow.','You do not need to finish everything. You need to keep showing up.','Start with the smallest task. Momentum will do the rest.','Understanding one problem well counts for more than skimming five.','Slow is fine. Stopped is the only thing to avoid.','Build it, break it, fix it. That is the learning.','Future you, in the interview room, will be glad you did this.'];

// The wider journey, worked out from what is ticked.
const byTopic=f=>D.topics.filter(f).flatMap(stepKeys), proj=f=>D.projects.filter(f).flatMap(stepKeys);
const STAGES=[
  ['Foundations','sprout',byTopic(t=>t.month<='2027-02')],
  ['First project','hammer',proj(p=>p.id==='p3')],
  ['Core DSA','binary',probKeys(D.problems.filter(p=>p.m<='2027-04'))],
  ['Advanced DSA','git-branch',probKeys(D.problems.filter(p=>p.m>'2027-04'))],
  ['Resume ready','rocket',proj(p=>p.id!=='p3')],
  ['Interview preparation','target',byTopic(t=>t.month!=='elective'&&t.month>'2027-02'&&t.id!=='mock'&&['Placement','Core CS','System Design'].includes(t.track))],
  ['Placement ready','trophy',byTopic(t=>t.id==='mock')]];
const PICON={p1:'book-open',p2:'rocket',p3:'brain',p4:'sparkles',p5:'bot'};
function span(p){ // "Aug 2027 to Jan 2028" gives its first and last month keys
  const x=/([A-Z][a-z]{2})(?: (\d{4}))?(?: to ([A-Z][a-z]{2}) (\d{4}))?/.exec(p.when);
  const k=(n,y)=>y+'-'+String(FULL.findIndex(f=>f.startsWith(n))+1).padStart(2,'0'), a=k(x[1],x[2]||x[4]);
  return [a,x[3]?k(x[3],x[4]):a];
}

const season=()=>{const r=document.documentElement, m=+(sel.slice(5)||thisMonth.slice(5));r.style.setProperty('--season',`light-dark(${look(sel)[2]},${look(sel)[1]})`);r.dataset.season=m>=3&&m<=5?'spring':m>=6&&m<=8?'summer':m>=9&&m<=11?'autumn':'winter'};
let sel=thisMonth, filter='all', query='';
const open=new Set();

// Counters, bars and rings register the keys they cover, so a tick updates them in place.
let groups=[];
const group=ks=>groups.push(ks)-1;
const count=ks=>`<span class="n" data-n="${group(ks)}"></span>`;
const bar=ks=>`<span class="bar"><i data-w="${group(ks)}"></i></span>`;
const ring=(ks,inner='')=>`<span class="ring" data-p="${group(ks)}" aria-hidden="true">${inner}</span>`;
const check=(k,name)=>`<input type="checkbox" data-k="${esc(k)}"${name?` aria-label="${esc(name)}"`:''} ${S.done[k]?'checked':''}>`;
const link=(u,t,about='')=>u?`<a class="go" href="${esc(u)}" target="_blank" rel="noopener"${about?` aria-label="${esc(t+': '+about)}"`:''}>${esc(t)}</a>`:'';

let shown=null, raf;
function countUp(){
  const e=$('#overall'); if(!e)return;
  const to=pct(allKeys()), from=shown??0, t0=performance.now(), put=v=>e.textContent=v.toFixed(1)+'%';
  shown=to; cancelAnimationFrame(raf);
  if(from===to||calm())return put(to);
  put(from);
  const step=t=>{const p=Math.min(1,Math.max(0,(t-t0)/700));put(from+(to-from)*(1-(1-p)**3));if(p<1)raf=requestAnimationFrame(step)};
  raf=requestAnimationFrame(step);
}
function refresh(){
  $$('[data-n]').forEach(e=>{const g=groups[e.dataset.n],t=cnt(g)+'/'+g.length;if(e.textContent&&e.textContent!==t){e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}e.textContent=t;e.classList.toggle('full',full(g))});
  $$('[data-w]').forEach(e=>e.style.width=pct(groups[e.dataset.w])+'%');
  $$('[data-p]').forEach(e=>{const g=groups[e.dataset.p];e.style.setProperty('--p',pct(g)+'%');e.classList.toggle('full',full(g))});
  $$('[data-r]').forEach(e=>{const v=pct(groups[e.dataset.r]);e.style.strokeDashoffset=100-v;e.style.opacity=v?1:0});
  $$('[data-pc]').forEach(e=>e.textContent=Math.round(pct(groups[e.dataset.pc]))+'%');
  $$('.stages').forEach(l=>{let hit=false;[...l.children].forEach(e=>{const next=!hit&&!e.classList.contains('full');e.classList.toggle('next',next);hit=hit||next})});
  countUp();
}
function pace(){
  if(nowKey<first){const d=daysTo(monthDate(first));return `Starts in ${d} day${d===1?'':'s'}, on 1 ${FULL[+first.slice(5)-1]}`}
  const n=cnt(monthKeys(month(thisMonth)));
  return n?`${n} thing${n===1?'':'s'} done this month. Nicely steady.`:'A fresh page. Start wherever feels easy.';
}

/* ---- Dashboard ---- */
function nextItems(m){
  const t=topicsOf(m).flatMap(t=>t.steps.map((x,i)=>({k:t.id+':'+i,text:x,from:t.title,a:t.links[i]?.[0],v:t.links[i]?.[1],d:'t|'+t.id}))).filter(x=>!S.done[x.k]);
  const q=probsOf(m).map(x=>({k:'q:'+x.id,text:x.t,from:'DSA: '+x.p,a:x.lc||x.a,v:x.v,d:'q|'+m.key+'|'+x.p,q:1})).filter(x=>!S.done[x.k]);
  return [...t.slice(0,q.length?2:3),...q,...t.slice(2)].slice(0,3);
}
const banner=(kind,copy)=>`<div class="banner">${window.SCENES[kind]}${kind==='sky'?'<i class="fleck"></i><i class="fleck"></i><i class="fleck"></i>':''}<div class="copy">${copy}</div></div>`;
function hero(){
  const all=allKeys(), focus=nextItems(month(thisMonth))[0], h=now.getHours();
  return `<section class="hero">${banner('sky',`<p class="tagline"><b lang="ja">静かに、着実に。</b><span>Quietly, steadily.</span></p><h1>${h<5||h>=17?'Good evening':h<12?'Good morning':'Good afternoon'}, Pranay</h1><p class="motto">${LINES[Math.round(today/864e5)%LINES.length]}</p><p class="status"><i></i>${pace()}</p>`)}
  <div class="glance"><div class="total"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--g1)"/><stop offset="1" stop-color="var(--g2)"/></linearGradient></defs><circle class="track" cx="100" cy="100" r="84"/><circle class="val" data-r="${group(all)}" cx="100" cy="100" r="84" pathLength="100"/></svg><div><b id="overall" class="num"></b><small>${count(all)} done</small></div></div>
  <div><dl><dt>Days to placements</dt><dd class="num">${daysTo(monthDate(last))}</dd></dl></div>
  <div class="focus"><small>Current focus</small>${focus?`<button type="button" data-open="${esc(focus.d)}">${esc(focus.from.replace('DSA: ',''))}${icon('arrow-right')}</button><p class="what">Next: ${esc(focus.text)}</p>`:'<p class="what">This month is complete.</p>'}</div></div></section>`;
}
const stages=()=>`<ol class="stages">${STAGES.map(([n,i,ks])=>`<li data-p="${group(ks)}"><span class="mark">${icon(i)}</span><b>${n}</b>${count(ks)}</li>`).join('')}</ol>`;
function monthBar(){
  return `<nav class="months" id="months" aria-label="Months"><div>${D.months.map(m=>`<button type="button" data-m="${m.key}" data-p="${group(monthKeys(m))}" class="${m.key===thisMonth?'now':''}" ${m.key===sel?'aria-current="true"':''} title="${esc(m.title)}" aria-label="${esc(m.label+', '+m.title+(m.key===thisMonth?', current month':''))}"><i></i><span>${m.key==='elective'?'Any':m.label.slice(0,3)}</span>${/-01$/.test(m.key)?`<small class="num">${m.key.slice(0,4)}</small>`:''}</button>`).join('')}</div></nav>`;
}
const page=k=>Math.floor(D.months.findIndex(m=>m.key===k)/5);
function chapters(){
  const p=page(sel), list=D.months.slice(p*5,p*5+5), end=Math.ceil(D.months.length/5)-1;
  return `<div class="sec split"><div><h2>${monthName(list[0])} to ${list[list.length-1].key==='elective'?'placements':monthName(list[list.length-1])}</h2><p>Each month is its own chapter. Pick one to open it.</p></div><div class="pager"><button type="button" class="round" data-page="${p-1}" ${p?'':'disabled'} aria-label="Earlier months">${icon('chevron-left')}</button><button type="button" class="round" data-page="${p+1}" ${p<end?'':'disabled'} aria-label="Later months">${icon('chevron-right')}</button></div></div>
  <div class="journey">${list.map(m=>{const ks=monthKeys(m);return `<button type="button" class="chapter" style="${tint(m.key)}" data-m="${m.key}" ${m.key===sel?'aria-current="true"':''}>${m.key===thisMonth?`<em>${nowKey<first?'Up first':'Now'}</em>`:''}<span class="art">${icon(look(m.key)[0])}</span><span class="mname">${monthName(m)}</span><span class="mtitle">${esc(m.title)}</span>${bar(ks)}${count(ks)}</button>`}).join('')}</div>`;
}
function feature(m){
  if(m.key==='elective')return '';
  const p=D.projects.find(p=>{const [a,b]=span(p);return a<=m.key&&m.key<=b&&!full(stepKeys(p))})||D.projects.find(p=>span(p)[0]>m.key);
  if(!p)return '';
  const live=span(p)[0]<=m.key, next=p.steps.findIndex((_,i)=>!S.done[p.id+':'+i]);
  return `<a class="feature" href="#projects"><span class="ficon">${icon(PICON[p.id]||'rocket')}</span><span><small>${live?'Big build this month':'Next big build, '+esc(p.when)}</small><b>${esc(p.title)}</b><span class="segs">${stepKeys(p).map(k=>`<i class="${S.done[k]?'on':''}"></i>`).join('')}</span><small>Next milestone: ${esc(p.steps[Math.max(0,next)])}</small></span>${icon('arrow-right')}</a>`;
}
function monthView(){
  const m=month(sel), ts=topicsOf(m), qs=probsOf(m), pats=[...new Set(qs.map(x=>x.p))];
  const parts=[['Topics',ts.flatMap(stepKeys)],['DSA',probKeys(qs)]].filter(p=>p[1].length);
  return `<div class="month" style="${tint(m.key)}"><div><div class="sec mhead"><span class="ficon">${icon(look(m.key)[0])}</span><div><p class="season">${look(m.key)[3]}</p><h2>${m.key==='elective'?'Anytime':monthName(m)+' '+m.key.slice(0,4)}</h2><p>${esc(m.goal)}</p></div>${window.SCENES.room}</div>
  ${ts.length?`<h3 class="kicker">Topics</h3><div class="tiles">${ts.map(t=>`<button type="button" class="tile" data-open="t|${esc(t.id)}">${ring(stepKeys(t),icon(TRACK[t.track]||'code'))}<span><b>${esc(t.title)}</b><small>${esc(t.track)}</small></span>${count(stepKeys(t))}</button>`).join('')}</div>`:''}
  ${qs.length?`<h3 class="kicker">DSA practice</h3><div class="lines">${pats.map(p=>{const ks=probKeys(qs.filter(x=>x.p===p));return `<button type="button" class="line" data-open="q|${m.key}|${esc(p)}"><b>${esc(p)}</b>${bar(ks)}${count(ks)}${icon('chevron-right')}</button>`}).join('')}</div>`:''}
  ${ts.length||qs.length?'':'<p class="empty">Nothing scheduled this month.</p>'}</div>
  <div class="side"><aside><div class="split"><h3 class="kicker">Up next</h3><button type="button" class="btn main" id="go">Continue</button></div><div id="next">${upNext()}</div>
  <h3 class="kicker">This month</h3><div class="arcs"><svg viewBox="0 0 160 160" aria-hidden="true">${parts.map((p,i)=>`<circle class="track" cx="80" cy="80" r="${70-i*18}"/><circle class="val v${i}" cx="80" cy="80" r="${70-i*18}" pathLength="100" data-r="${group(p[1])}"/>`).join('')}</svg><ul>${parts.map((p,i)=>`<li class="v${i}"><b class="num" data-pc="${group(p[1])}"></b><span>${p[0]} ${count(p[1])}</span></li>`).join('')}</ul></div></aside>${feature(m)}<div class="diary"><h3 class="kicker">Your journal</h3><div id="journal">${journal()}</div></div></div></div>`;
}
function upNext(){
  const m=month(sel), l=nextItems(m);
  return l.length?`<ol class="steps">${l.map(x=>`<li class="row"><label>${check(x.k)}<span>${esc(x.text)}<small>${esc(x.from)}</small></span></label><div>${link(x.a,x.q?'Solve':'Article',x.text)}${link(x.v,'Video',x.text)}</div></li>`).join('')}</ol>`
    :`<p class="empty">${monthKeys(m).length?'Everything in this month is done. Well done.':'Nothing scheduled. Use the month to catch up.'}</p>`;
}
function insights(){
  const day=i=>{const d=new Date(today);d.setDate(d.getDate()-i);return d}, at=i=>S.days[iso(day(i))]||0;
  let streak=0; for(let i=at(0)?0:1;at(i);i++)streak++;
  const week=[6,5,4,3,2,1,0].map(i=>[day(i).toLocaleDateString('en',{weekday:'short'}),at(i)]), max=Math.max(4,...week.map(w=>w[1])), sum=week.reduce((n,w)=>n+w[1],0);
  return `<div class="widgets"><div><span>${icon('flame')}Streak</span><b class="num">${streak}</b><small>day${streak===1?'':'s'} in a row</small></div>
  <div><span>${icon('check')}Done today</span><b class="num">${at(0)}</b><small>${sum} in the last 7 days</small></div>
  <div><span>${icon('sprout')}Done so far</span><b class="num">${cnt(allKeys())}</b><small>every one of them counts</small></div>
  <div class="week"><span>Last 7 days</span><div>${week.map(([d,n])=>`<i title="${d}: ${n} done"><s style="height:${n?Math.max(8,100*n/max):3}%"></s><small>${d.slice(0,1)}</small></i>`).join('')}</div></div></div>`;
}
function chart(){
  const n=dated.length, plan=dated.map(m=>monthKeys(m).length), done=dated.map(m=>cnt(monthKeys(m))), max=Math.max(...plan,1);
  const x=i=>(i+.5)*1000/n, y=v=>190-170*v/max;
  const line=v=>v.map((q,i)=>i?`C${x(i-1)+500/n} ${y(v[i-1])} ${x(i)-500/n} ${y(q)} ${x(i)} ${y(q)}`:`M${x(0)} ${y(q)}`).join('');
  return `<div class="chart"><svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--acc)" stop-opacity=".35"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs><path fill="url(#fill)" d="${line(plan)}L${x(n-1)} 200L${x(0)} 200Z"/><path class="plan" d="${line(plan)}"/><path class="did" d="${line(done)}"/></svg>
  <div class="hit">${dated.map((m,i)=>{const tip=`${m.label}: ${done[i]} of ${plan[i]} done`;return `<button type="button" data-m="${m.key}" ${m.key===sel?'aria-current="true"':''} class="${i<3?'lo':i>n-4?'hi':''}" data-tip="${esc(tip)}" aria-label="${esc(tip)}"><span>${m.label.slice(0,1)}</span></button>`}).join('')}</div></div>`;
}
const nameOf=k=>{
  if(k.startsWith('q:'))return D.problems.find(x=>'q:'+x.id===k)?.t;
  const i=k.lastIndexOf(':'), o=D.topics.find(t=>t.id===k.slice(0,i))||D.projects.find(p=>p.id===k.slice(0,i)); return o?.steps[+k.slice(i+1)];
};
function journal(){
  const entry=(date,sub,title,text,faint)=>`<li class="${faint?'faint':''}"><time>${date}<small>${sub}</small></time><div><b>${title}</b><p>${text}</p></div></li>`;
  const days=Object.keys(S.days).sort().reverse().slice(0,7).map(d=>{
    const x=new Date(d+'T00:00'), names=(S.log[d]||[]).map(nameOf).filter(Boolean), n=S.days[d];
    return entry(x.getDate()+' '+FULL[x.getMonth()].slice(0,3),x.toLocaleDateString('en',{weekday:'long'}),`${n} step${n===1?'':'s'}, quietly done`,esc(names.slice(-3).join(' · '))+(names.length>3?` and ${names.length-3} more`:''));
  });
  return `<ol class="journal">${entry('May',last.slice(0,4),'Placement ready','The page you are writing towards.',true)}${days.join('')||entry('Today','a blank page','Your first entry is waiting','Tick one thing and it appears here.',true)}${entry('1 Jan',first.slice(0,4),'The journey begins',esc(month(first).title),nowKey<first)}</ol>`;
}
function roadmap(){
  return `<div class="wrap">${hero()}
  <section><div class="sec"><h2>The road to placement ready</h2></div>${stages()}</section>
  ${monthBar()}
  <section id="chapters">${chapters()}</section>
  <section id="month">${monthView()}</section>
  <section><div class="sec"><h2>Your progress</h2></div><div id="insights">${insights()}</div>
  <div class="legend"><span>Planned each month</span><span>Done</span></div>${chart()}</section></div>`;
}
// Changing month swaps only what depends on it, so the chapters can glide.
function pick(k,from){
  const same=page(k)===page(sel), back=D.months.findIndex(m=>m.key===k)<D.months.findIndex(m=>m.key===sel); sel=k;
  if(!same)$('#chapters').innerHTML=chapters();
  $$('#main [data-m]').forEach(b=>b.dataset.m===k?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
  season(); const v=$('#month'); v.innerHTML=monthView(); v.classList.remove('next','prev'); void v.offsetWidth; v.classList.add(back?'prev':'next'); refresh(); centre();
  if(from)$('#month').scrollIntoView({behavior:calm()?'auto':'smooth'});
}
function centre(){const r=$('#months'),c=$('#months [aria-current]');if(r)r.scrollTo({left:c.offsetLeft-r.clientWidth/2+c.offsetWidth/2,behavior:calm()?'auto':'smooth'})}

/* ---- Task drawer ---- */
function stepRows(id,steps,links){
  return steps.map((s,i)=>{const [a,v]=(links&&links[i])||[];
    return `<li class="row"><label>${check(id+':'+i)}<span>${esc(s)}</span></label>${link(a,'Article',s)}${link(v,'Video',s)}</li>`}).join('');
}
function drawer(ref,focus){
  const [kind,a,b]=ref.split('|'), d=$('#drawer');
  let title,sub,ks,body,ic,key;
  if(kind==='t'){
    const t=D.topics.find(t=>t.id===a); title=t.title; ic=TRACK[t.track]||'code'; ks=stepKeys(t); key=t.month; sub=`${t.track}, ${t.month==='elective'?'anytime':label(t.month)}`;
    const asked=t.tags.map(g=>D.demand.find(y=>y.name===g)).filter(Boolean);
    body=`${asked.length?`<p class="asked">${asked.map(x=>`<span><b class="num">${x.n}</b> companies ask for ${esc(x.name)}</span>`).join('')}</p>`:''}<ul>${stepRows(t.id,t.steps,t.links)}</ul>
    <details class="more"><summary>Full courses and books</summary><ul>${[['Read',t.read],['Watch',t.watch]].map(([h,l])=>l.map(([n,u])=>`<li><span>${h}</span><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('')).join('')}</ul></details>`;
  }else{
    const l=D.problems.filter(x=>x.m===a&&x.p===b); title=b; ic='binary'; ks=probKeys(l); key=a; sub='DSA practice, '+label(a); body=problems(l,false);
  }
  d.style.cssText=tint(key); document.body.append($('#toast'));
  d.innerHTML=`<div class="dh"><span class="ficon">${icon(ic)}</span><div><h2 id="dtitle">${esc(title)}</h2><p>${esc(sub)}</p></div><button type="button" class="round" data-close aria-label="Close">${icon('x')}</button></div><div class="dprog">${bar(ks)}${count(ks)}</div><div class="dbody">${body}</div>`;
  if(!d.open)d.showModal();
  refresh();
  const c=focus&&d.querySelector(`[data-k="${CSS.escape(focus)}"]`);
  if(c){c.closest('.row').scrollIntoView({block:'center'});c.closest('.row').classList.add('just');c.focus({preventScroll:true})}else d.querySelector('.dbody').scrollTop=0;
}

/* ---- DSA page ---- */
function problem(x,when){
  const u=x.lc||x.a||x.v, on=!!S.star[x.id];
  const info=[x.k==='L'?'Lesson':'',x.d?`<span class="${esc(x.d)}">${esc(x.d)}</span>`:'',when?esc(label(x.m)):''].filter(Boolean).join(' · ');
  return `<div class="row"><div class="t">${check('q:'+x.id,x.t)}<span>${u?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(x.t)}</a>`:esc(x.t)}<small>${info}</small></span></div>${x.lc?link(x.a,'Article',x.t):''}${link(x.v,'Video',x.t)}<button type="button" class="star ${on?'on':''}" data-star="${esc(x.id)}" aria-pressed="${on}" aria-label="Star ${esc(x.t)} for revision">${icon('star')}</button></div>`;
}
function problems(list,when){
  let sub=null;
  return list.map(x=>(x.sub!==sub?`<h4>${esc(sub=x.sub)}</h4>`:'')+problem(x,when)).join('');
}
function dsaList(){
  const q=query.trim().toLowerCase();
  return [...new Set(D.problems.map(x=>x.p))].map(p=>{
    const all=D.problems.filter(x=>x.p===p), a=label(all[0].m), b=label(all[all.length-1].m);
    const list=all.filter(x=>(filter==='all'||(filter==='month'?x.m===thisMonth:filter==='todo'?!S.done['q:'+x.id]:S.star[x.id]))&&(!q||(x.t+' '+x.sub+' '+x.p).toLowerCase().includes(q)));
    if(!list.length)return '';
    return `<details class="acc" data-pat="${esc(p)}" ${open.has(p)||q||filter==='month'||filter==='star'?'open':''}><summary>${ring(probKeys(all))}<span class="name">${esc(p)}<small>${a===b?a:a+' to '+b}</small></span>${count(probKeys(all))}${icon('chevron-right')}</summary><div class="body">${problems(list,true)}</div></details>`;
  }).join('')||`<p class="empty">${filter==='star'&&!q?'No starred problems yet. Tap the star on any problem to keep it here for revision.':'No problems match.'}</p>`;
}
function dsa(){
  return `<div class="wrap page rain-page">${banner('rain',`<h1>DSA A2Z</h1><p class="lead"><a href="https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet" target="_blank" rel="noopener">Striver's A2Z sheet</a> by takeUforward: ${D.problems.length} lessons and problems, in your study order. Titles open LeetCode where the sheet links it, otherwise the article or video. Some articles may need a takeUforward plan.</p>`)}
  <div class="tools"><input type="search" id="q" placeholder="Search problems" aria-label="Search problems" value="${esc(query)}"><div class="pills" role="group" aria-label="Show">${[['all','Everything'],['month',label(thisMonth)],['todo','Not done'],['star','Starred']].map(([v,t])=>`<button type="button" data-filter="${v}" aria-pressed="${filter===v}">${t}</button>`).join('')}</div></div><div id="list">${dsaList()}</div></div>`;
}

/* ---- Projects, as a route of milestones ---- */
function projects(){
  const all=D.projects.flatMap(stepKeys);
  return `<div class="wrap page golden-page">${banner('golden',`<h1>Milestone journey</h1><p class="lead">Five builds, ${all.length} milestones. Tap a milestone when you reach it.</p><p class="status">${count(all)} reached</p>`)}
  <section>${stages()}</section>
  <ol class="route">${D.projects.map(p=>{const ks=stepKeys(p);return `<li data-p="${group(ks)}" style="${tint(span(p)[0])}"><span class="stop">${icon(PICON[p.id]||'rocket')}</span><div><p class="when num">${esc(p.when)}</p><h2>${esc(p.title)}</h2><p class="skills">${esc(p.skills)}</p><ol class="path">${p.steps.map((s,i)=>`<li><label>${check(p.id+':'+i)}<span>${esc(s)}</span></label></li>`).join('')}</ol></div>${count(ks)}</li>`}).join('')}<li class="end"><span class="stop">${icon('trophy')}</span><div><h2>Placement ready</h2><p class="skills">${label(last)}</p></div></li></ol></div>`;
}
function demand(){
  const m=D.meta, max=Math.max(...D.demand.map(d=>d.n));
  return `<div class="wrap page">${banner('sky',`<h1>What the JDs ask for</h1><p class="lead">Keyword scan of ${m.files} documents from ${m.companies} companies. ${m.tech} of them had wording for software, data or AI roles, and each count is how many of those ${m.tech} mention the skill anywhere. Treat it as a guide to priority, not exact requirements.</p>`)}<div class="dems">`+
  D.demand.map(d=>`<details class="acc dem"><summary><span class="name">${esc(d.name)}</span><span class="bar"><i style="width:${100*d.n/max}%"></i></span><span class="n">${d.n} · ${Math.round(100*d.n/m.tech)}%</span>${icon('chevron-right')}</summary><div class="body">
  <p>Covered in ${d.topics.map(id=>{const t=D.topics.find(t=>t.id===id);return id==='dsa'?'<a href="#dsa">DSA A2Z</a>':t?`<a href="#roadmap" data-topic="${esc(id)}">${esc(t.title)}</a> (${esc(label(t.month))})`:''}).filter(Boolean).join(', ')}</p><p class="cos">${d.companies.map(esc).join(', ')}</p></div></details>`).join('')+
  `</div><p class="lead">JD source: <a href="https://github.com/arihant1602/cramkit-placements" target="_blank" rel="noopener">CramKit placements</a>, gathered from the student-run VIT Placement Tracker 2026-27.</p></div>`;
}
function backup(){
  return `<div class="wrap page">${banner('sky',`<h1>Backup and sync</h1><p class="lead">Progress is saved in this browser only. To move it to another device, export it here and import the file there.</p>`)}
  <div class="tools"><button type="button" class="btn main" id="export">Export progress</button><button type="button" class="btn" id="import">Import progress</button><button type="button" class="btn bad" id="reset">Reset all</button><input type="file" id="file" accept=".json" hidden></div></div>`;
}

/* ---- Shell ---- */
const views={roadmap,dsa,projects,demand,backup};
const view=()=>views[location.hash.slice(1)]?location.hash.slice(1):'roadmap';
const replay=e=>{e.classList.remove('enter');void e.offsetWidth;e.classList.add('enter')};
function render(){
  const d=$('#drawer'); document.body.append($('#toast')); if(d.open)d.close();
  d.innerHTML=''; groups=[]; shown=null; season();
  $('#main').innerHTML=views[view()](); refresh(); centre();
  $$('#nav a').forEach(a=>{const on=a.hash==='#'+view();a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
}
// Auto follows the clock: pale morning, bright afternoon, peach evening, deep blue at night.
function theme(){
  const h=new Date().getHours(), clock=h<5||h>=20?'night':h<11?'morning':h<17?'afternoon':'evening';
  const dark=S.theme==='dark'||(!S.theme&&clock==='night'), root=document.documentElement, b=$('#theme');
  root.dataset.look=dark?'dark':'light'; root.dataset.time=dark?'night':clock==='night'?'afternoon':clock;
  const name=S.theme==='light'?'Light':S.theme==='dark'?'Dark':'Auto';
  b.innerHTML=icon(S.theme==='light'?'sun':S.theme==='dark'?'moon':'sunrise')+`<span>Theme: ${name}</span>`; b.setAttribute('aria-label','Theme: '+name+'. Tap to change.');
}
setInterval(theme,6e5);
// Inside an open drawer, the toast and sparks must live in it to show on top.
const layer=()=>$('#drawer').open?$('#drawer'):document.body;
let timer;
function toast(text,ic='check',big){
  const e=$('#toast'); layer().append(e); e.innerHTML=icon(ic)+`<span>${esc(text)}</span>`; void e.offsetWidth;
  e.className='show'+(big?' big':''); clearTimeout(timer); timer=setTimeout(()=>e.className='',big?4200:2800);
}
function sparks(){
  if(calm())return;
  for(let i=0;i<18;i++){const e=document.createElement('i');e.className='spark';
    e.style.cssText=`left:${10+Math.random()*80}vw;--x:${(Math.random()-.5)*220}px;--y:${50+Math.random()*45}vh;--s:${8+Math.random()*7}px;animation-delay:${Math.random()*1.4}s`;
    layer().append(e);setTimeout(()=>e.remove(),6600)}
}
function cheer(k){
  const q=k.startsWith('q:'), t=D.topics.find(t=>stepKeys(t).includes(k)), p=D.projects.find(p=>stepKeys(p).includes(k)), pr=q&&D.problems.find(x=>'q:'+x.id===k);
  const m=pr?month(pr.m):t?month(t.month):null;
  if(m&&full(monthKeys(m))){sparks();return toast(`${m.label||monthName(m)} complete. That is a whole month done.`,'trophy',true)}
  const s=STAGES.find(s=>s[2].includes(k)&&full(s[2])); if(s){sparks();return toast(`${s[0]} reached`,s[1],true)}
  if(p)return toast(full(stepKeys(p))?p.title+' complete':'Milestone reached: '+p.steps[+k.split(':')[1]],full(stepKeys(p))?'trophy':'flag');
  if(t&&full(stepKeys(t)))return toast(t.title+' complete');
  if(pr){const l=D.problems.filter(x=>x.m===pr.m&&x.p===pr.p);if(full(probKeys(l)))toast(`${pr.p} complete for ${label(pr.m)}`)}
}
const relist=()=>{$('#list').innerHTML=dsaList();refresh()};
function goTopic(id){
  sel=D.topics.find(t=>t.id===id).month;
  if(view()!=='roadmap')history.pushState(null,'','#roadmap');
  render(); $('#month').scrollIntoView(); drawer('t|'+id);
}
$('#drawer').addEventListener('close',()=>document.body.append($('#toast')));
document.addEventListener('click',e=>{
  const q=s=>e.target.closest(s); let el;
  if(e.target.id==='drawer'||q('[data-close]'))return $('#drawer').close();
  if(el=q('[data-m]'))return pick(el.dataset.m,!el.classList.contains('chapter'));
  if(el=q('[data-page]'))return pick(D.months[el.dataset.page*5].key);
  if(el=q('[data-open]'))return drawer(el.dataset.open);
  if(el=q('[data-topic]')){e.preventDefault();return goTopic(el.dataset.topic)}
  if(q('#go')){const x=nextItems(month(sel))[0];return x?drawer(x.d,x.k):toast('This month is already done')}
  if(el=q('[data-filter]')){filter=el.dataset.filter;$$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b===el));return relist()}
  if(el=q('[data-star]')){const k=el.dataset.star,on=!S.star[k];on?S.star[k]=1:delete S.star[k];save();el.classList.toggle('on',on);el.setAttribute('aria-pressed',on);return}
  if(q('#theme')){S.theme=!S.theme?'light':S.theme==='light'?'dark':'';save();theme();return}
  if(q('#export')){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='roadmap-progress.json';a.click();return}
  if(q('#import'))return $('#file').click();
  if(el=q('#reset')){
    if(!el.dataset.sure){el.dataset.sure=1;el.textContent='Tap again to delete all progress';return}
    S.done={};S.star={};S.days={};S.log={};save();render();notice('All progress in this browser was deleted.');
  }
});
document.addEventListener('change',async e=>{
  const t=e.target;
  if(t.dataset.k){
    const k=t.dataset.k, d=iso(new Date());
    t.checked?S.done[k]=1:delete S.done[k];
    S.days[d]=Math.max(0,(S.days[d]||0)+(t.checked?1:-1)); if(!S.days[d])delete S.days[d];
    S.log[d]=(S.log[d]||[]).filter(x=>x!==k); if(t.checked)S.log[d].push(k); if(!S.log[d].length)delete S.log[d];
    save(); $$(`[data-k="${CSS.escape(k)}"]`).forEach(c=>c.checked=t.checked); refresh();
    if(t.checked){t.closest('.row')?.classList.add('just');cheer(k)}
    if($('#insights')){$('#journal').innerHTML=journal();$('#insights').innerHTML=insights();const n=document.createElement('div');n.innerHTML=chart();$('.chart').replaceWith(n.firstChild);setTimeout(()=>{if($('#next'))$('#next').innerHTML=upNext()},650)}
  }
  else if(t.id==='file'&&t.files[0]){try{const j=JSON.parse(await t.files[0].text());if(!j.done||typeof j.done!=='object')throw 0;S.done=j.done;S.star=j.star||{};S.days=j.days||{};S.log=j.log||{};save();render();notice('Progress imported.')}catch(x){notice('That file is not a progress export.')}}
});
document.addEventListener('input',e=>{if(e.target.id==='q'){query=e.target.value;relist()}});
document.addEventListener('toggle',e=>{const p=e.target.dataset&&e.target.dataset.pat;if(p&&!query)e.target.open?open.add(p):open.delete(p)},true);
addEventListener('hashchange',()=>{notice('');render();replay($('#main'));scrollTo(0,0)});
$$('[data-i]').forEach(e=>e.outerHTML=icon(e.dataset.i));
theme();render();replay($('#main'));
})();

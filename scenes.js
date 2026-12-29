// Hand-drawn SVG scenes for the page headers. Colours and movement come from style.css.
window.SCENES=(()=>{
const wrap=(k,body)=>`<svg class="scene ${k}" viewBox="0 0 800 300" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${body}</svg>`;
const cloud=(x,y,s,c)=>`<g class="${c}"><g transform="translate(${x} ${y}) scale(${s})"><path class="cloud" d="M20 60a26 26 0 0 1 8-50 38 38 0 0 1 70-6 30 30 0 0 1 46 18 20 20 0 0 1 6 38z"/></g></g>`;
const sun=(x,y,r)=>`<circle class="halo" cx="${x}" cy="${y}" r="${r*2.6}"/><circle class="sun" cx="${x}" cy="${y}" r="${r}"/>`;
const stars=`<g class="stars">${[[330,40],[420,90],[505,30],[590,120],[700,150],[760,40],[470,160],[380,130]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?1.4:2.1}"/>`).join('')}</g>`;
return {
  sky:wrap('sky',stars+sun(660,140,30)+cloud(360,108,.8,'drift a')+cloud(585,162,1.1,'drift b')+cloud(470,190,.55,'drift c')+
    '<path class="hill far" d="M250 300c90-70 170-50 250-34s150-60 300-52v86z"/><path class="hill" d="M320 300c110-48 190-12 270-22s130-34 210-24v46z"/>'),
  rain:wrap('rain',`<g class="bokeh">${[[380,230,14],[430,205,8],[500,245,18],[560,215,10],[610,250,12],[680,222,16],[735,240,9],[770,200,11]].map(([x,y,r],i)=>`<circle class="b${i%3}" cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><g class="drops">${Array.from({length:26},(_,i)=>`<path style="animation-delay:-${(i*.37%3.1).toFixed(2)}s" d="M${300+i*19+(i*37%13)} ${(i*71%190)}v${9+i%4*4}"/>`).join('')}</g><path class="frame" d="M560 0v300M300 92h500"/>`),
  golden:wrap('golden',sun(590,160,40)+cloud(420,40,1,'drift a')+cloud(640,70,.8,'drift c')+
    '<path class="town" d="M330 232v-40h26v-22h22v36h20v-54h24v66h18v-30h30v44zM640 232v-48h24v-30h22v42h18v-58h28v70h22v-26h46v50z"/><path class="bridge" d="M470 232q85-70 170 0M500 213v19M527 200v32M555 196v36M583 200v32M610 213v19M440 232h230"/><path class="water" d="M0 232h800v68H0z"/><path class="glint" d="M560 244h60M572 256h38M548 268h74M580 282h24M420 258h30M700 272h44"/>'),
  room:'<svg class="window" viewBox="0 0 150 90" aria-hidden="true"><path class="pane" d="M20 8h100v70H20z"/><path class="beam" d="M20 78l-20 12h90l30-12z"/><path class="bars" d="M20 8h100v70H20zM70 8v70M20 43h100M10 78h122"/><path class="curtain" d="M122 6c-6 22-22 30-14 50 6 14 2 20-2 26 22-4 36-10 40-6-14-22-8-48-10-70z"/></svg>'
};
})();

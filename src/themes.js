// Envelope themes. Lengths are inches on the envelope, so they adapt to every size.
const artIn=(k,x,y,s,r=0)=>{const z=s*124/114;return `<image href="${ART(k)}" x="${-z/2}" y="${-z/2}" width="${z}" height="${z}" transform="translate(${x} ${y}) rotate(${r})"/>`};
const rng=s=>{let a=[...s].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619),2166136261)>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const LAY={
  scatter:(o)=>c=>{const r=rng(o.seed||o.of.join()),out=[],put=[];const n=Math.round(o.n*c.W*c.H/50);for(let i=0;i<n*14&&out.length<n;i++){const s=o.min+r()*(o.max-o.min);let x=.25+r()*(c.W-.5),y=.25+r()*(c.H-.5);if(o.left&&r()<(x/c.W)*1.5)continue;if(!c.free(x,y,s*.62)||put.some(p=>Math.hypot(p[0]-x,p[1]-y)<(p[2]+s)*.62))continue;put.push([x,y,s]);const k=o.of[Math.floor(r()*o.of.length)];out.push(k[0]==='#'?shape(k,x,y,s,r()*360):artIn(k,x.toFixed(2),y.toFixed(2),s,(r()-.5)*(o.turn??60)))}return out.join('')},
  band:(kind,a,b,d)=>c=>{const x=.2,y=.2,w=.56,h=c.H-.4,id='bp'+(kind+a+(b||'')).replace(/\W/g,'');
    return `<defs>${pat(kind,id,a,b,d,x)}</defs><rect x="${x}" y="${y}" width="${w}" height="${h}" rx=".09" fill="url(#${id})" stroke="${INK}" stroke-width=".022"/>`+(kind==='flag'?`<rect x="${x}" y="${y}" width="${w}" height="${(h*.36).toFixed(2)}" rx=".09" fill="${b}" stroke="${INK}" stroke-width=".022"/>`+Array.from({length:Math.floor(h*.36/.24)},(_,i)=>[.16,.4].map(q=>`<path d="${starP(x+q,y+.17+i*.24,.075,.031)}" fill="#fff"/>`).join('')).join(''):'')},
  // a wide ribbon with little pictures marching down it
  ribbon:(bg,arts,s=.4)=>c=>{const h=c.H-.4,n=Math.max(4,Math.floor(h/(s+.16))),g=h/n;return `<rect x=".2" y=".2" width=".62" height="${h}" rx=".09" fill="${bg}" stroke="${INK}" stroke-width=".022"/>`+Array.from({length:n},(_,i)=>{const k=arts[i%arts.length],y=.2+g*(i+.5);return k[0]==='#'?shape(k,.51,y,s,i%2?14:-14):artIn(k,.51,y.toFixed(3),s)}).join('')},
  corner:(kind,a,b,d)=>c=>{const s=Math.min(c.W*.3,c.H*.52,2.9),x=.2,y=c.H-.2,id='cp'+(kind+a+(b||'')).replace(/\W/g,'');return `<defs>${pat(kind,id,a,b,d,x)}</defs><path d="M${x} ${y-s}V${y-.09}Q${x} ${y} ${x+.09} ${y}H${x+s}Z" fill="url(#${id})" stroke="${INK}" stroke-width=".026" stroke-linejoin="round"/>`},
  rays:(a,b)=>c=>{const r=Math.min(c.W*.34,c.H*.6,3),x=.2,y=c.H-.2,n=10;return Array.from({length:n},(_,i)=>{const p=q=>`${(x+r*Math.sin(q)).toFixed(3)} ${(y-r*Math.cos(q)).toFixed(3)}`,t=Math.PI/2/n;return `<path d="M${x} ${y}L${p(i*t)}A${r} ${r} 0 0 1 ${p((i+1)*t)}Z" fill="${i%2?b:a}"/>`}).join('')+`<path d="M${x} ${y}V${y-r}A${r} ${r} 0 0 1 ${x+r} ${y}Z" fill="none" stroke="${INK}" stroke-width=".026" stroke-linejoin="round"/>`},
  arcs:(cols)=>c=>{const R0=Math.min(c.W*.33,c.H*.6,2.95),t=.17,x=.2,y=c.H-.2;return cols.map((k,i)=>{const r=R0-t*i;return `<path d="M${x} ${y-r}A${r} ${r} 0 0 1 ${x+r} ${y}V${y}H${x}Z" fill="${k}"/>`}).join('')+[R0,R0-t*cols.length].map((r,i)=>`<path d="M${x} ${y-r}A${r} ${r} 0 0 1 ${x+r} ${y}${i?`H${x}Z`:''}" fill="${i?'#fff':'none'}" stroke="${INK}" stroke-width=".026"/>`).join('')},
  row:(arts,s=.5)=>c=>{const x0=.32,x1=Math.max(2.2,c.W-4.85),n=Math.max(3,Math.floor((x1-x0)/(s*1.08))),g=(x1-x0)/n;return Array.from({length:n},(_,i)=>artIn(arts[i%arts.length],(x0+g*(i+.5)).toFixed(3),(c.H-.24-s*.46).toFixed(3),s)).join('')},
  frame:(a,b)=>c=>{const i=.2,g=.085,x0=Math.max(1.2,c.W-4.75),yb=c.H-.72,f=(d,col,w)=>`<path d="M${x0} ${c.H-d}H${d+.18}Q${d} ${c.H-d} ${d} ${c.H-d-.18}V${d+.18}Q${d} ${d} ${d+.18} ${d}H${c.W-d-.18}Q${c.W-d} ${d} ${c.W-d} ${d+.18}V${yb}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;return f(i,a,.036)+f(i+g,b,.016)+[[x0+.1,c.H-i-g/2],[c.W-i-g/2,yb+.1]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".055" fill="${a}"/>`).join('')},
  ground:(fill,top,o={})=>c=>{const w=Math.min(c.W*.45,4),b=c.H-.2,h=(o.h||.5)*c.k,Y=q=>(b-h*q).toFixed(3),X=q=>(.22+(w-.22)*q).toFixed(3);return `<path d="M${X(0)} ${b}C${X(0)} ${Y(.75)} ${X(.09)} ${Y(1.05)} ${X(.24)} ${Y(1.02)} ${X(.42)} ${Y(.98)} ${X(.48)} ${Y(.78)} ${X(.63)} ${Y(.8)} ${X(.8)} ${Y(.82)} ${X(.92)} ${Y(.35)} ${X(1)} ${b}Z" fill="${fill}" stroke="${INK}" stroke-width=".03" stroke-linejoin="round"/>`+(top?`<path d="M${X(.1)} ${Y(.45)}q.13-.1.26 0t.26 0M${X(.5)} ${Y(.35)}q.11-.08.22 0t.22 0M${X(.78)} ${Y(.42)}q.08-.06.16 0" fill="none" stroke="${top}" stroke-width=".03" stroke-linecap="round"/>`:'')},
  string:(kind,cols)=>c=>{const x0=c.from[0]+c.from[2]+.3,x1=c.W-1.42,L=x1-x0;if(L<1.2)return'';const y=.24,sag=Math.min(.42,L*.11),q=t=>[x0+L*t,y+4*sag*t*(1-t)],n=Math.max(4,Math.round(L/(kind==='flags'?.42:.36)));let s=`<path d="M${x0} ${y}Q${x0+L/2} ${y+2*sag} ${x1} ${y}" fill="none" stroke="${kind==='flags'?INK:'#2a6b39'}" stroke-width=".026" stroke-linecap="round"/>`;for(let i=0;i<n;i++){const t=(i+.5)/n,[x,yy]=q(t),a=Math.atan2(4*sag*(1-2*t),L)*180/Math.PI,col=cols[i%cols.length];s+=`<g transform="translate(${x.toFixed(3)} ${yy.toFixed(3)}) rotate(${a.toFixed(1)})" stroke="${INK}" stroke-width=".018" stroke-linejoin="round">${kind==='flags'?`<path d="M-.15 0H.15L0 .32Z" fill="${col}"/>`:`<path d="M0 .05C.1 .13.09.25 0 .32-.09 .25-.1 .13 0 .05Z" fill="${col}"/><rect x="-.04" y="-.02" width=".08" height=".08" rx=".01" fill="#2a6b39"/>`}</g>`}return s}
};
function pat(kind,id,a,b,d,x=0){const P=(w,h,body,t='')=>`<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" ${t}>${body}</pattern>`,B=(w,h,f)=>`<rect width="${w}" height="${h}" fill="${f}"/>`,rot='patternTransform="rotate(45)"';return{
  candy:()=>P(.36,.36,B(.36,.36,b)+B(.18,.36,a),rot),air:()=>P(.6,.6,B(.6,.6,'#fff')+B(.19,.6,a)+`<rect x=".3" width=".19" height=".6" fill="${b}"/>`,rot),
  plaid:()=>P(.28,.28,B(.28,.28,b)+`<rect width=".14" height=".28" fill="${a}" opacity=".55"/><rect width=".28" height=".14" fill="${a}" opacity=".55"/><path d="M.21 0V.28M0 .21H.28" stroke="${d}" stroke-width=".016"/>`),
  gingham:()=>P(.28,.28,B(.28,.28,'#fff')+`<rect width=".14" height=".28" fill="${a}" opacity=".5"/><rect width=".28" height=".14" fill="${a}" opacity=".5"/>`),
  check:()=>P(.28,.28,B(.28,.28,b)+`<path d="M0 0H.14V.14H0ZM.14 .14H.28V.28H.14Z" fill="${a}"/>`),
  dots:()=>P(.28,.28,B(.28,.28,a)+`<circle cx=".07" cy=".07" r=".042" fill="${b}"/><circle cx=".21" cy=".21" r=".042" fill="${b}"/>`),
  zig:()=>P(.28,.28,B(.28,.28,b)+`<path d="M-.02 .16 .07 .06 .14 .14 .21 .06 .3 .16" fill="none" stroke="${a}" stroke-width=".07"/>${d?`<path d="M-.02 .3 .07 .2 .14 .28 .21 .2 .3 .3" fill="none" stroke="${d}" stroke-width=".04"/>`:''}`),
  argyle:()=>P(.28,.42,B(.28,.42,b)+`<path d="M.14 0 .28 .21 .14 .42 0 .21Z" fill="${a}"/><path d="M0 0 .28 .42M.28 0 0 .42" stroke="${d}" stroke-width=".014" stroke-dasharray=".03 .02"/>`),
  thin:()=>P(.16,1,B(.16,1,b)+B(.06,1,a)),
  flag:()=>P(.28,1,B(.28,1,'#fff')+B(.14,1,a),`x="${x}"`)}[kind]()}
function shape(k,x,y,s,r){const [c,t]=k.split(':'),b=`transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(0)})" fill="${c}"`;return t==='s'?`<path ${b} d="${starP(0,0,s/2)}"/>`:t==='r'?`<rect ${b} x="${-s/2}" y="${-s/5}" width="${s}" height="${s/2.5}" rx=".01"/>`:t==='f'?`<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(0)}) scale(${s/84}) translate(-50 -50)" stroke="${c}" stroke-width="6" stroke-linecap="round" fill="none">${spin(6,'<path d="M50 50V10M50 24 41 15M50 24 59 15"/>')}</g>`:t==='h'?`<g ${b.replace(/rotate\(.*?\)/,`rotate(${(r%50-25).toFixed(0)}) scale(${s/44}) translate(0 -20)`)}><path d="${HT}"/></g>`:`<circle ${b} r="${s/2}"/>`}
const conf=(n=26)=>LAY.scatter({of:['#e23b36:r','#4a90d9:r','#ffc233:r','#59b36a:r','#a06cd5:c','#ff8fab:c','#4a90d9:c'],n,min:.07,max:.13,left:1,seed:'party'});
const on=(k,x,s,up=.3,r=0)=>[k,x,(5.55-up-.43*s)/5.75,s,r];
const T=(id,name,when,desk,to,from,layers,items,o={})=>({id,name,when,desk,to,from,layers,items,...o});
// lettering: [font, size, color, extras]
const THEMES=[
 T('plain','Plain and simple','any','#2c5364',['Georgia',20,'#111111'],['Georgia',12,'#111111'],[],[]),
 T('border','Fine border','any','#33446b',['Schoolbook',20,'#1c2f5e'],['Schoolbook',11,'#1c2f5e'],[LAY.frame('#1c2f5e','#b08a2e')],[],{in:.14}),
 T('holly','Holly and berries','xmas','#1d5638',['Schoolbook',20,'#1f6b3d',{big:1}],['Schoolbook',11,'#b3231f'],[LAY.frame('#2e8b4f','#d8322f')],[['holly',.175,.745,2.4,0]],{in:.14}),
 T('lights','Christmas lights','xmas','#14403a',['Schoolbook',20,'#1f6b3d',{big:1}],['Schoolbook',11,'#1f6b3d'],[LAY.string('lights',['#e23b36','#ffc233','#4a90d9','#59b36a','#ff8fab']),LAY.ground('#eaf4fc','#b9d6ea')],[on('tree',.135,2.35,.3),on('gift',.3,1.15,.22)]),
 T('snowman','Snowy day','xmas winter','#24507c',['Segoe Print',19,'#1c3f7a'],['Segoe Print',10,'#1c3f7a'],[LAY.scatter({of:['#7db9e8:f','#a9d3f2:f','#5b9fd6:f'],n:20,min:.16,max:.42,seed:'snow2'}),LAY.ground('#f3f9fe','#bcd8ec')],[on('tree',.3,1.55,.3),on('snowman',.145,2.2,.26)]),
 T('candy','Candy cane','xmas','#8f1f22',['Schoolbook',20,'#a3201d',{big:1}],['Schoolbook',11,'#a3201d'],[LAY.band('candy','#d8322f','#ffffff')],[['ginger',.215,.74,1.75,-6],['cane',.355,.77,1.3,10]],{in:.6}),
 T('truck','Bringing home the tree','xmas winter','#5b2a22',['Trebuchet MS',19,'#7a2b20',{b:1}],['Trebuchet MS',11,'#7a2b20'],[LAY.scatter({of:['#8cc0e8:f','#a9cbe6:c','#a9cbe6:c'],n:24,min:.07,max:.24,seed:'snow5'}),LAY.ground('#f3f9fe','#bcd8ec',{h:.34})],[on('truck',.2,2.75,.02)],{toX:.44}),
 T('newyear','Happy New Year','newyear','#2b2a55',['Schoolbook',20,'#2b2a55',{big:1}],['Schoolbook',11,'#2b2a55'],[LAY.scatter({of:['#ffc233:s','#a06cd5:s','#4a90d9:s','#ffc233:c'],n:22,min:.09,max:.2,left:1})],[['champagne',.15,.735,2.2,0],['fireworks',.315,.55,1.4,0]]),
 T('party','Birthday party','birthday','#1c6a73',['Comic Sans MS',19,'#17606a',{big:1}],['Comic Sans MS',10,'#17606a'],[LAY.string('flags',['#e23b36','#ffc233','#4a90d9','#59b36a','#a06cd5']),conf()],[['cake',.15,.755,2.1,0],['partyhat',.315,.8,1.2,12]]),
 T('balloons','Balloons','birthday','#6b2f7d',['Trebuchet MS',20,'#5d2a6d',{b:1}],['Trebuchet MS',11,'#5d2a6d'],[conf(20)],[['balloons',.155,.67,2.6,-4],['gift',.32,.81,1.35,4]]),
 T('love','With love','love','#9b2545',['Segoe Script',19,'#a3203f'],['Segoe Script',10,'#a3203f'],[LAY.scatter({of:['#e23b5a:h','#ff8fab:h','#ffc2d1:h'],n:20,min:.12,max:.3,left:1})],[['loveletter',.175,.76,2.3,-6]]),
 T('wedding','Wedding rings','love','#6d5a2b',['Calligraphy',24,'#4a3c16',{big:1,align:'center'}],['Calligraphy',14,'#4a3c16'],[LAY.frame('#b08a2e','#b08a2e')],[['rings',.18,.76,1.7,0]],{in:.14}),
 T('garden','Spring garden','spring flowers','#2f6b3a',['Schoolbook',20,'#8a2f63',{big:1}],['Schoolbook',11,'#2a6b39'],[LAY.ground('#8fd08a','#4c9a4c',{h:.42})],[on('daisies',.265,1.75,.24),on('tulips',.115,1.8,.28),['butterfly',.34,.5,.8,14],['ladybug',.38,.875,.4,70]]),
 T('bouquet','A bouquet for you','flowers any','#5a3e7a',['Segoe Script',19,'#5a3478'],['Segoe Script',10,'#5a3478'],[LAY.scatter({of:['#ff8fab:c','#ffc233:c','#a06cd5:c','#5fa3ea:c'],n:12,min:.06,max:.12,left:1})],[['bouquet',.17,.715,2.7,-6]]),
 T('easter','Easter morning','easter spring','#3d7a6a',['Segoe Print',19,'#6b3d8a'],['Segoe Print',10,'#6b3d8a'],[LAY.ground('#a5dc9c','#5fae5c',{h:.4})],[on('bunny',.115,2,.3),on('eggs',.25,1.2,.16),on('chick',.36,.95,.18)],{toX:.43}),
 T('dove','Quiet dove','any','#4b5a6b',['Schoolbook',20,'#3b4756'],['Schoolbook',11,'#3b4756'],[LAY.frame('#8b9aab','#c3ccd6')],[['dove',.19,.73,1.9,0]],{in:.14}),
 T('lake','Day at the lake','summer','#185f86',['Trebuchet MS',19,'#14517a',{b:1}],['Trebuchet MS',11,'#14517a'],[LAY.ground('#7cc4ea','#ffffff',{h:.46})],[on('lighthouse',.31,1.75,.3),on('sailboat',.145,2.05,.2,-3),['fish',.4,.885,.42,0]],{toX:.44}),
 T('sunny','Sunny hello','summer any','#b0520c',['Comic Sans MS',19,'#a14708'],['Comic Sans MS',10,'#a14708'],[LAY.band('dots','#ffc233','#ffffff')],[['sun',.24,.73,2,0]],{in:.6}),
 T('july','Fourth of July','july','#22386f',['Schoolbook',20,'#22386f',{big:1}],['Schoolbook',11,'#b3231f'],[LAY.string('flags',['#d8322f','#ffffff','#2b4f9c']),LAY.scatter({of:['#d8322f:s','#2b4f9c:s'],n:14,min:.12,max:.22,left:1})],[['flag',.155,.735,2.2,0],['firecracker',.32,.775,1.4,10]]),
 T('stripes','Stars and stripes','july any','#7c1f24',['Schoolbook',20,'#22386f',{b:1}],['Schoolbook',11,'#22386f'],[LAY.band('flag','#d8322f','#2b4f9c')],[['stars',.24,.75,1.8,0]],{in:.6}),
 T('leaves','Falling leaves','fall','#7a3a12',['Georgia',20,'#7a3510',{big:1}],['Georgia',11,'#7a3510'],[LAY.scatter({of:['leaf1','leaf2','leaf3'],n:15,min:.3,max:.55,turn:200,left:1,seed:'fall3'})],[['pumpkin',.155,.76,2.1,0],['acorns',.32,.82,1.15,0]]),
 T('spooky','Trick or treat','halloween','#3f2a63',['Comic Sans MS',19,'#4a2f78',{b:1}],['Comic Sans MS',10,'#4a2f78'],[LAY.scatter({of:['#f28c28:s','#6a4bb0:s'],n:14,min:.09,max:.16,left:1})],[['jack',.145,.765,2,0],['ghost',.32,.74,1.5,8],['bats',.22,.4,1.1,-6]]),
 T('turkey','Thanksgiving','thanksgiving fall','#6e2f1a',['Schoolbook',20,'#6e2f1a',{big:1}],['Schoolbook',11,'#6e2f1a'],[LAY.band('plaid','#c8541f','#fff1d6','#7a2b10')],[['turkey',.25,.73,2.2,0]],{in:.6}),
 T('dogs','From the dogs','any pets','#5c4028',['Trebuchet MS',19,'#5c3a1e',{b:1}],['Trebuchet MS',11,'#5c3a1e'],[LAY.scatter({of:['paw1'],n:14,min:.26,max:.36,turn:80,left:1,seed:'woof'})],[['dog',.155,.735,2.2,0],['bone',.325,.85,1.1,0]]),
 T('football','Game day','football fall','#1f5b2e',['Trebuchet MS',18,'#1d4f2a',{b:1,caps:1}],['Trebuchet MS',11,'#1d4f2a'],[LAY.ground('#6fbf73','#ffffff',{h:.4})],[on('football',.17,1.9,.2)]),
 T('baby','New baby','baby','#3c6f96',['Segoe Print',19,'#2f6690'],['Segoe Print',10,'#2f6690'],[LAY.band('dots','#a9d3f7','#ffffff')],[['stork',.225,.72,1.85,0],['duck',.375,.835,.9,0]],{in:.6,toX:.44}),
 T('grad','Graduation','grad','#2d3866',['Schoolbook',20,'#2d3866',{b:1}],['Schoolbook',11,'#2d3866'],[conf(24)],[['gradcap',.18,.75,2.4,-6]]),
 T('airmail','Air mail','any','#2a4a86',['Courier New',18,'#1c3f7a',{b:1}],['Courier New',11,'#1c3f7a'],[LAY.band('air','#d8322f','#2b4f9c')],[['bluebird',.25,.75,2,0]],{in:.6}),
 T('coffee','Coffee with a friend','any','#7a2622',['Georgia',20,'#6b2420',{it:1}],['Georgia',11,'#6b2420'],[],[['coffee',.14,.755,1.9,0],['flowerpot',.31,.74,1.7,0]])
];
const NEW=(cat,...a)=>{const t=T(...a);t.cat=cat;THEMES.push(t)};
const FCAT={"plain": "Everyday", "border": "Everyday", "holly": "Christmas", "lights": "Christmas", "snowman": "Christmas", "candy": "Christmas", "truck": "Christmas", "newyear": "New Year", "party": "Birthday", "balloons": "Birthday", "love": "Love and weddings", "wedding": "Love and weddings", "garden": "Flowers and garden", "bouquet": "Flowers and garden", "easter": "Easter and spring", "dove": "Get well and sympathy", "lake": "Summer and lake", "sunny": "Everyday", "july": "Patriotic", "stripes": "Patriotic", "leaves": "Fall and Thanksgiving", "spooky": "Halloween", "turkey": "Fall and Thanksgiving", "dogs": "Animals", "football": "Sports and hobbies", "baby": "Family news", "grad": "Family news", "airmail": "Everyday", "coffee": "Everyday"};THEMES.forEach(t=>t.cat=FCAT[t.id]);
const F={sb:'Schoolbook',ca:'Calligraphy',bk:'Bookman Bold',sp:'Segoe Print',ss:'Segoe Script',cs:'Comic Sans MS',tr:'Trebuchet MS',ge:'Georgia',cn:'Courier New'},Q=(f,c,x={},s)=>[F[f],s||{sb:20,ca:24,bk:18,sp:19,ss:19,cs:19,tr:19,ge:20,cn:18}[f],c,x],q=(f,c)=>[F[f],{sb:11,ca:14,bk:10,sp:10,ss:10,cs:10,tr:11,ge:11,cn:11}[f],c],IN={in:.14},BD={in:.6},RB={in:.66,toX:.44};
const snowy=(n=20,seed='sn')=>LAY.scatter({of:['#7db9e8:f','#a9d3f2:f','#5b9fd6:f'],n,min:.16,max:.4,seed}),dotty=(cols,n=14,seed='d')=>LAY.scatter({of:cols.map(c=>c+':c'),n,min:.06,max:.13,left:1,seed}),HILL=LAY.ground('#f3f9fe','#bcd8ec'),LAWN=LAY.ground('#8fd08a','#4c9a4c',{h:.42});
let g;
g='Christmas';
NEW(g,'santa','Here comes Santa','xmas','#8d1f24',Q('sb','#a3201d',{big:1}),q('sb','#1f6b3d'),[snowy(16,'st')],[['santa',.16,.72,2.3,0]]);
NEW(g,'reindeer','Red-nosed reindeer','xmas','#5a3a24',Q('bk','#6b3f1c'),q('bk','#6b3f1c'),[LAY.band('plaid','#c8322f','#f7ead2','#1f6b3d')],[['reindeer',.25,.725,2.2,0]],BD);
NEW(g,'nativity','Silent night','xmas','#1d2a55',Q('sb','#1d2a55',{big:1}),q('sb','#1d2a55'),[LAY.frame('#1d2a55','#c79a2b'),LAY.scatter({of:['#e8b730:s'],n:9,min:.09,max:.16,left:1,seed:'nt'})],[['nativity',.185,.72,2.4,0]],IN);
NEW(g,'ginger','Gingerbread house','xmas','#7a3f1c',Q('cs','#8a4a1c',{b:1}),q('cs','#8a4a1c'),[HILL,snowy(12,'gh')],[on('gingerhouse',.145,2.2,.26),on('ginger',.31,1.25,.24)]);
NEW(g,'penguins','Penguin pals','xmas winter','#1f4f74',Q('cs','#1c4a6b'),q('cs','#1c4a6b'),[HILL,snowy(18,'pp')],[on('penguin',.13,2,.26),on('sled',.31,1.55,.18)]);
NEW(g,'globe','Snow globe','xmas winter','#6e1f2b',Q('sb','#8f2230',{big:1}),q('sb','#8f2230'),[LAY.frame('#8f2230','#8f2230')],[['snowglobe',.18,.725,2.2,0]],IN);
NEW(g,'cardinal','Winter cardinals','xmas winter','#7a1f24',Q('sb','#8f1f24'),q('sb','#8f1f24'),[snowy(20,'cd')],[['cardinals',.175,.74,2.7,0]]);
NEW(g,'stocking','Stockings are hung','xmas','#8a1f22',Q('sb','#a3201d',{big:1}),q('sb','#1f6b3d'),[LAY.ribbon('#2e8b4f',['stocking','ornament','cane','bells'],.46)],[['stocking',.255,.73,1.8,8]],RB);
NEW(g,'angel','Christmas angel','xmas','#5b4a86',Q('ca','#4b3a78',{big:1,align:'center'}),q('ca','#4b3a78'),[LAY.frame('#c79a2b','#e6cf8f')],[['angel',.185,.72,2.2,0]],IN);
NEW(g,'cocoa','Cookies and cocoa','xmas winter','#4a2c1f',Q('sp','#5c3422'),q('sp','#5c3422'),[LAY.corner('plaid','#c8322f','#f7ead2','#1f6b3d')],[['cocoa',.15,.71,1.9,0],['cookies',.32,.8,1.35,0]]);
NEW(g,'poinsettia','Poinsettias','xmas','#205b38',Q('sb','#a3201d',{big:1}),q('sb','#205b38'),[LAY.band('gingham','#2e8b4f')],[['poinsettia',.215,.79,1.5,0],['poinsettia',.325,.71,1.25,20],['poinsettia',.2,.52,1,-12]],BD);
NEW(g,'wreath','Wreath on the door','xmas','#1c4d33',Q('sb','#1f6b3d',{big:1}),q('sb','#1f6b3d'),[LAY.frame('#d8322f','#2e8b4f')],[['wreath',.185,.715,2.4,0]],IN);
NEW(g,'sleigh','Sleigh ride','xmas winter','#23406e',Q('bk','#23406e'),q('bk','#23406e'),[HILL,snowy(16,'sl')],[on('sleigh',.2,2.7,.2)]);
NEW(g,'skating','Out skating','xmas winter','#2a5a7a',Q('sp','#1f5273'),q('sp','#1f5273'),[LAY.ground('#cfe8f8','#ffffff',{h:.3}),snowy(20,'sk')],[['skates',.17,.73,2.1,0]]);
NEW(g,'candles','Candle in the window','xmas','#5a2a1c',Q('ge','#7a2b20',{it:1}),q('ge','#7a2b20'),[LAY.string('lights',['#ffcf40','#fff1b8'])],[['candle',.16,.71,2.3,0]]);
NEW(g,'hanukkah','Happy Hanukkah','xmas','#1f3f80',Q('sb','#1f3f80',{big:1}),q('sb','#1f3f80'),[LAY.frame('#2b5fb8','#c79a2b')],[['menorah',.195,.725,2.3,0]],IN);
g='New Year';
NEW(g,'midnight','Ring in the new year','newyear','#1f1d40',Q('bk','#2b2a55'),q('bk','#2b2a55'),[LAY.rays('#ffe9a8','#fff6da'),conf(26)],[['clock',.125,.77,1.6,-8],['popper',.27,.63,1.4,0]]);
g='Birthday';
NEW(g,'cupcakes','Cupcakes','birthday','#8a3a5c',Q('cs','#93315a',{big:1}),q('cs','#93315a'),[LAY.band('dots','#ff9cc0','#ffffff')],[['cupcake',.235,.73,2,0]],BD);
NEW(g,'surprise','Surprise!','birthday','#a0401c',Q('bk','#a03c14'),q('bk','#a03c14'),[LAY.rays('#ffd97a','#fff1c9')],[['gift',.12,.78,1.7,0],['popper',.27,.67,1.5,4]]);
NEW(g,'king','King for a day','birthday','#46307a',Q('sb','#46307a',{big:1}),q('sb','#46307a'),[LAY.scatter({of:['#ffc233:s','#a06cd5:s','#ffc233:c'],n:18,min:.1,max:.2,left:1,seed:'kg'})],[['crown',.165,.75,2.2,-4]]);
NEW(g,'kidparty','Choo-choo birthday','birthday','#1f5a8a',Q('cs','#1d5a8a',{b:1}),q('cs','#1d5a8a'),[LAY.string('flags',['#e23b36','#ffc233','#4a90d9']),LAWN],[on('train',.17,2.4,.24),['balloons',.33,.55,1.4,6]]);
NEW(g,'doggybday','Birthday dog','birthday pets','#7a4a1c',Q('tr','#7a4a1c',{b:1}),q('tr','#7a4a1c'),[conf(22)],[['sitdog',.15,.73,2.2,0],['partyhat',.139,.53,.85,-8],['slice',.31,.82,1.25,0]]);
NEW(g,'fishing','Gone fishing birthday','birthday summer','#1d5f6b',Q('bk','#1a5864'),q('bk','#1a5864'),[LAY.ground('#7cc4ea','#ffffff',{h:.4})],[['bobber',.17,.66,2.3,0],['fish',.33,.85,.8,0]]);
g='Love and weddings';
NEW(g,'valentine','Be my valentine','love','#a3264a',Q('ca','#a3203f',{big:1}),q('ca','#a3203f'),[LAY.ribbon('#ffc2d1',['#e23b5a:h','#ffffff:h'],.36)],[['arrowheart',.25,.73,2.1,0]],RB);
NEW(g,'lovebirds','Lovebirds','love','#7a3a6a',Q('ss','#8a2f63'),q('ss','#8a2f63'),[LAY.scatter({of:['#ff8fab:h','#e23b5a:h'],n:12,min:.12,max:.24,left:1,seed:'lb'})],[['lovebirds',.175,.74,2.5,0]]);
NEW(g,'roses','Red roses','love','#7d1f35',Q('ca','#8f1f3a',{big:1}),q('ca','#8f1f3a'),[LAY.frame('#a3203f','#e8a2b4')],[['rose',.12,.72,2,-14],['rose',.22,.69,2.2,2],['rose',.32,.735,1.9,16]],{in:.14,toX:.46});
NEW(g,'cake','Wedding day','love','#56657a',Q('ca','#46546a',{big:1,align:'center'}),q('ca','#46546a'),[LAY.frame('#9aa8ba','#d6dde6')],[['weddingcake',.185,.715,2.4,0]],IN);
NEW(g,'chocolates','Sweets for my sweet','love','#7a2038',Q('ss','#8f2442'),q('ss','#8f2442'),[LAY.corner('dots','#ffc2d1','#ffffff')],[['chocolates',.16,.75,2.1,-6]]);
NEW(g,'chapel','Little white chapel','love','#4a6a52',Q('sb','#3a5a42'),q('sb','#3a5a42'),[LAWN],[on('church',.165,2.4,.28),on('bells',.33,1.1,.3)]);
g='Flowers and garden';
NEW(g,'sunflowers','Sunflowers','flowers summer fall','#8a5a0c',Q('sb','#7a4a0c',{big:1}),q('sb','#7a4a0c'),[LAWN],[on('sunflower',.1,2.3,.26,-4),on('sunflower',.21,1.9,.24),on('sunflower',.31,1.5,.2,6)]);
NEW(g,'lilies','White lilies','flowers any','#3f5f4a',Q('ca','#2f5540',{big:1}),q('ca','#2f5540'),[LAY.frame('#5f8f70','#c5dccb')],[['lily',.185,.71,2.4,0]],IN);
NEW(g,'wildflowers','Wildflower row','flowers spring summer','#4a4a8a',Q('sb','#4a3f86'),q('sb','#4a3f86'),[LAY.row(['daisies','tulips','bluebells','sunflower'],.95)],[['butterfly',.2,.56,.9,-12],['butterfly',.33,.64,.6,16]]);
NEW(g,'hummingbird','Hummingbird','flowers summer','#1d6b5e',Q('sp','#1a6256'),q('sp','#1a6256'),[dotty(['#ff8fab','#8fd0c0','#ffc233'],12,'hb')],[['hummingbird',.12,.6,1.7,0],['flowerpot',.28,.76,1.7,0]]);
NEW(g,'butterflies','Butterflies','flowers spring','#8a4a14',Q('ss','#8f4a12'),q('ss','#8f4a12'),[LAY.scatter({of:['butterfly'],n:9,min:.3,max:.55,turn:90,left:1,seed:'bf'})],[['butterfly',.17,.74,2.1,-8]]);
NEW(g,'birdhouse','Birdhouse','flowers spring','#2a5f8a',Q('sb','#1f5580'),q('sb','#1f5580'),[LAWN],[on('birdhouse',.14,2.4,.18),on('daisies',.29,1.5,.24)]);
NEW(g,'bees','Busy bees','flowers summer','#7a5a0c',Q('cs','#6b4a08',{b:1}),q('cs','#6b4a08'),[LAY.band('check','#ffcf40','#fff6da')],[['bee',.22,.6,1.3,-8],['daisies',.27,.78,1.7,0]],BD);
NEW(g,'pansies','Pansies','flowers spring','#54307a',Q('sb','#54307a',{big:1}),q('sb','#54307a'),[LAY.corner('gingham','#a06cd5')],[['pansy',.16,.74,2.2,0]]);
NEW(g,'gardener','In the garden','flowers spring','#2f6b3a',Q('bk','#2a6033'),q('bk','#2a6033'),[LAWN],[on('wateringcan',.16,2.1,.26),on('tulips',.31,1.6,.24)]);
g='Easter and spring';
NEW(g,'basket','Easter basket','easter','#6a4a94',Q('cs','#6a3f94'),q('cs','#6a3f94'),[LAY.band('zig','#a06cd5','#ffffff','#ffc233')],[['basket',.24,.73,2,0]],BD);
NEW(g,'lambs','Spring lamb','easter spring','#3f7a5a',Q('sp','#2f6b4a'),q('sp','#2f6b4a'),[LAWN],[on('lamb',.155,2.1,.28),on('tulips',.32,1.35,.24)]);
NEW(g,'cross','Easter lilies','easter','#6b5a2c',Q('sb','#5a4a20'),q('sb','#5a4a20'),[LAY.frame('#c79a2b','#ead9a8')],[['cross',.18,.72,2.3,0]],IN);
NEW(g,'irish','Luck of the Irish','irish','#1a6a3a',Q('bk','#17603a'),q('bk','#17603a'),[LAY.scatter({of:['shamrock'],n:12,min:.26,max:.46,turn:80,left:1,seed:'ir'})],[['potofgold',.165,.75,2.1,0]]);
NEW(g,'rainbow','Over the rainbow','spring irish any','#2f5f9a',Q('cs','#2b5690'),q('cs','#2b5690'),[LAY.arcs(['#ef5148','#f79c40','#ffd84d','#6cc47a','#5fa3ea','#a06cd5'])],[['sun',.35,.63,1.2,0]],{toX:.45});
NEW(g,'showers','April showers','spring','#35618a',Q('sp','#2b5a85'),q('sp','#2b5a85'),[LAY.scatter({of:['#8cc0e8:c','#4a90d9:c'],n:20,min:.06,max:.12,left:1,seed:'ra'})],[['umbrella',.16,.73,2.3,-10],['raincloud',.32,.6,1.2,0]]);
NEW(g,'kites','Kite weather','spring summer','#1f6a94',Q('tr','#1c6189',{b:1}),q('tr','#1c6189'),[LAWN],[['kite',.17,.62,2,4],['kite',.32,.55,1.1,-10]]);
g='Summer and lake';
NEW(g,'beach','At the beach','summer','#0f6a80',Q('cs','#0e6176',{b:1}),q('cs','#0e6176'),[LAY.ground('#ffe09a','#d9a94e',{h:.42})],[on('palm',.125,2.4,.28),on('beach',.26,1.1,.26),on('crab',.365,.75,.16)],{toX:.46});
NEW(g,'shells','Seashells','summer','#a0522c',Q('ge','#94481f',{it:1}),q('ge','#94481f'),[LAY.ribbon('#bfe6f4',['shell','starfish'],.44)],[['shell',.23,.76,1.6,-10],['starfish',.34,.8,1,12]],RB);
NEW(g,'camping','Camping out','summer fall','#274a35',Q('bk','#23442f'),q('bk','#23442f'),[LAY.ground('#6fae6a','#3f7f45',{h:.38})],[on('tent',.15,2.3,.24),on('campfire',.31,1.35,.2)]);
NEW(g,'pool','By the pool','summer','#0d6f94',Q('cs','#0c678a',{b:1}),q('cs','#0c678a'),[LAY.band('zig','#5fc4ea','#ffffff','#2f8fc4')],[['float',.225,.75,1.8,0],['sunglasses',.33,.84,1.1,-8]],{in:.6,toX:.44});
NEW(g,'picnic','Summer picnic','summer','#8a2420',Q('sb','#8f2420',{big:1}),q('sb','#8f2420'),[LAY.corner('gingham','#d8322f')],[['watermelon',.15,.77,1.9,-8],['lemonade',.31,.76,1.5,0]]);
NEW(g,'cookout','Backyard cookout','summer july','#7a2a1a',Q('tr','#7a2a1a',{b:1}),q('tr','#7a2a1a'),[LAWN],[on('grill',.155,2.2,.24),on('burger',.32,1.1,.24)]);
NEW(g,'ducks','Ducks on the pond','summer spring','#2a5a4a',Q('sb','#23503f'),q('sb','#23503f'),[LAY.ground('#7cc4ea','#ffffff',{h:.44})],[on('mallard',.15,2,.24),on('mallard',.315,1.2,.2)]);
NEW(g,'harbor','Harbor lights','summer','#1f3f66',Q('sb','#1f3f66',{b:1}),q('sb','#1f3f66'),[LAY.frame('#1f3f66','#d8322f')],[['lighthouse',.15,.7,2.3,0],['anchor',.31,.79,1.2,8]],IN);
NEW(g,'turtles','Slow and steady','summer any','#3a6a3a',Q('cs','#2f5f30'),q('cs','#2f5f30'),[LAWN],[on('turtle',.17,2.3,-.02),['dragonfly',.32,.6,1,12]]);
g='Patriotic';
NEW(g,'liberty','Let freedom ring','july','#5a3a20',Q('sb','#22386f',{big:1}),q('sb','#22386f'),[LAY.frame('#2b4f9c','#d8322f')],[['bell',.185,.72,2.3,0]],IN);
NEW(g,'unclesam','Yankee Doodle','july','#8a1f28',Q('bk','#22386f'),q('bk','#a3201d'),[LAY.rays('#f6b5b2','#ffffff')],[['samhat',.15,.77,2.1,-8],['firecracker',.3,.62,1.2,14]]);
NEW(g,'veteran','Thank you, veterans','july any','#22386f',Q('sb','#22386f',{b:1}),q('sb','#22386f'),[LAY.band('flag','#d8322f','#2b4f9c')],[['medal',.225,.73,2,0],['heartflag',.34,.8,1.1,0]],{in:.6,toX:.44});
NEW(g,'fireworks','Fireworks night','july newyear','#1d2350',Q('tr','#22386f',{b:1}),q('tr','#22386f'),[LAY.scatter({of:['#d8322f:s','#2b4f9c:s','#ffc233:s'],n:16,min:.09,max:.17,left:1,seed:'fw'})],[['fireworks',.17,.7,2.6,0]]);
g='Fall and Thanksgiving';
NEW(g,'harvest','Harvest table','fall thanksgiving','#7a4a10',Q('sb','#74440c',{big:1}),q('sb','#74440c'),[LAY.corner('plaid','#d98a1f','#fff4dc','#7a2b10')],[['corn',.115,.76,1.7,-10],['wheat',.23,.73,1.7,4],['apple',.33,.83,1,0]]);
NEW(g,'orchard','Apple picking','fall','#8a2018',Q('sp','#8a2018'),q('sp','#8a2018'),[LAY.ribbon('#fff1d6',['apple'],.42)],[['apple',.24,.75,1.8,-6]],RB);
NEW(g,'owl','Wise old owl','fall','#4f3320',Q('ge','#4f3320'),q('ge','#4f3320'),[LAY.scatter({of:['leaf1','leaf2','leaf3'],n:14,min:.28,max:.5,turn:200,left:1,seed:'ow'})],[['owl',.155,.73,2.2,0]]);
NEW(g,'scarecrow','Scarecrow','fall halloween','#2f4f80',Q('cs','#2a4a78',{b:1}),q('cs','#2a4a78'),[LAY.ground('#e8c46a','#b8862c',{h:.4})],[on('scarecrow',.145,2.3,.22),on('pumpkin',.31,1.25,.22)]);
NEW(g,'pie','Pumpkin pie season','fall thanksgiving','#8a3f12',Q('sb','#80390f',{big:1}),q('sb','#80390f'),[LAY.band('gingham','#e98427')],[['pie',.245,.75,2,0]],BD);
NEW(g,'squirrel','Gathering acorns','fall','#6a3a18',Q('tr','#6a3a18',{b:1}),q('tr','#6a3a18'),[LAY.scatter({of:['leaf1','leaf2'],n:9,min:.26,max:.44,turn:200,left:1,seed:'sq'})],[['squirrel',.15,.735,2.2,0],['acorns',.32,.82,1.1,0]]);
g='Halloween';
NEW(g,'blackcat','Black cat','halloween','#2d2442',Q('bk','#3a2d58'),q('bk','#3a2d58'),[LAY.scatter({of:['#f28c28:s','#5b3f8c:s'],n:12,min:.1,max:.17,left:1,seed:'bc'})],[['blackcat',.15,.73,2.2,0],['witchhat',.31,.8,1.4,8]]);
NEW(g,'candycorn','Candy corn','halloween','#a04a0c',Q('cs','#94440a',{b:1}),q('cs','#94440a'),[LAY.band('zig','#f28c28','#fff4dc','#ffcf40')],[['candycorn',.24,.75,1.9,0]],BD);
NEW(g,'web','Along came a spider','halloween','#3f3560',Q('tr','#443a68',{b:1}),q('tr','#443a68'),[],[['web',.14,.72,2.2,0],['jack',.31,.81,1.35,0]]);
g='Animals';
NEW(g,'cats','Cat person','any pets','#a05a14',Q('cs','#96520f',{b:1}),q('cs','#96520f'),[LAY.scatter({of:['paw1'],n:12,min:.24,max:.34,turn:80,left:1,seed:'ct'})],[['cat',.155,.735,2.1,0],['blackcat',.32,.8,1.35,0]]);
NEW(g,'farm','On the farm','any','#8a2a20',Q('bk','#80261c'),q('bk','#80261c'),[LAWN],[on('cow',.11,1.75,.28),on('pig',.23,1.4,.26),on('rooster',.335,1.3,.2)],{toX:.45});
NEW(g,'woods','Woodland friends','any fall','#3a5530',Q('sb','#334d2a',{big:1}),q('sb','#334d2a'),[LAY.ground('#8fbf7a','#4f8a45',{h:.36})],[on('bear',.105,1.7,.26),on('fox',.225,1.45,.26),on('squirrel',.34,1.25,.2)],{toX:.45});
NEW(g,'wiener','Wiener dog','any pets','#7a4020',Q('tr','#743b1c',{b:1}),q('tr','#743b1c'),[LAY.row(['bone'],.62)],[['dachshund',.175,.68,2.6,0]]);
NEW(g,'puppy','Good dog','any pets','#2f6a94',Q('cs','#275f88',{b:1}),q('cs','#275f88'),[LAWN],[on('doghouse',.13,2.1,.28),on('sitdog',.29,1.75,.22)]);
NEW(g,'horses','Horseshoe luck','any','#5a4030',Q('ge','#5a3c28'),q('ge','#5a3c28'),[LAY.band('plaid','#8a5a34','#f4e6cf','#3a5a7a')],[['horse',.24,.74,1.9,0]],BD);
NEW(g,'songbirds','Songbirds','any spring','#2a5a94',Q('ss','#245288'),q('ss','#245288'),[dotty(['#8cc6f0','#ff8fab','#ffc233'],12,'sb')],[['bluebird',.15,.74,2.1,0],['music',.31,.64,1.1,8]]);
g='Sports and hobbies';
NEW(g,'kickoff','Kickoff','football fall','#1f3a78',Q('tr','#1f3a78',{b:1,caps:1},18),q('tr','#1f3a78'),[LAY.band('thin','#ffcf40','#2b4f9c')],[['helmet',.235,.73,2,0],['football',.345,.84,.95,0]],{in:.6,toX:.445});
NEW(g,'baseball','Play ball','summer sports','#8a2020',Q('bk','#8a2020'),q('bk','#22386f'),[LAY.rays('#d9f0d2','#f3fbef')],[['baseball',.145,.76,1.9,-10]]);
NEW(g,'golf','Tee time','summer sports','#1f6a40',Q('sb','#1c6039',{b:1}),q('sb','#1c6039'),[LAY.band('argyle','#59b36a','#f3f7e8','#1f5b2e')],[['golf',.25,.73,2,0]],BD);
NEW(g,'bowling','Bowling night','any sports','#23407a',Q('tr','#23407a',{b:1}),q('tr','#23407a'),[LAY.scatter({of:['#d8322f:s','#4a90d9:s'],n:12,min:.1,max:.18,left:1,seed:'bw'})],[['bowling',.165,.74,2.2,0]]);
NEW(g,'gameshow','Spin the wheel','any','#5a2a86',Q('bk','#54267e'),q('bk','#54267e'),[LAY.rays('#ffd97a','#ffeebd')],[['prizewheel',.155,.735,2.2,0]]);
NEW(g,'cards','Card night','any','#1f5a3a',Q('sb','#1b5234',{b:1}),q('sb','#1b5234'),[LAY.frame('#1f5a3a','#d8322f')],[['cards',.16,.73,2,0],['dice',.31,.8,1.2,0]],IN);
NEW(g,'movies','Movie night','any','#7a1f24',Q('tr','#7a1f24',{b:1}),q('tr','#7a1f24'),[LAY.band('candy','#d8322f','#ffffff')],[['popcorn',.22,.72,1.9,0],['tv',.345,.81,1.15,0]],{in:.6,toX:.445});
NEW(g,'science','Science class','any grad','#22507a',Q('cn','#1f4a72',{b:1}),q('cn','#1f4a72'),[dotty(['#4a90d9','#d8322f','#59b36a'],18,'sc')],[['atom',.15,.72,2.1,0],['books',.31,.8,1.25,0]]);
NEW(g,'music','Play me a song','any','#4a3a86',Q('ss','#44347e'),q('ss','#44347e'),[LAY.scatter({of:['music'],n:9,min:.28,max:.44,turn:50,left:1,seed:'mu'})],[['guitar',.165,.72,2.4,0]]);
NEW(g,'cars','Sunday drive','any summer','#1c6a64',Q('bk','#18605a'),q('bk','#18605a'),[LAY.ground('#aab4c0','#ffffff',{h:.3})],[on('classiccar',.185,2.7,.06)]);
NEW(g,'trains','All aboard','any','#7a2420',Q('ge','#74201c',{b:1}),q('ge','#74201c'),[LAWN],[on('train',.18,2.7,.24)]);
NEW(g,'workshop','In the workshop','any','#4a5260',Q('tr','#3f4754',{b:1}),q('tr','#3f4754'),[LAY.band('thin','#9fb0c2','#e8edf2')],[['toolbox',.24,.74,2,0]],BD);
NEW(g,'wings','Wings and a cold one','football any','#94400c',Q('cs','#8a3a08',{b:1}),q('cs','#8a3a08'),[LAY.corner('check','#f28c28','#ffffff')],[['drumstick',.14,.75,1.7,-6],['beer',.3,.76,1.6,0]]);
NEW(g,'farmall','Tractor','any fall','#2a5a2a',Q('sb','#265226',{b:1}),q('sb','#265226'),[LAY.ground('#e8c46a','#b8862c',{h:.34})],[on('tractor',.18,2.5,.2)]);
g='Family news';
NEW(g,'babyfeet','Tiny feet','baby','#7a4a78',Q('sp','#744372'),q('sp','#744372'),[LAY.scatter({of:['#ff8fab:h','#a9d3f7:h'],n:14,min:.12,max:.22,left:1,seed:'bb'})],[['babyfeet',.15,.74,1.9,0],['bottle',.3,.76,1.4,10]]);
NEW(g,'newhome','New home','any','#2f6248',Q('sb','#29583f',{big:1}),q('sb','#29583f'),[LAWN],[on('house',.155,2.3,.28),on('mailbox',.32,1.35,.18)]);
NEW(g,'retired','Happy retirement','any','#1f5f80',Q('cs','#1b5674',{b:1}),q('cs','#1b5674'),[LAY.rays('#ffe08a','#fff3cc')],[['clock',.12,.78,1.5,-10],['flipflops',.265,.7,1.5,10]]);
NEW(g,'travel','Bon voyage','any summer','#2a5080',Q('cn','#264a78',{b:1}),q('cn','#264a78'),[LAY.band('air','#d8322f','#2b4f9c')],[['suitcase',.225,.78,1.6,0],['airplane',.33,.62,1.4,0]],{in:.6,toX:.445});
NEW(g,'winner','Congratulations','any grad','#7a5a0c',Q('sb','#6e500a',{big:1}),q('sb','#6e500a'),[conf(26)],[['trophy',.155,.73,2.1,0]]);
g='Get well and sympathy';
NEW(g,'getwell','Get well soon','any','#a03a4c',Q('sp','#943345'),q('sp','#943345'),[LAY.scatter({of:['#ff8fab:h','#ffc2d1:h'],n:12,min:.12,max:.22,left:1,seed:'gw'})],[['teddy',.13,.735,1.9,0],['getwell',.29,.78,1.4,0]]);
NEW(g,'soup','Feel better','any','#3a6a7a',Q('cs','#33616f'),q('cs','#33616f'),[LAY.corner('gingham','#5fb4c8')],[['flowerpot',.14,.74,1.8,0],['getwell',.3,.79,1.3,-6]]);
NEW(g,'candlelight','Candlelight','any','#4a4a5c',Q('ca','#3f3f50',{align:'center'}),q('ca','#3f3f50'),[LAY.frame('#8b8ba0','#d0d0dc')],[['lily',.185,.71,2.3,0]],IN);
NEW(g,'blessings','Blessings','any easter','#4f3a5c',Q('sb','#483454'),q('sb','#483454'),[LAY.frame('#5a3a5e','#c79a2b')],[['bible',.16,.73,1.8,-6],['dove',.31,.6,1.2,0]],IN);
NEW(g,'prayers','In our prayers','any','#3a5a80',Q('ca','#335174',{big:1}),q('ca','#335174'),[LAY.frame('#7d9cc0','#d6e2ef')],[['handsheart',.18,.72,2.1,0]],IN);
g='Everyday';
NEW(g,'gingham','Blue gingham','any','#2b5a94',Q('sb','#25508a',{big:1}),q('sb','#25508a'),[LAY.band('gingham','#4a90d9')],[],BD);
NEW(g,'plaidband','Country plaid','any fall','#7a2a24',Q('bk','#74261f'),q('bk','#74261f'),[LAY.band('plaid','#c8322f','#f7ead2','#23407a')],[],BD);
NEW(g,'argyle','Argyle','any','#4a3a6a',Q('sb','#443464'),q('sb','#443464'),[LAY.band('argyle','#8d78c4','#f1eef8','#443464')],[],BD);
NEW(g,'cornerdots','Polka dot corner','any','#0f6a64',Q('tr','#0e605a',{b:1}),q('tr','#0e605a'),[LAY.corner('dots','#2aa79b','#ffffff')],[]);
NEW(g,'sunburst','Sunburst','any summer','#a0560c',Q('bk','#94500a'),q('bk','#94500a'),[LAY.rays('#ffc233','#ffe9a8')],[]);
NEW(g,'goldswirl','Golden flourish','any','#5c4a1c',Q('ca','#54420f',{big:1}),q('ca','#54420f'),[LAY.frame('#b08a2e','#b08a2e')],[['swirl',.17,.77,1.9,0]],IN);
NEW(g,'mailday','You’ve got mail','any','#23407a',Q('tr','#23407a',{b:1}),q('tr','#23407a'),[LAWN],[on('mailbox',.15,2.2,.2),['bluebird',.31,.6,1.3,0]]);
NEW(g,'phone','Call me sometime','any','#8a1f24',Q('cs','#80191e',{b:1}),q('cs','#80191e'),[LAY.band('dots','#d8322f','#ffffff')],[['telephone',.24,.75,1.9,0]],BD);
NEW(g,'stars','Starry corner','any','#2a2f5c',Q('sb','#2a2f5c',{big:1}),q('sb','#2a2f5c'),[LAY.scatter({of:['#ffc233:s','#4a5aa0:s','#ffc233:c'],n:26,min:.09,max:.24,left:1,seed:'sy'})],[['stars',.15,.76,1.6,0]]);
const TCATS=['Christmas','New Year','Birthday','Love and weddings','Flowers and garden','Easter and spring','Summer and lake','Patriotic','Fall and Thanksgiving','Halloween','Animals','Sports and hobbies','Family news','Get well and sympathy','Everyday'];
const themeOf=id=>(isCardTheme(id)&&cardTheme(id))||THEMES.find(t=>t.id===id)||THEMES[0];
// An envelope made from a card: the same picture on the same paint, the same colors and lettering. Everything it needs is in its id, such as card|sunny||fun|patch|cat|gift
const isCardTheme=id=>/^card\|/.test(id||''),ctc={};
const cardThemeId=(c,kind)=>{const sc=(c.l==='paint'||c.own)&&SCENE[c.bg]&&!c.photo,a=(c.own&&!c.a.length?OSTART[c.o]?.[1]||[]:c.a).filter(k=>A[k]);return['card',c.p,sc?c.bg:'',mainF(c),kind||(sc?'scene':c.own&&c.bk!=='full'||!c.photo&&['hero','row','frame','wreath','chart'].includes(c.l)?'blob':'patch'),sc?'':a[0]||'hearts',sc?'':a.find(k=>k!==a[0])||''].join('|')};
// paintings that go well together
const KIN={roses:['tulips','hydrangea','greenery'],wildflowers:['poppies','lavender','tulips'],lavender:['hydrangea','wildflowers','greenery'],sunflowers:['wildflowers','poppies','fallleaves'],greenery:['birches','hydrangea','lavender'],poppies:['wildflowers','tulips','roses'],hydrangea:['lavender','roses','greenery'],blossom:['tulips','roses','wildflowers'],tulips:['roses','blossom','poppies'],lake:['shore','hills','birches'],hills:['lake','wildflowers','maples'],birches:['greenery','lake','maples'],shore:['lake','clouds','hills'],snowwoods:['pineberry','nightsky','lake'],maples:['fallleaves','hills','birches'],nightsky:['snowwoods','candleglow','lake'],clouds:['shore','hills','blossom'],pineberry:['snowwoods','candleglow','greenery'],fallleaves:['maples','sunflowers','birches'],candleglow:['nightsky','greenery','pineberry']};
// the envelopes made from one card, closest match first
const cardSet=c=>{const first=cardThemeId(c),bg=first.split('|')[2];return bg?[first,cardThemeId(c,'side'),cardThemeId(c,'border'),...KIN[bg].map(k=>cardThemeId({...c,bg:k}))]:[first,cardThemeId(c,first.includes('|blob|')?'patch':'blob'),...['side','border','toss','row','plain'].map(k=>cardThemeId(c,k))]};
const KINDN={scene:'The painting',patch:'Painted square',blob:'Splash of paint',side:'Painted side',border:'Fine border',toss:'Scattered',row:'All in a row',plain:'Just the picture'};
// ready-made themes that suit a card: the same pictures or the same occasion, but never another holiday's. A few everyday ones fill in.
const FIXED=['xmas','newyear','birthday','love','easter','irish','july','thanksgiving','halloween','grad','baby'];
const GETWELL=['getwell','soup'],SOFT=['dove','candlelight','prayers','blessings'];
const themesFor=c=>{const w=OCC[c.o]?.[2]||'any',sad=['sympathy','petloss'].includes(c.o),pray=w==='quiet'||c.s==='faith',soft=pray||['warm','serious'].includes(c.s)&&w==='any',gw=c.o==='getwell',
    // nothing cheerful for a loss, no get well theme unless somebody's ill, nothing solemn on a funny card
    ok=t=>{const l=t.when.split(' ');if(sad)return SOFT.includes(t.id)||['border','goldswirl','lilies','lily'].includes(t.id);if(GETWELL.includes(t.id))return gw;if(['candlelight','prayers','blessings'].includes(t.id))return pray;return l.includes(w)||!l.some(x=>FIXED.includes(x))},
    sc=t=>t.items.filter(([k])=>c.a.includes(k)).length*3+(w!=='any'&&t.when.split(' ').includes(w)?2:0)+(gw&&GETWELL.includes(t.id)?6:0)+(pray&&SOFT.includes(t.id)?2:0)+(sad?1:0)+(soft&&t.id==='dove'?1:0);
  const l=THEMES.filter(t=>t.id!=='plain'&&ok(t)).map(t=>[sc(t),t]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,6).map(x=>x[1]);for(const id of soft?['dove','border','bouquet','coffee']:['border','coffee','airmail','bouquet'])if(!sad&&l.length<4&&!l.some(t=>t.id===id))l.push(themeOf(id));return l};
const CLET={fun:['Easy Hand',21,{b:1}],big:['Young Serif',18,{}],loud:['Young Serif',18,{}],book:['Cardo',20,{b:1}],plain:['Cardo',21,{}],fancy:['Cardo',21,{}],hand:['Easy Hand',21,{}]};
function cardTheme(id){if(ctc[id])return ctc[id];const [,p0,bg,f,kind,a,b]=id.split('|'),p=PAL[p0]?p0:'sky',sc=bg&&SCENE[bg];if(!sc&&!A[a])return null;
  const col=sc?(['nightsky','candleglow'].includes(bg)?'#3d3a5c':sc[4]):PAL[p][2],[font,size,x]=CLET[f]||CLET.big,at=(c,n,fx,fy,w,h)=>`<image href="${ART(n)}" x="${(fx*c.W-w*c.k/2).toFixed(3)}" y="${(fy*c.H-h*c.k/2).toFixed(3)}" width="${(w*c.k).toFixed(3)}" height="${(h*c.k).toFixed(3)}" preserveAspectRatio="none"/>`;
  const to=[font,size,col,{...x,big:1}],from=[font,Math.round(size*.58),col,{}],mk=(layers,items,o)=>ctc[id]=T(id,KINDN[kind]||'',  'any',col,to,from,layers,items,o),two=A[b]?[a,b]:[a],acc=sc?col:PAL[p][3];
  if(sc){if(kind==='side')return mk([c=>`<image href="${ART('w-side-'+bg)}" x=".16" y=".16" width="${(1.13*c.k).toFixed(3)}" height="${(c.H-.32).toFixed(3)}" preserveAspectRatio="none"/>`],[],{in:1.12,min:[0,1.6]});
    if(kind==='border')return mk([LAY.frame(col,col),c=>at(c,'w-v-'+bg,.215,.745,2.9,1.508)],[],{in:.14,min:[.215,1.55]});
    return mk([c=>at(c,'w-v-'+bg,.226,.795,3.55,1.846)],[],{min:[.226,1.9],toX:.475})}
  if(kind==='side')return mk([c=>{const h=c.H-.36,n=Math.max(4,Math.floor(h/.92)),g=h/n;return`<image href="${ART('w-'+p)}" x=".16" y=".18" width=".92" height="${h}" preserveAspectRatio="none"/>`+Array.from({length:n},(_,i)=>artIn(two[i%two.length],.62,(.18+g*(i+.5)).toFixed(3),.78,i%2?7:-7)).join('')}],[[a,.262,.745,2,0]],{in:.92});
  if(kind==='border')return mk([LAY.frame(col,acc)],[[a,.17,.735,2.3,0],...(A[b]?[[b,.315,.82,1.05,7]]:[])],{in:.14});
  if(kind==='toss')return mk([LAY.scatter({of:two,n:9,min:.42,max:.66,left:1,seed:a+b,turn:50})],[[a,.17,.73,2.3,0]]);
  if(kind==='row')return mk([c=>`<image href="${ART('w-'+p)}" x=".18" y="${(c.H-.2-1.12*c.k).toFixed(3)}" width="${(3.45*c.k).toFixed(3)}" height="${(1.12*c.k).toFixed(3)}" preserveAspectRatio="none"/>`+(two.length>1?[a,b,a]:[a,a,a]).map((q,i)=>artIn(q,(.18+(.62+i*1.105)*c.k).toFixed(3),(c.H-.2-.57*c.k).toFixed(3),(1.02*c.k).toFixed(3),(i-1)*5)).join('')],[],{min:[0,3.85],toX:.475});
  if(kind==='plain')return mk([],[[a,.175,.715,2.75,0],...(A[b]?[[b,.33,.85,1.15,7]]:[])]);
  if(kind==='blob')return mk([c=>at(c,`w-${p}-b`,.18,.71,3,3)],[[a,.18,.705,2.55,0],...(A[b]?[[b,.325,.865,1.05,7]]:[])],{min:[.18,1.62]});
  return mk([c=>at(c,'w-'+p,.18,.715,2.75,2.75)],[[a,.18,.712,2.45,0],...(A[b]?[[b,.325,.865,1.05,7]]:[])],{min:[.18,1.52]})}
const letter=([font,size,color,x={}])=>({font,size,color,b:!!x.b,it:!!x.it,caps:!!x.caps,big:!!x.big,align:x.align||'left',dx:0,dy:0});
const SEASON=['newyear winter love','love winter','irish spring easter','easter spring','flowers spring grad','grad summer','july summer','summer','fall football','halloween fall football','thanksgiving fall football','xmas winter'];
const EMOJI=`Christmas and winter|🎅 santa,🤶 mrs claus,🦌 reindeer,🧣 scarf,⛄ snowman,🎿 skis,⛸️ ice skate,🛷 sled,🕯️ candle,🌟 star,👼 angel,🐧 penguin,☕ cocoa
Parties|🎉 party popper,🎊 confetti,🥳 party face,🍰 cake slice,🧁 cupcake,🍾 champagne bottle,🥂 toast glasses,🎁 present,🎀 ribbon bow,🪅 pinata,🎵 music note,🎶 music notes,🎸 guitar,🎹 piano,🎺 trumpet,🎷 saxophone,🥁 drum
Love and family|❤️ red heart,💕 two hearts,💖 sparkle heart,💙 blue heart,💚 green heart,💛 yellow heart,💜 purple heart,💌 love letter,💍 ring,💒 wedding chapel,👶 baby,🍼 baby bottle,🧸 teddy bear,👨‍👩‍👧‍👦 family,🤗 hug,😊 smile,😀 grin,😍 heart eyes,🙏 praying hands,👍 thumbs up,👏 clapping
Flowers and garden|🌹 rose,🌷 tulip,🌸 cherry blossom,🌺 hibiscus,🌻 sunflower,🌼 daisy,💐 bouquet,🍀 four leaf clover shamrock lucky,☘️ shamrock irish,🌿 herb,🌳 tree,🌲 evergreen,🌵 cactus,🍁 maple leaf,🍂 fallen leaves,🍄 mushroom,🌾 wheat,🪴 plant
Animals|🐶 dog face,🐕 dog,🐩 poodle,🐱 cat face,🐈 cat,🐰 rabbit,🐻 bear,🐼 panda,🐨 koala,🦁 lion,🐯 tiger,🐮 cow,🐷 pig,🐴 horse,🐎 running horse,🐑 sheep,🐐 goat,🐔 chicken,🐓 rooster,🦆 duck,🦢 swan,🦅 eagle,🦉 owl,🦃 turkey,🐦 bird,🦜 parrot,🦩 flamingo,🐢 turtle,🐸 frog,🐘 elephant,🦒 giraffe,🐿️ squirrel chipmunk,🦊 fox,🦌 deer,🦝 raccoon,🐝 bee,🦋 butterfly,🐞 ladybug,🐌 snail,🐟 fish,🐠 tropical fish,🐬 dolphin,🐳 whale,🦞 lobster,🦀 crab,🐙 octopus
Food and drink|🍎 apple,🍓 strawberry,🍒 cherries,🍉 watermelon,🍋 lemon,🍑 peach,🍇 grapes,🌽 corn,🥕 carrot,🍔 hamburger,🌭 hot dog,🍕 pizza,🍗 chicken leg wing,🥩 steak,🥓 bacon,🍳 eggs breakfast,🥞 pancakes,🍩 donut,🍪 cookie,🍫 chocolate,🍿 popcorn,🍦 ice cream,🍺 beer,🍻 beers cheers,🍷 wine,🍹 tropical drink,🫖 teapot
Sports and hobbies|🏈 football,⚾ baseball,🏀 basketball,⚽ soccer,🎾 tennis,🎳 bowling,⛳ golf,🎣 fishing,🏆 trophy,🥇 medal,🎯 darts bullseye,🎱 pool billiards,🃏 joker cards,♠️ spade cards,🎲 dice,🎰 slot machine,🧩 puzzle,🎨 paint,📷 camera,📚 books,🧶 yarn knitting,🔨 hammer,🧰 toolbox,🏕️ camping,🏊 swimming pool,🎬 movie,📺 tv
Travel and places|🚗 car,🛻 pickup truck,🚙 suv,🏍️ motorcycle,🚜 tractor,🚂 train,✈️ airplane,🚢 ship,⛵ sailboat,🚤 speedboat,⚓ anchor,🏠 house,🏡 house with garden,⛪ church,🏖️ beach,⛰️ mountain,🗽 statue of liberty,🌎 globe earth,🎡 ferris wheel,🌉 bridge
Sky and weather|☀️ sun,🌤️ partly sunny,🌈 rainbow,⭐ star,🌙 moon,☁️ cloud,⛈️ storm,❄️ snowflake,🔥 fire,🌊 wave,☂️ umbrella
Signs and symbols|✝️ cross,✡️ star of david,🕊️ dove,☮️ peace,📬 mailbox,✉️ envelope,📮 mail post box,🖋️ pen,🔔 bell,🎗️ ribbon,🎓 graduation cap,👑 crown,💎 diamond,🔑 key,💰 money bag,⏰ clock,💡 light bulb,✨ sparkles,🎃 jack o lantern,👻 ghost,🧙 witch wizard,🕷️ spider,🎆 fireworks,🧨 firecracker,🇺🇸 american flag usa`.split('\n').map(l=>{const[n,s]=l.split('|');return[n,s.split(',').map(x=>{const i=x.indexOf(' ');return[x.slice(0,i),x.slice(i+1)]})]}).map(([n,l])=>[n,l.filter(e=>!/american flag/.test(e[1]))]);

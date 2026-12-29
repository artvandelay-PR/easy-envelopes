'use strict';
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)],esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8),clone=o=>JSON.parse(JSON.stringify(o)),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const ICON={check:'M4 12.500 9.500 18 20 6.500',find:'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13ZM15.500 15.500 21 21',print:'M7 9V3.500h10V9M7 17.500H3.500V9h17v8.500H17M7 14h10v6.500H7z',left:'M15 5 8 12l7 7',right:'M9 5l7 7-7 7',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',home:'M4 11a8 8 0 1 1 1.500 6M4 5v6h6',x:'M6 6l12 12M18 6 6 18'};
const ic=(k,s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;

// id, what it's for, inches, width, height, the name printed on the box
const SIZES=[['a2','Note card','5¾ × 4⅜',5.75,4.375,'A2'],['a6','Small card','6½ × 4¾',6.5,4.75,'A6'],['a7','Regular card','7¼ × 5¼',7.25,5.25,'A7'],['a8','Medium card','8⅛ × 5½',8.125,5.5,'A8'],['a9','Large card','8¾ × 5¾',8.75,5.75,'A9'],['a10','Extra large card','9½ × 6',9.5,6,'A10'],['n6','Small letter','6½ × 3⅝',6.5,3.625,'#6¾'],['mon','Slim letter','7½ × 3⅞',7.5,3.875,'Monarch'],['n10','Long business','9½ × 4⅛',9.5,4.125,'#10'],['b69','Booklet','9 × 6',9,6,'6 × 9']];
const holdsCard=(w,h)=>w>=8.7&&h>=5.7;
const FONTS=[['Schoolbook','serif'],['Georgia','serif'],['Easy Hand','sans-serif'],['Young Serif','serif'],['Cardo','serif'],['Instrument Serif','serif'],['Signature Hand','cursive'],['Bookman Bold','serif'],['Calligraphy','cursive'],['Segoe Script','cursive'],['Segoe Print','cursive'],['Ink Free','cursive'],['Comic Sans MS','cursive'],['Trebuchet MS','sans-serif'],['Arial','sans-serif'],['Arial Black','sans-serif'],['Verdana','sans-serif'],['Calibri','sans-serif'],['Candara','sans-serif'],['Times New Roman','serif'],['Cambria','serif'],['Constantia','serif'],['Palatino Linotype','serif'],['Garamond','serif'],['Gabriola','cursive'],['Lucida Handwriting','cursive'],['Monotype Corsiva','cursive'],['Brush Script MT','cursive'],['Bradley Hand ITC','cursive'],['Freestyle Script','cursive'],['French Script MT','cursive'],['Edwardian Script ITC','cursive'],['Kristen ITC','cursive'],['Papyrus','fantasy'],['Courier New','monospace'],['Impact','sans-serif']];
const OURS=['Schoolbook','Bookman Bold','Calligraphy','Easy Hand','Young Serif','Cardo','Instrument Serif','Signature Hand'];
const COLORS=[['#111111','Black'],['#1c3f7a','Navy'],['#2b6cb8','Blue'],['#0f7478','Teal'],['#1f6b3d','Green'],['#6b8a1f','Olive'],['#b3231f','Red'],['#c2410c','Orange'],['#a3203f','Rose'],['#6a3fa0','Purple'],['#7a3510','Brown']];

/* ---------- what gets saved ---------- */
const KEY='easy-envelopes-v1';
// Epson WF-7840: the names below are the printer's own, from its User's Guide. Envelopes go in these two places only, 10 at most.
const TRAYS={back:{name:'Back tray',at:'the back tray',source:'Paper Tray',min:2.5},top:{name:'Top drawer',at:'the top drawer',source:'Paper Cassette 1',min:3.5}},tray=()=>TRAYS[db.set.tray],HOLDS=10;
// It can't print closer to an edge than this many inches.
const EDGE=.12;
const fresh=()=>({app:'easy-envelopes',v:2,people:[],senders:[],pics:[],mine:[],hearts:[],set:{sender:'',size:'a9',cw:8.75,ch:5.75,design:null,designs:[],flip:false,nx:0,ny:0,zoom:1.1,sort:'last',showLoad:true,titles:false,tray:'back',tested:false,lastSize:'',backup:'',since:0,fonts:[]}});
const fromTheme=(id,keep=[])=>{const t=themeOf(id);return{theme:id,to:letter(t.to),from:letter(t.from),items:t.items.map(([v,x,y,s,r])=>({id:uid(),k:'a',v,x,y,s,r:r||0,f:0,t:1})).concat(keep)}};
function tidy(d){const f=fresh(),o={...f,...d,v:2,set:{...f.set,...(d.set||{})}};const s=o.set;delete s.feed;delete s.loadNote;if(!TRAYS[s.tray])s.tray='back';
  if(!s.design||!(isCardTheme(s.design.theme)||THEMES.some(t=>t.id===s.design.theme)))s.design=fromTheme('plain');if(s.pic&&!o.pics.length)o.pics=[{id:uid(),src:s.pic}];for(const k of ['look','pic','saved'])delete s[k];
  o.people=(o.people||[]).map(p=>titled({...blank(),id:uid(),mailed:'',...p}));o.senders=(o.senders||[]).map(p=>({...blank(),id:uid(),...p}));return o}
let db;try{db=tidy(JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{db=tidy({})}
let full=false;
function save(changed){if(changed)db.set.since++;try{localStorage.setItem(KEY,JSON.stringify(db));full=false;return true}catch{if(!full){full=true;say('There’s no room left to save. Make a backup in Help, then delete a few saved photo cards or your own pictures.')}return false}}
try{navigator.storage?.persist?.().catch(()=>{})}catch{}

const ui={tab:'people',q:'',cq:'',tq:'',tc:'',cc:'',sel:'',ids:[],once:{},onceOk:{},temp:null,ed:null,at:0,group:'',edit:'to',open:{}};
const D=()=>db.set.design,byId=id=>id==='temp'?ui.temp:db.people.find(p=>p.id===id),sender=()=>db.senders.find(s=>s.id===db.set.sender)||db.senders[0]||null;
const picked=()=>ui.ids.map(byId).filter(Boolean),now=()=>{const p=picked();return p[clamp(ui.at,0,Math.max(0,p.length-1))]||null};
const size=()=>{if(db.set.size==='custom')return{id:'custom',code:'My size',name:'My own size',label:`${db.set.cw} × ${db.set.ch}`,w:db.set.cw,h:db.set.ch};const s=SIZES.find(s=>s[0]===db.set.size)||SIZES.find(s=>s[0]==='a9');return{id:s[0],name:s[1],label:s[2],w:s[3],h:s[4],code:s[5]}};
const shown=p=>p&&ui.once[p.id]?{...p,asis:ui.once[p.id],an:0,ok:ui.onceOk[p.id]}:p,me=()=>shown(sender());
// With only a last name there's nothing else to call them, so "Mr. and Mrs. Smith" stays.
const titleOn=p=>!!p.ti&&(p.tv===1||p.tv!==0&&(!!db.set.titles||!/\s/.test(p.name))),nameOf=p=>titleOn(p)?p.tf||p.ti+' '+p.name:p.name;
const lines=p=>p?.asis?(p.an?[nameOf(p),...p.asis.slice(1)]:p.asis):p?[nameOf(p),p.name2,p.street,p.street2,[p.city,[p.state,p.zip].filter(Boolean).join(' ')].filter(Boolean).join(', '),(p.country||'').toUpperCase()].map(x=>(x||'').trim()).filter(Boolean):[];
const missing=p=>p.asis?(p.asis.length>2?[]:['full address']):[[p.name,'name'],[p.street,'street'],[p.city,'city'],[p.country||p.state,'state'],[p.country||p.zip,'ZIP code']].filter(x=>!x[0]).map(x=>x[1]);
const lastName=n=>{const w=S(n).replace(/,?\s+(jr|sr|ii|iii|iv)\.?$/i,'').replace(/\s+(and |& )?family$/i,'').split(' ');return w[w.length-1]||''};
const sortKey=p=>db.set.sort==='first'?S(p.name).replace(/^(mr|mrs|ms|miss|dr|rev)\.?\s+(&|and)\s+(mr|mrs|ms|dr)\.?\s+/i,'').replace(/^(the|mr|mrs|ms|miss|dr|rev)\.?\s+/i,''):lastName(p.name)+' '+p.name;
const groups=()=>[...new Set(db.people.flatMap(p=>p.groups||[]))].sort();
const find=(q,g)=>{const w=q.toLowerCase().split(/\s+/).filter(Boolean);return db.people.filter(p=>(!g||p.groups.includes(g))&&w.every(x=>(lines(p).join(' ')+' '+p.groups.join(' ')).toLowerCase().includes(x))).sort((a,b)=>sortKey(a).localeCompare(sortKey(b),undefined,{sensitivity:'base'}))};
const niceDate=d=>{const t=new Date(d);return isNaN(t)?'':t.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})};

const bare=d=>JSON.stringify([d.to,d.from,!!d.noFrom,d.items.map(({id,t,...i})=>i)]),sameDesign=()=>bare(D())===bare(fromTheme(D().theme));
/* undo for anything done to the envelope */
let past=[];const mark=()=>{const s=JSON.stringify(D());if(past[past.length-1]!==s)past.push(s);if(past.length>60)past.shift()};
const change=f=>{mark();f(D());delete D().name;save();draw()};

/* ---------- drawing the envelope ---------- */
const stack=f=>{const k=FONTS.find(x=>x[0]===f);return `'${f.replace(/['"\\<>]/g,'')}',${k&&k[1]==='cursive'?"'Comic Sans MS',Calligraphy,cursive":k?k[1]:'serif'}`};
const meas=document.createElement('div');meas.id='measure';meas.setAttribute('aria-hidden','true');document.body.append(meas);
const cache=new Map();
function box(html,css){const k=css+html;if(cache.has(k))return cache.get(k);meas.innerHTML=`<div class="env" style="width:40in;height:20in"><div class="t" style="left:0;top:0;${css}">${html}</div></div>`;const e=meas.firstChild.firstChild,r=[e.offsetWidth/96,e.offsetHeight/96];if(cache.size>900)cache.clear();cache.set(k,r);return r}
const css=(l,s)=>`font:${l.it?'italic ':''}${l.b?700:400} ${s}pt/1.28 ${stack(l.font)};color:${l.color};text-align:${l.align||'left'};`;
const txt=(ls,l)=>ls.map((t,i)=>{t=esc(l.caps?t.toUpperCase():t);return i===0&&l.big?`<span style="font-size:1.28em">${t}</span>`:t}).join('\n');
const picOf=id=>db.pics.find(p=>p.id===id);
function lay(person,from,d,z,o={}){
  const W=z.w,H=z.h,t=themeOf(d.theme),k=clamp(Math.min(W/8.75,H/5.75),.62,1.12),B={items:{}},out=[],nx=o.print?db.set.nx:0,ny=o.print?db.set.ny:0;
  const inset=t.in?t.in+EDGE*.85:0,put=(x,y,c,h)=>out.push(`<div class="t" style="left:${(x+nx).toFixed(3)}in;top:${(y+ny).toFixed(3)}in;${c}">${h}</div>`);
  B.from=[.38+inset,.36+(inset&&inset<.45?(H>5?.12:.04):0),0,0];
  const fl=lines(from);
  if(fl.length&&!d.noFrom){const l=d.from,h=txt(fl,l);let s=l.size,b;const mw=(W-1.3)*.62-inset;do{b=box(h,css(l,s));if(b[0]<=mw&&b[1]<=H*.38)break;s-=.5}while(s>6);
    const x=clamp(B.from[0]+l.dx*W,.15,Math.max(.15,W-.15-b[0])),y=clamp(B.from[1]+l.dy*H,.12,Math.max(.12,H-.15-b[1]));B.from=[x,y,b[0],b[1]];put(x,y,css(l,s),h)}
  const tl=lines(person),busy=d.items.some(i=>i.x<.36&&i.y>.55),x0=(t.toX||(t.items.length>1?.445:.42))*W,min=Math.max(t.min?t.min[0]*W+t.min[1]*k:0,busy?Math.max(...d.items.filter(i=>i.x<.42&&i.y>.5).map(i=>i.x*W+i.s*k*.44+.08)):W*.22);
  B.to=[x0,(H>5?H-1.95:H*.58)-.5*k,3.1*k,1*k];
  if(tl.length){const l=d.to,h=txt(tl,l);let s=l.size,b;const right=W-.36-(inset&&inset<.45?.1:0),left=Math.max(inset+.5,l.align==='center'?min:Math.min(x0,Math.max(min,W*.24))),mh=Math.min(H-1,H>5?2.7:H*.5);
    do{b=box(h,css(l,s));if(b[0]<=right-left&&b[1]<=mh)break;s-=.5}while(s>9);
    let x=l.align==='center'?clamp((x0*.75+right)/2+.1-b[0]/2,left,right-b[0]):Math.max(left,Math.min(x0,right-b[0])),y=(H>5?H-1.95:H*.58)-b[1]/2;
    y=Math.min(y,H-.66-b[1]);if(!l.dy&&x<B.from[0]+B.from[2]+.15&&y<B.from[1]+B.from[3]+.12)y=Math.min(B.from[1]+B.from[3]+.12,H-.4-b[1]);
    x=clamp(x+l.dx*W,.15,Math.max(.15,W-.15-b[0]));y=clamp(y+l.dy*H,.12,Math.max(.12,H-.15-b[1]));B.to=[x,y,b[0],b[1]];put(x,y,css(l,s),h)}
  const it=[];
  for(const i of d.items){let w=i.s*k,h=w,inner,c='i';const f=`transform:rotate(${i.r}deg)${i.f?' scaleX(-1)':''}`;
    if(i.k==='w'){const l={...i.l,size:0},b=box(esc(i.v),css(l,i.s*k*30));w=b[0];h=b[1];inner=`<div class="t" style="left:0;top:0;${css(l,i.s*k*30)}">${esc(i.v)}</div>`}
    else if(i.k==='e'){inner=esc(i.v);c+=' e'}
    else if(i.k==='p'){const p=picOf(i.v);if(!p)continue;const a=p.a||1;a>1?h=w/a:w=h*a;inner=`<img alt="" src="${p.src}">`}
    else inner=artOf(i.v);
    const x=i.x*W-w/2,y=i.y*H-h/2;B.items[i.id]=[x,y,w,h,i.r];
    it.push(`<div class="${c}" style="left:${(x+nx).toFixed(3)}in;top:${(y+ny).toFixed(3)}in;width:${w.toFixed(3)}in;height:${h.toFixed(3)}in;${c==='i e'?`font-size:${(w*.8).toFixed(3)}in;`:''}${f}">${inner}</div>`)}
  const hit=(x,y,m,[a,b,w,h])=>w&&x>a-m&&x<a+w+m&&y>b-m&&y<b+h+m;
  const cx={W,H,k,from:B.from,free:(x,y,m)=>!hit(x,y,m+.06,B.from)&&!hit(x,y,m+.1,B.to)&&!hit(x,y,m+.06,[W-1.2,.22,1,1.1])&&!(x>W-4.75-m&&y>H-.63-m)&&!Object.values(B.items).some(([a,b,w,h])=>Math.hypot((x-a-w/2)/(w*.5+m),(y-b-h/2)/(h*.5+m))<1)};
  if(!fl.length||d.noFrom)cx.from=[.3+inset,.3,0,0];
  const layer=t.layers.map(f=>f(cx)).join('');
  const html=`<div class="env" style="width:${W}in;height:${H}in"><div class="ink">${layer?`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="left:${(EDGE+nx).toFixed(3)}in;top:${(EDGE+ny).toFixed(3)}in;width:${W-2*EDGE}in;height:${H-2*EDGE}in" aria-hidden="true">${layer}</svg>`:''}${it.join('')}${out.join('')}</div>${o.stamp?'<div class="stamp">Stamp</div>':''}</div>`;const n='_'+(++lay.n);return{B,html:html.replace(/ id="([\w-]+)"/g,` id="$1${n}"`).replace(/url\(#([\w-]+)\)/g,`url(#$1${n})`)}}
lay.n=0;

/* ---------- the screen ---------- */
const RAIL=[['cards','Cards',()=>`<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round">${P('M50 12 88 20V92L50 86Z','#ffe9c4')}${P('M12 20 50 12V86L12 92Z','#ff8a6b')}${P(HT,'#fff','transform="translate(31 38) scale(.62)"')}</g></svg>`],['people','People',()=>`<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round">${R(16,8,66,84,'#d8322f',6)}${R(28,8,54,84,'#ffe9c4',4)}${C(55,38,12,'#d9a066')}${P('M34 74C34 56 76 56 76 74Z','#4a90d9')}${P('M82 22H92V40H82ZM82 46H92V64H82Z','#ffc233')}</g></svg>`],['themes','Themes',()=>`<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round">${R(6,20,88,62,'#fff',4)}${R(74,28,12,14,'#4a90d9',1)}<path d="M46 56H78M46 67H68" stroke-width="5"/></g>${`<svg x="6" y="40" width="42" height="42" viewBox="0 0 100 100"><g stroke="${INK}" stroke-width="4">${A.holly[2]}</g></svg>`}</svg>`],['clips','Clip art',()=>artOf('balloons')],['letters','Lettering',()=>'<span class="aa" aria-hidden="true">Aa</span>'],['help','Help',()=>`<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round">${C(50,50,40,'#fff')}${spin(4,P('M36 12A40 40 0 0 1 64 12L57 32A20 20 0 0 0 43 32Z','#d8322f'))}${C(50,50,19,'#5fa3ea')}</g></svg>`]];
$('#rail').innerHTML=RAIL.map(([k,n,i])=>`${k==='people'?'<span class="rl">Envelopes</span>':''}<button data-tab="${k}" class="${k==='help'?'end':''}">${i()}${n}</button>`).join('');
function draw(panelToo=true){
  document.documentElement.style.setProperty('--z',db.set.zoom);document.documentElement.style.setProperty('--desk',themeOf(D().theme).desk);
  if(ui.sel&&!['to','from'].includes(ui.sel)&&!D().items.some(i=>i.id===ui.sel))ui.sel='';
  $$('.rail button').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===ui.tab));
  if(panelToo)panel();stage()}
let place={};function keep(el,html){const a=document.activeElement,k=el.contains(a)?a.dataset.k||a.id:'',sc=$$('[data-sc]',el).map(e=>[e.dataset.sc,e.scrollTop]);sc.forEach(([n,t])=>place[n]=t);if(el.dataset.sc)place[el.dataset.sc]=place[el.dataset.sc]??el.scrollTop;el.innerHTML=html;if(el.dataset.sc)el.scrollTop=place[el.dataset.sc]||0;sc.forEach(([n,t])=>{const e=$(`[data-sc="${n}"]`,el);if(e)e.scrollTop=t});if(k&&!$('dialog[open]')){const e=$(`[data-k="${CSS.escape(k)}"]`,el)||document.getElementById(k);e&&e.focus({preventScroll:true})}}
function panel(){keep($('#panel'),{cards:pCards,people:pPeople,themes:pThemes,clips:pClips,letters:pLetters,help:pHelp}[ui.tab]());if(ui.tab==='people')names();if(ui.tab==='themes')themeList();if(ui.tab==='clips')clips()}

/* People */
function pPeople(){const any=db.people.length,g=groups();return `<div class="ph"><h2>Who is it going to?</h2>${any?`<div class="find">${ic('find')}<label class="sr" for="q">Find a name</label><input id="q" type="search" placeholder="Find a name" autocomplete="off" value="${esc(ui.q)}"></div>${g.length?`<label class="sr" for="grp">Which people to show</label><select id="grp"><option value="">Everyone</option>${g.map(x=>`<option ${x===ui.group?'selected':''}>${esc(x)}</option>`).join('')}</select>`:''}`:''}</div><div class="pickbar" id="pickbar" ${any?'':'hidden'}></div>
<div class="body" data-sc="names" id="names"></div><div class="foot r" ${any?'':'hidden'}><button class="b" data-a="add">Add a person</button>${ui.install?'<button class="b" data-a="install">Put this on my desktop</button>':''}${db.people.some(p=>p.sample)?'<button class="b txt" data-a="undemo">Clear made-up names</button>':''}</div>`}
function names(){const el=$('#names');if(!db.people.length){el.innerHTML=`<div class="pad"><p>Your address book is empty. Bring in the Excel file or list you already have, or type people in.</p><button class="b full" data-a="import">Bring in my list</button><button class="b" data-a="add">Type someone in</button>${ui.install?'<button class="b" data-a="install">Put this on my desktop</button>':''}<p class="soft sm" style="margin-top:16px">Only looking around?</p><button class="b txt" data-a="demo" style="justify-self:start">Try it with made-up names</button></div>`;return}
  const ps=find(ui.q,ui.group),n=picked().length,cur=now()?.id,allOn=ps.length>0&&ps.every(p=>ui.ids.includes(p.id));let last='';
  $('#pickbar').innerHTML=`<label class="tick"><input type="checkbox" id="tickall" ${allOn?'checked':''} ${ps.length?'':'disabled'}>${ui.q||ui.group?`Pick all ${ps.length}`:'Pick everyone'}</label>${n>1?`<span><b>${n} picked</b> <button class="b txt" data-a="clear">Clear</button></span>`:''}`;$('#tickall').indeterminate=!allOn&&ps.some(p=>ui.ids.includes(p.id))&&n>1;const fl=ui.q?0:flagged().length;
  el.innerHTML=ps.length?`${fl?`<button class="look1" data-a="check" data-k="check">${fl} ${fl===1?'address needs':'addresses need'} a look</button>`:''}<ul class="names">${ps.map(p=>{const L=(sortKey(p)[0]||'#').toUpperCase(),h=!ui.q&&ps.length>11&&L!==last?`<li class="l" aria-hidden="true">${esc(L)}</li>`:'';last=L;const s=ui.ids.includes(p.id),c=p.id===cur,m=missing(p),dw=!m.length&&wrong(p).length;return h+`<li class="n ${c?'sel':s?'also':''}"><label class="tk"><input type="checkbox" data-pick="${p.id}" data-k="k${p.id}" ${s?'checked':''} aria-label="Pick ${esc(nameOf(p)||p.street)}"></label><button class="who" data-a="who" data-id="${p.id}" data-k="w${p.id}" ${c?'aria-current="true"':''}><span><b>${esc(nameOf(p)||p.street)}</b><i>${esc([p.city,p.state].filter(Boolean).join(', '))}</i>${m.length?` <span class="bad sm">Needs a ${m[0]}</span>`:dw?' <span class="chk sm">Check this address</span>':p.mailed&&!c?`<i class="sm">. Printed ${niceDate(p.mailed)}</i>`:''}</span></button>${s?`<button class="ed" data-a="edit" data-id="${p.id}" data-k="e${p.id}" aria-label="Edit ${esc(nameOf(p))}">Edit</button>`:''}</li>`}).join('')}</ul>`:`<div class="pad"><p>Nobody matches “${esc(ui.q||ui.group)}”.</p><button class="b" data-a="add">Add a person</button></div>`}

/* Themes */
const demoTo={...blank(),name:'Rose Miller',street:'48 Garden Lane',city:'Springfield',state:'OH',zip:'45501'},demoFrom={...blank(),name:'Your Name',street:'12 Your Street',city:'Your Town',state:'OH',zip:'44100'};
const tBtn=(t,n)=>`<button data-a="theme" data-v="${t.id}" data-k="t${t.id}" aria-pressed="${D().theme===t.id&&!D().name}"><span class="mini" data-t="${t.id}"></span>${typeof n==='string'?n:t.name}</button>`;
function pThemes(){return `<div class="ph"><h2>Pick an envelope theme</h2><div class="find">${ic('find')}<label class="sr" for="tq">Find a theme</label><input id="tq" type="search" placeholder="Try snow, dog or birthday" autocomplete="off" value="${esc(ui.tq)}"></div><label class="sr" for="tc">Kind of theme</label><select id="tc"><option value="">All ${THEMES.length} themes</option>${db.set.designs.length?`<option value="*" ${ui.tc==='*'?'selected':''}>Envelopes you saved</option>`:''}${TCATS.map(c=>`<option ${ui.tc===c?'selected':''}>${c}</option>`).join('')}</select></div><div class="body" data-sc="themes" id="themes"></div><div class="foot"><button class="b" data-a="keep">Save my envelope to use again</button></div>`}
function themeList(){const ds=db.set.designs,q=ui.tq.trim().toLowerCase(),b=[],put=(t,l)=>{if(l.length)b.push(`<h3 ${b.length?'':'style="margin-top:0"'}>${t}</h3><div class="th">${l.map(tBtn).join('')}</div>`)};
  const saved=()=>{if(ds.length)b.push(`<h3 style="margin-top:0">Envelopes you saved</h3><div class="th">${ds.map(s=>`<div><button data-a="use" data-id="${s.id}" data-k="d${s.id}" aria-pressed="${D().name===s.name}"><span class="mini" data-d="${s.id}"></span>${esc(s.name)}</button><button class="b txt red" style="width:auto" data-a="unsave" data-id="${s.id}" aria-label="Delete ${esc(s.name)}">Delete</button></div>`).join('')}</div>`)};
  if(q){const w=q.split(/\s+/),txt=t=>(t.name+' '+t.cat+' '+t.when+' '+t.items.map(i=>A[i[0]][0]+' '+A[i[0]][1]).join(' ')).toLowerCase();put('Themes that match',THEMES.filter(t=>w.every(x=>txt(t).includes(x))));if(!b.length)b.push(`<p>No theme matches “${esc(ui.tq)}”. Try a simpler word, or pick any theme and add your own clip art.</p>`)}
  else if(ui.tc==='*')saved();else if(ui.tc)put(ui.tc,THEMES.filter(t=>t.cat===ui.tc));
  else{const cc=ui.card;if(cc){const set=cardSet(cc);b.push(`<h3 style="margin-top:0">Made from your card</h3><div class="th">${set.map((x,i)=>tBtn(themeOf(x),i?(x.split('|')[4]==='scene'?SCNAME[x.split('|')[2]]:undefined):'Best match')).join('')}</div>`);put('These go with it too',themesFor(cc))}else if(isCardTheme(D().theme))put('From a card',[themeOf(D().theme)]);saved();const m=SEASON[new Date().getMonth()].split(' '),rank=t=>{const i=m.findIndex(x=>t.when.split(' ').includes(x));return i<0?99:i};put('For this time of year',THEMES.filter(t=>rank(t)<99).sort((a,b)=>rank(a)-rank(b)).slice(0,12));TCATS.forEach(c=>put(c,THEMES.filter(t=>t.cat===c)))}
  keep($('#themes'),`<div class="pad">${b.join('')}</div>`);minis()}
const mc={};
function minis(){const z={w:8.75,h:5.75},f=sender()||demoFrom,key=JSON.stringify(f);if(mc.k!==key){for(const k in mc)delete mc[k];mc.k=key}
  const io=new IntersectionObserver((es)=>es.forEach(e=>{if(!e.isIntersecting)return;const m=e.target;io.unobserve(m);const id=m.dataset.t;const h=id?(mc[id]??=lay(demoTo,f,fromTheme(id),z).html):lay(demoTo,f,db.set.designs.find(d=>d.id===m.dataset.d).design,z).html;m.innerHTML=thumbs(h).replace('style="',`style="transform:scale(${m.clientWidth/840});`)}),{root:$('#panel .body'),rootMargin:'300px'});$$('#panel .mini').forEach(m=>io.observe(m))}

/* Clip art */
function pClips(){return `<div class="ph"><h2>Add clip art</h2><div class="find">${ic('find')}<label class="sr" for="cq">Find clip art</label><input id="cq" type="search" placeholder="Try dog, birthday or star" autocomplete="off" value="${esc(ui.cq)}"></div><label class="sr" for="cc">Kind of clip art</label><select id="cc"><option value="">All clip art</option>${db.pics.length?`<option value="*" ${ui.cc==='*'?'selected':''}>My pictures</option>`:''}${CATS.map(c=>`<option ${ui.cc===c[0]?'selected':''}>${c[0]}</option>`).join('')}<optgroup label="Small pictures">${EMOJI.map(c=>`<option value="e:${c[0]}" ${ui.cc==='e:'+c[0]?'selected':''}>${c[0]}</option>`).join('')}</optgroup></select></div><div class="body" data-sc="clips" id="clips"></div>`}
function clips(){const q=ui.cq.trim().toLowerCase(),hit=t=>q.split(/\s+/).every(w=>t.toLowerCase().includes(w)),el=$('#clips');const one=k=>`<button draggable="true" data-a="clip" data-v="${k}" title="${A[k][0]}" aria-label="${A[k][0]}">${thumbs(artOf(k))}</button>`,em=(e,n)=>`<button draggable="true" data-a="emoji" data-v="${e}" title="${n}" aria-label="${n}">${e}</button>`;
  if(q){const a=Object.keys(A).filter(k=>!HIDE.includes(k)&&hit(A[k][0]+' '+A[k][1]+' '+k)),e=EMOJI.flatMap(([g,l])=>l.filter(x=>hit(x[1]+' '+g)));el.innerHTML=`<div class="pad">${a.length?`<div class="clips">${a.map(one).join('')}</div>`:''}${e.length?`<h3>${a.length?'More':'Small pictures'}</h3><div class="clips em">${e.map(x=>em(...x)).join('')}</div>`:''}${a.length+e.length?'':`<p>Nothing found for “${esc(ui.cq)}”. Try a simpler word, or use your own picture.</p>`}</div>`;return}
  const pics=`<h3 style="margin-top:0">My pictures</h3><div class="clips">${db.pics.map(p=>`<div class="mine"><button draggable="true" data-a="pic" data-v="${p.id}" aria-label="My picture"><img alt="" src="${p.src}"></button><button class="x" data-a="unpic" data-v="${p.id}" aria-label="Remove this picture">${ic('x',16)}</button></div>`).join('')}</div>`,own='<div class="r eq"><button class="b" data-a="mypic">My picture</button><button class="b" data-a="words">Add words</button></div>',dr=([n,l],t)=>`<h3 ${t?'style="margin-top:0"':''}>${n}</h3><div class="clips">${l.map(one).join('')}</div>`,sm=([n,l],t)=>`<h3 ${t?'style="margin-top:0"':''}>${n}</h3><div class="clips em">${l.map(x=>em(...x)).join('')}</div>`,c=ui.cc;
  el.innerHTML=`<div class="pad">${c==='*'&&db.pics.length?own+pics:c.startsWith('e:')?sm(EMOJI.find(x=>x[0]===c.slice(2)),1):c&&c!=='*'?dr(CATS.find(x=>x[0]===c),1):own+(db.pics.length?pics:'')+CATS.map(x=>dr(x)).join('')+'<h3 style="margin-top:24px;font-size:1.3rem">Hundreds more small pictures</h3>'+EMOJI.map(x=>sm(x)).join('')}</div>`}


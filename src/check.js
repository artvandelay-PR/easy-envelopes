/* ---------- does this address look right? ----------
   Everything here runs on this computer. It spots mistakes; only the Post Office can say an address exists. */
const USPS='https://tools.usps.com/zip-code-lookup.htm?byaddress';
// First three digits of the ZIP code for each state, territory and military region
const ZIP3=Object.entries({AL:'350-369',AK:'995-999',AZ:'850-865',AR:'716-729',CA:'900-961',CO:'800-816',CT:'060-069',DE:'197-199',DC:'200,202-205',FL:'320-339,341-349',GA:'300-319,398-399',HI:'967-968',ID:'832-838',IL:'600-629',IN:'460-479',IA:'500-528',KS:'660-679',KY:'400-427',LA:'700-714',ME:'039-049',MD:'206-219',MA:'010-027,055',MI:'480-499',MN:'550-567',MS:'386-397',MO:'630-658',MT:'590-599',NE:'680-693',NV:'889-898',NH:'030-038',NJ:'070-089',NM:'870-884',NY:'005,100-149',NC:'270-289',ND:'580-588',OH:'430-459',OK:'730-731,734-749',OR:'970-979',PA:'150-196',RI:'028-029',SC:'290-299',SD:'570-577',TN:'370-385',TX:'733,750-799,885',UT:'840-847',VT:'050-054,056-059',VA:'201,220-246',WA:'980-994',WV:'247-268',WI:'530-549',WY:'820-831',AS:'967',GU:'969',MP:'969',PR:'006-007,009',VI:'008',AA:'340',AE:'090-098',AP:'962-966',DCFED:'569'}).map(([s,r])=>[s==='DCFED'?'DC':s,r.split(',').map(x=>x.split('-').map(Number))]);
const zipStates=z=>{const n=+S(z).slice(0,3);if(S(z).startsWith('06390'))return['NY'];return[...new Set(ZIP3.filter(([,r])=>r.some(([a,b=a])=>n>=a&&n<=b)).map(x=>x[0]))]};
const STATE_NAME=Object.fromEntries(Object.entries(STATES).map(([n,a])=>[a,n.replace(/\b\w/g,c=>c.toUpperCase()).replace(' Of ',' of ')]));Object.assign(STATE_NAME,{AA:'military mail (AA)',AE:'military mail (AE)',AP:'military mail (AP)',GU:'Guam',PR:'Puerto Rico',VI:'the Virgin Islands',AS:'American Samoa',MP:'the Northern Mariana Islands'});
const stName=a=>STATE_NAME[a]||a;
// how many letters apart two words are; swapping two neighbors counts as one
function apart(a,b){const d=[...Array(a.length+1)].map((_,i)=>[i,...Array(b.length).fill(0)]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[a.length][b.length]}
const nearState=v=>{const k=S(v).toLowerCase().replace(/[^a-z ]/g,'');if(k.length<4)return'';const l=Object.keys(STATES).map(n=>[apart(k,n),n]).sort((a,b)=>a[0]-b[0]);return l[0][0]<=2&&l[0][0]<l[1][0]?STATES[l[0][1]]:''};
const ROADS=['street','avenue','boulevard','circle','terrace','parkway','highway','drive','court','lane','road'],REAL=new Set([...ROADS,'streets','avenues','drives','driver','circles','courts','count','terraces','lanes','roads','board','broad','line','lake','land','lance','street','strait','load','lace','late','cane','jane','dane','vane','rode','rood','read','toad','goad','brive','olive','cour']);
const NUMWORD=/^(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|n\/?a)\b/i;
const CA_ZIP=/^[a-z]\d[a-z]\s?\d[a-z]\d$/i;
const sigOf=p=>lines({...p,ti:''}).join('|').toLowerCase();
// Problems worth a second look. Each is {t: what's wrong, set: the fix if there is an obvious one, b: its button}
function doubts(p,all){if(!p)return[];if(p.ok&&p.ok===sigOf(p)&&!all)return[];
  const out=[],add=(t,set,b)=>out.push({t,set,b});let q=p;
  if(p.asis){q=parseBlock(p.asis)||null;if(!q||!(q.city||q.zip))return p.asis.length>2?[{t:'There’s no line with a city, state and ZIP code.'}]:[]}
  const {name,name2,street,street2,city,state,zip}=q,abroad=cleanCountry(q.country);
  if([name,name2,street,street2,city,state,zip].some(v=>/#(n\/a|ref!|name\?|value!|num!|null!|div\/0!)|^#{3,}$|\ufffd|\?{3,}/i.test(v||'')))add('Part of it is an error left over from Excel.');
  if(name&&/^\d+\s+\S+\s+\S/.test(name)&&!/^\d+(st|nd|rd|th)\b/i.test(name))add('The name looks like a street address.');
  if(abroad)return out;
  if(p.asis&&!zip)add('It has no ZIP code.');
  if(CA_ZIP.test(zip)){add('This looks like an address in Canada, but no country is listed.',{country:'Canada'},'Add Canada');return out}
  if(street){
    const box=/\bp\.?\s*o\.?\s*box\b|\bbox\b/i.test(street+' '+street2),both=[street,street2].join(' ');
    if(box&&!/\bbox\s*#?\s*[a-z]?\d*[a-z]?\d+|\bbox\s+[a-z]\b/i.test(both))add('The P.O. box has no number.');
    else if(!box&&!/\d/.test(both)&&!NUMWORD.test(street)&&!/general delivery/i.test(both))add('The street has no house number.');
    else if(!box&&/^\d+[a-z]?$/i.test(street)&&!/[a-z]{2}/i.test(street2))add('There’s a house number but no street name.');
    if(city&&zip&&(new RegExp('\\b'+zip.slice(0,5)+'\\b').test(street.replace(/^\S+/,''))||new RegExp(',\\s*'+city.replace(/[^\w ]/g,'.')+'\\b','i').test(street)))add('The city or ZIP code is in the street line too.');
    const flat=v=>v.toLowerCase().replace(/[^a-z0-9]/g,'');if(street2&&flat(street2).length>2&&flat(street).endsWith(flat(street2)))add(`“${street2}” is on there twice.`,{street2:''},'Take one off');
    street.split(/\s+/).forEach((w,i,a)=>{const k=w.toLowerCase().replace(/[^a-z]/g,'');if(i<1||k.length<4||REAL.has(k)||i<a.length-3)return;const r=ROADS.find(r=>r[0]===k[0]&&(r.length>4?Math.abs(r.length-k.length)<2&&apart(k,r)===1:k!==r&&[...k].sort().join('')===[...r].sort().join('')));if(r){const W=w===w.toUpperCase()?r.toUpperCase():r[0].toUpperCase()+r.slice(1);add(`“${w}” might be misspelled.`,{street:a.map((x,j)=>j===i?x.replace(/[a-z]+/i,W):x).join(' ')},`Change to ${W}`)}})
  }
  if(city&&/\d/.test(city))add('The city has a number in it.');
  const good=/^\d{5}(-\d{4})?$/.test(zip),zs=good?zipStates(zip):[],st=S(state).toUpperCase();
  if(zip&&!good)add(`The ZIP code “${zip}” should be 5 numbers${/^\d+$/.test(zip)?`, and this has ${zip.length}`:''}.`);
  else if(good&&!zs.length)add(`No ZIP code starts with ${zip.slice(0,3)}.`);
  const known=ABBR.has(st),near=known?'':nearState(state),one=zs.length===1?zs[0]:'';
  if(state&&!known){const s=near||one;add(`“${state}” isn’t a state.`,s?{state:s}:null,s?`Change to ${s}`:'')}
  else if(!state&&one)add(`The ZIP code is in ${stName(one)}.`,{state:one},`Add ${one}`);
  else if(state&&zs.length&&!zs.includes(st))add(`ZIP code ${zip.slice(0,5)} is in ${zs.map(stName).join(' or ')}, not ${stName(st)}. One of them is wrong.`);
  return out}
// Same answer until the address changes, so long lists stay quick
const seenOK=new WeakMap();
const wrong=p=>{if(!p)return[];const k=sigOf(p)+'~'+(p.ok||'')+'~'+(p.country||''),c=seenOK.get(p);if(c&&c.k===k)return c.w;const w=allWrong(p);seenOK.set(p,{k,w});return w};
// Missing parts and doubts together, in plain words
const allWrong=p=>[...missing(p).map(m=>({t:p.asis?'It needs a full address.':`It has no ${m}.`,miss:1})).filter(x=>!(x.t==='It has no state.'&&zipStates(p.zip).length===1&&p.zip)),...doubts(p)];
const patch=(p,set)=>{const q=p.asis?{...p,...parseBlock(p.asis),asis:undefined}:{...p};return{...q,...set}};
// Marks an address as looked at, so it isn't questioned again until it changes
const okay=p=>{doubts(p,1).length?p.ok=sigOf(p):delete p.ok;return p};
const wrongList=(w,k='')=>`<ul class="notes">${w.map((x,i)=>`<li>${esc(x.t)}${x.set?` <button type="button" class="b sm" data-set1="${i}" data-for="${k}">${esc(x.b)}</button>`:''}</li>`).join('')}</ul>`;
const uspsLink=`<a class="b" href="${USPS}" target="_blank" rel="noopener noreferrer">Look it up at usps.com</a>`;
const flagged=()=>[...db.people,...db.senders].filter(p=>!p.sample&&wrong(p).length);
/* everything that needs a look, in one place */
function dCheck(){const d=dlg('<h2>Addresses to check</h2><div id="ck"></div>',{wide:true,close:()=>draw(),on(e){const b=e.target.closest('button');if(!b)return;const id=b.dataset.for,f=k=>db[k].find(x=>x.id===id),k=f('people')?'people':'senders',p=id&&f(k);if(!p)return;
    const put=q=>{db[k]=db[k].map(x=>x.id===id?q:x);save(1);paint()};
    if(b.dataset.set1)put(patch(p,wrong(p)[+b.dataset.set1].set));else if('fine' in b.dataset)put(okay({...p}));else if('edit' in b.dataset){d.close();(k==='people'?dPerson:dSender)(p,dCheck)}}});
  const paint=()=>{const l=flagged(),n=l.length;$('h2',d).textContent=n?`${n} ${n===1?'address needs':'addresses need'} a look`:'Every address looks right';$('#ck',d).innerHTML=`<div class="d" style="padding:0">${n?`<ul class="rows">${l.slice(0,60).map(p=>`<li><span class="g"><b>${esc(nameOf(p)||p.street||'No name')}</b>${db.senders.includes(p)?' (your return address)':''}<br>${esc(lines({...p,name:'',...(p.asis?{asis:p.asis.slice(1)}:{})}).join(', '))}${wrongList(wrong(p),p.id)}</span><span class="col"><button class="b" data-edit data-for="${p.id}">Edit</button>${wrong(p).some(x=>x.miss)?'':`<button class="b" data-fine data-for="${p.id}">It’s fine</button>`}</span></li>`).join('')}</ul>${n>60?`<p>And ${n-60} more after these.</p>`:''}`:''}<p class="soft">This catches typing mistakes and ZIP codes that don’t match the state. It can’t tell whether a house is really there. The Post Office can.</p><div class="acts">${uspsLink}<button class="b full" data-x>Done</button></div></div>`};paint();$('.full',d)?.focus({preventScroll:true})}
// On a form: the first Save shows what looks wrong, the second one saves anyway. True when it's all right to save.
function sure(d,q,more=[]){const w=[...wrong(q),...more],k=sigOf(q),box=$('#look',d),go=$('[data-ok]',d);if(!w.length||d.dataset.sure===k){okay(q);return true}
  d.dataset.sure=k;box.hidden=false;box.innerHTML=`<p><b>${w.length===1?'Something doesn’t look right.':'A few things don’t look right.'}</b></p>${wrongList(w)}<p>Fix it here, or press Save anyway.</p><div>${uspsLink}</div>`;go.textContent='Save anyway';
  if(!d.dataset.wired){d.dataset.wired=1;const off=()=>{box.hidden=true;go.textContent='Save';d.dataset.sure=''};d.addEventListener('input',off);box.addEventListener('click',e=>{const b=e.target.closest('[data-set1]');if(!b)return;const set=d.fixes[+b.dataset.set1].set;for(const n in set){const i=$('#f-'+n,d);if(i)i.value=set[n]}off();sure(d,read(d,{...q}))})}
  d.fixes=w;$('.acts',d).scrollIntoView({block:'end'});return false}

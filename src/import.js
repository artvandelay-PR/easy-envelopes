// Reads address lists: CSV/TSV text, Excel .xlsx, Word .docx, vCard, or pasted labels. Everything stays on this computer.
const STATES={alabama:'AL',alaska:'AK',arizona:'AZ',arkansas:'AR',california:'CA',colorado:'CO',connecticut:'CT',delaware:'DE','district of columbia':'DC',florida:'FL',georgia:'GA',hawaii:'HI',idaho:'ID',illinois:'IL',indiana:'IN',iowa:'IA',kansas:'KS',kentucky:'KY',louisiana:'LA',maine:'ME',maryland:'MD',massachusetts:'MA',michigan:'MI',minnesota:'MN',mississippi:'MS',missouri:'MO',montana:'MT',nebraska:'NE',nevada:'NV','new hampshire':'NH','new jersey':'NJ','new mexico':'NM','new york':'NY','north carolina':'NC','north dakota':'ND',ohio:'OH',oklahoma:'OK',oregon:'OR',pennsylvania:'PA','rhode island':'RI','south carolina':'SC','south dakota':'SD',tennessee:'TN',texas:'TX',utah:'UT',vermont:'VT',virginia:'VA',washington:'WA','west virginia':'WV',wisconsin:'WI',wyoming:'WY','puerto rico':'PR',guam:'GU'};
const ABBR=new Set([...Object.values(STATES),'AA','AE','AP','VI','AS','MP']);
const S=v=>(v==null?'':String(v)).replace(/\u00a0/g,' ').replace(/[ \t]+/g,' ').trim();
const fixState=v=>{v=S(v).replace(/\.$/,'');const k=v.toLowerCase();return STATES[k]||(ABBR.has(v.toUpperCase())?v.toUpperCase():v)};
// Excel drops a ZIP code's leading zero. Put it back only where that fits the state, since otherwise a digit is just missing.
const fixZip=(v,st='')=>{v=S(v).replace(/\.0$/,'');if(/^\d{3,4}$/.test(v)){const z=v.padStart(5,'0');st=fixState(st);return ABBR.has(st)&&!zipStates(z).includes(st)?v:z}if(/^\d{9}$/.test(v))return v.slice(0,5)+'-'+v.slice(5);if(/^\d{8}$/.test(v))return '0'+v.slice(0,4)+'-'+v.slice(4);return v.replace(/-$/,'').replace(/-0000$/,'')};
const isCountry=v=>/^(u\.?s\.?a?\.?|united states( of america)?|canada|mexico|united kingdom|uk|england|scotland|ireland|germany|france|italy|spain|australia|new zealand|japan|poland|netherlands|sweden|norway|denmark|switzerland|austria|belgium|portugal|greece|india|philippines|israel|brazil)$/i.test(S(v));
const cleanCountry=v=>/^(u\.?s\.?a?\.?|united states( of america)?|us of a)$/i.test(S(v))?'':S(v);
const SN=Object.keys(STATES).sort((a,b)=>b.length-a.length).join('|');
const CSZ=new RegExp('^(.+?)[,\\s]+('+SN+'|[A-Za-z]{2})\\.?[,\\s]+(\\d{5}(?:-\\d{4})?|\\d{9})$','i'),CS=new RegExp('^(.+?),\\s*('+SN+'|[A-Za-z]{2})\\.?$','i'),CA=/^(.+?)[,\s]+([A-Z]{2})[,\s]+([A-Z]\d[A-Z] ?\d[A-Z]\d)$/i;
function splitCSZ(t){t=S(t);let m=t.match(CSZ);if(m&&(ABBR.has(fixState(m[2]))))return{city:m[1].replace(/,$/,''),state:fixState(m[2]),zip:fixZip(m[3],m[2])};m=t.match(CA);if(m)return{city:m[1].replace(/,$/,''),state:m[2].toUpperCase(),zip:m[3].toUpperCase()};m=t.match(CS);if(m&&ABBR.has(fixState(m[2])))return{city:m[1],state:fixState(m[2]),zip:''};return null}
const streety=t=>/^(\d+[\w\-\/]*\s+\S|p\.?\s*o\.?\s*box|rr\s*\d|rural route|hc\s*\d|one\s+\w+)/i.test(S(t));
const unitish=t=>/^(apt|apartment|unit|suite|ste|#|lot|bldg|building|floor|fl|room|rm)\b|^#/i.test(S(t));
const junk=t=>/@|https?:|^(tel|phone|cell|mobile|home|fax|email|work)\b|^\+?[\d\s().\-]{10,}$/i.test(S(t));
function flipName(n){const t=S(n).match(TITLE),m=S(n).match(/^([^,\d]+),\s*([^,\d]+)$/);return m&&!/^(jr|sr|ii|iii|iv|md|m\.d|phd|dds|esq|inc|llc)\.?$/i.test(m[2])?(t?t[1]+' '+m[2]+' '+m[1].slice(t[1].length).trim():m[2]+' '+m[1]):S(n)}
const blank=()=>({name:'',name2:'',street:'',street2:'',city:'',state:'',zip:'',country:'',groups:[],notes:''});
// Mr., Mrs., Ms. and Miss come off the name and are kept beside it (ti), so they print only when they're wanted. Dr., Father, Rev. and the rest stay part of the name.
// tf is the whole name as written, when each person in it has a title. tv: 1 always print it, 0 never, otherwise the setting decides.
const CIV='(?:mr|mrs|ms|miss|mister|missus)(?:\\.|\\b)',TITLE=new RegExp(`^(${CIV}(?:\\s*(?:and|&|\\+|/)\\s*${CIV})?|m/m\\b)\\s*(?!(?:and|&|\\+|/)(?:\\s|$))([^\\s,.&+/].*)$`,'i'),INNER=new RegExp(`(\\s(?:and|&|\\+)\\s+)${CIV}\\s*(?=\\S)`,'gi');
function splitName(n){n=S(n);const m=n.match(TITLE);if(!m)return{ti:'',tf:'',name:n};const name=m[2].replace(INNER,'$1');return{ti:m[1],tf:name===m[2]?'':n,name}}
function titled(p){if(p.ti!=null)return p;const {ti,tf,name}=splitName(p.name);if(!ti)return{...p,ti:''};const q={...p,ti,tf,name},o=S(p.name).toLowerCase();if(p.asis&&S(p.asis[0]).toLowerCase()===o)q.an=1;if(p.ok&&p.ok.startsWith(o+'|'))q.ok=name.toLowerCase()+p.ok.slice(o.length);return q}
function parseBlock(lines){
  lines=lines.map(S).filter(x=>x&&!junk(x));if(!lines.length)return null;
  const p=blank();let ci=-1,c=null;
  for(let i=lines.length-1;i>=0;i--){c=splitCSZ(lines[i]);if(c){ci=i;break}}
  if(ci<0){ if(lines.length<2)return {...p,name:flipName(lines[0])};p.name=flipName(lines.shift());p.street=lines.shift()||'';p.street2=lines.join(', ');return p}
  // "12 Main St, Town, ST 12345" on one line
  const m=c.city.match(/^(.*\d.*),\s*([^,]+)$/);let extra='';if(m){extra=m[1];c.city=m[2]}
  Object.assign(p,c);const after=lines.slice(ci+1);if(after.length)p.country=cleanCountry(after[0]);
  const head=lines.slice(0,ci);if(extra)head.push(...extra.split(/,\s*/));
  if(!head.length)return p;
  let si=head.findIndex((l,i)=>i>0&&streety(l));if(si<0)si=streety(head[0])?0:head.length>1?head.length-1:-1;
  const names=si<0?head:head.slice(0,si),st=si<0?[]:head.slice(si);
  p.name=flipName(names[0]||'');p.name2=names.slice(1).join(', ');p.street=st[0]||'';p.street2=st.slice(1).join(', ');return p}
function parseText(t){
  t=t.replace(/\r\n?/g,'\n').trim();if(!t)return[];
  let out=[];
  for(const chunk of t.split(/\n\s*\n+/)){
    const ls=chunk.split('\n').map(S).filter(Boolean);let cur=[];
    const oneLine=ls.length&&ls.every(l=>(l.match(/,/g)||[]).length>=2&&splitCSZ(l));
    if(oneLine){for(const l of ls){const parts=l.split(/,\s*/),z=parts.pop(),stz=z.match(/^[A-Za-z .]+\s+[\d-]+$/)?z:null;if(stz){const city=parts.pop();out.push(parseBlock([...parts,city+', '+stz]))}else{const st=parts.pop(),city=parts.pop();out.push(parseBlock([...parts,`${city}, ${st} ${z}`]))}}continue}
    ls.forEach((l,i)=>{cur.push(l);if(splitCSZ(l)&&!(ls[i+1]&&isCountry(ls[i+1]))||(isCountry(l)&&cur.length>2)){out.push(parseBlock(cur));cur=[]}});
    if(cur.length)out.push(parseBlock(cur));
  }
  return out.filter(p=>p&&(p.name||p.street))}
function parseRows(t){
  t=t.replace(/^\uFEFF/,'').replace(/^sep=(.)\r?\n/i,'');
  const first=t.split(/\r?\n/).slice(0,8).join('\n').replace(/"[^"]*"/g,'');
  const d=[',','\t',';','|'].map(c=>[c,first.split(c).length]).sort((a,b)=>b[1]-a[1])[0][0];
  const rows=[];let r=[],f='',q=false;
  for(let i=0;i<t.length;i++){const c=t[i];
    if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"'&&!f.trim()){q=true;f=''}
    else if(c===d){r.push(f);f=''}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;r.push(f);rows.push(r);r=[];f=''}
    else f+=c}
  if(f||r.length){r.push(f);rows.push(r)}
  return rows.map(r=>r.map(x=>x.replace(/\r\n?/g,'\n').trim())).filter(r=>r.some(Boolean))}
const FIELDS=[['','Skip this column'],['name','Full name'],['title','Title (Mr., Mrs.)'],['first','First name'],['middle','Middle name'],['last','Last name'],['suffix','Suffix (Jr., Sr.)'],['spouse','Husband’s or wife’s first name'],['name2','Second name line'],['street','Street address'],['street2','Apartment or second line'],['city','City'],['state','State'],['zip','ZIP code'],['csz','City, state and ZIP together'],['whole','Whole address together'],['country','Country'],['group','Group'],['notes','Notes']];
function guessField(h){
  h=S(h).toLowerCase().replace(/[_\-\/.:#*()]+/g,' ').replace(/\s+/g,' ').trim();if(!h)return'';
  if(/e ?mail|phone|mobile|fax|pager|web|url|birth|anniv|phonetic|yomi|photo|initials|nickname|file as|label$|type$|formatted$|po box$|extended|account|manager|department|job|organi[sz]ation title|hobby|language|user \d/.test(h)&&!/address/.test(h.replace(/address \d/,'')))return'';
  if(/e ?mail|phone|web/.test(h))return'';
  if(/city.*st.*zip|city.*state/.test(h))return'csz';
  if(/zip|postal|post ?code|postcode/.test(h))return'zip';
  if(/\b(state|province|region|st)\b/.test(h)&&!/street|united/.test(h))return'state';
  if(/\b(city|town|locality)\b/.test(h))return'city';
  if(/country/.test(h)&&!/county/.test(h))return'country';
  if(/spouse|partner|\bwife\b/.test(h))return'spouse';
  if(/\bhusband\b/.test(h))return'first';
  if(/second name|name 2|name line 2|additional name/.test(h))return'name2';
  if(/(street|address|addr|line)\s*(line\s*)?(2|3|two)\b|\bapt\b|apartment|suite|unit/.test(h)&&!/address \d (city|region|street|country|postal)/.test(h))return'street2';
  if(/formatted|full address|mailing address$/.test(h))return'whole';
  if(/street|address|addr\b/.test(h))return'street';
  if(/^(first|given)( name)?$|first name|given name|^fname$/.test(h))return'first';
  if(/^(last|family)( name)?$|last name|surname|family name|^lname$/.test(h))return'last';
  if(/middle|additional/.test(h))return'middle';
  if(/suffix/.test(h))return'suffix';
  if(/^(title|prefix|salutation|honorific)$|name prefix/.test(h))return'title';
  if(/categor|group|list$/.test(h))return'group';
  if(/^notes?$|comment/.test(h))return'notes';
  if(/^(full |display |contact |envelope |mailing )?names?$|^recipient|^contact$|^household|^addressee/.test(h))return'name';
  return''}
const setOf=h=>/business|work|company/i.test(h)?'work':/\bother\b/i.test(h)?'other':/address 2 /i.test(h)?'second':'home';
function guessColumns(rows){ // no header row: judge by what the cells look like
  const n=Math.max(...rows.map(r=>r.length)),pct=(i,f)=>{const v=rows.map(r=>S(r[i])).filter(Boolean);return v.length?v.filter(f).length/v.length:0},map=Array(n).fill('');
  for(let i=0;i<n;i++){if(pct(i,v=>/^\d{5}(-?\d{4})?$/.test(v))>.6&&!map.includes('zip'))map[i]='zip';else if(pct(i,v=>ABBR.has(fixState(v)))>.6&&!map.includes('state'))map[i]='state';else if(pct(i,v=>!!splitCSZ(v))>.6&&!map.includes('csz'))map[i]='csz';else if(pct(i,streety)>.5&&!map.includes('street'))map[i]='street';else if(pct(i,isCountry)>.6)map[i]='country';else if(pct(i,unitish)>.6)map[i]='street2'}
  const si=map.indexOf('state');if(si>0&&!map[si-1])map[si-1]='city';
  const st=map.indexOf('street'),free=[];for(let i=0;i<(st<0?n:st);i++)if(!map[i]&&pct(i,v=>/[A-Za-z]/.test(v)&&!junk(v))>.5)free.push(i);
  if(free.length>=2&&free.slice(0,2).every(i=>pct(i,v=>!/\s/.test(v))>.6)){map[free[0]]='first';map[free[1]]='last'}else if(free.length)map[free[0]]='name';
  return map}
function analyze(rows){
  rows=rows.filter(r=>r.some(x=>S(x)));if(!rows.length)return null;
  let hi=-1;for(let i=0;i<Math.min(6,rows.length);i++){const g=rows[i].map(guessField);if(new Set(g.filter(Boolean)).size>=2&&!rows[i].some(x=>splitCSZ(x)||/^\d{5}$/.test(S(x)))){hi=i;break}}
  const n=Math.max(...rows.map(r=>r.length));
  const body=hi<0?rows:rows.slice(hi+1),head=Array.from({length:n},(_,i)=>hi<0?'':S(rows[hi][i]));
  const map=hi<0?guessColumns(rows):head.map(guessField);while(map.length<n)map.push('');
  return{head,map,body}}
const HEADING=/^(family|friends?|church|work|neighbou?rs?|relatives|christmas|cards?|others?|business|school|in-?laws|kids|cousins|mom'?s side|dad'?s side)\b/i;
function rowsToPeople({head,map,body}){
  let group='';const used=map.filter(Boolean).length,same=r=>head.some(Boolean)&&head.every((h,i)=>S(r[i])===h);
  const rows=[];for(const r of body){if(same(r))continue;const full=r.map(S).filter(Boolean);
    if(full.length===1&&used>=3&&!/\d/.test(full[0])&&full[0].length<32&&(/:$/.test(full[0])||HEADING.test(full[0])||(full[0]===full[0].toUpperCase()&&full[0].length>3))){group=full[0].replace(/:$/,'').toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase());continue}
    rows.push([r,group])}
  return rows.map(([r,grp])=>{const g={},sets={home:{},other:{},second:{},work:{}};
    map.forEach((f,i)=>{const v=S((r[i]||'').replace(/\n/g,'\u0001')).replace(/\s*\u0001\s*/g,'\n');if(!f||!v)return;
      if(['street','street2','city','state','zip','country','csz','whole'].includes(f)){const s=sets[setOf(head[i])];s[f]=s[f]?(f==='street'||f==='street2'?s[f]+'\n'+v:s[f]):v}
      else g[f]=g[f]?g[f]+(f==='group'?';':' ')+v:v});
    const a=[sets.home,sets.other,sets.second,sets.work].find(s=>s.street||s.city||s.whole||s.csz)||{};
    let p=blank();
    if(a.whole&&!a.street){const w=a.whole.includes('\n')?a.whole.split('\n'):[a.whole],q=parseBlock(['x',...w]);if(q)p={...p,...q,name:''}}
    if(a.csz)Object.assign(p,splitCSZ(a.csz)||{city:a.csz});
    if(a.street){let l=a.street.split('\n').map(S).filter(Boolean);const c=l.length>1&&splitCSZ(l[l.length-1]);if(c&&!a.city){Object.assign(p,c);l.pop()}else if(l.length===1&&!a.city&&!a.csz&&splitCSZ(l[0])){const q=parseBlock(['x',l[0]]);Object.assign(p,q,{name:''});l=[q.street,q.street2].filter(Boolean)}p.street=l.shift()||'';p.street2=[...l,...S(a.street2||'').split('\n')].filter(Boolean).join(', ')}else if(a.street2)p.street=S(a.street2);
    if(a.city){const c=!a.state&&splitCSZ(a.city);c?Object.assign(p,c):p.city=S(a.city)}
    if(a.state)p.state=fixState(a.state);if(a.zip)p.zip=fixZip(a.zip,p.state);if(a.country)p.country=cleanCountry(a.country);
    const full=[g.title,g.first,g.middle,g.last,g.suffix].filter(Boolean).join(' ');
    p.name=(g.first||g.last)?full:flipName([g.title,g.name].filter(Boolean).join(' '));p.name2=S(g.name2);p.notes=S(g.notes);
    if(g.spouse){const f=[g.first,g.middle].filter(Boolean).join(' ');if(f&&g.last&&!/\s/.test(g.spouse)){p.name=`${f} and ${g.spouse} ${g.last}${g.suffix?' '+g.suffix:''}`;if(g.title&&splitName(full).ti){p.ti=g.title;p.tf=full}}else if(!f&&g.last&&!/\s/.test(g.spouse))p.name=[g.title,g.spouse,g.last,g.suffix].filter(Boolean).join(' ');else p.name2=p.name2||S(g.spouse)}
    p.groups=S(g.group).split(/[;,]|:::/).map(S).filter(x=>x&&!/^\*/.test(x));if(grp&&!p.groups.includes(grp))p.groups.push(grp);return p}).filter(p=>p.name||p.street)}
function parseVCard(t){
  t=t.replace(/=\r?\n/g,'').replace(/\r?\n[ \t]/g,'');const un=(v,k)=>{if(/quoted-printable/i.test(k)){try{v=decodeURIComponent(v.replace(/%/g,'%25').replace(/=([0-9A-F]{2})/gi,'%$1'))}catch{}}return S(v.replace(/\\n/gi,' ').replace(/\\([,;\\])/g,'$1'))};
  return t.split(/BEGIN:VCARD/i).slice(1).map(c=>{const p=blank();let best=-1;
    for(const l of c.split(/\r?\n/)){const i=l.indexOf(':');if(i<0)continue;const k=l.slice(0,i),v=l.slice(i+1),n=k.split(';')[0].replace(/^item\d+\./i,'').toUpperCase();
      if(n==='FN')p.name=un(v,k);else if(n==='N'&&!p.name){const a=v.split(/(?<!\\);/).map(x=>un(x,k));p.name=[a[3],a[1],a[2],a[0],a[4]].filter(Boolean).join(' ')}
      else if(n==='ADR'){const s=/home/i.test(k)?2:/work/i.test(k)?0:1;if(s>best){best=s;const a=v.split(/(?<!\\);/).map(x=>un(x,k));p.street=a[2]||a[0]||'';p.street2=a[1]||'';p.city=a[3]||'';p.state=fixState(a[4]);p.zip=fixZip(a[5],a[4]);p.country=cleanCountry(a[6])}}
      else if(n==='CATEGORIES')p.groups=un(v,k).split(',').map(S).filter(Boolean)}
    return p}).filter(p=>p.name)}
async function unzip(buf){
  const d=new DataView(buf),u=new Uint8Array(buf);let e=buf.byteLength-22;while(e>=0&&d.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('zip');
  let o=d.getUint32(e+16,true);const n=d.getUint16(e+10,true),m={};
  for(let i=0;i<n;i++){const meth=d.getUint16(o+10,true),cs=d.getUint32(o+20,true),nl=d.getUint16(o+28,true),xl=d.getUint16(o+30,true),cl=d.getUint16(o+32,true),lo=d.getUint32(o+42,true),name=new TextDecoder().decode(u.subarray(o+46,o+46+nl));
    m[name]=async()=>{const st=lo+30+d.getUint16(lo+26,true)+d.getUint16(lo+28,true),raw=u.subarray(st,st+cs);if(!meth)return new TextDecoder().decode(raw);return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()};
    o+=46+nl+xl+cl}
  return m}
const xml=t=>new DOMParser().parseFromString(t,'application/xml'),els=(n,t)=>[...n.getElementsByTagNameNS('*',t)];
async function readXlsx(z){
  const txt=n=>els(n,'t').filter(t=>t.parentNode.localName!=='rPh').map(t=>t.textContent).join('');
  const ss=z['xl/sharedStrings.xml']?els(xml(await z['xl/sharedStrings.xml']()),'si').map(txt):[];
  const rel={};if(z['xl/_rels/workbook.xml.rels'])els(xml(await z['xl/_rels/workbook.xml.rels']()),'Relationship').forEach(r=>rel[r.getAttribute('Id')]='xl/'+r.getAttribute('Target').replace(/^\/?(xl\/)?/,''));
  const tabs=els(xml(await z['xl/workbook.xml']()),'sheet').filter(s=>!/hidden/i.test(s.getAttribute('state')||'')).map(s=>[s.getAttribute('name'),rel[[...s.attributes].find(a=>a.localName==='id'&&a.name!=='id')?.value]]).filter(t=>z[t[1]]);
  const out=[];
  for(const [name,k] of tabs){
    const rows=[];let last=0;
    for(const r of els(xml(await z[k]()),'row')){const n=+r.getAttribute('r')||last+1;while(last<n-1&&rows.length-n<0&&n-last<200){rows.push([]);last++}last=n;
      const o=[];for(const c of els(r,'c')){const L=(c.getAttribute('r')||'').replace(/\d/g,'');let i=0;for(const ch of L)i=i*26+ch.charCodeAt(0)-64;i=L?i-1:o.length;const t=c.getAttribute('t'),v=els(c,'v')[0]?.textContent??'';o[i]=t==='s'?ss[+v]||'':t==='inlineStr'?txt(c):v}
      rows.push(Array.from(o,x=>x||''))}
    out.push({name,rows})}
  return out}
// Excel 97 to 2003 files (.xls)
function cfb(buf){
  const d=new DataView(buf),u=new Uint8Array(buf),ss=1<<d.getUint16(30,true),ms=1<<d.getUint16(32,true),at=s=>(s+1)*ss,fat=[];
  const dif=[];for(let i=0;i<109;i++){const s=d.getUint32(76+i*4,true);if(s<0xFFFFFFFC)dif.push(s)}let nx=d.getUint32(68,true),g=0;while(nx<0xFFFFFFFC&&g++<9999){for(let i=0;i<ss/4-1;i++){const s=d.getUint32(at(nx)+i*4,true);if(s<0xFFFFFFFC)dif.push(s)}nx=d.getUint32(at(nx)+ss-4,true)}
  for(const s of dif)for(let i=0;i<ss/4;i++)fat.push(d.getUint32(at(s)+i*4,true));
  const chain=(s,f,size,pos,src)=>{const p=[];let n=0;while(s<0xFFFFFFFC&&n++<1e6){p.push(src.subarray(pos(s),pos(s)+size));s=f[s]}const o=new Uint8Array(p.reduce((a,x)=>a+x.length,0));let k=0;for(const x of p){o.set(x,k);k+=x.length}return o};
  const big=s=>chain(s,fat,ss,at,u),dir=big(d.getUint32(48,true)),dd=new DataView(dir.buffer),ent={};
  for(let i=0;i+128<=dir.length;i+=128){const l=dd.getUint16(i+64,true);if(!l)continue;const n=new TextDecoder('utf-16le').decode(dir.subarray(i,i+l-2));ent[dir[i+66]===5?'*':n]=[dd.getUint32(i+116,true),dd.getUint32(i+120,true)]}
  const cut=d.getUint32(56,true);let mini,mf;
  return{has:n=>n in ent,get(n){const[s,z]=ent[n];if(z>=cut)return big(s).slice(0,z);if(!mini){mini=big(ent['*'][0]);const m=big(d.getUint32(60,true)),v=new DataView(m.buffer);mf=[];for(let i=0;i+4<=m.length;i+=4)mf.push(v.getUint32(i,true))}return chain(s,mf,ms,x=>x*ms,mini).slice(0,z)}}}
function readXls(buf){
  const f=cfb(buf);if(f.has('EncryptedPackage'))throw Error('lock');if(f.has('WordDocument'))throw Error('old');const nm=f.has('Workbook')?'Workbook':f.has('Book')?'Book':null;if(!nm)throw Error('kind');
  const b=f.get(nm),d=new DataView(b.buffer),w=new TextDecoder('windows-1252'),wide=(o,n)=>{let s='';for(let i=0;i<n;i++)s+=String.fromCharCode(d.getUint16(o+i*2,true));return s},narrow=(o,n)=>{let s='';for(let i=0;i<n;i++)s+=String.fromCharCode(b[o+i]);return s};
  const v8=d.getUint16(4,true)>=0x600,tabs=[],sst=[];
  const str=(o,n8)=>{if(!v8){const n=n8?b[o]:d.getUint16(o,true);o+=n8?1:2;return w.decode(b.subarray(o,o+n))}const n=n8?b[o]:d.getUint16(o,true);o+=n8?1:2;const fl=b[o++];if(fl&8)o+=2;if(fl&4)o+=4;return fl&1?wide(o,n):narrow(o,n)};
  for(let p=0;p+4<=b.length;){const t=d.getUint16(p,true),l=d.getUint16(p+2,true),o=p+4;
    if(t===0x2f)throw Error('lock');if(t===0x0a)break;
    if(t===0x85&&!b[o+4]&&!b[o+5])tabs.push([str(o+6,true),d.getUint32(o,true)]);
    if(t===0xfc){const seg=[[o,o+l]];let q=o+l;while(d.getUint16(q,true)===0x3c){const m=d.getUint16(q+2,true);seg.push([q+4,q+4+m]);q+=4+m}
      let k=0,c=o+4;const n=d.getUint32(c,true);c+=4;const need=()=>{if(c>=seg[k][1]&&k<seg.length-1){c=seg[++k][0];return true}},skip=z=>{while(z>0){need();const t=Math.min(z,seg[k][1]-c);if(t<=0&&k>=seg.length-1)break;c+=t;z-=t}};
      for(let i=0;i<n&&k<seg.length&&c<seg[seg.length-1][1];i++){need();let len=d.getUint16(c,true),fl=b[c+2];c+=3;let rt=0,ex=0;if(fl&8){need();rt=d.getUint16(c,true);c+=2}if(fl&4){need();ex=d.getUint32(c,true);c+=4}let s='';
        while(len>0){if(need())fl=(fl&~1)|(b[c++]&1);const u=fl&1?2:1,m=Math.min(len,Math.floor((seg[k][1]-c)/u));if(m<=0){if(k>=seg.length-1)break;c=seg[k][1];continue}s+=u===2?wide(c,m):narrow(c,m);c+=m*u;len-=m}
        skip(rt*4+ex);sst.push(s)}}
    p=o+l}
  const rk=v=>{let n;if(v&2)n=v>>2;else{const x=new DataView(new ArrayBuffer(8));x.setUint32(4,v&0xFFFFFFFC,true);n=x.getFloat64(0,true)}return v&1?n/100:n},num=n=>String(+n.toFixed(6));
  return tabs.map(([name,off])=>{const rows=[],set=(r,c,v)=>{if(r>20000||c>200)return;while(rows.length<=r)rows.push([]);rows[r][c]=v};let pend=null,deep=0;
    for(let p=off;p+4<=b.length;){const t=d.getUint16(p,true),l=d.getUint16(p+2,true),o=p+4;if(t===0x809)deep++;if(t===0x0a&&--deep<=0)break;
      if(deep===1){const r=l>=4?d.getUint16(o,true):0,c=l>=4?d.getUint16(o+2,true):0;
        if(t===0xfd)set(r,c,sst[d.getUint32(o+6,true)]||'');else if(t===0x204||t===0xd6)set(r,c,str(o+6));else if(t===0x203)set(r,c,num(d.getFloat64(o+6,true)));else if(t===0x27e)set(r,c,num(rk(d.getInt32(o+6,true))));
        else if(t===0xbd){const e=d.getUint16(o+l-2,true);for(let i=c;i<=e;i++)set(r,i,num(rk(d.getInt32(o+6+(i-c)*6,true))))}
        else if(t===6){if(d.getUint16(o+12,true)===0xffff){if(b[o+6]===0)pend=[r,c]}else set(r,c,num(d.getFloat64(o+6,true)))}
        else if(t===0x207&&pend){set(pend[0],pend[1],str(o));pend=null}}
      p=o+l}
    return{name,rows:rows.map(r=>Array.from(r,x=>x||''))}})}
// Work out how one tab is laid out by trying each way and keeping whichever finds the most complete addresses.
const whole=p=>p.name&&p.street&&p.city&&(p.zip||p.country);
function readTab(rows){
  rows=rows.map(r=>r.map(x=>String(x??'')));if(!rows.some(r=>r.some(x=>x.trim())))return null;
  const score=ps=>ps.reduce((n,p)=>n+(whole(p)?1:-.4),0),opts=[];
  const t=analyze(rows);if(t&&t.map.some(Boolean)){const ps=rowsToPeople(t);opts.push([score(ps)+.6,{table:t,people:ps}])}
  const cells=rows.flat().filter(x=>x.includes('\n'));if(cells.length)opts.push([score(parseText(cells.join('\n\n'))),{people:parseText(cells.join('\n\n'))}]);
  const joined=rows.map(r=>{const c=r.map(S).filter(Boolean);if(c.length>=2&&/^\d{4,5}(-\d{4})?$/.test(c[c.length-1])){const z=fixZip(c.pop());return c.length>1?`${c.slice(0,-1).join(' ')}, ${c[c.length-1]} ${z}`:`${c[0]} ${z}`}return c.join(' ')}).join('\n');
  const j=parseText(joined);opts.push([score(j),{people:j}]);
  const n=Math.max(...rows.map(r=>r.length));if(n>1&&n<13){const c=parseText(Array.from({length:n},(_,i)=>rows.map(r=>S(r[i])).join('\n')).join('\n\n'));opts.push([score(c),{people:c}])}
  opts.sort((a,b)=>b[0]-a[0]);const best=opts[0][1];if(!best.people.some(p=>p.street||p.city)&&!best.table)return null;return{...best,score:opts[0][0]}}
function book(tabs){let parts=tabs.map(t=>({name:t.name,...(readTab(t.rows)||{people:[]})})).filter(t=>t.people.length||t.table);if(parts.some(t=>t.people.some(whole)))parts=parts.filter(t=>t.people.some(whole)||(t.table&&t.table.map.some(m=>/street|csz|whole/.test(m))));const top=Math.max(0,...parts.map(p=>p.people.filter(whole).length));parts.forEach(p=>p.on=parts.length===1||p.people.filter(whole).length>=Math.max(1,p.people.length*.4));if(top&&!parts.some(p=>p.on))parts[0].on=true;return{parts}}
async function readDocx(z){
  const d=xml(await z['word/document.xml']()),out=[];
  const para=p=>{let s='';const w=n=>{for(const c of n.childNodes){if(c.localName==='t')s+=c.textContent;else if(c.localName==='tab')s+='\t';else if(c.localName==='br'||c.localName==='cr')s+='\n';else if(c.localName!=='pPr')w(c)}};w(p);return s};
  const walk=n=>{for(const c of n.childNodes){if(c.localName==='p')out.push(para(c));else if(c.localName==='tbl'){
      const rows=els(c,'tr').map(r=>els(r,'tc').map(t=>els(t,'p').map(para).join('\n').trim())),a=analyze(rows);
      if(a&&a.head.some(Boolean)&&rows[0].length>2)out.rows=rows;else rows.flat().forEach(t=>out.push('',t,''))}
    else if(c.childNodes)walk(c)}};
  walk(d.documentElement);return out}
const decode=b=>{const u=new Uint8Array(b);if(u[0]===255&&u[1]===254)return new TextDecoder('utf-16le').decode(b);if(u[0]===254&&u[1]===255)return new TextDecoder('utf-16be').decode(b);try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{return new TextDecoder('windows-1252').decode(b)}};
function fromText(t){
  t=t.replace(/^\uFEFF/,'');if(/BEGIN:VCARD/i.test(t))return{people:parseVCard(t)};
  const rows=parseRows(t),a=analyze(rows);
  const tabular=a&&(a.head.some(Boolean)||(rows.length>0&&rows.filter(r=>r.length>=4).length>rows.length*.7&&a.map.includes('street')&&(a.map.includes('zip')||a.map.includes('csz'))));
  return tabular?{table:a}:{people:parseText(t)}}
async function readFile(file){
  const buf=await file.arrayBuffer(),h=new Uint8Array(buf.slice(0,4));
  if(h[0]===0x50&&h[1]===0x4b){const z=await unzip(buf);
    if(z['xl/workbook.xml'])return book(await readXlsx(z));
    if(z['word/document.xml']){const o=await readDocx(z);return o.rows?book([{name:'',rows:o.rows}]):{people:parseText(o.join('\n'))}}
    throw Error('kind')}
  if(h[0]===0xd0&&h[1]===0xcf)return book(readXls(buf));
  if(h[0]===0x25&&h[1]===0x50)throw Error('pdf');
  const t=decode(buf);if(/^\s*\{/.test(t)){const j=JSON.parse(t);if(j.app==='easy-envelopes')return{backup:j};throw Error('kind')}
  if((t.match(/\u0000/g)||[]).length>5)throw Error('kind');
  return fromText(t)}

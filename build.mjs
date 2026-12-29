// Puts the pieces in src/ together into one self-contained page: public/index.html
import {readFileSync as rd,writeFileSync,mkdirSync,cpSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const t=n=>rd('src/'+n,'utf8');
const fonts=t('fonts.css').replace(/@@(font\w\.woff)@@/g,(_,n)=>rd('src/'+n).toString('base64'));
const parts={'fonts.css':fonts,app:['app1.js','app2.js','carddraw.js','cardui.js','own.js','app3.js'].map(t).join(''),cards:'const CARDS='+JSON.stringify(t('cards.jsonl').trim().split('\n').map(l=>JSON.parse(l))).replace(/<\//g,'<\\/')+';'};
const page=t('page.html').replace(/@@([\w.]+)@@/g,(_,n)=>parts[n]??t(n));
// the painted pictures: one short fingerprint, so a changed picture is always fetched fresh
const pics=['','t/'].flatMap(d=>readdirSync('static/art/'+d).filter(f=>f.endsWith('.webp')).sort().map(f=>'art/'+d+f)),h=createHash('sha1');for(const f of pics)h.update(rd('static/'+f));const v=h.digest('hex').slice(0,8);
const out=page.replaceAll('@@ART@@',v);
mkdirSync('public',{recursive:true});writeFileSync('public/index.html',out);cpSync('static','public',{recursive:true});writeFileSync('public/art/list.json',JSON.stringify(pics.map(f=>f+'?v='+v)));
console.log('index.html',page.length);

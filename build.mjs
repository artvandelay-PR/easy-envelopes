// Puts the pieces in src/ together into one self-contained page: public/index.html
import {readFileSync as rd,writeFileSync,mkdirSync,cpSync} from 'node:fs';
const t=n=>rd('src/'+n,'utf8');
const fonts=t('fonts.css').replace(/@@(font\d\.woff)@@/g,(_,n)=>rd('src/'+n).toString('base64'));
const parts={'fonts.css':fonts,app:t('app1.js')+t('app2.js')+t('app3.js')};
const page=t('page.html').replace(/@@([\w.]+)@@/g,(_,n)=>parts[n]??t(n));
mkdirSync('public',{recursive:true});writeFileSync('public/index.html',page);cpSync('static','public',{recursive:true});
console.log('index.html',page.length);

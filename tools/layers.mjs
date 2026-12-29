// writes layer SVGs for each drawing: colour only, ink on white, ink on black
import {readFileSync as rd,writeFileSync as wr,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const S='/home/claude/easy-envelopes/src/',files=['art.js','art2.js','art3.js','art4.js'].filter(f=>{try{rd(S+f);return 1}catch{return 0}});
const get=(ink,w=1.45)=>new Function(files.map(f=>rd(S+f,'utf8')).join('\n').replace("const INK='#2b2438'",`const INK='${ink}'`).replace(/w=2\.4\)/,`w=${w})`)+';return A')();
const only=process.argv.slice(2);mkdirSync('l',{recursive:true});
const V={c:get('none'),w:get('#ffffff'),k:get('#000000')};const keys=Object.keys(V.c).filter(k=>!only.length||only.includes(k));
const svg=(b,ink)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -10 124 124" width="960" height="960"><g stroke="${ink}" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round">${b}</g></svg>`;
for(const k of keys)for(const v of 'cwk'){wr(`l/${k}.${v}.svg`,svg(V[v][k][2],{c:'none',w:'#ffffff',k:'#000000'}[v]));execFileSync('rsvg-convert',['-o',`l/${k}.${v}.png`,`l/${k}.${v}.svg`])}
console.log(keys.length);wr('keys.json',JSON.stringify(Object.keys(V.c)));

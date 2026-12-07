// Usage: PASSCODE=... node build.mjs <srcDir> <outDir>
// Bundles index.html + geo.js + data.js into one page, encrypts it (PBKDF2-SHA256 + AES-256-GCM),
// and writes outDir/index.html (passcode screen) + outDir/map.bin (encrypted map).
import fs from 'fs'; import path from 'path'; import {webcrypto as c} from 'crypto';
const [src,out]=process.argv.slice(2); const pass=process.env.PASSCODE;
if(!pass||!src||!out){console.error('need PASSCODE, src, out');process.exit(1);}
let html=fs.readFileSync(path.join(src,'index.html'),'utf8');
for(const f of ['geo.js','data.js']){
  const js=fs.readFileSync(path.join(src,f),'utf8').replace(/<\/script/gi,'<\\/script');
  const tag=`<script src="${f}"></script>`; if(!html.includes(tag)) throw new Error('missing '+tag);
  html=html.replace(tag,()=>'<script>'+js+'</script>');
}
const ITER=600000, salt=c.getRandomValues(new Uint8Array(16)), iv=c.getRandomValues(new Uint8Array(12));
const base=await c.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
const key=await c.subtle.deriveKey({name:'PBKDF2',salt,iterations:ITER,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt']);
const ct=new Uint8Array(await c.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(html)));
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'map.bin'),Buffer.concat([salt,iv,ct]));
const ver=Date.now().toString(36);
const gate=fs.readFileSync(new URL('./gate.html',import.meta.url),'utf8').replace('__ITER__',ITER).replace('__VER__',ver);
fs.writeFileSync(path.join(out,'index.html'),gate);
console.log('ok',html.length,'bytes ->',ct.length);

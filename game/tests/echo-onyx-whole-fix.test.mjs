import fs from 'node:fs'; import crypto from 'node:crypto';
const reg=JSON.parse(fs.readFileSync(new URL('../data/echo-onyx-whole-fix-20261226.json',import.meta.url)));
for(const k of ['echo','onyx']){const p=new URL('../assets/portraits/bf-'+k+'-alt-old.png',import.meta.url);const h=crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');if(h!==reg[k].oldCardSha256)throw new Error(k+' old card drift');}
console.log('echo-onyx-whole-fix PASS oldCards=2 dynamicCleanClaimed=0');

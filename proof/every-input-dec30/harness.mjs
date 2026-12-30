// Every-input in-engine proof harness — Western Heart (2026-12-30)
// Drives the REAL game (headed Chromium under Xvfb, WebGL) with real key events,
// captures moving frames per input, measures frame change, writes per-fighter verdict.
// Keys (game/index.html how-to): A/D move, W jump, S crouch, 1/2/3/4 = LP/RP/LK/RK.
// Usage: xvfb-run node harness.mjs --url https://mhvnsnt.github.io/western-heart/game/ \
//   --fighter retsu --inputs inputs.json --out out/retsu [--chrome /opt/meta-chromium/chrome]
// inputs.json: ["1","2","f+2","d/f+1,2", ...]  (Tekken notation from moveset registry)
// A row PASSes only if frames during the move differ from idle baseline AND from each
// other (moving, not a frozen frame). Owner-eye verdict is separate and stays OWED.
import {spawn,execFileSync} from 'node:child_process'; import fs from 'node:fs'; import crypto from 'node:crypto';
const A=Object.fromEntries(process.argv.slice(2).reduce((a,v,i,s)=>v.startsWith('--')?[...a,[v.slice(2),s[i+1]]]:a,[]));
const url=A.url||'https://mhvnsnt.github.io/western-heart/game/', out=A.out||'out';
const inputs=JSON.parse(fs.readFileSync(A.inputs,'utf8')); fs.mkdirSync(out,{recursive:true});
const chrome=spawn(A.chrome||'chromium',['--no-sandbox','--use-gl=swiftshader','--remote-debugging-port=9223',
 '--window-size=1280,720','--autoplay-policy=no-user-gesture-required',url],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws; for(let i=0;i<60&&!ws;i++){try{const t=await(await fetch('http://127.0.0.1:9223/json')).json();
 const p=t.find(x=>x.type==='page'); if(p)ws=new WebSocket(p.webSocketDebuggerUrl);}catch{} await sleep(500);}
if(!ws){console.error('BLOCKER: headed Chromium/CDP never came up');process.exit(2);}
await new Promise(r=>ws.onopen=r); let id=0; const pend=new Map();
ws.onmessage=e=>{const m=JSON.parse(e.data); if(pend.has(m.id)){pend.get(m.id)(m.result);pend.delete(m.id);}};
const cdp=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}));});
await cdp('Page.enable'); await cdp('Runtime.enable'); await sleep(+(A.bootMs||12000));
const shot=async()=>Buffer.from((await cdp('Page.captureScreenshot',{format:'png'})).data,'base64');
const KEY={f:'KeyD',b:'KeyA',u:'KeyW',d:'KeyS','1':'Digit1','2':'Digit2','3':'Digit3','4':'Digit4'};
const key=async(code,type)=>cdp('Input.dispatchKeyEvent',{type,code,key:code.replace(/^(Key|Digit)/,'').toLowerCase(),windowsVirtualKeyCode:code.charCodeAt(code.length-1)});
async function playInput(notation){ // returns frame buffers sampled while move plays
  const frames=[]; const steps=notation.split(',').map(s=>s.trim());
  for(const step of steps){ const toks=step.replace(/~.*$/,'').split('+').flatMap(t=>t.split('/'));
    const codes=toks.map(t=>KEY[t.toLowerCase()]).filter(Boolean);
    if(!codes.length) return {frames,unparsed:step};
    for(const c of codes) await key(c,'keyDown');
    for(let i=0;i<4;i++){await sleep(90);frames.push(await shot());}
    for(const c of codes) await key(c,'keyUp'); await sleep(160); }
  return {frames};}
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const idle=await shot(); fs.writeFileSync(`${out}/idle.png`,idle);
const results=[];
for(const notation of inputs){
  const {frames,unparsed}=await playInput(notation);
  const hs=frames.map(hash); const moving=new Set(hs).size>1;
  const changed=hs.some(h=>h!==hash(idle));
  const pass=!!(moving&&changed&&!unparsed);
  frames.forEach((fr,i)=>fs.writeFileSync(`${out}/${notation.replace(/[^a-z0-9]+/gi,'_')}-${i}.png`,fr));
  results.push({notation,pass,moving,changed,unparsed:unparsed||null,frames:frames.length});
  await sleep(350); // let fighter return to stance
}
try{execFileSync('ffmpeg',['-y','-framerate','6','-pattern_type','glob','-i',`${out}/*.png`,
 '-c:v','libx264','-pix_fmt','yuv420p',`${out}/proof.mp4`],{stdio:'ignore'});}catch{}
const verdict={fighter:A.fighter||null,url,label:'IN-ENGINE (headed Chromium, real key events)',
 inputs:inputs.length,pass:results.filter(r=>r.pass).length,
 fail:results.filter(r=>!r.pass).length,owner_eye:'OWED (separate from proof-pass)',results,
 signed:'— Muse Cape'};
fs.writeFileSync(`${out}/verdict.json`,JSON.stringify(verdict,null,1));
console.log(`${verdict.fighter} proof-pass ${verdict.pass}/${verdict.inputs} owner-eye OWED`);
chrome.kill();

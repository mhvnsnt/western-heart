const { spawn } = require('child_process');
const fs = require('fs');
async function launch(port=9333, w=1280, h=720){
  const proc = spawn('/home/hatch/workspace/.tools/chrome/chrome-headless-shell-linux64/chrome-headless-shell',
    ['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader',
     '--autoplay-policy=no-user-gesture-required',`--remote-debugging-port=${port}`,`--window-size=${w},${h}`,
     '--user-data-dir=/home/hatch/workspace/wh100-proof-frames/chrome-profile','about:blank'], {stdio:['ignore','pipe','pipe']});
  proc.stderr.on('data',d=>{const s=String(d); if(/error|Error/.test(s)) process.stderr.write(s.slice(0,300));});
  let targets;
  for(let i=0;i<50;i++){ try{ targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); break;}catch(e){ await new Promise(r=>setTimeout(r,200)); } }
  const ws = new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.onopen=r);
  let id=0; const pending=new Map(); const handlers=[];
  ws.onmessage = ev => { const m=JSON.parse(ev.data);
    if(m.id && pending.has(m.id)){ const {res,rej}=pending.get(m.id); pending.delete(m.id); m.error?rej(new Error(JSON.stringify(m.error))):res(m.result); }
    else handlers.forEach(h=>h(m)); };
  const send=(method,params={})=>new Promise((res,rej)=>{ const i=++id; pending.set(i,{res,rej}); ws.send(JSON.stringify({id:i,method,params})); });
  return { proc, send, on:h=>handlers.push(h),
    eval: async (expr)=>{ const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});
      if(r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0,500)); return r.result.value; },
    shot: async (path)=>{ const r=await send('Page.captureScreenshot',{format:'png'}); fs.writeFileSync(path,Buffer.from(r.data,'base64')); } };
}
module.exports={launch};

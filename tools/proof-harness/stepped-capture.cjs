/* Deterministic stepped match capture (2026-12-21 proof route).
   See proof/playable-match-smooth-20261221.md. Requires mirror.cjs
   running on :8899 and chrome-headless-shell; virtual time via
   vtime.js; capture-only render patch (no bloom/shadows). */
const {launch}=require('./cdp.cjs'); const fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await launch(9339,854,480);
 await c.send('Page.enable'); await c.send('Runtime.enable');
 await c.send('Page.addScriptToEvaluateOnNewDocument',{source:fs.readFileSync(require('path').join(__dirname,'vtime.js'),'utf8')});
 c.on(m=>{ if(m.method==='Runtime.consoleAPICalled'){const t=m.params.args.map(a=>a.value||a.description||'').join(' '); if(/Fighter|voice|stage loaded/i.test(t)) console.log('[console]',t.slice(0,160));} });
 const state=()=>c.eval(`(()=>{const g=window.__game;return {vnow:window.__vnow(),round:g&&g.round,rs:g&&g.roundState,wins:g&&g.wins,timer:g&&Math.round(g.timer),p1hp:g&&g.p1&&Math.round(g.p1.hp),p2hp:g&&g.p2&&Math.round(g.p2.hp),p1x:g&&g.p1&&g.p1.root&&+g.p1.root.position.x.toFixed(2),p2x:g&&g.p2&&g.p2.root&&+g.p2.root.position.x.toFixed(2),voice:window.__voiceLog}})()`).catch(e=>({err:String(e).slice(0,120)}));
 await c.send('Page.navigate',{url:'http://127.0.0.1:8899/game/?demo=1'});
 for(let i=0;i<60;i++){ await sleep(2000); await c.eval(`window.__step(50)`).catch(()=>{});
   const ok=await c.eval(`!!window.__game`).catch(()=>false); if(ok) break; }
 console.log('menu ready');
 await c.eval(`(()=>{const a=window.__game.arena; a.renderer.shadowMap.enabled=false;
   a.scene.traverse(o=>{if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true);} o.castShadow=false; o.receiveShadow=false;});
   a.render=()=>a.renderer.render(a.scene,a.camera); return 'patched';})()`);
 await c.eval(`window.__startFight('pantera','yukihyo',{stage:'shrine'})`);
 const t0=Date.now(); let s;
 for(let i=0;i<120;i++){ await sleep(2000); await c.eval(`window.__step(100)`).catch(()=>{}); s=await state();
   if(i%5===0) console.log(((Date.now()-t0)/1000).toFixed(0),JSON.stringify({...s,voice:s.voice&&s.voice.length}));
   if(s.rs==='intro'||s.rs==='fight') break; }
 console.log('reached',JSON.stringify(s));
 for(let f=0;f<60;f++){ const a=Date.now(); await c.eval(`window.__step(66)`);
   const r=await c.send('Page.captureScreenshot',{format:'jpeg',quality:75});
   fs.writeFileSync(`stepped-${String(f).padStart(4,'0')}.jpg`,Buffer.from(r.data,'base64'));
   if(f%10===0) console.log('frame',f,'ms',Date.now()-a,JSON.stringify(await state())); }
 console.log('done',JSON.stringify(await state()));
 c.proc.kill(); process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});

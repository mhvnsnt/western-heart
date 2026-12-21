// Western Heart wrestling proof via raw CDP (2026-12-21).
// Puppeteer's frame tracking detaches when the game reloads itself
// (fight-load recovery); raw CDP Runtime.evaluate survives reloads.
import { spawn } from 'child_process';
import fs from 'fs';
import http from 'http';
import path from 'path';

const ROOT = path.resolve(process.argv[2]);
const OUT = path.resolve(process.argv[3]);
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.json':'application/json', '.png':'image/png', '.jpg':'image/jpeg', '.wav':'audio/wav', '.mp3':'audio/mpeg', '.glb':'model/gltf-binary', '.svg':'image/svg+xml', '.webmanifest':'application/manifest+json' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  fs.readFile(p, (e, d) => {
    if (e) { res.writeHead(404); res.end('nf'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
    res.end(d);
  });
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const dbgPort = 19337;
const chrome = spawn(process.env.CHROME || '/home/hatch/workspace/.tools/chrome/chrome-headless-shell-linux64/chrome-headless-shell', [
  '--no-sandbox', '--disable-dev-shm-usage', '--no-zygote', '--disable-background-networking',
  '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
  '--autoplay-policy=no-user-gesture-required', '--window-size=640,360',
  `--remote-debugging-port=${dbgPort}`, '--remote-debugging-address=127.0.0.1', 'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe'] });
chrome.stderr.on('data', d => { const t = String(d); if (/error|crash/i.test(t)) console.log('CHROME', t.slice(0, 200)); });

const wait = ms => new Promise(r => setTimeout(r, ms));
let wsUrl = null;
for (let i = 0; i < 60 && !wsUrl; i++) {
  try {
    const r = await fetch(`http://127.0.0.1:${dbgPort}/json/list`);
    const list = await r.json();
    const page = list.find(t => t.type === 'page');
    if (page) wsUrl = page.webSocketDebuggerUrl;
  } catch {}
  if (!wsUrl) await wait(1000);
}
if (!wsUrl) { console.log('NO CDP TARGET'); process.exit(2); }
const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let seq = 0;
const pending = new Map();
const logs = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
  if (m.method === 'Runtime.consoleAPICalled') {
    const t = `[${m.params.type}] ` + (m.params.args || []).map(a => a.value ?? a.description ?? '').join(' ');
    logs.push(t);
    if (/fight load failed|startMatch failed|Could not load|WH-T3|show:hud|stage loaded/.test(t)) console.log('PAGE', t.slice(0, 400));
  }
  if (m.method === 'Runtime.exceptionThrown') {
    const t = '[exception] ' + (m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text || '');
    logs.push(t); console.log('PAGE', t.slice(0, 400));
  }
};
const send = (method, params = {}, timeoutMs = 120000) => new Promise(res => {
  const id = ++seq; pending.set(id, res);
  ws.send(JSON.stringify({ id, method, params }));
  setTimeout(() => { if (pending.has(id)) { pending.delete(id); res({ timeout: true }); } }, timeoutMs);
});
const ev = async (expr) => {
  const m = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (m.timeout) return { __timeout: true };
  const r = m.result?.result;
  if (m.result?.exceptionDetails) return { __error: m.result.exceptionDetails.exception?.description || 'eval error' };
  return r?.value;
};
await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');
await send('Network.setBlockedURLs', { urls: ['*workers.dev*', '*jsdelivr.net*'] });
await send('ServiceWorker.disable').catch(() => {});
await send('Page.navigate', { url: `http://127.0.0.1:${port}/game/index.html?demo=1&wrestling=1` });

const waitFor = async (expr, timeout, label) => {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    const v = await ev(expr).catch(() => false);
    if (v === true) { console.log('READY', label); return true; }
    await wait(2000);
  }
  console.log('TIMEOUT', label);
  return false;
};
let frame = 0;
const shot = async (label) => {
  const m = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  if (!m.result?.data) console.log('SHOTFAIL', label, JSON.stringify(m).slice(0,300));
  if (m.result?.data) fs.writeFileSync(path.join(OUT, `f${String(frame++).padStart(3, '0')}-${label}.png`), Buffer.from(m.result.data, 'base64'));
  const st = await ev(`(() => { const g=window.__game; if(!g||!g.p1) return null; return {
    round:g.roundState, rules:g.wrestlingRules, wstate:g.wrestling&&g.wrestling.state,
    count:g.wrestling&&g.wrestling.count, result:g.wrestling&&g.wrestling.result,
    p1:{st:g.p1.state,hp:Math.round(g.p1.hp),x:+g.p1.root.position.x.toFixed(2)},
    p2:{st:g.p2.state,hp:Math.round(g.p2.hp),x:+g.p2.root.position.x.toFixed(2)},
    banner:document.getElementById('round-banner')?.textContent,
    note:document.getElementById('hud-note')?.textContent,
    events:g.wrestling?g.wrestling.events.map(e=>e.type+(e.count?':'+e.count:'')):[] }; })()`);
  console.log('SHOT', label, JSON.stringify(st));
  return st;
};

await waitFor('!!window.__modes', 420000, '__modes');
await ev(`window.__modes.startMode('arcade')`);
await wait(2000);
await ev(`window.__modes.startFight('tou','kai',{mode:'arcade',_safe:true})`);
await waitFor(`!!(window.__game && window.__game.p1 && window.__game.roundState==='fight')`, 420000, 'fight');
await ev(`(() => { const g=window.__game; g.ai={update(){}}; g.ai1={update(){}};
  g.wins={p1:0,p2:0}; g.round=1; g._startRound(); })()`);
await waitFor(`window.__game.roundState==='fight'`, 120000, 'fight-reset');
await ev(`(() => { const g=window.__game; g.ai={update(){}}; g.ai1={update(){}};
  g.roundTime=0; g.timer=Infinity; g._roundWallElapsed=0; })()`);
await wait(1000);
await shot('fight-start');

async function scenario(label, setup, doneExpr, maxMs) {
  await ev(`(() => { const g=window.__game; g.roundTime=0; g.timer=Infinity; g._roundWallElapsed=0; })()`);
  await ev(setup);
  await ev(`(() => { const g=window.__game; g._downT.p2=2; g._downT.p1=2; })()`);
  const t0 = Date.now(); let i = 0;
  while (Date.now() - t0 < maxMs) {
    // Drive 1 sim-second of the real match flow per beat (rAF is
    // starved on this shared VM; _update is the game's own tick).
    await ev(`(() => { const g=window.__game; for(let i=0;i<60;i++) g._update(1/120); })()`);
    await wait(300);
    await shot(`${label}-${i++}`);
    if (await ev(doneExpr) === true) break;
  }
  await shot(`${label}-end`);
}

await scenario('submission', `(() => { const g=window.__game;
  g.p1.hp=g.p1.maxHp; g.p2.hp=g.p2.maxHp*0.85;
  g.p1.root.position.x=0; g.p2.root.position.x=1;
  g.p1.state='idle'; g.p2.state='down'; })()`,
  `window.__game.wrestling.events.some(e=>e.type==='tapOut')`, 300000);

await ev(`(() => { const g=window.__game; g.wins={p1:0,p2:0}; g.round=1; g._startRound(); })()`);
await waitFor(`window.__game.roundState==='fight'`, 60000, 'round2');
await ev(`(() => { const g=window.__game; g.ai={update(){}}; g.ai1={update(){}}; })()`);
await shot('round2-fight');

await scenario('ropebreak', `(() => { const g=window.__game; const ropeX=g.wrestling.ropeX;
  g.p2.hp=g.p2.maxHp*0.2;
  g.p1.root.position.x=ropeX-1.4; g.p2.root.position.x=ropeX-0.4;
  g.p1.state='idle'; g.p2.state='down'; })()`,
  `window.__game.wrestling.result==='rope-break'`, 300000);

await wait(1800);
await scenario('pinfall', `(() => { const g=window.__game;
  g.p2.hp=g.p2.maxHp*0.08;
  g.p1.root.position.x=0; g.p2.root.position.x=1;
  g.p1.state='idle'; g.p2.state='down'; })()`,
  `window.__game.wrestling.events.some(e=>e.type==='pinfall')`, 300000);
await wait(1200);
await shot('final');

const summary = await ev(`(() => { const g=window.__game; return {
  wrestlingRules:g.wrestlingRules, roundState:g.roundState, wins:g.wins,
  events:g.wrestling.events.map(e=>({type:e.type,count:e.count,trigger:e.trigger,slot:e.slot})),
  banner:document.getElementById('round-banner')?.textContent }; })()`);
console.log('SUMMARY', JSON.stringify(summary, null, 1));
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 1));
fs.writeFileSync(path.join(OUT, 'console.log'), logs.join('\n'));
ws.close(); chrome.kill('SIGTERM'); server.close();
process.exit(0);

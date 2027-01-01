const http=require('http'), fs=require('fs'), path=require('path'), crypto=require('crypto');
const CACHE=require('path').join(__dirname,'.mirror-cache');
fs.mkdirSync(CACHE,{recursive:true});
const HOSTS={'/__remote/':'https://western-heart-assets.mhvnsnt.workers.dev/','/__jsd/':'https://cdn.jsdelivr.net/'};
function rewrite(buf,ct){
  if(!/text|javascript|json|html|css/.test(ct||'')) return buf;
  let s=buf.toString('utf8');
  s=s.split('https://western-heart-assets.mhvnsnt.workers.dev').join('http://127.0.0.1:8899/__remote');
  s=s.split('https://cdn.jsdelivr.net').join('http://127.0.0.1:8899/__jsd');
  s=s.split('https://western-heart.pages.dev').join('http://127.0.0.1:8899');
  return Buffer.from(s);
}
const server=http.createServer(async(req,res)=>{
  try{
    let url=req.url; let upstream=null;
    for(const [p,h] of Object.entries(HOSTS)) if(url.startsWith(p)){ upstream=h+url.slice(p.length); break; }
    if(!upstream) upstream='https://western-heart.pages.dev'+url;
    const key=crypto.createHash('sha256').update(upstream).digest('hex');
    const cf=path.join(CACHE,key), mf=cf+'.meta';
    if(fs.existsSync(cf)&&fs.existsSync(mf)){
      const meta=JSON.parse(fs.readFileSync(mf,'utf8'));
      res.writeHead(meta.status,{'content-type':meta.ct,'access-control-allow-origin':'*','cache-control':'public,max-age=86400'});
      return res.end(rewrite(fs.readFileSync(cf),meta.ct));
    }
    const r=await fetch(upstream,{headers:{'user-agent':'wh-proof-mirror'}});
    const buf=Buffer.from(await r.arrayBuffer());
    const ct=r.headers.get('content-type')||'application/octet-stream';
    if(r.status===200){ fs.writeFileSync(cf,buf); fs.writeFileSync(mf,JSON.stringify({status:r.status,ct,url:upstream})); }
    console.log(r.status,(buf.length/1024).toFixed(0)+'KB',upstream.slice(0,130));
    res.writeHead(r.status,{'content-type':ct,'access-control-allow-origin':'*','cache-control':'public,max-age=86400'});
    res.end(rewrite(buf,ct));
  }catch(e){ console.log('ERR',req.url,e.message); res.writeHead(502); res.end('mirror error'); }
});
server.listen(8899,'127.0.0.1',()=>console.log('mirror on 8899'));

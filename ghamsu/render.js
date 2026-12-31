const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const [,,out,list,workers='1']=process.argv;const base=__dirname;fs.mkdirSync(path.join(process.env.WORK||base,out),{recursive:true});
let fr=list.includes('-')?(()=>{const[a,b]=list.split('-').map(Number);return Array.from({length:b-a},(_,i)=>a+i)})():list.split(',').map(Number);
fr=fr.filter(n=>!fs.existsSync(path.join(process.env.WORK||base,out,String(n).padStart(5,'0')+'.jpg')));
const ty={'.js':'text/javascript','.html':'text/html','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{if(q.method=='POST'){const c=[];q.on('data',d=>c.push(d));q.on('end',()=>{const f=path.join(process.env.WORK||base,out,q.url.split('/').pop().padStart(5,'0')+'.jpg');fs.writeFileSync(f+'.t',Buffer.concat(c));fs.renameSync(f+'.t',f);r.end('ok')});return}
 const u=q.url=='/'?'/index.html':q.url;const p=/^\/(fgr|pha)\//.test(u)?(process.env.WORK||base)+u:base+'/web'+u;fs.readFile(p,(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',ty[path.extname(p)]||'application/octet-stream');r.end(d)})}).listen(0,'127.0.0.1',async()=>{
 const port=srv.address().port,t0=Date.now();let done=0;
 await Promise.all(Array.from({length:+workers},async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('console',m=>m.type()!='log'&&console.log(m.text().slice(0,600)));p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto(`http://127.0.0.1:${port}/`);await p.evaluate(()=>init());while(fr.length){const n=fr.shift();await p.evaluate(n=>frame(n),n);if(++done%50==0)console.log(done,((Date.now()-t0)/done|0)+'ms/f')}await b.close()}));
 console.log('done',done,((Date.now()-t0)/Math.max(1,done)|0)+'ms/f');srv.close();process.exit()});

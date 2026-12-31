// node render.js <hd frames dir> <alpha dir> <out dir> <a-b | n,n,n> [workers]
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const [,,hd,al,out,list,workers='1']=process.argv;fs.mkdirSync(out,{recursive:true});const nm=n=>path.join(out,String(n).padStart(5,'0')+'.jpg');
let fr=list.includes('-')?(()=>{const[a,b]=list.split('-').map(Number);return Array.from({length:b-a},(_,i)=>a+i)})():list.split(',').map(Number);fr=fr.filter(n=>!fs.existsSync(nm(n)));
const ty={'.js':'text/javascript','.html':'text/html','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{if(q.method=='POST'){const c=[];q.on('data',d=>c.push(d));q.on('end',()=>{const f=nm(+q.url.split('/').pop());fs.writeFileSync(f+'.t',Buffer.concat(c));fs.renameSync(f+'.t',f);r.end('ok')});return}
 const u=q.url=='/'?'/index.html':q.url,b=path.basename(u),p=u.startsWith('/hd/')?path.join(hd,b):u.startsWith('/al/')?path.join(al,b):path.join(__dirname,'web',b);fs.readFile(p,(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',ty[path.extname(p)]||'application/octet-stream');r.end(d)})}).listen(0,'127.0.0.1',async()=>{
 const t0=Date.now();let done=0,bad=0;const N=fr.length,W=+workers,Q=Array.from({length:W},(_,i)=>fr.slice(Math.floor(i*N/W),Math.floor((i+1)*N/W)));
 await Promise.all(Q.map(async q=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:640,height:360}});p.on('console',m=>['error','warning'].includes(m.type())&&!/GPU stall|swiftshader|GL Driver/i.test(m.text())&&console.log(m.text().slice(0,500)));p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/`);await p.evaluate(()=>init());
  while(q.length||Q.some(x=>x.length>12)){let n;if(q.length)n=q.shift();else{const m=Q.reduce((a,x)=>x.length>a.length?x:a);q.push(...m.splice(m.length>>1));continue}
   try{await p.evaluate(n=>frame(n),n)}catch(e){bad++;console.log('frame',n,e.message.slice(0,400))}if(++done%200==0)console.log(done+'/'+N,((Date.now()-t0)/done|0)+'ms/f')}await b.close()}));
 console.log('done',done,'failed',bad,((Date.now()-t0)/Math.max(1,done)|0)+'ms/f');srv.close();process.exit(bad?1:0)});

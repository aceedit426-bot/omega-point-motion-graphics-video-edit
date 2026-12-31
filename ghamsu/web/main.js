const cv=document.getElementById('c'),X=cv.getContext('2d',{willReadFrequently:false});setG(X);
const NF=2519,F0=188,F1=2392; // frames that contain the speaker
// [start, end, name, camera scale from/to, x from/to, y drop, outline, print shadow]
const S=[
[0,6.1,'intro'],
[6.1,14,'greet',1.03,1.12,0,-20,40,C.white,C.deep],
[14,21.6,'sixty',1.14,1.04,40,0,60,C.cream,C.red],
[21.6,28.4,'celebrate',1.03,1.09,0,20,120,C.white,C.wine],
[28.4,34.2,'heritage',1.12,1.05,-30,0,170,C.white,C.dgold],
[34.2,40.1,'star',1.05,1.18,0,0,170,C.lgold,C.navy],
[40.1,46,'fact',1.1,1.03,-40,10,190,C.blue,C.gold],
[46,51.2,'manger',1.06,1.12,0,0,190,C.lgold,C.navy],
[51.2,56.2,'unity',1.12,1.04,20,-10,110,C.white,C.blue],
[56.2,61.2,'year',1.05,1.14,0,0,130,C.white,C.deep],
[61.2,64.4,'family',1.02,1.07,0,0,200,C.cream,C.wine],
[64.4,69.35,'brand',1.02,1.08,0,0,235,C.white,C.gold],
[69.35,74.8,'xmas',1.1,1.04,0,0,130,C.white,C.dgreen],
[74.8,79.75,'newyear',1.04,1.16,0,0,170,C.lgold,C.red],
[79.75,84,'outro']];
const HIT=[6.5,14.35,16.6,18.9,22.25,24.05,29.0,31.4,34.75,36.2,37.55,40.9,43.2,46.5,49,51.6,53.8,57.3,58.6,61.45,62.4,63.5,66.0,66.75,67.95,70.4,72.1,72.65,73.25,73.85,76.2,77.05,77.5,78.25,79.2];
const CARDS=[];{let c=[];for(const w of [...WORDS,null]){if(w)c.push(w);else if(c.length){CARDS.push({w:c,a:c[0][0],b:c[c.length-1][1]});c=[]}}CARDS.forEach((c,i)=>c.out=Math.min(c.b+.75,CARDS[i+1]?CARDS[i+1].a-.02:99))}
let ENV,HEAD,IM={},pc,px,sc,sx2,vig,grain=[],kente,knit;
const img=s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>j(Error(s));i.src=s});
async function init(){
 for(const[n,u,d]of[['Arch','Archivo.ttf',{weight:'100 900',stretch:'62% 125%'}],['Frau','fraunces-latin-full-normal.woff2',{weight:'100 900'}],['FrauI','fraunces-latin-full-italic.woff2',{weight:'100 900'}]]){const f=new FontFace(n,`url(assets/${u})`,d);document.fonts.add(await f.load())}
 ENV=await(await fetch('assets/env.json')).json();HEAD=await(await fetch('assets/head.json')).json();
 for(const n of['ghamsu','methodist','pcb'])IM[n]=await img(`assets/${n}.png`);
 [pc,px]=sheet(720,1280);[sc,sx2]=sheet(720,1280);
 {const[c,q]=sheet(W,H);const d=q.createRadialGradient(540,900,620,540,960,1330);d.addColorStop(0,'#0000');d.addColorStop(1,'#000a');q.fillStyle=d;q.fillRect(0,0,W,H);vig=c}
 for(let k=0;k<4;k++){const[c,q]=sheet(540,960);const d=q.createImageData(540,960);for(let i=0;i<540*960;i++){const v=rnd(i*1.37+k*9173)*255;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=17}q.putImageData(d,0,0);grain.push(c)}
 {const[c,q]=sheet(240,240);setG(q);const o=[C.gold,C.red,C.blue,C.green,C.ink,C.cream];
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*60,y=j*60,m=(i*2+j*3+(i*j))%4;rect(x,y,60,60,o[m]);if((i+j)%2)for(let k=0;k<4;k++)rect(x,y+6+k*15,60,6,o[(m+1+k%2*2)%6]);else{for(let k=0;k<3;k++)rect(x+8+k*18,y,7,60,o[(m+2)%6]);poly([[x+30,y+8],[x+52,y+30],[x+30,y+52],[x+8,y+30]],o[(m+4)%6]);poly([[x+30,y+20],[x+40,y+30],[x+30,y+40],[x+20,y+30]],o[(m+1)%6])}rect(x,y,60,3,'#0004');rect(x,y,3,60,'#0004')}
  setG(X);kente=X.createPattern(c,'repeat')}
 {const[c,q]=sheet(120,96);q.fillStyle='#b81826';q.fillRect(0,0,120,96);q.strokeStyle='#d02a37';q.lineWidth=6;q.lineCap='round';for(let y=-16;y<112;y+=16)for(let x=0;x<120;x+=20){q.beginPath();q.moveTo(x+2,y);q.lineTo(x+10,y+10);q.lineTo(x+18,y);q.stroke()}knit=X.createPattern(c,'repeat')}
}
// ---------- type ----------
const font=(f,s,w=900,st='')=>{g.font=`${w} ${s}px ${f}`;g.fontStretch=st||'normal'};
function T(s,x,y,size,o={}){font(o.f||'Arch',size,o.w||900,o.st);g.textAlign=o.al||'center';g.textBaseline='alphabetic';g.lineJoin='round';
 if(o.dx){g.fillStyle=o.sh||C.navy;for(let i=o.dx;i>0;i-=3)g.fillText(s,x+i,y+i)}
 if(o.sw){g.strokeStyle=o.sc||C.navy;g.lineWidth=o.sw;g.strokeText(s,x,y)}
 if(o.fill!==null){g.fillStyle=o.fill||C.white;g.fillText(s,x,y)}}
// letters enter one by one: drop | flip | wave
function TL(s,x,y,size,t,o={}){font(o.f||'Arch',size,o.w||900,o.st);let tw=g.measureText(s).width,k=o.max&&tw>o.max?o.max/tw:1;size*=k;tw*=k;font(o.f||'Arch',size,o.w||900,o.st);const out=o.out?1-ic(pr(t,o.out-.25,o.out)):1;if(out<=0)return;
 for(let i=0;i<s.length;i++){font(o.f||'Arch',size,o.w||900,o.st);const x0=g.measureText(s.slice(0,i)).width,w=g.measureText(s[i]).width,q=spring(t-i*(o.d||.045),2,7);if(t<i*(o.d||.045))continue;const m=o.m||'drop',e=1-q;
  at(x-tw/2+x0+w/2,y-size*.36+(m=='drop'?-e*size*1.6:0)+(m=='wave'?Math.sin(t*4-i*.55)*size*.07:0),m=='flip'?[q*out,out]:m=='wave'?q*out:out,m=='drop'?e*.5:0,()=>T(s[i],0,size*.36,size,{...o,al:'center'}))}}
function ribbon(s,x,y,w,t,o={}){const q=spring(t,1.6,7);if(t<=0)return;const h=o.h||76,ww=w*q;at(x,y,1,o.r||0,()=>{for(const k of[-1,1])poly([[k*ww/2-k*40,14],[k*(ww/2+44),14],[k*(ww/2+18),14+h/2],[k*(ww/2+44),14+h],[k*ww/2-k*40,14+h]],o.d||C.deep);rect(-ww/2,0,ww,h,o.c||C.blue);rect(-ww/2,6,ww,3,'#fff8');rect(-ww/2,h-9,ww,3,'#fff8');
  if(t>.12){g.save();g.beginPath();g.rect(-ww/2,0,ww,h);g.clip();font('Arch',h*.52,800,'expanded');const m=g.measureText(s).width,sz=h*.52*Math.min(1,(w-50)/m);T(s,0,h*.5+sz*.36,sz,{w:800,st:'expanded',fill:o.t||C.white});g.restore()}})}
// ---------- 3D logo coin ----------
function coin(n,x,y,r,ang,o={}){const c=Math.cos(ang),s=Math.sin(ang),a=Math.max(.02,Math.abs(c)),th=r*.13*s,e=n=='ghamsu'?['#1b1e9c','#3a3fd0']:['#a86f12','#f7cf63'];if(r<2)return;
 if(o.rays)at(x,y,o.rays,0,()=>{for(let i=0;i<18;i++){g.save();g.rotate(i*TAU/18+(o.t||0)*.35);poly([[-r*.09,-r*.9],[r*.09,-r*.9],[r*.2,-r*(1.55+.12*Math.sin((o.t||0)*5+i*2))],[-r*.2,-r*(1.55+.12*Math.sin((o.t||0)*5+i*2))]],i%2?C.gold+'aa':C.cream+'88');g.restore()}glow(0,0,r*1.7,'#ffdc7a',.7)});
 ell(x+16,y+22,r*a+4,r+4,'#0004');for(let i=10;i>=0;i--)ell(x-th*i/10*Math.sign(c||1),y,r*a,r,i%2?e[0]:e[1]);
 g.save();g.beginPath();g.ellipse(x,y,r*a,r,0,0,TAU);g.clip();g.drawImage(IM[n],x-r*a,y-r,2*r*a,2*r);const u=((o.t||0)*.55)%1.6;g.globalAlpha=.55;poly([[x-r*2+u*r*3.2,y+r],[x-r*1.6+u*r*3.2,y+r],[x-r*.9+u*r*3.2,y-r],[x-r*1.3+u*r*3.2,y-r]],'#fff');g.restore();
 g.beginPath();g.ellipse(x,y,r*a,r,0,0,TAU);g.strokeStyle=e[1];g.lineWidth=5;g.stroke()}
const spin=(t,n=3)=>(1-oe(pr(t,0,1.15)))*TAU*n*.5+Math.sin(Math.max(0,t-1)*1.6)*.3;
// ---------- backgrounds ----------
const rays=(cx,cy,a,b,t,n=16)=>{g.fillStyle=a;g.fillRect(0,0,W,H);for(let i=0;i<n;i++){const q=i*TAU/n+t*.09;poly([[cx,cy],[cx+2300*Math.cos(q),cy+2300*Math.sin(q)],[cx+2300*Math.cos(q+Math.PI/n),cy+2300*Math.sin(q+Math.PI/n)]],b)}};
const grad=(...c)=>{const d=g.createLinearGradient(0,0,0,H);c.forEach((k,i)=>d.addColorStop(i/(c.length-1),k));g.fillStyle=d;g.fillRect(0,0,W,H)};
const hills=(c1,c2,y,t)=>{for(const[k,c,f,a]of[[0,c1,.0041,70],[1,c2,.0056,55]]){g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=30)g.lineTo(x,y+k*110+a*Math.sin(x*f+k*2+t*.05));g.lineTo(W,H);g.fillStyle=c;g.fill()}};
const stars=(t,n=90,h=1100)=>{for(let i=0;i<n;i++){const s=(.4+.6*Math.abs(Math.sin(t*(1+rnd(i+9)*2)+i)))*(2+rnd(i+5)*4);circ(rnd(i)*W,rnd(i+400)*h,s,i%5?C.cream:C.lgold)}};
const kstrip=(x,y,w,h,ox=0,oy=0,s=1)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x+ox,y+oy);g.scale(s,s);g.fillStyle=kente;g.fillRect(-ox/s-300,-oy/s-300,w/s+600,h/s+600);g.restore()};
const snow=(t,n,big)=>{for(let i=0;i<n;i++){const z=.35+rnd(i+70)*.9,y=((rnd(i)*2200+t*(110+170*z))%2150)-100,x=rnd(i+30)*W+Math.sin(t*1.2+i)*45*z;if(big&&i%5==0)at(x,y,.42*z,t*.8+i,()=>A.flake());else circ(x,y,7*z,'#ffffffdd')}};
const conf=(t,n,a=0)=>{const col=[C.gold,C.red,C.sky,C.lgreen,C.cream];for(let i=0;i<n;i++){const v=260+rnd(i+3)*330,y=-60+((rnd(i)*2100+t*v)%2100),x=rnd(i+44)*W+Math.sin(t*2.4+i)*60;at(x,y,[1,Math.cos(t*(5+rnd(i)*6)+i)],t*3+i,()=>i%3?rect(-9,-15,18,30,col[i%5]):circ(0,0,11,col[i%5]))}};
const burst=(t,x,y,n,R,cols)=>{if(t<0||t>1.3)return;const q=oe(t/1.1);for(let i=0;i<n;i++){const a=i*TAU/n+rnd(i)*.3,r=R*q*(.55+.45*rnd(i+8));at(x+Math.cos(a)*r,y+Math.sin(a)*r+260*t*t,(1-t/1.3)*(.6+rnd(i+2)),t*6+i,()=>i%3?rect(-10,-10,20,20,cols[i%cols.length],4):fl(starP(5,22,9),cols[i%cols.length]))}};
const firework=(t,x,y,R,c)=>{if(t<0||t>1.7)return;if(t<.4){const u=t/.4;sk(`M${x} ${mix(H*.8,y,oc(u))+120*(1-u)} L${x} ${mix(H*.8,y,oc(u))}`,C.lgold,7);return}const u=(t-.4)/1.3,q=oe(u);glow(x,y,R*1.3*(1-u),c,.8*(1-u));for(let k=0;k<2;k++)for(let i=0;i<20;i++){const a=i*TAU/20+k*.15,r=R*q*(k?.58:1),l=R*.24*(1-u);const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r+130*u*u;sk(`M${px-Math.cos(a)*l} ${py-Math.sin(a)*l} L${px} ${py}`,k?C.cream:c,8*(1-u)+1)}};
const lights=(t,y,n=11)=>{sk(`M-20 ${y} Q270 ${y+95} 540 ${y+18} T1100 ${y}`,C.ink,5);for(let i=0;i<n;i++){const u=(i+.5)/n,x=u*W,yy=y+Math.sin(u*TAU)*0+58*Math.sin(Math.min(u,.5)*2*Math.PI)*(u<.5?1:0)+(u>=.5?-10*Math.sin((u-.5)*2*Math.PI):0)+16,c=[C.gold,C.red,C.lgreen,C.sky][i%4],on=(Math.floor(t*3)+i)%2;at(x,yy,1,Math.sin(t*2+i)*.15,()=>{if(on)glow(0,24,80,['#f2b632','#df202c','#36a26b','#4d8bf0'][i%4],.9);rect(-8,-6,16,14,C.ink,3);ell(0,26,14,22,on?c:c+'99')})}};
const bunting=(t,y)=>{sk(`M-20 ${y} Q540 ${y+120} 1100 ${y}`,C.cream,5);for(let i=0;i<11;i++){const u=(i+.5)/11,x=u*W,yy=y+120*2*u*(1-u);at(x,yy,1,Math.sin(t*3+i)*.1,()=>poly([[-40,0],[40,0],[0,82]],[C.red,C.gold,C.green][i%3]))}};
const frameK=(t,q=1)=>{const w=46*q;kstrip(0,0,w,H,0,-t*70%240,.6);kstrip(W-w,0,w,H,0,t*70%240,.6);rect(w,0,5,H*q,C.gold);rect(W-w-5,0,5,H*q,C.gold)};
const wob=(t,i,a=10)=>Math.sin(t*1.7+i*1.9)*a;
const item=(n,x,y,s,t,a,b,...arg)=>{const q=life(t,a,b);if(q)at(x,y+wob(t,x,8),q*s,(1-Math.min(1,q))*.8+wob(t,y,.03),()=>{A[n](...arg)})};
const kick=(s,x,y,t,c=C.red,tc=C.white)=>{if(t<=0)return;font('Arch',40,800,'expanded');const w=g.measureText(s).width+64,q=spring(t,1.9,7);at(x,y,[q,1],-.025,()=>{rect(-w/2+7,-35+7,w,70,C.navy+'88',35);rect(-w/2,-35,w,70,c,35);T(s,0,14.5,40,{w:800,st:'expanded',fill:tc})})};
// ---------- scenes: back = behind speaker, front = before speaker ----------
const Z={
intro:{bg(t){rays(540,820,C.wine,'#9d1627',t,20);snow(t,70,1)},
 front(t){for(const[x,y,s,i]of[[110,330,1,0],[960,250,1.2,1],[250,190,.8,2],[830,420,.75,3]])at(x,mix(-300,y,spring(t-.1-i*.12,1.1,4)),s,0,()=>A.ornament(t+i,[C.gold,C.blue,C.green,C.gold][i]));
  const q=spring(t-.15,1.2,4);at(540,760,q*.95,0,()=>{g.globalAlpha=.95;circ(0,0,430,C.cream);g.globalAlpha=1;circ(0,0,404,C.wine);A.wreath(t)});
  at(540,560,.55*spring(t-.35),0,()=>A.star(t));
  TL('SEASON’S',540,815,190,t-.7,{f:'Frau',fill:C.cream,dx:12,sh:C.navy,max:940,m:'drop'});TL('GREETINGS',540,985,190,t-1.0,{f:'Frau',fill:C.lgold,dx:12,sh:C.navy,max:960,m:'drop'});
  ribbon('FROM CONNEXIONAL EXECUTIVES',540,1085,820,t-1.9,{h:88});
  const a=t-2.5;if(a>0){coin('ghamsu',540,1450,215*Math.min(1.08,spring(a,1.6,6)),spin(a,4),{t,rays:spring(a-.2)})}
  for(const s of[0,1])at(s?1060:20,1900,1.35*spring(t-.5-s*.15),s?-Math.PI/2-.15:.1,()=>A.sprig(t));
  for(const i of[0,1])item('gift',i?880:205,1760,.95,t,1.2+i*.2,9,t,pr(t,3.2+i*.3,3.7+i*.3),i?C.blue:C.green,C.gold);burst(t-3.3,540,1450,34,620,[C.gold,C.cream,C.sky])}},
greet:{bg(t){rays(540,760,C.blue,'#1b55c4',t)},back(t,u,h){at(h.x,h.y+150,1.12*spring(u-.1,1.3,5),0,()=>A.wreath(t));lights(t,95);
   for(let i=0;i<8;i++)circ(540+470*Math.cos(i*TAU/8+t*.4),h.y+150+470*Math.sin(i*TAU/8+t*.4),12+5*Math.sin(t*4+i),i%2?C.gold:C.cream)},
 front(t,u){TL('MERRY CHRISTMAS',540,370,104,u-.7,{f:'Frau',fill:C.lgold,dx:9,max:960,m:'wave',out:7.7});
  item('bell',160,620,.72,u,1.6,7.6,t);item('ornament',935,620,1.25,u,1.9,7.6,t,C.red);item('candle',150,1010,.62,u,3.2,7.6,t);item('sprig',830,1060,.9,u,3.5,7.6,t);
  const q=oe(pr(u,2.2,2.9))*(1-ic(pr(u,7.2,7.6)));if(q>0){const x=mix(-1000,0,q);g.save();g.translate(x,0);rect(66,1392,880,164,'#0005',20);rect(54,1378,880,164,C.white,20);kstrip(54,1378,26,164,0,-t*60%240,.5);font('Arch',33,900);T('GHANA METHODIST STUDENTS’ UNION',276,1448,Math.min(36,33*640/g.measureText('GHANA METHODIST STUDENTS’ UNION').width),{w:900,al:'left',fill:C.blue});T('Connexional Executives',276,1508,42,{f:'FrauI',w:600,al:'left',fill:C.red});g.restore();coin('ghamsu',168+x,1460,96,spin(u-2.5,3),{t})}}},
sixty:{bg(t){rays(540,700,C.gold,'#f7c657',t,18)},back(t,u,h){const q=spring(u-.25,1.5,5);for(const[c,x]of[['6',215],['0',865]])at(x,560,q,(c=='6'?-1:1)*(.05+.03*Math.sin(t*2)),()=>{T(c,0,240,640,{f:'Frau',fill:C.blue,dx:18,sh:C.navy,sw:16,sc:C.white})});
   for(let k=0;k<3;k++){g.beginPath();g.arc(h.x,h.y+150,300+k*48+16*ENV[Math.min(2518,t*30|0)],-Math.PI/2,-Math.PI/2+TAU*oe(pr(u,.5+k*.2,1.7+k*.2)));g.strokeStyle=[C.red,C.white,C.blue][k];g.lineWidth=16;g.stroke()}bunting(t,60)},
 front(t,u){kick('60TH ANNIVERSARY',540,265,u-.6,C.red);item('drum',150,1130,.72,u,1.5,7.3,t);item('flagG',850,1110,.85,u,1.9,7.3,t);
  at(540,1510,life(u,2.4,7.3),-.02,()=>{for(let i=0;i<3;i++)rect(-430+i*8,-92+i*8,860,176,[C.navy,C.navy,C.blue][i],26);T('AMBASSADORS',0,-12,74,{fill:C.white,st:'expanded',w:900});T('in Unity & Love',0,58,66,{f:'FrauI',w:700,fill:C.lgold})});burst(u-.35,540,600,40,760,[C.red,C.blue,C.white,C.green]);conf(t,22)}},
celebrate:{bg(t){g.fillStyle=knit;g.fillRect(0,0,W,H);for(const y of[210,1130])for(let i=0;i<13;i++)at(i*90+((t*40)%90)-40,y,.55,0,()=>A.flake('#ffe9c9'))},back(t,u,h){TL('CELEBRATE',540,430,215,u-.45,{f:'Frau',fill:C.cream,dx:14,sh:'#5d0713',max:1010,m:'wave',d:.05});},
 front(t,u){lights(t,60);item('tree',165,890,.82,u,1,6.6,t,pr(u,1,2.4));item('bell',905,740,.75,u,1.5,6.6,t);item('gift',890,1130,.86,u,2.2,6.6,t,pr(u,3,3.5),C.blue,C.gold);item('candy',955,955,.55,u,2.7,6.6);item('note',120,560,.55,u,3,6.5);item('note',945,520,.5,u,3.3,6.5,C.cream);snow(t,26,1)}},
heritage:{bg(t){grad('#f6c24a','#f3a93a','#d9772f');rays2(t);hills('#b9581f','#8c3b17',1180,t)},back(t,u,h){const q=u-.35;if(q>0)coin('methodist',540,365,mix(900,268,oe(pr(q,0,.7))),spin(q,4),{t,rays:spring(q-.5)});item('church',150,1010,.86,u,.9,5.6,t,pr(u,.9,1.7));item('palm',950,1060,1.05,u,1.2,5.6,t)},
 front(t,u){ribbon('THE METHODIST CHURCH GHANA',540,1420,840,u-1.5,{h:92,c:C.blue});at(540,1590,life(u,2.2,5.6),0,()=>{T('“Your Kingdom Come”',0,0,74,{f:'FrauI',w:700,fill:C.cream,dx:6});});kick('SINCE 1835',205,130,u-2.8,C.red);for(let i=0;i<3;i++)at(((t*60+i*400)%1400)-150,560+i*70+wob(t,i,20),.24,0,()=>A.dove(t+i))}},
star:{bg(t){grad('#050f33','#0f2f80','#3b56b5');stars(t);hills('#0a1c52','#061238',1260,t)},back(t,u,h){const q=spring(u-.2,1.1,4);glow(540,330,620*q,'#ffdc7a',.75);g.save();g.globalAlpha=.32;poly([[500,330],[580,330],[1000,H],[80,H]],C.lgold);g.restore();at(540,330,1.12*q,0,()=>A.star(t));},
 front(t,u){item('dove',170,700,.62,u,1.8,5.6,t);item('candle',930,1010,.68,u,2.6,5.6,t);item('sprig',40,1080,.9,u,2.9,5.6,t);g.globalAlpha=1;for(let i=0;i<16;i++){const k=(t*.25+rnd(i))%1;glow(rnd(i+9)*W,H*(1-k),34,'#ffdc7a',Math.sin(k*Math.PI))}}},
fact:{bg(t){g.fillStyle=C.cream;g.fillRect(0,0,W,H);for(let i=0;i<14;i++)for(let j=0;j<24;j++)circ(i*84+(j%2)*42-20,j*84+((t*24)%168)-90,6+4*Math.sin(t*2+i+j),'#f2b63266');},back(t,u,h){const q=spring(u-.15,1.3,5);at(540,610,q,t*.12,()=>fl(starP(18,520,430),C.red));at(540,610,q,-t*.1,()=>fl(starP(18,430,370),C.gold))},
 front(t,u){item('bible',540,215,1.12,u,.35,5.6,t,pr(u,.5,1.3));item('candle',140,720,.68,u,1.2,5.6,t);item('dove',905,640,.62,u,1.7,5.6,t);item('heart',930,1010,1.15,u,2.3,5.6);item('house',160,1130,.68,u,2.7,5.6,t);TL('GOOD NEWS',540,1545,150,u-2.1,{f:'Frau',fill:C.white,dx:11,sh:C.red,sw:18,max:900,m:'flip',out:3.6})}},
manger:{bg(t){grad('#0a1744','#2a2f80','#7a4a8c');stars(t,80,900);hills('#23205c','#15133f',1200,t)},back(t,u,h){at(540,395,.98*spring(u-.15,1.4,5),0,()=>{A.stable();at(0,65,.95,0,()=>A.manger(t))});at(540,95,.33*spring(u-.6),0,()=>A.star(t))},
 front(t,u){TL('EMMANUEL',540,1470,138,u-1.0,{f:'Frau',fill:C.lgold,dx:9,max:900,m:'drop',out:3.9});at(540,1555,life(u,1.8,4.9),0,()=>T('God with us',0,0,76,{f:'FrauI',w:600,fill:C.white,dx:5}));item('palm',110,1080,.95,u,.7,4.9,t);at(980,1080,[-.95*life(u,.9,4.9),.95*life(u,.9,4.9)],0,()=>A.palm(t+1));for(let i=0;i<10;i++){const k=(t*.22+rnd(i+3))%1;glow(rnd(i+19)*W,H*(1-k),30,'#ffdc7a',Math.sin(k*Math.PI))}}},
unity:{bg(t){rays(540,700,C.red,'#ea3a43',-t)},back(t,u,h){for(let i=0;i<8;i++){const a=i*TAU/8+t*.3;at(h.x+430*Math.cos(a),h.y+230+400*Math.sin(a),.55*spring(u-.8-i*.07),0,()=>A.heart(i%2?C.cream:C.gold))}const q=u-.25;if(q>0)coin('ghamsu',540,330,mix(850,242,oe(pr(q,0,.7))),spin(q,4),{t,rays:spring(q-.5)});},
 front(t,u){TL('UNITY',272,1500,150,u-1,{fill:C.white,dx:10,st:'expanded',max:390,m:'drop',out:3.8});at(532,1450,life(u,1.5,4.8),0,()=>T('&',0,40,150,{f:'FrauI',w:700,fill:C.gold,dx:6}));TL('LOVE',806,1500,170,u-1.8,{fill:C.lgold,dx:10,st:'expanded',max:370,m:'drop',out:3.0});item('dove',165,720,.6,u,2.1,4.8,t);item('family',900,1080,.66,u,2.4,4.8,t)}},
year:{bg(t){rays(540,560,'#0c3a92',C.blue,t,24);snow(t,24)},back(t,u,h){at(540,365,1.32*spring(u-.15,1.2,5),0,()=>A.clock(t,io(pr(u,.4,3.4))));if(u>3.4)glow(540,365,620*(1-pr(u,3.4,4.6)),'#ffdc7a',1)},
 front(t,u){item('cal',175,900,.76,u,.9,4.7,t,pr(u,3.0,3.7),'DEC 31'.replace('DEC ',''),'1');item('ornament',930,730,1.15,u,1.4,4.7,t,C.gold);item('gift',900,1110,.8,u,1.8,4.7,t,pr(u,3.5,4),C.red,C.gold);burst(u-3.4,540,365,44,720,[C.gold,C.red,C.white,C.lgreen]);TL('A NEW YEAR',540,1470,130,u-2.5,{f:'Frau',fill:C.white,dx:9,max:900,m:'flip',out:2.3})}},
family:{bg(t){grad('#f7b24a','#ee7d4e','#b63a56');rays2(t);hills('#8c2a4b','#5e1a3c',1210,t)},back(t,u,h){at(540,400,1.6*spring(u-.15,1.3,5),0,()=>A.family(t));for(let i=0;i<4;i++)at([95,250,840,985][i],[330,150,150,330][i]+wob(t,i,24),.5*spring(u-.5-i*.1),0,()=>A.heart(i%2?C.cream:C.gold))},
 front(t,u){item('house',165,1010,.95,u,.5,3.1,t);item('dove',900,850,.72,u,.9,3.1,t);item('sprig',40,1330,.8,u,1.2,3.1,t)}},
brand:{bg(t){rays(540,370,C.blue,'#1b55c4',t,20);},back(t,u,h){const a=t-65.62,b=t-67.86,m=io(pr(t,67.8,68.15)),k=io(pr(t,68.45,68.8));
   if(a>0)coin('methodist',mix(540,275,m),mix(395,mix(395,395,k),m),mix(mix(950,300,oe(pr(a,0,.65))),215,m),spin(a,4),{t,rays:spring(a-.45)*(1-.35*m)});
   if(b>0)coin('ghamsu',mix(540,795,oe(pr(b,.1,.6))),395,mix(950,248,oe(pr(b,0,.6))),spin(b,4),{t,rays:spring(b-.4)*.8})},
 front(t,u){frameK(t,oe(pr(u,0,.6)));burst(t-65.95,540,395,44,760,[C.gold,C.white,C.red]);burst(t-68.05,795,395,44,700,[C.red,C.white,C.gold]);
  if(t<65.6)for(let i=0;i<5;i++)at(160+i*190,mix(-200,360+wob(t,i,30),spring(u-.1-i*.06,1.4,5))-900*ic(pr(t,65.3,65.6)),.55,t*.5+i,()=>fl(starP(5,90,40),i%2?C.gold:C.cream));if(t>66.5&&t<67.85)ribbon('EST. 1835',540,725,330,t-66.5,{h:62,c:C.red,d:C.wine})}},
xmas:{bg(t){rays(540,560,C.wine,'#a3182a',t);snow(t,40)},back(t,u,h){at(540,400,1.18*spring(u-.1,1.2,5),0,()=>A.tree(t,pr(u,.1,1.5)))},
 front(t,u){lights(t,55);for(const[i,x,y,c,r,s]of[[0,150,1130,C.red,C.gold,.95],[1,925,1130,C.blue,C.cream,1],[2,935,850,C.gold,C.red,.66]])item('gift',x,y,s,u,.5+i*.25,5.2,t,pr(u,2+i*.4,2.5+i*.4),c,r);item('bell',150,760,.72,u,1.3,5.2,t);if(t>72.05)burst(t-72.05,300,700,26,520,[C.gold,C.white]);burst(t-72.65,780,700,26,520,[C.red,C.white]);burst(t-73.25,540,500,40,760,[C.gold,C.lgold,C.white]);snow(t+9,22,1)}},
newyear:{bg(t){grad('#040a26','#0d2468','#5a1f5e');stars(t,60)},back(t,u,h){[[220,420,300,'#f2b632',.1],[850,330,330,'#df202c',.55],[540,260,380,'#ffdc7a',1.0],[170,700,260,'#4d8bf0',1.5],[900,640,300,'#36a26b',1.9],[540,330,400,'#f2b632',2.35],[230,300,320,'#df202c',2.8],[860,420,330,'#4d8bf0',3.2],[540,300,420,'#ffdc7a',3.6]].forEach(f=>firework(u-f[4],f[0],f[1],f[2],f[3]));
   if(u>1.1&&t<78.1){TL('HAPPY',540,330,230,u-1.15,{f:'Frau',fill:C.white,dx:14,max:900,out:2.0,m:'drop'});TL('NEW YEAR',540,520,230,u-1.6,{f:'Frau',fill:C.lgold,dx:14,max:980,out:1.6,m:'drop'})}
   const b=t-78.15;if(b>0)coin('ghamsu',540,385,mix(900,270,oe(pr(b,0,.6))),spin(b,3),{t,rays:spring(b-.4)})},
 front(t,u){conf(t,46)}},
outro:{bg(t){rays(540,800,C.blue,'#1b55c4',t,20);snow(t,60,1)},front(t,u){frameK(t,oe(pr(u,0,.7)));lights(t,70);
  T2(t,u);coin('methodist',300,1370,205*spring(u-1.1,1.6,6),spin(u-1.1,4),{t,rays:spring(u-1.5)*.8});coin('ghamsu',780,1370,205*spring(u-1.35,1.6,6),spin(u-1.35,4),{t,rays:spring(u-1.7)*.8});
  ribbon('AMBASSADORS IN UNITY & LOVE',540,1680,800,u-1.8,{h:84,c:C.red,d:C.wine});burst(u-.8,540,700,50,900,[C.gold,C.red,C.white,C.sky]);conf(t,24)}}};
function T2(t,u){at(540,430,life(u,.15,9),-.04,()=>T('we wish you',0,0,104,{f:'FrauI',w:500,fill:C.lgold}));TL('HAPPY',540,660,240,u-.35,{f:'Frau',fill:C.white,dx:13,max:860});TL('HOLIDAYS',540,860,240,u-.6,{f:'Frau',fill:C.lgold,dx:13,max:900});at(540,980,life(u,1.1,9),0,()=>T('& Happy New Year',0,0,82,{w:800,fill:C.white,dx:6}))}
function rays2(t){g.save();g.globalAlpha=.16;for(let i=0;i<14;i++){const q=i*TAU/14+t*.07;poly([[540,620],[540+2300*Math.cos(q),620+2300*Math.sin(q)],[540+2300*Math.cos(q+.2),620+2300*Math.sin(q+.2)]],C.white)}g.restore()}
// ---------- transitions: fully cover the frame at p=.5 ----------
const cv2=(p)=>p<.44?io(p/.44):1, un=(p)=>p>.56?io((p-.56)/.44):0;
const hole=(f,c)=>{g.beginPath();g.rect(0,0,W,H);f();g.fillStyle=c;g.fill('evenodd')};
const TR=[null,
p=>{const cs=[C.gold,C.red,C.blue];cs.forEach((c,i)=>{const q=cl((p-i*.05)/.38),o=cl((p-.52-(2-i)*.05)/.38);if(o<=0){if(q>0)at(540,900,ic(q)*1,q*1.2,()=>fl(starP(5,3600,1500),c))}else hole(()=>{const s=ic(o)*3600,r=s*.42;for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5+o*1.2,R=k%2?r:s;g[k?'lineTo':'moveTo'](540+R*Math.cos(a),900+R*Math.sin(a))}g.closePath()},c)})},
p=>{for(let i=0;i<6;i++){const d=i*.03,a=io(cl((p-d)/.32)),b=io(cl((p-.5-d)/.34)),up=i%2;const y0=up?H*(1-a)-H*b*1.0:-H+H*a+H*b;kstrip(i*180,y0,181,H,0,0,1.5);rect(i*180,y0,5,H,C.gold)}},
p=>{[C.gold,C.white,C.red,C.green].forEach((c,i)=>{const a=mix(-2300,2300,io(cl((p-i*.035)/.86)));g.save();g.translate(540,960);g.rotate(-.5);rect(-1500+0,a-(i==2?1150:1150+i*20),3000,2300-(3-i)*60,c);g.restore()})},
p=>{for(let i=0;i<6;i++)for(let j=0;j<11;j++){const d=(i+j)*.018,q=io(cl((p-d)/.24)),o=io(cl((p-.52-d*.9)/.24)),s=q*(1-o);if(s>0)at(i*180+90,j*176+88,[s*1.03,1.03],0,()=>{rect(-90,-88,181,177,(i+j)%2?C.blue:C.gold);fl(starP(4,60,22),(i+j)%2?C.gold:C.blue)})}},
p=>{for(let i=0;i<7;i++){const c=[C.navy,C.blue,C.sky,C.white,C.lgold,C.blue,C.navy][i],q=ic(cl((p-i*.02)/.36))*1250,o=ic(cl((p-.52-(6-i)*.02)/.36))*1250;if(o<=0)circ(540,700,q,c);else hole(()=>g.arc(540,700,o,0,TAU),c)}for(let i=0;i<18;i++)at(540+Math.cos(i)*900*p,700+Math.sin(i*1.7)*1000*p,Math.sin(p*Math.PI)*1.6,p*5,()=>A.flake())},
p=>{const a=cv2(p),o=un(p),x=W-W*1.15*a-W*1.2*o;if(o<1){g.save();const e=x+W*1.2;poly([[x,0],[e,0],[e-120*o,H],[x-120*(1-a),H]],C.cream);for(let i=0;i<20;i++)rect(x+90,110+i*92,W*.85,5,'#d8c49a');rect(x+60,0,6,H,C.red);poly([[x-120,0],[x,0],[x-120*(1-a),H],[x-140*(1-a)-120,H]],'#cdb98c');g.restore()}},
p=>{const q=ic(cv2(p)),o=ic(un(p));if(o<=0)at(540,420,q*30,q*.8,()=>fl(starP(4,205,70),C.lgold));else hole(()=>{const s=o*5200;for(let k=0;k<8;k++){const a=-Math.PI/2+k*Math.PI/4,R=k%2?s*.36:s;g[k?'lineTo':'moveTo'](540+R*Math.cos(a),420+R*Math.sin(a))}g.closePath()},C.lgold)},
p=>{for(let i=0;i<5;i++)for(let j=0;j<8;j++){const d=(1-j/7)*.16+(i%2)*.03,q=oc(cl((p-d)/.28)),o=ic(cl((p-.52-(1-j/7)*.14)/.28));at(i*250+40,j*265+40,q*(1-o)*4.1,0,()=>A.heart((i+j)%3?C.red:(i%2?C.wine:C.gold)))}if(p>.42&&p<.54){g.globalAlpha=1-Math.abs(p-.48)/.06;g.fillStyle=C.red;g.fillRect(0,0,W,H);g.globalAlpha=1}},
p=>{const a=cv2(p),o=un(p),s=-Math.PI/2;for(const[c,k]of[[C.gold,0],[C.blue,.05]]){const A0=s+TAU*o,A1=s+TAU*cl(a*1.05-k*(a<1?1:0));if(A1>A0){g.beginPath();g.moveTo(540,960);g.arc(540,960,1500,A0,A1);g.closePath();g.fillStyle=c;g.fill()}}at(540,960,Math.sin(p*Math.PI)*1.5,0,()=>A.clock(0,p))},
p=>{for(let i=0;i<10;i++){const a=cl((p-i*.02)/.28),o=cl((p-.52-i*.02)/.28),h=193*io(a)*(1-io(o));kstrip(0,i*192+(o>0?193-h:0),W,h,(i%2?1:-1)*p*300,0,1.6);if(h>4)rect(0,i*192+(o>0?193-h:0),W,5,C.gold)}},
p=>{const x=mix(-1500,W+1500,p),r=1500;const e=Math.sin(p*Math.PI);g.fillStyle=C.gold;g.save();g.beginPath();if(p<.5)g.rect(-10,0,cl((p-.12)/.32)*W*1.05,H);else g.rect(W*cl((p-.56)/.32),0,W*1.1,H);g.clip();rays(540,960,C.gold,C.lgold,p*9,20);g.restore();const cx=mix(-450,W+450,p);coin('methodist',cx,960,420,0,{t:p});},
p=>{const a=cv2(p),o=un(p);const h=io(1-o)*a;rect(0,0,W/2*h+1,H,C.red);rect(W-W/2*h,0,W/2*h+1,H,C.red);const v=a*(1-ic(o));if(v>.05){rect(540-70*v,0,140*v,H,C.gold);rect(0,960-70*v,W,140*v,C.gold)}if(v>.02)at(540,960,v*3.4,0,()=>{g.beginPath();g.ellipse(-52,-26,54,28,.5,0,TAU);g.ellipse(52,-26,54,28,-.5,0,TAU);g.strokeStyle=C.dgold;g.lineWidth=22;g.stroke();circ(0,0,26,C.lgold)})},
p=>{const cs=[C.white,C.gold,C.red,C.blue,C.lgreen];for(let i=0;i<16;i++){const a0=i*TAU/16,q=oe(cl(p/.42))*1900,o=ic(cl((p-.54)/.42))*1500;g.save();g.translate(540+Math.cos(a0+.2)*o,960+Math.sin(a0+.2)*o*1.4);g.rotate(o*.0006*(i%2?1:-1));poly([[0,0],[q*Math.cos(a0-.02),q*Math.sin(a0-.02)],[q*Math.cos(a0+TAU/16+.02),q*Math.sin(a0+TAU/16+.02)]],cs[i%5]);g.restore()}if(p>.4&&p<.7){g.globalAlpha=1-Math.abs(p-.5)/.2<0?0:1-Math.abs(p-.5)/.2;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalAlpha=1}},
p=>{const a=io(cl(p/.42)),o=io(cl((p-.56)/.44)),w=560*a*(1-o);for(const s of[0,1])for(let i=0;i<7;i++){const ww=w/7+1,x=s?W-w+i*w/7:i*w/7;rect(x,0,ww,H,i%2?'#a51322':C.red);rect(x,0,ww*.25,H,'#0002')}for(let i=0;i<9;i++)if(w>10)at(i*135,0,[1,a*(1-o)],0,()=>{ell(0,40,80,120,C.wine);ell(0,150,14,22,C.gold)})},
];
// ---------- captions ----------
function captions(t){const c=CARDS.find(c=>t>=c.a-.03&&t<c.out);if(!c){wave(t);return}
 const big=c.w.length<=2,B=big?132:88,K=big?150:112,st=w=>w[3]?{f:'Frau',s:K}:{f:'Arch',s:B};const m=w=>{const o=st(w);font(o.f,o.s,900);return g.measureText(w[2]).width};
 const L=[[]];let x=0;const gap=32;for(const w of c.w){let q=m(w);if(x&&x+q>900){L.push([]);x=0}L[L.length-1].push([w,q]);x+=q+gap}
 const out=1-ic(pr(t,c.out-.16,c.out)),lh=K*1.06;let y=1505-(L.length-1)*lh/2;
 for(const l of L){const tw=l.reduce((a,b)=>a+b[1]+gap,-gap),k=Math.min(1,940/tw);g.save();g.translate(540,y);g.scale(k*out,out);let xx=-tw/2;for(const[w,q]of l){const u=t-w[0]+.03;if(u>0){const s=spring(u,2.4,9),on=t>=w[0]-.03&&t<w[1]+.02,o=st(w),h=o.s*.36,cx=xx+q/2;
   if(w[3]&&u<.45)for(let i=0;i<12;i++){const a=i*TAU/12,r0=1.05+u*1.2;sk(`M${cx+Math.cos(a)*q*.55*r0} ${Math.sin(a)*o.s*.7*r0} l${Math.cos(a)*34*(1-u/.45)} ${Math.sin(a)*34*(1-u/.45)}`,C.lgold,8)}
   at(cx,0,s,(1-Math.min(1,s))*(xx<0?-.3:.3),()=>{if(on&&!w[3])rect(-q/2-14,-o.s*.52,q+28,o.s*1.04,C.gold,20);
    T(w[2],0,h,o.s,{f:o.f,fill:w[3]?(w[2][0]=='G'&&w[2][1]=='H'?C.red:C.lgold):on?C.navy:C.white,sw:on&&!w[3]?0:w[3]?26:22,sc:w[2].startsWith('GH')?C.white:C.navy,dx:on&&!w[3]?0:9,sh:C.navy})
    if(w[3]){const z=oe(pr(u,.08,.4));sk(`M${-q/2*z} ${o.s*.52} Q0 ${o.s*.62} ${q/2*z} ${o.s*.5}`,C.red,9)}})}xx+=q+gap}g.restore();y+=lh}}
function wave(t){if(t<6.7||t>79.6)return;const nx=CARDS.find(c=>c.a>t),pv=[...CARDS].reverse().find(c=>c.out<=t),q=Math.min(pr(t,pv?pv.out:6.7,(pv?pv.out:6.7)+.3),nx?1-pr(t,nx.a-.25,nx.a-.03):1);if(q<=0)return;const f=t*30|0;at(540,1700,[q,q],0,()=>{rect(-215,-46,430,92,C.navy+'dd',46);for(let i=0;i<25;i++){const e=ENV[Math.max(0,f-Math.abs(i-12))]*(1-Math.abs(i-12)/17),h=7+66*e*(.6+.4*rnd(i+(f>>1)));rect(-180+i*15-4,-h/2,8,h,i%4?C.gold:C.white,4)}})}
// ---------- speaker ----------
async function person(f){const[a,b]=await Promise.all([img(`/fgr/${String(f).padStart(5,'0')}.jpg`),img(`/pha/${String(f).padStart(5,'0')}.png`)]);
 px.globalCompositeOperation='copy';px.drawImage(b,0,0);const m=px.getImageData(0,0,720,1280).data;px.drawImage(a,0,0);const d=px.getImageData(0,0,720,1280),D=d.data;
 for(let i=0;i<D.length;i+=4){const v=m[i]/255,k=v<=.06?0:v>=.95?1:(v-.06)/.89;D[i+3]=k*255;let r=D[i]*.93,gr=D[i+1]*1.05,b=D[i+2]*1.02;r=r+(r-120)*.1+7;gr=gr+(gr-110)*.1+7;b=b+(b-110)*.08+5;D[i]=r<0?0:r>255?255:r;D[i+1]=gr<0?0:gr>255?255:gr;D[i+2]=b<0?0:b>255?255:b}
 for(let y=0;y<4;y++)for(let x=0;x<720;x++){D[(y*720+x)*4+3]=0}
 px.putImageData(d,0,0)}
const sil=c=>{sx2.globalCompositeOperation='copy';sx2.drawImage(pc,0,0);sx2.globalCompositeOperation='source-in';sx2.fillStyle=c;sx2.fillRect(0,0,720,1280)};
const punch=t=>{let v=0;for(const h of HIT)if(t>=h&&t<h+.6)v+=Math.exp(-(t-h)*9);return Math.min(1,v)};
async function draw(n){const t=n/FPS;let k=S.findIndex(s=>t<s[1]);if(k<0)k=S.length-1;const s=S[k],z=Z[s[2]],u=t-s[0],p=pr(t,s[0],s[1]);
 X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.imageSmoothingQuality='high';
 const cap=CARDS.some(c=>t>=c.a-.03&&t<c.out);const pn=punch(t),sh=pn*7,jx=Math.sin(n*2.1)*sh,jy=Math.cos(n*2.7)*sh;const speak=s.length>3;
 X.save();X.translate(540+jx,960+jy);X.scale(1.012+pn*.012,1.012+pn*.012);X.translate(-540,-960);z.bg(t,u);X.restore();
 if(speak){const f=cl(n,F0,F1-1),e=io(p)*.6+p*.4,sc_=mix(s[3],s[4],e)+pn*.035,w=W*sc_,x=(W-w)/2+cl(mix(s[5],s[6],e),-(w-W)/2,(w-W)/2),y=H-H*sc_+8+s[7],hh=HEAD[Math.min(HEAD.length-1,(f-F0)>>2)],h={x:x+hh[0]/720*w,y:y+hh[1]/1280*H*sc_};
  X.save();X.translate(jx*.5,jy*.5);z.back&&z.back(t,u,h);X.restore();await person(f);const P=(dx,dy,c=pc)=>X.drawImage(c,x+dx,y+dy,w,H*sc_);
  sil(s[9]);P(24+pn*18,18,sc);sil(s[8]);for(let i=0;i<12;i++)P(9*Math.cos(i*TAU/12),9*Math.sin(i*TAU/12),sc);P(0,0);z.front(t,u,h);if(!cap)wave(t)}
 else z.front(t,u);
 if(speak){ // corner identity + progress
  const q=['brand','heritage','unity','newyear','year'].includes(s[2])?0:spring(t-Math.max(6.8,s[0]+.4))*(1-ic(pr(t,s[1]-.65,s[1]-.4)));at(888,118,q,0,()=>{rect(-160,-56,320,112,'#fffffff0',56);X.drawImage(IM.ghamsu,-150,-47,94,94);X.drawImage(IM.pcb,-38,-45,126*1.0*1.28,90*1.28*.0+90)});}
 for(let i=1;i<S.length;i++){const q=(t-S[i][0]+.42)/.84;if(q>0&&q<1){X.save();TR[i](q);X.restore()}}
 if(cap)captions(t);
 X.drawImage(vig,0,0);X.globalCompositeOperation='overlay';X.drawImage(grain[n%4],0,0,W,H);X.globalCompositeOperation='source-over';
 const pw=W*t/84;kstrip(0,H-14,pw,14,0,0,.25);if(t<.25){X.globalAlpha=1-t/.25;X.fillStyle='#000';X.fillRect(0,0,W,H)}if(t>83.6){X.globalAlpha=pr(t,83.6,83.95);X.fillStyle='#000';X.fillRect(0,0,W,H)}X.globalAlpha=1}
async function frame(n){await draw(n);const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.95));await fetch('/save/'+n,{method:'POST',body:b})}

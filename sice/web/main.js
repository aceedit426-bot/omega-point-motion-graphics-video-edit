import {W,H,LIME,BONE,INK,BLUE,RED,GOLD,SKY,LEAF,cl,mix,pr,ss,io,oe,spring,back,h1,env,use,at,font,T,tw,P,rr,ci,line,ecg,pulse,heartP,dropP,I} from './kit.js';
import {init3,shot as r3,pose} from './gl3.js';
import {makeTrans} from './trans.js';
const mkc=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c.getContext('2d',{willReadFrequently:false})};
const O=mkc(),CA=mkc(),CB=mkc(),CM=mkc();let G=O,TL,ENV,SICE,trans,grain,vig,half,img={};const pics={};
const ctx=c=>{G=c;use(c)};
const A=(x,f)=>{const o=G.globalAlpha;G.globalAlpha=o*cl(x);if(x>0)f();G.globalAlpha=o};
const load=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>j(Error(u));i.src=u});
const cache=new Map;const get=async(k,n)=>{const u=k+'/'+String(n+1).padStart(5,'0')+(k=='hd'?'.jpg':'.png');if(!cache.has(u)){cache.set(u,await load(u));if(cache.size>10)cache.delete(cache.keys().next().value)}return cache.get(u)};
const gl=(n,x,y,w,h,fov,z)=>{const c=r3(n,w,h,fov,z);G.drawImage(c,0,H-h,w,h,x,y,w,h)};
const coin=(n,x,y,r,t0,t,t1=1e9)=>{const k=Math.min(spring(t-t0,.5,13),t>t1-.25?1-ss(pr(t,t1-.25,t1)):9);if(t<t0||t>t1||k<=0)return;const s=Math.round(r*2.5);const ry=(1-oe(pr(t,t0,t0+1.1)))*-9.42+.28*Math.sin((t-t0)*1.6);pose.coin(n,ry,.08*Math.sin(t*1.2));
 // rays behind the medallion
 at(x,y,k,t*.25,()=>{G.globalAlpha*=.9;for(let i=0;i<16;i++){G.rotate(Math.PI/8);P(`M${-r*.05} ${-r*1.16}L0 ${-r*(1.34+.08*Math.sin(t*6+i*2))}L${r*.05} ${-r*1.16}Z`,n=='ghamsu'?LIME:'#fff',5)}});
 const c=r3(n,s,s,30,4.7);at(x,y,k,0,()=>G.drawImage(c,0,H-s,s,s,-s/2,-s/2,s,s))};
const dots=(c,a,t,sz=34)=>{G.fillStyle=c;G.globalAlpha*=a;const o=(t*18)%sz;for(let y=-sz;y<H+sz;y+=sz)for(let x=-sz;x<W+sz;x+=sz){const r=sz*.40*cl((y/H)*.9+.12*Math.sin(x*.006+t)-.12);if(r>1){G.beginPath();G.arc(x+o,y+(x/sz%2?sz/2:0),r,0,7);G.fill()}}G.globalAlpha/=a};
const flat=(c,t,d=INK,a=.13)=>{G.fillStyle=c;G.fillRect(0,0,W,H);dots(d,a,t)};
const marquee=(s,y,h,t,sp,bg,fg,rot=0)=>{G.save();G.translate(W/2,y);G.rotate(rot);G.fillStyle=INK;G.fillRect(-1200,-h/2-7,2400,h+14);G.fillStyle=bg;G.fillRect(-1200,-h/2,2400,h);const w=tw(s,h*.68);let x=-1200-((t*sp)%w+w)%w;for(;x<1200;x+=w)T(s,x,3,h*.68,{f:fg,al:'left'});G.restore()};
const type=(s,x,y,sz,t0,t,o={})=>{ // letter-by-letter rise
 font(sz,o.w);const w=G.measureText(s).width;let cx=x-(o.al=='left'?0:w/2);[...s].forEach((c,i)=>{const cw=tw(c,sz,o.w),k=pr(t,t0+i*(o.d??.03),t0+i*(o.d??.03)+.3);if(k>0){G.save();G.translate(cx+cw/2,y+(1-back(k))*sz*.7);G.scale(1,mix(.2,1,back(k)));G.rotate((1-back(k))*.25*(i%2?1:-1));A(k*3,()=>T(c,0,0,sz,{...o,al:'center'}));G.restore()}cx+=cw})};
const tag=(s,x,y,sz,k,o={})=>{if(k<=0)return;const w=tw(s,sz)+sz*.9,h=sz*1.42;at(x,y,k,o.r??-.03,()=>{const l=o.al=='left'?0:-w/2;G.fillStyle=INK;G.fillRect(l+8,-h/2+9,w,h);P(rr(l,-h/2,w,h,2),o.bg||LIME,o.lw??6);T(s,l+w/2,sz*.05,sz,{f:o.f||INK})})};
const sice2=(x,y,s,t,o={})=>at(x,y,s,0,()=>{for(const b of SICE.bone){if(b.box[2]-b.box[0]<20)continue;P(b.p,o.b||BONE,o.lw??10)}for(const p of[SICE.pc,SICE.pm,SICE.p26,SICE.pb]){if(o.lw!==0)P(p,null,o.lw??10);G.fillStyle=o.l||LIME;G.fill(p,'evenodd')}});
const burst=(x,y,t,t0,n=14,R=220,c=LIME)=>{const u=pr(t,t0,t0+.5);if(u<=0||u>=1)return;for(let i=0;i<n;i++){const a=i/n*6.283+.2,r0=R*(.35+.75*oe(u)),r1=R*(.35+oe(cl(u*1.6)));G.strokeStyle=INK;G.lineCap='round';for(const[cc,l]of[[INK,18],[c,10]]){G.strokeStyle=cc;G.lineWidth=l*(1-u);G.beginPath();G.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0);G.lineTo(x+Math.cos(a)*r1*1.2,y+Math.sin(a)*r1*1.2);G.stroke()}}};
const confetti=(t,n=90)=>{const C=[LIME,BLUE,RED,BONE,GOLD];for(let i=0;i<n;i++){const s=i%2?1:-1,d=h1(i)*.5,q=t-d;if(q<0)continue;const x=W/2+s*(980-(500+900*h1(i+3))*(1-Math.exp(-q*1.8))),y=1080-(900+700*h1(i+6))*(1-Math.exp(-q*2))+q*q*170+q*110;G.save();G.translate(x,y);G.rotate(q*4*(h1(i+1)-.5)*3+i);G.scale(1,Math.cos(q*8+i));G.fillStyle=C[i%5];G.fillRect(-15,-8,30,16);G.restore()}};
const ring=(x,y,rx,ry,t,t0,c=LIME)=>{const k=ss(pr(t,t0,t0+.45));if(!k)return;const p=[];for(let i=0;i<=70;i++){const a=-2+i/70*7.1;const r=1+.05*Math.sin(a*2.3)+i*.0011;p.push([x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r])}line(p,INK,22,k);line(p,c,12,k)};
const arrow=(x0,y0,x1,y1,k,c=LIME)=>{if(k<=0)return;const p=[];const mx=(x0+x1)/2-(y1-y0)*.22,my=(y0+y1)/2+(x1-x0)*.22;for(let i=0;i<=24;i++){const u=i/24;p.push([(1-u)**2*x0+2*u*(1-u)*mx+u*u*x1,(1-u)**2*y0+2*u*(1-u)*my+u*u*y1])}for(const[cc,l]of[[INK,24],[c,13]]){const q=line(p,cc,l,k);if(k>.85){const a=Math.atan2(y1-my,x1-mx);for(const d of[2.6,-2.6])line([[x1,y1],[x1+Math.cos(a+d)*46,y1+Math.sin(a+d)*46]],cc,l)}}};
const ill=(n,x,y,s,t0,t,t1=1e9,r=0,...a)=>{if(t<t0||t>t1)return;const k=Math.min(spring(t-t0,.45,15),1-ss(pr(t,t1-.2,t1)));at(x,y+6*Math.sin(t*2.3+x),s*k,r+(1-Math.min(1,k))*.5+.025*Math.sin(t*2+y),()=>I[n](...(a.length?a:[t])))};
const icons=['heart','drop','cross','steth','bolt','vial','star','lancet','bottle'];
const bigBehind=(s,y,sz,t0,o={})=>t=>{if(t<t0)return;const w=tw(s,sz),z=Math.min(1,(o.max||1780)/w);type(s,o.x||W/2,y,sz*z,t0,t,{f:o.f||LIME,st:INK,lw:sz*.09,d:.035})};
const wave=(x,y,w,h,f,c)=>{const e=ENV[Math.min(f,ENV.length-1)];const n=e.length*2;for(let i=0;i<n;i++){const v=e[i<16?15-i:i-16]/99,b=w/n;P(rr(x+i*b+b*.15,y-h*(.06+.5*v),b*.7,h*(.12+v),b*.35),c,5)}};

// ---- per-shot look: camera [scale0,scale1,x,y], optional window, graphics behind the people
const slab=c=>t=>flat(c,t);
const SP={
 2:{c:[1.12,1.2,-260,30],b:t=>{const k=spring(t-8.6,.5,13);if(t>8.6)sice2(mix(2300,1010,Math.min(1.03,k)),440,1.42,t,{lw:12});}},
 3:{c:[1.02,1.1,0,0]},4:{c:[1.18,1.12,-330,20],b:t=>{ [['MAAME',185],['ARABA',455],['ESSON',725]].forEach((q,i)=>type(q[0],1200,q[1],262,[11.9,11.95,12.4][i],t,{f:i==2?LIME:BONE,st:INK,lw:24}))}},
 5:{c:[1.03,1.1,0,0],b:t=>{bigBehind('MEDICAL',200,270,14.6,{x:480,max:860})(t);bigBehind('TEAM',480,270,15.15,{x:400,max:700,f:BONE})(t)}},
 6:{c:[1.1,1.02,0,0]},7:{c:[1.02,1.16,0,0]},8:{c:[1.05,1.12,0,0],w:[80,90,1010,760],bg:LIME,wt:[18.2,18.6]},
 9:{c:[1.25,1.32,-300,60]},10:{c:[1.06,1.24,0,-60]},11:{c:[1.04,1.1,0,0],w:[70,120,980,720],bg:LIME,wt:[21.1,21.12]},12:{c:[1.03,1.12,330,0]},13:{c:[1.03,1.2,0,0]},
 14:{c:[1.04,1.1,0,0],w:[900,120,950,720],bg:BLUE,wt:[25.8,25.82]},15:{c:[1.08,1.02,0,0]},
 16:{c:[1.12,1.18,0,60],b:t=>{bigBehind('GLUCOSE',340,520,30.0,{max:1840})(t);for(let i=0;i<7;i++)ill('sugar',150+i*270,[640,120,700,90,690,130,650][i],.62,30.1+i*.05,t)}},
 17:{c:[1.04,1.14,-260,0]},18:{c:[1.05,1.1,0,0],dim:.8},19:{c:[1.05,1.12,0,0],dim:t=>t<37.2?.8:mix(.8,0,pr(t,37.2,37.4))},
 20:{c:[1.05,1.12,0,40],b:t=>{ill('hospital',420,470,1.75,38.9,t);ill('hospital',1560,470,1.45,39.05,t)}},21:{c:[1.03,1.12,0,0]},22:{c:[1.1,1.03,0,0]},23:{c:[1.05,1.13,-120,40]},
 24:{c:[1.12,1.2,0,70],b:t=>{bigBehind('HB',430,760,49.5,{f:RED})(t);if(t>49.4){pose.rbc(t);A(pr(t,49.4,49.7),()=>gl('rbc',0,0,W,H,46,7))}}},25:{c:[1.03,1.1,-330,0]},26:{c:[1.12,1.04,-150,0]},27:{c:[1.03,1.1,0,0],dim:t=>.84*ss(pr(t,54.3,54.7))*(1-ss(pr(t,57.7,58)))},
 28:{c:[1.12,1.2,60,50],b:t=>bigBehind('HB KITS',345,480,58.75,{max:1700})(t)},29:{c:[1.04,1.1,0,0],w:[70,120,980,720],bg:RED,wt:[61.0,61.05]},30:{c:[1.03,1.09,0,0]},31:{c:[1.1,1.03,0,0],w:[840,120,1010,720],bg:LIME,wt:[64.2,64.25]},
 32:{c:[1.1,1.18,0,60],b:t=>{type('EDU',430,330,300,66.5,t,{f:LIME,st:INK,lw:40});type('CATION',1470,330,300,66.62,t,{f:LIME,st:INK,lw:40})}},33:{c:[1.03,1.09,0,0]},34:{c:[1.2,1.26,0,90]},35:{c:[1.03,1.1,0,0]},36:{c:[1.02,1.08,0,0],dim:t=>.86*ss(pr(t,74.4,74.7))},
 37:{c:[1.03,1.1,0,0]},38:{c:[1.06,1.14,0,40],b:t=>{type('HEALTHY',345,330,195,78.3,t,{f:BONE,st:INK,lw:24});type('HABITS',1712,330,150,78.5,t,{f:LIME,st:INK,lw:24})}},
 39:{c:[1.03,1.1,0,0],w:[60,150,880,690],bg:LEAF,wt:[79.6,79.65]},40:{c:[1.05,1.12,0,0]},41:{c:[1.1,1.18,-260,60],night:1,b:t=>{ill('moon',1540,360,1.75,84.35,t);for(let i=0;i<26;i++){const s=(.05+.12*h1(i))*(.7+.4*Math.sin(t*6+i*2));at(h1(i+4)*W,h1(i+8)*620,pr(t,84.2+i*.015,84.4+i*.015)*s,0,()=>P('M0 -100L16 -16L100 0L16 16L0 100L-16 16L-100 0L-16 -16Z','#fff',0))}}},
 42:{c:[1.02,1.08,0,0]},43:{c:[1.1,1.02,0,0]},44:{c:[1.03,1.08,0,0]},45:{c:[1.03,1.12,0,0]},46:{c:[1.05,1.0,0,0],multi:1},47:{c:[1.03,1.09,0,0],duo:1},48:{c:[1.09,1.13,0,0],duo:0},49:{c:[1.05,1.1,0,0]},50:{c:[1.04,1.1,0,0],w:[300,60,1320,800],bg:GOLD,wt:[104.5,104.55]},
 51:{c:[1.03,1.1,0,0]},52:{c:[1.03,1.12,0,0]},53:{c:[1.06,1.02,0,0],multi:2},54:{c:[1.03,1.1,0,0]},55:{c:[1.08,1.04,0,0]},
 56:{c:[1.1,1.02,0,60],b:t=>{type('GHAMSU',W/2,325,500,125.15,t,{f:LIME,st:INK,lw:40,d:.06})}},
};
const val=(v,t)=>typeof v=='function'?v(t):v||0;
let KICK=[];
async function renderShot(k,f,C){
 ctx(C);C.setTransform(1,0,0,1,0,0);C.globalAlpha=1;C.filter='none';const t=f/30,S=TL.shots,a=S[k].f,b=S[k+1]?.f??1e9;
 if(k==0){open(t);return}if(k==1){title(t);return}if(k==57){endcard(t);return}
 const s=SP[k]||{c:[1.03,1.08,0,0]},n=cl(f,a,b-1),im=await get('hd',n),u=pr(f,a-8,b+8);let z=mix(s.c[0],s.c[1],ss(u));
 let kick=0;for(const q of KICK){const d=t-q;if(d>=0&&d<.5)kick=Math.max(kick,Math.exp(-d*9))}z*=1+.022*kick;
 const px=s.c[2],py=s.c[3],sx=W*z,sy=H*z,ox=cl(W/2-sx/2+px,W-sx,0),dy=cl(H/2-sy/2+py,H-sy,0),put=(c,i)=>c.drawImage(i,ox,dy,sx,sy);
 // account handle, held still over the drifting platform watermark
 const bug=(off=0)=>{let x=1e9,y=1e9;for(const q of[s.c[0],s.c[1]*1.022,s.c[1]]){const X=cl(W/2-W*q/2+px,W-W*q,0),Y=cl(H/2-H*q/2+py,H-H*q,0);x=Math.min(x,X+.815*W*q);y=Math.min(y,Y+.842*H*q)}x=Math.min(x,1590);y=Math.min(y,930);
  C.fillStyle=INK;C.beginPath();C.moveTo(x+26,y);C.lineTo(W,y);C.lineTo(W,H);C.lineTo(x,H);C.fill();line([[x+26,y],[x,H+9]],LIME,9);if(off>150){C.drawImage(pics.g,x+30,y+30,62,62);return}C.drawImage(pics.g,x+40,(y+H)/2-44,88,88);T('GHAMSU',x+146,(y+H)/2-20,54,{f:BONE,al:'left'});T('@ghamsuofficial1',x+147,(y+H)/2+27,20,{f:LIME,w:700,al:'left'})};
 const plate=async()=>{put(C,im);if(s.night)A(.62*ss(pr(t,84.1,84.5)),()=>{C.fillStyle='#0a1240';C.fillRect(0,0,W,H)});
  if(s.b){s.b(t);const al=await get('al',n);CM.globalCompositeOperation='source-over';CM.clearRect(0,0,W,H);put(CM,im);CM.globalCompositeOperation='destination-in';CM.drawImage(al,ox,dy,sx,sy);CM.globalCompositeOperation='source-over';C.drawImage(CM.canvas,0,0)}
  bug(s.w?Math.max(0,(W-s.w[2]/Math.max(s.w[2]/W,s.w[3]/H))/2)*io(pr(t,...s.wt)):0);const d=val(s.dim,t);if(d)A(d,()=>{C.fillStyle=INK;C.fillRect(0,0,W,H)})};
 if(s.w){const q=io(pr(t,...s.wt)),[x,y,w,h]=s.w.map((v,i)=>mix([0,0,W,H][i],v,q));if(q>0)flat(s.bg,t);const r=-.018*q;C.save();C.translate(x+w/2,y+h/2);C.rotate(r);if(q>0){C.fillStyle=INK;C.fillRect(-w/2+16,-h/2+18,w,h)}C.save();C.beginPath();C.rect(-w/2,-h/2,w,h);C.clip();const zz=Math.max(w/W,h/H);C.scale(zz,zz);C.translate(-W/2,-H/2);await plate();C.restore();if(q>0)P(rr(-w/2,-h/2,w,h,3),null,12*q,BONE),P(rr(-w/2-6*q,-h/2-6*q,w+12*q,h+12*q,3),null,7*q);C.restore()}
 else if(s.multi){flat(s.multi==1?BLUE:LIME,t);await panels(s.multi,k,t,im)}
 else await plate();
 if(s.duo)A(s.duo*(1-ss(pr(t,a/30+.35,a/30+.8))),()=>{C.globalCompositeOperation='color';C.fillStyle=BLUE;C.fillRect(0,0,W,H);C.globalCompositeOperation='screen';C.fillStyle='#1a2a80';C.fillRect(0,0,W,H);C.globalCompositeOperation='source-over'});
}
async function panels(m,k,t,im){const a=TL.shots[k].f/30;const pic=(i,x,y,w,h,r,d,cx=.5)=>{const q=spring(t-a-d,.55,13);if(t<a+d)return;at(x+(1-Math.min(q,1.1))*(x<W/2?-900:900),y,1,r*q,()=>{G.fillStyle=INK;G.fillRect(-w/2+14,-h/2+16,w+18,h+18);P(rr(-w/2-14,-h/2-14,w+28,h+28,2),'#fff',7);G.save();G.beginPath();G.rect(-w/2,-h/2,w,h);G.clip();const z=Math.max(w/W,h/H)*(1.04+.05*(t-a));const iw=W*z;const X=-w/2-(iw-w)*cx;G.drawImage(i,X,-H*z/2,iw,H*z);G.fillStyle=INK;G.fillRect(X+.80*iw,H*z*.335,iw,H*z);G.drawImage(pics.g,X+.815*iw,H*z*.355,H*z*.12,H*z*.12);G.restore()})};
 const g=n=>get('hd',n);
 if(m==1){pic(await g(2640),380,330,600,400,-.06,0);pic(await g(3180),1540,320,600,400,.05,.12);pic(im,960,470,900,600,-.012,.22)}
 else{pic(await g(1070),330,430,460,700,-.03,0,.8);pic(await g(985),790,430,400,700,.02,.12,.42);pic(await g(1650),1230,430,430,700,-.02,.24,.35);pic(im,1650,430,400,700,.03,.36,.5)}}

// ---- openings and end card
const S3Z=2050;
function open(t){G.fillStyle=INK;G.fillRect(0,0,W,H);const hit=pr(t,.62,1);A(.55*hit,()=>dots(LIME,.35,t,40));
 const y=mix(540,905,io(pr(t,.5,1.0)));if(t<3.9){const a=mix(t<.35?0:210,120,pr(t,.5,1));const tip=pulse(0,W,y,a*ss(pr(t,.2,.45)),mix(W,480,pr(t,.5,1)),mix(200,t*520%480,pr(t,.5,1)),LIME,9,pr(t,0,.5));if(t<.55){P(ci(tip[0],tip[1],17),'#fff',0)}}
 // ink rays spinning behind the logo
 if(t>.62)at(960,440,1,t*.12,()=>{for(let i=0;i<18;i++){G.rotate(Math.PI/9);G.globalAlpha=.16*hit;G.beginPath();G.moveTo(0,0);G.lineTo(-90,-1300);G.lineTo(90,-1300);G.fillStyle=BLUE;G.fill()}G.globalAlpha=1});
 const u=t-.55;if(u>0){pose.sice(u,{rx:.10+.05*Math.sin(t*1.4),ry:.34*Math.sin(t*1.1-1.2)});const ex=ss(pr(t,3.35,3.7));gl('sice',0,-90,W,H,30,mix(mix(2500,S3Z,oe(pr(t,.6,2))),900,ex*ex))}
 [.98,1.11,1.24,1.37].forEach((q,i)=>burst([700,890,1070,1290][i],470,t,q,12,200,i%2?BLUE:LIME));burst(985,300,t,1.5,18,330,'#fff');
 if(t>1.95)for(let i=0;i<3;i++){const q=((t-1.95)*1.3+i/3)%1;A((1-q)*.8,()=>{G.beginPath();G.arc(560,560,120+q*420,2.5,3.95);G.strokeStyle=LIME;G.lineWidth=12*(1-q)+2;G.stroke()})}
 coin('ghamsu',215,250,150,2.05,t);coin('methodist',1705,250,150,2.3,t);
 if(t>2.3){tag('GHANA METHODIST STUDENTS\' UNION',400,1000,42,env(t,2.3,9,.3)*1,{r:0,bg:BONE});tag('THE METHODIST CHURCH GHANA',1530,1000,42,env(t,2.5,9,.3),{r:0,bg:GOLD})}}
function title(t){flat(LIME,t,INK,.16);const l=t-3.7;marquee('HEALTH SCREENING  +  SICE 26  +  ',60,84,t,260,INK,LIME);marquee('BLOOD PRESSURE  +  GLUCOSE  +  HB  +  COUNSELLING  +  ',1020,84,t,-300,INK,BONE);
 // scanner bar turns solid letters into outlines
 const sx=mix(-100,2050,io(pr(t,4.75,5.75))),draw=o=>{type('HEALTH',W/2,345,400,3.75,t,o);type('SCREENING',W/2,740,400,3.98,t,o)};
 G.save();G.beginPath();G.rect(sx,0,W,H);G.clip();draw({f:INK});G.restore();G.save();G.beginPath();G.rect(0,0,sx,H);G.clip();draw({f:BLUE,st:INK,lw:26});draw({f:BONE});G.restore();
 if(sx>-90&&sx<2040){const g=G.createLinearGradient(sx-240,0,sx,0);g.addColorStop(0,'rgba(232,38,28,0)');g.addColorStop(1,'rgba(232,38,28,.6)');G.fillStyle=g;G.fillRect(sx-240,102,240,876);G.fillStyle=RED;G.fillRect(sx-7,102,14,876);G.fillStyle='#fff';G.fillRect(sx-2,102,4,876)}
 ill('cuff',215,390,.8,5.5,t,99,-.1);ill('drop',360,215,.62,5.62,t,99,.1);ill('heart',1590,235,.72,5.74,t);ill('steth',1755,380,.85,5.86,t)}
function endcard(t){G.fillStyle=INK;G.fillRect(0,0,W,H);dots(BLUE,.55,t,40);const u=t-128.3;at(960,430,1,t*.12,()=>{for(let i=0;i<18;i++){G.rotate(Math.PI/9);G.globalAlpha=.2;G.beginPath();G.moveTo(0,0);G.lineTo(-90,-1300);G.lineTo(90,-1300);G.fillStyle=BLUE;G.fill()}G.globalAlpha=1});
 pulse(0,W,800,90,480,t*520%480,LIME,8,1);pose.sice(u*1.35,{rx:.08,ry:.3*Math.sin(u*1.2-1)});gl('sice',0,-130,W,H,30,mix(2700,2250,oe(pr(u,0,2))));
 coin('ghamsu',240,440,170,129.4,t);coin('methodist',1680,440,170,129.6,t);
 type('HEALTH SCREENING',W/2,935,120,129.7,t,{f:BONE,d:.02});if(t>130.2)tag('YOUR KINGDOM COME',W/2,1028,36,env(t,130.2,999),{r:0});confetti(t-128.75,70);
 A(ss(pr(t,131.9,132.35)),()=>{G.fillStyle='#000';G.fillRect(0,0,W,H)})}

// ---- front graphics: [from,to,draw]
const ST=[['BP',25.0],['GLUCOSE',37.0],['HB',60.9],['COUNSEL',69.0]];
function chart(t){ // glucose curve against the normal band
 const y0=250,x0=250,x1=1670,by=430,bh=210,k=pr(t,33.55,33.95);A(k,()=>{G.fillStyle='rgba(47,168,79,.38)';G.fillRect(x0,by,(x1-x0)*ss(k),bh);for(const y of[by,by+bh]){G.setLineDash([22,16]);line([[x0,y],[mix(x0,x1,ss(k)),y]],LEAF,7);G.setLineDash([])}T('NORMAL RANGE',x0+120,by-48,64,{f:'#d6ffdf',al:'left'});line([[x0,170],[x0,850],[x1,850]],BONE,9,k)});
 const f=u=>{const a=Math.exp(-(((u-.47)/.09)**2)),b=Math.exp(-(((u-.80)/.09)**2));return by+bh/2-a*300+b*265+16*Math.sin(u*26)};
 const u=t<34.1?mix(0,.33,pr(t,33.7,34.1)):t<35.5?mix(.33,.62,ss(pr(t,34.1,34.8))):mix(.62,1,ss(pr(t,35.5,36.5)));const p=[];for(let i=0;i<=160;i++){const v=i/160*u;p.push([mix(x0+10,x1-20,v),f(v)])}line(p,INK,26);const q=line(p,LIME,14);P(ci(q[0],q[1],20+4*Math.sin(t*14)),'#fff',7);
 const px=v=>mix(x0+10,x1-20,v);if(t>34.35){tag('ABOVE',px(.47),150,76,env(t,34.35,999),{bg:RED,f:'#fff'});burst(px(.47),255,t,34.4,14,150,RED);arrow(px(.47)+190,330,px(.47)+190,180,ss(pr(t,34.4,34.7)),RED)}if(t>35.85){tag('BELOW',px(.8),905-85,76,env(t,35.85,999),{bg:SKY});arrow(px(.8)+190,650,px(.8)+190,800,ss(pr(t,35.9,36.2)),SKY)}
 ill('drop',330,330,.6,33.8,t)}
function route(t,t0,y=560){const p=[];for(let i=0;i<=80;i++){const u=i/80;p.push([mix(330,1500,u),y+110*Math.sin(u*6.1)])}const k=io(pr(t,t0,t0+.5));line(p,INK,64,k);line(p,'#3a3a48',50,k);G.setLineDash([26,26]);line(p,LIME,7,k);G.setLineDash([]);const u=ss(pr(t,t0+.35,t0+1.65)),i=Math.min(79,u*80|0),q=p[i],q2=p[i+1];return[mix(q[0],q2[0],u*80-i||0),mix(q[1],q2[1],u*80-i||0),Math.atan2(q2[1]-q[1],q2[0]-q[0])]}
const quote=(q,y)=>t=>{};
const F=[
 [6.6,7.05,t=>ill('hand',1660,880,.0,6.6,t)],
 [7.1,8.55,t=>{ill('bubble',1330,330,1.35,7.2,t,8.5,.03,BONE,1);if(t<8.4&&t>7.3){T('HI',1270,322,120,{f:INK});ill('hand',1460,320,.85,7.3,t,8.45)}}],
 [8.6,10.05,t=>{coin('ghamsu',1730,730,118,8.8,t);marquee('SOULS  +  SERVICE  +  SICE 2026  +  '.replace('SOULS  +  SERVICE  +  ','HEALTH  +  '),52,66,t,300,LIME,INK)}],
 [10.3,13.45,t=>{const k=spring(t-10.4,.22,7),r=(1-k)*1.4+.03*Math.sin(t*2.6),o=ss(pr(t,11.62,11.86));A(t<11.9?1:0,()=>{G.save();G.translate(1560,-40-o*900);G.rotate(r);line([[0,-60],[-70,330]],INK,36);line([[0,-60],[-70,330]],BLUE,24);line([[0,-60],[70,330]],INK,36);line([[0,-60],[70,330]],BLUE,24);P(rr(-230,320,460,560,22),'#fff',12);P(rr(-230,320,460,130,22),BLUE,10);T('SICE 26',0,388,84,{f:'#fff'});G.save();G.translate(0,545);P(ci(0,0,72),LIME,9);G.scale(.5,.5);I.steth();G.restore();type('MAAME ARABA',0,672,76,11.2,t,{f:INK});type('ESSON',0,765,96,11.4,t,{f:RED});T('MEDICAL TEAM',0,842,34,{f:INK,w:800});G.restore()})}],
 [11.9,13.46,t=>{ill('star',1730,140,.8,12.5,t);ill('star',760,820,.5,12.6,t)}],
 [13.5,15.4,t=>{for(let i=0;i<6;i++){const a=t*.9+i*1.047;ill(icons[i],1560+Math.cos(a)*250,560+Math.sin(a)*170,.52,14.2+i*.07,t)}ill('cross',1560,560,1.0,14.1,t)}],
 [15.5,17.0,t=>{const p=[];for(let i=0;i<=40;i++){const a=Math.PI*(1+i/40);p.push([960+Math.cos(a)*760,620+Math.sin(a)*470])}G.setLineDash([4,28]);line(p,LIME,11,pr(t,15.55,16));G.setLineDash([]);const u=mix(.05,.68,ss(pr(t,15.6,16.6))),a=Math.PI*(1+u);at(960+Math.cos(a)*760,620+Math.sin(a)*470,1.05*back(pr(t,15.55,15.9)),0,()=>I.sun(t));tag('THIS AFTERNOON',400,150,84,env(t,16.2,17),{})}],
 [17.05,18.0,t=>{const k=back(pr(t,17.1,17.4)),x0=mix(-60,70,k),y0=mix(-60,40,k),x1=mix(1980,1560,k),y1=mix(1140,800,k);for(const[x,y,a,b]of[[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]])for(const[c,l]of[[INK,28],[LIME,15]])line([[x+a*130,y],[x,y],[x,y+b*130]],c,l);const f=pr(t,17.4,17.62);at(1680,mix(-300,330,f*f),1.35,0,()=>I.pin());for(let i=0;i<3;i++){const q=pr(t,17.62+i*.09,18.1+i*.09);A(1-q,()=>{if(q>0){G.beginPath();G.ellipse(1680,510,40+q*230,12+q*66,0,0,7);G.strokeStyle=LIME;G.lineWidth=10;G.stroke()}})}}],
 [18.45,19.26,t=>{ill('clip',1500,470,2.1,18.4,t,99,.03);['BLOOD PRESSURE','GLUCOSE','HB LEVEL','COUNSELLING'].forEach((s,i)=>{const q=18.55+i*.1,y=300+i*125,k=back(pr(t,q,q+.2));if(t<q)return;P(rr(1290,y-34,64,64,6),LIME,8);if(t>q+.12)line([[1303,y-2],[1318,y+16],[1346,y-22]],INK,11,pr(t,q+.12,q+.25));at(1380,y+2,1,0,()=>{G.scale(k,1);T(s,0,0,45,{f:INK,al:'left'})})})}],
 [19.3,21.1,t=>{if(t>20.35){ring(1010,655,185,130,t,20.35);arrow(1560,330,1230,580,ss(pr(t,20.5,20.8)));tag('READY TO CHECK',1520,280,68,env(t,20.45,999))}else{ill('steth',1500,400,1.6,19.4,t,20.1);}}],
 [21.15,22.5,t=>{ill('cuff',1480,560,1.55,21.25,t,99,-.05);ill('gauge',1740,770,.95,21.6,t);type('BLOOD',1420,170,150,21.15,t,{f:INK});type('PRESSURE',1420,320,150,21.3,t,{f:INK});ill('heart',1230,800,.7,21.8,t)}],
 [22.55,24.5,t=>{pose.bp((t-22.7)*1.5,pr(t,22.65,23.15));gl('bp',760,60,1160,860,30,8.6);tag('SYS / DIA',1340,130,60,env(t,23.6,999),{bg:BLUE,f:'#fff'})}],
 [24.52,25.85,t=>{ring(1290,330,420,260,t,24.62);tag('DIGITAL BP MONITOR',560,190,78,env(t,24.7,999));arrow(640,270,860,360,ss(pr(t,24.8,25.1)));pulse(0,W,760,130,520,t*700%520,RED,9,1)}],
 [25.9,27.75,t=>{type('READING IT',440,130,130,25.95,t,{f:LIME});[['120','TOP: HEART SQUEEZES',RED,26.2],['80','BOTTOM: HEART RESTS',SKY,26.55]].forEach(([n,s,c,q],i)=>{const y=370+i*300,k=back(pr(t,q,q+.3));if(t<q)return;at(70,y,1,0,()=>{G.scale(k,1);P(rr(0,-125,760,250,4),INK,0);G.fillStyle=c;G.fillRect(0,-125,20,250);T(n,60,-20,170,{f:c,al:'left'});T(s,60,92,46,{f:BONE,al:'left'})});at(680,y-20,(i?.75:.85+.18*Math.max(0,Math.sin(t*8)))*k,0,()=>I.heart(i?0:t))})}],
 [27.8,29.15,t=>{const k=io(pr(t,27.85,28.2))*(1-io(pr(t,28.85,29.15)));P(rr(-20,330,1500*k,330,2),INK,0);G.fillStyle=LIME;G.fillRect(-20,330,1500*k,12);G.fillRect(-20,648,1500*k,12);if(k>.5){T('2',190,498,300,{f:LIME});type('GLUCOSE CHECK',860,498,190,28.1,t,{f:BONE})}ill('drop',1640,480,1.9,28.2,t,29.1)}],
 [30.9,33.5,t=>{pose.glu(t-31.2,pr(t,31.05,31.6));G.save();gl('glu',-30,60,800,900,30,9.6);G.restore();tag('GLUCOMETER',1130,770,92,env(t,32.35,999));arrow(880,700,640,600,ss(pr(t,32.55,32.85)))}],
 [33.55,37.25,t=>A(1-pr(t,37.1,37.25),()=>chart(t))],
 [37.25,38.88,t=>{A(ss(pr(t,37.2,37.35)),()=>flat(BLUE,t,INK,.3));for(let i=0;i<9;i++)ill('bolt',0,0,0,0,t);const q=route(t,37.4);ill('kit',300,400,.85,37.35,t);ill('hospital',1570,400,1.25,37.5,t);if(t>37.7)at(q[0],q[1]-60,1,q[2]*.5,()=>I.ambulance(t));tag('REFERRED',960,190,110,env(t,37.6,999))}],
 [40.8,42.25,t=>{const k=back(pr(t,40.85,41.15));at(1420,350,k,.02,()=>{P(rr(-430,-250,860,500,26),'#25252f',14);P(rr(-390,-210,780,400,10),INK,6);G.save();G.beginPath();G.rect(-385,-205,770,390);G.clip();pulse(-385,150,-90,90,260,t*330%260,LIME,7);pulse(-385,130,70,55,190,t*300%190,SKY,7);T('72',290,-95,130,{f:LIME});T('98%',285,75,96,{f:SKY});G.restore();P(ci(395,-228,7),(t*4|0)%2?RED:'#500',0)});tag('MONITORED',1420,650,80,env(t,41.0,999))}],
 [42.3,44.15,t=>{pose.pill(t-42.35);gl('pill',0,0,W,H,40,12);ill('bottle',330,520,1.9,42.35,t,99,-.1);tag('MEDICATION',1540,180,84,env(t,42.6,999))}],
 [44.2,46.2,t=>{if(t>44.75){burst(1420,390,t,44.95,20,430);const k=spring(t-44.85,.4,14);at(1420,390,2.3*k,(1-k)*-.6,()=>I.check(pr(t,45.0,45.25)));for(let i=0;i<7;i++)ill('star',1420+Math.cos(i*.9)*(350),390+Math.sin(i*.9)*300,.28+.2*h1(i),45.1+i*.05,t)}}],
 [46.25,48.35,t=>{ill('heart',300,330,1.3,46.4,t);ill('star',1560,260,1.0,46.5,t);ill('star',1720,480,.55,46.6,t);const k=back(pr(t,46.7,47.0));at(960,900,k,-.015,()=>{P(rr(-700,-90,1400,180,3),INK,0);['BP','GLUCOSE','HB','COUNSEL'].forEach((s,i)=>{const x=-520+i*347,d=i<2;P(rr(x-160,-62,320,124,3),d?LIME:'#2b2b38',0);T(s,x+(d?26:0),4,66,{f:d?INK:'#8d889c'});if(d)line([[x-128,2],[x-112,20],[x-82,-20]],INK,12,pr(t,47+i*.15,47.2+i*.15))})})}],
 [48.4,50.8,t=>{if(t<49.55)tag('STATION 3',340,170,96,env(t,48.55,49.55),{bg:RED,f:'#fff'})}],
 [50.85,52.7,t=>{const k=back(pr(t,50.95,51.25));at(1560,480,k,0,()=>{P(rr(-90,-360,180,700,90),'#fff',14);G.save();G.clip(rr(-76,-346,152,672,76));G.fillStyle='#ffd3cf';G.fillRect(-90,-360,180,720);G.fillStyle='rgba(47,168,79,.45)';G.fillRect(-90,-190,180,200);const y=mix(330,-100,ss(pr(t,51.2,52.1)))+8*Math.sin(t*4);G.fillStyle=RED;G.beginPath();G.moveTo(-90,360);for(let x=-90;x<=90;x+=6)G.lineTo(x,y+8*Math.sin(x*.05+t*7));G.lineTo(90,360);G.fill();G.restore();for(let i=0;i<8;i++)line([[-88,-280+i*80],[-50,-280+i*80]],INK,8)});if(t>52)tag('NORMAL',1270,420,100,env(t,52.05,999),{bg:LEAF,f:'#fff'});T('HB',1560,95,90,{f:RED,st:'#fff',lw:18})}],
 [52.75,54.05,t=>{ill('bubble',1580,290,1.6,52.95,t,99,.02,LIME,1);if(t>53.15){type("YOU'RE",1580,232,98,53.15,t,{f:INK,d:.02});type('NORMAL',1580,342,98,53.25,t,{f:INK,d:.02})}}],
 [54.35,58.0,t=>A(1-pr(t,57.75,58),()=>{const n=(s,x,y,k,c,f=INK)=>tag(s,x,y,92,k,{bg:c,f,r:0});n('HB LEVEL',330,440,env(t,54.4,999),BONE);arrow(560,400,800,250,ss(pr(t,54.6,54.85)),LEAF);arrow(560,480,800,640,ss(pr(t,54.75,55.0)),RED);n('NORMAL',1000,220,env(t,54.75,999),LEAF,'#fff');ill('bubble',1470,210,.8,54.95,t,99,0,LIME,-1);if(t>55.1)T('TELL THEM',1470,202,56,{f:INK});arrow(1185,220,1300,220,ss(pr(t,54.9,55.1)),LEAF);n('ABNORMAL',1010,660,env(t,55.0,999),RED,'#fff');arrow(1235,660,1350,640,ss(pr(t,56.0,56.3)),RED);ill('hospital',1610,600,1.15,56.3,t);const u=ss(pr(t,56.2,57.5));if(t>56.05&&u<1)at(mix(1000,1440,u),800,.9,0,()=>I.ambulance(t));if(t>54.9)burst(1010,660,t,55.0,16,300,RED)})],
 [58.3,61.0,t=>{ill('kit',300,740,1.05,58.8,t,99,-.08);ill('strip',1610,700,1.05,59.2,t,99,.12);ill('lancet',1420,830,.75,59.35,t,99,.4);ill('vial',1770,850,.75,59.5,t,99,-.2,pr(t,59.7,60.7))}],
 [61.1,62.88,t=>{type('HAEMOGLOBIN',1480,210,128,61.15,t,{f:'#fff'});pose.rbc(t*.5);gl('rbc',1090,280,800,440,46,7);type('CARRIES OXYGEN',1480,790,96,61.6,t,{f:INK});}],
 [62.95,64.25,t=>{const x=1060;for(let i=0;i<5;i++){const u=((t-62.9)*.5+i/5)%1;at(mix(200,1500,u),770+30*Math.sin(u*9),.62*Math.sin(u*3.14),0,()=>{P(ci(0,0,100,78),RED,11);P(ci(0,0,48,34),'#a80f08',0);T('O₂',0,4,62,{f:'#fff',w:900})})}tag('LUNGS TO MUSCLES TO MIND',850,950,84,env(t,63.1,999),{bg:BONE})}],
 [64.3,66.25,t=>{ill('clip',420,500,2.2,64.3,t,99,-.03);['BP','GLUCOSE','HB'].forEach((s,i)=>{const q=64.55+i*.22,y=330+i*170;if(t<q)return;at(250,y,back(pr(t,q,q+.22)),0,()=>{P(ci(0,0,52),LIME,9);line([[-24,2],[-6,20],[28,-20]],INK,14,pr(t,q+.1,q+.25))});T(s,335,y+3,100,{f:INK,al:'left'})});if(t>65.1)at(560,790,back(pr(t,65.15,65.35))*1,-.12,()=>{P(rr(-190,-62,380,124,6),null,14,RED);T('ALL DONE',0,4,84,{f:RED})})}],
 [66.35,67.6,t=>{ill('book',960,860,.0,66.6,t);ill('book',300,760,1.05,66.6,t,99,-.1);ill('star',1640,740,.8,66.8,t)}],
 [67.7,70.45,t=>{ill('bubble',600,230,1.0,67.85,t,99,-.03,LIME,-1);ill('bubble',1600,170,.8,68.3,t,99,.03,BONE,1);if(t>68)for(let i=0;i<3;i++)P(ci(540+i*60,222+14*Math.sin(t*9-i),18),INK,0);if(t>68.4)at(1600,165,.62,0,()=>I.heart(t));if(t>69.1)tag('STATION 4: COUNSELLING',430,520,60,env(t,69.1,999),{bg:BLUE,f:'#fff'})}],
 [71.0,74.0,t=>{if(t<72.05){ill('gauge',1500,380,1.7,71.05,t,72.1)}else{ill('sugar',800,260,1.3,72.08,t);burst(800,260,t,72.1,18,260);ill('sugar',610,470,.6,72.2,t);ill('sugar',985,470,.6,72.3,t)}}],
 [74.6,76.12,t=>{const k=spring(t-74.6,.4,13);for(let i=0;i<9;i++){const p=((t*1.15+h1(i))%1),s=i%2?1:-1,y=170+i*78,hit=.62,x=p<hit?mix(s*1100,s*300,p/hit):mix(s*300,s*760,(p-hit)/(1-hit));A(p<hit?1:1-(p-hit)/(1-hit),()=>at(960+x,y+(p>hit?(p-hit)*-200:0),1,p>hit?p*9*s:0,()=>{P(`M${-s*70} 0L${s*10} -40V-16H${s*80}V16H${s*10}V40Z`,RED,9)}));if(p>hit&&p<hit+.12)at(960+s*290,y,.35,i,()=>I.star())}at(960,450,2.1*k,.03*Math.sin(t*9),()=>I.shield());tag('NO COMPLICATIONS',960,95,80,env(t,75.1,999))}],
 [76.2,77.5,t=>{ill('book',1530,300,1.15,76.35,t,99,.06);for(let i=0;i<6;i++){const u=((t-76.4)*.7+i/6)%1;if(t>76.6)A(Math.sin(u*3.14),()=>at(1420+i*42,200-u*200,.35,0,()=>I[icons[i]](t)))}}],
 [79.7,81.85,t=>{at(1420,500,1,0,()=>{G.beginPath();G.rect(-440,-500,940,1080);G.clip();G.globalAlpha*=.25;G.rotate(t*.3);for(let i=0;i<12;i++){G.rotate(Math.PI/6);G.fillStyle='#fff';G.beginPath();G.moveTo(0,0);G.lineTo(-70,-900);G.lineTo(70,-900);G.fill()}});ill('plate',1420,510,1.65,80.35,t);type('GOOD DIET',1420,130,150,81.25,t,{f:'#fff',st:INK,lw:18});if(t>80.6){at(1010,520,1,0,()=>{P(rr(-9,-20,18,280,9),'#fff',8);for(const x of[-32,0,32])P(rr(x-7,-170,14,150,7),'#fff',7);P(rr(-40,-50,80,40,14),'#fff',8)});}}],
 [81.95,84.0,t=>{const y=mix(1120,560,ss(pr(t,82.6,83.7)));for(let j=0;j<3;j++){G.globalAlpha=.55;G.fillStyle=['#0c4fc4','#2F8DFF','#6DB9FF'][j];G.beginPath();G.moveTo(0,H);for(let x=0;x<=W;x+=16)G.lineTo(x,y+j*34+24*Math.sin(x*.005+t*(3+j)+j*2)+9*Math.sin(x*.013-t*4));G.lineTo(W,H);G.fill()}G.globalAlpha=1;ill('glass',1130,420,1.9,82.15,t,99,.04,t,ss(pr(t,82.5,83.6)));if(t>83.0)tag('ENOUGH WATER',470,200,96,env(t,83.0,999),{bg:SKY});for(let i=0;i<14;i++){const u=(t*.6+h1(i))%1;at(h1(i+3)*W,mix(1080,y+60,u),(.08+.16*h1(i+6)),0,()=>P(ci(0,0,100),'rgba(255,255,255,.4)',12,'#fff'))}}],
 [85.45,86.88,t=>{[['EAT','plate',LEAF,.95],['DRINK','glass','#0c4fc4',1.15],['REST','moon','#241d63',1.15]].forEach(([s,n,c,z],i)=>{const k=io(pr(t,85.45+i*.1,85.85+i*.1)),x=640*i,y=(1-k)*(i%2?-1080:1080);G.save();G.translate(0,y);G.beginPath();G.rect(x,0,640,H);G.clip();G.fillStyle=c;G.fillRect(x,0,640,H);dots(INK,.2,t);at(x+320,410,z*1.15,.04*Math.sin(t*3+i),()=>I[n](t,.75));T(s,x+320,800,230,{f:BONE,st:INK,lw:26});G.restore();G.fillStyle=INK;if(i)G.fillRect(x-7,0,14,H*k)})}],
 [87.05,89.2,t=>{const k=io(pr(t,87.1,87.45));G.fillStyle=INK;G.globalAlpha=.55;G.fillRect(0,0,W,H*k);G.globalAlpha=1;type('VOICES OF',W/2,330,230,87.15,t,{f:BONE});type('THE COMMUNITY',W/2,600,290,87.35,t,{f:LIME});pulse(0,W,860,90,480,t*520%480,LIME,8,pr(t,87.3,88));coin('methodist',235,215,120,87.7,t)}],
 [89.25,92.1,(t,f)=>{at(960,940,back(pr(t,89.4,89.7)),0,()=>{P(rr(-420,-70,840,140,70),INK,0);wave(-300,0,680,96,f,LIME);at(-355,0,.42,0,()=>{P(rr(-30,-90,60,120,30),RED,12);P('M-55 -10A55 55 0 0 0 55 -10M0 45V90M-36 92H36',null,14,BONE)})});tag('COMMUNITY MEMBERS',330,110,60,env(t,89.6,999))}],
 [92.15,96.7,t=>{quoteCard(0,t)}],
 [97.4,99.65,(t,f)=>{type('CARE IN ACTION',W/2,945,170,97.5,t,{f:LIME,st:INK,lw:22})}],
 [99.7,102.35,(t,f)=>{frameInk(t,99.8);at(1460,800,back(pr(t,100,100.3)),0,()=>wave(-330,0,660,150,f,LIME))}],
 [102.4,104.55,(t,f)=>{ill('bubble',770,170,.0,102.5,t);at(960,930,back(pr(t,102.5,102.8)),0,()=>wave(-520,0,1040,170,f,BONE));ill('heart',960,190,.95,102.7,t)}],
 [104.6,108.1,t=>{film(t);tag('SERVED WITH LOVE',W/2,920,104,env(t,105.0,999))}],
 [108.2,112.4,(t,f)=>{if(t<109.9){at(960,940,back(pr(t,108.3,108.6)),0,()=>wave(-420,0,840,150,f,LIME))}quoteCard(1,t)}],
 [112.5,116.1,t=>{const L=['BLOOD PRESSURE','GLUCOSE','HB LEVEL','COUNSELLING'],N=['cuff','drop','vial','book'],Z=[.33,.62,.42,.40];L.forEach((s,i)=>{const q=112.65+i*.22,k=spring(t-q,.6,13);if(t<q)return;at(mix(-700,60,Math.min(k,1.05)),165+i*195,1,0,()=>{P(rr(0,-80,690,160,3),[LIME,BONE,LIME,BONE][i],9);at(95,0,Z[i],0,()=>I[N[i]](t));T(s,185,4,70,{f:INK,al:'left'});if(t>q+.5)at(690,-10,.42*spring(t-q-.5,.4,15),0,()=>I.check(pr(t,q+.55,q+.75)))})})}],
 [116.7,119.2,t=>type('ONE COMMUNITY',W/2,945,170,116.7,t,{f:INK})],
 [119.25,122.0,t=>{if(t>120.8)for(let i=0;i<12;i++){const u=pr(t,120.85+h1(i)*.5,122.3+h1(i)*.5);if(u>0&&u<1)at(140+i*150+30*Math.sin(t*4+i),mix(1150,-150,u),.35+.35*h1(i+2),.3*Math.sin(t*3+i),()=>P(heartP,RED,13))}quoteCard(2,t)}],
 [122.05,125.05,(t,f)=>{coin('methodist',250,820,165,122.4,t);if(t>122.6)tag('THE METHODIST CHURCH GHANA',930,960,72,env(t,122.6,999),{bg:GOLD,r:0})}],
 [125.1,128.6,t=>{confetti(t-125.2,120);coin('ghamsu',1750,700,145,125.5,t);if(t>126.1)tag('AMBASSADORS IN UNITY & LOVE',800,955,92,env(t,126.1,999),{r:-.015})}],
];
function frameInk(t,t0){const k=ss(pr(t,t0,t0+.6));const p=[[60,60],[1860,60],[1860,890],[60,890],[60,55]];line(p,INK,34,k);line(p,LIME,18,k)}
function film(t){G.fillStyle=INK;for(const x of[0,1770])G.fillRect(x,0,150,H);G.fillStyle=BONE;for(let i=-1;i<12;i++)for(const x of[45,1815])G.fillRect(x,i*110+(t*260)%110,60,62)}
function quoteCard(i,t){const q=TL.quotes[i];if(t<q.w[0][0]-.5||t>q.e+.25)return;const k=Math.min(io(pr(t,q.w[0][0]-.5,q.w[0][0]-.1)),1-ss(pr(t,q.e,q.e+.2)));G.save();G.translate(0,(1-k)*420);G.fillStyle=INK;G.beginPath();G.moveTo(0,745);G.lineTo(W,695);G.lineTo(W,H);G.lineTo(0,H);G.fill();line([[0,745],[W,695]],LIME,14);T('“',110,880,330,{f:LIME});
 const ws=q.w.map(w=>w[1].toUpperCase()),sz=124,W2=ws.map(w=>tw(w,sz)),g=34;let x=W/2-(W2.reduce((a,b)=>a+b,0)+g*(ws.length-1))/2;ws.forEach((w,j)=>{const a=pr(t,q.w[j][0]-.04,q.w[j][0]+.18),nx=q.w[j+1]?.[0]??q.e;if(a>0)at(x+W2[j]/2,852+(1-back(a))*50,mix(.6,1,back(a)),0,()=>T(w,0,0,sz,{f:t<nx?LIME:BONE}));x+=W2[j]+g});
 A(pr(t,q.w[0][0]+.2,q.w[0][0]+.6),()=>T(q.en,W/2,990,58,{f:'#b9b4c8'}));G.restore()}
function hud(t){if(t<21.2||t>76||(t>29&&t<30.95)||(t>48.35&&t<50.85)||(t>58&&t<61.05)||(t>66.1&&t<67.7)||(t>25.85&&t<27.75)||(t>33.5&&t<38.9)||(t>46.2&&t<48.35)||(t>54.2&&t<58.1)||(t>74.2))return;const k=Math.min(back(pr(t,21.2,21.6)),1);let x=60;ST.forEach(([s,d],i)=>{const on=t>=d,w=tw(s,34)+(on?74:40);at(x+w/2,46-(1-k)*120+(i%2?0:0),on?1+.25*Math.max(0,1-(t-d)*3)*(t>d?1:0):1,0,()=>{P(rr(-w/2,-28,w,56,2),on?LIME:INK,5);T(s,on?16:0,2,34,{f:on?INK:BONE});if(on)line([[-w/2+16,2],[-w/2+25,12],[-w/2+41,-11]],INK,7)});x+=w+14})}
function captions(t){for(const g of TL.groups){const t0=g.w[0].t;if(t<t0-.05||t>g.e)continue;const out=ss(pr(t,g.e-.1,g.e)),sz=88,gap=40,ws=g.w.map(w=>w.w.replace(/[.,]$/,'').toUpperCase()),Wd=ws.map(w=>tw(w,sz)),tot=Wd.reduce((a,b)=>a+b,0)+gap*(ws.length-1);let x=W/2-tot/2;G.save();G.translate(0,out*30);G.globalAlpha=1-out;
  g.w.forEach((w,i)=>{const n=g.w[i+1]?.t??g.e,a=pr(t,w.t-.05,w.t+.16);if(a>0){const act=t<n,b=back(a),cx=x+Wd[i]/2;at(cx,965+(1-b)*46,mix(.55,1,b)*(w.k&&act?1.08:1),act?(1-b)*.2*(i%2?1:-1)-(w.k?.025:0):0,()=>{if(act){const c=w.x?RED:LIME;G.fillStyle=INK;G.fillRect(-Wd[i]/2-15+7,-56+8,Wd[i]+30,116);P(rr(-Wd[i]/2-15,-56,Wd[i]+30,116,3),c,6);T(ws[i],0,6,sz,{f:w.x?'#fff':INK})}else T(ws[i],0,6,sz,{f:w.k?LIME:'#fff',st:INK,lw:20});if(w.x&&t>71.75)line([[-Wd[i]/2-16,14],[Wd[i]/2+16,-8]],RED,14,pr(t,71.75,71.95))})}x+=Wd[i]+gap});G.restore()}}

async function frame(f){const t=f/30,S=TL.shots;let k=0;while(k+1<S.length&&S[k+1].f<=f)k++;
 // which transition, if any, covers this frame
 let tr=null;for(const j of[k,k+1])if(S[j]&&S[j].n){const h=S[j].n/2;if(f>=S[j].f-h&&f<S[j].f+h)tr={j,p:(f-S[j].f+h+.5)/S[j].n,n:S[j].tr}}
 if(tr){await renderShot(tr.j-1,f,CA);await renderShot(tr.j,f,CB);const c=trans(CA.canvas,CB.canvas,tr.p,tr.n);ctx(O);O.setTransform(1,0,0,1,0,0);O.globalAlpha=1;O.drawImage(c,0,0)}else await renderShot(k,f,O);
 ctx(O);O.globalAlpha=1;O.save();
 const kk=KICK.reduce((m,q)=>{const d=t-q;return d>=0&&d<.35?Math.max(m,1-d/.35):m},0);if(kk)O.translate(5*kk*Math.sin(f*2.1),4*kk*Math.cos(f*2.7));
 for(const[a,b,fn]of F)if(t>=a&&t<=b){O.save();const e=pr(t,b-.12,b);fn(t,f);O.restore();O.globalAlpha=1}
 O.restore();hud(t);captions(t);
 // 1.2 px of life: grain, vignette, progress line
 O.globalAlpha=.5;O.drawImage(vig,0,0);O.globalAlpha=.05;O.globalCompositeOperation='overlay';O.drawImage(grain,-(f*137%512),-(f*211%512));O.globalCompositeOperation='source-over';O.globalAlpha=1;
 if(t>7&&t<128.5){O.fillStyle=LIME;O.fillRect(0,H-8,W*(t-7)/121.5,8)}
}
window.init=async()=>{[TL,ENV,SICE]=await Promise.all(['tl.json','env.json','sice.json'].map(u=>fetch(u).then(r=>r.json())));await Promise.all(['90px Anton','90px Anton','800 40px Archivo'].map(f=>document.fonts.load(f,'Aɛɔ')));
 for(const b of SICE.bone)b.p=new Path2D(b.d);const j=f=>new Path2D(SICE.lime.filter(b=>f(b.box)).map(b=>b.d).join(''));SICE.pc=j(b=>b[0]>-90&&b[2]<135);SICE.p26=j(b=>b[0]>350);SICE.pm=j(b=>b[0]>-420&&b[2]<-230&&b[3]>=40);SICE.pb=j(b=>b[2]<-370&&b[0]<-400);
 pics.g=await load('ghamsu.png');await init3(SICE);trans=makeTrans(W,H);KICK=TL.groups.flatMap(g=>g.w).filter(w=>w.k).map(w=>w.t);
 const v=mkc();const g=v.createRadialGradient(W/2,H/2,520,W/2,H/2,1180);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.75)');v.fillStyle=g;v.fillRect(0,0,W,H);vig=v.canvas;
 const n=document.createElement('canvas');n.width=W+512;n.height=H+512;const q=n.getContext('2d'),s=document.createElement('canvas');s.width=s.height=256;const z=s.getContext('2d'),d=z.createImageData(256,256);for(let i=0;i<65536;i++){const x=h1(i*1.37)*255;d.data.set([x,x,x,255],i*4)}z.putImageData(d,0,0);q.fillStyle=q.createPattern(s,'repeat');q.fillRect(0,0,n.width,n.height);grain=n};
window.frame=async n=>{await frame(n);const b=await new Promise(r=>O.canvas.toBlob(r,'image/jpeg',.94));await fetch('/save/'+n,{method:'POST',body:b})};

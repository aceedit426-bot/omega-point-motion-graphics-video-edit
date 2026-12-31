// shared maths, palette, type and ink-style illustrations
export const W=1920,H=1080,LIME='#DCE32A',BONE='#DCD8E6',INK='#0B0B10',BLUE='#1F45D8',RED='#E8261C',GOLD='#EDB329',SKY='#6DB9FF',LEAF='#2FA84F';
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,pr=(t,a,b)=>cl((t-a)/(b-a)),ss=x=>x*x*(3-2*x),io=x=>x<.5?8*x**4:1-Math.pow(-2*x+2,4)/2,oe=x=>x>=1?1:1-Math.pow(2,-10*x);
export const spring=(x,z=.42,w=15)=>x<=0?0:1-Math.exp(-z*w*x)*(Math.cos(w*x)+z*Math.sin(w*x));
export const back=x=>{x=cl(x);const c=1.9;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
export const h1=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
export const env=(t,a,b,i=.35,o=.2)=>t<a||t>b?0:Math.min(back(pr(t,a,a+i)),1-ss(pr(t,b-o,b)));
let g;export const use=c=>{g=c};
export const at=(x,y,s,r,f,sy)=>{if(!s)return;g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(s,sy??s);f();g.restore()};
const fam=w=>w?'Archivo':'Anton';
export const font=(s,w)=>g.font=w?`${w} ${s}px Archivo`:`${s}px Anton`;
export function T(s,x,y,size,o={}){font(size,o.w);g.textAlign=o.al||'center';g.textBaseline=o.bl||'middle';g.lineJoin='round';g.letterSpacing=(o.ls||0)+'px';
 if(o.st){g.strokeStyle=o.st;g.lineWidth=o.lw||size*.14;g.strokeText(s,x,y)}if(o.f!==null){g.fillStyle=o.f||BONE;g.fillText(s,x,y)}g.letterSpacing='0px'}
export const tw=(s,size,w)=>{font(size,w);return g.measureText(s).width};
// ink helpers
export const P=(d,f,lw=9,st=INK)=>{const p=typeof d=='string'?new Path2D(d):d;g.lineJoin=g.lineCap='round';if(f){g.fillStyle=f;g.fill(p)}if(lw){g.strokeStyle=st;g.lineWidth=lw;g.stroke(p)}};
export const rr=(x,y,w,h,r)=>{const p=new Path2D;p.roundRect(x,y,w,h,r);return p};
export const ci=(x,y,r,b=r,a=0)=>{const p=new Path2D;p.ellipse(x,y,r,b,a,0,7);return p};
export const line=(pts,c,lw,k=1)=>{let L=0;const D=[0];for(let i=1;i<pts.length;i++)D.push(L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const e=L*cl(k);g.beginPath();g.moveTo(...pts[0]);let q=pts[0];for(let i=1;i<pts.length;i++){if(D[i]<=e){g.lineTo(...pts[i]);q=pts[i]}else{const u=(e-D[i-1])/(D[i]-D[i-1]);q=[mix(pts[i-1][0],pts[i][0],u),mix(pts[i-1][1],pts[i][1],u)];g.lineTo(...q);break}}g.strokeStyle=c;g.lineWidth=lw;g.lineJoin=g.lineCap='round';g.stroke();return q};
// one heartbeat, u in 0..1 -> -1..1
export const ecg=u=>{const b=(c,w,a)=>a*Math.exp(-(((u-c)/w)**2));return b(.2,.035,.12)-b(.36,.012,.18)+b(.4,.016,1)-b(.44,.014,.42)+b(.62,.05,.22)};
export function pulse(x0,x1,y,amp,per,ph,c=LIME,lw=8,k=1,glow=1){const p=[];for(let x=x0;x<=x1;x+=5){const u=(((x-ph)/per)%1+1)%1;p.push([x,y-ecg(u)*amp])}
 if(glow){g.globalAlpha*=.22;line(p,c,lw*3.4,k);g.globalAlpha/=.22}return line(p,c,lw,k)}
export const heartP=new Path2D('M0 78C-120 -5 -88 -95 -42 -95C-14 -95 0 -72 0 -58C0 -72 14 -95 42 -95C88 -95 120 -5 0 78Z');
export const dropP=new Path2D('M0 -110C40 -45 70 -5 70 38A70 70 0 0 1 -70 38C-70 -5 -40 -45 0 -110Z');
const shine=(d,lw=9)=>P(d,null,lw,'#fff');
export const I={
 heart(t){const b=1+.13*Math.max(0,ecg((t*1.25)%1))+.05*Math.max(0,ecg((t*1.25+.8)%1));g.scale(b,b);P(heartP,RED,11);shine('M-62 -40C-62 -62 -50 -70 -38 -70')},
 drop(){P(dropP,RED,11);shine('M-38 45A40 40 0 0 0 -12 76')},
 cross(){P('M-34 -100H34V-34H100V34H34V100H-34V34H-100V-34H-34Z',RED,11);shine('M-16 -80V-60')},
 cuff(t){const s=1+.05*Math.sin(t*5);P('M-210 30C-120 -20 40 -40 190 -30C225 -28 225 40 190 44C60 50 -80 80 -200 120Z','#7A4A2E',10);
  g.save();g.translate(-20,8);g.rotate(-.12);g.scale(1,s);P(rr(-75,-72,150,140,20),BLUE,11);P('M-40 -72V68M40 -72V68',null,5,'rgba(255,255,255,.35)');P(rr(-22,-26,44,44,8),LIME,7);g.restore();
  P('M20 60C40 150 120 150 150 110',null,20);P('M20 60C40 150 120 150 150 110',null,9,LIME)},
 gauge(t){P(ci(0,0,110),BONE,12);for(let i=0;i<9;i++){const a=-3.9+i*.58;P(`M${Math.cos(a)*84} ${Math.sin(a)*84}L${Math.cos(a)*98} ${Math.sin(a)*98}`,null,6)}const a=-3.9+2.6+.9*Math.sin(t*2.2);P(`M0 0L${Math.cos(a)*76} ${Math.sin(a)*76}`,null,10,RED);P(ci(0,0,13),INK,0)},
 steth(){P('M-90 -110C-110 -20 -70 30 -30 30C10 30 50 -20 30 -110',null,24);P('M-90 -110C-110 -20 -70 30 -30 30C10 30 50 -20 30 -110',null,11,LIME);P('M-30 30C-30 130 70 140 90 60',null,24);P('M-30 30C-30 130 70 140 90 60',null,11,LIME);P(ci(92,35,36),BONE,11);P(ci(92,35,14),RED,6);P(ci(-90,-112,11),BONE,8);P(ci(30,-112,11),BONE,8)},
 hospital(){P(rr(-210,-60,120,200,6),BONE,11);P(rr(90,-60,120,200,6),BONE,11);P(rr(-105,-150,210,290,8),'#fff',12);P(rr(-105,-150,210,60,8),LIME,11);g.save();g.translate(0,-38);g.scale(.42,.42);I.cross();g.restore();
  for(const x of[-180,-130,118,168])for(const y of[-30,30])P(rr(x-12+6,y,26,34,3),SKY,6);for(const x of[-72,48])P(rr(x,-10,26,40,3),SKY,6);P(rr(-36,60,72,80,4),BLUE,9);P('M0 60V140',null,6);P('M-240 142H240',null,12)},
 ambulance(t){const b=Math.sin(t*26)*2;g.translate(0,b);P('M-150 -70H50V60H-150Z','#fff',11);P('M50 -40H100L142 8V60H50Z',BONE,11);P('M66 -24H94L118 6H66Z',SKY,7);P('M-150 18H142V34H-150Z',LIME,6);g.save();g.translate(-55,-22);g.scale(.28,.28);I.cross();g.restore();
  P(rr(10,-96,44,24,6),(t*5|0)%2?RED:BLUE,8);for(const x of[-92,84]){P(ci(x,62,30),INK,4);g.save();g.translate(x,62);g.rotate(t*14);P(ci(0,0,13),BONE,5);P('M-13 0H13',null,4);g.restore()}},
 bottle(){P(rr(-45,-120,90,36,8),RED,10);P(rr(-60,-84,120,190,18),'#fff',11);P('M-60 -40H60V50H-60Z',BLUE,8);g.save();g.translate(0,5);g.scale(.3,.3);I.cross();g.restore()},
 bubble(f=BONE,flip=1){g.save();g.scale(flip,1);P('M-150 -90H150Q178 -90 178 -62V42Q178 70 150 70H-40L-105 128L-92 70H-150Q-178 70 -178 42V-62Q-178 -90 -150 -90Z',f,11);g.restore()},
 book(t){P('M0 70C-50 35 -120 30 -180 46V-92C-120 -108 -50 -102 0 -68C50 -102 120 -108 180 -92V46C120 30 50 35 0 70Z',BONE,12);P('M0 -68V70',null,9);for(const s of[-1,1])for(let i=0;i<4;i++)P(`M${s*34} ${-42+i*25}C${s*70} ${-60+i*25} ${s*110} ${-64+i*25} ${s*150} ${-60+i*25}`,null,7,i==1?RED:'#8d889c')},
 shield(){P('M0 -150C50 -112 100 -104 140 -104C146 30 90 116 0 160C-90 116 -146 30 -140 -104C-100 -104 -50 -112 0 -150Z',LIME,14);P('M0 -118C36 -92 76 -82 110 -80C110 24 70 92 0 126Z','#b9c016',0);g.save();g.translate(0,0);g.scale(.62,.62);I.cross();g.restore()},
 plate(t){P(ci(0,0,190),'#fff',13);P(ci(0,0,146),BONE,6);
  P('M-110 10C-120 -70 -40 -118 20 -104C40 -60 10 -10 -20 6C-50 22 -90 30 -110 10Z',LEAF,9);P('M-88 -8C-50 -30 -20 -60 2 -86M-60 -26L-66 -58M-30 -48L-34 -84',null,5);
  P('M18 -8C50 -70 100 -70 124 -30C112 10 70 30 18 -8Z','#C9763A',9);P('M124 -30L150 -56L146 -4Z','#C9763A',8);P(ci(50,-20,6),INK,0);P('M72 -38C80 -26 80 -14 72 -4',null,5);
  for(let i=0;i<4;i++){g.save();g.translate(-70+i*34,62+Math.abs(i-1.5)*-9);g.rotate(-.5+i*.25);P(ci(0,0,24,15),GOLD,8);P(ci(0,0,8,4),'#B87B12',0);g.restore()}
  P(ci(86,66,34),RED,9);P('M86 32L80 18M86 32L96 20',null,6,LEAF)},
 glass(t,k=1){const y=mix(130,-86,k);g.save();const p=new Path2D('M-84 -130H84L62 140H-62Z');g.clip(p);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(-100,-140,200,300);g.fillStyle='#2F8DFF';g.beginPath();g.moveTo(-100,160);for(let x=-100;x<=100;x+=6)g.lineTo(x,y+7*Math.sin(x*.05+t*7));g.lineTo(100,160);g.fill();g.fillStyle=SKY;for(let i=0;i<8;i++){const q=(t*.7+h1(i))%1;const yy=140-q*220;if(yy>y+14){g.beginPath();g.arc(-50+h1(i+9)*100,yy,4+5*h1(i+4),0,7);g.fill()}}g.restore();P(p,null,12);P('M-60 -100L-48 60',null,8,'rgba(255,255,255,.85)')},
 moon(t){P('M40 -120A125 125 0 1 0 118 62A100 100 0 0 1 40 -120Z',GOLD,12);P('M-50 -6Q-34 10 -18 -4M-20 46Q0 62 22 50',null,8);for(let i=0;i<3;i++){const q=(t*.55+i/3)%1;g.globalAlpha*=Math.sin(q*3.14);T('Z',90+q*90,-40-q*120-i*4,44+q*36,{f:BONE,st:INK});g.globalAlpha/=Math.sin(q*3.14)||1}},
 sun(t){g.save();g.rotate(t*.6);for(let i=0;i<12;i++){g.rotate(Math.PI/6);P('M-13 -104L0 -150L13 -104Z',GOLD,8)}g.restore();P(ci(0,0,84),GOLD,12);shine('M-52 -20A56 56 0 0 1 -14 -54')},
 pin(){P('M0 130C-30 60 -92 20 -92 -40A92 92 0 0 1 92 -40C92 20 30 60 0 130Z',RED,12);P(ci(0,-40,36),'#fff',10)},
 check(k=1){P(ci(0,0,110),LIME,13);line([[-52,4],[-14,44],[58,-42]],INK,30,k)},
 clip(){P(rr(-120,-140,240,300,16),'#fff',12);P(rr(-55,-168,110,52,12),BLUE,10)},
 strip(){P(rr(-150,-26,300,52,8),'#fff',10);P(rr(-138,-15,44,30,4),RED,6);P(rr(-60,-15,18,30,3),BLUE,4);P(rr(-30,-15,18,30,3),GOLD,4);P(rr(60,-26,90,52,8),LIME,9)},
 lancet(){P('M-24 -130H24V60H-24Z',BLUE,10);P('M-12 60H12L0 120Z',BONE,8);P(rr(-34,-60,68,50,8),LIME,9)},
 vial(k=1){P(rr(-34,-150,68,40,8),BLUE,10);const p=rr(-26,-112,52,250,26);g.save();g.clip(p);g.fillStyle='#fff';g.fillRect(-40,-120,80,280);g.fillStyle=RED;g.fillRect(-40,138-190*k,80,240);g.restore();P(p,null,11);shine('M-10 -70V60',7)},
 kit(){P('M-60 -112V-150H60V-112',null,34);P('M-60 -112V-150H60V-112',null,14,BONE);P(rr(-190,-112,380,240,26),RED,13);P('M-190 -10H190',null,9);P(ci(0,-2,62),'#fff',10);g.save();g.scale(.4,.4);I.cross();g.restore()},
 sugar(){P('M0 -80L86 -34V56L0 100L-86 56V-34Z','#fff',11);P('M-86 -34L0 12L86 -34M0 12V100',null,9);P('M0 12L86 -34V56L0 100Z','#cfcadb',9)},
 star(){P('M0 -100L16 -16L100 0L16 16L0 100L-16 16L-100 0L-16 -16Z',LIME,9)},
 bolt(){P('M20 -100L-50 16H-4L-24 100L54 -22H8Z',LIME,9)},
 hand(t){g.rotate(.28*Math.sin(t*13));P('M-42 110V20L-86 -26C-104 -50 -76 -74 -56 -54L-36 -34V-108C-36 -132 -4 -132 -4 -108V-122C-4 -146 28 -146 28 -122V-104C28 -128 58 -126 58 -102V-70C62 -92 90 -88 90 -64V20C90 60 66 80 62 110Z','#8A5636',11);P('M-4 -108V-40M28 -104V-40M58 -84V-34',null,7)},
 lung(){},
};

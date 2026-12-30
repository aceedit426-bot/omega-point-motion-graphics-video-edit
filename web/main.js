import * as THREE from 'three';
import {TTFLoader} from 'three/examples/jsm/loaders/TTFLoader.js';
import {Font} from 'three/examples/jsm/loaders/FontLoader.js';
import {TextGeometry} from 'three/examples/jsm/geometries/TextGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const W=1920,H=1080,FPS=30000/1001,NSRC=1004,D=12;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
const pr=(t,a,b)=>cl((t-a)/(b-a)),ss=x=>x*x*(3-2*x);
const io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,oe=x=>x>=1?1:1-Math.pow(2,-10*x),ie=x=>x<=0?0:Math.pow(2,10*x-10);
const back=x=>{const c=1.4;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
// piecewise keyed curve
const K=(k)=>t=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0])return mix(k[i-1][1],k[i][1],ss(pr(t,k[i-1][0],k[i][0])));return k[k.length-1][1]};
let sd=7;const R=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const RN=()=>Math.sqrt(-2*Math.log(R()+1e-9))*Math.cos(6.2832*R());
const AMB=new THREE.Color(1.0,.50,.14),BONE=new THREE.Color(1,.93,.82),ICE=new THREE.Color(.52,.72,.95);

const rnd=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
rnd.setSize(W,H,false);rnd.autoClear=false;rnd.outputColorSpace=THREE.LinearSRGBColorSpace;rnd.toneMapping=THREE.NoToneMapping;document.body.appendChild(rnd.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(2*Math.atan(4.5/D)*180/Math.PI,16/9,.4,60);
{const p=new THREE.PMREMGenerator(rnd);scene.environment=p.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.55;}
const key=new THREE.PointLight(0xffb060,60,0,1.6);scene.add(key);
const fill=new THREE.DirectionalLight(0xbfd6ff,1.1);fill.position.set(-4,6,9);scene.add(fill);

// ---------- timeline envelopes ----------
const HITS=[[.88,1],[3.4,.35],[10.75,1.15],[16.58,.5],[19.95,.55],[22.02,.45],[29.9,.8],[32.42,1.1]];
const OI=K([[0,.05],[.5,.5],[.86,2.2],[.92,3.2],[1.6,.9],[3,.6],[7,.8],[9.3,.55],[10.2,1.2],[10.7,2.4],[10.78,3.6],[11.5,.8],[14,.5],[17,.55],[19.7,.6],[19.95,1.7],[20.8,.7],[21.8,.6],[22.05,1.4],[23,.6],[29.2,.6],[29.75,2.2],[29.9,2.8],[30.6,.9],[32.2,1],[32.42,2.6],[33.4,1.2],[34.5,1.6],[34.95,3.2],[35.1,0]]);
const DIM=K([[0,.25],[.85,.3],[.95,.95],[1.8,.62],[9.4,.62],[10.2,.2],[10.7,.12],[10.8,1],[11.6,.6],[18.2,.6],[29.2,.6],[29.75,.18],[29.9,.85],[30.8,.5],[32.4,.5],[32.45,.9],[33.2,.5],[33.9,.12],[34.9,.04],[35.1,0]]);
const PERS=K([[0,.55],[.86,.6],[.95,1.05],[1.5,1],[9.5,1],[10.3,.62],[10.7,.5],[10.8,1.05],[11.4,1],[29.2,1],[29.75,.62],[29.9,1],[33.25,1],[33.8,.1],[34.8,0]]);
const ZOOM=K([[0,1.13],[.86,1.09],[.95,1.03],[5.3,1.07],[7.1,1.03],[9.3,1.06],[10.7,1.14],[10.8,1.03],[17,1.09],[18.24,1.10],[18.26,1.03],[20.9,1.06],[20.92,1.03],[26.35,1.09],[26.37,1.03],[29.5,1.07],[29.62,1.12],[29.9,1.03],[33.5,1.08],[35,1.16]]);

// ---------- particles ----------
const N=15000,P=new Array(N);
const O=new THREE.Vector3(0,2.3,-3.2);
for(let i=0;i<N;i++){const u=R()*2-1,a=R()*6.2832,q=Math.sqrt(1-u*u);
 P[i]={r:R(),r2:R(),r3:R(),d:R(),sx:q*Math.cos(a),sy:u,sz:q*Math.sin(a),n:[RN(),RN(),RN()],x:(R()*2-1)*11,y:(R()*2-1)*6,z:R()*14-9,s:R()}}
// people silhouettes
const PEOP=[];for(const sgn of[-1,1])for(const[x,z,s]of[[5.0,.2,1.25],[6.9,-1,1.2],[3.9,-2.2,1.25],[5.9,-3.4,1.3],[8.2,-3,1.25],[7.6,1.1,1.1]])PEOP.push([sgn*x,z,s]);
function omegaPt(u,o){ // u in 0..1 along the letterform
 const Rr=3.15,cy=.95,g=.92,al=2*(Math.PI-g)*Rr,ft=1.75,T=al+2*ft;let s=u*T;
 const fx=Rr*Math.sin(g),fy=cy-Rr*Math.cos(g);
 if(s<ft){o[0]=-fx-ft+s;o[1]=fy}else if(s>ft+al){o[0]=fx+(s-ft-al);o[1]=fy}
 else{const a=-Math.PI/2-g+-(s-ft)/Rr;o[0]=Rr*Math.cos(a);o[1]=cy+Rr*Math.sin(a)}o[2]=-1.7;return o}
const tmp=[0,0,0];
const tilt=(x,z,o,cy,tx,tz)=>{const y=-Math.sin(tx)*z,zz=Math.cos(tx)*z;o[0]=x*Math.cos(tz)-y*Math.sin(tz);o[1]=cy+x*Math.sin(tz)+y*Math.cos(tz);o[2]=zz};
const F={
 dust(p,t,o){o[0]=p.x+.35*Math.sin(t*.35+p.r*20);o[1]=p.y+.35*Math.cos(t*.3+p.r2*20);o[2]=p.z+.3*Math.sin(t*.25+p.r3*20)},
 far(p,t,o){const r=11+5*p.r;o[0]=O.x+p.sx*r*1.3;o[1]=O.y+p.sy*r;o[2]=O.z+p.sz*r*.8},
 point(p,t,o){const r=.05+.38*p.r*p.r,a=t*9*(1-p.r)+p.r2*6.28;o[0]=O.x+r*(p.sx*Math.cos(a)-p.sz*Math.sin(a));o[1]=O.y+r*p.sy;o[2]=O.z+r*(p.sx*Math.sin(a)+p.sz*Math.cos(a))},
 shell(p,t,o){const r=8.5+2.5*p.r2;o[0]=O.x+p.sx*r*1.25;o[1]=O.y+p.sy*r*.8;o[2]=O.z+p.sz*r},
 disc(p,t,o){const lane=Math.floor(p.r*7),r=3.3+lane*.62+.1*p.n[0]+(p.r3>.8?p.n[1]*.35:0),a=p.r2*6.2832+t*3.4/Math.pow(r,1.1);
  tilt(r*Math.cos(a)*1.12,r*Math.sin(a),o,.55,.40,-.13);o[1]+=p.n[2]*.05},
 grow(p,t,o){const g=.55+1.35*ss(pr(t,14.4,16.2));if(p.s<.72){const w=.06*Math.sin(p.sx*7+t*2)+.06*Math.sin(p.sy*9-t*2.4),r=g*(1+w)*(p.r>.8?.45+p.r2*.5:1),a=t*.7;
   o[0]=-5.25+r*(p.sx*Math.cos(a)-p.sz*Math.sin(a));o[1]=1.55+r*p.sy;o[2]=.2+r*(p.sx*Math.sin(a)+p.sz*Math.cos(a))}
  else{const k=ss(pr(t,16.35,16.75)),r=mix(.05+.25*p.r,p.r2>.4?1.05+.5*Math.floor(p.r*3)*.5:.3*p.r,k),a=p.r3*6.28+t*2/(r+.3);o[0]=5.25+r*Math.cos(a);o[1]=1.55+r*Math.sin(a)*.95;o[2]=.2+r*Math.sin(a)*.5}},
 duo(p,t,o){const s=p.s<.5?-1:1,on=s<0?pr(t,18.7,19.0):pr(t,19.1,19.35),r=(.95+.05*Math.sin(p.sy*8+t*4))*(p.r>.7?p.r2:1)*(.3+.7*back(on)),a=t*1.3*s;
  o[0]=s*5.2+r*(p.sx*Math.cos(a)-p.sz*Math.sin(a));o[1]=1.7+r*p.sy;o[2]=.1+r*(p.sx*Math.sin(a)+p.sz*Math.cos(a))},
 link(p,t,o){if(p.s<.45){F.duo({...p,s:p.s<.225?.1:.9},t,o);return}const a=p.r2*6.2832+t*(p.r<.5?1.5:-1.2),w=.10+.16*Math.abs(Math.sin(a*2));
  const br=w*Math.sin(a*9+t*4+(p.r<.5?0:3.14));tilt(5.2*Math.cos(a),3.6*Math.sin(a),o,1.35,.52,0);o[1]+=.35*Math.cos(a)*Math.cos(a)+br+p.n[0]*.03;o[2]+=p.n[1]*.04},
 people(p,t,o){const k=Math.floor(p.r*PEOP.length),q=PEOP[k],s=q[2],a=p.r2*6.2832+t*.5,h=p.r3;let r,y;
  if(p.s<.26){r=.27*Math.sqrt(1-Math.pow(p.sy,2));y=1.62+.31*p.sy}else{y=-.1+1.36*h;const e=h>.72?(h-.72)/.28:h<.22?(.22-h)/.22:0;r=mix(.36,.50,h)*Math.sqrt(Math.max(0,1-e*e))}
  o[0]=q[0]+s*r*Math.cos(a);o[1]=-1.75+s*y+.05*Math.sin(t*2+k);o[2]=q[1]+s*r*Math.sin(a)*.6},
 orbit(p,t,o){const w=p.r<.65?.03:.3,a=p.r2*6.2832+t*(.5+.3*p.r3);tilt((5.5+p.n[0]*w)*Math.cos(a),(4.1+p.n[0]*w)*Math.sin(a),o,.55,.42,0);o[1]+=p.n[1]*w*.5},
 omega(p,t,o){omegaPt((p.r2+t*.03*(p.r<.5?1:-1)+1)%1,o);const w=p.r3>.75?.4:.2,a=p.r*40+t*3;o[0]+=w*Math.cos(a)*(0.6+.5*p.d);o[1]+=w*Math.sin(a)*(.6+.5*p.d);o[2]+=p.n[2]*.12}
};
const FK=[[-1,-.5,'far'],[.05,.86,'point'],[.88,1.7,'shell'],[1.7,3.2,'disc'],[9.5,10.55,'point'],[10.75,11.7,'shell'],[11.7,13.2,'dust'],[13.7,15.0,'grow'],[17.3,18.75,'duo'],[19.5,20.4,'link'],[21.5,22.4,'people'],[23.5,25.2,'orbit'],[29.3,29.85,'point'],[29.9,30.7,'shell'],[30.7,32.35,'omega'],[34.0,34.85,'point']];
const FG={far:.5,point:.13,shell:.75,disc:.20,dust:.34,grow:.10,duo:.13,link:.24,people:.26,orbit:.15,omega:.13};let PGN=1;
function ppos(p,t,o){let k=0;while(k+1<FK.length&&t>=FK[k+1][0])k++;const f=FK[k],g=FK[Math.max(0,k-1)],len=f[1]-f[0];
 const dl=.35*p.d,x=cl(((t-f[0])/len-dl)/(1-.35)),pt=f[2]=='point',e=pt?Math.pow(x,2.6):(f[2]=='shell'?oe(x):io(x));
 PGN=mix(FG[g[2]],FG[f[2]],e);F[f[2]](p,t,o);if(e>=1)return;const bx=o[0],by=o[1],bz=o[2];F[g[2]](p,t,o);
 o[0]=mix(o[0],bx,e);o[1]=mix(o[1],by,e);o[2]=mix(o[2],bz,e);
 const sw=(pt?(1.2+4.2*p.r)*e:.9*Math.sin(Math.PI*e))*(pt?1-e*.0:1),dx=o[0]-O.x,dy=o[1]-O.y,c=Math.cos(sw),s=Math.sin(sw);
 if(f[2]!='people'&&f[2]!='grow'||e<1){o[0]=O.x+dx*c-dy*s;o[1]=O.y+dx*s+dy*c}}
const pg=new THREE.BufferGeometry(),pa=new Float32Array(N*3),pc=new Float32Array(N*3),pd=new Float32Array(N*3),ps=new Float32Array(N),lg=new THREE.BufferGeometry(),la=new Float32Array(N*6),lc=new Float32Array(N*6);
pg.setAttribute('position',new THREE.BufferAttribute(pa,3));pg.setAttribute('color',new THREE.BufferAttribute(pd,3));pg.setAttribute('sz',new THREE.BufferAttribute(ps,1));
lg.setAttribute('position',new THREE.BufferAttribute(la,3));lg.setAttribute('color',new THREE.BufferAttribute(lc,3));
for(let i=0;i<N;i++){const p=P[i],m=Math.pow(p.r3*.97+.03*p.d,3)*1.7+.28,c=p.r2>.86?ICE:p.d>.55?BONE:AMB;pc.set([c.r*m,c.g*m,c.b*m],i*3);ps[i]=.018+.05*Math.pow(p.d,6)}
const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,uniforms:{g:{value:1}},vertexShader:`attribute vec3 color;attribute float sz;varying vec3 c;uniform float g;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=-v.z;float coc=clamp(abs(d-12.)-3.5,0.,8.)*.011;float s=sz+coc;float px=s*projectionMatrix[1][1]*${H/2}./d*2.;c=color*g*min(1.,(sz*sz)/(s*s)*1.3)*smoothstep(1.,5.,d);gl_PointSize=clamp(px,1.5,46.);gl_Position=projectionMatrix*v;}`,fragmentShader:`varying vec3 c;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;gl_FragColor=vec4(c*(1.-r*r)*1.6,0.);}`});
const lm=new THREE.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor});
const pts=new THREE.Points(pg,pm),lns=new THREE.LineSegments(lg,lm);pts.frustumCulled=lns.frustumCulled=false;scene.add(pts,lns);
const PG=K([[0,.9],[1,1.2],[2,.85],[7,1.1],[9.4,.9],[10.7,.9],[11.7,.75],[14,.6],[15,.95],[20,1.1],[25.4,.8],[29,.9],[31.5,.9],[34,1],[34.8,1.4],[35.05,0]]);
function particles(t){const a=[0,0,0],b=[0,0,0],g=PG(t);pm.uniforms.g.value=g;
 const cr=t-.55/FPS; // stay on one side of formation switches
 let hub=false;for(const f of FK){if(cr<f[0]&&t>=f[0])hub=true}
 const mk=[];for(const T of TX){const k=Math.min(pr(t,T.a-.25,T.a+.15),1-pr(t,T.b,T.b+.3));if(k>0)mk.push([T.x,T.y,(T.w||T.k*2.4)/2+.25,T.k*.5+.2,k,T.z])}
 for(let i=0;i<N;i++){ppos(P[i],t,a);let gn=PGN;{const q=D/(D-a[2]),sx=a[0]*q,sy=a[1]*q;
   if(a[2]>-.2){const hq=D/(D+3.2),dx=(sx-O.x*hq)/1.75,dy=(sy-O.y*hq+.1)/2.1;gn*=.04+.96*ss(cl((dx*dx+dy*dy-.75)/.9));if(Math.abs(sx)<3.3&&sy<1)gn*=.6}
   for(const m of mk){const dx=Math.max(0,Math.abs(sx-m[0])-m[2]),dy=Math.max(0,Math.abs(sy-m[1])-m[3]);const z=cl(1-Math.hypot(dx,dy)/.5);gn*=1-.88*z*m[4]*(a[2]>m[5]-.4?1:.75)}}
  if(gn<0)gn=0;pd[i*3]=pc[i*3]*gn;pd[i*3+1]=pc[i*3+1]*gn;pd[i*3+2]=pc[i*3+2]*gn;pa[i*3]=a[0];pa[i*3+1]=a[1];pa[i*3+2]=a[2];ppos(P[i],hub?t+.55/FPS:cr,b);
  la[i*6]=a[0];la[i*6+1]=a[1];la[i*6+2]=a[2];la[i*6+3]=b[0];la[i*6+4]=b[1];la[i*6+5]=b[2];
  const l=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),f=g*cl(l*3-.06,0,.55)*Math.min(1,gn*1.8);for(let j=0;j<3;j++){lc[i*6+j]=pc[i*3+j]*f;lc[i*6+3+j]=pc[i*3+j]*f*.25}}
 for(const x of[pg.attributes.color,pg.attributes.position,lg.attributes.position,lg.attributes.color])x.needsUpdate=true}

// ---------- solid materials ----------
const metal=(c,r=.28,e=0,ec=0xff8a2a)=>new THREE.MeshStandardMaterial({color:c,metalness:1,roughness:r,emissive:ec,emissiveIntensity:e});
const glow=(c,k)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c.r*k,c.g*k,c.b*k)});
const mGold=metal(0xd99a4e,.25),mDark=metal(0x34363c,.35),mSteel=metal(0xcfd6e0,.2),gAmb=glow(AMB,2.2),gBone=glow(BONE,1.6);

// ---------- extruded kinetic type ----------
const TX=[];let font;
function text(str,o){const g=new THREE.Group(),L=[];const s=1,sc=s/font.data.resolution;let x=0;
 const amber=o.c=='a';const face=new THREE.MeshStandardMaterial({color:amber?0xff9a3c:0xf4ead9,metalness:.1,roughness:.5,emissive:amber?0xff7a18:0xf0dfc4,emissiveIntensity:amber?.65:.36});const side=metal(amber?0x8a4a1a:0x7d6a55,.3,.12);
 for(const ch of str){const gl=font.data.glyphs[ch]||font.data.glyphs['?'];const adv=(gl.ha*sc)*1.0;if(ch!=' '){
   const geo=new TextGeometry(ch,{font,size:s,depth:o.dp??.22,curveSegments:8,bevelEnabled:true,bevelThickness:.018,bevelSize:.012,bevelSegments:2});geo.translate(-adv/2,-.36,-(o.dp??.22)/2);
   const m=new THREE.Mesh(geo,[face,side]);m.userData.x=x+adv/2;g.add(m);L.push(m)}x+=adv}
 for(const m of L)m.userData.x-=x/2;const k=o.w?Math.min(o.w/x,o.max||9):o.s;g.scale.setScalar(k);
 scene.add(g);TX.push({g,L,k,...o});return g}
function drawText(t){for(const T of TX){const vis=t>=T.a-.05&&t<T.b+.45;T.g.visible=vis;if(!vis)continue;
  const n=T.L.length;T.g.position.set(T.x,T.y,T.z);T.g.rotation.set(.04*Math.sin(t*.9+T.x),(T.ry||0)+.05*Math.sin(t*.8+T.y),0);
  const drift=(t-T.a)*.05;T.g.position.z+=drift;
  T.g.updateMatrixWorld();const inv=T.g.matrixWorld.clone().invert(),op=O.clone().applyMatrix4(inv);
  T.L.forEach((m,i)=>{const ord=i,p=pr(t,T.a+ord*.022-.04,T.a+ord*.022+.5),e=back(p),q=ie(pr(t,T.b+ord*.016,T.b+ord*.016+.3)),x=m.userData.x;
   m.visible=p>0&&q<.995;const f=1-oe(cl(p*1.15));
   m.position.set(mix(mix(op.x,x,.55+.45*e),op.x,q),mix(-1.1*f,op.y,q),mix(-5*f,op.z,q));
   m.rotation.set(-1.9*f+q*2,(T.x>0?-1:1)*1.6*f,q*3*(i%2?1:-1));m.scale.setScalar(Math.max(.001,(.25+.75*cl(p*2.5))*(1-q*.95)))})}}

// ---------- hero solids ----------
const gyro=new THREE.Group();scene.add(gyro);const GR=[];
[[1.75,.022,60],[2.2,.05,0],[2.65,.018,90],[3.15,.035,36]].forEach(([r,w,n],i)=>{const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.TorusGeometry(r,w,8,160),i==1?mGold:i==3?mSteel:mDark));
 if(i!=1){const a=new THREE.Mesh(new THREE.TorusGeometry(r,w*1.15,6,60,1.1),gAmb);g.add(a);const b=a.clone();b.rotation.z=Math.PI;g.add(b)}
 if(n){const im=new THREE.InstancedMesh(new THREE.BoxGeometry(.02,.12,.05),i==0?gBone:mSteel,n),m=new THREE.Matrix4();for(let k=0;k<n;k++){const a=k/n*6.2832;m.makeRotationZ(a-Math.PI/2);m.setPosition(Math.cos(a)*(r+.12),Math.sin(a)*(r+.12),0);if(k%5==0)m.scale(new THREE.Vector3(1.4,1.8,1));im.setMatrixAt(k,m)}g.add(im)}
 gyro.add(g);GR.push(g)});
const GS=K([[.86,0],[1.35,1],[9.5,1],[10.55,.0],[10.8,0],[11.5,.95],[16,.9],[20,1],[29.2,1],[29.75,0],[30,0]]);
const GW=K([[0,0],[.9,4],[1.6,1],[5.3,1],[6.4,3.2],[7.3,1],[9.4,1],[10.5,6],[11.4,.8],[29,.9],[29.7,6]]);let gph=[];{let a=0;for(let i=0;i<=3600;i++){gph.push(a);a+=GW(i/100)*.01}}
const waves=HITS.map(([h,s])=>{const g=new THREE.Group();for(let k=0;k<2;k++){const m=new THREE.Mesh(new THREE.TorusGeometry(1,k?.003:.007,6,200),new THREE.MeshBasicMaterial({transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,depthWrite:false}));g.add(m)}scene.add(g);return g});
const flare=new THREE.Mesh(new THREE.PlaneGeometry(26,13),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,uniforms:{I:{value:1},t:{value:0}},vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 p;uniform float I,t;void main(){float r=length(p);float a=atan(p.y,p.x);float ray=pow(.5+.5*sin(a*9.+t*.6)*sin(a*5.-t*.4),3.);vec3 am=vec3(1.,.48,.14),b=vec3(1.,.9,.75);
 float e=smoothstep(6.4,2.,r);vec3 c=b*.05/(r*r+.012)+am*(.32/(r*r*.9+.5))*(.55+.75*ray)*e+am*.5*exp(-abs(p.y)*22.)*exp(-abs(p.x)*.42)+b*.25*exp(-abs(p.y)*70.)*exp(-abs(p.x)*.7);gl_FragColor=vec4(c*I*smoothstep(13.,7.,abs(p.x))*.62,0.);}`}));scene.add(flare);
// tower (build)
const TWN=[];{for(let x=0;x<5;x++)for(let z=0;z<5;z++){const h=[[3,4,2,3,1],[5,7,6,4,2],[6,9,11,7,4],[3,6,8,5,3],[1,3,4,3,2]][z][x];for(let y=0;y<h;y++)TWN.push([x-2,y,z-2,R(),R(),R()])}}
const tower=new THREE.Group(),tw=new THREE.InstancedMesh(new THREE.BoxGeometry(.86,.86,.86),metal(0x5b5e66,.3),TWN.length),tc=new THREE.InstancedMesh(new THREE.BoxGeometry(.98,.07,.98),gAmb,TWN.length);tw.frustumCulled=tc.frustumCulled=false;tower.add(tw,tc);scene.add(tower);
function drawTower(t){tower.visible=t>2.7&&t<5.75;if(!tower.visible)return;tower.position.set(5.35,-1.75,-.6);tower.rotation.y=.6+t*.35;tower.scale.setScalar(.47);tower.updateMatrixWorld();
 const op=O.clone().applyMatrix4(tower.matrixWorld.clone().invert()),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
 TWN.forEach((b,i)=>{const s=2.75+b[1]*.15+b[3]*.25,p=io(pr(t,s,s+.6)),o=ie(pr(t,5.05+b[4]*.15+(10-b[1])*.01,5.5+b[4]*.15)),f=1-p;let x=b[0]+f*(b[3]-.5)*16,y=b[1]+f*(9+8*b[4]),z=b[2]+f*(b[5]-.5)*16;
  x=mix(x,op.x,o);y=mix(y,op.y,o);z=mix(z,op.z,o);e.set(f*5*b[3]+o*4,f*5*b[4],f*4+o*3);q.setFromEuler(e);const k=Math.max(1e-3,cl(p*3)*(1-o*.96));m.compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(k,k,k));tw.setMatrixAt(i,m);m.multiply(new THREE.Matrix4().makeTranslation(0,-.47,0));tc.setMatrixAt(i,m)});tw.instanceMatrix.needsUpdate=tc.instanceMatrix.needsUpdate=true}
// growth lattice
const latt=new THREE.Group();{const g=new THREE.IcosahedronGeometry(1,2),e=new THREE.EdgesGeometry(g,1);latt.add(new THREE.LineSegments(e,new THREE.LineBasicMaterial({color:new THREE.Color(1.1,.6,.2),transparent:true,opacity:.9})));
 const v=[],seen=new Set(),pp=g.attributes.position;for(let i=0;i<pp.count;i++){const k=[pp.getX(i),pp.getY(i),pp.getZ(i)].map(a=>a.toFixed(3)).join();if(!seen.has(k)){seen.add(k);v.push([pp.getX(i),pp.getY(i),pp.getZ(i)])}}
 const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.045,10,8),mSteel,v.length),m=new THREE.Matrix4();v.forEach((a,i)=>{m.makeTranslation(...a);im.setMatrixAt(i,m)});latt.add(im);const c=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,1),new THREE.MeshStandardMaterial({color:0xffa04a,metalness:1,roughness:.2,flatShading:true,emissive:0xff7a18,emissiveIntensity:.5}));latt.add(c)}scene.add(latt);
const spark=new THREE.Group();{spark.add(new THREE.Mesh(new THREE.OctahedronGeometry(.42,0),new THREE.MeshStandardMaterial({color:0xfff0d8,metalness:.9,roughness:.15,flatShading:true,emissive:0xffa24a,emissiveIntensity:.9})));for(let k=0;k<3;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(.85+.35*k,.018,6,120),k%2?mSteel:mGold);spark.add(r)}}scene.add(spark);
// icons
const ICO=[];{
 const box=(w,h,d,x,y,z,m,g)=>{const a=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);a.position.set(x,y,z);g.add(a);return a};
 let g=new THREE.Group();[.55,.95,1.4,1.95].forEach((h,i)=>{box(.34,h,.34,-.75+i*.5,-.95+h/2,0,i==3?mGold:mDark,g);box(.36,.05,.36,-.75+i*.5,-.95+h+.03,0,gAmb,g)});box(2.2,.07,.7,0,-1,0,mSteel,g);ICO.push(g);
 g=new THREE.Group();const s=new THREE.Shape();s.moveTo(0,-.95);s.bezierCurveTo(-.5,-.5,-1.1,-.1,-1.1,.42);s.bezierCurveTo(-1.1,.95,-.35,1.1,0,.5);s.bezierCurveTo(.35,1.1,1.1,.95,1.1,.42);s.bezierCurveTo(1.1,-.1,.5,-.5,0,-.95);const hg=new THREE.ExtrudeGeometry(s,{depth:.34,bevelEnabled:true,bevelSize:.09,bevelThickness:.13,bevelSegments:5,curveSegments:24});hg.translate(0,0,-.17);g.add(new THREE.Mesh(hg,metal(0xc8743a,.28,.12)));
 const pl=new THREE.CatmullRomCurve3([[-1.7,0],[-.6,0],[-.42,.16],[-.25,-.42],[0,.66],[.24,-.3],[.4,0],[1.7,0]].map(a=>new THREE.Vector3(a[0],a[1]+.12,.42)),false,'catmullrom',.05);g.add(new THREE.Mesh(new THREE.TubeGeometry(pl,160,.035,8),gBone));ICO.push(g);
 g=new THREE.Group();const a=new THREE.Mesh(new THREE.TorusGeometry(.72,.15,20,90),mGold),b=new THREE.Mesh(new THREE.TorusGeometry(.72,.15,20,90),mSteel);a.position.x=-.45;b.position.x=.45;a.rotation.x=.5;b.rotation.x=-.9;g.add(a,b);ICO.push(g);
 g=new THREE.Group();const fig=(x,k,m)=>{const f=new THREE.Group(),h=new THREE.Mesh(new THREE.SphereGeometry(.27,28,20),m),c=new THREE.Mesh(new THREE.CapsuleGeometry(.3,.62,8,24),m);h.position.y=.98;c.position.y=.1;c.scale.set(1,1,.75);f.add(h,c);f.position.set(x,-.95+k*.6,0);f.scale.setScalar(k);g.add(f)};fig(-.62,1.05,mSteel);fig(.72,.98,mDark);fig(.05,.6,mGold);const base=new THREE.Mesh(new THREE.TorusGeometry(1.25,.035,8,100),gAmb);base.rotation.x=Math.PI/2;base.position.y=-1;g.add(base);ICO.push(g);
 ICO.forEach(g=>scene.add(g))}
const IK=[[25.72,27.45,-1],[26.85,28.45,1],[27.95,29.35,-1],[28.68,29.35,1]];
function drawIcons(t){ICO.forEach((g,i)=>{const[a,b,s]=IK[i];g.visible=t>a-.6&&t<Math.min(b+.8,29.75);if(!g.visible)return;const e=io(pr(t,a-.55,a+.2)),x=io(pr(t,b,b+.75)),c=ie(pr(t,29.38,29.74));
  let th=mix(-Math.PI/2,0,e)+(b<29.1?-x*Math.PI*.5:0);const o=[0,0,0];tilt(5.5*Math.cos(th)*s,4.1*Math.sin(th),o,.55,.42,0);const up=1.1*e*(1-(b<29.1?x:0));
  const k=(.35+.65*e)*(b<29.1?1-x*.98:1)*(1-c*.96)*.98;g.position.set(mix(o[0],O.x,c),mix(o[1]+up,O.y,c),mix(o[2]+.3*e,O.z,c));g.scale.setScalar(Math.max(.001,k));g.rotation.set(.12,(1-e)*5*s-s*.35+.45*Math.sin((t-a)*1.5)+x*4,c*3);
  if(i==1&&e==1){const w=(t-a)%.8;g.scale.multiplyScalar(1+.07*Math.exp(-w*9))}if(i==2){g.children[0].rotation.y=t*.9;g.children[1].rotation.y=-t*.8}})}
// omega solid
const om=new THREE.Group(),OMH=[];{class C extends THREE.Curve{constructor(s){super();this.s=s}getPoint(u,v=new THREE.Vector3()){omegaPt(.5+this.s*u*.5,tmp);return v.set(...tmp)}}
 for(const s of[-1,1]){const c=new C(s),n=260;const mk=(r,m,off,seg)=>{const g=new THREE.TubeGeometry(c,n,r,seg);const h=new THREE.Mesh(g,m);h.position.z=off;h.userData.n=g.index.count;h.userData.q=seg*6;om.add(h);OMH.push(h)};
  mk(.19,metal(0xdfa055,.22,.10),0,20);mk(.05,glow(BONE,2.4),.2,8);mk(.028,mSteel,-.0,6);OMH[OMH.length-1].scale.set(1.12,1.1,1)}}scene.add(om);

// ---------- compositing ----------
const rt=(w,h,s=0,d=true)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:s,depthBuffer:d,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
const RB=rt(W,H,4),RF=rt(W,H,4),LV=[[480,270],[240,135],[96,54]],mkc=()=>LV.map(([w,h])=>[rt(w,h,0,false),rt(w,h,0,false)]),CB=mkc(),CF=mkc();
const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));quad.frustumCulled=false;qs.add(quad);
const VS=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const blur=new THREE.ShaderMaterial({uniforms:{a:{value:null},d:{value:new THREE.Vector2()},f:{value:0}},depthTest:false,depthWrite:false,vertexShader:VS,fragmentShader:`varying vec2 v;uniform sampler2D a;uniform vec2 d;uniform float f;void main(){vec4 s=vec4(0.);float w=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/14.);s+=min(texture2D(a,v+d*float(i)),vec4(8.))*g;w+=g;}s/=w;if(f>.5){float l=max(s.r,max(s.g,s.b));s.rgb*=smoothstep(.35,1.3,l);}gl_FragColor=s;}`});
function pass(m,target){quad.material=m;rnd.setRenderTarget(target);rnd.render(qs,qc)}
function bloom(src,ch){let s=src;ch.forEach(([a,b],i)=>{const[w,h]=LV[i];blur.uniforms.a.value=s.texture;blur.uniforms.f.value=i?0:1;blur.uniforms.d.value.set(1/w,0);pass(blur,a);blur.uniforms.f.value=0;blur.uniforms.a.value=a.texture;blur.uniforms.d.value.set(0,1/h);pass(blur,b);s=b})}
const U={};for(const k of['bg','fg','al','B','F','b0','b1','b2','f0','f1','f2'])U[k]={value:null};Object.assign(U,{dim:{value:1},per:{value:1},zm:{value:1},off:{value:new THREE.Vector2()},par:{value:new THREE.Vector2()},sh:{value:new THREE.Vector3()},o:{value:new THREE.Vector2()},t:{value:0},ca:{value:0},fade:{value:1},hit:{value:0}});
const comp=new THREE.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:VS,fragmentShader:`varying vec2 v;uniform sampler2D bg,fg,al,B,F,b0,b1,b2,f0,f1,f2;uniform float dim,per,zm,t,ca,fade,hit;uniform vec2 off,par,o;uniform vec3 sh;
vec3 L(vec3 c){return pow(c,vec3(2.2));}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t*7.13)*43758.5453);}
void main(){vec2 as=vec2(1.7778,1.);vec2 pv=(v-.5-off)/zm+.5;
 vec2 dl=(v-o)*as;float r=length(dl);float ring=exp(-pow((r-sh.x)/.07,2.))*sh.y;vec2 dv=-normalize(dl+1e-5)/as*ring*.03;
 vec2 bv=v+dv;vec3 c=L(texture2D(bg,clip2((bv-.5-off)/(zm*1.04)+.5+par)).rgb);
 float lum=dot(c,vec3(.33));c=mix(vec3(lum),c,.8)*vec3(1.03,.99,.95)*dim;
 vec2 cdir=(v-.5)*(.0012+ca);
 vec4 k=texture2D(B,bv);k.r=texture2D(B,bv+cdir).r;k.b=texture2D(B,bv-cdir).b;
 vec3 bb=texture2D(b0,bv).rgb*.55+texture2D(b1,bv).rgb*.6+texture2D(b2,bv).rgb*.75;
 c=c*(1.-clamp(k.a,0.,1.))+k.rgb+bb*.6;
 float a=texture2D(al,pv).r;vec3 p=L(texture2D(fg,pv).rgb);
 float ba=0.;for(int i=0;i<12;i++){float q=float(i)*2.399;ba+=texture2D(al,pv+vec2(cos(q),sin(q))/as*(.006+.0019*float(i))).r;}ba/=12.;
 float rim=pow(clamp(1.-ba,0.,1.),1.15);vec3 lt=texture2D(b1,v).rgb*.7+texture2D(b2,v).rgb*1.5;
 vec3 ff=texture2D(f0,v).rgb*.5+texture2D(f1,v).rgb*.5+texture2D(f2,v).rgb*.6;
 p=p*per+min(lt,vec3(1.6))*rim*.75*(.25+p*2.5)*min(1.,.35+per)+p*ff*1.2;
 c=mix(c,p,a);
 vec4 q=texture2D(F,v);q.r=texture2D(F,v+cdir).r;q.b=texture2D(F,v-cdir).b;
 c=c*(1.-clamp(q.a,0.,1.))+q.rgb+ff*.5;
 vec2 e=(v-.5);c*=1.-.55*smoothstep(.25,.85,length(e*vec2(1.05,.9)));
 c+=vec3(1.,.72,.42)*hit*(1.-a*.75)*exp(-r*1.6);
 c*=fade;c=mix(c,.72+(1.-exp(-(c-.72)/.45))*.38,step(.72,c));
 c=pow(max(c,0.),vec3(1./2.2));c+=(h(gl_FragCoord.xy)-.5)*.022;gl_FragColor=vec4(c,1.);}`.replace('void main(){vec2 as','vec2 clip2(vec2 u){return clamp(u,.002,.998);}\nvoid main(){vec2 as')});

const img=u=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=u});
const tex=i=>{const t=new THREE.Texture(i);t.colorSpace=THREE.NoColorSpace;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t};
let TR,BG;
window.init=async()=>{TR=await(await fetch('track.json')).json();BG=[];for(let i=0;i<5;i++)BG.push(tex(await img(`bg${i}.png`)));
 font=new Font(await new Promise((r,j)=>new TTFLoader().load('AX.ttf',r,undefined,j)));
 const l={ry:.24,z:.5},r={ry:-.24,z:.5};
 text('MASTER',{a:.86,b:2.7,x:-4.7,y:2.1,w:4.90,z:-.7,ry:.16,dp:.34});text('CLASS',{a:.92,b:2.7,x:4.7,y:2.1,w:4.40,z:-.7,ry:-.16,dp:.34,c:'a'});
 text('BUILD',{a:3.34,b:5.12,x:-4.72,y:2.55,w:3.95,...l,c:'a',dp:.34});text('A SUCCESSFUL',{a:3.86,b:5.16,x:-4.72,y:1.3,w:3.95,...l});text('COACHING',{a:4.44,b:5.2,x:-4.72,y:.48,w:3.95,...l});text('PRACTICE',{a:4.84,b:5.24,x:-4.72,y:-.5,w:3.95,...l});
 text('ERIC',{a:7.48,b:9.1,x:-4.72,y:2.15,w:3.68,...l,dp:.34});text('EDMEADES',{a:7.8,b:9.14,x:-4.72,y:.8,w:3.95,...l,c:'a'});
 text('YOUR',{a:8.6,b:9.12,x:4.72,y:2.05,s:.75,...r});text('HOST',{a:8.7,b:9.16,x:4.72,y:.95,w:3.68,...r,dp:.34});
 text('CURIOUS',{a:12.68,b:13.75,x:-4.72,y:1.9,w:3.95,...l,dp:.3});text('INTRIGUED',{a:13.16,b:13.85,x:4.72,y:1.9,w:3.95,...r,c:'a',dp:.3});
 text('GROW',{a:14.44,b:17.1,x:-4.72,y:-1.35,w:3.22,...l,dp:.3});text('START',{a:16.52,b:17.15,x:4.72,y:-1.35,w:3.22,...r,c:'a',dp:.3});
 text('YOU',{a:18.92,b:21.3,x:-4.75,y:-.35,s:.95,...l,dp:.3});text('& I',{a:19.24,b:21.3,x:4.85,y:-.35,s:.95,...r,dp:.3});
 text('SOMETHING IN COMMON',{a:19.6,b:21.25,x:0.0,y:-3.05,w:9.40,z:1.6,c:'a',dp:.2});
 text('HELP',{a:21.8,b:23.35,x:-4.72,y:2.3,w:3.59,...l,z:.9,dp:.34});text('PEOPLE',{a:21.98,b:23.4,x:4.72,y:2.3,w:3.95,...r,z:.9,c:'a',dp:.34});
 text('BETTER',{a:23.72,b:25.3,x:-4.72,y:2.3,w:3.31,...l});text('RESULTS',{a:23.96,b:25.3,x:-4.72,y:1.15,w:3.95,...l,c:'a',dp:.3});
 text('BETTER',{a:24.44,b:25.3,x:4.72,y:2.3,w:3.31,...r});text('PERFORMANCE',{a:24.62,b:25.3,x:4.72,y:1.3,w:3.95,...r,c:'a',dp:.3});
 const ly=-.55;text('BUSINESS',{a:25.72,b:27.4,x:-4.75,y:ly,w:3.40,...l,z:.9});text('HEALTH',{a:26.84,b:28.4,x:4.85,y:ly,w:2.76,...r,z:.9});text('+ FITNESS',{a:27.16,b:28.42,x:4.85,y:ly-.75,w:2.76,...r,z:.9,c:'a'});
 text('RELATIONSHIP',{a:27.96,b:29.38,x:-4.75,y:ly,w:3.68,...l,z:.9});text('PARENTING',{a:28.68,b:29.4,x:4.85,y:ly,w:3.22,...r,z:.9});
 text('A BETTER',{a:32.12,b:34.05,x:-5.4,y:2.6,w:2.94,ry:.2,z:.5});text('QUALITY',{a:32.38,b:34.1,x:-5.4,y:1.6,w:3.40,ry:.2,z:.5,c:'a',dp:.3});
 text('OF',{a:32.84,b:34.05,x:5.4,y:2.6,s:.62,ry:-.2,z:.5});text('LIFE',{a:32.94,b:34.1,x:5.4,y:1.5,w:2.76,ry:-.2,z:.5,c:'a',dp:.3})};
window.frame=async(n,q=.95)=>{const t=n/FPS,fi=Math.min(n,NSRC-1);let sh=0;while(TR.shots[sh+1]<=fi)sh++;
 const pad=String(fi).padStart(5,'0');const[a,b]=await Promise.all([img(`/fgr/${pad}.jpg`),img(`/pha/${pad}.png`)]);const ta=tex(a),tb=tex(b);
 const z=ZOOM(t),hd=TR.head[fi];let shake=0,hit=0,sr=0,ss_=0,ca=0;for(const[h,s]of HITS){const d=t-h;if(d>=0&&d<1.2){shake+=s*Math.exp(-d*7);hit+=s*.16*Math.exp(-d*16);const k=(1-d/1.2)*s;if(k>ss_){ss_=k;sr=1.5*oe(d/1.4)}ca+=s*.006*Math.exp(-d*6)}}
 // zoom is anchored at frame centre; offset keeps the plate's edges outside frame
 const lim=(z-1)*.5*.9,ox=cl(.004*Math.sin(t*.7)+shake*.012*Math.sin(t*61),-lim,lim),oy=cl(-(z-1)*.45+shake*.012*Math.sin(t*73+1),-lim,lim);
 const ux=(hd[1]/1280-.5)*z+ox,uy=(.5-(hd[0]+118*(sh==0||sh==2||sh==4?1:1.25))/720)*z+oy; // head centre, screen offset from centre
 // 3D camera: orbits the z=0 plane, so graphics parallax while the speaker stays locked
 const ay=.075*Math.sin(t*.42)+.02*Math.sin(t*1.1),ax=.03*Math.sin(t*.33+1);cam.position.set(D*Math.sin(ay)*Math.cos(ax),D*Math.sin(ax),D*Math.cos(ay)*Math.cos(ax));cam.lookAt(0,0,0);cam.near=.4;cam.far=60;cam.updateProjectionMatrix();
 const gz=1+(z-1)*.35;cam.projectionMatrix.elements[0]*=gz;cam.projectionMatrix.elements[5]*=gz;cam.projectionMatrix.elements[8]=-2*ox;cam.projectionMatrix.elements[9]=-2*oy;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld();
 // omega point = on the ray through the head, behind it
 const v=new THREE.Vector3(ux*2,uy*2,.5).unproject(cam).sub(cam.position).normalize(),fw=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);O.copy(cam.position).addScaledVector(v,(D+3.2)/v.dot(fw));
 particles(t);drawText(t);drawTower(t);drawIcons(t);
 const I=OI(t);flare.position.copy(O);flare.quaternion.copy(cam.quaternion);flare.material.uniforms.I.value=I;flare.material.uniforms.t.value=t;key.position.copy(O).add(new THREE.Vector3(0,0,2.2));key.intensity=22+45*I;
 const gs=GS(t),ph=gph[Math.min(3599,Math.floor(t*100))]+GW(t)*(t*100%1)*.01;gyro.visible=gs>.01;gyro.position.copy(O);gyro.scale.setScalar(Math.max(.001,gs));GR[0].rotation.set(ph*.7,ph*.5,0);GR[1].rotation.set(1.1+ph*.35,ph*.45,ph*.2);GR[2].rotation.set(-ph*.4,.6+ph*.3,ph*.3);GR[3].rotation.set(.35*Math.sin(ph*.5),.5*Math.cos(ph*.4),-ph*.25);
 waves.forEach((g,i)=>{const[h,s]=HITS[i],d=t-h;g.visible=d>=0&&d<1.1;if(!g.visible)return;g.position.copy(O);g.quaternion.copy(cam.quaternion);g.children.forEach((m,k)=>{m.scale.setScalar(.3+(k?13:10)*oe(d/1.3));const f=s*2.2*Math.pow(1-d/1.1,4);m.material.color.setRGB(f,f*.62,f*.3)})});
 {const a=back(pr(t,14.35,14.9))*(1-ie(pr(t,17.0,17.45))),s=.55+1.3*ss(pr(t,14.4,16.2));latt.visible=a>.01&&t<17.5&&t>14.35;latt.position.set(-5.25,1.55,.2);latt.scale.setScalar(Math.max(.001,a*s));latt.rotation.set(.3,t*.7,.1);
  const b=back(pr(t,16.4,16.85))*(1-ie(pr(t,17.05,17.5)));spark.visible=b>.01&&t<17.55&&t>16.4;spark.position.set(5.25,1.55,.2);spark.scale.setScalar(Math.max(.001,b));spark.children.forEach((c,i)=>c.rotation.set(i*.7+t*(1+.3*i),t*1.4-i,0))}
 {const g=io(pr(t,30.9,32.4)),x=ie(pr(t,34.25,34.9));om.visible=g>0&&x<.995;OMH.forEach(h=>h.geometry.setDrawRange(0,Math.floor(h.userData.n/h.userData.q*g)*h.userData.q));om.position.set(O.x*x,mix(0,O.y,x),mix(0,O.z,x));om.scale.setScalar(Math.max(.001,1-x));om.rotation.set(0,.1*Math.sin(t*1.3)*(1-x),x*2)}
 rnd.setClearColor(0,0);const render=(r,n,f)=>{// custom near/far slicing at the speaker's plane
  const e=cam.projectionMatrix.elements;e[10]=-(f+n)/(f-n);e[14]=-2*f*n/(f-n);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();rnd.setRenderTarget(r);rnd.clear();rnd.render(scene,cam)};
 render(RB,D,60);render(RF,.5,D);bloom(RB,CB);bloom(RF,CF);
 U.bg.value=BG[sh];U.fg.value=ta;U.al.value=tb;U.B.value=RB.texture;U.F.value=RF.texture;['b','f'].forEach((c,j)=>[0,1,2].forEach(i=>U[c+i].value=(j?CF:CB)[i][1].texture));
 U.dim.value=DIM(t);U.per.value=PERS(t);U.zm.value=z;U.off.value.set(ox,oy);U.par.value.set(ay*.12,-ax*.12);U.o.value.set(ux+.5,uy+.5);U.sh.value.set(sr,ss_,0);U.t.value=n%97;U.ca.value=ca;U.hit.value=hit;U.fade.value=(1-pr(t,35.0,35.2))*pr(t,-.1,.12);
 pass(comp,null);ta.dispose();tb.dispose();
 const bl=await new Promise(r=>rnd.domElement.toBlob(r,'image/jpeg',q));await fetch(`/out/${n}`,{method:'POST',body:bl})};

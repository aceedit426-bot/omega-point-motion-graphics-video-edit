import * as THREE from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {W,H,cl,mix,pr,back,spring,h1,ecg,io,ss,LIME,BONE,INK,BLUE,RED,GOLD} from './kit.js';
let R,envT;const V=THREE.Vector3,M=(c,r=.42,m=.05,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const mk=()=>{const s=new THREE.Scene;s.environment=envT;s.environmentIntensity=.5;const k=new THREE.DirectionalLight(0xffffff,1.55);k.position.set(-3,5,7);s.add(k);const b=new THREE.DirectionalLight(0x5b7bff,2.2);b.position.set(6,-2,-3);s.add(b);return s};
const cam=new THREE.PerspectiveCamera(30,16/9,.1,100);
const tex=async u=>{const t=await new THREE.TextureLoader().loadAsync(u);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
export const S3={};
const cvTex=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return[c.getContext('2d'),t]};
export async function init3(sice){
 R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(W,H,false);R.setClearColor(0,0);R.toneMapping=THREE.NoToneMapping;
 envT=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment,.04).texture;
 // ---- SICE logo, extruded from the traced vector
 {const s=S3.sice=mk(),root=new THREE.Group;s.add(root);
  const ex=(d,c,side,dep)=>{const sh=[];const q=new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${d}"/></svg>`);for(const p of q.paths)sh.push(...p.toShapes());
   const G=new THREE.ExtrudeGeometry(sh,{depth:dep,bevelEnabled:true,bevelThickness:4,bevelSize:1.5,bevelSegments:2,curveSegments:8});G.computeBoundingBox();const o=G.boundingBox.getCenter(new V);G.translate(-o.x,-o.y,-dep/2);
   const m=new THREE.Mesh(G,[M(c,.38),M(side,.5)]);const g=new THREE.Group;m.scale.set(1,-1,1);g.add(m);g.userData.o=new V(o.x,-o.y,0);root.add(g);return g};
  const B=sice.bone.filter(b=>b.box[2]-b.box[0]>20).sort((a,b)=>a.box[0]-b.box[0]);const L=B.map(b=>ex(b.d,BONE,'#4a43a8',70));
  const jn=f=>sice.lime.filter(b=>f(b.box)).map(b=>b.d).join('');
  const big=b=>b[2]-b[0]>0;
  S3.siceP={root,L,cross:ex(jn(b=>b[0]>-90&&b[2]<135),LIME,'#7c8110',95),mega:ex(jn(b=>b[0]>-420&&b[2]<-230&&!(b[3]<40)),LIME,'#7c8110',80),n26:ex(jn(b=>b[0]>350),LIME,'#7c8110',80),bolts:sice.lime.filter(b=>b.box[2]<-370&&b.box[0]<-400&&b.box[2]-b.box[0]>18&&b.box[2]-b.box[0]<45).map(b=>ex(b.d,LIME,'#7c8110',40))};
 }
 // ---- medallions
 {const cap=(t,rim)=>{const g=new THREE.Group;const b=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.16,96,1,true),M(rim,.25,.75));b.rotation.x=Math.PI/2;g.add(b);
   for(const s of[1,-1]){const f=new THREE.Mesh(new THREE.CircleGeometry(.995,96),new THREE.MeshBasicMaterial({map:t}));f.position.z=.081*s;if(s<0)f.rotation.y=Math.PI;g.add(f);const r=new THREE.Mesh(new THREE.TorusGeometry(1,.035,12,96),M(rim,.22,.8));r.position.z=.07*s;g.add(r)}return g};
  for(const[n,c]of[['ghamsu','#3a35c9'],['methodist','#EDB329']]){const s=S3[n]=mk();const g=cap(await tex(n+'.png'),c);s.add(g);s.userData.g=g}}
 // ---- blood-pressure monitor
 {const s=S3.bp=mk(),g=new THREE.Group;s.add(g);g.add(new THREE.Mesh(new RoundedBoxGeometry(3.4,2.7,1,6,.28),M('#f3f1f7',.35)));
  const fr=new THREE.Mesh(new RoundedBoxGeometry(2.7,1.75,.12,4,.05),M(INK,.3));fr.position.set(-.12,.28,.5);g.add(fr);const[c,t]=cvTex(810,525);const sc=new THREE.Mesh(new THREE.PlaneGeometry(2.55,1.62),new THREE.MeshBasicMaterial({map:t}));sc.position.set(-.12,.28,.57);g.add(sc);
  const bt=new THREE.Mesh(new THREE.CylinderGeometry(.24,.26,.14,40),M(BLUE,.3));bt.rotation.x=Math.PI/2;bt.position.set(-.9,-.96,.54);g.add(bt);const b2=new THREE.Mesh(new RoundedBoxGeometry(1,.3,.14,4,.07),M(LIME,.35));b2.position.set(.3,-.96,.53);g.add(b2);
  const cu=new THREE.CatmullRomCurve3([new V(1.6,.3,0),new V(2.5,.5,.2),new V(2.8,-1,.6),new V(2.2,-2,.8),new V(1,-2.6,.6)]);g.add(new THREE.Mesh(new THREE.TubeGeometry(cu,60,.1,14),M('#2a2a35',.5)));
  s.userData={g,c,t}}
 // ---- glucometer with strip and falling drop
 {const s=S3.glu=mk(),g=new THREE.Group;s.add(g);const b=new THREE.Mesh(new RoundedBoxGeometry(1.7,3,.5,8,.24),M(BLUE,.3));g.add(b);const f=new THREE.Mesh(new RoundedBoxGeometry(1.42,1.6,.1,4,.05),M(INK,.25));f.position.set(0,.4,.25);g.add(f);
  const[c,t]=cvTex(420,480);const sc=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.48),new THREE.MeshBasicMaterial({map:t}));sc.position.set(0,.4,.31);g.add(sc);
  for(const x of[-.35,.35]){const q=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.1,32),M(x<0?BONE:LIME,.35));q.rotation.x=Math.PI/2;q.position.set(x,-.86,.27);g.add(q)}
  const st=new THREE.Mesh(new RoundedBoxGeometry(.42,1.1,.06,3,.02),M('#fff',.5));st.position.set(0,1.9,0);g.add(st);const tip=new THREE.Mesh(new RoundedBoxGeometry(.3,.22,.07,3,.02),M(RED,.4));tip.position.set(0,2.3,0);g.add(tip);
  const pts=[];for(let i=0;i<=24;i++){const a=i/24*Math.PI;pts.push(new THREE.Vector2(.26*Math.sin(a)*(1-.45*Math.cos(a/1)*(a<1.57?1:0)),i==0?.52:.26*Math.cos(a)+(a<1.57?.26*Math.cos(a)**3:0)))}
  const d=new THREE.Mesh(new THREE.LatheGeometry(pts,40),M('#d3130c',.12));s.add(d);s.userData={g,c,t,d}}
 // ---- red blood cells
 {const s=S3.rbc=mk();const p=[];for(let i=0;i<=28;i++){const r=i/28;const y=.5*Math.sqrt(1-r*r)*(.21+2*r*r-1.12*r**4);p.push(new THREE.Vector2(r,y))}for(let i=27;i>=0;i--)p.push(new THREE.Vector2(p[i].x,-p[i].y));
  const m=new THREE.InstancedMesh(new THREE.LatheGeometry(p.reverse(),36),M('#e0190f',.3,.0),46);s.add(m);s.userData={m}}
 // ---- capsules and tablets
 {const s=S3.pill=mk();const h=new THREE.SphereGeometry(.42,24,12,0,7,0,Math.PI/2),cy=new THREE.CylinderGeometry(.42,.42,.7,24,1,true);cy.translate(0,.35,0);h.translate(0,.7,0);const N=34;const A=[];for(const c of[0,1])for(const q of[h,cy]){const G=q.clone();if(c)G.rotateX(Math.PI);const m=new THREE.InstancedMesh(G,M('#fff',.2),N);s.add(m);A.push([m,c])}
  const cs=[[LIME,BONE],[RED,'#ffffff'],[BLUE,LIME],[GOLD,BLUE]].map(q=>q.map(z=>new THREE.Color(z)));for(const[m,c]of A)for(let i=0;i<N;i++)m.setColorAt(i,cs[i%4][c]);s.userData={A,N}}
}
const D=new THREE.Object3D;
export function shot(name,w,h,fov,z){cam.fov=fov;cam.near=z*.02;cam.far=z*12;cam.aspect=w/h;cam.position.set(0,0,z);cam.lookAt(0,0,0);cam.updateProjectionMatrix();R.setScissorTest(true);R.setViewport(0,0,w,h);R.setScissor(0,0,w,h);R.clear();R.render(S3[name],cam);return R.domElement}
export const pose={
 sice(t,o={}){const{root,L,cross,mega,n26,bolts}=S3.siceP,put=(g,x,y,z,s,rx=0,ry=0,rz=0)=>{const c=g.userData.o;g.position.set(c.x+x,c.y+y,z);g.scale.setScalar(Math.max(s,.0001));g.rotation.set(rx,ry,rz)};
  L.forEach((g,i)=>{const k=pr(t,i*.13,i*.13+.34),e=1-Math.pow(1-k,3);put(g,0,mix(i%2?-900:900,0,e)+(k>=1?-14*Math.exp(-(t-i*.13-.34)*9)*Math.cos((t-i*.13-.34)*30)*(i%2?-1:1):0),0,k>0?1:0,0,mix(i%2?2.4:-2.4,0,e))});
  const c=pr(t,.62,.95);put(cross,0,mix(900,0,c*c),mix(400,14,c),c>0?1:0,0,mix(6.28,0,ss(c)));
  const m=back(pr(t,.95,1.3));put(mega,mix(-260,0,m),0,10,pr(t,.95,1.0)>0?m*(1+.05*Math.max(0,Math.sin(t*16))*(t>1.3?1:0)):0,0,0,mix(-1,0,m)+.03*Math.sin(t*16));
  bolts.forEach((b,i)=>{const on=t>1.25+i*.05,f=.7+.45*Math.abs(Math.sin(t*9+i*1.9));put(b,-16*Math.abs(Math.sin(t*9+i*1.9)),0,20,on?f:0,0,0,.2*Math.sin(t*20+i))});
  const n=pr(t,1.32,1.52);put(n26,0,0,mix(900,14,n*n),n>0?mix(3,1,n):0,0,0,mix(.6,0,n));root.rotation.set(o.rx||0,o.ry||0,0);},
 coin(n,ry,rx=0){S3[n].userData.g.rotation.set(rx,ry,0)},
 bp(t,k){const{g,c,t:x}=S3.bp.userData;g.rotation.set(.14+.05*Math.sin(t*1.3),mix(-2.6,-.34,back(k))+.12*Math.sin(t*.9),.03);g.scale.setScalar(back(k)+.001);
  const u=ss(pr(t,.5,1.9)),pump=pr(t,.2,.6);c.fillStyle='#d9e6d0';c.fillRect(0,0,810,525);c.fillStyle=INK;c.textBaseline='middle';c.font='34px Anton';c.textAlign='left';['SYS mmHg','DIA mmHg','PULSE'].forEach((s,i)=>c.fillText(s,36,[110,290,440][i]));c.textAlign='right';c.font='190px Anton';c.fillText(Math.round(mix(0,120,u)),770,118);c.fillText(Math.round(mix(0,80,u)),770,302);c.font='110px Anton';c.fillText(Math.round(mix(0,72,u)),770,452);
  c.fillRect(30,205,750,5);c.fillRect(30,392,750,5);const b=1+.3*Math.max(0,ecg((t*1.2)%1));c.fillStyle=RED;c.save();c.translate(330,452);c.scale(.36*b,.36*b);c.fill(new Path2D('M0 78C-120 -5 -88 -95 -42 -95C-14 -95 0 -72 0 -58C0 -72 14 -95 42 -95C88 -95 120 -5 0 78Z'));c.restore();x.needsUpdate=true},
 glu(t,k){const{g,c,t:x,d}=S3.glu.userData;g.rotation.set(-.12,mix(2.8,.32,back(k))+.14*Math.sin(t*1.1),mix(.6,-.1,back(k)));g.scale.setScalar(back(k)+.001);g.position.y=-.55;
  const f=pr(t,.45,.95),y=mix(3.6,1.78,f*f);d.position.set(.22,y,.12);d.scale.setScalar(t<.4?.001:f<1?1:Math.max(.001,1-pr(t,.95,1.12)));
  const u=pr(t,1.2,1.9);c.fillStyle='#d9e6d0';c.fillRect(0,0,420,480);c.fillStyle=INK;c.textAlign='center';c.textBaseline='middle';c.font='46px Anton';c.fillText('GLUCOSE',210,60);if(t<1.15){c.font='96px Anton';c.fillText('· · ·'.slice(0,1+((t*6|0)%3)*2),210,230)}else{c.font='200px Anton';c.fillText((5.4*ss(u)).toFixed(1),210,238)}c.font='46px Anton';c.fillText('mmol/L',210,382);c.fillStyle='#2b9348';if(u>=1)c.fillRect(40,424,340,26);x.needsUpdate=true},
 rbc(t){const m=S3.rbc.userData.m;for(let i=0;i<46;i++){const z=((h1(i)*26+t*7)%26)-20,a=h1(i+50)*6.283,r=1.7+h1(i+90)*4.6;D.position.set(Math.cos(a)*r*1.5+.3*Math.sin(t+i),Math.sin(a)*r+.25*Math.cos(t*1.2+i),z);D.rotation.set(t*(1+h1(i+7))+i,t*.8+i*2,i);D.scale.setScalar(.62+.4*h1(i+3));D.updateMatrix();m.setMatrixAt(i,D.matrix)}m.instanceMatrix.needsUpdate=true},
 pill(t){const{A,N}=S3.pill.userData;for(let i=0;i<N;i++){const d=h1(i+30)*1.0,q=t-d,y=8-(q>0?q*5.4+q*q*1.6:0);D.position.set((h1(i)-.5)*17,y,-5+h1(i+60)*6);D.rotation.set(i+t*(2+3*h1(i+2)),i*2,i*3+t*2.4);D.scale.setScalar(.75+.5*h1(i+8));D.updateMatrix();for(const[m]of A)m.setMatrixAt(i,D.matrix)}for(const[m]of A)m.instanceMatrix.needsUpdate=true}
};

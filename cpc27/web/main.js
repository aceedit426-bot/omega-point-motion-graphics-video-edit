import * as THREE from 'three';
import {TTFLoader} from 'three/examples/jsm/loaders/TTFLoader.js';
import {Font} from 'three/examples/jsm/loaders/FontLoader.js';
import {TextGeometry} from 'three/examples/jsm/geometries/TextGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {CAP} from './captions.js';
const W=1080,H=1920,NSRC=795,D=2400;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,pr=(t,a,b)=>cl((t-a)/(b-a)),ss=x=>x*x*(3-2*x);
const io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,oe=x=>x>=1?1:1-Math.pow(2,-10*x),ie=x=>x<=0?0:Math.pow(2,10*x-10),o3=x=>1-Math.pow(1-x,3);
const back=(x,c=1.7)=>1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);
const K=k=>t=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const e=k[i][2]||ss;return mix(k[i-1][1],k[i][1],e(pr(t,k[i-1][0],k[i][0])))}return k[k.length-1][1]};
let sd=7;const R=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const C3=(a,b,c)=>new THREE.Vector3(a,b,c);
const img=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>j(Error('load '+u));i.src=u});

// ---------- timeline ----------
const HITS=[[.40,.7],[.64,1],[1.28,.55],[1.52,.8],[3.16,.8],[4.30,.9],[5.1,.35],[7.60,.6],[9.84,.9],[10.96,.45],[12.16,.5],[13.76,1.7],[15.44,1.3],[16.24,1],[16.88,1.5],[18.24,1],[18.88,.6],[23.17,.5],[23.78,.7],[25.1,1.2],[26.42,1.3],[26.85,.5],[27.1,.35]];
const hit=(t,d=9)=>HITS.reduce((s,[a,v])=>t>=a?s+v*Math.exp(-(t-a)*d):s,0);
const ZOOM=K([[0,2.5],[.38,1.1,o3],[2,1.15],[2.06,1.05],[3.1,1.09],[3.2,1.16,o3],[4.8,1.1],[6.5,1.02],[9.7,1.06],[9.86,1.02],[12.05,1.05],[12.18,1.03],[13.7,1.08],[13.8,1.15,o3],[15.4,1.13],[15.5,1.19,o3],[16.2,1.17],[16.9,1.22],[18.05,1.25],[18.22,1.02,io],[19.75,1.05],[21,1.13,io],[22.3,1.03],[23.1,1.05],[24.9,1.1],[25.08,1.03,io],[26.2,1.05]]);
const WHIP=K([[0,1],[.34,.35],[.44,0],[2,0],[2.05,.3],[2.14,0],[4.78,0],[4.9,.3],[5.0,0],[11.98,0],[12.12,.4],[12.2,0],[18.02,0],[18.16,.7],[18.28,0],[20.3,0],[21.1,.28],[22.1,0],[25,0],[25.1,.5],[25.25,0],[26.2,0],[26.42,.8],[26.62,0]]);
// 0 cobalt dusk, 1 crimson revival
const RED=K([[0,0],[1.5,.25],[4.8,.1],[11.9,.1],[12.3,.45],[13.72,.6],[13.8,1],[18.1,1],[18.3,.35],[22,.15],[25,.3]]);
const RAYS=K([[0,1.2],[.6,1.5],[3,1],[4.8,1],[5.1,.3],[9.7,.35],[9.9,1],[12,.5],[13.8,.8],[18,.8],[18.3,1.5],[19.8,.8],[22.2,.5],[25,.9]]);
const EQA=K([[.3,0],[.7,1],[4.7,1],[5,0],[9.7,0],[10,.8],[12,.8],[12.4,.25],[13.7,.3],[13.8,0]]);
const FIRE=K([[11.9,0],[12.3,.3],[13.7,.42],[13.82,1.08],[14.6,.75],[15.4,.75],[15.5,1.1],[16.8,.8],[16.95,1.2],[18,.9],[18.25,.15],[19.5,0],[24.8,0],[25.1,1],[26.3,.8],[26.5,1.1],[27.5,.72],[30,.72]]);
const DOF=K([[0,.15],[4.8,.1],[18.3,.15],[19.8,.3],[22.2,.35],[22.6,1],[24.9,1]]);
const EMB=K([[0,.35],[.7,.6],[4.8,.35],[11.9,.3],[13.7,.7],[13.8,1.6],[18,1.5],[18.4,.7],[22.3,.35],[25,.6],[25.1,1.4],[30,1]]);
const WORLD=K([[24.98,0],[25.42,1]]);
const warp=t=>{const a=19.75,b=22.3;if(t<a||t>b)return t;const u=(t-a)/(b-a);return a+(b-a)*(u+.5*(Math.cos(6.2832*u)-1)/6.2832)};

// ---------- renderer ----------
const rnd=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,alpha:false});rnd.setPixelRatio(1);rnd.setSize(W,H,false);rnd.autoClear=false;
rnd.outputColorSpace=THREE.LinearSRGBColorSpace;rnd.toneMapping=THREE.NoToneMapping;document.body.appendChild(rnd.domElement);
const cam=new THREE.PerspectiveCamera(2*Math.atan(H/2/D)*180/Math.PI,W/H,60,9000);cam.position.z=D;
const env=new THREE.PMREMGenerator(rnd).fromScene(new RoomEnvironment(),.03).texture;
const mk=()=>{const s=new THREE.Scene();s.environment=env;s.environmentIntensity=.75;const k=new THREE.DirectionalLight(0xffe2b0,1.35);k.position.set(-600,1100,1500);s.add(k);const r=new THREE.DirectionalLight(0xff5a28,2.4);r.position.set(900,-700,500);s.add(r);return s};
const SB=mk(),SF=mk();          // behind / in front of the people
const rt=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false,...o});
const RS=rt(W,H,{depthBuffer:true,samples:4}),RA=rt(W,H),RFi=rt(270,480),B1=rt(W/4,H/4),B2=rt(W/4,H/4),B3=rt(W/16|0,H/16|0),B4=rt(W/16|0,H/16|0);
const fsc=new THREE.Scene(),fcam=new THREE.Camera(),fq=new THREE.Mesh(new THREE.PlaneGeometry(2,2));fq.frustumCulled=false;fsc.add(fq);
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const NO=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
vec3 heat(float x){return vec3(1.,.14,.03)*smoothstep(.0,.35,x)*1.0+vec3(.25,.55,.04)*smoothstep(.28,.72,x)+vec3(.05,.28,.6)*smoothstep(.72,1.15,x);}`;
const pass=(fs,u,o={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:NO+'varying vec2 v;'+fs,uniforms:u,depthTest:false,depthWrite:false,...o});
const draw=(m,t)=>{fq.material=m;rnd.setRenderTarget(t);rnd.render(fsc,fcam)};
const tex=(o={})=>{const t=new THREE.Texture();t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;return Object.assign(t,o)};
const tBg=tex(),tFg=tex(),tPh=tex();
const S={t:{value:0},tBg:{value:tBg},tFg:{value:tFg},tPh:{value:tPh},zm:{value:1},off:{value:new THREE.Vector2},rot:{value:0},red:{value:0},rays:{value:0},eqa:{value:0},eq:{value:new Array(24).fill(0)},dof:{value:0},world:{value:0},hit:{value:0},tFi:{value:RFi.texture},fire:{value:0},
 st:{value:new THREE.Vector3},sc:{value:[0,1,2].map(()=>new THREE.Vector2)},sm:{value:0},fa:{value:1},gr:{value:0}};
// screen uv -> source uv, including the three-way split
const MAP=`uniform float t,zm,rot,sm,hit,red;uniform vec2 off;uniform vec3 st;uniform vec2 sc[3];
vec2 src(vec2 p,float par,out float edge){vec2 c=vec2(.5,.56);vec2 q=p-c;q.x*=.5625;q=mat2(cos(rot),sin(rot),-sin(rot),cos(rot))*q;q.x/=.5625;
 vec2 a=q/mix(1.,zm,par)+c-off*par;edge=0.;float k=min(2.,floor(p.x*3.));float s=k<.5?st.x:k<1.5?st.y:st.z;
 float pos=k==1.?p.y:1.-p.y;float w=s*1.08-.04+.03*sin(p.x*9.42);
 if(s>0.&&pos<w){vec2 ce=k<.5?sc[0]:k<1.5?sc[1]:sc[2];vec2 b=ce+(p-vec2((k+.5)/3.,.60))/1.34;a=mix(b,a,sm);
  float d=abs(p.x*3.-k);d=min(d,1.-d)/3.*1080.;edge=(1.-smoothstep(4.,6.,d))*(1.-sm)*step(.02,p.x)*step(p.x,.98);edge=max(edge,(1.-smoothstep(0.,.012,w-pos))*step(s,.999));}
 return clamp(a,.001,.999);}`;
const mBg=pass(MAP+`uniform sampler2D tBg,tFi;uniform float rays,eqa,dof,world,fire;uniform float eq[24];
vec3 wo(vec2 p){vec2 q=(p-vec2(.5,.62))*vec2(.5625,1.);float r=length(q);vec3 c=mix(vec3(.50,.02,.035),vec3(.13,.004,.02),smoothstep(.02,.52,r));
 float n=fb(p*vec2(2.6,3.8)+vec2(t*.05,-t*.09));c*=.62+.75*n;float a=atan(q.y,q.x);float ra=ns(vec2(a*7.+t*.12,t*.2))*ns(vec2(a*17.-t*.2,3.));c+=vec3(.9,.16,.05)*ra*smoothstep(.62,.12,r)*smoothstep(.03,.24,r)*.5;
 float ln=abs(fract(r*46.+2.2*fb(p*5.))-.5);c*=.97+.06*smoothstep(.1,.4,ln);
 float sx=min(p.x,1.-p.x);float sw=.055+.035*sin(p.y*5.+t*.9+step(.5,p.x)*2.)+.02*sin(p.y*11.-t*1.3);float cu=smoothstep(sw+.05,sw-.06,sx);float fo=.5+.5*sin(sx*120.+p.y*6.+4.*ns(vec2(p.y*3.,t*.5)));
 c=mix(c,mix(vec3(.55,.12,.01),vec3(1.,.62,.16),fo),cu*.62*smoothstep(.0,.25,p.y));return c;}
void main(){float e;vec2 s=src(v,.72,e);vec3 c;
 if(dof>.2){c=vec3(0);float w=0.;for(int i=0;i<18;i++){float f=float(i)+.5;float r=sqrt(f/18.)*dof*.021;float a=f*2.39996;vec3 x=textureLod(tBg,clamp(s+r*vec2(cos(a),sin(a)*.5625),.001,.999),1.5).rgb;float g=.15+pow(dot(x,vec3(.333)),5.)*5.;c+=x*g;w+=g;}c/=w;}
 else c=textureLod(tBg,s,dof*5.).rgb;
 float l=dot(c,vec3(.3,.59,.11)),sa=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
 float sky=smoothstep(.70,.80,s.y)*smoothstep(.60,.72,l)*smoothstep(.24,.13,sa+max(0.,c.r-c.b)*2.);
 float ls=dot(textureLod(tBg,s,4.).rgb,vec3(.3,.59,.11));float cd=clamp((ls-.72)*3.2,0.,1.);float hz=smoothstep(1.02,.76,s.y);
 vec3 sk=mix(mix(vec3(.012,.035,.16),vec3(.10,.25,.62),cd*.8+.1),vec3(1.,.56,.17),pow(hz,2.2)*.85);
 vec3 sr=mix(mix(vec3(.10,.004,.012),vec3(.60,.05,.03),cd*.8+.15),vec3(1.,.42,.09),pow(hz,1.9)*.9);
 vec3 sc2=mix(sk,sr,red);
 vec3 g=pow(c,vec3(1.45));g=mix(vec3(dot(g,vec3(.3,.59,.11))),g,1.12);g*=mix(vec3(.62,.60,.78),vec3(.74,.34,.27),red);g*=mix(1.,.72,smoothstep(.5,.2,v.y));
 c=mix(g,sc2,sky);
 // golden rays from behind the speaker
 vec2 q=(v-vec2(.5,.60))*vec2(.5625,1.);float a=atan(q.y,q.x),r=length(q);float ry=pow(ns(vec2(a*6.+t*.35,t*.3)),2.)*1.5*pow(ns(vec2(a*15.-t*.25,7.)),1.)+.16;
 c+=mix(vec3(1.,.66,.24),vec3(1.,.36,.10),red)*ry*rays*(1.+hit)*(exp(-r*3.4)*1.15)*mix(.18,1.,smoothstep(.02,.24,r))*smoothstep(-.25,.15,q.y+.12);
 // EQ
 if(eqa>0.&&v.y>.5){float n=46.,X=v.x*n,i=floor(X);int k=int(min(23.,abs(i-22.5)));float hh=eq[k]*.155*eqa+.003;float y=(v.y-.505);float in1=smoothstep(.12,.2,fract(X))*smoothstep(.88,.8,fract(X));float seg=smoothstep(.1,.25,fract(y*130.));
  float b=in1*seg*step(0.,y)*step(y,hh);c=mix(c,mix(vec3(1.,.45,.08),vec3(1.,.9,.55),y/.15)*1.15,b*.82);c+=vec3(1.,.5,.12)*in1*step(0.,y)*exp(-max(0.,y-hh)*60.)*.10*eqa;}
 if(world>0.){float n=fb(v*vec2(4.,6.)+t*.3);float d=length((v-vec2(.5,.55))*vec2(.5625,1.))*1.35+n*.42-world*1.55;float m=smoothstep(.03,-.03,d);c=mix(c,wo(v),m);c+=heat(1.1-abs(d)*9.)*step(abs(d),.14)*1.4*step(world,.999);}
 vec4 f=texture2D(tFi,v);c=c*(1.-f.a*.6)+f.rgb;
 c=mix(c,vec3(1.,.78,.36),e);gl_FragColor=vec4(c,1.);}`,S);
const mFg=pass(MAP+`uniform sampler2D tFg,tPh;uniform float fa,rays,world;
void main(){float e;vec2 s=src(v,1.,e);float a=texture2D(tPh,s).r;if(a<.004&&e<.01)discard;vec2 px=vec2(1./720.,1./1280.);
 vec3 c=texture2D(tFg,s).rgb;vec3 b=(texture2D(tFg,s+px*vec2(1.2,0)).rgb+texture2D(tFg,s-px*vec2(1.2,0)).rgb+texture2D(tFg,s+px*vec2(0,1.2)).rgb+texture2D(tFg,s-px*vec2(0,1.2)).rgb)*.25;c=clamp(c+(c-b)*.9,0.,1.);
 float l=dot(c,vec3(.3,.59,.11));float bl=smoothstep(.10,.35,c.b-max(c.r,c.g));
 c=mix(c,pow(c,vec3(.76)),1.-bl);c=mix(c,c*c*(3.-2.*c),.28);c=mix(c,c*vec3(1.06,1.0,.92),1.-bl);c=mix(c,c*vec3(.9,1.02,1.16)+vec3(0.,.01,.035),bl);c*=mix(1.02,.97,red);c=mix(c,c*vec3(1.05,.95,.9),red*(1.-bl)*.6);
 // amber rim from the matte
 float u=textureLod(tPh,s+vec2(0.,.010),3.6).r;float sd=textureLod(tPh,s+vec2(.012,.004),3.2).r;float u2=textureLod(tPh,s+vec2(-.012,.004),3.2).r;float rim=a*clamp(max(1.-u,max(1.-sd,1.-u2)*.8)-.12,0.,1.);
 c+=mix(vec3(1.,.60,.20),vec3(1.,.30,.07),max(red,world*.8))*rim*(.55+.3*rays+hit*.25)*smoothstep(.12,.45,s.y);
 c*=mix(1.,.62,smoothstep(.34,.08,v.y));
 c=mix(c,vec3(1.,.78,.36),e);gl_FragColor=vec4(c,max(a*fa,e));}`,S,{transparent:true});
const mFire=pass(`uniform float t,fire,world;void main(){vec2 p=v;float sx=min(p.x,1.-p.x);
 vec2 q=vec2(p.x*3.2,p.y*3.0-t*1.9);vec2 w=vec2(fb(q*.8+vec2(0.,t*.4)),fb(q*.8+7.));float n=fb(q+w*1.5);
 float hb=mix(.62,.34,world)*fire;float base=1.-p.y/max(.001,hb*(1.05-.55*smoothstep(0.,.5,sx)*(1.-world*.4)));float side=(1.-sx/(.13*fire+.001))*.55*smoothstep(1.,.3,p.y);
 float f=max(base,side*.9)*1.1+(n-.52)*1.9;f*=smoothstep(0.,.12,fire);f=clamp(f,0.,1.15);
 vec3 c=heat(f*.95)*smoothstep(.02,.3,f);float a=smoothstep(.05,.55,f);gl_FragColor=vec4(c*mix(.8,.62,world),a);}`,S);
const mFireF=pass(`uniform sampler2D tFi;uniform float t,fire,world;void main(){vec2 p=vec2(1.-v.x,v.y*1.9+.05);vec4 f=texture2D(tFi,p);float k=smoothstep(.42,.05,v.y)*(1.-world)*step(.01,fire);gl_FragColor=vec4(f.rgb*.55*k,f.a*.35*k);}`,S,{transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
const mAcc=pass('uniform sampler2D a;uniform float k;void main(){gl_FragColor=vec4(texture2D(a,v).rgb*k,1.);}',{a:{value:null},k:{value:1}},{transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor});
const mBr=pass('uniform sampler2D a,o;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++){vec2 d=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.)/vec2(1080.,1920.);vec3 x=texture2D(a,v+d).rgb;vec4 q=texture2D(o,v+d);x=x*(1.-q.a)+q.rgb*.55;c+=x;}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(c,vec3(2.))*smoothstep(.72,1.15,l),1.);}',{a:{value:null},o:{value:null}});
const mBl=pass('uniform sampler2D a;uniform vec2 d;void main(){vec3 c=texture2D(a,v).rgb*.196;c+=(texture2D(a,v+d*1.41).rgb+texture2D(a,v-d*1.41).rgb)*.297;c+=(texture2D(a,v+d*3.3).rgb+texture2D(a,v-d*3.3).rgb)*.094;c+=(texture2D(a,v+d*5.2).rgb+texture2D(a,v-d*5.2).rgb)*.011;gl_FragColor=vec4(c,1.);}',{a:{value:null},d:{value:new THREE.Vector2}});
const P={a:{value:null},o:{value:null},b:{value:B1.texture},b2:{value:B3.texture},whip:{value:0},ab:{value:0},t:{value:0},bm:{value:1},fl:{value:0},cap:{value:0}};
const mPost=pass(`uniform sampler2D a,o,b,b2;uniform float whip,ab,t,fl,cap,bm;
vec3 S(vec2 p){return texture2D(a,clamp(p,.0005,.9995)).rgb;}
void main(){vec2 c=vec2(.5,.58),d=v-c;vec3 x;
 if(whip>.004){x=vec3(0);float j=h1(v*731.+t);for(int i=0;i<16;i++){x+=S(c+d*(1.-whip*.34*(float(i)+j)/16.));}x/=16.;}else{float k=ab*.006+.0006;x=vec3(S(v+d*k).r,S(v).g,S(v-d*k).b);}
 x+=bm*(texture2D(b,v).rgb*.42+texture2D(b2,v).rgb*vec3(.50,.36,.26));
 x*=1.-.42*smoothstep(.45,1.05,length(d*vec2(.95,1.)));
 x*=1.-cap*.60*smoothstep(.36,.17,v.y);
 x+=vec3(1.,.82,.55)*fl;
 vec4 q=texture2D(o,v);x=x*(1.-q.a)+q.rgb;
 x=mix(x,1.-exp(-x*1.25),smoothstep(.75,1.3,max(x.r,max(x.g,x.b)))*.55);
 float g=(h1(v*vec2(1080.,1920.)*.5+fract(t*7.13)*311.)-.5);x+=g*.034*(1.-.5*x.g);gl_FragColor=vec4(x,1.);}`,P);

// ---------- embers: elongated along their own velocity ----------
function embers(n,z0,z1,size,seed){sd=seed;const g=new THREE.InstancedBufferGeometry();g.index=new THREE.BufferAttribute(new Uint16Array([0,1,2,2,1,3]),1);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]),3));
 const a=new Float32Array(n*4),b=new Float32Array(n*4);for(let i=0;i<n;i++){a.set([R(),R(),mix(z0,z1,R()),R()],i*4);b.set([R(),R(),R(),R()],i*4)}
 g.setAttribute('a',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('b',new THREE.InstancedBufferAttribute(b,4));g.instanceCount=n;
 const m=new THREE.ShaderMaterial({uniforms:{t:S.t,am:{value:1},sz:{value:size},vel:{value:1}},transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,
 vertexShader:`attribute vec4 a,b;uniform float t,sz,vel;varying vec2 q;varying float k;varying vec3 c;
 vec3 pos(float T){float sp=.10+.34*b.x*b.x;float y=fract(a.y+T*sp*.55);vec3 p=vec3((a.x-.5)*1700.,(y-.5)*2500.,a.z);p.x+=sin(T*(1.+b.y*2.)+a.w*40.)*(30.+90.*b.z)+y*220.*(b.w-.35);p.z+=sin(T*.7+a.x*30.)*60.;return p;}
 void main(){vec3 p=pos(t),p2=pos(t+.016);vec4 A=modelViewMatrix*vec4(p,1.),B=modelViewMatrix*vec4(p2,1.);vec2 d=B.xy-A.xy;float L=length(d);if(L>200.){d=vec2(0,1);L=1.;}vec2 n=normalize(d+1e-4);float s=sz*(.35+1.6*b.y*b.y);
 A.xy+=n*position.y*(s+L*1.6)+vec2(-n.y,n.x)*position.x*s;gl_Position=projectionMatrix*A;q=position.xy;k=(.45+.55*sin(t*(8.+20.*b.z)+a.w*60.))*smoothstep(0.,.1,fract(a.y+t*(.10+.34*b.x*b.x)*.55));c=mix(vec3(1.,.28,.05),vec3(1.,.74,.30),b.w);}`,
 fragmentShader:'varying vec2 q;varying float k;varying vec3 c;uniform float am;void main(){float r=length(q);float f=exp(-r*r*4.5)*1.3+exp(-r*r*22.)*1.2;gl_FragColor=vec4(c*f*k*am*step(r,1.),1.);}'});
 const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=50;return o}
const eB=embers(520,-1100,0,7,11),eF=embers(110,100,1100,6.5,29);SB.add(eB);SF.add(eF);

// ---------- 3D type ----------
const fonts={};
const gold=()=>new THREE.MeshStandardMaterial({color:0xf7ac34,metalness:1,roughness:.22,emissive:0x5a2600,emissiveIntensity:.28});
const gradG=(y0,y1)=>{const m=new THREE.MeshStandardMaterial({color:0xffc04a,metalness:1,roughness:.3});m.onBeforeCompile=s=>{s.uniforms.T=S.t;s.vertexShader='varying vec3 wp,lp;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwp=(modelMatrix*vec4(transformed,1.)).xyz;lp=position;');
 s.fragmentShader='varying vec3 wp,lp;uniform float T;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`#include <opaque_fragment>
 {float y=clamp((lp.y-(${y0.toFixed(3)}))/(${(y1-y0).toFixed(3)}),0.,1.);vec3 g=mix(vec3(.80,.40,.06),vec3(1.,.74,.26),smoothstep(0.,.48,y));g=mix(g,vec3(1.,.95,.74),smoothstep(.52,1.,y));float sh=fract((wp.x+wp.y*.5)*.00045-T*.38);g+=vec3(.55,.45,.28)*exp(-pow((sh-.5)*26.,2.));gl_FragColor.rgb=g*.90+gl_FragColor.rgb*.16;}`)};m.customProgramCacheKey=()=>'gg'+y0+y1;return m};
const goldS=()=>new THREE.MeshStandardMaterial({color:0xb86a14,metalness:1,roughness:.35,emissive:0x3a1000,emissiveIntensity:.6});
const wht=()=>new THREE.MeshStandardMaterial({color:0xf4efe6,metalness:.05,roughness:.4,emissive:0xffffff,emissiveIntensity:.16});
const red=()=>new THREE.MeshStandardMaterial({color:0xa00d14,metalness:.5,roughness:.35,emissive:0x500306,emissiveIntensity:.7});
function molten(amt,y0,y1,base=0xffffff){const m=new THREE.MeshStandardMaterial({color:base,metalness:.1,roughness:.4,emissive:0xffffff,emissiveIntensity:.0});m.userData.am={value:amt};
 m.onBeforeCompile=s=>{s.uniforms.T=S.t;s.uniforms.am=m.userData.am;s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwp=(modelMatrix*vec4(transformed,1.)).xyz;').replace('void main() {','varying vec3 lp;void main() {lp=position;');
  s.fragmentShader='varying vec3 wp;varying vec3 lp;uniform float T,am;\n'+NO+'\n'+s.fragmentShader.replace('#include <opaque_fragment>',`#include <opaque_fragment>
  {vec2 q=vec2(wp.x*.0065,wp.y*.0052-T*1.5);float n=fb(q+1.4*vec2(fb(q*.9+T*.3),fb(q*.9+5.)));float yy=(lp.y-(${y0.toFixed(4)}))/(${(y1-y0).toFixed(4)});float f=clamp((1.-yy)*.95*am+(n-.5)*2.3*am-.12+.12*am,0.,1.2);
  vec3 w=mix(gl_FragColor.rgb,vec3(1.,.97,.92),.55);gl_FragColor.rgb=mix(w,heat(f*.92+.10)*1.15,smoothstep(.08,.34,f));}`)};m.customProgramCacheKey=()=>'molten'+y0+y1;return m}
function word3D(txt,fnt,{cap,fit,depth=70,bev=5,mats,track=0}){const f=fonts[fnt],gs=[...txt].map(c=>{const g=new TextGeometry(c,{font:f,size:100,depth:1,curveSegments:5,bevelEnabled:false});g.computeBoundingBox();return g}),sc=100/f.data.resolution;
 const H0=new TextGeometry('H',{font:f,size:100,depth:1});H0.computeBoundingBox();const ch=H0.boundingBox.max.y;let size=100*cap/ch;const adv=[...txt].map(c=>(f.data.glyphs[c]||f.data.glyphs['?']).ha*sc+track);let w=adv.reduce((a,b)=>a+b,0);if(fit&&w*size/100>fit)size=fit/w*100;
 const k=size/100,g=new THREE.Group();let x=-w*k/2;g.userData={h:ch*k,w:w*k,L:[]};
 [...txt].forEach((c,i)=>{const G=new TextGeometry(c,{font:f,size,depth,curveSegments:6,bevelEnabled:true,bevelSize:bev*.6,bevelThickness:bev,bevelSegments:2});const cx=adv[i]*k/2;G.translate(-cx,-ch*k/2,-depth/2);const m=new THREE.Mesh(G,mats);m.position.x=x+cx;m.userData.x=x+cx;m.userData.r=[R(),R(),R()];g.add(m);g.userData.L.push(m);x+=adv[i]*k});return g}
const BT=[]; // giant words behind the people
function bt(txt,t0,t1,y,o={}){sd=txt.length*77+(t0*100|0);const mats=o.m=='fire'?[molten(1,-o.cap/2,o.cap/2),goldS()]:o.m=='white'?[wht(),red()]:[gradG(-o.cap/2,o.cap/2),goldS()];const g=word3D(txt,'an',{cap:o.cap||400,fit:o.fit||1010,depth:o.depth||90,bev:6,mats});g.position.y=y;SB.add(g);BT.push({g,t0,t1,y,o});return g}
function animBT(t){for(const {g,t0,t1,y,o} of BT){const on=t>=t0-.04&&t<t1+.24;g.visible=on;if(!on)continue;const n=g.userData.L.length,ou=pr(t,t1,t1+.22);g.userData.L.forEach((m,i)=>{const a=pr(t,t0-.03+i*.022,t0+.24+i*.022),e=back(o3(a),1.1),r=m.userData.r;
  m.position.set(m.userData.x*(1+(1-e)*.6)+ie(ou)*(r[0]-.5)*900,(1-e)*(i%2?-200:260)+ie(ou)*(900+r[1]*700),(1-e)*1300-ie(ou)*400);m.rotation.set((1-e)*1.4+ie(ou)*(r[2]-.5)*4,(1-e)*(r[0]-.5)*2.6+Math.sin(t*1.7+i*.5)*.10,(1-e)*(r[1]-.5)*1.2+ie(ou)*(r[1]-.5)*3);m.scale.setScalar(a<=0?.0001:1+hit(t,10)*.03)});
  g.rotation.y=Math.sin(t*1.3+t0)*.10;g.rotation.x=-.05+Math.sin(t+t0)*.04;g.position.y=y+Math.sin(t*2)*4;g.position.z=-120+pr(t,t0,t1)*90}}

// ---------- canvas helpers ----------
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const ctex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.premultiplyAlpha=true;return t};
const pmat=(t,o={})=>new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,side:THREE.DoubleSide,...o});
const fade=(m,a)=>{m.opacity=a;m.color.setScalar(a)};  // premultiplied
function plane(w,h,drawf,s=1.5){const[c,x]=cv(Math.ceil(w*s),Math.ceil(h*s));x.scale(s,s);drawf(x,w,h);return new THREE.Mesh(new THREE.PlaneGeometry(w,h),pmat(ctex(c)))}
const GOLD=['#fff6d0','#ffd873','#f2a92e','#ffe9a6'],FIREc=['#fff3c0','#ffc83d','#ff6a13','#e2210f'];
const gr=(x,y0,y1,c)=>{const g=x.createLinearGradient(0,y0,0,y1);c.forEach((k,i)=>g.addColorStop(i/(c.length-1),k));return g};
const txt=(x,s,px,py,f,fill,{al='center',ls=0,max}={})=>{x.font=f;x.letterSpacing=ls+'px';x.textAlign=al;x.textBaseline='middle';x.fillStyle=fill;if(max){const w=x.measureText(s).width;if(w>max){x.save();x.translate(px,py);x.scale(max/w,max/w);x.fillText(s,0,0);x.restore();return}}x.fillText(s,px,py)};
let LOGO,SEAL,EQ,TR;
const lpath=(x,cx,cy,w)=>{x.beginPath();for(const s of LOGO.shapes)for(const c of[s.o,...s.h]){c.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](cx+a*w,cy-b*w));x.closePath()}};
function logo3D(w,mats,depth=46){const sh=LOGO.shapes.map(s=>{const f=c=>c.map(([a,b])=>new THREE.Vector2(a*w,b*w));const k=new THREE.Shape(f(s.o));k.holes=s.h.map(h=>new THREE.Path(f(h)));return k});const g=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelSize:1.2,bevelThickness:3,bevelSegments:2,curveSegments:1});g.translate(0,0,-depth/2);return new THREE.Mesh(g,mats)}

let card,emblem,tick=[],OUT={},ov,ox,tOv;
function buildCard(){const w=900,h=500,mkf=f=>{const[c,x]=cv(1800,1000);x.scale(2,2);const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#c3121c');g.addColorStop(.55,'#7a0710');g.addColorStop(1,'#37030a');x.fillStyle=g;x.fillRect(0,0,w,h);x.globalAlpha=.10;x.strokeStyle='#fff';for(let i=0;i<26;i++){x.beginPath();x.arc(w*.8,h*.3,20+i*26,0,7);x.stroke()}x.globalAlpha=1;x.strokeStyle=gr(x,0,h,GOLD);x.lineWidth=9;x.strokeRect(13,13,w-26,h-26);x.lineWidth=2;x.strokeRect(28,28,w-56,h-56);f(x);return new THREE.MeshStandardMaterial({map:ctex(c),metalness:.25,roughness:.38,emissive:0xffffff,emissiveMap:null,emissiveIntensity:0})};
 const a=mkf(x=>{txt(x,'THE UPCOMING',w/2,80,'36px MI','#ffe9b0',{ls:10});txt(x,'2027',w/2+4,292,'285px AN',gr(x,160,420,GOLD),{ls:10})});
 const b=mkf(x=>{x.fillStyle='#fff';lpath(x,w*.335,h*.44,500);x.fill();['CONNEXIONAL','PRAYER','CONFERENCE'].forEach((s,i)=>txt(x,s,w*.64,[150,218,284][i],[39,71,41][i]+'px MB','#fff',{al:'left',ls:-1.5,max:280}));txt(x,'7TH – 10TH JANUARY 2027',w/2,425,'46px MI',gr(x,400,450,GOLD),{ls:3})});
 for(const m of[a,b]){m.map.premultiplyAlpha=false;m.emissive.set(0xffffff);m.emissiveMap=m.map;m.emissiveIntensity=.42;m.color.setScalar(.34);m.envMapIntensity=.5}
 const e=gold();card=new THREE.Mesh(new THREE.BoxGeometry(w,h,22),[e,e,e,e,a,b]);SB.add(card)}
function buildTick(){[[640,'ALL AMBASSADORS  •  ',0,1],[420,'AMBASSADORS  •  ',1,-1],[200,'ALL AMBASSADORS  •  ',0,1]].forEach(([y,s,fill,dir])=>{const p=plane(3200,230,(x,w,h)=>{x.font='215px AN';x.textBaseline='middle';x.letterSpacing='6px';let X=0;const a=x.measureText(s).width;while(X<w){if(fill){x.fillStyle=gr(x,20,210,GOLD);x.fillText(s,X,h/2+8)}else{x.strokeStyle='rgba(255,226,150,.95)';x.lineWidth=3.5;x.strokeText(s,X,h/2+8)}X+=a}},.75);p.userData={y,dir};SB.add(p);tick.push(p)})}

// ---------- outro poster ----------
function buildOutro(){const G=new THREE.Group();SF.add(G);OUT.G=G;const put=(k,m,x,y,z=0)=>{m.position.set(x-540,960-y,z);m.userData={x:x-540,y:960-y,z};G.add(m);OUT[k]=m;return m};
 const ph=(k,im,w,x,y,z,col)=>{const t=new THREE.Texture(im);t.needsUpdate=true;t.premultiplyAlpha=true;t.colorSpace=THREE.NoColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*im.height/im.width),pmat(t));m.userData.col=new THREE.Color(...col);put(k,m,x,y,z);m.userData.col=new THREE.Color(...col);m.renderOrder=-5};
 ph('pl',IM.pl,700,150,60,-420,[.66,.13,.12]);ph('pr',IM.pr,700,935,120,-460,[.60,.11,.10]);ph('crowd',IM.crowd,1760,540,1880,-260,[.58,.11,.10]);
 put('seals',plane(330,126,(x,w,h)=>x.drawImage(SEAL,0,0,w,h),2),540,150,30);
 put('org',plane(900,160,x=>{txt(x,'THE METHODIST CHURCH GHANA',450,22,'31px MB','#fff',{ls:-.5});txt(x,'YOUTH DEVELOPMENT MINISTRY',450,58,'28px MB','#fff',{ls:-.5});txt(x,'GHANA METHODIST STUDENTS’ UNION',450,93,'28px MB','#fff',{ls:-.5});txt(x,'GHAMSU',450,134,'40px MB',gr(x,114,154,GOLD),{ls:1})}),540,300,20);
 const mo=molten(.62,-.28*600,.28*600);OUT.mo=mo;put('logo',logo3D(600,[mo,goldS()],50),345,560,60);
 ['CONNEXIONAL','PRAYER','CONFERENCE'].forEach((s,i)=>{const g=word3D(s,'mb',{cap:[44,74,44][i],fit:372,depth:22,bev:2,mats:[wht(),red()],track:-4});put('w'+i,g,846,[500,572,646][i],50)});
 [['A',0],['B',1],['C',2]].forEach(([s,i])=>put('z'+i,plane(330,84,(x,w,h)=>{x.fillStyle=i==1?'#fff':gr(x,0,h,['#f8e3ae','#e9c378']);x.fillRect(0,0,w,h);txt(x,'ZONE',28,h/2+3,'47px AX','#b00d16',{al:'left',ls:1});txt(x,s,w-26,h/2+3,'47px AX','#b00d16',{al:'right'})}),225,866+i*96,20+i*14));
 put('date',plane(200,276,(x,w,h)=>{x.fillStyle=gr(x,0,h,['#e3141c','#a5060e']);x.fillRect(0,0,w,h);x.fillStyle=gr(x,0,h,GOLD);x.fillRect(0,0,w,46);txt(x,'DATE',w/2,25,'27px AX','#5a040a',{ls:3});txt(x,'7TH–10TH',w/2,96,'54px AN','#fff',{ls:1});txt(x,'JANUARY',w/2,161,'54px AN','#fff',{ls:1});txt(x,'2027',w/2,226,'58px AN','#ffe08a',{ls:3})}),512,962,70);
 put('six',word3D('06','ax',{cap:205,fit:400,depth:60,bev:5,mats:[gradG(-103,103),goldS()],track:-4}),836,930,80);
 put('dtg',plane(420,64,(x,w,h)=>txt(x,'DAYS TO GO',w/2,h/2+2,'54px AX','#fff',{max:400})),836,1080,60);
 put('head',plane(960,168,(x,w,h)=>{x.beginPath();x.moveTo(0,0);x.lineTo(w,0);x.lineTo(w,h-42);x.lineTo(w-42,h);x.lineTo(0,h);x.closePath();const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(95,5,12,.93)');g.addColorStop(1,'rgba(196,10,18,.96)');x.fillStyle=g;x.fill();x.strokeStyle='rgba(255,200,120,.7)';x.lineWidth=2.5;x.stroke();txt(x,'STIR UP THE FLAME.',w/2,58,'62px AX','#fff',{max:880});x.font='46px AX';txt(x,'LET REVIVAL BEGIN.',w/2,122,'42px AX',gr(x,100,145,GOLD),{max:760})}),540,1242,40);
 put('vh',plane(300,62,(x,w,h)=>{x.fillStyle='#d3121b';x.fillRect(0,0,w,h);txt(x,'VENUES',w/2,h/2+2,'42px MB','#fff',{ls:1})}),540,1382,46);
 [['A',['Komenda College of Education']],['B',['Methodist Youth Development Training','Center, Wesley Methodist-Aburi']],['C',['S.U. Retreat Center, Sekyere Odumase']]].forEach(([z,l],i)=>put('v'+i,plane(960,100,(x,w,h)=>{x.fillStyle=i==1?'#fff':gr(x,0,h,['#f3d693','#e6bd6c']);x.fillRect(0,0,w,h);x.fillStyle='#c9121b';x.fillRect(16,18,196,h-36);txt(x,'ZONE '+z,114,h/2+2,'39px MB','#fff');l.forEach((s,j)=>txt(x,s,236,h/2+2+(l.length>1?(j-.5)*38:0),(l.length>1?34:37)+'px MX','#6d0810',{al:'left',ls:-.8,max:706}))},2),540,1464+i*102,30));
 put('reg',plane(1000,60,(x,w,h)=>{txt(x,'Register: cpc.ghamsu.org/cpcghamsuorg/cpc-27',w/2,h/2,'36px MX','#fff',{max:940})},2),540,1766,40)}
const OT={seals:[26.5,'z'],org:[26.6,'z'],logo:[25.14,'logo'],w0:[25.3,'x'],w1:[25.38,'x'],w2:[25.46,'x'],z0:[26.62,'l'],z1:[26.70,'l'],z2:[26.78,'l'],date:[26.85,'flip'],six:[26.5,'slam'],dtg:[26.95,'z'],head:[27.1,'flipx'],vh:[27.25,'z'],v0:[27.32,'flipx'],v1:[27.42,'flipx'],v2:[27.52,'flipx'],reg:[27.75,'z'],pl:[26.35,'bg'],pr:[26.4,'bg'],crowd:[26.45,'bg']};
function animOut(t){const on=t>25.05;OUT.G.visible=on;if(!on)return;const mv=io(pr(t,26.28,26.75)),T=t-26.4;
 for(const k in OT){const[t0,ty]=OT[k],m=OUT[k],u=m.userData,d=ty=='bg'?.9:ty=='slam'?.42:.5,a=pr(t,t0,t0+d),e=back(o3(a),1.15);m.visible=a>0;if(!m.visible)continue;let{x,y,z}=u;if(['logo','w0','w1','w2'].includes(k))y+=(1-mv)*230;m.rotation.set(0,0,0);let s=1;
  if(ty=='z'){z+=(1-e)*900}if(ty=='x'){x+=(1-e)*900;m.rotation.y=(1-e)*-1.2}if(ty=='l'){x-=(1-e)*800;m.rotation.y=(1-e)*1.3}if(ty=='flip'){m.rotation.y=(1-o3(a))*4.7;z+=(1-e)*500;s=1+.035*Math.pow(.5+.5*Math.sin((t-27.3)*7.2),3)*pr(t,27.3,27.6)}
  if(ty=='flipx'){m.rotation.x=(1-e)*1.75;y-=(1-e)*130}if(ty=='slam'){z+=(1-o3(a))*1500;m.rotation.x=(1-e)*.9;m.rotation.y=Math.sin(t*1.5)*.13;s=1+hit(t,8)*.03}if(ty=='logo'){m.rotation.y=(1-o3(a))*-5.2+Math.sin(t*1.2)*.10;z+=(1-e)*700;s=.35+.65*e}
  if(ty=='bg'){y-=(1-o3(a))*200;const q=u.col,g=o3(a)*(1+.12*Math.sin(t*3+z));m.material.color.setRGB(q.r*g,q.g*g,q.b*g);m.material.opacity=o3(a);x+=Math.sin(t*.6+z)*16+(k=='pl'?-1:k=='pr'?1:0)*(t-26.4)*-9;s=1.05+(t-26)*.014}
  if(u.L)u.L.forEach((c,i)=>{const b=pr(t,t0+i*.015,t0+i*.015+.4);c.position.z=(1-o3(b))*400});
  m.position.set(x,y,z);m.scale.setScalar(Math.max(.001,s))}
 OUT.mo.userData.am.value=.62+.16*Math.sin(t*9)*Math.sin(t*5.3)+.1*Math.sin(t*23)+.5*Math.exp(-Math.max(0,t-26.42)*3)*(t>26.42);
 const r=pr(t,26.3,27.6);OUT.G.rotation.y=.13*Math.sin((t-26.2)*1.05)*mix(1,.55,r);OUT.G.rotation.x=.045*Math.sin((t-26)*1.4);OUT.G.scale.setScalar(.935+.022*pr(t,26.5,30)+hit(t,7)*.008)}

// ---------- captions + HUD (2D overlay) ----------
const KS=168,NS=66;
function line(x,ws,y,t,g0){const fz=w=>w[2]?(ws.some(q=>!q[2])||ws.length>1?(ws.length>2?104:132):KS):NS,ff=w=>w[2]?fz(w)+'px AN':fz(w)+'px MI';x.letterSpacing='0px';let wd=ws.map(w=>{x.font=ff(w);return x.measureText(w[1]).width}),gp=ws.some(w=>w[2])?34:27,T=wd.reduce((a,b)=>a+b,0)+gp*(ws.length-1),k=Math.min(1,950/T),X=540-T*k/2;
 ws.forEach((w,i)=>{const W1=wd[i]*k,cx=X+W1/2;X+=W1+gp*k;const a=pr(t,w[0]-.03,w[0]+(w[2]?.2:.15));if(a<=0)return;const e=back(o3(a),w[2]?2.2:1.8),nx=ws[i+1]?.[0]??(w[0]+.5),act=t<Math.min(nx,w[0]+.45);
  const jit=w[2]=='fire'?5*Math.exp(-(t-w[0])*5):0,s=(w[2]?mix(2.1,1,e):mix(.55,1,e))*(1+(act&&!w[2]?.025:0))*k;x.save();x.globalAlpha=cl(a*2.2);x.translate(cx+jit*Math.sin(t*91),y+(1-e)*(w[2]?-30:46)+jit*Math.cos(t*77));x.rotate((1-e)*(i%2?.12:-.12));x.scale(s,s);x.font=ff(w);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';const fs=fz(w);
  x.shadowColor='rgba(0,0,0,.75)';x.shadowBlur=22;x.shadowOffsetY=7;x.lineWidth=w[2]?13:11;x.strokeStyle='rgba(22,2,8,.92)';x.strokeText(w[1],0,0);x.shadowOffsetY=0;
  if(w[2]=='fire'||w[2]=='gold'){x.shadowColor=w[2]=='fire'?'rgba(255,80,10,.9)':'rgba(255,170,40,.55)';x.shadowBlur=34;x.fillStyle=gr(x,-fs*.45,fs*.45,w[2]=='fire'?FIREc:GOLD)}else{x.shadowColor=act?'rgba(255,180,50,.8)':'transparent';x.shadowBlur=act?24:0;x.fillStyle=act?'#ffcf4d':'#ffffff'}x.fillText(w[1],0,0);
  if(w[2]){const u=io(pr(t,w[0]+.08,w[0]+.42)),hw=wd[i]/2;if(u>0){x.shadowColor='rgba(255,170,40,.9)';x.shadowBlur=18;const g=x.createLinearGradient(-hw,0,hw,0);g.addColorStop(0,'#f2a92e');g.addColorStop(.5,'#fff3c4');g.addColorStop(1,'#f2a92e');x.fillStyle=g;const yy=fs*.60;x.beginPath();x.moveTo(-hw+8,yy);x.lineTo(mix(-hw+8,hw+8,u),yy-3);x.lineTo(mix(-hw,hw,u),yy+9);x.lineTo(-hw,yy+9);x.fill();
   const sh=pr(t,w[0]+.2,w[0]+.62);if(sh>0&&sh<1){x.globalCompositeOperation='source-atop'}}}
  x.restore()})}
function caps(x,t){for(const[ci,[g0,g1,ls]]of CAP.entries()){const ge=Math.min(g1+.12,(CAP[ci+1]?.[0]??99)-.03),gs=Math.min(g1,ge-.07);if(t<g0-.03||t>=ge)continue;const o=pr(t,gs,ge),hs=ls.map(l=>l.some(w=>w[2])?(l.length>1?172:214):92),H0=hs.reduce((a,b)=>a+b,0);let y=1478-H0/2;x.save();x.globalAlpha=1-o;if(o>0){x.translate(540,1478);x.scale(1+ie(o)*.25,1-ie(o)*.6);x.translate(-540,-1478)}
  ls.forEach((l,i)=>{if(o<1)line(x,l,y+hs[i]/2,t,g0);y+=hs[i]});x.restore()}}
const toScr=(sx,sy,z,ox0,oy0)=>[((sx-ox0*-1-.5)*z+.5)*W,(1-(((1-sy)-.56)*z+.56+oy0*z))*H];
function hud(x,t,z){ // tracked brackets, 6.45-9.6
 const a=pr(t,6.5,6.8)*(1-pr(t,8.9,9.1));if(a>0){const i=cl(Math.floor(warp(t)*30)-TR.start,0,TR.l.length-1);[['l','EXECUTIVE MEMBER',0],['c','CHAIRMAN',.1],['r','TREASURER',.2]].forEach(([k,lab,d])=>{const e=back(o3(pr(t,6.5+d,6.85+d)),2)*(1-ie(pr(t,8.9,9.1)));if(e<=0)return;const[X,Y]=toScr(TR[k][i][0],TR[k][i][1]-.004,z,0,0),s=mix(190,112,e)*(k=='c'?1.12:1);x.save();x.globalAlpha=cl(e);x.strokeStyle='#ffd873';x.lineWidth=5;x.shadowColor='rgba(255,160,30,.9)';x.shadowBlur=14;const L=34;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){x.beginPath();x.moveTo(X+u*s,Y+v*s*1.18-v*L);x.lineTo(X+u*s,Y+v*s*1.18);x.lineTo(X+u*s-u*L,Y+v*s*1.18);x.stroke()}
  x.restore()})}
 // split-screen name plates
 [[0,'EXECUTIVE','MEMBER'],[1,'PROJECT BOARD','CHAIRMAN'],[2,'PROJECT BOARD','TREASURER']].forEach(([k,a1,b1])=>{const e=oe(pr(t,5.22+k*.1,5.62+k*.1))*(1-ie(pr(t,6.05,6.25)));if(e<=0)return;const X=k*360+180,Y=1180;x.save();x.beginPath();x.rect(k*360+8,Y-60,344*e,120);x.clip();x.globalAlpha=.94;x.fillStyle=gr(x,Y-50,Y+50,['#c8121c','#7d0710']);x.beginPath();x.moveTo(X-150,Y-46);x.lineTo(X+156,Y-46);x.lineTo(X+140,Y+46);x.lineTo(X-166,Y+46);x.fill();x.fillStyle='#ffd873';x.fillRect(X-166,Y+46,306*e,6);txt(x,a1,X-5,Y-20,'22px MX','#ffe6a8',{ls:2});txt(x,b1,X-5,Y+16,'40px AN','#fff',{ls:2});x.restore()});
 // lower third in the spoken gap
 const q=oe(pr(t,19.85,20.4))*(1-ie(pr(t,21.95,22.25)));if(q>0){const Y=1450;x.save();x.translate(-1100*(1-q),0);x.transform(1,0,-.16,1,Y*.16,0);x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=30;const g=x.createLinearGradient(80,0,1000,0);g.addColorStop(0,'#d3121b');g.addColorStop(1,'#5f050d');x.fillStyle=g;x.fillRect(90,Y-92,900,150);x.shadowBlur=0;x.fillStyle=gr(x,Y-92,Y+58,GOLD);x.fillRect(66,Y-92,16,150);x.fillRect(90,Y+66,900*oe(pr(t,20.1,20.9)),8);
  txt(x,'CONNEXIONAL PRAYER CONFERENCE',128,Y-52,'35px MB','#ffe6a8',{al:'left',ls:1});txt(x,'7TH – 10TH JANUARY 2027',128,Y+12,'78px AN','#fff',{al:'left',ls:3,max:830});const sw=pr(t,20.5,21.2);if(sw>0&&sw<1){x.beginPath();x.rect(90,Y-92,900,150);x.clip();const sx=mix(0,1100,sw),h=x.createLinearGradient(sx-90,0,sx+90,0);h.addColorStop(0,'rgba(255,255,255,0)');h.addColorStop(.5,'rgba(255,240,200,.5)');h.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=h;x.fillRect(sx-90,Y-92,180,150)}x.restore()}
}

// ---------- frame ----------
const IM={};let cur=-1;const cache=new Map;
const load=i=>{if(!cache.has(i)){const p=String(i).padStart(5,'0');cache.set(i,Promise.all([img(`/bg/${p}.jpg`),img(`/fgr/${p}.jpg`),img(`/pha/${p}.png`)]));for(const k of cache.keys())if(Math.abs(k-i)>3)cache.delete(k)}return cache.get(i)};
window.init=async()=>{await Promise.all(['AN','MB','MI','MX','AX'].map(f=>document.fonts.load('40px '+f)));const L=new TTFLoader;for(const[k,f]of[['an','anton'],['mb','mb'],['ax','AX']])fonts[k]=new Font(await L.loadAsync(f+'.ttf'));
 [LOGO,EQ,TR]=await Promise.all(['logo','eq','track'].map(f=>fetch(f+'.json').then(r=>r.json())));[SEAL,IM.pl,IM.pr,IM.crowd]=await Promise.all(['seals','pl','pr','crowd'].map(f=>img(f+'.png')));
 const c=(t,a,b,y,cap,m,o={})=>bt(t,a,b,y,{cap,m,...o});
 c('NO',.40,1.2,705,235,'white');c('PRAYER',.64,1.2,365,400,'fire');c('NO',1.28,2.0,705,235,'white');c('FUTURE',1.52,2.0,365,400,'gold');c('PRAY',3.16,3.64,470,520,'gold');c('ANSWER',4.30,4.82,400,400,'gold');
 c('COME',12.16,12.62,470,480,'white');c('FIRE',13.76,14.5,470,560,'fire');c('BURN',15.44,15.96,470,520,'fire');c('RENEW',16.24,16.78,430,470,'gold');c('PASSION',16.88,18.02,450,480,'fire');c('WHOLLY',23.17,23.66,470,400,'white');c('EQUIPPED',23.78,24.9,470,400,'gold');
 buildCard();buildTick();emblem=new THREE.Group();const mo=molten(.5,-210,210);emblem.userData.mo=mo;emblem.add(logo3D(760,[mo,goldS()],80));SB.add(emblem);buildOutro();
 [ov,ox]=cv(W,H);tOv=new THREE.CanvasTexture(ov);tOv.colorSpace=THREE.NoColorSpace;tOv.generateMipmaps=false;tOv.minFilter=THREE.LinearFilter;tOv.premultiplyAlpha=true;P.o.value=tOv;mBr.uniforms.o.value=tOv};
const MV=t=>WHIP(t)>.02||HITS.some(([a])=>t>a-.06&&t<a+.3)||[2,1.2,3.64,4.82,7.45,12.05,12.62,14.5,15.96,16.78,18.02,22.2,23.66,24.9].some(a=>t>a-.02&&t<a+.25)||(t>26.3&&t<28);
function scene(t){S.t.value=t;const h=hit(t),sh=hit(t,7),z=ZOOM(t)*(1+.022*sh);S.zm.value=z;
 S.off.value.set(Math.sin(t*.9)*.004+.011*sh*Math.sin(t*71),Math.cos(t*1.1)*.003+.008*sh*Math.cos(t*83));S.rot.value=.010*sh*Math.sin(t*59)+.10*Math.pow(1-pr(t,0,.38),2);
 S.red.value=RED(t);S.rays.value=RAYS(t);S.eqa.value=EQA(t);S.dof.value=DOF(t);S.world.value=WORLD(t);S.hit.value=h;S.fire.value=FIRE(t);const e=EQ[cl(Math.round(t*60),0,1799)];for(let i=0;i<24;i++)S.eq.value[i]=e[i];
 S.st.value.set(...[0,1,2].map(k=>t>6.6?0:io(pr(t,5.02+k*.08,5.36+k*.08))));S.sm.value=io(pr(t,6.1,6.5));const ti=cl(Math.floor(warp(t)*30)-TR.start,0,TR.l.length-1);['l','c','r'].forEach((k,i)=>{const[x,y]=TR[k][ti];S.sc.value[i].set(cl(x,.126,.874),1-y-.02)});
 const ex=pr(t,26.2,26.56);S.fa.value=1-pr(t,26.34,26.54);if(ex>0){S.zm.value=z*(1+ie(ex)*1.5+ex*.1)}
 animBT(t);animOut(t);eB.material.uniforms.am.value=EMB(t)*1.0;eF.material.uniforms.am.value=EMB(t)*.8;
 {const a=pr(t,9.62,10.05),f=io(pr(t,10.78,11.2)),o=pr(t,11.85,12.1);card.visible=a>0&&o<1;const e=back(o3(a),1.3);card.position.set(Math.sin(t*1.1)*14,mix(1300,500,e)+ie(o)*900,(1-e)*600-60);card.rotation.set(-.10+Math.sin(t*1.6)*.06+(1-e)*1.2,(1-e)*-4+f*Math.PI+Math.sin(t*1.3)*.16+ie(o)*2,Math.sin(t*.9)*.03);card.scale.setScalar((.2+.8*e)*(1+Math.sin(f*Math.PI)*.12))}
 {const a=pr(t,7.42,7.8),o=pr(t,8.85,9.15);tick.forEach((p,i)=>{p.visible=a>0&&o<1;const{y,dir}=p.userData,e=oe(cl(a*1.3-i*.1));p.position.set(dir*((t-8.2)*260)+dir*(1-e)*2600+dir*ie(o)*2600,y,-160);p.rotation.z=.05;p.rotation.y=.12*dir})}
 {const a=pr(t,18.16,18.55),o=pr(t,22.05,22.35);emblem.visible=a>0&&o<1;const e=back(o3(a),1.3);emblem.position.set(0,490+ie(o)*900+Math.sin(t*1.4)*6,(1-e)*1400-60);emblem.rotation.set((1-e)*.8,(1-o3(a))*4+Math.sin((t-18.5)*1.15)*.22+ie(o)*2,0);emblem.scale.setScalar(1+.05*hit(t,7));emblem.userData.mo.userData.am.value=.55+.14*Math.sin(t*9)*Math.sin(t*5)+.6*Math.exp(-Math.max(0,t-18.24)*2)}
}
window.frame=async n=>{const t=n/60,si=cl(Math.floor(warp(t)*30+1e-4),0,NSRC-1);if(si!=cur){const[a,b,c]=await load(si);tBg.image=a;tFg.image=b;tPh.image=c;tBg.needsUpdate=tFg.needsUpdate=tPh.needsUpdate=true;cur=si}
 const k=MV(t)?6:1;rnd.setRenderTarget(RA);rnd.setClearColor(0,1);rnd.clear();scene(t);draw(mFire,RFi);
 for(let i=0;i<k;i++){scene(t+(i/k-.5*(k>1))*.55/60);rnd.setRenderTarget(RS);rnd.clear();fq.material=mBg;rnd.render(fsc,fcam);rnd.render(SB,cam);if(t<26.6){fq.material=mFg;rnd.render(fsc,fcam)}if(S.fire.value>.01){fq.material=mFireF;rnd.render(fsc,fcam)}rnd.clearDepth();rnd.render(SF,cam);mAcc.uniforms.a.value=RS.texture;mAcc.uniforms.k.value=1/k;draw(mAcc,RA)}
 scene(t);ox.setTransform(1,0,0,1,0,0);ox.globalAlpha=1;ox.clearRect(0,0,W,H);caps(ox,t);hud(ox,t,S.zm.value);tOv.needsUpdate=true;
 mBr.uniforms.a.value=RA.texture;draw(mBr,B1);const bl=(s,d,x,y)=>{mBl.uniforms.a.value=s.texture;mBl.uniforms.d.value.set(x,y);draw(mBl,d)};const w4=W/4,h4=H/4;bl(B1,B2,1/w4,0);bl(B2,B1,0,1/h4);bl(B1,B4,4/w4,0);bl(B4,B3,0,4/h4);bl(B3,B4,1/67,0);bl(B4,B3,0,1/120);bl(B3,B4,2/67,0);bl(B4,B3,0,2/120);
 P.a.value=RA.texture;P.whip.value=WHIP(t);P.ab.value=cl(hit(t,8)*1.1,0,2);P.t.value=t;P.bm.value=mix(.9,.5,pr(t,26.5,27.2));P.fl.value=.30*HITS.filter(h=>h[1]>=1).reduce((s,[a])=>t>=a?s+Math.exp(-(t-a)*16):s,0);P.cap.value=1-pr(t,26.2,26.5);draw(mPost,null);
 const b=await new Promise(r=>rnd.domElement.toBlob(r,'image/jpeg',.96));await fetch('/f/'+n,{method:'POST',body:b})};

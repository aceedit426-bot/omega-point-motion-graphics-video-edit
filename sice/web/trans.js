// 22 shader transitions. A = outgoing shot, B = incoming shot, p = 0..1
const NAMES=['whip','whipl','whipu','zoom','ink','pulse','glitch','cross','blinds','halftone','spin','slices','burn','pixel','ripple','tiles','cube','drop','iris','bars','shutter','smear','water','shatter','heart'];
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D A,B;uniform float p;uniform int m;
const vec3 L=vec3(.863,.890,.165),K=vec3(.043,.043,.063),BO=vec3(.863,.847,.902),BL=vec3(.12,.27,.85),RD=vec3(.91,.15,.11);
const float R=16./9.;
vec2 mir(vec2 u){u=mod(u,2.);return mix(u,2.-u,step(1.,u));}
vec3 a(vec2 u){return texture(A,mir(u)).rgb;}vec3 b(vec2 u){return texture(B,mir(u)).rgb;}
float h(vec2 x){return fract(sin(dot(x,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 x){return .55*n(x)+.28*n(x*2.1)+.17*n(x*4.3);}
float E(float x){return x<.5?8.*x*x*x*x:1.-pow(-2.*x+2.,4.)/2.;}
float box(vec2 q,vec2 s){vec2 d=abs(q)-s;return max(d.x,d.y);}
vec3 edge(float d,vec3 ca,vec3 cb,float w){ // d<0 : B. lime band with an ink keyline
 vec3 c=mix(cb,ca,step(0.,d));if(d>0.&&d<w)c=L;if((d>=w&&d<w*1.35)||(d<0.&&d>-w*.35))c=K;return c;}
vec3 whip(vec2 dir){float e=E(p),s=(4.*p*(1.-p));vec3 c=vec3(0);for(int i=0;i<14;i++){float k=e+(float(i)/13.-.5)*.32*s*s;vec2 u=v+dir*k*2.;c+=k<.5?a(u):b(u);}return c/14.+.10*s*s*L;}
void main(){vec2 u=v,q=(v-.5)*vec2(R,1);float e=E(p),s=4.*p*(1.-p);vec3 c;
 if(m==0)c=whip(vec2(1,0));else if(m==1)c=whip(vec2(-1,0));else if(m==2)c=whip(vec2(0,-1));
 else if(m==3){c=vec3(0);for(int i=0;i<14;i++){float k=float(i)/13.*.35*s;vec2 w=v-.5;c+=p<.5?a(.5+w*(1.-e*1.1)*(1.-k)):b(.5+w*(1.+(1.-e)*-.7)*(1.-k));}c=c/14.+s*s*.12;}
 else if(m==4){float f=fb(q*2.6+vec2(3.,p*1.2))+.35*(v.y-.5)-.2*length(q);c=edge(f-mix(-.35,1.2,e),a(u),b(u),.075);}
 else if(m==5){float y=(v.y-.5)*9.,w=exp(-y*y*6.)*.16-exp(-pow(y-1.,2.)*5.)*.07-exp(-pow(y+1.1,2.)*7.)*.05+.012*sin(y*9.);float d=v.x-w-mix(-.2,1.2,e);c=edge(d,a(u+vec2(.05*s,0)),b(u-vec2(.05*(1.-e),0)),.022);}
 else if(m==6){float r=h(vec2(floor(v.y*18.),floor(p*9.))),g=step(.45,r)*(r-.5)*.5*s;vec2 w=v+vec2(g,0);float k=step(h(vec2(floor(v.x*8.),floor(v.y*18.))+floor(p*7.)),smoothstep(.2,.8,p));vec2 z=vec2(.02*s,0);
  c=vec3(mix(a(w+z).r,b(w+z).r,k),mix(a(w).g,b(w).g,k),mix(a(w-z).b,b(w-z).b,k));if(r>.93&&s>.4)c=L;}
 else if(m==7){float z=mix(0.,3.4,pow(p,2.2));float d=min(box(q,vec2(.13,.62)*z),box(q-vec2(0,.16)*z,vec2(.40,.13)*z));c=edge(d,a(.5+(v-.5)*(1.-.15*e)),b(.5+(v-.5)*(1.15-.15*e)),.035);}
 else if(m==8){float i=floor(v.x*12.),k=clamp(p*1.9-i/12.*.9,0.,1.);k=E(k);float f=fract(v.x*12.);c=f<k?b(u):a(u);if(f>k&&f<k+.16&&k>0.&&k<1.)c=mod(i,2.)<1.?L:BL;}
 else if(m==9){vec2 g=v*vec2(R,1)*22.;vec2 f=fract(g)-.5;vec2 cc=(floor(g)+.5)/22./vec2(R,1);float k=clamp(p*2.1-(cc.x+1.-cc.y)*.55,0.,1.);float d=length(f)-k*.78;c=d<0.?b(u):(d<.09&&k>0.?L:a(u));}
 else if(m==10){float t=(p<.5?e:e-1.)*2.6,z=1.+.9*s;c=vec3(0);for(int i=0;i<12;i++){float k=t+(float(i)/11.-.5)*.5*s;vec2 w=mat2(cos(k),-sin(k),sin(k),cos(k))*q/z;w=w/vec2(R,1)+.5;c+=p<.5?a(w):b(w);}c/=12.;}
 else if(m==11){float d=v.x*R+v.y*.5,i=floor(d*3.2),sg=mod(i,2.)<1.?1.:-1.;float k=E(clamp(p*1.5-i*.07,0.,1.));vec2 w=v+vec2(-.3,1.)*sg*k*1.25;bool in1=w.y<0.||w.y>1.;c=in1?b(u):a(w);float f=fract(d*3.2);if(s>.05&&(f<.04)&&k>0.&&k<1.)c=L;}
 else if(m==12){float f=fb(q*1.6+p*2.);float g=pow(s,1.3);c=mix(a(u),b(u),smoothstep(.35,.65,p+(f-.5)*.4));c+=g*(f*1.6)*mix(vec3(1.,.55,.1),vec3(1.,.98,.6),f)*1.3;}
 else if(m==13){float z=mix(1.,70.,pow(s,1.5));vec2 g=vec2(R,1)*(1080./16./z*2.);vec2 w=z<1.5?v:(floor(v*g)+.5)/g;c=mix(a(w),b(w),step(h(floor(v*g)),smoothstep(.3,.7,p)));}
 else if(m==14){float l=length(q),w=sin(l*38.-p*26.)*.011*s;vec2 d=q/max(l,.001)*w;float k=smoothstep(0.,.25,p*1.5-l*.6);c=mix(a(u+d),b(u+d),k);c+=abs(w)*9.*L*.6;}
 else if(m==15){vec2 g=vec2(8.,4.5),i=floor(v*g),f=fract(v*g)-.5;float k=clamp(p*2.2-(i.x+i.y)/12.*1.2,0.,1.);float w=abs(cos(k*3.14159));vec2 z=f/vec2(max(w,.001),1.);if(abs(z.x)>.5)c=K;else{vec2 y=(i+z+.5)/g;c=k<.5?a(y):b(y);c=mix(c,k<.5?L:BL,(1.-w)*.75);}}
 else if(m==16){float x=v.x+e;float zz=1.+.35*s;if(x<1.){float f=x;float t=1.-(1.-f)*.0-.0;float sc=1.+.6*s*(f)*.6;c=a(vec2(f,(v.y-.5)*sc+.5))*(1.-.6*e);if(abs(v.y-.5)*sc>.5)c=K;}else{float f=x-1.;float sc=1.+.6*s*(1.-f)*.6;c=b(vec2(f,(v.y-.5)*sc+.5))*(.4+.6*e);if(abs(v.y-.5)*sc>.5)c=K;}if(abs(x-1.)<.004)c=L;}
 else if(m==17){float z=mix(.0,2.6,pow(p,2.));vec2 w=(q-vec2(0,-.05))/max(z,.001);vec2 y=w+vec2(0,.14);float sn=.46,cs=.888,d=(y.y*cs>abs(y.x)*sn?abs(y.x)*cs+y.y*sn:length(y))-.34;d*=z;c=mix(b(u),a(u),step(0.,d));if(d>0.&&d<.10*s+.03)c=RD;if(d>=.10*s+.03&&d<.10*s+.045)c=K;}
 else if(m==18){float l=length(q);c=a(u);for(int i=0;i<4;i++){float r=1.15*E(clamp(p*1.45-float(i)*.13,0.,1.));if(l<r)c=i==0?L:i==1?BL:i==2?K:b(.5+(v-.5)*(1.2-.2*e));}}
 else if(m==19){float d=v.x+(.5-v.y)*.35;c=a(u);for(int i=0;i<4;i++){float x=mix(-.2,1.2,E(clamp(p*1.5-float(i)*.14,0.,1.)));if(d<x)c=i==0?L:i==1?BO:i==2?BL:b(u);}}
 else if(m==20){float k=e*.52;if(abs(v.y-.5)<k){c=b(.5+(v-.5)*(1.25-.25*e));if(abs(v.y-.5)>k-.012&&p<.97)c=L;}else c=a(v+vec2(0,v.y>.5?-k:k));}
 else if(m==21){float x=mix(-.1,1.1,e);if(v.x<x)c=b(v.x>x-.25*s?vec2(x-.25*s,v.y):u);else c=a(vec2(max(v.x,x+.22*s),v.y));if(abs(v.x-x)<.003)c=L;}
 else if(m==22){float y=mix(-.25,1.25,e)+.045*sin(v.x*9.+p*9.)+.02*sin(v.x*23.-p*14.);float d=v.y-y;c=d<0.?b(u+vec2(.012*sin(v.y*40.+p*20.)*(1.-p),0)):a(u);if(d<0.&&d>-.16*(1.-p)-.02)c=mix(c,vec3(.16,.55,1.),.75);if(abs(d)<.008)c=vec3(.9,.97,1.);}
 else if(m==23){vec2 g=q*5.5,bi=vec2(0);float bd=9.,b2=9.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 k=floor(g)+vec2(i,j);vec2 z=k+vec2(h(k),h(k+7.));float d=length(g-z);if(d<bd){b2=bd;bd=d;bi=k;}else b2=min(b2,d);}float k=clamp(p*2.-h(bi+3.)*.6-length(bi)*.05,0.,1.);k*=k;vec2 w=v+(vec2(h(bi)-.5,.8)*k*1.1);c=k>.55?b(u):a(w)+(k>0.?.12:0.);if(k<=.55&&k>0.&&b2-bd<.06)c=L;}
 else {float z=mix(.0,3.6,pow(p,2.));vec2 w=(q+vec2(0,.03))/max(z,.001)*3.2;w.y-=.1;float x=abs(w.x);vec2 y=vec2(x,w.y+.55);float d=(y.x+y.y>1.?length(y-vec2(.25,.75))-.3536:sqrt(min(dot(y-vec2(0,1),y-vec2(0,1)),dot(y-.5*max(y.x+y.y,0.),y-.5*max(y.x+y.y,0.))))*sign(y.x-y.y))*z/3.2;c=d<0.?b(u):a(u);if(d>0.&&d<.04)c=RD;if(d>=.04&&d<.055)c=K;}
 o=vec4(clamp(c,0.,1.),1);}`;
export function makeTrans(W,H){
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false,alpha:false});
 const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x};
 const P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,`#version 300 es
 out vec2 v;void main(){vec2 x=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=x;gl_Position=vec4(x*2.-1.,0,1);}`));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);g.useProgram(P);
 g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);const T=[0,1].map(i=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);for(const k of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR);for(const k of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);return t});
 const U=n=>g.getUniformLocation(P,n);g.uniform1i(U('A'),0);g.uniform1i(U('B'),1);const up=U('p'),um=U('m');
 return(a,b,p,name)=>{[a,b].forEach((c,i)=>{g.activeTexture(g.TEXTURE0+i);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c)});g.uniform1f(up,p);g.uniform1i(um,NAMES.indexOf(name));g.drawArrays(g.TRIANGLES,0,3);return cv}}

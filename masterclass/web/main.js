import * as D from './draw.js';
const { clamp, lin, outC, outQ, inC, io, mix, spring, pop, word, art, hash, CREAM, CHAMP, INK } = D;
const W = 1920, H = 1080, BASE = '#d9c08c';
let spec, track, gl, prog, U = {}, tex = {}, back, front, bg, fg, blurs = {}, lastPlate = -1, lastSrc = -1;

// ---------------------------------------------------------------- compositor
const FS = `#version 300 es
precision highp float; in vec2 uv; out vec4 O;
uniform sampler2D src,pha,shirt,plate,back,front;
uniform vec2 collar; uniform vec3 dyeA,dyeB,accent,quad[4]; uniform float hasA,hasB,ripple,t,pan,ca,bloom,half_,gridA,quadK,glow,whipB;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
vec3 cub(sampler2D s,vec2 u){ // Catmull-Rom: 720p footage to 1080p without softening
  vec2 z=vec2(textureSize(s,0)),p=u*z,c=floor(p-.5)+.5,f=p-c;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,o=w2/w12;
  vec2 a=(c-1.)/z,b=(c+o)/z,d=(c+2.)/z;
  return clamp(texture(s,vec2(a.x,a.y)).rgb*w0.x*w0.y+texture(s,vec2(b.x,a.y)).rgb*w12.x*w0.y+texture(s,vec2(d.x,a.y)).rgb*w3.x*w0.y
  +texture(s,vec2(a.x,b.y)).rgb*w0.x*w12.y+texture(s,b).rgb*w12.x*w12.y+texture(s,vec2(d.x,b.y)).rgb*w3.x*w12.y
  +texture(s,vec2(a.x,d.y)).rgb*w0.x*w3.y+texture(s,vec2(b.x,d.y)).rgb*w12.x*w3.y+texture(s,d).rgb*w3.x*w3.y,0.,1.);}
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec3 dye(vec3 d,float L,float fine){ // keep the real folds: fabric luminance drives shade, highlights desaturate a touch
  float s=clamp(L/.098,0.,1.7); float k=.10+.70*pow(s,1.15)+fine*.9; vec3 c=d*k; return c+vec3(1.,.97,.9)*pow(max(s-1.05,0.),1.5)*.14;}
vec4 layer(sampler2D s,vec2 u,float c,float whipB){vec4 r=vec4(0);
  if(whipB>.001){float j=h(u*vec2(1920.,1080.));for(int i=0;i<24;i++)r+=texture(s,u+vec2(((float(i)+j)/24.-.5)*whipB,0));r/=24.;} else r=texture(s,u);
  if(c>.0001){vec4 a=texture(s,u+vec2(c,0)),b=texture(s,u-vec2(c,0));if(whipB>.001){a=mix(a,r,.5);b=mix(b,r,.5);}r=vec4(a.r,r.g,b.b,max(r.a,max(a.a,b.a)*.85));} return r;}
void main(){
  vec2 px=vec2(uv.x,1.-uv.y)*vec2(1920,1080); vec3 o=cub(src,uv); float a=texture(pha,uv).r; vec3 pl=texture(plate,uv).rgb;
  // backdrop
  vec3 b=pl; vec2 q=px-vec2(960.,430.); float r=length(q*vec2(1.,1.12));
  float bl=exp(-pow(r/620.,2.)); b+=accent*bl*bloom*.36; b+=vec3(1.,.86,.6)*exp(-pow(r/470.,2.))*glow*.42;
  vec2 g=px+vec2(pan*520.+sin(t*.25)*14.,-t*3.); vec2 gd=abs(fract(g/120.)-.5)*120.; float ln=max(smoothstep(58.6,60.,gd.x),smoothstep(58.6,60.,gd.y));
  vec2 gp=60.-gd; float plus=step(max(gp.x,gp.y),9.)*step(min(gp.x,gp.y),1.2); float rev=smoothstep(0.,260.,gridA*1500.-r);
  b+=(accent*.5+.35)*(ln*.055+plus*.22)*rev*smoothstep(150.,800.,r);
  mat2 R=mat2(.94,-.34,.34,.94); vec2 hp=R*(px+vec2(pan*300.,0)); vec2 hc=(floor(hp/15.)+.5)*15.; vec2 cw=hc*R; 
  float edge=smoothstep(520.,1180.,length((cw-vec2(960.,470.))*vec2(1.,1.25)))*(.65+.35*sin(cw.x*.004+t*.6)); float rad=edge*6.2*half_;
  b=mix(b,accent*.55+pl*.3,(1.-smoothstep(rad-1.,rad+.4,length(hp-hc)))*.5*step(.5,rad));
  if(quadK>0.){int qi=(px.x>960.?1:0)+(px.y>540.?2:0); vec2 m=abs(px-vec2(960,540))/vec2(960,540); float e=max(m.x,m.y); float on=step(e,quadK*2.)*step(max(quadK*2.-.62,0.),e); b=mix(b,quad[qi],on*.62);}
  vec4 k=layer(back,uv+vec2(pan,0.),ca,whipB); b=b*(1.-k.a)+k.rgb;
  // only the backdrop's share of each pixel changes; where the host is solid the footage passes through
  vec3 c=o+(1.-a)*(b-pl);
  // shirt
  float s=texture(shirt,uv).r;
  if(s>.002&&(hasA+hasB)>0.){
    float Ls=texture(shirt,uv).g*.25, L=luma(o); // mask.py solved the shading from solid fabric
    float sol=smoothstep(.85,1.,s); vec3 F=mix(vec3(.92,1.,1.12)*Ls,o,sol); L=mix(Ls,L,sol);
    vec2 d=px-collar; float ang=atan(d.y,d.x); vec2 wv=vec2(fbm(d*.006+3.),fbm(d*.006+31.))-.5;
    float dist=length(d+wv*230.)+ (fbm(vec2(ang*3.5,length(d)*.004)+9.)-.5)*190.; float w=ripple*1500.-dist-60.;
    float on=smoothstep(0.,14.,w); float live=1.-smoothstep(.75,1.,ripple);
    float wave=sin(w*.045)*exp(-max(w,0.)*.006)*live*on;
    vec3 A=hasA>.5?dye(dyeA,Ls,L-Ls):F, B=hasB>.5?dye(dyeB,Ls,L-Ls)*(1.+.22*wave):F;
    vec3 f=mix(A,B,on); f=mix(f,f*.55,smoothstep(-46.,0.,w)*(1.-on)*live*.8); f+=dyeB*1.1*exp(-pow((w-16.)/13.,2.))*live*hasB;
    c+=s*(f-F);
  }
  vec4 f=layer(front,uv,ca*.6,0.); c=c*(1.-f.a)+f.rgb;
  c+=(h(px+fract(t)*61.)+h(px*1.3+fract(t*1.7)*37.)-1.)*(1./255.);
  O=vec4(c,1);}`;
const VS = `#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}`;
const img = async u => createImageBitmap(await (await fetch(u)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none', imageOrientation: 'flipY' });
const UN = ['src', 'pha', 'shirt', 'plate', 'back', 'front'];
function up(name, im, canvas) {
  const i = UN.indexOf(name); gl.activeTexture(gl.TEXTURE0 + i);
  if (!tex[name]) { tex[name] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex[name]); for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]) }
  gl.bindTexture(gl.TEXTURE_2D, tex[name]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !!canvas); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!canvas);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
}
window.init = async () => {
  [spec, track] = await Promise.all(['/spec.json', '/work/track.json'].map(u => fetch(u).then(r => r.json())));
  await Promise.all([D.font(60, 800), D.font(60, 500, 'normal'), D.font(60, 600, 'normal')].map(f => document.fonts.load(f, 'Abc')));
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c }; back = mk(); front = mk(); bg = back.getContext('2d'); fg = front.getContext('2d');
  const c = document.getElementById('c'); gl = c.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false }); prog = gl.createProgram();
  for (const [ty, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const sh = gl.createShader(ty); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh)); gl.attachShader(prog, sh) }
  gl.linkProgram(prog); gl.useProgram(prog); UN.forEach((n, i) => gl.uniform1i(gl.getUniformLocation(prog, n), i));
  U = new Proxy({}, { get: (o, k) => o[k] ??= gl.getUniformLocation(prog, k) });
};

// ---------------------------------------------------------------- timeline (seconds on the audio clock, from words.json)
const caption = (g, s, x, y, t, a, out, o = {}) => word(g, s, x, y, o.size || 52, t, a, out, { align: 'center', stagger: .016, ...o });
const withPar = (g, dx, f) => { g.save(); g.translate(dx, 0); f(); g.restore() };
function blurShape(kind, color, px) { // depth-of-field sprite, blurred once and reused
  const k = kind + color + px; if (blurs[k]) return blurs[k]; const c = document.createElement('canvas'); c.width = c.height = 420; const g = c.getContext('2d'); g.filter = `blur(${px}px)`; g.translate(210, 210); g.fillStyle = g.strokeStyle = color; g.lineWidth = 34; g.lineCap = 'round';
  if (kind == 'disc') g.fill(D.cir(0, 0, 92)); if (kind == 'ring') g.stroke(D.cir(0, 0, 80)); if (kind == 'plus') g.stroke(D.P('M-80 0H80M0 -80V80')); if (kind == 'wave') g.stroke(D.P('M-120 0q30 -60 60 0t60 0t60 0t60 0')); return blurs[k] = c;
}
function cluster(g, t, a, b, list, color) { list.forEach(([kind, x, y, s, px, c], i) => { const k = outQ(lin(t, a + i * .07, .7)) * (1 - inC(lin(t, b - .3, .3))); if (k <= 0) return; g.save(); g.globalAlpha = .62 * k; g.translate(x + Math.sin(t * .5 + i * 2) * 16, y + (1 - k) * 160 + Math.cos(t * .4 + i) * 12); g.rotate(t * .12 * (i % 2 ? 1 : -1)); g.scale(s, s); g.drawImage(blurShape(kind, c || color, px), -210, -210); g.restore() }) }

function paintBack(g, t, ac, par) {
  // dotted compass behind the shoulders
  if (t < 6.98) { g.save(); g.translate(960 - par * .4, 470);
    [[390, 3, 15], [560, 4, 21], [760, 3, 27]].forEach(([r, w, gap], i) => { const k = spring(t - .35 - i * .14, 1.3, 5); if (k <= 0) return; g.save(); g.rotate((i % 2 ? -1 : 1) * t * .07); g.strokeStyle = i == 1 ? BASE : CREAM; g.globalAlpha = [.75, .6, .35][i]; g.lineWidth = w; g.lineCap = 'round'; g.setLineDash([.1, gap]); g.stroke(D.cir(0, 0, r * k)); g.restore() });
    const k = outQ(lin(t, .7, .9)); if (k > 0) { g.save(); g.rotate(t * .07 + (1 - k) * -1.4); for (let i = 0; i < 48; i++) { g.save(); g.rotate(i / 48 * Math.PI * 2); const m = i % 12 == 0; g.fillStyle = m ? BASE : CREAM; g.globalAlpha = m ? 1 : .5; g.fillRect(-1.5, -470 - (m ? 30 : 12) * k, m ? 5 : 3, (m ? 30 : 12) * k); g.restore() } g.restore() } g.restore() }
  // what the class is about
  withPar(g, -par * .8, () => { word(g, 'Build a', 104, 352, 62, t, 3.3, 6.98, { color: BASE }); word(g, 'successful', 100, 446, 96, t, 3.86, 6.98); pop(g, 262, 760, t, 3.5, 6.98, u => { g.scale(1.1, 1.1); art.steps(g, u, BASE) }) });
  withPar(g, -par * .8, () => { word(g, 'coaching', 1822, 352, 112, t, 4.42, 6.98, { align: 'right' }); word(g, 'practice', 1822, 462, 112, t, 4.82, 6.98, { align: 'right', color: BASE }) });
  // excited: bursts off the shoulders
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const u = lin(t, 9.94 + i * .03, .62); if (u > 0 && u < 1) { const a = -.95 + i * .42, r = 420 + 230 * outC(u); g.save(); g.translate(960, 610); g.rotate(s * (Math.PI / 2 - a * .9)); g.strokeStyle = i % 2 ? CREAM : ac; g.lineWidth = 13 * (1 - u) + 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -r); g.lineTo(0, -r - 90 * Math.sin(Math.PI * u)); g.stroke(); g.restore() } }
  for (let i = 0; i < 9; i++) { const u = lin(t, 9.98 + hash(i) * .25, .9); if (u > 0 && u < 1) { const s = i % 2 ? 1 : -1; D.spark(g, 960 + s * (460 + hash(i + 9) * 330), 180 + hash(i + 20) * 430 - 40 * u, 34 * Math.sin(Math.PI * u) * (.6 + hash(i + 3)), i % 3 ? CREAM : ac, u * 2) } }
  withPar(g, -par * .8, () => {
    pop(g, 1570, 330, t, 11.3, 12.62, u => art.pin(g, u, ac), { from: .8 }); caption(g, 'You’re here', 1570, 560, t, 11.34, 12.62, { size: 60 });
    pop(g, 330, 330, t, 12.66, 14.36, u => { g.scale(1.15, 1.15); art.magnifier(g, u, ac) }, { rot: -.7 }); caption(g, 'Curious', 330, 560, t, 12.7, 14.36, { size: 72 });
    pop(g, 1580, 350, t, 13.14, 14.36, u => { g.scale(1.2, 1.2); art.eye(g, u, ac) }); caption(g, 'Intrigued', 1580, 560, t, 13.18, 14.36, { size: 72 });
    pop(g, 320, 350, t, 14.44, 17.3, u => { g.scale(1.25, 1.25); art.plant(g, u, ac, true) }); caption(g, 'Growing yours', 330, 590, t, 14.5, 17.3, { size: 60 });
    pop(g, 1590, 350, t, 16.46, 17.3, u => { g.scale(1.25, 1.25); art.plant(g, u, ac, false) }); caption(g, 'Starting one', 1590, 590, t, 16.5, 17.3, { size: 60 });
    pop(g, 1590, 360, t, 17.34, 18.46, u => { g.scale(1.3, 1.3); art.bulb(g, u, ac) }, { rot: .4 });
  });
  // you and I: two bubbles wired together behind his head
  if (t > 18.46 && t < 21.6) { const e = 1 - inC(lin(t, 21.35, .25)), L = [372, 320], R = [1548, 320];
    [[-150, 0], [30, .1], [200, .2]].forEach(([dy, d], i) => { const k = io(lin(t, 19.16 + d, .6)) * e; if (k <= 0) return; const p = D.P(`M${L[0]} ${L[1]} C 700 ${L[1] + dy * 1.7} 1220 ${L[1] + dy * 1.7} ${R[0]} ${R[1]}`); D.line(g, p, i == 1 ? CREAM : ac, i == 1 ? 6 : 4, k, 1420);
      for (let j = 1; j < 8; j++) { const v = j / 8; if (k < v) continue; const o = 1 - v, x = o ** 3 * L[0] + 3 * o * o * v * 700 + 3 * o * v * v * 1220 + v ** 3 * R[0], y = (o ** 3 + v ** 3) * L[1] + 3 * (o * o * v + o * v * v) * (L[1] + dy * 1.7), z = (j % 2 ? 9 : 6) * (1 + .5 * Math.max(0, Math.sin(t * 8 - j))) * e; g.fillStyle = j % 2 ? CREAM : ac; g.fill(D.cir(x, y, z)) } });
    pop(g, ...L, t, 18.9, 21.6, u => { g.scale(1.1, 1.1); art.bubble(g, u, ac, 'You', true) }, { rot: -.3 }); pop(g, ...R, t, 19.22, 21.6, u => { g.scale(1.1, 1.1); art.bubble(g, u, CREAM, 'and I', false) }, { rot: .3 });
    caption(g, 'Something', 300, 620, t, 19.56, 21.5, { size: 60 }); caption(g, 'in common', 1640, 620, t, 19.88, 21.5, { size: 60, color: CHAMP }) }
  withPar(g, -par * .8, () => {
    pop(g, 320, 370, t, 21.72, 23.72, u => { g.scale(1.3, 1.3); art.shake(g, u, ac) }); caption(g, 'Help people', 330, 560, t, 21.8, 23.72, { size: 64 });
    pop(g, 320, 340, t, 23.8, 25.62, u => { g.scale(1.1, 1.1); art.target(g, u, ac) }); caption(g, 'Better results', 332, 575, t, 23.9, 25.62, { size: 56 });
    pop(g, 1590, 350, t, 24.44, 25.62, u => { g.scale(1.25, 1.25); art.gauge(g, u, ac) }); caption(g, 'Better performance', 1590, 575, t, 24.5, 25.62, { size: 42 });
  });
  // four fields on one ribbon, clockwise, then pulled into the glow behind him
  if (t > 25.62 && t < 30.3) { const q = [[290, 270, 25.72, 'business', 'Business'], [1630, 270, 26.84, 'health', 'Health and fitness'], [1650, 735, 27.94, 'hearts', 'Relationship'], [270, 735, 28.72, 'stroller', 'Parenting']], c = inC(lin(t, 29.62, .45));
    const rib = ['M290 270 C600 60 760 520 960 430 S1380 60 1630 270', 'M1640 498 C1720 540 1590 580 1650 640', 'M1650 735 C1380 930 1180 560 960 640 S520 930 270 735'];
    rib.forEach((d, i) => { const k = io(lin(t, [26.5, 27.6, 28.4][i], .55)); if (k > 0 && c < 1) { g.save(); g.globalAlpha = 1 - c; D.line(g, d, ac, 7, k, 1700); g.translate(0, 13); D.line(g, d, CREAM, 3, io(lin(t, [26.56, 27.66, 28.46][i], .55)), 1700); g.restore() } });
    q.forEach(([x, y, a, f, s], i) => { const ang = Math.sin(t * 1.1 + i * 1.7); pop(g, mix(x + ang * 9, 960, c), mix(y + Math.cos(t * 1.3 + i) * 8, 380, c), t, a, 30.09, u => { const z = 1.12 * (1 - .8 * c); g.rotate(c * 2.4 * (i % 2 ? 1 : -1)); g.scale(z, z); art[f](g, u, ac) }, { rot: i % 2 ? .5 : -.5 }); caption(g, s, x + (i == 1 ? -30 : 0), y + 200, t, a + .06, 29.72, { size: i == 1 ? 42 : 46 }) }) }
  // final lift
  if (t > 29.95) { const k = outQ(lin(t, 29.98, 1.1)), q = io(lin(t, 31.9, .4)); g.save(); g.translate(960, 400); g.rotate(t * .05); for (let i = 0; i < 28; i++) { g.rotate(Math.PI / 14); const L = ((i % 2 ? 250 : 390) + 22 * Math.sin(t * 2.2 + i)) * (1 - .8 * q); g.fillStyle = i % 2 ? ac : CHAMP; g.globalAlpha = i % 2 ? .8 : .62; g.beginPath(); g.moveTo(-5, -330); g.lineTo(5, -330); g.lineTo(13 * k, -330 - L * k); g.lineTo(-13 * k, -330 - L * k); g.fill() } g.restore();
    for (let i = 0; i < 26; i++) { const v = ((t - 30) * (.10 + .12 * hash(i)) + hash(i + 50)) % 1, a = Math.sin(Math.PI * v) * lin(t, 30.1, .6); D.spark(g, hash(i + 7) * 1920, 1080 - v * 1080, (8 + 16 * hash(i + 90)) * a, i % 3 ? CHAMP : CREAM, v * 3) } }
  withPar(g, -par * .6, () => { pop(g, 296, 790, t, 31.16, 99, u => { g.scale(1.15, 1.15); art.people(g, u, ac) });
    word(g, 'Better', 100, 320, 122, t, 32.1, 99); word(g, 'quality', 100, 442, 122, t, 32.34, 99); word(g, 'of life', 1822, 380, 150, t, 32.82, 99, { align: 'right', color: CHAMP }) });
}
function paintFront(g, t, ac) {
  cluster(g, t, .2, 6.9, [['disc', 1850, 1010, 1.25, 20], ['ring', 1660, 1075, .8, 12, CREAM], ['plus', 60, 1030, .8, 14, CREAM]], BASE);
  cluster(g, t, 10.2, 18.4, [['ring', 70, 1000, 1.3, 20], ['disc', 250, 1080, .6, 10, CREAM], ['wave', 1830, 1020, 1, 14]], ac);
  cluster(g, t, 18.6, 25.5, [['wave', 90, 1000, 1.2, 18], ['disc', 1860, 1000, 1.2, 20], ['plus', 1670, 1060, .6, 10, CREAM]], ac);
  cluster(g, t, 30.1, 99, [['disc', 1860, 1010, 1.3, 20], ['ring', 1650, 1075, .8, 12, CHAMP], ['plus', 1800, 820, .5, 9, CREAM]], ac);
  // entrance brackets: travel from the host to the safe margin, then nudge on every colour change
  const k = spring(t - .05, 1.25, 5.2), hits = [6.98, ...spec.dyes.map(d => d.t)].reduce((s, a) => s + (t > a ? Math.exp(-6 * (t - a)) * Math.sin((t - a) * 15) : 0), 0), x = mix(300, 894, k) - 26 * hits, y = mix(150, 474, k) - 20 * hits;
  g.save(); g.translate(960, 540); g.strokeStyle = ac; g.lineWidth = 7; g.lineCap = 'butt'; g.lineJoin = 'miter'; g.globalAlpha = lin(t, .03, .1); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const l = 62 + 40 * Math.abs(hits); g.beginPath(); g.moveTo(a * (x - l), b * y); g.lineTo(a * x, b * y); g.lineTo(a * x, b * (y - l)); g.stroke() } g.restore();
  // pill badge
  pop(g, 332, 160, t, .8, 6.95, u => { g.font = D.font(33, 800); g.letterSpacing = '2px'; const w = g.measureText('MASTERCLASS').width, L = w + 92, o = outQ(lin(u, .05, .4)), l = mix(64, L, o); D.tone(g, D.rr(-L / 2, -32, l, 64, 32), CREAM, [-L / 2, -32, L, 64], { ink: 0, amt: .35 }); g.fillStyle = INK; g.fill(D.cir(-L / 2 + 35, 2, 9 + 2 * Math.sin(u * 7))); g.beginPath(); g.rect(-L / 2, -32, l - 14, 64); g.clip(); g.fillText('MASTERCLASS', -L / 2 + 58, 14); g.letterSpacing = '0px' });
  // lower-third name tag
  if (t > 7.44 && t < 10.5) { const e = 1 - inC(lin(t, 10.2, .28)), s = spring(t - 7.46, 1.9, 5.5), v = 1 - s, ww = 716; g.save(); g.translate(100, 800); g.beginPath(); g.rect(-40, -60, 1000, 300); g.clip(); g.save(); g.translate(-820 * (1 - e), 0); g.transform(1, 0, -.22 * v, 1, 0, 0); g.save(); g.scale(Math.max(0, s), 1 + .3 * v); D.tone(g, D.rr(0, 0, ww, 118, 10), CREAM, [0, 0, ww, 118], { ink: 0, amt: .4 }); g.restore();
    word(g, 'Eric', 34, 84, 78, t, 7.54, 99, { color: INK, stagger: .03 }); word(g, 'Edmeads', 246, 84, 78, t, 7.82, 99, { color: INK, stagger: .03 });
    const s2 = spring(t - 8.56, 2, 6); if (s2 > 0) { g.save(); g.translate(34, 110); g.scale(s2, 2 - Math.min(s2, 1.3)); D.tone(g, D.rr(0, 0, 232, 58, 8), ac, [0, 0, 232, 58], { ink: 0, amt: .5 }); g.fillStyle = CREAM; g.font = D.font(33, 800); g.fillText('Your host', 24, 41); g.restore() } g.restore(); g.restore() }
}
function colourAt(t) { let c = BASE; for (const d of spec.dyes) { const k = lin(t, d.t, .16); if (k > 0) { const m = c.startsWith('#') ? c : '#' + c.match(/\d+/g).map(v => (+v).toString(16).padStart(2, '0')).join(''); c = D.mixHex(m, d.accent, k) } } return c }
const rgb = c => (c[0] == '#' ? D.hex(c) : c.match(/\d+/g).map(Number)).map(v => v / 255);

window.frame = async (n, fps) => {
  const t = n / fps, base = spec.fps[0] / spec.fps[1], i = Math.min(spec.frames - 1, Math.floor(t * base + 1e-4)), id = String(i).padStart(5, '0'), k = spec.cuts.findIndex((c, j) => i < spec.cuts[j + 1]);
  if (i != lastSrc) { const [a, b, c] = await Promise.all([`src/${id}.jpg`, `pha/${id}.png`, `shirt/${id}.png`].map(u => img('/work/' + u))); up('src', a); up('pha', b); up('shirt', c); lastSrc = i }
  if (k != lastPlate) { up('plate', await img(`/work/plate/${k}.png`)); lastPlate = k }
  const T = track[i], ac = colourAt(t), par = (T[0] - 640) * 1.5;
  for (const g of [bg, fg]) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.globalAlpha = 1 }
  paintBack(bg, t, ac, par); paintFront(fg, t, ac); up('back', back, 1); up('front', front, 1);
  // whip-pans move only the graphics layer behind him
  let pan = 0, blur = 0, ca = 0; for (const w of spec.whips) { if (t >= w - .16 && t < w) { const x = lin(t, w - .16, .16); pan = inC(x) * 1.05; blur = x * x * .16 } else if (t >= w && t < w + .34) { const x = lin(t, w, .34); pan = -(1 - outQ(x)) * 1.05; blur = (1 - x) ** 4 * .16 } const u = (t - w) / .13; ca += .0042 * Math.exp(-u * u) }
  const u3 = (v, c) => gl.uniform3f(U[v], ...rgb(c)), f = (v, x) => gl.uniform1f(U[v], x);
  const di = spec.dyes.filter(d => t >= d.t).length, A = spec.dyes[di - 2], B = spec.dyes[di - 1]; for (const d of spec.dyes) ca += .0022 * Math.exp(-(((t - d.t - .06) / .1) ** 2));
  f('hasA', A ? 1 : 0); f('hasB', B ? 1 : 0); u3('dyeA', A?.shirt || '#000000'); u3('dyeB', B?.shirt || '#000000'); f('ripple', B ? 1 - (1 - lin(t, B.t, 1.25)) ** 2.2 : 0);
  gl.uniform2f(U.collar, T[0] * 1.5, T[1] * 1.5 + 60); u3('accent', ac); f('t', t); f('pan', pan); f('whipB', blur); f('ca', ca);
  const hit = spec.dyes.reduce((s, d) => s + (t > d.t ? Math.exp(-3 * (t - d.t)) : 0), 0);
  f('bloom', mix(.12, .55, lin(t, 7.5, .6)) + .6 * hit); f('half_', mix(.45, 1, lin(t, 7.5, 1)) * outC(lin(t, .3, 1.5)) + .25 * hit); f('gridA', outC(lin(t, .5, 3)) * 1); f('glow', outC(lin(t, 29.95, 1.2)) * (.85 + .15 * Math.sin(t * 2)));
  f('quadK', t > 25.72 && t < 26.2 ? lin(t, 25.72, .46) : 0); gl.uniform3fv(gl.getUniformLocation(prog, 'quad[0]'), [...rgb('#f6a821'), ...rgb('#f5544d'), ...rgb('#12b89b'), ...rgb('#3f6dff')]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
};
window.post = async u => fetch(u, { method: 'POST', body: await new Promise(r => document.getElementById('c').toBlob(r, 'image/jpeg', .96)) });

if (location.search.includes('dev')) { document.body.className = 'dev'; await init(); const s = document.getElementById('s'), l = document.getElementById('l'); s.max = spec.frames - 1; let busy = 0, want = 0; const go = async () => { want = 1; if (busy) return; busy = 1; while (want) { want = 0; await frame(+s.value, 29.97002997); l.textContent = (s.value / 29.97).toFixed(2) + ' s' } busy = 0 }; s.oninput = go; go() }
window.ready = true;

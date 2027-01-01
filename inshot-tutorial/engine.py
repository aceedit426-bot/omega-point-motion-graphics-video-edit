import os,cv2,numpy as np,skia,functools,math
cv2.setNumThreads(1)
HERE=os.path.dirname(os.path.abspath(__file__)); FR=os.environ.get('FRAMES',HERE+'/work/frames')
W,H,FPS=1080,1920,30
RED,WHITE=0xFFFF2D3F,0xFFFFFFFF
FD='/usr/share/fonts/opentype/inter/'
@functools.lru_cache(None)
def font(sz,w='ExtraBold'): 
    f=skia.Font(skia.Typeface.MakeFromFile(FD+f'Inter-{w}.otf'),sz); f.setEdging(skia.Font.Edging.kAntiAlias); return f
def P(col=WHITE,a=1.,stroke=0,blur=0):
    p=skia.Paint(AntiAlias=True,Color=col); p.setAlphaf(max(0,min(1,a))*(col>>24)/255)
    if stroke: p.setStyle(skia.Paint.kStroke_Style); p.setStrokeWidth(stroke); p.setStrokeCap(skia.Paint.kRound_Cap); p.setStrokeJoin(skia.Paint.kRound_Join)
    if blur: p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,blur))
    return p
def clamp(x,a=0.,b=1.): return max(a,min(b,x))
def ramp(t,a,b): x=clamp((t-a)/max(1e-6,b-a)); return x*x*(3-2*x)
def lerp(a,b,x): return a+(b-a)*x
# ---- text with built-in rule checks
WORDS=[]; ISSUES=set()
def text(c,s,x,y,sz=50,col=WHITE,a=1.,align='c',w='ExtraBold',count=True):
    f=font(sz,w); tw=f.measureText(s); x0=x-tw/2 if align=='c' else x if align=='l' else x-tw
    if count and a>.05:
        WORDS.extend(s.split())
        if y-sz*.75<192 or y+sz*.22>1536 or x0<40 or x0+tw>W-40: ISSUES.add(f'safe-zone "{s}" x={x0:.0f}-{x0+tw:.0f} y={y:.0f}')
    c.drawString(s,x0,y,f,P(col,a)); return tw
def wrap(s,sz,maxw):
    f=font(sz)
    if f.measureText(s)<=maxw: return [s]
    ws=s.split(); best=min(range(1,len(ws)),key=lambda i:max(f.measureText(' '.join(ws[:i])),f.measureText(' '.join(ws[i:]))))
    return [' '.join(ws[:best]),' '.join(ws[best:])]
# ---- images
@functools.lru_cache(400)
def raw(i): return cv2.imread(f'{FR}/{int(i):04d}.png')
def fit(g,w,h): 
    r=cv2.resize(g,(w,h),interpolation=cv2.INTER_LANCZOS4 if w>g.shape[1] else cv2.INTER_AREA)
    if w>g.shape[1]: r=cv2.addWeighted(r,1.25,cv2.GaussianBlur(r,(0,0),1.6),-.25,0)
    return r
PW,PH=540,720; PX,PY=270,446
STILL=dict(tackle=(348,125),psg=(529,110),barca=(413,70),mask=(435,40),brazil=(615,90),gym=(489,80),barcabw=(392,60))
@functools.lru_cache(None)
def still(n,w=PW,h=PH):
    i,x=STILL[n]; return fit(raw(i)[0:592,x:x+444],w,h)
@functools.lru_cache(60)
def intro(i,w=PW,h=PH): i=int(clamp(i,20,265)); return fit(raw(i)[86:592,98:98+380],w,h)
@functools.lru_cache(60)
def match(i,w=PW,h=PH): i=int(clamp(i,282,311)); return fit(raw(i)[86:592,98:98+380],w,h)
@functools.lru_cache(60)
def real(i,w=PW,h=PH): return fit(raw(int(clamp(i,0,735))),w,h)
def U(x): return np.clip(x,0,255).astype(np.uint8)
def zoom(g,s,dx=0,dy=0,rot=0,border=cv2.BORDER_CONSTANT):
    h,w=g.shape[:2]; M=cv2.getRotationMatrix2D((w/2,h/2),rot,s); M[0,2]+=dx; M[1,2]+=dy
    return cv2.warpAffine(g,M,(w,h),flags=cv2.INTER_LINEAR,borderMode=border)
def sat(g,s,dark=0): 
    k=cv2.cvtColor(cv2.cvtColor(g,cv2.COLOR_BGR2GRAY),cv2.COLOR_GRAY2BGR); return U((g*float(s)+k*(1.-s))*(1-dark))
def tint(g,a): return U(g*(1-a*np.array([.72,.72,.12]))+a*np.array([8,6,26]))
def swirl(g,ang,R=.85):
    if abs(ang)<.01: return g
    h,w=g.shape[:2]; y,x=np.mgrid[0:h,0:w].astype(np.float32); x-=w/2; y-=h/2; r=np.hypot(x,y); k=np.clip(1-r/(h*R),0,1)**1.3
    out=np.zeros(g.shape,np.float32); n=5
    for j in range(n):
        a=ang*k*(1+.10*(j-2)); cs,sn=np.cos(a),np.sin(a)
        out+=cv2.remap(g,(x*cs-y*sn+w/2).astype(np.float32),(x*sn+y*cs+h/2).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    return U(out/n)
def neg(g): return U(255-sat(g,0)*.85)
def white(g,a): return U(g*(1-a)+255.*a)
def black(g,a): return U(g*(1.-a))
def mix(a,b,x): return U(a*(1.-x)+b*float(x))
def mblur(g,n,ang=90):
    n=int(n)
    if n<2: return g
    k=np.zeros((n,n),np.float32); cv2.line(k,(0,n//2),(n-1,n//2),1); k=cv2.warpAffine(k,cv2.getRotationMatrix2D((n/2-.5,n/2-.5),ang,1),(n,n)); return cv2.filter2D(g,-1,k/max(k.sum(),1e-6),borderType=cv2.BORDER_REFLECT)
def ghost(g,s,op,dy=0): return mix(g,zoom(g,s,0,dy),op)
def tiles(g,rot,s,glow=1.):
    h,w=g.shape[:2]; f=g
    # bright tile edges, like the neon mirror look in the edit
    if glow>0:
        f=g.astype(np.float32); e=np.zeros((h,w),np.float32); cv2.rectangle(e,(0,0),(w-1,h-1),1.,10); e=cv2.GaussianBlur(e,(0,0),7)[...,None]*2.2
        f=U(f*(1-.25*glow)+glow*(e*np.array([240,150,255])+.18*np.array([220,120,240])))
    out=np.zeros(g.shape,np.float32)
    for j in range(3):
        M=cv2.getRotationMatrix2D((w/2,h/2),rot+j*4*glow,s); out+=cv2.warpAffine(f,M,(w,h),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    return U(out/3)
# ---- drawing primitives
def img(c,g,x,y,r=0,w=None,h=None,a=1.):
    b=np.dstack([g,np.full(g.shape[:2],255,np.uint8)]); im=skia.Image.fromarray(b,skia.kBGRA_8888_ColorType)
    w=w or g.shape[1]; h=h or g.shape[0]; rc=skia.Rect.MakeXYWH(x,y,w,h); c.save()
    if r: c.clipRRect(skia.RRect.MakeRectXY(rc,r,r),True)
    c.drawImageRect(im,rc,skia.SamplingOptions(skia.FilterMode.kLinear),P(a=a)); c.restore()
def box(c,x,y,w,h,r,col,a=1.,stroke=0): c.drawRoundRect(skia.Rect.MakeXYWH(x,y,w,h),r,r,P(col,a,stroke))
def line(c,x0,y0,x1,y1,col=WHITE,sw=4,a=1.): c.drawLine(x0,y0,x1,y1,P(col,a,sw))
def poly(c,pts,col=WHITE,a=1.,stroke=0,close=True):
    p=skia.Path(); p.moveTo(*pts[0]); [p.lineTo(*q) for q in pts[1:]]
    if close: p.close()
    c.drawPath(p,P(col,a,stroke))
def diamond(c,x,y,r,col=RED): poly(c,[(x,y-r),(x+r,y),(x,y+r),(x-r,y)],col); poly(c,[(x,y-r),(x+r,y),(x,y+r),(x-r,y)],WHITE,1,3)
def icon(c,n,x,y,col=WHITE,s=1.):
    c.save(); c.translate(x,y); c.scale(s,s); S=lambda:P(col,1,4)
    R=lambda a,b,w,h:skia.Rect.MakeXYWH(a,b,w,h)
    if n=='canvas': c.drawRoundRect(R(-16,-21,32,42),5,5,S()); line(c,-8,0,8,0,col); line(c,0,-8,0,8,col)
    elif n=='music': line(c,-8,14,-8,-16,col); line(c,-8,-16,14,-21,col); line(c,14,-21,14,9,col); c.drawCircle(-14,15,6,P(col)); c.drawCircle(8,10,6,P(col))
    elif n=='text': line(c,-16,-17,16,-17,col); line(c,0,-17,0,18,col); line(c,-7,18,7,18,col)
    elif n=='pip': c.drawRoundRect(R(-22,-17,44,34),5,5,S()); c.drawRoundRect(R(0,0,16,11),2,2,P(col))
    elif n=='speed': c.drawArc(R(-20,-18,40,40),150,240,False,S()); line(c,0,2,10,-9,col)
    elif n=='adjust':
        for k,(yy,d) in enumerate([(-13,8),(0,-8),(13,4)]): line(c,-19,yy,19,yy,col); c.drawCircle(d,yy,6,P(col))
    elif n=='effect':
        pts=[((20 if k%2==0 else 7)*math.sin(k*math.pi/4),-(20 if k%2==0 else 7)*math.cos(k*math.pi/4)) for k in range(8)]; poly(c,pts,col,1,4)
    elif n=='rotate': c.drawArc(R(-17,-17,34,34),-40,290,False,S()); poly(c,[(6,-20),(20,-14),(8,-4)],col)
    elif n=='split': line(c,0,-21,0,21,col); c.drawRoundRect(R(-22,-13,13,26),3,3,S()); c.drawRoundRect(R(9,-13,13,26),3,3,S())
    elif n=='duplicate': c.drawRoundRect(R(-19,-19,27,27),4,4,S()); c.drawRoundRect(R(-8,-8,27,27),4,4,S())
    elif n=='keyframe': poly(c,[(0,-19),(19,0),(0,19),(-19,0)],col,1,4); line(c,-6,0,6,0,col); line(c,0,-6,0,6,col)
    elif n=='plus': line(c,-18,0,18,0,col,6); line(c,0,-18,0,18,col,6)
    elif n=='check': line(c,-11,0,-3,9,col,6); line(c,-3,9,12,-9,col,6)
    elif n=='x': line(c,-18,-18,18,18,col,8); line(c,18,-18,-18,18,col,8)
    c.restore()
@functools.lru_cache(None)
def bg():
    s=skia.Surface(W,H); c=s.getCanvas(); c.clear(0xFF0B0B0F)
    c.drawRect(skia.Rect.MakeWH(W,H),skia.Paint(Shader=skia.GradientShader.MakeRadial((540,1000),1000,[0xFF241318,0xFF0B0B0F]))); return s.makeImageSnapshot()
# ---- editor phone
TX0,TX1=104,976
LABEL=dict(canvas='Canvas',music='Music',text='Text',pip='PIP',speed='Speed',adjust='Adjust',effect='Effect',rotate='Rotate',split='Split',duplicate='Duplicate',keyframe='Keyframe')
MAIN=['canvas','music','text','pip','speed','adjust','effect','rotate']
EDITT=['split','duplicate','keyframe','speed','adjust','effect','rotate','pip']
def toolx(n,tools): return 130+tools.index(n)*117
TOOLY=1462
def tlx(win,t): return TX0+(t-win[0])/(win[1]-win[0])*(TX1-TX0)
@functools.lru_cache(None)
def wave():
    from scipy.io import wavfile
    sr,a=wavfile.read(os.environ.get('EDITWAV',HERE+'/work/edit.wav')); a=np.abs(a.astype(float)).max(1); n=sr//60; a=a[:len(a)//n*n].reshape(-1,n).max(1); return (a/a.max())
@functools.lru_cache(500)
def thumb(src,i,fx):
    g={'intro':lambda:intro(i,60,80),'match':lambda:match(i,60,80),'real':lambda:real(i,60,80)}.get(src,lambda:still(src,60,80))()
    if 'f' in fx: g=g[:,::-1].copy()
    if 'b' in fx: g=sat(g,0)
    if 'w' in fx: g=np.full_like(g,245)
    if 'n' in fx: g=neg(g)
    return g
def phone(c): box(c,64,428,952,1180,56,0xFF3A3A44); box(c,70,434,940,1168,50,0xFF15151B); box(c,440,1584,200,6,3,0xFF6A6A75)
def timeline(c,d):
    win=d['win']; X=lambda t:tlx(win,t); c.save(); c.clipRect(skia.Rect.MakeLTRB(72,1176,1008,1412))
    for o in d.get('over',[]):  # a,b,color,[image]
        x0,x1=X(o[0]),X(o[1]); box(c,x0,1186,max(4,x1-x0),46,8,o[2])
        if len(o)>3: 
            c.save(); c.clipRect(skia.Rect.MakeLTRB(x0+4,1190,x1-4,1228)); [img(c,thumb(o[3],0,''),x0+4+k*60,1178) for k in range(int((x1-x0)//60)+1)]; c.restore()
    for k in d['clips']:
        a,b,src=k[:3]; fx=k[3] if len(k)>3 else ''; x0,x1=X(a)+1.5,X(b)-1.5; dy=k[4] if len(k)>4 else 0
        if x1<72 or x0>1008 or x1-x0<2: continue
        c.save(); c.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(x0,1244+dy,x1,1324+dy),9,9),True); n=int((x1-x0)//60)+1
        for j in range(n):
            tt=a+(j+.5)/n*(b-a); i={'intro':20+tt*30,'match':282+(tt-8.9)*18,'real':tt*30}.get(src,0); img(c,thumb(src,int(i),''.join(ch for ch in fx if ch in 'fbwn')),x0+j*60,1244+dy)
        if 'o' in fx: poly(c,[(x1,1244),(x1-min(170,x1-x0),1244),(x1,1324)],0xFF000000,.85)
        if 'i' in fx: poly(c,[(x0,1244),(x0+min(170,x1-x0),1244),(x0,1324)],0xFF000000,.85)
        c.restore()
        if 's' in fx: box(c,x0,1244+dy,x1-x0,80,9,RED,1,6)
    if 'music' in d:
        mr=d['music']; w=wave(); xe=72+(1008-72)*mr
        if mr>0:
            box(c,X(max(win[0]-1,0)),1338,xe-X(max(win[0]-1,0)),46,8,0xFF3B1620); p=P(0xFFFF6B78,1,4); xx=max(74,X(0))
            while xx<xe-4:
                tt=win[0]+(xx-TX0)/(TX1-TX0)*(win[1]-win[0]); hh=3+18*w[int(clamp(tt*60,0,len(w)-1))]; c.drawLine(xx,1361-hh,xx,1361+hh,p); xx+=7
    for b in d.get('beats',[]):
        t0,age=(b if isinstance(b,tuple) else (b,9)); s=1+.9*math.exp(-age*9); x=X(t0); line(c,x,1240,x,1384,RED,2,.55); c.drawCircle(x,1398,8*s,P(RED)); c.drawCircle(x,1398,8*s,P(WHITE,1,2))
    for g in d.get('gaps',[]): x=X(g); box(c,x-17,1267,34,34,8,WHITE); poly(c,[(x-10,1275),(x,1284),(x-10,1293)],0xFF15151B); poly(c,[(x+10,1275),(x,1284),(x+10,1293)],0xFF15151B)
    for q in d.get('keys',[]): diamond(c,X(q[0]),1209 if q[1]=='o' else 1284,15)
    if d.get('play') is not None: x=X(d['play']); line(c,x,1182,x,1408,WHITE,5); c.drawCircle(x,1182,8,P(WHITE))
    c.restore()
def toolbar(c,tools,act):
    for n in tools:
        x=toolx(n,tools); on=n==act
        if on: box(c,x-50,1420,100,82,18,RED)
        icon(c,n,x,TOOLY,WHITE if on else 0xFFB4B4BE)
        if on: text(c,LABEL[n],x,1530,24,WHITE,1,w='Bold')
SX0,SX1=170,910; SY=1400
def panel(c): c.save(); c.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(70,434,940,1168),50,50),True); c.drawRect(skia.Rect.MakeLTRB(70,1171,1010,1602),P(0xFF1E1E26)); c.restore(); box(c,440,1584,200,6,3,0xFF6A6A75)
def slider(c,v,lab,lo=0,ic=None):  # v 0..1
    panel(c); box(c,500,1194,80,6,3,0xFF55555F)
    text(c,lab,540,1305,76,WHITE)
    x=lerp(SX0,SX1,v); line(c,SX0,SY,SX1,SY,0xFF4A4A55,12); line(c,SX0,SY,x,SY,RED,12); c.drawCircle(x,SY,26,P(WHITE)); c.drawCircle(x,SY,12,P(RED))
    if ic: icon(c,ic,540,1485,0xFFB4B4BE)
def curve(c,k):
    panel(c); box(c,140,1206,800,310,16,0xFF121217)
    for j in range(1,4): line(c,140,1206+j*77,940,1206+j*77,0xFF33333D,2)
    pts=curvepts(k); p=skia.Path(); p.moveTo(*pts[0])
    for a,b in zip(pts,pts[1:]): m=(a[0]+b[0])/2; p.cubicTo(m,a[1],m,b[1],*b)
    c.drawPath(p,P(RED,1,7)); [(c.drawCircle(*q,17,P(WHITE)),c.drawCircle(*q,8,P(RED))) for q in pts]
def curvepts(k): # k per-point 0..1 pulled down
    return [(170+j*185,lerp(1300,1455,k[j])) for j in range(5)]
# ---- finger
def finger_state(path,t):
    if not path: return None
    pts=path; pos=pts[0][1:3]; pressed=False; rip=9; down=False
    if t<pts[0][0]-.6: return None
    for i,(tt,x,y,k) in enumerate(pts):
        prev=pts[i-1] if i else None
        if t>=tt:
            pos=(x,y)
            if k=='tap': rip=t-tt
            if k=='down': down=True; rip=t-tt
            if k=='up': down=False
        else:
            if prev:
                s=prev[0] if down else max(prev[0]+.1,tt-.6); q=ramp(t,s,tt); pos=(lerp(prev[1],x,q),lerp(prev[2],y,q))
            else: q=ramp(t,tt-.6,tt); pos=(lerp(x+60,x,q),lerp(y+160,y,q))
            break
    a=ramp(t,pts[0][0]-.6,pts[0][0]-.3)*(1-ramp(t,pts[-1][0]+.5,pts[-1][0]+.8))
    return pos,down or rip<.14,rip,a
def finger(c,path,t):
    s=finger_state(path,t)
    if not s: return
    (x,y),pr,rip,a=s
    if rip<.45: c.drawCircle(x,y,34+rip*150,P(RED,a*(1-rip/.45),6))
    c.drawCircle(x,y+4,38,P(0xFF000000,.35*a,0,8)); c.drawCircle(x,y,30 if pr else 36,P(WHITE,(.95 if pr else .72)*a)); c.drawCircle(x,y,30 if pr else 36,P(RED,a,5))
# ---- scenes
class Scene:
    def __init__(s,dur,draw,caps=(),finger=(),audio=None,capsize=54): 
        s.n=round(dur*FPS); s.dur=s.n/FPS; s.draw=draw; s.caps=[(0,caps)] if isinstance(caps,str) else list(caps); s.finger=list(finger); s.audio=audio; s.capsize=capsize
def clip(t0,t1,speed=1,tag=None,cap='',size=(900,1200),y=322):
    f0=round(t0*30); n=round((t1-t0)*30/speed); w,h=size
    tag=tag or ('FULL SPEED' if speed==1 else '25% SPEED')
    def d(c,t):
        i=f0+int(round(t*30))*speed if speed==1 else f0+int(t*30*speed+1e-6); g=real(min(int(i),round(t1*30)-1),w,h); x=(W-w)//2; img(c,g,x,y,28); box(c,x,y,w,h,28,RED if tag!='25% SPEED' else 0xFF8A8A95,1,5)
        tw=font(34).measureText(tag); box(c,x+24,y+h-84-60,tw+44,60,30,RED if speed==1 else 0xFF2A2A33); text(c,tag,x+46,y+h-84-18,34,align='l')
    return Scene(n/FPS,d,cap,audio=[(0,t0,n/FPS)] if speed==1 else None)
def ed(dur,caps,pv,tl,tools=MAIN,act=(),fing=(),sheet=None,ov=None,audio=None,extra=None):
    tf=tl if callable(tl) else (lambda t:tl)
    def d(c,t):
        phone(c); g=pv(t); box(c,PX,PY,PW,PH,10,0xFF000000); img(c,g,PX,PY,10)
        if ov: c.save(); c.clipRect(skia.Rect.MakeXYWH(PX,PY,PW,PH)); ov(c,t); c.restore()
        timeline(c,tf(t)); a=None
        for tt,n in act:
            if t>=tt: a=n
        toolbar(c,tools,a)
        if sheet: sheet(c,t)
        if extra: extra(c,t)
    return Scene(dur,d,caps,fing,audio)
def header(c,ch,title,prog):
    for k in range(17):
        x=60+k*56.9; box(c,x,200,49,8,4,0xFF3A3A44); f=1 if k<ch-1 else prog if k==ch-1 else 0
        if f>0: box(c,x,200,max(8,49*f),8,4,RED)
    num=f'{ch:02d}'; f=font(40); a=f.measureText(num); b=f.measureText(title); x=540-(a+b+16)/2
    text(c,num,x,258,40,RED,align='l'); text(c,title,x+a+16,258,40,0xFFFFFFFF,align='l')
def draw_frame(c,ch,title,scenes,i):
    WORDS.clear(); tot=sum(s.n for s in scenes); k=i
    for s in scenes:
        if k<s.n: break
        k-=s.n
    t=k/FPS; c.drawImage(bg(),0,0); s.draw(c,t); header(c,ch,title,(i+1)/tot)
    cur=None
    for tt,x in s.caps:
        if t>=tt: cur=(tt,x)
    if cur and cur[1]:
        L=wrap(cur[1],s.capsize,940); a=clamp((t-cur[0])/.12+.3); y0=(360 if len(L)==1 else 328); 
        for j,l in enumerate(L): text(c,l,540,y0+j*(s.capsize+6),s.capsize,a=a)
    finger(c,s.finger,t)
    if len(WORDS)>14: ISSUES.add(f'ch{ch} {len(WORDS)} words: {" ".join(WORDS)}')

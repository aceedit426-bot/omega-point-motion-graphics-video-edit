"""Line illustrations, painted on the wall behind the speaker. Positions are output pixels at a reference time; the wall track carries them."""
import numpy as np,skia,json,math
from fontTools.svgLib.path import parse_path
from fontTools.pens.basePen import BasePen
CR,GO,DK=(244,238,226),(255,196,77),(16,13,11);S=1080/576
T=np.array(json.load(open('track.json'))['T']);HD=np.array(json.load(open('track.json'))['H'])
from scipy.ndimage import gaussian_filter1d
TS=np.stack([gaussian_filter1d(T[:,i,j],1.0) for i in(0,1) for j in(0,1,2)],1).reshape(-1,2,3)
def Mx(f):
    f=min(max(f,0),len(TS)-1);a=int(f);b=min(a+1,len(TS)-1);p=f-a;m=np.vstack([TS[a]*(1-p)+TS[b]*p,[0,0,1]]);return m
K=np.diag([S,S,1.]);KI=np.diag([1/S,1/S,1.])
HS=np.stack([gaussian_filter1d(HD[:,0],7),gaussian_filter1d(TS[:,1,2],4)],1)
def wall(t,ref):return K@Mx(t*30)@np.linalg.inv(Mx(ref*30))@KI
def float_(t,ref):                         # half wall, half the speaker's sway: props stay clear of the face
    f=min(t*30,len(HS)-1);a,b=int(f),int(ref*30);m=wall(t,ref);c=m@np.array([540,500,1.]);d=(c[:2]-[540,500]);h=S*(HS[a]-HS[b]);r=np.eye(3);r[0,2]=62*math.tanh((.35*d[0]+.65*h[0])/95);r[1,2]=80*math.tanh(d[1]/110);return r
class SP(BasePen):
    def __init__(s):super().__init__(None);s.p=skia.Path()
    def _moveTo(s,a):s.p.moveTo(*a)
    def _lineTo(s,a):s.p.lineTo(*a)
    def _curveToOne(s,a,b,c):s.p.cubicTo(*a,*b,*c)
    def _qCurveToOne(s,a,b):s.p.quadTo(*a,*b)
    def _closePath(s):s.p.close()
    def _endPath(s):pass
_c={}
def P(d):
    if d not in _c:
        s=SP();parse_path(d,s);_c[d]=s.p
    return _c[d]
def e(t,a,d,k=3.2):                       # fast out, soft settle
    p=min(max((t-a)/d,0),1);p=p*p*(3-2*p)*.35+(1-(1-p)**k)*.65;return p
def s_(t,a,d):
    p=min(max((t-a)/d,0),1);return p*p*(3-2*p)
def win(t,a,b,i=.35,o=.45):return s_(t,a,i)*(1-s_(t,b-o,o))
def col(c,a):return skia.Color4f(c[0]/255,c[1]/255,c[2]/255,float(min(max(a,0),1)))
def trim(p,q,q0=0):
    if q>=.999 and q0<=0:return p
    o=skia.Path();m=skia.PathMeasure(p,False)
    while True:
        L=m.getLength();m.getSegment(L*q0,L*q,o,True)
        if not m.nextContour():break
    return o
def line(cv,p,q=1,c=CR,a=1,w=6,q0=0):
    if q<=.001 or a<=.003:return
    cv.drawPath(trim(p,q,q0),skia.Paint(AntiAlias=True,Color4f=col(c,a),Style=skia.Paint.kStroke_Style,StrokeWidth=w,StrokeCap=skia.Paint.kRound_Cap,StrokeJoin=skia.Paint.kRound_Join))
def fill(cv,p,c=CR,a=1):
    if a>.003:cv.drawPath(p,skia.Paint(AntiAlias=True,Color4f=col(c,a)))
def circ(x,y,r):q=skia.Path();q.addCircle(x,y,max(r,.01));return q
def ell(x,y,a,b):q=skia.Path();q.addOval(skia.Rect.MakeLTRB(x-a,y-b,x+a,y+b));return q
class at:                                  # local frame: position, scale, rotation
    def __init__(s,cv,x,y,k=1,r=0,ky=None):s.v=(cv,x,y,k,r,ky if ky is not None else k)
    def __enter__(s):
        cv,x,y,k,r,ky=s.v;cv.save();cv.translate(x,y);cv.rotate(r);cv.scale(k,ky)
    def __exit__(s,*a):s.v[0].restore()
class pin:                                 # locked to the wall
    def __init__(s,cv,t,ref,lock=1):s.a=(cv,wall(t,ref) if lock else float_(t,ref))
    def __enter__(s):
        cv,m=s.a;cv.save();cv.concat(skia.Matrix(list(map(float,m.ravel()))))
    def __exit__(s,*a):s.a[0].restore()
def glyphs(txt,z,w=560):
    import film as F
    o=skia.Path();x=0
    for i,c in enumerate(txt):
        g=F.path('serif',c,w//2);o.addPath(g,skia.Matrix().Scale(z,z).postTranslate(x,0));x+=z*F.adv('serif',c,w)
    return o,x
# ------------------------------------------------------------------ drawings
def sun(cv,t,x,y,r,rise,ray,a,rays=36,big=1):
    yy=y+(1-rise)*760
    fill(cv,circ(x,yy,r),GO,a*.94)
    for i in range(3):line(cv,circ(x,yy,r+34+i*30),1,GO,a*rise*(.50-.15*i),3)
    for i in range(rays):
        th=2*math.pi*i/rays-math.pi/2;d=abs(((i/rays+.5)%1)-.5)*2;q=s_(ray,d*.45,.55)
        L=(300 if i%3==0 else 170 if i%3==1 else 230)*big;p=skia.Path();r0=r+128;p.moveTo(x+r0*math.cos(th),yy+r0*math.sin(th));p.lineTo(x+(r0+L)*math.cos(th),yy+(r0+L)*math.sin(th));line(cv,p,q,GO if i%3 else CR,a*.9,6)
LEAF='M0,0 C-58,-22 -84,-78 -50,-104 C-26,-122 -4,-104 0,-84 C4,-104 26,-122 50,-104 C84,-78 58,-22 0,0 Z'
def strike(cv,x,y,L,q,a):
    p=skia.Path();p.moveTo(x-L,y+L*.55);p.lineTo(x+L,y-L*.55);line(cv,p,q,GO,a,11)
def clover(cv,t,x,y,a,t0,ts):
    line(cv,P(f'M{x},{y} C{x+8},{y+70} {x-14},{y+130} {x-52},{y+172}'),e(t,t0,.6),CR,a,7)
    for i in range(4):
        q=e(t,t0+.08+i*.09,.55)
        with at(cv,x,y,(.30+.78*q)*.80,45+90*i-18*(1-q),.30+.78*q):fill(cv,P(LEAF),CR,a*q);line(cv,P(LEAF),1,DK,a*.6*q,5);line(cv,P('M0,-12 L0,-62'),q,DK,a*.45,4)
    strike(cv,x,y,150,e(t,ts,.45),a)
def rr(x,y,w,h,r):q=skia.Path();q.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x,y,w,h),r,r));return q
def barbell(cv,t,x,y,a,t0,ts):
    up=-60*e(t,t0+.15,.9)+34*s_(t,ts,.8)
    with at(cv,x,y+up,1,-7*s_(t,ts,.8)):
        line(cv,P('M-64,0 L64,0'),e(t,t0,.4),CR,a,12)
        for sg in(-1,1):
            for j,(dx,h) in enumerate([(80,120),(112,88),(140,50)]):
                q=e(t,t0+.08+j*.08,.5);r=rr(sg*dx-12,-h*q,24,2*h*q+.1,10);fill(cv,r,CR,a*.94*q);line(cv,r,1,CR,a*q,6)
    strike(cv,x,y-20,160,e(t,ts,.45),a)
def wings(cv,t,x,y,a,t0,tl):
    o=e(t,t0,1.2);lift=s_(t,tl,.55)-.45*s_(t,tl+.55,.7)
    B=np.array([(70,40),(150,-210),(250,-520),(420,-560)],float)          # the arm of the wing
    def arm(p):u=1-p;v=u**3*B[0]+3*u*u*p*B[1]+3*u*p*p*B[2]+p**3*B[3];return v[0],v[1]
    for sg in(-1,1):
        cv.save();cv.translate(x,y);cv.scale(sg,1);cv.rotate(38*(1-o)-6*lift)
        for tier,(n,La,Lb,w,c,al) in enumerate([(12,250,430,44,CR,.30),(10,170,270,36,CR,.55),(8,95,150,28,GO,.95)]):
            for i in range(n):
                p=(i+.4)/n;q=e(t,t0+.07*tier+.035*i,.75);rx,ry=arm(.10+.88*p);ang=(84-92*p**1.25)+(1-o)*30-5*lift*p
                L=(La+(Lb-La)*p)*q
                if L<2:continue
                with at(cv,rx,ry,1,ang):
                    f=P(f'M0,{-w*.35:.1f} C{L*.35:.0f},{-w*.62:.1f} {L*.82:.0f},{-w*.55:.1f} {L:.0f},{w*.10:.1f} C{L*.84:.0f},{w*.62:.1f} {L*.35:.0f},{w*.55:.1f} 0,{w*.35:.1f} Z')
                    fill(cv,f,DK,a*.55*q);fill(cv,f,c,a*al*q);line(cv,f,1,c if tier<2 else DK,a*q*(1 if tier<2 else .5),4 if tier<2 else 3)
        m=skia.Path();m.moveTo(*map(float,B[0]));m.cubicTo(*map(float,B[1:].ravel()));line(cv,m,o,GO,a,16);cv.restore()
DROP='M0,-96 C14,-52 58,-18 58,30 C58,66 32,90 0,90 C-32,90 -58,66 -58,30 C-58,-18 -14,-52 0,-96 Z'
def tears(cv,t,a,t0,items):
    for x,y0,y1,k,d in items:
        p=min(max((t-t0-d)/.95,0),1);f=p**2.1;y=y0+(y1-y0)*f;ap=s_(t,t0+d,.18)*(1-s_(p,.93,.07))
        with at(cv,x,y,k,0,k*(1+.14*f)):fill(cv,P(DROP),CR,a*ap*.95);line(cv,P(DROP),1,CR,a*ap,6/k**.5);line(cv,P('M-30,36 C-28,54 -16,66 -2,69'),1,GO,a*ap,6/k**.5)
        for j in range(3):
            r=e(t,t0+d+.93+j*.13,.9);line(cv,ell(x,y1+70*k,(50+j*46)*k*r+.1,(13+j*12)*k*r+.1),1,CR,a*(1-r*.75)*(r>0),4)
def candle(cv,t,x,y,a,t0,tend):
    q=e(t,t0,.55);h=230
    b=rr(x-46,y-h*q,92,h*q+.1,8);fill(cv,b,CR,a*.95);line(cv,b,1,CR,a*q,6)
    line(cv,P(f'M{x-46},{y-h+34} C{x-40},{y-h+74} {x-26},{y-h+84} {x-22},{y-h+42}'),e(t,t0+.3,.4),DK,a,5)
    line(cv,P(f'M{x-98},{y+6} L{x+98},{y+6}'),q,CR,a,7);line(cv,P(f'M{x},{y-h} L{x},{y-h-28}'),e(t,t0+.25,.2),CR,a,5)
    fl=e(t,t0+.28,.6)*(1-.97*s_(t,tend,.75));sw=.05*math.sin(t*5.1)+.03*math.sin(t*8.7+1)
    if fl>.03:
        fill(cv,circ(x,y-h-88,150*fl),GO,a*.10);fill(cv,circ(x,y-h-88,96*fl),GO,a*.13)
        with at(cv,x,y-h-20,fl,sw*57,fl*(1+.05*math.sin(t*6.3))):fill(cv,P('M0,8 C-46,-8 -44,-62 -14,-96 C-4,-110 2,-128 4,-146 C26,-112 48,-74 42,-36 C38,-8 20,6 0,8 Z'),GO,a);fill(cv,P('M2,0 C-20,-8 -20,-38 2,-66 C22,-38 24,-10 2,0 Z'),(255,240,205),a*.9)
    sm=s_(t,tend+.45,1.0)
    line(cv,P(f'M{x},{y-h-34} C{x-46},{y-h-96} {x+44},{y-h-150} {x-4},{y-h-216} C{x-34},{y-h-262} {x+22},{y-h-300} {x+6},{y-h-350}'),sm,CR,a*.65,5)
def star(x,y,r):
    p=skia.Path()
    for i in range(8):
        R=r if i%2==0 else r*.26;th=math.pi*i/4-math.pi/2;(p.moveTo if i==0 else p.lineTo)(x+R*math.cos(th),y+R*math.sin(th))
    p.close();return p
def moon(cv,t,x,y,r,a,t0,tend,stars):
    q=e(t,t0,.9);m=skia.Op(circ(x,y,r),circ(x+r*.52,y-r*.22,r*.86),skia.PathOp.kDifference_PathOp)
    with at(cv,0,(1-q)*50):fill(cv,m,GO,a*q);line(cv,circ(x,y,r+34),q,GO,a*.3,3)
    for i,(sx,sy,sr) in enumerate(stars):fill(cv,star(sx,sy,sr*e(t,t0+.12*i+.1,.6)),CR,a*(1-.85*s_(t,tend+i*.07,.6)))
def calendar(cv,t,x,y,w,txt,a,t0,cut=None,c=CR):
    h=w*1.08;q=e(t,t0,.6)
    def page():
        b=rr(-w/2,-h/2,w,h,14);fill(cv,b,DK,a*.55);fill(cv,b,c,a*.20);line(cv,b,q,c,a,6)
        line(cv,P(f'M{-w/2},{-h/2+w*.24} L{w/2},{-h/2+w*.24}'),q,c,a,5);
        for i in(-1,1):line(cv,P(f'M{i*w*.24},{-h/2-20} L{i*w*.24},{-h/2+22}'),q,c,a,8)
        g,ln=glyphs(txt,w*.40);cv.save();cv.translate(-ln/2,h*.13);fill(cv,g,c if cut else GO,a*q);cv.restore()
        for r in range(2):
            for k in range(5):fill(cv,circ((k-2)*w*.16,h*.27+r*w*.11,w*.018),c,a*.6*s_(t,t0+.2+.03*(k+5*r),.2))
    with at(cv,x,y):
        if cut is None or t<cut:page()
        else:
            k=e(t,cut,.55);fl=max(t-cut-.25,0)
            for sg in(-1,1):
                cl=skia.Path();m0,m1=34,-34
                cl.addPoly([skia.Point(-900,m0),skia.Point(900,m1),skia.Point(900,sg*900),skia.Point(-900,sg*900)],True)
                cv.save()
                if sg>0:cv.translate(20*k+16*fl,14*k+120*fl**2);cv.rotate(5*k+9*fl)
                else:cv.translate(-12*k,-12*k);cv.rotate(-2*k)
                cv.clipPath(cl,True);page();cv.restore()
            kq=e(t,cut-.05,.28);line(cv,P(f'M{-w*.85},{w*.113} L{w*.85},{-w*.113}'),kq,GO,a*(1-s_(t,cut+.35,.5)),7,0)
rs=np.random.RandomState(7)
def _crack(x,y,th,L,n,out,dep=0,t0=0):
    pts=[(x,y)];st=L/n
    for i in range(n):
        a=th+rs.uniform(-.75,.75);x+=st*math.cos(a);y+=st*math.sin(a);pts.append((x,y))
        if dep<2 and rs.rand()<(.5 if dep==0 else .25) and i>0:_crack(x,y,th+rs.choice([-1,1])*rs.uniform(.6,1.15),L*rs.uniform(.25,.45),max(3,n//3),out,dep+1,t0+(i+1)/n*(1-t0)*.8)
    out.append((pts,dep,t0))
CRK=[];_crack(330,-30,1.72,1050,15,CRK)
def crack(cv,t,a,t0):
    g=min(max((t-t0)/.55,0),1);g=1-(1-g)**2.4
    for pts,dep,d in CRK:
        q=min(max((g-d)/(1-d+1e-6),0),1);n=len(pts)-1;k=q*n
        if k<=0:continue
        v=[];w0=(17,10,6)[dep]
        for i in range(int(k)+2):
            if i>n:break
            x,y=pts[i]
            if i>k:f=k-int(k);x=pts[i-1][0]+(x-pts[i-1][0])*f;y=pts[i-1][1]+(y-pts[i-1][1])*f
            v.append((x,y))
        L=[];R=[]
        for i,(x,y) in enumerate(v):
            w=w0*(1-i/max(len(v)-1,1)*.95)*(.6+.4*q);L.append(skia.Point(x-w,y));R.append(skia.Point(x+w*.8,y+w*.15))
        p=skia.Path();p.addPoly(L+R[::-1],True);fill(cv,p,(5,4,4),a);e2=skia.Path();e2.addPoly(R,False);line(cv,e2,1,CR,a*.75,3.5)
def wavy(y,amp,ph,x0=-500,x1=1700):
    p=skia.Path();xs=np.arange(x0,x1,40);ys=y+amp*np.sin(xs*.0062+ph)+amp*.45*np.sin(xs*.0151+ph*2)
    p.moveTo(float(xs[0]),float(ys[0]))
    for a,b,c,d in zip(xs[:-1],ys[:-1],xs[1:],ys[1:]):p.quadTo(float(a),float(b),float((a+c)/2),float((b+d)/2))
    return p
def soil(cv,t,a,t0,t1,top,low):
    up=e(t,t0,1.15,2.6);dn=s_(t,t1,1.2);y=2000-(2000-top)*up+(low-top)*dn
    for i,(dy,c,al) in enumerate([(0,(58,36,24),.93),(120,(44,27,19),.95),(260,(31,19,14),.96)]):
        w=wavy(y+dy,20,i*1.7+.4);f=skia.Path(w);f.lineTo(1700,2600);f.lineTo(-500,2600);f.close();fill(cv,f,c,a*al);line(cv,w,1,GO if i==0 else CR,a*(.95 if i==0 else .35),6 if i==0 else 3.5)
    for i,(x,d,r) in enumerate([(40,70,15),(300,92,10),(215,185,19),(20,215,11),(360,215,14),(1010,80,14),(1060,200,18),(960,190,9)]):line(cv,ell(x,y+d,r*1.5,r),1,CR,a*.5,3.5)
    return y
def leaf(cv,x,y,L,ang,q,c,a,fillc=None,vein=1):
    with at(cv,x,y,max(q,.01),ang):
        p=P(f'M0,0 C{L*.25:.1f},{-L*.38:.1f} {L*.75:.1f},{-L*.36:.1f} {L},0 C{L*.72:.1f},{L*.22:.1f} {L*.28:.1f},{L*.22:.1f} 0,0 Z');fill(cv,p,fillc or c,a*(.9 if fillc else .25)*min(q*2,1));line(cv,p,1,c,a*min(q*2,1),5 if vein else 2)
        if vein:line(cv,P(f'M0,0 L{L*.7:.1f},{-L*.03:.1f}'),1,c if not fillc else DK,a*.6,3)
def sprout(cv,t,x,y,a,ts,tn,tree):
    """seed -> sprout -> tree, one growing thing"""
    fill(cv,ell(x,y,21,28),GO,a*s_(t,ts-1.1,.4)*(1-tree*.9))
    g=e(t,ts,1.0,2.4);H=470*g;k=1-tree
    if g>.01:
        line(cv,P(f'M{x},{y-20} C{x-34},{y-170} {x+36},{y-300} {x+4},{y-490}'),g,GO,a*(1-s_(tree,.5,.5)),9)
        for i,(d,ang,L) in enumerate([(.45,-28,120),(.58,208,120),(.78,-40,100),(.86,222,95)]):
            q=e(t,ts+d*.75+(.25 if i>1 else 0),.7);yy=y-20-470*d;leaf(cv,x+(8 if i%2==0 else -4),yy,L,ang,q*(1-tree*.35),GO,a*(1-s_(tree,.3,.5)),GO if i<2 else None)
        for sg,an in((1,-62),(-1,242)):leaf(cv,x+4,y-488,92,an,e(t,tn,.6),GO,a*(1-s_(tree,.3,.5)),GO)
def _branches():
    o=[];r=np.random.RandomState(4)
    def go(x,y,th,L,w,d,t0):
        x1=x+L*math.cos(th);y1=y+L*math.sin(th);b=r.uniform(-.16,.16)*L;o.append((x,y,x+L*.5*math.cos(th)-b*math.sin(th),y+L*.5*math.sin(th)+b*math.cos(th),x1,y1,w,d,t0))
        if d<5:
            for s in((-1,1) if d else (-1,0,1)):go(x1,y1,th+s*r.uniform(.34,.62)+(-math.pi/2-th)*.10,L*r.uniform(.68,.82)*(.74 if d==0 else 1),w*.66,d+1,t0+.14)
    go(0,0,-math.pi/2,330,30,0,0);return o
BR=_branches()
def tree(cv,t,x,y,g,a,sway):
    for (x0,y0,cx,cy,x1,y1,w,d,t0) in BR:
        q=s_(g,t0,.28);k=sway*(d*d)*1.5
        if q<=0:continue
        p=P(f'M{x0+x:.1f},{y0+y:.1f} Q{cx+x:.1f},{cy+y:.1f} {x1+x:.1f},{y1+y:.1f}') if False else skia.Path();sx=lambda yy:sway*((min(yy,0)/-700)**2)*60
        p.moveTo(x+x0+sx(y0),y+y0);p.quadTo(x+cx+sx(cy),y+cy,x+x1+sx(y1),y+y1);line(cv,p,q,CR,a,max(w*(.4+.6*q),3))
        if d>=4:
            an=math.degrees(math.atan2(y1-y0,x1-x0))+sway*14;lq=s_(g,t0+.22,.2);i=int(abs(x0*7+y0*3))
            leaf(cv,x+x1+sx(y1),y+y1,58,an,lq,GO if i%3 else CR,a,GO if i%3 else CR,0)
def wind(cv,t,a,t0,x,y):
    for i,(dy,L,d) in enumerate([(0,560,0),(86,430,.12),(-96,480,.22)]):
        p=P(f'M{x-120},{y+dy} C{x+L*.25},{y+dy-46} {x+L*.45},{y+dy+40} {x+L*.72},{y+dy-4} C{x+L*.98},{y+dy-52} {x+L*.90},{y+dy-120} {x+L*.76},{y+dy-96} C{x+L*.68},{y+dy-78} {x+L*.75},{y+dy-50} {x+L*.82},{y+dy-62}')
        q=e(t,t0+d,1.1,2);line(cv,p,q,CR,a*.9*(1-s_(t,t0+.75+d,.55)),6,s_(t,t0+.45+d,.8)*.9)
def bird(cv,x,y,k,fl,a,c=CR):
    u=26*fl
    with at(cv,x,y,k):
        b=P(f'M0,0 C-22,{-30-u:.1f} -58,{-40-u:.1f} -96,{-14-u*.4:.1f} C-62,{-22-u*.6:.1f} -28,{-8-u*.2:.1f} 0,16 C28,{-8-u*.2:.1f} 62,{-22-u*.6:.1f} 96,{-14-u*.4:.1f} C58,{-40-u:.1f} 22,{-30-u:.1f} 0,0 Z');fill(cv,b,c,a)
def birds(cv,t,a,t0,x,y,dirx=1):
    for i,(dx,dy,k,d) in enumerate([(0,0,.95,0),(-90,70,.7,.14),(70,110,.62,.26),(-10,180,.5,.36)]):
        p=e(t,t0+d,2.2,2);bird(cv,x+dx+dirx*p*150,y+dy+230*(1-p),k,math.sin((t-t0)*8.5+i*1.3),a*s_(t,t0+d,.3),GO if i==0 else CR)
def coins(cv,t,x,y,a,t0,tout):
    o=s_(t,tout,.55)
    for st,(dx,n) in enumerate([(-62,3),(62,5)]):
        for i in range(n):
            q=e(t,t0+.05*i+.10*st,.42);yy=y-i*34-(1-q)*120;dr=o*(40+26*i)*(1 if st else -1);al=a*min(q*1.6,1)*(1-o)
            X=x+dx+dr*.5;Y=yy+o*o*190
            b=skia.Path();b.addRect(skia.Rect.MakeLTRB(X-54,Y,X+54,Y+30));fill(cv,ell(X,Y+30,54,17),DK,al*.8);fill(cv,b,DK,al*.8);line(cv,P(f'M{X-54:.1f},{Y:.1f} L{X-54:.1f},{Y+30:.1f} C{X-50:.1f},{Y+52:.1f} {X+50:.1f},{Y+52:.1f} {X+54:.1f},{Y+30:.1f} L{X+54:.1f},{Y:.1f}'),1,GO,al,5);fill(cv,ell(X,Y,54,17),GO,al if i==n-1 else al*.35);line(cv,ell(X,Y,54,17),1,GO,al,5)
def dove(cv,t,x,y,k,a,t0):
    p=e(t,t0,1.5,2.4);f=math.sin((t-t0)*3.0)*.5*(1-.4*p);X=x-260*(1-p);Y=y+90*(1-p)+10*math.sin((t-t0)*1.9)
    with at(cv,X,Y,k,-6+4*f):
        al=a*s_(t,t0,.35)
        body=P('M132,-22 C120,-48 88,-54 66,-36 C36,-10 -6,6 -52,8 C-92,10 -132,26 -168,54 C-138,54 -120,58 -100,66 C-60,84 4,80 46,52 C84,26 104,4 116,-8 C124,-10 134,-14 150,-10 Z')
        cv.save();cv.translate(10,0);cv.scale(1,1+.20*f);w2=P('M10,0 C0,-66 30,-130 84,-176 C82,-122 72,-58 48,-14 Z');fill(cv,w2,(200,193,180),al);cv.restore()
        fill(cv,body,CR,al);cv.save();cv.translate(0,6);cv.scale(1,1+.26*f);fill(cv,P('M34,6 C18,-60 -40,-128 -118,-164 C-112,-142 -106,-128 -98,-116 C-112,-120 -122,-122 -134,-122 C-124,-102 -112,-88 -98,-76 C-110,-78 -120,-78 -130,-76 C-104,-38 -60,-4 -14,14 Z'),CR,al);cv.restore();fill(cv,circ(112,-30,4.5),DK,al)
        line(cv,P('M146,-10 C166,2 184,26 190,54'),e(t,t0+.4,.5),GO,al,5)
        for i,(lx,ly,an) in enumerate([(160,0,-20),(170,10,120),(182,28,0),(186,38,140),(190,54,70)]):leaf(cv,lx,ly,34,an,e(t,t0+.55+.06*i,.4),GO,al,GO)
HEART='M0,92 C-34,58 -112,14 -112,-48 C-112,-92 -80,-112 -52,-112 C-26,-112 -8,-96 0,-74 C8,-96 26,-112 52,-112 C80,-112 112,-92 112,-48 C112,14 34,58 0,92 Z'
def heart(cv,t,x,y,k,a,t0,th):
    q=e(t,t0,.8,2);b=sum(math.exp(-((t-c)/.10)**2) for c in(th+.10,th+.38,th+.95,th+1.23));K=k*(1+.07*b);f=e(t,th,.5)
    with at(cv,x,y,K):fill(cv,P(HEART),GO,a*.95*f);line(cv,P(HEART),q,CR if f<.5 else GO,a,8)
    for i in range(11):
        an=math.radians(-168+i*15.6);r0=k*158;r1=r0+k*(50 if i%2 else 78);p=skia.Path();p.moveTo(x+r0*math.cos(an),y+r0*math.sin(an));p.lineTo(x+r1*math.cos(an),y+r1*math.sin(an));line(cv,p,e(t,th+.05+.02*i,.45),CR,a,6)
def door(cv,t,x,y,w,h,a,t0,to):
    """arched doorway behind the speaker; two leaves swing away and let the light in"""
    q=e(t,t0,.8,2);o=e(t,to-.10,.95,2.8);r=w/2;yb=y+h
    arch=P(f'M{x-r},{yb} L{x-r},{y+r} C{x-r},{y+r*.448} {x-r*.552},{y} {x},{y} C{x+r*.552},{y} {x+r},{y+r*.448} {x+r},{y+r} L{x+r},{yb}')
    cv.save();cl=skia.Path(arch);cl.close();cv.clipPath(cl,True)
    fill(cv,cl,DK,a*.60*q)
    g=skia.GradientShader.MakeRadial(center=(x,y+h*.40),radius=h*.95,colors=[skia.Color(255,236,188),skia.Color(255,200,92),skia.Color(226,128,48)],positions=[0,.45,1])
    cv.drawPath(cl,skia.Paint(AntiAlias=True,Shader=g,Alphaf=float(a*o*.94)))
    for sg in(-1,1):
        c=1-.91*o;ww=r*c;X0=x+sg*r;X1=X0-sg*ww;pr=70*math.sin(o*math.radians(84))
        lf=skia.Path();lf.addPoly([skia.Point(X0,y-60),skia.Point(X1,y-60-pr),skia.Point(X1,yb+pr),skia.Point(X0,yb)],True);fill(cv,lf,(66,40,26),a*.97*q);line(cv,lf,1,CR,a*q*.9,5)
        for (u0,u1,v0,v1) in((.18,.82,.16,.42),(.18,.82,.50,.86)):
            p=skia.Path();f=lambda u,v:skia.Point(X0+(X1-X0)*u,(y-60-pr*u)+(yb+2*pr*u+60-y)*v);p.addPoly([f(u0,v0),f(u1,v0),f(u1,v1),f(u0,v1)],True);line(cv,p,q,CR,a*.6,4)
        fill(cv,circ(X0-sg*ww*.90,y+h*.46,9),GO,a*q)
    cv.restore();line(cv,arch,q,CR,a,11);ar2=P(f'M{x-r-34},{yb} L{x-r-34},{y+r} C{x-r-34},{y+r*.448-34} {x-r*.552-20},{y-34} {x},{y-34} C{x+r*.552+20},{y-34} {x+r+34},{y+r*.448-34} {x+r+34},{y+r} L{x+r+34},{yb}');line(cv,ar2,q,GO,a*.9,4)
def flower(cv,t,x,y,h,k,a,t0,tb,bend=0):
    g=e(t,t0,.8,2.2);tx,ty=x+bend,y-h
    line(cv,P(f'M{x},{y} C{x-bend*.4:.0f},{y-h*.4:.0f} {tx},{ty+h*.4:.0f} {tx},{ty}'),g,CR,a,6);leaf(cv,x+bend*.25,y-h*.38,70*k,-30 if bend>=0 else 210,e(t,t0+.3,.5),CR,a)
    b=e(t,tb,1.0,2.6)
    for ring,(n,L,w,c,al) in enumerate([(9,92,26,CR,.95),(7,62,20,GO,.95)]):
        for i in range(n):
            with at(cv,tx,ty,k*(.25+.75*b)*s_(t,tb-.25,.25),360/n*i+ring*20-40*(1-b)):
                p=P(f'M0,0 C{-w*1.3},{-L*.45} {-w*.7},{-L} 0,{-L} C{w*.7},{-L} {w*1.3},{-L*.45} 0,0 Z');fill(cv,p,c,a*al);line(cv,p,1,DK,a*.45,3)
    fill(cv,circ(tx,ty,15*k*b),CR,a)
def burst(cv,t,x,y,r,a,t0,c,y0):
    u=s_(t,t0-.32,.32);p=skia.Path();p.moveTo(x,y0);p.lineTo(x,y);line(cv,p,u,CR,a*(1-s_(t,t0-.02,.35)),4,max(u-.25,0))
    q=e(t,t0,1.15,3);f=1-s_(t,t0+1.0,.9)
    for i in range(20):
        th=2*math.pi*i/20+.08;L=r*(1 if i%2 else .68);g=26*q*q;p=skia.Path();p.moveTo(x,y);p.quadTo(x+L*.6*math.cos(th),y+L*.6*math.sin(th),x+L*math.cos(th),y+L*math.sin(th)+g)
        line(cv,p,q,c if i%2 else CR,a*f*(q>0),5,.28+.34*q);
        if q>.05:fill(cv,circ(x+L*q*math.cos(th),y+L*q*math.sin(th)+g*q,6 if i%2 else 4.5),c if i%2 else CR,a*f)
def hills(cv,t,a,t0,y):
    q=e(t,t0,1.2,2.4)
    for i,(dy,c,al,ph) in enumerate([(0,(74,48,32),.9,.9),(95,(50,31,22),.95,2.6),(200,(33,21,16),.97,4.4)]):
        w=wavy(y+dy+(1-q)*(500-60*i),34,ph);f=skia.Path(w);f.lineTo(1700,2600);f.lineTo(-500,2600);f.close();fill(cv,f,c,a*al);line(cv,w,1,GO if i==0 else CR,a*(.95 if i==0 else .4),6 if i==0 else 4)
# ------------------------------------------------------------------ score
def draw(cv,t):
    with pin(cv,t,2.2):
        a=win(t,.35,4.15,.4,.5)
        if a>0:sun(cv,t,548,470,335,e(t,.6,1.7,2.4),s_(t,2.74,1.0),a)
    with pin(cv,t,4.8,0):
        a=win(t,4.3,6.1,.15,.45)
        if a>0:clover(cv,t,925,330,a,4.55,5.15)
    with pin(cv,t,6.6,0):
        a=win(t,6.0,7.6,.2,.4)
        if a>0:barbell(cv,t,893,360,a,6.15,6.85)
    with pin(cv,t,8.8,0):
        a=win(t,7.95,10.15,.25,.5)
        if a>0:wings(cv,t,478,640,a,8.05,8.98)
    with pin(cv,t,10.8,0):
        a=win(t,10.4,12.3,.1,.5)
        if a>0:tears(cv,t,a,10.5,[(930,150,560,1,0),(108,210,640,.72,.22),(1020,120,400,.5,.42)])
    with pin(cv,t,13.2,0):
        a=win(t,11.7,16.2,.2,.45)
        if a>0:candle(cv,t,925,700,a,11.85,14.95)
    with pin(cv,t,14.2,0):
        a=win(t,13.3,16.2,.3,.5)
        if a>0:moon(cv,t,150,250,88,a,13.45,14.9,[(60,90,20),(262,110,15),(880,90,22),(1010,190,15),(60,430,16),(1000,40,13),(800,40,13)])
    with pin(cv,t,17.0,0):
        a=win(t,16.1,18.5,.15,.45)
        if a>0:calendar(cv,t,156,400,232,'2026',a,16.17,17.12)
    with pin(cv,t,19.2):
        cr=win(t,18.6,25.9,.05,1.4)
        if cr>0:crack(cv,t,cr,18.66)
    with pin(cv,t,26.0):
        a=win(t,20.4,29.4,.3,.5)
        if a>0:
            tr=s_(t,24.45,1.3);X,Y=150,930
            if tr>0:tree(cv,t,X,Y+40,tr*1.05,a,(.35*math.sin((t-26.3)*2.6)+.65)*win(t,26.4,28.6,.6,1.0))
            y=soil(cv,t,a,20.84,22.2,600,900)
            sprout(cv,t,X,Y,a,22.35,23.06,tr)
            wind(cv,t,a,26.45,10,420)
            birds(cv,t,a,27.95,250,120)
    with pin(cv,t,30.4,0):
        a=win(t,29.3,31.0,.2,.35)
        if a>0:calendar(cv,t,156,350,232,'2027',a,29.36)
    with pin(cv,t,31.5,0):
        a=win(t,30.9,32.5,.1,.3)
        if a>0:coins(cv,t,150,640,a,31.0,31.75)
    with pin(cv,t,33.2,0):
        a=win(t,32.6,34.9,.2,.45)
        if a>0:dove(cv,t,172,300,.76,a,32.68)
    with pin(cv,t,35.3,0):
        a=win(t,34.55,36.5,.15,.4)
        if a>0:heart(cv,t,905,360,1.0,a,34.64,35.33)
    with pin(cv,t,37.8):
        a=win(t,36.55,39.65,.2,.5)
        if a>0:door(cv,t,590,40,930,1900,a,36.63,37.07)
    with pin(cv,t,40.4):
        a=win(t,39.5,41.5,.15,.4)
        if a>0:
            for q in[(70,1000,520,1.0,39.6,40.25,40),(250,1000,740,1.25,39.7,40.13,-20),(20,1000,860,.8,39.8,40.4,30)]:flower(cv,t,q[0],q[1],q[2],q[3],a,q[4],q[5],q[6])
    with pin(cv,t,42.4):
        a=win(t,41.0,43.75,.1,.45)
        if a>0:burst(cv,t,160,270,230,a,41.42,GO,1000);burst(cv,t,965,210,190,a,41.80,CR,1000);burst(cv,t,120,620,170,a,42.15,GO,1100)
    with pin(cv,t,45.6):
        a=win(t,43.4,60,.35,.1)
        if a>0:
            sun(cv,t,590,470,350,e(t,43.64,1.9,2.4),s_(t,45.75,1.5),a,big=1.25);hills(cv,t,a,44.2,760);birds(cv,t,a,45.0,90,300)
def grade(t):
    """-> wall exposure, wall tint, speaker exposure, speaker tint"""
    n=s_(t,13.2,.9)*(1-s_(t,15.95,.5));ov=s_(t,14.9,.8)*(1-s_(t,15.95,.5));b=s_(t,20.9,.9)*(1-s_(t,22.2,.9));d=s_(t,37.1,1.2)*(1-s_(t,39.2,.5));su=s_(t,43.8,1.6)
    ex=.49-.17*n-.05*ov-.08*b+.05*d+.04*su
    wt=np.array([1.02,.97,.90])*(1-n)+np.array([.66,.82,1.18])*n
    sx=.97-.22*n-.08*ov-.10*b+.05*d+.03*su;st=np.array([1,.99,.965])*(1-n)+np.array([.88,.96,1.08])*n+np.array([.03,.0,-.04])*(d+.6*su)
    return ex,wt,sx,st

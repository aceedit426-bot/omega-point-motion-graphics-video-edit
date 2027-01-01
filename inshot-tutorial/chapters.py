from engine import *
BEATS=[11.2,11.87,12.5,12.87,13.2,13.97,14.7,15.3,15.97]; END=16.7
SRC=['tackle','psg','barca','barcabw','barca','mask','brazil','gym','gym']
GREY,DIM=0xFFB4B4BE,0xFF8A8A95
CUTS=[(a,b,s) for a,b,s in zip(BEATS,BEATS[1:]+[END],SRC)]
def bar(c,y,reveal=99,bar_on=1.):  # POV banner inside the preview; y=offset, 0 = in place
    s="POV: I'M A NEW EDITOR"[:int(reveal)]
    if bar_on>0: c.drawRect(skia.Rect.MakeXYWH(PX,PY+y,PW,96),P(0xFFEFECEC,bar_on))
    if s: text(c,s,PX+PW/2,PY+y+62,36,0xFF1D1B3A if bar_on>.5 else WHITE)
def name(c,s,y,sz):
    f=font(sz); c.drawString(s,540-f.measureText(s)/2,y+2,f,P(0xFF000000,.9,sz*.16,4)); text(c,s,540,y,sz)
TX=lambda n,tools=MAIN:(toolx(n,tools),TOOLY)
def tap(t,n,tools=MAIN): return (t,*TX(n,tools),'tap')
def drag(t0,x0,y0,t1,x1,y1): return [(t0,x0,y0,'down'),(t1,x1,y1,'up')]
def sdrag(t0,v0,t1,v1): return drag(t0,lerp(SX0,SX1,v0),SY,t1,lerp(SX0,SX1,v1),SY)
# ============ 1
def ch1():
    k=dict(tag='MY FINAL EDIT',cap='How I made this in InShot',size=(855,1140),y=392); a=clip(10.5,16.7,**k); b=clip(18.4333,22.2334,**k); a.capsize=b.capsize=68; return [a,b]
# ============ 2
def ch2():
    def d(c,t):
        def row(y,t0,label,n,f,w,gap,ic):
            a=ramp(t,t0,t0+.35)
            if a<=0: return
            text(c,label,540,y,54,a=a); x0=540-(n*w+(n-1)*gap)/2
            for k in range(n):
                q=ramp(t,t0+.15+k*.12,t0+.5+k*.12)
                if q>0: h=w*4//3; img(c,f(k,w,h),x0+k*(w+gap),y+30+40*(1-q),16,a=q); box(c,x0+k*(w+gap),y+30+40*(1-q),w,h,16,RED,q,4)
        row(350,.2,'2 video clips',2,lambda k,w,h:intro(150,w,h) if k==0 else match(303,w,h),330,40,'') if t<4.6 else None
        if t>=4.6: 
            a=ramp(t,4.6,4.9); text(c,'About 6 photos',540,350,54,a=a); S=['tackle','psg','barca','mask','brazil','gym']
            for k,s in enumerate(S):
                q=ramp(t,4.7+k*.15,5.05+k*.15)
                if q>0: w,h=250,333; x=145+(k%3)*270; y=390+(k//3)*355+40*(1-q); img(c,still(s,w,h),x,y,16,a=q); box(c,x,y,w,h,16,RED,q,4)
        if t<4.6:
            a=ramp(t,1,1.4); 
            for k,s in enumerate(('Close-up','Match')): text(c,s,355+k*370,880,40,GREY,a)
        a=ramp(t,8,8.4)
        if a>0:
            text(c,'1 song with a hard drop',540,1210,54,a=a); box(c,120,1260,840,150,24,0xFF2A1218,a); w=wave(); xe=ramp(t,8.1,9.6)*800
            for k in range(int(xe/10)): hh=5+58*w[int(480+k*6)]; line(c,145+k*10,1335-hh,145+k*10,1335+hh,RED,5,a)
    return [Scene(12.4,d)]
# ============ 3
def ch3():
    def start(c,t):
        phone(c); q=ramp(t,3.0,3.3); box(c,150,560,780,360,40,0xFF2B2B35); c.drawCircle(540,740,82,P(RED)); icon(c,'plus',540,740,s=1.7)
        for k in range(3): box(c,150+k*270,980,240,240,30,0xFF22222A); 
        icon(c,'canvas',270,1100,0xFF6A6A75,1.6); icon(c,'music',540,1100,0xFF6A6A75,1.6); icon(c,'effect',810,1100,0xFF6A6A75,1.6)
        text(c,'Illustration - your InShot',540,1380,42,0xFFD6D6DE,w='Bold'); text(c,'screen may look different',540,1434,42,0xFFD6D6DE,w='Bold')
    a=Scene(6.4,start,'Start a new video',[(3.4,540,740,'tap')])
    items=[lambda:intro(150,270,270),lambda:match(303,270,270)]+[(lambda s=s:still(s,270,360)[40:310].copy()) for s in ('tackle','psg','barca','mask','brazil','gym')]
    pos=lambda k:(118+(k%3)*286,500+(k//3)*286)
    def pick(c,t):
        phone(c)
        for k,f in enumerate(items):
            x,y=pos(k); img(c,f(),x,y,14); tt=.9+k*.55
            if t>tt: q=ramp(t,tt,tt+.15); box(c,x,y,270,270,14,RED,q,8); c.drawCircle(x+228,y+42,26*q,P(RED)); icon(c,'check',x+228,y+42,s=.9*q)
        x,y=pos(8); box(c,x,y,270,270,14,0xFF22222A)
        box(c,390,1400,300,100,50,RED if t>.9 else 0xFF3A3A44); icon(c,'check',540,1450,s=1.5)
    b=Scene(6.2,pick,'Pick both clips, then your photos',[(.9+k*.55,pos(k)[0]+135,pos(k)[1]+150,'tap') for k in range(8)]+[(5.5,540,1450,'tap')])
    tl=dict(win=(0,16),clips=[(0,8.9,'intro'),(8.9,11.2,'match')]+[(11.2+i*.8,12+i*.8,s) for i,s in enumerate(('tackle','psg','barca','mask','brazil','gym'))],play=1)
    R=[('9:16',300,54,96),('1:1',540,84,84),('3:4',780,75,100)]
    def sh(c,t):
        if t<1.2: return
        panel(c)
        for i,(l,x,w,h) in enumerate(R): on=(i==2 and t>=2.9) or (i==0 and t<2.9); box(c,x-w/2,1320-h/2,w,h,8,RED if on else 0xFF777783,1,6); text(c,l,x,1440,40,WHITE if on else GREY)
    def pv(t):
        q=ramp(t,2.9,3.4); g=np.zeros((PH,PW,3),np.uint8); w=int(lerp(405,PW,q)); im=intro(120); ih=int(lerp(540,PH,q)); iw=w
        s=cv2.resize(im,(iw,iw*4//3)); y=(PH-s.shape[0])//2; g[:]=(18,18,22) if q<1 else 0; x=(PW-iw)//2; g[:,x:x+iw]=0; g[y:y+s.shape[0],x:x+iw]=s; return g
    e=ed(5.6,'Open Canvas and choose 3:4',pv,tl,act=[(.9,'canvas')],fing=[tap(.9,'canvas'),(2.9,780,1320,'tap')],sheet=sh)
    return [a,b,e]
# ============ 4
def base(win,**k): return dict(win=win,**k)
def ch4():
    C=[(0,8.9,'intro'),(8.9,11.2,'match'),(11.2,16.7,'tackle')]
    a=ed(4.6,'Tap Music and add your song',lambda t:intro(40),lambda t:base((0,17),clips=C,music=ramp(t,1.5,2.5),play=.6),act=[(1.3,'music')],fing=[tap(1.3,'music')])
    w=(8,15); ph=lambda t:lerp(9.0,11.2,ramp(t,1,3.8)); C=[(0,8.9,'intro'),(8.9,11.2,'match'),(11.2,16.7,'tackle')]
    def pv(t): x=ph(t); return match(282+(x-9)*13) if x<11.17 else still('tackle')
    def glow(c,t):
        a=ramp(t,3.8,4.1)
        if a>0: x=tlx(w,11.2); c.drawCircle(x,1361,30+6*math.sin(t*9),P(RED,a,6))
    b=ed(6,'Scrub to the drop: the first hard hit',pv,lambda t:base(w,clips=C,music=1,play=ph(t)),fing=drag(1,tlx(w,9),1361,3.8,tlx(w,11.2),1361),extra=glow)
    w2=(10.8,16.9); T=[1.0+i*.72 for i in range(9)]
    def pl(t):
        x=10.9
        for b_,tt in zip(BEATS,T): x=lerp(x,b_,ramp(t,tt-.5,tt-.1))
        return x
    d=ed(8.2,'Tap a marker on every beat',lambda t:still(SRC[max(0,sum(t>=x-.1 for x in T)-1)]) if t>=T[0]-.1 else match(311),lambda t:base(w2,clips=[(0,11.2,'match'),(11.2,17,'tackle')],music=1,play=pl(t),beats=[(b_,t-tt) for b_,tt in zip(BEATS,T) if t>=tt]),fing=[(tt,tlx(w2,b_),1361,'tap') for b_,tt in zip(BEATS,T)])
    e=ed(5.5,'Every marker is a future cut',lambda t:real(335+round(t*30)),lambda t:base(w2,clips=[(0,11.2,'match')]+CUTS,music=1,play=min(16.67,11.1667+t),beats=[(b_,11.1667+t-b_ if 11.1667+t>=b_ else 9) for b_ in BEATS]),audio=[(0,11.1667,5.5)])
    return [a,b,d,e]
# ============ 5
def ch5():
    K=lambda t:[ramp(t,3.7+j*1.0,4.4+j*1.0)*v for j,v in enumerate((.75,.95,.9))]
    def sh(c,t):
        if t<2: return
        k=K(t); curve(c,[.15,k[0]+.15*(1-k[0]),k[1],k[2],.85*k[2]])
    def pv(t):  # fast before the curve, slow after
        if t<5: return intro(110+(t*75)%100)
        s=sum(K(t))/2.6; return intro(150+ (t-5)*lerp(60,22,s)*.8)
    P0=curvepts([.15,.15,0,0,0]); P1=curvepts([0,.75*.85+.15,.95,.9,0]); f=[tap(1.2,'speed')]
    for j in range(3): f+=drag(3.7+j,P0[j+1][0],P0[j+1][1],4.4+j,P1[j+1][0],P1[j+1][1])
    tl=base((0,11.2),clips=[(0,8.9,'intro','s'),(8.9,11.2,'match')],music=1,play=4)
    a=ed(7.9,[(0,'Open Speed, then Curve'),(3.2,'Drag the points down to slow it')],pv,tl,act=[(1.2,'speed')],fing=f,sheet=sh)
    w=(5,11.2)
    b=ed(5.2,'Fade the close-up to black at 8.5s',lambda t:black(intro(225+min(t,4)*9),ramp(t,2.6,4.0) ),lambda t:base(w,clips=[(0,8.9,'intro','s'+('o' if t>1.9 else '')),(8.9,11.2,'match')],music=1,play=lerp(8,8.9,ramp(t,2.6,4))),fing=drag(1.2,tlx(w,8.85),1284,1.9,tlx(w,7.8),1284))
    c=ed(4.8,'Then fade in the match clip',lambda t:black(match(284+max(0,t-2.2)*14),1-ramp(t,2.3,3.5)),lambda t:base(w,clips=[(0,8.9,'intro','o'),(8.9,11.2,'match','s'+('i' if t>1.7 else ''))],music=1,play=lerp(8.9,10.4,clamp((t-2.2)/2.4))),fing=drag(1.0,tlx(w,8.95),1284,1.7,tlx(w,10.0),1284))
    return [clip(6.6,9.7),clip(8.3,9.4,.25),a,b,c,clip(6.6,9.7,tag='RESULT')]
# ============ 6
def ch6():
    S=14; w=(0,3)
    ov=lambda c,t:bar(c,0,(t-1.3)*S if t>1.3 else 0,ramp(t,3.4,3.7))
    a=ed(5.6,[(0,'Add Text at the top'),(2.55,'Put a white bar behind it')],lambda t:intro(40+t*4),lambda t:base(w,clips=[(0,8.9,'intro')],over=[(0,8,0xFFB9B9C6)] if t>1.2 else [],play=.9),act=[(1.0,'text'),(2.5,None)],fing=[tap(1.0,'text'),(3.4,540,500,'tap')],ov=ov)
    # down
    def yb(t):
        if t<1.6: return -100*ramp(t,.8,1.5)
        if t<3.4: return -100
        if t<4.9: return -100*(1-ramp(t,3.4,4.0))
        return -100*(1-ramp((t-4.9)%1.5,.1,.7))
    def pl(t): return 0.05 if t<2.3 else lerp(.05,.6,ramp(t,2.4,3.1)) if t<4.9 else lerp(.05,.6,clamp(((t-4.9)%1.5-.1)/.6))
    b=ed(7.3,[(0,'Start above, add a Keyframe'),(3.3,'Bring it down, Keyframe again')],lambda t:intro(40),lambda t:base(w,clips=[(0,8.9,'intro')],over=[(0,8,0xFFB9B9C6)],play=pl(t),keys=([(.05,'o')] if t>2.1 else [])+([(.6,'o')] if t>4.6 else [])),tools=EDITT,act=[(2.1,'keyframe'),(2.8,None),(4.6,'keyframe')],fing=drag(.8,540,500,1.5,540,452)+[tap(2.1,'keyframe',EDITT)]+drag(3.4,540,452,4.0,540,500)+[tap(4.6,'keyframe',EDITT)],ov=lambda c,t:bar(c,yb(t)))
    w2=(8.9,11.4); yu=lambda t:0 if t<1.9 else -100*ramp(t,1.9,2.5) if t<3.2 else -100*ramp((t-3.2)%1.3,.1,.9)
    d=ed(4.6,'Reverse it from 9.7s',lambda t:match(290),lambda t:base(w2,clips=[(8.9,11.2,'match')],over=[(0,10.8,0xFFB9B9C6)],play=9.7 if t<1.5 else 10.7 if t<3.2 else lerp(9.7,10.7,clamp(((t-3.2)%1.3-.1)/.8)),keys=([(9.7,'o')] if t>.9 else [])+([(10.7,'o')] if t>3 else [])),tools=EDITT,act=[(.9,'keyframe'),(1.5,None),(3.0,'keyframe')],fing=[tap(.9,'keyframe',EDITT)]+drag(1.9,540,500,2.5,540,452)+[tap(3.0,'keyframe',EDITT)],ov=lambda c,t:bar(c,yu(t)))
    return [clip(0,1.5),clip(9.6,11.0),clip(9.8,10.6,.25),a,b,d,clip(9.6,11.0,tag='RESULT')]
# ============ 7
def dropfx(x,tn=.8,sw=1):  # x = edit time 10.3..11.7
    if x<11.15: g=match(300+(x-10.3)*14); q=ramp(x,10.5,11.1)*tn; g=tint(g,q); return black(swirl(g,sw*5*ramp(x,10.75,11.15)),.35*ramp(x,10.95,11.13)*sw)
    g=still('tackle'); return black(swirl(tint(g,.75*(1-ramp(x,11.3,11.7))*tn),-sw*5*(1-ramp(x,11.17,11.5))),.25*(1-ramp(x,11.17,11.3))*sw)
def ch7():
    w=(9.6,12.2); C=[(8.9,11.2,'match'),(11.2,12.6,'tackle')]
    tl=lambda x,ov:base(w,clips=C,music=1,beats=[11.2],play=x,over=ov)
    O1=(10.5,11.7,0xFFC0202E); O2=(10.75,11.5,0xFF7A3CC8)
    def s1(c,t):
        if t>1.9: slider(c,.8*ramp(t,2.5,3.9),f'{round(80*ramp(t,2.5,3.9))}%',ic='adjust')
    a=ed(5.2,'Add a red tint from 10.5s',lambda t:tint(match(308),.8*ramp(t,2.5,3.9)),lambda t:tl(10.8,[O1] if t>1.2 else []),act=[(1.1,'effect')],fing=[tap(1.1,'effect')]+sdrag(2.5,0,3.9,.8),sheet=s1)
    def s2(c,t):
        if t>1.9: slider(c,ramp(t,2.5,3.9),f'{round(100*ramp(t,2.5,3.9))}%',ic='rotate')
    b=ed(5.2,'Add a swirl effect and turn it up',lambda t:swirl(tint(match(311),.7),5*ramp(t,2.5,3.9)),lambda t:tl(10.95,[O1]+([O2] if t>1.2 else [])),act=[(1.1,'effect')],fing=[tap(1.1,'effect')]+sdrag(2.5,0,3.9,1),sheet=s2)
    X=lambda t:10.3+((t*.4)%1.5)
    d=ed(3.8,'Both peak on the drop: 11.2s',lambda t:dropfx(X(t)),lambda t:tl(X(t),[O1,O2]))
    return [clip(10.1,11.8),clip(10.7,11.6,.25),a,b,d,clip(10.1,11.8,tag='RESULT')]
# ============ 8
def snap(x):  # rebuilt playback of the cuts
    for a,b,s in CUTS:
        if x<b: return zoom(still(s),1+.18*(1-ramp(x,a,a+.2)))
    return still('gym')
def ch8():
    w=(10.8,16.9); T=[1.0+i*.72 for i in range(9)]; C0=[(8.9,11.2,'match')]
    tlc=lambda t:base(w,clips=C0+[(a,b,s,'',-260*(1-ramp(t,tt-.15,tt+.15))) for (a,b,s),tt in zip(CUTS,T) if t>tt-.15],music=1,beats=BEATS,play=BEATS[max(0,sum(t>=x for x in T)-1)])
    f=[]
    for (a_,b_,s),tt in zip(CUTS,T): f.append((tt+.1,(tlx(w,a_)+tlx(w,min(b_,16.6)))/2,1284,'tap'))
    a=ed(7.6,'Put a photo on every marker',lambda t:still(SRC[max(0,sum(t>=x for x in T)-1)]) if t>T[0] else match(311),tlc,act=[],fing=f)
    w2=(10.9,13.4); q=lambda t:lerp(12.25,11.87,ramp(t,1.4,2.3)); q2=lambda t:lerp(12.8,12.5,ramp(t,3.0,3.8))
    def tl2(t):
        o1=q(t)-11.87; o2=q2(t)-12.5
        return base(w2,clips=C0+[(11.2,q(t),'tackle','s' if t<2.6 else ''),(11.87+o1,12.5+o1+o2,'psg','s' if t>=2.6 else ''),(12.5+o1+o2,13.0+o1+o2,'barca')],music=1,beats=BEATS,play=q(t)if t<2.6 else q2(t))
    b=ed(4.5,'Trim each photo to the next marker',lambda t:still('tackle') if t<2.6 else still('psg'),tl2,fing=drag(1.4,tlx(w2,12.25),1284,2.3,tlx(w2,11.87),1284)+drag(3.0,tlx(w2,12.8),1284,3.8,tlx(w2,12.5),1284))
    X=lambda t:11.1+(t*.8)%5.6
    d=ed(4.0,'Every cut now lands on a beat',lambda t:snap(X(t)) if X(t)>=11.2 else match(311),lambda t:base(w,clips=C0+CUTS,music=1,beats=[(x,X(t)-x if X(t)>=x else 9) for x in BEATS],play=X(t)))
    return [clip(11.1,14.2),clip(12.35,13.35,.25),a,b,d,clip(11.1,14.2,tag='RESULT')]
# ============ 9
def ch9():
    w=(11.7,12.7); C=[(11.2,11.87,'tackle'),(11.87,12.5,'psg','s'),(12.5,13.2,'barca')]
    def z(t): return lerp(1,1.3,ramp(t,2.7,3.7))
    def lab(s): return lambda c,t:(box(c,PX+PW-172,PY+16,156,64,32,RED),text(c,s(t),PX+PW-94,PY+62,40))
    L=lambda f:(lambda t:f'{round(f(t)*100)}%')
    a=ed(5.6,[(0,'Keyframe on the cut'),(2.6,'Pinch the photo to 130%')],lambda t:zoom(still('psg'),z(t)),lambda t:base(w,clips=C,music=1,beats=BEATS,play=11.88,keys=[(11.88,'c')] if t>1.2 else []),tools=EDITT,act=[(1.2,'keyframe')],fing=[tap(1.2,'keyframe',EDITT)]+drag(2.7,560,830,3.7,700,640),extra=lambda c,t:lab(L(z))(c,t) if t>=2.6 else None)
    z2=lambda t:lerp(1.3,1,ramp(t,2.6,3.5))
    b=ed(6.0,'Move 0.2s later, scale back to 100%',lambda t:zoom(still('psg'),z2(t)),lambda t:base(w,clips=C,music=1,beats=BEATS,play=lerp(11.88,12.08,ramp(t,1,1.8)),keys=[(11.88,'c')]+([(12.08,'c')] if t>2.6 else [])),tools=EDITT,fing=drag(1,tlx(w,11.88),1200,1.8,tlx(w,12.08),1200)+drag(2.6,700,640,3.5,560,830),extra=lambda c,t:lab(L(z2))(c,t))
    zz=lambda t:lerp(1.3,1,ramp((t%1.25),.3,.3+.2*(1 if t<2.5 else 3)))
    d=ed(2.5,'Play: it snaps into place',lambda t:zoom(still('psg'),zz(t)),lambda t:base(w,clips=C,music=1,beats=BEATS,play=11.88+clamp((t%1.25-.3)/.2*(1 if t<2.5 else 1/3))*.2,keys=[(11.88,'c'),(12.08,'c')]),tools=EDITT)
    w3=(13.1,14.1); zi=lambda t:lerp(1,1.3,ramp(t%1.3,.3,.7))
    e=ed(3.9,'Swap the two values to zoom in',lambda t:zoom(still('barca'),zi(t)),lambda t:base(w3,clips=[(13.2,13.97,'barca','s'),(13.97,14.7,'mask')],music=1,beats=BEATS,play=13.22+clamp((t%1.3-.3)/.4)*.2,keys=[(13.22,'c'),(13.42,'c')]),tools=EDITT)
    return [clip(11.6,13.0),clip(11.8333,12.1333,.25),clip(13.2,13.6,.25),a,b,d,e,clip(11.6,13.0,tag='RESULT')]
# ============ 10
def ch10():
    w=(11.7,12.7); N=[(11.2,11.87,'tackle'),(12.5,13.2,'barca')]; HB=[11.87,12.17,12.5]
    a=ed(4.3,'Tap Split on the beat, mid-photo',lambda t:still('psg'),lambda t:base(w,clips=N+([(11.87,12.5,'psg','s')] if t<2.4 else [(11.87,12.17-.008,'psg'),(12.17+.008,12.5,'psg','s')]),music=1,beats=HB,play=lerp(11.95,12.17,ramp(t,.7,1.5))),tools=EDITT,act=[(2.4,'split')],fing=drag(.7,tlx(w,11.95),1200,1.5,tlx(w,12.17),1200)+[tap(2.4,'split',EDITT)])
    fl=lambda fx:base(w,clips=N+[(11.87,12.17,'psg'),(12.17,12.5,'psg','s'+fx)],music=1,beats=HB,play=12.2)
    def pf(t):
        q=ramp(t,2.9,3.4); k=math.cos(q*math.pi); g=still('psg'); g=g if k>=0 else g[:,::-1]; ww=max(2,int(PW*abs(k))); o=np.zeros_like(g); x=(PW-ww)//2; o[:,x:x+ww]=cv2.resize(g,(ww,PH)); return o
    def s1(c,t):
        if 1.9<t<4.6: panel(c); box(c,300,1290,200,160,24,0xFF2B2B35); icon(c,'rotate',400,1370,GREY,1.8); box(c,580,1290,200,160,24,RED if t>2.9 else 0xFF2B2B35); poly(c,[(664,1335),(664,1405),(614,1405)],WHITE,1,5); poly(c,[(696,1335),(696,1405),(746,1405)],WHITE); line(c,680,1320,680,1420,WHITE,3)
    b=ed(5.6,'Open Rotate, then flip the second half',pf,lambda t:fl('f' if t>3.2 else ''),act=[(1.3,'rotate')],fing=[tap(1.3,'rotate'),(2.9,680,1370,'tap')],sheet=s1)
    sv=lambda t:1-ramp(t,2.9,4.1)
    def s2(c,t):
        if t>1.9: slider(c,.5*sv(t),f'{round(100*sv(t))-0}',ic='adjust')
    d=ed(5.3,'Open Adjust, drag Saturation to zero',lambda t:sat(still('psg')[:,::-1],sv(t),.18*(1-sv(t))),lambda t:fl('f'),act=[(1.3,'adjust')],fing=[tap(1.3,'adjust')]+sdrag(2.9,.5,4.1,0),sheet=s2)
    X=lambda t:11.87+(t*.42)%.63
    e=ed(3.0,'Color, then flipped black and white',lambda t:still('psg') if X(t)<12.17 else sat(still('psg')[:,::-1],0,.18),lambda t:dict(fl('fb'),play=X(t)))
    return [clip(11.8,13.1),clip(12.0,12.4333,.25),clip(14.8667,15.1667,.25),a,b,d,e,clip(11.8,13.1,tag='RESULT')]
# ============ 11
def ch11():
    w=(12.3,13.4); C=[(11.87,12.5,'psg'),(12.5,12.87,'barca'),(12.87,13.2,'barcabw'),(13.2,13.97,'barca')]; w=(12.35,13.05)
    tl=lambda o,x,k=():base(w,clips=C,music=1,beats=BEATS,play=x,over=o,keys=k); O=lambda e=12.87:[(12.5,e,0xFF2D6CDF,'barca')]
    a=ed(4.8,'Duplicate the photo as a PIP layer',lambda t:still('barca'),lambda t:tl(O() if t>2.9 else [],12.55),tools=EDITT,act=[(1.3,'duplicate'),(2.2,None),(2.9,'pip')],fing=[tap(1.3,'duplicate',EDITT),tap(2.9,'pip',EDITT)])
    s=lambda t:lerp(1,1.25,ramp(t,1.2,2.3))
    def frm(k): 
        def f(c,t):
            z=k(t); c.save(); c.clipRect(skia.Rect.MakeXYWH(PX-60,PY-10,PW+120,PH+30)); ww,hh=PW*z*.86,PH*z*.86; box(c,540-ww/2,PY+PH/2-hh/2,ww,hh,4,0xFF4D8DFF,1,5); [c.drawCircle(540+a_*ww/2,PY+PH/2+b_*hh/2,13,P(WHITE)) for a_ in (-1,1) for b_ in (-1,1)]; c.restore()
        return f
    b=ed(4.4,'Scale the copy up a little',lambda t:zoom(still('barca'),s(t)),lambda t:tl(O(),12.55),tools=EDITT,fing=drag(1.2,660,920,2.3,750,1030),extra=frm(s))
    o=lambda t:lerp(1,.4,ramp(t,1.7,2.9))
    d=ed(4.6,'Lower the copy to 40% opacity',lambda t:ghost(still('barca'),1.25,o(t),26),lambda t:tl(O(),12.55),sheet=lambda c,t:slider(c,o(t),f'{round(o(t)*100)}%') if t>.7 else None,fing=sdrag(1.7,1,2.9,.4))
    q=lambda t:.4*(1-ramp(t,2.6,3.5)) if t<4 else .4*(1-clamp(((t-4)%1.2-.15)/.75))
    e=ed(5.3,'Keyframe the opacity down to zero',lambda t:ghost(still('barca'),lerp(1,1.25,q(t)/.4*.5+.5),q(t),26*q(t)/.4),lambda t:tl(O(12.8),lerp(12.52,12.76,ramp(t,1.5,2.2)) if t<4 else lerp(12.52,12.76,clamp(((t-4)%1.2-.15)/.75)),([(12.52,'o')] if t>.9 else [])+([(12.76,'o')] if t>2.6 else [])),tools=EDITT,act=[(.9,'keyframe'),(1.5,None),(2.6,'keyframe')],fing=[tap(.9,'keyframe',EDITT),tap(2.6,'keyframe',EDITT)])
    return [clip(12.2,13.6),clip(12.5667,12.8667,.25),clip(15.4333,15.6667,.25),a,b,d,e,clip(12.2,13.6,tag='RESULT')]
# ============ 12
def ch12():
    w=(15.2,16.2); C=[(14.7,15.3,'brazil'),(15.3,15.67,'gym'),(15.67,15.97,'gym','bf'),(15.97,16.7,'gym')]; bt=[15.3,15.67,15.97]
    e0=lambda t:lerp(16.0,15.737,ramp(t,3.5,4.5))
    a=ed(6.6,[(0,'White layer on the beat'),(3.2,'Trim it to just 2 frames')],lambda t:white(still('gym'),ramp(t,1.3,1.5)),lambda t:base(w,clips=C,music=1,beats=bt,play=15.69,over=[(15.67,e0(t),0xFFFFFFFF)] if t>1.3 else []),act=[(1.3,'pip')],fing=[tap(1.3,'pip')]+drag(3.5,tlx(w,16.0),1209,4.5,tlx(w,15.737),1209))
    w2=(13.9,14.9); C2=[(13.2,13.97,'barca'),(13.97,14.4,'mask'),(14.4,14.5,'mask'),(14.5,14.7,'mask'),(14.7,15.3,'brazil')]
    b=ed(5.6,'Invert the colors for 2-3 frames',lambda t:mix(still('mask'),neg(still('mask')),ramp(t,2.0,2.3)),lambda t:base(w2,clips=C2[:2]+[(14.4,14.5,'mask','s'+('n' if t>2 else ''))]+C2[3:],music=1,beats=[13.97,14.4,14.7],play=14.45),act=[(2.0,'effect')],fing=[(1.0,tlx(w2,14.45),1284,'tap'),tap(2.0,'effect')])
    X=lambda t:lerp(14.1,14.7,((t*.2)%.6)/.6)
    def pv(t):
        x=X(t); g=still('mask'); return neg(g) if 14.4<=x<14.5 else g
    d=ed(3.4,'Blink and you miss it',pv,lambda t:base(w2,clips=C2[:2]+[(14.4,14.5,'mask','n')]+C2[3:],music=1,beats=[13.97,14.4,14.7],play=X(t)))
    return [clip(11.4,12.7),clip(15.4,16.5),clip(11.6333,11.7667,.25),clip(14.3333,14.5667,.25),clip(15.6333,15.7667,.25),a,b,d,clip(15.4,16.5,tag='RESULT')]
# ============ 13
def btrans(a,b,q,ang=0):  # directional blur transition
    k=1-abs(2*q-1); return mblur(mix(zoom(a,1+.15*q),zoom(b,1.15-.15*q),ramp(q,.35,.65)),4+110*k,ang)
def spin(q): # q 0..1, settle from spinning tiles to the clean photo
    k=(1-ramp(q,0,1)); return mblur(tiles(still('mask'),-150*k*k,lerp(1,.26,k**.8),min(1,k*2)),40*k*k,45)
def ch13():
    w=(14.2,15.2); C=[(13.97,14.7,'mask'),(14.7,15.3,'brazil')]; bt=[13.97,14.7]
    f=lambda t:btrans(still('mask'),still('brazil'),clamp((t-3.0)/1.4) if t>1.6 else 0,35)
    a=ed(5.1,'Tap between two clips, add a blur',f,lambda t:base(w,clips=C,music=1,beats=bt,gaps=[14.7],play=lerp(14.55,14.85,clamp((t-3.0)/1.4))),fing=[(1.6,tlx(w,14.7),1284,'tap')])
    v=lambda t:lerp(.8,.2,ramp(t,1.4,2.7))
    def pb(t):
        T_=max(.2,v(t)); return btrans(still('mask'),still('brazil'),clamp(((t%1.1)-.15)/T_),35)
    b=ed(4.9,'Keep it short: 0.2 to 0.3 seconds',pb,lambda t:base(w,clips=C),sheet=lambda c,t:slider(c,v(t),f'{v(t):.1f}s'),fing=sdrag(1.4,.8,2.7,.2))
    w2=(13.4,14.7); C2=[(13.2,13.97,'barca'),(13.97,14.7,'mask','s')]; O=[(13.97,14.37,0xFFC648C8)]
    def ps(t):
        if t<1.2: return still('mask')
        if t<2.6: return tiles(still('mask'),0,lerp(1,.3,ramp(t,1.2,1.9)),ramp(t,1.2,1.9))
        return tiles(still('mask'),-180*ramp(t,2.6,4.2),.3,1)
    d=ed(5.8,[(0,'Add mirror tiles'),(2.6,'Spin them back to normal')],lambda t:ps(t) if t<4.2 else zoom(tiles(still('mask'),-180*(1-ramp(t,4.2,5.2)),lerp(.3,1,ramp(t,4.2,5.2)),1-ramp(t,4.2,5.2)),1),lambda t:base(w2,clips=C2,music=1,beats=bt,play=lerp(13.97,14.37,clamp((t-2.6)/2.6)),over=O if t>1.2 else []),act=[(1.2,'effect')],fing=[tap(1.2,'effect')]+drag(2.6,690,640,4.2,390,980))
    X=lambda t:13.6+(t*.5)%.95
    def pl(t):
        x=X(t); return still('barca') if x<13.97 else spin((x-13.97)/.4)
    e=ed(3.0,'Play: it spins into the mask',pl,lambda t:base(w2,clips=C2,music=1,beats=bt,play=X(t),over=O))
    return [clip(13.7,15.0),clip(13.9333,14.3333,.25),clip(14.6333,14.8333,.25),a,b,d,e,clip(13.7,15.0,tag='RESULT')]
# ============ 14
def ch14():
    w=(10.6,23.2); R=lambda q:[(a+5.53*q,b+5.53*q,s,'s' if q>0 else '') for a,b,s in CUTS]
    def tl(t):
        q=ramp(t,2.4,3.4); return base(w,clips=[(8.9,11.2,'match')]+[(a,b,s,'s' if 1<t<2.4 else '') for a,b,s in CUTS]+(R(q) if t>2.2 else []),music=1,play=11.0 if t<2.2 else lerp(11.0,16.73,q))
    a=ed(5.4,'Duplicate the whole sequence at 16.7s',lambda t:match(311) if t<3.3 else tint(still('tackle'),.4),tl,tools=EDITT,act=[(1.9,'duplicate')],fing=[tap(1.9,'duplicate',EDITT)]+drag(2.4,tlx(w,13.9),1284,3.4,tlx(w,19.4),1284))
    w2=(21,23.6); C=[(20.9,21.93,'gym'),(21.93,22.3,'gym','bf')]
    def pv(t):
        if t<1.3: return tint(sat(still('gym')[:,::-1],0),.5)
        return black(np.full((PH,PW,3),250,np.uint8),ramp(t,4.0,5.6) if t>=3 else 0)
    b=ed(7.0,[(0,'White layer at 22.3s'),(3.3,'Fade it out to black')],pv,lambda t:base(w2,clips=C+([(22.3,23.5,'gym','w'+('o' if t>3.9 else ''))] if t>1.3 else []),music=1,play=22.2 if t<1.3 else lerp(22.35,22.8,clamp((t-4)/1.6)),beats=[22.3]),act=[(1.3,'pip')],fing=[tap(1.3,'pip')]+drag(3.4,tlx(w2,23.45),1284,3.9,tlx(w2,22.95),1284))
    return [clip(16.5,18.3),clip(21.9,23.1),a,b]
# ============ 15
def ch15():
    U_='stephenftbll'
    def ov(c,t):
        if t<1.2: return
        q=ramp(t,3.4,4.4); name(c,U_[:int((t-1.2)*12)],lerp(PY+380,PY+600,q),round(lerp(66,36,q)))
    w=(0,22.8); A=[(0,8.9,'intro'),(8.9,11.2,'match')]+[(a,b,s) for a,b,s in CUTS]+[(a+5.53,b+5.53,s) for a,b,s in CUTS]
    e1=lambda t:lerp(5,22.3,ramp(t,1.2,2.3))
    a=ed(5.8,[(0,'Add your username with Text'),(3.2,'Keep it small')],lambda t:still('mask'),lambda t:base(w,clips=A,music=1,play=3,over=[(0,5,0xFFB9B9C6)] if t>1 else []),act=[(1,'text')],fing=[tap(1,'text')]+drag(3.4,540,PY+380,4.4,540,PY+590),ov=ov)
    X=lambda t:11.2+(t-2.5)*2
    b=ed(4.4,'Stretch it over the whole edit',lambda t:still('mask') if t<2.5 else still(SRC[min(8,sum(X(t)>=x for x in BEATS)-1)]),lambda t:base(w,clips=A,music=1,play=3 if t<2.5 else X(t),over=[(0,e1(t),0xFFB9B9C6)]),fing=drag(1.2,tlx(w,5),1209,2.3,tlx(w,22.3),1209),ov=lambda c,t:name(c,U_,PY+600,36))
    def ex(c,t):
        phone(c); q=ramp(t,1.9,4.2); img(c,still('tackle',450,600),315,500,24,a=.55+.45*q); box(c,315,500,450,600,24,0xFF4A4A55,1,4); pass
        text(c,'1080p   30 fps',540,1230,64); box(c,170,1300,740,24,12,0xFF3A3A44)
        if q>0: box(c,170,1300,max(24,740*q),24,12,RED)
        if q<=0 or t<1.95: box(c,400,1370,280,110,55,RED); poly(c,[(540,1455),(508,1420),(572,1420)]); line(c,540,1392,540,1425,WHITE,10)
        elif q>=1: k=ramp(t,4.2,4.4); c.drawCircle(540,1430,55*k,P(0xFF26B36A)); icon(c,'check',540,1430,s=1.8*k)
    d=Scene(5.0,ex,'Save with these settings',[(1.7,540,1425,'tap')])
    return [a,b,d]
# ============ 16
def ch16():
    def tlb(c,cuts,beats,y=900):
        for k,(a,b,s) in enumerate(cuts): img(c,still(s,int(max(4,b-a-8)),int((b-a-8)*4/3)) if b-a>20 else still(s,8,10),a+4,y-150,10)
        for x in beats: line(c,x,y-190,x,y+150,RED,5); c.drawCircle(x,y+165,14,P(RED))
    def head(c,t,bad,fix,tf=2.3):
        bd=t<tf; c.drawCircle(540,1290,58,P(0xFFD2203A if bd else 0xFF26B36A)); icon(c,'x' if bd else 'check',540,1290,s=1.5 if bd else 2)
        text(c,fix if not bd else bad,540,1440,58)
    def m1(c,t):
        q=ramp(t,2.3,2.8); B=[120,330,540,750,960]; S=['psg','barca','mask','brazil']; off=[0,38*(1-q),-44*(1-q),50*(1-q),0]
        y=760
        for k,s in enumerate(S): a,b=B[k]+off[k],B[k+1]+off[k+1]; c.save(); c.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeLTRB(a+4,y-150,b-4,y+150),12,12),True); img(c,still(s,270,360),(a+b)/2-135,y-170); c.restore()
        for x in B: line(c,x,y-190,x,y+200,RED,5); c.drawCircle(x,y+215,15,P(RED))
        head(c,t,'Cuts off the beat','Move cuts onto markers')
    def m2(c,t):
        T_=1.6 if t<2.3 else .25; u=t if t<2.3 else (t-2.3)%1.1; q=clamp((u-.25)/T_); g=btrans(still('mask'),still('brazil'),q,35); img(c,g,270,360,24); box(c,270,360,540,720,24,RED,1,4); line(c,270,1130,810,1130,0xFF3A3A44,14); ww=540*T_/2; line(c,540-ww/2,1130,540+ww/2,1130,RED,14); head(c,t,'Transitions too long','Stay under 0.3s')
    def m3(c,t):
        g=still('gym')
        if t<2.3: g=tiles(swirl(tint(g,.5),1.6+math.sin(t*3)),t*50,.45,1); g=ghost(g,1.3,.4)
        else: g=zoom(g,lerp(1.3,1,ramp((t-2.3)%1.2,.1,.3)))
        img(c,g,270,360,24); box(c,270,360,540,720,24,RED,1,4); head(c,t,'Too many effects','One main effect per beat')
    return [Scene(5,m1),Scene(5,m2),Scene(5,m3)]
# ============ 17
def ch17():
    def d(c,t):
        i=min(734,int(round(t*30))); img(c,real(i,900,1200),90,322,28); a=ramp(t,22.9,23.3)
        if a>0: box(c,90,322,900,1200,28,0xFF0B0B0F,a); text(c,'Follow for more',540,900,100,a=a); text(c,'@stephenftbll',540,990,48,RED,a)
        box(c,90,322,900,1200,28,RED,1,5)
    return [Scene(25.2,d,audio=[(0,0,24.5)])]
ALL=[('THE EDIT',ch1),('WHAT YOU NEED',ch2),('SETUP',ch3),('SONG AND BEATS',ch4),('SLOW INTRO',ch5),('POV BANNER',ch6),('THE DROP',ch7),('CUT ON BEAT',ch8),('ZOOM',ch9),('B&W FLIP',ch10),('GHOST',ch11),('FLASHES',ch12),('BLUR AND SPIN',ch13),('REPEAT AND END',ch14),('NAME AND EXPORT',ch15),('COMMON MISTAKES',ch16),('FINAL REPLAY',ch17)]

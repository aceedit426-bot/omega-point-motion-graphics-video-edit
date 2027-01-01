"""Poem film: every letter is a vector outline whose weight, size, colour and position is a pure function of time
and of the speaker's voice. usage: film.py out.mp4 | film.py still t1 t2 ... | film.py check"""
import json,sys,os,numpy as np,skia,soundfile as sf,functools
from multiprocessing import Pool
from scipy.ndimage import gaussian_filter1d
HERE=os.path.dirname(os.path.abspath(__file__));os.chdir(HERE)
W,H,FPS,DUR=1080,1920,30,50.6
BG,INK,ACC=np.array([19,19,19.]),np.array([242,236,225.]),np.array([255,112,67.])   # charcoal, warm white, the orange of the speaker's dress
MX=96
G=json.load(open('glyphs.json'));WORDS=json.load(open('words_final.json'))
# ---------- voice
v,sr=sf.read('voice.wav');v=v[:,0];hop=sr//100
rms=np.sqrt(np.array([np.mean(v[i:i+hop*3]**2) for i in range(0,len(v)-hop,hop)]))
env=gaussian_filter1d(rms,6);env=np.clip(env/np.percentile(env[rms>.01],90),0,1.1)
def voice(t):return float(np.interp(t*100,np.arange(len(env)),env))
# ---------- easing
def bez(x1,y1,x2,y2):
    s=np.linspace(0,1,513);X=3*(1-s)**2*s*x1+3*(1-s)*s*s*x2+s**3;Y=3*(1-s)**2*s*y1+3*(1-s)*s*s*y2+s**3
    u=np.linspace(0,1,1025);T=np.interp(u,X,Y);return lambda p:float(np.interp(min(max(p,0),1),u,T))
GLIDE=bez(.16,.72,.14,1);CAM=bez(.34,.04,.10,1);SOFT=bez(.45,0,.25,1)
def ramp(t,a,d,e=SOFT):return e((t-a)/d)
# ---------- script.  tok(text, font, size, emphasis)
def s_(t,z,e=1,**k):return dict(t=t,f='serif',z=z,e=e,**k)
def g_(t,z=72,e=.55,**k):return dict(t=t,f='sans',z=z,e=e,**k)
L=[]
def line(*toks,frm=None,gap=0,col=None,lift=None,dim=.46):L.append(dict(k=list(toks),frm=frm,gap=gap,col=col,dim=dim))
B=420                                    # space the column travels between stanzas
line(s_('Hello',196,.8),frm=0);line(s_('everyone.',196,.8),frm=0,)
line(s_('We',163,.6),s_('made',163),s_('it.',163,.6),gap=B,frm=2)
line(g_('Not'),g_('by'),s_('luck,',149),gap=B,frm=3,col=246)
line(g_('not'),g_('by'),s_('strength,',149),frm=3,col=246,gap=14)
line(g_('but'),g_('by'),gap=B,frm=5);line(s_('grace',338),frm=5)
line(s_('that',122,.5),s_('carried',122),s_('us',122,.5),frm=5,gap=10);line(s_('through',122,.8),frm=5)
line(g_('every'),s_('tear,',174),gap=200,frm=9,col=338);line(g_('every'),s_('prayer,',174),frm=9,col=338,gap=14)
line(g_('and'),g_('every'),s_('night',174),frm=9,col=338,gap=14)
line(s_('we',122,.5),s_('thought',122,.8),gap=150,frm=11);line(s_('it',122,.4),s_('was',122,.5),frm=12);line(s_('over.',352),frm=12)
line(s_('20',362,.8),s_('2',362,.8,glue=1),s_('6',362,.8,glue=1),gap=B,frm=15);line(s_('cut',200),s_('us.',200,.6),frm=15,gap=10)
line(s_('It',177,.4),s_('broke',177),s_('us',177,.5),gap=B,frm=17);line(s_('a',122,.3),s_('little.',122,.6),frm=17)
line(s_('It',140,.4),s_('still',140,.7),gap=B,frm=19);line(s_('buries',200),s_('us.',200,.5),frm=19)
line(s_('But',150,.5),s_('look',150,.9),gap=B,frm=21);line(s_('at',150,.4),s_('us',150,.9),frm=21);line(s_('now.',376),frm=21)
line(g_('We'),g_('are'),gap=B,frm=24);line(g_('still',e=.8),s_('standing,',151),frm=24);line(g_('still',e=.8),s_('breathing,',151),frm=24,gap=14);line(g_('still',e=.8),s_('believing.',151),frm=24,gap=14)
line(s_('This',196,.7),s_('year,',196,.9),gap=B,frm=28);line(s_('I',112,.4),s_('don’t',112,.8),s_('just',112,.6),frm=28);line(s_('wish',112,.8),s_('you',112,.5),frm=28);line(s_('money.',262),frm=28)
line(g_('I'),g_('wish',e=.9),g_('you'),gap=B,frm=32);line(s_('peace',324),frm=32);line(s_('of',150,.4),s_('mind,',150,.9),frm=32,gap=10)
line(s_('joy',400),gap=300,frm=35);line(s_('in',140,.4),s_('your',140,.5),s_('heart,',140,.9),frm=35,gap=24)
line(s_('and',140,.4),s_('doors',140,.9),gap=300,frm=37);line(s_('open',330),frm=37);line(s_('without',140,.6),frm=37,gap=10);line(s_('struggle.',200),frm=37)
line(s_('I’m',140,.5),s_('very',140,.9),gap=B,frm=41);line(s_('grateful.',212),frm=41)
line(s_('Happy',244),gap=B,frm=43);line(s_('New',190,.9),s_('Year',190,.9),frm=43,gap=10);line(s_('to',122,.4),s_('everyone.',122,.8),frm=43)
line(s_('20',332,.8),s_('2',332,.8,glue=1),s_('7,',332,.8,glue=1),gap=B,frm=46);line(s_('we',122,.5),s_('are',122,.5),s_('coming',122,.9),frm=46);line(s_('with',122,.6),frm=46);line(s_('faith.',364),frm=46)
# ---------- bind spoken words
i=0;spoken=[]
for li,l in enumerate(L):
    for k in l['k']:
        w,a,b=WORDS[i];k.update(a=a,b=b,i=i,n=len(k['t']));spoken.append((w,k['t']));i+=1
    l['a']=l['k'][0]['a'];l['b']=l['k'][-1]['b']
assert i==len(WORDS),(i,len(WORDS))
K={(k['i']):k for l in L for k in l['k']}
def word(n,c=0):return [q for q in (k for l in L for k in l['k']) if q['t'].lower().startswith(n)][c]
# ---------- type
def mast(f,w):
    ws=G[f]['w'];w=min(max(w,ws[0]),ws[-1]);j=min(int(np.searchsorted(ws,w,'right'))-1,len(ws)-2);return j,(w-ws[j])/(ws[j+1]-ws[j])
def adv(f,c,w):
    j,p=mast(f,w);m=G[f]['m'];return m[j]['g'][c]['a']*(1-p)+m[j+1]['g'][c]['a']*p
def kern(f,ab,w):
    j,p=mast(f,w);m=G[f]['m'];return m[j]['k'].get(ab,0)*(1-p)+m[j+1]['k'].get(ab,0)*p
@functools.lru_cache(20000)
def path(f,c,wq):
    j,p=mast(f,wq*2);A,Bm=G[f]['m'][j]['g'][c]['o'],G[f]['m'][j+1]['g'][c]['o'];P=skia.Path();P.setFillType(skia.PathFillType.kWinding)
    for (o,a),(_,b) in zip(A,Bm):
        q=[None if u is None else (u[0]*(1-p)+x[0]*p,-(u[1]*(1-p)+x[1]*p)) for u,x in zip(a,b)]
        if o=='moveTo':P.moveTo(*q[0])
        elif o=='lineTo':P.lineTo(*q[0])
        elif o=='qCurveTo':
            if q[-1] is None:
                q=q[:-1];s0=((q[-1][0]+q[0][0])/2,(q[-1][1]+q[0][1])/2);P.moveTo(*s0);q=q+[s0]
            for u in range(len(q)-1):
                e=q[-1] if u==len(q)-2 else ((q[u][0]+q[u+1][0])/2,(q[u][1]+q[u+1][1])/2);P.quadTo(*q[u],*e)
        elif o in('closePath','endPath'):P.close()
    return P
BASE={'serif':330,'sans':440};PEAK={'serif':330,'sans':220};TRACK={'serif':-.012,'sans':-.005}
def tw(k,w=None):
    w=w or BASE[k['f']];t=k['t'];return k['z']*sum(adv(k['f'],c,w)+TRACK[k['f']]+(kern(k['f'],c+t[j+1],w) if j+1<len(t) else 0) for j,c in enumerate(t))
def sp(k,n):return 0 if n.get('glue') else .235*min(k['z'],n['z'])+(.04*max(k['z'],n['z']))
y=0
for li,l in enumerate(L):
    z=max(k['z'] for k in l['k']);f=max(l['k'],key=lambda k:k['z'])['f'];l['cap']=z*(G[f]['cap'] if any(c.isupper() or c in 'bdfhklt0123456789' for k in l['k'] if k['z']==z for c in k['t']) else G[f]['x']);l['z']=z
    if li:
        p=L[li-1];desc=any(c in 'gjpqy,' for k in p['k'] for c in k['t']);y+=l['gap']+l['cap']+(.25 if desc else .09)*p['z']+.13*z+38+(.075*z if z>1.8*p['z'] else 0)
    l['y']=y
    l['x']=MX
    if l['col'] is not None:
        pre=l['k'][:-1];l['x']=MX+l['col']-sum(tw(k)+sp(k,n) for k,n in zip(pre,l['k'][1:]))
# ---------- camera: one continuous column, eased from focus to focus
def focus(li):
    f=L[li]['frm'];return (L[f]['y']-L[f]['cap']+L[li]['y'])/2
cam=[]
for li,l in enumerate(L):
    if li==0:continue
    jump=l['frm']==li;pe=L[li-1]['b'];a=max(l['a']-(.40 if jump else .30),pe-.10)
    cam.append((a,.95 if jump else .85,focus(li)-focus(li-1)));l['ca']=a
L[0]['ca']=L[0]['a']-.3
def camy(t):return focus(0)+sum(d*CAM((t-a)/u) for a,u,d in cam if t>a)
for li,l in enumerate(L):                 # when a line dims, and when it leaves
    l['dimat']=L[li+1]['ca'] if li+1<len(L) else 1e9
    out=[m for m in range(li+1,len(L)) if L[m]['frm']>li];l['out']=max(L[out[0]]['ca'],L[out[0]-1]['b']-.06) if out else 1e9
LIFT={9:(13.95,0),24:(28.45,1),25:(28.45,1),26:(28.45,1),46:(46.2,1),47:(46.2,1),48:(46.2,1)}
OPEN,BREATH,CARRY,CUT,BROKE,BURY,THING=word('open'),word('breathing'),word('carried'),word('cut'),word('broke'),word('buries'),word('faith')
def layout(t):
    """-> list of letters (font,char,weight,x,y,scale,rgb,alpha,blur,line)"""
    R=[];cy=camy(t);carry=-46*ramp(t,CARRY['a'],1.1,bez(.4,0,.2,1)) if t<12 else 0
    for li,l in enumerate(L):
        if t<l['a']-.2 or t>l['out']+.7:continue
        o=ramp(t,l['out'],.42,bez(.3,0,.5,1));al=1-(1-l['dim'])*ramp(t,l['dimat'],.7)
        if li in LIFT and LIFT[li][1]:al+=(1-al)*ramp(t,LIFT[li][0],1.0)
        al*=1-o;
        if al<.004:continue
        ly=H*.492+l['y']-cy+(carry if 5<=li<=8 else 0);x=l['x']
        if li==20:ly+=78*ramp(t,BURY['a']+.05,1.25,bez(.3,0,.3,1))
        if li==19:ly-=10*ramp(t,BURY['a']+.05,1.25,bez(.3,0,.3,1))
        for ki,k in enumerate(l['k']):
            f,z,n=k['f'],k['z'],k['n'];d=k['b']-k['a'];track=TRACK[f];pk=voice(min(max(t,k['a']),k['b']))
            if k is OPEN:track+=.062*ramp(t,k['a']+.05,.9,bez(.3,0,.15,1))
            if k is BREATH:u=(t-k['a'])/1.45;track+=.030*(np.sin(np.pi*min(max(u,0),1))**2)
            ws=[]
            for j,c in enumerate(k['t']):
                tl=k['a']+min(d*.72,.5)*j/max(n,1)
                up=ramp(t,tl-.07,.17);dn=ramp(t,max(k['b']-.02,tl+.10),.62);e=k['e']*up*(1-dn)*(.5+.5*min(pk,1))
                hl=ramp(t,tl-.05,.09)*(1-ramp(t,max(k['b']-.01,tl+.10),.34))
                if k is THING:hl=ramp(t,tl-.05,.09)
                en=GLIDE((t-(tl-.11))/.62);op=ramp(t,tl-.10,.15)
                ws.append((BASE[f]-90*(1-en)*(f=='serif')+PEAK[f]*e,1+.055*e,hl,en,op))
            for j,c in enumerate(k['t']):
                w,s,hl,en,op=ws[j];gx=0;gy=0
                if k is BROKE and j>=3:
                    q=ramp(t,k['a']+.10,.55,GLIDE);x+=.085*z*q if j==3 else 0;gy=.045*z*q
                R.append((f,c,w,x+gx,ly+gy+(1-en)*.20*z,z*s,INK+(ACC-INK)*hl,al*op,o,li))
                x+=z*s*adv(f,c,w)+z*(track-.010*k['e']*(s-1)/.055)+(z*kern(f,c+k['t'][j+1],w) if j+1<n else 0)
            if ki+1<len(l['k']):x+=sp(k,l['k'][ki+1])
    return R
CUTY=.47
def draw(cv,R,t):
    for f,c,w,x,y,s,col,al,o,li in R:
        if c==' ' or al<=.003 or y<-300 or y>H+400:continue
        p=skia.Paint(AntiAlias=True,Color4f=skia.Color4f(*[float(q)/255 for q in col],float(al)))
        if o>.02:p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,float(9*o)/s*1.0))
        P=path(f,c,int(round(w/2)))
        def go(dx=0,dy=0):
            cv.save();cv.translate(x+dx,y+dy);cv.scale(s,s);cv.drawPath(P,p);cv.restore()
        if li==15 and t>CUT['a']-.03:       # the year is sliced clean on the word "cut"
            q=ramp(t,CUT['a']-.03,.60,GLIDE);yy=L[li]['y'];base=H*.492+yy-camy(t);m=base-.67*362*CUTY
            for sg in(-1,1):
                P2=skia.Path();g=3.2*q;a_,b_=m+16,m-16
                if sg<0:P2.addPoly([skia.Point(-50,-900),skia.Point(W+50,-900),skia.Point(W+50,b_-g),skia.Point(-50,a_-g)],True)
                else:P2.addPoly([skia.Point(-50,a_+g),skia.Point(W+50,b_+g),skia.Point(W+50,H+900),skia.Point(-50,H+900)],True)
                cv.save();cv.clipPath(P2,True);go(-sg*15*q,0);cv.restore()
        else:go()
def one(t):
    arr=np.zeros((H,W,4),np.uint8);sf_=skia.Surface(arr,colorType=skia.kRGBA_8888_ColorType);cv=sf_.getCanvas();cv.clear(skia.Color4f(*[float(q)/255 for q in BG],1));draw(cv,layout(t),t);sf_.flushAndSubmit();return arr[...,:3]
def sig(t):return [(round(r[2]),round(r[3],2),round(r[4],2),round(r[5],2),tuple(np.round(r[6])),round(r[7],3)) for r in layout(t)]
def frame(n):
    t=n/FPS
    a,b=t-.25/FPS,t+.25/FPS
    A,Z=layout(a),layout(b);mv=max([max(abs(p[3]-q[3]),abs(p[4]-q[4])) for p,q in zip(A,Z) if p[7]>.01],default=0);SUB=int(min(24,max(4,np.ceil(mv/1.1))))
    if sig(a)==sig(b):im=one(t).astype(np.float32)
    else:
        im=np.zeros((H,W,3),np.float32)
        for q in range(SUB):im+=one(a+(b-a)*(q+.5)/SUB)
        im/=SUB
    g=ramp(t,0,.6)*(1-ramp(t,48.9,1.45,bez(.4,0,.6,1)))
    return (im*g+.5).astype(np.uint8).tobytes()
def spans(ts):
    lo,hi,top,bot=1e9,-1e9,1e9,-1e9;bad=[]
    for t in ts:
        for f,c,w,x,y,s,col,al,o,li in layout(t):
            if al<.3 or o>.1:continue
            b=path(f,c,int(round(w/2))).getBounds();r=x+b.right()*s;lf=x+b.left()*s
            if r>W-64 or lf<64:bad.append((round(t,2),li,c,round(r)))
            lo,hi,top,bot=min(lo,lf),max(hi,r),min(top,y+b.top()*s),max(bot,y+b.bottom()*s)
    return lo,hi,top,bot,bad
if __name__=='__main__':
    m=sys.argv[1]
    if m=='check':
        print(' '.join(a+'='+b for a,b in spoken))
        with Pool(4) as p:r=p.map(spans,[np.arange(q*.05,DUR,.2) for q in range(4)])
        print('extents x',min(q[0] for q in r),max(q[1] for q in r),'y',min(q[2] for q in r),max(q[3] for q in r));o={}
        for q in r:
            for t,li,c,x in q[4]:o[li]=max(o.get(li,(0,))[0],x),t
        print('over safe margin:',o)
    elif m=='still':
        for t in sys.argv[2:]:
            a=np.frombuffer(frame(round(float(t)*FPS)),np.uint8).reshape(H,W,3);skia.Image.fromarray(np.dstack([a,np.full((H,W),255,np.uint8)]).copy(),colorType=skia.kRGBA_8888_ColorType).save(f'st_{float(t):05.2f}.png')
    else:
        N=round(DUR*FPS)
        import subprocess
        q=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i','voice.wav','-t',str(DUR),'-map','0:v','-map','1:a',
          '-vf','scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+lanczos,format=yuv420p','-c:v','libx264','-preset','slow','-crf','14','-tune','animation','-profile:v','high','-x264-params','aq-mode=3:deblock=-1,-1',
          '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-c:a','aac','-b:a','320k','-ar','48000','-ac','2','-movflags','+faststart',m],stdin=subprocess.PIPE)
        with Pool(4) as p:
            for b in p.imap(frame,range(N),4):q.stdin.write(b)
        q.stdin.close();assert q.wait()==0;print('frames',N)

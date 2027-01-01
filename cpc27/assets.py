# poster -> vector logo, seals, photo layers; audio -> EQ bands; fonts -> ttf. args: poster.png lastframe.png fontdir
import cv2,numpy as np,json,sys,glob,wave
from fontTools.ttLib import TTFont
P,V,F=sys.argv[1:4];W='web/'
u=cv2.imread(P);v=cv2.imread(V)
S=6;c=u[222:470,105:540];g=cv2.resize(c,None,fx=S,fy=S,interpolation=4).min(2).astype(np.float32)
m=(cv2.GaussianBlur(g,(0,0),5)>172).astype(np.uint8)
m=(cv2.GaussianBlur(m.astype(np.float32),(0,0),5)>.5).astype(np.uint8)
n,l,s,_=cv2.connectedComponentsWithStats(m)
for j in range(1,n):
    if s[j,4]<1500:m[l==j]=0
cs,h=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);out=[]
pts=np.vstack(cs)[:,0];x0,y0=pts.min(0);x1,y1=pts.max(0);w=x1-x0
def nz(q):
    q=cv2.approxPolyDP(q,1.1,True)[:,0].astype(float);return [[round((a-(x0+x1)/2)/w,5),round(-(b-(y0+y1)/2)/w,5)] for a,b in q]
for j,q in enumerate(cs):
    if h[0][j][3]>=0 or len(q)<60:continue
    hs=[nz(cs[k]) for k in range(len(cs)) if h[0][k][3]==j and len(cs[k])>60];out.append(dict(o=nz(q),h=hs))
json.dump(dict(shapes=out,aspect=float((y1-y0)/w)),open(W+'logo.json','w'));print('logo',len(out),[len(o['h']) for o in out],sum(len(o['o']) for o in out))
# seals with a round alpha
s=u[8:100,328:570];s=cv2.resize(s,None,fx=3,fy=3,interpolation=4);a=np.zeros(s.shape[:2],np.float32)

for cx in(379,449.5,520):cv2.circle(a,(int((cx-328)*3),int((55.5-8)*3)),int(39.5*3),1,-1,cv2.LINE_AA)
sb=cv2.addWeighted(s,1.6,cv2.GaussianBlur(s,(0,0),2.5),-.6,0);cv2.imwrite(W+'seals.png',np.dstack([sb,(a*255).astype(np.uint8)]))
# photo layers, grey, feathered
def lay(im,box,name,fl,fr,ft,fb,sc=2):
    x,y,w,h=box;q=cv2.cvtColor(im[y:y+h,x:x+w],6).astype(np.float32);q=cv2.GaussianBlur(q,(0,0),1.1);q=cv2.resize(q,None,fx=sc,fy=sc,interpolation=2)
    q=(q-np.percentile(q,2))/(np.percentile(q,98)-np.percentile(q,2));H,Wd=q.shape
    X=np.linspace(0,1,Wd)[None];Y=np.linspace(0,1,H)[:,None];r=lambda t,f:np.clip(t/f,0,1)**2*(3-2*np.clip(t/f,0,1)) if f else np.ones_like(t)
    A=r(X,fl)*r(1-X,fr)*r(Y,ft)*r(1-Y,fb);cv2.imwrite(W+name,np.dstack([np.clip(q,0,1)*255]*3+[A*255]).astype(np.uint8))
lay(u,(0,0,290,232),'pl.png',0,.4,0,.35);lay(u,(612,0,284,282),'pr.png',.35,0,0,.35)
lay(v,(0,903,720,180),'crowd.png',0,0,.6,0)
for n,f in dict(anton='anton-latin-400-normal',mb='montserrat-latin-900-normal',mi='montserrat-latin-900-italic',mx='montserrat-latin-700-normal').items():
    t=TTFont(glob.glob(f'{F}/*/package/files/{f}.woff2')[0]);t.flavor=None;t.save(f'{W}{n}.ttf')
# EQ: 24 log bands at 60 fps
w=wave.open('a.wav');x=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768;E=[]
fr=np.fft.rfftfreq(1024,1/16000);ed=np.geomspace(90,6500,25)
for i in range(1800):
    k=int(i/60*16000);z=np.pad(x[max(0,k-512):k+512],(0,1024))[:1024]*np.hanning(1024);f=np.abs(np.fft.rfft(z))
    E.append([float(f[(fr>=p)&(fr<max(q,p+17))].max()) for p,q in zip(ed,ed[1:])])
E=np.log10(np.array(E)+.03);E=(E-E.min(0))/(np.percentile(E,99.5,axis=0)-E.min(0));E=E.clip(0,1)**1.6
for i in range(1,len(E)):E[i]=np.maximum(E[i],E[i-1]*.86)
json.dump(E.round(3).tolist(),open(W+'eq.json','w'))

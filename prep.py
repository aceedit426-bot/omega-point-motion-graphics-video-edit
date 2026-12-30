import cv2,numpy as np,json
from concurrent.futures import ThreadPoolExecutor as T
from scipy.ndimage import gaussian_filter1d as G
S=[0,547,626,790,887,1004]
def bg(k):
    a,b=S[k],S[k+1];acc=np.zeros((180,320,3));w=np.zeros((180,320))
    for i in range(a,b,6):
        im=cv2.resize(cv2.imread(f'src/{i+1:05d}.jpg'),(320,180),interpolation=3).astype(float)
        p=cv2.resize(cv2.imread(f'pha/{i:05d}.png',0),(320,180),interpolation=3)
        m=(cv2.dilate(p,np.ones((9,9)))<4)*1.;acc+=im*m[...,None];w+=m
    y,x=np.mgrid[0:180,0:320];x=x/160-1;y=y/90-1
    B=np.stack([x**i*y**j for i in range(6) for j in range(4) if i+j<6],-1)
    ok=w>3;out=np.zeros((720,1280,3))
    Y,X=np.mgrid[0:720,0:1280];X=X/640-1;Y=Y/360-1
    BB=np.stack([X**i*Y**j for i in range(6) for j in range(4) if i+j<6],-1)
    for c in range(3):
        co=np.linalg.lstsq(B[ok],acc[...,c][ok]/w[ok],rcond=None)[0];out[...,c]=BB@co
    out+=np.random.default_rng(1).uniform(-.5,.5,out.shape)
    cv2.imwrite(f'web/bg{k}.png',out.clip(0,255).round().astype(np.uint8));return ok.mean()
def head(i):
    p=cv2.imread(f'pha/{i:05d}.png',0);r=np.where((p>128).sum(1)>12)[0];t=r[0] if len(r) else 0
    h=p[t:t+110]>128;return t,np.where(h)[1].mean()
with T(4) as e:
    print(list(e.map(bg,range(5))));H=np.array(list(e.map(head,range(1004))),float)
for a,b in zip(S,S[1:]): H[a:b]=G(H[a:b],5,axis=0,mode='nearest')
json.dump(dict(shots=S,head=H.round(2).tolist()),open('web/track.json','w'))
print([H[a].round() for a in S[:-1]],H.min(0),H.max(0))

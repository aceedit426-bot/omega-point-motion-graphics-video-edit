# follow three heads from a hand-placed start (frame 330), both directions -> web/track.json (0..1 coords)
import cv2,json,numpy as np
from scipy.ndimage import gaussian_filter1d as G
A,B,S=150,345,330
g={i:cv2.cvtColor(cv2.imread(f'src/{i+1:05d}.jpg'),6) for i in range(A,B)};out={}
for n,(x,y) in dict(l=(140,615),c=(342,530),r=(582,585)).items():
    P={S:(x,y)}
    for st in(1,-1):
        px,py=x,y;T0=None
        for i in range(S+st,B if st>0 else A-1,st):
            r=46;q=g[i-st];a=cv2.copyMakeBorder(q,90,90,90,90,1);b=cv2.copyMakeBorder(g[i],90,90,90,90,1);X,Y=int(round(px))+90,int(round(py))+90
            X=min(max(X,60),840);t=a[Y-r:Y+r,X-r:X+r];w=b[Y-r-16:Y+r+16,max(0,X-r-16):X+r+16];m=cv2.matchTemplate(w,t,5);_,_,_,(mx,my)=cv2.minMaxLoc(m)
            px+=mx-16;py+=my-16;P[i]=(px,py)
    a=np.array([P[i] for i in range(A,B)],float);a=G(a,4,axis=0);out[n]=(a/[720,1280]).round(4).tolist();print(n,a[::30].round().tolist())
json.dump(dict(start=A,**out),open('web/track.json','w'))
v=[]
for i in(150,165,185,220,270,330):
    im=cv2.imread(f'src/{i+1:05d}.jpg')
    for n in'lcr':
        x,y=out[n][i-A];cv2.circle(im,(int(x*720),int(y*1280)),70,(0,255,255),3)
    v.append(cv2.resize(im[380:800],(360,210)))
cv2.imwrite('track_check.png',np.hstack(v))

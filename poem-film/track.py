# wall motion (similarity per frame, chained) + head position, all in source pixels
import cv2,numpy as np,json
N=1414;g=lambda i:cv2.imread(f'src/{i+1:05d}.jpg',0);m=lambda i:cv2.imread(f'pha/{i:05d}.png',0)
M=np.eye(3);T=[M.copy()];P=g(0);mp=m(0);H=[];inl=[]
for i in range(N):
    a=m(i);r=np.where((a>128).sum(1)>25)[0];top=int(r[0]) if len(r) else 0
    band=a[top+60:top+300]>128;xs=np.where(band)[1];H.append([float(xs.mean()),top])
    if i==0:continue
    G=g(i);w=cv2.erode((mp<20).astype(np.uint8)*255,np.ones((9,9)));p=cv2.goodFeaturesToTrack(P,500,.01,8,mask=w)
    q,st,_=cv2.calcOpticalFlowPyrLK(P,G,p,None,winSize=(25,25),maxLevel=3);b,st2,_=cv2.calcOpticalFlowPyrLK(G,P,q,None,winSize=(25,25),maxLevel=3)
    ok=(st[:,0]>0)&(np.abs(b-p).max((1,2))<.7)
    A,inn=cv2.estimateAffinePartial2D(p[ok],q[ok],ransacReprojThreshold=1.5)
    inl.append(int(inn.sum()));M=np.vstack([A,[0,0,1]])@M;T.append(M.copy());P,mp=G,a
json.dump(dict(T=[t[:2].round(5).tolist() for t in T],H=H),open('track.json','w'))
T=np.array(T);print('min inliers',min(inl),'median',np.median(inl))
c=np.array([288,300,1.]);C=(T@c)[:,:2]
for s in range(0,47,2):print(s,C[s*30].round(0),'scale',round(float(np.hypot(T[s*30,0,0],T[s*30,1,0])),3),'head',np.round(H[s*30]))

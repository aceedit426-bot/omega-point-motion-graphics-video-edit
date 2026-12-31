"""Trace the SICE logo (end card of the source clip) into vector paths -> web/sice.json"""
import cv2,numpy as np,potrace,json,sys
im=np.mean([cv2.imread(f'{sys.argv[1]}/{i:05d}.jpg').astype(np.float32) for i in range(3885,3895)],0)[:470]
big=cv2.GaussianBlur(cv2.resize(im,None,fx=6,fy=6,interpolation=cv2.INTER_CUBIC),(0,0),2.2)
b,g=big[...,0],big[...,1];lum=big.max(-1);lime=(lum>105)&(b<.62*g);bone=(lum>105)&~lime
bone=cv2.morphologyEx(bone.astype(np.uint8),cv2.MORPH_OPEN,np.ones((15,15),np.uint8));lime=lime.astype(np.uint8)
ys,xs=np.where(bone|lime);cx=(xs.min()+xs.max())/2;cy=(ys.min()+ys.max())/2;S=xs.max()-xs.min();out={}
fx=lambda p:f'{(p.x-cx)/S*1000:.1f} {(p.y-cy)/S*1000:.1f}'
for n,m in(('bone',bone),('lime',lime)):
    L=[]
    for c in potrace.Bitmap((1-m).astype(bool)).trace(turdsize=120,alphamax=1.0,opttolerance=.6):
        d='M'+fx(c.start_point)
        for s in c.segments:d+=f'L{fx(s.c)}L{fx(s.end_point)}' if s.is_corner else f'C{fx(s.c1)} {fx(s.c2)} {fx(s.end_point)}'
        q=[s.end_point for s in c.segments];xx=[(p.x-cx)/S*1000 for p in q];yy=[(p.y-cy)/S*1000 for p in q]
        L.append(dict(d=d+'Z',box=[min(xx),min(yy),max(xx),max(yy)]))
    out[n]=L;print(n,[[round(v) for v in l['box']] for l in L])
json.dump(out,open('web/sice.json','w'))

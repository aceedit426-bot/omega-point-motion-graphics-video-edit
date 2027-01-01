# clean wall plate in wall space (median over the clip), used to remove the bright fringe around the speaker
import cv2,numpy as np,json
T=np.array(json.load(open('track.json'))['T']);ox,oy,W,H=320,160,1216,1400
O=np.array([[1,0,ox],[0,1,oy],[0,0,1.]]);A=[];M=[]
for i in range(0,1410,18):
    m=np.linalg.inv(np.vstack([T[i],[0,0,1]]));m=(O@m)[:2];im=cv2.imread(f'src/{i+1:05d}.jpg');a=cv2.imread(f'pha/{i:05d}.png',0)
    v=cv2.dilate(a,np.ones((15,15)))<12;A.append(cv2.warpAffine(im,m,(W,H)));M.append(cv2.warpAffine(v.astype(np.uint8),m,(W,H),flags=0)>0)
A=np.stack(A).astype(np.float32);M=np.stack(M);A[~M]=np.nan
with np.errstate(all='ignore'):
    import warnings;warnings.simplefilter('ignore');P=np.concatenate([np.nanmedian(A[:,y:y+100],0) for y in range(0,H,100)])
h=np.isnan(P[...,0]);P=np.nan_to_num(P).astype(np.uint8);P=cv2.inpaint(cv2.resize(P,None,fx=.25,fy=.25,interpolation=cv2.INTER_NEAREST),cv2.resize(h.astype(np.uint8),None,fx=.25,fy=.25,interpolation=0),9,cv2.INPAINT_TELEA).repeat(4,0).repeat(4,1)*h[...,None]+P*(~h[...,None])
cv2.imwrite('plate.png',P);print('hole share',h.mean())

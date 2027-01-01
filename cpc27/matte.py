# people cut-out (Robust Video Matting) + people-free background plate. args: first last warmup
import onnxruntime as ort,numpy as np,cv2,sys,os
cv2.setNumThreads(1)
a,b,w=map(int,sys.argv[1:4]);o=ort.SessionOptions();o.intra_op_num_threads=1;o.inter_op_num_threads=1
s=ort.InferenceSession('models/rvmr.onnx',o,providers=['CPUExecutionProvider'])
for d in('fgr','pha','bg'):os.makedirs(d,exist_ok=True)
rec=[np.zeros((1,1,1,1),np.float32)]*4
def fill(im,m):  # push-pull hole fill
    P=[(im*m[...,None],m)]
    while min(P[-1][1].shape)>4:
        c,k=P[-1];sz=(max(1,k.shape[1]//2),max(1,k.shape[0]//2));P.append((cv2.resize(c,sz,interpolation=3),cv2.resize(k,sz,interpolation=3)))
    c,k=P[-1];out=c/np.maximum(k,1e-4)[...,None]
    for c,k in P[-2::-1]:
        up=cv2.resize(out,(k.shape[1],k.shape[0]),interpolation=1);q=np.clip(k*1.0,0,1)[...,None];out=c+up*(1-q) 
    return out
def run(i,save):
    global rec
    im=cv2.imread(f'cl/{i:05d}.jpg')[:,:,::-1].astype(np.float32)/255
    f,p,*rec=s.run(None,dict(src=im.transpose(2,0,1)[None],r1i=rec[0],r2i=rec[1],r3i=rec[2],r4i=rec[3],downsample_ratio=np.array([0.4],np.float32)))
    if not save:return
    p=p[0,0];f=f[0].transpose(1,2,0);p=np.clip((p-.04)/.92,0,1)
    c=np.where(p[...,None]>.97,im,f)
    cv2.imwrite(f'fgr/{i:05d}.jpg',(c[:,:,::-1].clip(0,1)*255+.5).astype(np.uint8),[1,96]);cv2.imwrite(f'pha/{i:05d}.png',(p*255+.5).astype(np.uint8))
    k=1-cv2.dilate((p>.03).astype(np.float32),np.ones((13,13)));k=cv2.GaussianBlur(k,(5,5),0)
    cv2.imwrite(f'bg/{i:05d}.jpg',(fill(im,k)[:,:,::-1].clip(0,1)*255+.5).astype(np.uint8),[1,95])
for i in range(a+w,a,-1) if a==0 else range(a-w,a):run(i,False)
for i in range(a,b):run(i,True)

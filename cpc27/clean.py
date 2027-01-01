# remove the burned-in captions: detect white type, union over time, inpaint with LaMa
import cv2,numpy as np,sys,torch,os
torch.set_num_threads(1);cv2.setNumThreads(1)
N=799
#      t0    t1   y0   y1
WIN=[(0,1.9,880,1215),(1.9,9.65,985,1185),(9.65,12.15,935,1130),(12.15,14.3,985,1150),(14.3,18.2,955,1150),(18.2,22.25,945,1025),(22.25,23.89,945,1150),(23.89,25.45,980,1130),(25.45,27,925,1030)]
def core(i):
    im=cv2.imread(f'src/{i+1:05d}.jpg').astype(int);t=i/30
    y0,y1=next((a,b) for s,e,a,b in WIN if s<=t<e)
    mn=im.min(2);hi=((mn>188)&(im.max(2)-mn<38)).astype(np.uint8);hi[:y0]=0;hi[y1:]=0
    n,l,s,_=cv2.connectedComponentsWithStats(cv2.dilate(hi,np.ones((5,5))))
    k=np.zeros(n,np.uint8)
    for j in range(1,n):
        x,y,w,h,a=s[j]
        wrist=t<5 and x>180 and x+w<330 and y<1000 and a<1500 and w<60
        k[j]=a>90 and not wrist
    return k[l]
def win(i):return next(k for k,(s,e,_,_) in enumerate(WIN) if s<=i/30<e)
if __name__=='__main__':
    a,b=map(int,sys.argv[1:3]);force=len(sys.argv)>3;os.makedirs('cl',exist_ok=True)
    m=torch.jit.load('models/big-lama.pt',map_location='cpu').eval();C={}
    for i in range(a,b):
        if os.path.exists(f'cl/{i:05d}.jpg') and not force:continue
        M=0
        for j in range(max(0,i-4),min(N,i+9)):
            if win(j)!=win(i):continue
            if j not in C:C[j]=core(j)
            # moving letters in the first 1.7 s: only look a little way around
            if i<52 and abs(j-i)>1:continue
            M=M|C[j] if not isinstance(M,int) else C[j].copy()
        # yellow blurred fade-ins are not white yet: borrow the mask of the settled caption
        for p,q,k in((66,92,92),(108,132,132)):
            if p<=i<q:
                c=core(k);c=cv2.dilate(c,np.ones((9,170),np.uint8));M=M|c if not isinstance(M,int) else c
        if i in(*range(69,74),77,78,*range(111,123)):M=(M if not isinstance(M,int) else np.zeros((1280,720),np.uint8)).copy();M[1015:1062,570:]=1
        C.pop(i-5,None)
        im=cv2.imread(f'src/{i+1:05d}.jpg');M=cv2.dilate(M,cv2.getStructuringElement(2,(21,21)))
        if M.any():
            ys=np.where(M.any(1))[0];Y0=max(0,ys[0]-64)//8*8;Y1=min(1280,(ys[-1]+72)//8*8)
            x=torch.from_numpy(im[Y0:Y1,:,::-1].copy()).permute(2,0,1)[None].float()/255;k=torch.from_numpy(M[Y0:Y1]).float()[None,None]
            with torch.inference_mode():o=m(x,k)[0].permute(1,2,0).numpy()[:,:,::-1]*255
            s=cv2.GaussianBlur(M[Y0:Y1].astype(np.float32),(7,7),0)[...,None]
            s=np.maximum(s,0);im[Y0:Y1]=(im[Y0:Y1]*(1-s)+o*s).clip(0,255)
        cv2.imwrite(f'cl/{i:05d}.tmp.jpg',im,[1,97]);os.replace(f'cl/{i:05d}.tmp.jpg',f'cl/{i:05d}.jpg')

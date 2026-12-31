import numpy as np,json,wave,cv2
from PIL import Image,ImageDraw,ImageFilter
U='/root/.claude/uploads/78d5b500-2293-5b14-b560-17682e72dffd/';D='/home/user/omega-point-motion-graphics-video-edit/ghamsu/web/assets/'
def fit(im,test):
    m=test(np.asarray(im).astype(int));ys,xs=np.where(m);return xs.min(),xs.max(),ys.min(),ys.max()
g=Image.open(U+'627378d4-image.jpg').convert('RGB');m=Image.open(U+'22e66603-image.png').convert('RGB')
bg=fit(g,lambda a:a.max(2)>90);bm=fit(m,lambda a:(a[...,0]-a[...,2]>100));print(bg,bm)
for im,b,n in((g,bg,'ghamsu'),(m,bm,'methodist')):
    cx,cy=(b[0]+b[1])/2,(b[2]+b[3])/2;r=min(b[1]-b[0],b[3]-b[2])/2-1.5
    c=im.resize((960,960),Image.LANCZOS,box=(cx-r,cy-r,cx+r,cy+r)).filter(ImageFilter.UnsharpMask(3,90,2))
    k=Image.new('L',(1920,1920));ImageDraw.Draw(k).ellipse((2,2,1917,1917),fill=255);c.putalpha(k.resize((960,960),Image.LANCZOS));c.save(D+n+'.png')
x=np.frombuffer(wave.open('v.wav').readframes(10**9),np.int16)/32768.
e=[float(np.sqrt((x[int(i*16000/30):int((i+1.5)*16000/30)]**2).mean()+1e-12)) for i in range(2519)];e=[0 if v!=v else v for v in e]
json.dump([round(min(1,v/.2),3) for v in e],open(D+'env.json','w'))
H=[]
for i in range(188,2392,4):
    p=cv2.imread(f'pha/{i:05d}.png',0);r=np.where((p>128).sum(1)>25)[0];t=r[0];h=p[t:t+200]>128;H.append([float(np.where(h[:120])[1].mean()),float(t)])
from scipy.ndimage import gaussian_filter1d as G
H=G(np.array(H),2,axis=0,mode='nearest');json.dump(H.round(1).tolist(),open(D+'head.json','w'));print(H.min(0),H.max(0))
o=[]
for i in(200,360,900,1500,1980,2300):
    f=cv2.imread(f'fgr/{i:05d}.jpg').astype(float);p=cv2.imread(f'pha/{i:05d}.png',0)[...,None]/255.;o.append((f*p+np.array([168,70,21])*(1-p)))
cv2.imwrite('mt.jpg',cv2.resize(np.hstack(o),None,fx=.45,fy=.45,interpolation=3))
a=cv2.imread('src/00360.jpg');cv2.imwrite('bug.png',cv2.resize(a[0:90,520:720],None,fx=3,fy=3));cv2.imwrite('shirt.png',a[760:1060,200:560])

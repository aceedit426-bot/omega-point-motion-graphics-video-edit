"""Mattes -> alpha PNGs, and a 16-band audio envelope per frame -> web/env.json.  prep.py <pha dir> <alpha out dir> <16k wav>"""
import cv2,numpy as np,sys,os,json,wave
from concurrent.futures import ThreadPoolExecutor as T
a,b,w=sys.argv[1:];os.makedirs(b,exist_ok=True)
def f(n):
    p=cv2.imread(f'{a}/{n}',0).astype(np.float32)/255;p=((p-.12)/.8).clip(0,1);p=(p*255).astype(np.uint8);z=p*0
    cv2.imwrite(f'{b}/{n}',np.dstack([z,z,z,p]),[cv2.IMWRITE_PNG_COMPRESSION,1])
with T(4) as e:list(e.map(f,sorted(os.listdir(a))))
W=wave.open(w);x=np.frombuffer(W.readframes(W.getnframes()),np.int16)/32768.;N=1024;ed=np.geomspace(3,300,17).astype(int);o=[]
for i in range(int(len(x)/16000*30)):
    c=int(i/30*16000);s=np.zeros(N);y=x[max(0,c-N//2):c+N//2];s[:len(y)]=y;F=np.abs(np.fft.rfft(s*np.hanning(N)))
    o.append([F[p:max(q,p+1)].mean() for p,q in zip(ed,ed[1:])])
o=np.log1p(np.array(o)*3);o=o/np.percentile(o,99,axis=0);json.dump((o.clip(0,1)*99).astype(int).tolist(),open('web/env.json','w'))

import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
sr=48000;T=83.97;n=int(T*sr);L=np.zeros((n,2));g=np.random.default_rng(3)
def put(x,t,v=1,pan=0):
    i=int(t*sr)
    if i<0:x=x[-i:];i=0
    x=x[:n-i];L[i:i+len(x),0]+=x*v*np.sqrt((1-pan)/2);L[i:i+len(x),1]+=x*v*np.sqrt((1+pan)/2)
tt=lambda d:np.arange(int(d*sr))/sr
def bp(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x)
def noise(d,f0,f1,env):
    t=tt(d);w=g.standard_normal(len(t));o=np.zeros(len(t));K=10
    for k in range(K):
        f=f0*(f1/f0)**((k+.5)/K);o+=bp(w,f*.75,f*1.33)*np.exp(-((t/d*K-k-.5)/1.3)**2)
    return o*env(t/d)
whoosh=lambda d=.5,a=400,b=4000:noise(d,a,b,lambda u:np.sin(np.pi*u)**2)
riser=lambda d:noise(d,200,7000,lambda u:u**3*(1-np.clip((u-.97)/.03,0,1)))+.25*np.sin(2*np.pi*np.cumsum(60*2**(3*(tt(d)/d)**2))/sr)*(tt(d)/d)**3
def boom(d=1.8):
    t=tt(d);return np.sin(2*np.pi*np.cumsum(38+75*np.exp(-t*14))/sr)*np.exp(-t*2.8)*np.clip(t*400,0,1)+.35*noise(d,2500,150,lambda u:np.exp(-u*9))
def bell(f,d=1.6):
    t=tt(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in[(1,1,3.5),(2.01,.4,5),(3.98,.2,8)])*np.clip(t*300,0,1)
tick=lambda:bp(g.standard_normal(int(.03*sr)),2500,7000)*np.exp(-tt(.03)*160)
import re,json
src=open('web/main.js').read();blk=src[src.index('const S=['):src.index('const HIT')]
CUT=[float(x) for x in re.findall(r"^\[([\d.]+),[\d.]+,'",blk,re.M)][1:]
HIT=json.loads(re.search(r'const HIT=(\[.*?\])',src)[1].replace('[.','[0.'))
KEY=[float(a) for a in re.findall(r'\[([\d.]+),[\d.]+,"[^"]+","k"\]',open('web/words.js').read())]
WRD=[float(a) for a in re.findall(r'\[([\d.]+),[\d.]+,"[^"]+"\]',open('web/words.js').read())]
D=[293.7,349.2,440,587.3,698.5,880]
for k,t in enumerate(CUT):put(whoosh(.9,250+60*(k%4),5200),t-.45,.42,(-1)**k*.35);put(boom(1.2),t+.05,.26);put(whoosh(.35,1500,7000),t+.2,.15,-(-1)**k*.4)
for k,t in enumerate(HIT):put(bell(D[k*2%6]),t,.05,(-1)**k*.4);put(boom(.7),t,.12)
for k,t in enumerate(KEY):put(bell(D[k%6]*2,.6),t,.03,(-1)**k*.3);put(tick(),t,.35)
for t in WRD:put(tick(),t,.16)
for a,b in[(0,.7),(65.0,65.65),(73.9,74.8),(78.9,79.75)]:put(riser(b-a),a,.35)
for t in[65.66,67.88,29.0,51.5,78.2,2.55]:
    put(boom(2),t,.5)
    for q in range(4):put(bell(D[q]*2,2),t+.05*q,.07,(q-1.5)*.4)
for t,_ in[(74.9,0),(75.35,0),(75.8,0),(76.3,0),(76.7,0),(77.15,0),(77.6,0),(78.0,0)]:put(whoosh(.4,700,3500),t,.13);put(noise(.9,3500,500,lambda u:np.exp(-u*6)),t+.4,.22)
for k in range(8):put(tick(),56.6+k*.4,.5,(-1)**k*.5)
for t in[59.6,59.9,60.2]:put(bell(523,1.8),t,.12)
ir=g.standard_normal((int(1.6*sr),2))*np.exp(-tt(1.6)*3.6)[:,None];ir/=np.sqrt((ir**2).sum(0))
L=L+.28*np.stack([fftconvolve(L[:,c],ir[:,c])[:n] for c in(0,1)],1)
t=np.arange(n)/sr
L=(L*.6)*np.clip((T-t)/.25,0,1)[:,None]
print(abs(L).max());wavfile.write('sfx.wav',sr,(np.tanh(L)*32767).astype(np.int16))

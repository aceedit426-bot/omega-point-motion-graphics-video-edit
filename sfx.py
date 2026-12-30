import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
sr=48000;T=35.2;n=int(T*sr);L=np.zeros((n,2));g=np.random.default_rng(3)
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
for a,b,v in[(0,.88,.5),(9.4,10.75,.7),(29.1,29.9,.55),(31.2,32.42,.45),(33.9,34.95,.7)]:put(riser(b-a),a,v)
for t,v in[(.88,.75),(10.75,.85),(16.58,.3),(19.95,.4),(22.02,.4),(29.9,.6),(32.42,.8),(34.95,.75)]:put(boom(),t,v)
for t,p in[(3.34,-.5),(3.86,-.5),(4.44,-.5),(4.84,-.5),(5.1,0),(7.48,-.5),(7.8,-.5),(8.6,.5),(9.1,0),(12.68,-.5),(13.16,.5),(13.75,0),(14.44,-.5),(17.1,0),(18.92,-.5),(19.24,.5),(21.3,0),(21.8,-.5),(21.98,.5),(23.35,0),(23.72,-.5),(24.44,.5),(25.3,0),(25.4,-.5),(26.5,.5),(27.6,-.5),(28.35,.5),(32.12,-.5),(32.84,.5),(34.1,0)]:put(whoosh(.42),t-.2,.16,p)
D=[293.7,349.2,440,587.3,698.5,880]
for t,k,p in[(1.0,3,0),(3.4,2,-.4),(7.8,3,-.4),(12.7,1,-.4),(13.2,2,.4),(16.58,4,.4),(18.95,2,-.4),(19.27,3,.4),(19.95,5,0),(22,3,0),(24,2,-.4),(24.62,3,.4),(25.72,2,-.4),(26.85,3,.4),(27.95,4,-.4),(28.68,5,.4),(32.42,3,0),(32.42,5,0),(32.95,4,.3)]:put(bell(D[k]),t,.07,p)
for i in range(38):put(tick(),3.05+1.9*(i/38)**.9+g.uniform(0,.03),.25,g.uniform(.2,.8))
ir=g.standard_normal((int(1.6*sr),2))*np.exp(-tt(1.6)*3.6)[:,None];ir/=np.sqrt((ir**2).sum(0))
L=L+.28*np.stack([fftconvolve(L[:,c],ir[:,c])[:n] for c in(0,1)],1)
t=np.arange(n)/sr;pad=np.zeros((n,2))
for f in(73.4,110,146.8,220,293.7,349.2):
    for c in(0,1):pad[:,c]+=np.sin(2*np.pi*f*(1+(c-.5)*.003)*t+f)*(.6+.4*np.sin(t*.4+f+c))*(120/(f+80))
pad*=.022*(np.clip(t/1.2,0,1)*np.clip((T-t)/.6,0,1))[:,None]
for a,b in((10.25,10.75),(29.5,29.9)):pad*=(1-.8*np.clip((t-a+.3)/.3,0,1)*np.clip((b+.05-t)/.05,0,1))[:,None]
L=(L*.5+pad)*np.clip((T-t)/.25,0,1)[:,None]
print(abs(L).max());wavfile.write('sfx.wav',sr,(np.tanh(L)*32767).astype(np.int16))

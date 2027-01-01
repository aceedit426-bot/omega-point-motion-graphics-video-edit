# synthesised sound design + score bed -> sfx.wav (48 kHz stereo, 30 s)
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
sr=48000;T=30;n=T*sr;L=np.zeros((n,2));g=np.random.default_rng(3)
def put(x,t,v=1,pan=0):
    i=int(t*sr)
    if i<0:x=x[-i:];i=0
    x=x[:n-i];L[i:i+len(x),0]+=x*v*np.sqrt((1-pan)/2);L[i:i+len(x),1]+=x*v*np.sqrt((1+pan)/2)
tt=lambda d:np.arange(int(d*sr))/sr
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x)
def noise(d,f0,f1,env):
    t=tt(d);w=g.standard_normal(len(t));o=np.zeros(len(t));K=10
    for k in range(K):
        f=f0*(f1/f0)**((k+.5)/K);o+=bp(w,f*.75,f*1.33)*np.exp(-((t/d*K-k-.5)/1.3)**2)
    return o*env(t/d)
whoosh=lambda d=.45,a=400,b=4500:noise(d,a,b,lambda u:np.sin(np.pi*u)**2)
riser=lambda d:noise(d,200,7500,lambda u:u**3*(1-np.clip((u-.97)/.03,0,1)))+.25*np.sin(2*np.pi*np.cumsum(55*2**(3*(tt(d)/d)**2))/sr)*(tt(d)/d)**3
def boom(d=1.6,f=36):
    t=tt(d);return np.sin(2*np.pi*np.cumsum(f+85*np.exp(-t*15))/sr)*np.exp(-t*3)*np.clip(t*400,0,1)+.4*noise(d,2800,150,lambda u:np.exp(-u*10))
def hit(d=.35):
    t=tt(d);return np.sin(2*np.pi*np.cumsum(70+160*np.exp(-t*40))/sr)*np.exp(-t*13)+.5*bp(g.standard_normal(len(t)),900,5000)*np.exp(-t*45)
def shing(d=1.1):
    t=tt(d);return sum(np.sin(2*np.pi*f*t+f)*np.exp(-t*k) for f,k in[(2637,5),(3951,6),(5274,7),(6645,9)])*.25*np.clip(t*200,0,1)
tick=lambda:bp(g.standard_normal(int(.03*sr)),2500,7000)*np.exp(-tt(.03)*160)
def fire(d,env):
    t=tt(d);x=bp(g.standard_normal(len(t)),60,420)*1.1+.25*bp(g.standard_normal(len(t)),700,3800);c=np.zeros(len(t))
    for i in g.integers(0,len(t)-2000,int(d*26)):
        m=int(g.integers(60,500));c[i:i+m]+=g.standard_normal(m)*np.exp(-np.arange(m)/m*6)*g.uniform(.3,1.6)
    return (x+bp(c,1200,9000)*1.3)*env(t)
for a,b,v in[(0,.64,.5),(13.0,13.76,.65),(17.5,18.24,.5),(24.3,25.1,.75),(25.75,26.42,.7)]:put(riser(b-a),a,v)
for t,v in[(.64,.7),(1.52,.4),(4.3,.4),(9.84,.5),(13.76,.95),(15.44,.65),(16.88,.8),(18.24,.6),(25.1,.75),(26.42,1.)]:put(boom(),t,v)
for t,v in[(.40,.5),(1.28,.45),(3.16,.5),(5.1,.3),(5.18,.3),(5.26,.3),(7.6,.5),(10.96,.4),(12.16,.45),(16.24,.6),(18.88,.5),(23.17,.4),(23.78,.5),(26.5,.6),(26.85,.5),(27.1,.4),(27.32,.3),(27.42,.3),(27.52,.3)]:put(hit(),t,v)
for t,p in[(.05,0),(1.25,-.4),(2.03,.3),(3.1,-.3),(3.68,.3),(4.26,0),(4.86,0),(5.1,-.6),(5.2,.6),(6.15,0),(7.45,.6),(8.9,-.6),(9.7,0),(10.85,.3),(11.95,-.3),(13.7,0),(15.4,-.3),(16.2,.3),(18.1,0),(19.9,-.7),(20.7,0),(22.1,.6),(23.75,0),(25.05,0),(26.35,0),(26.6,-.6),(26.72,-.5),(26.9,.3),(27.15,0),(27.35,.3),(27.45,-.3),(27.55,.3)]:put(whoosh(),t-.2,.17,p)
for t in[.7,3.22,7.66,9.9,11.0,18.3,20.55,23.2,26.5,27.1,28.4]:put(shing(),t,.05,g.uniform(-.4,.4))
import re
for a in re.findall(r"\[(\d*\.\d+),'",open('web/captions.js').read()):put(tick(),float(a),.16,g.uniform(-.3,.3))
put(fire(6.0,lambda t:np.clip(t/1.5,0,1)*.5*(t<1.6)+(t>=1.6)*(.55+.8*np.exp(-(t-1.6)*2)+.7*np.exp(-np.clip(t-4.7,0,9)*2)*(t>4.7))*np.clip((6-t)/.3,0,1)),12.16,.17)
put(fire(5.0,lambda t:np.clip(t/.1,0,1)*(.5+.7*np.exp(-np.clip(t-1.32,0,9)*2)*(t>1.32))*np.clip((5-t)/.8,0,1)),25.0,.15)
ir=g.standard_normal((int(1.5*sr),2))*np.exp(-tt(1.5)*3.8)[:,None];ir/=np.sqrt((ir**2).sum(0))
L=L+.26*np.stack([fftconvolve(L[:,c],ir[:,c])[:n] for c in(0,1)],1)
# score: D minor -> B flat -> F -> C pads, pulsing bass, taiko pattern that lifts at FIRE and in the outro
t=np.arange(n)/sr;M=np.zeros((n,2));bar=2.0;CH=[(73.4,[146.8,220,293.7,349.2]),(58.3,[146.8,174.6,233.1,293.7]),(87.3,[130.8,174.6,220,349.2]),(65.4,[130.8,164.8,196,329.6])]
lvl=np.interp(t,[0,.6,4.9,11.9,13.7,13.8,18,18.3,19.7,20,22,22.4,24.8,25.1,26.4,26.45,29.2,30],[.2,.9,.8,.9,1,1.5,1.5,.9,1,1.9,1.9,.8,1.,1.2,1.2,2.5,2.2,0])
for b in range(15):
    f0,ch=CH[b%4];a=int(b*bar*sr);e=min(n,a+int((bar+.25)*sr));q=(np.arange(e-a))/sr;w=np.clip(q/.25,0,1)*np.clip((bar+.25-q)/.25,0,1)
    for f in ch:
        for c in(0,1):
            for h in(1,2,3):M[a:e,c]+=.010/h*np.sin(2*np.pi*f*h*(1+(c-.5)*.004)*q+f+h)*w*(.8+.2*np.sin(q*2.3+f))
    for k in range(8):
        s=a+int(k*.25*sr);d=min(n-s,int(.24*sr));z=np.arange(d)/sr;M[s:s+d]+=(.05*(np.sin(2*np.pi*f0*z)+.3*np.sin(4*np.pi*f0*z))*np.exp(-z*7)*np.clip(z*300,0,1)*(1 if k%2==0 else .6))[:,None]
    if 12<=b*bar+1e-6<18 or b*bar>=26:
        for k,v in((0,1),(.75,.5),(1.0,.8),(1.5,.5),(1.75,.6)):
            s=a+int(k*sr);z=boom(.5,48)*.13*v;d=min(n-s,len(z));M[s:s+d]+=z[:d,None]
M*=lvl[:,None]
for a,b in((13.45,13.76),(24.8,25.1),(26.2,26.42)):M*=(1-.85*np.clip((t-a+.2)/.2,0,1)*np.clip((b+.03-t)/.03,0,1))[:,None]
# rising sub swell under the handoff
z=(t>19.8)&(t<25.1);u=np.clip((t-19.8)/5.3,0,1);sub=np.sin(2*np.pi*np.cumsum(34+26*u)/sr)*u**2*.16*z*np.clip((25.1-t)/.05,0,1);M+=sub[:,None]
L=(L*.42+M*1.0)*np.clip((T-t)/.35,0,1)[:,None];print('peak',abs(L).max());wavfile.write('sfx.wav',sr,(np.tanh(L)*32767).astype(np.int16))

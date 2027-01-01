import soundfile as sf,numpy as np,json,subprocess as sp,re
from scipy.ndimage import gaussian_filter1d
def ff(*a): return sp.run(['ffmpeg','-hide_banner','-y',*a],capture_output=True,text=True,check=True).stderr
# 1 declip, rumble filter
ff('-i','src.mp4','-t','47.15','-ac','1','-ar','48000','-af','volume=-6dB,adeclip,highpass=f=75:p=2','-c:a','pcm_s16le','s1.wav')
# 2 neural denoise, limited to 20 dB so the voice never turns hollow
sp.run(['./dl/deep-filter','-a','20','-o','s2','s1.wav'],check=True,capture_output=True)
x,r=sf.read('s2/s1.wav');n=len(x)
# 2b gap ride: only between phrases, with wide margins round every aligned word
W=json.load(open('words_final.json'));t=np.arange(n)/r
m=np.zeros(n)
for w,a,b in W: m[int((a-.16)*r):int((b+.30)*r)]=1
m[int(10.5*r):int(11.35*r)]=1              # breathy tail of "tear"
m=gaussian_filter1d(m[::48].astype(float),35);m=np.interp(np.arange(n),np.arange(len(m))*48,m)
g=10**((-14*(1-m))/20)
for c in(2.222,5.70): g*=1-.97*np.exp(-((t-c)/.035)**4)   # edit clicks in silent gaps
g*=np.clip((t-.25)/.35,0,1)*np.clip((47.0-t)/.6,0,1)
y=x*g
# 4a level ride: raise quiet words toward the median, never lower anything
L=np.array([10*np.log10(np.mean(y[int(a*r):int(b*r)]**2)+1e-12) for _,a,b in W]);med=np.median(L)
q=np.zeros(n//48+1);c=np.zeros_like(q)
for (w,a,b),l in zip(W,L):
    i,j=int(a*1000),int(b*1000)+(200 if w=='faith' else 0);q[i:j]=np.clip((med-l)*.55,0,4.5)
q=gaussian_filter1d(q,45);g*=10**(np.interp(np.arange(n),np.arange(len(q))*48,q)/20)
sf.write('s3.wav',x*g,r,subtype='FLOAT')
# 3/4 EQ, de-ess, gentle compression
chain=('equalizer=f=180:t=q:w=0.9:g=1.5,equalizer=f=620:t=q:w=1.1:g=-2.5,equalizer=f=2900:t=q:w=0.9:g=4,highshelf=f=5200:g=2.5,'
 'deesser=i=0.35:m=0.5:f=0.5,acompressor=threshold=-24dB:ratio=2.3:attack=12:release=180:knee=6:makeup=1,'
 'acompressor=threshold=-14dB:ratio=2:attack=4:release=90:knee=4')
ff('-i','s3.wav','-af',chain,'-c:a','pcm_f32le','s4.wav')
# 5 loudness: static gain + transparent peak limiter (no pumping)
def meas(f,af=''):
    o=ff('-i',f,'-af',af+'ebur128=peak=true','-f','null','-');o=o[o.rindex('Summary'):]
    return float(re.search(r'I:\s+(-?[\d.]+)',o)[1]),float(re.search(r'Peak:\s+(-?[\d.]+)',o)[1])
gain=-14-meas('s4.wav')[0]
for _ in range(4):
    lim=f'volume={gain:.2f}dB,aresample=192000,alimiter=limit=0.86:attack=3:release=60:level=0,aresample=48000'
    ff('-i','s4.wav','-af',lim+',apad=whole_dur=51,pan=stereo|c0=c0|c1=c0','-ar','48000','-c:a','pcm_s24le','voice.wav')
    I,P=meas('voice.wav');gain+=-14-I
print('LUFS',I,'TP',P)

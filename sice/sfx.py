"""Synthesised sound design, placed from web/tl.json -> sfx.wav.   sfx.py <out.wav>"""
import numpy as np,json,sys
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
TL=json.load(open('web/tl.json'));sr=48000;D=TL['dur'];n=int(D*sr);L=np.zeros((n,2));g=np.random.default_rng(5)
tt=lambda d:np.arange(int(d*sr))/sr
def put(x,t,v=1,pan=0):
    i=int(t*sr)
    if i<0:x=x[-i:];i=0
    x=x[:max(0,n-i)];L[i:i+len(x),0]+=x*v*np.sqrt((1-pan)/2);L[i:i+len(x),1]+=x*v*np.sqrt((1+pan)/2)
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x)
def noise(d,f0,f1,e):
    t=tt(d);w=g.standard_normal(len(t));o=np.zeros(len(t));K=8
    for k in range(K):
        f=f0*(f1/f0)**((k+.5)/K);o+=bp(w,f*.75,f*1.33)*np.exp(-((t/d*K-k-.5)/1.3)**2)
    return o*e(t/d)
hump=lambda u:np.sin(np.pi*u)**2
sweep=lambda d,a,b,k=5:np.sin(2*np.pi*np.cumsum(a*(b/a)**(tt(d)/d))/sr)*np.exp(-tt(d)*k)
def boom(d=1.4):t=tt(d);return np.sin(2*np.pi*np.cumsum(40+90*np.exp(-t*16))/sr)*np.exp(-t*3.4)*np.clip(t*500,0,1)+.3*noise(d,2500,150,lambda u:np.exp(-u*10))
def bell(f,d=1.3):t=tt(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in[(1,1,4),(2.01,.4,6),(3.98,.2,9)])*np.clip(t*300,0,1)
pop=lambda f=420:sweep(.11,f,f*2.3,26);thud=lambda:sweep(.22,170,55,18)+.25*bp(g.standard_normal(int(.22*sr)),900,3500)*np.exp(-tt(.22)*50)
beep=lambda f=1000,d=.09:np.sin(2*np.pi*f*tt(d))*hump(np.linspace(0,1,len(tt(d))))**.4
scrib=lambda d=.35:bp(g.standard_normal(int(d*sr)),1800,5200)*(.5+.5*np.sin(tt(d)*95))*hump(np.linspace(0,1,int(d*sr)))
glitch=lambda:np.concatenate([np.sign(np.sin(2*np.pi*g.choice([220,440,900,1500,2600])*tt(.028)))*g.choice([0,.5,1]) for _ in range(9)])*.5
# transitions: one voice per family
W=dict(whip=(.36,600,5200),whipl=(.36,600,5200),whipu=(.36,900,6500),zoom=(.45,250,3600),spin=(.5,350,4200),smear=(.4,700,3000),slices=(.4,1500,7000),shutter=(.4,300,2200),cube=(.5,250,1800),bars=(.55,300,5000),iris=(.5,350,3500),cross=(.6,250,2800),ink=(.55,180,1500),drop=(.5,900,200),pulse=(.45,400,3000),burn=(.6,200,6000),blinds=(.4,1200,6000),tiles=(.45,1000,5000),halftone=(.45,1500,6500),water=(.8,250,1800),ripple=(.6,300,1600),heart=(.6,300,2500),shatter=(.5,1500,7500),pixel=(.35,800,4000),glitch=(.3,1500,6000))
for i,s in enumerate(TL['shots'][1:]):
    t=s['f']/30;k=s['tr'];d,a,b=W[k];put(noise(d,a,b,hump),t-d/2,.30,(-1)**i*.35)
    if k=='glitch':put(glitch(),t-.12,.06)
    if k in('cross','bars','iris','shatter','cube','drop','heart'):put(thud(),t-.02,.33)
    if k in('ink','water','ripple','drop'):[put(pop(260+90*j),t-.12+j*.06,.16,g.uniform(-.5,.5)) for j in range(4)]
    if k=='shatter':[put(bell(g.uniform(1800,5200),.4),t+g.uniform(-.05,.3),.035,g.uniform(-.8,.8)) for _ in range(12)]
    if k in('pixel','tiles','blinds','halftone'):[put(beep(700+120*j,.03),t-.15+j*.035,.05,-.6+j*.15) for j in range(8)]
j=0
for G in TL['groups']:
    for w in G['w']:
        if w['k']:put(pop([392,440,523,587][j%4]),w['t']-.03,.11,(-1)**j*.25);j+=1
for q in TL['quotes']:put(bell(587),q['w'][0][0]-.35,.06);put(bell(880),q['w'][0][0]-.2,.045)
# opening and end card
for t in(.20,):put(beep(980,.12),t,.12)
put(noise(.62,200,6000,lambda u:u**3),0,.5)
for o,v in((.55,1),(128.3,1/1.35)):
    for i in range(4):put(boom(.9),o+(i*.13+.34)*v,.42,-.4+.27*i)
    put(boom(),o+.95*v,.6);put(bell(1174),o+.95*v,.08);put(sweep(.35,300,900,6),o+1.0*v,.12,-.6);put(boom(1),o+1.52*v,.5,.4)
for i in range(3):put(sweep(.16,820,700,9),1.95+i*.42,.07,-.5)
for t in(2.05,2.3,8.8,87.7,122.4,125.5,129.4,129.6):put(bell(784),t,.09);put(bell(1175),t+.08,.07);put(noise(.6,2000,7000,hump),t,.08)   # medallion chimes
for i in range(15):put(thud(),3.75+i*.032,.12,-.6+i*.08)
put(sweep(1.0,300,1500,.6)*hump(np.linspace(0,1,sr)),4.75,.07)
E=lambda ts,f,v=.16:[put(pop(f*(1+.12*i)),t,v,(-1)**i*.4) for i,t in enumerate(ts)]
E([5.5,5.62,5.74,5.86],300);E([7.2,7.35],360);E([14.1,14.2,14.3,14.4,14.5,14.6],330,.09);E([18.55,18.65,18.75,18.85],500);E([21.25,21.6,21.8],320);E([26.2,26.55],340);E([42.35,42.6],320);E([45.1,45.15,45.2,45.25],700,.06);E([58.8,59.2,59.35,59.5],340);E([64.55,64.77,64.99],520);E([67.85,68.3],380);E([72.08,72.2,72.3],420);E([112.65,112.87,113.09,113.31],420);E([113.15,113.37,113.59,113.81],700,.1);E([96.7,96.82,96.92],260);E([116.1,116.22,116.34,116.46],260)
for t in(10.55,17.62,65.15,44.95):put(thud(),t,.55)
put(boom(),44.95,.35);[put(bell(f),44.95+i*.06,.06) for i,f in enumerate((523,659,784,1047))]
for t in(20.35,24.62,71.75):put(scrib(),t,.10)
for i in range(14):put(beep(1300,.025),22.95+i*.055,.045)               # monitor counting up
put(beep(1500,.12),23.8,.09);put(beep(1500,.12),24.0,.09);put(sweep(.4,1500,350,4),31.65,.12);put(pop(240),32.12,.2);put(beep(1500,.1),32.8,.09)
put(sweep(.6,300,900,1.5),34.15,.09);put(sweep(.6,800,250,1.5),35.55,.09)
for t in(37.7,38.05,38.4,56.3,56.6,56.9):put(beep(760,.16),t,.035);put(beep(1010,.16),t+.17,.035)   # ambulance
for i in range(5):put(beep(1050,.07),40.95+i*.27,.05,.4)
for i in range(18):put(beep(g.uniform(1800,3800),.02)+pop(g.uniform(500,900))[:len(tt(.02))],42.7+g.uniform(0,1.3),.07,g.uniform(-.8,.8))
for i in range(9):put(thud(),74.65+i*.15,.13,(-1)**i*.6)
put(noise(1.6,300,1500,hump),82.4,.22);[put(pop(g.uniform(300,700)),82.6+i*.09,.07,g.uniform(-.7,.7)) for i in range(13)]
[put(bell(f,2),84.35+i*.16,.05,(-1)**i*.4) for i,f in enumerate((1047,880,784,659))]
[put(thud(),85.75+i*.1,.4,-.5+.5*i) for i in range(3)]
hb=lambda:sweep(.16,95,48,14)
for t in np.arange(25.0,25.8,.52).tolist()+[26.3,27.1]+np.arange(120.8,122,.6).tolist():put(hb(),t,.4);put(hb(),t+.17,.28)
for t in(125.2,128.75):put(noise(.7,3000,900,lambda u:np.exp(-u*7)),t,.4);put(thud(),t,.4)
ir=g.standard_normal((int(1.3*sr),2))*np.exp(-tt(1.3)*4.4)[:,None];ir/=np.sqrt((ir**2).sum(0));L=L+.22*np.stack([fftconvolve(L[:,c],ir[:,c])[:n] for c in(0,1)],1)
# soft chord under the end card, which runs past the source audio
t=np.arange(n)/sr;e=np.clip((t-128.4)/.8,0,1)*np.clip((D-t)/.7,0,1)
for f in(98,147,196,294,392,494):
    for c in(0,1):L[:,c]+=.035*np.sin(2*np.pi*f*(1+(c-.5)*.003)*t)*e*(150/(f+100))
L*=np.clip((D-t)/.3,0,1)[:,None];print('peak',abs(L).max());wavfile.write(sys.argv[1],sr,(np.tanh(L)*32767).astype(np.int16))

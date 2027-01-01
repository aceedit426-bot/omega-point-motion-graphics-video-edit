"""python3 render.py [chapter numbers...]   renders those chapters (default all), then joins tutorial.mp4
   python3 render.py --check N,sec N,sec ... saves stills;  --durations prints lengths"""
import sys,glob,subprocess as sp,os,numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.io import wavfile
from engine import *; from engine import WORDS,ISSUES
import chapters as C
WK=HERE+'/work'; OUT=HERE+'/chapters'; SR=48000
def prep():
    os.makedirs(FR,exist_ok=True); os.makedirs(OUT,exist_ok=True)
    if not os.path.exists(f'{FR}/0734.png'): sp.check_call(['ffmpeg','-v','error','-i',HERE+'/edit.mp4','-frames:v','738','-start_number','0',FR+'/%04d.png'])
    if not os.path.exists(WK+'/edit.wav'): sp.check_call(['ffmpeg','-v','error','-i',HERE+'/edit.mp4','-t','24.6','-ar',str(SR),'-ac','2',WK+'/edit.wav'])
def click():
    n=int(.045*SR); t=np.arange(n)/SR; r=np.random.default_rng(1).normal(0,1,n); return .11*(np.sin(2*np.pi*1500*t)*np.exp(-t*130)+.25*r*np.exp(-t*420))
def audio(sc):
    sr,e=wavfile.read(WK+'/edit.wav'); e=e/32768.; tot=sum(s.n for s in sc)*SR//FPS; a=np.zeros((tot,2)); k=click(); o=0
    for s in sc:
        for (t,st,d) in (s.audio or []):
            x=round(st*SR); m=min(round(d*SR),len(e)-x); g=e[x:x+m].copy(); f=int(.012*SR); r=np.linspace(0,1,f)[:,None]; g[:f]*=r; g[-f:]*=r[::-1]; p=o+round(t*SR); a[p:p+m]+=g*.85
        for q in s.finger:
            if q[3] in('tap','down'): p=o+round(q[0]*SR); m=min(len(k),tot-p); a[p:p+m]+=k[:m,None]
        o+=s.n*SR//FPS
    return (np.clip(a,-1,1)*32767).astype(np.int16)
def frame(ch,i,sc=None):
    title,f=C.ALL[ch-1]; sc=sc or f(); arr=np.zeros((H,W,4),np.uint8); s=skia.Surface.MakeRasterDirect(skia.ImageInfo.MakeN32Premul(W,H),arr); draw_frame(s.getCanvas(),ch,title,sc,i); s.flushAndSubmit(); return arr
def capcheck(ch,sc):
    r=[]
    for s in sc:
        for j,(t,x) in enumerate(s.caps):
            e=s.caps[j+1][0] if j+1<len(s.caps) else s.dur
            if x and e-t<.5*len(x.split()): r.append(f'ch{ch} caption too short ({e-t:.1f}s): {x}')
    return r
def part(a):  # one slice of a chapter
    ch,i0,i1,fn=a; sc=C.ALL[ch-1][1]()
    p=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgra','-s',f'{W}x{H}','-r','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-threads','1','-preset','veryfast','-crf','21','-g','60','-bf','2','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',fn],stdin=sp.PIPE)
    for i in range(i0,i1): p.stdin.write(frame(ch,i,sc).tobytes())
    p.stdin.close(); assert p.wait()==0; return ch,sorted(ISSUES)
def join(files,lst,out,wav=None):
    open(lst,'w').write(''.join(f"file '{f}'\n" for f in files)); sp.check_call(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',lst]+(['-i',wav,'-map','0:v','-map','1:a','-c:a','aac','-b:a','192k'] if wav else [])+['-c:v','copy','-movflags','+faststart',out])
if __name__=='__main__':
    prep(); A=sys.argv[1:]
    if A[:1]==['--durations']:
        o=0
        for k,(t,f) in enumerate(C.ALL,1): d=sum(s.n for s in f())/30; print(f'{k:2d} {t:16s} {d:6.2f}  starts {o:7.2f}'); o+=d; [print('   !',x) for x in capcheck(k,f())]
        print('TOTAL',o); sys.exit()
    if A[:1]==['--check']:
        for q in A[1:]:
            ch,t=q.split(','); cv2.imwrite(f'{WK}/c{int(ch):02d}_{float(t):05.1f}.jpg',cv2.resize(frame(int(ch),round(float(t)*30))[...,:3],(432,768),interpolation=cv2.INTER_AREA)); print(q,sorted(ISSUES)); ISSUES.clear()
        sys.exit()
    sel=[int(x) for x in A] or list(range(1,18)); jobs=[]; J={}
    for ch in sel:
        n=sum(s.n for s in C.ALL[ch-1][1]()); k=max(1,round(n/220)); e=[n*j//k for j in range(k+1)]; J[ch]=[f'{WK}/p{ch:02d}_{j:02d}.mp4' for j in range(k)]; jobs+=[(ch,e[j],e[j+1],J[ch][j]) for j in range(k)]
    for ch in sel: [os.remove(p) for p in glob.glob(f'{WK}/p{ch:02d}_*.mp4')]
    with ProcessPoolExecutor(4) as ex: iss=set(x for r in ex.map(part,jobs) for x in [f'ch{r[0]}: {y}' for y in r[1]])
    for ch in sel: wavfile.write(f'{WK}/a{ch:02d}.wav',SR,audio(C.ALL[ch-1][1]())); join(J[ch],f'{WK}/l{ch}.txt',f'{OUT}/ch{ch:02d}.mp4',f'{WK}/a{ch:02d}.wav')
    F=[f'{OUT}/ch{k:02d}.mp4' for k in range(1,18)]
    if all(map(os.path.exists,F)):
        wavfile.write(WK+'/all.wav',SR,np.concatenate([wavfile.read(f'{WK}/a{k:02d}.wav')[1] for k in range(1,18)])); join([p for k in range(1,18) for p in sorted(glob.glob(f'{WK}/p{k:02d}_*.mp4'))],WK+'/all.txt',HERE+'/tutorial.mp4',WK+'/all.wav'); print('joined tutorial.mp4')
    print('\n'.join(sorted(iss)) or 'no text-rule issues')

# Independent check on the delivered file: when does each word actually light up, versus the voice in the same file?
import subprocess as sp,numpy as np,json,sys
f=sys.argv[1];w,h=270,480
p=sp.Popen(['ffmpeg','-v','error','-i',f,'-vf',f'scale={w}:{h}:flags=area','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=sp.PIPE)
O=[];D=[];last=None
while True:
    b=p.stdout.read(w*h*3)
    if len(b)<w*h*3:break
    a=np.frombuffer(b,np.uint8).reshape(h,w,3).astype(int);O.append(((a[...,0]-a[...,2])>70).sum());D.append(0 if last is None else np.abs(a-last).mean());last=a
O=np.array(O);D=np.array(D)
au=np.frombuffer(sp.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
e=np.array([np.sqrt(np.mean(au[i:i+160]**2)) for i in range(0,len(au)-160,160)])
W=json.load(open('words_final.json'));r=[]
for i,(x,a,b) in enumerate(W):
    if i and a-W[i-1][2]<.42:continue
    n=int((a-.3)*30);on=next(k for k in range(n,n+30) if O[k]>3)/30
    z=int((a-.25)*100);th=.05*e.max();ao=next(k for k in range(z,z+60) if e[k]>th)/100
    r.append((x,round(on-a,3),round(on-ao,3)))
print('phrase starts: word, light-up minus aligned onset, minus audio energy onset');print(r)
print('frames',len(O),'max mean frame diff',D[1:].max().round(2),'black end',a.max() if False else last.max())
for s,t in[(2.25,2.3),(15.55,15.7),(23.8,23.82),(28.9,28.95),(47.9,48.8)]:print('stillness',s,D[int(s*30):int(t*30)+1].max().round(3))

# On the delivered MP4: footage present in every frame, captions light on the word, loudness, black check
import subprocess as sp,numpy as np,json,sys
f=sys.argv[1];w,h=270,480
def rd(f,vf):return sp.Popen(['ffmpeg','-v','error','-i',f,'-vf',vf,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=sp.PIPE)
p=rd(f,f'scale={w}:{h}:flags=area');q=rd('../src.mp4',f'fps=30,scale={w}:488:flags=area,crop={w}:{h}:0:0');G=[];C=[];B=[]
while True:
    b=p.stdout.read(w*h*3)
    if len(b)<w*h*3:break
    a=np.frombuffer(b,np.uint8).reshape(h,w,3).astype(float);z=a[270:460];G.append(((z[...,0]>215)&(z[...,1]>150)&(z[...,2]<135)).sum());B.append(a.mean())
    s=q.stdout.read(w*h*3)
    if len(s)==w*h*3:
        s=np.frombuffer(s,np.uint8).reshape(h,w,3).astype(float);x=a[40:250,70:200].mean(2).ravel();y=s[40:250,70:200].mean(2).ravel();C.append(np.corrcoef(x,y)[0,1])
C=np.array(C[10:1385]);G=np.array(G);B=np.array(B);W=json.load(open('words_final.json'))
print('frames',len(G),'| footage correlation with source, speaker area: min %.2f median %.2f'%(C.min(),np.median(C)),'| darkest frame between fades',B[15:1460].min().round(1),'| last',B[-1])
r=[]
for i,(x,a,b) in enumerate(W):
    if i and a-W[i-1][2]<.42:continue
    n=int((a-.2)*30);k=next((k for k in range(n,n+24) if G[k]>max(G[n-2:n+1].min(),0)+3),None);r.append((x,None if k is None else round(k/30-a,3)))
print(r)

import onnxruntime as ort,numpy as np,cv2,sys,json,os
k=int(sys.argv[1])
C=json.load(open('cuts.json'));sh=[(a,b) for a,b in zip(C,C[1:]) if a>=211 and b<=3857]
sh.sort(key=lambda s:s[0]-s[1]);L=[0]*4;B=[[] for _ in L]
for s in sh:
    j=L.index(min(L));L[j]+=s[1]-s[0];B[j].append(s)
o=ort.SessionOptions();o.intra_op_num_threads=1;o.inter_op_num_threads=1
s=ort.InferenceSession('models/rvm.onnx',o,providers=['CPUExecutionProvider'])
for a,b in B[k]:
    rec=[np.zeros((1,1,1,1),np.float32)]*4
    for i in [a+j for j in range(5,0,-1) if a+j<b]+list(range(a,b)):
        im=cv2.imread(f'src/{i+1:05d}.jpg')[:,:,::-1].astype(np.float32)/255
        f,p,*rec=s.run(None,dict(src=im.transpose(2,0,1)[None],r1i=rec[0],r2i=rec[1],r3i=rec[2],r4i=rec[3],downsample_ratio=np.array([0.4],np.float32)))
        cv2.imwrite(f'pha/{i+1:05d}.png',(p[0,0]*255+.5).astype(np.uint8))
print('ok',k)

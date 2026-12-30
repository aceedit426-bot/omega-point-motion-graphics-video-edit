import onnxruntime as ort,numpy as np,cv2,sys
a,b,reset=map(int,sys.argv[1:4])  # frames [a,b), warmup from a-reset
o=ort.SessionOptions();o.intra_op_num_threads=1;o.inter_op_num_threads=1
s=ort.InferenceSession('models/rvm.onnx',o,providers=['CPUExecutionProvider'])
rec=[np.zeros((1,1,1,1),np.float32)]*4
def run(i,save):
    global rec
    im=cv2.imread(f'src/{i+1:05d}.jpg')[:,:,::-1].astype(np.float32)/255
    f,p,*rec=s.run(None,dict(src=im.transpose(2,0,1)[None],r1i=rec[0],r2i=rec[1],r3i=rec[2],r4i=rec[3],downsample_ratio=np.array([0.375],np.float32)))
    if save:
        p=p[0,0];f=f[0].transpose(1,2,0)
        c=np.where(p[...,None]>.98,im,f)
        cv2.imwrite(f'fgr/{i:05d}.jpg',(c[:,:,::-1].clip(0,1)*255+.5).astype(np.uint8),[1,96])
        cv2.imwrite(f'pha/{i:05d}.png',(p*255+.5).astype(np.uint8))
if reset==0:
    for k in range(6): run(a+6-k,False)
for i in range(a-reset,a): run(i,False)
for i in range(a,b): run(i,True)

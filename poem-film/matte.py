import onnxruntime as ort,numpy as np,cv2,sys
a,b=map(int,sys.argv[1:3])
o=ort.SessionOptions();o.intra_op_num_threads=1;o.inter_op_num_threads=1
s=ort.InferenceSession('models/rvm.onnx',o);rec=[np.zeros((1,1,1,1),np.float32)]*4
def run(i,save):
    global rec
    im=cv2.imread(f'src/{i+1:05d}.jpg')[:,:,::-1].astype(np.float32)/255
    f,p,*rec=s.run(None,dict(src=im.transpose(2,0,1)[None],r1i=rec[0],r2i=rec[1],r3i=rec[2],r4i=rec[3],downsample_ratio=np.array([0.5],np.float32)))
    if save:cv2.imwrite(f'pha/{i:05d}.png',(p[0,0]*255+.5).astype(np.uint8))
for k in range(12,0,-1): run(max(a-k,0) if a else k,False)
for i in range(a,b):run(i,True)

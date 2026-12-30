import cv2,numpy as np
prev=None
for i in range(1005):
    im=cv2.imread(f'src/{i+1:05d}.jpg')
    if im is None: print('end',i);break
    g=cv2.resize(im,(160,90)).astype(float)
    if prev is not None and np.abs(g-prev).mean()>6: print(i,np.abs(g-prev).mean())
    prev=g

import sherpa_onnx as s,numpy as np
from scipy.io import wavfile
sr,x=wavfile.read('s44.wav');x=np.ascontiguousarray((x[5*sr:81*sr].astype(np.float32)/32768).T)
c=s.OfflineSourceSeparationConfig(model=s.OfflineSourceSeparationModelConfig(uvr=s.OfflineSourceSeparationUvrModelConfig(model='models/sep/uvr.onnx'),num_threads=2))
o=s.OfflineSourceSeparation(c).process(sample_rate=sr,samples=x)
for k,st in enumerate(o.stems):
    d=np.asarray(st.data);print(k,d.shape,np.sqrt((d**2).mean()));wavfile.write(f'stem{k}.wav',o.sample_rate,d.T.astype(np.float32))

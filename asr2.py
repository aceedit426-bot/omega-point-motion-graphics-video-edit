import sherpa_onnx,wave,numpy as np,glob,json
d=glob.glob('models/p/*/')[0]
r=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',joiner=d+'joiner.int8.onnx',tokens=d+'tokens.txt',num_threads=4,model_type='nemo_transducer')
w=wave.open('a.wav');x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
s=r.create_stream();s.accept_waveform(16000,x);r.decode_stream(s)
W=[]
for t,ts in zip(s.result.tokens,s.result.timestamps):
    if t.startswith(' ') or not W: W.append([round(ts,2),t.strip()])
    else: W[-1][1]+=t
json.dump(W,open('words.json','w'));print(' '.join(f'{a}:{b}' for a,b in W))

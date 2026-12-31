import sherpa_onnx,wave,numpy as np,glob,json
d=glob.glob('models/p/*/')[0]
r=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',joiner=d+'joiner.int8.onnx',tokens=d+'tokens.txt',num_threads=1,model_type='nemo_transducer')
w=wave.open('v.wav');x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
rms=[int(1000*np.sqrt((x[i:i+4000]**2).mean())) for i in range(5*16000,81*16000,4000)];print('RMS/.25s from5s',rms)
for a,b in [(5,81),(5,20),(12,27),(20,35),(27,42),(35,50),(42,57),(50,65),(62,81)]:
    s=r.create_stream();s.accept_waveform(16000,x[a*16000:b*16000]);r.decode_stream(s);W=[]
    for t,ts in zip(s.result.tokens,s.result.timestamps):
        if t.startswith(' ') or not W: W.append([round(ts+a,2),t.strip()])
        else: W[-1][1]+=t
    print(a,b,' '.join(f'{p}:{q}' for p,q in W))

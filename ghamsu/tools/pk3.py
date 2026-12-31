import sherpa_onnx,wave,numpy as np,glob,sys
d=glob.glob('models/p/*/')[0];r=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',joiner=d+'joiner.int8.onnx',tokens=d+'tokens.txt',num_threads=1,model_type='nemo_transducer')
X=[np.frombuffer(wave.open(f+'.wav').readframes(10**9),np.int16).astype(np.float32)/32768 for f in('v','mixv','a')]
for A,B in eval(sys.argv[1]):
  for a in np.arange(A,B,.5):
   for L in(1.8,3):
    o=[]
    for x in X:
        y=np.concatenate([np.zeros(4800,np.float32),x[int(a*16000):int((a+L)*16000)],np.zeros(8000,np.float32)]);s=r.create_stream();s.accept_waveform(16000,y);r.decode_stream(s);o.append(s.result.text.strip()[:60])
    if any(o):print(a,L,' | '.join(o),flush=True)

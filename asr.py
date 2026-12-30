import sherpa_onnx,wave,numpy as np
d='models/w/sherpa-onnx-whisper-small.en/small.en-'
r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',tokens=d+'tokens.txt',num_threads=2)
w=wave.open('a.wav');x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
for a,b in [(0,10.5),(10.5,22.45),(22.45,33.6)]:
    s=r.create_stream();s.accept_waveform(16000,x[int(a*16000):int(b*16000)]);r.decode_stream(s);print(a,s.result.text)

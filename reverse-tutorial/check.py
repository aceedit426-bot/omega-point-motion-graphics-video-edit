"""Independent check: a speech recogniser listens to FILE and its word starts are compared with the caption times."""
import json,re,subprocess,numpy as np,sherpa_onnx,difflib,sys
d=sys.argv[1]+"/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8/";n=lambda w:re.sub(r"[^a-z0-9]","",w.lower())
r=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=d+"encoder.int8.onnx",decoder=d+"decoder.int8.onnx",joiner=d+"joiner.int8.onnx",tokens=d+"tokens.txt",num_threads=4,model_type="nemo_transducer")
pcm=np.frombuffer(subprocess.run(["ffmpeg","-loglevel","error","-i",sys.argv[2],"-ar","16000","-ac","1","-f","f32le","-"],capture_output=True).stdout,dtype=np.float32)
tot=0;D=[]
for l in json.load(open("build/timing.json"))["lines"]:
    o=max(0,l[0][1]-.4);s=r.create_stream();s.accept_waveform(16000,pcm[int(o*16000):int((l[-1][2]+.4)*16000)]);r.decode_stream(s);h=[]
    for t,a in zip(s.result.tokens,s.result.timestamps):
        if t.startswith((" ","▁")) or not h:h.append([t.strip(" ▁"),a+o])
        else:h[-1][0]+=t
    a=[n(w[0]) for w in l];b=[n(w[0]) for w in h];ds=[h[m.b+i][1]-l[m.a+i][1] for m in difflib.SequenceMatcher(None,a,b,autojunk=False).get_matching_blocks() for i in range(m.size)]
    tot+=len(a);D+=ds
    if len(ds)<len(a):print("script:"," ".join(w[0] for w in l),"\n heard:",s.result.text)
D=np.array(D);print("words",tot,"matched",len(D),"median %.3f p95 %.3f max %.3f"%(np.median(D),np.percentile(abs(D),95),abs(D).max()))

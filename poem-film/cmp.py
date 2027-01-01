import json,numpy as np
U=json.load(open('utt.json'));out=[]
for i,(a,b,t) in enumerate(U):
    R=[[ (a+s,a+e,w) for s,e,w in json.load(open(f'ali/{n}/{n}_{i:02d}.json'))['tiers']['words']['entries'] if w and w!='<eps>'] for n in('raw','d12','d20')]
    for k,w in enumerate(t.split()):
        s=[r[k][0] for r in R];e=[r[k][1] for r in R]
        m=[float(np.median(s)),float(np.median(e))];out.append([w]+[round(v,3) for v in m])
        print(f"{w:10} {m[0]:6.2f}-{m[1]:6.2f}", '' if max(s)-min(s)<.06 and max(e)-min(e)<.1 else '   <<< s '+' '.join(f'{v:.2f}' for v in s)+' e '+' '.join(f'{v:.2f}' for v in e))
json.dump(out,open('mfa.json','w'))

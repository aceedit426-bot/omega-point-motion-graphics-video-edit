import soundfile as sf,os,json
U=[(0.4,2.5,"hello everyone"),(2.45,3.95,"we made it"),(3.95,5.5,"not by luck"),(5.5,7.35,"not by strength"),(7.3,9.72,"but by grace that carried us"),(9.55,11.3,"through every tear"),(11.25,12.75,"every prayer"),(12.7,15.8,"and every night we thought it was over"),(15.75,18.1,"twenty twenty six cut us"),(18.05,20.15,"it broke us a little"),(20.1,22.0,"it still buries us"),(21.95,23.95,"but look at us now"),(23.9,25.85,"we are still standing"),(25.8,27.35,"still breathing"),(27.3,28.95,"still believing"),(28.9,31.85,"this year i don't just wish you money"),(31.8,34.35,"i wish you peace of mind"),(34.3,36.2,"joy in your heart"),(36.1,39.2,"and doors open without struggle"),(39.1,41.15,"i'm very grateful"),(41.1,43.45,"happy new year to everyone"),(43.35,47.1,"twenty twenty seven we are coming with faith")]
json.dump(U,open('utt.json','w'))
for n,f in [('raw','raw16.wav'),('d12','df12/16.wav'),('d20','df20/16.wav')]:
    x,r=sf.read(f);os.makedirs('corp/'+n,exist_ok=True)
    for i,(a,b,t) in enumerate(U):
        sf.write(f'corp/{n}/{n}_{i:02d}.wav',x[int(a*r):int(b*r)],r);open(f'corp/{n}/{n}_{i:02d}.lab','w').write(t)

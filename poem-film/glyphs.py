# Outlines + advances + kerning per weight master, so every letter can change weight continuously
import json,uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as inst
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.cu2quPen import Cu2QuPen
chars="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,’ "
F={'serif':('fonts/newsreader/package/files/newsreader-latin-standard-normal.woff2',{'opsz':72},[200,300,400,500,600,700,800]),
   'sans':('fonts/instrument-sans/package/files/instrument-sans-latin-standard-normal.woff2',{'wdth':100},[400,500,600,700])}
out={}
for n,(p,pin,ws) in F.items():
    out[n]={'w':ws,'m':[]}
    for w in ws:
        f=TTFont(p);print(n,w,[(a.axisTag,a.minValue,a.maxValue) for a in f['fvar'].axes]) if w==ws[0] else 0
        f=inst(f,{**pin,'wght':w},overlap=False);f.flavor=None;f.save('t.ttf');f=TTFont('t.ttf');gs=f.getGlyphSet();cm=f.getBestCmap();u=f['head'].unitsPerEm
        hf=hb.Font(hb.Face(open('t.ttf','rb').read()));fe={'liga':False,'clig':False,'dlig':False,'lnum':True,'calt':False}
        def shp(t):
            b=hb.Buffer();b.add_str(t);b.guess_segment_properties();hb.shape(hf,b,fe);return b
        G={};K={};order=f.getGlyphOrder()
        for c in chars:
            b=shp(c);g=order[b.glyph_infos[0].codepoint];pen=DecomposingRecordingPen(gs);gs[g].draw(pen);ops=[]
            for o,a in pen.value:
                ops.append([o,[[v/u for v in q] if q else None for q in a]])
            G[c]={'a':b.glyph_positions[0].x_advance/u,'o':ops}
        for a in chars:
            for c in chars:
                b=shp(a+c);k=sum(q.x_advance for q in b.glyph_positions)/u-G[a]['a']-G[c]['a']
                if abs(k)>1e-5:K[a+c]=k
        out[n]['m'].append({'g':G,'k':K});os2=f['OS/2'];out[n]['cap']=os2.sCapHeight/u;out[n]['x']=os2.sxHeight/u
json.dump(out,open('glyphs.json','w'));print({n:(o['cap'],o['x']) for n,o in out.items()})

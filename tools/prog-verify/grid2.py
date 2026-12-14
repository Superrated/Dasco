import mido,glob,statistics as st
ROOT='/tmp/corpus/dasco-corpus-and-metrics/corpus/disco-reference-midi/midi'
files=sorted(glob.glob(ROOT+'/*.mid')+glob.glob(ROOT+'/*/*.mid'))
rows=[]
for f in files:
    m=mido.MidiFile(f);tpb=m.ticks_per_beat;on=[]
    for tr in m.tracks:
        t=0
        for msg in tr:
            t+=msg.time
            if msg.type=='note_on' and msg.velocity>0: on.append(t/tpb)
    if not on: continue
    g16=sum(abs(x*4-round(x*4))<0.08 for x in on)/len(on)
    g12=sum(abs(x*3-round(x*3))<0.08 for x in on)/len(on)
    gb=sum(abs(x-round(x))<0.1 for x in on)/len(on)   # near a beat
    # beat-phase spread: if unquantized live, phase of onsets is uniform
    import math
    ph=[x%1 for x in on]; c=sum(math.cos(2*math.pi*p) for p in ph)/len(ph); s=sum(math.sin(2*math.pi*p) for p in ph)/len(ph)
    rows.append((f.split('/')[-1][:40],round(g16,2),round(g12,2),round((c*c+s*s)**.5,2)))
low=[r for r in rows if r[1]<0.7]
print('low-16th files',len(low)); print('of which triplet-grid >0.7:',sum(r[2]>0.7 for r in low),' 16th or 12th >=0.7:',sum(max(r[1],r[2])>=0.7 for r in low))
print('neither grid (likely unquantized):',sum(max(r[1],r[2])<0.5 for r in rows))
for r in sorted(rows,key=lambda r:max(r[1],r[2]))[:12]: print(r)

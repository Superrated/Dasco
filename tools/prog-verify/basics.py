import mido,glob,collections,os
ROOT='/tmp/corpus/dasco-corpus-and-metrics/corpus/disco-reference-midi/midi'
files=sorted(glob.glob(ROOT+'/*.mid')+glob.glob(ROOT+'/*/*.mid'))
print(len(files))
ts=collections.Counter();grid=[];tempos=[];nb=[]
for f in files:
    try:m=mido.MidiFile(f)
    except Exception as e: print('bad',f);continue
    tpb=m.ticks_per_beat;sigs=set();on=[];tc=0
    for tr in m.tracks:
        t=0
        for msg in tr:
            t+=msg.time
            if msg.type=='time_signature': sigs.add((msg.numerator,msg.denominator))
            if msg.type=='set_tempo': tc+=1
            if msg.type=='note_on' and msg.velocity>0 and msg.channel!=9: on.append(t/tpb)
    ts[tuple(sorted(sigs)) or ('none',)]+=1
    if on:
        g=sum(1 for x in on if abs(x*4-round(x*4))<0.08)/len(on); grid.append(g); nb.append(max(on)/4)
    tempos.append(tc)
print('time sigs',ts.most_common(8))
import statistics as st
print('on-16th-grid share: median',round(st.median(grid),3),' files <0.7:',sum(g<0.7 for g in grid),' <0.9:',sum(g<0.9 for g in grid))
print('tempo events per file median',st.median(tempos),' files with >20 tempo events:',sum(t>20 for t in tempos))
print('bars median',round(st.median(nb)))

"""Juno-106 factory patches as reference numbers for Dasco's hook patches.
Reads (as data, nothing is executed) the KR-106 project's decoded factory table and measured filter table,
and re-computes with the formulas documented in its headers. Output: per patch, the filter in harmonics of
the SOUNDING note (so it compares with tools/hook-params), envelope times, waves, chorus."""
import re,sys,math,json,csv
import os
R=os.environ.get('KR106','/home/claude/ref/kr106/')  # a clone of github.com/kayrockscreenprinting/ultramaster_kr106 (GPL-3), read as data only
hz=[float(x) for x in re.findall(r'[-+]?\d+\.\d+(?:[eE][-+]?\d+)?',open(R+'Source/DSP/J106DACHzTable.h').read().split('kV4Hz[kV4HzSize] = {')[1].split('};')[0])]
assert len(hz)==4096,len(hz)
def mul(c,v): return (c*v)>>8
def cutoff(freq,env,kbd,lvl,note,inv=False):
    ea=int(freq*127+.5)<<7; em=int(env*127+.5)*2; kt=int(kbd*127+.5)*2
    se=mul(em,int(lvl*0x3FFF)); ea=ea-se if inv else ea+se
    ps=((note<<8)>>2)+((note<<8)>>3)
    ea+= mul(kt,ps-0x1680) if ps>0x1680 else -mul(kt,0x1680-ps)
    ea=max(0,min(0x3FFF,ea)); return hz[ea>>2]
TICK=1000/4.2335
def atk_ms(s):
    if s<0.003937: inc=0x3FFF
    elif s<=0.5: inc=int(8192/(s*127)+.5)
    elif s<=0.681102: inc=int(305.03-352.26*s+.5)
    elif s<=0.846457: inc=int(194.74-190.50*s+.5)
    elif s<=0.956693: inc=int(86.37-62.52*s+.5)
    else: inc=max(int(148-127*s+.5),1)
    return 1+((0x3FFF+inc-1)//inc-1)*1000/TICK
tab=[0x1000]
for n,st in zip([4,1,10,28,22,58,4],[0x2000,0x1000,0x800,0x80,0xC,0x4,0x1]):
    for _ in range(n): tab.append((tab[-1]+st)&0xFFFF)
def dr_ms(s):
    c=tab[max(0,min(127,int(s*127+.5)))]/65536; return max(1.5,math.log(0.1)/math.log(c)/TICK*1000)
cat={r['Name']:r['Category'] for r in csv.DictReader(open(R+'preset_categories.csv'))}
out=[]
for m in re.finditer(r'MakePreset\("([^"]+)",\s*(.*?)\);',open(R+'KR106_Presets.h').read()):
    name=m.group(1); v=[float(x) for x in m.group(2).split(',')]
    if not re.match(r'[AB]\d\d ',name): continue
    (bd,bv,arp,lr,ld,dl,pwm,sub,noise,hpf,f,res,env,vl,kbd,vca,A,D,S,Rr,tr,hold,arpOn,pulse,saw,subsw,choOff,ch1,ch2,octv,am,ar,lm,pm,inv,vcam)=v[:36]
    o=int(octv)-1; h={}
    for lab,P in (('C4',60),('C5',72),('C6',84)):
        key=P-12*o; f0=440*2**((P-69)/12)
        h[lab]=(cutoff(f,env,kbd,S,key,inv>0)/f0, cutoff(f,env,kbd,1,key,inv>0)/f0)
    out.append(dict(name=name,cat=cat.get(name,''),saw=int(saw),pulse=int(pulse),pwm=round(pwm,2),sub=round(sub,2) if subsw or sub else 0,noise=round(noise,2),hpf=int(hpf),oct=o,
      res=round(res,2),env=round(env,2),kbd=round(kbd,2),inv=int(inv),susH={k:round(a,1) for k,(a,b) in h.items()},peakH={k:round(b,1) for k,(a,b) in h.items()},
      A=round(atk_ms(A)),D=round(dr_ms(D)),S=round(S,2),R=round(dr_ms(Rr)),chorus=0 if choOff else (3 if ch1 and ch2 else 2 if ch2 else 1 if ch1 else 0),gate=int(vcam)))
json.dump(out,open(os.environ.get('OUT','/tmp/juno106.json'),'w'),indent=0)  # kept out of the repo: the patch values are Roland's
want=sys.argv[1].split(',') if len(sys.argv)>1 else ['Brass','Lead','Strings','Pad']
print('%-22s %-8s %-10s %3s %4s | %-15s %-15s | %4s %4s %5s %4s %5s | %s'%('patch','cat','waves','oct','res','sus harm C4/5/6','peak harm','kbd','A ms','D ms','S','R ms','cho'))
for p in out:
    if p['cat'] not in want: continue
    w=('saw' if p['saw'] else '')+('+pls' if p['pulse'] else '')+('+sub%.1f'%p['sub'] if p['sub'] else '')
    print('%-22s %-8s %-10s %+3d %4.2f | %-15s %-15s | %4.2f %4d %5d %4.2f %5d | %s'%(p['name'][:22],p['cat'][:8],w,p['oct'],p['res'],'/'.join('%.1f'%p['susH'][k] for k in('C4','C5','C6')),'/'.join('%.0f'%p['peakH'][k] for k in('C4','C5','C6')),p['kbd'],p['A'],p['D'],p['S'],p['R'],['off','I','II','I+II'][p['chorus']]))
import statistics as st
for c in sorted(set(p['cat'] for p in out)):
    g=[p for p in out if p['cat']==c]
    print('%-10s n=%2d  median sus harm C5 %5.1f  peak %5.1f  res %.2f  kbd %.2f  A %4d  D %5d  R %5d  chorus on %d%%  saw %d%% sub %d%%'%(c,len(g),st.median(p['susH']['C5'] for p in g),st.median(p['peakH']['C5'] for p in g),st.median(p['res'] for p in g),st.median(p['kbd'] for p in g),st.median(p['A'] for p in g),st.median(p['D'] for p in g),st.median(p['R'] for p in g),100*sum(p['chorus']>0 for p in g)/len(g),100*sum(p['saw'] for p in g)/len(g),100*sum(p['sub']>0 for p in g)/len(g)))

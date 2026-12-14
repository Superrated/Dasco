import sys,os,glob,json,struct,statistics,collections,urllib.parse
sys.path.insert(0,sys.argv[1]+'/analyzer')
from analyze import parse_midi, classify
D=sys.argv[1]
def tempo(path):
    d=open(path,'rb').read();i=d.find(b'\xff\x51\x03')
    return round(60e6/int.from_bytes(d[i+3:i+6],'big')) if i>0 else None
def world_map():
    m={}
    for f in glob.glob(D+'/metrics-*.json'):
        for x in json.load(open(f)): m[x['name']]=f.split('metrics-')[1][:-5]
    return m
W=world_map()
res=[]
for f in sorted(glob.glob(D+'/midi/**/*.mid',recursive=True)):
    nm=os.path.basename(f)
    try: notes=parse_midi(f)
    except Exception as e: continue
    lab=classify(notes)
    parts=collections.defaultdict(list)
    for n in notes:
        if n['ch']==9: continue
        p=n.get('prog'); name=(n.get('name') or '').lower()
        L=lab.get(n['part'])
        if L=='bass': parts['bass'].append(n)
        elif L=='lead': parts['lead'].append(n)
        if (p is not None and 40<=p<=51) or 'string' in name: parts['strings'].append(n)
    sub=os.path.relpath(f,D+'/midi').split('/');row={'f':nm,'path':os.path.relpath(f,D+'/midi'),'world':sub[0] if len(sub)>1 else 'classic','bpm':tempo(f)}
    for k,ns in parts.items():
        if len(ns)<16: continue
        ps=sorted(x['midi'] for x in ns)
        p5,p95=ps[int(.05*len(ps))],ps[int(.95*len(ps))-1]
        win=collections.defaultdict(list)
        for x in ns: win[int(x['start']//16)].append(x['midi'])
        spans=[max(v)-min(v) for v in win.values() if len(v)>=6]
        if not spans: continue
        spans.sort()
        row[k]={'full':p95-p5,'win_med':statistics.median(spans),'win_p90':spans[int(.9*(len(spans)-1))],'low':p5,'high':p95}
    res.append(row)
json.dump(res,open(os.environ.get('OUT','.')+'/rng.json','w'))
for k in ('bass','lead','strings'):
    r=[x[k] for x in res if k in x]
    if not r: continue
    q=lambda a,p: sorted(a)[int(p*(len(a)-1))]
    wm=[x['win_med'] for x in r]; wp=[x['win_p90'] for x in r]; fu=[x['full'] for x in r]
    print(f"{k}: files {len(r)} | 4-bar span median {q(wm,.5)} (p75 {q(wm,.75)}, p90 {q(wm,.9)}) | busiest 4 bars per song: median {q(wp,.5)} p90 {q(wp,.9)} | whole-song p5-p95 median {q(fu,.5)} p90 {q(fu,.9)} | low median {q([x['low'] for x in r],.5)} high median {q([x['high'] for x in r],.5)}")

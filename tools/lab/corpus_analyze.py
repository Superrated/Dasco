#!/usr/bin/env python3
"""Reusable groove/MIDI analyzer for Disco Dasco reference work.

Inputs: .mid files, directories of .mid, Dasco render JSON ({grooves:[{i,cards,ev:[[part,t,midi,dur,vel],...]}]}).
Outputs: table (default), --json, --csv. Metrics selectable with --metrics a,b,c.

Method (same as Forget Me Nots analysis 2026-12-12): bin sounding notes to 16th
steps, count cross-part note pairs per step; clash = pitch classes a semitone
apart. close = |m1-m2|<=13; held = both notes >=1 beat; held-exact = held and
|m1-m2|==1. Drums (MIDI ch 10 / parts drums,perc) excluded from clash.
"""
import argparse, collections, csv, hashlib, io, json, os, statistics, struct, sys

# ---------- MIDI parsing (no deps) ----------
def parse_midi(path):
    d = open(path, 'rb').read()
    if d[:4] != b'MThd': raise ValueError('not MIDI')
    fmt, ntrk, div = struct.unpack('>HHH', d[8:14])
    if div & 0x8000: div = 480  # SMPTE, approximate
    pos, notes, programs, names = 14, [], {}, {}
    for tr in range(ntrk):
        if d[pos:pos+4] != b'MTrk': break
        ln = struct.unpack('>I', d[pos+4:pos+8])[0]; data = d[pos+8:pos+8+ln]; pos += 8+ln
        t = i = status = 0; on = {}
        def vlq(i):
            v = 0
            while True:
                b = data[i]; i += 1; v = (v << 7) | (b & 127)
                if not b & 128: return v, i
        while i < len(data):
            dt, i = vlq(i); t += dt
            if i >= len(data): break
            if data[i] & 128: status = data[i]; i += 1
            hi, ch = status & 0xf0, status & 15
            if status == 0xff:
                typ = data[i]; i += 1; ln2, i = vlq(i)
                if typ == 0x03: names[tr] = data[i:i+ln2].decode('utf-8', 'ignore')
                i += ln2
            elif status in (0xf0, 0xf7):
                ln2, i = vlq(i); i += ln2
            elif hi in (0x90, 0x80):
                note, vel = data[i], data[i+1]; i += 2
                if hi == 0x90 and vel > 0: on.setdefault((ch, note), []).append(t)
                elif on.get((ch, note)):
                    s = on[(ch, note)].pop(0)
                    notes.append({'part': f't{tr}c{ch}', 'ch': ch, 'start': s/div, 'dur': max(t-s, 1)/div, 'midi': note})
            elif hi == 0xc0:
                programs[(tr, ch)] = data[i]; i += 1
            elif hi == 0xd0: i += 1
            else: i += 2
    for n in notes:
        n['prog'] = programs.get((int(n['part'][1:].split('c')[0]), n['ch']))
        n['name'] = names.get(int(n['part'][1:].split('c')[0]), '')
    return notes  # times in beats

def load_render(path):
    r = json.load(open(path)); out = []
    for g in r['grooves']:
        ev = g['ev']; t0 = min(e[1] for e in ev); t1 = max(e[1]+e[3] for e in ev)
        beat = (t1-t0)/32.0  # 8 bars
        notes = [{'part': e[0], 'ch': 9 if e[0] in ('drums', 'perc') else 0,
                  'start': (e[1]-t0)/beat, 'dur': e[3]/beat, 'midi': e[2], 'prog': None, 'name': e[0]} for e in ev]
        out.append((f"{os.path.basename(path)}:groove{g['i']}", notes))
    return out

# ---------- part classification ----------
def classify(notes):
    """Label each part bass/lead/other by program, name, register."""
    by = collections.defaultdict(list)
    for n in notes:
        if n['ch'] != 9: by[n['part']].append(n)
    labels = {}
    for p, ns in by.items():
        prog, name = ns[0].get('prog'), (ns[0].get('name') or '').lower()
        med = statistics.median(n['midi'] for n in ns)
        if (prog is not None and 32 <= prog <= 39) or 'bass' in name or med < 48: labels[p] = 'bass'
        elif 'vocal' in name or 'lead' in name or 'melody' in name or (prog is not None and 80 <= prog <= 87): labels[p] = 'lead'
        else: labels[p] = p if p in ('lead', 'bass', 'keys', 'chank', 'hstr') else 'other'
    if 'lead' not in labels.values() and by:
        cand = max(by, key=lambda p: statistics.median(n['midi'] for n in by[p]))
        if labels.get(cand) != 'bass': labels[cand] = 'lead'
    return labels


# ---------- groove-generation metrics, main bars, arrangement ----------
def _bar_of(n): return int(n['start'] // 4)
def _ranges(bars):
    """Sorted bar indices -> [[start,end],...] 1-based inclusive ranges."""
    out=[]
    for b in sorted(bars):
        if out and b == out[-1][1]: out[-1][1] = b+1
        else: out.append([b+1, b+1])
    return out
def _fingerprint(ns):
    """Bar pattern fingerprint: onset 16th + pitch class (octave/register free)."""
    return tuple(sorted((round((n['start'] % 4)/0.25), n['midi'] % 12) for n in ns))
def _slope(ys):
    n=len(ys)
    if n<2: return 0.0
    mx=(n-1)/2; my=sum(ys)/n
    den=sum((i-mx)**2 for i in range(n))
    return sum((i-mx)*(y-my) for i,y in enumerate(ys))/den if den else 0.0

def extra_metrics(pitched, labels, bars):
    """10 groove-generation metrics (see README)."""
    nb=max(1,int(bars)); step=0.25
    by_label=collections.defaultdict(list)
    for n in pitched: by_label[labels.get(n['part'],'other')].append(n)
    lead=sorted(by_label.get('lead',[]),key=lambda n:n['start'])
    bass=sorted(by_label.get('bass',[]),key=lambda n:n['start'])
    # 1 hook rest bars (alias of lead_rest_bars_pct, kept explicit)
    hook_rest = round(100*(1-len({_bar_of(n) for n in lead})/nb),1) if lead else None
    # 2 onset grid concentration: Herfindahl of 16th-position shares + beat/offbeat share
    grid=collections.Counter(round((n['start']%1)/step)%4 for n in pitched)
    tot=max(1,sum(grid.values())); shares=[grid[k]/tot for k in range(4)]
    grid_conc=round(sum(x*x for x in shares),3)  # 0.25 uniform .. 1.0 one position
    beat_off=round(100*(shares[0]+shares[2]),1)
    # 3 bass octave jumps
    jumps=sum(1 for a,b in zip(bass,bass[1:]) if abs(b['midi']-a['midi'])==12)
    bass_jumps=round(jumps/max(1,bars),2)
    # 4 chord-change rate approx: per-bar pitch-class set (top pcs) / bass root pc changes
    bar_pcs=[]; bar_root=[]
    for b in range(nb):
        ns=[n for n in pitched if _bar_of(n)==b]
        pcs=collections.Counter(n['midi']%12 for n in ns)
        bar_pcs.append(frozenset(pc for pc,c in pcs.most_common(4) if c>=2))
        bn=[n for n in bass if _bar_of(n)==b]
        bar_root.append(collections.Counter(n['midi']%12 for n in bn).most_common(1)[0][0] if bn else None)
    chord_changes=sum(1 for a,b in zip(bar_pcs,bar_pcs[1:]) if a!=b)
    root_changes=sum(1 for a,b in zip(bar_root,bar_root[1:]) if a is not None and b is not None and a!=b)
    # 5 register separation: median pairwise distance of part median pitches
    part_med={}
    by_part=collections.defaultdict(list)
    for n in pitched: by_part[n['part']].append(n['midi'])
    for part,ms in by_part.items():
        if len(ms)>=8: part_med[part]=statistics.median(ms)
    meds=sorted(part_med.values())
    reg_sep=round(statistics.median([b-a for i,a in enumerate(meds) for b in meds[i+1:]]),1) if len(meds)>1 else None
    lead_bass_gap=None
    if lead and bass:
        lead_bass_gap=round(statistics.median(n['midi'] for n in lead)-statistics.median(n['midi'] for n in bass),1)
    # 6 density per section (from arrangement) + variation
    arr=arrangement(pitched,labels,bars)
    sec_dens=[s_['density'] for s_ in arr['sections']]
    dens_cv=round(statistics.pstdev(sec_dens)/statistics.mean(sec_dens),3) if len(sec_dens)>1 and statistics.mean(sec_dens) else None
    # 7 bar-to-bar repetition / variation (whole-band fingerprint, pitch-class level)
    bar_fp=[]
    for b in range(nb):
        bar_fp.append(_fingerprint([n for n in pitched if _bar_of(n)==b]))
    seen=set(); repeats=0
    for fp in bar_fp:
        if fp in seen and fp: repeats+=1
        seen.add(fp)
    def jac(a,b):
        A,B=set(a),set(b); return len(A&B)/len(A|B) if A|B else 1.0
    consec=[jac(a,b) for a,b in zip(bar_fp,bar_fp[1:])]
    # 8 syncopation: onsets off the beat, inner-16th share weighted
    off=sum(1 for n in pitched if round((n['start']%1)/step)%4!=0)
    inner=sum(1 for n in pitched if round((n['start']%1)/step)%4 in (1,3))
    sync=round(100*off/max(1,len(pitched)),1); inner_pct=round(100*inner/max(1,len(pitched)),1)
    # 9 call-response: lead phrase gaps (>=1 beat silence) and whether other parts fill them
    gaps=[]; filled=0; phrases=0
    if lead:
        end=lead[0]['start']+lead[0]['dur']
        for n in lead[1:]:
            if n['start']-end>=1:
                gaps.append(n['start']-end); phrases+=1
                if any(o['part']!=n['part'] and end<=o['start']<n['start'] for o in pitched): filled+=1
            end=max(end,n['start']+n['dur'])
    # 10 energy ladder slope: notes/bar regression over bars, normalised by mean density
    bar_dens=[sum(1 for n in pitched if _bar_of(n)==b) for b in range(nb)]
    mean_d=statistics.mean(bar_dens) if bar_dens else 0
    energy_slope=round(_slope(bar_dens)/mean_d,4) if mean_d else None  # fraction of mean per bar
    intro_peak=None
    if sec_dens and max(sec_dens):
        intro_peak=round(sec_dens[0]/max(sec_dens),2)
    return {
        'hook_rest_bars_pct': hook_rest,
        'onset_grid_concentration': grid_conc, 'beat_offbeat_pct': beat_off,
        'bass_octave_jumps_per_bar': bass_jumps,
        'chord_change_rate': round(chord_changes/max(1,nb-1),3),
        'root_change_rate': round(root_changes/max(1,nb-1),3),
        'register_separation': reg_sep, 'lead_bass_register_gap': lead_bass_gap,
        'section_density_cv': dens_cv, 'section_densities': sec_dens,
        'repeat_bar_pct': round(100*repeats/nb,1),
        'bar_similarity_consec': round(statistics.mean(consec),3) if consec else None,
        'syncopation_pct': sync, 'inner_16th_pct': inner_pct,
        'lead_phrase_gap_beats_median': round(statistics.median(gaps),2) if gaps else None,
        'call_response_fill_pct': round(100*filled/phrases,1) if phrases else None,
        'energy_slope_per_bar': energy_slope, 'intro_to_peak_density': intro_peak,
    }, arr

def hook_metrics(pitched, labels, bars):
    """Hook-generator metrics: density/rest, grid lock, register vs strings/
    guitar, sounding rub vs held parts, contour, motif repetition,
    call-response with bass, 4-bar density arc. Lead = hook part."""
    nb=max(1,int(bars)); step=0.25
    lead=sorted([n for n in pitched if labels.get(n['part'])=='lead'],key=lambda n:n['start'])
    bass=[n for n in pitched if labels.get(n['part'])=='bass']
    if not lead: return {}
    active={_bar_of(n) for n in lead}
    grid=collections.Counter(round((n['start']%1)/step)%4 for n in lead)
    shares=[grid[k]/len(lead) for k in range(4)]
    # register vs strings/guitar: Dasco labels hstr/chank; reference by GM program/name
    def group_med(kind):
        ns=[]
        for n in pitched:
            lab=labels.get(n['part']); prog=n.get('prog'); name=(n.get('name') or '').lower()
            if kind=='strings' and (lab=='hstr' or (prog is not None and 40<=prog<=47) or 'string' in name): ns.append(n)
            if kind=='guitar' and (lab=='chank' or (prog is not None and 24<=prog<=31) or 'guitar' in name): ns.append(n)
        return statistics.median(n['midi'] for n in ns) if len(ns)>=8 else None
    lead_med=statistics.median(n['midi'] for n in lead)
    sm,gm=group_med('strings'),group_med('guitar')
    # sounding rub vs held parts: lead note-steps vs held (>=1 beat) other notes
    held=[n for n in pitched if labels.get(n['part'])!='lead' and n['dur']>=1]
    rub=pairs=0
    for n in lead:
        for k in range(int(n['start']/step),max(int(n['start']/step)+1,int((n['start']+n['dur'])/step))):
            t=k*step
            for o in held:
                if o['start']<=t<o['start']+o['dur']:
                    pairs+=1; rub+=(n['midi']-o['midi'])%12 in (1,11) and abs(n['midi']-o['midi'])<=13
    # contour: consecutive lead intervals with gap <2 beats
    ivs=[b['midi']-a['midi'] for a,b in zip(lead,lead[1:]) if b['start']-(a['start']+a['dur'])<2]
    def pct(cond,seq): return round(100*sum(1 for x in seq if cond(x))/len(seq),1) if seq else None
    dirs=[1 if x>0 else -1 for x in ivs if x]
    dir_change=pct(lambda i: dirs[i]!=dirs[i-1],range(1,len(dirs))) if len(dirs)>1 else None
    # motif repetition: lead bar fingerprints + interval 3-grams
    fps=[_fingerprint([n for n in lead if _bar_of(n)==b]) for b in sorted(active)]
    seen=set(); rep=0
    for fp in fps:
        if fp in seen and fp: rep+=1
        seen.add(fp)
    grams=[tuple(ivs[i:i+3]) for i in range(max(0,len(ivs)-2))]
    gram_rep=round(100*(1-len(set(grams))/len(grams)),1) if grams else None
    # call-response with bass: bass fills lead phrase gaps; lead answers bass rests
    bass_on={round(n['start']/step) for n in bass}
    gaps=[]; bass_filled=0; phrases=0
    end=lead[0]['start']+lead[0]['dur']
    for n in lead[1:]:
        if n['start']-end>=1:
            phrases+=1; gaps.append(n['start']-end)
            if any(end<=b['start']<n['start'] for b in bass): bass_filled+=1
        end=max(end,n['start']+n['dur'])
    # density arc over 4-bar cycle (bar position mod 4)
    arc=[0,0,0,0]; arc_bars=[0,0,0,0]
    for b in range(nb): arc_bars[b%4]+=1
    for n in lead: arc[_bar_of(n)%4]+=1
    arc=[round(arc[i]/max(1,arc_bars[i]),2) for i in range(4)]
    return {
        'hook_notes_per_bar': round(len(lead)/bars,2),
        'hook_notes_per_active_bar': round(len(lead)/max(1,len(active)),2),
        'hook_onset_grid': [round(100*x,1) for x in shares],
        'hook_grid_concentration': round(sum(x*x for x in shares),3),
        'hook_beat_offbeat_pct': round(100*(shares[0]+shares[2]),1),
        'hook_inner_16th_pct': round(100*(shares[1]+shares[3]),1),
        'hook_register_median': lead_med,
        'hook_minus_strings_register': round(lead_med-sm,1) if sm is not None else None,
        'hook_minus_guitar_register': round(lead_med-gm,1) if gm is not None else None,
        'hook_rub_vs_held_pct': round(100*rub/pairs,2) if pairs else None,
        'hook_step_pct': pct(lambda x:0<abs(x)<=2,ivs),
        'hook_leap_pct': pct(lambda x:abs(x)>=5,ivs),
        'hook_repeat_note_pct': pct(lambda x:x==0,ivs),
        'hook_interval_median_abs': statistics.median(abs(x) for x in ivs) if ivs else None,
        'hook_direction_change_pct': dir_change,
        'hook_motif_repeat_bar_pct': round(100*rep/max(1,len(fps)),1),
        'hook_interval_3gram_repeat_pct': gram_rep,
        'hook_in_bass_gaps_pct': round(100*sum(round(n['start']/step) not in bass_on for n in lead)/len(lead),1) if bass else None,
        'bass_fills_hook_gaps_pct': round(100*bass_filled/phrases,1) if phrases else None,
        'hook_phrase_gap_beats_median': round(statistics.median(gaps),2) if gaps else None,
        'hook_density_arc_4bar': arc,
        'hook_arc_bar4_bar1': round(arc[3]/arc[0],2) if arc[0] else None,
        'hook_arc_slope': round(_slope(arc),3),
    }


def main_bars(pitched, labels, bars):
    """Per part-label: main bars = dense + characteristic (repeated fingerprint).

    A bar is 'main' for a part when its density is >=75th percentile of that
    part's active bars AND (its fingerprint repeats elsewhere OR density is
    >=90th percentile). Output ranges (1-based), density, fingerprint repeats.
    This is the groove-loop info: which bars carry the part's identity.
    """
    nb=max(1,int(bars)); out={}
    by_label=collections.defaultdict(list)
    for n in pitched: by_label[labels.get(n['part'],'other')].append(n)
    for label,ns in sorted(by_label.items()):
        per_bar=collections.defaultdict(list)
        for n in ns: per_bar[_bar_of(n)].append(n)
        active={b:v for b,v in per_bar.items() if v}
        if not active: continue
        dens={b:len(v) for b,v in active.items()}
        vals=sorted(dens.values())
        def pctile(q): return vals[min(len(vals)-1,int(q*len(vals)))]
        p75,p90=pctile(0.75),pctile(0.90)
        fp_count=collections.Counter(_fingerprint(v) for v in active.values())
        main=[b for b,v in active.items()
              if dens[b]>=p75 and (fp_count[_fingerprint(v)]>=2 or dens[b]>=p90)]
        if not main: main=[max(dens,key=dens.get)]
        top_fp=fp_count.most_common(1)[0]
        out[label]={
            'active_bars': len(active), 'total_bars': nb,
            'density_median': statistics.median(vals), 'density_max': max(vals),
            'main_bar_ranges': _ranges(main), 'main_bars': len(main),
            'main_density_mean': round(statistics.mean(dens[b] for b in main),1),
            'top_fingerprint_repeats': top_fp[1],
            'top_fingerprint_bars': _ranges([b for b,v in active.items() if _fingerprint(v)==top_fp[0]]),
        }
    return out

def arrangement(pitched, labels, bars):
    """Approximate song arrangement: segment into sections by active-part set
    + density (4-bar blocks merged when similar), label intro/verse/hook/
    break/peak/outro by position, density and lead presence."""
    nb=max(1,int(bars)); block=4 if nb>=16 else 1
    blocks=[]
    for start in range(0,nb,block):
        end=min(nb,start+block)
        ns=[n for n in pitched if start<=_bar_of(n)<end]
        active=sorted({labels.get(n['part'],'other') for n in ns})
        blocks.append({'start':start,'end':end,'density':round(len(ns)/max(1,end-start),1),
                       'parts':active,'lead':any(labels.get(n['part'])=='lead' for n in ns)})
    # merge adjacent blocks with same part-set and density within 25%
    secs=[]
    for b in blocks:
        if secs and secs[-1]['parts']==b['parts'] and abs(secs[-1]['density']-b['density'])<=0.25*max(1,secs[-1]['density']):
            s_=secs[-1]; total=s_['density']*(s_['end']-s_['start'])+b['density']*(b['end']-b['start'])
            s_['end']=b['end']; s_['density']=round(total/(s_['end']-s_['start']),1); s_['lead']=s_['lead'] or b['lead']
        else: secs.append(dict(b))
    if secs:
        peak=max(s_['density'] for s_ in secs); med=statistics.median(s_['density'] for s_ in secs)
        for i,s_ in enumerate(secs):
            if i==0 and s_['density']<0.75*peak: lab='intro'
            elif i==len(secs)-1 and s_['density']<0.75*peak and len(secs)>1: lab='outro'
            elif s_['density']>=0.9*peak: lab='peak'
            elif s_['density']<0.55*med: lab='break'
            elif s_['lead'] and s_['density']>=med: lab='hook'
            else: lab='verse'
            s_['label']=lab; s_['bars']=[s_['start']+1,s_['end']]
            del s_['start'],s_['end']
    transitions=[s_['bars'][0] for s_ in secs[1:]]
    return {'sections':secs,'transitions':transitions,'section_count':len(secs)}

# ---------- metrics ----------
def metrics(name, notes):
    pitched = [n for n in notes if n['ch'] != 9 and n['part'] not in ('drums', 'perc')]
    if not pitched: return {'name': name, 'notes': 0}
    labels = classify(notes)
    end = max(n['start']+n['dur'] for n in notes); bars = max(end/4, 0.25)
    step = 0.25  # 16th in beats
    by = collections.defaultdict(list)
    for n in pitched:
        for k in range(int(n['start']/step), max(int(n['start']/step)+1, int((n['start']+n['dur'])/step))):
            by[k].append(n)
    counts = collections.Counter(); pairs = collections.Counter(); pair_clash = collections.Counter()
    for lst in by.values():
        u = list({(n['part'], n['midi']): n for n in lst}.values())
        for i in range(len(u)):
            for j in range(i+1, len(u)):
                a, b = u[i], u[j]
                if a['part'] == b['part']: continue
                clash = (a['midi']-b['midi']) % 12 in (1, 11)
                close = abs(a['midi']-b['midi']) <= 13
                held = a['dur'] >= 1 and b['dur'] >= 1
                counts['pairs'] += 1; counts['clash'] += clash
                if close: counts['close_pairs'] += 1; counts['close_clash'] += clash
                if close and held: counts['held_pairs'] += 1; counts['held_clash'] += clash
                if held: counts['held_exact_pairs'] += 1; counts['held_exact'] += abs(a['midi']-b['midi']) == 1
                k = tuple(sorted((labels.get(a['part'], a['part']), labels.get(b['part'], b['part']))))
                pairs[k] += 1; pair_clash[k] += clash
    pct = lambda c, p: round(100*counts[c]/counts[p], 2) if counts[p] else None
    per_label = collections.Counter(); onsets = collections.Counter(); grid = collections.Counter()
    for n in pitched:
        per_label[labels.get(n['part'], 'other')] += 1
        grid[round((n['start'] % 1)/0.25) % 4] += 1
    bass_on = {round(n['start']/step) for n in pitched if labels.get(n['part']) == 'bass'}
    lead = [n for n in pitched if labels.get(n['part']) == 'lead']
    gap = round(100*sum(round(n['start']/step) not in bass_on for n in lead)/len(lead), 1) if lead and bass_on else None
    # rests: fraction of bars where lead/bass silent (approx by onset bars)
    def rest_frac(label):
        ns = [n for n in pitched if labels.get(n['part']) == label]
        if not ns: return None
        active = {int(n['start']//4) for n in ns}
        return round(100*(1-len(active)/max(1, int(bars))), 1)
    extra, arr = extra_metrics(pitched, labels, bars)
    extra.update(hook_metrics(pitched, labels, bars))
    return {
        **extra,
        'main_bars': main_bars(pitched, labels, bars),
        'arrangement': arr,
        'name': name, 'notes': len(pitched), 'bars': round(bars, 1),
        'parts': len({n['part'] for n in pitched}),
        'clash_total': pct('clash', 'pairs'), 'clash_close': pct('close_clash', 'close_pairs'),
        'clash_held_close': pct('held_clash', 'held_pairs'), 'clash_held_exact': pct('held_exact', 'held_exact_pairs'),
        'notes_per_bar': round(len(pitched)/bars, 1),
        'bass_notes_bar': round(per_label['bass']/bars, 2), 'lead_notes_bar': round(per_label['lead']/bars, 2),
        'lead_in_bass_gaps_pct': gap, 'bass_rest_bars_pct': rest_frac('bass'), 'lead_rest_bars_pct': rest_frac('lead'),
        'onset_grid_16ths': [round(100*grid[k]/max(1, sum(grid.values())), 1) for k in range(4)],
        'register_median': statistics.median(n['midi'] for n in pitched),
        'top_clash_pairs': [(list(k), round(100*pair_clash[k]/pairs[k], 1)) for k in pairs if pairs[k] > 50][:0] or
                           sorted(([list(k), round(100*pair_clash[k]/pairs[k], 1)] for k in pairs if pairs[k] > 50),
                                  key=lambda x: -x[1])[:3],
    }

def collect(paths):
    items, seen = [], {}
    for p in paths:
        files = []
        if os.path.isdir(p): files = [os.path.join(p, f) for f in sorted(os.listdir(p))]
        else: files = [p]
        for f in files:
            if f.lower().endswith(('.mid', '.midi')):
                h = hashlib.md5(open(f, 'rb').read()).hexdigest()
                if h in seen: print(f'duplicate skipped: {f} = {seen[h]}', file=sys.stderr); continue
                seen[h] = f
                try: items.append((os.path.basename(f), parse_midi(f)))
                except Exception as e: print(f'broken skipped: {f}: {e}', file=sys.stderr)
            elif f.lower().endswith('.json'):
                items += load_render(f)
    return items

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('paths', nargs='+', help='.mid files, dirs, or Dasco render JSON')
    ap.add_argument('--json', action='store_true'); ap.add_argument('--csv', action='store_true')
    ap.add_argument('--metrics', help='comma list to show in table')
    ap.add_argument('--min-notes', type=int, default=200); ap.add_argument('--min-parts', type=int, default=3)
    ap.add_argument('--summary', action='store_true', help='median/IQR over inputs')
    ap.add_argument('--main-bars', action='store_true', help='print per-part main bars (groove loop info)')
    ap.add_argument('--arrangement', action='store_true', help='print approximate song arrangement sections')
    a = ap.parse_args()
    rows = []
    for name, notes in collect(a.paths):
        m = metrics(name, notes)
        if m.get('notes', 0) < a.min_notes or m.get('parts', 0) < a.min_parts:
            print(f"filtered: {name} notes={m.get('notes')} parts={m.get('parts')}", file=sys.stderr); continue
        rows.append(m)
    if a.json: print(json.dumps(rows, indent=1)); return
    if a.main_bars or a.arrangement:
        for r in rows:
            print(r['name'])
            if a.main_bars:
                for label,mb in r.get('main_bars',{}).items():
                    print(f"  {label}: main {mb['main_bar_ranges']} density {mb['main_density_mean']}/bar "
                          f"(median {mb['density_median']}, active {mb['active_bars']}/{mb['total_bars']} bars, "
                          f"top pattern x{mb['top_fingerprint_repeats']} at {mb['top_fingerprint_bars']})")
            if a.arrangement:
                for sec in r.get('arrangement',{}).get('sections',[]):
                    print(f"  {sec['label']:6} bars {sec['bars']} density {sec['density']}/bar parts {','.join(sec['parts'])}")
        return
    cols = a.metrics.split(',') if a.metrics else ['name', 'bars', 'parts', 'clash_total', 'clash_close',
           'clash_held_close', 'clash_held_exact', 'notes_per_bar', 'bass_notes_bar', 'lead_notes_bar', 'lead_in_bass_gaps_pct']
    if a.csv:
        w = csv.DictWriter(sys.stdout, fieldnames=cols, extrasaction='ignore'); w.writeheader(); w.writerows(rows); return
    widths = {c: max(len(c), *(len(str(r.get(c))) for r in rows)) for c in cols}
    print('  '.join(c.ljust(widths[c]) for c in cols))
    for r in rows: print('  '.join(str(r.get(c)).ljust(widths[c]) for c in cols))
    if a.summary and rows:
        print(f"\nsummary n={len(rows)}  metric: median [IQR]")
        extra_cols=['hook_rest_bars_pct','onset_grid_concentration','beat_offbeat_pct','bass_octave_jumps_per_bar',
          'chord_change_rate','root_change_rate','register_separation','lead_bass_register_gap','section_density_cv',
          'repeat_bar_pct','bar_similarity_consec','syncopation_pct','inner_16th_pct','lead_phrase_gap_beats_median',
          'call_response_fill_pct','energy_slope_per_bar','intro_to_peak_density',
          'hook_notes_per_bar','hook_notes_per_active_bar','hook_grid_concentration','hook_beat_offbeat_pct',
          'hook_inner_16th_pct','hook_register_median','hook_minus_strings_register','hook_minus_guitar_register',
          'hook_rub_vs_held_pct','hook_step_pct','hook_leap_pct','hook_repeat_note_pct','hook_interval_median_abs',
          'hook_direction_change_pct','hook_motif_repeat_bar_pct','hook_interval_3gram_repeat_pct',
          'hook_in_bass_gaps_pct','bass_fills_hook_gaps_pct','hook_phrase_gap_beats_median',
          'hook_arc_bar4_bar1','hook_arc_slope']
        for c in list(dict.fromkeys(cols[1:]+extra_cols)):
            vals = sorted(r[c] for r in rows if isinstance(r.get(c), (int, float)))
            if len(vals) > 3:
                q = statistics.quantiles(vals, n=4)
                print(f"  {c}: {statistics.median(vals):.2f} [{q[0]:.2f}..{q[2]:.2f}]")

if __name__ == '__main__': main()

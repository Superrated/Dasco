#!/usr/bin/env python3
"""Build Disco Dasco into one page.

  src/shell.html      page markup (with /*@CSS*/ and /*@JS*/ slots)
  src/style.css       all styles
  src/fonts/*.woff2   the two fonts, inlined into the page
  src/js/NN-name.js   app code, concatenated in file-name order (NN = load order)
  mi-worklet.js       audio-thread voices (Mutable Instruments ports), inlined as text
  svf_shift.txt       lookup table the worklet needs

Output: dist/index.html (+ dist/mi-worklet.js as a fallback file).

v1.743 payload: comments, blank lines and indentation are stripped from the
OUTPUT only (app JS, CSS, worklet); source keeps its history comments.
Vendor code is untouched (licence headers). The stripper is a small tokenizer:
strings, template literals and regex literals pass through byte for byte.

  python3 build.py          build
  python3 build.py --bump   raise the version by .001, then build (once per publish)
"""
import os,re,glob,sys,base64
here=os.path.dirname(os.path.abspath(__file__))
rd=lambda *p:open(os.path.join(here,*p)).read()
KEYWORDS = {'return','typeof','case','delete','void','in','of','instanceof','new','yield','await','else','do'}
def strip_js(s):
    out=[]; i=0; n=len(s); last='start'; tpl=[]; line_start=True
    def emit(t):
        nonlocal line_start
        out.append(t)
        if t: line_start = t.endswith('\n')
    while i<n:
        c=s[i]
        if tpl and tpl[-1]=='tpl':
            if c=='\\': emit(s[i:i+2]); i+=2; continue
            if c=='`': emit(c); i+=1; tpl.pop(); last='value'; continue
            if c=='$' and i+1<n and s[i+1]=='{': emit('${'); i+=2; tpl.append(0); last='op'; continue
            emit(c); i+=1; continue
        if c in ' \t\r':
            if not line_start: emit(c)
            i+=1; continue
        if c=='\n':
            if out and not out[-1].endswith('\n'): emit('\n')
            i+=1; continue
        if c=='/' and i+1<n and s[i+1]=='/':
            j=s.find('\n',i); i=n if j<0 else j; continue
        if c=='/' and i+1<n and s[i+1]=='*':
            j=s.find('*/',i+2); j=n-2 if j<0 else j
            if '\n' in s[i:j+2] and out and not out[-1].endswith('\n'): emit('\n')
            elif not line_start: emit(' ')
            i=j+2; continue
        if c in '\'"':
            j=i+1
            while j<n:
                if s[j]=='\\': j+=2; continue
                if s[j]==c: j+=1; break
                if s[j]=='\n': break
                j+=1
            emit(s[i:j]); i=j; last='value'; continue
        if c=='`': emit(c); i+=1; tpl.append('tpl'); continue
        if c=='/' and last!='value':
            j=i+1; cls=False
            while j<n:
                ch=s[j]
                if ch=='\\': j+=2; continue
                if ch=='[': cls=True
                elif ch==']': cls=False
                elif ch=='/' and not cls: j+=1; break
                elif ch=='\n': break
                j+=1
            while j<n and s[j].isalpha(): j+=1
            emit(s[i:j]); i=j; last='value'; continue
        if c=='{':
            if tpl and isinstance(tpl[-1],int): tpl[-1]+=1
            emit(c); i+=1; last='op'; continue
        if c=='}':
            if tpl and isinstance(tpl[-1],int):
                if tpl[-1]==0: tpl.pop(); emit(c); i+=1; continue
                tpl[-1]-=1
            emit(c); i+=1; last='op'; continue
        if c.isalnum() or c in '_$':
            j=i
            while j<n and (s[j].isalnum() or s[j] in '_$'): j+=1
            w=s[i:j]; emit(w); i=j; last='op' if w in KEYWORDS else 'value'; continue
        emit(c); i+=1; last='value' if c in ')]' else 'op'
    return ''.join(out)
def strip_css(s):
    out=[]; i=0; n=len(s); line_start=True
    while i<n:
        c=s[i]
        if c=='/' and i+1<n and s[i+1]=='*':
            j=s.find('*/',i+2); j=n-2 if j<0 else j
            if '\n' in s[i:j+2] and out and not out[-1].endswith('\n'): out.append('\n'); line_start=True
            i=j+2; continue
        if c in '\'"':
            j=i+1
            while j<n:
                if s[j]=='\\': j+=2; continue
                if s[j]==c: j+=1; break
                j+=1
            out.append(s[i:j]); line_start=False; i=j; continue
        if c in ' \t\r':
            if not line_start: out.append(c)
            i+=1; continue
        if c=='\n':
            if out and not out[-1].endswith('\n'): out.append('\n'); line_start=True
            i+=1; continue
        out.append(c); line_start=False; i+=1
    return ''.join(out)
# --bump: the version goes up by .001 (do this once for every publish). It lives in src/js/00-core.js as VERSION='1.001'
if '--bump' in sys.argv:
  cp=os.path.join(here,'src','js','00-core.js');c=open(cp).read();m=re.search(r"VERSION\s*=\s*'(\d+)\.(\d+)'",c)
  n=int(m.group(1))*1000+int(m.group(2).ljust(3,'0')[:3])+1;c=c[:m.start()]+"VERSION = '%d.%03d'"%(n//1000,n%1000)+c[m.end():];open(cp,'w').write(c)
# the fonts travel inside the page (src/fonts/*.woff2, SIL Open Font License), so it looks the same offline and inside Claude
FONTS=[('Barlow Condensed',500,'barlow-condensed-latin-500-normal.woff2'),('Barlow Condensed',600,'barlow-condensed-latin-600-normal.woff2'),('Barlow Condensed',700,'barlow-condensed-latin-700-normal.woff2'),('Shrikhand',400,'shrikhand-latin-400-normal.woff2')]
fontcss=''.join("@font-face{font-family:'%s';font-style:normal;font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n"%(f,wt,base64.b64encode(open(os.path.join(here,'src','fonts',fn),'rb').read()).decode()) for f,wt,fn in FONTS)
# -- card data (cards-out-of-code, phase 1): the libraries in data/*.json are the source of truth.
# Validate them (parse, entry counts vs the manifest, kit cross-references) and copy them to
# dist/data/ — a broken data file fails the build here, never a user's first run.
import json,shutil
DATA_MANIFEST={'kits':{'KITX':14,'DBAL':16,'DRUM_UP':16},'lyrics':{'LYRIC_BANK':300},'patterns':{'PERC_T':4,'PERC_VAR':27,'PERC_MAIN':27,'PERC_G':3,'PERC_FIT':27,'BASS_LIB':11,'GTR_LIB':36,'GTR_LINES':8,'KEYS_LIB':13,'KEYS_HELD':13,'KEYS_NEW':13,'KEYS_BEAT':13},'strings':{'STR_CONV':12,'STR_WRITTEN':18,'STR_OST':3,'STR_TAIL':25},'hooks':{'HOOK_LIB':144},'hookgram':{'hook':5,'vocal':5}}
DATA={}
for fam,tables in DATA_MANIFEST.items():
  try: DATA[fam]=json.loads(rd('data',fam+'.json'))
  except Exception as e: sys.exit('build: data/%s.json does not parse: %s'%(fam,e))
  for tab,n in tables.items():
    got=DATA[fam].get(tab)
    if got is None: sys.exit('build: data/%s.json is missing %s'%(fam,tab))
    if len(got)!=n: sys.exit('build: data/%s.json %s has %d entries, manifest says %d'%(fam,tab,len(got),n))
snd=re.search(r"drums:\s*\[(.*?)\]\s*,\s*perc:",rd('src','js','44f-patch-data.js'),re.S).group(1)
kitnames=set(DATA['kits']['KITX'])|set(DATA['kits']['DBAL'])|set(DATA['kits']['DRUM_UP'])
for name in re.findall(r"\[\s*'([^']+)'",snd):
  if name not in kitnames: sys.exit('build: SOUNDS offers drum kit %s but no kit table has it'%name)
os.makedirs(os.path.join(here,'dist','data'),exist_ok=True)
for fam in DATA_MANIFEST: shutil.copyfile(os.path.join(here,'data',fam+'.json'),os.path.join(here,'dist','data',fam+'.json'))
w=strip_js(rd('mi-worklet.js').replace('__SVF_SHIFT__',rd('svf_shift.txt').strip()))
# third-party code (src/vendor, each file keeps its own licence header) goes first, untouched
js=''.join('/* ===== vendor/'+os.path.basename(f)+' ===== */\n'+open(f).read() for f in sorted(glob.glob(os.path.join(here,'src','vendor','*.js'))))
# v1.967 page diet: data only the DEV listening sheet (TODAY grooves) and the tab PDF (fonts) read go to
# lazy.js, loaded after the app has started (bootApp), so a slow phone gets the app first.
LAZY=re.compile(r'^58c-tabfonts')
# v2.197: the test tools (TODAY, RATE GROOVES) and the test grooves are a file of their own, dev.js, that a phone only
# fetches when one of them is opened (devLoad, 48-review.js); the test browser gets it at the start. App code may not lean on them: typeof first. (70d stays in the app: the phone test at first start plays it.)
DEV=re.compile(r'^(48a-|48b-|48c-|48d-|48e-)')
jsfiles=sorted(glob.glob(os.path.join(here,'src','js','*.js')))
# one scope for every file: a second top-level function of the same name silently replaces the first (mutSeed, v2.011 to v2.089: pattern B of an
# empty part got a number for its seed and a groove could fail to load)
_fn={}
for f in jsfiles:
  for m in re.finditer(r'^(?:async )?function\*? (\w+)\s*\(',open(f).read(),re.M):
    if m.group(1) in _fn: sys.exit('build stopped: function '+m.group(1)+' is defined in '+_fn[m.group(1)]+' and in '+os.path.basename(f))
    _fn[m.group(1)]=os.path.basename(f)
js+=''.join(strip_js(open(f).read())+'\n' for f in jsfiles if not LAZY.match(os.path.basename(f)) and not DEV.match(os.path.basename(f)))
lazy=''.join(strip_js(open(f).read())+'\n' for f in jsfiles if LAZY.match(os.path.basename(f)))
dev="'use strict';\n"+''.join(strip_js(open(f).read())+'\n' for f in jsfiles if DEV.match(os.path.basename(f)))
# --beta: the experiment build served at /beta/ by the Pages workflow (branch `beta`). It keeps its own phone
# storage (localStorage keys and IndexedDB names get a beta prefix), so a beta can never touch the main app's
# saved grooves, ratings or vocals on the same phone, and it shows a small BETA tag.
BETA='--beta' in sys.argv
if BETA:
  js='''/* BETA BUILD SHIM (build.py --beta) */
(()=>{const P='beta:',S=Storage.prototype,g=S.getItem,st=S.setItem,rm=S.removeItem,ky=S.key;
S.getItem=function(k){return g.call(this,P+k)};S.setItem=function(k,v){return st.call(this,P+k,v)};S.removeItem=function(k){return rm.call(this,P+k)};
S.clear=function(){const ks=[];for(let i=0;i<this.length;i++){const k=ky.call(this,i);if(k&&k.startsWith(P))ks.push(k)}ks.forEach(k=>rm.call(this,k))};
if(self.indexedDB){const o=indexedDB.open.bind(indexedDB);indexedDB.open=(n,v)=>v===undefined?o('beta-'+n):o('beta-'+n,v)}
window.DASCO_BETA=true;addEventListener('DOMContentLoaded',()=>{const b=document.createElement('div');b.textContent='\u03b2 BETA';
b.style.cssText='position:fixed;left:4px;bottom:4px;z-index:99999;font:700 10px sans-serif;color:#000;background:#e9b949;padding:1px 4px;border-radius:3px;pointer-events:none;opacity:.85';document.body.append(b)})})();
'''+js
h=rd('src','shell.html').replace('/*@CSS*/',fontcss+strip_css(rd('src','style.css'))).replace('/*@JS*/',js)
h=h.replace('<!--MI-START--><script type="text/plain" id="mi-src"></script><!--MI-END-->','<script type="text/plain" id="mi-src">\n'+w+'\n</script>')
os.makedirs(os.path.join(here,'dist'),exist_ok=True)
open(os.path.join(here,'dist','index.html'),'w').write(h)
open(os.path.join(here,'dist','mi-worklet.js'),'w').write(w)
ver=re.search(r"VERSION\s*=\s*'([^']+)'",js).group(1)
sw=rd('src','sw.js').replace('__VERSION__',ver)
if BETA: sw=sw.replace("const CACHE='dasco-","const CACHE='dasco-beta-").replace('ks.filter(k=>k!==CACHE)',"ks.filter(k=>k!==CACHE&&k.startsWith('dasco-beta-'))")
else: sw=sw.replace('ks.filter(k=>k!==CACHE)',"ks.filter(k=>k!==CACHE&&!k.startsWith('dasco-beta-'))")
for d in ('dist',''):
  open(os.path.join(here,d,'sw.js'),'w').write(sw)
  open(os.path.join(here,d,'lazy.js'),'w').write(lazy)
  open(os.path.join(here,d,'dev.js'),'w').write(dev)
open(os.path.join(here,'index.html'),'w').write(h)
print('built',len(h),'v'+ver+(' BETA' if BETA else ''))

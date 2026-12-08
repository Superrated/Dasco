#!/usr/bin/env python3
"""Build Disco Dasco into one page.

  src/shell.html      page markup (with /*@CSS*/ and /*@JS*/ slots)
  src/style.css       all styles
  src/fonts/*.woff2   the two fonts, inlined into the page
  src/js/NN-name.js   app code, concatenated in file-name order (NN = load order)
  mi-worklet.js       audio-thread voices (Mutable Instruments ports), inlined as text
  svf_shift.txt       lookup table the worklet needs

Output: dist/index.html (+ dist/mi-worklet.js as a fallback file).

  python3 build.py          build
  python3 build.py --bump   raise the version by .001, then build (once per publish)
"""
import os,re,glob,sys,base64
here=os.path.dirname(os.path.abspath(__file__))
rd=lambda *p:open(os.path.join(here,*p)).read()
# --bump: the version goes up by .001 (do this once for every publish). It lives in src/js/00-core.js as VERSION='1.001'
if '--bump' in sys.argv:
  cp=os.path.join(here,'src','js','00-core.js');c=open(cp).read();m=re.search(r"VERSION\s*=\s*'(\d+)\.(\d+)'",c)
  n=int(m.group(1))*1000+int(m.group(2).ljust(3,'0')[:3])+1;c=c[:m.start()]+"VERSION = '%d.%03d'"%(n//1000,n%1000)+c[m.end():];open(cp,'w').write(c)
# the fonts travel inside the page (src/fonts/*.woff2, SIL Open Font License), so it looks the same offline and inside Claude
FONTS=[('Barlow Condensed',500,'barlow-condensed-latin-500-normal.woff2'),('Barlow Condensed',600,'barlow-condensed-latin-600-normal.woff2'),('Barlow Condensed',700,'barlow-condensed-latin-700-normal.woff2'),('Shrikhand',400,'shrikhand-latin-400-normal.woff2')]
fontcss=''.join("@font-face{font-family:'%s';font-style:normal;font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n"%(f,wt,base64.b64encode(open(os.path.join(here,'src','fonts',fn),'rb').read()).decode()) for f,wt,fn in FONTS)
w=rd('mi-worklet.js').replace('__SVF_SHIFT__',rd('svf_shift.txt').strip())
# third-party code (src/vendor, each file keeps its own licence header) goes first, untouched
js=''.join('/* ===== vendor/'+os.path.basename(f)+' ===== */\n'+open(f).read() for f in sorted(glob.glob(os.path.join(here,'src','vendor','*.js'))))
js+=''.join('/* ===== '+os.path.basename(f)+' ===== */\n'+open(f).read() for f in sorted(glob.glob(os.path.join(here,'src','js','*.js'))))
h=rd('src','shell.html').replace('/*@CSS*/',fontcss+rd('src','style.css')).replace('/*@JS*/',js)
h=h.replace('<!--MI-START--><script type="text/plain" id="mi-src"></script><!--MI-END-->','<script type="text/plain" id="mi-src">\n'+w+'\n</script>')
os.makedirs(os.path.join(here,'dist'),exist_ok=True)
open(os.path.join(here,'dist','index.html'),'w').write(h)
open(os.path.join(here,'dist','mi-worklet.js'),'w').write(w)
ver=re.search(r"VERSION\s*=\s*'([^']+)'",js).group(1)
sw=rd('src','sw.js').replace('__VERSION__',ver)
for d in ('dist',''):
  open(os.path.join(here,d,'sw.js'),'w').write(sw)
open(os.path.join(here,'index.html'),'w').write(h)
print('built',len(h),'v'+ver)

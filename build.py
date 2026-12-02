#!/usr/bin/env python3
"""Build Disco Dasco into one page.

  src/shell.html      page markup (with /*@CSS*/ and /*@JS*/ slots)
  src/style.css       all styles
  src/js/NN-name.js   app code, concatenated in file-name order (NN = load order)
  mi-worklet.js       audio-thread voices (Mutable Instruments ports), inlined as text
  svf_shift.txt       lookup table the worklet needs

Output: dist/index.html (+ dist/mi-worklet.js as a fallback file).
"""
import os,re,glob
here=os.path.dirname(os.path.abspath(__file__))
rd=lambda *p:open(os.path.join(here,*p)).read()
w=rd('mi-worklet.js').replace('__SVF_SHIFT__',rd('svf_shift.txt').strip())
js=''.join('/* ===== '+os.path.basename(f)+' ===== */\n'+open(f).read() for f in sorted(glob.glob(os.path.join(here,'src','js','*.js'))))
h=rd('src','shell.html').replace('/*@CSS*/',rd('src','style.css')).replace('/*@JS*/',js)
h=h.replace('<!--MI-START--><script type="text/plain" id="mi-src"></script><!--MI-END-->','<script type="text/plain" id="mi-src">\n'+w+'\n</script>')
os.makedirs(os.path.join(here,'dist'),exist_ok=True)
open(os.path.join(here,'dist','index.html'),'w').write(h)
open(os.path.join(here,'dist','mi-worklet.js'),'w').write(w)
ver=re.search(r"VERSION='([^']+)'",js).group(1)
sw=rd('src','sw.js').replace('__VERSION__',ver)
for d in ('dist',''):
  open(os.path.join(here,d,'sw.js'),'w').write(sw)
open(os.path.join(here,'index.html'),'w').write(h)
print('built',len(h),'v'+ver)

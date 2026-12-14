import os
import json,urllib.parse,re
r=json.load(open(os.environ.get('OUT','.')+'/rng.json'))
# (world or '*', filename substring (lowercase, unquoted), reason)
EX=[
 ('*','always_and_forever','ballad'),('*','if_you_dont_know_me','ballad'),('*','me-and-mrs-jones','ballad'),
 ('*','you-are-everything','ballad'),('*','betcha-my-golly','ballad'),('*','didnt-it-blow','ballad'),
 ('*','kiss-and-say-goodbye','ballad'),('*','yes-i-m-ready','ballad'),('*','major-harris__sideshow','ballad'),
 ('*','just-dont-want-to-be-lonely','ballad'),('*','your-good-thing-is-about','ballad'),('*','when-will-i-see-you','ballad'),
 ('*','versace_on_the_floor','ballad'),
 ('*','elton','not disco (glam rock)'),('*','vangelis','not disco (ambient)'),('*','gary-numan','not disco (new wave)'),
 ('*','modern-love','not disco (rock)'),('*','aerodynamic','not disco (rock/electronic)'),('*','contact_daft','not disco (rock/electronic)'),
 ('*','craig_david','not house (UK 2-step R&B)'),('*','moskau','not disco (schlager)'),('*','breezin','not disco (jazz instrumental)'),
 ('*','steely_dan','not disco (rock)'),('*','toto__','not disco (rock)'),('*','christopher_cross','not disco (soft rock)'),
 ('*','doobie','not disco (soft rock)'),('*','praise_you','not house (big beat)'),
 ('paris','modern-talking-atlantis','duplicate of italo'),('paris','cheri-cher-lady','duplicate of italo'),
 ('paris','geronimo-s-cadillac','duplicate of italo'),('paris','you-re-my-heart','duplicate of italo'),
 ('garage','modjo_lady','duplicate of plateau (french house)'),('garage','sing_it_back','duplicate of plateau (french house)'),
]
out=[];keep=[]
for x in r:
    f=urllib.parse.unquote(x['f']).lower()
    hit=next((e for e in EX if (e[0]=='*' or e[0]==x['world']) and e[1] in f),None)
    (out if hit else keep).append((x['world'],x['path'],hit[2] if hit else ''))
json.dump({'excluded':[{'world':w,'file':f,'reason':why} for w,f,why in out]},open(os.environ.get('OUT','.')+'/excluded.json','w'),indent=1)
print(len(out));import collections;print(collections.Counter(w for w,_,_ in out))
for w,f,why in sorted(out): print(w,'|',urllib.parse.unquote(f)[:60],'|',why)

# VOCALS and SAMPLE IT step icons (Wim 2026-12-21: the old ones read badly on the strip). 64-pixel grid, the app's palette
# (the disco ball's teal/pink/silver, the mixer's teal panel and gold), 1-pixel dark outline; writes 128x128 PNGs, then
# saved as lossless webp to art/tilesrc-vox.webp and art/tilesrc-sample.webp.
from PIL import Image
import math
N=64
OUT=(26,18,24,255); GOLD=(232,192,64,255); GOLDD=(176,128,32,255); GOLDL=(250,224,120,255)
TEAL=(0,168,168,255); TEALD=(16,110,120,255); MIXT=(48,136,144,255); PINK=(240,72,160,255); PINKD=(176,40,112,255)
WHITE=(248,248,248,255); SIL=(200,200,206,255); SILD=(136,136,146,255); SILL=(226,226,232,255); DARK=(36,28,36,255); GROOVE=(66,56,70,255)
def canvas(): return [[None]*N for _ in range(N)]
def put(c,x,y,col):
    if 0<=x<N and 0<=y<N: c[y][x]=col
def outline(c):
    o=[r[:] for r in c]
    for y in range(N):
        for x in range(N):
            if c[y][x] is None and any(0<=x+dx<N and 0<=y+dy<N and c[y+dy][x+dx] is not None and c[y+dy][x+dx]!=OUT for dx,dy in((1,0),(-1,0),(0,1),(0,-1))):
                o[y][x]=OUT
    return o
def spark(c,x,y,col=GOLD):
    for dx,dy in((0,0),(1,0),(-1,0),(0,1),(0,-1)): put(c,x+dx,y+dy,col if (dx,dy)!=(0,0) else GOLDL)
def save(c,name):
    im=Image.new('RGBA',(N,N),(0,0,0,0))
    for y in range(N):
        for x in range(N):
            if c[y][x]: im.putpixel((x,y),c[y][x])
    im.resize((128,128),Image.NEAREST).save(name)

def ell(c,cx,cy,rx,ry,f):
    for y in range(N):
        for x in range(N):
            d=((x+0.5-cx)/rx)**2+((y+0.5-cy)/ry)**2
            if d<=1: v=f(x,y,d)
            else: continue
            if v: c[y][x]=v
# ---------- VOCALS
c=canvas()
cx,cy,rx,ry=32,23,15,17.5
def mic(x,y,d):
    fx=x+0.5-cx
    col=SIL
    if fx<-8: col=TEAL
    elif fx<-5: col=TEAL if (x//2+y//2)%2==0 else SIL
    if fx>8: col=PINK
    elif fx>5: col=PINK if (x//2+y//2)%2==0 else SIL
    if (y-9)%4==0 and 9<=y<=37 and d<0.82: col=(70,60,78,255) if abs(fx)<=5 else (TEALD if fx<0 else PINKD)
    if abs(fx)<1 and 7<y<39: col=(70,60,78,255) if (y-9)%4==0 else SILD
    if -10<fx<-5 and 9<y<17 and (y-9)%4: col=WHITE
    return col
ell(c,cx,cy,rx,ry,mic)
for y in range(38,45):
    inset=1 if y in(38,44) else 0
    for x in range(19+inset,45-inset):
        col=GOLD
        if y==39 and 22<x<31: col=GOLDL
        if y>=43: col=GOLDD
        c[y][x]=col
for y in range(45,55):
    w=6 if y<51 else 5
    for x in range(32-w,32+w):
        c[y][x]=SILL if x<32-w+2 else (SILD if x>=32+w-2 else SIL)
for y in (55,56,57):
    for x in range(24,40): c[y][x]=GOLD if y<57 else GOLDD
c=outline(c)
def sp(c,x,y,big=True):
    put(c,x,y,GOLDL)
    for d in ((1,0),(-1,0),(0,1),(0,-1)): put(c,x+d[0],y+d[1],GOLD)
    if big:
        for d in ((2,0),(-2,0),(0,2),(0,-2)): put(c,x+d[0],y+d[1],GOLD)
sp(c,8,9); sp(c,56,46); sp(c,55,12,False); sp(c,9,52,False)
save(c,'/tmp/ic2/tilesrc-vox.png')
# ---------- SAMPLE IT
c=canvas()
dx0,dy0,R=39,24,19.5
for y in range(N):
    for x in range(N):
        r=math.hypot(x+0.5-dx0,y+0.5-dy0)
        if r>R: continue
        a=math.degrees(math.atan2(y+0.5-dy0,x+0.5-dx0))
        col=DARK
        if 9<r<R-1.5 and int(r)%3==0: col=GROOVE
        if r>R-1.5: col=(96,84,100,255)
        if R-6<r<R-2.5 and -160<a<-100: col=TEAL
        if R-6<r<R-2.5 and 10<a<70: col=PINK
        if 10<r<13 and -150<a<-120: col=(0,140,140,255)
        if r<=8: col=GOLD
        if r<=8 and r>5 and -170<a<-100: col=GOLDL
        if r<=8 and r>6.6: col=GOLDD if not(-170<a<-100) else col
        if r<=1.6: col=OUT
        c[y][x]=col
for y in range(24,60):
    for x in range(5,43):
        col=MIXT
        if x in(5,42) or y in(24,59): col=GOLD
        elif (x+y)%11==0 or (x+y)%11==1: col=(62,152,160,255)
        c[y][x]=col
scx,scy=19,42
for y in range(N):
    for x in range(N):
        r=math.hypot(x+0.5-scx,y+0.5-scy)
        if r<=9: c[y][x]=PINK if r>7.6 or r<=7.6 else PINK
        if 7.6<r<=9: c[y][x]=PINKD
star=["....#....","....#....","...###...","#########",".#######.","..#####..","..##.##..",".##...##.","#.......#"]
for j,row in enumerate(star):
    for i,ch in enumerate(row):
        if ch=='#': put(c,scx-4+i,scy-5+j,GOLDL if j<4 else GOLD)
c=outline(c)
sp(c,8,10); sp(c,58,56); sp(c,59,49,False); sp(c,14,4,False)
save(c,'/tmp/ic2/tilesrc-sample.png')

# VOCALS and SAMPLE IT step icons, second pass (Wim 2026-12-21: "do better"). Rendered, not hand-placed: each 64-grid
# pixel is 4x4 supersampled from a lit shape (sphere, cylinder, disc), snapped to the app palette ramps (the disco
# ball teal / pink / silver, the mixer gold, vinyl), dark outline, scaled x2 nearest. VOCALS: a hand mic whose head
# is a little mirror ball; SAMPLE IT: a record whose grooves catch the club lights, a pink star on its gold label.
# python3 tools/lab/tile_icons.py -> /tmp/ic3/*.png, then lossless webp into art/.
import math
from PIL import Image
N=64; SS=4
OUT=(26,18,24)
RAMPS={
 'sil':[(62,62,78),(104,106,124),(150,152,168),(196,198,210),(232,233,242),(255,255,255)],
 'teal':[(8,62,74),(0,108,118),(0,160,162),(48,206,198),(150,240,228)],
 'pink':[(96,18,62),(168,36,108),(236,70,156),(255,128,192),(255,204,228)],
 'gold':[(110,70,18),(170,120,30),(228,186,60),(250,222,118),(255,246,204)],
 'vin':[(16,12,18),(30,24,32),(46,38,50),(66,58,74),(92,84,104)],
}
PAL=[c for r in RAMPS.values() for c in r]+[OUT]
def ramp(name,v):
    R=RAMPS[name]; v=max(0,min(0.999,v)); return R[int(v*len(R))]
def mix(a,b,t): return tuple(a[i]*(1-t)+b[i]*t for i in range(3))
def nearest(c):
    return min(PAL,key=lambda p:(p[0]-c[0])**2*0.3+(p[1]-c[1])**2*0.59+(p[2]-c[2])**2*0.11)
def render(shade,name,sparks):
    img=[[None]*N for _ in range(N)]
    for y in range(N):
        for x in range(N):
            acc=[0,0,0];cov=0
            for j in range(SS):
                for i in range(SS):
                    px=x+(i+0.5)/SS; py=y+(j+0.5)/SS
                    c=shade(px,py)
                    if c is not None: acc=[acc[k]+c[k] for k in range(3)];cov+=1
            if cov>=SS*SS*0.45:
                img[y][x]=nearest([a/cov for a in acc])
    # dark outline
    o=[r[:] for r in img]
    for y in range(N):
        for x in range(N):
            if img[y][x] is None and any(0<=x+dx<N and 0<=y+dy<N and img[y+dy][x+dx] not in (None,OUT) for dx,dy in((1,0),(-1,0),(0,1),(0,-1))):
                o[y][x]=OUT
    for (sx,sy,big) in sparks:
        pts=[(0,0,RAMPS['gold'][4]),(1,0,RAMPS['gold'][2]),(-1,0,RAMPS['gold'][2]),(0,1,RAMPS['gold'][2]),(0,-1,RAMPS['gold'][2])]
        if big: pts+=[(2,0,RAMPS['gold'][1]),(-2,0,RAMPS['gold'][1]),(0,2,RAMPS['gold'][1]),(0,-2,RAMPS['gold'][1])]
        for dx,dy,c in pts:
            if 0<=sx+dx<N and 0<=sy+dy<N and o[sy+dy][sx+dx] is None: o[sy+dy][sx+dx]=c
    im=Image.new('RGBA',(N,N),(0,0,0,0))
    for y in range(N):
        for x in range(N):
            if o[y][x]: im.putpixel((x,y),tuple(int(v) for v in o[y][x])+(255,))
    im.resize((128,128),Image.NEAREST).save(name)
L=(-0.55,-0.65,0.52); ln=math.sqrt(sum(v*v for v in L)); L=tuple(v/ln for v in L)

# ---------------- VOCALS: a handheld ball mic on the diagonal, the club's teal and pink in its chrome
HC=(40.5,21.5); HR=16.0          # head sphere
U=(-0.645,0.763)
A=(HC[0]+U[0]*(HR+2.0),HC[1]+U[1]*(HR+2.0)); B=(11.5,56.0)
K0=(HC[0]+U[0]*(HR-1.0),HC[1]+U[1]*(HR-1.0)); K1=(HC[0]+U[0]*(HR+2.0),HC[1]+U[1]*(HR+2.0))
def seg(px,py,a,b):
    ax,ay=a;bx,by=b;dx,dy=bx-ax,by-ay;t=((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy)
    t=max(0,min(1,t));qx,qy=ax+t*dx,ay+t*dy
    return t,math.hypot(px-qx,py-qy),(px-qx,py-qy)
def mic(px,py):
    # gold collar: a short band where head meets handle
    t,d,(ox,oy)=seg(px,py,K0,K1)
    if d<=6.8 and 0<=t<=1:
        sx,sy=-0.77,0.64  # handle normal direction (perp to axis)
        side=max(-1,min(1,(ox*0.763+oy*0.645)/6.8))
        return RAMPS['gold'][1] if t>0.8 else ramp('gold',0.6-0.45*side)
    # head
    dx,dy=px-HC[0],py-HC[1];r=math.hypot(dx,dy)
    if r<=HR:
        nx,ny=dx/HR,dy/HR;nz=math.sqrt(max(0,1-nx*nx-ny*ny))
        lam=max(0,nx*L[0]+ny*L[1]+nz*L[2])
        # grille: a mesh on the sphere (lat/long cells), darker holes
        u=math.atan2(nx,nz);v=math.asin(max(-1,min(1,ny)))
        seam=abs(math.sin(u*6.2))<0.2 or abs(math.sin(v*6.2+0.3))<0.2
        base=ramp('sil',0.18+0.82*lam)
        # club light: teal from the lower left, pink from the right
        iu=math.floor(u*6.2/math.pi);iv=math.floor((v*6.2+0.3)/math.pi)
        h=(iu*5+iv*3)%6
        if h==0 or (nx<-0.55 and h in(0,2,4)): base=ramp('teal',0.25+0.7*lam)
        elif h==3 or (nx>0.55 and h in(1,3,5)): base=ramp('pink',0.3+0.65*lam)
        spec=max(0,(nx+0.42)**2+(ny+0.5)**2)
        if spec<0.035: base=RAMPS['sil'][5]
        elif spec<0.08: base=mix(base,RAMPS['sil'][5],0.6)
        if seam: base=mix(RAMPS['vin'][1],base,0.18)
        return base
    t,d,(ox,oy)=seg(px,py,A,B)
    w=5.2-1.4*t
    if d<=w:
        side=max(-1,min(1,(ox*0.763+oy*0.645)/w))   # -1 .. 1 across the handle
        lam=max(0,min(1,0.5-0.5*side))
        c=ramp('sil',0.12+0.82*lam**0.9)
        if t>0.86: c=ramp('gold',0.3+0.5*lam)
        return c
    return None
render(mic,'/tmp/ic3/tilesrc-vox.png',[(9,10,True),(55,50,True),(54,4,False),(6,28,False)])

# ---------------- SAMPLE IT: a record, its grooves catching the club lights
C=(32.0,32.0);RR=28.5
def instar(x,y,R):
    pts=[]
    for k in range(10):
        ang=-math.pi/2+k*math.pi/5;rad=R if k%2==0 else R*0.42
        pts.append((rad*math.cos(ang),rad*math.sin(ang)))
    ins=False;j=len(pts)-1
    for i in range(len(pts)):
        xi,yi=pts[i];xj,yj=pts[j]
        if (yi>y)!=(yj>y) and x<(xj-xi)*(y-yi)/(yj-yi)+xi: ins=not ins
        j=i
    return ins
def rec(px,py):
    dx,dy=px-C[0],py-C[1];r=math.hypot(dx,dy)
    if r>RR: return None
    a=math.atan2(dy,dx)
    if r<=10.2:
        # gold label with a pink star
        k=r/10.2
        lam=0.55+0.35*(-dx*0.6-dy*0.7)/10.2
        c=ramp('gold',lam)
        if 9.0<r: c=RAMPS['gold'][1]
        # star (5 points) radius 6.2
        ang=(a+math.pi/2)%(2*math.pi/5)-math.pi/5
        sr=6.4*(0.5+0.5*math.cos(ang*5)**8)*0+0
        if instar(dx,dy,6.6): c=ramp('pink',0.6+0.3*(-dy-dx)/8)
        return c
    # vinyl: grooves + two shines
    g=(math.sin(r*2.6)+1)/2
    base=ramp('vin',0.12+0.35*g)
    if r>RR-1.6: base=RAMPS['vin'][3]
    if 10.2<r<12.2: base=RAMPS['vin'][0]
    sh1=max(0,math.cos(a-(-2.25)))**30   # upper left: teal
    sh2=max(0,math.cos(a-(0.9)))**30     # lower right: pink
    fade=min(1,(r-11)/6)
    s1=max(0,math.cos(a+2.25))**6*fade; s2=max(0,math.cos(a-0.9))**6*fade
    if g>0.55 and s1>0.25: base=ramp('teal',0.15+0.75*s1)
    if g>0.55 and s2>0.25: base=ramp('pink',0.15+0.75*s2)
    if g>0.55 and max(s1,s2)<=0.25 and abs(math.cos(a+0.7))<0.2: base=RAMPS['vin'][4]
    return base
render(rec,'/tmp/ic3/tilesrc-sample.png',[(6,6,True),(58,57,True),(57,6,False)])

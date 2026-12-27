import sys; from kit import *
Q=float(sys.argv[2]) if len(sys.argv)>2 else 1
start()
# hunched ground-sloth giant, one eye, mouth in the belly
EL={-1:(-2.2,-.6,3.1),1:(2.05,-.4,2.5)}; WR={-1:(-2.45,-1.55,4.1),1:(2.1,-1.35,1.3)}
UPV={-1:np.array([-.1,-.5,1.]),1:np.array([.08,-.45,-1.])}
MC=V(0,-1.3,2.3)
def limbs(P):
    d=[]
    for s in (-1,1):
        d+= [cone(P,(s*1.25,.05,3.75),EL[s],.62,.46), cone(P,EL[s],WR[s],.47,.36)]
        d+= [cone(P,(s*.62,.05,1.3),(s*.98,-.35,.75),.68,.5), cone(P,(s*.98,-.35,.75),(s*1.02,-.1,.15),.46,.34)]
    return d
def head(P): return union([ell(P,(0,-.95,4.32),(.62,.62,.6)),ell(P,(0,-1.42,4.08),(.42,.42,.32)),ell(P,(0,-1.25,4.62),(.55,.35,.2))],.22)
def body(P):
    b=union([ell(P,(0,.15,2.35),(1.42,1.25,1.5)),ell(P,(0,.12,3.6),(1.55,1.05,.95)),ell(P,(0,.5,4.1),(1.1,.8,.7)),ell(P,(0,.1,1.4),(1.15,1.0,.8))]+limbs(P)+[head(P)],.35)
    m=ell(P,MC,(1.12,.95,.66)); return smax(b,-m,.12)
def hands(P):
    d=[]
    for s in (-1,1):
        w=np.array(WR[s]); u=UPV[s]/np.linalg.norm(UPV[s]); d.append(ell(P,tuple(w+u*.18),(.44,.3,.4)))
        for i in range(4):
            q=w+u*.42+np.array([(i-1.5)*.25,0,-.05*abs(i-1.5)*u[2]]); e=q+u*.36+np.array([(i-1.5)*.07,-.18,0]); d.append(cone(P,tuple(q),tuple(e),.15,.125))
        d.append(ell(P,(s*1.02,-.42,.1),(.42,.62,.22)))
        for i in range(3): d.append(ell(P,(s*1.02+(i-1)*.26,-.98,.08),(.15,.24,.15)))
    return union(d,.1)
lo,hi=(-3.3,-2.6,-.3),(3.1,2,6.2)
v,f=grid_mesh(body,lo,hi,.04)
def shade(p):
    t=np.clip((p[:,2]-.5)/4.5,0,1)[:,None]; return lin('#2a1710')*(1-t)+lin('#5c2f1a')*t
def inmouth(p): return ell(p.astype(np.float32),MC,(1.12,.95,.68))<.02
def face(p): return (np.linalg.norm((p-np.array([0,-1.5,4.2]))/np.array([.42,.35,.42]),axis=1)<1)
skin=mat('skin',attr=True,rough=.5,bump=.6,bscale=9,coat=.15)
c=shade(v); im=inmouth(v); c[im]=lin('#2a0709'); fc=face(v); c[fc]=lin('#4a3a30')
add_mesh('body',v,f,skin,colors=c)
hv,hf=grid_mesh(hands,lo,hi,.03); add_mesh('hands',hv,hf,mat('hide','#54443a',.55,.9,14,color2='#2a201c'))
bone=mat('bone','#efe3c0',.32,.35,10,color2='#b39a6a',coat=.3); dark=mat('claw','#d9c79c',.3,.4,12,color2='#4a3a26',coat=.4)
for s in (-1,1):
    w=np.array(WR[s]); u=UPV[s]/np.linalg.norm(UPV[s])
    for i in range(4):
        e=w+u*.8+np.array([(i-1.5)*.32,-.16,0]); f_=np.array([0,-1.,0]); k=-s*.0+(i-1.5)*.10; sd=np.array([.55 if s<0 else -.35,0,0]); horn('claw',[e-u*.06,e+u*.55+f_*.2+np.array([k,0,0])-sd*.25,e+u*.95+f_*.4+sd*.05,e+u*1.05+f_*.55+sd*.75],.135,dark,flat=1.2)
    for i in range(3): horn('toe',[(s*1.02+(i-1)*.26,-1.14,.1),(s*1.02+(i-1)*.28,-1.42,.12),(s*1.02+(i-1)*.29,-1.55,-.08)],.09,dark)
lipm=mat('lip','#6e2420',.3,.5,9,color2='#2c0d0e',coat=.6)
def lips(P):
    q=(P-MC)/V(1.16,1,.7); rr=np.sqrt(q[...,0]**2+q[...,2]**2); surf=-1.12+.62*(P[...,0]**2)*.55+.12*np.abs(P[...,2]-2.3)
    return np.hypot((rr-1)*.8,P[...,1]-surf)-.105
lv,lf=grid_mesh(lips,(-1.6,-2,1.2),(1.6,.4,3.4),.03); add_mesh('lips',lv,lf,lipm)
facem=mat('face','#6b5344',.45,.8,11,color2='#33241d',coat=.2)
def facef(P): return smax(union([ell(P,(0,-1.36,4.18),(.46,.4,.42)),ell(P,(0,-1.68,3.98),(.34,.26,.2)),cone(P,(-.4,-1.5,4.72),(0,-1.88,4.48),.1,.13),cone(P,(.4,-1.5,4.72),(0,-1.88,4.48),.1,.13),ell(P,(0,-1.62,3.66),(.3,.22,.12))],.1),-ell(P,(0,-1.86,3.82),(.27,.22,.07)),.03)
v2,f2=grid_mesh(facef,(-1,-2.2,3.2),(1,-.8,5),.02); add_mesh('facem',v2,f2,facem)
# belly mouth teeth, two rows
r=np.random.default_rng(3)
for top in (1,-1):
    for i in range(13):
        a=(i-6)/6.6; x=a*1.1; z=MC[2]+top*.66*math.sqrt(max(0,1-a*a)); L=(.62 if i%3==0 else .3)*r.uniform(.7,1.25)*(1-.35*abs(a))
        y=-1.12+.5*a*a
        horn('tooth',[(x,y,z+top*.06),(x*.98,y-.16,z-top*L*.4),(x*.95+r.normal()*.05,y-.03,z-top*L)],.085,bone,n=14,seg=16)
glow=mat('glow','#d6ff3a',emit='#b8ff2a',estr=2.2)
ball('throat',(0,.02,2.3),.2,glow,(1.6,.2,1.2))
tongue=mat('tongue','#7a1a2c',.3,.5,12,coat=.8)
tv,tf=grid_mesh(lambda P:union([cone(P,(-.1,-.5,2.05),(.1,-1.25,1.98),.28,.24),cone(P,(.1,-1.25,1.98),(.5,-1.68,1.5),.22,.15),cone(P,(.5,-1.68,1.5),(.95,-1.9,1.25),.15,.09),cone(P,(.95,-1.9,1.25),(1.25,-2,1.5),.09,.03)],.12),lo,hi,.035); add_mesh('tongue',tv,tf,tongue)
# eye
ball('eye',(0,-1.58,4.3),.27,mat('eyeb','#e6f05a',.08,emit='#c8f020',estr=1.6)); ball('pupil',(0,-1.83,4.28),.06,mat('pup','#050505',.1),(.6,.6,2.6))
# small muzzle fangs
for s in (-1,1): horn('fang',[(s*.2,-1.78,3.76),(s*.24,-1.98,3.8),(s*.25,-1.95,4.08)],.07,bone,n=14,seg=16)
def fl(p,n):
    L=.36+.1*(p[:,2]>3.5)+.12*np.clip((np.abs(p[:,0])-1.4),0,1); dh=np.linalg.norm((p-np.array([0,-1.3,4.35]))/np.array([.8,.8,.8]),axis=1); dm=ell(p.astype(np.float32),MC,(1.12,.95,.66))
    L=np.where(dh<1,.2,L); L=np.where(dm<.45,.1+.45*np.clip(dm,0,1),L); return L*(1+.25*noise3(p,2,4))
def keep(p,n): return ~inmouth(p)&(facef(p.astype(np.float32))>.03)&(p[:,2]>.35)
def fcol(p,n,k):
    c=np.where((k>.72)[:,None],lin('#8a4a28'),np.where((k<.22)[:,None],lin('#26140e'),lin('#4f2a1a')))
    moss=np.clip((noise3(p,1.6,9)-.35)*2+n[:,2]*.6-.2,0,1)[:,None]*(p[:,2]>3.0)[:,None]
    return c*(1-moss)+lin('#46602a')*moss
fur(v,f,int(330000*Q),fl,fcol,keep=keep,clumps=9000,wid=.0085/min(1,Q**.5),lift=.5,wild=.3,droop=.35)
area((-5,-7,8),(0,0,3),'#ffe2bd',1500,2); area((5,4,6),(0,0,3),'#c9ff5a',3200,2); area((-6,4,5),(0,0,3),'#7fc0ff',3200,2); area((4,-7,2),(0,0,2),'#ffb27a',420,4)
point((0,-.5,1.95),'#b4ff20',60,.15); point((0,-.5,2.6),'#ff5a20',25,.15); point((0,-1.95,4.4),'#c8ff3a',3,.1)
render(sys.argv[1],(1.6,-15,1.3),(-.45,0,2.75),lens=62,res=int(1024 if Q>=1 else 560),samples=40 if Q>=1 else 16)

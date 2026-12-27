import sys; from common import *
Q=float(sys.argv[2]); start()
# Corpo-Seco: withered dead man, bark skin, root hands, ragged shroud
Hc=np.array([0,-.75,4.75]); HR=rotm(12,-10,-14); HF=HR.astype(np.float32)
T=lambda P:(P-Hc.astype(np.float32))@HF
W=lambda p:Hc+HR@np.array(p,float)
def headf(P):
    q=T(P); d=union([ell(q,(0,.1,.16),(.46,.54,.5)),ell(q,(0,-.22,-.2),(.3,.3,.34)),ell(q,(-.26,-.25,-.08),(.13,.18,.1)),ell(q,(.26,-.25,-.08),(.13,.18,.1)),cone(q,(-.36,-.36,.2),(.36,-.36,.2),.09,.09)],.08)
    j=union([ell(q,(0,-.2,-.72),(.27,.26,.15)),cone(q,(-.3,.05,-.3),(-.2,-.1,-.68),.07,.08),cone(q,(.3,.05,-.3),(.2,-.1,-.68),.07,.08)],.08); d=smin(d,j,.05)
    for s in(-1,1): d=smax(d,-ell(q,(s*.18,-.48,.05),(.13,.17,.1),(0,s*-14,0)),.04)
    d=smax(d,-ell(q,(0,-.55,-.14),(.05,.15,.09)),.03); return smax(d,-ell(q,(0,-.4,-.46),(.2,.3,.16)),.04)
S={-1:(-.95,.1,3.85),1:(.95,.1,3.8)};E={-1:(-1.75,-.4,2.95),1:(1.95,-.35,3.35)};Wr={-1:(-1.7,-1.6,2.85),1:(2.0,-1.35,4.25)}
def ribs(P):
    d=[ell(P,(0,.35,3.25),(.6,.34,.85)),cone(P,(0,.3,4.0),tuple(Hc+[0,.25,-.35]),.17,.16),cone(P,(0,.3,2.9),(0,.25,1.9),.3,.34),cone(P,S[-1],S[1],.16,.16),ell(P,(0,.25,1.8),(.6,.36,.32))]
    for i in range(6):
        z=3.7-i*.17; x=P[...,0];y=P[...,1]; w=.8-.05*max(0,i-1)-.1*(i==0); ang=np.hypot(x/w,(y-.25)/.58)
        d.append(np.hypot((ang-1)*.5,P[...,2]-z-.45*(y-.2)+.28*np.abs(x)**1.5)-.05)
    for s in(-1,1): d+=[ell(P,S[s],(.24,.22,.22)),cone(P,S[s],E[s],.14,.1),ell(P,E[s],(.15,.15,.15)),cone(P,E[s],Wr[s],.12,.09)]
    return union(d,.09)
tips=[]
def hands(P):
    global tips; tips=[]; d=[]
    for s,u,sd in((-1,(.25,-.6,-.6),(1,0,.35)),(1,(-.25,-.5,.7),(-1,0,-.15))):
        h,t=hand(P,Wr[s],u,sd,.19,.42,4,.15,((.03,-.02,-.16) if s<0 else (-.1,-.24,-.12)),.055); d.append(h); tips+=t
    return union(d,.05)
lo,hi=(-3.2,-3,-.3),(3.3,2,6.3)
bark=mat('bark','#9a8664',.75,1.,5.5,color2='#3a2c20'); nt=bark.node_tree
for n in nt.nodes:
    if n.type=='TEX_NOISE': n.inputs['Distortion'].default_value=1.4; n.inputs['Detail'].default_value=12
def rough(fn,a=.03):
    def g(P):
        d=fn(P); return d+a*np.sin(P[...,0]*17+3*np.sin(P[...,2]*4))*np.sin(P[...,2]*5+P[...,1]*13)
    return g
for i,(fn,st,am) in enumerate(((ribs,.026,.022),(headf,.02,.01),(hands,.02,.01))): a,b=grid_mesh(rough(fn,am),lo,hi,st); add_mesh('p%d'%i,a,b,bark)
nail=mat('nail','#241a14',.35,.5,12); claws(tips,.55,.055,nail,(0,-.4,-.7))
bn=mat('bn','#d9c9a0',.35,.4,12,color2='#6b5838')
for i in range(8):
    a=(i-3.5)/4; 
    horn('t',[W((a*.2,-.47+.12*a*a,-.31)),W((a*.2,-.5+.12*a*a,-.38)),W((a*.19,-.48+.12*a*a,-.46))],.028,bn,n=10,seg=8); horn('t',[W((a*.2,-.41+.12*a*a,-.62)),W((a*.2,-.44+.12*a*a,-.56)),W((a*.2,-.42+.12*a*a,-.5))],.028,bn,n=10,seg=8)
ey=mat('eye','#8a30ff',.1,emit='#8a2cff',estr=2.6)
for s in(-1,1):
    e=ball('e',W((s*.18,-.36,.04)),.1,ey,(1,.6,.42)); e.rotation_euler=(.2,s*-.35,-.24)
# branches growing from the back and shoulders
r=np.random.default_rng(11)
def branch(p,d,L,rad,depth):
    p=np.array(p,float);d=np.array(d,float);d/=np.linalg.norm(d); m1=p+d*L*.4+r.normal(size=3)*L*.12; e=p+d*L+r.normal(size=3)*L*.16
    horn('br',[p,m1,(m1+e)/2+r.normal(size=3)*L*.12,e],rad,bark,n=10,seg=18,tip=.12)
    if depth:
        for k in range(3): t=r.uniform(.35,.85); branch(p+(e-p)*t,d+r.normal(size=3)*.6,L*r.uniform(.4,.6),rad*.5,depth-1)
for p,d,L in(((-.6,.35,3.95),(-.7,.3,1),1.5),((.6,.35,3.9),(.6,.3,1),1.4),((-.95,.3,3.8),(-1,.2,.45),1.2),((.2,.45,3.9),(.25,.5,1),1.5),((-.25,.45,3.9),(-.3,.5,1),1.6),((1.0,.3,3.7),(1,.3,.1),1.0)): branch(p,d,L,.1,2)
# ragged shroud: strips of cloth as thick flat tufts
def skirt(P): 
    z=P[...,2]; rr=.52+(2.2-z)*.24+.07*np.sin(np.arctan2(P[...,1]-.2,P[...,0])*9+z*2); return np.maximum(np.abs(np.hypot(P[...,0],(P[...,1]-.2)*1.25)-rr)-.035,np.maximum(z-2.2,.05+.32*np.abs(np.sin(np.arctan2(P[...,1]-.2,P[...,0])*6.5))-z))
cl=mat('cloth','#4a3f52',.9,.7,7,color2='#1f1a28'); a,b=grid_mesh(skirt,lo,hi,.028); add_mesh('sk',a,b,cl)
RC=lambda p,n,k:np.where((k>.72)[:,None],lin('#6d5a80'),np.where((k<.35)[:,None],lin('#231b2e'),lin('#40344f')))
fur(a,b,int(150000*Q),lambda p,n:.7+.2*noise3(p,2,3),RC,name='rag',clumps=900,wid=.011/min(1,Q**.5),lift=.28,droop=.2,wild=.16,clump=.9)
def cape(P):
    q=P-V(0,.35,3.95); d=np.abs(ell(q,(0,0,-.1),(1.2,.6,.36)))-.03; return np.maximum(d,np.maximum(-(P[...,2]-3.55-.18*np.sin(P[...,0]*9)),-(P[...,1]+.0)))
a,b=grid_mesh(cape,lo,hi,.028); add_mesh('cp',a,b,cl)
fur(a,b,int(190000*Q),lambda p,n:(.75+.55*np.clip(np.abs(p[:,0])-.5,0,1))*(1+.25*noise3(p,3,5)),RC,name='rag2',clumps=1100,wid=.011/min(1,Q**.5),lift=.34,droop=.35,wild=.2,clump=.9,keep=lambda p,n:(np.abs(p[:,0])>.42)|(p[:,1]>.25))
# hair: long dry strands from the scalp
hv,hf=grid_mesh(headf,(-1,-2,3.8),(1,.5,5.8),.03)
fur(hv,hf,int(16000*Q),lambda p,n:np.full(len(p),.95),lambda p,n,k:np.where((k>.6)[:,None],lin('#b9ab94'),lin('#5a4d44')),keep=lambda p,n:(((p-Hc)@HR)[:,2]>.05)&(((p-Hc)@HR)[:,1]>.02),clumps=260,wid=.006,lift=.6,droop=.6,wild=.3,clump=.85)
area((-4,-7,7),(0,0,3.4),'#ffe9c8',1300,1.6); area((5,4,6),(0,0,3),'#b070ff',4200,2); area((-5,4,5),(0,0,3),'#79a0ff',2600,2); area((2,-7,0),(0,0,3),'#9a50e0',420,3); point((0,-.05,3.3),'#a040ff',45,.15); point(tuple(W((0,-.15,-.45))),'#a040ff',5,.05)
render(sys.argv[1],(.4,-15,3.2),(.15,0,3.72),lens=98,res=1024 if Q>=1 else 640,samples=40 if Q>=1 else 16)

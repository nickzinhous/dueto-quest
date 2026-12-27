import sys; from common import *
Q=float(sys.argv[2]); start()
# Fear Liath Mor: the Big Grey Man. Tall, long arms, face lost in hair, seen from below
S={-1:(-1.05,.05,4.7),1:(1.05,.05,4.7)};E={-1:(-1.75,-.25,3.2),1:(1.85,-.45,3.35)};Wr={-1:(-1.75,-1.0,1.75),1:(1.75,-1.75,2.75)}
def headf(P): return union([ell(P,(0,-.6,5.25),(.46,.5,.56)),ell(P,(0,-.95,5.38),(.4,.2,.14)),ell(P,(0,-.95,5.0),(.26,.22,.24))],.15)
def body(P):
    d=[ell(P,(0,.15,4.15),(1.1,.75,.95)),ell(P,(0,.1,4.75),(1.05,.6,.42)),ell(P,(0,.2,2.95),(.75,.6,.95)),ell(P,(0,.2,2.2),(.8,.6,.5)),headf(P)]
    for s in(-1,1):
        d+=[cone(P,S[s],E[s],.4,.27),cone(P,E[s],Wr[s],.3,.2)]
        k=(s*.72,-.25,1.2); d+=[cone(P,(s*.45,.2,2.2),k,.46,.32),cone(P,k,(s*.78,.05,.1),.32,.24)]
    return union(d,.25)
tips=[]
def hands(P):
    global tips; tips=[]
    h,t=hand(P,Wr[-1],(0,-.25,-1),(1,.2,0),.24,.42,4,.16,(0,-.1,0),.085); tips+=t
    g,t=hand(P,Wr[1],(-.05,-.95,-.05),(-1,0,.1),.24,.42,4,.2,(0,-.05,-.22),.085); tips+=t
    return np.minimum(h,g)
lo,hi=(-3,-3.4,-.2),(3,2,6.4)
v,f=grid_mesh(body,lo,hi,.036); add_mesh('b',v,f,mat('s','#2a2f38',.7))
a,b=grid_mesh(hands,lo,hi,.026); add_mesh('h',a,b,mat('hs','#59616c',.55,.9,13,color2='#23272e'))
claws(tips,.4,.07,mat('n','#1a1d22',.3,.4,10,coat=.5),(0,-.3,-.5))
ey=mat('eye','#5fdcff',.1,emit='#48d0ff',estr=3)
for s in(-1,1):
    e=ball('e',(s*.17,-1.1,5.25),.095,ey,(1,.6,.42)); e.rotation_euler=(0,s*-.32,0)
fm=mat('fm','#6b7683',.6,.9,12,color2='#15181d')
def fc(P):
    d=union([ell(P,(0,-.92,5.12),(.36,.24,.38)),cone(P,(-.34,-1.08,5.44),(0,-1.2,5.35),.09,.09),cone(P,(.34,-1.08,5.44),(0,-1.2,5.35),.09,.09),ell(P,(0,-1.2,5.12),(.08,.1,.16))],.07)
    for s in(-1,1): d=smax(d,-ell(P,(s*.17,-1.2,5.25),(.11,.14,.08)),.04)
    return smax(d,-ell(P,(0,-1.15,4.86),(.19,.2,.1)),.03)
a,b=grid_mesh(fc,(-1,-2,4.4),(1,0,6),.018); add_mesh('f',a,b,fm)
bn=mat('bn','#d5d8d8',.3,.3,12,color2='#6a6f74')
for i in range(6):
    x=(i-2.5)*.055; horn('t',[(x,-1.12+x*x,4.94),(x,-1.14+x*x,4.89),(x,-1.12+x*x,4.83)],.022,bn,n=8,seg=8)
def fl(p,n):
    arm=np.clip(np.abs(p[:,0])-1.2,0,1); dh=np.linalg.norm(p-np.array([0,-.6,5.2]),axis=1); L=.5+.35*arm; L=np.where(dh<.75,.5,L); return L*(1+.3*noise3(p,2,4))
def keep(p,n): return ~((np.abs(p[:,0])<.4)&(p[:,1]<-.7)&(p[:,2]>4.68)&(p[:,2]<5.62))
def fcol(p,n,k):
    t=np.clip(p[:,2]/6,0,1)[:,None]; c=np.where((k>.7)[:,None],lin('#b9c4cf'),np.where((k<.3)[:,None],lin('#39424e'),lin('#717d8a'))); return c*(.45+.65*t)
fur(v,f,int(380000*Q),fl,fcol,keep=keep,clumps=6500,wid=.0075/min(1,Q**.5),lift=.32,wild=.22,droop=.45,clump=.82)
area((-4,-7,8),(0,0,4),'#e6f4ff',1300,2); area((4.5,4,7),(0,0,4),'#7fe4ff',4200,2); area((-5,4,6),(0,0,4),'#a9b8ff',4200,2); area((2,-7,1),(0,0,3),'#8fb4d8',500,3)
render(sys.argv[1],(-1.2,-15,1.6),(0,0,3.35),lens=76,res=1024 if Q>=1 else 640,samples=40 if Q>=1 else 16)

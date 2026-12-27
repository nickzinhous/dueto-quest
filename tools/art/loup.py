import sys; from common import *
Q=float(sys.argv[2]); start()
# werewolf, crouched forward, jaws open, three-quarter head
Hc=np.array([-.1,-1.2,4.1]); HR=rotm(4,0,30)
def T(P): return (P-Hc.astype(np.float32))@HR.astype(np.float32)   # head local: snout along -y
def W(p): return Hc+HR@np.array(p,float)
def skull(q): return union([ell(q,(0,.1,.1),(.52,.62,.5)),cone(q,(0,-.35,.02),(0,-1.25,-.12),.34,.19),ell(q,(0,-1.3,-.01),(.14,.12,.1)),ell(q,(-.27,-.38,.27),(.2,.3,.1)),ell(q,(.27,-.38,.27),(.2,.3,.1)),ell(q,(.35,-.05,-.15),(.25,.4,.3)),ell(q,(-.35,-.05,-.15),(.25,.4,.3))],.14)
def jaw(q): return union([cone(q,(0,-.1,-.38),(0,-1.0,-.82),.27,.13),ell(q,(0,.15,-.3),(.38,.4,.3))],.12)
def headf(P):
    q=T(P); d=smin(skull(q),jaw(q),.1); d=smax(d,-cone(q,(0,-.2,-.3),(0,-1.4,-.52),.1,.24),.06)
    for s in(-1,1): d=smax(d,-ell(q,(s*.23,-.56,.2),(.12,.12,.075)),.05)
    return d
ears=[]
def earf(P):
    q=T(P); d=[]
    for s in(-1,1): 
        e=ell(q,(s*.4,.32,.62),(.19,.09,.5),(28,s*20,0)); d.append(smax(e,-ell(q,(s*.43,.17,.7),(.12,.08,.38),(28,s*20,0)),.03))
    return np.minimum(*d)
S={-1:(-1.15,.0,3.45),1:(1.15,.1,3.4)};E={-1:(-1.95,-.2,2.45),1:(1.95,-.35,2.5)};Wr={-1:(-2.0,-1.2,1.85),1:(1.75,-1.55,2.35)}
def body(P):
    d=[ell(P,(0,.25,3.2),(1.15,.8,.95)),ell(P,(0,.35,2.1),(.72,.6,.85)),ell(P,(0,.35,1.35),(.8,.62,.55)),ell(P,(0,.1,3.85),(.95,.7,.6)),cone(P,(0,.1,3.8),tuple(Hc+[0,.2,-.05]),.62,.5)]
    for s in(-1,1):
        d+=[ell(P,(s*.45,-.38,3.25),(.5,.32,.42)),cone(P,S[s],E[s],.46,.3),cone(P,E[s],Wr[s],.34,.2)]
        k=(s*1.15,-.55,.95); d+=[cone(P,(s*.5,.3,1.35),k,.52,.36),cone(P,k,(s*1.25,.35,.42),.32,.17),cone(P,(s*1.25,.35,.42),(s*1.35,-.25,-.18),.17,.15)]
    return union(d,.2)
tips=[]
def extr(P):
    global tips; tips=[]; d=[]
    h,t=hand(P,Wr[-1],(.12,-.45,-.9),(1,.1,.1),.27,.36,4,.19,(.03,.06,-.1),.1); d.append(h); tips+=t
    h,t=hand(P,Wr[1],(-.45,-.6,-.35),(-.35,.1,.95),.27,.36,4,.19,(-.05,-.05,-.16),.1); d.append(h); tips+=t
    for s in(-1,1): d.append(ell(P,(s*1.38,-.5,-.25),(.26,.42,.16)))
    return union(d,.06)
lo,hi=(-3.1,-3,-.5),(3.2,2,6)
v,f=grid_mesh(lambda P:union([body(P),headf(P),earf(P)],.06),lo,hi,.032)
def fd(p): return headf(p.astype(np.float32))
q=(v-Hc)@HR; c=np.tile(lin('#2b2833'),(len(v),1)); mm=(q[:,1]<-.2)&(q[:,1]>-1.35)&(q[:,2]<-.12)&(np.abs(q[:,0])<.17)&(q[:,2]>-.72)&(np.linalg.norm(q,axis=1)<1.7); c[mm]=lin('#4a0f14')
nose=(q[:,1]<-1.24)&(q[:,1]>-1.6)&(q[:,2]>-.2)&(q[:,2]<.2)&(np.abs(q[:,0])<.25); c[nose]=lin('#08070a')
add_mesh('b',v,f,mat('skin',attr=True,rough=.42,bump=.5,bscale=14,coat=.3),colors=c)
v3,f3=grid_mesh(extr,lo,hi,.025); add_mesh('h',v3,f3,mat('hs','#3a3440',.45,.7,16,color2='#1a171f'))
cl=mat('claw','#d8cdb8',.25,.3,12,color2='#3b3036',coat=.5); claws(tips,.6,.085,cl,(.1,-.1,-.75))
for s in(-1,1):
    for i in(-1,0,1): horn('tc',[(s*1.38+i*.16,-.85,-.25),(s*1.38+i*.18,-1.05,-.2),(s*1.38+i*.18,-1.2,-.4)],.06,cl)
b=mat('bone','#f2ead2',.25,.2,10,coat=.5); up=[];dn=[]
for i in range(9):
    y=-1.32+i*.11
    for s in(-1,1):
        w=.13+.012*i; big=2.1 if i==1 else 1
        horn('t',[W((s*w,y,-.2)),W((s*w*1.05,y-.02,-.2-.1*big)),W((s*w,y+.02,-.2-.17*big))],.036*(1.35 if big>1 else 1),b,n=10,seg=10)
        yy=-1.02+i*.095; z=-.78+i*.052; big=2 if i==1 else 1
        horn('t',[W((s*w*.9,yy,z)),W((s*w,yy-.02,z+.1*big)),W((s*w*.9,yy+.02,z+.16*big))],.034*(1.3 if big>1 else 1),b,n=10,seg=10)
ey=mat('eye','#ffd060',.1,emit='#ffa010',estr=3)
for s in(-1,1): ball('e',W((s*.24,-.56,.19)),.1,ey)
tg=mat('tg','#8a2436',.25,.4,12,coat=.8); a,bb=grid_mesh(lambda P:cone(T(P),(0,-.3,-.46),(0,-1.05,-.64),.13,.08),lo,hi,.03); add_mesh('tg',a,bb,tg)
def fl(p,n):
    q=(p-Hc)@HR; hd=np.linalg.norm(q/np.array([.75,1.5,.95]),axis=1); mane=np.clip(1-np.linalg.norm((p-np.array([0,.25,4.0]))/np.array([1.25,1.0,.9]),axis=1),0,1)
    er=earf(p.astype(np.float32))<.02; L=.2+.7*mane; L=np.where(er,.06,L); L=np.where(~er&(q[:,1]<-.1)&(hd<1.1),.075+.09*np.clip((q[:,1]+1.1),0,1),L); return L*(1+.25*noise3(p,2,4))
def keep(p,n):
    q=(p-Hc)@HR; mouth=(q[:,1]<-.1)&(q[:,2]<-.12)&(q[:,2]>-.7)&(np.abs(q[:,0])<.19); ns=(q[:,1]<-1.2)&(np.abs(q[:,0])<.3)&(q[:,2]>-.25)&(q[:,2]<.25)
    es=np.minimum(*[np.linalg.norm(q-np.array([s*.23,-.56,.2]),axis=1) for s in(-1,1)])<.12; return ~(mouth|ns|es)
def fcol(p,n,k):
    c=np.where((k>.75)[:,None],lin('#8a8298'),np.where((k<.3)[:,None],lin('#25222e'),lin('#4a4558'))); u=np.clip(-n[:,1]*1.2-.4,0,1)[:,None]*(np.abs(p[:,0])<.6)[:,None]*(p[:,2]<3.6)[:,None]; return c*(1-u*.5)+lin('#a39a92')*u*.5
def flow(p,n):
    q=(p-Hc)@HR; hd=(np.linalg.norm(q/np.array([.8,1.5,1.]),axis=1)<1)[:,None]; back=HR@np.array([0,1.,.15]); g=np.tile([0,.1,-1.],(len(p),1)); return np.where(hd,back,g)
fur(v,f,int(380000*Q),fl,fcol,keep=keep,flow=flow,clumps=14000,wid=.0065/min(1,Q**.5),lift=.45,wild=.3,droop=.2)
area((-4,-7,7),(0,0,3.4),'#dfe4ff',1500,2); area((5,4,6),(0,0,3),'#ff9a4a',2600,2); area((-5,4,6),(0,0,3),'#8fb4ff',4200,2); area((3,-8,1),(0,0,3),'#9a86c0',350,4)
render(sys.argv[1],(-.6,-15,2.6),(-.05,0,3.05),lens=92,res=1024 if Q>=1 else 640,samples=40 if Q>=1 else 16)

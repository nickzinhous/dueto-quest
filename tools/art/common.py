from kit import *
def hand(P,w,u,side,r=.3,fl=.5,n=4,spread=.2,curl=(0,-.2,0),ft=.09):
    """palm + fingers from wrist w along u; side = across-palm axis"""
    w=np.array(w,float);u=np.array(u,float);u/=np.linalg.norm(u);side=np.array(side,float);side/=np.linalg.norm(side);c=np.array(curl)
    d=[cone(P,tuple(w),tuple(w+u*r),r*.75,r*.95)]; tips=[]
    for i in range(n):
        k=i-(n-1)/2; a=w+u*r*1.1+side*k*spread; b=a+u*fl*(1-.12*abs(k))+side*k*spread*.45+c*.35; e=b+u*fl*.75+side*k*spread*.1+c
        d+= [cone(P,tuple(a),tuple(b),ft*1.25,ft*1.05),cone(P,tuple(b),tuple(e),ft*1.1,ft*.8)]; tips.append((e,(e-b)/np.linalg.norm(e-b)))
    a=w+u*r*.3+side*r*.8; e=a+side*fl*.45+u*fl*.5+c*.5; d.append(cone(P,tuple(a),tuple(e),ft*1.3,ft*.9)); tips.append((e,(e-a)/np.linalg.norm(e-a)))
    return union(d,ft*.7),tips
def claws(tips,L,r,m,curl=(0,-.5,-.5)):
    c=np.array(curl)
    for e,d in tips: horn('claw',[e-d*.03,e+d*L*.5,e+d*L*.85+c*L*.35,e+d*L+c*L*.9],r,m,n=14,seg=18,flat=1.2)
def teeth(pts,dirs,L,r,m,rg=np.random.default_rng(2)):
    for p,d in zip(pts,dirs):
        l=L*rg.uniform(.7,1.3); d=np.array(d); horn('t',[p,p+d*l*.5+np.array([0,-.03,0]),p+d*l],r,m,n=12,seg=12)

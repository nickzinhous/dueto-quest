"""3D render -> painted sprite on navy, matching the existing boss paintings"""
import numpy as np, sys
from PIL import Image
from scipy import ndimage as nd
rng=np.random.default_rng(5)
def h(c): return np.array([int(c[i:i+2],16) for i in (1,3,5)],float)/255
def kuwahara(im,r):
    w=2*r+1; best=None
    lum=im@np.array([.3,.59,.11])
    sz=r+1
    m=nd.uniform_filter(im,(sz,sz,0)); l1=nd.uniform_filter(lum,sz); l2=nd.uniform_filter(lum*lum,sz); var=l2-l1*l1
    o=r//2+r%2; outs=[];vs=[]
    for dy in(-o,o):
        for dx in(-o,o): outs.append(np.roll(m,(dy,dx),(0,1)));vs.append(np.roll(var,(dy,dx),(0,1)))
    k=np.argmin(np.stack(vs),0); return np.take_along_axis(np.stack(outs),k[None,...,None],0)[0]
def paint(src,dst,glowc,rim=None,halo=.33,size=1024,floor=None,extra=None,px=2,sat=1.18,gain=1.0,bloom=.75,thr=.72,sparks=70,fogc=None):
    a=np.asarray(Image.open(src).convert('RGBA'),float)/255; H=a.shape[0]; al=a[...,3]; c=a[...,:3]
    c=np.clip(c*gain,0,1); c=kuwahara(c,3)*.6+c*.4
    # local contrast
    l=c.mean(2); c=np.clip(c+ (l-nd.gaussian_filter(l,9))[...,None]*.55,0,1)
    g=c.mean(2,keepdims=True); c=np.clip(g+(c-g)*sat,0,1)
    # ink: dark lines on depth of tone
    e=np.hypot(nd.sobel(nd.gaussian_filter(l,1.2),0),nd.sobel(nd.gaussian_filter(l,1.2),1)); c*=1-.35*np.clip(e*.9-.15,0,1)[...,None]
    yy,xx=np.mgrid[0:H,0:a.shape[1]]/H; gc=h(glowc)
    bg=np.ones_like(c)*h('#0d1424'); ca=(nd.center_of_mass(al)[0]/H, nd.center_of_mass(al)[1]/H)
    d=np.hypot((yy-ca[0])/.5,(xx-ca[1])/.52); bg+=gc*(np.clip(1-d,0,1)**1.8)[...,None]*halo
    if floor is not None: bg=floor(bg,yy,xx,rng)
    # outline
    ring=nd.grey_dilation(al,5)-al; bg*=1-.75*np.clip(ring,0,1)[...,None]
    out=bg*(1-al[...,None])+c*al[...,None]
    # bloom from bright saturated pixels
    b=np.clip(out.max(2)-thr,0,1)[...,None]*out*al[...,None]*3
    q=H//256; sm=b[::q,::q]; bl=sum(nd.gaussian_filter(sm,(s,s,0))*w for s,w in((2,.5),(6,.6),(16,.8)))
    bl=np.stack([np.asarray(Image.fromarray(bl[...,i].astype(np.float32)).resize((a.shape[1],H),3)) for i in range(3)],2)
    out=1-(1-np.clip(out,0,1))*(1-np.clip(bl*bloom,0,1))
    if extra is not None: out=extra(out,al,yy,xx,rng)
    # sparks
    lay=np.zeros((H,H))
    for _ in range(sparks):
        t=rng.uniform(0,6.28); R=rng.uniform(.3,.5); y,x=int((ca[0]+R*np.sin(t))*H),int((ca[1]+R*np.cos(t))*H); s=rng.integers(1,4)*H//1024+1
        if 0<=y<H-9 and 0<=x<H-9 : lay[y:y+s*2,x:x+s]=rng.uniform(.4,1)
    lay=lay+nd.gaussian_filter(lay,5*H/1024)*3; out=out+lay[...,None]*(gc*.75+.2)*.9
    # pixel-art finish
    im=Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8)).resize((size//px,size//px),Image.LANCZOS)
    from PIL import ImageFilter; im=im.filter(ImageFilter.UnsharpMask(1.2,90,2))
    im=im.resize((size,size),Image.NEAREST); im.save(dst,quality=88)
def fbm(H,sd,b=64):
    r=np.random.default_rng(sd); o=0
    for k in range(5):
        n=max(2,H//(b>>k if b>>k else 1)); n=min(n,H); o=o+np.asarray(Image.fromarray(r.random((n//2+2,n+2)).astype(np.float32)).resize((H,H),3))*.5**k
    return (o-o.min())/(o.max()-o.min())
def mist(col,top,dens,sd,front=.9):
    def g(out,al,yy,xx,rng):
        n=fbm(out.shape[0],sd,256); m=np.clip((yy-top)/(1-top)+ (n-.5)*.7,0,1)**1.4*dens; edge=np.clip(1.25-np.abs(xx-.5)*2.5,0,1); m=m*edge
        return out*(1-m[...,None])+(h(col)*(.55+.6*n[...,None]))*m[...,None]
    return g
def moon(col,cx,cy,R):
    def g(bg,yy,xx,rng):
        d=np.hypot(yy-cy,xx-cx); n=fbm(bg.shape[0],3,128); disk=np.clip((R-d)*160,0,1)*(.55+.45*n); hz=np.exp(-np.clip(d-R,0,1)*9)*.3
        return bg*(1-disk[...,None]*.9)+h(col)*(disk*.8+hz)[...,None]
    return g
CFG={'map':dict(glowc='#8fd62a',extra=mist('#2c3f1c',.86,.75,1)),
 'loup':dict(glowc='#ff9a4a',floor=moon('#c9a27a',.52,.34,.3),extra=mist('#1a2036',.72,1.15,2),halo=.15),
 'corpo':dict(glowc='#a45cff',extra=mist('#2a1a48',.74,1.15,3)),
 'liath':dict(glowc='#8fd8ee',extra=mist('#5d7f98',.62,1.0,4),halo=.4)}
if __name__=='__main__': paint(sys.argv[1],sys.argv[2],**CFG[sys.argv[3]])

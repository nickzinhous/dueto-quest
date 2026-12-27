"""Step 1 of the voxel bosses: painting to sculpture (front, back, glow). Then compile bake.c and run scene.py on the result."""
import numpy as np,onnxruntime as ort,sys
from PIL import Image,ImageFilter
from scipy import ndimage as nd
"""Turns the boss paintings into voxel sculptures with a front and a back. Usage: voxelize.py <folder with cut-outs and da.onnx> <out> [names]
The painting gives the colours, a depth model (Depth Anything, ONNX) says what is in front of what, and the width of each limb says how round it is."""
SRC,OUT=sys.argv[1:3]
N=sys.argv[3:] or 'nessie boitata curupira kelpie cuca wendigo saci mula mapinguari fearliath loupgarou corposeco'.split()
ART=__file__.rsplit('/',1)[0]+'/../../art/bosses' if 'tools' in __file__ else '/home/user/dueto-quest/art/bosses'
S=ort.InferenceSession(f'{SRC}/da.onnx'); H=132
def blur(q,m,s):
    a=nd.gaussian_filter(q*m,s); b=nd.gaussian_filter(m.astype(np.float32),s); return a/np.maximum(b,1e-3)
for n in N:
    im=Image.open(f'{SRC}/{n}.png'); a=np.asarray(im,np.float32)/255; al=a[...,3]; c=a[...,:3]
    comp=c*al[...,None]+np.array([.22,.25,.32])*(1-al[...,None])
    x=np.asarray(Image.fromarray((comp*255).astype(np.uint8)).resize((518,518),3),np.float32)/255
    d=S.run(None,{S.get_inputs()[0].name:((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)})[0][0]
    d=np.asarray(Image.fromarray(d).resize((1024,1024),2))
    ys,xs=np.where(al>.5); y0,y1,x0,x1=map(int,(np.percentile(ys,.05),ys.max()+1,np.percentile(xs,.05),np.percentile(xs,99.95)+1))
    k=H/(y1-y0) if (x1-x0)<=1.15*(y1-y0) else 1.15*H/(x1-x0)
    w,h=round((x1-x0)*k),round((y1-y0)*k); R=lambda q:np.asarray(Image.fromarray(q[y0:y1,x0:x1]).resize((w,h),Image.BOX))
    A=R(al.astype(np.float32)); mask=A>.5
    raw=np.asarray(Image.open(f'{ART}/{n}.jpg').convert('RGB').resize((1024,1024)),np.float32)/255
    if n not in('nessie','loupgarou'):   # the painted glow around fire is light, not body
        bg=np.median(raw[:40].reshape(-1,3),0); sat=raw.max(2)-raw.min(2)
        mask&=R((((raw-bg).max(2)>.30)|((raw.max(2)<.55)&(sat<.17))|((np.abs(raw-nd.uniform_filter(raw,(25,25,1))).max(2)>.07))).astype(np.float32))>.42
    hl,hc=nd.label(~mask); hs=nd.sum(~mask,hl,range(1,hc+1)); holes=np.isin(hl,1+np.where(hs<60)[0]); mask|=holes
    lab,cnt=nd.label(mask,np.ones((3,3))); sz=nd.sum(mask,lab,range(1,cnt+1)); mask&=np.isin(lab,1+np.where(sz>=(9e9 if n=='nessie' else 5))[0]) if n!='nessie' else lab==1+int(np.argmax(sz))
    col=np.dstack([R((c[...,i]*al).astype(np.float32)) for i in range(3)])/np.maximum(A,.05)[...,None]
    O=np.dstack([R(raw[...,i].astype(np.float32)) for i in range(3)]); col=np.where((A<.75)[...,None]&holes[...,None],O,col)
    ci=Image.fromarray((np.clip(col,0,1)*255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.1,60,2)); col=np.asarray(ci,np.float32)/255
    # how round: every disc that fits inside the figure lends its radius to the cells it covers
    dt=nd.distance_transform_edt(np.pad(mask,1))[1:-1,1:-1]; rad=dt.copy(); yy,xx=np.mgrid[:h,:w]
    for i in np.argsort(dt.ravel()):
        r=dt.flat[i]
        if r<2: continue
        cy,cx=divmod(int(i),w); q=int(r)+1; sl=(slice(max(0,cy-q),cy+q+1),slice(max(0,cx-q),cx+q+1))
        ins=(yy[sl]-cy)**2+(xx[sl]-cx)**2<r*r; t=rad[sl]; t[ins]=np.maximum(t[ins],r)
    rad=blur(rad,mask,1.2); prof=np.sqrt(np.clip(rad**2-np.clip(rad-dt+.5,0,None)**2,.6,None)); prof=blur(prof,mask,.7)
    flat=np.where(rad>16,16+(rad-16)*.5,rad)/np.maximum(rad,1); prof*=flat
    D=R(d.astype(np.float32)); v=D[mask]; lo,hi=np.percentile(v,3),np.percentile(v,99.5); D=np.clip((D-lo)/(hi-lo),0,1)
    low=blur(D,mask,5.); mid=low*30; front=mid+prof*.85+(D-low)*34; back=mid-prof*.85
    back=np.minimum(back,front-1.5); base=np.percentile(back[mask],1); front-=base; back=np.clip(back-base,0,None)
    # part of the painted light goes away, so that the light of the scene can take its place
    lum=col@np.array([.3,.55,.15]); L=blur(lum,mask,9.); mean=L[mask].mean(); col=np.clip(col*((mean+.12)/(L+.12))[...,None]**.45,0,1)
    m=col.max(2); sat=m-col.min(2); glow=np.clip((m-.66)/.25,0,1)*np.clip((sat-.36)/.25,0,1)
    f=np.clip(np.round(front),1,110); b=np.clip(np.round(back),0,109); b=np.minimum(b,f-1)
    side=np.dstack([f*2,b*2,glow*255]).astype(np.uint8); side[~mask]=0
    o=np.zeros((h,2*w,3),np.uint8); o[:,:w]=np.clip(col,0,1)*255; o[:,:w][~mask]=0; o[:,w:]=side
    Image.fromarray(o).save(f'{OUT}/{n}.webp',lossless=True,quality=100,method=6); print(n,w,h,int(mask.sum()),'depth',int(f[mask].max()),'thick',int((f-b)[mask].max()),flush=True)

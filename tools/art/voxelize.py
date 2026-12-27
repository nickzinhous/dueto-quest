import numpy as np,onnxruntime as ort,sys
from PIL import Image,ImageFilter
from scipy import ndimage as nd
S=ort.InferenceSession('/tmp/cut/da.onnx'); H=150
N='nessie boitata curupira kelpie cuca wendigo saci mula mapinguari fearliath loupgarou corposeco'.split()
if len(sys.argv)>1: N=sys.argv[1:]
M=None
R2=lambda n:np.asarray(Image.open(f'/home/user/dueto-quest/art/bosses/{n}.jpg').convert('RGB').resize((1024,1024)))
for n in N:
    im=Image.open(f'/tmp/cut/{n}.png'); a=np.asarray(im,np.float32)/255; al=a[...,3]; c=a[...,:3]
    if n=='loupgarou':
        if M is None: M=ort.InferenceSession('/tmp/cut/isnet.onnx')
        g=np.asarray(Image.open('/home/user/dueto-quest/art/bosses/loupgarou.jpg').convert('RGB').resize((1024,1024)),np.float32)/255
        m=M.run(None,{M.get_inputs()[0].name:(g-.5).transpose(2,0,1)[None]})[0][0,0]; m=(m-m.min())/(m.max()-m.min()); al=np.clip((m-.35)/.3,0,1); c=g; Image.fromarray((np.dstack([c,al])*255).astype(np.uint8),'RGBA').save('/tmp/cut/loupgarou.png')
    comp=c*al[...,None]+np.array([.22,.25,.32])*(1-al[...,None])
    x=np.asarray(Image.fromarray((comp*255).astype(np.uint8)).resize((518,518),3),np.float32)/255
    d=S.run(None,{S.get_inputs()[0].name:((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)})[0][0]
    d=np.asarray(Image.fromarray(d).resize((1024,1024),2))
    ys,xs=np.where(al>.5); y0,y1,x0,x1=np.percentile(ys,.05),ys.max()+1,np.percentile(xs,.05),np.percentile(xs,99.95)+1
    y0,y1,x0,x1=map(int,(y0,y1,x0,x1)); k=H/(y1-y0) if (x1-x0)<=1.15*(y1-y0) else 1.15*H/(x1-x0)
    w,h=round((x1-x0)*k),round((y1-y0)*k); R=lambda q:np.asarray(Image.fromarray(q[y0:y1,x0:x1]).resize((w,h),Image.BOX))
    A=R(al.astype(np.float32)); mask=A>.5
    if n not in('nessie','loupgarou'):   # the painted glow around fire is light, not body
        raw=R2(n).astype(np.float32)/255; bg=np.median(raw[:40].reshape(-1,3),0); sat=raw.max(2)-raw.min(2)
        mask&=R((((raw-bg).max(2)>.30)|((raw.max(2)<.55)&(sat<.17))|((np.abs(raw-nd.uniform_filter(raw,(25,25,1))).max(2)>.07))).astype(np.float32))>.42
    hl,hc=nd.label(~mask); hs=nd.sum(~mask,hl,range(1,hc+1)); holes=np.isin(hl,1+np.where(hs<70)[0]); mask|=holes
    lab,cnt=nd.label(mask,np.ones((3,3))); sz=nd.sum(mask,lab,range(1,cnt+1)); mask&=np.isin(lab,1+np.where(sz>=4)[0])
    col=np.dstack([R((c[...,i]*al).astype(np.float32)) for i in range(3)])/np.maximum(A,.05)[...,None]
    O=R2(n)[y0:y1,x0:x1]; O=np.asarray(Image.fromarray(O).resize((w,h),Image.BOX),np.float32)/255; col=np.where((A<.75)[...,None]&holes[...,None],O,col)
    # a touch of sharpening keeps scales, teeth and eyes readable at voxel size
    ci=Image.fromarray((np.clip(col,0,1)*255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.2,70,2)); col=np.asarray(ci,np.float32)/255
    D=R(d.astype(np.float32)); v=D[mask]; lo,hi=np.percentile(v,4),np.percentile(v,99.5); D=np.clip((D-lo)/(hi-lo),0,1)
    dt=nd.distance_transform_edt(np.pad(mask,1))[1:-1,1:-1]; inf=np.sqrt(np.clip(dt/22,0,1)*(2-np.clip(dt/22,0,1)))
    lum=col.max(2); sat=(col.max(2)-col.min(2)); glow=np.clip((lum-.62)/.25,0,1)*np.clip((sat-.32)/.25,0,1)
    front=nd.gaussian_filter(D,.6)*30+inf*9          # 0..39 voxels
    thick=np.clip(dt*2.4,2,34)                      # thin parts stay thin: horns are rods, not walls
    side=np.dstack([np.clip(front*6,0,255),np.clip(thick*7,1,255),glow*255]).astype(np.uint8); side[~mask]=0
    o=np.zeros((h,2*w,3),np.uint8); o[:,:w]=(np.clip(col,0,1)*255); o[:,:w][~mask]=0; o[:,w:]=side
    Image.fromarray(o).save(f'vox/{n}.webp',lossless=True,quality=100,method=6); print(n,w,h,int(mask.sum()),flush=True)

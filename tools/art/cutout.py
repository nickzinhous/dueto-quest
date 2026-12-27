import numpy as np,onnxruntime as ort,sys,os
from PIL import Image
S=ort.InferenceSession('/tmp/cut/isnet.onnx'); R='/home/user/dueto-quest/art/bosses/'
def box(a,r):
    for ax in(0,1):
        c=np.cumsum(np.pad(a,[(r+1,r) if i==ax else (0,0) for i in(0,1)],mode='edge'),ax); n=a.shape[ax]; a=(np.take(c,np.arange(2*r+1,n+2*r+1),ax)-np.take(c,np.arange(n),ax))/(2*r+1)
    return a
for f in sorted(os.listdir(R)):
    n=f[:-4]; im=Image.open(R+f).convert('RGB').resize((1024,1024)); a=np.asarray(im,np.float32)/255
    x=((a-.5)/1.0).transpose(2,0,1)[None]; m=S.run(None,{S.get_inputs()[0].name:x})[0][0,0]; m=(m-m.min())/(m.max()-m.min())
    if n!='nessie':
        bg=np.median(np.concatenate([a[:40].reshape(-1,3),a[-40:].reshape(-1,3),a[:,:40].reshape(-1,3),a[:,-40:].reshape(-1,3)]),0)
        d=np.clip((a-bg).max(2),0,1); key=np.clip((d-.045)/.30,0,1); al=np.maximum(np.clip((m-.15)/.6,0,1),key)
        # colour without the navy behind it
        c=np.clip((a-bg*(1-al[...,None]))/np.maximum(al[...,None],.02),0,1)
    else:
        al=np.clip((m-.25)/.5,0,1); c=a
    al[:3]=al[-3:]=0; al[:,:3]=al[:,-3:]=0
    Image.fromarray((np.dstack([c,al])*255).astype(np.uint8),'RGBA').save(f'/tmp/cut/{n}.png'); print(n,round(al.mean(),2),flush=True)

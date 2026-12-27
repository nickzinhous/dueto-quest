import bpy, numpy as np, math
from scipy.spatial import cKDTree
from skimage import measure
rng=np.random.default_rng(7)
V=lambda *a: np.array(a,dtype=np.float32)
# ---------- SDF ----------
def ell(P,c,r,rot=None):
    q=P-V(*c)
    if rot is not None: q=q@rotm(*rot).astype(np.float32)
    r=V(*r); k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1)
    return k0*(k0-1)/np.maximum(k1,1e-6)
def cone(P,a,b,ra,rb):
    a=V(*a);b=V(*b);ab=b-a;t=np.clip(((P-a)@ab)/float(ab@ab),0,1)
    return np.linalg.norm(P-a-t[...,None]*ab,axis=-1)-(ra+(rb-ra)*t)
def rotm(x,y,z):
    x,y,z=map(math.radians,(x,y,z));cx,sx,cy,sy,cz,sz=math.cos(x),math.sin(x),math.cos(y),math.sin(y),math.cos(z),math.sin(z)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def union(ds,k):
    d=ds[0]
    for e in ds[1:]: d=smin(d,e,k)
    return d
def grid_mesh(f,lo,hi,step):
    ax=[np.arange(l,h,step,dtype=np.float32) for l,h in zip(lo,hi)]
    out=np.empty([len(a) for a in ax],np.float32)
    Y,Z=np.meshgrid(ax[1],ax[2],indexing='ij')
    n=8
    for i in range(0,len(ax[0]),n):
        xs=ax[0][i:i+n]; P=np.empty((len(xs),)+Y.shape+(3,),np.float32)
        P[...,0]=xs[:,None,None];P[...,1]=Y;P[...,2]=Z; out[i:i+n]=f(P)
    v,fc,n_,_=measure.marching_cubes(out,0,spacing=(step,)*3)
    t=v[fc]; vol=np.sum(t[:,0]*np.cross(t[:,1],t[:,2]))
    if vol<0: fc=fc[:,::-1]
    return v+np.array(lo),fc
def add_mesh(name,v,f,mat,smooth=True,colors=None):
    m=bpy.data.meshes.new(name); m.from_pydata(v.tolist(),[],f.tolist()); 
    if smooth: m.shade_smooth()
    if colors is not None:
        a=m.attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[colors,np.ones(len(colors))].astype(np.float32).ravel())
    o=bpy.data.objects.new(name,m); m.materials.append(mat); bpy.context.collection.objects.link(o); return o
def horn(name,pts,r0,mat,n=24,seg=40,tip=.02,ridge=0.,flat=1.):
    pts=np.array(pts,float); t=np.linspace(0,1,seg)
    P=bez(pts,t); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]
    up=np.array([0,0,1.]) if abs(T[0][2])<.8 else np.array([0,1.,0]); vs=[]
    for i in range(seg):
        a=np.cross(T[i],up);a/=np.linalg.norm(a);b=np.cross(a,T[i])
        r=r0*((1-t[i])**.75)*(1+ridge*math.sin(i*1.5))+tip*r0
        th=np.linspace(0,2*np.pi,n,endpoint=False)
        vs.append(P[i]+r*(np.cos(th)[:,None]*a+flat*np.sin(th)[:,None]*b)); up=b
    v=np.concatenate(vs+[P[-1:]+T[-1]*tip*r0]); f=[]
    for i in range(seg-1):
        for j in range(n):
            k=(j+1)%n; f+= [[i*n+j,i*n+k,(i+1)*n+k],[i*n+j,(i+1)*n+k,(i+1)*n+j]]
    e=len(v)-1; f+=[[(seg-1)*n+j,(seg-1)*n+(j+1)%n,e] for j in range(n)]
    return add_mesh(name,v,np.array(f),mat)
def bez(p,t):
    p=[np.outer(np.ones_like(t),q) for q in p]
    while len(p)>1: p=[p[i]*(1-t)[:,None]+p[i+1]*t[:,None] for i in range(len(p)-1)]
    return p[0]
def ball(name,c,r,mat,scale=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,location=c,radius=r); o=bpy.context.object;o.scale=scale;o.name=name
    bpy.ops.object.shade_smooth(); o.data.materials.append(mat); return o
# ---------- noise ----------
def noise3(p,s=1.,seed=0):
    r=np.random.default_rng(seed); o=np.zeros(len(p))
    for i in range(10):
        d=r.normal(size=3); o+=np.sin(p@d*s+r.uniform(0,6.28))
    return o/4.5
# ---------- materials ----------
def lin(h):
    c=np.array([int(h[i:i+2],16)/255 for i in (1,3,5)]); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def mat(name,color='#888888',rough=.6,bump=0.,bscale=8.,emit=None,estr=0,attr=False,metal=0,voro=False,color2=None,sss=0,coat=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*lin(color),1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Scale'].default_value=.15
    if emit: b.inputs['Emission Color'].default_value=(*lin(emit),1); b.inputs['Emission Strength'].default_value=estr
    if attr:
        a=nt.nodes.new('ShaderNodeAttribute');a.attribute_name='Col'; nt.links.new(a.outputs['Color'],b.inputs['Base Color'])
    if bump or color2:
        n=nt.nodes.new('ShaderNodeTexVoronoi' if voro else 'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=bscale
        if not voro: n.inputs['Detail'].default_value=8
        g=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(g.outputs['Object'],n.inputs['Vector'])
        out=n.outputs['Distance'] if voro else n.outputs[0]
        if bump:
            u=nt.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.12
            nt.links.new(out,u.inputs['Height']);nt.links.new(u.outputs[0],b.inputs['Normal'])
        if color2:
            r=nt.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(*lin(color2),1);r.color_ramp.elements[1].color=(*lin(color),1)
            r.color_ramp.elements[0].position=.35;r.color_ramp.elements[1].position=.65 if not voro else .5
            nt.links.new(out,r.inputs[0]);nt.links.new(r.outputs[0],b.inputs['Base Color'])
    return m
# ---------- fur ----------
def fur(v,f,count,length,color,name='fur',keep=None,grav=(0,0,-1),lift=.45,clump=.75,clumps=2600,wid=.007,segs=7,wild=.25,droop=.5,rough=.55,flow=None,seed=1):
    """length(p,n)->len, color(p,n,rand)->rgb linear, keep(p,n)->bool"""
    r=np.random.default_rng(seed); tri=v[f]; cr=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]); A=np.linalg.norm(cr,axis=1); N=cr/np.maximum(A,1e-9)[:,None]
    def samp(k):
        i=r.choice(len(f),k,p=A/A.sum()); a,b=r.random((2,k)); s=a+b>1; a[s]=1-a[s]; b[s]=1-b[s]
        p=tri[i,0]+a[:,None]*(tri[i,1]-tri[i,0])+b[:,None]*(tri[i,2]-tri[i,0]); n=N[i]
        if keep is not None: m=keep(p,n); p,n=p[m],n[m]
        return p,n
    cen=v.mean(0)
    def strand(p,n,wildness):
        g=np.array(grav,float) if flow is None else flow(p,n)
        t=g-(n*np.sum(n*g,1)[:,None]); t/=np.linalg.norm(t,axis=1)[:,None]+1e-6
        d=t+n*lift+r.normal(size=p.shape)*wildness; d/=np.linalg.norm(d,axis=1)[:,None]
        L=length(p,n)*r.uniform(.75,1.15,len(p)); s=np.linspace(0,1,segs)[None,:,None]
        gg=np.broadcast_to(g,p.shape)
        return p[:,None]+d[:,None]*L[:,None,None]*s+gg[:,None]*droop*(L[:,None,None])*s**2, L
    p,n=samp(count); S,L=strand(p,n,wild*.5); cp,cn=samp(clumps); CS,CL=strand(cp,cn,wild*1.3)
    _,ix=cKDTree(cp).query(p); s=np.linspace(0,1,segs)[None,:,None]
    S=S*(1-clump*s**1.3)+CS[ix]*(clump*s**1.3)
    cv=bpy.data.hair_curves.new(name); cv.add_curves([segs]*len(p)); cv.points.foreach_set('position',S.astype(np.float32).ravel())
    rad=np.tile(wid*(1-np.linspace(0,1,segs)**1.5*.9),len(p)).astype(np.float32)
    a=cv.attributes.get('radius') or cv.attributes.new('radius','FLOAT','POINT'); a.data.foreach_set('value',rad)
    crand=r.random(clumps*2)[ix]; col=color(p,n,crand); tipc=np.linspace(.38,1.35,segs)[None,:,None]
    C=np.concatenate([np.clip(col[:,None]*tipc,0,1),np.ones((len(p),segs,1))],2).astype(np.float32)
    a=cv.attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',C.ravel())
    o=bpy.data.objects.new(name,cv); m=mat(name,rough=rough,attr=True); cv.materials.append(m); bpy.context.collection.objects.link(o); return o
def vnormals(v,f):
    n=np.zeros_like(v); t=v[f]; c=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
    for i in range(3): np.add.at(n,f[:,i],c)
    return n/np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None]
# ---------- scene ----------
def start():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def area(loc,target,color,power,size):
    from mathutils import Vector
    l=bpy.data.lights.new('l','AREA');l.color=tuple(lin(color));l.energy=power;l.size=size;o=bpy.data.objects.new('l',l);o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o)
def point(loc,color,power,r=.1):
    l=bpy.data.lights.new('p','POINT');l.color=tuple(lin(color));l.energy=power;l.shadow_soft_size=r;o=bpy.data.objects.new('p',l);o.location=loc;bpy.context.collection.objects.link(o)
def render(path,cam,target,lens=70,res=1024,res_y=None,samples=48,ambient='#1c2740',amb=.5,transparent=True):
    from mathutils import Vector
    sc=bpy.context.scene; c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);o.location=cam
    o.rotation_euler=(Vector(target)-Vector(cam)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);sc.camera=o
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    bg.inputs[0].default_value=(*lin(ambient),1);bg.inputs[1].default_value=amb
    if not w.node_tree.nodes.get('World Output'):
        ot=w.node_tree.nodes.new('ShaderNodeOutputWorld');w.node_tree.links.new(bg.outputs[0],ot.inputs[0])
    sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=samples;sc.cycles.use_denoising=True;sc.cycles.use_adaptive_sampling=True
    sc.cycles.max_bounces=5;sc.render.film_transparent=transparent;sc.render.resolution_x=res;sc.render.resolution_y=res_y or res
    sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Punchy' if True else 'None'
    sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.filepath=path
    bpy.ops.render.render(write_still=True)

import sys; from common import *; from paint import *
which=sys.argv[1]; Q=float(sys.argv[2]); start(); R=np.random.default_rng(4)
def bpt(shape,sd,oct=6,b=3):
    r=np.random.default_rng(sd);o=0
    for k in range(oct):
        n=b*2**k; o=o+np.asarray(Image.fromarray(r.random((n+1,n+1)).astype(np.float32)).resize((shape[1],shape[0]),3))*.5**k
    return (o-o.min())/(o.max()-o.min())
def terrain(name,x0,x1,y0,y1,hf,colf,n=420):
    xs=np.linspace(x0,x1,n);ys=np.linspace(y0,y1,n);X,Y=np.meshgrid(xs,ys);Z=hf(X,Y)
    v=np.stack([X,Y,Z],-1).reshape(-1,3); i=np.arange(n*n).reshape(n,n); a,b,c,d=i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,1:].ravel(),i[1:,:-1].ravel()
    f=np.r_[np.c_[a,b,c],np.c_[a,c,d]]; gy,gx=np.gradient(Z,ys,xs); nz=1/np.sqrt(1+gx**2+gy**2)
    add_mesh(name,v,f,mat(name,attr=True,rough=.9,bump=.5,bscale=3),colors=colf(X,Y,Z,nz).reshape(-1,3)); return X,Y,Z,nz
def mix(a,b,t): t=np.clip(t,0,1)[...,None]; return a*(1-t)+b*t
def pine_mesh(col,snow):
    vs=[];fs=[];cs=[];k=0; r=np.random.default_rng(1)
    for i in range(9):
        z=.12+i*.1; R0=.27*(1-i/9.5); n=13; th=np.linspace(0,2*np.pi,n,endpoint=False)+i; rr=R0*r.uniform(.7,1.15,n)
        p=np.r_[np.c_[rr*np.cos(th),rr*np.sin(th),np.full(n,z)-r.uniform(.0,.05,n)],[[0,0,z+.2]]]; vs.append(p); fs+= [[k+j,k+(j+1)%n,k+n] for j in range(n)]
        cc=np.tile(lin(col),(n+1,1)); cc[n]=lin(snow); cs.append(cc); k+=n+1
    m=bpy.data.meshes.new('pine');m.from_pydata(np.concatenate(vs).tolist(),[],fs);a=m.attributes.new('Col','FLOAT_COLOR','POINT');C=np.concatenate(cs);a.data.foreach_set('color',np.c_[C,np.ones(len(C))].astype(np.float32).ravel())
    m.materials.append(mat('pm',attr=True,rough=.9)); return m
def scatter(mesh,pts,s0,s1):
    for p in pts:
        o=bpy.data.objects.new('t',mesh);o.location=p;s=R.uniform(s0,s1);o.scale=(s,s,s*R.uniform(1,1.35));o.rotation_euler=(0,0,R.uniform(0,6));bpy.context.collection.objects.link(o)
def box(c,s,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c);o=bpy.context.object;o.scale=s;o.rotation_euler=rot;o.data.materials.append(m);return o
def pick(X,Y,Z,nz,cond,k):
    i=np.flatnonzero((cond(X,Y,Z)&(nz>.72)).ravel()); i=R.choice(i,min(k,len(i)),replace=False); return np.c_[X.ravel()[i],Y.ravel()[i],Z.ravel()[i]]
def lerp(a,b,t): return a+(b-a)*np.clip(t,0,1)
lampm=mat('lamp','#ff9a30',.3,emit='#ff9420',estr=2.4); wood=mat('wood','#5a3d28',.8,.7,6,color2='#2c1c12'); stone=mat('stone','#8a8490',.85,.8,4,color2='#4c4854')
W,H=1600,640
def water(z,col='#0c2233'):
    w=mat('water',col,.08,.12,1.4,metal=.2); box((0,20,z),(160,140,.02),w)
if which=='summit':   # winding lantern path to a beacon on the peak
    N1,N2=bpt((420,420),2),bpt((420,420),7,5,8)
    def hf(X,Y):
        n=N1*1.7+N2*.9; rg=(1-np.abs(2*bpt(X.shape,17,7,6)-1))**1.6; hgt=lambda e:e+rg*3.2*np.clip((e-1.5)/4,0,1)*np.clip((11-e)/3,.15,1); d=np.hypot((X-5)/8.5,(Y-20)/10); d2=np.hypot((X+13)/9,(Y-32)/9); d3=np.hypot((X-20)/8,(Y-34)/9)
        return n+hgt(10*np.exp(-d**1.35*1.7)*(.85+.25*N2))+hgt(8.5*np.exp(-d2**1.3*1.7)*(.7+.5*N2))+hgt(8*np.exp(-d3**1.3*1.7)*(.7+.5*N2))-1.6
    X,Y,Z,nz=terrain('g',-30,32,-2,46,hf,lambda X,Y,Z,nz: mix(mix(np.broadcast_to(lin('#2a4a3f'),X.shape+(3,)),lin('#4a4766'),np.maximum((1-nz)*3.2-.5,(Z-2.6)*.8)),lin('#e9ecff'),np.clip((nz-.5)*3.4,0,1)*np.clip((Z-3)*.7,0,1)))
    from scipy.interpolate import RegularGridInterpolator as RG
    G=RG((Y[:,0],X[0]),Z); path=bez([(-7,1.5),(4,4),(-9,9),(12,11),(-1,15),(8,17),(5,20)],np.linspace(0,1,260)); pz=G(np.c_[path[:,1],path[:,0]])
    pm=mat('path','#d8b98a',.8,.4,8)
    for i in range(0,259):
        if i%2==0: o=ball('s',(path[i,0],path[i,1],pz[i]+.02),.2*(1-.45*i/260),pm,(1.4,1,.25))
    for i in np.linspace(6,250,14).astype(int):
        x,y,z=path[i,0]+.45,path[i,1],G((path[i,1],path[i,0]+.45)); box((x,y,z+.35),(.06,.06,.7),wood); ball('l',(x,y,z+.78),.13,lampm); point((x,y-.15,z+.85),'#ffab3d',45,.08)
    top=(5,20,float(G((20,5)))); horn('tower',[(top[0],top[1],top[2]-.3),(top[0],top[1],top[2]+1.4)],.5,stone,seg=8,tip=.4); ball('b',(top[0],top[1],top[2]+1.6),.42,mat('bc','#ffe9a8',.2,emit='#ffb030',estr=4)); point((top[0],top[1]-1,top[2]+2.2),'#ffcf5a',1800,.4)
    p=pick(X,Y,Z,nz,lambda X,Y,Z:(Z<3.6)&(Y>1)&(np.min(np.abs((X[...,None]-path[::12,0])**2+(Y[...,None]-path[::12,1])**2)-.0*Y[...,None],-1)>np.where(Y<9,3.2,1.2)),int(1300)); scatter(pine_mesh('#1d4038','#58806f'),p,.9,1.5)
    cam,tg,lens=(0,-9,3.8),(1.5,20,5.9),28; sky=('#141a3e','#5a4a86','#f0a87a'); aur=('#46e0b0',.0); suns='#ffcf9a'; amb='#4a4a80'
elif which=='radio':  # northern lake at night, radio mast and a cabin listening
    N1,N2=bpt((420,420),5),bpt((420,420),9,5,8)
    def hf(X,Y):
        n=N1*1.1+N2*.6; shore=np.clip((X-1.5)/4,-1,1)*1.1; far=np.clip((Y-28)/6,0,1)*(2+7*N2*np.clip(np.abs(X+4)/14,.25,1)); near=np.where(Y<26,shore+n*.6-.35,0); return np.where(Y<26,near*np.clip((26-Y)/5,0,1)-.4*np.clip((Y-21)/5,0,1),far-.5)
    X,Y,Z,nz=terrain('g',-34,34,-3,46,hf,lambda X,Y,Z,nz: mix(np.broadcast_to(lin('#24433f'),X.shape+(3,)),lin('#dfe8ff'),np.where(Y>26,(nz-.5)*3*(Z>1.8),(N1-.35)*2.2)))
    water(-.05)
    zc=.9; box((6,9,zc+.55),(2.2,1.7,1.1),wood); 
    for s in(-1,1): box((6+s*.62,9,zc+1.45),(1.65,2.1,.12),mat('roof','#dfe6f5',.8,.4,4),(0,s*.62,0))
    for x in(5.5,6.5): box((x,8.13,zc+.6),(.42,.04,.45),lampm)
    point((6,7.4,zc+.7),'#ffab3d',160,.2)
    bx,by=9.2,13
    for a in range(3):
        an=a*2.09+.4; horn('leg',[(bx+.8*math.cos(an),by+.8*math.sin(an),.5),(bx,by,9.4)],.07,stone,n=8,seg=4,tip=.8)
    for i in range(12):
        z=1+i*.68; w=.8*(1-(z-.5)/9)
        for a in range(3):
            p=[(bx+w*math.cos(a*2.09+.4+k),by+w*math.sin(a*2.09+.4+k),z+(.0 if k==0 else .45)) for k in(0,2.09)]; horn('x',p,.035,stone,n=6,seg=3,tip=.9)
    ball('beacon',(bx,by,9.6),.2,mat('rd','#ff6a5a',.3,emit='#ff2a1a',estr=5))
    for i,rr in enumerate((1.2,2.1,3.0)):
        bpy.ops.mesh.primitive_torus_add(location=(bx,by,9.6),major_radius=rr,minor_radius=.028,rotation=(1.57,0,0),major_segments=90); bpy.context.object.data.materials.append(mat('w%d'%i,'#88ffff',.3,emit='#49e6c8',estr=2.2-.6*i))
    p=np.r_[pick(X,Y,Z,nz,lambda X,Y,Z:(Y<24)&(Z>.25)&(np.hypot(X-6,Y-8)>2.6)&(np.hypot(X-9.2,Y-13)>1.3)&~((X<8.5)&(Y<8.5)&(X>1)),240),pick(X,Y,Z,nz,lambda X,Y,Z:(Y>27)&(Z>.1)&(Z<2.6),800)]; scatter(pine_mesh('#1a3b3a','#9fb8c8'),p,1.3,2.7)
    cam,tg,lens=(-1,-8,2.4),(1.2,20,5.3),27; sky=('#0a1230','#173a5c','#3a7f8a'); aur=('#3df0b0',1.); suns='#b9d4ff'; amb='#20406a'
elif which=='camp':   # campfire circle in the forest: speaking
    N1,N2=bpt((420,420),3),bpt((420,420),8,5,8)
    def hf(X,Y): return N1*1.2*np.clip(np.hypot(X-3,Y-8)/7,0,1)+np.clip((Y-22)/8,0,1)*4*N2
    X,Y,Z,nz=terrain('g',-30,30,-4,44,hf,lambda X,Y,Z,nz: mix(np.broadcast_to(lin('#263a22'),X.shape+(3,)),lin('#5a4630'),1.6-np.hypot(X-3,Y-8)/2.6))
    for i in range(7): a=i*.9; horn('lg',[(3+.7*math.cos(a),8+.7*math.sin(a),.1),(3,8,.75)],.11,wood,n=10,seg=5,tip=.7)
    fire=[mat('f%d'%i,c,.5,emit=c,estr=e) for i,(c,e) in enumerate((('#ff4a0a',1.3),('#ff7a10',2.2),('#ffb030',3.6)))]
    for i in range(26):
        a=R.uniform(0,6.28);d=R.uniform(0,.5);h_=R.uniform(.6,1.9)*(1-d); x,y=3+d*math.cos(a),8+d*math.sin(a); horn('fl',[(x,y,.2),(x+R.normal()*.15,y,.2+h_*.5),(x*.6+1.2+R.normal()*.25,y,.2+h_)],.17,fire[int(d<.35)+int(d<.18)],n=10,seg=12)
    point((3,7.8,1.3),'#ff8a30',2600,.35)
    for a in(.15,1.2,2.2,3.0): 
        c=(3+2.7*math.cos(a),8+2.3*math.sin(a),.35); horn('log',[(c[0]-.9*math.sin(a),c[1]+.9*math.cos(a),.33),(c[0]+.9*math.sin(a),c[1]-.9*math.cos(a),.33)],.3,wood,n=16,seg=4,tip=.95)
    tent=mat('tent','#c2573f',.8,.2,3)
    for x0,y0,k in((8.3,12.5,1.2),(-3.6,13.5,1.1)):
        v=np.array([(-1,-1,0),(1,-1,0),(0,-1,1.5),(-1,1.2,0),(1,1.2,0),(0,1.2,1.5)])*k+np.array([x0,y0,.1]); add_mesh('tn',v,np.array([(0,2,5),(0,5,3),(1,4,5),(1,5,2),(3,5,4)]),tent,smooth=False); point((x0,y0,.8),'#ffc070',70,.2)
    p=pick(X,Y,Z,nz,lambda X,Y,Z:(Y>9)&(np.hypot(X-3,Y-9)>7.5)|((np.abs(X-2)>9)&(Y>2)),900); scatter(pine_mesh('#1c3a2c','#3f6a50'),p,2.2,4.4)
    cam,tg,lens=(.5,-8,2.6),(1.0,12,2.9),30; sky=('#0b1030','#2a2a5c','#8a4f6a'); aur=('#8a6aff',.35); suns='#8fa4e8'; amb='#27305c'
elif which=='library': # observatory on a cliff: cards and tutor
    N1,N2=bpt((420,420),6),bpt((420,420),12,5,8)
    def hf(X,Y):
        d=np.hypot((X-6.5)/5.2,(Y-13)/6); return 3.4/(1+np.exp((d-1+.45*(bpt(X.shape,19,7,7)-.5))*11))*(.88+.2*N2)+N1*.5-.7+np.clip((Y-30)/7,0,1)*9*N2*np.clip(np.abs(X)/16,.2,1)
    X,Y,Z,nz=terrain('g',-34,34,-3,46,hf,lambda X,Y,Z,nz: mix(np.broadcast_to(lin('#3b5a44'),X.shape+(3,)),lin('#5d5470'),(1-nz)*4-.35)); water(-.1,'#132a4a'); z=2.9
    wall=mat('wall','#cfc3b4',.8,.5,5,color2='#93868c'); dome=mat('dome','#3f8f88',.35,.3,5,metal=.6,color2='#25605f')
    def cyl(c,r,h_,m,n=48): bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=h_,location=c);bpy.ops.object.shade_smooth_by_angle(angle=.6) if hasattr(bpy.ops.object,'shade_smooth_by_angle') else None;bpy.context.object.data.materials.append(m)
    cyl((6.5,13,z+1.1),1.9,2.4,wall); cyl((6.5,13,z+2.35),2.05,.18,stone); ball('d',(6.5,13,z+2.4),1.85,dome); cyl((10.2,14,z+.8),1.1,1.9,wall); ball('d',(10.2,14,z+1.75),1.05,dome); box((3.2,13.5,z+.5),(2.6,1.8,1.5),wall); box((3.2,13.5,z+1.32),(2.9,2.1,.16),stone)
    horn('tel',[(6.3,12.2,z+3.3),(4.6,9.9,z+5.3)],.26,mat('tm','#d6a94a',.3,metal=.9),n=24,seg=6,tip=.75)
    for x,y,w in((5.6,11.22,z+1.1),(6.5,11.05,z+1.1),(7.4,11.22,z+1.1),(2.5,12.55,z+.6),(3.2,12.55,z+.6),(3.9,12.55,z+.6),(10.2,12.85,z+.9)): box((x,y,w),(.38,.12,.95),lampm); point((x,y-.5,w),'#ffb04a',60,.15)
    p=np.r_[pick(X,Y,Z,nz,lambda X,Y,Z:(Y<22)&(Z>1.6)&(np.hypot(X-6.5,Y-13)>3.1)&(np.hypot(X-3,Y-12)>2.2)&(Y>12),50),pick(X,Y,Z,nz,lambda X,Y,Z:(Y>30)&(Z>.2)&(Z<3),500)]; scatter(pine_mesh('#24463a','#4f7f68'),p,1.2,2.4)
    cam,tg,lens=(-1,-9,3.2),(1.6,20,5.4),30; sky=('#120f38','#4a3a86','#d77f9a'); aur=('#6ad0ff',.2); suns='#ffc9b0'; amb='#4a4488'
elif which=='light': # lighthouse on the Atlantic coast: the tutor
    N1,N2=bpt((420,420),16),bpt((420,420),22,5,8)
    def hf(X,Y):
        d=np.hypot((X-7.5)/4.6,(Y-13)/5); return 2.6/(1+np.exp((d-1+.6*(bpt(X.shape,19,7,7)-.5))*10))*(.8+.3*N2)+1.6*np.exp(-np.hypot((X+9)/6,(Y-30)/4)**2)*N2*2-.45
    X,Y,Z,nz=terrain('g',-34,34,-3,46,hf,lambda X,Y,Z,nz: mix(np.broadcast_to(lin('#40604a'),X.shape+(3,)),lin('#4d4a60'),(1-nz)*4-.3)); w=mat('sea','#123047',.12,.5,.55,metal=.15); box((0,40,-.1),(300,300,.02),w); z=2.1
    wh=mat('wh','#efe7dc',.7,.3,6); rd=mat('rd','#b8392f',.6,.3,6)
    for i in range(6): r0=1.05-.09*i; bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=r0,radius2=r0-.09,depth=1.0,location=(7.5,13,z+.5+i)); bpy.context.object.data.materials.append(rd if i%2 else wh)
    def cyl(c,r,h_,m): bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=r,depth=h_,location=c); bpy.context.object.data.materials.append(m)
    cyl((7.5,13,z+6.08),.8,.14,stone); cyl((7.5,13,z+6.55),.42,.8,lampm); bpy.ops.mesh.primitive_cone_add(vertices=40,radius1=.62,radius2=0,depth=.6,location=(7.5,13,z+7.2)); bpy.context.object.data.materials.append(rd); point((7.5,12.2,z+6.5),'#ffb84a',500,.3)
    box((9.9,13.2,z+.6),(2.2,1.7,1.2),wh)
    for s in(-1,1): box((9.9,13.2+s*.45,z+1.45),(2.4,1.2,.12),rd,(s*-.7,0,0))
    for x in(9.4,10.4): box((x,12.33,z+.6),(.36,.05,.5),lampm)
    point((9.9,11.8,z+.6),'#ffb04a',60,.15)
    cam,tg,lens=(-1,-9,2.6),(1.6,20,4.9),29; sky=('#0c1438','#2c4a86','#e08f7a'); aur=('#6ad0ff',0); suns='#ffc9a0'; amb='#33508a'
elif which=='autumn': # maple valley with a river, the whole year ahead: calendar
    N1,N2=bpt((420,420),26),bpt((420,420),27,5,8)
    def hf(X,Y): r=np.abs(X-2.5*np.sin(Y*.22)-1); return np.clip(r-1.1,-.6,1.2)*.7+np.clip(r/9,0,1)**1.4*3.2*(.5+N1)+np.clip((Y-28)/8,0,1)*9*N2*np.clip(np.abs(X-1)/9,.18,1)
    X,Y,Z,nz=terrain('g',-32,34,-3,46,hf,lambda X,Y,Z,nz: mix(mix(np.broadcast_to(lin('#6a5a2e'),X.shape+(3,)),lin('#5d5a72'),(Z-4)*.6),lin('#eef0ff'),(Z-5.6)*1.2*(nz>.5))); water(.0,'#1d4a63')
    def tree(cols,sd):
        r=np.random.default_rng(sd); P=[];F=[];C=[];k=0
        for i in range(260):
            d=r.normal(size=3); d/=np.linalg.norm(d); c=np.array([0,0,.95])+d*np.array([.42,.42,.5])*r.uniform(.5,1); q=c+r.normal(size=(3,3))*.12; P.append(q);F.append([k,k+1,k+2]);C.append(np.tile(lin(cols[r.integers(len(cols))])*(.6+.6*c[2]/1.4),(3,1)));k+=3
        for a in range(5): t0=a*1.257;t1=t0+1.257; P.append(np.array([[.05*math.cos(t0),.05*math.sin(t0),0],[.05*math.cos(t1),.05*math.sin(t1),0],[0,0,.9]]));F.append([k,k+1,k+2]);C.append(np.tile(lin('#3a2618'),(3,1)));k+=3
        m=bpy.data.meshes.new('mt');m.from_pydata(np.concatenate(P).tolist(),[],F);a=m.attributes.new('Col','FLOAT_COLOR','POINT');c=np.concatenate(C);a.data.foreach_set('color',np.c_[c,np.ones(len(c))].astype(np.float32).ravel());m.materials.append(mat('mm%d'%sd,attr=True,rough=.8));return m
    for i,cols in enumerate((('#d9482a','#b5301f','#ef7a35'),('#f0a030','#e8c04a','#d97a24'),('#c8602a','#8f2f1f','#e89a3a'))): scatter(tree(cols,i),pick(X,Y,Z,nz,lambda X,Y,Z:(Z>.35)&(Z<4.5)&(Y>4.5)&((np.abs(X-1)>5)|(Y>13)),330),1.1,2.0)
    scatter(pine_mesh('#234a3c','#4f8068'),pick(X,Y,Z,nz,lambda X,Y,Z:(Z>.4)&(Z<4.5)&(Y>9),260),1.4,2.6)
    area((2,-14,14),(2,16,2),'#ffd2a0',9000,14); cam,tg,lens=(1,-9,5.6),(1,20,3.9),30; sky=('#2b3a7a','#8a6aa8','#ffc08a'); aur=('#6ad0ff',0); suns='#ffd9a0'; amb='#8a7aa8'
area((-22,-10,22),(3,14,2),suns,14000,8); area((24,30,16),(3,14,2),'#8f9cff',9000,8)
out='l_%s.png'%which; render(out,cam,tg,lens=lens,res=int(W*Q),res_y=int(H*Q),samples=int(20+20*Q),ambient=amb,amb=.55)
a=np.asarray(Image.open(out).convert('RGBA'),float)/255; h0,w0=a.shape[:2]; yy,xx=np.mgrid[0:h0,0:w0]; yy=yy/h0;xx=xx/w0; al=a[...,3:]
t=np.clip(yy/.62,0,1)[...,None]; S=np.where(t<.55,h(sky[0])+(h(sky[1])-h(sky[0]))*t/.55,h(sky[1])+(h(sky[2])-h(sky[1]))*(t-.55)/.45)
cl=np.asarray(Image.fromarray(bpt((512,512),21,7,4).astype(np.float32)).resize((w0,int(h0*2.6)),3))[:h0]; S=S+(h(sky[2])-S)*(np.clip((cl-.5)*2.2,0,.5)*np.clip(1.2-np.abs(yy-.42)*3,0,1))[...,None]
for _ in range(320):
    y,x=int(R.uniform(0,.45)*h0),int(R.uniform(0,1)*w0); S[y:y+2,x:x+2]+=R.uniform(.15,.7)*(1-y/h0*2)
if aur[1]:
    x=xx*8; base=.36+.07*np.sin(x*.9)+.04*np.sin(x*2.3+1); d=base-.06-yy; ray=.55+.45*bpt((4,256),31,6,20)[1][np.clip((xx*255).astype(int),0,255)]; A=np.where(d>0,np.exp(-d*7),np.exp(d*50))*ray; S=S+h(aur[0])*(A*.75*aur[1])[...,None]+h('#a070ff')*(np.where(d>0,np.exp(-((d-.22)/.1)**2),0)*ray*.3*aur[1])[...,None]
c=a[...,:3]; hot=np.clip((c.mean(2)-.78)/.16,0,1)[...,None]*(which!='x'); c=c*(1-hot)+c*np.array([1,.84,.5])*hot; c=kuwahara(c,3)*.7+c*.3; l=c.mean(2); c=np.clip(c+(l-nd.gaussian_filter(l,8))[...,None]*.5,0,1); o=S*(1-al)+c*al
b=np.clip(o.max(2)-.75,0,1)[...,None]*o*al*2.5; bl=sum(nd.gaussian_filter(b[::4,::4],(s,s,0))*w for s,w in((2,.6),(6,.6),(14,.6))); bl=np.stack([np.asarray(Image.fromarray(bl[...,i].astype(np.float32)).resize((w0,h0),3)) for i in range(3)],2)
o=1-(1-np.clip(o,0,1))*(1-np.clip(bl,0,1)); g=o.mean(2,keepdims=True); o=np.clip(g+(o-g)*1.15,0,1)
im=Image.fromarray((o*255).astype(np.uint8)); im=im.resize((800,320),Image.LANCZOS)
from PIL import ImageFilter; im.filter(ImageFilter.UnsharpMask(1.2,80,2)).resize((1600,640),Image.NEAREST).save('out/%s.jpg'%which,quality=88)

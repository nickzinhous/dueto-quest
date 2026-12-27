// Lights a voxel scene: sun with soft shadows, sky, one bounce and the glow of fire, eyes and magic.
// bake <in.raw> <out.raw> <threads-part> ; in: int32 X,Y,Z, float sun[3],sunc[3],sky[3],ground[3]; then rgb[3*n], glow[n], mat[n] (x fastest, then y, z)
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <math.h>
static int X,Y,Z; static uint8_t *C,*G,*M; static float S[3],SC[3],SK[3],GR[3],R[3],RC[3];
static float lin[256];
static inline int at(int x,int y,int z){return x+X*(y+Y*z);}
static uint32_t rs=12345; static inline float rnd(){rs^=rs<<13;rs^=rs>>17;rs^=rs<<5;return (rs>>8)*(1.f/16777216.f);}
// walks the grid; returns the index of the first filled cell or -1, and the side it was entered from
static int march(float ox,float oy,float oz,float dx,float dy,float dz,float maxd,int *nx){
  int x=floorf(ox),y=floorf(oy),z=floorf(oz); int sx=dx>0?1:-1,sy=dy>0?1:-1,sz=dz>0?1:-1;
  float ix=fabsf(1/(dx==0?1e-6f:dx)),iy=fabsf(1/(dy==0?1e-6f:dy)),iz=fabsf(1/(dz==0?1e-6f:dz));
  float tx=(dx>0?x+1-ox:ox-x)*ix,ty=(dy>0?y+1-oy:oy-y)*iy,tz=(dz>0?z+1-oz:oz-z)*iz,t=0; int side=0;
  while(t<maxd){
    if(tx<ty&&tx<tz){x+=sx;t=tx;tx+=ix;side=dx>0?1:0;}else if(ty<tz){y+=sy;t=ty;ty+=iy;side=dy>0?3:2;}else{z+=sz;t=tz;tz+=iz;side=dz>0?5:4;}
    if(x<0||y<0||z<0||x>=X||y>=Y||z>=Z){ if((x<0&&dx<0)||(y<0&&dy<0)||(z<0&&dz<0)||(x>=X&&dx>0)||(y>=Y&&dy>0)||(z>=Z&&dz>0))return -1; continue; }
    int i=at(x,y,z); if(M[i]){*nx=side;return i;}
  } return -1;}
static const int N6[6][3]={{1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}};
static const int SIDE[6]={1,0,3,2,5,4}; // entered going +x means the face looks to -x
int main(int c,char**v){
  FILE*f=fopen(v[1],"rb"); int d[3]; fread(d,4,3,f); X=d[0];Y=d[1];Z=d[2]; fread(S,4,3,f);fread(SC,4,3,f);fread(SK,4,3,f);fread(GR,4,3,f);fread(R,4,3,f);fread(RC,4,3,f);
  size_t n=(size_t)X*Y*Z; C=malloc(3*n);G=malloc(n);M=malloc(n); fread(C,1,3*n,f);fread(G,1,n,f);fread(M,1,n,f);fclose(f);
  for(int i=0;i<256;i++)lin[i]=powf(i/255.f,2.2f);
  f=fopen(v[2],"wb"); int count=0; int RAYS=150;
  for(int z=0;z<Z;z++)for(int y=0;y<Y;y++)for(int x=0;x<X;x++){int i=at(x,y,z); if(!M[i])continue;
    for(int k=0;k<6;k++){int a=x+N6[k][0],b=y+N6[k][1],e=z+N6[k][2];
      if(a>=0&&b>=0&&e>=0&&a<X&&b<Y&&e<Z&&M[at(a,b,e)])continue;
      if(k==5&&z<Z/3) continue; if(k==3&&y<2) continue;
      float nx=N6[k][0],ny=N6[k][1],nz=N6[k][2]; float L[3]={0,0,0},E=0;
      float px=x+.5f+nx*.501f,py=y+.5f+ny*.501f,pz=z+.5f+nz*.501f; int sd;
      // soft normal: the direction in which the neighbourhood is empty, so that round shapes are lit as round
      float gx=0,gy=0,gz=0; for(int q=-2;q<=2;q++)for(int r=-2;r<=2;r++)for(int s=-2;s<=2;s++){int A=x+q,B=y+r,D=z+s; if(A<0||B<0||D<0||A>=X||B>=Y||D>=Z||!M[at(A,B,D)]){gx+=q;gy+=r;gz+=s;}}
      float gl=sqrtf(gx*gx+gy*gy+gz*gz)+1e-3f; gx/=gl;gy/=gl;gz/=gl; float w=.55f; float mx=nx*(1-w)+gx*w,my=ny*(1-w)+gy*w,mz=nz*(1-w)+gz*w; gl=sqrtf(mx*mx+my*my+mz*mz)+1e-3f; mx/=gl;my/=gl;mz/=gl;
      float nl=mx*S[0]+my*S[1]+mz*S[2]; float sun=0;
      if(nl>0&&nx*S[0]+ny*S[1]+nz*S[2]>-.2f){ for(int r=0;r<10;r++){float j=.09f; float q1=px+(rnd()-.5f)*.9f*(nx==0),q2=py+(rnd()-.5f)*.9f*(ny==0),q3=pz+(rnd()-.5f)*.9f*(nz==0); if(march(q1+mx*.6f,q2+my*.6f,q3+mz*.6f,S[0]+(rnd()-.5f)*j,S[1]+(rnd()-.5f)*j,S[2]+(rnd()-.5f)*j,200,&sd)<0)sun+=.1f;} sun*=nl; }
      float rl=mx*R[0]+my*R[1]+mz*R[2],rim=0; if(rl>0&&M[i]==1&&nx*R[0]+ny*R[1]+nz*R[2]>-.2f){ for(int r=0;r<6;r++) if(march(px+mx*.6f,py+my*.6f,pz+mz*.6f,R[0]+(rnd()-.5f)*.2f,R[1]+(rnd()-.5f)*.2f,R[2]+(rnd()-.5f)*.2f,200,&sd)<0)rim+=1/6.f; rim*=rl; }
      for(int r=0;r<RAYS;r++){ float u=rnd()*6.2831853f,h=2*rnd()-1,s=sqrtf(1-h*h); float rx=nx+s*cosf(u)*.999f,ry=ny+s*sinf(u)*.999f,rz=nz+h*.999f; float l=sqrtf(rx*rx+ry*ry+rz*rz)+1e-6f; rx/=l;ry/=l;rz/=l;
        int j=march(px,py,pz,rx,ry,rz,120,&sd);
        if(j<0){float t=.5f+.5f*ry; for(int q=0;q<3;q++)L[q]+=GR[q]*(1-t)+SK[q]*t;}
        else{ float g=G[j]/255.f; E+=g*g*3.2f; int hk=SIDE[sd]; float hl=N6[hk][0]*S[0]+N6[hk][1]*S[1]+N6[hk][2]*S[2];
          float lit=0; if(hl>0){int hx=j%X,hy=(j/X)%Y,hz=j/X/Y,q; if(march(hx+.5f+N6[hk][0]*.6f,hy+.5f+N6[hk][1]*.6f,hz+.5f+N6[hk][2]*.6f,S[0],S[1],S[2],160,&q)<0)lit=hl;}
          for(int q=0;q<3;q++)L[q]+=lin[C[3*j+q]]*(lit*SC[q]+SK[q]*.25f); } }
      uint8_t o[12]; o[0]=x;o[1]=y;o[2]=z;o[3]=k;
      float gg=G[i]/255.f;
      for(int q=0;q<3;q++){float alb=lin[C[3*i+q]]; float val=alb*(sun*SC[q]+rim*RC[q]+L[q]/RAYS)+rim*RC[q]*.018f; val=val*(1-gg)+alb*2.2f*gg; o[4+q]=(uint8_t)fminf(255,sqrtf(val/4)*255+.5f);}
      o[7]=G[i]; float em=E/RAYS; o[8]=(uint8_t)fminf(255,sqrtf(em/2)*255); o[9]=M[i]; float al=(lin[C[3*i]]+lin[C[3*i+1]]+lin[C[3*i+2]])/3; o[10]=(uint8_t)fminf(255,sqrtf(al)*255); o[11]=0;
      fwrite(o,1,12,f);count++; } }
  fclose(f); printf("%d faces\n",count); return 0; }

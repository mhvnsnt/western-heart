/* Rin mouth white-hole raycast sensing core — Muse Cape
   BVH first-hit classification: rays through measured aperture ellipse,
   camera az/el grid x jaw poses. Leak = first interior hit is body
   material with sampled basecolor lum>0.35 behind teeth plane. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
typedef struct{float x,y,z,jw,u,v,lum,r,g,b;} Vert;
typedef struct{int v[3];int prim;int face;} Tri;
static Vert*V;static int NV;static Tri*T;static int NT;
static float*P; /* posed xyz */
typedef struct{float mn[3],mx[3];int l,r,start,count;} Node;
static Node*nodes;static int nnodes,ncap;static int*order;
static float*cent;
static int build(int start,int count){
  if(nnodes>=ncap){ncap=ncap?ncap*2:1024;nodes=realloc(nodes,ncap*sizeof(Node));}
  int ni=nnodes++; Node*n=&nodes[ni];
  for(int k=0;k<3;k++){n->mn[k]=1e9;n->mx[k]=-1e9;}
  for(int i=start;i<start+count;i++){Tri*t=&T[order[i]];
    for(int j=0;j<3;j++)for(int k=0;k<3;k++){float c=P[t->v[j]*3+k];
      if(c<n->mn[k])n->mn[k]=c; if(c>n->mx[k])n->mx[k]=c;}}
  n->l=n->r=-1;n->start=start;n->count=count;
  if(count<=8)return ni;
  int axis=0;float ext=0;
  for(int k=0;k<3;k++){float e=n->mx[k]-n->mn[k];if(e>ext){ext=e;axis=k;}}
  /* median split via nth-element-ish partition on centroid */
  float lo=1e9,hi=-1e9;
  for(int i=start;i<start+count;i++){float c=cent[order[i]*3+axis];if(c<lo)lo=c;if(c>hi)hi=c;}
  float mid=(lo+hi)/2;int i=start,j=start+count-1;
  while(i<=j){while(cent[order[i]*3+axis]<=mid&&i<=j)i++;while(cent[order[j]*3+axis]>mid&&i<=j)j--;
    if(i<=j){int tmp=order[i];order[i]=order[j];order[j]=tmp;i++;j--;}}
  int lc=i-start; if(lc<=0||lc>=count)lc=count/2;
  int l=build(start,lc);int r=build(start+lc,count-lc);
  nodes[ni].l=l;nodes[ni].r=r;nodes[ni].count=0;
  return ni;
}
static void pose(float deg){
  float a=-deg*M_PI/180,c=cosf(a),s=sinf(a);
  float px=-0.01,py=0.3275;
  for(int i=0;i<NV;i++){Vert*v=&V[i];
    float qx=v->x-px,qy=v->y-py;
    float rx=c*qx-s*qy+px,ry=s*qx+c*qy+py;
    P[i*3]=v->x+(rx-v->x)*v->jw;P[i*3+1]=v->y+(ry-v->y)*v->jw;P[i*3+2]=v->z;}
  for(int i=0;i<NT;i++){Tri*t=&T[i];
    for(int k=0;k<3;k++)cent[i*3+k]=(P[t->v[0]*3+k]+P[t->v[1]*3+k]+P[t->v[2]*3+k])/3;}
  nnodes=0;for(int i=0;i<NT;i++)order[i]=i;build(0,NT);
}
static int ray(float*O,float*D,float*bt,float*bu,float*bv){
  float inv[3];for(int k=0;k<3;k++)inv[k]=1.0f/(fabsf(D[k])<1e-12?1e-12:D[k]);
  float best=1e30;int bt_i=-1;float buu=0,bvv=0;
  int stack[8192];int sp=0;stack[sp++]=0;
  while(sp){Node*n=&nodes[stack[--sp]];
    float tmin=0,tmax=best;
    for(int k=0;k<3;k++){float t0=(n->mn[k]-O[k])*inv[k],t1=(n->mx[k]-O[k])*inv[k];
      if(t0>t1){float tmp=t0;t0=t1;t1=tmp;}
      if(t0>tmin)tmin=t0;if(t1<tmax)tmax=t1;if(tmin>tmax)break;}
    if(tmin>tmax)continue;
    if(n->count>0){
      for(int i=n->start;i<n->start+n->count;i++){int ti=order[i];Tri*t=&T[ti];
        float*A=&P[t->v[0]*3],*Bp=&P[t->v[1]*3],*C=&P[t->v[2]*3];
        float e1[3],e2[3];for(int k=0;k<3;k++){e1[k]=Bp[k]-A[k];e2[k]=C[k]-A[k];}
        float pv[3]={D[1]*e2[2]-D[2]*e2[1],D[2]*e2[0]-D[0]*e2[2],D[0]*e2[1]-D[1]*e2[0]};
        float det=e1[0]*pv[0]+e1[1]*pv[1]+e1[2]*pv[2];
        if(fabsf(det)<1e-12)continue;float id=1/det;
        float tv[3]={O[0]-A[0],O[1]-A[1],O[2]-A[2]};
        float u=(tv[0]*pv[0]+tv[1]*pv[1]+tv[2]*pv[2])*id;
        if(u<-1e-6||u>1+1e-6)continue;
        float qv[3]={tv[1]*e1[2]-tv[2]*e1[1],tv[2]*e1[0]-tv[0]*e1[2],tv[0]*e1[1]-tv[1]*e1[0]};
        float v=(D[0]*qv[0]+D[1]*qv[1]+D[2]*qv[2])*id;
        if(v<-1e-6||u+v>1+1e-6)continue;
        float tt=(e2[0]*qv[0]+e2[1]*qv[1]+e2[2]*qv[2])*id;
        if(tt>1e-6&&tt<best){best=tt;bt_i=ti;buu=u;bvv=v;}
      }
    }else{if(sp<8190){stack[sp++]=n->l;stack[sp++]=n->r;}}
  }
  *bt=best;*bu=buu;*bv=bvv;return bt_i;
}
static unsigned char*cavity;static int nbodyfaces;
int main(int argc,char**argv){
  FILE*f=fopen(argv[1],"rb");fread(&NV,4,1,f);fread(&NT,4,1,f);fread(&nbodyfaces,4,1,f);
  V=malloc(NV*sizeof(Vert));fread(V,sizeof(Vert),NV,f);
  T=malloc(NT*sizeof(Tri));fread(T,sizeof(Tri),NT,f);fclose(f);
  P=malloc(NV*12);cent=malloc(NT*12);order=malloc(NT*4);
  cavity=calloc(nbodyfaces,1);
  if(strcmp(argv[2],"audit")==0){
    /* audit cavityfile az0 az1 azstep el0 el1 elstep gridz gridy offset jaw... ; leak faces to stdout file argv last? use env LEAK */
    FILE*cf=fopen(argv[3],"rb");if(cf){fread(cavity,1,nbodyfaces,cf);fclose(cf);}
    double az0=atof(argv[4]),az1=atof(argv[5]),azs=atof(argv[6]);
    double el0=atof(argv[7]),el1=atof(argv[8]),els=atof(argv[9]);
    int gz=atoi(argv[10]),gy=atoi(argv[11]);double off=atof(argv[12]);
    long rays=0,occ=0,black=0,tongue=0,leak=0,hole=0,other=0;
    unsigned char*leakface=calloc(nbodyfaces,1);
    float APC[3]={0.040,0.320,0};
    for(int ji=13;ji<argc;ji++){
      pose(atof(argv[ji]));
      for(double az=az0;az<=az1+0.01;az+=azs)for(double el=el0;el<=el1+0.01;el+=els){
        double a=az*M_PI/180,e=el*M_PI/180;
        float cam[3]={APC[0]+0.55*cos(e)*cos(a),APC[1]+0.55*sin(e),APC[2]+0.55*cos(e)*sin(a)};
        for(int iz=0;iz<gz;iz++)for(int iy=0;iy<gy;iy++){
          double nz=-1+2.0*iz/(gz-1)+off,ny=-1+2.0*iy/(gy-1)+off*0.7;
          if(nz*nz+ny*ny>1)continue;
          float tgt[3]={APC[0],APC[1]+ny*0.017,APC[2]+nz*0.062};
          float D[3];double L=0;for(int k=0;k<3;k++){D[k]=tgt[k]-cam[k];L+=D[k]*D[k];}L=sqrt(L);
          for(int k=0;k<3;k++)D[k]/=L;
          float t,u,v;int ti=ray(cam,D,&t,&u,&v);rays++;
          if(ti<0){hole++;continue;}
          if(t<=L-0.004){occ++;continue;}
          Tri*tr=&T[ti];
          if(tr->prim==1||tr->prim==2){black++;continue;}
          if(tr->prim>=3){tongue++;continue;}
          if(tr->face>=0&&cavity[tr->face]){black++;continue;}
          float lum=V[tr->v[0]].lum*(1-u-v)+V[tr->v[1]].lum*u+V[tr->v[2]].lum*v;
          if(lum>0.35){leak++;if(tr->face>=0)leakface[tr->face]=1;
            if(getenv("DEBUG_LEAK")&&leak<=5)fprintf(stderr,"leak az%.0f el%.0f jaw%s cam %.3f %.3f %.3f tgt %.3f %.3f %.3f t%.3f face%d hit %.3f %.3f %.3f lum%.2f\n",az,el,argv[ji],cam[0],cam[1],cam[2],tgt[0],tgt[1],tgt[2],t,tr->face,cam[0]+D[0]*t,cam[1]+D[1]*t,cam[2]+D[2]*t,lum);}
          else other++;
        }
      }
    }
    printf("{\"rays\":%ld,\"occluded\":%ld,\"black\":%ld,\"tongue\":%ld,\"white_leak\":%ld,\"hole\":%ld,\"other\":%ld}\n",
      rays,occ,black,tongue,leak,hole,other);
    const char*lp=getenv("LEAK");if(lp){FILE*o=fopen(lp,"wb");fwrite(leakface,1,nbodyfaces,o);fclose(o);}
  }else if(strcmp(argv[2],"render")==0){
    /* render cavityfile az el jaw W H outfile */
    FILE*cf=fopen(argv[3],"rb");if(cf){fread(cavity,1,nbodyfaces,cf);fclose(cf);}
    double az=atof(argv[4]),el=atof(argv[5]);pose(atof(argv[6]));
    int W=atoi(argv[7]),H=atoi(argv[8]);
    double a=az*M_PI/180,e=el*M_PI/180;float C[3]={0,0.325,0};
    float cam[3]={C[0]+0.42*cos(e)*cos(a),C[1]+0.42*sin(e),C[2]+0.42*cos(e)*sin(a)};
    float fwd[3];double L=0;for(int k=0;k<3;k++){fwd[k]=C[k]-cam[k];L+=fwd[k]*fwd[k];}L=sqrt(L);
    for(int k=0;k<3;k++)fwd[k]/=L;
    float right[3]={fwd[2]*0-fwd[1]*0,0,0}; /* cross(fwd,up) computed properly below */
    right[0]=fwd[1]*0-fwd[2]*1;right[1]=fwd[2]*0-fwd[0]*0;right[2]=fwd[0]*1-fwd[1]*0;
    /* cross((x,y,z),(0,1,0)) = (z*1-0, 0-x*0? ) use formula: (y*0-z*1, z*0-x*0, x*1-y*0)=(-z,0,x) */
    right[0]=-fwd[2];right[1]=0;right[2]=fwd[0];
    L=sqrt(right[0]*right[0]+right[2]*right[2]);right[0]/=L;right[2]/=L;
    float up[3]={right[1]*fwd[2]-right[2]*fwd[1],right[2]*fwd[0]-right[0]*fwd[2],right[0]*fwd[1]-right[1]*fwd[0]};
    unsigned char*img=malloc(W*H*3);
    for(int py=0;py<H;py++)for(int px=0;px<W;px++){
      double sx=-0.105+0.21*px/(W-1),sy=0.105-0.21*py/(H-1);
      float tgt[3];for(int k=0;k<3;k++)tgt[k]=C[k]+sx*right[k]+sy*up[k];
      float D[3];double LL=0;for(int k=0;k<3;k++){D[k]=tgt[k]-cam[k];LL+=D[k]*D[k];}LL=sqrt(LL);
      for(int k=0;k<3;k++)D[k]/=LL;
      float t,u,v;int ti=ray(cam,D,&t,&u,&v);
      unsigned char*pxl=&img[(py*W+px)*3];pxl[0]=pxl[1]=pxl[2]=38;
      if(ti<0)continue;Tri*tr=&T[ti];
      if(tr->prim==1||tr->prim==2){pxl[0]=pxl[1]=pxl[2]=8;continue;}
      if(tr->prim==3){pxl[0]=pxl[1]=70;pxl[2]=80;continue;}
      if(tr->prim>=4){pxl[0]=pxl[1]=pxl[2]=30;continue;}
      if(tr->face>=0&&cavity[tr->face]){pxl[0]=pxl[1]=pxl[2]=8;continue;}
      float w0=1-u-v;
      pxl[0]=255*fminf(1,V[tr->v[0]].r*w0+V[tr->v[1]].r*u+V[tr->v[2]].r*v);
      pxl[1]=255*fminf(1,V[tr->v[0]].g*w0+V[tr->v[1]].g*u+V[tr->v[2]].g*v);
      pxl[2]=255*fminf(1,V[tr->v[0]].b*w0+V[tr->v[1]].b*u+V[tr->v[2]].b*v);
    }
    FILE*o=fopen(argv[9],"wb");fwrite(img,1,W*H*3,o);fclose(o);
  }
  else if(strcmp(argv[2],"oneray")==0){
    pose(atof(argv[3]));
    float cam[3]={atof(argv[4]),atof(argv[5]),atof(argv[6])};
    float tgt[3]={atof(argv[7]),atof(argv[8]),atof(argv[9])};
    float D[3];double L=0;for(int k=0;k<3;k++){D[k]=tgt[k]-cam[k];L+=D[k]*D[k];}L=sqrt(L);
    for(int k=0;k<3;k++)D[k]/=L;
    float t,u,v;int ti=ray(cam,D,&t,&u,&v);
    printf("bvh ti %d prim %d face %d t %.6f\n",ti,ti>=0?T[ti].prim:-1,ti>=0?T[ti].face:-1,t);
    /* brute */
    float best=1e30;int bt=-1;
    for(int i=0;i<NT;i++){Tri*tr=&T[i];
      float*A=&P[tr->v[0]*3],*Bp=&P[tr->v[1]*3],*C=&P[tr->v[2]*3];
      float e1[3],e2[3];for(int k=0;k<3;k++){e1[k]=Bp[k]-A[k];e2[k]=C[k]-A[k];}
      float pv[3]={D[1]*e2[2]-D[2]*e2[1],D[2]*e2[0]-D[0]*e2[2],D[0]*e2[1]-D[1]*e2[0]};
      float det=e1[0]*pv[0]+e1[1]*pv[1]+e1[2]*pv[2];if(fabsf(det)<1e-12)continue;float id=1/det;
      float tv[3]={cam[0]-A[0],cam[1]-A[1],cam[2]-A[2]};
      float uu=(tv[0]*pv[0]+tv[1]*pv[1]+tv[2]*pv[2])*id;if(uu<-1e-6||uu>1+1e-6)continue;
      float qv[3]={tv[1]*e1[2]-tv[2]*e1[1],tv[2]*e1[0]-tv[0]*e1[2],tv[0]*e1[1]-tv[1]*e1[0]};
      float vv=(D[0]*qv[0]+D[1]*qv[1]+D[2]*qv[2])*id;if(vv<-1e-6||uu+vv>1+1e-6)continue;
      float tt=(e2[0]*qv[0]+e2[1]*qv[1]+e2[2]*qv[2])*id;
      if(tt>1e-6&&tt<best){best=tt;bt=i;}
    }
    printf("brute ti %d prim %d face %d t %.6f\n",bt,bt>=0?T[bt].prim:-1,bt>=0?T[bt].face:-1,best);
  }
  return 0;
}

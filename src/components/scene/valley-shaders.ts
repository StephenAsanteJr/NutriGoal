// Shaders for the valley scene. Colours are linear light; `grade` at the end maps them to the brand palette.

const MATHS = `
const float PI=3.14159265;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float sat(float x){return clamp(x,0.,1.);}
vec2 wuv(vec2 xz){return (xz/128.+.5)*(511./512.)+.5/512.;}
`;

// Sky table: direction -> uv, with more rows near the horizon where the colour changes fastest.
const SKY_LOOKUP = `
uniform sampler2D uSky;uniform vec3 uSun;
vec2 skyUv(vec3 d){float e=asin(clamp(d.y,-1.,1.))/(PI*.5);return vec2(atan(d.z,d.x)/(2.*PI)+.5,.5+.5*sign(e)*sqrt(abs(e)));}
vec3 sky(vec3 d,float lod){return textureLod(uSky,skyUv(d),lod).rgb;}
`;

/** Rayleigh and Mie scattering, integrated once into a small table when the scene starts. */
export const SKY_BAKE_FS = `
in vec2 vUv;out vec4 o;uniform vec3 uSun;
const float PI=3.14159265,RE=6360e3,RA=6420e3;const vec3 BR=vec3(5.8e-6,13.5e-6,33.1e-6);const float BM=9e-6;
float hit(vec3 p,vec3 d,float r){float b=dot(p,d),c=dot(p,p)-r*r,h=b*b-c;return h<0.?-1.:-b+sqrt(h);}
void main(){
  float y=vUv.y*2.-1.,e=sign(y)*y*y*PI*.5,a=(vUv.x-.5)*2.*PI;
  vec3 d=vec3(cos(e)*cos(a),abs(sin(e))+.004,cos(e)*sin(a));d=normalize(d);
  vec3 p=vec3(0.,RE+900.,0.);float L=hit(p,d,RA),ds=L/24.;vec2 od=vec2(0.);vec3 R=vec3(0.),M=vec3(0.);
  for(int i=0;i<24;i++){
    vec3 q=p+d*(float(i)+.5)*ds;float h=length(q)-RE;vec2 k=exp(-h/vec2(8000.,1200.))*ds;od+=k;
    float l=hit(q,uSun,RA)/8.;vec2 os=vec2(0.);bool ok=true;
    for(int j=0;j<8;j++){vec3 s=q+uSun*(float(j)+.5)*l;float hs=length(s)-RE;if(hs<0.){ok=false;break;}os+=exp(-hs/vec2(8000.,1200.))*l;}
    if(ok){vec3 t=exp(-BR*(od.x+os.x)-BM*1.1*(od.y+os.y));R+=k.x*t;M+=k.y*t;}
  }
  float m=dot(d,uSun),g=.76;
  float pr=3./(16.*PI)*(1.+m*m),pm=3./(8.*PI)*((1.-g*g)*(1.+m*m))/((2.+g*g)*pow(1.+g*g-2.*g*m,1.5));
  vec3 c=5.5*(R*BR*pr+M*BM*pm*.55);
  if(y<0.)c*=mix(vec3(1.),vec3(.16,.22,.12),smoothstep(0.,.25,-y));
  o=vec4(c,1.);
}`;

/** Height -> height, normal and open-sky amount. */
export const GEOMETRY_BAKE_FS = `
out vec4 o;uniform sampler2D uH;
float H(ivec2 p){return texelFetch(uH,clamp(p,ivec2(0),ivec2(511)),0).r;}
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);float h=H(p);const float S=128./511.;
  vec3 n=normalize(vec3(H(p-ivec2(1,0))-H(p+ivec2(1,0)),2.*S,H(p-ivec2(0,1))-H(p+ivec2(0,1))));
  float ao=0.;
  for(int i=0;i<10;i++){float a=float(i)*.6283,m=0.;vec2 d=vec2(cos(a),sin(a));for(int j=1;j<9;j++){float r=float(j*j)*.6+1.;m=max(m,(H(p+ivec2(d*r))-h)/(r*S));}ao+=1.-m/sqrt(1.+m*m);}
  o=vec4(h,n.x,n.z,ao/10.);
}`;

/** For each spot, the height above which the sun is visible. Used for shadows and for light shafts in the mist. */
export const SHADOW_BAKE_FS = `
out vec4 o;uniform sampler2D uH,uFlow,uSoil;uniform vec3 uSun;in vec2 vUv;
void main(){
  vec2 p=gl_FragCoord.xy,d=normalize(uSun.xz);float k=uSun.y/length(uSun.xz),m=-99.,S=128./511.;
  for(int i=1;i<170;i++){float t=float(i)*(1.+float(i)*.006);vec2 q=p+d*t;if(q.x<0.||q.y<0.||q.x>511.||q.y>511.)break;m=max(m,texelFetch(uH,ivec2(q),0).r-t*S*k);}
  o=vec4(m,texture(uFlow,vUv).r,texture(uSoil,vUv).r,1.);
}`;

const LIGHTING = `
uniform vec3 uEye,uSunCol;uniform float uReflect;
float shadowAt(sampler2D s,vec3 p,float soft){return smoothstep(-soft,soft,p.y-texture(s,wuv(p.xz)).r);}
vec3 shade(vec3 alb,vec3 n,vec3 p,float rough,float ao,float sh){
  vec3 v=normalize(uEye-p),h=normalize(v+uSun);
  float nl=sat(dot(n,uSun)),nv=sat(dot(n,v))+1e-3,nh=sat(dot(n,h)),a=rough*rough,a2=a*a;
  float D=a2/(PI*pow(nh*nh*(a2-1.)+1.,2.)),k=a*.5,G=.25/((nl*(1.-k)+k)*(nv*(1.-k)+k)),F=.04+.96*pow(1.-sat(dot(h,v)),5.);
  // image-based light: the sky table, blurred, stands in for every direction the light comes from
  vec3 amb=sky(normalize(n+vec3(0.,.35,0.)),5.)*1.35+sky(vec3(0.,1.,0.),6.)*vec3(.55,.9,.5);
  vec3 rfl=sky(reflect(-v,n),2.+rough*4.)*(.04+.6*pow(1.-nv,5.)*(1.-rough));
  // light that glows through leaves and grass when the sun is behind them
  vec3 thru=alb*vec3(1.1,1.2,.5)*pow(sat(dot(-v,uSun)),3.)*.35;
  return alb*(uSunCol*nl*sh/PI+amb*ao)+uSunCol*sh*(D*G*F*nl+thru*.3)+rfl*ao;
}
vec3 haze(vec3 c,vec3 p){float d=length(p-uEye);float f=1.-exp(-d*.0025);return mix(c,sky(normalize(p-uEye+vec3(0.,6.,0.)),3.),f*uReflect);}
`;

/** Geometry clipmap: the same grid drawn at doubling sizes around the viewer; edges ease into the coarser ring. */
export const TERRAIN_VS = `
in vec2 aG;uniform mat4 uVP;uniform vec2 uOrigin;uniform float uStep;uniform sampler2D uGeo;out vec3 vP;
${MATHS}
void main(){
  vec2 g=aG*uStep+uOrigin;vec2 a=abs(aG)/64.;float m=smoothstep(.78,.98,max(a.x,a.y));
  g-=fract(g/(uStep*2.))*uStep*2.*m;
  float h=textureLod(uGeo,wuv(g),0.).r;float out_=max(max(abs(g.x),abs(g.y))-63.,0.);h-=out_*.35;
  vP=vec3(g.x,h,g.y);gl_Position=uVP*vec4(vP,1.);
}`;

export const TERRAIN_FS = `
in vec3 vP;out vec4 o;uniform sampler2D uGeo,uShade,uTiles,uNoise;uniform float uClip;
${MATHS}${SKY_LOOKUP}${LIGHTING}
void main(){
  if(uClip>.5&&vP.y<-.02)discard;
  vec2 uv=wuv(vP.xz);vec4 g=texture(uGeo,uv),s=texture(uShade,uv);
  vec3 n=vec3(g.y,0.,g.z);n.y=sqrt(max(.02,1.-dot(n.xz,n.xz)));
  vec4 n1=texture(uNoise,vP.xz*.031),n2=texture(uNoise,vP.xz*.17+vP.y*.05),n3=texture(uNoise,vP.xz*.9);
  float dist=length(vP-uEye),near=exp(-dist*.028);
  float slope=1.-n.y,h=vP.y,flow=s.g,soil=s.b;
  // detail normal, stronger on rock
  float rock=smoothstep(.2,.42,slope+(n2.r-.5)*.22+(h>12.?.06:0.));
  n=normalize(n+vec3(n2.g-.5,0.,n2.b-.5)*(.25+rock*.75)+vec3(n3.g-.5,0.,n3.b-.5)*.5*near);
  // texture splatting: rock, soil, grass, crops, paths and snow, mixed by slope, height, water flow and settled soil
  vec3 grass=mix(vec3(.052,.12,.028),vec3(.10,.17,.035),n1.r);grass=mix(grass,vec3(.03,.10,.03),smoothstep(.35,.8,flow));grass*=.72+.56*n2.r;
  vec3 stone=mix(vec3(.12,.115,.105),vec3(.24,.22,.19),n2.r)*(.75+.5*n1.g);
  vec3 dirt=mix(vec3(.15,.095,.055),vec3(.22,.16,.10),n2.g);
  vec3 c=mix(grass,dirt,smoothstep(.45,.9,soil)*.35);float rough=.86;
  float farm=smoothstep(.25,.55,h)*smoothstep(5.2,3.6,h)*smoothstep(.085,.045,slope);
  if(farm>.01){
    vec2 t=vP.xz/2.,id=floor(t),f=fract(t);int k=int(texelFetch(uTiles,ivec2(id)+32,0).r*255.+.5);float r=hash(id+3.7);
    vec3 fc=grass;float w=max(fwidth(t.x),fwidth(t.y));
    float px=abs(f.x-.5),pz=abs(f.y-.5);
    if(k==1||k==2){float q=(k==1?f.y:f.x)*8.;float line=mix(smoothstep(.25,.6,abs(fract(q)-.5)*2.),.5,sat(w*9.));fc=mix(mix(vec3(.05,.17,.035),vec3(.10,.24,.05),r),dirt*.8,line*.75);}
    else if(k==4)fc=mix(vec3(.38,.27,.075),vec3(.30,.25,.07),r)*(.8+.4*n3.r);
    else if(k==3)fc=vec3(.06,.13,.035);
    float path=0.;
    if(k==5)path=1.-smoothstep(.09,.13,px);
    else if(k==6)path=1.-smoothstep(.09,.13,pz);
    else if(k>=7){bool N=k==7||k==10||k==11||k==12,E=k==7||k==8||k==11||k==13,S=k==8||k==9||k==11||k==14,W=k==9||k==10||k==11||k==15;
      float d=1.;if(N&&f.y<.5||S&&f.y>=.5)d=min(d,px);if(E&&f.x>=.5||W&&f.x<.5)d=min(d,pz);path=1.-smoothstep(.09,.13,d);}
    fc=mix(fc,vec3(.32,.26,.18),path);
    float hedge=smoothstep(.455,.485,max(px,pz))*(1.-path)*step(.35,r);fc=mix(fc,vec3(.022,.06,.02),hedge*.85);
    c=mix(c,fc,farm);
  }
  c=mix(c,stone,rock);rough=mix(rough,.68,rock);
  float snow=smoothstep(12.5,19.,h+(n1.b-.5)*6.+(n2.r-.5)*3.)*smoothstep(.72,.4,slope);c=mix(c,vec3(.78,.83,.88),snow);rough=mix(rough,.5,snow);
  float wet=smoothstep(.5,.0,h);c*=1.-.45*wet;rough=mix(rough,.28,wet*.8);
  float sh=smoothstep(-.12,.5,h-s.r);
  vec3 col=shade(c,n,vP,rough,g.a*g.a*.85+.1,sh);
  o=vec4(haze(col,vP),1.);
}`;

/** Trees: one small shape, thousands of copies, each with its own size, tint and sway. */
export const TREE_VS = `
in vec3 aV;in vec4 aI;in float aR;uniform mat4 uVP;uniform float uTime;out vec3 vP,vN;out float vR,vT;
void main(){float a=aR*6.28;mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));vec3 v=aV;v.xz=r*v.xz;
  vec3 s=vec3(aI.w*(.8+.4*fract(aR*7.3)));s.y*=.9+.7*fract(aR*3.1);
  vN=normalize(vec3(v.x,v.y-.35,v.z));vec3 p=aI.xyz+v*s;p.x+=sin(uTime*1.3+aI.x+aI.z)*.02*v.y*aI.w;vP=p;vR=aR;vT=v.y;gl_Position=uVP*vec4(p,1.);}`;
export const TREE_FS = `
in vec3 vP,vN;in float vR,vT;out vec4 o;uniform sampler2D uShade;uniform float uClip;
${MATHS}${SKY_LOOKUP}${LIGHTING}
void main(){if(uClip>.5&&vP.y<0.)discard;
  vec3 c=mix(vec3(.022,.065,.022),vec3(.06,.13,.03),fract(vR*5.7));
  if(vR>.93)c=vec3(.20,.045,.02);
  float sh=shadowAt(uShade,vP,.3);o=vec4(haze(shade(c,normalize(vN),vP,.8,.35+.6*sat(vT),sh),vP),1.);}`;

/** Farmhouses. Interior mapping gives each window a room behind the glass without modelling one. */
export const HOUSE_VS = `
in vec3 aV;in vec3 aN;in vec4 aI;uniform mat4 uVP;out vec3 vP,vN,vL;flat out float vS;
void main(){vec3 v=aV*vec3(1.,.85,.72)*aI.w;vL=aV;vN=aN;vS=hash_(aI.xz);vP=aI.xyz+v;gl_Position=uVP*vec4(vP,1.);}`.replace("void main", "float hash_(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}\nvoid main");
export const HOUSE_FS = `
in vec3 vP,vN,vL;flat in float vS;out vec4 o;uniform sampler2D uShade;uniform float uClip;
${MATHS}${SKY_LOOKUP}${LIGHTING}
vec3 room(vec2 f,vec3 d,float s){ // ray through a unit window into a box room
  vec3 p=vec3(f,0.);d.z=max(abs(d.z),.05);vec3 t=(step(0.,d)-p)/(d+sign(d)*1e-4);t.z=1.2/d.z;float m=min(t.x,min(t.y,t.z));vec3 q=p+d*m;
  vec3 c=m==t.z?vec3(.95,.62,.32):m==t.y?(d.y>0.?vec3(1.,.85,.6):vec3(.35,.18,.08)):vec3(.7,.42,.2);
  return c*(1.35-.5*q.z)*(.7+.6*s);}
void main(){if(uClip>.5&&vP.y<0.)discard;
  bool roof=vN.y>.2;vec3 c=roof?mix(vec3(.30,.03,.02),vec3(.13,.10,.08),step(.55,vS)):vec3(.62,.58,.50);vec3 e=vec3(0.);
  if(!roof&&vL.y>.12&&vL.y<.5){float u=abs(vN.z)>.5?vL.x:vL.z;vec2 g=vec2(u*2.5+.5,(vL.y-.18)/.26);vec2 f=vec2(fract(g.x),g.y);
    if(f.x>.24&&f.x<.76&&f.y>0.&&f.y<1.){vec3 v=normalize(vP-uEye);vec3 d=abs(vN.z)>.5?vec3(v.x,v.y,abs(v.z)):vec3(v.z,v.y,abs(v.x));e=room(vec2((f.x-.24)/.52,f.y),d,vS)*2.6;c=vec3(.02);}}
  o=vec4(haze(shade(c,vN,vP,.75,.8,shadowAt(uShade,vP,.3)),vP)+e,1.);}`;

export const SKY_FS = `
in vec2 vUv;out vec4 o;uniform mat4 uInv;uniform sampler2D uNoise;uniform vec3 uEye,uSunCol;uniform float uTime;
${MATHS}${SKY_LOOKUP}
void main(){vec4 q=uInv*vec4(vUv*2.-1.,1.,1.);vec3 d=normalize(q.xyz/q.w-uEye);
  vec3 c=sky(d,0.);float m=sat(dot(d,uSun));
  if(d.y>.02){vec2 p=d.xz/(d.y+.12);float n=texture(uNoise,p*.045+uTime*.0004).r*.6+texture(uNoise,p*vec2(.16,.10)-uTime*.0006).g*.4;
    float k=smoothstep(.5,.78,n)*smoothstep(.02,.16,d.y);c=mix(c,sky(uSun,3.)*vec3(1.,.72,.62)*(.35+2.2*pow(m,6.))+c*.5,k*.6);}
  float s=hash(floor(d.xy*420.)+floor(d.z*420.));c+=step(.9987,s)*.12*smoothstep(.25,.6,d.y);
  c+=uSunCol*(smoothstep(.99965,.9998,m)*10.+pow(m,1400.)*.35);
  o=vec4(c,1.);}`;

/** The lake: a planar reflection (the scene drawn again from below the water) bent by small ripples. */
export const WATER_VS = `in vec2 aG;uniform mat4 uVP;out vec3 vP;out vec4 vC;void main(){vP=vec3(aG.x,0.,aG.y);vC=uVP*vec4(vP,1.);gl_Position=vC;}`;
export const WATER_FS = `
in vec3 vP;in vec4 vC;out vec4 o;uniform sampler2D uMirror,uNoise,uShade,uGeo;uniform float uTime;
${MATHS}${SKY_LOOKUP}${LIGHTING}
void main(){
  float dist=length(vP-uEye);vec2 q=vP.xz;
  vec2 r=(texture(uNoise,q*.11+vec2(uTime*.006,uTime*.004)).gb-.5)+(texture(uNoise,q*.37-vec2(uTime*.011,-uTime*.007)).gb-.5)*.6+(texture(uNoise,q*vec2(1.1,1.5)+uTime*.02).gb-.5)*.4*exp(-dist*.05);
  vec3 n=normalize(vec3(r.x*.10,1.,r.y*.10)),v=normalize(uEye-vP);
  vec2 s=vC.xy/vC.w*.5+.5;s.y=1.-s.y;vec3 m=texture(uMirror,s+vec2(n.x*.28,abs(n.z)*.5+.004)).rgb;
  float f=.03+.97*pow(1.-sat(dot(n,v)),5.);f=mix(f,1.,.32);
  float depth=sat(-texture(uGeo,wuv(q)).r*.7);
  vec3 deep=mix(vec3(.05,.10,.06),vec3(.004,.022,.016),depth)*(sky(vec3(0.,1.,0.),6.)*3.+.05);
  vec3 h=normalize(v+uSun);float sp=pow(sat(dot(n,h)),420.)*smoothstep(-.1,.3,-texture(uShade,wuv(q)).r);
  o=vec4(mix(deep,m,f)+uSunCol*sp*1.6,1.);}`;

/** The goal ticket, folded into a paper plane. Rotated by a quaternion. */
export const PLANE_VS = `
in vec3 aV;in vec3 aN;in float aS;uniform mat4 uVP;uniform vec4 uQ;uniform vec3 uPos;uniform float uSize;out vec3 vP,vN;out float vS;
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){vP=uPos+rot(uQ,aV*uSize);vN=rot(uQ,aN);vS=aS;gl_Position=uVP*vec4(vP,1.);}`;
export const PLANE_FS = `
in vec3 vP,vN;in float vS;out vec4 o;uniform float uFade;
${MATHS}${SKY_LOOKUP}${LIGHTING}
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP);if(dot(n,v)<0.)n=-n;
  vec3 c=vS>.82?vec3(.62,.01,.008):vec3(.86,.88,.84);
  vec3 l=shade(c,n,vP,.55,1.,1.)*1.25+c*pow(sat(dot(-v,uSun)),2.)*uSunCol*.05+c*.1;o=vec4(l*uFade,uFade);}`;

/** Plane trail. kind 0-1: the two wingtip vortices (counter-rotating); 2: a glow pinched into shock diamonds; 3: vapour cone. */
export const TRAIL_VS = `in vec3 aV;in vec3 aD;uniform mat4 uVP;out vec3 vD;void main(){vD=aD;gl_Position=uVP*vec4(aV,1.);}`;
export const TRAIL_FS = `
in vec3 vD;out vec4 o;uniform float uFade;uniform vec3 uSunCol;
void main(){float u=vD.x,w=abs(vD.y),k=vD.z,a;vec3 c;
  if(k<1.5){a=(1.-w*w)*exp(-u*2.6)*smoothstep(0.,.05,u)*smoothstep(1.,.6,u)*.45;c=mix(vec3(1.),uSunCol*.16,.45);}
  else if(k<2.5){float p=u*26.,cell=abs(fract(p)*2.-1.),d=smoothstep(cell*.75+.05,cell*.2,w);a=(d*1.3+.12*(1.-w))*exp(-u*7.)*smoothstep(0.,.015,u);c=mix(vec3(1.,.86,.55),vec3(1.,.22,.08),sat_(u*4.))*2.2;}
  else{float r=vD.x;a=vD.y*smoothstep(0.,.3,r)*smoothstep(1.,.35,r)*.30;c=vec3(1.,.93,.88);}
  o=vec4(c*a*uFade,a*uFade*.4);}`.replace("void main", "float sat_(float x){return clamp(x,0.,1.);}\nvoid main");

/** Volumetric light: march through valley mist; each step is lit only where the sun clears the ridges. */
export const VOLUME_FS = `
in vec2 vUv;out vec4 o;uniform sampler2D uDepth,uShade,uNoise;uniform mat4 uInv;uniform vec3 uEye,uSunCol;uniform float uTime,uFrame;
${MATHS}${SKY_LOOKUP}
void main(){float z=texture(uDepth,vUv).r;vec4 q=uInv*vec4(vUv*2.-1.,z*2.-1.,1.);vec3 p=q.xyz/q.w,d=p-uEye;float L=min(length(d),110.);d=normalize(d);
  float ign=fract(52.98*fract(dot(gl_FragCoord.xy+uFrame*5.588,vec2(.0671,.00584))));
  const int S=26;float ds=L/float(S),T=1.;vec3 c=vec3(0.);float m=dot(d,uSun),g=.72;
  float ph=.08+(1.-g*g)/(4.*PI*pow(1.+g*g-2.*g*m,1.5));vec3 amb=sky(normalize(vec3(d.x,.12,d.z)),4.);
  for(int i=0;i<S;i++){vec3 s=uEye+d*(float(i)+ign)*ds;
    float n=texture(uNoise,s.xz*.018+vec2(uTime*.0012,0.)).r;
    float den=.0012+.011*exp(-max(s.y-.1,0.)*.75)*smoothstep(.42,.8,n)+.0045*exp(-max(s.y,0.)*.14);
    float lit=smoothstep(-.4,.9,s.y-texture(uShade,wuv(s.xz)).r);if(abs(s.x)>63.||abs(s.z)>63.)lit=1.;
    float a=1.-exp(-den*ds);c+=T*a*(uSunCol*lit*ph*.20+amb*.9);T*=1.-a;}
  o=vec4(c,T);}`;

export const BRIGHT_FS = `
in vec2 vUv;out vec4 o;uniform sampler2D uTex,uVol;void main(){vec4 v=texture(uVol,vUv);vec3 c=texture(uTex,vUv).rgb*v.a+v.rgb;c=min(c,vec3(12.));float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.75,2.2,l),1.);}`;
export const DOWN_FS = `
in vec2 vUv;out vec4 o;uniform sampler2D uTex;uniform vec2 uPx;void main(){vec4 c=texture(uTex,vUv)*4.;c+=texture(uTex,vUv+uPx*vec2(1.,1.))+texture(uTex,vUv+uPx*vec2(-1.,1.))+texture(uTex,vUv+uPx*vec2(1.,-1.))+texture(uTex,vUv+uPx*vec2(-1.,-1.));o=c/8.;}`;
export const UP_FS = `
in vec2 vUv;out vec4 o;uniform sampler2D uTex;uniform vec2 uPx;uniform float uK;void main(){vec4 c=vec4(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)c+=texture(uTex,vUv+uPx*vec2(x,y))*float((2-abs(x))*(2-abs(y)));o=c/16.*uK;}`;
/** Crepuscular rays: smear the bright sky outward from the sun, so ridges cut dark gaps in the glow. */
export const RAYS_FS = `
in vec2 vUv;out vec4 o;uniform sampler2D uTex;uniform vec3 uSunUv;void main(){vec2 d=(uSunUv.xy-vUv)*.028;vec2 p=vUv+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec3 c=vec3(0.);float w=1.;for(int i=0;i<32;i++){c+=min(texture(uTex,p).rgb,vec3(4.))*w;w*=.955;p+=d;}o=vec4(c/32.*uSunUv.z,1.);}`;

/** Bloom, rays, filmic curve and the brand grade: shadows lean midnight green, highlights stay warm. */
export const GRADE_FS = `
in vec2 vUv;out vec4 o;uniform sampler2D uTex,uVol,uBloom,uRays;uniform float uTime;uniform vec2 uRes;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec4 v=texture(uVol,vUv);vec3 c=texture(uTex,vUv).rgb*v.a+v.rgb;
  c+=texture(uBloom,vUv).rgb*.30+texture(uRays,vUv).rgb*vec3(1.,.70,.48)*.62;
  c=aces(c*1.05);c=pow(c,vec3(1./2.2));
  float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.2);
  c+=(1.-smoothstep(0.,.55,l))*vec3(-.018,.018,-.004);c=mix(c,c*vec3(1.03,1.,.94),smoothstep(.45,1.,l));
  vec2 q=vUv-.5;c*=1.-dot(q,q)*.42;
  c+=(fract(sin(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;
  o=vec4(c,1.);}`;

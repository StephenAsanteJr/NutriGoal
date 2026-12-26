import { FULLSCREEN_VS, program } from "./gl";

// Shopfronts and offices drawn with interior mapping: each window is flat, and the shader works out what room you'd
// see through it from where you're looking. The wet pavement repeats the same trace upside down (a planar reflection).
const FS = `
in vec2 vUv;out vec4 o;uniform vec2 uRes;uniform float uTime;uniform vec2 uLook;uniform int uMode;uniform float uSpan;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float box(vec2 p,vec2 c,vec2 r){vec2 d=abs(p-c)-r;return max(d.x,d.y);}
float fill(float d){return 1.-smoothstep(0.,fwidth(d)*1.4+1e-4,d);}
const vec3 GREEN=vec3(.012,.20,.085),RED=vec3(.60,.004,.004),CREAM=vec3(.80,.77,.68);

// what stands on a shelf or floor of shop k; p is in metres on a plane, z picks the layer (0 near, 1 back wall)
vec4 stock(int k,vec2 p,float z,float s){
  vec3 c=vec3(0.);float a=0.;
  if(z>.5){ // back wall: shelves
    float row=floor(p.y/.27),fy=fract(p.y/.27);float n=k==1?6.:k==2?11.:8.;vec2 id=vec2(floor(p.x*n),row);float r=h2(id+s);
    if(k==3){ // mirror wall and rack
      c=vec3(.10,.16,.15)+.10*smoothstep(.0,.5,abs(fract(p.x*.7+p.y*.22)-.5));if(p.y<.75&&fy<.2)c=vec3(.02);
      if(p.y<.7){vec2 q=vec2(fract(p.x*5.)-.5,fy-.42);if(min(length(q-vec2(.22,0.)),length(q+vec2(.22,0.)))<.17||abs(q.y)<.04&&abs(q.x)<.25)c=mix(vec3(.02),RED*.6,step(.7,r));}
      return vec4(c,1.);}
    c=vec3(.42,.33,.22);if(p.y>1.55)return vec4(c*.8,1.);
    if(fy<.12)c=vec3(.20,.12,.06);
    else{vec2 q=vec2(fract(p.x*n)-.5,(fy-.12)/.88);float hgt=.45+.4*r;
      if(abs(q.x)<.38&&q.y<hgt){vec3 a1=k==0?mix(vec3(.55,.05,.01),vec3(.10,.32,.03),step(.45,r)):k==1?mix(vec3(.75),vec3(.03,.07,.05),step(.5,r)):mix(vec3(.75,.78,.75),vec3(.02,.35,.16),step(.6,r));
        if(k==0&&r>.75)a1=vec3(.75,.42,.03);c=a1*(.7+.5*q.y);if(k>0&&abs(q.y-hgt*.5)<.09)c=mix(CREAM,RED,step(.8,r));}}
    return vec4(c,1.);
  }
  if(k==0){ // produce crates, piled with round fruit
    if(p.y<.56){float cr=floor(p.x/.42),fx=fract(p.x/.42);a=1.;c=vec3(.28,.16,.07)*(.7+.3*step(.12,fract(p.y*9.)));if(fx<.04)c*=.3;}
    for(int i=0;i<3;i++){float y=.56+float(i)*.055;vec2 g=vec2((p.x+float(i)*.045)/.09,0.);float id=floor(g.x);vec2 q=vec2((fract(g.x)-.5)*.09,p.y-y);float d=length(q);
      if(d<.052){float cr=floor(p.x/.42);float r=h1(cr+s+2.);vec3 f=r<.25?vec3(.62,.02,.01):r<.5?vec3(.75,.30,.01):r<.75?vec3(.16,.42,.03):vec3(.80,.62,.05);
        vec3 n=vec3(q/.052,sqrt(max(0.,1.-d*d/.0027)));c=f*(.35+.85*max(0.,dot(n,normalize(vec3(.2,.8,.6)))))+pow(max(0.,dot(n,normalize(vec3(.2,.7,.7)))),30.)*.5;a=1.;}}
  }else if(k==1){ // tables with jars and scales
    if(p.y<.60&&p.y>.54){a=1.;c=vec3(.35,.22,.11);}if(p.y<=.54&&abs(fract(p.x/.8)-.5)>.46){a=1.;c=vec3(.14,.08,.04);}
    float id=floor(p.x/.2),r=h1(id+s);vec2 q=vec2((fract(p.x/.2)-.5)*.2,p.y-.60);float hh=.10+.16*r;if(r>.25&&abs(q.x)<.065&&q.y>0.&&q.y<hh){a=1.;c=mix(vec3(.78),vec3(.02,.16,.08),step(.6,r))*(.75+2.5*q.x);if(abs(q.y-hh*.5)<.02)c=RED;}
  }else if(k==2){ // counter with a cross
    if(p.y<.72){a=1.;c=vec3(.70,.74,.70)*(p.y>.68?1.2:.8);vec2 q=vec2(mod(p.x+.4,1.6)-.8,p.y-.40);if(max(abs(q.x),abs(q.y))<.13&&min(abs(q.x),abs(q.y))<.045)c=vec3(.01,.38,.16);}
    float x=mod(p.x+.2,1.6)-.8;if(length(vec2(x,p.y-1.18))<.085){a=1.;c=vec3(.22,.12,.07);}if(p.y>.72&&p.y<1.08&&abs(x)<.15-.12*max(0.,p.y-.98)){a=1.;c=vec3(.85,.88,.86);}
  }else{ // bench, weights and someone lifting
    if(p.y<.30&&p.y>.24&&abs(mod(p.x,1.6)-.5)<.3){a=1.;c=RED*.7;}
    float x=mod(p.x,1.6)-1.1,b=.10*sin(uTime*1.6);if(length(vec2(x,p.y-1.12))<.08){a=1.;c=vec3(.25,.13,.07);}
    if(p.y>.55&&p.y<1.02&&abs(x)<.12){a=1.;c=GREEN*1.6;}if(p.y<=.55&&abs(abs(x)-.06)<.045){a=1.;c=vec3(.02,.03,.03);}
    if(abs(p.y-1.32-b)<.014&&abs(x)<.42||abs(abs(x)-.40)<.05&&abs(p.y-1.32-b)<.12){a=1.;c=vec3(.03);}
    if(abs(abs(x)-.17)<.03&&p.y>.95&&p.y<1.32+b){a=1.;c=vec3(.25,.13,.07);}
  }
  return vec4(c,a);
}
// a box room behind the glass: w = width, h = height, d = depth
vec3 room(vec2 p,vec3 rd,float w,float h,float d,int k,float s){
  vec3 q=vec3(p,0.);vec3 t=vec3(rd.x>0.?(w-p.x)/rd.x:-p.x/rd.x,rd.y>0.?(h-p.y)/rd.y:-p.y/rd.y,d/rd.z);float m=min(t.x,min(t.y,t.z));vec3 e=q+rd*m,c;
  if(m==t.z)c=stock(k,e.xy,1.,s).rgb;else if(m==t.y)c=rd.y>0.?vec3(.55,.5,.42)+step(.36,abs(fract(e.x*1.5)-.5))*step(abs(fract(e.z*1.6)-.5),.12)*4.:mix(vec3(.22,.13,.07),vec3(.30,.19,.11),step(.5,fract(e.x*4.)));else c=vec3(.48,.42,.33);
  float zt=d*.42/rd.z;if(zt<m){vec2 f=(q+rd*zt).xy;vec4 g=stock(k,f,0.,s);if(g.a>.5){c=g.rgb;e.z=d*.42;}}
  vec3 lamp=k==2?vec3(1.,1.02,.95):k==3?vec3(.86,1.,.90):vec3(1.12,.84,.52);
  return c*lamp*(1.5-.38*e.z)*(.62+.38*smoothstep(0.,h,e.y));
}
vec3 dusk(float y){return mix(vec3(.36,.13,.055),vec3(.012,.035,.035),smoothstep(0.,1.4,y));}
vec3 street(vec2 p,vec3 rd){ // p: metres on the shop wall
  int k=int(clamp(floor(p.x/2.4),0.,3.));float x=p.x-float(k)*2.4;if(p.x<0.||p.x>9.6)return dusk(p.y);
  float top=2.62+.30*h1(float(k)+4.);vec3 e=normalize(vec3(rd.x,rd.y,rd.z));
  if(p.y>top)return dusk(p.y-1.2);
  bool red=k==1||k==3;vec3 paint=k==0?vec3(.006,.040,.020):k==1?vec3(.055,.034,.022):k==2?vec3(.105,.115,.10):vec3(.022,.034,.030);
  float br=.86+.14*h2(floor(vec2(p.x*7.+step(.5,fract(p.y*8.))*.5,p.y*16.)));vec3 c=paint*br*(k==2?1.:1.35);
  vec2 q=vec2(x,p.y);
  float win=box(q,vec2(.98,1.06),vec2(.78,.74)),door=box(q,vec2(2.04,.94),vec2(.20,.88));
  vec3 glow=vec3(0.);
  if(win<0.){c=room(vec2(x-.06,p.y-.16),e,2.24,1.75,1.75,k,float(k)*7.);float f=.02+.5*pow(1.-e.z,4.);c+=dusk(.7+e.y)*f;if(abs(fract((x-.2)/.52)-.5)>.482)c=paint*.6;}
  else if(door<0.){c=room(vec2(x-.06,p.y-.16),e,2.24,1.75,1.75,k,float(k)*7.)*.85;if(q.y<.38)c=paint*1.3;if(abs(x-1.90)<.012&&abs(p.y-.95)<.10)c=vec3(.6,.45,.2);}
  else if(min(win,door)<.045)c=paint*.45;
  // awning, lit from below by the window
  float aw=smoothstep(1.98,1.80,p.y);if(p.y>1.80&&p.y<2.12&&x>.10&&x<2.30){float st=step(.5,fract(x*3.2));float sc=.03*abs(sin(x*10.05));if(p.y>1.80+sc)c=mix(CREAM*.72,red?RED*.62:GREEN*1.1,st)*(.20+.50*(2.12-p.y)/.32);}
  // sign: a glowing shape on a dark board
  if(p.y>2.18&&p.y<2.50&&x>.35&&x<2.05){c=vec3(.006,.012,.010);vec2 g=(q-vec2(1.2,2.34))*7.5;float d=9.;
    if(k==0){d=min(length(g*vec2(1.,.95)-vec2(-.24,-.05))-.55,length(g*vec2(1.,.95)-vec2(.24,-.05))-.55);d=min(d,box(g,vec2(.04,.72),vec2(.05,.2)));}
    else if(k==1){d=box(g,vec2(0.,-.12),vec2(.58,.55));d=min(d,abs(length(g-vec2(0.,.42))-.30)-.06);}
    else if(k==2)d=min(box(g,vec2(0.),vec2(.72,.24)),box(g,vec2(0.),vec2(.24,.72)));
    else{d=box(g,vec2(0.),vec2(.8,.09));d=min(d,min(box(abs(g),vec2(.62,0.),vec2(.10,.52)),box(abs(g),vec2(.86,0.),vec2(.09,.34))));}
    vec3 sc=k==0||k==1?vec3(1.9,.10,.06):vec3(.16,1.7,.55);float d1=max(d,0.);c+=sc*(fill(d)*1.6+.35*exp(-d1*3.));}
  if(p.y>top-.09)c=paint*.8+vec3(.05,.022,.012);
  float spill=exp(-abs(win)*2.2)*step(0.,win);c+=c*vec3(1.,.66,.34)*spill*1.1;
  return c;
}
vec3 office(vec2 p,vec3 rd){ // a grid of rooms
  vec2 cell=vec2(1.7,1.35),id=floor(p/cell),f=fract(p/cell)*cell;float r=h2(id+3.);
  if(f.x<.07||f.x>cell.x-.07||f.y<.16||f.y>cell.y-.05)return vec3(.010,.030,.018)*(1.+.6*h2(floor(p*9.)))+vec3(.05,.02,.01)*step(f.y,.17)*step(.15,f.y);
  vec3 t=vec3(rd.x>0.?(cell.x-f.x)/rd.x:-f.x/rd.x,rd.y>0.?(cell.y-f.y)/rd.y:-f.y/rd.y,1.9/rd.z);float m=min(t.x,min(t.y,t.z));vec3 e=vec3(f,0.)+rd*m,c;
  if(m==t.y)c=rd.y>0.?vec3(.5)+step(.3,abs(fract(e.x*1.2)-.5))*step(abs(fract(e.z)-.5),.12)*3.5:vec3(.12,.16,.13);else if(m==t.z){c=mix(vec3(.40,.40,.34),vec3(.03,.20,.10),step(.72,h2(id)));if(box(e.xy,vec2(.55,.85),vec2(.28,.17))<0.)c=mix(vec3(.75),RED,step(e.x*.6+.1,e.y-.35)*step(.5,r));}else c=vec3(.36,.34,.28);
  float zt=.75/rd.z;if(zt<m){vec3 g=vec3(f,0.)+rd*zt;float px=.45+.8*h1(r*9.);
    if(g.y<.52&&g.y>.47){c=vec3(.42,.27,.14);e=g;}
    if(r>.42){float dx=g.x-px+.02*sin(uTime*.7+r*20.);if(length(vec2(dx,g.y-.86))<.075||g.y>.52&&g.y<.76&&abs(dx)<.13-.08*max(0.,g.y-.68)){c=g.y>.78?vec3(.16,.09,.05):mix(GREEN,RED*.5,step(.75,h1(r*31.)));e=g;}}
    if(box(g.xy,vec2(px+.32,.62),vec2(.12,.08))<0.){c=vec3(.25,.55,.45);e=g;}}
  float on=step(.30,r)*(.8+.2*sin(uTime*.05+r*40.));vec3 lamp=mix(vec3(1.15,.82,.5),vec3(.75,1.,.82),step(.7,h1(r*17.)));
  float fr=.03+.6*pow(1.-rd.z,3.);return c*lamp*(.62-.2*e.z)*mix(.05,1.,on)+dusk(1.)*fr;
}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
  float asp=uRes.x/uRes.y;vec3 c;
  if(uMode==0){
    float W=uSpan,H=W/asp,ground=.42;float x0=(9.6-W)*.5+uLook.x*(9.6-W)*.5;vec2 p=vec2(vUv.x*W+x0,vUv.y*H-ground);
    vec3 eye=vec3(x0+W*.5+uLook.x*.9,1.25+uLook.y*.12,-W*.62);vec3 rd=normalize(vec3(p,0.)-eye);
    if(p.y>=0.)c=street(p,rd);
    else{ // wet pavement: hit the ground, bounce, trace the shops again
      float t=-eye.y/rd.y;vec3 g=eye+rd*t;float n=h2(floor(g.xz*vec2(40.,14.)));vec3 r=vec3(rd.x,-rd.y,rd.z);r.x+=(n-.5)*.05;float tw=-g.z/r.z;vec2 w=(g+r*tw).xy;w.y*=1.+.03*sin(g.x*22.);
      vec3 m=vec3(0.);for(int i=-1;i<2;i++)m+=street(w+vec2(float(i)*.022,float(i)*.05),r);
      c=vec3(.018,.024,.021)*(.7+.5*n)+m/3.*(.10+.55*pow(1.-abs(rd.y),3.));c*=smoothstep(-ground,-.02,p.y)*.7+.3;if(p.y>-.03)c*=.4;}
    c+=vec3(.05,.028,.012)*exp(-abs(p.y)*1.5);
  }else{
    float H=uSpan,W=H*asp;vec2 p=vec2(vUv.x*W,vUv.y*H);vec3 eye=vec3(W*(.42+uLook.x*.10),H*(.40+uLook.y*.08),-H*.95);c=office(p+vec2(3.,2.),normalize(vec3(p,0.)-eye));
  }
  c=pow(aces(c*1.15),vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c+=(1.-smoothstep(0.,.5,l))*vec3(-.008,.012,0.);
  c+=(h2(gl_FragCoord.xy+fract(uTime))-.5)*.012;o=vec4(c,1.);
}`;

export type Facade = { render: (t: number) => void; resize: () => void; pointer: (x: number, y: number) => void; dispose: () => void };

/** span: metres shown across for "street" (9.6 shows all four shops), metres tall for "office". */
export function createFacade(canvas: HTMLCanvasElement, mode: "street" | "office", span: number, maxPixels = 1.4e6): Facade {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false })!;
  if (!gl) throw new Error("WebGL2 unavailable");
  const p = program(gl, FULLSCREEN_VS, FS), v = gl.createVertexArray();
  let mx = 0, my = 0, x = 0, y = 0;
  const resize = () => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, k = Math.min(devicePixelRatio || 1, 2, Math.sqrt(maxPixels / (w * h)));
    if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) { canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); }
  };
  resize();
  return {
    resize,
    pointer: (a, b) => { mx = a; my = b; },
    render: (t) => {
      if (gl.isContextLost()) return;
      x += (mx - x) * 0.06; y += (my - y) * 0.06;
      gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(p.p); gl.bindVertexArray(v);
      gl.uniform2f(p.u("uRes"), canvas.width, canvas.height); gl.uniform1f(p.u("uTime"), t); gl.uniform2f(p.u("uLook"), x + Math.sin(t * 0.13) * 0.18, y); gl.uniform1i(p.u("uMode"), mode === "street" ? 0 : 1); gl.uniform1f(p.u("uSpan"), span);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

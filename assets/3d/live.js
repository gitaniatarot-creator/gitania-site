/* Gitania · vista previa: escena en vivo (WebGL) a la resolución real de la pantalla (hasta 2x). Generado desde el shader de la secuencia. */
(function () {
"use strict";
var FS = `
precision highp float;
#define NB 26
uniform vec2 uRes; uniform float uQ,uCamZ,uDP0,uPost,uT,uPo,uFaceA,uFaceS,uFaceY,uFaceCell,uRR,uHeroW,uXp,uBoostGlow;
uniform vec2 uPC;
uniform float uFaceW; uniform float uGl; uniform float uTime; uniform float uBeads; uniform float uN; uniform vec2 uFloat; uniform vec4 uA[NB]; uniform vec4 uB[NB];
uniform sampler2D uFace; uniform sampler2D uIcons;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),u.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*noise(p);p=m*p;a*=.5;}return v;}
vec3 stars(vec2 uv,float sc,float seed){vec3 c=vec3(0);
 for(int k=0;k<2;k++){float s=sc*(1.+float(k)*1.7);vec2 g=uv*s+seed+float(k)*7.;vec2 id=floor(g),f=fract(g)-.5;
  float r=h21(id+seed);if(r>.86){vec2 o=vec2(h21(id+1.3),h21(id+2.7))-.5;float d=length(f-o*.7);
   float b=(r-.86)/.14;float sz=.02+.05*b*b;c+=mix(vec3(.85,.92,1.),vec3(1.,.9,.7),h21(id+5.))*smoothstep(sz,sz*.5,d)*(.5+1.3*b);}}
 return c;}
vec3 GOLD=vec3(.93,.78,.45);
vec3 cosmos(vec2 q,float t){
 // misma paleta que el home: petroleo oscuro + brillos turquesa suaves + toques dorados
 vec3 col=mix(vec3(.027,.067,.137),vec3(.027,.102,.224),smoothstep(1.4,0.,length(q)));
 vec2 w=q*1.3+vec2(fbm(q*1.1+t*.3),fbm(q*1.1-3.1+t*.2))*1.6;
 float n1=fbm(w*1.2+2.),n2=fbm(w*1.8-5.),n3=fbm(w*2.6+9.);
 vec3 teal=vec3(.008,.216,.384),teal2=vec3(.012,.153,.361);
 col+=teal*smoothstep(.35,.85,n1)*.30;
 col+=teal2*pow(smoothstep(.42,.95,n2),1.5)*.26;
 col+=vec3(.004,.208,.408)*pow(smoothstep(.45,.95,n1*n3*1.7),1.3)*.28;
 col+=GOLD*pow(smoothstep(.72,1.,n3),2.4)*.07;
 float rg=1.-abs(2.*fbm(w*2.4+7.)-1.); col+=vec3(.043,.275,.447)*.16*pow(rg,9.)*smoothstep(.25,.7,n1+n2*.5);
 col*=.9+.2*fbm(q*11.+t*.04);
 col+=stars(q,26.,3.)*1.6+stars(q,60.,9.)*1.0;
 return col;}
// burbuja iridiscente (ambiente, cosmos o servicio)
vec3 bubble(vec3 col,vec2 uv,vec4 A,vec4 B,float cosIn){
 float al=A.w; if(al<.004) return col;
 vec2 p=(uv-A.xy)/A.z; float d2=dot(p,p); if(d2>1.2) return col;
 float d=sqrt(d2);
 float edge=smoothstep(1.,.975,d);
 float z=sqrt(max(1.-d2,0.));
 float fr=pow(1.-z,2.2);
 float ph=fr*5.+B.y*6.2831+p.y*1.7+p.x*.9;
 vec3 silver=vec3(.80,.93,.95),aqua=vec3(.251,.569,.761),pink=GOLD*1.05;
 vec3 iri=mix(mix(silver,aqua,.5+.5*sin(ph)),mix(GOLD*1.1,pink,.4),.5+.5*sin(ph*.8+2.1));
 vec3 L=normalize(vec3(-.45,.6,.65));
 float sp=pow(max(dot(reflect(vec3(0,0,-1),vec3(p,z)),L),0.),24.);
 float sp2=pow(max(dot(vec3(p,z),normalize(vec3(.5,-.55,.6))),0.),14.)*.25;
 float isS=step(1.5,B.z);
 vec3 inner=col*1.06+vec3(.039,.071,.153)*(.35+.65*z);
 float ia=0.;
 if(isS>.5){
  vec2 iu=p*.497+.5; /* v5: la burbuja entera muestra la imagen circular completa, sin recorte rectangular */ vec2 cell=vec2(mod(B.w,4.),floor(B.w/4.));
  vec2 tuv=vec2((cell.x+iu.x)*.25, .5*(1.-cell.y)+iu.y*.5);
  vec4 ic=texture2D(uIcons,tuv); ia=ic.a*smoothstep(0.,.18,z)*.97;
  vec3 icc=ic.rgb*(.92+.12*z)+vec3(.016,.024,.067);
  inner=mix(inner,icc,ia);}
 vec3 c=mix(inner,iri*1.1,clamp(fr*1.15,0.,1.))+vec3(1.)*sp*1.1+vec3(.6,.95,1.)*sp2;
 float a=clamp(ia+fr*.85+sp+sp2+.07,0.,1.)*al*edge;
 // las burbujas del cosmos solo se ven dentro del portal / ya dentro
 a*=mix(1.,cosIn,step(.5,B.z)*(1.-step(1.5,B.z)));
 return mix(col,c,a);
}
float faceAlpha(vec2 uv,vec2 pc){
 float fW=uFaceW; vec2 iu=(uv-pc)/vec2(fW,fW*362./380.)+.5;
 if(iu.x<=0.||iu.x>=1.||iu.y<=0.||iu.y>=1.) return 0.;
 vec2 lc=.5+(iu-.5)*vec2(380.,362.)/512.;
 float cx=mod(uFaceCell,4.),cy=floor(uFaceCell/4.);
 return texture2D(uFace,vec2((cx+lc.x)*.25,.5*(1.-cy)+lc.y*.5)).a*uFaceA;
}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;
 float asp=uRes.x/uRes.y; float q=uQ; float camZ=uCamZ, dP0=uDP0, post=uPost, t=uT; float zP=7.5;
 float mob=asp<1.?1.:0.;
 vec2 pc=uPC+uFloat; float rr=uRR; float po=uPo;
 float pd=length(uv-pc);
 float inside=(dP0<.06)?1.:smoothstep(rr,rr*.985,pd);
 // ---- cielo ----
 // ---- cielo: petroleo oscuro, estrellas con paralaje y brillos de nebulosa turquesa; se vuelve nebulosa al descender ----
 vec3 col=mix(vec3(.024,.067,.157),vec3(.020,.118,.282),smoothstep(-.5,.5,uv.y));
 vec2 gu=uv+vec2(0.,camZ*.006);
 col+=vec3(.000,.196,.427)*.16*smoothstep(.45,.9,fbm(gu*1.25+vec2(3.,1.)))+vec3(.000,.137,.380)*.10*smoothstep(.5,.92,fbm(gu*1.9+vec2(9.,5.)));
 vec2 g1=gu-vec2(-.58,.10); vec2 g2=gu-vec2(.66,-.12); vec2 g3=gu-vec2(-.42,-.30); vec2 g4=gu-vec2(.40,.30); vec2 g5=gu-vec2(-.18,.36);
 col+=vec3(.000,.224,.471)*(.30*exp(-dot(g1,g1)*26.)+.24*exp(-dot(g2,g2)*20.)+.22*exp(-dot(g3,g3)*34.)+.2*exp(-dot(g4,g4)*30.)+.16*exp(-dot(g5,g5)*40.));
 float nebW=smoothstep(.10,.60,q);
 if(nebW>.01){ vec3 neb=cosmos(uv*1.15+vec2(2.3,-1.1)+vec2(0.,camZ*.015), t*.5+4.); col=mix(col,neb,nebW); }
 float sq=q*.12;
 col+=stars(uv+vec2(0.,camZ*.004+sq*.3),20.,1.)*1.5+stars(uv+vec2(0.,camZ*.010+sq*.6),50.,4.)*1.1+stars(uv+vec2(0.,camZ*.020+sq),110.,6.)*.8+stars(uv+vec2(0.,camZ*.030+sq*1.4),170.,8.)*.7;
 float approach=smoothstep(0.,7.,camZ);
 // zonas libres de nubes (titulo / boton) y alrededor de su burbuja
 float heroW=uHeroW;
 float bx=smoothstep(mob>.5?.52:.40,mob>.5?.30:.20,abs(uv.x));
 float by=smoothstep(.09,-.02,uv.y-.03)*smoothstep(-.52,-.40,uv.y);
 float keepClear=1.-smoothstep(.30,.46,q);
 float w1W=q<.19?smoothstep(.08,.19,q):1.-smoothstep(.19,.29,q); float tband=smoothstep(-.50,-.44,uv.y)*smoothstep(-.17,-.24,uv.y);
 float portalDone=0.;
 for(int i=7;i>=0;i--){
  float zi=float(i)*1.15+.9;
  // portal justo antes de las capas mas cercanas que el
  if(portalDone<.5 && zi<zP){
   portalDone=1.;
   // --- interior ---
   vec2 pv=uv-pc;
   float K=1.5-.09*min(camZ,zP)-.35*post; float ra=post*.35; mat2 R=mat2(cos(ra),-sin(ra),sin(ra),cos(ra));
   float pm=(dP0<.06)?1.:po;
   vec3 cosC=vec3(0.);
   if(inside>.002&&pm>.002) cosC=cosmos(R*pv*K, t+post*.6);
   vec3 inC=col; vec2 pn=pv/max(rr,.0001);
   // (b) mezcla burbuja -> portal
   vec3 inT=mix(inC,cosC,pm);
   col=mix(col,inT,inside);
   // rostro con su halo dorado (los mismos 8 cuadros del sitio), nitido y luminoso
   if(uFaceA>.002){
    float fW=uFaceW; vec2 iu=(uv-pc)/vec2(fW,fW*362./380.)+.5;
    // halo dorado completo: circulo suave centrado en su cabeza (como la portada), sin el corte plano de la foto
    vec2 hc=pc; float hd=length(uv-hc); float HR=fW*.60;
    float halo=exp(-pow(hd/(HR*.70),2.));
    float haloEdge=1.-smoothstep(HR*.80,HR*1.02,hd);
    col=mix(col,vec3(.955,.80,.467),clamp(1.15*halo*haloEdge,0.,1.)*uFaceA);
    if(iu.x>0.&&iu.x<1.&&iu.y>0.&&iu.y<1.){
     vec2 lc=.5+(iu-.5)*vec2(380.,362.)/512.;
     float cx=mod(uFaceCell,4.),cy=floor(uFaceCell/4.);
     vec2 tuv=vec2((cx+lc.x)*.25,.5*(1.-cy)+lc.y*.5);
     vec4 ft=texture2D(uFace,tuv);
     vec3 fc=ft.rgb*(1.+.30*uGl)+vec3(1.,.8,.4)*.10*uGl*ft.a;
     // sus hombros se funden suavemente en la parte baja del halo (sin linea recta)
     float bf=smoothstep(-fW*.47,-fW*.24,uv.y-pc.y);
     col=mix(col,fc,ft.a*uFaceA*bf);
    }
   }
   if(dP0>.06){
    float ang=atan(pv.y,pv.x);
    // Aro suave durante todo el recorrido: trazo fino y dorado apagado.
    vec3 softGold=vec3(.70,.61,.43);
    float px=1./uRes.y;
    float rd=abs(pd-rr*1.035);
    float ring=(1.-smoothstep(px*.45,px*1.55,rd))*po;
    col=mix(col,softGold,ring*.78);
    col+=softGold*.045*po*exp(-rd/(px*5.));
    float bw=(1.-po)*uBeads;
    if(bw>.002){
     float tr=uTime*.22; float n2=12.; float a2=mod(ang-tr+3.14159,6.28318)/6.28318*n2; float ai2=floor(a2);
     float aa2=(ai2+.5)/n2*6.28318-3.14159+tr; vec2 bp2=pc+vec2(cos(aa2),sin(aa2))*uFaceW*.69; float bd2=length(uv-bp2); float bs2=rr*.07;
     vec3 bc2=GOLD*1.12; /* un solo tono: dorado suave */
     float pu=clamp(.6+.4*sin(uTime*3.2-ai2*.52)+uGl*.9,0.,1.);
     float fa2=1.-faceAlpha(uv,pc);
     col=mix(col,bc2,smoothstep(bs2,bs2*.4,bd2)*bw*pu*fa2);
     col+=bc2*.18*bw*pu*exp(-bd2/(bs2*2.4))*fa2;
    }
    float n=28.; float a=mod(ang+3.14159,6.28318)/6.28318*n; float ai=floor(a);
    float aa=(ai+.5)/n*6.28318-3.14159; vec2 bp=pc+vec2(cos(aa),sin(aa))*rr*1.13;
    float bd=length(uv-bp); float bsz=max(px*2.6,rr*.012);
    float softDot=exp(-(bd*bd)/(bsz*bsz));
    col=mix(col,softGold,softDot*.80*po);
   }
  }
  // burbujas del cielo a esta profundidad
  for(int j=0;j<NB;j++){
   if(float(j)>=uN) break;
   if(uB[j].z<.5){
    float zj=uB[j].x;
    bool inSlab = (i==7)? (zj>=zi) : (zj>=zi && zj<zi+1.15);
    if(inSlab) col=bubble(col,uv,uA[j],uB[j],1.);
   }
  }
  // nubes
  float d=zi-camZ; if(d<.04) continue;
  float fade=smoothstep(.04,.7,d)*(1.-smoothstep(5.5,9.5,d)*.55);
  vec2 w=uv*d; w.x+=float(i)*3.7; w.y+=-.15;
  float cy=uv.y*d;
  float dens=fbm(w*.75+vec2(float(i)*11.3,t*.15))+.09*(noise(w*5.2+float(i)*3.1)-.5);
  float band=.17*smoothstep(-.55,-1.7,cy)+.26*smoothstep(.9,2.2,abs(uv.x*d))*smoothstep(1.2,-.6,cy);
  float top=.16*smoothstep(.7,1.8,cy)+.12*smoothstep(.6,1.6,abs(uv.x*d))*smoothstep(-.4,.4,cy);
  float clear=.30*smoothstep(1.,0.,length(uv-pc)*d/max(1.,d*.25))*approach;
  float dd=dens+band+top-.82-clear;
  float al=smoothstep(.10,.26,dd)*fade*.34;
  // nubes delante: nunca sobre su burbuja ni sobre titulo/botones
  if(zi<zP){
   float nearHer=smoothstep(rr*.85,rr*1.25,pd);
   al*=mix(1.,nearHer,keepClear);
   al*=1.-.96*heroW*bx*by;
  }
  if(al<.003) continue;
  float dl=fbm(w*.75+vec2(float(i)*11.3,t*.15)+vec2(-.05,-.07));
  float lit=clamp(.55+(dens-dl)*8.,0.,1.35);
  float rim=smoothstep(.10,.15,dd)*(1.-smoothstep(.15,.32,dd));
  vec3 cc=mix(vec3(.153,.294,.725),vec3(.98,.995,1.),clamp(lit*1.15,0.,1.)*smoothstep(-.05,.35,dd));
  cc+=vec3(.251,.655,.898)*.12*(1.-lit);
  cc=mix(cc,vec3(.078,.251,.624),smoothstep(3.,9.,d)*.4);
  cc+=vec3(1.,.93,.78)*.30*pow(clamp(lit-.55,0.,1.),2.);
  cc+=vec3(1.,.97,.9)*.28*rim*clamp(lit,.35,1.2);
  cc=mix(vec3(.008,.102,.271),vec3(.129,.459,.749),clamp(lit,0.,1.)*smoothstep(-.05,.35,dd))+vec3(.45,.95,.95)*.20*rim;
  cc=mix(cc,cc*vec3(.42,.58,.78),.85*w1W*tband);
  col=mix(col,cc,al*.93);
 }
 // burbujas cercanas + cosmos + servicios (delante de todo)
 float cosIn=(dP0<.06)?1.:inside*po;
 for(int j=0;j<NB;j++){
  if(float(j)>=uN) break;
  float k=uB[j].z;
  if(k<.5){ if(uB[j].x<.9) col=bubble(col,uv,uA[j],uB[j],1.); }
  else col=bubble(col,uv,uA[j],uB[j],cosIn);
 }
 float cr=smoothstep(zP-.6,zP-.1,camZ)*(1.-smoothstep(zP-.1,zP+.2,camZ));
 col+=vec3(1.,.92,.78)*cr*.10;
 col*=1.-.22*smoothstep(.7,1.6,length(uv*vec2(.8,1.)));
 col=pow(col,vec3(.93));
 col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/120.;
 gl_FragColor=vec4(col,1.);
}
`;
window.GT_LIVE_INIT = function (canvas, cb) {
  var gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
  if (!gl) return null;
  var hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
  if (!hp || !hp.precision) return null;
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  var pr;
  try {
    pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}"));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("link");
  } catch (e) { return null; }
  gl.useProgram(pr);
  var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  var cache = {}; function U(n) { return cache[n] || (cache[n] = gl.getUniformLocation(pr, n)); }
  var asp = 1.6, MOB = false;
// ------- mundo / camara (igual que el shader) -------
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const NS=6,zP=7.5;
function cam(q){const a0=cl(q/.74);const a=a0*.8+a0*a0*(3-2*a0)*.2;const dP0=7.3*Math.exp(-a*2.85)-.7*sm(.82,1,a);return{camZ:zP-dP0,dP0,post:cl((q-.74)/.26)};}
// burbujas ambiente (deterministas)
function rnd(s){let x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x);}
const SKY=[],COS=[];
function buildWorld(){SKY.length=0;COS.length=0;
 // cielo: columnas a los lados (no sobre el titulo)
 const n=9;
 for(let i=0;i<n;i++){
  const side=i%2?1:-1; const z=1.6+rnd(i+3)*6.2; const ru=.028+rnd(i+9)*.05;
  const ux=side*(MOB?(.12+rnd(i+1)*.15):(.34+rnd(i+1)*.30*asp/1.6)); // pantalla en q=0
  const uy=(rnd(i+5)-.5)*.75;
  SKY.push({z,ux,uy,ru,seed:rnd(i+20),x:ux*z,y:uy*z,r:ru*z,drift:.8+rnd(i+30)*1.4});
 }
 for(let i=0;i<9;i++){
  const z=9.5+rnd(i+50)*16; const ru=.05+rnd(i+60)*.06;
  const ux=(rnd(i+70)-.5)*(MOB?.9:asp*1.1); const uy=(rnd(i+80)-.5)*1.0;
  COS.push({z,ux,uy,ru,seed:rnd(i+90),x:ux*(z-6),y:uy*(z-6),r:ru*(z-6)});
 }
}
// zonas de texto por fase: rectangulos [x0,x1,y0,y1,peso] en uv
function rectsFor(q){
 const R=[],W=.5*asp*2;
 const hw=1-sm(.06,.13,q);
 R.push(MOB?[-W,W,-.5,.05,hw]:[-.46,.46,-.5,.01,hw]);
 const w1=q<.19?sm(.08,.19,q):1-sm(.19,.29,q); if(w1>0) R.push([-W,W,-.43,-.24,w1]);
 const w2=q<.84?sm(.72,.84,q):1-sm(.84,.98,q); if(w2>0) R.push([-W,W,-.17,.17,w2]);
 R.push([-W,W,.40,.5,1]);
 if(!MOB) R.push([.5*asp-.075,.5*asp,-.05,.05,1]); else R.push([.5*asp-.14,.5*asp,-.5,-.40,1]);
 return R;
}
function svcRects(x,skip){
 const R=[];
 for(let i=0;i<NS;i++){ if(i===skip) continue; const u=x-i-.5,last=i===NS-1;const tIn=sm(0,1,(u-.04)/.2),tOut=last?0:sm(0,1,(u-.5)/.2);const o=tIn*(1-tOut);
  if(o>.01) R.push([MOB?-.5*asp*2:-.38,MOB?.5*asp*2:.38,-.46,.02,o]);}
 return R;
}
function rectDist(px,py,r){const dx=Math.max(r[0]-px,0,px-r[1]),dy=Math.max(r[2]-py,0,py-r[3]);return Math.hypot(dx,dy);}
function applyAvoid(list,rects){
 for(const b of list){ if(b.a<=0) continue;
  for(const r of rects){const w=r[4];if(w<=0)continue;const e=rectDist(b.u,b.v,r)-b.rr; const f=sm(.0,.07,e); b.a*=1-w*(1-f);} }
}
function pairAvoid(list){ // entre burbujas: la mas importante / grande manda
 list.sort((p,q)=>q.pri-p.pri||q.rr-p.rr);
 for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const A=list[i],B=list[j];if(A.a<=.01||B.a<=0)continue;
  const e=Math.hypot(A.u-B.u,A.v-B.v)-A.rr-B.rr; const f=sm(.0,.05,e); B.a*=1-Math.min(1,A.a*2.2)*(1-f);}
}
// espacio libre para el rostro: entre el encabezado y el primer texto del hero, con un margen comodo
let HS={w:-1,h:-1,fw:.3,y0:.2};
function heroSpace(){
 const Hh=innerHeight||1; if(HS.w===innerWidth&&HS.h===Hh) return HS;
 const hero=document.querySelector('.hero'),eye=document.querySelector('.hero-eyebrow'),top=document.querySelector('.top');
 const hb=top?top.getBoundingClientRect().bottom:76; const eyeT=(hero&&eye)?hero.offsetTop+eye.offsetTop:Hh*.55;
 const gap=Math.max(30,.045*Hh), a=hb+10, b=eyeT-gap, space=Math.max(120,b-a);
 const fwMax=MOB?.25:.34, fw=Math.min(fwMax,space/(1.30*Hh));
 HS={w:innerWidth,h:Hh,fw:fw,y0:(Hh/2-(a+space/2))/Hh}; return HS;}
function heroFW(){return heroSpace().fw}
function heroY0(){return heroSpace().y0}
function setState(S){
 const q=S.q,x=S.x, inX=x>=0;
 let cz,dP0,post,t;
 if(!inX){const c0=cam(q);cz=c0.camZ;dP0=c0.dP0;post=c0.post;t=q;}
 else{const c1=cam(1);cz=c1.camZ+x*.9;dP0=c1.dP0;post=1+x*.06;t=1+x*.12;}
 const qq=inX?1:q;
 const rrBase=.62/Math.max(dP0,.001)*cl(asp*1.5,.62,1);
 const r0=heroFW()*.412, b0=r0/(.62/7.3*cl(asp*1.5,.62,1))-1;
 let rr=inX?9:rrBase*(1+b0*(1-sm(0,.2,qq)));
 const y0=heroY0();
 let pcy=y0+(.04-y0)*sm(0,.32,qq);
 {const Hh=innerHeight||1, hb=((document.querySelector('.top')||{getBoundingClientRect:()=>({bottom:76})}).getBoundingClientRect().bottom+16)/Hh;
  const topMax=.5-hb, K=1.36, botMin=-.5+14/Hh;
  if(!inX && pcy+K*rr>topMax){ const avail=topMax-botMin; if(2*K*rr>avail) rr=avail/(2*K); pcy=topMax-K*rr; }}
 const po=sm(.08,.30,qq), faceA=1-sm(.04,.17,qq), heroW=1-sm(.06,.13,qq);
 const sky=[],cos=[],svc=[];
 const svcBox=document.getElementById("servicios");
 const lift=svcBox?Math.max(0,(innerHeight-svcBox.getBoundingClientRect().bottom)/(innerHeight||1)):0;
 if(!inX) for(const s of SKY){const d=s.z-cz; const a=d<.5?0:sm(.5,1.3,d);
  sky.push({u:s.x/d,v:(s.y+s.drift*q*.9)/d,rr:s.r/d,a,pri:0,kind:0,s});}
 for(const s of COS){const d=Math.max(s.z-cz,.01); const a=sm(.4,1.6,d)*sm(.3,.6,qq);
  cos.push({u:s.x/d,v:s.y/d,rr:s.r/d,a,pri:0,kind:1,s});}
 if(inX){
  const TANr=MOB?.125:.145, openY=MOB?.18:.17;
  for(let i=0;i<NS;i++){
   const uu=x-i-.5,last=i===NS-1;
   const a=sm(0,1,(uu+.4)/.55), l=last?0:sm(0,1,(uu-.52)/.48);
   if(a<=.001||l>=.999) continue;
   const side=i%2?1:-1, DF=17,DO=4.2, rW=TANr*DO;
   const farX=side*(MOB?.2:.275*asp)*DF, farY=.06*DF, e=1-Math.pow(1-a,3);
   let X=farX*(1-e), Y=farY+(openY*DO-farY)*e, d=DF+(DO-DF)*e;
   const el=l*l*(3-2*l); X+=-side*1.0*el; Y+=.7*el; d+=6*el;
   /* al final, la sección deja de estar fija y sube con el pie: la burbuja sube lo mismo para no tapar el texto */
   svc.push({u:X/d,v:Y/d+lift,rr:rW/d,a:Math.min(1,a*1.7)*(1-l),pri:3,kind:2,idx:i,s:{seed:.1*i+.17}});
  }
 }
 const baseRects=inX?rectsFor(1):rectsFor(q);
 applyAvoid(sky,baseRects); applyAvoid(cos,inX?svcRects(x).concat(baseRects):baseRects);
 for(const b of svc) applyAvoid([b],svcRects(x,b.idx).concat(rectsFor(1)));
 const portalObs={u:0,v:pcy,rr:rr*1.32,a:1,pri:5,kind:9};
 pairAvoid(sky.concat([portalObs]));
 pairAvoid(cos.concat(svc));
 const all=sky.concat(cos,svc);
 const NB=26;const A=new Float32Array(NB*4),B=new Float32Array(NB*4);let n=0;
 for(const b of all){ if(n>=NB)break; if(b.a<=.002)continue;
  A[n*4]=b.u;A[n*4+1]=b.v;A[n*4+2]=b.rr;A[n*4+3]=Math.min(1,b.a);
  B[n*4]=b.kind===0?b.s.z:0;B[n*4+1]=b.s.seed;B[n*4+2]=b.kind;B[n*4+3]=b.kind===2?b.idx:0;n++;}
 const cnt=n; for(;n<NB;n++){A[n*4+3]=0;B[n*4+2]=0;B[n*4]=99;}
 gl.uniform1f(U('uN'),cnt);gl.uniform2f(U('uFloat'),S.fx||0,S.fy||0);
 gl.uniform4fv(U('uA[0]'),A);gl.uniform4fv(U('uB[0]'),B);
 gl.uniform1f(U('uQ'),qq);gl.uniform1f(U('uTime'),S.tm||0);gl.uniform1f(U('uBeads'),S.bd==null?1:S.bd);gl.uniform1f(U('uGl'),S.gl||0);gl.uniform1f(U('uCamZ'),cz);gl.uniform1f(U('uDP0'),dP0);gl.uniform1f(U('uPost'),post);gl.uniform1f(U('uT'),t);
 gl.uniform1f(U('uPo'),inX?1:po);gl.uniform1f(U('uFaceA'),faceA);gl.uniform1f(U('uFaceW'),heroFW());gl.uniform1f(U('uFaceCell'),S.fi||0);
 gl.uniform1f(U('uRR'),rr);gl.uniform2f(U('uPC'),0,pcy);gl.uniform1f(U('uHeroW'),heroW);
 window.__GT={pcy:pcy,rr:rr,fw:heroFW(),faceA:faceA,po:po,dP0:dP0,q:qq,MOB:MOB,asp:asp,inX:inX};
}

  function tex(unit, url, done) {
    var im = new Image();
    im.onload = function () {
      var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      var pot = !(im.width & (im.width - 1)) && !(im.height & (im.height - 1)); if (pot) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, pot ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      done();
    };
    im.onerror = function () { cb.onerror && cb.onerror(); };
    im.src = url;
  }
  var pending = 2;
  function one() { if (--pending === 0) { gl.uniform1i(U("uFace"), 0); gl.uniform1i(U("uIcons"), 1); cb.onready && cb.onready(); } }
  tex(0, cb.faceUrl, one); tex(1, cb.iconsUrl, one);
  return {
    resize: function (w, h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); gl.uniform2f(U("uRes"), w, h); asp = w / h; MOB = asp < 1; buildWorld(); },
    render: function (S) { setState(S); gl.drawArrays(gl.TRIANGLES, 0, 3); },
    lose: function () { var e = gl.getExtension("WEBGL_lose_context"); if (e) e.loseContext(); }
  };
};
})();

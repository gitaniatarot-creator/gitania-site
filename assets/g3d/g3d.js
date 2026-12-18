/* Gitania · cielo 3D compartido (todas las páginas excepto la portada, que usa su propia escena).
   Mismo cielo de la portada: petróleo oscuro, nebulosa turquesa, estrellas nítidas con paralaje
   y agua-espejo al pie. Ligero: se pausa fuera de pantalla, respeta prefers-reduced-motion y,
   en modo calmado (entradas del blog), solo se redibuja al hacer scroll o cambiar de tamaño.
   Sin WebGL queda un cielo estático en CSS (html.g3d-nogl). */
(function () {
"use strict";
if (window.G3D) return;
var d = document, html = d.documentElement;
var script = d.currentScript;
var CALM = !!(script && script.hasAttribute("data-calm")) || html.hasAttribute("data-g3d-calm");
var REDUCE = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
var G3D = window.G3D = { calm: CALM, reduce: REDUCE, gl: false };
html.classList.add("g3d");
function mount() {
 if (d.querySelector(".g3d-stage")) return;
 var st = d.createElement("div"); st.className = "g3d-stage"; st.setAttribute("aria-hidden", "true");
 st.innerHTML = '<canvas class="g3d-gl"></canvas><div class="g3d-veil"></div>';
 d.body.insertBefore(st, d.body.firstChild);
 start(st.querySelector("canvas"));
}
var VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
var FS = [
"precision highp float;",
"uniform vec2 uRes;uniform float uT,uS,uMob;",
"float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}",
"float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),u.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x),u.y);}",
"float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*noise(p);p=m*p;a*=.5;}return v;}",
"vec3 stars(vec2 uv,float sc,float seed,float px){vec3 c=vec3(0);",
" for(int k=0;k<2;k++){float s=sc*(1.+float(k)*1.7);vec2 g=uv*s+seed+float(k)*7.;vec2 id=floor(g),f=fract(g)-.5;",
"  float r=h21(id+seed);if(r>.86){vec2 o=vec2(h21(id+1.3),h21(id+2.7))-.5;float dd=length(f-o*.7);",
"   float b=(r-.86)/.14;float sz=.02+.05*b*b;float tw=.8+.2*sin(uT*1.3+r*40.);",
"   c+=mix(vec3(.85,.92,1.),vec3(1.,.9,.7),h21(id+5.))*smoothstep(sz,sz*.45,dd)*(.5+1.3*b)*tw;}}",
" return c;}",
"vec3 sky(vec2 uv,float sc,float px){",
" vec3 col=mix(vec3(.039,.071,.141),vec3(.051,.125,.251),smoothstep(-.5,.5,uv.y));",
" vec2 gu=uv+vec2(0.,sc*.10);float t=uT*.02;",
" col+=vec3(.051,.200,.380)*.16*smoothstep(.45,.9,fbm(gu*1.25+vec2(3.+t,1.)))+vec3(.039,.149,.341)*.10*smoothstep(.5,.92,fbm(gu*1.9+vec2(9.,5.-t)));",
" vec2 g1=gu-vec2(-.58,.10);vec2 g2=gu-vec2(.66,-.12);vec2 g3=gu-vec2(-.42,-.30);vec2 g4=gu-vec2(.40,.30);vec2 g5=gu-vec2(-.18,.36);",
" col+=vec3(.051,.227,.420)*(.30*exp(-dot(g1,g1)*26.)+.24*exp(-dot(g2,g2)*20.)+.22*exp(-dot(g3,g3)*34.)+.2*exp(-dot(g4,g4)*30.)+.16*exp(-dot(g5,g5)*40.));",
" vec2 w=gu*1.3+vec2(fbm(gu*1.1+t*3.),fbm(gu*1.1-3.1))*1.6;float n1=fbm(w*1.2+2.);",
" float rg=1.-abs(2.*fbm(w*2.4+7.)-1.);col+=vec3(.090,.267,.400)*.10*pow(rg,9.)*smoothstep(.35,.8,n1);",
" col+=stars(uv+vec2(0.,sc*.04),20.,1.,px)*1.5+stars(uv+vec2(0.,sc*.10),50.,4.,px)*1.1+stars(uv+vec2(0.,sc*.20),110.,6.,px)*.8+stars(uv+vec2(0.,sc*.30),170.,8.,px)*.65;",
" return col;}",
"void main(){",
" vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;float px=1./uRes.y;",
" float hz=-.5+(uMob>.5?.14:.17);",
" vec3 col;",
" if(uv.y>hz){col=sky(uv,uS,px);",
"  col+=vec3(.200,.431,.600)*.10*exp(-(uv.y-hz)*22.);",
" }else{",
"  float dz=hz-uv.y;float persp=1./(dz*9.+.35);",
"  vec2 rp=vec2(uv.x,hz+dz);",
"  float rip=noise(vec2(uv.x*6.*persp*.5,dz*40.*persp*.3+uT*.25))-.5;",
"  rp.x+=rip*.012*(1.+dz*3.);rp.y+=rip*.006;",
"  col=sky(rp,uS,px*1.6)*.78;",
"  col=mix(col,vec3(.031,.055,.110),smoothstep(0.,.30,dz)*.40);",
"  col=mix(sky(vec2(uv.x,hz+.001),uS,px)*.9,col,smoothstep(0.,.018,dz));",
"  float glint=pow(noise(vec2(uv.x*5.*persp,dz*190.*persp*.4+uT*.4)),20.)*smoothstep(.0,.04,dz);",
"  col+=vec3(.75,.92,.95)*glint*.22;",
"  col+=vec3(.251,.514,.698)*.12*exp(-dz*30.);",
" }",
" vec2 q=gl_FragCoord.xy/uRes;col*=1.-.30*pow(length((q-.5)*vec2(1.1,1.)),2.2);",
" gl_FragColor=vec4(col,1.);}"].join("\n");
function start(cv) {
 var gl = null;
 try { gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: false }) || cv.getContext("experimental-webgl"); } catch (e) { gl = null; }
 if (!gl) { html.classList.add("g3d-nogl"); return; }
 function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { throw new Error(gl.getShaderInfoLog(o)); } return o; }
 var pr;
 try { pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("link"); }
 catch (e) { html.classList.add("g3d-nogl"); return; }
 gl.useProgram(pr);
 var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
 var loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
 var uRes = gl.getUniformLocation(pr, "uRes"), uT = gl.getUniformLocation(pr, "uT"), uS = gl.getUniformLocation(pr, "uS"), uMob = gl.getUniformLocation(pr, "uMob");
 G3D.gl = true; html.classList.add("g3d-on");
 var W = 0, H = 0, mob = 0, t0 = performance.now(), tFrozen = 37.0, dirty = true, visible = true, lastDraw = 0;
 function size() {
  var dpr = Math.min(window.devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
  mob = w < 760 ? 1 : 0; if (mob || CALM) dpr = Math.min(dpr, 1.5);
  /* el cielo de las entradas no se mueve: se dibuja una vez (y al cambiar de tamaño) */
  var nw = Math.round(w * dpr), nh = Math.round(h * dpr);
  if (nw !== W || nh !== H) { W = cv.width = nw; H = cv.height = nh; gl.viewport(0, 0, W, H); }
  dirty = true;
 }
 function scrollY() { if (REDUCE || CALM) return 0; var m = Math.max(1, d.documentElement.scrollHeight - innerHeight); return Math.min(1, (window.scrollY || 0) / m); }
 function draw(now) {
  var t = (REDUCE || CALM) ? tFrozen : tFrozen + (now - t0) / 1000;
  gl.uniform2f(uRes, W, H); gl.uniform1f(uT, t); gl.uniform1f(uS, scrollY()); gl.uniform1f(uMob, mob);
  gl.drawArrays(gl.TRIANGLES, 0, 3); dirty = false; lastDraw = now;
 }
 size(); draw(performance.now());
 addEventListener("resize", function () { size(); req(); }, { passive: true });
 if (!(REDUCE || CALM)) addEventListener("scroll", function () { dirty = true; req(); }, { passive: true });
 d.addEventListener("visibilitychange", function () { visible = !d.hidden; if (visible) { dirty = true; req(); } });
 cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); html.classList.add("g3d-nogl"); html.classList.remove("g3d-on"); });
 var pending = false, animate = !(REDUCE || CALM);
 function req() { if (!pending) { pending = true; requestAnimationFrame(loop); } }
 function loop(now) {
  pending = false; if (!visible) return;
  if (animate) { if (now - lastDraw > 40 || dirty) draw(now); req(); }
  else if (dirty) draw(now);
 }
 req();
}
if (d.body) mount(); else d.addEventListener("DOMContentLoaded", mount);
})();

/* Gitania · vista previa 3D: capas vivas (estrellas lejanas y burbujas iridiscentes) encima de la secuencia. */
const G = window.GITANIA_FX || { progress: 0, scrollY: 0, mobile: false, reduce: false };
const fx = document.getElementById("fx");
function hasWebGL() {
  try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch (e) { return false; }
}
const idle = (fn) => ("requestIdleCallback" in window ? requestIdleCallback(fn, { timeout: 1800 }) : setTimeout(fn, 600));
if (!hasWebGL()) {
  document.body.classList.add("no-webgl");
} else {
  idle(() => {
    import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js")
      .then(start)
      .catch(() => document.body.classList.add("no-webgl"));
  });
}

function start(THREE) {
  const MOBILE = G.mobile, REDUCE = G.reduce;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: fx, alpha: true, antialias: true, powerPreference: "high-performance", premultipliedAlpha: true });
  } catch (e) { document.body.classList.add("no-webgl"); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MOBILE ? 1.75 : 2));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 80);

  /* Textura pequeña de la secuencia para la refracción dentro de las burbujas */
  const tcan = document.createElement("canvas"); tcan.width = MOBILE ? 256 : 512; tcan.height = MOBILE ? 256 : 320;
  const tctx = tcan.getContext("2d");
  const tex = new THREE.CanvasTexture(tcan); tex.colorSpace = THREE.SRGBColorSpace;
  let texVer = -1;

  /* ---- Estrellas lejanas: una sola llamada de dibujo, tres profundidades ---- */
  const NS = MOBILE ? 260 : 700;
  const sp = new Float32Array(NS * 3), sl = new Float32Array(NS), ss = new Float32Array(NS);
  for (let i = 0; i < NS; i++) {
    const layer = i % 3; const z = -18 - layer * 10 - Math.random() * 6;
    const h = Math.tan(25 * Math.PI / 180) * -z, w = h * 2.2;
    sp[i * 3] = (Math.random() * 2 - 1) * w; sp[i * 3 + 1] = (Math.random() * 2 - 1) * h * 1.2; sp[i * 3 + 2] = z;
    sl[i] = layer; ss[i] = Math.random();
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  sg.setAttribute("aLayer", new THREE.BufferAttribute(sl, 1));
  sg.setAttribute("aSeed", new THREE.BufferAttribute(ss, 1));
  const starMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uScroll: { value: 0 }, uPR: { value: renderer.getPixelRatio() }, uMouse: { value: new THREE.Vector2() } },
    vertexShader: `
      attribute float aLayer; attribute float aSeed; uniform float uTime, uScroll, uPR; uniform vec2 uMouse;
      varying float vA; varying float vS;
      void main(){
        vec3 p = position;
        float sp = (1.0 - aLayer * 0.33);
        float span = 2.0 * tan(0.436) * -p.z * 1.2;
        p.y = mod(p.y + uScroll * 6.0 * sp + span * 0.5, span) - span * 0.5;
        p.xy += uMouse * (0.6 * sp);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float tw = 0.55 + 0.45 * sin(uTime * (0.6 + aSeed * 1.8) + aSeed * 40.0);
        vA = tw * (0.35 + 0.45 * (1.0 - aLayer * 0.4)); vS = aSeed;
        gl_PointSize = (1.2 + aSeed * 2.4) * uPR * (1.0 - aLayer * 0.22);
      }`,
    fragmentShader: `
      varying float vA; varying float vS;
      void main(){
        vec2 c = gl_PointCoord - 0.5; float d = length(c);
        float a = smoothstep(0.5, 0.0, d); a *= a;
        vec3 col = mix(vec3(0.86,0.92,1.0), vec3(1.0,0.88,0.62), step(0.82, vS));
        gl_FragColor = vec4(col * a * vA, a * vA);
      }`
  });
  scene.add(new THREE.Points(sg, starMat));

  /* ---- Burbujas iridiscentes: InstancedMesh, una sola llamada de dibujo ---- */
  const NB = MOBILE ? 8 : 16;
  const geo = new THREE.SphereGeometry(1, MOBILE ? 28 : 44, MOBILE ? 18 : 30);
  const seeds = new Float32Array(NB);
  const B = [];
  for (let i = 0; i < NB; i++) {
    const z = -4.2 - Math.pow(i / NB, 1.1) * 12 - Math.random() * 1.2;
    const h = Math.tan(25 * Math.PI / 180) * -z;
    const side = i % 2 ? 1 : -1;
    const x = side * ((MOBILE ? 0.62 : 0.42) + Math.random() * (MOBILE ? 0.5 : 0.62)) * h * camera.aspect;
    B.push({ x, y: (Math.random() * 2 - 1) * h, z, r: (0.1 + Math.random() * 0.3) * (1 + -z * 0.06) * (MOBILE ? 0.85 : 1), s: Math.random(), h });
    seeds[i] = Math.random();
  }
  geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 1));
  const fadeArr = new Float32Array(NB).fill(0);
  const fadeAttr = new THREE.InstancedBufferAttribute(fadeArr, 1); fadeAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute("aFade", fadeAttr);
  const fadeT = new Float32Array(NB);
  const bubMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTex: { value: tex }, uTime: { value: 0 }, uHasTex: { value: 0 } },
    vertexShader: `
      attribute float aSeed; attribute float aFade; varying float vFade; varying vec3 vN; varying vec3 vV; varying float vSeed; varying vec4 vClip;
      void main(){
        vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix * instanceMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        vSeed = aSeed; vFade = aFade;
        gl_Position = projectionMatrix * viewMatrix * wp; vClip = gl_Position;
      }`,
    fragmentShader: `
      uniform sampler2D uTex; uniform float uTime, uHasTex;
      varying float vFade; varying vec3 vN; varying vec3 vV; varying float vSeed; varying vec4 vClip;
      void main(){
        vec3 N = normalize(vN), V = normalize(vV);
        float nv = max(dot(N, V), 0.0); float f = 1.0 - nv; float fr = pow(f, 2.4);
        vec2 suv = vClip.xy / vClip.w * 0.5 + 0.5;
        vec2 ruv = suv - N.xy * 0.075 * (0.4 + nv);
        vec3 refr = texture2D(uTex, clamp(ruv, 0.001, 0.999)).rgb;
        float ph = fr * 5.5 + vSeed * 6.2831 + uTime * 0.25 + N.y * 1.8 + N.x;
        vec3 silver = vec3(0.86, 0.90, 0.93), aqua = vec3(0.37, 0.88, 0.80), gold = vec3(0.93, 0.78, 0.45);
        vec3 iri = mix(mix(silver, aqua, 0.5 + 0.5 * sin(ph)), gold, 0.5 + 0.5 * sin(ph * 0.7 + 2.1));
        vec3 L1 = normalize(vec3(0.55, 0.75, 0.55)); vec3 L2 = normalize(vec3(-0.6, -0.35, 0.5));
        float spec = pow(max(dot(reflect(-L1, N), V), 0.0), 48.0);
        float spec2 = pow(max(dot(reflect(-L2, N), V), 0.0), 14.0) * 0.25;
        vec3 inner = refr * 1.45 + vec3(0.08, 0.15, 0.2);
        float aIn = 0.32 * uHasTex * smoothstep(0.0, 0.5, nv);
        vec3 col = mix(inner, iri * 1.15, clamp(fr * 1.1, 0.0, 1.0)) + vec3(1.0) * spec * 1.2 + aqua * spec2;
        float a = clamp(aIn + fr * 0.8 + spec + 0.04, 0.0, 1.0) * vFade;
        gl_FragColor = vec4(col * a, a);
      }`,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor
  });
  const bubbles = new THREE.InstancedMesh(geo, bubMat, NB);
  bubbles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  bubbles.frustumCulled = false;
  scene.add(bubbles);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sv = new THREE.Vector3();


  /* ---- Burbujas de servicio: una a la vez, vienen desde el fondo y se abren con su texto ---- */
  const NSV = G.svcN || 0;
  const SVC_IMG = ["../assets/portals/lecturas.webp", "../assets/sparks/la-estratega.webp", "../assets/portals/melomancia.webp", "../assets/portals/vip.webp", "../assets/portals/blog.webp", "../assets/whatsapp-gitania.png"];
  const loader = new THREE.TextureLoader();
  const svcGeo = new THREE.SphereGeometry(1, MOBILE ? 40 : 64, MOBILE ? 28 : 44);
  const svcMeshes = [];
  const svcVS = `
    varying vec3 vN; varying vec3 vV; varying vec4 vClip;
    void main(){
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv; vClip = gl_Position;
    }`;
  const svcFS = `
    uniform sampler2D uIcon, uTex; uniform float uAlpha, uTime, uSeed, uHasTex, uHasIcon;
    varying vec3 vN; varying vec3 vV; varying vec4 vClip;
    void main(){
      vec3 N = normalize(vN), V = normalize(vV);
      float nv = max(dot(N, V), 0.0); float f = 1.0 - nv; float fr = pow(f, 2.4);
      vec2 suv = vClip.xy / vClip.w * 0.5 + 0.5;
      vec3 refr = texture2D(uTex, clamp(suv - N.xy * 0.075 * (0.4 + nv), 0.001, 0.999)).rgb * uHasTex;
      vec2 iuv = N.xy * (0.54 - f * 0.05) + 0.5;
      vec4 ic = texture2D(uIcon, clamp(iuv, 0.001, 0.999)); ic.a *= uHasIcon;
      float ph = fr * 5.5 + uSeed * 6.2831 + uTime * 0.25 + N.y * 1.8 + N.x;
      vec3 silver = vec3(0.86, 0.90, 0.93), aqua = vec3(0.37, 0.88, 0.80), gold = vec3(0.93, 0.78, 0.45);
      vec3 iri = mix(mix(silver, aqua, 0.5 + 0.5 * sin(ph)), gold, 0.5 + 0.5 * sin(ph * 0.7 + 2.1));
      vec3 L1 = normalize(vec3(0.55, 0.75, 0.55)); vec3 L2 = normalize(vec3(-0.6, -0.35, 0.5));
      float spec = pow(max(dot(reflect(-L1, N), V), 0.0), 48.0);
      float spec2 = pow(max(dot(reflect(-L2, N), V), 0.0), 14.0) * 0.25;
      vec3 inner = refr * 1.4 + vec3(0.08, 0.15, 0.2);
      inner = mix(inner, ic.rgb * 1.12 + vec3(0.03, 0.05, 0.07), ic.a * smoothstep(0.0, 0.25, nv) * 0.96);
      vec3 col = mix(inner, iri * 1.15, clamp(fr * 1.1, 0.0, 1.0)) + vec3(1.0) * spec * 1.2 + aqua * spec2;
      float a = clamp(0.30 * uHasTex + ic.a * 0.9 * smoothstep(0.0, 0.25, nv) + fr * 0.8 + spec + 0.04, 0.0, 1.0) * uAlpha;
      gl_FragColor = vec4(col * a, a);
    }`;
  for (let i = 0; i < NSV; i++) {
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, vertexShader: svcVS, fragmentShader: svcFS,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { uIcon: { value: null }, uTex: { value: tex }, uAlpha: { value: 0 }, uTime: { value: 0 }, uSeed: { value: i * 0.37 }, uHasTex: { value: 0 }, uHasIcon: { value: 0 } }
    });
    loader.load(SVC_IMG[i], (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; mat.uniforms.uIcon.value = t; mat.uniforms.uHasIcon.value = 1; if (REDUCE) requestAnimationFrame(frame); });
    const m = new THREE.Mesh(svcGeo, mat); m.visible = false; m.frustumCulled = false; m.renderOrder = 5;
    scene.add(m); svcMeshes.push(m);
  }
  const TAN = Math.tan(25 * Math.PI / 180), D_OPEN = 4.2, D_FAR = 17;
  const ez = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
  function placeServices(t) {
    const mobile = camera.aspect < 0.8, ndcY = mobile ? 0.36 : 0.34, R = mobile ? 0.25 : 0.29;
    const rW = R * TAN * D_OPEN, hOpenH = TAN * D_OPEN;
    for (let i = 0; i < NSV; i++) {
      const a = G.svcA[i] || 0, l = G.svcL[i] || 0, m = svcMeshes[i], side = i % 2 ? 1 : -1;
      const alpha = Math.min(1, a * 1.7) * (1 - l);
      if (alpha < 0.004) { m.visible = false; continue; }
      m.visible = true;
      const e = ez(a);
      const farX = side * TAN * D_FAR * camera.aspect * 0.55, farY = TAN * D_FAR * 0.12;
      let x = farX + (0 - farX) * e, y = farY + (ndcY * hOpenH - farY) * e, z = -D_FAR + (-D_OPEN + D_FAR) * e;
      if (l > 0) { const el = ez(l); x += -side * 2.2 * el; y += 1.4 * el; z += -9 * el; }
      y += Math.sin(t * 0.7 + i * 2) * 0.05 * e; x += Math.cos(t * 0.5 + i) * 0.04 * e;
      m.position.set(x, y, z);
      const s = rW * (1 + Math.sin(t * 0.9 + i * 3) * 0.012);
      m.scale.set(s, s, s);
      m.rotation.set(0, 0, 0);
      const u = m.material.uniforms; u.uAlpha.value = alpha; u.uTime.value = t;
    }
  }


  /* Las burbujas nunca pasan sobre texto ni botones, ni se encimen entre sí: se desvanecen en esas zonas. */
  const P = [], pv = new THREE.Vector3();
  for (let i = 0; i < NB; i++) P.push({ x: 0, y: 0, r: 0, z: 0 });
  function avoid() {
    const asp = camera.aspect, mobile = asp < 0.8;
    let c = G.layerO || 0; if (G.svcO) for (let i = 0; i < G.svcO.length; i++) c = Math.max(c, G.svcO[i]);
    const hero = G.heroO || 0, zone = mobile ? 0.97 : 0.58;
    for (let i = 0; i < NB; i++) {
      const b = B[i], p = P[i]; bubbles.getMatrixAt(i, m4); v.setFromMatrixPosition(m4); v.project(camera);
      const d = -(m4.elements[14]); const r = Math.abs(m4.elements[0]) ? Math.hypot(m4.elements[0], m4.elements[1], m4.elements[2]) : 0.2;
      p.x = v.x * asp; p.y = v.y; p.r = r / (TAN * Math.max(0.5, d)); p.nx = v.x;
      let t = 1;
      const edge = Math.abs(v.x) - p.r / asp;               // borde interior de la burbuja
      const inside = 1 - Math.min(1, Math.max(0, (edge - (zone - 0.1)) / 0.1));
      t *= 1 - c * inside;                                   // zona del texto
      if (v.y + p.r > 0.8 && !mobile) t *= Math.max(0, 1 - (v.y + p.r - 0.8) / 0.1) * (Math.abs(v.x) > 0.45 ? 0 : 1); // cabecera
      if (mobile ? (v.x + p.r / asp > 0.55 && v.y - p.r < -0.74) : (v.x + p.r / asp > 0.86 && Math.abs(v.y) < 0.1 + p.r)) t = 0; // botón de WhatsApp
      if (hero > 0.01 && i >= 3) t *= 1 - hero;              // pocas burbujas en la portada
      fadeT[i] = t;
    }
    for (let i = 0; i < NB; i++) for (let j = i + 1; j < NB; j++) {   // sin encimarse
      const a = P[i], b2 = P[j], dx = a.x - b2.x, dy = a.y - b2.y, lim = a.r + b2.r + 0.04;
      if (dx * dx + dy * dy < lim * lim) { if (fadeT[i] >= fadeT[j]) { if (a.r >= b2.r || fadeT[j] === 0) fadeT[j] = 0; else fadeT[i] = 0; } else fadeT[i] = 0; }
    }
    // no cubrir la burbuja de servicio abierta
    for (let s = 0; s < svcMeshes.length; s++) { const m = svcMeshes[s]; if (!m.visible) continue; pv.copy(m.position).project(camera); const sr = m.scale.x / (TAN * Math.max(0.5, -m.position.z));
      for (let i = 0; i < NB; i++) { const a = P[i], dx = a.x - pv.x * asp, dy = a.y - pv.y, lim = a.r + sr + 0.05; if (dx * dx + dy * dy < lim * lim) fadeT[i] = 0; } }
    for (let i = 0; i < NB; i++) { fadeArr[i] += (fadeT[i] - fadeArr[i]) * (REDUCE ? 1 : 0.12); }
    fadeAttr.needsUpdate = true;
  }

  /* Mouse parallax */
  const mouse = new THREE.Vector2(), mt = new THREE.Vector2();
  addEventListener("pointermove", (e) => { mt.set((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1)); }, { passive: true });

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize); resize();

  let t0 = performance.now(), visible = true;
  document.addEventListener("visibilitychange", () => { visible = !document.hidden; });
  function frame(now) {
    const t = REDUCE ? 0 : (now - t0) / 1000;
    mouse.lerp(mt, REDUCE ? 1 : 0.05);
    const prog = G.progress || 0;
    const vh = innerHeight || 1;
    const after = Math.max(0, (G.scrollY || 0) / vh);
    camera.position.set(mouse.x * 0.25, mouse.y * 0.18, 0); camera.lookAt(0, 0, -10);
    starMat.uniforms.uTime.value = t; starMat.uniforms.uScroll.value = after * 0.06; starMat.uniforms.uMouse.value.copy(mouse);
    bubMat.uniforms.uTime.value = t;
    // Burbujas: más cercanas = más rápidas (parallax); se acercan al cruzar el portal
    for (let i = 0; i < NB; i++) {
      const b = B[i], depthF = 1 / (-b.z) * 6;
      const span = b.h * 2.8;
      let y = b.y + after * 0.55 * depthF + Math.sin(t * (0.25 + b.s * 0.3) + b.s * 9) * 0.18;
      y = ((y + span / 2) % span + span) % span - span / 2;
      const x = b.x + Math.cos(t * (0.2 + b.s * 0.2) + b.s * 5) * 0.14;
      const z = b.z + prog * 2.2 * (0.5 + b.s);
      const sc = b.r * (1 + Math.sin(t * 0.9 + b.s * 20) * 0.025);
      q.setFromAxisAngle(sv.set(0, 1, 0), t * 0.1 + b.s * 6);
      m4.compose(v.set(x, y, Math.min(z, -2.6)), q, sv.set(sc, sc * (1 + Math.sin(t * 1.3 + b.s * 7) * 0.02), sc));
      bubbles.setMatrixAt(i, m4);
    }
    bubbles.instanceMatrix.needsUpdate = true;
    placeServices(t);
    avoid();
    if (G.canvas && G.version !== texVer && G.canvas.width > 0) {
      try { tctx.drawImage(G.canvas, 0, 0, tcan.width, tcan.height); tex.needsUpdate = true; bubMat.uniforms.uHasTex.value = 1; } catch (e) {}
      texVer = G.version;
    }
    if (svcMeshes.length) { const hv = G.canvas && G.version !== -1 ? 1 : 0; for (const m of svcMeshes) m.material.uniforms.uHasTex.value = bubMat.uniforms.uHasTex.value; }
    renderer.render(scene, camera);
    if (!REDUCE) requestAnimationFrame(frame);
  }
  if (REDUCE) {
    const once = () => requestAnimationFrame(frame);
    once(); addEventListener("scroll", once, { passive: true }); addEventListener("resize", once);
  } else requestAnimationFrame(frame);
  document.body.classList.add("fx-on");
}

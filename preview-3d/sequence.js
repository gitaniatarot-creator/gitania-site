/* Gitania · vista previa 3D: secuencia de imágenes controlada por el scroll (estilo página de producto). */
(function () {
  "use strict";
  var mq = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var MOBILE = mq("(max-width: 760px)") || (mq("(pointer: coarse)") && Math.min(screen.width, screen.height) < 820);
  var REDUCE = mq("(prefers-reduced-motion: reduce)");
  var SET = MOBILE ? { dir: "frames/m/", n: 60 } : { dir: "frames/d/", n: 96 };
  var N = SET.n, imgs = new Array(N), ok = new Array(N);
  var body = document.body, journey = document.getElementById("journey");
  var canvas = document.getElementById("seq"), ctx = canvas.getContext("2d", { alpha: false });
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
  var fill = document.getElementById("progressFill"), pct = document.getElementById("loaderPct");
  var layers = [].slice.call(document.querySelectorAll(".layer"));
  var G = window.GITANIA_FX = { progress: 0, scrollY: 0, mobile: MOBILE, reduce: REDUCE, canvas: canvas, version: 0 };
  function url(i) { return SET.dir + "f" + ("00" + i).slice(-3) + ".webp"; }

  /* Orden de carga progresivo: primero el cuadro 0, luego una pasada gruesa y después el resto. */
  var order = [], seen = {};
  function push(i) { if (i >= 0 && i < N && !seen[i]) { seen[i] = 1; order.push(i); } }
  push(0);
  if (REDUCE) { push(N - 1); } else { [12, 6, 3, 1].forEach(function (s) { for (var i = 0; i < N; i += s) push(i); }); push(N - 1); }
  var total = order.length, loaded = 0, coarse = Math.min(total, MOBILE ? 11 : 14), ready = false;
  function markReady() {
    if (ready) return; ready = true;
    body.classList.add("is-ready"); body.classList.remove("is-loading");
    dirty = true;
  }
  function loadNext() {
    if (!order.length) return;
    var i = order.shift(), im = new Image();
    im.decoding = "async";
    im.onload = function () {
      var done = function () { imgs[i] = im; ok[i] = 1; loaded++; if (pct) pct.textContent = Math.round(Math.min(1, loaded / coarse) * 100) + "%"; if (i === 0) { body.classList.add("seq-on"); dirty = true; } if (loaded >= coarse) markReady(); dirty = true; loadNext(); };
      if (im.decode) im.decode().then(done, done); else done();
    };
    im.onerror = function () { loaded++; loadNext(); };
    im.src = url(i);
  }
  for (var k = 0; k < (MOBILE ? 4 : 6); k++) loadNext();
  setTimeout(markReady, 6000); // nunca dejar el loader para siempre

  /* Lienzo */
  var W = 0, H = 0, DPR = 1;
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.round(innerWidth * DPR); H = Math.round(innerHeight * DPR);
    canvas.width = W; canvas.height = H; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; dirty = true; last = -1;
  }
  function nearest(i, dir) { for (var j = i; j >= 0 && j < N; j += dir) if (ok[j]) return j; return -1; }
  function cover(im, a) {
    var iw = im.naturalWidth, ih = im.naturalHeight, s = Math.max(W / iw, H / ih), dw = iw * s, dh = ih * s;
    ctx.globalAlpha = a; ctx.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh);
  }
  var last = -1, dirty = true, lastSvc = -1;
  function draw(f) {
    var lo = Math.floor(f), hi = Math.min(N - 1, lo + 1), t = f - lo;
    var a = nearest(lo, -1), b = nearest(hi, 1);
    if (a < 0 && b < 0) return;
    if (a < 0) a = b; if (b < 0) b = a;
    var span = b - a, w = span > 0 ? (f - a) / span : 0;
    ctx.globalAlpha = 1; cover(imgs[a], 1);
    if (b !== a && w > 0.001) cover(imgs[b], w);
    ctx.globalAlpha = 1; G.version++;
  }

  /* Scroll con suavizado (lerp) */
  var target = 0, cur = 0, prevT = performance.now();
  function readScroll() {
    var max = Math.max(1, journey.offsetHeight - innerHeight);
    G.scrollY = window.scrollY || window.pageYOffset || 0;
    target = Math.min(1, Math.max(0, G.scrollY / max));
    
  }
  function bell(p, a, b, c) {
    if (p <= a || p >= c) return 0;
    var x = p < b ? (p - a) / (b - a) : (c - p) / (c - b);
    return x * x * (3 - 2 * x);
  }
  function updateLayers(p) {
    for (var i = 0; i < layers.length; i++) {
      var el = layers[i], a = +el.dataset.in, b = +el.dataset.peak, c = +el.dataset.out, d = +el.dataset.depth || 1;
      var o = a < 0 ? (p <= b ? 1 : bell(p, b - 1, b, c)) : bell(p, a, b, c);
      var rel = (p - b) / Math.max(0.01, c - b); // -1..1 aprox
      var ty = -rel * 90 * d, sc = 1 + Math.max(-0.08, Math.min(0.16, rel * 0.07 * d));
      if (REDUCE) { ty = 0; sc = 1; }
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o < 0.002 ? "hidden" : "visible";
      el.style.transform = "translate3d(0," + (-50 + 0) + "%,0) translateY(" + ty.toFixed(1) + "px) scale(" + sc.toFixed(4) + ")";
      el.style.filter = o < 0.98 && !REDUCE ? "blur(" + ((1 - o) * 6).toFixed(2) + "px)" : "none";
    }
    G.heroO = layers.length ? +layers[0].style.opacity || 0 : 0;
    var mo = 0; for (var q = 0; q < layers.length; q++) mo = Math.max(mo, +layers[q].style.opacity || 0);
    G.layerO = mo;
    if (fill) fill.style.transform = "scaleY(" + Math.min(1, G.scrollY / (endAll || 1)).toFixed(4) + ")";
  }
  /* ---- Servicios: una burbuja a la vez, ligada al scroll ---- */
  var services = document.getElementById("servicios"), svcEls = [].slice.call(document.querySelectorAll(".svc")), NS = svcEls.length;
  G.svcN = NS; G.svcO = new Array(NS).fill(0); G.svcA = new Array(NS).fill(0); G.svcL = new Array(NS).fill(0);
  var svcCur = 0, svcTarget = 0, endAll = 1;
  function sm(x) { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }
  function readSvc() {
    var top = services.getBoundingClientRect().top + G.scrollY, span = Math.max(1, services.offsetHeight - innerHeight);
    svcTarget = Math.min(1, Math.max(0, (G.scrollY - top) / span));
    endAll = Math.max(1, top + span);
  }
  function updateSvc(sp) {
    var x = sp * (NS + 0.5);
    for (var i = 0; i < NS; i++) {
      var u = x - i - 0.5, last = i === NS - 1;
      var a = sm((u + 0.4) / 0.55), l = last ? 0 : sm((u - 0.52) / 0.48);
      G.svcA[i] = a; G.svcL[i] = l;
      var tIn = sm((u - 0.04) / 0.2), tOut = last ? 0 : sm((u - 0.5) / 0.2), o = tIn * (1 - tOut);
      var el = svcEls[i];
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o < 0.003 ? "hidden" : "visible";
      el.style.pointerEvents = o > 0.6 ? "auto" : "none";
      var ty = REDUCE ? 0 : (1 - tIn) * 34 - tOut * 26;
      el.style.transform = "translate(-50%," + ty.toFixed(1) + "px)";
      el.style.filter = REDUCE || o > 0.98 ? "none" : "blur(" + ((1 - o) * 5).toFixed(2) + "px)";
      G.svcO[i] = o;
    }
  }
  function frameFor(p) {
    if (!REDUCE) return p * (N - 1);
    return p < 0.7 ? 0 : N - 1; // movimiento reducido: solo dos cuadros fijos
  }
  function tick(now) {
    var dt = Math.min(64, now - prevT) / 16.667; prevT = now;
    readScroll();
    var k = REDUCE ? 1 : 1 - Math.pow(1 - 0.085, dt);
    cur += (target - cur) * k;
    if (Math.abs(target - cur) < 0.00005) cur = target;
    G.progress = cur;
    readSvc(); svcCur += (svcTarget - svcCur) * k; if (Math.abs(svcTarget - svcCur) < 0.00005) svcCur = svcTarget;
    var svcChanged = Math.abs(svcCur - lastSvc) > 0.00005;
    if (svcChanged) { updateSvc(svcCur); lastSvc = svcCur; }
    G.svc = svcCur;
    var f = frameFor(cur);
    if (dirty || Math.abs(f - last) > 0.002) { draw(f); last = f; dirty = false; updateLayers(cur); }
    requestAnimationFrame(tick);
  }
  addEventListener("resize", resize);
  resize(); readScroll(); cur = target; updateLayers(cur);
  requestAnimationFrame(tick);

  /* ---- Rostro parpadeando: los mismos 8 cuadros del sitio (assets/portrait/blink-frames), con el mismo parpadeo ligado al scroll ---- */
  (function () {
    var img = document.getElementById("faceImg"); if (!img) return;
    var holder = img.parentNode, FRAMES = 8, CYCLE = 500, layers = [img], cur = 0;
    for (var i = 1; i < FRAMES; i++) {
      var im = new Image(); im.alt = ""; im.decoding = "async"; im.setAttribute("aria-hidden", "true");
      im.style.opacity = "0"; im.src = "../assets/portrait/blink-frames/frame-" + i + ".webp"; holder.appendChild(im); layers.push(im);
    }
    function show(f) {
      if (f > 0 && !(layers[f].complete && layers[f].naturalWidth)) f = 0;
      if (f === cur) return;
      if (cur > 0) layers[cur].style.opacity = "0";
      if (f > 0) layers[f].style.opacity = "1";
      cur = f;
    }
    function onScroll() { var y = Math.max(0, window.scrollY || 0); show(Math.floor(((y % CYCLE) / CYCLE) * FRAMES) % FRAMES); }
    addEventListener("scroll", function () { requestAnimationFrame(onScroll); }, { passive: true });
    /* parpadeo suave cada pocos segundos si la persona está quieta (no en movimiento reducido) */
    if (!REDUCE) {
      var seq = [1, 2, 3, 4, 5, 6, 7, 0], busy = false;
      setInterval(function () {
        if (busy || (window.scrollY || 0) > 40 || document.hidden) return; busy = true;
        seq.forEach(function (f, n) { setTimeout(function () { show(f); if (n === seq.length - 1) busy = false; }, n * 55); });
      }, 4200);
    }
  })();
})();

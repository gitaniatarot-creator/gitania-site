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
    DPR = Math.min(window.devicePixelRatio || 1, MOBILE ? 1.5 : 1.5);
    W = Math.round(innerWidth * DPR); H = Math.round(innerHeight * DPR);
    canvas.width = W; canvas.height = H; dirty = true; last = -1;
  }
  function nearest(i, dir) { for (var j = i; j >= 0 && j < N; j += dir) if (ok[j]) return j; return -1; }
  function cover(im, a) {
    var iw = im.naturalWidth, ih = im.naturalHeight, s = Math.max(W / iw, H / ih), dw = iw * s, dh = ih * s;
    ctx.globalAlpha = a; ctx.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh);
  }
  var last = -1, dirty = true;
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
    body.classList.toggle("past", G.scrollY > max + innerHeight * 0.2);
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
    if (fill) fill.style.transform = "scaleY(" + p.toFixed(4) + ")";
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
    var f = frameFor(cur);
    if (dirty || Math.abs(f - last) > 0.002) { draw(f); last = f; dirty = false; updateLayers(cur); }
    requestAnimationFrame(tick);
  }
  addEventListener("resize", resize);
  resize(); readScroll(); cur = target; updateLayers(cur);
  requestAnimationFrame(tick);

  /* Aparición suave de las secciones del cosmos */
  var rv = [].slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add("in"); });
})();

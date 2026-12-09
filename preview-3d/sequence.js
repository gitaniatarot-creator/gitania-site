/* Gitania · vista previa: UNA sola escena continua (cámara viajando por el cielo), dibujada como secuencia de cuadros ligada al scroll.
   Sin filtros de desenfoque: lo único que cambia con el scroll es el cuadro, la opacidad y un pequeño desplazamiento del texto. */
(function () {
  "use strict";
  var mq = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var MOBILE = mq("(max-width: 760px)") || (mq("(pointer: coarse)") && Math.min(screen.width, screen.height) < 820);
  var REDUCE = mq("(prefers-reduced-motion: reduce)");
  var SET = MOBILE ? { dir: "seq/m/", nj: 100, ns: 80 } : { dir: "seq/d/", nj: 150, ns: 110 };
  var NJ = SET.nj, NSF = SET.ns, N = NJ + NSF;
  var imgs = new Array(N), ok = new Array(N), idle = new Array(8);
  var QS = new URLSearchParams(location.search), FORCE = QS.get("live") === "force", NOLIVE = QS.get("live") === "off", NOLERP = QS.has("nolerp");
  var body = document.body, journey = document.getElementById("journey");
  var glCanvas = document.getElementById("gl"), live = null, liveReady = false, liveScale = 1, dprCap = 2;
  var canvas = document.getElementById("seq"), ctx = canvas.getContext("2d", { alpha: false });
  var fill = document.getElementById("progressFill"), pct = document.getElementById("loaderPct");
  var layers = [].slice.call(document.querySelectorAll(".layer"));
  function name(i) { return i < NJ ? "j" + ("00" + i).slice(-3) : "s" + ("00" + (i - NJ)).slice(-3); }
  function url(i) { return SET.dir + name(i) + ".webp"; }

  var order = [], seen = {}, total = 0, loaded = 0, coarse = 0, ready = false, dirty = true, framesStarted = false;
  function push(i) { if (i >= 0 && i < N && !seen[i]) { seen[i] = 1; order.push(i); } }
  function startFrames() {
    if (framesStarted) return; framesStarted = true;
    push(0);
    if (REDUCE) { push(NJ - 1); for (var s = 0; s < 6; s++) push(NJ + Math.round((s + 0.85) / 6.5 * (NSF - 1))); }
    else { [20, 10, 5, 2, 1].forEach(function (st) { for (var i = 0; i < N; i += st) push(i); }); push(N - 1); }
    total = order.length; coarse = Math.min(total, MOBILE ? 9 : 12);
    for (var k = 0; k < (MOBILE ? 3 : 5); k++) loadNext();
    setTimeout(markReady, 6000);
  }
  function markReady() { if (ready) return; ready = true; body.classList.add("is-ready"); body.classList.remove("is-loading"); dirty = true; if (!live) loadIdle(); }
  function loadNext() {
    if (!order.length) return;
    var i = order.shift(), im = new Image();
    im.decoding = "async";
    im.onload = function () {
      var done = function () { imgs[i] = im; ok[i] = 1; loaded++; if (pct) pct.textContent = Math.round(Math.min(1, loaded / coarse) * 100) + "%"; if (i === 0) body.classList.add("seq-on"); if (loaded >= coarse) markReady(); dirty = true; loadNext(); };
      if (im.decode) im.decode().then(done, done); else done();
    };
    im.onerror = function () { loaded++; loadNext(); };
    im.src = url(i);
  }
  function loadIdle() { if (REDUCE) return; for (var n = 1; n < 8; n++) (function (n) { var im = new Image(); im.decoding = "async"; im.onload = function () { idle[n] = im; }; im.src = SET.dir + "i" + n + ".webp"; })(n); }

  /* Lienzo */
  var W = 0, H = 0;
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.round(innerWidth * dpr); H = Math.round(innerHeight * dpr);
    canvas.width = W; canvas.height = H; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; dirty = true;
    sizeLive();
  }
  function sizeLive() {
    if (!live) return;
    var dpr = Math.min(window.devicePixelRatio || 1, dprCap) * liveScale;
    live.resize(Math.max(2, Math.round(innerWidth * dpr)), Math.max(2, Math.round(innerHeight * dpr))); liveKey = "";
  }
  function nearest(i, dir) { for (var j = i; j >= 0 && j < N; j += dir) if (ok[j]) return j; return -1; }
  function cover(im, a) {
    var iw = im.naturalWidth, ih = im.naturalHeight, s = Math.max(W / iw, H / ih), dw = iw * s, dh = ih * s;
    ctx.globalAlpha = a; ctx.drawImage(im, Math.round((W - dw) / 2), Math.round((H - dh) / 2), Math.round(dw), Math.round(dh));
  }
  function sstep(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  var drawnKey = "";
  function draw(f, idleIm) {
    var key = f.toFixed(3) + (idleIm ? "i" : "") + W + "x" + H + loaded;
    if (key === drawnKey) return; drawnKey = key;
    if (idleIm) { ctx.globalAlpha = 1; cover(idleIm, 1); return; }
    var lo = Math.floor(f), hi = Math.min(N - 1, lo + 1), t = f - lo;
    var a = nearest(lo, -1), b = nearest(hi, 1);
    if (a < 0 && b < 0) return;
    if (a < 0) a = b; if (b < 0) b = a;
    ctx.globalAlpha = 1; cover(imgs[a], 1);
    /* cuadro nítido; solo una mezcla corta justo en el punto medio entre dos cuadros vecinos */
    var w = (b !== a && b === lo + 1 && a === lo) ? sstep(0.35, 0.65, t) : 0;
    if (w > 0.002) cover(imgs[b], w);
    ctx.globalAlpha = 1;
  }

  /* Scroll con suavizado (lerp) */
  var target = 0, cur = 0, svcTarget = 0, svcCur = 0, endAll = 1, prevT = performance.now();
  var services = document.getElementById("servicios"), svcEls = [].slice.call(document.querySelectorAll(".svc")), NS = svcEls.length;
  var scrollY = 0;
  function readScroll() {
    scrollY = window.scrollY || window.pageYOffset || 0;
    var max = Math.max(1, journey.offsetHeight - innerHeight);
    target = Math.min(1, Math.max(0, scrollY / max));
    var top = services.getBoundingClientRect().top + scrollY, span = Math.max(1, services.offsetHeight - innerHeight);
    svcTarget = Math.min(1, Math.max(0, (scrollY - top) / span));
    endAll = Math.max(1, top + span);
  }
  function sm(x) { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }
  function bell(p, a, b, c) { if (p <= a || p >= c) return 0; return sm(p < b ? (p - a) / (b - a) : (c - p) / (c - b)); }
  var base = { hero: 0, drip: 0, w1: -50, w2: -50 };
  function opacityFor(k, p) {
    if (k === "hero") return 1 - sm((p - 0.05) / 0.075);
    if (k === "drip") return 1 - sm((p - 0.0) / 0.05);
    if (k === "w1") return bell(p, 0.10, 0.19, 0.29);
    return bell(p, 0.72, 0.84, 0.98);
  }
  function updateLayers(p) {
    for (var i = 0; i < layers.length; i++) {
      var el = layers[i], k = el.getAttribute("data-k"), o = opacityFor(k, p);
      var ty = REDUCE ? 0 : (k === "hero" || k === "drip" ? -p * 160 : (k === "w1" ? -(p - 0.19) * 120 : -(p - 0.84) * 120));
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o < 0.002 ? "hidden" : "visible";
      el.style.transform = "translate3d(0," + base[k] + "%,0) translateY(" + ty.toFixed(1) + "px)";
    }
    if (fill) fill.style.transform = "scaleY(" + Math.min(1, scrollY / endAll).toFixed(4) + ")";
  }
  /* Servicios: una burbuja a la vez, el texto aparece cuando la burbuja ya está abierta (mismo calendario que los cuadros) */
  function updateSvc(sp) {
    var x = sp * (NS + 0.5);
    for (var i = 0; i < NS; i++) {
      var u = x - i - 0.5, last = i === NS - 1;
      var tIn = sm((u - 0.04) / 0.2), tOut = last ? 0 : sm((u - 0.5) / 0.2), o = tIn * (1 - tOut);
      var el = svcEls[i];
      el.style.opacity = o.toFixed(3);
      el.style.visibility = o < 0.003 ? "hidden" : "visible";
      el.style.pointerEvents = o > 0.6 ? "auto" : "none";
      el.style.transform = "translate(-50%," + (REDUCE ? 0 : ((1 - tIn) * 28 - tOut * 22)).toFixed(1) + "px)";
    }
  }
  function frameFor(p, sp) {
    if (REDUCE) {
      if (sp > 0.001) { var x = Math.min(NS - 0.15, Math.floor(sp * (NS + 0.5)) + 0.85); return NJ + x / 6.5 * (NSF - 1); }
      return p < 0.7 ? 0 : NJ - 1;
    }
    if (sp > 0.0005) return NJ + sp * (NSF - 1);
    return p * (NJ - 1);
  }
  /* Parpadeo en reposo: 7 cuadros extra del cuadro inicial (mismo rostro recortado), cada pocos segundos si está quieta */
  var idleIm = null, idleFi = 0, idleBusy = false, liveKey = "", emaDt = 16, nSlow = 0, nFast = 0, lastLiveT = 0, lastRender = 0;
  if (!REDUCE) setInterval(function () {
    if (idleBusy || scrollY > 30 || document.hidden || !ready) return;
    if (!live) for (var n = 1; n < 8; n++) if (!idle[n]) return;
    idleBusy = true; var seq = [1, 2, 3, 4, 5, 6, 7, 0];
    seq.forEach(function (f, n) { setTimeout(function () { idleIm = (f && !live) ? idle[f] : null; idleFi = f; dirty = true; drawnKey = ""; if (n === seq.length - 1) idleBusy = false; }, n * 60); });
  }, 4200);
  var readyAt = 0, lastP = -1, lastS = -1, glow = 0, gPrev = 0, gPrevS = 0;
  function sstep(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function liveState(now) {
    var q = cur, x = -1, sp = svcCur;
    if (REDUCE) {
      if (sp > 0.001) { x = Math.min(NS - 0.15, Math.floor(sp * (NS + 0.5)) + 0.85); q = 1; } else q = cur < 0.7 ? 0 : 1;
    } else if (sp > 0.0005) { x = sp * (NS + 0.5); q = 1; }
    var fi = 0;
    if (x < 0 && q < 0.17 && !REDUCE) { var ph = (q / 0.07) % 1; fi = q < 0.002 ? idleFi : Math.floor(ph * 8); }
    var fx = 0, fy = 0;
    if (!REDUCE && x < 0 && q < 0.3) { var fw = 1 - sstep(0.12, 0.3, q); fy = 0.007 * Math.sin(now / 1300) * fw; fx = 0.003 * Math.sin(now / 1900 + 1) * fw; }
    return { q: q, x: x, fi: fi, fx: fx, fy: fy, tm: REDUCE ? 0 : now / 1000, bd: REDUCE ? 1 : sstep(0, 1, (now - (readyAt || now)) / 1600), gl: (x < 0 ? glow * (1 - sstep(0.1, 0.22, q)) : 0) + (!REDUCE && x < 0 && q < 0.2 ? 0.06 * (0.5 + 0.5 * Math.sin(now / 1500)) : 0) };
  }
  function renderLive(now) {
    var S = liveState(now), key = S.q.toFixed(5) + "|" + S.x.toFixed(5) + "|" + S.fi + "|" + S.fx.toFixed(4) + S.fy.toFixed(4);
    if (key === liveKey) { lastLiveT = 0; return; }
    if (S.fx !== 0 && now - lastRender < 30) return; // en reposo con flotado: ~30 cuadros/s
    liveKey = key; lastRender = now; live.render(S);
    if (!FORCE && lastLiveT) { /* adaptar resolución: medimos el tiempo entre cuadros consecutivos */
      var d = now - lastLiveT; if (d < 250) { emaDt += (d - emaDt) * 0.15; }
      if (emaDt > 34) { nSlow++; nFast = 0; } else if (emaDt < 19) { nFast++; nSlow = 0; } else { nSlow = nFast = 0; }
      if (nSlow > 24) { nSlow = 0; if (liveScale > 0.56) { liveScale = Math.max(0.55, liveScale * 0.82); sizeLive(); } else if (emaDt > 70) { toSequence(); } }
      else if (nFast > 150 && liveScale < 1) { nFast = 0; liveScale = Math.min(1, liveScale * 1.12); sizeLive(); }
    }
    lastLiveT = now;
  }
  function toSequence() {
    if (!live) return; live.lose(); live = null; body.classList.remove("live-on"); startFrames(); dirty = true; drawnKey = "";
  }
  function tick(now) {
    var dt = Math.min(64, now - prevT) / 16.667; prevT = now;
    readScroll();
    var kk = (REDUCE || NOLERP) ? 1 : 1 - Math.pow(1 - 0.12, dt);
    cur += (target - cur) * kk; if (Math.abs(target - cur) < 0.00005) cur = target;
    svcCur += (svcTarget - svcCur) * kk; if (Math.abs(svcTarget - svcCur) < 0.00005) svcCur = svcTarget;
    if (Math.abs(cur - lastP) > 0.00002 || dirty) { updateLayers(cur); lastP = cur; }
    if (Math.abs(svcCur - lastS) > 0.00002 || dirty) { updateSvc(svcCur); lastS = svcCur; }
    var spd = Math.abs(cur - gPrev) + Math.abs(svcCur - gPrevS); gPrev = cur; gPrevS = svcCur;
    glow = Math.max(glow * 0.94, Math.min(1, spd * 45)); if (QS.has("glow")) glow = +QS.get("glow"); if (glow < 0.004) glow = 0;
    if (live) { if (liveReady) renderLive(now); }
    else {
      var f = frameFor(cur, svcCur);
      var useIdle = idleIm && cur < 0.002 && svcCur < 0.001 ? idleIm : null;
      draw(f, useIdle);
    }
    dirty = false;
    requestAnimationFrame(tick);
  }
  addEventListener("resize", resize);
  if (!NOLIVE && window.GT_LIVE_INIT && glCanvas) {
    live = window.GT_LIVE_INIT(glCanvas, {
      faceUrl: "face-atlas.webp", iconsUrl: "icons-atlas.webp",
      onready: function () { liveReady = true; readyAt = performance.now(); sizeLive(); body.classList.add("live-on"); markReady(); dirty = true; },
      onerror: function () { toSequence(); }
    });
  }
  if (!live) startFrames(); else setTimeout(function () { if (!liveReady) { toSequence(); } }, 8000);
  resize(); readScroll(); cur = target; svcCur = svcTarget; updateLayers(cur); updateSvc(svcCur);
  requestAnimationFrame(tick);
})();

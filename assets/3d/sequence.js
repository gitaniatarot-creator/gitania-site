/* Gitania · vista previa: UNA sola escena continua en vivo (WebGL) ligada al scroll, a la resolución real de la pantalla.
   Sin filtros de desenfoque: lo único que cambia con el scroll es la escena, la opacidad y un pequeño desplazamiento del texto.
   Si el dispositivo no puede con WebGL, queda el cielo estrellado fijo con su rostro (modo estático) y todo el texto funciona igual. */
(function () {
  "use strict";
  var mq = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var REDUCE = mq("(prefers-reduced-motion: reduce)");
  var QS = new URLSearchParams(location.search), FORCE = QS.get("live") === "force", NOLIVE = QS.get("live") === "off", NOLERP = QS.has("nolerp");
  var body = document.body, journey = document.getElementById("journey");
  var glCanvas = document.getElementById("gl"), live = null, liveReady = false, liveScale = 1, dprCap = 2;
  var fill = document.getElementById("progressFill"), pct = document.getElementById("loaderPct");
  var layers = [].slice.call(document.querySelectorAll(".layer"));
  var ready = false, dirty = true;
  function markReady() { if (ready) return; ready = true; body.classList.add("is-ready"); body.classList.remove("is-loading"); dirty = true; }

  function sizeLive() {
    if (!live) return;
    var dpr = Math.min(window.devicePixelRatio || 1, dprCap) * liveScale;
    live.resize(Math.max(2, Math.round(innerWidth * dpr)), Math.max(2, Math.round(innerHeight * dpr))); liveKey = "";
  }
  function toStatic() {
    if (live) { live.lose(); live = null; }
    body.classList.remove("live-on"); body.classList.add("static-mode"); markReady(); dirty = true;
  }

  /* Scroll con suavizado (lerp) */
  var target = 0, cur = 0, svcTarget = 0, svcCur = 0, endAll = 1, prevT = performance.now();
  var services = document.getElementById("servicios"), svcEls = [].slice.call(document.querySelectorAll(".svc")), NS = svcEls.length;
  var scrollY = 0, lastScrollMove = -1e9, lastSeenY = -1;
  function readScroll() {
    scrollY = window.scrollY || window.pageYOffset || 0;
    if (lastSeenY < 0) lastSeenY = scrollY;
    else if (Math.abs(scrollY - lastSeenY) > 0.5) { lastScrollMove = performance.now(); lastSeenY = scrollY; idleFi = 0; idleGen++; idleBusy = false; }
    var max = Math.max(1, journey.offsetHeight - innerHeight);
    target = Math.min(1, Math.max(0, scrollY / max));
    var top = services.getBoundingClientRect().top + scrollY, span = Math.max(1, services.offsetHeight - innerHeight);
    svcTarget = Math.min(1, Math.max(0, (scrollY - top) / span));
    endAll = Math.max(1, top + span);
  }
  function sm(x) { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }
  function sstep(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function bell(p, a, b, c) { if (p <= a || p >= c) return 0; return sm(p < b ? (p - a) / (b - a) : (c - p) / (c - b)); }
  function trap(p, a, b, c, d) { if (p <= a || p >= d) return 0; if (p < b) return sm((p - a) / (b - a)); if (p > c) return sm((d - p) / (d - c)); return 1; }
  var base = { hero: 0, drip: 0, w1: -50, w2: -50 };
  /* Cada texto está visible del todo o no se muestra: la ventana se decide por el scroll y el fundido es corto, por tiempo (CSS) */
  function onFor(k, p) {
    if (k === "hero") return p < 0.06;
    if (k === "drip") return p < 0.025;
    if (k === "w1") return p > 0.095 && p < 0.28;
    return p > 0.705 && p < 0.965;
  }
  function updateLayers(p) {
    for (var i = 0; i < layers.length; i++) {
      var el = layers[i], k = el.getAttribute("data-k"), on = onFor(k, p);
      var ty = REDUCE ? 0 : (k === "hero" || k === "drip" ? -p * 160 : (k === "w1" ? -(p - 0.19) * 120 : -(p - 0.84) * 120));
      el.classList.toggle("on", on);
      el.style.transform = "translate3d(0," + base[k] + "%,0) translateY(" + ty.toFixed(1) + "px)";
    }
    if (fill) fill.style.transform = "scaleY(" + Math.min(1, scrollY / endAll).toFixed(4) + ")";
  }
  /* Servicios: una burbuja a la vez; el texto aparece cuando la burbuja ya está abierta */
  function updateSvc(sp) {
    var x = sp * (NS + 0.5);
    for (var i = 0; i < NS; i++) {
      var u = x - i - 0.5, last = i === NS - 1;
      var on = u > 0.105 && (last || u < 0.625);
      var el = svcEls[i];
      el.classList.toggle("on", on);
      el.style.pointerEvents = on ? "auto" : "none";
    }
  }
  /* Parpadeo en reposo (los mismos 8 cuadros del sitio): cada pocos segundos si ella está quieta */
  var idleFi = 0, idleBusy = false, idleGen = 0, liveKey = "", emaDt = 16, nSlow = 0, nFast = 0, lastLiveT = 0, lastRender = 0, readyAt = 0, lastP = -1, lastS = -1, glow = 0, gPrev = 0, gPrevS = 0;
  if (!REDUCE) setInterval(function () {
    if (idleBusy || document.hidden || !ready || !live) return;
    if (performance.now() - lastScrollMove < 500) return;
    if (cur > 0.16) return;
    idleBusy = true; var gen = idleGen; var seq = [1, 2, 3, 4, 5, 6, 7, 0];
    seq.forEach(function (f, n) { setTimeout(function () { if (gen !== idleGen) return; idleFi = f; if (n === seq.length - 1) idleBusy = false; }, n * 60); });
  }, 4200);

  function liveState(now) {
    var q = cur, x = -1, sp = svcCur;
    if (REDUCE) {
      if (sp > 0.001) { x = Math.min(NS - 0.15, Math.floor(sp * (NS + 0.5)) + 0.85); q = 1; } else q = cur < 0.7 ? 0 : 1;
    } else if (sp > 0.0005) { x = sp * (NS + 0.5); q = 1; }
    var fi = 0;
    /* el parpadeo sigue su ritmo mientras no hay scroll; al hacer scroll la cara se queda abierta, sin saltar de cuadro */
    if (x < 0 && q < 0.17 && !REDUCE) { fi = (performance.now() - lastScrollMove < 500) ? 0 : idleFi; }
    var fx = 0, fy = 0;
    if (!REDUCE && x < 0 && q < 0.3) { var fw = 1 - sstep(0.12, 0.3, q); fy = 0.006 * Math.sin(now / 1300) * fw; fx = 0.0025 * Math.sin(now / 1900 + 1) * fw; }
    return { q: q, x: x, fi: fi, fx: fx, fy: fy, tm: REDUCE ? 0 : now / 1000, bd: REDUCE ? 1 : sstep(0, 1, (now - (readyAt || now)) / 1600),
      gl: (x < 0 ? glow * (1 - sstep(0.1, 0.22, q)) : 0) + (!REDUCE && x < 0 && q < 0.2 ? 0.06 * (0.5 + 0.5 * Math.sin(now / 1500)) : 0) };
  }
  function renderLive(now) {
    var S = liveState(now), liftNow = 0, svcBox = document.getElementById("servicios"); if (svcBox) liftNow = Math.max(0, innerHeight - svcBox.getBoundingClientRect().bottom);
    var key = liftNow.toFixed(1) + "|" + S.gl.toFixed(3) + "|" + S.q.toFixed(5) + "|" + S.x.toFixed(5) + "|" + S.fi + "|" + S.fx.toFixed(4) + S.fy.toFixed(4) + "|" + S.bd.toFixed(2) + (S.q < 0.3 && !REDUCE ? "|" + Math.floor(now / 33) : "");
    if (key === liveKey) { lastLiveT = 0; return; }
    liveKey = key; lastRender = now; live.render(S);
    if (!FORCE && lastLiveT) { /* adaptar resolución: tiempo entre cuadros consecutivos */
      var d = now - lastLiveT; if (d < 250) { emaDt += (d - emaDt) * 0.15; }
      if (emaDt > 34) { nSlow++; nFast = 0; } else if (emaDt < 19) { nFast++; nSlow = 0; } else { nSlow = nFast = 0; }
      if (nSlow > 24) { nSlow = 0; if (liveScale > 0.56) { liveScale = Math.max(0.55, liveScale * 0.82); sizeLive(); } else if (emaDt > 70) { toStatic(); } }
      else if (nFast > 150 && liveScale < 1) { nFast = 0; liveScale = Math.min(1, liveScale * 1.12); sizeLive(); }
    }
    lastLiveT = now;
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
    if (live && liveReady) renderLive(now);
    dirty = false;
    requestAnimationFrame(tick);
  }
  addEventListener("resize", function () { sizeLive(); dirty = true; });
  if (!NOLIVE && window.GT_LIVE_INIT && glCanvas) {
    live = window.GT_LIVE_INIT(glCanvas, {
      faceUrl: "/assets/3d/face-atlas.webp", iconsUrl: "/assets/3d/icons-atlas.webp?v=5",
      onready: function () { liveReady = true; readyAt = performance.now(); sizeLive(); body.classList.add("live-on"); markReady(); dirty = true; },
      onerror: toStatic
    });
  }
  if (!live) toStatic(); else setTimeout(function () { if (!liveReady) toStatic(); }, 9000);
  readScroll(); cur = target; svcCur = svcTarget; updateLayers(cur); updateSvc(svcCur);
  requestAnimationFrame(tick);
  /* Cursor: esfera blanca con estela */
  (function () {
    if (window.matchMedia && window.matchMedia("(hover: none)").matches) return;
    var orb = document.createElement("div");
    orb.className = "cursor-orb";
    document.body.appendChild(orb);
    var targetX = innerWidth / 2, targetY = innerHeight / 2, orbX = targetX, orbY = targetY, started = false, lastTrail = 0;
    function spawnTrailDot(x, y) {
      var el = document.createElement("span");
      el.className = "stardust-sparkle";
      var size = 3 + Math.random() * 3;
      el.style.width = size + "px"; el.style.height = size + "px";
      el.style.left = x + "px"; el.style.top = y + "px";
      document.body.appendChild(el);
      el.animate(
        [{ transform: "translate(-50%, -50%) scale(1)", opacity: 0.9 }, { transform: "translate(-50%, -50%) scale(0.2)", opacity: 0 }],
        { duration: 420, easing: "ease-out" }
      ).onfinish = function () { el.remove(); };
    }
    function tick() {
      orbX += (targetX - orbX) * 0.22;
      orbY += (targetY - orbY) * 0.22;
      orb.style.transform = "translate(" + orbX + "px, " + orbY + "px) translate(-50%, -50%)";
      if (started) orb.style.opacity = "1";
      var now = performance.now();
      if (started && now - lastTrail > 22) { lastTrail = now; spawnTrailDot(orbX, orbY); }
      requestAnimationFrame(tick);
    }
    window.addEventListener("pointermove", function (e) {
      targetX = e.clientX; targetY = e.clientY;
      if (!started) { started = true; orbX = targetX; orbY = targetY; document.body.classList.add("cursor-ready"); }
    }, { passive: true });
    requestAnimationFrame(tick);
  })();
})();
